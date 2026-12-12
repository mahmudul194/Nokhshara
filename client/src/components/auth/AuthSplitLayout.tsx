import type { ReactNode } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export function AuthSplitLayout({
  kicker,
  title,
  subtitle,
  imageUrl = 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&auto=format&fit=crop',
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
        <Image
          src={imageUrl}
          alt="Rosher editorial campaign"
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141416]/80 via-transparent to-[#141416]/25" />
        <div className="absolute top-8 left-8">
          <Link href="/" className="font-display text-xl font-semibold tracking-tight text-white">
            ROSHER
          </Link>
        </div>
        <div className="absolute bottom-10 left-10 right-10 text-white space-y-2">
          <p className="kicker text-[#D6C3A5]">MINIMALIST APPAREL MARKETPLACE</p>
          <p className="font-display text-2xl font-medium max-w-md leading-snug">
            Independent fashion houses, curated silhouettes, and transparent craftsmanship.
          </p>
        </div>
      </div>

      <div className="lg:col-span-6 flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
        <div className="mx-auto w-full max-w-md space-y-8">
          <div className="flex items-center justify-between lg:hidden">
            <Link href="/" className="font-display text-xl font-semibold tracking-tight text-[#141416]">
              ROSHER
            </Link>
            <Link href="/shop" className="text-xs uppercase tracking-[0.08em] text-[#52525B]">
              Storefront
            </Link>
          </div>

          <div className="space-y-2">
            <p className="kicker text-[#8C6239]">{kicker}</p>
            <h1 className="font-display text-3xl font-semibold text-[#141416]">{title}</h1>
            <p className="text-sm text-[#52525B]">{subtitle}</p>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
