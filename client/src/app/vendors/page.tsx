import type { Metadata } from 'next';
import { StorefrontShell } from '@/components/layout/StorefrontShell';
import { VendorsDirectoryClient } from '@/components/vendor-store/VendorsDirectoryClient';
import { serverApiGet, type FALLBACK_VENDORS } from '@/lib/storefront-data';

export const metadata: Metadata = {
  title: 'Partner Fashion Houses',
  description: 'Explore verified independent fashion brands and designers on Nokshara.',
  alternates: { canonical: '/vendors' },
};

export default async function VendorsPage() {
  const vendors = await serverApiGet<typeof FALLBACK_VENDORS>('/vendors', []);
  return (
    <StorefrontShell>
      <VendorsDirectoryClient vendors={vendors} />
    </StorefrontShell>
  );
}
