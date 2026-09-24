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
  Navigation,
  Car,
  Zap,
  ExternalLink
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
import { GoogleRouteModal } from '../common/GoogleRouteModal.js';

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

  // Dual Approval State & Helper: Both Buyer and Seller must approve before completion
  const isBuyerApproved = !!currentDeal?.settlementApproval?.buyerReleased?.approved || currentDeal?.currentState === 'COMPLETED';
  const isSellerApproved = !!currentDeal?.settlementApproval?.farmerReceived?.approved || currentDeal?.currentState === 'COMPLETED';
  const isBothApproved = isBuyerApproved && isSellerApproved;

  const renderApprovalStatusBadge = (approved: boolean, party: 'Buyer' | 'Seller', size: 'sm' | 'md' = 'md') => {
    return (
      <div
        className={`inline-flex items-center gap-1.5 ${
          size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
        } rounded-full font-bold border transition-all ${
          approved
            ? 'bg-emerald-50 text-emerald-900 border-emerald-300 shadow-2xs'
            : 'bg-amber-50 text-amber-900 border-amber-300'
        }`}
      >
        <span
          className={`w-2 h-2 rounded-full shrink-0 ${
            approved ? 'bg-emerald-600' : 'bg-amber-500 animate-pulse'
          }`}
        />
        <span className="text-slate-600 font-semibold">{party}:</span>
        <span>Approval Status:</span>
        <span
          className={`font-black uppercase tracking-wider px-1.5 py-0.5 rounded text-[10px] ${
            approved ? 'bg-emerald-200/90 text-emerald-950' : 'bg-amber-200/90 text-amber-950'
          }`}
        >
          {approved ? 'Approved' : 'Pending'}
        </span>
        {approved ? (
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
        ) : (
          <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
        )}
      </div>
    );
  };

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

  const getActionDetails = () => {
    if (!currentDeal) {
      return { owner: 'Trade Workflow', stepName: 'Processing', description: '', isMyAction: false };
    }

    switch (currentDeal.currentState) {
      case 'OFFER_ACCEPTED':
        return {
          owner: role === 'BUYER' ? (language === 'mr' ? 'आपली कृती (खरेदीदार)' : 'Action By: You (Buyer)') : (language === 'mr' ? `खरेदीदार (${currentDeal.buyerOrg})` : `Action By: Buyer (${currentDeal.buyerOrg})`),
          stepName: language === 'mr' ? 'पायरी १: प्रत्यक्ष तपासणी निश्चित करणे' : 'Step 1: Farmgate Inspection Scheduling',
          description: role === 'BUYER'
            ? (language === 'mr' ? 'शेतकऱ्याने दिलेला सौदा मंजूर आहे. शेतावर जाऊन प्रतवारी व तपासणीची वेळ निश्चित करा.' : 'You accepted this produce offer. Schedule a farmgate visit to verify quality and harvest specifications.')
            : (language === 'mr' ? `खरेदीदाराने (${currentDeal.buyerOrg}) सौदा स्वीकारला आहे. प्रत्यक्ष तपासणीची तारीख निश्चित होण्याची प्रतीक्षा.` : `The buyer wants this lot. Awaiting buyer quality assayer to schedule farmgate physical inspection.`),
          isMyAction: role === 'BUYER' || role === 'ADMIN',
        };
      case 'PHYSICAL_VERIFICATION':
        return {
          owner: role === 'BUYER' ? (language === 'mr' ? 'आपली कृती (खरेदीदार गुणवत्ता तपासणी)' : 'Action By: You (Buyer Quality Team)') : (language === 'mr' ? `खरेदीदार गुणवत्ता तपासणी (${currentDeal.buyerOrg})` : `Action By: Buyer Quality Team (${currentDeal.buyerOrg})`),
          stepName: language === 'mr' ? 'पायरी २: प्रत्यक्ष गुणवत्ता व प्रतवारी अहवाल' : 'Step 2: Buyer Physical Quality Verification',
          description: role === 'BUYER'
            ? (language === 'mr' ? 'शेतावरील मालाची प्रतवारी तपासा आणि डिजिटल तपासणी अहवाल सादर करा.' : 'Inspect produce quality parameters, grade standards, and issue the verified assay inspection report.')
            : (language === 'mr' ? `खरेदीदार गुणवत्ता तपासणी करत आहे. अहवाल पूर्ण झाल्यावर सौदा करारासाठी खुला होईल.` : `Buyer quality assayer is conducting farmgate quality check. Dual signatures unlock once verified.`),
          isMyAction: role === 'BUYER' || role === 'ADMIN',
        };
      case 'VERIFICATION_PASSED':
        const farmerPending = !currentDeal.farmerSignature?.signed;
        const buyerPending = !currentDeal.buyerSignature?.escrowFunded;
        return {
          owner: role === 'FARMER'
            ? (farmerPending ? (language === 'mr' ? 'आपली कृती (शेतकरी स्वाक्षरी)' : 'Action By: You (Farmer Signature)') : (language === 'mr' ? `प्रतीक्षा: खरेदीदार एस्क्रो (${currentDeal.buyerOrg})` : `Awaiting: Buyer Escrow Lock (${currentDeal.buyerOrg})`))
            : role === 'BUYER'
            ? (buyerPending ? (language === 'mr' ? 'आपली कृती (खरेदीदार एस्क्रो जमा)' : 'Action By: You (Buyer 100% Escrow Funding)') : (language === 'mr' ? `प्रतीक्षा: शेतकरी स्वाक्षरी (${currentDeal.farmerName})` : `Awaiting: Farmer Signature (${currentDeal.farmerName})`))
            : (language === 'mr' ? 'उभयपक्षीय करार (शेतकरी व खरेदीदार)' : 'Action By: Mutual Agreement (Farmer & Buyer)'),
          stepName: language === 'mr' ? 'पायरी ३: उभयपक्षीय करार व बँक एस्क्रो लॉक' : 'Step 3: Mutual Deal Lock & Escrow Funding',
          description: (role === 'FARMER' && farmerPending)
            ? (language === 'mr' ? 'मालाची प्रतवारी पास झाली आहे! सौद्याच्या अटी मान्य करून डिजिटल स्वाक्षरी करा.' : 'Quality verified! Review contract terms and digitally sign produce commitment.')
            : (role === 'BUYER' && buyerPending)
            ? (language === 'mr' ? 'सौदा पक्का करण्यासाठी बँकेत १००% एस्क्रो रक्कम जमा करा आणि करारावर स्वाक्षरी करा.' : 'Quality verified! Fund 100% Escrow into bank guarantee and execute contract.')
            : (language === 'mr' ? 'दोन्ही पक्षांकडून करारावर स्वाक्षरी व बँकेत सुरक्षित एस्क्रो जमा होणे आवश्यक आहे.' : 'Deal locked only when BOTH sides approve: Farmer commits lot and Buyer locks 100% funds into Escrow.'),
          isMyAction: (role === 'FARMER' && farmerPending) || (role === 'BUYER' && buyerPending) || role === 'ADMIN',
        };
      case 'DEAL_CONFIRMED':
        const isBookingPending = currentDeal.logisticsBooking?.status === 'PENDING_ACCEPTANCE';
        if (isBookingPending) {
          return {
            owner: role === 'LOGISTICS' ? (language === 'mr' ? 'आपली कृती (वाहतूकदार - वाहन वाटप)' : 'Action By: You (Logistics Fleet Assignment)') : (language === 'mr' ? `वाहतूकदार (${currentDeal.logisticsBooking?.providerName})` : `Action By: Transporter (${currentDeal.logisticsBooking?.providerName})`),
            stepName: language === 'mr' ? 'पायरी ४: वाहतूक स्वीकृती व चालक/वाहन नियुक्ती' : 'Step 4B: Transporter Job Review & Vehicle Assignment',
            description: role === 'LOGISTICS'
              ? (language === 'mr' ? `शेतकऱ्याने (${currentDeal.farmerName}) आपल्या वाहनाची मागणी केली आहे. शेताचा पत्ता तपासून चालक व गाडी क्रमांक नियुक्त करा.` : `Farmer ${currentDeal.farmerName} booked your fleet! Review pickup location and assign vehicle number and driver phone.`)
              : (language === 'mr' ? `वाहतूक मागणी पाठवली आहे. वाहतूकदाराकडून (${currentDeal.logisticsBooking?.providerName}) गाडी नियुक्त होण्याची प्रतीक्षा.` : `Logistics booking dispatched to ${currentDeal.logisticsBooking?.providerName}. Awaiting transporter acceptance and vehicle assignment.`),
            isMyAction: role === 'LOGISTICS' || role === 'ADMIN',
          };
        }
        return {
          owner: role === 'FARMER' ? (language === 'mr' ? 'आपली कृती (वाहतूकदार निवडा)' : 'Action By: You (Farmer - Select Logistics)') : (language === 'mr' ? `शेतकरी (${currentDeal.farmerName})` : `Action By: Farmer (${currentDeal.farmerName})`),
          stepName: language === 'mr' ? 'पायरी ४: शेतमाल वाहतूक पर्याय निवडा' : 'Step 4A: Select Logistics Fleet',
          description: role === 'FARMER'
            ? (language === 'mr' ? 'सौदा पक्का झाला आहे! शेतातून माल नेण्यासाठी परवडणारी गाडी किंवा स्वतःची ट्रॅक्टर ट्रॉली निवडा.' : 'Deal confirmed! Choose the best transport fleet (verified local trucks or farmer self-haul) for farmgate pickup.')
            : (language === 'mr' ? `शेतकरी (${currentDeal.farmerName}) वाहतूकदार निवडत आहे. शेतकऱ्याने मागणी केल्यावर येथे दिसेल.` : `Farmer is selecting logistics option (fleet vs self-haul). Once requested, the booking will appear here for vehicle assignment.`),
          isMyAction: role === 'FARMER' || role === 'ADMIN',
        };
      case 'LOGISTICS_COORDINATED':
        return {
          owner: (role === 'FARMER' || role === 'LOGISTICS') ? (language === 'mr' ? 'आपली कृती (शेतकरी व चालक: माल भरून रवाना करा)' : 'Action By: Farmer & Transporter Driver') : (language === 'mr' ? 'शेतकरी व चालक' : 'Farmer & Transporter Driver'),
          stepName: language === 'mr' ? 'पायरी ५: शेतात माल भरणे व ई-वे बिल सह गाडी रवाना' : 'Step 5: Farmgate Loading & e-Way Bill Dispatch',
          description: (role === 'FARMER' || role === 'LOGISTICS')
            ? (language === 'mr' ? `वाहन शेतावर पोहोचले आहे (${currentDeal.logistics?.vehicleNumber || ''}). माल भरून ई-वे बिल सह गाडी रवाना करा.` : `Vehicle ${currentDeal.logistics?.vehicleNumber || ''} assigned at farmgate. Confirm loading and dispatch under GST e-Way bill.`)
            : (language === 'mr' ? `गाडी शेतावर माल भरत आहे. रवाना झाल्यावर थेट जीपीएस लोकेशन दिसेल.` : `Produce is being loaded at farmgate under assigned truck ${currentDeal.logistics?.vehicleNumber || ''}.`),
          isMyAction: role === 'FARMER' || role === 'LOGISTICS' || role === 'ADMIN',
        };
      case 'DISPATCHED':
        return {
          owner: role === 'BUYER' ? (language === 'mr' ? 'आपली कृती (खरेदीदार धरमकाटा पावती)' : 'Action By: You (Buyer Weighbridge Verification)') : (language === 'mr' ? `खरेदीदार (${currentDeal.buyerOrg})` : `Action By: Buyer Receiving Yard (${currentDeal.buyerOrg})`),
          stepName: language === 'mr' ? 'पायरी ६: गोदामावर काटेकोर धरमकाटा वजन व पोहोच पावती' : 'Step 6: Destination Weighbridge & Delivery Slip',
          description: role === 'BUYER'
            ? (language === 'mr' ? 'गाडी गोदामावर पोहोचली आहे. धरमकाट्यावरील gross व tare वजन नोंदवून माल स्वीकारा.' : 'Vehicle arrived at terminal. Verify electronic weighbridge gross & tare slip (काटा पावती) and clear unloading.')
            : (language === 'mr' ? `गाडी रस्त्यावर आहे (${currentDeal.logistics?.vehicleNumber || ''}). खरेदीदाराच्या गोदामावर वजन पूर्ण होण्याची प्रतीक्षा.` : `In transit to destination under e-Way bill. Buyer receiving yard will record electronic weighbridge receipt upon arrival.`),
          isMyAction: role === 'BUYER' || role === 'LOGISTICS' || role === 'ADMIN',
        };
      case 'DELIVERED':
        const buyerApprovedStatus = !!currentDeal.settlementApproval?.buyerReleased?.approved;
        const farmerApprovedStatus = !!currentDeal.settlementApproval?.farmerReceived?.approved;
        return {
          owner: language === 'mr' ? 'उभयपक्षीय अंतिम व्यवहार पुष्टी (खरेदीदार व शेतकरी)' : 'Action By: Dual-Party Settlement (Buyer & Farmer)',
          stepName: language === 'mr' ? 'पायरी ७: अंतिम रक्कम वाटप व पावती उभयपक्षीय मंजुरी' : 'Step 7: Dual-Party Mutual Settlement & Escrow Release',
          description: !buyerApprovedStatus && !farmerApprovedStatus
            ? (language === 'mr' ? 'दोन्ही बाजूंची पुष्टी आवश्यक: खरेदीदाराने एस्क्रो मधून रक्कम सोडणे आणि शेतकऱ्याने बँक खात्यात पैसे जमा झाल्याची पुष्टी करणे.' : 'Dual approval required: Buyer must authorize Escrow release, and Farmer must confirm bank receipt.')
            : !buyerApprovedStatus
            ? (language === 'mr' ? 'शेतकऱ्याने पुष्टी केली. खरेदीदाराकडून एस्क्रो रक्कम सोडण्याची मंजुरी बाकी आहे.' : 'Farmer acknowledged bank credit. Awaiting Buyer Escrow payout release authorization.')
            : (language === 'mr' ? 'खरेदीदाराने रक्कम सोडली. शेतकऱ्याकडून थेट बँक खात्यात पैसे जमा झाल्याची पुष्टी बाकी आहे.' : 'Buyer authorized Escrow payout. Awaiting Farmer to confirm bank receipt.'),
          isMyAction: (role === 'BUYER' && !buyerApprovedStatus) || (role === 'FARMER' && !farmerApprovedStatus) || role === 'ADMIN',
        };
      case 'COMPLETED':
      default:
        return {
          owner: language === 'mr' ? 'सौदा १००% पूर्ण' : 'Deal Completed & Settled',
          stepName: language === 'mr' ? 'सौदा यशस्वीरित्या संपन्न' : 'Transaction 100% Settled',
          description: language === 'mr'
            ? `करार पूर्ण झाला, शेतमाल पोहोचवला गेला आणि संपूर्ण रक्कम शेतकऱ्याच्या बँक खात्यात जमा झाली.`
            : `Contract executed, produce delivered, and full payment credited to farmer bank account with zero mediator cuts.`,
          isMyAction: false,
        };
    }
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

  const handleBuyerReleaseSettlement = async () => {
    if (!currentDeal) return;
    const utrRef = `UTR-2026-MH-${Math.floor(Math.random() * 90000 + 10000)}`;
    const updatedApproval = {
      ...currentDeal.settlementApproval,
      buyerReleased: {
        approved: true,
        approvedAt: new Date().toISOString(),
        actorName: currentDeal.buyerOrg || currentDeal.buyerName,
        utrRef,
        notes: '100% Escrow disbursement authorized and released to farmer direct account.',
      },
    };

    const isFarmerAlsoApproved = !!currentDeal.settlementApproval?.farmerReceived?.approved;
    // Strict requirement: Both Buyer and Seller must click Approve before marking as COMPLETED
    const nextState: DealLifecycleState = isFarmerAlsoApproved ? 'COMPLETED' : 'DELIVERED';
    const notes = isFarmerAlsoApproved
      ? `Dual-Party Settlement Confirmed: Buyer authorized payout (${utrRef}) and Seller confirmed bank receipt. Transaction marked complete.`
      : `Buyer approved transaction and Escrow payout (${utrRef}). Waiting for Seller (Farmer) to click Approve before transaction is marked complete.`;

    await transitionDeal(
      currentDeal.id,
      nextState,
      notes,
      undefined,
      undefined,
      {
        actor: `${currentDeal.buyerOrg} (Buyer Settlement Authority)`,
        settlementApproval: updatedApproval,
      }
    );
    setActionMessage(
      isFarmerAlsoApproved
        ? 'Dual-Party Settlement Completed! Both Buyer and Seller have approved. Transaction marked as complete!'
        : 'Buyer Approval Status: Approved (1 of 2)! Waiting for Seller (Farmer) to click Approve before transaction is completed.'
    );
    loadDeals();
    setTimeout(() => setActionMessage(null), 4000);
  };

  const handleFarmerConfirmReceipt = async () => {
    if (!currentDeal) return;
    const bankAccountRef = 'Bank of Maharashtra (A/C: **0012)';
    const updatedApproval = {
      ...currentDeal.settlementApproval,
      farmerReceived: {
        approved: true,
        approvedAt: new Date().toISOString(),
        actorName: currentDeal.farmerName,
        bankAccountRef,
        notes: 'Full payment received in bank account with zero middleman deductions.',
      },
    };

    const isBuyerAlsoApproved = !!currentDeal.settlementApproval?.buyerReleased?.approved;
    // Strict requirement: Both Buyer and Seller must click Approve before marking as COMPLETED
    const nextState: DealLifecycleState = isBuyerAlsoApproved ? 'COMPLETED' : 'DELIVERED';
    const notes = isBuyerAlsoApproved
      ? `Dual-Party Settlement Confirmed: Both Buyer and Seller approved transaction (${bankAccountRef}). Transaction marked complete.`
      : `Seller (Farmer) approved transaction (${bankAccountRef}). Waiting for Buyer to click Approve before transaction is marked complete.`;

    await transitionDeal(
      currentDeal.id,
      nextState,
      notes,
      undefined,
      undefined,
      {
        actor: `${currentDeal.farmerName} (Seller / Farmer Beneficiary)`,
        settlementApproval: updatedApproval,
      }
    );
    setActionMessage(
      isBuyerAlsoApproved
        ? 'Dual-Party Settlement Completed! Both Buyer and Seller have approved. Transaction marked as complete!'
        : 'Seller Approval Status: Approved (1 of 2)! Waiting for Buyer to click Approve before transaction is completed.'
    );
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
                {deals.map((d) => {
                  const bApp = !!d.settlementApproval?.buyerReleased?.approved || d.currentState === 'COMPLETED';
                  const sApp = !!d.settlementApproval?.farmerReceived?.approved || d.currentState === 'COMPLETED';
                  const statusLabel = d.currentState === 'COMPLETED'
                    ? 'Both Approved ✓ (Complete)'
                    : d.currentState === 'DELIVERED'
                    ? `Buyer: ${bApp ? 'Approved' : 'Pending'} | Seller: ${sApp ? 'Approved' : 'Pending'}`
                    : d.currentState;
                  return (
                    <option key={d.id} value={d.id}>
                      {d.dealNumber} ({d.crop} • ₹{d.totalDealAmount.toLocaleString()}) — [{statusLabel}]
                    </option>
                  );
                })}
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
                {currentDeal.logistics && (
                  <div className="mt-2">
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&origin=${currentDeal.logistics.pickupLocation.lat},${currentDeal.logistics.pickupLocation.lng}&destination=${currentDeal.logistics.deliveryLocation.lat},${currentDeal.logistics.deliveryLocation.lng}&travelmode=driving`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200 transition-all hover:shadow-xs cursor-pointer"
                      title="Open direct Google Maps driving navigation from farmgate to buyer hub"
                    >
                      <Navigation className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Redirect to Google Maps Route ↗</span>
                    </a>
                  </div>
                )}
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

            {/* Clear Dual-Party Approval Status Badges & Completion Tracker */}
            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-gradient-to-r from-slate-50 via-slate-50 to-emerald-50/40 p-4 rounded-xl border border-slate-200">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span className="text-xs font-bold text-slate-800 font-serif">
                    Dual-Party Approval Status (Buyer & Seller)
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Both parties must click 'Approve' before transaction is marked as complete
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {renderApprovalStatusBadge(isBuyerApproved, 'Buyer')}
                {renderApprovalStatusBadge(isSellerApproved, 'Seller')}

                <div
                  className={`text-[11px] font-bold px-3 py-1 rounded-full border flex items-center gap-1.5 ${
                    isBothApproved
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-300 font-black'
                      : 'bg-slate-200/80 text-slate-700 border-slate-300'
                  }`}
                >
                  {isBothApproved ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Marked Complete ✓</span>
                    </>
                  ) : (
                    <>
                      <Clock className="w-3.5 h-3.5 text-amber-700" />
                      <span>
                        {isBuyerApproved || isSellerApproved
                          ? '1 of 2 Approved (Awaiting Final Approval)'
                          : '0 of 2 Approved (Pending Both)'}
                      </span>
                    </>
                  )}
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

                  {(() => {
                    const actionDetails = getActionDetails();
                    return (
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md ${
                              actionDetails.isMyAction
                                ? 'bg-emerald-600 text-white shadow-xs font-black'
                                : 'bg-slate-200/80 text-slate-800'
                            }`}
                          >
                            {actionDetails.owner}
                          </span>
                          <span className="text-xs font-bold text-slate-900">
                            {actionDetails.stepName}
                          </span>
                        </div>

                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {actionDetails.description}
                        </p>
                      </div>
                    );
                  })()}
                </div>

                {/* Status indicator on right */}
                {(currentDeal.currentState === 'DELIVERED' || currentDeal.currentState === 'COMPLETED') ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {renderApprovalStatusBadge(isBuyerApproved, 'Buyer', 'sm')}
                    {renderApprovalStatusBadge(isSellerApproved, 'Seller', 'sm')}
                  </div>
                ) : currentDeal.currentState === 'VERIFICATION_PASSED' ? (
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
                ) : null}
              </div>

              {/* Action Buttons Row */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {/* Step 1: Farmgate Inspection Scheduling */}
                  {currentDeal.currentState === 'OFFER_ACCEPTED' && (
                    <>
                      {role === 'BUYER' || role === 'ADMIN' ? (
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
                          <span>
                            {language === 'mr'
                              ? 'खरेदीदार: प्रत्यक्ष तपासणी निश्चित करा →'
                              : 'Buyer Action: Schedule Farmgate Physical Inspection →'}
                          </span>
                        </button>
                      ) : (
                        <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-center gap-2">
                          <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>
                            {language === 'mr'
                              ? `खरेदीदाराकडून (${currentDeal.buyerOrg}) प्रत्यक्ष तपासणीची तारीख निश्चित होण्याची प्रतीक्षा.`
                              : `Waiting for Buyer (${currentDeal.buyerOrg}) to schedule farmgate quality inspection.`}
                          </span>
                        </div>
                      )}
                    </>
                  )}

                  {/* Step 2: Buyer Physical Quality Verification */}
                  {currentDeal.currentState === 'PHYSICAL_VERIFICATION' && (
                    <>
                      {role === 'BUYER' || role === 'ADMIN' ? (
                        <button
                          type="button"
                          onClick={() => setShowBuyerAssayModal(true)}
                          className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-all shadow-md hover:shadow-lg cursor-pointer flex items-center gap-2"
                        >
                          <FileCheck2 className="w-4 h-4 text-blue-200" />
                          <span>
                            {language === 'mr'
                              ? 'खरेदीदार: गुणवत्ता तपासणी व प्रतवारी अहवाल भरा →'
                              : 'Buyer Action: Open Quality Inspection Cockpit (प्रतवारी अहवाल) →'}
                          </span>
                        </button>
                      ) : (
                        <div className="px-3.5 py-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-semibold flex items-center gap-2">
                          <Clock className="w-4 h-4 text-blue-600 shrink-0" />
                          <span>
                            {language === 'mr'
                              ? `खरेदीदार गुणवत्ता तपासणी करत आहे. अहवाल पास झाल्यावर करार स्वाक्षरी करता येईल.`
                              : `Buyer quality assayer is conducting farmgate quality check. You will be prompted to lock deal once approved.`}
                          </span>
                        </div>
                      )}
                    </>
                  )}

                  {/* Step 3: Mutual Deal Lock & Escrow Funding */}
                  {currentDeal.currentState === 'VERIFICATION_PASSED' && (
                    <>
                      {role === 'FARMER' ? (
                        !currentDeal.farmerSignature?.signed ? (
                          <button
                            type="button"
                            onClick={() => setShowMutualConfirmModal(true)}
                            className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-md hover:shadow-lg cursor-pointer flex items-center gap-2"
                          >
                            <Lock className="w-4 h-4 text-emerald-200" />
                            <span>
                              {language === 'mr'
                                ? 'शेतकरी स्वाक्षरी: सौदा लॉक करा व संमती द्या →'
                                : 'Farmer Action: Review & Sign Produce Commitment Contract →'}
                            </span>
                          </button>
                        ) : (
                          <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>
                              {language === 'mr'
                                ? `आपली स्वाक्षरी पूर्ण झाली! खरेदीदाराकडून (${currentDeal.buyerOrg}) बँकेत १००% एस्क्रो जमा होण्याची प्रतीक्षा.`
                                : `✓ You have signed! Waiting for Buyer (${currentDeal.buyerOrg}) to fund 100% Escrow in bank guarantee.`}
                            </span>
                          </div>
                        )
                      ) : role === 'BUYER' ? (
                        !currentDeal.buyerSignature?.escrowFunded ? (
                          <button
                            type="button"
                            onClick={() => setShowMutualConfirmModal(true)}
                            className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-all shadow-md hover:shadow-lg cursor-pointer flex items-center gap-2"
                          >
                            <Lock className="w-4 h-4 text-blue-200" />
                            <span>
                              {language === 'mr'
                                ? 'खरेदीदार: १००% एस्क्रो रक्कम बँकेत जमा करा व करार करा →'
                                : 'Buyer Action: Fund 100% Escrow & Execute Purchase Contract →'}
                            </span>
                          </button>
                        ) : (
                          <div className="px-3.5 py-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-semibold flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                            <span>
                              {language === 'mr'
                                ? `एस्क्रो रक्कम सुरक्षित जमा झाली! शेतकऱ्याच्या (${currentDeal.farmerName}) स्वाक्षरीची प्रतीक्षा.`
                                : `✓ Escrow locked! Waiting for Farmer (${currentDeal.farmerName}) to sign harvest commitment.`}
                            </span>
                          </div>
                        )
                      ) : (
                        <button
                          type="button"
                          onClick={() => setShowMutualConfirmModal(true)}
                          className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-md hover:shadow-lg cursor-pointer flex items-center gap-2"
                        >
                          <Lock className="w-4 h-4 text-emerald-200" />
                          <span>Open Dual Deal Locking & Escrow Console (उभयपक्षीय करार व एस्क्रो) →</span>
                        </button>
                      )}
                    </>
                  )}

                  {/* Step 4: Logistics Selection (Farmer) OR Transporter Acceptance */}
                  {currentDeal.currentState === 'DEAL_CONFIRMED' && (
                    <>
                      {currentDeal.logisticsBooking?.status === 'PENDING_ACCEPTANCE' ? (
                        role === 'LOGISTICS' || role === 'ADMIN' ? (
                          <button
                            type="button"
                            onClick={() => setShowTransporterAcceptModal(true)}
                            className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-md hover:shadow-lg cursor-pointer flex items-center gap-2 animate-pulse"
                          >
                            <Truck className="w-4 h-4 text-amber-100" />
                            <span>
                              {language === 'mr'
                                ? `वाहतूकदार कृती: काम स्वीकारा व गाडी/चालक नियुक्त करा (${currentDeal.logisticsBooking.providerName}) →`
                                : `Transporter Action: Review & Accept Trip (${currentDeal.logisticsBooking.providerName}) →`}
                            </span>
                          </button>
                        ) : (
                          <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-center gap-2">
                            <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                            <span>
                              {language === 'mr'
                                ? `वाहतूक मागणी पाठवली (${currentDeal.logisticsBooking.providerName})! वाहतूकदाराकडून वाहन व चालक नियुक्त होण्याची प्रतीक्षा.`
                                : `Logistics booking dispatched to ${currentDeal.logisticsBooking.providerName}. Waiting for transporter to accept and assign driver.`}
                            </span>
                          </div>
                        )
                      ) : role === 'FARMER' || role === 'ADMIN' ? (
                        <button
                          type="button"
                          onClick={() => setShowLogisticsSelectModal(true)}
                          className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-md hover:shadow-lg cursor-pointer flex items-center gap-2"
                        >
                          <Truck className="w-4 h-4 text-emerald-200" />
                          <span>
                            {language === 'mr'
                              ? 'शेतकरी कृती: शेतमाल वाहतूकदार किंवा स्वतःची गाडी निवडा (वाहतूकदार निवडा) →'
                              : 'Farmer Action: Select Best Logistics Option for Farmgate Pickup →'}
                          </span>
                        </button>
                      ) : (
                        <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-center gap-2">
                          <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>
                            {language === 'mr'
                              ? `शेतकऱ्याने (${currentDeal.farmerName}) अजून वाहतूक निवडलेली नाही. शेतकऱ्याने तुमची गाडी मागवल्यावर येथे मागणी दिसेल.`
                              : `Waiting for Farmer (${currentDeal.farmerName}) to select transport fleet. Booking request will appear here once submitted.`}
                          </span>
                        </div>
                      )}
                    </>
                  )}

                  {/* Step 5: Farmgate Loading & Dispatch */}
                  {currentDeal.currentState === 'LOGISTICS_COORDINATED' && (
                    <>
                      {role === 'FARMER' || role === 'LOGISTICS' || role === 'ADMIN' ? (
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
                          <span>
                            {language === 'mr'
                              ? `शेतकरी व चालक: माल भरून ई-वे बिल सह गाडी रवाना करा (${currentDeal.logistics?.vehicleNumber || 'MH-15-EG-4421'}) →`
                              : `Confirm Loading & Dispatch Truck with e-Way Bill (${currentDeal.logistics?.vehicleNumber || 'MH-15-EG-4421'}) →`}
                          </span>
                        </button>
                      ) : (
                        <div className="px-3.5 py-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-semibold flex items-center gap-2">
                          <Truck className="w-4 h-4 text-blue-600 shrink-0" />
                          <span>
                            {language === 'mr'
                              ? `गाडी नियुक्त झाली (${currentDeal.logistics?.vehicleNumber || ''}). शेतावर माल भरून निघण्याची प्रतीक्षा.`
                              : `Vehicle ${currentDeal.logistics?.vehicleNumber || ''} assigned. Awaiting farmgate loading and dispatch.`}
                          </span>
                        </div>
                      )}
                    </>
                  )}

                  {/* Step 6: Buyer Weighbridge & Delivery */}
                  {currentDeal.currentState === 'DISPATCHED' && (
                    <>
                      {role === 'BUYER' || role === 'ADMIN' ? (
                        <button
                          type="button"
                          onClick={() => setShowBuyerWeighbridgeModal(true)}
                          className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-all shadow-md hover:shadow-lg cursor-pointer flex items-center gap-2"
                        >
                          <Scale className="w-4 h-4 text-blue-200" />
                          <span>
                            {language === 'mr'
                              ? 'खरेदीदार: धरमकाटा इलेक्ट्रॉनिक वजन पावती नोंदवा व माल स्वीकारा →'
                              : 'Buyer Action: Verify Destination Electronic Weighbridge Slip (काटा पावती) →'}
                          </span>
                        </button>
                      ) : role === 'LOGISTICS' ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="px-3.5 py-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-semibold flex items-center gap-2">
                            <Navigation className="w-4 h-4 text-blue-600 shrink-0" />
                            <span>
                              {language === 'mr'
                                ? `गाडी रस्त्यावर आहे (${currentDeal.logistics?.vehicleNumber || ''}). खरेदीदार वजन पावती नोंदवेल.`
                                : `Vehicle ${currentDeal.logistics?.vehicleNumber || ''} in active transit to ${currentDeal.buyerOrg}.`}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleAdvanceState(
                                'DELIVERED',
                                'Transporter confirmed truck arrival at buyer receiving terminal.'
                              )
                            }
                            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                          >
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span>{language === 'mr' ? 'गाडी पोहोचल्याची नोंद करा' : 'Mark Arrived at Terminal'}</span>
                          </button>
                        </div>
                      ) : (
                        <div className="px-3.5 py-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-semibold flex items-center gap-2">
                          <Truck className="w-4 h-4 text-blue-600 shrink-0" />
                          <span>
                            {language === 'mr'
                              ? `गाडी रस्त्यावर आहे (${currentDeal.logistics?.vehicleNumber || ''}) • गोदामावर काटेकोर वजन झाल्यावर थेट खात्यात पैसे जमा होतील.`
                              : `In transit under e-Way bill (${currentDeal.logistics?.vehicleNumber || ''}). Awaiting destination weighbridge slip at ${currentDeal.buyerOrg}.`}
                          </span>
                        </div>
                      )}
                    </>
                  )}

                  {/* Step 7: Mutual Dual-Party Settlement Approval */}
                  {currentDeal.currentState === 'DELIVERED' && (
                    <div className="w-full space-y-3 pt-2">
                      <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/90 border border-amber-200/90 space-y-4">
                        {/* Header Row */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-amber-200">
                          <div className="flex items-start gap-2.5">
                            <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-sm text-amber-950 font-serif block">
                                  {language === 'mr'
                                    ? 'उभयपक्षीय अंतिम व्यवहार पुष्टी (दोन्ही पक्षांची मंजुरी अनिवार्य)'
                                    : 'Step 7: Dual-Party Final Approval & Escrow Settlement'}
                                </span>
                              </div>
                              <span className="text-[11px] text-amber-800">
                                {language === 'mr'
                                  ? 'सौदा पूर्ण करण्यासाठी खरेदीदार आणि शेतकरी (विक्रेता) दोघांनी स्वतंत्रपणे "मंजूर" (Approve) बटनावर क्लिक करणे अनिवार्य आहे.'
                                  : 'Both Buyer and Seller must click their respective "Approve" button before this transaction is marked as complete.'}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-bold text-amber-900 bg-amber-100/90 px-3 py-1 rounded-full border border-amber-300 shrink-0">
                              Escrow Locked: ₹{currentDeal.totalDealAmount.toLocaleString()}
                            </span>
                          </div>
                        </div>

                        {/* Explicit Mutual Completion Rule Banner */}
                        <div className={`p-3 rounded-xl border flex items-center gap-2.5 text-xs font-medium ${
                          !isBuyerApproved && !isSellerApproved
                            ? 'bg-amber-100/70 border-amber-300 text-amber-900'
                            : isBuyerApproved && !isSellerApproved
                            ? 'bg-blue-50 border-blue-200 text-blue-900'
                            : !isBuyerApproved && isSellerApproved
                            ? 'bg-purple-50 border-purple-200 text-purple-900'
                            : 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        }`}>
                          {!isBuyerApproved && !isSellerApproved ? (
                            <>
                              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                              <span>
                                <strong>Pending Dual Approvals (0 of 2):</strong> Both the Buyer and Seller (Farmer) must click <strong>"Approve"</strong> to release payment and mark this transaction complete.
                              </span>
                            </>
                          ) : isBuyerApproved && !isSellerApproved ? (
                            <>
                              <Clock className="w-4 h-4 text-blue-600 shrink-0" />
                              <span>
                                <strong>1 of 2 Approved (Buyer Approved ✓):</strong> Transaction remains in <em>Pending</em> status until the <strong>Seller (Farmer)</strong> clicks <strong>"Approve"</strong>.
                              </span>
                            </>
                          ) : !isBuyerApproved && isSellerApproved ? (
                            <>
                              <Clock className="w-4 h-4 text-purple-600 shrink-0" />
                              <span>
                                <strong>1 of 2 Approved (Seller Approved ✓):</strong> Transaction remains in <em>Pending</em> status until the <strong>Buyer</strong> clicks <strong>"Approve"</strong>.
                              </span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              <span>
                                <strong>Mutual Dual Approval Granted (2 of 2)!</strong> Both parties approved. Transaction is finalized and marked complete.
                              </span>
                            </>
                          )}
                        </div>

                        {/* Dual Approval Action Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
                          {/* Card 1: Buyer Approval Card */}
                          <div className={`p-4 rounded-xl border transition-all ${
                            isBuyerApproved
                              ? 'bg-emerald-50/90 border-emerald-300 ring-1 ring-emerald-200'
                              : 'bg-white border-amber-200/90 shadow-xs'
                          }`}>
                            <div className="flex items-center justify-between gap-2 mb-3">
                              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                                <Building2 className="w-4 h-4 text-blue-600" />
                                <span>1. Buyer Approval</span>
                              </span>
                              {renderApprovalStatusBadge(isBuyerApproved, 'Buyer', 'sm')}
                            </div>

                            {isBuyerApproved ? (
                              <div className="text-[11px] text-emerald-900 space-y-1.5 bg-emerald-100/60 p-3 rounded-lg border border-emerald-200">
                                <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                  <span>Approval Granted by Buyer (Approved ✓)</span>
                                </div>
                                <p className="font-semibold text-slate-800">
                                  Authorized by: {currentDeal.settlementApproval?.buyerReleased?.actorName || currentDeal.buyerOrg}
                                </p>
                                <p className="font-mono text-[10px] text-emerald-700">
                                  Escrow Disbursal UTR: {currentDeal.settlementApproval?.buyerReleased?.utrRef || 'UTR-2026-MH-98421'}
                                </p>
                                <p className="text-[10px] text-slate-500">
                                  Approved on: {currentDeal.settlementApproval?.buyerReleased?.approvedAt ? new Date(currentDeal.settlementApproval.buyerReleased.approvedAt).toLocaleString() : 'Just now'}
                                </p>
                              </div>
                            ) : (
                              <div className="space-y-3">
                                <p className="text-[11px] text-slate-600 leading-relaxed">
                                  Buyer reviews destination electronic weighbridge slip and authorizes Escrow release of ₹{currentDeal.totalDealAmount.toLocaleString()} to farmer.
                                </p>
                                <button
                                  type="button"
                                  onClick={handleBuyerReleaseSettlement}
                                  className="w-full py-2.5 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 active:scale-[0.99] text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                                >
                                  <Check className="w-4 h-4 text-white" />
                                  <span>
                                    {role === 'BUYER' || role === 'ADMIN'
                                      ? `Approve (Buyer): Release ₹${currentDeal.totalDealAmount.toLocaleString()} Escrow`
                                      : `Approve (Buyer) [Simulate Buyer Approval]`}
                                  </span>
                                </button>
                                <span className="text-[10px] text-slate-400 block text-center font-medium">
                                  Status: Pending Buyer Click
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Card 2: Seller Approval (Farmer) Card */}
                          <div className={`p-4 rounded-xl border transition-all ${
                            isSellerApproved
                              ? 'bg-emerald-50/90 border-emerald-300 ring-1 ring-emerald-200'
                              : 'bg-white border-amber-200/90 shadow-xs'
                          }`}>
                            <div className="flex items-center justify-between gap-2 mb-3">
                              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                                <User className="w-4 h-4 text-emerald-600" />
                                <span>2. Seller Approval (Farmer)</span>
                              </span>
                              {renderApprovalStatusBadge(isSellerApproved, 'Seller', 'sm')}
                            </div>

                            {isSellerApproved ? (
                              <div className="text-[11px] text-emerald-900 space-y-1.5 bg-emerald-100/60 p-3 rounded-lg border border-emerald-200">
                                <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                  <span>Approval Granted by Seller (Approved ✓)</span>
                                </div>
                                <p className="font-semibold text-slate-800">
                                  Confirmed by: {currentDeal.settlementApproval?.farmerReceived?.actorName || currentDeal.farmerName}
                                </p>
                                <p className="font-mono text-[10px] text-emerald-700">
                                  Credited Bank A/C: {currentDeal.settlementApproval?.farmerReceived?.bankAccountRef || 'Bank of Maharashtra (**0012)'}
                                </p>
                                <p className="text-[10px] text-slate-500">
                                  Approved on: {currentDeal.settlementApproval?.farmerReceived?.approvedAt ? new Date(currentDeal.settlementApproval.farmerReceived.approvedAt).toLocaleString() : 'Just now'}
                                </p>
                              </div>
                            ) : (
                              <div className="space-y-3">
                                <p className="text-[11px] text-slate-600 leading-relaxed">
                                  Seller (Farmer) verifies direct bank account receipt of ₹{currentDeal.totalDealAmount.toLocaleString()} with zero intermediary deductions.
                                </p>
                                <button
                                  type="button"
                                  onClick={handleFarmerConfirmReceipt}
                                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                                >
                                  <Check className="w-4 h-4 text-white" />
                                  <span>
                                    {role === 'FARMER' || role === 'ADMIN'
                                      ? `Approve (Seller): Confirm ₹${currentDeal.totalDealAmount.toLocaleString()} Bank Receipt`
                                      : `Approve (Seller) [Simulate Seller Approval]`}
                                  </span>
                                </button>
                                <span className="text-[10px] text-slate-400 block text-center font-medium">
                                  Status: Pending Seller Click
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Mutual Approval Checklist Summary */}
                        <div className="bg-white/80 border border-amber-200/80 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-slate-700 font-serif">Dual Approval Checklist:</span>
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              isBuyerApproved
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                : 'bg-amber-100 text-amber-800 border-amber-300'
                            }`}>
                              Buyer: {isBuyerApproved ? 'Approved ✓' : 'Pending ⏳'}
                            </span>
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              isSellerApproved
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                : 'bg-amber-100 text-amber-800 border-amber-300'
                            }`}>
                              Seller: {isSellerApproved ? 'Approved ✓' : 'Pending ⏳'}
                            </span>
                          </div>

                          <div className="text-[11px] font-bold text-slate-600 flex items-center gap-1.5">
                            <Lock className="w-3.5 h-3.5 text-slate-400" />
                            <span>
                              {isBothApproved
                                ? 'Status: 100% Approved & Complete'
                                : 'Status: Marked complete only when BOTH parties approve'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 8: Completed with Mutual Approvals Proof */}
                  {currentDeal.currentState === 'COMPLETED' && (
                    <div className="w-full space-y-3">
                      <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3.5">
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                            <ShieldCheck className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-200/80 text-emerald-900">
                                DEAL COMPLETED & SETTLED
                              </span>
                              <span className="text-xs font-bold text-emerald-900">
                                Transaction 100% Settled
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 mt-1">
                              Both Buyer and Seller have approved! Contract executed, produce delivered, and full payment credited to farmer bank account with zero mediator cuts.
                            </p>
                          </div>
                        </div>

                        {/* Dual Approvals Confirmation Badges */}
                        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-emerald-200/60">
                          {renderApprovalStatusBadge(true, 'Buyer', 'sm')}
                          {renderApprovalStatusBadge(true, 'Seller', 'sm')}
                          <span className="text-[11px] font-bold text-emerald-900 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-300 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Both Parties Approved — Transaction Marked Complete</span>
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                          <div className="p-3 rounded-xl bg-white border border-emerald-200 text-xs flex items-center gap-2.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <div>
                              <span className="text-[10px] text-slate-500 uppercase font-bold block">Buyer Approval: Approved</span>
                              <span className="font-semibold text-slate-800">
                                {currentDeal.settlementApproval?.buyerReleased?.actorName || currentDeal.buyerOrg}
                              </span>
                              <span className="text-[10px] text-emerald-700 block font-mono">
                                Ref: {currentDeal.settlementApproval?.buyerReleased?.utrRef || 'UTR-2026-MH-98421'} • ₹{currentDeal.totalDealAmount.toLocaleString()}
                              </span>
                            </div>
                          </div>

                          <div className="p-3 rounded-xl bg-white border border-emerald-200 text-xs flex items-center gap-2.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <div>
                              <span className="text-[10px] text-slate-500 uppercase font-bold block">Seller Approval: Approved</span>
                              <span className="font-semibold text-slate-800">
                                {currentDeal.settlementApproval?.farmerReceived?.actorName || currentDeal.farmerName}
                              </span>
                              <span className="text-[10px] text-emerald-700 block font-mono">
                                {currentDeal.settlementApproval?.farmerReceived?.bankAccountRef || 'Bank of Maharashtra (A/C **0012)'} • ₹{currentDeal.totalDealAmount.toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="px-3.5 py-2.5 rounded-xl bg-emerald-100 text-emerald-900 text-xs font-bold flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                          <span>Transaction Complete • ₹{currentDeal.totalDealAmount.toLocaleString()} Disbursed with Mutual Dual Approval ✓</span>
                        </div>
                      </div>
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
                <div className="pt-2 border-t border-slate-100 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Buyer Approval Status:</span>
                    <span className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                      isBuyerApproved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {isBuyerApproved ? 'Approved ✓' : 'Pending ⏳'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Seller Approval Status:</span>
                    <span className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                      isSellerApproved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {isSellerApproved ? 'Approved ✓' : 'Pending ⏳'}
                    </span>
                  </div>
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
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&origin=${currentDeal.logistics.pickupLocation.lat},${currentDeal.logistics.pickupLocation.lng}&destination=${currentDeal.logistics.deliveryLocation.lat},${currentDeal.logistics.deliveryLocation.lng}&travelmode=driving`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full mt-2 pt-2 border-t border-slate-100 flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline cursor-pointer"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Redirect to Google Maps Route ↗</span>
                  </a>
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
