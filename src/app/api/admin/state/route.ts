import { NextResponse } from "next/server";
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
import { desc, sql } from "drizzle-orm";
import { isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  try {
    await ensureReady();

    const [productRows, variantRows, giftRows, sceneRows, orderRows, messageRows, deliveryRows, settingRows] =
      await Promise.all([
        db.select().from(products).orderBy(products.sortOrder),
        db.select().from(variants),
        db.select().from(gifts),
        db.select().from(scenes).orderBy(scenes.sortOrder),
        db.select().from(orders).orderBy(desc(orders.createdAt)).limit(300),
        db.select().from(messages).orderBy(desc(messages.createdAt)).limit(200),
        db.select().from(deliveryCompanies),
        db.select().from(settings),
      ]);

    const stats = await db
      .select({
        status: orders.status,
        count: sql<number>`count(*)::int`,
        total: sql<number>`coalesce(sum(${orders.total}), 0)::int`,
      })
      .from(orders)
      .groupBy(orders.status);

    return NextResponse.json({
      ok: true,
      products: productRows.map((p) => ({ ...p, variants: variantRows.filter((v) => v.productId === p.id) })),
      gifts: giftRows,
      scenes: sceneRows,
      orders: orderRows,
      messages: messageRows,
      deliveryCompanies: deliveryRows,
      settings: Object.fromEntries(settingRows.map((s) => [s.key, s.value])),
      stats,
    });
  } catch (err) {
    console.error("[beldi] admin state error:", err);
    return NextResponse.json({ ok: false, error: "server_error" }, { status: 500 });
  }
}

/** Generic admin write lives in /api/admin/update. */
export async function POST() {
  return NextResponse.json({ ok: false, error: "use_update_endpoint" }, { status: 400 });
}
