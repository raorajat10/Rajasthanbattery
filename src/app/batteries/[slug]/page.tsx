import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ChevronRight, MessageCircle, Phone, Recycle, ShieldCheck, Truck } from "lucide-react";
import Image from "next/image";
import { categoryPhoto } from "@/lib/media";
import { ProductCard } from "@/components/site/ui";
import { SHOP, categories, categoryHref, products, waLink } from "@/lib/data";
import { JsonLd, OG_IMAGE, pageMeta, productLd } from "@/lib/seo";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = products.find((x) => x.slug === slug);
  if (!p) return {};
  const image = p.image ? { url: p.image, alt: `${p.brand} ${p.model}` } : OG_IMAGE;
  return pageMeta(`/batteries/${p.slug}/`, `${p.brand} ${p.model} (${p.capacity}) in Jaipur`, `${p.brand} ${p.model}: ${p.tech}. ${p.fits}. In stock in Jaipur with doorstep fitting and old battery exchange.`, image);
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = products.find((x) => x.slug === slug);
  if (!p) notFound();
  const cat = categories.find((c) => c.key === p.category)!;
  const photo = categoryPhoto[p.category];
  const related = products.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 3);
  const msg = `Namaste, I'm interested in ${p.brand} ${p.model} (${p.capacity}). Please share price with exchange and availability.`;

  return (
    <main className="field pt-32">
      <JsonLd data={productLd(p)} />
      <div className="mx-auto max-w-[1180px] px-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-mute">
          <Link href="/" className="hover:text-ink">Home</Link><ChevronRight className="size-4" aria-hidden />
          <Link href="/batteries/" className="hover:text-ink">Batteries</Link><ChevronRight className="size-4" aria-hidden />
          <Link href={categoryHref(p.category)} className="hover:text-ink">{cat.name}</Link><ChevronRight className="size-4" aria-hidden />
          <span className="text-ink" aria-current="page">{p.model}</span>
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div className="glass relative min-h-[420px] overflow-hidden rounded-[32px] p-2">
            <div className="relative size-full min-h-[404px] overflow-hidden rounded-[26px] bg-navy">
              {p.image ? (
                <div className="absolute inset-0 bg-gradient-to-b from-white to-field">
                  <Image src={p.image} alt={`${p.brand} ${p.model}`} fill priority sizes="(min-width:1024px) 620px, 100vw" className="object-contain p-10 pb-28 mix-blend-multiply" />
                </div>
              ) : (
                <>
                  <Image src={photo.src} alt={photo.alt} fill priority sizes="(min-width:1024px) 620px, 100vw" className="kenburns object-cover" style={{ objectPosition: photo.pos }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[rgba(6,10,22,.8)] via-transparent to-transparent" />
                </>
              )}
              <div className="glass-dark absolute bottom-5 left-5 rounded-2xl px-5 py-4 text-white">
                <p className="text-[12px] tracking-wide text-white/60 uppercase">{p.brand} · {cat.name}</p>
                <p className="font-display text-[28px] leading-tight font-semibold">{p.capacity}</p>
              </div>
              {(!p.image || p.imageIsRange) && <p className={`absolute right-5 bottom-5 max-w-[20ch] text-right text-[11px] ${p.image ? "text-mute" : "text-white/50"}`}>{p.image ? `${p.series} range photo. Label on your unit may differ.` : "Representative photo. Unit in stock may differ."}</p>}
            </div>
          </div>

          <div className="grid content-start gap-6">
            <div>
              <p className="font-semibold text-red">{p.series}</p>
              <h1 className="font-display mt-2 text-[clamp(36px,4.6vw,58px)] leading-[1] font-semibold">{p.model}</h1>
              <p className="mt-3 text-xl text-mute">{p.capacity} · {p.tech}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="glass rounded-2xl p-5"><p className="text-sm text-mute">Warranty</p><p className="font-display text-xl font-semibold text-blue">{p.warranty}</p></div>
              <div className="glass rounded-2xl p-5"><p className="text-sm text-mute">Best for</p><p className="font-semibold">{p.fits}</p></div>
            </div>

            <ul className="grid gap-2.5">
              {p.highlights.map((h) => (
                <li key={h} className="flex gap-3 text-lg"><Check className="mt-1 size-5 flex-none text-green-600" aria-hidden /> {h}</li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-3">
              <a href={waLink(msg)} target="_blank" rel="noopener" className="inline-flex min-h-14 flex-1 items-center justify-center gap-2 rounded-full bg-[#1fa855] px-6 text-[15px] font-medium text-white transition hover:brightness-95">
                <MessageCircle className="size-5" aria-hidden /> Get price on WhatsApp
              </a>
              <a href={SHOP.tel} className="inline-flex min-h-14 items-center justify-center gap-2 glass rounded-full px-6 text-[15px] font-medium transition hover:bg-white">
                <Phone className="size-5" aria-hidden /> Call
              </a>
            </div>

            <div className="grid gap-3 glass rounded-2xl p-5 text-[15px] sm:grid-cols-3">
              <span className="flex items-center gap-2"><Truck className="size-5 text-blue" aria-hidden /> Fitting in Jaipur</span>
              <span className="flex items-center gap-2"><Recycle className="size-5 text-blue" aria-hidden /> Old battery exchange</span>
              <span className="flex items-center gap-2"><ShieldCheck className="size-5 text-blue" aria-hidden /> Genuine, sealed</span>
            </div>
          </div>
        </div>

        <section className="mt-16 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
          <h2 className="font-display text-3xl font-semibold">Specifications</h2>
          <div>
            <dl className="overflow-hidden glass overflow-hidden rounded-2xl">
              {p.specs.map(([k, v], i) => (
                <div key={k} className={`grid grid-cols-2 gap-4 px-5 py-4 ${i % 2 ? "" : "bg-white/50"}`}>
                  <dt className="text-mute">{k}</dt><dd className="font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm text-mute">*Warranty terms vary by variant and are set by the brand. The warranty card in the box applies; we confirm it before billing.</p>
          </div>
        </section>
      </div>

      {related.length > 0 && (
        <section className="mx-auto max-w-[1180px] px-6 py-20">
          <h2 className="font-display mb-8 text-3xl font-semibold">More in {cat.name}</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map((r) => <ProductCard key={r.slug} p={r} />)}</div>
        </section>
      )}
    </main>
  );
}
