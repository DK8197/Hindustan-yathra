import type { AppLocale } from '@/i18n/routing';
import type { Tour, UpcomingTour } from '@/types/tour';

export const TOUR_CARD_IMAGE_SIZES = '(max-width: 1023px) 50vw, 25vw';

export function normalizeBrandSpelling(value: string): string {
  return value.replace(/\bHindustan\s+Yathra\b/gi, 'Hindustan Yatra');
}

const ORIGIN_HUBS = new Set([
  'bengaluru',
  'bangalore',
  'hubli',
  'hubballi',
]);

type TitleCarrier = Pick<Tour, 'slug' | 'title'> | Pick<UpcomingTour, 'slug' | 'title'>;
type SummaryCarrier = Pick<Tour, 'summary'> | Pick<UpcomingTour, 'summary'>;

export function hasKannadaTranslation(
  tour: Pick<Tour, 'title'> | Pick<UpcomingTour, 'title'>,
): boolean {
  return Boolean(tour.title?.kn?.trim());
}

export function getTourTitle(tour: TitleCarrier, locale: AppLocale): string {
  const raw =
    locale === 'kn'
      ? tour.title?.kn?.trim() || tour.title?.en?.trim() || tour.slug
      : tour.title?.en?.trim() || tour.title?.kn?.trim() || tour.slug;
  return normalizeBrandSpelling(raw);
}

export function getTourSummary(tour: SummaryCarrier, locale: AppLocale): string {
  const raw =
    locale === 'kn'
      ? tour.summary?.kn?.trim() || tour.summary?.en?.trim() || ''
      : tour.summary?.en?.trim() || tour.summary?.kn?.trim() || '';
  return normalizeBrandSpelling(raw);
}

export function getTourLinkLocale(
  tour: Pick<Tour, 'title'> | Pick<UpcomingTour, 'title'>,
  locale: AppLocale,
): AppLocale {
  if (locale === 'kn' && !hasKannadaTranslation(tour)) {
    return 'en';
  }
  return locale;
}

export function getDisplayDestinations(
  destinations: string[] | undefined,
  title: string,
): string[] {
  if (!Array.isArray(destinations) || destinations.length === 0) return [];

  const lowerTitle = title.toLowerCase();
  const nonHubDestinations = destinations
    .map((d) => d.trim())
    .filter((d) => d.length > 0 && !ORIGIN_HUBS.has(d.toLowerCase()));

  const source =
    nonHubDestinations.length > 0
      ? nonHubDestinations
      : destinations.map((d) => d.trim()).filter(Boolean);

  return source.filter((d) => !lowerTitle.includes(d.toLowerCase()));
}

export function buildTourImageAlt(
  tour:
    | Pick<Tour, 'slug' | 'title' | 'destinations'>
    | Pick<UpcomingTour, 'slug' | 'title'>,
  locale: AppLocale,
): string {
  const title = getTourTitle(tour, locale);
  const rawDestinations =
    'destinations' in tour ? tour.destinations : undefined;
  const highlights = getDisplayDestinations(rawDestinations, title)
    .slice(0, 2)
    .join(', ');

  if (locale === 'kn') {
    return highlights
      ? `${title} – ${highlights} ಪ್ರವಾಸ ಪ್ಯಾಕೇಜ್`
      : `${title} – ಹಿಂದೂಸ್ತಾನ್ ಯಾತ್ರಾ ಪ್ರವಾಸ ಪ್ಯಾಕೇಜ್`;
  }

  return highlights
    ? `${title} covering ${highlights}`
    : `${title} tour package`;
}
