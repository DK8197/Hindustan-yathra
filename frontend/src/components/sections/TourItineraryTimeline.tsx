'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { BedDouble, ChevronDown, ChevronsDownUp, Utensils } from 'lucide-react';
import type { ItineraryDay } from '@/types/tour';

export function TourItineraryTimeline({
  itinerary,
}: {
  itinerary?: ItineraryDay[];
  locale: 'en' | 'kn';
}) {
  const t = useTranslations('tour');

  const days = itinerary ?? [];
  const [expandedDays, setExpandedDays] = useState<number[]>(() =>
    days.slice(0, 3).map((d) => d.day)
  );

  if (!days.length) return null;

  const allExpanded = days.every((d) => expandedDays.includes(d.day));

  const toggleDay = (dayNumber: number) => {
    setExpandedDays((current) =>
      current.includes(dayNumber)
        ? current.filter((d) => d !== dayNumber)
        : [...current, dayNumber]
    );
  };

  const toggleAll = () => {
    if (allExpanded) {
      setExpandedDays([]);
    } else {
      setExpandedDays(days.map((d) => d.day));
    }
  };

  return (
    <section
      id="itinerary"
      aria-labelledby="itinerary-heading"
      className="scroll-mt-36"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="itinerary-heading"
            className="font-display text-2xl font-semibold text-himalaya-900 sm:text-3xl"
          >
            {t('itinerary')}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {t('duration', {
              days: days.length,
              nights: Math.max(0, days.length - 1),
            })}
          </p>
        </div>

        <button
          type="button"
          onClick={toggleAll}
          aria-expanded={allExpanded}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-himalaya-900 shadow-sm transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[#8C3B2B]/40 hover:bg-[#FAF8F5] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
        >
          <ChevronsDownUp className="h-4 w-4 text-[#8C3B2B]" aria-hidden="true" />
          <span>{allExpanded ? t('collapse_all') : t('expand_all')}</span>
        </button>
      </div>

      <ol className="relative space-y-4 before:absolute before:bottom-6 before:left-4 before:top-6 before:w-px before:border-l-2 before:border-dashed before:border-[#8C3B2B]/30 sm:before:left-5">
        {days.map((day, idx) => {
          const isOpen = expandedDays.includes(day.day);
          const panelId = `itinerary-day-panel-${day.day}-${idx}`;
          const paddedDay = String(day.day).padStart(2, '0');
          const mealsText =
            Array.isArray(day.meals) && day.meals.length > 0
              ? day.meals.join(', ')
              : null;

          return (
            <li key={`${day.day}-${idx}`} className="relative pl-11 sm:pl-14">
              <span
                aria-hidden="true"
                className={`absolute left-0 top-4 flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold tabular-nums transition-colors duration-150 sm:h-10 sm:w-10 ${
                  isOpen
                    ? 'border-[#8C3B2B] bg-[#8C3B2B] text-white shadow-sm'
                    : 'border-black/15 bg-white text-himalaya-900'
                }`}
              >
                {paddedDay}
              </span>

              <div className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition-colors duration-150 hover:border-black/15">
                <button
                  type="button"
                  onClick={() => toggleDay(day.day)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="flex min-h-14 w-full items-start justify-between gap-3 px-4 py-3.5 text-left transition-colors duration-150 hover:bg-[#FAF8F5]/70 active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8C3B2B] sm:px-5 sm:py-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-full bg-[#8C3B2B]/10 px-2.5 py-0.5 text-xs font-bold text-[#8C3B2B]">
                        {t('day_badge', { day: paddedDay })}
                      </span>

                      {day.stayLocation && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-black/5 bg-[#EEF3F7] px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          <BedDouble className="h-3 w-3 shrink-0 text-himalaya-700" aria-hidden="true" />
                          <span>
                            {t('stay')}: {day.stayLocation}
                          </span>
                        </span>
                      )}

                      {mealsText && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-black/5 bg-amber-50/90 px-2.5 py-0.5 text-xs font-medium text-amber-900">
                          <Utensils className="h-3 w-3 shrink-0 text-amber-700" aria-hidden="true" />
                          <span>
                            {t('meals')}: {mealsText}
                          </span>
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 font-display text-base font-semibold leading-snug text-himalaya-900 sm:text-lg">
                      {day.title}
                    </h3>
                  </div>

                  <span
                    aria-hidden="true"
                    className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/5 bg-[#FAF8F5] text-slate-600"
                  >
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                        isOpen ? 'rotate-180' : 'rotate-0'
                      }`}
                    />
                  </span>
                </button>

                <div
                  id={panelId}
                  className={`grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="border-t border-black/5 px-4 pb-4 pt-3 text-sm leading-relaxed text-slate-700 sm:px-5 sm:pb-5">
                      {day.description && <p>{day.description}</p>}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
