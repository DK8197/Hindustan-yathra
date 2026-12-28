import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

const DISALLOWED_PATHS = [
  '/admin',
  '/api',
  '/en/dashboard',
  '/kn/%E0%B2%A1%E0%B3%8D%E0%B2%AF%E0%B2%BE%E0%B2%B6%E0%B3%8D%E2%80%8C%E0%B2%AC%E0%B3%8B%E0%B2%B0%E0%B3%8D%E0%B2%A1%E0%B3%8D',
  '/en/login',
  '/kn/%E0%B2%B2%E0%B2%BE%E0%B2%97%E0%B2%BF%E0%B2%A8%E0%B3%8D',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: DISALLOWED_PATHS,
      },
      // OpenAI crawlers
      { userAgent: 'GPTBot', allow: '/', disallow: DISALLOWED_PATHS },
      { userAgent: 'OAI-SearchBot', allow: '/', disallow: DISALLOWED_PATHS },
      { userAgent: 'ChatGPT-User', allow: '/', disallow: DISALLOWED_PATHS },
      // Anthropic
      { userAgent: 'ClaudeBot', allow: '/', disallow: DISALLOWED_PATHS },
      { userAgent: 'Claude-SearchBot', allow: '/', disallow: DISALLOWED_PATHS },
      { userAgent: 'Claude-User', allow: '/', disallow: DISALLOWED_PATHS },
      { userAgent: 'anthropic-ai', allow: '/', disallow: DISALLOWED_PATHS },
      // Google, Bing & traditional search crawlers
      { userAgent: 'Googlebot', allow: '/', disallow: DISALLOWED_PATHS },
      { userAgent: 'Bingbot', allow: '/', disallow: DISALLOWED_PATHS },
      { userAgent: 'Google-Extended', allow: '/', disallow: DISALLOWED_PATHS },
      // Other AI search and indexing crawlers
      { userAgent: 'PerplexityBot', allow: '/', disallow: DISALLOWED_PATHS },
      { userAgent: 'Applebot-Extended', allow: '/', disallow: DISALLOWED_PATHS },
      { userAgent: 'Amazonbot', allow: '/', disallow: DISALLOWED_PATHS },
      { userAgent: 'Bytespider', allow: '/', disallow: DISALLOWED_PATHS },
      { userAgent: 'CCBot', allow: '/', disallow: DISALLOWED_PATHS },
      { userAgent: 'Meta-ExternalAgent', allow: '/', disallow: DISALLOWED_PATHS },
      { userAgent: 'Meta-ExternalFetcher', allow: '/', disallow: DISALLOWED_PATHS },
      { userAgent: 'cohere-ai', allow: '/', disallow: DISALLOWED_PATHS },
      { userAgent: 'YouBot', allow: '/', disallow: DISALLOWED_PATHS },
      { userAgent: 'Diffbot', allow: '/', disallow: DISALLOWED_PATHS },
      { userAgent: 'DuckAssistBot', allow: '/', disallow: DISALLOWED_PATHS },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
