import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ImageOff,
  MapPin,
  Save,
  Search,
  Trash2,
  Upload,
  Wrench,
} from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { Card, EmptyState } from '../ui';
import {
  Modal,
  ReportStatusBadge,
  ReportTimeline,
  formatDateId,
} from './adminUi';
import { cn } from '../../utils/cn';

const HANDLING_STATUSES = ['Diverifikasi', 'Dalam Penanganan', 'Selesai'];

export const AdminHandlingView = () => {
  const { reports, authUser, handleReport } = useCivic();
  const [filterMode, setFilterMode] = useState('active'); // 'active' | 'completed' | 'all'
  const [query, setQuery] = useState('');
  const [activeReport, setActiveReport] = useState(null);

  const [draftStatus, setDraftStatus] = useState('Dalam Penanganan');
  const [draftNote, setDraftNote] = useState('');
  const [draftAfterPhoto, setDraftAfterPhoto] = useState('');
  const [draftAfterCaption, setDraftAfterCaption] = useState('');
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const fileInputRef = useRef(null);

  const filteredReports = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reports.filter((report) => {
      if (report.resolutionStatus === 'Ditolak') return false;
      if (filterMode === 'active') {
        if (
          report.resolutionStatus !== 'Diverifikasi' &&
          report.resolutionStatus !== 'Dalam Penanganan'
        ) {
          return false;
        }
      } else if (filterMode === 'completed') {
        if (report.resolutionStatus !== 'Selesai') return false;
      }
      if (q) {
        const hay = `${report.title} ${report.trackingCode} ${report.locationName} ${report.district}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [reports, filterMode, query]);

  const activeCount = useMemo(
    () =>
      reports.filter(
        (r) =>
          r.resolutionStatus === 'Diverifikasi' ||
          r.resolutionStatus === 'Dalam Penanganan',
      ).length,
    [reports],
  );

  const openHandlingModal = (report) => {
    setActiveReport(report);
    setDraftStatus(
      HANDLING_STATUSES.includes(report.resolutionStatus)
        ? report.resolutionStatus
        : 'Dalam Penanganan',
    );
    setDraftNote(report.followUpNote || '');
    setDraftAfterPhoto(report.afterPhotoUrl || '');
    setDraftAfterCaption(report.afterCaption || '');
    setFormError('');
  };

  const handlePhotoUpload = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setFormError('');
    if (!file.type.startsWith('image/')) {
      setFormError('Pilih file gambar yang valid (JPG, PNG, atau WebP).');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setFormError('Ukuran gambar maksimal 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraftAfterPhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!activeReport) return;

    if (!draftNote.trim()) {
      setFormError('Masukkan catatan tindak lanjut atau hasil penyelesaian.');
      return;
    }

    handleReport(activeReport.infraId, activeReport.id, {
      status: draftStatus,
      note: draftNote,
      afterPhotoUrl: draftAfterPhoto,
      afterCaption: draftAfterCaption,
      actor: authUser?.name || 'Administrator',
    });

    const title = activeReport.title;
    setActiveReport(null);
    setNotice(`Penanganan "${title}" diperbarui ke status ${draftStatus}.`);
    window.setTimeout(() => setNotice(''), 4000);
  };

  return (
    <div className="space-y-5">
      {notice && (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{notice}</span>
        </div>
      )}

      <Card pad className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div role="tablist" className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              role="tab"
              aria-selected={filterMode === 'active'}
              onClick={() => setFilterMode('active')}
              className={cn(
                'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors',
                filterMode === 'active'
                  ? 'bg-white text-[#0d1b2e] shadow-xs ring-1 ring-slate-200'
                  : 'text-slate-500 hover:text-[#0d1b2e]',
              )}
            >
              <span>Siap / Dalam Penanganan</span>
              <span className="rounded-full bg-[#0E2F5A]/10 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-[#0E2F5A]">
                {activeCount}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filterMode === 'completed'}
              onClick={() => setFilterMode('completed')}
              className={cn(
                'rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors',
                filterMode === 'completed'
                  ? 'bg-white text-[#0d1b2e] shadow-xs ring-1 ring-slate-200'
                  : 'text-slate-500 hover:text-[#0d1b2e]',
              )}
            >
              Sudah Selesai
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filterMode === 'all'}
              onClick={() => setFilterMode('all')}
              className={cn(
                'rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors',
                filterMode === 'all'
                  ? 'bg-white text-[#0d1b2e] shadow-xs ring-1 ring-slate-200'
                  : 'text-slate-500 hover:text-[#0d1b2e]',
              )}
            >
              Semua
            </button>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari laporan atau lokasi..."
              aria-label="Cari laporan penanganan"
              className="ct-input pl-9"
            />
          </div>
        </div>

        {filteredReports.length === 0 ? (
          <EmptyState
            icon={Wrench}
            title="Belum ada laporan pada daftar ini"
            description="Verifikasi laporan masuk terlebih dahulu agar laporan muncul di antrean penanganan."
            className="border-0 bg-transparent py-12"
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredReports.map((report) => (
              <article
                key={`${report.infraId}-${report.id}`}
                className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-slate-500">
                        {report.trackingCode}
                      </span>
                      <ReportStatusBadge status={report.resolutionStatus} />
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold text-[#0d1b2e]">{report.title}</h3>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>
                        {report.locationName} · {report.district}
                      </span>
                    </p>
                  </div>

                  <span className="shrink-0 text-[11px] tabular-nums text-slate-400">
                    {formatDateId(report.date)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                    <div className="relative h-28">
                      {report.beforePhotoUrl ? (
                        <img
                          src={report.beforePhotoUrl}
                          alt="Sebelum perbaikan"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-slate-400">
                          <ImageOff className="h-4 w-4" />
                        </div>
                      )}
                      <span className="absolute left-2 top-2 rounded bg-[#0b1b31]/85 px-1.5 py-0.5 text-[9px] font-bold text-white">
                        SEBELUM
                      </span>
                    </div>
                  </div>
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                    <div className="relative h-28">
                      {report.afterPhotoUrl ? (
                        <img
                          src={report.afterPhotoUrl}
                          alt="Sesudah perbaikan"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center gap-1 px-2 text-center text-[11px] text-slate-400">
                          <ImageOff className="h-4 w-4" />
                          <span>Belum ada foto sesudah</span>
                        </div>
                      )}
                      {report.afterPhotoUrl && (
                        <span className="absolute left-2 top-2 rounded bg-emerald-600/90 px-1.5 py-0.5 text-[9px] font-bold text-white">
                          SESUDAH
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {report.followUpNote && (
                  <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs text-slate-700">
                    <span className="font-semibold">Tindak lanjut: </span>
                    {report.followUpNote}
                  </div>
                )}

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <span className="truncate text-[11px] text-slate-400">
                    Pelapor: {report.reporter}
                  </span>
                  <button
                    type="button"
                    onClick={() => openHandlingModal(report)}
                    className="ct-btn ct-btn-primary ct-btn-sm"
                  >
                    <Wrench className="h-3.5 w-3.5" />
                    Kelola Penanganan
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </Card>

      {activeReport && (
        <Modal
          title="Perbarui Penanganan & Hasil Penyelesaian"
          description={`${activeReport.trackingCode} · ${activeReport.locationName}`}
          onClose={() => setActiveReport(null)}
          size="lg"
        >
          <form onSubmit={handleSubmit} className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-4">
              <div>
                <span className="ct-label">Status Penanganan</span>
                <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
                  {HANDLING_STATUSES.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setDraftStatus(opt)}
                      className={cn(
                        'rounded-lg px-3 py-2 text-xs font-semibold transition-colors',
                        draftStatus === opt
                          ? 'bg-white text-[#0d1b2e] shadow-xs'
                          : 'text-slate-500 hover:text-[#0d1b2e]',
                      )}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="handling-note-input" className="ct-label">
                  {draftStatus === 'Selesai'
                    ? 'Informasi Hasil Penyelesaian Masalah'
                    : 'Catatan Tindak Lanjut Lapangan'}{' '}
                  <span className="text-red-600">*</span>
                </label>
                <textarea
                  id="handling-note-input"
                  rows={4}
                  value={draftNote}
                  onChange={(e) => {
                    setDraftNote(e.target.value);
                    setFormError('');
                  }}
                  placeholder={
                    draftStatus === 'Selesai'
                      ? 'Jelaskan hasil perbaikan yang telah selesai dilakukan (mis. pengaspalan ulang sepanjang 35 meter selesai dan aman dilalui)...'
                      : 'Jelaskan langkah penanganan yang sedang dikerjakan tim di lapangan...'
                  }
                  className="ct-textarea"
                />
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-[#0d1b2e]">Foto Dokumentasi Setelah Perbaikan</p>
                    <p className="text-[11px] text-slate-500">
                      Unggah foto kondisi jalan setelah ditangani agar warga bisa membandingkan Sebelum vs Sesudah.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="ct-btn ct-btn-secondary ct-btn-sm"
                    >
                      <Upload className="h-3.5 w-3.5 text-blue-600" />
                      {draftAfterPhoto ? 'Ganti Foto' : 'Unggah Foto'}
                    </button>
                    {draftAfterPhoto && (
                      <button
                        type="button"
                        onClick={() => setDraftAfterPhoto('')}
                        className="ct-btn ct-btn-ghost ct-btn-sm text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {draftAfterPhoto ? (
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <img
                      src={draftAfterPhoto}
                      alt="Pratinjau foto sesudah perbaikan"
                      className="h-44 w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-xs text-slate-400">
                    Belum ada foto setelah perbaikan diunggah
                  </div>
                )}

                <div>
                  <label htmlFor="handling-caption-input" className="ct-label">
                    Keterangan Foto Perbaikan (Opsional)
                  </label>
                  <input
                    id="handling-caption-input"
                    type="text"
                    value={draftAfterCaption}
                    onChange={(e) => setDraftAfterCaption(e.target.value)}
                    placeholder="Contoh: Permukaan jalan sudah diaspal hotmix dan rata kembali"
                    className="ct-input"
                  />
                </div>
              </div>

              {formError && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </p>
              )}

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setActiveReport(null)}
                  className="ct-btn ct-btn-secondary ct-btn-sm"
                >
                  Batal
                </button>
                <button type="submit" className="ct-btn ct-btn-primary ct-btn-sm">
                  <Save className="h-4 w-4" />
                  Simpan Pembaruan
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                  Bukti Kondisi Awal
                </p>
                <div className="mt-2.5 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                  {activeReport.beforePhotoUrl ? (
                    <img
                      src={activeReport.beforePhotoUrl}
                      alt="Bukti awal"
                      className="h-36 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-36 items-center justify-center text-xs text-slate-400">
                      Foto awal tidak tersedia
                    </div>
                  )}
                </div>
                <p className="mt-2.5 text-xs font-semibold text-[#0d1b2e]">{activeReport.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{activeReport.description}</p>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                  Riwayat Status
                </p>
                <ReportTimeline report={activeReport} className="mt-3" />
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default AdminHandlingView;
