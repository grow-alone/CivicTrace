import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { CATEGORIES_STORAGE_KEY, DEFAULT_CATEGORIES, DEMO_STORAGE_KEY, SEED_INFRASTRUCTURES, getDamageIncidentCount, isActiveRecurringLocation, } from '../data/seedData';
import { authApi, normalizeUserFromApi, setCsrfToken } from '../lib/authApi';
const ALL_CONDITIONS = ['Baik', 'Rusak Ringan', 'Rusak Berat'];
const MONTH_LABELS_ID = {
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
function formatMonthLabel(ym) {
    const [year, month] = ym.split('-');
    const shortMonth = MONTH_LABELS_ID[month] ?? month;
    return `${shortMonth} ${year}`;
}
function getTodayIso() {
    return new Date().toISOString().slice(0, 10);
}
/**
 * Formats a deterministic citizen-friendly tracking code (e.g. CT-2026-482)
 * from an incident ID.
 */
export function formatTrackingCode(incidentId) {
    let hash = 0;
    for (let i = 0; i < incidentId.length; i += 1) {
        hash = (hash * 31 + incidentId.charCodeAt(i)) % 900;
    }
    const numeric = String(100 + Math.abs(hash)).padStart(3, '0');
    const year = new Date().getFullYear();
    return `CT-${year}-${numeric}`;
}
function loadStoredItems() {
    if (typeof window === 'undefined')
        return SEED_INFRASTRUCTURES;
    try {
        // Bersihkan key demo lama agar data uji coba acak tidak terbawa lagi
        window.localStorage.removeItem('civictrace_demo_v3');
        const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
        if (!raw)
            return SEED_INFRASTRUCTURES;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
        }
        return SEED_INFRASTRUCTURES;
    }
    catch {
        return SEED_INFRASTRUCTURES;
    }
}
const AUTH_STORAGE_KEY = 'civictrace_auth_v1';
const AUTH_USERS_STORAGE_KEY = 'civictrace_users_v1';
const MY_REPORTS_STORAGE_KEY = 'civictrace_my_reports_v1';
const DELETED_REPORTS_STORAGE_KEY = 'civictrace_deleted_reports_v1';

function loadStoredArray(key) {
    if (typeof window === 'undefined')
        return [];
    try {
        const raw = window.localStorage.getItem(key);
        if (!raw)
            return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    }
    catch {
        return [];
    }
}
const DEFAULT_ADMIN_USER = {
    name: 'Administrator CivicTrace',
    identifier: 'admin@civictrace.id',
    role: 'admin',
    createdAt: '2026-01-01T00:00:00.000Z',
};

// Auth selalu dipulihkan dari sesi server (GET /api/auth/me), bukan dari localStorage.


function loadRegisteredUsers() {
    if (typeof window === 'undefined')
        return [DEFAULT_ADMIN_USER];
    try {
        const raw = window.localStorage.getItem(AUTH_USERS_STORAGE_KEY);
        if (!raw)
            return normalizeRegisteredUsers([]);
        const parsed = JSON.parse(raw);
        return normalizeRegisteredUsers(Array.isArray(parsed) ? parsed : []);
    }
    catch {
        return normalizeRegisteredUsers([]);
    }
}

function normalizeRegisteredUsers(users) {
    const normalized = users.map((entry) => ({
        ...entry,
        role: entry.role === 'admin' ? 'admin' : 'user',
    }));
    const hasAdmin = normalized.some((entry) => entry.identifier?.toLowerCase() === DEFAULT_ADMIN_USER.identifier);
    return hasAdmin ? normalized : [DEFAULT_ADMIN_USER, ...normalized];
}

function formatDisplayNameFromIdentifier(identifier) {
    const clean = identifier.trim();
    const base = clean.includes('@') ? clean.split('@')[0] : clean;
    const words = base
        .replace(/[._-]+/g, ' ')
        .trim()
        .split(/\s+/)
        .filter(Boolean);
    if (words.length === 0)
        return 'Pengguna CivicTrace';
    return words
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

function clearLoginHashIfPresent() {
    if (typeof window === 'undefined')
        return;
    if (window.location.hash === '#/login') {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }
}
function getInitialActiveView() {
    if (typeof window === 'undefined')
        return 'landing';
    if (window.location.pathname === '/login' || window.location.hash === '#/login') {
        return 'login';
    }
    return 'landing';
}
function loadStoredCategories() {
    if (typeof window === 'undefined')
        return DEFAULT_CATEGORIES;
    try {
        const raw = window.localStorage.getItem(CATEGORIES_STORAGE_KEY);
        if (!raw)
            return DEFAULT_CATEGORIES;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed.filter((c) => typeof c === 'string' && c.trim().length > 0);
        }
        return DEFAULT_CATEGORIES;
    }
    catch {
        return DEFAULT_CATEGORIES;
    }
}
const CivicContext = createContext(null);
export const CivicProvider = ({ children }) => {
    const [items, setItems] = useState(() => loadStoredItems());
    const [categories, setCategories] = useState(() => loadStoredCategories());
    const [authUser, setAuthUser] = useState(null);
    const [adminPreview, setAdminPreview] = useState(false);
    const [registeredUsers, setRegisteredUsers] = useState(() => loadRegisteredUsers());
    const [myReports, setMyReports] = useState(() => loadStoredArray(MY_REPORTS_STORAGE_KEY));
    const [deletedReports, setDeletedReports] = useState(() => loadStoredArray(DELETED_REPORTS_STORAGE_KEY));
    const isAdmin = authUser?.role === 'admin' || adminPreview;
    const accessMode = !authUser ? 'guest' : isAdmin ? 'admin' : 'user';
    const [appMode, setAppModeState] = useState('public');
    const [activeView, setActiveView] = useState(() => getInitialActiveView());
    const [activeTab, setActiveTab] = useState('proof');
    const setAppMode = useCallback((mode) => {
        if (mode === 'management' && !isAdmin) {
            setAppModeState('public');
            setActiveTab((prev) => (prev === 'reports' || prev === 'settings' ? 'overview' : prev));
            return;
        }
        setAppModeState(mode);
        if (mode === 'public') {
            setActiveTab((prev) => (prev === 'reports' || prev === 'settings' ? 'overview' : prev));
        }
    }, [isAdmin]);
    const setAccessMode = useCallback((mode) => {
        if (mode === 'admin') {
            if (isAdmin)
                setAppModeState('management');
            return;
        }
        setAppModeState('public');
    }, [isAdmin]);
    const [selectedInfraId, setSelectedInfraId] = useState(() => loadStoredItems()[0]?.id ?? SEED_INFRASTRUCTURES[0].id);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDistrictFilter, setSelectedDistrictFilter] = useState('Semua');
    useEffect(() => {
        try {
            window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(items));
        }
        catch {
            // Ignore storage quota errors in restricted browsers
        }
    }, [items]);
    useEffect(() => {
        try {
            window.localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
        }
        catch {
            // Ignore storage errors
        }
    }, [categories]);
    useEffect(() => {
        if (!isAdmin && appMode === 'management') {
            setAppModeState('public');
        }
    }, [isAdmin, appMode]);
    useEffect(() => {
        try {
            window.localStorage.setItem(AUTH_USERS_STORAGE_KEY, JSON.stringify(registeredUsers));
        }
        catch {
            // Ignore storage errors
        }
    }, [registeredUsers]);
    useEffect(() => {
        try {
            window.localStorage.setItem(MY_REPORTS_STORAGE_KEY, JSON.stringify(myReports));
        }
        catch {
            // Ignore storage errors
        }
    }, [myReports]);
    useEffect(() => {
        try {
            window.localStorage.setItem(DELETED_REPORTS_STORAGE_KEY, JSON.stringify(deletedReports));
        }
        catch {
            // Ignore storage errors
        }
    }, [deletedReports]);
    const selectedInfra = useMemo(() => items.find((item) => item.id === selectedInfraId) ?? items[0], [items, selectedInfraId]);
    const addIncidentReport = useCallback((input) => {
        const incidentDate = input.date || getTodayIso();
        const incidentId = `inc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const initialStatus = input.type === 'Perbaikan' ? 'Dalam Penanganan' : 'Dilaporkan';
        const cleanPhotoUrl = input.photoUrl?.trim() ?? '';
        const newIncident = {
            id: incidentId,
            date: incidentDate,
            title: input.title.trim(),
            description: input.description.trim(),
            type: input.type,
            condition: input.condition,
            resolutionStatus: initialStatus,
            reporter: input.reporter.trim() || 'Warga Pelapor',
            reporterId: input.reporterId?.trim() || '',
            category: input.category,
            verificationStatus: initialStatus === 'Dilaporkan' ? 'pending' : 'accepted',
            statusHistory: [
                {
                    status: initialStatus,
                    note: initialStatus === 'Dilaporkan'
                        ? 'Laporan diterima dan menunggu verifikasi administrator.'
                        : 'Laporan perbaikan dicatat oleh petugas.',
                    at: new Date().toISOString(),
                    by: input.reporter.trim() || 'Warga Pelapor',
                },
            ],
            ...(cleanPhotoUrl ? { photoUrl: cleanPhotoUrl } : {}),
        };
        const trackingCode = formatTrackingCode(incidentId);
        const ownerIdentifier = input.ownerIdentifier?.trim() || authUser?.identifier?.trim() || 'guest';
        const recordMyReport = (infraId) => {
            setMyReports((prev) => [
                ...prev,
                {
                    infraId,
                    incidentId,
                    trackingCode,
                    submittedAt: new Date().toISOString(),
                    ownerIdentifier,
                },
            ]);
        };
        const isExisting = Boolean(input.existingInfraId) && input.existingInfraId !== 'new';
        if (isExisting && input.existingInfraId) {
            const targetId = input.existingInfraId;
            setItems((prev) => prev.map((item) => {
                if (item.id !== targetId)
                    return item;
                const updatedIncidents = [...item.incidents, newIncident].sort((a, b) => a.date.localeCompare(b.date));
                const latest = updatedIncidents[updatedIncidents.length - 1];
                return {
                    ...item,
                    condition: latest.condition,
                    resolutionStatus: latest.resolutionStatus,
                    lastUpdated: latest.date,
                    incidents: updatedIncidents,
                };
            }));
            setSelectedInfraId(targetId);
            recordMyReport(targetId);
            return { infraId: targetId, incidentId, trackingCode };
        }
        const newInfraId = `infra-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const newInfra = {
            id: newInfraId,
            name: (input.locationName || input.title).trim(),
            category: input.category,
            address: (input.address || 'Kawasan Kota Banjar').trim(),
            district: (input.district || 'Kecamatan Banjar').trim(),
            lat: typeof input.lat === 'number' && !Number.isNaN(input.lat) ? input.lat : -7.37,
            lng: typeof input.lng === 'number' && !Number.isNaN(input.lng) ? input.lng : 108.535,
            condition: input.condition,
            resolutionStatus: initialStatus,
            lastUpdated: incidentDate,
            thumbnailUrl: cleanPhotoUrl,
            beforePhotoUrl: cleanPhotoUrl,
            afterPhotoUrl: '',
            beforeCaption: cleanPhotoUrl
                ? `Dokumentasi laporan awal: ${input.title.trim()}`
                : 'Belum ada foto dokumentasi lapangan.',
            afterCaption: 'Menunggu dokumentasi bukti setelah penanganan selesai.',
            summary: input.description.trim(),
            incidents: [newIncident],
        };
        setItems((prev) => [newInfra, ...prev]);
        setSelectedInfraId(newInfraId);
        recordMyReport(newInfraId);
        return { infraId: newInfraId, incidentId, trackingCode };
    }, [authUser]);

    const updateCitizenReport = useCallback((infraId, incidentId, patch) => {
        if (!infraId || !incidentId || !patch) return { ok: false, error: 'Data laporan tidak valid.' };
        let updated = false;
        let blockedReason = '';

        setItems((prev) => prev.map((item) => {
            if (item.id !== infraId) return item;
            const targetInc = item.incidents.find((inc) => inc.id === incidentId);
            if (!targetInc) return item;

            const isEditable =
                item.resolutionStatus === 'Dilaporkan' &&
                targetInc.resolutionStatus === 'Dilaporkan' &&
                targetInc.verificationStatus !== 'accepted';

            if (!isEditable) {
                blockedReason = 'Laporan sudah diverifikasi admin dan tidak dapat diubah lagi.';
                return item;
            }

            updated = true;
            const nextTitle = (patch.title ?? targetInc.title).trim();
            const nextDesc = (patch.description ?? targetInc.description).trim();
            const nextCategory = patch.category || targetInc.category || item.category;
            const nextCondition = patch.condition || targetInc.condition || item.condition;
            const nextLocation = (patch.locationName ?? item.name).trim();
            const nextAddress = (patch.address ?? item.address).trim() || nextLocation;
            const nextDistrict = patch.district || item.district;
            const nextPhotoUrl = patch.photoUrl !== undefined ? patch.photoUrl.trim() : (targetInc.photoUrl || item.beforePhotoUrl || '');

            const nextIncidents = item.incidents.map((inc) => {
                if (inc.id !== incidentId) return inc;
                return {
                    ...inc,
                    title: nextTitle,
                    description: nextDesc,
                    category: nextCategory,
                    condition: nextCondition,
                    photoUrl: nextPhotoUrl || inc.photoUrl,
                    statusHistory: [
                        ...(inc.statusHistory || []),
                        {
                            status: inc.resolutionStatus,
                            note: 'Pelapor memperbarui detail laporan sebelum verifikasi admin.',
                            at: new Date().toISOString(),
                            by: authUser?.name || inc.reporter || 'Warga Pelapor',
                        },
                    ],
                };
            });

            return {
                ...item,
                name: nextLocation,
                address: nextAddress,
                district: nextDistrict,
                category: nextCategory,
                condition: nextCondition,
                summary: nextDesc,
                lastUpdated: getTodayIso(),
                ...(nextPhotoUrl
                    ? {
                        thumbnailUrl: nextPhotoUrl,
                        beforePhotoUrl: nextPhotoUrl,
                        beforeCaption: `Dokumentasi laporan awal: ${nextTitle}`,
                    }
                    : {}),
                incidents: nextIncidents,
            };
        }));

        if (blockedReason) return { ok: false, error: blockedReason };
        return { ok: updated };
    }, [authUser]);
    const updateIncidentStatus = useCallback((infraId, incidentId, newStatus) => {
        const today = getTodayIso();
        setItems((prev) => prev.map((item) => {
            if (item.id !== infraId)
                return item;
            const nowIso = new Date().toISOString();
            const updatedIncidents = item.incidents.map((inc) => {
                if (inc.id !== incidentId)
                    return inc;
                return {
                    ...inc,
                    resolutionStatus: newStatus,
                    ...(newStatus === 'Selesai' ? { completedAt: nowIso } : {}),
                    statusHistory: [
                        ...(inc.statusHistory || []),
                        {
                            status: newStatus,
                            note: `Status diperbarui menjadi ${newStatus}.`,
                            at: nowIso,
                            by: 'Pengelola',
                        },
                    ],
                };
            });
            const latest = updatedIncidents[updatedIncidents.length - 1];
            const isUpdatingLatest = Boolean(latest && latest.id === incidentId);
            const allResolved = updatedIncidents.every((inc) => inc.resolutionStatus === 'Selesai');
            let nextCondition = item.condition;
            if (isUpdatingLatest && latest) {
                if (newStatus === 'Selesai') {
                    nextCondition = 'Baik';
                }
                else {
                    nextCondition = latest.condition === 'Baik' ? 'Rusak Ringan' : latest.condition;
                }
            }
            else if (allResolved && newStatus === 'Selesai') {
                nextCondition = 'Baik';
            }
            return {
                ...item,
                incidents: updatedIncidents,
                resolutionStatus: latest ? latest.resolutionStatus : newStatus,
                condition: nextCondition,
                lastUpdated: today,
            };
        }));
    }, []);
    const updateAfterPhoto = useCallback((infraId, photoUrl) => {
        const today = getTodayIso();
        setItems((prev) => prev.map((item) => {
            if (item.id !== infraId)
                return item;
            return {
                ...item,
                afterPhotoUrl: photoUrl,
                afterCaption: photoUrl ? 'Dokumentasi bukti penanganan terbaru oleh petugas' : '',
                lastUpdated: today,
            };
        }));
    }, []);
    const updateInfrastructureManagement = useCallback((infraId, updates) => {
        const today = getTodayIso();
        setItems((prev) => prev.map((item) => {
            if (item.id !== infraId)
                return item;
            const nextStatus = updates.resolutionStatus ?? item.resolutionStatus;
            const nextCondition = updates.condition ?? item.condition;
            const nextBeforePhoto = updates.beforePhotoUrl !== undefined ? updates.beforePhotoUrl : item.beforePhotoUrl;
            const nextBeforeCaption = updates.beforeCaption !== undefined ? updates.beforeCaption : item.beforeCaption;
            const nextAfterPhoto = updates.afterPhotoUrl !== undefined ? updates.afterPhotoUrl : item.afterPhotoUrl;
            const nextAfterCaption = updates.afterCaption !== undefined ? updates.afterCaption : item.afterCaption;
            const nextThumbnail = nextStatus === 'Selesai' && nextAfterPhoto.trim()
                ? nextAfterPhoto
                : nextBeforePhoto.trim()
                    ? nextBeforePhoto
                    : item.thumbnailUrl;
            let nextIncidents = item.incidents.map((inc, idx) => {
                // When marking the location Selesai, close all previously open incidents cleanly
                if (nextStatus === 'Selesai' && inc.resolutionStatus !== 'Selesai') {
                    return {
                        ...inc,
                        resolutionStatus: 'Selesai',
                    };
                }
                if (idx !== item.incidents.length - 1)
                    return inc;
                return {
                    ...inc,
                    resolutionStatus: nextStatus,
                };
            });
            const trimmedNote = updates.managementNote?.trim();
            if (trimmedNote) {
                const noteIncident = {
                    id: `inc-mgmt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                    date: today,
                    title: nextStatus === 'Selesai'
                        ? 'Penanganan Selesai dan Verifikasi Lapangan'
                        : 'Pembaruan Status Penanganan',
                    description: trimmedNote,
                    type: nextStatus === 'Selesai' ? 'Perbaikan' : 'Inspeksi',
                    condition: nextCondition,
                    resolutionStatus: nextStatus,
                    reporter: 'Pengelola Infrastruktur',
                    category: item.category,
                    ...(nextAfterPhoto.trim() ? { photoUrl: nextAfterPhoto.trim() } : {}),
                };
                nextIncidents = [...nextIncidents, noteIncident];
            }
            return {
                ...item,
                resolutionStatus: nextStatus,
                condition: nextCondition,
                beforePhotoUrl: nextBeforePhoto,
                beforeCaption: nextBeforeCaption,
                afterPhotoUrl: nextAfterPhoto,
                afterCaption: nextAfterCaption,
                thumbnailUrl: nextThumbnail,
                lastUpdated: today,
                incidents: nextIncidents,
            };
        }));
    }, []);
    const verifyReport = useCallback((infraId, incidentId, { decision, reason = '', actor = 'Administrator' }) => {
        const today = getTodayIso();
        const now = new Date().toISOString();
        const accepted = decision !== 'reject';
        const nextStatus = accepted ? 'Diverifikasi' : 'Ditolak';
        const cleanReason = reason.trim();
        setItems((prev) => prev.map((item) => {
            if (item.id !== infraId)
                return item;
            const incidents = item.incidents.map((inc) => {
                if (inc.id !== incidentId)
                    return inc;
                return {
                    ...inc,
                    resolutionStatus: nextStatus,
                    verificationStatus: accepted ? 'accepted' : 'rejected',
                    rejectionReason: accepted ? '' : cleanReason,
                    verifiedAt: now,
                    verifiedBy: actor,
                    statusHistory: [
                        ...(inc.statusHistory || []),
                        {
                            status: nextStatus,
                            note: accepted
                                ? 'Laporan diverifikasi sebagai laporan valid dan masuk antrean penanganan.'
                                : `Laporan ditolak. Alasan: ${cleanReason}`,
                            at: now,
                            by: actor,
                        },
                    ],
                };
            });
            const latest = incidents[incidents.length - 1];
            return {
                ...item,
                incidents,
                ...(latest?.id === incidentId ? { resolutionStatus: nextStatus } : {}),
                lastUpdated: today,
            };
        }));
    }, []);
    const handleReport = useCallback((infraId, incidentId, {
        status,
        note = '',
        afterPhotoUrl,
        afterCaption = '',
        condition,
        actor = 'Administrator',
    }) => {
        const today = getTodayIso();
        const now = new Date().toISOString();
        const cleanNote = note.trim();
        const hasPhotoField = afterPhotoUrl !== undefined;
        const cleanPhoto = hasPhotoField ? String(afterPhotoUrl || '').trim() : '';
        const cleanCaption = afterCaption.trim();
        setItems((prev) => prev.map((item) => {
            if (item.id !== infraId)
                return item;
            const incidents = item.incidents.map((inc) => {
                if (inc.id !== incidentId)
                    return inc;
                return {
                    ...inc,
                    resolutionStatus: status,
                    ...(condition ? { condition } : {}),
                    followUpNote: cleanNote || inc.followUpNote,
                    ...(hasPhotoField ? { afterPhotoUrl: cleanPhoto } : {}),
                    ...(status === 'Selesai'
                        ? { completedAt: now, completedBy: actor }
                        : {}),
                    statusHistory: [
                        ...(inc.statusHistory || []),
                        {
                            status,
                            note: cleanNote || `Status diperbarui menjadi ${status}.`,
                            at: now,
                            by: actor,
                        },
                    ],
                };
            });
            const latest = incidents[incidents.length - 1];
            const isLatest = latest?.id === incidentId;
            const allResolved = incidents
                .filter((inc) => inc.resolutionStatus !== 'Ditolak')
                .every((inc) => inc.resolutionStatus === 'Selesai');
            const nextCondition = condition
                ? condition
                : status === 'Selesai' && (isLatest || allResolved)
                    ? 'Baik'
                    : item.condition;
            const nextAfterPhoto = hasPhotoField ? cleanPhoto : item.afterPhotoUrl;
            const nextAfterCaption = hasPhotoField
                ? cleanPhoto
                    ? cleanCaption || cleanNote || 'Dokumentasi setelah penanganan.'
                    : ''
                : cleanCaption || item.afterCaption;
            const nextThumbnail = status === 'Selesai' && isLatest && nextAfterPhoto
                ? nextAfterPhoto
                : item.beforePhotoUrl || item.thumbnailUrl;
            return {
                ...item,
                incidents,
                ...(isLatest ? { resolutionStatus: status } : {}),
                condition: nextCondition,
                afterPhotoUrl: nextAfterPhoto,
                afterCaption: nextAfterCaption,
                thumbnailUrl: nextThumbnail,
                lastUpdated: today,
            };
        }));
    }, []);
    const updateInfrastructureDetails = useCallback((infraId, updates) => {
        setItems((prev) => prev.map((item) => {
            if (item.id !== infraId)
                return item;
            return {
                ...item,
                ...updates,
                lastUpdated: getTodayIso(),
            };
        }));
    }, []);
    const addInfrastructureLocation = useCallback((input) => {
        const today = getTodayIso();
        const newInfraId = `infra-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const cleanPhoto = input.beforePhotoUrl?.trim() || '';
        const newInfra = {
            id: newInfraId,
            name: input.name.trim(),
            category: input.category,
            address: input.address.trim(),
            district: input.district.trim(),
            lat: Number(input.lat),
            lng: Number(input.lng),
            condition: input.condition || 'Rusak Ringan',
            resolutionStatus: input.condition === 'Baik' ? 'Selesai' : 'Dilaporkan',
            lastUpdated: today,
            thumbnailUrl: cleanPhoto,
            beforePhotoUrl: cleanPhoto,
            afterPhotoUrl: '',
            beforeCaption: input.beforeCaption?.trim() || 'Dokumentasi kondisi awal infrastruktur.',
            afterCaption: '',
            summary: input.summary?.trim() || 'Titik infrastruktur terdaftar pada basis data Banjar Patroman.',
            incidents: [],
        };
        setItems((prev) => [newInfra, ...prev]);
        return newInfra;
    }, []);
    const deleteInfrastructureLocation = useCallback((infraId) => {
        setItems((prev) => prev.filter((item) => item.id !== infraId));
        setSelectedInfraId((prevId) => (prevId === infraId ? '' : prevId));
    }, []);
    const deleteInfrastructureReport = useCallback((infraId, { reasonCategory = 'Lainnya', reason = '', deletedBy = 'Admin Pengelola' } = {}) => {
        const cleanReason = (reason || '').trim();
        if (cleanReason.length < 10) {
            return { ok: false, error: 'Alasan penghapusan wajib diisi minimal 10 karakter.' };
        }
        const target = items.find((item) => item.id === infraId);
        if (!target) {
            return { ok: false, error: 'Laporan tidak ditemukan.' };
        }
        const citizenIncident = target.incidents.find((inc) => inc.reporter && inc.reporter !== 'Pengelola Infrastruktur') || target.incidents[0];
        const entry = {
            id: `del-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            infraId: target.id,
            name: target.name,
            address: target.address,
            district: target.district,
            category: target.category,
            reporter: citizenIncident?.reporter || 'Warga Pelapor',
            reportedDate: target.lastUpdated,
            originalTitle: citizenIncident?.title || target.name,
            reasonCategory,
            reason: cleanReason,
            deletedBy,
            deletedAt: new Date().toISOString(),
            snapshot: target,
        };
        setDeletedReports((prev) => [entry, ...prev]);
        setItems((prev) => prev.filter((item) => item.id !== infraId));
        setSelectedInfraId((prevId) => (prevId === infraId ? '' : prevId));
        return { ok: true };
    }, [items]);
    const restoreDeletedReport = useCallback((entryId) => {
        const entry = deletedReports.find((item) => item.id === entryId);
        if (!entry || !entry.snapshot) {
            return { ok: false, error: 'Arsip laporan tidak dapat dipulihkan.' };
        }
        setItems((prev) => (prev.some((item) => item.id === entry.snapshot.id) ? prev : [entry.snapshot, ...prev]));
        setDeletedReports((prev) => prev.filter((item) => item.id !== entryId));
        return { ok: true };
    }, [deletedReports]);
    const permanentlyDeleteReport = useCallback((entryId) => {
        setDeletedReports((prev) => prev.filter((item) => item.id !== entryId));
        return { ok: true };
    }, []);
    const permanentlyDeleteAllReports = useCallback(() => {
        setDeletedReports([]);
        return { ok: true };
    }, []);
    const addCategory = useCallback((name) => {
        const clean = name.trim();
        if (!clean)
            return { ok: false, error: 'Nama kategori wajib diisi.' };
        if (categories.some((c) => c.toLowerCase() === clean.toLowerCase())) {
            return { ok: false, error: 'Kategori sudah tersedia.' };
        }
        setCategories((prev) => [...prev, clean]);
        return { ok: true };
    }, [categories]);
    const renameCategory = useCallback((oldName, newName) => {
        const clean = newName.trim();
        if (!clean)
            return { ok: false, error: 'Nama kategori baru wajib diisi.' };
        if (oldName.toLowerCase() !== clean.toLowerCase() &&
            categories.some((c) => c.toLowerCase() === clean.toLowerCase())) {
            return { ok: false, error: 'Nama kategori tersebut sudah ada.' };
        }
        setCategories((prev) => prev.map((c) => (c === oldName ? clean : c)));
        setItems((prev) => prev.map((item) => ({
            ...item,
            category: item.category === oldName ? clean : item.category,
            incidents: item.incidents.map((inc) => ({
                ...inc,
                category: inc.category === oldName ? clean : inc.category,
            })),
        })));
        return { ok: true };
    }, [categories]);
    const deleteCategory = useCallback((name) => {
        if (categories.length <= 1) {
            return { ok: false, error: 'Minimal harus terdapat satu kategori aktif.' };
        }
        const inUse = items.some((item) => item.category === name);
        if (inUse) {
            return { ok: false, error: 'Kategori masih digunakan oleh data infrastruktur. Ubah kategori lokasi terkait terlebih dahulu.' };
        }
        setCategories((prev) => prev.filter((c) => c !== name));
        return { ok: true };
    }, [categories, items]);
    const addManagedUser = useCallback(({ name, identifier, password, role }) => {
        const cleanName = name.trim();
        const cleanIdentifier = identifier.trim();
        const cleanPassword = password.trim();
        if (!cleanName || !cleanIdentifier || !cleanPassword) {
            return { ok: false, error: 'Nama, email/username, dan password wajib diisi.' };
        }
        const exists = registeredUsers.some((entry) => entry.identifier?.toLowerCase() === cleanIdentifier.toLowerCase());
        if (exists) {
            return { ok: false, error: 'Email atau username sudah terdaftar.' };
        }
        setRegisteredUsers((prev) => [
            ...prev,
            {
                name: cleanName,
                identifier: cleanIdentifier,
                password: cleanPassword,
                role: role === 'admin' ? 'admin' : 'user',
                createdAt: new Date().toISOString(),
            },
        ]);
        return { ok: true };
    }, [registeredUsers]);
    const updateManagedUser = useCallback((identifier, updates) => {
        const normalized = identifier.toLowerCase();
        const exists = registeredUsers.some((entry) => entry.identifier?.toLowerCase() === normalized);
        if (!exists) {
            return { ok: false, error: 'Pengguna tidak ditemukan.' };
        }
        const nextRole = updates.role === 'admin' ? 'admin' : updates.role === 'user' ? 'user' : undefined;
        if (nextRole === 'user') {
            const target = registeredUsers.find((entry) => entry.identifier?.toLowerCase() === normalized);
            const adminCount = registeredUsers.filter((entry) => entry.role === 'admin').length;
            if (target?.role === 'admin' && adminCount <= 1) {
                return { ok: false, error: 'Minimal harus terdapat satu Administrator aktif.' };
            }
        }
        setRegisteredUsers((prev) => prev.map((entry) => {
            if (entry.identifier?.toLowerCase() !== normalized)
                return entry;
            return {
                ...entry,
                ...updates,
                role: nextRole ?? entry.role,
            };
        }));
        if (authUser?.identifier?.toLowerCase() === normalized) {
            setAuthUser((prev) => {
                if (!prev)
                    return prev;
                const next = {
                    ...prev,
                    ...(updates.name ? { name: updates.name } : {}),
                    ...(nextRole ? { role: nextRole } : {}),
                };
                try {
                    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
                }
                catch {
                    // Ignore storage errors
                }
                return next;
            });
        }
        return { ok: true };
    }, [registeredUsers, authUser]);
    const removeManagedUser = useCallback((identifier) => {
        const normalized = identifier.toLowerCase();
        const target = registeredUsers.find((entry) => entry.identifier?.toLowerCase() === normalized);
        if (!target) {
            return { ok: false, error: 'Pengguna tidak ditemukan.' };
        }
        if (authUser?.identifier?.toLowerCase() === normalized) {
            return { ok: false, error: 'Tidak dapat menghapus akun yang sedang digunakan.' };
        }
        const adminCount = registeredUsers.filter((entry) => entry.role === 'admin').length;
        if (target.role === 'admin' && adminCount <= 1) {
            return { ok: false, error: 'Tidak dapat menghapus satu-satunya akun Administrator.' };
        }
        setRegisteredUsers((prev) => prev.filter((entry) => entry.identifier?.toLowerCase() !== normalized));
        return { ok: true };
    }, [registeredUsers, authUser]);
    const changePassword = useCallback(({ currentPassword, newPassword }) => {
        if (!authUser?.identifier) {
            return { ok: false, error: 'Sesi pengguna tidak ditemukan.' };
        }
        const normalized = authUser.identifier.toLowerCase();
        const target = registeredUsers.find((entry) => entry.identifier?.toLowerCase() === normalized);
        if (!target) {
            return { ok: false, error: 'Akun kredensial tidak ditemukan.' };
        }
        if (target.password !== currentPassword) {
            return { ok: false, error: 'Password saat ini tidak sesuai.' };
        }
        if (!newPassword || newPassword.length < 6) {
            return { ok: false, error: 'Password baru minimal 6 karakter.' };
        }
        setRegisteredUsers((prev) => prev.map((entry) => entry.identifier?.toLowerCase() === normalized ? { ...entry, password: newPassword } : entry));
        return { ok: true };
    }, [authUser, registeredUsers]);
    const updateProfileName = useCallback((name) => {
        const cleanName = name.trim();
        if (!cleanName) {
            return { ok: false, error: 'Nama tidak boleh kosong.' };
        }
        const identifier = authUser?.identifier?.toLowerCase();
        setAuthUser((prev) => {
            if (!prev)
                return prev;
            const next = { ...prev, name: cleanName };
            try {
                window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
            }
            catch {
                // Ignore storage errors
            }
            return next;
        });
        if (identifier) {
            setRegisteredUsers((prev) => prev.map((entry) => entry.identifier?.toLowerCase() === identifier ? { ...entry, name: cleanName } : entry));
        }
        return { ok: true };
    }, [authUser]);
    const resetDemoData = useCallback(() => {
        setItems(SEED_INFRASTRUCTURES);
        setCategories(DEFAULT_CATEGORIES);
        setSelectedInfraId(SEED_INFRASTRUCTURES[0].id);
        setSearchQuery('');
        setSelectedDistrictFilter('Semua');
        try {
            window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(SEED_INFRASTRUCTURES));
            window.localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(DEFAULT_CATEGORIES));
        }
        catch {
            // Ignore storage errors
        }
    }, []);
    const openInfraDetail = useCallback((id) => {
        setSelectedInfraId(id);
        clearLoginHashIfPresent();
        setActiveView('app');
        setActiveTab('detail');
    }, []);
    const navigateToApp = useCallback((tab = 'report-form', infraId) => {
        if (infraId) {
            setSelectedInfraId(infraId);
        }
        clearLoginHashIfPresent();
        const normalizedTab = tab === 'documentation' || tab === 'citizen-reports' ? 'report-form' : tab;
        if (!authUser) {
            if (normalizedTab === 'report-form' || normalizedTab === 'my-reports' || normalizedTab === 'detail') {
                setActiveTab(normalizedTab);
            }
            else {
                setActiveTab('proof');
            }
        }
        else if (normalizedTab === 'my-reports' || normalizedTab === 'proof' || normalizedTab === 'detail' || normalizedTab === 'report-form') {
            setActiveTab(normalizedTab);
        }
        else {
            setActiveTab('report-form');
        }
        setActiveView('app');
    }, [authUser]);
    const navigateToLanding = useCallback(() => {
        clearLoginHashIfPresent();
        setActiveView('landing');
    }, []);
    const navigateToLogin = useCallback(() => {
        if (typeof window !== 'undefined' && window.location.hash !== '#/login') {
            window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#/login`);
        }
        setActiveView('login');
    }, []);
    const navigateToAdmin = useCallback((tab = 'admin-dashboard') => {
        if (!isAdmin) {
            setActiveView(authUser ? 'app' : 'login');
            return;
        }
        clearLoginHashIfPresent();
        setActiveTab(tab);
        setActiveView('admin');
    }, [isAdmin, authUser]);
    const enterAdminPreview = useCallback((tab = 'admin-dashboard') => {
        setAdminPreview(true);
        clearLoginHashIfPresent();
        setActiveTab(tab);
        setActiveView('admin');
    }, []);
    const exitAdminPreview = useCallback(() => {
        setAdminPreview(false);
        clearLoginHashIfPresent();
        setActiveTab(authUser ? 'report-form' : 'proof');
        setActiveView('app');
    }, [authUser]);
    const loginUser = useCallback((user) => {
        const sessionUser = {
            name: user.name?.trim() || user.identifier?.trim() || 'Pengguna CivicTrace',
            identifier: user.identifier?.trim() || '',
            provider: user.provider || 'credentials',
            role: user.role === 'admin' ? 'admin' : 'user',
            ...(user.avatarUrl ? { avatarUrl: user.avatarUrl } : {}),
            signedInAt: new Date().toISOString(),
        };
        setAuthUser(sessionUser);
        try {
            window.sessionStorage.setItem('civictrace_view_v1', sessionUser.role === 'admin' ? 'admin' : 'app');
        }
        catch {
            // Ignore storage errors
        }
        clearLoginHashIfPresent();
        if (sessionUser.role === 'admin') {
            setActiveTab('admin-dashboard');
            setActiveView('admin');
        }
        else {
            setActiveTab('report-form');
            setActiveView('app');
        }
    }, []);
    const logoutUser = useCallback(() => {
        authApi
            .logout()
            .catch(() => {
                // The local session is cleared even when the server is unreachable.
            })
            .finally(() => setCsrfToken(null));
        setAuthUser(null);
        setAdminPreview(false);
        try {
            window.sessionStorage.removeItem('civictrace_view_v1');
        }
        catch {
            // Ignore storage errors
        }
        if (typeof window !== 'undefined' && window.location.hash !== '#/login') {
            window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#/login`);
        }
        setActiveView('login');
    }, []);
    // Restore the session from the HttpOnly cookie (email login reload, Google redirect).
    useEffect(() => {
        if (typeof window === 'undefined')
            return undefined;
        let cancelled = false;
        const params = new URLSearchParams(window.location.search);
        const googleReturned = params.get('auth') === 'success';
        const googleError = Boolean(params.get('auth_error'));

        if (googleReturned) {
            params.delete('auth');
            params.delete('auth_new');
            const search = params.toString();
            window.history.replaceState(null, '', `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`);
        }
        if (googleError) {
            setActiveView('login');
        }

        authApi
            .me()
            .then((result) => {
                if (cancelled)
                    return;
                setCsrfToken(result.csrfToken);
                const user = normalizeUserFromApi(result.user);
                if (!user)
                    return;
                let viewHint = null;
                try {
                    viewHint = window.sessionStorage.getItem('civictrace_view_v1');
                }
                catch {
                    // Ignore storage errors
                }
                if (googleReturned || viewHint) {
                    loginUser(user);
                    return;
                }
                setAuthUser({ ...user, signedInAt: new Date().toISOString() });
            })
            .catch((error) => {
                if (cancelled)
                    return;
                if (googleReturned) {
                    setActiveView('login');
                    return;
                }
                if (error?.status === 401) {
                    setCsrfToken(null);
                    setAuthUser(null);
                    setAdminPreview(false);
                    try {
                        window.sessionStorage.removeItem('civictrace_view_v1');
                    }
                    catch {
                        // Ignore storage errors
                    }
                    setActiveView((view) => (view === 'app' || view === 'admin' ? 'login' : view));
                }
            });
        return () => {
            cancelled = true;
        };
    }, [loginUser]);
    const metrics = useMemo(() => {
        const totalInfrastructures = items.length;
        const allIncidents = items.flatMap((item) => item.incidents);
        const totalIncidents = allIncidents.length;
        const recurringCount = items.filter(isActiveRecurringLocation).length;
        const resolvedCount = allIncidents.filter((inc) => inc.resolutionStatus === 'Selesai').length;
        const reports = items
            .flatMap((item) => item.incidents.map((incident) => ({
            ...incident,
            infraId: item.id,
            locationName: item.name,
            address: item.address,
            district: item.district,
            lat: item.lat,
            lng: item.lng,
            locationCategory: item.category,
            locationCondition: item.condition,
            beforePhotoUrl: incident.photoUrl || item.beforePhotoUrl || item.thumbnailUrl,
            afterPhotoUrl: incident.afterPhotoUrl || item.afterPhotoUrl || '',
            beforeCaption: item.beforeCaption || '',
            afterCaption: item.afterCaption || '',
            trackingCode: formatTrackingCode(incident.id),
        })))
            .sort((a, b) => b.date.localeCompare(a.date));
        const pendingReports = reports.filter((report) => report.resolutionStatus === 'Dilaporkan').length;
        const inProgressReports = reports.filter((report) => report.resolutionStatus === 'Diverifikasi' || report.resolutionStatus === 'Dalam Penanganan').length;
        const completedReports = reports.filter((report) => report.resolutionStatus === 'Selesai').length;
        const rejectedReports = reports.filter((report) => report.resolutionStatus === 'Ditolak').length;
        const conditionBreakdown = ALL_CONDITIONS.map((condition) => {
            const count = items.filter((item) => item.condition === condition).length;
            const percentage = totalInfrastructures > 0 ? Math.round((count / totalInfrastructures) * 100) : 0;
            return { condition, count, percentage };
        });
        const monthMap = new Map();
        for (const inc of allIncidents) {
            const ym = inc.date.slice(0, 7);
            const current = monthMap.get(ym) ?? {
                kerusakan: 0,
                perbaikan: 0,
                inspeksi: 0,
                total: 0,
            };
            if (inc.type === 'Kerusakan')
                current.kerusakan += 1;
            else if (inc.type === 'Perbaikan')
                current.perbaikan += 1;
            else
                current.inspeksi += 1;
            current.total += 1;
            monthMap.set(ym, current);
        }
        const verifiedProofIds = items
            .filter((item) => item.resolutionStatus === 'Selesai')
            .map((item) => item.id);
        const monthlyTrend = Array.from(monthMap.entries())
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([month, counts]) => ({
            month,
            label: formatMonthLabel(month),
            ...counts,
        }));
        const categoryDistribution = categories.map((category) => {
            const matching = items.filter((item) => item.category === category);
            return {
                category,
                count: matching.length,
                incidentCount: matching.reduce((sum, item) => sum + item.incidents.length, 0),
            };
        });
        const districtMap = new Map();
        for (const item of items) {
            const current = districtMap.get(item.district) ?? {
                totalLocations: 0,
                recurringLocations: 0,
                damageIncidents: 0,
            };
            current.totalLocations += 1;
            if (isActiveRecurringLocation(item))
                current.recurringLocations += 1;
            current.damageIncidents += getDamageIncidentCount(item);
            districtMap.set(item.district, current);
        }
        const districtHotspots = Array.from(districtMap.entries())
            .map(([district, data]) => ({
            district,
            ...data,
        }))
            .sort((a, b) => b.damageIncidents - a.damageIncidents);
        return {
            totalInfrastructures,
            totalIncidents,
            totalReports: reports.length,
            reports,
            pendingReports,
            inProgressReports,
            completedReports,
            rejectedReports,
            recurringCount,
            resolvedCount,
            verifiedProofIds,
            conditionBreakdown,
            monthlyTrend,
            categoryDistribution,
            districtHotspots,
        };
    }, [items, categories]);
    const value = useMemo(() => ({
        items,
        categories,
        authUser,
        isAdmin,
        registeredUsers,
        appMode,
        accessMode,
        myReports,
        deletedReports,
        activeView,
        activeTab,
        selectedInfraId,
        selectedInfra,
        searchQuery,
        selectedDistrictFilter,
        setAppMode,
        setAccessMode,
        setActiveTab,
        setSelectedInfraId,
        setSearchQuery,
        setSelectedDistrictFilter,
        addIncidentReport,
        updateCitizenReport,
        updateIncidentStatus,
        updateAfterPhoto,
        updateInfrastructureManagement,
        updateInfrastructureDetails,
        addInfrastructureLocation,
        deleteInfrastructureLocation,
        deleteInfrastructureReport,
        restoreDeletedReport,
        permanentlyDeleteReport,
        permanentlyDeleteAllReports,
        addCategory,
        renameCategory,
        deleteCategory,
        verifyReport,
        handleReport,
        addManagedUser,
        updateManagedUser,
        removeManagedUser,
        changePassword,
        updateProfileName,
        resetDemoData,
        openInfraDetail,
        navigateToApp,
        navigateToAdmin,
        enterAdminPreview,
        exitAdminPreview,
        navigateToLanding,
        navigateToLogin,
        loginUser,
        logoutUser,
        ...metrics,
    }), [
        items,
        categories,
        authUser,
        isAdmin,
        registeredUsers,
        appMode,
        accessMode,
        myReports,
        deletedReports,
        activeView,
        activeTab,
        selectedInfraId,
        selectedInfra,
        searchQuery,
        selectedDistrictFilter,
        setAppMode,
        setAccessMode,
        addIncidentReport,
        updateCitizenReport,
        updateIncidentStatus,
        updateAfterPhoto,
        updateInfrastructureManagement,
        updateInfrastructureDetails,
        addInfrastructureLocation,
        deleteInfrastructureLocation,
        deleteInfrastructureReport,
        restoreDeletedReport,
        permanentlyDeleteReport,
        permanentlyDeleteAllReports,
        addCategory,
        renameCategory,
        deleteCategory,
        verifyReport,
        handleReport,
        addManagedUser,
        updateManagedUser,
        removeManagedUser,
        changePassword,
        updateProfileName,
        resetDemoData,
        openInfraDetail,
        navigateToApp,
        navigateToAdmin,
        enterAdminPreview,
        exitAdminPreview,
        navigateToLanding,
        navigateToLogin,
        loginUser,
        logoutUser,
        metrics,
    ]);
    return <CivicContext.Provider value={value}>{children}</CivicContext.Provider>;
};
export function useCivic() {
    const ctx = useContext(CivicContext);
    if (!ctx) {
        throw new Error('useCivic must be used within a CivicProvider');
    }
    return ctx;
}
