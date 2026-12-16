import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { CivicLogo } from '../CivicLogo';

export const LoginBrandingPanel = ({ onBackToHome }) => {
  return (
    <aside
      aria-label="Informasi CivicTrace"
      className="font-inter relative z-10 hidden min-w-0 overflow-hidden lg:flex lg:flex-col lg:justify-between lg:gap-6 lg:p-8 xl:p-10"
    >
      {/* Photo as the panel background, clipped inside the card */}
      <img
        src="/images/Banjar.jpg"
        alt="Gerbang Kota Banjar"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#10243A]/70 via-[#10243A]/25 to-[#10243A]/90"
      />

      {/* Top Row: Logo + Return Link */}
      <div className="relative z-10 flex items-center justify-between gap-4">
        <CivicLogo variant="dark" size="md" />

        <button
          type="button"
          onClick={onBackToHome}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/90 px-3.5 py-2 text-xs font-semibold text-[#10243A] shadow-[0_6px_20px_-8px_rgba(16,36,58,0.35)] backdrop-blur-md transition-colors hover:bg-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
          <span>Beranda</span>
        </button>
      </div>

      {/* Bottom caption - Text Only */}
<div className="relative z-10 max-w-sm">

  <p className="mt-3 text-[22px] font-bold leading-snug tracking-[-0.025em] text-white">
    Infrastruktur kota yang lebih transparan dan terukur.
  </p>

  <p className="mt-2 text-sm leading-relaxed text-white/86">
    Gerbang Selamat Datang Kota Banjar — bersama membangun kota yang lebih baik.
  </p>
</div>

    </aside>
  );
};
