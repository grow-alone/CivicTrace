import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  FileText,
  ImageOff,
  MapPin,
  Printer,
  RotateCcw,
  Search,
  User,
  Wrench,
} from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { Card, EmptyState } from '../ui';
import {
  REPORT_STATUSES,
  ReportDetailModal,
  ReportStatusBadge,
  formatDateId,
} from './adminUi';
import { ReportHandlingModal } from './ReportHandlingModal';

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export const AdminReportsView = () => {
  const { reports, categories, authUser, handleReport, setActiveTab } = useCivic();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [categoryFilter, setCategoryFilter] = useState('Semua');
  const [selectedReport, setSelectedReport] = useState(null);
  const [handlingReport, setHandlingReport] = useState(null);
  const [notice, setNotice] = useState('');

  const handleSaveStatusUpdate = (payload) => {
    if (!handlingReport) return;
    handleReport(handlingReport.infraId, handlingReport.id, {
      ...payload,
      actor: authUser?.name || 'Administrator',
    });
    const title = handlingReport.title;
    setHandlingReport(null);
    setNotice(`Status laporan "${title}" diperbarui menjadi ${payload.status}.`);
    window.setTimeout(() => setNotice(''), 4000);
  };

  const filteredReports = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reports.filter((report) => {
      if (statusFilter !== 'Semua' && report.resolutionStatus !== statusFilter) return false;
      const cat = report.category || report.locationCategory;
      if (categoryFilter !== 'Semua' && cat !== categoryFilter) return false;
      if (q) {
        const hay = `${report.title} ${report.trackingCode} ${report.reporter} ${report.reporterId || ''} ${report.locationName} ${report.address} ${report.district}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [reports, query, statusFilter, categoryFilter]);

  const hasActiveFilter =
    query.trim() !== '' || statusFilter !== 'Semua' || categoryFilter !== 'Semua';

  const handleReset = () => {
    setQuery('');
    setStatusFilter('Semua');
    setCategoryFilter('Semua');
  };

  const handleExportCsv = () => {
    if (filteredReports.length === 0) return;
    const headers = [
      'Kode Pelacakan',
      'Judul Laporan',
      'Pelapor',
      'Identitas Pelapor',
      'Lokasi',
      'Alamat',
      'Kecamatan',
      'Kategori',
      'Kondisi',
      'Status',
      'Tanggal',
    ];
    const rows = [
      headers.map(escapeCsvCell).join(','),
      ...filteredReports.map((r) =>
        [
          r.trackingCode,
          r.title,
          r.reporter,
          r.reporterId || 'Warga',
          r.locationName,
          r.address,
          r.district,
          r.category || r.locationCategory,
          r.condition,
          r.resolutionStatus,
          r.date,
        ]
          .map(escapeCsvCell)
          .join(','),
      ),
    ];
    const blob = new Blob([`\uFEFF${rows.join('\r\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `civictrace-manajemen-aduan-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice(`Berhasil mengunduh ${filteredReports.length} data aduan ke CSV.`);
    window.setTimeout(() => setNotice(''), 3500);
  };

  return (
    <div className="space-y-5">
      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{notice}</span>
        </div>
      )}

      {/* Filter & Export Bar */}
      <Card className="no-print space-y-3 p-3.5 sm:p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari judul, kode CT, pelapor, atau lokasi..."
              aria-label="Cari laporan masyarakat"
              className="ct-input pl-9"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter status laporan"
              className="ct-select"
            >
              <option value="Semua">Status: Semua ({reports.length})</option>
              {REPORT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter kategori laporan"
              className="ct-select"
            >
              <option value="Semua">Kategori: Semua</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-1">
            <button
              type="button"
              onClick={handleReset}
              disabled={!hasActiveFilter}
              title="Reset filter"
              aria-label="Reset filter"
              className="ct-btn ct-btn-secondary w-full disabled:opacity-40"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <span className="text-xs text-slate-500 tabular-nums">
            Menampilkan <strong className="font-semibold text-[#0B1B31]">{filteredReports.length}</strong> dari {reports.length} laporan
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="ct-btn ct-btn-secondary ct-btn-sm"
            >
              <Printer className="h-4 w-4" />
              Cetak
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredReports.length === 0}
              className="ct-btn ct-btn-primary ct-btn-sm disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              Unduh CSV ({filteredReports.length})
            </button>
          </div>
        </div>
      </Card>

      {/* Card Grid Layout */}
      {filteredReports.length === 0 ? (
        <Card className="overflow-hidden">
          <EmptyState
            icon={FileText}
            title="Tidak ada aduan ditemukan"
            description="Ubah kata kunci atau kombinasi filter status dan kategori untuk melihat data laporan."
            action={
              hasActiveFilter && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="ct-btn ct-btn-secondary ct-btn-sm"
                >
                  Reset Filter
                </button>
              )
            }
            className="border-0 bg-transparent py-14"
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredReports.map((report) => {
            const categoryLabel = report.category || report.locationCategory;
            const cardPhoto =
              report.resolutionStatus === 'Selesai' && report.afterPhotoUrl
                ? report.afterPhotoUrl
                : report.beforePhotoUrl;
            return (
              <article
                key={`${report.infraId}-${report.id}`}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-colors hover:border-slate-300"
              >
                {/* Clean Photographic Header */}
                <div className="aspect-[16/10] w-full overflow-hidden border-b border-slate-100 bg-slate-100">
                  {cardPhoto ? (
                    <img
                      src={cardPhoto}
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

                {/* Card Body */}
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

                  {report.description && (
                    <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-slate-500">
                      {report.description}
                    </p>
                  )}

                  <div className="mt-auto pt-4">
                    <dl className="space-y-2 border-t border-slate-100 pt-3.5 text-xs">
                      <div className="flex items-start gap-2">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <div className="min-w-0">
                          <dt className="sr-only">Lokasi</dt>
                          <dd className="truncate font-medium text-[#0B1B31]">
                            {report.locationName}
                          </dd>
                          <dd className="truncate text-[11.5px] text-slate-500">
                            {report.address} · {report.district}
                          </dd>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-slate-600">
                        <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <dt className="sr-only">Pelapor dan kategori</dt>
                        <dd className="min-w-0 truncate">
                          <span className="font-medium text-[#0B1B31]">{report.reporter}</span>
                          <span className="mx-1.5 text-slate-300">·</span>
                          <span>{categoryLabel}</span>
                          <span className="mx-1.5 text-slate-300">·</span>
                          <span className="text-slate-500">{report.condition}</span>
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="no-print flex items-center justify-between gap-2 border-t border-slate-100 bg-[#FAFBFD] px-5 py-3">
                  <span className="text-xs tabular-nums text-slate-500">
                    {formatDateId(report.date)}
                  </span>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {(report.resolutionStatus === 'Diverifikasi' ||
                      report.resolutionStatus === 'Dalam Penanganan' ||
                      report.resolutionStatus === 'Selesai') && (
                      <button
                        type="button"
                        onClick={() => setHandlingReport(report)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0E2F5A] px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#092140]"
                      >
                        <Wrench className="h-3.5 w-3.5" />
                        <span>Status &amp; Bukti</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedReport(report)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#0B1B31] transition-colors hover:border-slate-300 hover:bg-slate-50"
                    >
                      <Eye className="h-3.5 w-3.5 text-slate-500" />
                      <span>Detail</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ReportDetailModal
        report={selectedReport}
        onClose={() => setSelectedReport(null)}
        footer={
          selectedReport && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-slate-500">
                Butuh verifikasi atau tindak lanjut?
              </span>
              <div className="flex items-center gap-2">
                {selectedReport.resolutionStatus === 'Dilaporkan' && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedReport(null);
                      setActiveTab('admin-verification');
                    }}
                    className="ct-btn ct-btn-primary ct-btn-sm"
                  >
                    Buka Verifikasi
                  </button>
                )}
                {(selectedReport.resolutionStatus === 'Diverifikasi' ||
                  selectedReport.resolutionStatus === 'Dalam Penanganan' ||
                  selectedReport.resolutionStatus === 'Selesai') && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = selectedReport;
                      setSelectedReport(null);
                      setHandlingReport(target);
                    }}
                    className="ct-btn ct-btn-primary ct-btn-sm"
                  >
                    <Wrench className="h-3.5 w-3.5" />
                    Perbarui Status &amp; Bukti
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  className="ct-btn ct-btn-secondary ct-btn-sm"
                >
                  Tutup
                </button>
              </div>
            </div>
          )
        }
      />

      <ReportHandlingModal
        report={handlingReport}
        onClose={() => setHandlingReport(null)}
        onSave={handleSaveStatusUpdate}
      />
    </div>
  );
};

export default AdminReportsView;
