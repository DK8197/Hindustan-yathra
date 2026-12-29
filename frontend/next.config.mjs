import createNextIntlPlugin from 'next-intl/plugin';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const imageCdnEnv = process.env.NEXT_PUBLIC_R2_PUBLIC_URL?.replace(/['"]/g, '').trim();
const imageCdnUrl =
  imageCdnEnv && !imageCdnEnv.includes('instabotai.online')
    ? imageCdnEnv
    : 'https://cdn.hindustanyatra.com';

const imageCdnHostname = imageCdnUrl.startsWith('http')
  ? new URL(imageCdnUrl).hostname
  : imageCdnUrl;

const withNextIntl = createNextIntlPlugin(
  './src/i18n/request.ts'
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: path.join(__dirname, '../'),
  reactStrictMode: true,

  images: {
    unoptimized: true,
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
      {
        protocol: 'https',
        hostname: 'cdn.hindustanyatra.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.instabotai.online',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.hindustanyathra.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: imageCdnHostname,
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'hindustanyatra.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.hindustanyatra.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'hindustan-yathra.onrender.com',
        pathname: '/**',
      },
    ],
    formats: ['image/avif', 'image/webp'],
  },

  experimental: {
    optimizePackageImports: ['lucide-react', 'recharts'],
  },

  async redirects() {
    return [
      {
        source: '/sitemap_index.xml',
        destination: '/sitemap.xml',
        permanent: true,
      },
      {
        source: '/wp-sitemap.xml',
        destination: '/sitemap.xml',
        permanent: true,
      },
      {
        source: '/packages',
        destination: '/en/destinations',
        permanent: true,
      },
      {
        source: '/packages/:slug',
        destination: '/en/tour/:slug',
        permanent: true,
      },
      {
        source: '/tour/char_dham_yatra',
        destination: '/en/tour/chardham-yatra-yamunotri-gangotri-kedarnath-badrinath-17-days-16-dmt',
        permanent: true,
      },
      {
        source: '/en/tour/char_dham_yatra',
        destination: '/en/tour/chardham-yatra-yamunotri-gangotri-kedarnath-badrinath-17-days-16-dmt',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'hindustanyathra.com' }],
        destination: 'https://www.hindustanyatra.com/:path*',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.hindustanyathra.com' }],
        destination: 'https://www.hindustanyatra.com/:path*',
        permanent: true,
      },
    ];
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(self)',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
      {
        source: '/models/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/static-media/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/textures/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);