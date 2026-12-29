import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import {
  Bus,
  CheckCircle2,
  Clock,
  IndianRupee,
  MapPin,
  Phone,
  Utensils,
} from 'lucide-react';
import {
  lookupTourBySlug,
  getAllTourSlugs,
  getRelatedTours,
} from '@/lib/tours-repository';
import { JsonLd } from '@/components/seo/JsonLd';
import type { Tour } from '@/types/tour';
import { normalizeImageUrl } from '@/lib/image-cdn';
import {
  buildTourImageAlt,
  getTourSummary,
  getTourTitle,
  hasKannadaTranslation,
  normalizeBrandSpelling,
} from '@/lib/tour-seo';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link, routing } from '@/i18n/routing';
import {
  buildAlternates,
  buildBreadcrumbJsonLd,
  DEFAULT_OG_IMAGE_URL,
  getCanonicalUrl,
  ORGANIZATION_ID,
  SITE_URL,
} from '@/lib/seo';
import { TourItineraryTimeline } from '@/components/sections/TourItineraryTimeline';
import { TourFAQ } from '@/components/sections/TourFAQ';
import { TourReviews } from '@/components/sections/TourReviews';
import { TourGallery } from '@/components/sections/TourGallery';
import { TourBookingCard } from '@/components/sections/TourBookingCard';
import { TourInclusionsExclusions } from '@/components/sections/TourInclusionsExclusions';
import { RelatedTours } from '@/components/sections/RelatedTours';
import { TourRouteRail } from '@/components/sections/TourRouteRail';
import {
  TourSectionNav,
  type TourSectionNavItem,
} from '@/components/sections/TourSectionNav';
import { TourEnquiryTriggerButton } from '@/components/ui/TourEnquiryModal';
import { TourEnquiryModalLazy } from '@/components/ui/TourEnquiryModalLazy';

type Params = { locale: 'en' | 'kn'; slug: string };

export const dynamic = 'force-static';
export const dynamicParams = false;
export const revalidate = false;
export const preferredRegion = 'bom1';

export async function generateStaticParams() {
  const slugs = await getAllTourSlugs();
  return routing.locales.flatMap((locale) =>
    slugs.map((slug) => ({ locale, slug }))
  );
}

function resolveHeroImageUrl(tour: Tour | Record<string, unknown>): string {
  if (!tour) return '';

  const rec = tour as Record<string, unknown>;

  const heroImage = typeof rec.heroImage === 'string' ? rec.heroImage.trim() : '';
  const hero_image = typeof rec.hero_image === 'string' ? rec.hero_image.trim() : '';
  const heroImageUrl =
    typeof rec.heroImageUrl === 'string' ? rec.heroImageUrl.trim() : '';
  const image = typeof rec.image === 'string' ? rec.image.trim() : '';
  const ogImage =
    typeof (rec.seo as Record<string, unknown> | undefined)?.ogImage === 'string'
      ? ((rec.seo as Record<string, unknown>).ogImage as string).trim()
      : '';
  const galleryItem = Array.isArray(rec.gallery) ? rec.gallery[0] : null;
  const galleryUrl =
    typeof galleryItem === 'string'
      ? galleryItem.trim()
      : typeof (galleryItem as Record<string, unknown> | null)?.url === 'string'
        ? ((galleryItem as Record<string, unknown>).url as string).trim()
        : '';

  const candidate =
    heroImage || hero_image || heroImageUrl || image || ogImage || galleryUrl || '';

  if (!candidate) return '';

  if (candidate.startsWith('[') || candidate.startsWith('{')) {
    try {
      const parsed = JSON.parse(candidate);
      if (Array.isArray(parsed) && typeof parsed[0] === 'string') {
        return normalizeImageUrl(parsed[0].trim());
      }
      if (parsed && typeof parsed.url === 'string') {
        return normalizeImageUrl(parsed.url.trim());
      }
    } catch {
      // ignore invalid JSON fallback
    }
  }

  return normalizeImageUrl(candidate);
}

function deriveRouteStops(tour: Tour): string[] {
  const baseDestinations = Array.isArray(tour.destinations)
    ? tour.destinations.map((d) => d.trim()).filter(Boolean)
    : [];

  const firstDayTitle = tour.itinerary?.[0]?.title ?? '';
  const originSegment = firstDayTitle.split(/\s[-–—]\s|\sto\s/i)[0] ?? '';
  const originTokens = originSegment
    .split(/[/,&]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 3 && s.length <= 24);

  const merged: string[] = [];
  const pushUnique = (val: string) => {
    const clean = val.trim();
    if (!clean) return;
    if (!merged.some((m) => m.toLowerCase() === clean.toLowerCase())) {
      merged.push(clean);
    }
  };

  if (
    originTokens.length > 0 &&
    /bengaluru|bangalore|hubli|hubballi|belagavi|dharwad|goa|mumbai/i.test(
      originSegment
    )
  ) {
    originTokens.forEach(pushUnique);
  }

  baseDestinations.forEach(pushUnique);
  return merged;
}

function deriveDepartureHub(
  tour: Tour,
  fallbackLabel: string
): string {
  const firstDayTitle = tour.itinerary?.[0]?.title ?? '';
  const originSegment = firstDayTitle.split(/\s[-–—]\s|\sto\s/i)[0]?.trim() ?? '';
  if (
    originSegment &&
    originSegment.length <= 40 &&
    /bengaluru|bangalore|hubli|hubballi|belagavi|dharwad|goa|mumbai/i.test(
      originSegment
    )
  ) {
    return originSegment.replace(/Hubli/gi, 'Hubballi');
  }
  return fallbackLabel;
}

function deriveTravelModeKey(
  tour: Tour,
  locale: 'en' | 'kn'
):
  | 'travel_mode_train_coach'
  | 'travel_mode_flight_coach'
  | 'travel_mode_coach' {
  const corpus = [
    ...(tour.inclusions?.[locale] ?? []),
    ...(tour.inclusions?.en ?? []),
    ...(tour.highlights?.[locale] ?? []),
    ...(tour.itinerary?.map((d) => `${d.title} ${d.description}`) ?? []),
  ]
    .join(' ')
    .toLowerCase();

  if (/\b(flight|airline|airfare|airport)\b/.test(corpus)) {
    return 'travel_mode_flight_coach';
  }
  if (/\b(train|railway|sleeper|irctc)\b/.test(corpus)) {
    return 'travel_mode_train_coach';
  }
  return 'travel_mode_coach';
}

function deriveMealsKey(
  tour: Tour
): 'meals_daily_breakfast' | 'meals_as_per_itinerary' {
  const hasBreakfast = Array.isArray(tour.itinerary)
    ? tour.itinerary.some((d) =>
        Array.isArray(d.meals)
          ? d.meals.some((m) => /breakfast|ಉಪಹಾರ/i.test(m))
          : false
      )
    : false;

  return hasBreakfast ? 'meals_daily_breakfast' : 'meals_as_per_itinerary';
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const result = await lookupTourBySlug(slug);
  if (result.status !== 'found') {
    if (result.status === 'unavailable') {
      const tTour = await getTranslations({ locale, namespace: 'tour' });
      return {
        title: tTour('tour_load_error_title'),
        robots: { index: false, follow: false },
      };
    }
    return {
      robots: { index: false, follow: false },
    };
  }

  const { tour } = result;
  const href = { pathname: '/tour/[slug]', params: { slug } } as const;
  const hasKn = hasKannadaTranslation(tour);
  const effectiveLocale = locale === 'kn' && !hasKn ? 'en' : locale;
  const canonicalUrl = getCanonicalUrl(effectiveLocale, href);
  const rawOgImage =
    resolveHeroImageUrl(tour) ||
    normalizeImageUrl(tour.seo?.ogImage || '') ||
    DEFAULT_OG_IMAGE_URL;
  const ogImageUrl = rawOgImage.startsWith('/')
    ? `${SITE_URL}${rawOgImage}`
    : rawOgImage;

  const rawTitle = normalizeBrandSpelling(
    tour.seo?.title?.[effectiveLocale] || getTourTitle(tour, effectiveLocale)
  );
  const rawDescription = normalizeBrandSpelling(
    tour.seo?.description?.[effectiveLocale] ||
      getTourSummary(tour, effectiveLocale)
  );
  const hasBrandSuffix = /hindustan\s*yatra|ಹಿಂದೂಸ್ತಾನ್\s*ಯಾತ್ರಾ/i.test(rawTitle);
  const ogTitle = hasBrandSuffix ? rawTitle : `${rawTitle} | Hindustan Yatra`;

  const alternates = hasKn
    ? buildAlternates(locale, href)
    : {
        canonical: canonicalUrl,
        languages: {
          en: getCanonicalUrl('en', href),
          'x-default': getCanonicalUrl('en', href),
        },
      };

  return {
    title: hasBrandSuffix ? { absolute: rawTitle } : rawTitle,
    description: rawDescription,
    alternates,
    ...(locale === 'kn' && !hasKn
      ? { robots: { index: false, follow: true } }
      : {}),
    openGraph: {
      title: ogTitle,
      description: rawDescription,
      url: canonicalUrl,
      siteName: 'Hindustan Yatra',
      locale: effectiveLocale === 'kn' ? 'kn_IN' : 'en_IN',
      type: 'website',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: buildTourImageAlt(tour, effectiveLocale),
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: rawDescription,
      images: [ogImageUrl],
    },
  };
}

function CompactWhatsAppIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  );
}

export default async function TourDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const [tTour, tCategory, tSections, tDestinations] = await Promise.all([
    getTranslations({ locale, namespace: 'tour' }),
    getTranslations({ locale, namespace: 'categories' }),
    getTranslations({ locale, namespace: 'sections' }),
    getTranslations({ locale, namespace: 'destinations' }),
  ]);

  const result = await lookupTourBySlug(slug);

  if (result.status === 'not-found') {
    notFound();
  }

  if (result.status === 'unavailable') {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 sm:py-24">
        <h1 className="font-display text-3xl font-semibold text-himalaya-900 sm:text-4xl">
          {tTour('tour_load_error_title')}
        </h1>
        <p className="mx-auto mt-4 max-w-xl leading-relaxed text-slate-700">
          {tTour('tour_load_error_description')}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/contact"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#8C3B2B] px-6 py-3 font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#9A4434] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] focus-visible:ring-offset-2"
          >
            {tTour('ask_travel_expert')}
          </Link>
          <Link
            href="/destinations"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-himalaya-700 px-6 py-3 font-semibold text-himalaya-900 transition-[background-color,transform] duration-150 hover:bg-himalaya-50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-himalaya-700 focus-visible:ring-offset-2"
          >
            {tTour('browse_journeys')}
          </Link>
        </div>
      </section>
    );
  }

  const { tour } = result;
  const relatedTours = await getRelatedTours(slug, tour);

  const hasPrice =
    typeof tour.priceFrom === 'number' &&
    Number.isFinite(tour.priceFrom) &&
    tour.priceFrom > 0;
  const heroImageUrl = resolveHeroImageUrl(tour);
  const pageUrl = getCanonicalUrl(locale, {
    pathname: '/tour/[slug]',
    params: { slug },
  });
  const homeUrl = getCanonicalUrl(locale, '/');
  const destinationsUrl = getCanonicalUrl(locale, '/destinations');
  const tourTitle = getTourTitle(tour, locale);
  const tourSummary = getTourSummary(tour, locale);
  const categoryLabel = tCategory.has(tour.category)
    ? tCategory(tour.category)
    : tour.category;

  const validReviews = Array.isArray(tour.reviews)
    ? tour.reviews.filter((r) => typeof r.rating === 'number' && r.rating > 0)
    : [];
  const averageRating =
    validReviews.length > 0
      ? Number(
          (
            validReviews.reduce(
              (acc, r) => acc + Math.max(1, Math.min(5, r.rating)),
              0
            ) / validReviews.length
          ).toFixed(1)
        )
      : null;

  const touristTripSchema = {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    '@id': `${pageUrl}#trip`,
    url: pageUrl,
    name: tourTitle,
    description: tourSummary,
    touristType: tour.category,
    inLanguage: locale === 'kn' ? 'kn-IN' : 'en-IN',
    image: heroImageUrl || DEFAULT_OG_IMAGE_URL,
    provider: { '@id': ORGANIZATION_ID },
    ...(Array.isArray(tour.itinerary) && tour.itinerary.length > 0
      ? {
          itinerary: {
            '@type': 'ItemList',
            numberOfItems: tour.itinerary.length,
            itemListElement: tour.itinerary.map((day, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: day.title,
              description: day.description,
            })),
          },
        }
      : {}),
    ...(hasPrice
      ? {
          offers: {
            '@type': 'Offer',
            priceCurrency: tour.currency ?? 'INR',
            price: tour.priceFrom,
            availability: 'https://schema.org/InStock',
            url: pageUrl,
          },
        }
      : {}),
    ...(averageRating !== null
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: averageRating,
            reviewCount: validReviews.length,
            bestRating: 5,
            worstRating: 1,
          },
          review: validReviews.slice(0, 5).map((r) => ({
            '@type': 'Review',
            author: { '@type': 'Person', name: r.author },
            reviewRating: {
              '@type': 'Rating',
              ratingValue: Math.max(1, Math.min(5, r.rating)),
              bestRating: 5,
              worstRating: 1,
            },
            reviewBody: r.comment,
            ...(r.date ? { datePublished: r.date } : {}),
          })),
        }
      : {}),
  };

  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: tSections('home_breadcrumb'), url: homeUrl },
    { name: tDestinations('title'), url: destinationsUrl },
    { name: tourTitle, url: pageUrl },
  ]);

  const validFaqs = Array.isArray(tour.faqs)
    ? tour.faqs.filter((f) => f?.question?.trim() && f?.answer?.trim())
    : [];

  const faqSchema =
    validFaqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: validFaqs.map((f) => ({
            '@type': 'Question',
            name: f.question.trim(),
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.answer.trim(),
            },
          })),
        }
      : null;

  const productSchema =
    hasPrice || averageRating !== null
      ? {
          '@context': 'https://schema.org',
          '@type': 'Product',
          '@id': `${pageUrl}#product`,
          name: tourTitle,
          description: tourSummary,
          image: [heroImageUrl || DEFAULT_OG_IMAGE_URL],
          category: tour.category,
          brand: {
            '@type': 'Brand',
            name: 'Hindustan Yatra',
          },
          ...(hasPrice
            ? {
                offers: {
                  '@type': 'Offer',
                  priceCurrency: tour.currency ?? 'INR',
                  price: tour.priceFrom,
                  availability: 'https://schema.org/InStock',
                  url: pageUrl,
                },
              }
            : {}),
          ...(averageRating !== null
            ? {
                aggregateRating: {
                  '@type': 'AggregateRating',
                  ratingValue: averageRating,
                  reviewCount: validReviews.length,
                  bestRating: 5,
                  worstRating: 1,
                },
                review: validReviews.slice(0, 5).map((r) => ({
                  '@type': 'Review',
                  author: { '@type': 'Person', name: r.author },
                  reviewRating: {
                    '@type': 'Rating',
                    ratingValue: Math.max(1, Math.min(5, r.rating)),
                    bestRating: 5,
                    worstRating: 1,
                  },
                  reviewBody: r.comment,
                  ...(r.date ? { datePublished: r.date } : {}),
                })),
              }
            : {}),
        }
      : null;

  const highlights = tour.highlights?.[locale] ?? [];
  const hasInclusions =
    (tour.inclusions?.[locale]?.length ?? 0) > 0 ||
    (tour.exclusions?.[locale]?.length ?? 0) > 0;
  const hasItinerary = (tour.itinerary?.length ?? 0) > 0;
  const hasGallery = (tour.gallery?.length ?? 0) > 0;
  const hasFaqs = validFaqs.length > 0;
  const hasReviews = (tour.reviews?.length ?? 0) > 0;

  const navSections: TourSectionNavItem[] = [
    ...(highlights.length > 0
      ? [{ id: 'highlights', label: tTour('nav_highlights') }]
      : []),
    ...(hasInclusions
      ? [{ id: 'inclusions', label: tTour('nav_inclusions') }]
      : []),
    ...(hasItinerary
      ? [{ id: 'itinerary', label: tTour('nav_itinerary') }]
      : []),
    ...(hasGallery ? [{ id: 'gallery', label: tTour('nav_gallery') }] : []),
    ...(hasFaqs ? [{ id: 'faqs', label: tTour('nav_faqs') }] : []),
    ...(hasReviews ? [{ id: 'reviews', label: tTour('nav_reviews') }] : []),
  ];

  const routeStops = deriveRouteStops(tour);
  const departureHub = deriveDepartureHub(tour, tTour('departure_default_hub'));
  const travelModeLabel = tTour(deriveTravelModeKey(tour, locale));
  const mealsLabel = tTour(deriveMealsKey(tour));

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919060085635';
  const whatsappMessage = encodeURIComponent(
    tTour('whatsapp_tour_message', { tour: tourTitle })
  );

  return (
    <div className="bg-[#FAF8F5] pb-24 lg:pb-0">
      <JsonLd data={touristTripSchema} />
      <JsonLd data={breadcrumbSchema} />
      {productSchema && <JsonLd data={productSchema} />}
      {faqSchema && <JsonLd data={faqSchema} />}

      {/* Editorial Hero & Route Rail */}
      <section className="border-b border-black/5 bg-gradient-to-b from-[#EEF3F7] via-[#F7FAFC] to-[#FAF8F5]">
        <div className="mx-auto max-w-7xl px-4 pb-8 pt-6 sm:px-6 sm:pb-10 sm:pt-8 md:px-12">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600 sm:text-sm"
          >
            <Link
              href="/"
              className="rounded-sm underline-offset-4 transition-colors hover:text-[#8C3B2B] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
            >
              {tSections('home_breadcrumb')}
            </Link>
            <span aria-hidden="true" className="text-slate-400">
              /
            </span>
            <Link
              href="/destinations"
              className="rounded-sm underline-offset-4 transition-colors hover:text-[#8C3B2B] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
            >
              {tDestinations('title')}
            </Link>
            <span aria-hidden="true" className="text-slate-400">
              /
            </span>
            <span aria-current="page" className="truncate font-semibold text-himalaya-900">
              {tourTitle}
            </span>
          </nav>

          {/* Editorial Framed Hero Image (aspect-[4/3] mobile, aspect-[16/9] desktop) */}
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-black/10 bg-gradient-to-br from-himalaya-900 via-himalaya-800 to-sky-900 shadow-sm lg:aspect-[16/9]">
            {heroImageUrl && (
              <Image
                src={heroImageUrl}
                alt={buildTourImageAlt(tour, locale)}
                fill
                priority
                fetchPriority="high"
                decoding="sync"
                sizes="(max-width: 1280px) 100vw, 1280px"
                className="bg-slate-200/70 object-cover"
              />
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-[#0c1b28]/90 via-[#0c1b28]/40 to-black/10" />

            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 lg:p-10">
              <div className="mb-2.5 inline-flex items-center rounded-full border border-white/25 bg-black/45 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md sm:mb-3">
                {categoryLabel}
              </div>

              <h1 className="max-w-4xl break-words font-display text-2xl font-semibold leading-tight text-white [text-wrap:balance] sm:text-4xl lg:text-5xl">
                {tourTitle}
              </h1>

              {tourSummary && (
                <p className="mt-2.5 hidden max-w-3xl text-base leading-relaxed text-white/90 sm:line-clamp-2 sm:block md:text-lg">
                  {tourSummary}
                </p>
              )}
            </div>
          </div>

          {tourSummary && (
            <p className="mt-4 text-sm leading-relaxed text-slate-700 sm:hidden">
              {tourSummary}
            </p>
          )}

          {/* Horizontally Scrollable Interactive Route Rail */}
          {routeStops.length > 0 && (
            <div className="mt-5">
              <TourRouteRail
                stops={routeStops}
                railLabel={tTour('route_rail_label')}
                originBadge={tTour('origin_badge')}
                destinationBadge={tTour('destination_badge')}
              />
            </div>
          )}

          {/* Quick Facts Bento Strip */}
          <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {(tour.durationDays > 0 || tour.durationNights > 0) && (
              <div className="flex items-start gap-3 rounded-2xl border border-black/10 bg-white p-3.5 shadow-sm">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#8C3B2B]/10 text-[#8C3B2B]">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {tTour('fact_duration')}
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold tabular-nums text-himalaya-900">
                    {tTour('duration', {
                      days: tour.durationDays,
                      nights: tour.durationNights,
                    })}
                  </dd>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3 rounded-2xl border border-black/10 bg-white p-3.5 shadow-sm">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-himalaya-100 text-himalaya-800">
                <MapPin className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {tTour('fact_departure')}
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-himalaya-900">
                  {departureHub}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-black/10 bg-white p-3.5 shadow-sm">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-himalaya-100 text-himalaya-800">
                <Bus className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {tTour('fact_mode')}
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-himalaya-900">
                  {travelModeLabel}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-black/10 bg-white p-3.5 shadow-sm">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#C89B3C]">
                <Utensils className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {tTour('fact_meals')}
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-himalaya-900">
                  {mealsLabel}
                </dd>
              </div>
            </div>

            <div className="col-span-2 flex items-start gap-3 rounded-2xl border border-black/10 bg-white p-3.5 shadow-sm sm:col-span-1">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#8C3B2B]/10 text-[#8C3B2B]">
                <IndianRupee className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {tTour('fact_price')}
                </dt>
                <dd className="mt-0.5 text-sm font-semibold tabular-nums text-[#8C3B2B]">
                  {hasPrice
                    ? `₹${tour.priceFrom!.toLocaleString('en-IN')}`
                    : tTour('contact_for_price')}
                </dd>
              </div>
            </div>
          </dl>
        </div>
      </section>

      {/* Sticky Section Jump-Navigation */}
      <TourSectionNav
        sections={navSections}
        ariaLabel={tTour('nav_label')}
      />

      {/* Desktop 2-Column Content (65% Left / 35% Right Sticky Sidebar) */}
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 sm:py-12 md:px-12 lg:grid-cols-12">
        {/* Left Main Content (65% ~ 8/12) */}
        <div className="min-w-0 space-y-12 lg:col-span-8">
          {/* Highlights */}
          {highlights.length > 0 && (
            <section
              id="highlights"
              aria-labelledby="highlights-heading"
              className="scroll-mt-36 rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8"
            >
              <h2
                id="highlights-heading"
                className="mb-6 font-display text-2xl font-semibold text-himalaya-900 sm:text-3xl"
              >
                {tTour('highlights')}
              </h2>

              <div className="grid gap-3.5 sm:grid-cols-2">
                {highlights.map((item: string, index: number) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 rounded-2xl border border-black/5 bg-[#FAF8F5] p-4 transition-colors duration-150 hover:border-[#8C3B2B]/25 hover:bg-white"
                  >
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#8C3B2B]/10 text-[#8C3B2B]">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-sm leading-relaxed text-slate-700 sm:text-base">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Inclusions & Exclusions */}
          <TourInclusionsExclusions
            inclusions={tour.inclusions}
            exclusions={tour.exclusions}
            locale={locale}
          />

          {/* Interactive Day-by-Day Itinerary Timeline */}
          <TourItineraryTimeline itinerary={tour.itinerary} locale={locale} />

          {/* Gallery & Lightbox Modal */}
          <TourGallery gallery={tour.gallery} />

          {/* Accessible FAQ Accordion */}
          <TourFAQ faqs={tour.faqs} />

          {/* Reviews */}
          <TourReviews reviews={tour.reviews} />

          {/* Mobile Brochure Trigger (avoids duplicating CTA buttons while keeping Brochure accessible on mobile) */}
          <TourBookingCard
            tour={tour}
            locale={locale}
            mode="mobile-brochure"
          />
        </div>

        {/* Right Sticky Conversion Card (~35% = 4/12, Desktop Only) */}
        <div className="hidden min-w-0 lg:col-span-4 lg:block">
          <div className="sticky top-36 max-h-[calc(100svh-10rem)] overflow-y-auto rounded-3xl">
            <TourBookingCard tour={tour} locale={locale} mode="sidebar" />
          </div>
        </div>
      </div>

      {/* Related Tours */}
      <RelatedTours tours={relatedTours} locale={locale} />

      {/* Mobile-First Bottom Conversion Dock (lg:hidden) */}
      <div
        className="fixed inset-x-0 bottom-0 z-40 border-t border-black/10 bg-white/95 px-4 pt-3 shadow-[0_-8px_24px_-12px_rgba(12,27,40,0.18)] backdrop-blur-md lg:hidden"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 0.75rem)' }}
      >
        <div className="mx-auto flex max-w-xl items-center justify-between gap-2.5">
          <div className="min-w-0 shrink">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 tabular-nums">
              {tTour('duration_compact', {
                days: tour.durationDays,
                nights: tour.durationNights,
              })}
            </div>
            <div className="truncate font-display text-sm font-semibold tabular-nums text-[#8C3B2B]">
              {hasPrice
                ? `₹${tour.priceFrom!.toLocaleString('en-IN')}`
                : tTour('custom_quote')}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href="tel:+919060085635"
              aria-label={tTour('call_us')}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-black/15 bg-white text-himalaya-900 transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[#EEF3F7] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
            >
              <Phone className="h-4 w-4 text-[#8C3B2B]" aria-hidden="true" />
            </a>

            <a
              href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={tTour('enquire_on_whatsapp')}
              className="flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-emerald-700 bg-emerald-700 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-emerald-800 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
            >
              <CompactWhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>WhatsApp</span>
            </a>

            <TourEnquiryTriggerButton className="flex min-h-11 items-center justify-center rounded-full bg-[#8C3B2B] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[#9A4434] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]">
              {tTour('enquire_short')}
            </TourEnquiryTriggerButton>
          </div>
        </div>
      </div>

      {/* Adaptive Desktop Modal / Mobile Bottom Sheet Drawer */}
      <TourEnquiryModalLazy
        tourContext={{
          title: tourTitle,
          slug,
          durationDays: tour.durationDays,
          durationNights: tour.durationNights,
          heroImageUrl,
          category: tour.category,
        }}
      />
    </div>
  );
}
