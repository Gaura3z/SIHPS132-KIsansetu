import React from 'react';
import {
  UserCheck,
  ShieldCheck,
  Building2,
  FileCheck2,
  MapPin,
  Landmark,
  Phone,
  CreditCard,
  Layers,
  Truck,
  Briefcase,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { Badge } from '../common/Badge.js';
import { UserRole } from '../../types.js';

export const ProfileView: React.FC = () => {
  const { user, role } = useAuth();
  const { language, t, formatNumber } = useLanguage();

  const roleHeaders: Record<
    UserRole,
    {
      title: { en: string; mr: string };
      badge: { en: string; mr: string };
      desc: { en: string; mr: string };
      docLabel: { en: string; mr: string };
      icon: any;
    }
  > = {
    FARMER: {
      title: { en: 'Farmer Profile & 7/12 Land Registry', mr: 'शेतकरी खाते व ७/१२ जमीन नोंदणी' },
      badge: { en: 'State Land Registry Verified', mr: 'राज्य महसूल प्रमाणित' },
      desc: {
        en: 'Authenticated agricultural landholding, FPO membership, and Direct Benefit Transfer (DBT) bank credentials.',
        mr: 'प्रमाणित शेतजमीन, FPO सभासदत्व व थेट बँक खात्यात पैसे (DBT) मिळण्याची माहिती.',
      },
      docLabel: { en: 'MahaBhulekh Digital 7/12 Extract', mr: 'महाराष्ट्र महाभूलेख डिजिटल ७/१२ उतारा' },
      icon: UserCheck,
    },
    FPO: {
      title: { en: 'FPO Corporate Profile & Packhouse Registry', mr: 'FPO अधिकृत नोंदणी व पॅकहाउस तपशील' },
      badge: { en: 'SFAC Registered FPC', mr: 'SFAC नोंदणीकृत शेतकरी कंपनी' },
      desc: {
        en: 'Ministry of Corporate Affairs CIN, smallholder aggregation capacity, and collective banking escrow.',
        mr: 'कंपनी व्यवहार मंत्रालय नोंदणी, सभासद शेतकरी क्षमता व संस्थात्मक बँक खाते.',
      },
      docLabel: { en: 'MCA Certificate of Incorporation', mr: 'कंपनी नोंदणी प्रमाणपत्र (CIN)' },
      icon: Building2,
    },
    BUYER: {
      title: { en: 'Institutional Buyer & Corporate GST Profile', mr: 'संस्थात्मक खरेदीदार व GST खाते' },
      badge: { en: 'GSTIN & APMC Trader License Verified', mr: 'GSTIN व APMC परवाना प्रमाणित' },
      desc: {
        en: 'Verified corporate procurement terminal, FSSAI quality license, and ICICI Escrow settlement account.',
        mr: 'प्रमाणित प्रक्रिया केंद्र, FSSAI अन्न सुरक्षा परवाना व बँक हमी एस्क्रो खाते.',
      },
      docLabel: { en: 'GSTIN & Food Processing License', mr: 'GST व अन्न प्रक्रिया उद्योग परवाना' },
      icon: Briefcase,
    },
    LOGISTICS: {
      title: { en: 'Fleet Operator & Vahan Commercial Permit', mr: 'वाहतूकदार ताफा व वाहन परवाना खाते' },
      badge: { en: 'Vahan Commercial Carrier Verified', mr: 'वाहन व्यावसायिक वाहक प्रमाणित' },
      desc: {
        en: 'Motor Vehicle Department commercial freight permit, FASTag GPS tracking, and freight payout escrow.',
        mr: 'मोटार वाहन विभाग अधिकृत परवाना, FASTag GPS ट्रॅकिंग व थेट भाडे बँक खाते.',
      },
      docLabel: { en: 'National Freight Carrier Permit', mr: 'राष्ट्रीय कृषी माल वाहतूक परवाना' },
      icon: Truck,
    },
    ADMIN: {
      title: { en: 'State APMC Regulatory Authority Profile', mr: 'शासकीय APMC नियामक व अधिकारी खाते' },
      badge: { en: 'Government of Maharashtra MSAMB', mr: 'महाराष्ट्र राज्य कृषी पणन मंडळ' },
      desc: {
        en: 'Statutory market oversight authority, APMC dispute arbitrator, and Agmarknet data inspector credentials.',
        mr: 'बाजार समिती नियंत्रण अधिकार, APMC वाद निवारण लवाद व अ‍ॅगमार्कनेट तपासणी पथक.',
      },
      docLabel: { en: 'Gazetted Officer Deputation ID', mr: 'शासकीय राजपत्रीत अधिकारी ओळखपत्र' },
      icon: ShieldCheck,
    },
  };

  const currentRoleConfig = roleHeaders[role] || roleHeaders.FARMER;
  const RoleIcon = currentRoleConfig.icon;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold font-serif text-slate-900 tracking-tight">
              {currentRoleConfig.title[language]}
            </h1>
            <Badge variant="emerald" size="sm">
              {currentRoleConfig.badge[language]}
            </Badge>
          </div>
          <p className="text-xs text-slate-500">
            {currentRoleConfig.desc[language]}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Personal / Organization Details */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-lg font-serif">
              <RoleIcon className="w-7 h-7 text-emerald-700" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-bold text-slate-900 text-base font-serif truncate">
                {user?.businessName || user?.name || 'Verified User'}
              </h2>
              <span className="text-xs text-slate-500 font-medium block truncate">
                {user?.villageOrCity || user?.district || 'Maharashtra'}
              </span>
              <div className="mt-1">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  {user?.verificationDocType || 'e-KYC Verified'}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>{language === 'mr' ? 'भूमिका (Role):' : 'Portal Role:'}</span>
              <span className="font-bold text-slate-900 uppercase">
                {role}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>{language === 'mr' ? 'मोबाईल:' : 'Mobile:'}</span>
              <span className="font-semibold text-slate-800 font-mono">
                {user?.phone || '+91 98224 51890'}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>{language === 'mr' ? 'जिल्हा (District):' : 'District:'}</span>
              <span className="font-semibold text-slate-800">
                {user?.district || 'Nashik'}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>{language === 'mr' ? 'दस्तऐवज क्र.:' : 'Document ID:'}</span>
              <span className="font-semibold text-emerald-800 font-mono truncate max-w-[160px]">
                {user?.verificationDocId || 'MH-VERIF-2026'}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>{language === 'mr' ? 'निवडलेली भाषा:' : 'Active Language:'}</span>
              <span className="font-semibold text-slate-800">
                {language === 'mr' ? 'मराठी (सक्रिय)' : 'English (Active)'}
              </span>
            </div>
          </div>
        </div>

        {/* Verification & Legal Document Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-slate-900 text-base font-serif">
                {currentRoleConfig.docLabel[language]}
              </h3>
            </div>
            <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
              {user?.verificationDocId || 'REG-MH-2026-OK'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">
                {language === 'mr' ? 'सत्यापन स्थिती' : 'Audit Status'}
              </span>
              <span className="font-bold text-emerald-700 text-sm flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {language === 'mr' ? 'प्रमाणित' : 'Verified'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">
                {language === 'mr' ? 'विश्वासार्हता गुण' : 'Trust Rating'}
              </span>
              <span className="font-bold text-slate-800 text-sm">
                ⭐ {user?.rating || '4.9'} / 5.0
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">
                {language === 'mr' ? 'एस्क्रो सुरक्षितता' : 'Escrow Protection'}
              </span>
              <span className="font-bold text-emerald-700 text-sm">
                100% Locked
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">
                {language === 'mr' ? 'स्थानिक APMC' : 'Assigned Hub'}
              </span>
              <span className="font-bold text-slate-800 text-sm truncate">
                {user?.district ? `${user.district} APMC` : 'Nashik APMC'}
              </span>
            </div>
          </div>

          {/* Bank & Escrow DBT Details */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-white border border-slate-200 text-slate-700">
                <Landmark className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-slate-900 block">
                  {language === 'mr'
                    ? 'बँक ऑफ महाराष्ट्र / ICICI सेटलमेंट'
                    : 'Bank of Maharashtra / ICICI Agri Escrow'}
                </span>
                <span className="text-slate-500 font-mono">
                  {language === 'mr'
                    ? 'खाते क्र: ६०४९२८१९०१२ • IFSC: MAHB0000421'
                    : 'A/C: 60492819012 • IFSC: MAHB0000421'}
                </span>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px] w-fit">
              {language === 'mr'
                ? 'थेट एस्क्रो बँक पेमेंटसाठी प्रमाणित'
                : 'Verified for Instant Escrow Release'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
