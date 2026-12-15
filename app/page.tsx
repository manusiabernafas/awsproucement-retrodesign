'use client';

import React, { useEffect, useState } from 'react';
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

const STORAGE_KEYS = {
  prs: 'awsproucement_prs_v1',
  vendors: 'awsproucement_vendors_v1',
  catalog: 'awsproucement_catalog_v1',
  budgets: 'awsproucement_budgets_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function HomePage() {
  const [prs, setPrs] = useState<ProcurementRequest[]>(INITIAL_PRS);
  const [vendors, setVendors] = useState<VendorItem[]>(INITIAL_VENDORS);
  const [catalog, setCatalog] = useState<CatalogItem[]>(INITIAL_CATALOG);
  const [budgets, setBudgets] = useState<DivisionBudget[]>(INITIAL_BUDGETS);
  const [hydrated, setHydrated] = useState(false);

  const [activeCMSTab, setActiveCMSTab] = useState<CMSTabKey>('transaksi');
  const [editingPR, setEditingPR] = useState<ProcurementRequest | null>(null);
  const [draftSeed, setDraftSeed] = useState<AIDraftItem | null>(null);
  const [catalogSeed, setCatalogSeed] = useState<CatalogItem | null>(null);
  const [formKey, setFormKey] = useState(0);

  // Hydrate from localStorage on mount without synchronous setState in effect body
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPrs(readStorage<ProcurementRequest[]>(STORAGE_KEYS.prs, INITIAL_PRS));
      setVendors(
        readStorage<VendorItem[]>(STORAGE_KEYS.vendors, INITIAL_VENDORS)
      );
      setCatalog(
        readStorage<CatalogItem[]>(STORAGE_KEYS.catalog, INITIAL_CATALOG)
      );
      setBudgets(
        readStorage<DivisionBudget[]>(STORAGE_KEYS.budgets, INITIAL_BUDGETS)
      );
      setHydrated(true);
      setFormKey((k) => k + 1);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Auto-save to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.prs, JSON.stringify(prs));
    } catch {
      // Ignore storage quota errors
    }
  }, [prs, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.vendors,
        JSON.stringify(vendors)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [vendors, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.catalog,
        JSON.stringify(catalog)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [catalog, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.budgets,
        JSON.stringify(budgets)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [budgets, hydrated]);

  function scrollToSection(sectionId: string) {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleSaveAIDraftItems(items: AIDraftItem[]) {
    setPrs((prev) => {
      const updated = [...prev];
      const today = getTodayISO();
      for (const item of items) {
        const nextPrNumber = generateNextPRNumber(updated);
        updated.unshift({
          id: `pr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          prNumber: nextPrNumber,
          date: today,
          requester: 'Draf AI Agent',
          division: item.division,
          category: item.category,
          itemName: item.itemName,
          vendor: item.recommendedVendor,
          qty: item.qty,
          unitPrice: item.unitPrice,
          notes: item.notes,
          status: 'Menunggu Persetujuan',
        });
      }
      return updated;
    });
    setActiveCMSTab('transaksi');
  }

  function handleOpenDraftInForm(item: AIDraftItem) {
    setEditingPR(null);
    setCatalogSeed(null);
    setDraftSeed({ ...item });
    setFormKey((k) => k + 1);
    scrollToSection('ajukan-pr');
  }

  function handleSavePR(
    data: Omit<ProcurementRequest, 'id'>,
    existingId?: string
  ) {
    if (existingId) {
      setPrs((prev) =>
        prev.map((p) => (p.id === existingId ? { ...data, id: existingId } : p))
      );
      setEditingPR(null);
    } else {
      const newPR: ProcurementRequest = {
        ...data,
        id: `pr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      };
      setPrs((prev) => [newPR, ...prev]);
    }
  }

  function handleUpdatePRStatus(id: string, status: PRStatus) {
    setPrs((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
  }

  function handleEditPR(pr: ProcurementRequest) {
    setDraftSeed(null);
    setCatalogSeed(null);
    setEditingPR(pr);
    setFormKey((k) => k + 1);
    scrollToSection('ajukan-pr');
  }

  function handleDeletePR(id: string) {
    setPrs((prev) => prev.filter((p) => p.id !== id));
    if (editingPR?.id === id) {
      setEditingPR(null);
    }
  }

  function handleSaveVendor(
    vendorData: Omit<VendorItem, 'id'>,
    existingId?: string
  ) {
    if (existingId) {
      setVendors((prev) =>
        prev.map((v) =>
          v.id === existingId ? { ...vendorData, id: existingId } : v
        )
      );
    } else {
      setVendors((prev) => [
        ...prev,
        {
          ...vendorData,
          id: `vnd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        },
      ]);
    }
  }

  function handleDeleteVendor(id: string) {
    setVendors((prev) => prev.filter((v) => v.id !== id));
  }

  function handleSaveCatalogItem(
    itemData: Omit<CatalogItem, 'id'>,
    existingId?: string
  ) {
    if (existingId) {
      setCatalog((prev) =>
        prev.map((c) =>
          c.id === existingId ? { ...itemData, id: existingId } : c
        )
      );
    } else {
      setCatalog((prev) => [
        ...prev,
        {
          ...itemData,
          id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        },
      ]);
    }
  }

  function handleDeleteCatalogItem(id: string) {
    setCatalog((prev) => prev.filter((c) => c.id !== id));
  }

  function handleUseCatalogItem(item: CatalogItem) {
    setEditingPR(null);
    setDraftSeed(null);
    setCatalogSeed({ ...item });
    setFormKey((k) => k + 1);
    scrollToSection('ajukan-pr');
  }

  function handleUpdateBudget(division: Division, limit: number) {
    setBudgets((prev) =>
      prev.map((b) => (b.division === division ? { ...b, limit } : b))
    );
  }

  function handleResetSampleData() {
    setPrs(INITIAL_PRS);
    setVendors(INITIAL_VENDORS);
    setCatalog(INITIAL_CATALOG);
    setBudgets(INITIAL_BUDGETS);
    setEditingPR(null);
    setDraftSeed(null);
    setCatalogSeed(null);
    setFormKey((k) => k + 1);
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
          scrollToSection('ajukan-pr');
        }}
      />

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
          onCancelEdit={() => setEditingPR(null)}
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
            © 2026 Awsproucement · Sistem Procurement &amp; CMS
          </p>
        </div>
      </footer>
    </div>
  );
}
