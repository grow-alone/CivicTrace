# CivicTrace — Public Infrastructure Intelligence

Platform web berbasis lokasi untuk mendokumentasikan kondisi infrastruktur publik Kota Banjar, menelusuri riwayat kerusakan (*One Location, One History*), membandingkan bukti visual sebelum dan sesudah perbaikan, serta mendeteksi masalah berulang.

## Fitur Utama
- **Landing Page:** Hero Kota Banjar (Banjar Patroman), pratinjau peta interaktif, 4 kartu fitur (termasuk slider perbandingan bukti *Sebelum/Sesudah*), penjelajah peta, dan FAQ.
- **Mode Publik (Warga):** Ringkasan kondisi infrastruktur, Peta Infrastruktur Kota Banjar (Leaflet + Esri World Street Map), form Lapor Kerusakan (unggah foto asli, pilih titik peta / koordinat manual / GPS dengan pembatasan wilayah Kota Banjar), dan halaman Riwayat & Pola.
- **Mode Pengelola (Petugas):** Panel terpadu *Kelola Penanganan & Bukti* (ubah tahap penanganan `Dilaporkan` → `Diverifikasi` → `Dalam Penanganan` → `Selesai`, edit foto sebelum/sesudah secara manual), Antrean & Laporan 3 tahap (*Belum Diverifikasi*, *Sedang Diproses*, *Selesai*) dengan ekspor CSV/Print, serta Pengaturan & Cadangan JSON.

## Teknologi
- React + TypeScript + Vite
- Tailwind CSS v4
- Framer Motion
- Leaflet (Esri World Street Map)
- Recharts
- Penyimpanan lokal browser (`LocalStorage`) untuk prototype frontend

## Menjalankan Proyek Secara Lokal
```bash
npm install
npm run dev
```

Build produksi:
```bash
npm run build
```

## Aset Desain
Logo vektor SVG (`light`, `dark`, `icon`, `favicon`), ikon pin peta, dan foto referensi tersimpan rapi di folder `assets/`.

# CivicTrace Design & Brand Assets

Direktori ini berisi seluruh aset identitas visual, ikon peta status, dan dokumentasi foto untuk aplikasi **CivicTrace (Public Infrastructure Intelligence)**.

## Palet Warna Resmi

| Peran | Nama | Kode Hex |
| :--- | :--- | :--- |
| Primary Dark | Civic Navy | `#0E2642` |
| Primary Accent | Civic Blue | `#1D5FD6` |
| Surface Light | Civic Mist | `#F5F8FC` |
| Status Baik | Emerald Green | `#16A34A` |
| Status Rusak Ringan | Amber Warning | `#F59E0B` |
| Status Rusak Berat | Alert Red | `#EF4444` |

## Tipografi

- **UI & Heading**: `Plus Jakarta Sans` (400, 500, 600, 700)
- **Angka Tabular & Kode**: `JetBrains Mono` (400, 500)

## Inventaris File

### Logo (`assets/logo/`)
- `civictrace-icon.svg`: Ikon mandiri pin lokasi dengan siluet 3 gedung kota.
- `civictrace-logo-light.svg`: Logo horizontal lengkap untuk latar terang.
- `civictrace-logo-dark.svg`: Logo horizontal lengkap untuk latar navy gelap.
- `civictrace-favicon.svg`: Ikon aplikasi persegi membulat untuk favicon browser.

### Ikon Peta (`assets/icons/`)
- `pin-baik.svg`: Penanda lokasi kondisi Baik (`#16A34A`).
- `pin-rusak-ringan.svg`: Penanda lokasi kondisi Rusak Ringan (`#F59E0B`).
- `pin-rusak-berat.svg`: Penanda lokasi kondisi Rusak Berat (`#EF4444`).

### Foto Dokumentasi (`assets/images/`)
- `hero-banjar-patroman.jpg`: Foto lanskap kawasan Kota Banjar untuk latar hero.
- `bridge-before.jpg`: Dokumentasi jembatan sebelum perbaikan (Data Demo).
- `bridge-after.jpg`: Dokumentasi jembatan sesudah perbaikan (Data Demo).
- `road-before.jpg`: Dokumentasi kerusakan permukaan jalan arteri (Data Demo).
- `drainage-before.jpg`: Dokumentasi kondisi saluran drainase tepi jalan (Data Demo).
- `street-good-banjar.jpg`: Dokumentasi ruas jalan dalam kondisi baik (Data Demo).
