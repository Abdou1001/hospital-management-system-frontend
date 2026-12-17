import {z} from "zod";

import {GENDER, STATUS} from "@/types/enums";

/* ============================================================
   Doctor Schedule Form
============================================================ */

export const doctorScheduleFormSchema = z.object({
    schedule_id: z.number().nullable().optional(),

    day_of_week: z.string().min(1, "اليوم مطلوب"),

    shift_type: z.string().min(1, "الفترة مطلوبة"),

    start_time: z
        .string("وقت بداية الدوام مطلوب")
        .regex(
            /^([01]?\d|2[0-3]):([0-5]\d)(:([0-5]\d))?$/,
            "صيغة وقت البداية غير صحيحة",
        ),

    end_time: z
        .string("وقت نهاية الدوام مطلوب")
        .regex(
            /^([01]?\d|2[0-3]):([0-5]\d)(:([0-5]\d))?$/,
            "صيغة وقت النهاية غير صحيحة",
        ),

    max_patients: z
        .number("الحد الأقصى للمرضى مطلوب")
        .int("يجب أن يكون عدداً صحيحاً")
        .min(1, "الحد الأدنى مريض واحد")
        .max(100, "الحد الأقصى 100 مريض"),

    status: z.enum(STATUS),

    notes: z.string().optional(),
}).refine((schedule) => schedule.start_time < schedule.end_time, {
    message: "وقت البداية يجب أن يسبق وقت النهاية",
    path: ["end_time"],
});

/* ============================================================
   Doctor Form Schema
============================================================ */

export const doctorFormSchema = z.object({
    full_name: z
        .string()
        .trim()
        .min(3, "اسم الطبيب يجب أن يكون 3 أحرف على الأقل")
        .max(50),

    password: z
        .union([
            z.literal(""),
            z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل"),
        ])
        .optional(),

    date_of_birth: z
        .string()
        .min(1, "تاريخ الميلاد مطلوب")
        .refine((value) => !Number.isNaN(Date.parse(value)), "تاريخ الميلاد غير صالح")
        .refine((value) => new Date(`${value}T00:00:00`) <= new Date(), "تاريخ الميلاد لا يمكن أن يكون في المستقبل"),

    bio: z.string("الوصف مطلوب").trim().min(10, "الوصف يجب أن يكون 10 أحرف على الأقل").max(5000),

    education: z.string().trim().max(100).optional(),

    gender: z.enum(GENDER),

    department_ids: z
        .array(z.number())
        .min(1, "اختر قسمًا واحدًا على الأقل")
        ,

    email: z
        .union([z.literal(""), z.string().email("البريد الإلكتروني غير صالح")])
        .optional(),

    phone_number: z.string().trim().regex(/^7\d{8}$/, "أدخل رقم هاتف يمني يبدأ بـ 7 ويتكون من 9 أرقام"),

    years_exper: z.number().min(0).max(60),

    consultation_fee: z.number().finite().min(0, "سعر الكشف غير صالح"),

    discount_amount: z.number().finite().min(0, "الخصم غير صالح"),

    notes: z.string().optional(),

    path_image: z.instanceof(File).optional(),

    /* ===============================
       الدوامات
    =============================== */

    schedules: z.array(doctorScheduleFormSchema),
}).refine((values) => values.discount_amount <= values.consultation_fee, {
    message: "قيمة الخصم لا يمكن أن تتجاوز سعر الكشف",
    path: ["discount_amount"],
}).refine((values) => {
    const periods = values.schedules.map((item) => `${item.day_of_week}-${item.shift_type}-${item.start_time}-${item.end_time}`);
    return new Set(periods).size === periods.length;
}, {message: "لا يمكن تكرار فترة الدوام نفسها", path: ["schedules"]});

export type DoctorFormValues = z.infer<typeof doctorFormSchema>;
