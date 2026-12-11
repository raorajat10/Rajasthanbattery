"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowRight, Bike, Car, Phone, Truck } from "lucide-react";
// Aceternity UI · Placeholders and Vanish Input
import { PlaceholdersAndVanishInput } from "@/components/ui/aceternity/placeholders-and-vanish-input";
import { GhostButton, PrimaryButton } from "@/components/site/ui";
import { SHOP } from "@/lib/data";
import type { VehicleKey } from "@/components/three/VehicleTrio";

const VehicleTrio = dynamic(() => import("@/components/three/VehicleTrio"), { ssr: false });

const stage: { key: VehicleKey; label: string; icon: React.ElementType; href: string }[] = [
  { key: "car", label: "Car", icon: Car, href: "/batteries/?cat=car" },
  { key: "truck", label: "Truck & tractor", icon: Truck, href: "/batteries/?cat=commercial" },
  { key: "bike", label: "Bike", icon: Bike, href: "/batteries/?cat=bike" },
];

const up = (d = 0) => ({ initial: { opacity: 0, y: 24, filter: "blur(8px)" }, animate: { opacity: 1, y: 0, filter: "blur(0px)" }, transition: { duration: 0.9, delay: d, ease: [0.22, 1, 0.36, 1] as const } });

export default function Hero() {
  const [active, setActive] = useState<VehicleKey | null>(null);
  const q = useRef("");
  const router = useRouter();
  const reduce = useReducedMotion();

  // scroll camera: as the page scrolls, the video dollies in and the content drifts up and away
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const camScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.25]);
  const camY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -140]);
  const stageY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -60]);
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  // stop decoding the background video once the hero is scrolled away
  const video = useRef<HTMLVideoElement>(null);
  const heroInView = useInView(ref, { margin: "0px 0px -10% 0px" });
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (heroInView) v.play().catch(() => {}); else v.pause();
  }, [heroInView]);

  return (
    <section ref={ref} className="relative isolate min-h-[100svh] overflow-hidden bg-navy text-white">
      {/* motionsites background video, on a scroll-driven camera */}
      <motion.div style={{ scale: camScale, y: camY }} className="absolute inset-0 -z-20 will-change-transform">
        <video ref={video} className="size-full object-cover" src="/hero.mp4" autoPlay muted loop playsInline preload="auto" aria-hidden />
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(105deg,rgba(6,10,22,.88)_0%,rgba(6,10,22,.6)_48%,rgba(6,10,22,.2)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-48 bg-gradient-to-t from-field to-transparent" />

      <div className="mx-auto grid min-h-[100svh] max-w-[1180px] items-center gap-10 px-6 pt-32 pb-24 lg:grid-cols-[1.05fr_1fr]">
        <motion.div style={{ y: textY, opacity: fade }} className="grid gap-8">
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
        </motion.div>

        <motion.div {...up(0.2)} style={{ y: stageY }} className="relative min-w-0">
          {/* 3D vehicles bursting out of a cone of light: truck square-on, car and bike banking out to the sides */}
          <div className="relative h-[420px] sm:h-[580px] -mx-6 lg:-mr-6 lg:-ml-12 xl:-mr-24 [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_96%,transparent)]">
            <VehicleTrio reduce={!!reduce} active={active} onHover={setActive}
              onPick={(k) => router.push(stage.find((v) => v.key === k)!.href)} />
          </div>
          <nav aria-label="Shop by vehicle" className="glass-dark relative mx-auto -mt-2 flex w-fit gap-1 rounded-full p-1">
            {stage.map((v) => (
              <Link key={v.key} href={v.href}
                onMouseEnter={() => setActive(v.key)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(v.key)} onBlur={() => setActive(null)}
                className={`relative inline-flex h-10 items-center gap-2 rounded-full px-4 text-[14px] font-medium transition-colors ${active === v.key ? "text-ink" : "text-white/75 hover:text-white"}`}>
                {active === v.key && <motion.span layoutId="kind-thumb" className="absolute inset-0 rounded-full bg-white" transition={{ type: "spring", bounce: 0.2, duration: 0.5 }} />}
                <v.icon className="relative size-4" aria-hidden /><span className="relative">{v.label}</span>
              </Link>
            ))}
          </nav>
        </motion.div>
      </div>
    </section>
  );
}
