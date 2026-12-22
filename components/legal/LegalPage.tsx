import Image from "next/image";
import Link from "next/link";
import {FileText, ShieldCheck} from "lucide-react";

import {LegalPageKey, LegalSection, legalContent} from "@/content/legal-content";

interface LegalPageProps {
    page: LegalPageKey;
}

const navigation = [
    {href: "/about", label: "من نحن"},
    {href: "/privacy-policy", label: "سياسة الخصوصية"},
    {href: "/terms-of-use", label: "شروط الاستخدام"},
    {href: "/delete-account", label: "حذف الحساب"},
];

function LegalSectionContent({section}: {section: LegalSection}) {
    const noticeClass =
        section.notice === "primary"
            ? "border-primary/25 bg-primary/8"
            : section.notice === "warning"
              ? "border-amber-500/30 bg-amber-500/10 dark:border-amber-400/30 dark:bg-amber-400/10"
              : "";

    return (
        <section className={`mb-8 ${noticeClass} ${section.notice ? "rounded-2xl border p-5" : ""}`}>
            {section.heading ? <h2 className="mb-3 text-xl font-bold text-foreground">{section.heading}</h2> : null}
            {section.paragraphs?.map((paragraph, index) => (
                <p key={index} className="mb-3 text-base leading-8 text-muted-foreground">{paragraph}</p>
            ))}
            {section.deletionLink && <Link className="text-primary underline" href="/delete-account">حذف الحساب</Link>}
            {section.bullets ? (
                <ul className="space-y-2 pr-5 text-base leading-8 text-muted-foreground marker:text-primary">
                    {section.bullets.map((bullet, index) => <li key={index}>{bullet}</li>)}
                </ul>
            ) : null}
        </section>
    );
}

export default function LegalPage({page}: LegalPageProps) {
    const content = legalContent[page];
    const isAbout = page === "about";

    return (
        <div className="min-h-screen bg-background text-foreground">
            <header className="border-b bg-card/95">
                <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
                    <Link href="/about" className="flex items-center gap-3" aria-label="مستشفى حضرموت الحديث">
                        <Image src="/hospital_logo.png" alt="شعار مستشفى حضرموت الحديث" width={44} height={44} className="size-11 object-contain" priority />
                        <span className="font-bold">مستشفى حضرموت الحديث</span>
                    </Link>
                    <nav aria-label="روابط الصفحات القانونية" className="hidden items-center gap-4 text-sm text-muted-foreground sm:flex">
                        {navigation.map((item) => <Link key={item.href} href={item.href} className="transition-colors hover:text-foreground">{item.label}</Link>)}
                    </nav>
                </div>
            </header>

            <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
                <div className="mb-10 border-b pb-7">
                    {isAbout ? <Image src="/hospital_logo.png" alt="" width={80} height={80} className="mb-5 size-20 object-contain" priority /> : <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">{page === "privacy" ? <ShieldCheck className="size-6" /> : <FileText className="size-6" />}</div>}
                    <p className="mb-2 text-sm font-semibold text-primary">{content.subtitle}</p>
                    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{content.title}</h1>
                </div>

                <article>{content.sections.map((section, index) => <LegalSectionContent key={`${section.heading ?? "section"}-${index}`} section={section} />)}</article>

                {content.lastUpdated ? <p className="border-t pt-5 text-sm text-muted-foreground">{content.lastUpdated}</p> : null}
            </main>

            <footer className="border-t bg-card">
                <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-4 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:px-6">
                    <span>© {new Date().getFullYear()} مستشفى حضرموت الحديث</span>
                    <nav aria-label="روابط التذييل" className="flex flex-wrap justify-center gap-x-4 gap-y-2">
                        {navigation.map((item) => <Link key={item.href} href={item.href} className="hover:text-foreground">{item.label}</Link>)}
                    </nav>
                </div>
            </footer>
        </div>
    );
}
