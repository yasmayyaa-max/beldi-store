import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { ensureReady } from "@/db/bootstrap";
import { orders, variants } from "@/db/schema";
import { getCatalog, giftCodesFor } from "@/lib/catalog";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

const PHONE_RE = /^0[5-7][0-9]{8}$/;

function clean(v: unknown, _min: number, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const customerName = clean(body.customerName, 2, 80);
    const phoneRaw = clean(body.phone, 9, 20);
    const phone = phoneRaw.replace(/[\s.-]/g, "");
    const city = clean(body.city, 2, 60);
    const address = clean(body.address, 5, 220);
    const notes = clean(body.notes, 0, 500);

    if (customerName.length < 2) {
      return NextResponse.json({ ok: false, error: "invalid_name" }, { status: 400 });
    }
    if (!PHONE_RE.test(phone)) {
      return NextResponse.json({ ok: false, error: "invalid_phone" }, { status: 400 });
    }
    if (city.length < 2) {
      return NextResponse.json({ ok: false, error: "invalid_city" }, { status: 400 });
    }
    if (address.length < 5) {
      return NextResponse.json({ ok: false, error: "invalid_address" }, { status: 400 });
    }

    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (rawItems.length === 0 || rawItems.length > 60) {
      return NextResponse.json({ ok: false, error: "invalid_items" }, { status: 400 });
    }

    await ensureReady();
    const catalog = await getCatalog();

    /* ---- server-side price resolution: never trust the client ---- */
    const items = [];
    for (const raw of rawItems) {
      const slug = typeof raw.productSlug === "string" ? raw.productSlug : "";
      const variantId = typeof raw.variantId === "string" ? raw.variantId : "";
      const qty = Math.floor(Number(raw.qty));
      if (!slug || !variantId || !Number.isFinite(qty) || qty < 1 || qty > 50) {
        return NextResponse.json({ ok: false, error: "invalid_item" }, { status: 400 });
      }
      const product = catalog.find((p) => p.id === slug && p.active);
      const variant = product?.variants.find((v) => v.id === variantId && v.active);
      if (!product || !variant) {
        return NextResponse.json({ ok: false, error: "unknown_item" }, { status: 400 });
      }
      if (variant.stock < qty) {
        return NextResponse.json({ ok: false, error: "out_of_stock", detail: variant.id }, { status: 409 });
      }
      items.push({
        productSlug: product.id,
        name: product.name.ar,
        variantId: variant.id,
        label: variant.label,
        grind: variant.grind,
        qty,
        unitPrice: variant.price,
        lineTotal: variant.price * qty,
      });
    }

    const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
    const deliveryFee = 0; // free delivery everywhere in Morocco
    const total = subtotal + deliveryFee;
    const giftCodes = giftCodesFor(items.map((i) => i.productSlug), catalog);

    const code = `BS-${Date.now().toString(36).toUpperCase().slice(-5)}${Math.floor(
      Math.random() * 90 + 10,
    )}`;

    await db.insert(orders).values({
      code,
      customerName,
      phone,
      city,
      address,
      notes,
      status: "new",
      subtotal,
      deliveryFee,
      total,
      gifts: giftCodes,
      items,
    });

    /* ---- stock decrement ---- */
    for (const i of items) {
      await db
        .update(variants)
        .set({ stock: sql`greatest(${variants.stock} - ${i.qty}, 0)` })
        .where(sql`${variants.id} = ${i.variantId}`);
    }

    return NextResponse.json({
      ok: true,
      code,
      subtotal,
      deliveryFee,
      total,
      gifts: giftCodes,
      items,
    });
  } catch (err) {
    console.error("[beldi] order error:", err);
    return NextResponse.json({ ok: false, error: "server_error" }, { status: 500 });
  }
}

/** Order tracking by code + phone. */
export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const code = (url.searchParams.get("code") || "").trim().toUpperCase();
    const phone = (url.searchParams.get("phone") || "").replace(/[\s.-]/g, "").trim();

    if (!code || !PHONE_RE.test(phone)) {
      return NextResponse.json({ ok: false, error: "invalid_request" }, { status: 400 });
    }

    await ensureReady();
    const rows = await db
      .select()
      .from(orders)
      .where(sql`${orders.code} = ${code} AND ${orders.phone} = ${phone}`)
      .limit(1);

    if (rows.length === 0) {
      return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
    }

    const o = rows[0];
    return NextResponse.json({
      ok: true,
      order: {
        code: o.code,
        status: o.status,
        city: o.city,
        address: o.address,
        notes: o.notes,
        subtotal: o.subtotal,
        deliveryFee: o.deliveryFee,
        total: o.total,
        gifts: o.gifts,
        items: o.items,
        createdAt: o.createdAt,
      },
    });
  } catch (err) {
    console.error("[beldi] track error:", err);
    return NextResponse.json({ ok: false, error: "server_error" }, { status: 500 });
  }
}
