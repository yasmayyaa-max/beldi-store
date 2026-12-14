import Link from "next/link";
import { ArrowLeft, Gift, Truck, ShieldCheck, Wheat, Package, Sparkles, BadgeCheck } from "lucide-react";
import { ProductImage, ZelligePattern, Logo } from "@/components/Brand";
import { ProductCard, GiftChips } from "@/components/ProductCard";
import { CinematicIntro } from "@/components/CinematicIntro";
import { getCatalog, getGifts, getScenes, getSettings, priceRange } from "@/lib/catalog";
import { KNOW_SEEDS, IMAGES } from "@/lib/catalog-data";
import { HomeText, TriText } from "@/components/HomeText";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [catalog, gifts, scenes, settings] = await Promise.all([
    getCatalog(),
    getGifts(),
    getScenes(),
    getSettings(),
  ]);

  const grains = catalog.filter((p) => p.group === "grain");
  const blends = catalog.filter((p) => p.group === "blend" || p.group === "protein");
  const packs = catalog.filter((p) => p.kind === "pack");

  return (
    <>
      {/* ---------------- hero ---------------- */}
      <section className="relative isolate overflow-hidden">
        <ProductImage
          src={IMAGES.field}
          pos="50% 50%"
          alt="حقل قمح مغربي عند الغروب"
          className="absolute inset-0 h-full w-full"
        />
        <div className="absolute inset-0 bg-green/45" />
        <div className="absolute inset-0 scrim-b" />

        <div className="relative mx-auto flex min-h-[86vh] max-w-[1240px] flex-col justify-end px-5 pb-16 pt-28">
          <div className="max-w-2xl">
            <span className="eyebrow inline-flex items-center gap-2 rounded-full border border-gold-2/45 bg-green/35 px-4 py-2 text-gold-2 backdrop-blur-sm">
              <Wheat size={15} />
              <HomeText k="hero.eyebrow" />
            </span>

            <h1 className="display mt-6 text-[clamp(2.5rem,7vw,5.2rem)] leading-[1.08] text-cream">
              <HomeText k="hero.title" />
            </h1>

            <p className="mt-6 max-w-xl text-[clamp(1.02rem,2vw,1.28rem)] leading-relaxed text-cream/86">
              <HomeText k="hero.sub" />
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/products" className="btn btn-gold">
                <HomeText k="hero.cta" />
                <ArrowLeft size={18} className="rtl:rotate-180" />
              </Link>
              <Link href="/packs" className="btn btn-ghost-light">
                <HomeText k="hero.cta2" />
              </Link>
            </div>

            <div className="mt-10 grid max-w-lg grid-cols-2 gap-4 sm:grid-cols-3">
              {[
                { icon: Truck, k: "common.freeDelivery" },
                { icon: Gift, k: "common.gifts" },
                { icon: ShieldCheck, k: "common.cod" },
              ].map((b) => (
                <div key={b.k} className="flex items-center gap-2.5 text-cream/88">
                  <b.icon size={19} className="shrink-0 text-gold-2" />
                  <span className="text-[0.84rem] font-semibold leading-tight">
                    <HomeText k={b.k} />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- cinematic prologue entry ---------------- */}
      <section className="relative overflow-hidden border-y border-line bg-sand/45">
        <div className="pointer-events-none absolute inset-0 opacity-40">
          <ZelligePattern opacity={0.16} />
        </div>
        <div className="relative mx-auto grid max-w-[1240px] items-center gap-8 px-5 py-14 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <span className="eyebrow text-olive">
              <HomeText k="sec.storyLabel" />
            </span>
            <h2 className="display mt-4 text-[clamp(1.85rem,3.6vw,2.9rem)] leading-tight text-green">
              <HomeText k="sec.storyTitle" />
            </h2>
            <p className="mt-4 max-w-xl text-[1.02rem] leading-relaxed text-ink/80">
              <HomeText k="sec.storySub" />
            </p>
            <div className="mt-7">
              <CinematicIntro scenes={scenes} enabled={settings.introEnabled !== "false"} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {scenes.slice(0, 4).map((s, i) => (
              <div
                key={s.id}
                className="reveal overflow-hidden rounded-2xl border border-line"
                style={{ "--reveal-delay": `${i * 110}ms` }}
              >
                <ProductImage
                  src={s.image}
                  pos={s.imagePos}
                  alt={s.title.ar}
                  className={`w-full ${i % 3 === 0 ? "aspect-[4/5]" : "aspect-[4/3]"}`}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- numbered catalogue rows ---------------- */}
      <section id="produits" className="mx-auto max-w-[1240px] px-5 py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="eyebrow text-olive">Catalogue · 01 — 04</span>
            <h2 className="display mt-3 text-[clamp(2rem,4.4vw,3.35rem)] leading-tight text-green">
              <HomeText k="sec.grains" />
            </h2>
          </div>
          <Link href="/products" className="btn btn-outline">
            <HomeText k="common.allProducts" />
            <ArrowLeft size={17} className="rtl:rotate-180" />
          </Link>
        </div>

        <div className="mt-12 space-y-6">
          {grains.map((p, i) => {
            const { min, max } = priceRange(p);
            return (
              <article
                key={p.id}
                className="reveal grid items-stretch gap-0 overflow-hidden rounded-[22px] border border-line bg-paper md:grid-cols-2"
              >
                <div className={i % 2 === 1 ? "md:order-2" : ""}>
                  <Link href={`/product/${p.id}`}>
                    <ProductImage
                      src={p.image}
                      pos={p.imagePos}
                      alt={p.name.ar}
                      className="h-full min-h-[280px] w-full"
                    />
                  </Link>
                </div>

                <div className="flex flex-col justify-center p-7 sm:p-10">
                  <div className="flex items-center gap-3">
                    <span className="latin-display num text-[2.1rem] font-semibold leading-none text-gold">
                      0{i + 1}
                    </span>
                    <span className="h-px flex-1 bg-line" />
                    <span className="eyebrow num text-muted">{p.weightLabel}</span>
                  </div>

                  <h3 className="display mt-5 text-[1.95rem] leading-tight text-green">
                    <TriText v={p.name} />
                  </h3>
                  <p className="latin-display mt-1 text-[1rem] text-muted">{p.name.fr}</p>
                  <p className="mt-4 max-w-lg text-[0.98rem] leading-relaxed text-ink/78">
                    <TriText v={p.desc} />
                  </p>

                  <GiftChips codes={p.gifts} gifts={gifts} className="mt-5" />

                  <div className="mt-7 flex flex-wrap items-end gap-x-8 gap-y-4">
                    <div>
                      <span className="block text-[0.72rem] uppercase tracking-[0.18em] text-muted">
                        <HomeText k="sec.from" />
                      </span>
                      <span className="num price text-[2rem] leading-none">
                        {min} <span className="text-[1rem]">DH</span>
                      </span>
                      <span className="num ms-2 text-[0.82rem] text-muted">— {max} DH</span>
                    </div>

                    <Link href={`/product/${p.id}`} className="btn btn-green">
                      <HomeText k="sec.details" />
                      <ArrowLeft size={17} className="rtl:rotate-180" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ---------------- blends & protein ---------------- */}
      <section className="border-y border-line bg-sand/35 py-20">
        <div className="mx-auto max-w-[1240px] px-5">
          <div className="max-w-2xl">
            <span className="eyebrow text-olive">Mélanges · Protéine</span>
            <h2 className="display mt-3 text-[clamp(1.95rem,4.2vw,3.15rem)] leading-tight text-green">
              <HomeText k="sec.blends" />
            </h2>
            <p className="mt-4 text-[1.02rem] leading-relaxed text-ink/80">
              <HomeText k="sec.blendsSub" />
            </p>
          </div>

          <div className="mt-11 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {blends.map((p, i) => (
              <ProductCard key={p.id} product={p} gifts={gifts} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- packs band ---------------- */}
      <section className="relative overflow-hidden bg-green py-20 text-cream">
        <div className="pointer-events-none absolute inset-0 opacity-[0.16]">
          <ZelligePattern opacity={0.55} color="#e0b25c" />
        </div>

        <div className="relative mx-auto max-w-[1240px] px-5">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="eyebrow text-gold-2">Packs · colis familiaux</span>
              <h2 className="display mt-3 text-[clamp(2rem,4.6vw,3.45rem)] leading-tight text-cream">
                <HomeText k="sec.packs" />
              </h2>
              <p className="mt-4 max-w-xl text-[1.02rem] leading-relaxed text-cream/78">
                <HomeText k="sec.packsSub" />
              </p>
            </div>
            <Link href="/packs" className="btn btn-gold">
              <HomeText k="sec.packsAll" />
              <ArrowLeft size={18} className="rtl:rotate-180" />
            </Link>
          </div>

          <div className="mt-12 space-y-4">
            {packs.map((p, i) => {
              const whole = p.variants.find((v) => v.grind === "whole");
              const ground = p.variants.find((v) => v.grind === "ground");
              return (
                <article
                  key={p.id}
                  className="reveal grid items-center gap-5 rounded-2xl border border-cream/16 bg-cream/[0.055] p-4 transition-colors hover:border-gold-2/55 sm:grid-cols-[128px_1fr_auto]"
                  style={{ "--reveal-delay": `${i * 90}ms` }}
                >
                  <ProductImage
                    src={p.image}
                    pos={p.imagePos}
                    alt={p.name.ar}
                    className="h-[110px] w-full rounded-xl sm:w-[128px]"
                  />

                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="latin-display text-[1.35rem] font-semibold text-cream">
                        {p.name.fr}
                      </h3>
                      <span className="rounded-full border border-gold-2/45 px-3 py-1 text-[0.75rem] font-bold text-gold-2">
                        {p.weightLabel}
                      </span>
                    </div>
                    <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5">
                      {p.contents.map((c) => (
                        <li key={c.ar} className="inline-flex items-center gap-2 text-[0.92rem] text-cream/80">
                          <Package size={14} className="text-gold-2" />
                          <TriText v={c} />
                        </li>
                      ))}
                    </ul>
                    <GiftChips codes={p.gifts} gifts={gifts} className="mt-3" />
                  </div>

                  <div className="flex items-center gap-5 sm:flex-col sm:items-end">
                    <div className="text-end">
                      <div className="num text-[0.82rem] text-cream/62">
                        <HomeText k="common.whole" />{" "}
                        <span className="price text-[1.12rem] text-gold-2">{whole?.price} DH</span>
                      </div>
                      <div className="num text-[0.82rem] text-cream/62">
                        <HomeText k="common.ground" />{" "}
                        <span className="price text-[1.12rem] text-gold-2">{ground?.price} DH</span>
                      </div>
                    </div>
                    <Link
                      href={`/product/${p.id}`}
                      className="inline-flex items-center gap-2 rounded-full border border-gold-2/50 px-5 py-2.5 text-[0.84rem] font-bold text-gold-2 transition-colors hover:bg-gold-2 hover:text-green"
                    >
                      <HomeText k="sec.packDetails" />
                      <ArrowLeft size={15} className="rtl:rotate-180" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------- gifts ---------------- */}
      <section className="mx-auto max-w-[1240px] px-5 py-20">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <span className="eyebrow text-olive">Cadeaux gratuits</span>
            <h2 className="display mt-3 text-[clamp(1.95rem,4.2vw,3.05rem)] leading-tight text-green">
              <HomeText k="sec.giftsTitle" />
            </h2>
            <p className="mt-4 text-[1.02rem] leading-relaxed text-ink/80">
              <HomeText k="sec.giftsSub" />
            </p>

            <ul className="mt-7 space-y-3">
              {["sec.giftRule1", "sec.giftRule2", "sec.giftRule3", "sec.giftRule4", "sec.giftRule5"].map(
                (k, i) => (
                  <li
                    key={k}
                    className="reveal flex items-start gap-3 rounded-2xl border border-line bg-paper px-5 py-4"
                    style={{ "--reveal-delay": `${i * 80}ms` }}
                  >
                    <BadgeCheck size={19} className="mt-0.5 shrink-0 text-gold" />
                    <span className="text-[0.96rem] leading-relaxed text-ink/85">
                      <HomeText k={k} />
                    </span>
                  </li>
                ),
              )}
            </ul>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {gifts.map((g, i) => (
              <article
                key={g.code}
                className="reveal overflow-hidden rounded-2xl border border-line bg-paper"
                style={{ "--reveal-delay": `${i * 120}ms` }}
              >
                <ProductImage src={g.image} pos={g.imagePos} alt={g.name.ar} className="aspect-[4/3] w-full" />
                <div className="p-5">
                  <div className="flex items-center gap-2">
                    <Gift size={17} className="text-gold" />
                    <h3 className="display text-[1.25rem] text-green">
                      <TriText v={g.name} />
                    </h3>
                  </div>
                  <p className="mt-2 text-[0.9rem] leading-relaxed text-ink/76">
                    <TriText v={g.desc} />
                  </p>
                  <span className="mt-4 inline-flex rounded-full bg-gold/15 px-3.5 py-1.5 text-[0.78rem] font-bold text-[#7a5713]">
                    <HomeText k="sec.freeTag" />
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- free delivery band ---------------- */}
      <section className="relative overflow-hidden border-y border-line">
        <ProductImage
          src={IMAGES.harvest}
          pos="50% 50%"
          alt="حصاد القمح"
          className="absolute inset-0 h-full w-full"
        />
        <div className="absolute inset-0 bg-green/82" />
        <div className="relative mx-auto max-w-[1240px] px-5 py-16 text-center">
          <Truck size={34} className="mx-auto text-gold-2" />
          <h2 className="display mx-auto mt-5 max-w-3xl text-[clamp(1.9rem,4.6vw,3.25rem)] leading-tight text-cream">
            <HomeText k="sec.deliveryTitle" />
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-[1.05rem] leading-relaxed text-cream/82">
            <HomeText k="sec.deliverySub" />
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/products" className="btn btn-gold">
              <HomeText k="common.discover" />
            </Link>
            <Link href="/terms" className="btn btn-ghost-light">
              <HomeText k="nav.terms" />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------- know your products ---------------- */}
      <section className="mx-auto max-w-[1240px] px-5 py-20">
        <div className="max-w-2xl">
          <span className="eyebrow text-olive">Le guide beldi</span>
          <h2 className="display mt-3 text-[clamp(1.95rem,4.2vw,3.05rem)] leading-tight text-green">
            <HomeText k="sec.knowTitle" />
          </h2>
          <p className="mt-4 text-[1.02rem] leading-relaxed text-ink/80">
            <HomeText k="sec.knowSub" />
          </p>
        </div>

        <div className="mt-11 grid gap-x-12 gap-y-8 md:grid-cols-2">
          {KNOW_SEEDS.map((k, i) => (
            <article key={k.key} className="reveal rule pt-6">
              <div className="flex items-baseline gap-3">
                <span className="latin-display num text-[1.15rem] font-semibold text-gold">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="display text-[1.35rem] text-green">
                  <TriText v={k.title} />
                </h3>
              </div>
              <p className="mt-3 text-[0.97rem] leading-relaxed text-ink/78">
                <TriText v={k.body} />
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* ---------------- closing CTA ---------------- */}
      <section className="relative overflow-hidden">
        <ProductImage
          src={IMAGES.table}
          pos="50% 50%"
          alt="مائدة مغربية"
          className="absolute inset-0 h-full w-full"
        />
        <div className="absolute inset-0 bg-green/72" />
        <div className="relative mx-auto flex max-w-[1240px] flex-col items-center px-5 py-24 text-center">
          <Logo size={64} className="text-gold-2" />
          <h2 className="display mt-6 max-w-3xl text-[clamp(2rem,5vw,3.55rem)] leading-[1.22] text-cream">
            <HomeText k="sec.storyTitle" />
          </h2>
          <p className="mt-5 max-w-2xl text-[1.05rem] leading-relaxed text-cream/82">
            <HomeText k="hero.sub" />
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link href="/products" className="btn btn-gold">
              <Sparkles size={18} />
              <HomeText k="common.discover" />
            </Link>
            <Link href="/contact" className="btn btn-ghost-light">
              <HomeText k="common.contactUs" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
