import type {Metadata} from "next";

import LegalPage from "@/components/legal/LegalPage";

export const metadata: Metadata = {
    title: "من نحن | مستشفى حضرموت",
    description: "تعرف على مستشفى حضرموت والخدمات الرقمية المتاحة للمرضى.",
};

export default function AboutPage() {
    return <LegalPage page="about" />;
}
