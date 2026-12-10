import { ArrowUpRight } from "lucide-react";
import ParallaxPhoto from "./ParallaxPhoto";
import { SectionHead } from "./ui";
import { IMG } from "@/lib/media";
import { SHOP } from "@/lib/data";

const tiles = [
  { photo: IMG.homeBattery, t: "Home backup", d: "Inverter + tubular or lithium, sized to what you run.", span: "lg:col-span-2 lg:row-span-2", h: "h-[300px] lg:h-full" },
  { photo: IMG.solarRoof, t: "Rooftop solar", d: `Panels that recharge your batteries, by ${SHOP.sister.name}.`, span: "", h: "h-[260px]" },
  { photo: IMG.carBattery, t: "Vehicle batteries", d: "Car, SUV and two-wheeler, fitted the same day.", span: "", h: "h-[260px]" },
  { photo: IMG.solarCommercial, t: "Shops & offices", d: "Bigger backups and solar for commercial roofs.", span: "", h: "h-[260px]" },
  { photo: IMG.truckService, t: "Truck & tractor", d: "Heavy-duty batteries for fleets, farms and gensets.", span: "", h: "h-[260px]" },
];

export default function EnergyGallery({ eyebrow = "Energy solutions", title = "Storage, solar and starting power, under one roof." }: { eyebrow?: string; title?: string }) {
  return (
    <section className="mx-auto max-w-[1180px] px-6 py-20">
      <SectionHead eyebrow={eyebrow} title={title} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
        {tiles.map((x) => (
          <ParallaxPhoto key={x.t} photo={x.photo} sizes="(min-width:1024px) 600px, 100vw" className={`group rounded-[28px] ${x.span} ${x.h}`}>
            <div className="absolute inset-0 bg-gradient-to-t from-[rgba(6,10,22,.82)] via-[rgba(6,10,22,.1)] to-transparent" />
            <div className="absolute inset-x-5 bottom-5 text-white">
              <h3 className="font-display text-[22px] font-semibold">{x.t}</h3>
              <p className="mt-1 max-w-[36ch] text-[14px] leading-relaxed text-white/70">{x.d}</p>
            </div>
          </ParallaxPhoto>
        ))}
      </div>
      <a href={SHOP.sister.url} target="_blank" rel="noopener" className="glass mt-6 inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-medium transition hover:bg-white">
        Rooftop solar with {SHOP.sister.name} <ArrowUpRight className="size-4" aria-hidden />
      </a>
    </section>
  );
}
