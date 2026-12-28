'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { FAQItem } from '@/types/tour';

export function TourFAQ({ faqs = [] }: { faqs?: FAQItem[] }) {
  const t = useTranslations('tour');
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (!faqs.length) return null;

  return (
    <section id="faqs" aria-labelledby="faqs-heading" className="scroll-mt-36">
      <h2
        id="faqs-heading"
        className="font-display text-2xl font-semibold text-himalaya-900 sm:text-3xl"
      >
        {t('faq')}
      </h2>

      <div className="mt-6 divide-y divide-black/10 overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
        {faqs.map((faq, i) => {
          const isOpen = openIndex === i;
          const answerId = `tour-faq-answer-${i}`;

          return (
            <div key={i}>
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : i)}
                className="group flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-150 hover:bg-[#FAF8F5]/70 active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8C3B2B]"
                aria-expanded={isOpen}
                aria-controls={answerId}
              >
                <span className="font-semibold leading-snug text-himalaya-900">
                  {faq.question}
                </span>

                <span
                  aria-hidden="true"
                  className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-black/10 bg-[#FAF8F5] text-himalaya-900"
                >
                  <span className="h-0.5 w-3 rounded-full bg-current" />
                  <span
                    className={`absolute h-3 w-0.5 rounded-full bg-current transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
                      isOpen ? 'rotate-90 scale-y-0' : 'rotate-0 scale-y-100'
                    }`}
                  />
                </span>
              </button>

              <div
                id={answerId}
                className={`grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
                  isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="px-5 pb-5 pt-0.5 text-sm leading-relaxed text-slate-600">
                    {faq.answer}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
