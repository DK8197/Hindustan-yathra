'use client';

import { useState } from 'react';
import { ChevronDown, MapPin } from 'lucide-react';
import { Link } from '@/i18n/routing';

export type HomeFaqCategoryKey =
  | 'local_trust'
  | 'hubli_departures'
  | 'pilgrimage'
  | 'international_visas'
  | 'pricing_booking';

export interface HomeFaqItem {
  id: string;
  category: HomeFaqCategoryKey;
  question: string;
  answer: string;
}

export interface HomeFaqCategoryOption {
  key: 'all' | HomeFaqCategoryKey;
  label: string;
}

interface HomeFaqSectionProps {
  locale: 'en' | 'kn';
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  categories: HomeFaqCategoryOption[];
  items: HomeFaqItem[];
}

export function HomeFaqSection({
  locale,
  eyebrow,
  title,
  subtitle,
  ctaLabel,
  categories,
  items,
}: HomeFaqSectionProps) {
  const isKannada = locale === 'kn';
  const [activeCategory, setActiveCategory] = useState<'all' | HomeFaqCategoryKey>('all');

  return (
    <section
      id="home-faq"
      aria-labelledby="home-faq-heading"
      className="bg-[#EEF3F7]/75 px-6 py-16 md:px-12 md:py-20"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border border-[#8C3B2B]/20 bg-[#8C3B2B]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#8C3B2B] ${
                isKannada ? 'font-kannada' : ''
              }`}
            >
              <MapPin aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{eyebrow}</span>
            </span>

            <h2
              id="home-faq-heading"
              className={`mt-4 font-display text-2xl font-semibold tracking-tight text-[#1E293B] md:text-4xl ${
                isKannada ? 'font-kannada' : ''
              }`}
            >
              {title}
            </h2>

            <p className="mt-2.5 text-base leading-relaxed text-[#1E293B]/85">
              {subtitle}
            </p>
          </div>

          <Link
            href="/contact"
            className="inline-flex min-h-11 shrink-0 items-center justify-center self-start rounded-full bg-[#8C3B2B] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#9A4434] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] focus-visible:ring-offset-2"
          >
            {ctaLabel}
          </Link>
        </div>

        {/* Category filter tabs; all 12 items stay mounted in the SSR DOM for crawlers */}
        <div
          role="group"
          aria-label={isKannada ? 'FAQ ವಿಭಾಗಗಳು' : 'FAQ categories'}
          className="mt-8 flex flex-wrap gap-2"
        >
          {categories.map((cat) => {
            const isActive = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveCategory(cat.key)}
                className={`min-h-10 rounded-full px-4 py-2 text-xs font-semibold transition-[background-color,color,border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] sm:text-sm ${
                  isKannada ? 'font-kannada' : ''
                } ${
                  isActive
                    ? 'bg-[#8C3B2B] text-white shadow-sm'
                    : 'border border-slate-200/80 bg-white text-slate-800 hover:border-[#8C3B2B]/40 hover:text-[#8C3B2B]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid grid-cols-2 items-start gap-3 sm:gap-4">
          {items.map((item, index) => {
            const isVisible =
              activeCategory === 'all' || item.category === activeCategory;

            return (
              <details
                key={item.id}
                open={index < 2}
                className={`group min-w-0 rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-[border-color,box-shadow] duration-200 open:border-[#8C3B2B]/45 open:shadow-md ${
                  isVisible ? 'block' : 'hidden'
                }`}
              >
                <summary className="flex cursor-pointer list-none items-start justify-between gap-2 px-3 py-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8C3B2B] sm:items-center sm:gap-4 sm:px-6 sm:py-5 [&::-webkit-details-marker]:hidden">
                  <h3
                    id={`home-faq-question-${index + 1}`}
                    className={`font-display text-xs font-semibold leading-snug text-[#1E293B] sm:text-base md:text-lg ${
                      isKannada ? 'font-kannada' : ''
                    }`}
                  >
                    {item.question}
                  </h3>
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EEF3F7] text-[#8C3B2B] transition-transform duration-200 group-open:rotate-180 sm:h-8 sm:w-8">
                    <ChevronDown aria-hidden="true" className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </span>
                </summary>

                <div className="border-t border-slate-100 px-3 pb-3.5 pt-2.5 sm:px-6 sm:pb-5 sm:pt-3.5">
                  <p className="text-xs leading-relaxed text-slate-700 sm:text-sm md:text-base">
                    {item.answer}
                  </p>
                </div>
              </details>
            );
          })}
        </div>
      </div>
    </section>
  );
}
