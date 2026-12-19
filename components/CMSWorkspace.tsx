'use client';

import React, { useMemo, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Check,
} from 'lucide-react';
import {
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
import { formatIDR } from '@/lib/seed-data';
import { exportToCSV, exportToExcel } from '@/lib/export-utils';
import type { CMSTabKey } from './FeatureCardsSection';

interface CMSWorkspaceProps {
  activeTab: CMSTabKey;
  onTabChange: (tab: CMSTabKey) => void;
  prs: ProcurementRequest[];
  vendors: VendorItem[];
  catalog: CatalogItem[];
  budgets: DivisionBudget[];
  onUpdatePRStatus: (id: string, status: PRStatus) => void;
  onEditPR: (pr: ProcurementRequest) => void;
  onDeletePR: (id: string) => void;
  onSaveVendor: (vendor: Omit<VendorItem, 'id'>, existingId?: string) => void;
  onDeleteVendor: (id: string) => void;
  onSaveCatalogItem: (
    item: Omit<CatalogItem, 'id'>,
    existingId?: string
  ) => void;
  onDeleteCatalogItem: (id: string) => void;
  onUseCatalogItem: (item: CatalogItem) => void;
  onUpdateBudget: (division: Division, limit: number) => void;
  onResetSampleData: () => void;
}

const STATUS_SELECT_STYLES: Record<PRStatus, string> = {
  'Menunggu Persetujuan': 'bg-amber-50 text-amber-800 border-amber-300',
  Disetujui: 'bg-sky-50 text-sky-800 border-sky-300',
  Diproses: 'bg-[#FFF0F7] text-[#2E091D] border-[#FF94C8]',
  Selesai: 'bg-emerald-50 text-emerald-800 border-emerald-300',
};

export function CMSWorkspace({
  activeTab,
  onTabChange,
  prs,
  vendors,
  catalog,
  budgets,
  onUpdatePRStatus,
  onEditPR,
  onDeletePR,
  onSaveVendor,
  onDeleteVendor,
  onSaveCatalogItem,
  onDeleteCatalogItem,
  onUseCatalogItem,
  onUpdateBudget,
  onResetSampleData,
}: CMSWorkspaceProps) {
  // Transaction filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDivision, setFilterDivision] = useState<'Semua' | Division>(
    'Semua'
  );
  const [filterStatus, setFilterStatus] = useState<'Semua' | PRStatus>('Semua');
  const [confirmDeletePRId, setConfirmDeletePRId] = useState<string | null>(
    null
  );
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // Vendor form state
  const [editingVendorId, setEditingVendorId] = useState<string | null>(null);
  const [vendorName, setVendorName] = useState('');
  const [vendorCategory, setVendorCategory] =
    useState<Category>('Perangkat Keras');
  const [vendorContact, setVendorContact] = useState('');
  const [vendorSla, setVendorSla] = useState('3 Hari Kerja');
  const [confirmDeleteVendorId, setConfirmDeleteVendorId] = useState<
    string | null
  >(null);

  // Catalog form state
  const [editingCatalogId, setEditingCatalogId] = useState<string | null>(null);
  const [catItemName, setCatItemName] = useState('');
  const [catItemCategory, setCatItemCategory] =
    useState<Category>('Perangkat Keras');
  const [catItemPrice, setCatItemPrice] = useState<number>(0);
  const [catItemVendor, setCatItemVendor] = useState(vendors[0]?.name || '');
  const [catItemUnit, setCatItemUnit] = useState('Unit');
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState<string | null>(
    null
  );

  // Budget draft edits
  const [budgetEdits, setBudgetEdits] = useState<Record<string, number>>({});
  const [savedBudgetDiv, setSavedBudgetDiv] = useState<string | null>(null);

  const filteredPRs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return prs.filter((pr) => {
      const matchDiv =
        filterDivision === 'Semua' || pr.division === filterDivision;
      const matchStatus =
        filterStatus === 'Semua' || pr.status === filterStatus;
      const matchSearch =
        !q ||
        pr.prNumber.toLowerCase().includes(q) ||
        pr.itemName.toLowerCase().includes(q) ||
        pr.requester.toLowerCase().includes(q) ||
        pr.vendor.toLowerCase().includes(q);
      return matchDiv && matchStatus && matchSearch;
    });
  }, [prs, searchQuery, filterDivision, filterStatus]);

  const totalAllValue = useMemo(
    () => prs.reduce((s, p) => s + p.qty * p.unitPrice, 0),
    [prs]
  );
  const totalFilteredValue = useMemo(
    () => filteredPRs.reduce((s, p) => s + p.qty * p.unitPrice, 0),
    [filteredPRs]
  );
  const pendingCount = useMemo(
    () => prs.filter((p) => p.status === 'Menunggu Persetujuan').length,
    [prs]
  );
  const totalBudgetLimit = useMemo(
    () => budgets.reduce((s, b) => s + b.limit, 0),
    [budgets]
  );

  function handleVendorSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!vendorName.trim()) return;
    onSaveVendor(
      {
        name: vendorName.trim(),
        category: vendorCategory,
        contact: vendorContact.trim() || '-',
        sla: vendorSla.trim() || '3 Hari Kerja',
      },
      editingVendorId || undefined
    );
    setEditingVendorId(null);
    setVendorName('');
    setVendorContact('');
    setVendorSla('3 Hari Kerja');
  }

  function startEditVendor(v: VendorItem) {
    setEditingVendorId(v.id);
    setVendorName(v.name);
    setVendorCategory(v.category);
    setVendorContact(v.contact);
    setVendorSla(v.sla);
  }

  function handleCatalogSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!catItemName.trim()) return;
    onSaveCatalogItem(
      {
        name: catItemName.trim(),
        category: catItemCategory,
        estimatedPrice: Math.max(0, Number(catItemPrice) || 0),
        defaultVendor: catItemVendor || vendors[0]?.name || 'Vendor Umum',
        unit: catItemUnit.trim() || 'Unit',
      },
      editingCatalogId || undefined
    );
    setEditingCatalogId(null);
    setCatItemName('');
    setCatItemPrice(0);
    setCatItemUnit('Unit');
  }

  function startEditCatalog(c: CatalogItem) {
    setEditingCatalogId(c.id);
    setCatItemName(c.name);
    setCatItemCategory(c.category);
    setCatItemPrice(c.estimatedPrice);
    setCatItemVendor(c.defaultVendor);
    setCatItemUnit(c.unit);
  }

  return (
    <section
      id="cms-laporan"
      className="py-12 sm:py-16 px-4 sm:px-6 bg-[#FAFAFC] border-t border-[#E5E7EB]"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header & Export Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-pixel text-2xl sm:text-3xl font-bold text-[#141416]">
              CMS Awsproucement &amp; Laporan
            </h2>
            <p className="mt-1 text-sm sm:text-base text-[#5C5F66]">
              Kelola transaksi pengadaan, direktori vendor &amp; katalog, pagu
              anggaran divisi, serta export laporan Excel multi-sheet.
            </p>
          </div>

          <div className="flex flex-wrap lg:flex-nowrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                exportToExcel(filteredPRs, prs, budgets, vendors, catalog)
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#FF389C] hover:bg-[#E02988] border-2 border-[#2E091D] rounded-xl pixel-box-shadow-sm active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0" />
              <span>Export Excel (.xlsx)</span>
            </button>

            <button
              type="button"
              onClick={() => exportToCSV(filteredPRs)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#141416] bg-white hover:bg-[#FFF0F7] border border-[#E5E7EB] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>Export CSV</span>
            </button>

            {!confirmResetOpen ? (
              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium text-[#5C5F66] bg-white hover:text-[#141416] border border-[#E5E7EB] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>Reset Data Contoh</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#FFF0F7] border border-[#FF94C8] rounded-xl text-xs">
                <span className="font-medium text-[#2E091D]">
                  Reset ke data contoh?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onResetSampleData();
                    setConfirmResetOpen(false);
                  }}
                  className="px-2.5 py-1 font-semibold text-white bg-[#FF389C] rounded-lg cursor-pointer"
                >
                  Ya, Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetOpen(false)}
                  className="px-2 py-1 font-medium text-[#5C5F66] hover:text-[#141416] cursor-pointer"
                >
                  Batal
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Clean 4-Metric Summary Strip */}
        <div className="mt-6 bg-white border border-[#E5E7EB] rounded-2xl grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E7EB]">
          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-[#5C5F66]">
              Total Transaksi PR/PO
            </p>
            <p className="mt-1 font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#141416]">
              {prs.length}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-[#5C5F66]">
              Total Nilai Pengadaan
            </p>
            <p className="mt-1 font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#141416]">
              {formatIDR(totalAllValue)}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-[#5C5F66]">
              Menunggu Persetujuan
            </p>
            <p className="mt-1 font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#FF389C]">
              {pendingCount} Pengajuan
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-[#5C5F66]">
              Total Sisa Pagu Anggaran
            </p>
            <p className="mt-1 font-mono tabular-nums text-xl sm:text-2xl font-bold text-emerald-700">
              {formatIDR(totalBudgetLimit - totalAllValue)}
            </p>
          </div>
        </div>

        {/* CMS Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Tab CMS Awsproucement"
          className="mt-6 flex flex-wrap items-center gap-2 border-b border-[#E5E7EB] pb-3"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'transaksi'}
            onClick={() => onTabChange('transaksi')}
            className={`px-4 py-2 text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'transaksi'
                ? 'bg-[#2E091D] text-white'
                : 'bg-white text-[#5C5F66] hover:text-[#141416] border border-[#E5E7EB]'
            }`}
          >
            1. Kelola Transaksi PR/PO
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'katalog'}
            onClick={() => onTabChange('katalog')}
            className={`px-4 py-2 text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'katalog'
                ? 'bg-[#2E091D] text-white'
                : 'bg-white text-[#5C5F66] hover:text-[#141416] border border-[#E5E7EB]'
            }`}
          >
            2. Kelola Katalog &amp; Vendor
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'anggaran'}
            onClick={() => onTabChange('anggaran')}
            className={`px-4 py-2 text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'anggaran'
                ? 'bg-[#2E091D] text-white'
                : 'bg-white text-[#5C5F66] hover:text-[#141416] border border-[#E5E7EB]'
            }`}
          >
            3. Pengaturan Anggaran Divisi
          </button>
        </div>

        {/* TAB 1: KELOLA TRANSAKSI PR/PO */}
        {activeTab === 'transaksi' && (
          <div className="mt-5">
            {/* Search & Filter Controls */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#5C5F66] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nomor PR, nama barang, pemohon, atau vendor..."
                  aria-label="Cari transaksi PR/PO"
                  className="w-full pl-10 pr-4 py-2 text-sm bg-[#FAFAFC] border border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#FF389C]"
                />
              </div>

              <select
                aria-label="Filter Divisi"
                value={filterDivision}
                onChange={(e) =>
                  setFilterDivision(e.target.value as 'Semua' | Division)
                }
                className="px-3.5 py-2 text-sm bg-[#FAFAFC] border border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#FF389C]"
              >
                <option value="Semua">Semua Divisi</option>
                {DIVISIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter Status"
                value={filterStatus}
                onChange={(e) =>
                  setFilterStatus(e.target.value as 'Semua' | PRStatus)
                }
                className="px-3.5 py-2 text-sm bg-[#FAFAFC] border border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#FF389C]"
              >
                <option value="Semua">Semua Status</option>
                {PR_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              {(searchQuery ||
                filterDivision !== 'Semua' ||
                filterStatus !== 'Semua') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setFilterDivision('Semua');
                    setFilterStatus('Semua');
                  }}
                  className="px-3 py-2 text-xs font-semibold text-[#FF389C] hover:underline cursor-pointer whitespace-nowrap"
                >
                  Reset Filter
                </button>
              )}
            </div>

            {/* Transactions Table */}
            <div className="mt-4 bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden">
              {filteredPRs.length === 0 ? (
                <div className="p-10 text-center">
                  <p className="font-semibold text-[#141416]">
                    Tidak ada transaksi PR/PO yang sesuai filter.
                  </p>
                  <p className="mt-1 text-sm text-[#5C5F66]">
                    Ubah kata kunci pencarian atau tambahkan pengajuan baru di
                    atas.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E5E7EB] bg-[#FAFAFC] text-xs font-semibold text-[#5C5F66]">
                        <th className="py-3 px-4 whitespace-nowrap">
                          No. PR &amp; Tanggal
                        </th>
                        <th className="py-3 px-4 whitespace-nowrap">
                          Pemohon &amp; Divisi
                        </th>
                        <th className="py-3 px-4">Barang / Jasa</th>
                        <th className="py-3 px-4">Vendor</th>
                        <th className="py-3 px-4 text-right whitespace-nowrap">
                          Qty × Satuan
                        </th>
                        <th className="py-3 px-4 text-right whitespace-nowrap">
                          Total (IDR)
                        </th>
                        <th className="py-3 px-4 whitespace-nowrap">Status</th>
                        <th className="py-3 px-4 text-right whitespace-nowrap">
                          Aksi
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB] text-sm">
                      {filteredPRs.map((pr) => (
                        <tr
                          key={pr.id}
                          className="hover:bg-[#FFF0F7]/40 transition-colors"
                        >
                          <td className="py-3.5 px-4 align-top whitespace-nowrap">
                            <div className="font-mono font-semibold text-[#141416]">
                              {pr.prNumber}
                            </div>
                            <div className="font-mono text-xs text-[#5C5F66]">
                              {pr.date}
                            </div>
                          </td>

                          <td className="py-3.5 px-4 align-top whitespace-nowrap">
                            <div className="font-medium text-[#141416]">
                              {pr.requester}
                            </div>
                            <div className="text-xs text-[#5C5F66]">
                              {pr.division}
                            </div>
                          </td>

                          <td className="py-3.5 px-4 align-top min-w-[200px] max-w-[280px]">
                            <div className="font-semibold text-[#141416]">
                              {pr.itemName}
                            </div>
                            <div className="text-xs text-[#5C5F66] mt-0.5">
                              {pr.category}
                              {pr.notes ? ` · ${pr.notes}` : ''}
                            </div>
                          </td>

                          <td className="py-3.5 px-4 align-top min-w-[160px]">
                            <span className="text-[#141416]">{pr.vendor}</span>
                          </td>

                          <td className="py-3.5 px-4 align-top text-right font-mono tabular-nums whitespace-nowrap">
                            <div className="text-[#141416]">{pr.qty} unit</div>
                            <div className="text-xs text-[#5C5F66]">
                              {formatIDR(pr.unitPrice)}
                            </div>
                          </td>

                          <td className="py-3.5 px-4 align-top text-right font-mono tabular-nums font-bold text-[#141416] whitespace-nowrap">
                            {formatIDR(pr.qty * pr.unitPrice)}
                          </td>

                          <td className="py-3.5 px-4 align-top whitespace-nowrap">
                            <select
                              aria-label={`Ubah status ${pr.prNumber}`}
                              value={pr.status}
                              onChange={(e) =>
                                onUpdatePRStatus(
                                  pr.id,
                                  e.target.value as PRStatus
                                )
                              }
                              className={`px-2.5 py-1.5 text-xs font-semibold border rounded-lg cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FF389C] ${STATUS_SELECT_STYLES[pr.status]}`}
                            >
                              {PR_STATUSES.map((st) => (
                                <option
                                  key={st}
                                  value={st}
                                  className="bg-white text-[#141416]"
                                >
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>

                          <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                            {confirmDeletePRId === pr.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeletePR(pr.id);
                                    setConfirmDeletePRId(null);
                                  }}
                                  className="px-2 py-1 text-xs font-semibold text-white bg-red-600 rounded-md cursor-pointer"
                                >
                                  Hapus
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeletePRId(null)}
                                  className="px-2 py-1 text-xs text-[#5C5F66] hover:text-[#141416] cursor-pointer"
                                >
                                  Batal
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => onEditPR(pr)}
                                  title="Edit transaksi"
                                  aria-label={`Edit ${pr.prNumber}`}
                                  className="p-1.5 text-[#5C5F66] hover:text-[#FF389C] rounded-lg hover:bg-[#FFF0F7] transition-colors cursor-pointer"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeletePRId(pr.id)}
                                  title="Hapus transaksi"
                                  aria-label={`Hapus ${pr.prNumber}`}
                                  className="p-1.5 text-[#5C5F66] hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Table Footer Summary */}
              <div className="px-4 py-3.5 bg-[#FAFAFC] border-t border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                <span className="text-[#5C5F66]">
                  Menampilkan{' '}
                  <strong className="font-mono tabular-nums text-[#141416]">
                    {filteredPRs.length}
                  </strong>{' '}
                  dari{' '}
                  <strong className="font-mono tabular-nums text-[#141416]">
                    {prs.length}
                  </strong>{' '}
                  transaksi PR/PO
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[#5C5F66]">
                    Total Nilai Terfilter:
                  </span>
                  <span className="font-mono tabular-nums font-bold text-base text-[#FF389C]">
                    {formatIDR(totalFilteredValue)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: KELOLA KATALOG & VENDOR */}
        {activeTab === 'katalog' && (
          <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Vendor Management */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 sm:p-6">
              <h3 className="font-pixel text-xl font-bold text-[#141416]">
                Daftar Vendor Resmi
              </h3>
              <p className="text-xs sm:text-sm text-[#5C5F66] mt-0.5">
                Vendor yang ditambahkan di sini otomatis tersedia pada pilihan
                form PR dan rekomendasi AI.
              </p>

              <form
                onSubmit={handleVendorSubmit}
                className="mt-4 p-4 bg-[#FAFAFC] border border-[#E5E7EB] rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#141416] mb-1">
                    Nama Vendor *
                  </label>
                  <input
                    type="text"
                    value={vendorName}
                    onChange={(e) => setVendorName(e.target.value)}
                    placeholder="Contoh: PT Maju Teknologi Indonesia"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#FF389C]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#141416] mb-1">
                    Kategori
                  </label>
                  <select
                    value={vendorCategory}
                    onChange={(e) =>
                      setVendorCategory(e.target.value as Category)
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#FF389C]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#141416] mb-1">
                    SLA Pengiriman
                  </label>
                  <input
                    type="text"
                    value={vendorSla}
                    onChange={(e) => setVendorSla(e.target.value)}
                    placeholder="3 Hari Kerja"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#FF389C]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#141416] mb-1">
                    Kontak (Email / Telepon)
                  </label>
                  <input
                    type="text"
                    value={vendorContact}
                    onChange={(e) => setVendorContact(e.target.value)}
                    placeholder="sales@vendor.co.id · 021-555-xxxx"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#FF389C]"
                  />
                </div>
                <div className="sm:col-span-2 flex items-center justify-end gap-2">
                  {editingVendorId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingVendorId(null);
                        setVendorName('');
                        setVendorContact('');
                      }}
                      className="px-3 py-1.5 text-xs font-medium text-[#5C5F66] hover:text-[#141416] cursor-pointer"
                    >
                      Batal
                    </button>
                  )}
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#FF389C] hover:bg-[#E02988] border border-[#2E091D] rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>
                      {editingVendorId ? 'Perbarui Vendor' : 'Tambah Vendor'}
                    </span>
                  </button>
                </div>
              </form>

              <div className="mt-4 divide-y divide-[#E5E7EB]">
                {vendors.map((v) => (
                  <div
                    key={v.id}
                    className="py-3 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-[#141416]">
                        {v.name}
                      </div>
                      <div className="text-xs text-[#5C5F66] mt-0.5">
                        {v.category} · SLA: {v.sla}
                      </div>
                      <div className="text-xs text-[#5C5F66] mt-0.5">
                        {v.contact}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {confirmDeleteVendorId === v.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteVendor(v.id);
                              setConfirmDeleteVendorId(null);
                            }}
                            className="px-2 py-1 text-xs font-semibold text-white bg-red-600 rounded cursor-pointer"
                          >
                            Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteVendorId(null)}
                            className="px-2 py-1 text-xs text-[#5C5F66] cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => startEditVendor(v)}
                            aria-label={`Edit vendor ${v.name}`}
                            className="p-1.5 text-[#5C5F66] hover:text-[#FF389C] rounded-lg hover:bg-[#FFF0F7] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteVendorId(v.id)}
                            aria-label={`Hapus vendor ${v.name}`}
                            className="p-1.5 text-[#5C5F66] hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Standard Catalog Management */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 sm:p-6">
              <h3 className="font-pixel text-xl font-bold text-[#141416]">
                Katalog Barang &amp; Jasa Standar
              </h3>
              <p className="text-xs sm:text-sm text-[#5C5F66] mt-0.5">
                Standarisasi harga dan vendor acuan agar pengajuan PR lebih
                konsisten.
              </p>

              <form
                onSubmit={handleCatalogSubmit}
                className="mt-4 p-4 bg-[#FAFAFC] border border-[#E5E7EB] rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#141416] mb-1">
                    Nama Item Katalog *
                  </label>
                  <input
                    type="text"
                    value={catItemName}
                    onChange={(e) => setCatItemName(e.target.value)}
                    placeholder="Contoh: Monitor IPS 27 inci"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#FF389C]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#141416] mb-1">
                    Kategori
                  </label>
                  <select
                    value={catItemCategory}
                    onChange={(e) =>
                      setCatItemCategory(e.target.value as Category)
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#FF389C]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#141416] mb-1">
                    Satuan
                  </label>
                  <input
                    type="text"
                    value={catItemUnit}
                    onChange={(e) => setCatItemUnit(e.target.value)}
                    placeholder="Unit / Paket / Lisensi"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#FF389C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#141416] mb-1">
                    Harga Estimasi (IDR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={catItemPrice}
                    onChange={(e) =>
                      setCatItemPrice(Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#FF389C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#141416] mb-1">
                    Vendor Default
                  </label>
                  <select
                    value={catItemVendor}
                    onChange={(e) => setCatItemVendor(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#FF389C]"
                  >
                    {vendors.map((v) => (
                      <option key={v.id} value={v.name}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2 flex items-center justify-end gap-2">
                  {editingCatalogId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatalogId(null);
                        setCatItemName('');
                        setCatItemPrice(0);
                      }}
                      className="px-3 py-1.5 text-xs font-medium text-[#5C5F66] hover:text-[#141416] cursor-pointer"
                    >
                      Batal
                    </button>
                  )}
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#FF389C] hover:bg-[#E02988] border border-[#2E091D] rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>
                      {editingCatalogId
                        ? 'Perbarui Item Katalog'
                        : 'Tambah Item Katalog'}
                    </span>
                  </button>
                </div>
              </form>

              <div className="mt-4 divide-y divide-[#E5E7EB]">
                {catalog.map((c) => (
                  <div
                    key={c.id}
                    className="py-3 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-[#141416]">
                        {c.name}
                      </div>
                      <div className="text-xs text-[#5C5F66] mt-0.5">
                        {c.category} · {c.defaultVendor}
                      </div>
                      <div className="font-mono tabular-nums text-xs font-semibold text-[#FF389C] mt-0.5">
                        {formatIDR(c.estimatedPrice)} / {c.unit}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onUseCatalogItem(c)}
                        className="px-2.5 py-1 text-xs font-semibold text-[#2E091D] bg-[#FFF0F7] hover:bg-[#FFE0EF] border border-[#FF94C8] rounded-lg cursor-pointer whitespace-nowrap"
                      >
                        Pakai di Form
                      </button>
                      {confirmDeleteCatId === c.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteCatalogItem(c.id);
                              setConfirmDeleteCatId(null);
                            }}
                            className="px-2 py-1 text-xs font-semibold text-white bg-red-600 rounded cursor-pointer"
                          >
                            Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteCatId(null)}
                            className="px-2 py-1 text-xs text-[#5C5F66] cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => startEditCatalog(c)}
                            aria-label={`Edit katalog ${c.name}`}
                            className="p-1.5 text-[#5C5F66] hover:text-[#FF389C] rounded-lg hover:bg-[#FFF0F7] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteCatId(c.id)}
                            aria-label={`Hapus katalog ${c.name}`}
                            className="p-1.5 text-[#5C5F66] hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PENGATURAN ANGGARAN DIVISI */}
        {activeTab === 'anggaran' && (
          <div className="mt-5 bg-white border border-[#E5E7EB] rounded-2xl p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#E5E7EB]">
              <div>
                <h3 className="font-pixel text-xl font-bold text-[#141416]">
                  Pagu &amp; Realisasi Anggaran Divisi
                </h3>
                <p className="text-xs sm:text-sm text-[#5C5F66] mt-0.5">
                  Atur batas pagu anggaran tiap divisi. Realisasi dihitung
                  otomatis dari seluruh transaksi PR/PO aktif.
                </p>
              </div>
              <div className="font-mono tabular-nums text-sm font-semibold text-[#141416]">
                Total Pagu: {formatIDR(totalBudgetLimit)}
              </div>
            </div>

            <div className="divide-y divide-[#E5E7EB]">
              {DIVISIONS.map((div) => {
                const currentLimit =
                  budgets.find((b) => b.division === div)?.limit ?? 0;
                const editedVal =
                  budgetEdits[div] !== undefined
                    ? budgetEdits[div]
                    : currentLimit;
                const spent = prs
                  .filter((p) => p.division === div)
                  .reduce((s, p) => s + p.qty * p.unitPrice, 0);
                const pct =
                  currentLimit > 0
                    ? Math.min(100, (spent / currentLimit) * 100)
                    : 100;
                const rawPct =
                  currentLimit > 0 ? (spent / currentLimit) * 100 : 0;
                const remaining = currentLimit - spent;

                const statusLabel =
                  remaining < 0
                    ? 'Melebihi Pagu'
                    : rawPct >= 80
                      ? 'Mendekati Batas'
                      : 'Anggaran Aman';

                const barColor =
                  remaining < 0
                    ? 'bg-red-600'
                    : rawPct >= 80
                      ? 'bg-amber-500'
                      : 'bg-[#FF389C]';

                const statusTextColor =
                  remaining < 0
                    ? 'text-red-700'
                    : rawPct >= 80
                      ? 'text-amber-700'
                      : 'text-emerald-700';

                return (
                  <div
                    key={div}
                    className="py-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
                  >
                    <div className="lg:col-span-3">
                      <div className="font-bold text-[#141416]">{div}</div>
                      <div
                        className={`text-xs font-semibold mt-0.5 ${statusTextColor}`}
                      >
                        {statusLabel} ({rawPct.toFixed(1)}% terpakai)
                      </div>
                    </div>

                    <div className="lg:col-span-5">
                      <div className="flex items-center justify-between text-xs font-mono tabular-nums mb-1.5">
                        <span className="text-[#5C5F66]">
                          Terpakai: {formatIDR(spent)}
                        </span>
                        <span
                          className={
                            remaining < 0
                              ? 'text-red-600 font-semibold'
                              : 'text-[#141416] font-semibold'
                          }
                        >
                          Sisa: {formatIDR(remaining)}
                        </span>
                      </div>
                      <div className="w-full h-3 bg-[#FFF0F7] border border-[#E5E7EB] rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${barColor}`}
                          style={{ width: `${Math.max(2, pct)}%` }}
                        />
                      </div>
                    </div>

                    <div className="lg:col-span-4 flex items-center justify-end gap-2">
                      <div className="flex-1">
                        <label
                          htmlFor={`budget-${div}`}
                          className="sr-only"
                        >
                          Pagu Anggaran {div}
                        </label>
                        <input
                          id={`budget-${div}`}
                          type="number"
                          min={0}
                          step={500000}
                          value={editedVal}
                          onChange={(e) =>
                            setBudgetEdits((prev) => ({
                              ...prev,
                              [div]: Math.max(0, Number(e.target.value) || 0),
                            }))
                          }
                          className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAFAFC] border border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#FF389C]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateBudget(div, editedVal);
                          setSavedBudgetDiv(div);
                          setTimeout(() => setSavedBudgetDiv(null), 2000);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#2E091D] hover:bg-[#FF389C] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {savedBudgetDiv === div ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Tersimpan</span>
                          </>
                        ) : (
                          <span>Simpan Pagu</span>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
