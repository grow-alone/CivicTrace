import React, { useCallback, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ImageOff } from 'lucide-react';
import type { ResolutionStatus } from '../types/civic';
import { cn } from '../utils/cn';

export interface BeforeAfterSliderProps {
  beforeImage: string;
  afterImage: string;
  beforeLabel?: string;
  afterLabel?: string;
  resolutionStatus?: ResolutionStatus;
  className?: string;
  compact?: boolean;
}

const OVERLAY_STATUS_META: Record<
  ResolutionStatus,
  {
    title: string;
    description: string;
  }
> = {
  Dilaporkan: {
    title: 'Belum Ditangani',
    description: 'Menunggu verifikasi petugas.',
  },
  Diverifikasi: {
    title: 'Diverifikasi',
    description: 'Dijadwalkan untuk perbaikan.',
  },
  'Dalam Penanganan': {
    title: 'Dalam Penanganan',
    description: 'Sedang ditangani di lapangan.',
  },
  Selesai: {
    title: 'Selesai',
    description: 'Foto sesudah belum diunggah.',
  },
};

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  beforeImage,
  afterImage,
  beforeLabel = 'Sebelum',
  afterLabel = 'Sesudah',
  resolutionStatus,
  className,
  compact = false,
}) => {
  const [position, setPosition] = useState<number>(50);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const hasBeforeImage = Boolean(beforeImage && beforeImage.trim().length > 0);
  const hasAfterImage = Boolean(afterImage && afterImage.trim().length > 0);
  const showAfterPhoto = Boolean(
    hasAfterImage && (!resolutionStatus || resolutionStatus === 'Selesai')
  );
  const overlayMeta = OVERLAY_STATUS_META[resolutionStatus ?? 'Selesai'];

  const updatePositionFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const rawPercent = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(0, Math.min(100, rawPercent));
    setPosition(clamped);
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    updatePositionFromClientX(event.clientX);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updatePositionFromClientX(event.clientX);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleRangeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPosition(Number(event.target.value));
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Home') {
      event.preventDefault();
      setPosition(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setPosition(100);
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={cn(
        'relative z-0 isolate w-full overflow-hidden rounded-xl border border-slate-200 bg-[#111827] select-none touch-none group',
        compact ? 'aspect-[16/10]' : 'aspect-[16/9]',
        isDragging ? 'cursor-grabbing' : 'cursor-ew-resize',
        className
      )}
    >
      {/* After layer (base layer, visible on the right side) */}
      {showAfterPhoto ? (
        <img
          src={afterImage}
          alt={afterLabel}
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover pointer-events-none"
        />
      ) : (
        <div className="absolute inset-0 bg-[#111827] pointer-events-none">
          <div className="absolute inset-y-0 left-1/2 right-0 flex flex-col items-center justify-center px-3 sm:px-6 text-center">
            <p className="text-xs sm:text-sm font-semibold text-white tracking-tight">
              {overlayMeta.title}
            </p>
            <p className="mt-1 text-[11px] sm:text-xs text-slate-400 leading-snug max-w-[180px]">
              {overlayMeta.description}
            </p>
          </div>
        </div>
      )}

      {/* Before layer (clipped layer, visible on the left side) */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        {hasBeforeImage ? (
          <img
            src={beforeImage}
            alt={beforeLabel}
            draggable={false}
            className="h-full w-full object-cover pointer-events-none"
          />
        ) : (
          <div className="absolute inset-0 bg-slate-800">
            <div className="absolute inset-y-0 left-0 right-1/2 flex flex-col items-center justify-center px-4 text-center text-slate-300">
              <ImageOff className="h-4 w-4 text-slate-400 mb-1" />
              <span className="text-xs font-medium">Belum ada foto</span>
            </div>
          </div>
        )}
      </div>

      {/* Subtle top gradient for badge readability only when photos are shown */}
      {!compact && hasBeforeImage && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-slate-950/45 to-transparent" />
      )}

      {/* Clean Sebelum / Sesudah labels (only shown on real photos, never duplicated over status text) */}
      {hasBeforeImage && (
        <span
          className={cn(
            'pointer-events-none absolute z-10 inline-flex items-center rounded-md bg-[#0E2642]/80 text-white font-medium tracking-wide backdrop-blur-xs',
            compact
              ? 'bottom-2 left-2 px-1.5 py-0.5 text-[10px] leading-tight'
              : 'top-3 left-3 px-2.5 py-1 text-xs'
          )}
        >
          {beforeLabel}
        </span>
      )}

      {showAfterPhoto && (
        <span
          className={cn(
            'pointer-events-none absolute z-10 inline-flex items-center rounded-md bg-[#0E2642]/80 text-white font-medium tracking-wide backdrop-blur-xs',
            compact
              ? 'bottom-2 right-2 px-1.5 py-0.5 text-[10px] leading-tight'
              : 'top-3 right-3 px-2.5 py-1 text-xs'
          )}
        >
          {afterLabel}
        </span>
      )}

      {/* Vertical crisp white divider line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_8px_rgba(15,23,42,0.45)]"
        style={{ left: `${position}%` }}
      />

      {/* Circular < > handle */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full bg-white text-[#0E2642] shadow-md ring-1 ring-[#0E2642]/15 transition-transform duration-150',
          compact ? 'h-7 w-7' : 'h-9 w-9',
          isDragging ? 'scale-110 ring-2 ring-[#1D5FD6]' : 'group-hover:scale-105'
        )}
        style={{ left: `${position}%` }}
      >
        <ChevronLeft className={cn(compact ? 'h-3 w-3 -mr-0.5' : 'h-4 w-4 -mr-0.5')} />
        <ChevronRight className={cn(compact ? 'h-3 w-3 -ml-0.5' : 'h-4 w-4 -ml-0.5')} />
      </div>

      {/* Keyboard-accessible range slider overlay */}
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(position)}
        onChange={handleRangeChange}
        onKeyDown={handleKeyDown}
        aria-label={`Geser perbandingan foto ${beforeLabel} dan ${afterLabel}`}
        aria-valuetext={`${Math.round(position)} persen ${beforeLabel}`}
        className="absolute inset-0 z-30 h-full w-full opacity-0 cursor-ew-resize focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1D5FD6] appearance-none bg-transparent [&::-webkit-slider-thumb]:appearance-none [&::-moz-range-thumb]:appearance-none"
      />
    </div>
  );
};

export default BeforeAfterSlider;
