"use client";

import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingBag, Truck, Gift, ShieldCheck, ArrowLeft } from "lucide-react";
import { ProductImage } from "./Brand";
import { useCart, useLang } from "./Providers";
import type { GiftItem } from "@/lib/types";

export function CartView({ gifts }: { gifts: GiftItem[] }) {
  const { items, subtotal, setQty, remove, giftCodes } = useCart();
  const { t, pick } = useLang();

  return (
    <div className="mx-auto max-w-[1240px] px-5 py-12">
      <h1 className="display text-[clamp(2rem,4.6vw,3.15rem)] leading-tight text-green">{t("cart.title")}</h1>

      {items.length === 0 ? (
        <div className="mt-10 rounded-[22px] border border-line bg-paper p-12 text-center">
          <ShoppingBag size={40} className="mx-auto text-muted" />
          <h2 className="display mt-5 text-[1.65rem] text-green">{t("cart.empty")}</h2>
          <p className="mt-2 text-ink/70">{t("cart.emptySub")}</p>
          <Link href="/products" className="btn btn-green mt-7">
            {t("common.discover")}
            <ArrowLeft size={17} className="rtl:rotate-180" />
          </Link>
        </div>
      ) : (
        <div className="mt-9 grid gap-8 lg:grid-cols-[1.35fr_0.65fr]">
          {/* items */}
          <div className="space-y-4">
            {items.map((item) => (
              <article
                key={item.key}
                className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-paper p-4"
              >
                <ProductImage
                  src={item.image}
                  pos={item.imagePos}
                  alt={pick(item.name)}
                  className="h-24 w-28 shrink-0 rounded-xl"
                />

                <div className="min-w-[180px] flex-1">
                  <h3 className="display text-[1.18rem] text-green">{pick(item.name)}</h3>
                  <p className="mt-1 text-[0.85rem] text-muted">
                    <span className="num">{item.label}</span>
                    {item.grind !== "none" ? (
                      <>
                        {" · "}
                        {item.grind === "whole" ? t("common.whole") : t("common.ground")}
                      </>
                    ) : null}
                  </p>
                  {item.gifts.length > 0 ? (
                    <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-gold/14 px-2.5 py-1 text-[0.73rem] font-bold text-[#7a5713]">
                      <Gift size={12} />
                      {item.gifts
                        .map((g) => gifts.find((x) => x.code === g)?.name.ar)
                        .filter(Boolean)
                        .join(" + ")}{" "}
                      — {t("common.free")}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded-full border border-line">
                    <button
                      onClick={() => setQty(item.key, item.qty - 1)}
                      aria-label="-"
                      className="flex h-10 w-10 items-center justify-center rounded-full text-green hover:bg-sand"
                    >
                      <Minus size={15} />
                    </button>
                    <span className="num w-8 text-center font-bold">{item.qty}</span>
                    <button
                      onClick={() => setQty(item.key, item.qty + 1)}
                      aria-label="+"
                      className="flex h-10 w-10 items-center justify-center rounded-full text-green hover:bg-sand"
                    >
                      <Plus size={15} />
                    </button>
                  </div>

                  <div className="w-24 text-end">
                    <span className="num price text-[1.15rem]">{item.unitPrice * item.qty}</span>
                    <span className="ms-1 text-[0.8rem] text-muted">DH</span>
                  </div>

                  <button
                    onClick={() => remove(item.key)}
                    aria-label={t("cart.remove")}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-red-300 hover:text-red-600"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            ))}

            <Link href="/products" className="btn btn-outline">
              {t("cart.continue")}
            </Link>
          </div>

          {/* summary */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-2xl border border-line bg-green p-6 text-cream">
              <h2 className="eyebrow text-gold-2">{t("cart.summary")}</h2>

              <div className="mt-5 space-y-3 text-[0.95rem]">
                <div className="flex items-center justify-between border-b border-cream/15 pb-3">
                  <span className="text-cream/70">{t("cart.subtotal")}</span>
                  <span className="num font-bold">
                    {subtotal} {t("common.currency")}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-cream/15 pb-3">
                  <span className="text-cream/70">{t("cart.delivery")}</span>
                  <span className="font-bold text-gold-2">{t("common.free")}</span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[1.05rem] font-bold">{t("cart.total")}</span>
                  <span className="num text-[1.65rem] font-extrabold text-gold-2">
                    {subtotal} {t("common.currency")}
                  </span>
                </div>
              </div>

              {giftCodes.length > 0 ? (
                <div className="mt-6 rounded-2xl border border-gold-2/30 bg-cream/[0.07] p-4">
                  <div className="flex items-center gap-2 text-gold-2">
                    <Gift size={16} />
                    <span className="text-[0.86rem] font-bold">{t("common.gifts")}</span>
                  </div>
                  <ul className="mt-2.5 space-y-1.5 text-[0.88rem] text-cream/85">
                    {giftCodes.map((c) => {
                      const g = gifts.find((x) => x.code === c);
                      return (
                        <li key={c} className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-gold-2" />
                          {g ? pick(g.name) : c} — {t("common.free")}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}

              <Link href="/checkout" className="btn btn-gold mt-6 w-full">
                {t("cart.checkout")}
              </Link>

              <div className="mt-5 space-y-2 text-[0.82rem] text-cream/72">
                <p className="flex items-start gap-2">
                  <Truck size={15} className="mt-0.5 shrink-0 text-gold-2" />
                  {t("common.freeDeliveryLong")}
                </p>
                <p className="flex items-start gap-2">
                  <ShieldCheck size={15} className="mt-0.5 shrink-0 text-gold-2" />
                  {t("common.cod")}
                </p>
              </div>
            </div>

          </aside>
        </div>
      )}
    </div>
  );
}
