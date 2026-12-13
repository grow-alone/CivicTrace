import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FilePlus2,
  FileText,
  ImageOff,
  MapPin,
} from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useCivic } from '../../context/CivicContext';
import { StatusIndicator } from '../StatusIndicator';
import {
  getDamageIncidentCount,
  isActiveRecurringLocation,
} from '../../data/seedData';
import type { ConditionStatus } from '../../types/civic';
import { cn } from '../../utils/cn';

const CONDITION_COLORS: Record<ConditionStatus, string> = {
  Baik: '#16A34A',
  'Rusak Ringan': '#D97706',
  'Rusak Berat': '#DC2626',
};

const MONTH_SHORT_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

function formatDateId(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const year = parts[0];
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const monthLabel = MONTH_SHORT_ID[monthIdx] ?? parts[1];
  return `${day} ${monthLabel} ${year}`;
}

type SeverityLevel = 'Tinggi' | 'Sedang' | 'Rendah';

interface SeverityStyle {
  level: SeverityLevel;
  fill: string;
  hoverFill: string;
  dotColor: string;
}

function getDistrictSeverity(damageIncidents: number, recurringLocations: number): SeverityStyle {
  if (damageIncidents >= 3 || recurringLocations >= 2) {
    return {
      level: 'Tinggi',
      fill: '#EF4444',
      hoverFill: '#DC2626',
      dotColor: '#DC2626',
    };
  }
  if (damageIncidents >= 2 || recurringLocations >= 1) {
    return {
      level: 'Sedang',
      fill: '#0EA5E9',
      hoverFill: '#0284C7',
      dotColor: '#0EA5E9',
    };
  }
  return {
    level: 'Rendah',
    fill: '#34D399',
    hoverFill: '#10B981',
    dotColor: '#16A34A',
  };
}

interface BanjarDistrictShape {
  key: string;
  shortName: string;
  path: string;
  labelX: number;
  labelY: number;
}

// Stylized choropleth silhouette of Kota Banjar's 4 Kecamatan
const BANJAR_DISTRICTS: BanjarDistrictShape[] = [
  {
    key: 'Kecamatan Purwaharja',
    shortName: 'Purwaharja',
    path: 'M 42 48 L 106 24 L 166 36 L 154 96 L 94 102 L 48 86 Z',
    labelX: 104,
    labelY: 67,
  },
  {
    key: 'Kecamatan Banjar',
    shortName: 'Banjar',
    path: 'M 48 86 L 94 102 L 154 96 L 138 158 L 78 176 L 34 142 Z',
    labelX: 90,
    labelY: 133,
  },
  {
    key: 'Kecamatan Pataruman',
    shortName: 'Pataruman',
    path: 'M 154 96 L 222 104 L 236 168 L 178 194 L 138 158 Z',
    labelX: 185,
    labelY: 145,
  },
  {
    key: 'Kecamatan Langensari',
    shortName: 'Langensari',
    path: 'M 166 36 L 244 28 L 288 68 L 274 134 L 222 104 L 154 96 Z',
    labelX: 224,
    labelY: 75,
  },
];

export const OverviewView: React.FC = () => {
  const {
    items,
    appMode,
    totalInfrastructures,
    totalIncidents,
    resolvedCount,
    conditionBreakdown,
    districtHotspots,
    setSelectedDistrictFilter,
    openInfraDetail,
    navigateToApp,
  } = useCivic();

  const [hoveredDistrictKey, setHoveredDistrictKey] = useState<string | null>(null);

  const goodConditionPercentage = useMemo(() => {
    const good = conditionBreakdown.find((c) => c.condition === 'Baik');
    return good ? good.percentage : 0;
  }, [conditionBreakdown]);

  const resolutionRate = useMemo(() => {
    if (totalIncidents === 0) return 0;
    return Math.round((resolvedCount / totalIncidents) * 100);
  }, [resolvedCount, totalIncidents]);

  const latestActivities = useMemo(() => {
    return items
      .flatMap((infra) =>
        infra.incidents.map((incident) => ({
          infraId: infra.id,
          infraName: infra.name,
          district: infra.district,
          thumbnailUrl: incident.photoUrl || infra.thumbnailUrl,
          incident,
        }))
      )
      .sort((a, b) => b.incident.date.localeCompare(a.incident.date))
      .slice(0, 4);
  }, [items]);

  // Only show recurring locations that still need active resolution
  const activeRecurringItems = useMemo(() => {
    return items
      .filter(isActiveRecurringLocation)
      .sort((a, b) => getDamageIncidentCount(b) - getDamageIncidentCount(a));
  }, [items]);

  const districtStatsMap = useMemo(() => {
    const map = new Map<
      string,
      { totalLocations: number; recurringLocations: number; damageIncidents: number }
    >();
    for (const h of districtHotspots) {
      map.set(h.district, {
        totalLocations: h.totalLocations,
        recurringLocations: h.recurringLocations,
        damageIncidents: h.damageIncidents,
      });
    }
    return map;
  }, [districtHotspots]);

  const activeDistrictInfo = useMemo(() => {
    const targetKey =
      hoveredDistrictKey ?? districtHotspots[0]?.district ?? 'Kecamatan Banjar';
    const stats = districtStatsMap.get(targetKey) ?? {
      totalLocations: 0,
      recurringLocations: 0,
      damageIncidents: 0,
    };
    const severity = getDistrictSeverity(stats.damageIncidents, stats.recurringLocations);
    return {
      district: targetKey,
      ...stats,
      severity,
    };
  }, [hoveredDistrictKey, districtHotspots, districtStatsMap]);

  const isPublicMode = appMode === 'public';

  const handleOpenDistrictOnMap = (districtKey: string) => {
    setSelectedDistrictFilter(districtKey);
    navigateToApp('map');
  };

  const handleOpenFullMap = () => {
    setSelectedDistrictFilter('Semua');
    navigateToApp('map');
  };

  return (
    <div className="space-y-6">
      {/* Page header (strict Public vs Management separation) */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0E2642]">
            {isPublicMode ? 'Pantau Infrastruktur Kota Banjar' : 'Dashboard Pengelola'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {isPublicMode
              ? 'Lihat kondisi jalan, jembatan, dan drainase di sekitarmu atau kirim laporan baru.'
              : 'Ringkasan kondisi infrastruktur dan status penanganan lapangan.'}
          </p>
        </div>

        {isPublicMode ? (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigateToApp('documentation')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0E2642] hover:bg-[#17365B] text-white text-sm font-semibold shadow-xs transition-colors"
            >
              <FilePlus2 className="w-4 h-4" />
              <span>Lapor Kerusakan</span>
            </button>
            <button
              type="button"
              onClick={handleOpenFullMap}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-[#0E2642] border border-slate-200/90 text-sm font-semibold transition-colors"
            >
              <MapPin className="w-4 h-4 text-[#1D5FD6]" />
              <span>Buka Peta</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigateToApp('reports')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0E2642] hover:bg-[#17365B] text-white text-sm font-semibold shadow-xs transition-colors"
            >
              <FileText className="w-4 h-4" />
              <span>Buka Laporan</span>
            </button>
          </div>
        )}
      </div>

      {/* Unified Architectural 4-Column Metric Bar */}
      <section
        aria-label="Ringkasan metrik utama"
        className="rounded-xl bg-white border border-slate-200/90 shadow-[0_1px_2px_rgba(15,23,42,0.04)] grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 overflow-hidden"
      >
        {/* Cell 1: Total Infrastruktur */}
        <button
          type="button"
          onClick={handleOpenFullMap}
          className="p-5 text-left hover:bg-slate-50/80 transition-colors flex flex-col justify-between gap-2.5"
        >
          <span className="text-xs font-medium text-slate-500">Total Infrastruktur</span>
          <p className="text-3xl font-semibold tracking-tight text-[#0E2642] tabular-nums leading-none">
            {totalInfrastructures}
          </p>
          <p className="text-xs text-slate-500 tabular-nums">
            {districtHotspots.length} kecamatan terpantau
          </p>
        </button>

        {/* Cell 2: Dokumentasi Insiden */}
        <button
          type="button"
          onClick={() => navigateToApp(isPublicMode ? 'analytics' : 'reports')}
          className="p-5 text-left hover:bg-slate-50/80 transition-colors flex flex-col justify-between gap-2.5"
        >
          <span className="text-xs font-medium text-slate-500">Dokumentasi Insiden</span>
          <p className="text-3xl font-semibold tracking-tight text-[#0E2642] tabular-nums leading-none">
            {totalIncidents}
          </p>
          <p className="text-xs text-slate-500">
            Tercatat di riwayat lokasi
          </p>
        </button>

        {/* Cell 3: Masalah Berulang (Active) */}
        <button
          type="button"
          onClick={() => navigateToApp('analytics')}
          className="p-5 text-left hover:bg-slate-50/80 transition-colors flex flex-col justify-between gap-2.5 sm:border-t xl:border-t-0 sm:border-l-0 xl:border-l border-slate-200/80"
        >
          <span className="text-xs font-medium text-slate-500">Masalah Berulang</span>
          <p className="text-3xl font-semibold tracking-tight text-[#0E2642] tabular-nums leading-none">
            {activeRecurringItems.length}
          </p>
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <span
              className={cn(
                'w-1.5 h-1.5 rounded-full shrink-0',
                activeRecurringItems.length > 0 ? 'bg-[#DC2626]' : 'bg-[#16A34A]'
              )}
            />
            <span>
              {activeRecurringItems.length > 0
                ? 'Perlu penanganan aktif'
                : 'Semua telah tertangani'}
            </span>
          </div>
        </button>

        {/* Cell 4: Insiden Terselesaikan */}
        <button
          type="button"
          onClick={() => navigateToApp(isPublicMode ? 'analytics' : 'reports')}
          className="p-5 text-left hover:bg-slate-50/80 transition-colors flex flex-col justify-between gap-2.5 sm:border-t xl:border-t-0 border-slate-200/80"
        >
          <span className="text-xs font-medium text-slate-500">Insiden Terselesaikan</span>
          <div className="flex items-baseline gap-2">
            <p className="text-3xl font-semibold tracking-tight text-[#0E2642] tabular-nums leading-none">
              {resolvedCount}
            </p>
            <span className="text-xs font-medium text-[#16A34A] tabular-nums">
              {resolutionRate}%
            </span>
          </div>
          <div className="w-full h-[3px] rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#16A34A] transition-all duration-300"
              style={{ width: `${resolutionRate}%` }}
            />
          </div>
        </button>
      </section>

      {/* Middle 2-column grid: Kondisi Infrastruktur + Aktivitas Terbaru */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Kondisi Infrastruktur donut chart */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-xs flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-bold text-[#0E2642]">Kondisi Infrastruktur</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Distribusi status fisik lokasi saat ini (Data Demo)
              </p>
            </div>
          </div>

          <div className="flex-1 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-6 my-auto">
            {/* Donut Chart */}
            <div className="relative w-48 h-48 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={conditionBreakdown}
                    dataKey="count"
                    nameKey="condition"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={82}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {conditionBreakdown.map((entry) => (
                      <Cell
                        key={entry.condition}
                        fill={CONDITION_COLORS[entry.condition]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number, name: string) => [`${value} lokasi`, name]}
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 8px 20px rgba(14, 38, 66, 0.08)',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-4">
                <span className="text-2xl font-bold text-[#0E2642] tabular-nums leading-none">
                  {goodConditionPercentage}%
                </span>
                <span className="text-[11px] font-medium text-slate-500 mt-1">
                  Kondisi Baik
                </span>
              </div>
            </div>

            {/* Right-side breakdown list */}
            <div className="flex-1 w-full space-y-2.5">
              {conditionBreakdown.map((entry) => (
                <div
                  key={entry.condition}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#F5F8FC] border border-slate-200/60"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: CONDITION_COLORS[entry.condition] }}
                    />
                    <span className="text-sm font-medium text-[#0E2642] truncate">
                      {entry.condition}
                    </span>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <span className="text-sm font-bold text-[#0E2642]">{entry.count}</span>
                    <span className="text-xs text-slate-500 ml-1.5">({entry.percentage}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Aktivitas Terbaru */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-xs flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-[#0E2642]">Aktivitas Terbaru</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                4 dokumentasi insiden terakhir di seluruh lokasi
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateToApp(isPublicMode ? 'analytics' : 'reports')}
              className="text-xs font-medium text-[#1D5FD6] hover:text-[#0E2642] transition-colors shrink-0"
            >
              Lihat Semua
            </button>
          </div>

          {latestActivities.length > 0 ? (
            <ul className="divide-y divide-slate-100 -mx-2">
              {latestActivities.map(({ infraId, infraName, thumbnailUrl, incident }) => (
                <li key={incident.id}>
                  <button
                    type="button"
                    onClick={() => openInfraDetail(infraId)}
                    className="w-full px-2 py-3 rounded-xl hover:bg-[#F5F8FC] transition-colors flex items-center gap-3.5 text-left"
                  >
                    {thumbnailUrl ? (
                      <img
                        src={thumbnailUrl}
                        alt={infraName}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-200/80 shrink-0 bg-slate-100"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl border border-slate-200/80 shrink-0 bg-slate-100 flex items-center justify-center text-slate-400">
                        <ImageOff className="w-4 h-4" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-2">
                        <p className="text-sm font-semibold text-[#0E2642] truncate">
                          {infraName}
                        </p>
                        <StatusIndicator
                          status={incident.resolutionStatus}
                          className="w-fit shrink-0 whitespace-nowrap"
                        />
                      </div>
                      <p className="text-xs text-slate-600 truncate mt-1">
                        {incident.title}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                        {formatDateId(incident.date)} · {incident.type}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex-1 flex items-center justify-center py-10 text-sm text-slate-500">
              Belum ada aktivitas insiden yang tercatat.
            </div>
          )}
        </div>
      </section>

      {/* Bottom 2-column grid: Masalah Berulang (Active) + Distribusi Geografis */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Masalah Berulang (Active Only) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-xs flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-[#0E2642]">Masalah Berulang</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Lokasi berulang yang masih perlu penanganan aktif
              </p>
            </div>
            <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
              {activeRecurringItems.length} lokasi
            </span>
          </div>

          {activeRecurringItems.length > 0 ? (
            <div className="space-y-3">
              {activeRecurringItems.map((item) => {
                const damageCount = getDamageIncidentCount(item);
                return (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-[#F5F8FC] border border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <p className="text-sm font-bold text-[#0E2642] truncate">
                          {item.name}
                        </p>
                        <StatusIndicator status={item.condition} />
                      </div>
                      <p className="text-xs text-slate-600 mt-1 tabular-nums">
                        {item.district} ·{' '}
                        <span className="font-semibold text-[#DC2626]">
                          {damageCount} laporan kerusakan
                        </span>{' '}
                        ({item.incidents.length} total insiden)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openInfraDetail(item.id)}
                      className="text-xs font-medium text-[#1D5FD6] hover:text-[#0E2642] transition-colors shrink-0 self-start sm:self-center"
                    >
                      Lihat Detail
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center py-10 px-4 text-center rounded-xl bg-[#F5F8FC] border border-dashed border-slate-200">
              <CheckCircle2 className="w-8 h-8 text-[#16A34A] mb-2" />
              <p className="text-sm font-semibold text-[#0E2642]">
                Semua lokasi berulang telah selesai ditangani.
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Tidak ada titik kerusakan berulang yang menunggu penanganan saat ini.
              </p>
            </div>
          )}
        </div>

        {/* Right: Distribusi Geografis (Kota Banjar 4-Kecamatan SVG Choropleth) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-xs flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-[#0E2642]">Distribusi Geografis</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Klik kecamatan untuk memfilter peta infrastruktur
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenFullMap}
              className="text-xs font-medium text-[#1D5FD6] hover:text-[#0E2642] transition-colors shrink-0"
            >
              Buka Peta
            </button>
          </div>

          <div className="flex-1 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-5 my-auto">
            {/* Stylized Kota Banjar 4-Kecamatan Map Silhouette */}
            <div className="w-full sm:flex-1 lg:w-full xl:flex-1 rounded-xl bg-[#F5F8FC] border border-slate-200/60 p-3 flex items-center justify-center">
              <svg
                viewBox="0 0 320 215"
                role="img"
                aria-label="Peta distribusi intensitas kerusakan 4 kecamatan Kota Banjar"
                className="w-full max-w-[300px] h-auto select-none"
              >
                {BANJAR_DISTRICTS.map((shape) => {
                  const stats = districtStatsMap.get(shape.key) ?? {
                    totalLocations: 0,
                    recurringLocations: 0,
                    damageIncidents: 0,
                  };
                  const severity = getDistrictSeverity(
                    stats.damageIncidents,
                    stats.recurringLocations
                  );
                  const isHovered = hoveredDistrictKey === shape.key;

                  return (
                    <g
                      key={shape.key}
                      role="button"
                      tabIndex={0}
                      aria-label={`${shape.key}: ${stats.damageIncidents} kerusakan, intensitas ${severity.level}. Klik untuk filter peta ke kecamatan ini.`}
                      onClick={() => handleOpenDistrictOnMap(shape.key)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleOpenDistrictOnMap(shape.key);
                        }
                      }}
                      onMouseEnter={() => setHoveredDistrictKey(shape.key)}
                      onMouseLeave={() => setHoveredDistrictKey(null)}
                      onFocus={() => setHoveredDistrictKey(shape.key)}
                      onBlur={() => setHoveredDistrictKey(null)}
                      className="cursor-pointer outline-none"
                    >
                      <path
                        d={shape.path}
                        fill={isHovered ? severity.hoverFill : severity.fill}
                        stroke="#FFFFFF"
                        strokeWidth={isHovered ? 3.5 : 2.5}
                        strokeLinejoin="round"
                        className="transition-colors duration-200"
                      />
                      <text
                        x={shape.labelX}
                        y={shape.labelY}
                        textAnchor="middle"
                        className="fill-white text-[11px] font-bold pointer-events-none"
                        style={{ textShadow: '0 1px 2px rgba(14, 38, 66, 0.35)' }}
                      >
                        {shape.shortName}
                      </text>
                      <text
                        x={shape.labelX}
                        y={shape.labelY + 14}
                        textAnchor="middle"
                        className="fill-white/95 text-[9.5px] font-semibold pointer-events-none tabular-nums"
                        style={{ textShadow: '0 1px 2px rgba(14, 38, 66, 0.35)' }}
                      >
                        {stats.damageIncidents} lap.
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Right-side Legend + Active Kecamatan Summary */}
            <div className="w-full sm:w-44 lg:w-full xl:w-44 shrink-0 flex flex-col sm:flex-col lg:flex-row xl:flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-slate-500">Intensitas</p>
                <ul className="space-y-2 text-xs font-medium text-[#0E2642]">
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#EF4444] shrink-0" />
                    <span>Tinggi</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#0EA5E9] shrink-0" />
                    <span>Sedang</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#34D399] shrink-0" />
                    <span>Rendah</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleOpenDistrictOnMap(activeDistrictInfo.district)}
                className="p-3 rounded-xl bg-[#F5F8FC] hover:bg-slate-100/80 border border-slate-200/70 space-y-1.5 text-left transition-colors"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <p className="text-xs font-bold text-[#0E2642] truncate">
                    {activeDistrictInfo.district.replace('Kecamatan ', '')}
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-700 shrink-0">
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: activeDistrictInfo.severity.dotColor }}
                    />
                    {activeDistrictInfo.severity.level}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 tabular-nums">
                  {activeDistrictInfo.totalLocations} lokasi · {activeDistrictInfo.damageIncidents} kerusakan
                </p>
                <p className="text-[10px] text-[#1D5FD6] font-medium">
                  Filter peta ke wilayah ini
                </p>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
