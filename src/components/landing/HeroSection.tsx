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
      className="relative overflow-hidden bg-gradient-to-br from-[#F8FBFF] via-[#F2F7FD] to-[#E9F2FC] pt-20 pb-8 sm:pt-24 sm:pb-10 lg:min-h-[100dvh] lg:flex lg:flex-col lg:justify-between lg:pt-24 lg:pb-8"
    >
      {/* Deep, lush parabolic '<' curve mask + subtle architectural echo layer */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="hero-skyline-curve" clipPathUnits="objectBoundingBox">
            <path d="M 0.56 0 L 1 0 L 1 1 L 0.56 1 C 0.28 0.90, 0.02 0.72, 0.02 0.50 C 0.02 0.28, 0.28 0.10, 0.56 0 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Subtle architectural sky-blue echo curve behind the main photo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 hidden h-full w-[51.5%] bg-[#DCEAFE]/70 lg:block"
        style={{ clipPath: 'url(#hero-skyline-curve)' }}
      />

      {/* Right-side Ultra-HD Kota Banjar Welcome Arch inside deep smooth curve */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 hidden h-full w-[50%] lg:block"
        style={{ clipPath: 'url(#hero-skyline-curve)' }}
      >
        <img
          src="/images/hero-skyline.jpg"
          alt=""
          className="h-full w-full object-cover object-[54%_38%]"
        />
        {/* Gentle edge blend keeping the HD arch crisp and vivid */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(242,247,253,0.45) 0%, rgba(242,247,253,0.08) 18%, rgba(242,247,253,0) 42%, rgba(15,35,66,0.04) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-28"
          style={{
            background:
              'linear-gradient(180deg, rgba(233,242,252,0) 0%, rgba(233,242,252,0.72) 78%, #E9F2FC 100%)',
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 lg:flex-1 lg:flex lg:flex-col lg:justify-between">
        <div className="grid grid-cols-1 items-center gap-8 lg:my-auto lg:grid-cols-12 lg:gap-8">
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

          {/* Mobile & tablet photo fallback */}
          <motion.div {...fadeUp(0.16)} className="lg:hidden">
            <div className="overflow-hidden rounded-2xl border border-white/80 bg-white shadow-[0_14px_36px_rgba(15,35,66,0.12)]">
              <img
                src="/images/hero-skyline.jpg"
                alt="Gerbang Selamat Datang di Kota Banjar"
                className="aspect-[16/10] w-full object-cover object-center"
              />
            </div>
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
