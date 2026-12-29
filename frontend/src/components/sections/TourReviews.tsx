import { useLocale, useTranslations } from 'next-intl';
import { Star } from 'lucide-react';
import type { Review } from '@/types/tour';

export function TourReviews({ reviews = [] }: { reviews?: Review[] }) {
  const t = useTranslations('tour');
  const locale = useLocale();

  if (!reviews.length) return null;

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="scroll-mt-36">
      <h2
        id="reviews-heading"
        className="font-display text-2xl font-semibold text-himalaya-900 sm:text-3xl"
      >
        {t('reviews')}
      </h2>
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {reviews.map((review) => (
          <article
            key={review.id}
            className="flex h-full flex-col justify-between rounded-2xl border border-black/8 bg-white p-5 shadow-xs transition-shadow duration-200 hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EEF3F7] text-sm font-bold text-[#1E293B]"
                  >
                    {(review.author || 'T').slice(0, 1).toUpperCase()}
                  </span>
                  <span className="truncate font-semibold text-himalaya-900">
                    {review.author}
                  </span>
                </div>
                <span
                  role="img"
                  className="flex shrink-0 items-center gap-0.5 tabular-nums text-[#C89B3C]"
                  aria-label={t('rating_out_of_five', {
                    rating: Math.max(0, Math.min(5, review.rating)),
                  })}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      aria-hidden="true"
                      key={i}
                      size={14}
                      className={
                        i < Math.max(0, Math.min(5, review.rating))
                          ? 'fill-[#C89B3C] text-[#C89B3C]'
                          : 'text-slate-300'
                      }
                    />
                  ))}
                </span>
              </div>
              <p
                className={`mt-3 line-clamp-4 py-0.5 text-sm text-neutral-600 ${
                  locale === 'kn' ? 'leading-[1.75]' : 'leading-relaxed'
                }`}
              >
                {review.comment}
              </p>
            </div>
            {review.date && (
              <time
                dateTime={review.date}
                className="mt-4 block text-xs tabular-nums text-slate-500"
              >
                {new Date(review.date).toLocaleDateString(locale)}
              </time>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
