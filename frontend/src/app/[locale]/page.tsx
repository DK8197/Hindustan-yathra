import type { Metadata } from 'next';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { ArrowRight } from 'lucide-react';

import GoogleReviewSummary from '@/components/about/GoogleReviewSummary';
import { JsonLd } from '@/components/seo/JsonLd';
import { HeroSection } from '@/components/sections/HeroSection';
import { FeaturedTours } from '@/components/sections/FeaturedTours';
import { HubballiCredentialsSection } from '@/components/sections/HubballiCredentialsSection';
import { HubliTourCategoriesSection } from '@/components/sections/HubliTourCategoriesSection';
import { TravelPlanningTermsSection, type TravelTermItem } from '@/components/sections/TravelPlanningTermsSection';
import {
  HomeFaqSection,
  type HomeFaqCategoryKey,
  type HomeFaqItem,
} from '@/components/HomeFaqSection';
import { ContactSection } from '@/components/sections/ContactSection';
import SocialMediaFeed from '@/components/sections/SocialMediaFeed';

import { getSocialLinks } from '@/lib/social-repository';
import { getPublicUpcomingTours } from '@/lib/tours-repository';
import {
  buildPageMetadata,
  BUSINESS_CONTACT,
  DEFAULT_OG_IMAGE_URL,
  getCanonicalUrl,
  ORGANIZATION_ID,
  SITE_URL,
  WEBSITE_ID,
} from '@/lib/seo';

export const dynamic = 'force-static';
export const revalidate = false;
export const preferredRegion = 'bom1';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: 'en' | 'kn' }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);

  const seoTitle =
    locale === 'kn'
      ? 'ಹಿಂದೂಸ್ತಾನ್ ಯಾತ್ರಾ | ಹುಬ್ಬಳ್ಳಿಯ ಅತ್ಯುತ್ತಮ ಪ್ರವಾಸ ಸಂಸ್ಥೆ (Hubli / Hubballi)'
      : 'Hindustan Yatra | Best Travel Agency & Tour Operator in Hubli (Hubballi)';

  const seoDescription =
    locale === 'kn'
      ? 'ಹುಬ್ಬಳ್ಳಿಯ (Hubli / Hubballi) ಕೊಪ್ಪಿಕರ್ ರಸ್ತೆಯ ವಿಶ್ವಾಸಾರ್ಹ ಪ್ರವಾಸ ಸಂಸ್ಥೆ ಹಿಂದೂಸ್ತಾನ್ ಯಾತ್ರಾದಿಂದ ಕಾಶಿ, ಚಾರ್‌ಧಾಮ್ ಯಾತ್ರೆಗಳು, ದುಬೈ-ವಿಯೆಟ್ನಾಂ ಅಂತರರಾಷ್ಟ್ರೀಯ ಗುಂಪು ಪ್ರವಾಸಗಳು, ಕುಟುಂಬ ರಜೆ, ವೀಸಾ ಸಹಾಯ ಹಾಗೂ ವಿಮಾನ/IRCTC ಟಿಕೆಟ್ ಸೇವೆಗಳನ್ನು ಬುಕ್ ಮಾಡಿ.'
      : 'Book group tour packages from Hubli (Hubballi), domestic pilgrimage tours (Kashi, Chardham, Ayodhya, Tirupati), international tours (Dubai, Vietnam, Sri Lanka, Thailand), customized family holidays, corporate travel, visa assistance, and IRCTC rail & flight ticketing with Hindustan Yatra on Koppikar Road.';

  return {
    ...buildPageMetadata({
      locale,
      href: '/',
      title: seoTitle,
      description: seoDescription,
      absoluteTitle: true,
    }),
    keywords: [
      'Hindustan Yatra',
      'Travel Agency Hubballi',
      'Travel Agency Hubli',
      'Pilgrimage Tours',
      'Family Tour Packages',
      'International Tours',
      'Customized Holidays',
      'Tour Packages in Karnataka',
      'Visa Assistance',
    ],
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: 'en' | 'kn' }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [social, upcomingTours, messages] = await Promise.all([
    getSocialLinks(),
    getPublicUpcomingTours(),
    getMessages({ locale }),
  ]);

  const homeFaqMessages = (messages as {
    HomeFaq?: {
      eyebrow?: string;
      title?: string;
      subtitle?: string;
      cta?: string;
      categories?: Record<string, string>;
      items?: HomeFaqItem[];
    };
  }).HomeFaq;

  const faqItems: HomeFaqItem[] = Array.isArray(homeFaqMessages?.items)
    ? homeFaqMessages.items
    : [];

  const categoryKeys: Array<'all' | HomeFaqCategoryKey> = [
    'all',
    'local_trust',
    'hubli_departures',
    'pilgrimage',
    'international_visas',
    'pricing_booking',
  ];

  const faqCategories = categoryKeys.map((key) => ({
    key,
    label: homeFaqMessages?.categories?.[key] ?? key,
  }));

  const planningSteps = locale === 'kn'
    ? [
        {
          name: 'ನಿಮ್ಮ ಪ್ರಯಾಣದ ವಿವರಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಿ',
          text: 'ಗಮ್ಯಸ್ಥಾನ, ಪ್ರಯಾಣದ ದಿನಾಂಕಗಳು, ಪ್ರಯಾಣಿಕರ ಸಂಖ್ಯೆ ಮತ್ತು ಅಂದಾಜು ಬಜೆಟ್ ಅನ್ನು ಸಂಪರ್ಕ ಫಾರ್ಮ್ ಅಥವಾ ಫೋನ್ ಮೂಲಕ ತಿಳಿಸಿ.',
        },
        {
          name: 'ಪ್ರವಾಸ ಯೋಜನೆಯನ್ನು ಪರಿಶೀಲಿಸಿ',
          text: 'ಪ್ರಯಾಣ ಯೋಜನೆ, ಲಭ್ಯತೆ, ಬೆಲೆ ಮತ್ತು ಪ್ಯಾಕೇಜ್‌ನಲ್ಲಿ ಸೇರಿರುವ ಸೇವೆಗಳ ಬಗ್ಗೆ ತಂಡದೊಂದಿಗೆ ಚರ್ಚಿಸಿ. ನಿರ್ಧರಿಸುವ ಮೊದಲು ನಿಮ್ಮ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿ.',
        },
        {
          name: 'ನಿಯಮಗಳನ್ನು ತಿಳಿದು ನಂತರ ಖಚಿತಪಡಿಸಿ',
          text: 'ನಿಮಗೆ ಸೂಕ್ತವಾದ ಆಯ್ಕೆಯನ್ನು ಆರಿಸಿ. ಪಾವತಿ ಮತ್ತು ರದ್ದತಿ ನಿಯಮಗಳನ್ನು ಪರಿಶೀಲಿಸಿ, ನಂತರ ಬುಕಿಂಗ್ ವ್ಯವಸ್ಥೆ ಮಾಡಲು ತಂಡವನ್ನು ಸಂಪರ್ಕಿಸಿ.',
        },
      ]
    : [
        {
          name: 'Share your trip details',
          text: 'Tell us your destination, preferred dates, group size, and approximate budget through the contact form or by phone.',
        },
        {
          name: 'Review the proposed plan',
          text: 'Discuss itinerary options, availability, pricing, and package inclusions with the team. Ask questions before deciding.',
        },
        {
          name: 'Confirm after reviewing the terms',
          text: 'Choose an option that works for your group. Review payment and cancellation terms, then contact the team to arrange the booking.',
        },
      ];

  const travelTerms: TravelTermItem[] = locale === 'kn'
    ? [
        {
          key: 'pilgrimage',
          term: 'ಯಾತ್ರಾ ಪ್ರವಾಸ',
          definition: 'ಧಾರ್ಮಿಕ ಸ್ಥಳ ಅಥವಾ ತೀರ್ಥಯಾತ್ರೆಯನ್ನು ಕೇಂದ್ರವಾಗಿಟ್ಟು ಯೋಜಿಸುವ ಪ್ರಯಾಣ. ಮಾರ್ಗ, ದಿನಾಂಕಗಳು ಮತ್ತು ಸೇರಿರುವ ಸೇವೆಗಳು ಆಯ್ದ ಪ್ರವಾಸದ ಮೇಲೆ ಅವಲಂಬಿತವಾಗಿರುತ್ತವೆ.',
        },
        {
          key: 'customized',
          term: 'ಕಸ್ಟಮೈಸ್ ಮಾಡಿದ ಪ್ರವಾಸ',
          definition: 'ನಿಮ್ಮ ದಿನಾಂಕಗಳು, ಪ್ರಯಾಣಿಕರ ಸಂಖ್ಯೆ, ಬಜೆಟ್ ಮತ್ತು ಇಚ್ಛಿತ ತಾಣಗಳನ್ನು ಆಧರಿಸಿ ಚರ್ಚಿಸುವ ಪ್ರವಾಸ ಯೋಜನೆ.',
        },
        {
          key: 'visa',
          term: 'ವೀಸಾ ಮಾರ್ಗದರ್ಶನ',
          definition: 'ವೀಸಾ ಪ್ರಕ್ರಿಯೆ ಮತ್ತು ದಾಖಲೆಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಲು ನೀಡುವ ಮಾರ್ಗದರ್ಶನ. ಅರ್ಹತೆ ಮತ್ತು ಅನುಮೋದನೆಯನ್ನು ಗಮ್ಯಸ್ಥಾನದ ವಲಸೆ ಪ್ರಾಧಿಕಾರ ನಿರ್ಧರಿಸುತ್ತದೆ.',
        },
      ]
    : [
        {
          key: 'pilgrimage',
          term: 'Pilgrimage tour',
          definition: 'A journey planned around a religious site or spiritual visit. Routes, dates, and included services depend on the selected tour.',
        },
        {
          key: 'customized',
          term: 'Customized trip',
          definition: 'A travel plan discussed around your dates, group size, budget, and preferred destinations.',
        },
        {
          key: 'visa',
          term: 'Visa guidance',
          definition: 'Help understanding visa steps and documents. The destination’s immigration authority decides eligibility and approval.',
        },
      ];

  const homepageDescription =
    locale === 'kn'
      ? 'ಹಿಂದೂಸ್ತಾನ್ ಯಾತ್ರಾ ಕರ್ನಾಟಕದ ಹುಬ್ಬಳ್ಳಿಯ ಕೊಪ್ಪಿಕರ್ ರಸ್ತೆಯ ಸ್ಯಾಟಲೈಟ್ ಕಾಂಪ್ಲೆಕ್ಸ್‌ನಲ್ಲಿರುವ (580020) ISO ಪ್ರಮಾಣಿತ ಹಾಗೂ ಕರ್ನಾಟಕ ಪ್ರವಾಸೋದ್ಯಮ ಮಾನ್ಯತೆ ಪಡೆದ ಪ್ರವಾಸ ಸಂಸ್ಥೆ. 2018 ರಿಂದ ಹುಬ್ಬಳ್ಳಿ ವಿಮಾನ ನಿಲ್ದಾಣ (HBX) ಮತ್ತು ಎಸ್‌ಎಸ್‌ಎಸ್ ಹುಬ್ಬಳ್ಳಿ ಜಂಕ್ಷನ್ (UBL) ಸಂಪರ್ಕದೊಂದಿಗೆ ಕಾಶಿ, ಚಾರ್‌ಧಾಮ್, ಅಯೋಧ್ಯಾ ಯಾತ್ರೆಗಳು, ದುಬೈ, ವಿಯೆಟ್ನಾಂ, ಶ್ರೀಲಂಕಾ, ಥೈಲ್ಯಾಂಡ್ ಗುಂಪು ಪ್ರವಾಸಗಳು ಹಾಗೂ ವಿಮಾನ ಮತ್ತು IRCTC ರೈಲು ಟಿಕೆಟ್ ಸೇವೆಗಳನ್ನು ಒದಗಿಸುತ್ತೇವೆ.'
      : 'Hindustan Yatra is an ISO Certified, Karnataka Tourism recognized, and authorized IRCTC partner travel agency at #123, 3rd Floor, Satellite Complex, Koppikar Road, Hubballi, Karnataka 580020. Since 2018, we organize domestic pilgrimage tours (Kashi, Chardham, Ayodhya), international group packages (Dubai, Vietnam, Sri Lanka, Thailand), customized holidays, corporate travel, and flight & rail ticketing with departures connected via Hubli Airport (HBX) and SSS Hubballi Junction (UBL).';
  const homepageTitle =
    locale === 'kn'
      ? 'ಹಿಂದೂಸ್ತಾನ್ ಯಾತ್ರಾ | ಹುಬ್ಬಳ್ಳಿಯ ಪ್ರವಾಸ ಸಂಸ್ಥೆ'
      : 'Hindustan Yatra | Best Travel Agency & Tour Operator in Hubli (Hubballi)';

  const pageUrl = getCanonicalUrl(locale, '/');

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: BUSINESS_CONTACT.name,
    url: SITE_URL,
    description: homepageDescription,
    inLanguage: ['en-IN', 'kn-IN'],
    publisher: { '@id': ORGANIZATION_ID },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${getCanonicalUrl(locale, '/destinations')}?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };

  const webpageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: homepageTitle,
    description: homepageDescription,
    inLanguage: locale === 'kn' ? 'kn-IN' : 'en-IN',
    primaryImageOfPage: DEFAULT_OG_IMAGE_URL,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORGANIZATION_ID },
    author: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['#home-intro', '#home-faq'],
    },
  };

  const definedTermsSchema = {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    name: locale === 'kn' ? 'ಪ್ರವಾಸ ಯೋಜನೆ ಪದಗಳು' : 'Travel planning terms',
    inLanguage: locale === 'kn' ? 'kn-IN' : 'en-IN',
    hasDefinedTerm: travelTerms.map(({ term, definition }) => ({
      '@type': 'DefinedTerm',
      name: term,
      description: definition,
    })),
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: answer,
      },
    })),
  };

  return (
    <>
      <JsonLd data={websiteSchema} />
      <JsonLd data={webpageSchema} />
      <JsonLd data={definedTermsSchema} />
      <JsonLd data={faqSchema} />

        <HeroSection initialUpcomingTours={upcomingTours} />

        <div
          className="
            relative
            z-20
            -mt-12
            rounded-t-[40px]
            bg-background
          "
        >
          <GoogleReviewSummary />

          <FeaturedTours locale={locale} />

          <HubballiCredentialsSection locale={locale} />

          <HubliTourCategoriesSection locale={locale} />

          <section id="plan-trip" aria-labelledby="plan-trip-heading" className="bg-[#EEF3F7]/75 px-3 py-14 sm:px-6 sm:py-16 md:px-12">
            <div className="mx-auto max-w-7xl">
              <h2 id="plan-trip-heading" className="font-display text-2xl font-semibold tracking-tight text-[#1E293B] sm:text-3xl md:text-4xl">
                {locale === 'kn' ? 'ಹಿಂದೂಸ್ತಾನ್ ಯಾತ್ರಾ ಜೊತೆ ಪ್ರವಾಸವನ್ನು ಹೇಗೆ ಯೋಜಿಸಬೇಕು' : 'How to Plan a Trip with Hindustan Yatra'}
              </h2>
              <ol className="mt-6 grid grid-cols-3 items-stretch gap-5 sm:mt-8 sm:gap-8 md:gap-10">
                {planningSteps.map((step, index) => (
                  <li
                    id={`plan-step-${index + 1}`}
                    key={step.name}
                    className="relative flex min-w-0 flex-col rounded-xl border border-slate-200/80 bg-white p-2.5 shadow-sm sm:rounded-2xl sm:p-5 md:p-6"
                  >
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#8C3B2B] text-xs font-bold text-white sm:h-8 sm:w-8 sm:text-sm">
                      {index + 1}
                    </span>
                    <h3 id={`plan-step-heading-${index + 1}`} className="mt-2 font-display text-[11px] font-semibold leading-snug text-[#1E293B] sm:mt-4 sm:text-base md:text-lg">
                      {step.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-4 text-[10px] leading-snug text-[#1E293B]/85 sm:mt-2 sm:line-clamp-none sm:text-sm sm:leading-relaxed md:text-base">
                      {step.text}
                    </p>

                    {index < planningSteps.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-2.5 top-1/2 z-10 flex -translate-y-1/2 translate-x-1/2 items-center justify-center sm:-right-4 md:-right-5"
                      >
                        <ArrowRight className="step-arrow-pulse h-4 w-4 text-[#8C3B2B] motion-reduce:animate-none sm:h-5 sm:w-5 md:h-6 md:w-6" />
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <TravelPlanningTermsSection locale={locale} terms={travelTerms} />

          <SocialMediaFeed
            youtube={social.youtube}
            instagram={social.instagram}
          />

          <HomeFaqSection
            locale={locale}
            eyebrow={homeFaqMessages?.eyebrow ?? 'HUBBALLI TRAVEL GUIDE & FAQ'}
            title={homeFaqMessages?.title ?? 'Frequently Asked Questions in Hubli (Hubballi)'}
            subtitle={homeFaqMessages?.subtitle ?? ''}
            ctaLabel={homeFaqMessages?.cta ?? 'Plan Your Journey'}
            categories={faqCategories}
            items={faqItems}
          />

          <ContactSection />
        </div>
    </>
  );
}