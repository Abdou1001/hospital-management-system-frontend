import {z} from "zod";
import {toLocalYemenPhone} from "@/lib/phone";

export const deleteAccountSchema = z.object({
    phone_number: z.string().refine((v) => /^7\d{8}$/.test(toLocalYemenPhone(v)), "أدخل رقم هاتف يمنيًا صحيحًا"),
    current_password: z.string().min(1, "أدخل كلمة المرور الحالية").max(1024),
    confirmed: z.boolean().refine(Boolean, "يلزم تأكيد قراءة الشروط"),
});

export type DeleteAccountValues = z.infer<typeof deleteAccountSchema>;
