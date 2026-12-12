import type { ReactNode } from 'react';
import Link from 'next/link';
import { SafeImage } from '@/components/ui/SafeImage';

export function AuthSplitLayout({
  kicker,
  title,
  subtitle,
  imageUrl = '/images/auth/login.webp',
  children,
}: {
  kicker: string;
  title: string;
  subtitle: string;
  imageUrl?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#FAF9F6]">
      <div className="relative hidden lg:block lg:col-span-6 bg-[#141416] overflow-hidden">
        <SafeImage
          src={imageUrl}
          alt="Rosher editorial campaign"
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141416]/85 via-transparent to-[#141416]/25" />
        <div className="absolute top-10 left-10">
          <Link href="/" className="font-display text-2xl font-semibold tracking-tight text-white">
            ROSHER
          </Link>
        </div>
        <div className="absolute bottom-12 left-12 right-12 text-white space-y-3">
          <p className="kicker text-[#D6C3A5]">MINIMALIST APPAREL MARKETPLACE</p>
          <p className="font-display text-3xl font-medium max-w-lg leading-snug">
            Independent fashion houses, curated silhouettes, and transparent craftsmanship.
          </p>
        </div>
      </div>

      <div className="lg:col-span-6 flex flex-col justify-center px-6 py-14 sm:px-12 lg:px-20">
        <div className="mx-auto w-full max-w-md space-y-8">
          <div className="flex items-center justify-between lg:hidden">
            <Link href="/" className="font-display text-2xl font-semibold tracking-tight text-[#141416]">
              ROSHER
            </Link>
            <Link href="/shop" className="text-sm uppercase tracking-[0.06em] text-[#52525B]">
              Storefront
            </Link>
          </div>

          <div className="space-y-2.5">
            <p className="kicker text-[#8C6239]">{kicker}</p>
            <h1 className="font-display text-page-title font-semibold text-[#141416]">{title}</h1>
            <p className="text-base text-[#52525B]">{subtitle}</p>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
