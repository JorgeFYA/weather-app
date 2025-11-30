/**
 * Suite de pruebas para el módulo api.js
 * Utiliza Jest para mockear (simular) las respuestas de fetch.
 */

import { jest } from '@jest/globals';

// Mockeamos fetch globalmente para evitar llamadas reales a la red
global.fetch = jest.fn();

// Importamos la función a probar
import { obtenerClima } from '../src/js/api.js';

describe('Módulo: obtenerClima', () => {
    
    // Limpieza de mocks antes de cada test
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('Debe retornar datos formateados correctamente (Happy Path)', async () => {
        // 1. Simular respuesta de Geocodificación
        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({
                results: [{ name: "Madrid", country: "Spain", latitude: 40.4, longitude: -3.7 }]
            })
        });

        // 2. Simular respuesta de Clima
        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({
                // Estructura actualizada
                current: { temperature_2m: 20, weather_code: 0 },
                current_units: { temperature_2m: "°C" }
            })
        });

        const resultado = await obtenerClima("Madrid");

        expect(resultado.ciudad).toBe("Madrid");
        expect(resultado.temperatura).toBe(20);
        expect(resultado.descripcion).toBe("Cielo despejado");
        expect(fetch).toHaveBeenCalledTimes(2);
    });

    test('Debe lanzar error si la ciudad no existe', async () => {
        // Simular respuesta vacía de Geocodificación
        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ results: [] })
        });

        await expect(obtenerClima("Narnia"))
            .rejects
            .toThrow('No se encontró la ciudad');
    });

    test('Debe lanzar error de red si fetch falla', async () => {
        fetch.mockRejectedValueOnce(new TypeError('Network Error'));

        await expect(obtenerClima("Paris"))
            .rejects
            .toThrow('Error de conexión');
    });
});