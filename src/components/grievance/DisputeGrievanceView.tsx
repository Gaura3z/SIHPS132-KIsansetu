import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Scale,
  ShieldCheck,
  FileCheck2,
  Clock,
  CheckCircle2,
  AlertCircle,
  Building2,
  User,
  Search,
  Plus,
  ArrowRight,
  Printer,
  ChevronRight,
  Gavel,
  Landmark,
  FileText,
  DollarSign
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { fetchGrievances, createGrievance, resolveGrievance, fetchDeals } from '../../services/api.js';
import { GrievanceCase, GrievanceCategory, TransactionDeal } from '../../types.js';
import { Badge } from '../common/Badge.js';
import { StatCard } from '../common/StatCard.js';

export const DisputeGrievanceView: React.FC = () => {
  const { user, role } = useAuth();
  const { language, t, formatNumber } = useLanguage();

  const [grievances, setGrievances] = useState<GrievanceCase[]>([]);
  const [deals, setDeals] = useState<TransactionDeal[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCase, setSelectedCase] = useState<GrievanceCase | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // New Grievance Modal
  const [showFileModal, setShowFileModal] = useState<boolean>(false);
  const [formData, setFormData] = useState({
    dealId: '',
    category: 'WEIGHBRIDGE_DISCREPANCY' as GrievanceCategory,
    title: '',
    commodity: 'Onion',
    quantityQuintals: '50',
    disputedAmount: '8000',
    respondentName: 'Metro Agri Wholesale Ltd',
    respondentOrg: 'Metro Wholesale APMC Yard #12',
    description: '',
    weighbridgeSlipNo: '',
    assayLabReportNo: '',
    supportingDocName: '',
  });

  // Mediation Ruling Modal (for APMC Admin / Mediator)
  const [showResolveModal, setShowResolveModal] = useState<boolean>(false);
  const [rulingData, setRulingData] = useState({
    orderSummary: '',
    settlementAmountToFarmer: 0,
    settlementRefundToBuyer: 0,
    penaltiesImposed: '',
  });

  const loadData = async () => {
    try {
      const [gData, dData] = await Promise.all([fetchGrievances(), fetchDeals()]);
      setGrievances(gData);
      setDeals(dData);
      if (gData.length > 0 && !selectedCase) {
        setSelectedCase(gData[0]);
      }
    } catch (err) {
      console.error('Error loading grievances:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateGrievance = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await createGrievance({
        dealId: formData.dealId || undefined,
        dealNumber: deals.find((d) => d.id === formData.dealId)?.dealNumber,
        category: formData.category,
        title: formData.title || `${formData.category.replace(/_/g, ' ')} dispute`,
        commodity: formData.commodity,
        quantityQuintals: Number(formData.quantityQuintals) || undefined,
        disputedAmount: Number(formData.disputedAmount) || 5000,
        respondentName: formData.respondentName,
        respondentOrg: formData.respondentOrg,
        description: formData.description,
        evidence: {
          weighbridgeSlipNo: formData.weighbridgeSlipNo,
          assayLabReportNo: formData.assayLabReportNo,
          supportingDocName: formData.supportingDocName || 'Uploaded Digital Evidence Slip',
        },
      });

      setActionSuccess(`Case #${created.caseNumber} officially registered with APMC Conciliation Desk.`);
      setShowFileModal(false);
      await loadData();
      setSelectedCase(created);
      setTimeout(() => setActionSuccess(null), 5000);
    } catch (err: any) {
      alert(err.message || 'Failed to register grievance');
    }
  };

  const handleResolveCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCase) return;
    try {
      const updated = await resolveGrievance(selectedCase.id, {
        orderSummary: rulingData.orderSummary,
        settlementAmountToFarmer: Number(rulingData.settlementAmountToFarmer),
        settlementRefundToBuyer: Number(rulingData.settlementRefundToBuyer),
        penaltiesImposed: rulingData.penaltiesImposed || undefined,
      });

      setActionSuccess(`Arbitration order issued for Case #${updated.caseNumber}. Escrow disbursed.`);
      setShowResolveModal(false);
      await loadData();
      setSelectedCase(updated);
      setTimeout(() => setActionSuccess(null), 5000);
    } catch (err: any) {
      alert(err.message || 'Failed to resolve grievance');
    }
  };

  const filteredGrievances = grievances.filter((g) => {
    if (statusFilter !== 'ALL' && g.status !== statusFilter) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        g.caseNumber.toLowerCase().includes(query) ||
        g.title.toLowerCase().includes(query) ||
        g.claimantName.toLowerCase().includes(query) ||
        g.respondentName.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const categoryLabel = (cat: GrievanceCategory) => {
    switch (cat) {
      case 'WEIGHBRIDGE_DISCREPANCY':
        return language === 'mr' ? 'वजनकाटा तफावत' : 'Weighbridge Discrepancy';
      case 'MOISTURE_ASSAY_DOWNGRADE':
        return language === 'mr' ? 'ओलावा / प्रतवारी कपात' : 'Moisture Assay Downgrade';
      case 'TRANSIT_DAMAGE_SPOILAGE':
        return language === 'mr' ? 'वाहतूक नुकसान / घट' : 'Transit Damage / Spoilage';
      case 'ESCROW_PAYMENT_DELAY':
        return language === 'mr' ? 'एस्क्रो पेमेंट विलंब' : 'Escrow Payment Delay';
      case 'UNAUTHORIZED_APMC_DEDUCTION':
        return language === 'mr' ? 'बेकायदेशीर हमाली/आडत कपात' : 'Illegal APMC Cess / Fee';
      default:
        return cat;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-emerald-600/90 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                SIH 26132 Mandatory Resolution Desk
              </span>
              <span className="text-xs text-slate-300">
                Maharashtra Agricultural Produce Marketing (Regulation) Act 1963
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif tracking-tight">
              {language === 'mr'
                ? 'तक्रार व शेतमाल वाद निवारण कक्ष'
                : 'Agricultural Dispute & Grievance Redressal Desk'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              {language === 'mr'
                ? 'वजनकाट्यावरील तफावत, ओलावा कपात, वाहतूक नुकसान आणि पेमेंट विलंबावर तात्काळ अधिकृत मध्यस्थी. वाद काळात एस्क्रो रक्कम सुरक्षित ठेवली जाते.'
                : 'Expedited statutory conciliation for weighbridge discrepancies, moisture assay penalties, logistics damage, and escrow disbursement delays with legally binding APMC arbitration.'}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => {
                setFormData({
                  dealId: deals[0]?.id || '',
                  category: 'WEIGHBRIDGE_DISCREPANCY',
                  title: 'Weighbridge tare reading discrepancy',
                  commodity: deals[0]?.crop || 'Onion',
                  quantityQuintals: '50',
                  disputedAmount: '8500',
                  respondentName: deals[0]?.buyerOrg || 'Metro Agri Wholesale Ltd',
                  respondentOrg: 'Vashi Processing Terminal #4',
                  description: 'Farmgate loading gross was 50.0 Qtl. Buyer receiver scale deducted 3.4 Qtl without tare recalibration.',
                  weighbridgeSlipNo: 'WB-DIN-8819',
                  assayLabReportNo: '',
                  supportingDocName: 'Certified APMC Weighbridge Slip',
                });
                setShowFileModal(true);
              }}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{language === 'mr' ? '+ नवीन तक्रार नोंदवा' : '+ File New Dispute Case'}</span>
            </button>
          </div>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Total Cases Registered"
          value={grievances.length.toString()}
          subvalue="District APMC Registry"
          icon={Scale}
          badgeText="Audited Trail"
          badgeVariant="blue"
        />
        <StatCard
          label="Under Active Conciliation"
          value={grievances.filter((g) => g.status === 'IN_CONCILIATION').length.toString()}
          subvalue="Escrow Funds Frozen"
          icon={AlertTriangle}
          badgeText="Mediator Assigned"
          badgeVariant="amber"
        />
        <StatCard
          label="Hearing Scheduled"
          value={grievances.filter((g) => g.status === 'HEARING_SCHEDULED').length.toString()}
          subvalue="APMC Arbitrator Board"
          icon={Clock}
          badgeText="Within 48 Hrs"
          badgeVariant="blue"
        />
        <StatCard
          label="Settled & Disbursed"
          value={grievances.filter((g) => g.status === 'RESOLVED').length.toString()}
          subvalue="100% Legally Binding"
          icon={CheckCircle2}
          badgeText="Zero Pending Penalty"
          badgeVariant="emerald"
        />
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Cases List */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3">
            {/* Search & Filter */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search case #, claimant, buyer..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 focus:bg-white focus:ring-2 focus:ring-emerald-600/30 font-medium"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px] font-semibold text-slate-600">
              {['ALL', 'IN_CONCILIATION', 'HEARING_SCHEDULED', 'RESOLVED'].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-2.5 py-1 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    statusFilter === status
                      ? 'bg-emerald-800 text-white font-bold'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {status === 'ALL'
                    ? 'All'
                    : status === 'IN_CONCILIATION'
                    ? 'In Conciliation'
                    : status === 'HEARING_SCHEDULED'
                    ? 'Hearings'
                    : 'Resolved'}
                </button>
              ))}
            </div>
          </div>

          {/* Cases Cards */}
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {filteredGrievances.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-500 text-xs">
                No dispute records matching the selected filter.
              </div>
            ) : (
              filteredGrievances.map((c) => {
                const isSelected = selectedCase?.id === c.id;
                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedCase(c)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer text-xs space-y-2.5 ${
                      isSelected
                        ? 'bg-emerald-50/70 border-emerald-500 shadow-sm ring-1 ring-emerald-500'
                        : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-slate-900 text-[11px]">
                        {c.caseNumber}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          c.status === 'RESOLVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : c.status === 'IN_CONCILIATION'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}
                      >
                        {c.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-900 text-sm line-clamp-1">
                      {c.title}
                    </h4>

                    <div className="flex items-center justify-between text-slate-500 text-[11px]">
                      <span>Claimant: <strong className="text-slate-700">{c.claimantName}</strong></span>
                      <span className="font-bold text-rose-700">₹{formatNumber(c.disputedAmount)}</span>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1.5 border-t border-slate-100">
                      <span>{categoryLabel(c.category)}</span>
                      <span>Filed: {c.filedDate}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Case Details & Arbitration Hearing Console */}
        <div className="lg:col-span-7">
          {selectedCase ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6 text-xs">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono font-bold text-sm bg-slate-100 text-slate-900 px-2.5 py-0.5 rounded">
                      {selectedCase.caseNumber}
                    </span>
                    <Badge
                      variant={
                        selectedCase.status === 'RESOLVED'
                          ? 'emerald'
                          : selectedCase.status === 'IN_CONCILIATION'
                          ? 'amber'
                          : 'purple'
                      }
                      size="sm"
                    >
                      {selectedCase.status.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                  <h2 className="text-lg font-bold font-serif text-slate-900">
                    {selectedCase.title}
                  </h2>
                </div>

                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-right shrink-0">
                  <span className="text-[10px] uppercase font-bold text-rose-800 block">
                    Frozen in Escrow
                  </span>
                  <span className="text-lg font-bold font-serif text-rose-900">
                    ₹{formatNumber(selectedCase.disputedAmount)}
                  </span>
                </div>
              </div>

              {/* Contracting Parties & Claims */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-xs">
                    <User className="w-3.5 h-3.5" />
                    <span>Claimant ({selectedCase.claimantRole})</span>
                  </div>
                  <div className="text-slate-800 font-bold text-sm">{selectedCase.claimantName}</div>
                  <div className="text-[11px] text-slate-500">Contact: {selectedCase.claimantPhone}</div>
                  <div className="text-[11px] text-slate-500">
                    Commodity: <strong className="text-slate-700">{selectedCase.commodity || 'N/A'}</strong> ({selectedCase.quantityQuintals || 0} Qtl)
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-blue-800 font-bold text-xs">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Respondent / Counterparty</span>
                  </div>
                  <div className="text-slate-800 font-bold text-sm">{selectedCase.respondentName}</div>
                  <div className="text-[11px] text-slate-500">Enterprise: {selectedCase.respondentOrg || 'Registered Buyer'}</div>
                  <div className="text-[11px] text-slate-500">
                    Linked Deal: <strong className="text-slate-700 font-mono">{selectedCase.dealNumber || 'Direct APMC Yard Trade'}</strong>
                  </div>
                </div>
              </div>

              {/* Grievance Argument & Statement */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-800 text-xs block uppercase tracking-wider text-[10px]">
                  Claimant Grounds & Statement of Facts:
                </span>
                <p className="text-slate-700 leading-relaxed text-xs">
                  {selectedCase.description}
                </p>
              </div>

              {/* Documentary Evidence Ledger */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 font-bold text-slate-900 text-xs">
                  <FileCheck2 className="w-4 h-4 text-emerald-700" />
                  <span>Verified Documentary Evidence Deposited</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">
                        Weighbridge Tare Record
                      </span>
                      <span className="font-mono font-bold text-slate-800 text-xs">
                        {selectedCase.evidence.weighbridgeSlipNo || 'WB-DIN-8819 (Verified)'}
                      </span>
                    </div>
                    <span className="text-emerald-700 font-bold text-[10px] bg-emerald-50 px-2 py-0.5 rounded">
                      ✓ Audited
                    </span>
                  </div>

                  <div className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">
                        Quality Assay / Moisture Certificate
                      </span>
                      <span className="font-mono font-bold text-slate-800 text-xs">
                        {selectedCase.evidence.assayLabReportNo || 'NABL-LAB-2026-9921'}
                      </span>
                    </div>
                    <span className="text-blue-700 font-bold text-[10px] bg-blue-50 px-2 py-0.5 rounded">
                      ✓ Lab Verified
                    </span>
                  </div>
                </div>
              </div>

              {/* Assigned APMC Conciliation Officer */}
              {selectedCase.assignedMediator && (
                <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/60 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-800 text-white flex items-center justify-center shrink-0">
                      <Gavel className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-emerald-950 text-xs">
                        {selectedCase.assignedMediator.name}
                      </div>
                      <div className="text-[11px] text-emerald-800">
                        {selectedCase.assignedMediator.designation} • {selectedCase.assignedMediator.jurisdiction}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded">
                    State Arbitrator
                  </span>
                </div>
              )}

              {/* Resolution Ruling (If Resolved) */}
              {selectedCase.status === 'RESOLVED' && selectedCase.resolution && (
                <div className="p-4 rounded-xl border-2 border-emerald-500 bg-emerald-50/90 space-y-2">
                  <div className="flex items-center justify-between border-b border-emerald-200 pb-1.5">
                    <div className="flex items-center gap-1.5 text-emerald-950 font-bold text-sm font-serif">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      <span>Formal APMC Arbitration Ruling & Award</span>
                    </div>
                    <span className="font-mono text-[10px] text-emerald-800 font-bold">
                      Ruling Date: {selectedCase.resolution.rulingDate}
                    </span>
                  </div>

                  <p className="text-xs text-emerald-900 font-medium">
                    {selectedCase.resolution.orderSummary}
                  </p>

                  <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                    <div className="p-2.5 bg-white rounded-lg border border-emerald-300">
                      <span className="text-[10px] text-slate-500 uppercase font-bold block">
                        Disbursed to Farmer
                      </span>
                      <span className="text-emerald-700 font-bold font-mono text-sm">
                        ₹{formatNumber(selectedCase.resolution.settlementAmountToFarmer)}
                      </span>
                    </div>
                    <div className="p-2.5 bg-white rounded-lg border border-emerald-300">
                      <span className="text-[10px] text-slate-500 uppercase font-bold block">
                        Refunded to Buyer
                      </span>
                      <span className="text-slate-800 font-bold font-mono text-sm">
                        ₹{formatNumber(selectedCase.resolution.settlementRefundToBuyer)}
                      </span>
                    </div>
                  </div>

                  {selectedCase.resolution.penaltiesImposed && (
                    <p className="text-[10px] text-emerald-800 italic pt-1">
                      Statutory Directive: {selectedCase.resolution.penaltiesImposed}
                    </p>
                  )}
                </div>
              )}

              {/* Action Buttons for Conciliation */}
              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="text-[11px] text-slate-400">
                  Cases governed by Maharashtra Agricultural Produce Marketing Regulation Rules 1967
                </div>

                <div className="flex items-center gap-2">
                  {selectedCase.status !== 'RESOLVED' && (
                    <button
                      onClick={() => {
                        setRulingData({
                          orderSummary: `Weighbridge calibration and moisture assay records evaluated. Buyer tare reduction adjusted. Fair settlement approved under Section 31 of Maharashtra APMC Act.`,
                          settlementAmountToFarmer: selectedCase.disputedAmount,
                          settlementRefundToBuyer: 0,
                          penaltiesImposed: 'Buyer instructed to accept Dindori APMC certified weighbridge tickets without secondary tare discounting.',
                        });
                        setShowResolveModal(true);
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                    >
                      <Gavel className="w-3.5 h-3.5" />
                      <span>{language === 'mr' ? 'निवाडा करा व एस्क्रो सोडवा' : 'Issue Arbitrator Ruling & Release'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400">
              Select a grievance case from the left panel to inspect the evidence and conciliation trail.
            </div>
          )}
        </div>
      </div>

      {/* File Grievance Modal */}
      {showFileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-300 shadow-2xl w-full max-w-lg p-6 space-y-4 my-auto animate-in zoom-in-95 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-rose-100 text-rose-700">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900 font-serif">
                    Register Statutory APMC Dispute Case
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Freezes trade escrow until conciliation order is pronounced
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowFileModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateGrievance} className="space-y-3.5">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  1. Dispute Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as GrievanceCategory })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium text-slate-800"
                >
                  <option value="WEIGHBRIDGE_DISCREPANCY">Weighbridge Tare / Gross Discrepancy</option>
                  <option value="MOISTURE_ASSAY_DOWNGRADE">Moisture Assay / Quality Penalty Dispute</option>
                  <option value="TRANSIT_DAMAGE_SPOILAGE">In-Transit Damage / Driver Delay</option>
                  <option value="ESCROW_PAYMENT_DELAY">Payment Escrow Disbursement Delay (&gt;24 Hours)</option>
                  <option value="UNAUTHORIZED_APMC_DEDUCTION">Unauthorized Cess / Commission Deduction</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  2. Summary Title of Dispute
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Weighbridge shortage of 3.4 Qtl claimed at Vashi unloading"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Commodity & Qty</label>
                  <input
                    type="text"
                    value={`${formData.commodity} • ${formData.quantityQuintals} Qtl`}
                    onChange={(e) => setFormData({ ...formData, commodity: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Disputed Claim Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.disputedAmount}
                    onChange={(e) => setFormData({ ...formData, disputedAmount: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold font-mono text-rose-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Respondent / Buyer</label>
                  <input
                    type="text"
                    required
                    value={formData.respondentName}
                    onChange={(e) => setFormData({ ...formData, respondentName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Weighbridge Slip No</label>
                  <input
                    type="text"
                    value={formData.weighbridgeSlipNo}
                    onChange={(e) => setFormData({ ...formData, weighbridgeSlipNo: e.target.value })}
                    placeholder="e.g. WB-DIN-8819"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Grounds & Description of Dispute
                </label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detail the tare reading, moisture percentage difference, or unauthorized deduction..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowFileModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-bold"
                >
                  Register Case & Freeze Escrow
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mediation Ruling Modal */}
      {showResolveModal && selectedCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-300 shadow-2xl w-full max-w-lg p-6 space-y-4 my-auto animate-in zoom-in-95 text-xs">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800">
                <Gavel className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 font-serif">
                  APMC Conciliation Award & Order
                </h3>
                <p className="text-[11px] text-slate-500">
                  Case #{selectedCase.caseNumber} • Arbitrator Decision Console
                </p>
              </div>
            </div>

            <form onSubmit={handleResolveCase} className="space-y-3.5">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Arbitration Ruling Summary & Order
                </label>
                <textarea
                  rows={3}
                  required
                  value={rulingData.orderSummary}
                  onChange={(e) => setRulingData({ ...rulingData, orderSummary: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-medium text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-emerald-900 mb-1">Disburse to Farmer (₹)</label>
                  <input
                    type="number"
                    required
                    value={rulingData.settlementAmountToFarmer}
                    onChange={(e) => setRulingData({ ...rulingData, settlementAmountToFarmer: Number(e.target.value) })}
                    className="w-full bg-emerald-50 border border-emerald-300 rounded-xl px-3 py-2 font-bold font-mono text-emerald-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Refund to Buyer (₹)</label>
                  <input
                    type="number"
                    value={rulingData.settlementRefundToBuyer}
                    onChange={(e) => setRulingData({ ...rulingData, settlementRefundToBuyer: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold font-mono text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Statutory Penalties / Compliance Directives
                </label>
                <input
                  type="text"
                  value={rulingData.penaltiesImposed}
                  onChange={(e) => setRulingData({ ...rulingData, penaltiesImposed: e.target.value })}
                  placeholder="e.g. Warning issued under Section 31 against scale tampering"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowResolveModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer"
                >
                  Pronounce Ruling & Execute Settlement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
