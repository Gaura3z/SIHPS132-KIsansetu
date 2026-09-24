import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import { LanguageProvider } from './context/LanguageContext.js';
import { FreightProvider } from './context/FreightContext.js';
import { TopBar } from './components/layout/TopBar.js';
import { Sidebar } from './components/layout/Sidebar.js';
import { MobileNav } from './components/layout/MobileNav.js';
import { BackgroundFreightDock } from './components/transport/BackgroundFreightDock.js';
import { FarmerDashboard } from './components/farmer/FarmerDashboard.js';
import { FarmerAssistantModal } from './components/farmer/FarmerAssistantModal.js';
import { MarketIntelligence } from './components/market/MarketIntelligence.js';
import { NetRealisationMatrix } from './components/market/NetRealisationMatrix.js';
import { LotsView } from './components/farmer/LotsView.js';
import { BuyerDiscoveryView } from './components/farmer/BuyerDiscoveryView.js';
import { OffersView } from './components/farmer/OffersView.js';
import { DealsTrackerView } from './components/farmer/DealsTrackerView.js';
import { FreightCalculatorView } from './components/transport/FreightCalculatorView.js';
import { ScientificStorageView } from './components/storage/ScientificStorageView.js';
import { ProfileView } from './components/farmer/ProfileView.js';
import { FarmerJourneyStepper } from './components/farmer/FarmerJourneyStepper.js';
import { FpoDashboard } from './components/fpo/FpoDashboard.js';
import { BuyerDashboard } from './components/buyer/BuyerDashboard.js';
import { AdminDashboard } from './components/admin/AdminDashboard.js';
import { LogisticsDashboard } from './components/logistics/LogisticsDashboard.js';
import { DisputeGrievanceView } from './components/grievance/DisputeGrievanceView.js';
import { DealHistoryView } from './components/deals/DealHistoryView.js';
import { AgriRideBookingSimulator } from './components/transport/AgriRideBookingSimulator.js';
import { MarketComparisonView } from './components/market/MarketComparisonView.js';
import { DataAuditView } from './components/admin/DataAuditView.js';
import { AuthModal } from './components/auth/AuthModal.js';

const MainLayout: React.FC = () => {
  const { role, activeTab, isAssistantOpen, setIsAssistantOpen, setActiveTab } = useAuth();

  // Ensure scroll is at the top whenever the page or active tab changes
  React.useEffect(() => {
    const scrollUp = () => {
      try {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
        const root = document.getElementById('root');
        if (root) root.scrollTop = 0;
        const anchor = document.getElementById('app-top-anchor');
        if (anchor) anchor.scrollIntoView({ behavior: 'instant', block: 'start' });
      } catch {
        // fallback
      }
    };
    scrollUp();
    requestAnimationFrame(scrollUp);
    const t1 = setTimeout(scrollUp, 50);
    const t2 = setTimeout(scrollUp, 150);
    const t3 = setTimeout(scrollUp, 300);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [activeTab]);

  const renderContent = () => {
    // Universal routes accessible to all stakeholders
    if (activeTab === 'deal-history' || activeTab === 'history') {
      return <DealHistoryView />;
    }

    if (activeTab === 'ride-booking' || activeTab === 'agri-cab') {
      return <AgriRideBookingSimulator />;
    }

    if (activeTab === 'market-comparison' || activeTab === 'comparison') {
      return <MarketComparisonView />;
    }

    if (activeTab === 'data-audit' || activeTab === 'audit' || activeTab === 'audit-ledger') {
      return <DataAuditView />;
    }

    // Role-specific primary portals
    if (role === 'FPO') {
      if (activeTab === 'market') return <MarketIntelligence />;
      if (activeTab === 'recommendations' || activeTab === 'net-realisation') return <NetRealisationMatrix />;
      if (activeTab === 'transport') return <FreightCalculatorView />;
      if (activeTab === 'storage') return <ScientificStorageView />;
      if (activeTab === 'deals') return <DealsTrackerView />;
      if (activeTab === 'grievance') return <DisputeGrievanceView />;
      return <FpoDashboard />;
    }

    if (role === 'BUYER') {
      if (activeTab === 'market') return <MarketIntelligence />;
      if (activeTab === 'deals') return <DealsTrackerView />;
      if (activeTab === 'grievance') return <DisputeGrievanceView />;
      return <BuyerDashboard />;
    }

    if (role === 'LOGISTICS') {
      if (activeTab === 'transport') return <FreightCalculatorView />;
      if (activeTab === 'deals') return <DealsTrackerView />;
      if (activeTab === 'grievance') return <DisputeGrievanceView />;
      return <LogisticsDashboard />;
    }

    if (role === 'ADMIN') {
      if (activeTab === 'market') return <MarketIntelligence />;
      if (activeTab === 'deals') return <DealsTrackerView />;
      if (activeTab === 'grievance') return <DisputeGrievanceView />;
      return <AdminDashboard />;
    }

    // Farmer view switches
    switch (activeTab) {
      case 'market':
        return <MarketIntelligence />;
      case 'recommendations':
      case 'net-realisation':
        return <NetRealisationMatrix />;
      case 'lots':
        return <LotsView />;
      case 'matches':
        return <BuyerDiscoveryView />;
      case 'offers':
        return <OffersView />;
      case 'deals':
        return <DealsTrackerView />;
      case 'grievance':
        return <DisputeGrievanceView />;
      case 'transport':
        return <FreightCalculatorView />;
      case 'storage':
        return <ScientificStorageView />;
      case 'profile':
        return <ProfileView />;
      case 'dashboard':
      default:
        return <FarmerDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col selection:bg-emerald-100 selection:text-emerald-900">
      <div id="app-top-anchor" className="h-0 w-0 pointer-events-none" aria-hidden="true" />
      <TopBar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-6 gap-6">
        {/* Desktop / Tablet Sidebar */}
        <Sidebar />

        {/* Dynamic Main Workspace Container */}
        <main className="flex-1 min-w-0 pb-20 md:pb-6">
          {role === 'FARMER' && <FarmerJourneyStepper />}
          {renderContent()}
        </main>
      </div>

      {/* Persistent Mobile Bottom Navigation */}
      <MobileNav />

      {/* Floating Gemini Voice / Chat Assistant Modal */}
      <FarmerAssistantModal
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        onNavigateToRecommendations={() => setActiveTab('recommendations')}
      />

      {/* Multi-Stakeholder Registration & Login Modal */}
      <AuthModal />

      {/* Floating Background Freight Engine Indicator & Quick Switcher */}
      <BackgroundFreightDock />
    </div>
  );
};

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <FreightProvider>
          <MainLayout />
        </FreightProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
