import React, { useState } from 'react';
import {
  User,
  Building2,
  Briefcase,
  Truck,
  ShieldCheck,
  CheckCircle2,
  Phone,
  Lock,
  ArrowRight,
  Sparkles,
  MapPin,
  FileText,
  AlertCircle,
  Eye,
  EyeOff,
  Globe,
  Award,
  ChevronRight,
  TrendingUp,
  Scale,
  DollarSign
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { UserRole, UserProfile } from '../../types.js';
import { registerUserAccount, loginUserAccount } from '../../services/api.js';
import { InfoHint } from '../common/InfoHint.js';

export const AuthPage: React.FC = () => {
  const { loginAsUser } = useAuth();
  const { language, setLanguage } = useLanguage();

  const [authMode, setAuthMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [selectedRole, setSelectedRole] = useState<UserRole>('FARMER');
  const [showPassword, setShowPassword] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [forgotPasswordMsg, setForgotPasswordMsg] = useState(false);

  // Common inputs
  const [mobileOrEmail, setMobileOrEmail] = useState('');
  const [password, setPassword] = useState('');

  // Role-specific Registration inputs
  // 1. Farmer: Name, Mobile, Village, District, State, Farm/location, Optional farmer verification (7/12)
  const [farmerName, setFarmerName] = useState('');
  const [farmerVillage, setFarmerVillage] = useState('');
  const [farmerDistrict, setFarmerDistrict] = useState('Nashik');
  const [farmerState, setFarmerState] = useState('Maharashtra');
  const [farmerFarmLocation, setFarmerFarmLocation] = useState('Khedgaon, Gat 142/2A');
  const [farmerDocId, setFarmerDocId] = useState('');

  // 2. FPO: FPO name, Representative name, Mobile, Registration info, Location
  const [fpoName, setFpoName] = useState('');
  const [fpoRepName, setFpoRepName] = useState('');
  const [fpoRegInfo, setFpoRegInfo] = useState('');
  const [fpoLocation, setFpoLocation] = useState('');

  // 3. Buyer: Business/company name, Representative, Mobile/email, GSTIN or business verification info
  const [buyerCompanyName, setBuyerCompanyName] = useState('');
  const [buyerRepName, setBuyerRepName] = useState('');
  const [buyerGstin, setBuyerGstin] = useState('');

  // 4. Logistics: Company/provider name, Owner/driver name, Mobile, Vehicle details, Vehicle type, Capacity, Service area
  const [logisticsProviderName, setLogisticsProviderName] = useState('');
  const [logisticsOwnerName, setLogisticsOwnerName] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [vehicleType, setVehicleType] = useState<'MINI_PICKUP' | 'PICKUP' | 'SMALL_TRUCK' | 'LARGE_TRUCK'>('PICKUP');
  const [vehicleCapacityQtl, setVehicleCapacityQtl] = useState('25');
  const [serviceArea, setServiceArea] = useState('Nashik & Adjacent APMC Corridors');

  const maharashtraDistricts = [
    'Nashik',
    'Pune',
    'Amravati',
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
    {
      title: string;
      mrTitle: string;
      subtitle: string;
      icon: React.ComponentType<{ className?: string }>;
      color: string;
      badgeText: string;
      demoUser: UserProfile;
    }
  > = {
    FARMER: {
      title: 'Farmer',
      mrTitle: 'शेतकरी बांधव',
      subtitle: 'Market prices, buyer matching and bank payment records.',
      icon: User,
      color: 'from-emerald-700 to-emerald-900',
      badgeText: 'Market and produce',
      demoUser: {
        id: 'user-farmer-1',
        name: 'Ramesh Balasaheb Patil',
        phone: '+91 98224 51890',
        email: 'ramesh.patil@krishak.gov.in',
        role: 'FARMER',
        district: 'Nashik',
        state: 'Maharashtra',
        villageOrCity: 'Dindori (Village Khedgaon)',
        coordinates: { lat: 20.2012, lng: 73.8322 },
        verified: true,
        verificationDocType: '7/12 Extract (Survey No. 142/3A)',
        verificationDocId: 'MH-NSK-DIN-2024-712-8841',
        fpoName: 'Sahyadri Farmers Producer Co.',
        rating: 4.9,
      },
    },
    FPO: {
      title: 'FPO / FPC',
      mrTitle: 'शेतकरी उत्पादक संस्था',
      subtitle: 'Combine member produce and sell in larger lots.',
      icon: Building2,
      color: 'from-blue-700 to-blue-900',
      badgeText: 'Aggregation workspace',
      demoUser: {
        id: 'user-fpo-1',
        name: 'Sahyadri Farmers Producer Co. Ltd.',
        phone: '+91 94231 66720',
        email: 'procurement@sahyadrifarmers.org',
        role: 'FPO',
        district: 'Nashik',
        state: 'Maharashtra',
        villageOrCity: 'Mohadi, Dindori Road, Nashik',
        coordinates: { lat: 20.0894, lng: 73.8421 },
        verified: true,
        verificationDocType: 'MCA CIN: U01403MH2011PTC212345',
        verificationDocId: 'SFPC-FPO-NAS-2011',
        businessName: 'Sahyadri Farmers Producer Co. (1,200 Member Smallholders)',
        rating: 4.95,
      },
    },
    BUYER: {
      title: 'Buyer',
      mrTitle: 'संस्थात्मक खरेदीदार / प्रक्रियादार',
      subtitle: 'Post demand, review lots and record payment terms.',
      icon: Briefcase,
      color: 'from-purple-700 to-purple-900',
      badgeText: 'Demand and offers',
      demoUser: {
        id: 'user-buyer-1',
        name: 'Mahyco AgriFoods & Fresh Sourcing',
        phone: '+91 98200 44321',
        email: 'sourcing@mahycofresh.com',
        role: 'BUYER',
        district: 'Thane',
        state: 'Maharashtra',
        villageOrCity: 'Vashi Agri Terminal, Navi Mumbai',
        coordinates: { lat: 19.076, lng: 72.9982 },
        verified: true,
        verificationDocType: 'GSTIN: 27AAACM1944H1ZS',
        verificationDocId: '27AAACM1944H1ZS',
        businessName: 'Mahyco AgriFoods Pvt. Ltd.',
        rating: 4.88,
      },
    },
    LOGISTICS: {
      title: 'Logistics Provider',
      mrTitle: 'कृषी माल वाहतूकदार / चालक',
      subtitle: 'Accept pickup jobs and update dispatch status.',
      icon: Truck,
      color: 'from-amber-700 to-amber-900',
      badgeText: 'Pickup and delivery',
      demoUser: {
        id: 'user-logistics-1',
        name: 'Maharashtra Kisan Express Cold Logistics',
        phone: '+91 99211 88765',
        email: 'dispatch@kisanexpress.in',
        role: 'LOGISTICS',
        district: 'Nashik',
        state: 'Maharashtra',
        villageOrCity: 'Ambad MIDC, Nashik',
        coordinates: { lat: 19.9572, lng: 73.7381 },
        verified: true,
        verificationDocType: 'National Goods Transport Permit & VAHAN Registered',
        verificationDocId: 'MH-15-TR-2023-9941',
        businessName: 'Kisan Express Agri Transport (Fleet of 45 GPS-enabled trucks)',
        rating: 4.92,
      },
    },
    ADMIN: {
      title: 'APMC / Admin',
      mrTitle: 'शासकीय APMC प्रशासक',
      subtitle: 'Review users, transactions and audit records.',
      icon: ShieldCheck,
      color: 'from-slate-700 to-slate-900',
      badgeText: 'Audit workspace',
      demoUser: {
        id: 'user-admin-1',
        name: 'Sunil Jagtap (Deputy Director - Market Intelligence)',
        phone: '+91 94220 11234',
        email: 'admin.msamb@maharashtra.gov.in',
        role: 'ADMIN',
        district: 'Pune',
        state: 'Maharashtra',
        villageOrCity: 'MSAMB Headquarters, Market Yard, Gultekdi, Pune',
        coordinates: { lat: 18.4967, lng: 73.8654 },
        verified: true,
        verificationDocType: 'Government of Maharashtra Civil Service ID',
        verificationDocId: 'MH-MSAMB-ADM-7402',
        businessName: 'Maharashtra State Agricultural Marketing Board (MSAMB)',
        rating: 5.0,
      },
    },
  };

  const currentRoleConfig = roleConfigs[selectedRole];
  const marathiRoleNames: Record<UserRole, string> = {
    FARMER: 'शेतकरी',
    FPO: 'शेतकरी उत्पादक संस्था',
    BUYER: 'खरेदीदार',
    LOGISTICS: 'वाहतूकदार',
    ADMIN: 'प्रशासक',
  };
  const marathiRoleDescriptions: Record<UserRole, string> = {
    FARMER: 'बाजारभाव पहा, खरेदीदार शोधा आणि पेमेंट नोंदवा.',
    FPO: 'सभासदांचा शेतमाल एकत्र करून विक्री करा.',
    BUYER: 'मागणी नोंदवा, लॉट तपासा आणि पेमेंट नोंदवा.',
    LOGISTICS: 'वाहतूक कामे स्वीकारा आणि पाठवणीची स्थिती अपडेट करा.',
    ADMIN: 'वापरकर्ते, व्यवहार आणि नोंदी तपासा.',
  };

  // Quick 1-Click Persona Login
  const handleQuickDemo = (r: UserRole) => {
    const demo = roleConfigs[r].demoUser;
    setSubmittedMessage(`Logging in as ${demo.name} (${r})...`);
    setTimeout(() => {
      loginAsUser(demo);
    }, 400);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (authMode === 'LOGIN') {
      try {
        const res = await loginUserAccount(mobileOrEmail.trim() || currentRoleConfig.demoUser.phone, selectedRole, password);
        setSubmittedMessage(`Welcome back! Successfully logged in as ${res.user.name}.`);
        setTimeout(() => {
          loginAsUser(res.user);
        }, 500);
      } catch (err: any) {
        setErrorMessage(err?.message || 'Login failed. Please check your details and try again.');
      }
    } else {
      // Role-specific Registration
      let newProfile: UserProfile;
      const uniqueId = `user-${selectedRole.toLowerCase()}-${Date.now().toString().slice(-5)}`;

      if (selectedRole === 'FARMER') {
        newProfile = {
          id: uniqueId,
          name: farmerName.trim() || 'Balasaheb Shinde (Farmer)',
          phone: mobileOrEmail.trim() || '+91 98220 12345',
          role: 'FARMER',
          district: farmerDistrict,
          state: farmerState,
          villageOrCity: `${farmerVillage || 'Khedgaon'}, ${farmerDistrict}`,
          coordinates: { lat: 20.2012, lng: 73.8322 },
          verified: Boolean(farmerDocId),
          verificationDocType: farmerDocId ? '7/12 Land Record (MahaBhumi)' : 'Unverified Self-Declaration',
          verificationDocId: farmerDocId || 'DEMO/VERIFICATION PENDING',
          rating: 5.0,
        };
      } else if (selectedRole === 'FPO') {
        newProfile = {
          id: uniqueId,
          name: fpoRepName.trim() || 'FPO Representative',
          businessName: fpoName.trim() || 'Gramin Vikas Farmer Producer Co.',
          phone: mobileOrEmail.trim() || '+91 98220 54321',
          role: 'FPO',
          district: farmerDistrict,
          state: 'Maharashtra',
          villageOrCity: fpoLocation.trim() || `${farmerDistrict} Hub`,
          coordinates: { lat: 20.0894, lng: 73.8421 },
          verified: Boolean(fpoRegInfo),
          verificationDocType: fpoRegInfo ? 'MCA CIN / Society Registration' : 'Self-Declared FPO',
          verificationDocId: fpoRegInfo || 'DEMO/VERIFICATION PENDING',
          fpoName: fpoName.trim() || 'Gramin Vikas Farmer Producer Co.',
          rating: 4.8,
        };
      } else if (selectedRole === 'BUYER') {
        newProfile = {
          id: uniqueId,
          name: buyerRepName.trim() || 'Authorized Buyer Rep',
          businessName: buyerCompanyName.trim() || 'AgriProcure Enterprises Ltd.',
          phone: mobileOrEmail.trim() || '+91 98200 98765',
          role: 'BUYER',
          district: farmerDistrict,
          state: 'Maharashtra',
          villageOrCity: `${farmerDistrict} Commercial Center`,
          coordinates: { lat: 19.076, lng: 72.9982 },
          verified: Boolean(buyerGstin),
          verificationDocType: buyerGstin ? 'GSTIN & APMC Trader License' : 'Verification In-Progress',
          verificationDocId: buyerGstin || 'DEMO/VERIFICATION PENDING',
          rating: 4.9,
        };
      } else {
        // LOGISTICS
        newProfile = {
          id: uniqueId,
          name: logisticsOwnerName.trim() || 'Fleet Owner / Driver',
          businessName: logisticsProviderName.trim() || 'Kisan Agri-Transit Express',
          phone: mobileOrEmail.trim() || '+91 99211 44332',
          role: 'LOGISTICS',
          district: farmerDistrict,
          state: 'Maharashtra',
          villageOrCity: `${farmerDistrict} Transport Yard`,
          coordinates: { lat: 19.9572, lng: 73.7381 },
          verified: Boolean(vehicleNumber),
          verificationDocType: vehicleNumber ? `Vahan Commercial Goods Permit (${vehicleType})` : 'Vehicle Verification Pending',
          verificationDocId: vehicleNumber || 'DEMO/VERIFICATION PENDING',
          rating: 4.9,
        };
      }

      try {
        const res = await registerUserAccount({ ...newProfile, securityPin: password });
        setSubmittedMessage(`Registration completed for ${res.user.name} (${selectedRole}). Redirecting to portal...`);
        setTimeout(() => {
          loginAsUser(res.user);
        }, 500);
      } catch (err: any) {
        setErrorMessage(err?.message || 'Registration failed. Please try again.');
      }
    }
  };

  return (
    <div className="auth-page-shell min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-950 text-slate-100 flex flex-col justify-between selection:bg-emerald-500 selection:text-white">
      {/* Top Header */}
      <header className="border-b border-slate-700/60 bg-slate-900/80 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white flex items-center justify-center font-bold text-xl shadow-lg">
              🌾
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold font-serif tracking-tight text-white">
                  Kisan<span className="text-emerald-400">Setu</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  महाराष्ट्र शासन कृषी पणन
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Maharashtra Transparent Agri-Marketing & Direct Trading Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Selector */}
            <div className="flex items-center bg-slate-800 p-0.5 rounded-xl border border-slate-700 text-xs">
              <button
                type="button"
                onClick={() => setLanguage('mr')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  language === 'mr' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
              >
                मराठी
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  language === 'en' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
              >
                English
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Authentication Flow Container */}
      <main className="auth-page-main flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-10 py-8 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Purpose & Persona Selector */}
          <div className="auth-hero-panel lg:col-span-5 space-y-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5 mb-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                {language === 'mr' ? 'अधिकृत वापरकर्ता प्रवेश' : 'KisanSetu Login'}
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold font-serif text-white tracking-tight">
                {authMode === 'LOGIN' ? 'Access KisanSetu Portal' : 'Register Your Profile'}
              </h1>
              <div className="mt-2 flex items-start gap-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                <span>{language === 'mr' ? 'आपली भूमिका निवडा आणि किसानसेतू सुरू करा.' : 'Choose your role and continue to KisanSetu.'}</span>
                <InfoHint title={language === 'mr' ? 'अधिक माहिती' : 'More information'}>
                  {language === 'mr' ? 'बाजारभाव, खरेदीदार, FPO आणि वाहतूक यांची माहिती एका ठिकाणी मिळवा.' : 'View market prices, buyers, FPO aggregation and transport in one place.'}
                </InfoHint>
              </div>
            </div>

            {/* Role Selection Tabs */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                {language === 'mr' ? 'आपली भूमिका निवडा' : 'Select your role'}
              </label>

              <div className="grid grid-cols-1 gap-2">
                {(['FARMER', 'FPO', 'BUYER', 'LOGISTICS'] as UserRole[]).map((r) => {
                  const cfg = roleConfigs[r];
                  const Icon = cfg.icon;
                  const isSelected = selectedRole === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setSelectedRole(r);
                        setSubmittedMessage(null);
                        setErrorMessage(null);
                      }}
                      className={`auth-role-card w-full p-3.5 rounded-2xl text-left border transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'bg-slate-800/90 border-emerald-500 shadow-md ring-1 ring-emerald-500/50 text-white'
                          : 'bg-slate-900/60 border-slate-700/80 hover:bg-slate-800/60 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            isSelected ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-xs sm:text-sm font-bold">{language === 'mr' ? marathiRoleNames[r] : cfg.title}</div>
                          <div className="text-[11px] text-slate-400">{language === 'mr' ? 'प्रोफाइल' : cfg.badgeText}</div>
                        </div>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 transition-transform ${isSelected ? 'text-emerald-400 translate-x-1' : 'text-slate-600'}`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Demo access is available without crowding the main login screen. */}
            <details className="group rounded-2xl border border-emerald-500/40 bg-gradient-to-br from-emerald-950/80 to-slate-900 text-xs shadow-lg">
              <summary className="flex cursor-pointer list-none items-center justify-between p-4 font-bold text-emerald-300">
                <span className="flex items-center gap-1.5"><Sparkles className="w-4 h-4 text-emerald-400" />{language === 'mr' ? 'डेमो लॉगिन' : 'Demo login'}</span>
                <span className="text-slate-400 group-open:rotate-180 transition-transform">⌄</span>
              </summary>
              <div className="space-y-3 px-4 pb-4">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-300 flex items-center gap-1.5 text-xs">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  {language === 'mr' ? 'एका क्लिकमध्ये लॉगिन' : 'One-click login'}
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-mono font-bold">
                  Instant Demo
                </span>
              </div>
              <p className="text-[11px] text-slate-300">
                  {language === 'mr' ? 'भूमिका निवडा आणि डेमो सुरू करा.' : 'Choose a role to open the demo dashboard.'}
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1">
                {(['FARMER', 'FPO', 'BUYER', 'LOGISTICS', 'ADMIN'] as UserRole[]).map((r) => {
                  const cfg = roleConfigs[r];
                  const Icon = cfg.icon;
                  const isCurrent = selectedRole === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => handleQuickDemo(r)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                        isCurrent
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400 shadow-md ring-1 ring-white/20'
                          : 'bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold truncate">
                          {r === 'ADMIN' ? 'Admin APMC' : cfg.title.split(' ')[0]}
                        </span>
                        <Icon className="w-3.5 h-3.5 opacity-80 shrink-0" />
                      </div>
                      <div className="text-[9px] opacity-75 font-mono truncate">
                        {cfg.demoUser.name.split(' ')[0]} • 1-Click ⚡
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => handleQuickDemo(selectedRole)}
                className="w-full mt-2 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>⚡ {language === 'mr' ? `${currentRoleConfig.title.split(' ')[0]} म्हणून १-क्लिक लॉगिन` : `1-Click Login as ${currentRoleConfig.title.split(' ')[0]}`}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              </div>
            </details>
          </div>

          {/* Right Column: Interactive Login / Register Form */}
          <div className="auth-form-panel lg:col-span-7 bg-slate-900/90 border border-slate-700 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-md">
            {/* Mode Switcher Tabs */}
            <div className="flex items-center p-1 bg-slate-800 rounded-2xl mb-6 border border-slate-700/80">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('LOGIN');
                  setSubmittedMessage(null);
                  setErrorMessage(null);
                }}
                className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  authMode === 'LOGIN' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>{language === 'mr' ? 'लॉगिन करा (Login)' : 'Sign In'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('REGISTER');
                  setSubmittedMessage(null);
                  setErrorMessage(null);
                }}
                className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  authMode === 'REGISTER' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>{language === 'mr' ? 'नवीन नोंदणी (Register)' : 'New Registration'}</span>
              </button>
            </div>

            {/* Banner for current selected persona */}
            <div className="mb-5 pb-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Active Persona
                </span>
                <h3 className="text-base font-bold text-white font-serif">{language === 'mr' ? marathiRoleNames[selectedRole] : currentRoleConfig.title}</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">{language === 'mr' ? marathiRoleDescriptions[selectedRole] : currentRoleConfig.subtitle}</p>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-emerald-400 border border-slate-700 font-mono shrink-0">
                {language === 'mr' ? 'प्रोफाइल' : currentRoleConfig.badgeText}
              </span>
            </div>

            {submittedMessage && (
              <div className="mb-5 p-4 rounded-2xl bg-emerald-900/60 border border-emerald-500/50 text-emerald-200 text-xs font-bold flex items-center gap-2.5 animate-in fade-in">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>{submittedMessage}</span>
              </div>
            )}

            {errorMessage && (
              <div className="mb-5 p-4 rounded-2xl bg-rose-900/60 border border-rose-500/50 text-rose-200 text-xs font-bold flex items-center gap-2.5 animate-in fade-in">
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* The Actual Dynamic Form */}
            <form onSubmit={handleFormSubmit} className="space-y-4">
              {/* -------------------------------------------------- */}
              {/* LOGIN FIELDS                                       */}
              {/* -------------------------------------------------- */}
              {authMode === 'LOGIN' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      {language === 'mr' ? 'मोबाईल नंबर किंवा ईमेल' : 'Mobile Number or Email Address'}
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        required
                        placeholder="+91 98224 51890 or user@krishak.gov.in"
                        value={mobileOrEmail}
                        onChange={(e) => setMobileOrEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-700 bg-slate-800/90 text-xs font-semibold text-white focus:bg-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-slate-300">
                        {language === 'mr' ? 'पासवर्ड / 4-अंकी पिन' : 'Password / 4-Digit Security PIN'}
                      </label>
                      <button
                        type="button"
                        onClick={() => setForgotPasswordMsg(true)}
                        className="text-[11px] font-medium text-emerald-400 hover:text-emerald-300 cursor-pointer"
                      >
                        {language === 'mr' ? 'पासवर्ड विसरलात?' : 'Forgot password?'}
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-700 bg-slate-800/90 text-xs font-semibold text-white focus:bg-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {forgotPasswordMsg && (
                    <div className="p-3 rounded-xl bg-slate-800 border border-slate-700 text-[11px] text-amber-300">
                      💡 For hackathon evaluation, click <strong>"Instant Prototype Demo Login"</strong> or enter any password to log in with verified test accounts.
                    </div>
                  )}
                </>
              )}

              {/* -------------------------------------------------- */}
              {/* REGISTRATION: ROLE-SPECIFIC FIELDS                 */}
              {/* -------------------------------------------------- */}
              {authMode === 'REGISTER' && (
                <>
                  {/* Role 1: FARMER */}
                  {selectedRole === 'FARMER' && (
                    <div className="space-y-3.5 animate-in fade-in">
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">
                          Farmer Full Name (शेतकऱ्याचे संपूर्ण नाव) *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Ramesh Balasaheb Patil"
                          value={farmerName}
                          onChange={(e) => setFarmerName(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800/90 text-xs font-semibold text-white focus:border-emerald-500"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            Village (गाव) *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Khedgaon"
                            value={farmerVillage}
                            onChange={(e) => setFarmerVillage(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800/90 text-xs font-semibold text-white focus:border-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            District (जिल्हा) *
                          </label>
                          <select
                            value={farmerDistrict}
                            onChange={(e) => setFarmerDistrict(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800/90 text-xs font-semibold text-white focus:border-emerald-500"
                          >
                            {maharashtraDistricts.map((d) => (
                              <option key={d} value={d}>
                                {d}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            Farm / Land Location
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Gat No. 142/2A, Dindori"
                            value={farmerFarmLocation}
                            onChange={(e) => setFarmerFarmLocation(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800/90 text-xs font-semibold text-white focus:border-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            7/12 Land Record / Verification ID (Optional)
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. 7/12-MH-NSK-44120"
                            value={farmerDocId}
                            onChange={(e) => setFarmerDocId(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800/90 text-xs font-semibold text-white focus:border-emerald-500"
                          />
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            Status will display as <span className="text-amber-400 font-semibold">{farmerDocId ? 'Verified' : 'Verification Pending'}</span>.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Role 2: FPO */}
                  {selectedRole === 'FPO' && (
                    <div className="space-y-3.5 animate-in fade-in">
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">
                          FPO / FPC Legal Entity Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Sahyadri Farmers Producer Co. Ltd."
                          value={fpoName}
                          onChange={(e) => setFpoName(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800/90 text-xs font-semibold text-white focus:border-emerald-500"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            Authorized Representative Name *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Vilas Shinde (Managing Director)"
                            value={fpoRepName}
                            onChange={(e) => setFpoRepName(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800/90 text-xs font-semibold text-white focus:border-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            MCA CIN / Society Reg No. (Optional)
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. U01403MH2011PTC212345"
                            value={fpoRegInfo}
                            onChange={(e) => setFpoRegInfo(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800/90 text-xs font-semibold text-white focus:border-emerald-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">
                          Central Packhouse / Aggregation Hub Location *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Mohadi Campus, Dindori Road, Nashik"
                          value={fpoLocation}
                          onChange={(e) => setFpoLocation(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800/90 text-xs font-semibold text-white focus:border-emerald-500"
                        />
                      </div>
                    </div>
                  )}

                  {/* Role 3: BUYER */}
                  {selectedRole === 'BUYER' && (
                    <div className="space-y-3.5 animate-in fade-in">
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">
                          Company / Trading Business Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Mahyco AgriFoods Pvt. Ltd."
                          value={buyerCompanyName}
                          onChange={(e) => setBuyerCompanyName(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800/90 text-xs font-semibold text-white focus:border-emerald-500"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            Authorized Representative Name *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Vikram Singhania"
                            value={buyerRepName}
                            onChange={(e) => setBuyerRepName(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800/90 text-xs font-semibold text-white focus:border-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            GSTIN / APMC Direct License No.
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. 27AAACM1944H1ZS"
                            value={buyerGstin}
                            onChange={(e) => setBuyerGstin(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800/90 text-xs font-semibold text-white focus:border-emerald-500 uppercase"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Role 4: LOGISTICS */}
                  {selectedRole === 'LOGISTICS' && (
                    <div className="space-y-3.5 animate-in fade-in">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            Logistics Agency / Fleet Name *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Kisan Express Agri Transit"
                            value={logisticsProviderName}
                            onChange={(e) => setLogisticsProviderName(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800/90 text-xs font-semibold text-white focus:border-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            Driver / Owner Name *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Ganesh Chavan"
                            value={logisticsOwnerName}
                            onChange={(e) => setLogisticsOwnerName(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800/90 text-xs font-semibold text-white focus:border-emerald-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            Vehicle Type *
                          </label>
                          <select
                            value={vehicleType}
                            onChange={(e) => setVehicleType(e.target.value as any)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800/90 text-xs font-semibold text-white focus:border-emerald-500"
                          >
                            <option value="MINI_PICKUP">Mini Pickup (Tata Ace - 15 Qtl)</option>
                            <option value="PICKUP">Pickup Truck (Bolero - 25 Qtl)</option>
                            <option value="SMALL_TRUCK">Small Truck (Eicher - 70 Qtl)</option>
                            <option value="LARGE_TRUCK">Large Multi-Axle (180 Qtl)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            Vehicle Number (Vahan) *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. MH-15-EG-4421"
                            value={vehicleNumber}
                            onChange={(e) => setVehicleNumber(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800/90 text-xs font-semibold text-white focus:border-emerald-500 uppercase"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            Payload Capacity (Quintals)
                          </label>
                          <input
                            type="number"
                            placeholder="25"
                            value={vehicleCapacityQtl}
                            onChange={(e) => setVehicleCapacityQtl(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800/90 text-xs font-semibold text-white focus:border-emerald-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">
                          Operational Service Area / Route Corridors *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Nashik, Lasalgaon, Pune & Vashi Agri Terminal"
                          value={serviceArea}
                          onChange={(e) => setServiceArea(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800/90 text-xs font-semibold text-white focus:border-emerald-500"
                        />
                      </div>
                    </div>
                  )}

                  {/* Common Credentials during Registration */}
                  <div className="pt-2 border-t border-slate-800/80 space-y-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        Mobile Number (मोबाईल नंबर) *
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="tel"
                          required
                          placeholder="+91 98224 51890"
                          value={mobileOrEmail}
                          onChange={(e) => setMobileOrEmail(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-700 bg-slate-800/90 text-xs font-semibold text-white focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        Create Security PIN / Password *
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-700 bg-slate-800/90 text-xs font-semibold text-white focus:border-emerald-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Primary authentication action */}
              <div className="flex flex-col items-center gap-3 mt-5">
                <button
                  type="submit"
                  className="w-full sm:flex-1 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>
                    {authMode === 'LOGIN'
                      ? `Sign In as ${currentRoleConfig.title.split(' ')[0]}`
                      : `Register as ${currentRoleConfig.title.split(' ')[0]}`}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>

              </div>
            </form>

            {/* Statutory Compliance Footer */}
            <div className="mt-6 pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-2">
              <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                Bank Payment Records & APMC Conciliation Rules
              </span>
              <span>Maharashtra Agri Trade Gateway</span>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>KisanSetu • Smart India Hackathon & Maharashtra Government Agri-Marketing Initiative</span>
          <span className="font-mono text-[11px] text-slate-400">Ver. 2.4-Production • Zero Simulated Over-Selling</span>
        </div>
      </footer>
    </div>
  );
};
