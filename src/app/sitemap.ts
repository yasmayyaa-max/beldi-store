import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/catalog";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://beldi-store.ma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const catalog = await getCatalog().catch(() => []);

  const staticPages = [
    "",
    "/products",
    "/packs",
    "/cart",
    "/checkout",
    "/track",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
    alternates: {
      languages: {
        ar: `${SITE_URL}${path}`,
        fr: `${SITE_URL}${path}?lang=fr`,
        en: `${SITE_URL}${path}?lang=en`,
      },
    },
  }));

  const productPages = catalog.map((p) => ({
    url: `${SITE_URL}/product/${p.id}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.9,
    alternates: {
      languages: {
        ar: `${SITE_URL}/product/${p.id}`,
        fr: `${SITE_URL}/product/${p.id}?lang=fr`,
        en: `${SITE_URL}/product/${p.id}?lang=en`,
      },
    },
  }));

  return [...staticPages, ...productPages];
}
