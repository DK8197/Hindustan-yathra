import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(FRONTEND_DIR, 'src', 'data');
const SNAPSHOT_PATH = path.join(DATA_DIR, 'build-snapshot.json');
const MANIFEST_PATH = path.join(DATA_DIR, 'image-manifest.json');
const STATIC_MEDIA_DIR = path.join(FRONTEND_DIR, 'public', 'static-media');
const MIRROR_CACHE_DIR = path.join(FRONTEND_DIR, '.next', 'cache', 'r2-mirror');

const CONCURRENCY = 6;
const DOWNLOAD_TIMEOUT_MS = 20000;
const QUALITY = 80;
const HERO_MAX_WIDTH = 1600;
const GRID_MAX_WIDTH = 800;

const OWNED_HOSTS = new Set([
  'cdn.hindustanyatra.com',
  'cdn.hindustanyathra.com',
  'hindustanyatra.com',
  'www.hindustanyatra.com',
]);

const HARDCODED_SCAN_FILES = [
  path.join(FRONTEND_DIR, 'src', 'components', 'sections', 'HeroAlbum.tsx'),
  path.join(FRONTEND_DIR, 'src', 'components', 'sections', 'HeroSection.tsx'),
  path.join(FRONTEND_DIR, 'src', 'app', '[locale]', 'destinations', 'page.tsx'),
];

const EXTRA_HARDCODED_URLS = [
  'https://cdn.hindustanyatra.com/images-confidential/hero-desktop.webp',
  'https://cdn.hindustanyatra.com/images-confidential/hero-mobile.webp',
];

function isOwnedImageUrl(urlStr) {
  if (typeof urlStr !== 'string') return false;
  const trimmed = urlStr.trim();
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    if (!OWNED_HOSTS.has(parsed.hostname.toLowerCase())) return false;
    return /\.(jpe?g|png|webp|avif|gif)$/i.test(parsed.pathname);
  } catch {
    return false;
  }
}

function makeFilename(urlStr, maxWidth) {
  const parsed = new URL(urlStr);
  const base = path
    .basename(parsed.pathname, path.extname(parsed.pathname))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 42);
  const hash = crypto
    .createHash('sha1')
    .update(`${parsed.pathname}|w=${maxWidth}|q=${QUALITY}`)
    .digest('hex')
    .slice(0, 10);
  return `${base || 'media'}-${hash}.webp`;
}

function collectUrlsFromHardcodedFiles() {
  const urls = new Map();
  for (const u of EXTRA_HARDCODED_URLS) {
    urls.set(u, HERO_MAX_WIDTH);
  }
  const urlRegex = /https:\/\/(?:cdn\.)?(?:www\.)?hindustanyat(?:h)?ra\.com\/[^\s"'`)]+\.(?:jpe?g|png|webp|avif|gif)/gi;

  for (const filePath of HARDCODED_SCAN_FILES) {
    if (!fs.existsSync(filePath)) continue;
    const content = fs.readFileSync(filePath, 'utf8');
    const matches = content.match(urlRegex) || [];
    for (const match of matches) {
      if (isOwnedImageUrl(match)) {
        urls.set(match, HERO_MAX_WIDTH);
      }
    }
  }
  return urls;
}

function collectUrlsFromSnapshot(snapshot) {
  const targets = new Map(); // url -> maxWidth

  function register(url, maxWidth) {
    if (!isOwnedImageUrl(url)) return;
    const prev = targets.get(url) ?? 0;
    if (maxWidth > prev) targets.set(url, maxWidth);
  }

  function walk(value, keyHint = '') {
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
        try {
          walk(JSON.parse(trimmed), keyHint);
          return;
        } catch {
          // treat as plain string
        }
      }
      if (isOwnedImageUrl(trimmed)) {
        const isGrid =
          keyHint === 'galleryImages' ||
          keyHint === 'thumbnail' ||
          keyHint === 'cardImage';
        register(trimmed, isGrid ? GRID_MAX_WIDTH : HERO_MAX_WIDTH);
      }
      return;
    }

    if (Array.isArray(value)) {
      for (const item of value) {
        walk(item, keyHint);
      }
      return;
    }

    if (value && typeof value === 'object') {
      for (const [k, v] of Object.entries(value)) {
        walk(v, k);
      }
    }
  }

  walk(snapshot);
  return targets;
}

function rewriteSnapshotUrls(value, manifest) {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (manifest[trimmed]) {
      return manifest[trimmed];
    }
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed);
        const rewritten = rewriteSnapshotUrls(parsed, manifest);
        return JSON.stringify(rewritten);
      } catch {
        return value;
      }
    }
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => rewriteSnapshotUrls(item, manifest));
  }

  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = rewriteSnapshotUrls(v, manifest);
    }
    return out;
  }

  return value;
}

async function downloadAndOptimize(urlStr, maxWidth, sharp) {
  const filename = makeFilename(urlStr, maxWidth);
  const mirrorPath = path.join(MIRROR_CACHE_DIR, filename);
  const outPath = path.join(STATIC_MEDIA_DIR, filename);

  if (fs.existsSync(mirrorPath)) {
    fs.copyFileSync(mirrorPath, outPath);
    return { urlStr, localPath: `/static-media/${filename}`, cached: true };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DOWNLOAD_TIMEOUT_MS);

  try {
    const response = await fetch(urlStr, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const inputBuffer = Buffer.from(await response.arrayBuffer());
    const webpBuffer = await sharp(inputBuffer)
      .rotate()
      .resize({ width: maxWidth, withoutEnlargement: true })
      .webp({ quality: QUALITY, effort: 4 })
      .toBuffer();

    fs.writeFileSync(mirrorPath, webpBuffer);
    fs.writeFileSync(outPath, webpBuffer);
    return { urlStr, localPath: `/static-media/${filename}`, cached: false };
  } finally {
    clearTimeout(timer);
  }
}

async function runPool(items, concurrency, worker) {
  const results = [];
  let idx = 0;

  async function next() {
    while (idx < items.length) {
      const current = idx;
      idx += 1;
      results[current] = await worker(items[current]);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => next());
  await Promise.all(workers);
  return results;
}

async function main() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(STATIC_MEDIA_DIR, { recursive: true });
  fs.mkdirSync(MIRROR_CACHE_DIR, { recursive: true });

  if (process.env.SKIP_IMAGE_CACHE === '1') {
    console.log('[cache-r2-images] SKIP_IMAGE_CACHE=1 — skipping image mirror.');
    if (!fs.existsSync(MANIFEST_PATH)) {
      fs.writeFileSync(MANIFEST_PATH, '{}');
    }
    return;
  }

  let sharp;
  try {
    sharp = (await import('sharp')).default;
  } catch {
    console.warn('[cache-r2-images] `sharp` not available; keeping remote image URLs.');
    if (!fs.existsSync(MANIFEST_PATH)) {
      fs.writeFileSync(MANIFEST_PATH, '{}');
    }
    return;
  }

  let snapshot = null;
  if (fs.existsSync(SNAPSHOT_PATH)) {
    try {
      snapshot = JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf8'));
    } catch {
      snapshot = null;
    }
  }

  const targets = new Map();
  for (const [url, w] of collectUrlsFromHardcodedFiles()) {
    targets.set(url, w);
  }
  if (snapshot) {
    for (const [url, w] of collectUrlsFromSnapshot(snapshot)) {
      const prev = targets.get(url) ?? 0;
      if (w > prev) targets.set(url, w);
    }
  }

  const entries = Array.from(targets.entries());
  if (entries.length === 0) {
    console.log('[cache-r2-images] No remote R2 images found to mirror.');
    fs.writeFileSync(MANIFEST_PATH, '{}');
    return;
  }

  console.log(`[cache-r2-images] Mirroring ${entries.length} unique images to public/static-media/...`);

  const manifest = {};
  let downloaded = 0;
  let reused = 0;
  let failed = 0;

  await runPool(entries, CONCURRENCY, async ([urlStr, maxWidth]) => {
    try {
      const result = await downloadAndOptimize(urlStr, maxWidth, sharp);
      manifest[result.urlStr] = result.localPath;
      if (result.cached) reused += 1;
      else downloaded += 1;
    } catch (err) {
      failed += 1;
      console.warn(`[cache-r2-images] Failed (${urlStr}): ${err?.message || err}`);
    }
  });

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));

  if (snapshot && Object.keys(manifest).length > 0) {
    const rewritten = rewriteSnapshotUrls(snapshot, manifest);
    fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(rewritten, null, 2));
  }

  console.log(
    `[cache-r2-images] Done: downloaded=${downloaded}, reused=${reused}, failed=${failed}, mapped=${Object.keys(manifest).length}`
  );
}

main().catch((err) => {
  console.error('[cache-r2-images] Fatal error:', err);
  process.exitCode = 1;
});
