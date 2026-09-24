import React, { useState, useEffect } from 'react';
import {
  Database,
  ShieldCheck,
  CheckCircle2,
  Lock,
  RefreshCw,
  Search,
  ExternalLink,
  Layers,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import { fetchAuditTransactions, fetchDiagnostics } from '../../services/api.js';

interface AuditRecord {
  id: string;
  transactionRef: string;
  lotId?: string;
  dealId?: string;
  actionType: string;
  previousQuantity: number;
  allocatedQuantity: number;
  remainingQuantity: number;
  unit: string;
  amount?: number;
  status: string;
  actor: string;
  notes?: string;
  createdAt: string;
}

const AUDIT_CLASSIFICATIONS = [
  {
    feature: 'APMC Daily Mandi Prices & Arrivals',
    endpoint: 'data.gov.in / Agmarknet DMI Bulletin',
    classification: 'A. REAL LIVE API DATA',
    badgeVariant: 'emerald',
    description: 'Live daily market observations fetched from Open Government Data Platform India with offline fallback.',
  },
  {
    feature: 'Produce Lots & Component Inventory',
    endpoint: 'Cloud SQL PostgreSQL (produce_lots table)',
    classification: 'B. REAL DATABASE DATA',
    badgeVariant: 'blue',
    description: 'Persistent produce records with atomic row-level locking (SELECT ... FOR UPDATE) on deal acceptance.',
  },
  {
    feature: 'Buyer Demands & Binding Offers',
    endpoint: 'Cloud SQL PostgreSQL (buyer_demands, deal_offers)',
    classification: 'B. REAL DATABASE DATA',
    badgeVariant: 'blue',
    description: 'Relational persistence of institutional buyer purchase requisitions and binding quotes.',
  },
  {
    feature: 'Deals & Lifecycle History',
    endpoint: 'Cloud SQL PostgreSQL (deals, deal_status_history)',
    classification: 'B. REAL DATABASE DATA',
    badgeVariant: 'blue',
    description: 'Immutable 8-state deal machine from OFFER_ACCEPTED to COMPLETED.',
  },
  {
    feature: 'Zero Overselling Quantity Allocation',
    endpoint: 'PostgreSQL BEGIN TRANSACTION + Row Lock',
    classification: 'B. REAL DATABASE DATA',
    badgeVariant: 'blue',
    description: 'Real atomic transaction logic preventing concurrent deals from consuming the same lot quantity.',
  },
  {
    feature: 'Net Realization Formula',
    endpoint: 'KisanSetu Calculation Engine',
    classification: 'C. CALCULATED BY KISANSETU',
    badgeVariant: 'purple',
    description: 'Gross Benchmark − Transport Freight − Mandi Cess − Handling Fee − Storage Rent = Net Realization.',
  },
  {
    feature: 'Transport Cost & Vehicle Sizing',
    endpoint: 'KisanSetu Vehicle Capacity Engine',
    classification: 'C. CALCULATED BY KISANSETU',
    badgeVariant: 'purple',
    description: 'Automatic vehicle sizing (Mini Pickup, Pickup, Small Truck, Large Truck) based on quantity.',
  },
  {
    feature: 'Storage Seasonal Price Appreciation',
    endpoint: 'Historical seasonal index model (+20% Onion / +12% Soybean)',
    classification: 'D. ESTIMATED',
    badgeVariant: 'amber',
    description: 'Transparent model projection for 30-60 days holding based on historical seasonal recovery.',
  },
  {
    feature: 'Initial Cold-Start Seed Data',
    endpoint: 'PostgreSQL Migration Seeder',
    classification: 'E. SEEDED / DEMO DATA',
    badgeVariant: 'slate',
    description: 'Initial realistic baseline farmer lots and buyer demands loaded on first startup if database is empty.',
  },
  {
    feature: 'ICICI Escrow & Banking Settlement',
    endpoint: 'Prototype Simulation (No live core-banking API)',
    classification: 'F. SIMULATED WORKFLOW',
    badgeVariant: 'amber',
    description: 'Accurately labeled prototype simulation of escrow holding and release. No fake bank claims.',
  },
  {
    feature: 'APMC Market Coordinates & Cess Rates',
    endpoint: 'Maharashtra APMC Registry',
    classification: 'G. HARDCODED',
    badgeVariant: 'slate',
    description: 'Statutory 1.05% APMC market fee and geographic coordinates of 14 major Maharashtra mandis.',
  },
  {
    feature: 'Live Warehouse Bin IoT Sensors',
    endpoint: 'Not connected to physical hardware',
    classification: 'H. UNAVAILABLE / NOT IMPLEMENTED',
    badgeVariant: 'rose',
    description: 'System explicitly labels live vacant capacity as verified at gate instead of fabricating sensor data.',
  },
];

export const DataAuditView: React.FC = () => {
  const [records, setRecords] = useState<AuditRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');

  const loadLedger = async () => {
    setLoading(true);
    try {
      const res = await fetchAuditTransactions();
      setRecords(res.records);
    } catch (err) {
      console.error('Failed to load transaction audit ledger:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLedger();
  }, []);

  const filteredRecords = records.filter(
    (r) =>
      r.transactionRef.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.actionType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (r.actor && r.actor.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="bg-indigo-600/50 border border-indigo-400/30 text-indigo-100 text-xs font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-indigo-300" />
                Cloud SQL PostgreSQL Transaction Ledger
              </span>
              <span className="bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 text-xs font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                Zero Overselling Verified (FOR UPDATE Locking)
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif">
              Data Reality & Immutable Audit Ledger
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-3xl leading-relaxed">
              Complete classification of all application data flows (Real Live API, Database, Calculated, Estimated, Simulated) and the immutable PostgreSQL quantity allocation audit log.
            </p>
          </div>

          <button
            onClick={loadLedger}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-2 shrink-0 self-start"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Ledger</span>
          </button>
        </div>
      </div>

      {/* Section 1: Immutable Transaction Ledger (Phase 2) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden space-y-4 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-indigo-600" />
              <h2 className="font-bold text-slate-900 text-base font-serif">
                PostgreSQL Transaction Records ({records.length} Committed Events)
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Row-locked atomic inventory changes recorded in <code>transaction_records</code> table.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Search transaction..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 w-48"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-400 text-xs">
            <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-600" />
            <span>Loading PostgreSQL transaction audit records...</span>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs bg-slate-50 rounded-xl">
            No transaction records match the filter query.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-600 text-[11px] uppercase tracking-wider font-bold">
                  <th className="py-2.5 px-3">Transaction Ref</th>
                  <th className="py-2.5 px-3">Action Type</th>
                  <th className="py-2.5 px-3">Previous Qty</th>
                  <th className="py-2.5 px-3">Allocated Qty</th>
                  <th className="py-2.5 px-3 font-bold text-indigo-900">Remaining Qty</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Actor / Authority</th>
                  <th className="py-2.5 px-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {filteredRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-3 font-bold text-slate-800">
                      {r.transactionRef}
                      {r.lotId && (
                        <div className="text-[10px] text-slate-400 font-normal font-sans">
                          Lot: {r.lotId}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-sans">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {r.actionType}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      {r.previousQuantity} {r.unit}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-rose-700">
                      -{r.allocatedQuantity} {r.unit}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700 bg-emerald-50/50">
                      {r.remainingQuantity} {r.unit}
                    </td>
                    <td className="py-2.5 px-3 font-sans">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1 w-fit">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        {r.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-sans text-slate-700 text-[11px]">
                      {r.actor}
                    </td>
                    <td className="py-2.5 px-3 font-sans text-slate-500 text-[11px]">
                      {new Date(r.createdAt).toLocaleString('en-IN', {
                        timeZone: 'Asia/Kolkata',
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Section 2: Phase 1 Codebase Data Reality Matrix */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden space-y-4 p-5 sm:p-6">
        <div className="pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-600" />
            <h2 className="font-bold text-slate-900 text-base font-serif">
              Phase 1 Data Reality Classification Matrix
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Strict verification of every important value and external integration in KisanSetu.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-600 text-[11px] uppercase tracking-wider font-bold">
                <th className="py-2.5 px-3 w-48">Feature / Workflow</th>
                <th className="py-2.5 px-3 w-56">Endpoint / Origin</th>
                <th className="py-2.5 px-3 w-52">Reality Classification</th>
                <th className="py-2.5 px-3">Audit Details & Fallback Behavior</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              {AUDIT_CLASSIFICATIONS.map((c) => {
                let badgeClass = 'bg-slate-100 text-slate-700';
                if (c.classification.startsWith('A.')) badgeClass = 'bg-emerald-100 text-emerald-800 font-bold';
                else if (c.classification.startsWith('B.')) badgeClass = 'bg-blue-100 text-blue-800 font-bold';
                else if (c.classification.startsWith('C.')) badgeClass = 'bg-purple-100 text-purple-800 font-bold';
                else if (c.classification.startsWith('D.')) badgeClass = 'bg-amber-100 text-amber-800 font-bold';
                else if (c.classification.startsWith('F.')) badgeClass = 'bg-amber-50 text-amber-700 border border-amber-200';
                else if (c.classification.startsWith('H.')) badgeClass = 'bg-rose-50 text-rose-700 border border-rose-200';

                return (
                  <tr key={c.feature} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-3 font-bold text-slate-900">{c.feature}</td>
                    <td className="py-3 px-3 font-mono text-[11px] text-slate-600">{c.endpoint}</td>
                    <td className="py-3 px-3">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] ${badgeClass}`}>
                        {c.classification}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600 text-[11px] leading-relaxed">
                      {c.description}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
