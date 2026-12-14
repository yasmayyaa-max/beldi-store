"use client";

import { useState } from "react";
import { Check, Loader2, Mail, Phone, MapPin, MessageCircle } from "lucide-react";

function Instagram({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function Facebook({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.55-1.5h1.65V3.6c-.29-.04-1.27-.12-2.41-.12-2.39 0-4.02 1.46-4.02 4.13V9.9H7.5V13h2.77v8h3.23z" />
    </svg>
  );
}
import { useLang } from "./Providers";
import { PAGES } from "@/lib/i18n";
import { ZelligePattern } from "./Brand";

export function InfoPage({ pageKey }: { pageKey: "about" | "privacy" | "terms" }) {
  const { lang, t } = useLang();
  const content = PAGES[pageKey][lang] ?? PAGES[pageKey].ar;

  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-sand/45">
        <div className="pointer-events-none absolute inset-0 opacity-50">
          <ZelligePattern opacity={0.12} />
        </div>
        <div className="relative mx-auto max-w-[900px] px-5 py-16">
          <span className="eyebrow text-olive">Beldi Store</span>
          <h1 className="display mt-4 text-[clamp(2.15rem,5vw,3.65rem)] leading-tight text-green">
            {content.title}
          </h1>
          <p className="mt-5 text-[1.12rem] leading-relaxed text-ink/82">{content.intro}</p>
        </div>
      </section>

      <section className="mx-auto max-w-[900px] px-5 py-14">
        <div className="space-y-10">
          {content.sections.map((s, i) => (
            <article key={s.h} className="reveal rule pt-7">
              <div className="flex items-baseline gap-3">
                <span className="latin-display num text-[1.15rem] font-semibold text-gold">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h2 className="display text-[1.55rem] leading-snug text-green">{s.h}</h2>
              </div>
              <p className="mt-3.5 text-[1.02rem] leading-[1.95] text-ink/82">{s.p}</p>
            </article>
          ))}
        </div>

        <div className="mt-14 rounded-[22px] border border-line bg-sand/40 p-8">
          <p className="text-[1.02rem] leading-relaxed text-ink/80">{t("common.freeDeliveryLong")}</p>
        </div>
      </section>
    </>
  );
}

export function ContactBlock({ settings }: { settings: Record<string, string> }) {
  const { t } = useLang();
  const [form, setForm] = useState({ name: "", phone: "", email: "", subject: "", message: "" });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.name.trim().length < 2 || form.message.trim().length < 5) {
      setError(t("common.required"));
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(t("common.error"));
        return;
      }
      setSent(true);
      setForm({ name: "", phone: "", email: "", subject: "", message: "" });
    } catch {
      setError(t("common.error"));
    } finally {
      setBusy(false);
    }
  };

  const channels = [
    { icon: Phone, label: t("common.phone"), value: settings.phone, href: settings.phone ? `tel:${settings.phone}` : "" },
    { icon: MessageCircle, label: t("common.whatsapp"), value: settings.whatsapp, href: settings.whatsapp },
    { icon: Instagram, label: t("common.instagram"), value: settings.instagram, href: settings.instagram },
    { icon: Facebook, label: t("common.facebook"), value: settings.facebook, href: settings.facebook },
    { icon: Mail, label: t("common.email"), value: settings.email, href: settings.email ? `mailto:${settings.email}` : "" },
    { icon: MapPin, label: t("common.city"), value: settings.address, href: "" },
  ].filter((c) => c.value);

  return (
    <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="rounded-[22px] border border-line bg-paper p-7 sm:p-9">
        <h2 className="eyebrow text-muted">{t("common.message")}</h2>

        {sent ? (
          <div className="mt-6 rounded-2xl border border-olive/35 bg-olive/10 p-6">
            <div className="flex items-center gap-2.5 text-olive">
              <Check size={20} />
              <span className="font-bold">{t("contact.sent")}</span>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 grid gap-5">
            {[
              { k: "name", label: t("common.name"), type: "text" },
              { k: "phone", label: t("common.phone"), type: "tel" },
              { k: "email", label: t("common.email"), type: "email" },
              { k: "subject", label: "الموضوع", type: "text" },
            ].map((f) => (
              <label key={f.k} className="block">
                <span className="mb-2 block text-[0.87rem] font-bold text-ink/85">{f.label}</span>
                <input
                  type={f.type}
                  value={form[f.k as keyof typeof form]}
                  onChange={(e) => set(f.k as keyof typeof form, e.target.value)}
                  className="field"
                />
              </label>
            ))}

            <label className="block">
              <span className="mb-2 block text-[0.87rem] font-bold text-ink/85">{t("common.message")}</span>
              <textarea
                rows={5}
                value={form.message}
                onChange={(e) => set("message", e.target.value)}
                className="field resize-none"
              />
            </label>

            {error ? (
              <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[0.88rem] text-red-700">
                {error}
              </p>
            ) : null}

            <button type="submit" disabled={busy} className="btn btn-green w-full disabled:opacity-60">
              {busy ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
              {busy ? t("common.sending") : t("common.send")}
            </button>
          </form>
        )}
      </div>

      <div>
        <div className="rounded-[22px] border border-line bg-green p-8 text-cream">
          <h2 className="eyebrow text-gold-2">{t("common.contactUs")}</h2>
          <p className="mt-4 text-[1.02rem] leading-relaxed text-cream/80">{t("contact.sub")}</p>

          <ul className="mt-7 space-y-4">
            {channels.map((c) => (
              <li key={c.label} className="flex items-start gap-3.5">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold-2/35 text-gold-2">
                  <c.icon size={17} />
                </span>
                <div>
                  <span className="block text-[0.78rem] uppercase tracking-[0.16em] text-cream/55">
                    {c.label}
                  </span>
                  {c.href ? (
                    <a
                      href={c.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[0.98rem] text-cream/90 underline-offset-4 hover:underline"
                      dir="ltr"
                    >
                      {c.value}
                    </a>
                  ) : (
                    <span className="text-[0.98rem] text-cream/90">{c.value}</span>
                  )}
                </div>
              </li>
            ))}
          </ul>

          {channels.length === 0 ? (
            <p className="mt-6 text-[0.92rem] text-cream/60">
              يمكن للإدارة إضافة بيانات التواصل من لوحة الإدارة (الهاتف، واتساب، إنستغرام، فيسبوك،
              البريد الإلكتروني، العنوان).
            </p>
          ) : null}
        </div>

        <div className="mt-6 rounded-[22px] border border-line bg-sand/40 p-7">
          <p className="text-[0.98rem] leading-relaxed text-ink/80">{t("common.freeDeliveryLong")}</p>
        </div>
      </div>
    </div>
  );
}
