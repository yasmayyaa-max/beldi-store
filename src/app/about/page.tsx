import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "من نحن — Beldi Store",
  description:
    "Beldi Store متجر مغربي متخصص في الحبوب البلدية والمنتجات الطبيعية المغربية، من الأرض حتى لمائدة العائلة المغربية.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return <InfoPage pageKey="about" />;
}
