import type { Metadata } from "next";
import { TrackView } from "@/components/TrackView";
import { getGifts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "تتبع الطلب",
  description: "تتبع حالة طلبك بواسطة رقم الطلب ورقم الهاتف.",
  alternates: { canonical: "/track" },
};

export default async function TrackPage() {
  const gifts = await getGifts();
  return <TrackView gifts={gifts} />;
}
