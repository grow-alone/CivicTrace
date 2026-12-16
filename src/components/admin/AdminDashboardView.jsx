import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileText,
  ShieldCheck,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { Card, EmptyState } from '../ui';
import {
  AdminStatCard,
  ReportDetailModal,
  ReportStatusBadge,
  formatDateId,
} from './adminUi';

const SHORT_MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const TREND_RANGES = [
  { months: 3, label: '3 Bulan' },
  { months: 6, label: '6 Bulan' },
  { months: 12, label: '1 Tahun' },
];

function buildMonthlySeries(monthlyTrend, monthCount) {
  const byMonth = new Map(monthlyTrend.map((row) => [row.month, row.total]));
  const latestKey = monthlyTrend.length > 0
    ? monthlyTrend[monthlyTrend.length - 1].month
    : new Date().toISOString().slice(0, 7);
  const [endYear, endMonth] = latestKey.split('-').map(Number);

  const slots = [];
  for (let offset = monthCount - 1; offset >= 0; offset -= 1) {
    const d = new Date(endYear, endMonth - 1 - offset, 1);
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const key = `${y}-${String(m).padStart(2, '0')}`;
    const shortYear = String(y).slice(-2);
    const compactLabel =
      monthCount === 12
        ? m === 1 || offset === monthCount - 1
          ? `${SHORT_MONTHS_ID[m - 1]} '${shortYear}`
          : SHORT_MONTHS_ID[m - 1]
        : `${SHORT_MONTHS_ID[m - 1]} ${y}`;
    slots.push({
      month: key,
      label: `${SHORT_MONTHS_ID[m - 1]} ${y}`,
      compactLabel,
      total: byMonth.get(key) ?? 0,
    });
  }

  const max = Math.max(1, ...slots.map((row) => row.total));
  return slots.map((row) => ({
    ...row,
    height: row.total === 0 ? 0 : Math.max(14, Math.round((row.total / max) * 100)),
  }));
}

export const AdminDashboardView = () => {
  const {
    reports,
    totalReports,
    pendingReports,
    inProgressReports,
    completedReports,
    rejectedReports,
    monthlyTrend,
    districtHotspots,
    setActiveTab,
  } = useCivic();
  const [selectedReport, setSelectedReport] = useState(null);
  const [trendMonths, setTrendMonths] = useState(6);

  const recentReports = useMemo(() => reports.slice(0, 6), [reports]);

  const trend = useMemo(() => buildMonthlySeries(monthlyTrend, trendMonths), [monthlyTrend, trendMonths]);
  const trendPeriodSummary = useMemo(() => {
    if (trend.length === 0) return '';
    const first = trend[0].label;
    const last = trend[trend.length - 1].label;
    const sum = trend.reduce((acc, row) => acc + row.total, 0);
    return `${first} – ${last} · ${sum} laporan`;
  }, [trend]);

  const statusRows = [
    { label: 'Aduan baru', value: pendingReports, barClass: 'bg-[#64748B]' },
    { label: 'Dalam proses', value: inProgressReports, barClass: 'bg-[#0E2F5A]' },
    { label: 'Selesai', value: completedReports, barClass: 'bg-[#2B5482]' },
    { label: 'Ditolak', value: rejectedReports, barClass: 'bg-[#CBD5E1]' },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <AdminStatCard label="Total aduan" value={totalReports} note="Seluruh laporan masyarakat" icon={FileText} tone="blue" onClick={() => setActiveTab('admin-reports')} />
        <AdminStatCard label="Aduan baru" value={pendingReports} note="Menunggu verifikasi" icon={Clock3} tone="slate" onClick={() => setActiveTab('admin-verification')} />
        <AdminStatCard label="Dalam proses" value={inProgressReports} note="Diverifikasi / ditangani" icon={AlertTriangle} tone="slate" onClick={() => setActiveTab('admin-handling')} />
        <AdminStatCard label="Selesai" value={completedReports} note="Sudah ada dokumentasi" icon={CheckCircle2} tone="slate" onClick={() => setActiveTab('admin-history')} />
        <AdminStatCard label="Ditolak" value={rejectedReports} note="Laporan tidak valid" icon={XCircle} tone="slate" onClick={() => setActiveTab('admin-reports')} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <Card pad className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#0d1b2e]">Grafik perkembangan laporan</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {trendPeriodSummary || 'Jumlah catatan laporan per bulan dari data yang tersimpan.'}
              </p>
            </div>

            <div
              role="group"
              aria-label="Rentang waktu grafik laporan"
              className="inline-flex rounded-lg border border-slate-200/90 bg-[#F4F6F9] p-0.5"
            >
              {TREND_RANGES.map((opt) => {
                const active = trendMonths === opt.months;
                return (
                  <button
                    key={opt.months}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTrendMonths(opt.months)}
                    className={`rounded-md px-2.5 py-1 text-[11.5px] transition-colors ${
                      active
                        ? 'bg-white font-semibold text-[#0B1B31] ring-1 ring-slate-200/90 shadow-[0_1px_2px_rgba(11,27,49,0.06)]'
                        : 'font-medium text-slate-500 hover:text-[#0B1B31]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {trend.length === 0 ? (
            <EmptyState icon={TrendingUp} title="Belum ada data tren" description="Tambahkan laporan untuk melihat perkembangan." />
          ) : (
            <div className="overflow-x-auto ct-scroll pt-2">
              <div className={trendMonths === 12 ? 'min-w-[540px]' : ''}>
                <div
                  className="grid h-44 items-end gap-1.5 border-b border-slate-200/80 pb-0 sm:gap-2.5"
                  style={{ gridTemplateColumns: `repeat(${trend.length}, minmax(0, 1fr))` }}
                >
                  {trend.map((row) => (
                    <div key={row.month} className="flex h-full flex-col items-center justify-end gap-2">
                      <span
                        className={`text-[11px] font-semibold tabular-nums ${
                          row.total > 0 ? 'text-[#0B1B31]' : 'text-slate-400'
                        }`}
                      >
                        {row.total}
                      </span>
                      <div
                        className={`flex h-32 w-full items-end rounded-t-md bg-slate-100/70 ${
                          trendMonths === 12 ? 'max-w-[26px]' : trendMonths === 3 ? 'max-w-[46px]' : 'max-w-[40px]'
                        }`}
                      >
                        {row.total > 0 ? (
                          <div
                            className="w-full rounded-t-md bg-[#0E2F5A] transition-colors hover:bg-[#1B4272]"
                            style={{ height: `${row.height}%` }}
                            title={`${row.label}: ${row.total} laporan`}
                          />
                        ) : (
                          <div
                            className="h-[3px] w-full rounded-t-sm bg-slate-200"
                            title={`${row.label}: 0 laporan`}
                          />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <div
                  className="mt-2.5 grid gap-1.5 sm:gap-2.5"
                  style={{ gridTemplateColumns: `repeat(${trend.length}, minmax(0, 1fr))` }}
                >
                  {trend.map((row) => (
                    <span
                      key={`${row.month}-lbl`}
                      title={row.label}
                      className="truncate text-center text-[10.5px] font-medium text-slate-500"
                    >
                      {row.compactLabel}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </Card>

        <Card pad className="space-y-4">
          <div>
            <h2 className="text-base font-bold text-[#0d1b2e]">Status aduan</h2>
            <p className="mt-0.5 text-xs text-slate-500">Sebaran laporan saat ini.</p>
          </div>
          <div className="space-y-3.5">
            {statusRows.map((row) => {
              const percentage = totalReports > 0 ? Math.round((row.value / totalReports) * 100) : 0;
              return (
                <div key={row.label}>
                  <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                    <span className="font-medium text-slate-600">{row.label}</span>
                    <span className="font-semibold tabular-nums text-[#0B1B31]">
                      {row.value} <span className="font-normal text-slate-400">({percentage}%)</span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${row.barClass}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-xs font-semibold text-slate-700">Kecamatan terpantau</h3>
            <div className="mt-2.5 space-y-2">
              {districtHotspots.slice(0, 4).map((district) => (
                <div key={district.district} className="flex items-center justify-between gap-3 text-xs">
                  <span className="truncate text-slate-600">{district.district}</span>
                  <span className="shrink-0 font-medium tabular-nums text-[#0B1B31]">
                    {district.damageIncidents} laporan
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5">
          <div>
            <h2 className="text-sm font-bold text-[#0d1b2e]">Aduan terbaru</h2>
            <p className="mt-0.5 text-xs text-slate-500">Laporan terbaru dari masyarakat.</p>
          </div>
          <button type="button" onClick={() => setActiveTab('admin-reports')} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E2F5A] hover:text-[#092140]">
            Lihat semua
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {recentReports.length === 0 ? (
          <EmptyState icon={FileText} title="Belum ada aduan" description="Laporan masyarakat akan muncul di sini." className="border-0 bg-transparent" />
        ) : (
          <div className="overflow-x-auto ct-scroll">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Aduan</th>
                  <th className="px-4 py-3">Pelapor</th>
                  <th className="px-4 py-3">Lokasi</th>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {recentReports.map((report) => (
                  <tr key={`${report.infraId}-${report.id}`} className="transition-colors hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="max-w-[240px] truncate font-semibold text-[#0d1b2e]">{report.title}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">{report.trackingCode}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{report.reporter}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <p className="max-w-[200px] truncate">{report.locationName}</p>
                      <p className="text-[11px] text-slate-400">{report.district}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">{formatDateId(report.date)}</td>
                    <td className="px-4 py-3"><ReportStatusBadge status={report.resolutionStatus} /></td>
                    <td className="px-4 py-3 text-right">
                      <button type="button" onClick={() => setSelectedReport(report)} className="ct-btn ct-btn-secondary ct-btn-sm">
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ReportDetailModal report={selectedReport} onClose={() => setSelectedReport(null)} />
    </div>
  );
};

export default AdminDashboardView;
