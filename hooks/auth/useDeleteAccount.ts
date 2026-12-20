import {useMutation, useQueryClient} from "@tanstack/react-query";
import {isAxiosError} from "axios";
import {deleteAccount} from "@/services/auth.api";
import {useAuth} from "./useAuth";
import type {DeleteAccountValues} from "@/validation/auth/schemas/delete-account.schema";

export function useDeleteAccount(getValues: () => DeleteAccountValues) {
    const {clearUser} = useAuth();
    const client = useQueryClient();
    return useMutation({
        retry: false,
        networkMode: "always",
        gcTime: 0,
        mutationFn: async () => {
            try {
                await deleteAccount(getValues());
            } catch (error) {
                const status = isAxiosError(error) ? error.response?.status : undefined;
                if (status === 429) throw new Error("محاولات كثيرة، يرجى المحاولة لاحقًا.");
                if (status === 403) throw new Error("تعذر تنفيذ الحذف الذاتي. يرجى التواصل مع إدارة المستشفى.");
                if (status === 401) throw new Error("انتهت الجلسة. يرجى تسجيل الخروج ثم إعادة المحاولة.");
                if (status === 400) throw new Error("تعذر التحقق من رقم الهاتف وكلمة المرور.");
                throw new Error("تعذر تأكيد نتيجة الطلب. تحقق من حسابك قبل إعادة المحاولة.");
            }
        },
        onSuccess: async () => {
            await client.cancelQueries();
            client.clear();
            clearUser();
        },
    });
}
