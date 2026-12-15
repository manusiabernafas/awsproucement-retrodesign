'use client';

import React, { useState } from 'react';
import { CheckCircle2, FilePlus2, RotateCcw, Save, X } from 'lucide-react';
import {
  AIDraftItem,
  CATEGORIES,
  CatalogItem,
  Category,
  DIVISIONS,
  Division,
  DivisionBudget,
  PR_STATUSES,
  PRStatus,
  ProcurementRequest,
  VendorItem,
} from '@/lib/types';
import {
  formatIDR,
  generateNextPRNumber,
  getTodayISO,
} from '@/lib/seed-data';

interface PRFormSectionProps {
  prs: ProcurementRequest[];
  vendors: VendorItem[];
  catalog: CatalogItem[];
  budgets: DivisionBudget[];
  editingPR: ProcurementRequest | null;
  draftSeed: AIDraftItem | null;
  catalogSeed: CatalogItem | null;
  onSavePR: (
    data: Omit<ProcurementRequest, 'id'>,
    existingId?: string
  ) => void;
  onCancelEdit: () => void;
  onClearSeeds: () => void;
}

function resolveInitialVendor(
  targetVendor: string | undefined,
  vendors: VendorItem[]
): { vendor: string; customVendor: string } {
  if (!targetVendor) {
    return { vendor: vendors[0]?.name || '__custom__', customVendor: '' };
  }
  const matched = vendors.find(
    (v) => v.name.toLowerCase() === targetVendor.toLowerCase()
  );
  if (matched) {
    return { vendor: matched.name, customVendor: '' };
  }
  return { vendor: '__custom__', customVendor: targetVendor };
}

export function PRFormSection({
  prs,
  vendors,
  catalog,
  budgets,
  editingPR,
  draftSeed,
  catalogSeed,
  onSavePR,
  onCancelEdit,
  onClearSeeds,
}: PRFormSectionProps) {
  const initialVendorState = resolveInitialVendor(
    editingPR?.vendor ?? draftSeed?.recommendedVendor ?? catalogSeed?.defaultVendor,
    vendors
  );

  const [prNumber, setPrNumber] = useState(
    () => editingPR?.prNumber ?? generateNextPRNumber(prs)
  );
  const [date, setDate] = useState(() => editingPR?.date ?? getTodayISO());
  const [requester, setRequester] = useState(
    () => editingPR?.requester ?? ''
  );
  const [division, setDivision] = useState<Division>(
    () => editingPR?.division ?? draftSeed?.division ?? 'Operasional'
  );
  const [category, setCategory] = useState<Category>(
    () =>
      editingPR?.category ??
      draftSeed?.category ??
      catalogSeed?.category ??
      'ATK & Perlengkapan'
  );
  const [itemName, setItemName] = useState(
    () =>
      editingPR?.itemName ??
      draftSeed?.itemName ??
      catalogSeed?.name ??
      ''
  );
  const [vendor, setVendor] = useState(initialVendorState.vendor);
  const [customVendor, setCustomVendor] = useState(
    initialVendorState.customVendor
  );
  const [qty, setQty] = useState<number>(
    () => editingPR?.qty ?? draftSeed?.qty ?? 1
  );
  const [unitPrice, setUnitPrice] = useState<number>(
    () =>
      editingPR?.unitPrice ??
      draftSeed?.unitPrice ??
      catalogSeed?.estimatedPrice ??
      0
  );
  const [notes, setNotes] = useState(
    () =>
      editingPR?.notes ??
      draftSeed?.notes ??
      (catalogSeed ? `Referensi katalog (${catalogSeed.unit})` : '')
  );
  const [status, setStatus] = useState<PRStatus>(
    () => editingPR?.status ?? 'Menunggu Persetujuan'
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(() => {
    if (draftSeed) {
      return 'Draf AI berhasil dimuat ke formulir. Silakan lengkapi nama pemohon lalu simpan.';
    }
    if (catalogSeed) {
      return `Item katalog "${catalogSeed.name}" dimuat ke formulir.`;
    }
    return null;
  });

  function resetFormToNew() {
    setPrNumber(generateNextPRNumber(prs));
    setDate(getTodayISO());
    setRequester('');
    setDivision('Operasional');
    setCategory('ATK & Perlengkapan');
    setItemName('');
    setVendor(vendors[0]?.name || '__custom__');
    setCustomVendor('');
    setQty(1);
    setUnitPrice(0);
    setNotes('');
    setStatus('Menunggu Persetujuan');
    setFormError(null);
    setSavedBanner(null);
    onClearSeeds();
    if (editingPR) onCancelEdit();
  }

  function handleQuickCatalogSelect(catalogId: string) {
    const selected = catalog.find((c) => c.id === catalogId);
    if (!selected) return;
    setCategory(selected.category);
    setItemName(selected.name);
    setUnitPrice(selected.estimatedPrice);
    const resolved = resolveInitialVendor(selected.defaultVendor, vendors);
    setVendor(resolved.vendor);
    setCustomVendor(resolved.customVendor);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const resolvedVendor =
      vendor === '__custom__' ? customVendor.trim() : vendor.trim();

    if (!prNumber.trim()) {
      setFormError('Nomor PR/PO wajib diisi.');
      return;
    }
    if (!requester.trim()) {
      setFormError('Nama Pemohon wajib diisi.');
      return;
    }
    if (!itemName.trim()) {
      setFormError('Nama Barang atau Jasa wajib diisi.');
      return;
    }
    if (!resolvedVendor) {
      setFormError('Vendor wajib dipilih atau diisi.');
      return;
    }
    if (!Number.isFinite(qty) || qty < 1) {
      setFormError('Jumlah (Qty) minimal 1.');
      return;
    }
    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      setFormError('Harga Satuan (IDR) tidak valid.');
      return;
    }

    onSavePR(
      {
        prNumber: prNumber.trim(),
        date: date || getTodayISO(),
        requester: requester.trim(),
        division,
        category,
        itemName: itemName.trim(),
        vendor: resolvedVendor,
        qty: Math.round(qty),
        unitPrice: Math.round(unitPrice),
        notes: notes.trim(),
        status,
      },
      editingPR?.id
    );

    setFormError(null);
    setSavedBanner(
      editingPR
        ? `Perubahan pada ${prNumber.trim()} berhasil disimpan.`
        : `Pengajuan ${prNumber.trim()} berhasil ditambahkan ke CMS.`
    );

    if (!editingPR) {
      const nextNum = generateNextPRNumber([
        ...prs,
        {
          id: 'temp',
          prNumber: prNumber.trim(),
          date,
          requester,
          division,
          category,
          itemName,
          vendor: resolvedVendor,
          qty,
          unitPrice,
          notes,
          status,
        },
      ]);
      setPrNumber(nextNum);
      setItemName('');
      setQty(1);
      setUnitPrice(0);
      setNotes('');
      onClearSeeds();
    }
  }

  const estimatedTotal = (Number(qty) || 0) * (Number(unitPrice) || 0);
  const divisionBudget =
    budgets.find((b) => b.division === division)?.limit ?? 0;
  const divisionSpent = prs
    .filter((p) => p.division === division && p.id !== editingPR?.id)
    .reduce((sum, p) => sum + p.qty * p.unitPrice, 0);
  const projectedRemaining = divisionBudget - (divisionSpent + estimatedTotal);

  return (
    <section id="ajukan-pr" className="py-12 sm:py-16 px-4 sm:px-6 bg-[#FAFAFC]">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-pixel text-2xl sm:text-3xl font-bold text-[#141416]">
              {editingPR
                ? `Edit Pengajuan ${editingPR.prNumber}`
                : 'Form Pengajuan PR / PO'}
            </h2>
            <p className="mt-1 text-sm sm:text-base text-[#5C5F66]">
              Lengkapi detail pengadaan barang atau jasa untuk diproses dan
              dicatat ke sistem CMS.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {catalog.length > 0 && !editingPR && (
              <select
                aria-label="Isi Cepat dari Katalog Standar"
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) {
                    handleQuickCatalogSelect(e.target.value);
                    e.target.value = '';
                  }
                }}
                className="px-3 py-2 text-xs sm:text-sm font-medium text-[#2E091D] bg-[#FFF0F7] border border-[#FF94C8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF389C] cursor-pointer"
              >
                <option value="" disabled>
                  + Isi Cepat dari Katalog...
                </option>
                {catalog.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({formatIDR(c.estimatedPrice)})
                  </option>
                ))}
              </select>
            )}

            {editingPR ? (
              <button
                type="button"
                onClick={resetFormToNew}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#5C5F66] bg-white hover:text-[#141416] border border-[#E5E7EB] rounded-xl cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>Batal Edit</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={resetFormToNew}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#5C5F66] bg-white hover:text-[#141416] border border-[#E5E7EB] rounded-xl cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Bersihkan Form</span>
              </button>
            )}
          </div>
        </div>

        {savedBanner && (
          <div className="mb-5 bg-[#FFF0F7] border border-[#FF94C8] rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-sm text-[#2E091D]">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#FF389C] shrink-0" />
              <span>{savedBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setSavedBanner(null)}
              aria-label="Tutup notifikasi"
              className="p-1 text-[#5C5F66] hover:text-[#141416] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#E5E7EB] rounded-2xl p-5 sm:p-8"
        >
          {formError && (
            <div
              role="alert"
              className="mb-6 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700"
            >
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Nomor PR/PO */}
            <div>
              <label
                htmlFor="prNumber"
                className="block text-xs font-semibold text-[#141416] mb-1.5"
              >
                Nomor PR / PO *
              </label>
              <input
                id="prNumber"
                type="text"
                value={prNumber}
                onChange={(e) => setPrNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#FF389C] focus:ring-1 focus:ring-[#FF389C]"
                placeholder="AWS-PR-001"
                required
              />
            </div>

            {/* Tanggal */}
            <div>
              <label
                htmlFor="prDate"
                className="block text-xs font-semibold text-[#141416] mb-1.5"
              >
                Tanggal Pengajuan *
              </label>
              <input
                id="prDate"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#FF389C] focus:ring-1 focus:ring-[#FF389C]"
                required
              />
            </div>

            {/* Nama Pemohon */}
            <div>
              <label
                htmlFor="requester"
                className="block text-xs font-semibold text-[#141416] mb-1.5"
              >
                Nama Pemohon *
              </label>
              <input
                id="requester"
                type="text"
                value={requester}
                onChange={(e) => setRequester(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#FF389C] focus:ring-1 focus:ring-[#FF389C]"
                placeholder="Contoh: Andi Wijaya"
                required
              />
            </div>

            {/* Divisi */}
            <div>
              <label
                htmlFor="division"
                className="block text-xs font-semibold text-[#141416] mb-1.5"
              >
                Divisi *
              </label>
              <select
                id="division"
                value={division}
                onChange={(e) => setDivision(e.target.value as Division)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#FF389C] focus:ring-1 focus:ring-[#FF389C]"
              >
                {DIVISIONS.map((div) => (
                  <option key={div} value={div}>
                    {div}
                  </option>
                ))}
              </select>
            </div>

            {/* Kategori */}
            <div>
              <label
                htmlFor="category"
                className="block text-xs font-semibold text-[#141416] mb-1.5"
              >
                Kategori *
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#FF389C] focus:ring-1 focus:ring-[#FF389C]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Nama Barang / Jasa */}
            <div className="sm:col-span-2">
              <label
                htmlFor="itemName"
                className="block text-xs font-semibold text-[#141416] mb-1.5"
              >
                Nama Barang / Jasa *
              </label>
              <input
                id="itemName"
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#FF389C] focus:ring-1 focus:ring-[#FF389C]"
                placeholder="Contoh: Kursi Kerja Ergonomis Mesh High-Back"
                required
              />
            </div>

            {/* Status */}
            <div>
              <label
                htmlFor="status"
                className="block text-xs font-semibold text-[#141416] mb-1.5"
              >
                Status Pengajuan
              </label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as PRStatus)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#FF389C] focus:ring-1 focus:ring-[#FF389C]"
              >
                {PR_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {/* Vendor */}
            <div className="sm:col-span-2">
              <label
                htmlFor="vendorSelect"
                className="block text-xs font-semibold text-[#141416] mb-1.5"
              >
                Vendor / Penyedia *
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <select
                  id="vendorSelect"
                  value={vendor}
                  onChange={(e) => setVendor(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#FF389C] focus:ring-1 focus:ring-[#FF389C]"
                >
                  {vendors.map((v) => (
                    <option key={v.id} value={v.name}>
                      {v.name} ({v.category})
                    </option>
                  ))}
                  <option value="__custom__">+ Tulis Nama Vendor Lainnya</option>
                </select>

                {vendor === '__custom__' && (
                  <input
                    type="text"
                    aria-label="Nama Vendor Kustom"
                    value={customVendor}
                    onChange={(e) => setCustomVendor(e.target.value)}
                    placeholder="Masukkan nama vendor..."
                    className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#FF389C] focus:ring-1 focus:ring-[#FF389C]"
                    required
                  />
                )}
              </div>
            </div>

            {/* Jumlah (Qty) */}
            <div>
              <label
                htmlFor="qty"
                className="block text-xs font-semibold text-[#141416] mb-1.5"
              >
                Jumlah (Qty) *
              </label>
              <input
                id="qty"
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#FF389C] focus:ring-1 focus:ring-[#FF389C]"
                required
              />
            </div>

            {/* Harga Satuan (IDR) */}
            <div>
              <label
                htmlFor="unitPrice"
                className="block text-xs font-semibold text-[#141416] mb-1.5"
              >
                Harga Satuan (IDR) *
              </label>
              <input
                id="unitPrice"
                type="number"
                min={0}
                step={1000}
                value={unitPrice}
                onChange={(e) =>
                  setUnitPrice(Math.max(0, Number(e.target.value) || 0))
                }
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#FF389C] focus:ring-1 focus:ring-[#FF389C]"
                required
              />
            </div>

            {/* Catatan */}
            <div className="sm:col-span-2 lg:col-span-4">
              <label
                htmlFor="notes"
                className="block text-xs font-semibold text-[#141416] mb-1.5"
              >
                Catatan &amp; Spesifikasi Tambahan
              </label>
              <textarea
                id="notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Cantumkan spesifikasi teknis, lokasi pengiriman, atau urgensi kebutuhan..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#FF389C] focus:ring-1 focus:ring-[#FF389C]"
              />
            </div>
          </div>

          {/* Footer Summary & Submit */}
          <div className="mt-6 pt-5 border-t border-[#E5E7EB] flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <span className="block text-xs text-[#5C5F66]">
                  Estimasi Total Nilai Pengajuan
                </span>
                <span className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#141416]">
                  {formatIDR(estimatedTotal)}
                </span>
              </div>

              <div className="h-8 w-px bg-[#E5E7EB] hidden sm:block" />

              <div>
                <span className="block text-xs text-[#5C5F66]">
                  Proyeksi Sisa Anggaran ({division})
                </span>
                <span
                  className={`font-mono tabular-nums text-sm sm:text-base font-semibold ${
                    projectedRemaining < 0
                      ? 'text-red-600'
                      : 'text-emerald-700'
                  }`}
                >
                  {formatIDR(projectedRemaining)}
                  {projectedRemaining < 0 ? ' (Melebihi Pagu)' : ' (Tersedia)'}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#FF389C] hover:bg-[#E02988] border-2 border-[#2E091D] rounded-xl pixel-box-shadow-sm active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E091D]"
            >
              {editingPR ? (
                <>
                  <Save className="w-4 h-4" />
                  <span>Simpan Perubahan PR</span>
                </>
              ) : (
                <>
                  <FilePlus2 className="w-4 h-4" />
                  <span>Ajukan &amp; Simpan PR</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
