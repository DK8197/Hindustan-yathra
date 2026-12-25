# Hindustan Yatra — Prioritized SEO Fixes Action Plan

> **Status:** Awaiting user confirmation before modifying application code.

## Phase 1: Immediate Blockers (Critical)

0. **Align Canonical Host (`https://www.hindustanyatra.com`) Across Codebase & Handle Legacy Sitemap URL**
   - **Files:** `frontend/src/app/sitemap.ts`, `frontend/src/app/robots.ts`, `frontend/src/app/layout.tsx`, `frontend/src/app/[locale]/layout.tsx`, `frontend/src/app/[locale]/page.tsx`, `frontend/src/app/[locale]/tour/[slug]/page.tsx`, `frontend/next.config.mjs`
   - **Action:** Standardize `SITE_URL` (`https://www.hindustanyatra.com` matching the live Vercel/Cloudflare 308 redirect target) across `sitemap.ts`, `robots.ts`, `metadataBase`, canonicals, and JSON-LD, and add a `301` redirect in `next.config.mjs` for legacy `/sitemap_index.xml` → `/sitemap.xml` (plus advise resubmitting `https://www.hindustanyatra.com/sitemap.xml` in Google Search Console).

1. **Fix Missing Default OG / Twitter Image**
   - **Files:** `frontend/public/textures/hindustan-yatra-image.png`, `frontend/src/app/layout.tsx`, `frontend/src/app/[locale]/page.tsx`
   - **Action:** Create/ensure a valid 1200×630 OG image exists at `/textures/hindustan-yatra-image.png` (or update all fallback OG/Twitter image references to a verified existing asset) so social cards never 404.

2. **Remove Restricted `FAQPage` & Deprecated `HowTo` Schemas**
   - **File:** `frontend/src/app/[locale]/page.tsx`
   - **Action:** Remove the `FAQPage` and `HowTo` JSON-LD `<script>` blocks while keeping the visible HTML FAQ and trip-planning sections intact for users and GEO passage citability.

3. **Eliminate Soft 404s on Unknown Tour Slugs & Filter Inactive Tours**
   - **Files:** `frontend/src/lib/tours-repository.ts`, `frontend/src/app/[locale]/tour/[slug]/page.tsx`, `HY -  Backend/app/services/tour_service.py`, `HY -  Backend/app/blueprints/slug_details.py`
   - **Action:**
     - In `lookupTourBySlug`, track whether backend endpoints returned `404` vs network/5xx failure; return `{ status: 'not-found' }` when the tour genuinely doesn't exist so `tour/[slug]/page.tsx` invokes `notFound()` (HTTP 404).
     - In `tour/[slug]/page.tsx` `generateMetadata`, return `robots: { index: false, follow: false }` when `status === 'unavailable'`.
     - In `get_tour_by_slug` and `slug_details.get_tour`, filter `Tour.active == True` (matching `get_tours` and `list_tours`).

4. **Fix `x-default` Hreflang & Canonical Inheritance**
   - **Files:** `frontend/src/app/[locale]/layout.tsx`, `frontend/src/app/[locale]/about/page.tsx`, `frontend/src/app/[locale]/destinations/page.tsx`, `frontend/src/app/[locale]/contact/page.tsx`, `frontend/src/app/[locale]/gallery/page.tsx`, `frontend/src/app/[locale]/tour/[slug]/page.tsx`, `frontend/src/app/[locale]/cancellation-policy/page.tsx`, `frontend/src/app/[locale]/privacy-policy/page.tsx`, `frontend/src/app/[locale]/group-tour-terms/page.tsx`, `frontend/src/app/sitemap.ts`
   - **Action:**
     - Remove the default `alternates.canonical: '/${locale}'` from `[locale]/layout.tsx` so subpages never inherit the homepage canonical.
     - Add `'x-default': getPathname({ locale: 'en', href })` to `alternates.languages` on every public route and inside `sitemap.ts`.

---

## Phase 2: Quick Wins (High Impact, Low Effort)

5. **Harden `robots.ts` & Private Route `noindex`**
   - **Files:** `frontend/src/app/robots.ts`, `frontend/src/app/[locale]/dashboard/layout.tsx`, `frontend/src/app/admin/layout.tsx`
   - **Action:** Add `robots: { index: false, follow: false }` metadata to `dashboard/layout.tsx` and `admin/layout.tsx` (without nested `<html><body>` in admin if refactored safely, or keeping admin metadata separate); disallow `/en/dashboard`, `/kn/ಡ್ಯಾಶ್‌ಬೋರ್ಡ್`, `/en/login`, `/kn/ಲಾಗಿನ್` in `robots.ts` and remove non-standard `host`.

6. **Complete & Clean Up `sitemap.ts` + Remove `/destinations` 100-Tour Cap**
   - **Files:** `frontend/src/app/sitemap.ts`, `frontend/src/lib/tours-repository.ts`, `frontend/src/app/[locale]/destinations/page.tsx`
   - **Action:** Add `/privacy-policy`, `/cancellation-policy`, and `/group-tour-terms` to `staticPaths`; include `x-default` alternates; remove ignored `changeFrequency`/`priority` and identical dynamic `new Date()` `lastModified`; deduplicate tour slugs and paginate `/destinations` beyond 100 tours.

7. **Upgrade Page Titles, Meta Descriptions, OG/Twitter Cards, & Localized Policy Metadata**
   - **Files:** `frontend/src/messages/en.json`, `frontend/src/messages/kn.json`, `frontend/src/lib/policy-content.ts`, `about/page.tsx`, `destinations/page.tsx`, `contact/page.tsx`, `gallery/page.tsx`, `tour/[slug]/page.tsx`, and the 3 policy pages.
   - **Action:**
     - Add dedicated SEO title/description message keys (30–60 char titles, 120–160 char descriptions) for `contact`, `gallery`, `destinations`, `about`, and localized `en`/`kn` metadata for policy pages.
     - Add complete `openGraph` and `twitter` metadata to all inner pages and `tour/[slug]/page.tsx`.

8. **Add `/llms.txt` for AI Search (GEO)**
   - **File:** `frontend/public/llms.txt`
   - **Action:** Create structured `/llms.txt` detailing Hindustan Yatra's services, key pages (`/en`, `/kn`, `/en/destinations`, `/en/about`, `/en/contact`, `/en/gallery`, policies), Hubballi address, and contact info.

9. **Add Security Headers in `next.config.mjs`**
   - **File:** `frontend/next.config.mjs`
   - **Action:** Add `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Strict-Transport-Security` for `/:path*`.

---

## Phase 3: Strategic Improvements (High Impact, Medium Effort)

10. **Enrich Structured Data & Visible Breadcrumbs**
    - **Files:** `frontend/src/app/[locale]/page.tsx`, `tour/[slug]/page.tsx`, `about/page.tsx`, `contact/page.tsx`, `destinations/page.tsx`, `gallery/page.tsx`, policy pages
    - **Action:**
      - Enrich homepage `TravelAgency` (`logo`, `image`, `sameAs`, `geo`, `email`, all phones) and localize `WebSite` `SearchAction` (`locale`).
      - Enrich `TouristTrip` on `tour/[slug]/page.tsx` (`url`, `image`, `provider`, `itinerary` `ItemList`, `offers.url` & `availability`, `review`/`aggregateRating` when present) and render visible + JSON-LD `BreadcrumbList`.
      - Add `AboutPage`, `ContactPage`, `CollectionPage`/`ItemList`, `ImageGallery`, and `BreadcrumbList` JSON-LD to inner pages.

11. **Optimize CWV Preloads, Image Delivery, & SSR Upcoming Tours**
    - **Files:** `frontend/src/app/layout.tsx`, `frontend/src/app/[locale]/page.tsx`, `frontend/src/components/sections/HeroSection.tsx`, `frontend/src/components/sections/HeroAlbum.tsx`, `frontend/src/components/gallery/InfiniteGallery.tsx`
    - **Action:**
      - Remove the global `hero-desktop.webp` `<link rel="preload">` from root `app/layout.tsx` (so non-home pages don't waste bandwidth).
      - Remove `unoptimized` on CDN images where `next.config.mjs` already whitelists the domain, and avoid rendering duplicate `priority` carousel images in hidden DOM branches.
      - Pass initial server-fetched `upcomingTours` from `HomePage` into `HeroSection` so upcoming tour dates appear in SSR HTML.
      - Add `decoding="async"` on gallery images and improve descriptive alt text.

12. **Semantic HTML, Internal Linking, Brand Consistency & Backend Schema Alignment**
    - **Files:** `frontend/src/components/ui/Footer.tsx`, `frontend/src/components/ui/Navbar.tsx`, `frontend/src/components/sections/HeroSection.tsx`, `frontend/src/app/admin/layout.tsx`, `HY -  Backend/app/schemas/tour_schema.py`
    - **Action:** Fix `Footer.tsx` heading levels (`<h2>` / `<h3>` or styled `<p>` + `<h2>`), link footer tour categories to `/destinations`, standardize `"Hindustan Yatra"` spelling in alt/aria text, fix nested `<html>` in `admin/layout.tsx` (or refactor root layout cleanly via route groups if desired—keep minimal & safe), and add `seo` field definitions to `TourSchema`.
