import React, { useEffect, useState } from 'react';
import {
  MessageSquareDiff,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  ShieldCheck,
  Truck,
  DollarSign,
  AlertCircle
} from 'lucide-react';
import { fetchOffers, acceptOffer, rejectOffer } from '../../services/api.js';
import { DealOffer } from '../../types.js';
import { Badge } from '../common/Badge.js';
import { useAuth } from '../../context/AuthContext.js';

export const OffersView: React.FC = () => {
  const { setActiveTab } = useAuth();
  const [offers, setOffers] = useState<DealOffer[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const loadOffers = async () => {
    try {
      const data = await fetchOffers('user-farmer-1');
      setOffers(data);
    } catch (err) {
      console.error('Error fetching offers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOffers();
  }, []);

  const handleAccept = async (offerId: string) => {
    try {
      const res = await acceptOffer(offerId);
      setActionSuccess(`Offer formally accepted! Deal ${res.deal.dealNumber} created in OFFER_ACCEPTED state.`);
      loadOffers();
      setTimeout(() => {
        setActionSuccess(null);
        setActiveTab('deals');
      }, 2500);
    } catch (err: any) {
      alert(err.message || 'Failed to accept offer');
    }
  };

  const handleReject = async (offerId: string) => {
    try {
      await rejectOffer(offerId);
      setActionSuccess('Offer rejected.');
      loadOffers();
      setTimeout(() => setActionSuccess(null), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to reject offer');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold font-serif text-slate-900 tracking-tight">
              Negotiations & Binding Purchase Offers
            </h1>
            <Badge variant="amber" size="sm">
              Digital Contracting
            </Badge>
          </div>
          <p className="text-xs text-slate-500">
            Review formal institutional procurement offers with guaranteed payment terms and transport responsibility.
          </p>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2 shadow-xs animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Offers List */}
      <div className="space-y-4">
        {offers.map((offer) => {
          const isPending = offer.status === 'PENDING';
          const isAccepted = offer.status === 'ACCEPTED';

          return (
            <div
              key={offer.id}
              className={`bg-white rounded-2xl border p-6 shadow-xs transition-all ${
                isAccepted
                  ? 'border-emerald-300 bg-emerald-50/20'
                  : 'border-slate-200/90 hover:border-slate-300'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold text-base text-slate-900 font-serif">
                      {offer.crop} ({offer.variety})
                    </span>
                    <Badge variant={isPending ? 'amber' : isAccepted ? 'emerald' : 'slate'} size="sm">
                      {offer.status}
                    </Badge>
                    <span className="text-xs text-slate-500 font-mono">
                      {offer.quantityQuintals} Quintals
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Offered by: <span className="font-bold text-slate-900">{offer.buyerOrg}</span> ({offer.buyerName})
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                    Gross Offer Value
                  </span>
                  <div className="text-2xl font-bold font-serif text-slate-900">
                    ₹{offer.totalGrossAmount.toLocaleString()}
                  </div>
                  <span className="text-xs text-emerald-700 font-bold">
                    ₹{offer.offeredPricePerQtl}/Quintal
                  </span>
                </div>
              </div>

              {/* Offer Terms Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-4 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold mb-0.5">
                    Transport Freight
                  </span>
                  <span className="font-bold text-slate-800">
                    {offer.transportPaidBy === 'BUYER' ? 'Paid by Buyer (Free Farmgate Pickup)' : 'Farmer Pays Freight'}
                  </span>
                  <span className="text-[11px] text-slate-500 block mt-0.5">
                    Estimated Freight: ₹{offer.estimatedFreight.toLocaleString()} ({offer.distanceKm} km)
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold mb-0.5">
                    Net Realisation to Farmer
                  </span>
                  <span className="font-bold text-emerald-700 text-sm">
                    ₹{offer.netRealisationToFarmerPerQtl}/Qtl
                  </span>
                  <span className="text-[11px] text-slate-500 block mt-0.5">
                    Zero mandi cess deduction under Direct Purchase
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold mb-0.5">
                    Payment & Escrow Security
                  </span>
                  <span className="font-bold text-slate-800">{offer.paymentTerms}</span>
                  <span className="text-[11px] text-slate-500 block mt-0.5">
                    Deposit funded before vehicle dispatch
                  </span>
                </div>
              </div>

              {offer.notes && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600 mb-4">
                  <span className="font-semibold text-slate-800">Buyer Notes: </span>
                  {offer.notes}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Offer valid until: {new Date(offer.expiresAt).toLocaleDateString()}</span>
                </div>

                {isPending && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleReject(offer.id)}
                      className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Decline</span>
                    </button>

                    <button
                      onClick={() => handleAccept(offer.id)}
                      className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Accept & Initiate Deal Escrow</span>
                    </button>
                  </div>
                )}

                {isAccepted && (
                  <button
                    onClick={() => setActiveTab('deals')}
                    className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-xs font-bold transition-colors flex items-center gap-1.5"
                  >
                    <span>Track Deal Progress in Lifecycle Tracker →</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
