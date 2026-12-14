import { db } from "@/db";
import { ensureReady } from "@/db/bootstrap";
import { products, variants, gifts, scenes, settings, orders } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import {
  PRODUCTS,
  ALL_VARIANTS,
  GIFT_SEEDS,
  SCENE_SEEDS,
  SETTINGS_SEED,
  type Tri,
  type GrindChoice,
} from "./catalog-data";

export type Variant = {
  id: string;
  productId: string;
  label: string;
  grind: GrindChoice;
  price: number;
  stock: number;
  active: boolean;
};

export type Product = {
  id: string;
  kind: "product" | "pack";
  group: "grain" | "blend" | "protein" | "pack";
  name: Tri;
  tagline: Tri;
  desc: Tri;
  ingredients: Tri[];
  contents: Tri[];
  image: string;
  imagePos: string;
  gifts: string[];
  grindable: boolean;
  weightLabel: string;
  sortOrder: number;
  active: boolean;
  variants: Variant[];
};

export type GiftItem = {
  code: string;
  name: Tri;
  desc: Tri;
  image: string;
  imagePos: string;
};

export type Scene = {
  id: number;
  sortOrder: number;
  image: string;
  imagePos: string;
  title: Tri;
  text: Tri;
  active: boolean;
};

export type OrderRow = typeof orders.$inferSelect;

/* ------------------------------------------------------------------ */
/* Fallback catalogue (identical content) used if the DB is unreachable */
/* ------------------------------------------------------------------ */

function fallbackCatalog(): Product[] {
  return PRODUCTS.map((p) => ({
    id: p.slug,
    kind: p.kind,
    group: p.group,
    name: p.name,
    tagline: p.tagline,
    desc: p.desc,
    ingredients: p.ingredients,
    contents: p.contents,
    image: p.image,
    imagePos: p.imagePos,
    gifts: p.gifts,
    grindable: p.grindable,
    weightLabel: p.weightLabel,
    sortOrder: p.sortOrder,
    active: true,
    variants: ALL_VARIANTS.filter((v) => v.productSlug === p.slug).map((v) => ({
      id: v.id,
      productId: v.productSlug,
      label: v.label,
      grind: v.grind,
      price: v.price,
      stock: v.stock,
      active: true,
    })),
  }));
}

function fallbackGifts(): GiftItem[] {
  return GIFT_SEEDS.map((g) => ({ ...g }));
}

function fallbackScenes(): Scene[] {
  return SCENE_SEEDS.map((s, i) => ({ id: i + 1, active: true, ...s }));
}

export async function getCatalog(): Promise<Product[]> {
  try {
    await ensureReady();
    const rows = await db.select().from(products).orderBy(asc(products.sortOrder));
    const vars = await db.select().from(variants);
    return rows.map((r) => ({
      id: r.id,
      kind: (r.kind === "pack" ? "pack" : "product") as Product["kind"],
      group: r.grp as Product["group"],
      name: { ar: r.nameAr, fr: r.nameFr, en: r.nameEn },
      tagline: { ar: r.taglineAr, fr: r.taglineFr, en: r.taglineEn },
      desc: { ar: r.descAr, fr: r.descFr, en: r.descEn },
      ingredients: r.ingredients ?? [],
      contents: r.contents ?? [],
      image: r.image,
      imagePos: r.imagePos,
      gifts: r.gifts ?? [],
      grindable: r.grindable,
      weightLabel: r.weightLabel,
      sortOrder: r.sortOrder,
      active: r.active,
      variants: vars
        .filter((v) => v.productId === r.id)
        .map((v) => ({
          id: v.id,
          productId: v.productId,
          label: v.label,
          grind: v.grind as GrindChoice,
          price: v.price,
          stock: v.stock,
          active: v.active,
        })),
    }));
  } catch (err) {
    console.error("[beldi] catalog fallback:", (err as Error).message);
    return fallbackCatalog();
  }
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  const all = await getCatalog();
  return all.find((p) => p.id === slug);
}

export async function getGifts(): Promise<GiftItem[]> {
  try {
    await ensureReady();
    const rows = await db.select().from(gifts);
    if (rows.length === 0) return fallbackGifts();
    return rows.map((r) => ({
      code: r.code,
      name: { ar: r.nameAr, fr: r.nameFr, en: r.nameEn },
      desc: { ar: r.descAr, fr: r.descFr, en: r.descEn },
      image: r.image,
      imagePos: r.imagePos,
    }));
  } catch {
    return fallbackGifts();
  }
}

export async function getScenes(): Promise<Scene[]> {
  try {
    await ensureReady();
    const rows = await db.select().from(scenes).orderBy(asc(scenes.sortOrder));
    if (rows.length === 0) return fallbackScenes();
    return rows.map((r) => ({
      id: r.id,
      sortOrder: r.sortOrder,
      image: r.image,
      imagePos: r.imagePos,
      title: { ar: r.titleAr, fr: r.titleFr, en: r.titleEn },
      text: { ar: r.textAr, fr: r.textFr, en: r.textEn },
      active: r.active,
    }));
  } catch {
    return fallbackScenes();
  }
}

export async function getSettings(): Promise<Record<string, string>> {
  try {
    await ensureReady();
    const rows = await db.select().from(settings);
    const out: Record<string, string> = { ...SETTINGS_SEED };
    for (const r of rows) out[r.key] = r.value;
    return out;
  } catch {
    return { ...SETTINGS_SEED };
  }
}

/* ------------------------------------------------------------------ */
/* Gifts logic                                                         */
/* ------------------------------------------------------------------ */

/** Gift codes implied by a set of product ids (packs inherit from their contents). */
export function giftCodesFor(productIds: string[], catalog: Product[]): string[] {
  const set = new Set<string>();
  for (const id of productIds) {
    const p = catalog.find((x) => x.id === id);
    if (!p) continue;
    for (const g of p.gifts) set.add(g);
  }
  return ["nkhala", "balbola"].filter((c) => set.has(c));
}

export function giftName(code: string, giftList: GiftItem[]): Tri | undefined {
  return giftList.find((g) => g.code === code)?.name;
}

export function minPrice(p: Product): number {
  return Math.min(...p.variants.map((v) => v.price));
}

export function priceRange(p: Product): { min: number; max: number } {
  const prices = p.variants.map((v) => v.price);
  return { min: Math.min(...prices), max: Math.max(...prices) };
}
