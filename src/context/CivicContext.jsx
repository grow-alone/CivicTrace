import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { DEMO_STORAGE_KEY, SEED_INFRASTRUCTURES, getDamageIncidentCount, isActiveRecurringLocation, } from '../data/seedData';
const ALL_CATEGORIES = [
    'Jalan',
    'Jembatan',
    'Drainase',
    'Lampu Jalan',
    'Trotoar',
];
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
        const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
        if (!raw)
            return SEED_INFRASTRUCTURES;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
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
const MY_REPORTS_STORAGE_KEY = 'civictrace_my_reports_v2';
const VERIFIED_PROOFS_STORAGE_KEY = 'civictrace_verified_proofs_v2';
const DELETED_REPORTS_STORAGE_KEY = 'civictrace_deleted_reports_v2';

function loadStoredDeletedReports() {
    if (typeof window === 'undefined')
        return [];
    try {
        const raw = window.localStorage.getItem(DELETED_REPORTS_STORAGE_KEY);
        if (!raw)
            return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    }
    catch {
        return [];
    }
}

function loadStoredVerifiedProofIds() {
    if (typeof window === 'undefined')
        return [];
    try {
        const raw = window.localStorage.getItem(VERIFIED_PROOFS_STORAGE_KEY);
        if (!raw)
            return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    }
    catch {
        return [];
    }
}

function loadStoredMyReports() {
    if (typeof window === 'undefined')
        return [];
    try {
        const raw = window.localStorage.getItem(MY_REPORTS_STORAGE_KEY);
        if (!raw)
            return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    }
    catch {
        return [];
    }
}

function loadStoredAuth() {
    if (typeof window === 'undefined')
        return null;
    try {
        const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
        if (!raw)
            return null;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.identifier === 'string') {
            return parsed;
        }
        return null;
    }
    catch {
        return null;
    }
}

function loadRegisteredUsers() {
    if (typeof window === 'undefined')
        return [];
    try {
        const raw = window.localStorage.getItem(AUTH_USERS_STORAGE_KEY);
        if (!raw)
            return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    }
    catch {
        return [];
    }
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
const CivicContext = createContext(null);
export const CivicProvider = ({ children }) => {
    const [items, setItems] = useState(() => loadStoredItems());
    const [myReports, setMyReports] = useState(() => loadStoredMyReports());
    const [verifiedProofIds, setVerifiedProofIds] = useState(() => loadStoredVerifiedProofIds());
    const [deletedReports, setDeletedReports] = useState(() => loadStoredDeletedReports());
    const [authUser, setAuthUser] = useState(() => loadStoredAuth());
    const [accessMode, setAccessModeState] = useState(() => (loadStoredAuth() ? 'user' : 'guest'));
    const appMode = accessMode === 'admin' ? 'management' : 'public';
    const [activeView, setActiveView] = useState(() => getInitialActiveView());
    const [activeTab, setActiveTab] = useState(() => (loadStoredAuth() ? 'report-form' : 'proof'));
    const setAccessMode = useCallback((nextMode) => {
        setAccessModeState(nextMode);
        if (nextMode === 'guest') {
            setAuthUser(null);
            try {
                window.localStorage.removeItem(AUTH_STORAGE_KEY);
            }
            catch {
                // Ignore storage errors
            }
            setActiveTab((prev) => (prev === 'report-form' || prev === 'my-reports' || prev === 'proof'
                ? prev
                : 'proof'));
        }
        else if (nextMode === 'user') {
            setAuthUser((prev) => {
                if (prev)
                    return prev;
                const demoUser = {
                    name: 'Warga Kota Banjar',
                    identifier: 'warga@banjar.local',
                    provider: 'demo',
                    signedInAt: new Date().toISOString(),
                };
                try {
                    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(demoUser));
                }
                catch {
                    // Ignore storage errors
                }
                return demoUser;
            });
            setActiveTab((prev) => (prev === 'overview' || prev === 'map' || prev === 'reports' || prev === 'settings' || prev === 'analytics' || prev === 'documentation'
                ? 'report-form'
                : prev));
        }
        else {
            setActiveTab((prev) => (prev === 'report-form' || prev === 'my-reports'
                ? 'reports'
                : prev));
        }
    }, []);
    const setAppMode = useCallback((mode) => {
        setAccessMode(mode === 'management' ? 'admin' : authUser ? 'user' : 'guest');
    }, [setAccessMode, authUser]);
    const [selectedInfraId, setSelectedInfraId] = useState(() => loadStoredItems()[0]?.id ?? null);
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
            window.localStorage.setItem(MY_REPORTS_STORAGE_KEY, JSON.stringify(myReports));
        }
        catch {
            // Ignore storage quota errors in restricted browsers
        }
    }, [myReports]);
    useEffect(() => {
        try {
            window.localStorage.setItem(VERIFIED_PROOFS_STORAGE_KEY, JSON.stringify(verifiedProofIds));
        }
        catch {
            // Ignore storage quota errors in restricted browsers
        }
    }, [verifiedProofIds]);
    useEffect(() => {
        try {
            window.localStorage.setItem(DELETED_REPORTS_STORAGE_KEY, JSON.stringify(deletedReports));
        }
        catch {
            // Ignore storage quota errors in restricted browsers
        }
    }, [deletedReports]);
    const selectedInfra = useMemo(() => items.find((item) => item.id === selectedInfraId) ?? items[0] ?? null, [items, selectedInfraId]);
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
            category: input.category,
            ...(cleanPhotoUrl ? { photoUrl: cleanPhotoUrl } : {}),
        };
        const trackingCode = formatTrackingCode(incidentId);
        const ownerIdentifier = authUser?.identifier?.trim() || 'guest';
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
            setMyReports((prev) => [
                {
                    infraId: targetId,
                    incidentId,
                    trackingCode,
                    submittedAt: new Date().toISOString(),
                    ownerIdentifier,
                },
                ...prev,
            ]);
            setSelectedInfraId(targetId);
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
        setMyReports((prev) => [
            {
                infraId: newInfraId,
                incidentId,
                trackingCode,
                submittedAt: new Date().toISOString(),
                ownerIdentifier,
            },
            ...prev,
        ]);
        setSelectedInfraId(newInfraId);
        return { infraId: newInfraId, incidentId, trackingCode };
    }, [authUser]);
    const updateIncidentStatus = useCallback((infraId, incidentId, newStatus) => {
        const today = getTodayIso();
        setItems((prev) => prev.map((item) => {
            if (item.id !== infraId)
                return item;
            const updatedIncidents = item.incidents.map((inc) => {
                if (inc.id !== incidentId)
                    return inc;
                return {
                    ...inc,
                    resolutionStatus: newStatus,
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
            // Citizen's original before-photo & caption are immutable — admin can never alter or delete them
            const nextBeforePhoto = item.beforePhotoUrl;
            const nextBeforeCaption = item.beforeCaption;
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
        if (updates.resolutionStatus === 'Selesai') {
            setVerifiedProofIds((prev) => (prev.includes(infraId) ? prev : [infraId, ...prev]));
        }
        else if (updates.resolutionStatus && updates.resolutionStatus !== 'Selesai') {
            setVerifiedProofIds((prev) => prev.filter((id) => id !== infraId));
        }
    }, []);
    const deleteInfrastructureReport = useCallback((infraId, payload = {}) => {
        const cleanReason = (payload.reason || '').trim();
        if (cleanReason.length < 10) {
            return {
                ok: false,
                error: 'Penjelasan penghapusan wajib diisi minimal 10 karakter.',
            };
        }
        const target = items.find((item) => item.id === infraId);
        if (!target) {
            return { ok: false, error: 'Laporan tidak ditemukan.' };
        }
        const firstCitizenIncident = target.incidents.find((inc) => inc.reporter !== 'Pengelola Infrastruktur') ?? target.incidents[0];
        const archiveEntry = {
            id: `del-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            infraId: target.id,
            name: target.name,
            address: target.address,
            district: target.district,
            category: target.category,
            originalTitle: firstCitizenIncident?.title || target.name,
            originalDescription: firstCitizenIncident?.description || target.summary || '',
            reporter: firstCitizenIncident?.reporter || 'Warga Kota Banjar',
            reportedDate: firstCitizenIncident?.date || target.lastUpdated,
            reasonCategory: payload.reasonCategory || 'Lainnya',
            reason: cleanReason,
            deletedAt: new Date().toISOString(),
            deletedBy: payload.deletedBy || 'Admin Pengelola',
            snapshot: target,
        };
        setDeletedReports((prev) => [archiveEntry, ...prev]);
        setItems((prev) => {
            const next = prev.filter((item) => item.id !== infraId);
            if (selectedInfraId === infraId) {
                setSelectedInfraId(next[0]?.id ?? null);
            }
            return next;
        });
        setVerifiedProofIds((prev) => prev.filter((id) => id !== infraId));
        return { ok: true, entry: archiveEntry };
    }, [items, selectedInfraId]);
    const restoreDeletedReport = useCallback((deletedEntryId) => {
        const entry = deletedReports.find((d) => d.id === deletedEntryId);
        if (!entry || !entry.snapshot) {
            return { ok: false, error: 'Data laporan tidak dapat dipulihkan.' };
        }
        setItems((prev) => {
            if (prev.some((item) => item.id === entry.snapshot.id)) {
                return prev;
            }
            return [entry.snapshot, ...prev];
        });
        if (entry.snapshot.resolutionStatus === 'Selesai') {
            setVerifiedProofIds((prev) => (prev.includes(entry.snapshot.id) ? prev : [entry.snapshot.id, ...prev]));
        }
        setDeletedReports((prev) => prev.filter((d) => d.id !== deletedEntryId));
        return { ok: true, restored: entry.snapshot };
    }, [deletedReports]);
    const permanentlyDeleteReport = useCallback((deletedEntryId) => {
        const entry = deletedReports.find((d) => d.id === deletedEntryId);
        setDeletedReports((prev) => prev.filter((d) => d.id !== deletedEntryId));
        if (entry?.infraId) {
            setMyReports((prev) => prev.filter((r) => r.infraId !== entry.infraId));
        }
    }, [deletedReports]);
    const permanentlyDeleteAllReports = useCallback(() => {
        const deletedIds = new Set(deletedReports.map((d) => d.infraId));
        setDeletedReports([]);
        if (deletedIds.size > 0) {
            setMyReports((prev) => prev.filter((r) => !deletedIds.has(r.infraId)));
        }
    }, [deletedReports]);
    const resetDemoData = useCallback(() => {
        setItems([]);
        setMyReports([]);
        setVerifiedProofIds([]);
        setDeletedReports([]);
        setSelectedInfraId(null);
        setSearchQuery('');
        setSelectedDistrictFilter('Semua');
        try {
            window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify([]));
            window.localStorage.removeItem(MY_REPORTS_STORAGE_KEY);
            window.localStorage.removeItem(VERIFIED_PROOFS_STORAGE_KEY);
            window.localStorage.removeItem(DELETED_REPORTS_STORAGE_KEY);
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
    const navigateToApp = useCallback((tab = 'overview', infraId) => {
        if (infraId) {
            setSelectedInfraId(infraId);
        }
        clearLoginHashIfPresent();
        if (accessMode === 'guest') {
            setActiveTab(tab === 'report-form' || tab === 'my-reports' ? tab : 'proof');
        }
        else if (accessMode === 'user') {
            const resolvedTab = tab === 'overview' || tab === 'map' || tab === 'documentation' || tab === 'analytics' || tab === 'reports' || tab === 'settings'
                ? 'report-form'
                : tab;
            setActiveTab(resolvedTab);
        }
        else {
            setActiveTab(tab === 'report-form' || tab === 'my-reports' ? 'reports' : tab);
        }
        setActiveView('app');
    }, [accessMode]);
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
    const loginUser = useCallback((user) => {
        const sessionUser = {
            name: user.name?.trim() || user.identifier?.trim() || 'Pengguna CivicTrace',
            identifier: user.identifier?.trim() || '',
            provider: user.provider || 'credentials',
            ...(user.avatarUrl ? { avatarUrl: user.avatarUrl } : {}),
            signedInAt: new Date().toISOString(),
        };
        setAuthUser(sessionUser);
        setAccessModeState((prev) => (prev === 'admin' ? 'admin' : 'user'));
        try {
            window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sessionUser));
        }
        catch {
            // Ignore storage errors
        }
        clearLoginHashIfPresent();
        setActiveTab(accessMode === 'admin' ? 'reports' : 'report-form');
        setActiveView('app');
    }, [accessMode]);
    const authenticateCredentials = useCallback(({ identifier, password }) => {
        const cleanIdentifier = identifier.trim();
        const normalized = cleanIdentifier.toLowerCase();
        const users = loadRegisteredUsers();
        const matched = users.find((entry) => entry.identifier?.toLowerCase() === normalized);
        if (matched && matched.password !== password) {
            return {
                ok: false,
                error: 'Password tidak sesuai dengan akun yang terdaftar.',
            };
        }
        loginUser({
            name: matched?.name || formatDisplayNameFromIdentifier(cleanIdentifier),
            identifier: matched?.identifier || cleanIdentifier,
            provider: 'credentials',
        });
        return { ok: true };
    }, [loginUser]);
    const registerUser = useCallback(({ name, identifier, password }) => {
        const cleanName = name.trim();
        const cleanIdentifier = identifier.trim();
        const normalized = cleanIdentifier.toLowerCase();
        const users = loadRegisteredUsers();
        if (users.some((entry) => entry.identifier?.toLowerCase() === normalized)) {
            return {
                ok: false,
                error: 'Email atau username sudah terdaftar. Silakan masuk dengan akun tersebut.',
            };
        }
        const newAccount = {
            name: cleanName,
            identifier: cleanIdentifier,
            password,
            createdAt: new Date().toISOString(),
        };
        try {
            window.localStorage.setItem(AUTH_USERS_STORAGE_KEY, JSON.stringify([...users, newAccount]));
        }
        catch {
            // Ignore storage errors
        }
        loginUser({
            name: cleanName,
            identifier: cleanIdentifier,
            provider: 'credentials',
        });
        return { ok: true };
    }, [loginUser]);
    const logoutUser = useCallback(() => {
        setAuthUser(null);
        setAccessModeState('guest');
        setActiveTab('proof');
        try {
            window.localStorage.removeItem(AUTH_STORAGE_KEY);
        }
        catch {
            // Ignore storage errors
        }
        if (typeof window !== 'undefined' && window.location.hash !== '#/login') {
            window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#/login`);
        }
        setActiveView('login');
    }, []);
    const metrics = useMemo(() => {
        const totalInfrastructures = items.length;
        const allIncidents = items.flatMap((item) => item.incidents);
        const totalIncidents = allIncidents.length;
        const recurringCount = items.filter(isActiveRecurringLocation).length;
        const resolvedCount = allIncidents.filter((inc) => inc.resolutionStatus === 'Selesai').length;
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
        const monthlyTrend = Array.from(monthMap.entries())
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([month, counts]) => ({
            month,
            label: formatMonthLabel(month),
            ...counts,
        }));
        const categoryDistribution = ALL_CATEGORIES.map((category) => {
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
            recurringCount,
            resolvedCount,
            conditionBreakdown,
            monthlyTrend,
            categoryDistribution,
            districtHotspots,
        };
    }, [items]);
    const value = useMemo(() => ({
        items,
        myReports,
        verifiedProofIds,
        deletedReports,
        authUser,
        accessMode,
        appMode,
        activeView,
        activeTab,
        selectedInfraId,
        selectedInfra,
        searchQuery,
        selectedDistrictFilter,
        setAccessMode,
        setAppMode,
        setActiveTab,
        setSelectedInfraId,
        setSearchQuery,
        setSelectedDistrictFilter,
        addIncidentReport,
        updateIncidentStatus,
        updateAfterPhoto,
        updateInfrastructureManagement,
        deleteInfrastructureReport,
        restoreDeletedReport,
        permanentlyDeleteReport,
        permanentlyDeleteAllReports,
        resetDemoData,
        openInfraDetail,
        navigateToApp,
        navigateToLanding,
        navigateToLogin,
        loginUser,
        authenticateCredentials,
        registerUser,
        logoutUser,
        ...metrics,
    }), [
        items,
        myReports,
        verifiedProofIds,
        deletedReports,
        authUser,
        accessMode,
        appMode,
        activeView,
        activeTab,
        selectedInfraId,
        selectedInfra,
        searchQuery,
        selectedDistrictFilter,
        setAccessMode,
        setAppMode,
        addIncidentReport,
        updateIncidentStatus,
        updateAfterPhoto,
        updateInfrastructureManagement,
        deleteInfrastructureReport,
        restoreDeletedReport,
        permanentlyDeleteReport,
        permanentlyDeleteAllReports,
        resetDemoData,
        openInfraDetail,
        navigateToApp,
        navigateToLanding,
        navigateToLogin,
        loginUser,
        authenticateCredentials,
        registerUser,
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
