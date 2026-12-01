"use client";

import {useEffect, useState} from "react";

/**
 * Returns a value only after it remains unchanged for the configured delay.
 */
export function useDebounce<T>(value: T, delay = 400): T {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const timeout = window.setTimeout(() => setDebouncedValue(value), delay);
        return () => window.clearTimeout(timeout);
    }, [value, delay]);

    return debouncedValue;
}
