import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { S3Client, ListObjectsV2Command } from '@aws-sdk/client-s3';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(FRONTEND_DIR, 'src', 'data');
const SNAPSHOT_PATH = path.join(DATA_DIR, 'build-snapshot.json');

const IMAGE_REGEX = /\.(jpg|jpeg|png|webp|avif|gif|svg)$/i;
const REQUEST_TIMEOUT_MS = 25000;
const RETRY_DELAYS_MS = [600, 1800, 3500];

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.join(FRONTEND_DIR, '.env'));
loadEnvFile(path.join(FRONTEND_DIR, '.env.local'));

const API_URL = (
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  ''
).replace(/\/+$/, '');
const API_SECRET = process.env.API_SECRET || '';

function readExistingSnapshot() {
  try {
    if (fs.existsSync(SNAPSHOT_PATH)) {
      return JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf8'));
    }
  } catch {
    // ignore corrupt snapshot
  }
  return null;
}

async function fetchJsonWithRetry(endpoint) {
  const url = `${API_URL}${endpoint}`;
  let lastError;

  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetch(url, {
        headers: { 'X-App-Key': API_SECRET },
        signal: controller.signal,
      });
      if (!response.ok) {
        if ([502, 503, 504].includes(response.status) && attempt < RETRY_DELAYS_MS.length) {
          await new Promise((r) => setTimeout(r, RETRY_DELAYS_MS[attempt]));
          continue;
        }
        throw new Error(`HTTP ${response.status} for ${endpoint}`);
      }
      return await response.json();
    } catch (err) {
      lastError = err;
      if (attempt < RETRY_DELAYS_MS.length) {
        await new Promise((r) => setTimeout(r, RETRY_DELAYS_MS[attempt]));
        continue;
      }
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError;
}

async function fetchAllToursPaginated() {
  const limit = 100;
  let page = 1;
  const allTours = [];

  while (true) {
    const data = await fetchJsonWithRetry(`/api/v1/tours?page=${page}&limit=${limit}`);
    if (Array.isArray(data)) {
      allTours.push(...data);
      break;
    }
    const items = Array.isArray(data?.items) ? data.items : [];
    allTours.push(...items);
    if (!data?.pagination?.has_next || items.length === 0 || page >= 50) {
      break;
    }
    page += 1;
  }

  return allTours;
}

async function fetchR2GalleryImages() {
  const rawCdn = process.env.NEXT_PUBLIC_R2_PUBLIC_URL?.replace(/['"]/g, '').trim();
  const cdnUrl =
    rawCdn && !rawCdn.includes('instabotai.online')
      ? rawCdn.replace(/\/+$/, '')
      : 'https://cdn.hindustanyatra.com';

  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET;

  if (!accountId || !accessKeyId || !secretAccessKey || !bucket) {
    console.warn('[sync-build-data] R2 S3 credentials not set; skipping direct R2 gallery listing.');
    return null;
  }

  const s3 = new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });

  const files = [];
  let continuationToken;

  do {
    const response = await s3.send(
      new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: 'tours/',
        ContinuationToken: continuationToken,
      })
    );

    for (const item of response.Contents ?? []) {
      const key = item.Key;
      if (!key || !IMAGE_REGEX.test(key)) continue;
      files.push({
        key,
        lastModified: item.LastModified ?? new Date(0),
      });
    }

    continuationToken = response.NextContinuationToken;
  } while (continuationToken);

  files.sort((a, b) => b.lastModified.getTime() - a.lastModified.getTime());
  return files.map(({ key }) => `${cdnUrl}/${key}`);
}

async function main() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const existing = readExistingSnapshot();

  if (process.env.SKIP_BUILD_SYNC === '1') {
    console.log('[sync-build-data] SKIP_BUILD_SYNC=1 — keeping existing snapshot.');
    if (!existing) {
      fs.writeFileSync(
        SNAPSHOT_PATH,
        JSON.stringify(
          {
            generatedAt: null,
            hasData: false,
            tours: [],
            featuredTours: [],
            details: [],
            upcomingTours: [],
            social: { youtube: [], instagram: [] },
            sitemapEntries: [],
            galleryImages: [],
          },
          null,
          2
        )
      );
    }
    return;
  }

  if (!API_URL) {
    console.warn('[sync-build-data] API_URL / NEXT_PUBLIC_API_URL is not set.');
    if (existing?.hasData) {
      console.warn('[sync-build-data] Keeping existing snapshot.');
      return;
    }
    fs.writeFileSync(
      SNAPSHOT_PATH,
      JSON.stringify(
        {
          generatedAt: null,
          hasData: false,
          tours: [],
          featuredTours: [],
          details: [],
          upcomingTours: [],
          social: { youtube: [], instagram: [] },
          sitemapEntries: [],
          galleryImages: [],
        },
        null,
        2
      )
    );
    return;
  }

  console.log(`[sync-build-data] Fetching build snapshot from ${API_URL}...`);

  try {
    const [
      tours,
      featuredRes,
      detailsRes,
      upcomingRes,
      socialRes,
      sitemapRes,
      galleryRes,
    ] = await Promise.allSettled([
      fetchAllToursPaginated(),
      fetchJsonWithRetry('/api/v1/tours/featured'),
      fetchJsonWithRetry('/api/v1/details'),
      fetchJsonWithRetry('/api/v1/upcoming-tours'),
      fetchJsonWithRetry('/api/v1/social/links'),
      fetchJsonWithRetry('/api/v1/packages/sitemap-slugs'),
      fetchR2GalleryImages(),
    ]);

    const toursList = tours.status === 'fulfilled' && Array.isArray(tours.value)
      ? tours.value
      : existing?.tours ?? [];
    const featuredTours =
      featuredRes.status === 'fulfilled' && Array.isArray(featuredRes.value)
        ? featuredRes.value
        : existing?.featuredTours ?? [];
    const details =
      detailsRes.status === 'fulfilled' && Array.isArray(detailsRes.value)
        ? detailsRes.value
        : existing?.details ?? [];
    const upcomingTours =
      upcomingRes.status === 'fulfilled' && Array.isArray(upcomingRes.value)
        ? upcomingRes.value
        : existing?.upcomingTours ?? [];
    const social =
      socialRes.status === 'fulfilled' && socialRes.value && typeof socialRes.value === 'object'
        ? {
            youtube: Array.isArray(socialRes.value.youtube) ? socialRes.value.youtube : [],
            instagram: Array.isArray(socialRes.value.instagram) ? socialRes.value.instagram : [],
          }
        : existing?.social ?? { youtube: [], instagram: [] };
    const sitemapEntries =
      sitemapRes.status === 'fulfilled' && Array.isArray(sitemapRes.value)
        ? sitemapRes.value
        : existing?.sitemapEntries ?? [];
    const galleryImages =
      galleryRes.status === 'fulfilled' && Array.isArray(galleryRes.value) && galleryRes.value.length > 0
        ? galleryRes.value
        : existing?.galleryImages ?? [];

    for (const [label, res] of [
      ['tours', tours],
      ['featuredTours', featuredRes],
      ['details', detailsRes],
      ['upcomingTours', upcomingRes],
      ['social', socialRes],
      ['sitemapEntries', sitemapRes],
      ['galleryImages', galleryRes],
    ]) {
      if (res.status === 'rejected') {
        console.warn(`[sync-build-data] Warning: ${label} fetch failed:`, res.reason?.message || res.reason);
      }
    }

    const hasData = toursList.length > 0 || details.length > 0;
    const snapshot = {
      generatedAt: new Date().toISOString(),
      hasData,
      tours: toursList,
      featuredTours,
      details,
      upcomingTours,
      social,
      sitemapEntries,
      galleryImages,
    };

    fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(snapshot, null, 2));
    console.log(
      `[sync-build-data] Snapshot saved: tours=${toursList.length}, featured=${featuredTours.length}, details=${details.length}, upcoming=${upcomingTours.length}, sitemap=${sitemapEntries.length}, gallery=${galleryImages.length}`
    );
  } catch (error) {
    console.warn('[sync-build-data] Snapshot fetch failed:', error?.message || error);
    if (existing) {
      console.warn('[sync-build-data] Preserving previous build-snapshot.json.');
      return;
    }
    fs.writeFileSync(
      SNAPSHOT_PATH,
      JSON.stringify(
        {
          generatedAt: null,
          hasData: false,
          tours: [],
          featuredTours: [],
          details: [],
          upcomingTours: [],
          social: { youtube: [], instagram: [] },
          sitemapEntries: [],
          galleryImages: [],
        },
        null,
        2
      )
    );
  }
}

main().catch((err) => {
  console.error('[sync-build-data] Fatal error:', err);
  process.exitCode = 1;
});
