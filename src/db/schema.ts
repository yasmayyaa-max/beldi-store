import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  serial,
} from "drizzle-orm/pg-core";
import type { Tri, GrindChoice } from "@/lib/catalog-data";

/** Products and packs. `id` is the slug (natural key) so the catalogue is stable. */
export const products = pgTable("products", {
  id: text("id").primaryKey(),
  kind: text("kind").notNull().default("product"), // product | pack
  grp: text("grp").notNull().default("grain"), // grain | blend | protein | pack
  nameAr: text("name_ar").notNull(),
  nameFr: text("name_fr").notNull(),
  nameEn: text("name_en").notNull(),
  taglineAr: text("tagline_ar").notNull().default(""),
  taglineFr: text("tagline_fr").notNull().default(""),
  taglineEn: text("tagline_en").notNull().default(""),
  descAr: text("desc_ar").notNull().default(""),
  descFr: text("desc_fr").notNull().default(""),
  descEn: text("desc_en").notNull().default(""),
  ingredients: jsonb("ingredients").$type<Tri[]>().notNull().default([]),
  contents: jsonb("contents").$type<Tri[]>().notNull().default([]),
  image: text("image").notNull().default(""),
  imagePos: text("image_pos").notNull().default("50% 50%"),
  gifts: jsonb("gifts").$type<string[]>().notNull().default([]),
  grindable: boolean("grindable").notNull().default(true),
  weightLabel: text("weight_label").notNull().default(""),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const variants = pgTable("variants", {
  id: text("id").primaryKey(),
  productId: text("product_id").notNull(),
  label: text("label").notNull(),
  grind: text("grind").notNull().default("none"), // whole | ground | none
  price: integer("price").notNull(),
  stock: integer("stock").notNull().default(0),
  active: boolean("active").notNull().default(true),
});

export const gifts = pgTable("gifts", {
  code: text("code").primaryKey(),
  nameAr: text("name_ar").notNull(),
  nameFr: text("name_fr").notNull(),
  nameEn: text("name_en").notNull(),
  descAr: text("desc_ar").notNull().default(""),
  descFr: text("desc_fr").notNull().default(""),
  descEn: text("desc_en").notNull().default(""),
  image: text("image").notNull().default(""),
  imagePos: text("image_pos").notNull().default("50% 50%"),
});

export const scenes = pgTable("scenes", {
  id: serial("id").primaryKey(),
  sortOrder: integer("sort_order").notNull().default(0),
  image: text("image").notNull(),
  imagePos: text("image_pos").notNull().default("50% 50%"),
  titleAr: text("title_ar").notNull().default(""),
  titleFr: text("title_fr").notNull().default(""),
  titleEn: text("title_en").notNull().default(""),
  textAr: text("text_ar").notNull().default(""),
  textFr: text("text_fr").notNull().default(""),
  textEn: text("text_en").notNull().default(""),
  active: boolean("active").notNull().default(true),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  city: text("city").notNull(),
  address: text("address").notNull(),
  notes: text("notes").notNull().default(""),
  status: text("status").notNull().default("new"),
  subtotal: integer("subtotal").notNull(),
  deliveryFee: integer("delivery_fee").notNull().default(0),
  total: integer("total").notNull(),
  gifts: jsonb("gifts").$type<string[]>().notNull().default([]),
  items: jsonb("items")
    .$type<
      {
        productSlug: string;
        name: string;
        variantId: string;
        label: string;
        grind: GrindChoice;
        qty: number;
        unitPrice: number;
        lineTotal: number;
      }[]
    >()
    .notNull()
    .default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull().default(""),
  email: text("email").notNull().default(""),
  subject: text("subject").notNull().default(""),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const deliveryCompanies = pgTable("delivery_companies", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  contact: text("contact").notNull().default(""),
  cost: integer("cost").notNull().default(0),
  notes: text("notes").notNull().default(""),
  active: boolean("active").notNull().default(true),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull().default(""),
});
