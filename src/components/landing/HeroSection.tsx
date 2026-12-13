import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  History,
  MapPin,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import type { DashboardTab } from '../../types/civic';
import { scrollToSection } from './landingUtils';

interface HeroIndexItem {
  title: string;
  description: string;
  tab: DashboardTab;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  useFirstDetail?: boolean;
}

const HERO_INDEX_ITEMS: HeroIndexItem[] = [
  {
    title: 'Peta Interaktif',
    description: 'Jelajahi infrastruktur',
    tab: 'map',
    icon: MapPin,
  },
  {
    title: 'Riwayat Kerusakan',
    description: 'Lihat dokumentasi',
    tab: 'detail',
    icon: History,
    useFirstDetail: true,
  },
  {
    title: 'Analisis Data',
    description: 'Pahami pola masalah',
    tab: 'analytics',
    icon: BarChart3,
  },
  {
    title: 'Monitoring Status',
    description: 'Pantau penyelesaian',
    tab: 'reports',
    icon: ShieldCheck,
  },
];

export const HeroSection: React.FC = () => {
  const { items, navigateToApp, openInfraDetail } = useCivic();
  const prefersReducedMotion = useReducedMotion();

  const fadeUp = (delay = 0) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <section
      id="beranda"
      className="relative overflow-hidden bg-gradient-to-b from-[#F8FAFC] via-[#F4F7FB] to-[#EEF3FA] pt-20 pb-8 sm:pt-24 sm:pb-10 lg:min-h-[100dvh] lg:flex lg:flex-col lg:justify-between lg:pt-24 lg:pb-8"
    >
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 lg:flex-1 lg:flex lg:flex-col lg:justify-between">
        <div className="grid grid-cols-1 items-center gap-8 lg:my-auto lg:grid-cols-12 lg:gap-10">
          {/* Left column */}
          <div className="lg:col-span-6 lg:pt-2">
            <motion.h1
              {...fadeUp(0)}
              className="text-[44px] font-extrabold tracking-tight leading-[1.04] sm:text-[58px]"
            >
              <span className="text-[#0F2342]">Civic</span>
              <span className="text-[#1E63D0]">Trace</span>
            </motion.h1>

            <motion.p
              {...fadeUp(0.07)}
              className="mt-1.5 text-[32px] font-bold tracking-tight text-[#0F2342] leading-[1.12] sm:text-[42px]"
            >
              Public Infrastructure
              <br />
              Intelligence
            </motion.p>

            <motion.p
              {...fadeUp(0.14)}
              className="mt-5 max-w-[430px] text-[15px] leading-relaxed text-[#475569] sm:text-base"
            >
              Pantau kondisi infrastruktur publik, telusuri riwayat kerusakan, dan pahami
              masalah <strong className="font-semibold text-[#0F2342]">berulang</strong> di
              setiap lokasi.
            </motion.p>

            <motion.div
              {...fadeUp(0.2)}
              className="mt-7 flex flex-wrap items-center gap-3.5"
            >
              <button
                type="button"
                onClick={() => navigateToApp('map')}
                className="inline-flex items-center gap-2 rounded-full bg-[#0F2342] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#0F2342]/15 transition-colors hover:bg-[#091830]"
              >
                Explore Infrastruktur
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('fitur')}
                className="inline-flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-white px-5 py-3 text-sm font-semibold text-[#0F2342] shadow-xs transition-colors hover:bg-slate-50"
              >
                <span
                  className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0F2342] text-white"
                  aria-hidden="true"
                >
                  <Play className="h-2.5 w-2.5 fill-current translate-x-[0.5px]" />
                </span>
                Pelajari Lebih Lanjut
              </button>
            </motion.div>
          </div>

          {/* Right column: Clean architectural framed photo of Gerbang Kota Banjar */}
          <motion.div {...fadeUp(0.16)} className="lg:col-span-6">
            <figure className="rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-[0_18px_46px_rgba(15,35,66,0.09)]">
              <div className="overflow-hidden rounded-xl bg-slate-100">
                <img
                  src="/images/hero-skyline.jpg"
                  alt="Gerbang Selamat Datang di Kota Banjar"
                  className="aspect-[16/10] w-full object-cover object-center"
                />
              </div>
              <figcaption className="flex items-center justify-between gap-2 px-1.5 pt-2.5 pb-0.5 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0F2342]">
                  <MapPin className="h-3.5 w-3.5 text-[#1D5FD6] shrink-0" strokeWidth={1.85} aria-hidden="true" />
                  <span>Gerbang Selamat Datang Kota Banjar</span>
                </span>
                <span className="shrink-0 text-slate-400">Jawa Barat · 4 Kecamatan</span>
              </figcaption>
            </figure>
          </motion.div>
        </div>

        {/* Hero Bottom 4-Item White Bar */}
        <motion.div
          {...fadeUp(0.26)}
          className="relative z-10 mt-8 rounded-2xl border border-slate-100/90 bg-white px-4 py-3 shadow-[0_12px_36px_rgba(15,35,66,0.08)] sm:px-6 sm:py-3.5 lg:mt-8"
        >
          <div className="grid grid-cols-1 gap-2 divide-y divide-slate-100 sm:grid-cols-2 sm:gap-4 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {HERO_INDEX_ITEMS.map((entry, index) => {
              const Icon = entry.icon;
              return (
                <button
                  key={entry.title}
                  type="button"
                  onClick={() => {
                    if (entry.useFirstDetail && items[0]) {
                      openInfraDetail(items[0].id);
                    } else {
                      navigateToApp(entry.tab);
                    }
                  }}
                  className={`group flex items-center gap-3.5 py-2 text-left transition-colors ${
                    index > 0 ? 'lg:pl-5' : ''
                  }`}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D5FD6] transition-colors group-hover:bg-[#2563EB] group-hover:text-white">
                    <Icon className="h-4 w-4" strokeWidth={1.85} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-[#112240] transition-colors group-hover:text-[#2563EB]">
                      {entry.title}
                    </span>
                    <span className="block text-xs text-[#64748B]">{entry.description}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
