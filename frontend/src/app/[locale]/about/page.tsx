import Hero from "@/components/about/Hero";
import Story from "@/components/about/Story";
import Leadership from "@/components/about/Leadership";
import CTA from "@/components/about/CTA";
import { ContactSection } from '@/components/sections/ContactSection';
import { WhyUs } from '@/components/sections/WhyUs';
import GoogleReviewSummary from '@/components/about/GoogleReviewSummary';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  getCanonicalUrl,
  ORGANIZATION_ID,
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
  const t = await getTranslations({ locale, namespace: 'about' });

  return buildPageMetadata({
    locale,
    href: '/about',
    title: t('meta_title'),
    description: t('meta_description'),
    absoluteTitle: true,
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: 'en' | 'kn' }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'about' });
  const tSections = await getTranslations({ locale, namespace: 'sections' });
  const pageUrl = getCanonicalUrl(locale, '/about');
  const homeUrl = getCanonicalUrl(locale, '/');

  const aboutSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: t('meta_title'),
    description: t('meta_description'),
    inLanguage: locale === 'kn' ? 'kn-IN' : 'en-IN',
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORGANIZATION_ID },
    mainEntity: {
      '@id': ORGANIZATION_ID,
    },
  };

  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: tSections('home_breadcrumb'), url: homeUrl },
    { name: t('about-title'), url: pageUrl },
  ]);

  return (
    <div className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Hero />
      <Story />
      <WhyUs locale={locale} />
      <GoogleReviewSummary />
      <Leadership />
      <CTA locale={locale} />
      <ContactSection />
    </div>
  );
}
