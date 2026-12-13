import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  AlertTriangle,
  Compass,
  Filter,
  ImageOff,
  Layers,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import {
  BANJAR_BOUNDS,
  getDamageIncidentCount,
  isActiveRecurringLocation,
} from '../../data/seedData';
import type { ConditionStatus, InfraCategory, InfrastructureItem } from '../../types/civic';
import { StatusIndicator } from '../StatusIndicator';

const CATEGORIES: Array<'Semua' | InfraCategory> = [
  'Semua',
  'Jalan',
  'Jembatan',
  'Drainase',
  'Lampu Jalan',
  'Trotoar',
];

const STATUSES: Array<'Semua' | ConditionStatus> = [
  'Semua',
  'Baik',
  'Rusak Ringan',
  'Rusak Berat',
];

const DEFAULT_CENTER: [number, number] = [-7.3708, 108.5368];
const DEFAULT_ZOOM = 14;

function getPinColor(condition: ConditionStatus): string {
  switch (condition) {
    case 'Baik':
      return '#16A34A';
    case 'Rusak Ringan':
      return '#F59E0B';
    case 'Rusak Berat':
      return '#EF4444';
  }
}

function getConditionDotColor(condition: ConditionStatus): string {
  switch (condition) {
    case 'Baik':
      return 'bg-[#16A34A]';
    case 'Rusak Ringan':
      return 'bg-[#F59E0B]';
    case 'Rusak Berat':
      return 'bg-[#EF4444]';
  }
}

function formatDateId(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
  ];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  return `${day} ${months[monthIdx] ?? parts[1]} ${parts[0]}`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function createPinIcon(condition: ConditionStatus, isSelected: boolean): L.DivIcon {
  const color = getPinColor(condition);
  const width = isSelected ? 36 : 28;
  const height = isSelected ? 46 : 36;
  const dropShadow = isSelected
    ? 'drop-shadow(0 5px 8px rgba(14, 38, 66, 0.36))'
    : 'drop-shadow(0 3px 5px rgba(14, 38, 66, 0.28))';

  const html = `
    <div style="width:${width}px;height:${height}px;display:flex;align-items:center;justify-content:center;filter:${dropShadow};transition:transform 150ms ease;">
      <svg width="${width}" height="${height}" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M14 1.5C7.09644 1.5 1.5 7.09644 1.5 14C1.5 22.875 14 34.5 14 34.5C14 34.5 26.5 22.875 26.5 14C26.5 7.09644 20.9036 1.5 14 1.5Z" fill="${color}" stroke="#FFFFFF" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="14" cy="13.5" r="4.6" fill="#FFFFFF"/>
      </svg>
    </div>
  `;

  return L.divIcon({
    className: 'civic-pin-marker',
    html,
    iconSize: [width, height],
    iconAnchor: [width / 2, height],
    popupAnchor: [0, -(height + 2)],
  });
}

function buildPopupHtml(item: InfrastructureItem): string {
  const dotColor = getPinColor(item.condition);
  const thumbHtml = item.thumbnailUrl
    ? `<img
        src="${escapeHtml(item.thumbnailUrl)}"
        alt="${escapeHtml(item.name)}"
        style="width:52px;height:52px;border-radius:8px;object-fit:cover;flex-shrink:0;border:1px solid #E2E8F0;"
      />`
    : `<div style="width:52px;height:52px;border-radius:8px;flex-shrink:0;border:1px solid #E2E8F0;background:#F8FAFC;display:flex;align-items:center;justify-content:center;color:#94A3B8;font-size:10px;text-align:center;line-height:1.1;padding:4px;">Tanpa foto</div>`;

  return `
    <div style="display:flex;align-items:center;gap:10px;padding:10px 12px;min-width:215px;max-width:260px;font-family:'Plus Jakarta Sans',sans-serif;">
      ${thumbHtml}
      <div style="min-width:0;flex:1;">
        <div style="font-size:13px;font-weight:700;color:#0E2642;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
          ${escapeHtml(item.name)}
        </div>
        <div style="margin-top:4px;display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:600;color:#334155;">
          <span style="width:7px;height:7px;border-radius:9999px;background:${dotColor};flex-shrink:0;"></span>
          <span>${escapeHtml(item.condition)}</span>
        </div>
      </div>
    </div>
  `;
}

export const InfrastructureMapView: React.FC = () => {
  const {
    items,
    selectedInfraId,
    setSelectedInfraId,
    openInfraDetail,
    searchQuery,
    setSearchQuery,
    selectedDistrictFilter,
    setSelectedDistrictFilter,
  } = useCivic();

  const [categoryFilter, setCategoryFilter] = useState<'Semua' | InfraCategory>('Semua');
  const [statusFilter, setStatusFilter] = useState<'Semua' | ConditionStatus>('Semua');
  const [showList, setShowList] = useState<boolean>(true);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markerByIdRef = useRef<Map<string, L.Marker>>(new Map());

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const districtFilter = selectedDistrictFilter.trim().toLowerCase();
    return items.filter((item) => {
      if (categoryFilter !== 'Semua' && item.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== 'Semua' && item.condition !== statusFilter) {
        return false;
      }
      if (districtFilter && districtFilter !== 'semua') {
        if (!item.district.toLowerCase().includes(districtFilter)) {
          return false;
        }
      }
      if (query) {
        const haystack = `${item.name} ${item.address} ${item.district} ${item.category}`.toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [items, categoryFilter, statusFilter, selectedDistrictFilter, searchQuery]);

  const activeSelected = useMemo<InfrastructureItem | undefined>(() => {
    if (filteredItems.length === 0) return undefined;
    return filteredItems.find((item) => item.id === selectedInfraId) ?? filteredItems[0];
  }, [filteredItems, selectedInfraId]);

  const legendCounts = useMemo(() => {
    return {
      Baik: filteredItems.filter((i) => i.condition === 'Baik').length,
      'Rusak Ringan': filteredItems.filter((i) => i.condition === 'Rusak Ringan').length,
      'Rusak Berat': filteredItems.filter((i) => i.condition === 'Rusak Berat').length,
    };
  }, [filteredItems]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    categoryFilter !== 'Semua' ||
    statusFilter !== 'Semua' ||
    selectedDistrictFilter !== 'Semua';

  const handleResetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('Semua');
    setStatusFilter('Semua');
    setSelectedDistrictFilter('Semua');
  };

  // Initialize Leaflet map once with StrictMode-safe cleanup
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    const map = L.map(container, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      minZoom: 12,
      maxBounds: L.latLngBounds(
        [BANJAR_BOUNDS.minLat, BANJAR_BOUNDS.minLng],
        [BANJAR_BOUNDS.maxLat, BANJAR_BOUNDS.maxLng]
      ),
      maxBoundsViscosity: 0.95,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;
    markersLayerRef.current = markersLayer;

    const invalidate = () => {
      map.invalidateSize({ animate: false });
    };

    const resizeTimer = window.setTimeout(invalidate, 150);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        invalidate();
      });
      resizeObserver.observe(container);
    }
    window.addEventListener('resize', invalidate);

    return () => {
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', invalidate);
      resizeObserver?.disconnect();
      markerByIdRef.current.clear();
      markersLayer.clearLayers();
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Sync markers whenever filteredItems or activeSelected changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    markerByIdRef.current.clear();

    filteredItems.forEach((item) => {
      const isSelected = activeSelected?.id === item.id;
      const marker = L.marker([item.lat, item.lng], {
        icon: createPinIcon(item.condition, isSelected),
        zIndexOffset: isSelected ? 500 : 0,
      });

      marker.bindPopup(buildPopupHtml(item), {
        closeButton: true,
        autoPan: true,
        offset: [0, -4],
      });

      marker.on('click', () => {
        setSelectedInfraId(item.id);
        map.panTo([item.lat, item.lng], { animate: true, duration: 0.45 });
      });

      marker.addTo(layer);
      markerByIdRef.current.set(item.id, marker);
    });
  }, [filteredItems, activeSelected?.id, setSelectedInfraId]);

  const handleSelectLocation = (item: InfrastructureItem) => {
    setSelectedInfraId(item.id);
    const map = mapInstanceRef.current;
    if (map) {
      map.panTo([item.lat, item.lng], { animate: true, duration: 0.45 });
      const marker = markerByIdRef.current.get(item.id);
      if (marker) {
        marker.openPopup();
      }
    }
  };

  const handleZoomIn = () => {
    mapInstanceRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    mapInstanceRef.current?.zoomOut();
  };

  const handleCenterMap = () => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (filteredItems.length === 0) {
      map.setView(DEFAULT_CENTER, DEFAULT_ZOOM, { animate: true });
      return;
    }

    if (filteredItems.length === 1) {
      map.setView([filteredItems[0].lat, filteredItems[0].lng], 15, { animate: true });
      return;
    }

    const bounds = L.latLngBounds(filteredItems.map((item) => [item.lat, item.lng]));
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 15, animate: true });
  };

  const latestIncident = useMemo(() => {
    if (!activeSelected || activeSelected.incidents.length === 0) return undefined;
    const sorted = [...activeSelected.incidents].sort((a, b) => b.date.localeCompare(a.date));
    return sorted[0];
  }, [activeSelected]);

  return (
    <div className="space-y-4">
      {/* Page Header & Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-lg font-bold text-[#0E2642] tracking-tight">
              Peta Infrastruktur Publik
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Pantau sebaran titik fasilitas publik, kondisi lapangan, dan indikasi kerusakan berulang.
            </p>
          </div>

          {/* Color-coded status legend */}
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
              <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
              <span>Baik</span>
              <span className="font-mono tabular-nums text-slate-500">({legendCounts.Baik})</span>
            </div>
            <div className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
              <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
              <span>Rusak Ringan</span>
              <span className="font-mono tabular-nums text-slate-500">
                ({legendCounts['Rusak Ringan']})
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
              <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
              <span>Rusak Berat</span>
              <span className="font-mono tabular-nums text-slate-500">
                ({legendCounts['Rusak Berat']})
              </span>
            </div>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative sm:col-span-2 lg:col-span-5">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari lokasi atau alamat..."
              aria-label="Cari lokasi atau alamat"
              className="w-full h-10 pl-9 pr-9 text-sm text-[#0E2642] placeholder:text-slate-400 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-[#1D5FD6] focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#0E2642] rounded"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="lg:col-span-3">
            <label className="sr-only" htmlFor="map-category-filter">
              Filter Kategori
            </label>
            <div className="relative">
              <Layers className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="map-category-filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'Semua' | InfraCategory)}
                className="w-full h-10 pl-9 pr-3 text-sm text-[#0E2642] bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-[#1D5FD6] focus:outline-none transition-colors"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'Semua' ? 'Kategori: Semua' : cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="lg:col-span-3">
            <label className="sr-only" htmlFor="map-status-filter">
              Filter Status Kondisi
            </label>
            <div className="relative">
              <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="map-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'Semua' | ConditionStatus)}
                className="w-full h-10 pl-9 pr-3 text-sm text-[#0E2642] bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-[#1D5FD6] focus:outline-none transition-colors"
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st === 'Semua' ? 'Status: Semua' : st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="sm:col-span-2 lg:col-span-1 flex items-center justify-end">
            <button
              type="button"
              onClick={handleResetFilters}
              disabled={!hasActiveFilters}
              title="Reset semua filter"
              className="w-full lg:w-10 h-10 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-[#0E2642] hover:bg-slate-50 disabled:opacity-45 transition-colors text-xs font-medium"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="lg:hidden">Reset</span>
            </button>
          </div>
        </div>

        {/* Active Kecamatan Filter Tag */}
        {selectedDistrictFilter !== 'Semua' && (
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500">Filter wilayah aktif:</span>
            <button
              type="button"
              onClick={() => setSelectedDistrictFilter('Semua')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200/80 text-xs font-medium text-[#0E2642] transition-colors"
            >
              <span>Kecamatan: {selectedDistrictFilter.replace(/^Kecamatan\s+/i, '')}</span>
              <X className="w-3.5 h-3.5 text-slate-500" />
            </button>
          </div>
        )}
      </div>

      {/* Main 2-Column Workspace: Map (~68%) + Detail Lokasi Side Panel (~32%) */}
      <div className="flex flex-col lg:flex-row gap-4 items-stretch">
        {/* Map Column */}
        <div className="w-full lg:w-[68%] bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs relative z-0 isolate min-h-[380px] sm:min-h-[460px] lg:min-h-[620px] flex flex-col">
          <div
            ref={mapContainerRef}
            className="w-full flex-1 min-h-[340px] sm:min-h-[420px] lg:min-h-0"
          />
          <div className="border-t border-slate-100 bg-slate-50/80 px-4 py-2 text-[11px] text-slate-500 flex flex-wrap items-center justify-between gap-2">
            <span>Wilayah cakupan aktif: Kota Banjar (Banjar, Pataruman, Purwaharja, Langensari)</span>
            <span className="text-slate-400">Klik pin untuk melihat detail lokasi</span>
          </div>

          {/* Floating Map Title Pill */}
          <div className="absolute top-3 left-3 z-[400] bg-white/95 backdrop-blur-xs border border-slate-200 rounded-lg px-3 py-1.5 shadow-sm flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#1D5FD6]" />
            <span className="text-xs font-semibold text-[#0E2642]">
              Menampilkan{' '}
              <span className="font-mono tabular-nums text-[#1D5FD6]">{filteredItems.length}</span>{' '}
              dari <span className="font-mono tabular-nums">{items.length}</span> titik
            </span>
          </div>

          {/* Custom Zoom & Recenter Controls */}
          <div className="absolute top-3 right-3 z-[400] flex flex-col items-end gap-2">
            <div className="w-fit bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden flex flex-col">
              <button
                type="button"
                onClick={handleZoomIn}
                aria-label="Perbesar peta"
                title="Perbesar peta"
                className="w-9 h-9 flex items-center justify-center text-[#0E2642] hover:bg-slate-50 border-b border-slate-200 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                aria-label="Perkecil peta"
                title="Perkecil peta"
                className="w-9 h-9 flex items-center justify-center text-[#0E2642] hover:bg-slate-50 transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleCenterMap}
              title="Pusatkan peta ke semua titik"
              className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg bg-white border border-slate-200 shadow-sm text-xs font-semibold text-[#0E2642] hover:bg-slate-50 transition-colors"
            >
              <Compass className="w-3.5 h-3.5 text-[#1D5FD6]" />
              <span className="hidden sm:inline">Pusatkan Peta</span>
            </button>
          </div>

          {/* Empty state overlay on map when no items match */}
          {filteredItems.length === 0 && (
            <div className="absolute inset-0 z-[450] bg-white/85 backdrop-blur-[2px] flex items-center justify-center p-6">
              <div className="max-w-sm w-full bg-white rounded-xl border border-slate-200 p-6 text-center shadow-sm">
                <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                  <MapPin className="w-5 h-5" />
                </div>
                <h2 className="mt-3 text-base font-bold text-[#0E2642]">
                  Tidak ada lokasi yang cocok
                </h2>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                  Ubah kata kunci pencarian atau pilih kategori dan status lain untuk menampilkan titik infrastruktur di peta.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-4 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#0E2642] hover:bg-[#16365C] text-white text-xs font-semibold transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Filter</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Side Panel: Detail Lokasi (~32%) */}
        <aside className="w-full lg:w-[32%] flex flex-col gap-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#0E2642]">Detail Lokasi</h2>
              {activeSelected && (
                <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                  {activeSelected.category}
                </span>
              )}
            </div>

            {activeSelected ? (
              <div className="p-4 flex flex-col gap-3.5">
                {/* Thumbnail */}
                <div className="relative aspect-[16/10] w-full rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                  {activeSelected.thumbnailUrl ? (
                    <img
                      src={activeSelected.thumbnailUrl}
                      alt={activeSelected.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-slate-400">
                      <ImageOff className="w-6 h-6" />
                      <span className="text-xs font-medium">Belum ada foto</span>
                    </div>
                  )}
                </div>

                {/* Title, Status & Address */}
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-[#0E2642] leading-snug">
                      {activeSelected.name}
                    </h3>
                    <StatusIndicator status={activeSelected.condition} className="shrink-0 mt-0.5" />
                  </div>
                  <p className="text-xs text-slate-600 mt-1 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>
                      {activeSelected.address}, {activeSelected.district}
                    </span>
                  </p>
                </div>

                {/* Recurring Warning Notice */}
                {isActiveRecurringLocation(activeSelected) && (
                  <div className="flex items-start gap-2 rounded-lg bg-slate-50 border border-slate-200 border-l-2 border-l-[#D97706] px-3 py-2 text-xs text-slate-700">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706]" />
                    <div>
                      <span className="font-semibold text-[#0E2642]">Lokasi Masalah Berulang</span>
                      <span className="block text-[11px] text-slate-600 mt-0.5">
                        Tercatat{' '}
                        <span className="font-mono tabular-nums font-semibold text-[#0E2642]">
                          {getDamageIncidentCount(activeSelected)}
                        </span>{' '}
                        insiden kerusakan di titik yang sama.
                      </span>
                    </div>
                  </div>
                )}

                {/* Latest Incident Summary */}
                <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="font-semibold text-[#0E2642]">Catatan Terbaru</span>
                    {latestIncident && (
                      <span className="font-mono tabular-nums">
                        {formatDateId(latestIncident.date)}
                      </span>
                    )}
                  </div>
                  {latestIncident ? (
                    <>
                      <p className="text-xs font-semibold text-[#0E2642] mt-1 leading-snug">
                        {latestIncident.title}
                      </p>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                        {latestIncident.description}
                      </p>
                      <div className="mt-2 flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">
                          Status: <strong className="text-[#0E2642]">{latestIncident.resolutionStatus}</strong>
                        </span>
                        <span className="font-mono tabular-nums text-slate-500">
                          {activeSelected.incidents.length} riwayat
                        </span>
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-slate-500 mt-1">
                      Belum ada catatan insiden untuk lokasi ini.
                    </p>
                  )}
                </div>

                {/* Primary CTA */}
                <button
                  type="button"
                  onClick={() => openInfraDetail(activeSelected.id)}
                  className="w-full h-10 inline-flex items-center justify-center rounded-lg bg-[#0E2642] hover:bg-[#16365C] text-white text-sm font-semibold transition-colors"
                >
                  Lihat Detail
                </button>
              </div>
            ) : (
              <div className="p-6 text-center">
                <p className="text-sm font-semibold text-[#0E2642]">Belum ada lokasi dipilih</p>
                <p className="text-xs text-slate-500 mt-1">
                  Reset filter untuk kembali menampilkan daftar infrastruktur.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0E2642] hover:bg-[#16365C] text-white text-xs font-semibold transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Filter</span>
                </button>
              </div>
            )}
          </div>

          {/* Compact Clickable Filtered Locations List */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <button
              type="button"
              onClick={() => setShowList((prev) => !prev)}
              className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 transition-colors border-b border-slate-100"
            >
              <span className="text-xs font-bold text-[#0E2642]">
                Daftar Titik Terfilter ({filteredItems.length})
              </span>
              <span className="text-[11px] font-medium text-[#1D5FD6]">
                {showList ? 'Sembunyikan' : 'Tampilkan'}
              </span>
            </button>

            {showList && (
              <div className="max-h-56 overflow-y-auto divide-y divide-slate-100">
                {filteredItems.length > 0 ? (
                  filteredItems.map((item) => {
                    const isActive = activeSelected?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectLocation(item)}
                        className={`w-full px-4 py-2.5 text-left flex items-center justify-between gap-2 transition-colors ${
                          isActive
                            ? 'bg-slate-100/90'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${getConditionDotColor(
                                item.condition
                              )}`}
                            />
                            <span className="text-xs font-semibold text-[#0E2642] truncate">
                              {item.name}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5 pl-4">
                            {item.district}
                          </p>
                        </div>
                        <span className="text-[11px] tabular-nums text-slate-500 shrink-0">
                          {item.incidents.length} catatan
                        </span>
                      </button>
                    );
                  })
                ) : (
                  <div className="p-4 text-center text-xs text-slate-500">
                    Tidak ada titik sesuai filter aktif.
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default InfrastructureMapView;
