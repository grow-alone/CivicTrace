import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { AlertCircle, ArrowLeft, CheckCircle2, Crosshair, ExternalLink, Loader2, MapPin, Plus, RefreshCw, RotateCcw, Send, Trash2, Upload, X, } from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { BANJAR_BOUNDS, BANJAR_DISTRICTS, isWithinBanjarBounds, } from '../../data/seedData';
import { Badge, Card, PageHeader, SectionHeading } from '../ui';
const OUTSIDE_BANJAR_ERROR = 'Lokasi di luar wilayah Kota Banjar. CivicTrace hanya menerima laporan di dalam wilayah Kota Banjar (Banjar, Pataruman, Purwaharja, Langensari).';
const CATEGORIES = [
    'Jalan',
    'Jembatan',
    'Drainase',
    'Lampu Jalan',
    'Trotoar',
];
const INCIDENT_TYPES = ['Kerusakan', 'Inspeksi', 'Perbaikan'];
const CONDITIONS = ['Baik', 'Rusak Ringan', 'Rusak Berat'];
const BANJAR_CENTER = [-7.3708, 108.5368];
function getTodayIso() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
function buildTrackingCode(incidentId) {
    const year = new Date().getFullYear();
    let hash = 0;
    for (let i = 0; i < incidentId.length; i += 1) {
        hash = (hash * 31 + incidentId.charCodeAt(i)) % 900;
    }
    const num = String(100 + Math.abs(hash)).padStart(3, '0');
    return `CT-${year}-${num}`;
}
function createPinIcon() {
    return L.divIcon({
        className: 'civic-picker-pin',
        html: `<div style="width:20px;height:20px;border-radius:9999px;background:#2563eb;border:3px solid #FFFFFF;box-shadow:0 3px 10px rgba(14,38,66,0.35);"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
    });
}
function MiniLocationPicker({ lat, lng, onSelect }) {
    const containerRef = useRef(null);
    const mapRef = useRef(null);
    const markerRef = useRef(null);
    const onSelectRef = useRef(onSelect);
    onSelectRef.current = onSelect;
    useEffect(() => {
        const container = containerRef.current;
        if (!container)
            return;
        const initialCenter = lat !== null && lng !== null ? [lat, lng] : BANJAR_CENTER;
        const map = L.map(container, {
            center: initialCenter,
            zoom: 13,
            minZoom: 12,
            maxBounds: L.latLngBounds([BANJAR_BOUNDS.minLat - 0.015, BANJAR_BOUNDS.minLng - 0.015], [BANJAR_BOUNDS.maxLat + 0.015, BANJAR_BOUNDS.maxLng + 0.015]),
            maxBoundsViscosity: 0.9,
            zoomControl: true,
            attributionControl: false,
        });
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
            maxZoom: 19,
        }).addTo(map);
        // Subtle visual boundary of Kota Banjar service area
        L.rectangle([
            [BANJAR_BOUNDS.minLat, BANJAR_BOUNDS.minLng],
            [BANJAR_BOUNDS.maxLat, BANJAR_BOUNDS.maxLng],
        ], {
            color: '#2563eb',
            weight: 1.25,
            dashArray: '5 5',
            fillColor: '#2563eb',
            fillOpacity: 0.03,
            interactive: false,
        }).addTo(map);
        map.on('click', (e) => {
            const nextLat = Number(e.latlng.lat.toFixed(5));
            const nextLng = Number(e.latlng.lng.toFixed(5));
            onSelectRef.current(nextLat, nextLng);
        });
        mapRef.current = map;
        const timer = window.setTimeout(() => {
            map.invalidateSize();
        }, 120);
        return () => {
            window.clearTimeout(timer);
            map.remove();
            mapRef.current = null;
            markerRef.current = null;
        };
    }, []);
    useEffect(() => {
        const map = mapRef.current;
        if (!map)
            return;
        if (lat !== null && lng !== null) {
            if (!markerRef.current) {
                markerRef.current = L.marker([lat, lng], {
                    icon: createPinIcon(),
                }).addTo(map);
            }
            else {
                markerRef.current.setLatLng([lat, lng]);
            }
            map.panTo([lat, lng], { animate: true });
        }
        else if (markerRef.current) {
            markerRef.current.remove();
            markerRef.current = null;
        }
    }, [lat, lng]);
    return (<div ref={containerRef} className="h-52 w-full rounded-xl border border-[#e5e9f0] bg-slate-100 overflow-hidden" aria-label="Peta pilih titik koordinat lokasi baru"/>);
}
export function DocumentationView() {
    const { items, selectedInfraId, appMode, addIncidentReport, navigateToApp, openInfraDetail, } = useCivic();
    const initialInfra = items.find((item) => item.id === selectedInfraId) ?? items[0];
    const [locationMode, setLocationMode] = useState('existing');
    const [existingInfraId, setExistingInfraId] = useState(initialInfra?.id ?? '');
    const [locationName, setLocationName] = useState('');
    const [address, setAddress] = useState('');
    const [district, setDistrict] = useState('');
    const [pickedLat, setPickedLat] = useState(null);
    const [pickedLng, setPickedLng] = useState(null);
    const [gpsStatus, setGpsStatus] = useState('idle');
    const [gpsMessage, setGpsMessage] = useState('');
    const [category, setCategory] = useState(initialInfra?.category ?? 'Jalan');
    const [incidentType, setIncidentType] = useState('Kerusakan');
    const [condition, setCondition] = useState('Rusak Ringan');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [date, setDate] = useState(getTodayIso);
    const [reporter, setReporter] = useState('');
    // Honest empty state: photoUrl starts empty until user uploads a real photo
    const [photoUrl, setPhotoUrl] = useState('');
    const [uploadedFileName, setUploadedFileName] = useState('');
    const [isDragging, setIsDragging] = useState(false);
    const [errors, setErrors] = useState({});
    const [savedRecord, setSavedRecord] = useState(null);
    const fileInputRef = useRef(null);
    const savedBannerRef = useRef(null);
    useEffect(() => {
        if (!selectedInfraId)
            return;
        const found = items.find((item) => item.id === selectedInfraId);
        if (found && locationMode === 'existing') {
            setExistingInfraId(found.id);
            setCategory(found.category);
        }
    }, [selectedInfraId, items, locationMode]);
    const handleSelectExistingInfra = (id) => {
        setExistingInfraId(id);
        setErrors((prev) => ({ ...prev, existingInfraId: undefined }));
        const found = items.find((item) => item.id === id);
        if (found) {
            setCategory(found.category);
        }
    };
    const handleModeSwitch = (mode) => {
        setLocationMode(mode);
        setErrors({});
        setGpsMessage('');
        if (mode === 'existing') {
            const found = items.find((item) => item.id === existingInfraId) ?? items[0];
            if (found) {
                setExistingInfraId(found.id);
                setCategory(found.category);
            }
        }
    };
    const processImageFile = (file) => {
        if (!file.type.startsWith('image/')) {
            setErrors((prev) => ({
                ...prev,
                photo: 'File harus berupa gambar (JPG, PNG, atau WebP).',
            }));
            return;
        }
        if (file.size > 4 * 1024 * 1024) {
            setErrors((prev) => ({
                ...prev,
                photo: 'Ukuran gambar maksimal 4 MB agar dapat disimpan di browser.',
            }));
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                setPhotoUrl(reader.result);
                setUploadedFileName(file.name);
                setErrors((prev) => ({ ...prev, photo: undefined }));
            }
        };
        reader.onerror = () => {
            setErrors((prev) => ({
                ...prev,
                photo: 'Gagal membaca file gambar. Silakan coba lagi.',
            }));
        };
        reader.readAsDataURL(file);
    };
    const handleFileChange = (event) => {
        const file = event.target.files?.[0];
        if (!file)
            return;
        processImageFile(file);
    };
    const handleDragOver = (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (!isDragging)
            setIsDragging(true);
    };
    const handleDragLeave = (event) => {
        event.preventDefault();
        event.stopPropagation();
        setIsDragging(false);
    };
    const handleDrop = (event) => {
        event.preventDefault();
        event.stopPropagation();
        setIsDragging(false);
        const file = event.dataTransfer.files?.[0];
        if (file) {
            processImageFile(file);
        }
    };
    const handleClearPhoto = () => {
        setPhotoUrl('');
        setUploadedFileName('');
        setErrors((prev) => ({ ...prev, photo: undefined }));
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };
    const handleUseGps = () => {
        if (typeof navigator === 'undefined' || !navigator.geolocation) {
            setGpsStatus('error');
            setGpsMessage('Browser tidak mendukung geolokasi. Klik langsung pada peta untuk menentukan titik.');
            return;
        }
        setGpsStatus('loading');
        setGpsMessage('');
        navigator.geolocation.getCurrentPosition((position) => {
            const nextLat = Number(position.coords.latitude.toFixed(5));
            const nextLng = Number(position.coords.longitude.toFixed(5));
            if (!isWithinBanjarBounds(nextLat, nextLng)) {
                setGpsStatus('error');
                setGpsMessage(OUTSIDE_BANJAR_ERROR);
                setErrors((prev) => ({ ...prev, coordinates: OUTSIDE_BANJAR_ERROR }));
                return;
            }
            setPickedLat(nextLat);
            setPickedLng(nextLng);
            setGpsStatus('idle');
            setGpsMessage('');
            setErrors((prev) => ({ ...prev, coordinates: undefined }));
        }, (err) => {
            setGpsStatus('error');
            if (err.code === err.PERMISSION_DENIED) {
                setGpsMessage('Izin lokasi ditolak. Anda tetap dapat mengklik langsung pada peta di bawah.');
            }
            else {
                setGpsMessage('Koordinat GPS tidak tersedia saat ini. Silakan klik langsung pada peta.');
            }
        }, { enableHighAccuracy: true, timeout: 8000 });
    };
    const validate = () => {
        const nextErrors = {};
        if (locationMode === 'existing') {
            if (!existingInfraId) {
                nextErrors.existingInfraId = 'Pilih lokasi infrastruktur terlebih dahulu.';
            }
        }
        else {
            if (!locationName.trim()) {
                nextErrors.locationName = 'Nama infrastruktur wajib diisi.';
            }
            if (!address.trim()) {
                nextErrors.address = 'Alamat lokasi wajib diisi.';
            }
            if (!district.trim()) {
                nextErrors.district = 'Pilih kecamatan di Kota Banjar.';
            }
            else if (!BANJAR_DISTRICTS.includes(district)) {
                nextErrors.district = 'Hanya kecamatan di wilayah Kota Banjar yang diizinkan.';
            }
            if (pickedLat === null || pickedLng === null) {
                nextErrors.coordinates = 'Tentukan titik koordinat lokasi di dalam wilayah Kota Banjar.';
            }
            else if (!isWithinBanjarBounds(pickedLat, pickedLng)) {
                nextErrors.coordinates = OUTSIDE_BANJAR_ERROR;
            }
        }
        if (!title.trim()) {
            nextErrors.title = 'Judul singkat wajib diisi.';
        }
        else if (title.trim().length < 4) {
            nextErrors.title = 'Judul singkat minimal 4 karakter.';
        }
        if (!description.trim()) {
            nextErrors.description = 'Deskripsi kondisi lapangan wajib diisi.';
        }
        else if (description.trim().length < 10) {
            nextErrors.description = 'Deskripsi minimal 10 karakter agar informatif.';
        }
        if (!date) {
            nextErrors.date = 'Tanggal dokumentasi wajib dipilih.';
        }
        return nextErrors;
    };
    const handleReset = () => {
        const fallbackInfra = items.find((item) => item.id === selectedInfraId) ?? items[0];
        setLocationMode('existing');
        setExistingInfraId(fallbackInfra?.id ?? '');
        setLocationName('');
        setAddress('');
        setDistrict('');
        setPickedLat(null);
        setPickedLng(null);
        setGpsStatus('idle');
        setGpsMessage('');
        setCategory(fallbackInfra?.category ?? 'Jalan');
        setIncidentType('Kerusakan');
        setCondition('Rusak Ringan');
        setTitle('');
        setDescription('');
        setDate(getTodayIso());
        setReporter('');
        setPhotoUrl('');
        setUploadedFileName('');
        setErrors({});
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };
    const handleSubmit = (event) => {
        event.preventDefault();
        const validationErrors = validate();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            setSavedRecord(null);
            return;
        }
        const defaultReporter = appMode === 'management' ? 'Petugas Lapangan Dinas' : 'Warga Pelapor';
        const targetExisting = locationMode === 'existing'
            ? items.find((item) => item.id === existingInfraId)
            : undefined;
        const result = addIncidentReport({
            existingInfraId: locationMode === 'existing' ? existingInfraId : 'new',
            locationName: locationMode === 'new' ? locationName.trim() : undefined,
            address: locationMode === 'new' ? address.trim() : undefined,
            district: locationMode === 'new' ? district.trim() : undefined,
            lat: locationMode === 'new' && pickedLat !== null ? pickedLat : undefined,
            lng: locationMode === 'new' && pickedLng !== null ? pickedLng : undefined,
            category,
            title: title.trim(),
            description: description.trim(),
            type: incidentType,
            condition,
            reporter: reporter.trim() || defaultReporter,
            date,
            photoUrl,
        });
        setSavedRecord({
            infraId: result.infraId,
            trackingCode: buildTrackingCode(result.incidentId),
            title: title.trim(),
            locationName: locationMode === 'new'
                ? locationName.trim()
                : targetExisting?.name ?? 'Lokasi Terdaftar',
            isNewLocation: locationMode === 'new',
        });
        setTitle('');
        setDescription('');
        setPhotoUrl('');
        setUploadedFileName('');
        setErrors({});
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        if (locationMode === 'new') {
            setLocationMode('existing');
            setExistingInfraId(result.infraId);
            setLocationName('');
            setAddress('');
            setDistrict('');
            setPickedLat(null);
            setPickedLng(null);
            setGpsMessage('');
        }
        window.requestAnimationFrame(() => {
            if (savedBannerRef.current) {
                savedBannerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
                savedBannerRef.current.focus({ preventScroll: true });
            }
            else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    };
    return (<div className="space-y-6">
      {/* Top Bar */}
      <PageHeader
        eyebrow={appMode === 'management' ? 'Dokumentasi' : 'Lapor Kerusakan'}
        title={appMode === 'management' ? 'Dokumentasi Infrastruktur' : 'Laporkan Kerusakan'}
        description="Catat laporan kerusakan atau kondisi fasilitas publik. Data tersimpan otomatis di LocalStorage browser (Data Demo)."
        actions={<button type="button" onClick={() => navigateToApp('overview')} className="ct-btn ct-btn-secondary ct-btn-sm">
            <ArrowLeft className="h-4 w-4"/>
            Kembali
          </button>}
      />

      {/* Confirmation Banner */}
      {savedRecord && (<div ref={savedBannerRef} tabIndex={-1} role="status" className="scroll-mt-24 rounded-2xl border border-emerald-200 bg-white p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-5 w-5"/>
            </span>
            <div className="min-w-0 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold text-[#0b1b31]">
                  Dokumentasi berhasil disimpan
                </p>
                <Badge tone="neutral" className="font-mono tabular-nums">
                  {savedRecord.trackingCode}
                </Badge>
              </div>
              <p className="mt-1 text-slate-600">
                Catatan <span className="font-medium text-[#0b1b31]">&ldquo;{savedRecord.title}&rdquo;</span> pada{' '}
                <span className="font-medium text-[#0b1b31]">{savedRecord.locationName}</span>
                {savedRecord.isNewLocation
                ? ' telah ditambahkan sebagai lokasi infrastruktur baru.'
                : ' telah ditambahkan ke riwayat lokasi.'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={() => openInfraDetail(savedRecord.infraId)} className="ct-btn ct-btn-primary ct-btn-sm">
              Lihat Riwayat Lokasi
              <ExternalLink className="h-3.5 w-3.5"/>
            </button>
            <button type="button" onClick={() => setSavedRecord(null)} aria-label="Tutup notifikasi" className="ct-btn ct-btn-ghost ct-btn-sm px-2.5">
              <X className="h-4 w-4"/>
            </button>
          </div>
        </div>)}

      {/* Main 2-Column Form Card */}
      <form onSubmit={handleSubmit} noValidate>
        <Card className="overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Column: Form Fields */}
            <div className="space-y-6 p-5 sm:p-6 lg:col-span-7 lg:border-r lg:border-[#e5e9f0]">
              <SectionHeading
                title="Detail Laporan"
                description="Pilih lokasi, lalu lengkapi informasi kondisi lapangan."
              />

              {/* Location Mode Toggle */}
              <div>
                <span className="ct-label">Target Lokasi</span>
                <div className="inline-flex w-full rounded-xl bg-slate-100 p-1 sm:w-auto">
                  <button type="button" onClick={() => handleModeSwitch('existing')} className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition-all sm:flex-none ${locationMode === 'existing'
            ? 'border border-slate-200 bg-white text-[#0b1b31] shadow-xs'
            : 'text-slate-500 hover:text-[#0b1b31]'}`}>
                    <MapPin className="h-3.5 w-3.5"/>
                    Lokasi Terdaftar
                  </button>
                  <button type="button" onClick={() => handleModeSwitch('new')} className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition-all sm:flex-none ${locationMode === 'new'
            ? 'border border-slate-200 bg-white text-[#0b1b31] shadow-xs'
            : 'text-slate-500 hover:text-[#0b1b31]'}`}>
                    <Plus className="h-3.5 w-3.5"/>
                    Lokasi Baru
                  </button>
                </div>
              </div>

              {/* Existing Location Selector OR New Location Inputs + Map Pin Picker */}
              {locationMode === 'existing' ? (<div>
                  <label htmlFor="doc-existing-infra" className="ct-label">
                    Pilih Lokasi Infrastruktur <span className="text-red-600">*</span>
                  </label>
                  <select id="doc-existing-infra" value={existingInfraId} onChange={(e) => handleSelectExistingInfra(e.target.value)} className={`ct-select ${errors.existingInfraId ? 'border-red-400' : ''}`}>
                    {items.length === 0 && (<option value="">Belum ada lokasi terdaftar</option>)}
                    {items.map((item) => (<option key={item.id} value={item.id}>
                        {item.name} ({item.district})
                      </option>))}
                  </select>
                  {errors.existingInfraId && (<p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
                      <AlertCircle className="h-3.5 w-3.5"/>
                      {errors.existingInfraId}
                    </p>)}
                </div>) : (<div className="space-y-4 rounded-xl border border-[#e5e9f0] bg-slate-50/60 p-4">
                  <div>
                    <label htmlFor="doc-location-name" className="ct-label">
                      Nama Infrastruktur <span className="text-red-600">*</span>
                    </label>
                    <input id="doc-location-name" type="text" value={locationName} onChange={(e) => {
                setLocationName(e.target.value);
                if (errors.locationName) {
                    setErrors((prev) => ({ ...prev, locationName: undefined }));
                }
            }} placeholder="Contoh: Jalan Ahmad Yani Segmen Utara" className={`ct-input ${errors.locationName ? 'border-red-400' : ''}`}/>
                    {errors.locationName && (<p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
                        <AlertCircle className="h-3.5 w-3.5"/>
                        {errors.locationName}
                      </p>)}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="doc-address" className="ct-label">
                        Alamat <span className="text-red-600">*</span>
                      </label>
                      <input id="doc-address" type="text" value={address} onChange={(e) => {
                setAddress(e.target.value);
                if (errors.address) {
                    setErrors((prev) => ({ ...prev, address: undefined }));
                }
            }} placeholder="Contoh: Jl. Ahmad Yani No. 24" className={`ct-input ${errors.address ? 'border-red-400' : ''}`}/>
                      {errors.address && (<p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
                          <AlertCircle className="h-3.5 w-3.5"/>
                          {errors.address}
                        </p>)}
                    </div>

                    <div>
                      <label htmlFor="doc-district" className="ct-label">
                        Kecamatan (Kota Banjar) <span className="text-red-600">*</span>
                      </label>
                      <select id="doc-district" value={district} onChange={(e) => {
                setDistrict(e.target.value);
                if (errors.district) {
                    setErrors((prev) => ({ ...prev, district: undefined }));
                }
            }} className={`ct-select ${errors.district ? 'border-red-400' : ''}`}>
                        <option value="">Pilih Kecamatan di Kota Banjar</option>
                        {BANJAR_DISTRICTS.map((d) => (<option key={d} value={d}>
                            {d}
                          </option>))}
                      </select>
                      {errors.district && (<p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
                          <AlertCircle className="h-3.5 w-3.5"/>
                          {errors.district}
                        </p>)}
                    </div>
                  </div>

                  {/* Real Interactive Map Pin Picker + GPS */}
                  <div className="space-y-3 border-t border-[#e5e9f0] pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#0b1b31]">
                          Titik Koordinat Lokasi
                        </p>
                        <p className="text-xs text-slate-500">
                          Klik pada peta Kota Banjar untuk menandai titik, atau gunakan GPS.
                        </p>
                      </div>
                      <button type="button" onClick={handleUseGps} disabled={gpsStatus === 'loading'} className="ct-btn ct-btn-secondary ct-btn-sm disabled:opacity-60">
                        {gpsStatus === 'loading' ? (<Loader2 className="h-3.5 w-3.5 animate-spin"/>) : (<Crosshair className="h-3.5 w-3.5"/>)}
                        {gpsStatus === 'loading'
                ? 'Mencari Lokasi...'
                : 'Gunakan Lokasi Saya (GPS)'}
                      </button>
                    </div>

                    <MiniLocationPicker lat={pickedLat} lng={pickedLng} onSelect={(lat, lng) => {
                if (!isWithinBanjarBounds(lat, lng)) {
                    setErrors((prev) => ({ ...prev, coordinates: OUTSIDE_BANJAR_ERROR }));
                    return;
                }
                setPickedLat(lat);
                setPickedLng(lng);
                setGpsMessage('');
                setErrors((prev) => ({ ...prev, coordinates: undefined }));
            }}/>

                    {/* Manual Coordinate Inputs (synced with map pin, geofenced to Kota Banjar) */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label htmlFor="doc-lat" className="mb-1 block text-[11px] font-semibold text-slate-500">
                          Latitude (Manual)
                        </label>
                        <input id="doc-lat" type="number" step="0.0001" value={pickedLat ?? ''} onChange={(e) => {
                const val = e.target.value === '' ? null : Number(e.target.value);
                setPickedLat(val);
                if (val !== null && pickedLng !== null) {
                    setErrors((prev) => ({
                        ...prev,
                        coordinates: isWithinBanjarBounds(val, pickedLng)
                            ? undefined
                            : OUTSIDE_BANJAR_ERROR,
                    }));
                }
            }} placeholder="-7.37000" className="ct-input text-xs tabular-nums"/>
                      </div>
                      <div>
                        <label htmlFor="doc-lng" className="mb-1 block text-[11px] font-semibold text-slate-500">
                          Longitude (Manual)
                        </label>
                        <input id="doc-lng" type="number" step="0.0001" value={pickedLng ?? ''} onChange={(e) => {
                const val = e.target.value === '' ? null : Number(e.target.value);
                setPickedLng(val);
                if (pickedLat !== null && val !== null) {
                    setErrors((prev) => ({
                        ...prev,
                        coordinates: isWithinBanjarBounds(pickedLat, val)
                            ? undefined
                            : OUTSIDE_BANJAR_ERROR,
                    }));
                }
            }} placeholder="108.53500" className="ct-input text-xs tabular-nums"/>
                      </div>
                    </div>

                    {errors.coordinates && (<p className="flex items-start gap-1.5 text-xs text-red-600">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5"/>
                        <span>{errors.coordinates}</span>
                      </p>)}

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      {pickedLat !== null && pickedLng !== null ? (<span className="font-mono text-slate-700 tabular-nums">
                          Koordinat terpilih: {pickedLat.toFixed(5)}, {pickedLng.toFixed(5)}
                        </span>) : (<span className="text-slate-500">
                          Belum dipilih (default: pusat Kota Banjar)
                        </span>)}
                      {pickedLat !== null && pickedLng !== null && (<button type="button" onClick={() => {
                    setPickedLat(null);
                    setPickedLng(null);
                }} className="ct-btn ct-btn-ghost ct-btn-sm px-2">
                          Reset pin
                        </button>)}
                    </div>

                    {gpsMessage && (<p className="flex items-center gap-1 text-xs text-amber-700">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0"/>
                        {gpsMessage}
                      </p>)}
                  </div>
                </div>)}

              <div className="space-y-5 border-t border-[#e5e9f0] pt-5">
                {/* Category */}
                <div>
                  <label htmlFor="doc-category" className="ct-label">
                    Kategori Infrastruktur
                  </label>
                  <select id="doc-category" value={category} onChange={(e) => setCategory(e.target.value)} className="ct-select">
                    {CATEGORIES.map((cat) => (<option key={cat} value={cat}>
                        {cat}
                      </option>))}
                  </select>
                </div>

                {/* Incident Type & Field Condition */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="doc-type" className="ct-label">
                      Jenis Catatan
                    </label>
                    <select id="doc-type" value={incidentType} onChange={(e) => setIncidentType(e.target.value)} className="ct-select">
                      {INCIDENT_TYPES.map((typeOption) => (<option key={typeOption} value={typeOption}>
                          {typeOption}
                        </option>))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="doc-condition" className="ct-label">
                      Kondisi Lapangan
                    </label>
                    <select id="doc-condition" value={condition} onChange={(e) => setCondition(e.target.value)} className="ct-select">
                      {CONDITIONS.map((condOption) => (<option key={condOption} value={condOption}>
                          {condOption}
                        </option>))}
                    </select>
                  </div>
                </div>

                {/* Short Title */}
                <div>
                  <label htmlFor="doc-title" className="ct-label">
                    Judul Singkat <span className="text-red-600">*</span>
                  </label>
                  <input id="doc-title" type="text" value={title} onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) {
                setErrors((prev) => ({ ...prev, title: undefined }));
            }
        }} placeholder="Contoh: Lubang berdiameter 40 cm di lajur kanan" className={`ct-input ${errors.title ? 'border-red-400' : ''}`}/>
                  {errors.title && (<p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
                      <AlertCircle className="h-3.5 w-3.5"/>
                      {errors.title}
                    </p>)}
                </div>

                {/* Description */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="doc-description" className="ct-label mb-0">
                      Deskripsi <span className="text-red-600">*</span>
                    </label>
                    <span className="text-xs text-slate-400 tabular-nums">
                      {description.trim().length} karakter
                    </span>
                  </div>
                  <textarea id="doc-description" rows={4} value={description} onChange={(e) => {
            setDescription(e.target.value);
            if (errors.description) {
                setErrors((prev) => ({ ...prev, description: undefined }));
            }
        }} placeholder="Jelaskan detail kondisi infrastruktur, dampak terhadap pengguna jalan, serta estimasi skala kerusakan atau hasil inspeksi..." className={`ct-textarea min-h-[112px] resize-y ${errors.description ? 'border-red-400' : ''}`}/>
                  {errors.description && (<p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
                      <AlertCircle className="h-3.5 w-3.5"/>
                      {errors.description}
                    </p>)}
                </div>

                {/* Date & Reporter */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="doc-date" className="ct-label">
                      Tanggal Dokumentasi <span className="text-red-600">*</span>
                    </label>
                    <input id="doc-date" type="date" value={date} onChange={(e) => {
            setDate(e.target.value);
            if (errors.date) {
                setErrors((prev) => ({ ...prev, date: undefined }));
            }
        }} className={`ct-input tabular-nums ${errors.date ? 'border-red-400' : ''}`}/>
                    {errors.date && (<p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
                        <AlertCircle className="h-3.5 w-3.5"/>
                        {errors.date}
                      </p>)}
                  </div>

                  <div>
                    <label htmlFor="doc-reporter" className="ct-label">
                      Nama Pelapor <span className="font-normal text-slate-400">(Opsional)</span>
                    </label>
                    <input id="doc-reporter" type="text" value={reporter} onChange={(e) => setReporter(e.target.value)} placeholder={appMode === 'management'
            ? 'Petugas Lapangan Dinas'
            : 'Warga Pelapor'} className="ct-input"/>
                  </div>
                </div>
              </div>
          </div>

          {/* Right Column: Honest Drag-and-Drop Photo Upload */}
          <div className="space-y-5 p-5 sm:p-6 lg:col-span-5">
            <SectionHeading
              title="Foto Dokumentasi"
              description="Tambahkan bukti visual kondisi lapangan (opsional)."
            />
            <div>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="sr-only" id="doc-photo-upload"/>

              {photoUrl ? (<div className="space-y-3">
                  <div className="relative overflow-hidden rounded-xl border border-[#e5e9f0] bg-slate-100 aspect-[16/10]">
                    <img src={photoUrl} alt="Pratinjau foto dokumentasi yang diunggah" className="h-full w-full object-cover"/>
                  </div>

                  {uploadedFileName && (<p className="text-xs text-slate-600 truncate">
                      File: <span className="font-medium text-[#0b1b31]">{uploadedFileName}</span>
                    </p>)}

                  <div className="flex items-center gap-2.5">
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="ct-btn ct-btn-secondary ct-btn-sm flex-1">
                      <RefreshCw className="h-3.5 w-3.5"/>
                      Ganti Foto
                    </button>
                    <button type="button" onClick={handleClearPhoto} className="ct-btn ct-btn-secondary ct-btn-sm text-red-600">
                      <Trash2 className="h-3.5 w-3.5"/>
                      Hapus
                    </button>
                  </div>
                </div>) : (<div role="button" tabIndex={0} onClick={() => fileInputRef.current?.click()} onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                }
            }} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop} className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors cursor-pointer ${isDragging
                ? 'border-blue-600 bg-blue-50/40'
                : 'border-slate-300 bg-slate-50/70 hover:border-slate-400 hover:bg-slate-50'}`}>
                  <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-xs">
                    <Upload className="h-5 w-5"/>
                  </div>
                  <p className="text-sm font-semibold text-[#0b1b31]">
                    Tarik foto ke sini atau klik untuk memilih foto
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Format JPG, PNG, atau WebP (maks. 4 MB)
                  </p>
                  <p className="mt-3 text-[11px] text-slate-400">
                    Foto diproses lokal di browser. Anda tetap dapat mengirim laporan tanpa foto.
                  </p>
                </div>)}

              {errors.photo && (<p className="mt-2 flex items-center gap-1 text-xs text-red-600">
                  <AlertCircle className="h-3.5 w-3.5"/>
                  {errors.photo}
                </p>)}
            </div>

            <div className="rounded-xl border border-[#e5e9f0] bg-slate-50/60 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Tips foto yang baik</p>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-600">
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400"/>
                  Ambil dari jarak cukup agar seluruh objek dan sekitarnya terlihat.
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400"/>
                  Pastikan pencahayaan memadai, hindari foto yang blur atau terbalik.
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400"/>
                  Sertakan detail kerusakan sebagai bukti pendukung penanganan.
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-[#e5e9f0] bg-slate-50/40 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-xs text-slate-500">
            Catatan baru langsung memperbarui peta, analitik, dan tabel laporan.
          </p>
          <div className="flex items-center gap-2.5 sm:justify-end">
            <button type="button" onClick={handleReset} className="ct-btn ct-btn-secondary">
              <RotateCcw className="h-4 w-4"/>
              Reset
            </button>
            <button type="submit" className="ct-btn ct-btn-primary">
              <Send className="h-4 w-4"/>
              Kirim Dokumentasi
            </button>
          </div>
        </div>
        </Card>
      </form>
    </div>);
}
export default DocumentationView;
