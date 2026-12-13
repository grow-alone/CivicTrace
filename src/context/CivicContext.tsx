import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import type {
  AppMode,
  AppView,
  CategoryDistributionItem,
  ConditionBreakdownItem,
  ConditionStatus,
  DashboardTab,
  DistrictHotspotItem,
  IncidentEvent,
  InfraCategory,
  InfrastructureItem,
  MonthlyTrendItem,
  NewIncidentReportInput,
  ResolutionStatus,
} from '../types/civic';
import {
  DEMO_STORAGE_KEY,
  SEED_INFRASTRUCTURES,
  getDamageIncidentCount,
  isActiveRecurringLocation,
} from '../data/seedData';

const ALL_CATEGORIES: InfraCategory[] = [
  'Jalan',
  'Jembatan',
  'Drainase',
  'Lampu Jalan',
  'Trotoar',
];

const ALL_CONDITIONS: ConditionStatus[] = ['Baik', 'Rusak Ringan', 'Rusak Berat'];

const MONTH_LABELS_ID: Record<string, string> = {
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

function formatMonthLabel(ym: string): string {
  const [year, month] = ym.split('-');
  const shortMonth = MONTH_LABELS_ID[month] ?? month;
  return `${shortMonth} ${year}`;
}

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Formats a deterministic citizen-friendly tracking code (e.g. CT-2026-482)
 * from an incident ID.
 */
export function formatTrackingCode(incidentId: string): string {
  let hash = 0;
  for (let i = 0; i < incidentId.length; i += 1) {
    hash = (hash * 31 + incidentId.charCodeAt(i)) % 900;
  }
  const numeric = String(100 + Math.abs(hash)).padStart(3, '0');
  const year = new Date().getFullYear();
  return `CT-${year}-${numeric}`;
}

function loadStoredItems(): InfrastructureItem[] {
  if (typeof window === 'undefined') return SEED_INFRASTRUCTURES;
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return SEED_INFRASTRUCTURES;
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as InfrastructureItem[];
    }
    return SEED_INFRASTRUCTURES;
  } catch {
    return SEED_INFRASTRUCTURES;
  }
}

export interface CivicContextValue {
  items: InfrastructureItem[];
  appMode: AppMode;
  activeView: AppView;
  activeTab: DashboardTab;
  selectedInfraId: string;
  selectedInfra: InfrastructureItem | undefined;
  searchQuery: string;
  selectedDistrictFilter: string;
  setAppMode: (mode: AppMode) => void;
  setActiveTab: (tab: DashboardTab) => void;
  setSelectedInfraId: (id: string) => void;
  setSearchQuery: (query: string) => void;
  setSelectedDistrictFilter: (district: string) => void;
  addIncidentReport: (input: NewIncidentReportInput) => { infraId: string; incidentId: string };
  updateIncidentStatus: (infraId: string, incidentId: string, newStatus: ResolutionStatus) => void;
  updateAfterPhoto: (infraId: string, photoUrl: string) => void;
  updateInfrastructureManagement: (
    infraId: string,
    updates: {
      resolutionStatus?: ResolutionStatus;
      condition?: ConditionStatus;
      beforePhotoUrl?: string;
      beforeCaption?: string;
      afterPhotoUrl?: string;
      afterCaption?: string;
      managementNote?: string;
    }
  ) => void;
  resetDemoData: () => void;
  openInfraDetail: (id: string) => void;
  navigateToApp: (tab?: DashboardTab, infraId?: string) => void;
  navigateToLanding: () => void;
  // Computed metrics
  totalInfrastructures: number;
  totalIncidents: number;
  recurringCount: number;
  resolvedCount: number;
  conditionBreakdown: ConditionBreakdownItem[];
  monthlyTrend: MonthlyTrendItem[];
  categoryDistribution: CategoryDistributionItem[];
  districtHotspots: DistrictHotspotItem[];
}

const CivicContext = createContext<CivicContextValue | null>(null);

export const CivicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<InfrastructureItem[]>(() => loadStoredItems());
  const [appMode, setAppModeState] = useState<AppMode>('public');
  const [activeView, setActiveView] = useState<AppView>('landing');
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');

  const setAppMode = useCallback((mode: AppMode) => {
    setAppModeState(mode);
    if (mode === 'public') {
      setActiveTab((prev) => (prev === 'reports' || prev === 'settings' ? 'overview' : prev));
    }
  }, []);
  const [selectedInfraId, setSelectedInfraId] = useState<string>(
    () => loadStoredItems()[0]?.id ?? SEED_INFRASTRUCTURES[0].id
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDistrictFilter, setSelectedDistrictFilter] = useState<string>('Semua');

  useEffect(() => {
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors in restricted browsers
    }
  }, [items]);

  const selectedInfra = useMemo(
    () => items.find((item) => item.id === selectedInfraId) ?? items[0],
    [items, selectedInfraId]
  );

  const addIncidentReport = useCallback(
    (input: NewIncidentReportInput): { infraId: string; incidentId: string } => {
      const incidentDate = input.date || getTodayIso();
      const incidentId = `inc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const initialStatus: ResolutionStatus =
        input.type === 'Perbaikan' ? 'Dalam Penanganan' : 'Dilaporkan';

      const cleanPhotoUrl = input.photoUrl?.trim() ?? '';

      const newIncident: IncidentEvent = {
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

      const isExisting =
        Boolean(input.existingInfraId) && input.existingInfraId !== 'new';

      if (isExisting && input.existingInfraId) {
        const targetId = input.existingInfraId;
        setItems((prev) =>
          prev.map((item) => {
            if (item.id !== targetId) return item;
            const updatedIncidents = [...item.incidents, newIncident].sort((a, b) =>
              a.date.localeCompare(b.date)
            );
            const latest = updatedIncidents[updatedIncidents.length - 1];
            return {
              ...item,
              condition: latest.condition,
              resolutionStatus: latest.resolutionStatus,
              lastUpdated: latest.date,
              incidents: updatedIncidents,
            };
          })
        );
        setSelectedInfraId(targetId);
        return { infraId: targetId, incidentId };
      }

      const newInfraId = `infra-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

      const newInfra: InfrastructureItem = {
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
      return { infraId: newInfraId, incidentId };
    },
    []
  );

  const updateIncidentStatus = useCallback(
    (infraId: string, incidentId: string, newStatus: ResolutionStatus) => {
      const today = getTodayIso();
      setItems((prev) =>
        prev.map((item) => {
          if (item.id !== infraId) return item;
          const updatedIncidents = item.incidents.map((inc) => {
            if (inc.id !== incidentId) return inc;
            return {
              ...inc,
              resolutionStatus: newStatus,
            };
          });

          const latest = updatedIncidents[updatedIncidents.length - 1];
          const isUpdatingLatest = Boolean(latest && latest.id === incidentId);
          const allResolved = updatedIncidents.every((inc) => inc.resolutionStatus === 'Selesai');

          let nextCondition: ConditionStatus = item.condition;
          if (isUpdatingLatest && latest) {
            if (newStatus === 'Selesai') {
              nextCondition = 'Baik';
            } else {
              nextCondition = latest.condition === 'Baik' ? 'Rusak Ringan' : latest.condition;
            }
          } else if (allResolved && newStatus === 'Selesai') {
            nextCondition = 'Baik';
          }

          return {
            ...item,
            incidents: updatedIncidents,
            resolutionStatus: latest ? latest.resolutionStatus : newStatus,
            condition: nextCondition,
            lastUpdated: today,
          };
        })
      );
    },
    []
  );

  const updateAfterPhoto = useCallback((infraId: string, photoUrl: string) => {
    const today = getTodayIso();
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== infraId) return item;
        return {
          ...item,
          afterPhotoUrl: photoUrl,
          afterCaption: photoUrl ? 'Dokumentasi bukti penanganan terbaru oleh petugas' : '',
          lastUpdated: today,
        };
      })
    );
  }, []);

  const updateInfrastructureManagement = useCallback(
    (
      infraId: string,
      updates: {
        resolutionStatus?: ResolutionStatus;
        condition?: ConditionStatus;
        beforePhotoUrl?: string;
        beforeCaption?: string;
        afterPhotoUrl?: string;
        afterCaption?: string;
        managementNote?: string;
      }
    ) => {
      const today = getTodayIso();
      setItems((prev) =>
        prev.map((item) => {
          if (item.id !== infraId) return item;

          const nextStatus = updates.resolutionStatus ?? item.resolutionStatus;
          const nextCondition = updates.condition ?? item.condition;
          const nextBeforePhoto =
            updates.beforePhotoUrl !== undefined ? updates.beforePhotoUrl : item.beforePhotoUrl;
          const nextBeforeCaption =
            updates.beforeCaption !== undefined ? updates.beforeCaption : item.beforeCaption;
          const nextAfterPhoto =
            updates.afterPhotoUrl !== undefined ? updates.afterPhotoUrl : item.afterPhotoUrl;
          const nextAfterCaption =
            updates.afterCaption !== undefined ? updates.afterCaption : item.afterCaption;

          const nextThumbnail =
            nextStatus === 'Selesai' && nextAfterPhoto.trim()
              ? nextAfterPhoto
              : nextBeforePhoto.trim()
                ? nextBeforePhoto
                : item.thumbnailUrl;

          let nextIncidents = item.incidents.map((inc, idx) => {
            // When marking the location Selesai, close all previously open incidents cleanly
            if (nextStatus === 'Selesai' && inc.resolutionStatus !== 'Selesai') {
              return {
                ...inc,
                resolutionStatus: 'Selesai' as ResolutionStatus,
              };
            }
            if (idx !== item.incidents.length - 1) return inc;
            return {
              ...inc,
              resolutionStatus: nextStatus,
            };
          });

          const trimmedNote = updates.managementNote?.trim();
          if (trimmedNote) {
            const noteIncident: IncidentEvent = {
              id: `inc-mgmt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              date: today,
              title:
                nextStatus === 'Selesai'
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
        })
      );
    },
    []
  );

  const resetDemoData = useCallback(() => {
    setItems(SEED_INFRASTRUCTURES);
    setSelectedInfraId(SEED_INFRASTRUCTURES[0].id);
    setSearchQuery('');
    setSelectedDistrictFilter('Semua');
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(SEED_INFRASTRUCTURES));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const openInfraDetail = useCallback((id: string) => {
    setSelectedInfraId(id);
    setActiveView('app');
    setActiveTab('detail');
  }, []);

  const navigateToApp = useCallback((tab: DashboardTab = 'overview', infraId?: string) => {
    if (infraId) {
      setSelectedInfraId(infraId);
    }
    setActiveTab(tab);
    setActiveView('app');
  }, []);

  const navigateToLanding = useCallback(() => {
    setActiveView('landing');
  }, []);

  const metrics = useMemo(() => {
    const totalInfrastructures = items.length;
    const allIncidents = items.flatMap((item) => item.incidents);
    const totalIncidents = allIncidents.length;
    const recurringCount = items.filter(isActiveRecurringLocation).length;
    const resolvedCount = allIncidents.filter((inc) => inc.resolutionStatus === 'Selesai').length;

    const conditionBreakdown: ConditionBreakdownItem[] = ALL_CONDITIONS.map((condition) => {
      const count = items.filter((item) => item.condition === condition).length;
      const percentage =
        totalInfrastructures > 0 ? Math.round((count / totalInfrastructures) * 100) : 0;
      return { condition, count, percentage };
    });

    const monthMap = new Map<
      string,
      { kerusakan: number; perbaikan: number; inspeksi: number; total: number }
    >();
    for (const inc of allIncidents) {
      const ym = inc.date.slice(0, 7);
      const current = monthMap.get(ym) ?? {
        kerusakan: 0,
        perbaikan: 0,
        inspeksi: 0,
        total: 0,
      };
      if (inc.type === 'Kerusakan') current.kerusakan += 1;
      else if (inc.type === 'Perbaikan') current.perbaikan += 1;
      else current.inspeksi += 1;
      current.total += 1;
      monthMap.set(ym, current);
    }

    const monthlyTrend: MonthlyTrendItem[] = Array.from(monthMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, counts]) => ({
        month,
        label: formatMonthLabel(month),
        ...counts,
      }));

    const categoryDistribution: CategoryDistributionItem[] = ALL_CATEGORIES.map((category) => {
      const matching = items.filter((item) => item.category === category);
      return {
        category,
        count: matching.length,
        incidentCount: matching.reduce((sum, item) => sum + item.incidents.length, 0),
      };
    });

    const districtMap = new Map<
      string,
      { totalLocations: number; recurringLocations: number; damageIncidents: number }
    >();
    for (const item of items) {
      const current = districtMap.get(item.district) ?? {
        totalLocations: 0,
        recurringLocations: 0,
        damageIncidents: 0,
      };
      current.totalLocations += 1;
      if (isActiveRecurringLocation(item)) current.recurringLocations += 1;
      current.damageIncidents += getDamageIncidentCount(item);
      districtMap.set(item.district, current);
    }

    const districtHotspots: DistrictHotspotItem[] = Array.from(districtMap.entries())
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

  const value: CivicContextValue = useMemo(
    () => ({
      items,
      appMode,
      activeView,
      activeTab,
      selectedInfraId,
      selectedInfra,
      searchQuery,
      selectedDistrictFilter,
      setAppMode,
      setActiveTab,
      setSelectedInfraId,
      setSearchQuery,
      setSelectedDistrictFilter,
      addIncidentReport,
      updateIncidentStatus,
      updateAfterPhoto,
      updateInfrastructureManagement,
      resetDemoData,
      openInfraDetail,
      navigateToApp,
      navigateToLanding,
      ...metrics,
    }),
    [
      items,
      appMode,
      activeView,
      activeTab,
      selectedInfraId,
      selectedInfra,
      searchQuery,
      selectedDistrictFilter,
      setAppMode,
      addIncidentReport,
      updateIncidentStatus,
      updateAfterPhoto,
      updateInfrastructureManagement,
      resetDemoData,
      openInfraDetail,
      navigateToApp,
      navigateToLanding,
      metrics,
    ]
  );

  return <CivicContext.Provider value={value}>{children}</CivicContext.Provider>;
};

export function useCivic(): CivicContextValue {
  const ctx = useContext(CivicContext);
  if (!ctx) {
    throw new Error('useCivic must be used within a CivicProvider');
  }
  return ctx;
}
