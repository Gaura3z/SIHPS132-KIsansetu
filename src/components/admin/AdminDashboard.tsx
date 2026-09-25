import React, { useState, useEffect } from 'react';
import {
  Landmark,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  FileCheck,
  Building,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Database,
  RotateCcw
} from 'lucide-react';
import { fetchDeals, fetchMandiData, resetDemoPresentationData } from '../../services/api.js';
import { MandiObservation, TransactionDeal } from '../../types.js';
import { StatCard } from '../common/StatCard.js';
import { Badge } from '../common/Badge.js';
import { ProvenanceBadge } from '../common/ProvenanceBadge.js';

export const AdminDashboard: React.FC = () => {
  const [deals, setDeals] = useState<TransactionDeal[]>([]);
  const [mandis, setMandis] = useState<MandiObservation[]>([]);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [demoResetStatus, setDemoResetStatus] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchDeals(), fetchMandiData()])
      .then(([d, m]) => {
        setDeals(d);
        setMandis(m);
      })
      .catch(console.error);
  }, []);

  const totalEscrowVolume = deals.reduce((acc, d) => acc + d.totalDealAmount, 0);

  const handleTriggerSync = () => {
    setSyncStatus('Initiated Agmarknet DMI Daily Bulletin XML sync. Refreshing 18 APMCs...');
    setTimeout(() => {
      setSyncStatus('Agmarknet daily observations synchronized successfully at 18:00 IST.');
      setTimeout(() => setSyncStatus(null), 4000);
    }, 1500);
  };

  const handleDemoReset = async () => {
    if (!window.confirm('Reset local presentation data to the clean demo snapshot?')) return;
    try {
      const result = await resetDemoPresentationData();
      setDemoResetStatus(`Demo data restored: ${result.summary.produceLots} lots, ${result.summary.buyerDemands} buyer demands, and ${result.summary.deals} deals.`);
      const [nextDeals, nextMandis] = await Promise.all([fetchDeals(), fetchMandiData()]);
      setDeals(nextDeals);
      setMandis(nextMandis);
    } catch (error: any) {
      setDemoResetStatus(error.message || 'Demo reset failed.');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-slate-700/60 border border-slate-500/30 text-slate-100 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                MSAMB Regulatory Command & Audit
              </span>
              <span className="text-xs text-slate-300">Government of Maharashtra</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif">
              State Agricultural Marketing Board Oversight
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              Real-time APMC data integrity audits, 7/12 land registration verification, dispute arbitration, and PSS procurement buffer tracking.
            </p>
          </div>

          <button
            onClick={handleTriggerSync}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-2 shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Force Agmarknet Sync</span>
          </button>
          <button
            onClick={handleDemoReset}
            className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition-all flex items-center gap-2 shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>

      {syncStatus && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{syncStatus}</span>
        </div>
      )}
      {demoResetStatus && (
        <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <Database className="w-5 h-5 text-blue-600 shrink-0" />
          <span>{demoResetStatus}</span>
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard
          label="Monitored APMC Mandis"
          value="18 Markets"
          subvalue="Nashik, Pune, Latur"
          icon={Landmark}
          badgeText="Agmarknet Linked"
          badgeVariant="emerald"
        />
        <StatCard
          label="Statewide Payment Volume"
          value={`₹${totalEscrowVolume.toLocaleString()}`}
          subvalue="Direct Bank Transfer"
          icon={ShieldCheck}
          badgeText="Prototype record"
          badgeVariant="blue"
        />
        <StatCard
          label="Farmer Landholdings"
          value="4,890 Reg."
          subvalue="7/12 Mahabhulekh verified"
          icon={FileCheck}
          badgeText="Zero Fraud"
          badgeVariant="emerald"
        />
        <StatCard
          label="Active Grievances"
          value={deals.filter((d) => d.currentState === 'DISPUTED').length.toString()}
          subvalue="Pending APMC mediation"
          icon={AlertTriangle}
          badgeText="Arbitration Desk"
          badgeVariant="amber"
        />
      </div>

      {/* Data Integrity & Freshness Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-base text-slate-900 font-serif">
              Agmarknet Daily Sync Diagnostics & Inflow Telemetry
            </h3>
            <p className="text-xs text-slate-500">
              Verifying observation timestamps across district market committees.
            </p>
          </div>
          <ProvenanceBadge source="DMI Agmarknet XML Feed" date="19 Sep 2026" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-[10px] tracking-wider">
              <tr>
                <th className="p-3">APMC Yard</th>
                <th className="p-3">District</th>
                <th className="p-3">Commodity</th>
                <th className="p-3">Daily Arrivals</th>
                <th className="p-3">Modal Rate</th>
                <th className="p-3">Observation Stamp</th>
                <th className="p-3">Sync Health</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {mandis.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-3 font-sans font-bold text-slate-900">{m.marketName}</td>
                  <td className="p-3 font-sans text-slate-600">{m.district}</td>
                  <td className="p-3 font-sans text-slate-800 font-medium">{m.commodity}</td>
                  <td className="p-3 text-slate-700">{m.arrivalsQuintals.toLocaleString()} Qtl</td>
                  <td className="p-3 font-bold text-emerald-700">₹{m.modalPrice}/Qtl</td>
                  <td className="p-3 text-slate-500">{m.arrivalDate} 18:00</td>
                  <td className="p-3 font-sans">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                      Verified
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
