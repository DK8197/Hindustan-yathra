'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import {
  Award,
  Check,
  Clock,
  Download,
  PhoneCall,
  ShieldCheck,
  TrainFront,
} from 'lucide-react';
import type { Tour } from '@/types/tour';
import { dispatchOpenTourEnquiryModal } from '@/components/ui/TourEnquiryModal';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919060085635';
const CALL_NUMBER = '+919060085635';

function WhatsAppIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  );
}

export function TourBookingCard({
  tour,
  locale,
  mode = 'sidebar',
}: {
  tour: Tour;
  locale: 'en' | 'kn';
  mode?: 'sidebar' | 'mobile-brochure';
}) {
  const t = useTranslations('tour');
  const tContact = useTranslations('contact');
  const hasPrice =
    typeof tour.priceFrom === 'number' &&
    Number.isFinite(tour.priceFrom) &&
    tour.priceFrom > 0;

  const tourTitle = tour.title[locale] || tour.title.en || tour.slug;
  const whatsappMessage = encodeURIComponent(
    t('whatsapp_tour_message', { tour: tourTitle })
  );

  const [brochureOpen, setBrochureOpen] = useState(false);
  const [brochureStatus, setBrochureStatus] = useState<
    'idle' | 'submitting' | 'success' | 'error'
  >('idle');
  const brochureFormRef = useRef<HTMLFormElement>(null);
  const brochureNameRef = useRef<HTMLInputElement>(null);
  const brochureUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL
    ? `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL.replace(/\/+$/, '')}/tours/${tour.slug}/itinerary.pdf`
    : null;

  useEffect(() => {
    if (!brochureOpen) return;

    const frameId = window.requestAnimationFrame(() => {
      const formEl = brochureFormRef.current;
      if (!formEl) return;

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      const rect = formEl.getBoundingClientRect();
      const topClearance = 128;
      const bottomClearance = 96;
      const availableHeight =
        window.innerHeight - topClearance - bottomClearance;

      if (rect.top < topClearance || rect.height > availableHeight) {
        formEl.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      } else if (rect.bottom > window.innerHeight - bottomClearance) {
        formEl.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'nearest',
        });
      }

      brochureNameRef.current?.focus({ preventScroll: true });
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [brochureOpen]);

  // The brochure link is only revealed after the lead has been saved.
  async function handleBrochureSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setBrochureStatus('submitting');

    try {
      const res = await fetch('/api/leads/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(formData.get('name') ?? '').trim(),
          phone: String(formData.get('phone') ?? ''),
          email: String(formData.get('email') ?? ''),
          destination: tourTitle,
          message: `Brochure download requested for ${tourTitle} (consent given)`,
        }),
      });
      setBrochureStatus(res.ok ? 'success' : 'error');
    } catch {
      setBrochureStatus('error');
    }
  }

  const formId =
    mode === 'mobile-brochure' ? 'brochure-form-mobile' : 'brochure-form';
  const fieldPrefix = mode === 'mobile-brochure' ? 'mobile-' : '';

  const renderBrochureBlock = () => {
    if (!brochureUrl) return null;

    return (
      <div className={mode === 'sidebar' ? 'mt-3' : ''}>
        {brochureStatus === 'success' ? (
          <div
            role="status"
            className="scroll-mt-32 scroll-mb-24 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center"
          >
            <p className="text-sm font-medium text-emerald-900">
              {t('brochure_ready')}
            </p>
            <a
              href={brochureUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-himalaya-800 px-4 py-3 font-semibold text-white transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-himalaya-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-himalaya-600 focus-visible:ring-offset-2"
            >
              <Download size={18} aria-hidden="true" />
              <span>{t('download_brochure')}</span>
            </a>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setBrochureOpen((open) => !open)}
              aria-expanded={brochureOpen}
              aria-controls={formId}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-black/15 bg-white px-4 py-3 text-sm font-semibold text-himalaya-900 transition-[transform,background-color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-himalaya-700/40 hover:bg-[#FAF8F5] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] focus-visible:ring-offset-2"
            >
              <Download size={18} aria-hidden="true" className="text-[#8C3B2B]" />
              <span>{t('download_brochure')}</span>
            </button>

            {brochureOpen && (
              <form
                ref={brochureFormRef}
                id={formId}
                onSubmit={handleBrochureSubmit}
                className="motion-fade-in mt-3 scroll-mt-32 scroll-mb-24 space-y-3 rounded-2xl border border-black/10 bg-[#FAF8F5] p-4 [overflow-anchor:none]"
              >
                <p className="text-sm text-slate-700">{t('brochure_prompt')}</p>
                <div>
                  <label
                    htmlFor={`${fieldPrefix}brochure-name`}
                    className="mb-1 block text-sm font-medium text-slate-800"
                  >
                    {tContact('name')}
                  </label>
                  <input
                    ref={brochureNameRef}
                    id={`${fieldPrefix}brochure-name`}
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    minLength={2}
                    maxLength={100}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition-[border-color,box-shadow] duration-150 focus:border-[#8C3B2B] focus:ring-2 focus:ring-[#8C3B2B]/20"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${fieldPrefix}brochure-phone`}
                    className="mb-1 block text-sm font-medium text-slate-800"
                  >
                    {tContact('phone')}
                  </label>
                  <input
                    id={`${fieldPrefix}brochure-phone`}
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    minLength={10}
                    maxLength={20}
                    pattern="[0-9+\(\). \-]{10,20}"
                    title={tContact('phone_format_hint')}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition-[border-color,box-shadow] duration-150 focus:border-[#8C3B2B] focus:ring-2 focus:ring-[#8C3B2B]/20"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${fieldPrefix}brochure-email`}
                    className="mb-1 block text-sm font-medium text-slate-800"
                  >
                    {tContact('email')}
                  </label>
                  <input
                    id={`${fieldPrefix}brochure-email`}
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition-[border-color,box-shadow] duration-150 focus:border-[#8C3B2B] focus:ring-2 focus:ring-[#8C3B2B]/20"
                  />
                </div>
                <label className="flex items-start gap-3 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    name="consent"
                    required
                    className="mt-0.5 h-5 w-5 shrink-0 rounded border-slate-400 accent-[#8C3B2B]"
                  />
                  <span>{tContact('prompt_consent')}</span>
                </label>
                {brochureStatus === 'error' && (
                  <p role="alert" className="text-sm text-red-700">
                    {t('brochure_error')}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={brochureStatus === 'submitting'}
                  className="flex min-h-12 w-full items-center justify-center rounded-full bg-[#8C3B2B] px-4 py-3 font-semibold text-white transition-[transform,background-color,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[#9A4434] active:scale-[0.98] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] focus-visible:ring-offset-2"
                >
                  {brochureStatus === 'submitting'
                    ? tContact('sending')
                    : t('brochure_submit')}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    );
  };

  if (mode === 'mobile-brochure') {
    if (!brochureUrl) return null;

    return (
      <div
        id="tour-brochure-mobile"
        className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm lg:hidden [overflow-anchor:none]"
      >
        {renderBrochureBlock()}
      </div>
    );
  }

  const keyHighlights = (tour.highlights?.[locale] ?? []).slice(0, 5);

  return (
    <aside
      id="tour-enquiry"
      className="scroll-mt-36 rounded-3xl border border-black/10 bg-white/95 p-6 shadow-[0_18px_42px_-24px_rgba(12,27,40,0.2)] backdrop-blur-md [overflow-anchor:none]"
    >
      {/* Price & Duration Badge */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-black/5 pb-5">
        <div>
          {hasPrice ? (
            <>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {t('starting_from')}
              </div>
              <div className="mt-0.5 font-display text-3xl font-semibold tabular-nums text-[#8C3B2B]">
                ₹{tour.priceFrom!.toLocaleString('en-IN')}
                <span className="ml-1.5 font-sans text-xs font-normal text-slate-500">
                  {t('per_person')}
                </span>
              </div>
            </>
          ) : (
            <div className="font-display text-2xl font-semibold text-[#8C3B2B]">
              {t('contact_for_price')}
            </div>
          )}
        </div>

        {(tour.durationDays > 0 || tour.durationNights > 0) && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#EEF3F7] px-3 py-1.5 text-xs font-semibold text-himalaya-900">
            <Clock className="h-3.5 w-3.5 text-[#8C3B2B]" aria-hidden="true" />
            <span>
              {t('duration', {
                days: tour.durationDays,
                nights: tour.durationNights,
              })}
            </span>
          </span>
        )}
      </div>

      {/* Primary CTA */}
      <button
        type="button"
        onClick={dispatchOpenTourEnquiryModal}
        className="mt-5 flex min-h-12 w-full items-center justify-center rounded-full bg-[#8C3B2B] px-5 py-3 text-center text-sm font-semibold text-white shadow-sm transition-[transform,background-color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 hover:bg-[#9A4434] hover:shadow-md active:scale-[0.98] motion-reduce:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] focus-visible:ring-offset-2"
      >
        {t('ask_travel_expert')}
      </button>

      {/* Secondary CTAs */}
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-emerald-700/80 bg-emerald-50/60 px-3 py-2.5 text-sm font-semibold text-emerald-900 transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-emerald-100/70 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
        >
          <WhatsAppIcon className="h-4 w-4 shrink-0 text-emerald-700" />
          <span>WhatsApp</span>
        </a>

        <a
          href={`tel:${CALL_NUMBER}`}
          className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-black/15 bg-white px-3 py-2.5 text-sm font-semibold text-himalaya-900 transition-[transform,background-color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-himalaya-700/40 hover:bg-[#EEF3F7] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-himalaya-700 focus-visible:ring-offset-2"
        >
          <PhoneCall size={16} aria-hidden="true" className="text-[#8C3B2B]" />
          <span>{t('call_us')}</span>
        </a>
      </div>

      {/* Utility Action: Brochure */}
      {renderBrochureBlock()}

      {/* Compact Key Highlights */}
      {keyHighlights.length > 0 && (
        <div className="mt-6 border-t border-black/5 pt-5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {t('highlights')}
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            {keyHighlights.map((h, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#8C3B2B]/10 text-[#8C3B2B]">
                  <Check className="h-2.5 w-2.5" aria-hidden="true" />
                </span>
                <span className="leading-snug">{h}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Trust Micro-Badges */}
      <div className="mt-5 grid grid-cols-3 gap-2 border-t border-black/5 pt-4 text-center">
        <div className="flex flex-col items-center gap-1 rounded-xl bg-[#FAF8F5] p-2">
          <ShieldCheck className="h-4 w-4 text-[#8C3B2B]" aria-hidden="true" />
          <span className="text-[11px] font-semibold leading-tight text-slate-700">
            {t('trust_iso')}
          </span>
        </div>
        <div className="flex flex-col items-center gap-1 rounded-xl bg-[#FAF8F5] p-2">
          <Award className="h-4 w-4 text-[#8C3B2B]" aria-hidden="true" />
          <span className="text-[11px] font-semibold leading-tight text-slate-700">
            {t('trust_tourism')}
          </span>
        </div>
        <div className="flex flex-col items-center gap-1 rounded-xl bg-[#FAF8F5] p-2">
          <TrainFront className="h-4 w-4 text-[#C89B3C]" aria-hidden="true" />
          <span className="text-[11px] font-semibold leading-tight text-slate-700">
            {t('trust_irctc')}
          </span>
        </div>
      </div>
    </aside>
  );
}
