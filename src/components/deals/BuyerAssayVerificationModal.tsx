import React, { useState } from 'react';
import {
  ShieldCheck,
  User,
  MapPin,
  CheckCircle2,
  Calendar,
  Sparkles,
  X,
  FileCheck2,
  Scale,
  Award,
  AlertTriangle
} from 'lucide-react';
import { TransactionDeal } from '../../types.js';

interface BuyerAssayVerificationModalProps {
  deal: TransactionDeal;
  onClose: () => void;
  onApproveAssay: (verificationData: any) => Promise<void>;
  language?: string;
}

export const BuyerAssayVerificationModal: React.FC<BuyerAssayVerificationModalProps> = ({
  deal,
  onClose,
  onApproveAssay,
  language = 'en',
}) => {
  const [inspectorName, setInspectorName] = useState('Sachin Kulkarni');
  const [inspectorDesignation, setInspectorDesignation] = useState('District Quality Assayer, Mahyco AgriFoods / MSAMB');
  const [moisturePct, setMoisturePct] = useState<number>(10.8);
  const [foreignMatterPct, setForeignMatterPct] = useState<number>(0.5);
  const [sizeUniformityPct, setSizeUniformityPct] = useState<number>(94.5);
  const [bulbSizeMm, setBulbSizeMm] = useState<number>(55);
  const [defectsPct, setDefectsPct] = useState<number>(0.2);
  const [assignedGrade, setAssignedGrade] = useState<'Grade A' | 'Grade B' | 'Grade C'>('Grade A');
  const [notes, setNotes] = useState('Farmgate lot inspected in ventilated chawl. Sound bulbs, thin neck, zero rot, FAQ Grade A confirmed.');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const certNumber = `MH-ASSAY-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onApproveAssay({
        inspectorName,
        inspectorDesignation,
        inspectionDate: new Date().toISOString().split('T')[0],
        moisturePct,
        foreignMatterPct,
        passedGrade: assignedGrade,
        passed: true,
        certificateNumber: certNumber,
        bulbSizeMm,
        sizeUniformityPct,
        notes,
      });
      onClose();
    } catch (err) {
      console.error('Assay approval error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xl max-w-2xl w-full overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-200">
        {/* Header - Buyer Inspection Persona */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-blue-900 via-slate-900 to-emerald-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-600/80 text-white flex items-center justify-center font-bold shadow-inner">
              <FileCheck2 className="w-6 h-6 text-blue-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-blue-500/30 text-blue-200 text-[10px] font-bold uppercase tracking-wider border border-blue-400/30">
                  Buyer Quality Verification
                </span>
                <span className="text-slate-300 text-xs">• Deal #{deal.dealNumber}</span>
              </div>
              <h3 className="text-lg font-bold font-serif text-white mt-0.5">
                {language === 'mr'
                  ? 'शेतमाल प्रतवारी व भौतिक तपासणी अहवाल'
                  : 'Farmgate Physical Quality Assay Inspection'}
              </h3>
              <p className="text-xs text-blue-200/90">
                Conducted by Buyer Quality Control Team ({deal.buyerOrg})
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
          {/* Section 1: Comprehensive Seller Intelligence & History Dossier */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-blue-600" />
                Seller Profile & Historical Track Record (शेतकरी पूर्वइतिहास)
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                Verified 7/12 Landholder
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-2.5 rounded-xl bg-white border border-slate-200/80">
                <span className="text-[10px] text-slate-400 block uppercase font-medium">Farmer Name</span>
                <span className="font-bold text-slate-900 text-sm">{deal.farmerName}</span>
                <span className="text-[11px] text-slate-500 block mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                  Khedgaon, Dindori, Nashik (Gat 142/A, 3.5 Acres)
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-white border border-slate-200/80">
                <span className="text-[10px] text-slate-400 block uppercase font-medium">KisanSetu Trust Rating</span>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-base font-bold text-emerald-700">4.9 / 5.0</span>
                  <div className="flex text-amber-500 text-xs">★★★★★</div>
                </div>
                <span className="text-[11px] text-slate-500 block">
                  14 Completed Trades • 0 Disputes • 100% On-time Loading
                </span>
              </div>
            </div>

            {/* Lot Summary */}
            <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-200/60 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-blue-800 font-bold uppercase block">Commodity Lot to Inspect</span>
                <span className="text-xs font-bold text-blue-950">
                  {deal.agreedQuantityQuintals} Qtl {deal.crop} ({deal.variety})
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-blue-800 block">Agreed Contract Price</span>
                <span className="text-xs font-bold text-emerald-700">₹{deal.agreedPricePerQtl}/Qtl (Total ₹{deal.totalDealAmount.toLocaleString()})</span>
              </div>
            </div>
          </div>

          {/* Section 2: Physical Lab & Assay Parameters */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-emerald-600" />
                Physical Lot Parameters & Assay Testing
              </span>
              <span className="text-[11px] text-emerald-600 font-semibold">Agmark FAQ Grade Standard</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {/* Moisture */}
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Moisture % (Max 12%)
                </label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    step="0.1"
                    value={moisturePct}
                    onChange={(e) => setMoisturePct(Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-bold text-slate-900"
                  />
                  <span className="text-slate-500 font-medium">%</span>
                </div>
                <span className="text-[10px] text-emerald-600 font-bold mt-1 block">✓ Within Limit</span>
              </div>

              {/* Foreign Matter */}
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Foreign Matter % (Max 1%)
                </label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    step="0.1"
                    value={foreignMatterPct}
                    onChange={(e) => setForeignMatterPct(Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-bold text-slate-900"
                  />
                  <span className="text-slate-500 font-medium">%</span>
                </div>
                <span className="text-[10px] text-emerald-600 font-bold mt-1 block">✓ Clean Lot</span>
              </div>

              {/* Bulb Size */}
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Avg Bulb Size (45-60mm)
                </label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    value={bulbSizeMm}
                    onChange={(e) => setBulbSizeMm(Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-bold text-slate-900"
                  />
                  <span className="text-slate-500 font-medium">mm</span>
                </div>
                <span className="text-[10px] text-emerald-600 font-bold mt-1 block">✓ Uniform</span>
              </div>

              {/* Assigned Grade */}
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                <label className="text-[10px] font-bold text-emerald-900 uppercase block mb-1">
                  Assigned Grade
                </label>
                <select
                  value={assignedGrade}
                  onChange={(e) => setAssignedGrade(e.target.value as any)}
                  className="w-full bg-white border border-emerald-300 rounded-lg px-2 py-1 text-xs font-bold text-emerald-900"
                >
                  <option value="Grade A">Grade A (Premium FAQ)</option>
                  <option value="Grade B">Grade B (Standard)</option>
                  <option value="Grade C">Grade C (Industrial)</option>
                </select>
                <span className="text-[10px] text-emerald-700 font-medium mt-1 block">Meets contract</span>
              </div>
            </div>
          </div>

          {/* Section 3: Assayer Credentials & Remarks */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                Authorized Inspector Name
              </label>
              <input
                type="text"
                value={inspectorName}
                onChange={(e) => setInspectorName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                Inspection Agency / Designation
              </label>
              <input
                type="text"
                value={inspectorDesignation}
                onChange={(e) => setInspectorDesignation(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
              Field Observations & Sign-off Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 leading-relaxed"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-[11px] text-slate-500">
              Assay Cert: <span className="font-mono font-bold text-slate-700">{certNumber}</span>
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
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-md hover:shadow-lg cursor-pointer transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                <span>
                  {isSubmitting
                    ? 'Certifying Assay...'
                    : language === 'mr'
                    ? 'प्रतवारी मंजूर करा व दाखला जारी करा'
                    : 'Approve Quality Assay as Buyer Inspector →'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
