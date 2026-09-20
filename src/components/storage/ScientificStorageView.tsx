import React, { useEffect, useState } from 'react';
import {
  Warehouse,
  ShieldCheck,
  Thermometer,
  Calendar,
  CheckCircle2,
  TrendingUp,
  MapPin,
  Clock,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { fetchStorageFacilities } from '../../services/api.js';
import { StorageFacility } from '../../types.js';
import { Badge } from '../common/Badge.js';

export const ScientificStorageView: React.FC = () => {
  const [facilities, setFacilities] = useState<StorageFacility[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedHoldingDays, setSelectedHoldingDays] = useState(45);
  const [holdingQuantity, setHoldingQuantity] = useState(65);

  useEffect(() => {
    fetchStorageFacilities()
      .then(setFacilities)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Storage Economics calculation:
  // Rent: ₹60/quintal per month (approx ₹2/day)
  // Historical seasonal price recovery for rabi onion between Sep and Nov is typically +₹300 to +₹450/quintal!
  const storageCostTotal = Math.round((60 / 30) * selectedHoldingDays * holdingQuantity);
  const expectedSurgePerQtl = selectedHoldingDays >= 60 ? 420 : selectedHoldingDays >= 40 ? 320 : 180;
  const grossGainTotal = expectedSurgePerQtl * holdingQuantity;
  const netStorageSurplus = grossGainTotal - storageCostTotal;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold font-serif text-slate-900 tracking-tight">
              Scientific Storage & Cold Chain
            </h1>
            <Badge variant="emerald" size="sm">
              MSWC & WDRA Accredited
            </Badge>
          </div>
          <p className="text-xs text-slate-500">
            Government accredited post-harvest storage facilities with negotiable warehouse receipts (e-NWR) eligible for bank pledge finance.
          </p>
        </div>
      </div>

      {/* Storage Holding ROI Simulator */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 shadow-md">
        <div className="flex items-center justify-between pb-4 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-bold font-serif text-white">
              Storage Holding Decision Calculator
            </h2>
          </div>
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
            Price Surge Modeling
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-5 text-xs">
          <div>
            <label className="text-slate-400 block mb-1">Holding Duration</label>
            <select
              value={selectedHoldingDays}
              onChange={(e) => setSelectedHoldingDays(Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-semibold"
            >
              <option value={30}>30 Days (1 Month)</option>
              <option value={45}>45 Days (Optimal Window)</option>
              <option value={60}>60 Days (2 Months)</option>
              <option value={90}>90 Days (Late Season)</option>
            </select>
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Produce Quantity</label>
            <input
              type="number"
              value={holdingQuantity}
              onChange={(e) => setHoldingQuantity(Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-semibold"
            />
          </div>

          <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Storage Cost</span>
            <span className="text-lg font-bold text-rose-400 mt-0.5 block">
              -₹{storageCostTotal.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-400">@ ₹60/Qtl/Month tariff</span>
          </div>

          <div className="p-3 bg-emerald-950/60 rounded-xl border border-emerald-600/40">
            <span className="text-emerald-300 block text-[10px] uppercase font-bold">Estimated Net Surplus</span>
            <span className="text-xl font-bold font-serif text-emerald-400 mt-0.5 block">
              +₹{netStorageSurplus.toLocaleString()}
            </span>
            <span className="text-[10px] text-emerald-300">Net in pocket after storage rent</span>
          </div>
        </div>
      </div>

      {/* Facilities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {facilities.map((fac) => (
          <div
            key={fac.id}
            className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  {fac.type}
                </span>
                <span className="text-xs font-mono font-semibold text-slate-500">
                  ₹{fac.ratePerQtlPerMonth}/Qtl/mo
                </span>
              </div>

              <h3 className="font-bold text-base text-slate-900 font-serif leading-tight">
                {fac.name}
              </h3>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {fac.address}, {fac.district}
              </p>

              <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-100 text-xs">
                <div>
                  <span className="text-slate-400 text-[10px] block">Capacity</span>
                  <span className="font-bold text-slate-800">{fac.totalCapacityQuintals} Qtl</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">Available</span>
                  <span className="font-bold text-emerald-700">{fac.availableCapacityQuintals} Qtl</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">Temp Control</span>
                  <span className="font-semibold text-slate-700">
                    {fac.temperatureControlled ? 'Active (1-4°C)' : 'Ambient Ventilated'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">Bank Loan</span>
                  <span className="font-semibold text-emerald-700">
                    {fac.pledgeLoanAvailable ? 'e-NWR Eligible' : 'Standard'}
                  </span>
                </div>
              </div>

              <div className="mt-3 text-xs text-slate-600">
                <span className="font-semibold text-slate-800">Insurance: </span>
                {fac.insuranceCovered ? 'Comprehensive Public Warehouse Covered' : 'Basic'}
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100">
              <button className="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-700 text-xs font-bold transition-colors flex items-center justify-center gap-1.5">
                <span>Book Storage Space</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
