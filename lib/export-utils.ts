import * as XLSX from 'xlsx';
import {
  CatalogItem,
  DIVISIONS,
  DivisionBudget,
  ProcurementRequest,
  VendorItem,
} from './types';
import { getTodayISO } from './seed-data';

export function exportToExcel(
  filteredPRs: ProcurementRequest[],
  allPRs: ProcurementRequest[],
  budgets: DivisionBudget[],
  vendors: VendorItem[],
  catalog: CatalogItem[]
) {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Data_Pengadaan (filtered transactions)
  const sheet1Rows = filteredPRs.map((pr) => ({
    'Nomor PR/PO': pr.prNumber,
    Tanggal: pr.date,
    'Nama Pemohon': pr.requester,
    Divisi: pr.division,
    Kategori: pr.category,
    'Nama Barang/Jasa': pr.itemName,
    Vendor: pr.vendor,
    'Jumlah (Qty)': pr.qty,
    'Harga Satuan (IDR)': pr.unitPrice,
    'Total Nilai (IDR)': pr.qty * pr.unitPrice,
    Status: pr.status,
    Catatan: pr.notes || '-',
  }));

  const ws1 =
    sheet1Rows.length > 0
      ? XLSX.utils.json_to_sheet(sheet1Rows)
      : XLSX.utils.aoa_to_sheet([
          [
            'Nomor PR/PO',
            'Tanggal',
            'Nama Pemohon',
            'Divisi',
            'Kategori',
            'Nama Barang/Jasa',
            'Vendor',
            'Jumlah (Qty)',
            'Harga Satuan (IDR)',
            'Total Nilai (IDR)',
            'Status',
            'Catatan',
          ],
        ]);

  ws1['!cols'] = [
    { wch: 16 },
    { wch: 13 },
    { wch: 20 },
    { wch: 20 },
    { wch: 20 },
    { wch: 36 },
    { wch: 28 },
    { wch: 12 },
    { wch: 18 },
    { wch: 20 },
    { wch: 22 },
    { wch: 34 },
  ];
  XLSX.utils.book_append_sheet(wb, ws1, 'Data_Pengadaan');

  // Sheet 2: Ringkasan_Divisi
  const sheet2Rows = DIVISIONS.map((division) => {
    const divPRs = allPRs.filter((p) => p.division === division);
    const totalValue = divPRs.reduce((sum, p) => sum + p.qty * p.unitPrice, 0);
    const budgetObj = budgets.find((b) => b.division === division);
    const limit = budgetObj ? budgetObj.limit : 0;
    const remaining = limit - totalValue;
    const pct = limit > 0 ? Number(((totalValue / limit) * 100).toFixed(1)) : 0;

    return {
      Divisi: division,
      'Jumlah Pengajuan': divPRs.length,
      'Total Nilai Pengadaan (IDR)': totalValue,
      'Pagu Anggaran (IDR)': limit,
      'Sisa Anggaran (IDR)': remaining,
      'Pemakaian (%)': pct,
    };
  });

  const grandTotalRequests = sheet2Rows.reduce(
    (s, r) => s + r['Jumlah Pengajuan'],
    0
  );
  const grandTotalSpent = sheet2Rows.reduce(
    (s, r) => s + r['Total Nilai Pengadaan (IDR)'],
    0
  );
  const grandTotalBudget = sheet2Rows.reduce(
    (s, r) => s + r['Pagu Anggaran (IDR)'],
    0
  );

  sheet2Rows.push({
    Divisi: 'TOTAL KESELURUHAN' as (typeof DIVISIONS)[number],
    'Jumlah Pengajuan': grandTotalRequests,
    'Total Nilai Pengadaan (IDR)': grandTotalSpent,
    'Pagu Anggaran (IDR)': grandTotalBudget,
    'Sisa Anggaran (IDR)': grandTotalBudget - grandTotalSpent,
    'Pemakaian (%)':
      grandTotalBudget > 0
        ? Number(((grandTotalSpent / grandTotalBudget) * 100).toFixed(1))
        : 0,
  });

  const ws2 = XLSX.utils.json_to_sheet(sheet2Rows);
  ws2['!cols'] = [
    { wch: 24 },
    { wch: 18 },
    { wch: 26 },
    { wch: 22 },
    { wch: 22 },
    { wch: 16 },
  ];
  XLSX.utils.book_append_sheet(wb, ws2, 'Ringkasan_Divisi');

  // Sheet 3: Katalog_Vendor
  const vendorRows = vendors.map((v) => ({
    'Tipe Entri': 'Vendor Aktif',
    'Nama Vendor / Item Katalog': v.name,
    Kategori: v.category,
    'Kontak / Satuan': v.contact,
    'SLA / Vendor Default': v.sla,
    'Estimasi Harga (IDR)': '',
  }));

  const catalogRows = catalog.map((c) => ({
    'Tipe Entri': 'Katalog Standar',
    'Nama Vendor / Item Katalog': c.name,
    Kategori: c.category,
    'Kontak / Satuan': c.unit,
    'SLA / Vendor Default': c.defaultVendor,
    'Estimasi Harga (IDR)': c.estimatedPrice,
  }));

  const sheet3Rows = [...vendorRows, ...catalogRows];
  const ws3 =
    sheet3Rows.length > 0
      ? XLSX.utils.json_to_sheet(sheet3Rows)
      : XLSX.utils.aoa_to_sheet([
          [
            'Tipe Entri',
            'Nama Vendor / Item Katalog',
            'Kategori',
            'Kontak / Satuan',
            'SLA / Vendor Default',
            'Estimasi Harga (IDR)',
          ],
        ]);

  ws3['!cols'] = [
    { wch: 18 },
    { wch: 38 },
    { wch: 22 },
    { wch: 32 },
    { wch: 28 },
    { wch: 22 },
  ];
  XLSX.utils.book_append_sheet(wb, ws3, 'Katalog_Vendor');

  const dateStr = getTodayISO();
  XLSX.writeFile(wb, `awsproucement-laporan-${dateStr}.xlsx`);
}

function escapeCSVField(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportToCSV(filteredPRs: ProcurementRequest[]) {
  const headers = [
    'Nomor PR/PO',
    'Tanggal',
    'Nama Pemohon',
    'Divisi',
    'Kategori',
    'Nama Barang/Jasa',
    'Vendor',
    'Jumlah (Qty)',
    'Harga Satuan (IDR)',
    'Total Nilai (IDR)',
    'Status',
    'Catatan',
  ];

  const lines = [
    headers.map(escapeCSVField).join(','),
    ...filteredPRs.map((pr) =>
      [
        pr.prNumber,
        pr.date,
        pr.requester,
        pr.division,
        pr.category,
        pr.itemName,
        pr.vendor,
        pr.qty,
        pr.unitPrice,
        pr.qty * pr.unitPrice,
        pr.status,
        pr.notes || '-',
      ]
        .map(escapeCSVField)
        .join(',')
    ),
  ];

  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `awsproucement-transaksi-${getTodayISO()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
