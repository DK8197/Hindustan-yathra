'use client';

import { memo } from 'react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Heart, Clock } from 'lucide-react';
import { Link } from '@/i18n/routing';
import type { Tour } from '@/types/tour';
import type { AppLocale } from '@/i18n/routing';
import { useAppStore } from '@/store/useAppStore';
import { normalizeImageUrl } from '@/lib/image-cdn';
import {
  buildTourImageAlt,
  getTourLinkLocale,
  getTourSummary,
  getTourTitle,
  TOUR_CARD_IMAGE_SIZES,
} from '@/lib/tour-seo';

interface TourCardProps {
  tour: Tour;
  index?: number;
  priority?: boolean;
  eager?: boolean;
}

function TourCardBase({ tour, priority = false, eager = false }: TourCardProps) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('tour');
  const tCategories = useTranslations('categories');
  const hasPrice = typeof tour.priceFrom === 'number' && Number.isFinite(tour.priceFrom) && tour.priceFrom > 0;
  const saved = useAppStore((s) => s.savedTourSlugs.includes(tour.slug));
  const toggleSaved = useAppStore((s) => s.toggleSavedTour);

  const title = getTourTitle(tour, locale);
  const summary = getTourSummary(tour, locale);
  const linkLocale = getTourLinkLocale(tour, locale);
  const heroImageUrl = normalizeImageUrl(tour.heroImage);

  return (
    <article
      className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-black/8 bg-white shadow-xs transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:hover:border-[#8C3B2B]/30 [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none"
      data-ui
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-slate-100">
          {heroImageUrl && (
            <Image
              src={heroImageUrl}
              alt={buildTourImageAlt(tour, locale)}
              fill
              priority={priority}
              decoding={priority ? 'sync' : 'async'}
              loading={priority || eager ? 'eager' : 'lazy'}
              sizes={TOUR_CARD_IMAGE_SIZES}
              className="h-full w-full object-cover object-center transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
            />
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="truncate font-semibold uppercase tracking-wider text-[#8C3B2B]">
              {tCategories.has(tour.category)
                ? tCategories(tour.category)
                : tour.category}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 font-medium tabular-nums text-slate-500">
              <Clock size={12} aria-hidden="true" className="shrink-0" />
              {t('duration_compact', { days: tour.durationDays, nights: tour.durationNights })}
            </span>
          </div>
          <h3
            id={`tour-${tour.slug}-heading`}
            className={`mt-2 line-clamp-2 break-words py-0.5 font-display text-base font-semibold text-[#1E293B] transition-colors duration-150 ease-out group-hover:text-[#8C3B2B] sm:text-lg ${
              locale === 'kn'
                ? 'min-h-[3.75rem] leading-[1.65]'
                : 'min-h-[3.25rem] leading-snug'
            }`}
          >
            <Link
              href={{ pathname: '/tour/[slug]', params: { slug: tour.slug } }}
              locale={linkLocale}
              hrefLang={linkLocale}
              className="rounded after:absolute after:inset-0 after:z-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
            >
              {title}
            </Link>
          </h3>
          {summary && (
            <p
              className={`mt-2 line-clamp-2 py-0.5 text-sm text-neutral-600 sm:line-clamp-3 ${
                locale === 'kn' ? 'leading-[1.7]' : 'leading-relaxed'
              }`}
            >
              {summary}
            </p>
          )}

          <div className="mt-auto flex items-center justify-between gap-3 border-t border-black/5 pt-3.5">
            <div className="min-w-0 tabular-nums">
              {hasPrice ? (
                <>
                  <div className="text-[11px] text-neutral-500">{t('starting_from')}</div>
                  <div className="break-words text-sm font-bold text-[#1E293B] sm:text-base">
                    ₹{tour.priceFrom!.toLocaleString('en-IN')} <span className="text-xs font-normal text-neutral-500">{t('per_person')}</span>
                  </div>
                </>
              ) : (
                <div className="text-xs font-semibold text-neutral-600">{t('contact_for_price')}</div>
              )}
            </div>
            <span
              aria-hidden="true"
              className="inline-flex min-h-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF3F7] px-3.5 py-2 text-xs font-semibold leading-normal text-[#1E293B] transition-colors duration-150 group-hover:bg-[#8C3B2B] group-hover:text-white"
            >
              {t('view_details')}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          toggleSaved(tour.slug);
        }}
        aria-label={`Save ${title}`}
        aria-pressed={saved}
        className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm ring-1 ring-slate-900/10 backdrop-blur-md transition-[transform,background-color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-95 sm:h-10 sm:w-10 [@media(hover:hover)_and_(pointer:fine)]:hover:scale-105 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] motion-reduce:transform-none motion-reduce:transition-none"
      >
        <Heart
          size={15}
          aria-hidden="true"
          className={`transition-colors duration-150 ease-out sm:h-4 sm:w-4 ${saved ? 'fill-[#8C3B2B] text-[#8C3B2B]' : 'text-slate-700'}`}
        />
      </button>
    </article>
  );
}

export const TourCard = memo(TourCardBase, (prev, next) => {
  return (
    prev.tour.slug === next.tour.slug &&
    prev.tour.priceFrom === next.tour.priceFrom &&
    prev.tour.heroImage === next.tour.heroImage &&
    prev.index === next.index &&
    prev.priority === next.priority &&
    prev.eager === next.eager
  );
});
