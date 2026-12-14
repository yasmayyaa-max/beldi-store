"use client";

import { useState } from "react";
import { Search, Loader2, Package, Truck, Gift, MapPin } from "lucide-react";
import { useLang } from "./Providers";
import type { GiftItem } from "@/lib/types";

type OrderResult = {
  code: string;
  status: string;
  city: string;
  address: string;
  notes: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  gifts: string[];
  items: { name: string; label: string; grind: string; qty: number; unitPrice: number }[];
  createdAt: string;
};

const STATUS_STEPS = ["new", "confirmed", "preparing", "shipped", "completed"];

export function TrackView({ gifts }: { gifts: GiftItem[] }) {
  const { t } = useLang();
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<OrderResult | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    setOrder(null);
    try {
      const res = await fetch(
        `/api/orders?code=${encodeURIComponent(code.trim().toUpperCase())}&phone=${encodeURIComponent(
          phone.replace(/[\s.-]/g, ""),
        )}`,
      );
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(t("track.notFound"));
        return;
      }
      setOrder(data.order);
    } catch {
      setError(t("common.error"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-[900px] px-5 py-14">
      <h1 className="display text-[clamp(2rem,4.6vw,3.15rem)] leading-tight text-green">
        {t("track.title")}
      </h1>
      <p className="mt-2 text-ink/72">{t("track.sub")}</p>

      <form
        onSubmit={submit}
        className="mt-8 grid gap-4 rounded-2xl border border-line bg-paper p-6 sm:grid-cols-[1fr_1fr_auto]"
      >
        <label className="block">
          <span className="mb-2 block text-[0.86rem] font-bold text-ink/85">{t("track.code")}</span>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="BS-XXXXX"
            dir="ltr"
            className="field num"
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-[0.86rem] font-bold text-ink/85">{t("common.phone")}</span>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="06XXXXXXXX"
            dir="ltr"
            className="field num"
          />
        </label>

        <button type="submit" disabled={busy} className="btn btn-green self-end sm:mb-1">
          {busy ? <Loader2 size={17} className="animate-spin" /> : <Search size={17} />}
          {t("track.submit")}
        </button>
      </form>

      {error ? (
        <p className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-[0.94rem] text-red-700">
          {error}
        </p>
      ) : null}

      {order ? (
        <div className="mt-8 space-y-6">
          <div className="rounded-2xl border border-line bg-green p-6 text-cream">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="eyebrow text-gold-2">{t("track.code")}</span>
                <div className="num text-[1.75rem] font-extrabold">{order.code}</div>
              </div>
              <div className="text-end">
                <span className="eyebrow text-gold-2">{t("track.date")}</span>
                <div className="num text-[1.02rem]">
                  {new Date(order.createdAt).toLocaleDateString("fr-MA")}
                </div>
              </div>
            </div>

            {/* progress */}
            <div className="mt-7">
              <div className="flex items-center gap-2">
                {STATUS_STEPS.map((s, i) => {
                  const current = STATUS_STEPS.indexOf(order.status);
                  const active = order.status === "cancelled" ? false : i <= current;
                  return (
                    <div key={s} className="flex-1">
                      <div
                        className={`h-1.5 rounded-full ${active ? "bg-gold-2" : "bg-cream/20"}`}
                      />
                      <span
                        className={`mt-2 block text-[0.72rem] ${
                          active ? "text-gold-2" : "text-cream/50"
                        }`}
                      >
                        {t(`status.${s}`)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-paper p-6">
              <h2 className="eyebrow text-muted">{t("track.status")}</h2>
              <p className="mt-3 text-[1.35rem] font-bold text-green">{t(`status.${order.status}`)}</p>

              <h3 className="eyebrow mt-6 text-muted">{t("track.customer")}</h3>
              <p className="mt-3 flex items-start gap-2 text-[0.95rem] text-ink/80">
                <MapPin size={17} className="mt-0.5 shrink-0 text-olive" />
                <span>
                  {order.city} — {order.address}
                </span>
              </p>

              <div className="mt-5 space-y-2 text-[0.95rem]">
                <div className="flex items-center justify-between">
                  <span className="text-ink/65">{t("cart.subtotal")}</span>
                  <span className="num font-bold">{order.subtotal} DH</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ink/65">{t("cart.delivery")}</span>
                  <span className="font-bold text-olive">
                    <Truck size={14} className="me-1 inline" />
                    {t("common.free")}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-line pt-2.5">
                  <span className="font-bold">{t("cart.total")}</span>
                  <span className="num price text-[1.35rem]">{order.total} DH</span>
                </div>
              </div>

              {order.gifts.length > 0 ? (
                <div className="mt-5 rounded-2xl border border-gold/40 bg-gold/10 p-4">
                  <div className="flex items-center gap-2 text-[#7a5713]">
                    <Gift size={16} />
                    <span className="text-[0.86rem] font-bold">{t("common.gifts")}</span>
                  </div>
                  <p className="mt-1.5 text-[0.9rem] text-ink/78">
                    {order.gifts.map((c) => gifts.find((g) => g.code === c)?.name.ar ?? c).join(" + ")}
                  </p>
                </div>
              ) : null}
            </div>

            <div className="rounded-2xl border border-line bg-paper p-6">
              <h2 className="eyebrow text-muted">{t("cart.items")}</h2>
              <ul className="mt-4 space-y-3">
                {order.items.map((i, idx) => (
                  <li key={idx} className="flex items-start justify-between gap-3 border-b border-line pb-3">
                    <div className="flex items-start gap-2.5">
                      <Package size={17} className="mt-0.5 shrink-0 text-olive" />
                      <div>
                        <p className="text-[0.94rem] font-bold text-green">{i.name}</p>
                        <p className="num mt-0.5 text-[0.82rem] text-muted">
                          {i.label}
                          {i.grind !== "none" ? ` · ${i.grind === "whole" ? t("common.whole") : t("common.ground")}` : ""}
                          {" × "}
                          {i.qty}
                        </p>
                      </div>
                    </div>
                    <span className="num font-bold">{i.unitPrice * i.qty} DH</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
