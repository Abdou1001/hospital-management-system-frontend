import type {Metadata} from "next";

import LegalPage from "@/components/legal/LegalPage";

export const metadata: Metadata = {
    title: "شروط الاستخدام | مستشفى حضرموت",
    description: "شروط استخدام تطبيق مستشفى حضرموت والحجوزات الطبية.",
};

export default function TermsOfUsePage() {
    return <LegalPage page="terms" />;
}
