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
  DollarSign,
  History,
  HelpCircle,
  Check,
  X,
  Scale,
  Lock,
  FileSignature,
  PackageCheck,
  Navigation
} from 'lucide-react';
import { fetchDeals, transitionDeal, fileDealGrievance } from '../../services/api.js';
import { DealLifecycleState, TransactionDeal } from '../../types.js';
import { Badge } from '../common/Badge.js';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { ContractAssayModal } from '../deals/ContractAssayModal.js';
import { BuyerAssayVerificationModal } from '../deals/BuyerAssayVerificationModal.js';
import { MutualDealConfirmationModal } from '../deals/MutualDealConfirmationModal.js';
import { LogisticsSelectionModal, LogisticsOption } from '../deals/LogisticsSelectionModal.js';
import { TransporterJobAcceptanceModal } from '../deals/TransporterJobAcceptanceModal.js';
import { BuyerWeighbridgeModal } from '../deals/BuyerWeighbridgeModal.js';

export const DealsTrackerView: React.FC = () => {
  const { user, role, setActiveTab } = useAuth();
  const { language, t, formatNumber } = useLanguage();
  const [deals, setDeals] = useState<TransactionDeal[]>([]);
  const [selectedDealId, setSelectedDealId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [showContractModal, setShowContractModal] = useState<boolean>(false);
  const [showEscrowExplainer, setShowEscrowExplainer] = useState<boolean>(false);
  const [transporterChoice, setTransporterChoice] = useState<'FLEET' | 'SELF'>('FLEET');

  // Role-based workflow modals
  const [showBuyerAssayModal, setShowBuyerAssayModal] = useState<boolean>(false);
  const [showMutualConfirmModal, setShowMutualConfirmModal] = useState<boolean>(false);
  const [showLogisticsSelectModal, setShowLogisticsSelectModal] = useState<boolean>(false);
  const [showTransporterAcceptModal, setShowTransporterAcceptModal] = useState<boolean>(false);
  const [showBuyerWeighbridgeModal, setShowBuyerWeighbridgeModal] = useState<boolean>(false);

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
          inspectorName: 'Sachin Kulkarni',
          inspectorDesignation: 'District Quality Assayer, Mahyco AgriFoods',
          inspectionDate: new Date().toISOString().split('T')[0],
          moisturePct: 10.8,
          foreignMatterPct: 0.5,
          passedGrade: currentDeal.grade,
          passed: true,
          certificateNumber: `QC-CERT-${Math.floor(Math.random() * 90000 + 10000)}`,
        };
      } else if (nextState === 'LOGISTICS_COORDINATED') {
        const isSelfTransport = transporterChoice === 'SELF';
        logisticsData = {
          jobId: `LOG-JOB-${Math.floor(Math.random() * 9000 + 1000)}`,
          transporterName: isSelfTransport ? 'Farmer Self-Haul (स्वतःची वाहतूक)' : 'Kisan Express Agri Transit',
          vehicleType: isSelfTransport ? 'TRACTOR_TROLLEY' : 'PICKUP',
          vehicleNumber: isSelfTransport ? 'MH-24-TK-7712 (Mahindra 575 DI)' : 'MH-15-EG-4421 (Tata 407)',
          driverPhone: isSelfTransport ? (user?.phone || '+91 98224 51890') : '+91 94222 10982',
          pickupTime: '2026-09-20 14:00 IST',
          deliveryEta: '2026-09-20 18:30 IST',
          distanceKm: 184,
          freightAmount: isSelfTransport ? 0 : 3680,
          pickupLocation: { lat: 20.2012, lng: 73.8322, name: 'Dindori Farmgate, Nashik' },
          deliveryLocation: { lat: 19.076, lng: 72.9982, name: `${currentDeal.buyerOrg}, Vashi Terminal` },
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

  // Dedicated workflow action handlers
  const handleApproveAssay = async (verificationData: any) => {
    if (!currentDeal) return;
    await transitionDeal(
      currentDeal.id,
      'VERIFICATION_PASSED',
      `Quality assay certified by Buyer Assayer ${verificationData.inspectorName} (${verificationData.passedGrade})`,
      verificationData,
      undefined,
      { actor: `${verificationData.inspectorName} (${verificationData.inspectorDesignation || 'Buyer Quality Inspector'})` }
    );
    setActionMessage('Physical Quality Assay successfully certified & approved by Buyer Inspector!');
    loadDeals();
    setTimeout(() => setActionMessage(null), 4000);
  };

  const handleMutualConfirmDeal = async (farmerSignature: any, buyerSignature: any) => {
    if (!currentDeal) return;
    await transitionDeal(
      currentDeal.id,
      'DEAL_CONFIRMED',
      'Dual Electronic Contract executed: Farmer committed lot, Buyer locked 100% funds in ICICI Escrow.',
      undefined,
      undefined,
      {
        actor: 'Mutual Digital Execution (Farmer Signature & Buyer Escrow Funding)',
        farmerSignature,
        buyerSignature,
      }
    );
    setActionMessage('Deal locked successfully! Dual signatures confirmed and ICICI Escrow funded.');
    loadDeals();
    setTimeout(() => setActionMessage(null), 4000);
  };

  const handleSelectLogistics = async (option: LogisticsOption) => {
    if (!currentDeal) return;
    if (option.isSelfHaul) {
      const logisticsData = {
        jobId: `LOG-SELF-${Math.floor(Math.random() * 9000 + 1000)}`,
        transporterName: 'Farmer Self-Haul (स्वतःची वाहतूक)',
        vehicleType: 'TRACTOR_TROLLEY' as const,
        vehicleNumber: 'MH-24-TK-7712 (Mahindra 575 DI)',
        driverPhone: user?.phone || '+91 98224 51890',
        pickupTime: 'Immediate / At Farmer Discretion',
        deliveryEta: 'Direct Farmgate Transit',
        distanceKm: 184,
        freightAmount: 0,
        pickupLocation: { lat: 20.2012, lng: 73.8322, name: 'Dindori Farmgate, Nashik' },
        deliveryLocation: { lat: 19.076, lng: 72.9982, name: `${currentDeal.buyerOrg}, Vashi Terminal` },
        currentStatus: 'DISPATCH_PENDING' as const,
      };
      await transitionDeal(
        currentDeal.id,
        'LOGISTICS_COORDINATED',
        'Farmer assigned self-haul tractor trolley MH-24-TK-7712.',
        undefined,
        logisticsData,
        { actor: `${currentDeal.farmerName} (Farmer Self-Haul)` }
      );
      setActionMessage('Self-haul transport confirmed! Ready for farmgate loading.');
    } else {
      const booking = {
        providerId: option.id,
        providerName: option.name,
        vehicleType: option.vehicleModel,
        ratePerKm: option.ratePerKm,
        estimatedFreight: option.totalFreight,
        status: 'PENDING_ACCEPTANCE' as const,
        requestedAt: new Date().toISOString(),
      };
      await transitionDeal(
        currentDeal.id,
        'DEAL_CONFIRMED',
        `Logistics requested from ${option.name}. Booking request sent to transporter.`,
        undefined,
        undefined,
        {
          actor: `${currentDeal.farmerName} (Farmer)`,
          logisticsBooking: booking,
        }
      );
      setActionMessage(`Logistics booking request dispatched to ${option.name}! Awaiting transporter acceptance.`);
    }
    loadDeals();
    setTimeout(() => setActionMessage(null), 4000);
  };

  const handleAcceptTransporterJob = async (logisticsData: any) => {
    if (!currentDeal) return;
    const booking = currentDeal.logisticsBooking
      ? {
          ...currentDeal.logisticsBooking,
          status: 'ACCEPTED' as const,
          vehicleNumber: logisticsData.vehicleNumber,
          driverName: logisticsData.driverPhone,
        }
      : undefined;

    await transitionDeal(
      currentDeal.id,
      'LOGISTICS_COORDINATED',
      `Transporter ${logisticsData.transporterName} accepted the trip. Assigned vehicle ${logisticsData.vehicleNumber} and driver ${logisticsData.driverPhone}.`,
      undefined,
      logisticsData,
      {
        actor: `${logisticsData.transporterName} (Fleet Dispatcher)`,
        logisticsBooking: booking,
      }
    );
    setActionMessage(`Trip accepted by ${logisticsData.transporterName}! Vehicle ${logisticsData.vehicleNumber} scheduled.`);
    loadDeals();
    setTimeout(() => setActionMessage(null), 4000);
  };

  const handleConfirmWeighbridge = async (weighbridgeReceipt: any) => {
    if (!currentDeal) return;
    await transitionDeal(
      currentDeal.id,
      'DELIVERED',
      `Delivered at terminal. Dharam Kanta Slip #${weighbridgeReceipt.slipNumber} verified: Net ${weighbridgeReceipt.netWeightKg} kg.`,
      undefined,
      undefined,
      {
        actor: `${weighbridgeReceipt.verifiedBy} (${currentDeal.buyerOrg})`,
        weighbridgeReceipt,
      }
    );
    setActionMessage('Destination electronic weighbridge slip verified & delivery accepted!');
    loadDeals();
    setTimeout(() => setActionMessage(null), 4000);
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

        {/* Deal Selector, Escrow Info, and Deal History Navigation */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* History Page Trigger */}
          <button
            type="button"
            onClick={() => setActiveTab('deal-history')}
            className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
          >
            <History className="w-3.5 h-3.5 text-emerald-400" />
            <span>{language === 'mr' ? 'सौद्यांचा इतिहास (टाइमस्टॅम्प्स)' : 'View Deal History & Timestamps'}</span>
          </button>

          {/* What is Escrow Button */}
          <button
            type="button"
            onClick={() => setShowEscrowExplainer(true)}
            className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-amber-700" />
            <span>{language === 'mr' ? 'एस्क्रो म्हणजे काय?' : 'What is Escrow?'}</span>
          </button>

          <button
            onClick={() => setShowContractModal(true)}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
          >
            <FileText className="w-4 h-4 text-emerald-700" />
            <span>{language === 'mr' ? 'कायदेशीर ई-करार' : 'Legal e-Contract'}</span>
          </button>

          {deals.length > 0 && (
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
          )}
        </div>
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

            {/* Interactive Multi-Party Workflow Control Cockpit */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 shadow-2xs space-y-4">
              {/* Stakeholder Ownership & Role Badge */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
                <div className="flex items-center gap-2.5">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white shadow-xs ${
                    currentDeal.currentState === 'OFFER_ACCEPTED' || currentDeal.currentState === 'PHYSICAL_VERIFICATION'
                      ? 'bg-blue-600'
                      : currentDeal.currentState === 'VERIFICATION_PASSED'
                      ? 'bg-purple-600'
                      : currentDeal.currentState === 'DEAL_CONFIRMED'
                      ? 'bg-amber-600'
                      : currentDeal.currentState === 'LOGISTICS_COORDINATED'
                      ? 'bg-emerald-600'
                      : currentDeal.currentState === 'DISPATCHED'
                      ? 'bg-blue-700'
                      : 'bg-emerald-700'
                  }`}>
                    {currentDeal.currentState === 'OFFER_ACCEPTED' || currentDeal.currentState === 'PHYSICAL_VERIFICATION' ? (
                      <Scale className="w-5 h-5" />
                    ) : currentDeal.currentState === 'VERIFICATION_PASSED' ? (
                      <Lock className="w-5 h-5" />
                    ) : currentDeal.currentState === 'DEAL_CONFIRMED' || currentDeal.currentState === 'LOGISTICS_COORDINATED' ? (
                      <Truck className="w-5 h-5" />
                    ) : currentDeal.currentState === 'DISPATCHED' ? (
                      <Building2 className="w-5 h-5" />
                    ) : (
                      <ShieldCheck className="w-5 h-5" />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-slate-200/80 text-slate-800">
                        {currentDeal.currentState === 'OFFER_ACCEPTED' && 'Action By: Buyer & Farmer'}
                        {currentDeal.currentState === 'PHYSICAL_VERIFICATION' && `Action By: Buyer Quality Team (${currentDeal.buyerOrg})`}
                        {currentDeal.currentState === 'VERIFICATION_PASSED' && 'Action By: Mutual Agreement (Farmer & Buyer)'}
                        {currentDeal.currentState === 'DEAL_CONFIRMED' && (
                          currentDeal.logisticsBooking?.status === 'PENDING_ACCEPTANCE'
                            ? `Action By: Transporter (${currentDeal.logisticsBooking.providerName})`
                            : 'Action By: Farmer (Select Logistics)'
                        )}
                        {currentDeal.currentState === 'LOGISTICS_COORDINATED' && 'Action By: Farmer & Transporter Driver'}
                        {currentDeal.currentState === 'DISPATCHED' && `Action By: Buyer Receiving Yard (${currentDeal.buyerOrg})`}
                        {currentDeal.currentState === 'DELIVERED' && 'Action By: ICICI Smart Escrow'}
                        {currentDeal.currentState === 'COMPLETED' && 'Deal Completed'}
                      </span>
                      <span className="text-xs font-bold text-slate-900">
                        {currentDeal.currentState === 'OFFER_ACCEPTED' && 'Step 1: Farmgate Inspection Scheduling'}
                        {currentDeal.currentState === 'PHYSICAL_VERIFICATION' && 'Step 2: Buyer Physical Quality Verification'}
                        {currentDeal.currentState === 'VERIFICATION_PASSED' && 'Step 3: Mutual Deal Lock & Escrow Funding'}
                        {currentDeal.currentState === 'DEAL_CONFIRMED' && (
                          currentDeal.logisticsBooking?.status === 'PENDING_ACCEPTANCE'
                            ? 'Step 4B: Transporter Job Review & Vehicle Assignment'
                            : 'Step 4A: Select Logistics Fleet'
                        )}
                        {currentDeal.currentState === 'LOGISTICS_COORDINATED' && 'Step 5: Farmgate Loading & e-Way Bill Dispatch'}
                        {currentDeal.currentState === 'DISPATCHED' && 'Step 6: Destination Weighbridge & Delivery Slip'}
                        {currentDeal.currentState === 'DELIVERED' && 'Step 7: Instant Escrow Disbursal to Farmer Bank'}
                        {currentDeal.currentState === 'COMPLETED' && 'Transaction 100% Settled'}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {currentDeal.currentState === 'OFFER_ACCEPTED' &&
                        'The buyer wants this lot. Schedule physical farmgate inspection to verify moisture and FAQ grade.'}
                      {currentDeal.currentState === 'PHYSICAL_VERIFICATION' &&
                        'Physical verification is done by the buyer or certified assayer, inspecting produce quality and seller track record.'}
                      {currentDeal.currentState === 'VERIFICATION_PASSED' &&
                        'Deal locked only when BOTH sides approve: Farmer commits the lot and Buyer locks 100% funds into ICICI Escrow.'}
                      {currentDeal.currentState === 'DEAL_CONFIRMED' && (
                        currentDeal.logisticsBooking?.status === 'PENDING_ACCEPTANCE'
                          ? `Booking dispatched to ${currentDeal.logisticsBooking.providerName}. Transporter must review pickup, farmer details, and assign driver.`
                          : 'Farmer chooses the best transport option (fleet or self-haul). Selected provider will receive the trip request.'
                      )}
                      {currentDeal.currentState === 'LOGISTICS_COORDINATED' &&
                        'Vehicle assigned and at farmgate. Farmer and driver confirm loading and dispatch under e-Way bill.'}
                      {currentDeal.currentState === 'DISPATCHED' &&
                        'In transit to destination. Buyer terminal verifies vehicle arrival, Dharam Kanta gross/tare slip, and accepts lot.'}
                      {currentDeal.currentState === 'DELIVERED' &&
                        'Weighbridge verified. Smart Escrow gateway is ready to disburse 100% payout directly to farmer bank account.'}
                      {currentDeal.currentState === 'COMPLETED' &&
                        'Contract executed, produce delivered, and full payment credited to farmer account with zero mediator cuts.'}
                    </p>
                  </div>
                </div>

                {/* Status indicator on right */}
                {currentDeal.currentState === 'VERIFICATION_PASSED' && (
                  <div className="flex items-center gap-2 text-[10px] font-bold">
                    <span className={`px-2 py-1 rounded-lg border ${
                      currentDeal.farmerSignature?.signed
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}>
                      {currentDeal.farmerSignature?.signed ? '✓ Farmer Signed' : '⏳ Farmer Signature Pending'}
                    </span>
                    <span className={`px-2 py-1 rounded-lg border ${
                      currentDeal.buyerSignature?.escrowFunded
                        ? 'bg-blue-100 text-blue-800 border-blue-300'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}>
                      {currentDeal.buyerSignature?.escrowFunded ? '✓ Buyer Escrow Funded' : '⏳ Buyer Escrow Pending'}
                    </span>
                  </div>
                )}
              </div>

              {/* Action Buttons Row */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {/* Step 1 */}
                  {currentDeal.currentState === 'OFFER_ACCEPTED' && (
                    <button
                      type="button"
                      onClick={() =>
                        handleAdvanceState(
                          'PHYSICAL_VERIFICATION',
                          'Assay team scheduled for farmgate sample test at Khedgaon.'
                        )
                      }
                      className="px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-2"
                    >
                      <User className="w-3.5 h-3.5" />
                      <span>Step 1: Schedule Farmgate Physical Inspection (Buyer & Farmer) →</span>
                    </button>
                  )}

                  {/* Step 2: Buyer Physical Verification */}
                  {currentDeal.currentState === 'PHYSICAL_VERIFICATION' && (
                    <button
                      type="button"
                      onClick={() => setShowBuyerAssayModal(true)}
                      className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-all shadow-md hover:shadow-lg cursor-pointer flex items-center gap-2"
                    >
                      <FileCheck2 className="w-4 h-4 text-blue-200" />
                      <span>Open Buyer Quality Verification Cockpit (तपासणी व प्रतवारी अहवाल) →</span>
                    </button>
                  )}

                  {/* Step 3: Mutual Deal Lock */}
                  {currentDeal.currentState === 'VERIFICATION_PASSED' && (
                    <button
                      type="button"
                      onClick={() => setShowMutualConfirmModal(true)}
                      className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-md hover:shadow-lg cursor-pointer flex items-center gap-2"
                    >
                      <Lock className="w-4 h-4 text-emerald-200" />
                      <span>Open Dual Deal Locking & Escrow Console (उभयपक्षीय करार व एस्क्रो) →</span>
                    </button>
                  )}

                  {/* Step 4: Logistics Selection (Farmer) OR Transporter Acceptance */}
                  {currentDeal.currentState === 'DEAL_CONFIRMED' && (
                    <>
                      {currentDeal.logisticsBooking?.status === 'PENDING_ACCEPTANCE' ? (
                        <button
                          type="button"
                          onClick={() => setShowTransporterAcceptModal(true)}
                          className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-md hover:shadow-lg cursor-pointer flex items-center gap-2"
                        >
                          <Truck className="w-4 h-4 text-amber-200" />
                          <span>Review & Accept Trip as Transporter ({currentDeal.logisticsBooking.providerName}) →</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setShowLogisticsSelectModal(true)}
                          className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-md hover:shadow-lg cursor-pointer flex items-center gap-2"
                        >
                          <Truck className="w-4 h-4 text-emerald-200" />
                          <span>Select Best Logistics Option for Farmgate Pickup (वाहतूकदार निवडा) →</span>
                        </button>
                      )}
                    </>
                  )}

                  {/* Step 5: Farmgate Loading & Dispatch */}
                  {currentDeal.currentState === 'LOGISTICS_COORDINATED' && (
                    <button
                      type="button"
                      onClick={() =>
                        handleAdvanceState(
                          'DISPATCHED',
                          `Produce loaded on vehicle ${currentDeal.logistics?.vehicleNumber || 'MH-15-EG-4421'} and dispatched under e-Way bill.`
                        )
                      }
                      className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-md hover:shadow-lg cursor-pointer flex items-center gap-2"
                    >
                      <ArrowRight className="w-4 h-4 text-emerald-200" />
                      <span>Confirm Loading & Dispatch Truck with e-Way Bill (Farmer & Driver) →</span>
                    </button>
                  )}

                  {/* Step 6: Buyer Weighbridge & Delivery */}
                  {currentDeal.currentState === 'DISPATCHED' && (
                    <button
                      type="button"
                      onClick={() => setShowBuyerWeighbridgeModal(true)}
                      className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-all shadow-md hover:shadow-lg cursor-pointer flex items-center gap-2"
                    >
                      <Scale className="w-4 h-4 text-blue-200" />
                      <span>Verify Destination Electronic Weighbridge Slip (धरमकाटा पावती) →</span>
                    </button>
                  )}

                  {/* Step 7: Escrow Disbursal */}
                  {currentDeal.currentState === 'DELIVERED' && (
                    <button
                      type="button"
                      onClick={() =>
                        handleAdvanceState(
                          'COMPLETED',
                          'Payment released from Escrow directly to farmer bank account (MAHB000012).'
                        )
                      }
                      className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-md hover:shadow-lg cursor-pointer flex items-center gap-2"
                    >
                      <ShieldCheck className="w-4 h-4 text-emerald-200" />
                      <span>Release Escrow & Disburse 100% Payout to Farmer Bank A/C ✓</span>
                    </button>
                  )}

                  {/* Step 8: Completed */}
                  {currentDeal.currentState === 'COMPLETED' && (
                    <div className="px-4 py-2 rounded-xl bg-emerald-100 text-emerald-900 text-xs font-bold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      <span>Transaction Complete • ₹{currentDeal.totalDealAmount.toLocaleString()} Disbursed</span>
                    </div>
                  )}
                </div>

                {/* Dispute / Grievance Trigger */}
                {currentDeal.currentState !== 'COMPLETED' && currentDeal.currentState !== 'DISPUTED' && (
                  <button
                    type="button"
                    onClick={() => setGrievanceModalOpen(true)}
                    className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer border border-rose-200/80"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Raise Dispute / तक्रार नोंदवा</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Three Detail Panels: Escrow, Verification & Logistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Escrow Status & Dual Signatures */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-900 font-bold text-sm font-serif">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>ICICI Escrow & Dual Locks</span>
                </div>
                <span className="font-semibold text-[11px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  {currentDeal.payment.status}
                </span>
              </div>
              <div className="space-y-2 text-xs">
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
                <div className="pt-2 border-t border-slate-100 space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Farmer E-Signature:</span>
                    <span className={`font-semibold ${currentDeal.farmerSignature?.signed ? 'text-emerald-700' : 'text-slate-400'}`}>
                      {currentDeal.farmerSignature?.signed ? '✓ Signed (Aadhaar)' : 'Pending Lock'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Buyer Escrow Pledge:</span>
                    <span className={`font-semibold ${currentDeal.buyerSignature?.escrowFunded ? 'text-blue-700' : 'text-slate-400'}`}>
                      {currentDeal.buyerSignature?.escrowFunded ? '✓ 100% Locked' : 'Pending Lock'}
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 pt-1">
                Both parties execute legally binding electronic contracts under IT Act Sec 10A before transport.
              </p>
            </div>

            {/* Verification Report */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-900 font-bold text-sm font-serif">
                  <FileCheck2 className="w-4 h-4 text-blue-600" />
                  <span>Physical Quality Assay</span>
                </div>
                {currentDeal.verificationReport && (
                  <span className="font-semibold text-[11px] text-blue-800 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    {currentDeal.verificationReport.passedGrade}
                  </span>
                )}
              </div>
              {currentDeal.verificationReport ? (
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Buyer Inspector:</span>
                    <span className="font-semibold text-slate-800">
                      {currentDeal.verificationReport.inspectorName}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Cert #:</span>
                    <span className="font-mono text-[11px] text-slate-700">
                      {currentDeal.verificationReport.certificateNumber}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Moisture Content:</span>
                    <span className="font-bold text-slate-800">
                      {currentDeal.verificationReport.moisturePct}% (Target &lt; 12%)
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Foreign Matter:</span>
                    <span className="font-bold text-slate-800">
                      {currentDeal.verificationReport.foreignMatterPct}%
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-400 py-3 text-center">
                  Pending buyer physical verification at farmgate
                </div>
              )}
            </div>

            {/* Logistics & E-Way */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-900 font-bold text-sm font-serif">
                  <Truck className="w-4 h-4 text-amber-600" />
                  <span>Logistics & Weighbridge</span>
                </div>
                {currentDeal.weighbridgeReceipt && (
                  <span className="font-semibold text-[11px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Kanta Verified
                  </span>
                )}
              </div>
              {currentDeal.logistics ? (
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Transporter:</span>
                    <span className="font-semibold text-slate-800 truncate max-w-[130px]">
                      {currentDeal.logistics.transporterName}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Vehicle No:</span>
                    <span className="font-mono font-bold text-slate-800">
                      {currentDeal.logistics.vehicleNumber}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Driver Contact:</span>
                    <span className="font-semibold text-slate-800">
                      {currentDeal.logistics.driverPhone}
                    </span>
                  </div>
                  {currentDeal.weighbridgeReceipt && (
                    <div className="pt-1 border-t border-slate-100 flex justify-between text-slate-600">
                      <span>Dharam Kanta Net:</span>
                      <span className="font-bold text-emerald-700">
                        {currentDeal.weighbridgeReceipt.netWeightKg.toLocaleString()} kg
                      </span>
                    </div>
                  )}
                </div>
              ) : currentDeal.logisticsBooking?.status === 'PENDING_ACCEPTANCE' ? (
                <div className="text-xs text-amber-700 bg-amber-50 p-3 rounded-xl border border-amber-200 text-center">
                  Booking request sent to <span className="font-bold">{currentDeal.logisticsBooking.providerName}</span>. Awaiting fleet driver assignment.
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

      {/* Escrow Explainer Modal ("What is Escrow?") */}
      {showEscrowExplainer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xl max-w-xl w-full overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-5 sm:p-6 bg-gradient-to-r from-emerald-900 to-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-600/80 text-white flex items-center justify-center font-bold">
                  <ShieldCheck className="w-6 h-6 text-emerald-300" />
                </div>
                <div>
                  <h3 className="text-lg font-bold font-serif text-white">
                    {language === 'mr' ? 'एस्क्रो खाते (Escrow) म्हणजे काय?' : 'What is Agri Trade Escrow?'}
                  </h3>
                  <p className="text-xs text-emerald-200">
                    {language === 'mr' ? 'शेतकरी आणि खरेदीदार दोघांसाठी १००% सुरक्षित व्यवहार' : '100% Guaranteed Payment Security for Farmers & Buyers'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowEscrowExplainer(false)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 sm:p-6 space-y-4 text-xs text-slate-600">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-emerald-950 space-y-2">
                <p className="font-bold text-sm">
                  {language === 'mr'
                    ? '🌾 एस्क्रो म्हणजे त्रयस्थ विश्वासू बँक खाते (उदा. ICICI / SBI):'
                    : '🌾 Escrow is an RBI-Regulated Neutral Bank Holding Account:'}
                </p>
                <p className="leading-relaxed">
                  {language === 'mr'
                    ? 'पारंपरिक व्यवहारात शेतमाल दिल्यानंतर शेतकर्‍यांना पैसे मिळण्यास विलंब किंवा फसवणूक होण्याची भीती असते, तर आगाऊ पैसे दिल्यास खरेदीदाराला मालाची प्रतवारी न मिळण्याची भीती असते. किसान सेतूच्या एस्क्रो खात्यामुळे दोघांचीही पूर्ण सुरक्षा होते.'
                    : 'In traditional trade, farmers fear delayed payment or defaults after handing over crops, while buyers fear receiving substandard lots if they pay in advance. KisanSetu Escrow eliminates this risk for both.'}
                </p>
              </div>

              {/* 3 Steps of Escrow */}
              <div className="space-y-2.5">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-bold shrink-0 text-xs mt-0.5">
                    1
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 block">
                      {language === 'mr' ? 'खरेदीदाराकडून १००% रक्कम जमा व लॉक' : '100% Contract Value Locked Before Dispatch'}
                    </span>
                    <p className="text-slate-500 mt-0.5">
                      {language === 'mr'
                        ? 'शेतमालाची प्रतवारी पास झाल्यावर खरेदीदार पूर्ण रक्कम एस्क्रो खात्यात जमा करतो. पैसे जमा झाल्याशिवाय माल भरला जात नाही.'
                        : 'Once quality assay passes, the institutional buyer deposits 100% of the funds into the Escrow account. Bags are not loaded until funds are confirmed locked.'}
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-bold shrink-0 text-xs mt-0.5">
                    2
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 block">
                      {language === 'mr' ? 'सुरक्षित वाहतूक व वजन पावती (धरमकाटा)' : 'Weighbridge & In-Transit GPS Protection'}
                    </span>
                    <p className="text-slate-500 mt-0.5">
                      {language === 'mr'
                        ? 'माल पोहोचल्यानंतर खरेदीदार आणि ड्रायव्हर डिजिटल वजन पावतीवर स्वाक्षरी करतात. खरेदीदार मालाचे पैसे परस्पर कापू शकत नाही.'
                        : 'Upon arrival, the buyer weighbridge slip confirms gross and tare weight. Neither party can unilaterally alter prices or default.'}
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-bold shrink-0 text-xs mt-0.5">
                    3
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 block">
                      {language === 'mr' ? 'थेट शेतकऱ्याच्या बँक खात्यात तत्काळ जमा' : 'Instant Automatic Payout to Farmer Bank A/C'}
                    </span>
                    <p className="text-slate-500 mt-0.5">
                      {language === 'mr'
                        ? 'पोहोच पावती मिळताच एस्क्रो खात्यातून थेट NEFT/RTGS द्वारे शेतकऱ्याच्या खात्यात पैसे जमा होतात.'
                        : 'Dual electronic delivery confirmation automatically triggers direct bank disbursement to the farmer account with zero middleman cuts.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Close Action */}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowEscrowExplainer(false)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-xs cursor-pointer"
                >
                  {language === 'mr' ? 'समजले, धन्यवाद (Close)' : 'Understood, Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Role-Based Workflow Modals */}
      {showBuyerAssayModal && currentDeal && (
        <BuyerAssayVerificationModal
          deal={currentDeal}
          onClose={() => setShowBuyerAssayModal(false)}
          onApproveAssay={handleApproveAssay}
        />
      )}

      {showMutualConfirmModal && currentDeal && (
        <MutualDealConfirmationModal
          deal={currentDeal}
          onClose={() => setShowMutualConfirmModal(false)}
          onConfirmDeal={handleMutualConfirmDeal}
        />
      )}

      {showLogisticsSelectModal && currentDeal && (
        <LogisticsSelectionModal
          deal={currentDeal}
          onClose={() => setShowLogisticsSelectModal(false)}
          onSelectOption={handleSelectLogistics}
        />
      )}

      {showTransporterAcceptModal && currentDeal && (
        <TransporterJobAcceptanceModal
          deal={currentDeal}
          onClose={() => setShowTransporterAcceptModal(false)}
          onAcceptJob={handleAcceptTransporterJob}
        />
      )}

      {showBuyerWeighbridgeModal && currentDeal && (
        <BuyerWeighbridgeModal
          deal={currentDeal}
          onClose={() => setShowBuyerWeighbridgeModal(false)}
          onConfirmDelivery={handleConfirmWeighbridge}
        />
      )}
    </div>
  );
};
