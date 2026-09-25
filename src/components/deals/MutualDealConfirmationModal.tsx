import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  User,
  Building2,
  CheckCircle2,
  AlertCircle,
  FileSignature,
  FileCheck2,
  X,
  CreditCard,
  ArrowRight
} from 'lucide-react';
import { TransactionDeal } from '../../types.js';

interface MutualDealConfirmationModalProps {
  deal: TransactionDeal;
  onClose: () => void;
  onConfirmDeal: (farmerSignature?: any, buyerSignature?: any) => Promise<void>;
  role?: 'FARMER' | 'BUYER';
  language?: string;
}

export const MutualDealConfirmationModal: React.FC<MutualDealConfirmationModalProps> = ({
  deal,
  onClose,
  onConfirmDeal,
  language = 'en',
  role,
}) => {
  // Pre-seed state based on existing signatures if any
  const [farmerSigned, setFarmerSigned] = useState<boolean>(deal.farmerSignature?.signed || false);
  const [farmerSignerName, setFarmerSignerName] = useState<string>(deal.farmerSignature?.signerName || deal.farmerName);

  const [buyerFunded, setBuyerFunded] = useState<boolean>(deal.buyerSignature?.paymentTermsConfirmed || deal.buyerSignature?.signed || false);
  const [buyerSignerName, setBuyerSignerName] = useState<string>(deal.buyerSignature?.signerName || 'Vikram Singhania (Head of Procurement)');

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const canSubmit = role === 'FARMER' ? !deal.farmerSignature?.signed && farmerSigned : role === 'BUYER' ? !deal.buyerSignature?.signed && buyerFunded : farmerSigned && buyerFunded;

  const handleExecuteLock = async () => {
    if (!canSubmit) return;
    setIsSubmitting(true);
    try {
      const farmerSig = {
        signed: true,
        timestamp: new Date().toISOString(),
        signerName: farmerSignerName,
      };
      const buyerSig = {
        signed: true,
        timestamp: new Date().toISOString(),
        signerName: buyerSignerName,
      paymentTermsConfirmed: true,
        amount: deal.totalDealAmount,
      };
      await onConfirmDeal(role === 'BUYER' ? undefined : farmerSig, role === 'FARMER' ? undefined : buyerSig);
      onClose();
    } catch (err) {
      console.error('Failed to confirm deal:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-emerald-950 via-slate-900 to-blue-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-600/80 text-white flex items-center justify-center font-bold shadow-inner">
              <Lock className="w-6 h-6 text-emerald-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/30 text-emerald-200 text-[10px] font-bold uppercase tracking-wider border border-emerald-400/30">
                  Dual-Party Contract Locking
                </span>
                <span className="text-slate-300 text-xs">• Deal #{deal.dealNumber}</span>
              </div>
              <h3 className="text-lg font-bold font-serif text-white mt-0.5">
                {language === 'mr'
                  ? 'उभयपक्षीय ई-करार व एस्क्रो निधी लॉक'
                  : 'Mutual Deal Confirmation & Escrow Lock'}
              </h3>
              <p className="text-xs text-emerald-200/90">
                Both Farmer and Buyer must digitally sign to lock the contract legally.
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

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-5 text-xs text-slate-600">
          {/* Deal Summary Banner */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Commodity Contract</span>
              <span className="text-sm font-bold text-slate-900">
                {deal.agreedQuantityQuintals} Qtl {deal.crop} ({deal.grade})
              </span>
            </div>
            <div className="text-right">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Agreed bank payment value</span>
              <span className="text-base font-bold text-emerald-700">₹{deal.totalDealAmount.toLocaleString()}</span>
              <span className="text-[10px] text-slate-500 block">@ ₹{deal.agreedPricePerQtl}/Qtl</span>
            </div>
          </div>

          {/* Dual Approval Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* SIDE 1: FARMER SIGNATURE */}
            <div className={`p-4 rounded-2xl border transition-all ${farmerSigned ? 'bg-emerald-50/70 border-emerald-300' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wider">
                  <User className="w-4 h-4 text-emerald-600" />
                  Side 1: Farmer (विक्रेता शेतकरी)
                </span>
                {farmerSigned ? (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900 text-[10px] font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Signed
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                    Pending Signature
                  </span>
                )}
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">Farmer Name & Aadhar</span>
                  <input
                    type="text"
                    value={farmerSignerName}
                    onChange={(e) => setFarmerSignerName(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-900 mt-0.5"
                    disabled={farmerSigned}
                  />
                </div>

                <div className="p-2 rounded-xl bg-white/80 border border-slate-200 text-[11px] text-slate-600">
                  Agrees to reserve and deliver <strong>{deal.agreedQuantityQuintals} Qtl</strong> at <strong>₹{deal.agreedPricePerQtl}/Qtl</strong> meeting the verified Grade A assay.
                </div>

                <button
                  type="button"
                  onClick={() => setFarmerSigned(!farmerSigned)}
                  className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    farmerSigned
                      ? 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                      : 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm'
                  }`}
                >
                  <FileSignature className="w-3.5 h-3.5" />
                  <span>{farmerSigned ? 'Revoke / Edit Signature' : 'Sign as Farmer (स्वाक्षरी करा)'}</span>
                </button>
              </div>
            </div>

            {/* SIDE 2: BUYER ESCROW DEPOSIT */}
            <div className={`p-4 rounded-2xl border transition-all ${buyerFunded ? 'bg-blue-50/70 border-blue-300' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wider">
                  <Building2 className="w-4 h-4 text-blue-600" />
                  Side 2: Buyer payment terms (खरेदीदार)
                </span>
                {buyerFunded ? (
                  <span className="px-2 py-0.5 rounded-full bg-blue-200 text-blue-900 text-[10px] font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Terms Confirmed
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                    Pending Buyer Confirmation
                  </span>
                )}
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">Buyer Representative</span>
                  <input
                    type="text"
                    value={buyerSignerName}
                    onChange={(e) => setBuyerSignerName(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-900 mt-0.5"
                    disabled={buyerFunded}
                  />
                </div>

                <div className="p-2 rounded-xl bg-white/80 border border-slate-200 text-[11px] text-slate-600">
                  Buyer confirms the agreed amount (<strong>₹{deal.totalDealAmount.toLocaleString()}</strong>) will be paid through the normal bank process after the destination receipt.
                </div>

                <button
                  type="button"
                  onClick={() => setBuyerFunded(!buyerFunded)}
                  className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    buyerFunded
                      ? 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                      : 'bg-blue-700 hover:bg-blue-800 text-white shadow-sm'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>{buyerFunded ? 'Edit Buyer Confirmation' : 'Confirm Payment Terms'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Legal Binding Advisory */}
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>Binding Electronic Contract (IT Act 2000 & APMC Rules)</strong>:
              Once both parties execute digital sign-off, the agreed quantity, quality and payment terms are recorded in the transaction audit trail. Bank payment happens directly between the buyer and farmer.
            </div>
          </div>

          {/* Action Execution Footer */}
          <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-[11px] text-slate-500">
              Contract Ref: <span className="font-mono font-bold text-slate-800">{deal.dealNumber}</span>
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
                type="button"
                disabled={!canSubmit || isSubmitting}
                onClick={handleExecuteLock}
                className={`w-full sm:w-auto px-5 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  canSubmit && !isSubmitting
                    ? 'bg-emerald-700 hover:bg-emerald-800 text-white hover:shadow-lg'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Lock className="w-4 h-4" />
                <span>
                  {!canSubmit
                    ? 'Waiting for your signature'
                    : isSubmitting
                    ? 'Saving Confirmation...'
                    : 'Record My Contract Confirmation →'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
