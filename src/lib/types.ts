/**
 * Shared catalogue types + pure helpers.
 * This module must stay free of server-only imports (pg / drizzle):
 * it is used by client components.
 */
import type { Tri, GrindChoice } from "./catalog-data";

export type { Tri, GrindChoice };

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

export type OrderItem = {
  productSlug: string;
  name: string;
  variantId: string;
  label: string;
  grind: GrindChoice;
  qty: number;
  unitPrice: number;
  lineTotal: number;
};

export function minPrice(p: Product): number {
  return Math.min(...p.variants.map((v) => v.price));
}

export function priceRange(p: Product): { min: number; max: number } {
  const prices = p.variants.map((v) => v.price);
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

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
