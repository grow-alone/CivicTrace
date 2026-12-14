import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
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

export const LandingNavbar = () => {
  const { authUser, navigateToApp, navigateToLogin } = useCivic();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const handleDashboardAccess = () => {
    if (authUser) {
      navigateToApp('overview');
    } else {
      navigateToLogin();
    }
  };

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleNavClick = (sectionId) => {
    setMobileMenuOpen(false);
    scrollToSection(sectionId);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4 sm:px-6">
      <div className="w-full max-w-5xl">
        <div className="flex h-14 items-center justify-between gap-3 rounded-full border border-slate-200 bg-white px-4 shadow-[0_8px_24px_-12px_rgba(13,27,46,0.18)] sm:h-16 sm:px-6">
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

          <div className="hidden items-center gap-2 md:flex">
            <button
              type="button"
              onClick={handleDashboardAccess}
              className="px-2 py-2 text-sm font-medium text-slate-600 transition-colors hover:text-[#0b1b31]"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => navigateToApp('map')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1b31] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#142c4e]"
            >
              Mulai Eksplorasi
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            </button>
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
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleDashboardAccess();
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-[#0b1b31] transition-colors hover:bg-slate-50"
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigateToApp('map');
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
