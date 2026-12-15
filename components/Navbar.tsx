'use client';

import React from 'react';
import { ArrowRight } from 'lucide-react';
import { PixelMascotMini } from './PixelArt';

interface NavbarProps {
  onNavigate: (sectionId: string) => void;
  onCreateNewPR: () => void;
}

export function Navbar({ onNavigate, onCreateNewPR }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAFAFC]/95 backdrop-blur-sm border-b border-[#E5E7EB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Title */}
        <a
          href="#beranda"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('beranda');
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF389C] rounded-lg"
        >
          <PixelMascotMini className="w-8 h-8 shrink-0" />
          <span className="font-pixel text-xl sm:text-2xl font-bold tracking-tight text-[#141416]">
            Awsproucement
          </span>
        </a>

        {/* Zone 2: Navigation Links */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C5F66]"
        >
          <a
            href="#beranda"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('beranda');
            }}
            className="hover:text-[#141416] hover:underline underline-offset-4 decoration-[#FF389C] decoration-2 transition-colors whitespace-nowrap shrink-0"
          >
            Beranda
          </a>
          <a
            href="#ajukan-pr"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('ajukan-pr');
            }}
            className="hover:text-[#141416] hover:underline underline-offset-4 decoration-[#FF389C] decoration-2 transition-colors whitespace-nowrap shrink-0"
          >
            Ajukan PR
          </a>
          <a
            href="#cms-laporan"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('cms-laporan');
            }}
            className="hover:text-[#141416] hover:underline underline-offset-4 decoration-[#FF389C] decoration-2 transition-colors whitespace-nowrap shrink-0"
          >
            CMS &amp; Laporan
          </a>
        </nav>

        {/* Zone 3: Primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onCreateNewPR}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#FF389C] hover:bg-[#E02988] border-2 border-[#2E091D] rounded-xl pixel-box-shadow-sm active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E091D]"
          >
            <span>Buat PR Baru</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </header>
  );
}
