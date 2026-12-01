import {useMutation, useQueryClient} from "@tanstack/react-query";
import {toast} from "sonner";
import {logout} from "@/api/auth.api";
import {useAuth} from "@/hooks/auth/useAuth";
import {useRouter} from "next/navigation";
import {getApiErrorMessage} from "@/lib/api-error";

export const useLogout = () => {
    const router = useRouter();

    const {clearUser} = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: logout,

        onSuccess(data) {
            queryClient.cancelQueries();
            queryClient.clear();
            clearUser();
            toast.success(data.message);
            router.replace("/login");
        },

        onError(error: unknown) {
            toast.error(getApiErrorMessage(error, "حدث خطأ أثناء تسجل الخروج"));
        },
    });
};
