import type { Metadata } from 'next';
import { getLocale } from 'next-intl/server';
import {
  Cabin,
  Dancing_Script,
  Noto_Sans_Kannada,
  Plus_Jakarta_Sans,
  Playfair_Display,
} from 'next/font/google';

import './globals.css';
import { JsonLd } from '@/components/seo/JsonLd';
import { IMAGE_CDN_BASE_URL } from '@/lib/image-cdn';
import { buildOrganizationJsonLd, DEFAULT_OG_IMAGE_PATH, SITE_URL } from '@/lib/seo';

// Closest open-source matches to the brochure lettering: bold humanist sans + calligraphic script.
const brochureHead = Cabin({
  subsets: ['latin'],
  weight: ['600', '700'],
  display: 'swap',
  variable: '--font-brochure-head',
});

const brochureScript = Dancing_Script({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  display: 'swap',
  variable: '--font-brochure-script',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jakarta',
  preload: true,
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-playfair',
  preload: true,
});

const kannada = Noto_Sans_Kannada({
  subsets: ['kannada'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-kannada',
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default:
      "Hindustan Yatra | Travel Company in Hubballi | India & International Journeys",
    template:
      '%s | Hindustan Yatra',
  },

  description:
    "Hindustan Yatra is a trusted travel agency in Hubballi offering pilgrimage tours, customized holidays, family vacations, honeymoon packages, visa assistance, and international tour packages.",

  keywords: [
    "Travel Agency Hubballi",
    "Travel Agency Hubli",
    "Hindustan Yatra",
    "Pilgrimage Tours",
    "Chardham Yatra",
    "Kashi Tour",
    "Nepal Tour",
    "Bhutan Tour",
    "Sri Lanka Ramayana Tour",
    "Family Tour Packages",
    "International Tours",
  ],
  openGraph: {
    title: 'Hindustan Yatra',
    description:
      'Discover curated travel experiences across India and international destinations.',
    url: SITE_URL,
    siteName: 'Hindustan Yatra',
    type: 'website',
    images: [
      {
        url: DEFAULT_OG_IMAGE_PATH,
        width: 1200,
        height: 630,
        alt: "Hindustan Yatra — Travel with New Experience",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Hindustan Yatra",
    description:
      "Trusted Travel Agency in Hubballi for Domestic & International Tours.",
    images: [DEFAULT_OG_IMAGE_PATH],
  },

  authors: [
    {
      name: "Hindustan Yatra",
      url: SITE_URL,
    },
  ],
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/textures/favicon.ico",
    apple: "/textures/apple-touch-icon.png",
  },
  other: {
    'theme-color': '#0b1220',
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${jakarta.variable} ${playfair.variable} ${kannada.variable} ${brochureHead.variable} ${brochureScript.variable}`}
    >
      <head>
        <link rel="sitemap" type="application/xml" href="/sitemap.xml" />

        {/* Hero CDN warmup */}
        <link
          rel="preconnect"
          href={IMAGE_CDN_BASE_URL}
        />

        <link
          rel="dns-prefetch"
          href={`//${new URL(IMAGE_CDN_BASE_URL).host}`}
        />
      </head>

      <body
        suppressHydrationWarning
        className="
          font-sans
          antialiased
          bg-background
          text-foreground
        "
      >
        <JsonLd data={buildOrganizationJsonLd(locale === 'kn' ? 'kn' : 'en')} />
        {children}
      </body>
    </html>
  );
}