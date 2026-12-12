'use client';

import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';
import { clsx } from 'clsx';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, disabled, children, ...props }, ref) => {
    const base =
      'inline-flex items-center justify-center gap-2 font-medium transition-colors duration-150 active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none cursor-pointer';
    const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
      primary: 'bg-[#141416] text-white hover:bg-[#27272A]',
      secondary: 'bg-[#F4F3EF] text-[#141416] hover:bg-[#E7E5DF]',
      outline: 'border border-[#E7E5DF] bg-white text-[#141416] hover:border-[#141416]',
      ghost: 'bg-transparent text-[#141416] hover:bg-[#F4F3EF]',
      danger: 'bg-[#9F1239] text-white hover:bg-[#881337]',
    };
    const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
      sm: 'min-h-[44px] px-4 text-[15px]',
      md: 'min-h-[48px] px-6 text-base',
      lg: 'min-h-[54px] px-8 text-base tracking-wide',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={clsx(base, variants[variant], sizes[size], className)}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
