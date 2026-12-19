'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AIDraftItem,
  CatalogItem,
  Division,
  DivisionBudget,
  PRStatus,
  ProcurementRequest,
  VendorItem,
} from '@/lib/types';
import {
  INITIAL_BUDGETS,
  INITIAL_CATALOG,
  INITIAL_PRS,
  INITIAL_VENDORS,
  generateNextPRNumber,
  getTodayISO,
} from '@/lib/seed-data';
import { Navbar } from '@/components/Navbar';
import { HeroAndAI } from '@/components/HeroAndAI';
import {
  CMSTabKey,
  FeatureCardsSection,
} from '@/components/FeatureCardsSection';
import { PRFormSection } from '@/components/PRFormSection';
import { CMSWorkspace } from '@/components/CMSWorkspace';
import { PixelMascotMini, SteppedPixelDivider } from '@/components/PixelArt';

export default function HomePage() {
  const [prs, setPrs] = useState<ProcurementRequest[]>(INITIAL_PRS);
  const [vendors, setVendors] = useState<VendorItem[]>(INITIAL_VENDORS);
  const [catalog, setCatalog] = useState<CatalogItem[]>(INITIAL_CATALOG);
  const [budgets, setBudgets] = useState<DivisionBudget[]>(INITIAL_BUDGETS);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [activeCMSTab, setActiveCMSTab] = useState<CMSTabKey>('transaksi');
  const [editingPR, setEditingPR] = useState<ProcurementRequest | null>(null);
  const [draftSeed, setDraftSeed] = useState<AIDraftItem | null>(null);
  const [catalogSeed, setCatalogSeed] = useState<CatalogItem | null>(null);
  const [formKey, setFormKey] = useState(0);

  // Load initial state from SQLite database API
  const fetchDbState = useCallback(async () => {
    try {
      const res = await fetch('/api/state', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error('Gagal memuat data dari database SQLite.');
      }
      const data = await res.json();
      if (Array.isArray(data.prs)) setPrs(data.prs);
      if (Array.isArray(data.vendors)) setVendors(data.vendors);
      if (Array.isArray(data.catalog)) setCatalog(data.catalog);
      if (Array.isArray(data.budgets)) setBudgets(data.budgets);
      setSyncError(null);
      setFormKey((k) => k + 1);
    } catch (err) {
      setSyncError(
        err instanceof Error
          ? err.message
          : 'Gagal terhubung ke database SQLite.'
      );
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchDbState();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [fetchDbState]);

  function scrollToSection(sectionId: string) {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  async function handleSaveAIDraftItems(items: AIDraftItem[]) {
    try {
      const tempList = [...prs];
      const today = getTodayISO();
      const payloadItems = items.map((item) => {
        const prNumber = generateNextPRNumber(tempList);
        const entry = {
          prNumber,
          date: today,
          requester: 'Draf AI Agent',
          division: item.division,
          category: item.category,
          itemName: item.itemName,
          vendor: item.recommendedVendor,
          qty: item.qty,
          unitPrice: item.unitPrice,
          notes: item.notes,
          status: 'Menunggu Persetujuan' as PRStatus,
        };
        tempList.unshift({ ...entry, id: `tmp-${tempList.length}` });
        return entry;
      });

      const res = await fetch('/api/prs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: payloadItems }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Gagal menyimpan draf AI.');
      if (Array.isArray(data.prs)) setPrs(data.prs);
      setSyncError(null);
      setActiveCMSTab('transaksi');
      setFormKey((k) => k + 1);
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Gagal menyimpan draf AI.'
      );
    }
  }

  function handleOpenDraftInForm(item: AIDraftItem) {
    setEditingPR(null);
    setCatalogSeed(null);
    setDraftSeed({ ...item });
    setFormKey((k) => k + 1);
    scrollToSection('ajukan-pr');
  }

  async function handleSavePR(
    data: Omit<ProcurementRequest, 'id'>,
    existingId?: string
  ) {
    try {
      const url = existingId ? `/api/prs/${encodeURIComponent(existingId)}` : '/api/prs';
      const method = existingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Gagal menyimpan data PR.');
      if (Array.isArray(json.prs)) setPrs(json.prs);
      if (existingId) setEditingPR(null);
      setSyncError(null);
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Gagal menyimpan data PR.'
      );
    }
  }

  async function handleUpdatePRStatus(id: string, status: PRStatus) {
    setPrs((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
    try {
      const res = await fetch(`/api/prs/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Gagal memperbarui status PR.');
      }
      if (Array.isArray(json.prs)) setPrs(json.prs);
      setSyncError(null);
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Gagal memperbarui status PR.'
      );
      void fetchDbState();
    }
  }

  function handleEditPR(pr: ProcurementRequest) {
    setDraftSeed(null);
    setCatalogSeed(null);
    setEditingPR(pr);
    setFormKey((k) => k + 1);
    scrollToSection('ajukan-pr');
  }

  async function handleDeletePR(id: string) {
    try {
      const res = await fetch(`/api/prs/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Gagal menghapus PR.');
      if (Array.isArray(json.prs)) setPrs(json.prs);
      if (editingPR?.id === id) setEditingPR(null);
      setSyncError(null);
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Gagal menghapus data PR.'
      );
    }
  }

  async function handleSaveVendor(
    vendorData: Omit<VendorItem, 'id'>,
    existingId?: string
  ) {
    try {
      const url = existingId
        ? `/api/vendors/${encodeURIComponent(existingId)}`
        : '/api/vendors';
      const method = existingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(vendorData),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Gagal menyimpan vendor.');
      if (Array.isArray(json.vendors)) setVendors(json.vendors);
      setSyncError(null);
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Gagal menyimpan vendor.'
      );
    }
  }

  async function handleDeleteVendor(id: string) {
    try {
      const res = await fetch(`/api/vendors/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Gagal menghapus vendor.');
      if (Array.isArray(json.vendors)) setVendors(json.vendors);
      setSyncError(null);
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Gagal menghapus vendor.'
      );
    }
  }

  async function handleSaveCatalogItem(
    itemData: Omit<CatalogItem, 'id'>,
    existingId?: string
  ) {
    try {
      const url = existingId
        ? `/api/catalog/${encodeURIComponent(existingId)}`
        : '/api/catalog';
      const method = existingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(itemData),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Gagal menyimpan item katalog.');
      }
      if (Array.isArray(json.catalog)) setCatalog(json.catalog);
      setSyncError(null);
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Gagal menyimpan item katalog.'
      );
    }
  }

  async function handleDeleteCatalogItem(id: string) {
    try {
      const res = await fetch(`/api/catalog/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Gagal menghapus item katalog.');
      }
      if (Array.isArray(json.catalog)) setCatalog(json.catalog);
      setSyncError(null);
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Gagal menghapus item katalog.'
      );
    }
  }

  function handleUseCatalogItem(item: CatalogItem) {
    setEditingPR(null);
    setDraftSeed(null);
    setCatalogSeed({ ...item });
    setFormKey((k) => k + 1);
    scrollToSection('ajukan-pr');
  }

  async function handleUpdateBudget(division: Division, limit: number) {
    try {
      const res = await fetch('/api/budgets', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ division, limit }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Gagal menyimpan pagu anggaran.');
      }
      if (Array.isArray(json.budgets)) setBudgets(json.budgets);
      setSyncError(null);
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Gagal menyimpan pagu anggaran.'
      );
    }
  }

  async function handleResetSampleData() {
    try {
      const res = await fetch('/api/reset', { method: 'POST' });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Gagal mereset data contoh.');
      }
      if (Array.isArray(json.prs)) setPrs(json.prs);
      if (Array.isArray(json.vendors)) setVendors(json.vendors);
      if (Array.isArray(json.catalog)) setCatalog(json.catalog);
      if (Array.isArray(json.budgets)) setBudgets(json.budgets);
      setEditingPR(null);
      setDraftSeed(null);
      setCatalogSeed(null);
      setSyncError(null);
      setFormKey((k) => k + 1);
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Gagal mereset data contoh.'
      );
    }
  }

  function handleFeatureSelect(target: 'ai' | CMSTabKey) {
    if (target === 'ai') {
      scrollToSection('ai-prompt');
      const input = document.getElementById('ai-procurement-input');
      input?.focus();
    } else {
      setActiveCMSTab(target);
      scrollToSection('cms-laporan');
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFC] text-[#141416]">
      <Navbar
        onNavigate={scrollToSection}
        onCreateNewPR={() => {
          setEditingPR(null);
          setDraftSeed(null);
          setCatalogSeed(null);
          setFormKey((k) => k + 1);
          scrollToSection('ajukan-pr');
        }}
      />

      {syncError && (
        <div
          role="alert"
          className="bg-red-50 border-b border-red-200 px-4 py-2.5 text-center text-xs sm:text-sm text-red-700"
        >
          <span>{syncError}</span>{' '}
          <button
            type="button"
            onClick={() => void fetchDbState()}
            className="font-semibold underline ml-2 cursor-pointer"
          >
            Muat Ulang
          </button>
        </div>
      )}

      <main className="flex-1">
        <HeroAndAI
          vendors={vendors}
          catalog={catalog}
          onSaveDraftItems={handleSaveAIDraftItems}
          onOpenDraftInForm={handleOpenDraftInForm}
        />

        <FeatureCardsSection onSelectFeature={handleFeatureSelect} />

        <PRFormSection
          key={formKey}
          prs={prs}
          vendors={vendors}
          catalog={catalog}
          budgets={budgets}
          editingPR={editingPR}
          draftSeed={draftSeed}
          catalogSeed={catalogSeed}
          onSavePR={handleSavePR}
          onCancelEdit={() => {
            setEditingPR(null);
            setFormKey((k) => k + 1);
          }}
          onClearSeeds={() => {
            setDraftSeed(null);
            setCatalogSeed(null);
          }}
        />

        <CMSWorkspace
          activeTab={activeCMSTab}
          onTabChange={setActiveCMSTab}
          prs={prs}
          vendors={vendors}
          catalog={catalog}
          budgets={budgets}
          onUpdatePRStatus={handleUpdatePRStatus}
          onEditPR={handleEditPR}
          onDeletePR={handleDeletePR}
          onSaveVendor={handleSaveVendor}
          onDeleteVendor={handleDeleteVendor}
          onSaveCatalogItem={handleSaveCatalogItem}
          onDeleteCatalogItem={handleDeleteCatalogItem}
          onUseCatalogItem={handleUseCatalogItem}
          onUpdateBudget={handleUpdateBudget}
          onResetSampleData={handleResetSampleData}
        />
      </main>

      {/* Bottom #FF389C Block with Stepped Pixel Divider */}
      <SteppedPixelDivider
        topColor="#FAFAFC"
        bottomColor="#FF389C"
        accentColor="#FF94C8"
      />
      <footer className="bg-[#FF389C] text-white py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="p-1 bg-[#FFF0F7] rounded-lg border-2 border-[#2E091D]">
              <PixelMascotMini className="w-6 h-6" />
            </div>
            <span className="font-pixel text-xl font-bold tracking-tight text-white">
              Awsproucement
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-sm font-medium text-white/95">
            <a
              href="#beranda"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('beranda');
              }}
              className="hover:underline underline-offset-4"
            >
              Beranda
            </a>
            <a
              href="#ajukan-pr"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('ajukan-pr');
              }}
              className="hover:underline underline-offset-4"
            >
              Ajukan PR
            </a>
            <a
              href="#cms-laporan"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('cms-laporan');
              }}
              className="hover:underline underline-offset-4"
            >
              CMS &amp; Laporan
            </a>
          </div>

          <p className="text-xs sm:text-sm text-[#FFF0F7]">
            © 2026 Awsproucement · Sistem Procurement &amp; CMS (SQLite)
          </p>
        </div>
      </footer>
    </div>
  );
}
