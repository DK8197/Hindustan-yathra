import { Award, Building2, Plane, ShieldCheck, Star, TrainFront } from 'lucide-react';

const trustHighlights = [
  {
    key: 'iso',
    icon: ShieldCheck,
    accent: 'terracotta' as const,
    title: {
      en: 'ISO 9001:2015 Certified Quality',
      kn: 'ISO 9001:2015 ಪ್ರಮಾಣಿತ ಗುಣಮಟ್ಟ',
    },
    description: {
      en: 'Founded in 2018, Hindustan Yatra delivers transparent pricing, vetted hotels, and structured itineraries for families and senior citizens.',
      kn: '2018 ರಲ್ಲಿ ಸ್ಥಾಪಿತವಾದ ಹಿಂದೂಸ್ತಾನ್ ಯಾತ್ರಾ ಪಾರದರ್ಶಕ ಬೆಲೆ, ಉತ್ತಮ ವಸತಿ ಮತ್ತು ಸುರಕ್ಷಿತ ಪ್ರವಾಸ ವ್ಯವಸ್ಥೆಗಳನ್ನು ಒದಗಿಸುತ್ತದೆ.',
    },
  },
  {
    key: 'karnataka',
    icon: Award,
    accent: 'terracotta' as const,
    title: {
      en: 'Karnataka Tourism Recognized',
      kn: 'ಕರ್ನಾಟಕ ಪ್ರವಾಸೋದ್ಯಮ ಮಾನ್ಯತೆ',
    },
    description: {
      en: 'Officially recognized by the Department of Tourism, Government of Karnataka for dependable domestic and international tour operations.',
      kn: 'ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ಪ್ರವಾಸೋದ್ಯಮ ಇಲಾಖೆಯಿಂದ ಅಧಿಕೃತವಾಗಿ ಮಾನ್ಯತೆ ಪಡೆದ ವಿಶ್ವಾಸಾರ್ಹ ಟೂರ್ ಆಪರೇಟರ್.',
    },
  },
  {
    key: 'irctc',
    icon: TrainFront,
    accent: 'gold' as const,
    title: {
      en: 'Authorized IRCTC Partner & Ticketing',
      kn: 'ಅಧಿಕೃತ IRCTC ಪಾಲುದಾರ ಮತ್ತು ಟಿಕೆಟಿಂಗ್',
    },
    description: {
      en: 'Registered IRCTC agent (IRCTC-AGT-6119) handling flight bookings, railway reservations, and group departures from SSS Hubballi Junction (UBL).',
      kn: 'ಅಧಿಕೃತ IRCTC ಏಜೆಂಟ್ (IRCTC-AGT-6119) — ವಿಮಾನ ಮತ್ತು ರೈಲು ಬುಕ್ಕಿಂಗ್ ಹಾಗೂ ಎಸ್‌ಎಸ್‌ಎಸ್ ಹುಬ್ಬಳ್ಳಿ ಜಂಕ್ಷನ್ (UBL) ನಿಂದ ಗುಂಪು ಪ್ರವಾಸಗಳು.',
    },
  },
  {
    key: 'hbx',
    icon: Plane,
    accent: 'terracotta' as const,
    title: {
      en: 'Departures via Hubli Airport (HBX) & UBL',
      kn: 'ಹುಬ್ಬಳ್ಳಿ ವಿಮಾನ ನಿಲ್ದಾಣ (HBX) ಮತ್ತು UBL ಸಂಪರ್ಕ',
    },
    description: {
      en: 'Seamless domestic pilgrimage packages (Kashi, Chardham, Ayodhya) and international group tours (Dubai, Vietnam, Sri Lanka, Thailand) from Hubballi.',
      kn: 'ಹುಬ್ಬಳ್ಳಿಯಿಂದ ಕಾಶಿ, ಚಾರ್‌ಧಾಮ್, ಅಯೋಧ್ಯಾ ಯಾತ್ರೆಗಳು ಹಾಗೂ ದುಬೈ, ವಿಯೆಟ್ನಾಂ, ಶ್ರೀಲಂಕಾ, ಥೈಲ್ಯಾಂಡ್ ಅಂತರರಾಷ್ಟ್ರೀಯ ಗುಂಪು ಪ್ರವಾಸಗಳು.',
    },
  },
  {
    key: 'office',
    icon: Building2,
    accent: 'terracotta' as const,
    title: {
      en: 'Koppikar Road, Hubballi 580020 Office',
      kn: 'ಕೊಪ್ಪಿಕರ್ ರಸ್ತೆ, ಹುಬ್ಬಳ್ಳಿ 580020 ಕಚೇರಿ',
    },
    description: {
      en: 'Meet our local travel specialists in person at #123, 3rd Floor, Satellite Complex, Koppikar Road, Hubballi, Karnataka 580020 for customized holidays & corporate travel.',
      kn: '#123, 3ನೇ ಮಹಡಿ, ಸ್ಯಾಟಲೈಟ್ ಕಾಂಪ್ಲೆಕ್ಸ್, ಕೊಪ್ಪಿಕರ್ ರಸ್ತೆ, ಹುಬ್ಬಳ್ಳಿ 580020 ಕಚೇರಿಯಲ್ಲಿ ನೇರ ಸಮಾಲೋಚನೆ ಮತ್ತು ಕಸ್ಟಮ್ ಪ್ರವಾಸ ಯೋಜನೆ.',
    },
  },
  {
    key: 'reviews',
    icon: Star,
    accent: 'gold' as const,
    title: {
      en: '4.9★ Google Rating (140+ Verified Reviews)',
      kn: '4.9★ Google ರೇಟಿಂಗ್ (140+ ಪರಿಶೀಲಿಸಿದ ವಿಮರ್ಶೆಗಳು)',
    },
    description: {
      en: 'Trusted by thousands of travellers across Hubli-Dharwad and North Karnataka for South Indian hospitality and personal coordinator support.',
      kn: 'ಹುಬ್ಬಳ್ಳಿ-ಧಾರವಾಡ ಮತ್ತು ಉತ್ತರ ಕರ್ನಾಟಕದ ಸಾವಿರಾರು ಪ್ರಯಾಣಿಕರ ವಿಶ್ವಾಸ ಗಳಿಸಿದ ಸೇವೆ.',
    },
  },
] as const;

export function WhyUs({ locale }: { locale: 'en' | 'kn' }) {
  const isKannada = locale === 'kn';

  return (
    <section
      id="why-hindustan-yatra"
      aria-labelledby="why-hindustan-yatra-heading"
      className="bg-[#EEF3F7]/70 px-6 py-16 md:px-12 md:py-20"
    >
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <h2
            id="why-hindustan-yatra-heading"
            className={`font-display text-3xl font-semibold tracking-tight text-[#1E293B] md:text-4xl ${
              isKannada ? 'font-kannada' : ''
            }`}
          >
            {isKannada
              ? 'ಹುಬ್ಬಳ್ಳಿಯಲ್ಲಿ ಹಿಂದೂಸ್ತಾನ್ ಯಾತ್ರಾವನ್ನು ಏಕೆ ಆರಿಸಬೇಕು'
              : 'Why Choose Hindustan Yatra in Hubballi'}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#1E293B]/85">
            {isKannada
              ? '2018 ರಿಂದ ಹುಬ್ಬಳ್ಳಿ-ಧಾರವಾಡದಿಂದ ಯಾತ್ರಾ, ಕುಟುಂಬ, ಕಾರ್ಪೊರೇಟ್ ಮತ್ತು ಅಂತರರಾಷ್ಟ್ರೀಯ ಗುಂಪು ಪ್ರವಾಸಗಳನ್ನು ಆಯೋಜಿಸುತ್ತಿದ್ದೇವೆ.'
              : 'An ISO Certified, Karnataka Tourism recognized, and IRCTC authorized travel agency on Koppikar Road, Hubballi (580020) serving Hubli-Dharwad travellers since 2018.'}
          </p>
        </div>

        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {trustHighlights.map((item) => {
            const Icon = item.icon;
            const isGold = item.accent === 'gold';
            return (
              <li
                key={item.key}
                className="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-shadow duration-200 hover:shadow-md"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    isGold
                      ? 'bg-[#C89B3C]/15 text-[#8A6414]'
                      : 'bg-[#8C3B2B]/10 text-[#8C3B2B]'
                  }`}
                >
                  <Icon
                    aria-hidden="true"
                    className={`h-5 w-5 ${item.key === 'reviews' ? 'fill-[#C89B3C] text-[#C89B3C]' : ''}`}
                  />
                </div>
                <h3
                  className={`mt-4 font-display text-lg font-semibold text-[#1E293B] ${
                    isKannada ? 'font-kannada' : ''
                  }`}
                >
                  {item.title[locale]}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#1E293B]/85">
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
