import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/site";
import { MotionFx } from "@/components/MotionFx";
import { Providers } from "@/components/Providers";
import { IMG } from "@/lib/images";

const serif = Cormorant_Garamond({ subsets: ["latin", "cyrillic"], weight: ["400", "500", "600", "700"], variable: "--font-serif", display: "swap" });
const sans = Manrope({ subsets: ["latin", "cyrillic"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} — купить квартиру, дом или участок в Бишкеке`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  keywords: ["недвижимость Бишкек", "купить квартиру Бишкек", "новостройки Бишкека", "частный дом Бишкек", "агентство недвижимости", "риелтор Бишкек"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: SITE.name,
    title: `${SITE.name} — недвижимость в Бишкеке`,
    description: SITE.description,
    images: [{ url: IMG.hero.replace("w=2400", "w=1200&h=630"), width: 1200, height: 630, alt: SITE.name }],
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
  icons: { icon: "/icon.svg", apple: "/brand/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#0B1020",
  width: "device-width",
  initialScale: 1,
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  name: SITE.name,
  description: SITE.description,
  url: SITE.url,
  telephone: SITE.phone,
  email: SITE.email,
  address: { "@type": "PostalAddress", streetAddress: SITE.streetAddress, addressLocality: "Бишкек", addressCountry: "KG" },
  hasMap: SITE.mapUrl,
  openingHours: ["Mo-Fr 09:30-18:00", "Sa 10:00-15:00"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <noscript>
          <style>{`[class*="opacity-0"],.words>span{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
          Перейти к содержимому
        </a>
        <MotionFx />
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
