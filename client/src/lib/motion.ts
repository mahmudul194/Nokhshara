import type { Transition, Variants } from 'framer-motion';

export const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const MOTION_DURATION = {
  fast: 0.18,
  drawer: 0.22,
  medium: 0.42,
  slow: 0.68,
} as const;

export const editorialTransition: Transition = {
  duration: MOTION_DURATION.medium,
  ease: EDITORIAL_EASE,
};

export const drawerTransition: Transition = {
  duration: MOTION_DURATION.drawer,
  ease: 'easeOut',
};

export const fadeUpVariant: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: MOTION_DURATION.medium, ease: EDITORIAL_EASE },
  },
};

export const staggerContainerVariant: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.04,
    },
  },
};

export const clipRevealVariant: Variants = {
  hidden: { opacity: 0, clipPath: 'inset(6% 0% 0% 0%)' },
  visible: {
    opacity: 1,
    clipPath: 'inset(0% 0% 0% 0%)',
    transition: { duration: MOTION_DURATION.slow, ease: EDITORIAL_EASE },
  },
};
