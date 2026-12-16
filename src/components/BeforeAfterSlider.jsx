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
export const BeforeAfterSlider = ({ beforeImage, afterImage, beforeLabel = 'Sebelum', afterLabel = 'Sesudah', resolutionStatus, className, compact = false, minimal = false, enableInspect = false, inspectTitle, }) => {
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

      {hasBeforeImage && (<span className={cn('pointer-events-none absolute z-10 inline-flex items-center font-medium text-white/95', minimal
                ? 'top-2.5 left-2.5 rounded-md bg-[#0B1B31]/70 px-2 py-0.5 text-[10.5px] leading-tight'
                : compact
                    ? 'bottom-2 left-2 rounded-full bg-[#0b1b31]/72 px-2 py-0.5 text-[10px] font-semibold tracking-wide leading-tight shadow-sm'
                    : 'top-3 left-3 rounded-full bg-[#0b1b31]/72 px-3 py-1 text-[11px] font-semibold tracking-wide shadow-sm')}>
          {beforeLabel}
        </span>)}

      {showAfterPhoto && (<span className={cn('pointer-events-none absolute z-10 inline-flex items-center font-medium text-white/95', minimal
                ? 'top-2.5 right-2.5 rounded-md bg-[#0B1B31]/70 px-2 py-0.5 text-[10.5px] leading-tight'
                : compact
                    ? 'bottom-2 right-2 rounded-full bg-[#0b1b31]/72 px-2 py-0.5 text-[10px] font-semibold tracking-wide leading-tight shadow-sm'
                    : 'top-3 right-3 rounded-full bg-[#0b1b31]/72 px-3 py-1 text-[11px] font-semibold tracking-wide shadow-sm')}>
          {afterLabel}
        </span>)}

      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 bg-white/95 shadow-[0_0_8px_rgba(15,23,42,0.35)]" style={{ left: `${position}%` }} />

      <div aria-hidden="true" className={cn('pointer-events-none absolute top-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#0E2F5A] shadow-md ring-1 ring-slate-900/15 transition-transform duration-150', compact || minimal ? 'h-7 w-7' : 'h-9 w-9', isDragging ? 'scale-110' : 'group-hover:scale-105')} style={{ left: `${position}%` }}>
        <ChevronLeft className={cn(compact || minimal ? 'h-3 w-3 -mr-0.5' : 'h-4 w-4 -mr-0.5')} />
        <ChevronRight className={cn(compact || minimal ? 'h-3 w-3 -ml-0.5' : 'h-4 w-4 -ml-0.5')} />
      </div>

      {!compact && !minimal && hasBeforeImage && (<span className="pointer-events-none absolute bottom-3 left-1/2 z-20 -translate-x-1/2 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold tabular-nums text-slate-700 shadow-sm">
          {Math.round(position)}%
        </span>)}

      <input type="range" min={0} max={100} step={1} value={Math.round(position)} onChange={handleRangeChange} onKeyDown={handleKeyDown} aria-label={`Geser perbandingan foto ${beforeLabel} dan ${afterLabel}`} aria-valuetext={`${Math.round(position)} persen ${beforeLabel}`} className="absolute inset-0 z-30 h-full w-full cursor-ew-resize appearance-none bg-transparent opacity-0 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0E2F5A] [&::-webkit-slider-thumb]:appearance-none [&::-moz-range-thumb]:appearance-none" />

      {enableInspect && hasBeforeImage && (<button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={handleOpenInspect} title="Perbesar dan inspeksi foto" aria-label="Perbesar dan inspeksi foto bukti visual" className={cn('absolute z-40 inline-flex cursor-pointer items-center justify-center text-white transition-colors hover:bg-[#0B1B31]', minimal
                ? 'bottom-2.5 right-2.5 h-8 w-8 rounded-lg bg-[#0B1B31]/75 ring-1 ring-white/15'
                : 'bottom-3 right-3 gap-1.5 rounded-full bg-[#0b1b31]/85 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/20')}>
          <ZoomIn className="h-3.5 w-3.5" />
          {!minimal && <span>Perbesar</span>}
        </button>)}
    </div>

    {isInspectOpen &&
            typeof document !== 'undefined' &&
            createPortal(<div role="dialog" aria-modal="true" aria-label="Inspeksi Bukti Visual" onClick={() => setIsInspectOpen(false)} className="fixed inset-0 z-[100] flex select-none items-center justify-center bg-[#06101F]/60 p-4 sm:p-6">
          <div onClick={(e) => e.stopPropagation()} className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white text-[#0B1B31] shadow-[0_24px_64px_rgba(6,16,31,0.32)]">
            {/* Clean Compact Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white px-4 py-3 sm:px-5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-semibold tracking-tight text-[#0B1B31]">
                  {inspectTitle || 'Inspeksi Bukti Visual'}
                </p>
              </div>

              {showAfterPhoto && (<div role="tablist" aria-label="Mode tampilan foto" className="inline-flex rounded-lg border border-slate-200/90 bg-[#F4F6F9] p-0.5">
                  <button type="button" role="tab" aria-selected={inspectMode === 'compare'} onClick={() => setInspectMode('compare')} className={cn('rounded-md px-2.5 py-1 text-xs transition-colors', inspectMode === 'compare'
                            ? 'bg-white font-semibold text-[#0B1B31] ring-1 ring-slate-200/90 shadow-[0_1px_2px_rgba(11,27,49,0.06)]'
                            : 'font-medium text-slate-500 hover:text-[#0B1B31]')}>
                    Bandingkan
                  </button>
                  <button type="button" role="tab" aria-selected={inspectMode === 'before'} onClick={() => setInspectMode('before')} className={cn('rounded-md px-2.5 py-1 text-xs transition-colors', inspectMode === 'before'
                            ? 'bg-white font-semibold text-[#0B1B31] ring-1 ring-slate-200/90 shadow-[0_1px_2px_rgba(11,27,49,0.06)]'
                            : 'font-medium text-slate-500 hover:text-[#0B1B31]')}>
                    {beforeLabel}
                  </button>
                  <button type="button" role="tab" aria-selected={inspectMode === 'after'} onClick={() => setInspectMode('after')} className={cn('rounded-md px-2.5 py-1 text-xs transition-colors', inspectMode === 'after'
                            ? 'bg-white font-semibold text-[#0B1B31] ring-1 ring-slate-200/90 shadow-[0_1px_2px_rgba(11,27,49,0.06)]'
                            : 'font-medium text-slate-500 hover:text-[#0B1B31]')}>
                    {afterLabel}
                  </button>
                </div>)}

              <button type="button" onClick={() => setIsInspectOpen(false)} aria-label="Tutup inspeksi" className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-[#0B1B31]">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Clean Zoomable Inspection Stage */}
            <div ref={stageRef} onWheel={handleStageWheel} onPointerDown={handleStagePointerDown} onPointerMove={handleStagePointerMove} onPointerUp={handleStagePointerUp} onPointerCancel={handleStagePointerUp} onDoubleClick={handleStageDoubleClick} className={cn('relative aspect-[16/10] max-h-[66vh] w-full touch-none overflow-hidden bg-[#0F172A]', zoom > 1 ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in')}>
              <div className="relative h-full w-full" style={{
                    transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                    transformOrigin: 'center center',
                    transition: isPanning ? 'none' : 'transform 140ms ease-out',
                }}>
                {inspectMode === 'before' && (<img src={beforeImage} alt={beforeLabel} draggable={false} className="pointer-events-none h-full w-full object-contain" />)}

                {inspectMode === 'after' && showAfterPhoto && (<img src={afterImage} alt={afterLabel} draggable={false} className="pointer-events-none h-full w-full object-contain" />)}

                {inspectMode === 'compare' && showAfterPhoto && (<>
                    <img src={afterImage} alt={afterLabel} draggable={false} className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
                    <div className="pointer-events-none absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - inspectSplit}% 0 0)` }}>
                      <img src={beforeImage} alt={beforeLabel} draggable={false} className="pointer-events-none h-full w-full object-cover" />
                    </div>
                    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_8px_rgba(0,0,0,0.5)]" style={{ left: `${inspectSplit}%` }} />
                    <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-md bg-[#0B1B31]/80 px-2.5 py-1 text-[11px] font-medium text-white">
                      {beforeLabel}
                    </span>
                    <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-md bg-[#0B1B31]/80 px-2.5 py-1 text-[11px] font-medium text-white">
                      {afterLabel}
                    </span>
                  </>)}
              </div>
            </div>

            {/* Unified Compact Control Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-[#FAFBFD] px-4 py-3 sm:px-5">
              {inspectMode === 'compare' && showAfterPhoto ? (<div className="flex min-w-[200px] flex-1 items-center gap-3 sm:max-w-xs">
                  <span className="shrink-0 text-xs font-medium text-slate-600">{beforeLabel}</span>
                  <input type="range" min={0} max={100} value={Math.round(inspectSplit)} onChange={(e) => setInspectSplit(Number(e.target.value))} aria-label="Geser batas perbandingan sebelum dan sesudah" className="h-1.5 flex-1 cursor-ew-resize accent-[#0E2F5A]" />
                  <span className="shrink-0 text-xs font-medium text-slate-600">{afterLabel}</span>
                </div>) : (<span className="text-xs text-slate-500">
                  Scroll atau klik dua kali foto untuk memperbesar, seret untuk menggeser.
                </span>)}

              <div className="ml-auto flex items-center gap-2">
                <div className="inline-flex items-center overflow-hidden rounded-lg border border-slate-200 bg-white">
                  <button type="button" onClick={() => setZoom((z) => clampZoom(z - 0.5))} disabled={zoom <= 1} aria-label="Perkecil" className="inline-flex h-8 w-8 items-center justify-center text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0B1B31] disabled:opacity-35">
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[48px] border-x border-slate-200/80 px-2 text-center font-mono text-xs font-semibold tabular-nums text-[#0B1B31]">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button type="button" onClick={() => setZoom((z) => clampZoom(z + 0.5))} disabled={zoom >= 4} aria-label="Perbesar" className="inline-flex h-8 w-8 items-center justify-center text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0B1B31] disabled:opacity-35">
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button type="button" onClick={resetView} disabled={zoom === 1 && pan.x === 0 && pan.y === 0} aria-label="Reset zoom" className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0B1B31] disabled:opacity-40">
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>
        </div>, document.body)}
    </>);
};
export default BeforeAfterSlider;
