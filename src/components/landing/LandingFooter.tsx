import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { CivicLogo } from '../CivicLogo';
import { useCivic } from '../../context/CivicContext';
import type { DashboardTab } from '../../types/civic';
import { scrollToSection } from './landingUtils';

type InfoModalKey = 'prototype' | 'referensi' | 'batasan';

const INFO_MODAL_CONTENT: Record<
  InfoModalKey,
  { title: string; subtitle: string; paragraphs: string[] }
> = {
  prototype: {
    title: 'Tentang Prototype CivicTrace',
    subtitle: 'Konsep Web Application untuk Transparansi Infrastruktur Publik',
    paragraphs: [
      'CivicTrace adalah prototype aplikasi web yang dirancang untuk memperlihatkan bagaimana catatan kondisi infrastruktur publik dapat dikelompokkan berdasarkan lokasi fisik (One Location, One History).',
      'Setiap interaksi di dalam aplikasi, mulai dari pemetaan pin, penambahan laporan dokumentasi, perubahan status penanganan, hingga ekspor laporan, berjalan langsung di sisi klien tanpa memerlukan instalasi server.',
    ],
  },
  referensi: {
    title: 'Sumber Referensi & Standar Visual',
    subtitle: 'Pendekatan Klasifikasi Kondisi & Alur Pencatatan',
    paragraphs: [
      'Kategori infrastruktur (Jalan, Jembatan, Drainase, Lampu Jalan, Trotoar) serta status kondisi (Baik, Rusak Ringan, Rusak Berat) mengacu pada terminologi umum pemantauan prasarana perkotaan agar mudah dipahami warga maupun petugas lapangan.',
      'Kriteria deteksi masalah berulang ditetapkan secara terbuka: setiap lokasi yang memiliki minimal dua catatan bertipe Kerusakan akan ditandai sebagai lokasi berulang pada peta, detail lokasi, dan halaman analitik.',
    ],
  },
  batasan: {
    title: 'Batasan Data Demo',
    subtitle: 'Informasi Penting Mengenai Data Simulasi Lokal',
    paragraphs: [
      'Seluruh titik lokasi, foto dokumentasi awal, dan riwayat insiden yang tersedia saat pertama kali membuka aplikasi merupakan Data Demo simulasi, bukan data resmi dari pemerintah daerah atau kementerian terkait.',
      'Laporan baru dan perubahan status yang Anda masukkan disimpan secara lokal di LocalStorage browser Anda. Anda dapat mengembalikan data ke kondisi awal kapan saja melalui menu Pengaturan di dashboard.',
    ],
  },
};

const FEATURE_LINKS: { label: string; tab: DashboardTab }[] = [
  { label: 'Ringkasan Dashboard', tab: 'overview' },
  { label: 'Peta Interaktif', tab: 'map' },
  { label: 'Dokumentasi', tab: 'documentation' },
  { label: 'Analisis Data', tab: 'analytics' },
  { label: 'Laporan', tab: 'reports' },
];

export const LandingFooter: React.FC = () => {
  const { navigateToApp } = useCivic();
  const [activeModal, setActiveModal] = useState<InfoModalKey | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!activeModal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal]);

  const modalData = activeModal ? INFO_MODAL_CONTENT[activeModal] : null;

  return (
    <>
      <footer className="relative overflow-hidden bg-[#0E223D] text-slate-200">
        {/* Subtle city skyline silhouette anchored at bottom */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 opacity-[0.07]"
        >
          <svg
            viewBox="0 0 1440 160"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="none"
            className="h-28 w-full sm:h-36"
          >
            <path
              d="M0 160V118H56V90H98V118H132V62H184V118H216V84H268V118H318V42H374V118H418V76H472V118H518V96H586V54H640V118H686V32H742V118H790V86H854V118H906V60H962V118H1016V82H1076V46H1134V118H1188V74H1250V118H1296V56H1358V118H1400V92H1440V160H0Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pt-14 pb-10 sm:px-6 lg:px-8 lg:pt-16">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-8">
            {/* Column 1: Brand */}
            <div className="sm:col-span-2 lg:col-span-1">
              <CivicLogo variant="dark" size="md" />
              <p className="mt-3 text-sm font-semibold text-white">
                One Location, One History.
              </p>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-300">
                Platform pemantauan kondisi dan riwayat infrastruktur publik berbasis lokasi
                untuk membantu warga dan pengelola memahami masalah berulang secara transparan.
              </p>
            </div>

            {/* Column 2: Navigasi */}
            <div>
              <h3 className="text-xs font-bold tracking-[0.12em] text-slate-300 uppercase">
                Navigasi
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <a
                    href="#beranda"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection('beranda');
                    }}
                    className="text-slate-300 transition-colors hover:text-white"
                  >
                    Beranda
                  </a>
                </li>
                <li>
                  <a
                    href="#fitur"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection('fitur');
                    }}
                    className="text-slate-300 transition-colors hover:text-white"
                  >
                    Fitur
                  </a>
                </li>
                <li>
                  <a
                    href="#jelajahi-peta"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection('jelajahi-peta');
                    }}
                    className="text-slate-300 transition-colors hover:text-white"
                  >
                    Jelajahi Peta
                  </a>
                </li>
                <li>
                  <a
                    href="#faq"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection('faq');
                    }}
                    className="text-slate-300 transition-colors hover:text-white"
                  >
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: Fitur Utama */}
            <div>
              <h3 className="text-xs font-bold tracking-[0.12em] text-slate-300 uppercase">
                Fitur Utama
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {FEATURE_LINKS.map((link) => (
                  <li key={link.tab}>
                    <button
                      type="button"
                      onClick={() => navigateToApp(link.tab)}
                      className="text-left text-slate-300 transition-colors hover:text-white"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Informasi */}
            <div>
              <h3 className="text-xs font-bold tracking-[0.12em] text-slate-300 uppercase">
                Informasi
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('prototype')}
                    className="text-left text-slate-300 transition-colors hover:text-white"
                  >
                    Tentang Prototype
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('referensi')}
                    className="text-left text-slate-300 transition-colors hover:text-white"
                  >
                    Sumber Referensi
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('batasan')}
                    className="text-left text-slate-300 transition-colors hover:text-white"
                  >
                    Batasan Data Demo
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 5: CTA */}
            <div>
              <h3 className="text-xs font-bold tracking-[0.12em] text-slate-300 uppercase">
                Mulai Eksplorasi
              </h3>
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                Buka peta interaktif dan telusuri riwayat kerusakan di setiap lokasi.
              </p>
              <button
                type="button"
                onClick={() => navigateToApp('map')}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
              >
                Jelajahi Peta
                <ArrowRight className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-12 flex flex-col gap-2 border-t border-white/15 pt-6 text-xs text-slate-300 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 CivicTrace. All rights reserved.</p>
            <p>Dibangun untuk infrastruktur yang lebih baik.</p>
          </div>
        </div>
      </footer>

      {/* Accessible Info Modal */}
      <AnimatePresence>
        {activeModal && modalData && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E223D]/60 p-4 backdrop-blur-xs"
            onClick={() => setActiveModal(null)}
            role="presentation"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="footer-info-modal-title"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.12em] text-[#2563EB] uppercase">
                    Informasi CivicTrace
                  </p>
                  <h2
                    id="footer-info-modal-title"
                    className="mt-1.5 text-lg font-bold text-[#112240]"
                  >
                    {modalData.title}
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-[#475569]">
                    {modalData.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  aria-label="Tutup jendela informasi"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-[#475569] transition-colors hover:bg-slate-50 hover:text-[#112240]"
                >
                  <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#334155]">
                {modalData.paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="rounded-full bg-[#13294B] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0E203C]"
                >
                  Mengerti
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
