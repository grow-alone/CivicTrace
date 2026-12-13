import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  History,
  MapPin,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { BanjarTileMap } from '../BanjarTileMap';
import { useCivic } from '../../context/CivicContext';
import type { DashboardTab, InfrastructureItem } from '../../types/civic';
import { CONDITION_STYLES, scrollToSection } from './landingUtils';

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

  const defaultHeroItem = useMemo(
    () => items.find((item) => item.id === 'infra-jembatan-banjar') ?? items[0],
    [items]
  );

  const [activePinId, setActivePinId] = useState<string>(
    defaultHeroItem?.id ?? 'infra-jembatan-banjar'
  );

  const activeItem = useMemo(
    () => items.find((item) => item.id === activePinId) ?? defaultHeroItem,
    [items, activePinId, defaultHeroItem]
  );

  const handleSelectItem = (item: InfrastructureItem) => {
    setActivePinId(item.id);
  };

  const activeStyle = activeItem
    ? CONDITION_STYLES[activeItem.condition]
    : CONDITION_STYLES['Rusak Ringan'];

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
      {/* Hidden SVG clipPath definition for smooth organic sweeping skyline mask */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="hero-skyline-curve" clipPathUnits="objectBoundingBox">
            <path d="M 0.22 0 L 1 0 L 1 1 L 0.16 1 C 0.03 0.88, -0.02 0.62, 0.04 0.36 C 0.08 0.2, 0.14 0.09, 0.22 0 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Organic curved real skyline photo extending full height behind right half of hero & navbar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 hidden h-full w-[53%] lg:block"
        style={{ clipPath: 'url(#hero-skyline-curve)' }}
      >
        <img
          src="/images/hero-skyline.jpg"
          alt=""
          className="h-full w-full object-cover object-[center_78%]"
        />
        {/* Soft left & bottom feather gradients so skyline blends smoothly into hero surface */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(242,247,253,0.92) 0%, rgba(242,247,253,0.32) 28%, rgba(242,247,253,0.04) 60%, rgba(19,41,75,0.06) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-36"
          style={{
            background:
              'linear-gradient(180deg, rgba(233,242,252,0) 0%, rgba(233,242,252,0.88) 80%, #E9F2FC 100%)',
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 lg:flex-1 lg:flex lg:flex-col lg:justify-between">
        <div className="grid grid-cols-1 items-center gap-10 lg:my-auto lg:grid-cols-12 lg:gap-8">
          {/* Left column */}
          <div className="lg:col-span-6 lg:pt-2">
            <motion.h1
              {...fadeUp(0)}
              className="text-[44px] font-extrabold tracking-tight leading-[1.05] sm:text-[56px]"
            >
              <span className="text-[#112240]">Civic</span>
              <span className="text-[#2563EB]">Trace</span>
            </motion.h1>

            <motion.p
              {...fadeUp(0.07)}
              className="mt-1.5 text-[34px] font-bold tracking-tight text-[#112240] leading-[1.12] sm:text-[42px]"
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
              masalah <strong className="font-semibold text-[#112240]">berulang</strong> di
              setiap lokasi.
            </motion.p>

            <motion.div
              {...fadeUp(0.2)}
              className="mt-7 flex flex-wrap items-center gap-3.5"
            >
              <button
                type="button"
                onClick={() => navigateToApp('map')}
                className="inline-flex items-center gap-2 rounded-full bg-[#13294B] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#13294B]/15 transition-colors hover:bg-[#0D1E38]"
              >
                Explore Infrastruktur
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('fitur')}
                className="inline-flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-white px-5 py-3 text-sm font-semibold text-[#13294B] shadow-xs transition-colors hover:bg-slate-50"
              >
                <span
                  className="flex h-5 w-5 items-center justify-center rounded-full bg-[#13294B] text-white"
                  aria-hidden="true"
                >
                  <Play className="h-2.5 w-2.5 fill-current translate-x-[0.5px]" />
                </span>
                Pelajari Lebih Lanjut
              </button>
            </motion.div>
          </div>

          {/* Right column: Floating 3D Map Tablet compactly centered inside the Banjar Patroman scene */}
          <motion.div {...fadeUp(0.18)} className="lg:col-span-6 lg:mt-14 lg:flex lg:justify-end">
            <div className="w-full lg:max-w-[500px]">
            {/* Mobile & tablet Banjar Patroman framing banner above map card */}
            <div className="relative mb-[-44px] h-44 overflow-hidden rounded-2xl sm:mb-[-56px] sm:h-56 lg:hidden">
              <img
                src="/images/hero-skyline.jpg"
                alt="Jembatan Sungai Citanduy dan Teras Citanduy Banjar Patroman"
                className="h-full w-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-24"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(233,242,252,0) 0%, rgba(233,242,252,0.85) 75%, #E9F2FC 100%)',
                }}
              />
            </div>

            <div
              className={`relative z-10 rounded-[20px] bg-white p-1.5 shadow-[0_24px_60px_rgba(15,35,66,0.2)] ring-1 ring-white/80 ${
                prefersReducedMotion
                  ? ''
                  : 'lg:[transform:perspective(1200px)_rotateX(3deg)_rotateY(-4deg)_rotateZ(-1deg)] transition-transform duration-500 lg:hover:[transform:perspective(1200px)_rotateX(1deg)_rotateY(-1deg)_rotateZ(0deg)]'
              }`}
            >
              <div className="relative z-0 isolate overflow-hidden rounded-[15px]">
                <BanjarTileMap
                  items={items}
                  selectedId={activeItem?.id}
                  onSelect={handleSelectItem}
                  zoom={13}
                  interactive
                  className="h-[250px] sm:h-[280px] lg:h-[225px] w-full rounded-[15px]"
                />

                {/* Compact floating popup docked cleanly at bottom-right so center pins stay clear */}
                {activeItem && (
                  <button
                    type="button"
                    onClick={() => openInfraDetail(activeItem.id)}
                    aria-label={`Buka detail ${activeItem.name}`}
                    className="group absolute right-3 bottom-3 left-3 z-[500] flex items-center gap-2.5 rounded-xl border border-slate-100 bg-white/98 p-2 text-left shadow-[0_12px_32px_rgba(15,35,66,0.16)] transition-transform hover:scale-[1.02] sm:left-auto sm:max-w-[218px]"
                  >
                    {activeItem.thumbnailUrl ? (
                      <img
                        src={activeItem.thumbnailUrl}
                        alt={`Foto ${activeItem.name}`}
                        className="h-12 w-16 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[10px] font-medium text-slate-500">
                        Tanpa foto
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#112240] group-hover:text-[#2563EB] transition-colors">
                        {activeItem.name}
                      </p>
                      <span className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#475569]">
                        <span
                          className={`h-2 w-2 rounded-full ${activeStyle.dot}`}
                          aria-hidden="true"
                        />
                        {activeItem.condition}
                      </span>
                    </div>
                  </button>
                )}
              </div>
            </div>
            </div>
          </motion.div>
        </div>

        {/* Hero Bottom 4-Item White Bar */}
        <motion.div
          {...fadeUp(0.28)}
          className="mt-8 rounded-2xl border border-slate-100/90 bg-white px-4 py-3 shadow-[0_10px_35px_rgba(15,35,66,0.06)] sm:px-6 sm:py-3.5 lg:mt-8"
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
