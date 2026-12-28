'use client';

import Image from 'next/image';
import {
  memo,
  type CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Compass,
  Flame,
  Sparkles,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { normalizeImageUrl } from '@/lib/image-cdn';
import {
  buildTourImageAlt,
  getTourLinkLocale,
  getTourTitle,
} from '@/lib/tour-seo';
import type { UpcomingTour } from '@/types/tour';

const SLIDE_INTERVAL_MS = 5000;
const MOBILE_SLIDE_INTERVAL_MS = 8000;

// Verified photos from company awards, media features, milestones, and leadership events.
export const DESKTOP_SLIDES = [
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/award_function.jpeg',
    title: 'Founder & Co-Founder Honoured with Premji Puraskar',
    note: 'Recognised for excellence in travel and tourism',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/news_paper_pub1.jpeg',
    title: 'Featured in Leading Daily Publications',
    note: 'Media coverage highlighting pilgrimage & heritage tours',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/news_paper_pub2.jpeg',
    title: 'Press Recognition for Trusted Tour Services',
    note: 'Stories of journeys across Karnataka and India',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/premji_achievers.jpeg',
    title: 'Premji Achievers Award Ceremony',
    note: 'Acknowledging dedicated leadership and customer trust',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/award10.jpeg',
    title: 'Vigama 2023 Tourism Leadership Honour',
    note: 'Industry recognition for quality tour curation',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/award2.jpeg',
    title: 'Felicitation by Tourism Dignitaries',
    note: 'Celebrating milestone achievements in travel hospitality',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/award3.jpeg',
    title: 'State Recognition for Tourism Excellence',
    note: 'Honoured for contribution to Karnataka travel sector',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/award4.jpeg',
    title: 'World Tourism Day Celebrations',
    note: 'Promoting responsible tourism and pilgrim welfare',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/award6.jpeg',
    title: 'World Tourism Day Commendation',
    note: 'Commemorating service excellence with industry peers',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/award7.jpeg',
    title: 'Felicitation at Karnatak Arts College, Dharwad',
    note: 'Inspiring young minds and community collaboration',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/award8.jpeg',
    title: 'Vigama 2023 Conclave & Felicitation',
    note: 'Sharing the stage with regional business leaders',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/award9.jpeg',
    title: 'Vigama 2023 Memento of Honour',
    note: 'Recognition for consistent service since 2018',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/office.jpeg',
    title: 'Our Hubballi Headquarters',
    note: 'Satellite Complex, Koppikar Road, Hubballi',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/digambara_swamy.jpeg',
    title: 'Blessings of Shri Digambara Swamy',
    note: 'Guiding spirit for meaningful pilgrimage journeys',
  },
] as const;

// Separate placeholder list for the mobile hero.
export const MOBILE_SLIDES = [
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/award_function.jpeg',
    title: 'Founder & Co-Founder Honoured with Premji Puraskar',
    note: 'Recognised for excellence in travel and tourism',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/news_paper_pub1.jpeg',
    title: 'Featured in Leading Daily Publications',
    note: 'Media coverage highlighting pilgrimage & heritage tours',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/news_paper_pub2.jpeg',
    title: 'Press Recognition for Trusted Tour Services',
    note: 'Stories of journeys across Karnataka and India',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/premji_achievers.jpeg',
    title: 'Premji Achievers Award Ceremony',
    note: 'Acknowledging dedicated leadership and customer trust',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/award10.jpeg',
    title: 'Vigama 2023 Tourism Leadership Honour',
    note: 'Industry recognition for quality tour curation',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/award2.jpeg',
    title: 'Felicitation by Tourism Dignitaries',
    note: 'Celebrating milestone achievements in travel hospitality',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/award3.jpeg',
    title: 'State Recognition for Tourism Excellence',
    note: 'Honoured for contribution to Karnataka travel sector',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/award4.jpeg',
    title: 'World Tourism Day Celebrations',
    note: 'Promoting responsible tourism and pilgrim welfare',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/award6.jpeg',
    title: 'World Tourism Day Commendation',
    note: 'Commemorating service excellence with industry peers',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/award7.jpeg',
    title: 'Felicitation at Karnatak Arts College, Dharwad',
    note: 'Inspiring young minds and community collaboration',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/award8.jpeg',
    title: 'Vigama 2023 Conclave & Felicitation',
    note: 'Sharing the stage with regional business leaders',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/award9.jpeg',
    title: 'Vigama 2023 Memento of Honour',
    note: 'Recognition for consistent service since 2018',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/office.jpeg',
    title: 'Our Hubballi Headquarters',
    note: 'Satellite Complex, Koppikar Road, Hubballi',
  },
  {
    src: 'https://cdn.hindustanyatra.com/images-confidential/herocorouselimages/digambara_swamy.jpeg',
    title: 'Blessings of Shri Digambara Swamy',
    note: 'Guiding spirit for meaningful pilgrimage journeys',
  },
] as const;

type Orientation = 'portrait' | 'landscape';

// Frame sizes in rem; the frame adapts to each photo's natural aspect ratio.
const FRAME_SIZES: Record<Orientation, { w: number; h: number }> = {
  portrait: { w: 17, h: 30 },
  landscape: { w: 25, h: 18 },
};

const TOUR_CARD_SIZE = {
  desktop: { w: 24, h: 24.5 },
  mobile: { w: 26, h: 25.5 },
};

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

function wrapOffset(index: number, active: number, total: number) {
  let diff = (index - active) % total;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

function getLocalTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIsoParts(iso: string): [number, number, number] {
  const [y = 1970, m = 1, d = 1] = iso.split('-').map(Number);
  return [y, m, d];
}

function diffDaysIso(fromIso: string, toIso: string): number {
  const [fy, fm, fd] = parseIsoParts(fromIso);
  const [ty, tm, td] = parseIsoParts(toIso);
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((toUtc - fromUtc) / 86_400_000);
}

function formatDateRange(startIso: string, endIso: string, locale: 'en' | 'kn'): string {
  const [sy, sm, sd] = parseIsoParts(startIso);
  const [ey, em, ed] = parseIsoParts(endIso);
  const startDate = new Date(Date.UTC(sy, sm - 1, sd));
  const endDate = new Date(Date.UTC(ey, em - 1, ed));

  const fmtTag = locale === 'kn' ? 'kn-IN' : 'en-IN';
  const sameDay = startIso === endIso;
  const sameMonthYear = sy === ey && sm === em;

  const fullFmt = new Intl.DateTimeFormat(fmtTag, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const dayMonthFmt = new Intl.DateTimeFormat(fmtTag, {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
  const dayOnlyFmt = new Intl.DateTimeFormat(fmtTag, {
    day: 'numeric',
    timeZone: 'UTC',
  });

  if (sameDay) {
    return fullFmt.format(startDate);
  }
  if (sameMonthYear) {
    return `${dayOnlyFmt.format(startDate)} – ${fullFmt.format(endDate)}`;
  }
  if (sy === ey) {
    return `${dayMonthFmt.format(startDate)} – ${fullFmt.format(endDate)}`;
  }
  return `${fullFmt.format(startDate)} – ${fullFmt.format(endDate)}`;
}

type Slide = { readonly src: string; readonly title: string; readonly note: string };

type CarouselItem =
  | {
      kind: 'tour';
      key: string;
      tour: UpcomingTour;
      isOngoing: boolean;
      daysUntilStart: number;
    }
  | {
      kind: 'photo';
      key: string;
      slide: Slide;
    };

interface HeroAlbumProps {
  slides: readonly Slide[];
  upcomingTours?: readonly UpcomingTour[];
  /** Which breakpoint range renders this album. */
  display?: 'desktop' | 'mobile';
}

function HeroAlbumComponent({
  slides,
  upcomingTours = [],
  display = 'desktop',
}: HeroAlbumProps) {
  const isMobile = display === 'mobile';
  const locale = useLocale() as 'en' | 'kn';
  const isKannada = locale === 'kn';
  const t = useTranslations('hero');
  const tCategories = useTranslations('categories');
  const tTour = useTranslations('tour');
  const shouldReduceMotion = useReducedMotion();

  const [todayIso, setTodayIso] = useState<string>(() => getLocalTodayIso());
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const swipeStart = useRef<{ x: number; t: number } | null>(null);
  const didSwipe = useRef(false);
  const userInteracted = useRef(false);
  const hadUpcoming = useRef(false);

  const [orientations, setOrientations] = useState<Record<string, Orientation>>({});

  // Keep today's date fresh if the tab remains open across midnight.
  useEffect(() => {
    const refreshDate = () => setTodayIso(getLocalTodayIso());
    const intervalId = window.setInterval(refreshDate, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const visibleUpcoming = useMemo(() => {
    return upcomingTours
      .filter((item) => item.active && item.end_date >= todayIso)
      .map((item) => ({
        tour: item,
        isOngoing: item.start_date <= todayIso && todayIso <= item.end_date,
        daysUntilStart: diffDaysIso(todayIso, item.start_date),
      }))
      .sort((a, b) => {
        if (a.isOngoing !== b.isOngoing) return a.isOngoing ? -1 : 1;
        if (a.tour.start_date !== b.tour.start_date) {
          return a.tour.start_date.localeCompare(b.tour.start_date);
        }
        return (a.tour.display_order ?? 1) - (b.tour.display_order ?? 1);
      });
  }, [upcomingTours, todayIso]);

  const combinedItems: CarouselItem[] = useMemo(() => {
    const tourItems: CarouselItem[] = visibleUpcoming.map(
      ({ tour, isOngoing, daysUntilStart }) => ({
        kind: 'tour',
        key: `upcoming-${tour.id}`,
        tour,
        isOngoing,
        daysUntilStart,
      })
    );
    const photoItems: CarouselItem[] = slides.map((slide) => ({
      kind: 'photo',
      key: `photo-${slide.src}`,
      slide,
    }));
    return [...tourItems, ...photoItems];
  }, [visibleUpcoming, slides]);

  const upcomingCount = visibleUpcoming.length;
  const hasOngoing = visibleUpcoming.some((item) => item.isOngoing);

  // When upcoming tours load asynchronously, land directly on the first tour card unless user already navigated.
  useEffect(() => {
    if (upcomingCount > 0 && !hadUpcoming.current) {
      hadUpcoming.current = true;
      if (!userInteracted.current) {
        setActive(0);
      }
    } else if (upcomingCount === 0) {
      hadUpcoming.current = false;
    }
  }, [upcomingCount]);

  // Keep active index within bounds if items shrink.
  useEffect(() => {
    if (active >= combinedItems.length && combinedItems.length > 0) {
      setActive(0);
    }
  }, [active, combinedItems.length]);

  const goTo = useCallback((index: number) => {
    userInteracted.current = true;
    setActive(index);
  }, []);

  const stepSlide = useCallback(
    (delta: number) => {
      userInteracted.current = true;
      setActive((current) => (current + delta + combinedItems.length) % combinedItems.length);
    },
    [combinedItems.length]
  );

  const handleImageLoad = useCallback((src: string, img: HTMLImageElement) => {
    if (!img.naturalWidth || !img.naturalHeight) return;
    const next: Orientation = img.naturalWidth > img.naturalHeight ? 'landscape' : 'portrait';
    setOrientations((current) => (current[src] === next ? current : { ...current, [src]: next }));
  }, []);

  const slideIntervalMs = isMobile ? MOBILE_SLIDE_INTERVAL_MS : SLIDE_INTERVAL_MS;

  useEffect(() => {
    if (paused || combinedItems.length <= 1) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setActive((current) => (current + 1) % combinedItems.length);
    }, slideIntervalMs);
    return () => window.clearInterval(id);
  }, [paused, active, combinedItems.length, slideIntervalMs]);

  const isViewingUpcoming = upcomingCount > 0 && active < upcomingCount;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Upcoming tours and photo album"
      className={
        isMobile
          ? 'relative z-10 flex w-full min-w-0 items-center justify-center pt-5 lg:hidden'
          : 'relative z-10 hidden w-full min-w-0 items-center justify-center px-2 lg:mb-12 lg:flex'
      }
      style={
        {
          '--u': isMobile
            ? 'clamp(7px, min(2.5vw, 2svh), 15px)'
            : 'clamp(9px, min(1.45vw, calc((100svh - 6.5rem - 19.75vw) / 22)), 24px)',
        } as CSSProperties
      }
      onPointerEnter={(event) => event.pointerType === 'mouse' && setPaused(true)}
      onPointerLeave={(event) => event.pointerType === 'mouse' && setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="flex w-full max-w-full flex-col items-center gap-2 lg:gap-1.5">
        {upcomingCount > 0 && (
          <div
            role="tablist"
            aria-label="Carousel sections"
            className={`relative z-20 inline-flex items-center gap-1 rounded-full border border-sky-200/90 bg-white/90 p-1 shadow-sm backdrop-blur-md ${
              isKannada ? 'font-kannada' : ''
            }`}
          >
            <button
              type="button"
              role="tab"
              aria-selected={isViewingUpcoming}
              onClick={() => goTo(0)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-[transform,background-color,color] duration-150 ease-out active:scale-[0.97] ${
                isViewingUpcoming
                  ? hasOngoing
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm'
                    : 'bg-gradient-to-r from-saffron-700 to-amber-600 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-sky-50'
              }`}
            >
              {hasOngoing ? (
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  {!shouldReduceMotion && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-85" />
                  )}
                  <span
                    className={`relative inline-flex h-2 w-2 rounded-full ${
                      isViewingUpcoming ? 'bg-white' : 'bg-emerald-500'
                    }`}
                  />
                </span>
              ) : (
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {hasOngoing
                  ? t('live_upcoming_tab', { count: upcomingCount })
                  : t('upcoming_tab', { count: upcomingCount })}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={!isViewingUpcoming}
              onClick={() => goTo(upcomingCount)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-[transform,background-color,color] duration-150 ease-out active:scale-[0.97] ${
                !isViewingUpcoming
                  ? 'bg-sky-900 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-sky-50'
              }`}
            >
              {t('moments_tab')}
            </button>
          </div>
        )}

        <div
          className="relative w-full touch-pan-y select-none [perspective:1200px]"
          style={{ height: 'calc(27 * var(--u))' }}
          onPointerDown={(event) => {
            didSwipe.current = false;
            swipeStart.current = { x: event.clientX, t: event.timeStamp };
          }}
          onPointerUp={(event) => {
            const start = swipeStart.current;
            swipeStart.current = null;
            if (!start) return;
            const dx = event.clientX - start.x;
            const velocity = Math.abs(dx) / Math.max(event.timeStamp - start.t, 1);
            if (Math.abs(dx) < 40 && velocity < 0.11) return;
            if (Math.abs(dx) < 12) return;
            didSwipe.current = true;
            stepSlide(dx < 0 ? 1 : -1);
          }}
          onPointerCancel={() => {
            swipeStart.current = null;
            didSwipe.current = false;
          }}
          aria-live={paused ? 'polite' : 'off'}
        >
          <div className="absolute inset-0 [transform-style:preserve-3d]">
            {combinedItems.map((item, index) => {
              const offset = wrapOffset(index, active, combinedItems.length);
              const distance = Math.abs(offset);
              const isActive = offset === 0;
              const transform = shouldReduceMotion
                ? 'none'
                : `translate3d(${offset * 42}%, 0, ${-distance * 140}px) rotateY(${-offset * 26}deg) scale(${isActive ? 1 : 0.78})`;

              if (item.kind === 'tour') {
                const { tour, isOngoing, daysUntilStart } = item;
                const size = isMobile ? TOUR_CARD_SIZE.mobile : TOUR_CARD_SIZE.desktop;
                const tourTitle = getTourTitle(tour, locale);
                const linkLocale = getTourLinkLocale(tour, locale);
                const imageUrl = normalizeImageUrl(tour.heroImage || '');
                const dateLabel = formatDateRange(tour.start_date, tour.end_date, locale);
                const hasPrice =
                  typeof tour.priceFrom === 'number' &&
                  Number.isFinite(tour.priceFrom) &&
                  tour.priceFrom > 0;
                const categoryLabel =
                  tour.category && tCategories.has(tour.category)
                    ? tCategories(tour.category)
                    : tour.category || '';

                const countdownLabel = isOngoing
                  ? null
                  : daysUntilStart === 0
                    ? t('starts_today')
                    : daysUntilStart === 1
                      ? t('starts_tomorrow')
                      : daysUntilStart <= 30
                        ? t('starts_in_days', { days: daysUntilStart })
                        : null;

                return (
                  <figure
                    key={item.key}
                    aria-hidden={!isActive}
                    aria-label={`${index + 1} of ${combinedItems.length}: ${tourTitle}`}
                    className={`absolute inset-y-0 left-1/2 top-0 m-auto origin-center overflow-hidden rounded-2xl p-[2.5px] will-change-transform ${
                      isOngoing
                        ? 'bg-gradient-to-br from-emerald-400 via-amber-300 to-saffron-600 shadow-[0_20px_50px_-12px_rgba(16,185,129,0.5),0_0_24px_-4px_rgba(245,158,11,0.42)]'
                        : 'bg-gradient-to-br from-saffron-500 via-amber-300 to-sky-500 shadow-[0_18px_42px_-12px_rgba(234,88,12,0.42)]'
                    }`}
                    style={{
                      width: `calc(${size.w} * var(--u))`,
                      height: `calc(${size.h} * var(--u))`,
                      bottom: '24px',
                      marginLeft: `calc(${-size.w / 2} * var(--u))`,
                      transform,
                      opacity: distance > 1 ? 0 : isActive ? 1 : 0.45,
                      zIndex: 10 - distance,
                      pointerEvents: isActive ? 'auto' : 'none',
                      transition: `transform 700ms ${EASE_OUT}, opacity 500ms ${EASE_OUT}`,
                    }}
                  >
                    <article className="relative flex h-full w-full flex-col overflow-hidden rounded-[14px] bg-white">
                      {/* Animated diagonal sheen across flashy card */}
                      {isActive && !shouldReduceMotion && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-badge-sheen"
                        />
                      )}

                      {/* Top Flashy Status Banner */}
                      <div
                        className={`relative z-10 flex shrink-0 items-center justify-between gap-2 px-3 py-1.5 text-white ${
                          isOngoing
                            ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700'
                            : 'bg-gradient-to-r from-saffron-700 via-amber-600 to-saffron-600'
                        } ${isKannada ? 'font-kannada' : ''}`}
                      >
                        <div className="flex min-w-0 items-center gap-1.5">
                          {isOngoing ? (
                            <>
                              <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                                {!shouldReduceMotion && (
                                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-300 opacity-90" />
                                )}
                                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-amber-300" />
                              </span>
                              <Flame className="h-3.5 w-3.5 shrink-0 text-amber-200" aria-hidden="true" />
                              <span className="truncate text-[11px] font-extrabold tracking-wide sm:text-xs">
                                {t('ongoing_flash_message')}
                              </span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-200" aria-hidden="true" />
                              <span className="truncate text-[11px] font-bold uppercase tracking-wider sm:text-xs">
                                {t('upcoming_badge')}
                              </span>
                            </>
                          )}
                        </div>

                        {countdownLabel && (
                          <span className="shrink-0 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold backdrop-blur-sm">
                            {countdownLabel}
                          </span>
                        )}
                      </div>

                      {/* Tour Hero Photo + Date & Promo Overlays */}
                      <div className="relative min-h-0 flex-1 overflow-hidden bg-slate-200/70">
                        {imageUrl ? (
                          <Image
                            src={imageUrl}
                            alt={buildTourImageAlt(tour, locale)}
                            fill
                            sizes="(min-width: 1024px) 460px, 100vw"
                            priority={!isMobile && index === 0}
                            fetchPriority={!isMobile && index === 0 ? 'high' : undefined}
                            decoding={!isMobile && index === 0 ? 'sync' : 'async'}
                            loading={!isMobile && index === 0 ? undefined : 'lazy'}
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sky-100 via-amber-50 to-saffron-100">
                            <Compass className="h-12 w-12 text-saffron-600/60" aria-hidden="true" />
                          </div>
                        )}

                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent"
                        />

                        {tour.badge_note && (
                          <span className="absolute right-2.5 top-2.5 z-10 max-w-[85%] truncate rounded-full bg-amber-300 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide text-slate-950 shadow-md sm:text-[11px]">
                            {tour.badge_note}
                          </span>
                        )}

                        <div className="absolute inset-x-2.5 bottom-2.5 z-10 flex flex-wrap items-center justify-between gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-md backdrop-blur-md sm:text-xs ${
                              isOngoing
                                ? 'bg-emerald-500/95 text-white ring-1 ring-white/40'
                                : 'bg-white/95 text-slate-900'
                            }`}
                          >
                            <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{dateLabel}</span>
                          </span>

                          {tour.durationDays ? (
                            <span className="rounded-full bg-slate-900/75 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-sm sm:text-[11px]">
                              {tTour('duration_compact', {
                                days: tour.durationDays,
                                nights: tour.durationNights ?? Math.max(tour.durationDays - 1, 0),
                              })}
                            </span>
                          ) : null}
                        </div>
                      </div>

                      {/* Card Footer Details & Direct Tour CTA */}
                      <figcaption className="shrink-0 bg-gradient-to-b from-white to-amber-50/40 px-3 pt-2.5 pb-2.5 text-slate-900">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="truncate font-semibold text-sky-700">
                            {categoryLabel}
                          </span>
                          <span className="shrink-0 font-bold text-saffron-700">
                            {hasPrice
                              ? `₹${tour.priceFrom!.toLocaleString('en-IN')}`
                              : t('contact_for_price')}
                          </span>
                        </div>

                        <h2
                          className={`mt-0.5 line-clamp-1 text-sm font-bold tracking-tight text-slate-900 sm:text-base ${
                            isKannada ? 'font-kannada' : 'font-display'
                          }`}
                        >
                          <Link
                            href={{ pathname: '/tour/[slug]', params: { slug: tour.slug } }}
                            locale={linkLocale}
                            hrefLang={linkLocale}
                            onClick={(e) => {
                              if (didSwipe.current) e.preventDefault();
                            }}
                            tabIndex={isActive ? 0 : -1}
                            className="rounded after:absolute after:inset-0 after:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-700"
                          >
                            {tourTitle}
                          </Link>
                        </h2>

                        <span
                          aria-hidden="true"
                          className={`mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-white shadow-sm transition-[transform,background-color] duration-150 ease-out ${
                            isOngoing
                              ? 'bg-gradient-to-r from-emerald-600 to-teal-600'
                              : 'bg-gradient-to-r from-saffron-700 to-amber-600'
                          } ${isKannada ? 'font-kannada' : ''}`}
                        >
                          <span>{t('view_tour_cta')}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </figcaption>
                    </article>
                  </figure>
                );
              }

              const { slide } = item;
              const base = FRAME_SIZES[orientations[slide.src] ?? 'portrait'];
              const size = base;

              return (
                <figure
                  key={item.key}
                  aria-hidden={!isActive}
                  aria-label={`${index + 1} of ${combinedItems.length}: ${slide.title}`}
                  className="absolute inset-y-0 left-1/2 top-0 m-auto flex origin-center flex-col overflow-hidden rounded-2xl border border-sky-900/25 bg-white p-2.5 will-change-transform"
                  style={{
                    width: `calc(${size.w} * var(--u))`,
                    height: `calc(${size.h} * var(--u))`,
                    bottom: '32px',
                    marginLeft: `calc(${-size.w / 2} * var(--u))`,
                    transform,
                    opacity: distance > 1 ? 0 : isActive ? 1 : 0.45,
                    zIndex: 10 - distance,
                    pointerEvents: isActive ? 'auto' : 'none',
                    transition: `transform 700ms ${EASE_OUT}, opacity 500ms ${EASE_OUT}`,
                  }}
                >
                  <div className="relative min-h-0 w-full flex-1 overflow-hidden rounded-xl bg-slate-200/70">
                    <Image
                      src={slide.src}
                      alt={isActive ? slide.title : ''}
                      fill
                      sizes="(min-width: 1024px) 450px, 100vw"
                      onLoad={(event) => handleImageLoad(slide.src, event.currentTarget)}
                      priority={!isMobile && index === 0}
                      decoding={!isMobile && index === 0 ? 'sync' : 'async'}
                      className="object-cover"
                    />
                  </div>

                  <figcaption className="shrink-0 px-1 pt-2.5 pb-1 text-slate-900">
                    <p className="line-clamp-1 text-sm font-semibold tracking-tight text-slate-900">
                      {slide.title}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-600">
                      {slide.note}
                    </p>
                  </figcaption>
                </figure>
              );
            })}
          </div>

          {combinedItems.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => stepSlide(-1)}
                aria-label={t('prev_slide')}
                className="absolute left-1 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-sky-200/90 bg-white/90 text-sky-900 shadow-md backdrop-blur-sm transition-[transform,background-color] duration-150 ease-out hover:bg-white active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-700 sm:left-2"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => stepSlide(1)}
                aria-label={t('next_slide')}
                className="absolute right-1 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-sky-200/90 bg-white/90 text-sky-900 shadow-md backdrop-blur-sm transition-[transform,background-color] duration-150 ease-out hover:bg-white active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-700 sm:right-2"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        <div
          className="flex max-w-full flex-wrap items-center justify-center gap-1 px-2"
          role="group"
          aria-label="Choose slide"
        >
          {combinedItems.map((item, index) => {
            const isTourSlide = item.kind === 'tour';
            const isOngoingSlide = isTourSlide && item.isOngoing;
            const slideLabel = isTourSlide
              ? (locale === 'kn' ? item.tour.title?.kn : item.tour.title?.en) ||
                item.tour.title?.en ||
                item.tour.slug
              : item.slide.title;

            return (
              <button
                key={item.key}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Show ${slideLabel}`}
                aria-current={index === active}
                className="group flex h-7 w-5 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700"
              >
                <span
                  className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${
                    index === active
                      ? isOngoingSlide
                        ? 'w-6 bg-emerald-600'
                        : isTourSlide
                          ? 'w-6 bg-saffron-600'
                          : 'w-6 bg-sky-900'
                      : isOngoingSlide
                        ? 'w-2 bg-emerald-500/60 group-hover:bg-emerald-600'
                        : isTourSlide
                          ? 'w-2 bg-saffron-500/50 group-hover:bg-saffron-600'
                          : 'w-1.5 bg-sky-900/25 group-hover:bg-sky-900/50'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export const HeroAlbum = memo(HeroAlbumComponent);
