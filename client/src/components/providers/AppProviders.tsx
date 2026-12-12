'use client';

import { useEffect, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion';
import Lenis from 'lenis';

const CustomCursor = dynamic(
  () => import('@/components/ui/CustomCursor').then((m) => m.CustomCursor),
  { ssr: false },
);

const BrandedIntro = dynamic(
  () => import('@/components/motion/MotionPrimitives').then((m) => m.BrandedIntro),
  { ssr: false },
);

const FlyToBagOverlay = dynamic(
  () => import('@/components/motion/MotionPrimitives').then((m) => m.FlyToBagOverlay),
  { ssr: false },
);

const CardExpandOverlay = dynamic(
  () => import('@/components/motion/MotionPrimitives').then((m) => m.CardExpandOverlay),
  { ssr: false },
);

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  useEffect(() => {
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isTouch || reduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <BrandedIntro />
          {children}
          <CustomCursor />
          <FlyToBagOverlay />
          <CardExpandOverlay />
        </MotionConfig>
      </LazyMotion>
    </QueryClientProvider>
  );
}
