import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  FilePenLine,
  Info,
  List,
  MapPin,
  MessageSquare,
  RotateCcw,
  Search,
  ShieldAlert,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { BANJAR_DISTRICTS } from '../../data/seedData';
import { StatusIndicator } from '../StatusIndicator';

const STATUS_STEPS = ['Dilaporkan', 'Diverifikasi', 'Dalam Penanganan', 'Selesai'];
const CONDITION_OPTIONS = ['Rusak Berat', 'Rusak Ringan', 'Baik'];

const STATUS_TABS = [
  { id: 'all', label: 'Semua' },
  { id: 'Dilaporkan', label: 'Dilaporkan' },
  { id: 'Diverifikasi', label: 'Diverifikasi' },
  { id: 'Dalam Penanganan', label: 'Dalam Penanganan' },
  { id: 'Selesai', label: 'Selesai' },
  { id: 'deleted', label: 'Dihapus' },
];

const DELETE_REASON_CATEGORIES = [
  'Laporan Duplikat',
  'Di Luar Wilayah Kota Banjar',
  'Data / Foto Tidak Valid',
  'Laporan Palsu / Spam',
  'Lainnya',
];

const MONTH_ID = {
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

function formatDateId(iso) {
  if (!iso) return '-';
  const parts = iso.slice(0, 10).split('-');
  if (parts.length !== 3) return iso;
  return `${Number(parts[2])} ${MONTH_ID[parts[1]] ?? parts[1]} ${parts[0]}`;
}

export function AdminReportsView() {
  const {
    items,
    deletedReports,
    openInfraDetail,
    updateInfrastructureManagement,
    deleteInfrastructureReport,
    restoreDeletedReport,
    permanentlyDeleteReport,
    permanentlyDeleteAllReports,
  } = useCivic();

  const [statusTab, setStatusTab] = useState('all');
  const [districtFilter, setDistrictFilter] = useState('Semua');
  const [query, setQuery] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const [confirmClearAllDeleted, setConfirmClearAllDeleted] = useState(false);

  // Progress Report Modal State (Admin adds officer update; NEVER edits citizen's original report)
  const [progressTarget, setProgressTarget] = useState(null);
  const [nextStatus, setNextStatus] = useState('Diverifikasi');
  const [nextCondition, setNextCondition] = useState('Rusak Ringan');
  const [officerNote, setOfficerNote] = useState('');
  const [afterPhotoUrl, setAfterPhotoUrl] = useState('');
  const [afterPhotoName, setAfterPhotoName] = useState('');
  const [progressError, setProgressError] = useState('');
  const fileInputRef = useRef(null);

  // Delete Modal State (Mandatory explanation required!)
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteReasonCategory, setDeleteReasonCategory] = useState(DELETE_REASON_CATEGORIES[0]);
  const [deleteReasonText, setDeleteReasonText] = useState('');
  const [deleteError, setDeleteError] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(''), 3600);
  };

  const tabCounts = useMemo(() => {
    const counts = {
      all: items.length,
      Dilaporkan: 0,
      Diverifikasi: 0,
      'Dalam Penanganan': 0,
      Selesai: 0,
      deleted: (deletedReports || []).length,
    };
    for (const item of items) {
      if (counts[item.resolutionStatus] !== undefined) {
        counts[item.resolutionStatus] += 1;
      }
    }
    return counts;
  }, [items, deletedReports]);

  const filteredItems = useMemo(() => {
    if (statusTab === 'deleted') return [];
    const q = query.trim().toLowerCase();
    return items
      .filter((item) => {
        if (statusTab !== 'all' && item.resolutionStatus !== statusTab) return false;
        if (districtFilter !== 'Semua' && item.district !== districtFilter) return false;
        if (!q) return true;
        const citizenIncident =
          item.incidents.find((inc) => inc.reporter !== 'Pengelola Infrastruktur') ??
          item.incidents[0];
        return (
          item.name.toLowerCase().includes(q) ||
          item.address.toLowerCase().includes(q) ||
          item.district.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          (citizenIncident?.title || '').toLowerCase().includes(q) ||
          (citizenIncident?.description || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated));
  }, [items, statusTab, districtFilter, query]);

  const filteredDeleted = useMemo(() => {
    if (statusTab !== 'deleted') return [];
    const q = query.trim().toLowerCase();
    return (deletedReports || []).filter((entry) => {
      if (districtFilter !== 'Semua' && entry.district !== districtFilter) return false;
      if (!q) return true;
      return (
        entry.name.toLowerCase().includes(q) ||
        entry.district.toLowerCase().includes(q) ||
        entry.reason.toLowerCase().includes(q) ||
        entry.reasonCategory.toLowerCase().includes(q)
      );
    });
  }, [deletedReports, statusTab, districtFilter, query]);

  const openProgressModal = (item) => {
    setProgressTarget(item);
    setNextStatus(
      item.resolutionStatus === 'Dilaporkan'
        ? 'Diverifikasi'
        : item.resolutionStatus === 'Diverifikasi'
          ? 'Dalam Penanganan'
          : item.resolutionStatus,
    );
    setNextCondition(item.condition);
    setOfficerNote('');
    setAfterPhotoUrl(item.afterPhotoUrl || '');
    setAfterPhotoName('');
    setProgressError('');
  };

  const handleAfterPhotoSelect = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProgressError('File bukti harus berupa gambar (JPG, PNG, atau WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setProgressError('Ukuran foto maksimal 5 MB.');
      return;
    }
    setProgressError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAfterPhotoUrl(reader.result);
        setAfterPhotoName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitProgress = (event) => {
    event.preventDefault();
    if (!progressTarget) return;

    const trimmedNote = officerNote.trim();
    if (trimmedNote.length < 8) {
      setProgressError('Catatan laporan petugas wajib diisi minimal 8 karakter.');
      return;
    }

    const effectiveCondition = nextStatus === 'Selesai' ? 'Baik' : nextCondition;

    updateInfrastructureManagement(progressTarget.id, {
      resolutionStatus: nextStatus,
      condition: effectiveCondition,
      afterPhotoUrl: afterPhotoUrl,
      afterCaption: afterPhotoUrl
        ? `Dokumentasi hasil penanganan (${formatDateId(new Date().toISOString().slice(0, 10))})`
        : progressTarget.afterCaption,
      managementNote: trimmedNote,
    });

    const locationLabel = progressTarget.name;
    setProgressTarget(null);
    showToast(
      nextStatus === 'Selesai'
        ? `Laporan petugas untuk "${locationLabel}" selesai dan dipublikasikan ke Bukti Penanganan.`
        : `Status "${locationLabel}" diperbarui ke ${nextStatus} beserta catatan petugas.`,
    );
  };

  const openDeleteModal = (item) => {
    setDeleteTarget(item);
    setDeleteReasonCategory(DELETE_REASON_CATEGORIES[0]);
    setDeleteReasonText('');
    setDeleteError('');
  };

  const handleConfirmDelete = (event) => {
    event.preventDefault();
    if (!deleteTarget) return;

    const result = deleteInfrastructureReport(deleteTarget.id, {
      reasonCategory: deleteReasonCategory,
      reason: deleteReasonText,
      deletedBy: 'Admin Pengelola',
    });

    if (!result.ok) {
      setDeleteError(result.error);
      return;
    }

    const removedName = deleteTarget.name;
    setDeleteTarget(null);
    showToast(`Laporan "${removedName}" telah dihapus dan alasannya dicatat di tab Dihapus.`);
  };

  return (
    <div className="w-full space-y-5 pb-12">
      {/* Feedback Banner */}
      {toastMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-xs font-semibold text-emerald-900"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{toastMessage}</span>
          </span>
          <button
            type="button"
            onClick={() => setToastMessage('')}
            aria-label="Tutup notifikasi"
            className="rounded p-1 text-emerald-700 hover:bg-emerald-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Clean Single-Row Filter Pill Bar + District Filter + Search */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Filter status laporan admin"
        >
          {STATUS_TABS.map((tab) => {
            const isActive = statusTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setStatusTab(tab.id)}
                className={`inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#0E2F5A] text-white shadow-[0_2px_8px_rgba(14,47,90,0.2)]'
                    : 'bg-[#E9EFF6] text-[#334155] hover:bg-[#DCE6F2] hover:text-[#0B1B31]'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`tabular-nums ${isActive ? 'text-sky-100' : 'text-[#475569]'}`}>
                  ({tabCounts[tab.id]})
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <select
            aria-label="Filter kecamatan"
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="w-full rounded-full border border-slate-200/90 bg-white px-4 py-2 text-xs font-medium text-[#0B1B31] shadow-[0_1px_2px_rgba(11,27,49,0.03)] focus:border-[#1D5FD6] focus:outline-none sm:w-44"
          >
            <option value="Semua">Semua Kecamatan</option>
            {BANJAR_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <div className="relative w-full sm:w-48">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari laporan..."
              aria-label="Cari laporan warga"
              className="w-full rounded-full border border-slate-200/90 bg-white py-2 pl-9 pr-4 text-xs text-[#0B1B31] shadow-[0_1px_2px_rgba(11,27,49,0.03)] placeholder:text-slate-400 focus:border-[#1D5FD6] focus:outline-none focus:ring-2 focus:ring-[#1D5FD6]/15"
            />
          </div>
        </div>
      </div>

      {/* Deleted Reports Audit Tab with Undo (Restore), Permanent Delete, and Delete All */}
      {statusTab === 'deleted' ? (
        filteredDeleted.length === 0 ? (
          <div className="rounded-[18px] border border-slate-200/80 bg-white px-6 py-14 text-center shadow-[0_2px_10px_rgba(11,27,49,0.04)]">
            <h2 className="text-base font-bold text-[#0B1B31]">Belum ada laporan yang dihapus</h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              Setiap laporan yang dihapus oleh admin beserta alasan penghapusannya akan tercatat rapi di sini dan dapat dipulihkan atau dihapus permanen.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Bulk Clear Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-xs">
              <span className="font-medium text-slate-600 tabular-nums">
                Menampilkan <strong className="text-[#0B1B31]">{filteredDeleted.length}</strong> laporan di arsip terhapus
              </span>

              {confirmClearAllDeleted ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-red-700">
                    Hapus semua arsip secara permanen?
                  </span>
                  <button
                    type="button"
                    onClick={() => setConfirmClearAllDeleted(false)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      permanentlyDeleteAllReports();
                      setConfirmClearAllDeleted(false);
                      showToast('Seluruh arsip laporan terhapus telah dibersihkan secara permanen.');
                    }}
                    className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    Ya, Hapus Semua
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearAllDeleted(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus Semua Permanen</span>
                </button>
              )}
            </div>

            {filteredDeleted.map((entry) => (
              <article
                key={entry.id}
                className="rounded-[18px] border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(11,27,49,0.04)] sm:p-6 space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 tabular-nums">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span>Dihapus {formatDateId(entry.deletedAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span>Oleh {entry.deletedBy}</span>
                  </span>
                  <StatusIndicator status="Dihapus" />
                </div>

                <div>
                  <h2 className="text-[17px] font-bold text-[#0B1B31]">{entry.name}</h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {entry.address}, {entry.district} · {entry.category} · Pelapor: {entry.reporter}
                  </p>
                </div>

                <div className="border-l-2 border-red-300 pl-3.5 text-xs text-slate-700">
                  <p className="font-semibold text-red-800">
                    Alasan ({entry.reasonCategory}):
                  </p>
                  <p className="mt-0.5 leading-relaxed text-slate-600">{entry.reason}</p>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3.5">
                  {entry.snapshot && (
                    <button
                      type="button"
                      onClick={() => {
                        const res = restoreDeletedReport(entry.id);
                        if (res.ok) {
                          showToast(`Laporan "${entry.name}" berhasil dipulihkan ke daftar aktif.`);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1B31] transition-colors hover:bg-slate-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-[#1D5FD6]" />
                      <span>Pulihkan (Undo)</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      permanentlyDeleteReport(entry.id);
                      showToast(`Laporan "${entry.name}" telah dihapus secara permanen.`);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Hapus Permanen</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )
      ) : filteredItems.length === 0 ? (
        <div className="rounded-[18px] border border-slate-200/80 bg-white px-6 py-14 text-center shadow-[0_2px_10px_rgba(11,27,49,0.04)]">
          <h2 className="text-base font-bold text-[#0B1B31]">
            {items.length === 0 ? 'Belum ada laporan masuk' : 'Tidak ada laporan yang cocok dengan filter'}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
            {items.length === 0
              ? 'Laporan kerusakan infrastruktur yang dikirim warga Kota Banjar akan muncul otomatis di sini untuk diverifikasi dan ditindaklanjuti.'
              : 'Coba pilih tab status lain atau hapus kata kunci pencarian.'}
          </p>
        </div>
      ) : (
        /* Active Reports List — unified visual layout with Mode Warga + clear Admin actions */
        <div className="space-y-4">
          {filteredItems.map((item) => {
            const citizenIncident =
              item.incidents.find((inc) => inc.reporter !== 'Pengelola Infrastruktur') ??
              item.incidents[0];
            const latestOfficerIncident = [...item.incidents]
              .reverse()
              .find((inc) => inc.reporter === 'Pengelola Infrastruktur');
            const currentIdx = STATUS_STEPS.indexOf(item.resolutionStatus);
            const previewPhoto = citizenIncident?.photoUrl || item.beforePhotoUrl;

            return (
              <article
                key={item.id}
                className="overflow-hidden rounded-[18px] border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(11,27,49,0.04)] sm:p-6 space-y-5"
              >
                {/* Top Summary: Aligned Photo + Clean Unboxed Citizen Statement + Single Primary Status */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  {previewPhoto && (
                    <img
                      src={previewPhoto}
                      alt={`Foto laporan ${item.name}`}
                      className="h-44 w-full shrink-0 rounded-xl border border-slate-100 object-cover sm:h-[112px] sm:w-[152px]"
                    />
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500">
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          <span>{formatDateId(citizenIncident?.date || item.lastUpdated)}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 text-slate-400" />
                          <span>{citizenIncident?.reporter || 'Warga Kota Banjar'}</span>
                        </span>
                      </div>

                      <StatusIndicator status={item.resolutionStatus} />
                    </div>

                    <h2 className="mt-1.5 text-[18px] font-bold tracking-[-0.015em] text-[#0B1B31]">
                      {item.name}
                    </h2>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>
                        {item.address}, {item.district} · {item.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          item.condition === 'Rusak Berat'
                            ? 'font-semibold text-red-700'
                            : item.condition === 'Rusak Ringan'
                              ? 'font-semibold text-amber-700'
                              : 'font-semibold text-emerald-700'
                        }
                      >
                        {item.condition}
                      </span>
                    </p>

                    {/* Clean unboxed citizen statement (zero nested card-inside-card) */}
                    <div className="mt-2.5 flex items-start gap-2 text-sm">
                      <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-[#1E293B]">
                          {citizenIncident?.title || item.name}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                          {citizenIncident?.description || item.summary}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Connected Horizontal 4-Step Progress Bar (flat crisp circles, zero glow) */}
                <div className="border-t border-slate-100 pt-4">
                  <ol className="grid grid-cols-2 gap-3 sm:flex sm:items-center sm:justify-between">
                    {STATUS_STEPS.map((step, index) => {
                      const isCompleted =
                        index < currentIdx || (index === currentIdx && step === 'Selesai');
                      const isCurrent = index === currentIdx && step !== 'Selesai';
                      return (
                        <React.Fragment key={step}>
                          <li className="flex shrink-0 items-center gap-2.5">
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${
                                isCompleted
                                  ? 'bg-emerald-600 text-white'
                                  : isCurrent
                                    ? 'bg-[#0E2F5A] text-white'
                                    : 'border border-slate-200 bg-slate-50 text-slate-400'
                              }`}
                            >
                              {isCompleted ? <Check className="h-3.5 w-3.5" /> : index + 1}
                            </span>
                            <span
                              className={`text-xs ${
                                isCompleted || isCurrent
                                  ? 'font-semibold text-[#0B1B31]'
                                  : 'font-medium text-slate-400'
                              }`}
                            >
                              {step}
                            </span>
                          </li>
                          {index < STATUS_STEPS.length - 1 && (
                            <span
                              aria-hidden="true"
                              className={`mx-3 hidden h-[1.5px] flex-1 sm:block ${
                                index < currentIdx
                                  ? 'bg-emerald-500'
                                  : index === currentIdx
                                    ? 'bg-[#0E2F5A]/30'
                                    : 'bg-slate-200'
                              }`}
                            />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </ol>
                </div>

                {/* Clean Integrated Footer Row (zero extra nested box) */}
                <div className="flex flex-col gap-3 border-t border-slate-100 pt-3.5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex min-w-0 items-center gap-1.5 text-slate-600">
                      <Info className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">
                        {latestOfficerIncident
                          ? `Catatan petugas: ${latestOfficerIncident.description}`
                          : 'Belum ada catatan tindak lanjut petugas.'}
                      </span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-slate-400 tabular-nums">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{formatDateId(item.lastUpdated)}</span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openDeleteModal(item)}
                      aria-label={`Hapus laporan ${item.name}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 transition-colors hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openInfraDetail(item.id)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1B31] transition-colors hover:bg-slate-50 sm:flex-none"
                    >
                      <List className="h-3.5 w-3.5 text-slate-500" />
                      <span>Detail</span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    </button>

                    <button
                      type="button"
                      onClick={() => openProgressModal(item)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0E2F5A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#092140] sm:flex-none"
                    >
                      <FilePenLine className="h-3.5 w-3.5" />
                      <span>Beri Laporan</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* MODAL 1: Beri Laporan Tindak Lanjut Petugas (Read-Only Citizen Report + Official Officer Update) */}
      {progressTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-progress-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06101f]/55 p-4"
          onClick={() => setProgressTarget(null)}
        >
          <div
            className="ct-scroll max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 id="admin-progress-title" className="text-lg font-bold text-[#0B1B31]">
                  Beri Laporan Tindak Lanjut
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Tambahkan pembaruan resmi petugas tanpa mengubah isi laporan asli warga.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProgressTarget(null)}
                aria-label="Tutup dialog"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#0B1B31]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Locked Read-Only Citizen Report Reference */}
            <div className="mt-4 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">
                Laporan Asli Warga (Tidak Diubah)
              </p>
              <p className="mt-1 text-sm font-bold text-[#0B1B31]">{progressTarget.name}</p>
              <p className="text-xs text-slate-500">
                {progressTarget.address}, {progressTarget.district} · {progressTarget.category}
              </p>
            </div>

            <form onSubmit={handleSubmitProgress} className="mt-5 space-y-4">
              {progressError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{progressError}</span>
                </div>
              )}

              {/* Status Selection */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#0B1B31]">
                  Status Penanganan Baru
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {STATUS_STEPS.map((st) => {
                    const active = nextStatus === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          setNextStatus(st);
                          if (st === 'Selesai') setNextCondition('Baik');
                        }}
                        className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[#0E2F5A] bg-[#0E2F5A] text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Field Condition */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#0B1B31]">
                  Kondisi Lapangan Terkini
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {CONDITION_OPTIONS.map((cond) => {
                    const active = (nextStatus === 'Selesai' ? 'Baik' : nextCondition) === cond;
                    return (
                      <button
                        key={cond}
                        type="button"
                        disabled={nextStatus === 'Selesai' && cond !== 'Baik'}
                        onClick={() => setNextCondition(cond)}
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[#1D5FD6] bg-[#F2F7FE] text-[#0E2F5A]'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-45'
                        }`}
                      >
                        {cond}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mandatory Officer Progress Note */}
              <div>
                <label
                  htmlFor="admin-officer-note"
                  className="mb-1.5 block text-xs font-semibold text-[#0B1B31]"
                >
                  Laporan / Catatan Petugas <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="admin-officer-note"
                  rows={3}
                  value={officerNote}
                  onChange={(e) => setOfficerNote(e.target.value)}
                  placeholder="Contoh: Tim survei Dinas PUPR telah mengecek lokasi dan menjadwalkan penambalan aspal pada hari Kamis."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0B1B31] placeholder:text-slate-400 focus:border-[#1D5FD6] focus:outline-none focus:ring-2 focus:ring-[#1D5FD6]/15"
                />
              </div>

              {/* After Photo Upload (publishes to Bukti Penanganan when Selesai) */}
              <div>
                <p className="mb-1.5 text-xs font-semibold text-[#0B1B31]">
                  Foto Bukti Penanganan {nextStatus === 'Selesai' ? '(Tampil di Bukti Penanganan)' : '(Opsional)'}
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleAfterPhotoSelect(e.target.files?.[0])}
                  className="hidden"
                />
                {afterPhotoUrl ? (
                  <div className="space-y-2">
                    <img
                      src={afterPhotoUrl}
                      alt="Pratinjau foto sesudah perbaikan"
                      className="aspect-[16/9] w-full rounded-xl border border-slate-200 object-cover"
                    />
                    <div className="flex items-center justify-between text-xs">
                      <span className="truncate text-slate-500">
                        {afterPhotoName || 'Foto dokumentasi sesudah'}
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="font-semibold text-[#1D5FD6]"
                        >
                          Ganti
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAfterPhotoUrl('');
                            setAfterPhotoName('');
                          }}
                          className="font-semibold text-red-600"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex h-28 w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] text-center transition-colors hover:border-[#1D5FD6] hover:bg-[#F2F7FE]"
                  >
                    <Camera className="h-5 w-5 text-[#1D5FD6]" />
                    <span className="mt-1.5 text-xs font-semibold text-[#0B1B31]">
                      Unggah foto bukti penanganan
                    </span>
                    <span className="text-[11px] text-slate-500">JPG / PNG · Maks 5 MB</span>
                  </button>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setProgressTarget(null)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#0E2F5A] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#092140]"
                >
                  Simpan Laporan Petugas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Hapus Laporan (WAJIB MEMBERI PENJELASAN TERLEBIH DAHULU) */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-delete-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06101f]/55 p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <ShieldAlert className="h-5 w-5" />
                </span>
                <div>
                  <h2 id="admin-delete-title" className="text-base font-bold text-[#0B1B31]">
                    Hapus Laporan Warga
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Anda wajib memberikan penjelasan yang jelas sebelum menghapus laporan ini.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                aria-label="Tutup dialog"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#0B1B31]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200/80 bg-[#F8FAFC] px-3.5 py-2.5">
              <p className="text-sm font-bold text-[#0B1B31]">{deleteTarget.name}</p>
              <p className="text-xs text-slate-500">
                {deleteTarget.address}, {deleteTarget.district} · {deleteTarget.category}
              </p>
            </div>

            <form onSubmit={handleConfirmDelete} className="mt-4 space-y-4">
              {deleteError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{deleteError}</span>
                </div>
              )}

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#0B1B31]">
                  Kategori Alasan Penghapusan
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {DELETE_REASON_CATEGORIES.map((cat) => {
                    const active = deleteReasonCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setDeleteReasonCategory(cat)}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-[#0E2F5A] text-white'
                            : 'bg-[#E9EFF6] text-slate-700 hover:bg-[#DCE6F2]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="admin-delete-reason"
                    className="text-xs font-semibold text-[#0B1B31]"
                  >
                    Penjelasan Penghapusan <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {deleteReasonText.trim().length} / min. 10 karakter
                  </span>
                </div>
                <textarea
                  id="admin-delete-reason"
                  rows={3}
                  value={deleteReasonText}
                  onChange={(e) => {
                    setDeleteReasonText(e.target.value);
                    if (deleteError) setDeleteError('');
                  }}
                  placeholder="Jelaskan secara jelas alasan laporan ini dihapus (penjelasan ini juga dapat dilihat oleh pelapor dan tercatat di arsip audit)..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0B1B31] placeholder:text-slate-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/15"
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={deleteReasonText.trim().length < 10}
                  className="rounded-full bg-red-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:bg-slate-200 disabled:text-slate-400"
                >
                  Konfirmasi Hapus Laporan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminReportsView;
