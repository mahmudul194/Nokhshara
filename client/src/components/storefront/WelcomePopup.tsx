'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { AnimatePresence, m } from 'framer-motion';
import { Check, Copy, Loader2, X } from 'lucide-react';
import { SafeImage } from '@/components/ui/SafeImage';
import { apiFetch } from '@/lib/api';
import { DURATION, EASE_OUT_EXPO } from '@/lib/motion';

const DISMISSED_SESSION_KEY = 'nokshara-welcome-popup-dismissed';
const CLAIMED_STORAGE_KEY = 'nokshara-welcome-popup-claimed';
const AFTER_INTRO_DELAY_MS = 500;
const NO_INTRO_DELAY_MS = 900;
const INTRO_FALLBACK_TIMEOUT_MS = 3000;

interface WelcomePopupConfig {
  enabled: boolean;
  kicker: string;
  headline: string;
  subtitle: string;
  couponCode: string;
  minSpendNote: string;
  imageUrl: string;
}

const DEFAULT_CONFIG: WelcomePopupConfig = {
  enabled: true,
  kicker: 'Welcome to Nokshara',
  headline: 'Enjoy 10% Off Your First Order',
  subtitle: 'Get early access to new atelier releases, limited runs, and seasonal edits.',
  couponCode: 'WELCOME10',
  minSpendNote: 'Apply this code in your bag or at checkout on orders over BDT 1,500.',
  imageUrl: '/images/banners/welcome-popup.webp',
};

export function WelcomePopup() {
  const [open, setOpen] = useState(false);
  const [config, setConfig] = useState<WelcomePopupConfig>(DEFAULT_CONFIG);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [minSpendNote, setMinSpendNote] = useState(DEFAULT_CONFIG.minSpendNote);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(CLAIMED_STORAGE_KEY) === '1') return;
      if (window.sessionStorage.getItem(DISMISSED_SESSION_KEY) === '1') return;
    } catch {
      return;
    }

    let cancelled = false;
    let disabledRemotely = false;
    let showTimer: number | undefined;
    let fallbackTimer: number | undefined;

    const scheduleOpen = (delayMs: number) => {
      if (cancelled || disabledRemotely || showTimer) return;
      showTimer = window.setTimeout(() => {
        if (!cancelled && !disabledRemotely) setOpen(true);
      }, delayMs);
    };

    const introPending =
      document.documentElement.getAttribute('data-nokshara-intro') === 'pending' &&
      !(window as unknown as { __noksharaIntroDone?: boolean }).__noksharaIntroDone;

    const onIntroDone = () => {
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
      scheduleOpen(AFTER_INTRO_DELAY_MS);
    };

    if (introPending) {
      // Wait for the NOKSHARA startup curtain transition to finish before showing popup
      window.addEventListener('nokshara:intro-done', onIntroDone, { once: true });
      fallbackTimer = window.setTimeout(() => scheduleOpen(0), INTRO_FALLBACK_TIMEOUT_MS);
    } else {
      scheduleOpen(NO_INTRO_DELAY_MS);
    }

    // Sync live admin popup config in parallel; hide if admin turned it off
    apiFetch<Partial<WelcomePopupConfig>>('/campaigns/welcome-popup')
      .then((remote) => {
        if (cancelled) return;
        const merged = { ...DEFAULT_CONFIG, ...(remote || {}) };
        setConfig(merged);
        setMinSpendNote(merged.minSpendNote);
        if (!merged.enabled) {
          disabledRemotely = true;
          if (showTimer) window.clearTimeout(showTimer);
          if (fallbackTimer) window.clearTimeout(fallbackTimer);
          setOpen(false);
        }
      })
      .catch(() => {
        // Keep default config and let popup stay visible
      });

    return () => {
      cancelled = true;
      window.removeEventListener('nokshara:intro-done', onIntroDone);
      if (showTimer) window.clearTimeout(showTimer);
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
    };
  }, []);

  const dismiss = () => {
    setOpen(false);
    try {
      window.sessionStorage.setItem(DISMISSED_SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!agreed) {
      setError('Please accept the privacy policy to claim your code.');
      return;
    }
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Please enter your email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{
        subscribed: boolean;
        welcomeCoupon?: string;
        minSpendNote?: string;
      }>('/newsletter/subscribe', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim() || undefined,
          email: cleanEmail,
        }),
      });
      setCouponCode(res?.welcomeCoupon || config.couponCode || 'WELCOME10');
      if (res?.minSpendNote) setMinSpendNote(res.minSpendNote);
      try {
        window.localStorage.setItem(CLAIMED_STORAGE_KEY, '1');
      } catch {
        // ignore storage errors
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to subscribe right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!couponCode) return;
    try {
      await navigator.clipboard.writeText(couponCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const headlineText = config.headline.trim();
  const splitMatch = headlineText.match(/^(Enjoy\s+10%\s+Off)\s+(Your\s+First\s+Order)$/i);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcome-popup-title"
        >
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.ui }}
            onClick={dismiss}
            className="fixed inset-0 bg-[#141715]/60 backdrop-blur-[2px]"
          />

          <m.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
            className="relative z-10 w-full max-w-[840px] overflow-hidden rounded-2xl border border-[#D2CFC5] bg-[#FFFFFF] shadow-2xl grid grid-cols-1 md:grid-cols-12"
          >
            <button
              type="button"
              onClick={dismiss}
              aria-label="Close welcome offer"
              className="absolute right-3.5 top-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFFFF]/95 text-[#111111] shadow-sm ring-1 ring-[#111111]/10 transition-transform duration-150 hover:scale-105 hover:bg-[#F5F4F0] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="md:col-span-6 p-7 sm:p-10 flex flex-col justify-center bg-[#FFFFFF]">
              <AnimatePresence mode="wait">
                {!couponCode ? (
                  <m.div
                    key="form"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-5"
                  >
                    <div className="space-y-2.5 text-center">
                      <p className="kicker text-[#C84B31]">{config.kicker}</p>
                      <h2
                        id="welcome-popup-title"
                        className="font-display text-[clamp(2.1rem,3.6vw,2.75rem)] leading-[1.02] tracking-[-0.02em] text-[#111111]"
                      >
                        {splitMatch ? (
                          <>
                            {splitMatch[1]}
                            <br />
                            {splitMatch[2]}
                          </>
                        ) : (
                          headlineText
                        )}
                      </h2>
                      <p className="text-[15px] leading-relaxed text-[#5C5B57] max-w-[320px] mx-auto">
                        {config.subtitle}
                      </p>
                    </div>

                    {error && (
                      <div className="rounded-lg border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2.5 text-[13px] text-[#9F1239] text-center">
                        {error}
                      </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-3">
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        autoComplete="name"
                        className="h-12 w-full rounded-lg border border-[#D2CFC5] bg-[#FAFAF8] px-4 text-[15px] text-[#111111] placeholder:text-[#8E8E88] focus:border-[#1B3B2B] focus:bg-[#FFFFFF] focus:outline-none transition-colors"
                      />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                        autoComplete="email"
                        className="h-12 w-full rounded-lg border border-[#D2CFC5] bg-[#FAFAF8] px-4 text-[15px] text-[#111111] placeholder:text-[#8E8E88] focus:border-[#1B3B2B] focus:bg-[#FFFFFF] focus:outline-none transition-colors"
                      />

                      <label className="flex items-start gap-2.5 pt-1 text-[13px] leading-snug text-[#4A4A48] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={agreed}
                          onChange={(e) => setAgreed(e.target.checked)}
                          className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#1B3B2B] cursor-pointer"
                        />
                        <span>
                          I agree to receive occasional updates and accept the{' '}
                          <Link
                            href="/policies/privacy"
                            onClick={dismiss}
                            className="underline underline-offset-2 text-[#111111] hover:text-[#1B3B2B]"
                          >
                            Privacy Policy
                          </Link>
                          .
                        </span>
                      </label>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="mt-1 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#1B3B2B] px-6 text-[15px] font-semibold text-[#F5F4F0] transition-colors hover:bg-[#132B1F] disabled:opacity-60 cursor-pointer"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Claiming...</span>
                          </>
                        ) : (
                          <span>Claim 10% Off</span>
                        )}
                      </button>
                    </form>

                    <button
                      type="button"
                      onClick={dismiss}
                      className="block w-full text-center text-[13px] text-[#6E6D68] hover:text-[#111111] transition-colors cursor-pointer"
                    >
                      No thanks, continue browsing
                    </button>
                  </m.div>
                ) : (
                  <m.div
                    key="success"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-5 text-center py-4"
                  >
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#ECFDF3] border border-[#BBF7D0] text-[#166534]">
                      <Check className="h-5 w-5" />
                    </div>
                    <div className="space-y-2">
                      <p className="kicker text-[#1B3B2B]">You are in</p>
                      <h2
                        id="welcome-popup-title"
                        className="font-display text-[2.25rem] leading-[1.05] text-[#111111]"
                      >
                        Your Code Is Ready
                      </h2>
                      <p className="text-[14px] text-[#5C5B57] max-w-[300px] mx-auto">
                        {minSpendNote}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-[#1B3B2B]/50 bg-[#F5F4F0] px-4 py-3">
                      <span className="font-semibold tracking-[0.14em] text-[18px] text-[#111111] tabular-nums">
                        {couponCode}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#D2CFC5] bg-[#FFFFFF] px-3 text-[13px] font-medium text-[#111111] hover:border-[#1B3B2B] cursor-pointer"
                      >
                        {copied ? <Check className="h-3.5 w-3.5 text-[#166534]" /> : <Copy className="h-3.5 w-3.5" />}
                        <span>{copied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={dismiss}
                      className="flex h-12 w-full items-center justify-center rounded-lg bg-[#1B3B2B] px-6 text-[15px] font-semibold text-[#F5F4F0] hover:bg-[#132B1F] transition-colors cursor-pointer"
                    >
                      Start Shopping
                    </button>
                  </m.div>
                )}
              </AnimatePresence>
            </div>

            <div className="hidden md:block md:col-span-6 relative min-h-[480px] bg-[#9E462C] overflow-hidden">
              <SafeImage
                src={config.imageUrl || DEFAULT_CONFIG.imageUrl}
                alt="Nokshara seasonal editorial portrait"
                fill
                sizes="420px"
                className="object-cover object-top"
              />
            </div>
          </m.div>
        </div>
      )}
    </AnimatePresence>
  );
}
