import React from 'react';
import { BanjarTileMap } from '../BanjarTileMap';
import { useCivic } from '../../context/CivicContext';
import { Eyebrow } from '../ui';
import { MapExplorerBackground } from './MapExplorerBackground';
import { PublicExplorationPanel } from './PublicExplorationPanel';
import './mapExplorer.css';

const LEGEND = [
  { label: 'Baik', color: '#16A36A' },
  { label: 'Rusak ringan', color: '#F59E0B' },
  { label: 'Rusak berat', color: '#EF4444' },
];

export const MapExplorerSection = () => {
  const { items, openInfraDetail } = useCivic();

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

            <h2
              id="jelajahi-peta-title"
              className="mt-5 text-[28px] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#102A4C] sm:text-[34px] lg:whitespace-nowrap lg:text-[clamp(30px,3.15vw,40px)]"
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
                  items={items}
                  zoom={13}
                  interactive
                  showZoomControls
                  zoomControlClassName="ct-map-zoom"
                  onSelect={(item) => openInfraDetail(item.id)}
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

          <PublicExplorationPanel />
        </div>
      </div>
    </section>
  );
};

export default MapExplorerSection;
