import type { Metadata } from "next";
import Link from "next/link";
import { Truck, Gift, ShieldCheck } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { ProductImage } from "@/components/Brand";
import { HomeText, TriText } from "@/components/HomeText";
import { getCatalog, getGifts } from "@/lib/catalog";
import { IMAGES } from "@/lib/catalog-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "جميع المنتجات — الحبوب البلدية المغربية",
  description:
    "قمح بلدي، شعير بلدي، ذرة بلدية، فارينة، خلطات الحبوب، السلو البلدي، البروتين الطبيعي وباقات Packs. أسعار نهائية مع توصيل مجاني لجميع أنحاء المغرب.",
  alternates: { canonical: "/products" },
};

const GROUPS = [
  { key: "grain", name: { ar: "الحبوب", fr: "Céréales", en: "Grains" } },
  { key: "blend", name: { ar: "الخلطات", fr: "Mélanges", en: "Blends" } },
  { key: "protein", name: { ar: "البروتين الطبيعي", fr: "Protéine naturelle", en: "Natural protein" } },
  { key: "pack", name: { ar: "الباقات Packs", fr: "Packs", en: "Packs" } },
] as const;

export default async function ProductsPage() {
  const [catalog, gifts] = await Promise.all([getCatalog(), getGifts()]);

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <ProductImage
          src={IMAGES.milling}
          pos="50% 50%"
          alt="حبوب بلدية"
          className="absolute inset-0 h-full w-full"
        />
        <div className="absolute inset-0 bg-green/78" />
        <div className="relative mx-auto max-w-[1240px] px-5 py-20">
          <span className="eyebrow text-gold-2">Catalogue complet</span>
          <h1 className="display mt-4 text-[clamp(2.2rem,5.6vw,4.15rem)] leading-tight text-cream">
            <HomeText k="sec.productsTitle" />
          </h1>
          <p className="mt-4 max-w-2xl text-[1.06rem] leading-relaxed text-cream/82">
            <HomeText k="sec.productsSub" />
          </p>

          <div className="mt-8 flex flex-wrap gap-2.5">
            {GROUPS.map((g) => (
              <a
                key={g.key}
                href={`#g-${g.key}`}
                className="rounded-full border border-cream/30 px-5 py-2.5 text-[0.86rem] font-semibold text-cream/88 transition-colors hover:border-gold-2 hover:text-gold-2"
              >
                <TriText v={g.name} />
              </a>
            ))}
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-3 text-cream/80">
            {[
              { icon: Truck, k: "common.freeDelivery" },
              { icon: Gift, k: "sec.freeGifts" },
              { icon: ShieldCheck, k: "common.cod" },
            ].map((b) => (
              <span key={b.k} className="inline-flex items-center gap-2 text-[0.9rem]">
                <b.icon size={17} className="text-gold-2" />
                <HomeText k={b.k} />
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1240px] px-5">
        {GROUPS.map((g) => {
          const items = catalog.filter((p) =>
            g.key === "pack" ? p.kind === "pack" : p.group === g.key && p.kind !== "pack",
          );
          if (items.length === 0) return null;
          return (
            <section key={g.key} id={`g-${g.key}`} className="scroll-mt-32 py-16">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
                <div>
                  <span className="eyebrow text-olive">{g.name.fr}</span>
                  <h2 className="display mt-2 text-[clamp(1.85rem,3.8vw,2.85rem)] leading-tight text-green">
                    <TriText v={g.name} />
                  </h2>
                </div>
                <span className="num rounded-full border border-line px-4 py-2 text-[0.82rem] font-bold text-muted">
                  {items.length} <HomeText k={items.length > 1 ? "sec.items" : "sec.item"} />
                </span>
              </div>

              <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((p, i) => (
                  <ProductCard key={p.id} product={p} gifts={gifts} index={i} />
                ))}
              </div>
            </section>
          );
        })}

        <section className="mb-16 rounded-[22px] border border-line bg-sand/40 p-8 sm:p-10">
          <h2 className="display text-[1.75rem] text-green">
            <HomeText k="sec.deliveryTitle" />
          </h2>
          <p className="mt-3 max-w-3xl text-[1rem] leading-relaxed text-ink/80">
            <HomeText k="sec.deliverySub" />
          </p>
          <Link href="/checkout" className="btn btn-green mt-6">
            <HomeText k="sec.orderNow" />
          </Link>
        </section>
      </div>
    </>
  );
}
