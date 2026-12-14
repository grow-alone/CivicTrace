import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { CivicLogo } from '../CivicLogo';

export const LoginBrandingPanel = ({ onBackToHome }) => {
  return (
    <aside
      aria-label="Informasi CivicTrace"
      className="font-inter relative flex min-w-0 flex-col justify-between overflow-hidden bg-[#101828] text-white"
    >
      {/* Background Cityscape Photo */}
      <img
        src="/images/login-cityscape.jpg"
        alt="Jalan arteri kota dan gedung perkotaan pada senja hari"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-85"
      />

      {/* Midnight Navy & Deep Navy Gradient Overlay for Readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#101828]/85 via-[#101828]/60 to-[#1D2939]/35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-[#101828] via-[#101828]/85 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-[#3B82F6]/20 blur-3xl"
      />

      {/* Content Container */}
      <div className="relative z-10 flex h-full flex-col justify-between gap-5 px-5 py-5 sm:px-8 sm:py-7 md:gap-6 lg:px-10 lg:py-10 xl:px-12 xl:py-12">
        {/* Top Row: Logo + Return Link */}
        <div className="flex items-center justify-between gap-4">
          <CivicLogo variant="dark" size="md" />

          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm transition-colors hover:border-white/25 hover:bg-white/15 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            <span>Beranda</span>
          </button>
        </div>

      </div>
    </aside>
  );
};
