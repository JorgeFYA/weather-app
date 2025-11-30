/**
 * Script principal (Controller) para la interfaz de usuario.
 * Maneja eventos, renderizado del DOM, persistencia de historial y cambios de estilo.
 * @module main
 */

import { obtenerClima } from './api.js';
import { interpretarCodigoWMO } from './weather-codes.js';

// --- Referencias al DOM ---
const searchBtn = document.getElementById('search-btn');
const cityInput = document.getElementById('city-input');
const resultContainer = document.getElementById('result-container');
const forecastContainer = document.getElementById('forecast-container');
const historyContainer = document.getElementById('history-container');

/**
 * Cambia la clase del body según el código del clima para mostrar un fondo dinámico.
 * @param {number} codigo - Código WMO del clima actual.
 */
const actualizarFondo = (codigo) => {
    const body = document.body;
    // Reiniciamos las clases para evitar conflictos
    body.className = ''; 

    // Lógica de mapeo: Rangos de códigos WMO -> Clases CSS
    if (codigo === 0 || codigo === 1) {
        body.classList.add('bg-clear'); // Soleado
    } else if (codigo <= 48) {
        body.classList.add('bg-cloudy'); // Nublado / Niebla
    } else if (codigo >= 71 && codigo <= 86) {
        body.classList.add('bg-snow'); // Nieve
    } else {
        body.classList.add('bg-rain'); // Lluvia / Tormenta (Fallback seguro)
    }
};

/**
 * Renderiza la cuadrícula con el pronóstico de los próximos 5 días.
 * @param {import('./api.js').DiaPronostico[]} dias - Array de objetos de pronóstico.
 */
const renderizarPronostico = (dias) => {
    const html = dias.map(dia => {
        // Convertimos "2023-10-30" a formato legible corto (ej. "Lun", "Mar")
        // timeZone: 'UTC' evita desfases por la hora local del navegador
        const nombreDia = new Date(dia.fecha).toLocaleDateString('es-ES', { weekday: 'short', timeZone: 'UTC' });
        
        return `
            <div class="forecast-card">
                <p><strong>${nombreDia}</strong></p>
                <p class="forecast-desc">${interpretarCodigoWMO(dia.codigo)}</p>
                <div class="forecast-temps">
                    <span class="max">${dia.max}°</span>
                    <span class="min">${dia.min}°</span>
                </div>
            </div>
        `;
    }).join('');

    forecastContainer.innerHTML = html;
    forecastContainer.classList.remove('hidden');
};

/**
 * Actualiza el historial de búsquedas en LocalStorage.
 * Mantiene un máximo de 4 ciudades recientes, sin duplicados.
 * @param {string} ciudad - Nombre de la ciudad buscada exitosamente.
 */
const actualizarHistorial = (ciudad) => {
    // Recuperamos historial existente o iniciamos array vacío
    let historial = JSON.parse(localStorage.getItem('weatherHistorial')) || [];
    
    // Solo agregamos si no está ya en la lista (para evitar duplicados visuales)
    if (!historial.includes(ciudad)) {
        // Agregamos al inicio del array
        historial.unshift(ciudad);
        // Limitamos a 4 items
        if (historial.length > 4) historial.pop();
        
        // Guardamos persistente
        localStorage.setItem('weatherHistorial', JSON.stringify(historial));
        // Refrescamos la vista
        renderizarHistorial();
    }
};

/**
 * Lee el LocalStorage y renderiza los botones de acceso rápido.
 */
const renderizarHistorial = () => {
    const historial = JSON.parse(localStorage.getItem('weatherHistorial')) || [];
    
    historyContainer.innerHTML = historial.map(c => 
        `<button class="history-btn">${c}</button>`
    ).join('');

    // Asignamos eventos click a los nuevos botones generados
    document.querySelectorAll('.history-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            cityInput.value = btn.textContent;
            manejarBusqueda();
        });
    });
};

/**
 * Función orquestadora principal.
 * Se ejecuta al buscar (click o enter) y coordina API, UI y Persistencia.
 */
const manejarBusqueda = async () => {
    const ciudad = cityInput.value.trim();
    if (!ciudad) return;

    // Feedback visual inmediato
    resultContainer.innerHTML = '<div class="loader">Consultando satélites...</div>';
    forecastContainer.classList.add('hidden'); // Ocultar pronóstico anterior

    try {
        const datos = await obtenerClima(ciudad);
        
        // 1. Renderizar Clima Actual
        resultContainer.innerHTML = `
            <div class="weather-card fade-in">
                <h2 class="city-name">${datos.ciudad}, ${datos.pais}</h2>
                <div class="weather-info">
                    <span class="temp">${datos.temperatura}${datos.unidad}</span>
                    <p class="desc">${datos.descripcion}</p>
                </div>
            </div>
        `;

        // 2. Ejecutar Features Secundarias
        actualizarFondo(datos.codigo);
        renderizarPronostico(datos.pronostico);
        actualizarHistorial(datos.ciudad);

    } catch (error) {
        console.error(error);
        resultContainer.innerHTML = `<div class="error-card">⚠️ ${error.message}</div>`;
        // Si hay error, no actualizamos fondo ni historial
    }
};

// --- Inicialización y Event Listeners ---

searchBtn.addEventListener('click', manejarBusqueda);

cityInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        manejarBusqueda();
    }
});

// Cargar el historial al abrir la aplicación
document.addEventListener('DOMContentLoaded', renderizarHistorial);