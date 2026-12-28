'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { usePathname } from 'next/navigation';
import {
  DURATION,
  EASE_IN_OUT,
  EASE_OUT_EXPO,
  STAGGER,
  clipSide,
  clipUp,
  drawLine,
  fadeRise,
  lineReveal,
  rotateIn,
  scaleSettle,
  slideFromLeft,
  slideFromRight,
  useIsTouchDevice,
  usePrefersReducedMotion,
  useSharedInView,
} from '@/lib/motion';

function ReducedWrapper({
  inView,
  elRef,
  className,
  children,
}: {
  inView: boolean;
  elRef: React.RefObject<HTMLDivElement | null>;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      ref={elRef}
      style={{ opacity: inView ? 1 : 0, transition: 'opacity 150ms ease-out' }}
      className={className}
    >
      {children}
    </div>
  );
}

export function FadeRise({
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
  if (reduced) return <ReducedWrapper elRef={ref} inView={inView} className={className}>{children}</ReducedWrapper>;

  return (
    <m.div
      ref={ref}
      variants={fadeRise}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      transition={{ duration: DURATION.section, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export const Reveal = FadeRise;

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
  if (reduced) return <span className={className}>{text}</span>;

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

export function ClipUp({
  children,
  className = '',
  immediate = false,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  immediate?: boolean;
  delay?: number;
}) {
  const { ref, inView } = useSharedInView<HTMLDivElement>();
  const reduced = usePrefersReducedMotion();
  const active = immediate || inView;
  if (reduced) return <ReducedWrapper elRef={ref} inView={active} className={className}>{children}</ReducedWrapper>;

  return (
    <div ref={ref} className={className}>
      <m.div
        variants={clipUp}
        initial="hidden"
        animate={active ? 'visible' : 'hidden'}
        transition={{ duration: DURATION.section, delay, ease: EASE_OUT_EXPO }}
        style={{ willChange: active ? 'auto' : 'clip-path, opacity' }}
        className="h-full w-full"
      >
        {children}
      </m.div>
    </div>
  );
}

export const ClipReveal = ClipUp;

export function ClipSide({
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
  if (reduced) return <ReducedWrapper elRef={ref} inView={inView} className={className}>{children}</ReducedWrapper>;

  return (
    <div ref={ref} className={className}>
      <m.div
        variants={clipSide}
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        transition={{ duration: DURATION.section, delay, ease: EASE_OUT_EXPO }}
        style={{ willChange: inView ? 'auto' : 'clip-path, opacity' }}
        className="h-full w-full"
      >
        {children}
      </m.div>
    </div>
  );
}

export function ScaleSettle({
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
  if (reduced) return <ReducedWrapper elRef={ref} inView={inView} className={className}>{children}</ReducedWrapper>;

  return (
    <m.div
      ref={ref}
      variants={scaleSettle}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      transition={{ duration: DURATION.section, delay, ease: EASE_OUT_EXPO }}
      style={{ willChange: inView ? 'auto' : 'transform, opacity' }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function SlideFromLeft({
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
  if (reduced) return <ReducedWrapper elRef={ref} inView={inView} className={className}>{children}</ReducedWrapper>;

  return (
    <m.div
      ref={ref}
      variants={slideFromLeft}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      transition={{ duration: DURATION.section, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function SlideFromRight({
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
  if (reduced) return <ReducedWrapper elRef={ref} inView={inView} className={className}>{children}</ReducedWrapper>;

  return (
    <m.div
      ref={ref}
      variants={slideFromRight}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      transition={{ duration: DURATION.section, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function StepStagger({
  index,
  columns = 4,
  children,
  className = '',
}: {
  index: number;
  columns?: number;
  children: ReactNode;
  className?: string;
}) {
  const { ref, inView } = useSharedInView<HTMLDivElement>();
  const reduced = usePrefersReducedMotion();
  const row = Math.floor(index / columns);
  const col = index % columns;
  const diagonalDelay = Math.min(0.32, (row + col) * 0.045);

  if (reduced) return <ReducedWrapper elRef={ref} inView={inView} className={className}>{children}</ReducedWrapper>;

  return (
    <m.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: DURATION.section, delay: diagonalDelay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function RotateIn({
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
  if (reduced) return <ReducedWrapper elRef={ref} inView={inView} className={className}>{children}</ReducedWrapper>;

  return (
    <m.div
      ref={ref}
      variants={rotateIn}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      transition={{ duration: DURATION.section, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function DrawLine({ className = '' }: { className?: string }) {
  const { ref, inView } = useSharedInView<HTMLDivElement>();
  const reduced = usePrefersReducedMotion();

  if (reduced) {
    return <div ref={ref} className={`h-px w-full bg-[#D2CFC5] ${className}`} />;
  }

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <m.div
        variants={drawLine}
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        style={{ transformOrigin: 'left' }}
        className="h-px w-full bg-[#D2CFC5]"
      />
    </div>
  );
}

export function MaskWipe({
  children,
  wipeColor = '#1B3B2B',
  className = '',
}: {
  children: ReactNode;
  wipeColor?: string;
  className?: string;
}) {
  const { ref, inView } = useSharedInView<HTMLDivElement>();
  const reduced = usePrefersReducedMotion();
  if (reduced) return <ReducedWrapper elRef={ref} inView={inView} className={className}>{children}</ReducedWrapper>;

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <m.div
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.25, delay: 0.18 }}
      >
        {children}
      </m.div>
      <m.div
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        animate={inView ? { scaleX: [0, 1, 0] } : { scaleX: 0 }}
        transition={{ duration: 0.65, times: [0, 0.45, 1], ease: EASE_IN_OUT }}
        style={{ backgroundColor: wipeColor, transformOrigin: 'left' }}
        className="pointer-events-none absolute inset-0 z-10"
      />
    </div>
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

export const CounterRoll = CountUp;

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
    <m.div
      key={pathname}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduced ? DURATION.micro : 0.28, ease: EASE_OUT_EXPO }}
    >
      {children}
    </m.div>
  );
}

export function BrandedIntro() {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    const isPending = html.getAttribute('data-nokshara-intro') === 'pending';

    const finishIntro = () => {
      try {
        sessionStorage.setItem('nokshara_intro_seen', '1');
      } catch {
        // ignore storage errors
      }
      html.removeAttribute('data-nokshara-intro');
      (window as unknown as { __noksharaIntroDone?: boolean }).__noksharaIntroDone = true;
      window.dispatchEvent(new Event('nokshara:intro-done'));
    };

    if (!isPending) {
      (window as unknown as { __noksharaIntroDone?: boolean }).__noksharaIntroDone = true;
      window.dispatchEvent(new Event('nokshara:intro-done'));
      return;
    }

    let exitTimer: number | undefined;
    let doneTimer: number | undefined;
    let startedExit = false;

    const startExit = () => {
      if (startedExit) return;
      startedExit = true;
      if (exitTimer) window.clearTimeout(exitTimer);
      setExiting(true);
      doneTimer = window.setTimeout(finishIntro, 560);
    };

    // Allow users to click/tap to skip intro immediately
    const onSkip = () => startExit();
    window.addEventListener('pointerdown', onSkip, { once: true });
    exitTimer = window.setTimeout(startExit, 650);

    return () => {
      window.removeEventListener('pointerdown', onSkip);
      if (exitTimer) window.clearTimeout(exitTimer);
      if (doneTimer) window.clearTimeout(doneTimer);
    };
  }, []);

  return (
    <div
      data-intro-curtain=""
      data-exiting={exiting ? 'true' : 'false'}
      aria-hidden="true"
      className="fixed inset-0 z-[100] items-center justify-center bg-[#161A18] text-[#F5F4F0] cursor-pointer"
    >
      <div data-intro-wordmark="" className="text-center space-y-2">
        <p className="kicker text-[#C84B31]">Archive 04</p>
        <p className="font-display text-6xl sm:text-8xl tracking-[-0.03em]">NOKSHARA</p>
      </div>
    </div>
  );
}

export interface FlyPayload {
  x: number;
  y: number;
}

export function dispatchFlyToBag(x: number, y: number) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<FlyPayload>('nokshara:fly-to-bag', { detail: { x, y } }));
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
    window.addEventListener('nokshara:fly-to-bag', handler);
    return () => window.removeEventListener('nokshara:fly-to-bag', handler);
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
