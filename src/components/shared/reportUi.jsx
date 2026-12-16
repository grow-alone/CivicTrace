import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CalendarDays, Check, Clock3, MapPin, ShieldAlert, User, X } from 'lucide-react';
import { BeforeAfterSlider } from '../BeforeAfterSlider';
import { StatusIndicator } from '../StatusIndicator';
import { Badge } from '../ui';
import { cn } from '../../utils/cn';

export const REPORT_STATUSES = [
  'Dilaporkan',
  'Diverifikasi',
  'Dalam Penanganan',
  'Selesai',
  'Ditolak',
];

export const PROGRESS_STAGES = [
  'Dilaporkan',
  'Diverifikasi',
  'Dalam Penanganan',
  'Selesai',
];

export const CATEGORY_OPTIONS = ['Jalan', 'Jembatan', 'Drainase', 'Lampu Jalan', 'Trotoar'];

export function formatDateId(iso) {
  if (!iso) return '-';
  const date = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateTimeId(iso) {
  if (!iso) return '-';
  const date = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatResolutionDuration(startDate, completedAt) {
  if (!startDate || !completedAt) return null;
  const start = new Date(startDate.length === 10 ? `${startDate}T00:00:00` : startDate);
  const end = new Date(completedAt.length === 10 ? `${completedAt}T23:59:59` : completedAt);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
  const diffMs = Math.max(0, end.getTime() - start.getTime());
  const days = Math.round(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 0) return 'Selesai di hari yang sama';
  return `${days} hari`;
}

export function statusTone(status) {
  if (status === 'Selesai') return 'green';
  if (status === 'Dalam Penanganan') return 'blue';
  if (status === 'Diverifikasi') return 'amber';
  if (status === 'Ditolak') return 'red';
  return 'neutral';
}

export function ReportStatusBadge({ status, className }) {
  return <StatusIndicator status={status} className={className} />;
}

export function getReportHistory(report) {
  if (Array.isArray(report.statusHistory) && report.statusHistory.length > 0) {
    return [...report.statusHistory].sort((a, b) => String(a.at).localeCompare(String(b.at)));
  }
  const history = [
    {
      status: 'Dilaporkan',
      note: 'Laporan diterima dan menunggu verifikasi administrator.',
      at: report.date,
      by: report.reporter || 'Warga Pelapor',
    },
  ];
  if (report.resolutionStatus && report.resolutionStatus !== 'Dilaporkan') {
    history.push({
      status: report.resolutionStatus,
      note:
        report.resolutionStatus === 'Ditolak'
          ? `Laporan ditolak. Alasan: ${report.rejectionReason || 'tidak valid'}`
          : report.followUpNote || `Status laporan saat ini: ${report.resolutionStatus}.`,
      at: report.completedAt || report.verifiedAt || `${report.date}T12:00:00.000Z`,
      by: report.completedBy || report.verifiedBy || 'Administrator',
    });
  }
  return history;
}

export function ReportTimeline({ report, className }) {
  const history = getReportHistory(report);
  return (
    <ol className={cn('relative space-y-4 border-l border-slate-200 pl-4', className)}>
      {history.map((entry, index) => {
        const isLatest = index === history.length - 1;
        return (
          <li key={`${entry.status}-${entry.at}-${index}`} className="relative">
            <span
              className={cn(
                'absolute -left-[21px] top-1.5 h-2 w-2 rounded-full ring-4 ring-white',
                isLatest ? 'bg-[#0E2F5A]' : 'bg-slate-300',
              )}
            />
            <div className="flex flex-wrap items-center gap-2">
              <ReportStatusBadge status={entry.status} />
              {entry.at && (
                <span className="text-[11px] font-medium tabular-nums text-slate-400">
                  {formatDateTimeId(entry.at)}
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{entry.note}</p>
            {entry.by && <p className="mt-1 text-[11px] text-slate-400">Oleh {entry.by}</p>}
          </li>
        );
      })}
    </ol>
  );
}

export function ReportProgressStepper({ status, className }) {
  if (status === 'Ditolak') {
    return (
      <div className={cn('flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700', className)}>
        <ShieldAlert className="h-4 w-4 shrink-0 text-slate-500" />
        <span className="font-semibold">Laporan ditolak setelah verifikasi</span>
      </div>
    );
  }
  const currentIdx = Math.max(0, PROGRESS_STAGES.indexOf(status));
  return (
    <ol className={cn('grid grid-cols-4 gap-2', className)}>
      {PROGRESS_STAGES.map((stage, index) => {
        const isDone = index < currentIdx || (index === currentIdx && stage === 'Selesai');
        const isCurrent = index === currentIdx && stage !== 'Selesai';
        return (
          <li key={stage} className="flex flex-col gap-1.5">
            <span
              className={cn(
                'h-1.5 w-full rounded-full transition-colors',
                isDone || isCurrent ? 'bg-[#0E2F5A]' : 'bg-slate-200',
              )}
            />
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  'inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9.5px] font-semibold tabular-nums',
                  isDone
                    ? 'bg-[#0E2F5A] text-white'
                    : isCurrent
                      ? 'border border-[#0E2F5A] bg-white text-[#0E2F5A]'
                      : 'bg-slate-100 text-slate-400',
                )}
              >
                {isDone ? <Check className="h-2.5 w-2.5" strokeWidth={2.5} /> : index + 1}
              </span>
              <span
                className={cn(
                  'truncate text-[11px] leading-tight',
                  isDone || isCurrent ? 'font-semibold text-[#0B1B31]' : 'font-medium text-slate-400',
                )}
              >
                {stage}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function Modal({ title, description, onClose, children, footer, size = 'lg' }) {
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-[#07111f]/60 p-0 sm:items-center sm:p-4">
      <button type="button" aria-label="Tutup dialog" className="absolute inset-0 cursor-default" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          'relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl',
          size === 'sm'
            ? 'max-w-md'
            : size === 'md'
              ? 'max-w-2xl'
              : size === 'balanced'
                ? 'max-w-[760px]'
                : 'max-w-4xl',
        )}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[#0d1b2e]">{title}</h2>
            {description && <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="shrink-0 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto ct-scroll px-5 py-4">{children}</div>
        {footer && <div className="shrink-0 border-t border-slate-200 bg-slate-50/70 px-5 py-3">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

export function ReportDetailModal({ report, onClose, footer, onOpenLocation }) {
  if (!report) return null;
  const hasBefore = Boolean(report.beforePhotoUrl && report.beforePhotoUrl.trim());
  const hasAfter = Boolean(report.afterPhotoUrl && report.afterPhotoUrl.trim());
  const durationLabel = formatResolutionDuration(report.date, report.completedAt);

  return (
    <Modal
      title={report.title}
      description={`${report.trackingCode} · ${report.locationName}`}
      onClose={onClose}
      footer={footer}
    >
      <div className="space-y-5">
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
          <ReportProgressStepper status={report.resolutionStatus} />
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-4">
            {hasBefore && hasAfter && report.resolutionStatus === 'Selesai' ? (
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                  Perbandingan Sebelum &amp; Sesudah Perbaikan
                </p>
                <BeforeAfterSlider
                  beforeImage={report.beforePhotoUrl}
                  afterImage={report.afterPhotoUrl}
                  beforeLabel="Sebelum"
                  afterLabel="Sesudah"
                  resolutionStatus={report.resolutionStatus}
                  enableInspect
                  inspectTitle={report.title}
                  className="aspect-[16/10] w-full"
                />
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                {hasBefore ? (
                  <img
                    src={report.beforePhotoUrl}
                    alt={`Bukti laporan ${report.title}`}
                    className="h-56 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-56 items-center justify-center text-xs font-medium text-slate-400">
                    Foto bukti belum tersedia
                  </div>
                )}
              </div>
            )}

            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Deskripsi laporan</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{report.description}</p>
            </div>

            {report.rejectionReason && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                <p className="text-xs font-bold text-red-800">Alasan penolakan</p>
                <p className="mt-1 text-xs leading-relaxed text-red-700">{report.rejectionReason}</p>
              </div>
            )}

            {report.followUpNote && (
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3">
                <p className="text-xs font-bold text-blue-900">
                  {report.resolutionStatus === 'Selesai' ? 'Informasi penyelesaian masalah' : 'Tindak lanjut terakhir'}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-blue-800">{report.followUpNote}</p>
              </div>
            )}

            {hasAfter && report.resolutionStatus !== 'Selesai' && (
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                  Dokumentasi setelah penanganan
                </h3>
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                  <img
                    src={report.afterPhotoUrl}
                    alt={`Dokumentasi setelah penanganan ${report.title}`}
                    className="h-48 w-full object-cover"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Informasi laporan</p>
                <ReportStatusBadge status={report.resolutionStatus} />
              </div>
              <dl className="mt-3 space-y-2.5 text-xs">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <div>
                    <dt className="font-semibold text-[#0d1b2e]">{report.locationName}</dt>
                    <dd className="mt-0.5 text-slate-500">
                      {report.address} · {report.district}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <User className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <div>
                    <dt className="font-semibold text-[#0d1b2e]">{report.reporter}</dt>
                    <dd className="mt-0.5 text-slate-500">{report.reporterId || 'Pelapor masyarakat'}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <div>
                    <dt className="font-semibold text-[#0d1b2e]">{formatDateId(report.date)}</dt>
                    <dd className="mt-0.5 text-slate-500">
                      {report.category || report.locationCategory} · {report.condition}
                    </dd>
                  </div>
                </div>
                {report.completedAt && (
                  <div className="flex items-start gap-2">
                    <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <div>
                      <dt className="font-semibold text-emerald-800">
                        Selesai {formatDateId(report.completedAt)}
                      </dt>
                      <dd className="mt-0.5 text-slate-500">
                        {durationLabel ? `Durasi penanganan: ${durationLabel}` : 'Tuntas ditangani'}
                        {report.completedBy ? ` · Oleh ${report.completedBy}` : ''}
                      </dd>
                    </div>
                  </div>
                )}
              </dl>

              {onOpenLocation && report.infraId && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenLocation(report.infraId);
                  }}
                  className="ct-btn ct-btn-secondary ct-btn-sm mt-4 w-full"
                >
                  Lihat Riwayat Lengkap Lokasi
                </button>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 p-4">
              <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Riwayat perubahan status</h3>
              <ReportTimeline report={report} className="mt-4" />
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
