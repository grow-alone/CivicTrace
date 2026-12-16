import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Eye,
  ImageOff,
  MapPin,
  Pencil,
  Search,
} from 'lucide-react';
import { formatTrackingCode, useCivic } from '../../context/CivicContext';
import { StatusIndicator } from '../StatusIndicator';
import { EditReportModal } from './EditReportModal';

const STATUS_STEPS = ['Dilaporkan', 'Diverifikasi', 'Dalam Penanganan', 'Selesai'];

const STATUS_TABS = [
  { id: 'all', label: 'Semua' },
  { id: 'Dilaporkan', label: 'Dilaporkan' },
  { id: 'Diverifikasi', label: 'Diverifikasi' },
  { id: 'Dalam Penanganan', label: 'Dalam Penanganan' },
  { id: 'Selesai', label: 'Selesai' },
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

export function CitizenMyReportsView() {
  const { items, myReports, deletedReports, authUser, openInfraDetail, updateCitizenReport } = useCivic();
  const [statusFilter, setStatusFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [editingEntry, setEditingEntry] = useState(null);

  const myDeletedReports = useMemo(() => {
    const currentOwner = authUser?.identifier?.trim();
    const myInfraIds = new Set(
      myReports
        .filter((entry) => {
          if (!currentOwner) return true;
          return (
            !entry.ownerIdentifier ||
            entry.ownerIdentifier === 'guest' ||
            entry.ownerIdentifier === currentOwner
          );
        })
        .map((entry) => entry.infraId)
    );
    return (deletedReports || []).filter((entry) => myInfraIds.has(entry.infraId));
  }, [myReports, deletedReports, authUser]);

  const resolvedMyReports = useMemo(() => {
    const byInfraId = new Map(items.map((item) => [item.id, item]));
    const currentOwner = authUser?.identifier?.trim();

    return myReports
      .filter((entry) => {
        if (!currentOwner) return true;
        return (
          !entry.ownerIdentifier ||
          entry.ownerIdentifier === 'guest' ||
          entry.ownerIdentifier === currentOwner
        );
      })
      .map((entry) => {
        const infra = byInfraId.get(entry.infraId);
        if (!infra) return null;
        const incident =
          infra.incidents.find((inc) => inc.id === entry.incidentId) ??
          infra.incidents[infra.incidents.length - 1];
        if (!incident) return null;
        return {
          trackingCode: entry.trackingCode || formatTrackingCode(incident.id),
          submittedAt: entry.submittedAt,
          infra,
          incident,
          currentStatus: infra.resolutionStatus,
        };
      })
      .filter(Boolean);
  }, [items, myReports, authUser]);

  const lookupMatch = useMemo(() => {
    const q = query.trim().toUpperCase();
    if (!q.startsWith('CT-')) return null;
    if (resolvedMyReports.some((r) => r.trackingCode.toUpperCase() === q)) return null;

    for (const infra of items) {
      for (const incident of infra.incidents) {
        const code = formatTrackingCode(incident.id);
        if (code.toUpperCase() === q) {
          return {
            trackingCode: code,
            submittedAt: incident.date,
            infra,
            incident,
            currentStatus: infra.resolutionStatus,
            isExternalLookup: true,
          };
        }
      }
    }
    return null;
  }, [query, items, resolvedMyReports]);

  const statusCounts = useMemo(() => {
    const counts = {
      all: resolvedMyReports.length,
      Dilaporkan: 0,
      Diverifikasi: 0,
      'Dalam Penanganan': 0,
      Selesai: 0,
    };
    for (const entry of resolvedMyReports) {
      if (counts[entry.currentStatus] !== undefined) {
        counts[entry.currentStatus] += 1;
      }
    }
    return counts;
  }, [resolvedMyReports]);

  const displayedReports = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = resolvedMyReports.filter((entry) => {
      const matchesStatus = statusFilter === 'all' || entry.currentStatus === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        entry.trackingCode.toLowerCase().includes(q) ||
        entry.infra.name.toLowerCase().includes(q) ||
        entry.infra.district.toLowerCase().includes(q) ||
        entry.incident.title.toLowerCase().includes(q)
      );
    });
    return lookupMatch ? [lookupMatch, ...filtered] : filtered;
  }, [resolvedMyReports, statusFilter, query, lookupMatch]);

  return (
    <div className="w-full space-y-5 pb-12">
      {/* Unified Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 lg:flex-row lg:items-center lg:justify-between sm:p-4">
        <div
          className="ct-scroll flex max-w-full items-center gap-1 overflow-x-auto whitespace-nowrap rounded-lg border border-slate-200/90 bg-[#F4F6F9] p-1"
          role="tablist"
          aria-label="Filter status laporan saya"
        >
          {STATUS_TABS.map((tab) => {
            const isActive = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setStatusFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs transition-colors ${
                  isActive
                    ? 'bg-white font-semibold text-[#0B1B31] ring-1 ring-slate-200/90 shadow-[0_1px_2px_rgba(11,27,49,0.06)]'
                    : 'font-medium text-slate-500 hover:text-[#0B1B31]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="tabular-nums text-[11px] text-slate-400">
                  {statusCounts[tab.id]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari laporan atau kode CT..."
            aria-label="Cari laporan"
            className="ct-input !py-2 pl-9 !text-xs"
          />
        </div>
      </div>

      {/* Consistent 3-Per-Row Card Grid */}
      {displayedReports.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/90 bg-white px-6 py-14 text-center">
          <h2 className="text-base font-semibold text-[#0B1B31]">
            {resolvedMyReports.length === 0
              ? 'Belum ada laporan yang Anda kirim'
              : 'Tidak ada laporan yang cocok dengan filter'}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
            {resolvedMyReports.length === 0
              ? 'Laporan yang Anda kirim melalui menu Lapor Kerusakan akan otomatis tampil di sini lengkap dengan kode lacak dan progres penanganan.'
              : 'Coba ubah tab status atau kata kunci pencarian Anda.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {displayedReports.map((entry) => {
            const { infra, incident, currentStatus } = entry;
            const currentIdx = Math.max(0, STATUS_STEPS.indexOf(currentStatus));
            const previewPhoto = incident.photoUrl || infra.beforePhotoUrl;
            const canEdit =
              !entry.isExternalLookup &&
              currentStatus === 'Dilaporkan' &&
              incident.verificationStatus !== 'accepted';

            return (
              <article
                key={`${infra.id}-${incident.id}`}
                className="flex flex-col rounded-2xl border border-slate-200/90 bg-white transition-colors hover:border-slate-300"
              >
                {/* Clean 16:10 Photo Header */}
                <div className="aspect-[16/10] w-full overflow-hidden rounded-t-2xl border-b border-slate-100 bg-slate-100">
                  {previewPhoto ? (
                    <img
                      src={previewPhoto}
                      alt={`Foto laporan ${infra.name}`}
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

                {/* Structured Body with Bottom-Locked Progress & Location */}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <StatusIndicator status={currentStatus} />
                    <span className="font-mono text-[11.5px] font-medium text-slate-400 tabular-nums">
                      {entry.trackingCode}
                    </span>
                  </div>

                  <h2 className="mt-3 line-clamp-1 text-[15.5px] font-semibold leading-snug text-[#0B1B31]">
                    {infra.name}
                  </h2>

                  <p className="mt-1 line-clamp-1 text-[13px] font-medium text-slate-700">
                    {incident.title}
                  </p>
                  {incident.description && (
                    <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-relaxed text-slate-500">
                      {incident.description}
                    </p>
                  )}

                  {/* Bottom-locked Progress & Location for Pixel-Identical Alignment */}
                  <div className="mt-auto space-y-3.5 pt-4">
                    {/* Compact 4-Stage Progress Bar */}
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[11px]">
                        <span className="font-medium text-slate-500">
                          Tahap {currentIdx + 1} dari {STATUS_STEPS.length}
                        </span>
                        <span className="font-semibold text-[#0E2F5A]">{currentStatus}</span>
                      </div>
                      <div
                        className="grid grid-cols-4 gap-1"
                        role="progressbar"
                        aria-valuenow={currentIdx + 1}
                        aria-valuemin={1}
                        aria-valuemax={STATUS_STEPS.length}
                        aria-label={`Progres laporan: ${currentStatus}`}
                      >
                        {STATUS_STEPS.map((step, index) => (
                          <span
                            key={step}
                            className={`h-1.5 rounded-full transition-colors ${
                              index <= currentIdx ? 'bg-[#0E2F5A]' : 'bg-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-start gap-2 border-t border-slate-100 pt-3 text-xs">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#0B1B31]">{infra.address}</p>
                        <p className="truncate text-[11.5px] text-slate-500">
                          {infra.district} · {infra.category}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Clean Card Footer */}
                <div className="flex items-center justify-between gap-2 rounded-b-2xl border-t border-slate-100 bg-[#FAFBFD] px-5 py-3">
                  <span className="inline-flex items-center gap-1.5 text-xs tabular-nums text-slate-500">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span>{formatDateId(incident.date)}</span>
                  </span>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => setEditingEntry(entry)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#0E2F5A] transition-colors hover:border-[#0E2F5A]/40 hover:bg-slate-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openInfraDetail(infra.id)}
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

      {/* Transparent Notice if any of the user's reports were removed by an admin */}
      {myDeletedReports.length > 0 && statusFilter === 'all' && (
        <section className="space-y-3 pt-2">
          <h3 className="text-xs font-semibold text-slate-600">
            Laporan yang dibatalkan pengelola
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {myDeletedReports.map((entry) => (
              <article
                key={entry.id}
                className="flex flex-col rounded-2xl border border-red-200/80 bg-white p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <StatusIndicator status="Dihapus" />
                  <span className="text-xs tabular-nums text-slate-400">
                    {formatDateId(entry.reportedDate)}
                  </span>
                </div>
                <h4 className="mt-2.5 text-[15px] font-semibold text-[#0B1B31]">{entry.name}</h4>
                <p className="mt-1 text-xs text-slate-600">{entry.originalTitle}</p>
                <div className="mt-auto pt-3">
                  <div className="rounded-lg border border-red-100 bg-red-50/60 px-3 py-2.5 text-xs text-red-900">
                    <span className="font-semibold">Alasan ({entry.reasonCategory}): </span>
                    <span>{entry.reason}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {editingEntry && (
        <EditReportModal
          entry={editingEntry}
          onClose={() => setEditingEntry(null)}
          onSave={(patch) =>
            updateCitizenReport(editingEntry.infra.id, editingEntry.incident.id, patch)
          }
        />
      )}
    </div>
  );
}

export default CitizenMyReportsView;
