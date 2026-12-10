"use client";
import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { IMG, type Photo } from "@/lib/media";

/**
 * Kinetic scroll camera. A pinned stage where scrolling moves the camera:
 * it starts far back (small framed photo, satellite photos floating at different depths),
 * then dollies in until the photo fills the screen, while two lines of type slide in opposite directions.
 */
export default function ScrollZoom() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // camera distance: frame grows from a card to full-bleed, the photo inside counter-zooms
  const frameW = useTransform(p, [0, 0.6], reduce ? ["100%", "100%"] : ["46%", "100%"]);
  const frameH = useTransform(p, [0, 0.6], reduce ? ["100%", "100%"] : ["52%", "100%"]);
  const radius = useTransform(p, [0, 0.6], [reduce ? 0 : 40, 0]);
  const innerScale = useTransform(p, [0, 0.6, 1], reduce ? [1, 1, 1] : [1.45, 1.05, 1]);
  const shade = useTransform(p, [0.45, 0.75], [0, 0.55]);

  // kinetic type lines
  const lineA = useTransform(p, [0, 1], reduce ? ["0%", "0%"] : ["12%", "-38%"]);
  const lineB = useTransform(p, [0, 1], reduce ? ["0%", "0%"] : ["-40%", "10%"]);
  const typeOpacity = useTransform(p, [0, 0.15, 0.55, 0.7], [0, 1, 1, 0]);

  // closing statement
  const endOpacity = useTransform(p, [0.55, 0.7], [0, 1]);
  const endY = useTransform(p, [0.55, 0.7], [40, 0]);

  return (
    <section ref={ref} aria-label="When the grid goes dark" className="relative h-[320vh] bg-navy">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* depth layers: satellites fly past the camera at different speeds */}
        <Satellite p={p} photo={IMG.solarRoof} className="top-[10%] left-[4%] w-[min(17vw,30vh)]" from={0} to={-520} scaleTo={1.6} reduce={!!reduce} />
        <Satellite p={p} photo={IMG.carBattery} className="right-[4%] bottom-[8%] w-[min(16vw,28vh)]" from={60} to={-640} scaleTo={1.8} reduce={!!reduce} />
        <Satellite p={p} photo={IMG.homeBattery} className="top-[8%] right-[12%] w-[min(11vw,20vh)]" from={0} to={-360} scaleTo={1.4} reduce={!!reduce} />
        <Satellite p={p} photo={IMG.truckService} className="bottom-[6%] left-[14%] w-[min(12vw,22vh)]" from={80} to={-460} scaleTo={1.5} reduce={!!reduce} />

        {/* kinetic headline, behind the frame */}
        <motion.div aria-hidden style={{ opacity: typeOpacity }} className="pointer-events-none absolute inset-0 z-0 grid content-center gap-2 overflow-hidden whitespace-nowrap select-none">
          <motion.p style={{ x: lineA }} className="font-display text-[15vw] leading-[.85] font-semibold text-white/[.09]">Inverter · Car · Lithium · Solar ·</motion.p>
          <motion.p style={{ x: lineB }} className="font-display text-[15vw] leading-[.85] font-semibold text-transparent [-webkit-text-stroke:1px_rgba(247,181,0,.35)]">Power that stays on · Jaipur ·</motion.p>
        </motion.div>

        {/* the camera frame */}
        <div className="absolute inset-0 z-10 grid place-items-center">
          <motion.div style={{ width: frameW, height: frameH, borderRadius: radius }} className="relative overflow-hidden shadow-[0_60px_120px_-40px_rgba(0,0,0,.8)] will-change-[width,height]">
            <motion.div style={{ scale: innerScale }} className="absolute inset-0 will-change-transform">
              <Image src={IMG.jaipurNight.src} alt={IMG.jaipurNight.alt} fill sizes="100vw" className="object-cover" style={{ objectPosition: IMG.jaipurNight.pos }} />
            </motion.div>
            <motion.div style={{ opacity: shade }} className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,18,41,.2),rgba(8,18,41,.9))]" />

            <motion.div style={{ opacity: endOpacity, y: endY }} className="absolute inset-x-0 bottom-0 mx-auto grid max-w-[1180px] gap-5 px-6 pb-16 text-white sm:pb-24">
              <p className="inline-flex items-center gap-2 text-[13px] font-medium text-white/70">
                <span className="size-1.5 rounded-full bg-sun" aria-hidden /> Evening, Jaipur
              </p>
              <h2 className="font-display max-w-[16ch] text-[clamp(36px,6vw,84px)] leading-[.95] font-semibold text-balance">
                When the grid goes dark, your home doesn&apos;t.
              </h2>
              <p className="max-w-[48ch] text-[17px] leading-relaxed text-white/70">
                A correctly sized inverter and tubular battery keeps fans, lights, fridge and Wi-Fi running through the longest summer cut. Add rooftop solar and it charges itself.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Satellite({ p, photo, className, from, to, scaleTo, reduce }: { p: MotionValue<number>; photo: Photo; className: string; from: number; to: number; scaleTo: number; reduce: boolean }) {
  const y = useTransform(p, [0, 0.7], reduce ? [0, 0] : [from, to]);
  const scale = useTransform(p, [0, 0.7], reduce ? [1, 1] : [1, scaleTo]);
  const opacity = useTransform(p, [0, 0.05, 0.4, 0.52], [0.4, 1, 1, 0]);
  return (
    <motion.div style={{ y, scale, opacity }} className={`absolute z-20 aspect-[4/5] overflow-hidden rounded-3xl border border-white/15 shadow-[0_40px_80px_-30px_rgba(0,0,0,.8)] ${className}`}>
      <Image src={photo.sm} alt="" fill sizes="300px" className="object-cover" style={{ objectPosition: photo.pos }} />
    </motion.div>
  );
}
