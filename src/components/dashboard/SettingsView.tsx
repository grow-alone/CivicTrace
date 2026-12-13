import React, { useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  Eye,
  Info,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { DEMO_STORAGE_KEY } from '../../data/seedData';
import { cn } from '../../utils/cn';

export const SettingsView: React.FC = () => {
  const {
    items,
    appMode,
    setAppMode,
    resetDemoData,
    totalInfrastructures,
    totalIncidents,
  } = useCivic();

  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'reset' | 'export';
    message: string;
  } | null>(null);

  const handleResetDemo = () => {
    resetDemoData();
    setFeedbackBanner({
      type: 'reset',
      message:
        'Data Demo berhasil dikembalikan ke dataset awal. Seluruh laporan tambahan dan perubahan status lokal telah direset.',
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

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0E2642]">Pengaturan</h1>
        <p className="text-sm text-slate-600 mt-1">
          Atur mode tampilan aplikasi, kelola cadangan Data Demo lokal, dan tinjau catatan transparansi prototype.
        </p>
      </div>

      {/* Confirmation Banner */}
      {feedbackBanner && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <p className="text-sm font-medium leading-relaxed">{feedbackBanner.message}</p>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            aria-label="Tutup pemberitahuan"
            className="p-1 rounded-lg text-emerald-700 hover:bg-emerald-100 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Section 1: Mode Tampilan */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#0E2642]">Mode Tampilan</h2>
          <p className="text-xs text-slate-500 mt-1">
            Pilih perspektif penggunaan CivicTrace. Anda dapat beralih kapan saja dari sini atau melalui bilah atas.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Public View card */}
          <button
            type="button"
            onClick={() => setAppMode('public')}
            aria-pressed={appMode === 'public'}
            className={cn(
              'text-left p-4 rounded-xl border-2 transition-all flex flex-col gap-2.5',
              appMode === 'public'
                ? 'border-[#1D5FD6] bg-blue-50/40'
                : 'border-slate-200/80 bg-[#F5F8FC]/60 hover:border-slate-300'
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2">
                <div
                  className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center',
                    appMode === 'public'
                      ? 'bg-[#1D5FD6] text-white'
                      : 'bg-slate-200/80 text-slate-600'
                  )}
                >
                  <Eye className="w-4 h-4" />
                </div>
                <span className="text-sm font-bold text-[#0E2642]">Public View</span>
              </div>
              {appMode === 'public' && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#1D5FD6] text-white">
                  Aktif
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Mode akses terbuka bagi warga untuk memantau peta lokasi, menelusuri riwayat kronologis infrastruktur, melihat analitik, serta menambahkan dokumentasi insiden baru.
            </p>
          </button>

          {/* Management View card */}
          <button
            type="button"
            onClick={() => setAppMode('management')}
            aria-pressed={appMode === 'management'}
            className={cn(
              'text-left p-4 rounded-xl border-2 transition-all flex flex-col gap-2.5',
              appMode === 'management'
                ? 'border-[#0E2642] bg-[#0E2642]/[0.04]'
                : 'border-slate-200/80 bg-[#F5F8FC]/60 hover:border-slate-300'
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2">
                <div
                  className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center',
                    appMode === 'management'
                      ? 'bg-[#0E2642] text-white'
                      : 'bg-slate-200/80 text-slate-600'
                  )}
                >
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span className="text-sm font-bold text-[#0E2642]">Management View</span>
              </div>
              {appMode === 'management' && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#0E2642] text-white">
                  Aktif
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Membuka kontrol tindak lanjut pengelola untuk mengubah status penanganan insiden secara langsung (Dilaporkan, Diverifikasi, Dalam Penanganan, hingga Selesai) pada halaman Detail Infrastruktur.
            </p>
          </button>
        </div>
      </section>

      {/* Section 2: Manajemen Data Demo */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Database className="w-[18px] h-[18px]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0E2642]">Manajemen Data Demo</h2>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                Tersimpan lokal saat ini: {totalInfrastructures} lokasi infrastruktur dan {totalIncidents} dokumentasi insiden.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center self-start sm:self-center px-2.5 py-1 rounded-full text-[11px] font-mono font-medium bg-slate-100 text-slate-600 border border-slate-200/80">
            {DEMO_STORAGE_KEY}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D5FD6] hover:bg-[#174FB8] text-white text-sm font-semibold shadow-xs transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Unduh Cadangan JSON</span>
          </button>

          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-red-50 text-red-700 border border-red-200 hover:border-red-300 text-sm font-semibold transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Data Demo</span>
          </button>
        </div>
      </section>

      {/* Section 3: Transparansi Prototype */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
            <Info className="w-4 h-4" />
          </div>
          <h2 className="text-base font-bold text-[#0E2642]">Transparansi Prototype</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#F5F8FC] border border-slate-200/70 space-y-1.5">
            <h3 className="text-xs font-bold text-[#0E2642]">
              Keterbatasan Penyimpanan Lokal (Frontend-Only)
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              CivicTrace berjalan sepenuhnya di sisi peramban menggunakan LocalStorage tanpa basis data server. Laporan baru, foto unggahan, dan pembaruan status hanya tersimpan di perangkat ini dan akan hilang jika data peramban dihapus.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F5F8FC] border border-slate-200/70 space-y-1.5">
            <h3 className="text-xs font-bold text-[#0E2642]">
              Disclaimer Dataset (Data Simulasi / Demo)
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Seluruh titik lokasi, foto kondisi sebelum dan sesudah, serta kronologi kerusakan merupakan Data Demo untuk simulasi alur pelacakan riwayat infrastruktur publik dan bukan catatan resmi pemerintah daerah.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
