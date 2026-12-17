"use client";

import {useState} from "react";
import {FieldErrors, useForm, useWatch} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {toast} from "sonner";
import {useDepartments} from "@/hooks/departments/useDepartments";
import {useObjectUrl} from "@/hooks/shared/useObjectUrl";
import ImageUpload from "@/components/shared/image-upload/image-upload";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Textarea} from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {Check, ChevronsUpDown, Eye, EyeOff} from "lucide-react";
import {Badge} from "@/components/ui/badge";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
} from "@/components/ui/command";
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import {
    doctorFormSchema,
    DoctorFormValues,
} from "@/validation/doctors/schemas/doctor-form.schema";
import {Checkbox} from "@/components/ui/checkbox";

import DoctorSchedulesForm from "./doctor-schedule/DoctorSchedulesForm";

interface DoctorFormProps {
    mode: "create" | "edit";
    loading?: boolean;
    imageUrl?: string;
    defaultValues?: Partial<DoctorFormValues>;
    onSubmit: (values: DoctorFormValues, image?: File) => void;
}

export default function DoctorForm({
    mode,
    defaultValues,
    imageUrl,
    onSubmit,
    loading = false,
}: DoctorFormProps) {
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [step, setStep] = useState(1);
    const [showPassword, setShowPassword] = useState(false);
    const objectUrl = useObjectUrl(imageFile);
    const preview = objectUrl ?? imageUrl;

    const {data: departmentsData} = useDepartments({page: 1 });
    const departments = departmentsData?.results ?? [];

    const form = useForm<DoctorFormValues>({
        resolver: zodResolver(doctorFormSchema),
        defaultValues: {
            full_name: "",
            email: "",
            phone_number: "",
            date_of_birth: "",
            password: "",
            bio: "",
            education: "",
            gender: "ذكر",
            department_ids: [],
            years_exper: 0,
            consultation_fee: 0,
            discount_amount: 0,
            notes: "",

            /* الدوامات*/
            schedules: defaultValues?.schedules ?? [],
            ...defaultValues,
        },
    });

    const handleNumberInput = (
        value: string,
        onChange: (value: number | undefined) => void,
    ) => {
        const numericValue = value.replace(/[^0-9.]/g, "");
        onChange(numericValue === "" ? undefined : Number(numericValue));
    };

    const consultationFee = useWatch({control: form.control, name: "consultation_fee"}) ?? 0;
    const discountAmount = useWatch({control: form.control, name: "discount_amount"}) ?? 0;

    /** Validates only the active wizard step before moving forward. */
    const goNext = async () => {
        const fields = step === 1
            ? (mode === "create"
                ? ["full_name", "phone_number", "date_of_birth", "password", "gender"] as const
                : ["full_name", "phone_number", "date_of_birth", "gender"] as const)
            : ["bio", "department_ids", "years_exper", "consultation_fee", "discount_amount"] as const;
        const valid = await form.trigger(fields);

        if (valid && mode === "create" && step === 1 && !form.getValues("password")) {
            if (!form.getValues("password")) form.setError("password", {message: "كلمة المرور مطلوبة"});
            return;
        }
        if (valid) setStep((current) => Math.min(current + 1, 3));
    };

    /**
     * Submits only from the explicit final action, never from native form events
     * caused by Enter or controls mounted while moving through wizard steps.
     */
    const handleFinalSave = () => {
        if (step !== 3 || loading) return;

        void form.handleSubmit(
            (values) => {
                onSubmit(values, imageFile ?? undefined);
            },
            (errors: FieldErrors<DoctorFormValues>) => {
                const hasStepThreeError = Boolean(errors.schedules);
                const hasStepTwoError = Boolean(
                    errors.bio ||
                    errors.education ||
                    errors.department_ids ||
                    errors.years_exper ||
                    errors.consultation_fee ||
                    errors.discount_amount ||
                    errors.notes ||
                    errors.path_image,
                );

                setStep(hasStepThreeError ? 3 : hasStepTwoError ? 2 : 1);
                toast.error("يرجى تصحيح الحقول المطلوبة قبل حفظ التعديلات");
            },
        )();
    };

    return (
        <Form {...form}>
            <form
                className="mx-auto w-full max-w-5xl space-y-5 px-1 sm:space-y-7 sm:px-0"
                onSubmit={(event) => event.preventDefault()}>
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2" aria-label="خطوات النموذج">
                    {["معلومات الحساب", "معلومات الطبيب والرسوم", "أوقات الدوام"].map((label, index) => (
                        <div key={label} className={`min-w-0 rounded-lg px-1 py-2 text-center text-xs sm:px-3 sm:text-sm ${step === index + 1 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                            <span className="block font-semibold">{index + 1}</span><span className="block truncate">{label}</span>
                        </div>
                    ))}
                </div>

                {step === 1 && <>
                {/* اسم الطبيب */}
                <FormField
                    control={form.control}
                    name="full_name"
                    render={({field}) => (
                        <FormItem>
                            <FormLabel>اسم الطبيب <span className="text-destructive">*</span></FormLabel>
                            <FormControl>
                                <Input
                                    placeholder="مثال: د. أحمد محمد باوزير"
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {/* البريد الإلكتروني ورقم الهاتف */}
                <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                        control={form.control}
                        name="email"
                        render={({field}) => (
                            <FormItem>
                                <FormLabel>
                                    البريد الإلكتروني{" "}
                                    <span className="text-xs text-gray-600">
                                        (اختياري)
                                    </span>
                                </FormLabel>
                                <FormControl>
                                    <Input
                                        type="email"
                                        placeholder="doctor@example.com"
                                        {...field}
                                        dir="ltr"
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="phone_number"
                        render={({field}) => (
                            <FormItem>
                                <FormLabel>رقم الهاتف <span className="text-destructive">*</span></FormLabel>
                                <FormControl>
                                    <Input
                                        type="tel"
                                        placeholder="777123456"
                                        dir="ltr"
                                        {...field}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                    {mode === "create" ? <FormField control={form.control} name="password" render={({field}) => <FormItem><FormLabel>كلمة المرور <span className="text-destructive">*</span></FormLabel><FormControl><div className="relative" dir="ltr"><Input {...field} type={showPassword ? "text" : "password"} className="pl-10" /><Button type="button" variant="ghost" size="icon" className="absolute left-0 top-0 h-8 w-8" aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</Button></div></FormControl><FormMessage /></FormItem>} /> : <div className="space-y-2"><FormLabel>كلمة المرور</FormLabel><Input value="••••••••" disabled dir="ltr" aria-label="كلمة المرور غير قابلة للتعديل" /><p className="text-xs text-muted-foreground">لا يمكن تعديل كلمة المرور من هذه الصفحة.</p></div>}
                    <FormField control={form.control} name="date_of_birth" render={({field}) => <FormItem><FormLabel>تاريخ ميلاد الطبيب <span className="text-destructive">*</span></FormLabel><FormControl><Input type="date" max={new Date().toISOString().slice(0, 10)} {...field} /></FormControl><FormMessage /></FormItem>} />
                </div>
                </>}

                {step === 2 && <>
                <FormField
                    control={form.control}
                    name="path_image"
                    render={({field}) => (
                        <FormItem>
                            <FormLabel>صورة الطبيب</FormLabel>
                            <FormControl>
                                <ImageUpload
                                    value={preview}
                                    onChange={(file) => {
                                        setImageFile(file);
                                        field.onChange(file);
                                    }}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="bio"
                    render={({field}) => (
                        <FormItem>
                            <FormLabel>وصف الطبيب</FormLabel>
                            <FormControl>
                                <Textarea
                                    {...field}
                                    className="h-40"
                                    placeholder="اكتب نبذة مختصرة عن الطبيب، مثل تخصص، سنوات الخبرة، وأبرز الخدمات التي يقدمها."
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {/* المؤهل العلمي */}
                <FormField
                    control={form.control}
                    name="education"
                    render={({field}) => (
                        <FormItem>
                            <FormLabel>
                                المؤهل العلمي{" "}
                                <span className="text-xs text-gray-600">
                                    (اختياري)
                                </span>
                            </FormLabel>
                            <FormControl>
                                <Input
                                    placeholder="مثال: البورد العربي في طب الأطفال"
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {/* الجنس والأقسام */}
                <div className="grid gap-4 sm:grid-cols-2">
                    {/* الجنس */}
                    <FormField
                        control={form.control}
                        name="gender"
                        render={({field}) => (
                            <FormItem>
                                <FormLabel>الجنس</FormLabel>
                                <Select
                                    value={field.value}
                                    onValueChange={field.onChange}>
                                    <FormControl>
                                        <SelectTrigger
                                            className="w-full"
                                            dir="rtl">
                                            <SelectValue placeholder="اختر الجنس" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="ذكر">ذكر</SelectItem>
                                        <SelectItem value="أنثى">
                                            أنثى
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {/* الأقسام */}
                    <FormField
                        control={form.control}
                        name="department_ids"
                        render={({field}) => (
                            <FormItem>
                                <FormLabel>الأقسام</FormLabel>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <FormControl>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                className="w-full justify-between">
                                                <div className="flex flex-wrap gap-1">
                                                    {field.value?.length ? (
                                                        departments
                                                            .filter(
                                                                (department) =>
                                                                    field.value!.includes(
                                                                        department.depart_id,
                                                                    ),
                                                            )
                                                            .map(
                                                                (
                                                                    department,
                                                                ) => (
                                                                    <Badge
                                                                        key={
                                                                            department.depart_id
                                                                        }
                                                                        variant="secondary">
                                                                        {
                                                                            department.depart_name
                                                                        }
                                                                    </Badge>
                                                                ),
                                                            )
                                                    ) : (
                                                        <span className="text-muted-foreground">
                                                            اختر الأقسام
                                                        </span>
                                                    )}
                                                </div>
                                                <ChevronsUpDown className="h-4 w-4 opacity-50" />
                                            </Button>
                                        </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-[min(350px,calc(100vw-2rem))] p-0">
                                        <Command>
                                            <CommandInput placeholder="ابحث عن قسم..." />
                                            <CommandEmpty>
                                                لا توجد نتائج.
                                            </CommandEmpty>
                                            <CommandGroup className="max-h-64 overflow-auto">
                                                {departments.map(
                                                    (department) => {
                                                        const checked =
                                                            field.value?.includes(
                                                                department.depart_id,
                                                            ) ?? false;
                                                        return (
                                                            <CommandItem
                                                                key={
                                                                    department.depart_id
                                                                }
                                                                onSelect={() => {
                                                                    if (
                                                                        checked
                                                                    ) {
                                                                        field.onChange(
                                                                            field.value!.filter(
                                                                                (
                                                                                    id,
                                                                                ) =>
                                                                                    id !==
                                                                                    department.depart_id,
                                                                            ),
                                                                        );
                                                                    } else {
                                                                        field.onChange(
                                                                            [
                                                                                ...(field.value ??
                                                                                    []),
                                                                                department.depart_id,
                                                                            ],
                                                                        );
                                                                    }
                                                                }}>
                                                                <Checkbox
                                                                    checked={
                                                                        checked
                                                                    }
                                                                    className="ml-2"
                                                                />
                                                                <span className="flex-1">
                                                                    {
                                                                        department.depart_name
                                                                    }
                                                                </span>
                                                                {checked && (
                                                                    <Check className="h-4 w-4" />
                                                                )}
                                                            </CommandItem>
                                                        );
                                                    },
                                                )}
                                            </CommandGroup>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                {/* سنوات الخبرة ورسوم الكشف */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <FormField
                        control={form.control}
                        name="years_exper"
                        render={({field}) => (
                            <FormItem>
                                <FormLabel>سنوات الخبرة</FormLabel>
                                <FormControl>
                                    <Input
                                        type="text"
                                        inputMode="numeric"
                                        placeholder="مثال: 10"
                                        value={field.value ?? ""}
                                        onChange={(e) =>
                                            handleNumberInput(
                                                e.target.value,
                                                field.onChange,
                                            )
                                        }
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="consultation_fee"
                        render={({field}) => (
                            <FormItem>
                                <FormLabel>رسوم الكشف</FormLabel>
                                <FormControl>
                                    <Input
                                        type="text"
                                        inputMode="numeric"
                                        placeholder="مثال: 5000"
                                        required
                                        min={1000}
                                        value={field.value ?? ""}
                                        onChange={(e) =>
                                            handleNumberInput(
                                                e.target.value,
                                                field.onChange,
                                            )
                                        }
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField control={form.control} name="discount_amount" render={({field}) => (<FormItem><FormLabel>خصم الطبيب</FormLabel><FormControl><Input type="text" inputMode="decimal" value={field.value ?? ""} onChange={(event) => handleNumberInput(event.target.value, field.onChange)} /></FormControl><FormMessage /></FormItem>)} />
                </div>
                <div className="rounded-lg border bg-muted/40 p-4 text-sm">
                    <p>سعر الكشف: {Number(consultationFee).toLocaleString()} ر.ي</p>
                    <p>الخصم: {Number(discountAmount).toLocaleString()} ر.ي</p>
                    <p className="mt-1 font-semibold">السعر بعد الخصم: {Math.max(0, Number(consultationFee) - Number(discountAmount)).toLocaleString()} ر.ي</p>
                </div>

                {/* ملاحظات عامة */}
                <FormField
                    control={form.control}
                    name="notes"
                    render={({field}) => (
                        <FormItem>
                            <FormLabel>
                                ملاحظات{" "}
                                <span className="text-xs text-gray-600">
                                    (اختياري)
                                </span>
                            </FormLabel>
                            <FormControl>
                                <Textarea
                                    {...field}
                                    placeholder="اكتب أي ملاحظات إضافية مثل مواعيد الحضور، الخدمات الخاصة، أو أي معلومات مهمة."
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                </>}

                {step === 3 && <DoctorSchedulesForm control={form.control} watch={form.watch} setValue={form.setValue} />}

                <div className="flex flex-col-reverse gap-2 border-t pt-5 sm:flex-row sm:justify-between sm:gap-3">
                    <Button type="button" variant="outline" className="w-full sm:w-auto" disabled={step === 1 || loading} onClick={() => setStep((current) => current - 1)}>السابق</Button>
                    {step < 3 ? <Button type="button" className="w-full sm:w-auto" onClick={goNext}>التالي</Button> : <Button type="button" className="w-full sm:w-auto" disabled={loading} onClick={handleFinalSave}>{loading ? "جاري حفظ البيانات..." : mode === "edit" ? "حفظ التعديلات" : "حفظ الطبيب"}</Button>}
                </div>
            </form>
        </Form>
    );
}
