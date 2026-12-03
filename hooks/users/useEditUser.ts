import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {toast} from "sonner";

import {
    assignReceptionRole,
    changeRoleUsers,
    changeStatusUsers,
    getReceptionPermissions,
    ReceptionPermissions,
    updateReceptionPermissions,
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

export const useReceptionPermissions = (id: number, enabled: boolean) =>
    useQuery({
        queryKey: ["users", id, "reception-doctors"],
        queryFn: () => getReceptionPermissions(id),
        enabled,
    });

type ReceptionPermissionVariables = {id: number} & ReceptionPermissions;

const useReceptionPermissionMutation = (
    mutationFn: (values: ReceptionPermissionVariables) => Promise<any>,
) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn,
        onSuccess(data, variables) {
            toast.success(data.message ?? "تم تحديث صلاحيات موظف الاستقبال بنجاح");
            queryClient.invalidateQueries({queryKey: ["users"]});
            queryClient.invalidateQueries({
                queryKey: ["users", variables.id, "reception-doctors"],
            });
        },
        onError: (error: any) => {
            toast.error(
                error.response?.data?.message ??
                    "حدث خطأ أثناء تحديث صلاحيات موظف الاستقبال",
            );
        },
    });
};

export const useUpdateReceptionPermissions = () =>
    useReceptionPermissionMutation(({id, doctor_ids, can_access_all_appointments}) =>
        updateReceptionPermissions(id, {doctor_ids, can_access_all_appointments}),
    );

export const useAssignReceptionRole = () =>
    useReceptionPermissionMutation(({id, doctor_ids, can_access_all_appointments}) =>
        assignReceptionRole(id, {doctor_ids, can_access_all_appointments}),
    );
