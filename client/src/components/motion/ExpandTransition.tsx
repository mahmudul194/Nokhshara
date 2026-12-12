'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import Link, { type LinkProps } from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, m } from 'framer-motion';
import { EASE_OUT_EXPO, useIsTouchDevice, usePrefersReducedMotion } from '@/lib/motion';

interface RectBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface ExpandSessionEntry {
  fromHref: string;
  toHref: string;
  scrollY: number;
  imageSrc: string;
  title?: string;
}

interface ActiveExpand {
  mode: 'expand' | 'reverse';
  href: string;
  imageSrc: string;
  title?: string;
  fromRect: RectBox;
  toRect: RectBox;
  settled: boolean;
}

interface ExpandContextValue {
  isTransitioning: boolean;
  activeHref: string | null;
  startExpand: (opts: {
    href: string;
    imageSrc: string;
    title?: string;
    sourceEl: HTMLElement | null;
  }) => void;
  registerTarget: (href: string, el: HTMLElement | null) => void;
}

const ExpandContext = createContext<ExpandContextValue | null>(null);

const STORAGE_KEY = 'rosher_expand_history';

function readHistory(): ExpandSessionEntry[] {
  if (typeof sessionStorage === 'undefined') return [];
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function writeHistory(entries: ExpandSessionEntry[]) {
  if (typeof sessionStorage === 'undefined') return;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(-10)));
  } catch {}
}

function defaultHeroRect(): RectBox {
  if (typeof window === 'undefined') return { left: 0, top: 80, width: 1200, height: 520 };
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  return {
    left: vw >= 1024 ? 56 : 24,
    top: 128,
    width: Math.max(280, vw - (vw >= 1024 ? 112 : 48)),
    height: Math.min(540, Math.round(vh * 0.56)),
  };
}

export function ExpandTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduced = usePrefersReducedMotion();
  const isTouch = useIsTouchDevice();

  const [active, setActive] = useState<ActiveExpand | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);
  const targetMapRef = useRef<Map<string, HTMLElement>>(new Map());
  const lastTargetRectRef = useRef<RectBox | null>(null);
  const prevPathRef = useRef(pathname);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearOverlay = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setActive(null);
  }, []);

  const startExpand = useCallback(
    ({
      href,
      imageSrc,
      title,
      sourceEl,
    }: {
      href: string;
      imageSrc: string;
      title?: string;
      sourceEl: HTMLElement | null;
    }) => {
      if (active?.mode === 'expand') return;
      if (timeoutRef.current) clearTimeout(timeoutRef.current);

      if (reduced || !sourceEl) {
        router.push(href);
        return;
      }

      const rect = sourceEl.getBoundingClientRect();
      const fromRect: RectBox = {
        left: rect.left,
        top: rect.top,
        width: Math.max(40, rect.width),
        height: Math.max(40, rect.height),
      };

      const history = readHistory();
      history.push({
        fromHref: pathname,
        toHref: href,
        scrollY: window.scrollY,
        imageSrc,
        title,
      });
      writeHistory(history);

      const initialTo = defaultHeroRect();
      setActive({
        mode: 'expand',
        href,
        imageSrc,
        title,
        fromRect,
        toRect: initialTo,
        settled: false,
      });

      // Let native Next.js <Link> perform the route transition in parallel
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        setActive(null);
        setErrorToast('Navigation took too long. Please try again.');
        setTimeout(() => setErrorToast(null), 3500);
      }, 3600);
    },
    [active, pathname, reduced],
  );

  const registerTarget = useCallback(
    (href: string, el: HTMLElement | null) => {
      if (el) {
        targetMapRef.current.set(href, el);
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          const measured: RectBox = {
            left: r.left,
            top: r.top,
            width: r.width,
            height: r.height,
          };
          lastTargetRectRef.current = measured;
          setActive((curr) => {
            if (!curr || curr.mode !== 'expand' || curr.href !== href || curr.settled) return curr;
            return { ...curr, toRect: measured, settled: true };
          });
        }
      } else {
        targetMapRef.current.delete(href);
      }
    },
    [],
  );

  // Settle overlay once destination pathname matches (even if destination has no ExpandTarget)
  useEffect(() => {
    if (!active || active.mode !== 'expand') return;
    if (pathname === active.href.split('?')[0]) {
      const targetEl = targetMapRef.current.get(active.href) || targetMapRef.current.get(pathname);
      if (targetEl) {
        const r = targetEl.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          lastTargetRectRef.current = { left: r.left, top: r.top, width: r.width, height: r.height };
        }
      }

      const h1 = document.querySelector('main h1') as HTMLElement | null;
      if (h1) {
        h1.setAttribute('tabindex', '-1');
        h1.focus({ preventScroll: true });
      }

      const dur = isTouch ? 420 : 520;
      const t = setTimeout(() => {
        clearOverlay();
      }, dur);
      return () => clearTimeout(t);
    }
  }, [active, clearOverlay, isTouch, pathname]);

  // Reverse shrink transition on browser Back / route return
  useEffect(() => {
    const prevPath = prevPathRef.current;
    prevPathRef.current = pathname;
    if (prevPath === pathname || reduced || active) return;

    const history = readHistory();
    const matchIdx = history.findIndex(
      (h) => h.fromHref === pathname && h.toHref.split('?')[0] === prevPath,
    );
    if (matchIdx === -1) return;

    const entry = history[matchIdx];
    history.splice(matchIdx, 1);
    writeHistory(history);

    window.scrollTo(0, entry.scrollY);

    requestAnimationFrame(() => {
      const sourceEl = document.querySelector(
        `[data-expand-source="${entry.toHref}"]`,
      ) as HTMLElement | null;
      if (!sourceEl) return;

      const sRect = sourceEl.getBoundingClientRect();
      if (sRect.bottom < 0 || sRect.top > window.innerHeight) {
        sourceEl.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior });
      }
      const finalCardRect = sourceEl.getBoundingClientRect();
      const heroRect = lastTargetRectRef.current || defaultHeroRect();

      setActive({
        mode: 'reverse',
        href: entry.toHref,
        imageSrc: entry.imageSrc,
        title: entry.title,
        fromRect: heroRect,
        toRect: {
          left: finalCardRect.left,
          top: finalCardRect.top,
          width: Math.max(40, finalCardRect.width),
          height: Math.max(40, finalCardRect.height),
        },
        settled: true,
      });

      const dur = isTouch ? 400 : 480;
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        clearOverlay();
      }, dur);
    });
  }, [active, clearOverlay, isTouch, pathname, reduced]);

  const durationSec = isTouch ? 0.42 : 0.52;

  const contextValue = useMemo<ExpandContextValue>(
    () => ({
      isTransitioning: Boolean(active),
      activeHref: active?.href || null,
      startExpand,
      registerTarget,
    }),
    [active, registerTarget, startExpand],
  );

  return (
    <ExpandContext.Provider value={contextValue}>
      {children}

      <AnimatePresence>
        {active && (
          <m.div
            key={`${active.mode}-${active.href}`}
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[120]"
          >
            {/* Subtle page fade backdrop */}
            <m.div
              initial={{ opacity: active.mode === 'expand' ? 0 : 0.92 }}
              animate={{ opacity: active.mode === 'expand' ? 0.94 : 0 }}
              transition={{ duration: active.mode === 'expand' ? 0.2 : durationSec }}
              className="absolute inset-0 bg-[#F5F4F0]"
            />

            {/* Pure transform + clip-path expanding image box */}
            <m.div
              initial={{
                x: active.fromRect.left - active.toRect.left,
                y: active.fromRect.top - active.toRect.top,
                scaleX: active.fromRect.width / active.toRect.width,
                scaleY: active.fromRect.height / active.toRect.height,
                clipPath: 'inset(0% 0% 0% 0%)',
              }}
              animate={{
                x: 0,
                y: 0,
                scaleX: 1,
                scaleY: 1,
                clipPath: 'inset(0% 0% 0% 0%)',
              }}
              transition={{ duration: durationSec, ease: EASE_OUT_EXPO }}
              style={{
                left: active.toRect.left,
                top: active.toRect.top,
                width: active.toRect.width,
                height: active.toRect.height,
                transformOrigin: 'top left',
                willChange: 'transform, clip-path',
              }}
              className="fixed overflow-hidden bg-[#EAE8E1]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={active.imageSrc}
                alt=""
                className="h-full w-full object-cover"
              />
              {active.title && active.mode === 'expand' && (
                <m.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.15, ease: EASE_OUT_EXPO }}
                  className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#161A18]/80 to-transparent p-6 sm:p-10"
                >
                  <p className="font-display text-4xl sm:text-6xl text-[#F5F4F0]">{active.title}</p>
                </m.div>
              )}
            </m.div>
          </m.div>
        )}
      </AnimatePresence>

      {errorToast && (
        <div className="fixed bottom-6 right-6 z-[130] border border-[#B71C1C] bg-[#FBEAE8] px-5 py-3 text-[15px] text-[#B71C1C]">
          {errorToast}
        </div>
      )}
    </ExpandContext.Provider>
  );
}

export function useExpandTransition() {
  return useContext(ExpandContext);
}

export function ExpandLink({
  href,
  imageSrc,
  title,
  children,
  className = '',
  ...props
}: LinkProps & {
  href: string;
  imageSrc: string;
  title?: string;
  children: ReactNode;
  className?: string;
  'data-cursor'?: string;
}) {
  const router = useRouter();
  const ctx = useExpandTransition();
  const linkRef = useRef<HTMLAnchorElement | null>(null);
  const preloadedRef = useRef(false);

  const preload = useCallback(() => {
    if (preloadedRef.current) return;
    preloadedRef.current = true;
    router.prefetch(href);
    if (typeof window !== 'undefined' && imageSrc) {
      const img = new window.Image();
      img.src = imageSrc;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
    }
  }, [href, imageSrc, router]);

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!ctx) return;
    if (ctx.activeHref === href) {
      e.preventDefault();
      return;
    }
    const sourceEl =
      (linkRef.current?.querySelector('[data-expand-image]') as HTMLElement | null) ||
      linkRef.current;
    ctx.startExpand({
      href,
      imageSrc,
      title,
      sourceEl,
    });
  };

  const isActive = ctx?.activeHref === href;

  return (
    <Link
      ref={linkRef}
      href={href}
      data-expand-source={href}
      onMouseEnter={preload}
      onTouchStart={preload}
      onClick={handleClick}
      className={`${className} ${isActive ? 'opacity-0' : ''}`}
      {...props}
    >
      {children}
    </Link>
  );
}

export function ExpandTarget({
  href,
  children,
  className = '',
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const ctx = useExpandTransition();
  const registerTarget = ctx?.registerTarget;
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!registerTarget || !ref.current) return;
    registerTarget(href, ref.current);
    return () => registerTarget(href, null);
  }, [registerTarget, href]);

  return (
    <div ref={ref} data-expand-target={href} className={className}>
      {children}
    </div>
  );
}
