import React, { useState } from 'react';
import {
  FileText,
  ShieldCheck,
  Printer,
  Download,
  CheckCircle2,
  X,
  QrCode,
  Building2,
  Landmark,
  User,
  Scale,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { TransactionDeal } from '../../types.js';
import { useLanguage } from '../../context/LanguageContext.js';

interface ContractAssayModalProps {
  deal: TransactionDeal;
  isOpen: boolean;
  onClose: () => void;
}

export const ContractAssayModal: React.FC<ContractAssayModalProps> = ({
  deal,
  isOpen,
  onClose,
}) => {
  const { language, formatNumber } = useLanguage();
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleCopyRef = () => {
    navigator.clipboard.writeText(`MAHA-CONTRACT-${deal.dealNumber}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const netPayable = deal.totalDealAmount - (deal.logistics?.freightAmount || 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-300 shadow-2xl w-full max-w-3xl my-auto overflow-hidden animate-in zoom-in-95">
        {/* Top Control Bar */}
        <div className="bg-slate-900 text-white px-6 py-3.5 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2 text-xs">
            <span className="bg-emerald-600 text-white font-bold px-2 py-0.5 rounded text-[10px] uppercase">
              Legally Binding Verified Record
            </span>
            <span className="text-slate-300 font-mono">
              Ref: MAHA-AGRI-REC-{deal.dealNumber}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{language === 'mr' ? 'प्रत काढा / प्रिंट' : 'Print / Export PDF'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Contract Document Body */}
        <div className="p-6 sm:p-8 space-y-6 text-slate-800 text-xs bg-white printable-contract">
          {/* Header */}
          <div className="border-b-2 border-emerald-800 pb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Landmark className="w-6 h-6 text-emerald-800" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-800">
                  Government of Maharashtra • MSAMB & Maharashtra State Innovation Society
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold font-serif text-slate-900 tracking-tight">
                Digital Direct Farmgate Contract & Agmark Quality Assay Certificate
              </h1>
              <p className="text-[11px] text-slate-500">
                Executed under Maharashtra Agricultural Produce Marketing (Regulation) Act 1963 & KisanSetu Direct Trade Protocol
              </p>
            </div>

            {/* QR Code Security Seal */}
            <div className="p-2 border border-slate-200 rounded-xl bg-slate-50 text-center shrink-0">
              <div className="w-16 h-16 bg-white border border-slate-300 rounded-lg flex items-center justify-center mx-auto shadow-2xs">
                <QrCode className="w-12 h-12 text-slate-800" />
              </div>
              <span className="text-[9px] font-mono font-bold text-slate-500 mt-1 block">
                VERIFIED SEAL
              </span>
            </div>
          </div>

          {/* Core Contract Meta */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Contract ID</span>
              <span className="font-mono font-bold text-slate-900">{deal.dealNumber}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Execution Date</span>
              <span className="font-semibold text-slate-900">{deal.createdAt ? new Date(deal.createdAt).toLocaleDateString('en-IN') : '2026-09-20'}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Current Status</span>
              <span className="font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded text-[11px]">
                {deal.currentState}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Escrow Security</span>
              <span className="font-mono font-bold text-slate-900 text-[11px]">{deal.payment.escrowAccountRef}</span>
            </div>
          </div>

          {/* Contracting Parties */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
              <div className="flex items-center gap-1.5 text-emerald-800 font-bold border-b border-slate-100 pb-1.5 text-sm font-serif">
                <User className="w-4 h-4" />
                <span>Seller (Farmer / Producer)</span>
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-500">Legal Name:</span>
                  <span className="font-bold text-slate-900">{deal.farmerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">7/12 Land Record ID:</span>
                  <span className="font-mono font-bold text-slate-800">MH-NAS-DIN-0492-2026</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Farmgate Location:</span>
                  <span className="font-medium text-slate-800">Dindori, Nashik, Maharashtra</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Aadhaar Linked Bank:</span>
                  <span className="font-mono font-medium text-slate-800">Bank of Maharashtra (****4912)</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
              <div className="flex items-center gap-1.5 text-blue-800 font-bold border-b border-slate-100 pb-1.5 text-sm font-serif">
                <Building2 className="w-4 h-4" />
                <span>Buyer (Institutional / Processor)</span>
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-500">Enterprise Name:</span>
                  <span className="font-bold text-slate-900">{deal.buyerOrg}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Verified GSTIN:</span>
                  <span className="font-mono font-bold text-slate-800">27AAACR5128K1Z5</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Authorized Agent:</span>
                  <span className="font-medium text-slate-800">{deal.buyerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">APMC Unified License:</span>
                  <span className="font-mono font-medium text-slate-800">MH-APMC-DIR-TR-8812</span>
                </div>
              </div>
            </div>
          </div>

          {/* Commodity & Agmark Quality Assay */}
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-3">
            <div className="flex items-center justify-between border-b border-emerald-200 pb-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-800" />
                <h3 className="font-bold text-sm text-emerald-950 font-serif">
                  Standardized Agmark Assay Test & Commodity Specifications
                </h3>
              </div>
              <span className="font-mono text-[10px] text-emerald-800 font-bold bg-emerald-200/80 px-2 py-0.5 rounded">
                CERT: {deal.verificationReport?.certificateNumber || 'QC-CERT-2026-88102'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-emerald-800 text-[10px] block font-semibold">Commodity & Variety</span>
                <span className="font-bold text-slate-900">{deal.crop} ({deal.variety})</span>
              </div>
              <div>
                <span className="text-emerald-800 text-[10px] block font-semibold">Contracted Quantity</span>
                <span className="font-bold text-slate-900">{formatNumber(deal.agreedQuantityQuintals)} Quintals</span>
              </div>
              <div>
                <span className="text-emerald-800 text-[10px] block font-semibold">Assayed Moisture %</span>
                <span className="font-bold text-slate-900">{deal.verificationReport?.moisturePct || 11.2}% (Govt Limit: &le;12%)</span>
              </div>
              <div>
                <span className="text-emerald-800 text-[10px] block font-semibold">Certified Quality Grade</span>
                <span className="font-bold text-emerald-700 bg-white px-2 py-0.5 rounded border border-emerald-300 inline-block mt-0.5">
                  {deal.grade} • Passed FAQ
                </span>
              </div>
            </div>

            <div className="text-[10px] text-emerald-900/80 flex items-center justify-between pt-1 border-t border-emerald-200/60">
              <span>Inspected by: <strong>{deal.verificationReport?.inspectorName || 'Sanjay Deshmukh (Lead Agronomist)'}</strong></span>
              <span>Foreign Matter: <strong>{deal.verificationReport?.foreignMatterPct || 0.6}%</strong> (Permissible: &le;1.0%)</span>
            </div>
          </div>

          {/* Financial Settlement & Net Realisation Ledger */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 font-bold uppercase text-[10px]">
                <tr>
                  <th className="p-3">Financial Head</th>
                  <th className="p-3">Unit Rate / Terms</th>
                  <th className="p-3 text-right">Debit / Credit Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-3 font-semibold text-slate-900">Gross Contract Produce Value</td>
                  <td className="p-3 font-mono">₹{formatNumber(deal.agreedPricePerQtl)} / Quintal × {formatNumber(deal.agreedQuantityQuintals)} Qtl</td>
                  <td className="p-3 text-right font-mono font-bold text-slate-900">₹{formatNumber(deal.totalDealAmount)}</td>
                </tr>
                <tr>
                  <td className="p-3 text-slate-600">Transit Freight & Logistics (Kisan Express)</td>
                  <td className="p-3 text-slate-500 font-mono">
                    {deal.logistics?.distanceKm || 194} km • {deal.logistics?.vehicleNumber || 'MH-15-EG-4421'}
                  </td>
                  <td className="p-3 text-right font-mono text-rose-600">
                    -₹{formatNumber(deal.logistics?.freightAmount || 0)}
                  </td>
                </tr>
                <tr>
                  <td className="p-3 text-slate-600">APMC Mandi Commission / Middleman Fee</td>
                  <td className="p-3 text-emerald-700 font-semibold">Direct Trade Exemption (0%)</td>
                  <td className="p-3 text-right font-mono text-emerald-700">₹0.00</td>
                </tr>
                <tr className="bg-emerald-50/80 font-bold">
                  <td className="p-3 text-emerald-950 font-serif text-sm">
                    Net Payout to Farmer Bank Account
                  </td>
                  <td className="p-3 text-emerald-800 text-[11px]">
                    Guaranteed via Bank Escrow
                  </td>
                  <td className="p-3 text-right font-mono font-bold text-emerald-800 text-base">
                    ₹{formatNumber(netPayable)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Legal Declarations and Dispute Rights */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-[10px] text-slate-600">
            <div className="flex items-center gap-1.5 text-slate-800 font-bold">
              <Scale className="w-3.5 h-3.5 text-emerald-800" />
              <span>Statutory Compliance & Grievance Clause (Maharashtra APMC Act 1963)</span>
            </div>
            <p>
              1. <strong>Escrow Protection:</strong> Funds are irrevocably held in ICICI Bank Escrow and automatically released to the farmer within 24 hours of electronic weighbridge confirmation.
            </p>
            <p>
              2. <strong>Dispute Redressal:</strong> In case of weight discrepancy or quality contest, both parties have the statutory right to raise a dispute before the <em>KisanSetu APMC Conciliation Desk</em> within 48 hours. Escrow remains frozen until arbitrated by the District Marketing Officer.
            </p>
          </div>

          {/* Signatures & Seal */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200 text-center text-[10px]">
            <div>
              <div className="h-10 border-b border-dashed border-slate-400 flex items-end justify-center pb-1">
                <span className="font-mono text-emerald-800 font-bold">✓ Digitally Signed</span>
              </div>
              <span className="font-bold text-slate-700 mt-1 block">Seller: {deal.farmerName}</span>
              <span className="text-slate-400">Aadhaar e-Sign Verified</span>
            </div>

            <div>
              <div className="h-10 border-b border-dashed border-slate-400 flex items-end justify-center pb-1">
                <span className="font-mono text-blue-800 font-bold">✓ Corporate Digital Token</span>
              </div>
              <span className="font-bold text-slate-700 mt-1 block">Buyer: {deal.buyerOrg}</span>
              <span className="text-slate-400">GSTIN Signatory</span>
            </div>

            <div>
              <div className="h-10 border-b border-dashed border-slate-400 flex items-end justify-center pb-1">
                <span className="font-mono text-slate-800 font-bold">✓ MSAMB Automated Escrow</span>
              </div>
              <span className="font-bold text-slate-700 mt-1 block">State APMC Registrar</span>
              <span className="text-slate-400">Smart Contract Engine</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-100 px-6 py-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs print:hidden">
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyRef}
              className="text-slate-600 hover:text-slate-900 font-semibold cursor-pointer underline"
            >
              {copied ? '✓ Reference Copied' : 'Copy Contract Reference'}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-white transition-colors cursor-pointer"
            >
              {language === 'mr' ? 'बंद करा' : 'Close'}
            </button>
            <button
              onClick={handlePrint}
              className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{language === 'mr' ? 'प्रिंट / डाउनलोड PDF' : 'Download & Print PDF'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
