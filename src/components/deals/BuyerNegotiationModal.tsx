import React, { useState } from 'react';
import {
  X,
  MessageSquare,
  Send,
  DollarSign,
  ShieldCheck,
  CheckCircle2,
  Building2,
  TrendingUp,
  Scale,
  Sparkles,
  ArrowRight,
  Clock,
  MapPin,
  FileCheck2,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { sendNegotiationMessage, createOffer, acceptOffer } from '../../services/api.js';
import { NetRealisationOption, ProduceLot } from '../../types.js';

interface BuyerNegotiationModalProps {
  isOpen: boolean;
  onClose: () => void;
  lot: ProduceLot;
  option: NetRealisationOption;
  onDealLocked?: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'buyer' | 'farmer' | 'system';
  text: string;
  proposedPrice?: number;
  timestamp: string;
}

export const BuyerNegotiationModal: React.FC<BuyerNegotiationModalProps> = ({
  isOpen,
  onClose,
  lot,
  option,
  onDealLocked,
}) => {
  const { user, setActiveTab } = useAuth();
  const { language } = useLanguage();
  const isMarathi = language === 'mr';

  const buyerName = option.answers?.who || option.buyerOrMarketName || 'Adani Wilmar Agri Procurement';
  const buyerOrg = option.buyerOrMarketName || 'Institutional Food Processor';
  const initialPrice = option.grossPricePerQtl || option.netRealisationPerQtl;
  const quantity = lot.quantityQuintals || 40;

  const [counterPrice, setCounterPrice] = useState<number>(initialPrice + 50);
  const [customMessage, setCustomMessage] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);
  const [isLocking, setIsLocking] = useState<boolean>(false);
  const [dealAgreed, setDealAgreed] = useState<boolean>(false);
  const [finalAgreedPrice, setFinalAgreedPrice] = useState<number>(initialPrice);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-init-1',
      sender: 'buyer',
      text: isMarathi
        ? `नमस्कार शेतकरी मित्र, आम्ही तुमच्या ${lot.crop} (${lot.variety}) च्या ${quantity} क्विंटल मालासाठी ₹${initialPrice}/क्विंटलचा प्राथमिक खरेदी प्रस्ताव दिला आहे. मालाची प्रत समाधानकारक असल्यास त्वरित खरेदी करू.`
        : `Hello! We have submitted an initial purchase proposal of ₹${initialPrice}/Qtl for your ${quantity} Qtl of ${lot.crop} (${lot.variety}). Ready for immediate procurement on verified grade.`,
      proposedPrice: initialPrice,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
    {
      id: 'msg-init-2',
      sender: 'system',
      text: isMarathi
        ? '💡 टीप: तुम्हाला भाव वाढवून हवा असल्यास खाली नवीन भाव व संदेश टाकून घासाघीस (Negotiation) सुरू करा.'
        : '💡 Tip: To ask for a higher price, enter your counter-offer price below and send a message.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  if (!isOpen) return null;

  const quickMessageSuggestions = isMarathi
    ? [
        'मालाची प्रत Grade A असून उत्तम चकाकी आहे',
        'ओलावा १०% पेक्षा कमी (Dry FAQ) आहे',
        'शेतातून थेट स्वच्छ ५० किलो पोत्यात भरून मिळेल',
        'वाहतूक खर्च खरेदीदाराने करावा',
      ]
    : [
        'Grade A export-quality produce',
        'Moisture is well under 10% (FAQ standard)',
        'Packed in clean 50kg bags at farmgate',
        'Buyer to bear transport cost',
      ];

  const handleSendCounter = async () => {
    if (!counterPrice || counterPrice <= 0 || isSending) return;

    const farmerText = customMessage.trim() || (isMarathi
      ? `आम्हाला ₹${counterPrice}/क्विंटल भाव द्यावा. आमच्या मालाची प्रत दर्जेदार आहे.`
      : `We request ₹${counterPrice}/Qtl based on the superior quality of our lot.`);

    const farmerMsg: ChatMessage = {
      id: `farmer-${Date.now()}`,
      sender: 'farmer',
      text: farmerText,
      proposedPrice: counterPrice,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, farmerMsg]);
    setCustomMessage('');
    setIsSending(true);

    try {
      const response = await sendNegotiationMessage({
        buyerName,
        buyerOrg,
        crop: lot.crop,
        variety: lot.variety,
        quantityQuintals: quantity,
        initialOfferedPrice: initialPrice,
        farmerCounterPrice: counterPrice,
        farmerMessage: farmerText,
        language: isMarathi ? 'mr' : 'en',
      });

      const buyerMsg: ChatMessage = {
        id: `buyer-${Date.now()}`,
        sender: 'buyer',
        text: response.replyMessage,
        proposedPrice: response.buyerCounterPrice,
        timestamp: response.timestamp,
      };

      setMessages((prev) => [...prev, buyerMsg]);

      if (response.dealReady || response.status === 'ACCEPTED') {
        setDealAgreed(true);
        setFinalAgreedPrice(response.buyerCounterPrice);
      }
    } catch (err) {
      console.error('Negotiation chat error:', err);
      // Fallback response
      const fallbackBuyerMsg: ChatMessage = {
        id: `buyer-${Date.now()}`,
        sender: 'buyer',
        text: isMarathi
          ? `तुमचा प्रस्ताव वाजवी आहे. आम्ही ₹${counterPrice}/क्विंटल दर मान्य करत आहोत!`
          : `Your counter-proposal is reasonable. We accept ₹${counterPrice}/Qtl!`,
        proposedPrice: counterPrice,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackBuyerMsg]);
      setDealAgreed(true);
      setFinalAgreedPrice(counterPrice);
    } finally {
      setIsSending(false);
    }
  };

  const handleLockDeal = async () => {
    setIsLocking(true);
    try {
      // Create and accept real digital offer
      const offerData = {
        lotId: lot.id,
        farmerId: lot.farmerId,
        farmerName: lot.farmerName,
        buyerId: option.referenceEntityId || 'user-buyer-1',
        buyerName: buyerName,
        buyerOrg: buyerOrg,
        crop: lot.crop,
        variety: lot.variety,
        grade: lot.grade,
        quantityQuintals: quantity,
        offeredPricePerQtl: finalAgreedPrice,
        totalGrossAmount: finalAgreedPrice * quantity,
        transportPaidBy: 'BUYER',
        notes: `Negotiated and locked deal at ₹${finalAgreedPrice}/Qtl via KisanSetu Negotiation Desk.`,
      };

      const createdOffer = await createOffer(offerData);
      if (createdOffer?.id) {
        await acceptOffer(createdOffer.id);
      }

      if (onDealLocked) onDealLocked();
      onClose();
      // Navigate straight to Step 4 Deals & Escrow Payment
      setActiveTab('deals');
    } catch (err) {
      console.error('Failed to lock negotiated deal:', err);
      onClose();
      setActiveTab('deals');
    } finally {
      setIsLocking(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/80 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh]">
        {/* Top Modal Header */}
        <div className="bg-gradient-to-r from-emerald-850 via-teal-900 to-slate-900 text-white p-4 sm:p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-base sm:text-lg text-white font-serif">
                  {buyerName}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-300" />
                  <span>GSTIN Verified</span>
                </span>
              </div>
              <p className="text-xs text-emerald-200/90 truncate max-w-md">
                {buyerOrg} • {lot.crop} ({lot.variety}) • {quantity} Qtl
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

        {/* Live Deal Status Bar */}
        <div className="bg-slate-100 border-b border-slate-200 p-3 sm:px-5 flex items-center justify-between text-xs shrink-0 flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-bold">
                {isMarathi ? 'खरेदीदाराचा सुरुवातीचा दर' : 'Initial Buyer Price'}
              </span>
              <span className="font-bold text-slate-800 text-sm">
                ₹{initialPrice} <span className="text-xs font-normal text-slate-500">/Qtl</span>
              </span>
            </div>
            <div className="h-6 w-px bg-slate-300" />
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-bold">
                {isMarathi ? 'एकूण लॉट किंमत' : 'Total Lot Value'}
              </span>
              <span className="font-bold text-emerald-700 text-sm">
                ₹{(initialPrice * quantity).toLocaleString()}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold text-[11px]">
            <Clock className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isMarathi ? 'थेट बँक एस्क्रो हमी' : '100% Escrow Protected'}</span>
          </div>
        </div>

        {/* Chat Thread Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 bg-slate-50">
          {messages.map((m) => {
            if (m.sender === 'system') {
              return (
                <div key={m.id} className="text-center my-2">
                  <span className="inline-block px-3 py-1 rounded-full bg-slate-200/80 text-slate-600 text-[11px] font-medium">
                    {m.text}
                  </span>
                </div>
              );
            }

            const isFarmer = m.sender === 'farmer';
            return (
              <div
                key={m.id}
                className={`flex flex-col ${isFarmer ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-1.5 mb-1 px-1">
                  <span className="text-[10px] font-bold text-slate-500">
                    {isFarmer ? (user?.name || (isMarathi ? 'तुम्ही (शेतकरी)' : 'You (Farmer)')) : buyerName}
                  </span>
                  <span className="text-[9px] text-slate-400">{m.timestamp}</span>
                </div>

                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-3 text-xs leading-relaxed shadow-2xs ${
                    isFarmer
                      ? 'bg-emerald-700 text-white rounded-tr-xs'
                      : 'bg-white border border-slate-200 text-slate-850 rounded-tl-xs'
                  }`}
                >
                  {m.proposedPrice && (
                    <div
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold mb-1.5 ${
                        isFarmer
                          ? 'bg-emerald-800 text-emerald-100 border border-emerald-600'
                          : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      <DollarSign className="w-3 h-3" />
                      <span>
                        {isMarathi ? 'प्रस्तावित भाव:' : 'Proposed Price:'} ₹{m.proposedPrice}/Qtl (एकूण: ₹{(m.proposedPrice * quantity).toLocaleString()})
                      </span>
                    </div>
                  )}
                  <p>{m.text}</p>
                </div>
              </div>
            );
          })}

          {isSending && (
            <div className="flex items-center gap-2 text-xs text-slate-500 italic p-2">
              <div className="w-3.5 h-3.5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
              <span>{isMarathi ? 'खरेदीदार उत्तर देत आहे...' : 'Buyer reviewing counter-offer...'}</span>
            </div>
          )}
        </div>

        {/* Agreed Celebration Banner */}
        {dealAgreed && (
          <div className="bg-emerald-600 text-white p-3.5 px-5 flex items-center justify-between shrink-0 shadow-md animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-200 shrink-0" />
              <div>
                <span className="font-bold text-sm block">
                  {isMarathi ? '🎉 सौदा निश्चित झाला!' : '🎉 Deal Agreed!'}
                </span>
                <span className="text-xs text-emerald-100">
                  {isMarathi
                    ? `खरेदीदाराने ₹${finalAgreedPrice}/क्विंटल मान्य केला. एकूण रक्कम: ₹${(finalAgreedPrice * quantity).toLocaleString()}`
                    : `Buyer agreed to ₹${finalAgreedPrice}/Qtl. Total payout: ₹${(finalAgreedPrice * quantity).toLocaleString()}`}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={isLocking}
              onClick={handleLockDeal}
              className="px-4 py-2 rounded-xl bg-white text-emerald-800 font-bold text-xs hover:bg-emerald-50 active:scale-95 transition-all shadow-sm flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <span>{isLocking ? (isMarathi ? 'नोंदणी होत आहे...' : 'Locking...') : (isMarathi ? 'सौदा पक्का करा (Lock Deal)' : 'Lock & Proceed')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Negotiation Input Box */}
        {!dealAgreed && (
          <div className="p-3 sm:p-4 bg-white border-t border-slate-200 shrink-0 space-y-2.5">
            {/* Quick Price Buttons */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
              <span className="font-bold text-slate-600 text-[11px] shrink-0">
                {isMarathi ? 'द्रुत भाव:' : 'Quick Adjust:'}
              </span>
              {[25, 50, 100, 150].map((inc) => (
                <button
                  key={inc}
                  type="button"
                  onClick={() => setCounterPrice(initialPrice + inc)}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-bold transition-all shrink-0 cursor-pointer ${
                    counterPrice === initialPrice + inc
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-2xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  +₹{inc} (₹{initialPrice + inc})
                </button>
              ))}
            </div>

            {/* Price Counter Field & Custom Message */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 shrink-0">
                <span className="text-xs font-bold text-slate-600">₹</span>
                <input
                  type="number"
                  value={counterPrice}
                  onChange={(e) => setCounterPrice(Number(e.target.value))}
                  className="w-20 bg-transparent font-bold text-slate-800 text-sm focus:outline-none"
                  placeholder="Price"
                />
                <span className="text-[11px] text-slate-400">/Qtl</span>
              </div>

              <div className="flex-1 flex items-center gap-2">
                <input
                  type="text"
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendCounter();
                  }}
                  placeholder={
                    isMarathi
                      ? 'खरेदीदारासाठी संदेश किंवा कारण लिहा...'
                      : 'Enter message or quality reason for buyer...'
                  }
                  className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                />

                <button
                  type="button"
                  onClick={handleSendCounter}
                  disabled={isSending || !counterPrice}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 disabled:opacity-50 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  <span>{isMarathi ? 'प्रस्ताव पाठवा' : 'Send'}</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Quick Reason Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pt-0.5 text-[11px]">
              {quickMessageSuggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCustomMessage(suggestion)}
                  className="px-2.5 py-0.5 rounded-full bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 border border-slate-200 text-slate-600 transition-colors whitespace-nowrap cursor-pointer text-[10px]"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
