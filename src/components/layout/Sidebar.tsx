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
  Users,
  Layers,
  ShoppingBag,
  Truck,
  Activity,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { UserRole } from '../../types.js';

interface NavItem {
  id: string;
  label: string;
  marathiLabel?: string;
  icon: any;
  badge?: string;
}

export const Sidebar: React.FC = () => {
  const { role, activeTab, setActiveTab, setAssistantModalOpen } = useAuth();

  const farmerMainSteps: NavItem[] = [
    {
      id: 'market',
      label: "१. बाजारभाव व हवामान",
      marathiLabel: "Today's Mandi & Weather",
      icon: TrendingUp,
      badge: 'Live',
    },
    {
      id: 'net-realisation',
      label: '२. कुठे जास्त नफा?',
      marathiLabel: 'Best Profit Comparison',
      icon: Scale,
      badge: 'Top 3',
    },
    {
      id: 'lots',
      label: '३. शेतमाल विक्री व खरेदीदार',
      marathiLabel: 'Sell Produce & Direct Buyers',
      icon: PackageCheck,
    },
    {
      id: 'deals',
      label: '४. सौदा, वाहतूक व बँक पेमेंट',
      marathiLabel: 'Deals, Delivery & Payment',
      icon: FileCheck2,
      badge: 'Escrow',
    },
  ];

  const farmerToolsNav: NavItem[] = [
    { id: 'transport', label: 'वाहतूक खर्च (Freight)', marathiLabel: 'Google Maps Freight', icon: Navigation },
    { id: 'storage', label: 'वखार व कर्ज (Warehouse)', marathiLabel: 'WDRA Warehouse & Loans', icon: Warehouse },
    { id: 'profile', label: '७/१२ खाते (Land & KYC)', marathiLabel: '7/12 Land Record', icon: UserCheck },
  ];

  const fpoNav: NavItem[] = [
    { id: 'dashboard', label: 'FPO Overview', icon: LayoutDashboard },
    { id: 'aggregation', label: 'Produce Aggregation', icon: Layers, badge: 'Pool' },
    { id: 'market', label: 'Mandi Intelligence', icon: TrendingUp },
    { id: 'fpo-demands', label: 'Bulk Institutional Demands', icon: ShoppingBag },
    { id: 'deals', label: 'Collective Deals', icon: FileCheck2 },
    { id: 'storage', label: 'FPO Warehousing', icon: Warehouse },
  ];

  const buyerNav: NavItem[] = [
    { id: 'dashboard', label: 'Procurement Desk', icon: LayoutDashboard },
    { id: 'buyer-demands', label: 'Post Demand', icon: ShoppingBag, badge: 'Active' },
    { id: 'buyer-matches', label: 'Source Farmer Lots', icon: Search },
    { id: 'offers', label: 'Offers Sent', icon: MessageSquareDiff },
    { id: 'deals', label: 'Escrow & Delivery Tracking', icon: FileCheck2 },
    { id: 'market', label: 'Price Benchmark', icon: TrendingUp },
  ];

  const logisticsNav: NavItem[] = [
    { id: 'dashboard', label: 'Logistics Desk', icon: LayoutDashboard },
    { id: 'transport', label: 'Google Routes Calculator', icon: Navigation, badge: 'Routes' },
    { id: 'deals', label: 'Active Transport Jobs', icon: Truck },
    { id: 'storage', label: 'Warehouse Terminals', icon: Warehouse },
  ];

  const adminNav: NavItem[] = [
    { id: 'dashboard', label: 'State Command Center', icon: LayoutDashboard },
    { id: 'market', label: 'Mandi & APMC Oversight', icon: TrendingUp },
    { id: 'audit', label: '7/12 & GST Verification', icon: ShieldCheck, badge: 'Audit' },
    { id: 'deals', label: 'All Platform Deals & Escrow', icon: FileCheck2 },
    { id: 'diagnostics', label: 'Agmarknet Sync & Health', icon: Activity },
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

  return (
    <aside className="w-64 shrink-0 hidden md:block">
      <div className="sticky top-20 bg-white rounded-2xl border border-slate-200/90 p-3 shadow-xs space-y-3">
        {/* Workspace title */}
        <div className="px-3 pt-1 text-[10px] uppercase font-bold tracking-wider text-slate-400">
          {role === 'FARMER' ? 'शेतकरी पोर्टल (Farmer)' : `${role} Workspace`}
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
                <span className="truncate">मुख्य पृष्ठ (Home)</span>
              </div>
            </button>

            {/* 4 Core Selling Journey Steps Header */}
            <div>
              <div className="px-3 py-1 text-[10px] uppercase font-bold tracking-wider text-emerald-700 flex items-center justify-between">
                <span>४ विक्री पायऱ्या (Selling Steps)</span>
                <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-mono">
                  १ ते ४
                </span>
              </div>

              <div className="space-y-1 mt-1">
                {farmerMainSteps.map((item) => {
                  const isActive =
                    activeTab === item.id ||
                    (item.id === 'lots' && (activeTab === 'matches' || activeTab === 'offers')) ||
                    (item.id === 'net-realisation' && activeTab === 'recommendations');

                  return (
                    <div key={item.id} className="space-y-0.5">
                      <button
                        onClick={() => setActiveTab(item.id)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          isActive
                            ? 'bg-emerald-700 text-white shadow-xs'
                            : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <item.icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? 'text-white' : 'text-emerald-700'
                            }`}
                          />
                          <div className="truncate text-left">
                            <div className="leading-tight">{item.label}</div>
                            <div
                              className={`text-[9px] ${
                                isActive ? 'text-emerald-100' : 'text-slate-400'
                              }`}
                            >
                              {item.marathiLabel}
                            </div>
                          </div>
                        </div>

                        {item.badge && (
                          <span
                            className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                              isActive
                                ? 'bg-emerald-800 text-emerald-100'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>

                      {/* Sub-links for Stage 3 (Sell Produce: Lots / Matches / Offers) */}
                      {item.id === 'lots' && (activeTab === 'lots' || activeTab === 'matches' || activeTab === 'offers') && (
                        <div className="pl-6 pr-1 py-1 space-y-0.5">
                          <button
                            type="button"
                            onClick={() => setActiveTab('lots')}
                            className={`w-full text-left px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                              activeTab === 'lots' ? 'bg-emerald-100 text-emerald-900 font-bold' : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            • माझा शेतमाल (My Lots)
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTab('matches')}
                            className={`w-full text-left px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                              activeTab === 'matches' ? 'bg-emerald-100 text-emerald-900 font-bold' : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            • खरेदीदार शोध (Direct Buyers)
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTab('offers')}
                            className={`w-full text-left px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                              activeTab === 'offers' ? 'bg-emerald-100 text-emerald-900 font-bold' : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            • आलेले प्रस्ताव (Offers & Bids)
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Secondary Utilities & Records */}
            <div>
              <div className="px-3 py-1 text-[10px] uppercase font-bold tracking-wider text-slate-400">
                उपयुक्त साधने (Tools & 7/12)
              </div>

              <div className="space-y-1 mt-1">
                {farmerToolsNav.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-slate-800 text-white shadow-xs'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <item.icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-white' : 'text-slate-400'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* Non-Farmer Roles */
          <nav className="space-y-1">
            {otherRoleNav.map((item) => {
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
                    <item.icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-white' : 'text-slate-500'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                        isActive
                          ? 'bg-emerald-800 text-emerald-100'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        )}

        {/* Farmer Voice Trigger Card */}
        {role === 'FARMER' && (
          <div className="pt-2 border-t border-slate-100 px-1">
            <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/60 rounded-xl p-3 border border-emerald-200/70">
              <div className="flex items-center gap-1.5 font-bold text-emerald-900 text-xs mb-1">
                <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                <span>शेतकरी AI सहायक</span>
              </div>
              <p className="text-[11px] text-emerald-800 leading-snug mb-2.5">
                कांदा, सोयाबीन किंवा कापूस विक्रीसाठी बोला किंवा प्रश्न विचारा.
              </p>
              <button
                onClick={() => setAssistantModalOpen(true)}
                className="w-full py-1.5 px-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>सहायक सुरू करा</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
