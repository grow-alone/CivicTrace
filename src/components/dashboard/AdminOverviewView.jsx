import React, { useMemo } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { getDamageIncidentCount, isActiveRecurringLocation } from '../../data/seedData';
import { StatusIndicator } from '../StatusIndicator';

export function AdminOverviewView() {
  const {
    items,
    deletedReports,
    categoryDistribution,
    districtHotspots,
    openInfraDetail,
    setActiveTab,
  } = useCivic();

  const summary = useMemo(() => {
    const menunggu = items.filter((i) => i.resolutionStatus === 'Dilaporkan').length;
    const proses = items.filter(
      (i) => i.resolutionStatus === 'Diverifikasi' || i.resolutionStatus === 'Dalam Penanganan',
    ).length;
    const selesai = items.filter((i) => i.resolutionStatus === 'Selesai').length;
    return {
      total: items.length,
      menunggu,
      proses,
      selesai,
      dihapus: (deletedReports || []).length,
    };
  }, [items, deletedReports]);

  const recurringItems = useMemo(
    () =>
      items
        .filter(isActiveRecurringLocation)
        .sort((a, b) => getDamageIncidentCount(b) - getDamageIncidentCount(a)),
    [items],
  );

  const maxCategoryCount = useMemo(
    () => Math.max(1, ...categoryDistribution.map((c) => c.count)),
    [categoryDistribution],
  );

  const maxDistrictCount = useMemo(
    () => Math.max(1, ...districtHotspots.map((d) => d.totalLocations)),
    [districtHotspots],
  );

  return (
    <div className="w-full space-y-5 pb-12">
      {/* 4 Clean Neutral KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-[18px] border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(11,27,49,0.04)]">
          <p className="text-xs font-medium text-slate-500">Total Laporan Aktif</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B1B31] tabular-nums">
            {summary.total}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {summary.dihapus > 0 ? `${summary.dihapus} dihapus di arsip` : 'Seluruh Kota Banjar'}
          </p>
        </div>

        <div className="rounded-[18px] border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(11,27,49,0.04)]">
          <p className="text-xs font-medium text-slate-500">Menunggu Verifikasi</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-[#0E2F5A] tabular-nums">
            {summary.menunggu}
          </p>
          <p className="mt-1 text-xs text-slate-400">Perlu pengecekan petugas</p>
        </div>

        <div className="rounded-[18px] border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(11,27,49,0.04)]">
          <p className="text-xs font-medium text-slate-500">Diverifikasi &amp; Dikerjakan</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-[#1D5FD6] tabular-nums">
            {summary.proses}
          </p>
          <p className="mt-1 text-xs text-slate-400">Sedang dalam penanganan</p>
        </div>

        <div className="rounded-[18px] border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(11,27,49,0.04)]">
          <p className="text-xs font-medium text-slate-500">Selesai Ditangani</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-[#166534] tabular-nums">
            {summary.selesai}
          </p>
          <p className="mt-1 text-xs text-slate-400">Siap tampil di Bukti Penanganan</p>
        </div>
      </div>

      {/* 2 Clean Analytical Breakdown Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="rounded-[18px] border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(11,27,49,0.04)] sm:p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#0B1B31]">Sebaran per Kecamatan</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Jumlah titik infrastruktur dan laporan kerusakan di 4 kecamatan Kota Banjar.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('map')}
              className="text-xs font-semibold text-[#1D5FD6] hover:text-[#0B1B31]"
            >
              Buka Peta →
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {districtHotspots.map((row) => {
              const widthPct = Math.round((row.totalLocations / maxDistrictCount) * 100);
              return (
                <div key={row.district}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0B1B31]">{row.district}</span>
                    <span className="text-slate-500 tabular-nums">
                      <strong className="text-[#0B1B31]">{row.totalLocations}</strong> titik ·{' '}
                      {row.damageIncidents} kerusakan
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#0E2F5A]"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-[18px] border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(11,27,49,0.04)] sm:p-6 lg:col-span-5">
          <h2 className="text-base font-bold text-[#0B1B31]">Distribusi Kategori</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Jenis infrastruktur yang paling banyak dilaporkan warga.
          </p>

          <div className="mt-5 space-y-4">
            {categoryDistribution.map((cat) => {
              const widthPct = Math.round((cat.count / maxCategoryCount) * 100);
              return (
                <div key={cat.category}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0B1B31]">{cat.category}</span>
                    <span className="text-slate-500 tabular-nums">
                      <strong className="text-[#0B1B31]">{cat.count}</strong> titik
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#2563EB]"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Recurring Hotspots Priority List */}
      <section className="rounded-[18px] border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(11,27,49,0.04)] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#0B1B31]">
              Lokasi Kerusakan Berulang (Prioritas)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Titik infrastruktur dengan lebih dari satu laporan kerusakan aktif yang perlu penanganan menyeluruh.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('reports')}
            className="text-xs font-semibold text-[#1D5FD6] hover:text-[#0B1B31]"
          >
            Kelola Semua Laporan →
          </button>
        </div>

        {recurringItems.length === 0 ? (
          <p className="mt-5 rounded-xl bg-[#F8FAFC] px-4 py-6 text-center text-xs text-slate-500">
            Tidak ada lokasi kerusakan berulang aktif saat ini.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {recurringItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0B1B31]">{item.name}</p>
                  <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>
                      {item.district} · {item.category} ·{' '}
                      <strong className="text-red-700 tabular-nums">
                        {getDamageIncidentCount(item)}x rusak
                      </strong>
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <StatusIndicator status={item.resolutionStatus} />
                  <button
                    type="button"
                    onClick={() => openInfraDetail(item.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1B31] hover:bg-slate-50"
                  >
                    <span>Periksa</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminOverviewView;
