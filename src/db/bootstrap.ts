import { db, pool } from "./index";
import {
  products,
  variants,
  gifts,
  scenes,
  orders,
  messages,
  deliveryCompanies,
  settings,
} from "./schema";
import {
  PRODUCTS,
  ALL_VARIANTS,
  GIFT_SEEDS,
  SCENE_SEEDS,
  SETTINGS_SEED,
} from "@/lib/catalog-data";

const DDL = `
CREATE TABLE IF NOT EXISTS products (
  id text PRIMARY KEY,
  kind text NOT NULL DEFAULT 'product',
  grp text NOT NULL DEFAULT 'grain',
  name_ar text NOT NULL,
  name_fr text NOT NULL,
  name_en text NOT NULL,
  tagline_ar text NOT NULL DEFAULT '',
  tagline_fr text NOT NULL DEFAULT '',
  tagline_en text NOT NULL DEFAULT '',
  desc_ar text NOT NULL DEFAULT '',
  desc_fr text NOT NULL DEFAULT '',
  desc_en text NOT NULL DEFAULT '',
  ingredients jsonb NOT NULL DEFAULT '[]'::jsonb,
  contents jsonb NOT NULL DEFAULT '[]'::jsonb,
  image text NOT NULL DEFAULT '',
  image_pos text NOT NULL DEFAULT '50% 50%',
  gifts jsonb NOT NULL DEFAULT '[]'::jsonb,
  grindable boolean NOT NULL DEFAULT true,
  weight_label text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS variants (
  id text PRIMARY KEY,
  product_id text NOT NULL,
  label text NOT NULL,
  grind text NOT NULL DEFAULT 'none',
  price integer NOT NULL,
  stock integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS gifts (
  code text PRIMARY KEY,
  name_ar text NOT NULL,
  name_fr text NOT NULL,
  name_en text NOT NULL,
  desc_ar text NOT NULL DEFAULT '',
  desc_fr text NOT NULL DEFAULT '',
  desc_en text NOT NULL DEFAULT '',
  image text NOT NULL DEFAULT '',
  image_pos text NOT NULL DEFAULT '50% 50%'
);
CREATE TABLE IF NOT EXISTS scenes (
  id serial PRIMARY KEY,
  sort_order integer NOT NULL DEFAULT 0,
  image text NOT NULL,
  image_pos text NOT NULL DEFAULT '50% 50%',
  title_ar text NOT NULL DEFAULT '',
  title_fr text NOT NULL DEFAULT '',
  title_en text NOT NULL DEFAULT '',
  text_ar text NOT NULL DEFAULT '',
  text_fr text NOT NULL DEFAULT '',
  text_en text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS orders (
  id serial PRIMARY KEY,
  code text NOT NULL UNIQUE,
  customer_name text NOT NULL,
  phone text NOT NULL,
  city text NOT NULL,
  address text NOT NULL,
  notes text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'new',
  subtotal integer NOT NULL,
  delivery_fee integer NOT NULL DEFAULT 0,
  total integer NOT NULL,
  gifts jsonb NOT NULL DEFAULT '[]'::jsonb,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS messages (
  id serial PRIMARY KEY,
  name text NOT NULL,
  phone text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  subject text NOT NULL DEFAULT '',
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS delivery_companies (
  id serial PRIMARY KEY,
  name text NOT NULL,
  contact text NOT NULL DEFAULT '',
  cost integer NOT NULL DEFAULT 0,
  notes text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS settings (
  key text PRIMARY KEY,
  value text NOT NULL DEFAULT ''
);
`;

let ready: Promise<boolean> | null = null;

/**
 * Idempotent bootstrap: creates the tables when missing and seeds the catalogue.
 * Runs lazily on the first request, so the app is self-contained (no manual migration step).
 */
export function ensureReady(): Promise<boolean> {
  if (!ready) {
    ready = (async () => {
      try {
        await pool.query(DDL);
        await seed();
        return true;
      } catch (err) {
        ready = null; // allow a retry on the next request
        console.error("[beldi] bootstrap failed:", (err as Error).message);
        return false;
      }
    })();
  }
  return ready;
}

async function seed() {
  const existing = await db.select({ id: products.id }).from(products).limit(1);
  if (existing.length === 0) {
    await db.insert(products).values(
      PRODUCTS.map((p) => ({
        id: p.slug,
        kind: p.kind,
        grp: p.group,
        nameAr: p.name.ar,
        nameFr: p.name.fr,
        nameEn: p.name.en,
        taglineAr: p.tagline.ar,
        taglineFr: p.tagline.fr,
        taglineEn: p.tagline.en,
        descAr: p.desc.ar,
        descFr: p.desc.fr,
        descEn: p.desc.en,
        ingredients: p.ingredients,
        contents: p.contents,
        image: p.image,
        imagePos: p.imagePos,
        gifts: p.gifts,
        grindable: p.grindable,
        weightLabel: p.weightLabel,
        active: true,
        sortOrder: p.sortOrder,
      })),
    ).onConflictDoNothing();

    await db.insert(variants).values(
      ALL_VARIANTS.map((v) => ({
        id: v.id,
        productId: v.productSlug,
        label: v.label,
        grind: v.grind,
        price: v.price,
        stock: v.stock,
        active: true,
      })),
    ).onConflictDoNothing();
  }

  await db.insert(gifts).values(
    GIFT_SEEDS.map((g) => ({
      code: g.code,
      nameAr: g.name.ar,
      nameFr: g.name.fr,
      nameEn: g.name.en,
      descAr: g.desc.ar,
      descFr: g.desc.fr,
      descEn: g.desc.en,
      image: g.image,
      imagePos: g.imagePos,
    })),
  ).onConflictDoNothing();

  const sceneRows = await db.select({ id: scenes.id }).from(scenes).limit(1);
  if (sceneRows.length === 0) {
    await db.insert(scenes).values(
      SCENE_SEEDS.map((s) => ({
        sortOrder: s.sortOrder,
        image: s.image,
        imagePos: s.imagePos,
        titleAr: s.title.ar,
        titleFr: s.title.fr,
        titleEn: s.title.en,
        textAr: s.text.ar,
        textFr: s.text.fr,
        textEn: s.text.en,
        active: true,
      })),
    );
  }

  for (const [key, value] of Object.entries(SETTINGS_SEED)) {
    await db.insert(settings).values({ key, value }).onConflictDoNothing();
  }

  // tables that must exist even when empty
  await db.select().from(orders).limit(1);
  await db.select().from(messages).limit(1);
  await db.select().from(deliveryCompanies).limit(1);
}
