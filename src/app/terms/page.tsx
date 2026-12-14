import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "شروط البيع والتوصيل — Beldi Store",
  description:
    "الأسعار النهائية، التوصيل المجاني لجميع أنحاء المغرب، الدفع عند الاستلام، الهدايا المجانية وشروط الطلب.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return <InfoPage pageKey="terms" />;
}
