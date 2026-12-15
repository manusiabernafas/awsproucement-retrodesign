import {
  CatalogItem,
  DivisionBudget,
  ProcurementRequest,
  VendorItem,
} from './types';

export const INITIAL_VENDORS: VendorItem[] = [
  {
    id: 'vnd-1',
    name: 'PT Sinar Teknologi Nusantara',
    category: 'Perangkat Keras',
    contact: 'sales@sinartek.co.id · 021-555-0142',
    sla: '3 Hari Kerja',
  },
  {
    id: 'vnd-2',
    name: 'CV Karya Ergonomis Mandiri',
    category: 'ATK & Perlengkapan',
    contact: 'order@karyaergo.id · 021-555-0189',
    sla: '4 Hari Kerja',
  },
  {
    id: 'vnd-3',
    name: 'PT Solusi Cloud Indonesia',
    category: 'Software & Lisensi',
    contact: 'enterprise@solusicloud.id · 021-555-0211',
    sla: '1 Hari Kerja',
  },
  {
    id: 'vnd-4',
    name: 'UD Stationery Jaya',
    category: 'ATK & Perlengkapan',
    contact: 'halo@stationeryjaya.co.id · 021-555-0277',
    sla: '2 Hari Kerja',
  },
  {
    id: 'vnd-5',
    name: 'PT Kreatif Media Utama',
    category: 'Jasa & Vendor',
    contact: 'produksi@kreatifmedia.id · 021-555-0334',
    sla: '7 Hari Kerja',
  },
  {
    id: 'vnd-6',
    name: 'PT Sentosa Infrastruktur Digital',
    category: 'Jasa & Vendor',
    contact: 'support@sentosadigital.id · 021-555-0408',
    sla: '5 Hari Kerja',
  },
];

export const INITIAL_CATALOG: CatalogItem[] = [
  {
    id: 'cat-1',
    name: 'Laptop Workstation Pro 14" (16GB/512GB)',
    category: 'Perangkat Keras',
    estimatedPrice: 18500000,
    defaultVendor: 'PT Sinar Teknologi Nusantara',
    unit: 'Unit',
  },
  {
    id: 'cat-2',
    name: 'Monitor IPS 27" QHD USB-C',
    category: 'Perangkat Keras',
    estimatedPrice: 3650000,
    defaultVendor: 'PT Sinar Teknologi Nusantara',
    unit: 'Unit',
  },
  {
    id: 'cat-3',
    name: 'Kursi Kerja Ergonomis Mesh High-Back',
    category: 'ATK & Perlengkapan',
    estimatedPrice: 1950000,
    defaultVendor: 'CV Karya Ergonomis Mandiri',
    unit: 'Unit',
  },
  {
    id: 'cat-4',
    name: 'Meja Kerja Standing Desk 140cm',
    category: 'ATK & Perlengkapan',
    estimatedPrice: 3400000,
    defaultVendor: 'CV Karya Ergonomis Mandiri',
    unit: 'Unit',
  },
  {
    id: 'cat-5',
    name: 'Lisensi Kolaborasi Desain & Workspace (Tahunan)',
    category: 'Software & Lisensi',
    estimatedPrice: 2400000,
    defaultVendor: 'PT Solusi Cloud Indonesia',
    unit: 'Lisensi',
  },
  {
    id: 'cat-6',
    name: 'Paket Kertas A4 80gr & Tinta Printer Kantor',
    category: 'ATK & Perlengkapan',
    estimatedPrice: 485000,
    defaultVendor: 'UD Stationery Jaya',
    unit: 'Paket',
  },
  {
    id: 'cat-7',
    name: 'Jasa Produksi Video & Materi Kampanye Produk',
    category: 'Jasa & Vendor',
    estimatedPrice: 14500000,
    defaultVendor: 'PT Kreatif Media Utama',
    unit: 'Proyek',
  },
  {
    id: 'cat-8',
    name: 'Audit Keamanan Jaringan & Pemeliharaan Server',
    category: 'Jasa & Vendor',
    estimatedPrice: 12000000,
    defaultVendor: 'PT Sentosa Infrastruktur Digital',
    unit: 'Paket',
  },
];

export const INITIAL_BUDGETS: DivisionBudget[] = [
  { division: 'IT & Infrastruktur', limit: 150000000 },
  { division: 'Operasional', limit: 95000000 },
  { division: 'Pemasaran', limit: 75000000 },
  { division: 'HR & Umum', limit: 50000000 },
  { division: 'Keuangan', limit: 45000000 },
];

export const INITIAL_PRS: ProcurementRequest[] = [
  {
    id: 'pr-1',
    prNumber: 'AWS-PR-001',
    date: '2026-12-01',
    requester: 'Raka Pratama',
    division: 'IT & Infrastruktur',
    category: 'Perangkat Keras',
    itemName: 'Laptop Workstation Pro 14" (16GB/512GB)',
    vendor: 'PT Sinar Teknologi Nusantara',
    qty: 4,
    unitPrice: 18500000,
    notes: 'Pengadaan laptop untuk 4 engineer baru kuartal ini.',
    status: 'Selesai',
  },
  {
    id: 'pr-2',
    prNumber: 'AWS-PR-002',
    date: '2026-12-03',
    requester: 'Nadia Kusuma',
    division: 'Operasional',
    category: 'ATK & Perlengkapan',
    itemName: 'Kursi Kerja Ergonomis Mesh High-Back',
    vendor: 'CV Karya Ergonomis Mandiri',
    qty: 12,
    unitPrice: 1950000,
    notes: 'Peremajaan kursi kerja ruang operasional lantai 3.',
    status: 'Diproses',
  },
  {
    id: 'pr-3',
    prNumber: 'AWS-PR-003',
    date: '2026-12-05',
    requester: 'Dimas Aditya',
    division: 'Pemasaran',
    category: 'Software & Lisensi',
    itemName: 'Lisensi Kolaborasi Desain & Workspace (Tahunan)',
    vendor: 'PT Solusi Cloud Indonesia',
    qty: 8,
    unitPrice: 2400000,
    notes: 'Perpanjangan lisensi tahunan tim desain dan konten.',
    status: 'Disetujui',
  },
  {
    id: 'pr-4',
    prNumber: 'AWS-PR-004',
    date: '2026-12-07',
    requester: 'Siti Rahmawati',
    division: 'HR & Umum',
    category: 'ATK & Perlengkapan',
    itemName: 'Paket Kertas A4 80gr & Tinta Printer Kantor',
    vendor: 'UD Stationery Jaya',
    qty: 15,
    unitPrice: 485000,
    notes: 'Stok kebutuhan cetak dokumen onboarding karyawan.',
    status: 'Selesai',
  },
  {
    id: 'pr-5',
    prNumber: 'AWS-PR-005',
    date: '2026-12-10',
    requester: 'Budi Santoso',
    division: 'Keuangan',
    category: 'Software & Lisensi',
    estimatedOrBlank: undefined,
    itemName: 'Lisensi Sistem Rekonsiliasi Pajak & Akuntansi',
    vendor: 'PT Solusi Cloud Indonesia',
    qty: 5,
    unitPrice: 3200000,
    notes: 'Penambahan seat untuk tim audit internal akhir tahun.',
    status: 'Menunggu Persetujuan',
  } as ProcurementRequest,
  {
    id: 'pr-6',
    prNumber: 'AWS-PR-006',
    date: '2026-12-12',
    requester: 'Tari Wulandari',
    division: 'Pemasaran',
    category: 'Jasa & Vendor',
    itemName: 'Jasa Produksi Video & Materi Kampanye Produk',
    vendor: 'PT Kreatif Media Utama',
    qty: 1,
    unitPrice: 14500000,
    notes: 'Materi peluncuran produk Q1 termasuk revisi minor.',
    status: 'Menunggu Persetujuan',
  },
  {
    id: 'pr-7',
    prNumber: 'AWS-PR-007',
    date: '2026-12-14',
    requester: 'Bagas Mahendra',
    division: 'Operasional',
    category: 'Perangkat Keras',
    itemName: 'Monitor IPS 27" QHD USB-C',
    vendor: 'PT Sinar Teknologi Nusantara',
    qty: 6,
    unitPrice: 3650000,
    notes: 'Monitor tambahan untuk stasiun kerja tim logistik.',
    status: 'Disetujui',
  },
];

export function formatIDR(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function generateNextPRNumber(prs: ProcurementRequest[]): string {
  let maxNum = 0;
  for (const pr of prs) {
    const match = pr.prNumber.match(/(\d+)$/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNum) maxNum = num;
    }
  }
  return `AWS-PR-${String(maxNum + 1).padStart(3, '0')}`;
}
