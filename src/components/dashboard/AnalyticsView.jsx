import { useMemo, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, } from 'recharts';
import { AlertTriangle, BarChart3, Calendar, Info, MapPin, Repeat, TrendingUp, } from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { getDamageIncidentCount, isActiveRecurringLocation, isRecurringLocation, } from '../../data/seedData';
import { StatusIndicator } from '../StatusIndicator';
import { Badge, Card, EmptyState, IconTile, PageHeader, ProgressBar, SectionHeading, } from '../ui';
const RECURRING_STATUS_TABS = [
    { id: 'all', label: 'Semua' },
    { id: 'Dilaporkan', label: 'Dilaporkan' },
    { id: 'Diverifikasi', label: 'Diverifikasi' },
    { id: 'Dalam Penanganan', label: 'Dalam Penanganan' },
    { id: 'Selesai', label: 'Selesai' },
];
const ALL_CATEGORIES = [
    'Jalan',
    'Jembatan',
    'Drainase',
    'Lampu Jalan',
    'Trotoar',
];
const CATEGORY_COLORS = {
    Jalan: '#2563eb',
    Jembatan: '#0b1b31',
    Drainase: '#0891b2',
    'Lampu Jalan': '#d97706',
    Trotoar: '#64748b',
};
const MONTH_LABELS_ID = {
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
function formatMonthLabel(ym) {
    const [year, month] = ym.split('-');
    return `${MONTH_LABELS_ID[month] ?? month} ${year}`;
}
function formatDateId(iso) {
    const parts = iso.split('-');
    if (parts.length !== 3)
        return iso;
    const [year, month, day] = parts;
    return `${Number(day)} ${MONTH_LABELS_ID[month] ?? month} ${year}`;
}
export function AnalyticsView() {
    const { items, openInfraDetail } = useCivic();
    const [activeSubTab, setActiveSubTab] = useState('overview');
    const [timeRange, setTimeRange] = useState('all');
    const [recurringFilter, setRecurringFilter] = useState('all');
    // Collect all distinct active months (YYYY-MM) present in recorded incidents
    // so 6m / 1y windows always show the last N active months even when a new demo report
    // is added on a later calendar date than the seed dataset.
    const allowedMonths = useMemo(() => {
        if (timeRange === 'all')
            return null;
        const distinctMonths = Array.from(new Set(items.flatMap((item) => item.incidents.map((inc) => inc.date.slice(0, 7))))).sort();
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
    const allFilteredIncidents = useMemo(() => filteredIncidentsByItem.flatMap((entry) => entry.incidents), [filteredIncidentsByItem]);
    // Monthly trend for AreaChart
    const trendData = useMemo(() => {
        const map = new Map();
        for (const inc of allFilteredIncidents) {
            const ym = inc.date.slice(0, 7);
            const curr = map.get(ym) ?? {
                kerusakan: 0,
                perbaikan: 0,
                inspeksi: 0,
                total: 0,
            };
            if (inc.type === 'Kerusakan')
                curr.kerusakan += 1;
            else if (inc.type === 'Perbaikan')
                curr.perbaikan += 1;
            else
                curr.inspeksi += 1;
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
        if (trendData.length === 0)
            return null;
        return trendData.reduce((best, curr) => curr.kerusakan > best.kerusakan ||
            (curr.kerusakan === best.kerusakan && curr.total > best.total)
            ? curr
            : best);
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
    const activeRecurringCount = useMemo(() => items.filter(isActiveRecurringLocation).length, [items]);
    const allRecurringItems = useMemo(() => items.filter(isRecurringLocation), [items]);
    const recurringStatusCounts = useMemo(() => {
        const counts = {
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
    const recurringItems = useMemo(() => {
        return allRecurringItems
            .filter((item) => recurringFilter === 'all' ? true : item.resolutionStatus === recurringFilter)
            .map((item) => ({
            item,
            damageCount: getDamageIncidentCount(item),
        }))
            .sort((a, b) => b.damageCount - a.damageCount ||
            b.item.lastUpdated.localeCompare(a.item.lastUpdated));
    }, [allRecurringItems, recurringFilter]);
    // Damage frequency BarChart: Total Incidents vs Resolved Incidents per category
    const frequencyBarData = useMemo(() => {
        return ALL_CATEGORIES.map((category) => {
            const catIncidents = filteredIncidentsByItem
                .filter((entry) => entry.item.category === category)
                .flatMap((entry) => entry.incidents);
            const totalIncidents = catIncidents.length;
            const resolvedIncidents = catIncidents.filter((inc) => inc.resolutionStatus === 'Selesai').length;
            return {
                category,
                totalIncidents,
                resolvedIncidents,
            };
        });
    }, [filteredIncidentsByItem]);
    // District summary
    const districtSummary = useMemo(() => {
        const map = new Map();
        for (const { item, incidents } of filteredIncidentsByItem) {
            const curr = map.get(item.district) ?? {
                totalLocations: 0,
                recurringLocations: 0,
                damageIncidents: 0,
            };
            curr.totalLocations += 1;
            if (isActiveRecurringLocation(item))
                curr.recurringLocations += 1;
            curr.damageIncidents += incidents.filter((inc) => inc.type === 'Kerusakan').length;
            map.set(item.district, curr);
        }
        return Array.from(map.entries())
            .map(([district, stats]) => ({ district, ...stats }))
            .sort((a, b) => b.damageIncidents - a.damageIncidents);
    }, [filteredIncidentsByItem]);
    const maxDistrictDamage = useMemo(() => Math.max(1, ...districtSummary.map((d) => d.damageIncidents)), [districtSummary]);
    const rangeLabel = timeRange === '6m'
        ? '6 Bulan Terakhir'
        : timeRange === '1y'
            ? '1 Tahun Terakhir'
            : 'Semua Data';
    return (<div className="space-y-6">
      <PageHeader
        eyebrow="Analitik"
        title="Riwayat & Pola Kerusakan"
        description="Analisis data infrastruktur untuk memahami pola dan tren kerusakan (Data Demo)."
        actions={<div className="relative">
            <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"/>
            <label htmlFor="analytics-time-range" className="sr-only">
              Rentang Waktu
            </label>
            <select id="analytics-time-range" value={timeRange} onChange={(e) => setTimeRange(e.target.value)} className="ct-select min-w-[190px] pl-9 text-sm font-medium">
              <option value="all">Semua Data</option>
              <option value="6m">6 Bulan Terakhir</option>
              <option value="1y">1 Tahun Terakhir</option>
            </select>
          </div>}
      />

      <div className="border-b border-slate-200">
        <nav className="-mb-px flex gap-6 overflow-x-auto ct-scroll" aria-label="Tab Analitik">
          <button type="button" onClick={() => setActiveSubTab('overview')} className={`inline-flex items-center gap-2 whitespace-nowrap border-b-2 py-3 text-sm font-semibold transition-colors ${activeSubTab === 'overview'
            ? 'border-[#2563eb] text-[#2563eb]'
            : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-[#0d1b2e]'}`}>
            <TrendingUp className="h-4 w-4"/>
            Ikhtisar
          </button>

          <button type="button" onClick={() => setActiveSubTab('recurring')} className={`inline-flex items-center gap-2 whitespace-nowrap border-b-2 py-3 text-sm font-semibold transition-colors ${activeSubTab === 'recurring'
            ? 'border-[#2563eb] text-[#2563eb]'
            : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-[#0d1b2e]'}`}>
            <Repeat className="h-4 w-4"/>
            Masalah Berulang
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${activeSubTab === 'recurring' ? 'bg-blue-50 text-[#2563eb]' : 'bg-slate-100 text-slate-600'}`}>
              {activeRecurringCount}
            </span>
          </button>

          <button type="button" onClick={() => setActiveSubTab('frequency')} className={`inline-flex items-center gap-2 whitespace-nowrap border-b-2 py-3 text-sm font-semibold transition-colors ${activeSubTab === 'frequency'
            ? 'border-[#2563eb] text-[#2563eb]'
            : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-[#0d1b2e]'}`}>
            <BarChart3 className="h-4 w-4"/>
            Frekuensi Kerusakan
          </button>
        </nav>
      </div>

      {activeSubTab === 'overview' && (<div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card pad className="flex flex-col lg:col-span-7">
            <SectionHeading
              title="Tren Kerusakan Infrastruktur"
              description={`Jumlah catatan kerusakan dan perbaikan per bulan (${rangeLabel})`}
              action={peakMonth ? (<Badge tone="blue">
                  <AlertTriangle className="h-3.5 w-3.5"/>
                  <span className="tabular-nums">
                    Puncak: {peakMonth.label} ({peakMonth.kerusakan})
                  </span>
                </Badge>) : null}
            />

            {trendData.length === 0 ? (<EmptyState icon={BarChart3} title="Belum ada data" description="Belum ada data insiden pada rentang waktu ini." className="mt-5 flex-1 border-0 bg-transparent py-12"/>) : (<div className="mt-5 h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="civicDamageFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.18}/>
                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0.01}/>
                      </linearGradient>
                      <linearGradient id="civicRepairFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.16}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.01}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false}/>
                    <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={{ stroke: '#e2e8f0' }} tickLine={false}/>
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false}/>
                    <Tooltip contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    boxShadow: '0 12px 30px rgba(13,27,46,0.08)',
                    fontSize: '12px',
                }} labelStyle={{
                    color: '#0d1b2e',
                    fontWeight: 600,
                    marginBottom: '4px',
                }}/>
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}/>
                    <Area type="monotone" dataKey="kerusakan" name="Kerusakan" stroke="#2563eb" strokeWidth={2.5} fill="url(#civicDamageFill)" activeDot={{ r: 5, fill: '#2563eb', stroke: '#ffffff', strokeWidth: 2 }}/>
                    <Area type="monotone" dataKey="perbaikan" name="Perbaikan" stroke="#10b981" strokeWidth={2} fill="url(#civicRepairFill)" activeDot={{ r: 4, fill: '#10b981', stroke: '#ffffff', strokeWidth: 2 }}/>
                  </AreaChart>
                </ResponsiveContainer>
              </div>)}
          </Card>

          <Card pad className="flex flex-col lg:col-span-5">
            <SectionHeading title="Distribusi Kategori" description="Proporsi lokasi infrastruktur terpantau berdasarkan kategori"/>

            <div className="relative mt-4 h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryPieData} dataKey="count" nameKey="category" cx="50%" cy="50%" innerRadius={60} outerRadius={88} paddingAngle={2} stroke="#ffffff" strokeWidth={2}>
                    {categoryPieData.map((entry) => (<Cell key={entry.category} fill={entry.color}/>))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [
                `${value} lokasi`,
                name,
            ]} contentStyle={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                boxShadow: '0 12px 30px rgba(13,27,46,0.08)',
                fontSize: '12px',
            }}/>
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-[#0d1b2e] tabular-nums">
                  {items.length}
                </span>
                <span className="text-[11px] font-medium text-slate-500">
                  Total Lokasi
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-1 border-t border-slate-100 pt-4">
              {categoryPieData.map((entry) => (<div key={entry.category} className="flex items-center justify-between rounded-lg px-1 py-1.5 text-sm transition-colors hover:bg-slate-50">
                  <div className="flex items-center gap-2.5">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: entry.color }}/>
                    <span className="font-medium text-slate-700">
                      {entry.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 tabular-nums">
                    <span className="text-xs text-slate-500">
                      {entry.count} lokasi
                    </span>
                    <span className="w-10 text-right font-semibold text-[#0d1b2e]">
                      {entry.percentage}%
                    </span>
                  </div>
                </div>))}
            </div>
          </Card>
        </div>)}

      {activeSubTab === 'recurring' && (<div className="space-y-5">
          <Card className="flex items-start gap-3 p-4">
            <IconTile icon={Info} tone="blue" className="h-9 w-9 rounded-lg"/>
            <div className="text-sm">
              <p className="font-semibold text-[#0d1b2e]">
                Aturan deteksi: lokasi sama dengan minimal 2 catatan kerusakan
              </p>
              <p className="mt-0.5 text-slate-600">
                Gunakan tab status di bawah untuk memisahkan lokasi berulang yang masih{' '}
                <span className="font-medium text-[#0d1b2e]">Dilaporkan</span>,{' '}
                <span className="font-medium text-[#0d1b2e]">Diverifikasi</span>,{' '}
                <span className="font-medium text-[#0d1b2e]">Dalam Penanganan</span>, atau sudah{' '}
                <span className="font-medium text-[#0d1b2e]">Selesai</span>.
              </p>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="space-y-3 border-b border-slate-200 px-5 py-4">
              <SectionHeading title="Daftar Lokasi Kerusakan Berulang" description="Diurutkan berdasarkan frekuensi laporan kerusakan terbanyak"/>

              <div className="flex w-fit max-w-full flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1" role="tablist" aria-label="Filter status lokasi berulang">
                {RECURRING_STATUS_TABS.map((tab) => {
                const isActive = recurringFilter === tab.id;
                const count = recurringStatusCounts[tab.id];
                return (<button key={tab.id} type="button" role="tab" aria-selected={isActive} onClick={() => setRecurringFilter(tab.id)} className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${isActive
                        ? 'bg-white text-[#0d1b2e] shadow-xs ring-1 ring-slate-200'
                        : 'text-slate-600 hover:text-[#0d1b2e]'}`}>
                      <span>{tab.label}</span>
                      <span className={`tabular-nums ${isActive ? 'text-[#2563eb]' : 'text-slate-400'}`}>
                        ({count})
                      </span>
                    </button>);
            })}
              </div>
            </div>

            {recurringItems.length === 0 ? (<EmptyState icon={AlertTriangle} title="Tidak ada lokasi" description={recurringFilter === 'all'
                    ? 'Tidak ada lokasi yang memenuhi kriteria kerusakan berulang.'
                    : `Belum ada lokasi kerusakan berulang dengan status "${recurringFilter}".`} className="border-0 bg-transparent py-12"/>) : (<div className="overflow-x-auto ct-scroll">
                <table className="w-full min-w-[760px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="w-14 px-5 py-3">Rank</th>
                      <th className="px-5 py-3">Nama Infrastruktur</th>
                      <th className="px-5 py-3">Kategori</th>
                      <th className="px-5 py-3">Jumlah Kerusakan</th>
                      <th className="px-5 py-3">Kondisi Terkini</th>
                      <th className="px-5 py-3">Status Penanganan</th>
                      <th className="px-5 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {recurringItems.map(({ item, damageCount }, index) => (<tr key={item.id} className="transition-colors hover:bg-slate-50/70">
                        <td className="px-5 py-3 font-mono font-semibold text-slate-500 tabular-nums">
                          #{index + 1}
                        </td>
                        <td className="px-5 py-3">
                          <div className="font-semibold text-[#0d1b2e]">
                            {item.name}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500">
                            {item.address}, {item.district}
                          </div>
                        </td>
                        <td className="px-5 py-3 text-slate-700">
                          {item.category}
                        </td>
                        <td className="px-5 py-3">
                          <div className="text-xs font-semibold text-[#0d1b2e] tabular-nums">
                            {damageCount}x Kerusakan
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-400 tabular-nums">
                            Update: {formatDateId(item.lastUpdated)}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3">
                          <StatusIndicator status={item.condition}/>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3">
                          <StatusIndicator status={item.resolutionStatus}/>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3 text-right">
                          <button type="button" onClick={() => openInfraDetail(item.id)} className="ct-btn ct-btn-ghost ct-btn-sm">
                            Lihat Detail
                          </button>
                        </td>
                      </tr>))}
                  </tbody>
                </table>
              </div>)}
          </Card>
        </div>)}

      {activeSubTab === 'frequency' && (<div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card pad className="lg:col-span-7">
            <SectionHeading title="Frekuensi Insiden vs Penanganan Selesai" description={`Perbandingan total catatan insiden dan jumlah yang telah selesai per kategori (${rangeLabel})`}/>

            <div className="mt-5 h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={frequencyBarData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }} barGap={6}>
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false}/>
                  <XAxis dataKey="category" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={{ stroke: '#e2e8f0' }} tickLine={false}/>
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false}/>
                  <Tooltip contentStyle={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                boxShadow: '0 12px 30px rgba(13,27,46,0.08)',
                fontSize: '12px',
            }} labelStyle={{
                color: '#0d1b2e',
                fontWeight: 600,
                marginBottom: '4px',
            }}/>
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}/>
                  <Bar dataKey="totalIncidents" name="Total Insiden" fill="#2563eb" radius={[6, 6, 0, 0]} maxBarSize={36}/>
                  <Bar dataKey="resolvedIncidents" name="Selesai Ditangani" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={36}/>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card pad className="flex flex-col lg:col-span-5">
            <SectionHeading title="Ringkasan per Kecamatan" description={`Sebaran lokasi terpantau dan catatan kerusakan per wilayah (${rangeLabel})`}/>

            {districtSummary.length === 0 ? (<EmptyState icon={MapPin} title="Belum ada data" description="Belum ada data kecamatan." className="mt-5 flex-1 border-0 bg-transparent py-10"/>) : (<div className="mt-5 space-y-3">
                {districtSummary.map((d) => {
                    const widthPct = Math.round((d.damageIncidents / maxDistrictDamage) * 100);
                    return (<div key={d.district} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <MapPin className="h-4 w-4 shrink-0 text-[#2563eb]"/>
                          <span className="truncate text-sm font-semibold text-[#0d1b2e]">
                            {d.district}
                          </span>
                        </div>
                        <span className="shrink-0 text-xs font-semibold text-[#0d1b2e] tabular-nums">
                          {d.damageIncidents} kerusakan
                        </span>
                      </div>

                      <ProgressBar value={Math.max(widthPct, 6)} tone="blue" className="mt-3"/>

                      <div className="mt-2 flex items-center justify-between text-xs text-slate-500 tabular-nums">
                        <span>{d.totalLocations} lokasi terpantau</span>
                        <span className={d.recurringLocations > 0
                            ? 'font-medium text-amber-700'
                            : 'text-slate-500'}>
                          {d.recurringLocations} berulang aktif
                        </span>
                      </div>
                    </div>);
                })}
              </div>)}
          </Card>
        </div>)}
    </div>);
}
export default AnalyticsView;
