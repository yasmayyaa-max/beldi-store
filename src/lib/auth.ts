import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "bs_admin";

function secret(): string {
  return process.env.AUTH_SECRET || process.env.DATABASE_URL || "beldi-store-secret";
}

function sign(value: string): string {
  return createHmac("sha256", secret()).update(value).digest("hex").slice(0, 32);
}

export function makeToken(): string {
  const exp = String(Date.now() + 1000 * 60 * 60 * 12); // 12 hours
  return `${exp}.${sign(exp)}`;
}

export function verifyToken(token: string | undefined): boolean {
  if (!token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig) return false;
  if (Number(exp) < Date.now()) return false;
  const expected = sign(exp);
  try {
    return timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    return false;
  }
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return verifyToken(store.get(ADMIN_COOKIE)?.value);
}

export function checkPassword(password: string): boolean {
  const configured = process.env.ADMIN_PASSWORD;
  if (!configured) return false;
  return password === configured;
}
