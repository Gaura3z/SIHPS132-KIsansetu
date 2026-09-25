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
  Globe,
  Award,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { UserRole } from '../../types.js';
import { SihComplianceModal } from '../common/SihComplianceModal.js';

export const TopBar: React.FC = () => {
  const { user, role, switchRole, weather, currentDistrict, changeDistrict, setAssistantModalOpen, setIsAuthModalOpen, logout } = useAuth();
  const { language, setLanguage, t, formatNumber } = useLanguage();
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [sihModalOpen, setSihModalOpen] = useState(false);

  const maharashtraDistricts = [
    { en: 'Nashik', mr: 'नाशिक' },
    { en: 'Amravati', mr: 'अमरावती' },
    { en: 'Pune', mr: 'पुणे' },
    { en: 'Nagpur', mr: 'नागपूर' },
    { en: 'Ahilyanagar', mr: 'अहिल्यानगर' },
    { en: 'Jalgaon', mr: 'जळगाव' },
    { en: 'Chattrapati Sambhajinagar', mr: 'छत्रपती संभाजीनगर' },
    { en: 'Latur', mr: 'लातूर' },
    { en: 'Solapur', mr: 'सोलापूर' },
    { en: 'Kolhapur', mr: 'कोल्हापूर' },
    { en: 'Satara', mr: 'सातारा' },
    { en: 'Sangli', mr: 'सांगली' },
    { en: 'Dharashiv', mr: 'धाराशिव' },
    { en: 'Buldhana', mr: 'बुलढाणा' },
  ];

  const roleConfigs: Record<
    UserRole,
    {
      label: { en: string; mr: string };
      name: { en: string; mr: string };
      org: { en: string; mr: string };
      icon: any;
      color: string;
      badge: { en: string; mr: string };
    }
  > = {
    FARMER: {
      label: { en: 'Farmer', mr: 'शेतकरी' },
      name: { en: 'Ramesh Balasaheb Patil', mr: 'रमेश बाळासाहेब पाटील' },
      org: { en: 'Nashik (Khedgaon, Dindori)', mr: 'नाशिक (खेडगाव, दिंडोरी)' },
      icon: Sprout,
      color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      badge: { en: '7/12 Land Record Verified', mr: '७/१२ जमीन नोंदणी प्रमाणित' },
    },
    FPO: {
      label: { en: 'FPO / FPC', mr: 'शेतकरी उत्पादक कंपनी (FPO)' },
      name: { en: 'Sahyadri Farmers Producer Co.', mr: 'सह्याद्री फार्मर्स प्रोड्युसर कंपनी' },
      org: { en: 'Mohadi, Dindori (1,240 Members)', mr: 'मोहाडी, दिंडोरी (१,२४० शेतकरी सभासद)' },
      icon: Building2,
      color: 'text-indigo-700 bg-indigo-50 border-indigo-200',
      badge: { en: 'SFAC Registered FPO', mr: 'SFAC नोंदणीकृत FPO' },
    },
    BUYER: {
      label: { en: 'Institutional Buyer', mr: 'संस्थात्मक खरेदीदार' },
      name: { en: 'Vikram Singhania (Mahyco Foods)', mr: 'विक्रम सिंघानिया (माहिको फूड्स)' },
      org: { en: 'Vashi / Jalna Processing Unit', mr: 'वाशी / जालना प्रक्रिया केंद्र' },
      icon: Briefcase,
      color: 'text-blue-700 bg-blue-50 border-blue-200',
      badge: { en: 'GST Verified Corporate', mr: 'GST प्रमाणित कॉर्पोरेट खरेदीदार' },
    },
    LOGISTICS: {
      label: { en: 'Logistics Provider', mr: 'वाहतूकदार / ट्रान्सपोर्ट' },
      name: { en: 'Ganesh Shinde (Kisan Express)', mr: 'गणेश शिंदे (किसान एक्स्प्रेस)' },
      org: { en: 'Maharashtra Agri Freight Fleet', mr: 'महाराष्ट्र कृषी वाहतूक ताफा' },
      icon: Truck,
      color: 'text-amber-700 bg-amber-50 border-amber-200',
      badge: { en: 'e-Way Bill Carrier Verified', mr: 'ई-वे बिल प्रमाणित वाहक' },
    },
    ADMIN: {
      label: { en: 'Government / Admin', mr: 'शासकीय प्रशासक' },
      name: { en: 'Dr. Pravin Deshmukh, IAS', mr: 'डॉ. प्रवीण देशमुख, भा.प्र.से.' },
      org: { en: 'MSAMB / Dept of Agriculture, GoM', mr: 'महाराष्ट्र राज्य कृषी पणन मंडळ' },
      icon: Landmark,
      color: 'text-purple-700 bg-purple-50 border-purple-200',
      badge: { en: 'State APMC Regulator', mr: 'राज्य बाजार समिती नियामक' },
    },
  };

  const currentConfig = roleConfigs[role] || roleConfigs['FARMER'];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Logo & National/State Affiliation */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 text-white flex items-center justify-center shadow-xs">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-slate-900 tracking-tight font-serif">
                  {language === 'mr' ? 'किसान' : 'Kisan'}
                  <span className="text-emerald-700">{language === 'mr' ? 'सेतु' : 'Setu'}</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {language === 'mr' ? 'कृषी पणन मंच' : 'Agri Trade Portal'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                {t.appTagline}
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
                      title={t.selectDistrict}
                    >
                      {maharashtraDistricts.map((d) => (
                        <option key={d.en} value={d.en}>
                          {language === 'mr' ? d.mr : d.en}
                        </option>
                      ))}
                    </select>
                  </div>
                  <span>{formatNumber(weather.temperatureC)}°C</span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-600 font-normal">{weather.condition}</span>
                  <span
                    className={`text-[10px] px-1 rounded font-mono font-medium ${
                      weather.precipitationRiskPct >= 30
                        ? 'text-rose-700 bg-rose-100'
                        : 'text-emerald-700 bg-emerald-100/70'
                    }`}
                  >
                    {t.rainLabel}: {formatNumber(weather.precipitationRiskPct)}%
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
            {/* Language Selector Toggle */}
            <div
              className="flex items-center bg-slate-100/90 p-0.5 rounded-xl border border-slate-200 shadow-2xs"
              title="Switch Platform Language / भाषा बदला"
            >
              <button
                type="button"
                onClick={() => setLanguage('mr')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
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
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  language === 'en'
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                English
              </button>
            </div>

            {/* Voice Assistant Trigger */}
            <button
              onClick={() => setAssistantModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 text-emerald-800 text-xs font-semibold transition-all shadow-xs cursor-pointer"
              title={t.voiceAssistantBtn}
            >
              <Mic className="w-3.5 h-3.5 text-emerald-700 animate-pulse" />
              <span className="hidden sm:inline">{t.voiceAssistantBtn}</span>
              <span className="text-[11px] text-emerald-600 font-normal hidden md:inline">
                • {t.voiceAssistantSub}
              </span>
            </button>

            {/* Login / Register Modal Button */}
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              {user?.name ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="truncate max-w-[100px]">{user.name.split(' ')[0]}</span>
                </>
              ) : (
                <span>{language === 'mr' ? 'नोंदणी / लॉगिन' : 'Login / Register'}</span>
              )}
            </button>

            {/* Quick Role Switcher Pill */}
            <div className="relative">
              <button
                onClick={() => setRoleMenuOpen(!roleMenuOpen)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all shadow-xs hover:border-slate-300 cursor-pointer ${currentConfig.color}`}
              >
                <currentConfig.icon className="w-4 h-4" />
                <div className="text-left hidden md:block">
                  <div className="leading-tight text-slate-900 font-bold">
                    {user?.name ? user.name.split(' ')[0] : currentConfig.label[language]}
                  </div>
                  <div className="text-[10px] text-slate-500 font-normal truncate max-w-[110px]">
                    {user?.name ? currentConfig.label[language] : currentConfig.name[language].split(' ')[0]}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 opacity-60 ml-0.5" />
              </button>

              {roleMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-slate-200 shadow-xl py-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                      {t.switchPersona}
                    </span>
                    <span className="text-xs text-slate-600">
                      {language === 'mr'
                        ? 'विविध घटकांनुसार (शेतकरी, FPO, खरेदीदार, वाहतूकदार) कार्यप्रवाह पहा.'
                        : 'Explore platform workflows tailored to each stakeholder.'}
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
                          className={`w-full px-4 py-2.5 text-left flex items-start gap-3 hover:bg-slate-50 transition-colors cursor-pointer ${
                            isSelected ? 'bg-emerald-50/70' : ''
                          }`}
                        >
                          <div className={`p-2 rounded-lg border mt-0.5 ${cfg.color}`}>
                            <cfg.icon className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-900">
                                {cfg.label[language]}
                              </span>
                              {isSelected && (
                                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                                  {t.activePersona}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-700 font-medium truncate">
                              {cfg.name[language]}
                            </p>
                            <p className="text-[10px] text-slate-400 truncate">
                              {cfg.org[language]}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="px-4 py-2 border-t border-slate-100 bg-slate-50 text-[10px] text-slate-500 flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{t.rbacNotice}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setRoleMenuOpen(false);
                        logout();
                      }}
                      className="text-rose-600 hover:text-rose-800 font-bold hover:underline cursor-pointer"
                    >
                      {language === 'mr' ? 'बाहेर पडा (Logout)' : 'Logout'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <SihComplianceModal
        isOpen={sihModalOpen}
        onClose={() => setSihModalOpen(false)}
      />
    </header>
  );
};
