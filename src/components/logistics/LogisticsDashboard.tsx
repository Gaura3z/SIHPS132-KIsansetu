import React, { useEffect, useState } from 'react';
import {
  Truck,
  MapPin,
  Clock,
  CheckCircle2,
  Navigation,
  FileText,
  ShieldCheck,
  AlertCircle,
  Phone,
  UserCheck,
  ArrowRight,
  Package,
  Calendar,
  DollarSign,
  ChevronRight,
  Check,
} from 'lucide-react';
import { fetchDeals, transitionDeal } from '../../services/api.js';
import { TransactionDeal } from '../../types.js';
import { StatCard } from '../common/StatCard.js';
import { Badge } from '../common/Badge.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { TransporterJobAcceptanceModal } from '../deals/TransporterJobAcceptanceModal.js';

export const LogisticsDashboard: React.FC = () => {
  const { language } = useLanguage();
  const [deals, setDeals] = useState<TransactionDeal[]>([]);
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'PENDING' | 'TRANSIT' | 'COMPLETED'>('ALL');
  const [selectedDealForAcceptance, setSelectedDealForAcceptance] = useState<TransactionDeal | null>(null);
  const [isUpdating, setIsUpdating] = useState<string | null>(null);

  const loadDeals = () => {
    fetchDeals().then(setDeals).catch(console.error);
  };

  useEffect(() => {
    loadDeals();
  }, []);

  // Filter deals
  const pendingRequests = deals.filter(
    (d) =>
      d.currentState === 'LOGISTICS_COORDINATED' ||
      (d.currentState === 'DEAL_CONFIRMED' && !d.logistics)
  );

  const activeTransitDeals = deals.filter(
    (d) => d.currentState === 'DISPATCHED' || d.currentState === 'PAYMENT_ESCROW_INITIATED'
  );

  const completedDeals = deals.filter(
    (d) => d.currentState === 'DELIVERED' || d.currentState === 'COMPLETED'
  );

  const displayedDeals =
    filterStatus === 'PENDING'
      ? pendingRequests
      : filterStatus === 'TRANSIT'
      ? activeTransitDeals
      : filterStatus === 'COMPLETED'
      ? completedDeals
      : deals.filter(
          (d) =>
            d.currentState === 'LOGISTICS_COORDINATED' ||
            d.currentState === 'DEAL_CONFIRMED' ||
            d.currentState === 'DISPATCHED' ||
            d.currentState === 'PAYMENT_ESCROW_INITIATED' ||
            d.currentState === 'DELIVERED' ||
            d.currentState === 'COMPLETED'
        );

  const handleAcceptJob = async (dealId: string, logisticsData: any) => {
    try {
      await transitionDeal(
        dealId,
        'DISPATCHED',
        `Transporter assigned vehicle ${logisticsData.vehicleNumber} (${logisticsData.vehicleType}). Driver: ${logisticsData.driverPhone}`,
        undefined,
        logisticsData
      );
      loadDeals();
      setSelectedDealForAcceptance(null);
    } catch (err) {
      console.error('Failed to accept transport job:', err);
    }
  };

  const handleMarkDelivered = async (dealId: string) => {
    setIsUpdating(dealId);
    try {
      await transitionDeal(
        dealId,
        'DELIVERED',
        'Consignment successfully arrived at destination weighbridge hub. Handover complete.'
      );
      loadDeals();
    } catch (err) {
      console.error('Failed to mark delivered:', err);
    } finally {
      setIsUpdating(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-900 to-amber-800 text-white rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-amber-700/60 border border-amber-400/30 text-amber-100 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                {language === 'mr' ? 'अखिल भारतीय मोटार ट्रान्सपोर्ट अधिकृत' : 'All-India Motor Transport Congress Registered'}
              </span>
              <span className="text-xs text-amber-200">
                {language === 'mr' ? 'किसान एक्स्प्रेस शेतमाल वाहतूक फ्लीट' : 'Kisan Express Agri Transit Fleet'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif">
              {language === 'mr' ? 'शेतमाल वाहतूक व ट्रान्सपोर्ट समन्वय केंद्र' : 'Agri Fleet Logistics & Dispatch Operations'}
            </h1>
            <p className="text-xs sm:text-sm text-amber-200 mt-1 max-w-2xl">
              {language === 'mr'
                ? 'शेतकऱ्यांनी मागवलेली वाहने स्वीकारा, चालक नियुक्त करा, थेट जीपीएस ट्रॅकिंग व ई-वे बिल व्यवस्थापन.'
                : 'Direct farmgate pickup requests, verified driver & vehicle assignment, e-way bill generation, and Google Routes transit telemetry.'}
            </p>
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label={language === 'mr' ? 'वाहतूक मागणी (प्रलंबित)' : 'Pending Booking Requests'}
          value={`${pendingRequests.length} Trips`}
          subvalue={language === 'mr' ? 'वाहन नियुक्त करणे बाकी' : 'Needs Driver & Truck Assignment'}
          icon={Truck}
          badgeText={pendingRequests.length > 0 ? 'Action Needed' : 'Clear'}
          badgeVariant={pendingRequests.length > 0 ? 'amber' : 'emerald'}
        />
        <StatCard
          label={language === 'mr' ? 'सध्या रस्त्यावर (In Transit)' : 'Vehicles in Active Transit'}
          value={`${activeTransitDeals.length} Vehicles`}
          subvalue={language === 'mr' ? 'थेट GPS ट्रॅकिंग सुरू' : 'Live GPS Route Telemetry'}
          icon={Navigation}
          badgeText="Active"
          badgeVariant="blue"
        />
        <StatCard
          label={language === 'mr' ? 'पूर्ण फेऱ्या व भाडे' : 'Delivered & Settled'}
          value={`${completedDeals.length} Trips`}
          subvalue={language === 'mr' ? 'थेट बँक खात्यात भाडे जमा' : '100% Tax-Paid E-Way Bills'}
          icon={ShieldCheck}
          badgeText="Verified"
          badgeVariant="emerald"
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto text-xs font-semibold">
        <button
          onClick={() => setFilterStatus('ALL')}
          className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
            filterStatus === 'ALL'
              ? 'bg-amber-800 text-white font-bold'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <span>{language === 'mr' ? 'सर्व फेऱ्या' : 'All Logistics Trips'}</span>
          <span className="px-1.5 py-0.5 rounded-full bg-black/20 text-[10px]">
            {displayedDeals.length}
          </span>
        </button>

        <button
          onClick={() => setFilterStatus('PENDING')}
          className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
            filterStatus === 'PENDING'
              ? 'bg-amber-800 text-white font-bold'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <span>{language === 'mr' ? 'नवीन मागणी (स्वीकारा)' : 'Booking Requests'}</span>
          {pendingRequests.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] animate-pulse">
              {pendingRequests.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setFilterStatus('TRANSIT')}
          className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
            filterStatus === 'TRANSIT'
              ? 'bg-amber-800 text-white font-bold'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <span>{language === 'mr' ? 'रस्त्यावर (चालू)' : 'In Active Transit'}</span>
          <span className="px-1.5 py-0.5 rounded-full bg-black/20 text-[10px]">
            {activeTransitDeals.length}
          </span>
        </button>

        <button
          onClick={() => setFilterStatus('COMPLETED')}
          className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
            filterStatus === 'COMPLETED'
              ? 'bg-amber-800 text-white font-bold'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <span>{language === 'mr' ? 'पूर्ण फेऱ्या' : 'Completed Trips'}</span>
          <span className="px-1.5 py-0.5 rounded-full bg-black/20 text-[10px]">
            {completedDeals.length}
          </span>
        </button>
      </div>

      {/* Consignments List */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-base text-slate-900 font-serif">
              {language === 'mr' ? 'शेतमाल वाहतूक यादी व ई-वे बिल' : 'Live Farmgate Consignments & E-Way Bills'}
            </h3>
            <p className="text-xs text-slate-500">
              {language === 'mr'
                ? 'शेतकऱ्यांनी बुक केलेल्या गाड्यांची माहिती, चालक तपशील व पोहोच पावती'
                : 'Assigned vehicles, pickup schedule, and destination delivery tracking.'}
            </p>
          </div>
        </div>

        {displayedDeals.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-sm">
            <Truck className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p>{language === 'mr' ? 'या वर्गात कोणतीही फेरी उपलब्ध नाही' : 'No trips currently in this category'}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayedDeals.map((deal) => {
              const isPending =
                deal.currentState === 'LOGISTICS_COORDINATED' ||
                (deal.currentState === 'DEAL_CONFIRMED' && !deal.logistics);
              const isInTransit =
                deal.currentState === 'DISPATCHED' ||
                deal.currentState === 'PAYMENT_ESCROW_INITIATED';
              const isDelivered =
                deal.currentState === 'DELIVERED' || deal.currentState === 'COMPLETED';

              return (
                <div
                  key={deal.id}
                  className={`p-4 rounded-xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                    isPending
                      ? 'border-amber-300 bg-amber-50/40 hover:border-amber-400'
                      : isInTransit
                      ? 'border-blue-200 bg-blue-50/20 hover:border-blue-300'
                      : 'border-slate-200/80 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-xs bg-slate-100 text-slate-800 px-2 py-0.5 rounded">
                        {deal.dealNumber}
                      </span>
                      <Badge
                        variant={isPending ? 'amber' : isInTransit ? 'blue' : 'emerald'}
                        size="sm"
                      >
                        {deal.currentState}
                      </Badge>
                      <span className="font-serif font-bold text-slate-900 text-sm">
                        {deal.agreedQuantityQuintals} Qtl {deal.crop} ({deal.variety})
                      </span>
                    </div>

                    <div className="text-xs text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="flex items-center gap-1 text-slate-800 font-semibold">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>Dindori Farmgate → Vashi APMC Terminal (194 km)</span>
                      </span>
                      <span className="text-slate-500">
                        Farmer: <strong className="text-slate-700">{deal.farmerName}</strong>
                      </span>
                      <span className="text-slate-500">
                        Buyer: <strong className="text-slate-700">{deal.buyerOrg}</strong>
                      </span>
                    </div>

                    {deal.logistics ? (
                      <div className="text-[11px] text-slate-600 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono">
                        <span>
                          🚛 Vehicle: <strong>{deal.logistics.vehicleNumber}</strong> ({deal.logistics.vehicleType})
                        </span>
                        <span>
                          📞 Driver: <strong>{deal.logistics.driverPhone}</strong>
                        </span>
                        {deal.logistics.pickupTime && (
                          <span>⏰ Pickup: {deal.logistics.pickupTime}</span>
                        )}
                      </div>
                    ) : (
                      <div className="text-[11px] text-amber-800 bg-amber-100/70 rounded-lg px-2.5 py-1 flex items-center gap-1.5 font-medium">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                        <span>
                          {language === 'mr'
                            ? 'शेतकऱ्याने गाडी मागवली आहे • ड्रायव्हर व वाहन नियुक्त करा'
                            : 'Farmer requested transport • Assign truck & driver to dispatch'}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end justify-between md:justify-center gap-2 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-slate-200">
                    <div className="text-left md:text-right">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        {language === 'mr' ? 'भाडे रक्कम' : 'Freight Value'}
                      </span>
                      <span className="text-base font-bold text-emerald-700 font-mono">
                        ₹{deal.logistics?.freightAmount?.toLocaleString() || '3,888'}
                      </span>
                      <span className="text-[10px] text-slate-500 block">
                        Paid by: {deal.buyerOrg}
                      </span>
                    </div>

                    {/* Operational Action Buttons */}
                    {isPending && (
                      <button
                        onClick={() => setSelectedDealForAcceptance(deal)}
                        className="px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5 active:scale-95"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>{language === 'mr' ? 'गाडी नियुक्त करा' : 'Accept & Assign Truck'}</span>
                      </button>
                    )}

                    {isInTransit && (
                      <button
                        onClick={() => handleMarkDelivered(deal.id)}
                        disabled={isUpdating === deal.id}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>
                          {isUpdating === deal.id
                            ? 'Updating...'
                            : language === 'mr'
                            ? 'पोहोच नोंदवा'
                            : 'Mark Delivered'}
                        </span>
                      </button>
                    )}

                    {isDelivered && (
                      <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-bold text-[11px] rounded-lg flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{language === 'mr' ? 'फेरी पूर्ण' : 'Delivered & Settled'}</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Acceptance Modal */}
      {selectedDealForAcceptance && (
        <TransporterJobAcceptanceModal
          deal={selectedDealForAcceptance}
          onClose={() => setSelectedDealForAcceptance(null)}
          onAcceptJob={(logisticsData) =>
            handleAcceptJob(selectedDealForAcceptance.id, logisticsData)
          }
          language={language}
        />
      )}
    </div>
  );
};
