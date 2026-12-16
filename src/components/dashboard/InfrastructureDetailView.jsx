import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ArrowLeft, Calendar, Camera, Check, CheckCircle2, FilePlus2, GitBranch, History, ImageOff, Info, MapPin, Save, ShieldCheck, Trash2, Upload, } from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { getDamageIncidentCount, isActiveRecurringLocation, isRecurringLocation, } from '../../data/seedData';
import { BeforeAfterSlider } from '../BeforeAfterSlider';
import { StatusIndicator } from '../StatusIndicator';
import { Card, EmptyState, IconTile, SectionHeading } from '../ui';
const RESOLUTION_STAGES = [
    {
        id: 'Dilaporkan',
        label: 'Dilaporkan',
        doneHint: 'Laporan diterima',
        activeHint: 'Menunggu verifikasi admin',
        pendingHint: 'Belum tercatat',
    },
    {
        id: 'Diverifikasi',
        label: 'Diverifikasi',
        doneHint: 'Tervalidasi petugas',
        activeHint: 'Dijadwalkan perbaikan',
        pendingHint: 'Menunggu verifikasi',
    },
    {
        id: 'Dalam Penanganan',
        label: 'Dalam Penanganan',
        doneHint: 'Perbaikan selesai',
        activeHint: 'Tim bekerja di lokasi',
        pendingHint: 'Belum dijadwalkan',
    },
    {
        id: 'Selesai',
        label: 'Selesai',
        doneHint: 'Tuntas & terdokumentasi',
        activeHint: 'Tuntas & terdokumentasi',
        pendingHint: 'Menunggu penyelesaian',
    },
];
const RESOLUTION_STATUS_OPTIONS = RESOLUTION_STAGES.map((stage) => stage.id);
const CONDITION_OPTIONS = ['Baik', 'Rusak Ringan', 'Rusak Berat'];
function formatDateId(isoDate) {
    if (!isoDate)
        return '';
    const datePart = String(isoDate).slice(0, 10);
    const parts = datePart.split('-');
    if (parts.length !== 3)
        return isoDate;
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
export const InfrastructureDetailView = () => {
    const { items, selectedInfraId, appMode, navigateToApp, openInfraDetail, updateInfrastructureManagement, } = useCivic();
    const [activeTab, setActiveTab] = useState('riwayat');
    const item = useMemo(() => {
        if (items.length === 0)
            return undefined;
        return items.find((entry) => entry.id === selectedInfraId) ?? items[0];
    }, [items, selectedInfraId]);
    // Management draft state synced to selected item
    const [draftStatus, setDraftStatus] = useState('Dilaporkan');
    const [draftCondition, setDraftCondition] = useState('Rusak Ringan');
    const [draftBeforePhoto, setDraftBeforePhoto] = useState('');
    const [draftBeforeCaption, setDraftBeforeCaption] = useState('');
    const [draftAfterPhoto, setDraftAfterPhoto] = useState('');
    const [draftAfterCaption, setDraftAfterCaption] = useState('');
    const [managementNote, setManagementNote] = useState('');
    const [saveFeedback, setSaveFeedback] = useState(null);
    const [photoError, setPhotoError] = useState(null);
    const beforeFileInputRef = useRef(null);
    const afterFileInputRef = useRef(null);
    useEffect(() => {
        if (!item)
            return;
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
        if (!item)
            return [];
        return [...item.incidents].sort((a, b) => b.date.localeCompare(a.date));
    }, [item]);
    const damageCount = useMemo(() => (item ? getDamageIncidentCount(item) : 0), [item]);
    const activeRecurring = useMemo(() => (item ? isActiveRecurringLocation(item) : false), [item]);
    const historicalRecurring = useMemo(() => (item ? isRecurringLocation(item) : false), [item]);
    const resolvedCount = useMemo(() => (item ? item.incidents.filter((inc) => inc.resolutionStatus === 'Selesai').length : 0), [item]);
    const uniqueIncidentPhotos = useMemo(() => {
        const seen = new Set();
        if (item?.beforePhotoUrl)
            seen.add(item.beforePhotoUrl);
        if (item?.afterPhotoUrl)
            seen.add(item.afterPhotoUrl);
        return sortedIncidents.filter((inc) => {
            if (!inc.photoUrl || !inc.photoUrl.trim())
                return false;
            if (seen.has(inc.photoUrl))
                return false;
            seen.add(inc.photoUrl);
            return true;
        });
    }, [sortedIncidents, item?.beforePhotoUrl, item?.afterPhotoUrl]);
    const totalRealPhotoCount = useMemo(() => {
        if (!item)
            return 0;
        let count = uniqueIncidentPhotos.length;
        if (item.beforePhotoUrl.trim())
            count += 1;
        if (item.afterPhotoUrl.trim())
            count += 1;
        return count;
    }, [item, uniqueIncidentPhotos.length]);
    const relatedItems = useMemo(() => {
        if (!item)
            return [];
        return items
            .filter((other) => other.id !== item.id &&
            (other.district === item.district || other.category === item.category))
            .sort((a, b) => getDamageIncidentCount(b) - getDamageIncidentCount(a));
    }, [items, item]);
    const handleDraftStatusSelect = (nextStatus) => {
        setDraftStatus(nextStatus);
        if (nextStatus === 'Selesai') {
            setDraftCondition('Baik');
        }
        setSaveFeedback(null);
    };
    const handlePhotoFileChange = (target, event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file)
            return;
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
                }
                else {
                    setDraftAfterPhoto(reader.result);
                }
                setSaveFeedback(null);
            }
        };
        reader.readAsDataURL(file);
    };
    const handleSaveManagement = (event) => {
        event.preventDefault();
        if (!item)
            return;
        updateInfrastructureManagement(item.id, {
            resolutionStatus: draftStatus,
            condition: draftCondition,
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
        return (<Card pad className="mx-auto max-w-xl text-center">
        <p className="text-base font-bold text-[#0b1b31]">Data infrastruktur belum tersedia</p>
        <p className="mt-1 text-sm leading-relaxed text-slate-500">
          Kembali ke peta atau tambahkan laporan dokumentasi baru untuk mulai mencatat lokasi.
        </p>
        <button type="button" onClick={() => navigateToApp(appMode === 'management' ? 'reports' : 'map')} className="ct-btn ct-btn-primary ct-btn-sm mt-5">
          <ArrowLeft className="h-4 w-4"/>
          <span>{appMode === 'management' ? 'Kembali ke Reports' : 'Kembali ke Peta'}</span>
        </button>
      </Card>);
    }
    const tabs = [
        {
            key: 'riwayat',
            label: 'Riwayat Kerusakan',
            count: item.incidents.length,
            icon: <History className="w-4 h-4"/>,
        },
        {
            key: 'dokumentasi',
            label: 'Dokumentasi',
            count: totalRealPhotoCount,
            icon: <Camera className="w-4 h-4"/>,
        },
        {
            key: 'terkait',
            label: 'Insiden Terkait',
            count: relatedItems.length,
            icon: <GitBranch className="w-4 h-4"/>,
        },
    ];
    const comparisonCaption = useMemo(() => {
        const parts = [];
        if (item.beforeCaption.trim()) {
            parts.push(`Sebelum: ${item.beforeCaption.trim()}`);
        }
        if (item.resolutionStatus === 'Selesai' && item.afterPhotoUrl.trim() && item.afterCaption.trim()) {
            parts.push(`Sesudah: ${item.afterCaption.trim()}`);
        }
        return parts.join(' | ');
    }, [item.beforeCaption, item.afterCaption, item.afterPhotoUrl, item.resolutionStatus]);
    return (<div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={() => navigateToApp(appMode === 'management' ? 'reports' : 'my-reports')} className="ct-btn ct-btn-secondary ct-btn-sm">
          <ArrowLeft className="h-4 w-4 text-slate-500"/>
          <span>{appMode === 'management' ? 'Kembali ke Kelola Laporan' : 'Kembali ke Status Laporan'}</span>
        </button>

        {appMode === 'public' && (<button type="button" onClick={() => navigateToApp('report-form', item.id)} className="ct-btn ct-btn-primary ct-btn-sm">
            <FilePlus2 className="h-4 w-4"/>
            <span>Laporkan Kerusakan</span>
          </button>)}
      </div>

      <Card pad className="overflow-hidden">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:gap-6">
          <div className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-ct-border bg-slate-100 md:w-64 lg:w-72">
            {item.thumbnailUrl ? (<img src={item.thumbnailUrl} alt={item.name} className="h-full w-full object-cover"/>) : (<div className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-4 text-center text-slate-400">
                <ImageOff className="h-6 w-6"/>
                <span className="text-xs font-medium">Belum ada foto dokumentasi</span>
              </div>)}
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusIndicator status={item.condition}/>
              <span className="ct-chip">{item.category}</span>
            </div>

            <h1 className="text-[24px] font-bold leading-tight tracking-[-0.02em] text-[#0b1b31] sm:text-[28px]">
              {item.name}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400"/>
                <span className="truncate">
                  {item.address}, {item.district}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400"/>
                <span className="tabular-nums">Pembaruan {formatDateId(item.lastUpdated)}</span>
              </span>
            </div>

            <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
              {item.summary}
            </p>
          </div>
        </div>

        {appMode === 'public' && (() => {
            const latestIncident = sortedIncidents[0];
            const currentIdx = Math.max(0, RESOLUTION_STATUS_OPTIONS.indexOf(item.resolutionStatus));
            const historyList = Array.isArray(latestIncident?.statusHistory)
                ? latestIncident.statusHistory
                : [];
            const getStageDate = (stageId) => {
                const matched = historyList.find((entry) => entry.status === stageId);
                if (matched?.at)
                    return formatDateId(matched.at);
                if (stageId === 'Dilaporkan' && latestIncident?.date)
                    return formatDateId(latestIncident.date);
                if (stageId === 'Diverifikasi' && latestIncident?.verifiedAt)
                    return formatDateId(latestIncident.verifiedAt);
                if (stageId === 'Selesai' && latestIncident?.completedAt)
                    return formatDateId(latestIncident.completedAt);
                return '';
            };
            const latestHistoryEntry = historyList.length > 0 ? historyList[historyList.length - 1] : null;
            const stageSummaryNote =
                latestHistoryEntry?.note ||
                latestIncident?.followUpNote ||
                (item.resolutionStatus === 'Selesai'
                    ? 'Perbaikan telah selesai dan diverifikasi di lapangan.'
                    : item.resolutionStatus === 'Dalam Penanganan'
                        ? 'Tim teknis sedang melaksanakan pekerjaan perbaikan di lokasi.'
                        : item.resolutionStatus === 'Diverifikasi'
                            ? 'Laporan telah diverifikasi petugas dan masuk daftar penjadwalan perbaikan.'
                            : 'Laporan telah tercatat dan menunggu peninjauan administrator.');
            const stageSummaryDate = latestHistoryEntry?.at
                ? formatDateId(latestHistoryEntry.at)
                : formatDateId(item.lastUpdated);

            return (<div className="mt-6 border-t border-slate-100 pt-5">
                <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-[13px] font-semibold tracking-[-0.01em] text-[#0B1B31]">
                      Progres Penanganan
                    </span>
                    <span className="text-xs tabular-nums text-slate-400">
                      Tahap {currentIdx + 1} dari {RESOLUTION_STAGES.length}
                    </span>
                  </div>
                  <StatusIndicator status={item.resolutionStatus}/>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white">
                  <ol className="grid grid-cols-1 divide-y divide-slate-200/80 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
                    {RESOLUTION_STAGES.map((stage, index) => {
                      const isCompleted =
                        index < currentIdx || (index === currentIdx && stage.id === 'Selesai');
                      const isCurrent = index === currentIdx && stage.id !== 'Selesai';
                      const stageDate = getStageDate(stage.id);
                      const subtitle = isCompleted
                        ? stageDate || stage.doneHint
                        : isCurrent
                          ? stageDate || stage.activeHint
                          : stage.pendingHint;

                      return (
                        <li
                          key={stage.id}
                          className={`relative flex flex-col px-4 py-3.5 transition-colors ${
                            isCurrent ? 'bg-[#F6F9FC]' : 'bg-white'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`absolute inset-x-0 top-0 h-[3px] ${
                              isCompleted || isCurrent ? 'bg-[#0E2F5A]' : 'bg-slate-100'
                            }`}
                          />
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10.5px] font-semibold tabular-nums ${
                                isCompleted
                                  ? 'bg-[#0E2F5A] text-white'
                                  : isCurrent
                                    ? 'border-[1.5px] border-[#0E2F5A] bg-white text-[#0E2F5A]'
                                    : 'border border-slate-200 bg-slate-50 text-slate-400'
                              }`}
                            >
                              {isCompleted ? (
                                <Check className="h-3 w-3" strokeWidth={2.5}/>
                              ) : (
                                `0${index + 1}`
                              )}
                            </span>
                            <span
                              className={`text-[10.5px] font-medium ${
                                isCompleted
                                  ? 'text-slate-500'
                                  : isCurrent
                                    ? 'text-[#0E2F5A]'
                                    : 'text-slate-400'
                              }`}
                            >
                              {isCompleted ? 'Selesai' : isCurrent ? 'Aktif' : 'Berikutnya'}
                            </span>
                          </div>

                          <p
                            className={`mt-2.5 text-[13px] leading-snug ${
                              isCompleted || isCurrent
                                ? 'font-semibold text-[#0B1B31]'
                                : 'font-medium text-slate-400'
                            }`}
                          >
                            {stage.label}
                          </p>
                          <p
                            className={`mt-0.5 text-[11.5px] leading-snug tabular-nums ${
                              isCompleted || isCurrent ? 'text-slate-500' : 'text-slate-400'
                            }`}
                          >
                            {subtitle}
                          </p>
                        </li>
                      );
                    })}
                  </ol>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 bg-[#FAFBFD] px-4 py-2.5 text-xs">
                    <span className="text-slate-600">{stageSummaryNote}</span>
                    {stageSummaryDate && (
                      <span className="shrink-0 tabular-nums text-slate-400">
                        Diperbarui {stageSummaryDate}
                      </span>
                    )}
                  </div>
                </div>
              </div>);
        })()}
      </Card>

      {appMode === 'management' && (<form onSubmit={handleSaveManagement} className="ct-card ct-card-pad space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <IconTile icon={ShieldCheck} tone="blue"/>
              <div>
                <h2 className="text-base font-bold tracking-[-0.01em] text-[#0b1b31]">
                  Kelola Penanganan &amp; Bukti
                </h2>
                <p className="mt-0.5 max-w-xl text-xs leading-relaxed text-slate-500">
                  Perbarui status penanganan, kondisi fisik, dan foto bukti sebelum atau sesudah perbaikan di satu tempat.
                </p>
              </div>
            </div>
            <StatusIndicator status={draftStatus}/>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="ct-label">Status Penanganan</span>
              <div className="inline-flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
                {RESOLUTION_STATUS_OPTIONS.map((opt) => {
                const active = draftStatus === opt;
                return (<button key={opt} type="button" onClick={() => handleDraftStatusSelect(opt)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${active
                        ? 'bg-white text-[#0b1b31] shadow-xs'
                        : 'text-slate-500 hover:text-[#0b1b31]'}`}>
                      {opt}
                    </button>);
            })}
              </div>
            </div>

            <div>
              <span className="ct-label">Kondisi Fisik</span>
              <div className="inline-flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
                {CONDITION_OPTIONS.map((cond) => {
                const active = draftCondition === cond;
                return (<button key={cond} type="button" onClick={() => {
                        setDraftCondition(cond);
                        setSaveFeedback(null);
                    }} className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${active
                        ? 'bg-white text-[#0b1b31] shadow-xs'
                        : 'text-slate-500 hover:text-[#0b1b31]'}`}>
                      {cond}
                    </button>);
            })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Citizen's original before-photo — strictly read-only, admin cannot alter or delete */}
            <div className="rounded-xl border border-ct-border bg-slate-50/60 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#0b1b31]">Foto Sebelum</span>
                <span className="text-[11px] font-medium text-slate-500">
                  Dokumentasi warga (tidak dapat diubah)
                </span>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <div className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-ct-border bg-white">
                  {item.beforePhotoUrl ? (<img src={item.beforePhotoUrl} alt="Foto kondisi awal dari warga" className="h-full w-full object-cover"/>) : (<span className="px-1 text-center text-[10px] text-slate-400">
                      Belum ada foto
                    </span>)}
                </div>
                <p className="min-w-0 flex-1 text-xs leading-relaxed text-slate-600">
                  {item.beforeCaption?.trim() || 'Dokumentasi awal yang dilampirkan oleh warga pelapor.'}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-ct-border bg-slate-50/60 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#0b1b31]">
                  Foto Sesudah Perbaikan
                </span>
                <div className="flex items-center gap-1.5">
                  <input ref={afterFileInputRef} type="file" accept="image/*" onChange={(e) => handlePhotoFileChange('after', e)} className="hidden"/>
                  <button type="button" onClick={() => afterFileInputRef.current?.click()} className="ct-btn ct-btn-secondary ct-btn-sm">
                    <Upload className="h-3.5 w-3.5 text-blue-600"/>
                    <span>{draftAfterPhoto ? 'Ganti' : 'Unggah'}</span>
                  </button>
                  {draftAfterPhoto && (<button type="button" onClick={() => {
                    setDraftAfterPhoto('');
                    setSaveFeedback(null);
                }} className="ct-btn ct-btn-ghost ct-btn-sm">
                      <Trash2 className="h-3.5 w-3.5"/>
                      <span>Hapus</span>
                    </button>)}
                </div>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <div className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-ct-border bg-white">
                  {draftAfterPhoto ? (<img src={draftAfterPhoto} alt="Pratinjau foto sesudah" className="h-full w-full object-cover"/>) : (<span className="px-1 text-center text-[10px] text-slate-400">
                      Belum diunggah
                    </span>)}
                </div>
                <input type="text" value={draftAfterCaption} onChange={(e) => {
                setDraftAfterCaption(e.target.value);
                setSaveFeedback(null);
            }} placeholder="Keterangan foto sesudah (opsional)" aria-label="Keterangan foto sesudah" className="ct-input min-w-0 flex-1"/>
              </div>

              {draftStatus === 'Selesai' && !draftAfterPhoto && (<p className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500">
                  <Info className="h-3.5 w-3.5 shrink-0 text-blue-600"/>
                  <span>Unggah foto sesudah perbaikan agar tampil di perbandingan visual.</span>
                </p>)}
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label htmlFor="management-note-input" className="ct-label">
                Catatan Penanganan (Opsional)
              </label>
              <input id="management-note-input" type="text" value={managementNote} onChange={(e) => setManagementNote(e.target.value)} placeholder="Isi ringkasan tindakan jika ingin menambahkan entri baru ke linimasa riwayat" className="ct-input"/>
            </div>

            <button type="submit" className="ct-btn ct-btn-primary shrink-0">
              <Save className="h-4 w-4"/>
              <span>Simpan Perubahan</span>
            </button>
          </div>

          {(saveFeedback || photoError) && (<div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4 text-xs">
              {saveFeedback && (<span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4"/>
                  <span>{saveFeedback}</span>
                </span>)}
              {photoError && (<span className="inline-flex items-center gap-1.5 font-semibold text-red-700">
                  <AlertTriangle className="h-4 w-4"/>
                  <span>{photoError}</span>
                </span>)}
            </div>)}
        </form>)}

      {activeRecurring ? (<div role="alert" className={`flex items-start gap-3 rounded-xl border p-4 ${item.condition === 'Rusak Berat' ? 'border-red-200 bg-red-50/60' : 'border-amber-200 bg-amber-50/60'}`}>
          <IconTile icon={AlertTriangle} tone={item.condition === 'Rusak Berat' ? 'red' : 'amber'} className="h-9 w-9 rounded-lg"/>
          <p className="text-xs leading-relaxed text-slate-600">
            <strong className="font-semibold text-[#0b1b31]">Indikasi Masalah Berulang:</strong>{' '}
            Terdeteksi{' '}
            <span className="font-semibold tabular-nums text-[#0b1b31]">{damageCount}</span> catatan
            kerusakan pada lokasi yang sama (ambang deteksi minimal 2 insiden). Perlu evaluasi
            penanganan jangka panjang.
          </p>
        </div>) : historicalRecurring ? (<div role="status" className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
          <IconTile icon={CheckCircle2} tone="green" className="h-9 w-9 rounded-lg"/>
          <p className="text-xs leading-relaxed text-slate-600">
            Riwayat masalah berulang di lokasi ini telah selesai ditangani.
          </p>
        </div>) : null}

      <div className="ct-card overflow-hidden">
        <div role="tablist" aria-label="Detail infrastruktur" className="ct-scroll flex items-center gap-1 overflow-x-auto border-b border-ct-border px-2 sm:px-4">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (<button key={tab.key} type="button" role="tab" aria-selected={isActive} onClick={() => setActiveTab(tab.key)} className={`relative inline-flex shrink-0 items-center gap-2 whitespace-nowrap px-3 py-3 text-sm font-semibold transition-colors ${isActive ? 'text-[#0b1b31]' : 'text-slate-500 hover:text-[#0b1b31]'}`}>
                <span className={isActive ? 'text-[#0E2F5A]' : 'text-slate-400'}>{tab.icon}</span>
                <span>{tab.label}</span>
                <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${isActive ? 'bg-[#0E2F5A]/10 text-[#0E2F5A]' : 'bg-slate-100 text-slate-500'}`}>
                  {tab.count}
                </span>
                {isActive && (<motion.span layoutId="infra-detail-tab-indicator" className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-[#0E2F5A]" transition={{ type: 'spring', stiffness: 450, damping: 35 }}/>)}
              </button>);
        })}
        </div>

        <div className="p-5 sm:p-6">
          <AnimatePresence mode="wait">
            {activeTab === 'riwayat' && (<motion.div key="riwayat" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }} className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <SectionHeading title="Linimasa Riwayat Infrastruktur" description="Catatan kronologis laporan warga, inspeksi teknis, dan perbaikan pada titik ini."/>

                  {sortedIncidents.length > 0 ? (<ol className="mt-5 space-y-0">
                      {sortedIncidents.map((inc, index) => (<li key={inc.id} className="relative pb-6 pl-6 last:pb-0">
                          {index < sortedIncidents.length - 1 && (<span aria-hidden="true" className="absolute bottom-0 left-[3.5px] top-5 w-px bg-slate-200"/>)}
                          <span aria-hidden="true" className={`absolute left-0 top-1.5 h-2 w-2 rounded-full ring-4 ring-white ${index === 0 ? 'bg-[#0E2F5A]' : 'bg-slate-300'}`}/>

                          <div className="rounded-xl border border-slate-200/80 bg-[#FAFBFD] p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[11.5px] font-medium tabular-nums text-slate-500">
                                  {formatDateId(inc.date)}
                                </span>
                                <span className="inline-flex items-center rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600">
                                  {inc.type}
                                </span>
                              </div>
                              <StatusIndicator status={inc.resolutionStatus}/>
                            </div>

                            <h4 className="mt-2.5 text-[14.5px] font-semibold leading-snug text-[#0B1B31]">
                              {inc.title}
                            </h4>
                            <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
                              {inc.description}
                            </p>
                            {inc.followUpNote && (
                              <p className="mt-2.5 border-t border-slate-200/75 pt-2.5 text-xs leading-relaxed text-[#0E2F5A]">
                                <span className="font-semibold">Catatan petugas:</span> {inc.followUpNote}
                              </p>
                            )}
                            <p className="mt-2.5 text-[11.5px] text-slate-400">
                              Pelapor: <span className="font-medium text-slate-600">{inc.reporter}</span>
                            </p>
                          </div>
                        </li>))}
                    </ol>) : (<EmptyState icon={History} title="Belum ada catatan riwayat" description="Tambahkan laporan pertama untuk mulai melacak kondisi lokasi ini." className="mt-5"/>)}
                </div>

                <div className="lg:col-span-5">
                  <div className="space-y-3.5 rounded-2xl border border-slate-200/90 bg-[#FAFBFD] p-4 sm:p-5">
                    <SectionHeading
                      title={item.afterPhotoUrl?.trim() ? 'Perbandingan Bukti Visual' : 'Dokumentasi Kondisi Awal'}
                      description={
                        item.afterPhotoUrl?.trim()
                          ? 'Geser pembatas untuk membandingkan kondisi sebelum dan sesudah penanganan.'
                          : 'Foto kondisi lapangan yang dikirim pelapor sebelum penanganan selesai.'
                      }
                    />

                    {item.beforePhotoUrl?.trim() && item.afterPhotoUrl?.trim() ? (
                      <BeforeAfterSlider
                        beforeImage={item.beforePhotoUrl}
                        afterImage={item.afterPhotoUrl}
                        beforeLabel="Sebelum"
                        afterLabel="Sesudah"
                        resolutionStatus={item.resolutionStatus}
                        enableInspect
                        minimal
                        inspectTitle={item.name}
                        className="aspect-[16/10] w-full"
                      />
                    ) : item.beforePhotoUrl?.trim() ? (
                      <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white">
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                          <img
                            src={item.beforePhotoUrl}
                            alt={`Foto sebelum ${item.name}`}
                            className="h-full w-full object-cover"
                          />
                          <span className="absolute left-3 top-3 rounded-md bg-[#0B1B31]/80 px-2.5 py-1 text-[11px] font-medium text-white">
                            Foto Sebelum
                          </span>
                        </div>
                        <div className="border-t border-slate-100 px-3.5 py-2.5 text-xs text-slate-500">
                          Foto bukti sesudah akan ditampilkan setelah petugas menyelesaikan perbaikan.
                        </div>
                      </div>
                    ) : (
                      <EmptyState
                        icon={ImageOff}
                        title="Belum ada foto dokumentasi"
                        description="Unggah foto kondisi lapangan melalui formulir laporan atau panel pengelola."
                        className="bg-white"
                      />
                    )}

                    {comparisonCaption && (<p className="text-xs leading-relaxed text-slate-500">
                        {comparisonCaption}
                      </p>)}
                  </div>
                </div>
              </motion.div>)}

            {activeTab === 'dokumentasi' && (<motion.div key="dokumentasi" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }} className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <SectionHeading title="Arsip Foto Dokumentasi Lapangan" description="Hanya menampilkan foto bukti nyata yang telah diunggah untuk lokasi ini."/>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Card as="article" className="overflow-hidden">
                    <div className="relative aspect-[16/10] bg-slate-100">
                      {item.beforePhotoUrl.trim() ? (<>
                          <img src={item.beforePhotoUrl} alt={`Sebelum: ${item.name}`} className="h-full w-full object-cover"/>
                          <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-[#0b1b31]/90 px-2.5 py-1 text-[11px] font-semibold text-white">
                            Foto Sebelum
                          </span>
                        </>) : (<div className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-4 text-center text-slate-400">
                          <ImageOff className="h-6 w-6"/>
                          <span className="text-xs font-medium text-slate-500">
                            Belum ada foto kondisi awal.
                          </span>
                        </div>)}
                    </div>
                    <div className="p-4">
                      <h4 className="text-sm font-bold text-[#0b1b31]">
                        Dokumentasi Kondisi Awal
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {item.beforeCaption.trim() || 'Belum ada keterangan foto kondisi awal.'}
                      </p>
                    </div>
                  </Card>

                  <Card as="article" className="overflow-hidden">
                    <div className="relative aspect-[16/10] bg-slate-100">
                      {item.afterPhotoUrl.trim() ? (<>
                          <img src={item.afterPhotoUrl} alt={`Sesudah: ${item.name}`} className="h-full w-full object-cover"/>
                          <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-[#0b1b31]/90 px-2.5 py-1 text-[11px] font-semibold text-white">
                            Foto Sesudah
                          </span>
                        </>) : (<div className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-4 text-center text-slate-400">
                          <ImageOff className="h-6 w-6"/>
                          <span className="text-xs font-medium text-slate-500">
                            Foto sesudah perbaikan belum diunggah.
                          </span>
                        </div>)}
                    </div>
                    <div className="p-4">
                      <h4 className="text-sm font-bold text-[#0b1b31]">
                        Dokumentasi Sesudah Perbaikan
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {item.afterPhotoUrl.trim()
                ? item.afterCaption.trim() || 'Dokumentasi hasil perbaikan lapangan.'
                : 'Foto sesudah perbaikan belum diunggah.'}
                      </p>
                    </div>
                  </Card>
                </div>

                {uniqueIncidentPhotos.length > 0 && (<div className="space-y-3">
                    <h4 className="text-sm font-bold text-[#0b1b31]">
                      Lampiran Foto Tambahan ({uniqueIncidentPhotos.length})
                    </h4>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {uniqueIncidentPhotos.map((inc) => (<Card as="article" key={inc.id} className="flex flex-col overflow-hidden">
                          <div className="relative aspect-[16/10] bg-slate-100">
                            <img src={inc.photoUrl} alt={inc.title} className="h-full w-full object-cover"/>
                            <span className="absolute right-2.5 top-2.5 inline-flex items-center rounded-full bg-[#0b1b31]/85 px-2 py-0.5 text-[11px] font-semibold text-white">
                              {inc.type}
                            </span>
                          </div>
                          <div className="flex flex-1 flex-col p-4">
                            <span className="text-[11px] font-medium tabular-nums text-slate-500">
                              {formatDateId(inc.date)}
                            </span>
                            <h5 className="mt-1 text-sm font-bold leading-snug text-[#0b1b31]">
                              {inc.title}
                            </h5>
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                              {inc.description}
                            </p>
                            <div className="mt-auto flex items-center justify-between gap-2 pt-3 text-[11px] text-slate-500">
                              <span className="truncate">{inc.reporter}</span>
                              <StatusIndicator status={inc.resolutionStatus} subtle className="shrink-0"/>
                            </div>
                          </div>
                        </Card>))}
                    </div>
                  </div>)}
              </motion.div>)}

            {activeTab === 'terkait' && (<motion.div key="terkait" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }} className="space-y-5">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-ct-border bg-slate-50/70 px-4 py-3 text-xs text-slate-600">
                  <span>
                    Total catatan:{' '}
                    <strong className="font-semibold tabular-nums text-[#0b1b31]">
                      {item.incidents.length}
                    </strong>
                  </span>
                  <span>
                    Laporan kerusakan:{' '}
                    <strong className="font-semibold tabular-nums text-[#0b1b31]">
                      {damageCount}
                    </strong>
                  </span>
                  <span>
                    Selesai ditangani:{' '}
                    <strong className="font-semibold tabular-nums text-[#0b1b31]">
                      {resolvedCount}
                    </strong>
                  </span>
                </div>

                <SectionHeading title="Lokasi Terkait" description={`Infrastruktur lain di ${item.district} atau kategori ${item.category}`}/>

                {relatedItems.length > 0 ? (<div className="divide-y divide-slate-100">
                    {relatedItems.map((other) => (<button key={other.id} type="button" onClick={() => openInfraDetail(other.id)} className="group flex w-full items-center gap-3.5 rounded-lg px-2 py-3.5 -mx-2 text-left transition-colors hover:bg-slate-50">
                        <div className="h-12 w-14 shrink-0 overflow-hidden rounded-lg border border-ct-border bg-slate-100">
                          {other.thumbnailUrl ? (<img src={other.thumbnailUrl} alt={other.name} className="h-full w-full object-cover"/>) : (<div className="flex h-full w-full items-center justify-center text-slate-400">
                              <ImageOff className="h-4 w-4"/>
                            </div>)}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h4 className="truncate text-sm font-semibold text-[#0b1b31] transition-colors group-hover:text-blue-600">
                            {other.name}
                          </h4>
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            {other.address}, {other.district}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          <StatusIndicator status={other.condition} subtle/>
                          <span className="hidden text-xs font-semibold text-blue-600 transition-colors group-hover:text-[#0b1b31] sm:inline">
                            Lihat Detail
                          </span>
                        </div>
                      </button>))}
                  </div>) : (<EmptyState icon={GitBranch} title="Tidak ada infrastruktur terkait lainnya" description="Belum ada titik lain pada kecamatan atau kategori yang sama."/>)}
              </motion.div>)}
          </AnimatePresence>
        </div>
      </div>
    </div>);
};
export default InfrastructureDetailView;
