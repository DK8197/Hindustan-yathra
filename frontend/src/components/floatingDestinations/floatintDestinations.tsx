'use client';

import { Compass } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';

export function FloatingDestinations() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const isHomePage = pathname === '/';
  const isTourPage = pathname.includes('/tour');

  // The hero and tour pages already highlight destination navigation cleanly.
  if (isHomePage || isTourPage) return null;

  return (
    <div
      aria-label="Explore Destinations"
      className="fixed bottom-6 left-4 z-40 hidden select-none min-[900px]:block sm:bottom-8 sm:left-6 lg:bottom-8 lg:left-8"
    >
      <Link
        href="/destinations"
        aria-label={t('destinations')}
        title={t('destinations')}
        className="group relative flex h-12 w-12 items-center justify-center gap-2.5 overflow-hidden rounded-full bg-[#060c18] p-0 text-base font-semibold text-white transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-amber-300 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 sm:h-auto sm:w-auto sm:justify-start sm:overflow-visible sm:px-4 sm:py-3 lg:px-6 lg:py-4"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-saffron-500 text-slate-950 transition-colors duration-200 group-hover:bg-saffron-400 sm:h-8 sm:w-8 lg:h-9 lg:w-9">
          <Compass className="h-5 w-5 lg:h-5 lg:w-5" />
        </span>

        <span className="hidden tracking-wide sm:inline">
          {t('destinations')}
        </span>
      </Link>
    </div>
  );
}
