import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  BarChart3,
  Calendar,
  Info,
  MapPin,
  Repeat,
  TrendingUp,
} from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import {
  getDamageIncidentCount,
  isActiveRecurringLocation,
  isRecurringLocation,
} from '../../data/seedData';
import { StatusIndicator } from '../StatusIndicator';
import type {
  IncidentEvent,
  InfraCategory,
  InfrastructureItem,
  ResolutionStatus,
} from '../../types/civic';

type AnalyticsTab = 'overview' | 'recurring' | 'frequency';
type TimeRange = '6m' | '1y' | 'all';
type RecurringFilter = 'all' | ResolutionStatus;

const RECURRING_STATUS_TABS: { id: RecurringFilter; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'Dilaporkan', label: 'Dilaporkan' },
  { id: 'Diverifikasi', label: 'Diverifikasi' },
  { id: 'Dalam Penanganan', label: 'Dalam Penanganan' },
  { id: 'Selesai', label: 'Selesai' },
];

const ALL_CATEGORIES: InfraCategory[] = [
  'Jalan',
  'Jembatan',
  'Drainase',
  'Lampu Jalan',
  'Trotoar',
];

const CATEGORY_COLORS: Record<InfraCategory, string> = {
  Jalan: '#0E2642',
  Jembatan: '#1D5FD6',
  Drainase: '#0891B2',
  'Lampu Jalan': '#D97706',
  Trotoar: '#64748B',
};

const MONTH_LABELS_ID: Record<string, string> = {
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

function formatMonthLabel(ym: string): string {
  const [year, month] = ym.split('-');
  return `${MONTH_LABELS_ID[month] ?? month} ${year}`;
}

function formatDateId(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const [year, month, day] = parts;
  return `${Number(day)} ${MONTH_LABELS_ID[month] ?? month} ${year}`;
}

interface TrendDatum {
  month: string;
  label: string;
  kerusakan: number;
  perbaikan: number;
  inspeksi: number;
  total: number;
}

export function AnalyticsView() {
  const { items, openInfraDetail } = useCivic();
  const [activeSubTab, setActiveSubTab] = useState<AnalyticsTab>('overview');
  const [timeRange, setTimeRange] = useState<TimeRange>('all');
  const [recurringFilter, setRecurringFilter] = useState<RecurringFilter>('all');

  // Collect all distinct active months (YYYY-MM) present in recorded incidents
  // so 6m / 1y windows always show the last N active months even when a new demo report
  // is added on a later calendar date than the seed dataset.
  const allowedMonths = useMemo(() => {
    if (timeRange === 'all') return null;
    const distinctMonths = Array.from(
      new Set(
        items.flatMap((item) => item.incidents.map((inc) => inc.date.slice(0, 7)))
      )
    ).sort();
    const limit = timeRange === '6m' ? 6 : 12;
    return new Set(distinctMonths.slice(-limit));
  }, [items, timeRange]);

  const filteredIncidentsByItem = useMemo(() => {
    return items.map((item) => {
      const incidents = allowedMonths
        ? item.incidents.filter((inc) => allowedMonths.has(inc.date.slice(0, 7)))
        : item.incidents;
      return { item, incidents };
    });
  }, [items, allowedMonths]);

  const allFilteredIncidents: IncidentEvent[] = useMemo(
    () => filteredIncidentsByItem.flatMap((entry) => entry.incidents),
    [filteredIncidentsByItem]
  );

  // Monthly trend for AreaChart
  const trendData: TrendDatum[] = useMemo(() => {
    const map = new Map<
      string,
      { kerusakan: number; perbaikan: number; inspeksi: number; total: number }
    >();

    for (const inc of allFilteredIncidents) {
      const ym = inc.date.slice(0, 7);
      const curr = map.get(ym) ?? {
        kerusakan: 0,
        perbaikan: 0,
        inspeksi: 0,
        total: 0,
      };
      if (inc.type === 'Kerusakan') curr.kerusakan += 1;
      else if (inc.type === 'Perbaikan') curr.perbaikan += 1;
      else curr.inspeksi += 1;
      curr.total += 1;
      map.set(ym, curr);
    }

    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, counts]) => ({
        month,
        label: formatMonthLabel(month),
        ...counts,
      }));
  }, [allFilteredIncidents]);

  const peakMonth = useMemo(() => {
    if (trendData.length === 0) return null;
    return trendData.reduce((best, curr) =>
      curr.kerusakan > best.kerusakan ||
      (curr.kerusakan === best.kerusakan && curr.total > best.total)
        ? curr
        : best
    );
  }, [trendData]);

  // Category distribution for Donut PieChart
  const categoryPieData = useMemo(() => {
    const totalLoc = items.length;
    return ALL_CATEGORIES.map((category) => {
      const matchingItems = items.filter((item) => item.category === category);
      const count = matchingItems.length;
      const percentage = totalLoc > 0 ? Math.round((count / totalLoc) * 100) : 0;
      return {
        category,
        count,
        percentage,
        color: CATEGORY_COLORS[category],
      };
    });
  }, [items]);

  const activeRecurringCount = useMemo(
    () => items.filter(isActiveRecurringLocation).length,
    [items]
  );

  const allRecurringItems = useMemo(
    () => items.filter(isRecurringLocation),
    [items]
  );

  const recurringStatusCounts = useMemo<Record<RecurringFilter, number>>(() => {
    const counts: Record<RecurringFilter, number> = {
      all: allRecurringItems.length,
      Dilaporkan: 0,
      Diverifikasi: 0,
      'Dalam Penanganan': 0,
      Selesai: 0,
    };
    for (const item of allRecurringItems) {
      counts[item.resolutionStatus] += 1;
    }
    return counts;
  }, [allRecurringItems]);

  // Recurring locations ranked table (filtered by specific resolution status or Semua)
  const recurringItems: { item: InfrastructureItem; damageCount: number }[] = useMemo(() => {
    return allRecurringItems
      .filter((item) =>
        recurringFilter === 'all' ? true : item.resolutionStatus === recurringFilter
      )
      .map((item) => ({
        item,
        damageCount: getDamageIncidentCount(item),
      }))
      .sort(
        (a, b) =>
          b.damageCount - a.damageCount ||
          b.item.lastUpdated.localeCompare(a.item.lastUpdated)
      );
  }, [allRecurringItems, recurringFilter]);

  // Damage frequency BarChart: Total Incidents vs Resolved Incidents per category
  const frequencyBarData = useMemo(() => {
    return ALL_CATEGORIES.map((category) => {
      const catIncidents = filteredIncidentsByItem
        .filter((entry) => entry.item.category === category)
        .flatMap((entry) => entry.incidents);
      const totalIncidents = catIncidents.length;
      const resolvedIncidents = catIncidents.filter(
        (inc) => inc.resolutionStatus === 'Selesai'
      ).length;
      return {
        category,
        totalIncidents,
        resolvedIncidents,
      };
    });
  }, [filteredIncidentsByItem]);

  // District summary
  const districtSummary = useMemo(() => {
    const map = new Map<
      string,
      { totalLocations: number; recurringLocations: number; damageIncidents: number }
    >();
    for (const { item, incidents } of filteredIncidentsByItem) {
      const curr = map.get(item.district) ?? {
        totalLocations: 0,
        recurringLocations: 0,
        damageIncidents: 0,
      };
      curr.totalLocations += 1;
      if (isActiveRecurringLocation(item)) curr.recurringLocations += 1;
      curr.damageIncidents += incidents.filter((inc) => inc.type === 'Kerusakan').length;
      map.set(item.district, curr);
    }
    return Array.from(map.entries())
      .map(([district, stats]) => ({ district, ...stats }))
      .sort((a, b) => b.damageIncidents - a.damageIncidents);
  }, [filteredIncidentsByItem]);

  const maxDistrictDamage = useMemo(
    () => Math.max(1, ...districtSummary.map((d) => d.damageIncidents)),
    [districtSummary]
  );

  const rangeLabel =
    timeRange === '6m'
      ? '6 Bulan Terakhir'
      : timeRange === '1y'
        ? '1 Tahun Terakhir'
        : 'Semua Data';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0E2642]">
            Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Analisis data infrastruktur untuk memahami pola dan tren kerusakan (Data Demo).
          </p>
        </div>

        {/* Time Range Selector */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Calendar className="h-4 w-4 text-slate-500 shrink-0" />
          <label htmlFor="analytics-time-range" className="sr-only">
            Rentang Waktu
          </label>
          <select
            id="analytics-time-range"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as TimeRange)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-[#0E2642] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#1D5FD6]/20 focus:border-[#1D5FD6]"
          >
            <option value="all">Semua Data</option>
            <option value="6m">6 Bulan Terakhir</option>
            <option value="1y">1 Tahun Terakhir</option>
          </select>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="border-b border-slate-200">
        <nav className="-mb-px flex gap-6 overflow-x-auto" aria-label="Tab Analitik">
          <button
            type="button"
            onClick={() => setActiveSubTab('overview')}
            className={`inline-flex items-center gap-2 whitespace-nowrap border-b-2 py-3 text-sm font-semibold transition-colors ${
              activeSubTab === 'overview'
                ? 'border-[#1D5FD6] text-[#1D5FD6]'
                : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-[#0E2642]'
            }`}
          >
            <TrendingUp className="h-4 w-4" />
            Overview
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('recurring')}
            className={`inline-flex items-center gap-2 whitespace-nowrap border-b-2 py-3 text-sm font-semibold transition-colors ${
              activeSubTab === 'recurring'
                ? 'border-[#1D5FD6] text-[#1D5FD6]'
                : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-[#0E2642]'
            }`}
          >
            <Repeat className="h-4 w-4" />
            Recurring Issues
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-700 tabular-nums">
              {activeRecurringCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('frequency')}
            className={`inline-flex items-center gap-2 whitespace-nowrap border-b-2 py-3 text-sm font-semibold transition-colors ${
              activeSubTab === 'frequency'
                ? 'border-[#1D5FD6] text-[#1D5FD6]'
                : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-[#0E2642]'
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            Damage Frequency
          </button>
        </nav>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeSubTab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: AreaChart Tren Kerusakan Infrastruktur */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(14,38,66,0.04)] lg:col-span-7 flex flex-col">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between mb-5">
              <div>
                <h2 className="text-base font-semibold text-[#0E2642]">
                  Tren Kerusakan Infrastruktur
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Jumlah catatan kerusakan dan perbaikan per bulan ({rangeLabel})
                </p>
              </div>
              {peakMonth && (
                <div className="inline-flex items-center gap-1.5 rounded-md bg-slate-100/90 px-2.5 py-1 text-xs font-medium text-slate-700 self-start">
                  <AlertTriangle className="h-3.5 w-3.5 text-[#1D5FD6] shrink-0" />
                  <span className="tabular-nums">
                    Puncak: {peakMonth.label} ({peakMonth.kerusakan} kerusakan)
                  </span>
                </div>
              )}
            </div>

            {trendData.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 py-14 text-center">
                <p className="text-sm font-medium text-slate-600">
                  Belum ada data insiden pada rentang waktu ini.
                </p>
              </div>
            ) : (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={trendData}
                    margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="civicDamageFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1D5FD6" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#1D5FD6" stopOpacity={0.01} />
                      </linearGradient>
                      <linearGradient id="civicRepairFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.16} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      stroke="#E2E8F0"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 12, fill: '#64748B' }}
                      axisLine={{ stroke: '#E2E8F0' }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 12, fill: '#64748B' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E2E8F0',
                        borderRadius: '10px',
                        boxShadow: '0 8px 20px rgba(14,38,66,0.08)',
                        fontSize: '12px',
                      }}
                      labelStyle={{
                        color: '#0E2642',
                        fontWeight: 600,
                        marginBottom: '4px',
                      }}
                    />
                    <Legend
                      iconType="circle"
                      wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                    />
                    <Area
                      type="monotone"
                      dataKey="kerusakan"
                      name="Kerusakan"
                      stroke="#1D5FD6"
                      strokeWidth={2.5}
                      fill="url(#civicDamageFill)"
                      activeDot={{ r: 5, fill: '#1D5FD6', stroke: '#FFFFFF', strokeWidth: 2 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="perbaikan"
                      name="Perbaikan"
                      stroke="#10B981"
                      strokeWidth={2}
                      fill="url(#civicRepairFill)"
                      activeDot={{ r: 4, fill: '#10B981', stroke: '#FFFFFF', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Right: Donut PieChart Distribusi Kategori */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(14,38,66,0.04)] lg:col-span-5 flex flex-col">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-[#0E2642]">
                Distribusi Kategori
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Proporsi lokasi infrastruktur terpantau berdasarkan kategori
              </p>
            </div>

            <div className="relative h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryPieData}
                    dataKey="count"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={88}
                    paddingAngle={2}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  >
                    {categoryPieData.map((entry) => (
                      <Cell key={entry.category} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      `${value} lokasi`,
                      name,
                    ]}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E2E8F0',
                      borderRadius: '10px',
                      boxShadow: '0 8px 20px rgba(14,38,66,0.08)',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-[#0E2642] tabular-nums">
                  {items.length}
                </span>
                <span className="text-[11px] font-medium text-slate-500">
                  Total Lokasi
                </span>
              </div>
            </div>

            {/* Category Breakdown List */}
            <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4">
              {categoryPieData.map((entry) => (
                <div
                  key={entry.category}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className="font-medium text-slate-700">
                      {entry.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 tabular-nums">
                    <span className="text-xs text-slate-500">
                      {entry.count} lokasi
                    </span>
                    <span className="w-10 text-right font-semibold text-[#0E2642]">
                      {entry.percentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: RECURRING ISSUES */}
      {activeSubTab === 'recurring' && (
        <div className="space-y-5">
          {/* Transparent Rule Banner */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 flex items-start gap-3">
            <Info className="h-5 w-5 text-[#1D5FD6] shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-[#0E2642]">
                Aturan deteksi: lokasi sama dengan minimal 2 catatan kerusakan
              </p>
              <p className="mt-0.5 text-slate-600">
                Gunakan tab status di bawah untuk memisahkan lokasi berulang yang masih{' '}
                <span className="font-medium text-[#0E2642]">Dilaporkan</span>,{' '}
                <span className="font-medium text-[#0E2642]">Diverifikasi</span>,{' '}
                <span className="font-medium text-[#0E2642]">Dalam Penanganan</span>, atau sudah{' '}
                <span className="font-medium text-[#0E2642]">Selesai</span>.
              </p>
            </div>
          </div>

          {/* Ranked Table */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(14,38,66,0.04)] overflow-hidden">
            <div className="border-b border-slate-200 px-5 py-4 space-y-3">
              <div>
                <h2 className="text-base font-semibold text-[#0E2642]">
                  Daftar Lokasi Kerusakan Berulang
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Diurutkan berdasarkan frekuensi laporan kerusakan terbanyak
                </p>
              </div>

              {/* Status Filter Tabs (Separated by Status) */}
              <div
                className="flex flex-wrap gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-1 w-fit max-w-full"
                role="tablist"
                aria-label="Filter status lokasi berulang"
              >
                {RECURRING_STATUS_TABS.map((tab) => {
                  const isActive = recurringFilter === tab.id;
                  const count = recurringStatusCounts[tab.id];
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setRecurringFilter(tab.id)}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-white text-[#0E2642] shadow-xs border border-slate-200/80'
                          : 'text-slate-600 hover:text-[#0E2642]'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`tabular-nums ${
                          isActive ? 'text-[#1D5FD6]' : 'text-slate-400'
                        }`}
                      >
                        ({count})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {recurringItems.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-sm font-medium text-slate-600">
                  {recurringFilter === 'all'
                    ? 'Tidak ada lokasi yang memenuhi kriteria kerusakan berulang.'
                    : `Belum ada lokasi kerusakan berulang dengan status "${recurringFilter}".`}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <th className="px-5 py-3 w-14">Rank</th>
                      <th className="px-5 py-3">Nama Infrastruktur</th>
                      <th className="px-5 py-3">Kategori</th>
                      <th className="px-5 py-3">Jumlah Kerusakan</th>
                      <th className="px-5 py-3">Kondisi Terkini</th>
                      <th className="px-5 py-3">Status Penanganan</th>
                      <th className="px-5 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {recurringItems.map(({ item, damageCount }, index) => (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50/70 transition-colors"
                      >
                        <td className="px-5 py-3.5 font-mono font-semibold text-slate-500 tabular-nums">
                          #{index + 1}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-[#0E2642]">
                            {item.name}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {item.address}, {item.district}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-slate-700">
                          {item.category}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="text-xs font-semibold text-[#0E2642] tabular-nums">
                            {damageCount}x Kerusakan
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                            Update: {formatDateId(item.lastUpdated)}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <StatusIndicator status={item.condition} />
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <StatusIndicator status={item.resolutionStatus} />
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openInfraDetail(item.id)}
                            className="text-xs font-semibold text-[#1D5FD6] hover:text-[#0E2642] transition-colors"
                          >
                            Lihat Detail
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: DAMAGE FREQUENCY */}
      {activeSubTab === 'frequency' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: BarChart Total Incidents vs Resolved per Category */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(14,38,66,0.04)] lg:col-span-7">
            <div className="mb-5">
              <h2 className="text-base font-semibold text-[#0E2642]">
                Frekuensi Insiden vs Penanganan Selesai
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Perbandingan total catatan insiden dan jumlah yang telah selesai per kategori ({rangeLabel})
              </p>
            </div>

            <div className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={frequencyBarData}
                  margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                  barGap={6}
                >
                  <CartesianGrid
                    stroke="#E2E8F0"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="category"
                    tick={{ fontSize: 12, fill: '#64748B' }}
                    axisLine={{ stroke: '#E2E8F0' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E2E8F0',
                      borderRadius: '10px',
                      boxShadow: '0 8px 20px rgba(14,38,66,0.08)',
                      fontSize: '12px',
                    }}
                    labelStyle={{
                      color: '#0E2642',
                      fontWeight: 600,
                      marginBottom: '4px',
                    }}
                  />
                  <Legend
                    iconType="circle"
                    wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                  />
                  <Bar
                    dataKey="totalIncidents"
                    name="Total Insiden"
                    fill="#1D5FD6"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                  <Bar
                    dataKey="resolvedIncidents"
                    name="Selesai Ditangani"
                    fill="#10B981"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Right: District Summary List */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(14,38,66,0.04)] lg:col-span-5 flex flex-col">
            <div className="mb-5">
              <h2 className="text-base font-semibold text-[#0E2642]">
                Ringkasan per Kecamatan
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Sebaran lokasi terpantau dan catatan kerusakan per wilayah ({rangeLabel})
              </p>
            </div>

            {districtSummary.length === 0 ? (
              <div className="flex-1 flex items-center justify-center py-10 text-sm text-slate-500">
                Belum ada data kecamatan.
              </div>
            ) : (
              <div className="space-y-4">
                {districtSummary.map((d) => {
                  const widthPct = Math.round(
                    (d.damageIncidents / maxDistrictDamage) * 100
                  );
                  return (
                    <div
                      key={d.district}
                      className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <MapPin className="h-4 w-4 text-[#1D5FD6] shrink-0" />
                          <span className="font-semibold text-sm text-[#0E2642] truncate">
                            {d.district}
                          </span>
                        </div>
                        <span className="shrink-0 text-xs font-semibold text-[#0E2642] tabular-nums">
                          {d.damageIncidents} kerusakan
                        </span>
                      </div>

                      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                        <div
                          className="h-full rounded-full bg-[#1D5FD6] transition-all duration-300"
                          style={{ width: `${Math.max(widthPct, 6)}%` }}
                        />
                      </div>

                      <div className="mt-2 flex items-center justify-between text-xs text-slate-500 tabular-nums">
                        <span>{d.totalLocations} lokasi terpantau</span>
                        <span
                          className={
                            d.recurringLocations > 0
                              ? 'font-medium text-amber-700'
                              : 'text-slate-500'
                          }
                        >
                          {d.recurringLocations} berulang aktif
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AnalyticsView;
