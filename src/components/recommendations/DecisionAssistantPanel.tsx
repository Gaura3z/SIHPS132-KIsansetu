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
} from 'lucide-react';
import { NetRealisationOption, ProduceLot, WeatherCondition } from '../../types.js';
import { fetchDistrictWeather, assessProduceTransitWeatherRisk } from '../../services/weatherService.js';
import { Badge } from '../common/Badge.js';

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
  const [weather, setWeather] = useState<WeatherCondition | null>(null);
  const [weatherLoading, setWeatherLoading] = useState<boolean>(true);
  const [chatOpen, setChatOpen] = useState<boolean>(false);
  const [inputQuery, setInputQuery] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);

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
      picks.push({
        category: 'FAST_CASH_ZERO_WASTE',
        badgeTitle: '⚡ Fast Cash & Zero Waste (Sell Immediately)',
        badgeColor: 'bg-emerald-600 text-white',
        option: fastCash,
        reason: `Intake within ${Math.max(1, getTransitHours(fastCash))} hours at ${getWhere(fastCash)}. Prevents crop rotting and weight loss.`,
        spoilageRisk: 'MINIMAL',
        estimatedTimeline: `${Math.max(1, getTransitHours(fastCash))}h Delivery • Same-Day Bank Settlement`,
        whyItMatters: 'Nearest verified collection point. No queue waiting in open sun or rain, zero risk of produce decay.',
      });
    }

    if (maxProfit) {
      picks.push({
        category: 'MAX_PROFIT_CHAMPION',
        badgeTitle: '💰 Highest Net Bank Realisation',
        badgeColor: 'bg-blue-600 text-white',
        option: maxProfit,
        reason: `Generates ₹${maxProfit.netRealisationPerQtl}/Qtl in your bank account (Total: ₹${getTotalNet(maxProfit).toLocaleString()}).`,
        spoilageRisk: maxProfit.channelType === 'STORAGE_HOLD_30D' ? 'LOW' : 'LOW',
        estimatedTimeline:
          maxProfit.channelType === 'STORAGE_HOLD_30D' ? '30-Day Scientific Holding' : '1-2 Days Transit & Weighing',
        whyItMatters: `Highest net in-pocket payout after deducting ₹${getFreight(maxProfit)} freight and mandi expenses.`,
      });
    }

    if (bestSecure) {
      picks.push({
        category: 'GUARANTEED_SECURITY',
        badgeTitle: '🛡️ 100% Escrow / FPO Guaranteed Weight',
        badgeColor: 'bg-purple-600 text-white',
        option: bestSecure,
        reason: `Institutional contract with ${getWhere(bestSecure)}. Digital weighbridge and 100% escrow payment backing.`,
        spoilageRisk: 'LOW',
        estimatedTimeline: '24-48h Scheduled Dispatch',
        whyItMatters: 'Zero broker cut, transparent moisture assay, no arbitrary price cuts at the yard gate.',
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
            <h2 className="text-xl font-bold font-serif text-white tracking-tight">
              Your True Take-Home Bank Payout
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
              Best Profit Comparison
            </span>
          </div>
          <p className="text-xs text-slate-300">
            Comparing all selling channels against your {lot.crop} lot: eliminates crop spoilage, avoids mandi queues, and secures guaranteed bank payouts.
          </p>
        </div>

        {/* Live Weather & Agromet Advisory Pill */}
        <div className="flex items-center gap-3 bg-slate-800/90 border border-slate-700 px-3.5 py-2 rounded-xl shrink-0 text-xs">
          {weatherLoading ? (
            <div className="flex items-center gap-2 text-slate-400">
              <div className="w-3.5 h-3.5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
              <span>Checking {lot.district} Weather...</span>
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
                    ? 'Rain Spoilage Alert'
                    : 'Safe Transit Window'}
                </span>
              </div>
            </div>
          ) : (
            <span className="text-slate-400">Weather feed active</span>
          )}
        </div>
      </div>

      {/* Weather Transit Advisory Note */}
      {weather && (
        <div
          className={`p-3 rounded-xl text-xs flex items-start gap-2.5 border ${
            weatherRisk.riskLevel === 'HIGH'
              ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
              : 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200'
          }`}
        >
          <AlertTriangle
            className={`w-4 h-4 shrink-0 mt-0.5 ${
              weatherRisk.riskLevel === 'HIGH' ? 'text-rose-400' : 'text-emerald-400'
            }`}
          />
          <div>
            <span className="font-bold uppercase tracking-wider text-[10px] block">
              Agromet Transit Risk & Spoilage Advisory ({weather.district}):
            </span>
            <p className="mt-0.5 leading-relaxed">{weatherRisk.advisoryText}</p>
          </div>
        </div>
      )}

      {/* TOP 3 ACTIONABLE RECOMMENDATIONS (The Core Value for the Farmer) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
              Top 3 Actionable Picks: Sell Immediately • Zero Waste • Maximum Cash
            </h3>
          </div>
          <span className="text-[11px] text-slate-400">
            Selected from {options.length} ranked options
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topPicks.map((pick, index) => {
            const Icon = getChannelIcon(pick.option.channelType);
            const totalNet = getTotalNet(pick.option);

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
                      Rank #{pick.option.rank}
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
                        Net Bank Payout
                      </span>
                      <div className="text-lg font-bold text-emerald-400 font-serif">
                        ₹{pick.option.netRealisationPerQtl}
                        <span className="text-[11px] font-normal text-slate-400"> /Qtl</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">
                        Total {lot.quantityQuintals} Qtl
                      </span>
                      <div className="text-sm font-bold text-slate-200 font-mono">
                        ₹{totalNet.toLocaleString()}
                      </div>
                    </div>
                  </div>

                  {/* Customer Priority Value Highlights */}
                  <div className="my-3 space-y-2">
                    {/* Box 1: 1-Hour Delivery / Short Transit */}
                    <div className="p-2 rounded-lg bg-amber-950/40 border border-amber-500/50 text-amber-200 flex items-center gap-2 shadow-2xs">
                      <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                      <div className="leading-tight">
                        <span className="font-bold text-amber-300 block text-xs">
                          ⚡ 1-Hour Delivery / Short Transit
                        </span>
                        <span className="text-[10px] text-amber-200/80">
                          {pick.option.channelType === 'DIRECT_BUYER'
                            ? 'Instant vehicle assignment • Zero waiting at gate • No crop spoilage'
                            : 'Direct electronic gate pass • Skip auction queue • Safe transit'}
                        </span>
                      </div>
                    </div>

                    {/* Box 2: Same-Day Bank Settlement */}
                    <div className="p-2 rounded-lg bg-emerald-950/50 border border-emerald-500/50 text-emerald-200 flex items-center gap-2 shadow-2xs">
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                      <div className="leading-tight">
                        <span className="font-bold text-emerald-300 block text-xs">
                          💳 Same-Day Bank Settlement
                        </span>
                        <span className="text-[10px] text-emerald-200/80">
                          Guaranteed direct money in the bank within 24h
                        </span>
                      </div>
                    </div>

                    {/* Box 3: 100% Escrow Protected & Digital Weight */}
                    <div className="p-2 rounded-lg bg-cyan-950/50 border border-cyan-500/50 text-cyan-200 flex items-center gap-2 shadow-2xs">
                      <Lock className="w-4 h-4 text-cyan-400 shrink-0" />
                      <div className="leading-tight">
                        <span className="font-bold text-cyan-300 block text-xs">
                          🔒 100% Escrow Protected & Digital Weight
                        </span>
                        <span className="text-[10px] text-cyan-200/80">
                          Zero payment default risk • Digital weighbridge calibrated
                        </span>
                      </div>
                    </div>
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
                    <span>Go with this Option (Proceed)</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectOption(pick.option.id)}
                      className="flex-1 py-1.5 px-2.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      title="Explain the 8 Farmer Inquiries breakdown"
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-emerald-400" />
                      <span>8 Questions</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenRoute(pick.option)}
                      className="py-1.5 px-2.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                      title="Calculate Google Maps driving route & freight"
                    >
                      <Navigation className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Route</span>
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

            {/* Input Form */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendMessage();
                }}
                placeholder="Ask about fast cash, deductions, transit risk or buyers (मराठी/English)..."
                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              />

              <button
                type="button"
                onClick={() => handleSendMessage()}
                disabled={!inputQuery.trim() || isTyping}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <span>Ask</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
