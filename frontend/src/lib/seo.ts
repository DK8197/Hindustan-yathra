import type { Metadata } from 'next';
import { getPathname, type AppLocale } from '@/i18n/routing';

const rawSiteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/['"]/g, '').trim() ||
  'https://www.hindustanyatra.com'
).replace(/\/+$/, '');

export const SITE_URL = rawSiteUrl.replace(/^http:\/\//i, 'https://');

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
  foundingDate: '2018',
  email: 'info@hindustanyatra.com',
  phones: ['+919060085635', '+917676768086', '+918364850735'],
  streetAddress: '#123, 3rd Floor, Satellite Complex, Koppikar Road',
  city: 'Hubballi',
  region: 'Karnataka',
  postalCode: '580020',
  country: 'IN',
  priceRange: '₹₹',
  rating: {
    ratingValue: 4.9,
    reviewCount: 140,
  },
  geo: {
    latitude: 15.3496893,
    longitude: 75.1426416,
  },
} as const;

export function buildOrganizationJsonLd(locale: AppLocale = 'en') {
  const description =
    locale === 'kn'
      ? '2018 ರಿಂದ ಹುಬ್ಬಳ್ಳಿಯ ಕೊಪ್ಪಿಕರ್ ರಸ್ತೆಯ ಸ್ಯಾಟಲೈಟ್ ಕಾಂಪ್ಲೆಕ್ಸ್‌ನಲ್ಲಿರುವ ISO ಪ್ರಮಾಣಿತ, ಕರ್ನಾಟಕ ಪ್ರವಾಸೋದ್ಯಮ ಮಾನ್ಯತೆ ಪಡೆದ ಹಾಗೂ ಅಧಿಕೃತ IRCTC ಪಾಲುದಾರ ಪ್ರವಾಸ ಸಂಸ್ಥೆ ಹಿಂದೂಸ್ತಾನ್ ಯಾತ್ರಾ.'
      : 'Hindustan Yatra is an ISO 9001:2015 certified, Karnataka Tourism recognized, and authorized IRCTC partner travel agency at Koppikar Road, Hubballi (580020), operating domestic pilgrimage tours, international group departures, customized holidays, and flight & rail ticketing since 2018.';

  return {
    '@context': 'https://schema.org',
    '@type': ['TravelAgency', 'LocalBusiness'],
    '@id': ORGANIZATION_ID,
    name: BUSINESS_CONTACT.name,
    alternateName: ['Hindustan Yatra Hubballi', 'Hindustan Yatra Hubli'],
    slogan: BUSINESS_CONTACT.slogan,
    foundingDate: BUSINESS_CONTACT.foundingDate,
    url: SITE_URL,
    logo: `${SITE_URL}/images/hindustan-yathra-logo.png`,
    image: DEFAULT_OG_IMAGE_URL,
    email: BUSINESS_CONTACT.email,
    telephone: BUSINESS_CONTACT.phones[0],
    priceRange: BUSINESS_CONTACT.priceRange,
    description,
    sameAs: [...SOCIAL_SAME_AS],
    address: {
      '@type': 'PostalAddress',
      streetAddress: BUSINESS_CONTACT.streetAddress,
      addressLocality: BUSINESS_CONTACT.city,
      addressRegion: BUSINESS_CONTACT.region,
      postalCode: BUSINESS_CONTACT.postalCode,
      addressCountry: BUSINESS_CONTACT.country,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: BUSINESS_CONTACT.geo.latitude,
      longitude: BUSINESS_CONTACT.geo.longitude,
    },
    areaServed: [
      { '@type': 'City', name: 'Hubballi' },
      { '@type': 'City', name: 'Dharwad' },
      { '@type': 'AdministrativeArea', name: 'Karnataka' },
      { '@type': 'Country', name: 'India' },
    ],
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: BUSINESS_CONTACT.rating.ratingValue,
      bestRating: 5,
      worstRating: 1,
      reviewCount: BUSINESS_CONTACT.rating.reviewCount,
    },
    hasCredential: [
      {
        '@type': 'EducationalOccupationalCredential',
        credentialCategory: 'Quality Management Certification',
        name: 'ISO 9001:2015 Certified Travel Agency',
      },
      {
        '@type': 'EducationalOccupationalCredential',
        credentialCategory: 'Government Recognition',
        name: 'Recognized by Department of Tourism, Government of Karnataka',
      },
      {
        '@type': 'EducationalOccupationalCredential',
        credentialCategory: 'Authorized Rail Ticketing Partner',
        name: 'Authorized IRCTC Partner (IRCTC-AGT-6119)',
      },
    ],
    knowsAbout: [
      'Domestic Pilgrimage Tours (Kashi, Chardham, Ayodhya)',
      'International Group Tours (Dubai, Vietnam, Sri Lanka, Thailand)',
      'Customized Holiday Packages from Hubli',
      'Flight & IRCTC Train Ticketing',
      'Corporate & Group Travel from Hubballi',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: BUSINESS_CONTACT.phones[0],
      email: BUSINESS_CONTACT.email,
      contactType: 'customer service',
      availableLanguage: ['English', 'Kannada'],
    },
  };
}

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
