"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { SHOP } from "@/lib/data";
import { SectionHead } from "@/components/site/ui";

const SolarGlobe = dynamic(() => import("@/components/three/SolarGlobe"), { ssr: false });

export default function SolarSection() {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setShow(true), { rootMargin: "300px" });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <section className="px-3 sm:px-6">
      <div className="relative mx-auto max-w-[1240px] overflow-hidden rounded-[40px] bg-navy px-6 py-20 text-white sm:px-12">
        <div aria-hidden className="absolute top-1/2 right-[12%] size-[520px] -translate-y-1/2 rounded-full bg-blue/40 blur-[140px]" />
        <div className="relative grid items-center gap-10 lg:grid-cols-2">
          <div>
            <SectionHead light eyebrow="Sun + storage" title="The sun in our logo isn't decoration." />
            <p className="-mt-6 max-w-[48ch] text-[17px] leading-relaxed text-white/60">
              Pair a solar-ready inverter and battery with rooftop panels and the evening cut stops mattering. Our sister company {SHOP.sister.name} installs rooftop solar across Jaipur, PM Surya Ghar paperwork included.
            </p>
            <ul className="mt-8 grid gap-2 sm:grid-cols-2">
              {["Solar-ready inverters", "Lithium for daily cycling", "PM Surya Ghar vendor", "One team, end to end"].map((t) => (
                <li key={t} className="glass-dark flex items-center gap-3 rounded-2xl px-4 py-3 text-[15px]"><span className="size-1.5 rounded-full bg-sun" aria-hidden />{t}</li>
              ))}
            </ul>
            <a href={SHOP.sister.url} target="_blank" rel="noopener" className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[15px] font-medium text-ink transition hover:bg-white/90">
              Explore rooftop solar <ArrowUpRight className="size-4" aria-hidden />
            </a>
          </div>
          <div ref={ref} className="relative h-[380px] sm:h-[500px]">{show && <SolarGlobe />}</div>
        </div>
      </div>
    </section>
  );
}
