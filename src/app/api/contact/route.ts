import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { ensureReady } from "@/db/bootstrap";
import { messages } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
    const phone = typeof body.phone === "string" ? body.phone.trim().slice(0, 20) : "";
    const email = typeof body.email === "string" ? body.email.trim().slice(0, 120) : "";
    const subject = typeof body.subject === "string" ? body.subject.trim().slice(0, 120) : "";
    const message = typeof body.message === "string" ? body.message.trim().slice(0, 2000) : "";

    if (name.length < 2 || message.length < 5) {
      return NextResponse.json({ ok: false, error: "invalid_input" }, { status: 400 });
    }

    await ensureReady();
    await db.insert(messages).values({ name, phone, email, subject, message });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[beldi] contact error:", err);
    return NextResponse.json({ ok: false, error: "server_error" }, { status: 500 });
  }
}
