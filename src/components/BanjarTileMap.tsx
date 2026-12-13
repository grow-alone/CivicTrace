import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Minus, Plus } from 'lucide-react';
import type { ConditionStatus, InfrastructureItem } from '../types/civic';
import { cn } from '../utils/cn';

export interface BanjarTileMapProps {
  items: InfrastructureItem[];
  selectedId?: string | null;
  onSelect?: (item: InfrastructureItem) => void;
  zoom?: number;
  interactive?: boolean;
  showZoomControls?: boolean;
  className?: string;
}

const BANJAR_CENTER: [number, number] = [-7.37, 108.535];

function getConditionPinColor(condition: ConditionStatus): string {
  switch (condition) {
    case 'Baik':
      return '#16A34A';
    case 'Rusak Ringan':
      return '#F59E0B';
    case 'Rusak Berat':
      return '#EF4444';
  }
}

function createTeardropPinIcon(condition: ConditionStatus, isSelected: boolean): L.DivIcon {
  const color = getConditionPinColor(condition);
  const width = isSelected ? 34 : 28;
  const height = isSelected ? 44 : 36;
  const strokeColor = isSelected ? '#0E2642' : '#FFFFFF';
  const strokeWidth = isSelected ? 2.2 : 1.8;

  const html = `
    <div style="
      width:${width}px;
      height:${height}px;
      display:flex;
      align-items:center;
      justify-content:center;
      transform-origin:bottom center;
      transition:transform 160ms ease;
      filter:drop-shadow(0 3px 6px rgba(14, 38, 66, 0.32));
    ">
      <svg width="${width}" height="${height}" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path
          d="M14 1.5C7.09644 1.5 1.5 7.09644 1.5 14C1.5 22.8 11.9 32.3 13.45 33.65C13.77 33.93 14.23 33.93 14.55 33.65C16.1 32.3 26.5 22.8 26.5 14C26.5 7.09644 20.9036 1.5 14 1.5Z"
          fill="${color}"
          stroke="${strokeColor}"
          stroke-width="${strokeWidth}"
        />
        <circle cx="14" cy="13.5" r="4.6" fill="#FFFFFF" />
      </svg>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'civic-teardrop-pin',
    iconSize: [width, height],
    iconAnchor: [width / 2, height - 2],
  });
}

export const BanjarTileMap: React.FC<BanjarTileMapProps> = ({
  items,
  selectedId = null,
  onSelect,
  zoom = 13,
  interactive = true,
  showZoomControls = false,
  className,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const onSelectRef = useRef<((item: InfrastructureItem) => void) | undefined>(onSelect);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  // Initialize Leaflet map once per mount (React StrictMode safe)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = L.map(container, {
      center: BANJAR_CENTER,
      zoom,
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: false,
      fadeAnimation: false,
      zoomAnimation: interactive,
      markerZoomAnimation: interactive,
      dragging: interactive,
      touchZoom: interactive,
      doubleClickZoom: interactive,
      boxZoom: interactive,
      keyboard: interactive,
    });

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = markersLayer;

    // Ensure tiles fill cleanly after mount and CSS/Framer Motion transforms
    const rafId = window.requestAnimationFrame(() => {
      map.invalidateSize({ animate: false });
    });
    const timerId = window.setTimeout(() => {
      map.invalidateSize({ animate: false });
    }, 280);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        map.invalidateSize({ animate: false });
      });
      resizeObserver.observe(container);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      resizeObserver?.disconnect();
      markersLayer.clearLayers();
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, [interactive, zoom]);

  // Render/update teardrop markers whenever items or selectedId change
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;

    layer.clearLayers();

    items.forEach((item) => {
      const isSelected = Boolean(selectedId && item.id === selectedId);
      const marker = L.marker([item.lat, item.lng], {
        icon: createTeardropPinIcon(item.condition, isSelected),
        zIndexOffset: isSelected ? 600 : 100,
        title: `${item.name} (${item.condition})`,
        alt: `${item.name} (${item.condition})`,
      });

      marker.on('click', () => {
        onSelectRef.current?.(item);
      });

      marker.addTo(layer);
    });
  }, [items, selectedId]);

  const handleZoomIn = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    mapRef.current?.zoomIn();
  };

  const handleZoomOut = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    mapRef.current?.zoomOut();
  };

  return (
    <div className={cn('relative z-0 isolate overflow-hidden bg-[#E8EEF5]', className)}>
      <div
        ref={containerRef}
        className="h-full w-full"
        role="region"
        aria-label="Peta infrastruktur Kota Banjar"
      />

      {showZoomControls && (
        <div
          className="absolute top-3 left-3 z-[400] flex flex-col overflow-hidden rounded-lg bg-white shadow-md border border-slate-200/80"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Perbesar peta"
            className="flex h-8 w-8 items-center justify-center text-[#0E2642] hover:bg-slate-50 active:bg-slate-100 transition-colors border-b border-slate-200/80"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Perkecil peta"
            className="flex h-8 w-8 items-center justify-center text-[#0E2642] hover:bg-slate-50 active:bg-slate-100 transition-colors"
          >
            <Minus className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default BanjarTileMap;
