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
      className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-2 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] sm:p-2.5 [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-1 [@media(hover:hover)_and_(pointer:fine)]:hover:border-[#8C3B2B]/30 [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[0_14px_30px_-14px_rgba(30,41,59,0.16)] motion-reduce:transform-none motion-reduce:transition-none"
      data-ui
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl bg-slate-200/70 isolate after:pointer-events-none after:absolute after:inset-0 after:rounded-xl after:ring-1 after:ring-inset after:ring-slate-900/10 sm:h-44 lg:h-48">
          {heroImageUrl && (
            <Image
              src={heroImageUrl}
              alt={buildTourImageAlt(tour, locale)}
              fill
              priority={priority}
              decoding={priority ? 'sync' : 'async'}
              loading={priority || eager ? 'eager' : 'lazy'}
              sizes={TOUR_CARD_IMAGE_SIZES}
              className="h-full w-full object-cover object-center transition-transform duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
            />
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col px-1 pt-2.5 pb-1 sm:px-1.5 sm:pt-3.5 sm:pb-1.5">
          <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-[#8C3B2B] sm:text-[11px]">
            {tCategories.has(tour.category)
              ? tCategories(tour.category)
              : tour.category}
          </p>
          <h3 id={`tour-${tour.slug}-heading`} className="mt-1 line-clamp-2 break-words font-display text-sm font-semibold leading-snug text-[#1E293B] transition-colors duration-150 ease-out group-hover:text-[#8C3B2B] sm:mt-1.5 sm:text-base md:text-lg">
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
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 sm:mt-2 sm:text-sm">{summary}</p>
          )}

          <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-slate-100 pt-2.5 sm:gap-x-3 sm:gap-y-2 sm:pt-3">
            <span className="flex shrink-0 items-center gap-1 text-[11px] font-medium tabular-nums text-slate-500 sm:gap-1.5 sm:text-xs">
              <Clock size={13} aria-hidden="true" className="shrink-0 sm:h-3.5 sm:w-3.5" /> {t('duration_compact', { days: tour.durationDays, nights: tour.durationNights })}
            </span>
            <div className="min-w-0 text-right tabular-nums">
              {hasPrice ? (
                <>
                  <div className="text-[10px] text-slate-500 sm:text-[11px]">{t('starting_from')}</div>
                  <div className="break-words text-sm font-bold text-[#1E293B] sm:text-base">
                    ₹{tour.priceFrom!.toLocaleString('en-IN')} <span className="text-[11px] font-normal text-slate-500 sm:text-xs">{t('per_person')}</span>
                  </div>
                </>
              ) : (
                <div className="text-xs font-semibold text-[#8C3B2B] sm:text-sm">{t('contact_for_price')}</div>
              )}
            </div>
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
        className="absolute right-3.5 top-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm ring-1 ring-slate-900/10 backdrop-blur-md transition-[transform,background-color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-95 sm:right-5 sm:top-5 sm:h-10 sm:w-10 [@media(hover:hover)_and_(pointer:fine)]:hover:scale-105 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] motion-reduce:transform-none motion-reduce:transition-none"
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
