"use client";
import Link from "next/link";
import { BatteryCharging, Home, MessageCircle, Phone, Search } from "lucide-react";
// Magic UI · Dock (macOS-style magnification)
import { Dock, DockIcon } from "@/components/ui/magicui/dock";
import { SHOP, waLink } from "@/lib/data";
import { useSearch } from "./SearchPalette";

const hit = "absolute inset-0 grid place-items-center rounded-full";

export default function QuickDock() {
  const { open } = useSearch();
  const base = "relative text-ink/75 transition-colors hover:bg-white hover:text-ink";
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center">
      <Dock iconSize={44} iconMagnification={60} iconDistance={120} className="glass pointer-events-auto mt-0 h-[62px] gap-1.5 rounded-full px-2">
        <DockIcon className={base}><Link href="/" aria-label="Home" className={hit}><Home className="size-5" /></Link></DockIcon>
        <DockIcon className={base}><Link href="/batteries/" aria-label="All batteries" className={hit}><BatteryCharging className="size-5" /></Link></DockIcon>
        <DockIcon className={base}><button type="button" onClick={open} aria-label="Search" className={hit}><Search className="size-5" /></button></DockIcon>
        <div className="mx-1 h-7 w-px bg-ink/10" aria-hidden />
        <DockIcon className="relative bg-[#1fa855] text-white shadow-[0_8px_20px_-8px_#1fa855]"><a href={waLink("Namaste, I need a battery.")} target="_blank" rel="noopener" aria-label="WhatsApp" className={hit}><MessageCircle className="size-5" /></a></DockIcon>
        <DockIcon className="relative bg-red text-white shadow-[0_8px_20px_-8px_#e2231a]"><a href={SHOP.tel} aria-label={`Call ${SHOP.phone}`} className={hit}><Phone className="size-5" /></a></DockIcon>
      </Dock>
    </div>
  );
}
