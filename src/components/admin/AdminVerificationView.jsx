import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  ImageOff,
  MapPin,
  Search,
  ShieldCheck,
  User,
  Wrench,
  XCircle,
} from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { Card, EmptyState } from '../ui';
import {
  ActionTooltip,
  Modal,
  ReportDetailModal,
  ReportStatusBadge,
  formatDateId,
} from './adminUi';
import { ReportHandlingModal } from './ReportHandlingModal';
import { cn } from '../../utils/cn';

export const AdminVerificationView = () => {
  const { reports, authUser, verifyReport, handleReport } = useCivic();
  const [viewMode, setViewMode] = useState('pending'); // 'pending' | 'reviewed'
  const [query, setQuery] = useState('');
  const [detailReport, setDetailReport] = useState(null);
  const [handlingReport, setHandlingReport] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');
  const [feedback, setFeedback] = useState('');

  const pendingList = useMemo(
    () => reports.filter((r) => r.resolutionStatus === 'Dilaporkan'),
    [reports],
  );

  const reviewedList = useMemo(
    () =>
      reports.filter((r) => r.resolutionStatus !== 'Dilaporkan'),
    [reports],
  );

  const filteredList = useMemo(() => {
    const source = viewMode === 'pending' ? pendingList : reviewedList;
    const q = query.trim().toLowerCase();
    if (!q) return source;
    return source.filter((r) =>
      `${r.title} ${r.trackingCode} ${r.locationName} ${r.district} ${r.reporter}`
        .toLowerCase()
        .includes(q),
    );
  }, [viewMode, pendingList, reviewedList, query]);

  const showFeedback = (msg) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(''), 4000);
  };

  const handleAccept = (report) => {
    verifyReport(report.infraId, report.id, {
      decision: 'accept',
      actor: authUser?.name || 'Administrator',
    });
    if (detailReport?.id === report.id) {
      setDetailReport(null);
    }
    showFeedback(
      `Laporan "${report.title}" (${report.trackingCode}) diverifikasi. Perbarui status progres & foto bukti di tab Sudah Diverifikasi atau Manajemen Aduan.`,
    );
  };

  const openRejectModal = (report) => {
    setRejectTarget(report);
    setRejectReason('');
    setRejectError('');
  };

  const handleRejectSubmit = (event) => {
    event.preventDefault();
    const clean = rejectReason.trim();
    if (clean.length < 6) {
      setRejectError('Masukkan alasan penolakan minimal 6 karakter agar jelas bagi pelapor.');
      return;
    }
    verifyReport(rejectTarget.infraId, rejectTarget.id, {
      decision: 'reject',
      reason: clean,
      actor: authUser?.name || 'Administrator',
    });
    const closedTitle = rejectTarget.title;
    setRejectTarget(null);
    setDetailReport(null);
    showFeedback(`Laporan "${closedTitle}" ditolak dengan alasan tercatat.`);
  };

  return (
    <div className="space-y-5">
      {feedback && (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Compact Filter & Tab Toolbar (no box-in-box nesting) */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <div role="tablist" className="ct-scroll inline-flex max-w-full overflow-x-auto whitespace-nowrap rounded-lg border border-slate-200/90 bg-[#F4F6F9] p-1">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'pending'}
            onClick={() => setViewMode('pending')}
            className={cn(
              'inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs transition-colors',
              viewMode === 'pending'
                ? 'bg-white font-semibold text-[#0B1B31] ring-1 ring-slate-200/90 shadow-[0_1px_2px_rgba(11,27,49,0.06)]'
                : 'font-medium text-slate-500 hover:text-[#0B1B31]',
            )}
          >
            <span>Belum Diverifikasi</span>
            <span className="rounded-md bg-[#0E2F5A]/10 px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums text-[#0E2F5A]">
              {pendingList.length}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'reviewed'}
            onClick={() => setViewMode('reviewed')}
            className={cn(
              'inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs transition-colors',
              viewMode === 'reviewed'
                ? 'bg-white font-semibold text-[#0B1B31] ring-1 ring-slate-200/90 shadow-[0_1px_2px_rgba(11,27,49,0.06)]'
                : 'font-medium text-slate-500 hover:text-[#0B1B31]',
            )}
          >
            <span>Sudah Diverifikasi / Ditolak</span>
            <span className="rounded-md bg-slate-200/80 px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums text-slate-600">
              {reviewedList.length}
            </span>
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul, kode, atau lokasi..."
            aria-label="Cari antrean verifikasi"
            className="ct-input pl-9"
          />
        </div>
      </div>

      {/* Card Grid Review Queue (consistent with Manajemen Aduan) */}
      {filteredList.length === 0 ? (
        <Card>
          <EmptyState
            icon={ShieldCheck}
            title={
              viewMode === 'pending'
                ? 'Semua laporan telah diverifikasi'
                : 'Belum ada riwayat verifikasi'
            }
            description={
              viewMode === 'pending'
                ? 'Tidak ada laporan baru yang menunggu verifikasi saat ini.'
                : 'Laporan yang diterima atau ditolak akan tampil di sini.'
            }
            className="border-0 bg-transparent py-12"
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredList.map((report) => (
            <article
              key={`${report.infraId}-${report.id}`}
              className="flex flex-col rounded-2xl border border-slate-200/90 bg-white transition-colors hover:border-slate-300"
            >
              {/* Clean 16:10 Photographic Header */}
              <div className="aspect-[16/10] w-full overflow-hidden rounded-t-2xl border-b border-slate-100 bg-slate-100">
                {report.beforePhotoUrl ? (
                  <img
                    src={report.beforePhotoUrl}
                    alt={`Bukti ${report.title}`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-slate-400">
                    <ImageOff className="h-5 w-5" />
                    <span className="text-xs">Tanpa foto bukti</span>
                  </div>
                )}
              </div>

              {/* Structured Card Body */}
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <ReportStatusBadge status={report.resolutionStatus} />
                  <span className="font-mono text-[11.5px] font-medium text-slate-400 tabular-nums">
                    {report.trackingCode}
                  </span>
                </div>

                <h3 className="mt-3 line-clamp-2 text-[15.5px] font-semibold leading-snug text-[#0B1B31]">
                  {report.title}
                </h3>

                <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-slate-500">
                  {report.description}
                </p>

                <div className="mt-auto pt-4">
                  <dl className="space-y-2 border-t border-slate-100 pt-3.5 text-xs">
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <div className="min-w-0">
                        <dt className="sr-only">Lokasi</dt>
                        <dd className="truncate font-medium text-[#0B1B31]">{report.locationName}</dd>
                        <dd className="truncate text-[11.5px] text-slate-500">{report.district}</dd>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-slate-500">
                      <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <dt className="sr-only">Pelapor dan tanggal</dt>
                      <dd className="min-w-0 truncate">
                        <span className="font-medium text-[#0B1B31]">{report.reporter}</span>
                        <span className="mx-1.5 text-slate-300">·</span>
                        <span className="tabular-nums">{formatDateId(report.date)}</span>
                      </dd>
                    </div>
                  </dl>
                </div>

                {report.rejectionReason && (
                  <div className="mt-3 rounded-lg border border-red-200 bg-red-50/80 px-3 py-2 text-xs text-red-700">
                    <strong>Alasan penolakan:</strong> {report.rejectionReason}
                  </div>
                )}
              </div>

              {/* Clean Footer Action Bar */}
              <div className="flex items-center justify-between gap-3 rounded-b-2xl border-t border-slate-100 bg-[#FAFBFD] px-5 py-3">
                <span className="truncate text-xs text-slate-500">
                  {report.category || report.locationCategory} · {report.condition}
                </span>

                <div className="flex shrink-0 items-center gap-1.5">
                  <ActionTooltip label="Lihat detail">
                    <button
                      type="button"
                      onClick={() => setDetailReport(report)}
                      aria-label={`Lihat detail ${report.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-[#0B1B31]"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </ActionTooltip>

                  {(report.resolutionStatus === 'Diverifikasi' ||
                    report.resolutionStatus === 'Dalam Penanganan' ||
                    report.resolutionStatus === 'Selesai') && (
                    <ActionTooltip label="Perbarui status & bukti" align="right">
                      <button
                        type="button"
                        onClick={() => setHandlingReport(report)}
                        aria-label={`Perbarui status ${report.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0E2F5A] text-white transition-colors hover:bg-[#092140]"
                      >
                        <Wrench className="h-4 w-4" />
                      </button>
                    </ActionTooltip>
                  )}

                  {report.resolutionStatus === 'Dilaporkan' && (
                    <>
                      <ActionTooltip label="Tolak laporan">
                        <button
                          type="button"
                          onClick={() => openRejectModal(report)}
                          aria-label={`Tolak ${report.title}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 transition-colors hover:bg-red-50"
                        >
                          <XCircle className="h-4 w-4" />
                        </button>
                      </ActionTooltip>
                      <ActionTooltip label="Terima valid" align="right">
                        <button
                          type="button"
                          onClick={() => handleAccept(report)}
                          aria-label={`Terima valid ${report.title}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0E2F5A] text-white transition-colors hover:bg-[#092140]"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                      </ActionTooltip>
                    </>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ReportDetailModal
        report={detailReport}
        onClose={() => setDetailReport(null)}
        footer={
          detailReport &&
          (detailReport.resolutionStatus === 'Dilaporkan' ? (
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => openRejectModal(detailReport)}
                className="ct-btn ct-btn-sm border border-red-200 bg-white text-red-700 hover:bg-red-50"
              >
                <XCircle className="h-4 w-4" />
                Tolak Laporan
              </button>
              <button
                type="button"
                onClick={() => handleAccept(detailReport)}
                className="ct-btn ct-btn-primary ct-btn-sm"
              >
                <CheckCircle2 className="h-4 w-4" />
                Terima Laporan Valid
              </button>
            </div>
          ) : detailReport.resolutionStatus !== 'Ditolak' ? (
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const target = detailReport;
                  setDetailReport(null);
                  setHandlingReport(target);
                }}
                className="ct-btn ct-btn-primary ct-btn-sm"
              >
                <Wrench className="h-4 w-4" />
                Perbarui Status &amp; Bukti
              </button>
            </div>
          ) : null)
        }
      />

      <ReportHandlingModal
        report={handlingReport}
        onClose={() => setHandlingReport(null)}
        onSave={({ status, note, afterPhotoUrl, afterCaption }) => {
          if (!handlingReport) return;
          handleReport(handlingReport.infraId, handlingReport.id, {
            status,
            note,
            afterPhotoUrl,
            afterCaption,
            actor: authUser?.name || 'Administrator',
          });
          showFeedback(
            `Status "${handlingReport.title}" diperbarui menjadi ${status}.`,
          );
          setHandlingReport(null);
        }}
      />

      {rejectTarget && (
        <Modal
          title="Tolak Laporan Tidak Valid"
          description={`${rejectTarget.trackingCode} · ${rejectTarget.title}`}
          onClose={() => setRejectTarget(null)}
          size="sm"
        >
          <form onSubmit={handleRejectSubmit} className="space-y-4">
            <div>
              <label htmlFor="reject-reason-input" className="ct-label">
                Alasan Penolakan <span className="text-red-600">*</span>
              </label>
              <textarea
                id="reject-reason-input"
                rows={4}
                value={rejectReason}
                onChange={(e) => {
                  setRejectReason(e.target.value);
                  setRejectError('');
                }}
                placeholder="Contoh: Foto bukti tidak sesuai lokasi yang dilaporkan, atau laporan duplikat dari aduan yang sudah ditangani."
                className="ct-textarea"
              />
              {rejectError && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{rejectError}</span>
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="ct-btn ct-btn-secondary ct-btn-sm"
              >
                Batal
              </button>
              <button
                type="submit"
                className="ct-btn ct-btn-sm bg-red-600 text-white hover:bg-red-700"
              >
                Konfirmasi Penolakan
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default AdminVerificationView;
