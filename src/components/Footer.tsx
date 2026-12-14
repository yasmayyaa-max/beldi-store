"use client";

import Link from "next/link";
import { LogoLockup, ZelligePattern } from "./Brand";
import { useLang } from "./Providers";
import { Phone, Mail, MapPin, Truck, ShieldCheck, BadgeCheck } from "lucide-react";

function IconInstagram({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IconFacebook({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.55-1.5h1.65V3.6c-.29-.04-1.27-.12-2.41-.12-2.39 0-4.02 1.46-4.02 4.13V9.9H7.5V13h2.77v8h3.23z" />
    </svg>
  );
}

function IconWhatsApp({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.84c0 1.9.55 3.68 1.5 5.2L2 22l5.1-1.63a9.8 9.8 0 0 0 4.94 1.32c5.44 0 9.84-4.4 9.84-9.84S17.48 2 12.04 2zm0 17.86c-1.6 0-3.1-.44-4.38-1.2l-.31-.18-3.03.97.99-2.95-.2-.32a8.03 8.03 0 0 1-1.24-4.3c0-4.42 3.6-8.02 8.03-8.02 4.42 0 8.02 3.6 8.02 8.02 0 4.43-3.6 8.02-8.02 8.02zm4.4-5.98c-.24-.12-1.43-.7-1.65-.78-.22-.08-.38-.12-.55.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.95-1.2-.72-.64-1.2-1.43-1.35-1.67-.14-.24-.01-.37.11-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.55-1.32-.75-1.8-.2-.48-.4-.42-.55-.42h-.47c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.7 2.6 4.12 3.64.58.25 1.03.4 1.38.5.58.19 1.1.16 1.52.1.46-.07 1.43-.58 1.63-1.15.2-.57.2-1.05.14-1.15-.06-.1-.22-.16-.46-.28z" />
    </svg>
  );
}

export function Footer({ settings }: { settings: Record<string, string> }) {
  const { t } = useLang();

  const MailIcon = ({ size = 18 }: { size?: number }) => <Mail size={size} />;

  const socials = [
    { key: "whatsapp", icon: IconWhatsApp, href: settings.whatsapp, label: t("common.whatsapp") },
    { key: "instagram", icon: IconInstagram, href: settings.instagram, label: t("common.instagram") },
    { key: "facebook", icon: IconFacebook, href: settings.facebook, label: t("common.facebook") },
    { key: "email", icon: MailIcon, href: settings.email ? `mailto:${settings.email}` : "", label: t("common.email") },
  ].filter((s) => s.href);

  return (
    <footer className="relative mt-24 overflow-hidden bg-green text-cream">
      <div className="pointer-events-none absolute inset-0 opacity-[0.18]">
        <ZelligePattern opacity={0.5} color="#e0b25c" />
      </div>

      <div className="relative mx-auto max-w-[1240px] px-5 py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <LogoLockup tone="light" />
            <p className="mt-5 max-w-xs text-[0.95rem] leading-relaxed text-cream/78">
              {t("hero.sub")}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {socials.map((s) => (
                <a
                  key={s.key}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-cream/25 text-cream/85 transition-colors hover:border-gold-2 hover:text-gold-2"
                >
                  <s.icon size={18} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="eyebrow text-gold-2">{t("nav.products")}</h3>
            <ul className="mt-5 space-y-2.5 text-[0.93rem]">
              {[
                { href: "/product/qamh-bladi", label: "القمح البلدي" },
                { href: "/product/cha3ir-bladi", label: "الشعير البلدي" },
                { href: "/product/dra-bladi", label: "الذرة البلدية" },
                { href: "/product/farina", label: "الفارينة" },
                { href: "/product/khlat-hbob", label: "خليط الحبوب" },
                { href: "/product/slou-bladi", label: "السلو البلدي" },
                { href: "/packs", label: t("nav.packs") },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-cream/78 transition-colors hover:text-gold-2">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="eyebrow text-gold-2">{t("nav.about")}</h3>
            <ul className="mt-5 space-y-2.5 text-[0.93rem]">
              {[
                { href: "/about", label: t("nav.about") },
                { href: "/contact", label: t("nav.contact") },
                { href: "/track", label: t("nav.track") },
                { href: "/cart", label: t("nav.cart") },
                { href: "/checkout", label: t("nav.checkout") },
                { href: "/terms", label: t("nav.terms") },
                { href: "/privacy", label: t("nav.privacy") },
              ].map((l) => (
                <li key={l.href + l.label}>
                  <Link href={l.href} className="text-cream/78 transition-colors hover:text-gold-2">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="eyebrow text-gold-2">{t("common.contactUs")}</h3>
            <ul className="mt-5 space-y-3 text-[0.93rem] text-cream/80">
              {settings.phone ? (
                <li className="flex items-start gap-2.5">
                  <Phone size={17} className="mt-0.5 shrink-0 text-gold-2" />
                  <a href={`tel:${settings.phone}`} className="num" dir="ltr">
                    {settings.phone}
                  </a>
                </li>
              ) : null}
              {settings.email ? (
                <li className="flex items-start gap-2.5">
                  <Mail size={17} className="mt-0.5 shrink-0 text-gold-2" />
                  <a href={`mailto:${settings.email}`}>{settings.email}</a>
                </li>
              ) : null}
              {settings.address ? (
                <li className="flex items-start gap-2.5">
                  <MapPin size={17} className="mt-0.5 shrink-0 text-gold-2" />
                  <span>{settings.address}</span>
                </li>
              ) : null}
            </ul>

            <div className="mt-7 space-y-3">
              {[
                { icon: Truck, text: t("common.freeDelivery") },
                { icon: ShieldCheck, text: t("common.cod") },
                { icon: BadgeCheck, text: t("common.giftsAuto") },
              ].map((b) => (
                <div key={b.text} className="flex items-start gap-2.5 text-[0.86rem] text-cream/72">
                  <b.icon size={17} className="mt-0.5 shrink-0 text-gold-2" />
                  <span>{b.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-cream/16 pt-7 text-[0.82rem] text-cream/62 sm:flex-row">
          <p>
            © {new Date().getFullYear()} Beldi Store — {t("footer.rights")}
          </p>
          <p className="latin-display tracking-wide">{t("footer.made")}</p>
        </div>
      </div>
    </footer>
  );
}
