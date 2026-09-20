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
  Layers
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { Badge } from '../common/Badge.js';

export const ProfileView: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold font-serif text-slate-900 tracking-tight">
              Farmer Profile & Land Records (७/१२ उतारा)
            </h1>
            <Badge variant="emerald" size="sm">
              State Land Registry Verified
            </Badge>
          </div>
          <p className="text-xs text-slate-500">
            Authenticated agricultural landholding, FPO membership, and Direct Benefit Transfer (DBT) bank credentials.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Personal Details */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-lg font-serif">
              RP
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-base font-serif">
                {user?.name || 'Ramesh Balasaheb Patil'}
              </h2>
              <span className="text-xs text-slate-500 font-medium">
                Khedgaon, Taluka Dindori, Dist. Nashik
              </span>
              <div className="mt-1">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  Aadhaar e-KYC Complete
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Mobile:</span>
              <span className="font-semibold text-slate-800">{user?.phone || '+91 98224 51890'}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>FPO Affiliation:</span>
              <span className="font-semibold text-emerald-800">
                {user?.fpoName || 'Sahyadri Farmers Producer Co.'}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Preferred Language:</span>
              <span className="font-semibold text-slate-800">मराठी (Marathi) / English</span>
            </div>
          </div>
        </div>

        {/* 7/12 Land Record Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-slate-900 text-base font-serif">
                Maharashtra Mahabhulekh Land Record (७/१२ उतारा)
              </h3>
            </div>
            <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
              Gat No: 142/2A
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Survey Number</span>
              <span className="font-bold text-slate-800 text-sm">142/2A</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Land Holding</span>
              <span className="font-bold text-slate-800 text-sm">4.50 Acres</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Irrigation Status</span>
              <span className="font-bold text-emerald-700 text-sm">Drip Irrigated</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Principal Crops</span>
              <span className="font-bold text-slate-800 text-sm">Onion, Tomato</span>
            </div>
          </div>

          {/* Bank & Escrow DBT Details */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-white border border-slate-200 text-slate-700">
                <Landmark className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-slate-900 block">Bank of Maharashtra (Dindori Branch)</span>
                <span className="text-slate-500 font-mono">A/C: 60492819012 • IFSC: MAHB0000421</span>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px] w-fit">
              Verified for Instant Escrow Release
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
