import React from 'react';
import { LayoutDashboard, TrendingUp, Scale, PackageCheck, FileCheck2, Mic } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';

export const MobileNav: React.FC = () => {
  const { activeTab, setActiveTab, setAssistantModalOpen, role } = useAuth();

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-slate-200 z-40 px-2 py-1.5 flex items-center justify-around text-[10px] font-medium text-slate-600">
      <button
        onClick={() => setActiveTab('dashboard')}
        className={`flex flex-col items-center gap-1 p-1 ${
          activeTab === 'dashboard' ? 'text-emerald-700 font-bold' : ''
        }`}
      >
        <LayoutDashboard className="w-5 h-5" />
        <span>Home</span>
      </button>

      <button
        onClick={() => setActiveTab('market')}
        className={`flex flex-col items-center gap-1 p-1 ${
          activeTab === 'market' ? 'text-emerald-700 font-bold' : ''
        }`}
      >
        <TrendingUp className="w-5 h-5" />
        <span>Mandi</span>
      </button>

      {/* Center Voice AI Button */}
      <button
        onClick={() => setAssistantModalOpen(true)}
        className="flex flex-col items-center gap-1 -mt-5 bg-emerald-700 text-white rounded-full p-2.5 shadow-lg border-2 border-white ring-2 ring-emerald-600/30"
      >
        <Mic className="w-5 h-5 animate-pulse" />
      </button>

      <button
        onClick={() => setActiveTab(role === 'FARMER' ? 'net-realisation' : 'deals')}
        className={`flex flex-col items-center gap-1 p-1 ${
          activeTab === 'net-realisation' || activeTab === 'deals' ? 'text-emerald-700 font-bold' : ''
        }`}
      >
        <Scale className="w-5 h-5" />
        <span>{role === 'FARMER' ? 'Net Profit' : 'Deals'}</span>
      </button>

      <button
        onClick={() => setActiveTab(role === 'FARMER' ? 'lots' : 'dashboard')}
        className={`flex flex-col items-center gap-1 p-1 ${
          activeTab === 'lots' ? 'text-emerald-700 font-bold' : ''
        }`}
      >
        <PackageCheck className="w-5 h-5" />
        <span>{role === 'FARMER' ? 'Lots' : 'More'}</span>
      </button>
    </div>
  );
};
