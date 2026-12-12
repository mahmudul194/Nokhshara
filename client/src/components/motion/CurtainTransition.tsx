'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import Link, { type LinkProps } from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, m } from 'framer-motion';
import { usePrefersReducedMotion } from '@/lib/motion';
import { ADMIN_BASE } from '@/lib/admin-path';

const CURTAIN_EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];
const EVENT_NAME = 'nokshara:curtain-nav';

let curtainLocked = false;
let lastKnownLabel = '';

interface CurtainRequest {
  href: string;
  label: string;
  direction: 'forward' | 'back';
}

export function triggerCurtainNavigation(req: CurtainRequest) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<CurtainRequest>(EVENT_NAME, { detail: req }));
}

export function CurtainOverlay() {
  const pathname = usePathname();
  const reduced = usePrefersReducedMotion();
  const [phase, setPhase] = useState<'idle' | 'covering' | 'exiting'>('idle');
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');
  const [label, setLabel] = useState('');
  const [targetPath, setTargetPath] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const prevPathRef = useRef(pathname);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const failTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const coveredAtRef = useRef(0);

  const unlock = useCallback(() => {
    curtainLocked = false;
    setPhase('idle');
    setTargetPath(null);
    if (failTimerRef.current) clearTimeout(failTimerRef.current);
  }, []);

  useEffect(() => {
    const onReq = (e: Event) => {
      const detail = (e as CustomEvent<CurtainRequest>).detail;
      if (curtainLocked) return;
      curtainLocked = true;
      lastKnownLabel = detail.label;
      setDirection(detail.direction);
      setLabel(detail.label);
      setTargetPath(detail.href.split('?')[0]);
      setPhase('covering');
      coveredAtRef.current = performance.now();

      if (failTimerRef.current) clearTimeout(failTimerRef.current);
      failTimerRef.current = setTimeout(() => {
        setPhase('exiting');
        setErrorMsg('Route took too long to load.');
        setTimeout(() => setErrorMsg(null), 3500);
        setTimeout(unlock, reduced ? 150 : 450);
      }, 4000);
    };

    const onPopState = () => {
      if (curtainLocked) return;
      const p = window.location.pathname;
      if (p.startsWith(ADMIN_BASE) || p.startsWith('/admin') || p.startsWith('/vendor/') || p.startsWith('/account')) return;
      curtainLocked = true;
      setDirection('back');
      setLabel(lastKnownLabel || 'Nokshara');
      setTargetPath(p);
      setPhase('covering');
      coveredAtRef.current = performance.now();
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setPhase('exiting');
        setTimeout(unlock, reduced ? 150 : 450);
      }, reduced ? 80 : 340);
    };

    window.addEventListener(EVENT_NAME, onReq);
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener(EVENT_NAME, onReq);
      window.removeEventListener('popstate', onPopState);
    };
  }, [reduced, unlock]);

  useEffect(() => {
    const prev = prevPathRef.current;
    prevPathRef.current = pathname;
    if (prev === pathname) return;

    if (phase === 'covering' && (!targetPath || pathname === targetPath)) {
      if (failTimerRef.current) clearTimeout(failTimerRef.current);
      const elapsed = performance.now() - coveredAtRef.current;
      const minCover = reduced ? 60 : 350;
      const waitMs = Math.max(0, minCover - elapsed);

      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setPhase('exiting');
        setTimeout(unlock, reduced ? 150 : 450);
      }, waitMs);
    }
  }, [pathname, phase, reduced, targetPath, unlock]);

  if (phase === 'idle' && !errorMsg) return null;

  const enterY = direction === 'forward' ? '100%' : '-100%';
  const exitY = direction === 'forward' ? '-100%' : '100%';

  return (
    <>
      <AnimatePresence>
        {phase !== 'idle' && (
          <m.div
            key="nokshara-curtain"
            aria-hidden="true"
            initial={reduced ? { opacity: 0 } : { y: enterY }}
            animate={
              reduced
                ? { opacity: phase === 'covering' ? 1 : 0 }
                : { y: phase === 'covering' ? '0%' : exitY }
            }
            transition={{
              duration: reduced ? 0.15 : phase === 'covering' ? 0.35 : 0.45,
              ease: CURTAIN_EASE,
            }}
            style={{ willChange: 'transform, opacity' }}
            className="pointer-events-none fixed inset-0 z-[120] flex items-center justify-center bg-[#161A18] text-[#F5F4F0]"
          >
            {label && (
              <div className="overflow-hidden px-6 text-center">
                <m.p
                  key={label}
                  initial={reduced ? { opacity: 0 } : { y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: reduced ? 0.15 : 0.32, delay: 0.08, ease: CURTAIN_EASE }}
                  className="font-display text-5xl sm:text-7xl tracking-[-0.03em] text-[#F5F4F0]"
                >
                  {label}
                </m.p>
              </div>
            )}
          </m.div>
        )}
      </AnimatePresence>

      {errorMsg && (
        <div className="fixed bottom-6 right-6 z-[130] border border-[#B71C1C] bg-[#FBEAE8] px-5 py-3 text-[15px] text-[#B71C1C]">
          {errorMsg}
        </div>
      )}
    </>
  );
}

export function CurtainLink({
  href,
  label,
  children,
  className = '',
  ...props
}: LinkProps & {
  href: string;
  label?: string;
  children: ReactNode;
  className?: string;
  'data-cursor'?: string;
}) {
  const router = useRouter();
  const ref = useRef<HTMLAnchorElement | null>(null);
  const prefetchedRef = useRef(false);

  const doPrefetch = useCallback(() => {
    if (prefetchedRef.current) return;
    prefetchedRef.current = true;
    router.prefetch(href);
  }, [href, router]);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (!isTouch) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          doPrefetch();
          obs.disconnect();
        }
      },
      { rootMargin: '120px' },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [doPrefetch]);

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (curtainLocked) {
      e.preventDefault();
      return;
    }
    triggerCurtainNavigation({
      href,
      label: label || ref.current?.textContent?.trim().slice(0, 42) || 'Nokshara',
      direction: 'forward',
    });
  };

  return (
    <Link
      ref={ref}
      href={href}
      onMouseEnter={doPrefetch}
      onClick={handleClick}
      className={className}
      {...props}
    >
      {children}
    </Link>
  );
}
