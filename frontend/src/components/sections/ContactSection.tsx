'use client';

import { Suspense, useState } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  PhoneCall,
} from 'lucide-react';
import { TravelEnquiryForm } from '@/components/ui/TravelEnquiryForm';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919060085635';
const MAPS_DIRECTIONS_URL =
  'https://www.google.com/maps/search/?api=1&query=Hindustan+Yatra+Satellite+Complex+Koppikar+Road+Hubballi+Karnataka+580020';

function ContactFormWithQuery({
  initialDestination,
}: {
  initialDestination: string;
}) {
  const searchParams = useSearchParams();
  const queryDestination = searchParams.get('destination') ?? initialDestination;

  return (
    <TravelEnquiryForm
      mode="page"
      initialDestination={queryDestination}
    />
  );
}

export function ContactSection({
  initialDestination = '',
  headingLevel = 'h2',
}: {
  initialDestination?: string;
  headingLevel?: 'h1' | 'h2';
}) {
  const t = useTranslations('contact');
  const tSections = useTranslations('sections');
  const tFooter = useTranslations('footer');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const Heading = headingLevel;

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 2000);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const phoneEntries = [
    { key: 'p1', display: '+91 90600 85635', href: 'tel:+919060085635', icon: Phone },
    { key: 'p2', display: '+91 76767 68086', href: 'tel:+917676768086', icon: Phone },
    { key: 'p3', display: '0836-4850735', href: 'tel:+918364850735', icon: PhoneCall },
  ] as const;

  const emailEntries = [
    { key: 'e1', value: 'hindustanyatraa@gmail.com' },
    { key: 'e2', value: 'info@hindustanyatra.com' },
  ] as const;

  const accreditations = [
    {
      label: tFooter('accreditation_tourism'),
      code: 'DOT25/03/0000141',
      image: '/images/karnataka-state-tourism-logo.png',
    },
    {
      label: tFooter('accreditation_iso'),
      code: '09114565A',
      image: '/images/iso-certified-company.png',
    },
    {
      label: tFooter('accreditation_irctc'),
      code: 'IRCTC-AGT-6119',
      image: '/images/irctc-logo.png',
    },
  ] as const;

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-20 bg-[#FAF8F5]"
    >
      <div
        className={
          headingLevel === 'h1'
            ? 'border-b border-black/5 bg-gradient-to-b from-[#EEF3F7] via-[#F7FAFC] to-[#FAF8F5] px-4 py-12 text-center sm:px-6 sm:py-16'
            : 'mx-auto max-w-7xl px-4 pt-16 text-center sm:px-6 sm:pt-20 md:px-12'
        }
      >
        <Heading
          id="contact-heading"
          className="text-balance font-display text-4xl font-semibold leading-[1.08] tracking-[-0.02em] text-himalaya-900 sm:text-5xl"
        >
          {tSections('contact')}
        </Heading>

        <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
          {t('intro')}
        </p>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 md:px-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column (7/12): Trip Planner Form Card */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm sm:p-8">
              <Suspense
                fallback={
                  <TravelEnquiryForm
                    mode="page"
                    initialDestination={initialDestination}
                  />
                }
              >
                <ContactFormWithQuery initialDestination={initialDestination} />
              </Suspense>
            </div>
          </div>

          {/* Right Column (5/12): Direct Assistance, Head Office, Accreditations */}
          <div className="space-y-6 lg:col-span-5">
            {/* Direct Assistance Card */}
            <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
              <h3 className="font-display text-xl font-semibold text-himalaya-900">
                {t('direct_assistance')}
              </h3>

              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  'Hi Hindustan Yatra, I would like to plan a trip.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex min-h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-emerald-800 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
              >
                <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{t('whatsapp')}</span>
              </a>

              <div className="mt-4 space-y-2">
                {phoneEntries.map(({ key, display, href, icon: Icon }) => {
                  const isCopied = copiedKey === key;
                  return (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-2 rounded-xl border border-black/5 bg-[#FAF8F5] px-3 py-1.5"
                    >
                      <a
                        href={href}
                        className="flex min-h-11 flex-1 items-center gap-2.5 text-sm font-semibold text-himalaya-900 hover:text-[#8C3B2B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
                      >
                        <Icon
                          className="h-4 w-4 shrink-0 text-[#8C3B2B]"
                          aria-hidden="true"
                        />
                        <span className="tabular-nums">{display}</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => handleCopy(key, display)}
                        aria-label={`${t('copy_action')} ${display}`}
                        className={`flex h-11 min-w-11 items-center justify-center gap-1 rounded-lg px-2.5 text-xs font-semibold transition-[background-color,color,transform] duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] ${
                          isCopied
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'text-slate-600 hover:bg-white hover:text-himalaya-900'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t('copied_badge')}</span>
                          </>
                        ) : (
                          <Copy className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  );
                })}

                {emailEntries.map(({ key, value }) => {
                  const isCopied = copiedKey === key;
                  return (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-2 rounded-xl border border-black/5 bg-[#FAF8F5] px-3 py-1.5"
                    >
                      <a
                        href={`mailto:${value}`}
                        className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 text-sm font-medium text-himalaya-900 hover:text-[#8C3B2B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
                      >
                        <Mail
                          className="h-4 w-4 shrink-0 text-[#8C3B2B]"
                          aria-hidden="true"
                        />
                        <span className="truncate">{value}</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => handleCopy(key, value)}
                        aria-label={`${t('copy_action')} ${value}`}
                        className={`flex h-11 min-w-11 items-center justify-center gap-1 rounded-lg px-2.5 text-xs font-semibold transition-[background-color,color,transform] duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] ${
                          isCopied
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'text-slate-600 hover:bg-white hover:text-himalaya-900'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t('copied_badge')}</span>
                          </>
                        ) : (
                          <Copy className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Hubballi Head Office Card */}
            <div className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
              <div className="p-6">
                <h3 className="font-display text-xl font-semibold text-himalaya-900">
                  {t('head_office_title')}
                </h3>

                <div className="mt-3 flex items-start gap-2.5 text-sm text-slate-700">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#8C3B2B]"
                    aria-hidden="true"
                  />
                  <p className="leading-relaxed">
                    {t('address').replace('\n', ', ')}
                  </p>
                </div>

                <div className="mt-3 flex items-center gap-2 text-xs font-medium text-slate-600">
                  <Clock className="h-4 w-4 shrink-0 text-[#8C3B2B]" aria-hidden="true" />
                  <span>{t('office_hours_label')}</span>
                </div>

                <a
                  href={MAPS_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-black/15 bg-[#FAF8F5] px-4 py-2 text-xs font-semibold text-himalaya-900 transition-[background-color,border-color,transform] duration-150 hover:border-[#8C3B2B]/40 hover:bg-white active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
                >
                  <span>{t('get_directions')}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#8C3B2B]" aria-hidden="true" />
                </a>
              </div>

              <div className="border-t border-black/5">
                <iframe
                  title="Hindustan Yatra Office"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3847.49437530746!2d75.14006667488832!3d15.349689285230303!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bb8d7a1d1fdc27f%3A0xda2cb0a266c7d9a9!2sHindustan%20Yatra!5e0!3m2!1sen!2sin!4v1783166349537!5m2!1sen!2sin"
                  className="h-56 w-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            {/* Accreditations Card */}
            <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t('accreditations_title')}
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-1">
                {accreditations.map((item) => (
                  <div
                    key={item.code}
                    className="flex items-center gap-3 rounded-xl border border-black/5 bg-[#FAF8F5] px-3 py-2"
                  >
                    <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-black/5 bg-white p-1">
                      <Image
                        src={item.image}
                        alt={item.label}
                        width={32}
                        height={32}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-himalaya-900">
                        {item.label}
                      </div>
                      <div className="text-[11px] font-medium text-slate-500">
                        {item.code}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
