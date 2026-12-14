import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "سياسة الخصوصية — Beldi Store",
  description: "كيف كنجمعو ونستعملو ونحميو بيانات الزبائن في Beldi Store.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return <InfoPage pageKey="privacy" />;
}
