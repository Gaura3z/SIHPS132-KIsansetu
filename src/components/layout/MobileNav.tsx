import React from 'react';
import { LayoutDashboard, TrendingUp, Scale, PackageCheck, Mic, MoreHorizontal, X, History, Gavel, Warehouse, Truck, MessageSquareDiff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';

export const MobileNav: React.FC = () => {
  const { activeTab, setActiveTab, setAssistantModalOpen, role } = useAuth();
  const { language } = useLanguage();
  const [moreOpen, setMoreOpen] = React.useState(false);

  const getHomeLabel = () => {
    if (role === 'FARMER') return language === 'mr' ? 'मुख्य पृष्ठ' : 'Home';
    return language === 'mr' ? 'कक्षा' : 'Desk';
  };

  const getStep1Label = () => {
    if (role === 'FARMER') return language === 'mr' ? '१. बाजारभाव' : '1. Mandi';
    return language === 'mr' ? 'बाजारभाव' : 'Mandi';
  };

  const getStep2Label = () => {
    if (role === 'FARMER') return language === 'mr' ? 'सौदे' : 'Deals';
    return language === 'mr' ? 'सौदे' : 'Deals';
  };

  const getStep3Label = () => {
    if (role === 'FARMER') return language === 'mr' ? 'विक्री' : 'Sell';
    return language === 'mr' ? 'अधिक' : 'More';
  };

  return (
    <>
    {moreOpen && (
      <div className="md:hidden fixed inset-x-2 bottom-[68px] z-50 rounded-2xl border border-slate-200 bg-white/98 p-3 shadow-2xl">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-slate-800">{language === 'mr' ? 'अधिक साधने' : 'More workspace tools'}</span>
          <button onClick={() => setMoreOpen(false)} className="p-1 rounded-lg hover:bg-slate-100"><X className="w-4 h-4" /></button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            ['deal-history', language === 'mr' ? 'इतिहास' : 'Deal history', History],
            ['grievance', language === 'mr' ? 'तक्रारी' : 'Grievances', Gavel],
            ['storage', language === 'mr' ? 'गोदाम' : 'Storage', Warehouse],
            ['transport-hub', language === 'mr' ? 'वाहतूक' : 'Transport', Truck],
            ...(role === 'FARMER' ? [['lots', language === 'mr' ? 'शेतमाल' : 'Produce lots', PackageCheck], ['offers', language === 'mr' ? 'प्रस्ताव' : 'Offers', MessageSquareDiff]] : []),
          ].map(([tab, label, Icon]) => (
            <button key={String(tab)} onClick={() => { setActiveTab(String(tab)); setMoreOpen(false); }} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-emerald-50">
              {React.createElement(Icon as React.ComponentType<{ className?: string }>, { className: 'w-4 h-4 text-emerald-700' })}
              {String(label)}
            </button>
          ))}
        </div>
      </div>
    )}
    <div className="md:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-slate-200 z-40 px-2 py-1.5 flex items-center justify-around text-[10px] font-medium text-slate-600 safe-area-bottom">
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
        onClick={() => setMoreOpen(true)}
        className={`flex flex-col items-center gap-0.5 p-1 cursor-pointer ${
          activeTab === 'lots' || activeTab === 'matches' || activeTab === 'offers' || activeTab === 'deals'
            ? 'text-emerald-700 font-bold'
            : ''
        }`}
      >
        <PackageCheck className="w-5 h-5" />
        <span>{language === 'mr' ? 'अधिक' : 'More'}</span>
      </button>
      <button onClick={() => setMoreOpen((open) => !open)} className="hidden" aria-hidden="true"><MoreHorizontal /></button>
    </div>
    </>
  );
};
