import { ArrowRight, Building2, Globe2, Landmark, Users } from 'lucide-react';
import { Link } from '@/i18n/routing';

const categories = [
  {
    key: 'pilgrimage',
    query: 'pilgrimage',
    icon: Landmark,
    tag: {
      en: 'Departs from HBX / UBL',
      kn: 'HBX / UBL ನಿಂದ ನಿರ್ಗಮನ',
    },
    title: {
      en: 'Sacred Pilgrimage Yatras',
      kn: 'ಪವಿತ್ರ ತೀರ್ಥಯಾತ್ರೆಗಳು',
    },
    description: {
      en: 'Kashi, Chardham, Ayodhya & Tirupati group departures with senior-friendly pacing.',
      kn: 'ಹಿರಿಯ ನಾಗರಿಕ ಸ್ನೇಹಿ ವೇಗದೊಂದಿಗೆ ಕಾಶಿ, ಚಾರ್‌ಧಾಮ್, ಅಯೋಧ್ಯಾ ಮತ್ತು ತಿರುಪತಿ ಗುಂಪು ಯಾತ್ರೆಗಳು.',
    },
  },
  {
    key: 'international',
    query: 'international',
    icon: Globe2,
    tag: {
      en: 'Departs from HBX / BLR',
      kn: 'HBX / BLR ನಿಂದ ನಿರ್ಗಮನ',
    },
    title: {
      en: 'International Group Tours',
      kn: 'ಅಂತರರಾಷ್ಟ್ರೀಯ ಗುಂಪು ಪ್ರವಾಸಗಳು',
    },
    description: {
      en: 'All-inclusive fixed departures to Dubai, Vietnam, Sri Lanka & Thailand.',
      kn: 'ದುಬೈ, ವಿಯೆಟ್ನಾಂ, ಶ್ರೀಲಂಕಾ ಮತ್ತು ಥೈಲ್ಯಾಂಡ್‌ಗೆ ನಿಗದಿತ ದಿನಾಂಕದ ಅಂತರರಾಷ್ಟ್ರೀಯ ಪ್ರವಾಸಗಳು.',
    },
  },
  {
    key: 'family',
    query: 'family',
    icon: Users,
    tag: {
      en: 'Departs from HBX / UBL',
      kn: 'HBX / UBL ನಿಂದ ನಿರ್ಗಮನ',
    },
    title: {
      en: 'Customized Family Holidays',
      kn: 'ಕಸ್ಟಮೈಸ್ಡ್ ಕುಟುಂಬ ರಜೆಗಳು',
    },
    description: {
      en: 'Tailor-made Kerala, Kashmir, Himachal & Rajasthan itineraries around your dates.',
      kn: 'ನಿಮ್ಮ ದಿನಾಂಕಗಳಿಗೆ ಅನುಗುಣವಾಗಿ ಕೇರಳ, ಕಾಶ್ಮೀರ, ಹಿಮಾಚಲ ಮತ್ತು ರಾಜಸ್ಥಾನ ಪ್ರವಾಸ ಯೋಜನೆಗಳು.',
    },
  },
  {
    key: 'corporate',
    query: 'customized',
    icon: Building2,
    tag: {
      en: 'Hubli-Dharwad Corporate Desk',
      kn: 'ಹುಬ್ಬಳ್ಳಿ-ಧಾರವಾಡ ಕಾರ್ಪೊರೇಟ್ ಸೇವೆ',
    },
    title: {
      en: 'Corporate & MICE Travel',
      kn: 'ಕಾರ್ಪೊರೇಟ್ ಮತ್ತು MICE ಪ್ರವಾಸ',
    },
    description: {
      en: 'End-to-end logistics, flights, and hotel blocks for Hubli-Dharwad businesses.',
      kn: 'ಹುಬ್ಬಳ್ಳಿ-ಧಾರವಾಡ ಉದ್ಯಮಗಳಿಗೆ ವಿಮಾನ, ಹೋಟೆಲ್ ಮತ್ತು ಸಂಪೂರ್ಣ ಗುಂಪು ಪ್ರಯಾಣ ವ್ಯವಸ್ಥೆ.',
    },
  },
] as const;

export function HubliTourCategoriesSection({ locale }: { locale: 'en' | 'kn' }) {
  const isKannada = locale === 'kn';

  return (
    <section
      id="hubli-tour-categories"
      aria-labelledby="hubli-tour-categories-heading"
      className="bg-[#FAF8F5] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2
              id="hubli-tour-categories-heading"
              className={`font-display text-3xl font-semibold tracking-tight text-[#1E293B] md:text-4xl ${
                isKannada ? 'font-kannada' : ''
              }`}
            >
              {isKannada
                ? 'ಹುಬ್ಬಳ್ಳಿಯಿಂದ ಜನಪ್ರಿಯ ಪ್ರವಾಸ ವಿಭಾಗಗಳು'
                : 'Popular Tour Categories from Hubli'}
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-[#1E293B]/85">
              {isKannada
                ? 'ಧಾರ್ಮಿಕ ಯಾತ್ರೆಗಳು, ವಿದೇಶಿ ಗುಂಪು ಪ್ರವಾಸಗಳು ಮತ್ತು ಕುಟುಂಬ ರಜೆ ಪ್ಯಾಕೇಜ್‌ಗಳನ್ನು ಅನ್ವೇಷಿಸಿ.'
                : 'Explore departures tailored for Hubli-Dharwad travellers—from sacred Indian pilgrimages to guided international holidays.'}
            </p>
          </div>

          <Link
            href="/destinations"
            className="inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-[#8C3B2B] underline-offset-4 transition-colors hover:text-[#9A4434] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
          >
            <span>{isKannada ? 'ಎಲ್ಲಾ ಪ್ರವಾಸಗಳನ್ನು ನೋಡಿ' : 'View All Tour Packages'}</span>
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {categories.map((cat) => {
            const Icon = cat.icon;

            return (
              <article
                key={cat.key}
                className="group relative flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[#8C3B2B]/35 hover:shadow-md sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF3F7] text-[#8C3B2B] sm:h-10 sm:w-10">
                    <Icon aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <span className="rounded-full bg-[#C89B3C]/15 px-2 py-0.5 text-[10px] font-semibold text-[#7A5710] sm:px-2.5 sm:py-1 sm:text-[11px]">
                    {cat.tag[locale]}
                  </span>
                </div>

                <h3
                  className={`mt-3 font-display text-sm font-semibold leading-snug text-[#1E293B] sm:mt-4 sm:text-lg ${
                    isKannada ? 'font-kannada' : ''
                  }`}
                >
                  {cat.title[locale]}
                </h3>

                <p
                  className={`mt-1.5 line-clamp-3 py-0.5 text-xs text-[#1E293B]/85 sm:mt-2 sm:text-sm ${
                    isKannada ? 'leading-[1.75]' : 'leading-relaxed'
                  }`}
                >
                  {cat.description[locale]}
                </p>

                <div className="mt-auto pt-3.5 sm:pt-5">
                  <Link
                    href={{ pathname: '/destinations', query: { q: cat.query } }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#8C3B2B] transition-colors group-hover:text-[#9A4434] after:absolute after:inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] sm:gap-1.5 sm:text-sm"
                  >
                    <span>{isKannada ? 'ಪ್ಯಾಕೇಜ್‌ಗಳನ್ನು ನೋಡಿ' : 'Explore Packages'}</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 sm:h-4 sm:w-4"
                    />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
