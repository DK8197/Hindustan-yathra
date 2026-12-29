import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { Link } from '@/i18n/routing';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'whatsapp';
export type ButtonSize = 'sm' | 'md' | 'lg';

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 rounded-xl font-semibold leading-normal text-center transition-[background-color,border-color,color,transform,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] focus-visible:ring-offset-2 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#8C3B2B] text-white shadow-sm hover:bg-[#9A4434] hover:shadow-md',
  secondary:
    'bg-[#EEF3F7] text-[#1E293B] border border-black/10 hover:bg-[#D6E2EB]/70',
  outline:
    'bg-white text-[#1E293B] border border-black/15 shadow-xs hover:bg-[#FAF8F5] hover:border-[#8C3B2B]/40',
  whatsapp:
    'bg-[#128C7E] text-white shadow-sm hover:bg-[#0E7367] hover:shadow-md focus-visible:ring-[#128C7E]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3.5 py-2 text-xs',
  md: 'min-h-11 px-5 py-2.5 text-sm',
  lg: 'min-h-12 px-6 py-2.5 text-base',
};

export function getButtonClasses(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className = ''
): string {
  return `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim();
}

type CommonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
};

type ButtonAsButton = CommonProps &
  Omit<ComponentPropsWithoutRef<'button'>, keyof CommonProps> & {
    href?: undefined;
  };

type ButtonAsExternalAnchor = CommonProps &
  Omit<ComponentPropsWithoutRef<'a'>, keyof CommonProps> & {
    href: string;
    external: true;
  };

type ButtonAsInternalLink = CommonProps &
  Omit<ComponentPropsWithoutRef<typeof Link>, keyof CommonProps> & {
    external?: false;
  };

export type ButtonProps =
  | ButtonAsButton
  | ButtonAsExternalAnchor
  | ButtonAsInternalLink;

export function Button(props: ButtonProps) {
  const { variant = 'primary', size = 'md', className = '', children } = props;
  const classes = getButtonClasses(variant, size, className);

  if ('href' in props && props.href !== undefined) {
    if (props.external) {
      const rest: Record<string, unknown> = { ...props };
      delete rest.variant;
      delete rest.size;
      delete rest.className;
      delete rest.children;
      delete rest.external;
      return (
        <a
          className={classes}
          {...(rest as ComponentPropsWithoutRef<'a'>)}
        >
          {children}
        </a>
      );
    }

    const rest: Record<string, unknown> = { ...props };
    delete rest.variant;
    delete rest.size;
    delete rest.className;
    delete rest.children;
    delete rest.external;
    return (
      <Link
        className={classes}
        {...(rest as ComponentPropsWithoutRef<typeof Link>)}
      >
        {children}
      </Link>
    );
  }

  const rest: Record<string, unknown> = { ...props };
  delete rest.variant;
  delete rest.size;
  delete rest.className;
  delete rest.children;
  const buttonType = (props.type ?? 'button') as ComponentPropsWithoutRef<'button'>['type'];
  delete rest.type;

  return (
    <button
      type={buttonType}
      className={classes}
      {...(rest as Omit<ComponentPropsWithoutRef<'button'>, 'type'>)}
    >
      {children}
    </button>
  );
}
