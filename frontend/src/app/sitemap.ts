import type { MetadataRoute } from 'next';
import { getPackageSitemapEntries, type PackageSitemapEntry } from '@/lib/tours-repository';
import { getPathname, routing } from '@/i18n/routing';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-static';
export const revalidate = false;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const packageEntries = await getPackageSitemapEntries();
  const activeToursBySlug = new Map<string, PackageSitemapEntry>();
  for (const entry of packageEntries) {
    if (!entry || entry.active === false) continue;
    const slug = typeof entry.slug === 'string' ? entry.slug.trim() : '';
    if (!slug || activeToursBySlug.has(slug)) continue;
    activeToursBySlug.set(slug, entry);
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

  for (const [slug, entry] of activeToursBySlug) {
    const href = { pathname: '/tour/[slug]', params: { slug } } as const;
    const enUrl = `${SITE_URL}${getPathname({ locale: 'en', href })}`;
    const knUrl = `${SITE_URL}${getPathname({ locale: 'kn', href })}`;
    const hasKn = Boolean(entry.has_kn);
    const parsedDate =
      entry.updated_at && !Number.isNaN(Date.parse(entry.updated_at))
        ? new Date(entry.updated_at)
        : undefined;
    const languages = hasKn
      ? { en: enUrl, kn: knUrl, 'x-default': enUrl }
      : { en: enUrl, 'x-default': enUrl };

    entries.push({
      url: enUrl,
      ...(parsedDate ? { lastModified: parsedDate } : {}),
      alternates: { languages },
    });

    if (hasKn) {
      entries.push({
        url: knUrl,
        ...(parsedDate ? { lastModified: parsedDate } : {}),
        alternates: { languages },
      });
    }
  }

  return entries;
}
