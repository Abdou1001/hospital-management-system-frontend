import type {Metadata} from "next";

import LegalPage from "@/components/legal/LegalPage";

export const metadata: Metadata = {
    title: "سياسة الخصوصية | مستشفى حضرموت الحديث",
    description: "سياسة خصوصية تطبيق مستشفى حضرموت الحديث وكيفية التعامل مع بيانات المستخدمين.",
};

export default function PrivacyPolicyPage() {
    return <LegalPage page="privacy" />;
}
