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

  // Starts empty until a manager marks a report as Selesai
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
      {/* Pill Filter Bar (matches Status Laporan Saya style when completed proofs exist) */}
      {completedProofs.length > 0 && (
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Filter kategori bukti penanganan"
            className="flex flex-wrap items-center gap-2"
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
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#0E2F5A] text-white shadow-[0_2px_8px_rgba(14,47,90,0.2)]'
                      : 'bg-[#E9EFF6] text-[#334155] hover:bg-[#DCE6F2] hover:text-[#0B1B31]'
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
            className="w-full rounded-full border border-slate-200/90 bg-white px-4 py-2 text-xs font-medium text-[#0B1B31] shadow-[0_1px_2px_rgba(11,27,49,0.03)] focus:border-[#1D5FD6] focus:outline-none lg:w-56"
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
        <div className="rounded-[18px] border border-slate-200/80 bg-white px-6 py-14 text-center shadow-[0_2px_10px_rgba(11,27,49,0.04)]">
          <h2 className="text-base font-bold text-[#0B1B31]">
            Belum ada bukti penanganan
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-500">
            Dokumentasi sebelum dan sesudah perbaikan akan tampil otomatis di sini setelah laporan
            selesai dikerjakan oleh petugas.
          </p>
        </div>
      ) : filteredProofs.length === 0 ? (
        <div className="rounded-[18px] border border-slate-200/80 bg-white px-6 py-12 text-center shadow-[0_2px_10px_rgba(11,27,49,0.04)]">
          <p className="text-sm font-medium text-slate-600">
            Tidak ada bukti penanganan untuk filter tersebut.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('Semua');
              setSelectedDistrict('Semua');
            }}
            className="mt-3 text-xs font-semibold text-[#1D5FD6] hover:text-[#0B1B31]"
          >
            Tampilkan semua
          </button>
        </div>
      ) : (
        /* Editorial Before/After Showcase */
        <div className="space-y-5">
          {(() => {
            const lead = filteredProofs[0];
            const latestNote = [...lead.incidents]
              .reverse()
              .find((inc) => inc.type === 'Perbaikan' || inc.resolutionStatus === 'Selesai');
            return (
              <article className="overflow-hidden rounded-[18px] border border-slate-200/80 bg-white shadow-[0_2px_10px_rgba(11,27,49,0.04)] lg:grid lg:grid-cols-12">
                <div className="p-4 lg:col-span-7">
                  <BeforeAfterSlider
                    beforeImage={lead.beforePhotoUrl}
                    afterImage={lead.afterPhotoUrl}
                    beforeLabel="Sebelum"
                    afterLabel="Sesudah"
                    resolutionStatus={lead.resolutionStatus}
                    enableInspect
                    inspectTitle={lead.name}
                    className="aspect-[16/10] w-full"
                  />
                </div>

                <div className="flex flex-col justify-between border-t border-slate-100 p-6 lg:col-span-5 lg:border-l lg:border-t-0">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-slate-600">
                        {lead.category}
                      </span>
                      <StatusIndicator status="Selesai" />
                    </div>

                    <h2 className="mt-3 text-xl font-bold tracking-tight text-[#0B1B31]">
                      {lead.name}
                    </h2>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>
                        {lead.address}, {lead.district}
                      </span>
                    </p>
                    <p className="mt-3.5 text-sm leading-relaxed text-slate-600">
                      {latestNote?.description || lead.afterCaption || lead.summary}
                    </p>
                  </div>

                  <p className="mt-6 inline-flex items-center gap-1.5 border-t border-slate-100 pt-4 text-xs tabular-nums text-slate-500">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span>Selesai {formatDateId(lead.lastUpdated)}</span>
                  </p>
                </div>
              </article>
            );
          })()}

          {filteredProofs.length > 1 && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {filteredProofs.slice(1).map((item, idx) => {
                const isWide = idx % 3 === 0;
                const latestNote = [...item.incidents]
                  .reverse()
                  .find((inc) => inc.type === 'Perbaikan' || inc.resolutionStatus === 'Selesai');

                return (
                  <article
                    key={item.id}
                    className={`flex flex-col overflow-hidden rounded-[18px] border border-slate-200/80 bg-white shadow-[0_2px_10px_rgba(11,27,49,0.04)] ${
                      isWide ? 'lg:col-span-7' : 'lg:col-span-5'
                    }`}
                  >
                    <div className="p-4 pb-0">
                      <BeforeAfterSlider
                        beforeImage={item.beforePhotoUrl}
                        afterImage={item.afterPhotoUrl}
                        beforeLabel="Sebelum"
                        afterLabel="Sesudah"
                        resolutionStatus={item.resolutionStatus}
                        enableInspect
                        inspectTitle={item.name}
                        className="aspect-[16/10] w-full"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                          <span className="font-semibold text-slate-600">
                            {item.category}
                          </span>
                          <span className="tabular-nums">{formatDateId(item.lastUpdated)}</span>
                        </div>
                        <h3 className="mt-2.5 text-lg font-bold tracking-tight text-[#0B1B31]">
                          {item.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {item.address}, {item.district}
                        </p>
                        <p className="mt-3 text-sm leading-relaxed text-slate-600">
                          {latestNote?.description || item.afterCaption || item.summary}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default CitizenProofView;
