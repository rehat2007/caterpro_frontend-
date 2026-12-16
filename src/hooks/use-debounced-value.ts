"use client";

import { useEffect, useState } from "react";

/**
 * Returns a value that only updates after `delay` ms of silence.
 * Used for search inputs so we don't fire an API request on every keystroke.
 */
export function useDebouncedValue<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
