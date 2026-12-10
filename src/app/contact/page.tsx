import type { Metadata } from "next";
import { Clock3, MapPin, MessageCircle, Phone } from "lucide-react";
import EnquiryForm from "@/components/site/EnquiryForm";
import { PageHero } from "@/components/site/ui";
import { IMG } from "@/lib/media";
import { SHOP, waLink } from "@/lib/data";

export const metadata: Metadata = { title: "Contact", description: "Call or WhatsApp Rajasthan Battery House, Jaipur, for battery prices and doorstep fitting." };

export default function ContactPage() {
  return (
    <main className="field">
      <PageHero eyebrow="Contact" title="Talk to us. A real person picks up." text="Call during shop hours or WhatsApp any time. Send your vehicle model or a photo of your old battery for the fastest quote." photo={IMG.streetScooters} />
      <section className="mx-auto grid max-w-[1180px] gap-8 px-6 py-20 lg:grid-cols-[1fr_1.2fr]">
        <div className="grid content-start gap-4">
          <a href={SHOP.tel} className="flex items-center gap-5 glass rounded-[28px] p-6 transition hover:bg-white">
            <span className="grid size-12 place-items-center rounded-2xl bg-ink text-white"><Phone aria-hidden /></span>
            <span><span className="block text-mute">Call the shop</span><span className="font-display text-[22px] font-semibold">{SHOP.phone}</span></span>
          </a>
          <a href={waLink("Namaste, I need a battery.")} target="_blank" rel="noopener" className="flex items-center gap-5 glass rounded-[28px] p-6 transition hover:bg-white">
            <span className="grid size-12 place-items-center rounded-2xl bg-ink text-white"><MessageCircle aria-hidden /></span>
            <span><span className="block text-mute">WhatsApp</span><span className="font-display text-[22px] font-semibold">Chat with us</span></span>
          </a>
          <div className="flex items-center gap-5 glass rounded-[28px] p-6">
            <span className="grid size-12 place-items-center rounded-2xl bg-ink text-white"><MapPin aria-hidden /></span>
            <span><span className="block text-mute">Visit</span><span className="text-lg font-semibold">{SHOP.address}</span></span>
          </div>
          <div className="flex items-center gap-5 glass rounded-[28px] p-6">
            <span className="grid size-12 place-items-center rounded-2xl bg-ink text-white"><Clock3 aria-hidden /></span>
            <span><span className="block text-mute">Hours</span><span className="text-lg font-semibold">{SHOP.hours}</span></span>
          </div>
        </div>
        <EnquiryForm />
      </section>
    </main>
  );
}
