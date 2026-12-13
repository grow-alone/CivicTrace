import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import {
  getDamageIncidentCount,
  isActiveRecurringLocation,
} from '../../data/seedData';
import { StatusIndicator } from '../StatusIndicator';
import type { InfraCategory } from '../../types/civic';

type QueueStage = 'pending' | 'in_progress' | 'completed';

const CATEGORIES: InfraCategory[] = [
  'Jalan',
  'Jembatan',
  'Drainase',
  'Lampu Jalan',
  'Trotoar',
];

const MONTH_SHORT_ID: Record<string, string> = {
  '01': 'Jan',
  '02': 'Feb',
  '03': 'Mar',
  '04': 'Apr',
  '05': 'Mei',
  '06': 'Jun',
  '07': 'Jul',
  '08': 'Agu',
  '09': 'Sep',
  '10': 'Okt',
  '11': 'Nov',
  '12': 'Des',
};

function formatDateId(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const [year, month, day] = parts;
  return `${Number(day)} ${MONTH_SHORT_ID[month] ?? month} ${year}`;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function ReportsView() {
  const { items, openInfraDetail, updateInfrastructureManagement } = useCivic();

  const [stage, setStage] = useState<QueueStage>('pending');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'Semua' | InfraCategory>('Semua');
  const [exportOpen, setExportOpen] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const exportMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        exportMenuRef.current &&
        !exportMenuRef.current.contains(event.target as Node)
      ) {
        setExportOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setExportOpen(false);
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const stageCounts = useMemo(() => {
    let pending = 0;
    let inProgress = 0;
    let completed = 0;
    for (const item of items) {
      if (item.resolutionStatus === 'Dilaporkan') pending += 1;
      else if (item.resolutionStatus === 'Selesai') completed += 1;
      else inProgress += 1;
    }
    return { pending, inProgress, completed };
  }, [items]);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((item) => {
        if (stage === 'pending' && item.resolutionStatus !== 'Dilaporkan') return false;
        if (
          stage === 'in_progress' &&
          item.resolutionStatus !== 'Diverifikasi' &&
          item.resolutionStatus !== 'Dalam Penanganan'
        ) {
          return false;
        }
        if (stage === 'completed' && item.resolutionStatus !== 'Selesai') return false;

        if (categoryFilter !== 'Semua' && item.category !== categoryFilter) {
          return false;
        }
        if (q) {
          const matchesName = item.name.toLowerCase().includes(q);
          const matchesAddress = item.address.toLowerCase().includes(q);
          const matchesDistrict = item.district.toLowerCase().includes(q);
          const matchesCategory = item.category.toLowerCase().includes(q);
          if (!matchesName && !matchesAddress && !matchesDistrict && !matchesCategory) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated));
  }, [items, stage, query, categoryFilter]);

  const hasActiveFilter = query.trim().length > 0 || categoryFilter !== 'Semua';

  const handleResetFilters = () => {
    setQuery('');
    setCategoryFilter('Semua');
  };

  const showNotice = (msg: string) => {
    setFeedbackMessage(msg);
    window.setTimeout(() => setFeedbackMessage(null), 3500);
  };

  const handleQuickVerify = (infraId: string, infraName: string) => {
    updateInfrastructureManagement(infraId, {
      resolutionStatus: 'Diverifikasi',
      managementNote: 'Laporan diverifikasi oleh pengelola dan masuk antrean penanganan.',
    });
    showNotice(`${infraName} berhasil diverifikasi dan dipindahkan ke tab Sedang Diproses.`);
  };

  const handlePrint = () => {
    setExportOpen(false);
    window.print();
  };

  const handleDownloadCsv = () => {
    setExportOpen(false);
    if (filteredRows.length === 0) return;

    const headers = [
      'No',
      'Nama Infrastruktur',
      'Kategori',
      'Alamat',
      'Kecamatan',
      'Kondisi',
      'Status Penanganan',
      'Jumlah Insiden',
      'Jumlah Kerusakan',
      'Masalah Berulang Aktif',
      'Pembaruan Terakhir',
    ];

    const csvRows = [
      headers.map(escapeCsvCell).join(','),
      ...filteredRows.map((item, idx) =>
        [
          idx + 1,
          item.name,
          item.category,
          item.address,
          item.district,
          item.condition,
          item.resolutionStatus,
          item.incidents.length,
          getDamageIncidentCount(item),
          isActiveRecurringLocation(item) ? 'Ya' : 'Tidak',
          item.lastUpdated,
        ]
          .map(escapeCsvCell)
          .join(',')
      ),
    ];

    const bom = '\uFEFF';
    const blob = new Blob([bom + csvRows.join('\r\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `civictrace-laporan-${stage}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showNotice(`Berhasil mengunduh ${filteredRows.length} data laporan ke format CSV.`);
  };

  const stageMeta: Record<QueueStage, { label: string; description: string }> = {
    pending: {
      label: 'Belum Diverifikasi',
      description: 'Laporan warga baru yang menunggu pengecekan dan verifikasi petugas.',
    },
    in_progress: {
      label: 'Sedang Diproses',
      description: 'Laporan terverifikasi dan pekerjaan yang sedang ditangani di lapangan.',
    },
    completed: {
      label: 'Selesai',
      description: 'Arsip lokasi yang penanganannya telah tuntas.',
    },
  };

  return (
    <div className="space-y-5">
      {/* Printable Header */}
      <div className="hidden print-only border-b border-slate-300 pb-4 mb-4">
        <div className="flex items-baseline justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              CivicTrace | Antrean & Laporan Pengelola Kota Banjar
            </p>
            <h1 className="text-xl font-bold text-[#0E2642] mt-1">
              Daftar Laporan: {stageMeta[stage].label}
            </h1>
          </div>
          <p className="text-xs text-slate-600 tabular-nums">
            Dicetak: {formatDateId(new Date().toISOString().slice(0, 10))}
          </p>
        </div>
      </div>

      {/* Screen Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0E2642]">
            Antrean & Laporan
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola laporan masuk secara terpisah berdasarkan tahap penanganannya.
          </p>
        </div>

        {/* Export Dropdown */}
        <div className="relative self-start sm:self-auto" ref={exportMenuRef}>
          <button
            type="button"
            onClick={() => setExportOpen((prev) => !prev)}
            aria-expanded={exportOpen}
            aria-haspopup="menu"
            className="inline-flex items-center gap-2 rounded-lg bg-[#0E2642] px-4 py-2 text-sm font-semibold text-white hover:bg-[#16385F] transition-colors"
          >
            <Download className="h-4 w-4" />
            Export
            <ChevronDown
              className={`h-4 w-4 transition-transform ${exportOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {exportOpen && (
            <div
              role="menu"
              className="absolute right-0 z-20 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
            >
              <button
                type="button"
                role="menuitem"
                onClick={handlePrint}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-[#0E2642] hover:bg-slate-50 transition-colors"
              >
                <Printer className="h-4 w-4 text-slate-500" />
                <span>Cetak / PDF</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={handleDownloadCsv}
                disabled={filteredRows.length === 0}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-[#0E2642] hover:bg-slate-50 disabled:opacity-50 transition-colors"
              >
                <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                <span>Unduh CSV ({filteredRows.length})</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 3-Stage Workflow Tabs */}
      <div className="border-b border-slate-200 no-print">
        <div className="flex items-center gap-1 overflow-x-auto" role="tablist" aria-label="Tahap antrean laporan">
          {(
            [
              { key: 'pending', label: 'Belum Diverifikasi', count: stageCounts.pending },
              { key: 'in_progress', label: 'Sedang Diproses', count: stageCounts.inProgress },
              { key: 'completed', label: 'Selesai', count: stageCounts.completed },
            ] as const
          ).map((tab) => {
            const active = stage === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStage(tab.key)}
                className={`relative px-4 py-3 text-sm font-semibold whitespace-nowrap inline-flex items-center gap-2 transition-colors ${
                  active ? 'text-[#0E2642]' : 'text-slate-500 hover:text-[#0E2642]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-xs tabular-nums ${
                    active
                      ? 'bg-[#0E2642] text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {tab.count}
                </span>
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#0E2642]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Feedback Banner */}
      {feedbackMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-[#0E2642] no-print"
        >
          <span className="inline-flex items-center gap-2">
            <Check className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{feedbackMessage}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            aria-label="Tutup notifikasi"
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Clean Search & Category Filter Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <p className="text-xs text-slate-500">{stageMeta[stage].description}</p>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari lokasi..."
              aria-label="Cari lokasi"
              className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-1.5 text-sm text-[#0E2642] placeholder:text-slate-400 focus:border-[#1D5FD6] focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'Semua' | InfraCategory)}
            aria-label="Filter kategori"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-[#0E2642] focus:border-[#1D5FD6] focus:outline-none"
          >
            <option value="Semua">Semua Kategori</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleResetFilters}
              aria-label="Reset filter"
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-500 hover:text-[#0E2642]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Table Container */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {filteredRows.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <FileText className="h-6 w-6 text-slate-400 mb-2" />
            <p className="text-sm font-semibold text-[#0E2642]">
              Tidak ada laporan pada tahap {stageMeta[stage].label}
            </p>
            <p className="mt-1 text-xs text-slate-500 max-w-sm">
              {hasActiveFilter
                ? 'Coba ubah kata kunci pencarian atau pilih kategori lain.'
                : 'Semua laporan pada tahap ini sudah diproses.'}
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0E2642] hover:bg-slate-50"
              >
                Reset Filter
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3 w-[30%]">Lokasi Infrastruktur</th>
                  <th className="px-4 py-3 w-[13%]">Kategori</th>
                  <th className="px-4 py-3 w-[15%]">Kondisi</th>
                  <th className="px-4 py-3 w-[16%]">Tahap</th>
                  <th className="px-4 py-3 w-[12%]">Pembaruan</th>
                  <th className="px-4 py-3 w-[14%] text-right no-print">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredRows.map((item) => {
                  const activeRecurring = isActiveRecurringLocation(item);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-3.5 align-middle">
                        <p className="font-semibold text-[#0E2642] leading-snug">
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 truncate max-w-[260px]">
                          {item.district} · {item.incidents.length} catatan
                          {activeRecurring ? ' · Berulang' : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-middle text-xs font-medium text-slate-600">
                        {item.category}
                      </td>
                      <td className="px-4 py-3.5 align-middle">
                        <StatusIndicator status={item.condition} subtle />
                      </td>
                      <td className="px-4 py-3.5 align-middle">
                        <StatusIndicator status={item.resolutionStatus} />
                      </td>
                      <td className="px-4 py-3.5 align-middle text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {formatDateId(item.lastUpdated)}
                      </td>
                      <td className="px-4 py-3.5 align-middle text-right whitespace-nowrap no-print">
                        <div className="inline-flex items-center justify-end gap-2">
                          {stage === 'pending' && (
                            <button
                              type="button"
                              onClick={() => handleQuickVerify(item.id, item.name)}
                              className="rounded-md bg-[#0E2642] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#16385F] transition-colors"
                            >
                              Verifikasi
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openInfraDetail(item.id)}
                            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#0E2642] hover:border-[#1D5FD6] hover:text-[#1D5FD6] transition-colors"
                          >
                            {stage === 'completed' ? 'Lihat' : 'Kelola'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default ReportsView;
