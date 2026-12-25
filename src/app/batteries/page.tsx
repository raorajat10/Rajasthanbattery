import { Suspense } from "react";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Catalogue from "@/components/site/Catalogue";
import { CtaBand, PageHero, ProductCard } from "@/components/site/ui";
import { products } from "@/lib/data";
import { IMG } from "@/lib/media";

export const metadata: Metadata = pageMeta("/batteries/", "Car, bike & inverter batteries in Jaipur", "Car, bike, inverter, lithium and tractor batteries and inverters from Amaron, Exide, Bosch, Luminous and Microtek, in stock in Jaipur.");

export default function BatteriesPage() {
  return (
    <main className="field">
      <PageHero
        eyebrow="Catalogue"
        title="Find the right battery in a minute."
        text="Filter by what you need to power, then WhatsApp us the model. We confirm stock, today's price and your old battery's exchange value."
        photo={IMG.jumpstart}
      />
      {/* The filters need the URL, so they load in the browser. The fallback is what lands in the static HTML: every product, for crawlers and slow phones. */}
      <Suspense fallback={
        <section className="mx-auto max-w-[1180px] px-6 pb-24">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{products.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
        </section>
      }>
        <Catalogue />
      </Suspense>
      <CtaBand title="Can't find your exact model? Send a photo of your old battery." msg="Namaste, sending a photo of my old battery. Please suggest a replacement." />
    </main>
  );
}
