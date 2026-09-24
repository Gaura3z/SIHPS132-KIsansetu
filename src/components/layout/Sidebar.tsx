import React from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  Scale,
  PackageCheck,
  Search,
  MessageSquareDiff,
  FileCheck2,
  Navigation,
  Warehouse,
  UserCheck,
  Building2,
  Layers,
  ShoppingBag,
  Truck,
  Car,
  Activity,
  ShieldCheck,
  Sparkles,
  Award,
  Gavel,
  History,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { UserRole } from '../../types.js';
import { SihComplianceModal } from '../common/SihComplianceModal.js';

interface NavItem {
  id: string;
  label: { en: string; mr: string };
  icon: any;
  badge?: { en: string; mr: string };
}

export const Sidebar: React.FC = () => {
  const { role, activeTab, setActiveTab, setAssistantModalOpen } = useAuth();
  const { language, t } = useLanguage();
  const [showSihModal, setShowSihModal] = React.useState(false);

  const farmerMainSteps: NavItem[] = [
    {
      id: 'market',
      label: { en: '1. Mandi Rates & Weather', mr: '१. बाजारभाव व हवामान' },
      icon: TrendingUp,
      badge: { en: 'Live', mr: 'थेट' },
    },
    {
      id: 'net-realisation',
      label: { en: '2. Best Profit Comparison', mr: '२. कुठे जास्त नफा?' },
      icon: Scale,
      badge: { en: 'Top 3', mr: 'शीर्ष ३' },
    },
    {
      id: 'lots',
      label: { en: '3. Sell Produce & Buyers', mr: '३. शेतमाल विक्री व खरेदीदार' },
      icon: PackageCheck,
    },
    {
      id: 'deals',
      label: { en: '4. Deals & Escrow Payment', mr: '४. सौदा, वाहतूक व बँक पेमेंट' },
      icon: FileCheck2,
      badge: { en: 'Escrow', mr: 'एस्क्रो' },
    },
    {
      id: 'transport-hub',
      label: { en: '5. KisanSetu Transport', mr: '५. किसानसेतू शेतमाल वाहतूक' },
      icon: Truck,
      badge: { en: 'Dispatch', mr: 'वाहतूक' },
    },
  ];

  const farmerToolsNav: NavItem[] = [
    {
      id: 'ride-booking',
      label: { en: 'Agri-Cab Interactive Console', mr: 'ॲग्री-कॅब थेट कॉकपिट' },
      icon: Car,
      badge: { en: 'Dispatch', mr: 'थेट' },
    },
    {
      id: 'market-comparison',
      label: { en: 'Mandi Arbitrage (Phase 5)', mr: 'बाजारभाव तुलना (फेज ५)' },
      icon: Scale,
      badge: { en: 'Net Rank', mr: 'नफा क्रम' },
    },
    {
      id: 'data-audit',
      label: { en: 'Data Reality & Ledger', mr: 'डेटा वास्तव व लेजर' },
      icon: ShieldCheck,
      badge: { en: 'Postgres', mr: 'डीबी' },
    },
    {
      id: 'deal-history',
      label: { en: 'Deal History & Audit Log', mr: 'सौद्यांचा इतिहास व नोंदी' },
      icon: History,
      badge: { en: 'Audit', mr: 'नोंद' },
    },
    {
      id: 'grievance',
      label: { en: 'Dispute & Grievance Desk', mr: 'तक्रार व वाद निवारण कक्ष' },
      icon: Gavel,
      badge: { en: 'APMC', mr: 'समिती' },
    },
    {
      id: 'transport',
      label: { en: 'Freight Calculator', mr: 'वाहतूक खर्च (गुगल नकाशे)' },
      icon: Navigation,
    },
    {
      id: 'storage',
      label: { en: 'Warehouses & Pledge Loans', mr: 'वैज्ञानिक वखार व तारण कर्ज' },
      icon: Warehouse,
    },
    {
      id: 'profile',
      label: { en: '7/12 Land Record & KYC', mr: '७/१२ खाते व केवायसी' },
      icon: UserCheck,
    },
  ];

  const fpoNav: NavItem[] = [
    {
      id: 'dashboard',
      label: { en: 'FPO Overview', mr: 'FPO आढावा' },
      icon: LayoutDashboard,
    },
    {
      id: 'aggregation',
      label: { en: 'Produce Aggregation', mr: 'शेतमाल संकलन व गट' },
      icon: Layers,
      badge: { en: 'Pool', mr: 'एकत्रीकरण' },
    },
    {
      id: 'market',
      label: { en: 'Mandi Intelligence', mr: 'बाजार समिती दर' },
      icon: TrendingUp,
    },
    {
      id: 'fpo-demands',
      label: { en: 'Bulk Institutional Demands', mr: 'मोठ्या खरेदीदार मागण्या' },
      icon: ShoppingBag,
    },
    {
      id: 'deals',
      label: { en: 'Collective Deals', mr: 'एकत्रित सौदे' },
      icon: FileCheck2,
    },
    {
      id: 'deal-history',
      label: { en: 'Deal History & Ledger', mr: 'सौद्यांचा इतिहास' },
      icon: History,
    },
    {
      id: 'grievance',
      label: { en: 'Dispute & Conciliation', mr: 'तक्रार व लवाद कक्ष' },
      icon: Gavel,
    },
    {
      id: 'storage',
      label: { en: 'FPO Warehousing', mr: 'FPO गोदाम साठवणूक' },
      icon: Warehouse,
    },
  ];

  const buyerNav: NavItem[] = [
    {
      id: 'dashboard',
      label: { en: 'Procurement Desk', mr: 'खरेदी व्यवस्थापन' },
      icon: LayoutDashboard,
    },
    {
      id: 'buyer-demands',
      label: { en: 'Post Demand', mr: 'नवीन मागणी नोंदवा' },
      icon: ShoppingBag,
      badge: { en: 'Active', mr: 'सक्रिय' },
    },
    {
      id: 'buyer-matches',
      label: { en: 'Source Farmer Lots', mr: 'शेतमाल शोध' },
      icon: Search,
    },
    {
      id: 'offers',
      label: { en: 'Offers Sent', mr: 'पाठवलेले प्रस्ताव' },
      icon: MessageSquareDiff,
    },
    {
      id: 'deals',
      label: { en: 'Escrow & Delivery Tracking', mr: 'एस्क्रो व वाहतूक ट्रॅकिंग' },
      icon: FileCheck2,
    },
    {
      id: 'deal-history',
      label: { en: 'Contract History', mr: 'सौदे इतिहास' },
      icon: History,
    },
    {
      id: 'grievance',
      label: { en: 'Dispute & Claims Desk', mr: 'तक्रार व नुकसानभरपाई' },
      icon: Gavel,
    },
    {
      id: 'market',
      label: { en: 'Price Benchmark', mr: 'बाजारभाव तुलना' },
      icon: TrendingUp,
    },
  ];

  const logisticsNav: NavItem[] = [
    {
      id: 'dashboard',
      label: { en: 'Logistics Desk', mr: 'वाहतूक व्यवस्थापन' },
      icon: LayoutDashboard,
    },
    {
      id: 'transport-hub',
      label: { en: 'KisanSetu Transport Hub', mr: 'किसानसेतू वाहतूक केंद्र' },
      icon: Truck,
      badge: { en: 'Bookings', mr: 'मागण्या' },
    },
    {
      id: 'ride-booking',
      label: { en: 'Agri-Cab Driver Console', mr: 'चालक थेट कॉकपिट' },
      icon: Car,
      badge: { en: 'Live', mr: 'थेट' },
    },
    {
      id: 'transport',
      label: { en: 'Google Routes Calculator', mr: 'गुगल नकाशे मार्ग गणक' },
      icon: Navigation,
      badge: { en: 'Routes', mr: 'मार्ग' },
    },
    {
      id: 'deals',
      label: { en: 'Active Transport Jobs', mr: 'सक्रिय वाहतूक कामे' },
      icon: Truck,
    },
    {
      id: 'deal-history',
      label: { en: 'Trip History & Receipts', mr: 'वाहतूक इतिहास' },
      icon: History,
    },
    {
      id: 'storage',
      label: { en: 'Warehouse Terminals', mr: 'गोदाम टर्मिनल्स' },
      icon: Warehouse,
    },
  ];

  const adminNav: NavItem[] = [
    {
      id: 'dashboard',
      label: { en: 'State Command Center', mr: 'राज्य नियंत्रण केंद्र' },
      icon: LayoutDashboard,
    },
    {
      id: 'market',
      label: { en: 'Mandi & APMC Oversight', mr: 'बाजार समिती नियंत्रण' },
      icon: TrendingUp,
    },
    {
      id: 'audit',
      label: { en: '7/12 & GST Verification', mr: '७/१२ व GST पडताळणी' },
      icon: ShieldCheck,
      badge: { en: 'Audit', mr: 'तपासणी' },
    },
    {
      id: 'deals',
      label: { en: 'All Deals & Escrow Ledger', mr: 'सर्व सौदे व एस्क्रो खाते' },
      icon: FileCheck2,
    },
    {
      id: 'deal-history',
      label: { en: 'State Trade History', mr: 'राज्य सौदे इतिहास' },
      icon: History,
      badge: { en: 'Audit', mr: 'नोंद' },
    },
    {
      id: 'grievance',
      label: { en: 'Dispute & APMC Conciliation', mr: 'वाद व APMC लवाद कक्ष' },
      icon: Gavel,
      badge: { en: 'Arbitrator', mr: 'लवाद' },
    },
    {
      id: 'diagnostics',
      label: { en: 'Agmarknet Sync & Health', mr: 'अ‍ॅगमार्कनेट सिंक स्थिती' },
      icon: Activity,
    },
  ];

  const getNavList = () => {
    switch (role) {
      case 'FPO':
        return fpoNav;
      case 'BUYER':
        return buyerNav;
      case 'LOGISTICS':
        return logisticsNav;
      case 'ADMIN':
        return adminNav;
      default:
        return [];
    }
  };

  const otherRoleNav = getNavList();

  const getRoleHeader = () => {
    if (role === 'FARMER') {
      return language === 'mr' ? 'शेतकरी पोर्टल' : 'Farmer Portal';
    }
    const names: Record<UserRole, { en: string; mr: string }> = {
      FARMER: { en: 'Farmer Portal', mr: 'शेतकरी पोर्टल' },
      FPO: { en: 'FPO Workspace', mr: 'FPO कक्ष' },
      BUYER: { en: 'Buyer Workspace', mr: 'खरेदीदार कक्ष' },
      LOGISTICS: { en: 'Logistics Workspace', mr: 'वाहतूकदार कक्ष' },
      ADMIN: { en: 'Admin Command Desk', mr: 'प्रशासक नियंत्रण कक्ष' },
    };
    return names[role][language];
  };

  return (
    <aside className="w-64 shrink-0 hidden md:block">
      <div className="sticky top-20 bg-white rounded-2xl border border-slate-200/90 p-3 shadow-xs space-y-3">
        {/* Workspace title */}
        <div className="px-3 pt-1 text-[10px] uppercase font-bold tracking-wider text-slate-400">
          {getRoleHeader()}
        </div>

        {/* Farmer Specific Navigation */}
        {role === 'FARMER' ? (
          <div className="space-y-3">
            {/* Home Dashboard */}
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <LayoutDashboard
                  className={`w-4 h-4 shrink-0 ${
                    activeTab === 'dashboard' ? 'text-white' : 'text-slate-500'
                  }`}
                />
                <span className="truncate">{t.homeTab}</span>
              </div>
            </button>

            {/* 4 Core Selling Journey Steps Header */}
            <div>
              <div className="px-3 py-1 text-[10px] uppercase font-bold tracking-wider text-emerald-700 flex items-center justify-between">
                <span>{t.sellingStepsHeader}</span>
                <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-mono">
                  {language === 'mr' ? '१ ते ४' : '1 to 4'}
                </span>
              </div>

              <div className="space-y-1 mt-1">
                {farmerMainSteps.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;

                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-emerald-50 border border-emerald-300 text-emerald-900 font-bold shadow-2xs'
                          : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-emerald-700' : 'text-slate-500'
                          }`}
                        />
                        <span className="truncate">{item.label[language]}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                            isActive
                              ? 'bg-emerald-200 text-emerald-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {item.badge[language]}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Additional Tools */}
            <div className="pt-2 border-t border-slate-100">
              <div className="px-3 py-1 text-[10px] uppercase font-bold tracking-wider text-slate-400">
                {t.toolsHeader}
              </div>

              <div className="space-y-1 mt-1">
                {farmerToolsNav.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;

                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                        isActive
                          ? 'bg-emerald-50 border border-emerald-300 text-emerald-900 font-bold'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-emerald-700' : 'text-slate-400'
                          }`}
                        />
                        <span className="truncate">{item.label[language]}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* AI Assistant Promo Card */}
            <div className="mt-4 p-3 rounded-xl bg-gradient-to-br from-emerald-800 to-emerald-900 text-white shadow-xs">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="p-1 rounded-lg bg-emerald-700/80">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                </div>
                <span className="text-xs font-bold font-serif">{t.voiceAssistantBtn}</span>
              </div>
              <p className="text-[11px] text-emerald-100/90 leading-tight mb-2.5">
                {language === 'mr'
                  ? 'मराठीत बोला किंवा विचारा, शेतमालाचा योग्य भाव व खरेदीदार मिळवा.'
                  : 'Speak or chat in your language to get best prices and verified buyers.'}
              </p>
              <button
                type="button"
                onClick={() => setAssistantModalOpen(true)}
                className="w-full py-1.5 px-2 bg-white hover:bg-emerald-50 text-emerald-900 text-xs font-bold rounded-lg transition-colors cursor-pointer text-center"
              >
                {language === 'mr' ? 'सहाय्यकाशी बोला' : 'Talk with Assistant'}
              </button>
            </div>
          </div>
        ) : (
          /* Other Roles Navigation */
          <div className="space-y-1">
            {otherRoleNav.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-white' : 'text-slate-500'
                      }`}
                    />
                    <span className="truncate">{item.label[language]}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                        isActive
                          ? 'bg-emerald-800 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.badge[language]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <SihComplianceModal
        isOpen={showSihModal}
        onClose={() => setShowSihModal(false)}
      />
    </aside>
  );
};
