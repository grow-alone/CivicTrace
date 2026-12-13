import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { LandingNavbar } from './LandingNavbar';
import { HeroSection } from './HeroSection';
import { FeaturesSection } from './FeaturesSection';
import { MapExplorerSection } from './MapExplorerSection';
import { AboutAndFaqSection } from './AboutAndFaqSection';
import { LandingFooter } from './LandingFooter';

interface ScrollRevealProps {
  children: React.ReactNode;
}

/**
 * Lightweight GPU-only scroll reveal (opacity + translateY) without unmounting heavy
 * Leaflet maps mid-scroll, eliminating layout shift and scroll jank.
 */
const ScrollReveal: React.FC<ScrollRevealProps> = ({ children }) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <>{children}</>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
};

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F5F8FC] text-[#0E2642] overflow-x-clip">
      <a
        href="#beranda"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#0E2642] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Lewati ke konten utama
      </a>

      <LandingNavbar />

      <main>
        <HeroSection />

        <ScrollReveal>
          <FeaturesSection />
        </ScrollReveal>

        <ScrollReveal>
          <MapExplorerSection />
        </ScrollReveal>

        <ScrollReveal>
          <AboutAndFaqSection />
        </ScrollReveal>
      </main>

      <ScrollReveal>
        <LandingFooter />
      </ScrollReveal>
    </div>
  );
};

export default LandingPage;
