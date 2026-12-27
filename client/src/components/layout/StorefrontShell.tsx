'use client';

import type { ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { UtilityBar } from './UtilityBar';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { RouteTransition } from '@/components/motion/MotionPrimitives';

const CartDrawer = dynamic(() => import('@/components/cart/CartDrawer').then((m) => m.CartDrawer), {
  ssr: false,
});

const PredictiveSearchDrawer = dynamic(
  () => import('./PredictiveSearchDrawer').then((m) => m.PredictiveSearchDrawer),
  { ssr: false },
);

const WelcomePopup = dynamic(
  () => import('@/components/storefront/WelcomePopup').then((m) => m.WelcomePopup),
  { ssr: false },
);

export function StorefrontShell({
  children,
  announcementText,
}: {
  children: ReactNode;
  announcementText?: string;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F4F0] text-[#111111]">
      <UtilityBar announcementText={announcementText} />
      <SiteHeader />
      <main className="flex-1">
        <RouteTransition>{children}</RouteTransition>
      </main>
      <SiteFooter />
      <CartDrawer />
      <PredictiveSearchDrawer />
      <WelcomePopup />
    </div>
  );
}
