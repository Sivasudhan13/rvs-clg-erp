import { useState, useEffect } from 'react';

/**
 * Returns a debounced version of the given value.
 * @param {*} value - The value to debounce
 * @param {number} delay - Debounce delay in ms (default: 300)
 */
export const useDebounce = (value, delay = 300) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
};
