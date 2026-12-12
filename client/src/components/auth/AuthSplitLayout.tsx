'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { m } from 'framer-motion';
import { SafeImage } from '@/components/ui/SafeImage';
import { DURATION, EASE_OUT_EXPO } from '@/lib/motion';
import { DrawLine, ScaleSettle } from '@/components/motion/MotionPrimitives';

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
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F5F4F0] text-[#111111]">
      <div className="relative hidden lg:block lg:col-span-6 bg-[#161A18] overflow-hidden">
        <ScaleSettle className="relative h-full w-full">
          <SafeImage
            src={imageUrl}
            alt="Nokshara editorial portrait"
            fill
            priority
            sizes="50vw"
            className="object-cover opacity-80"
          />
        </ScaleSettle>
        <div className="absolute inset-0 bg-gradient-to-t from-[#161A18]/90 via-[#161A18]/20 to-[#161A18]/30" />

        <div className="absolute top-10 left-10 flex items-center gap-4">
          <Link href="/" className="font-display text-3xl tracking-[-0.03em] text-[#F5F4F0]">
            NOKSHARA
          </Link>
        </div>

        <div className="absolute bottom-12 left-12 right-12 text-[#F5F4F0] space-y-3 border-t border-[#F5F4F0]/25 pt-6">
          <p className="kicker text-[#C84B31]">Botanical Monolith / Archive</p>
          <p className="font-display text-4xl leading-[1.05]">
            Independent fashion houses, direct studio provenance.
          </p>
        </div>
      </div>

      <div className="lg:col-span-6 flex flex-col justify-center px-6 py-12 sm:px-14 lg:px-20">
        <m.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.section, ease: EASE_OUT_EXPO }}
          className="w-full max-w-[460px] mx-auto space-y-8"
        >
          <div className="lg:hidden border-b border-[#D2CFC5] pb-4">
            <Link href="/" className="font-display text-3xl text-[#111111]">
              NOKSHARA
            </Link>
          </div>

          <div className="space-y-2 pb-6">
            <p className="kicker text-[#C84B31]">{kicker}</p>
            <h1 className="text-page-title text-[#111111]">{title}</h1>
            <p className="text-[16px] text-[#4A4A48]">{subtitle}</p>
            <DrawLine className="pt-4" />
          </div>

          {children}
        </m.div>
      </div>
    </div>
  );
}
