import type { MetadataRoute } from 'next';
import { getAllToursPaginated, getAllTours_details } from '@/lib/tours-repository';
import { getPathname, routing } from '@/i18n/routing';
import { SITE_URL } from '@/lib/seo';
import { hasKannadaTranslation } from '@/lib/tour-seo';
import type { Tour } from '@/types/tour';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { tours: paginatedTours } = await getAllToursPaginated();
  const rawTours =
    paginatedTours.length > 0 ? paginatedTours : await getAllTours_details();

  const activeToursBySlug = new Map<string, Tour>();
  for (const tour of rawTours) {
    if (!tour || tour.active === false) continue;
    const slug = typeof tour.slug === 'string' ? tour.slug.trim() : '';
    if (!slug || activeToursBySlug.has(slug)) continue;
    activeToursBySlug.set(slug, tour);
  }

  const entries: MetadataRoute.Sitemap = [];

  const staticPaths = [
    '/',
    '/destinations',
    '/gallery',
    '/contact',
    '/about',
    '/privacy-policy',
    '/cancellation-policy',
    '/group-tour-terms',
  ] as const;

  const buildLanguages = (href: Parameters<typeof getPathname>[0]['href']) => ({
    en: `${SITE_URL}${getPathname({ locale: 'en', href })}`,
    kn: `${SITE_URL}${getPathname({ locale: 'kn', href })}`,
    'x-default': `${SITE_URL}${getPathname({ locale: 'en', href })}`,
  });

  for (const locale of routing.locales) {
    for (const href of staticPaths) {
      entries.push({
        url: `${SITE_URL}${getPathname({ locale, href })}`,
        alternates: {
          languages: buildLanguages(href),
        },
      });
    }
  }

  for (const [slug, tour] of activeToursBySlug) {
    const href = { pathname: '/tour/[slug]', params: { slug } } as const;
    const enUrl = `${SITE_URL}${getPathname({ locale: 'en', href })}`;
    const knUrl = `${SITE_URL}${getPathname({ locale: 'kn', href })}`;
    const hasKn = hasKannadaTranslation(tour);
    const languages = hasKn
      ? { en: enUrl, kn: knUrl, 'x-default': enUrl }
      : { en: enUrl, 'x-default': enUrl };

    entries.push({
      url: enUrl,
      alternates: { languages },
    });

    if (hasKn) {
      entries.push({
        url: knUrl,
        alternates: { languages },
      });
    }
  }

  return entries;
}
