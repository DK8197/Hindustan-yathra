import imageManifestData from '@/data/image-manifest.json';

const imageManifest = imageManifestData as Record<string, string>;

/**
 * Resolve a remote R2 CDN image URL to its build-time cached `/static-media/*.webp`
 * asset when present in `image-manifest.json`, keeping the original URL as fallback.
 */
export function resolveStaticMediaUrl(url: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  return imageManifest[trimmed] ?? trimmed;
}
