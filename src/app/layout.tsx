import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Hind } from "next/font/google";
import "./globals.css";
import Nav from "@/components/site/Nav";
import Footer from "@/components/site/Footer";
import QuickDock from "@/components/site/QuickDock";
import LeadPopup from "@/components/site/LeadPopup";
import { SearchProvider } from "@/components/site/SearchPalette";
import { SHOP } from "@/lib/data";

// Local business details for Google (search, Maps and local ads).
const localBusiness = {
  "@context": "https://schema.org",
  "@type": "AutoPartsStore",
  name: SHOP.name,
  url: "https://www.rajasthanbatteryhouse.in",
  telephone: "+917627050987",
  image: "https://www.rajasthanbatteryhouse.in/logo.png",
  foundingDate: String(SHOP.since),
  address: { "@type": "PostalAddress", streetAddress: SHOP.street, addressLocality: "Jaipur", addressRegion: "Rajasthan", postalCode: SHOP.pin, addressCountry: "IN" },
  hasMap: SHOP.maps,
};

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const hind = Hind({ variable: "--font-hind", weight: ["400", "500", "600"], subsets: ["latin", "devanagari"] });

export const metadata: Metadata = {
  title: { default: "Rajasthan Battery House · Jaipur, since 2003", template: "%s · Rajasthan Battery House" },
  description:
    "Authorised dealer in Jaipur for Amaron, Exide, Bosch, Luminous and Microtek. Car, bike and inverter batteries, inverters and lithium, with doorstep fitting and old battery exchange.",
  icons: { icon: "/logo.png" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f3f4f7" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geist.variable} ${mono.variable} ${hind.variable}`}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness) }} />
        <SearchProvider>
          <Nav />
          {children}
          <Footer />
          <QuickDock />
          <LeadPopup />
        </SearchProvider>
      </body>
    </html>
  );
}
