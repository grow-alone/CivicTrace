import React from 'react';
import { ArrowRight } from 'lucide-react';

export function CitizenHeroBanner({
  title,
  subtitle,
  ctaLabel,
  ctaIcon: CtaIcon,
  onCtaClick,
}) {
  return (
    <section className="relative flex min-h-[168px] w-full items-center overflow-hidden rounded-[20px] border border-[#DCE6F3] bg-[#EFF5FC] shadow-[0_2px_14px_rgba(11,27,49,0.05)] sm:h-[224px] lg:h-[234px]">
      {/* Wide 4K Kota Banjar Welcome Arch photo spanning across the banner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        {/* Mobile 4K photo backdrop */}
        <picture className="block h-full w-full md:hidden">
          <source srcSet="/images/hero-skyline.webp?v=4k" type="image/webp" />
          <img
            src="/images/hero-skyline.jpg?v=4k"
            alt=""
            width={3840}
            height={2160}
            decoding="async"
            fetchPriority="high"
            style={{ imageRendering: 'auto' }}
            className="h-full w-full object-cover object-[50%_26%]"
          />
        </picture>
        <div
          className="absolute inset-0 md:hidden"
          style={{
            background:
              'linear-gradient(108deg, rgba(239,245,252,0.96) 0%, rgba(239,245,252,0.91) 52%, rgba(235,243,253,0.68) 100%)',
          }}
        />

        {/* Desktop wide 4K Kota Banjar arch positioned cleanly across right 70-74% */}
        <div className="absolute inset-y-0 right-0 hidden w-[74%] md:block lg:w-[70%]">
          <picture className="block h-full w-full">
            <source srcSet="/images/hero-skyline.webp?v=4k" type="image/webp" />
            <img
              src="/images/hero-skyline.jpg?v=4k"
              alt=""
              width={3840}
              height={2160}
              decoding="async"
              fetchPriority="high"
              style={{ imageRendering: 'auto' }}
              className="h-full w-full object-cover object-[50%_26%]"
            />
          </picture>
        </div>

        {/* Seamless ice-blue left fade blending smoothly into the wide sky & Gerbang Kota Banjar */}
        <div
          className="absolute inset-0 hidden md:block"
          style={{
            background:
              'linear-gradient(104deg, #EFF5FC 0%, #EFF5FC 31%, rgba(239,245,252,0.94) 41%, rgba(239,245,252,0.42) 52%, rgba(239,245,252,0.04) 64%, rgba(14,47,90,0.06) 100%)',
          }}
        />

        {/* Subtle diagonal light sheen across mid-banner */}
        <div
          className="absolute inset-y-0 left-[42%] hidden w-[20%] -skew-x-[25deg] md:block"
          style={{
            background:
              'linear-gradient(90deg, rgba(255,255,255,0.44) 0%, rgba(255,255,255,0.14) 55%, rgba(255,255,255,0) 100%)',
          }}
        />

        {/* Deep civic-blue diagonal wedge accent at bottom-right corner */}
        <div
          className="absolute bottom-0 right-0 hidden h-24 w-44 md:block"
          style={{
            background:
              'linear-gradient(135deg, transparent 54%, rgba(15,54,112,0.52) 54%)',
          }}
        />
      </div>

      {/* Left Foreground Content — identical locked vertical rhythm across all 3 citizen pages */}
      <div className="relative z-10 flex w-full max-w-[540px] flex-col items-start justify-center px-4 py-4 sm:px-8 sm:py-5">
        <h1 className="text-[20px] font-extrabold leading-[1.18] tracking-[-0.025em] text-[#0B1B31] sm:text-[29px] lg:text-[31px]">
          {title}
        </h1>

        <p className="mt-1.5 line-clamp-2 max-w-[460px] text-[12px] font-medium leading-[1.55] text-[#475569] sm:mt-2 sm:text-[14px]">
          {subtitle}
        </p>

        {ctaLabel && onCtaClick && (
          <button
            type="button"
            onClick={onCtaClick}
            className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#0E2F5A] px-4 py-2 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(14,47,90,0.2)] transition-colors hover:bg-[#092140] sm:mt-5 sm:px-5 sm:py-2.5 sm:text-[13px]"
          >
            {CtaIcon && <CtaIcon className="h-4 w-4 shrink-0" strokeWidth={2} />}
            <span>{ctaLabel}</span>
            <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2} />
          </button>
        )}
      </div>
    </section>
  );
}

export default CitizenHeroBanner;
