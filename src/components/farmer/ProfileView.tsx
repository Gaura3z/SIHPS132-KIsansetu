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
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { Badge } from '../common/Badge.js';

export const ProfileView: React.FC = () => {
  const { user } = useAuth();
  const { language, t, formatNumber } = useLanguage();

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold font-serif text-slate-900 tracking-tight">
              {language === 'mr'
                ? 'शेतकरी खाते व ७/१२ जमीन नोंदणी'
                : 'Farmer Profile & 7/12 Land Registry'}
            </h1>
            <Badge variant="emerald" size="sm">
              {language === 'mr' ? 'राज्य महसूल प्रमाणित' : 'State Land Registry Verified'}
            </Badge>
          </div>
          <p className="text-xs text-slate-500">
            {language === 'mr'
              ? 'प्रमाणित शेतजमीन, FPO सभासदत्व व थेट बँक खात्यात पैसे (DBT) मिळण्याची माहिती.'
              : 'Authenticated agricultural landholding, FPO membership, and Direct Benefit Transfer (DBT) bank credentials.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Personal Details */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-lg font-serif">
              {language === 'mr' ? 'रप' : 'RP'}
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-base font-serif">
                {language === 'mr' ? 'रमेश बाळासाहेब पाटील' : (user?.name || 'Ramesh Balasaheb Patil')}
              </h2>
              <span className="text-xs text-slate-500 font-medium">
                {language === 'mr'
                  ? 'खेडगाव, तालुका दिंडोरी, जि. नाशिक'
                  : 'Khedgaon, Taluka Dindori, Dist. Nashik'}
              </span>
              <div className="mt-1">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  {language === 'mr' ? 'आधार ई-केवायसी प्रमाणित' : 'Aadhaar e-KYC Verified'}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>{language === 'mr' ? 'मोबाईल:' : 'Mobile:'}</span>
              <span className="font-semibold text-slate-800 font-mono">
                {user?.phone || '+91 98224 51890'}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>{language === 'mr' ? 'संलग्न FPO:' : 'FPO Affiliation:'}</span>
              <span className="font-semibold text-emerald-800">
                {language === 'mr' ? 'सह्याद्री फार्मर्स प्रोड्युसर कंपनी' : (user?.fpoName || 'Sahyadri Farmers Producer Co.')}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>{language === 'mr' ? 'निवडलेली भाषा:' : 'Selected Language:'}</span>
              <span className="font-semibold text-slate-800">
                {language === 'mr' ? 'मराठी (सक्रिय)' : 'English (Active)'}
              </span>
            </div>
          </div>
        </div>

        {/* 7/12 Land Record Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-slate-900 text-base font-serif">
                {language === 'mr'
                  ? 'महाराष्ट्र महाभूलेख डिजिटल ७/१२ उतारा'
                  : 'Maharashtra Mahabhulekh Digital 7/12 Land Record'}
              </h3>
            </div>
            <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
              {language === 'mr' ? 'गट क्र: १४२/२अ' : 'Gat No: 142/2A'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">
                {language === 'mr' ? 'सर्व्हे नंबर' : 'Survey Number'}
              </span>
              <span className="font-bold text-slate-800 text-sm">
                {language === 'mr' ? '१४२/२अ' : '142/2A'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">
                {language === 'mr' ? 'एकूण जमीन क्षेत्र' : 'Total Land Area'}
              </span>
              <span className="font-bold text-slate-800 text-sm">
                {language === 'mr' ? '४.५० एकर' : '4.50 Acres'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">
                {language === 'mr' ? 'सिंचन प्रकार' : 'Irrigation Status'}
              </span>
              <span className="font-bold text-emerald-700 text-sm">
                {language === 'mr' ? 'ठिबक सिंचन' : 'Drip Irrigated'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">
                {language === 'mr' ? 'मुख्य पिके' : 'Principal Crops'}
              </span>
              <span className="font-bold text-slate-800 text-sm">
                {language === 'mr' ? 'कांदा, टोमॅटो' : 'Onion, Tomato'}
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
                    ? 'बँक ऑफ महाराष्ट्र (दिंडोरी शाखा)'
                    : 'Bank of Maharashtra (Dindori Branch)'}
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
