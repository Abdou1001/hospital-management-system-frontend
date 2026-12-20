import api from "@/lib/axios";
import {toLocalYemenPhone} from "@/lib/phone";
import type {DeleteAccountValues} from "@/validation/auth/schemas/delete-account.schema";

export async function deleteAccount({phone_number, current_password}: DeleteAccountValues) {
    const {data} = await api.post("/auth/account/delete-with-credentials", {
        phone_number: toLocalYemenPhone(phone_number),
        current_password,
    }, {
        baseURL: "/api",
        headers: {"X-Confirm-Deletion": "1"},
        timeout: 30000,
    });
    if (data?.success !== true) throw new Error("Unconfirmed deletion");
}
import {LoginSchema} from "@/validation/auth/schemas/login.schema";
import {
    VerifyChangePhoneSchema,
    VerifyChangePhoneResponse,
} from "@/validation/auth/schemas/verify-change-phone.schema";


// login
export const login = async (values: LoginSchema) => {
    const {data} = await api.post("/auth/adminlogin", values);
    return data;
};

// logout
export const logout = async () => {
    const {data} = await api.post("/auth/logout");
    return data;
};

export async function verifyChangePhone(
    value: VerifyChangePhoneSchema,
): Promise<VerifyChangePhoneResponse> {
    const {data} = await api.post("/auth/verify-change-phone", value);

    return data;
}
