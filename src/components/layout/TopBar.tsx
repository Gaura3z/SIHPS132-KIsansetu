import React, { useState } from 'react';
import {
  Sprout,
  ChevronDown,
  CloudSun,
  Mic,
  ShieldCheck,
  Building2,
  Briefcase,
  Truck,
  Landmark,
  User,
  Info,
  Radio
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { UserRole } from '../../types.js';

export const TopBar: React.FC = () => {
  const { user, role, switchRole, weather, currentDistrict, changeDistrict, setAssistantModalOpen } = useAuth();
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const maharashtraDistricts = [
    'Nashik',
    'Amravati',
    'Pune',
    'Nagpur',
    'Ahilyanagar',
    'Jalgaon',
    'Chattrapati Sambhajinagar',
    'Latur',
    'Solapur',
    'Kolhapur',
    'Satara',
    'Sangli',
    'Dharashiv',
    'Buldhana',
  ];

  const roleConfigs: Record<
    UserRole,
    { label: string; name: string; org: string; icon: any; color: string; badge: string }
  > = {
    FARMER: {
      label: 'Farmer',
      name: 'Ramesh Balasaheb Patil',
      org: 'Nashik (Khedgaon, Dindori)',
      icon: Sprout,
      color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      badge: '7/12 Land Record Verified',
    },
    FPO: {
      label: 'FPO / FPC',
      name: 'Sahyadri Farmers Producer Co.',
      org: 'Mohadi, Dindori (1,240 Members)',
      icon: Building2,
      color: 'text-indigo-700 bg-indigo-50 border-indigo-200',
      badge: 'SFAC Registered FPO',
    },
    BUYER: {
      label: 'Institutional Buyer',
      name: 'Vikram Singhania (Mahyco Foods)',
      org: 'Vashi / Jalna Processing Unit',
      icon: Briefcase,
      color: 'text-blue-700 bg-blue-50 border-blue-200',
      badge: 'GST Verified Corporate',
    },
    LOGISTICS: {
      label: 'Logistics Provider',
      name: 'Ganesh Shinde (Kisan Express)',
      org: 'Maharashtra Agri Freight Fleet',
      icon: Truck,
      color: 'text-amber-700 bg-amber-50 border-amber-200',
      badge: 'e-Way Bill Carrier Verified',
    },
    ADMIN: {
      label: 'Government / Admin',
      name: 'Dr. Pravin Deshmukh, IAS',
      org: 'MSAMB / Dept of Agriculture, GoM',
      icon: Landmark,
      color: 'text-purple-700 bg-purple-50 border-purple-200',
      badge: 'State APMC Regulator',
    },
  };

  const currentConfig = roleConfigs[role] || roleConfigs['FARMER'];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Logo & National/State Affiliation */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 text-white flex items-center justify-center shadow-xs">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-slate-900 tracking-tight font-serif">
                  Kisan<span className="text-emerald-700">Setu</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  SIH 2026 • PS SIH26132
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Strengthening Market Linkages & Transparent Price Discovery for Farmers
              </p>
            </div>
          </div>

          {/* Center: Live Agromet Weather & District Location Switcher */}
          {weather && (
            <div className="hidden lg:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs shadow-2xs">
              <div className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-700 shrink-0">
                <CloudSun className="w-4 h-4" />
              </div>
              <div className="max-w-xs xl:max-w-sm truncate">
                <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                  <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-md px-1.5 py-0.5 text-xs text-slate-700 font-bold hover:border-emerald-500 transition-colors">
                    <span>📍</span>
                    <select
                      value={currentDistrict}
                      onChange={(e) => changeDistrict(e.target.value)}
                      className="bg-transparent text-slate-800 font-bold text-xs cursor-pointer focus:outline-none pr-1"
                      title="Switch district to view local climate and agromet advisories"
                    >
                      {maharashtraDistricts.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <span>{weather.temperatureC}°C</span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-600 font-normal">{weather.condition}</span>
                  <span className={`text-[10px] px-1 rounded font-mono font-medium ${weather.precipitationRiskPct >= 30 ? 'text-rose-700 bg-rose-100' : 'text-emerald-700 bg-emerald-100/70'}`}>
                    Rain: {weather.precipitationRiskPct}%
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 truncate mt-0.5" title={weather.agrometAdvisory}>
                  🌾 {weather.agrometAdvisory}
                </div>
              </div>
            </div>
          )}

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Bilingual Voice Assistant Trigger */}
            <button
              onClick={() => setAssistantModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 text-emerald-800 text-xs font-semibold transition-all shadow-xs"
              title="Open Bilingual Voice & Chat Assistant"
            >
              <Mic className="w-3.5 h-3.5 text-emerald-700 animate-pulse" />
              <span className="hidden sm:inline">शेतकरी मित्र</span>
              <span className="text-[11px] text-emerald-600 font-normal hidden md:inline">• Voice AI</span>
            </button>

            {/* Quick Role Switcher Pill */}
            <div className="relative">
              <button
                onClick={() => setRoleMenuOpen(!roleMenuOpen)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all shadow-xs hover:border-slate-300 ${currentConfig.color}`}
              >
                <currentConfig.icon className="w-4 h-4" />
                <div className="text-left hidden md:block">
                  <div className="leading-tight text-slate-900 font-bold">{currentConfig.label}</div>
                  <div className="text-[10px] text-slate-500 font-normal truncate max-w-[110px]">
                    {currentConfig.name.split(' ')[0]}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 opacity-60 ml-0.5" />
              </button>

              {roleMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-slate-200 shadow-xl py-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                      Switch Active Persona (5 Roles RBAC)
                    </span>
                    <span className="text-xs text-slate-600">
                      Explore platform workflows tailored to each stakeholder.
                    </span>
                  </div>

                  <div className="py-1">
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
                          className={`w-full px-4 py-2.5 text-left flex items-start gap-3 hover:bg-slate-50 transition-colors ${
                            isSelected ? 'bg-emerald-50/70' : ''
                          }`}
                        >
                          <div className={`p-2 rounded-lg border mt-0.5 ${cfg.color}`}>
                            <cfg.icon className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-900">{cfg.label}</span>
                              {isSelected && (
                                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                                  Active
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-700 font-medium truncate">{cfg.name}</p>
                            <p className="text-[10px] text-slate-400 truncate">{cfg.org}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="px-4 py-2 border-t border-slate-100 bg-slate-50 text-[10px] text-slate-500 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Role permissions verified against KisanSetu RBAC rules</span>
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
