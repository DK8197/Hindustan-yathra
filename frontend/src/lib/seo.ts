import type { Metadata } from 'next';
import { getPathname, type AppLocale } from '@/i18n/routing';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/['"]/g, '').trim() ||
  'https://www.hindustanyatra.com'
).replace(/\/+$/, '');

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const DEFAULT_OG_IMAGE_PATH = '/textures/hindustan-yatra-image.png';
export const DEFAULT_OG_IMAGE_URL = `${SITE_URL}${DEFAULT_OG_IMAGE_PATH}`;

export const SOCIAL_SAME_AS = [
  'https://www.facebook.com/hindustanyatrahbl',
  'https://www.youtube.com/@hindustanyatrahubli9865',
  'https://www.instagram.com/hindustanyatrahbl/',
] as const;

export const BUSINESS_CONTACT = {
  name: 'Hindustan Yatra',
  slogan: 'Travel with New Experience',
  email: 'info@hindustanyatra.com',
  phones: ['+919060085635', '+917676768086', '+918364850735'],
  streetAddress: '#123, 3rd Floor, Satellite Complex, Koppikar Road',
  city: 'Hubballi',
  region: 'Karnataka',
  country: 'IN',
  geo: {
    latitude: 15.3496893,
    longitude: 75.1426416,
  },
} as const;

export type StaticRouteHref =
  | '/'
  | '/destinations'
  | '/gallery'
  | '/contact'
  | '/about'
  | '/privacy-policy'
  | '/cancellation-policy'
  | '/group-tour-terms';

type PathnameInput = Parameters<typeof getPathname>[0]['href'];

export function getCanonicalUrl(locale: AppLocale, href: PathnameInput): string {
  return `${SITE_URL}${getPathname({ locale, href })}`;
}

export function buildAlternates(
  locale: AppLocale,
  href: PathnameInput,
): NonNullable<Metadata['alternates']> {
  return {
    canonical: getCanonicalUrl(locale, href),
    languages: {
      en: getCanonicalUrl('en', href),
      kn: getCanonicalUrl('kn', href),
      'x-default': getCanonicalUrl('en', href),
    },
  };
}

export function buildPageMetadata({
  locale,
  href,
  title,
  description,
  absoluteTitle = false,
}: {
  locale: AppLocale;
  href: PathnameInput;
  title: string;
  description: string;
  absoluteTitle?: boolean;
}): Metadata {
  const url = getCanonicalUrl(locale, href);
  const fullOgTitle = absoluteTitle ? title : `${title} | Hindustan Yatra`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: buildAlternates(locale, href),
    openGraph: {
      title: fullOgTitle,
      description,
      url,
      siteName: 'Hindustan Yatra',
      locale: locale === 'kn' ? 'kn_IN' : 'en_IN',
      type: 'website',
      images: [
        {
          url: DEFAULT_OG_IMAGE_URL,
          width: 1200,
          height: 630,
          alt: 'Hindustan Yatra — Travel with New Experience',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullOgTitle,
      description,
      images: [DEFAULT_OG_IMAGE_URL],
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; url: string }>,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
