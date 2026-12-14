"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/shadcn/dialog";
import { SHOP, categories } from "@/lib/data";

/*
  Enquiry pop-up shown a few seconds into a visit. Static site, so submissions go through
  FormSubmit (formsubmit.co), which emails them to SHOP.leadEmail. The first submission ever
  triggers an activation mail to that inbox; leads arrive only after "Activate Form" is clicked.
*/
const KEY = "rbh-lead";
const DELAY_MS = 6000;
const SNOOZE_DAYS = 3;

export default function LeadPopup() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [f, setF] = useState({ name: "", phone: "", need: categories[0].name, area: "" });

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved === "sent" || (saved && Date.now() < Number(saved))) return;
    const t = setTimeout(() => setOpen(true), DELAY_MS);
    return () => clearTimeout(t);
  }, []);

  const close = (v: boolean) => {
    setOpen(v);
    if (!v && state !== "done") localStorage.setItem(KEY, String(Date.now() + SNOOZE_DAYS * 864e5));
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if ((new FormData(e.currentTarget).get("_honey") as string)?.length) return;
    setState("sending");
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${SHOP.leadEmail}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: `New website enquiry: ${f.name} (${f.need})`,
          _template: "table",
          _captcha: "false",
          Name: f.name,
          Phone: f.phone,
          Need: f.need,
          Area: f.area || "-",
          Page: window.location.href,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setState("done");
      localStorage.setItem(KEY, "sent");
    } catch {
      setState("error");
    }
  };

  const field = "mt-1.5 min-h-12 w-full rounded-2xl border border-line bg-white/80 px-4 py-2.5 text-base outline-none focus:border-blue focus:bg-white";

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="glass max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[28px] border-white/60 bg-white/85 p-7 sm:max-w-md">
        {state === "done" ? (
          <div className="grid justify-items-center gap-3 py-6 text-center">
            <CheckCircle2 className="size-12 text-[#1fa855]" aria-hidden />
            <DialogTitle className="font-display text-2xl font-semibold">Thank you, {f.name.split(" ")[0] || "ji"}!</DialogTitle>
            <DialogDescription className="text-mute">
              We will call you back shortly. For a quicker reply, call <a className="font-medium text-blue" href={SHOP.tel}>{SHOP.phone}</a>.
            </DialogDescription>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-4">
            <div className="grid gap-1.5 pr-6">
              <p className="flex gap-1" aria-hidden>
                <i className="size-1.5 rounded-full bg-red" /><i className="size-1.5 rounded-full bg-sun" /><i className="size-1.5 rounded-full bg-blue" />
              </p>
              <DialogTitle className="font-display text-2xl leading-tight font-semibold">Need a battery? Get today&apos;s best price</DialogTitle>
              <DialogDescription className="text-[15px] text-mute">Leave your number and we will call you back. <span lang="hi">हम आपको कॉल करेंगे।</span></DialogDescription>
            </div>
            <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <label className="text-[14px] font-medium">Your name
              <input required className={field} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" />
            </label>
            <label className="text-[14px] font-medium">Mobile number
              <input required type="tel" inputMode="numeric" pattern="(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}" title="10-digit mobile number" className={field}
                value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} autoComplete="tel" placeholder="98XXX XXXXX" />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-[14px] font-medium">What do you need?
                <select className={field} value={f.need} onChange={(e) => setF({ ...f, need: e.target.value })}>
                  {categories.map((c) => <option key={c.key}>{c.name}</option>)}
                </select>
              </label>
              <label className="text-[14px] font-medium">Area in Jaipur
                <input className={field} value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} placeholder="e.g. Mansarovar" />
              </label>
            </div>
            {state === "error" && (
              <p className="text-[14px] text-red">Could not send right now. Please call {SHOP.phone} or try again.</p>
            )}
            <button type="submit" disabled={state === "sending"}
              className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-ink px-6 text-[15px] font-medium text-white transition hover:bg-ink/85 disabled:opacity-60">
              <Send className="size-5" aria-hidden /> {state === "sending" ? "Sending…" : "Request a call back"}
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
