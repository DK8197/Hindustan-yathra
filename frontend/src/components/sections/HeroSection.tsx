'use client';

import Image from 'next/image';
import React, { memo } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useQuery } from '@tanstack/react-query';

import { getPathname, Link } from '@/i18n/routing';
import { getCdnImageUrl } from '@/lib/image-cdn';
import { DESKTOP_SLIDES, HeroAlbum, MOBILE_SLIDES } from '@/components/sections/HeroAlbum';
import { useHeroScrollProgress } from '@/lib/hooks/useHeroScrollProgress';
import type { UpcomingTour } from '@/types/tour';

const HERO_DESKTOP_IMAGE = getCdnImageUrl('images-confidential/hero-desktop.webp');

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

async function fetchUpcomingTours(): Promise<UpcomingTour[]> {
  const response = await fetch('/api/upcoming-tours');
  if (!response.ok) return [];
  const data: unknown = await response.json();
  return Array.isArray(data) ? (data as UpcomingTour[]) : [];
}


function HeroSectionComponent({
  initialUpcomingTours,
}: {
  initialUpcomingTours?: UpcomingTour[];
}) {
  const t = useTranslations('hero');
  const locale = useLocale() as 'en' | 'kn';
  const isKannada = locale === 'kn';

  const { data: upcomingTours = [] } = useQuery({
    queryKey: ['upcoming-tours'],
    queryFn: fetchUpcomingTours,
    initialData: initialUpcomingTours,
    enabled: initialUpcomingTours === undefined,
    staleTime: ONE_DAY_MS,
    gcTime: ONE_DAY_MS,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const destinationsPath = getPathname({
    locale,
    href: '/destinations',
  });

  const scrollRef = useHeroScrollProgress();

  return (
    <section
      ref={scrollRef}
      className="
        relative
        min-h-[calc(100svh-4rem)]
        md:min-h-[calc(100svh-5rem)]
        lg:min-h-[calc(100svh-5rem)]
        overflow-hidden
      "
    >
      <div
        className="
          relative
          flex
          flex-col
          min-h-[calc(100svh-4rem)]
          md:min-h-[calc(100svh-5rem)]
          lg:h-[100svh]
          lg:min-h-[0rem]
          overflow-hidden
          bg-sky-50/60
        "
      >
        {/* Same banner as desktop; on phones and tablets it is cropped and rounded like a native sheet header. */}
        <div className="relative h-[clamp(6.5rem,16svh,8.5rem)] shrink-0 overflow-hidden bg-slate-200/70 max-lg:rounded-b-[1.75rem] md:h-[clamp(8rem,18svh,11rem)] lg:h-auto">
          <Image
            src={HERO_DESKTOP_IMAGE}
            alt="Hindustan Yatra founders and Karnataka heritage landmarks"
            width={2172}
            height={429}
            sizes="100vw"
            priority
            fetchPriority="high"
            decoding="sync"
            className="block h-full w-full object-cover object-[50%_45%] lg:h-auto"
          />
        </div>

        <div className="relative grid min-h-0 flex-1 grid-cols-1 lg:-translate-y-8 max-lg:flex max-lg:flex-col max-lg:items-stretch max-lg:justify-start items-center lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1.1fr)] lg:gap-x-0 xl:gap-x-3">
                  {/* Content */}
          <div className="relative z-10 w-full px-5 py-5 max-lg:flex max-lg:pb-2 max-lg:pt-5 sm:px-7 sm:py-8 md:px-10 lg:px-12 lg:py-3 xl:px-16">
          <div
            className="
              mx-auto
              w-full
              max-w-[1600px]
              text-left
              max-lg:flex
              max-lg:flex-col
            "
          >
            {/* Script Brand Tagline (visual accent) */}
            <p
              className={`
                max-w-[26ch]
                ${
                  isKannada
                    ? 'font-kannada text-emerald-600 font-bold italic tracking-normal text-[clamp(2rem,4.8vw,3.9rem)] leading-[1.15] lg:whitespace-nowrap lg:text-[clamp(1.75rem,min(3.4vw,calc((100svh-5rem-19.75vw)*0.17)),4.5rem)] lg:leading-[1.1] max-lg:text-[clamp(2.25rem,6vw,3rem)] max-lg:leading-[1.15]'
                    : 'font-[family-name:var(--font-brochure-script)] text-[clamp(2rem,4.8vw,3.9rem)] font-bold italic leading-[1.1] tracking-normal text-emerald-600 lg:whitespace-nowrap lg:text-[clamp(1.75rem,min(3.4vw,calc((100svh-5rem-19.75vw)*0.17)),4.5rem)] lg:leading-[1.05] max-lg:text-[clamp(2.25rem,6vw,3rem)] max-lg:leading-[1.1]'
                }
                [text-wrap:balance]
                max-lg:self-center
                max-lg:text-center
                max-lg:animate-fly-in
                max-lg:[animation-delay:0ms]
              `}
            >
              {t('headline')}
            </p>

            {/* Primary Semantic Headline */}
            <h1
              id="home-title"
              className={`
                mt-1.5
                max-w-[44ch]
                font-display
                font-bold
                tracking-tight
                text-himalaya-900
                max-lg:self-center
                max-lg:text-center
                max-lg:animate-fly-in
                max-lg:[animation-delay:40ms]
                ${
                  isKannada
                    ? 'font-kannada text-base leading-snug sm:text-lg lg:text-xl'
                    : 'text-base leading-snug sm:text-lg lg:text-[clamp(1rem,1.4vw,1.35rem)]'
                }
              `}
            >
              {t('seo_h1')}
            </h1>

            {/* Subheadline */}
            <p
              className={`
                mt-2
                max-w-[48ch]
                lg:mt-2
                max-lg:mt-2
                max-lg:self-center
                max-lg:text-center
                max-lg:animate-fly-in
                max-lg:[animation-delay:60ms]
                ${
                  isKannada
                    ? 'font-kannada text-base leading-relaxed sm:text-lg'
                    : 'text-sm leading-relaxed max-lg:leading-snug sm:text-base lg:text-[clamp(0.85rem,min(1.1vw,calc((100svh-5rem-19.75vw)*0.05)),1.15rem)]'
                }
                text-sky-950
              `}
            >
              {t('subheadline')}
            </p>

            {/* Interactive Section (Lifted slightly upward via negative translation) */}
            <div className="mt-4 flex max-w-2xl flex-col gap-2 lg:mt-3 lg:gap-3 max-lg:contents">
              {/* Keep the primary destination search first in visual and tab order. */}
              <form
                id="destination-search-form"
                name="destination_search"
                action={destinationsPath}
                method="get"
                role="search"
                className={`
                  flex
                  w-full
                  max-w-2xl
                  items-center
                  gap-1.5
                  rounded-lg
                  bg-white
                  p-1
                  text-left
                  max-lg:mt-4
                  max-lg:rounded-full
                  max-lg:p-1.5
                  max-lg:animate-fly-in
                  max-lg:[animation-delay:120ms]
                  border
                  border-sky-200
                  shadow-[0_12px_32px_-16px_rgba(2,132,199,0.35)]
                  sm:gap-2
                  sm:rounded-lg
                  sm:p-1.5
                  ${isKannada ? 'font-kannada' : ''}
                `}
              >
                <Search
                  aria-hidden="true"
                  className="
                    ml-3
                    h-5
                    w-5
                    shrink-0
                    text-himalaya-600
                  "
                />

                <label
                  htmlFor="hero-destination-search"
                  className="sr-only"
                >
                  {t('search_label')}
                </label>

                <input
                  id="hero-destination-search"
                  name="q"
                  type="search"
                  placeholder={t('search_placeholder')}
                  className={`
                    min-w-0
                    flex-1
                    bg-transparent
                    px-1.5
                    py-3
                    text-base
                    text-slate-900
                    outline-none
                    text-ellipsis
                    placeholder:text-slate-600
                    focus-visible:ring-2
                    focus-visible:ring-inset
                    focus-visible:ring-saffron-700
                    sm:px-2
                    sm:text-base
                    ${isKannada ? 'font-kannada' : ''}
                  `}
                />

                <button
                  type="submit"
                  className={`
                    min-h-11
                    shrink-0
                    rounded-full
                    bg-saffron-700
                    px-3
                    text-base
                    font-semibold
                    text-white
                    max-lg:flex
                    max-lg:h-11
                    max-lg:w-11
                    max-lg:items-center
                    max-lg:justify-center
                    max-lg:px-0
                    transition-[transform,background-color]
                    duration-150
                    ease-out
                    active:scale-95
                    hover:bg-saffron-600
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-saffron-700
                    focus-visible:ring-offset-2
                    sm:px-6
                    ${isKannada ? 'font-kannada' : ''}
                  `}
                >
                  <span className="max-lg:sr-only">{t('search_cta')}</span>
                  <ArrowRight aria-hidden="true" className="hidden h-5 w-5 max-lg:block" />
                </button>
              </form>

              {/* Secondary routes remain available as plain text links. */}
              <div
                className="flex flex-wrap items-center gap-x-7 gap-y-3 text-base font-semibold max-lg:mt-2 max-lg:justify-center max-lg:gap-x-6 max-lg:animate-fly-in max-lg:[animation-delay:180ms]"
              >
                <Link
                  href="/destinations"
                  className={`
                    min-h-11
                    py-2
                    text-sky-900
                    underline
                    decoration-sky-900/40
                    underline-offset-4
                    transition-[transform,color]
                    duration-150
                    ease-out
                    active:scale-[0.97]
                    hover:text-sky-700
                    ${isKannada ? 'font-kannada' : ''}
                  `}
                >
                  {t('cta_explore')}
                </Link>

                <Link
                  href="/contact"
                  className={`
                    min-h-11
                    py-2
                    text-sky-900
                    underline
                    decoration-sky-900/40
                    underline-offset-4
                    transition-[transform,color]
                    duration-150
                    ease-out
                    active:scale-[0.97]
                    hover:text-sky-700
                    ${isKannada ? 'font-kannada' : ''}
                  `}
                >
                  {t('cta_customize')}
                </Link>
              </div>
            </div>
          </div>
          </div>

          <HeroAlbum slides={DESKTOP_SLIDES} upcomingTours={upcomingTours} />

          <div className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-1 sm:px-7 md:px-10 md:pb-6 lg:hidden">
            <HeroAlbum slides={MOBILE_SLIDES} upcomingTours={upcomingTours} display="mobile" />
          </div>

          {/* The globe sits beside the copy from md upward. */}
          <div className="relative z-10 rounded-t-[2rem] bg-transparent pt-0 max-md:hidden md:contents">
            {/* The globe sits beside the copy from md upward; it is omitted on phones. */}
            {/* <div className="relative h-[min(48vw,22rem)] min-h-[220px] w-full overflow-hidden pointer-events-none lg:self-center lg:h-[min(100%,36rem)] lg:min-h-[240px]">
              {mounted && shouldReduceMotion === false && <Hero3D />}
            </div> */}
          </div>
        </div>
      </div>
    </section>
  );
}

HeroSectionComponent.displayName = 'HeroSection';

export const HeroSection = memo(HeroSectionComponent);