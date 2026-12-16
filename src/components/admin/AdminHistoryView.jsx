import React, { useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, Clock3, Eye, History, ImageOff, MapPin, Search, XCircle } from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { Card, EmptyState } from '../ui';
import {
  ActionTooltip,
  AdminStatCard,
  ReportDetailModal,
  ReportStatusBadge,
  ReportTimeline,
  formatDateId,
  formatDateTimeId,
  formatResolutionDuration,
} from './adminUi';

export const AdminHistoryView = () => {
  const { reports, completedReports, rejectedReports } = useCivic();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Selesai');
  const [selectedReport, setSelectedReport] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  const sourceReports = useMemo(() => {
    if (statusFilter === 'Selesai') {
      return reports.filter((report) => report.resolutionStatus === 'Selesai');
    }
    return reports.filter((report) => report.resolutionStatus === 'Ditolak');
  }, [reports, statusFilter]);

  const filteredReports = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sourceReports;
    return sourceReports.filter((report) =>
      `${report.title} ${report.trackingCode} ${report.locationName} ${report.district} ${report.reporter}`
        .toLowerCase()
        .includes(q),
    );
  }, [sourceReports, query]);

  const averageDuration = useMemo(() => {
    const durations = sourceReports
      .map((report) => {
        if (!report.completedAt) return null;
        const start = new Date(`${report.date}T00:00:00`);
        const end = new Date(report.completedAt);
        if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
        return Math.max(0, (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      })
      .filter((value) => value !== null);
    if (durations.length === 0) return null;
    const avg = durations.reduce((sum, value) => sum + value, 0) / durations.length;
    return Math.max(1, Math.round(avg));
  }, [sourceReports]);

  const summary = [
    {
      label: 'Laporan selesai',
      value: completedReports,
      note: 'Lengkap dengan dokumentasi',
      icon: CheckCircle2,
      tone: 'blue',
    },
    {
      label: 'Laporan ditolak',
      value: rejectedReports,
      note: 'Tidak valid setelah verifikasi',
      icon: XCircle,
      tone: 'slate',
    },
    {
      label: 'Rata-rata penyelesaian',
      value: averageDuration === null ? '-' : `${averageDuration} hari`,
      note: 'Dihitung dari tanggal laporan',
      icon: Clock3,
      tone: 'slate',
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        {summary.map((item) => (
          <AdminStatCard
            key={item.label}
            label={item.label}
            value={item.value}
            note={item.note}
            icon={item.icon}
            tone={item.tone}
          />
        ))}
      </div>

      {/* Standalone Filter & Tab Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <div role="tablist" className="inline-flex rounded-lg border border-slate-200/90 bg-[#F4F6F9] p-1">
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'Selesai'}
            onClick={() => setStatusFilter('Selesai')}
            className={
              statusFilter === 'Selesai'
                ? 'inline-flex items-center gap-2 rounded-md bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0B1B31] ring-1 ring-slate-200/90 shadow-[0_1px_2px_rgba(11,27,49,0.06)]'
                : 'inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-medium text-slate-500 hover:text-[#0B1B31]'
            }
          >
            Selesai
            <span className="rounded-md bg-[#0E2F5A]/10 px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums text-[#0E2F5A]">
              {completedReports}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'Ditolak'}
            onClick={() => setStatusFilter('Ditolak')}
            className={
              statusFilter === 'Ditolak'
                ? 'inline-flex items-center gap-2 rounded-md bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0B1B31] ring-1 ring-slate-200/90 shadow-[0_1px_2px_rgba(11,27,49,0.06)]'
                : 'inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-medium text-slate-500 hover:text-[#0B1B31]'
            }
          >
            Ditolak
            <span className="rounded-md bg-slate-200/80 px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums text-slate-600">
              {rejectedReports}
            </span>
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari judul, kode, atau lokasi..."
            aria-label="Cari riwayat penyelesaian"
            className="ct-input pl-9"
          />
        </div>
      </div>

      {/* Consistent 3-Per-Row Card Grid */}
      {filteredReports.length === 0 ? (
        <Card>
          <EmptyState
            icon={History}
            title="Belum ada riwayat penyelesaian"
            description={
              statusFilter === 'Selesai'
                ? 'Laporan yang sudah diselesaikan administrator akan tampil di sini lengkap dengan dokumentasinya.'
                : 'Belum ada laporan yang ditolak setelah verifikasi.'
            }
            className="border-0 bg-transparent py-12"
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredReports.map((report) => {
            const isExpanded = expandedId === `${report.infraId}-${report.id}`;
            const duration = formatResolutionDuration(report.date, report.completedAt);
            const hasComparison = Boolean(report.beforePhotoUrl && report.afterPhotoUrl);
            const coverPhoto = report.afterPhotoUrl || report.beforePhotoUrl;

            return (
              <article
                key={`${report.infraId}-${report.id}`}
                className="flex flex-col rounded-2xl border border-slate-200/90 bg-white transition-colors hover:border-slate-300"
              >
                {/* Clean 16:10 Photo Header */}
                <div className="aspect-[16/10] w-full overflow-hidden rounded-t-2xl border-b border-slate-100 bg-slate-100">
                  {coverPhoto ? (
                    <img
                      src={coverPhoto}
                      alt={`Dokumentasi ${report.title}`}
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

                {/* Structured Body with Bottom-Locked Meta */}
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

                  {report.followUpNote && (
                    <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-slate-500">
                      {report.followUpNote}
                    </p>
                  )}
                  {report.rejectionReason && (
                    <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-red-700">
                      Alasan penolakan: {report.rejectionReason}
                    </p>
                  )}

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
                        <CalendarDays className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <dt className="sr-only">Tanggal</dt>
                        <dd className="min-w-0 truncate tabular-nums">
                          {report.completedAt ? (
                            <>
                              <span className="font-medium text-[#0E2F5A]">
                                Selesai {formatDateId(report.completedAt)}
                              </span>
                              {duration ? ` · ${duration}` : ''}
                            </>
                          ) : (
                            <span>Dilaporkan {formatDateId(report.date)}</span>
                          )}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                {/* Expandable Timeline & Before/After Panel */}
                {isExpanded && (
                  <div className="space-y-4 border-t border-slate-100 bg-[#FAFBFD] p-4">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-700">
                        Riwayat perubahan status
                      </h4>
                      <ReportTimeline report={report} className="mt-2.5" />
                    </div>

                    <div className="space-y-2 border-t border-slate-200/70 pt-3">
                      <h4 className="text-xs font-semibold text-slate-700">
                        Dokumentasi sebelum &amp; sesudah
                      </h4>
                      {hasComparison ? (
                        <div className="grid grid-cols-2 gap-2">
                          <figure className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                            <img
                              src={report.beforePhotoUrl}
                              alt={`Sebelum: ${report.title}`}
                              className="h-24 w-full object-cover"
                            />
                            <figcaption className="px-2 py-1 text-[10.5px] font-medium text-slate-500">
                              Sebelum
                            </figcaption>
                          </figure>
                          <figure className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                            <img
                              src={report.afterPhotoUrl}
                              alt={`Sesudah: ${report.title}`}
                              className="h-24 w-full object-cover"
                            />
                            <figcaption className="px-2 py-1 text-[10.5px] font-medium text-[#0E2F5A]">
                              Sesudah
                            </figcaption>
                          </figure>
                        </div>
                      ) : (
                        <p className="rounded-lg border border-dashed border-slate-200 bg-white px-3 py-4 text-center text-xs text-slate-500">
                          Dokumentasi sebelum dan sesudah belum lengkap.
                        </p>
                      )}

                      {report.completedAt && (
                        <p className="text-[11px] text-slate-500">
                          Diselesaikan {formatDateTimeId(report.completedAt)}
                          {report.completedBy ? ` oleh ${report.completedBy}` : ''}.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Card Footer — Keeps "Riwayat Status" Text + Icon Detail */}
                <div className="flex items-center justify-between gap-2 rounded-b-2xl border-t border-slate-100 bg-[#FAFBFD] px-5 py-3">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : `${report.infraId}-${report.id}`)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#0B1B31] transition-colors hover:border-slate-300 hover:bg-slate-50"
                  >
                    <History className="h-3.5 w-3.5 text-slate-500" />
                    <span>{isExpanded ? 'Tutup Riwayat' : 'Riwayat Status'}</span>
                  </button>

                  <ActionTooltip label="Lihat detail" align="right">
                    <button
                      type="button"
                      onClick={() => setSelectedReport(report)}
                      aria-label={`Lihat detail ${report.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0E2F5A] text-white transition-colors hover:bg-[#092140]"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </ActionTooltip>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ReportDetailModal report={selectedReport} onClose={() => setSelectedReport(null)} />
    </div>
  );
};

export default AdminHistoryView;
