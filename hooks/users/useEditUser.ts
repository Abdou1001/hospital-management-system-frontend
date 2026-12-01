import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {toast} from "sonner";

import {
    assignReceptionRole,
    changeRoleUsers,
    changeStatusUsers,
    getReceptionDepartments,
    updateReceptionDepartments,
} from "@/api/user.api";
import {RoleProps} from "@/types/data";

export const useChangeStatusUsers = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({id}: {id: number}) => changeStatusUsers(id),

        onSuccess(data) {
            toast.success(data.message);

            queryClient.invalidateQueries({
                queryKey: ["users"],
            });
        },

        onError: (error: any) => {
            const errors = error.response?.data?.errors;

            if (errors?.length) {
                errors.forEach((err: any) => {
                    toast.error(err.message);
                });
            } else {
                toast.error("حدث خطأ أثناء تعديل حالة المستخدم");
            }
        },
    });
};

export const useChangeRoleUsers = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({id, role}: {id: number; role: RoleProps["role"]}) =>
            changeRoleUsers(id, role),

        onSuccess(data) {
            toast.success(data.message);

            queryClient.invalidateQueries({
                queryKey: ["users"],
            });
        },

        onError: (error: any) => {
            const errors = error.response?.data?.errors;

            if (errors?.length) {
                errors.forEach((err: any) => {
                    toast.error(err.message);
                });
            } else {
                toast.error("حدث خطأ أثناء تعديل صلاحية المستخدم");
            }
        },
    });
};

export const useReceptionDepartments = (id: number, enabled: boolean) =>
    useQuery({
        queryKey: ["users", id, "reception-departments"],
        queryFn: () => getReceptionDepartments(id),
        enabled,
    });

const useReceptionDepartmentMutation = (mutationFn: (values: {id: number; depart_ids: number[]}) => Promise<any>) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn,
        onSuccess(data, variables) {
            toast.success(data.message);
            queryClient.invalidateQueries({queryKey: ["users"]});
            queryClient.invalidateQueries({
                queryKey: ["users", variables.id, "reception-departments"],
            });
        },
        onError: (error: any) => {
            toast.error(
                error.response?.data?.message ??
                    "حدث خطأ أثناء تحديث صلاحيات الأقسام",
            );
        },
    });
};

export const useUpdateReceptionDepartments = () =>
    useReceptionDepartmentMutation(({id, depart_ids}) =>
        updateReceptionDepartments(id, depart_ids),
    );

export const useAssignReceptionRole = () =>
    useReceptionDepartmentMutation(({id, depart_ids}) =>
        assignReceptionRole(id, depart_ids),
    );
