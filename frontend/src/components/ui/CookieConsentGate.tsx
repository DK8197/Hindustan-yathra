'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { Check, ChevronDown, Cookie, ShieldCheck } from 'lucide-react';
import { Link, usePathname } from '@/i18n/routing';
import { acceptCookieGuidelines, hasAcceptedCookies } from '@/lib/cookie-consent';

export function CookieConsentGate() {
  const t = useTranslations('cookies');
  const locale = useLocale() as 'en' | 'kn';
  const isKannada = locale === 'kn';
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();

  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const isPrivacyPage = pathname === '/privacy-policy';

  useEffect(() => {
    if (hasAcceptedCookies()) return;

    setMounted(true);
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = window.requestAnimationFrame(() => {
        setVisible(true);
      });
    });

    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!visible || isPrivacyPage) return;
    dialogRef.current?.focus({ preventScroll: true });
  }, [visible, isPrivacyPage]);

  const handleAccept = useCallback(() => {
    acceptCookieGuidelines();
    setVisible(false);
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    const delay = shouldReduceMotion ? 0 : 200;
    closeTimerRef.current = window.setTimeout(() => setMounted(false), delay);
  }, [shouldReduceMotion]);

  if (!mounted) return null;

  // Keep /privacy-policy readable so visitors can inspect the full policy and still accept.
  if (isPrivacyPage) {
    return (
      <div
        role="region"
        aria-label={t('title')}
        className={`fixed inset-x-0 bottom-0 z-[100] border-t border-sky-200 bg-white/95 p-4 shadow-[0_-12px_36px_-12px_rgba(12,27,40,0.2)] backdrop-blur-md transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
          visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        } ${isKannada ? 'font-kannada' : ''}`}
      >
        <div className="mx-auto flex max-w-4xl flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Cookie aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-saffron-700" />
            <p className="text-sm text-slate-700">{t('privacy_bar_text')}</p>
          </div>
          <button
            type="button"
            onClick={handleAccept}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-saffron-700 px-5 py-2.5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 ease-out hover:bg-saffron-600 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-700 focus-visible:ring-offset-2"
          >
            <Check aria-hidden="true" className="h-4 w-4" />
            {t('accept_cta')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-himalaya-900/75 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-sm transition-opacity duration-200 ease-out will-change-[opacity] ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cookie-gate-title"
        aria-describedby="cookie-gate-desc"
        tabIndex={-1}
        style={{ contain: 'layout style paint' }}
        className={`relative max-h-[90svh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-3xl border border-sky-200/80 bg-white p-6 shadow-2xl outline-none transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] will-change-[transform,opacity] sm:p-7 ${
          visible
            ? 'translate-y-0 scale-100 opacity-100'
            : shouldReduceMotion
              ? 'opacity-0'
              : 'translate-y-2.5 scale-[0.97] opacity-0'
        } ${isKannada ? 'font-kannada' : ''}`}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-saffron-50 text-saffron-700 ring-1 ring-saffron-200">
            <Cookie aria-hidden="true" className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-700">
              {t('eyebrow')}
            </p>
            <h2
              id="cookie-gate-title"
              className="font-display text-xl font-bold text-himalaya-900 sm:text-2xl"
            >
              {t('title')}
            </h2>
          </div>
        </div>

        <p
          id="cookie-gate-desc"
          className="mt-4 text-sm leading-relaxed text-slate-700 sm:text-base"
        >
          {t('intro')}
        </p>

        <ul className="mt-4 space-y-2.5 rounded-2xl border border-sky-100 bg-sky-50/70 p-4 text-sm text-slate-700">
          <li className="flex items-start gap-2.5">
            <ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <span>
              <strong className="font-semibold text-himalaya-900">
                {t('essential_title')}:{' '}
              </strong>
              {t('essential_desc')}
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <span>
              <strong className="font-semibold text-himalaya-900">
                {t('preferences_title')}:{' '}
              </strong>
              {t('preferences_desc')}
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <span>
              <strong className="font-semibold text-himalaya-900">
                {t('no_ads_title')}:{' '}
              </strong>
              {t('no_ads_desc')}
            </span>
          </li>
        </ul>

        <div className="mt-3">
          <button
            type="button"
            onClick={() => setDetailsOpen((prev) => !prev)}
            aria-expanded={detailsOpen}
            className="inline-flex items-center gap-1.5 py-1 text-xs font-semibold text-himalaya-700 hover:text-himalaya-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-700"
          >
            <span>{detailsOpen ? t('hide_guidelines') : t('view_guidelines')}</span>
            <ChevronDown
              aria-hidden="true"
              className={`h-3.5 w-3.5 transition-transform duration-200 ${detailsOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {detailsOpen && (
            <div className="mt-2 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600">
              <p>{t('guideline_1')}</p>
              <p>{t('guideline_2')}</p>
              <p>{t('guideline_3')}</p>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/privacy-policy"
            className="text-center text-sm font-medium text-himalaya-700 underline underline-offset-4 hover:text-himalaya-900 sm:text-left"
          >
            {t('read_policy')}
          </Link>

          <button
            type="button"
            onClick={handleAccept}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-saffron-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-[background-color,transform] duration-150 ease-out hover:bg-saffron-600 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-700 focus-visible:ring-offset-2 sm:text-base"
          >
            <Check aria-hidden="true" className="h-4 w-4" />
            {t('accept_cta')}
          </button>
        </div>
      </div>
    </div>
  );
}
