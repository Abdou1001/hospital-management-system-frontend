import api from "@/lib/axios";
import {RoleProps} from "@/types/data";
import {UpdateMyProfileSchema} from "@/validation/users/schemas/update-my-profile.schema";
import {
    ChangePhoneNumberSchema,
    ChangePhoneNumberResponse,
} from "@/validation/users/schemas/change-phone-number.schema";

import {
    ChangePasswordResponse,
    ChangePasswordSchema,
} from "@/validation/users/schemas/change-password.schema";

import {UsersResponse} from "@/validation/users/schemas/user.schema";
import {
    ReceptionPermissions,
    ReceptionPermissionsResponse,
} from "@/validation/users/schemas/reception-permissions.schema";

export type {ReceptionPermissions, ReceptionPermissionsResponse} from "@/validation/users/schemas/reception-permissions.schema";

export interface GetUsersParams {
    page?: number;
    limit?: number;
    keyword?: string;
    role?: string;
    gender?: string;
    is_active?: string;
    sort?: string;
}

export async function getUsers(
    params: GetUsersParams,
    signal?: AbortSignal,
): Promise<UsersResponse> {
    const {data} = await api.get("/users", {
        params,
        signal,
    });

    return data;
}

export async function updateMyProfile(
    id: number,
    value: UpdateMyProfileSchema,
) {
    const {data} = await api.put(`/users/${id}`, value);
    return data;
}

export async function changePhoneNumber(
    value: ChangePhoneNumberSchema,
): Promise<ChangePhoneNumberResponse> {
    const {data} = await api.post("/auth/change-phone", value);

    return data;
}

export async function changePassword(
    value: ChangePasswordSchema,
): Promise<ChangePasswordResponse> {
    const {data} = await api.patch("/users/change-password", value);

    return data;
}

export async function changeStatusUsers(id: number) {
    const {data} = await api.patch(`/users/${id}/status`);
    return data;
}

export async function changeRoleUsers(id: number, role: RoleProps["role"]) {
    const {data} = await api.patch(`/users/${id}/role`, {
        role,
    });

    return data;
}

export async function getReceptionPermissions(
    id: number,
): Promise<ReceptionPermissionsResponse> {
    const {data} = await api.get(`/users/${id}/reception-doctors`);
    return data;
}

export async function updateReceptionPermissions(
    id: number,
    permissions: ReceptionPermissions,
) {
    const {data} = await api.put(`/users/${id}/reception-doctors`, permissions);
    return data;
}

/** Assigns the Reception role and its appointment permissions atomically. */
export async function assignReceptionRole(
    id: number,
    permissions: ReceptionPermissions,
) {
    const {data} = await api.put(`/users/${id}/reception-role`, {
        doctor_ids: permissions.doctor_ids,
        can_access_all_appointments: permissions.can_access_all_appointments,
    });
    return data;
}
