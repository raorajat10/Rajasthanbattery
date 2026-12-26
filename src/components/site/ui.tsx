"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, MessageCircle, Phone } from "lucide-react";
import Image from "next/image";
import { categoryPhoto, type Photo } from "@/lib/media";
import ParallaxPhoto from "./ParallaxPhoto";
// Aceternity UI · 3D Card Effect
import { CardBody, CardContainer, CardItem } from "@/components/ui/aceternity/3d-card";
// Magic UI · Shimmer Button, Border Beam
import { ShimmerButton } from "@/components/ui/magicui/shimmer-button";
import { BorderBeam } from "@/components/ui/magicui/border-beam";
import { SHOP, categories, waLink, type Product } from "@/lib/data";
import { trackHref } from "@/lib/track";

export function Eyebrow({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p className={`inline-flex items-center gap-2 text-[13px] font-medium ${light ? "text-white/60" : "text-mute"}`}>
      <span className="flex gap-0.5" aria-hidden>
        <i className="size-1.5 rounded-full bg-red" /><i className="size-1.5 rounded-full bg-sun" /><i className="size-1.5 rounded-full bg-blue" />
      </span>
      {children}
    </p>
  );
}

export function SectionHead({ eyebrow, title, text, light }: { eyebrow: string; title: string; text?: string; light?: boolean }) {
  return (
    <div className="mb-14 grid gap-6 md:grid-cols-[1.2fr_1fr] md:items-end">
      <div className="grid gap-4">
        <Eyebrow light={light}>{eyebrow}</Eyebrow>
        <h2 className={`font-display text-[clamp(32px,4.2vw,56px)] leading-[1.02] font-semibold text-balance ${light ? "text-white" : "text-ink"}`}>{title}</h2>
      </div>
      {text && <p className={`max-w-[46ch] text-[17px] leading-relaxed ${light ? "text-white/60" : "text-mute"}`}>{text}</p>}
    </div>
  );
}

export function PageHero({ eyebrow, title, text, photo, compact = false, children }: { eyebrow: string; title: string; text: string; photo?: Photo; compact?: boolean; children?: React.ReactNode }) {
  return (
    <section className={`field relative overflow-hidden pb-16 ${compact ? "pt-28 sm:pt-36" : "pt-40"}`}>
      <div className="dot-grid pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative mx-auto grid max-w-[1180px] gap-6 px-6">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className={`font-display font-semibold text-balance ${compact ? "max-w-[24ch] text-[clamp(32px,5vw,64px)] leading-[1.04]" : "max-w-[18ch] text-[clamp(40px,6vw,84px)] leading-[.98]"}`}>{title}</h1>
        <p className="max-w-[54ch] text-lg leading-relaxed text-mute">{text}</p>
        {children}
      </div>
      {photo && (
        <div className="relative mx-auto mt-14 max-w-[1240px] px-3 sm:px-6">
          <ParallaxPhoto photo={photo} priority className="h-[280px] rounded-[36px] sm:h-[440px]">
            <div className="absolute inset-0 bg-gradient-to-t from-[rgba(6,10,22,.35)] to-transparent" />
          </ParallaxPhoto>
        </div>
      )}
    </section>
  );
}

/** Aceternity 3D card: the photo lifts toward the viewer on hover. */
export function ProductCard({ p, beam = false }: { p: Product; beam?: boolean }) {
  const cat = categories.find((c) => c.key === p.category)!;
  const photo = categoryPhoto[p.category];
  return (
    <CardContainer containerClassName="py-0 block" className="block w-full">
      <CardBody className="glass relative h-auto w-full overflow-hidden rounded-[28px] p-2">
        {beam && <BorderBeam size={120} duration={9} colorFrom="#f7b500" colorTo="#e2231a" borderWidth={1.5} />}
        <Link href={`/batteries/${p.slug}/`} className="group block">
          <div className="relative aspect-[5/4] overflow-hidden rounded-[22px] bg-navy">
            {p.image ? (
            <CardItem translateZ={70} className="absolute inset-0 size-full bg-gradient-to-b from-white to-field">
              <Image src={p.image} alt={`${p.brand} ${p.model}`} fill sizes="(min-width:1024px) 380px, (min-width:640px) 50vw, 100vw" className="object-contain px-8 pt-14 pb-6 mix-blend-multiply transition-transform duration-700 ease-out group-hover:scale-[1.05]" />
            </CardItem>
            ) : (
            <CardItem translateZ={40} className="absolute inset-0 size-full">
              <Image src={photo.sm} alt={photo.alt} fill sizes="(min-width:1024px) 380px, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" style={{ objectPosition: photo.pos }} />
              <div className="absolute inset-0 bg-gradient-to-t from-[rgba(6,10,22,.7)] via-[rgba(6,10,22,.05)] to-transparent" />
            </CardItem>
            )}
            <CardItem translateZ={60} className="absolute top-4 left-4 rounded-full bg-white/90 px-2.5 py-1 text-[12px] font-medium text-mute shadow-sm backdrop-blur">
              {cat.name}
            </CardItem>
            <CardItem translateZ={60} className="absolute top-4 right-4 grid size-8 place-items-center rounded-full bg-white/90 shadow-sm">
              <ArrowUpRight className="size-4 text-ink/60 transition group-hover:text-ink" />
            </CardItem>
            {!p.image && <CardItem translateZ={80} className="absolute bottom-4 left-4 grid gap-0.5 text-white">
              <span className="text-[12px] font-medium tracking-wide text-white/70 uppercase">{p.brand}</span>
              <span className="font-display text-[26px] leading-none font-semibold">{p.capacity.split("·")[0].trim()}</span>
            </CardItem>}
          </div>
          <CardItem translateZ={30} className="w-full px-4 pt-4 pb-4">
            <p className="text-[13px] font-medium text-red">{p.brand}</p>
            <h3 className="font-display mt-0.5 text-[20px] font-semibold tracking-tight">{p.model}</h3>
            <div className="mt-3 flex items-center justify-between text-[13px]">
              <span className="text-mute">{p.capacity}</span>
              <span className="rounded-full bg-ink/[.05] px-2.5 py-1 font-medium text-ink/70"><span className="sr-only">Warranty: </span>{p.warranty}</span>
            </div>
            <p className="mt-3 text-[15px] font-semibold">Call for today&apos;s price</p>
          </CardItem>
        </Link>
      </CardBody>
    </CardContainer>
  );
}

/** Magic UI Shimmer Button as the single primary action. */
export function PrimaryButton({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  const router = useRouter();
  const external = href.startsWith("http") || href.startsWith("tel:");
  return (
    <ShimmerButton
      onClick={() => {
        trackHref(href);
        if (external) window.open(href, href.startsWith("tel:") ? "_self" : "_blank", "noopener");
        else router.push(href);
      }}
      background="#0b0d12"
      shimmerColor="#f7b500"
      shimmerDuration="2.6s"
      className={`h-12 gap-2 px-6 text-[15px] font-medium ${className}`}
    >
      {children}
    </ShimmerButton>
  );
}

export function GhostButton({ href, children, dark = false }: { href: string; children: React.ReactNode; dark?: boolean }) {
  const ext = href.startsWith("http");
  return (
    <a
      href={href}
      {...(ext ? { target: "_blank", rel: "noopener" } : {})}
      className={`inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-medium transition ${
        dark ? "glass-dark text-white hover:bg-white/15" : "glass text-ink hover:bg-white"
      }`}
    >
      {children}
    </a>
  );
}

export function CtaBand({ title = "Tell us your car or inverter. We'll send today's best price.", msg = "Namaste, please share today's price with exchange." }: { title?: string; msg?: string }) {
  return (
    <section className="px-6 pt-10 pb-28">
      <div className="relative mx-auto max-w-[1180px] overflow-hidden rounded-[36px] bg-ink px-8 py-16 text-white md:px-16">
        <div aria-hidden className="absolute -top-32 right-0 size-96 rounded-full bg-blue/50 blur-[120px]" />
        <div aria-hidden className="absolute -bottom-40 left-1/3 size-80 rounded-full bg-red/30 blur-[120px]" />
        <BorderBeam size={200} duration={12} colorFrom="#f7b500" colorTo="#1f4fa8" />
        <div className="relative grid gap-10 md:grid-cols-[1.4fr_1fr] md:items-center">
          <h2 className="font-display text-[clamp(28px,3.4vw,44px)] leading-[1.05] font-semibold text-balance">{title}</h2>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <a href={waLink(msg)} target="_blank" rel="noopener" className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[15px] font-medium text-ink transition hover:bg-white/90">
              <MessageCircle className="size-4" aria-hidden /> WhatsApp
            </a>
            <GhostButton href={SHOP.tel} dark><Phone className="size-4" aria-hidden /> {SHOP.phone}</GhostButton>
          </div>
        </div>
      </div>
    </section>
  );
}
