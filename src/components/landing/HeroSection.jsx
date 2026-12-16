import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { scrollToSection } from './landingUtils';

const TopWaveLeft = () => (
  <svg
    viewBox="0 0 640 320"
    className="h-full w-full"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <path
      d="M0,0 L420,0 Q330,90 250,150 Q150,220 0,180 Z"
      fill="#EEF5FF"
      opacity="0.75"
    />
    <path
      d="M0,0 L360,0 Q290,70 210,120 Q110,175 0,145 Z"
      fill="#DCEBFF"
      opacity="0.55"
    />
    <path
      d="M0,0 L290,0 Q235,55 170,95 Q85,145 0,120 Z"
      fill="#F2F7FF"
      opacity="0.8"
    />
  </svg>
);

const TopWaveRight = () => (
  <svg
    viewBox="0 0 640 320"
    className="h-full w-full"
    preserveAspectRatio="none"
    aria-hidden="true"
    style={{ transform: 'scaleX(-1)' }}
  >
    <path
      d="M0,0 L420,0 Q330,90 250,150 Q150,220 0,180 Z"
      fill="#EEF5FF"
      opacity="0.75"
    />
    <path
      d="M0,0 L360,0 Q290,70 210,120 Q110,175 0,145 Z"
      fill="#DCEBFF"
      opacity="0.55"
    />
    <path
      d="M0,0 L290,0 Q235,55 170,95 Q85,145 0,120 Z"
      fill="#F2F7FF"
      opacity="0.8"
    />
  </svg>
);

const FullSkyline = () => (
  <svg
    viewBox="0 0 1440 260"
    className="h-full w-full"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    {/* Back layer */}
    <g fill="#BFD9F5" opacity="0.45">
      <rect x="0" y="120" width="60" height="140" />
      <rect x="45" y="90" width="70" height="170" />
      <rect x="105" y="130" width="55" height="130" />
      <rect x="150" y="70" width="80" height="190" />
      <rect x="220" y="100" width="60" height="160" />
      <rect x="270" y="125" width="50" height="135" />
      <rect x="310" y="80" width="75" height="180" />
      <rect x="375" y="110" width="60" height="150" />
      <rect x="425" y="60" width="90" height="200" />
      <rect x="505" y="95" width="65" height="165" />
      <rect x="560" y="120" width="55" height="140" />
      <rect x="605" y="75" width="80" height="185" />
      <rect x="675" y="105" width="60" height="155" />
      <rect x="725" y="85" width="70" height="175" />
      <rect x="785" y="115" width="55" height="145" />
      <rect x="830" y="65" width="85" height="195" />
      <rect x="905" y="95" width="60" height="165" />
      <rect x="955" y="120" width="50" height="140" />
      <rect x="995" y="80" width="75" height="180" />
      <rect x="1060" y="105" width="60" height="155" />
      <rect x="1110" y="70" width="85" height="190" />
      <rect x="1185" y="100" width="60" height="160" />
      <rect x="1235" y="125" width="55" height="135" />
      <rect x="1280" y="85" width="75" height="175" />
      <rect x="1345" y="110" width="60" height="150" />
      <rect x="1395" y="95" width="45" height="165" />
    </g>
    {/* Mid layer */}
    <g fill="#C8DEFA" opacity="0.75">
      <rect x="0" y="150" width="50" height="110" />
      <rect x="35" y="110" width="65" height="150" />
      <polygon points="35,110 67.5,78 100,110" />
      <rect x="90" y="135" width="55" height="125" />
      <rect x="135" y="95" width="75" height="165" />
      <rect x="155" y="78" width="35" height="20" />
      <rect x="200" y="120" width="60" height="140" />
      <rect x="250" y="100" width="55" height="160" />
      <rect x="295" y="140" width="50" height="120" />
      <rect x="335" y="85" width="80" height="175" />
      <polygon points="335,85 375,52 415,85" />
      <rect x="405" y="115" width="60" height="145" />
      <rect x="455" y="70" width="90" height="190" />
      <rect x="535" y="105" width="65" height="155" />
      <rect x="590" y="130" width="55" height="130" />
      <rect x="635" y="90" width="75" height="170" />
      <rect x="700" y="115" width="60" height="145" />
      <rect x="750" y="80" width="70" height="180" />
      <polygon points="750,80 785,48 820,80" />
      <rect x="810" y="105" width="55" height="155" />
      <rect x="855" y="65" width="85" height="195" />
      <rect x="930" y="95" width="60" height="165" />
      <rect x="980" y="125" width="50" height="135" />
      <rect x="1020" y="85" width="75" height="175" />
      <rect x="1085" y="110" width="60" height="150" />
      <rect x="1135" y="70" width="85" height="190" />
      <rect x="1210" y="100" width="60" height="160" />
      <rect x="1260" y="125" width="55" height="135" />
      <rect x="1305" y="80" width="80" height="180" />
      <rect x="1375" y="110" width="65" height="150" />
    </g>
    {/* Front layer */}
    <g fill="#C8DEFA" opacity="0.95">
      <rect x="0" y="175" width="45" height="85" />
      <rect x="30" y="140" width="60" height="120" />
      <rect x="80" y="160" width="50" height="100" />
      <rect x="120" y="125" width="70" height="135" />
      <rect x="140" y="108" width="30" height="18" />
      <rect x="180" y="150" width="55" height="110" />
      <rect x="225" y="130" width="60" height="130" />
      <rect x="275" y="170" width="45" height="90" />
      <rect x="310" y="115" width="75" height="145" />
      <rect x="330" y="98" width="35" height="20" />
      <rect x="375" y="145" width="55" height="115" />
      <rect x="420" y="105" width="80" height="155" />
      <rect x="440" y="88" width="40" height="20" />
      <rect x="490" y="135" width="60" height="125" />
      <rect x="540" y="160" width="50" height="100" />
      <rect x="580" y="120" width="70" height="140" />
      <rect x="640" y="145" width="55" height="115" />
      <rect x="685" y="100" width="75" height="160" />
      <rect x="705" y="82" width="35" height="20" />
      <rect x="750" y="130" width="60" height="130" />
      <rect x="795" y="155" width="50" height="105" />
      <rect x="835" y="110" width="80" height="150" />
      <rect x="855" y="92" width="40" height="20" />
      <rect x="905" y="140" width="55" height="120" />
      <rect x="950" y="120" width="65" height="140" />
      <rect x="1005" y="165" width="45" height="95" />
      <rect x="1040" y="115" width="75" height="145" />
      <rect x="1060" y="98" width="35" height="20" />
      <rect x="1105" y="140" width="60" height="120" />
      <rect x="1155" y="105" width="80" height="155" />
      <rect x="1175" y="88" width="40" height="20" />
      <rect x="1225" y="135" width="55" height="125" />
      <rect x="1270" y="160" width="50" height="100" />
      <rect x="1310" y="120" width="70" height="140" />
      <rect x="1370" y="145" width="70" height="115" />
    </g>
    {/* Window details */}
    <g fill="#FFFFFF" opacity="0.5">
      <rect x="45" y="120" width="4" height="6" />
      <rect x="55" y="120" width="4" height="6" />
      <rect x="45" y="136" width="4" height="6" />
      <rect x="55" y="136" width="4" height="6" />
      <rect x="145" y="108" width="5" height="7" />
      <rect x="160" y="108" width="5" height="7" />
      <rect x="175" y="108" width="5" height="7" />
      <rect x="145" y="128" width="5" height="7" />
      <rect x="160" y="128" width="5" height="7" />
      <rect x="175" y="128" width="5" height="7" />
      <rect x="345" y="98" width="4" height="6" />
      <rect x="357" y="98" width="4" height="6" />
      <rect x="369" y="98" width="4" height="6" />
      <rect x="345" y="114" width="4" height="6" />
      <rect x="357" y="114" width="4" height="6" />
      <rect x="369" y="114" width="4" height="6" />
      <rect x="430" y="92" width="5" height="7" />
      <rect x="445" y="92" width="5" height="7" />
      <rect x="460" y="92" width="5" height="7" />
      <rect x="430" y="112" width="5" height="7" />
      <rect x="445" y="112" width="5" height="7" />
      <rect x="460" y="112" width="5" height="7" />
      <rect x="645" y="120" width="4" height="6" />
      <rect x="657" y="120" width="4" height="6" />
      <rect x="645" y="136" width="4" height="6" />
      <rect x="657" y="136" width="4" height="6" />
      <rect x="845" y="98" width="5" height="7" />
      <rect x="860" y="98" width="5" height="7" />
      <rect x="875" y="98" width="5" height="7" />
      <rect x="845" y="118" width="5" height="7" />
      <rect x="860" y="118" width="5" height="7" />
      <rect x="875" y="118" width="5" height="7" />
      <rect x="1050" y="102" width="4" height="6" />
      <rect x="1062" y="102" width="4" height="6" />
      <rect x="1074" y="102" width="4" height="6" />
      <rect x="1050" y="118" width="4" height="6" />
      <rect x="1062" y="118" width="4" height="6" />
      <rect x="1074" y="118" width="4" height="6" />
      <rect x="1165" y="92" width="5" height="7" />
      <rect x="1180" y="92" width="5" height="7" />
      <rect x="1195" y="92" width="5" height="7" />
      <rect x="1165" y="112" width="5" height="7" />
      <rect x="1180" y="112" width="5" height="7" />
      <rect x="1195" y="112" width="5" height="7" />
    </g>
  </svg>
);

export const HeroSection = () => {
  const prefersReducedMotion = useReducedMotion();

  const fadeUp = (delay = 0) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
        };

  const handleExplore = () => scrollToSection('jelajahi-peta');

  return (
    <section
      id="beranda"
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-white pt-16 sm:pt-20"
      style={{
        backgroundImage:
          'radial-gradient(circle at 0% 0%, #EEF5FF 0%, transparent 42%), radial-gradient(circle at 100% 0%, #EEF5FF 0%, transparent 42%), linear-gradient(to bottom, #FFFFFF 0%, #FFFFFF 50%, #F2F7FE 100%)',
        backgroundSize: 'cover',
        backgroundPosition: 'center center',
      }}
    >
      {/* Abstract wave decorations at top corners */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-[260px] w-[52%] max-w-[640px] sm:h-[300px]"
      >
        <TopWaveLeft />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 h-[260px] w-[52%] max-w-[640px] sm:h-[300px]"
      >
        <TopWaveRight />
      </div>

      {/* Full-width city skyline silhouette at bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[230px] w-full sm:h-[270px] lg:h-[310px] [mask-image:linear-gradient(to_top,transparent_0%,black_22%,black_100%)]"
      >
        <FullSkyline />
      </div>

      <div className="ct-container relative z-10 -mt-20 sm:-mt-30 lg:-mt-40">
        <div className="mx-auto flex max-w-6xl flex-col items-center text-center">
          <motion.div {...fadeUp(0)}>
            <span className="inline-flex items-center rounded-full border border-slate-200 bg-white/90 px-4 py-1.5 text-sm font-semibold text-slate-600 shadow-xs">
              Platform Pelaporan Jalan Rusak Kota Banjar Patroman
            </span>
          </motion.div>

          <motion.h1
            {...fadeUp(0.06)}
            className="mt-10 text-[30px] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#0b1b31] sm:text-[38px] lg:whitespace-nowrap lg:text-[clamp(36px,3.9vw,52px)]"
          >
            Satu lokasi, satu riwayat yang{' '}
            <span className="text-blue-500">transparan.</span>
          </motion.h1>

          <motion.p
            {...fadeUp(0.12)}
            className="mt-8 max-w-[850px] text-base leading-relaxed text-[#5b6b80] sm:text-lg"
            style={{ lineHeight: 1.7 }}
          >
            CivicTrace merapikan catatan kondisi, riwayat kerusakan, dan status penanganan
            infrastruktur publik Kota Banjar ke dalam satu alur yang mudah dipahami warga
            maupun pengelola.
          </motion.p>

          <motion.div {...fadeUp(0.18)} className="mt-8">
            <button
              type="button"
              onClick={handleExplore}
              className="inline-flex items-center gap-2 rounded-full bg-[#0b1b31] px-8 py-3.5 text-base font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#142c4e] hover:shadow-md active:translate-y-px"
            >
              Mulai Eksplorasi
              <ArrowRight className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
