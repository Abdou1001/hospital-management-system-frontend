"use client";

import {useRef, useState} from "react";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {CircleCheck, Eye, EyeOff, Loader2} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Checkbox} from "@/components/ui/checkbox";
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle} from "@/components/ui/alert-dialog";
import {deleteAccountSchema, DeleteAccountValues} from "@/validation/auth/schemas/delete-account.schema";
import {useDeleteAccount} from "@/hooks/auth/useDeleteAccount";

export default function DeleteAccountForm() {
    const [open, setOpen] = useState(false);
    const [visible, setVisible] = useState(false);
    const submitting = useRef(false);
    const form = useForm<DeleteAccountValues>({
        resolver: zodResolver(deleteAccountSchema),
        defaultValues: {phone_number: "", current_password: "", confirmed: false},
        mode: "onChange",
    });
    const mutation = useDeleteAccount(form.getValues);
    const confirm = () => {
        if (submitting.current || !open) return;
        submitting.current = true;
        mutation.mutate(undefined, {
            onSettled: () => {
                form.reset();
                setVisible(false);
                setOpen(false);
                submitting.current = false;
            },
        });
    };

    if (mutation.isSuccess) return (
        <section role="status" className="space-y-4 leading-8">
            <CircleCheck className="size-10 text-primary" />
            <h2 className="text-xl font-bold">تم حذف حسابك بنجاح</h2>
            <p>تم حذف حسابك وبيانات تسجيل الدخول المرتبطة به. يمكنك إنشاء حساب جديد مستقبلًا إذا رغبت في استخدام خدمات التطبيق مرة أخرى.</p>
        </section>
    );

    return (
        <Form {...form}>
            <form className="space-y-6" onSubmit={form.handleSubmit(() => setOpen(true))}>
                <h2 className="text-xl font-bold">التحقق من الهوية</h2>
                <FormField control={form.control} name="phone_number" render={({field}) => (
                    <FormItem>
                        <FormLabel>رقم الهاتف</FormLabel>
                        <FormControl><Input type="tel" dir="ltr" placeholder="7xxxxxxxx" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />
                <FormField control={form.control} name="current_password" render={({field}) => (
                    <FormItem>
                        <FormLabel>كلمة المرور الحالية</FormLabel>
                        <div className="relative">
                            <FormControl><Input className="pl-11" type={visible ? "text" : "password"} autoComplete="current-password" {...field} /></FormControl>
                            <Button type="button" variant="ghost" size="icon" className="absolute left-0 top-0"
                                aria-label={visible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"} onClick={() => setVisible(!visible)}>
                                {visible ? <EyeOff /> : <Eye />}
                            </Button>
                        </div>
                        <FormMessage />
                    </FormItem>
                )} />
                <FormField control={form.control} name="confirmed" render={({field}) => (
                    <FormItem className="flex items-start gap-3">
                        <FormControl><Checkbox className="mt-1" checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                        <FormLabel className="leading-6">قرأت شروط حذف الحساب وأفهم أن العملية نهائية ولا يمكن التراجع عنها.</FormLabel>
                    </FormItem>
                )} />
                {mutation.error && <p role="alert" className="text-sm text-destructive">{mutation.error.message}</p>}
                <Button type="submit" variant="destructive" className="w-full" disabled={!form.formState.isValid || mutation.isPending}>
                    حذف الحساب نهائيًا
                </Button>
            </form>
            <AlertDialog open={open} onOpenChange={(value) => {if (!submitting.current) setOpen(value);}}>
                <AlertDialogContent dir="rtl">
                    <AlertDialogHeader>
                        <AlertDialogTitle>هل أنت متأكد من حذف حسابك؟</AlertDialogTitle>
                        <AlertDialogDescription>لا يمكن التراجع عن الحذف. ستُلغى الحجوزات المعلقة لليوم والأيام القادمة.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <Button variant="outline" disabled={mutation.isPending} onClick={() => setOpen(false)}>تراجع</Button>
                        <Button variant="destructive" disabled={mutation.isPending} onClick={confirm}>
                            {mutation.isPending && <Loader2 className="animate-spin" />} تأكيد حذف الحساب
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </Form>
    );
}
