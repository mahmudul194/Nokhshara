import type { Metadata } from 'next';
import { Hanken_Grotesk, Hind_Siliguri, Instrument_Serif } from 'next/font/google';
import './globals.css';
import { AppProviders } from '@/components/providers/AppProviders';

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-instrument',
  display: 'swap',
  preload: true,
});

const hankenGrotesk = Hanken_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-hanken',
  display: 'swap',
  preload: true,
});

const hindSiliguri = Hind_Siliguri({
  subsets: ['bengali'],
  weight: ['400', '500', '600'],
  variable: '--font-bengali',
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: 'NOKSHARA — Botanical Monolith Fashion Marketplace',
    template: '%s | NOKSHARA',
  },
  description:
    'Multi-vendor minimalist fashion and apparel marketplace uniting independent ateliers, architectural tailoring, and natural textiles.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${instrumentSerif.variable} ${hankenGrotesk.variable} ${hindSiliguri.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var p=location.pathname;if(/^\\/(admin|vendor\\/|account)/.test(p))return;if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;if(sessionStorage.getItem('nokshara_intro_seen')==='1')return;document.documentElement.setAttribute('data-nokshara-intro','pending');}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen bg-[#F5F4F0] text-[#111111] antialiased selection:bg-[#1B3B2B] selection:text-[#F5F4F0]">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
