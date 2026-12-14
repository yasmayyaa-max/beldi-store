import type { Metadata } from "next";
import { CartView } from "@/components/CartView";
import { getGifts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "سلة المشتريات",
  description: "راجع منتجاتك، الهدايا المجانية، والمجموع النهائي مع التوصيل المجاني.",
  alternates: { canonical: "/cart" },
};

export default async function CartPage() {
  const gifts = await getGifts();
  return <CartView gifts={gifts} />;
}
