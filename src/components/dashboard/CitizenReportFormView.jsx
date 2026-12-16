import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertCircle,
  Camera,
  Check,
  ChevronRight,
  Copy,
  Crosshair,
  Eye,
  MapPin,
  Trash2,
} from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { StatusIndicator } from '../StatusIndicator';
import {
  BANJAR_BOUNDS,
  BANJAR_DISTRICTS,
  isWithinBanjarBounds,
} from '../../data/seedData';

const BANJAR_CENTER = [-7.3705, 108.5345];
const CATEGORIES = ['Jalan', 'Jembatan', 'Drainase', 'Lampu Jalan', 'Trotoar'];
const CONDITIONS = [
  {
    id: 'Rusak Ringan',
    label: 'Rusak Ringan',
    note: 'Masih dapat dilalui namun mulai mengganggu aktivitas warga.',
  },
  {
    id: 'Rusak Berat',
    label: 'Rusak Berat',
    note: 'Berbahaya bagi pengguna jalan dan perlu penanganan segera.',
  },
];

function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

const INPUT_CLASS =
  'w-full rounded-lg border border-slate-200/95 bg-white px-3.5 py-2.5 text-sm text-[#0B1B31] placeholder:text-slate-400 transition-colors focus:border-[#0E2F5A] focus:outline-none focus:ring-2 focus:ring-[#0E2F5A]/10';

export function CitizenReportFormView() {
  const { authUser, addIncidentReport, setActiveTab, openInfraDetail } = useCivic();

  const [locationName, setLocationName] = useState('');
  const [district, setDistrict] = useState(BANJAR_DISTRICTS[0]);
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState(BANJAR_CENTER[0]);
  const [lng, setLng] = useState(BANJAR_CENTER[1]);
  const [showMapPicker, setShowMapPicker] = useState(false);

  const [category, setCategory] = useState('Jalan');
  const [condition, setCondition] = useState('Rusak Ringan');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoName, setPhotoName] = useState('');

  const [locating, setLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState('');
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submittedReceipt, setSubmittedReceipt] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const receiptRef = useRef(null);
  const fileInputRef = useRef(null);
  const locationInputRef = useRef(null);
  const titleInputRef = useRef(null);
  const descInputRef = useRef(null);
  const photoSectionRef = useRef(null);
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    if (!showMapPicker || !mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const bounds = L.latLngBounds(
      [BANJAR_BOUNDS.minLat, BANJAR_BOUNDS.minLng],
      [BANJAR_BOUNDS.maxLat, BANJAR_BOUNDS.maxLng]
    );

    const map = L.map(mapContainerRef.current, {
      center: [lat, lng],
      zoom: 13,
      minZoom: 12,
      maxZoom: 18,
      maxBounds: bounds.pad(0.04),
      maxBoundsViscosity: 1.0,
      zoomControl: true,
    });

    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
      { attribution: 'Tiles &copy; Esri', maxZoom: 18 }
    ).addTo(map);

    const pinIcon = L.divIcon({
      className: 'civic-picker-pin',
      html: `<div style="width:20px;height:20px;border-radius:9999px;background:#0E2F5A;border:3px solid #FFFFFF;box-shadow:0 3px 10px rgba(11,27,49,0.32);"></div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });

    const marker = L.marker([lat, lng], { icon: pinIcon, draggable: true }).addTo(map);

    const applyCoords = (nextLat, nextLng) => {
      if (!isWithinBanjarBounds(nextLat, nextLng)) {
        setLocationNotice('Titik lokasi harus berada di dalam wilayah Kota Banjar.');
        marker.setLatLng([lat, lng]);
        return;
      }
      setLocationNotice('');
      setLat(Number(nextLat.toFixed(6)));
      setLng(Number(nextLng.toFixed(6)));
      marker.setLatLng([nextLat, nextLng]);
    };

    map.on('click', (e) => applyCoords(e.latlng.lat, e.latlng.lng));
    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      applyCoords(pos.lat, pos.lng);
    });

    mapInstanceRef.current = map;
    markerRef.current = marker;

    const timer = window.setTimeout(() => map.invalidateSize(), 160);
    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
    };
  }, [showMapPicker]);

  useEffect(() => {
    if (markerRef.current && mapInstanceRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    }
  }, [lat, lng]);

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setLocationNotice('Peramban tidak mendukung GPS. Silakan klik titik di peta.');
      return;
    }
    setLocating(true);
    setLocationNotice('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        if (!isWithinBanjarBounds(pos.coords.latitude, pos.coords.longitude)) {
          setLocationNotice('Lokasi GPS Anda berada di luar Kota Banjar.');
          return;
        }
        setLat(Number(pos.coords.latitude.toFixed(6)));
        setLng(Number(pos.coords.longitude.toFixed(6)));
        if (mapInstanceRef.current) {
          mapInstanceRef.current.setView([pos.coords.latitude, pos.coords.longitude], 15);
        }
      },
      () => {
        setLocating(false);
        setLocationNotice('Gagal membaca GPS. Silakan tandai manual pada peta.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handlePhotoSelect = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('File harus berupa gambar (JPG, PNG, atau WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError('Ukuran foto maksimal 5 MB.');
      return;
    }
    setFormError('');
    setFieldErrors((prev) => {
      if (!prev.photoUrl) return prev;
      const next = { ...prev };
      delete next.photoUrl;
      return next;
    });
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
        setPhotoName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleReset = () => {
    setLocationName('');
    setDistrict(BANJAR_DISTRICTS[0]);
    setAddress('');
    setLat(BANJAR_CENTER[0]);
    setLng(BANJAR_CENTER[1]);
    setCategory('Jalan');
    setCondition('Rusak Ringan');
    setTitle('');
    setDescription('');
    setPhotoUrl('');
    setPhotoName('');
    setLocationNotice('');
    setFormError('');
    setFieldErrors({});
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const clearFieldError = (key) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError('');

    const nextErrors = {};
    if (!locationName.trim()) {
      nextErrors.locationName = 'Nama jalan atau tempat wajib diisi.';
    }
    if (!title.trim()) {
      nextErrors.title = 'Judul singkat kerusakan wajib diisi.';
    }
    if (!description.trim()) {
      nextErrors.description = 'Keterangan kondisi kerusakan wajib diisi.';
    }
    if (!photoUrl) {
      nextErrors.photoUrl = 'Foto bukti lapangan wajib diunggah sebelum mengirim laporan.';
    }

    const missingKeys = Object.keys(nextErrors);
    if (missingKeys.length > 0) {
      setFieldErrors(nextErrors);
      const firstKey = missingKeys[0];
      setFormError(nextErrors[firstKey]);

      const refMap = {
        locationName: locationInputRef,
        title: titleInputRef,
        description: descInputRef,
        photoUrl: photoSectionRef,
      };
      const targetEl = refMap[firstKey]?.current;
      if (targetEl) {
        window.requestAnimationFrame(() => {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          if (typeof targetEl.focus === 'function') {
            targetEl.focus({ preventScroll: true });
          }
        });
      }
      return;
    }

    setFieldErrors({});

    const result = addIncidentReport({
      existingInfraId: 'new',
      locationName: locationName.trim(),
      address: address.trim() || locationName.trim(),
      district,
      lat,
      lng,
      category,
      type: 'Kerusakan',
      condition,
      title: title.trim(),
      description: description.trim(),
      date: getTodayIso(),
      reporter: authUser?.name || 'Warga Kota Banjar',
      photoUrl,
    });

    setSubmittedReceipt({
      infraId: result.infraId,
      trackingCode: result.trackingCode,
      locationName: locationName.trim(),
    });
    handleReset();

    window.requestAnimationFrame(() => {
      receiptRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  };

  const handleCopyCode = async () => {
    if (!submittedReceipt?.trackingCode) return;
    try {
      await navigator.clipboard.writeText(submittedReceipt.trackingCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="w-full space-y-5 pb-12">
      {/* Confirmation Receipt Sheet */}
      {submittedReceipt && (
        <section
          ref={receiptRef}
          role="status"
          className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-[#F8FAFC] px-5 py-4 sm:px-6">
            <div>
              <div className="flex items-center gap-2">
                <StatusIndicator status="Dilaporkan" />
                <span className="text-xs text-slate-400">·</span>
                <span className="text-xs font-medium text-emerald-700">Laporan tercatat</span>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                Laporan untuk{' '}
                <strong className="font-semibold text-[#0B1B31]">
                  {submittedReceipt.locationName}
                </strong>{' '}
                telah masuk ke antrean verifikasi.
              </p>
            </div>

            <button
              type="button"
              onClick={() => openInfraDetail(submittedReceipt.infraId)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1B31] transition-colors hover:bg-slate-50"
            >
              <Eye className="h-3.5 w-3.5 text-slate-500" />
              <span>Lihat detail</span>
            </button>
          </div>

          <div className="grid grid-cols-1 divide-y divide-slate-200/80 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 sm:px-6">
              <div>
                <span className="block text-[11px] font-medium text-slate-500">Kode lacak</span>
                <span className="font-mono text-base font-semibold tracking-wide text-[#0B1B31] tabular-nums">
                  {submittedReceipt.trackingCode}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                aria-label="Salin kode lacak"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#0B1B31] transition-colors hover:bg-slate-50"
              >
                {copiedCode ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-slate-500" />
                    <span>Salin</span>
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('my-reports')}
              className="flex items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-slate-50 sm:px-6"
            >
              <div>
                <span className="block text-[13px] font-semibold text-[#0B1B31]">
                  Pantau progres laporan
                </span>
                <span className="mt-0.5 block text-xs text-slate-500">
                  Buka halaman Status Laporan Saya
                </span>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
            </button>
          </div>
        </section>
      )}

      {formError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-red-200/90 bg-red-50/80 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {/* Single Cohesive Document Sheet — Quiet Chrome, Left-Title / Right-Control Proportions */}
      <form
        id="citizen-report-form"
        onSubmit={handleSubmit}
        className="scroll-mt-20 overflow-hidden rounded-2xl border border-slate-200/90 bg-white divide-y divide-slate-200/80"
      >
        {/* Section 1: Lokasi Kerusakan */}
        <section className="grid grid-cols-1 gap-5 p-5 sm:p-7 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <h2 className="text-[15px] font-semibold tracking-tight text-[#0B1B31]">
              Lokasi kerusakan
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-slate-500">
              Tuliskan nama ruas jalan atau tempat di wilayah Kota Banjar agar mudah ditemukan petugas.
            </p>
          </div>

          <div className="space-y-4 lg:col-span-8">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cf-loc"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Nama jalan atau tempat <span className="text-red-500">*</span>
                </label>
                <input
                  ref={locationInputRef}
                  id="cf-loc"
                  type="text"
                  value={locationName}
                  onChange={(e) => {
                    setLocationName(e.target.value);
                    clearFieldError('locationName');
                  }}
                  placeholder="Mis. Jl. Letjen Suwarto KM 2"
                  aria-invalid={Boolean(fieldErrors.locationName)}
                  className={`${INPUT_CLASS} ${
                    fieldErrors.locationName ? 'border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-100' : ''
                  }`}
                />
                {fieldErrors.locationName && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                    {fieldErrors.locationName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="cf-dist"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Kecamatan
                </label>
                <select
                  id="cf-dist"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className={INPUT_CLASS}
                >
                  {BANJAR_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-7">
                <label
                  htmlFor="cf-addr"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Patokan tambahan <span className="font-normal text-slate-400">(opsional)</span>
                </label>
                <input
                  id="cf-addr"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Mis. Depan Pasar Banjar"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:col-span-5 sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowMapPicker((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2.5 text-xs font-medium transition-colors ${
                    showMapPicker
                      ? 'border-[#0E2F5A] bg-[#0E2F5A] text-white'
                      : 'border-slate-200 bg-white text-[#0B1B31] hover:bg-slate-50'
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span>{showMapPicker ? 'Tutup peta' : 'Pilih titik di peta'}</span>
                </button>

                {showMapPicker && (
                  <button
                    type="button"
                    onClick={handleUseGps}
                    disabled={locating}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
                  >
                    <Crosshair className="h-3.5 w-3.5 text-slate-500" />
                    <span>{locating ? 'Mendeteksi...' : 'GPS'}</span>
                  </button>
                )}
              </div>
            </div>

            {locationNotice && (
              <p className="rounded-lg border border-amber-200/90 bg-amber-50/70 px-3.5 py-2 text-xs text-amber-800">
                {locationNotice}
              </p>
            )}

            {showMapPicker && (
              <div className="relative z-0 isolate overflow-hidden rounded-xl border border-slate-200">
                <div ref={mapContainerRef} className="h-[240px] w-full" />
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-[11px] text-slate-500">
                  <span>Klik atau geser pin di dalam wilayah Kota Banjar</span>
                  <span className="font-mono tabular-nums text-slate-600">
                    {lat.toFixed(5)}, {lng.toFixed(5)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Section 2: Jenis & Tingkat Kerusakan */}
        <section className="grid grid-cols-1 gap-5 p-5 sm:p-7 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <h2 className="text-[15px] font-semibold tracking-tight text-[#0B1B31]">
              Jenis &amp; tingkat kerusakan
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-slate-500">
              Tentukan jenis fasilitas umum serta tingkat urgensi kondisi di lapangan.
            </p>
          </div>

          <div className="space-y-5 lg:col-span-8">
            {/* Kategori Infrastruktur — Tactile Segmented Control */}
            <div>
              <span className="mb-2 block text-xs font-medium text-slate-700">
                Kategori fasilitas <span className="text-red-500">*</span>
              </span>
              <div
                role="radiogroup"
                aria-label="Kategori fasilitas"
                className="grid grid-cols-2 gap-1 rounded-lg border border-slate-200/90 bg-[#F4F6F9] p-1 sm:grid-cols-5"
              >
                {CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setCategory(cat)}
                      className={`rounded-md px-3 py-2 text-center text-[13px] transition-colors ${
                        active
                          ? 'bg-white font-semibold text-[#0B1B31] ring-1 ring-slate-200/90 shadow-[0_1px_2px_rgba(11,27,49,0.06)]'
                          : 'font-medium text-slate-600 hover:text-[#0B1B31]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tingkat Kerusakan — Clean Joined Hairline Radio Selector (zero colored dots, zero blue glow) */}
            <div>
              <span className="mb-2 block text-xs font-medium text-slate-700">
                Tingkat kerusakan <span className="text-red-500">*</span>
              </span>
              <div
                role="radiogroup"
                aria-label="Tingkat kerusakan"
                className="grid grid-cols-1 divide-y divide-slate-200/85 overflow-hidden rounded-lg border border-slate-200/95 bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0"
              >
                {CONDITIONS.map((opt) => {
                  const active = condition === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setCondition(opt.id)}
                      className={`flex items-start gap-3 px-4 py-3.5 text-left transition-colors ${
                        active ? 'bg-[#F8FAFC]' : 'bg-white hover:bg-slate-50/70'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-colors ${
                          active
                            ? 'border-[5px] border-[#0E2F5A] bg-white'
                            : 'border border-slate-300 bg-white'
                        }`}
                      />
                      <span className="min-w-0">
                        <span
                          className={`block text-[13.5px] leading-snug ${
                            active ? 'font-semibold text-[#0B1B31]' : 'font-medium text-slate-700'
                          }`}
                        >
                          {opt.label}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">
                          {opt.note}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Detail & Dokumentasi */}
        <section className="grid grid-cols-1 gap-5 p-5 sm:p-7 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <h2 className="text-[15px] font-semibold tracking-tight text-[#0B1B31]">
              Detail &amp; foto lapangan
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-slate-500">
              Jelaskan kondisi kerusakan secara ringkas dan lampirkan foto kondisi asli di lapangan.
            </p>
          </div>

          <div className="space-y-4 lg:col-span-8">
            <div>
              <label
                htmlFor="cf-title"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Judul singkat <span className="text-red-500">*</span>
              </label>
              <input
                ref={titleInputRef}
                id="cf-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  clearFieldError('title');
                }}
                placeholder="Mis. Lubang berdiameter 40 cm di lajur kanan"
                aria-invalid={Boolean(fieldErrors.title)}
                className={`${INPUT_CLASS} ${
                  fieldErrors.title ? 'border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-100' : ''
                }`}
              />
              {fieldErrors.title && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                  {fieldErrors.title}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="cf-desc"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Keterangan kondisi <span className="text-red-500">*</span>
              </label>
              <textarea
                ref={descInputRef}
                id="cf-desc"
                rows={4}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  clearFieldError('description');
                }}
                placeholder="Jelaskan kondisi lapangan dan dampaknya bagi warga atau pengendara..."
                aria-invalid={Boolean(fieldErrors.description)}
                className={`${INPUT_CLASS} ${
                  fieldErrors.description ? 'border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-100' : ''
                }`}
              />
              {fieldErrors.description && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                  {fieldErrors.description}
                </p>
              )}
            </div>

            <div ref={photoSectionRef} tabIndex={-1} className="outline-none">
              <span className="mb-1.5 block text-xs font-medium text-slate-700">
                Foto bukti lapangan <span className="text-red-500">*</span>
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handlePhotoSelect(e.target.files?.[0])}
                className="hidden"
              />

              {photoUrl ? (
                <div className="overflow-hidden rounded-lg border border-slate-200 bg-[#F8FAFC]">
                  <img
                    src={photoUrl}
                    alt="Pratinjau foto"
                    className="aspect-[16/9] max-h-[240px] w-full object-cover"
                  />
                  <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 bg-white px-3.5 py-2.5 text-xs">
                    <span className="truncate text-slate-600">{photoName || 'Foto terlampir'}</span>
                    <div className="flex shrink-0 items-center gap-3">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="font-medium text-[#0E2F5A] hover:underline"
                      >
                        Ganti
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoUrl('');
                          setPhotoName('');
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="inline-flex items-center gap-1 font-medium text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handlePhotoSelect(e.dataTransfer.files?.[0]);
                  }}
                  className={`flex w-full items-center justify-between gap-4 rounded-lg border border-dashed px-4 py-4 text-left transition-colors ${
                    !photoUrl && (fieldErrors.photoUrl || formError.toLowerCase().includes('foto'))
                      ? 'border-red-400 bg-red-50/40 hover:border-red-500'
                      : 'border-slate-300 bg-[#F8FAFC] hover:border-[#0E2F5A]/50 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600">
                      <Camera className="h-4 w-4" />
                    </span>
                    <div>
                      <span className="block text-[13px] font-medium text-[#0B1B31]">
                        Unggah atau seret foto kondisi lapangan
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-500">
                        Format JPG, PNG, atau WebP · Maksimal 5 MB
                      </span>
                    </div>
                  </div>
                  <span className="hidden shrink-0 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#0B1B31] sm:inline-block">
                    Pilih berkas
                  </span>
                </button>
              )}
              {fieldErrors.photoUrl && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                  {fieldErrors.photoUrl}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Unified Action Footer Bar */}
        <div className="flex items-center justify-end bg-[#FAFBFD] px-5 py-4 sm:px-7">
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-lg bg-[#0E2F5A] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#092140]"
          >
            Kirim laporan
          </button>
        </div>
      </form>
    </div>
  );
}

export default CitizenReportFormView;
