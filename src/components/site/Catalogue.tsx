"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { Search, X } from "lucide-react";
import { brands, categories, products, type Brand, type CategoryKey } from "@/lib/data";
import { ProductCard } from "./ui";
import { useSearch } from "./SearchPalette";

export default function Catalogue() {
  const params = useSearchParams();
  const router = useRouter();
  const { open } = useSearch();
  const cat = (params.get("cat") as CategoryKey | null) ?? null;
  const [brand, setBrand] = useState<Brand | null>((params.get("brand") as Brand) ?? null);
  const [q, setQ] = useState(params.get("q") ?? "");
  useEffect(() => { setBrand((params.get("brand") as Brand) ?? null); setQ(params.get("q") ?? ""); }, [params]);

  const setCat = (k: CategoryKey | null) => router.replace(k ? `/batteries/?cat=${k}` : "/batteries/", { scroll: false });

  const list = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return products.filter((p) => {
      const hay = `${p.brand} ${p.model} ${p.fits} ${p.capacity} ${p.tech} ${p.category}`.toLowerCase();
      return (!cat || p.category === cat) && (!brand || p.brand === brand) && words.every((w) => hay.includes(w));
    });
  }, [cat, brand, q]);

  const tabs: { key: CategoryKey | null; name: string }[] = [{ key: null, name: "All" }, ...categories.map((c) => ({ key: c.key, name: c.name }))];

  return (
    <section className="mx-auto max-w-[1180px] px-6 pb-24">
      {/* toolbar: segmented control (sliding thumb) + search field (Origin UI pattern) + brand toggles */}
      <div className="glass sticky top-24 z-30 mb-10 grid gap-3 rounded-[28px] p-2.5">
        <div className="relative flex gap-1 overflow-x-auto [scrollbar-width:none]">
          {tabs.map((t) => (
            <button key={t.name} onClick={() => setCat(t.key)} aria-pressed={cat === t.key}
              className={`relative h-10 shrink-0 rounded-full px-4 text-[14px] font-medium transition-colors ${cat === t.key ? "text-white" : "text-ink/60 hover:text-ink"}`}>
              {cat === t.key && <motion.span layoutId="cat-thumb" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", bounce: 0.18, duration: 0.5 }} />}
              <span className="relative">{t.name}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-[220px] flex-1">
            <span className="sr-only">Filter by car, model or capacity</span>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-mute" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter: Swift, 150 Ah, Activa…"
              className="peer h-10 w-full rounded-full border border-line bg-white/80 pr-20 pl-10 text-[14px] outline-none transition focus:border-blue/40 focus:bg-white focus:ring-4 focus:ring-blue/10" />
            {q ? (
              <button onClick={() => setQ("")} aria-label="Clear filter" className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-mute hover:bg-ink/5"><X className="size-4" /></button>
            ) : (
              <button onClick={open} className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md border bg-white px-1.5 py-0.5 text-[11px] text-mute">⌘K</button>
            )}
          </label>
          <div className="flex flex-wrap gap-1">
            {brands.map((b) => (
              <button key={b.name} onClick={() => setBrand(brand === b.name ? null : b.name)} aria-pressed={brand === b.name}
                className={`inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-[13px] font-medium transition ${brand === b.name ? "border-ink bg-ink text-white" : "border-line bg-white/60 text-ink/70 hover:bg-white"}`}>
                <span className="size-1.5 rounded-full" style={{ background: b.color }} aria-hidden />{b.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="mb-6 text-[14px] text-mute" aria-live="polite">
        {list.length} {list.length === 1 ? "model" : "models"}{cat ? ` · ${categories.find((c) => c.key === cat)?.name}` : ""}{brand ? ` · ${brand}` : ""}{q ? ` · “${q}”` : ""}
      </p>

      {list.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
      ) : (
        <div className="glass rounded-[28px] p-14 text-center">
          <p className="font-display text-2xl font-semibold">Not listed? We probably have it.</p>
          <p className="mt-2 text-mute">The shop stocks more than this page shows. WhatsApp your vehicle or inverter details.</p>
        </div>
      )}
    </section>
  );
}
