import Link from "next/link";
import Image from "next/image";
import { SHOP, categories, categoryHref } from "@/lib/data";

export default function Footer() {
  return (
    <footer className="bg-field px-3 pb-28 sm:px-6">
      <div className="glass mx-auto max-w-[1240px] rounded-[36px] px-8 py-12 sm:px-12">
        <div className="grid gap-12 md:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
          <div>
            <Image src="/logo.png" alt="Rajasthan Battery House" width={1268} height={662} className="h-14 w-auto rounded-xl" />
            <p className="mt-5 max-w-[36ch] text-[15px] leading-relaxed text-mute">
              Authorised dealer for Amaron, Exide, Bosch, Luminous and Microtek in {SHOP.city}. New, genuine batteries only.
            </p>
          </div>
          <nav aria-label="Shop">
            <p className="mb-4 text-[13px] font-medium text-ink">Shop</p>
            <ul className="grid gap-2.5 text-[14px] text-mute">
              {categories.map((c) => <li key={c.key}><Link className="hover:text-ink" href={categoryHref(c.key)}>{c.name}</Link></li>)}
            </ul>
          </nav>
          <nav aria-label="Company">
            <p className="mb-4 text-[13px] font-medium text-ink">Company</p>
            <ul className="grid gap-2.5 text-[14px] text-mute">
              <li><Link className="hover:text-ink" href="/brands/">Brands</Link></li>
              <li><Link className="hover:text-ink" href="/services/">Services</Link></li>
              <li><Link className="hover:text-ink" href="/about/">About</Link></li>
              <li><Link className="hover:text-ink" href="/contact/">Contact</Link></li>
              <li><a className="hover:text-ink" href={SHOP.sister.url} target="_blank" rel="noopener">{SHOP.sister.name} solar ↗</a></li>
            </ul>
          </nav>
          <div>
            <p className="mb-4 text-[13px] font-medium text-ink">Visit or call</p>
            <a href={SHOP.tel} className="font-display text-[22px] font-semibold hover:text-blue">{SHOP.phone}</a>
            <a href={SHOP.maps} target="_blank" rel="noopener" className="mt-2 block text-[14px] text-mute hover:text-blue">{SHOP.address} · Directions ↗</a>
            <p className="mt-1 text-[14px] text-mute">Open {SHOP.hours}</p>
          </div>
        </div>
        <div className="mt-12 flex flex-wrap justify-between gap-3 border-t pt-6 text-[12px] text-mute">
          <span>© {new Date().getFullYear()} Rajasthan Battery House</span>
          <span>Brand names belong to their owners. *Warranty per the brand&apos;s warranty card.</span>
        </div>
      </div>
    </footer>
  );
}
