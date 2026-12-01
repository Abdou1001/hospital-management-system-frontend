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

export interface ReceptionDepartmentAssignment {
    depart_id: number;
}

export interface ReceptionDepartmentsResponse {
    status: "success";
    message: string;
    results: ReceptionDepartmentAssignment[];
}

export async function getReceptionDepartments(
    id: number,
): Promise<ReceptionDepartmentsResponse> {
    const {data} = await api.get(`/users/${id}/reception-departments`);
    return data;
}

export async function updateReceptionDepartments(id: number, depart_ids: number[]) {
    const {data} = await api.put(`/users/${id}/reception-departments`, {
        depart_ids,
    });
    return data;
}

/** Assigns the Reception role and its departments in one backend transaction. */
export async function assignReceptionRole(id: number, depart_ids: number[]) {
    const {data} = await api.put(`/users/${id}/reception-role`, {depart_ids});
    return data;
}
