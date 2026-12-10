"use client";
import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import type { Photo } from "@/lib/media";

/** HD photo in a rounded frame; the photo drifts and zooms against the scroll (camera parallax). */
export default function ParallaxPhoto({ photo, className = "", priority = false, sizes = "100vw", children }: { photo: Photo; className?: string; priority?: boolean; sizes?: string; children?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-9%", "9%"]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], reduce ? [1, 1, 1] : [1.22, 1.12, 1.22]);
  return (
    <div ref={ref} className={`relative overflow-hidden bg-navy ${className}`}>
      <motion.div style={{ y, scale }} className="absolute inset-0 will-change-transform">
        <Image src={photo.src} alt={photo.alt} fill priority={priority} sizes={sizes} className="object-cover" style={{ objectPosition: photo.pos }} />
      </motion.div>
      {children}
    </div>
  );
}
