import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { site } from "@/config/site";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { JsonLd } from "@/components/ui/JsonLd";
import { organizationJsonLd } from "@/lib/structured-data";

// Fuentes autoalojadas (Manrope e Instrument Serif, licencia SIL OFL): el build no depende de Google Fonts.
const sans = localFont({
  src: "./fonts/Manrope-Variable.woff2",
  weight: "200 800",
  variable: "--font-sans",
  display: "swap",
  fallback: ["system-ui", "Segoe UI", "Roboto", "sans-serif"],
});
const serif = localFont({
  src: [
    { path: "./fonts/InstrumentSerif-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/InstrumentSerif-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-serif",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "SEINSEG | Seguridad residencial y corporativa en Honduras",
    template: "%s | SEINSEG",
  },
  description: site.description,
  applicationName: "SEINSEG",
  keywords: [
    "seguridad privada Honduras",
    "guardias de seguridad Tegucigalpa",
    "seguridad residencial",
    "seguridad corporativa",
    "control de accesos",
    "barreras vehiculares",
    "cámaras de seguridad",
    "CCTV",
    "DVR",
    "NVR",
    "monitoreo",
    "SEINSEG HOME",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: site.locale,
    url: site.url,
    siteName: "SEINSEG",
    title: "SEINSEG | Más que seguridad. Tranquilidad.",
    description: site.description,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "SEINSEG — seguridad residencial y corporativa en Honduras" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "SEINSEG | Más que seguridad. Tranquilidad.",
    description: site.description,
    images: ["/og.jpg"],
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#03050d",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-HN" className={`${sans.variable} ${serif.variable}`}>
      <body className="font-sans">
        <JsonLd data={organizationJsonLd()} />
        <SmoothScroll />
        <Navbar />
        <main id="contenido">{children}</main>
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  );
}
