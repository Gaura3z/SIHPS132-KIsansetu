import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  Bot,
  Send,
  Zap,
  TrendingUp,
  ShieldCheck,
  Clock,
  MapPin,
  CloudRain,
  Sun,
  AlertTriangle,
  CheckCircle2,
  Navigation,
  ArrowRight,
  HelpCircle,
  Volume2,
  ChevronDown,
  ChevronUp,
  Store,
  Briefcase,
  Building2,
  Warehouse,
  DollarSign,
  Droplets,
  Wind,
  Lock,
  Mic,
  ArrowUp,
  Square,
  X,
} from 'lucide-react';
import { NetRealisationOption, ProduceLot, WeatherCondition } from '../../types.js';
import { fetchDistrictWeather, assessProduceTransitWeatherRisk } from '../../services/weatherService.js';
import { explainWeatherAdvisory } from '../../services/api.js';
import { BuyerNegotiationModal } from '../deals/BuyerNegotiationModal.js';
import { Badge } from '../common/Badge.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { MessageSquare } from 'lucide-react';

interface DecisionAssistantPanelProps {
  lot: ProduceLot;
  options: NetRealisationOption[];
  onSelectOption: (optionId: string) => void;
  onOpenRoute: (option: NetRealisationOption) => void;
  onProceedWithOption?: (option: NetRealisationOption) => void;
}

interface SmartPick {
  category: 'FAST_CASH_ZERO_WASTE' | 'MAX_PROFIT_CHAMPION' | 'GUARANTEED_SECURITY';
  badgeTitle: string;
  badgeColor: string;
  option: NetRealisationOption;
  reason: string;
  spoilageRisk: 'MINIMAL' | 'LOW' | 'MEDIUM';
  estimatedTimeline: string;
  whyItMatters: string;
}

interface Message {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: string;
  suggestedAction?: {
    type: 'SELECT_OPTION';
    optionId: string;
    label: string;
  };
}

export const DecisionAssistantPanel: React.FC<DecisionAssistantPanelProps> = ({
  lot,
  options,
  onSelectOption,
  onOpenRoute,
  onProceedWithOption,
}) => {
  const { language } = useLanguage();
  const isMarathi = language === 'mr';
  const [weather, setWeather] = useState<WeatherCondition | null>(null);
  const [weatherLoading, setWeatherLoading] = useState<boolean>(true);
  const [chatOpen, setChatOpen] = useState<boolean>(false);
  const [inputQuery, setInputQuery] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [voiceTranscript, setVoiceTranscript] = useState<string>('');
  const [recognitionInstance, setRecognitionInstance] = useState<any>(null);
  const [waveAmplitudes, setWaveAmplitudes] = useState<number[]>([
    6, 10, 16, 24, 30, 26, 18, 12, 8, 6
  ]);

  // AI Weather explanation & Buyer negotiation modal states
  const [negotiatingOption, setNegotiatingOption] = useState<NetRealisationOption | null>(null);
  const [showAiAdvisoryModal, setShowAiAdvisoryModal] = useState<boolean>(false);
  const [aiAdvisoryLoading, setAiAdvisoryLoading] = useState<boolean>(false);
  const [aiAdvisoryResult, setAiAdvisoryResult] = useState<{
    simpleExplanation: string;
    safetyScore: number;
    keyPoints: string[];
    recommendedAction: string;
  } | null>(null);

  const handleExplainWeather = async () => {
    setShowAiAdvisoryModal(true);
    if (aiAdvisoryResult) return;
    setAiAdvisoryLoading(true);
    try {
      const res = await explainWeatherAdvisory({
        crop: lot.crop,
        district: lot.district,
        condition: weather?.condition || 'Partly Cloudy',
        temperatureC: weather?.temperatureC || 28,
        precipitationRiskPct: weather?.precipitationRiskPct || 12,
        advisoryText: weatherRisk.advisoryText || '',
        language: isMarathi ? 'mr' : 'en',
      });
      setAiAdvisoryResult(res);
    } catch (err) {
      console.error('Weather explain failed:', err);
    } finally {
      setAiAdvisoryLoading(false);
    }
  };

  useEffect(() => {
    let animInterval: any;
    if (isListening) {
      animInterval = setInterval(() => {
        setWaveAmplitudes((prev) =>
          prev.map((_, i) => {
            const dist = Math.abs(i - 4.5);
            const maxH = Math.max(6, 32 - dist * 4);
            return Math.floor(Math.random() * maxH) + 6;
          })
        );
      }, 75);
    }
    return () => clearInterval(animInterval);
  }, [isListening]);

  const startVoiceInput = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert(
        language === 'mr'
          ? 'तुमच्या ब्राउझरमध्ये व्हॉईस सपोर्ट उपलब्ध नाही.'
          : 'Voice speech recognition is not supported in this browser. Please type your query.'
      );
      return;
    }
    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = language === 'mr' ? 'mr-IN' : 'en-IN';

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceTranscript('');
      };

      recognition.onresult = (event: any) => {
        const text = Array.from(event.results)
          .map((r: any) => r[0].transcript)
          .join('');
        setVoiceTranscript(text);
      };

      recognition.onerror = (err: any) => {
        console.error('Speech recognition error:', err);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
      setRecognitionInstance(recognition);
    } catch (e) {
      console.error(e);
      setIsListening(false);
    }
  };

  const stopVoiceInput = () => {
    if (recognitionInstance) {
      try {
        recognitionInstance.stop();
      } catch (e) {}
    }
    setIsListening(false);
  };

  const handleSendVoiceQuery = () => {
    const textToSend = voiceTranscript.trim() || inputQuery.trim();
    stopVoiceInput();
    if (textToSend) {
      handleSendMessage(textToSend);
      setVoiceTranscript('');
      setInputQuery('');
    }
  };

  // Initial welcome message
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'msg-welcome',
      sender: 'bot',
      text: `नमस्कार! I have analyzed ${options.length} eligible market channels for your ${lot.quantityQuintals} Qtl of ${lot.crop} (${lot.variety}) in ${lot.district}. \n\nI evaluated net bank payouts, transit distance, live weather risks, and perishability. Below are the Top 3 options to maximize your income and liquidate quickly with zero waste. Ask me anything or click the suggestions below!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  // Load weather for the lot's district
  useEffect(() => {
    let isMounted = true;
    async function loadWeather() {
      setWeatherLoading(true);
      try {
        const w = await fetchDistrictWeather(lot.district || 'Nashik');
        if (isMounted) setWeather(w);
      } catch (err) {
        console.warn('Weather fetch error:', err);
      } finally {
        if (isMounted) setWeatherLoading(false);
      }
    }
    loadWeather();
    return () => {
      isMounted = false;
    };
  }, [lot.district]);

  const weatherRisk = useMemo(() => {
    return assessProduceTransitWeatherRisk(lot.crop, weather, 45);
  }, [lot.crop, weather]);

  // Helper accessors for option fields
  const getWhere = (opt?: NetRealisationOption) =>
    opt?.answers?.where || opt?.buyerOrMarketName || opt?.locationName || 'Local Market';
  const getTransitHours = (opt?: NetRealisationOption) =>
    opt?.answers?.transitHours || Math.max(1, Math.round((opt?.distanceKm || 40) / 40));
  const getTotalNet = (opt?: NetRealisationOption) =>
    opt?.totalNetRealisation || (opt?.netRealisationPerQtl || 0) * lot.quantityQuintals;
  const getFreight = (opt?: NetRealisationOption) =>
    opt?.deductions?.totalTransportCost || 0;

  // Calculate the TOP 3 smart picks based on customer/farmer perspective:
  // 1. Fast Cash & Zero Waste (Quickest sale, shortest distance, verified buyer or local APMC, zero spoilage)
  // 2. Max Profit Champion (Highest in-pocket bank payout after all deductions)
  // 3. Guaranteed Security / High Absorption (100% Escrow deposit or FPO bonus)
  const topPicks = useMemo<SmartPick[]>(() => {
    if (!options || options.length === 0) return [];

    // Filter eligible options (exclude 30-day storage for immediate liquidations)
    const immediateOptions = options.filter((o) => o.channelType !== 'STORAGE_HOLD_30D');
    const eligiblePool = immediateOptions.length > 0 ? immediateOptions : options;

    // 1. Max Profit Champion: Absolute highest net realization
    const maxProfit = [...options].sort(
      (a, b) => b.netRealisationPerQtl - a.netRealisationPerQtl
    )[0];

    // 2. Fast Cash & Zero Waste: High score + minimal transit hours + close distance + good net
    const fastCashCandidates = [...eligiblePool].sort((a, b) => {
      const hoursA = getTransitHours(a);
      const hoursB = getTransitHours(b);
      // prioritize short transit time and high score
      const scoreA = a.score * 0.6 + (100 - Math.min(hoursA * 10, 80)) * 0.4;
      const scoreB = b.score * 0.6 + (100 - Math.min(hoursB * 10, 80)) * 0.4;
      return scoreB - scoreA;
    });

    const fastCash =
      fastCashCandidates.find((c) => c.id !== maxProfit?.id) || fastCashCandidates[0];

    // 3. Guaranteed Security / FPO or Verified Buyer with 100% escrow
    const secureCandidates = [...eligiblePool].filter(
      (c) => c.id !== maxProfit?.id && c.id !== fastCash?.id
    );

    const bestSecure =
      secureCandidates.find((c) => c.channelType === 'DIRECT_BUYER' || c.channelType === 'FPO_AGGREGATION') ||
      secureCandidates[0] ||
      options[0];

    const picks: SmartPick[] = [];

    if (fastCash) {
      const transitHours = getTransitHours(fastCash);
      const transitText = fastCash.distanceKm <= 35
        ? (isMarathi ? `~१.५-२ तास थेट वाहतूक` : `~1.5-2h Direct Transit`)
        : `~${transitHours}h (${fastCash.distanceKm} km)`;
      picks.push({
        category: 'FAST_CASH_ZERO_WASTE',
        badgeTitle: isMarathi ? '⚡ त्वरित विक्री • शून्य नुकसान (Fast Cash)' : '⚡ Fast Cash & Zero Waste (Sell Immediately)',
        badgeColor: 'bg-emerald-600 text-white',
        option: fastCash,
        reason: isMarathi
          ? `${getWhere(fastCash)} येथे माल लवकर स्वीकारला जाईल. शेतमाल खराब न होता तातडीने पैसे मिळतील.`
          : `Intake within realistic transit window at ${getWhere(fastCash)}. Prevents crop rotting and weight loss.`,
        spoilageRisk: 'MINIMAL',
        estimatedTimeline: `${transitText} • ${isMarathi ? 'थेट बँक ट्रान्सफर' : 'Direct Bank Transfer'}`,
        whyItMatters: isMarathi
          ? 'जवळचे संकलन केंद्र. उन्हात किंवा पावसात रांगेत तासनतास थांबणे नाही, मालाचे वजन व प्रत टिकून राहते.'
          : 'Nearest verified collection point. No queue waiting in open sun or rain, zero risk of produce decay.',
      });
    }

    if (maxProfit) {
      picks.push({
        category: 'MAX_PROFIT_CHAMPION',
        badgeTitle: isMarathi ? '💰 सर्वाधिक निव्वळ नफा (जास्त पैसे)' : '💰 Highest Net Bank Realisation',
        badgeColor: 'bg-blue-600 text-white',
        option: maxProfit,
        reason: isMarathi
          ? `वाहतूक व खर्च वजा जाता थेट बँक खात्यात ₹${maxProfit.netRealisationPerQtl}/क्विंटल (एकूण ₹${getTotalNet(maxProfit).toLocaleString()}) जमा होतील.`
          : `Generates ₹${maxProfit.netRealisationPerQtl}/Qtl in your bank account (Total: ₹${getTotalNet(maxProfit).toLocaleString()}).`,
        spoilageRisk: maxProfit.channelType === 'STORAGE_HOLD_30D' ? 'LOW' : 'LOW',
        estimatedTimeline:
          maxProfit.channelType === 'STORAGE_HOLD_30D'
            ? (isMarathi ? '३० दिवस वैज्ञानिक वखार साठवणूक' : '30-Day Scientific Holding')
            : (isMarathi ? 'थेट नियोजित मार्ग' : 'Direct Scheduled Route'),
        whyItMatters: isMarathi
          ? `वाहतूक भाडे (₹${getFreight(maxProfit)}) व सर्व खर्च वजा जाता खिशात राहणारा सर्वोच्च नफा.`
          : `Highest net in-pocket payout after deducting ₹${getFreight(maxProfit)} freight and mandi expenses.`,
      });
    }

    if (bestSecure) {
      picks.push({
        category: 'GUARANTEED_SECURITY',
        badgeTitle: isMarathi ? '🛡️ १००% एस्क्रो बँक हमी व वजन' : '🛡️ 100% Escrow / FPO Guaranteed Weight',
        badgeColor: 'bg-purple-600 text-white',
        option: bestSecure,
        reason: isMarathi
          ? `${getWhere(bestSecure)} कडून अधिकृत इलेक्ट्रॉनिक वजन काटा व १००% एस्क्रो पेमेंट सुरक्षा.`
          : `Institutional contract with ${getWhere(bestSecure)}. Digital weighbridge and 100% escrow payment backing.`,
        spoilageRisk: 'LOW',
        estimatedTimeline: isMarathi ? 'प्रमाणित वजन काटा पावती' : 'Verified Weighbridge Receipt',
        whyItMatters: isMarathi
          ? 'शून्य दलाल कपात, अचूक ओलावा तपासणी आणि गेटवर कोणतीही मनमानी दरकपात नाही.'
          : 'Zero broker cut, transparent moisture assay, no arbitrary price cuts at the yard gate.',
      });
    }

    return picks;
  }, [options, lot]);

  const handleSendMessage = (textToSend?: string) => {
    const query = (textToSend || inputQuery).trim();
    if (!query) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsTyping(true);

    // Context-aware deterministic response engine
    setTimeout(() => {
      const qLower = query.toLowerCase();
      let botResponse = '';
      let suggestedOptionId: string | undefined;

      const pick1 = topPicks[0];
      const pick2 = topPicks[1];
      const pick3 = topPicks[2];

      if (
        qLower.includes('fast') ||
        qLower.includes('waste') ||
        qLower.includes('rot') ||
        qLower.includes('immediately') ||
        qLower.includes('लवकर') ||
        qLower.includes('खराब')
      ) {
        botResponse = `To avoid spoilage and get money immediately, your best choice is **${getWhere(pick1?.option)}** (${pick1?.option?.channelName}):\n\n- **Net Bank Payout:** ₹${pick1?.option?.netRealisationPerQtl}/Qtl (Total ₹${(
          (pick1?.option?.netRealisationPerQtl || 0) * lot.quantityQuintals
        ).toLocaleString()})\n- **Distance & Transit:** Only ${pick1?.option?.distanceKm} km (~${getTransitHours(pick1?.option)} hours)\n- **Why it stops waste:** Intake happens within hours with covered unloading. You avoid long mandi yard queues where perishable ${lot.crop} loses weight and moisture.\n- **Payment:** Immediate bank credit on gate pass inspection.`;
        suggestedOptionId = pick1?.option?.id;
      } else if (
        qLower.includes('most money') ||
        qLower.includes('highest') ||
        qLower.includes('profit') ||
        qLower.includes('जास्त पैसे') ||
        qLower.includes('नफा')
      ) {
        botResponse = `For the absolute highest cash in your bank account, choose **${getWhere(pick2?.option)}**:\n\n- **Net Realisation:** ₹${pick2?.option?.netRealisationPerQtl}/Qtl\n- **Total Bank Credit:** ₹${(
          (pick2?.option?.netRealisationPerQtl || 0) * lot.quantityQuintals
        ).toLocaleString()} (after ₹${getFreight(pick2?.option)} transport freight)\n- **Net Gain:** Gives ₹${
          (pick2?.option?.netRealisationPerQtl || 0) - (pick1?.option?.netRealisationPerQtl || 0)
        }/Qtl more than local short-haul sales.`;
        suggestedOptionId = pick2?.option?.id;
      } else if (
        qLower.includes('weather') ||
        qLower.includes('rain') ||
        qLower.includes('पाऊस') ||
        qLower.includes('हवामान')
      ) {
        botResponse = `**Live Weather Status for ${lot.district}:**\n\n- **Condition:** ${weather?.condition || 'Partly Cloudy'}, ${weather?.temperatureC || 28}°C\n- **Rain Probability:** ${weather?.precipitationRiskPct || 15}%\n- **Advisory:** ${weatherRisk.advisoryText}\n- **Recommendation:** ${
          (weather?.precipitationRiskPct || 0) > 30
            ? `Because of rain risk, do NOT take open trolleys to distant APMCs where produce will get wet and rejected. Choose direct intake at **${getWhere(pick1?.option)}** with tarpaulin protection.`
            : `Safe transit window detected! You can safely dispatch to either **${getWhere(pick1?.option)}** or **${getWhere(pick2?.option)}** without weather damage.`
        }`;
        suggestedOptionId = pick1?.option?.id;
      } else if (
        qLower.includes('escrow') ||
        qLower.includes('trust') ||
        qLower.includes('safe') ||
        qLower.includes('विश्वास') ||
        qLower.includes('हमी')
      ) {
        botResponse = `For 100% financial security, **${getWhere(pick3?.option)}** is the safest option:\n\n- **Escrow Guarantee:** 100% funds deposited in escrow prior to dispatch.\n- **Weighing:** Certified electronic weighbridge with zero mandi cess deductions.\n- **Payment Release:** Released directly to your Aadhaar-linked bank account within 24 hours of delivery inspection.`;
        suggestedOptionId = pick3?.option?.id;
      } else {
        botResponse = `Based on current market analysis for your ${lot.quantityQuintals} Qtl ${lot.crop} in ${lot.district}:\n\n1. **Sell Fast / Zero Waste:** ${getWhere(pick1?.option)} (₹${pick1?.option?.netRealisationPerQtl}/Qtl, ${pick1?.option?.distanceKm} km)\n2. **Highest Net Payout:** ${getWhere(pick2?.option)} (₹${pick2?.option?.netRealisationPerQtl}/Qtl)\n3. **Guaranteed Escrow:** ${getWhere(pick3?.option)} (₹${pick3?.option?.netRealisationPerQtl}/Qtl)\n\nWhich option would you like to inspect in detail or navigate on Google Maps?`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: 'bot',
          text: botResponse,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          suggestedAction: suggestedOptionId
            ? {
                type: 'SELECT_OPTION',
                optionId: suggestedOptionId,
                label: `View Details for ${getWhere(options.find((o) => o.id === suggestedOptionId))}`,
              }
            : undefined,
        },
      ]);
      setIsTyping(false);
    }, 600);
  };

  const getChannelIcon = (type: string) => {
    switch (type) {
      case 'DIRECT_BUYER':
        return Briefcase;
      case 'FPO_AGGREGATION':
        return Building2;
      case 'STORAGE_HOLD_30D':
        return Warehouse;
      default:
        return Store;
    }
  };

  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-emerald-950 text-white rounded-2xl p-6 shadow-md border border-emerald-500/30 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-700/80">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
              <Bot className="w-5 h-5 text-emerald-300" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold font-serif text-white tracking-tight">
              {isMarathi ? 'शेतकरी विक्री निर्णय सल्लागार' : 'AI Selling Decision Advisor'}
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
              {isMarathi ? 'सर्वोत्तम पर्याय' : 'Best Recommendations'}
            </span>
          </div>
          <p className="text-xs text-slate-300">
            {isMarathi
              ? `तुमच्या ${lot.crop} साठी सर्व विक्री मार्गांची तुलना: शून्य नुकसान, थेट वजन व खात्रीशीर बँक पेमेंट.`
              : `Comparing all selling channels for your ${lot.crop} lot: eliminates crop spoilage, avoids mandi queues, and secures guaranteed bank payouts.`}
          </p>
        </div>

        {/* Live Weather & Advisory Pill */}
        <div className="flex items-center gap-3 bg-slate-800/90 border border-slate-700 px-3.5 py-2 rounded-xl shrink-0 text-xs">
          {weatherLoading ? (
            <div className="flex items-center gap-2 text-slate-400">
              <div className="w-3.5 h-3.5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
              <span>{isMarathi ? `${lot.district} हवामान तपासत आहे...` : `Checking ${lot.district} Weather...`}</span>
            </div>
          ) : weather ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                {weather.precipitationRiskPct >= 30 ? (
                  <CloudRain className="w-4 h-4 text-sky-400" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-400" />
                )}
                <div>
                  <span className="font-bold text-slate-100">{weather.district}</span>{' '}
                  <span className="text-slate-400">({weather.temperatureC}°C)</span>
                </div>
              </div>

              <div className="h-4 w-px bg-slate-700" />

              <div className="flex items-center gap-1.5">
                <span
                  className={`inline-block w-2 h-2 rounded-full ${
                    weatherRisk.riskLevel === 'HIGH'
                      ? 'bg-rose-500 animate-ping'
                      : weatherRisk.riskLevel === 'MEDIUM'
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                  }`}
                />
                <span className="text-[11px] font-semibold text-slate-300">
                  {weatherRisk.riskLevel === 'HIGH'
                    ? (isMarathi ? 'पावसाचा इशारा' : 'Rain Alert')
                    : (isMarathi ? 'सुरक्षित वाहतूक वेळ' : 'Safe Transit Window')}
                </span>
              </div>
            </div>
          ) : (
            <span className="text-slate-400">{isMarathi ? 'हवामान सक्रिय' : 'Weather feed active'}</span>
          )}
        </div>
      </div>

      {/* Simplified Weather Transit Advisory in Simple Marathi / English with AI Explain Button */}
      {weather && (
        <div
          className={`p-3.5 rounded-2xl text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 border ${
            weatherRisk.riskLevel === 'HIGH'
              ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
              : 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle
              className={`w-4 h-4 shrink-0 mt-0.5 ${
                weatherRisk.riskLevel === 'HIGH' ? 'text-rose-400' : 'text-emerald-400'
              }`}
            />
            <div>
              <span className="font-bold uppercase tracking-wider text-[11px] block text-emerald-300">
                {isMarathi
                  ? `हवामान व वाहतूक सुरक्षा सल्ला (${weather.district}):`
                  : `Transit Weather & Safety Advisory (${weather.district}):`}
              </span>
              <p className="mt-0.5 leading-relaxed text-xs text-slate-200">
                {isMarathi
                  ? weather.precipitationRiskPct < 25
                    ? `हवामान पूर्णपणे स्वच्छ आणि कोरडे आहे (${weather.temperatureC}°C). पाऊस पडण्याची शक्यता फक्त ${weather.precipitationRiskPct}% असून शेतमाल भिजण्याचा कोणताही धोका नाही. सुरक्षित वाहतूक करता येईल.`
                    : `पावसाची शक्यता (${weather.precipitationRiskPct}%) असल्याने माल ताडपत्रीने सुरक्षित बांधून वाहतूक करावी.`
                  : weatherRisk.advisoryText}
              </p>
            </div>
          </div>

          {/* AI Explain in Simple Words Button */}
          <button
            type="button"
            onClick={handleExplainWeather}
            className="px-3.5 py-2 rounded-xl bg-emerald-700/80 hover:bg-emerald-600 active:scale-95 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all shrink-0 cursor-pointer border border-emerald-400/40"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            <span>{isMarathi ? '✨ AI द्वारे सोप्या भाषेत समजून घ्या' : '✨ Explain with AI'}</span>
          </button>
        </div>
      )}

      {/* TOP 3 ACTIONABLE RECOMMENDATIONS (The Core Value for the Farmer) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
              {isMarathi
                ? 'तुमच्यासाठी सर्वोत्तम ३ पर्याय (त्वरित विक्री • शून्य नुकसान • जास्तीत जास्त पैसे)'
                : 'Top 3 Actionable Picks: Sell Immediately • Zero Waste • Maximum Cash'}
            </h3>
          </div>
          <span className="text-[11px] text-slate-400">
            {isMarathi
              ? `${options.length} पर्यायांमधून निवडलेले`
              : `Selected from ${options.length} ranked options`}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topPicks.map((pick, index) => {
            const Icon = getChannelIcon(pick.option.channelType);
            const totalNet = getTotalNet(pick.option);
            const isBuyerOrFpo =
              pick.option.channelType === 'DIRECT_BUYER' || pick.option.channelType === 'FPO_AGGREGATION';

            return (
              <div
                key={pick.category}
                className="bg-slate-800/90 hover:bg-slate-800 border border-slate-700/90 hover:border-emerald-500/50 rounded-xl p-4.5 flex flex-col justify-between transition-all duration-200 shadow-sm relative group"
              >
                <div>
                  {/* Category Pill */}
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide ${pick.badgeColor}`}
                    >
                      {pick.badgeTitle}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {isMarathi ? `क्रमांक #${pick.option.rank}` : `Rank #${pick.option.rank}`}
                    </span>
                  </div>

                  {/* Destination / Buyer */}
                  <div className="flex items-start gap-2 mb-2">
                    <div className="p-1.5 rounded-lg bg-slate-700/80 text-emerald-400 shrink-0 mt-0.5">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-white leading-snug">
                        {getWhere(pick.option)}
                      </h4>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {pick.option.channelName} • {pick.option.distanceKm} km
                      </span>
                    </div>
                  </div>

                  {/* Payout Metric Callout */}
                  <div className="my-3 p-2.5 rounded-lg bg-slate-900/80 border border-slate-700/60 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">
                        {isMarathi ? 'निव्वळ हातात येणारे पैसे' : 'Net Bank Payout'}
                      </span>
                      <div className="text-lg font-bold text-emerald-400 font-serif">
                        ₹{pick.option.netRealisationPerQtl}
                        <span className="text-[11px] font-normal text-slate-400"> {isMarathi ? '/क्विंटल' : '/Qtl'}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">
                        {isMarathi ? `एकूण ${lot.quantityQuintals} क्विंटल` : `Total ${lot.quantityQuintals} Qtl`}
                      </span>
                      <div className="text-sm font-bold text-slate-200 font-mono">
                        ₹{totalNet.toLocaleString()}
                      </div>
                    </div>
                  </div>

                  {/* Customer Priority Value Highlights - 100% Honest & Achievable Operational Commitments */}
                  <div className="my-3 space-y-2">
                    {/* Box 1: Realistic Direct Transit Commitment */}
                    {(() => {
                      const dist = pick.option.distanceKm || 30;
                      let transitTitle = '';
                      let transitDesc = '';
                      if (dist <= 35) {
                        transitTitle = language === 'mr' ? `⏱️ स्थानिक थेट वाहतूक (~१.५-२ तास • ${dist} किमी)` : `⏱️ Local Direct Transit (~1.5 - 2 hrs • ${dist} km)`;
                        transitDesc = language === 'mr'
                          ? 'थेट शेतातून गाडी • जीपीएस ट्रॅकिंग • गेटवर शून्य वेटिंग • थेट डिजिटल वजन'
                          : 'Direct farmgate pickup • GPS tracking • Zero gate wait • Electronic weighbridge';
                      } else if (dist <= 90) {
                        const minH = Math.max(2, Math.round(dist / 35));
                        const maxH = Math.max(3, Math.round(dist / 25));
                        transitTitle = language === 'mr' ? `⏱️ प्रादेशिक थेट वाहतूक (~${minH}-${maxH} तास • ${dist} किमी)` : `⏱️ Regional Scheduled Transit (~${minH} - ${maxH} hrs • ${dist} km)`;
                        transitDesc = language === 'mr'
                          ? 'आरक्षित अनलोडिंग स्लॉट • थेट ई-गेटपास • वेळेवर पोहोच'
                          : 'Reserved unloading bay • Direct electronic gatepass • No auction queue delay';
                      } else {
                        const minH = Math.max(4, Math.round(dist / 38));
                        const maxH = Math.max(5, Math.round(dist / 28));
                        transitTitle = language === 'mr' ? `⏱️ हायवे थेट वाहतूक (~${minH}-${maxH} तास • ${dist} किमी)` : `⏱️ Highway Scheduled Transit (~${minH} - ${maxH} hrs • ${dist} km)`;
                        transitDesc = language === 'mr'
                          ? 'ई-वे बिल सह थेट गाडी • वाटेत थांबणे नाही • सुरक्षित ताडपत्री वाहतूक'
                          : 'Direct highway dispatch with e-Way bill • No intermediate halts • Tarp protected';
                      }
                      return (
                        <div className="p-2 rounded-lg bg-amber-950/40 border border-amber-500/50 text-amber-200 flex items-center gap-2 shadow-2xs">
                          <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                          <div className="leading-tight">
                            <span className="font-bold text-amber-300 block text-xs">
                              {transitTitle}
                            </span>
                            <span className="text-[10px] text-amber-200/80">
                              {transitDesc}
                            </span>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Box 2: Honest Bank Settlement Timeline */}
                    {(() => {
                      const channel = pick.option.channelType;
                      let settTitle = '';
                      let settDesc = '';
                      if (channel === 'DIRECT_BUYER') {
                        settTitle = language === 'mr' ? '💳 थेट डिजिटल बँक ट्रान्सफर (काटा पावती मिळताच T+0/T+1)' : '💳 Digital Bank Transfer (T+0 / T+1 on Weighing Slip)';
                        settDesc = language === 'mr'
                          ? 'काट्यावर इलेक्ट्रॉनिक वजन नोंद होताच २४ तासांत थेट IMPS/NEFT द्वारे शेतकरी खात्यात जमा'
                          : 'Direct IMPS/NEFT into farmer bank account within 24h of destination electronic weighbridge slip';
                      } else if (channel === 'APMC_MANDI') {
                        settTitle = language === 'mr' ? '🧾 एपीएमसी अधिकृत बँक सेटलमेंट (T+1)' : '🧾 APMC Regulated Bank Settlement (T+1)';
                        settDesc = language === 'mr'
                          ? 'बाजार समिती नियमांनुसार अधिकृत अडत्या पावती व थेट बँक खात्यात आरटीजीएस'
                          : 'Statutory APMC payment slip and direct bank transfer per Mandi Board regulations';
                      } else if (channel === 'FPO_AGGREGATION') {
                        settTitle = language === 'mr' ? '🤝 एफपीओ थेट सदस्य बँक क्रेडिट (T+0)' : '🤝 FPO Member Bank Credit (T+0)';
                        settDesc = language === 'mr'
                          ? 'संकलन काटा पावतीवर थेट शेतकरी उत्पादक कंपनीकडून त्वरित बँक जमा'
                          : 'Collective aggregation weighbridge receipt with instant member bank credit';
                      } else {
                        settTitle = language === 'mr' ? '🌾 e-NWR इलेक्ट्रॉनिक वखार पावती (७०% तारण कर्ज)' : '🌾 e-NWR Electronic Warehouse Receipt (70% Advance)';
                        settDesc = language === 'mr'
                          ? 'WDRA अधिकृत वखारीत साठवणूक पावतीवर तातडीने बँक कर्ज, जबरदस्ती विक्री नाही'
                          : 'WDRA-licensed negotiable warehouse receipt for immediate bank pledge advance, avoid distress sale';
                      }
                      return (
                        <div className="p-2 rounded-lg bg-emerald-950/50 border border-emerald-500/50 text-emerald-200 flex items-center gap-2 shadow-2xs">
                          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                          <div className="leading-tight">
                            <span className="font-bold text-emerald-300 block text-xs">
                              {settTitle}
                            </span>
                            <span className="text-[10px] text-emerald-200/80">
                              {settDesc}
                            </span>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Box 3: Escrow / Legal Protection Claim (Real & Achievable) */}
                    {(() => {
                      const channel = pick.option.channelType;
                      let protTitle = '';
                      let protDesc = '';
                      if (channel === 'DIRECT_BUYER') {
                        protTitle = language === 'mr' ? '🔒 १००% आयसीआयसीआय एस्क्रो बँक सुरक्षित' : '🔒 100% Pre-Funded ICICI Escrow Protected';
                        protDesc = language === 'mr'
                          ? 'गाडी निघण्यापूर्वी खरेदीदाराचे पैसे रिझर्व्ह बँक मान्यताप्राप्त एस्क्रो खात्यात जमा • काट्यावर पूर्ण खात्री'
                          : 'Buyer funds pre-deposited into RBI-regulated escrow before dispatch • Zero payment default risk';
                      } else if (channel === 'APMC_MANDI') {
                        protTitle = language === 'mr' ? '🏛️ बाजार समिती वैधानिक संरक्षण' : '🏛️ APMC Statutory Board Protection';
                        protDesc = language === 'mr'
                          ? 'महाराष्ट्र कृषी उत्पन्न बाजार समिती कायद्यानुसार अधिकृत लिलाव, वजन व वाद निवारण हमी'
                          : 'Regulated trade under Maharashtra APMC Act • Statutory weighbridge and dispute desk security';
                      } else if (channel === 'FPO_AGGREGATION') {
                        protTitle = language === 'mr' ? '🛡️ शेतकरी कंपनी सामूहिक हमी' : '🛡️ Farmer-Owned FPC Collective Security';
                        protDesc = language === 'mr'
                          ? 'शेतकरी सदस्यांचे पारदर्शक वजन, गुणवत्ता तपासणी व शून्य खाजगी दलाल फसवणूक'
                          : 'Transparent digital moisture/grade assay by farmer-producer company members';
                      } else {
                        protTitle = language === 'mr' ? '🏬 वैज्ञानिक विमा संरक्षणासह साठवणूक' : '🏬 100% Insured Scientific Storage';
                        protDesc = language === 'mr'
                          ? 'अग्निशामक व कीड प्रतिबंधक विमा • हवामान नियंत्रणासह मालाचे वजन व प्रत टिकून राहते'
                          : 'Comprehensive fire/pest insurance • Humidity-controlled scientific aeration prevents rotting';
                      }
                      return (
                        <div className="p-2.5 rounded-xl bg-cyan-950/60 border border-cyan-500/50 text-cyan-200 flex items-center gap-2.5 shadow-xs">
                          <Lock className="w-4 h-4 text-cyan-400 shrink-0" />
                          <div className="leading-tight">
                            <span className="font-bold text-cyan-300 block text-xs">
                              {protTitle}
                            </span>
                            <span className="text-[10px] text-cyan-100/90 leading-snug block mt-0.5">
                              {protDesc}
                            </span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Why this stops waste */}
                  <div className="space-y-1 text-xs text-slate-300 bg-slate-900/50 p-2 rounded-lg border border-slate-700/50">
                    <div className="flex items-center gap-1.5 text-emerald-300 text-[11px] font-semibold">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>{pick.estimatedTimeline}</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      {pick.whyItMatters}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-3 mt-3 border-t border-slate-700/70 space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (onProceedWithOption) {
                        onProceedWithOption(pick.option);
                      } else {
                        onSelectOption(pick.option.id);
                      }
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer ring-1 ring-emerald-400/40"
                  >
                    <span>{isMarathi ? 'हा पर्याय निवडा आणि पुढे जा' : 'Go with this Option (Proceed)'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    {/* Buyer Negotiation Chat Trigger */}
                    {isBuyerOrFpo && (
                      <button
                        type="button"
                        onClick={() => setNegotiatingOption(pick.option)}
                        className="flex-1 py-1.5 px-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer shadow-xs whitespace-nowrap"
                        title={isMarathi ? 'खरेदीदाराशी थेट भाव घासाघीस करा' : 'Negotiate price with buyer'}
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{isMarathi ? 'भाव घासाघीस' : 'Negotiate'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onSelectOption(pick.option.id)}
                      className="flex-1 py-1.5 px-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-medium transition-colors flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                      title="Explain the 8 Farmer Inquiries breakdown"
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{isMarathi ? '८ तपशील' : '8 Questions'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenRoute(pick.option)}
                      className="py-1.5 px-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-medium transition-colors flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                      title="Calculate Google Maps driving route & freight"
                    >
                      <Navigation className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{isMarathi ? 'मार्ग' : 'Route'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Chat Assistant Toggle & Drawer */}
      <div className="border border-slate-700/80 rounded-xl bg-slate-800/70 overflow-hidden">
        <button
          type="button"
          onClick={() => setChatOpen(!chatOpen)}
          className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <div className="p-1 rounded-md bg-emerald-500/20 text-emerald-300">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">
                Chat with Net-Realisation Assistant (मराठी / English)
              </span>
              <span className="text-[11px] text-slate-400">
                Ask specific questions about deductions, payment delays, or weather protection
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
            <span>{chatOpen ? 'Hide Chat' : 'Open Chat'}</span>
            {chatOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {chatOpen && (
          <div className="p-4 border-t border-slate-700/80 space-y-4 animate-in fade-in duration-200">
            {/* Quick Prompt Chips */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin text-xs">
              <button
                type="button"
                onClick={() => handleSendMessage('Which option sells my crop fastest without rotting?')}
                className="px-3 py-1.5 rounded-full bg-slate-700/80 hover:bg-slate-700 text-slate-200 whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer text-[11px]"
              >
                <span>⚡ How to sell within 24h & avoid rotting?</span>
              </button>

              <button
                type="button"
                onClick={() => handleSendMessage('Compare net money between top options')}
                className="px-3 py-1.5 rounded-full bg-slate-700/80 hover:bg-slate-700 text-slate-200 whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer text-[11px]"
              >
                <span>💰 Compare Top 3 in-pocket net payouts</span>
              </button>

              <button
                type="button"
                onClick={() => handleSendMessage('What about the rain risk for transit today?')}
                className="px-3 py-1.5 rounded-full bg-slate-700/80 hover:bg-slate-700 text-slate-200 whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer text-[11px]"
              >
                <span>🌧️ Is today safe for transit?</span>
              </button>

              <button
                type="button"
                onClick={() => handleSendMessage('कांदा लवकर विकून जास्तीत जास्त पैसे कसे मिळतील?')}
                className="px-3 py-1.5 rounded-full bg-slate-700/80 hover:bg-slate-700 text-slate-200 whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer text-[11px]"
              >
                <span>मराठी: जास्तीत जास्त पैसे कसे मिळतील?</span>
              </button>
            </div>

            {/* Chat History Box */}
            <div className="max-h-60 overflow-y-auto space-y-3 p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex items-start gap-2.5 ${
                    m.sender === 'user' ? 'flex-row-reverse' : ''
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold ${
                      m.sender === 'user' ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-emerald-400'
                    }`}
                  >
                    {m.sender === 'user' ? 'You' : <Bot className="w-3.5 h-3.5" />}
                  </div>

                  <div
                    className={`p-3 rounded-xl max-w-[85%] whitespace-pre-line leading-relaxed ${
                      m.sender === 'user'
                        ? 'bg-emerald-700 text-white rounded-tr-none'
                        : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700/80'
                    }`}
                  >
                    {m.text}

                    {m.suggestedAction && (
                      <div className="mt-2.5 pt-2 border-t border-slate-700/60">
                        <button
                          type="button"
                          onClick={() => onSelectOption(m.suggestedAction!.optionId)}
                          className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1"
                        >
                          <span>{m.suggestedAction.label}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    <span className="block text-[9px] text-slate-400 mt-1 text-right">
                      {m.timestamp}
                    </span>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center gap-2 text-slate-400 text-xs italic">
                  <div className="w-3.5 h-3.5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                  <span>Assistant is analyzing deductions and weather...</span>
                </div>
              )}
            </div>

            {/* Input Form & Image 1 Voice Visualizer */}
            {isListening ? (
              <div className="flex flex-col gap-2 w-full">
                <div className="flex items-center justify-between w-full h-14 px-4 py-2 bg-slate-900 border border-indigo-500/40 rounded-2xl shadow-xl shadow-indigo-950/50">
                  {/* Waveform dots and glowing capsules exactly matching Image 1 */}
                  <div className="flex items-center gap-1.5 flex-1 overflow-hidden justify-center px-2">
                    {/* Left fading dots */}
                    <span className="w-1 h-1 rounded-full bg-slate-700/50" />
                    <span className="w-1 h-1 rounded-full bg-slate-700/70" />
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-900/80" />
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-700/80" />
                    <span className="w-2 h-2 rounded-full bg-indigo-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />

                    {/* Center glowing pills with purple-blue gradient */}
                    {waveAmplitudes.map((amp, idx) => (
                      <span
                        key={idx}
                        className="w-2 rounded-full bg-gradient-to-t from-blue-500 via-indigo-400 to-purple-400 transition-all duration-75 shadow-sm shadow-purple-500/50"
                        style={{
                          height: `${amp}px`,
                          opacity: 0.85 + Math.random() * 0.15,
                        }}
                      />
                    ))}

                    {/* Right fading dots */}
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                    <span className="w-2 h-2 rounded-full bg-indigo-500/80" />
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-700/80" />
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-900/80" />
                    <span className="w-1 h-1 rounded-full bg-slate-700/70" />
                    <span className="w-1 h-1 rounded-full bg-slate-700/50" />
                  </div>

                  {/* Buttons on right: Stop & Send matching Image 1 */}
                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    <button
                      type="button"
                      onClick={stopVoiceInput}
                      title={language === 'mr' ? 'थांबवा (Stop)' : 'Stop recording'}
                      className="w-8 h-8 rounded-full bg-slate-700/90 hover:bg-slate-600 flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-95"
                    >
                      <span className="w-2.5 h-2.5 bg-white rounded-xs" />
                    </button>

                    <button
                      type="button"
                      onClick={handleSendVoiceQuery}
                      title={language === 'mr' ? 'पाठवा (Send)' : 'Send voice query'}
                      className="w-8 h-8 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center transition-all cursor-pointer shadow-md shadow-blue-500/40 active:scale-95"
                    >
                      <ArrowUp className="w-4 h-4 text-white stroke-[2.5]" />
                    </button>
                  </div>
                </div>

                {voiceTranscript ? (
                  <div className="text-[11px] text-indigo-300 font-medium px-3 italic truncate flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>"{voiceTranscript}"</span>
                  </div>
                ) : (
                  <div className="text-[10px] text-slate-400 text-center italic">
                    {language === 'mr'
                      ? '🎙️ बोला... (उदा. "कांदा आज विकू की साठवू?", "मुंबईला गाडी पाठवणे सुरक्षित आहे का?")'
                      : '🎙️ Listening... (e.g. "Should I sell or store?", "Is transit safe today?")'}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={inputQuery}
                    onChange={(e) => setInputQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSendMessage();
                    }}
                    placeholder={
                      language === 'mr'
                        ? 'रोकड, वाहतूक किंवा खरेदीदारांबद्दल विचारा (मराठी/English)...'
                        : 'Ask about fast cash, deductions, transit risk or buyers (मराठी/English)...'
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-3.5 pr-10 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                  />

                  <button
                    type="button"
                    onClick={startVoiceInput}
                    title={language === 'mr' ? 'आवाजाने विचारा (Voice)' : 'Speak via Voice'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-emerald-400 hover:text-white hover:bg-emerald-600/40 transition-colors cursor-pointer"
                  >
                    <Mic className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleSendMessage()}
                  disabled={!inputQuery.trim() || isTyping}
                  className="px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <span>{language === 'mr' ? 'विचारा' : 'Ask'}</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* AI Weather Advisory Simple Explanation Modal */}
      {showAiAdvisoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/80 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-emerald-500/40 text-white rounded-3xl p-5 sm:p-6 max-w-lg w-full shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-700/80 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                  <Sparkles className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">
                    {isMarathi ? 'हवामान व वाहतूक सुरक्षा AI सल्ला' : 'AI Transit Weather Explanation'}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {lot.crop} ({lot.variety}) • {lot.district}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowAiAdvisoryModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {aiAdvisoryLoading ? (
              <div className="py-8 flex flex-col items-center justify-center gap-3 text-center">
                <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs text-slate-300 font-medium">
                  {isMarathi
                    ? 'AI द्वारे सोप्या भाषेत माहिती तयार केली जात आहे...'
                    : 'AI generating simple farmer-friendly explanation...'}
                </p>
              </div>
            ) : aiAdvisoryResult ? (
              <div className="space-y-4 text-xs">
                {/* Simple summary banner */}
                <div className="p-3.5 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-100 flex items-start justify-between gap-3">
                  <p className="leading-relaxed text-xs">
                    {aiAdvisoryResult.simpleExplanation}
                  </p>
                  <div className="shrink-0 text-center bg-emerald-900/80 px-2.5 py-1.5 rounded-xl border border-emerald-500/50">
                    <span className="text-[9px] uppercase font-bold text-emerald-300 block">
                      {isMarathi ? 'सुरक्षितता' : 'Safety'}
                    </span>
                    <span className="text-sm font-bold text-emerald-200">
                      {aiAdvisoryResult.safetyScore}/100
                    </span>
                  </div>
                </div>

                {/* Key points in simple bullets */}
                <div className="space-y-2">
                  <span className="font-bold text-slate-300 text-[11px] uppercase tracking-wider block">
                    {isMarathi ? '📌 शेतकऱ्यांसाठी ३ महत्त्वाचे मुद्दे:' : '📌 3 Key Practical Points:'}
                  </span>
                  <div className="space-y-2">
                    {aiAdvisoryResult.keyPoints.map((pt, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/80 text-slate-200"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span className="leading-relaxed text-[11px]">{pt}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Clear actionable recommendation */}
                <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/40 text-amber-200 flex items-start gap-2">
                  <Zap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div className="leading-snug">
                    <span className="font-bold text-amber-300 block text-xs">
                      {isMarathi ? 'सल्ला / कृती:' : 'Recommended Action:'}
                    </span>
                    <span className="text-[11px] mt-0.5 block">{aiAdvisoryResult.recommendedAction}</span>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowAiAdvisoryModal(false)}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-colors cursor-pointer"
                  >
                    {isMarathi ? 'समजले (Close)' : 'Got It (Close)'}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Buyer Negotiation Live Modal */}
      {negotiatingOption && (
        <BuyerNegotiationModal
          isOpen={Boolean(negotiatingOption)}
          onClose={() => setNegotiatingOption(null)}
          lot={lot}
          option={negotiatingOption}
        />
      )}
    </div>
  );
};
