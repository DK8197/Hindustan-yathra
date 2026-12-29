import type { Metadata } from 'next';
import { Suspense, type CSSProperties } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getCdnImageUrl } from '@/lib/image-cdn';
import { getAllToursPaginated } from '@/lib/tours-repository';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  getCanonicalUrl,
  ORGANIZATION_ID,
  WEBSITE_ID,
} from '@/lib/seo';
import DestinationsExplorer from '@/components/destinations/DestinationsExplorer';
import { CustomTourSection } from '@/components/destinations/CustomTourSection';

type Params = {
  locale: 'en' | 'kn';
};

export const dynamic = 'force-static';
export const revalidate = false;
export const preferredRegion = 'bom1';

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'destinations' });

  return buildPageMetadata({
    locale,
    href: '/destinations',
    title: t('title'),
    description: t('description'),
  });
}

export default async function DestinationsPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { tours, loadFailed } = await getAllToursPaginated();

  const [t, tSections] = await Promise.all([
    getTranslations({ locale, namespace: 'destinations' }),
    getTranslations({ locale, namespace: 'sections' }),
  ]);

  const pageUrl = getCanonicalUrl(locale, '/destinations');
  const homeUrl = getCanonicalUrl(locale, '/');

  const activeTours = tours.filter((tour) => tour.active !== false);

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: t('title'),
    description: t('description'),
    inLanguage: locale === 'kn' ? 'kn-IN' : 'en-IN',
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORGANIZATION_ID },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: activeTours.length,
      itemListElement: activeTours.map((tour, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: getCanonicalUrl(locale, {
          pathname: '/tour/[slug]',
          params: { slug: tour.slug },
        }),
        name: tour.title?.[locale] || tour.title?.en || tour.slug,
      })),
    },
  };

  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: tSections('home_breadcrumb'), url: homeUrl },
    { name: t('title'), url: pageUrl },
  ]);

  return (
    <div className="pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <section className="relative isolate overflow-hidden border-b border-sky-200/60 bg-sky-100">
        <div
          className="hero-bg absolute inset-0 opacity-40"
          style={{
            '--hero-bg-mobile': `url("${getCdnImageUrl('images-confidential/hero-mobile.webp')}")`,
            '--hero-bg-desktop': `url("${getCdnImageUrl('images-confidential/hero-desktop.webp')}")`,
          } as CSSProperties}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-sky-100/95 via-sky-100/70 to-sky-100/20"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-sky-50 via-transparent to-sky-200/40"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-5 pb-6 pt-4 sm:px-6 sm:pb-6 sm:pt-5 md:px-12 md:pb-8 md:pt-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-10">
            <div className="max-w-3xl">
              <h1 className="text-balance font-display text-4xl font-semibold leading-[1.04] tracking-[-0.035em] text-sky-950 sm:text-4xl md:text-5xl">
                {t('heading')}
                <span className="mt-1 block text-saffron-600">
                  {t('headingHighlight')}
                </span>
              </h1>

              <p className="mt-3 max-w-xl text-base leading-7 text-sky-900/80 sm:text-lg sm:leading-8 md:mt-3">
                {t('subheading')}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-x-7 gap-y-3 sm:gap-x-9">
              <div className="border-l border-sky-900/20 pl-5 first:border-l-0 first:pl-0">
                <div className="tabular-nums text-3xl font-semibold tracking-tight text-sky-950">
                  {activeTours.length}
                </div>
                <div className="mt-1 text-[11px] font-medium uppercase tracking-[0.16em] text-sky-900/70">
                  {t('stats.tours')}
                </div>
              </div>

              <div className="border-l border-sky-900/20 pl-5">
                <div className="tabular-nums text-3xl font-semibold tracking-tight text-sky-950">
                  {new Set(activeTours.flatMap((tour) => tour.destinations || [])).size}
                </div>
                <div className="mt-1 text-[11px] font-medium uppercase tracking-[0.16em] text-sky-900/70">
                  {t('stats.destinations')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Suspense fallback={null}>
          <DestinationsExplorer
            tours={activeTours}
            locale={locale}
            loadFailed={loadFailed}
            customSection={<CustomTourSection />}
          />
        </Suspense>
      </div>
    </div>
  );
}
