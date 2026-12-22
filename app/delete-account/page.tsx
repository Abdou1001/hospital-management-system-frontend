import type {Metadata} from "next";
import Image from "next/image";
import Link from "next/link";
import {deletionConditions, deletionNotice} from "@/content/account-deletion";
import DeleteAccountForm from "./DeleteAccountForm";

export const metadata: Metadata = {
    title: "حذف حسابك في تطبيق مستشفى حضرموت الحديث",
    description: "حذف حساب المريض بعد التحقق من الهوية ومعرفة ما يحدث للحجوزات وسندات الدفع.",
};

export default function DeleteAccountPage() {
    return (
        <div className="min-h-screen bg-background text-foreground">
            <header className="border-b bg-card">
                <div className="mx-auto flex max-w-5xl items-center gap-3 px-5 py-3 font-bold">
                    <Image src="/hospital_logo.png" alt="شعار مستشفى حضرموت الحديث" width={48} height={48} priority />
                    مستشفى حضرموت الحديث
                </div>
            </header>
            <main className="mx-auto max-w-5xl px-5 py-10 sm:py-16">
                <h1 className="text-2xl font-bold leading-relaxed sm:text-3xl">حذف حسابك في تطبيق مستشفى حضرموت الحديث</h1>
                <p className="mt-3 max-w-3xl leading-8 text-muted-foreground">
                    يمكنك حذف حسابك في تطبيق مستشفى حضرموت الحديث من خلال هذه الصفحة دون الحاجة إلى تثبيت التطبيق. يرجى إدخال بيانات حسابك للتحقق من هويتك قبل تنفيذ عملية الحذف.
                </p>
                <div className="mt-9 grid items-start gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
                    <section className="space-y-4 leading-8">
                        <h2 className="text-xl font-bold text-primary">ماذا يحدث بعد الحذف؟</h2>
                        <p>{deletionNotice}</p>
                        <ul className="list-disc space-y-2 pr-5 text-muted-foreground marker:text-primary">
                            {deletionConditions.map((line) => <li key={line}>{line}</li>)}
                        </ul>
                        <Link className="text-primary underline" href="/privacy-policy">سياسة الخصوصية</Link>
                    </section>
                    <div className="rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
                        <DeleteAccountForm />
                        <p className="mt-6 border-t pt-4 text-sm leading-7 text-muted-foreground">
                            الحذف الذاتي متاح للمرضى فقط. لحذف حساب طبيب أو موظف استقبال أو إدارة وبياناته، يرجى التواصل مع إدارة المستشفى.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
}
