'use client';

import { forwardRef, type InputHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', label, error, hint, id, ...props }, ref) => {
    const inputId = id || props.name;
    return (
      <div className="w-full space-y-2">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-[13px] font-semibold uppercase tracking-[0.12em] text-[#4A4A48]"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`w-full min-h-[52px] bg-[#FFFFFF] px-4 text-[16px] text-[#111111] placeholder:text-[#686865] border transition-colors focus:outline-none ${
            error ? 'border-[#B71C1C]' : 'border-[#D2CFC5] focus:border-[#1B3B2B]'
          } ${className}`}
          {...props}
        />
        {error && <p className="text-[14px] text-[#B71C1C]">{error}</p>}
        {!error && hint && <p className="text-[14px] text-[#4A4A48]">{hint}</p>}
      </div>
    );
  },
);
Input.displayName = 'Input';
