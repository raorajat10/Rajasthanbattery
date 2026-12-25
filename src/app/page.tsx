import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BatteryCharging, Bike, Car, Leaf, Truck, Zap } from "lucide-react";
import Hero from "@/components/home/Hero";
import SolarSection from "@/components/home/SolarSection";
import ScrollZoom from "@/components/home/ScrollZoom";
import { categoryPhoto } from "@/lib/media";
import { CtaBand, ProductCard, SectionHead } from "@/components/site/ui";
// Magic UI · Marquee, Number Ticker
import { Marquee } from "@/components/ui/magicui/marquee";
import { NumberTicker } from "@/components/ui/magicui/number-ticker";
// React Bits · Spotlight Card
import SpotlightCard from "@/components/ui/reactbits/SpotlightCard";
// shadcn/ui · Accordion
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/shadcn/accordion";
import { SHOP, brands, categories, categoryHref, faqs, featured, products, type CategoryKey } from "@/lib/data";
import { JsonLd, faqLd } from "@/lib/seo";

const icons: Record<CategoryKey, React.ElementType> = {
  car: Car, bike: Bike, "inverter-battery": BatteryCharging, inverter: Zap, lithium: Leaf, commercial: Truck,
};

export default function Home() {
  const years = new Date().getFullYear() - SHOP.since;
  return (
    <main className="field">
      <JsonLd data={faqLd} />
      <Hero />

      {/* brands, set in type: no logos reproduced */}
      <section aria-label="Brands we sell" className="mx-auto max-w-[1180px] px-6 pt-6 pb-20">
        <p className="mb-6 text-center text-[13px] text-mute">Authorised dealer for</p>
        <Marquee pauseOnHover className="[--duration:30s] [--gap:4rem] [mask-image:linear-gradient(90deg,transparent,#000_15%,#000_85%,transparent)]">
          {brands.map((b) => (
            <span key={b.name} className="font-display text-[34px] font-semibold text-ink/30 transition-colors hover:text-ink">{b.name}</span>
          ))}
        </Marquee>
      </section>

      {/* categories */}
      <section className="mx-auto max-w-[1180px] px-6 pb-28">
        <SectionHead eyebrow="Shop by need" title="Every battery you own, one counter." text="From a scooter to a whole-house tubular. Right size, in stock, fitted the same day in Jaipur." />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => {
            const Icon = icons[c.key];
            const count = products.filter((p) => p.category === c.key).length;
            return (
              <Link key={c.key} href={categoryHref(c.key)} className="group block rounded-3xl">
                <SpotlightCard theme="light" spotlightColor="#1f4fa8" intensity={0.5} borderGlow={0.8} className="h-full p-2 transition-transform duration-300 group-hover:-translate-y-0.5">
                  <div className="relative h-44 overflow-hidden rounded-[20px] bg-navy">
                    <Image src={categoryPhoto[c.key].sm} alt={categoryPhoto[c.key].alt} fill sizes="(min-width:1024px) 380px, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]" style={{ objectPosition: categoryPhoto[c.key].pos }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-[rgba(6,10,22,.55)] to-transparent" />
                    <span className="absolute top-3 left-3 grid size-10 place-items-center rounded-2xl bg-white/90 backdrop-blur"><Icon className="size-5 text-ink/70" aria-hidden /></span>
                    <span className="absolute top-3 right-3 rounded-full bg-white/90 px-2.5 py-1 text-[12px] font-medium text-mute">{count} {count === 1 ? "model" : "models"}</span>
                  </div>
                  <div className="px-5 pt-5 pb-6">
                  <h3 className="font-display text-[22px] font-semibold">{c.name}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-mute">{c.blurb}</p>
                  <p className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-medium text-blue">
                    View range <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </p>
                  </div>
                </SpotlightCard>
              </Link>
            );
          })}
        </div>
      </section>

      <ScrollZoom />

      <div className="pt-28"><SolarSection /></div>

      {/* featured models */}
      <section className="mx-auto max-w-[1180px] px-6 py-28">
        <SectionHead eyebrow="Popular this season" title="What Jaipur asks for most." text="New, genuine, with the brand's warranty card. Ask for today's price with exchange." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p, i) => <ProductCard key={p.slug} p={p} beam={i === 0} />)}
        </div>
        <div className="mt-12 flex justify-center">
          <Link href="/batteries/" className="glass inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-medium transition hover:bg-white">
            All {products.length} models <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>

      {/* numbers */}
      <section className="mx-auto max-w-[1180px] px-6 pb-28">
        <div className="glass grid gap-px overflow-hidden rounded-[32px] sm:grid-cols-2 lg:grid-cols-4">
          {[
            { n: years, suf: "+", l: "years in Jaipur" },
            { n: 5, suf: "", l: "authorised brands" },
            { n: products.length, suf: "+", l: "models in stock" },
            { n: 1, suf: " day", l: "doorstep fitting" },
          ].map((s) => (
            <div key={s.l} className="p-8">
              <p className="font-display text-[48px] leading-none font-semibold tracking-tight">
                <NumberTicker value={s.n} className="text-ink" />{s.suf}
              </p>
              <p className="mt-3 text-[14px] text-mute">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto grid max-w-[1180px] gap-10 px-6 pb-16 lg:grid-cols-[1fr_1.25fr]">
        <SectionHead eyebrow="Good to know" title="Asked at the counter." />
        <Accordion type="single" collapsible defaultValue="0" className="glass rounded-[28px] px-6 py-2">
          {faqs.map((f, i) => (
            <AccordionItem key={f.q} value={String(i)}>
              <AccordionTrigger className="py-5 text-[16px] font-medium hover:no-underline">{f.q}</AccordionTrigger>
              <AccordionContent className="pb-5 text-[15px] leading-relaxed text-mute">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <CtaBand />
    </main>
  );
}
