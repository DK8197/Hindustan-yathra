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
      <div className="mt-6 space-y-4">
        {reviews.map((review) => (
          <article
            key={review.id}
            className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold text-himalaya-900">
                {review.author}
              </span>
              <span
                role="img"
                className="flex items-center gap-1 text-[#C89B3C]"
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
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {review.comment}
            </p>
            {review.date && (
              <time
                dateTime={review.date}
                className="mt-3 block text-xs text-slate-500"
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
