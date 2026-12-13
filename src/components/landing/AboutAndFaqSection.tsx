import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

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
      'Klik pin mana saja pada peta interaktif atau pilih lokasi dari daftar laporan, lalu tekan tombol Lihat Detail. Anda akan masuk ke halaman linimasa kronologis yang memuat urutan kerusakan, inspeksi, dan perbaikan di titik tersebut.',
  },
  {
    id: 'faq-lapor',
    question: 'Apakah saya bisa melaporkan kerusakan melalui platform ini?',
    answer:
      'Ya, Anda dapat mencoba alur pencatatan melalui menu Dokumentasi di dalam dashboard. Laporan baru yang Anda kirim akan langsung memperbarui peta, linimasa, serta statistik dan tersimpan sementara di LocalStorage browser Anda.',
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
] as const;

export const AboutAndFaqSection: React.FC = () => {
  const [openFaqId, setOpenFaqId] = useState<string>('');
  const prefersReducedMotion = useReducedMotion();

  const toggleFaq = (id: string) => {
    setOpenFaqId((prev) => (prev === id ? '' : id));
  };

  return (
    <section id="faq" className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <div className="inline-flex items-center gap-2.5">
                <span className="h-0.5 w-7 rounded-full bg-[#2563EB]" aria-hidden="true" />
                <span className="text-xs font-bold tracking-[0.14em] text-[#2563EB] uppercase">
                  FAQ
                </span>
              </div>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#112240] sm:text-[36px] sm:leading-[1.15]">
                Pertanyaan yang Sering Diajukan
              </h2>
              <p className="mt-3.5 text-[15px] leading-relaxed text-[#475569]">
                Temukan jawaban singkat seputar cara kerja CivicTrace, pemantauan riwayat
                lokasi, dan cakupan Data Demo.
              </p>
            </div>

            {/* Refined architectural skyline + speech bubbles matching reference FAQ */}
            <div className="mt-8">
              <svg
                viewBox="0 0 380 175"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                role="img"
                aria-label="Ilustrasi siluet kota dan dialog bantuan"
                className="h-auto w-full max-w-[360px]"
              >
                <defs>
                  <linearGradient id="faqSkyFade" x1="190" y1="20" x2="190" y2="165" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#EFF6FF" />
                    <stop offset="100%" stopColor="#DBEAFE" stopOpacity="0.35" />
                  </linearGradient>
                  <linearGradient id="faqSkylineGrad" x1="190" y1="70" x2="190" y2="162" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#94A3B8" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#1E3A5F" stopOpacity="0.22" />
                  </linearGradient>
                </defs>

                {/* Soft horizon aura */}
                <ellipse cx="190" cy="156" rx="172" ry="18" fill="url(#faqSkyFade)" />

                {/* Layered architectural city skyline */}
                <path
                  d="M16 158V130H42V112H62V158H72V96H96V158H106V116H126V158H136V82H158V158H166V104H186V158H198V74H212V62H216V74H224V158H236V98H264V158H274V88H298V158H308V114H332V158H342V128H364V158H16Z"
                  fill="url(#faqSkylineGrad)"
                />
                {/* Crisp baseline */}
                <path d="M12 158H368" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" />

                {/* Primary Blue '?' Speech Bubble */}
                <g>
                  <rect x="82" y="34" width="66" height="54" rx="10" fill="#2563EB" />
                  <path d="M98 88L92 100L110 88H98Z" fill="#2563EB" />
                  <path
                    d="M107.5 53C107.5 48.3 110.9 45 115.6 45C120.2 45 123.5 48 123.5 52.1C123.5 55.2 121.7 57.1 118.8 58.8C116.7 60 115.7 61.1 115.7 63.5V64.5"
                    stroke="#FFFFFF"
                    strokeWidth="3.4"
                    strokeLinecap="round"
                  />
                  <circle cx="115.7" cy="72" r="2.3" fill="#FFFFFF" />
                </g>

                {/* Secondary Light-Blue Chat Bubble */}
                <g>
                  <rect x="162" y="56" width="76" height="48" rx="10" fill="#93C5FD" />
                  <path d="M222 104L230 114L210 104H222Z" fill="#93C5FD" />
                  <rect x="176" y="70" width="48" height="5" rx="2.5" fill="#FFFFFF" />
                  <rect x="176" y="81" width="34" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.88" />
                </g>
              </svg>
            </div>
          </div>

          {/* Right column: 5 interactive white accordion cards */}
          <div className="space-y-3 lg:col-span-7">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;
              const panelId = `${item.id}-panel`;
              const buttonId = `${item.id}-button`;

              return (
                <div
                  key={item.id}
                  className={`overflow-hidden rounded-2xl border bg-white transition-all ${
                    isOpen
                      ? 'border-[#2563EB]/35 shadow-[0_8px_24px_rgba(15,35,66,0.06)]'
                      : 'border-slate-200/80 hover:border-slate-300'
                  }`}
                >
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      onClick={() => toggleFaq(item.id)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                    >
                      <span className="text-sm font-bold text-[#112240] sm:text-[15px]">
                        {item.question}
                      </span>
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
                          isOpen
                            ? 'bg-[#EFF6FF] text-[#2563EB]'
                            : 'bg-slate-50 text-[#64748B]'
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
                  </h3>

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
                        <div className="border-t border-slate-100 px-5 pt-3.5 pb-5 text-sm leading-relaxed text-[#475569]">
                          {item.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
