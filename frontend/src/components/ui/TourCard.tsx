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
} from '@/lib/tour-seo';

interface TourCardProps {
  tour: Tour;
  index?: number;
  priority?: boolean;
}

function TourCardBase({ tour, priority = false }: TourCardProps) {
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
      className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-sky-200/90 bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-1 [@media(hover:hover)_and_(pointer:fine)]:hover:border-sky-400 [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[0_14px_30px_-14px_rgba(2,132,199,0.22)] motion-reduce:transform-none motion-reduce:transition-none"
      data-ui
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-sky-100 bg-slate-100">
          {heroImageUrl && (
            <Image
              src={heroImageUrl}
              alt={buildTourImageAlt(tour, locale)}
              fill
              priority={priority}
              loading={priority ? undefined : 'lazy'}
              sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
              className="object-cover transition-transform duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
            />
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col px-1 pt-3.5 pb-1">
          <p className="text-xs font-semibold text-sky-700">
            {tCategories.has(tour.category)
              ? tCategories(tour.category)
              : tour.category}
          </p>
          <h3 id={`tour-${tour.slug}-heading`} className="mt-1.5 line-clamp-2 break-words font-display text-lg font-semibold leading-snug text-slate-900 transition-colors duration-150 ease-out group-hover:text-himalaya-900">
            <Link
              href={{ pathname: '/tour/[slug]', params: { slug: tour.slug } }}
              locale={linkLocale}
              hrefLang={linkLocale}
              className="rounded after:absolute after:inset-0 after:z-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              {title}
            </Link>
          </h3>
          {summary && (
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">{summary}</p>
          )}

          <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-4">
            <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium tabular-nums text-slate-500">
              <Clock size={14} aria-hidden="true" /> {t('duration_compact', { days: tour.durationDays, nights: tour.durationNights })}
            </span>
            <div className="min-w-0 text-right tabular-nums">
              {hasPrice ? (
                <>
                  <div className="text-[11px] text-slate-400">{t('starting_from')}</div>
                  <div className="break-words text-base font-bold text-sky-950">
                    ₹{tour.priceFrom!.toLocaleString('en-IN')} <span className="text-xs font-normal text-slate-500">{t('per_person')}</span>
                  </div>
                </>
              ) : (
                <div className="text-sm font-semibold text-sky-800">{t('contact_for_price')}</div>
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
        className="absolute right-6 top-6 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-sky-100/90 bg-white/90 shadow-sm backdrop-blur-sm transition-[transform,background-color,border-color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-95 [@media(hover:hover)_and_(pointer:fine)]:hover:scale-105 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 motion-reduce:transform-none motion-reduce:transition-none"
      >
        <Heart
          size={16}
          aria-hidden="true"
          className={`transition-colors duration-150 ease-out ${saved ? 'fill-sky-600 text-sky-600' : 'text-slate-700'}`}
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
    prev.priority === next.priority
  );
});
