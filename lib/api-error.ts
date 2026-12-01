import {AxiosError, isAxiosError} from "axios";

export type ApiErrorBody = {
    message?: string;
    errors?: Array<{field?: string; message?: string}>;
};

/** Narrows an unknown value to an Axios error with the Backend error envelope. */
export function getApiError(error: unknown): AxiosError<ApiErrorBody> | null {
    return isAxiosError<ApiErrorBody>(error) ? error : null;
}

/** Returns the most useful Arabic-safe message supplied by the API. */
export function getApiErrorMessage(error: unknown, fallback: string): string {
    const body = getApiError(error)?.response?.data;
    return body?.errors?.[0]?.message ?? body?.message ?? fallback;
}

/** Only confirmed authorization responses should invalidate a local session. */
export function isSessionInvalid(error: unknown): boolean {
    const status = getApiError(error)?.response?.status;
    return status === 401 || status === 403;
}
