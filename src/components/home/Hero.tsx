"use client";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Phone } from "lucide-react";
// Aceternity UI · Placeholders and Vanish Input
import { PlaceholdersAndVanishInput } from "@/components/ui/aceternity/placeholders-and-vanish-input";
import { GhostButton, PrimaryButton } from "@/components/site/ui";
import { SHOP } from "@/lib/data";
import type { Kind } from "@/components/three/BatteryModel";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

const kinds: { k: Kind; label: string; spec: [string, string][] }[] = [
  { k: "tubular", label: "Inverter", spec: [["Capacity", "150–200 Ah"], ["Plate", "Tall tubular"], ["Backup", "4–8 h*"]] },
  { k: "car", label: "Car", spec: [["Capacity", "35–74 Ah"], ["Type", "Sealed MF"], ["Fitting", "Same day"]] },
  { k: "lithium", label: "Lithium", spec: [["Rating", "1100 VA"], ["Chemistry", "Li-ion"], ["Upkeep", "Zero"]] },
];

const up = (d = 0) => ({ initial: { opacity: 0, y: 24, filter: "blur(8px)" }, animate: { opacity: 1, y: 0, filter: "blur(0px)" }, transition: { duration: 0.9, delay: d, ease: [0.22, 1, 0.36, 1] as const } });

export default function Hero() {
  const [i, setI] = useState(0);
  const q = useRef("");
  const router = useRouter();
  const cur = kinds[i];

  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden bg-navy text-white">
      {/* motionsites background video */}
      <video className="absolute inset-0 -z-20 size-full object-cover" src="/hero.mp4" autoPlay muted loop playsInline preload="auto" aria-hidden />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(105deg,rgba(6,10,22,.86)_0%,rgba(6,10,22,.55)_48%,rgba(6,10,22,.1)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-48 bg-gradient-to-t from-field to-transparent" />

      <div className="mx-auto grid min-h-[100svh] max-w-[1180px] items-center gap-8 px-6 pt-32 pb-24 lg:grid-cols-[1.05fr_1fr]">
        <div className="grid gap-8">
          <motion.p {...up(0)} className="glass-dark inline-flex w-fit items-center gap-2.5 rounded-full py-1 pr-4 pl-1 text-[13px] text-white/80">
            <span className="rounded-full bg-white px-2.5 py-0.5 font-medium text-ink">Since {SHOP.since}</span>
            Authorised dealer · Jaipur
          </motion.p>
          <motion.h1 {...up(0.08)} className="font-display text-[clamp(44px,6.6vw,88px)] leading-[.96] font-semibold">
            Power that stays on<span className="text-sun">.</span>
          </motion.h1>
          <motion.p {...up(0.16)} className="max-w-[46ch] text-[18px] leading-relaxed text-white/70">
            Genuine Amaron, Exide, Bosch, Luminous and Microtek. Fitted at your door, with value for your old battery.
          </motion.p>

          <motion.div {...up(0.22)} className="w-full max-w-[520px] [&_form]:mx-0 [&_form]:h-14 [&_form]:max-w-none [&_form]:border [&_form]:border-white/20 [&_form]:bg-white/95 [&_form]:shadow-[0_20px_50px_-20px_rgba(0,0,0,.6)]">
            <PlaceholdersAndVanishInput
              placeholders={["Search Exide inverter battery", "Battery for Maruti Swift", "Amaron for Activa", "150 Ah tall tubular", "Luminous lithium inverter"]}
              onChange={(e) => (q.current = e.target.value)}
              onSubmit={() => setTimeout(() => router.push(`/batteries/?q=${encodeURIComponent(q.current)}`), 700)}
            />
          </motion.div>

          <motion.div {...up(0.28)} className="flex flex-wrap items-center gap-3">
            <PrimaryButton href="/batteries/">Browse batteries <ArrowRight className="size-4" aria-hidden /></PrimaryButton>
            <GhostButton href={SHOP.tel} dark><Phone className="size-4" aria-hidden /> {SHOP.phone}</GhostButton>
          </motion.div>
        </div>

        <motion.div {...up(0.2)} className="relative">
          <div className="relative h-[400px] sm:h-[520px]">
            <HeroScene kind={cur.k} />
          </div>

          {/* floating spatial spec panel */}
          <AnimatePresence mode="wait">
            <motion.dl
              key={cur.k}
              initial={{ opacity: 0, x: 16, filter: "blur(6px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, x: -10, filter: "blur(6px)" }}
              transition={{ duration: 0.45 }}
              className="glass-dark absolute top-10 right-0 hidden w-44 gap-3 rounded-3xl p-4 text-[13px] sm:grid"
            >
              {cur.spec.map(([k, v]) => (
                <div key={k}><dt className="text-white/50">{k}</dt><dd className="font-medium text-white">{v}</dd></div>
              ))}
            </motion.dl>
          </AnimatePresence>

          {/* segmented control with sliding thumb */}
          <div role="radiogroup" aria-label="Battery to view in 3D" className="glass-dark relative mx-auto flex w-fit gap-1 rounded-full p-1">
            {kinds.map((o, idx) => (
              <button key={o.k} role="radio" aria-checked={i === idx} onClick={() => setI(idx)} className={`relative h-10 rounded-full px-5 text-[14px] font-medium transition-colors ${i === idx ? "text-ink" : "text-white/70 hover:text-white"}`}>
                {i === idx && <motion.span layoutId="kind-thumb" className="absolute inset-0 rounded-full bg-white" transition={{ type: "spring", bounce: 0.2, duration: 0.5 }} />}
                <span className="relative">{o.label}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-center text-[12px] text-white/45">Drag to rotate</p>
        </motion.div>
      </div>
    </section>
  );
}
