import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  FilePlus2,
  FileText,
  ImageOff,
  MapPin,
  TrendingUp,
} from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useCivic } from '../../context/CivicContext';
import { StatusIndicator } from '../StatusIndicator';
import { getDamageIncidentCount, isActiveRecurringLocation } from '../../data/seedData';
import {
  Badge,
  Card,
  EmptyState,
  IconTile,
  PageHeader,
  ProgressBar,
  SectionHeading,
} from '../ui';

const CONDITION_COLORS = {
  Baik: '#16a34a',
  'Rusak Ringan': '#d97706',
  'Rusak Berat': '#dc2626',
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

function formatDateId(iso) {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const [year, month, day] = parts;
  return `${Number(day)} ${MONTH_SHORT_ID[Number(month) - 1] ?? month} ${year}`;
}

function getDistrictSeverity(damageIncidents, recurringLocations) {
  if (damageIncidents >= 3 || recurringLocations >= 2) {
    return { level: 'Tinggi', fill: '#f87171', hoverFill: '#ef4444', dotColor: '#dc2626' };
  }
  if (damageIncidents >= 2 || recurringLocations >= 1) {
    return { level: 'Sedang', fill: '#60a5fa', hoverFill: '#3b82f6', dotColor: '#2563eb' };
  }
  return { level: 'Rendah', fill: '#6ee7b7', hoverFill: '#34d399', dotColor: '#16a34a' };
}

const BANJAR_DISTRICTS = [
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

export const OverviewView = () => {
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
  const [hoveredDistrictKey, setHoveredDistrictKey] = useState(null);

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
        })),
      )
      .sort((a, b) => b.incident.date.localeCompare(a.incident.date))
      .slice(0, 5);
  }, [items]);

  const activeRecurringItems = useMemo(() => {
    return items
      .filter(isActiveRecurringLocation)
      .sort((a, b) => getDamageIncidentCount(b) - getDamageIncidentCount(a));
  }, [items]);

  const districtStatsMap = useMemo(() => {
    const map = new Map();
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
    const targetKey = hoveredDistrictKey ?? districtHotspots[0]?.district ?? 'Kecamatan Banjar';
    const stats = districtStatsMap.get(targetKey) ?? {
      totalLocations: 0,
      recurringLocations: 0,
      damageIncidents: 0,
    };
    const severity = getDistrictSeverity(stats.damageIncidents, stats.recurringLocations);
    return { district: targetKey, ...stats, severity };
  }, [hoveredDistrictKey, districtHotspots, districtStatsMap]);

  const isPublicMode = appMode === 'public';

  const handleOpenDistrictOnMap = (districtKey) => {
    setSelectedDistrictFilter(districtKey);
    navigateToApp('map');
  };

  const handleOpenFullMap = () => {
    setSelectedDistrictFilter('Semua');
    navigateToApp('map');
  };

  const metrics = [
    {
      label: 'Total infrastruktur',
      value: totalInfrastructures,
      note: `${districtHotspots.length} kecamatan terpantau`,
      icon: MapPin,
      tone: 'blue',
      onClick: handleOpenFullMap,
    },
    {
      label: 'Catatan insiden',
      value: totalIncidents,
      note: 'Tercatat di riwayat lokasi',
      icon: FileText,
      tone: 'slate',
      onClick: () => navigateToApp(isPublicMode ? 'analytics' : 'reports'),
    },
    {
      label: 'Masalah berulang',
      value: activeRecurringItems.length,
      note:
        activeRecurringItems.length > 0 ? 'Perlu penanganan aktif' : 'Semua telah ditangani',
      icon: AlertTriangle,
      tone: activeRecurringItems.length > 0 ? 'amber' : 'green',
      onClick: () => navigateToApp('analytics'),
    },
    {
      label: 'Insiden terselesaikan',
      value: resolvedCount,
      note: `${resolutionRate}% dari total insiden`,
      icon: CheckCircle2,
      tone: 'green',
      progress: resolutionRate,
      onClick: () => navigateToApp(isPublicMode ? 'analytics' : 'reports'),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Ringkasan"
        title={isPublicMode ? 'Pantau infrastruktur Kota Banjar' : 'Dashboard pengelola'}
        description={
          isPublicMode
            ? 'Lihat kondisi jalan, jembatan, dan drainase di sekitar Anda, atau kirim laporan baru.'
            : 'Ringkasan kondisi infrastruktur dan status penanganan lapangan.'
        }
        actions={
          isPublicMode ? (
            <>
              <button
                type="button"
                onClick={() => navigateToApp('documentation')}
                className="ct-btn ct-btn-primary ct-btn-sm"
              >
                <FilePlus2 className="h-4 w-4" />
                Lapor kerusakan
              </button>
              <button
                type="button"
                onClick={handleOpenFullMap}
                className="ct-btn ct-btn-secondary ct-btn-sm"
              >
                <MapPin className="h-4 w-4 text-blue-600" />
                Buka peta
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => navigateToApp('reports')}
              className="ct-btn ct-btn-primary ct-btn-sm"
            >
              <FileText className="h-4 w-4" />
              Buka laporan
            </button>
          )
        }
      />

      <section
        aria-label="Ringkasan metrik utama"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <button
              key={metric.label}
              type="button"
              onClick={metric.onClick}
              className="ct-card group flex flex-col p-5 text-left transition-all hover:border-slate-300 hover:shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {metric.label}
                </span>
                <IconTile icon={Icon} tone={metric.tone} className="h-8 w-8 rounded-lg" />
              </div>
              <p className="mt-3 text-[32px] font-bold leading-none tracking-tight text-[#0d1b2e] tabular-nums">
                {metric.value}
              </p>
              {typeof metric.progress === 'number' ? (
                <div className="mt-3">
                  <ProgressBar value={metric.progress} tone="green" />
                  <p className="mt-2 text-xs text-slate-500">{metric.note}</p>
                </div>
              ) : (
                <p className="mt-3 text-xs text-slate-500">{metric.note}</p>
              )}
            </button>
          );
        })}
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card pad className="flex flex-col lg:col-span-7">
          <SectionHeading
            title="Kondisi infrastruktur"
            description="Distribusi status fisik lokasi saat ini (Data Demo)"
            action={
              <Badge tone="blue">
                <BarChart3 className="h-3 w-3" />
                {totalInfrastructures} lokasi
              </Badge>
            }
          />

          <div className="mt-5 flex flex-1 flex-col items-center gap-6 sm:flex-row">
            <div className="relative h-[190px] w-[190px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={conditionBreakdown}
                    dataKey="count"
                    nameKey="condition"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={88}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {conditionBreakdown.map((entry) => (
                      <Cell key={entry.condition} fill={CONDITION_COLORS[entry.condition]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [`${value} lokasi`, name]}
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #e5e9f0',
                      boxShadow: '0 12px 30px rgba(13, 27, 46, 0.08)',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[28px] font-bold leading-none text-[#0d1b2e] tabular-nums">
                  {goodConditionPercentage}%
                </span>
                <span className="mt-1 text-[11px] font-medium text-slate-500">Kondisi baik</span>
              </div>
            </div>

            <div className="w-full flex-1 space-y-2.5">
              {conditionBreakdown.map((entry) => (
                <div
                  key={entry.condition}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-3"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: CONDITION_COLORS[entry.condition] }}
                    />
                    <span className="truncate text-sm font-medium text-[#0d1b2e]">
                      {entry.condition}
                    </span>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <span className="text-sm font-bold text-[#0d1b2e]">{entry.count}</span>
                    <span className="ml-1.5 text-xs text-slate-500">({entry.percentage}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card pad className="flex flex-col lg:col-span-5">
          <SectionHeading
            title="Aktivitas terbaru"
            description="Dokumentasi insiden terakhir di seluruh lokasi"
            action={
              <button
                type="button"
                onClick={() => navigateToApp(isPublicMode ? 'analytics' : 'reports')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 transition-colors hover:text-blue-800"
              >
                Lihat semua
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            }
          />

          {latestActivities.length > 0 ? (
            <ul className="mt-4 flex-1 divide-y divide-slate-100">
              {latestActivities.map(({ infraId, infraName, thumbnailUrl, incident }) => (
                <li key={incident.id}>
                  <button
                    type="button"
                    onClick={() => openInfraDetail(infraId)}
                    className="flex w-full items-center gap-3 py-3 text-left transition-colors hover:bg-slate-50/80"
                  >
                    {thumbnailUrl ? (
                      <img
                        src={thumbnailUrl}
                        alt={infraName}
                        className="h-11 w-11 shrink-0 rounded-xl border border-slate-200 object-cover"
                      />
                    ) : (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-400">
                        <ImageOff className="h-4 w-4" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-[#0d1b2e]">{infraName}</p>
                        <StatusIndicator status={incident.resolutionStatus} className="shrink-0" />
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-600">{incident.title}</p>
                      <p className="mt-0.5 text-[11px] text-slate-400 tabular-nums">
                        {formatDateId(incident.date)} · {incident.type}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={TrendingUp}
              title="Belum ada aktivitas"
              description="Dokumentasi insiden yang tercatat akan tampil di sini."
              className="mt-4 flex-1 border-0 bg-transparent py-8"
            />
          )}
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card pad className="flex flex-col lg:col-span-7">
          <SectionHeading
            title="Masalah berulang"
            description="Lokasi berulang yang masih perlu penanganan aktif"
            action={
              <Badge tone={activeRecurringItems.length > 0 ? 'red' : 'green'}>
                {activeRecurringItems.length} lokasi
              </Badge>
            }
          />

          {activeRecurringItems.length > 0 ? (
            <div className="mt-4 flex-1 space-y-2">
              {activeRecurringItems.map((item, index) => {
                const damageCount = getDamageIncidentCount(item);
                return (
                  <div
                    key={item.id}
                    className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-3 transition-colors hover:border-slate-300 hover:bg-slate-50/60"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-50 font-mono text-xs font-bold text-red-600 tabular-nums">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-semibold text-[#0d1b2e]">{item.name}</p>
                        <StatusIndicator status={item.condition} subtle />
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {item.district} ·{' '}
                        <span className="font-semibold text-red-600 tabular-nums">
                          {damageCount} laporan kerusakan
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openInfraDetail(item.id)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-600 transition-colors hover:bg-blue-50"
                    >
                      Detail
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={CheckCircle2}
              title="Semua lokasi berulang telah ditangani"
              description="Tidak ada titik kerusakan berulang yang menunggu penanganan saat ini."
              className="mt-4 flex-1 border-0 bg-transparent py-8"
            />
          )}
        </Card>

        <Card pad className="flex flex-col lg:col-span-5">
          <SectionHeading
            title="Distribusi geografis"
            description="Intensitas kerusakan per kecamatan"
            action={
              <button
                type="button"
                onClick={handleOpenFullMap}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 transition-colors hover:text-blue-800"
              >
                Buka peta
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            }
          />

          <div className="mt-3 flex flex-1 flex-col items-center gap-4 sm:flex-row">
            <div className="flex w-full items-center justify-center rounded-xl border border-slate-100 bg-slate-50/60 p-3 sm:flex-1">
              <svg
                viewBox="0 0 320 215"
                role="img"
                aria-label="Peta distribusi intensitas kerusakan 4 kecamatan Kota Banjar"
                className="h-auto w-full max-w-[280px] select-none"
              >
                {BANJAR_DISTRICTS.map((shape) => {
                  const stats = districtStatsMap.get(shape.key) ?? {
                    totalLocations: 0,
                    recurringLocations: 0,
                    damageIncidents: 0,
                  };
                  const severity = getDistrictSeverity(stats.damageIncidents, stats.recurringLocations);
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
                        stroke="#ffffff"
                        strokeWidth={isHovered ? 3.5 : 2.5}
                        strokeLinejoin="round"
                        className="transition-colors duration-200"
                      />
                      <text
                        x={shape.labelX}
                        y={shape.labelY}
                        textAnchor="middle"
                        className="pointer-events-none fill-white text-[11px] font-bold"
                        style={{ textShadow: '0 1px 2px rgba(13, 27, 46, 0.35)' }}
                      >
                        {shape.shortName}
                      </text>
                      <text
                        x={shape.labelX}
                        y={shape.labelY + 14}
                        textAnchor="middle"
                        className="pointer-events-none fill-white/95 text-[9.5px] font-semibold tabular-nums"
                        style={{ textShadow: '0 1px 2px rgba(13, 27, 46, 0.35)' }}
                      >
                        {stats.damageIncidents} lap.
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-40 sm:shrink-0">
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Intensitas
                </p>
                <ul className="space-y-1.5 text-xs font-medium text-slate-600">
                  <li className="flex items-center gap-2">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#f87171]" />
                    Tinggi
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#60a5fa]" />
                    Sedang
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#6ee7b7]" />
                    Rendah
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleOpenDistrictOnMap(activeDistrictInfo.district)}
                className="space-y-1 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left transition-colors hover:border-slate-300 hover:bg-slate-100/70"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <p className="truncate text-xs font-bold text-[#0d1b2e]">
                    {activeDistrictInfo.district.replace('Kecamatan ', '')}
                  </p>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-slate-600">
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: activeDistrictInfo.severity.dotColor }}
                    />
                    {activeDistrictInfo.severity.level}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  {activeDistrictInfo.totalLocations} lokasi ·{' '}
                  {activeDistrictInfo.damageIncidents} kerusakan
                </p>
                <p className="text-[10px] font-semibold text-blue-600">Filter peta ke wilayah ini</p>
              </button>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
};

export default OverviewView;
