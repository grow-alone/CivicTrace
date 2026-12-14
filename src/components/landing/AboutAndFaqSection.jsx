import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { Eyebrow } from '../ui';

const FAQ_ITEMS = [
  {
    id: 'faq-data-resmi',
    question: 'Apakah data di CivicTrace merupakan data resmi pemerintah?',
    answer:
      'Tidak. Seluruh lokasi, foto, dan riwayat insiden yang tampil saat ini adalah Data Demo simulasi untuk mendemonstrasikan konsep aplikasi web CivicTrace. Platform ini tidak terhubung langsung ke basis data instansi pemerintah.',
  },
  {
    id: 'faq-riwayat',
    question: 'Bagaimana cara melihat riwayat kerusakan suatu infrastruktur?',
    answer:
      'Klik pin mana saja pada peta interaktif atau pilih lokasi dari daftar, lalu tekan tombol Lihat Detail. Anda akan masuk ke halaman linimasa kronologis yang memuat urutan kerusakan, inspeksi, dan perbaikan di titik tersebut.',
  },
  {
    id: 'faq-lapor',
    question: 'Apakah saya bisa melaporkan kerusakan melalui platform ini?',
    answer:
      'Ya. Anda dapat mencoba alur pencatatan melalui menu Dokumentasi di dalam dashboard. Laporan baru yang Anda kirim akan langsung memperbarui peta, linimasa, serta statistik dan tersimpan sementara di LocalStorage browser Anda.',
  },
  {
    id: 'faq-perbandingan',
    question: 'Bagaimana cara menggunakan fitur perbandingan bukti?',
    answer:
      'Pada kartu fitur Perbandingan Bukti atau di halaman Detail Infrastruktur, geser pembatas vertikal ke kiri dan ke kanan untuk membandingkan kondisi sebelum dan sesudah penanganan secara langsung.',
  },
  {
    id: 'faq-mobile',
    question: 'Apakah CivicTrace tersedia di perangkat mobile?',
    answer:
      'CivicTrace dirancang sebagai aplikasi web responsif yang dapat dibuka langsung melalui peramban ponsel maupun desktop tanpa perlu memasang aplikasi tambahan.',
  },
];

export const AboutAndFaqSection = () => {
  const [openFaqId, setOpenFaqId] = useState('');
  const prefersReducedMotion = useReducedMotion();

  const toggleFaq = (id) => {
    setOpenFaqId((prev) => (prev === id ? '' : id));
  };

  return (
    <section id="faq" className="bg-[#f4f6f9] py-20">
      <div className="ct-container">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Eyebrow>Tentang &amp; FAQ</Eyebrow>
            <h2 className="mt-3 text-[30px] font-bold leading-[1.15] tracking-[-0.025em] text-[#0b1b31] sm:text-[38px]">
              Dibangun agar riwayat infrastruktur tidak hilang.
            </h2>
            <img
              src="assets/icons/vektor-map-manusia.png"
              alt="Ilustrasi orang mencari lokasi di Google Maps pada ponsel"
              className="mt-6 w-full object-contain"
            />
          </div>

          <div className="lg:col-span-7">
            <div className="mb-5 mt-10 flex items-end justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold tracking-[-0.01em] text-[#0b1b31] sm:text-2xl">
                  Pertanyaan yang sering diajukan
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Jawaban singkat seputar cara kerja dan cakupan data CivicTrace.
                </p>
              </div>
              <span className="hidden shrink-0 text-xs font-medium text-slate-400 sm:block">
                {FAQ_ITEMS.length} pertanyaan
              </span>
            </div>

            <div className="mt-10 space-y-3">
              {FAQ_ITEMS.map((item, index) => {
                const isOpen = openFaqId === item.id;
                const panelId = `${item.id}-panel`;
                const buttonId = `${item.id}-button`;
                return (
                  <div
                    key={item.id}
                    className={`overflow-hidden rounded-2xl border bg-white transition-colors ${
                      isOpen ? 'border-slate-300 shadow-sm' : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <h4>
                      <button
                        id={buttonId}
                        type="button"
                        onClick={() => toggleFaq(item.id)}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        className="flex w-full items-center gap-4 px-5 py-4 text-left"
                      >
                        <span className="font-mono text-xs font-semibold text-slate-400 tabular-nums">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="flex-1 text-sm font-semibold text-[#0b1b31] sm:text-[15px]">
                          {item.question}
                        </span>
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
                            isOpen ? 'bg-[#0b1b31] text-white' : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          <ChevronDown
                            className={`h-4 w-4 transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        </span>
                      </button>
                    </h4>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={buttonId}
                          initial={
                            prefersReducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }
                          }
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                          transition={{ duration: 0.22, ease: 'easeOut' }}
                          className="overflow-hidden"
                        >
                          <p className="border-t border-slate-100 px-5 pb-5 pt-3.5 pl-[3.25rem] text-[13px] leading-relaxed text-slate-600">
                            {item.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
