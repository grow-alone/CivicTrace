import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ClipboardList,
  Eye,
  FileText,
  Image as ImageIcon,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  Megaphone,
  Menu,
  Settings,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { CivicLogo } from '../CivicLogo';
import { BanjarArchSilhouette } from '../BanjarArchSilhouette';
import { StatusIndicator } from '../StatusIndicator';
import { getDamageIncidentCount, isActiveRecurringLocation } from '../../data/seedData';
import { cn } from '../../utils/cn';

const PUBLIC_NAV_ITEMS = [
  { id: 'report-form', label: 'Lapor Kerusakan', icon: Megaphone },
  { id: 'my-reports', label: 'Status Laporan Saya', icon: FileText },
  { id: 'proof', label: 'Bukti Penanganan', icon: ImageIcon },
];

const MANAGEMENT_NAV_ITEMS = [
  { id: 'reports', label: 'Kelola Laporan', icon: ClipboardList },
  { id: 'map', label: 'Peta Infrastruktur', icon: MapPin },
  { id: 'proof', label: 'Bukti Penanganan', icon: ImageIcon },
  { id: 'overview', label: 'Ringkasan & Statistik', icon: BarChart3 },
];

export const DashboardLayout = ({ children }) => {
  const {
    items,
    authUser,
    accessMode,
    appMode,
    activeTab,
    setAccessMode,
    setActiveTab,
    openInfraDetail,
    navigateToLanding,
    navigateToLogin,
    logoutUser,
  } = useCivic();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifContainerRef = useRef(null);
  const profileContainerRef = useRef(null);

  const navItems = appMode === 'management' ? MANAGEMENT_NAV_ITEMS : PUBLIC_NAV_ITEMS;

  useEffect(() => {
    if (
      appMode === 'public' &&
      (activeTab === 'overview' ||
        activeTab === 'map' ||
        activeTab === 'analytics' ||
        activeTab === 'reports' ||
        activeTab === 'settings' ||
        activeTab === 'documentation')
    ) {
      setActiveTab('report-form');
    }
  }, [appMode, activeTab, setActiveTab]);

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

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleMouseDown = (event) => {
      const target = event.target;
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

  const handleSelectNav = (tab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const handleSelectNotifItem = (id) => {
    openInfraDetail(id);
    setNotifOpen(false);
  };

  const renderSidebarContent = (isMobileDrawer) => (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#0D213A] text-slate-300">
      {/* Brand Header with Exact CivicTrace Logo + Banjar Patroman subtitle */}
      <div className="relative z-10 flex shrink-0 items-center justify-between gap-2 px-5 pb-4 pt-5">
        <button
          type="button"
          onClick={navigateToLanding}
          title="Kembali ke beranda"
          aria-label="Kembali ke beranda"
          className="inline-flex items-center gap-2.5 rounded-lg py-0.5 text-left transition-opacity hover:opacity-90"
        >
          <CivicLogo variant="dark" size="md" showWordmark={false} />
          <span className="flex flex-col">
            <span className="text-[19px] font-bold leading-none tracking-[-0.025em] text-white">
              CivicTrace
            </span>
            <span className="mt-1 text-[11px] font-medium leading-none text-slate-400">
              {accessMode === 'admin' ? 'Admin · Banjar Patroman' : 'Banjar Patroman'}
            </span>
          </span>
        </button>

        {isMobileDrawer ? (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Tutup menu navigasi"
            className="flex h-7 w-7 items-center justify-center rounded-md border border-white/15 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setSidebarCollapsed(true)}
            title="Sembunyikan sidebar"
            aria-label="Sembunyikan sidebar"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/15 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Main Navigation */}
      <nav aria-label="Navigasi utama" className="ct-scroll relative z-10 mt-4 flex-1 space-y-1.5 overflow-y-auto px-3.5">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-400/75">
          {accessMode === 'admin' ? 'PANEL ADMIN' : 'MENU'}
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            activeTab === item.id ||
            (activeTab === 'detail' && (accessMode === 'admin' ? item.id === 'reports' : item.id === 'my-reports'));
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectNav(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'group relative flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] transition-colors',
                isActive
                  ? 'bg-[#1A3555] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                  : 'font-medium text-slate-300/85 hover:bg-white/[0.05] hover:text-white',
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={isMobileDrawer ? 'sidebar-active-bar-mobile' : 'sidebar-active-bar'}
                  transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                  className="absolute inset-y-2 left-0.5 w-[3px] rounded-full bg-[#3B82F6]"
                />
              )}
              <Icon
                className={cn(
                  'h-[18px] w-[18px] shrink-0 transition-colors',
                  isActive ? 'text-white' : 'text-slate-300/80 group-hover:text-white',
                )}
                strokeWidth={1.85}
              />
              <span className="relative z-10 truncate">{item.label}</span>
              {accessMode === 'guest' && item.id !== 'proof' && (
                <Lock className="ml-auto h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Pure White Vector Architectural Illustration of Gerbang Kota Banjar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 overflow-hidden"
      >
        <BanjarArchSilhouette className="block h-auto w-full select-none" />
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F5F7FA] text-[#0B1B31]">
      {/* Desktop Fixed Sidebar */}
      <aside
        aria-hidden={sidebarCollapsed}
        className={cn(
          'no-print z-30 hidden overflow-hidden shadow-xl shadow-slate-900/10 transition-[width,transform] duration-200 ease-out lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:flex-col',
          sidebarCollapsed
            ? 'pointer-events-none -translate-x-full lg:w-0'
            : 'translate-x-0 lg:w-[256px]',
        )}
      >
        <div className="h-full w-[256px] shrink-0">{renderSidebarContent(false)}</div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="no-print fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#06101f]/55"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative z-10 h-full w-[264px] max-w-[82vw] shadow-2xl"
              aria-label="Menu navigasi seluler"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Right Main Column */}
      <div
        className={cn(
          'flex min-w-0 flex-1 flex-col transition-[padding] duration-200 ease-out',
          sidebarCollapsed ? 'lg:pl-0' : 'lg:pl-[256px]',
        )}
      >
        {/* Clean White Topbar — unified across Citizen & Admin modes (no backdrop-blur for Firefox/Zen) */}
        <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200/70 bg-white px-4 sm:px-6 lg:px-7">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            {/* Mobile Drawer Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F1F5F9] text-[#0B1B31] transition-colors hover:bg-slate-200/80 lg:hidden"
            >
              <Menu className="h-[18px] w-[18px]" />
            </button>

            {/* Desktop Sidebar Toggle Button */}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              title={sidebarCollapsed ? 'Tampilkan sidebar' : 'Sembunyikan sidebar'}
              aria-label={sidebarCollapsed ? 'Tampilkan sidebar' : 'Sembunyikan sidebar'}
              className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F1F5F9] text-[#0B1B31] transition-colors hover:bg-slate-200/80 lg:inline-flex"
            >
              <Menu className="h-[18px] w-[18px]" />
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {accessMode === 'admin' && (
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
                    'relative flex h-9 w-9 items-center justify-center rounded-full transition-colors',
                    notifOpen
                      ? 'bg-slate-100 text-[#0B1B31]'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-[#0B1B31]',
                  )}
                >
                  <Bell className="h-[18px] w-[18px]" />
                  {activeRecurringItems.length > 0 && (
                    <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white ring-2 ring-white tabular-nums">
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
                      className="ct-card absolute right-0 z-40 mt-2 w-96 max-w-[calc(100vw-2rem)] overflow-hidden shadow-xl"
                    >
                      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/60 px-4 py-3">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-amber-500" />
                          <span className="text-xs font-semibold text-[#0d1b2e]">
                            Masalah berulang aktif
                          </span>
                        </div>
                        <span className="shrink-0 whitespace-nowrap text-xs font-medium text-slate-500 tabular-nums">
                          {activeRecurringItems.length} titik
                        </span>
                      </div>

                      {activeRecurringItems.length > 0 ? (
                        <ul className="ct-scroll max-h-72 divide-y divide-slate-100 overflow-y-auto">
                          {activeRecurringItems.map((item) => {
                            const damageCount = getDamageIncidentCount(item);
                            return (
                              <li key={item.id}>
                                <button
                                  type="button"
                                  onClick={() => handleSelectNotifItem(item.id)}
                                  className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50"
                                >
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold text-[#0d1b2e]">
                                      {item.name}
                                    </p>
                                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                                      <span className="max-w-[140px] truncate">{item.district}</span>
                                      <span aria-hidden="true">·</span>
                                      <span className="shrink-0 whitespace-nowrap font-semibold text-red-600 tabular-nums">
                                        {damageCount} kerusakan
                                      </span>
                                    </div>
                                  </div>
                                  <StatusIndicator status={item.condition} className="shrink-0" />
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      ) : (
                        <div className="space-y-1.5 px-4 py-6 text-center">
                          <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-600" />
                          <p className="text-xs font-medium text-[#0d1b2e]">
                            Tidak ada masalah berulang aktif.
                          </p>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Clean Borderless Right Profile Trigger */}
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
                  'inline-flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition-colors',
                  profileOpen ? 'bg-slate-100' : 'hover:bg-slate-100/80',
                )}
              >
                <span
                  className={cn(
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                    accessMode === 'admin'
                      ? 'bg-[#0D213A] text-white'
                      : accessMode === 'user'
                        ? 'bg-[#0E2F5A] text-white'
                        : 'bg-slate-200 text-slate-700',
                  )}
                >
                  {accessMode === 'admin' ? 'AD' : accessMode === 'user' ? 'WG' : 'TM'}
                </span>
                <span className="hidden text-[13px] font-semibold text-[#0B1B31] sm:inline">
                  {accessMode === 'admin'
                    ? 'Admin Pengelola'
                    : accessMode === 'user'
                      ? authUser?.name || 'Warga Kota Banjar'
                      : 'Belum Login'}
                </span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 text-slate-500 transition-transform duration-150',
                    profileOpen && 'rotate-180',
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
                    className="ct-card absolute right-0 z-40 mt-2 w-72 max-w-[calc(100vw-2rem)] overflow-hidden shadow-xl"
                  >
                    <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-3">
                      <span className="text-xs font-bold text-[#0d1b2e]">Pilih Mode Akses</span>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Beralih antara tampilan tamu, warga terdaftar, atau admin pengelola.
                      </p>
                    </div>

                    <div className="space-y-1 p-2">
                      <button
                        type="button"
                        onClick={() => {
                          setAccessMode('guest');
                          setProfileOpen(false);
                        }}
                        aria-pressed={accessMode === 'guest'}
                        className={cn(
                          'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition-colors',
                          accessMode === 'guest'
                            ? 'bg-slate-100 text-[#0d1b2e]'
                            : 'text-slate-600 hover:bg-slate-50',
                        )}
                      >
                        <span className="inline-flex items-center gap-2 text-xs font-semibold">
                          <Eye className="h-4 w-4 shrink-0" />
                          <span>
                            Belum Login (Tamu)
                            <span className="block text-[10px] font-normal text-slate-500">
                              Hanya melihat Bukti Penanganan
                            </span>
                          </span>
                        </span>
                        {accessMode === 'guest' && (
                          <span className="text-[10px] font-semibold text-blue-600">Aktif</span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setAccessMode('user');
                          setProfileOpen(false);
                        }}
                        aria-pressed={accessMode === 'user'}
                        className={cn(
                          'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition-colors',
                          accessMode === 'user'
                            ? 'bg-blue-50 text-[#0d1b2e]'
                            : 'text-slate-600 hover:bg-slate-50',
                        )}
                      >
                        <span className="inline-flex items-center gap-2 text-xs font-semibold">
                          <UserCheck className="h-4 w-4 shrink-0 text-blue-600" />
                          <span>
                            Sudah Login (Pengguna)
                            <span className="block text-[10px] font-normal text-slate-500">
                              Lapor &amp; pantau status sendiri
                            </span>
                          </span>
                        </span>
                        {accessMode === 'user' && (
                          <span className="text-[10px] font-semibold text-blue-600">Aktif</span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setAccessMode('admin');
                          setProfileOpen(false);
                        }}
                        aria-pressed={accessMode === 'admin'}
                        className={cn(
                          'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition-colors',
                          accessMode === 'admin'
                            ? 'bg-[#0D213A] text-white'
                            : 'text-slate-600 hover:bg-slate-50',
                        )}
                      >
                        <span className="inline-flex items-center gap-2 text-xs font-semibold">
                          <ShieldCheck className="h-4 w-4 shrink-0" />
                          <span>
                            Mode Admin
                            <span
                              className={cn(
                                'block text-[10px] font-normal',
                                accessMode === 'admin' ? 'text-slate-300' : 'text-slate-500',
                              )}
                            >
                              Beri laporan petugas &amp; moderasi
                            </span>
                          </span>
                        </span>
                        {accessMode === 'admin' && (
                          <span className="text-[10px] font-semibold text-sky-200">Aktif</span>
                        )}
                      </button>
                    </div>

                    {appMode === 'management' && (
                      <div className="border-t border-slate-100 px-2 py-2">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('settings');
                            setProfileOpen(false);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0d1b2e]"
                        >
                          <Settings className="h-3.5 w-3.5" />
                          <span>Pengaturan &amp; Cadangan Data</span>
                        </button>
                      </div>
                    )}

                    <div className="border-t border-slate-100 px-2 py-2">
                      {authUser ? (
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            logoutUser();
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>Keluar</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            navigateToLogin();
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-blue-600 transition-colors hover:bg-blue-50"
                        >
                          <LogIn className="h-3.5 w-3.5" />
                          <span>Masuk Akun</span>
                        </button>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Full-Width Responsive Main Container */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-24 pt-5 sm:px-6 lg:px-7 lg:pb-10 lg:pt-6">
          {children}
        </main>

        {/* Solid Mobile Bottom Bar (no backdrop-blur for smooth Firefox/Zen WebRender) */}
        <nav
          aria-label="Navigasi cepat mobile"
          className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-white lg:hidden"
        >
          <div
            className={cn(
              'mx-auto grid h-16 max-w-lg px-2',
              appMode === 'public' ? 'grid-cols-3' : 'grid-cols-4',
            )}
          >
            {navItems.slice(0, 4).map((item) => {
              const Icon = item.icon;
              const isActive =
                activeTab === item.id ||
                (activeTab === 'detail' && (accessMode === 'admin' ? item.id === 'reports' : item.id === 'my-reports'));
              const shortLabel =
                item.id === 'report-form'
                  ? 'Lapor'
                  : item.id === 'my-reports'
                    ? 'Status'
                    : item.id === 'proof'
                      ? 'Bukti'
                      : item.id === 'reports'
                        ? 'Laporan'
                        : item.id === 'map'
                          ? 'Peta'
                          : 'Statistik';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
                    isActive ? 'font-semibold text-[#0E2F5A]' : 'text-slate-500 hover:text-[#0B1B31]',
                  )}
                >
                  <Icon
                    className={cn('h-5 w-5', isActive ? 'stroke-[2.2]' : 'stroke-[1.75]')}
                  />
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
