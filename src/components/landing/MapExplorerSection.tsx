import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { BanjarTileMap } from '../BanjarTileMap';
import { useCivic } from '../../context/CivicContext';
import type { ConditionStatus, InfrastructureItem } from '../../types/civic';
import { CONDITION_STYLES } from './landingUtils';

type FilterStatus = 'Semua' | ConditionStatus;

const LEGEND_ITEMS: { value: ConditionStatus; label: string; dotColor: string }[] = [
  { value: 'Baik', label: 'Baik', dotColor: '#16A34A' },
  { value: 'Rusak Ringan', label: 'Rusak Ringan', dotColor: '#F59E0B' },
  { value: 'Rusak Berat', label: 'Rusak Berat', dotColor: '#EF4444' },
];

export const MapExplorerSection: React.FC = () => {
  const { items, navigateToApp, openInfraDetail } = useCivic();

  const defaultMapItem = useMemo(
    () =>
      items.find((i) => i.id === 'infra-jalan-merdeka') ??
      items.find((i) => i.condition === 'Baik') ??
      items[0],
    [items]
  );

  const [statusFilter, setStatusFilter] = useState<FilterStatus>('Semua');
  const [selectedId, setSelectedId] = useState<string>(defaultMapItem?.id ?? '');

  const filteredItems = useMemo(
    () =>
      statusFilter === 'Semua'
        ? items
        : items.filter((item) => item.condition === statusFilter),
    [items, statusFilter]
  );

  const activeItem = useMemo(() => {
    const found = filteredItems.find((item) => item.id === selectedId);
    return found ?? filteredItems[0] ?? defaultMapItem;
  }, [filteredItems, selectedId, defaultMapItem]);

  const handleToggleFilter = (status: ConditionStatus) => {
    const nextFilter: FilterStatus = statusFilter === status ? 'Semua' : status;
    setStatusFilter(nextFilter);
    const matching =
      nextFilter === 'Semua' ? items : items.filter((item) => item.condition === nextFilter);
    if (matching.length > 0 && !matching.some((item) => item.id === selectedId)) {
      setSelectedId(matching[0].id);
    }
  };

  const handleSelectItem = (item: InfrastructureItem) => {
    setSelectedId(item.id);
  };

  const activeStyle = activeItem ? CONDITION_STYLES[activeItem.condition] : CONDITION_STYLES.Baik;

  return (
    <section
      id="jelajahi-peta"
      className="relative overflow-hidden bg-gradient-to-br from-[#EFF5FD] via-[#EBF3FC] to-[#E3EEFB] py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2.5">
              <span className="h-0.5 w-7 rounded-full bg-[#2563EB]" aria-hidden="true" />
              <span className="text-xs font-bold tracking-[0.14em] text-[#2563EB] uppercase">
                JELAJAHI PETA
              </span>
            </div>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#112240] sm:text-[36px] sm:leading-[1.15]">
              Temukan Kondisi Infrastruktur di Sekitarmu
            </h2>

            <p className="mt-4 text-[15px] leading-relaxed text-[#475569]">
              Akses peta interaktif untuk melihat kondisi infrastruktur, riwayat kerusakan,
              dan status terkini di berbagai lokasi.
            </p>

            <div className="mt-7">
              <button
                type="button"
                onClick={() => navigateToApp('map')}
                className="inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#2563EB]/20 transition-colors hover:bg-[#1D4ED8]"
              >
                Jelajahi Peta Sekarang
                <ArrowRight className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              </button>
            </div>

            {/* Minimal inline legend row (zero pill borders) */}
            <div
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2"
              role="group"
              aria-label="Filter status kondisi infrastruktur"
            >
              {LEGEND_ITEMS.map((opt) => {
                const isActive = statusFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleToggleFilter(opt.value)}
                    aria-pressed={isActive}
                    className={`inline-flex items-center gap-2 border-b-2 pb-1 text-sm transition-colors ${
                      isActive
                        ? 'border-[#112240] font-semibold text-[#112240]'
                        : 'border-transparent font-medium text-slate-600 hover:text-[#112240]'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: opt.dotColor }}
                      aria-hidden="true"
                    />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right column: Crisp white-bezel interactive map frame */}
          <div className="lg:col-span-7">
            <div className="rounded-[20px] bg-white p-1.5 shadow-[0_18px_46px_rgba(15,35,66,0.11)] ring-1 ring-slate-200/75">
              <div className="relative z-0 isolate overflow-hidden rounded-[15px]">
                <BanjarTileMap
                  items={filteredItems}
                  selectedId={activeItem?.id}
                  onSelect={handleSelectItem}
                  zoom={13}
                  interactive
                  showZoomControls
                  className="h-[300px] sm:h-[360px] lg:h-[395px] w-full"
                />

                {/* Compact location card (below map on narrow mobile, floating overlay on sm+) */}
                {activeItem && (
                  <div className="border-t border-slate-100 bg-white sm:border-t-0 sm:bg-transparent sm:absolute sm:right-3.5 sm:bottom-3.5 sm:z-[500] sm:w-[272px]">
                    <div className="flex items-center gap-3 p-3 sm:rounded-xl sm:border sm:border-slate-200/80 sm:bg-white/98 sm:shadow-[0_10px_28px_rgba(15,35,66,0.14)]">
                      {activeItem.thumbnailUrl ? (
                        <img
                          src={activeItem.thumbnailUrl}
                          alt={`Foto kondisi ${activeItem.name}`}
                          className="h-14 w-16 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-16 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[10px] font-medium text-slate-500">
                          Tanpa foto
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-bold text-[#112240]">
                          {activeItem.name}
                        </h3>
                        <span className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#475569]">
                          <span
                            className={`h-2 w-2 rounded-full ${activeStyle.dot}`}
                            aria-hidden="true"
                          />
                          {activeItem.condition}
                        </span>
                        <div className="mt-1.5">
                          <button
                            type="button"
                            onClick={() => openInfraDetail(activeItem.id)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] transition-colors hover:text-[#112240]"
                          >
                            <span>Lihat Detail</span>
                            <ArrowRight className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
