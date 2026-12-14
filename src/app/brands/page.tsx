import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { CtaBand, PageHero } from "@/components/site/ui";
import { IMG } from "@/lib/media";
import { brands, categories, products } from "@/lib/data";

export const metadata: Metadata = pageMeta("/brands/", "Amaron, Exide, Bosch, Luminous & Microtek dealer in Jaipur", "Authorised dealer in Jaipur for Amaron, Exide, Bosch, Luminous and Microtek batteries and inverters, with the brand's warranty card.");

export default function BrandsPage() {
  return (
    <main className="field">
      <PageHero eyebrow="Authorised dealer" title="Five brands we trust enough to put our name behind." text="We sell only new, genuine stock with the brand's own warranty. Here is what we carry from each." photo={IMG.batteryCables} />
      <section className="mx-auto grid max-w-[1180px] gap-5 px-6 py-20">
        {brands.map((b) => {
          const items = products.filter((p) => p.brand === b.name);
          const cats = [...new Set(items.map((p) => p.category))];
          return (
            <article key={b.name} className="grid gap-6 glass rounded-[28px] p-8 md:grid-cols-[280px_1fr] md:items-center">
              <div>
                <span className="mb-4 block h-1.5 w-12 rounded" style={{ background: b.color }} aria-hidden />
                <h2 className="font-display text-4xl font-semibold">{b.name}</h2>
                <p className="mt-1 text-mute">{b.line}</p>
              </div>
              <div className="grid gap-4">
                <div className="flex flex-wrap gap-2">
                  {cats.map((c) => (
                    <span key={c} className="rounded-full bg-ink/5 px-3 py-1 text-[13px] font-medium">{categories.find((x) => x.key === c)?.name}</span>
                  ))}
                </div>
                <ul className="flex flex-wrap gap-x-6 gap-y-2">
                  {items.map((p) => (
                    <li key={p.slug}><Link href={`/batteries/${p.slug}/`} className="font-semibold text-blue hover:underline">{p.model}</Link> <span className="text-mute">· {p.capacity}</span></li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
        <p className="text-sm text-mute">Brand names and trademarks belong to their respective owners. Rajasthan Battery House is a dealer, not a brand service centre.</p>
      </section>
      <CtaBand />
    </main>
  );
}
