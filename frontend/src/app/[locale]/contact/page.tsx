import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ContactSection } from '@/components/sections/ContactSection';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  getCanonicalUrl,
  ORGANIZATION_ID,
  WEBSITE_ID,
} from '@/lib/seo';

type Params = { locale: 'en' | 'kn' };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'sections' });

  return buildPageMetadata({
    locale,
    href: '/contact',
    title: t('contact_meta_title'),
    description: t('contact_meta_description'),
  });
}

export default async function ContactPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<{ destination?: string }>;
}) {
  const [{ locale }, { destination }] = await Promise.all([params, searchParams]);
  const t = await getTranslations({ locale, namespace: 'sections' });
  const pageUrl = getCanonicalUrl(locale, '/contact');
  const homeUrl = getCanonicalUrl(locale, '/');

  const contactSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: t('contact_meta_title'),
    description: t('contact_meta_description'),
    inLanguage: locale === 'kn' ? 'kn-IN' : 'en-IN',
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: { '@id': ORGANIZATION_ID },
  };

  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: t('home_breadcrumb'), url: homeUrl },
    { name: t('contact'), url: pageUrl },
  ]);

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <ContactSection initialDestination={destination} headingLevel="h1" />
    </div>
  );
}
