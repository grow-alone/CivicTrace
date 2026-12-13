import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  ImageOff,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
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
  enableInspect?: boolean;
  inspectTitle?: string;
}

type InspectMode = 'compare' | 'before' | 'after';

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
  enableInspect = false,
  inspectTitle,
}) => {
  const [position, setPosition] = useState<number>(50);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Fullscreen inspection modal state
  const [isInspectOpen, setIsInspectOpen] = useState<boolean>(false);
  const [inspectMode, setInspectMode] = useState<InspectMode>('compare');
  const [inspectSplit, setInspectSplit] = useState<number>(50);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const panStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const hasBeforeImage = Boolean(beforeImage && beforeImage.trim().length > 0);
  const hasAfterImage = Boolean(afterImage && afterImage.trim().length > 0);
  const showAfterPhoto = Boolean(
    hasAfterImage && (!resolutionStatus || resolutionStatus === 'Selesai')
  );
  const overlayMeta = OVERLAY_STATUS_META[resolutionStatus ?? 'Selesai'];

  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const clampZoom = useCallback((next: number) => {
    const clamped = Math.max(1, Math.min(4, Math.round(next * 100) / 100));
    if (clamped <= 1) {
      setPan({ x: 0, y: 0 });
    }
    return clamped;
  }, []);

  const handleOpenInspect = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setInspectSplit(position);
    setInspectMode(showAfterPhoto ? 'compare' : 'before');
    resetView();
    setIsInspectOpen(true);
  };

  useEffect(() => {
    if (!isInspectOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsInspectOpen(false);
      } else if (e.key === '+' || e.key === '=') {
        setZoom((z) => clampZoom(z + 0.5));
      } else if (e.key === '-') {
        setZoom((z) => clampZoom(z - 0.5));
      } else if (e.key === '0') {
        resetView();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isInspectOpen, clampZoom, resetView]);

  const handleStageWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    event.preventDefault();
    const delta = event.deltaY < 0 ? 0.25 : -0.25;
    setZoom((z) => clampZoom(z + delta));
  };

  const handleStagePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsPanning(true);
    panStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handleStagePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isPanning || !panStartRef.current) return;
    const dx = event.clientX - panStartRef.current.x;
    const dy = event.clientY - panStartRef.current.y;
    setPan({
      x: panStartRef.current.panX + dx,
      y: panStartRef.current.panY + dy,
    });
  };

  const handleStagePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isPanning) return;
    setIsPanning(false);
    panStartRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleStageDoubleClick = () => {
    if (zoom > 1) {
      resetView();
    } else {
      setZoom(2);
    }
  };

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
    <>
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

      {/* Zoom / Inspect trigger button */}
      {enableInspect && hasBeforeImage && (
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={handleOpenInspect}
          aria-label="Perbesar dan inspeksi foto bukti visual"
          className="absolute bottom-3 right-3 z-40 inline-flex items-center gap-1.5 rounded-lg bg-[#0E2642]/88 px-2.5 py-1.5 text-xs font-semibold text-white shadow-md ring-1 ring-white/20 transition-colors hover:bg-[#0E2642] cursor-pointer"
        >
          <ZoomIn className="h-3.5 w-3.5" />
          <span>Perbesar</span>
        </button>
      )}
    </div>

    {isInspectOpen &&
      typeof document !== 'undefined' &&
      createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Inspeksi Bukti Visual"
          className="fixed inset-0 z-[100] flex flex-col bg-[#091322]/96 text-white select-none"
        >
          {/* Top toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0D1B30] px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <p className="text-sm font-bold text-white truncate">
                {inspectTitle ? `Inspeksi Visual · ${inspectTitle}` : 'Inspeksi Bukti Visual'}
              </p>
              <p className="text-[11px] text-slate-400">
                Scroll atau klik + / - untuk zoom, seret foto saat diperbesar, tekan Esc untuk tutup.
              </p>
            </div>

            {/* Mode tabs */}
            <div className="flex items-center gap-1 rounded-lg bg-white/8 p-1">
              {showAfterPhoto && (
                <button
                  type="button"
                  onClick={() => setInspectMode('compare')}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                    inspectMode === 'compare'
                      ? 'bg-[#1D5FD6] text-white'
                      : 'text-slate-300 hover:text-white'
                  )}
                >
                  Bandingkan
                </button>
              )}
              <button
                type="button"
                onClick={() => setInspectMode('before')}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                  inspectMode === 'before'
                    ? 'bg-[#1D5FD6] text-white'
                    : 'text-slate-300 hover:text-white'
                )}
              >
                {beforeLabel}
              </button>
              {showAfterPhoto && (
                <button
                  type="button"
                  onClick={() => setInspectMode('after')}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                    inspectMode === 'after'
                      ? 'bg-[#1D5FD6] text-white'
                      : 'text-slate-300 hover:text-white'
                  )}
                >
                  {afterLabel}
                </button>
              )}
            </div>

            {/* Zoom & Close controls */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setZoom((z) => clampZoom(z - 0.5))}
                disabled={zoom <= 1}
                aria-label="Perkecil"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15 disabled:opacity-35"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="min-w-[52px] text-center text-xs font-mono font-semibold tabular-nums text-slate-200">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => clampZoom(z + 0.5))}
                disabled={zoom >= 4}
                aria-label="Perbesar"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15 disabled:opacity-35"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={resetView}
                disabled={zoom === 1 && pan.x === 0 && pan.y === 0}
                aria-label="Reset zoom"
                title="Reset posisi & zoom"
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/15 disabled:opacity-35"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
              <button
                type="button"
                onClick={() => setIsInspectOpen(false)}
                aria-label="Tutup inspeksi"
                className="ml-1 inline-flex h-8 items-center gap-1.5 rounded-lg bg-white/12 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/22"
              >
                <X className="h-4 w-4" />
                <span>Tutup</span>
              </button>
            </div>
          </div>

          {/* Inspection stage */}
          <div
            ref={stageRef}
            onWheel={handleStageWheel}
            onPointerDown={handleStagePointerDown}
            onPointerMove={handleStagePointerMove}
            onPointerUp={handleStagePointerUp}
            onPointerCancel={handleStagePointerUp}
            onDoubleClick={handleStageDoubleClick}
            className={cn(
              'relative flex-1 overflow-hidden flex items-center justify-center p-4 sm:p-6 touch-none',
              zoom > 1 ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
            )}
          >
            <div
              className="relative w-full max-w-5xl aspect-[16/10] max-h-full overflow-hidden rounded-xl border border-white/15 bg-[#111827] shadow-2xl"
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                transformOrigin: 'center center',
                transition: isPanning ? 'none' : 'transform 140ms ease-out',
              }}
            >
              {inspectMode === 'before' && (
                <img
                  src={beforeImage}
                  alt={beforeLabel}
                  draggable={false}
                  className="h-full w-full object-contain bg-[#0B1220] pointer-events-none"
                />
              )}

              {inspectMode === 'after' && showAfterPhoto && (
                <img
                  src={afterImage}
                  alt={afterLabel}
                  draggable={false}
                  className="h-full w-full object-contain bg-[#0B1220] pointer-events-none"
                />
              )}

              {inspectMode === 'compare' && showAfterPhoto && (
                <>
                  <img
                    src={afterImage}
                    alt={afterLabel}
                    draggable={false}
                    className="absolute inset-0 h-full w-full object-cover pointer-events-none"
                  />
                  <div
                    className="absolute inset-0 overflow-hidden pointer-events-none"
                    style={{ clipPath: `inset(0 ${100 - inspectSplit}% 0 0)` }}
                  >
                    <img
                      src={beforeImage}
                      alt={beforeLabel}
                      draggable={false}
                      className="h-full w-full object-cover pointer-events-none"
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_8px_rgba(0,0,0,0.6)]"
                    style={{ left: `${inspectSplit}%` }}
                  />
                  <span className="pointer-events-none absolute top-3 left-3 z-10 rounded-md bg-[#0E2642]/85 px-2.5 py-1 text-xs font-semibold text-white">
                    {beforeLabel}
                  </span>
                  <span className="pointer-events-none absolute top-3 right-3 z-10 rounded-md bg-[#0E2642]/85 px-2.5 py-1 text-xs font-semibold text-white">
                    {afterLabel}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Bottom compare slider bar when in compare mode */}
          {inspectMode === 'compare' && showAfterPhoto && (
            <div className="border-t border-white/10 bg-[#0D1B30] px-4 py-3 sm:px-6">
              <div className="mx-auto flex max-w-2xl items-center gap-4">
                <span className="text-xs font-semibold text-slate-300 shrink-0">
                  {beforeLabel}
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(inspectSplit)}
                  onChange={(e) => setInspectSplit(Number(e.target.value))}
                  aria-label="Geser batas perbandingan sebelum dan sesudah"
                  className="h-1.5 flex-1 cursor-ew-resize accent-[#3B82F6]"
                />
                <span className="text-xs font-semibold text-slate-300 shrink-0">
                  {afterLabel}
                </span>
              </div>
            </div>
          )}
        </div>,
        document.body
      )}
    </>
  );
};

export default BeforeAfterSlider;
