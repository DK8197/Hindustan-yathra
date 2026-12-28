'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { getImageProps } from 'next/image';
import { useTranslations } from 'next-intl';
import { ChevronDown, ChevronUp, LoaderCircle, Search, X } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

import type { Tour } from '@/types/tour';
import { TourCard } from '@/components/ui/TourCard';
import { normalizeImageUrl } from '@/lib/image-cdn';
import { TOUR_CARD_IMAGE_SIZES } from '@/lib/tour-seo';
import { searchTours } from '@/lib/search/tours-search';
import { useDebouncedValue } from '@/lib/hooks/useDebouncedValue';
import { Link } from '@/i18n/routing';

const INITIAL_VISIBLE_COUNT = 4;
const DESKTOP_ROW_SIZE = 4;
const MOBILE_ROW_SIZE = 2;
const PRELOAD_WAIT_CAP_MS = 500;

export function FeaturedToursSearch({
  tours,
}: {
  tours: Tour[];
}) {
  const t = useTranslations('sections');
  const shouldReduceMotion = useReducedMotion();

  const activeTours = tours.filter((tour) => tour.active !== false);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Tour[]>(activeTours);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);
  const [rowSize, setRowSize] = useState(DESKTOP_ROW_SIZE);
  const [expandingRow, setExpandingRow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const preloadPromisesRef = useRef<Map<string, Promise<void>>>(new Map());

  const debouncedQuery =
    useDebouncedValue(query, 300);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const syncRowSize = () => {
      setRowSize(mq.matches ? DESKTOP_ROW_SIZE : MOBILE_ROW_SIZE);
    };
    syncRowSize();
    mq.addEventListener('change', syncRowSize);
    return () => mq.removeEventListener('change', syncRowSize);
  }, []);

  const preloadTourImage = useCallback((heroImage?: string | null): Promise<void> => {
    if (!heroImage) return Promise.resolve();
    const normalized = normalizeImageUrl(heroImage);
    if (!normalized) return Promise.resolve();

    const existing = preloadPromisesRef.current.get(normalized);
    if (existing) return existing;

    const promise = new Promise<void>((resolve) => {
      try {
        const { props } = getImageProps({
          src: normalized,
          alt: '',
          fill: true,
          sizes: TOUR_CARD_IMAGE_SIZES,
        });

        const img = new window.Image();
        img.decoding = 'async';

        const finish = () => resolve();
        img.onload = finish;
        img.onerror = finish;

        if (props.sizes) img.sizes = props.sizes;
        if (props.srcSet) img.srcset = props.srcSet;
        if (props.src) {
          img.src = props.src;
        } else {
          resolve();
          return;
        }

        if (img.complete) {
          resolve();
        } else if (typeof img.decode === 'function') {
          img.decode().then(finish, finish);
        }
      } catch {
        resolve();
      }
    });

    preloadPromisesRef.current.set(normalized, promise);
    return promise;
  }, []);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function performSearch() {
      if (!debouncedQuery.trim()) {
        setResults(tours.filter((tour) => tour.active !== false));
        setSearchError(false);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setSearchError(false);

        const data =
          await searchTours(debouncedQuery, controller.signal);

        if (!cancelled) {
          setResults(data.filter((tour) => tour.active !== false));
        }
      } catch {
        if (!cancelled) {
          setResults([]);
          setSearchError(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    performSearch();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [debouncedQuery, retryCount, tours]);

  const displayedResults = results;
  const isSearching = query.trim().length > 0;
  const hasMoreRows = !isSearching && !loading && visibleCount < displayedResults.length;
  const isExpanded = !isSearching && !loading && visibleCount > INITIAL_VISIBLE_COUNT;
  const showControls = !isSearching && !loading && displayedResults.length > INITIAL_VISIBLE_COUNT;

  // Preload the next step's card images ahead of expansion.
  useEffect(() => {
    if (isSearching || loading) return;
    const nextBatch = displayedResults.slice(visibleCount, visibleCount + rowSize);
    nextBatch.forEach((tour) => {
      void preloadTourImage(tour.heroImage);
    });
  }, [displayedResults, visibleCount, rowSize, isSearching, loading, preloadTourImage]);

  const handleShowNextRow = useCallback(async () => {
    const nextBatch = displayedResults.slice(visibleCount, visibleCount + rowSize);
    if (nextBatch.length === 0) return;

    setExpandingRow(true);
    try {
      const preloadAll = Promise.all(
        nextBatch.map((tour) => preloadTourImage(tour.heroImage)),
      );
      await Promise.race([
        preloadAll,
        new Promise<void>((resolve) => {
          window.setTimeout(resolve, PRELOAD_WAIT_CAP_MS);
        }),
      ]);
    } finally {
      setExpandingRow(false);
      setVisibleCount((prev) => Math.min(prev + rowSize, displayedResults.length));
    }
  }, [displayedResults, visibleCount, rowSize, preloadTourImage]);

  const handleCollapseRows = useCallback(() => {
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  }, []);

  return (
    <>
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative mx-auto mt-8 max-w-md"
      >
        <Search
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          aria-label={t('search_featured_label')}
          type="search"
          value={query}
          onChange={(e) =>
            setQuery(e.target.value)
          }
          placeholder={t(
            'search_featured_placeholder'
          )}
          className="min-h-11 w-full rounded-full border border-sky-200 py-2.5 pl-9 pr-11 text-base text-slate-900 outline-none placeholder:text-slate-600 focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
        />

        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label={t('clear_search')}
            className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </motion.div>

      {loading && (
        <div role="status" aria-live="polite" className="mt-6 text-center text-base text-himalaya-900">
          {t('searching')}
        </div>
      )}

      <p className="sr-only" role="status" aria-live="polite">
        {query.trim() && !loading && !searchError
          ? t('search_results_count', { count: results.length })
          : ''}
      </p>

      <div
        id="featured-tours-grid"
        className="mt-10 grid min-w-0 grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6"
      >
        {displayedResults.map((tour, i) => {
          const isVisible = isSearching || i < visibleCount;
          const isUpcomingStep = !isSearching && i >= visibleCount && i < visibleCount + rowSize;
          return (
            <div
              key={tour.slug}
              className={isVisible ? 'min-w-0' : 'hidden min-w-0'}
            >
              <TourCard
                tour={tour}
                index={i}
                priority={false}
                eager={isVisible || isUpcomingStep}
              />
            </div>
          );
        })}
      </div>

      {showControls && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {hasMoreRows && (
            <button
              type="button"
              disabled={expandingRow}
              aria-expanded={visibleCount > INITIAL_VISIBLE_COUNT}
              aria-controls="featured-tours-grid"
              onClick={handleShowNextRow}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#8C3B2B]/35 bg-white px-6 py-2.5 text-sm font-semibold text-[#8C3B2B] shadow-sm transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[#8C3B2B] hover:bg-[#FAF8F5] active:scale-[0.98] disabled:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] focus-visible:ring-offset-2"
            >
              <span>{t('view_more_tours')}</span>
              {expandingRow ? (
                <LoaderCircle size={16} aria-hidden="true" className="animate-spin" />
              ) : (
                <ChevronDown size={16} aria-hidden="true" />
              )}
            </button>
          )}

          {isExpanded && (
            <button
              type="button"
              aria-controls="featured-tours-grid"
              onClick={handleCollapseRows}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] focus-visible:ring-offset-2"
            >
              <span>{t('show_less_tours')}</span>
              <ChevronUp size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {!loading && results.length === 0 && (
        <div className="col-span-full py-10 text-center" role={searchError ? 'alert' : 'status'}>
          <p className="text-slate-700">
            {searchError
              ? t('search_error')
              : query.trim()
                ? t('no_tours_found')
                : t('no_featured_tours')}
          </p>
          {!query.trim() && !searchError && (
            <Link href="/destinations" className="mt-3 inline-flex min-h-11 items-center rounded-full border border-himalaya-700 px-5 py-2 font-medium text-himalaya-900 hover:bg-himalaya-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-himalaya-700">
              {t('explore_all_journeys')}
            </Link>
          )}
          {searchError && (
            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="mt-3 min-h-11 rounded-full border border-himalaya-700 px-5 py-2 font-medium text-himalaya-900 hover:bg-himalaya-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-700"
            >
              {t('retry_search')}
            </button>
          )}
        </div>
      )}
    </>
  );
}
