import React, { useState } from 'react';
import { CheckCircle2, Database, Download, Eye, Info, RotateCcw, ShieldCheck, X, } from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { DEMO_STORAGE_KEY } from '../../data/seedData';
import { cn } from '../../utils/cn';
import { Card, IconTile, PageHeader, SectionHeading } from '../ui';
export const SettingsView = () => {
    const { items, appMode, setAppMode, resetDemoData, totalInfrastructures, totalIncidents, } = useCivic();
    const [feedbackBanner, setFeedbackBanner] = useState(null);
    const handleResetDemo = () => {
        resetDemoData();
        setFeedbackBanner({
            type: 'reset',
            message: 'Data Demo berhasil dikembalikan ke dataset awal. Seluruh laporan tambahan dan perubahan status lokal telah direset.',
        });
    };
    const handleDownloadBackup = () => {
        const today = new Date().toISOString().slice(0, 10);
        const payload = JSON.stringify(items, null, 2);
        const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `civictrace-data-demo-${today}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        setFeedbackBanner({
            type: 'export',
            message: `Cadangan JSON (${items.length} lokasi infrastruktur) berhasil diunduh ke perangkat Anda.`,
        });
    };
    return (<div className="max-w-4xl space-y-6">
      <PageHeader
        eyebrow="Preferensi"
        title="Pengaturan"
        description="Atur mode tampilan aplikasi, kelola cadangan Data Demo lokal, dan tinjau catatan transparansi prototype."
      />

      {feedbackBanner && (<div role="status" className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"/>
            <p className="text-sm font-medium leading-relaxed">{feedbackBanner.message}</p>
          </div>
          <button type="button" onClick={() => setFeedbackBanner(null)} aria-label="Tutup pemberitahuan" className="shrink-0 rounded-lg p-1 text-emerald-700 transition-colors hover:bg-emerald-100">
            <X className="h-4 w-4"/>
          </button>
        </div>)}

      <Card pad className="space-y-4">
        <SectionHeading title="Mode Tampilan" description="Pilih perspektif penggunaan CivicTrace. Anda dapat beralih kapan saja dari sini atau melalui bilah atas."/>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <button type="button" onClick={() => setAppMode('public')} aria-pressed={appMode === 'public'} className={cn('flex flex-col gap-2.5 rounded-xl border-2 p-4 text-left transition-all', appMode === 'public'
            ? 'border-[#2563eb] bg-blue-50/40'
            : 'border-slate-200 bg-slate-50/40 hover:border-slate-300 hover:bg-slate-50')}>
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2">
                <div className={cn('flex h-8 w-8 items-center justify-center rounded-lg', appMode === 'public'
            ? 'bg-[#2563eb] text-white'
            : 'bg-slate-200/80 text-slate-600')}>
                  <Eye className="h-4 w-4"/>
                </div>
                <span className="text-sm font-bold text-[#0d1b2e]">Public View</span>
              </div>
              {appMode === 'public' && (<span className="rounded-full bg-[#2563eb] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  Aktif
                </span>)}
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              Mode akses terbuka bagi warga untuk memantau peta lokasi, menelusuri riwayat kronologis infrastruktur, melihat analitik, serta menambahkan dokumentasi insiden baru.
            </p>
          </button>

          <button type="button" onClick={() => setAppMode('management')} aria-pressed={appMode === 'management'} className={cn('flex flex-col gap-2.5 rounded-xl border-2 p-4 text-left transition-all', appMode === 'management'
            ? 'border-[#0b1b31] bg-[#0b1b31]/[0.04]'
            : 'border-slate-200 bg-slate-50/40 hover:border-slate-300 hover:bg-slate-50')}>
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2">
                <div className={cn('flex h-8 w-8 items-center justify-center rounded-lg', appMode === 'management'
            ? 'bg-[#0b1b31] text-white'
            : 'bg-slate-200/80 text-slate-600')}>
                  <ShieldCheck className="h-4 w-4"/>
                </div>
                <span className="text-sm font-bold text-[#0d1b2e]">Management View</span>
              </div>
              {appMode === 'management' && (<span className="rounded-full bg-[#0b1b31] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  Aktif
                </span>)}
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              Membuka kontrol tindak lanjut pengelola untuk mengubah status penanganan insiden secara langsung (Dilaporkan, Diverifikasi, Dalam Penanganan, hingga Selesai) pada halaman Detail Infrastruktur.
            </p>
          </button>
        </div>
      </Card>

      <Card pad className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <IconTile icon={Database} tone="amber" className="h-9 w-9 rounded-xl"/>
            <div>
              <h2 className="text-base font-bold text-[#0d1b2e]">Manajemen Data Demo</h2>
              <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                Tersimpan lokal saat ini: {totalInfrastructures} lokasi infrastruktur dan {totalIncidents} dokumentasi insiden.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center self-start rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-600 sm:self-center">
            {DEMO_STORAGE_KEY}
          </span>
        </div>

        <div className="flex flex-col items-stretch gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
          <button type="button" onClick={handleDownloadBackup} className="ct-btn ct-btn-accent">
            <Download className="h-4 w-4"/>
            <span>Unduh Cadangan JSON</span>
          </button>

          <button type="button" onClick={handleResetDemo} className="ct-btn border border-red-200 bg-white text-red-700 hover:border-red-300 hover:bg-red-50">
            <RotateCcw className="h-4 w-4"/>
            <span>Reset Data Demo</span>
          </button>
        </div>
      </Card>

      <Card pad className="space-y-4">
        <div className="flex items-center gap-2.5">
          <IconTile icon={Info} tone="blue" className="h-8 w-8 rounded-lg"/>
          <h2 className="text-base font-bold text-[#0d1b2e]">Transparansi Prototype</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <h3 className="text-xs font-bold text-[#0d1b2e]">
              Keterbatasan Penyimpanan Lokal (Frontend-Only)
            </h3>
            <p className="text-xs leading-relaxed text-slate-600">
              CivicTrace berjalan sepenuhnya di sisi peramban menggunakan LocalStorage tanpa basis data server. Laporan baru, foto unggahan, dan pembaruan status hanya tersimpan di perangkat ini dan akan hilang jika data peramban dihapus.
            </p>
          </div>

          <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <h3 className="text-xs font-bold text-[#0d1b2e]">
              Disclaimer Dataset (Data Simulasi / Demo)
            </h3>
            <p className="text-xs leading-relaxed text-slate-600">
              Seluruh titik lokasi, foto kondisi sebelum dan sesudah, serta kronologi kerusakan merupakan Data Demo untuk simulasi alur pelacakan riwayat infrastruktur publik dan bukan catatan resmi pemerintah daerah.
            </p>
          </div>
        </div>
      </Card>
    </div>);
};
