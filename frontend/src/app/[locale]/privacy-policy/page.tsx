import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PolicyPage } from '@/components/sections/PolicyPage';
import { privacyPolicy } from '@/lib/policy-content';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  getCanonicalUrl,
  ORGANIZATION_ID,
  WEBSITE_ID,
} from '@/lib/seo';

type Params = { locale: 'en' | 'kn' };
const href = '/privacy-policy' as const;

export const dynamic = 'force-static';
export const revalidate = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  return buildPageMetadata({
    locale,
    href,
    title: privacyPolicy.seoTitle[locale],
    description: privacyPolicy.seoDescription[locale],
  });
}

export default async function PrivacyPolicyPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const tSections = await getTranslations({ locale, namespace: 'sections' });
  const pageUrl = getCanonicalUrl(locale, href);
  const homeUrl = getCanonicalUrl(locale, '/');

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: privacyPolicy.seoTitle[locale],
    description: privacyPolicy.seoDescription[locale],
    inLanguage: locale === 'kn' ? 'kn-IN' : 'en-IN',
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORGANIZATION_ID },
  };

  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: tSections('home_breadcrumb'), url: homeUrl },
    { name: privacyPolicy.seoTitle[locale], url: pageUrl },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <PolicyPage doc={privacyPolicy} />
    </>
  );
}
