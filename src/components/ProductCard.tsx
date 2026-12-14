"use client";

import Link from "next/link";
import { Gift, Truck, ArrowLeft } from "lucide-react";
import { ProductImage } from "./Brand";
import { useLang, useCart } from "./Providers";
import type { Product, GiftItem } from "@/lib/types";
import { minPrice } from "@/lib/types";

export function GiftChips({
  codes,
  gifts,
  className = "",
}: {
  codes: string[];
  gifts: GiftItem[];
  className?: string;
}) {
  const { pick, t } = useLang();
  const items = gifts.filter((g) => codes.includes(g.code));
  if (items.length === 0) return null;
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {items.map((g) => (
        <span
          key={g.code}
          className="inline-flex items-center gap-1.5 rounded-full border border-gold/45 bg-gold/12 px-3 py-1.5 text-[0.76rem] font-bold text-[#7a5713]"
        >
          <Gift size={13} />
          {pick(g.name)}
          <span className="opacity-70">· {t("common.free")}</span>
        </span>
      ))}
    </div>
  );
}

export function ProductCard({
  product,
  gifts,
  index,
}: {
  product: Product;
  gifts: GiftItem[];
  index: number;
}) {
  const { pick, t } = useLang();
  const { add } = useCart();
  const first = product.variants[0];

  return (
    <article className="card reveal flex h-full flex-col" style={{ "--reveal-delay": `${(index % 3) * 90}ms` }}>
      <Link href={`/product/${product.id}`} className="group relative block">
        <ProductImage
          src={product.image}
          pos={product.imagePos}
          alt={pick(product.name)}
          className="aspect-[4/3] w-full"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-green/45 via-transparent to-transparent opacity-70 transition-opacity group-hover:opacity-95" />
        <span className="absolute top-3 start-3 rounded-full bg-cream/92 px-3 py-1 text-[0.72rem] font-bold text-green">
          {product.weightLabel}
        </span>
        {product.kind === "pack" ? (
          <span className="absolute top-3 end-3 rounded-full bg-green px-3 py-1 text-[0.72rem] font-bold text-cream">
            PACK
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="display text-[1.28rem] leading-snug text-green">{pick(product.name)}</h3>
        <p className="mt-1.5 text-[0.86rem] leading-relaxed text-muted">{pick(product.tagline)}</p>

        <GiftChips codes={product.gifts} gifts={gifts} className="mt-3" />

        <div className="mt-auto pt-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <span className="block text-[0.72rem] uppercase tracking-[0.18em] text-muted">
                {t("common.from")}
              </span>
              <span className="num price text-[1.55rem] leading-none">
                {minPrice(product)} <span className="text-[0.95rem]">{t("common.currency")}</span>
              </span>
            </div>
            <Link
              href={`/product/${product.id}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-green px-4 py-2.5 text-[0.82rem] font-bold text-cream transition-transform hover:-translate-y-0.5"
            >
              {t("common.viewProduct")}
              <ArrowLeft size={15} className="rtl:rotate-180" />
            </Link>
          </div>
          {first ? (
            <button
              onClick={() =>
                add({
                  productSlug: product.id,
                  variantId: first.id,
                  name: product.name,
                  label: first.label,
                  grind: first.grind,
                  qty: 1,
                  unitPrice: first.price,
                  image: product.image,
                  imagePos: product.imagePos,
                  gifts: product.gifts,
                })
              }
              className="mt-3 w-full rounded-full border border-green/25 bg-sand/45 py-2.5 text-[0.84rem] font-bold text-green transition-colors hover:bg-green hover:text-cream"
            >
              {t("common.addToCart")} — {first.label}
            </button>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-line/70 bg-sand/30 px-5 py-2.5 text-[0.76rem] text-muted">
        <Truck size={14} className="text-olive" />
        {t("common.freeDelivery")}
      </div>
    </article>
  );
}
