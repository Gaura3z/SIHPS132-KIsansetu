import React from 'react';
import { LayoutDashboard, TrendingUp, Scale, PackageCheck, Mic } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';

export const MobileNav: React.FC = () => {
  const { activeTab, setActiveTab, setAssistantModalOpen, role } = useAuth();
  const { language } = useLanguage();

  const getHomeLabel = () => {
    if (role === 'FARMER') return language === 'mr' ? 'मुख्य पृष्ठ' : 'Home';
    return language === 'mr' ? 'कक्षा' : 'Desk';
  };

  const getStep1Label = () => {
    if (role === 'FARMER') return language === 'mr' ? '१. बाजारभाव' : '1. Mandi';
    return language === 'mr' ? 'बाजारभाव' : 'Mandi';
  };

  const getStep2Label = () => {
    if (role === 'FARMER') return language === 'mr' ? '२. निव्वळ नफा' : '2. Profit';
    return language === 'mr' ? 'सौदे' : 'Deals';
  };

  const getStep3Label = () => {
    if (role === 'FARMER') return language === 'mr' ? '३-४. विक्री/सौदा' : '3-4. Sell';
    return language === 'mr' ? 'अधिक' : 'More';
  };

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-slate-200 z-40 px-2 py-1.5 flex items-center justify-around text-[10px] font-medium text-slate-600">
      <button
        onClick={() => setActiveTab('dashboard')}
        className={`flex flex-col items-center gap-0.5 p-1 cursor-pointer ${
          activeTab === 'dashboard' ? 'text-emerald-700 font-bold' : ''
        }`}
      >
        <LayoutDashboard className="w-5 h-5" />
        <span>{getHomeLabel()}</span>
      </button>

      <button
        onClick={() => setActiveTab('market')}
        className={`flex flex-col items-center gap-0.5 p-1 cursor-pointer ${
          activeTab === 'market' ? 'text-emerald-700 font-bold' : ''
        }`}
      >
        <TrendingUp className="w-5 h-5" />
        <span>{getStep1Label()}</span>
      </button>

      {/* Center Voice AI Button */}
      <button
        onClick={() => setAssistantModalOpen(true)}
        className="flex flex-col items-center gap-0.5 -mt-5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-full p-2.5 shadow-lg border-2 border-white ring-2 ring-emerald-600/30 transition-transform active:scale-95 cursor-pointer"
        title={language === 'mr' ? 'ध्वनी सहाय्यक AI' : 'Voice AI Assistant'}
      >
        <Mic className="w-5 h-5 animate-pulse" />
      </button>

      <button
        onClick={() => setActiveTab(role === 'FARMER' ? 'net-realisation' : 'deals')}
        className={`flex flex-col items-center gap-0.5 p-1 cursor-pointer ${
          activeTab === 'net-realisation' || activeTab === 'recommendations'
            ? 'text-emerald-700 font-bold'
            : ''
        }`}
      >
        <Scale className="w-5 h-5" />
        <span>{getStep2Label()}</span>
      </button>

      <button
        onClick={() => setActiveTab(role === 'FARMER' ? 'lots' : 'dashboard')}
        className={`flex flex-col items-center gap-0.5 p-1 cursor-pointer ${
          activeTab === 'lots' || activeTab === 'matches' || activeTab === 'offers' || activeTab === 'deals'
            ? 'text-emerald-700 font-bold'
            : ''
        }`}
      >
        <PackageCheck className="w-5 h-5" />
        <span>{getStep3Label()}</span>
      </button>
    </div>
  );
};
