"use client";

import {useEffect, useState} from "react";

/** Creates a temporary object URL for a File and releases it when it is obsolete. */
export function useObjectUrl(file: File | null | undefined): string | undefined {
    const [objectUrl, setObjectUrl] = useState<string>();

    useEffect(() => {
        if (!file) {
            queueMicrotask(() => setObjectUrl(undefined));
            return;
        }

        const url = URL.createObjectURL(file);
        queueMicrotask(() => setObjectUrl(url));

        return () => URL.revokeObjectURL(url);
    }, [file]);

    return objectUrl;
}
