import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CartProvider } from "@/context/CartContext";
import { Toaster } from "sonner";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://llau-di.pe";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf6f0" },
    { media: "(prefers-color-scheme: dark)", color: "#2a201a" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Llau Dì — Postres Artesanales en Vaso",
    template: "%s | Llau Dì",
  },
  description:
    "Descubre nuestra exclusiva colección de postres en vaso: cremas, natillas, copas heladas y creaciones artesanales. Delivery en Lima, Perú.",
  applicationName: "Llau Dì",
  keywords: [
    "postres en vaso",
    "postres artesanales",
    "cremas",
    "natillas",
    "copas heladas",
    "tiramisú",
    "Llau Dì",
    "Lima",
    "Perú",
  ],
  authors: [{ name: "Llau Dì" }],
  creator: "Llau Dì",
  publisher: "Llau Dì",
  alternates: {
    canonical: "/",
    languages: {
      "es-PE": "/",
    },
  },
  openGraph: {
    type: "website",
    locale: "es_PE",
    url: SITE_URL,
    siteName: "Llau Dì",
    title: "Llau Dì — Postres Artesanales en Vaso",
    description:
      "Postres artesanales en vaso: capas de crema, natillas y copas heladas con los mejores ingredientes.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Llau Dì — Postres artesanales en vaso",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Llau Dì — Postres Artesanales en Vaso",
    description: "Postres artesanales en vaso hechos con los mejores ingredientes.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  category: "food",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-dvh flex flex-col bg-background font-sans text-foreground"
      >
        <CartProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <Toaster position="top-right" richColors />
        </CartProvider>
      </body>
    </html>
  );
}
