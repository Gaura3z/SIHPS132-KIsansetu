import React, { useEffect, useState } from 'react';
import {
  Truck,
  MapPin,
  Clock,
  CheckCircle2,
  Navigation,
  FileText,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { fetchDeals } from '../../services/api.js';
import { TransactionDeal } from '../../types.js';
import { StatCard } from '../common/StatCard.js';
import { Badge } from '../common/Badge.js';

export const LogisticsDashboard: React.FC = () => {
  const [deals, setDeals] = useState<TransactionDeal[]>([]);

  useEffect(() => {
    fetchDeals().then(setDeals).catch(console.error);
  }, []);

  const dispatchedDeals = deals.filter(
    (d) =>
      d.currentState === 'LOGISTICS_COORDINATED' ||
      d.currentState === 'DISPATCHED' ||
      d.currentState === 'DELIVERED'
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-900 to-amber-800 text-white rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-amber-700/60 border border-amber-400/30 text-amber-100 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                All-India Motor Transport Congress Registered
              </span>
              <span className="text-xs text-amber-200">Kisan Express Agri Transit Fleet</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif">
              Agri Fleet Logistics & Dispatch Operations
            </h1>
            <p className="text-xs sm:text-sm text-amber-200 mt-1 max-w-2xl">
              Farmgate pickup scheduling, e-way bill generation, verified driver assignment, and Google Routes transit telemetry.
            </p>
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Vehicles in Active Transit"
          value="6 Vehicles"
          subvalue="Bolero, Tata 407, Eicher"
          icon={Truck}
          badgeText="Live GPS"
          badgeVariant="emerald"
        />
        <StatCard
          label="Active Scheduled Consignments"
          value={`${dispatchedDeals.length} Trips`}
          subvalue="Dindori to Navi Mumbai / Pune"
          icon={Navigation}
          badgeText="On Time"
          badgeVariant="blue"
        />
        <StatCard
          label="E-Way Bill Compliance"
          value="100% Tax-Paid"
          subvalue="Integrated with GSTN Portal"
          icon={ShieldCheck}
          badgeText="Verified"
          badgeVariant="amber"
        />
      </div>

      {/* Active Consignments */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-base text-slate-900 font-serif">
              Live Farmgate Consignments & E-Way Bills
            </h3>
            <p className="text-xs text-slate-500">
              Assigned vehicles, pickup schedule, and destination delivery tracking.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {dispatchedDeals.map((deal) => (
            <div
              key={deal.id}
              className="p-4 rounded-xl border border-slate-200/80 bg-white hover:border-slate-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs bg-slate-100 text-slate-800 px-2 py-0.5 rounded">
                    {deal.dealNumber}
                  </span>
                  <Badge variant="blue" size="sm">
                    {deal.currentState}
                  </Badge>
                  <span className="font-serif font-bold text-slate-900 text-sm">
                    {deal.agreedQuantityQuintals} Qtl {deal.crop}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  Route: <span className="font-semibold text-slate-800">Dindori Farmgate → Vashi APMC Hub</span> (194 km)
                </p>
                {deal.logistics && (
                  <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                    Vehicle: {deal.logistics.vehicleNumber} ({deal.logistics.vehicleType}) • Driver Phone: {deal.logistics.driverPhone}
                  </p>
                )}
              </div>

              <div className="text-right shrink-0">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  Freight Value
                </span>
                <span className="text-sm font-bold text-emerald-700">
                  ₹{deal.logistics?.freightAmount?.toLocaleString() || '3,888'}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  Paid by: {deal.buyerOrg}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
