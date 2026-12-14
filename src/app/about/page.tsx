import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Image from "next/image";
import { CtaBand, PageHero, SectionHead } from "@/components/site/ui";
import { SHOP } from "@/lib/data";
import { IMG } from "@/lib/media";
import EnergyGallery from "@/components/site/EnergyGallery";

export const metadata: Metadata = pageMeta("/about/", "About us", "Rajasthan Battery House, Tonk Road, Sitapura, Jaipur: a family battery shop selling and fitting genuine batteries since 2003.");

export default function AboutPage() {
  const years = new Date().getFullYear() - SHOP.since;
  return (
    <main className="field">
      <PageHero eyebrow={`Since ${SHOP.since}`} title={`${years} years of keeping Jaipur powered.`} text="What started as a single counter is now the battery house families, drivers and shopkeepers come back to, because the advice is straight and the stock is genuine." photo={IMG.hawaMahal} />
      <section className="mx-auto grid max-w-[1240px] items-center gap-12 px-5 py-20 lg:grid-cols-2">
        <div className="grid place-items-center glass rounded-[32px] p-10">
          <Image src="/logo.png" alt="Rajasthan Battery House logo" width={1268} height={662} className="w-full max-w-[460px]" />
        </div>
        <div className="grid gap-5 text-lg text-mute">
          <SectionHead eyebrow="Our story" title="Straight advice, genuine stock." />
          <p>Rajasthan Battery House has sold and fitted batteries in Jaipur since {SHOP.since}. We are an authorised dealer for Amaron, Exide and Bosch automotive batteries, and Luminous and Microtek inverters, tubular and lithium batteries.</p>
          <p>We sell new batteries only. If your old battery still has life we will tell you, and when it doesn&apos;t, we make sure its scrap value comes off your new bill and it goes for proper recycling.</p>
          <p>Our sister company, <a className="font-semibold text-blue hover:underline" href={SHOP.sister.url} target="_blank" rel="noopener">{SHOP.sister.name}</a>, brings the sun in our logo to life with rooftop solar installations across Jaipur.</p>
        </div>
      </section>
      <section className="mx-3 rounded-[40px] bg-navy py-20 text-white sm:mx-6">
        <div className="mx-auto grid max-w-[1180px] gap-8 px-6 md:grid-cols-3">
          {[
            ["Honest testing", "We load-test before we sell. No battery is replaced if it doesn't need to be."],
            ["Right size, not biggest size", "Backup is sized to what you actually run, so you don't overpay."],
            ["We stay after the sale", "Warranty claims go to the brand through us; you don't chase anyone."],
          ].map(([t, d]) => (
            <div key={t} className="border-t border-white/15 pt-6">
              <h3 className="font-display text-[22px] font-semibold">{t}</h3>
              <p className="mt-2 text-mute-dark">{d}</p>
            </div>
          ))}
        </div>
      </section>
      <EnergyGallery eyebrow="What we power" title="From a scooter to a rooftop, across Jaipur." />
      <CtaBand />
    </main>
  );
}
