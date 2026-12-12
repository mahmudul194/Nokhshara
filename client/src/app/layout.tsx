import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AppProviders } from '@/components/providers/AppProviders';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'ROSHER — Minimalist Fashion & Apparel Marketplace',
    template: '%s | ROSHER',
  },
  description:
    'Curated multi-vendor minimalist fashion marketplace featuring independent labels, small-batch tailoring, and contemporary essentials.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-[#FAF9F6] text-[#141416] antialiased selection:bg-[#141416] selection:text-white">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
