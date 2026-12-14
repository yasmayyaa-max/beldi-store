"use client";

import { useMemo, useState } from "react";
import { Check, Minus, Plus, ShoppingBag, Truck, ShieldCheck } from "lucide-react";
import { useLang, useCart } from "./Providers";
import { GiftChips } from "./ProductCard";
import type { Product, GiftItem } from "@/lib/types";
import type { GrindChoice } from "@/lib/catalog-data";

/**
 * The price ledger: every weight × grind is a row in a ruled table.
 * Selecting a cell recalculates the price immediately.
 */
export function ProductConfigurator({
  product,
  gifts,
}: {
  product: Product;
  gifts: GiftItem[];
}) {
  const { t, pick, lang } = useLang();
  const { add } = useCart();

  const weights = useMemo(() => {
    const seen: string[] = [];

    product.variants.forEach((v) => {
      if (!seen.includes(v.label)) seen.push(v.label);
    });

    // ترتيب أوزان خليط الحبوب المطحونة فقط
    if (product.id === "khlat-hbob") {
      const toGrams = (value: string) => {
        const match = value.toLowerCase().match(/(\d+(?:\.\d+)?)\s*(kg|g)/);
        if (!match) return Number.MAX_SAFE_INTEGER;

        const amount = Number(match[1]);
        return match[2] === "kg" ? amount * 1000 : amount;
      };

      return [...seen].sort((a, b) => toGrams(a) - toGrams(b));
    }

    // باقي المنتجات كيبقاو بنفس الترتيب
    return seen;
  }, [product.variants, product.id]);

  const [label, setLabel] = useState(weights[0] ?? "");
  const [grind, setGrind] = useState<GrindChoice>(product.grindable ? "whole" : "none");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const selected =
    product.variants.find((v) => v.label === label && v.grind === grind) ??
    product.variants.find((v) => v.label === label) ??
    product.variants[0];

  const grindLabel = (g: GrindChoice, feminine = false) => {
    if (g === "whole") return feminine ? t("common.wholeF") : t("common.whole");
    if (g === "ground") return feminine ? t("common.groundF") : t("common.ground");
    return "—";
  };

  const feminine = product.id === "dra-bladi" || product.id === "farina";

  const addToCart = () => {
    if (!selected) return;
    add({
      productSlug: product.id,
      variantId: selected.id,
      name: product.name,
      label: selected.label,
      grind: selected.grind,
      qty,
      unitPrice: selected.price,
      image: product.image,
      imagePos: product.imagePos,
      gifts: product.gifts,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
      {/* ---------------- ledger ---------------- */}
      <div className="rounded-2xl border border-line bg-paper p-5 sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="eyebrow text-muted">{t("common.price")} · {product.weightLabel}</h2>
          <span className="inline-flex items-center gap-2 rounded-full bg-olive/12 px-3 py-1.5 text-[0.76rem] font-bold text-olive">
            <Truck size={14} /> {t("common.freeDelivery")}
          </span>
        </div>

        <div className="mt-4 overflow-x-auto no-scrollbar">
          <table className="ledger">
            <thead>
              <tr>
                <th className="text-start">{lang === "ar" ? t("common.weight") : t("common.weight")}</th>
                {product.grindable ? (
                  <>
                    <th className="text-start">{grindLabel("whole", feminine)}</th>
                    <th className="text-start">{grindLabel("ground", feminine)}</th>
                  </>
                ) : (
                  <th className="text-start">{t("common.price")}</th>
                )}
              </tr>
            </thead>
            <tbody>
              {weights.map((w) => {
                const whole = product.variants.find((v) => v.label === w && v.grind === "whole");
                const ground = product.variants.find((v) => v.label === w && v.grind === "ground");
                const single = product.variants.find((v) => v.label === w && v.grind === "none");
                return (
                  <tr key={w} className={selected?.label === w ? "active" : ""}>
                    <td className="font-bold">
                      <span className="num">{w}</span>
                    </td>
                    {product.grindable ? (
                      <>
                        <td>
                          <button
                            onClick={() => {
                              setLabel(w);
                              setGrind("whole");
                            }}
                            className="flex w-full items-center gap-2 text-start"
                          >
                            <span
                              className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                selected?.label === w && grind === "whole"
                                  ? "border-gold bg-gold"
                                  : "border-line"
                              }`}
                            >
                              {selected?.label === w && grind === "whole" ? (
                                <Check size={11} className="text-white" />
                              ) : null}
                            </span>
                            <span className="price">{whole ? `${whole.price}` : "—"}</span>
                          </button>
                        </td>
                        <td>
                          <button
                            onClick={() => {
                              setLabel(w);
                              setGrind("ground");
                            }}
                            className="flex w-full items-center gap-2 text-start"
                          >
                            <span
                              className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                selected?.label === w && grind === "ground"
                                  ? "border-gold bg-gold"
                                  : "border-line"
                              }`}
                            >
                              {selected?.label === w && grind === "ground" ? (
                                <Check size={11} className="text-white" />
                              ) : null}
                            </span>
                            <span className="price">{ground ? `${ground.price}` : "—"}</span>
                          </button>
                        </td>
                      </>
                    ) : (
                      <td>
                        <button
                          onClick={() => {
                            setLabel(w);
                            setGrind("none");
                          }}
                          className="flex w-full items-center gap-2 text-start"
                        >
                          <span
                            className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                              selected?.label === w ? "border-gold bg-gold" : "border-line"
                            }`}
                          >
                            {selected?.label === w ? <Check size={11} className="text-white" /> : null}
                          </span>
                          <span className="price">{single ? `${single.price}` : "—"}</span>
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-[0.82rem] leading-relaxed text-muted">
          {product.grindable
            ? lang === "ar"
              ? "اختارو الوزن ونوع الطحن من الجدول، والسعر كيتغير مباشرة."
              : lang === "fr"
                ? "Choisissez le poids et le type de mouture dans le tableau, le prix s'ajuste immédiatement."
                : "Choose the weight and grind in the table, the price updates immediately."
            : lang === "ar"
              ? "اختارو الحجم المناسب من الجدول."
              : lang === "fr"
                ? "Choisissez le format qui vous convient."
                : "Choose the size that suits you."}
        </p>

        {product.contents.length > 0 ? (
          <div className="mt-6 rounded-2xl border border-line bg-sand/35 p-5">
            <h3 className="eyebrow text-muted">{t("common.contents")}</h3>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {product.contents.map((c) => (
                <li key={c.ar} className="flex items-center gap-2.5 text-[0.95rem] font-medium text-ink">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                  {pick(c)}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {product.ingredients.length > 0 ? (
          <div className="mt-6 rounded-2xl border border-line bg-sand/35 p-5">
            <h3 className="eyebrow text-muted">{t("common.ingredients")}</h3>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {product.ingredients.map((c) => (
                <li key={c.ar} className="flex items-center gap-2.5 text-[0.95rem] font-medium text-ink">
                  <span className="h-1.5 w-1.5 rounded-full bg-olive" />
                  {pick(c)}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      {/* ---------------- buy box ---------------- */}
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="overflow-hidden rounded-2xl border border-line bg-green text-cream">
          <div className="p-6">
            <span className="eyebrow text-gold-2">{t("common.price")}</span>
            <div className="mt-2 flex items-end gap-2">
              <span className="num text-[2.7rem] font-extrabold leading-none text-gold-2">
                {selected ? selected.price * qty : 0}
              </span>
              <span className="pb-1 text-[1.05rem] text-cream/80">{t("common.currency")}</span>
            </div>

            <div className="mt-4 space-y-2 text-[0.92rem] text-cream/85">
              <div className="flex items-center justify-between border-b border-cream/15 pb-2">
                <span className="text-cream/65">{t("common.weight")}</span>
                <span className="num font-bold">{selected?.label}</span>
              </div>
              {product.grindable ? (
                <div className="flex items-center justify-between border-b border-cream/15 pb-2">
                  <span className="text-cream/65">{t("common.grind")}</span>
                  <span className="font-bold">{grindLabel(selected?.grind ?? "whole", feminine)}</span>
                </div>
              ) : null}
              <div className="flex items-center justify-between">
                <span className="text-cream/65">{t("cart.delivery")}</span>
                <span className="font-bold text-gold-2">{t("common.free")}</span>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <div className="flex items-center rounded-full border border-cream/25">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="-"
                  className="flex h-11 w-11 items-center justify-center rounded-full text-cream/85 transition-colors hover:bg-cream/10"
                >
                  <Minus size={16} />
                </button>
                <span className="num w-10 text-center text-[1.05rem] font-bold">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(50, q + 1))}
                  aria-label="+"
                  className="flex h-11 w-11 items-center justify-center rounded-full text-cream/85 transition-colors hover:bg-cream/10"
                >
                  <Plus size={16} />
                </button>
              </div>

              <button onClick={addToCart} className="btn btn-gold flex-1">
                {added ? <Check size={18} /> : <ShoppingBag size={18} />}
                {added ? t("common.added") : t("common.addToCart")}
              </button>
            </div>

            <GiftChips codes={product.gifts} gifts={gifts} className="mt-5" />

            <div className="mt-5 space-y-2 border-t border-cream/15 pt-4 text-[0.82rem] text-cream/72">
              <p className="flex items-start gap-2">
                <Truck size={15} className="mt-0.5 shrink-0 text-gold-2" />
                {t("common.freeDeliveryLong")}
              </p>
              <p className="flex items-start gap-2">
                <ShieldCheck size={15} className="mt-0.5 shrink-0 text-gold-2" />
                {t("common.cod")}
              </p>
              <p className="flex items-start gap-2">
                <Check size={15} className="mt-0.5 shrink-0 text-gold-2" />
                {t("common.giftsAuto")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
