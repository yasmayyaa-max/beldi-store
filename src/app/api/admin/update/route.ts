import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { ensureReady } from "@/db/bootstrap";
import {
  products,
  variants,
  gifts,
  scenes,
  orders,
  messages,
  deliveryCompanies,
  settings,
} from "@/db/schema";
import { eq } from "drizzle-orm";
import { isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

type Patch = Record<string, unknown>;

const PRODUCT_FIELDS: Record<string, string> = {
  nameAr: "name_ar",
  nameFr: "name_fr",
  nameEn: "name_en",
  taglineAr: "tagline_ar",
  taglineFr: "tagline_fr",
  taglineEn: "tagline_en",
  descAr: "desc_ar",
  descFr: "desc_fr",
  descEn: "desc_en",
  image: "image",
  imagePos: "image_pos",
  weightLabel: "weight_label",
  sortOrder: "sort_order",
};

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const entity = String(body.entity || "");
    const patch = (body.patch || {}) as Patch;
    await ensureReady();

    switch (entity) {
      case "product": {
        const id = String(body.id || "");
        const row: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(patch)) {
          if (PRODUCT_FIELDS[k]) row[PRODUCT_FIELDS[k]] = v;
          if (k === "gifts" && Array.isArray(v)) row["gifts"] = v.filter((x) => typeof x === "string");
          if (k === "active") row["active"] = Boolean(v);
          if (k === "grindable") row["grindable"] = Boolean(v);
        }
        if (Object.keys(row).length === 0) break;
        await db.update(products).set(row).where(eq(products.id, id));
        break;
      }
      case "variant": {
        const id = String(body.id || "");
        const row: Record<string, unknown> = {};
        if (patch.price !== undefined) row["price"] = Math.max(0, Math.round(Number(patch.price)));
        if (patch.stock !== undefined) row["stock"] = Math.max(0, Math.round(Number(patch.stock)));
        if (patch.label !== undefined) row["label"] = String(patch.label).slice(0, 20);
        if (patch.active !== undefined) row["active"] = Boolean(patch.active);
        if (Object.keys(row).length === 0) break;
        await db.update(variants).set(row).where(eq(variants.id, id));
        break;
      }
      case "order": {
        const id = Number(body.id);
        const status = String(patch.status || "");
        const allowed = ["new", "confirmed", "preparing", "shipped", "completed", "cancelled"];
        if (!allowed.includes(status)) break;
        await db.update(orders).set({ status }).where(eq(orders.id, id));
        break;
      }
      case "order-delete": {
        await db.delete(orders).where(eq(orders.id, Number(body.id)));
        break;
      }
      case "gift": {
        const code = String(body.id || "");
        const row: Record<string, unknown> = {};
        const map: Record<string, string> = {
          nameAr: "name_ar",
          nameFr: "name_fr",
          nameEn: "name_en",
          descAr: "desc_ar",
          descFr: "desc_fr",
          descEn: "desc_en",
          image: "image",
          imagePos: "image_pos",
        };
        for (const [k, v] of Object.entries(patch)) if (map[k]) row[map[k]] = String(v);
        if (Object.keys(row).length) await db.update(gifts).set(row).where(eq(gifts.code, code));
        break;
      }
      case "scene": {
        const map: Record<string, string> = {
          image: "image",
          imagePos: "image_pos",
          titleAr: "title_ar",
          titleFr: "title_fr",
          titleEn: "title_en",
          textAr: "text_ar",
          textFr: "text_fr",
          textEn: "text_en",
          sortOrder: "sort_order",
        };
        const row: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(patch)) if (map[k]) row[map[k]] = v;
        if (patch.active !== undefined) row["active"] = Boolean(patch.active);

        if (body.id === null || body.id === undefined) {
          await db.insert(scenes).values({
            image: String(row.image ?? "/images/scene-field.jpg"),
            imagePos: String(row.imagePos ?? "50% 50%"),
            titleAr: String(row.titleAr ?? ""),
            titleFr: String(row.titleFr ?? ""),
            titleEn: String(row.titleEn ?? ""),
            textAr: String(row.textAr ?? ""),
            textFr: String(row.textFr ?? ""),
            textEn: String(row.textEn ?? ""),
            sortOrder: Number(row.sortOrder ?? 0),
            active: true,
          });
        } else if (Object.keys(row).length) {
          await db.update(scenes).set(row).where(eq(scenes.id, Number(body.id)));
        }
        break;
      }
      case "scene-delete": {
        await db.delete(scenes).where(eq(scenes.id, Number(body.id)));
        break;
      }
      case "delivery": {
        const row = {
          name: String(patch.name ?? "").slice(0, 120),
          contact: String(patch.contact ?? "").slice(0, 120),
          cost: Math.max(0, Math.round(Number(patch.cost ?? 0))),
          notes: String(patch.notes ?? "").slice(0, 500),
          active: patch.active === undefined ? true : Boolean(patch.active),
        };
        if (!row.name) break;
        if (body.id === null || body.id === undefined) {
          await db.insert(deliveryCompanies).values(row);
        } else {
          await db.update(deliveryCompanies).set(row).where(eq(deliveryCompanies.id, Number(body.id)));
        }
        break;
      }
      case "delivery-delete": {
        await db.delete(deliveryCompanies).where(eq(deliveryCompanies.id, Number(body.id)));
        break;
      }
      case "setting": {
        const key = String(body.key || "").slice(0, 60);
        const value = String(patch.value ?? "").slice(0, 2000);
        if (!key) break;
        await db
          .insert(settings)
          .values({ key, value })
          .onConflictDoUpdate({ target: settings.key, set: { value } });
        break;
      }
      case "message-delete": {
        await db.delete(messages).where(eq(messages.id, Number(body.id)));
        break;
      }
      default:
        return NextResponse.json({ ok: false, error: "unknown_entity" }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[beldi] admin update error:", err);
    return NextResponse.json({ ok: false, error: "server_error" }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: false, error: "method_not_allowed" }, { status: 405 });
}
