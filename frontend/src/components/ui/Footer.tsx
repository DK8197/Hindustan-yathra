import Image from 'next/image';
import { useTranslations } from 'next-intl';
import {
  Clock,
  ExternalLink,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Phone,
  PhoneCall,
  Youtube,
} from 'lucide-react';
import { Link } from '@/i18n/routing';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919060085635';
const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Hindustan+Yatra+Satellite+Complex+Koppikar+Road+Hubballi+Karnataka+580020';

function FooterWhatsAppIcon({ className = 'h-4 w-4' }: { className?: string }) {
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

export function Footer() {
  const t = useTranslations('footer');
  const tCat = useTranslations('categories');
  const tContact = useTranslations('contact');
  const tNav = useTranslations('nav');

  const categories = [
    'pilgrimage',
    'adventure',
    'family',
    'customized',
    'school',
    'honeymoon',
    'international',
  ] as const;

  const companyLinks = [
    { href: '/destinations', label: tNav('destinations') },
    { href: '/gallery', label: tNav('gallery') },
    { href: '/about', label: tNav('about') },
    { href: '/contact', label: tNav('contact') },
    { href: '/privacy-policy', label: t('privacy_policy') },
    { href: '/cancellation-policy', label: t('cancellation_policy') },
    { href: '/group-tour-terms', label: t('group_tour_terms') },
  ] as const;

  const accreditations = [
    {
      label: t('accreditation_tourism'),
      code: 'DOT25/03/0000141',
      image: '/images/karnataka-state-tourism-logo.png',
    },
    {
      label: t('accreditation_iso'),
      code: '09114565A',
      image: '/images/iso-certified-company.png',
    },
    {
      label: t('accreditation_irctc'),
      code: 'IRCTC-AGT-6119',
      image: '/images/irctc-logo.png',
    },
  ] as const;

  const socialLinks = [
    {
      name: 'Facebook',
      href: 'https://www.facebook.com/hindustanyatrahbl',
      icon: Facebook,
    },
    {
      name: 'YouTube',
      href: 'https://www.youtube.com/@hindustanyatrahubli9865',
      icon: Youtube,
    },
    {
      name: 'Instagram',
      href: 'https://www.instagram.com/hindustanyatrahbl/',
      icon: Instagram,
    },
  ] as const;

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hello Hindustan Yatra! I would like to inquire about tour packages.'
  )}`;

  const navLinkCls =
    'inline-flex min-h-11 items-center rounded-sm text-sm font-medium text-slate-700 transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:translate-x-1 hover:text-himalaya-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] sm:min-h-9';

  return (
    <footer className="relative border-t border-white/80 bg-gradient-to-b from-[#EEF3F7] via-[#D6E2EB] to-[#C6D7E4] text-slate-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
      {/* Top Accreditation & Trust Banner */}
      <div className="border-b border-black/10 bg-white/45 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-4 md:flex-row md:items-center md:justify-between md:px-12">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:w-full md:gap-6">
            {accreditations.map((item) => (
              <div
                key={item.code}
                className="flex items-center gap-3 rounded-xl border border-white/80 bg-white/75 px-3.5 py-2.5 shadow-sm"
              >
                <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-black/5 bg-white p-1">
                  <Image
                    src={item.image}
                    alt={item.label}
                    width={36}
                    height={36}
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

      {/* Main 4-Column Responsive Grid */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 py-12 sm:grid-cols-2 md:px-12 lg:grid-cols-12 lg:gap-8 lg:py-14">
        {/* Brand Column (lg:col-span-4) */}
        <div className="lg:col-span-4">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
            >
              <Image
                src="/images/hindustan-yathra-logo.png"
                alt="Hindustan Yatra"
                width={180}
                height={64}
                className="h-12 w-auto object-contain"
              />
            </Link>

            <span className="inline-flex items-center rounded-full border border-[#8C3B2B]/25 bg-[#8C3B2B]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#8C3B2B]">
              {t('since_2018')}
            </span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-700 sm:text-base">
            {t('bio_short')}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            {socialLinks.map(({ name, href, icon: Icon }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Hindustan Yatra ${name}`}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white/80 text-slate-700 shadow-sm transition-[color,background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-white hover:text-[#8C3B2B] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </a>
            ))}

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-emerald-700/30 bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-emerald-800 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
            >
              <FooterWhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>{t('whatsapp_chat')}</span>
            </a>
          </div>
        </div>

        {/* Tour Categories (lg:col-span-2) */}
        <div className="lg:col-span-2">
          <h2
            id="footer-tour-categories-heading"
            className="font-display text-base font-semibold text-himalaya-900"
          >
            {t('tour_categories')}
          </h2>
          <ul
            aria-labelledby="footer-tour-categories-heading"
            className="mt-3 space-y-0.5"
          >
            {categories.map((c) => (
              <li key={c}>
                <Link
                  className={navLinkCls}
                  href={{ pathname: '/destinations', query: { q: c } }}
                >
                  {tCat(c)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Company & Policies (lg:col-span-2) */}
        <div className="lg:col-span-2">
          <h2
            id="footer-quick-links-heading"
            className="font-display text-base font-semibold text-himalaya-900"
          >
            {t('quick_links')}
          </h2>
          <ul
            aria-labelledby="footer-quick-links-heading"
            className="mt-3 space-y-0.5"
          >
            {companyLinks.map((item) => (
              <li key={item.href}>
                <Link className={navLinkCls} href={item.href}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Hubballi Head Office & Direct Contact (lg:col-span-4) */}
        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-white/85 bg-white/75 p-5 shadow-sm backdrop-blur-sm">
            <h2
              id="footer-contact-heading"
              className="font-display text-base font-semibold text-himalaya-900"
            >
              {t('contact_us')}
            </h2>

            <ul
              aria-labelledby="footer-contact-heading"
              className="mt-4 space-y-3 text-sm text-slate-700"
            >
              <li className="flex items-start gap-2.5">
                <MapPin
                  aria-hidden="true"
                  size={16}
                  className="mt-0.5 shrink-0 text-[#8C3B2B]"
                />
                <div>
                  <p className="leading-relaxed">
                    {tContact('address').replace('\n', ', ')}
                  </p>
                  <a
                    href={MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#8C3B2B] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
                  >
                    <span>{t('get_directions')}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </li>

              <li className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <a
                  href="tel:+919060085635"
                  className="inline-flex min-h-9 items-center gap-2 font-medium text-slate-800 hover:text-[#8C3B2B] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
                >
                  <Phone aria-hidden="true" size={15} className="text-[#8C3B2B]" />
                  <span>+91 90600 85635</span>
                </a>

                <a
                  href="tel:+917676768086"
                  className="inline-flex min-h-9 items-center gap-2 font-medium text-slate-800 hover:text-[#8C3B2B] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
                >
                  <Phone aria-hidden="true" size={15} className="text-[#8C3B2B]" />
                  <span>+91 76767 68086</span>
                </a>

                <a
                  href="tel:+918364850735"
                  className="inline-flex min-h-9 items-center gap-2 font-medium text-slate-800 hover:text-[#8C3B2B] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
                >
                  <PhoneCall aria-hidden="true" size={15} className="text-[#8C3B2B]" />
                  <span>0836-4850735</span>
                </a>
              </li>

              <li className="space-y-1">
                <div className="flex items-center gap-2">
                  <Mail aria-hidden="true" size={15} className="shrink-0 text-[#8C3B2B]" />
                  <a
                    href="mailto:hindustanyatraa@gmail.com"
                    className="break-all font-medium text-slate-800 hover:text-[#8C3B2B] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
                  >
                    hindustanyatraa@gmail.com
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Mail aria-hidden="true" size={15} className="shrink-0 text-[#8C3B2B]" />
                  <a
                    href="mailto:info@hindustanyatra.com"
                    className="break-all font-medium text-slate-800 hover:text-[#8C3B2B] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
                  >
                    info@hindustanyatra.com
                  </a>
                </div>
              </li>

              <li className="flex items-center gap-2 border-t border-black/5 pt-2.5 text-xs font-medium text-slate-600">
                <Clock aria-hidden="true" size={14} className="shrink-0 text-[#8C3B2B]" />
                <span>{t('office_hours')}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Locale Bar */}
      <div className="border-t border-black/10 bg-white/30">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-6 py-5 sm:flex-row sm:items-center md:px-12">
          <p className="text-sm text-slate-700">
            © {new Date().getFullYear()} Hindustan Yatra. {t('rights')}
          </p>

          <LanguageSwitcher variant="footer" />
        </div>
      </div>
    </footer>
  );
}
