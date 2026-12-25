import type { MetadataRoute } from 'next';
import { getAllTourSlugs } from '@/lib/tours-repository';
import { getPathname, routing } from '@/i18n/routing';
import { SITE_URL } from '@/lib/seo';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rawSlugs = await getAllTourSlugs();
  const slugs = Array.from(new Set(rawSlugs.filter((s) => typeof s === 'string' && s.trim().length > 0)));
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

    for (const slug of slugs) {
      const href = { pathname: '/tour/[slug]', params: { slug } } as const;
      entries.push({
        url: `${SITE_URL}${getPathname({ locale, href })}`,
        alternates: {
          languages: buildLanguages(href),
        },
      });
    }
  }

  return entries;
}
