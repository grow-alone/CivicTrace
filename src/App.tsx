import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCivic } from './context/CivicContext';
import { LandingPage } from './components/landing/LandingPage';
import { DashboardLayout } from './components/dashboard/DashboardLayout';
import { OverviewView } from './components/dashboard/OverviewView';
import { InfrastructureMapView } from './components/dashboard/InfrastructureMapView';
import { InfrastructureDetailView } from './components/dashboard/InfrastructureDetailView';
import { DocumentationView } from './components/dashboard/DocumentationView';
import { AnalyticsView } from './components/dashboard/AnalyticsView';
import { ReportsView } from './components/dashboard/ReportsView';
import { SettingsView } from './components/dashboard/SettingsView';

export default function App() {
  const { activeView, activeTab } = useCivic();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeView, activeTab]);

  const transition = shouldReduceMotion
    ? { duration: 0.01 }
    : { duration: 0.18, ease: [0.22, 1, 0.36, 1] as const };

  const initialMotion = shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 };
  const animateMotion = shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 };
  const exitMotion = shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewView />;
      case 'map':
        return <InfrastructureMapView />;
      case 'detail':
        return <InfrastructureDetailView />;
      case 'documentation':
        return <DocumentationView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'reports':
        return <ReportsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <OverviewView />;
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
      ) : (
        <motion.div
          key="view-app"
          initial={initialMotion}
          animate={animateMotion}
          exit={exitMotion}
          transition={transition}
        >
          <DashboardLayout>
            <AnimatePresence mode="wait">
              <motion.div
                key={`tab-${activeTab}`}
                initial={initialMotion}
                animate={animateMotion}
                exit={exitMotion}
                transition={transition}
              >
                {renderActiveTab()}
              </motion.div>
            </AnimatePresence>
          </DashboardLayout>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
