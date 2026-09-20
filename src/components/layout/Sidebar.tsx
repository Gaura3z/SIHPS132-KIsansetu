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

  const farmerNav: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', marathiLabel: 'मुख्य पृष्ठ', icon: LayoutDashboard },
    { id: 'market', label: 'Mandi Intelligence', marathiLabel: 'बाजारभाव माहिती', icon: TrendingUp },
    { id: 'net-realisation', label: 'Net Realisation', marathiLabel: 'निव्वळ नफा तुलना', icon: Scale, badge: 'Key' },
    { id: 'lots', label: 'My Produce Lots', marathiLabel: 'माझा शेतमाल', icon: PackageCheck },
    { id: 'matches', label: 'Buyer Discovery', marathiLabel: 'खरेदीदार शोध', icon: Search },
    { id: 'offers', label: 'Offers & Negotiations', marathiLabel: 'बोलणी व प्रस्ताव', icon: MessageSquareDiff },
    { id: 'deals', label: 'Deals & Tracking', marathiLabel: 'सौदा व व्यवहार', icon: FileCheck2 },
    { id: 'transport', label: 'Freight Calculator', marathiLabel: 'वाहतूक खर्च', icon: Navigation },
    { id: 'storage', label: 'Scientific Storage', marathiLabel: 'वखार व साठवणूक', icon: Warehouse },
    { id: 'profile', label: '7/12 Land & Profile', marathiLabel: '७/१२ खाते व माहिती', icon: UserCheck },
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
        return farmerNav;
    }
  };

  const currentNav = getNavList();

  return (
    <aside className="w-64 shrink-0 hidden md:block">
      <div className="sticky top-20 bg-white rounded-2xl border border-slate-200/90 p-3 shadow-xs space-y-1">
        <div className="px-3 py-2 text-[10px] uppercase font-bold tracking-wider text-slate-400">
          {role} Workspace
        </div>

        <nav className="space-y-1">
          {currentNav.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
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

        {/* Farmer Voice Trigger Card */}
        {role === 'FARMER' && (
          <div className="pt-3 mt-3 border-t border-slate-100 px-1">
            <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/60 rounded-xl p-3 border border-emerald-200/70">
              <div className="flex items-center gap-1.5 font-bold text-emerald-900 text-xs mb-1">
                <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                <span>शेतकरी AI सहायक</span>
              </div>
              <p className="text-[11px] text-emerald-800 leading-snug mb-2.5">
                कांदा, सोयाबीन किंवा टोमॅटो विक्रीसाठी बोला किंवा प्रश्न विचारा.
              </p>
              <button
                onClick={() => setAssistantModalOpen(true)}
                className="w-full py-1.5 px-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shadow-xs transition-colors flex items-center justify-center gap-1.5"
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
