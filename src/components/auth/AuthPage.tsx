import React, { useEffect, useState } from 'react';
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
  Eye,
  EyeOff,
  TrendingUp,
  Scale,
  Warehouse,
  Users,
  FileText,
  ChevronRight,
  ArrowLeft,
  Check,
  CloudSun,
  Landmark,
  Handshake,
  Car
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { UserRole, UserProfile } from '../../types.js';
import { registerUserAccount, loginUserAccount } from '../../services/api.js';

export const AuthPage: React.FC = () => {
  const { loginAsUser } = useAuth();
  const { language, setLanguage } = useLanguage();

  // Screen modes: 'LOGIN' | 'REGISTER' | 'MOBILE_LANDING'
  // On desktop: Split screen shows Hero (left) and Login/Register card (right).
  // On mobile: Switches between Mobile Landing, Mobile Sign In, and Mobile Register.
  const [authMode, setAuthMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [mobileScreen, setMobileScreen] = useState<'LANDING' | 'SIGNIN' | 'REGISTER'>('LANDING');
  const [selectedRole, setSelectedRole] = useState<UserRole>(() => {
    try {
      const requested = localStorage.getItem('kisansetu_requested_role') as UserRole | null;
      if (requested) localStorage.removeItem('kisansetu_requested_role');
      return requested && ['FARMER', 'FPO', 'BUYER', 'LOGISTICS', 'ADMIN'].includes(requested) ? requested : 'FARMER';
    } catch { return 'FARMER'; }
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showRoleSelectorModal, setShowRoleSelectorModal] = useState(false);

  // Sign In inputs
  const [mobileOrEmail, setMobileOrEmail] = useState('+91 98224 51890');
  const [password, setPassword] = useState('1234');
  const [rememberMe, setRememberMe] = useState(true);
  const [loginMethod, setLoginMethod] = useState<'MOBILE' | 'EMAIL'>('MOBILE');

  // Registration Multi-step inputs
  const [regStep, setRegStep] = useState<1 | 2 | 3>(1);
  const [regFullName, setRegFullName] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regTermsAgreed, setRegTermsAgreed] = useState(false);

  // Step 2 details
  const [regDistrict, setRegDistrict] = useState('Nashik');
  const [regVillage, setRegVillage] = useState('Khedgaon');
  const [regDocId, setRegDocId] = useState('');
  const [regOrgName, setRegOrgName] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [forgotPasswordMsg, setForgotPasswordMsg] = useState(false);

  const roleConfigs: Record<
    UserRole,
    {
      title: string;
      mrTitle: string;
      desc: string;
      mrDesc: string;
      subtext: string;
      icon: any;
      color: string;
      btnColor: string;
      borderColor: string;
      bgLight: string;
      demoUser: UserProfile;
    }
  > = {
    FARMER: {
      title: 'Farmer',
      mrTitle: 'शेतकरी',
      desc: 'List your produce, get market options and connect with buyers',
      mrDesc: 'शेतमालाची नोंदणी करा, योग्य बाजारभाव मिळवा आणि खरेदीदारांशी थेट जोडा',
      subtext: 'Access market prices, buyer matching and bank payment records.',
      icon: User,
      color: 'text-emerald-700',
      btnColor: 'bg-emerald-600 hover:bg-emerald-700 text-white',
      borderColor: 'border-emerald-500',
      bgLight: 'bg-emerald-50 text-emerald-800',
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
      desc: 'Aggregate produce and sell to buyers with better prices',
      mrDesc: 'सभासदांचा शेतमाल एकत्र करून मोठ्या प्रमाणात चांगल्या भावात विका',
      subtext: 'Bulk aggregate produce, negotiate with buyers and monitor deliveries.',
      icon: Users,
      color: 'text-amber-600',
      btnColor: 'bg-amber-600 hover:bg-amber-700 text-white',
      borderColor: 'border-amber-500',
      bgLight: 'bg-amber-50 text-amber-800',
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
      mrTitle: 'संस्थात्मक खरेदीदार',
      desc: 'Post your demand and connect with verified farmers/FPOs',
      mrDesc: 'खरेदीची मागणी नोंदवा आणि प्रमाणित शेतकरी व FPO शी व्यवहार करा',
      subtext: 'Procure high quality farm produce with direct weighbridge and assay verification.',
      icon: Briefcase,
      color: 'text-blue-600',
      btnColor: 'bg-blue-600 hover:bg-blue-700 text-white',
      borderColor: 'border-blue-500',
      bgLight: 'bg-blue-50 text-blue-800',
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
      mrTitle: 'कृषी वाहतूकदार',
      desc: 'Accept transport jobs and manage vehicle dispatch & delivery',
      mrDesc: 'वाहतुकीच्या ऑर्डर्स स्वीकारा आणि सुरक्षित माल पोहोचवा',
      subtext: 'Accept freight requests, track trips and confirm delivery slips.',
      icon: Truck,
      color: 'text-purple-600',
      btnColor: 'bg-purple-600 hover:bg-purple-700 text-white',
      borderColor: 'border-purple-500',
      bgLight: 'bg-purple-50 text-purple-800',
      demoUser: {
        id: 'user-logistics-1',
        name: 'Maharashtra Kisan Express Fleet',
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
        businessName: 'Kisan Express Agri Transport',
        rating: 4.92,
      },
    },
    ADMIN: {
      title: 'Admin / Government',
      mrTitle: 'शासकीय APMC प्रशासक',
      desc: 'Verify users, monitor transactions and APMC dispute reconciliation',
      mrDesc: 'वापरकर्त्यांची तपासणी करा आणि व्यवहार व तक्रारींचे निवारण करा',
      subtext: 'Supervise APMC regulations, market health and conciliation desk.',
      icon: Landmark,
      color: 'text-slate-700',
      btnColor: 'bg-slate-800 hover:bg-slate-900 text-white',
      borderColor: 'border-slate-600',
      bgLight: 'bg-slate-100 text-slate-800',
      demoUser: {
        id: 'user-admin-1',
        name: 'Dr. Pravin Deshmukh, IAS',
        phone: '+91 94220 11234',
        email: 'admin.msamb@maharashtra.gov.in',
        role: 'ADMIN',
        district: 'Pune',
        state: 'Maharashtra',
        villageOrCity: 'MSAMB Headquarters, Market Yard, Gultekdi, Pune',
        coordinates: { lat: 18.4967, lng: 73.8654 },
        verified: true,
        verificationDocType: 'Civil Service ID',
        verificationDocId: 'MH-MSAMB-ADM-7402',
        businessName: 'Maharashtra State Agricultural Marketing Board (MSAMB)',
        rating: 5.0,
      },
    },
  };

  const currentRole = roleConfigs[selectedRole];

  useEffect(() => {
    if (authMode === 'LOGIN') setMobileOrEmail(roleConfigs[selectedRole].demoUser.phone);
  }, [selectedRole, authMode]);

  // Set default demo inputs when role changes
  const handleSelectRole = (r: UserRole) => {
    setSelectedRole(r);
    const demo = roleConfigs[r].demoUser;
    setMobileOrEmail(demo.phone);
    setPassword('1234');
    setShowRoleSelectorModal(false);
  };

  const handleLoginSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    try {
      const demo = roleConfigs[selectedRole].demoUser;
      const result = await loginUserAccount(demo.phone, selectedRole, password || '1234');
      loginAsUser(result.user);
    } catch (err: any) {
      setErrorMessage(err.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regFullName || !regMobile || !regPassword) {
      setErrorMessage('Please fill in all mandatory fields (*)');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setErrorMessage('Passwords do not match');
      return;
    }
    if (!regTermsAgreed) {
      setErrorMessage('Please agree to Terms & Conditions and Privacy Policy');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    try {
      const newProfile: Partial<UserProfile> = {
        name: regFullName,
        phone: regMobile.startsWith('+91') ? regMobile : `+91 ${regMobile}`,
        email: regEmail || undefined,
        role: selectedRole,
        district: regDistrict,
        state: 'Maharashtra',
        villageOrCity: regVillage,
        securityPin: regPassword,
        verified: true,
        verificationDocId: regDocId || `MH-${selectedRole}-2026-REG`,
      };

      const result = await registerUserAccount(newProfile);
      setSuccessMessage('Account registered successfully! Logging you in...');
      setTimeout(() => {
        loginAsUser(result.user || (newProfile as UserProfile));
      }, 700);
    } catch (err: any) {
      setErrorMessage(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-between selection:bg-emerald-500 selection:text-white font-sans">
      {/* 
        ========================================================================
        DESKTOP & LAPTOP LAYOUT (Visible on md and up)
        Matching Image 1: Split Screen with Hero on Left and Login Card on Right
        ========================================================================
      */}
      <div className="hidden md:flex flex-col min-h-screen">
        {/* Main Content Area */}
        <div className="flex-1 relative flex overflow-hidden">
          {/* Left Side: Scenic Farm Sunset Hero Section */}
          <div className="flex-1 relative flex flex-col justify-between p-8 lg:p-12 z-10 text-white overflow-hidden">
            {/* Background Photographic Layer with Gradient Overlays */}
            <div className="absolute inset-0 z-0 bg-[#063423]">
              {/* Rich Photo of Indian Farmer in Golden Sunlit Wheat Field */}
              <img
                src="https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=2000&q=80"
                alt="Maharashtra Farm Sunrise"
                className="w-full h-full object-cover object-center opacity-30 mix-blend-luminosity scale-105 transition-transform duration-1000"
              />
              {/* Dark emerald green gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/95 via-emerald-900/90 to-emerald-950/80" />
              <div className="absolute inset-0 bg-radial-at-tl from-emerald-500/20 via-transparent to-black/60" />
            </div>

            {/* Top Brand & Language Bar */}
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-0.5 shadow-lg shadow-emerald-900/40 flex items-center justify-center">
                  <div className="w-full h-full bg-emerald-900/40 rounded-[10px] flex items-center justify-center backdrop-blur-xs">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold tracking-tight text-white font-serif">
                      Kisan<span className="text-emerald-400 font-extrabold">Setu</span>
                    </span>
                    <span className="bg-emerald-900/80 border border-emerald-500/40 text-emerald-300 text-[11px] font-semibold px-2.5 py-0.5 rounded-full shadow-xs">
                      महाराष्ट्र शासन कृषी पणन
                    </span>
                  </div>
                  <p className="text-xs text-emerald-200/80 font-medium">
                    Maharashtra Transparent Agri-Marketing & Direct Trading Portal
                  </p>
                </div>
              </div>

              {/* Language Switcher */}
              <div className="flex items-center bg-black/30 backdrop-blur-md border border-white/10 rounded-lg p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setLanguage('mr')}
                  className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                    language === 'mr'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  मराठी
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                    language === 'en'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            {/* Middle Hero Heading & 2x2 Role Cards Grid */}
            <div className="relative z-10 max-w-2xl my-auto py-8">
              {/* Tagline Pill */}
              <div className="inline-flex items-center gap-2 text-emerald-400 text-xs font-bold tracking-widest uppercase mb-3">
                <span>SMART MARKETS</span>
                <span>•</span>
                <span>BETTER DECISIONS</span>
                <span>•</span>
                <span>STRONGER FARMERS</span>
              </div>

              {/* Main Heading */}
              <h1 className="text-4xl lg:text-5xl font-extrabold text-white leading-tight font-serif tracking-tight">
                Connecting Farmers to{' '}
                <span className="text-emerald-400">Better Opportunities</span>
              </h1>
              <p className="text-sm lg:text-base text-emerald-100/80 mt-3 font-normal leading-relaxed">
                Market insights • Buyer matching • Storage guidance • Transport support • Higher farmer returns
              </p>

              {/* 4 Role Selection Cards in 2x2 Grid */}
              <div className="grid grid-cols-2 gap-3.5 mt-7">
                {/* 1. Farmer */}
                <div
                  onClick={() => handleSelectRole('FARMER')}
                  className={`cursor-pointer rounded-2xl p-4 transition-all duration-200 border text-left flex items-start justify-between group ${
                    selectedRole === 'FARMER'
                      ? 'bg-white text-slate-900 shadow-xl border-emerald-400 ring-2 ring-emerald-400'
                      : 'bg-white/95 text-slate-800 hover:bg-white border-transparent hover:shadow-lg'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">
                        {language === 'mr' ? 'शेतकरी (Farmer)' : 'Farmer'}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 leading-snug line-clamp-2">
                        List your produce, get market options and connect with buyers
                      </p>
                    </div>
                  </div>
                  <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 ml-2 group-hover:translate-x-0.5 transition-transform">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>

                {/* 2. FPO / FPC */}
                <div
                  onClick={() => handleSelectRole('FPO')}
                  className={`cursor-pointer rounded-2xl p-4 transition-all duration-200 border text-left flex items-start justify-between group ${
                    selectedRole === 'FPO'
                      ? 'bg-white text-slate-900 shadow-xl border-amber-400 ring-2 ring-amber-400'
                      : 'bg-white/95 text-slate-800 hover:bg-white border-transparent hover:shadow-lg'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">
                        {language === 'mr' ? 'FPO / FPC' : 'FPO / FPC'}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 leading-snug line-clamp-2">
                        Aggregate produce and sell to buyers with better prices
                      </p>
                    </div>
                  </div>
                  <div className="w-7 h-7 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0 ml-2 group-hover:translate-x-0.5 transition-transform">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>

                {/* 3. Buyer */}
                <div
                  onClick={() => handleSelectRole('BUYER')}
                  className={`cursor-pointer rounded-2xl p-4 transition-all duration-200 border text-left flex items-start justify-between group ${
                    selectedRole === 'BUYER'
                      ? 'bg-white text-slate-900 shadow-xl border-blue-400 ring-2 ring-blue-400'
                      : 'bg-white/95 text-slate-800 hover:bg-white border-transparent hover:shadow-lg'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">
                        {language === 'mr' ? 'खरेदीदार (Buyer)' : 'Buyer'}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 leading-snug line-clamp-2">
                        Post your demand and connect with verified farmers/FPOs
                      </p>
                    </div>
                  </div>
                  <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 ml-2 group-hover:translate-x-0.5 transition-transform">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>

                {/* 4. Logistics Provider */}
                <div
                  onClick={() => handleSelectRole('LOGISTICS')}
                  className={`cursor-pointer rounded-2xl p-4 transition-all duration-200 border text-left flex items-start justify-between group ${
                    selectedRole === 'LOGISTICS'
                      ? 'bg-white text-slate-900 shadow-xl border-purple-400 ring-2 ring-purple-400'
                      : 'bg-white/95 text-slate-800 hover:bg-white border-transparent hover:shadow-lg'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                      <Truck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">
                        {language === 'mr' ? 'वाहतूकदार (Logistics)' : 'Logistics Provider'}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 leading-snug line-clamp-2">
                        Accept transport jobs and manage vehicle dispatch & delivery
                      </p>
                    </div>
                  </div>
                  <div className="w-7 h-7 rounded-full bg-purple-600 text-white flex items-center justify-center shrink-0 ml-2 group-hover:translate-x-0.5 transition-transform">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </div>

              {/* 4 Feature Badges */}
              <div className="flex flex-wrap items-center gap-3 mt-6">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-200 text-xs font-medium backdrop-blur-xs">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  Real Market Information
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-200 text-xs font-medium backdrop-blur-xs">
                  <Handshake className="w-3.5 h-3.5 text-emerald-400" />
                  Direct Buyer Matching
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-200 text-xs font-medium backdrop-blur-xs">
                  <Warehouse className="w-3.5 h-3.5 text-emerald-400" />
                  Storage Guidance
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-200 text-xs font-medium backdrop-blur-xs">
                  <Truck className="w-3.5 h-3.5 text-emerald-400" />
                  Transport Support
                </span>
              </div>

              {/* Quote Banner */}
              <div className="mt-6 flex items-center gap-3 bg-gradient-to-r from-emerald-900/60 to-teal-900/40 border border-emerald-500/30 rounded-xl px-4 py-2.5 max-w-xl backdrop-blur-xs">
                <span className="text-2xl text-emerald-400 font-serif leading-none">“</span>
                <p className="text-xs lg:text-sm text-emerald-100 font-medium italic">
                  Empowering Farmers with Information, Connections and Better Markets
                </p>
                <span className="text-2xl text-emerald-400 font-serif leading-none ml-auto">”</span>
              </div>
            </div>
          </div>

          {/* Right Side: Clean White Floating Auth Card */}
          <div className="w-[460px] lg:w-[490px] bg-slate-100/90 backdrop-blur-md p-6 lg:p-10 flex flex-col justify-center items-center relative z-20 shadow-2xl border-l border-slate-200">
            <div className="w-full bg-white rounded-3xl shadow-xl border border-slate-100 p-7 lg:p-8">
              {/* Header */}
              <div className="text-left mb-6">
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                  Welcome to <span className="text-emerald-600">KisanSetu</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {authMode === 'LOGIN'
                    ? 'Login to continue to your account'
                    : 'Create your account to start direct trading'}
                </p>
              </div>

              {/* Tab Switcher: Sign In vs New Registration */}
              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1.5 rounded-xl mb-6 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('LOGIN');
                    setErrorMessage(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg transition-all ${
                    authMode === 'LOGIN'
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('REGISTER');
                    setErrorMessage(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg transition-all ${
                    authMode === 'REGISTER'
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  New Registration
                </button>
              </div>

              {/* Active Role Card Banner */}
              <div className="bg-emerald-50/80 border border-emerald-100 rounded-2xl p-3.5 mb-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <span>Active Role:</span>
                      <span className="text-emerald-700 font-extrabold">{currentRole.title}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-1">
                      {currentRole.subtext}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowRoleSelectorModal(true)}
                  className="text-xs text-emerald-700 font-bold hover:underline shrink-0 flex items-center gap-1 ml-2"
                >
                  <span>⇄ Change Role</span>
                </button>
              </div>

              {/* Error / Success Notifications */}
              {errorMessage && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-red-500 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}
              {successMessage && (
                <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{successMessage}</span>
                </div>
              )}

              {/* MODE: SIGN IN */}
              {authMode === 'LOGIN' ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Mobile Number or Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Phone className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        value={mobileOrEmail}
                        onChange={(e) => setMobileOrEmail(e.target.value)}
                        placeholder="Enter mobile number or email"
                        required
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-slate-700">
                        Password / 4-Digit Security PIN
                      </label>
                      <button
                        type="button"
                        onClick={() => setForgotPasswordMsg(true)}
                        className="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password or 4-digit PIN"
                        required
                        className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {forgotPasswordMsg && (
                    <div className="text-[11px] text-amber-700 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                      Demo PIN for all personas is <strong>1234</strong>. You can sign in directly!
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm transition-all duration-150 cursor-pointer disabled:opacity-70 mt-2"
                  >
                    <span>Sign In as {currentRole.title}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  {/* Divider */}
                  <div className="relative my-4">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-slate-200" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-white px-2 text-slate-400 font-semibold">OR</span>
                    </div>
                  </div>

                  {/* Google Login Button */}
                  <button
                    type="button"
                    onClick={() => handleLoginSubmit()}
                    className="w-full py-2.5 px-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-xs flex items-center justify-center gap-3 transition-all cursor-pointer shadow-xs"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </button>
                </form>
              ) : (
                /* MODE: REGISTRATION */
                <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-left">
                  {/* Step Indicators */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">
                        {regStep}
                      </div>
                      <span className="text-xs font-bold text-slate-800">
                        {regStep === 1 ? 'Basic Details' : 'Role Information'}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 font-medium">Step {regStep} of 2</span>
                  </div>

                  {regStep === 1 ? (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          value={regFullName}
                          onChange={(e) => setRegFullName(e.target.value)}
                          placeholder="e.g. Ramesh Balasaheb Patil"
                          required
                          className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Mobile Number *
                        </label>
                        <div className="flex">
                          <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-slate-200 bg-slate-100 text-slate-600 text-xs font-medium">
                            +91
                          </span>
                          <input
                            type="tel"
                            value={regMobile}
                            onChange={(e) => setRegMobile(e.target.value)}
                            placeholder="98224 51890"
                            required
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-r-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Email Address (Optional)
                        </label>
                        <input
                          type="email"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="ramesh@gmail.com"
                          className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Password *
                          </label>
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            placeholder="Create password"
                            required
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Confirm *
                          </label>
                          <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            value={regConfirmPassword}
                            onChange={(e) => setRegConfirmPassword(e.target.value)}
                            placeholder="Re-enter password"
                            required
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                      </div>

                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (!regFullName || !regMobile || !regPassword) {
                              setErrorMessage('Please fill in Name, Mobile and Password');
                              return;
                            }
                            if (regPassword !== regConfirmPassword) {
                              setErrorMessage('Passwords do not match');
                              return;
                            }
                            setErrorMessage(null);
                            setRegStep(2);
                          }}
                          className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                        >
                          <span>Continue to Step 2</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Maharashtra District
                        </label>
                        <select
                          value={regDistrict}
                          onChange={(e) => setRegDistrict(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        >
                          <option value="Nashik">Nashik (नाशिक)</option>
                          <option value="Pune">Pune (पुणे)</option>
                          <option value="Amravati">Amravati (अमरावती)</option>
                          <option value="Nagpur">Nagpur (नागपूर)</option>
                          <option value="Solapur">Solapur (सोलापूर)</option>
                          <option value="Jalgaon">Jalgaon (जळगाव)</option>
                          <option value="Latur">Latur (लातूर)</option>
                          <option value="Ahilyanagar">Ahilyanagar (अहिल्यानगर)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Village / Taluka / Locality
                        </label>
                        <input
                          type="text"
                          value={regVillage}
                          onChange={(e) => setRegVillage(e.target.value)}
                          placeholder="e.g. Khedgaon, Dindori"
                          className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      {selectedRole === 'FARMER' && (
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            7/12 Land Survey Number (Optional)
                          </label>
                          <input
                            type="text"
                            value={regDocId}
                            onChange={(e) => setRegDocId(e.target.value)}
                            placeholder="e.g. Gat No. 142/3A"
                            className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                      )}

                      {(selectedRole === 'FPO' || selectedRole === 'BUYER') && (
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            {selectedRole === 'FPO' ? 'FPO / Society Name' : 'Company / Business Name'}
                          </label>
                          <input
                            type="text"
                            value={regOrgName}
                            onChange={(e) => setRegOrgName(e.target.value)}
                            placeholder={selectedRole === 'FPO' ? 'Sahyadri FPC' : 'Mahyco Foods Pvt Ltd'}
                            className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                      )}

                      <div className="flex items-start gap-2 pt-2">
                        <input
                          type="checkbox"
                          id="terms"
                          checked={regTermsAgreed}
                          onChange={(e) => setRegTermsAgreed(e.target.checked)}
                          className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500"
                        />
                        <label htmlFor="terms" className="text-[11px] text-slate-600 leading-tight">
                          I agree to the{' '}
                          <span className="text-emerald-700 font-semibold underline">
                            Terms & Conditions
                          </span>{' '}
                          and Privacy Policy
                        </label>
                      </div>

                      <div className="flex gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setRegStep(1)}
                          className="w-1/3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs cursor-pointer"
                        >
                          Back
                        </button>
                        <button
                          type="submit"
                          disabled={loading}
                          className="w-2/3 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                        >
                          <span>Complete Registration</span>
                          <Check className="w-4 h-4" />
                        </button>
                      </div>
                    </>
                  )}
                </form>
              )}

              {/* Trust Footer */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                <div className="flex items-center gap-1.5 text-emerald-800">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Bank Payment Records & APMC Rules</span>
                </div>
                <span className="text-slate-400">Maharashtra Agri Trade Gateway</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Full-Width Provenance Strip (Matching Image 1) */}
        <div className="bg-[#052317] border-t border-emerald-900/60 px-8 py-3.5 text-emerald-200/80 text-xs">
          <div className="max-w-7xl mx-auto grid grid-cols-4 gap-6">
            <div className="flex items-center gap-2.5">
              <Landmark className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <p className="font-bold text-white text-[11px]">Government Data</p>
                <p className="text-[10px] text-emerald-300/70">AGMARKNET / data.gov.in Mandi Prices</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <p className="font-bold text-white text-[11px]">Maps & Routes</p>
                <p className="text-[10px] text-emerald-300/70">Google Maps Routes API Distance & Travel</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <CloudSun className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <p className="font-bold text-white text-[11px]">Weather Information</p>
                <p className="text-[10px] text-emerald-300/70">Open-Meteo Weather Forecast & Risk</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Warehouse className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <p className="font-bold text-white text-[11px]">Warehouse Information</p>
                <p className="text-[10px] text-emerald-300/70">MSWC Directory & WDRA e-NWR Storage</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 
        ========================================================================
        MOBILE LAYOUT (Visible on screens < md)
        Matching Image 2: Dedicated Screens for Landing, Sign In, and Registration
        ========================================================================
      */}
      <div className="md:hidden flex-1 flex flex-col bg-slate-50 text-slate-900 min-h-screen">
        {/* MOBILE SCREEN 1: LANDING & ONBOARDING (Image 2 Left) */}
        {mobileScreen === 'LANDING' && (
          <div className="flex-1 flex flex-col justify-between p-4 pb-8 space-y-5 animate-in fade-in duration-200">
            {/* Top Brand Header */}
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-xs">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xl font-bold font-serif text-slate-900 tracking-tight">
                      Kisan<span className="text-emerald-600 font-extrabold">Setu</span>
                    </span>
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      महाराष्ट्र शासन
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500">
                    Maharashtra Transparent Agri-Marketing
                  </p>
                </div>
              </div>

              {/* Language Switcher */}
              <div className="flex items-center bg-slate-200/80 rounded-lg p-0.5 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    language === 'en' ? 'bg-emerald-700 text-white' : 'text-slate-600'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('mr')}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    language === 'mr' ? 'bg-emerald-700 text-white' : 'text-slate-600'
                  }`}
                >
                  मराठी
                </button>
              </div>
            </div>

            {/* Headline */}
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 leading-tight font-serif">
                Connecting Farmers to <span className="text-emerald-600">Better Opportunities</span>
              </h1>
              <p className="text-xs text-slate-600 mt-1 font-medium">
                Fair Prices • Direct Buyer Matching • Storage Guidance • Transport Support
              </p>
            </div>

            {/* 4 Feature Pills */}
            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="bg-emerald-50 border border-emerald-100 p-2 rounded-xl flex flex-col items-center">
                <TrendingUp className="w-5 h-5 text-emerald-600 mb-1" />
                <span className="text-[10px] font-bold text-slate-700">Market Prices</span>
              </div>
              <div className="bg-amber-50 border border-amber-100 p-2 rounded-xl flex flex-col items-center">
                <Users className="w-5 h-5 text-amber-600 mb-1" />
                <span className="text-[10px] font-bold text-slate-700">Verified Buyers</span>
              </div>
              <div className="bg-blue-50 border border-blue-100 p-2 rounded-xl flex flex-col items-center">
                <Warehouse className="w-5 h-5 text-blue-600 mb-1" />
                <span className="text-[10px] font-bold text-slate-700">Storage Options</span>
              </div>
              <div className="bg-purple-50 border border-purple-100 p-2 rounded-xl flex flex-col items-center">
                <Truck className="w-5 h-5 text-purple-600 mb-1" />
                <span className="text-[10px] font-bold text-slate-700">Transport Support</span>
              </div>
            </div>

            {/* Photo Card with Farmer Holding Golden Wheat */}
            <div className="relative rounded-2xl overflow-hidden shadow-md aspect-16/10 bg-emerald-900">
              <img
                src="https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=800&q=80"
                alt="Farmer holding crop"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                <div className="text-white">
                  <p className="text-xs font-medium italic">
                    “Empowering Farmers with Information, Connections and Better Markets”
                  </p>
                  <div className="flex gap-1 mt-2">
                    <span className="w-4 h-1 rounded-full bg-emerald-400" />
                    <span className="w-1.5 h-1 rounded-full bg-white/50" />
                    <span className="w-1.5 h-1 rounded-full bg-white/50" />
                  </div>
                </div>
              </div>
            </div>

            {/* "Get Started - Choose your role to continue" */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">Get Started</h2>
                <span className="text-[11px] text-slate-500">Choose your role to continue</span>
              </div>

              {/* 5 Mobile Role Cards */}
              <div className="space-y-2">
                {/* Farmer */}
                <div
                  onClick={() => {
                    handleSelectRole('FARMER');
                    setMobileScreen('SIGNIN');
                  }}
                  className="bg-white border border-slate-200 hover:border-emerald-500 p-3 rounded-2xl flex items-center justify-between shadow-xs active:bg-slate-50 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">Farmer</h4>
                      <p className="text-[11px] text-slate-500">List produce, get options & connect</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-emerald-600" />
                </div>

                {/* FPO */}
                <div
                  onClick={() => {
                    handleSelectRole('FPO');
                    setMobileScreen('SIGNIN');
                  }}
                  className="bg-white border border-slate-200 hover:border-amber-500 p-3 rounded-2xl flex items-center justify-between shadow-xs active:bg-slate-50 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">FPO / FPC</h4>
                      <p className="text-[11px] text-slate-500">Aggregate produce & sell together</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-amber-600" />
                </div>

                {/* Buyer */}
                <div
                  onClick={() => {
                    handleSelectRole('BUYER');
                    setMobileScreen('SIGNIN');
                  }}
                  className="bg-white border border-slate-200 hover:border-blue-500 p-3 rounded-2xl flex items-center justify-between shadow-xs active:bg-slate-50 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">Buyer</h4>
                      <p className="text-[11px] text-slate-500">Post demand & procure direct</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-blue-600" />
                </div>

                {/* Logistics */}
                <div
                  onClick={() => {
                    handleSelectRole('LOGISTICS');
                    setMobileScreen('SIGNIN');
                  }}
                  className="bg-white border border-slate-200 hover:border-purple-500 p-3 rounded-2xl flex items-center justify-between shadow-xs active:bg-slate-50 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                      <Truck className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">Logistics Provider</h4>
                      <p className="text-[11px] text-slate-500">Accept transport jobs & fleet</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-purple-600" />
                </div>

                {/* Admin */}
                <div
                  onClick={() => {
                    handleSelectRole('ADMIN');
                    setMobileScreen('SIGNIN');
                  }}
                  className="bg-white border border-slate-200 hover:border-slate-500 p-3 rounded-2xl flex items-center justify-between shadow-xs active:bg-slate-50 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                      <Landmark className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">Admin / Government</h4>
                      <p className="text-[11px] text-slate-500">Verify users & APMC market monitoring</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-600" />
                </div>
              </div>
            </div>

            {/* Mobile Footer */}
            <div className="text-center pt-2">
              <span className="text-xs font-bold text-emerald-800">KisanSetu</span>
              <p className="text-[10px] text-slate-500">Maharashtra Agri Trade Gateway</p>
            </div>
          </div>
        )}

        {/* MOBILE SCREEN 2: MOBILE SIGN IN (Image 2 Middle) */}
        {mobileScreen === 'SIGNIN' && (
          <div className="flex-1 flex flex-col justify-between p-4 pb-6 space-y-4 animate-in fade-in duration-200">
            {/* Header with Back Arrow & Language */}
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setMobileScreen('LANDING')}
                className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 shadow-xs cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold font-serif text-slate-900">
                  Kisan<span className="text-emerald-600">Setu</span>
                </span>
              </div>
              <div className="flex items-center bg-slate-200/80 rounded-lg p-0.5 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-2 py-1 rounded ${language === 'en' ? 'bg-emerald-700 text-white' : 'text-slate-600'}`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('mr')}
                  className={`px-2 py-1 rounded ${language === 'mr' ? 'bg-emerald-700 text-white' : 'text-slate-600'}`}
                >
                  मराठी
                </button>
              </div>
            </div>

            {/* Title */}
            <div className="text-center pt-2">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-md mb-2">
                <Sparkles className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 font-serif">Welcome Back</h2>
              <p className="text-xs text-slate-500">Login to continue as {currentRole.title}</p>
            </div>

            {/* Mobile / Email Tab Toggle */}
            <div className="grid grid-cols-2 border-b border-slate-200 text-xs font-bold text-center">
              <button
                type="button"
                onClick={() => setLoginMethod('MOBILE')}
                className={`py-2 border-b-2 transition-all cursor-pointer ${
                  loginMethod === 'MOBILE'
                    ? 'border-emerald-600 text-emerald-700 font-extrabold'
                    : 'border-transparent text-slate-500'
                }`}
              >
                Mobile Number
              </button>
              <button
                type="button"
                onClick={() => setLoginMethod('EMAIL')}
                className={`py-2 border-b-2 transition-all cursor-pointer ${
                  loginMethod === 'EMAIL'
                    ? 'border-emerald-600 text-emerald-700 font-extrabold'
                    : 'border-transparent text-slate-500'
                }`}
              >
                Email
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleLoginSubmit} className="space-y-3.5">
              {loginMethod === 'MOBILE' ? (
                <div>
                  <div className="relative flex">
                    <span className="inline-flex items-center px-3.5 rounded-l-xl border border-r-0 border-slate-200 bg-slate-100 text-slate-700 text-xs font-bold">
                      +91
                    </span>
                    <input
                      type="tel"
                      value={mobileOrEmail.replace('+91 ', '')}
                      onChange={(e) => setMobileOrEmail(e.target.value)}
                      placeholder="Enter mobile number"
                      required
                      className="w-full px-3.5 py-3 bg-white border border-slate-200 rounded-r-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <input
                    type="email"
                    value={mobileOrEmail}
                    onChange={(e) => setMobileOrEmail(e.target.value)}
                    placeholder="Enter email address"
                    required
                    className="w-full px-3.5 py-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs"
                  />
                </div>
              )}

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password or 4-digit PIN"
                  required
                  className="w-full pl-3.5 pr-10 py-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Remember me & Forgot Password */}
              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-1.5 text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => setForgotPasswordMsg(true)}
                  className="text-emerald-700 font-semibold text-[11px]"
                >
                  Forgot password?
                </button>
              </div>

              {/* Sign In Button */}
              <button
                type="submit"
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <span>Sign In →</span>
              </button>

              {/* Divider */}
              <div className="relative my-3">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-slate-50 px-2 text-slate-400 font-semibold">OR</span>
                </div>
              </div>

              {/* Google Button */}
              <button
                type="button"
                onClick={() => handleLoginSubmit()}
                className="w-full py-3 bg-white border border-slate-200 text-slate-700 font-semibold rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              {/* Register Link */}
              <div className="text-center pt-2">
                <span className="text-xs text-slate-500">Don't have an account? </span>
                <button
                  type="button"
                  onClick={() => setMobileScreen('REGISTER')}
                  className="text-xs font-bold text-emerald-700 underline"
                >
                  Register here
                </button>
              </div>
            </form>

            {/* Scenic Illustration Bottom Card (Image 2 Middle) */}
            <div className="bg-gradient-to-b from-emerald-100/60 to-emerald-200/50 rounded-2xl p-4 border border-emerald-200/60 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-900">Secure Access</p>
                  <p className="text-[10px] text-slate-600">APMC & WDRA verified</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-900">Role Dashboard</p>
                  <p className="text-[10px] text-slate-600">Tailored features</p>
                </div>
              </div>
            </div>

            {/* Trust Footer */}
            <div className="text-center text-[10px] text-slate-500 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Bank Payment Records & APMC Reconciliation Rules</span>
            </div>
          </div>
        )}

        {/* MOBILE SCREEN 3: MOBILE REGISTRATION (Image 2 Right) */}
        {mobileScreen === 'REGISTER' && (
          <div className="flex-1 flex flex-col justify-between p-4 pb-6 space-y-4 animate-in fade-in duration-200">
            {/* Header with Back Arrow & Language */}
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setMobileScreen('LANDING')}
                className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 shadow-xs cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-base font-bold text-slate-900 font-serif">Create Your Account</h2>
              <div className="flex items-center bg-slate-200/80 rounded-lg p-0.5 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-2 py-1 rounded ${language === 'en' ? 'bg-emerald-700 text-white' : 'text-slate-600'}`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('mr')}
                  className={`px-2 py-1 rounded ${language === 'mr' ? 'bg-emerald-700 text-white' : 'text-slate-600'}`}
                >
                  मराठी
                </button>
              </div>
            </div>

            <p className="text-xs text-slate-500 text-center">
              Join KisanSetu and be part of a transparent agri-trade ecosystem
            </p>

            {/* 3 Step Indicator Stepper */}
            <div className="flex items-center justify-center gap-6 py-2">
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shadow-xs">
                  1
                </div>
                <span className="text-[10px] font-bold text-slate-800 mt-1">Basic Details</span>
              </div>
              <div className="w-10 h-0.5 bg-slate-200" />
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center">
                  2
                </div>
                <span className="text-[10px] text-slate-400 mt-1">Additional</span>
              </div>
              <div className="w-10 h-0.5 bg-slate-200" />
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center">
                  3
                </div>
                <span className="text-[10px] text-slate-400 mt-1">Verification</span>
              </div>
            </div>

            {/* Select Role Radio Cards */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-2">Select Your Role</label>
              <div className="space-y-2">
                <div
                  onClick={() => setSelectedRole('FARMER')}
                  className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer ${
                    selectedRole === 'FARMER'
                      ? 'border-emerald-600 bg-emerald-50/70'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <User className="w-5 h-5 text-emerald-600" />
                    <div>
                      <p className="text-xs font-bold text-slate-900">Farmer</p>
                      <p className="text-[10px] text-slate-500">List produce & get market options</p>
                    </div>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      selectedRole === 'FARMER'
                        ? 'border-emerald-600 bg-emerald-600'
                        : 'border-slate-300'
                    }`}
                  >
                    {selectedRole === 'FARMER' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                </div>

                <div
                  onClick={() => setSelectedRole('FPO')}
                  className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer ${
                    selectedRole === 'FPO'
                      ? 'border-amber-600 bg-amber-50/70'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Users className="w-5 h-5 text-amber-600" />
                    <div>
                      <p className="text-xs font-bold text-slate-900">FPO / FPC</p>
                      <p className="text-[10px] text-slate-500">Aggregate produce & sell together</p>
                    </div>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      selectedRole === 'FPO'
                        ? 'border-amber-600 bg-amber-600'
                        : 'border-slate-300'
                    }`}
                  >
                    {selectedRole === 'FPO' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                </div>

                <div
                  onClick={() => setSelectedRole('BUYER')}
                  className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer ${
                    selectedRole === 'BUYER'
                      ? 'border-blue-600 bg-blue-50/70'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Briefcase className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-xs font-bold text-slate-900">Buyer</p>
                      <p className="text-[10px] text-slate-500">Post demand & procure verified lots</p>
                    </div>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      selectedRole === 'BUYER'
                        ? 'border-blue-600 bg-blue-600'
                        : 'border-slate-300'
                    }`}
                  >
                    {selectedRole === 'BUYER' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                </div>
              </div>
            </div>

            {/* Inputs: Basic Details */}
            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={regFullName}
                  onChange={(e) => setRegFullName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile Number *
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-slate-200 bg-slate-100 text-slate-600 text-xs font-bold">
                    +91
                  </span>
                  <input
                    type="tel"
                    value={regMobile}
                    onChange={(e) => setRegMobile(e.target.value)}
                    placeholder="Enter mobile number"
                    required
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-r-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address (Optional)
                </label>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="Enter email address"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Password *
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Create a password"
                  required
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-start gap-2 pt-1">
                <input
                  type="checkbox"
                  id="mobileTerms"
                  checked={regTermsAgreed}
                  onChange={(e) => setRegTermsAgreed(e.target.checked)}
                  className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500"
                />
                <label htmlFor="mobileTerms" className="text-[11px] text-slate-600 leading-tight">
                  I agree to the Terms & Conditions and Privacy Policy
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs mt-2"
              >
                <span>Next →</span>
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setMobileScreen('SIGNIN')}
                  className="text-xs text-slate-500 font-medium"
                >
                  Already have an account? <span className="text-emerald-700 font-bold">Sign In</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Role Selector Modal (When "Change Role" is clicked on Desktop) */}
      {showRoleSelectorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Select Stakeholder Role</h3>
              <button
                onClick={() => setShowRoleSelectorModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Choose the persona matching your role in the Maharashtra agricultural market:
            </p>
            <div className="space-y-2.5">
              {(Object.keys(roleConfigs) as UserRole[]).map((r) => {
                const config = roleConfigs[r];
                const Icon = config.icon;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => handleSelectRole(r)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                      selectedRole === r
                        ? 'border-emerald-600 bg-emerald-50/80 shadow-xs'
                        : 'border-slate-200 hover:border-emerald-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${config.bgLight}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">
                          {config.title} ({config.mrTitle})
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{config.desc}</p>
                      </div>
                    </div>
                    {selectedRole === r && <Check className="w-5 h-5 text-emerald-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
