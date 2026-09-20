import React, { useEffect, useState } from 'react';
import {
  Building2,
  Layers,
  Users,
  PackageCheck,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  DollarSign
} from 'lucide-react';
import { fetchProduceLots, fetchBuyerDemands } from '../../services/api.js';
import { BuyerDemand, ProduceLot } from '../../types.js';
import { StatCard } from '../common/StatCard.js';
import { Badge } from '../common/Badge.js';

export const FpoDashboard: React.FC = () => {
  const [lots, setLots] = useState<ProduceLot[]>([]);
  const [demands, setDemands] = useState<BuyerDemand[]>([]);
  const [pooledLots, setPooledLots] = useState<string[]>([]);
  const [poolSuccess, setPoolSuccess] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchProduceLots(), fetchBuyerDemands()])
      .then(([l, d]) => {
        setLots(l);
        setDemands(d);
      })
      .catch(console.error);
  }, []);

  const totalAggregatedQtl = lots.reduce((acc, l) => acc + l.quantityQuintals, 0);

  const togglePoolLot = (id: string) => {
    setPooledLots((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreateCollectiveBatch = () => {
    if (pooledLots.length === 0) return;
    setPoolSuccess(
      `Successfully pooled ${pooledLots.length} member farmer lots into Collective Export Batch #SFPC-EXP-2026-09!`
    );
    setTimeout(() => setPoolSuccess(null), 4000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-900 to-indigo-800 text-white rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-indigo-700/60 border border-indigo-400/30 text-indigo-100 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                SFAC Registered FPC #MH-FPC-00912
              </span>
              <span className="text-xs text-indigo-200">1,240 Smallholder Members</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif">
              Sahyadri Farmer Producer Co. Aggregation Portal
            </h1>
            <p className="text-xs sm:text-sm text-indigo-200 mt-1 max-w-2xl">
              Consolidate smallholder member lots into standardized truckload batches for institutional buyers and export tenders.
            </p>
          </div>

          <button
            onClick={handleCreateCollectiveBatch}
            disabled={pooledLots.length === 0}
            className="px-5 py-2.5 rounded-xl bg-white text-indigo-900 disabled:opacity-40 hover:bg-indigo-50 text-xs font-bold transition-all shadow-sm flex items-center gap-2 shrink-0"
          >
            <Layers className="w-4 h-4 text-indigo-700" />
            <span>Pool Selected Lots ({pooledLots.length})</span>
          </button>
        </div>
      </div>

      {poolSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{poolSuccess}</span>
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Total Member Lots Available"
          value={`${lots.length} Lots`}
          subvalue={`${totalAggregatedQtl} Quintals`}
          icon={PackageCheck}
          badgeText="Ready to Pool"
          badgeVariant="emerald"
        />
        <StatCard
          label="Active Institutional Demands"
          value={`${demands.length} Bulk Buyers`}
          subvalue="Processors & Exporters"
          icon={Building2}
          badgeText="Immediate Dispatch"
          badgeVariant="blue"
        />
        <StatCard
          label="FPO Bargaining Premium"
          value="+₹180/Qtl"
          subvalue="Over individual mandi sale"
          icon={TrendingUp}
          badgeText="Collective Power"
          badgeVariant="amber"
        />
      </div>

      {/* Member Lots Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-base text-slate-900 font-serif">
              Member Smallholder Lots Available for Aggregation
            </h3>
            <p className="text-xs text-slate-500">
              Select lots to pool into collective supply contracts.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-600">
            {pooledLots.length} Lots Selected
          </span>
        </div>

        <div className="space-y-3">
          {lots.map((lot) => {
            const isSelected = pooledLots.includes(lot.id);
            return (
              <div
                key={lot.id}
                onClick={() => togglePoolLot(lot.id)}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                  isSelected
                    ? 'bg-indigo-50/70 border-indigo-400 ring-2 ring-indigo-600/20'
                    : 'bg-white border-slate-200/80 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => {}}
                    className="w-4 h-4 text-indigo-600 rounded border-slate-300 pointer-events-none"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{lot.crop}</span>
                      <Badge variant="emerald" size="sm">
                        {lot.grade}
                      </Badge>
                      <span className="text-xs text-slate-600 font-medium">
                        Farmer: {lot.farmerName}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {lot.variety} • {lot.village}, {lot.district} • Moisture: {lot.moisturePercentage}%
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-sm font-bold text-slate-900">
                    {lot.quantityQuintals} Quintals
                  </div>
                  <div className="text-xs text-emerald-700 font-semibold">
                    ₹{lot.expectedPricePerQtl}/Qtl base
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
