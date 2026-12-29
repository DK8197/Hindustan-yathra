export const API_URL =
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:5000';

export const DEFAULT_REVALIDATE_SECONDS: number | false = false; // Build once; never auto-revalidate
const COLD_START_TIMEOUT_MS = 15000;
const RETRY_DELAYS_MS = [400, 1000] as const;
const RETRYABLE_STATUS_CODES = new Set([502, 503, 504]);

export interface FetchApiOptions {
  tags?: string[];
  revalidate?: number | false;
  cache?: RequestCache;
  timeoutMs?: number;
  retries?: number;
  headers?: Record<string, string>;
}

function buildApiUrl(pathOrUrl: string): string {
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return pathOrUrl;
  }
  const cleanBase = API_URL.replace(/\/+$/, '');
  const cleanPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${cleanBase}${cleanPath}`;
}

async function fetchWithTimeoutRace(
  url: string,
  init: RequestInit & { next?: { revalidate?: number | false; tags?: string[] } },
  timeoutMs: number,
): Promise<Response> {
  // Race against a timer without passing `signal` into fetch(), because Next.js
  // `createDedupeFetch` bypasses request deduplication whenever `options.signal` is set.
  let timerId: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timerId = setTimeout(
      () => reject(new Error(`API request timed out after ${timeoutMs}ms: ${url}`)),
      timeoutMs,
    );
  });

  try {
    return await Promise.race([fetch(url, init), timeoutPromise]);
  } finally {
    if (timerId !== undefined) clearTimeout(timerId);
  }
}

/**
 * Resilient backend fetch helper with Next.js Data Cache tags and cold-start
 * retry/timeout protection for Render Flask endpoints.
 */
export async function fetchApi(
  pathOrUrl: string,
  options: FetchApiOptions = {},
): Promise<Response> {
  const url = buildApiUrl(pathOrUrl);
  const {
    tags = ['tours'],
    revalidate = DEFAULT_REVALIDATE_SECONDS,
    cache,
    timeoutMs = COLD_START_TIMEOUT_MS,
    retries = cache === 'no-store' ? 0 : RETRY_DELAYS_MS.length,
    headers: customHeaders = {},
  } = options;

  const init: RequestInit & {
    next?: { revalidate?: number | false; tags?: string[] };
  } = {
    headers: {
      'X-App-Key': process.env.API_SECRET ?? '',
      ...customHeaders,
    },
    ...(cache
      ? { cache }
      : revalidate === false
        ? { cache: 'force-cache', next: { revalidate: false, tags } }
        : { next: { revalidate, tags } }),
  };

  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetchWithTimeoutRace(url, init, timeoutMs);
      if (
        RETRYABLE_STATUS_CODES.has(response.status) &&
        attempt < retries
      ) {
        const delay = RETRY_DELAYS_MS[attempt] ?? 1000;
        await new Promise((resolve) => setTimeout(resolve, delay));
        continue;
      }
      return response;
    } catch (error) {
      lastError = error;
      if (attempt < retries) {
        const delay = RETRY_DELAYS_MS[attempt] ?? 1000;
        await new Promise((resolve) => setTimeout(resolve, delay));
        continue;
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(`Failed to fetch ${url}`);
}
