"use client";
import { useState } from "react";
import { Send } from "lucide-react";
import { categories, waLink } from "@/lib/data";
import { trackWhatsApp } from "@/lib/track";

/* Static site: the form composes a WhatsApp message instead of posting to a server. */
export default function EnquiryForm() {
  const [f, setF] = useState({ name: "", need: categories[0].name, detail: "", area: "", exchange: true });
  const msg = `Namaste, I'm ${f.name || "a customer"}${f.area ? ` from ${f.area}` : ""}.\nNeed: ${f.need}${f.detail ? ` (${f.detail})` : ""}.\nOld battery exchange: ${f.exchange ? "Yes" : "No"}.\nPlease share price and availability.`;
  const field = "mt-2 min-h-13 w-full rounded-2xl border border-line bg-white/70 px-4 py-3 text-base outline-none focus:border-blue focus:bg-white";

  return (
    <form
      className="grid gap-5 glass rounded-[32px] p-8"
      onSubmit={(e) => { e.preventDefault(); trackWhatsApp(); window.open(waLink(msg), "_blank", "noopener"); }}
    >
      <h2 className="font-display text-3xl font-semibold">Get a quote on WhatsApp</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-[14px] font-medium">Your name
          <input className={field} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" />
        </label>
        <label className="text-[14px] font-medium">Area in Jaipur
          <input className={field} value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} placeholder="e.g. Mansarovar" />
        </label>
      </div>
      <label className="text-[14px] font-medium">What do you need?
        <select className={field} value={f.need} onChange={(e) => setF({ ...f, need: e.target.value })}>
          {categories.map((c) => <option key={c.key}>{c.name}</option>)}
        </select>
      </label>
      <label className="text-[14px] font-medium">Vehicle model or inverter details
        <input className={field} value={f.detail} onChange={(e) => setF({ ...f, detail: e.target.value })} placeholder="e.g. Swift petrol 2019 / 900 VA inverter" />
      </label>
      <label className="flex items-center gap-3 text-[14px] font-medium">
        <input type="checkbox" className="size-5 accent-[#1f4fa8]" checked={f.exchange} onChange={(e) => setF({ ...f, exchange: e.target.checked })} />
        I have an old battery to exchange
      </label>
      <button type="submit" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-ink px-6 text-[15px] font-medium text-white transition hover:bg-ink/85">
        <Send className="size-5" aria-hidden /> Send on WhatsApp
      </button>
    </form>
  );
}
