import React, { useState } from 'react';
import {
  LayoutDashboard,
  Sprout,
  TrendingUp,
  Scale,
  ShoppingBag,
  FileCheck2,
  Truck,
  CreditCard,
  Sparkles,
  HelpCircle,
  BookOpen,
  Play,
  Layers,
  History,
  Gavel,
  Warehouse,
  Search,
  MessageSquareDiff,
  Activity,
  Award
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { UserRole } from '../../types.js';

export const Sidebar: React.FC = () => {
  const { role, activeTab, setActiveTab, setAssistantModalOpen } = useAuth();
  const { language } = useLanguage();
  const [showVideoModal, setShowVideoModal] = useState(false);

  // If role is FARMER, use the exact navigation structure from Image 3
  if (role === 'FARMER') {
    return (
      <aside className="w-64 shrink-0 hidden md:flex flex-col justify-between select-none">
        <div className="space-y-6">
          {/* 1. Dashboard (Active Green Button) */}
          <div>
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-xs transition-all shadow-xs cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-[#064e3b] text-white shadow-emerald-900/20'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/80'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              <span>{language === 'mr' ? 'डॅशबोर्ड (Dashboard)' : 'Dashboard'}</span>
            </button>
          </div>

          {/* 2. SECTION: MY FARM */}
          <div className="space-y-1">
            <div className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
              {language === 'mr' ? 'माझे शेत (MY FARM)' : 'MY FARM'}
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('lots')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'lots'
                  ? 'bg-emerald-50 text-emerald-800 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <Sprout className="w-4 h-4 text-emerald-600" />
              <span>{language === 'mr' ? 'माझा शेतमाल' : 'My Produce Lots'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('market')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'market' || activeTab === 'market-comparison'
                  ? 'bg-emerald-50 text-emerald-800 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <span>{language === 'mr' ? 'बाजारभाव व विश्लेषण' : 'Market & Price Insights'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('net-realisation')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'net-realisation' || activeTab === 'recommendations'
                  ? 'bg-emerald-50 text-emerald-800 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <Scale className="w-4 h-4 text-emerald-600" />
              <span>{language === 'mr' ? 'सर्वोत्तम विक्री पर्याय' : 'Best Selling Options'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('offers')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'offers' || activeTab === 'matches'
                  ? 'bg-emerald-50 text-emerald-800 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <ShoppingBag className="w-4 h-4 text-emerald-600" />
              <span>{language === 'mr' ? 'खरेदीदार ऑफर्स व मॅच' : 'Buyer Offers & Matching'}</span>
            </button>
          </div>

          {/* 3. SECTION: TRANSACTION */}
          <div className="space-y-1">
            <div className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
              {language === 'mr' ? 'व्यवहार (TRANSACTION)' : 'TRANSACTION'}
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('deals')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'deals'
                  ? 'bg-emerald-50 text-emerald-800 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <FileCheck2 className="w-4 h-4 text-emerald-600" />
              <span>{language === 'mr' ? 'माझे सौदे' : 'My Deals'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('transport-hub')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'transport-hub' || activeTab === 'bookings'
                  ? 'bg-emerald-50 text-emerald-800 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <Truck className="w-4 h-4 text-emerald-600" />
              <span>{language === 'mr' ? 'वाहतूक व डिलिव्हरी' : 'Transport & Delivery'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('deals')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'payments'
                  ? 'bg-emerald-50 text-emerald-800 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <CreditCard className="w-4 h-4 text-emerald-600" />
              <span>{language === 'mr' ? 'पेमेंट्स' : 'Payments'}</span>
            </button>
          </div>

          {/* 4. SECTION: SUPPORT */}
          <div className="space-y-1">
            <div className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
              {language === 'mr' ? 'मदत व सहाय्य (SUPPORT)' : 'SUPPORT'}
            </div>

            <button
              type="button"
              onClick={() => setAssistantModalOpen(true)}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>{language === 'mr' ? 'AI सहाय्यक' : 'AI Assistant'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('grievance')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'grievance'
                  ? 'bg-emerald-50 text-emerald-800 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <HelpCircle className="w-4 h-4 text-emerald-600" />
              <span>{language === 'mr' ? 'तक्रार निवारण व मदत' : 'Grievance / Help'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('storage')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'storage'
                  ? 'bg-emerald-50 text-emerald-800 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <BookOpen className="w-4 h-4 text-emerald-600" />
              <span>{language === 'mr' ? 'मार्गदर्शक माहिती व वखारी' : 'Learning & Guides'}</span>
            </button>
          </div>
        </div>

        {/* Promo Card at Bottom (Matching Image 3) */}
        <div className="mt-8 relative rounded-2xl overflow-hidden shadow-sm border border-emerald-200/80 bg-gradient-to-b from-emerald-100/90 via-emerald-50 to-white p-4">
          <div className="relative z-10">
            <h4 className="font-extrabold text-slate-900 text-xs tracking-tight">
              Better Markets Higher Returns
            </h4>
            <p className="text-[11px] text-slate-600 mt-1 leading-snug">
              Transparent information. Verified buyers. Smarter decisions.
            </p>
            <button
              type="button"
              onClick={() => setShowVideoModal(true)}
              className="mt-3 w-full py-2 px-3 bg-white hover:bg-slate-50 text-slate-900 font-bold rounded-xl text-[11px] border border-slate-200 shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Play className="w-3 h-3 fill-slate-900 text-slate-900" />
              <span>How KisanSetu Works</span>
            </button>
          </div>
        </div>

        {/* Video Tutorial Modal */}
        {showVideoModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
            <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl animate-in zoom-in-95">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-slate-900 text-sm">How KisanSetu Works</h3>
                <button
                  onClick={() => setShowVideoModal(false)}
                  className="text-slate-400 hover:text-slate-600 font-bold text-xs"
                >
                  ✕
                </button>
              </div>
              <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                KisanSetu helps farmers review market information, list produce, receive buyer offers, and track deal and transport updates. Payments and external verification are recorded only when the participants confirm them.
              </p>
              <div className="bg-slate-100 rounded-xl aspect-16/9 flex flex-col items-center justify-center text-slate-500">
                <Play className="w-10 h-10 text-emerald-600 mb-2" />
                <span className="text-xs font-semibold">KisanSetu workflow overview</span>
              </div>
              <button
                onClick={() => setShowVideoModal(false)}
                className="mt-4 w-full py-2.5 bg-emerald-600 text-white font-bold rounded-xl text-xs"
              >
                Close Guide
              </button>
            </div>
          </div>
        )}
      </aside>
    );
  }

  // Fallback sidebar for FPO, Buyer, Logistics, and Admin roles
  return (
    <aside className="w-64 shrink-0 hidden md:flex flex-col justify-between select-none">
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-xs transition-all shadow-xs cursor-pointer ${
            activeTab === 'dashboard'
              ? 'bg-[#064e3b] text-white'
              : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/80'
          }`}
        >
          <LayoutDashboard className="w-4 h-4 shrink-0" />
          <span>{role} Portal Overview</span>
        </button>

        <div className="space-y-1">
          <div className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
            Workspace Tools
          </div>

          {role === 'FPO' && (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('aggregation')}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                <Layers className="w-4 h-4 text-amber-600" />
                <span>Produce Aggregation</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('market')}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                <TrendingUp className="w-4 h-4 text-amber-600" />
                <span>Mandi Rates</span>
              </button>
            </>
          )}

          {role === 'BUYER' && (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('buyer-demands')}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                <ShoppingBag className="w-4 h-4 text-blue-600" />
                <span>Post Sourcing Demand</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('offers')}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                <MessageSquareDiff className="w-4 h-4 text-blue-600" />
                <span>Active Offers</span>
              </button>
            </>
          )}

          {role === 'LOGISTICS' && (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('transport-hub')}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                <Truck className="w-4 h-4 text-purple-600" />
                <span>Dispatch & Driver Jobs</span>
              </button>
            </>
          )}

          {role === 'ADMIN' && (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('data-audit')}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                <Activity className="w-4 h-4 text-slate-600" />
                <span>APMC Audit Ledger</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('deals')}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            <FileCheck2 className="w-4 h-4 text-emerald-600" />
            <span>Deals & Payments</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('deal-history')}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            <History className="w-4 h-4 text-emerald-600" />
            <span>Audit History</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('grievance')}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            <Gavel className="w-4 h-4 text-emerald-600" />
            <span>Dispute Redressal</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
