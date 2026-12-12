'use client';

import { forwardRef, useState, type InputHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { clsx } from 'clsx';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, type = 'text', id, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';
    const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;
    const inputId = id || props.name;

    return (
      <div className="w-full space-y-2">
        {label && (
          <label htmlFor={inputId} className="block text-[13px] font-semibold uppercase tracking-[0.08em] text-[#52525B]">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            type={inputType}
            className={clsx(
              'w-full min-h-[52px] px-4 bg-white border text-base text-[#141416] placeholder:text-[#71717A] transition-colors focus:outline-none',
              error
                ? 'border-[#9F1239] focus:border-[#9F1239]'
                : 'border-[#E7E5DF] focus:border-[#141416]',
              isPassword && 'pr-12',
              className,
            )}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-[#71717A] hover:text-[#141416]"
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          )}
        </div>
        {error && <p className="text-sm text-[#9F1239]">{error}</p>}
        {!error && hint && <p className="text-sm text-[#71717A]">{hint}</p>}
      </div>
    );
  },
);

Input.displayName = 'Input';
