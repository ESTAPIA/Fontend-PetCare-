// src/hooks/useDebounce.ts
import { useState, useEffect } from 'react';

/**
 * Hook personalizado para debounce de valores
 * 
 * Heurísticas de Nielsen aplicadas:
 * #6 (Flexibilidad y Eficiencia): Reduce llamadas innecesarias a API
 * #1 (Visibilidad del estado): Permite mostrar estado de búsqueda sin saturar
 * 
 * @param value - Valor a aplicar debounce
 * @param delay - Tiempo de espera en milisegundos (default: 400ms)
 * @returns Valor con debounce aplicado
 * 
 * @example
 * ```typescript
 * const [searchText, setSearchText] = useState('');
 * const debouncedSearchText = useDebounce(searchText, 400);
 * 
 * useEffect(() => {
 *   if (debouncedSearchText) {
 *     // Llamar API solo después de 400ms sin cambios
 *     buscarSugerencias(debouncedSearchText);
 *   }
 * }, [debouncedSearchText]);
 * ```
 */
export function useDebounce<T>(value: T, delay: number = 400): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    // Crear timer que actualiza el valor después del delay
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Limpiar timer si el valor cambia antes del delay
    // (esto previene actualizaciones innecesarias)
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}