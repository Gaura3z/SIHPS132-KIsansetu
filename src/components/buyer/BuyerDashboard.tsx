import React, { useEffect, useState } from 'react';
import {
  ShoppingBag,
  Plus,
  Search,
  Building2,
  CheckCircle2,
  Send,
  Truck,
  ShieldCheck,
  DollarSign
} from 'lucide-react';
import { fetchBuyerDemands, createBuyerDemand, fetchProduceLots, createOffer } from '../../services/api.js';
import { BuyerDemand, ProduceCrop, ProduceLot, QualityGrade } from '../../types.js';
import { StatCard } from '../common/StatCard.js';
import { Badge } from '../common/Badge.js';

export const BuyerDashboard: React.FC = () => {
  const [demands, setDemands] = useState<BuyerDemand[]>([]);
  const [supplyLots, setSupplyLots] = useState<ProduceLot[]>([]);
  const [isDemandModalOpen, setIsDemandModalOpen] = useState(false);
  const [offerModalLot, setOfferModalLot] = useState<ProduceLot | null>(null);
  const [offeredPrice, setOfferedPrice] = useState<number>(2350);
  const [transportPaidBy, setTransportPaidBy] = useState<'BUYER' | 'FARMER'>('BUYER');
  const [offerSuccess, setOfferSuccess] = useState<string | null>(null);

  // New Demand Form
  const [crop, setCrop] = useState<ProduceCrop>('Onion');
  const [quantity, setQuantity] = useState(250);
  const [targetPrice, setTargetPrice] = useState(2350);
  const [minGrade, setMinGrade] = useState<QualityGrade>('Grade A');
  const [maxMoisture, setMaxMoisture] = useState(12.0);

  const loadData = async () => {
    try {
      const [d, l] = await Promise.all([fetchBuyerDemands(), fetchProduceLots()]);
      setDemands(d);
      setSupplyLots(l);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateDemand = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createBuyerDemand({
        crop,
        quantityRequiredQuintals: quantity,
        targetPricePerQtl: targetPrice,
        minGrade,
        maxMoisturePct: maxMoisture,
      });
      setIsDemandModalOpen(false);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to create demand');
    }
  };

  const handleSendOffer = async () => {
    if (!offerModalLot) return;
    try {
      await createOffer({
        lotId: offerModalLot.id,
        offeredPricePerQtl: offeredPrice,
        transportPaidBy,
        notes: `Formal corporate procurement offer from Mahyco Processing Unit. 100% Escrow guaranteed.`,
      });
      setOfferSuccess(`Formal offer of ₹${offeredPrice}/Qtl dispatched to ${offerModalLot.farmerName}.`);
      setOfferModalLot(null);
      setTimeout(() => setOfferSuccess(null), 4000);
    } catch (e: any) {
      alert(e.message || 'Failed to send offer');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-800 text-white rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-blue-700/60 border border-blue-400/30 text-blue-100 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                GST Verified Corporate #27AAACM1944H1ZS
              </span>
              <span className="text-xs text-blue-200">Mahyco Foods & Processing Ltd.</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif">
              Institutional Buyer Procurement Desk
            </h1>
            <p className="text-xs sm:text-sm text-blue-200 mt-1 max-w-2xl">
              Procure directly from smallholders and FPOs with pre-dispatch digital assay, farmgate logistics, and automated escrow security.
            </p>
          </div>

          <button
            onClick={() => setIsDemandModalOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-white text-blue-900 hover:bg-blue-50 text-xs font-bold transition-all shadow-sm flex items-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Post Structured Demand</span>
          </button>
        </div>
      </div>

      {offerSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{offerSuccess}</span>
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Active Demands Posted"
          value={`${demands.length} Demands`}
          subvalue="Targeting Maharashtra clusters"
          icon={ShoppingBag}
          badgeText="Active Procurement"
          badgeVariant="blue"
        />
        <StatCard
          label="Matching Farmer Lots"
          value={`${supplyLots.length} Lots Available`}
          subvalue="Pre-assayed FAQ quality"
          icon={Search}
          badgeText="Immediate Dispatch"
          badgeVariant="emerald"
        />
        <StatCard
          label="Escrow Account Balance"
          value="₹14,50,000"
          subvalue="ICICI Corporate Agri Escrow"
          icon={ShieldCheck}
          badgeText="Bank Verified"
          badgeVariant="amber"
        />
      </div>

      {/* Matching Farmer Supply Ready to Procure */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-base text-slate-900 font-serif">
              Farmer & FPO Supply Matching Your Quality Standards
            </h3>
            <p className="text-xs text-slate-500">
              Review verified farmgate lots and send formal binding procurement offers.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {supplyLots.map((lot) => (
            <div
              key={lot.id}
              className="p-4 rounded-xl border border-slate-200/80 hover:border-slate-300 transition-all bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-900 font-serif">{lot.crop}</span>
                  <Badge variant="emerald" size="sm">
                    {lot.grade}
                  </Badge>
                  <span className="text-xs font-semibold text-slate-700 font-mono">
                    {lot.quantityQuintals} Quintals
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  Farmer: <span className="font-bold text-slate-800">{lot.farmerName}</span> • Location:{' '}
                  {lot.village}, {lot.district}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Assay Moisture: {lot.moisturePercentage}% • Packaging: {lot.packagingType}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block">Farmer Ask</span>
                  <span className="font-bold text-slate-800 text-sm">
                    ₹{lot.expectedPricePerQtl}/Qtl
                  </span>
                </div>

                <button
                  onClick={() => {
                    setOfferModalLot(lot);
                    setOfferedPrice(lot.expectedPricePerQtl);
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Offer</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Offer Modal */}
      {offerModalLot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-base font-serif">
              Issue Binding Purchase Offer
            </h3>
            <p className="text-xs text-slate-500">
              For: {offerModalLot.quantityQuintals} Qtl {offerModalLot.crop} from {offerModalLot.farmerName}
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-500 font-bold mb-1">Offered Price (₹/Quintal)</label>
                <input
                  type="number"
                  value={offeredPrice}
                  onChange={(e) => setOfferedPrice(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1">Transport Freight Responsibility</label>
                <select
                  value={transportPaidBy}
                  onChange={(e) => setTransportPaidBy(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                >
                  <option value="BUYER">Buyer Pays Freight (Farmgate Pickup via Kisan Express)</option>
                  <option value="FARMER">Farmer Delivers to Buyer Processing Terminal</option>
                </select>
              </div>

              <div className="p-3 bg-blue-50 rounded-xl border border-blue-200 text-blue-900">
                <span className="font-bold block">Total Deal Amount:</span>
                <span className="text-lg font-bold font-serif">
                  ₹{(offeredPrice * offerModalLot.quantityQuintals).toLocaleString()}
                </span>
                <span className="text-[11px] block mt-0.5 text-blue-700">
                  Secured in ICICI Escrow upon farmer acceptance.
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setOfferModalLot(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleSendOffer}
                className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold"
              >
                Dispatch Offer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Post Demand Modal */}
      {isDemandModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-base font-serif">
              Post Structured Procurement Demand
            </h3>

            <form onSubmit={handleCreateDemand} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-500 font-bold mb-1">Crop Commodity</label>
                <select
                  value={crop}
                  onChange={(e) => setCrop(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold"
                >
                  <option value="Onion">Onion</option>
                  <option value="Soybean">Soybean</option>
                  <option value="Tomato">Tomato</option>
                  <option value="Cotton">Cotton</option>
                  <option value="Pomegranate">Pomegranate</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Quantity (Quintals)</label>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Target Price (₹/Qtl)</label>
                  <input
                    type="number"
                    value={targetPrice}
                    onChange={(e) => setTargetPrice(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Minimum Quality Grade</label>
                  <select
                    value={minGrade}
                    onChange={(e) => setMinGrade(e.target.value as QualityGrade)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                  >
                    <option value="Grade A">Grade A</option>
                    <option value="Grade B">Grade B</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Max Moisture %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={maxMoisture}
                    onChange={(e) => setMaxMoisture(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsDemandModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold"
                >
                  Publish Demand
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
