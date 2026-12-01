/**
 * Formats a canonical Yemeni mobile number for a local editable input.
 *
 * Only the documented international `967` prefix is removed; unknown values
 * are left intact so presentation never silently discards user data.
 */
export function toLocalYemenPhone(value?: string | null): string {
    if (!value) return "";

    const trimmedValue = value.trim();
    const digits = trimmedValue.replace(/[\s-]/g, "").replace(/^\+/, "");

    if (/^9677\d{8}$/.test(digits)) return digits.slice(3);
    if (/^7\d{8}$/.test(digits)) return digits;

    return trimmedValue;
}
