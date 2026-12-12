'use client';

import type { ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { UtilityBar } from './UtilityBar';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';

const CartDrawer = dynamic(
  () => import('@/components/cart/CartDrawer').then((m) => m.CartDrawer),
  { ssr: false },
);
const PredictiveSearchDrawer = dynamic(
  () => import('./PredictiveSearchDrawer').then((m) => m.PredictiveSearchDrawer),
  { ssr: false },
);
const QuickViewModal = dynamic(
  () => import('@/components/storefront/QuickViewModal').then((m) => m.QuickViewModal),
  { ssr: false },
);

export function StorefrontShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <UtilityBar />
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <CartDrawer />
      <PredictiveSearchDrawer />
      <QuickViewModal />
    </div>
  );
}
