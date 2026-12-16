import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Camera, ImageOff, Lock, Save } from 'lucide-react';
import { Modal, formatDateId } from './adminUi';

const HANDLING_STATUSES = [
  { id: 'Diverifikasi', label: 'Diverifikasi' },
  { id: 'Dalam Penanganan', label: 'Dalam Penanganan' },
  { id: 'Selesai', label: 'Selesai' },
];

export function ReportHandlingModal({ report, onClose, onSave }) {
  const [status, setStatus] = useState('Dalam Penanganan');
  const [note, setNote] = useState('');
  const [afterPhotoUrl, setAfterPhotoUrl] = useState('');
  const [afterCaption, setAfterCaption] = useState('');
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!report) return;
    const validStatus = HANDLING_STATUSES.some((s) => s.id === report.resolutionStatus)
      ? report.resolutionStatus
      : 'Dalam Penanganan';
    setStatus(validStatus);
    setNote(report.followUpNote || '');
    setAfterPhotoUrl(report.afterPhotoUrl || '');
    setAfterCaption(report.afterCaption || '');
    setError('');
  }, [report]);

  if (!report) return null;

  const handlePhotoUpload = (file) => {
    if (!file) return;
    setError('');
    if (!file.type.startsWith('image/')) {
      setError('File harus berupa gambar (JPG, PNG, atau WebP).');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError('Ukuran foto bukti maksimal 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAfterPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    const finalNote =
      note.trim() ||
      (status === 'Selesai'
        ? 'Penanganan selesai diverifikasi oleh petugas lapangan.'
        : status === 'Dalam Penanganan'
          ? 'Tim lapangan sedang melaksanakan perbaikan di lokasi.'
          : 'Laporan terverifikasi dan dijadwalkan untuk penanganan.');
    onSave({
      status,
      note: finalNote,
      afterPhotoUrl,
      afterCaption: afterCaption.trim(),
    });
  };

  return (
    <Modal
      onClose={onClose}
      title="Perbarui Penanganan"
      description={`${report.trackingCode} · ${report.locationName}, ${report.district}`}
      size="balanced"
      footer={
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            {status === 'Selesai'
              ? 'Laporan akan tampil di halaman Bukti Penanganan.'
              : 'Isi laporan asli warga tetap terkunci.'}
          </span>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0B1B31]"
            >
              Batal
            </button>
            <button
              type="submit"
              form="report-handling-form"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0E2F5A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#092140]"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Simpan</span>
            </button>
          </div>
        </div>
      }
    >
      <form id="report-handling-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-medium text-[#0B1B31]"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-slate-600" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          {/* Left Column: Status + Officer Note + Locked Citizen Meta */}
          <div className="flex flex-col space-y-4 md:col-span-7 md:border-r md:border-slate-100 md:pr-6">
            <div>
              <span className="mb-2 block text-xs font-semibold text-[#0B1B31]">
                Status penanganan
              </span>
              <div
                role="radiogroup"
                aria-label="Status penanganan"
                className="flex items-center gap-1 rounded-lg bg-[#F1F4F8] p-1"
              >
                {HANDLING_STATUSES.map((opt) => {
                  const active = status === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setStatus(opt.id)}
                      className={`flex-1 whitespace-nowrap rounded-md px-1.5 py-2 text-center text-[11px] transition-colors sm:px-2.5 sm:text-xs ${
                        active
                          ? 'bg-[#0E2F5A] font-semibold text-white shadow-[0_1px_2px_rgba(11,27,49,0.16)]'
                          : 'font-medium text-slate-600 hover:text-[#0B1B31]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex-1">
              <label
                htmlFor="handling-note"
                className="mb-1.5 block text-xs font-semibold text-[#0B1B31]"
              >
                Catatan petugas
              </label>
              <textarea
                id="handling-note"
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ringkasan pengerjaan atau hasil perbaikan di lapangan..."
                className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm leading-relaxed text-[#0B1B31] placeholder:text-slate-400 focus:border-[#0E2F5A] focus:outline-none focus:ring-2 focus:ring-[#0E2F5A]/10"
              />
            </div>

            <div className="border-t border-slate-100 pt-3">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-[13px] font-semibold text-[#0B1B31]">
                  {report.title}
                </p>
                <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-slate-400">
                  <Lock className="h-3 w-3" />
                  Laporan warga
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-slate-500">
                Pelapor: {report.reporter} · {formatDateId(report.date)}
              </p>
            </div>
          </div>

          {/* Right Column: After Proof Photo + Read-Only Before Reference */}
          <div className="flex flex-col justify-between space-y-3.5 md:col-span-5">
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#0B1B31]">
                  Foto bukti sesudah
                </span>
                {afterPhotoUrl && (
                  <div className="flex items-center gap-2.5 text-[11.5px]">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="font-medium text-[#0E2F5A] hover:underline"
                    >
                      Ganti
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAfterPhotoUrl('');
                        setAfterCaption('');
                      }}
                      className="font-medium text-slate-400 hover:text-[#0B1B31]"
                    >
                      Hapus
                    </button>
                  </div>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => {
                  handlePhotoUpload(e.target.files?.[0]);
                  e.target.value = '';
                }}
                className="hidden"
              />

              {afterPhotoUrl ? (
                <div className="space-y-2">
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-slate-200/90 bg-slate-100">
                    <img
                      src={afterPhotoUrl}
                      alt="Pratinjau foto bukti sesudah"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <input
                    type="text"
                    value={afterCaption}
                    onChange={(e) => setAfterCaption(e.target.value)}
                    placeholder="Keterangan foto (opsional)"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-[#0B1B31] placeholder:text-slate-400 focus:border-[#0E2F5A] focus:outline-none"
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handlePhotoUpload(e.dataTransfer.files?.[0]);
                  }}
                  className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-[#FAFBFD] px-4 text-center transition-colors hover:border-[#0E2F5A]/50 hover:bg-slate-50"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600">
                    <Camera className="h-4 w-4" />
                  </span>
                  <div>
                    <span className="block text-xs font-semibold text-[#0B1B31]">
                      Unggah foto sesudah
                    </span>
                    <span className="mt-0.5 block text-[11px] text-slate-400">
                      JPG, PNG, WebP · maks. 4 MB
                    </span>
                  </div>
                </button>
              )}
            </div>

            {/* Compact Read-Only Citizen Before Photo Reference */}
            <div className="flex items-center gap-3 border-t border-slate-100 pt-3">
              <div className="h-10 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-200/90 bg-slate-100">
                {report.beforePhotoUrl ? (
                  <img
                    src={report.beforePhotoUrl}
                    alt={`Foto awal ${report.title}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-400">
                    <ImageOff className="h-3.5 w-3.5" />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#0B1B31]">Foto awal warga</p>
                <p className="text-[11px] text-slate-400">Referensi sebelum perbaikan</p>
              </div>
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}

export default ReportHandlingModal;
