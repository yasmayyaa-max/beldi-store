"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Loader2, ShieldCheck, Truck, Gift, ArrowLeft, Package } from "lucide-react";
import { useCart, useLang } from "./Providers";
import type { GiftItem } from "@/lib/types";

type Errors = Record<string, string>;

export function CheckoutView({ gifts }: { gifts: GiftItem[] }) {
  const { items, subtotal, clear, giftCodes } = useCart();
  const { t, pick } = useLang();

  const [form, setForm] = useState({ customerName: "", phone: "", city: "", address: "", notes: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ code: string; total: number; gifts: string[] } | null>(null);
  const [serverError, setServerError] = useState("");

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e: Errors = {};
    if (form.customerName.trim().length < 2) e.customerName = t("common.required");
    const phone = form.phone.replace(/[\s.-]/g, "");
    if (!/^0[5-7][0-9]{8}$/.test(phone)) e.phone = t("checkout.invalidPhone");
    if (form.city.trim().length < 2) e.city = t("common.required");
    if (form.address.trim().length < 5) e.address = t("common.required");
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setServerError("");
    if (!validate()) return;
    if (items.length === 0) return;

    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items: items.map((i) => ({ productSlug: i.productSlug, variantId: i.variantId, qty: i.qty })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setServerError(
          data.error === "out_of_stock" ? "عذراً، بعض المنتجات غير متوفرة حالياً" : t("common.error"),
        );
        return;
      }
      setDone({ code: data.code, total: data.total, gifts: data.gifts });
      clear();
    } catch {
      setServerError(t("common.error"));
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="mx-auto max-w-[760px] px-5 py-20">
        <div className="rounded-[24px] border border-line bg-paper p-10 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green text-cream">
            <Check size={30} />
          </div>
          <h1 className="display mt-6 text-[2.15rem] leading-tight text-green">
            {t("checkout.successTitle")}
          </h1>
          <p className="mt-3 text-ink/75">{t("checkout.successMsg")}</p>

          <div className="mt-8 rounded-2xl border border-line bg-sand/40 p-6">
            <span className="eyebrow text-muted">{t("checkout.orderCode")}</span>
            <div className="num mt-2 text-[2.1rem] font-extrabold tracking-[0.12em] text-green">
              {done.code}
            </div>
            <div className="mt-3 text-[1.02rem] text-ink/80">
              {t("cart.total")}: <span className="num price text-[1.35rem]">{done.total} DH</span>
            </div>
            <div className="mt-1 inline-flex items-center gap-2 rounded-full bg-olive/15 px-3.5 py-1.5 text-[0.82rem] font-bold text-olive">
              <Truck size={14} /> {t("common.freeDelivery")} · {t("common.cod")}
            </div>
          </div>

          {done.gifts.length > 0 ? (
            <div className="mt-6 rounded-2xl border border-gold/40 bg-gold/10 p-5">
              <div className="flex items-center justify-center gap-2 text-[#7a5713]">
                <Gift size={17} />
                <span className="font-bold">{t("common.gifts")}</span>
              </div>
              <p className="mt-2 text-[0.95rem] text-ink/80">
                {done.gifts
                  .map((c) => gifts.find((g) => g.code === c)?.name.ar ?? c)
                  .join(" + ")}{" "}
                — {t("common.free")}
              </p>
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/track" className="btn btn-green">
              {t("checkout.trackOrder")}
            </Link>
            <Link href="/" className="btn btn-outline">
              {t("checkout.backHome")}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1240px] px-5 py-12">
      <h1 className="display text-[clamp(2rem,4.6vw,3.15rem)] leading-tight text-green">
        {t("checkout.title")}
      </h1>
      <p className="mt-2 text-ink/72">{t("checkout.sub")}</p>

      {items.length === 0 ? (
        <div className="mt-10 rounded-[22px] border border-line bg-paper p-12 text-center">
          <Package size={38} className="mx-auto text-muted" />
          <h2 className="display mt-4 text-[1.55rem] text-green">{t("cart.empty")}</h2>
          <Link href="/products" className="btn btn-green mt-6">
            {t("common.discover")}
            <ArrowLeft size={17} className="rtl:rotate-180" />
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-9 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          {/* customer info */}
          <div className="rounded-2xl border border-line bg-paper p-6 sm:p-8">
            <h2 className="eyebrow text-muted">معلومات الزبون · Vos informations</h2>

            <div className="mt-6 grid gap-5">
              {[
                { k: "customerName", label: t("common.name"), type: "text", ph: "" },
                { k: "phone", label: t("common.phone"), type: "tel", ph: "06XXXXXXXX" },
                { k: "city", label: t("common.city"), type: "text", ph: "" },
              ].map((f) => (
                <label key={f.k} className="block">
                  <span className="mb-2 block text-[0.88rem] font-bold text-ink/85">{f.label}</span>
                  <input
                    type={f.type}
                    value={form[f.k as keyof typeof form]}
                    onChange={(e) => set(f.k as keyof typeof form, e.target.value)}
                    placeholder={f.ph}
                    dir={f.k === "phone" ? "ltr" : undefined}
                    className={`field ${errors[f.k] ? "border-red-400" : ""}`}
                  />
                  {errors[f.k] ? (
                    <span className="mt-1.5 block text-[0.8rem] text-red-600">{errors[f.k]}</span>
                  ) : null}
                </label>
              ))}

              <label className="block">
                <span className="mb-2 block text-[0.88rem] font-bold text-ink/85">{t("common.address")}</span>
                <textarea
                  rows={3}
                  value={form.address}
                  onChange={(e) => set("address", e.target.value)}
                  className={`field resize-none ${errors.address ? "border-red-400" : ""}`}
                />
                {errors.address ? (
                  <span className="mt-1.5 block text-[0.8rem] text-red-600">{errors.address}</span>
                ) : null}
              </label>

              <label className="block">
                <span className="mb-2 block text-[0.88rem] font-bold text-ink/85">{t("common.notes")}</span>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => set("notes", e.target.value)}
                  className="field resize-none"
                />
              </label>
            </div>

            <div className="mt-7 rounded-2xl border border-line bg-sand/35 p-5">
              <div className="flex items-start gap-3">
                <ShieldCheck size={19} className="mt-0.5 shrink-0 text-olive" />
                <div>
                  <p className="font-bold text-green">{t("common.cod")}</p>
                  <p className="mt-1 text-[0.88rem] leading-relaxed text-ink/72">
                    كنستلمو الثمن عند التوصيل. كنأكدو الطلب معكم عبر الهاتف قبل الشحن.
                  </p>
                </div>
              </div>
            </div>

            {serverError ? (
              <p className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[0.9rem] text-red-700">
                {serverError}
              </p>
            ) : null}

            <button type="submit" disabled={busy} className="btn btn-gold mt-7 w-full disabled:opacity-60">
              {busy ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
              {busy ? t("checkout.processing") : t("checkout.confirm")}
            </button>
          </div>

          {/* summary */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-2xl border border-line bg-green p-6 text-cream">
              <h2 className="eyebrow text-gold-2">{t("checkout.summary")}</h2>

              <ul className="mt-5 space-y-3">
                {items.map((i) => (
                  <li key={i.key} className="flex items-start justify-between gap-3 border-b border-cream/12 pb-3">
                    <div>
                      <p className="text-[0.92rem] font-bold">{pick(i.name)}</p>
                      <p className="num mt-0.5 text-[0.8rem] text-cream/65">
                        {i.label}
                        {i.grind !== "none"
                          ? ` · ${i.grind === "whole" ? t("common.whole") : t("common.ground")}`
                          : ""}
                        {" × "}
                        {i.qty}
                      </p>
                    </div>
                    <span className="num text-[0.95rem] font-bold">{i.unitPrice * i.qty} DH</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 space-y-2.5 text-[0.92rem]">
                <div className="flex items-center justify-between">
                  <span className="text-cream/70">{t("cart.subtotal")}</span>
                  <span className="num font-bold">{subtotal} DH</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-cream/70">{t("cart.delivery")}</span>
                  <span className="font-bold text-gold-2">{t("common.free")}</span>
                </div>
                <div className="flex items-center justify-between border-t border-cream/15 pt-3">
                  <span className="text-[1.05rem] font-bold">{t("cart.total")}</span>
                  <span className="num text-[1.6rem] font-extrabold text-gold-2">{subtotal} DH</span>
                </div>
              </div>

              {giftCodes.length > 0 ? (
                <div className="mt-5 rounded-2xl border border-gold-2/30 bg-cream/[0.07] p-4">
                  <div className="flex items-center gap-2 text-gold-2">
                    <Gift size={16} />
                    <span className="text-[0.86rem] font-bold">{t("common.gifts")}</span>
                  </div>
                  <ul className="mt-2 space-y-1.5 text-[0.87rem] text-cream/85">
                    {giftCodes.map((c) => (
                      <li key={c} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-gold-2" />
                        {gifts.find((g) => g.code === c)?.name.ar ?? c} — {t("common.free")}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <p className="mt-5 flex items-start gap-2 text-[0.82rem] text-cream/72">
                <Truck size={15} className="mt-0.5 shrink-0 text-gold-2" />
                {t("common.freeDeliveryLong")}
              </p>
            </div>
          </aside>
        </form>
      )}
    </div>
  );
}
