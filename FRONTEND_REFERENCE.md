# مرجع الواجهة الأمامية لمشروع نظام إدارة المستشفى (Frontend Reference)

تم إنشاء هذا الدليل ليكون مرجعًا عمليًا ومباشرًا لتطوير وصيانة الواجهة الأمامية للمشروع، مع توثيق الأنماط الفعلية القائمة، وهيكلة الملفات، وقواعد العمل، لتجنب إعادة الشرح أو فرض أنماط غريبة عن الكود الحالي.

---

## 1. نظرة عامة على المشروع (Project Overview)

- **طبيعة التطبيق:** لوحة تحكم وإدارة لنظام مستشفى (Hospital Management System) تدعم اللغة العربية واتجاه اليمين لليسار (RTL).
- **المنصة الأساسية:** إطار العمل **Next.js 16 (App Router)** مع **React 19** و**TypeScript**.
- **الهدف الوظيفي:** إدارة الأقسام الطبية، الأطباء، المواعيد، الإعلانات، الحسابات البنكية، والمستخدمين، مع نظام مصادقة وصلاحيات.

---

## 2. حزمة التقنيات (Tech Stack)

بناءً على `package.json` وملفات التهيئة:

| المكتبة / الأداة | الإصدار | الوظيفة ودورها في المشروع |
| :--- | :--- | :--- |
| **Next.js** | `16.2.6` | إطار العمل الرئيسي (App Router)، التوجيه (Routing)، والـ Server Components/Client Components. |
| **React / React-DOM** | `19.2.4` | مكتبة واجهة المستخدم الأساسية. |
| **TypeScript** | `^5` | التحقق من الأنواع وضمان Type Safety عبر كامل المشروع. |
| **Tailwind CSS** | `^4` | إطار عمل التنسيق (مع `@tailwindcss/postcss` ونظام المتغيرات في `globals.css`). |
| **Shadcn UI + Radix UI** | `^4.8.0` / `^1.4.3` | مكتبة مكوّنات الواجهة القابلة لإعادة الاستخدام وإمكانية الوصول (Primitives). |
| **@tanstack/react-query** | `^5.101.2` | إدارة بيانات الخادم (Server State)، الـ Caching، وجلب/تعديل البيانات (Queries & Mutations). |
| **@tanstack/react-table** | `^8.21.3` | إدارة جداول البيانات المتقدمة، الفلترة، والتقسيم (Pagination). |
| **Axios** | `^1.16.1` | عميل HTTP موحد للتواصل مع الـ Backend عبر Cookies معتمدة. |
| **React Hook Form** | `^7.76.1` | إدارة النماذج والتحكم في حالات الحقول وحركات الإرسال. |
| **Zod** | `^4.4.3` | التحقق من صحة البيانات (Schema Validation) للنماذج واستجابات الـ API. |
| **@hookform/resolvers** | `^5.4.0` | ربط Zod مع React Hook Form عبر `zodResolver`. |
| **Zustand** | `^5.0.13` | إدارة الحالة العامة للمصادقة وتخزين بيانات المستخدم الحالي في العميل. |
| **Sonner** | `^2.0.7` | عرض التنبيهات والإشعارات الفورية (Toast Notifications) بدعم RTL. |
| **Lucide React** | `^1.16.0` | أيقونات النظام. |
| **Recharts** | `^3.8.0` | الرسوم البيانية والإحصائيات في لوحة التحكم. |
| **jose** | `^6.2.8` | التعامل مع الـ JWT وفك تشفيره عند الحاجة. |
| **React Day Picker** | `^10.0.1` | اختيار التواريخ والتقويم. |

---

## 3. هيكلة المشروع (Project Structure)

```text
FrontEnd/
├── app/                              # مسارات Next.js (App Router)
│   ├── (auth)/                       # مسارات المصادقة (صفحة تسجيل الدخول /login)
│   ├── (dashboard)/                  # مسارات لوحة التحكم
│   │   └── dashboard/
│   │       ├── [resource]/           # صفحات الموارد (departments, doctors, users, ...)
│   │       │   ├── page.tsx          # صفحة الجدول والقائمة للمورد
│   │       │   ├── create/page.tsx   # صفحة الإضافة
│   │       │   ├── [id]/page.tsx     # صفحة التفاصيل أو التعديل
│   │       │   └── _components/      # مكونات محلية خاصة بالمسار (مثل الـ Toolbar)
│   │       ├── components/           # مكونات مشتركة خاصة بالداشبورد (forms, table, dialogs)
│   │       ├── AuthGuard.tsx         # حارس الصلاحيات داخل الداشبورد
│   │       └── layout.tsx            # تخطيط الداشبورد (AuthProvider, Sidebar, ...)
│   ├── globals.css                   # إعدادات Tailwind v4 والمتغيرات
│   ├── layout.tsx                    # التخطيط العام للجذر (HTML dir=rtl, Cairo font, QueryProvider, Toaster)
│   └── not-found.tsx                 # صفحة الخطأ 404
├── components/
│   ├── ui/                           # عناصر Shadcn UI الأولية (Button, Input, Form, Dialog, ...)
│   ├── shared/                       # مكونات مشتركة عامة (HeaderSection, ImageUpload, Sidebar)
│   ├── providers/                    # موفرو السياق العام (QueryProvider, AuthProvider)
│   └── table/                        # مكونات إضافية للجداول
├── hooks/                            # Custom Hooks مقسمة حسب النطاق (Domain)
│   ├── <domain>/                     # خطافات الموارد (departments, doctors, auth, users, ...)
│   ├── shared/                       # خطافات عامة (مثل useTableFilters)
│   ├── useConfirm.ts                 # (موجود حاليًا كملف فارغ)
│   └── useApiError.ts                # (موجود حاليًا كملف فارغ)
├── services/                         # طبقة استدعاءات الـ HTTP (Axios API calls)
│   └── <resource>.api.ts             # ملفات الـ API (مثل auth.api.ts, departments.api.ts)
├── store/                            # إدارة الحالة العامة عبر Zustand (auth.store.ts)
├── validation/                       # مخططات Zod للتحقق من المدخلات واستجابات الخادم
│   └── <domain>/schemas/             # مثل create-department.schema.ts
├── types/                            # تعريفات TypeScript العامة، الفلاتر (filter.ts)، والـ Enums
├── lib/                              # أدوات مساعدة (axios.ts الموحد، formatNumber.ts، utils.ts)
├── proxy.ts                          # وسيط توجيه المسارات وحماية الـ Dashboard عبر الكوكيز
└── docs/                             # التوثيق الداخلي للمشروع
```

> **ملاحظة مهمة على المسارات (Path Aliases):**  
> في ملف `tsconfig.json`:
> ```json
> "paths": {
>   "@/api/*": ["./services/*"],
>   "@/*": ["./*"]
> }
> ```
> المجلد الفعلي هو `services/`، لكن يتم استيراد خدماته عبر الاسم المستعار `@/api/<resource>.api`.

---

## 4. اتفاقيات كتابة الكود (Coding Conventions)

1. **لغة التوثيق والواجهة:** اللغة العربية هي اللغة المعتمدة لنصوص الواجهة ورسائل الـ Toast ومسميات الفلاتر.
2. **استخدام TypeScript:** يُلزم بتعريف أنواع واضحة لكل مدخل ومخرج؛ يتم استنتاج الأنواع (Type Inference) من Zod schemas كلما أمكن (`z.infer<typeof schema>`).
3. **التسمية (Naming Conventions):**
   - **ملفات الـ Services:** `<domain>.api.ts` داخل `services/`.
   - **ملفات الـ Hooks:** `use<Resource>.ts` للقراءة، `useCreate<Resource>.ts` للإضافة، `useUpdate<Resource>.ts` للتعديل، `useDelete<Resource>.ts` للحذف.
   - **ملفات الـ Schemas:** `<action>-<resource>.schema.ts` أو `<resource>.schema.ts` داخل `validation/<domain>/schemas/`.
   - **المكونات (Components):** يوجد تفاوت حالي بين PascalCase (مثل `DepartmentForm.tsx`, `DataTable.tsx`) و camelCase (مثل `headerSection.tsx`, `departmentsToolbar.tsx`) أو kebab-case (مثل `image-upload.tsx`). يُفضل اتباع النمط السائد في المجلد الذي تعمل داخله دون فرض إعادة تسمية شاملة.
4. **توجيه `"use client"`:**
   - يوضع في بداية أي ملف يحتوي على React Hooks أو حالة (State) أو أحداث تفاعلية (onClick, onChange) أو استخدام TanStack Query / Zustand / Forms.
5. **تنظيم الاستيرادات (Import Order):**
   - المكتبات الخارجية أولًا (`react`, `next/*`, `@tanstack/*`, `sonner`).
   - مكونات الواجهة (`@/components/ui/*`, `@/components/shared/*`).
   - الـ Hooks المخصصة (`@/hooks/*`).
   - الـ Services والـ API (`@/api/*`).
   - المخططات والأنواع (`@/validation/*`, `@/types/*`).

---

## 5. المكونات والـ Custom Hooks (Components and Hooks)

### أ) تدفق البيانات الصارم (Architecture Flow)
```text
Component / Page
       │
       ▼
Custom Hook (useQuery / useMutation)
       │
       ▼
Service Layer (@/api/<domain>.api.ts)
       │
       ▼
Axios Instance (@/lib/axios.ts)
       │
       ▼
Backend API
```
- **قاعدة ذهبية:** لا تستدعِ Axios مباشرة داخل الصفحات أو المكونات إطلاقًا. الاستثناء الوحيد في المشروع هو `useCurrentUser.ts` الذي يستدعي Axios داخل الـ hook مباشرة.

### ب) نمط الـ Query Hook (مثال: `hooks/departments/useDepartments.ts`)
```ts
import { useQuery } from "@tanstack/react-query";
import { getDepartments } from "@/api/departments.api";
import { DepartmentFilters } from "@/types/filter";

export function useDepartments(params?: DepartmentFilters) {
    return useQuery({
        queryKey: ["departments", params],
        queryFn: () => getDepartments(params),
    });
}
```

### ج) نمط الـ Mutation Hook مع الإبطال والـ Toast (مثال: `hooks/departments/useCreateDepartment.ts`)
```ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createDepartment } from "@/api/departments.api";

export function useCreateDepartment() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createDepartment,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["departments"] });
            toast.success("تم إنشاء القسم بنجاح.");
        },
        onError: (error: any) => {
            const errors = error.response?.data?.errors;
            if (errors?.length) {
                errors.forEach((err: any) => toast.error(err.message));
            } else {
                toast.error(error.response?.data?.message || "حدث خطأ أثناء العملية");
            }
        },
    });
}
```

### د) مزامنة فلاتر الجداول مع الـ URL (`hooks/shared/useTableFilters.ts`)
يتم استخدام `useTableFilters` لقراءة معلمات البحث من الـ URL وتحديثها تلقائيًا دون فقدان الحالة عند التحديث:
```ts
const { filters, setFilters } = useTableFilters(DEPARTMENT_FILTERS);
const { data, isLoading } = useDepartments(filters);
```

---

## 6. التكامل مع الـ API (API Integration)

### أ) إعداد Axios الموحد (`lib/axios.ts`)
```ts
import axios from "axios";

export default axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    withCredentials: true, // يرسل الـ Cookies تلقائيًا مع كل طلب
});
```

### ب) إعادة التوجيه والـ Proxy في `next.config.ts`
يقوم التطبيق بإعادة توجيه مسارات `/api/:path*` إلى رابط الباك إند:
```ts
async rewrites() {
    return [
        {
            source: "/api/:path*",
            destination: `${process.env.BACKEND_URL}/api/:path*`,
        },
    ];
}
```

### ج) كتابة الخدمات في `services/<domain>.api.ts`
- يتم تمرير الفلاتر والمعلمات عبر `{ params }`.
- عند إرسال ملفات/صور يتم استخدام `FormData` وضبط الترويسة `multipart/form-data`:
```ts
export async function createDepartment(data: CreateDepartmentValues) {
    const formData = new FormData();
    formData.append("depart_name", data.depart_name);
    if (data.path_image) {
        formData.append("path_image", data.path_image);
    }

    const { data: response } = await api.post("/departments", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    return response;
}
```

---

## 7. المصادقة والصلاحيات (Authentication and Authorization)

1. **طريقة المصادقة:** تعتمد على الكوكيز (HttpOnly Cookie باسم `token`) المتبادلة بين الخادم والمتصفح بفضل `withCredentials: true`.
2. **إدارة حالة المستخدم بالعميل (`store/auth.store.ts`):**
   - مخزن Zustand يحتوي على `user` و `isLoading` ودوال `setUser`, `setLoading`, `clearUser`.
   - يتم الوصول للمخزن عبر الخطاف المساعد `useAuth`.
3. **استرجاع الجلسة ومزامنتها (`components/providers/AuthProvider.tsx`):**
   - مكوّن يلتف حول صفحات الداشبورد، يستدعي `useCurrentUser` (طلب `GET /auth/me`) ويحدّث Zustand تلقائيًا.
4. **حماية المسارات (Route Protection):**
   - **الطبقة الفعالة:** ملف `proxy.ts` الذي يفحص وجود الكوكي `token` على مسارات `/dashboard/:path*`، ويعيد التوجيه إلى `/login` إذا لم يكن مسجلًا، أو إلى `/dashboard` إذا فتح المسجل صفحة الدخول.
   - **مكوّن `AuthGuard.tsx`:** موجود داخل `app/(dashboard)/dashboard/AuthGuard.tsx` ولكن التحقق البرمجي فيه **معلّق حاليًا (Commented out)**، لذا الحماية المعتمدة حاليًا هي عبر فحص الـ cookie في `proxy.ts`.

---

## 8. إدارة الحالة والبيانات (State & Data Management)

- **بيانات الخادم (Server State):** تُدار بالكامل عبر **TanStack Query (React Query)**؛ الذاكرة المخبأة (Cache) تُدار بالمفاتيح مثل `["departments", filters]` و `["department", id]`.
- **حالة العميل العامة (Client State):** مقتصرة حاليًا على جلسة المصادقة عبر **Zustand** (`useAuthStore`). لا تستخدم Zustand لحفظ بيانات الجداول أو الموارد التي يجب أن تأتي من React Query.
- **حالة العميل المحلية (Local State):** `useState` داخل النماذج والمكونات للحالات المؤقتة (مثل معاينة الصور، فتح النوافذ المنبثقة).
- **حالة معلمات البحث (URL Search Params):** متزامنة عبر `useTableFilters`.

---

## 9. النماذج والتحقق من البيانات (Forms & Validation)

### أ) نمط النماذج المتبع
- دمج **React Hook Form** مع **Zod** باستخدام `zodResolver`.
- استخدام مكوّنات Shadcn Form: `<Form>`, `<FormField>`, `<FormItem>`, `<FormLabel>`, `<FormControl>`, `<FormMessage>`.

### ب) نموذج مشترك للإضافة والتعديل (مثل `DepartmentForm.tsx`)
- يقبل خصائص: `mode` ("create" | "edit")، `defaultValues`، `loading` (مربوط بـ `isPending`)، و `onSubmit`.
- يدعم رفع الصور ومعاينتها محليًا باستخدام `URL.createObjectURL(imageFile)` أو استخدام `imageUrl` القادم من الخادم.

```tsx
const form = useForm<CreateDepartmentValues>({
    resolver: zodResolver(createDepartmentSchema),
    defaultValues: {
        depart_name: "",
        ...defaultValues,
    },
});
```

---

## 10. التصميم ونظام الواجهة (UI & Styling)

- **الاتجاه واللغة:** `dir="rtl"` و `lang="ar"` في وسم `html` بـ `app/layout.tsx`.
- **الخط المعتمد:** خط **Cairo** من Google Fonts عبر متغير CSS: `--font-cairo`.
- **Tailwind CSS v4:** يتم استيراد المعايير عبر `@import "tailwindcss";` في `globals.css` مع لوحة ألوان مبنية على صيغة `oklch`.
- **نظام المكونات:** مكوّنات **Shadcn UI** موجودة في `components/ui/` (تعتمد على `cva` و `clsx` و `tailwind-merge` عبر `cn(...)` في `lib/utils.ts`).
- **إشعارات Sonner:** مضبوطة بالاتجاه الأيمن وموقعها أعلى اليسار: `<Toaster dir="rtl" position="top-left" />`.

---

## 11. معالجة الأخطاء والتحميل (Error Handling & Loading)

1. **حالات التحميل (Loading States):**
   - **الاستعلامات (Queries):** استخدام `isLoading` لعرض الهياكل التقديرية (Skeletons)، مثل `DataTableSkeleton` أو `DashboardSkeleton`.
   - **العمليات (Mutations):** استخدام `isPending` لتعطيل أزرار الحفظ وعرض مؤشر التحميل (Spinner) أثناء تنفيذ الحفظ أو الحذف.
   - **التحميل العام للجلسة:** `AuthProvider` يعرض `<Spinner />` يملأ الشاشة أثناء جلب المستخدم من `/auth/me`.
2. **البيانات الفارغة (Empty States):**
   - في `DataTable.tsx`: عند غياب السجلات يظهر صف يحتوي على نص: `"لا توجد بيانات"`.
3. **معالجة أخطاء الـ API:**
   - تتم داخل كولباك `onError` في الـ mutation hooks وتُعرض للمستخدم عبر `toast.error()`.
   - النمط القياسي لفحص رسائل الخطأ:
     ```ts
     const errors = error.response?.data?.errors;
     if (errors?.length) {
         errors.forEach((err: any) => toast.error(err.message));
     } else {
         toast.error(error.response?.data?.message || "رسالة افتراضية");
     }
     ```
   - **تنبيه:** لا يوجد حتى الآن معالج خطأ موحد لـ `useQuery` (الملف `hooks/useApiError.ts` فارغ حاليًا).

---

## 12. قواعد لتنفيذ المهام المستقبلية (Rules for Future Tasks)

1. **لا تضيف مكتبات جديدة:** الحزمة الحالية تغطي كافة المتطلبات (Shadcn, React Query, Zustand, Zod, Hook Form, Recharts, Lucide).
2. **لا تستدعِ Axios مباشرة من الصفحات:** اتبع التسلسل: `Page` ← `Hook` ← `Service` ← `lib/axios`.
3. **أعد استخدام المكونات المشتركة:**
   - للجداول: استخدم `DataTable` و `useTableFilters`.
   - لترويسة الصفحات: استخدم `HeaderSection`.
   - لرفع الصور: استخدم `ImageUpload`.
   - للنماذج المشتركة: اتبع أسلوب `mode="create" | "edit"`.
4. **المسارات والاستيراد:** تذكر أن `@/api/*` يشير لمجلد `services/*`.
5. **إبطال الـ Query Cache:** دائمًا أبطل المفاتيح المرتبطة بعد نجاح الـ Mutation (`queryClient.invalidateQueries({ queryKey: [...] })`).
6. **احترام RTL والعربية:** جميع العناوين ورسائل النجاح والخطأ والفلاتر تُكتب باللغة العربية مع مراعاة اتجاه النصوص.
7. **لا تغيّر بنية المصادقة:** نظام الكوكيز عبر `proxy.ts` ومخزن `auth.store.ts` يعمل كمنظومة متكاملة؛ لا تستبدلها بـ localStorage أو أنظمة أخرى دون طلب صريح.

---

## 13. ملفات أساسية ينبغي الرجوع إليها (Important Files)

| الملف | مساره | سبب الرجوع إليه |
| :--- | :--- | :--- |
| **Axios Instance** | `lib/axios.ts` | لفهم إعدادات الاتصال بالخادم، والـ baseURL، واعتماد الكوكيز. |
| **Auth Proxy** | `proxy.ts` | لفهم قواعد توجيه وحماية مسارات لوحة التحكم وصفحة الدخول. |
| **Auth Store** | `store/auth.store.ts` | لمعرفة نوع بيانات المستخدم `User` وحالة المصادقة المسجلة. |
| **Auth Provider** | `components/providers/AuthProvider.tsx` | لفهم كيفية مزامنة جلسة المستخدم مع الواجهة فور تشغيل التطبيق. |
| **Table Filters Hook** | `hooks/shared/useTableFilters.ts` | لفهم كيفية مزامنة فلاتر أي جدول جديد مع معلمات عنوان المتصفح (URL). |
| **Generic DataTable** | `app/(dashboard)/dashboard/components/table/DataTable.tsx` | المرجع المعتمد لعرض الجداول، الـ Pagination، والـ Skeleton. |
| **Reusable Form Sample** | `app/(dashboard)/dashboard/components/forms/DepartmentForm.tsx` | نموذج عملي يوضح الربط بين React Hook Form و Zod ومعاينة الصور ووضعيتي create/edit. |
| **Mutation Hook Sample** | `hooks/departments/useCreateDepartment.ts` | النموذج القياسي لربط الـ Mutation بإشعارات Sonner وإبطال الكاش. |
| **Global Layout** | `app/layout.tsx` | مرجع خط Cairo، وتكوين اتجاه RTL، وموفري السياق (Providers). |
| **Filter Types** | `types/filter.ts` | لمعرفة قيم الفلاتر الافتراضية وهياكل معلمات الاستعلام. |
