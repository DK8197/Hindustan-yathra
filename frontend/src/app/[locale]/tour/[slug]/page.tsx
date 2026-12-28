import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { MessageCircle, Phone } from 'lucide-react';
import { lookupTourBySlug, getAllTourSlugs, getRelatedTours } from '@/lib/tours-repository';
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
import { getTranslations } from 'next-intl/server';
import { Link, routing } from '@/i18n/routing';
import {
  buildAlternates,
  buildBreadcrumbJsonLd,
  DEFAULT_OG_IMAGE_URL,
  getCanonicalUrl,
  ORGANIZATION_ID,
} from '@/lib/seo';
import { TourItineraryTimeline } from '@/components/sections/TourItineraryTimeline';
import { TourFAQ } from '@/components/sections/TourFAQ';
import { TourReviews } from '@/components/sections/TourReviews';
import { TourGallery } from '@/components/sections/TourGallery';
import { TourBookingCard } from '@/components/sections/TourBookingCard';
import { TourInclusionsExclusions } from '@/components/sections/TourInclusionsExclusions';
import { RelatedTours } from '@/components/sections/RelatedTours';

type Params = { locale: 'en' | 'kn'; slug: string };

export const dynamicParams = true;
export const revalidate = 3600;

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
  const heroImageUrl = typeof rec.heroImageUrl === 'string' ? rec.heroImageUrl.trim() : '';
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
    heroImage ||
    hero_image ||
    heroImageUrl ||
    image ||
    ogImage ||
    galleryUrl ||
    '';

  if (!candidate) return '';

  // Handle potential JSON-stringified URLs like '["https://..."]'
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
      // not JSON, fallback to candidate
    }
  }

  return normalizeImageUrl(candidate);
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, slug } = await params;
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
  const ogImageUrl = resolveHeroImageUrl(tour) || normalizeImageUrl(tour.seo?.ogImage || '') || DEFAULT_OG_IMAGE_URL;

  const rawTitle = normalizeBrandSpelling(
    tour.seo?.title?.[effectiveLocale] || getTourTitle(tour, effectiveLocale)
  );
  const rawDescription = normalizeBrandSpelling(
    tour.seo?.description?.[effectiveLocale] || getTourSummary(tour, effectiveLocale)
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
    ...(locale === 'kn' && !hasKn ? { robots: { index: false, follow: true } } : {}),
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

export default async function TourDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { locale, slug } =
    await params;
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
          <Link href="/contact" className="inline-flex min-h-11 items-center justify-center rounded-full bg-saffron-700 px-6 py-3 font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-700 focus-visible:ring-offset-2">
            {tTour('ask_travel_expert')}
          </Link>
          <Link href="/destinations" className="inline-flex min-h-11 items-center justify-center rounded-full border border-himalaya-700 px-6 py-3 font-semibold text-himalaya-900 hover:bg-himalaya-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-himalaya-700 focus-visible:ring-offset-2">
            {tTour('browse_journeys')}
          </Link>
        </div>
      </section>
    );
  }

  const { tour } = result;
  const relatedTours = await getRelatedTours(slug, tour);

  const hasPrice = typeof tour.priceFrom === 'number' && Number.isFinite(tour.priceFrom) && tour.priceFrom > 0;
  const heroImageUrl = resolveHeroImageUrl(tour);
  const pageUrl = getCanonicalUrl(locale, { pathname: '/tour/[slug]', params: { slug } });
  const homeUrl = getCanonicalUrl(locale, '/');
  const destinationsUrl = getCanonicalUrl(locale, '/destinations');
  const tourTitle = getTourTitle(tour, locale);
  const tourSummary = getTourSummary(tour, locale);

  const validReviews = Array.isArray(tour.reviews)
    ? tour.reviews.filter((r) => typeof r.rating === 'number' && r.rating > 0)
    : [];
  const averageRating = validReviews.length > 0
    ? Number(
        (
          validReviews.reduce((acc, r) => acc + Math.max(1, Math.min(5, r.rating)), 0) /
          validReviews.length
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

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919060085635';
  const whatsappMessage = encodeURIComponent(
    tTour('whatsapp_tour_message', { tour: tourTitle }),
  );

  return (
    <>
      <JsonLd data={touristTripSchema} />
      <JsonLd data={breadcrumbSchema} />
      {productSchema && <JsonLd data={productSchema} />}
      {faqSchema && <JsonLd data={faqSchema} />}

      
{/* Hero */}
<section className="relative min-h-[70svh] w-full overflow-hidden bg-gradient-to-br from-himalaya-950 via-himalaya-800 to-sky-900 sm:min-h-[65vh]">
  {heroImageUrl && (
    <Image
      src={heroImageUrl}
      alt={buildTourImageAlt(tour, locale)}
      fill
      priority
      sizes="100vw"
      className="object-cover opacity-60"
    />
  )}

  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15" />

  <div className="relative z-10 mx-auto flex min-h-[70svh] max-w-7xl items-end px-4 pb-8 pt-24 sm:min-h-[65vh] sm:px-6 sm:pb-12 md:px-12">
    <div className="max-w-4xl">
      <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-2 text-xs font-medium text-white/85 sm:text-sm">
        <Link href="/" className="hover:text-white hover:underline underline-offset-4">
          {tSections('home_breadcrumb')}
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/destinations" className="hover:text-white hover:underline underline-offset-4">
          {tDestinations('title')}
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="truncate text-white">
          {tourTitle}
        </span>
      </nav>
      <div className="mb-3 inline-flex items-center rounded-full bg-black/40 px-4 py-2 text-sm font-bold text-white backdrop-blur-md sm:mb-4">
        {tCategory.has(tour.category) ? tCategory(tour.category) : tour.category}
      </div>

      <h1 className="break-words font-display text-3xl font-bold leading-tight text-white [text-wrap:balance] sm:text-4xl md:text-6xl">
        {tourTitle}
      </h1>

      <p className="mt-3 max-w-3xl text-base font-bold leading-relaxed text-white sm:mt-4 sm:text-lg md:text-xl">
        {tourSummary}
      </p>

      <div className="mt-4 flex flex-wrap gap-2 sm:mt-6 sm:gap-3">
        {tour.destinations?.map((destination: string) => (
          <span
            key={destination}
            className="rounded-full border border-white/20 bg-black/40 px-4 py-2 text-sm font-bold text-white backdrop-blur-md"
          >
            {destination}
          </span>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-white sm:gap-3">
        <span className="rounded-full border border-white/25 bg-black/50 px-4 py-2 font-bold">
          {hasPrice
            ? `${tTour('starting_from')} ₹${tour.priceFrom!.toLocaleString('en-IN')} ${tTour('per_person')}`
            : tTour('contact_for_price')}
        </span>

        {(tour.durationDays > 0 || tour.durationNights > 0) && (
          <span className="rounded-full border border-white/25 bg-black/50 px-4 py-2 font-bold">
            {tTour('duration', {
              days: tour.durationDays,
              nights: tour.durationNights,
            })}
          </span>
        )}
      </div>

      <a
        href="#tour-enquiry"
        className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-saffron-700 px-6 py-3 font-bold text-white transition hover:bg-saffron-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-himalaya-900"
      >
        {tTour('ask_travel_expert')}
      </a>
    </div>
  </div>
</section>


      {/* Content */}
      <div className="mx-auto grid max-w-7xl gap-8 px-4 pb-28 pt-8 sm:px-6 sm:py-12 md:px-12 lg:grid-cols-3 lg:gap-12">
        {/* Main Content */}
        <div className="order-last min-w-0 space-y-16 lg:order-first lg:col-span-2">

          {/* Highlights */}
          {tour.highlights?.[
            locale
          ]?.length > 0 && (
            <section className="rounded-3xl border border-neutral-200 bg-white p-8 shadow-sm">
              <h2 className="mb-6 text-2xl font-semibold">
                {tTour('highlights')}
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                {tour.highlights[
                  locale
                ].map(
                  (
                    item: string,
                    index: number
                  ) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 rounded-2xl bg-neutral-50 p-4"
                    >
                      <span className="text-emerald-600">
                        ✓
                      </span>

                      <span>
                        {item}
                      </span>
                    </div>
                  )
                )}
              </div>
            </section>
          )}

          <TourInclusionsExclusions
            inclusions={tour.inclusions}
            exclusions={tour.exclusions}
            locale={locale}
          />

          {/* Itinerary */}
          <TourItineraryTimeline
            itinerary={
              tour.itinerary
            }
            locale={locale}
          />

          {/* Gallery */}
          <TourGallery
            gallery={
              tour.gallery
            }
          />

          {/* FAQ */}
          <TourFAQ
            faqs={tour.faqs}
          />

          {/* Reviews */}
          <TourReviews
            reviews={
              tour.reviews
            }
          />
        </div>

        {/* Sidebar */}
        <div className="order-first min-w-0 lg:order-last lg:col-span-1">
          <div className="lg:sticky lg:top-24 lg:max-h-[calc(100svh-7rem)] lg:overflow-y-auto lg:rounded-2xl">
            <TourBookingCard
              tour={tour}
              locale={locale}
            />
          </div>
        </div>
      </div>

      <RelatedTours tours={relatedTours} locale={locale} />

      <div
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-3 pt-2.5 shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.18)] backdrop-blur-md lg:hidden"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 0.625rem)' }}
      >
        <div className="mx-auto flex max-w-xl items-center gap-2">
          <a
            href="tel:+919060085635"
            className="flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full border border-himalaya-200 bg-white px-4 py-2.5 text-sm font-semibold text-himalaya-900 transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-95 hover:bg-himalaya-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-himalaya-700"
          >
            <Phone className="h-4 w-4 text-saffron-700" aria-hidden="true" />
            <span>{tTour('call_us')}</span>
          </a>

          <a
            href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-emerald-700 bg-emerald-700 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-95 hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>

          <a
            href="#tour-enquiry"
            className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-saffron-700 px-3 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-95 hover:bg-saffron-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-700"
          >
            {tTour('ask_travel_expert')}
          </a>
        </div>
      </div>
    </>
  );
}