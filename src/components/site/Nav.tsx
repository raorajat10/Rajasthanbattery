"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { SearchTrigger } from "./SearchPalette";

const links = [
  { href: "/batteries/", label: "Batteries" },
  { href: "/brands/", label: "Brands" },
  { href: "/services/", label: "Services" },
  { href: "/about/", label: "About" },
  { href: "/contact/", label: "Contact" },
];

export default function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  useEffect(() => setOpen(false), [path]);
  const active = (href: string) => path.startsWith(href);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <nav aria-label="Main" className="glass mx-auto flex h-[64px] max-w-[1180px] items-center gap-3 rounded-full pr-2.5 pl-2">
        <Link href="/" aria-label="Rajasthan Battery House, home" className="flex h-12 shrink-0 items-center rounded-full bg-white px-3 shadow-[0_1px_2px_rgba(11,13,18,.06)]">
          <Image src="/logo.png" alt="Rajasthan Battery House, since 2003" width={1268} height={662} priority className="h-10 w-auto" />
        </Link>

        {/* sliding hover pill — Aceternity / Vercel-style tab highlight via motion layoutId */}
        <ul className="ml-2 hidden items-center lg:flex" onMouseLeave={() => setHover(null)}>
          {links.map((l) => (
            <li key={l.href} className="relative">
              {(hover ?? (links.find((x) => active(x.href))?.href)) === l.href && (
                <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-ink/[.06]" transition={{ type: "spring", bounce: 0.2, duration: 0.45 }} />
              )}
              <Link
                href={l.href}
                onMouseEnter={() => setHover(l.href)}
                aria-current={active(l.href) ? "page" : undefined}
                className={`relative block rounded-full px-4 py-2 text-[14px] font-medium transition-colors ${active(l.href) ? "text-ink" : "text-ink/60 hover:text-ink"}`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <SearchTrigger className="ml-auto hidden md:flex" />
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mnav"
          aria-label={open ? "Close menu" : "Open menu"}
          className="ml-auto grid size-11 place-items-center rounded-full text-ink hover:bg-ink/5 md:ml-0 lg:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      {open && (
        <motion.div id="mnav" initial={{ opacity: 0, y: -8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="glass mx-auto mt-2 max-w-[1180px] rounded-3xl p-2 lg:hidden">
          <ul className="grid">
            {[{ href: "/", label: "Home" }, ...links].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="block rounded-2xl px-4 py-3.5 text-lg font-medium hover:bg-white/80">{l.label}</Link>
              </li>
            ))}
          </ul>
        </motion.div>
      )}
    </header>
  );
}
