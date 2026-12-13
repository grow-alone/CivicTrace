import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Clock, MapPin } from 'lucide-react';
import { BanjarTileMap } from '../BanjarTileMap';
import { BeforeAfterSlider } from '../BeforeAfterSlider';
import { useCivic } from '../../context/CivicContext';

const TIMELINE_PREVIEW = [
  { year: '2024', label: 'Perbaikan', dot: 'bg-[#16A34A]' },
  { year: '2023', label: 'Kerusakan', dot: 'bg-[#EF4444]' },
  { year: '2022', label: 'Inspeksi', dot: 'bg-[#2563EB]' },
] as const;

export const FeaturesSection: React.FC = () => {
  const { items, monthlyTrend, navigateToApp, openInfraDetail } = useCivic();
  const prefersReducedMotion = useReducedMotion();

  const chartSlice = useMemo(() => monthlyTrend.slice(-6), [monthlyTrend]);
  const maxTrendValue = useMemo(
    () => Math.max(1, ...chartSlice.map((entry) => entry.total)),
    [chartSlice]
  );

  const primaryItemId = items[0]?.id ?? 'infra-jembatan-banjar';

  return (
    <section id="fitur" className="relative overflow-hidden bg-white py-20">
      {/* Subtle organic light-blue wave accent on the right edge matching the reference */}
      <svg
        aria-hidden="true"
        viewBox="0 0 320 420"
        fill="none"
        className="pointer-events-none absolute top-10 right-0 hidden h-[360px] w-auto lg:block"
      >
        <path
          d="M320 0C220 35 160 120 140 220C122 310 185 385 320 420V0Z"
          fill="#EFF6FF"
        />
      </svg>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2.5">
            <span className="h-0.5 w-7 rounded-full bg-[#2563EB]" aria-hidden="true" />
            <span className="text-xs font-bold tracking-[0.14em] text-[#2563EB] uppercase">
              FITUR
            </span>
          </div>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#112240] sm:text-[36px] sm:leading-[1.15]">
            Semua yang Anda Butuhkan
            <br />
            untuk Memahami Infrastruktur
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#475569]">
            CivicTrace menyediakan berbagai fitur untuk memantau, menganalisis, dan
            memahami kondisi infrastruktur publik.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Peta Infrastruktur */}
          <article className="flex flex-col rounded-2xl border border-slate-200/75 bg-white p-5 shadow-[0_6px_24px_rgba(15,35,66,0.05)] transition-shadow hover:shadow-[0_14px_34px_rgba(15,35,66,0.09)]">
            <div className="relative overflow-hidden rounded-xl border border-slate-100">
              <BanjarTileMap
                items={items.slice(0, 5)}
                zoom={12}
                interactive={false}
                className="aspect-[16/10] w-full rounded-xl"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2.5 left-2.5 z-[400] flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#1E56A0] shadow-sm ring-1 ring-slate-200/70"
              >
                <MapPin className="h-4 w-4" strokeWidth={2} />
              </span>
            </div>

            <h3 className="mt-4 text-base font-bold text-[#112240]">Peta Infrastruktur</h3>
            <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[#64748B]">
              Jelajahi lokasi infrastruktur publik melalui peta interaktif.
            </p>

            <button
              type="button"
              onClick={() => navigateToApp('map')}
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] transition-colors hover:text-[#1D4ED8]"
            >
              <span>Jelajahi Peta</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            </button>
          </article>

          {/* Card 2: Riwayat Infrastruktur */}
          <article className="flex flex-col rounded-2xl border border-slate-200/75 bg-white p-5 shadow-[0_6px_24px_rgba(15,35,66,0.05)] transition-shadow hover:shadow-[0_14px_34px_rgba(15,35,66,0.09)]">
            <div className="flex aspect-[16/10] w-full items-center justify-center gap-4 rounded-xl border border-slate-100 bg-[#F8FAFC] px-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1E56A0]">
                <Clock className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
              </span>
              <ol className="relative space-y-2.5 border-l border-slate-200 pl-3.5">
                {TIMELINE_PREVIEW.map((entry) => (
                  <li key={entry.year} className="relative flex items-center gap-2 text-xs">
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[19px] h-2 w-2 rounded-full ring-2 ring-[#F8FAFC] ${entry.dot}`}
                    />
                    <span className="font-mono font-bold text-[#112240] tabular-nums">
                      {entry.year}
                    </span>
                    <span className="font-medium text-[#475569]">{entry.label}</span>
                  </li>
                ))}
              </ol>
            </div>

            <h3 className="mt-4 text-base font-bold text-[#112240]">Riwayat Infrastruktur</h3>
            <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[#64748B]">
              Lihat riwayat inspeksi, kerusakan, dan perbaikan.
            </p>

            <button
              type="button"
              onClick={() => openInfraDetail(primaryItemId)}
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] transition-colors hover:text-[#1D4ED8]"
            >
              <span>Lihat Detail</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            </button>
          </article>

          {/* Card 3: Perbandingan Bukti */}
          <article className="flex flex-col rounded-2xl border border-slate-200/75 bg-white p-5 shadow-[0_6px_24px_rgba(15,35,66,0.05)] transition-shadow hover:shadow-[0_14px_34px_rgba(15,35,66,0.09)]">
            <BeforeAfterSlider
              beforeImage="/images/bridge-before.jpg"
              afterImage="/images/bridge-after.jpg"
              beforeLabel="Sebelum"
              afterLabel="Sesudah"
              compact
              className="aspect-[16/10] w-full rounded-xl border border-slate-100"
            />

            <h3 className="mt-4 text-base font-bold text-[#112240]">Perbandingan Bukti</h3>
            <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[#64748B]">
              Bandingkan kondisi infrastruktur melalui dokumentasi visual.
            </p>

            <button
              type="button"
              onClick={() => openInfraDetail(primaryItemId)}
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] transition-colors hover:text-[#1D4ED8]"
            >
              <span>Bandingkan</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            </button>
          </article>

          {/* Card 4: Deteksi Masalah Berulang */}
          <article className="flex flex-col rounded-2xl border border-slate-200/75 bg-white p-5 shadow-[0_6px_24px_rgba(15,35,66,0.05)] transition-shadow hover:shadow-[0_14px_34px_rgba(15,35,66,0.09)]">
            <div
              className="relative flex aspect-[16/10] w-full flex-col justify-end rounded-xl border border-slate-100 bg-[#F8FAFC] px-4 pt-4 pb-3"
              role="img"
              aria-label="Grafik tren masalah berulang infrastruktur"
            >
              {/* Subtle horizontal gridlines */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 top-4 bottom-8 flex flex-col justify-between"
              >
                <span className="w-full border-t border-dashed border-slate-200/90" />
                <span className="w-full border-t border-dashed border-slate-200/90" />
                <span className="w-full border-t border-slate-200" />
              </div>

              <div className="relative z-10 flex flex-1 items-end gap-2">
                {chartSlice.map((entry, idx) => {
                  const ratio = entry.total / maxTrendValue;
                  const barHeightPct = Math.round(Math.max(28, Math.min(96, ratio * 100)));
                  const risingTone =
                    idx >= chartSlice.length - 2
                      ? 'bg-[#2563EB]'
                      : idx >= chartSlice.length - 4
                        ? 'bg-[#60A5FA]'
                        : 'bg-[#93C5FD]';

                  return (
                    <div
                      key={entry.month}
                      className="flex h-full flex-1 flex-col items-center justify-end"
                      title={`${entry.label}: ${entry.total} catatan`}
                    >
                      <motion.div
                        initial={
                          prefersReducedMotion
                            ? { height: `${barHeightPct}%` }
                            : { height: '14%' }
                        }
                        whileInView={{ height: `${barHeightPct}%` }}
                        viewport={{ once: true, amount: 0.4 }}
                        transition={{
                          duration: 0.45,
                          delay: idx * 0.05,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className={`w-full rounded-t-md ${risingTone}`}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="relative z-10 mt-1.5 flex items-center gap-2">
                {chartSlice.map((entry) => (
                  <span
                    key={entry.month}
                    className="flex-1 text-center text-[10px] font-medium text-[#64748B]"
                  >
                    {entry.label.split(' ')[0]}
                  </span>
                ))}
              </div>
            </div>

            <h3 className="mt-4 text-base font-bold text-[#112240]">
              Deteksi Masalah Berulang
            </h3>
            <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[#64748B]">
              Identifikasi masalah berulang berdasarkan data historis.
            </p>

            <button
              type="button"
              onClick={() => navigateToApp('analytics')}
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] transition-colors hover:text-[#1D4ED8]"
            >
              <span>Analisis</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            </button>
          </article>
        </div>
      </div>
    </section>
  );
};
