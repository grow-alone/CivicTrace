import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { AlertTriangle, Compass, Filter, ImageOff, Layers, MapPin, Minus, Plus, RotateCcw, Search, X, } from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { BANJAR_BOUNDS, getDamageIncidentCount, isActiveRecurringLocation, } from '../../data/seedData';
import { StatusIndicator } from '../StatusIndicator';
import { Badge, Card, EmptyState, PageHeader } from '../ui';
const CATEGORIES = [
    'Semua',
    'Jalan',
    'Jembatan',
    'Drainase',
    'Lampu Jalan',
    'Trotoar',
];
const STATUSES = [
    'Semua',
    'Baik',
    'Rusak Ringan',
    'Rusak Berat',
];
const DEFAULT_CENTER = [-7.3708, 108.5368];
const DEFAULT_ZOOM = 14;
function getPinColor(condition) {
    switch (condition) {
        case 'Baik':
            return '#16A34A';
        case 'Rusak Ringan':
            return '#F59E0B';
        case 'Rusak Berat':
            return '#EF4444';
    }
}
function getConditionDotColor(condition) {
    switch (condition) {
        case 'Baik':
            return 'bg-[#16A34A]';
        case 'Rusak Ringan':
            return 'bg-[#F59E0B]';
        case 'Rusak Berat':
            return 'bg-[#EF4444]';
    }
}
function formatDateId(isoDate) {
    const parts = isoDate.split('-');
    if (parts.length !== 3)
        return isoDate;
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
function escapeHtml(text) {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
function createPinIcon(condition, isSelected) {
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
function buildPopupHtml(item) {
    const dotColor = getPinColor(item.condition);
    const thumbHtml = item.thumbnailUrl
        ? `<img
        src="${escapeHtml(item.thumbnailUrl)}"
        alt="${escapeHtml(item.name)}"
        style="width:52px;height:52px;border-radius:10px;object-fit:cover;flex-shrink:0;border:1px solid #E5E9F0;"
      />`
        : `<div style="width:52px;height:52px;border-radius:10px;flex-shrink:0;border:1px solid #E5E9F0;background:#F7F9FC;display:flex;align-items:center;justify-content:center;color:#94A3B8;font-size:10px;text-align:center;line-height:1.1;padding:4px;">Tanpa foto</div>`;
    return `
    <div style="display:flex;align-items:center;gap:10px;padding:10px 12px;min-width:215px;max-width:260px;font-family:'Plus Jakarta Sans',sans-serif;">
      ${thumbHtml}
      <div style="min-width:0;flex:1;">
        <div style="font-size:13px;font-weight:700;color:#0b1b31;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
          ${escapeHtml(item.name)}
        </div>
        <div style="margin-top:4px;display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:600;color:#5b6b80;">
          <span style="width:7px;height:7px;border-radius:9999px;background:${dotColor};flex-shrink:0;"></span>
          <span>${escapeHtml(item.condition)}</span>
        </div>
      </div>
    </div>
  `;
}
export const InfrastructureMapView = () => {
    const { items, selectedInfraId, setSelectedInfraId, openInfraDetail, searchQuery, setSearchQuery, selectedDistrictFilter, setSelectedDistrictFilter, } = useCivic();
    const [categoryFilter, setCategoryFilter] = useState('Semua');
    const [statusFilter, setStatusFilter] = useState('Semua');
    const [showList, setShowList] = useState(true);
    const mapContainerRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const markersLayerRef = useRef(null);
    const markerByIdRef = useRef(new Map());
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
    const activeSelected = useMemo(() => {
        if (filteredItems.length === 0)
            return undefined;
        return filteredItems.find((item) => item.id === selectedInfraId) ?? filteredItems[0];
    }, [filteredItems, selectedInfraId]);
    const legendCounts = useMemo(() => {
        return {
            Baik: filteredItems.filter((i) => i.condition === 'Baik').length,
            'Rusak Ringan': filteredItems.filter((i) => i.condition === 'Rusak Ringan').length,
            'Rusak Berat': filteredItems.filter((i) => i.condition === 'Rusak Berat').length,
        };
    }, [filteredItems]);
    const hasActiveFilters = searchQuery.trim() !== '' ||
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
        if (!container)
            return;
        const map = L.map(container, {
            center: DEFAULT_CENTER,
            zoom: DEFAULT_ZOOM,
            minZoom: 12,
            maxBounds: L.latLngBounds([BANJAR_BOUNDS.minLat, BANJAR_BOUNDS.minLng], [BANJAR_BOUNDS.maxLat, BANJAR_BOUNDS.maxLng]),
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
        let resizeObserver = null;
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
        if (!map || !layer)
            return;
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
    const handleSelectLocation = (item) => {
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
        if (!map)
            return;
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
        if (!activeSelected || activeSelected.incidents.length === 0)
            return undefined;
        const sorted = [...activeSelected.incidents].sort((a, b) => b.date.localeCompare(a.date));
        return sorted[0];
    }, [activeSelected]);
    return (<div className="space-y-6">
      <PageHeader
        eyebrow="Peta"
        title="Peta Infrastruktur Publik"
        description="Pantau sebaran titik fasilitas publik, kondisi lapangan, dan indikasi kerusakan berulang."
        actions={
          <button type="button" onClick={handleCenterMap} className="ct-btn ct-btn-secondary ct-btn-sm">
            <Compass className="h-4 w-4 text-[#2563eb]" />
            Pusatkan peta
          </button>
        }
      />

      <Card pad className="space-y-4">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative sm:col-span-2 lg:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Cari lokasi atau alamat..." aria-label="Cari lokasi atau alamat" className="ct-input pl-9 pr-9" />
            {searchQuery && (<button type="button" onClick={() => setSearchQuery('')} aria-label="Hapus pencarian" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-[#0d1b2e]">
                <X className="h-3.5 w-3.5" />
              </button>)}
          </div>

          <div className="relative lg:col-span-3">
            <label className="sr-only" htmlFor="map-category-filter">
              Filter Kategori
            </label>
            <Layers className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select id="map-category-filter" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="ct-select pl-9">
              {CATEGORIES.map((cat) => (<option key={cat} value={cat}>
                  {cat === 'Semua' ? 'Kategori: Semua' : cat}
                </option>))}
            </select>
          </div>

          <div className="relative lg:col-span-3">
            <label className="sr-only" htmlFor="map-status-filter">
              Filter Status Kondisi
            </label>
            <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select id="map-status-filter" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="ct-select pl-9">
              {STATUSES.map((st) => (<option key={st} value={st}>
                  {st === 'Semua' ? 'Status: Semua' : st}
                </option>))}
            </select>
          </div>

          <div className="flex items-center sm:col-span-2 lg:col-span-1">
            <button type="button" onClick={handleResetFilters} disabled={!hasActiveFilters} title="Reset semua filter" className="ct-btn ct-btn-secondary ct-btn-sm w-full disabled:cursor-not-allowed disabled:opacity-40">
              <RotateCcw className="h-4 w-4" />
              <span className="lg:hidden">Reset</span>
            </button>
          </div>
        </div>

        <div className="ct-divider" />

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500">Status:</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
            Baik
            <span className="font-mono tabular-nums text-slate-400">{legendCounts.Baik}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
            Rusak Ringan
            <span className="font-mono tabular-nums text-slate-400">{legendCounts['Rusak Ringan']}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-[#EF4444]" />
            Rusak Berat
            <span className="font-mono tabular-nums text-slate-400">{legendCounts['Rusak Berat']}</span>
          </span>

          {selectedDistrictFilter !== 'Semua' && (<button type="button" onClick={() => setSelectedDistrictFilter('Semua')} className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 transition-colors hover:bg-blue-100">
              <MapPin className="h-3 w-3" />
              <span>Kecamatan: {selectedDistrictFilter.replace(/^Kecamatan\s+/i, '')}</span>
              <X className="h-3.5 w-3.5" />
            </button>)}
        </div>
      </Card>

      <div className="flex flex-col items-stretch gap-5 lg:flex-row">
        <Card className="relative z-0 flex min-h-[420px] w-full flex-col overflow-hidden sm:min-h-[480px] lg:min-h-[640px] lg:w-[68%] isolate">
          <div ref={mapContainerRef} className="min-h-[340px] w-full flex-1 sm:min-h-[420px] lg:min-h-0" />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-2.5 text-[11px] text-slate-500">
            <span>Wilayah cakupan aktif: Kota Banjar (Banjar, Pataruman, Purwaharja, Langensari)</span>
            <span className="text-slate-400">Klik pin untuk melihat detail lokasi</span>
          </div>

          <div className="absolute left-3 top-3 z-[400] flex items-center gap-2 rounded-full border border-white/70 bg-white/90 px-3 py-1.5 shadow-sm backdrop-blur">
            <MapPin className="h-3.5 w-3.5 text-[#2563eb]" />
            <span className="text-xs font-semibold text-[#0d1b2e]">
              Menampilkan{' '}
              <span className="font-mono tabular-nums text-[#2563eb]">{filteredItems.length}</span>{' '}
              dari <span className="font-mono tabular-nums">{items.length}</span> titik
            </span>
          </div>

          <div className="absolute right-3 top-3 z-[400] flex flex-col items-end gap-2">
            <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <button type="button" onClick={handleZoomIn} aria-label="Perbesar peta" title="Perbesar peta" className="flex h-9 w-9 items-center justify-center text-[#0d1b2e] transition-colors hover:bg-slate-50">
                <Plus className="h-4 w-4" />
              </button>
              <div className="h-px w-full bg-slate-100" />
              <button type="button" onClick={handleZoomOut} aria-label="Perkecil peta" title="Perkecil peta" className="flex h-9 w-9 items-center justify-center text-[#0d1b2e] transition-colors hover:bg-slate-50">
                <Minus className="h-4 w-4" />
              </button>
            </div>

            <button type="button" onClick={handleCenterMap} aria-label="Pusatkan peta ke semua titik" title="Pusatkan peta ke semua titik" className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#2563eb] shadow-sm transition-colors hover:bg-slate-50">
              <Compass className="h-4 w-4" />
            </button>
          </div>

          {filteredItems.length === 0 && (<div className="absolute inset-0 z-[450] flex items-center justify-center bg-white/85 p-6 backdrop-blur-[2px]">
              <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                  <MapPin className="h-5 w-5" />
                </span>
                <h2 className="mt-3 text-base font-bold text-[#0d1b2e]">
                  Tidak ada lokasi yang cocok
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Ubah kata kunci pencarian atau pilih kategori dan status lain untuk menampilkan titik infrastruktur di peta.
                </p>
                <button type="button" onClick={handleResetFilters} className="ct-btn ct-btn-primary ct-btn-sm mt-4">
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Filter
                </button>
              </div>
            </div>)}
        </Card>

        <aside className="flex w-full flex-col gap-4 lg:w-[32%]">
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
              <h2 className="text-sm font-bold text-[#0d1b2e]">Detail Lokasi</h2>
              {activeSelected && (<Badge tone="blue">{activeSelected.category}</Badge>)}
            </div>

            {activeSelected ? (<div className="flex flex-col gap-4 p-4">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-slate-100">
                  {activeSelected.thumbnailUrl ? (<img src={activeSelected.thumbnailUrl} alt={activeSelected.name} className="h-full w-full object-cover" />) : (<div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-slate-400">
                      <ImageOff className="h-6 w-6" />
                      <span className="text-xs font-medium">Belum ada foto</span>
                    </div>)}
                </div>

                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold leading-snug text-[#0d1b2e]">
                      {activeSelected.name}
                    </h3>
                    <StatusIndicator status={activeSelected.condition} className="mt-0.5 shrink-0" />
                  </div>
                  <p className="flex items-start gap-1.5 text-xs text-slate-600">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>
                      {activeSelected.address}, {activeSelected.district}
                    </span>
                  </p>
                </div>

                {isActiveRecurringLocation(activeSelected) && (<div className="flex items-start gap-2.5 rounded-xl bg-amber-50 px-3 py-2.5 text-xs text-amber-800">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <div>
                      <span className="font-semibold text-[#0d1b2e]">Lokasi Masalah Berulang</span>
                      <span className="mt-0.5 block text-[11px] text-amber-700">
                        Tercatat{' '}
                        <span className="font-mono font-semibold tabular-nums text-[#0d1b2e]">
                          {getDamageIncidentCount(activeSelected)}
                        </span>{' '}
                        insiden kerusakan di titik yang sama.
                      </span>
                    </div>
                  </div>)}

                <div className="rounded-xl bg-slate-50 p-3.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="font-semibold uppercase tracking-wide text-slate-500">Catatan Terbaru</span>
                    {latestIncident && (<span className="font-mono tabular-nums">
                        {formatDateId(latestIncident.date)}
                      </span>)}
                  </div>
                  {latestIncident ? (<>
                      <p className="mt-1.5 text-xs font-semibold leading-snug text-[#0d1b2e]">
                        {latestIncident.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {latestIncident.description}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">
                          Status: <strong className="text-[#0d1b2e]">{latestIncident.resolutionStatus}</strong>
                        </span>
                        <span className="font-mono tabular-nums text-slate-500">
                          {activeSelected.incidents.length} riwayat
                        </span>
                      </div>
                    </>) : (<p className="mt-1.5 text-xs text-slate-500">
                      Belum ada catatan insiden untuk lokasi ini.
                    </p>)}
                </div>

                <button type="button" onClick={() => openInfraDetail(activeSelected.id)} className="ct-btn ct-btn-primary w-full">
                  Lihat Detail
                </button>
              </div>) : (<EmptyState icon={MapPin} title="Belum ada lokasi dipilih" description="Reset filter untuk kembali menampilkan daftar infrastruktur." className="m-4 border-0 bg-transparent py-10" action={
                <button type="button" onClick={handleResetFilters} className="ct-btn ct-btn-secondary ct-btn-sm">
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Filter
                </button>
              } />)}
          </Card>

          <Card className="overflow-hidden">
            <button type="button" onClick={() => setShowList((prev) => !prev)} className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-slate-50">
              <span className="text-xs font-bold text-[#0d1b2e]">
                Daftar Titik Terfilter ({filteredItems.length})
              </span>
              <span className="text-[11px] font-semibold text-[#2563eb]">
                {showList ? 'Sembunyikan' : 'Tampilkan'}
              </span>
            </button>

            {showList && (<div className="ct-scroll max-h-60 divide-y divide-slate-100 overflow-y-auto border-t border-slate-100">
                {filteredItems.length > 0 ? (filteredItems.map((item) => {
                const isActive = activeSelected?.id === item.id;
                return (<button key={item.id} type="button" onClick={() => handleSelectLocation(item)} className={`flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left transition-colors ${isActive
                        ? 'bg-blue-50/70'
                        : 'hover:bg-slate-50'}`}>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`h-2 w-2 shrink-0 rounded-full ${getConditionDotColor(item.condition)}`} />
                            <span className="truncate text-xs font-semibold text-[#0d1b2e]">
                              {item.name}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate pl-4 text-[11px] text-slate-500">
                            {item.district}
                          </p>
                        </div>
                        <span className="shrink-0 text-[11px] tabular-nums text-slate-500">
                          {item.incidents.length} catatan
                        </span>
                      </button>);
            })) : (<div className="p-4 text-center text-xs text-slate-500">
                    Tidak ada titik sesuai filter aktif.
                  </div>)}
              </div>)}
          </Card>
        </aside>
      </div>
    </div>);
};
export default InfrastructureMapView;
