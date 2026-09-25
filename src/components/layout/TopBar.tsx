import React, { useState } from 'react';
import {
  Sprout,
  Search,
  Bell,
  Sparkles,
  ChevronDown,
  ShieldCheck,
  Building2,
  Briefcase,
  Truck,
  Landmark,
  User,
  LogOut,
  MapPin
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { UserRole } from '../../types.js';

export const TopBar: React.FC = () => {
  const {
    user,
    role,
    switchRole,
    setAssistantModalOpen,
    logout,
    setActiveTab,
    currentDistrict,
    changeDistrict
  } = useAuth();
  const { language, setLanguage } = useLanguage();
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const roleConfigs: Record<
    UserRole,
    {
      label: { en: string; mr: string };
      name: { en: string; mr: string };
      roleName: string;
      initials: string;
      avatarColor: string;
      icon: any;
    }
  > = {
    FARMER: {
      label: { en: 'Farmer', mr: 'शेतकरी' },
      name: { en: 'Ramesh Patil', mr: 'रमेश पाटील' },
      roleName: 'Farmer',
      initials: 'RP',
      avatarColor: 'bg-[#7c2d12] text-amber-50', // dark warm maroon/brown matching Image 3
      icon: User,
    },
    FPO: {
      label: { en: 'FPO / FPC', mr: 'FPO' },
      name: { en: 'Sahyadri FPC', mr: 'सह्याद्री FPC' },
      roleName: 'FPO Admin',
      initials: 'SF',
      avatarColor: 'bg-amber-700 text-white',
      icon: Building2,
    },
    BUYER: {
      label: { en: 'Buyer', mr: 'खरेदीदार' },
      name: { en: 'Vikram Shinde', mr: 'विक्रम शिंदे' },
      roleName: 'Direct Buyer',
      initials: 'VS',
      avatarColor: 'bg-blue-700 text-white',
      icon: Briefcase,
    },
    LOGISTICS: {
      label: { en: 'Logistics', mr: 'वाहतूकदार' },
      name: { en: 'Ganesh Shinde', mr: 'गणेश शिंदे' },
      roleName: 'Logistics Fleet',
      initials: 'GS',
      avatarColor: 'bg-purple-700 text-white',
      icon: Truck,
    },
    ADMIN: {
      label: { en: 'Admin', mr: 'प्रशासक' },
      name: { en: 'Dr. Deshmukh', mr: 'डॉ. देशमुख' },
      roleName: 'APMC Officer',
      initials: 'DD',
      avatarColor: 'bg-slate-800 text-white',
      icon: Landmark,
    },
  };

  const currentConfig = roleConfigs[role] || roleConfigs['FARMER'];
  const displayName = user?.name || currentConfig.name[language];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const q = searchQuery.toLowerCase();
    if (q.includes('onion') || q.includes('tomato') || q.includes('price') || q.includes('mandi')) {
      setActiveTab('market');
    } else if (q.includes('buyer') || q.includes('demand')) {
      setActiveTab('matches');
    } else if (q.includes('deal') || q.includes('contract')) {
      setActiveTab('deals');
    } else if (q.includes('transport') || q.includes('truck')) {
      setActiveTab('transport-hub');
    } else if (q.includes('storage') || q.includes('warehouse')) {
      setActiveTab('storage');
    } else {
      setActiveTab('market');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200/90 shadow-2xs font-sans">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3 sm:gap-6">
          {/* 1. Left Brand & Portal Subtitle (Image 3) */}
          <div
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-3 shrink-0 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-0.5 shadow-sm flex items-center justify-center group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center">
                <Sprout className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 leading-none">
                <span className="text-xl font-extrabold tracking-tight text-slate-900 font-serif">
                  Kisan<span className="text-emerald-600">Setu</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium mt-1">
                Maharashtra Agri Trade Portal
              </p>
            </div>
          </div>

          {/* 2. Center Search Bar (Image 3) */}
          <div className="flex-1 max-w-xl hidden md:block">
            <form onSubmit={handleSearchSubmit} className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search mandis, buyers, crops or get help..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200/90 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all shadow-2xs"
              />
            </form>
          </div>

          {/* 3. Right Action Controls (Image 3) */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {/* Notification Bell with Badge (3) */}
            <button
              type="button"
              onClick={() => setActiveTab('deals')}
              className="relative w-9 h-9 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                3
              </span>
            </button>

            {/* AI Assistant Button (Dark emerald green pill) */}
            <button
              type="button"
              onClick={() => setAssistantModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#064e3b] hover:bg-[#043d2e] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">AI Assistant</span>
            </button>

            {/* Language Switcher (मराठी | English) */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200/80 text-xs font-bold">
              <button
                type="button"
                onClick={() => setLanguage('mr')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  language === 'mr'
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                मराठी
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  language === 'en'
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                English
              </button>
            </div>

            {/* User Profile Avatar with RP initials and Dropdown (Image 3) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setRoleMenuOpen(!roleMenuOpen)}
                className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <div
                  className={`w-9 h-9 rounded-full ${currentConfig.avatarColor} font-bold text-xs flex items-center justify-center shadow-xs border border-white shrink-0`}
                >
                  {currentConfig.initials}
                </div>
                <div className="text-left hidden lg:block pr-1">
                  <div className="text-xs font-bold text-slate-800 leading-tight">
                    {displayName.split(' ')[0]} {displayName.split(' ')[1] || ''}
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium">
                    {currentConfig.roleName}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              {/* Role & Profile Dropdown */}
              {roleMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-slate-200 shadow-xl py-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                      Active Account
                    </span>
                    <span className="text-xs font-bold text-slate-800">{displayName}</span>
                    <span className="text-[11px] text-slate-500 block">Role: {currentConfig.label[language]}</span>
                  </div>

                  <div className="py-1">
                    <div className="px-4 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Switch Role Portal
                    </div>
                    {(Object.keys(roleConfigs) as UserRole[]).map((r) => {
                      const cfg = roleConfigs[r];
                      const isSelected = r === role;
                      return (
                        <button
                          key={r}
                          onClick={() => {
                            switchRole(r);
                            setRoleMenuOpen(false);
                          }}
                          className={`w-full px-4 py-2 text-left flex items-center justify-between text-xs hover:bg-slate-50 transition-colors cursor-pointer ${
                            isSelected ? 'bg-emerald-50 text-emerald-800 font-bold' : 'text-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <cfg.icon className="w-3.5 h-3.5 text-slate-500" />
                            <span>{cfg.label[language]}</span>
                          </div>
                          {isSelected && <span className="text-[10px] text-emerald-600 font-bold">Active</span>}
                        </button>
                      );
                    })}
                  </div>

                  <div className="px-4 py-2 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setRoleMenuOpen(false);
                        setActiveTab('profile');
                      }}
                      className="text-slate-600 hover:text-slate-900 font-semibold cursor-pointer"
                    >
                      Profile Settings
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRoleMenuOpen(false);
                        logout();
                      }}
                      className="text-rose-600 hover:text-rose-800 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <LogOut className="w-3 h-3" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
