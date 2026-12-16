import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Edit3,
  ImageOff,
  Layers,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Wrench,
} from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { BANJAR_DISTRICTS, isWithinBanjarBounds } from '../../data/seedData';
import { Card, EmptyState } from '../ui';
import { ActionTooltip, Modal, ReportStatusBadge, formatDateId } from './adminUi';
import { ReportHandlingModal } from './ReportHandlingModal';
import { cn } from '../../utils/cn';

const CONDITIONS = ['Baik', 'Rusak Ringan', 'Rusak Berat'];

export const AdminInfrastructureView = () => {
  const {
    items,
    reports,
    authUser,
    categories,
    updateInfrastructureDetails,
    addInfrastructureLocation,
    deleteInfrastructureLocation,
    handleReport,
    setActiveTab,
    addCategory,
    renameCategory,
    deleteCategory,
  } = useCivic();

  const [tab, setTab] = useState('locations'); // 'locations' | 'categories'
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Semua');
  const [conditionFilter, setConditionFilter] = useState('Semua');
  const [notice, setNotice] = useState('');
  const [errorBanner, setErrorBanner] = useState('');
  const [handlingReport, setHandlingReport] = useState(null);

  // Location modal state
  const [editingInfra, setEditingInfra] = useState(null); // null | 'new' | infra object
  const [formState, setFormState] = useState({
    name: '',
    address: '',
    district: BANJAR_DISTRICTS[0],
    category: categories[0] || 'Jalan',
    condition: 'Rusak Ringan',
    lat: '-7.3700',
    lng: '108.5350',
    summary: '',
  });
  const [formError, setFormError] = useState('');

  // Category state
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategory, setEditingCategory] = useState(null);
  const [editingCategoryValue, setEditingCategoryValue] = useState('');

  // Only show verified citizen reports (Diverifikasi / Dalam Penanganan / Selesai) or manual admin-added locations
  const verifiedItems = useMemo(
    () =>
      items.filter((item) => {
        const incidents = Array.isArray(item.incidents) ? item.incidents : [];
        if (incidents.length === 0) return true;
        return (
          item.resolutionStatus === 'Diverifikasi' ||
          item.resolutionStatus === 'Dalam Penanganan' ||
          item.resolutionStatus === 'Selesai'
        );
      }),
    [items],
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return verifiedItems.filter((item) => {
      if (categoryFilter !== 'Semua' && item.category !== categoryFilter) return false;
      if (conditionFilter !== 'Semua' && item.condition !== conditionFilter) return false;
      if (q) {
        const hay = `${item.name} ${item.address} ${item.district} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [verifiedItems, query, categoryFilter, conditionFilter]);

  const showNotice = (msg) => {
    setErrorBanner('');
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 4000);
  };

  const openNewLocationModal = () => {
    setEditingInfra('new');
    setFormState({
      name: '',
      address: '',
      district: BANJAR_DISTRICTS[0],
      category: categories[0] || 'Jalan',
      condition: 'Rusak Ringan',
      lat: '-7.3705',
      lng: '108.5365',
      summary: '',
    });
    setFormError('');
  };

  const openEditLocationModal = (item) => {
    if (Array.isArray(item.incidents) && item.incidents.length > 0) {
      setErrorBanner('Laporan dari warga tidak dapat diedit isinya. Gunakan tombol Status & Bukti untuk memperbarui progres penanganan.');
      return;
    }
    setEditingInfra(item);
    setFormState({
      name: item.name,
      address: item.address,
      district: item.district,
      category: item.category,
      condition: item.condition,
      lat: String(item.lat),
      lng: String(item.lng),
      summary: item.summary || '',
    });
    setFormError('');
  };

  const handleSaveLocation = (event) => {
    event.preventDefault();
    const latNum = Number(formState.lat);
    const lngNum = Number(formState.lng);
    if (!formState.name.trim() || !formState.address.trim()) {
      setFormError('Nama lokasi dan alamat wajib diisi.');
      return;
    }
    if (!isWithinBanjarBounds(latNum, lngNum)) {
      setFormError('Koordinat harus berada di dalam wilayah Kota Banjar (Lat -7.435 s/d -7.315, Lng 108.485 s/d 108.620).');
      return;
    }

    if (editingInfra === 'new') {
      addInfrastructureLocation({
        name: formState.name,
        address: formState.address,
        district: formState.district,
        category: formState.category,
        condition: formState.condition,
        lat: latNum,
        lng: lngNum,
        summary: formState.summary,
      });
      showNotice(`Lokasi infrastruktur "${formState.name.trim()}" berhasil ditambahkan.`);
    } else if (editingInfra) {
      updateInfrastructureDetails(editingInfra.id, {
        name: formState.name.trim(),
        address: formState.address.trim(),
        district: formState.district,
        category: formState.category,
        condition: formState.condition,
        lat: latNum,
        lng: lngNum,
        summary: formState.summary.trim(),
      });
      showNotice(`Data infrastruktur "${formState.name.trim()}" berhasil diperbarui.`);
    }
    setEditingInfra(null);
  };

  const handleQuickConditionChange = (infra, nextCondition) => {
    updateInfrastructureDetails(infra.id, { condition: nextCondition });
    showNotice(`Kondisi "${infra.name}" diperbarui menjadi ${nextCondition}.`);
  };

  const handleDeleteLocation = (infra) => {
    if (infra.incidents.length > 0) {
      setErrorBanner(`Lokasi "${infra.name}" memiliki ${infra.incidents.length} riwayat laporan dan tidak disarankan dihapus agar histori warga tetap terjaga.`);
      return;
    }
    deleteInfrastructureLocation(infra.id);
    showNotice(`Lokasi "${infra.name}" dihapus dari daftar infrastruktur.`);
  };

  const handleAddCategory = (event) => {
    event.preventDefault();
    const res = addCategory(newCategoryName);
    if (!res.ok) {
      setErrorBanner(res.error);
      return;
    }
    setNewCategoryName('');
    showNotice('Kategori kerusakan baru berhasil ditambahkan.');
  };

  const handleSaveCategoryRename = (oldName) => {
    const res = renameCategory(oldName, editingCategoryValue);
    if (!res.ok) {
      setErrorBanner(res.error);
      return;
    }
    setEditingCategory(null);
    setEditingCategoryValue('');
    showNotice(`Kategori "${oldName}" berhasil diperbarui.`);
  };

  const handleDeleteCategory = (cat) => {
    const res = deleteCategory(cat);
    if (!res.ok) {
      setErrorBanner(res.error);
      return;
    }
    showNotice(`Kategori "${cat}" dihapus.`);
  };

  return (
    <div className="space-y-5">
      {notice && (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{notice}</span>
        </div>
      )}

      {errorBanner && (
        <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span>{errorBanner}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="ct-scroll inline-flex max-w-full overflow-x-auto whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => setTab('locations')}
            className={cn(
              'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors',
              tab === 'locations'
                ? 'bg-white text-[#0d1b2e] shadow-xs ring-1 ring-slate-200'
                : 'text-slate-500 hover:text-[#0d1b2e]',
            )}
          >
            <Database className="h-3.5 w-3.5" />
            Data Lokasi &amp; Kondisi Jalan ({verifiedItems.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('categories')}
            className={cn(
              'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors',
              tab === 'categories'
                ? 'bg-white text-[#0d1b2e] shadow-xs ring-1 ring-slate-200'
                : 'text-slate-500 hover:text-[#0d1b2e]',
            )}
          >
            <Layers className="h-3.5 w-3.5" />
            Kategori Kerusakan ({categories.length})
          </button>
        </div>

        <button type="button" onClick={openNewLocationModal} className="ct-btn ct-btn-primary ct-btn-sm">
          <Plus className="h-4 w-4" />
          Tambah Lokasi
        </button>
      </div>

      {tab === 'locations' ? (
        <>
          <Card className="p-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="relative md:col-span-6">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari nama jalan, alamat, atau kecamatan..."
                  aria-label="Cari lokasi infrastruktur"
                  className="ct-input pl-9"
                />
              </div>
              <div className="md:col-span-3">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  aria-label="Filter kategori"
                  className="ct-select"
                >
                  <option value="Semua">Kategori: Semua</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-3">
                <select
                  value={conditionFilter}
                  onChange={(e) => setConditionFilter(e.target.value)}
                  aria-label="Filter kondisi jalan"
                  className="ct-select"
                >
                  <option value="Semua">Kondisi: Semua</option>
                  {CONDITIONS.map((cond) => (
                    <option key={cond} value={cond}>
                      {cond}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Card>

          {filteredItems.length === 0 ? (
            <Card>
              <EmptyState
                icon={MapPin}
                title="Tidak ada lokasi infrastruktur cocok"
                description="Sesuaikan filter atau tambahkan lokasi jalan baru."
                className="border-0 bg-transparent py-12"
              />
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredItems.map((infra) => {
                const photoUrl = infra.afterPhotoUrl || infra.thumbnailUrl || infra.beforePhotoUrl;
                const incidentCount = Array.isArray(infra.incidents) ? infra.incidents.length : 0;
                const isCitizenReported = incidentCount > 0;
                const latestIncident = isCitizenReported
                  ? infra.incidents[infra.incidents.length - 1]
                  : null;
                const latestReport = isCitizenReported
                  ? reports.find(
                      (r) =>
                        r.infraId === infra.id &&
                        (!latestIncident || r.id === latestIncident.id),
                    ) || reports.find((r) => r.infraId === infra.id)
                  : null;
                const conditionTone =
                  infra.condition === 'Rusak Berat'
                    ? 'border-red-200/85 bg-red-50/40 text-[#991B1B]'
                    : infra.condition === 'Rusak Ringan'
                      ? 'border-slate-200 bg-white text-slate-700'
                      : 'border-slate-200 bg-white text-[#0E2F5A]';

                return (
                  <article
                    key={infra.id}
                    className="flex flex-col rounded-2xl border border-slate-200/90 bg-white transition-colors hover:border-slate-300"
                  >
                    {/* Clean 16:10 Photo Header */}
                    <div className="aspect-[16/10] w-full overflow-hidden rounded-t-2xl border-b border-slate-100 bg-slate-100">
                      {photoUrl ? (
                        <img
                          src={photoUrl}
                          alt={infra.name}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-slate-400">
                          <ImageOff className="h-5 w-5" />
                          <span className="text-xs">Belum ada foto lokasi</span>
                        </div>
                      )}
                    </div>

                    {/* Structured Card Body */}
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#0E2F5A]">
                          {infra.category}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-slate-400">
                          {Number(infra.lat).toFixed(4)}, {Number(infra.lng).toFixed(4)}
                        </span>
                      </div>

                      <h3 className="mt-2 line-clamp-2 text-[15.5px] font-semibold leading-snug text-[#0B1B31]">
                        {infra.name}
                      </h3>

                      <p className="mt-1.5 flex items-start gap-1.5 text-xs text-slate-500">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span className="min-w-0 truncate">
                          {infra.address} · {infra.district}
                        </span>
                      </p>

                      {infra.summary && (
                        <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-slate-500">
                          {infra.summary}
                        </p>
                      )}

                      <div className="mt-auto pt-4">
                        <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-[11.5px]">
                          <span className="tabular-nums text-slate-400">
                            Diperbarui {formatDateId(infra.lastUpdated)}
                          </span>
                          <span className="font-medium tabular-nums text-slate-600">
                            {incidentCount} catatan
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Footer: Citizen reports only allow Status & Proof updates; manual points allow edit/delete */}
                    <div className="flex items-center justify-between gap-3 rounded-b-2xl border-t border-slate-100 bg-[#FAFBFD] px-5 py-3">
                      {isCitizenReported && latestReport ? (
                        <>
                          <ReportStatusBadge status={latestReport.resolutionStatus} />
                          <div className="flex shrink-0 items-center gap-1.5">
                            {latestReport.resolutionStatus === 'Dilaporkan' ? (
                              <button
                                type="button"
                                onClick={() => setActiveTab('admin-verification')}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#0B1B31] transition-colors hover:border-slate-300 hover:bg-slate-50"
                              >
                                <ShieldCheck className="h-3.5 w-3.5 text-[#0E2F5A]" />
                                <span>Verifikasi</span>
                              </button>
                            ) : latestReport.resolutionStatus !== 'Ditolak' ? (
                              <button
                                type="button"
                                onClick={() => setHandlingReport(latestReport)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0E2F5A] px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#092140]"
                              >
                                <Wrench className="h-3.5 w-3.5" />
                                <span>Status &amp; Bukti</span>
                              </button>
                            ) : (
                              <span className="text-xs font-medium text-slate-400">Terkunci</span>
                            )}
                          </div>
                        </>
                      ) : (
                        <>
                          <select
                            value={infra.condition}
                            onChange={(e) => handleQuickConditionChange(infra, e.target.value)}
                            aria-label={`Kondisi ${infra.name}`}
                            className={`ct-select !w-36 !rounded-lg !py-1.5 !text-xs !font-medium ${conditionTone}`}
                          >
                            {CONDITIONS.map((cond) => (
                              <option key={cond} value={cond} className="bg-white text-[#0B1B31]">
                                {cond}
                              </option>
                            ))}
                          </select>

                          <div className="flex shrink-0 items-center gap-1.5">
                            <ActionTooltip label="Edit lokasi">
                              <button
                                type="button"
                                onClick={() => openEditLocationModal(infra)}
                                aria-label={`Edit ${infra.name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-[#0B1B31]"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                            </ActionTooltip>
                            <ActionTooltip label="Hapus lokasi" align="right">
                              <button
                                type="button"
                                onClick={() => handleDeleteLocation(infra)}
                                aria-label={`Hapus ${infra.name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-red-600 transition-colors hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </ActionTooltip>
                          </div>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <Card pad className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#0d1b2e]">Tambah Kategori Kerusakan</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Kategori baru akan langsung tersedia pada formulir laporan masyarakat dan filter sistem.
              </p>
            </div>
            <form onSubmit={handleAddCategory} className="space-y-3">
              <div>
                <label htmlFor="new-category-input" className="ct-label">
                  Nama Kategori
                </label>
                <input
                  id="new-category-input"
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Contoh: Marka Jalan atau Gorong-gorong"
                  className="ct-input"
                />
              </div>
              <button type="submit" className="ct-btn ct-btn-primary ct-btn-sm">
                <Plus className="h-4 w-4" />
                Tambah Kategori
              </button>
            </form>
          </Card>

          <Card pad className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#0d1b2e]">Daftar Kategori Aktif</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Ubah nama atau hapus kategori yang belum terikat pada lokasi infrastruktur.
              </p>
            </div>

            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {categories.map((cat) => {
                const count = items.filter((item) => item.category === cat).length;
                const isEditing = editingCategory === cat;
                return (
                  <div key={cat} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                    {isEditing ? (
                      <div className="flex flex-1 items-center gap-2">
                        <input
                          type="text"
                          value={editingCategoryValue}
                          onChange={(e) => setEditingCategoryValue(e.target.value)}
                          className="ct-input !py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveCategoryRename(cat)}
                          className="ct-btn ct-btn-primary ct-btn-sm"
                        >
                          Simpan
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCategory(null)}
                          className="ct-btn ct-btn-secondary ct-btn-sm"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <>
                        <div>
                          <p className="text-sm font-semibold text-[#0d1b2e]">{cat}</p>
                          <p className="text-[11px] text-slate-500 tabular-nums">
                            Digunakan di {count} lokasi
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCategory(cat);
                              setEditingCategoryValue(cat);
                            }}
                            className="ct-btn ct-btn-secondary ct-btn-sm"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Ubah
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat)}
                            disabled={count > 0 || categories.length <= 1}
                            title={count > 0 ? 'Kategori sedang digunakan' : 'Hapus kategori'}
                            className="ct-btn ct-btn-ghost ct-btn-sm text-red-600 hover:bg-red-50 disabled:opacity-35"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {editingInfra && (
        <Modal
          title={editingInfra === 'new' ? 'Tambah Lokasi Infrastruktur Baru' : `Edit ${editingInfra.name}`}
          description="Lengkapi detail ruas jalan atau fasilitas publik di wilayah Kota Banjar."
          onClose={() => setEditingInfra(null)}
          size="md"
        >
          <form onSubmit={handleSaveLocation} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="infra-name-input" className="ct-label">
                  Nama Infrastruktur / Jalan <span className="text-red-600">*</span>
                </label>
                <input
                  id="infra-name-input"
                  type="text"
                  value={formState.name}
                  onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Contoh: Jalan Ahmad Yani"
                  className="ct-input"
                />
              </div>
              <div>
                <label htmlFor="infra-category-select" className="ct-label">
                  Kategori
                </label>
                <select
                  id="infra-category-select"
                  value={formState.category}
                  onChange={(e) => setFormState((prev) => ({ ...prev, category: e.target.value }))}
                  className="ct-select"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="infra-address-input" className="ct-label">
                  Alamat <span className="text-red-600">*</span>
                </label>
                <input
                  id="infra-address-input"
                  type="text"
                  value={formState.address}
                  onChange={(e) => setFormState((prev) => ({ ...prev, address: e.target.value }))}
                  placeholder="Contoh: Jl. Ahmad Yani KM 2"
                  className="ct-input"
                />
              </div>
              <div>
                <label htmlFor="infra-district-select" className="ct-label">
                  Kecamatan
                </label>
                <select
                  id="infra-district-select"
                  value={formState.district}
                  onChange={(e) => setFormState((prev) => ({ ...prev, district: e.target.value }))}
                  className="ct-select"
                >
                  {BANJAR_DISTRICTS.map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="infra-condition-select" className="ct-label">
                  Kondisi Jalan
                </label>
                <select
                  id="infra-condition-select"
                  value={formState.condition}
                  onChange={(e) => setFormState((prev) => ({ ...prev, condition: e.target.value }))}
                  className="ct-select"
                >
                  {CONDITIONS.map((cond) => (
                    <option key={cond} value={cond}>
                      {cond}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="infra-lat-input" className="ct-label">
                  Latitude
                </label>
                <input
                  id="infra-lat-input"
                  type="number"
                  step="0.0001"
                  value={formState.lat}
                  onChange={(e) => setFormState((prev) => ({ ...prev, lat: e.target.value }))}
                  className="ct-input tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="infra-lng-input" className="ct-label">
                  Longitude
                </label>
                <input
                  id="infra-lng-input"
                  type="number"
                  step="0.0001"
                  value={formState.lng}
                  onChange={(e) => setFormState((prev) => ({ ...prev, lng: e.target.value }))}
                  className="ct-input tabular-nums"
                />
              </div>
            </div>

            <div>
              <label htmlFor="infra-summary-input" className="ct-label">
                Ringkasan Kondisi &amp; Catatan Teknis
              </label>
              <textarea
                id="infra-summary-input"
                rows={3}
                value={formState.summary}
                onChange={(e) => setFormState((prev) => ({ ...prev, summary: e.target.value }))}
                placeholder="Catatan singkat mengenai kondisi jalan atau fasilitas..."
                className="ct-textarea"
              />
            </div>

            {formError && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </p>
            )}

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setEditingInfra(null)}
                className="ct-btn ct-btn-secondary ct-btn-sm"
              >
                Batal
              </button>
              <button type="submit" className="ct-btn ct-btn-primary ct-btn-sm">
                Simpan Data Infrastruktur
              </button>
            </div>
          </form>
        </Modal>
      )}

      <ReportHandlingModal
        report={handlingReport}
        onClose={() => setHandlingReport(null)}
        onSave={({ status, note, afterPhotoUrl, afterCaption }) => {
          if (!handlingReport) return;
          handleReport(handlingReport.infraId, handlingReport.id, {
            status,
            note,
            afterPhotoUrl,
            afterCaption,
            actor: authUser?.name || 'Administrator',
          });
          showNotice(
            `Status "${handlingReport.locationName}" diperbarui menjadi ${status}.`,
          );
          setHandlingReport(null);
        }}
      />
    </div>
  );
};

export default AdminInfrastructureView;
