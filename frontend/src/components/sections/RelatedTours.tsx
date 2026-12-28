import { getTranslations } from 'next-intl/server';
import type { Tour } from '@/types/tour';
import { TourCard } from '@/components/ui/TourCard';

export async function RelatedTours({
  tours,
  locale,
}: {
  tours: Tour[];
  locale: 'en' | 'kn';
}) {
  const activeTours = tours.filter((tour) => tour.active !== false);
  if (activeTours.length === 0) return null;

  const t = await getTranslations({ locale, namespace: 'sections' });

  return (
    <section
      aria-labelledby="related-tours-heading"
      className="mx-auto max-w-7xl border-t border-slate-200 px-4 py-12 sm:px-6 md:px-12"
    >
      <div className="mb-8 max-w-2xl">
        <h2
          id="related-tours-heading"
          className="font-display text-2xl font-semibold text-himalaya-900 sm:text-3xl"
        >
          {t('related_tours')}
        </h2>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          {t('related_tours_subtitle')}
        </p>
      </div>

      <div
        className={`grid grid-cols-2 gap-3 sm:gap-5 lg:gap-6 ${
          activeTours.length === 1
            ? 'lg:grid-cols-1'
            : activeTours.length === 2
              ? 'lg:grid-cols-2'
              : 'lg:grid-cols-3'
        }`}
      >
        {activeTours.map((tour, index) => {
          const isOddTrailing =
            activeTours.length % 2 === 1 && index === activeTours.length - 1;
          return (
            <div
              key={tour.slug}
              className={
                isOddTrailing
                  ? 'col-span-2 min-w-0 lg:col-span-1'
                  : 'min-w-0'
              }
            >
              <TourCard tour={tour} index={index} priority={false} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
