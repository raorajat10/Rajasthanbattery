"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BatteryCharging, Building2, FileText, MessageCircle, Phone, Tag } from "lucide-react";
// shadcn/ui · Command (cmdk) inside Dialog
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator, CommandShortcut } from "@/components/ui/shadcn/command";
import { SHOP, brands, categories, categoryHref, products, waLink } from "@/lib/data";
import { trackHref } from "@/lib/track";

const Ctx = createContext<{ open: () => void }>({ open: () => {} });
export const useSearch = () => useContext(Ctx);

export function SearchProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !(e.target as HTMLElement)?.closest("input,textarea"))) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const go = useCallback((href: string) => {
    setOpen(false);
    trackHref(href);
    if (href.startsWith("http") || href.startsWith("tel:")) window.open(href, href.startsWith("tel:") ? "_self" : "_blank");
    else router.push(href);
  }, [router]);

  return (
    <Ctx.Provider value={{ open: () => setOpen(true) }}>
      {children}
      <CommandDialog
        open={isOpen}
        onOpenChange={setOpen}
        title="Search batteries and brands"
        description="Search by brand, model, vehicle or capacity"
        showCloseButton={false}
        className="glass top-[18%] translate-y-0 rounded-3xl border-white/70 sm:max-w-[640px]"
      >
        <CommandInput placeholder="Search Exide, Swift, 150 Ah, Activa, inverter…" />
        <CommandList className="max-h-[min(60vh,460px)]">
          <CommandEmpty>
            <p className="font-medium">No exact match.</p>
            <button onClick={() => go(waLink("Namaste, I'm looking for a battery that isn't on your website."))} className="mt-2 text-sm text-blue underline-offset-4 hover:underline">
              Ask on WhatsApp, we likely have it →
            </button>
          </CommandEmpty>

          <CommandGroup heading="Brands">
            {brands.map((b) => (
              <CommandItem key={b.name} value={`brand ${b.name} ${b.line}`} onSelect={() => go(`/batteries/?brand=${b.name}`)}>
                <span className="size-2.5 rounded-full" style={{ background: b.color }} aria-hidden />
                <span className="font-medium">{b.name}</span>
                <span className="truncate text-mute">{b.line}</span>
                <CommandShortcut>Brand</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Models">
            {products.map((p) => (
              <CommandItem key={p.slug} value={`${p.brand} ${p.model} ${p.capacity} ${p.fits} ${p.tech}`} onSelect={() => go(`/batteries/${p.slug}/`)}>
                <BatteryCharging className="text-mute" />
                <span className="font-medium">{p.brand} {p.model}</span>
                <span className="truncate text-mute">{p.capacity}</span>
                <ArrowRight className="ml-auto opacity-40" />
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Categories">
            {categories.map((c) => (
              <CommandItem key={c.key} value={`category ${c.name} ${c.hindi}`} onSelect={() => go(categoryHref(c.key))}>
                <Tag className="text-mute" /> {c.name} <span className="text-mute" lang="hi">{c.hindi}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Shop">
            <CommandItem value="call phone" onSelect={() => go(SHOP.tel)}><Phone className="text-mute" /> Call {SHOP.phone}</CommandItem>
            <CommandItem value="whatsapp chat" onSelect={() => go(waLink("Namaste, I need a battery."))}><MessageCircle className="text-mute" /> WhatsApp the shop</CommandItem>
            <CommandItem value="services fitting exchange warranty" onSelect={() => go("/services/")}><FileText className="text-mute" /> Services</CommandItem>
            <CommandItem value="about since 2003" onSelect={() => go("/about/")}><Building2 className="text-mute" /> About us</CommandItem>
          </CommandGroup>
        </CommandList>
        <div className="flex items-center justify-between border-t px-4 py-2.5 text-xs text-mute">
          <span><kbd className="rounded border bg-white px-1.5 py-0.5">↑↓</kbd> navigate · <kbd className="rounded border bg-white px-1.5 py-0.5">↵</kbd> open</span>
          <span><kbd className="rounded border bg-white px-1.5 py-0.5">esc</kbd> close</span>
        </div>
      </CommandDialog>
    </Ctx.Provider>
  );
}

/** Trigger button styled as a search field (Linear / Vercel docs pattern) */
export function SearchTrigger({ className = "", dark = false }: { className?: string; dark?: boolean }) {
  const { open } = useSearch();
  return (
    <button
      type="button"
      onClick={open}
      className={`group flex h-10 items-center gap-2.5 rounded-full border px-3.5 text-sm transition ${
        dark ? "border-white/15 bg-white/10 text-white/70 hover:bg-white/15" : "border-line bg-white/70 text-mute hover:bg-white hover:text-ink"
      } ${className}`}
    >
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      <span>Search brands, models…</span>
      <kbd className={`ml-3 rounded-md border px-1.5 py-0.5 text-[11px] ${dark ? "border-white/15" : "bg-white"}`}>⌘K</kbd>
    </button>
  );
}
