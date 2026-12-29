import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { InfiniteGallery } from '@/components/gallery/InfiniteGallery';
import { getAllGalleryImages } from '@/lib/r2-gallery';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  getCanonicalUrl,
  ORGANIZATION_ID,
  WEBSITE_ID,
} from '@/lib/seo';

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
  const t = await getTranslations({ locale, namespace: 'sections' });

  return buildPageMetadata({
    locale,
    href: '/gallery',
    title: t('gallery_meta_title'),
    description: t('gallery_meta_description'),
  });
}

export default async function GalleryPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'sections' });

  let images: string[] = [];
  let loadFailed = false;

  try {
    images = await getAllGalleryImages();
  } catch {
    loadFailed = true;
  }

  const pageUrl = getCanonicalUrl(locale, '/gallery');
  const homeUrl = getCanonicalUrl(locale, '/');

  const gallerySchema = {
    '@context': 'https://schema.org',
    '@type': 'ImageGallery',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: t('gallery_meta_title'),
    description: t('gallery_meta_description'),
    inLanguage: locale === 'kn' ? 'kn-IN' : 'en-IN',
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORGANIZATION_ID },
  };

  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: t('home_breadcrumb'), url: homeUrl },
    { name: t('gallery'), url: pageUrl },
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:px-12 md:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(gallerySchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <div className="mb-10 text-center">
        <h1 className="mb-3 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-700 bg-clip-text font-display text-4xl font-bold tracking-tight text-transparent md:text-5xl lg:text-6xl">
          {t('gallery')}
        </h1>

        <p className="mx-auto max-w-2xl text-sm leading-7 text-himalaya-700 md:text-base">
          Relive beautiful moments, rediscover cherished memories, and explore
          the unforgettable journeys that make every adventure special.
        </p>

        <div className="mx-auto mt-5 flex items-center justify-center gap-2">
          <span className="h-px w-10 bg-orange-300" />
          <span className="h-2 w-2 rounded-full bg-orange-500" />
          <span className="h-px w-10 bg-orange-300" />
        </div>
      </div>

      <InfiniteGallery images={images} />
      {images.length === 0 && (
        <p role="status" className="rounded-xl border border-slate-200 bg-white p-6 text-center text-slate-700">
          {loadFailed ? t('gallery_unavailable') : t('gallery_empty')}
        </p>
      )}
    </div>
  );
}
