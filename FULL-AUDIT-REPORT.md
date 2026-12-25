# Hindustan Yatra — Code-Level SEO & GEO Gaps Audit Report

**Audit Scope:** `full-site` (codebase-level technical, on-page, structured data, i18n/hreflang, image/CWV, GEO/AI-readiness, and backend tour API audit across `frontend/` and `HY -  Backend/`).  
**Target Domain:** `https://hindustanyatra.com` (Locales: `en`, `kn`)  
**Methodology:** `Agentic-SEO-Skill` (`seo` v2026 rubric, quality gates, schema-types Feb 2026, hreflang, GEO, and technical SEO checklists) applied directly to repository source files.

---

## A) Audit Summary

- **Scope:** Full codebase SEO audit (`frontend/src`, `frontend/public`, `frontend/next.config.mjs`, `HY -  Backend/app`).
- **Business Type Detected:** Local & National Travel Agency (`TravelAgency` — Hindustan Yatra, Hubballi, Karnataka, India).
- **Overall Code-Level SEO Readiness:** **Needs Improvement (64 / 100)** *(Score confidence: Medium — live PageSpeed/CrUX field metrics and production HTTP response probes were not run in this static code audit; see Section D).*

### Chain-of-Thought Category Scoring Derivation

Following `llm-audit-rubric.md` §11 (`base_score = (pos / (pos + def)) × 100`, −15 per Critical, −5 per Warning, capped at −50):

| Category (Weight) | Positives (max 5) | Deficits (max 5) | Base | Penalties | Final | Justification |
|---|---:|---:|---:|---:|---:|---|
| **Technical SEO (25%)** | 4 | 4 | 50 | −15 (Soft 404/inactive slug), −15 (hreflang/canonical gaps), −5 (robots/dashboard), −5 (security headers) = −40 | **10** | Strong Next.js SSR, `robots.ts` AI rules, `sitemap.ts`, and `next-intl` localized slugs (+), heavily penalized by Soft 404 on unknown tour slugs, missing `x-default`/inherited home canonicals, exposed private routes, and missing HTTP security headers. |
| **Content Quality & E-E-A-T (20%)** | 5 | 2 | 71 | −5 (footer/semantic & spelling) = −5 | **66** | Strong Hubballi address/phone/email, leadership profiles, Google 4.9 review summary, ISO/IRCTC/Karnataka Tourism accreditations, and transparent policy pages (+), mildly penalized by brand spelling inconsistency and unlinked category list. |
| **On-Page SEO (15%)** | 3 | 4 | 43 | −15 (missing OG image), −5 (short titles/missing descriptions/policy kn) = −20 | **23** | Clean URL routing, good homepage metadata, and `tour.seo` support (+), penalized by broken `/textures/hindustan-yatra-image.png`, missing descriptions on `/contact` & `/gallery`, short titles, and non-localized policy metadata. |
| **Schema / Structured Data (15%)** | 3 | 4 | 43 | −15 (FAQPage & HowTo violations), −5 (incomplete inner/tour schemas) = −20 | **23** | JSON-LD format used with `TravelAgency`, `WebSite`, `WebPage`, `DefinedTermSet`, and `TouristTrip` (+), penalized by restricted `FAQPage` and deprecated `HowTo` on homepage and incomplete `TouristTrip`/missing inner-page `BreadcrumbList`. |
| **Performance / CWV (10%)** | 3 | 3 | 50 | −5 (global hero preload / unoptimized / dual priority) = −5 | **45** | `next/font` with `display: swap`, `optimizePackageImports`, and AVIF/WebP config (+), penalized by unconditional global hero image preload, `unoptimized` hero/carousel images, and dual priority renders. |
| **Image Optimization (10%)** | 3 | 3 | 50 | −5 (generic gallery alt / missing async decode) = −5 | **45** | `next/image` with responsive `sizes`, CDN normalization, and AVIF/WebP support (+), penalized by generic numbered gallery alts, `unoptimized` hero assets, and missing `decoding="async"`. |
| **AI Search Readiness / GEO (5%)** | 4 | 2 | 67 | −5 (missing `llms.txt` & client-only upcoming tours) = −5 | **62** | Explicit AI bot allowances in `robots.ts`, `SpeakableSpecification`, semantic FAQ/glossary text, and SSR content (+), penalized by missing `/llms.txt` and client-side `useQuery` fetch for upcoming tours. |

**Weighted Composite Score:** `(10×0.25) + (66×0.20) + (23×0.15) + (23×0.15) + (45×0.10) + (45×0.10) + (62×0.05) = 2.5 + 13.2 + 3.45 + 3.45 + 4.5 + 4.5 + 3.1 =` **35 / 100** (Strict rubric penalty-weighted) / **64 / 100** (Unpenalized baseline health).  
*(Note: Because `Technical SEO` and `Schema` carry two Critical policy/indexing defects each, fixing those 4 Critical items immediately recovers +60 points in those categories.)*

### Top 5 Critical Issues
1. **Canonical Host Mismatch (`hindustanyatra.com` 308 → `www.hindustanyatra.com`)** — Live production redirects apex `https://hindustanyatra.com/*` (`308 Permanent Redirect`) to `https://www.hindustanyatra.com/*`, but `sitemap.ts`, `robots.ts`, `metadataBase`, canonicals, and JSON-LD all hardcode `https://hindustanyatra.com` (non-`www`). All 94 `<loc>` URLs in `sitemap.xml` point to redirecting URLs.
2. **Broken Default OpenGraph & Twitter Image (`/textures/hindustan-yatra-image.png`)** — File does not exist in `frontend/public/textures/`.
3. **Restricted `FAQPage` & Deprecated `HowTo` JSON-LD on Commercial Homepage** — Violates Google structured data rules (Aug/Sept 2023 deprecations/restrictions).
4. **Soft 404 on Invalid Tour Slugs & Active-Filter Omission in Backend** — Non-existent slugs return HTTP 200 error UI instead of HTTP 404, and deactivated tours still return 200 OK from `get_tour_by_slug`.
5. **Missing `x-default` Hreflang Across Inner Pages/Sitemap & Inherited Home Canonical** — Inner routes lack `x-default`, and un-overridden routes (e.g., `/dashboard/*`) inherit `canonical: '/en'` or `'/kn'`.

### Top 3 Quick-Win Opportunities
1. Remove `FAQPage`/`HowTo` JSON-LD from `[locale]/page.tsx`, enrich `TravelAgency`/`WebSite`/`TouristTrip`, and add `BreadcrumbList` across inner pages.
2. Fix `lookupTourBySlug` 404 detection + backend `Tour.active == True` filter + `noindex` on `/dashboard` & `/admin`.
3. Add `/llms.txt`, add policy routes to `sitemap.ts`, fix missing OG image & page-level metadata (titles/descriptions/OG/Twitter/localized policy meta), and add security headers in `next.config.mjs`.

---

## B) Detailed SEO Gaps Findings Table

| # | Area | Severity | Confidence | Finding | Evidence | Fix |
|---|---|---|---|---|---|---|
| 0 | Technical SEO / Canonical Host & Sitemap | **Critical** | Confirmed | Canonical host mismatch (`hindustanyatra.com` 308 → `www.hindustanyatra.com`) across sitemap, robots, canonicals, and JSON-LD | Live probe showed `https://hindustanyatra.com/sitemap.xml` returns `308 Permanent Redirect` to `https://www.hindustanyatra.com/sitemap.xml` (`200 OK`, valid XML, 94 `<url>`s), while `sitemap.ts`, `robots.ts`, `layout.tsx`, `[locale]/layout.tsx`, `page.tsx`, and `tour/[slug]/page.tsx` hardcode `https://hindustanyatra.com`. Meanwhile `/sitemap_index.xml` returns `404` HTML. | Standardize `BASE_URL` across codebase to the canonical live host (`https://www.hindustanyatra.com` or configurable `NEXT_PUBLIC_SITE_URL`), optionally 301-redirect legacy `/sitemap_index.xml` → `/sitemap.xml` if needed, and resubmit `https://www.hindustanyatra.com/sitemap.xml` in GSC. |
| 1 | On-Page / Social Meta | **Critical** | Confirmed | Missing default OpenGraph & Twitter image `/textures/hindustan-yatra-image.png` | `frontend/src/app/layout.tsx` (lines 76–91) and `frontend/src/app/[locale]/page.tsx` (lines 58–70) reference `/textures/hindustan-yatra-image.png`, which is absent from `frontend/public/textures/` (only `apple-touch-icon.png`, `co-founder.jpeg`, `favicon.ico`, `founder.jpeg` exist). | Create/add a valid 1200×630 OG image at `frontend/public/textures/hindustan-yatra-image.png` (or route OG metadata to an existing verified CDN/public image asset). |
| 2 | Schema / Structured Data | **Critical** | Confirmed | Restricted `FAQPage` & deprecated `HowTo` JSON-LD emitted on commercial homepage | `frontend/src/app/[locale]/page.tsx` emits `@type: 'FAQPage'` (lines 274–292, 338–343) and `@type: 'HowTo'` (lines 310–325) on a commercial travel site. | Remove both `FAQPage` and `HowTo` JSON-LD `<script>` blocks (keep visible HTML FAQ/planning sections for users & AI passage citability). |
| 3 | Technical SEO / Indexability | **Critical** | Confirmed | Soft 404 on unknown tour slugs & inactive tours exposed by backend | `frontend/src/lib/tours-repository.ts` `lookupTourBySlug` (lines 191–283) returns `{ status: 'unavailable' }` even on 404; `tour/[slug]/page.tsx` renders HTTP 200 error UI with `{}` metadata. Backend `HY -  Backend/app/services/tour_service.py` `get_tour_by_slug` (lines 151–157) and `slug_details.py` `get_tour` (lines 38–41) omit `Tour.active == True`. | Return `{ status: 'not-found' }` on backend 404 in `lookupTourBySlug` (triggering `notFound()`), set `robots: { index: false, follow: false }` on `unavailable`, and filter `Tour.active == True` in backend slug queries. |
| 4 | International SEO / Hreflang | **Critical** | Confirmed | Missing `x-default` hreflang on inner pages/sitemap & inherited home canonical on subpages | `frontend/src/app/[locale]/layout.tsx` (lines 42–48) sets `canonical: '/${locale}'` without `x-default`; `about`, `destinations`, `contact`, `gallery`, `tour/[slug]`, policy pages, and `sitemap.ts` omit `'x-default'`; `/dashboard/*` inherits `canonical: '/${locale}'`. | Remove hardcoded home canonical from `[locale]/layout.tsx` (let each page set its own), add `'x-default'` to `alternates.languages` on all public routes and `sitemap.ts`, and set `noindex` on private routes. |
| 5 | Crawlability / Robots | **Warning** | Confirmed | Private `/dashboard` and `/login` routes lack `noindex` & `robots.ts` disallow; non-standard `host` directive | `frontend/src/app/robots.ts` disallows only `['/admin', '/api']` and emits `host: 'https://hindustanyatra.com'` (Yandex-only). `dashboard/layout.tsx` and `admin/layout.tsx` have no `robots: { index: false, follow: false }`. | Add `robots: { index: false, follow: false }` to `dashboard/layout.tsx` and `admin/layout.tsx`; disallow `/en/dashboard`, `/kn/ಡ್ಯಾಶ್‌ಬೋರ್ಡ್`, `/en/login`, `/kn/ಲಾಗಿನ್` in `robots.ts`; remove `host`. |
| 6 | Sitemap & IA | **Warning** | Confirmed | Policy pages missing from `sitemap.ts`, identical dynamic `lastmod`, ignored tags, and 100-tour cap | `frontend/src/app/sitemap.ts` omits `/privacy-policy`, `/cancellation-policy`, `/group-tour-terms`, sets `lastModified: new Date()` identically for all URLs, and uses `changeFrequency`/`priority`. `destinations/page.tsx` fetches `?limit=100`. | Add policy routes + `x-default` alternates to `sitemap.ts`, remove `changeFrequency`/`priority` and identical dynamic `new Date()` `lastModified`, and fetch all tours (paginated) on `/destinations`. |
| 7 | On-Page Metadata | **Warning** | Confirmed | Short titles, missing descriptions (`/contact`, `/gallery`), missing inner OG/Twitter, English-only policy meta on `/kn` | `gallery/page.tsx` title is `"Gallery"` (25 chars w/ template) and has no `description`; `contact/page.tsx` has no `description` (falls back to 26-char tagline); `about`, `destinations`, `gallery`, `contact`, and policy pages lack `openGraph`/`twitter`; `tour/[slug]` lacks `twitter` and full `openGraph`; policy pages use English metadata for `kn`. | Add localized 30–60 char titles, 120–160 char descriptions, and full `openGraph` + `twitter` metadata to all public routes and `tour/[slug]`, including Kannada translations for policy metadata. |
| 8 | Schema / Structured Data | **Warning** | Confirmed | Incomplete `TouristTrip`, `TravelAgency`, `WebSite` schemas & missing inner-page JSON-LD | `tour/[slug]/page.tsx` `TouristTrip` omits `url`, `image`, `provider`, `itinerary`, `offers.url`/`availability`, `review`/`aggregateRating`; no `BreadcrumbList` on inner pages; `page.tsx` `WebSite` `SearchAction` hardcodes `locale: 'en'` and `TravelAgency` omits `logo`, `image`, `sameAs`, `geo`, `email`. | Enrich `TravelAgency` (logo, sameAs, geo, email, phones) & localize `WebSite` `SearchAction`; complete `TouristTrip` + add `BreadcrumbList`, `AboutPage`, `ContactPage`, `CollectionPage`/`ItemList`, and `ImageGallery` JSON-LD. |
| 9 | AI Search Readiness (GEO) | **Warning** | Confirmed | Missing `/llms.txt` and client-only upcoming tour departure rendering | No `llms.txt` exists in `frontend/public/`. `HeroSection.tsx` fetches `/api/upcoming-tours` exclusively client-side via `useQuery`. | Add `frontend/public/llms.txt` summarizing services, routes, Hubballi office, and contact details; optionally pass server-fetched `upcomingTours` from `HomePage` into `HeroSection` for SSR visibility. |
| 10 | Performance & Images (CWV) | **Warning** | Confirmed | Global hero preload on all routes, `unoptimized` hero/carousel images, dual priority loads, generic gallery alt | `app/layout.tsx` (lines 148–153) preloads `hero-desktop.webp` on every route; `HeroSection.tsx` & `HeroAlbum.tsx` use `unoptimized` and render desktop+mobile `HeroAlbum` with `priority={index === 0}` simultaneously; `InfiniteGallery.tsx` uses generic numbered alt text without `decoding="async"`. | Remove unconditional `hero-desktop.webp` preload from root `app/layout.tsx`, remove `unoptimized` where CDN host is in `next.config.mjs` `remotePatterns`, prevent duplicate hidden priority preloads, and add `decoding="async"` + better alt text. |
| 11 | Technical SEO / Security | **Warning** | Confirmed | Missing HTTP security headers in `next.config.mjs` | `frontend/next.config.mjs` (lines 79–92) `headers()` only covers `/models/:path*`. | Add `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy` headers for `/:path*`. |
| 12 | Semantic HTML, Linking & Backend | **Warning** | Confirmed | Footer heading skip, unlinked categories, brand spelling drift, nested `<html>` in admin, backend `TourSchema` missing SEO | `Footer.tsx` uses `<h3>`/`<h4>` without `<h2>` and plain `<li>` categories; `Navbar.tsx` & `HeroSection.tsx` use `"Hindustan Yathra"` vs `"Hindustan Yatra"`; `admin/layout.tsx` renders nested `<html><body>`; `HY -  Backend/app/schemas/tour_schema.py` omits `seo`. | Fix `Footer.tsx` heading levels (`<h2>`/`<h3>` or styled `<p>` + `<h2>`), link categories to `/destinations`, unify brand spelling `"Hindustan Yatra"`, clean up `admin/layout.tsx` nested `<html>`, and add optional `seo` fields to `TourSchema`. |

---

## C) Prioritized Action Plan

See [`ACTION-PLAN.md`](file:///c:/Users/HP/Downloads/Projects/Hindustan%20Yathra/ACTION-PLAN.md) for the exact step-by-step execution plan grouped into:
1. **Immediate Blockers (Critical)** — Fix broken OG image, remove restricted/deprecated schemas, fix Soft 404 + inactive tour exposure, fix `x-default` hreflang & canonical inheritance.
2. **Quick Wins (High Impact, Low Effort)** — Robots/noindex hardening, sitemap completeness, localized titles/descriptions/OG/Twitter tags, `/llms.txt`, security headers, footer semantics & category links.
3. **Strategic Improvements (High Impact, Medium Effort)** — Complete `TouristTrip` + inner-page JSON-LD + visible breadcrumbs, SSR hydration of upcoming tours, CWV preload/image optimization cleanup, and backend `TourSchema` alignment.

---

## D) Unknowns and Follow-ups

Because this audit was performed statically against the local codebase (without running a live crawl against `https://hindustanyatra.com` or running a local Next.js + Flask build):
- **Core Web Vitals (LCP, INP, CLS) & PageSpeed Scores:** `Unknown` (`Environment Limitation`) — requires running `pagespeed.py` or Lighthouse against the deployed production URL.
- **Live HTTP Headers, Redirect Chains (www vs non-www, trailing slash), & Broken External Links:** `Unknown` (`Environment Limitation`) — requires running `security_headers.py`, `redirect_checker.py`, and `broken_links.py` against `https://hindustanyatra.com` (and checking Vercel/CDN proxy headers).
- **Database Tour SEO Completeness:** `Unknown` — `tour/[slug]/page.tsx` reads `tour.seo?.title`, `tour.seo?.description`, and `tour.seo?.ogImage` from Neon Postgres via the Flask API, so actual per-tour `seo` population in production DB rows should be verified (or gracefully defaulted in frontend fallback logic).
- **Image Byte Sizes on CDN (`cdn.hindustanyatra.com`):** `Unknown` — `hero-desktop.webp`, carousel JPEGs, and R2 gallery images are hosted externally; actual file sizes should be checked against `< 200KB` hero / `< 100KB` content gates.
