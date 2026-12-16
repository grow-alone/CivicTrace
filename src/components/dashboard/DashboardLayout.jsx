import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronLeft,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Lock,
  LogOut,
  MapPinned,
  Megaphone,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { CivicLogo } from '../CivicLogo';
import { BanjarArchSilhouette } from '../BanjarArchSilhouette';
import { LandingNavbar } from '../landing/LandingNavbar';
import { LandingFooter } from '../landing/LandingFooter';
import { cn } from '../../utils/cn';

const CITIZEN_TABS = [
  { id: 'report-form', label: 'Lapor Kerusakan', icon: Megaphone },
  { id: 'my-reports', label: 'Status Laporan Saya', icon: FileText },
  { id: 'proof', label: 'Bukti Penanganan', icon: ImageIcon },
];

function getInitials(name, isAdmin) {
  if (isAdmin) return 'AD';
  const clean = (name || 'Warga').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase() || 'WG';
}

/**
 * Mode 1 (Belum Login / Guest):
 * Clean macOS-centered public layout keeping top LandingNavbar, TripAdvisor-style
 * horizontal 3-tab Kota Banjar navigation strip, and full LandingFooter.
 */
function GuestPortalLayout({ children, normalizedTab }) {
  const { setActiveTab } = useCivic();

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA] text-[#0B1B31]">
      <LandingNavbar />

      <div className="w-full flex-1 px-5 pb-16 pt-[92px] sm:px-8 sm:pt-[104px] lg:px-10 lg:pb-20">
        <div className="mx-auto w-full max-w-5xl">
          <nav
            aria-label="Navigasi layanan Kota Banjar"
            className="no-print mb-6 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-8 sm:border-b sm:border-slate-200/90"
          >
            <button
              type="button"
              onClick={() => setActiveTab('proof')}
              className="inline-flex shrink-0 items-center gap-2 text-[14.5px] font-bold tracking-[-0.015em] text-[#0B1B31] transition-opacity hover:opacity-80 sm:pb-3 sm:text-[15px]"
            >
              <MapPinned className="h-[18px] w-[18px] shrink-0 text-[#0B1B31]" strokeWidth={2} />
              <span>Kota Banjar</span>
            </button>

            <div
              className="grid w-full grid-cols-3 border-b border-slate-200/90 sm:flex sm:w-auto sm:items-center sm:gap-8 sm:border-b-0"
              role="tablist"
            >
              {CITIZEN_TABS.map((tab) => {
                const isActive = normalizedTab === tab.id;
                const isLocked = tab.id !== 'proof';
                const mobileLabel =
                  tab.id === 'report-form'
                    ? 'Lapor'
                    : tab.id === 'my-reports'
                      ? 'Status'
                      : 'Bukti';
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      'relative inline-flex items-center justify-center gap-1.5 border-b-[2px] pb-2.5 pt-1 text-[13px] transition-colors sm:shrink-0 sm:justify-start sm:pb-3 sm:pt-0 sm:text-[14.5px]',
                      isActive
                        ? 'border-[#0B1B31] font-bold text-[#0B1B31]'
                        : 'border-transparent font-medium text-slate-500 hover:border-slate-300 hover:text-[#0B1B31]',
                    )}
                  >
                    <span className="sm:hidden">{mobileLabel}</span>
                    <span className="hidden sm:inline">{tab.label}</span>
                    {isLocked && (
                      <Lock
                        className="h-3.5 w-3.5 shrink-0 text-slate-400"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </nav>

          <main className="w-full">{children}</main>
        </div>
      </div>

      <LandingFooter />
    </div>
  );
}

/**
 * Mode 2 (Sudah Login / Pengguna):
 * Full Citizen Dashboard with deep-navy #0D213A sidebar, pure-white vector
 * Gerbang Kota Banjar silhouette, solid white topbar, and responsive mobile nav.
 */
function AuthenticatedDashboardLayout({ children, normalizedTab }) {
  const {
    authUser,
    isAdmin,
    setActiveTab,
    enterAdminPreview,
    navigateToLanding,
    logoutUser,
  } = useCivic();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileContainerRef = useRef(null);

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
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleMouseDown = (event) => {
      if (profileContainerRef.current && !profileContainerRef.current.contains(event.target)) {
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

  const renderSidebarContent = (isMobileDrawer) => (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#0D213A] text-slate-300">
      {/* Brand Header */}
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
              Banjar Patroman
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
      <nav
        aria-label="Navigasi utama"
        className="ct-scroll relative z-10 mt-4 flex-1 space-y-1.5 overflow-y-auto px-3.5"
      >
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-400/75">
          MENU
        </p>
        {CITIZEN_TABS.map((item) => {
          const Icon = item.icon;
          const isActive = normalizedTab === item.id;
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
        {/* Solid White Topbar (zero backdrop-blur for smooth Firefox/Zen WebRender) */}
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

          <div ref={profileContainerRef} className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              aria-expanded={profileOpen}
              aria-label="Menu akun pengguna"
              className={cn(
                'inline-flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition-colors',
                profileOpen ? 'bg-slate-100' : 'hover:bg-slate-100/80',
              )}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0E2F5A] text-xs font-bold text-white">
                {getInitials(authUser?.name, isAdmin)}
              </span>
              <span className="hidden text-[13px] font-semibold text-[#0B1B31] sm:inline">
                {authUser?.name || 'Warga Kota Banjar'}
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
                  className="ct-card absolute right-0 z-40 mt-2 w-64 max-w-[calc(100vw-2rem)] overflow-hidden shadow-xl"
                >
                  <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-3">
                    <p className="truncate text-xs font-bold text-[#0B1B31]">
                      {authUser?.name || 'Warga Kota Banjar'}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">
                      {authUser?.identifier}
                    </p>
                  </div>

                  <div className="space-y-1 p-2">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        enterAdminPreview('admin-dashboard');
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-[#0E2F5A] transition-colors hover:bg-blue-50"
                    >
                      <ShieldCheck className="h-4 w-4 shrink-0 text-[#1D5FD6]" />
                      <span>Mode Administrator</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigateToLanding();
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0B1B31]"
                    >
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>Kembali ke Beranda</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        logoutUser();
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
                    >
                      <LogOut className="h-3.5 w-3.5 shrink-0" />
                      <span>Keluar</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* Full-Width Responsive Dashboard Main Container */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-24 pt-5 sm:px-6 lg:px-7 lg:pb-10 lg:pt-6">
          {children}
        </main>

        {/* Solid Mobile Bottom Bar */}
        <nav
          aria-label="Navigasi cepat mobile"
          className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
        >
          <div className="mx-auto grid h-16 max-w-lg grid-cols-3 px-2">
            {CITIZEN_TABS.map((item) => {
              const Icon = item.icon;
              const isActive = normalizedTab === item.id;
              const shortLabel =
                item.id === 'report-form'
                  ? 'Lapor'
                  : item.id === 'my-reports'
                    ? 'Status'
                    : 'Bukti';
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
                  <span className="leading-none">{shortLabel}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}

export const DashboardLayout = ({ children }) => {
  const { accessMode, activeTab } = useCivic();

  const normalizedTab =
    activeTab === 'citizen-reports' || activeTab === 'documentation'
      ? 'report-form'
      : activeTab === 'detail'
        ? 'my-reports'
        : activeTab;

  if (accessMode === 'guest') {
    return <GuestPortalLayout normalizedTab={normalizedTab}>{children}</GuestPortalLayout>;
  }

  return (
    <AuthenticatedDashboardLayout normalizedTab={normalizedTab}>
      {children}
    </AuthenticatedDashboardLayout>
  );
};
