'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import type { Transition, Variants } from 'framer-motion';

export const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];
export const EDITORIAL_EASE = EASE_OUT_EXPO;

export const SOFT_SPRING: Transition = {
  type: 'spring',
  stiffness: 320,
  damping: 28,
  mass: 0.8,
};

export const DURATION = {
  micro: 0.15,
  ui: 0.3,
  section: 0.6,
  hero: 0.95,
  page: 0.45,
} as const;

export const STAGGER = {
  list: 0.04,
  lines: 0.08,
} as const;

export const MOTION_DURATION = {
  fast: DURATION.micro,
  drawer: DURATION.ui,
  medium: DURATION.section,
  slow: DURATION.hero,
} as const;

export const editorialTransition: Transition = {
  duration: DURATION.section,
  ease: EASE_OUT_EXPO,
};

export const drawerTransition: Transition = {
  duration: DURATION.ui,
  ease: EASE_OUT_EXPO,
};

export const fadeRise: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.section, ease: EASE_OUT_EXPO },
  },
};

export const fadeUp = fadeRise;

export const clipUp: Variants = {
  hidden: { opacity: 0, clipPath: 'inset(100% 0% 0% 0%)' },
  visible: {
    opacity: 1,
    clipPath: 'inset(0% 0% 0% 0%)',
    transition: { duration: DURATION.section, ease: EASE_OUT_EXPO },
  },
};

export const clipSide: Variants = {
  hidden: { opacity: 0, clipPath: 'inset(0% 100% 0% 0%)' },
  visible: {
    opacity: 1,
    clipPath: 'inset(0% 0% 0% 0%)',
    transition: { duration: DURATION.section, ease: EASE_OUT_EXPO },
  },
};

export const scaleSettle: Variants = {
  hidden: { opacity: 0, scale: 1.15 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: DURATION.section, ease: EASE_OUT_EXPO },
  },
};

export const slideFromLeft: Variants = {
  hidden: { opacity: 0, x: -36 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: DURATION.section, ease: EASE_OUT_EXPO },
  },
};

export const slideFromRight: Variants = {
  hidden: { opacity: 0, x: 36 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: DURATION.section, ease: EASE_OUT_EXPO },
  },
};

export const rotateIn: Variants = {
  hidden: { opacity: 0, rotate: -3.5, y: 18 },
  visible: {
    opacity: 1,
    rotate: 0,
    y: 0,
    transition: { duration: DURATION.section, ease: EASE_OUT_EXPO },
  },
};

export const drawLine: Variants = {
  hidden: { scaleX: 0 },
  visible: {
    scaleX: 1,
    transition: { duration: DURATION.section, ease: EASE_OUT_EXPO },
  },
};

export const maskReveal = clipUp;

export const lineReveal: Variants = {
  hidden: { opacity: 0, y: '100%' },
  visible: {
    opacity: 1,
    y: '0%',
    transition: { duration: DURATION.hero, ease: EASE_OUT_EXPO },
  },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: DURATION.ui, ease: EASE_OUT_EXPO },
  },
};

export const staggerContainer = (staggerChildren = STAGGER.list, delayChildren = 0.04): Variants => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren, delayChildren },
  },
});

export const fadeUpVariant = fadeUp;
export const clipRevealVariant = maskReveal;
export const staggerContainerVariant = staggerContainer();

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

export function useIsTouchDevice(): boolean {
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    setIsTouch('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);

  return isTouch;
}

// Single shared IntersectionObserver registry across the page
const observerCallbacks = new WeakMap<Element, () => void>();
let sharedObserver: IntersectionObserver | null = null;

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return null;
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const cb = observerCallbacks.get(entry.target);
            if (cb) {
              cb();
              observerCallbacks.delete(entry.target);
              sharedObserver?.unobserve(entry.target);
            }
          }
        }
      },
      { rootMargin: '80px 0px 80px 0px', threshold: 0.05 },
    );
  }
  return sharedObserver;
}

export function useSharedInView<T extends HTMLElement>(): {
  ref: RefObject<T | null>;
  inView: boolean;
} {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    const obs = getSharedObserver();
    if (!obs) {
      setInView(true);
      return;
    }
    observerCallbacks.set(el, () => setInView(true));
    obs.observe(el);
    return () => {
      observerCallbacks.delete(el);
      obs.unobserve(el);
    };
  }, [inView]);

  return { ref, inView };
}
