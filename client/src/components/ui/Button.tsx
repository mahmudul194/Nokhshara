'use client';

import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'accent';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-[#1B3B2B] text-[#F5F4F0] hover:bg-[#132B1F] border border-[#1B3B2B]',
  secondary: 'bg-[#EAE8E1] text-[#111111] hover:bg-[#DFDDD4] border border-[#D2CFC5]',
  outline: 'bg-transparent text-[#111111] border border-[#111111] hover:bg-[#111111] hover:text-[#F5F4F0]',
  ghost: 'bg-transparent text-[#111111] hover:bg-[#EAE8E1] border border-transparent',
  danger: 'bg-[#B71C1C] text-white hover:bg-[#8E1515] border border-[#B71C1C]',
  accent: 'bg-[#C84B31] text-white hover:bg-[#A63A23] border border-[#C84B31]',
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'min-h-[44px] px-4 text-[14px]',
  md: 'min-h-[48px] px-6 text-[15px]',
  lg: 'min-h-[54px] px-8 text-[16px]',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'primary', size = 'md', loading, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`inline-flex items-center justify-center gap-2 font-sans font-medium tracking-[0.02em] transition-transform duration-150 active:scale-[0.985] disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  },
);
Button.displayName = 'Button';
