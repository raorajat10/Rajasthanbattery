import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Hind } from "next/font/google";
import "./globals.css";
import Nav from "@/components/site/Nav";
import Footer from "@/components/site/Footer";
import QuickDock from "@/components/site/QuickDock";
import { SearchProvider } from "@/components/site/SearchPalette";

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
        <SearchProvider>
          <Nav />
          {children}
          <Footer />
          <QuickDock />
        </SearchProvider>
      </body>
    </html>
  );
}
