import React from 'react';
import Link from 'next/link';
import { clsx } from 'clsx';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'glass';
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface ButtonBaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
  className?: string;
  children: React.ReactNode;
}

interface ButtonAsButton extends ButtonBaseProps, Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonBaseProps> {
  href?: never;
}

interface ButtonAsLink extends ButtonBaseProps, Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof ButtonBaseProps> {
  href: string;
}

type ButtonProps = ButtonAsButton | ButtonAsLink;

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-sm transition-colors',
  secondary:
    'bg-white text-[#2563EB] border border-[#E5E7EB] hover:bg-[#F5F7FA] transition-colors',
  outline:
    'bg-white text-[#172B4D] border border-[#E5E7EB] hover:bg-[#F5F7FA] transition-colors',
  ghost:
    'bg-transparent text-[#172B4D] hover:bg-[#F5F7FA] transition-colors',
  danger:
    'bg-[#DC2626] text-white hover:bg-red-700 transition-colors',
  glass:
    'bg-white text-[#172B4D] border border-[#E5E7EB] hover:bg-[#F5F7FA] transition-colors',
};

const sizeStyles: Record<ButtonSize, string> = {
  xs: 'px-3 py-1.5 text-caption gap-1.5 rounded-lg',
  sm: 'px-4 py-2 text-body-sm gap-2 rounded-button',
  md: 'px-6 py-2.5 text-body-sm gap-2 rounded-button',
  lg: 'px-8 py-3.5 text-body gap-2.5 rounded-card',
  xl: 'px-10 py-4 text-body-lg gap-3 rounded-card',
};

export function Button(props: ButtonProps) {
  const {
    variant = 'primary',
    size = 'md',
    icon,
    iconRight,
    loading = false,
    fullWidth = false,
    className,
    children,
    ...rest
  } = props;

  const classes = clsx(
    'inline-flex items-center justify-center font-bold transition-all duration-200 ease-out-expo',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-orange',
    'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
    variantStyles[variant],
    sizeStyles[size],
    fullWidth && 'w-full',
    className
  );

  const content = (
    <>
      {loading ? (
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : (
        icon
      )}
      <span>{children}</span>
      {iconRight}
    </>
  );

  if ('href' in rest && rest.href) {
    const { href, ...linkRest } = rest as ButtonAsLink;
    return (
      <Link href={href} className={classes} {...linkRest}>
        {content}
      </Link>
    );
  }

  return (
    <button className={classes} disabled={loading} {...(rest as ButtonAsButton)}>
      {content}
    </button>
  );
}
