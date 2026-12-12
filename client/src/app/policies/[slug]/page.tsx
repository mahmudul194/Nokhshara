import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StorefrontShell } from '@/components/layout/StorefrontShell';

const POLICIES: Record<string, { title: string; kicker: string; sections: Array<{ heading: string; body: string }> }> = {
  returns: {
    title: 'Return & Size Exchange Policy',
    kicker: '14-DAY GUARANTEE',
    sections: [
      {
        heading: '7-Day Return Window',
        body: 'Unworn garments with original tags attached may be returned within 7 days of delivery for a full refund to your original payment method.',
      },
      {
        heading: '14-Day Free Size Exchange',
        body: 'Request a direct size swap inside your Order Detail page within 14 days of delivery. Target size stock is verified prior to pickup and replacement dispatch.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    kicker: 'DATA PROTECTION',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'We collect only the contact, shipping, and order data required to fulfill multi-vendor purchases and provide customer support. No raw card numbers are ever stored on Nokshara servers.',
      },
      {
        heading: 'Authentication & Cookies',
        body: 'Sessions use HttpOnly, Secure, SameSite cookies with rotating refresh tokens.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    kicker: 'MARKETPLACE GOVERNANCE',
    sections: [
      {
        heading: 'Multi-Vendor Fulfillment',
        body: 'Nokshara operates as a curated marketplace. Each partner studio is responsible for garment craftsmanship and timely dispatch within its stated SLA.',
      },
      {
        heading: 'Escrow Protection',
        body: 'Prepaid funds are held in marketplace escrow until delivery and the 7-day return window clear.',
      },
    ],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const policy = POLICIES[slug];
  return { title: policy ? policy.title : 'Policy' };
}

export default async function PolicyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const policy = POLICIES[slug];
  if (!policy) notFound();

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-3xl px-4 sm:px-8 py-14 space-y-8">
        <div className="space-y-2 border-b border-[#D2CFC5] pb-6">
          <p className="kicker text-[#1B3B2B]">{policy.kicker}</p>
          <h1 className="font-display text-3xl font-semibold text-[#111111]">{policy.title}</h1>
        </div>
        <div className="space-y-6">
          {policy.sections.map((sec) => (
            <div key={sec.heading} className="border border-[#D2CFC5] bg-white p-6 space-y-2">
              <h2 className="font-display text-lg font-semibold text-[#111111]">{sec.heading}</h2>
              <p className="text-sm text-[#4A4A48] leading-relaxed">{sec.body}</p>
            </div>
          ))}
        </div>
      </div>
    </StorefrontShell>
  );
}
