import type { Tour, TourCategory, UpcomingTour } from '@/types/tour';

// Tour repository: connects directly to the backend API for all tour data.
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const API_FETCH_TIMEOUT_MS = 8000;

async function fetchWithTimeout(
  url: string,
  init: RequestInit & { next?: { revalidate?: number | false; tags?: string[] } },
): Promise<Response> {
  const signal =
    typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal
      ? AbortSignal.timeout(API_FETCH_TIMEOUT_MS)
      : undefined;
  return fetch(url, { ...init, ...(signal ? { signal } : {}) });
}


export async function getAllTours(): Promise<Tour[]> {
  try {
    const response = await fetchWithTimeout(
      `${API_URL}/api/v1/tours`,
      {
        next: { revalidate: 3600 },
        headers: {
          'X-App-Key': process.env.API_SECRET ?? '',
        },
      }
    );

    if (!response.ok) return [];
    const data: unknown = await response.json();
    return Array.isArray(data) ? (data as Tour[]) : [];
  } catch {
    return [];
  }
}


export interface AdminTourSummary {
  id: number;
  slug: string;
  title?: { en?: string };
  category?: string;
  durationDays?: number | null;
  durationNights?: number | null;
  priceFrom?: number | null;
  isDomestic?: boolean;
  active: boolean;
}

export async function getAllToursAdmin(): Promise<{
  items: AdminTourSummary[];
  pagination: { total: number };
}> {
  const limit = 100;
  let page = 1;
  const allTours: AdminTourSummary[] = [];
  let total: number | undefined;

  while (true) {
    const response = await fetch(
      `${API_URL}/api/v1/admin/tours?page=${page}&limit=${limit}`,
      {
        headers: {
          'X-App-Key': process.env.API_SECRET!,
        },
        cache: 'no-store',
      }
    );

    if (!response.ok) {
      throw new Error(
        `Failed to fetch admin tours: ${response.status}`
      );
    }

    const data: unknown = await response.json();

    // Support both paginated and array responses.
    if (Array.isArray(data)) {
      allTours.push(...(data as AdminTourSummary[]));
      break;
    }

    if (!data || typeof data !== 'object') break;
    const payload = data as {
      items?: unknown;
      pagination?: { total?: unknown };
    };

    const items = Array.isArray(payload.items)
      ? payload.items as AdminTourSummary[]
      : [];

    if (items.length === 0) {
      total = typeof payload.pagination?.total === 'number'
        ? payload.pagination.total
        : undefined;
      break;
    }

    allTours.push(...items);
    total = typeof payload.pagination?.total === 'number'
      ? payload.pagination.total
      : undefined;

    // Stop when all records reported by the API are fetched.
    if (
      typeof total === 'number' &&
      allTours.length >= total
    ) {
      break;
    }

    // If pagination metadata is missing, avoid looping forever.
    if (typeof total !== 'number') {
      break;
    }

    page += 1;
  }

  return {
    items: allTours,
    pagination: {
      total: total ?? allTours.length,
    },
  };
}


export async function getFeaturedTours(): Promise<Tour[]> {
  const result = await getFeaturedToursResult();
  return result.tours;
}

export async function getFeaturedToursResult(): Promise<{
  tours: Tour[];
  loadFailed: boolean;
}> {
  try {
    const response = await fetchWithTimeout(
      `${API_URL}/api/v1/tours/featured`,
      {
        headers: {
          'X-App-Key': process.env.API_SECRET ?? '',
        },
        next: { revalidate: 3600, tags: ['tours', 'featured-tours'] },
      }
    );

    if (!response.ok) {
      return { tours: [], loadFailed: true };
    }

    const data: unknown = await response.json();
    return Array.isArray(data)
      ? { tours: data as Tour[], loadFailed: false }
      : { tours: [], loadFailed: true };
  } catch {
    return { tours: [], loadFailed: true };
  }
}

export async function getToursByCategory(
  category: TourCategory
): Promise<Tour[]> {
  try {
    const response = await fetchWithTimeout(
      `${API_URL}/api/v1/tours/category/${encodeURIComponent(category)}`,
      {
        headers: {
          'X-App-Key': process.env.API_SECRET ?? '',
        },
        next: { revalidate: 3600, tags: ['tours'] },
      }
    );

    if (!response.ok) return [];
    const data: unknown = await response.json();
    return Array.isArray(data) ? (data as Tour[]) : [];
  } catch {
    return [];
  }
}

export type TourLookupResult =
  | { status: 'found'; tour: Tour }
  | { status: 'not-found' }
  | { status: 'unavailable' };

function parseTourPayload(input: unknown): Record<string, unknown> | null {
  let data = input;
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data);
    } catch {
      return null;
    }
  }
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const rec = { ...(data as Record<string, unknown>) };
    if ('slug' in rec) {
      if (!rec.heroImage && typeof rec.hero_image === 'string') {
        rec.heroImage = rec.hero_image;
      }
      return rec;
    }
  }
  return null;
}

export async function getAllToursPaginated(): Promise<{
  tours: Tour[];
  loadFailed: boolean;
}> {
  const limit = 100;
  let page = 1;
  const allTours: Tour[] = [];

  try {
    while (true) {
      const response = await fetchWithTimeout(
        `${API_URL}/api/v1/tours?page=${page}&limit=${limit}`,
        {
          next: {
            revalidate: 3600,
            tags: ['tours', 'featured-tours'],
          },
          headers: {
            'X-App-Key': process.env.API_SECRET ?? '',
          },
        }
      );

      if (!response.ok) {
        return allTours.length > 0
          ? { tours: allTours, loadFailed: false }
          : { tours: [], loadFailed: true };
      }

      const data = (await response.json()) as {
        items?: Tour[];
        pagination?: { has_next?: boolean; pages?: number };
      };
      const items = Array.isArray(data.items) ? data.items : [];
      allTours.push(...items);

      if (!data.pagination?.has_next || items.length === 0 || page >= 50) {
        break;
      }

      page += 1;
    }

    return { tours: allTours, loadFailed: false };
  } catch {
    return allTours.length > 0
      ? { tours: allTours, loadFailed: false }
      : { tours: [], loadFailed: true };
  }
}

export async function getPublicUpcomingTours(): Promise<UpcomingTour[]> {
  try {
    const response = await fetchWithTimeout(`${API_URL}/api/v1/upcoming-tours`, {
      headers: {
        'X-App-Key': process.env.API_SECRET ?? '',
      },
      next: {
        revalidate: 86400,
        tags: ['tours', 'upcoming-tours'],
      },
    });

    if (!response.ok) return [];
    const data: unknown = await response.json();
    return Array.isArray(data) ? (data as UpcomingTour[]) : [];
  } catch {
    return [];
  }
}

export async function lookupTourBySlug(
  slug: string
): Promise<TourLookupResult> {
  const headers = {
    'X-App-Key': process.env.API_SECRET ?? '',
  };

  let primaryTour: Record<string, unknown> | null = null;
  let sawNotFound = false;
  let sawServerError = false;

  // 1. Fetch tour by slug from /api/v1/tours/slug/<slug>
  try {
    const response = await fetchWithTimeout(
      `${API_URL}/api/v1/tours/slug/${encodeURIComponent(slug)}`,
      {
        next: { revalidate: 3600, tags: ['tours'] },
        headers,
      }
    );

    if (response.ok) {
      primaryTour = parseTourPayload(await response.json());
    } else if (response.status === 404) {
      sawNotFound = true;
    } else {
      sawServerError = true;
    }
  } catch {
    sawServerError = true;
  }

  // 2. Fallback to /api/v1/details/<slug> if itinerary is missing or tour was not found
  const hasItinerary =
    primaryTour && Array.isArray(primaryTour.itinerary) && primaryTour.itinerary.length > 0;

  if (!hasItinerary) {
    try {
      const response = await fetchWithTimeout(
        `${API_URL}/api/v1/details/${encodeURIComponent(slug)}`,
        {
          next: { revalidate: 3600, tags: ['tours'] },
          headers,
        }
      );

      if (response.ok) {
        const detailsData = parseTourPayload(await response.json());
        if (detailsData) {
          primaryTour = { ...(primaryTour || {}), ...detailsData };
        }
      } else if (response.status === 404) {
        sawNotFound = true;
      } else {
        sawServerError = true;
      }
    } catch {
      sawServerError = true;
    }
  }

  // 3. Fallback to /api/v1/details index list if still missing itinerary
  const hasItineraryAfterDetails =
    primaryTour && Array.isArray(primaryTour.itinerary) && primaryTour.itinerary.length > 0;

  if (!hasItineraryAfterDetails) {
    try {
      const response = await fetchWithTimeout(
        `${API_URL}/api/v1/details`,
        {
          next: { revalidate: 3600, tags: ['tours'] },
          headers,
        }
      );

      if (response.ok) {
        let listData: unknown = await response.json();
        if (typeof listData === 'string') {
          try {
            listData = JSON.parse(listData);
          } catch {
            // ignore
          }
        }
        if (Array.isArray(listData)) {
          const matched = listData
            .map(parseTourPayload)
            .find((item) => item?.slug === slug);

          if (matched) {
            primaryTour = { ...(primaryTour || {}), ...matched };
          } else if (!primaryTour) {
            sawNotFound = true;
          }
        }
      } else {
        sawServerError = true;
      }
    } catch {
      sawServerError = true;
    }
  }

  if (primaryTour && primaryTour.slug) {
    return { status: 'found', tour: primaryTour as unknown as Tour };
  }

  if (!sawServerError && sawNotFound) {
    return { status: 'not-found' };
  }

  return { status: 'unavailable' };
}

export async function getAllTours_details(): Promise<Tour[]> {
  try {
    const response = await fetchWithTimeout(
      `${API_URL}/api/v1/details`,
      {
        headers: {
          'X-App-Key': process.env.API_SECRET!,
        },
        next: { revalidate: 3600, tags: ['tours'] },
      }
    );

    if (!response.ok) return [];
    const data: unknown = await response.json();
    return Array.isArray(data) ? data as Tour[] : [];
  } catch {
    return [];
  }
}

export async function getAllTourSlugs(): Promise<string[]> {
  const { tours: paginatedTours } = await getAllToursPaginated();
  const sourceTours =
    paginatedTours.length > 0 ? paginatedTours : await getAllTours_details();

  return Array.from(
    new Set(
      sourceTours
        .filter((tour) => tour && tour.active !== false)
        .map((tour) => tour.slug)
        .filter((slug): slug is string => typeof slug === 'string' && slug.trim().length > 0)
    )
  );
}

export async function getAdminUpcomingTours(): Promise<UpcomingTour[]> {
  try {
    const response = await fetch(`${API_URL}/api/v1/upcoming-tours/admin`, {
      headers: {
        'X-App-Key': process.env.API_SECRET!,
      },
      cache: 'no-store',
    });

    if (!response.ok) return [];
    const data: unknown = await response.json();
    return Array.isArray(data) ? (data as UpcomingTour[]) : [];
  } catch {
    return [];
  }
}

export async function getRelatedTours(
  slug: string,
  currentTour?: Pick<Tour, 'category' | 'isDomestic' | 'destinations'>,
  limit = 3,
): Promise<Tour[]> {
  const seen = new Set<string>([slug]);
  const collected: Tour[] = [];

  try {
    const response = await fetchWithTimeout(
      `${API_URL}/api/v1/tours/related/${encodeURIComponent(slug)}`,
      {
        headers: {
          'X-App-Key': process.env.API_SECRET ?? '',
        },
        next: { revalidate: 3600, tags: ['tours'] },
      },
    );

    if (response.ok) {
      const data: unknown = await response.json();
      if (Array.isArray(data)) {
        for (const item of data as Tour[]) {
          if (item?.slug && item.active !== false && !seen.has(item.slug)) {
            seen.add(item.slug);
            collected.push(item);
          }
        }
      }
    }
  } catch {
    // Fallback below will populate related tours when needed.
  }

  if (collected.length < limit) {
    const { tours: allTours } = await getAllToursPaginated();
    const currentDestSet = new Set(
      (currentTour?.destinations || []).map((d) => d.toLowerCase().trim()),
    );

    const candidates = allTours
      .filter((item) => item?.slug && item.active !== false && !seen.has(item.slug))
      .map((item) => {
        let score = 0;
        if (currentTour?.category && item.category === currentTour.category) {
          score += 10;
        }
        if (
          typeof currentTour?.isDomestic === 'boolean' &&
          item.isDomestic === currentTour.isDomestic
        ) {
          score += 5;
        }
        const sharedDestinations = (item.destinations || []).filter((d) =>
          currentDestSet.has(d.toLowerCase().trim()),
        ).length;
        score += sharedDestinations * 3;
        if (item.featured) score += 1;
        return { item, score };
      })
      .sort((a, b) => b.score - a.score);

    for (const { item } of candidates) {
      if (collected.length >= limit) break;
      seen.add(item.slug);
      collected.push(item);
    }
  }

  return collected.slice(0, limit);
}

export interface PackageSitemapEntry {
  slug: string;
  updated_at?: string | null;
  has_kn?: boolean;
  active?: boolean;
}

export async function getPackageSitemapEntries(): Promise<PackageSitemapEntry[]> {
  try {
    const response = await fetchWithTimeout(
      `${API_URL}/api/v1/packages/sitemap-slugs`,
      {
        headers: {
          'X-App-Key': process.env.API_SECRET ?? '',
        },
        next: { revalidate: 3600, tags: ['tours'] },
      },
    );

    if (response.ok) {
      const data: unknown = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        return (data as PackageSitemapEntry[]).filter(
          (item) =>
            item &&
            item.active !== false &&
            typeof item.slug === 'string' &&
            item.slug.trim().length > 0,
        );
      }
    }
  } catch {
    // Fallback below keeps sitemap populated if /api/v1/packages/sitemap-slugs is unavailable.
  }

  const { tours: paginatedTours } = await getAllToursPaginated();
  const rawTours =
    paginatedTours.length > 0 ? paginatedTours : await getAllTours_details();

  const seen = new Set<string>();
  const entries: PackageSitemapEntry[] = [];
  for (const tour of rawTours) {
    if (!tour || tour.active === false) continue;
    const slug = typeof tour.slug === 'string' ? tour.slug.trim() : '';
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    entries.push({
      slug,
      updated_at: null,
      has_kn: Boolean(tour.title?.kn?.trim()),
      active: true,
    });
  }

  return entries;
}
