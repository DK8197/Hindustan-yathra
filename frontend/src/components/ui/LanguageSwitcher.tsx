'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { usePathname, useRouter } from '@/i18n/routing';

export function LanguageSwitcher({
  variant = 'navbar',
}: {
  variant?: 'navbar' | 'footer';
}) {
  const t = useTranslations('nav');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();

  const locales = [
    { code: 'en', label: variant === 'footer' ? 'English' : 'EN' },
    { code: 'kn', label: 'ಕನ್ನಡ' },
  ] as const;

  const switchLocale = (newLocale: 'en' | 'kn') => {
    if (newLocale === locale) return;

    const routeParams = Object.fromEntries(
      Object.entries(params).filter(([key]) => key !== 'locale')
    );

    router.replace(
      {
        pathname,
        params: routeParams,
      } as Parameters<typeof router.replace>[0],
      {
        locale: newLocale,
      }
    );
  };

  return (
    <div
      aria-label={t('language')}
      role="group"
      className={`inline-flex items-center gap-1 rounded-full border p-1 ${
        variant === 'footer'
          ? 'border-black/10 bg-white/75 shadow-sm backdrop-blur-sm'
          : 'border-sky-200/80 bg-white/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]'
      }`}
    >
      {locales.map(({ code, label }) => {
        const isActive = locale === code;

        return (
          <button
            key={code}
            type="button"
            disabled={isActive}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => switchLocale(code)}
            className={`min-h-11 rounded-full px-3.5 py-1 text-sm font-semibold transition-[color,background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] disabled:pointer-events-none ${
              isActive
                ? variant === 'footer'
                  ? 'cursor-default bg-[#8C3B2B] text-white shadow-sm'
                  : 'cursor-default bg-white text-sky-900 shadow-sm'
                : 'text-slate-700 hover:bg-white/80 hover:text-himalaya-900'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
