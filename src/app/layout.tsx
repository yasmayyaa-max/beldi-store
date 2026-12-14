import type { Metadata } from "next";
import "./globals.css";

import {
  LangProvider,
  CartProvider,
  RevealObserver,
} from "@/components/Providers";

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getSettings } from "@/lib/catalog";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://beldi-store.ma";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default:
      "Beldi Store — الحبوب البلدية المغربية | Livraison gratuite partout au Maroc",
    template: "%s | Beldi Store",
  },

  description:
    "متجر الحبوب البلدية المغربية: القمح البلدي، الشعير، الذرة، الفارينة، خلطات الحبوب، السلو البلدي، البروتين الطبيعي وباقات Packs. أسعار نهائية، هدايا مجانية، وتوصيل مجاني لجميع أنحاء المغرب. Céréales beldi marocaines.",

  keywords: [
    "الحبوب البلدية",
    "قمح بلدي",
    "شعير بلدي",
    "ذرة بلدية",
    "فارينة",
    "السلو البلدي",
    "باقات حبوب",
    "Beldi Store",
    "céréales marocaines",
    "blé dur marocain",
    "orge marocain",
    "livraison gratuite Maroc",
  ],

  openGraph: {
    type: "website",
    locale: "ar_MA",
    alternateLocale: ["fr_MA", "en_US"],
    siteName: "Beldi Store",
    title: "Beldi Store — الحبوب البلدية المغربية",
    description:
      "قمح، شعير، ذرة، فارينة، خلطات وباقات بلدية — أسعار نهائية، هدايا مجانية، وتوصيل مجاني لكل المغرب.",
    images: [
      {
        url: "/images/scene-field.jpg",
        width: 1536,
        height: 1024,
        alt: "Beldi Store",
      },
    ],
  },

  robots: {
    index: true,
    follow: true,
  },

  alternates: {
    canonical: "/",
    languages: {
      ar: "/",
      fr: "/?lang=fr",
      en: "/?lang=en",
    },
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSettings();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: "Beldi Store",
    description:
      "متجر الحبوب البلدية المغربية — القمح، الشعير، الذرة، الفارينة، الخلطات والباقات. Livraison gratuite partout au Maroc.",
    image: `${SITE_URL}/images/scene-field.jpg`,
    url: SITE_URL,
    telephone: settings.phone || undefined,
    email: settings.email || undefined,

    address: settings.address
      ? {
          "@type": "PostalAddress",
          streetAddress: settings.address,
          addressCountry: "MA",
        }
      : undefined,

    areaServed: "MA",
    priceRange: "95 - 420 MAD",
    paymentAccepted: "Cash on delivery",
    availableLanguage: ["ar", "fr", "en"],
  };

  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />

        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=Tajawal:wght@300;400;500;700;800&family=Fraunces:ital,opsz,wght@0,9..144,300..900;1,9..144,300..900&display=swap"
        />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd),
          }}
        />
      </head>

      <body
        className="paper min-h-screen antialiased"
        suppressHydrationWarning
      >
        <LangProvider>
          <CartProvider>
            <RevealObserver />

            <Header settings={settings} />

            <main>{children}</main>

            <Footer settings={settings} />
          </CartProvider>
        </LangProvider>
      </body>
    </html>
  );
}
