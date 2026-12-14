import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, ImageOff, RotateCcw, X, ZoomIn, ZoomOut, } from 'lucide-react';
import { cn } from '../utils/cn';
const OVERLAY_STATUS_META = {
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
export const BeforeAfterSlider = ({ beforeImage, afterImage, beforeLabel = 'Sebelum', afterLabel = 'Sesudah', resolutionStatus, className, compact = false, enableInspect = false, inspectTitle, }) => {
    const [position, setPosition] = useState(50);
    const [isDragging, setIsDragging] = useState(false);
    const containerRef = useRef(null);
    // Fullscreen inspection modal state
    const [isInspectOpen, setIsInspectOpen] = useState(false);
    const [inspectMode, setInspectMode] = useState('compare');
    const [inspectSplit, setInspectSplit] = useState(50);
    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [isPanning, setIsPanning] = useState(false);
    const panStartRef = useRef(null);
    const stageRef = useRef(null);
    const hasBeforeImage = Boolean(beforeImage && beforeImage.trim().length > 0);
    const hasAfterImage = Boolean(afterImage && afterImage.trim().length > 0);
    const showAfterPhoto = Boolean(hasAfterImage && (!resolutionStatus || resolutionStatus === 'Selesai'));
    const overlayMeta = OVERLAY_STATUS_META[resolutionStatus ?? 'Selesai'];
    const resetView = useCallback(() => {
        setZoom(1);
        setPan({ x: 0, y: 0 });
    }, []);
    const clampZoom = useCallback((next) => {
        const clamped = Math.max(1, Math.min(4, Math.round(next * 100) / 100));
        if (clamped <= 1) {
            setPan({ x: 0, y: 0 });
        }
        return clamped;
    }, []);
    const handleOpenInspect = (event) => {
        event.stopPropagation();
        setInspectSplit(position);
        setInspectMode(showAfterPhoto ? 'compare' : 'before');
        resetView();
        setIsInspectOpen(true);
    };
    useEffect(() => {
        if (!isInspectOpen)
            return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                setIsInspectOpen(false);
            }
            else if (e.key === '+' || e.key === '=') {
                setZoom((z) => clampZoom(z + 0.5));
            }
            else if (e.key === '-') {
                setZoom((z) => clampZoom(z - 0.5));
            }
            else if (e.key === '0') {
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
    const handleStageWheel = (event) => {
        event.preventDefault();
        const delta = event.deltaY < 0 ? 0.25 : -0.25;
        setZoom((z) => clampZoom(z + delta));
    };
    const handleStagePointerDown = (event) => {
        if (zoom <= 1)
            return;
        event.currentTarget.setPointerCapture(event.pointerId);
        setIsPanning(true);
        panStartRef.current = {
            x: event.clientX,
            y: event.clientY,
            panX: pan.x,
            panY: pan.y,
        };
    };
    const handleStagePointerMove = (event) => {
        if (!isPanning || !panStartRef.current)
            return;
        const dx = event.clientX - panStartRef.current.x;
        const dy = event.clientY - panStartRef.current.y;
        setPan({
            x: panStartRef.current.panX + dx,
            y: panStartRef.current.panY + dy,
        });
    };
    const handleStagePointerUp = (event) => {
        if (!isPanning)
            return;
        setIsPanning(false);
        panStartRef.current = null;
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }
    };
    const handleStageDoubleClick = () => {
        if (zoom > 1) {
            resetView();
        }
        else {
            setZoom(2);
        }
    };
    const updatePositionFromClientX = useCallback((clientX) => {
        const el = containerRef.current;
        if (!el)
            return;
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0)
            return;
        const rawPercent = ((clientX - rect.left) / rect.width) * 100;
        const clamped = Math.max(0, Math.min(100, rawPercent));
        setPosition(clamped);
    }, []);
    const handlePointerDown = (event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        setIsDragging(true);
        updatePositionFromClientX(event.clientX);
    };
    const handlePointerMove = (event) => {
        if (!isDragging)
            return;
        updatePositionFromClientX(event.clientX);
    };
    const handlePointerUp = (event) => {
        if (!isDragging)
            return;
        setIsDragging(false);
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }
    };
    const handleRangeChange = (event) => {
        setPosition(Number(event.target.value));
    };
    const handleKeyDown = (event) => {
        if (event.key === 'Home') {
            event.preventDefault();
            setPosition(0);
        }
        else if (event.key === 'End') {
            event.preventDefault();
            setPosition(100);
        }
    };
    return (<>
    <div ref={containerRef} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerCancel={handlePointerUp} className={cn('relative z-0 isolate w-full select-none overflow-hidden rounded-2xl border border-slate-200/80 bg-[#111827] shadow-sm touch-none group', compact ? 'aspect-[16/10]' : 'aspect-[16/9]', isDragging ? 'cursor-grabbing' : 'cursor-ew-resize', className)}>
      {showAfterPhoto ? (<img src={afterImage} alt={afterLabel} draggable={false} className="pointer-events-none absolute inset-0 h-full w-full object-cover" />) : (<div className="pointer-events-none absolute inset-0 bg-[#111827]">
          <div className="absolute inset-y-0 left-1/2 right-0 flex flex-col items-center justify-center px-3 text-center sm:px-6">
            <p className="text-xs font-semibold tracking-tight text-white sm:text-sm">
              {overlayMeta.title}
            </p>
            <p className="mt-1 max-w-[180px] text-[11px] leading-snug text-slate-400 sm:text-xs">
              {overlayMeta.description}
            </p>
          </div>
        </div>)}

      <div className="pointer-events-none absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
        {hasBeforeImage ? (<img src={beforeImage} alt={beforeLabel} draggable={false} className="pointer-events-none h-full w-full object-cover" />) : (<div className="absolute inset-0 bg-slate-800">
            <div className="absolute inset-y-0 left-0 right-1/2 flex flex-col items-center justify-center px-4 text-center text-slate-300">
              <ImageOff className="mb-1 h-4 w-4 text-slate-400" />
              <span className="text-xs font-medium">Belum ada foto</span>
            </div>
          </div>)}
      </div>

      {hasBeforeImage && (<span className={cn('pointer-events-none absolute z-10 inline-flex items-center rounded-full bg-[#0b1b31]/72 font-semibold tracking-wide text-white/95 shadow-sm backdrop-blur-xs', compact
                ? 'bottom-2 left-2 px-2 py-0.5 text-[10px] leading-tight'
                : 'top-3 left-3 px-3 py-1 text-[11px]')}>
          {beforeLabel}
        </span>)}

      {showAfterPhoto && (<span className={cn('pointer-events-none absolute z-10 inline-flex items-center rounded-full bg-[#0b1b31]/72 font-semibold tracking-wide text-white/95 shadow-sm backdrop-blur-xs', compact
                ? 'bottom-2 right-2 px-2 py-0.5 text-[10px] leading-tight'
                : 'top-3 right-3 px-3 py-1 text-[11px]')}>
          {afterLabel}
        </span>)}

      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 bg-white/95 shadow-[0_0_10px_rgba(15,23,42,0.4)]" style={{ left: `${position}%` }} />

      <div aria-hidden="true" className={cn('pointer-events-none absolute top-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#2563eb] shadow-md ring-2 transition-transform duration-150', compact ? 'h-7 w-7' : 'h-9 w-9', isDragging ? 'scale-110 ring-[#2563eb]' : 'ring-[#2563eb]/25 group-hover:scale-105 group-hover:ring-[#2563eb]/50')} style={{ left: `${position}%` }}>
        <ChevronLeft className={cn(compact ? 'h-3 w-3 -mr-0.5' : 'h-4 w-4 -mr-0.5')} />
        <ChevronRight className={cn(compact ? 'h-3 w-3 -ml-0.5' : 'h-4 w-4 -ml-0.5')} />
      </div>

      {!compact && hasBeforeImage && (<span className="pointer-events-none absolute bottom-3 left-1/2 z-20 -translate-x-1/2 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold tabular-nums text-slate-700 shadow-sm backdrop-blur">
          {Math.round(position)}%
        </span>)}

      <input type="range" min={0} max={100} step={1} value={Math.round(position)} onChange={handleRangeChange} onKeyDown={handleKeyDown} aria-label={`Geser perbandingan foto ${beforeLabel} dan ${afterLabel}`} aria-valuetext={`${Math.round(position)} persen ${beforeLabel}`} className="absolute inset-0 z-30 h-full w-full cursor-ew-resize appearance-none bg-transparent opacity-0 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563eb] [&::-webkit-slider-thumb]:appearance-none [&::-moz-range-thumb]:appearance-none" />

      {enableInspect && hasBeforeImage && (<button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={handleOpenInspect} aria-label="Perbesar dan inspeksi foto bukti visual" className="absolute bottom-3 right-3 z-40 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0b1b31]/85 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20 backdrop-blur transition-colors hover:bg-[#0b1b31]">
          <ZoomIn className="h-3.5 w-3.5" />
          <span>Perbesar</span>
        </button>)}
    </div>

    {isInspectOpen &&
            typeof document !== 'undefined' &&
            createPortal(<div role="dialog" aria-modal="true" aria-label="Inspeksi Bukti Visual" className="fixed inset-0 z-[100] flex select-none flex-col bg-[#091322]/96 text-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0b1b31] px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">
                {inspectTitle ? `Inspeksi Visual · ${inspectTitle}` : 'Inspeksi Bukti Visual'}
              </p>
              <p className="text-[11px] text-slate-400">
                Scroll atau klik + / - untuk zoom, seret foto saat diperbesar, tekan Esc untuk tutup.
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-xl bg-white/8 p-1">
              {showAfterPhoto && (<button type="button" onClick={() => setInspectMode('compare')} className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors', inspectMode === 'compare'
                        ? 'bg-[#2563eb] text-white'
                        : 'text-slate-300 hover:text-white')}>
                  Bandingkan
                </button>)}
              <button type="button" onClick={() => setInspectMode('before')} className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors', inspectMode === 'before'
                    ? 'bg-[#2563eb] text-white'
                    : 'text-slate-300 hover:text-white')}>
                {beforeLabel}
              </button>
              {showAfterPhoto && (<button type="button" onClick={() => setInspectMode('after')} className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors', inspectMode === 'after'
                        ? 'bg-[#2563eb] text-white'
                        : 'text-slate-300 hover:text-white')}>
                  {afterLabel}
                </button>)}
            </div>

            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => setZoom((z) => clampZoom(z - 0.5))} disabled={zoom <= 1} aria-label="Perkecil" className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15 disabled:opacity-35">
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="min-w-[52px] text-center font-mono text-xs font-semibold tabular-nums text-slate-200">
                {Math.round(zoom * 100)}%
              </span>
              <button type="button" onClick={() => setZoom((z) => clampZoom(z + 0.5))} disabled={zoom >= 4} aria-label="Perbesar" className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15 disabled:opacity-35">
                <ZoomIn className="h-4 w-4" />
              </button>
              <button type="button" onClick={resetView} disabled={zoom === 1 && pan.x === 0 && pan.y === 0} aria-label="Reset zoom" title="Reset posisi & zoom" className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/15 disabled:opacity-35">
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
              <button type="button" onClick={() => setIsInspectOpen(false)} aria-label="Tutup inspeksi" className="ml-1 inline-flex h-8 items-center gap-1.5 rounded-lg bg-white/12 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/22">
                <X className="h-4 w-4" />
                <span>Tutup</span>
              </button>
            </div>
          </div>

          <div ref={stageRef} onWheel={handleStageWheel} onPointerDown={handleStagePointerDown} onPointerMove={handleStagePointerMove} onPointerUp={handleStagePointerUp} onPointerCancel={handleStagePointerUp} onDoubleClick={handleStageDoubleClick} className={cn('relative flex flex-1 touch-none items-center justify-center overflow-hidden p-4 sm:p-6', zoom > 1 ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in')}>
            <div className="relative aspect-[16/10] max-h-full w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-[#111827] shadow-2xl" style={{
                    transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                    transformOrigin: 'center center',
                    transition: isPanning ? 'none' : 'transform 140ms ease-out',
                }}>
              {inspectMode === 'before' && (<img src={beforeImage} alt={beforeLabel} draggable={false} className="pointer-events-none h-full w-full bg-[#0B1220] object-contain" />)}

              {inspectMode === 'after' && showAfterPhoto && (<img src={afterImage} alt={afterLabel} draggable={false} className="pointer-events-none h-full w-full bg-[#0B1220] object-contain" />)}

              {inspectMode === 'compare' && showAfterPhoto && (<>
                  <img src={afterImage} alt={afterLabel} draggable={false} className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
                  <div className="pointer-events-none absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - inspectSplit}% 0 0)` }}>
                    <img src={beforeImage} alt={beforeLabel} draggable={false} className="pointer-events-none h-full w-full object-cover" />
                  </div>
                  <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_10px_rgba(0,0,0,0.6)]" style={{ left: `${inspectSplit}%` }} />
                  <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-[#0b1b31]/85 px-2.5 py-1 text-xs font-semibold text-white">
                    {beforeLabel}
                  </span>
                  <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-full bg-[#0b1b31]/85 px-2.5 py-1 text-xs font-semibold text-white">
                    {afterLabel}
                  </span>
                </>)}
            </div>
          </div>

          {inspectMode === 'compare' && showAfterPhoto && (<div className="border-t border-white/10 bg-[#0b1b31] px-4 py-3 sm:px-6">
              <div className="mx-auto flex max-w-2xl items-center gap-4">
                <span className="shrink-0 text-xs font-semibold text-slate-300">
                  {beforeLabel}
                </span>
                <input type="range" min={0} max={100} value={Math.round(inspectSplit)} onChange={(e) => setInspectSplit(Number(e.target.value))} aria-label="Geser batas perbandingan sebelum dan sesudah" className="h-1.5 flex-1 cursor-ew-resize accent-[#2563eb]" />
                <span className="shrink-0 text-xs font-semibold text-slate-300">
                  {afterLabel}
                </span>
              </div>
            </div>)}
        </div>, document.body)}
    </>);
};
export default BeforeAfterSlider;
