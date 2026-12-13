import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  FilePlus2,
  GitBranch,
  History,
  ImageOff,
  Info,
  MapPin,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import {
  getDamageIncidentCount,
  isActiveRecurringLocation,
  isRecurringLocation,
} from '../../data/seedData';
import type {
  ConditionStatus,
  IncidentType,
  InfrastructureItem,
  ResolutionStatus,
} from '../../types/civic';
import { BeforeAfterSlider } from '../BeforeAfterSlider';
import { StatusIndicator } from '../StatusIndicator';

type DetailTabKey = 'riwayat' | 'dokumentasi' | 'terkait';

const RESOLUTION_STATUS_OPTIONS: ResolutionStatus[] = [
  'Dilaporkan',
  'Diverifikasi',
  'Dalam Penanganan',
  'Selesai',
];

const CONDITION_OPTIONS: ConditionStatus[] = ['Baik', 'Rusak Ringan', 'Rusak Berat'];

function getTimelineDotColor(type: IncidentType, condition: ConditionStatus): string {
  if (type === 'Perbaikan') return 'bg-[#16A34A]';
  if (type === 'Inspeksi') return 'bg-[#1D5FD6]';
  if (condition === 'Rusak Berat') return 'bg-[#EF4444]';
  return 'bg-[#F59E0B]';
}

function formatDateId(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
  ];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  return `${day} ${months[monthIdx] ?? parts[1]} ${parts[0]}`;
}

export const InfrastructureDetailView: React.FC = () => {
  const {
    items,
    selectedInfraId,
    appMode,
    navigateToApp,
    openInfraDetail,
    updateInfrastructureManagement,
  } = useCivic();

  const [activeTab, setActiveTab] = useState<DetailTabKey>('riwayat');

  const item: InfrastructureItem | undefined = useMemo(() => {
    if (items.length === 0) return undefined;
    return items.find((entry) => entry.id === selectedInfraId) ?? items[0];
  }, [items, selectedInfraId]);

  // Management draft state synced to selected item
  const [draftStatus, setDraftStatus] = useState<ResolutionStatus>('Dilaporkan');
  const [draftCondition, setDraftCondition] = useState<ConditionStatus>('Rusak Ringan');
  const [draftBeforePhoto, setDraftBeforePhoto] = useState<string>('');
  const [draftBeforeCaption, setDraftBeforeCaption] = useState<string>('');
  const [draftAfterPhoto, setDraftAfterPhoto] = useState<string>('');
  const [draftAfterCaption, setDraftAfterCaption] = useState<string>('');
  const [managementNote, setManagementNote] = useState<string>('');
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const beforeFileInputRef = useRef<HTMLInputElement | null>(null);
  const afterFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!item) return;
    setDraftStatus(item.resolutionStatus);
    setDraftCondition(item.condition);
    setDraftBeforePhoto(item.beforePhotoUrl || '');
    setDraftBeforeCaption(item.beforeCaption || '');
    setDraftAfterPhoto(item.afterPhotoUrl || '');
    setDraftAfterCaption(item.afterCaption || '');
    setManagementNote('');
    setSaveFeedback(null);
    setPhotoError(null);
  }, [item?.id]);

  const sortedIncidents = useMemo(() => {
    if (!item) return [];
    return [...item.incidents].sort((a, b) => b.date.localeCompare(a.date));
  }, [item]);

  const damageCount = useMemo(() => (item ? getDamageIncidentCount(item) : 0), [item]);
  const activeRecurring = useMemo(() => (item ? isActiveRecurringLocation(item) : false), [item]);
  const historicalRecurring = useMemo(() => (item ? isRecurringLocation(item) : false), [item]);
  const resolvedCount = useMemo(
    () => (item ? item.incidents.filter((inc) => inc.resolutionStatus === 'Selesai').length : 0),
    [item]
  );

  const uniqueIncidentPhotos = useMemo(() => {
    const seen = new Set<string>();
    if (item?.beforePhotoUrl) seen.add(item.beforePhotoUrl);
    if (item?.afterPhotoUrl) seen.add(item.afterPhotoUrl);
    return sortedIncidents.filter((inc) => {
      if (!inc.photoUrl || !inc.photoUrl.trim()) return false;
      if (seen.has(inc.photoUrl)) return false;
      seen.add(inc.photoUrl);
      return true;
    });
  }, [sortedIncidents, item?.beforePhotoUrl, item?.afterPhotoUrl]);

  const totalRealPhotoCount = useMemo(() => {
    if (!item) return 0;
    let count = uniqueIncidentPhotos.length;
    if (item.beforePhotoUrl.trim()) count += 1;
    if (item.afterPhotoUrl.trim()) count += 1;
    return count;
  }, [item, uniqueIncidentPhotos.length]);

  const relatedItems = useMemo(() => {
    if (!item) return [];
    return items
      .filter(
        (other) =>
          other.id !== item.id &&
          (other.district === item.district || other.category === item.category)
      )
      .sort((a, b) => getDamageIncidentCount(b) - getDamageIncidentCount(a));
  }, [items, item]);

  const handleDraftStatusSelect = (nextStatus: ResolutionStatus) => {
    setDraftStatus(nextStatus);
    if (nextStatus === 'Selesai') {
      setDraftCondition('Baik');
    }
    setSaveFeedback(null);
  };

  const handlePhotoFileChange = (
    target: 'before' | 'after',
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setPhotoError(null);
    if (!file.type.startsWith('image/')) {
      setPhotoError('Pilih file gambar yang valid (JPG, PNG, atau WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError('Ukuran file gambar maksimal 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        if (target === 'before') {
          setDraftBeforePhoto(reader.result);
        } else {
          setDraftAfterPhoto(reader.result);
        }
        setSaveFeedback(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveManagement = (event: React.FormEvent) => {
    event.preventDefault();
    if (!item) return;

    updateInfrastructureManagement(item.id, {
      resolutionStatus: draftStatus,
      condition: draftCondition,
      beforePhotoUrl: draftBeforePhoto,
      beforeCaption: draftBeforeCaption.trim(),
      afterPhotoUrl: draftAfterPhoto,
      afterCaption: draftAfterCaption.trim(),
      managementNote: managementNote.trim() || undefined,
    });

    setManagementNote('');
    setPhotoError(null);
    setSaveFeedback('Perubahan penanganan dan bukti visual berhasil disimpan.');
    window.setTimeout(() => {
      setSaveFeedback(null);
    }, 3500);
  };

  if (!item) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-10 text-center shadow-xs">
        <p className="text-base font-bold text-[#0E2642]">Data infrastruktur belum tersedia</p>
        <p className="text-sm text-slate-500 mt-1">
          Kembali ke peta atau tambahkan laporan dokumentasi baru untuk mulai mencatat lokasi.
        </p>
        <button
          type="button"
          onClick={() => navigateToApp(appMode === 'management' ? 'reports' : 'map')}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0E2642] hover:bg-[#16365C] text-white text-sm font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{appMode === 'management' ? 'Kembali ke Reports' : 'Kembali ke Peta'}</span>
        </button>
      </div>
    );
  }

  const tabs: Array<{ key: DetailTabKey; label: string; count: number; icon: React.ReactNode }> = [
    {
      key: 'riwayat',
      label: 'Riwayat Kerusakan',
      count: item.incidents.length,
      icon: <History className="w-4 h-4" />,
    },
    {
      key: 'dokumentasi',
      label: 'Dokumentasi',
      count: totalRealPhotoCount,
      icon: <Camera className="w-4 h-4" />,
    },
    {
      key: 'terkait',
      label: 'Insiden Terkait',
      count: relatedItems.length,
      icon: <GitBranch className="w-4 h-4" />,
    },
  ];

  const comparisonCaption = useMemo(() => {
    const parts: string[] = [];
    if (item.beforeCaption.trim()) {
      parts.push(`Sebelum: ${item.beforeCaption.trim()}`);
    }
    if (item.resolutionStatus === 'Selesai' && item.afterPhotoUrl.trim() && item.afterCaption.trim()) {
      parts.push(`Sesudah: ${item.afterCaption.trim()}`);
    }
    return parts.join(' | ');
  }, [item.beforeCaption, item.afterCaption, item.afterPhotoUrl, item.resolutionStatus]);

  return (
    <div className="space-y-4">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigateToApp(appMode === 'management' ? 'reports' : 'map')}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-sm font-semibold text-[#0E2642] hover:bg-slate-50 transition-colors shadow-xs"
        >
          <ArrowLeft className="w-4 h-4 text-slate-600" />
          <span>{appMode === 'management' ? 'Kembali ke Reports' : 'Kembali ke Peta'}</span>
        </button>

        {appMode === 'public' && (
          <button
            type="button"
            onClick={() => navigateToApp('documentation', item.id)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0E2642] hover:bg-[#16365C] text-white text-sm font-semibold transition-colors shadow-xs"
          >
            <FilePlus2 className="w-4 h-4" />
            <span>Laporkan Kerusakan</span>
          </button>
        )}
      </div>

      {/* Infrastructure Header Card */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row gap-5 items-start">
          {/* Thumbnail */}
          <div className="w-full md:w-52 lg:w-60 aspect-[16/10] md:aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
            {item.thumbnailUrl ? (
              <img
                src={item.thumbnailUrl}
                alt={item.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-slate-400 px-3 text-center">
                <ImageOff className="w-6 h-6" />
                <span className="text-xs font-medium">Belum ada foto dokumentasi</span>
              </div>
            )}
          </div>

          {/* Meta Info */}
          <div className="flex-1 min-w-0 space-y-2.5">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-xl sm:text-2xl font-bold text-[#0E2642] tracking-tight">
                {item.name}
              </h1>
              <StatusIndicator status={item.condition} />
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>
                  {item.address}, {item.district}
                </span>
              </span>
              <span className="text-slate-300">|</span>
              <span className="font-medium text-slate-600">{item.category}</span>
              <span className="text-slate-300">|</span>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Pembaruan {formatDateId(item.lastUpdated)}</span>
              </span>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed max-w-3xl pt-0.5">
              {item.summary}
            </p>
          </div>
        </div>

        {/* Public Mode: 4-Step Citizen Progress Bar */}
        {appMode === 'public' && (
          <div className="mt-5 pt-5 border-t border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold text-[#0E2642]">
                Tahap Penanganan Saat Ini
              </span>
              <StatusIndicator status={item.resolutionStatus} />
            </div>

            <ol className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {RESOLUTION_STATUS_OPTIONS.map((step, index) => {
                const currentIdx = RESOLUTION_STATUS_OPTIONS.indexOf(item.resolutionStatus);
                const isCompleted = index < currentIdx || (index === currentIdx && step === 'Selesai');
                const isCurrent = index === currentIdx && step !== 'Selesai';

                return (
                  <li
                    key={step}
                    className={`rounded-lg border px-3 py-2.5 flex items-center gap-2.5 transition-colors ${
                      isCompleted
                        ? 'bg-white border-slate-200 text-[#0E2642]'
                        : isCurrent
                          ? 'bg-white border-[#1D5FD6] text-[#0E2642]'
                          : 'bg-slate-50 border-slate-200 text-slate-400'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full text-[11px] font-mono tabular-nums font-bold flex items-center justify-center shrink-0 ${
                        isCompleted
                          ? 'bg-[#16A34A] text-white'
                          : isCurrent
                            ? 'bg-[#1D5FD6] text-white'
                            : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {isCompleted ? <Check className="w-3 h-3" /> : index + 1}
                    </span>
                    <span className="text-xs font-semibold leading-tight">{step}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </section>

      {/* Management Mode: ONE Unified "Kelola Penanganan & Bukti" Workspace */}
      {appMode === 'management' && (
        <form
          onSubmit={handleSaveManagement}
          className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
            <div>
              <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0E2642]">
                <ShieldCheck className="w-4 h-4 text-[#1D5FD6]" />
                <span>Kelola Penanganan &amp; Bukti</span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Perbarui status penanganan, kondisi fisik, dan foto bukti sebelum atau sesudah perbaikan di satu tempat.
              </p>
            </div>
            <StatusIndicator status={draftStatus} />
          </div>

          {/* Row 1: Status Penanganan & Kondisi Fisik (Segmented Controls) */}
          <div className="flex flex-col xl:flex-row xl:items-end gap-4">
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[#0E2642]">
                Status Penanganan
              </span>
              <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100/90 p-1">
                {RESOLUTION_STATUS_OPTIONS.map((opt) => {
                  const active = draftStatus === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleDraftStatusSelect(opt)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-[#0E2642] text-white shadow-xs'
                          : 'text-slate-600 hover:text-[#0E2642]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[#0E2642]">Kondisi Fisik</span>
              <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100/90 p-1">
                {CONDITION_OPTIONS.map((cond) => {
                  const active = draftCondition === cond;
                  return (
                    <button
                      key={cond}
                      type="button"
                      onClick={() => {
                        setDraftCondition(cond);
                        setSaveFeedback(null);
                      }}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-[#0E2642] text-white shadow-xs'
                          : 'text-slate-600 hover:text-[#0E2642]'
                      }`}
                    >
                      {cond}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Row 2: Bukti Foto (Manual Edit oleh Pengelola) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            {/* Foto Sebelum */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#0E2642]">Foto Sebelum</span>
                <div className="flex items-center gap-1.5">
                  <input
                    ref={beforeFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePhotoFileChange('before', e)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => beforeFileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-[11px] font-semibold text-[#0E2642] transition-colors"
                  >
                    <Upload className="w-3 h-3 text-[#1D5FD6]" />
                    <span>{draftBeforePhoto ? 'Ganti' : 'Unggah'}</span>
                  </button>
                  {draftBeforePhoto && (
                    <button
                      type="button"
                      onClick={() => {
                        setDraftBeforePhoto('');
                        setSaveFeedback(null);
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-[11px] font-medium text-slate-600 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-20 h-14 rounded-lg overflow-hidden bg-white border border-slate-200 shrink-0 flex items-center justify-center">
                  {draftBeforePhoto ? (
                    <img
                      src={draftBeforePhoto}
                      alt="Pratinjau foto sebelum"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-[10px] text-slate-400 text-center px-1">
                      Belum ada foto
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  value={draftBeforeCaption}
                  onChange={(e) => {
                    setDraftBeforeCaption(e.target.value);
                    setSaveFeedback(null);
                  }}
                  placeholder="Keterangan foto sebelum (opsional)"
                  aria-label="Keterangan foto sebelum"
                  className="flex-1 min-w-0 h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs text-[#0E2642] placeholder:text-slate-400 focus:border-[#1D5FD6] focus:outline-none"
                />
              </div>
            </div>

            {/* Foto Sesudah Perbaikan */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#0E2642]">
                  Foto Sesudah Perbaikan
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    ref={afterFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePhotoFileChange('after', e)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => afterFileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-[11px] font-semibold text-[#0E2642] transition-colors"
                  >
                    <Upload className="w-3 h-3 text-[#1D5FD6]" />
                    <span>{draftAfterPhoto ? 'Ganti' : 'Unggah'}</span>
                  </button>
                  {draftAfterPhoto && (
                    <button
                      type="button"
                      onClick={() => {
                        setDraftAfterPhoto('');
                        setSaveFeedback(null);
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-[11px] font-medium text-slate-600 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-20 h-14 rounded-lg overflow-hidden bg-white border border-slate-200 shrink-0 flex items-center justify-center">
                  {draftAfterPhoto ? (
                    <img
                      src={draftAfterPhoto}
                      alt="Pratinjau foto sesudah"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-[10px] text-slate-400 text-center px-1">
                      Belum diunggah
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  value={draftAfterCaption}
                  onChange={(e) => {
                    setDraftAfterCaption(e.target.value);
                    setSaveFeedback(null);
                  }}
                  placeholder="Keterangan foto sesudah (opsional)"
                  aria-label="Keterangan foto sesudah"
                  className="flex-1 min-w-0 h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs text-[#0E2642] placeholder:text-slate-400 focus:border-[#1D5FD6] focus:outline-none"
                />
              </div>

              {draftStatus === 'Selesai' && !draftAfterPhoto && (
                <p className="text-[11px] text-slate-600 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[#1D5FD6] shrink-0" />
                  <span>Unggah foto sesudah perbaikan agar tampil di perbandingan visual.</span>
                </p>
              )}
            </div>
          </div>

          {/* Row 3: Catatan Penanganan & Save Button */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 pt-1">
            <div className="flex-1 space-y-1.5">
              <label
                htmlFor="management-note-input"
                className="block text-xs font-semibold text-[#0E2642]"
              >
                Catatan Penanganan (Opsional)
              </label>
              <input
                id="management-note-input"
                type="text"
                value={managementNote}
                onChange={(e) => setManagementNote(e.target.value)}
                placeholder="Isi ringkasan tindakan jika ingin menambahkan entri baru ke linimasa riwayat"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white text-xs text-[#0E2642] placeholder:text-slate-400 focus:border-[#1D5FD6] focus:outline-none transition-colors"
              />
            </div>

            <button
              type="submit"
              className="h-10 px-5 rounded-lg bg-[#0E2642] hover:bg-[#16365C] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors shrink-0"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan Perubahan</span>
            </button>
          </div>

          {(saveFeedback || photoError) && (
            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-3 text-xs">
              {saveFeedback && (
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#15803D]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{saveFeedback}</span>
                </span>
              )}
              {photoError && (
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#B91C1C]">
                  <AlertTriangle className="w-4 h-4" />
                  <span>{photoError}</span>
                </span>
              )}
            </div>
          )}
        </form>
      )}

      {/* Recurring Issue Status Banner */}
      {activeRecurring ? (
        <div
          role="alert"
          className={`rounded-xl border border-slate-200 bg-slate-50 border-l-2 px-4 py-3 flex items-start sm:items-center gap-3 text-slate-700 ${
            item.condition === 'Rusak Berat' ? 'border-l-[#DC2626]' : 'border-l-[#D97706]'
          }`}
        >
          <AlertTriangle
            className={`w-4 h-4 shrink-0 mt-0.5 sm:mt-0 ${
              item.condition === 'Rusak Berat' ? 'text-[#DC2626]' : 'text-[#D97706]'
            }`}
          />
          <p className="text-xs leading-relaxed">
            <strong className="font-semibold text-[#0E2642]">Indikasi Masalah Berulang:</strong>{' '}
            Terdeteksi{' '}
            <span className="tabular-nums font-semibold text-[#0E2642]">{damageCount}</span> catatan
            kerusakan pada lokasi yang sama (ambang deteksi minimal 2 insiden). Perlu evaluasi
            penanganan jangka panjang.
          </p>
        </div>
      ) : historicalRecurring ? (
        <div
          role="status"
          className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 flex items-start sm:items-center gap-3 text-slate-700"
        >
          <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5 sm:mt-0" />
          <p className="text-xs leading-relaxed">
            Riwayat masalah berulang di lokasi ini telah selesai ditangani.
          </p>
        </div>
      ) : null}

      {/* Animated Tabs Container */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Tab Strip */}
        <div
          role="tablist"
          aria-label="Detail infrastruktur"
          className="flex items-center gap-1 px-4 pt-3 border-b border-slate-200 overflow-x-auto"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.key)}
                className={`relative px-4 py-2.5 text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors ${
                  isActive ? 'text-[#0E2642]' : 'text-slate-500 hover:text-[#0E2642]'
                }`}
              >
                <span className={isActive ? 'text-[#1D5FD6]' : 'text-slate-400'}>{tab.icon}</span>
                <span>{tab.label}</span>
                <span
                  className={`font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded-md ${
                    isActive ? 'bg-slate-100 text-[#0E2642]' : 'bg-slate-100/70 text-slate-500'
                  }`}
                >
                  {tab.count}
                </span>
                {isActive && (
                  <motion.span
                    layoutId="infra-detail-tab-indicator"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[#1D5FD6]"
                    transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Panels */}
        <div className="p-5">
          <AnimatePresence mode="wait">
            {activeTab === 'riwayat' && (
              <motion.div
                key="riwayat"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
              >
                {/* Left Column: Read-Only Chronological Vertical Timeline */}
                <div className="lg:col-span-7 space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-[#0E2642]">
                      Linimasa Riwayat Infrastruktur
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Catatan kronologis laporan warga, inspeksi teknis, dan perbaikan pada titik ini.
                    </p>
                  </div>

                  {sortedIncidents.length > 0 ? (
                    <ol className="relative border-l border-slate-200 ml-2.5 space-y-5">
                      {sortedIncidents.map((inc) => (
                        <li
                          key={inc.id}
                          className="pl-5 relative pb-5 border-b border-slate-100 last:border-b-0 last:pb-0"
                        >
                          <span
                            className={`absolute -left-[4.5px] top-1.5 w-2 h-2 rounded-full ${getTimelineDotColor(
                              inc.type,
                              inc.condition
                            )}`}
                          />

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs text-slate-500 tabular-nums">
                              {formatDateId(inc.date)} &middot; {inc.type}
                            </span>
                            <StatusIndicator status={inc.resolutionStatus} subtle />
                          </div>

                          <h4 className="mt-1 text-sm font-semibold text-[#0E2642]">
                            {inc.title}
                          </h4>
                          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                            {inc.description}
                          </p>
                          <p className="mt-2 text-[11px] text-slate-400">
                            Pelapor: {inc.reporter}
                          </p>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
                      <p className="text-sm font-semibold text-[#0E2642]">
                        Belum ada catatan riwayat
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Tambahkan laporan pertama untuk mulai melacak kondisi lokasi ini.
                      </p>
                    </div>
                  )}
                </div>

                {/* Right Column: Before/After Visual Comparison */}
                <div className="lg:col-span-5">
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                    <div>
                      <h3 className="text-base font-bold text-[#0E2642]">
                        Perbandingan Bukti Visual
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Geser pembatas untuk membandingkan kondisi sebelum dan sesudah penanganan.
                      </p>
                    </div>

                    {item.beforePhotoUrl ? (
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
                    ) : (
                      <div className="aspect-[16/10] w-full rounded-xl border border-dashed border-slate-300 bg-white flex flex-col items-center justify-center gap-2 text-slate-400 p-4 text-center">
                        <ImageOff className="w-7 h-7" />
                        <p className="text-xs font-semibold text-slate-600">
                          Belum ada foto dokumentasi
                        </p>
                        <p className="text-[11px] text-slate-500 max-w-xs">
                          Unggah foto kondisi lapangan melalui formulir laporan atau panel pengelola.
                        </p>
                      </div>
                    )}

                    {comparisonCaption && (
                      <p className="text-xs text-slate-500 leading-relaxed pt-0.5">
                        {comparisonCaption}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'dokumentasi' && (
              <motion.div
                key="dokumentasi"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#0E2642]">
                      Arsip Foto Dokumentasi Lapangan
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Hanya menampilkan foto bukti nyata yang telah diunggah untuk lokasi ini.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateToApp('documentation', item.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0E2642] hover:bg-[#16365C] text-white text-xs font-semibold transition-colors"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Tambah Dokumentasi</span>
                  </button>
                </div>

                {/* Primary Before & After Photo Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <article className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                    <div className="relative aspect-[16/10] bg-slate-100">
                      {item.beforePhotoUrl.trim() ? (
                        <>
                          <img
                            src={item.beforePhotoUrl}
                            alt={`Sebelum: ${item.name}`}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#0E2642]/90 text-white text-xs font-semibold">
                            Foto Sebelum
                          </span>
                        </>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-slate-400">
                          <ImageOff className="w-6 h-6" />
                          <span className="text-xs font-medium text-slate-500">
                            Belum ada foto kondisi awal.
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <h4 className="text-sm font-bold text-[#0E2642]">
                        Dokumentasi Kondisi Awal
                      </h4>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {item.beforeCaption.trim() || 'Belum ada keterangan foto kondisi awal.'}
                      </p>
                    </div>
                  </article>

                  <article className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                    <div className="relative aspect-[16/10] bg-slate-100">
                      {item.afterPhotoUrl.trim() ? (
                        <>
                          <img
                            src={item.afterPhotoUrl}
                            alt={`Sesudah: ${item.name}`}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#0E2642]/90 text-white text-xs font-semibold">
                            Foto Sesudah
                          </span>
                        </>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-slate-400 px-4 text-center">
                          <ImageOff className="w-6 h-6" />
                          <span className="text-xs font-medium text-slate-600">
                            Foto sesudah perbaikan belum diunggah.
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <h4 className="text-sm font-bold text-[#0E2642]">
                        Dokumentasi Sesudah Perbaikan
                      </h4>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {item.afterPhotoUrl.trim()
                          ? item.afterCaption.trim() || 'Dokumentasi hasil perbaikan lapangan.'
                          : 'Foto sesudah perbaikan belum diunggah.'}
                      </p>
                    </div>
                  </article>
                </div>

                {/* Additional Unique Incident Photos */}
                {uniqueIncidentPhotos.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-[#0E2642]">
                      Lampiran Foto Tambahan ({uniqueIncidentPhotos.length})
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {uniqueIncidentPhotos.map((inc) => (
                        <article
                          key={inc.id}
                          className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col"
                        >
                          <div className="relative aspect-[16/10] bg-slate-100">
                            <img
                              src={inc.photoUrl}
                              alt={inc.title}
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#0E2642]/85 text-white">
                              {inc.type}
                            </span>
                          </div>
                          <div className="p-3.5 flex-1 flex flex-col">
                            <span className="text-[11px] font-mono tabular-nums text-slate-500">
                              {formatDateId(inc.date)}
                            </span>
                            <h5 className="text-sm font-bold text-[#0E2642] mt-1 leading-snug">
                              {inc.title}
                            </h5>
                            <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                              {inc.description}
                            </p>
                            <div className="mt-auto pt-3 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                              <span className="truncate">{inc.reporter}</span>
                              <StatusIndicator
                                status={inc.resolutionStatus}
                                subtle
                                className="shrink-0"
                              />
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'terkait' && (
              <motion.div
                key="terkait"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="space-y-5"
              >
                {/* Compact Horizontal Summary Strip */}
                <div className="rounded-lg bg-slate-50/90 border border-slate-200/80 px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
                  <span>
                    Total catatan:{' '}
                    <strong className="font-semibold text-[#0E2642] tabular-nums">
                      {item.incidents.length}
                    </strong>
                  </span>
                  <span>
                    Laporan kerusakan:{' '}
                    <strong className="font-semibold text-[#0E2642] tabular-nums">
                      {damageCount}
                    </strong>
                  </span>
                  <span>
                    Selesai ditangani:{' '}
                    <strong className="font-semibold text-[#0E2642] tabular-nums">
                      {resolvedCount}
                    </strong>
                  </span>
                </div>

                {/* Section Heading */}
                <div>
                  <h3 className="text-base font-bold text-[#0E2642]">Lokasi Terkait</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Infrastruktur lain di {item.district} atau kategori {item.category}
                  </p>
                </div>

                {/* Related Infrastructure Compact Rows */}
                {relatedItems.length > 0 ? (
                  <div className="divide-y divide-slate-100 border-t border-b border-slate-100">
                    {relatedItems.map((other) => (
                      <button
                        key={other.id}
                        type="button"
                        onClick={() => openInfraDetail(other.id)}
                        className="w-full py-3.5 px-2 -mx-2 rounded-lg text-left hover:bg-slate-50/90 transition-colors flex items-center gap-3.5 group"
                      >
                        <div className="w-14 h-12 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                          {other.thumbnailUrl ? (
                            <img
                              src={other.thumbnailUrl}
                              alt={other.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400">
                              <ImageOff className="w-4 h-4" />
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold text-[#0E2642] group-hover:text-[#1D5FD6] transition-colors truncate">
                            {other.name}
                          </h4>
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {other.address}, {other.district}
                          </p>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <StatusIndicator status={other.condition} subtle />
                          <span className="text-xs font-medium text-[#1D5FD6] group-hover:text-[#0E2642] transition-colors whitespace-nowrap">
                            Lihat Detail
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
                    <p className="text-sm font-semibold text-[#0E2642]">
                      Tidak ada infrastruktur terkait lainnya
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Belum ada titik lain pada kecamatan atau kategori yang sama.
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default InfrastructureDetailView;
