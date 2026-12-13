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
