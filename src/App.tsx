import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import { LanguageProvider } from './context/LanguageContext.js';
import { TopBar } from './components/layout/TopBar.js';
import { Sidebar } from './components/layout/Sidebar.js';
import { MobileNav } from './components/layout/MobileNav.js';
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

const MainLayout: React.FC = () => {
  const { role, activeTab, isAssistantOpen, setIsAssistantOpen, setActiveTab } = useAuth();

  const renderContent = () => {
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
      <TopBar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-6 gap-6">
        {/* Desktop / Tablet Sidebar */}
        <Sidebar />

        {/* Dynamic Main Workspace Container */}
        <main className="flex-1 min-w-0 pb-20 md:pb-6">
          <FarmerJourneyStepper />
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
    </div>
  );
};

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <MainLayout />
      </AuthProvider>
    </LanguageProvider>
  );
}
