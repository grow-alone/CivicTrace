import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Database,
  Eye,
  FilePlus2,
  FileText,
  LayoutDashboard,
  MapPin,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { CivicLogo } from '../CivicLogo';
import { StatusIndicator } from '../StatusIndicator';
import {
  getDamageIncidentCount,
  isActiveRecurringLocation,
} from '../../data/seedData';
import type { ConditionStatus, DashboardTab } from '../../types/civic';
import { cn } from '../../utils/cn';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

interface NavItemConfig {
  id: DashboardTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PUBLIC_NAV_ITEMS: NavItemConfig[] = [
  { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'map', label: 'Peta Infrastruktur', icon: MapPin },
  { id: 'documentation', label: 'Lapor Kerusakan', icon: FilePlus2 },
  { id: 'analytics', label: 'Riwayat & Pola', icon: BarChart3 },
];

const MANAGEMENT_NAV_ITEMS: NavItemConfig[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'map', label: 'Infrastructure Map', icon: MapPin },
  { id: 'documentation', label: 'Documentation', icon: FilePlus2 },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'reports', label: 'Reports', icon: FileText },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function getConditionDotClass(condition: ConditionStatus): string {
  switch (condition) {
    case 'Baik':
      return 'bg-[#16A34A]';
    case 'Rusak Ringan':
      return 'bg-[#D97706]';
    case 'Rusak Berat':
      return 'bg-[#DC2626]';
  }
}

const SidebarSkyline: React.FC = () => (
  <svg
    viewBox="0 0 256 76"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="w-full h-auto opacity-[0.14] pointer-events-none select-none"
  >
    <path
      d="M0 76V52H14V38H28V52H36V28H54V52H62V44H78V52H86V18H106V52H114V34H132V52H142V22H158V14H166V22H174V52H184V36H202V52H210V26H228V52H238V42H256V76H0Z"
      fill="#93C5FD"
    />
    <rect x="41" y="34" width="3" height="3" fill="#0E2642" />
    <rect x="46" y="34" width="3" height="3" fill="#0E2642" />
    <rect x="41" y="41" width="3" height="3" fill="#0E2642" />
    <rect x="46" y="41" width="3" height="3" fill="#0E2642" />
    <rect x="91" y="25" width="4" height="3" fill="#0E2642" />
    <rect x="97" y="25" width="4" height="3" fill="#0E2642" />
    <rect x="91" y="32" width="4" height="3" fill="#0E2642" />
    <rect x="97" y="32" width="4" height="3" fill="#0E2642" />
    <rect x="91" y="39" width="4" height="3" fill="#0E2642" />
    <rect x="97" y="39" width="4" height="3" fill="#0E2642" />
    <rect x="148" y="28" width="4" height="3" fill="#0E2642" />
    <rect x="155" y="28" width="4" height="3" fill="#0E2642" />
    <rect x="162" y="28" width="4" height="3" fill="#0E2642" />
    <rect x="148" y="35" width="4" height="3" fill="#0E2642" />
    <rect x="155" y="35" width="4" height="3" fill="#0E2642" />
    <rect x="162" y="35" width="4" height="3" fill="#0E2642" />
    <rect x="215" y="33" width="3" height="3" fill="#0E2642" />
    <rect x="220" y="33" width="3" height="3" fill="#0E2642" />
    <rect x="215" y="40" width="3" height="3" fill="#0E2642" />
    <rect x="220" y="40" width="3" height="3" fill="#0E2642" />
  </svg>
);

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const {
    items,
    appMode,
    activeTab,
    searchQuery,
    setAppMode,
    setActiveTab,
    setSearchQuery,
    openInfraDetail,
    navigateToLanding,
  } = useCivic();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const notifContainerRef = useRef<HTMLDivElement>(null);
  const profileContainerRef = useRef<HTMLDivElement>(null);

  const navItems = appMode === 'management' ? MANAGEMENT_NAV_ITEMS : PUBLIC_NAV_ITEMS;

  // Redirect away from officer-only tabs if switched to Public Mode
  useEffect(() => {
    if (appMode === 'public' && (activeTab === 'reports' || activeTab === 'settings')) {
      setActiveTab('overview');
    }
  }, [appMode, activeTab, setActiveTab]);

  // Notify Leaflet maps & Recharts charts to recalculate dimensions after desktop sidebar transition
  useEffect(() => {
    const timer = window.setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 280);
    return () => window.clearTimeout(timer);
  }, [sidebarCollapsed]);

  const activeRecurringItems = useMemo(() => {
    return items
      .filter(isActiveRecurringLocation)
      .sort((a, b) => getDamageIncidentCount(b) - getDamageIncidentCount(a));
  }, [items]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return items
      .filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.address.toLowerCase().includes(q) ||
          item.district.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [items, searchQuery]);

  // Close mobile drawer, search dropdown, notification popover, and profile dropdown on Escape
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        setSearchFocused(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (searchContainerRef.current && !searchContainerRef.current.contains(target)) {
        setSearchFocused(false);
      }
      if (notifContainerRef.current && !notifContainerRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileContainerRef.current && !profileContainerRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    return () => document.removeEventListener('mousedown', handleMouseDown);
  }, []);

  const handleSelectNav = (tab: DashboardTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const handleSelectSearchItem = (id: string) => {
    openInfraDetail(id);
    setSearchFocused(false);
    setSearchQuery('');
  };

  const handleSelectNotifItem = (id: string) => {
    openInfraDetail(id);
    setNotifOpen(false);
  };

  const renderSidebarContent = (isMobileDrawer: boolean) => (
    <div className="flex flex-col h-full bg-[#0E2642] text-white select-none">
      {/* Brand header */}
      <div className="px-5 pt-4 pb-3.5 border-b border-white/10 shrink-0 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={navigateToLanding}
            title="Kembali ke Beranda"
            aria-label="Kembali ke Beranda"
            className="inline-flex items-center rounded-lg py-0.5 pr-2 hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-sky-300"
          >
            <CivicLogo variant="dark" size="md" />
          </button>
          {isMobileDrawer ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Tutup menu navigasi"
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              title="Sembunyikan sidebar"
              aria-label="Sembunyikan sidebar"
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors shrink-0"
            >
              <PanelLeftClose className="w-[18px] h-[18px]" />
            </button>
          )}
        </div>

        {/* Role context sub-label */}
        {appMode === 'management' ? (
          <div className="inline-flex items-center gap-1.5 rounded-md bg-white/[0.08] px-2 py-0.5 text-[11px] font-medium text-slate-200">
            <ShieldCheck className="w-3 h-3 text-sky-300 shrink-0" />
            <span>Panel Pengelola</span>
          </div>
        ) : (
          <p className="text-[11px] font-medium text-sky-200/75 tracking-wide">
            Layanan Publik Kota Banjar
          </p>
        )}
      </div>

      {/* Navigation */}
      <nav aria-label="Navigasi utama" className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectNav(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors',
                isActive ? 'text-white' : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={isMobileDrawer ? 'sidebar-active-pill-mobile' : 'sidebar-active-pill'}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-[#1D5FD6] shadow-sm shadow-blue-950/40"
                />
              )}
              <Icon className={cn('w-[18px] h-[18px] relative z-10 shrink-0', isActive ? 'text-white' : 'text-slate-400')} />
              <span className="relative z-10 truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom skyline & tagline */}
      <div className="mt-auto pt-4 shrink-0 overflow-hidden">
        <div className="px-5 pb-2">
          <p className="text-[11px] font-medium tracking-wide text-sky-200/75">
            One Location, One History.
          </p>
        </div>
        <SidebarSkyline />
      </div>
    </div>
  );

  const showSearchDropdown = searchFocused && searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen flex bg-[#F5F8FC] text-[#0E2642]">
      {/* Desktop collapsible sidebar (256px expanded, 0px collapsed) */}
      <aside
        aria-hidden={sidebarCollapsed}
        className={cn(
          'no-print hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 z-30 overflow-hidden transition-[width,transform] duration-250 ease-out shadow-lg shadow-slate-900/10',
          sidebarCollapsed ? 'lg:w-0 -translate-x-full pointer-events-none' : 'lg:w-64 translate-x-0'
        )}
      >
        <div className="w-64 h-full shrink-0">{renderSidebarContent(false)}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="no-print fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#0E2642]/50 backdrop-blur-[2px]"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative w-64 max-w-[82vw] h-full z-10 shadow-2xl"
              aria-label="Menu navigasi seluler"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Right column: top header + main canvas */}
      <div
        className={cn(
          'flex-1 flex flex-col min-w-0 transition-[padding] duration-250 ease-out',
          sidebarCollapsed ? 'lg:pl-0' : 'lg:pl-64'
        )}
      >
        {/* Top header bar */}
        <header className="no-print sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          {/* Left: Mobile menu button / Desktop reopen sidebar button + Live search */}
          <div className="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0 max-w-md">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 hover:text-[#0E2642] hover:bg-slate-100 transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            {sidebarCollapsed && (
              <button
                type="button"
                onClick={() => setSidebarCollapsed(false)}
                title="Tampilkan sidebar"
                aria-label="Tampilkan sidebar"
                className="hidden lg:inline-flex items-center justify-center p-2 -ml-1 rounded-lg border border-slate-200/80 bg-white text-slate-600 hover:text-[#0E2642] hover:bg-slate-50 transition-colors shrink-0"
              >
                <PanelLeftOpen className="w-[18px] h-[18px]" />
              </button>
            )}

            <div ref={searchContainerRef} className="relative flex-1 min-w-0">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                onFocus={() => setSearchFocused(true)}
                placeholder="Cari lokasi..."
                aria-label="Cari infrastruktur atau lokasi"
                className="w-full h-9 pl-9 pr-8 rounded-lg bg-[#F5F8FC] border border-slate-200/90 text-sm text-[#0E2642] placeholder:text-slate-400 focus:bg-white focus:border-[#1D5FD6] focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Hapus pencarian"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Search results dropdown */}
              <AnimatePresence>
                {showSearchDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 right-0 mt-1.5 bg-white rounded-xl border border-slate-200/90 shadow-lg shadow-slate-900/10 overflow-hidden z-40"
                  >
                    {searchResults.length > 0 ? (
                      <ul role="listbox" className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                        {searchResults.map((item) => (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={() => handleSelectSearchItem(item.id)}
                              className="w-full px-3.5 py-2.5 text-left hover:bg-[#F5F8FC] transition-colors flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span
                                    className={cn(
                                      'w-2 h-2 rounded-full shrink-0',
                                      getConditionDotClass(item.condition)
                                    )}
                                  />
                                  <p className="text-sm font-semibold text-[#0E2642] truncate">
                                    {item.name}
                                  </p>
                                </div>
                                <p className="text-xs text-slate-500 truncate mt-0.5 pl-4">
                                  {item.category} · {item.district}
                                </p>
                              </div>
                              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="px-4 py-5 text-center text-xs text-slate-500">
                        Tidak ditemukan lokasi untuk "{searchQuery.trim()}".
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right controls: Ultra-clean Notification Bell + Profile Dropdown */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {/* Notification bell popover (active recurring issues only) */}
            <div ref={notifContainerRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
                aria-label={`Notifikasi lokasi bermasalah berulang aktif (${activeRecurringItems.length})`}
                aria-expanded={notifOpen}
                className={cn(
                  'relative p-2 rounded-lg border transition-colors',
                  notifOpen
                    ? 'bg-[#F5F8FC] border-slate-300 text-[#0E2642]'
                    : 'bg-white border-slate-200/80 text-slate-600 hover:text-[#0E2642] hover:bg-slate-50'
                )}
              >
                <Bell className="w-[18px] h-[18px]" />
                {activeRecurringItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums ring-2 ring-white">
                    {activeRecurringItems.length}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-96 max-w-[calc(100vw-2rem)] bg-white rounded-xl border border-slate-200/90 shadow-xl shadow-slate-900/12 overflow-hidden z-40"
                  >
                    <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-[#F5F8FC]/60">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-slate-500" />
                        <span className="text-xs font-semibold text-[#0E2642]">
                          Masalah Berulang Aktif
                        </span>
                      </div>
                      <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0 whitespace-nowrap">
                        {activeRecurringItems.length} titik
                      </span>
                    </div>

                    {activeRecurringItems.length > 0 ? (
                      <ul className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                        {activeRecurringItems.map((item) => {
                          const damageCount = getDamageIncidentCount(item);
                          return (
                            <li key={item.id}>
                              <button
                                type="button"
                                onClick={() => handleSelectNotifItem(item.id)}
                                className="w-full px-4 py-3 text-left hover:bg-[#F5F8FC] transition-colors flex items-start justify-between gap-3"
                              >
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-semibold text-[#0E2642] truncate">
                                    {item.name}
                                  </p>
                                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1 flex-wrap">
                                    <span className="truncate max-w-[140px]">{item.district}</span>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-semibold text-red-600 tabular-nums whitespace-nowrap shrink-0">
                                      {damageCount} kerusakan
                                    </span>
                                  </div>
                                </div>
                                <StatusIndicator
                                  status={item.condition}
                                  className="shrink-0 whitespace-nowrap"
                                />
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <div className="px-4 py-6 text-center space-y-1.5">
                        <CheckCircle2 className="w-6 h-6 text-[#16A34A] mx-auto" />
                        <p className="text-xs font-medium text-[#0E2642]">
                          Tidak ada masalah berulang aktif.
                        </p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* User profile dropdown (CT initials + Mode Publik / Mode Pengelola + chevron) */}
            <div ref={profileContainerRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                aria-expanded={profileOpen}
                aria-label="Menu mode tampilan dan informasi data"
                className={cn(
                  'inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full border transition-colors',
                  profileOpen
                    ? 'bg-[#F5F8FC] border-slate-300'
                    : 'bg-white border-slate-200/80 hover:bg-slate-50'
                )}
              >
                <span
                  className={cn(
                    'w-7 h-7 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0',
                    appMode === 'management'
                      ? 'bg-[#0E2642] text-white'
                      : 'bg-slate-100 text-[#0E2642]'
                  )}
                >
                  CT
                </span>
                <span className="hidden sm:inline text-xs font-semibold text-[#0E2642]">
                  {appMode === 'management' ? 'Mode Pengelola' : 'Mode Publik'}
                </span>
                <ChevronDown
                  className={cn(
                    'w-3.5 h-3.5 text-slate-400 transition-transform duration-150',
                    profileOpen && 'rotate-180'
                  )}
                />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] bg-white rounded-xl border border-slate-200/90 shadow-xl shadow-slate-900/12 overflow-hidden z-40"
                  >
                    <div className="px-4 py-3 border-b border-slate-100 bg-[#F5F8FC]/60">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#0E2642]">Mode Tampilan</span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-200/70 text-slate-700">
                          <Database className="w-3 h-3 text-slate-500" />
                          Data Demo
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Data simulasi tersimpan lokal di peramban.
                      </p>
                    </div>

                    <div className="p-2 space-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          setAppMode('public');
                          setProfileOpen(false);
                        }}
                        aria-pressed={appMode === 'public'}
                        className={cn(
                          'w-full px-3 py-2 rounded-lg text-left flex items-center justify-between gap-2 transition-colors',
                          appMode === 'public'
                            ? 'bg-slate-100 text-[#0E2642]'
                            : 'text-slate-600 hover:bg-[#F5F8FC]'
                        )}
                      >
                        <span className="inline-flex items-center gap-2 text-xs font-semibold">
                          <Eye className="w-4 h-4 shrink-0" />
                          Mode Publik (Warga)
                        </span>
                        {appMode === 'public' && (
                          <span className="text-[10px] font-semibold text-[#1D5FD6]">
                            Aktif
                          </span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setAppMode('management');
                          setProfileOpen(false);
                        }}
                        aria-pressed={appMode === 'management'}
                        className={cn(
                          'w-full px-3 py-2 rounded-lg text-left flex items-center justify-between gap-2 transition-colors',
                          appMode === 'management'
                            ? 'bg-[#0E2642] text-white'
                            : 'text-slate-600 hover:bg-[#F5F8FC]'
                        )}
                      >
                        <span className="inline-flex items-center gap-2 text-xs font-semibold">
                          <ShieldCheck className="w-4 h-4 shrink-0" />
                          Mode Pengelola (Petugas)
                        </span>
                        {appMode === 'management' && (
                          <span className="text-[10px] font-semibold text-sky-200">
                            Aktif
                          </span>
                        )}
                      </button>
                    </div>

                    {appMode === 'management' && (
                      <div className="px-2 py-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('settings');
                            setProfileOpen(false);
                          }}
                          className="w-full px-3 py-2 rounded-lg text-left flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-[#0E2642] hover:bg-[#F5F8FC] transition-colors"
                        >
                          <Settings className="w-3.5 h-3.5" />
                          <span>Pengaturan & Cadangan Data</span>
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Main workspace canvas (extra bottom padding on mobile for bottom nav bar) */}
        <main className="flex-1 p-4 pb-24 md:p-6 md:pb-24 lg:p-8 lg:pb-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>

        {/* Dedicated Mobile & Tablet Bottom Navigation Bar (thumb-friendly, distinct from desktop sidebar) */}
        <nav
          aria-label="Navigasi cepat mobile"
          className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-slate-200/80 shadow-[0_-4px_20px_rgba(14,38,66,0.06)]"
        >
          <div className="grid grid-cols-4 h-16 max-w-lg mx-auto px-1">
            {navItems.slice(0, 4).map((item) => {
              const Icon = item.icon;
              const isActive =
                activeTab === item.id || (activeTab === 'detail' && item.id === 'map');
              const shortLabel =
                item.id === 'overview'
                  ? appMode === 'public'
                    ? 'Ringkasan'
                    : 'Overview'
                  : item.id === 'map'
                    ? 'Peta'
                    : item.id === 'documentation'
                      ? 'Lapor'
                      : appMode === 'public'
                        ? 'Riwayat'
                        : 'Analytics';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
                    isActive ? 'text-[#1D5FD6]' : 'text-slate-500 hover:text-[#0E2642]'
                  )}
                >
                  <Icon className={cn('w-5 h-5', isActive ? 'stroke-[2.2]' : 'stroke-[1.75]')} />
                  <span className="leading-none">{shortLabel}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
};
