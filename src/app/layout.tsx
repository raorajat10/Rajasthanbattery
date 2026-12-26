import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Hind } from "next/font/google";
import "./globals.css";
import Nav from "@/components/site/Nav";
import Footer from "@/components/site/Footer";
import QuickDock from "@/components/site/QuickDock";
import GoogleAds from "@/components/site/GoogleAds";
import LeadPopup from "@/components/site/LeadPopup";
import { SearchProvider } from "@/components/site/SearchPalette";
import { SHOP } from "@/lib/data";
import { JsonLd, OG_IMAGE, SITE, businessLd } from "@/lib/seo";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const hind = Hind({ variable: "--font-hind", weight: ["400", "500", "600"], subsets: ["latin", "devanagari"] });

const DESCRIPTION =
  "Authorised battery dealer on Tonk Road, Sitapura, Jaipur for Amaron, Exide, Bosch, Luminous and Microtek. Car, bike, inverter and lithium batteries and inverters, with doorstep fitting and old battery exchange.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Rajasthan Battery House · Battery shop in Jaipur since 2003", template: "%s · Rajasthan Battery House" },
  description: DESCRIPTION,
  applicationName: SHOP.name,
  keywords: [
    "battery shop Jaipur", "car battery Jaipur", "inverter battery Jaipur", "bike battery Jaipur", "Amaron dealer Jaipur",
    "Exide dealer Jaipur", "Luminous inverter Jaipur", "Microtek inverter Jaipur", "Bosch car battery Jaipur", "battery Sitapura",
    "battery Tonk Road Jaipur", "lithium inverter battery Jaipur", "old battery exchange Jaipur", "बैटरी शॉप जयपुर",
  ],
  alternates: { canonical: "/" },
  icons: { icon: "/logo.png", apple: "/logo.png" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: SHOP.name,
    url: "/",
    title: "Rajasthan Battery House · Battery shop in Jaipur since 2003",
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: { card: "summary_large_image", title: "Rajasthan Battery House · Jaipur", description: DESCRIPTION, images: [OG_IMAGE.url] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  category: "shopping",
  other: {
    "geo.region": "IN-RJ",
    "geo.placename": "Sitapura, Jaipur",
    "format-detection": "telephone=yes",
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f3f4f7" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN">
      <body className={`${geist.variable} ${mono.variable} ${hind.variable}`}>
        <GoogleAds />
        <JsonLd data={businessLd} />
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
