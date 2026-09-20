import React, { useEffect, useState } from 'react';
import {
  FileCheck2,
  ShieldCheck,
  Truck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  Download,
  AlertCircle,
  FileText,
  User,
  Building2,
  DollarSign
} from 'lucide-react';
import { fetchDeals, transitionDeal, fileDealGrievance } from '../../services/api.js';
import { DealLifecycleState, TransactionDeal } from '../../types.js';
import { Badge } from '../common/Badge.js';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { ContractAssayModal } from '../deals/ContractAssayModal.js';

export const DealsTrackerView: React.FC = () => {
  const { user, role, setActiveTab } = useAuth();
  const { language, t, formatNumber } = useLanguage();
  const [deals, setDeals] = useState<TransactionDeal[]>([]);
  const [selectedDealId, setSelectedDealId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [showContractModal, setShowContractModal] = useState<boolean>(false);

  // Dispute modal
  const [grievanceModalOpen, setGrievanceModalOpen] = useState(false);
  const [disputeReason, setDisputeReason] = useState('Weight / Moisture reading discrepancy');
  const [disputeDesc, setDisputeDesc] = useState('');

  const loadDeals = async () => {
    try {
      const data = await fetchDeals();
      setDeals(data);
      if (data.length > 0 && !selectedDealId) {
        setSelectedDealId(data[0].id);
      }
    } catch (err) {
      console.error('Error loading deals:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeals();
  }, []);

  const currentDeal = deals.find((d) => d.id === selectedDealId) || deals[0];

  const lifecycleOrder: DealLifecycleState[] = [
    'OFFER_ACCEPTED',
    'PHYSICAL_VERIFICATION',
    'VERIFICATION_PASSED',
    'DEAL_CONFIRMED',
    'LOGISTICS_COORDINATED',
    'DISPATCHED',
    'PAYMENT_ESCROW_INITIATED',
    'DELIVERED',
    'COMPLETED',
  ];

  const getCurrentStepIndex = (state: DealLifecycleState) => {
    if (state === 'DISPUTED') return 3;
    const idx = lifecycleOrder.indexOf(state);
    return idx >= 0 ? idx : 0;
  };

  const handleAdvanceState = async (nextState: DealLifecycleState, notes: string) => {
    if (!currentDeal) return;
    try {
      let verificationData: any = undefined;
      let logisticsData: any = undefined;

      if (nextState === 'VERIFICATION_PASSED') {
        verificationData = {
          inspectorName: 'Sanjay Deshmukh',
          inspectorDesignation: 'Sahyadri FPC Lead Agronomist',
          inspectionDate: new Date().toISOString().split('T')[0],
          moisturePct: 11.2,
          foreignMatterPct: 0.6,
          passedGrade: currentDeal.grade,
          passed: true,
          certificateNumber: `QC-CERT-${Math.floor(Math.random() * 90000 + 10000)}`,
        };
      } else if (nextState === 'LOGISTICS_COORDINATED') {
        logisticsData = {
          jobId: `LOG-JOB-${Math.floor(Math.random() * 9000 + 1000)}`,
          transporterName: 'Kisan Express Agri Transit',
          vehicleType: 'PICKUP',
          vehicleNumber: 'MH-15-EG-4421 (Tata 407)',
          driverPhone: '+91 94222 10982',
          pickupTime: '2026-09-20 14:00 IST',
          deliveryEta: '2026-09-20 20:30 IST',
          distanceKm: 194,
          freightAmount: 3888,
          pickupLocation: { lat: 20.2012, lng: 73.8322, name: 'Dindori Farmgate' },
          deliveryLocation: { lat: 19.076, lng: 72.9982, name: 'Vashi Processing Terminal' },
          currentStatus: 'DISPATCH_PENDING',
        };
      }

      await transitionDeal(currentDeal.id, nextState, notes, verificationData, logisticsData);
      setActionMessage(`Transaction successfully transitioned to ${nextState}`);
      loadDeals();
      setTimeout(() => setActionMessage(null), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to transition state');
    }
  };

  const handleFileDispute = async () => {
    if (!currentDeal) return;
    try {
      await fileDealGrievance(currentDeal.id, disputeReason, disputeDesc);
      setGrievanceModalOpen(false);
      setActionMessage('Dispute officially filed. State APMC mediator alerted.');
      loadDeals();
      setTimeout(() => setActionMessage(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to file grievance');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold font-serif text-slate-900 tracking-tight">
              Transaction Deals & State Machine
            </h1>
            <Badge variant="blue" size="sm">
              Atomic Lifecycle Engine
            </Badge>
          </div>
          <p className="text-xs text-slate-500">
            Strict sequential states from digital offer acceptance to physical assay, escrow funding, and delivery.
          </p>
        </div>

        {/* Deal Selector & Legal Contract Button */}
        {deals.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setShowContractModal(true)}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
            >
              <FileText className="w-4 h-4 text-emerald-700" />
              <span>{language === 'mr' ? 'कायदेशीर ई-करार व प्रतवारी दाखला' : 'Legal e-Contract & Assay Certificate'}</span>
            </button>

            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-xl">
              <span className="text-[11px] font-semibold text-slate-500">Deal:</span>
              <select
                value={selectedDealId}
                onChange={(e) => setSelectedDealId(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none font-mono cursor-pointer"
              >
                {deals.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.dealNumber} ({d.crop} • ₹{d.totalDealAmount.toLocaleString()})
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {actionMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionMessage}</span>
        </div>
      )}

      {currentDeal ? (
        <div className="space-y-6">
          {/* Main Deal Summary Banner */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-sm font-bold bg-emerald-100 text-emerald-900 px-2.5 py-0.5 rounded-md">
                    {currentDeal.dealNumber}
                  </span>
                  <Badge
                    variant={
                      currentDeal.currentState === 'COMPLETED'
                        ? 'emerald'
                        : currentDeal.currentState === 'DISPUTED'
                        ? 'rose'
                        : 'blue'
                    }
                    size="sm"
                  >
                    Current State: {currentDeal.currentState}
                  </Badge>
                </div>
                <h2 className="text-xl font-bold font-serif text-slate-900">
                  {currentDeal.agreedQuantityQuintals} Qtl {currentDeal.crop} ({currentDeal.variety})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Farmer: <span className="font-semibold text-slate-800">{currentDeal.farmerName}</span> • Buyer:{' '}
                  <span className="font-semibold text-slate-800">{currentDeal.buyerOrg}</span>
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Agreed Unit Rate
                  </span>
                  <span className="text-lg font-bold text-emerald-700">
                    ₹{currentDeal.agreedPricePerQtl}/Qtl
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-right">
                  <span className="text-[10px] uppercase font-bold text-emerald-800 block">
                    Total Contract Value
                  </span>
                  <span className="text-xl font-bold font-serif text-emerald-800">
                    ₹{currentDeal.totalDealAmount.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Visual 9-Step Sequential Lifecycle Progress Bar */}
            <div className="py-6">
              <div className="flex items-center justify-between mb-3 text-[10px] uppercase font-bold tracking-wider text-slate-400">
                <span>1. Offer</span>
                <span>2. Verification</span>
                <span>3. Deal Locked</span>
                <span>4. Logistics</span>
                <span>5. Dispatched</span>
                <span>6. Escrow</span>
                <span>7. Delivered</span>
              </div>

              <div className="relative">
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-600 to-emerald-500 rounded-full transition-all duration-700"
                    style={{
                      width: `${((getCurrentStepIndex(currentDeal.currentState) + 1) / lifecycleOrder.length) * 100}%`,
                    }}
                  />
                </div>

                <div className="flex justify-between -mt-3.5 px-0.5">
                  {lifecycleOrder.map((step, idx) => {
                    const currentIdx = getCurrentStepIndex(currentDeal.currentState);
                    const isPassed = idx < currentIdx;
                    const isCurrent = idx === currentIdx;

                    return (
                      <div
                        key={step}
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border-2 transition-all ${
                          isPassed
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : isCurrent
                            ? 'bg-white text-emerald-700 border-emerald-600 ring-4 ring-emerald-100'
                            : 'bg-white text-slate-400 border-slate-200'
                        }`}
                        title={step}
                      >
                        {isPassed ? '✓' : idx + 1}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Interactive State Advance Actions Bar */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-slate-900 block">
                  Next Allowed Transition
                </span>
                <span className="text-[11px] text-slate-500">
                  Role Authority: Both Farmer and Buyer verified steps
                </span>
              </div>

              <div className="flex items-center gap-2">
                {currentDeal.currentState === 'OFFER_ACCEPTED' && (
                  <button
                    onClick={() =>
                      handleAdvanceState(
                        'PHYSICAL_VERIFICATION',
                        'Assay team scheduled for farmgate sample test.'
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-xs"
                  >
                    1. Begin Physical Verification →
                  </button>
                )}

                {currentDeal.currentState === 'PHYSICAL_VERIFICATION' && (
                  <button
                    onClick={() =>
                      handleAdvanceState(
                        'VERIFICATION_PASSED',
                        'Quality test passed. Moisture 11.2%, FAQ grade confirmed.'
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-xs"
                  >
                    2. Approve Assay (Verification Passed) →
                  </button>
                )}

                {currentDeal.currentState === 'VERIFICATION_PASSED' && (
                  <button
                    onClick={() =>
                      handleAdvanceState(
                        'DEAL_CONFIRMED',
                        'Deal confirmed. ICICI Escrow deposit initiated.'
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-xs"
                  >
                    3. Confirm Deal & Lock Escrow →
                  </button>
                )}

                {currentDeal.currentState === 'DEAL_CONFIRMED' && (
                  <button
                    onClick={() =>
                      handleAdvanceState(
                        'LOGISTICS_COORDINATED',
                        'Kisan Express truck scheduled for farmgate pickup.'
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-xs"
                  >
                    4. Assign Transporter & Vehicle →
                  </button>
                )}

                {currentDeal.currentState === 'LOGISTICS_COORDINATED' && (
                  <button
                    onClick={() =>
                      handleAdvanceState(
                        'DISPATCHED',
                        'Truck loaded at farmgate and in transit under e-way bill.'
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-xs"
                  >
                    5. Mark Loaded & Dispatched →
                  </button>
                )}

                {currentDeal.currentState === 'DISPATCHED' && (
                  <button
                    onClick={() =>
                      handleAdvanceState(
                        'DELIVERED',
                        'Truck arrived at buyer facility. Weight bridge verified.'
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-xs"
                  >
                    6. Confirm Destination Delivery →
                  </button>
                )}

                {currentDeal.currentState === 'DELIVERED' && (
                  <button
                    onClick={() =>
                      handleAdvanceState(
                        'COMPLETED',
                        'Payment released from Escrow directly to farmer bank account.'
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-xs"
                  >
                    7. Release Escrow & Finalize Deal ✓
                  </button>
                )}

                {/* Dispute Button */}
                {currentDeal.currentState !== 'COMPLETED' && currentDeal.currentState !== 'DISPUTED' && (
                  <button
                    onClick={() => setGrievanceModalOpen(true)}
                    className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors flex items-center gap-1"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Raise Grievance / Dispute</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Three Detail Panels: Escrow, Verification & Logistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Escrow Status */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm font-serif">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>ICICI Escrow Security</span>
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Escrow Ref:</span>
                  <span className="font-mono font-bold text-slate-800">
                    {currentDeal.payment.escrowAccountRef}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Funds Secured:</span>
                  <span className="font-bold text-emerald-700">
                    ₹{currentDeal.payment.amountHeld.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Status:</span>
                  <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                    {currentDeal.payment.status}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-100">
                Funds are irrevocably locked and released automatically upon electronic delivery receipt.
              </p>
            </div>

            {/* Verification Report */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm font-serif">
                <FileCheck2 className="w-4 h-4 text-blue-600" />
                <span>Physical Assay Verification</span>
              </div>
              {currentDeal.verificationReport ? (
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Verified By:</span>
                    <span className="font-semibold text-slate-800">
                      {currentDeal.verificationReport.inspectorName}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Moisture Content:</span>
                    <span className="font-bold text-slate-800">
                      {currentDeal.verificationReport.moisturePct}%
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Passed Quality:</span>
                    <span className="text-emerald-700 font-bold">
                      {currentDeal.verificationReport.passedGrade} (Passed)
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-400 py-3 text-center">
                  Pending farmgate verification
                </div>
              )}
            </div>

            {/* Logistics & E-Way */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm font-serif">
                <Truck className="w-4 h-4 text-amber-600" />
                <span>Transport & Dispatch</span>
              </div>
              {currentDeal.logistics ? (
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Vehicle No:</span>
                    <span className="font-mono font-bold text-slate-800">
                      {currentDeal.logistics.vehicleNumber}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Driver Phone:</span>
                    <span className="font-semibold text-slate-800">
                      {currentDeal.logistics.driverPhone}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Freight Amount:</span>
                    <span className="font-mono text-emerald-700 font-semibold">
                      ₹{currentDeal.logistics.freightAmount.toLocaleString()}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-400 py-3 text-center">
                  Logistics pending coordination
                </div>
              )}
            </div>
          </div>

          {/* Audit History Log */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs">
            <h3 className="font-bold text-base text-slate-900 font-serif mb-4 pb-2 border-b border-slate-100">
              Sequential State Audit Trail ({currentDeal.stateHistory.length} Events)
            </h3>
            <div className="space-y-3">
              {currentDeal.stateHistory.map((item, idx) => (
                <div key={idx} className="flex items-start gap-3 text-xs">
                  <div className="w-2 h-2 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">{item.state}</span>
                      <span className="text-slate-400 text-[11px] font-mono">
                        {new Date(item.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-slate-600 mt-0.5">{item.notes}</p>
                    <span className="text-[10px] text-slate-400">Actor: {item.actor}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-8 text-center bg-slate-50 rounded-xl text-slate-500">
          No active transaction deals found. Accept an offer to generate a deal.
        </div>
      )}

      {/* Farmer Stage 4 Summary & Safety Callout */}
      {role === 'FARMER' && (
        <div className="bg-gradient-to-r from-emerald-800 to-emerald-950 text-white rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
              <span>
                {language === 'mr'
                  ? 'पायरी ४: सौदा, गाडी व सुरक्षित बँक पेमेंट'
                  : 'Step 4: Deals, Logistics & Guaranteed Bank Settlement'}
              </span>
            </div>
            <h4 className="text-base font-bold font-serif">
              {language === 'mr'
                ? 'शेतकरी ते खरेदीदार थेट सुरक्षित व्यवहार'
                : 'Direct Farmer-to-Buyer Verified Settlement'}
            </h4>
            <p className="text-xs text-emerald-100/80 mt-0.5 max-w-2xl">
              {language === 'mr'
                ? 'गाडी वजनकाट्यावर पोहोचून माल तपासणी पूर्ण होताच एस्क्रो खात्यातून थेट आपल्या बँक खात्यात पैसे जमा होतात.'
                : 'As soon as the truck completes weighbridge verification and assay inspection, escrow funds disburse directly to your verified bank account.'}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('lots')}
              className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <span>{language === 'mr' ? '+ नवीन शेतमाल विका' : '+ List More Produce'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('market')}
              className="px-4 py-2.5 rounded-xl bg-white text-emerald-900 hover:bg-emerald-50 text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <span>{language === 'mr' ? 'बाजारभाव बघा' : 'Check Market Rates'}</span>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-700" />
            </button>
          </div>
        </div>
      )}

      {/* Dispute Modal */}
      {grievanceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base font-serif">
                Raise Deal Grievance
              </h3>
            </div>

            <p className="text-xs text-slate-500">
              Filing a dispute pauses escrow disbursement and triggers mandatory mediation by the District APMC authority.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-500 font-bold mb-1">Reason</label>
                <select
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                >
                  <option value="Weight discrepancy at weighbridge">Weight discrepancy at weighbridge</option>
                  <option value="Moisture content measurement dispute">Moisture content measurement dispute</option>
                  <option value="Packaging damage during transit">Packaging damage during transit</option>
                  <option value="Unreasonable payment escrow delay">Unreasonable payment escrow delay</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1">Description / Proof</label>
                <textarea
                  rows={3}
                  value={disputeDesc}
                  onChange={(e) => setDisputeDesc(e.target.value)}
                  placeholder="Provide weighbridge slip number or photographic evidence..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setGrievanceModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleFileDispute}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
              >
                Submit Formal Grievance
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Legal Digital e-Contract & Agmark Assay Certificate Modal */}
      {currentDeal && (
        <ContractAssayModal
          deal={currentDeal}
          isOpen={showContractModal}
          onClose={() => setShowContractModal(false)}
        />
      )}
    </div>
  );
};
