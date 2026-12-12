import type { ReactNode } from 'react';
import { UtilityBar } from './UtilityBar';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { PredictiveSearchDrawer } from './PredictiveSearchDrawer';
import { QuickViewModal } from '@/components/storefront/QuickViewModal';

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
