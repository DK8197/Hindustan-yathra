import { Award, MapPin, MessageCircle, ShieldCheck, Star, TrainFront } from 'lucide-react';
import { Link } from '@/i18n/routing';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919060085635';

const credentials = [
  {
    key: 'rating',
    icon: Star,
    accent: 'gold' as const,
    title: {
      en: '4.9★ Google Rated',
      kn: '4.9★ Google ರೇಟಿಂಗ್',
    },
    description: {
      en: '140+ Verified Reviews from Hubballi & North Karnataka families',
      kn: 'ಹುಬ್ಬಳ್ಳಿ ಮತ್ತು ಉತ್ತರ ಕರ್ನಾಟಕದ ಕುಟುಂಬಗಳಿಂದ 140+ ಪರಿಶೀಲಿಸಿದ ವಿಮರ್ಶೆಗಳು',
    },
  },
  {
    key: 'govt',
    icon: Award,
    accent: 'terracotta' as const,
    title: {
      en: 'Govt. Recognized',
      kn: 'ಸರ್ಕಾರದಿಂದ ಮಾನ್ಯತೆ',
    },
    description: {
      en: 'Approved by Department of Tourism, Govt. of Karnataka',
      kn: 'ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ಪ್ರವಾಸೋದ್ಯಮ ಇಲಾಖೆಯಿಂದ ಅನುಮೋದಿತ ಸಂಸ್ಥೆ',
    },
  },
  {
    key: 'iso',
    icon: ShieldCheck,
    accent: 'terracotta' as const,
    title: {
      en: 'ISO Certified Quality',
      kn: 'ISO ಪ್ರಮಾಣಿತ ಗುಣಮಟ್ಟ',
    },
    description: {
      en: 'Standardized safety, vetted hotels & transparent pricing',
      kn: 'ಪ್ರಮಾಣಿತ ಸುರಕ್ಷತೆ, ಆಯ್ದ ಹೋಟೆಲ್‌ಗಳು ಮತ್ತು ಪಾರದರ್ಶಕ ಬೆಲೆ',
    },
  },
  {
    key: 'irctc',
    icon: TrainFront,
    accent: 'gold' as const,
    title: {
      en: 'Authorized IRCTC Partner',
      kn: 'ಅಧಿಕೃತ IRCTC ಪಾಲುದಾರ',
    },
    description: {
      en: 'Confirmed group rail & flight ticketing assistance',
      kn: 'ಖಚಿತ ಗುಂಪು ರೈಲು ಮತ್ತು ವಿಮಾನ ಟಿಕೆಟ್ ಬುಕ್ಕಿಂಗ್ ಸಹಾಯ',
    },
  },
] as const;

export function HubballiCredentialsSection({ locale }: { locale: 'en' | 'kn' }) {
  const isKannada = locale === 'kn';
  const whatsappText = encodeURIComponent(
    isKannada
      ? 'ನಮಸ್ಕಾರ ಹಿಂದೂಸ್ತಾನ್ ಯಾತ್ರಾ, ಹುಬ್ಬಳ್ಳಿಯಿಂದ ಗುಂಪು ಪ್ರವಾಸದ ಬಗ್ಗೆ ಮಾಹಿತಿ ಬೇಕಾಗಿದೆ.'
      : 'Hi Hindustan Yatra, I would like details on group tour packages from Hubballi.'
  );

  return (
    <section
      id="home-intro"
      aria-labelledby="home-intro-heading"
      className="bg-gradient-to-b from-[#EEF3F7] via-[#D6E2EB]/45 to-[#FAF8F5] px-6 py-16 md:px-12"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Column: SEO-Rich Narrative & Local Hub */}
        <div className="lg:col-span-6">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border border-[#8C3B2B]/20 bg-[#8C3B2B]/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#8C3B2B] ${
              isKannada ? 'font-kannada' : ''
            }`}
          >
            <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            <span>
              {isKannada
                ? '2018 ರಿಂದ ಹುಬ್ಬಳ್ಳಿ-ಧಾರವಾಡದಲ್ಲಿ ವಿಶ್ವಾಸಾರ್ಹ'
                : 'TRUSTED IN HUBLI-DHARWAD SINCE 2018'}
            </span>
          </span>

          <h2
            id="home-intro-heading"
            className={`mt-4 font-display text-3xl font-semibold leading-tight tracking-tight text-[#1E293B] md:text-4xl ${
              isKannada ? 'font-kannada' : ''
            }`}
          >
            {isKannada
              ? 'ಹುಬ್ಬಳ್ಳಿ ವಿಮಾನ ನಿಲ್ದಾಣ (HBX) ಮತ್ತು UBL ಮೂಲಕ ಗುಂಪು ಪ್ರವಾಸ ಪ್ಯಾಕೇಜ್‌ಗಳು'
              : 'Group Tour Packages from Hubballi via Hubli Airport (HBX) & UBL'}
          </h2>

          <div className="mt-5 space-y-4 text-base leading-relaxed text-[#1E293B]">
            <p>
              {isKannada
                ? 'ಹುಬ್ಬಳ್ಳಿಯ ಕೊಪ್ಪಿಕರ್ ರಸ್ತೆಯ ಸ್ಯಾಟಲೈಟ್ ಕಾಂಪ್ಲೆಕ್ಸ್ (#123, 3ನೇ ಮಹಡಿ, 580020) ನಲ್ಲಿರುವ ನಮ್ಮ ಕಚೇರಿಯಲ್ಲಿ ನೇರ ಸಮಾಲೋಚನೆಗಳೊಂದಿಗೆ, ಕುಟುಂಬಗಳು ಮತ್ತು ಹಿರಿಯ ನಾಗರಿಕರಿಗಾಗಿ ಯಾತ್ರೆಗಳು, ಕಸ್ಟಮೈಸ್ ಮಾಡಿದ ರಜೆಗಳು ಹಾಗೂ ಅಂತರರಾಷ್ಟ್ರೀಯ ಪ್ರವಾಸಗಳನ್ನು 2018 ರಿಂದ ಆಯೋಜಿಸುತ್ತಿದ್ದೇವೆ.'
                : 'Visit our office at #123, 3rd Floor, Satellite Complex, Koppikar Road, Hubballi (580020) for walk-in consultations. Since 2018, our local team has helped Hubli-Dharwad families, senior citizens, and corporate groups plan comfortable, transparent journeys.'}
            </p>
            <p>
              {isKannada
                ? 'ಹುಬ್ಬಳ್ಳಿ ವಿಮಾನ ನಿಲ್ದಾಣ (HBX) ಮತ್ತು ಎಸ್‌ಎಸ್‌ಎಸ್ ಹುಬ್ಬಳ್ಳಿ ಜಂಕ್ಷನ್ (UBL) ನಿಂದ ಸುಗಮ ವಿಮಾನ ಹಾಗೂ ರೈಲು ಸಂಪರ್ಕಗಳೊಂದಿಗೆ ಕಾಶಿ, ಚಾರ್‌ಧಾಮ್, ಅಯೋಧ್ಯಾ, ದುಬೈ, ವಿಯೆಟ್ನಾಂ ಮತ್ತು ಶ್ರೀಲಂಕಾ ಪ್ರವಾಸಗಳಿಗೆ ವಸತಿ, ಸಾರಿಗೆ ಮತ್ತು ವೀಸಾ ಸಹಾಯ ಸೇರಿದಂತೆ ಸಂಪೂರ್ಣ ವ್ಯವಸ್ಥೆ ಮಾಡುತ್ತೇವೆ.'
                : 'Enjoy seamless departures connected via Hubli Airport (HBX) and SSS Hubballi Junction (UBL). From Kashi, Chardham, and Ayodhya yatras to international tours across Dubai, Vietnam, Sri Lanka, and Thailand, we handle flights, IRCTC rail reservations, hotels, and visa guidance end to end.'}
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#8C3B2B] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-[background-color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[#9A4434] hover:shadow-md active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] focus-visible:ring-offset-2"
            >
              <MapPin aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>
                {isKannada ? 'ಕೊಪ್ಪಿಕರ್ ರಸ್ತೆ ಕಚೇರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ' : 'Visit Koppikar Road Office'}
              </span>
            </Link>

            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#8C3B2B]/40 bg-white px-6 py-3 text-sm font-semibold text-[#8C3B2B] shadow-sm transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[#8C3B2B] hover:bg-[#FAF8F5] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] focus-visible:ring-offset-2"
            >
              <MessageCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{isKannada ? 'WhatsApp ನಲ್ಲಿ ಚಾಟ್ ಮಾಡಿ' : 'Chat on WhatsApp'}</span>
            </a>
          </div>
        </div>

        {/* Right Column: 2x2 Credential Bento Cards */}
        <ul
          aria-label={isKannada ? 'ಹಿಂದೂಸ್ತಾನ್ ಯಾತ್ರಾ ವಿಶ್ವಾಸಾರ್ಹತೆಗಳು' : 'Hindustan Yatra credentials'}
          className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-6"
        >
          {credentials.map((item) => {
            const Icon = item.icon;
            const isGold = item.accent === 'gold';

            return (
              <li
                key={item.key}
                className="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-6"
              >
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${
                    isGold
                      ? 'bg-[#C89B3C]/15 text-[#8A6414]'
                      : 'bg-[#8C3B2B]/10 text-[#8C3B2B]'
                  }`}
                >
                  <Icon
                    aria-hidden="true"
                    className={`h-4 w-4 sm:h-5 sm:w-5 ${item.key === 'rating' ? 'fill-[#C89B3C] text-[#C89B3C]' : ''}`}
                  />
                </div>

                <h3
                  className={`mt-3 font-display text-sm font-semibold leading-snug text-[#1E293B] sm:mt-4 sm:text-lg ${
                    isKannada ? 'font-kannada' : ''
                  }`}
                >
                  {item.title[locale]}
                </h3>

                <p className="mt-1.5 text-xs leading-relaxed text-[#1E293B]/85 sm:mt-2 sm:text-sm">
                  {item.description[locale]}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
