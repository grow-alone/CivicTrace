
import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, X } from 'lucide-react'
import { CivicLogo } from '../CivicLogo'
import { useCivic } from '../../context/CivicContext'
import { scrollToSection } from './landingUtils'

const INFO_MODAL_CONTENT = {
  prototype: {
    title: 'Tentang Prototype CivicTrace',
    subtitle: 'Konsep web application untuk transparansi infrastruktur publik',
    paragraphs: [
      'CivicTrace adalah prototype aplikasi web yang dirancang untuk memperlihatkan bagaimana catatan kondisi infrastruktur publik dapat dikelompokkan berdasarkan lokasi fisik (One Location, One History).',
      'Setiap interaksi di dalam aplikasi, mulai dari pemetaan pin, penambahan laporan dokumentasi, perubahan status penanganan, hingga ekspor laporan, berjalan langsung di sisi klien tanpa memerlukan instalasi server.',
    ],
  },
  referensi: {
    title: 'Sumber Referensi & Standar Visual',
    subtitle: 'Pendekatan klasifikasi kondisi dan alur pencatatan',
    paragraphs: [
      'Kategori infrastruktur (Jalan, Jembatan, Drainase, Lampu Jalan, Trotoar) serta status kondisi (Baik, Rusak Ringan, Rusak Berat) mengacu pada terminologi umum pemantauan prasarana perkotaan agar mudah dipahami warga maupun petugas lapangan.',
      'Kriteria deteksi masalah berulang ditetapkan secara terbuka: setiap lokasi yang memiliki minimal dua catatan bertipe Kerusakan akan ditandai sebagai lokasi berulang pada peta, detail lokasi, dan halaman analitik.',
    ],
  },
  batasan: {
    title: 'Batasan Data Demo',
    subtitle: 'Informasi penting mengenai data simulasi lokal',
    paragraphs: [
      'Seluruh titik lokasi, foto dokumentasi awal, dan riwayat insiden yang tersedia saat pertama kali membuka aplikasi merupakan Data Demo simulasi, bukan data resmi dari pemerintah daerah atau kementerian terkait.',
      'Laporan baru dan perubahan status yang Anda masukkan disimpan secara lokal di LocalStorage browser Anda. Anda dapat mengembalikan data ke kondisi awal kapan saja melalui menu Pengaturan di dashboard.',
    ],
  },
}

const NAVIGATION = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'tentang', label: 'Tentang Kami' },
  { id: 'fitur', label: 'Fitur' },
  { id: 'faq', label: 'FAQ' },
  { id: 'jelajahi-peta', label: 'Jelajahi Peta' },
]

const FEATURE_LINKS = [
  { label: 'Ringkasan Dashboard', tab: 'overview' },
  { label: 'Peta Infrastruktur', tab: 'map' },
  { label: 'Dokumentasi', tab: 'documentation' },
  { label: 'Analisis Data', tab: 'analytics' },
  { label: 'Laporan', tab: 'reports' },
]

const INFORMATION = [
  { key: 'prototype', label: 'Tentang Prototype' },
  { key: 'referensi', label: 'Sumber Referensi' },
  { key: 'batasan', label: 'Batasan Data Demo' },
]

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M18.9 2H22l-7.6 8.7L23 22h-6.5l-5.1-6.7L5.6 22H2.5l8.1-9.3L1.5 2h6.7l4.6 6.1L18.9 2Zm-1.1 18h1.8L7.1 3.9H5.2L17.8 20Z" />
    </svg>
  )
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H7v3h3v7h3v-7h3l1-3h-4v-2c0-.6.4-1 1-1Z" />
    </svg>
  )
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5A2.5 2.5 0 1 1 5 8.5a2.5 2.5 0 0 1-.02-5ZM3 9h4v12H3V9Zm6 0h3.8v1.7h.1c.5-1 1.8-2 3.7-2 3.9 0 4.6 2.4 4.6 5.6V21h-4v-6c0-1.4 0-3.3-2-3.3s-2.3 1.6-2.3 3.2V21H9V9Z" />
    </svg>
  )
}

const SOCIALS = [
  { label: 'Instagram', href: 'https://www.instagram.com', Icon: InstagramIcon },
  { label: 'X', href: 'https://x.com', Icon: XIcon },
  { label: 'Facebook', href: 'https://www.facebook.com', Icon: FacebookIcon },
  { label: 'LinkedIn', href: 'https://www.linkedin.com', Icon: LinkedInIcon },
]

function LinkColumn({ title, children }) {
  return (
    <div>
      <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/45">
        {title}
      </h3>
      <ul className="mt-5 space-y-3">{children}</ul>
    </div>
  )
}

function Skyline() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-24 md:h-28" aria-hidden="true">
      <svg viewBox="0 0 1440 140" preserveAspectRatio="none" className="h-full w-full">
        <g fill="#14396B" opacity="0.45">
          <rect x="0" y="80" width="70" height="60" />
          <rect x="72" y="60" width="40" height="80" />
          <rect x="114" y="96" width="54" height="44" />
          <rect x="170" y="72" width="36" height="68" />
          <rect x="208" y="50" width="64" height="90" />
          <rect x="274" y="88" width="42" height="52" />
          <rect x="318" y="66" width="60" height="74" />
          <rect x="380" y="100" width="38" height="40" />
          <rect x="420" y="74" width="70" height="66" />
          <rect x="492" y="58" width="46" height="82" />
          <rect x="540" y="92" width="64" height="48" />
          <rect x="606" y="70" width="34" height="70" />
          <rect x="642" y="52" width="58" height="88" />
          <rect x="702" y="86" width="44" height="54" />
          <rect x="748" y="64" width="66" height="76" />
          <rect x="816" y="98" width="40" height="42" />
          <rect x="858" y="76" width="54" height="64" />
          <rect x="914" y="60" width="36" height="80" />
          <rect x="952" y="90" width="62" height="50" />
          <rect x="1016" y="68" width="44" height="72" />
          <rect x="1062" y="50" width="58" height="90" />
          <rect x="1122" y="84" width="40" height="56" />
          <rect x="1164" y="62" width="66" height="78" />
          <rect x="1232" y="96" width="36" height="44" />
          <rect x="1270" y="74" width="54" height="66" />
          <rect x="1326" y="56" width="44" height="84" />
          <rect x="1372" y="88" width="68" height="52" />
        </g>
        <g stroke="#14396B" strokeWidth="2" opacity="0.45">
          <line x1="190" y1="72" x2="190" y2="48" />
          <line x1="232" y1="50" x2="232" y2="30" />
          <line x1="348" y1="66" x2="348" y2="46" />
          <line x1="671" y1="52" x2="671" y2="34" />
          <line x1="1091" y1="50" x2="1091" y2="30" />
          <line x1="1348" y1="56" x2="1348" y2="38" />
        </g>
      </svg>
    </div>
  )
}

export const LandingFooter = () => {
  const { navigateToApp } = useCivic()
  const [activeModal, setActiveModal] = useState(null)
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    if (!activeModal) return

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setActiveModal(null)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeModal])

  const modalData = activeModal ? INFO_MODAL_CONTENT[activeModal] : null

  return (
    <>
      <footer
        id="kontak"
        className="relative overflow-hidden bg-[#0A1F3D] text-white"
      >
        <div
          className="pointer-events-none absolute -top-32 right-0 z-0 h-72 w-72 rounded-full bg-[#1673D1]/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-6 pt-16 lg:px-10 lg:pt-20">

          {/* CTA */}
          <div className="rounded-2xl border border-white/10 bg-gradient-to-r from-[#123563] to-[#0F2A50] p-6 shadow-2xl shadow-black/20 sm:p-8 lg:p-10">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <h2 className="text-2xl font-bold tracking-tight sm:text-[28px]">
                  Mulai Eksplorasi Sekarang
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-white/65 sm:text-[15px]">
                  Pahami infrastruktur di sekitarmu bersama CivicTrace.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigateToApp('map')}
                className="inline-flex items-center justify-center gap-2 self-start whitespace-nowrap rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#102B50] transition-colors hover:bg-[#E8F1FC] md:self-auto"
              >
                Jelajahi Peta
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* FOOTER CONTENT */}
          <div className="grid grid-cols-1 gap-10 py-14 md:grid-cols-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-8 lg:py-16">

            {/* BRAND */}
            <div className="scroll-mt-24 md:col-span-3 lg:col-span-1">
              <CivicLogo variant="dark" size="md" />

              <p className="mt-5 text-sm font-semibold text-[#8FB7E8]">
                One Location, One History.
              </p>

              <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-white/60">
                Platform kecerdasan infrastruktur publik untuk masa depan kota yang lebih baik.
              </p>

              {/* SOCIAL MEDIA */}
              <div className="mt-5 flex items-center gap-2.5">
                {SOCIALS.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    title={label}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/5 text-white/70 transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white"
                  >
                    <Icon />
                  </a>
                ))}
              </div>
            </div>

            {/* NAVIGATION */}
            <LinkColumn title="Navigasi">
              {NAVIGATION.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(event) => {
                      event.preventDefault()
                      scrollToSection(link.id)
                    }}
                    className="text-sm text-white/70 transition-colors hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </LinkColumn>

            {/* FEATURES */}
            <LinkColumn title="Fitur Utama">
              {FEATURE_LINKS.map((link) => (
                <li key={link.tab}>
                  <button
                    type="button"
                    onClick={() => navigateToApp(link.tab)}
                    className="text-left text-sm text-white/70 transition-colors hover:text-white"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </LinkColumn>

            {/* INFORMATION */}
            <LinkColumn title="Informasi">
              {INFORMATION.map((item) => (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => setActiveModal(item.key)}
                    className="text-left text-sm text-white/70 transition-colors hover:text-white"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </LinkColumn>
          </div>

          {/* COPYRIGHT */}
          <div className="relative z-10 flex flex-col gap-2 py-7 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 CivicTrace. All rights reserved.</p>
            <p>Dibangun untuk infrastruktur yang lebih baik.</p>
          </div>
        </div>

        <Skyline />
      </footer>

      {/* INFORMATION MODAL */}
      <AnimatePresence>
        {activeModal && modalData && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#06101f]/60 p-4 backdrop-blur-sm"
            onClick={() => setActiveModal(null)}
            role="presentation"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="footer-info-modal-title"
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, scale: 0.97, y: 8 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.97, y: 8 }
              }
              transition={{ duration: 0.2, ease: 'easeOut' }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-600">
                    Informasi CivicTrace
                  </p>

                  <h2
                    id="footer-info-modal-title"
                    className="mt-1.5 text-lg font-bold text-[#0b1b31]"
                  >
                    {modalData.title}
                  </h2>

                  <p className="mt-0.5 text-xs font-medium text-slate-500">
                    {modalData.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  aria-label="Tutup jendela informasi"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:bg-slate-50 hover:text-[#0b1b31]"
                >
                  <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
                {modalData.paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="ct-btn ct-btn-primary ct-btn-sm"
                >
                  Mengerti
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default LandingFooter
