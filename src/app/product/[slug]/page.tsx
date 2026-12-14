import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Gift, ShieldCheck, Truck, Wheat } from "lucide-react";
import { ProductImage, ZelligePattern } from "@/components/Brand";
import { ProductCard } from "@/components/ProductCard";
import { ProductConfigurator } from "@/components/ProductConfigurator";
import { HomeText, TriText } from "@/components/HomeText";
import { getCatalog, getGifts, getProduct, priceRange, type Product } from "@/lib/catalog";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

function nameOf(p: Product) {
  return { ar: p.name.ar, fr: p.name.fr, en: p.name.en };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "المنتج غير موجود" };
  return {
    title: `${product.name.ar} — ${product.name.fr}`,
    description: product.desc.ar.slice(0, 158),
    alternates: { canonical: `/product/${product.id}` },
    openGraph: {
      title: `${product.name.ar} | Beldi Store`,
      description: product.desc.ar.slice(0, 160),
      images: [{ url: product.image, width: 1536, height: 1024 }],
    },
  };
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const [catalog, gifts] = await Promise.all([getCatalog(), getGifts()]);
  const product = catalog.find((p) => p.id === slug);
  if (!product) notFound();

  const { min, max } = priceRange(product);
  const related = catalog.filter((p) => p.id !== product.id && p.kind === product.kind);
  const fallbackRelated = related.length >= 3 ? related : catalog.filter((p) => p.id !== product.id).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: nameOf(product).ar,
    alternateName: [nameOf(product).fr, nameOf(product).en],
    description: product.desc.ar,
    image: product.image,
    sku: product.id,
    brand: { "@type": "Brand", name: "Beldi Store" },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "MAD",
      lowPrice: min,
      highPrice: max,
      offerCount: product.variants.length,
      availability: "https://schema.org/InStock",
      seller: { "@type": "Store", name: "Beldi Store" },
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* breadcrumb */}
      <div className="border-b border-line bg-sand/30">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-2 px-5 py-3.5 text-[0.82rem] text-muted">
          <Link href="/" className="hover:text-green">
            <HomeText k="nav.home" />
          </Link>
          <span>/</span>
          <Link href="/products" className="hover:text-green">
            <HomeText k="nav.products" />
          </Link>
          <span>/</span>
          <span className="font-bold text-green">
            <TriText v={product.name} />
          </span>
        </div>
      </div>

      {/* head */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="pointer-events-none absolute inset-0 opacity-50">
          <ZelligePattern opacity={0.12} />
        </div>

        <div className="relative mx-auto grid max-w-[1240px] gap-10 px-5 py-14 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div className="relative">
            <div className="overflow-hidden rounded-[24px] border border-line shadow-[0_40px_80px_-50px_rgba(59,43,28,0.75)]">
              <ProductImage
                src={product.image}
                pos={product.imagePos}
                alt={product.name.ar}
                className="aspect-[4/3] w-full lg:aspect-[5/4]"
              />
            </div>
            <div className="absolute -bottom-5 start-6 rounded-full border border-line bg-paper px-5 py-2.5 text-[0.82rem] font-bold text-green shadow-lg">
              <HomeText k="sec.beldiProducts" />
              <span className="num ms-2 text-muted">· {product.weightLabel}</span>
            </div>
          </div>

          <div>
            <span className="eyebrow text-olive">
              {product.kind === "pack" ? "Pack Beldi" : "Produit beldi"}
            </span>
            <h1 className="display mt-3 text-[clamp(2.15rem,5vw,3.75rem)] leading-[1.12] text-green">
              <TriText v={product.name} />
            </h1>
            <p className="latin-display mt-1.5 text-[1.15rem] text-muted">{product.name.fr}</p>

            <p className="mt-5 max-w-xl text-[1.03rem] leading-relaxed text-ink/82">
              <TriText v={product.desc} />
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4">
              <div>
                <span className="block text-[0.72rem] uppercase tracking-[0.18em] text-muted">
                  <HomeText k="sec.from" />
                </span>
                <span className="num price text-[2.35rem] leading-none">
                  {min} <span className="text-[1.1rem]">DH</span>
                </span>
                <span className="num ms-2 text-[0.85rem] text-muted">— {max} DH</span>
              </div>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 rounded-2xl border border-line bg-paper px-4 py-3 text-[0.86rem] font-semibold text-ink/85">
                <Truck size={17} className="shrink-0 text-olive" />
                <HomeText k="common.freeDelivery" />
              </div>
              <div className="flex items-center gap-2.5 rounded-2xl border border-line bg-paper px-4 py-3 text-[0.86rem] font-semibold text-ink/85">
                <ShieldCheck size={17} className="shrink-0 text-olive" />
                <HomeText k="common.cod" />
              </div>
              <div className="flex items-center gap-2.5 rounded-2xl border border-line bg-paper px-4 py-3 text-[0.86rem] font-semibold text-ink/85">
                <Wheat size={17} className="shrink-0 text-olive" />
                {product.grindable ? (
                  <>
                    <HomeText k="common.whole" /> / <HomeText k="common.ground" />
                  </>
                ) : (
                  <HomeText k="common.size" />
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* configurator */}
      <section className="mx-auto max-w-[1240px] px-5 py-14">
        <ProductConfigurator product={product} gifts={gifts} />
      </section>

      {/* gifts explained */}
      {product.gifts.length > 0 ? (
        <section className="border-y border-line bg-sand/35 py-14">
          <div className="mx-auto grid max-w-[1240px] gap-8 px-5 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
            <div>
              <span className="eyebrow text-olive">Cadeaux gratuits</span>
              <h2 className="display mt-3 text-[clamp(1.75rem,3.6vw,2.55rem)] leading-tight text-green">
                <HomeText k="sec.giftsTitle" />
              </h2>
              <p className="mt-4 text-[1rem] leading-relaxed text-ink/80">
                <HomeText k="sec.giftsSub" />
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {gifts
                .filter((g) => product.gifts.includes(g.code))
                .map((g) => (
                  <article key={g.code} className="flex gap-4 rounded-2xl border border-line bg-paper p-4">
                    <ProductImage
                      src={g.image}
                      pos={g.imagePos}
                      alt={g.name.ar}
                      className="h-24 w-24 shrink-0 rounded-xl"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <Gift size={16} className="text-gold" />
                        <h3 className="display text-[1.15rem] text-green">
                          <TriText v={g.name} />
                        </h3>
                      </div>
                      <p className="mt-1.5 text-[0.86rem] leading-relaxed text-ink/75">
                        <TriText v={g.desc} />
                      </p>
                      <span className="mt-2 inline-block rounded-full bg-gold/15 px-3 py-1 text-[0.74rem] font-bold text-[#7a5713]">
                        <HomeText k="sec.freeTag" />
                      </span>
                    </div>
                  </article>
                ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* related */}
      <section className="mx-auto max-w-[1240px] px-5 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="display text-[clamp(1.75rem,3.6vw,2.55rem)] text-green">
            <HomeText k="sec.other" />
          </h2>
          <Link href="/products" className="btn btn-outline">
            <HomeText k="common.allProducts" />
            <ArrowLeft size={17} className="rtl:rotate-180" />
          </Link>
        </div>

        <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {fallbackRelated.map((p, i) => (
            <ProductCard key={p.id} product={p} gifts={gifts} index={i} />
          ))}
        </div>
      </section>
    </>
  );
}
