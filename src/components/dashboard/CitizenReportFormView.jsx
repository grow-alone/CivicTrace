import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertCircle,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  Crosshair,
  Eye,
  MapPin,
  Send,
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
  { id: 'Rusak Ringan', label: 'Rusak Ringan', note: 'Masih dapat dilalui namun mulai mengganggu', dot: 'bg-amber-500' },
  { id: 'Rusak Berat', label: 'Rusak Berat', note: 'Berbahaya dan memerlukan penanganan segera', dot: 'bg-red-500' },
];

function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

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
  const [submittedReceipt, setSubmittedReceipt] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const receiptRef = useRef(null);
  const fileInputRef = useRef(null);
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
      html: `<div style="width:22px;height:22px;border-radius:9999px;background:#1D5FD6;border:3px solid #FFFFFF;box-shadow:0 4px 12px rgba(15,35,66,0.35);"></div>`,
      iconSize: [22, 22],
      iconAnchor: [11, 11],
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
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError('');

    if (!locationName.trim()) {
      setFormError('Nama jalan atau tempat wajib diisi.');
      return;
    }
    if (!title.trim()) {
      setFormError('Judul singkat kerusakan wajib diisi.');
      return;
    }
    if (!description.trim()) {
      setFormError('Deskripsi kondisi kerusakan wajib diisi.');
      return;
    }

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
      {/* Two-Band Confirmation Receipt Card (shows right after submitting) */}
      {submittedReceipt && (
        <section
          ref={receiptRef}
          role="status"
          className="overflow-hidden rounded-[18px] border border-blue-200/80 bg-white shadow-[0_4px_18px_rgba(29,95,214,0.06)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-[#F2F7FE] px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                <CheckCircle2 className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#0B1B31]">Laporan berhasil dikirim!</h2>
                <p className="text-xs text-slate-600">
                  Laporan untuk <strong className="text-[#0B1B31]">{submittedReceipt.locationName}</strong> sudah masuk ke sistem.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openInfraDetail(submittedReceipt.infraId)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0B1B31] transition-colors hover:bg-slate-50"
            >
              <Eye className="h-3.5 w-3.5 text-slate-500" />
              <span>Lihat Detail</span>
            </button>
          </div>

          <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            <div className="flex items-center justify-between gap-3 px-5 py-3.5">
              <div>
                <span className="block text-[11px] font-medium text-slate-500">Kode Lacak</span>
                <span className="font-mono text-base font-bold tracking-wide text-[#0B1B31]">
                  {submittedReceipt.trackingCode}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                aria-label="Salin kode lacak"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-[#0B1B31] hover:bg-slate-100"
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
              className="flex items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-slate-50"
            >
              <div>
                <StatusIndicator status="Dalam Proses" />
                <span className="mt-1 block text-xs text-slate-500">
                  Sedang ditinjau oleh petugas terkait · Klik untuk pantau status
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
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {/* Structured Full-Width Report Cards aligned 100% flush with CitizenHeroBanner */}
      <form
        id="citizen-report-form"
        onSubmit={handleSubmit}
        className="scroll-mt-20 space-y-5"
      >
        {/* Card 1: Lokasi Kerusakan */}
        <section className="rounded-[18px] border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(11,27,49,0.04)] sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#0E2F5A]" />
            <h2 className="text-base font-bold text-[#0B1B31]">
              Lokasi Kerusakan <span className="text-red-500">*</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cf-loc" className="mb-1.5 block text-xs font-medium text-slate-600">
                Nama Jalan / Tempat
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="cf-loc"
                  type="text"
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                  placeholder="Contoh: Jl. Letjen Suwarto KM 2"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-[#0B1B31] placeholder:text-slate-400 focus:border-[#1D5FD6] focus:outline-none focus:ring-2 focus:ring-[#1D5FD6]/15"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cf-dist" className="mb-1.5 block text-xs font-medium text-slate-600">
                Kecamatan
              </label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <select
                  id="cf-dist"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-[#0B1B31] focus:border-[#1D5FD6] focus:outline-none focus:ring-2 focus:ring-[#1D5FD6]/15"
                >
                  {BANJAR_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
            <div>
              <label htmlFor="cf-addr" className="mb-1.5 block text-xs font-medium text-slate-600">
                Patokan Tambahan (Opsional)
              </label>
              <input
                id="cf-addr"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Contoh: Depan Pasar Banjar"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0B1B31] placeholder:text-slate-400 focus:border-[#1D5FD6] focus:outline-none focus:ring-2 focus:ring-[#1D5FD6]/15"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pb-0.5">
              <button
                type="button"
                onClick={() => setShowMapPicker((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D4E2F4] bg-[#F2F7FE] px-4 py-2 text-xs font-semibold text-[#144382] transition-colors hover:bg-[#E4EFFD]"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>{showMapPicker ? 'Sembunyikan Peta' : 'Tandai di Peta Kota Banjar'}</span>
              </button>

              {showMapPicker && (
                <button
                  type="button"
                  onClick={handleUseGps}
                  disabled={locating}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  <Crosshair className="h-3.5 w-3.5 text-[#1D5FD6]" />
                  <span>{locating ? 'Mendeteksi...' : 'Gunakan GPS'}</span>
                </button>
              )}
            </div>
          </div>

          {locationNotice && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-800">
              {locationNotice}
            </p>
          )}

          {showMapPicker && (
            <div className="relative z-0 isolate overflow-hidden rounded-xl border border-slate-200">
              <div ref={mapContainerRef} className="h-[240px] w-full" />
              <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-3.5 py-2 text-[11px] text-slate-500">
                <span>Klik atau geser pin biru di wilayah Kota Banjar</span>
                <span className="font-mono tabular-nums">
                  {lat.toFixed(5)}, {lng.toFixed(5)}
                </span>
              </div>
            </div>
          )}
        </section>

        {/* Card 2: Kategori & Kondisi */}
        <section className="rounded-[18px] border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(11,27,49,0.04)] sm:p-6 space-y-5">
          <div>
            <h2 className="text-base font-bold text-[#0B1B31]">
              Jenis &amp; Tingkat Kerusakan <span className="text-red-500">*</span>
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    aria-pressed={active}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#0E2F5A] text-white shadow-[0_2px_8px_rgba(14,47,90,0.18)]'
                        : 'bg-[#E9EFF6] text-[#334155] hover:bg-[#DCE6F2] hover:text-[#0B1B31]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {CONDITIONS.map((opt) => {
              const active = condition === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setCondition(opt.id)}
                  aria-pressed={active}
                  className={`rounded-xl border px-4 py-3 text-left transition-colors ${
                    active
                      ? 'border-[#1D5FD6] bg-[#F2F7FE]'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B1B31]">
                    <span className={`h-2 w-2 rounded-full ${opt.dot}`} aria-hidden="true" />
                    <span>{opt.label}</span>
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500">{opt.note}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Card 3: Detail & Foto */}
        <section className="rounded-[18px] border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(11,27,49,0.04)] sm:p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0B1B31]">
            Detail &amp; Foto Lapangan <span className="text-red-500">*</span>
          </h2>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div>
                <label htmlFor="cf-title" className="mb-1.5 block text-xs font-medium text-slate-600">
                  Judul Singkat
                </label>
                <input
                  id="cf-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Lubang berdiameter 40 cm di lajur kanan"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0B1B31] placeholder:text-slate-400 focus:border-[#1D5FD6] focus:outline-none focus:ring-2 focus:ring-[#1D5FD6]/15"
                />
              </div>

              <div>
                <label htmlFor="cf-desc" className="mb-1.5 block text-xs font-medium text-slate-600">
                  Keterangan Kondisi
                </label>
                <textarea
                  id="cf-desc"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan kondisi lapangan dan dampaknya bagi warga atau pengendara..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0B1B31] placeholder:text-slate-400 focus:border-[#1D5FD6] focus:outline-none focus:ring-2 focus:ring-[#1D5FD6]/15"
                />
              </div>
            </div>

            <div className="lg:col-span-5">
              <p className="mb-1.5 text-xs font-medium text-slate-600">
                Foto Bukti Lapangan (Opsional)
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handlePhotoSelect(e.target.files?.[0])}
                className="hidden"
              />

              {photoUrl ? (
                <div className="space-y-2.5">
                  <img
                    src={photoUrl}
                    alt="Pratinjau foto"
                    className="aspect-[16/10] w-full rounded-xl border border-slate-200 object-cover"
                  />
                  <div className="flex items-center justify-between text-xs">
                    <span className="truncate text-slate-500">{photoName || 'Foto terlampir'}</span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="font-semibold text-[#1D5FD6] hover:text-[#0B1B31]"
                      >
                        Ganti
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoUrl('');
                          setPhotoName('');
                        }}
                        className="inline-flex items-center gap-1 font-semibold text-red-600 hover:text-red-700"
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
                  className="flex h-[172px] w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] px-4 text-center transition-colors hover:border-[#1D5FD6] hover:bg-[#F2F7FE]"
                >
                  <Camera className="h-5 w-5 text-[#1D5FD6]" />
                  <span className="mt-2 text-xs font-semibold text-[#0B1B31]">
                    Pilih foto atau seret ke sini
                  </span>
                  <span className="mt-0.5 text-[11px] text-slate-500">JPG / PNG · Maks 5 MB</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-slate-500 hover:text-[#0B1B31]"
            >
              Kosongkan formulir
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-[#0E2F5A] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_4px_12px_rgba(14,47,90,0.2)] transition-colors hover:bg-[#092140]"
            >
              <Send className="h-4 w-4" />
              <span>Kirim Laporan</span>
            </button>
          </div>
        </section>
      </form>
    </div>
  );
}

export default CitizenReportFormView;
