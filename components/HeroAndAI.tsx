'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  FileEdit,
  Loader2,
  Send,
  AlertCircle,
  X,
} from 'lucide-react';
import {
  AIDraftItem,
  AIDraftResponse,
  CatalogItem,
  VendorItem,
} from '@/lib/types';
import { formatIDR } from '@/lib/seed-data';
import {
  PixelHeroMascot,
  PixelIslandLeft,
  PixelIslandRight,
} from './PixelArt';

interface HeroAndAIProps {
  vendors: VendorItem[];
  catalog: CatalogItem[];
  onSaveDraftItems: (items: AIDraftItem[]) => void;
  onOpenDraftInForm: (item: AIDraftItem) => void;
}

const SAMPLE_PROMPTS = [
  'Butuh 10 kursi ergonomis dan 5 monitor untuk tim operasional',
  'Perpanjang 8 lisensi kolaborasi desain tahunan untuk tim pemasaran',
  'Pengadaan 3 laptop workstation untuk engineer baru tim IT',
];

export function HeroAndAI({
  vendors,
  catalog,
  onSaveDraftItems,
  onOpenDraftInForm,
}: HeroAndAIProps) {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [draftResult, setDraftResult] = useState<AIDraftResponse | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  async function handleGenerateDraft(inputText?: string) {
    const query = (inputText ?? prompt).trim();
    if (!query || isLoading) return;

    if (inputText) {
      setPrompt(inputText);
    }

    setIsLoading(true);
    setErrorMsg(null);
    setSavedNotice(false);

    try {
      const res = await fetch('/api/ai-pr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: query,
          vendors,
          catalog,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(
          data?.error || 'Gagal menyusun draf PR otomatis. Silakan coba lagi.'
        );
        setDraftResult(null);
        return;
      }

      if (!Array.isArray(data?.items) || data.items.length === 0) {
        setErrorMsg(
          'AI tidak menemukan item pengadaan dalam kalimat tersebut. Coba tuliskan nama barang dan jumlahnya.'
        );
        setDraftResult(null);
        return;
      }

      setDraftResult(data as AIDraftResponse);
    } catch {
      setErrorMsg(
        'Tidak dapat terhubung ke layanan AI Procurement. Periksa koneksi lalu coba lagi.'
      );
      setDraftResult(null);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSaveAll() {
    if (!draftResult || draftResult.items.length === 0) return;
    onSaveDraftItems(draftResult.items);
    setSavedNotice(true);
  }

  const totalDraftValue =
    draftResult?.items.reduce(
      (sum, item) => sum + item.qty * item.unitPrice,
      0
    ) ?? 0;

  return (
    <section id="beranda" className="bg-pixel-grid pt-10 pb-14 sm:pt-14 sm:pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Hero Title & Subtitle */}
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="font-pixel text-4xl sm:text-5xl md:text-[3.5rem] font-bold leading-[1.08] tracking-tight text-[#141416] text-balance">
            Pengadaan Barang &amp; Jasa
            <br />
            <span className="text-[#FF389C]">Lebih Cepat</span> dengan AI
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#5C5F66] leading-relaxed max-w-2xl mx-auto">
            Tuliskan kebutuhan pengadaan tim Anda dalam bahasa Indonesia, lalu
            dapatkan draf PR, estimasi biaya IDR, dan rekomendasi vendor secara
            otomatis.
          </p>
        </div>

        {/* Center Pixel Mascot flanked by Left & Right Pixel Islands */}
        <div className="mt-8 sm:mt-10 flex items-end justify-center gap-4 sm:gap-10 md:gap-14 select-none">
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden sm:block"
          >
            <PixelIslandLeft className="w-24 h-16 md:w-32 md:h-24" />
          </motion.div>

          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            className="relative"
          >
            <PixelHeroMascot className="w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36" />
          </motion.div>

          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{
              duration: 3.6,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 0.4,
            }}
            className="hidden sm:block"
          >
            <PixelIslandRight className="w-24 h-16 md:w-32 md:h-24" />
          </motion.div>
        </div>

        {/* AI Procurement Prompt Bar */}
        <div id="ai-prompt" className="mt-7 max-w-3xl mx-auto">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleGenerateDraft();
            }}
            className="bg-white rounded-2xl border-[1.5px] border-[#FF389C] p-2 sm:p-2.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shadow-sm"
          >
            <label htmlFor="ai-procurement-input" className="sr-only">
              Permintaan Pengadaan AI
            </label>
            <input
              id="ai-procurement-input"
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder='Contoh: "Butuh 10 kursi ergonomis dan 5 monitor untuk tim operasional"'
              className="flex-1 min-w-0 px-3.5 py-2.5 text-sm sm:text-base text-[#141416] placeholder:text-[#5C5F66]/70 bg-transparent focus:outline-none"
            />
            <button
              type="submit"
              disabled={isLoading || !prompt.trim()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#FF389C] hover:bg-[#E02988] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl border-2 border-[#2E091D] pixel-box-shadow-sm active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E091D]"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menyusun Draf...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Buat Draf PR</span>
                </>
              )}
            </button>
          </form>

          {/* Sample Prompt Triggers */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-[#5C5F66]">
            <span>Coba contoh cepat:</span>
            {SAMPLE_PROMPTS.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleGenerateDraft(sample)}
                disabled={isLoading}
                className="px-2.5 py-1 rounded-lg bg-[#FFF0F7] hover:bg-[#FFE0EF] text-[#2E091D] border border-[#FF94C8] transition-colors cursor-pointer text-left truncate max-w-[260px] sm:max-w-xs"
                title={sample}
              >
                {sample}
              </button>
            ))}
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div
              role="alert"
              className="mt-5 bg-white border border-red-300 rounded-2xl p-4 flex items-start justify-between gap-3 text-sm text-red-800"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Gagal Memproses Permintaan AI</p>
                  <p className="mt-0.5 text-red-700">{errorMsg}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setErrorMsg(null)}
                aria-label="Tutup pesan galat"
                className="p-1 text-red-500 hover:text-red-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Generated AI Draft Result Panel */}
          {draftResult && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-6 bg-white border-[1.5px] border-[#FF389C] rounded-2xl p-5 sm:p-6 pixel-box-shadow"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
                <div>
                  <p className="font-pixel text-lg font-bold text-[#141416]">
                    Draf PR Otomatis Siap Tinjau
                  </p>
                  <p className="text-sm text-[#5C5F66] mt-0.5">
                    {draftResult.summary}
                  </p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  {savedNotice ? (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-xl">
                      <Check className="w-4 h-4" />
                      Tersimpan ke Daftar PR
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSaveAll}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#FF389C] hover:bg-[#E02988] border-2 border-[#2E091D] rounded-xl pixel-box-shadow-sm transition-all cursor-pointer whitespace-nowrap"
                    >
                      <Check className="w-4 h-4" />
                      <span>
                        Simpan {draftResult.items.length} Item ke Daftar PR
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDraftResult(null)}
                    aria-label="Tutup draf AI"
                    className="p-2 text-[#5C5F66] hover:text-[#141416] rounded-lg hover:bg-[#FFF0F7] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="divide-y divide-[#E5E7EB]">
                {draftResult.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C5F66]">
                        <span>{item.division}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>Vendor: {item.recommendedVendor}</span>
                      </div>
                      <h3 className="mt-1 text-base font-bold text-[#141416]">
                        {item.itemName}
                      </h3>
                      <p className="mt-0.5 text-xs sm:text-sm text-[#5C5F66]">
                        {item.notes}
                      </p>
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap items-center justify-between md:justify-end gap-4 shrink-0">
                      <div className="text-left md:text-right font-mono tabular-nums">
                        <div className="text-xs text-[#5C5F66]">
                          {item.qty} × {formatIDR(item.unitPrice)}
                        </div>
                        <div className="text-sm sm:text-base font-bold text-[#141416]">
                          {formatIDR(item.qty * item.unitPrice)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenDraftInForm(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#2E091D] bg-[#FFF0F7] hover:bg-[#FFE0EF] border border-[#FF94C8] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <FileEdit className="w-3.5 h-3.5" />
                        <span>Buka di Form Detail</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#E5E7EB] flex items-center justify-between text-sm">
                <span className="font-medium text-[#5C5F66]">
                  Total Estimasi Draf Pengadaan
                </span>
                <span className="font-mono tabular-nums font-bold text-base text-[#FF389C]">
                  {formatIDR(totalDraftValue)}
                </span>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
