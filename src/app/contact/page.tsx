import type { Metadata } from "next";
import { ContactBlock } from "@/components/InfoPage";
import { getSettings } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "اتصل بنا — Beldi Store",
  description: "تواصل مع Beldi Store عبر الهاتف، واتساب، إنستغرام، فيسبوك أو نموذج الاتصال.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await getSettings();
  return (
    <section className="mx-auto max-w-[1240px] px-5 py-14">
      <h1 className="display text-[clamp(2.15rem,5vw,3.45rem)] leading-tight text-green">اتصل بنا</h1>
      <p className="mt-3 max-w-2xl text-[1.05rem] leading-relaxed text-ink/78">
        كل ما عندكم من أسئلة على المنتجات، الأوزان، الباقات أو التوصيل — راسلونا ونجاوبوكم.
      </p>
      <div className="mt-11">
        <ContactBlock settings={settings} />
      </div>
    </section>
  );
}
