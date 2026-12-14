import React from 'react';
import {
  ArrowRight,
  Check,
  History,
  Images,
  MapPin,
  TrendingUp,
  TriangleAlert,
} from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { Eyebrow } from '../ui';

const MAP_PINS = [
  { top: '27%', left: '24%', color: '#dc2626' },
  { top: '34%', left: '56%', color: '#16a34a' },
  { top: '58%', left: '38%', color: '#d97706' },
  { top: '52%', left: '72%', color: '#087FE5' },
  { top: '72%', left: '58%', color: '#16a34a' },
];

const TIMELINE_ROWS = [
  { year: '2024', label: 'Perbaikan', color: '#16a34a', icon: Check },
  { year: '2023', label: 'Kerusakan', color: '#dc2626', icon: TriangleAlert },
  { year: '2022', label: 'Inspeksi', color: '#087FE5', icon: Check },
];

const CHART_BARS = [
  { label: 'Okt', value: 34 },
  { label: 'Nov', value: 46 },
  { label: 'Des', value: 62 },
  { label: 'Jan', value: 40 },
  { label: 'Feb', value: 74 },
  { label: 'Mar', value: 92 },
];

function MapVisual() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#eef0e3]">
      <svg
        viewBox="0 0 320 200"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-hidden="true"
      >
        <rect width="320" height="200" fill="#eef0e3" />
        <path
          d="M-30 62C40 44 74 92 140 82s96-52 210-20"
          fill="none"
          stroke="#e2e4d2"
          strokeWidth="26"
        />
        <path
          d="M40 220c8-54 62-74 78-120 14-40 74-44 96-96"
          fill="none"
          stroke="#e6e8d7"
          strokeWidth="18"
        />
        <path
          d="M-30 62C40 44 74 92 140 82s96-52 210-20"
          fill="none"
          stroke="#fbfaf3"
          strokeWidth="10"
        />
        <path
          d="M40 220c8-54 62-74 78-120 14-40 74-44 96-96"
          fill="none"
          stroke="#fbfaf3"
          strokeWidth="8"
        />
        <path
          d="M-20 150c60-14 98 6 156-8s120-44 200-30"
          fill="none"
          stroke="#d8a56a"
          strokeWidth="4"
        />
        <circle cx="248" cy="150" r="34" fill="#dbe7cf" opacity="0.8" />
      </svg>

      <span className="absolute left-3 top-3 rounded bg-white/85 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-[#7186A3] backdrop-blur">
        Kota Banjar
      </span>

      {MAP_PINS.map((pin, index) => (
        <span
          key={`${pin.top}-${pin.left}`}
          className="absolute -translate-x-1/2 -translate-y-full drop-shadow-sm"
          style={{ top: pin.top, left: pin.left, zIndex: index + 1 }}
        >
          <MapPin
            className="h-6 w-6"
            style={{ color: pin.color }}
            fill="currentColor"
            stroke="#ffffff"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </span>
      ))}
    </div>
  );
}

function TimelineVisual() {
  return (
    <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-[#F4F9FF] to-[#FBFDFF] px-5">
      <div className="w-full max-w-[220px] space-y-2">
        {TIMELINE_ROWS.map((row) => {
          const Icon = row.icon;
          return (
            <div
              key={row.label}
              className="flex items-center gap-3 rounded-lg border border-[#EAF2FC] bg-white px-3 py-2 shadow-xs"
            >
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                style={{ backgroundColor: `${row.color}14`, color: row.color }}
              >
                <Icon className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
              </span>
              <span className="text-[11px] font-semibold text-slate-400 tabular-nums">
                {row.year}
              </span>
              <span className="truncate text-[11px] font-semibold text-[#0B2E50]">
                {row.label}
              </span>
              <span
                className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: row.color }}
                aria-hidden="true"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CompareVisual() {
  return (
    <div className="grid h-full w-full grid-cols-2">
      <figure className="relative h-full overflow-hidden bg-slate-200">
        <img
          src="/images/project-before.jpg"
          alt="Kondisi jalan rusak sebelum diperbaiki"
          className="h-full w-full object-cover"
          loading="lazy"
          decoding="async"
          draggable={false}
        />
        <figcaption className="absolute left-2 top-2 rounded bg-[#0B2E50]/85 px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-white backdrop-blur">
          SEBELUM
        </figcaption>
      </figure>

      <figure className="relative h-full overflow-hidden border-l border-white/80 bg-slate-200">
        <img
          src="/images/project-after.jpg"
          alt="Kondisi jalan yang sama setelah diperbaiki"
          className="h-full w-full object-cover"
          loading="lazy"
          decoding="async"
          draggable={false}
        />
        <figcaption className="absolute left-2 top-2 rounded bg-[#087FE5]/90 px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-white backdrop-blur">
          SESUDAH
        </figcaption>
      </figure>
    </div>
  );
}

function AnalyticsVisual() {
  const chart = { left: 14, right: 250, top: 14, base: 96, barWidth: 24, gap: 11 };
  const slot = chart.barWidth + chart.gap;
  const startX = chart.left + (chart.right - chart.left - (CHART_BARS.length * chart.barWidth + (CHART_BARS.length - 1) * chart.gap)) / 2;
  const scale = (value) => (value / 100) * (chart.base - chart.top);
  const linePoints = CHART_BARS.map((bar, index) => {
    const x = startX + index * slot + chart.barWidth / 2;
    const y = chart.base - scale(bar.value) - 6;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-[#F4F9FF] to-[#FBFDFF] px-4">
      <svg viewBox="0 0 264 124" className="h-full w-full" role="img" aria-label="Grafik tren masalah berulang">
        <defs>
          <linearGradient id="featureLineFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#087FE5" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#087FE5" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[30, 52, 74, 96].map((y) => (
          <line
            key={y}
            x1={chart.left}
            x2={chart.right}
            y1={y}
            y2={y}
            stroke="#E4EEFA"
            strokeWidth="1"
            strokeDasharray="3 4"
          />
        ))}

        {CHART_BARS.map((bar, index) => {
          const x = startX + index * slot;
          const height = scale(bar.value);
          return (
            <rect
              key={bar.label}
              x={x}
              y={chart.base - height}
              width={chart.barWidth}
              height={height}
              rx="3"
              fill={index === CHART_BARS.length - 1 ? '#087FE5' : '#B9DBFB'}
            />
          );
        })}

        <polygon
          points={`${linePoints} ${startX + (CHART_BARS.length - 1) * slot + chart.barWidth / 2},${chart.base} ${startX + chart.barWidth / 2},${chart.base}`}
          fill="url(#featureLineFill)"
        />
        <polyline
          points={linePoints}
          fill="none"
          stroke="#087FE5"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {CHART_BARS.map((bar, index) => {
          const x = startX + index * slot + chart.barWidth / 2;
          const y = chart.base - scale(bar.value) - 6;
          return <circle key={bar.label} cx={x} cy={y} r="2.5" fill="#FFFFFF" stroke="#087FE5" strokeWidth="2" />;
        })}

        {CHART_BARS.map((bar, index) => (
          <text
            key={bar.label}
            x={startX + index * slot + chart.barWidth / 2}
            y="116"
            textAnchor="middle"
            fontSize="8"
            fontWeight="500"
            fill="#8AA0BC"
          >
            {bar.label}
          </text>
        ))}
      </svg>
    </div>
  );
}

const FEATURES = [
  {
    id: 'peta-infrastruktur',
    icon: MapPin,
    title: 'Peta Infrastruktur',
    description: 'Jelajahi lokasi infrastruktur publik melalui peta interaktif.',
    cta: 'Jelajahi Peta',
    Visual: MapVisual,
    target: 'map',
  },
  {
    id: 'riwayat-infrastruktur',
    icon: History,
    title: 'Riwayat Infrastruktur',
    description: 'Lihat riwayat inspeksi, kerusakan, dan perbaikan.',
    cta: 'Lihat Detail',
    Visual: TimelineVisual,
    target: 'detail',
  },
  {
    id: 'perbandingan-bukti',
    icon: Images,
    title: 'Perbandingan Bukti',
    description: 'Bandingkan kondisi infrastruktur melalui dokumentasi visual.',
    cta: 'Bandingkan',
    Visual: CompareVisual,
    target: 'detail',
  },
  {
    id: 'deteksi-masalah-berulang',
    icon: TrendingUp,
    title: 'Deteksi Masalah Berulang',
    description: 'Identifikasi masalah berulang berdasarkan data historis.',
    cta: 'Analisis',
    Visual: AnalyticsVisual,
    target: 'analytics',
  },
];

function FeatureCard({ feature, index, onOpen }) {
  const Icon = feature.icon;
  const Visual = feature.Visual;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[18px] border border-[#DCEAFB] bg-white shadow-[0_4px_20px_rgba(11,46,80,0.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-20px_rgba(8,127,229,0.3)]">
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#EDF4FC] bg-[#F7FAFE]">
        <Visual />
        <span className="absolute right-3 top-3 z-10 rounded-md bg-white/85 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#8AA0BC] backdrop-blur">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF3FE] text-[#087FE5]">
            <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </span>
          <h3 className="min-h-[2.5rem] text-[15px] font-bold leading-snug text-[#0B2E50]">
            {feature.title}
          </h3>
        </div>

        <p className="mt-2.5 text-[13px] leading-relaxed text-[#7186A3]">{feature.description}</p>

        <button
          type="button"
          onClick={() => onOpen(feature.target)}
          className="group/link mt-auto inline-flex items-center gap-1.5 pt-5 text-[13px] font-semibold text-[#087FE5] transition-colors hover:text-[#0B2E50]"
        >
          {feature.cta}
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover/link:translate-x-0.5"
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>
      </div>
    </article>
  );
}

export const FeaturesSection = () => {
  const { items, navigateToApp, openInfraDetail } = useCivic();

  const openFeature = (target) => {
    if (target === 'detail' && items[0]) {
      openInfraDetail(items[0].id);
      return;
    }
    navigateToApp(target);
  };

  return (
    <section id="fitur" className="bg-[#F2F7FE] py-20 lg:py-24">
      <div className="ct-container">
        <div className="mx-auto max-w-3xl text-center">
          <Eyebrow>Peta</Eyebrow>
          <h2 className="mt-5 text-[30px] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#0B2E50] sm:text-[40px]">
            Semua yang Anda Butuhkan untuk Memahami Infrastruktur
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-[#7186A3]">
            CivicTrace menyediakan berbagai fitur canggih untuk memantau, menganalisis, dan
            memahami kondisi infrastruktur publik.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-6">
          {FEATURES.map((feature, index) => (
            <FeatureCard
              key={feature.id}
              feature={feature}
              index={index}
              onOpen={openFeature}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
