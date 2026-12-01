import {useMutation, useQueryClient} from "@tanstack/react-query";

import {toast} from "sonner";

import {createDoctor} from "@/api/doctor.api";

export function useCreateDoctor() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createDoctor,

        onSuccess: ({message}) => {
            toast.success(message);

            queryClient.invalidateQueries({
                queryKey: ["doctors"],
            });
            queryClient.invalidateQueries({
                queryKey: ["dashboard-statistics"],
            });
        },

        onError: (error: any) => {
            const errors = error.response?.data?.errors;

            if (errors?.length) {
                errors.forEach((err: any) => {
                    toast.error(err.message);
                });
            } else {
                toast.error("حدث خطأ أثناء إضافة الطبيب");
            }
        },
    });
}
