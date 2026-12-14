"use client";

import { useLang } from "./Providers";
import type { Tri } from "@/lib/types";

/** Tiny client helper so server pages can show translated UI strings. */
export function HomeText({ k }: { k: string }) {
  const { t } = useLang();
  return <>{t(k)}</>;
}

/** Picks the right language version of a bilingual content object. */
export function TriText({ v }: { v: Tri }) {
  const { pick } = useLang();
  return <>{pick(v)}</>;
}

export function Price({ value, suffix = "DH" }: { value: number; suffix?: string }) {
  return (
    <span className="num">
      {value} {suffix}
    </span>
  );
}
