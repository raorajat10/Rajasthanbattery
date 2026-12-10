"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowRight, Phone } from "lucide-react";
// Aceternity UI · Placeholders and Vanish Input
import { PlaceholdersAndVanishInput } from "@/components/ui/aceternity/placeholders-and-vanish-input";
import { GhostButton, PrimaryButton } from "@/components/site/ui";
import { SHOP } from "@/lib/data";
import { IMG, type Photo } from "@/lib/media";

const kinds: { label: string; photo: Photo; href: string; spec: [string, string][] }[] = [
  { label: "Inverter", photo: IMG.batteryTop, href: "/batteries/?cat=inverter-battery", spec: [["Capacity", "150–200 Ah"], ["Plate", "Tall tubular"], ["Backup", "4–8 h*"]] },
  { label: "Car", photo: IMG.carBattery, href: "/batteries/?cat=car", spec: [["Capacity", "35–74 Ah"], ["Type", "Sealed MF"], ["Fitting", "Same day"]] },
  { label: "Lithium", photo: IMG.homeBattery, href: "/batteries/?cat=lithium", spec: [["Rating", "1100 VA"], ["Chemistry", "Li-ion"], ["Upkeep", "Zero"]] },
];

const MLink = motion.create(Link);

const up = (d = 0) => ({ initial: { opacity: 0, y: 24, filter: "blur(8px)" }, animate: { opacity: 1, y: 0, filter: "blur(0px)" }, transition: { duration: 0.9, delay: d, ease: [0.22, 1, 0.36, 1] as const } });

export default function Hero() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const q = useRef("");
  const router = useRouter();
  const cur = kinds[i];
  const reduce = useReducedMotion();

  // scroll camera: as the page scrolls, the video dollies in and the content drifts up and away
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const camScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.25]);
  const camY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -140]);
  const stageY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -60]);
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  // pointer tilt on the photo stage (spatial depth)
  const mx = useMotionValue(0), my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 120, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), { stiffness: 120, damping: 18 });

  useEffect(() => {
    if (paused || reduce) return;
    const t = setTimeout(() => setI((n) => (n + 1) % kinds.length), 5500);
    return () => clearTimeout(t);
  }, [i, paused, reduce]);

  return (
    <section ref={ref} className="relative isolate min-h-[100svh] overflow-hidden bg-navy text-white">
      {/* motionsites background video, on a scroll-driven camera */}
      <motion.div style={{ scale: camScale, y: camY }} className="absolute inset-0 -z-20 will-change-transform">
        <video className="size-full object-cover" src="/hero.mp4" autoPlay muted loop playsInline preload="auto" aria-hidden />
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

        <motion.div {...up(0.2)} style={{ y: stageY }} className="relative [perspective:1400px]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => { setPaused(false); mx.set(0); my.set(0); }}
          onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set((e.clientX - r.left) / r.width - 0.5); my.set((e.clientY - r.top) / r.height - 0.5); }}
        >
          {/* HD photo stage */}
          <MLink href={cur.href} style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
            className="glass-dark relative block h-[400px] overflow-hidden rounded-[36px] p-2 sm:h-[520px]" aria-label={`View ${cur.label.toLowerCase()} batteries`}>
            <div className="relative size-full overflow-hidden rounded-[30px] bg-navy">
              <AnimatePresence initial={false}>
                <motion.div key={cur.label} className="absolute inset-0"
                  initial={{ opacity: 0, scale: 1.18, filter: "blur(12px)" }}
                  animate={{ opacity: 1, scale: 1.04, filter: "blur(0px)" }}
                  exit={{ opacity: 0, scale: 0.98, filter: "blur(8px)" }}
                  transition={{ opacity: { duration: 0.9 }, filter: { duration: 0.9 }, scale: { duration: 6.5, ease: "easeOut" } }}>
                  <Image src={cur.photo.src} alt={cur.photo.alt} fill priority={i === 0} sizes="(min-width:1024px) 560px, 100vw" className="object-cover" style={{ objectPosition: cur.photo.pos }} />
                </motion.div>
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-[rgba(6,10,22,.75)] via-transparent to-transparent" />
              {/* progress bars */}
              <div className="absolute top-4 inset-x-4 flex gap-1.5">
                {kinds.map((k, idx) => (
                  <span key={k.label} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25">
                    {idx === i && (paused || reduce
                      ? <span className="block h-full w-full bg-white" />
                      : <motion.span key={i} className="block h-full bg-white" initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 5.5, ease: "linear" }} />)}
                    {idx < i && <span className="block h-full w-full bg-white/80" />}
                  </span>
                ))}
              </div>
              <div className="absolute bottom-5 left-5" style={{ transform: "translateZ(40px)" }}>
                <p className="text-[12px] tracking-wide text-white/60 uppercase">Shop by need</p>
                <p className="font-display text-[30px] leading-tight font-semibold">{cur.label} batteries</p>
              </div>
            </div>
          </MLink>

          {/* floating spatial spec panel */}
          <AnimatePresence mode="wait">
            <motion.dl key={cur.label}
              initial={{ opacity: 0, x: 16, filter: "blur(6px)" }} animate={{ opacity: 1, x: 0, filter: "blur(0px)" }} exit={{ opacity: 0, x: -10, filter: "blur(6px)" }}
              transition={{ duration: 0.45 }}
              className="glass-dark absolute top-14 -right-4 hidden w-44 gap-3 rounded-3xl p-4 text-[13px] sm:grid">
              {cur.spec.map(([k, v]) => (
                <div key={k}><dt className="text-white/50">{k}</dt><dd className="font-medium text-white">{v}</dd></div>
              ))}
            </motion.dl>
          </AnimatePresence>

          {/* segmented control with sliding thumb */}
          <div role="radiogroup" aria-label="Battery type" className="glass-dark relative mx-auto mt-5 flex w-fit gap-1 rounded-full p-1">
            {kinds.map((o, idx) => (
              <button key={o.label} role="radio" aria-checked={i === idx} onClick={() => setI(idx)} className={`relative h-10 rounded-full px-5 text-[14px] font-medium transition-colors ${i === idx ? "text-ink" : "text-white/70 hover:text-white"}`}>
                {i === idx && <motion.span layoutId="kind-thumb" className="absolute inset-0 rounded-full bg-white" transition={{ type: "spring", bounce: 0.2, duration: 0.5 }} />}
                <span className="relative">{o.label}</span>
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
