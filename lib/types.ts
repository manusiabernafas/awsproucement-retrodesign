export const DIVISIONS = [
  'IT & Infrastruktur',
  'Operasional',
  'Pemasaran',
  'HR & Umum',
  'Keuangan',
] as const;

export type Division = (typeof DIVISIONS)[number];

export const CATEGORIES = [
  'Perangkat Keras',
  'Software & Lisensi',
  'ATK & Perlengkapan',
  'Jasa & Vendor',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const PR_STATUSES = [
  'Menunggu Persetujuan',
  'Disetujui',
  'Diproses',
  'Selesai',
] as const;

export type PRStatus = (typeof PR_STATUSES)[number];

export interface ProcurementRequest {
  id: string;
  prNumber: string;
  date: string;
  requester: string;
  division: Division;
  category: Category;
  itemName: string;
  vendor: string;
  qty: number;
  unitPrice: number;
  notes: string;
  status: PRStatus;
}

export interface VendorItem {
  id: string;
  name: string;
  category: Category;
  contact: string;
  sla: string;
}

export interface CatalogItem {
  id: string;
  name: string;
  category: Category;
  estimatedPrice: number;
  defaultVendor: string;
  unit: string;
}

export interface DivisionBudget {
  division: Division;
  limit: number;
}

export interface AIDraftItem {
  itemName: string;
  division: Division;
  category: Category;
  qty: number;
  unitPrice: number;
  recommendedVendor: string;
  notes: string;
}

export interface AIDraftResponse {
  summary: string;
  items: AIDraftItem[];
}
