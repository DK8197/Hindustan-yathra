'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { LoaderCircle, Send, X } from 'lucide-react';
import {
  TravelEnquiryForm,
  type TourEnquiryContext,
} from '@/components/ui/TravelEnquiryForm';

const OPEN_TOUR_ENQUIRY_EVENT = 'hy-open-tour-enquiry';

export function dispatchOpenTourEnquiryModal() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_TOUR_ENQUIRY_EVENT));
  }
}

export function TourEnquiryTriggerButton({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={dispatchOpenTourEnquiryModal}
      className={className}
    >
      {children}
    </button>
  );
}

export function TourEnquiryModal({
  tourContext,
}: {
  tourContext: TourEnquiryContext;
}) {
  const t = useTranslations('contact');
  const shouldReduceMotion = useReducedMotion();
  const formId = `modal-enquiry-form-${useId()}`;

  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [formStatus, setFormStatus] = useState<
    'idle' | 'submitting' | 'done' | 'error'
  >('idle');

  const closeTimerRef = useRef<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const openModal = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setMounted(true);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setVisible(true);
      });
    });
  }, []);

  const closeModal = useCallback(() => {
    setVisible(false);
    const delay = shouldReduceMotion ? 0 : 220;
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setMounted(false);
      setFormStatus('idle');
    }, delay);
  }, [shouldReduceMotion]);

  useEffect(() => {
    const onOpen = () => openModal();
    window.addEventListener(OPEN_TOUR_ENQUIRY_EVENT, onOpen);
    return () => {
      window.removeEventListener(OPEN_TOUR_ENQUIRY_EVENT, onOpen);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, [openModal]);

  useEffect(() => {
    if (!visible) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [visible, closeModal]);

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-end justify-center bg-[#0c1b28]/60 backdrop-blur-[2px] transition-opacity duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] md:items-center md:p-4 ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-enquiry-modal-title"
        className={`relative flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-black/10 bg-white/95 shadow-2xl backdrop-blur-md transition-[transform,opacity] duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] md:max-h-[88vh] md:max-w-lg md:rounded-2xl md:ease-[cubic-bezier(0.23,1,0.32,1)] ${
          visible
            ? 'translate-y-0 opacity-100 md:scale-100'
            : shouldReduceMotion
              ? 'opacity-0'
              : 'translate-y-full opacity-0 md:translate-y-2 md:scale-95'
        }`}
      >
        {/* Mobile Drag Handle Bar */}
        <div
          aria-hidden="true"
          className="mx-auto mt-2.5 h-1.5 w-11 shrink-0 rounded-full bg-slate-300 md:hidden"
        />

        {/* Sticky Modal / Sheet Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-black/10 px-5 pb-3.5 pt-3 sm:px-6 md:pt-4">
          <div className="min-w-0">
            <h2
              id="tour-enquiry-modal-title"
              className="font-display text-xl font-semibold text-himalaya-900 sm:text-2xl"
            >
              {t('modal_title')}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
              {t('modal_subtitle')}
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeModal}
            aria-label={t('prompt_close')}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/10 bg-[#FAF8F5] text-slate-700 transition-[background-color,transform] duration-150 hover:bg-[#EEF3F7] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6">
          <TravelEnquiryForm
            mode="modal"
            tourContext={tourContext}
            formId={formId}
            hideSubmitButton
            onStatusChange={setFormStatus}
            onClose={closeModal}
          />
        </div>

        {/* Sticky Submit Footer (keeps primary CTA visible when mobile keyboard opens) */}
        {formStatus !== 'done' && (
          <div
            className="shrink-0 border-t border-black/10 bg-white/95 px-5 pt-3 backdrop-blur-md sm:px-6"
            style={{
              paddingBottom: 'max(env(safe-area-inset-bottom), 0.875rem)',
            }}
          >
            <button
              type="submit"
              form={formId}
              disabled={formStatus === 'submitting'}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#8C3B2B] px-5 text-base font-semibold text-white shadow-sm transition-[background-color,transform,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[#9A4434] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] focus-visible:ring-offset-2"
            >
              {formStatus === 'submitting' ? (
                <>
                  <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
                  <span>{t('sending_request')}</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{t('get_free_quote')}</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
