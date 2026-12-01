"use client";

import {useCallback, useEffect, useMemo, useRef, useState} from "react";
import {usePathname, useRouter, useSearchParams} from "next/navigation";
import {useDebounce} from "./useDebounce";

export function useTableFilters<T extends Record<string, any>>(
    defaultFilters: T,
) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const urlKeyword = searchParams.get("keyword") ?? String(defaultFilters.keyword ?? "");
    const [searchKeyword, setSearchKeywordState] = useState(urlKeyword);
    const previousUrlKeyword = useRef(urlKeyword);
    const debouncedKeyword = useDebounce(searchKeyword);

    const filters = useMemo(() => {
        const values = {} as T;

        Object.entries(defaultFilters).forEach(([key, defaultValue]) => {
            const value = searchParams.get(key);

            if (typeof defaultValue === "number") {
                values[key as keyof T] = (
                    value ? Number(value) : defaultValue
                ) as T[keyof T];
            } else {
                values[key as keyof T] = (value ?? defaultValue) as T[keyof T];
            }
        });

        return values;
    }, [searchParams, defaultFilters]);

    const updateFilters = useCallback((values: Partial<T>) => {
        const params = new URLSearchParams(searchParams.toString());

        Object.entries(values).forEach(([key, value]) => {
            if (value === "" || value === undefined || value === null) {
                params.delete(key);
            } else {
                params.set(key, String(value));
            }
        });

        router.replace(`${pathname}?${params.toString()}`);
    }, [pathname, router, searchParams]);

    useEffect(() => {
        // Sync only Back/Forward or an external URL edit, never a pending keystroke.
        if (urlKeyword !== previousUrlKeyword.current) {
            previousUrlKeyword.current = urlKeyword;
            queueMicrotask(() => setSearchKeywordState(urlKeyword));
        }
    }, [urlKeyword]);

    useEffect(() => {
        // Only the settled search value reaches the URL and the server query.
        if (debouncedKeyword === searchKeyword && debouncedKeyword !== filters.keyword) {
            updateFilters({keyword: debouncedKeyword, page: 1} as unknown as Partial<T>);
        }
    }, [debouncedKeyword, filters.keyword, searchKeyword, updateFilters]);

    const setSearchKeyword = (value: string) => {
        setSearchKeywordState(value);

        // Clearing restores the unfiltered list immediately instead of waiting.
        if (value === "") {
            updateFilters({keyword: "", page: 1} as unknown as Partial<T>);
        }
    };

    const setFilters = (values: Partial<T>) => {
        if (Object.prototype.hasOwnProperty.call(values, "keyword")) {
            setSearchKeywordState(String(values.keyword ?? ""));
        }
        updateFilters(values);
    };

    return {
        filters,
        setFilters,
        searchKeyword,
        setSearchKeyword,
    };
}
