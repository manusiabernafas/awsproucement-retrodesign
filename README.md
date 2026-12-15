# Awsproucement — Aplikasi Procurement & CMS Berbahasa Indonesia

Aplikasi manajemen pengadaan barang/jasa (*procurement*) dan *Content Management System* (CMS) **Awsproucement** berbahasa Indonesia dengan antarmuka **Retro Pixel-Art & Playful AI Agent**, asisten draf pengadaan berbasis *prompt*, serta fitur **Export ke Excel (`.xlsx`)**.

## Fitur Utama
- **AI Procurement Prompt Bar:** Buat draf *Purchase Requisition* (PR) otomatis dari perintah bahasa alami (item, jumlah, estimasi biaya, divisi, dan vendor).
- **Manajemen PR / PO:** Buat, cari, filter, perbarui status (`Menunggu Persetujuan`, `Disetujui`, `Diproses`, `Selesai`), edit, dan hapus data pengadaan.
- **CMS Katalog, Vendor & Anggaran:** Kelola katalog barang/jasa, daftar vendor, serta pagu anggaran per divisi.
- **Export ke Excel (`.xlsx`):** Unduh laporan multi-sheet (`Data_Pengadaan`, `Ringkasan_Divisi`, dan `Katalog_Vendor`) langsung dari browser menggunakan `xlsx` (SheetJS).
- **Penyimpanan Otomatis:** Data tersimpan di `localStorage` browser dan dapat di-reset ke data contoh kapan saja.

## Prasyarat Sistem
- **Node.js** versi `18.x` atau lebih baru (`npm`, `pnpm`, atau `yarn`).
- Browser modern (Chrome, Edge, Firefox, atau Safari).

## Cara Instalasi & Menjalankan

### 1. Buat Proyek & Masuk ke Folder
```bash
npm create vite@latest awsproucement -- --template react
cd awsproucement
