import type { Metadata } from "next";
import { CheckoutView } from "@/components/CheckoutView";
import { getGifts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "إتمام الطلب",
  description: "أدخل معلوماتك وأكمل طلبك مع الدفع عند الاستلام والتوصيل المجاني لكل المغرب.",
  alternates: { canonical: "/checkout" },
};

export default async function CheckoutPage() {
  const gifts = await getGifts();
  return <CheckoutView gifts={gifts} />;
}
