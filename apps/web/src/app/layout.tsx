import type { Metadata } from "next";
import { Space_Grotesk, Instrument_Serif } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import { TopNav } from "@/components/layout/top-nav";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Footer } from "@/components/layout/footer";

const displayFont = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display"
});

const bodyFont = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400"]
});

export const metadata: Metadata = {
  title: "ChainShop Nexus",
  description: "Trustless commerce with escrow, verified reviews, and immutable order integrity."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body>
        <Providers>
          <TopNav />
          <MobileNav />
          {children}
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
