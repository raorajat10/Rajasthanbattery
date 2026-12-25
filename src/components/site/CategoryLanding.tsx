import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { SHOP, byCategory, categories, waLink, type Landing } from "@/lib/data";
import { categoryPhoto } from "@/lib/media";
import { CtaBand, PageHero, ProductCard } from "./ui";

/** Category page: call button and hours at the top, then every product in the static HTML. */
export default function CategoryLanding({ landing: l }: { landing: Landing }) {
  return (
    <main className="field">
      <PageHero eyebrow="Rajasthan Battery House, since 2003" title={l.h1} text={l.text} photo={categoryPhoto[l.categories[0]]} compact>
        <div className="flex flex-wrap gap-3">
          <a href={SHOP.tel} className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-ink px-6 text-[15px] font-medium text-white transition hover:bg-ink/90">
            <Phone className="size-5" aria-hidden /> Call {SHOP.phone}
          </a>
          <a href={waLink(l.msg)} target="_blank" rel="noopener" className="glass inline-flex min-h-14 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-medium transition hover:bg-white">
            <MessageCircle className="size-5" aria-hidden /> WhatsApp
          </a>
        </div>
        <div className="grid gap-2 text-[15px]">
          <p className="flex items-start gap-2"><Clock className="mt-0.5 size-5 flex-none text-blue" aria-hidden /> <span>Open {SHOP.hours}</span></p>
          <a href={SHOP.maps} target="_blank" rel="noopener" className="flex items-start gap-2 hover:text-blue"><MapPin className="mt-0.5 size-5 flex-none text-blue" aria-hidden /> <span>{SHOP.address}</span></a>
        </div>
      </PageHero>
      {l.categories.map((k) => {
        const c = categories.find((x) => x.key === k)!;
        return (
          <section key={k} className="mx-auto max-w-[1180px] px-6 pb-16">
            <h2 className="font-display text-3xl font-semibold">{c.name} <span lang="hi" className="text-mute">{c.hindi}</span></h2>
            <p className="mt-2 mb-8 text-mute">{c.blurb}</p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{byCategory(k).map((p) => <ProductCard key={p.slug} p={p} />)}</div>
          </section>
        );
      })}
      <p className="mx-auto max-w-[1180px] px-6 pb-10 text-sm text-mute">*Warranty terms are set by the brand and vary by variant. The warranty card in the box applies.</p>
      <CtaBand title="Can't find your exact model? Send a photo of your old battery." msg="Namaste, sending a photo of my old battery. Please suggest a replacement." />
    </main>
  );
}
