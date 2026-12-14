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
  nameAr: "nameAr",
  nameFr: "nameFr",
  nameEn: "nameEn",
  taglineAr: "taglineAr",
  taglineFr: "taglineFr",
  taglineEn: "taglineEn",
  descAr: "descAr",
  descFr: "descFr",
  descEn: "descEn",
  image: "image",
  imagePos: "imagePos",
  weightLabel: "weightLabel",
  sortOrder: "sortOrder",
};

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { ok: false, error: "unauthorized" },
      { status: 401 },
    );
  }

  try {
    const body = await req.json();
    const entity = String(body.entity || "");
    const patch = (body.patch || {}) as Patch;

    await ensureReady();

    switch (entity) {
      case "product": {
        const id = String(body.id || "");
        if (!id) {
          return NextResponse.json(
            { ok: false, error: "missing_product_id" },
            { status: 400 },
          );
        }

        const row: Record<string, unknown> = {};

        for (const [key, value] of Object.entries(patch)) {
          if (PRODUCT_FIELDS[key]) {
            row[PRODUCT_FIELDS[key]] = value;
          }

          if (key === "gifts" && Array.isArray(value)) {
            row.gifts = value.filter(
              (item): item is string => typeof item === "string",
            );
          }

          if (key === "active") row.active = Boolean(value);
          if (key === "grindable") row.grindable = Boolean(value);
        }

        if (Object.keys(row).length === 0) {
          return NextResponse.json(
            { ok: false, error: "empty_product_update" },
            { status: 400 },
          );
        }

        await db.update(products).set(row).where(eq(products.id, id));
        break;
      }

      case "product-create": {
        const id = String(body.id || "").trim().slice(0, 100);
        const nameAr = String(patch.nameAr || "").trim().slice(0, 160);
        const nameFr = String(patch.nameFr || nameAr).trim().slice(0, 160);
        const nameEn = String(patch.nameEn || nameAr).trim().slice(0, 160);
        const label = String(patch.variantLabel || "").trim().slice(0, 40);
        const price = Number(patch.price);
        const stock = Number(patch.stock ?? 0);

        if (
          !id ||
          !nameAr ||
          !label ||
          !Number.isFinite(price) ||
          price < 0 ||
          !Number.isFinite(stock) ||
          stock < 0
        ) {
          return NextResponse.json(
            { ok: false, error: "invalid_product" },
            { status: 400 },
          );
        }

        const existing = await db
          .select({ id: products.id })
          .from(products)
          .where(eq(products.id, id))
          .limit(1);

        if (existing.length > 0) {
          return NextResponse.json(
            { ok: false, error: "product_exists" },
            { status: 409 },
          );
        }

        await db.insert(products).values({
          id,
          kind: "product",
          grp: String(patch.grp || "grain"),
          nameAr,
          nameFr,
          nameEn,
          descAr: String(patch.descAr || ""),
          weightLabel: String(patch.weightLabel || label),
          image: String(patch.image || ""),
          active: true,
          sortOrder: Number(patch.sortOrder || 999),
        });

        await db.insert(variants).values({
          id: `${id}-variant-1`,
          productId: id,
          label,
          grind: "none",
          price: Math.round(price),
          stock: Math.round(stock),
          active: true,
        });

        break;
      }

      case "product-delete": {
        const id = String(body.id || "");

        if (!id) {
          return NextResponse.json(
            { ok: false, error: "missing_product_id" },
            { status: 400 },
          );
        }

        // إخفاء المنتج فقط للحفاظ على الطلبات القديمة والبيانات.
        await db
          .update(products)
          .set({ active: false })
          .where(eq(products.id, id));

        break;
      }

      case "variant": {
        const id = String(body.id || "");
        const row: Record<string, unknown> = {};

        if (patch.price !== undefined) {
          const price = Number(patch.price);
          if (!Number.isFinite(price) || price < 0) break;
          row.price = Math.round(price);
        }

        if (patch.stock !== undefined) {
          const stock = Number(patch.stock);
          if (!Number.isFinite(stock) || stock < 0) break;
          row.stock = Math.round(stock);
        }

        if (patch.label !== undefined) {
          row.label = String(patch.label).slice(0, 20);
        }

        if (patch.active !== undefined) {
          row.active = Boolean(patch.active);
        }

        if (Object.keys(row).length > 0) {
          await db.update(variants).set(row).where(eq(variants.id, id));
        }

        break;
      }

      case "order": {
        const id = Number(body.id);
        const status = String(patch.status || "");
        const allowed = [
          "new",
          "confirmed",
          "preparing",
          "shipped",
          "completed",
          "cancelled",
        ];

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
          nameAr: "nameAr",
          nameFr: "nameFr",
          nameEn: "nameEn",
          descAr: "descAr",
          descFr: "descFr",
          descEn: "descEn",
          image: "image",
          imagePos: "imagePos",
        };

        for (const [key, value] of Object.entries(patch)) {
          if (map[key]) row[map[key]] = String(value);
        }

        if (Object.keys(row).length > 0) {
          await db.update(gifts).set(row).where(eq(gifts.code, code));
        }

        break;
      }

      case "scene": {
        const map: Record<string, string> = {
          image: "image",
          imagePos: "imagePos",
          titleAr: "titleAr",
          titleFr: "titleFr",
          titleEn: "titleEn",
          textAr: "textAr",
          textFr: "textFr",
          textEn: "textEn",
          sortOrder: "sortOrder",
        };

        const row: Record<string, unknown> = {};

        for (const [key, value] of Object.entries(patch)) {
          if (map[key]) row[map[key]] = value;
        }

        if (patch.active !== undefined) {
          row.active = Boolean(patch.active);
        }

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
        } else if (Object.keys(row).length > 0) {
          await db
            .update(scenes)
            .set(row)
            .where(eq(scenes.id, Number(body.id)));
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
          await db
            .update(deliveryCompanies)
            .set(row)
            .where(eq(deliveryCompanies.id, Number(body.id)));
        }

        break;
      }

      case "delivery-delete": {
        await db
          .delete(deliveryCompanies)
          .where(eq(deliveryCompanies.id, Number(body.id)));
        break;
      }

      case "setting": {
        const key = String(body.key || "").slice(0, 60);
        const value = String(patch.value ?? "").slice(0, 2000);

        if (!key) break;

        await db
          .insert(settings)
          .values({ key, value })
          .onConflictDoUpdate({
            target: settings.key,
            set: { value },
          });

        break;
      }

      case "message-delete": {
        await db.delete(messages).where(eq(messages.id, Number(body.id)));
        break;
      }

      default:
        return NextResponse.json(
          { ok: false, error: "unknown_entity" },
          { status: 400 },
        );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[beldi] admin update error:", err);

    return NextResponse.json(
      { ok: false, error: "server_error" },
      { status: 500 },
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { ok: false, error: "method_not_allowed" },
    { status: 405 },
  );
}
