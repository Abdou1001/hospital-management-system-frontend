import {z} from "zod";

export const receptionPermissionsSchema = z.object({
    doctor_ids: z.array(z.number().int().positive()),
    can_access_all_appointments: z.boolean(),
});

export type ReceptionPermissions = z.infer<typeof receptionPermissionsSchema>;

export const receptionPermissionsResponseSchema = z.object({
    status: z.literal("success"),
    message: z.string().optional(),
    results: receptionPermissionsSchema,
});

export type ReceptionPermissionsResponse = z.infer<
    typeof receptionPermissionsResponseSchema
>;
