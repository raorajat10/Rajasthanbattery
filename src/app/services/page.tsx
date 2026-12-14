import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Activity, Truck, Recycle, FileCheck2, Gauge, Sun } from "lucide-react";
import { CtaBand, PageHero, SectionHead } from "@/components/site/ui";
import { services } from "@/lib/data";
import { IMG } from "@/lib/media";
import EnergyGallery from "@/components/site/EnergyGallery";

export const metadata: Metadata = pageMeta("/services/", "Battery fitting, exchange & check in Jaipur", "Free battery check, doorstep battery fitting, old battery exchange and warranty claim help across Jaipur.");

const icons = [Activity, Truck, Recycle, FileCheck2, Gauge, Sun];
const steps = [
  ["Tell us", "Call or WhatsApp your car model, or a photo of your inverter and old battery."],
  ["Get the right pick", "We suggest the size and brand that fit your use and budget, with today's price."],
  ["We fit it", "Delivered and installed at your door. Inverter wiring and water level checked."],
  ["Old goes out", "Your old battery is taken for safe recycling and its value comes off the bill."],
];

export default function ServicesPage() {
  return (
    <main className="field">
      <PageHero eyebrow="Services" title="More than a counter that sells batteries." text="Twenty-plus years of fitting batteries in Jaipur means we test, size, fit and follow up, not just hand over a box." photo={IMG.truckNight} />
      <section className="mx-auto grid max-w-[1180px] gap-5 px-6 py-20 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s, i) => {
          const I = icons[i];
          return (
            <article key={s.t} className="glass rounded-[28px] p-8 transition hover:-translate-y-0.5">
              <div className="grid size-12 place-items-center rounded-2xl bg-field"><I className="size-5 text-ink/70" aria-hidden /></div>
              <h2 className="font-display mt-6 text-2xl font-semibold">{s.t}</h2>
              <p className="mt-2 text-mute">{s.d}</p>
            </article>
          );
        })}
      </section>
      <section className="py-20">
        <div className="mx-auto max-w-[1180px] px-6">
          <SectionHead eyebrow="How it works" title="From call to backup in four steps." />
          <ol className="grid gap-5 md:grid-cols-4">
            {steps.map(([t, d], i) => (
              <li key={t} className="glass rounded-[28px] p-7">
                <span className="font-display text-4xl font-semibold text-ink/15">0{i + 1}</span>
                <h3 className="font-display mt-4 text-xl font-semibold">{t}</h3>
                <p className="mt-2 text-mute">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <EnergyGallery />
      <CtaBand title="Battery acting up? Bring it in for a free check." msg="Namaste, my battery has a problem. Can I bring it for a check?" />
    </main>
  );
}
