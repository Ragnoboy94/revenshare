import type { Metadata } from "next";
import { Manrope, Unbounded } from "next/font/google";
import { JsonLd } from "@/components/JsonLd";
import { YandexMetrika } from "@/components/YandexMetrika";
import { IP } from "@/lib/ip";
import { SEO } from "@/lib/seo";
import "./globals.css";

const unbounded = Unbounded({
  subsets: ["latin", "cyrillic"],
  variable: "--font-unbounded",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(IP.siteUrl),
  title: {
    default: SEO.title,
    template: `%s · ${IP.brand}`,
  },
  description: SEO.description,
  keywords: [...SEO.keywords],
  robots: {
    index: true,
    follow: true,
  },
  // SVG for browsers; ico/png ≥48 only for Google SERP / legacy (SVG там не берёт).
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon.png", type: "image/png", sizes: "48x48" },
      { url: "/icon-48.png", type: "image/png", sizes: "48x48" },
    ],
    apple: [{ url: "/apple-icon", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: SEO.title,
    description: SEO.ogDescription,
    locale: "ru_RU",
    type: "website",
    siteName: IP.brand,
  },
  twitter: {
    card: "summary_large_image",
    title: SEO.title,
    description: SEO.ogDescription,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className={`${unbounded.variable} ${manrope.variable}`}>
      <body>
        <YandexMetrika />
        <JsonLd />
        <a className="skip-link" href="#main">
          К содержанию
        </a>
        {children}
      </body>
    </html>
  );
}
