// SEO / AEO / GEO helpers: canonical URLs and schema.org JSON-LD shared by the pages.
import type { Metadata } from "next";
import { SHOP, brands, categories, faqs, type Product } from "./data";

export const SITE = "https://www.rajasthanbatteryhouse.in";
export const abs = (path = "/") => SITE + path;

export const OG_IMAGE = { url: "/img/car-battery.jpg", width: 2200, height: 1467, alt: "Car battery fitted at Rajasthan Battery House, Jaipur" };

/** Per-page metadata with canonical URL and Open Graph/Twitter cards. `path` keeps the trailing slash. */
export function pageMeta(path: string, title: string, description: string, image: { url: string; alt: string; width?: number; height?: number } = OG_IMAGE): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: `${title} · ${SHOP.name}`, description, url: path, images: [image] },
    twitter: { card: "summary_large_image", title: `${title} · ${SHOP.name}`, description, images: [image.url] },
  };
}

const ORG_ID = `${SITE}/#business`;

/** The shop as a local business. Opening hours match the Google Business Profile (see SHOP.hours). */
export const businessLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["AutoPartsStore", "ElectronicsStore"],
      "@id": ORG_ID,
      name: SHOP.name,
      alternateName: "राजस्थान बैटरी हाउस",
      description:
        "Authorised battery dealer in Jaipur for Amaron, Exide, Bosch, Luminous and Microtek: car, bike, inverter, lithium and truck batteries and inverters, with doorstep fitting and old battery exchange.",
      url: SITE + "/",
      logo: abs("/logo.png"),
      image: [abs(OG_IMAGE.url), abs("/logo.png")],
      telephone: "+917627050987",
      email: SHOP.leadEmail,
      foundingDate: String(SHOP.since),
      address: { "@type": "PostalAddress", streetAddress: SHOP.street, addressLocality: "Jaipur", addressRegion: "Rajasthan", postalCode: SHOP.pin, addressCountry: "IN" },
      hasMap: SHOP.maps,
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: "10:00",
        closes: "20:00",
      },
      areaServed: { "@type": "City", name: "Jaipur" },
      brand: brands.map((b) => ({ "@type": "Brand", name: b.name })),
      knowsAbout: categories.map((c) => c.name),
      contactPoint: { "@type": "ContactPoint", telephone: "+917627050987", contactType: "sales", areaServed: "IN", availableLanguage: ["en", "hi"] },
      sameAs: [SHOP.wa],
      parentOrganization: { "@type": "Organization", name: SHOP.sister.name, url: SHOP.sister.url },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE}/#website`,
      url: SITE + "/",
      name: SHOP.name,
      inLanguage: "en-IN",
      publisher: { "@id": ORG_ID },
    },
  ],
};

export const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

/** Product pages: breadcrumb only. A schema.org Product without a price is flagged as an error in
    Search Console, and the site shows no prices on purpose (the shop quotes on call). */
export function productLd(p: Product) {
  const url = abs(`/batteries/${p.slug}/`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: abs("/") },
          { "@type": "ListItem", position: 2, name: "Batteries", item: abs("/batteries/") },
          { "@type": "ListItem", position: 3, name: `${p.brand} ${p.model}`, item: url },
        ],
      },
    ],
  };
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
