'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';

interface TourRouteRailProps {
  stops: string[];
  railLabel: string;
  originBadge: string;
  destinationBadge: string;
}

export function TourRouteRail({
  stops,
  railLabel,
  originBadge,
  destinationBadge,
}: TourRouteRailProps) {
  const scrollerRef = useRef<HTMLOListElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const updateScrollState = () => {
      const { scrollLeft, scrollWidth, clientWidth } = el;
      setCanScrollLeft(scrollLeft > 4);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);
    };

    updateScrollState();
    el.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);

    return () => {
      el.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [stops.length]);

  if (!stops.length) return null;

  const scrollBy = (delta: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({
      left: delta,
      behavior: reduced ? 'auto' : 'smooth',
    });
  };

  return (
    <div className="relative rounded-2xl border border-black/10 bg-white/90 p-3 shadow-sm backdrop-blur-sm sm:p-4">
      <div className="mb-2 flex items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#8C3B2B]">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{railLabel}</span>
        </div>

        {(canScrollLeft || canScrollRight) && (
          <div className="hidden items-center gap-1.5 sm:flex">
            <button
              type="button"
              onClick={() => scrollBy(-240)}
              disabled={!canScrollLeft}
              aria-label="Scroll route left"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white text-slate-700 transition-[background-color,transform,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[#EEF3F7] active:scale-[0.96] disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(240)}
              disabled={!canScrollRight}
              aria-label="Scroll route right"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white text-slate-700 transition-[background-color,transform,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[#EEF3F7] active:scale-[0.96] disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <ol
        ref={scrollerRef}
        aria-label={railLabel}
        className="flex items-stretch gap-0 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {stops.map((stop, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === stops.length - 1;
          const showBadge = isFirst || (isLast && stops.length > 1);

          return (
            <li
              key={`${stop}-${idx}`}
              className="flex shrink-0 items-center"
            >
              <div className="flex min-h-11 items-center gap-2.5 rounded-xl border border-slate-200/80 bg-[#FAF8F5] px-3.5 py-2 transition-colors duration-150 hover:border-[#8C3B2B]/35 hover:bg-white">
                <span
                  aria-hidden="true"
                  className={`flex h-2.5 w-2.5 shrink-0 rounded-full ring-4 ${
                    isFirst
                      ? 'bg-emerald-600 ring-emerald-600/15'
                      : isLast
                        ? 'bg-[#8C3B2B] ring-[#8C3B2B]/15'
                        : 'bg-himalaya-600 ring-himalaya-600/10'
                  }`}
                />
                <div className="flex flex-col">
                  {showBadge && (
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider ${
                        isFirst ? 'text-emerald-700' : 'text-[#8C3B2B]'
                      }`}
                    >
                      {isFirst ? originBadge : destinationBadge}
                    </span>
                  )}
                  <span className="whitespace-nowrap text-sm font-semibold text-[#1E293B]">
                    {stop}
                  </span>
                </div>
              </div>

              {!isLast && (
                <div
                  aria-hidden="true"
                  className="flex w-6 shrink-0 items-center sm:w-8"
                >
                  <span className="h-[2px] w-full border-t-2 border-dashed border-slate-300" />
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
