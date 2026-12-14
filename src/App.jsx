import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ClipboardList, MapPin, Plus, Send } from 'lucide-react';
import { useCivic } from './context/CivicContext';
import { LandingPage } from './components/landing/LandingPage';
import { LoginPage } from './components/auth/LoginPage';
import { DashboardLayout } from './components/dashboard/DashboardLayout';
import { AdminOverviewView } from './components/dashboard/AdminOverviewView';
import { AdminReportsView } from './components/dashboard/AdminReportsView';
import { InfrastructureMapView } from './components/dashboard/InfrastructureMapView';
import { InfrastructureDetailView } from './components/dashboard/InfrastructureDetailView';
import { SettingsView } from './components/dashboard/SettingsView';
import { CitizenHeroBanner } from './components/dashboard/CitizenHeroBanner';
import { CitizenReportFormView } from './components/dashboard/CitizenReportFormView';
import { CitizenMyReportsView } from './components/dashboard/CitizenMyReportsView';
import { CitizenProofView } from './components/dashboard/CitizenProofView';
import { LoginRequiredGate } from './components/dashboard/LoginRequiredGate';

const BANNER_TABS = new Set(['report-form', 'my-reports', 'proof', 'reports', 'map', 'overview']);

export default function App() {
  const { activeView, activeTab, accessMode, setActiveTab, navigateToLogin } = useCivic();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeView, activeTab]);

  const transition = shouldReduceMotion
    ? { duration: 0.01 }
    : { duration: 0.18, ease: [0.22, 1, 0.36, 1] };
  const initialMotion = shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 };
  const animateMotion = shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 };
  const exitMotion = shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 };

  const isGuestGated = accessMode === 'guest' && activeTab !== 'proof';
  const showSharedBanner = !isGuestGated && BANNER_TABS.has(activeTab);

  const getBannerProps = () => {
    // Admin Mode banners (exact same width, height & wide Kota Banjar arch as Citizen Mode)
    if (accessMode === 'admin') {
      if (activeTab === 'map') {
        return {
          title: 'Peta Infrastruktur Kota Banjar',
          subtitle:
            'Pantau sebaran titik kerusakan dan progres penanganan di seluruh kecamatan Kota Banjar.',
          ctaLabel: 'Kelola Laporan',
          ctaIcon: ClipboardList,
          onCtaClick: () => setActiveTab('reports'),
        };
      }
      if (activeTab === 'proof') {
        return {
          title: 'Bukti Penanganan Selesai',
          subtitle:
            'Dokumentasi sebelum dan sesudah perbaikan yang telah diselesaikan dan dipublikasikan untuk warga.',
          ctaLabel: 'Kelola Laporan',
          ctaIcon: ClipboardList,
          onCtaClick: () => setActiveTab('reports'),
        };
      }
      if (activeTab === 'overview') {
        return {
          title: 'Ringkasan & Statistik',
          subtitle:
            'Ikhtisar laporan warga, sebaran kerusakan per kecamatan, dan titik berulang prioritas di Kota Banjar.',
          ctaLabel: 'Kelola Laporan',
          ctaIcon: ClipboardList,
          onCtaClick: () => setActiveTab('reports'),
        };
      }
      return {
        title: 'Kelola Laporan Warga',
        subtitle:
          'Verifikasi laporan masuk, tambahkan laporan tindak lanjut petugas, atau hapus laporan tidak valid dengan alasan jelas.',
        ctaLabel: 'Lihat Peta Infrastruktur',
        ctaIcon: MapPin,
        onCtaClick: () => setActiveTab('map'),
      };
    }

    // Citizen Mode banners
    if (activeTab === 'my-reports') {
      return {
        title: 'Status Laporan Saya',
        subtitle:
          'Pantau perkembangan setiap laporan kerusakan yang telah Anda kirim secara real-time.',
        ctaLabel: 'Buat Laporan Baru',
        ctaIcon: Plus,
        onCtaClick: () => setActiveTab('report-form'),
      };
    }
    if (activeTab === 'proof') {
      return {
        title: 'Bukti Penanganan',
        subtitle:
          'Dokumentasi sebelum dan sesudah perbaikan infrastruktur yang telah selesai dikerjakan di Kota Banjar.',
        ctaLabel: accessMode === 'guest' ? 'Login untuk Melapor' : 'Buat Laporan Baru',
        ctaIcon: Plus,
        onCtaClick:
          accessMode === 'guest' ? navigateToLogin : () => setActiveTab('report-form'),
      };
    }
    return {
      title: 'Lapor Kerusakan Infrastruktur',
      subtitle:
        'Laporkan kerusakan jalan, jembatan, drainase, lampu jalan, atau trotoar di wilayah Kota Banjar dengan mudah dan cepat.',
      ctaLabel: 'Mulai Lapor Sekarang',
      ctaIcon: Send,
      onCtaClick: () => {
        document.getElementById('citizen-report-form')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
        window.setTimeout(() => document.getElementById('cf-loc')?.focus(), 300);
      },
    };
  };

  const renderActiveTab = () => {
    if (isGuestGated) {
      return <LoginRequiredGate feature={activeTab === 'my-reports' ? 'my-reports' : 'report'} />;
    }
    switch (activeTab) {
      case 'report-form':
        return <CitizenReportFormView />;
      case 'my-reports':
        return <CitizenMyReportsView />;
      case 'proof':
        return <CitizenProofView />;
      case 'reports':
        return <AdminReportsView />;
      case 'overview':
        return <AdminOverviewView />;
      case 'map':
        return <InfrastructureMapView />;
      case 'detail':
        return <InfrastructureDetailView />;
      case 'settings':
        return <SettingsView />;
      default:
        return accessMode === 'admin' ? <AdminReportsView /> : <CitizenReportFormView />;
    }
  };

  return (
    <AnimatePresence mode="wait">
      {activeView === 'landing' ? (
        <motion.div
          key="view-landing"
          initial={initialMotion}
          animate={animateMotion}
          exit={exitMotion}
          transition={transition}
        >
          <LandingPage />
        </motion.div>
      ) : activeView === 'login' ? (
        <motion.div
          key="view-login"
          initial={initialMotion}
          animate={animateMotion}
          exit={exitMotion}
          transition={transition}
        >
          <LoginPage />
        </motion.div>
      ) : (
        <motion.div
          key="view-app"
          initial={initialMotion}
          animate={animateMotion}
          exit={exitMotion}
          transition={transition}
        >
          <DashboardLayout>
            {showSharedBanner ? (
              <div className="w-full space-y-5">
                {/* Persistent identical top banner across both Citizen & Admin tabs */}
                <CitizenHeroBanner {...getBannerProps()} />

                {/* Smooth content-only transition below the locked top banner */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`tab-${accessMode}-${activeTab}`}
                    initial={initialMotion}
                    animate={animateMotion}
                    exit={exitMotion}
                    transition={transition}
                  >
                    {renderActiveTab()}
                  </motion.div>
                </AnimatePresence>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={`tab-${accessMode}-${activeTab}`}
                  initial={initialMotion}
                  animate={animateMotion}
                  exit={exitMotion}
                  transition={transition}
                >
                  {renderActiveTab()}
                </motion.div>
              </AnimatePresence>
            )}
          </DashboardLayout>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
