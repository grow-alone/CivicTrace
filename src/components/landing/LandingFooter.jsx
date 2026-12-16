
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
  { label: 'Laporan', tab: 'citizen-reports' },
]

const INFORMATION = [
  { key: 'prototype', label: 'Tentang Prototype' },
  { key: 'referensi', label: 'Sumber Referensi' },
  { key: 'batasan', label: 'Batasan Data Demo' },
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
    <div
      className="pointer-events-none relative -mt-4 h-[148px] w-full select-none overflow-hidden sm:h-[172px] lg:h-[196px]"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 200"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="block h-full w-full"
      >
        <defs>
          <linearGradient id="banjarFooterHillsFar" x1="720" y1="54" x2="720" y2="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#173E75" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#0A1F3D" stopOpacity="0.06" />
          </linearGradient>
          <linearGradient id="banjarFooterHillsNear" x1="720" y1="88" x2="720" y2="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#14376A" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#0B2243" stopOpacity="0.24" />
          </linearGradient>
          <linearGradient id="banjarFooterBottomFade" x1="720" y1="138" x2="720" y2="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#081A35" stopOpacity="0" />
            <stop offset="68%" stopColor="#081A35" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#07162D" stopOpacity="0.96" />
          </linearGradient>
        </defs>

        {/* ==================== LAYER 1: DISTANT PRIANGAN TIMUR HILLS ==================== */}
        <path
          d="M0 146C95 112 185 88 292 104C392 119 462 72 574 86C666 98 730 118 836 96C948 72 1038 56 1158 84C1252 106 1344 82 1440 108V200H0V146Z"
          fill="url(#banjarFooterHillsFar)"
        />
        <path
          d="M0 158C128 130 236 120 356 138C478 156 568 118 690 130C810 142 918 110 1044 126C1162 141 1296 116 1440 138V200H0V158Z"
          fill="url(#banjarFooterHillsNear)"
        />

        {/* ==================== LAYER 2A: LEFT CIVIC BUILDINGS & PENDOPO (x: 0–248) ==================== */}
        <g>
          {/* Low-rise urban silhouette & Sundanese pitched roofs */}
          <path
            d="M0 200V142H34V128L56 114L78 128V142H96V122H128V140H142V116L178 96L214 116V140H234V200H0Z"
            fill="#12325F"
          />
          {/* Pendopo / Balai Kota tiered roof accent */}
          <path
            d="M138 118L178 94L218 118M152 106L178 88L204 106"
            stroke="#FFFFFF"
            strokeOpacity="0.2"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Subtle architectural window slits */}
          <g fill="#FFFFFF" fillOpacity="0.16">
            <rect x="44" y="136" width="5" height="9" rx="1" />
            <rect x="54" y="136" width="5" height="9" rx="1" />
            <rect x="64" y="136" width="5" height="9" rx="1" />
            <rect x="104" y="130" width="4" height="10" rx="1" />
            <rect x="112" y="130" width="4" height="10" rx="1" />
            <rect x="120" y="130" width="4" height="10" rx="1" />
            <rect x="156" y="126" width="6" height="14" rx="1" />
            <rect x="168" y="126" width="6" height="14" rx="1" />
            <rect x="182" y="126" width="6" height="14" rx="1" />
            <rect x="194" y="126" width="6" height="14" rx="1" />
          </g>
        </g>

        {/* ==================== LAYER 2B: JEMBATAN CITANDUY ARCH BRIDGE (x: 248–524) ==================== */}
        <g>
          {/* Bridge deck & structural piers */}
          <rect x="246" y="148" width="278" height="6" fill="#163C73" />
          <rect x="278" y="154" width="12" height="46" fill="#12325F" />
          <rect x="382" y="154" width="14" height="46" fill="#12325F" />
          <rect x="484" y="154" width="12" height="46" fill="#12325F" />

          {/* Steel parabolic arch & Warren truss diagonals */}
          <g stroke="#FFFFFF" strokeOpacity="0.22" strokeLinecap="round" strokeLinejoin="round">
            <path d="M276 148Q388 84 500 148" strokeWidth="2.4" />
            <path d="M290 148Q388 94 486 148" strokeWidth="1.2" strokeOpacity="0.16" />
            <line x1="248" y1="148" x2="522" y2="148" strokeWidth="1.4" />
            {/* Vertical hangers & truss struts */}
            <line x1="312" y1="130" x2="312" y2="148" strokeWidth="1" />
            <line x1="336" y1="118" x2="336" y2="148" strokeWidth="1" />
            <line x1="362" y1="110" x2="362" y2="148" strokeWidth="1" />
            <line x1="388" y1="107" x2="388" y2="148" strokeWidth="1.1" />
            <line x1="414" y1="110" x2="414" y2="148" strokeWidth="1" />
            <line x1="440" y1="118" x2="440" y2="148" strokeWidth="1" />
            <line x1="464" y1="130" x2="464" y2="148" strokeWidth="1" />
            {/* Cross-bracing */}
            <path
              d="M294 148L312 130L336 148L362 110L388 148L414 110L440 148L464 130L482 148"
              strokeWidth="0.9"
              strokeOpacity="0.14"
            />
          </g>

          {/* Subtle river ripples under Jembatan Citanduy */}
          <g stroke="#FFFFFF" strokeOpacity="0.12" strokeWidth="1" strokeLinecap="round">
            <line x1="306" y1="168" x2="354" y2="168" />
            <line x1="322" y1="175" x2="372" y2="175" />
            <line x1="410" y1="170" x2="466" y2="170" />
            <line x1="426" y1="178" x2="474" y2="178" />
          </g>
        </g>

        {/* ==================== LAYER 2C: CENTERPIECE GERBANG KOTA BANJAR (x: 564–876) ==================== */}
        <g>
          {/* Surrounding treeline canopy behind the gateway */}
          <path
            d="M524 166C534 150 550 148 560 158C570 144 588 144 598 156H842C852 144 870 144 880 158C890 148 906 150 916 166V200H524V166Z"
            fill="#102C55"
          />

          {/* Parabolic steel truss arch spanning between pillars */}
          <g stroke="#FFFFFF" strokeOpacity="0.28" strokeLinecap="round" strokeLinejoin="round">
            <path d="M626 98Q720 46 814 98" strokeWidth="2.4" />
            <path d="M626 110Q720 58 814 110" strokeWidth="1.8" />
            {/* Warren truss bracing left & right */}
            <path
              d="M632 106L642 90L652 99L662 82L672 91L682 76"
              strokeWidth="1.1"
              strokeOpacity="0.22"
            />
            <path
              d="M808 106L798 90L788 99L778 82L768 91L758 76"
              strokeWidth="1.1"
              strokeOpacity="0.22"
            />
            {/* Ornamental upper truss crown + 3 slender finials */}
            <g strokeOpacity="0.24" strokeWidth="1.1">
              <line x1="684" y1="36" x2="684" y2="62" />
              <line x1="720" y1="30" x2="720" y2="58" />
              <line x1="756" y1="36" x2="756" y2="62" />
              <line x1="680" y1="46" x2="760" y2="46" />
              <line x1="680" y1="53" x2="760" y2="53" />
              <line x1="696" y1="46" x2="696" y2="58" />
              <line x1="708" y1="46" x2="708" y2="58" />
              <line x1="732" y1="46" x2="732" y2="58" />
              <line x1="744" y1="46" x2="744" y2="58" />
            </g>
          </g>

          {/* Opaque backing behind signboards so truss lines never cut through text */}
          <rect x="687" y="56" width="66" height="10" rx="1.5" fill="#0B2142" />
          <rect x="676" y="69" width="88" height="18" rx="2" fill="#0B2142" />

          {/* Upper signboard ("SELAMAT DATANG") */}
          <rect
            x="687"
            y="56"
            width="66"
            height="10"
            rx="1.5"
            fill="#163E76"
            stroke="#FFFFFF"
            strokeOpacity="0.34"
            strokeWidth="1"
          />
          <text
            x="720"
            y="63.2"
            textAnchor="middle"
            fill="#FFFFFF"
            fillOpacity="0.56"
            fontSize="5.6"
            fontWeight="700"
            letterSpacing="0.85"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            SELAMAT DATANG
          </text>

          {/* Main signboard ("KOTA BANJAR") */}
          <rect
            x="676"
            y="69"
            width="88"
            height="18"
            rx="2"
            fill="#18437E"
            stroke="#FFFFFF"
            strokeOpacity="0.42"
            strokeWidth="1.1"
          />
          <text
            x="720"
            y="81"
            textAnchor="middle"
            fill="#FFFFFF"
            fillOpacity="0.78"
            fontSize="9.2"
            fontWeight="800"
            letterSpacing="1.1"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            KOTA BANJAR
          </text>

          {/* Left Monumental Pillar */}
          <g>
            <path d="M578 58L624 40L627 50L620 64H583L578 58Z" fill="#18447E" />
            <path d="M578 58C594 53 609 47 624 40" stroke="#FFFFFF" strokeOpacity="0.34" strokeWidth="1.2" />
            <rect x="588" y="64" width="32" height="24" fill="#14396B" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1" />
            {/* Crest emblem diamond */}
            <path d="M604 70L610 76L604 82L598 76Z" fill="#FFFFFF" fillOpacity="0.22" />
            <rect x="583" y="88" width="42" height="8" rx="1" fill="#194682" />
            <rect x="587" y="96" width="34" height="66" fill="#123361" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="1" />
            <rect x="581" y="162" width="46" height="38" fill="#102C55" />
            <line x1="596" y1="102" x2="596" y2="156" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="1" />
            <line x1="612" y1="102" x2="612" y2="156" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="1" />
          </g>

          {/* Right Monumental Pillar */}
          <g>
            <path d="M862 58L816 40L813 50L820 64H857L862 58Z" fill="#18447E" />
            <path d="M862 58C846 53 831 47 816 40" stroke="#FFFFFF" strokeOpacity="0.34" strokeWidth="1.2" />
            <rect x="820" y="64" width="32" height="24" fill="#14396B" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1" />
            <path d="M836 70L842 76L836 82L830 76Z" fill="#FFFFFF" fillOpacity="0.22" />
            <rect x="815" y="88" width="42" height="8" rx="1" fill="#194682" />
            <rect x="819" y="96" width="34" height="66" fill="#123361" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="1" />
            <rect x="813" y="162" width="46" height="38" fill="#102C55" />
            <line x1="828" y1="102" x2="828" y2="156" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="1" />
            <line x1="844" y1="102" x2="844" y2="156" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="1" />
          </g>
        </g>

        {/* ==================== LAYER 2D: MASJID AGUNG & TUGU ALUN-ALUN BANJAR (x: 924–1186) ==================== */}
        <g>
          {/* Masjid Agung main hall & stepped dome */}
          <rect x="944" y="128" width="110" height="72" fill="#133566" />
          <path
            d="M962 128C962 104 980 88 999 88C1018 88 1036 104 1036 128H962Z"
            fill="#163E76"
            stroke="#FFFFFF"
            strokeOpacity="0.24"
            strokeWidth="1.1"
          />
          <line x1="999" y1="74" x2="999" y2="88" stroke="#FFFFFF" strokeOpacity="0.34" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="999" cy="72" r="2.2" fill="#FFFFFF" fillOpacity="0.34" />

          {/* Left & Right slender minarets */}
          <rect x="932" y="92" width="12" height="108" fill="#14396B" />
          <path d="M932 92C932 84 944 84 944 92H932Z" fill="#1A4989" />
          <line x1="938" y1="76" x2="938" y2="86" stroke="#FFFFFF" strokeOpacity="0.28" strokeWidth="1.1" />

          <rect x="1054" y="92" width="12" height="108" fill="#14396B" />
          <path d="M1054 92C1054 84 1066 84 1066 92H1054Z" fill="#1A4989" />
          <line x1="1060" y1="76" x2="1060" y2="86" stroke="#FFFFFF" strokeOpacity="0.28" strokeWidth="1.1" />

          {/* Arched facade gallery windows */}
          <g fill="#FFFFFF" fillOpacity="0.16">
            <path d="M960 156V142A5 5 0 0 1 970 142V156H960Z" />
            <path d="M978 156V142A5 5 0 0 1 988 142V156H978Z" />
            <path d="M994 156V139A5 5 0 0 1 1004 139V156H994Z" />
            <path d="M1010 156V142A5 5 0 0 1 1020 142V156H1010Z" />
            <path d="M1028 156V142A5 5 0 0 1 1038 142V156H1028Z" />
          </g>

          {/* Tugu Alun-Alun Banjar Monument */}
          <g>
            <path d="M1118 164L1127 78L1136 164H1118Z" fill="#17407A" stroke="#FFFFFF" strokeOpacity="0.24" strokeWidth="1" />
            <line x1="1127" y1="68" x2="1127" y2="78" stroke="#FFFFFF" strokeOpacity="0.34" strokeWidth="1.3" strokeLinecap="round" />
            <rect x="1108" y="164" width="38" height="8" rx="1" fill="#14396B" />
            <rect x="1100" y="172" width="54" height="28" fill="#102C55" />
          </g>
        </g>

        {/* ==================== LAYER 2E: RIGHT CIVIC QUARTER & STREETLAMPS (x: 1186–1440) ==================== */}
        <g>
          <path
            d="M1186 200V146H1218V122H1258V138H1282V112H1324V132H1350V118L1376 104L1402 118V138H1440V200H1186Z"
            fill="#12325F"
          />
          {/* Subtle office/facility windows */}
          <g fill="#FFFFFF" fillOpacity="0.16">
            <rect x="1226" y="130" width="6" height="8" rx="1" />
            <rect x="1236" y="130" width="6" height="8" rx="1" />
            <rect x="1246" y="130" width="6" height="8" rx="1" />
            <rect x="1290" y="122" width="6" height="10" rx="1" />
            <rect x="1300" y="122" width="6" height="10" rx="1" />
            <rect x="1310" y="122" width="6" height="10" rx="1" />
            <rect x="1364" y="126" width="5" height="9" rx="1" />
            <rect x="1374" y="126" width="5" height="9" rx="1" />
            <rect x="1384" y="126" width="5" height="9" rx="1" />
          </g>
        </g>

        {/* ==================== LAYER 3: PUBLIC STREETLAMPS & HORIZON DATUM ==================== */}
        <g stroke="#FFFFFF" strokeOpacity="0.24" strokeWidth="1.1" strokeLinecap="round">
          {/* Streetlamp posts along corridor */}
          <path d="M226 164V134H232" />
          <path d="M542 164V134H548" />
          <path d="M902 164V134H896" />
          <path d="M1176 164V134H1170" />
        </g>
        <g fill="#93C5FD" fillOpacity="0.55">
          <circle cx="232" cy="135" r="1.8" />
          <circle cx="548" cy="135" r="1.8" />
          <circle cx="896" cy="135" r="1.8" />
          <circle cx="1170" cy="135" r="1.8" />
        </g>

        {/* Architectural baseline datum */}
        <line x1="0" y1="164" x2="1440" y2="164" stroke="#FFFFFF" strokeOpacity="0.12" strokeWidth="1" />

        {/* Soft bottom gradient fade so copyright row stays crisp and readable */}
        <rect x="0" y="138" width="1440" height="62" fill="url(#banjarFooterBottomFade)" />
      </svg>
    </div>
  )
}

export const LandingFooter = () => {
  const { activeView, navigateToApp, navigateToLanding } = useCivic()
  const [activeModal, setActiveModal] = useState(null)
  const prefersReducedMotion = useReducedMotion()

  const handleFooterSection = (sectionId) => {
    if (activeView !== 'landing') {
      navigateToLanding()
      window.setTimeout(() => scrollToSection(sectionId), 160)
      return
    }
    scrollToSection(sectionId)
  }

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

        <div className="ct-container relative z-10 pt-16 lg:pt-20">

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
          <div className="grid grid-cols-1 gap-10 py-14 md:grid-cols-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr] lg:gap-8 lg:py-16">

            {/* BRAND */}
            <div className="scroll-mt-24 md:col-span-3 lg:col-span-1">
              <CivicLogo variant="dark" size="md" />

              <p className="mt-5 text-sm font-semibold text-[#8FB7E8]">
                One Location, One History.
              </p>

              <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-white/60">
                Platform kecerdasan infrastruktur publik untuk masa depan kota yang lebih baik.
              </p>

            </div>

            {/* NAVIGATION */}
            <LinkColumn title="Navigasi">
              {NAVIGATION.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(event) => {
                      event.preventDefault()
                      handleFooterSection(link.id)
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

            {/* CREDITS */}
            <LinkColumn title="Dibuat Oleh">
              <li className="text-sm text-white/70">Salsa Sabila.H</li>
              <li className="text-sm text-white/70">Faith Haziq S.C</li>
              <li className="text-sm text-white/70">Hadziq Nadhiril A.H</li>
            </LinkColumn>
          </div>
        </div>

        {/* Detailed Kota Banjar Architectural Panorama */}
        <Skyline />

        {/* COPYRIGHT */}
        <div className="relative z-10 border-t border-white/10 bg-[#07162D]">
          <div className="ct-container flex flex-col gap-2 py-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 CivicTrace. All rights reserved.</p>
            <p>Dibangun untuk infrastruktur Kota Banjar yang lebih baik.</p>
          </div>
        </div>
      </footer>

      {/* INFORMATION MODAL */}
      <AnimatePresence>
        {activeModal && modalData && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#06101f]/65 p-4"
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
