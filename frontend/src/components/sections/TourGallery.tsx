'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import { useTranslations } from 'next-intl';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Images,
  Maximize2,
  X,
} from 'lucide-react';
import type { GalleryImage } from '@/types/tour';
import { normalizeImageUrl } from '@/lib/image-cdn';
import { Link } from '@/i18n/routing';

const PREVIEW_IMAGE_LIMIT = 4;

interface NormalizedGalleryImage {
  url: string;
  alt: string;
  width: number;
  height: number;
}

export function TourGallery({
  gallery,
}: {
  gallery?: GalleryImage[];
}) {
  const t = useTranslations('tour');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const thumbStripRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const images: NormalizedGalleryImage[] = Array.from(
    new Map(
      (gallery || [])
        .flatMap((item) => {
          if (!item?.url) return [];

          let urls: string[] = [];

          try {
            const parsed: unknown = JSON.parse(item.url);

            urls = Array.isArray(parsed)
              ? parsed.filter((url): url is string => typeof url === 'string')
              : [item.url];
          } catch {
            urls = item.url.split(',').map((url) => url.trim());
          }

          return urls
            .filter(
              (url) =>
                url &&
                (url.startsWith('https://') ||
                  url.startsWith('http://') ||
                  url.startsWith('/'))
            )
            .map((url) => ({
              url,
              alt: item.alt || '',
              width: item.width || 1600,
              height: item.height || 1067,
            }));
        })
        .map((image) => [image.url, image] as const)
    ).values()
  );

  const closeViewer = useCallback(() => {
    setSelectedIndex(null);
  }, []);

  const showPrevious = useCallback(() => {
    setSelectedIndex((current) =>
      current === null ? null : (current - 1 + images.length) % images.length
    );
  }, [images.length]);

  const showNext = useCallback(() => {
    setSelectedIndex((current) =>
      current === null ? null : (current + 1) % images.length
    );
  }, [images.length]);

  useEffect(() => {
    if (selectedIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeViewer();
      if (event.key === 'ArrowLeft') showPrevious();
      if (event.key === 'ArrowRight') showNext();
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedIndex, closeViewer, showNext, showPrevious]);

  useEffect(() => {
    if (selectedIndex === null) return;
    const strip = thumbStripRef.current;
    const activeThumb = thumbRefs.current[selectedIndex];
    if (!strip || !activeThumb) return;

    const stripRect = strip.getBoundingClientRect();
    const thumbRect = activeThumb.getBoundingClientRect();
    const targetLeft =
      thumbRect.left -
      stripRect.left +
      strip.scrollLeft -
      (stripRect.width - thumbRect.width) / 2;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    strip.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: reduced ? 'auto' : 'smooth',
    });
  }, [selectedIndex]);

  if (!images.length) return null;

  const previewImages = images.slice(0, PREVIEW_IMAGE_LIMIT);
  const remainingImages = Math.max(0, images.length - PREVIEW_IMAGE_LIMIT);
  const selectedImage = selectedIndex === null ? null : images[selectedIndex];

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches.item(0);
    if (event.touches.length !== 1 || !touch) return;
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const endX = event.changedTouches[0]?.clientX;
    const endY = event.changedTouches[0]?.clientY;
    if (typeof endX !== 'number' || typeof endY !== 'number') return;

    const deltaX = endX - touchStartXRef.current;
    const deltaY = endY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;

    if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
      if (deltaX > 0) {
        showPrevious();
      } else {
        showNext();
      }
    }
  };

  return (
    <>
      <section
        id="gallery"
        className="scroll-mt-36"
        aria-labelledby="tour-gallery-heading"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#8C3B2B]">
              <Images className="h-4 w-4" aria-hidden="true" />
              <span>{t('gallery')}</span>
            </p>

            <h2
              id="tour-gallery-heading"
              className="font-display text-2xl font-semibold text-himalaya-900 sm:text-3xl"
            >
              {t('gallery')}
            </h2>

            <p className="mt-1 text-sm text-slate-600">
              {t('photos_count', { count: images.length })}
            </p>
          </div>

          <Link
            href="/gallery"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-[border-color,background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[#8C3B2B]/40 hover:bg-[#FAF8F5] hover:text-[#8C3B2B] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
          >
            <span>{t('view_gallery_all')}</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* 4-Photo Bento Preview Grid */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          {previewImages.map((image, index) => {
            const isFourthWithOverflow =
              index === PREVIEW_IMAGE_LIMIT - 1 && remainingImages > 0;

            return (
              <button
                key={`${image.url}-${index}`}
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={
                  isFourthWithOverflow
                    ? t('more_photos', { count: remainingImages })
                    : `View photo ${index + 1} of ${images.length}`
                }
                className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-black/10 bg-slate-200/70 text-left shadow-sm transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] focus-visible:ring-offset-2"
              >
                <Image
                  src={normalizeImageUrl(image.url)}
                  alt={image.alt || `Tour gallery photo ${index + 1}`}
                  fill
                  loading="lazy"
                  decoding="async"
                  sizes="(max-width: 767px) 50vw, 25vw"
                  className="object-cover transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-105 motion-reduce:group-hover:scale-100"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent opacity-70 transition-opacity duration-200 group-hover:opacity-100" />

                {isFourthWithOverflow ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0c1b28]/60 p-3 text-center backdrop-blur-[1px]">
                    <span className="rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-sm font-bold text-white shadow-sm backdrop-blur-md">
                      {t('more_photos', { count: remainingImages })}
                    </span>
                  </div>
                ) : (
                  <span className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-xs font-medium text-white opacity-0 backdrop-blur-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Preview</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Accessible Full-Screen Lightbox Modal */}
      {selectedImage && selectedIndex !== null && (
        <div
          className="lightbox-enter fixed inset-0 z-[100] flex flex-col bg-[#0c1b28]/95 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Tour photo lightbox"
          onClick={closeViewer}
        >
          {/* Top toolbar */}
          <div
            className="relative z-10 flex shrink-0 items-center justify-between gap-4 border-b border-white/10 px-4 py-3.5 sm:px-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {selectedImage.alt || t('gallery')}
              </p>
              <p className="mt-0.5 text-xs font-medium tabular-nums text-white/70">
                {selectedIndex + 1} / {images.length}
              </p>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={closeViewer}
              aria-label={t('close_viewer')}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-[background-color,transform] duration-150 hover:bg-white/20 active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B3C]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Main stage with swipe support */}
          <div
            className="relative flex min-h-0 flex-1 items-center justify-center px-3 py-3 sm:px-16 sm:py-5"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onClick={(e) => e.stopPropagation()}
          >
            {images.length > 1 && (
              <button
                type="button"
                onClick={showPrevious}
                aria-label={t('prev_image')}
                className="absolute left-2 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-sm transition-[background-color,transform] duration-150 hover:bg-white/20 active:scale-[0.95] sm:left-5 sm:h-12 sm:w-12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B3C]"
              >
                <ChevronLeft className="h-6 w-6" aria-hidden="true" />
              </button>
            )}

            <div className="relative h-full max-h-full w-full max-w-5xl">
              <Image
                key={selectedImage.url}
                src={normalizeImageUrl(selectedImage.url)}
                alt={selectedImage.alt || `Gallery image ${selectedIndex + 1}`}
                fill
                priority
                sizes="100vw"
                className="object-contain"
              />
            </div>

            {images.length > 1 && (
              <button
                type="button"
                onClick={showNext}
                aria-label={t('next_image')}
                className="absolute right-2 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-sm transition-[background-color,transform] duration-150 hover:bg-white/20 active:scale-[0.95] sm:right-5 sm:h-12 sm:w-12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B3C]"
              >
                <ChevronRight className="h-6 w-6" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Alt-text caption bar & Thumbnail strip */}
          <div
            className="shrink-0 border-t border-white/10 bg-black/45 px-4 pb-4 pt-3 backdrop-blur-md sm:px-8"
            onClick={(e) => e.stopPropagation()}
          >
            {selectedImage.alt && (
              <p className="mx-auto mb-2.5 max-w-3xl truncate text-center text-xs text-white/80">
                {selectedImage.alt}
              </p>
            )}

            {images.length > 1 && (
              <div
                ref={thumbStripRef}
                aria-label={t('thumbnail_strip')}
                className="mx-auto flex max-w-4xl items-center justify-start gap-2 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:justify-center"
              >
                {images.map((thumb, idx) => {
                  const isCurrent = idx === selectedIndex;
                  return (
                    <button
                      key={`${thumb.url}-thumb-${idx}`}
                      ref={(el) => {
                        thumbRefs.current[idx] = el;
                      }}
                      type="button"
                      onClick={() => setSelectedIndex(idx)}
                      aria-label={`Select photo ${idx + 1} of ${images.length}`}
                      aria-current={isCurrent ? 'true' : undefined}
                      className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-[opacity,transform,border-color] duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B3C] ${
                        isCurrent
                          ? 'border-[#C89B3C] opacity-100 shadow-md'
                          : 'border-white/15 opacity-55 hover:opacity-90'
                      }`}
                    >
                      <Image
                        src={normalizeImageUrl(thumb.url)}
                        alt=""
                        fill
                        loading="lazy"
                        sizes="80px"
                        className="object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
