'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { useTranslations } from 'next-intl';

type Props = {
  inclusions?: {
    en: string[];
    kn: string[];
  };
  exclusions?: {
    en: string[];
    kn: string[];
  };
  locale: 'en' | 'kn';
};

export function TourInclusionsExclusions({
  inclusions,
  exclusions,
  locale,
}: Props) {
  const t = useTranslations('tour');
  const shouldReduceMotion = useReducedMotion();
  const includedItems = inclusions?.[locale] ?? [];
  const excludedItems = exclusions?.[locale] ?? [];

  const [mobileTab, setMobileTab] = useState<'included' | 'excluded'>(
    includedItems.length > 0 ? 'included' : 'excluded'
  );

  if (includedItems.length === 0 && excludedItems.length === 0) return null;

  const hasBoth = includedItems.length > 0 && excludedItems.length > 0;

  return (
    <section
      id="inclusions"
      aria-labelledby="inclusions-heading"
      className="scroll-mt-36"
    >
      <h2 id="inclusions-heading" className="sr-only">
        {t('inclusions')} &amp; {t('exclusions')}
      </h2>

      {/* Mobile Segmented Control (< md) */}
      <div className="md:hidden">
        {hasBoth && (
          <div
            role="tablist"
            aria-label={`${t('inclusions')} / ${t('exclusions')}`}
            className="mb-4 grid grid-cols-2 gap-1 rounded-2xl border border-black/10 bg-[#EEF3F7] p-1"
          >
            {(
              [
                {
                  key: 'included' as const,
                  label: t('included_tab', { count: includedItems.length }),
                },
                {
                  key: 'excluded' as const,
                  label: t('excluded_tab', { count: excludedItems.length }),
                },
              ] as const
            ).map((tab) => {
              const active = mobileTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMobileTab(tab.key)}
                  className={`relative flex min-h-11 items-center justify-center rounded-xl px-3 py-2 text-sm font-semibold transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] ${
                    active ? 'text-[#1E293B]' : 'text-slate-600'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="tour-inclusions-mobile-tab"
                      aria-hidden="true"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: 'spring', duration: 0.32, bounce: 0.12 }
                      }
                      className="absolute inset-0 rounded-xl border border-black/5 bg-white shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
          {mobileTab === 'included' && includedItems.length > 0 && (
            <div role="tabpanel">
              <h3 className="mb-4 font-display text-xl font-semibold text-himalaya-900">
                {t('inclusions')}
              </h3>
              <ul className="space-y-3">
                {includedItems.map((item, index) => (
                  <li key={index} className="flex items-start gap-3 text-sm leading-relaxed text-slate-700">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(mobileTab === 'excluded' || includedItems.length === 0) &&
            excludedItems.length > 0 && (
              <div role="tabpanel">
                <h3 className="mb-4 font-display text-xl font-semibold text-himalaya-900">
                  {t('exclusions')}
                </h3>
                <ul className="space-y-3">
                  {excludedItems.map((item, index) => (
                    <li key={index} className="flex items-start gap-3 text-sm leading-relaxed text-slate-600">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 ring-1 ring-slate-200/80">
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
        </div>
      </div>

      {/* Desktop Side-by-Side Comparison Cards (rendered in DOM for SEO & crawlers) */}
      <div className="hidden gap-6 md:grid md:grid-cols-2">
        {includedItems.length > 0 && (
          <div className="rounded-3xl border border-emerald-200/70 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-2 border-b border-black/5 pb-3.5">
              <h3 className="font-display text-xl font-semibold text-himalaya-900">
                {t('inclusions')}
              </h3>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200/80">
                {includedItems.length}
              </span>
            </div>

            <ul className="space-y-3.5">
              {includedItems.map((item, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 text-sm leading-relaxed text-slate-700"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {excludedItems.length > 0 && (
          <div className="rounded-3xl border border-black/10 bg-[#FAF8F5] p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-2 border-b border-black/5 pb-3.5">
              <h3 className="font-display text-xl font-semibold text-himalaya-900">
                {t('exclusions')}
              </h3>
              <span className="rounded-full bg-slate-200/70 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                {excludedItems.length}
              </span>
            </div>

            <ul className="space-y-3.5">
              {excludedItems.map((item, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 text-sm leading-relaxed text-slate-600"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-slate-500 ring-1 ring-slate-200/90">
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
