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
  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_ITEMS[0].id);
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

            {/* Subtle light-blue architectural skyline + ? graphic */}
            <div className="mt-8">
              <svg
                viewBox="0 0 360 165"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                role="img"
                aria-label="Ilustrasi siluet kota dan tanda tanya"
                className="h-auto w-full max-w-[340px]"
              >
                <path d="M12 146H348" stroke="#DBEAFE" strokeWidth="2" strokeLinecap="round" />

                {/* Left skyline */}
                <rect x="26" y="98" width="34" height="48" rx="3" fill="#EFF6FF" stroke="#BFDBFE" />
                <rect x="68" y="68" width="44" height="78" rx="3" fill="#DBEAFE" />
                <rect x="78" y="80" width="8" height="8" rx="1" fill="#FFFFFF" />
                <rect x="94" y="80" width="8" height="8" rx="1" fill="#FFFFFF" />
                <rect x="78" y="96" width="8" height="8" rx="1" fill="#FFFFFF" />
                <rect x="94" y="96" width="8" height="8" rx="1" fill="#FFFFFF" />
                <rect x="78" y="112" width="8" height="8" rx="1" fill="#FFFFFF" />
                <rect x="94" y="112" width="8" height="8" rx="1" fill="#FFFFFF" />

                {/* Bridge span */}
                <path
                  d="M120 146V122H240V146"
                  stroke="#93C5FD"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path d="M132 146C142 128 160 128 170 146" stroke="#93C5FD" strokeWidth="2" />
                <path d="M190 146C200 128 218 128 228 146" stroke="#93C5FD" strokeWidth="2" />

                {/* Right skyline */}
                <rect x="248" y="76" width="42" height="70" rx="3" fill="#DBEAFE" />
                <rect x="258" y="88" width="8" height="8" rx="1" fill="#FFFFFF" />
                <rect x="272" y="88" width="8" height="8" rx="1" fill="#FFFFFF" />
                <rect x="258" y="104" width="8" height="8" rx="1" fill="#FFFFFF" />
                <rect x="272" y="104" width="8" height="8" rx="1" fill="#FFFFFF" />
                <rect x="298" y="104" width="34" height="42" rx="3" fill="#EFF6FF" stroke="#BFDBFE" />

                {/* Question mark badge */}
                <circle cx="180" cy="58" r="30" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="2" />
                <path
                  d="M171.5 51C171.5 46 175.2 42.5 180.2 42.5C185.1 42.5 188.6 45.7 188.6 50.1C188.6 53.4 186.7 55.5 183.7 57.3C181.4 58.6 180.3 59.8 180.3 62.4V63.6"
                  stroke="#2563EB"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <circle cx="180.3" cy="71" r="2.2" fill="#2563EB" />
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
