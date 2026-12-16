import React, { useMemo, useState } from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { BANJAR_DISTRICTS } from '../../data/seedData';
import { BeforeAfterSlider } from '../BeforeAfterSlider';
import { StatusIndicator } from '../StatusIndicator';

const ALL_CATEGORIES = ['Semua', 'Jalan', 'Jembatan', 'Drainase', 'Lampu Jalan', 'Trotoar'];

const MONTH_ID = {
  '01': 'Jan',
  '02': 'Feb',
  '03': 'Mar',
  '04': 'Apr',
  '05': 'Mei',
  '06': 'Jun',
  '07': 'Jul',
  '08': 'Agu',
  '09': 'Sep',
  '10': 'Okt',
  '11': 'Nov',
  '12': 'Des',
};

function formatDateId(iso) {
  if (!iso) return '-';
  const parts = iso.slice(0, 10).split('-');
  if (parts.length !== 3) return iso;
  return `${Number(parts[2])} ${MONTH_ID[parts[1]] ?? parts[1]} ${parts[0]}`;
}

export function CitizenProofView() {
  const { items, verifiedProofIds } = useCivic();
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [selectedDistrict, setSelectedDistrict] = useState('Semua');

  // Hanya menampilkan laporan yang statusnya sudah benar-benar Selesai
  const completedProofs = useMemo(() => {
    const allowedSet = new Set(verifiedProofIds);
    return items
      .filter((item) => allowedSet.has(item.id) && item.resolutionStatus === 'Selesai')
      .sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated));
  }, [items, verifiedProofIds]);

  const filteredProofs = useMemo(() => {
    return completedProofs.filter((item) => {
      const catOk = selectedCategory === 'Semua' || item.category === selectedCategory;
      const distOk = selectedDistrict === 'Semua' || item.district === selectedDistrict;
      return catOk && distOk;
    });
  }, [completedProofs, selectedCategory, selectedDistrict]);

  return (
    <div className="w-full space-y-5 pb-12">
      {/* Clean Unified Filter Bar */}
      {completedProofs.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 lg:flex-row lg:items-center lg:justify-between sm:p-4">
          <div
            role="tablist"
            aria-label="Filter kategori bukti penanganan"
            className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200/90 bg-[#F4F6F9] p-1"
          >
            {ALL_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-md px-3 py-1.5 text-xs transition-colors ${
                    isActive
                      ? 'bg-white font-semibold text-[#0B1B31] ring-1 ring-slate-200/90 shadow-[0_1px_2px_rgba(11,27,49,0.06)]'
                      : 'font-medium text-slate-500 hover:text-[#0B1B31]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <select
            aria-label="Filter kecamatan"
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="ct-select !py-2 !text-xs lg:w-52"
          >
            <option value="Semua">Semua Kecamatan</option>
            {BANJAR_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Clean Minimal Empty State */}
      {completedProofs.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/90 bg-white px-6 py-14 text-center">
          <h2 className="text-base font-semibold text-[#0B1B31]">
            Belum ada bukti penanganan
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-500">
            Dokumentasi sebelum dan sesudah perbaikan akan tampil otomatis di sini setelah laporan
            selesai dikerjakan oleh petugas.
          </p>
        </div>
      ) : filteredProofs.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/90 bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-600">
            Tidak ada bukti penanganan untuk filter tersebut.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('Semua');
              setSelectedDistrict('Semua');
            }}
            className="mt-3 text-xs font-semibold text-[#0E2F5A] hover:underline"
          >
            Tampilkan semua
          </button>
        </div>
      ) : (
        /* Consistent 3-Per-Row Card Grid — Completed Proofs Only */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredProofs.map((item) => {
            const latestNote = [...item.incidents]
              .reverse()
              .find((inc) => inc.type === 'Perbaikan' || inc.resolutionStatus === 'Selesai');

            return (
              <article
                key={item.id}
                className="flex flex-col rounded-2xl border border-slate-200/90 bg-white transition-colors hover:border-slate-300"
              >
                {/* Clean 16:10 Interactive Before/After Header */}
                <BeforeAfterSlider
                  beforeImage={item.beforePhotoUrl}
                  afterImage={item.afterPhotoUrl}
                  beforeLabel="Sebelum"
                  afterLabel="Sesudah"
                  resolutionStatus={item.resolutionStatus}
                  minimal
                  enableInspect
                  inspectTitle={item.name}
                  className="aspect-[16/10] rounded-b-none rounded-t-2xl border-0 border-b border-slate-100 shadow-none"
                />

                {/* Structured Body with Bottom-Locked Location */}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <StatusIndicator status="Selesai" />
                    <span className="text-xs font-medium text-slate-500">{item.category}</span>
                  </div>

                  <h3 className="mt-3 line-clamp-2 text-[15.5px] font-semibold leading-snug text-[#0B1B31]">
                    {item.name}
                  </h3>

                  <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-slate-500">
                    {latestNote?.description || item.afterCaption || item.summary}
                  </p>

                  <div className="mt-auto pt-4">
                    <div className="flex items-start gap-2 border-t border-slate-100 pt-3.5 text-xs">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#0B1B31]">{item.address}</p>
                        <p className="truncate text-[11.5px] text-slate-500">{item.district}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Clean Card Footer */}
                <div className="flex items-center justify-between gap-2 rounded-b-2xl border-t border-slate-100 bg-[#FAFBFD] px-5 py-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span>Selesai {formatDateId(item.lastUpdated)}</span>
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default CitizenProofView;
