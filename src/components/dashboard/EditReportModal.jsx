import React, { useEffect, useRef, useState } from 'react';
import { Camera, X } from 'lucide-react';
import { BANJAR_DISTRICTS } from '../../data/seedData';

const CATEGORIES = ['Jalan', 'Jembatan', 'Drainase', 'Lampu Jalan', 'Trotoar'];
const CONDITIONS = [
  { id: 'Rusak Ringan', label: 'Rusak ringan' },
  { id: 'Rusak Berat', label: 'Rusak berat' },
];

const INPUT_CLASS =
  'w-full rounded-lg border border-slate-200/95 bg-white px-3.5 py-2.5 text-sm text-[#0B1B31] placeholder:text-slate-400 transition-colors focus:border-[#0E2F5A] focus:outline-none focus:ring-2 focus:ring-[#0E2F5A]/12';

export function EditReportModal({ entry, onClose, onSave }) {
  const [locationName, setLocationName] = useState(entry?.infra?.name || '');
  const [district, setDistrict] = useState(entry?.infra?.district || BANJAR_DISTRICTS[0]);
  const [address, setAddress] = useState(entry?.infra?.address || '');
  const [category, setCategory] = useState(entry?.incident?.category || entry?.infra?.category || 'Jalan');
  const [condition, setCondition] = useState(entry?.incident?.condition || entry?.infra?.condition || 'Rusak Ringan');
  const [title, setTitle] = useState(entry?.incident?.title || '');
  const [description, setDescription] = useState(entry?.incident?.description || '');
  const [photoUrl, setPhotoUrl] = useState(entry?.incident?.photoUrl || entry?.infra?.beforePhotoUrl || '');
  const [photoName, setPhotoName] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef(null);
  const locRef = useRef(null);
  const titleRef = useRef(null);
  const descRef = useRef(null);
  const photoRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const clearFieldError = (key) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handlePhotoChange = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('File harus berupa gambar (JPG, PNG, atau WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Ukuran foto maksimal 5 MB.');
      return;
    }
    setErrorMsg('');
    clearFieldError('photoUrl');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
        setPhotoName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    const nextErrors = {};
    if (!locationName.trim()) nextErrors.locationName = 'Nama jalan atau tempat wajib diisi.';
    if (!title.trim()) nextErrors.title = 'Judul singkat kerusakan wajib diisi.';
    if (!description.trim()) nextErrors.description = 'Keterangan kondisi kerusakan wajib diisi.';
    if (!photoUrl) nextErrors.photoUrl = 'Foto bukti lapangan wajib dilampirkan.';

    const keys = Object.keys(nextErrors);
    if (keys.length > 0) {
      setFieldErrors(nextErrors);
      const firstKey = keys[0];
      const refMap = { locationName: locRef, title: titleRef, description: descRef, photoUrl: photoRef };
      const target = refMap[firstKey]?.current;
      if (target) {
        window.requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
          if (typeof target.focus === 'function') target.focus({ preventScroll: true });
        });
      }
      return;
    }

    const res = onSave({
      locationName: locationName.trim(),
      district,
      address: address.trim() || locationName.trim(),
      category,
      condition,
      title: title.trim(),
      description: description.trim(),
      photoUrl,
    });
    if (res && res.ok === false) {
      setErrorMsg(res.error || 'Laporan tidak dapat diperbarui.');
      return;
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-report-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1B31]/50 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 px-5 py-4 sm:px-6">
          <div>
            <h2 id="edit-report-modal-title" className="text-base font-semibold text-[#0B1B31]">
              Edit Laporan Sebelum Verifikasi
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Perubahan masih diperbolehkan selama status laporan belum diverifikasi oleh admin.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:bg-slate-50 hover:text-[#0B1B31]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
            {errorMsg && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {errorMsg}
              </p>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="er-loc" className="mb-1.5 block text-xs font-medium text-slate-700">
                  Nama jalan atau tempat <span className="text-red-500">*</span>
                </label>
                <input
                  ref={locRef}
                  id="er-loc"
                  type="text"
                  value={locationName}
                  onChange={(e) => {
                    setLocationName(e.target.value);
                    clearFieldError('locationName');
                  }}
                  className={`${INPUT_CLASS} ${fieldErrors.locationName ? 'border-red-400 bg-red-50/30' : ''}`}
                />
                {fieldErrors.locationName && (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-600">{fieldErrors.locationName}</p>
                )}
              </div>

              <div>
                <label htmlFor="er-dist" className="mb-1.5 block text-xs font-medium text-slate-700">
                  Kecamatan
                </label>
                <select
                  id="er-dist"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className={INPUT_CLASS}
                >
                  {BANJAR_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="er-addr" className="mb-1.5 block text-xs font-medium text-slate-700">
                Patokan / alamat tambahan
              </label>
              <input
                id="er-addr"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="er-cat" className="mb-1.5 block text-xs font-medium text-slate-700">
                  Kategori fasilitas
                </label>
                <select
                  id="er-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={INPUT_CLASS}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-slate-700">Tingkat kerusakan</span>
                <div className="grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-[#F4F6F9] p-1">
                  {CONDITIONS.map((opt) => {
                    const active = condition === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setCondition(opt.id)}
                        className={`rounded-md px-2.5 py-2 text-xs transition-colors ${
                          active
                            ? 'bg-white font-semibold text-[#0B1B31] ring-1 ring-slate-200'
                            : 'font-medium text-slate-600 hover:text-[#0B1B31]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="er-title" className="mb-1.5 block text-xs font-medium text-slate-700">
                Judul singkat <span className="text-red-500">*</span>
              </label>
              <input
                ref={titleRef}
                id="er-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  clearFieldError('title');
                }}
                className={`${INPUT_CLASS} ${fieldErrors.title ? 'border-red-400 bg-red-50/30' : ''}`}
              />
              {fieldErrors.title && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-600">{fieldErrors.title}</p>
              )}
            </div>

            <div>
              <label htmlFor="er-desc" className="mb-1.5 block text-xs font-medium text-slate-700">
                Keterangan kondisi <span className="text-red-500">*</span>
              </label>
              <textarea
                ref={descRef}
                id="er-desc"
                rows={3}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  clearFieldError('description');
                }}
                className={`${INPUT_CLASS} ${fieldErrors.description ? 'border-red-400 bg-red-50/30' : ''}`}
              />
              {fieldErrors.description && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-600">{fieldErrors.description}</p>
              )}
            </div>

            <div ref={photoRef} tabIndex={-1} className="outline-none">
              <span className="mb-1.5 block text-xs font-medium text-slate-700">
                Foto bukti lapangan <span className="text-red-500">*</span>
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handlePhotoChange(e.target.files?.[0])}
                className="hidden"
              />
              {photoUrl ? (
                <div className="overflow-hidden rounded-lg border border-slate-200 bg-[#F8FAFC]">
                  <img
                    src={photoUrl}
                    alt="Pratinjau foto laporan"
                    className="aspect-[16/9] max-h-[180px] w-full object-cover"
                  />
                  <div className="flex items-center justify-between gap-2 border-t border-slate-200/80 bg-white px-3.5 py-2 text-xs">
                    <span className="truncate text-slate-600">{photoName || 'Foto saat ini'}</span>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="shrink-0 font-semibold text-[#0E2F5A] hover:underline"
                    >
                      Ganti foto
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`flex w-full items-center gap-3 rounded-lg border border-dashed px-4 py-3.5 text-left text-xs ${
                    fieldErrors.photoUrl
                      ? 'border-red-400 bg-red-50/40 text-red-700'
                      : 'border-slate-300 bg-[#F8FAFC] text-slate-600 hover:border-[#0E2F5A]/50'
                  }`}
                >
                  <Camera className="h-4 w-4 shrink-0" />
                  <span>Unggah foto bukti lapangan (JPG, PNG, WebP · maks. 5 MB)</span>
                </button>
              )}
              {fieldErrors.photoUrl && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-600">{fieldErrors.photoUrl}</p>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200/80 bg-[#FAFBFD] px-5 py-3.5 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0E2F5A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#092140]"
            >
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditReportModal;
