import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Info,
  List,
  MapPin,
  MessageSquare,
  Search,
} from 'lucide-react';
import { formatTrackingCode, useCivic } from '../../context/CivicContext';
import { StatusIndicator } from '../StatusIndicator';

const STATUS_STEPS = ['Dilaporkan', 'Diverifikasi', 'Dalam Penanganan', 'Selesai'];

const STATUS_TABS = [
  { id: 'all', label: 'Semua' },
  { id: 'Dilaporkan', label: 'Dilaporkan' },
  { id: 'Diverifikasi', label: 'Diverifikasi' },
  { id: 'Dalam Penanganan', label: 'Dalam Penanganan' },
  { id: 'Selesai', label: 'Selesai' },
];

const STATUS_HELPER_TEXT = {
  Dilaporkan: 'Laporan Anda sudah masuk ke sistem dan sedang menunggu verifikasi petugas.',
  Diverifikasi: 'Laporan telah diverifikasi petugas dan masuk daftar jadwal perbaikan.',
  'Dalam Penanganan': 'Tim lapangan sedang melakukan perbaikan pada titik ini.',
  Selesai: 'Penanganan telah selesai. Anda dapat memeriksa bukti hasil perbaikan.',
};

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
  const { items, myReports, deletedReports, authUser, openInfraDetail } = useCivic();
  const [statusFilter, setStatusFilter] = useState('all');
  const [query, setQuery] = useState('');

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
      {/* Exact Reference Filter Pill Tabs + Rounded Search Bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap items-center gap-2"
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
                className={`inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#0E2F5A] text-white shadow-[0_2px_8px_rgba(14,47,90,0.2)]'
                    : 'bg-[#E9EFF6] text-[#334155] hover:bg-[#DCE6F2] hover:text-[#0B1B31]'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`tabular-nums ${isActive ? 'text-sky-100' : 'text-[#475569]'}`}>
                  ({statusCounts[tab.id]})
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-[248px]">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari laporan..."
            aria-label="Cari laporan"
            className="w-full rounded-full border border-slate-200/90 bg-white py-2 pl-9 pr-4 text-xs text-[#0B1B31] shadow-[0_1px_2px_rgba(11,27,49,0.03)] placeholder:text-slate-400 focus:border-[#1D5FD6] focus:outline-none focus:ring-2 focus:ring-[#1D5FD6]/15"
          />
        </div>
      </div>

      {/* Report Cards or Clean Empty State */}
      {displayedReports.length === 0 ? (
        <div className="rounded-[18px] border border-slate-200/80 bg-white px-6 py-14 text-center shadow-[0_2px_10px_rgba(11,27,49,0.04)]">
          <h2 className="text-base font-bold text-[#0B1B31]">
            {resolvedMyReports.length === 0
              ? 'Belum ada laporan yang Anda kirim'
              : 'Tidak ada laporan yang cocok dengan filter'}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
            {resolvedMyReports.length === 0
              ? 'Laporan yang Anda kirim melalui menu Lapor Kerusakan akan otomatis tampil di sini lengkap dengan kode lacak dan progres 4 tahap.'
              : 'Coba ubah tab status atau kata kunci pencarian Anda.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayedReports.map((entry) => {
            const { infra, incident, currentStatus } = entry;
            const currentIdx = STATUS_STEPS.indexOf(currentStatus);
            const previewPhoto = incident.photoUrl || infra.beforePhotoUrl;

            return (
              <article
                key={`${infra.id}-${incident.id}`}
                className="overflow-hidden rounded-[18px] border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(11,27,49,0.04)] sm:p-6 space-y-5"
              >
                {/* Top Summary: Photo Left + Metadata Middle + Clean Status Text Right */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  {previewPhoto && (
                    <img
                      src={previewPhoto}
                      alt={`Foto laporan ${infra.name}`}
                      className="h-44 w-full shrink-0 rounded-xl border border-slate-100 object-cover sm:h-[118px] sm:w-[154px]"
                    />
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 tabular-nums">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        <span>{formatDateId(incident.date)}</span>
                      </span>

                      <StatusIndicator status={currentStatus} />
                    </div>

                    <h2 className="mt-2 text-[19px] font-bold tracking-[-0.015em] text-[#0B1B31]">
                      {infra.name}
                    </h2>
                    <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>
                        {infra.address}, {infra.district} · {infra.category}
                      </span>
                    </p>

                    <div className="mt-3 flex items-start gap-2 text-sm">
                      <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-[#1E293B]">
                          {incident.title}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs italic text-slate-500">
                          {incident.description}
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

                {/* Clean Integrated Footer Row (zero nested box-in-box) */}
                <div className="flex flex-col gap-3 border-t border-slate-100 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5 text-slate-600">
                      <Info className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>{STATUS_HELPER_TEXT[currentStatus]}</span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-slate-400 tabular-nums">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{formatDateId(infra.lastUpdated)}</span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => openInfraDetail(infra.id)}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1B31] transition-colors hover:bg-slate-50"
                  >
                    <List className="h-3.5 w-3.5 text-slate-500" />
                    <span>Detail &amp; Linimasa</span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {/* Transparent Notice if any of the user's reports were removed by an admin */}
      {myDeletedReports.length > 0 && statusFilter === 'all' && (
        <section className="space-y-3 pt-2">
          <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
            Laporan yang Dibatalkan / Dihapus Pengelola
          </h3>
          {myDeletedReports.map((entry) => (
            <article
              key={entry.id}
              className="rounded-[18px] border border-red-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(11,27,49,0.03)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500 tabular-nums">
                  {formatDateId(entry.reportedDate)} · {entry.district} · {entry.category}
                </span>
                <StatusIndicator status="Dihapus" />
              </div>
              <h4 className="mt-1.5 text-base font-bold text-[#0B1B31]">{entry.name}</h4>
              <p className="mt-1 text-xs text-slate-600">{entry.originalTitle}</p>
              <div className="mt-3 rounded-xl border border-red-100 bg-red-50/60 px-4 py-3 text-xs text-red-900">
                <span className="font-semibold">Alasan pengelola ({entry.reasonCategory}): </span>
                <span>{entry.reason}</span>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}

export default CitizenMyReportsView;
