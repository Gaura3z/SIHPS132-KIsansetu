import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, MessageSquare, Send, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.js';
import { submitFarmerCounterOffer } from '../../services/api.js';
import { NetRealisationOption, ProduceLot } from '../../types.js';

interface BuyerNegotiationModalProps {
  isOpen: boolean;
  onClose: () => void;
  lot: ProduceLot;
  option: NetRealisationOption;
}

export const BuyerNegotiationModal: React.FC<BuyerNegotiationModalProps> = ({ isOpen, onClose, lot, option }) => {
  const { language } = useLanguage();
  const isMarathi = language === 'mr';
  const buyerName = option.answers?.who || option.buyerOrMarketName || (isMarathi ? 'खरेदीदार' : 'Buyer');
  const referencePrice = option.grossPricePerQtl || option.netRealisationPerQtl;
  const [price, setPrice] = useState(referencePrice + 50);
  const [quantity, setQuantity] = useState(lot.quantityQuintals);
  const [notes, setNotes] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  if (!isOpen) return null;
  const demandId = option.referenceEntityId;
  const submit = async () => {
    if (!demandId) {
      setError(isMarathi ? 'या पर्यायाशी सक्रिय खरेदीदार मागणी जोडलेली नाही.' : 'This option is not linked to an active buyer demand.');
      return;
    }
    setSending(true);
    setError('');
    try {
      await submitFarmerCounterOffer({ lotId: lot.id, demandId, quantityQuintals: quantity, offeredPricePerQtl: price, notes });
      setSent(true);
    } catch (e: any) {
      setError(e?.message || (isMarathi ? 'प्रति-प्रस्ताव पाठवता आला नाही.' : 'Could not send counteroffer.'));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/70 p-3 backdrop-blur-sm">
      <section className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <header className="flex items-start justify-between gap-4 bg-slate-900 p-5 text-white">
          <div className="flex items-start gap-3"><MessageSquare className="mt-1 h-5 w-5 text-emerald-300"/><div>
            <h2 className="text-lg font-bold">{isMarathi ? 'खरेदीदाराला प्रति-प्रस्ताव' : 'Send buyer a counteroffer'}</h2>
            <p className="mt-1 text-sm text-slate-300">{buyerName} · {lot.crop} · {lot.quantityQuintals} Qtl</p>
          </div></div>
          <button type="button" onClick={onClose} aria-label={isMarathi ? 'बंद करा' : 'Close'} className="rounded-lg p-2 hover:bg-white/10"><X className="h-5 w-5"/></button>
        </header>

        <div className="space-y-4 p-5">
          <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-sm text-blue-950">
            {isMarathi ? 'खरेदीदाराच्या मागणीतील सूचक दर' : 'Indicative price in buyer’s posted demand'}: <strong>₹{referencePrice}/Qtl</strong>
          </div>
          {!sent ? <>
            <label className="block text-sm font-semibold text-slate-700">{isMarathi ? 'प्रस्तावित दर (₹/क्विंटल)' : 'Your price (₹/Qtl)'}
              <input type="number" min="1" value={price} onChange={e => setPrice(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" />
            </label>
            <label className="block text-sm font-semibold text-slate-700">{isMarathi ? 'प्रमाण (क्विंटल)' : 'Quantity (Qtl)'}
              <input type="number" min="0.01" max={lot.quantityQuintals} step="0.01" value={quantity} onChange={e => setQuantity(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" />
              <span className="mt-1 block text-xs font-normal text-slate-500">{isMarathi ? `उपलब्ध माल: ${lot.quantityQuintals} Qtl` : `Available in your lot: ${lot.quantityQuintals} Qtl`}</span>
            </label>
            <label className="block text-sm font-semibold text-slate-700">{isMarathi ? 'संदेश (पर्यायी)' : 'Note (optional)'}
              <textarea value={notes} onChange={e => setNotes(e.target.value)} maxLength={1000} rows={3} className="mt-1 w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5" placeholder={isMarathi ? 'तुमच्या दराचे कारण सांगा' : 'Explain your price or terms'} />
            </label>
            {error && <p role="alert" className="flex items-start gap-2 rounded-lg bg-rose-50 p-3 text-sm text-rose-800"><AlertCircle className="h-4 w-4 shrink-0"/>{error}</p>}
            <button type="button" onClick={submit} disabled={sending || price <= 0 || quantity <= 0} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 font-bold text-white disabled:opacity-50">
              <Send className="h-4 w-4"/>{sending ? (isMarathi ? 'पाठवत आहे…' : 'Sending…') : (isMarathi ? 'प्रति-प्रस्ताव पाठवा' : 'Send counteroffer')}
            </button>
          </> : <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-950">
            <div className="flex items-center gap-2 font-bold"><CheckCircle2 className="h-5 w-5 text-emerald-700"/>{isMarathi ? 'प्रति-प्रस्ताव खरेदीदाराकडे पाठवला' : 'Counteroffer sent to the buyer'}</div>
            <p className="mt-2 text-sm">{isMarathi ? 'सौदा अजून निश्चित झालेला नाही. खरेदीदाराने स्वीकारल्यानंतरच तो तयार होईल.' : 'No deal has been created. It will be created only after the buyer accepts this counteroffer.'}</p>
            <p className="mt-3 flex items-center gap-2 text-sm font-semibold"><Clock className="h-4 w-4"/>{isMarathi ? 'खरेदीदाराच्या निर्णयाची प्रतीक्षा' : 'Waiting for buyer decision'}</p>
            <button type="button" onClick={onClose} className="mt-4 w-full rounded-lg border border-amber-300 bg-white px-4 py-2.5 font-semibold">{isMarathi ? 'बंद करा' : 'Close'}</button>
          </div>}
        </div>
      </section>
    </div>
  );
};
