'use client';

import React from 'react';
import { ArrowRight } from 'lucide-react';
import {
  PixelIconAI,
  PixelIconReport,
  PixelIconVendor,
  SteppedPixelDivider,
} from './PixelArt';

export type CMSTabKey = 'transaksi' | 'katalog' | 'anggaran';

interface FeatureCardsSectionProps {
  onSelectFeature: (target: 'ai' | CMSTabKey) => void;
}

export function FeatureCardsSection({
  onSelectFeature,
}: FeatureCardsSectionProps) {
  const features: Array<{
    title: string;
    description: string;
    icon: React.ReactNode;
    target: 'ai' | CMSTabKey;
  }> = [
    {
      title: 'AI Pengadaan Otomatis',
      description:
        'Ubah instruksi singkat bahasa Indonesia menjadi draf PR lengkap dengan estimasi harga IDR.',
      icon: <PixelIconAI />,
      target: 'ai',
    },
    {
      title: 'Katalog & Vendor Terpusat',
      description:
        'Kelola daftar vendor resmi, SLA pengiriman, dan katalog standar agar form PR terisi instan.',
      icon: <PixelIconVendor />,
      target: 'katalog',
    },
    {
      title: 'Kontrol Pagu & Export Excel',
      description:
        'Pantau serapan anggaran tiap divisi secara langsung dan unduh laporan multi-sheet .xlsx.',
      icon: <PixelIconReport />,
      target: 'anggaran',
    },
  ];

  return (
    <section aria-labelledby="feature-section-heading">
      <SteppedPixelDivider
        topColor="#FAFAFC"
        bottomColor="#FF389C"
        accentColor="#FF94C8"
      />

      <div className="bg-[#FF389C] py-12 sm:py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <h2
            id="feature-section-heading"
            className="font-pixel text-2xl sm:text-3xl font-bold text-white text-center tracking-wide text-balance"
            style={{ textShadow: '2px 2px 0px #2E091D' }}
          >
            DIRANCANG UNTUK PENGADAAN CEPAT
          </h2>

          <div className="mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((feat, idx) => (
              <article
                key={idx}
                className="bg-[#FFF0F7] rounded-2xl border-2 border-[#2E091D] pixel-box-shadow p-6 flex items-start gap-4"
              >
                {/* Left Column: 40x40 Pixel Icon */}
                <div className="shrink-0 mt-0.5">{feat.icon}</div>

                {/* Right Column: Bold Title, 2-line Description, Link */}
                <div className="min-w-0 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-[#141416] leading-snug">
                      {feat.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#5C5F66] leading-relaxed line-clamp-2">
                      {feat.description}
                    </p>
                  </div>

                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => onSelectFeature(feat.target)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FF389C] hover:text-[#2E091D] transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
                    >
                      <span>Lihat detail</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      <SteppedPixelDivider
        topColor="#FAFAFC"
        bottomColor="#FF389C"
        accentColor="#FF94C8"
        flip
      />
    </section>
  );
}
