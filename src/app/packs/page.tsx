import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Gift, Package, Truck, Check } from "lucide-react";
import { ProductImage } from "@/components/Brand";
import { GiftChips } from "@/components/ProductCard";
import { HomeText, TriText } from "@/components/HomeText";
import { getCatalog, getGifts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "الباقات Packs — باقات الحبوب البلدية",
  description:
    "Pack Économique 15kg، Pack 2 15kg، Pack Famille 20kg، Pack 4 20kg — مكونات وأوزان وأسعار واضحة، هدايا مجانية وتوصيل مجاني لكل المغرب.",
  alternates: { canonical: "/packs" },
};

export default async function PacksPage() {
  const [catalog, gifts] = await Promise.all([getCatalog(), getGifts()]);
  const packs = catalog.filter((p) => p.kind === "pack");

  return (
    <>
      <section className="relative overflow-hidden bg-green">
        <div className="mx-auto max-w-[1240px] px-5 py-20 text-cream">
          <span className="eyebrow text-gold-2">Packs · colis familiaux</span>
          <h1 className="display mt-4 text-[clamp(2.2rem,5.6vw,4.05rem)] leading-tight">
            <HomeText k="sec.packs" />
          </h1>
          <p className="mt-4 max-w-2xl text-[1.06rem] leading-relaxed text-cream/82">
            <HomeText k="sec.packsSub" />
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 text-cream/80">
            <span className="inline-flex items-center gap-2 text-[0.92rem]">
              <Truck size={17} className="text-gold-2" /> <HomeText k="common.freeDelivery" />
            </span>
            <span className="inline-flex items-center gap-2 text-[0.92rem]">
              <Gift size={17} className="text-gold-2" /> <HomeText k="common.giftsAuto" />
            </span>
            <span className="inline-flex items-center gap-2 text-[0.92rem]">
              <Check size={17} className="text-gold-2" />{" "}
              <HomeText k="common.whole" /> / <HomeText k="common.ground" />
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1240px] px-5">
        {packs.map((p, i) => {
          const whole = p.variants.find((v) => v.grind === "whole");
          const ground = p.variants.find((v) => v.grind === "ground");
          return (
            <section
              key={p.id}
              className="reveal grid gap-8 border-b border-line py-16 lg:grid-cols-2 lg:items-center"
            >
              <div className={i % 2 === 1 ? "lg:order-2" : ""}>
                <div className="overflow-hidden rounded-[22px] border border-line">
                  <ProductImage
                    src={p.image}
                    pos={p.imagePos}
                    alt={p.name.ar}
                    className="aspect-[4/3] w-full"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center gap-3">
                  <span className="latin-display num text-[1.9rem] font-semibold leading-none text-gold">
                    0{i + 1}
                  </span>
                  <span className="h-px flex-1 bg-line" />
                  <span className="eyebrow num text-muted">{p.weightLabel}</span>
                </div>

                <h2 className="display mt-4 text-[clamp(1.9rem,3.6vw,2.75rem)] leading-tight text-green">
                  {p.name.fr}
                </h2>
                <p className="latin-display mt-1 text-[1.02rem] text-muted">{p.name.ar}</p>

                <div className="mt-6 rounded-2xl border border-line bg-sand/35 p-5">
                  <h3 className="eyebrow text-muted">
                    <HomeText k="sec.contents" />
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {p.contents.map((c) => (
                      <li key={c.ar} className="flex items-center gap-3 text-[1.02rem] font-medium text-ink">
                        <Package size={17} className="text-olive" />
                        <TriText v={c} />
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 overflow-hidden rounded-2xl border border-line">
                  <table className="ledger">
                    <thead>
                      <tr>
                        <th className="text-start">
                          <HomeText k="sec.grindType" />
                        </th>
                        <th className="text-start">
                          <HomeText k="common.price" />
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="font-bold">
                          <HomeText k="common.whole" />
                        </td>
                        <td className="price text-[1.15rem]">{whole?.price} DH</td>
                      </tr>
                      <tr>
                        <td className="font-bold">
                          <HomeText k="common.ground" />
                        </td>
                        <td className="price text-[1.15rem]">{ground?.price} DH</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <GiftChips codes={p.gifts} gifts={gifts} className="mt-5" />

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link href={`/product/${p.id}`} className="btn btn-green">
                    <HomeText k="sec.packDetails" />
                    <ArrowLeft size={17} className="rtl:rotate-180" />
                  </Link>
                  <Link href="/products" className="btn btn-outline">
                    <HomeText k="common.allProducts" />
                  </Link>
                </div>
              </div>
            </section>
          );
        })}

        {/* comparison */}
        <section className="my-16">
          <h2 className="display text-[clamp(1.75rem,3.4vw,2.55rem)] text-green">
            <HomeText k="sec.compare" />
          </h2>
          <div className="mt-7 overflow-x-auto rounded-2xl border border-line bg-paper">
            <table className="ledger">
              <thead>
                <tr>
                  <th className="text-start">
                    <HomeText k="nav.packs" />
                  </th>
                  <th className="text-start">
                    <HomeText k="common.weight" />
                  </th>
                  <th className="text-start">
                    <HomeText k="sec.packContents" />
                  </th>
                  <th className="text-start">
                    <HomeText k="common.whole" />
                  </th>
                  <th className="text-start">
                    <HomeText k="common.ground" />
                  </th>
                  <th className="text-start">
                    <HomeText k="common.gifts" />
                  </th>
                </tr>
              </thead>
              <tbody>
                {packs.map((p) => (
                  <tr key={p.id}>
                    <td className="font-bold">
                      <Link href={`/product/${p.id}`} className="underline-offset-4 hover:underline">
                        {p.name.fr}
                      </Link>
                    </td>
                    <td className="num">{p.weightLabel}</td>
                    <td className="text-[0.9rem]">
                      {p.contents.map((c) => c.fr).join(" · ")}
                    </td>
                    <td className="price">{p.variants.find((v) => v.grind === "whole")?.price} DH</td>
                    <td className="price">{p.variants.find((v) => v.grind === "ground")?.price} DH</td>
                    <td className="text-[0.88rem]">
                      {p.gifts.map((g) => gifts.find((x) => x.code === g)?.name.fr).join(" + ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-[0.92rem] text-muted">
            <HomeText k="sec.compareNote" />
          </p>
        </section>
      </div>
    </>
  );
}
