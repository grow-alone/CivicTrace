import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, LogOut, Menu, ShieldCheck, X } from 'lucide-react';
import { CivicLogo } from '../CivicLogo';
import { useCivic } from '../../context/CivicContext';
import { scrollToSection } from './landingUtils';
import { cn } from '../../utils/cn';

const NAV_LINKS = [
  { id: 'beranda', label: 'Beranda', href: '/#beranda' },
  { id: 'fitur', label: 'Fitur', href: '/#fitur' },
  { id: 'jelajahi-peta', label: 'Peta', href: '/#jelajahi-peta' },
  { id: 'faq', label: 'FAQ', href: '/#faq' },
];

function getUserInitials(name) {
  const clean = (name || 'WG').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return clean.slice(0, 2).toUpperCase() || 'WG';
}

export const LandingNavbar = () => {
  const {
    activeView,
    authUser,
    navigateToApp,
    enterAdminPreview,
    navigateToLanding,
    navigateToLogin,
    logoutUser,
  } = useCivic();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = (sectionId) => {
    setMobileMenuOpen(false);
    if (activeView !== 'landing') {
      navigateToLanding();
      window.setTimeout(() => scrollToSection(sectionId), 160);
      return;
    }
    scrollToSection(sectionId);
  };

  return (
    <header className="no-print fixed inset-x-0 top-0 z-50 flex justify-center px-5 pt-4 sm:px-8 lg:px-10">
      <div className="w-full max-w-5xl">
        <div className="flex h-14 items-center justify-between gap-3 rounded-full border border-slate-200/90 bg-white px-4 shadow-[0_8px_24px_-12px_rgba(13,27,46,0.16)] sm:h-16 sm:px-6">
          <a
            href="/#beranda"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('beranda');
            }}
            className="inline-flex items-center rounded-lg"
            aria-label="CivicTrace Beranda"
          >
            <CivicLogo variant="light" size="sm" />
          </a>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.id);
                }}
                className="rounded-full px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0b1b31]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            {authUser ? (
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((prev) => !prev)}
                  aria-expanded={profileOpen}
                  className="inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-2.5 text-xs font-semibold text-[#0b1b31] transition-colors hover:bg-slate-100"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0b1b31] text-[11px] font-bold text-white">
                    {getUserInitials(authUser.name)}
                  </span>
                  <span className="max-w-[130px] truncate">{authUser.name}</span>
                  <ChevronDown
                    className={cn(
                      'h-3.5 w-3.5 text-slate-500 transition-transform',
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
                      transition={{ duration: 0.14 }}
                      className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl"
                    >
                      <div className="border-b border-slate-100 px-3 py-2">
                        <p className="truncate text-xs font-bold text-[#0b1b31]">
                          {authUser.name}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">
                          {authUser.identifier}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          enterAdminPreview('admin-dashboard');
                        }}
                        className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-[#0E2F5A] transition-colors hover:bg-blue-50"
                      >
                        <ShieldCheck className="h-4 w-4 text-[#1D5FD6]" />
                        <span>Mode Administrator</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          logoutUser();
                        }}
                        className="mt-0.5 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Keluar</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : activeView === 'app' ? (
              <button
                type="button"
                onClick={navigateToLogin}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1b31] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#142c4e]"
              >
                Masuk Akun
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={navigateToLogin}
                  className="px-2.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:text-[#0b1b31]"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => navigateToApp('proof')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1b31] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#142c4e]"
                >
                  Mulai Eksplorasi
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
                </button>
              </>
            )}

            {authUser && activeView === 'landing' && (
              <button
                type="button"
                onClick={() => navigateToApp('report-form')}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1b31] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#142c4e]"
              >
                Mulai Eksplorasi
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0b1b31] shadow-xs transition-colors hover:bg-slate-50 md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
            )}
          </button>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              id="mobile-nav-drawer"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md md:hidden"
            >
              <nav aria-label="Navigasi seluler" className="space-y-1 px-4 py-3">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(link.id);
                    }}
                    className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    {link.label}
                  </a>
                ))}
                <div className="grid grid-cols-2 gap-2 pt-2">
                  {authUser ? (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        logoutUser();
                      }}
                      className="rounded-xl border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                    >
                      Keluar
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        navigateToLogin();
                      }}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-[#0b1b31] transition-colors hover:bg-slate-50"
                    >
                      Login
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigateToApp(authUser ? 'report-form' : 'proof');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0b1b31] px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#142c4e]"
                  >
                    Eksplorasi
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
                  </button>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};
