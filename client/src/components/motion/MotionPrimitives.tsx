'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { usePathname } from 'next/navigation';
import {
  DURATION,
  EASE_OUT_EXPO,
  STAGGER,
  fadeUp,
  lineReveal,
  useIsTouchDevice,
  usePrefersReducedMotion,
  useSharedInView,
} from '@/lib/motion';

export function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const { ref, inView } = useSharedInView<HTMLDivElement>();
  const reduced = usePrefersReducedMotion();

  if (reduced) {
    return (
      <div
        ref={ref}
        style={{ opacity: inView ? 1 : 0, transition: 'opacity 150ms ease-out' }}
        className={className}
      >
        {children}
      </div>
    );
  }

  return (
    <m.div
      ref={ref}
      variants={fadeUp}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      transition={{ duration: DURATION.section, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function LineReveal({
  text,
  className = '',
  italicLastWord = false,
}: {
  text: string;
  className?: string;
  italicLastWord?: boolean;
}) {
  const reduced = usePrefersReducedMotion();
  const words = text.trim().split(/\s+/);

  if (reduced) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={`inline-flex flex-wrap gap-x-[0.26em] ${className}`}>
      {words.map((word, idx) => {
        const isLast = italicLastWord && idx === words.length - 1;
        return (
          <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom">
            <m.span
              variants={lineReveal}
              initial="hidden"
              animate="visible"
              transition={{
                duration: DURATION.hero,
                delay: idx * STAGGER.lines,
                ease: EASE_OUT_EXPO,
              }}
              className={`inline-block ${isLast ? 'italic text-[#1B3B2B]' : ''}`}
            >
              {word}
            </m.span>
          </span>
        );
      })}
    </span>
  );
}

export function ClipReveal({
  children,
  className = '',
  immediate = false,
}: {
  children: ReactNode;
  className?: string;
  immediate?: boolean;
}) {
  const { ref, inView } = useSharedInView<HTMLDivElement>();
  const reduced = usePrefersReducedMotion();
  const active = immediate || inView;

  if (reduced) {
    return (
      <div
        ref={ref}
        style={{ opacity: active ? 1 : 0, transition: 'opacity 150ms ease-out' }}
        className={className}
      >
        {children}
      </div>
    );
  }

  return (
    <m.div
      ref={ref}
      initial={{ opacity: 0, clipPath: 'inset(8% 0% 0% 0%)', scale: 1.06 }}
      animate={
        active
          ? { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', scale: 1 }
          : { opacity: 0, clipPath: 'inset(8% 0% 0% 0%)', scale: 1.06 }
      }
      transition={{ duration: DURATION.section, ease: EASE_OUT_EXPO }}
      style={{ willChange: active ? 'auto' : 'transform, opacity, clip-path' }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function CountUp({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  className = '',
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}) {
  const { ref, inView } = useSharedInView<HTMLSpanElement>();
  const reduced = usePrefersReducedMotion();
  const [display, setDisplay] = useState(value);
  const animatedRef = useRef(false);

  useEffect(() => {
    if (!inView || reduced || animatedRef.current || value === 0) {
      setDisplay(value);
      return;
    }
    animatedRef.current = true;
    const start = performance.now();
    const dur = 550;
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(value * eased);
      if (t < 1) rafId = requestAnimationFrame(tick);
      else setDisplay(value);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, reduced, value]);

  const formatted =
    decimals > 0
      ? display.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
      : Math.round(display).toLocaleString('en-US');

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export function ParallaxFrame({
  children,
  className = '',
  intensity = 28,
}: {
  children: ReactNode;
  className?: string;
  intensity?: number;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const isTouch = useIsTouchDevice();

  useEffect(() => {
    if (reduced || isTouch) return;
    const el = containerRef.current;
    if (!el) return;

    let rafId = 0;
    const update = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
      const offset = Math.max(-intensity, Math.min(intensity, progress * intensity));
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [intensity, isTouch, reduced]);

  return (
    <div ref={containerRef} className={className} style={{ willChange: reduced || isTouch ? 'auto' : 'transform' }}>
      {children}
    </div>
  );
}

export function MagneticButton({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const isTouch = useIsTouchDevice();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  if (reduced || isTouch) {
    return <div className={className}>{children}</div>;
  }

  return (
    <m.div
      ref={ref}
      onMouseMove={(e) => {
        const rect = ref.current?.getBoundingClientRect();
        if (!rect) return;
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
        setOffset({ x: dx, y: dy });
      }}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className={`inline-block ${className}`}
    >
      {children}
    </m.div>
  );
}

export function RouteTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reduced = usePrefersReducedMotion();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <m.div
        key={pathname}
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
        animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
        transition={{ duration: reduced ? DURATION.micro : DURATION.page, ease: EASE_OUT_EXPO }}
      >
        {children}
      </m.div>
    </AnimatePresence>
  );
}

export function BrandedIntro() {
  const [visible, setVisible] = useState(false);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced || typeof sessionStorage === 'undefined') return;
    if (sessionStorage.getItem('rosher_intro_seen')) return;
    setVisible(true);
    const t = setTimeout(() => {
      sessionStorage.setItem('rosher_intro_seen', '1');
      setVisible(false);
    }, 850);
    return () => clearTimeout(t);
  }, [reduced]);

  return (
    <AnimatePresence>
      {visible && (
        <m.div
          initial={{ y: '0%' }}
          animate={{ y: '0%' }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
          className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-[#161A18] text-[#F5F4F0]"
        >
          <m.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="text-center space-y-2"
          >
            <p className="kicker text-[#C84B31]">Archive 04</p>
            <p className="font-display text-6xl sm:text-8xl tracking-[-0.03em]">ROSHER</p>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}

export interface FlyPayload {
  x: number;
  y: number;
}

export interface CardExpandPayload {
  rect: { top: number; left: number; width: number; height: number };
  imageUrl: string;
  title: string;
  kicker: string;
  href: string;
}

export function dispatchCardExpand(payload: CardExpandPayload) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<CardExpandPayload>('rosher:expand-card', { detail: payload }));
}

export function CardExpandOverlay() {
  const pathname = usePathname();
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState<CardExpandPayload | null>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<CardExpandPayload>).detail;
      if (reduced) return;
      setActive(detail);
      setExpanded(false);
      requestAnimationFrame(() => setExpanded(true));
    };
    window.addEventListener('rosher:expand-card', handler);
    return () => window.removeEventListener('rosher:expand-card', handler);
  }, [reduced]);

  useEffect(() => {
    if (!active) return;
    if (pathname === active.href) {
      const t = setTimeout(() => setActive(null), 260);
      return () => clearTimeout(t);
    }
    const fallback = setTimeout(() => setActive(null), 1200);
    return () => clearTimeout(fallback);
  }, [pathname, active]);

  return (
    <AnimatePresence>
      {active && (
        <m.div
          key={active.href}
          initial={{
            top: active.rect.top,
            left: active.rect.left,
            width: active.rect.width,
            height: active.rect.height,
            opacity: 1,
          }}
          animate={
            expanded
              ? { top: 0, left: 0, width: '100vw', height: '100vh', opacity: 1 }
              : {
                  top: active.rect.top,
                  left: active.rect.left,
                  width: active.rect.width,
                  height: active.rect.height,
                  opacity: 1,
                }
          }
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
          className="pointer-events-none fixed z-[110] overflow-hidden bg-[#161A18]"
        >
          <img
            src={active.imageUrl}
            alt={active.title}
            className="h-full w-full object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#161A18]/90 via-[#161A18]/30 to-transparent" />
          <m.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08, ease: EASE_OUT_EXPO }}
            className="absolute bottom-12 left-8 sm:left-16 text-[#F5F4F0] space-y-2"
          >
            <p className="kicker text-[#C84B31]">{active.kicker}</p>
            <p className="font-display text-5xl sm:text-7xl">{active.title}</p>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}

export function dispatchFlyToBag(x: number, y: number) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<FlyPayload>('rosher:fly-to-bag', { detail: { x, y } }));
}

export function FlyToBagOverlay() {
  const [fly, setFly] = useState<{ id: number; fromX: number; fromY: number; toX: number; toY: number } | null>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<FlyPayload>).detail;
      const target = document.querySelector('[data-cart-target]');
      const rect = target?.getBoundingClientRect();
      if (!rect) return;
      setFly({
        id: Date.now(),
        fromX: detail.x,
        fromY: detail.y,
        toX: rect.left + rect.width / 2,
        toY: rect.top + rect.height / 2,
      });
    };
    window.addEventListener('rosher:fly-to-bag', handler);
    return () => window.removeEventListener('rosher:fly-to-bag', handler);
  }, [reduced]);

  return (
    <AnimatePresence>
      {fly && (
        <m.div
          key={fly.id}
          initial={{ x: fly.fromX, y: fly.fromY, scale: 1, opacity: 1 }}
          animate={{ x: fly.toX, y: fly.toY, scale: 0.4, opacity: 0.2 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
          onAnimationComplete={() => setFly(null)}
          className="pointer-events-none fixed left-0 top-0 z-[999] h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C84B31]"
        />
      )}
    </AnimatePresence>
  );
}
