import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Download, FileSpreadsheet, FileText, Printer, RotateCcw, Search, X, } from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { getDamageIncidentCount, isActiveRecurringLocation, } from '../../data/seedData';
import { StatusIndicator } from '../StatusIndicator';
import { Card, EmptyState, PageHeader } from '../ui';
const CATEGORIES = [
    'Jalan',
    'Jembatan',
    'Drainase',
    'Lampu Jalan',
    'Trotoar',
];
const MONTH_SHORT_ID = {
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
    const parts = iso.split('-');
    if (parts.length !== 3)
        return iso;
    const [year, month, day] = parts;
    return `${Number(day)} ${MONTH_SHORT_ID[month] ?? month} ${year}`;
}
function escapeCsvCell(value) {
    const str = String(value);
    if (/[",\n\r]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}
export function ReportsView() {
    const { items, openInfraDetail, updateInfrastructureManagement } = useCivic();
    const [stage, setStage] = useState('pending');
    const [query, setQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('Semua');
    const [exportOpen, setExportOpen] = useState(false);
    const [feedbackMessage, setFeedbackMessage] = useState(null);
    const exportMenuRef = useRef(null);
    useEffect(() => {
        function handleOutsideClick(event) {
            if (exportMenuRef.current &&
                !exportMenuRef.current.contains(event.target)) {
                setExportOpen(false);
            }
        }
        function handleEscape(event) {
            if (event.key === 'Escape')
                setExportOpen(false);
        }
        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleEscape);
        };
    }, []);
    const stageCounts = useMemo(() => {
        let pending = 0;
        let inProgress = 0;
        let completed = 0;
        for (const item of items) {
            if (item.resolutionStatus === 'Dilaporkan')
                pending += 1;
            else if (item.resolutionStatus === 'Selesai')
                completed += 1;
            else
                inProgress += 1;
        }
        return { pending, inProgress, completed };
    }, [items]);
    const filteredRows = useMemo(() => {
        const q = query.trim().toLowerCase();
        return items
            .filter((item) => {
            if (stage === 'pending' && item.resolutionStatus !== 'Dilaporkan')
                return false;
            if (stage === 'in_progress' &&
                item.resolutionStatus !== 'Diverifikasi' &&
                item.resolutionStatus !== 'Dalam Penanganan') {
                return false;
            }
            if (stage === 'completed' && item.resolutionStatus !== 'Selesai')
                return false;
            if (categoryFilter !== 'Semua' && item.category !== categoryFilter) {
                return false;
            }
            if (q) {
                const matchesName = item.name.toLowerCase().includes(q);
                const matchesAddress = item.address.toLowerCase().includes(q);
                const matchesDistrict = item.district.toLowerCase().includes(q);
                const matchesCategory = item.category.toLowerCase().includes(q);
                if (!matchesName && !matchesAddress && !matchesDistrict && !matchesCategory) {
                    return false;
                }
            }
            return true;
        })
            .sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated));
    }, [items, stage, query, categoryFilter]);
    const hasActiveFilter = query.trim().length > 0 || categoryFilter !== 'Semua';
    const handleResetFilters = () => {
        setQuery('');
        setCategoryFilter('Semua');
    };
    const showNotice = (msg) => {
        setFeedbackMessage(msg);
        window.setTimeout(() => setFeedbackMessage(null), 3500);
    };
    const handleQuickVerify = (infraId, infraName) => {
        updateInfrastructureManagement(infraId, {
            resolutionStatus: 'Diverifikasi',
            managementNote: 'Laporan diverifikasi oleh pengelola dan masuk antrean penanganan.',
        });
        showNotice(`${infraName} berhasil diverifikasi dan dipindahkan ke tab Sedang Diproses.`);
    };
    const handlePrint = () => {
        setExportOpen(false);
        window.print();
    };
    const handleDownloadCsv = () => {
        setExportOpen(false);
        if (filteredRows.length === 0)
            return;
        const headers = [
            'No',
            'Nama Infrastruktur',
            'Kategori',
            'Alamat',
            'Kecamatan',
            'Kondisi',
            'Status Penanganan',
            'Jumlah Insiden',
            'Jumlah Kerusakan',
            'Masalah Berulang Aktif',
            'Pembaruan Terakhir',
        ];
        const csvRows = [
            headers.map(escapeCsvCell).join(','),
            ...filteredRows.map((item, idx) => [
                idx + 1,
                item.name,
                item.category,
                item.address,
                item.district,
                item.condition,
                item.resolutionStatus,
                item.incidents.length,
                getDamageIncidentCount(item),
                isActiveRecurringLocation(item) ? 'Ya' : 'Tidak',
                item.lastUpdated,
            ]
                .map(escapeCsvCell)
                .join(',')),
        ];
        const bom = '\uFEFF';
        const blob = new Blob([bom + csvRows.join('\r\n')], {
            type: 'text/csv;charset=utf-8;',
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `civictrace-laporan-${stage}-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showNotice(`Berhasil mengunduh ${filteredRows.length} data laporan ke format CSV.`);
    };
    const stageMeta = {
        pending: {
            label: 'Belum Diverifikasi',
            description: 'Laporan warga baru yang menunggu pengecekan dan verifikasi petugas.',
        },
        in_progress: {
            label: 'Sedang Diproses',
            description: 'Laporan terverifikasi dan pekerjaan yang sedang ditangani di lapangan.',
        },
        completed: {
            label: 'Selesai',
            description: 'Arsip lokasi yang penanganannya telah tuntas.',
        },
    };
    return (<div className="space-y-5">
      <div className="hidden print-only mb-4 border-b border-slate-300 pb-4">
        <div className="flex items-baseline justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              CivicTrace | Antrean & Laporan Pengelola Kota Banjar
            </p>
            <h1 className="mt-1 text-xl font-bold text-[#0b1b31]">
              Daftar Laporan: {stageMeta[stage].label}
            </h1>
          </div>
          <p className="text-xs text-slate-600 tabular-nums">
            Dicetak: {formatDateId(new Date().toISOString().slice(0, 10))}
          </p>
        </div>
      </div>

      <PageHeader
        className="no-print"
        eyebrow="Pengelola"
        title="Antrean & Laporan"
        description="Kelola laporan masuk secara terpisah berdasarkan tahap penanganannya."
        actions={<div className="relative" ref={exportMenuRef}>
            <button type="button" onClick={() => setExportOpen((prev) => !prev)} aria-expanded={exportOpen} aria-haspopup="menu" className="ct-btn ct-btn-primary ct-btn-sm">
              <Download className="h-4 w-4"/>
              Export
              <ChevronDown className={`h-4 w-4 transition-transform ${exportOpen ? 'rotate-180' : ''}`}/>
            </button>

            {exportOpen && (<div role="menu" className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                <button type="button" role="menuitem" onClick={handlePrint} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-[#0d1b2e] transition-colors hover:bg-slate-50">
                  <Printer className="h-4 w-4 text-slate-500"/>
                  <span>Cetak / PDF</span>
                </button>
                <button type="button" role="menuitem" onClick={handleDownloadCsv} disabled={filteredRows.length === 0} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-[#0d1b2e] transition-colors hover:bg-slate-50 disabled:opacity-50">
                  <FileSpreadsheet className="h-4 w-4 text-emerald-600"/>
                  <span>Unduh CSV ({filteredRows.length})</span>
                </button>
              </div>)}
          </div>}
      />

      <div className="no-print flex w-full gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-1 ct-scroll sm:w-fit" role="tablist" aria-label="Tahap antrean laporan">
        {[
            { key: 'pending', label: 'Belum Diverifikasi', count: stageCounts.pending },
            { key: 'in_progress', label: 'Sedang Diproses', count: stageCounts.inProgress },
            { key: 'completed', label: 'Selesai', count: stageCounts.completed },
        ].map((tab) => {
            const active = stage === tab.key;
            return (<button key={tab.key} type="button" role="tab" aria-selected={active} onClick={() => setStage(tab.key)} className={`inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-colors sm:flex-none ${active
                    ? 'bg-white text-[#0d1b2e] shadow-xs ring-1 ring-slate-200'
                    : 'text-slate-500 hover:text-[#0d1b2e]'}`}>
                <span>{tab.label}</span>
                <span className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${active
                    ? 'bg-blue-50 text-[#2563eb]'
                    : 'bg-slate-200 text-slate-600'}`}>
                  {tab.count}
                </span>
              </button>);
        })}
      </div>

      {feedbackMessage && (<div role="status" className="no-print flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          <span className="inline-flex items-center gap-2">
            <Check className="h-4 w-4 shrink-0 text-emerald-600"/>
            <span>{feedbackMessage}</span>
          </span>
          <button type="button" onClick={() => setFeedbackMessage(null)} aria-label="Tutup notifikasi" className="text-emerald-600 transition-colors hover:text-emerald-800">
            <X className="h-4 w-4"/>
          </button>
        </div>)}

      <Card className="no-print p-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-medium text-slate-500">{stageMeta[stage].description}</p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-60">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"/>
              <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari lokasi..." aria-label="Cari lokasi" className="ct-input pl-9"/>
            </div>

            <div className="flex items-center gap-2">
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} aria-label="Filter kategori" className="ct-select min-w-0 flex-1 sm:flex-none sm:w-44">
                <option value="Semua">Semua Kategori</option>
                {CATEGORIES.map((cat) => (<option key={cat} value={cat}>
                    {cat}
                  </option>))}
              </select>

              {hasActiveFilter && (<button type="button" onClick={handleResetFilters} aria-label="Reset filter" className="ct-btn ct-btn-secondary ct-btn-sm shrink-0 !px-2.5">
                  <RotateCcw className="h-4 w-4"/>
                </button>)}
            </div>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        {filteredRows.length === 0 ? (<EmptyState icon={FileText} title={`Tidak ada laporan pada tahap ${stageMeta[stage].label}`} description={hasActiveFilter
                ? 'Coba ubah kata kunci pencarian atau pilih kategori lain.'
                : 'Semua laporan pada tahap ini sudah diproses.'} action={hasActiveFilter ? (<button type="button" onClick={handleResetFilters} className="ct-btn ct-btn-secondary ct-btn-sm">
                  Reset Filter
                </button>) : null} className="border-0 bg-transparent py-14"/>) : (<div className="overflow-x-auto ct-scroll">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="w-[30%] px-4 py-3">Lokasi Infrastruktur</th>
                  <th className="w-[13%] px-4 py-3">Kategori</th>
                  <th className="w-[15%] px-4 py-3">Kondisi</th>
                  <th className="w-[16%] px-4 py-3">Tahap</th>
                  <th className="w-[12%] px-4 py-3">Pembaruan</th>
                  <th className="no-print w-[14%] px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredRows.map((item) => {
                const activeRecurring = isActiveRecurringLocation(item);
                return (<tr key={item.id} className="transition-colors hover:bg-slate-50/70">
                      <td className="align-middle px-4 py-3">
                        <p className="font-semibold leading-snug text-[#0d1b2e]">
                          {item.name}
                        </p>
                        <p className="mt-0.5 max-w-[260px] truncate text-xs text-slate-500">
                          {item.district} · {item.incidents.length} catatan
                          {activeRecurring ? ' · Berulang' : ''}
                        </p>
                      </td>
                      <td className="align-middle px-4 py-3 text-xs font-medium text-slate-600">
                        {item.category}
                      </td>
                      <td className="align-middle px-4 py-3">
                        <StatusIndicator status={item.condition} subtle/>
                      </td>
                      <td className="align-middle px-4 py-3">
                        <StatusIndicator status={item.resolutionStatus}/>
                      </td>
                      <td className="align-middle whitespace-nowrap px-4 py-3 text-xs text-slate-500 tabular-nums">
                        {formatDateId(item.lastUpdated)}
                      </td>
                      <td className="no-print align-middle whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          {stage === 'pending' && (<button type="button" onClick={() => handleQuickVerify(item.id, item.name)} className="ct-btn ct-btn-primary ct-btn-sm">
                              Verifikasi
                            </button>)}
                          <button type="button" onClick={() => openInfraDetail(item.id)} className="ct-btn ct-btn-secondary ct-btn-sm">
                            {stage === 'completed' ? 'Lihat' : 'Kelola'}
                          </button>
                        </div>
                      </td>
                    </tr>);
            })}
              </tbody>
            </table>
          </div>)}
      </Card>
    </div>);
}
export default ReportsView;
