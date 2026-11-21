import React, { useState } from 'react';
import {
  Scale,
  Building2,
  Truck,
  CheckCircle2,
  FileCheck2,
  X,
  AlertCircle,
  Clock,
  ShieldCheck
} from 'lucide-react';
import { TransactionDeal } from '../../types.js';

interface BuyerWeighbridgeModalProps {
  deal: TransactionDeal;
  onClose: () => void;
  onConfirmDelivery: (weighbridgeReceipt: any) => Promise<void>;
  language?: string;
}

export const BuyerWeighbridgeModal: React.FC<BuyerWeighbridgeModalProps> = ({
  deal,
  onClose,
  onConfirmDelivery,
  language = 'en',
}) => {
  const agreedQtl = deal.agreedQuantityQuintals || 50;
  const expectedNetKg = agreedQtl * 100; // e.g. 50 Qtl = 5,000 kg
  const [slipNumber, setSlipNumber] = useState<string>('');
  const [weighbridgeName, setWeighbridgeName] = useState<string>('');
  const [grossWeightKg, setGrossWeightKg] = useState<number>(0);
  const [tareWeightKg, setTareWeightKg] = useState<number>(0);
  const [verifiedBy, setVerifiedBy] = useState<string>('');
  const [qualityGrade, setQualityGrade] = useState<string>('Grade A (Standard)');
  const [conditionNotes, setConditionNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const netWeightKg = grossWeightKg - tareWeightKg;
  const netQtl = (netWeightKg / 100).toFixed(2);
  const discrepancyKg = netWeightKg - expectedNetKg;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slipNumber.trim() || !weighbridgeName.trim() || !verifiedBy.trim() || netWeightKg <= 0) return;
    setIsSubmitting(true);
    try {
      const weighbridgeReceipt = {
        slipNumber,
        weighbridgeName,
        grossWeightKg,
        tareWeightKg,
        netWeightKg,
        verifiedAt: new Date().toISOString(),
        verifiedBy,
        approved: true,
        qualityGrade,
        conditionNotes,
      };
      await onConfirmDelivery(weighbridgeReceipt);
      onClose();
    } catch (err) {
      console.error('Failed to confirm weighbridge delivery:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-200">
        {/* Header - Buyer Terminal Persona */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-blue-900 via-slate-900 to-emerald-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-600/80 text-white flex items-center justify-center font-bold shadow-inner">
              <Scale className="w-6 h-6 text-blue-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-blue-500/30 text-blue-200 text-[10px] font-bold uppercase tracking-wider border border-blue-400/30">
                  Buyer Receiving Yard
                </span>
                <span className="text-slate-300 text-xs">• Destination Weighbridge</span>
              </div>
              <h3 className="text-lg font-bold font-serif text-white mt-0.5">
                {language === 'mr'
                  ? 'धरमकाटा वजन पावती व माल स्वीकार (Weighbridge Slip)'
                : 'Record Destination Weighbridge Receipt'}
              </h3>
              <p className="text-xs text-blue-200/90">
                {deal.buyerOrg} · manual receipt entry
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 text-xs text-slate-600">
          {/* Truck Arrival Banner */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Vehicle In Transit</span>
              <span className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-emerald-600" />
                {deal.logistics?.vehicleNumber || 'Vehicle not assigned'}
              </span>
              <span className="text-[11px] text-slate-500 block">
                {deal.logistics?.transporterName || 'No transporter assigned'}{deal.logistics?.driverPhone ? ` • Driver: ${deal.logistics.driverPhone}` : ''}
              </span>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Contract Quantity</span>
              <span className="font-bold text-slate-900 text-sm">{agreedQtl} Quintals</span>
              <span className="text-[10px] text-slate-500 block">Target: {expectedNetKg.toLocaleString()} kg</span>
            </div>
          </div>

          {/* Weighbridge Electronic Readings */}
          <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200/80 space-y-3">
            <p className="rounded-lg bg-amber-50 p-2 text-xs text-amber-900">Prototype entry only. Values are entered by the buyer and are not read from or authenticated by a weighbridge device.</p>
            <span className="text-xs font-bold text-blue-950 uppercase tracking-wider block">
              Dharam Kanta Electronic Scale Measurements (काट्यावरील वजन)
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-white border border-blue-200">
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  1. Gross Weight (भरलेली गाडी)
                </label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="1"
                    required
                    value={grossWeightKg}
                    onChange={(e) => setGrossWeightKg(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 text-sm font-bold text-slate-900"
                  />
                  <span className="text-slate-500 font-bold">kg</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white border border-blue-200">
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  2. Tare Weight (रिकामी गाडी)
                </label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    required
                    value={tareWeightKg}
                    onChange={(e) => setTareWeightKg(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 text-sm font-bold text-slate-900"
                  />
                  <span className="text-slate-500 font-bold">kg</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300">
                <label className="text-[10px] font-bold text-emerald-900 uppercase block mb-1">
                  3. Net Commodity Weight (निव्वळ वजन)
                </label>
                <div className="flex items-baseline gap-1">
                  <span className="text-lg font-bold text-emerald-800">{netWeightKg.toLocaleString()}</span>
                  <span className="text-xs font-bold text-emerald-700">kg ({netQtl} Qtl)</span>
                </div>
                <span className="text-[10px] text-emerald-700 font-bold mt-1 block">
                  {discrepancyKg === 0 ? 'Enter actual scale readings' : `${discrepancyKg > 0 ? '+' : ''}${discrepancyKg} kg vs contract estimate`}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Weighbridge Facility Name
                </label>
                <input
                  type="text"
                  required
                  value={weighbridgeName}
                  onChange={(e) => setWeighbridgeName(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-semibold"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Weighbridge Slip Serial No.
                </label>
                <input
                  type="text"
                  required
                  value={slipNumber}
                  onChange={(e) => setSlipNumber(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Physical Condition on Arrival */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                Arrival Quality Grade
              </label>
              <select
                value={qualityGrade}
                onChange={(e) => setQualityGrade(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900"
              >
                <option value="Grade A (Premium Standard)">Grade A (Premium Standard)</option>
                <option value="Grade B (Good Fair Average)">Grade B (Good Fair Average)</option>
                <option value="Grade C (Commercial Grade)">Grade C (Commercial Grade)</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
              Receiver name
              </label>
              <input
                type="text"
                required
                value={verifiedBy}
                onChange={(e) => setVerifiedBy(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
              Arrival Gate Observations & Unloading Clearance
            </label>
            <textarea
              rows={2}
              value={conditionNotes}
              onChange={(e) => setConditionNotes(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 leading-relaxed"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-[11px] text-slate-500">
              Prototype receipt record · no bank funds are held here
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs cursor-pointer transition-colors"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4 text-blue-200" />
                <span>
                  {isSubmitting
                    ? 'Confirming Delivery...'
                    : 'Record receipt & accept delivery →'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
