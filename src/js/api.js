/**
 * Módulo de API para interactuar con Open-Meteo.
 * Implementa patrón de Caché (LocalStorage) para optimizar peticiones y mejorar rendimiento.
 * Maneja geocodificación y recuperación de pronóstico extendido.
 * * @module api
 */

import { interpretarCodigoWMO } from './weather-codes.js';

// --- CONFIGURACIÓN DE CACHÉ ---
const CACHE_PREFIX = 'weather_cache_';
const CACHE_TTL = 15 * 60 * 1000; // 15 minutos en milisegundos (Tiempo de vida del dato)

/**
 * Representa un día del pronóstico extendido.
 * @typedef {Object} DiaPronostico
 * @property {string} fecha - Fecha en formato ISO (YYYY-MM-DD).
 * @property {number} max - Temperatura máxima del día.
 * @property {number} min - Temperatura mínima del día.
 * @property {number} codigo - Código WMO del clima para ese día.
 */

/**
 * Estructura completa de los datos del clima devueltos.
 * @typedef {Object} DatosClimaCompleto
 * @property {string} ciudad - Nombre de la ciudad normalizado.
 * @property {string} pais - País al que pertenece la ciudad.
 * @property {number} temperatura - Temperatura actual.
 * @property {string} unidad - Unidad de medida (ej. "°C").
 * @property {number} codigo - Código WMO actual (útil para lógica de UI/Fondos).
 * @property {string} descripcion - Descripción textual completa del clima actual.
 * @property {DiaPronostico[]} pronostico - Array con el clima de los próximos 5 días.
 */

/**
 * Intenta recuperar datos válidos del LocalStorage.
 * Valida si el dato existe y si no ha expirado según el CACHE_TTL.
 * * @param {string} ciudad - Nombre de la ciudad (se normaliza a minúsculas).
 * @returns {DatosClimaCompleto|null} - Datos cacheados o null si expiró/no existe.
 */
const leerCache = (ciudad) => {
    const key = `${CACHE_PREFIX}${ciudad.toLowerCase()}`;
    const cachedItem = localStorage.getItem(key);

    if (!cachedItem) return null;

    try {
        const { timestamp, data } = JSON.parse(cachedItem);
        const ahora = Date.now();

        // Verificamos frescura del dato
        if (ahora - timestamp < CACHE_TTL) {
            console.log(`⚡ [Caché] Recuperando datos locales para: "${ciudad}"`);
            return data;
        } else {
            console.log(`⌛ [Caché] Datos expirados para: "${ciudad}". Eliminando...`);
            localStorage.removeItem(key); // Limpieza
        }
    } catch (e) {
        // Si el JSON está corrupto, lo borramos
        localStorage.removeItem(key);
    }
    
    return null;
};

/**
 * Guarda los datos nuevos en LocalStorage con una marca de tiempo actual.
 * * @param {string} ciudad - Nombre de la ciudad.
 * @param {DatosClimaCompleto} data - Objeto de datos a guardar.
 */
const guardarCache = (ciudad, data) => {
    const key = `${CACHE_PREFIX}${ciudad.toLowerCase()}`;
    const item = {
        timestamp: Date.now(),
        data: data
    };
    try {
        localStorage.setItem(key, JSON.stringify(item));
        console.log(`💾 [Caché] Datos guardados para: "${ciudad}"`);
    } catch (e) {
        console.warn("No se pudo guardar en caché (posiblemente LocalStorage lleno).");
    }
};

/**
 * Obtiene el clima actual y el pronóstico de 5 días para una ciudad.
 * Implementa estrategia "Cache First": Intenta leer localmente antes de llamar a la API.
 * * @param {string} nombreCiudad - El nombre de la ciudad a buscar.
 * @returns {Promise<DatosClimaCompleto>} Promesa con los datos estructurados.
 * @throws {Error} Si la ciudad no existe, error de red o error de servidor.
 */
export async function obtenerClima(nombreCiudad) {
    // Validación defensiva
    if (!nombreCiudad || typeof nombreCiudad !== 'string') {
        throw new Error("Nombre de ciudad inválido.");
    }

    // 1. INTENTO DE CACHÉ
    const datosCacheados = leerCache(nombreCiudad);
    if (datosCacheados) {
        return datosCacheados; // Retorno inmediato, sin fetch
    }

    console.log(`🌐 [API] Consultando internet para: "${nombreCiudad}"...`);

    // 2. PETICIONES A LA API (Si no hay caché)
    try {
        // A) Geocodificación
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(nombreCiudad)}&count=1&language=es&format=json`;
        
        const geoRes = await fetch(geoUrl);
        if (!geoRes.ok) throw new Error(`Error Geo API: ${geoRes.status}`);
        
        const geoData = await geoRes.json();
        
        if (!geoData.results?.length) {
            throw new Error(`No se encontró la ciudad: "${nombreCiudad}"`);
        }

        const { latitude, longitude, name, country } = geoData.results[0];

        // B) Clima (Actual + Daily)
        // Pedimos: current (temp, code) y daily (code, max, min)
        // timezone=auto es vital para alinear los días correctamente
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
        
        const weatherRes = await fetch(weatherUrl);
        if (!weatherRes.ok) throw new Error(`Error Weather API: ${weatherRes.status}`);
        
        const data = await weatherRes.json();

        // 3. TRANSFORMACIÓN DE DATOS
        const daily = data.daily;
        
        // Mapeamos los arrays paralelos a objetos
        // slice(1, 6) ignora el índice 0 (hoy) y toma los siguientes 5
        const pronostico = daily.time.map((fecha, index) => ({
            fecha: fecha,
            max: daily.temperature_2m_max[index],
            min: daily.temperature_2m_min[index],
            codigo: daily.weather_code[index]
        })).slice(1, 6);

        // Construcción del objeto final
        const resultadoFinal = {
            ciudad: name,
            pais: country,
            temperatura: data.current.temperature_2m,
            unidad: data.current_units.temperature_2m, // "°C"
            codigo: data.current.weather_code, // Código crudo para lógica UI
            descripcion: interpretarCodigoWMO(data.current.weather_code), // Texto completo
            pronostico: pronostico
        };

        // 4. GUARDADO EN CACHÉ
        guardarCache(nombreCiudad, resultadoFinal);

        return resultadoFinal;

    } catch (error) {
        // Manejo específico de errores de red
        if (error instanceof TypeError) {
            throw new Error("Error de conexión: Verifique su internet.");
        }
        throw error; // Relanzar otros errores (404, lógica, etc)
    }
}