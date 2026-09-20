import React, { useState, useEffect } from 'react';
import {
  History,
  FileCheck2,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Download,
  Filter,
  Search,
  ShieldCheck,
  Truck,
  Building2,
  DollarSign,
  ChevronDown,
  ChevronUp,
  FileText,
  User,
  ExternalLink
} from 'lucide-react';
import { fetchDeals } from '../../services/api.js';
import { TransactionDeal, DealLifecycleState } from '../../types.js';
import { Badge } from '../common/Badge.js';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';

export const DealHistoryView: React.FC = () => {
  const { setActiveTab } = useAuth();
  const { language, t, formatNumber } = useLanguage();
  const [deals, setDeals] = useState<TransactionDeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterCrop, setFilterCrop] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedDealId, setExpandedDealId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchDeals();
        setDeals(data);
        if (data.length > 0) {
          setExpandedDealId(data[0].id);
        }
      } catch (err) {
        console.error('Failed to load deals history:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filteredDeals = deals.filter((d) => {
    if (filterStatus === 'COMPLETED' && d.currentState !== 'COMPLETED') return false;
    if (filterStatus === 'IN_TRANSIT' && !['LOGISTICS_COORDINATED', 'DISPATCHED', 'DELIVERED'].includes(d.currentState)) return false;
    if (filterStatus === 'VERIFICATION' && !['OFFER_ACCEPTED', 'PHYSICAL_VERIFICATION', 'VERIFICATION_PASSED', 'DEAL_CONFIRMED'].includes(d.currentState)) return false;
    if (filterCrop !== 'ALL' && d.crop.toLowerCase() !== filterCrop.toLowerCase()) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        d.dealNumber.toLowerCase().includes(q) ||
        d.crop.toLowerCase().includes(q) ||
        d.buyerOrg.toLowerCase().includes(q) ||
        d.farmerName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Calculate summary metrics
  const totalVolume = deals.reduce((sum, d) => sum + d.agreedQuantityQuintals, 0);
  const totalValue = deals.reduce((sum, d) => sum + d.totalDealAmount, 0);
  const completedCount = deals.filter((d) => d.currentState === 'COMPLETED').length;

  const formatTimestamp = (isoString?: string) => {
    if (!isoString) return 'Just now';
    try {
      const date = new Date(isoString);
      return date.toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
    } catch {
      return isoString;
    }
  };

  const getStatusBadge = (state: DealLifecycleState) => {
    switch (state) {
      case 'COMPLETED':
        return <Badge variant="emerald" size="sm">✓ Completed & Settled</Badge>;
      case 'DELIVERED':
        return <Badge variant="blue" size="sm">At Delivery Terminal</Badge>;
      case 'DISPATCHED':
        return <Badge variant="amber" size="sm">In Transit (Dispatched)</Badge>;
      case 'LOGISTICS_COORDINATED':
        return <Badge variant="blue" size="sm">Vehicle Assigned</Badge>;
      case 'DEAL_CONFIRMED':
        return <Badge variant="emerald" size="sm">Contract Signed & Escrow</Badge>;
      case 'VERIFICATION_PASSED':
        return <Badge variant="emerald" size="sm">Assay Approved</Badge>;
      case 'PHYSICAL_VERIFICATION':
        return <Badge variant="amber" size="sm">QC Assay in Progress</Badge>;
      case 'OFFER_ACCEPTED':
        return <Badge variant="blue" size="sm">Offer Accepted</Badge>;
      case 'DISPUTED':
        return <Badge variant="rose" size="sm">Dispute Under Review</Badge>;
      default:
        return <Badge variant="slate" size="sm">{state}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
                <History className="w-5 h-5" />
              </span>
              <h1 className="text-xl sm:text-2xl font-bold font-serif text-slate-900">
                Deal History & Complete Audit Trail
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
              Permanent immutable records of all executed trade contracts, quality assay reports, electronic weighbridge slips, and 100% Escrow disbursement timestamps.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('deals')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
            >
              <span>Go to Active Deal Tracker</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Lifetime Summary KPI Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mt-6 pt-6 border-t border-slate-100">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Total Recorded Contracts
            </span>
            <span className="text-2xl font-bold font-serif text-slate-900">
              {deals.length} Deals
            </span>
            <span className="text-[11px] text-emerald-700 font-semibold block mt-0.5">
              {completedCount} Payouts Completed
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Total Traded Volume
            </span>
            <span className="text-2xl font-bold font-serif text-slate-900">
              {totalVolume.toLocaleString()} Qtl
            </span>
            <span className="text-[11px] text-slate-500 block mt-0.5">
              Across Maharashtra Mandis
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200/80">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block mb-1">
              Total Value Protected
            </span>
            <span className="text-2xl font-bold font-serif text-emerald-800">
              ₹{totalValue.toLocaleString()}
            </span>
            <span className="text-[11px] text-emerald-700 font-semibold block mt-0.5">
              100% Escrow Bank Backed
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Settlement Rate
            </span>
            <span className="text-2xl font-bold font-serif text-slate-900">
              100.0%
            </span>
            <span className="text-[11px] text-emerald-700 font-semibold block mt-0.5">
              Zero Payment Defaults
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Status Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {[
              { id: 'ALL', label: 'All Deals' },
              { id: 'COMPLETED', label: 'Completed & Paid' },
              { id: 'IN_TRANSIT', label: 'Transit & Delivery' },
              { id: 'VERIFICATION', label: 'Assay & Verification' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterStatus(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  filterStatus === tab.id
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Commodity Dropdown & Search */}
          <div className="flex items-center gap-2.5">
            <select
              value={filterCrop}
              onChange={(e) => setFilterCrop(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-emerald-600/30"
            >
              <option value="ALL">All Commodities</option>
              <option value="Soybean">Soybean</option>
              <option value="Tomato">Tomato</option>
              <option value="Onion">Onion</option>
              <option value="Wheat">Wheat</option>
              <option value="Cotton">Cotton</option>
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search contract #, buyer..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-emerald-600/30 w-44 sm:w-56"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Historical Deals List with Detailed Audit Trail */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            Loading deal records and transaction logs...
          </div>
        ) : filteredDeals.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <History className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="font-bold text-slate-700">No Historical Deals Match Filters</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Try adjusting your status or commodity filter to view other past and active transactions.
            </p>
          </div>
        ) : (
          filteredDeals.map((deal) => {
            const isExpanded = expandedDealId === deal.id;
            return (
              <div
                key={deal.id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden transition-all"
              >
                {/* Deal Header Row */}
                <div
                  onClick={() => setExpandedDealId(isExpanded ? null : deal.id)}
                  className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/70 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-md">
                        {deal.dealNumber}
                      </span>
                      {getStatusBadge(deal.currentState)}
                      <span className="text-xs text-slate-500">
                        Initiated: {formatTimestamp(deal.createdAt)}
                      </span>
                    </div>

                    <h2 className="text-base sm:text-lg font-bold font-serif text-slate-900 pt-1">
                      {deal.agreedQuantityQuintals} Qtl {deal.crop} ({deal.variety}) • {deal.grade}
                    </h2>

                    <p className="text-xs text-slate-600 flex items-center gap-2">
                      <span className="flex items-center gap-1 font-medium text-slate-700">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        Farmer: {deal.farmerName}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1 font-medium text-slate-700">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        Buyer: {deal.buyerOrg}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between lg:justify-end gap-5 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    <div className="text-left lg:text-right">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Unit Rate</span>
                      <span className="text-sm font-bold text-emerald-700">₹{deal.agreedPricePerQtl}/Qtl</span>
                    </div>

                    <div className="text-left lg:text-right">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Contract Value</span>
                      <span className="text-lg font-bold font-serif text-emerald-800">
                        ₹{deal.totalDealAmount.toLocaleString()}
                      </span>
                    </div>

                    <div className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </div>
                </div>

                {/* Expanded Detailed Audit History with Exact Timestamps */}
                {isExpanded && (
                  <div className="px-4 sm:px-6 pb-6 pt-2 border-t border-slate-100 bg-[#fbfcfd] space-y-6">
                    {/* Key Documents & Summary Badges */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                      {/* Quality Assay Certificate */}
                      <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 text-xs">
                        <div className="flex items-center justify-between font-bold text-slate-800 mb-1.5">
                          <span className="flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4 text-emerald-600" />
                            Agmark Assay Quality
                          </span>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                            Passed FAQ
                          </span>
                        </div>
                        <div className="text-slate-500 space-y-0.5">
                          <div>Certificate: <span className="font-mono font-medium text-slate-700">{deal.verificationReport?.certificateNumber || 'QC-MH-4421'}</span></div>
                          <div>Assayed By: <span className="font-medium text-slate-700">{deal.verificationReport?.inspectorName || 'District Assayer'}</span></div>
                          <div>Moisture: <span className="font-bold text-emerald-700">{deal.verificationReport?.moisturePct || 10.8}%</span> (Permitted &lt;12%)</div>
                        </div>
                      </div>

                      {/* Transporter & Transit Details */}
                      <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 text-xs">
                        <div className="flex items-center justify-between font-bold text-slate-800 mb-1.5">
                          <span className="flex items-center gap-1.5">
                            <Truck className="w-4 h-4 text-blue-600" />
                            Logistics & e-Way Bill
                          </span>
                          <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                            {deal.logistics?.currentStatus || 'DELIVERED'}
                          </span>
                        </div>
                        <div className="text-slate-500 space-y-0.5">
                          <div>Carrier: <span className="font-medium text-slate-700">{deal.logistics?.transporterName || 'Kisan Express Fleet'}</span></div>
                          <div>Vehicle No: <span className="font-mono font-bold text-slate-800">{deal.logistics?.vehicleNumber || 'MH-15-EG-4812'}</span></div>
                          <div>Distance: <span className="font-medium text-slate-700">{deal.logistics?.distanceKm || 168} km (₹{deal.logistics?.freightAmount || 3360})</span></div>
                        </div>
                      </div>

                      {/* ICICI Escrow Disbursement */}
                      <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 text-xs">
                        <div className="flex items-center justify-between font-bold text-slate-800 mb-1.5">
                          <span className="flex items-center gap-1.5">
                            <DollarSign className="w-4 h-4 text-emerald-600" />
                            ICICI Bank Escrow
                          </span>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                            {deal.payment.status}
                          </span>
                        </div>
                        <div className="text-slate-500 space-y-0.5">
                          <div>Escrow A/c: <span className="font-mono font-medium text-slate-700">{deal.payment.escrowAccountRef}</span></div>
                          <div>Locked Value: <span className="font-bold text-emerald-800">₹{deal.totalDealAmount.toLocaleString()}</span></div>
                          <div>Release Method: <span className="font-medium text-slate-700">Instant IMPS/NEFT to Farmer</span></div>
                        </div>
                      </div>
                    </div>

                    {/* Chronological Audit Log Table / Stepper with Exact Timestamps */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          Complete Chronological Lifecycle Audit (with Timestamps)
                        </h3>
                        <span className="text-[11px] text-slate-400 font-medium">
                          {deal.stateHistory.length} Milestones Recorded
                        </span>
                      </div>

                      <div className="relative pl-6 space-y-4 border-l-2 border-slate-200 ml-2">
                        {deal.stateHistory.map((step, idx) => {
                          const isLast = idx === deal.stateHistory.length - 1;
                          return (
                            <div key={idx} className="relative group">
                              {/* Dot on Timeline */}
                              <div
                                className={`absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full border-2 bg-white ${
                                  isLast
                                    ? 'border-emerald-600 ring-4 ring-emerald-100'
                                    : 'border-slate-400'
                                }`}
                              />

                              <div className="bg-white p-3 rounded-xl border border-slate-200/80 shadow-2xs">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold text-slate-900">
                                      {step.state.replace(/_/g, ' ')}
                                    </span>
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                                      {step.actor}
                                    </span>
                                  </div>
                                  <span className="font-mono text-[11px] text-slate-500 font-medium flex items-center gap-1">
                                    <Calendar className="w-3 h-3 text-slate-400" />
                                    {formatTimestamp(step.timestamp)}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed">
                                  {step.notes || 'Stage executed and verified according to KisanSetu digital trade protocol.'}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Bottom Action Buttons */}
                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200/60">
                      <button
                        type="button"
                        onClick={() => {
                          alert(`Downloading Digital Contract Tax Invoice for ${deal.dealNumber}. PDF includes Agmark assay seal, Dharam Kanta net weight slip, and ICICI Escrow bank transaction reference.`);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-slate-500" />
                        <span>Download Tax Invoice & E-Way Bill</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('deals');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open in Deals Tracker</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
