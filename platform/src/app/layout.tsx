import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Analytics } from "@/components/consent/analytics";
import { CookieBanner } from "@/components/consent/cookie-banner";
import { appUrl } from "@/lib/app-url";

const siteUrl = `${appUrl()}/`;
const description = "{sharm} — каталог компаний, музыкантов, 3D-художников и творческих специалистов. Профили, проекты, обсуждения и избранное.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "{sharm} — компании, авторы, работы", template: "%s — {sharm}" },
  description,
  applicationName: "{sharm}",
  alternates: { canonical: siteUrl },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: "{sharm}",
    title: "{sharm} — компании, авторы, работы",
    description,
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "{sharm} — компании, авторы, работы",
    description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#f3f0e8",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${siteUrl}#website`,
  url: siteUrl,
  name: "{sharm}",
  description,
  inLanguage: "ru",
  potentialAction: {
    "@type": "SearchAction",
    target: `${siteUrl}catalog?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <a className="skip-link" href="#main-content">Перейти к содержимому</a>
        <SiteHeader />
        <main id="main-content">{children}</main>
        <SiteFooter />
        <CookieBanner />
        <Analytics />
      </body>
    </html>
  );
}
