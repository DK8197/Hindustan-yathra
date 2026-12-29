import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { routing } from '@/i18n/routing';
import { QueryProvider } from '@/lib/query-provider';
import { DEFAULT_OG_IMAGE_PATH, SITE_URL } from '@/lib/seo';

import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { FloatingContact } from '@/components/floatintContact/FloatintContact';
import { ContactPrompt } from '@/components/ui/ContactPrompt';
import { CookieConsentGate } from '@/components/ui/CookieConsentGate';
import { FloatingDestinations } from '@/components/floatingDestinations/floatintDestinations';

export const dynamic = 'force-static';
export const revalidate = false;
export const preferredRegion = 'bom1';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({
    locale,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({
    locale,
    namespace: 'brand',
  });

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${t('name')} | ${t('tagline')}`,
      template: `%s | ${t('name')}`,
    },
    description: t('tagline'),
    openGraph: {
      siteName: t('name'),
      title: t('name'),
      description: t('tagline'),
      locale: locale === 'kn' ? 'kn_IN' : 'en_IN',
      type: 'website',
      images: [
        {
          url: DEFAULT_OG_IMAGE_PATH,
          width: 1200,
          height: 630,
          alt: `${t('name')} — ${t('tagline')}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      images: [DEFAULT_OG_IMAGE_PATH],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound();
  }

  setRequestLocale(locale);

  const tAccessibility = await getTranslations({
    locale,
    namespace: 'accessibility',
  });

  const messages = (await import(`@/messages/${locale}.json`)).default;

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <QueryProvider>
        <div
          lang={locale}
          className={
            locale === 'kn'
              ? 'font-kannada min-h-screen flex flex-col'
              : 'font-sans min-h-screen flex flex-col'
          }
        >
          <a
            href="#main-content"
            className="sr-only z-[100] rounded-md bg-white px-4 py-3 text-himalaya-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:ring-2 focus:ring-saffron-600"
          >
            {tAccessibility('skip_to_content')}
          </a>

          <Navbar />

          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 pt-16 outline-none md:pt-20"
          >
            {children}
          </main>

          <Footer />

          {/* Bottom Left: Destinations Floating Action */}
          <FloatingDestinations />

          {/* Bottom Right: WhatsApp / Call Floating Action */}
          <FloatingContact />
          <ContactPrompt />
          <CookieConsentGate />
        </div>
      </QueryProvider>
    </NextIntlClientProvider>
  );
}