"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X, ShoppingBag, Phone, Truck, Search } from "lucide-react";
import { LogoLockup, Logo } from "./Brand";
import { useLang, useCart } from "./Providers";
import { LANGS, LANG_SHORT } from "@/lib/i18n";

export function Header({ settings }: { settings: Record<string, string> }) {
  const { t, lang, setLang } = useLang();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const links = [
    { href: "/", label: t("nav.home") },
    { href: "/products", label: t("nav.products") },
    { href: "/packs", label: t("nav.packs") },
    { href: "/product/protein-bladi", label: t("nav.protein") },
    { href: "/about", label: t("nav.about") },
    { href: "/contact", label: t("nav.contact") },
    { href: "/track", label: t("nav.track") },
  ];

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-green text-cream">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-center gap-x-6 gap-y-1 px-5 py-2 text-[0.78rem] sm:justify-between">
          <span className="inline-flex items-center gap-2">
            <Truck size={15} className="text-gold-2" />
            <span className="font-medium">{t("common.freeDelivery")}</span>
          </span>

          <span className="inline-flex items-center gap-2 text-gold-2">
            <span className="h-1 w-1 rounded-full bg-gold-2" />
            <span>{t("common.cod")}</span>
            {settings.phone ? (
              <a
                href={`tel:${settings.phone}`}
                className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline"
              >
                <Phone size={14} />
                <span className="num" dir="ltr">{settings.phone}</span>
              </a>
            ) : null}
          </span>
        </div>
      </div>

      <div className="border-b border-line/70 bg-cream/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1240px] items-center gap-4 px-5 py-3">
          <Link href="/" className="shrink-0" aria-label="Beldi Store">
            <LogoLockup />
          </Link>

          <nav className="mx-auto hidden items-center gap-1 lg:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-full px-3.5 py-2 text-[0.92rem] font-medium text-ink/85 transition-colors hover:bg-sand/70 hover:text-green"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="ms-auto flex items-center gap-2 lg:ms-0">
            <div className="hidden items-center rounded-full border border-line bg-paper p-1 sm:flex">
              {LANGS.map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  aria-label={l}
                  className={`rounded-full px-3 py-1.5 text-[0.76rem] font-bold transition-colors ${
                    lang === l
                      ? "bg-green text-cream"
                      : "text-muted hover:text-green"
                  }`}
                >
                  {LANG_SHORT[l]}
                </button>
              ))}
            </div>

            <Link
              href="/products"
              aria-label={t("common.allProducts")}
              className="hidden h-10 w-10 items-center justify-center rounded-full border border-line text-green transition-colors hover:bg-sand sm:inline-flex"
            >
              <Search size={18} />
            </Link>

            <Link
              href="/cart"
              className="relative inline-flex h-10 items-center gap-2 rounded-full bg-gold px-4 text-[0.86rem] font-bold text-[#2a1c07] transition-transform hover:-translate-y-0.5"
            >
              <ShoppingBag size={18} />
              <span className="num">{count}</span>
            </Link>

            <button
              onClick={() => setOpen((v) => !v)}
              aria-label="menu"
              aria-expanded={open}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-green lg:hidden"
            >
              {open ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>

        {open ? (
          <div className="border-t border-line/70 bg-cream lg:hidden">
            <nav className="mx-auto flex max-w-[1240px] flex-col gap-1 px-5 py-4">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-[0.98rem] font-medium text-ink hover:bg-sand/70"
                >
                  {l.label}
                </Link>
              ))}

              <div className="mt-2 flex items-center gap-2 border-t border-line/70 pt-3">
                {LANGS.map((l) => (
                  <button
                    key={l}
                    onClick={() => setLang(l)}
                    className={`rounded-full px-4 py-2 text-[0.8rem] font-bold ${
                      lang === l
                        ? "bg-green text-cream"
                        : "border border-line text-muted"
                    }`}
                  >
                    {LANG_SHORT[l]}
                  </button>
                ))}
              </div>
            </nav>
          </div>
        ) : null}
      </div>
    </header>
  );
}

export function SmallLogo() {
  return <Logo size={32} />;
}
