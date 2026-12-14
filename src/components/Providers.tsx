"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DICT, DIR, t as translate, type Lang } from "@/lib/i18n";
import type { GrindChoice, Tri } from "@/lib/catalog-data";

/* ------------------------------------------------------------------ */
/* Language                                                            */
/* ------------------------------------------------------------------ */

type LangCtx = {
  lang: Lang;
  dir: "rtl" | "ltr";
  setLang: (l: Lang) => void;
  t: (key: string) => string;
  pick: (tri: Tri) => string;
};

const LangContext = createContext<LangCtx | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("ar");

  useEffect(() => {
    const saved = window.localStorage.getItem("bs_lang") as Lang | null;
    const initial = saved && DICT[saved] ? saved : "ar";
    setLangState(initial);
    document.documentElement.lang = initial;
    document.documentElement.dir = DIR[initial];
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    window.localStorage.setItem("bs_lang", l);
    document.documentElement.lang = l;
    document.documentElement.dir = DIR[l];
  }, []);

  const value = useMemo<LangCtx>(
    () => ({
      lang,
      dir: DIR[lang],
      setLang,
      t: (key: string) => translate(lang, key),
      pick: (tri: Tri) => tri[lang] || tri.ar,
    }),
    [lang, setLang],
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangCtx {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used inside LangProvider");
  return ctx;
}

/* ------------------------------------------------------------------ */
/* Cart                                                                */
/* ------------------------------------------------------------------ */

export type CartItem = {
  key: string;
  productSlug: string;
  variantId: string;
  name: Tri;
  label: string;
  grind: GrindChoice;
  qty: number;
  unitPrice: number;
  image: string;
  imagePos: string;
  gifts: string[];
};

type CartCtx = {
  items: CartItem[];
  count: number;
  subtotal: number;
  giftCodes: string[];
  add: (item: Omit<CartItem, "key">) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("bs_cart");
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* ignore corrupted cart */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    window.localStorage.setItem("bs_cart", JSON.stringify(items));
  }, [items, loaded]);

  const add = useCallback((item: Omit<CartItem, "key">) => {
    const key = `${item.productSlug}::${item.variantId}`;
    setItems((prev) => {
      const found = prev.find((i) => i.key === key);
      if (found) {
        return prev.map((i) =>
          i.key === key ? { ...i, qty: i.qty + item.qty } : i
        );
      }
      return [...prev, { ...item, key }];
    });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setItems((prev) =>
      prev.map((i) =>
        i.key === key
          ? { ...i, qty: Math.max(1, Math.min(50, qty)) }
          : i
      )
    );
  }, []);

  const remove = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartCtx>(() => {
    const count = items.reduce((s, i) => s + i.qty, 0);
    const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
    const codes = new Set<string>();
    items.forEach((i) => i.gifts.forEach((g) => codes.add(g)));

    return {
      items,
      count,
      subtotal,
      giftCodes: ["nkhala", "balbola"].filter((c) => codes.has(c)),
      add,
      setQty,
      remove,
      clear,
    };
  }, [items, add, setQty, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartCtx {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}

/* ------------------------------------------------------------------ */
/* Reveal on scroll                                                    */
/* ------------------------------------------------------------------ */

export function RevealObserver() {
  useEffect(() => {
    const supportsObserver = "IntersectionObserver" in window;

    if (!supportsObserver) {
      document.querySelectorAll<HTMLElement>(".reveal").forEach((el) => {
        el.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: "0px 0px -8% 0px",
        threshold: 0.08,
      }
    );

    const scan = (root: ParentNode) => {
      if (root instanceof HTMLElement && root.matches(".reveal")) {
        if (!root.classList.contains("is-visible")) {
          observer.observe(root);
        }
      }

      root.querySelectorAll<HTMLElement>(".reveal").forEach((el) => {
        if (!el.classList.contains("is-visible")) {
          observer.observe(el);
        }
      });
    };

    scan(document);

    const mutations = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) {
            scan(node);
          }
        });
      });
    });

    mutations.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, []);

  return null;
}
