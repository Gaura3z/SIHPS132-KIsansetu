import React, { useState } from 'react';
import {
  X,
  User,
  Building2,
  Truck,
  ShieldCheck,
  CheckCircle2,
  Phone,
  Lock,
  ArrowRight,
  Sparkles,
  FileText,
  MapPin,
  ChevronRight,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { UserRole, UserProfile } from '../../types.js';
import { registerUserAccount, loginUserAccount } from '../../services/api.js';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, setIsAuthModalOpen, loginAsUser, user: currentUser } = useAuth();
  const [authMode, setAuthMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [selectedRole, setSelectedRole] = useState<UserRole>('FARMER');

  // Form states
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [passwordOrOtp, setPasswordOrOtp] = useState('');
  const [fullName, setFullName] = useState('');
  const [orgName, setOrgName] = useState('');
  const [district, setDistrict] = useState('Latur');
  const [licenseOrDoc, setLicenseOrDoc] = useState('');
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isAuthModalOpen) return null;

  const roleMeta: Record<
    UserRole,
    {
      title: string;
      mrTitle: string;
      desc: string;
      icon: React.ComponentType<{ className?: string }>;
      color: string;
      demoUser: UserProfile;
    }
  > = {
    FARMER: {
      title: 'Farmer (Producer)',
      mrTitle: 'शेतकरी बांधव',
      desc: 'Sell harvest lots, access live mandi rates & record normal bank payments',
      icon: User,
      color: 'emerald',
      demoUser: {
        id: 'user-farmer-1',
        name: 'Ramesh Balasaheb Patil',
        phone: '+91 98224 51890',
        role: 'FARMER',
        district: 'Latur',
        state: 'Maharashtra',
        villageOrCity: 'Ausa Road, Latur',
        coordinates: { lat: 18.4088, lng: 76.5604 },
        verified: true,
        verificationDocType: '7/12 Land Record (सातबारा)',
        verificationDocId: '7/12-LATUR-44120',
        rating: 4.9,
      },
    },
    FPO: {
      title: 'Farmer Producer Co. (FPO)',
      mrTitle: 'शेतकरी उत्पादक संस्था',
      desc: 'Aggregate member farmer produce, negotiate institutional contracts & manage packhouses',
      icon: Building2,
      color: 'blue',
      demoUser: {
        id: 'user-fpo-1',
        name: 'Sahyadri Agri Farmer Producer Co.',
        phone: '+91 98220 88210',
        role: 'FPO',
        district: 'Nashik',
        state: 'Maharashtra',
        villageOrCity: 'Mohadi Packhouse Hub, Dindori',
        coordinates: { lat: 20.0894, lng: 73.8421 },
        verified: true,
        verificationDocType: 'MCA CIN Registration',
        verificationDocId: 'U01403MH2011PTC212345',
        fpoName: 'Sahyadri Farmers Producer Co. Ltd. (1,250 Members)',
        rating: 4.8,
      },
    },
    BUYER: {
      title: 'Institutional Buyer / Processor',
      mrTitle: 'संस्थात्मक खरेदीदार / प्रक्रिया उद्योग',
      desc: 'Post direct procurement demands, inspect digital quality assay & record payment terms',
      icon: Building2,
      color: 'purple',
      demoUser: {
        id: 'user-buyer-1',
        name: 'Vikram Singhania',
        businessName: 'Mahyco AgriFoods Pvt. Ltd.',
        phone: '+91 98230 11420',
        role: 'BUYER',
        district: 'Jalna',
        state: 'Maharashtra',
        villageOrCity: 'MIDC Phase-II, Jalna Hub',
        coordinates: { lat: 19.841, lng: 75.883 },
        verified: true,
        verificationDocType: 'GSTIN & APMC Trader License',
        verificationDocId: '27AAACM1944H1ZS',
        rating: 4.9,
      },
    },
    LOGISTICS: {
      title: 'Logistics & Fleet Transporter',
      mrTitle: 'कृषी माल वाहतूकदार',
      desc: 'Accept farmgate pickup routes, electronic e-Way bills & GPS tracking jobs',
      icon: Truck,
      color: 'amber',
      demoUser: {
        id: 'user-logistics-1',
        name: 'Ganesh Shinde',
        businessName: 'Kisan Express Agri Transit Fleet',
        phone: '+91 94222 10982',
        role: 'LOGISTICS',
        district: 'Latur',
        state: 'Maharashtra',
        villageOrCity: 'APMC Transport Yard, Latur',
        coordinates: { lat: 18.4088, lng: 76.5604 },
        verified: true,
        verificationDocType: 'Vahan Commercial Fleet Permit',
        verificationDocId: 'MH-VAHAN-COMM-8812',
        rating: 4.7,
      },
    },
    ADMIN: {
      title: 'Government APMC Mandi Admin',
      mrTitle: 'शासकीय APMC प्रशासक / नियंत्रक',
      desc: 'Monitor statutory MSP compliance, APMC auction logs, dispute tribunal & payment records',
      icon: ShieldCheck,
      color: 'slate',
      demoUser: {
        id: 'user-admin-1',
        name: 'Dr. Sudhir Deshpande',
        businessName: 'MSAMB & Latur APMC Market Committee',
        phone: '+91 94221 77201',
        role: 'ADMIN',
        district: 'Latur',
        state: 'Maharashtra',
        villageOrCity: 'District Collectorate Office, Latur',
        coordinates: { lat: 18.4088, lng: 76.5604 },
        verified: true,
        verificationDocType: 'Govt Officer ID (MSAMB / Agri Dept)',
        verificationDocId: 'GOV-MAHA-AGRI-1092',
        rating: 5.0,
      },
    },
  };

  const currentRoleMeta = roleMeta[selectedRole];

  const handleQuickDemoLogin = async (r: UserRole) => {
    const profile = roleMeta[r].demoUser;
    try {
      const result = await loginUserAccount(profile.phone, r, '1234');
      loginAsUser(result.user);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Demo sign in failed.');
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (authMode === 'LOGIN') {
      try {
        const res = await loginUserAccount(phoneOrEmail || currentRoleMeta.demoUser.phone, selectedRole, passwordOrOtp);
        setSubmittedMessage(`Welcome back! Logged in as ${res.user.name} (${res.user.role}).`);
        setTimeout(() => {
          loginAsUser(res.user);
        }, 500);
      } catch (err: any) {
        setErrorMessage(err?.message || 'Login failed. Please check your details and try again.');
      }
    } else {
      // Register
      const customUser: UserProfile = {
        id: `user-${selectedRole.toLowerCase()}-${Date.now()}`,
        name: fullName || `${selectedRole} Partner`,
        businessName: orgName || undefined,
        phone: phoneOrEmail || '+91 98000 12345',
        role: selectedRole,
        district: district,
        state: 'Maharashtra',
        villageOrCity: `${district} Center`,
        coordinates: { lat: 18.4088, lng: 76.5604 },
        verified: true,
        verificationDocType: selectedRole === 'FARMER' ? '7/12 Land Extract' : 'GSTIN / Official License',
        verificationDocId: licenseOrDoc || 'MH-VERIF-2026-REG',
        rating: 5.0,
      };

      try {
        const res = await registerUserAccount({ ...customUser, securityPin: passwordOrOtp });
        setSubmittedMessage(`Registration successful! Verified account created for ${res.user.name}.`);
        setTimeout(() => {
          loginAsUser(res.user);
        }, 500);
      } catch (err: any) {
        setErrorMessage(err?.message || 'Registration failed. Please try again.');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xl max-w-2xl w-full overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-200">
        {/* Top Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              🌾
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold font-serif text-white">
                KisanSetu Portal Access & Registration
              </h2>
              <p className="text-xs text-slate-300">
                Unified agricultural trading gateway for all Maharashtra market participants
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsAuthModalOpen(false)}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stakeholder Category Tabs */}
        <div className="p-3 bg-slate-100 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto">
          {(Object.keys(roleMeta) as UserRole[]).map((r) => {
            const isSelected = selectedRole === r;
            const Icon = roleMeta[r].icon;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setSelectedRole(r)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-white text-emerald-800 shadow-xs ring-1 ring-slate-200'
                    : 'text-slate-600 hover:bg-white/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{roleMeta[r].title.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-6">
          {/* Selected Role Callout & One-Click Demo Login */}
          <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-700 text-white uppercase tracking-wider">
                  Role: {selectedRole}
                </span>
                <span className="text-xs font-bold text-emerald-950 font-serif">
                  {currentRoleMeta.mrTitle}
                </span>
              </div>
              <p className="text-xs text-emerald-800 mt-1 leading-snug">
                {currentRoleMeta.desc}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleQuickDemoLogin(selectedRole)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-xs transition-all shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>1-Click Quick Demo Login</span>
            </button>
          </div>

          {/* Login vs Register Switch */}
          <div className="flex items-center p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setAuthMode('LOGIN')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                authMode === 'LOGIN'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Registered Login (लॉगिन)
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('REGISTER')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                authMode === 'REGISTER'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              New Registration (नवीन नोंदणी)
            </button>
          </div>

          {errorMessage && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {submittedMessage ? (
            <div className="p-4 rounded-2xl bg-emerald-100 text-emerald-900 text-center font-bold text-sm flex items-center justify-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-700" />
              <span>{submittedMessage}</span>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="space-y-4">
              {authMode === 'REGISTER' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {selectedRole === 'FARMER'
                        ? 'Farmer Full Name (शेतकऱ्याचे संपूर्ण नाव)'
                        : selectedRole === 'FPO'
                        ? 'FPO Company / Society Name'
                        : selectedRole === 'BUYER'
                        ? 'Company / Trading Firm Name'
                        : selectedRole === 'LOGISTICS'
                        ? 'Transport Agency / Fleet Name'
                        : 'Official Officer Name'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={
                        selectedRole === 'FARMER'
                          ? 'e.g. Ramesh Balasaheb Patil'
                          : selectedRole === 'FPO'
                          ? 'e.g. Latur Krishi Vikas FPC Ltd.'
                          : 'e.g. Mahyco Foods Pvt. Ltd.'
                      }
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-emerald-600/30"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Home District (जिल्हा)
                      </label>
                      <select
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-emerald-600/30"
                      >
                        <option value="Latur">Latur (लातूर)</option>
                        <option value="Nashik">Nashik (नाशिक)</option>
                        <option value="Pune">Pune (पुणे)</option>
                        <option value="Jalgaon">Jalgaon (जळगाव)</option>
                        <option value="Solapur">Solapur (सोलापूर)</option>
                        <option value="Amravati">Amravati (अमरावती)</option>
                        <option value="Chattrapati Sambhajinagar">Chattrapati Sambhajinagar</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {selectedRole === 'FARMER'
                          ? '7/12 Record / Aadhaar ID (सातबारा क्र.)'
                          : selectedRole === 'FPO'
                          ? 'MCA CIN / Society Reg #'
                          : selectedRole === 'BUYER'
                          ? 'GSTIN / APMC Trader License'
                          : selectedRole === 'LOGISTICS'
                          ? 'Commercial Vehicle / Vahan Fleet ID'
                          : 'Govt Employee ID / Code'}
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 7/12-LATUR-44120"
                        value={licenseOrDoc}
                        onChange={(e) => setLicenseOrDoc(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-emerald-600/30"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Registered Mobile Number or Email (मोबाईल नंबर)
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="+91 98224 51890"
                    value={phoneOrEmail}
                    onChange={(e) => setPhoneOrEmail(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-emerald-600/30"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {authMode === 'LOGIN' ? 'Security PIN / 4-Digit OTP' : 'Create 4-Digit Security PIN'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    placeholder="••••"
                    maxLength={6}
                    value={passwordOrOtp}
                    onChange={(e) => setPasswordOrOtp(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-emerald-600/30 tracking-widest"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>
                  {authMode === 'LOGIN'
                    ? `Log In as ${currentRoleMeta.title.split(' ')[0]}`
                    : `Complete Registration for ${currentRoleMeta.title.split(' ')[0]}`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Security & Escrow Trust Footer */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center gap-1 font-medium text-emerald-800">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Prototype verification & bank-payment tracking
            </span>
            <span>Maharashtra Mandi Direct Trade</span>
          </div>
        </div>
      </div>
    </div>
  );
};
