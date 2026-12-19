# Awsproucement — Sistem Procurement & CMS Berbahasa Indonesia

![Thumbnail Awsproucement Landscape 1920x720](<Tampilan Asset/thumbnail-awsproucement-1920x720.png>)

**Awsproucement** adalah aplikasi web pengadaan barang dan jasa (*procurement*) serta CMS berbahasa Indonesia dengan desain **Retro Pixel-Art & Playful AI Agent**, dilengkapi **AI Procurement Agent**, **database SQLite lokal (`better-sqlite3`)**, kontrol anggaran divisi, serta fitur **Export Excel multi-sheet (`.xlsx`)** dan **CSV**.

<p align="center">
  <img src="Tampilan Asset/logo-awsproucement-1x1.png" alt="Logo Awsproucement 1:1" width="260" />
</p>

---

## Fitur Utama

1. **AI Procurement Prompt Bar** — Ketik permintaan pengadaan dalam bahasa Indonesia (misal: *"Butuh 10 kursi ergonomis dan 5 monitor untuk tim operasional"*), lalu AI menyusun draf PR lengkap (nama barang/jasa, divisi, kategori, kuantitas, estimasi harga IDR, dan rekomendasi vendor).
2. **Form Pengajuan PR / PO Otomatis** — Penomoran otomatis (`AWS-PR-XXX`), isi cepat dari Katalog Standar, pilihan vendor dinamis dari CMS, serta kalkulasi total nilai dan proyeksi sisa anggaran divisi secara langsung.
3. **CMS Transaksi PR / PO** — Pencarian langsung, filter Divisi & Status, ubah status pengajuan lewat dropdown di tabel, edit, hapus dengan konfirmasi, dan ringkasan 4 metrik utama.
4. **CMS Katalog & Vendor Resmi** — Tambah, edit, dan hapus daftar vendor (kategori, kontak, SLA pengiriman) dan item katalog standar yang langsung terhubung ke form PR dan AI.
5. **Pengaturan Pagu Anggaran Divisi** — Atur pagu anggaran untuk 5 divisi (`IT & Infrastruktur`, `Operasional`, `Pemasaran`, `HR & Umum`, `Keuangan`) lengkap dengan indikator progres pemakaian.
6. **Database SQLite Lokal** — Seluruh data transaksi, vendor, katalog, dan anggaran disimpan permanen ke file **`data/awsproucement.db`** menggunakan API REST server-side yang aman dengan *parameterized queries*.
7. **Export Excel (`.xlsx`) Multi-Sheet & CSV** — Unduh laporan `awsproucement-laporan-YYYY-MM-DD.xlsx` berisi 3 sheet:
   - `Data_Pengadaan` — Transaksi PR/PO sesuai filter aktif.
   - `Ringkasan_Divisi` — Rekap jumlah pengajuan, total nilai, pagu, sisa, dan persentase pemakaian.
   - `Katalog_Vendor` — Daftar vendor aktif dan katalog standar.

---

## Galeri Tampilan & Aset (`Tampilan Asset/`)

Seluruh screenshot tampilan asli, logo rasio 1:1, dan thumbnail landscape 1920×720 PNG tersimpan di folder **`Tampilan Asset/`**:

| File | Deskripsi | Ukuran / Rasio |
| --- | --- | --- |
| `logo-awsproucement-1x1.png` | Logo resmi & wordmark `Awsproucement` | `1024 × 1024` (1:1) |
| `thumbnail-awsproucement-1920x720.png` | Banner thumbnail landscape dengan teks fitur utama | `1920 × 720` (Landscape) |
| `01-hero-dan-ai-prompt.png` | Tampilan Hero, maskot piksel, dan AI Procurement Prompt Bar | Desktop 1440px |
| `02-kartu-fitur.png` | Seksi 3 kartu fitur `#FFF0F7` di atas latar `#FF389C` | Desktop 1440px |
| `03-form-pengajuan-pr.png` | Formulir pengajuan PR / PO otomatis & proyeksi anggaran | Desktop 1440px |
| `04-cms-transaksi-pr.png` | CMS Tab 1 — Kelola Transaksi PR/PO & tombol Export Excel | Desktop 1440px |
| `05-cms-katalog-vendor.png` | CMS Tab 2 — Kelola Daftar Vendor & Katalog Standar | Desktop 1440px |
| `06-cms-anggaran-divisi.png` | CMS Tab 3 — Pengaturan Pagu & Realisasi Anggaran Divisi | Desktop 1440px |
| `07-halaman-penuh-desktop.png` | Tangkapan penuh seluruh halaman dari atas sampai footer | Full-Page Desktop |
| `08-tampilan-mobile.png` | Tampilan responsif pada layar smartphone | Mobile 390×844 |

### Pratinjau Screenshot

![Hero dan AI Prompt Bar](<Tampilan Asset/01-hero-dan-ai-prompt.png>)

![Kartu Fitur Utama](<Tampilan Asset/02-kartu-fitur.png>)

![Form Pengajuan PR dan PO](<Tampilan Asset/03-form-pengajuan-pr.png>)

![CMS Transaksi PR dan Export Excel](<Tampilan Asset/04-cms-transaksi-pr.png>)

![CMS Katalog dan Vendor](<Tampilan Asset/05-cms-katalog-vendor.png>)

![CMS Anggaran Divisi](<Tampilan Asset/06-cms-anggaran-divisi.png>)

---

## Struktur Database SQLite

Skema database didefinisikan di **`db/schema.sql`** dan otomatis dibuat serta diisi data contoh pada saat pertama kali API diakses (`lib/db.ts`).

Lokasi file default: **`data/awsproucement.db`** (dapat diubah lewat env var `SQLITE_DB_PATH`).

| Nama Tabel | Deskripsi |
| --- | --- |
| `procurement_requests` | Menyimpan seluruh pengajuan PR/PO (nomor, tanggal, pemohon, divisi, kategori, barang/jasa, vendor, qty, harga satuan, catatan, status). |
| `vendors` | Menyimpan direktori vendor resmi (nama, kategori, kontak, SLA pengiriman). |
| `catalog_items` | Menyimpan katalog barang/jasa standar (nama, kategori, estimasi harga, vendor default, satuan). |
| `division_budgets` | Menyimpan pagu anggaran per divisi (`IT & Infrastruktur`, `Operasional`, `Pemasaran`, `HR & Umum`, `Keuangan`). |

### Daftar Endpoint API

| Method | Endpoint | Fungsi |
| --- | --- | --- |
| `GET` | `/api/state` | Mengambil seluruh data (`prs`, `vendors`, `catalog`, `budgets`) sekaligus. |
| `GET`, `POST` | `/api/prs` | Mengambil daftar PR atau menambah 1 / banyak PR baru. |
| `PUT`, `PATCH`, `DELETE` | `/api/prs/[id]` | Mengubah seluruh data PR, mengubah status saja, atau menghapus PR. |
| `GET`, `POST` | `/api/vendors` | Mengambil atau menambahkan vendor baru. |
| `PUT`, `DELETE` | `/api/vendors/[id]` | Mengubah atau menghapus data vendor. |
| `GET`, `POST` | `/api/catalog` | Mengambil atau menambahkan item katalog baru. |
| `PUT`, `DELETE` | `/api/catalog/[id]` | Mengubah atau menghapus item katalog. |
| `GET`, `PUT` | `/api/budgets` | Mengambil atau memperbarui pagu anggaran divisi. |
| `POST` | `/api/reset` | Mereset seluruh tabel SQLite ke data contoh awal. |
| `POST` | `/api/ai-pr` | Menghasilkan draf PR otomatis berbahasa Indonesia melalui Gemini API. |

---

## Cara Instalasi & Menjalankan Secara Lokal

### 1. Prasyarat
- **Node.js** versi `20` atau `22` (disarankan LTS terbaru)
- **npm** (atau `bun`)
- **Python 3 + Build Tools** *(opsional, hanya diperlukan di beberapa OS bila binary prebuilt `better-sqlite3` tidak tersedia)*
- **API Key Gemini** (untuk mengaktifkan fitur AI Procurement Prompt Bar)

### 2. Clone / Unduh Proyek & Install Dependensi
```bash
git clone <url-repositori-anda>
cd awsproucement
npm install
```

### 3. Konfigurasi Environment Variable
Salin file `.env.example` menjadi `.env.local`:
```bash
cp .env.example .env.local
```

Lalu isi nilai yang diperlukan di `.env.local`:
```env
GEMINI_API_KEY="MASUKKAN_GEMINI_API_KEY_ANDA"
APP_URL="http://localhost:3000"
SQLITE_DB_PATH="data/awsproucement.db"
```

### 4. Jalankan Mode Pengembangan (Development)
```bash
npm run dev
```
Buka browser dan kunjungi **`http://localhost:3000`**.

Saat aplikasi dijalankan pertama kali dan API diakses, file database SQLite **`data/awsproucement.db`** akan otomatis dibuat lengkap dengan tabel dan data contoh awal.

### 5. Build & Jalankan Mode Produksi
```bash
npm run build
npm run start
```

### 6. Membuka & Memeriksa File SQLite (Opsional)
Anda dapat membuka file **`data/awsproucement.db`** menggunakan:
- **DB Browser for SQLite** (aplikasi desktop gratis), atau
- **SQLite CLI**:
```bash
sqlite3 data/awsproucement.db ".tables"
sqlite3 data/awsproucement.db "SELECT pr_number, item_name, division, status FROM procurement_requests;"
```

### 7. Mengatur Ulang Database ke Data Awal
- Melalui antarmuka web: klik tombol **Reset Data Contoh** pada bagian **CMS Awsproucement & Laporan**.
- Atau secara manual: hentikan server, hapus folder `data/`, lalu jalankan ulang aplikasi (file `.db` baru akan dibuat ulang secara otomatis).

---

## Teknologi yang Digunakan

- **Framework**: Next.js 15 (App Router) & React 19
- **Bahasa**: TypeScript
- **Styling**: Tailwind CSS v4 & `motion`
- **Ikon**: Lucide React & ilustrasi pixel-art SVG (`image-rendering: pixelated`)
- **Database**: SQLite (`better-sqlite3`) dengan `WAL` mode & query terparameterisasi
- **Export Laporan**: SheetJS (`xlsx`)
- **AI Agent**: `@google/genai` (server-side API route `/api/ai-pr`)
- **Tipografi**: `Pixelify Sans`, `Plus Jakarta Sans`, dan `JetBrains Mono`
