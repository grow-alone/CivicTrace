import React, { useMemo } from 'react';
import { BanjarTileMap } from '../BanjarTileMap';
import { useCivic } from '../../context/CivicContext';
import { Eyebrow } from '../ui';
import { MapExplorerBackground } from './MapExplorerBackground';
import './mapExplorer.css';

const LEGEND = [
  { label: 'Baik', color: '#16A36A' },
  { label: 'Rusak ringan', color: '#F59E0B' },
  { label: 'Rusak berat', color: '#EF4444' },
];

const PREVIEW_IDS = [
  'infra-jalan-nasional',
  'infra-jembatan-citarum',
  'infra-jalan-merdeka',
  'infra-trotoar-sudirman',
  'infra-drainase-diponegoro',
];

const LANDING_PREVIEW_FALLBACK = [
  {
    id: 'infra-jalan-nasional',
    name: 'Jalan Raya Nasional',
    category: 'Jalan',
    address: 'Jl. Raya Nasional KM 14',
    district: 'Kecamatan Purwaharja',
    lat: -7.3595,
    lng: 108.5236,
    condition: 'Rusak Berat',
    resolutionStatus: 'Dilaporkan',
    lastUpdated: '2026-03-21',
    incidents: [],
  },
  {
    id: 'infra-jembatan-citarum',
    name: 'Jembatan Citarum Barat',
    category: 'Jembatan',
    address: 'Jl. Brigjen M. Isa',
    district: 'Kecamatan Purwaharja',
    lat: -7.3629,
    lng: 108.5304,
    condition: 'Baik',
    resolutionStatus: 'Selesai',
    lastUpdated: '2026-02-06',
    incidents: [],
  },
  {
    id: 'infra-jalan-merdeka',
    name: 'Jalan Merdeka',
    category: 'Jalan',
    address: 'Jl. Merdeka No. 42',
    district: 'Kecamatan Banjar',
    lat: -7.3682,
    lng: 108.5398,
    condition: 'Baik',
    resolutionStatus: 'Selesai',
    lastUpdated: '2026-02-12',
    incidents: [],
  },
  {
    id: 'infra-trotoar-sudirman',
    name: 'Trotoar Sudirman',
    category: 'Trotoar',
    address: 'Jl. Jenderal Sudirman',
    district: 'Kecamatan Pataruman',
    lat: -7.3741,
    lng: 108.5458,
    condition: 'Rusak Ringan',
    resolutionStatus: 'Dilaporkan',
    lastUpdated: '2026-03-18',
    incidents: [],
  },
  {
    id: 'infra-drainase-diponegoro',
    name: 'Drainase Diponegoro',
    category: 'Drainase',
    address: 'Jl. Diponegoro Timur',
    district: 'Kecamatan Langensari',
    lat: -7.3792,
    lng: 108.5542,
    condition: 'Rusak Berat',
    resolutionStatus: 'Dilaporkan',
    lastUpdated: '2026-03-19',
    incidents: [],
  },
];

export const MapExplorerSection = () => {
  const { items, navigateToApp, openInfraDetail } = useCivic();

  const previewItems = useMemo(() => {
    if (items.length === 0) return LANDING_PREVIEW_FALLBACK;
    const byId = new Map(items.map((item) => [item.id, item]));
    const curated = PREVIEW_IDS.map((id) => byId.get(id)).filter(Boolean);
    return curated.length >= 4 ? curated : items.slice(0, 6);
  }, [items]);

  const handleSelectPreview = (item) => {
    if (items.some((entry) => entry.id === item.id)) {
      openInfraDetail(item.id);
    } else {
      navigateToApp('map');
    }
  };

  return (
    <section
      id="jelajahi-peta"
      aria-labelledby="jelajahi-peta-title"
      className="ct-map-section scroll-mt-20"
    >
      <MapExplorerBackground />

      <div className="ct-container relative z-10">
        <div className="flex flex-col items-center gap-10 text-center">
          <div className="w-full max-w-[60rem]">
            <Eyebrow className="text-[#1677F2] whitespace-nowrap">Jelajahi Peta</Eyebrow>

            <h2
              id="jelajahi-peta-title"
              className="mt-5 whitespace-nowrap text-[31px] font-extrabold leading-[1.08] tracking-[-0.035em] text-[#102A4C] sm:text-[40px] md:text-[30px] lg:text-[52px]"
            >
              Temukan Kondisi Infrastruktur di Sekitarmu
            </h2>

            <p className="mt-6 text-[15.5px] leading-[1.75] text-slate-600 sm:text-base">
              Akses peta interaktif untuk melihat kondisi infrastruktur, riwayat kerusakan, dan
              status terkini di berbagai lokasi.
            </p>
          </div>

          <div className="relative w-full max-w-[1390px]">
            <div className="ct-map-frame">
              <div className="ct-map-canvas">
                <BanjarTileMap
                  items={previewItems}
                  zoom={13}
                  interactive
                  showZoomControls
                  zoomControlClassName="ct-map-zoom"
                  onSelect={handleSelectPreview}
                  className="h-full w-full"
                />

                <div className="ct-map-vignette" aria-hidden="true" />

                <ul className="ct-map-legend" aria-label="Keterangan warna penanda kondisi">
                  {LEGEND.map((entry) => (
                    <li key={entry.label} className="ct-map-legend__item">
                      <span
                        className="ct-map-legend__dot"
                        style={{ backgroundColor: entry.color }}
                        aria-hidden="true"
                      />
                      {entry.label}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MapExplorerSection;
