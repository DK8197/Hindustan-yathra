'use client';

import {
  useId,
  useMemo,
  useState,
  type FormEvent,
} from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  LoaderCircle,
  Minus,
  Phone,
  Plus,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919060085635';

export interface TourEnquiryContext {
  title: string;
  slug?: string;
  durationDays?: number;
  durationNights?: number;
  heroImageUrl?: string;
  category?: string;
}

interface TravelEnquiryFormProps {
  mode: 'modal' | 'page';
  tourContext?: TourEnquiryContext;
  initialDestination?: string;
  formId?: string;
  hideSubmitButton?: boolean;
  onStatusChange?: (status: 'idle' | 'submitting' | 'done' | 'error') => void;
  onClose?: () => void;
}

type CategoryKey =
  | 'pilgrimage'
  | 'heritage'
  | 'family'
  | 'honeymoon'
  | 'customized'
  | 'school';

type DepartureOptionKey =
  | 'hubballi'
  | 'bengaluru'
  | 'dharwad'
  | 'belagavi'
  | 'other';

type FlexibilityKey = 'this_month' | 'next_month' | 'flexible' | 'specific';

type TouchedFields = {
  name: boolean;
  phone: boolean;
  email: boolean;
  consent: boolean;
};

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

function formatIndianMobileDigits(raw: string): {
  digits: string;
  formatted: string;
} {
  let digitsOnly = raw.replace(/\D/g, '');
  if (digitsOnly.length > 10 && digitsOnly.startsWith('91')) {
    digitsOnly = digitsOnly.slice(2);
  }
  if (digitsOnly.length > 10 && digitsOnly.startsWith('0')) {
    digitsOnly = digitsOnly.slice(1);
  }
  const digits = digitsOnly.slice(0, 10);
  const formatted =
    digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits;
  return { digits, formatted };
}

function isValidEmail(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function TravelEnquiryForm({
  mode,
  tourContext,
  initialDestination = '',
  formId: externalFormId,
  hideSubmitButton = false,
  onStatusChange,
  onClose,
}: TravelEnquiryFormProps) {
  const t = useTranslations('contact');
  const tTour = useTranslations('tour');
  const user = useAppStore((s) => s.user);
  const generatedId = useId();
  const formId = externalFormId || `travel-enquiry-form-${generatedId}`;

  const todayIso = useMemo(() => new Date().toISOString().split('T')[0], []);

  const [name, setName] = useState(() => user?.name ?? '');
  const [phoneDigits, setPhoneDigits] = useState(
    () => formatIndianMobileDigits(user?.mobile ?? '').digits
  );
  const [email, setEmail] = useState('');
  const [whatsappOptIn, setWhatsappOptIn] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>('pilgrimage');
  const [destinationInput, setDestinationInput] = useState(initialDestination);

  const [departureOption, setDepartureOption] =
    useState<DepartureOptionKey>('hubballi');
  const [otherDepartureCity, setOtherDepartureCity] = useState('');

  const [flexibility, setFlexibility] = useState<FlexibilityKey>('flexible');
  const [travelDate, setTravelDate] = useState('');

  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);

  const [notesOpen, setNotesOpen] = useState(false);
  const [customNotes, setCustomNotes] = useState('');
  const [consent, setConsent] = useState(false);

  const [touched, setTouched] = useState<TouchedFields>({
    name: false,
    phone: false,
    email: false,
    consent: false,
  });
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [shakeCount, setShakeCount] = useState(0);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>(
    'idle'
  );
  const [submittedSnapshot, setSubmittedSnapshot] = useState<{
    name: string;
    packageOrCategory: string;
    departureCity: string;
    when: string;
    adults: number;
    children: number;
  } | null>(null);

  const updateStatus = (next: 'idle' | 'submitting' | 'done' | 'error') => {
    setStatus(next);
    onStatusChange?.(next);
  };

  const categories: { key: CategoryKey; label: string }[] = [
    { key: 'pilgrimage', label: t('cat_pilgrimage') },
    { key: 'heritage', label: t('cat_heritage') },
    { key: 'family', label: t('cat_family') },
    { key: 'honeymoon', label: t('cat_honeymoon') },
    { key: 'customized', label: t('cat_customized') },
    { key: 'school', label: t('cat_school') },
  ];

  const departureOptions: { key: DepartureOptionKey; label: string }[] = [
    { key: 'hubballi', label: t('city_hubballi') },
    { key: 'bengaluru', label: t('city_bengaluru') },
    { key: 'dharwad', label: t('city_dharwad') },
    { key: 'belagavi', label: t('city_belagavi') },
    { key: 'other', label: t('city_other') },
  ];

  const formattedPhone =
    phoneDigits.length > 5
      ? `${phoneDigits.slice(0, 5)} ${phoneDigits.slice(5)}`
      : phoneDigits;

  // Forgiving inline validation errors (shown only on blur or after failed submit)
  const nameValid = name.trim().length >= 2;
  const phoneValid = phoneDigits.length === 10;
  const emailValid = isValidEmail(email);
  const consentValid = consent;

  const showNameError = (touched.name || submitAttempted) && !nameValid;
  const showPhoneError = (touched.phone || submitAttempted) && !phoneValid;
  const showEmailError = (touched.email || submitAttempted) && !emailValid;
  const showConsentError = (touched.consent || submitAttempted) && !consentValid;

  const resolvedCategoryLabel =
    categories.find((c) => c.key === selectedCategory)?.label ??
    t('cat_pilgrimage');

  const resolvedDepartureCity =
    departureOption === 'other'
      ? otherDepartureCity.trim() || t('city_other')
      : departureOptions.find((d) => d.key === departureOption)?.label ??
        t('city_hubballi');

  const resolvedTravelWhen =
    flexibility === 'specific' && travelDate
      ? travelDate
      : flexibility === 'this_month'
        ? t('flex_this_month')
        : flexibility === 'next_month'
          ? t('flex_next_month')
          : t('flex_flexible');

  const resolvedPackageOrDest = tourContext
    ? tourContext.title
    : destinationInput.trim() || resolvedCategoryLabel;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'submitting') return;

    setSubmitAttempted(true);
    setTouched({ name: true, phone: true, email: true, consent: true });

    if (!nameValid || !phoneValid || !emailValid || !consentValid) {
      setShakeCount((c) => c + 1);
      if (!nameValid) {
        document.getElementById(`${formId}-name`)?.focus();
      } else if (!phoneValid) {
        document.getElementById(`${formId}-phone`)?.focus();
      } else if (!emailValid) {
        document.getElementById(`${formId}-email`)?.focus();
      }
      return;
    }

    updateStatus('submitting');

    const messageParts = [
      tourContext
        ? `Package: ${tourContext.title}`
        : `Tour Style: ${resolvedCategoryLabel}`,
      destinationInput.trim() && !tourContext
        ? `Preferred Destination: ${destinationInput.trim()}`
        : null,
      `Departure City: ${resolvedDepartureCity}`,
      `Travel Window: ${resolvedTravelWhen}`,
      `Travelers: ${adults} Adults, ${children} Children`,
      `WhatsApp PDF Quote: ${whatsappOptIn ? 'Yes' : 'No'}`,
      customNotes.trim() ? `Notes: ${customNotes.trim()}` : null,
      `Source: ${mode === 'modal' ? 'Tour Enquiry Modal/Drawer' : 'Contact Page'} (consent given)`,
    ].filter(Boolean);

    try {
      const response = await fetch('/api/leads/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          phone: `+91${phoneDigits}`,
          email: email.trim(),
          destination: resolvedPackageOrDest,
          message: messageParts.join('\n'),
        }),
      });

      if (response.ok) {
        setSubmittedSnapshot({
          name: name.trim(),
          packageOrCategory: resolvedPackageOrDest,
          departureCity: resolvedDepartureCity,
          when: resolvedTravelWhen,
          adults,
          children,
        });
        updateStatus('done');
      } else {
        updateStatus('error');
        setShakeCount((c) => c + 1);
      }
    } catch {
      updateStatus('error');
      setShakeCount((c) => c + 1);
    }
  }

  const resetForAnother = () => {
    setSubmittedSnapshot(null);
    setSubmitAttempted(false);
    setTouched({ name: false, phone: false, email: false, consent: false });
    updateStatus('idle');
  };

  if (status === 'done' && submittedSnapshot) {
    const waText = encodeURIComponent(
      `Hi Hindustan Yatra! I just submitted an enquiry for *${submittedSnapshot.packageOrCategory}*.\n` +
        `Name: ${submittedSnapshot.name}\n` +
        `Departure: ${submittedSnapshot.departureCity}\n` +
        `When: ${submittedSnapshot.when}\n` +
        `Travelers: ${submittedSnapshot.adults} Adults, ${submittedSnapshot.children} Children`
    );

    return (
      <div
        role="status"
        aria-live="polite"
        className="motion-fade-in flex min-h-[380px] flex-col items-center justify-center rounded-2xl border border-emerald-200/80 bg-gradient-to-b from-emerald-50/70 via-white to-[#FAF8F5] px-5 py-8 text-center"
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 ring-8 ring-emerald-50">
          <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
        </div>

        <h3 className="mt-5 font-display text-2xl font-semibold text-himalaya-900">
          {t('confirm_title', { name: submittedSnapshot.name })}
        </h3>

        <p className="mt-2.5 max-w-md text-sm leading-relaxed text-slate-600">
          {t('confirm_subtitle')}
        </p>

        <div className="mt-6 w-full max-w-sm space-y-3">
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-emerald-800 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            <span>{t('whatsapp_fasttrack')}</span>
          </a>

          <p className="pt-1 text-xs font-medium text-slate-500">
            {t('or_call_directly')}
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <a
              href="tel:+919060085635"
              className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-black/10 bg-white px-3 py-2 text-xs font-semibold text-himalaya-900 transition-[background-color,transform] duration-150 hover:bg-[#EEF3F7] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
            >
              <Phone className="h-3.5 w-3.5 text-[#8C3B2B]" aria-hidden="true" />
              <span>+91 90600 85635</span>
            </a>

            <a
              href="tel:+918364850735"
              className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-black/10 bg-white px-3 py-2 text-xs font-semibold text-himalaya-900 transition-[background-color,transform] duration-150 hover:bg-[#EEF3F7] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
            >
              <Phone className="h-3.5 w-3.5 text-[#8C3B2B]" aria-hidden="true" />
              <span>0836-4850735</span>
            </a>
          </div>

          <div className="flex items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={resetForAnother}
              className="min-h-10 text-xs font-semibold text-[#8C3B2B] underline underline-offset-4 hover:text-[#9A4434]"
            >
              {t('send_another')}
            </button>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="min-h-10 text-xs font-semibold text-slate-600 underline underline-offset-4 hover:text-himalaya-900"
              >
                {t('prompt_close')}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const inputBaseCls =
    'h-11 w-full min-w-0 rounded-xl border bg-white px-3.5 text-base text-slate-900 outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-slate-400';

  return (
    <form
      key={shakeCount}
      id={formId}
      name="travel_enquiry"
      noValidate
      onSubmit={handleSubmit}
      className={`w-full min-w-0 max-w-full space-y-3.5 ${shakeCount > 0 ? 'form-shake' : ''}`}
    >
      {/* Context-Aware Header */}
      {tourContext ? (
        <div className="flex items-center gap-3.5 rounded-2xl border border-[#8C3B2B]/20 bg-[#FAF8F5] p-3">
          {tourContext.heroImageUrl && (
            <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl border border-black/10 bg-slate-200">
              <Image
                src={tourContext.heroImageUrl}
                alt={tourContext.title}
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#8C3B2B]">
              {t('selected_package')}
            </div>
            <div className="truncate font-display text-sm font-semibold text-himalaya-900 sm:text-base">
              {tourContext.title}
            </div>
            {(tourContext.durationDays || tourContext.durationNights) && (
              <div className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-slate-600">
                <Clock className="h-3 w-3 text-[#8C3B2B]" aria-hidden="true" />
                <span>
                  {tTour('duration_compact', {
                    days: tourContext.durationDays ?? 0,
                    nights: tourContext.durationNights ?? 0,
                  })}
                </span>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          <div>
            <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
              {t('category_label')}
            </span>
            <div
              role="radiogroup"
              aria-label={t('category_label')}
              className="flex flex-wrap gap-1.5"
            >
              {categories.map((cat) => {
                const active = selectedCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setSelectedCategory(cat.key)}
                    className={`min-h-9 rounded-full border px-3 py-1 text-xs font-semibold transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] ${
                      active
                        ? 'border-[#8C3B2B] bg-[#8C3B2B] text-white shadow-sm'
                        : 'border-black/10 bg-[#FAF8F5] text-slate-700 hover:border-[#8C3B2B]/40 hover:bg-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor={`${formId}-destination`}
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              {t('destination')}{' '}
              <span className="font-normal text-slate-500">({t('optional')})</span>
            </label>
            <input
              id={`${formId}-destination`}
              name="destination"
              type="text"
              autoComplete="off"
              value={destinationInput}
              onChange={(e) => setDestinationInput(e.target.value)}
              placeholder={resolvedCategoryLabel}
              className={`${inputBaseCls} border-slate-300 focus:border-[#8C3B2B] focus:ring-2 focus:ring-[#8C3B2B]/20`}
            />
          </div>
        </div>
      )}

      {/* Group 1: Traveler Details (Compact 2-col on sm+) */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="min-w-0">
            <label
              htmlFor={`${formId}-name`}
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              {t('name')} <span className="text-[#8C3B2B]">*</span>
            </label>
            <input
              id={`${formId}-name`}
              name="name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
              aria-invalid={showNameError}
              aria-describedby={showNameError ? `${formId}-name-err` : undefined}
              className={`${inputBaseCls} ${
                showNameError
                  ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-200'
                  : 'border-slate-300 focus:border-[#8C3B2B] focus:ring-2 focus:ring-[#8C3B2B]/20'
              }`}
            />
            {showNameError && (
              <p
                id={`${formId}-name-err`}
                className="mt-1 flex items-center gap-1 text-xs font-medium text-red-700"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t('err_name')}</span>
              </p>
            )}
          </div>

          <div className="min-w-0">
            <label
              htmlFor={`${formId}-phone`}
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              {t('phone')} <span className="text-[#8C3B2B]">*</span>
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-1 left-1 flex items-center rounded-lg border border-black/10 bg-[#EEF3F7] px-2 text-xs font-bold text-himalaya-900"
              >
                +91
              </span>
              <input
                id={`${formId}-phone`}
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                placeholder="90600 85635"
                value={formattedPhone}
                onChange={(e) => {
                  const { digits } = formatIndianMobileDigits(e.target.value);
                  setPhoneDigits(digits);
                }}
                onBlur={() => setTouched((prev) => ({ ...prev, phone: true }))}
                aria-invalid={showPhoneError}
                aria-describedby={showPhoneError ? `${formId}-phone-err` : undefined}
                className={`h-11 w-full min-w-0 rounded-xl border bg-white pl-12 pr-3 text-base tabular-nums text-slate-900 outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-slate-400 ${
                  showPhoneError
                    ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-200'
                    : 'border-slate-300 focus:border-[#8C3B2B] focus:ring-2 focus:ring-[#8C3B2B]/20'
                }`}
              />
            </div>
            {showPhoneError && (
              <p
                id={`${formId}-phone-err`}
                className="mt-1 flex items-center gap-1 text-xs font-medium text-red-700"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t('err_phone')}</span>
              </p>
            )}
          </div>
        </div>

        <label className="flex min-h-7 cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
          <input
            type="checkbox"
            checked={whatsappOptIn}
            onChange={(e) => setWhatsappOptIn(e.target.checked)}
            className="h-4 w-4 shrink-0 rounded border-slate-400 accent-emerald-700"
          />
          <span>{t('whatsapp_pdf_optin')}</span>
        </label>

        <div>
          <label
            htmlFor={`${formId}-email`}
            className="mb-1 block text-xs font-semibold text-slate-700"
          >
            {t('email')}{' '}
            <span className="font-normal text-slate-500">({t('optional')})</span>
          </label>
          <input
            id={`${formId}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
            aria-invalid={showEmailError}
            aria-describedby={showEmailError ? `${formId}-email-err` : undefined}
            className={`${inputBaseCls} ${
              showEmailError
                ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-200'
                : 'border-slate-300 focus:border-[#8C3B2B] focus:ring-2 focus:ring-[#8C3B2B]/20'
            }`}
          />
          {showEmailError && (
            <p
              id={`${formId}-email-err`}
              className="mt-1 flex items-center gap-1 text-xs font-medium text-red-700"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t('err_email')}</span>
            </p>
          )}
        </div>
      </div>

      {/* Group 2: Smart Trip Configuration (Compact) */}
      <div className="space-y-3 rounded-xl border border-black/10 bg-[#FAF8F5] p-3">
        {/* Departure City Quick-Pills */}
        <div>
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
            {t('departure_city')}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {departureOptions.map((opt) => {
              const active = departureOption === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setDepartureOption(opt.key)}
                  className={`min-h-9 rounded-full border px-3 py-1 text-xs font-semibold transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] ${
                    active
                      ? 'border-himalaya-900 bg-himalaya-900 text-white shadow-sm'
                      : 'border-black/10 bg-white text-slate-700 hover:border-himalaya-700/40'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {departureOption === 'other' && (
            <input
              type="text"
              aria-label={t('departure_other_placeholder')}
              placeholder={t('departure_other_placeholder')}
              value={otherDepartureCity}
              onChange={(e) => setOtherDepartureCity(e.target.value)}
              className="mt-2 h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-900 outline-none transition focus:border-[#8C3B2B] focus:ring-2 focus:ring-[#8C3B2B]/20"
            />
          )}
        </div>

        {/* Preferred Travel Date + Flexible Pills */}
        <div>
          <label
            htmlFor={`${formId}-date`}
            className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600"
          >
            {t('travel_date')}
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: 'this_month' as const, label: t('flex_this_month') },
                { key: 'next_month' as const, label: t('flex_next_month') },
                { key: 'flexible' as const, label: t('flex_flexible') },
              ] as const
            ).map((pill) => {
              const active = flexibility === pill.key;
              return (
                <button
                  key={pill.key}
                  type="button"
                  onClick={() => {
                    setFlexibility(pill.key);
                    setTravelDate('');
                  }}
                  className={`min-h-9 rounded-full border px-3 py-1 text-xs font-semibold transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] ${
                    active
                      ? 'border-[#8C3B2B] bg-[#8C3B2B] text-white shadow-sm'
                      : 'border-black/10 bg-white text-slate-700 hover:border-[#8C3B2B]/40'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          <div className="relative mt-2">
            <Calendar
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
            <input
              id={`${formId}-date`}
              type="date"
              min={todayIso}
              value={travelDate}
              onChange={(e) => {
                const val = e.target.value;
                setTravelDate(val);
                setFlexibility(val ? 'specific' : 'flexible');
              }}
              className="h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-base text-slate-900 outline-none transition focus:border-[#8C3B2B] focus:ring-2 focus:ring-[#8C3B2B]/20"
            />
          </div>
        </div>

        {/* Travelers Stepper UI (Stacked on mobile, 2-col on sm+) */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-black/10 bg-white px-3 py-1.5">
            <span className="truncate text-xs font-semibold text-himalaya-900 sm:text-sm">
              {t('adults')}
            </span>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                aria-label={`Decrease ${t('adults')}`}
                disabled={adults <= 1}
                onClick={() => setAdults((n) => Math.max(1, n - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 bg-[#FAF8F5] text-himalaya-900 transition-[background-color,transform,opacity] duration-150 hover:bg-[#EEF3F7] active:scale-95 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span
                aria-live="polite"
                className="w-6 text-center text-sm font-bold tabular-nums text-himalaya-900"
              >
                {adults}
              </span>
              <button
                type="button"
                aria-label={`Increase ${t('adults')}`}
                onClick={() => setAdults((n) => Math.min(50, n + 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 bg-[#FAF8F5] text-himalaya-900 transition-[background-color,transform] duration-150 hover:bg-[#EEF3F7] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-black/10 bg-white px-3 py-1.5">
            <span className="truncate text-xs font-semibold text-himalaya-900 sm:text-sm">
              {t('children')}
            </span>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                aria-label={`Decrease ${t('children')}`}
                disabled={children <= 0}
                onClick={() => setChildren((n) => Math.max(0, n - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 bg-[#FAF8F5] text-himalaya-900 transition-[background-color,transform,opacity] duration-150 hover:bg-[#EEF3F7] active:scale-95 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span
                aria-live="polite"
                className="w-6 text-center text-sm font-bold tabular-nums text-himalaya-900"
              >
                {children}
              </span>
              <button
                type="button"
                aria-label={`Increase ${t('children')}`}
                onClick={() => setChildren((n) => Math.min(30, n + 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 bg-[#FAF8F5] text-himalaya-900 transition-[background-color,transform] duration-150 hover:bg-[#EEF3F7] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Collapsible Custom Notes */}
        <div>
          <button
            type="button"
            onClick={() => setNotesOpen((v) => !v)}
            aria-expanded={notesOpen}
            className="inline-flex min-h-10 items-center text-xs font-semibold text-[#8C3B2B] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
          >
            {notesOpen ? t('hide_custom_notes') : t('add_custom_notes')}
          </button>

          <div
            className={`grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
              notesOpen
                ? 'mt-2 grid-rows-[1fr] opacity-100'
                : 'grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="overflow-hidden">
              <textarea
                id={`${formId}-notes`}
                name="message"
                rows={3}
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                placeholder={t('notes_placeholder')}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#8C3B2B] focus:ring-2 focus:ring-[#8C3B2B]/20"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Consent */}
      <div>
        <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => {
              setConsent(e.target.checked);
              setTouched((prev) => ({ ...prev, consent: true }));
            }}
            aria-invalid={showConsentError}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-400 accent-[#8C3B2B]"
          />
          <span>{t('prompt_consent')}</span>
        </label>
        {showConsentError && (
          <p className="mt-1 flex items-center gap-1 text-xs font-medium text-red-700">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t('err_consent')}</span>
          </p>
        )}
      </div>

      {status === 'error' && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900 sm:text-sm"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t('status_error')}</span>
        </div>
      )}

      {!hideSubmitButton && (
        <button
          type="submit"
          disabled={status === 'submitting'}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#8C3B2B] px-5 text-sm font-semibold text-white shadow-sm transition-[background-color,transform,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[#9A4434] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] focus-visible:ring-offset-2 sm:text-base"
        >
          {status === 'submitting' ? (
            <>
              <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
              <span>{t('sending_request')}</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{mode === 'modal' ? t('get_free_quote') : t('submit')}</span>
            </>
          )}
        </button>
      )}

      {/* Trust Micro-Footer */}
      <div className="flex items-center justify-center gap-1.5 border-t border-black/5 pt-3 text-center text-xs font-medium text-slate-500">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#8C3B2B]" aria-hidden="true" />
        <span>{t('trust_microfooter')}</span>
      </div>
    </form>
  );
}
