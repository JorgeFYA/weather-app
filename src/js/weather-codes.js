/**
 * Módulo de utilidad para la interpretación de códigos meteorológicos WMO.
 * @module weather-codes
 */

/**
 * Traduce el código numérico WMO (World Meteorological Organization) a una cadena de texto legible en español.
 * Los códigos se basan en la documentación de Open-Meteo.
 * * @param {number} code - El código entero devuelto por la API (ej. 0, 45, 61).
 * @returns {string} La descripción textual del clima (ej. "Cielo despejado").
 * Devuelve "Condiciones desconocidas" si el código no está mapeado.
 */
export const interpretarCodigoWMO = (code) => {
    const codigos = {
        0: "Cielo despejado",
        1: "Mayormente despejado",
        2: "Parcialmente nublado",
        3: "Nublado",
        45: "Niebla",
        48: "Niebla con escarcha",
        51: "Llovizna ligera",
        53: "Llovizna moderada",
        55: "Llovizna densa",
        56: "Llovizna helada ligera",
        57: "Llovizna helada densa",
        61: "Lluvia ligera",
        63: "Lluvia moderada",
        65: "Lluvia fuerte",
        66: "Lluvia helada ligera",
        67: "Lluvia helada fuerte",
        71: "Nieve ligera",
        73: "Nieve moderada",
        75: "Nieve fuerte",
        77: "Granizo menudo",
        80: "Lluvia leve",
        81: "Lluvia moderada",
        82: "Lluvia violenta",
        85: "Nevada leve",
        86: "Nevada fuerte",
        95: "Tormenta eléctrica",
        96: "Tormenta con granizo ligero",
        99: "Tormenta con granizo fuerte"
    };

    return codigos[code] || "Condiciones desconocidas";
};