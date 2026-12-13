import React, { useMemo, useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { BanjarTileMap } from '../BanjarTileMap';
import { useCivic } from '../../context/CivicContext';
import type { ConditionStatus, InfrastructureItem } from '../../types/civic';
import { CONDITION_STYLES } from './landingUtils';

type FilterStatus = 'Semua' | ConditionStatus;

const CONDITION_FILTERS: {
  value: ConditionStatus;
  label: string;
  dotColor: string;
}[] = [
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

  const countsByCondition = useMemo(() => {
    const counts: Record<ConditionStatus, number> = {
      Baik: 0,
      'Rusak Ringan': 0,
      'Rusak Berat': 0,
    };
    for (const item of items) {
      counts[item.condition] += 1;
    }
    return counts;
  }, [items]);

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
      className="border-y border-slate-200/80 bg-[#F7F8FA] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Unified architectural split frame: quiet neutral chrome, map as the single focal point */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white lg:grid lg:grid-cols-12 lg:divide-x lg:divide-slate-200">
          {/* Left rail: context, real live counts per condition, and primary action */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-[#1D5FD6]" strokeWidth={1.75} aria-hidden="true" />
                <span>Peta Kota Banjar · {items.length} titik terpantau</span>
              </div>

              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#0F2342] sm:text-[28px] sm:leading-[1.2]">
                Pantau kondisi infrastruktur di sekitarmu
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Pilih kondisi di bawah atau klik pin langsung pada peta untuk melihat riwayat
                kerusakan dan status penanganan tiap lokasi.
              </p>

              {/* Interactive filter rows with real counts */}
              <div
                className="mt-6 divide-y divide-slate-100 rounded-xl border border-slate-200/90 bg-white"
                role="group"
                aria-label="Filter kondisi infrastruktur pada peta"
              >
                {CONDITION_FILTERS.map((opt) => {
                  const isActive = statusFilter === opt.value;
                  const count = countsByCondition[opt.value];
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleToggleFilter(opt.value)}
                      aria-pressed={isActive}
                      className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left text-sm transition-colors first:rounded-t-xl last:rounded-b-xl ${
                        isActive
                          ? 'bg-[#F0F6FE] text-[#0F2342] font-semibold'
                          : 'text-slate-700 hover:bg-slate-50 font-medium'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: opt.dotColor }}
                          aria-hidden="true"
                        />
                        <span>{opt.label}</span>
                      </span>
                      <span className="text-xs font-semibold text-slate-500 tabular-nums">
                        {count} lokasi
                      </span>
                    </button>
                  );
                })}
              </div>

              {statusFilter !== 'Semua' && (
                <button
                  type="button"
                  onClick={() => setStatusFilter('Semua')}
                  className="mt-2.5 text-xs font-medium text-[#1D5FD6] hover:text-[#0F2342] transition-colors"
                >
                  Tampilkan semua titik ({items.length})
                </button>
              )}
            </div>

            <div className="mt-8 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={() => navigateToApp('map')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F2342] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#19355F]"
              >
                <span>Buka Peta Lengkap</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right pane: flush full-bleed Esri Kota Banjar map */}
          <div className="relative z-0 isolate border-t border-slate-200 lg:col-span-8 lg:border-t-0">
            <BanjarTileMap
              items={filteredItems}
              selectedId={activeItem?.id}
              onSelect={handleSelectItem}
              zoom={13}
              interactive
              showZoomControls
              className="h-[340px] sm:h-[400px] lg:h-full lg:min-h-[480px] w-full"
            />

            {/* Grounded location preview card docked cleanly at bottom-right */}
            {activeItem && (
              <div className="border-t border-slate-200 bg-white sm:border-t-0 sm:bg-transparent sm:absolute sm:right-4 sm:bottom-4 sm:z-[500] sm:w-[288px]">
                <div className="flex items-center gap-3 p-3 sm:rounded-xl sm:border sm:border-slate-200 sm:bg-white sm:shadow-sm">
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
                    <h3 className="truncate text-sm font-semibold text-[#0F2342]">
                      {activeItem.name}
                    </h3>
                    <p className="truncate text-[11px] text-slate-500">
                      {activeItem.district}
                    </p>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                        <span
                          className={`h-2 w-2 rounded-full ${activeStyle.dot}`}
                          aria-hidden="true"
                        />
                        {activeItem.condition}
                      </span>
                      <button
                        type="button"
                        onClick={() => openInfraDetail(activeItem.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D5FD6] transition-colors hover:text-[#0F2342]"
                      >
                        <span>Detail</span>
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
    </section>
  );
};
