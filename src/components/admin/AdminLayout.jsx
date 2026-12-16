import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Check,
  ChevronDown,
  ChevronLeft,
  Database,
  ExternalLink,
  FileText,
  History,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { CivicLogo } from '../CivicLogo';
import { BanjarArchSilhouette } from '../BanjarArchSilhouette';
import { formatDateId } from './adminUi';
import { cn } from '../../utils/cn';

const ADMIN_NAV_ITEMS = [
  { id: 'admin-dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'admin-reports', label: 'Manajemen Aduan', icon: FileText },
  { id: 'admin-infrastructure', label: 'Data Infrastruktur', icon: Database },
  {
    id: 'admin-verification',
    label: 'Verifikasi Laporan',
    icon: ShieldCheck,
    badgeKey: 'pendingReports',
  },
  { id: 'admin-history', label: 'Riwayat Penyelesaian', icon: History },
  { id: 'admin-users', label: 'Manajemen Pengguna', icon: Users },
  { id: 'admin-settings', label: 'Pengaturan', icon: Settings },
];

const MOBILE_QUICK_ITEMS = [
  { id: 'admin-dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'admin-reports', label: 'Aduan', icon: FileText },
  { id: 'admin-verification', label: 'Verifikasi', icon: ShieldCheck },
  { id: 'admin-infrastructure', label: 'Data', icon: Database },
];

export const AdminLayout = ({ children }) => {
  const {
    activeTab,
    authUser,
    reports,
    pendingReports,
    setActiveTab,
    exitAdminPreview,
    navigateToLanding,
    logoutUser,
  } = useCivic();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [readNotifIds, setReadNotifIds] = useState(() => new Set());
  const profileRef = useRef(null);
  const notifRef = useRef(null);

  const notifications = useMemo(() => {
    return reports.slice(0, 6).map((report) => {
      const key = `${report.infraId}-${report.id}`;
      const isPending = report.resolutionStatus === 'Dilaporkan';
      const isUnread = isPending && !readNotifIds.has(key);
      const summary =
        report.resolutionStatus === 'Dilaporkan'
          ? 'Laporan baru menunggu verifikasi'
          : report.resolutionStatus === 'Dalam Penanganan'
            ? 'Sedang dalam penanganan petugas'
            : report.resolutionStatus === 'Selesai'
              ? 'Penanganan selesai didokumentasikan'
              : `Status: ${report.resolutionStatus}`;
      const targetTab =
        report.resolutionStatus === 'Dilaporkan'
          ? 'admin-verification'
          : report.resolutionStatus === 'Selesai' || report.resolutionStatus === 'Ditolak'
            ? 'admin-history'
            : 'admin-reports';
      return {
        key,
        report,
        isUnread,
        summary,
        targetTab,
      };
    });
  }, [reports, readNotifIds]);

  const unreadNotifCount = useMemo(
    () => notifications.filter((item) => item.isUnread).length,
    [notifications],
  );

  const handleMarkAllRead = () => {
    setReadNotifIds(new Set(notifications.map((item) => item.key)));
  };

  const handleOpenNotification = (item) => {
    setReadNotifIds((prev) => {
      const next = new Set(prev);
      next.add(item.key);
      return next;
    });
    setNotifOpen(false);
    setActiveTab(item.targetTab);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 280);
    return () => window.clearTimeout(timer);
  }, [sidebarCollapsed]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        setProfileOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleMouseDown = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    return () => document.removeEventListener('mousedown', handleMouseDown);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setProfileOpen(false);
    setNotifOpen(false);
  }, [activeTab]);

  const handleSelectNav = (id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  const renderSidebarContent = (isMobileDrawer) => (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#0D213A] text-slate-300">
      {/* Brand Header: CivicTrace Admin / Administrator */}
      <div className="relative z-10 flex shrink-0 items-center justify-between gap-2 px-5 pb-4 pt-5">
        <button
          type="button"
          onClick={navigateToLanding}
          title="Kembali ke beranda"
          aria-label="Kembali ke beranda"
          className="inline-flex items-center gap-2.5 rounded-lg py-0.5 text-left transition-opacity hover:opacity-90"
        >
          <CivicLogo variant="dark" size="sm" showWordmark={false} />
          <span className="flex min-w-0 flex-col">
            <span className="whitespace-nowrap text-[15.5px] font-bold leading-none tracking-[-0.02em] text-white">
              CivicTrace Admin
            </span>
            <span className="mt-1 text-[11px] font-medium leading-none text-slate-400">
              Administrator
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

      {/* Exact 7 Administrator Navigation Items */}
      <nav
        aria-label="Navigasi administrator"
        className="ct-scroll relative z-10 mt-3 flex-1 space-y-1 overflow-y-auto px-3.5 pb-6"
      >
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-400/75">
          MENU ADMINISTRATOR
        </p>
        {ADMIN_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            activeTab === item.id ||
            (activeTab === 'admin-handling' && item.id === 'admin-reports');
          const badge = item.badgeKey === 'pendingReports' ? pendingReports : 0;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectNav(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'group relative flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-[13.5px] transition-colors',
                isActive
                  ? 'bg-[#1A3555] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                  : 'font-medium text-slate-300/85 hover:bg-white/[0.05] hover:text-white',
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={
                    isMobileDrawer ? 'admin-sidebar-active-mobile' : 'admin-sidebar-active'
                  }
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
              <span className="relative z-10 min-w-0 flex-1 truncate">{item.label}</span>
              {badge > 0 && (
                <span className="relative z-10 rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-sky-200">
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Pure White Vector Architectural Illustration of Gerbang Kota Banjar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 overflow-hidden opacity-85"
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
              aria-label="Menu administrator seluler"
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
        {/* Clean Solid White Topbar (no backdrop-blur for smooth Firefox/Zen WebRender) */}
        <header className="no-print sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-slate-200/70 bg-white px-3.5 sm:h-16 sm:px-6 lg:px-7">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            {!mobileMenuOpen && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Buka menu navigasi"
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-[#F1F5F9] px-2.5 text-xs font-semibold text-[#0B1B31] transition-colors hover:bg-slate-200/80 lg:hidden"
              >
                <Menu className="h-[18px] w-[18px]" />
                <span>Menu</span>
              </button>
            )}

            {sidebarCollapsed && (
              <button
                type="button"
                onClick={() => setSidebarCollapsed(false)}
                title="Tampilkan sidebar"
                aria-label="Tampilkan sidebar"
                className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F1F5F9] text-[#0B1B31] transition-colors hover:bg-slate-200/80 lg:inline-flex"
              >
                <Menu className="h-[18px] w-[18px]" />
              </button>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  setNotifOpen((prev) => !prev);
                }}
                aria-expanded={notifOpen}
                aria-label={`Notifikasi (${unreadNotifCount} belum dibaca)`}
                className={cn(
                  'relative flex h-9 w-9 items-center justify-center rounded-full transition-colors',
                  notifOpen
                    ? 'bg-slate-100 text-[#0B1B31]'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-[#0B1B31]',
                )}
              >
                <Bell className="h-[18px] w-[18px]" />
                {unreadNotifCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white ring-2 ring-white tabular-nums">
                    {unreadNotifCount}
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
                    className="absolute right-0 z-40 mt-2 w-[340px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:w-[370px]"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-[#FAFBFD] px-4 py-3">
                      <div className="flex items-center gap-2">
                        <h3 className="text-[13.5px] font-semibold text-[#0B1B31]">Notifikasi</h3>
                        {unreadNotifCount > 0 && (
                          <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                            {unreadNotifCount} baru
                          </span>
                        )}
                      </div>
                      {unreadNotifCount > 0 && (
                        <button
                          type="button"
                          onClick={handleMarkAllRead}
                          className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#0E2F5A] transition-colors hover:underline"
                        >
                          <Check className="h-3 w-3" />
                          Tandai dibaca
                        </button>
                      )}
                    </div>

                    {notifications.length === 0 ? (
                      <div className="px-4 py-10 text-center">
                        <Bell className="mx-auto h-5 w-5 text-slate-300" />
                        <p className="mt-2 text-xs font-medium text-slate-600">
                          Belum ada notifikasi
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          Laporan masyarakat yang baru masuk akan tampil di sini.
                        </p>
                      </div>
                    ) : (
                      <div className="max-h-[340px] divide-y divide-slate-100 overflow-y-auto ct-scroll">
                        {notifications.map((item) => (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => handleOpenNotification(item)}
                            className={cn(
                              'flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50',
                              item.isUnread && 'bg-[#F5F9FF]/80',
                            )}
                          >
                            <span
                              className={cn(
                                'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                                item.isUnread ? 'bg-[#0E2F5A]' : 'bg-slate-200',
                              )}
                              aria-hidden="true"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={cn(
                                    'text-[11px] font-medium',
                                    item.isUnread ? 'text-[#0E2F5A]' : 'text-slate-500',
                                  )}
                                >
                                  {item.summary}
                                </span>
                                <span className="shrink-0 text-[10.5px] tabular-nums text-slate-400">
                                  {formatDateId(item.report.date)}
                                </span>
                              </div>
                              <p className="mt-0.5 truncate text-[13px] font-semibold text-[#0B1B31]">
                                {item.report.title}
                              </p>
                              <p className="mt-0.5 flex items-center gap-1 truncate text-[11.5px] text-slate-500">
                                <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                                <span className="truncate">
                                  {item.report.locationName} · {item.report.reporter}
                                </span>
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between border-t border-slate-100 bg-[#FAFBFD] px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          setActiveTab('admin-verification');
                        }}
                        className="text-xs font-medium text-[#0E2F5A] hover:underline"
                      >
                        Buka Verifikasi Laporan
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          setActiveTab('admin-reports');
                        }}
                        className="text-xs font-medium text-slate-500 hover:text-[#0B1B31]"
                      >
                        Semua aduan
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => {
                  setNotifOpen(false);
                  setProfileOpen((prev) => !prev);
                }}
                aria-expanded={profileOpen}
                aria-label="Menu akun administrator"
                className={cn(
                  'inline-flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition-colors',
                  profileOpen ? 'bg-slate-100' : 'hover:bg-slate-100/80',
                )}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0D213A] text-xs font-bold text-white">
                  AD
                </span>
                <span className="hidden max-w-[160px] truncate text-[13px] font-semibold text-[#0B1B31] sm:inline">
                  {authUser?.name || 'Administrator'}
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
                    className="ct-card absolute right-0 z-40 mt-2 w-60 max-w-[calc(100vw-2rem)] overflow-hidden shadow-xl"
                  >
                    <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-3">
                      <p className="truncate text-xs font-bold text-[#0B1B31]">
                        {authUser?.name || 'Administrator'}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500">
                        {authUser?.identifier || 'Administrator CivicTrace'}
                      </p>
                    </div>
                    <div className="space-y-1 p-2">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          exitAdminPreview();
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-[#0B1B31]"
                      >
                        <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                        <span>Kembali ke Portal Warga</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          navigateToLanding();
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-[#0B1B31]"
                      >
                        <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                        <span>Lihat Situs Publik</span>
                      </button>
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
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Full-Width Responsive Admin Content */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-24 pt-5 sm:px-6 lg:px-7 lg:pb-10 lg:pt-6">
          {children}
        </main>

        {/* Solid Mobile Bottom Bar for Quick Admin Navigation */}
        <nav
          aria-label="Navigasi cepat administrator mobile"
          className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
        >
          <div className="mx-auto grid h-16 max-w-lg grid-cols-4 px-2">
            {MOBILE_QUICK_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                activeTab === item.id ||
                (activeTab === 'admin-handling' && item.id === 'admin-reports');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex min-h-[44px] flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
                    isActive
                      ? 'font-semibold text-[#0E2F5A]'
                      : 'text-slate-500 hover:text-[#0B1B31]',
                  )}
                >
                  <Icon
                    className={cn('h-5 w-5', isActive ? 'stroke-[2.2]' : 'stroke-[1.75]')}
                  />
                  <span className="leading-none">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
};

export default AdminLayout;
