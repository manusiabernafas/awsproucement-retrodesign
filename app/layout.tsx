import type { Metadata } from 'next';
import { Pixelify_Sans, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const pixelifySans = Pixelify_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-pixel',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Awsproucement — Sistem Procurement & CMS Berbahasa Indonesia',
  description:
    'Sistem Procurement & CMS Berbahasa Indonesia dengan AI Procurement Agent untuk draf PR otomatis, manajemen vendor, kontrol anggaran divisi, dan export laporan Excel (.xlsx).',
  openGraph: {
    title: 'Awsproucement — Sistem Procurement & CMS Berbahasa Indonesia',
    description:
      'Sistem Procurement & CMS Berbahasa Indonesia dengan AI Procurement Agent, manajemen vendor, kontrol anggaran divisi, dan export Excel (.xlsx).',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Awsproucement — Sistem Procurement & CMS Berbahasa Indonesia',
    description:
      'Sistem Procurement & CMS Berbahasa Indonesia dengan AI Procurement Agent dan export Excel (.xlsx).',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${pixelifySans.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <body
        className="font-sans bg-[#FAFAFC] text-[#141416] antialiased selection:bg-[#FF389C] selection:text-white"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
