import { Compass, FileCheck2, SlidersHorizontal } from 'lucide-react';

export interface TravelTermItem {
  key: 'pilgrimage' | 'customized' | 'visa';
  term: string;
  definition: string;
}

const iconMap = {
  pilgrimage: Compass,
  customized: SlidersHorizontal,
  visa: FileCheck2,
} as const;

export function TravelPlanningTermsSection({
  locale,
  terms,
}: {
  locale: 'en' | 'kn';
  terms: TravelTermItem[];
}) {
  const isKannada = locale === 'kn';

  return (
    <section
      id="travel-terms"
      aria-labelledby="travel-terms-heading"
      className="bg-gradient-to-b from-[#FAF8F5] via-[#EEF3F7] to-[#D6E2EB]/45 px-4 py-14 sm:px-6 sm:py-16 md:px-12"
    >
      <div className="mx-auto max-w-7xl rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-sm backdrop-blur-sm sm:p-8 md:p-10">
        <div className="max-w-2xl">
          <h2
            id="travel-terms-heading"
            className={`font-display text-2xl font-semibold tracking-tight text-[#1E293B] md:text-3xl ${
              isKannada ? 'font-kannada' : ''
            }`}
          >
            {isKannada ? 'ಪ್ರವಾಸ ಯೋಜನೆಗೆ ಸಂಬಂಧಿಸಿದ ಪದಗಳು' : 'Travel Planning Terms'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#1E293B]/80 sm:text-base">
            {isKannada
              ? 'ಬುಕಿಂಗ್ ಮಾಡುವ ಮೊದಲು ನಮ್ಮ ಪ್ರವಾಸ ಪ್ರಕಾರಗಳು ಮತ್ತು ವೀಸಾ ಮಾರ್ಗದರ್ಶನದ ಸ್ಪಷ್ಟ ವಿವರಗಳು.'
              : 'Clear definitions for our pilgrimage departures, customized itineraries, and visa assistance policy.'}
          </p>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 md:grid-cols-3 md:gap-6">
          {terms.map(({ key, term, definition }) => {
            const Icon = iconMap[key];
            return (
              <div
                key={key}
                className="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm transition-shadow duration-200 hover:shadow-md last:col-span-2 sm:p-6 md:last:col-span-1"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8C3B2B]/10 text-[#8C3B2B] sm:h-10 sm:w-10">
                  <Icon aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <dt
                  className={`mt-3 font-display text-sm font-semibold leading-snug text-[#1E293B] sm:mt-4 sm:text-lg ${
                    isKannada ? 'font-kannada' : ''
                  }`}
                >
                  {term}
                </dt>
                <dd className="mt-1.5 flex-1 text-xs leading-relaxed text-[#1E293B]/85 sm:mt-2 sm:text-sm md:text-base">
                  {definition}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
