import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  Scale,
  PackageCheck,
  Search,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Clock,
  CheckCircle2,
  Warehouse,
  Truck,
  FileCheck2,
  Calendar,
  CloudSun,
  Building2,
  Briefcase,
  Store,
  MapPin,
  HelpCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import {
  fetchProduceLots,
  fetchDeals,
  fetchOffers,
  fetchRecommendations,
} from '../../services/api.js';
import { ProduceLot, TransactionDeal, DealOffer, NetRealisationOption } from '../../types.js';
import { StatCard } from '../common/StatCard.js';
import { Badge } from '../common/Badge.js';
import { ProvenanceBadge } from '../common/ProvenanceBadge.js';
import { LocalizedWeatherForecast } from './LocalizedWeatherForecast.js';
import { InfoHint } from '../common/InfoHint.js';
import { useLanguage } from '../../context/LanguageContext.js';

export const FarmerDashboard: React.FC = () => {
  const { user, setActiveTab, setAssistantModalOpen, weather } = useAuth();
  const { language } = useLanguage();
  const [lots, setLots] = useState<ProduceLot[]>([]);
  const [deals, setDeals] = useState<TransactionDeal[]>([]);
  const [offers, setOffers] = useState<DealOffer[]>([]);
  const [recommendations, setRecommendations] = useState<NetRealisationOption[]>([]);
  const [topRecommendation, setTopRecommendation] = useState<NetRealisationOption | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const farmerId = user?.id || 'user-farmer-1';
        const [lotsData, dealsData, offersData] = await Promise.all([
          fetchProduceLots(farmerId),
          fetchDeals(farmerId),
          fetchOffers(farmerId),
        ]);
        setLots(lotsData);
        setDeals(dealsData);
        setOffers(offersData);

        if (lotsData.length > 0) {
          const recData = await fetchRecommendations(lotsData[0].id);
          const recs = recData.options || [];
          setRecommendations(recs);
          if (recs.length > 0) {
            setTopRecommendation(recs[0]);
          }
        }
      } catch (err) {
        console.error('Farmer dashboard data error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user?.id]);

  const activeLotCount = lots.filter((l) => l.status === 'AVAILABLE' || l.status === 'MATCHED').length;
  const pendingOffersCount = offers.filter((o) => o.status === 'PENDING').length;
  const totalPaymentConfirmed = deals
    .filter((d) => d.payment.status === 'PAYMENT_CONFIRMED')
    .reduce((acc, d) => acc + d.totalDealAmount, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Welcome Banner with Farmer Identity & Agromet Advisory */}
      <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-emerald-900 rounded-2xl text-white p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="bg-emerald-600/60 border border-emerald-400/30 text-emerald-100 text-xs font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-200" />
                {user?.verified
                  ? language === 'mr' ? 'प्रोफाइल तपासली' : 'Profile verified'
                  : language === 'mr' ? 'तपासणी बाकी' : 'Verification pending'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif tracking-tight text-white">
              {language === 'mr' ? 'नमस्कार' : 'Good morning'}, {user?.name || 'Ramesh Patil'}!
            </h1>
            <p className="hidden sm:block text-emerald-100/90 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              {language === 'mr' ? 'आजच्या विक्रीसाठी तुमचा सोपा आराखडा.' : "Here is your selling plan for today."}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setAssistantModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-white text-emerald-900 hover:bg-emerald-50 text-xs font-bold transition-all shadow-sm flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>{language === 'mr' ? 'किसानसेतू सहाय्यक' : 'KisanSetu Assistant'}</span>
            </button>
            <button
              onClick={() => setActiveTab('lots')}
              className="px-4 py-2.5 rounded-xl bg-emerald-600/80 hover:bg-emerald-600 border border-emerald-400/40 text-white text-xs font-bold transition-all shadow-sm"
            >
              {language === 'mr' ? '+ शेतमाल जोडा' : '+ Add produce lot'}
            </button>
          </div>
        </div>

        {/* Weather advisory bar embedded in banner */}
        {weather && (
          <div className="mt-5 pt-4 border-t border-emerald-600/60 flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-100">
            <div className="flex items-center gap-2">
              <CloudSun className="w-4 h-4 text-amber-300 shrink-0" />
              <span className="font-semibold">{weather.location}:</span>
              <span>{weather.temperatureC}°C, {weather.condition}</span>
              <span className="text-emerald-300 font-mono">(Rain risk: {weather.precipitationRiskPct}%)</span>
            </div>
            <div className="text-[11px] text-emerald-200 truncate max-w-xl">
              🌾 <span className="font-medium">Weather note:</span> {weather.agrometAdvisory}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <button onClick={() => setActiveTab('lots')} className="rounded-xl bg-emerald-700 px-3 py-3 text-left text-xs font-bold text-white shadow-sm hover:bg-emerald-800">
          <PackageCheck className="mb-1 h-4 w-4" />
          {language === 'mr' ? 'शेतमाल जोडा' : 'Add produce'}
        </button>
        <button onClick={() => setActiveTab('net-realisation')} className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3 text-left text-xs font-bold text-emerald-900 hover:bg-emerald-100">
          <Scale className="mb-1 h-4 w-4" />
          {language === 'mr' ? 'सर्वोत्तम पर्याय' : 'Best selling option'}
        </button>
        <button onClick={() => setActiveTab('offers')} className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-left text-xs font-bold text-slate-800 hover:border-emerald-300">
          <Search className="mb-1 h-4 w-4 text-emerald-700" />
          {language === 'mr' ? 'खरेदीदार प्रस्ताव' : 'Buyer offers'}
        </button>
        <button onClick={() => setActiveTab('deals')} className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-left text-xs font-bold text-slate-800 hover:border-emerald-300">
          <FileCheck2 className="mb-1 h-4 w-4 text-emerald-700" />
          {language === 'mr' ? 'माझा सौदा' : 'Track my deal'}
        </button>
      </div>

      {/* 4 Simple Selling Steps Guide for Farmers */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
              ४
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-slate-900 font-serif">
                  शेतमाल विक्रीचा सोपा मार्ग
                </h2>
                <InfoHint title="अधिक माहिती">या पाच पायऱ्यांमधून शेतमाल विक्रीची प्रक्रिया पूर्ण करा.</InfoHint>
              </div>
              <p className="hidden sm:block text-xs text-slate-500">
                कोणत्याही संभ्रमाशिवाय, एका पाठोपाठ एक पायरी पूर्ण करा
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAssistantModalOpen(true)}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>काही समजत नाही? AI सहायकाला विचारा</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {/* Step 1 */}
          <div
            onClick={() => setActiveTab('market')}
            className="p-4 rounded-xl bg-slate-50/80 hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-300 transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  पायरी १ (Step 1)
                </span>
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
              <h3 className="font-bold text-xs sm:text-sm text-slate-900 mb-1">
                आजचे बाजारभाव व हवामान
              </h3>
              <p className="dashboard-step-description text-[11px] text-slate-600 leading-relaxed">
                महाराष्ट्र एपीएमसीचे आजचे थेट दर, सरकारी हमीभाव (MSP) व पावसाचा अंदाज तपासा.
              </p>
            </div>
            <div className="mt-3 text-xs font-bold text-emerald-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
              <span>बाजारभाव बघा</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Step 2 */}
          <div
            onClick={() => setActiveTab('net-realisation')}
            className="p-4 rounded-xl bg-emerald-50/60 hover:bg-emerald-50 border border-emerald-300 transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-700 text-white">
                  पायरी २ (Step 2)
                </span>
                <Scale className="w-4 h-4 text-emerald-700" />
              </div>
              <h3 className="font-bold text-xs sm:text-sm text-slate-900 mb-1">
                कुठे जास्त नफा मिळेल?
              </h3>
              <p className="dashboard-step-description text-[11px] text-slate-600 leading-relaxed">
                वाहतूक, कमिशन व वजन वजा जाता प्रत्यक्ष हातात येणारा निव्वळ नफा (Top 3 पर्याय) तपासा.
              </p>
            </div>
            <div className="mt-3 text-xs font-bold text-emerald-800 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
              <span>नफा तुलना बघा</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Step 3 */}
          <div
            onClick={() => setActiveTab('lots')}
            className="p-4 rounded-xl bg-slate-50/80 hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-300 transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  पायरी ३ (Step 3)
                </span>
                <PackageCheck className="w-4 h-4 text-emerald-600" />
              </div>
              <h3 className="font-bold text-xs sm:text-sm text-slate-900 mb-1">
                शेतमाल विक्री व खरेदीदार
              </h3>
              <p className="dashboard-step-description text-[11px] text-slate-600 leading-relaxed">
                आपल्या शेतमालाची नोंद करा आणि थेट सत्यापित संस्थात्मक खरेदीदारांकडून बोली मिळवा.
              </p>
            </div>
            <div className="mt-3 text-xs font-bold text-emerald-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
              <span>शेतमाल जोडा</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Step 4 */}
          <div
            onClick={() => setActiveTab('deals')}
            className="p-4 rounded-xl bg-slate-50/80 hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-300 transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  पायरी ४ (Step 4)
                </span>
                <FileCheck2 className="w-4 h-4 text-emerald-600" />
              </div>
              <h3 className="font-bold text-xs sm:text-sm text-slate-900 mb-1">
                सौदा व बँक पेमेंट
              </h3>
              <p className="dashboard-step-description text-[11px] text-slate-600 leading-relaxed">
                डिजिटल सौदा पक्का करा, भौतिक तपासणी पूर्ण करा आणि बँक पेमेंटची नोंद करा.
              </p>
            </div>
            <div className="mt-3 text-xs font-bold text-emerald-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
              <span>सौदा व पेमेंट तपासा</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Step 5: KisanSetu Transport */}
          <div
            onClick={() => setActiveTab('transport-hub')}
            className="p-4 rounded-xl bg-amber-50/60 hover:bg-amber-50 border border-amber-300 transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-700 text-white">
                  पायरी ५ (Step 5)
                </span>
                <Truck className="w-4 h-4 text-amber-700" />
              </div>
              <h3 className="font-bold text-xs sm:text-sm text-slate-900 mb-1">
                किसानसेतू शेतमाल वाहतूक
              </h3>
              <p className="dashboard-step-description text-[11px] text-slate-600 leading-relaxed">
                शेतातून थेट पिकअपसाठी उपलब्ध चालक शोधा, गुगल नकाशे भाडे तपासा व ओटीपीने गाडी मार्गस्थ करा.
              </p>
            </div>
            <div className="mt-3 text-xs font-bold text-amber-800 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
              <span>वाहतूक बुक करा</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </div>

      {/* Localized Weather Forecast & Agromet Harvest/Transport Planner */}
      <LocalizedWeatherForecast />

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Active Produce Lots"
          value={`${lots.length} Lots`}
          subvalue="125 Quintals"
          icon={PackageCheck}
          badgeText="Verified Assay"
          badgeVariant="emerald"
        />
        <StatCard
          label="Top Net Realisation"
          value={topRecommendation ? `₹${topRecommendation.netRealisationPerQtl}/Qtl` : '₹2,350/Qtl'}
          subvalue={topRecommendation ? `via ${topRecommendation.buyerOrMarketName.split(' ')[0]}` : 'Direct Buyer'}
          icon={Scale}
          trend={{ direction: 'up', text: '+₹115 over local mandi net' }}
        />
        <StatCard
          label="Pending Purchase Offers"
          value={`${pendingOffersCount} Active`}
          subvalue="Formal buyer quotes"
          icon={Search}
          badgeText="Immediate Action"
          badgeVariant="amber"
        />
        <StatCard
          label="Payment Confirmed"
          value={`₹${totalPaymentConfirmed.toLocaleString()}`}
          subvalue="Normal bank payment record"
          icon={ShieldCheck}
          badgeText="Zero Payment Risk"
          badgeVariant="blue"
        />
      </div>

      {/* Core Net Realisation Spotlight Card */}
      {topRecommendation && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                  ★ Ranked #1 Top Net Realisation Opportunity
                </span>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs text-slate-500 font-medium">
                  Lot: {lots[0]?.crop || 'Onion'} ({lots[0]?.variety || 'Red'}) • {lots[0]?.quantityQuintals || 50} Quintals • {lots[0]?.grade || 'Grade A'}
                </span>
              </div>
              <h2 className="text-lg font-bold text-slate-900 font-serif">
                Why {topRecommendation.buyerOrMarketName} gives ₹{topRecommendation.netRealisationPerQtl}/Qtl net
              </h2>
            </div>

            <button
              onClick={() => setActiveTab('net-realisation')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 transition-colors"
            >
              <span>View Full Comparison Matrix ({recommendations.length} Options)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">
                Agreed Gross Offer
              </span>
              <div className="text-xl font-bold text-slate-800 font-mono">
                ₹{topRecommendation.grossPricePerQtl}
                <span className="text-xs text-slate-500 font-normal"> /Qtl</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                {topRecommendation.channelName}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">
                Transport Freight
              </span>
              <div className="text-xl font-bold text-emerald-700 font-mono">
                ₹{topRecommendation.deductions.transportCostPerQtl}
                <span className="text-xs text-emerald-600 font-normal">
                  {topRecommendation.deductions.transportCostPerQtl === 0 ? ' (Buyer Paid)' : ' /Qtl'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                {topRecommendation.distanceKm} km transit ({topRecommendation.answers?.transitHours || Math.round(topRecommendation.distanceKm / 40)} hrs)
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">
                Mandi Fees & Deductions
              </span>
              <div className="text-xl font-bold text-emerald-700 font-mono">
                {topRecommendation.deductions.mandiCessAndHandlingPerQtl === 0 ? (
                  <span>₹0 <span className="text-xs text-emerald-600 font-normal">(Exempt)</span></span>
                ) : (
                  <span className="text-rose-700">-₹{topRecommendation.deductions.mandiCessAndHandlingPerQtl}</span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                {topRecommendation.channelType === 'DIRECT_BUYER' ? 'Direct purchase exempt from APMC cess' : 'APMC cess + handling'}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200">
              <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-800 block mb-1">
                Real Net in Bank
              </span>
              <div className="text-2xl font-bold text-emerald-800 font-serif">
                ₹{topRecommendation.netRealisationPerQtl}
                <span className="text-xs font-normal"> /Qtl</span>
              </div>
              <p className="text-[11px] text-emerald-700 font-medium mt-1">
                Total Payout: ₹{topRecommendation.totalNetRealisation.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5 text-xs text-slate-600">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
            <div className="space-y-0.5">
              <span className="font-bold text-slate-800">Recommendation Engine Determination: </span>
              <span>{topRecommendation.answers?.why || topRecommendation.reasons[0]}</span>
            </div>
          </div>

          {/* Ranked Selling Opportunities Multi-Option Table */}
          {recommendations.length > 1 && (
            <div className="pt-2">
              <div className="flex items-center justify-between pb-2">
                <div className="flex items-center gap-2">
                  <Scale className="w-4 h-4 text-slate-700" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Selling options ({recommendations.length})
                  </span>
                </div>
                <InfoHint title="How this is calculated">
                  Options compare expected selling price after estimated transport, market charges and storage costs.
                </InfoHint>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3 font-bold w-14">Rank</th>
                      <th className="py-2.5 px-3 font-bold">Avenue / Buyer / Mandi</th>
                      <th className="py-2.5 px-3 font-bold">Channel</th>
                      <th className="py-2.5 px-3 font-bold">Distance</th>
                      <th className="py-2.5 px-3 font-bold">Gross Offer</th>
                      <th className="py-2.5 px-3 font-bold">Deductions</th>
                      <th className="py-2.5 px-3 font-bold text-emerald-800">Net / Qtl</th>
                      <th className="py-2.5 px-3 font-bold text-emerald-900">Total Net</th>
                      <th className="py-2.5 px-3 font-bold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {recommendations.slice(0, 5).map((opt) => {
                      const totalDed =
                        opt.deductions.transportCostPerQtl +
                        opt.deductions.mandiCessAndHandlingPerQtl +
                        opt.deductions.storageCostPerQtl +
                        opt.deductions.commissionOrPlatformFeePerQtl;

                      return (
                        <tr
                          key={opt.id}
                          className={
                            opt.rank === 1
                              ? 'bg-emerald-50/40 font-semibold'
                              : 'hover:bg-slate-50 transition-colors'
                          }
                        >
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                opt.rank === 1
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              #{opt.rank}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-sans font-medium text-slate-900">
                            {opt.buyerOrMarketName}
                          </td>
                          <td className="py-2.5 px-3 font-sans text-slate-500 text-[11px]">
                            {opt.channelType === 'DIRECT_BUYER'
                              ? 'Direct Buyer'
                              : opt.channelType === 'APMC_MANDI'
                              ? 'APMC Yard'
                              : opt.channelType === 'FPO_AGGREGATION'
                              ? 'FPO Pooling'
                              : 'Warehouse 30D'}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600">{opt.distanceKm} km</td>
                          <td className="py-2.5 px-3 font-bold text-slate-800">
                            ₹{opt.grossPricePerQtl}
                          </td>
                          <td
                            className={`py-2.5 px-3 ${
                              totalDed === 0 ? 'text-emerald-700 font-bold' : 'text-rose-700'
                            }`}
                          >
                            {totalDed === 0 ? '₹0' : `-₹${totalDed}`}
                          </td>
                          <td className="py-2.5 px-3 font-bold text-emerald-800 text-sm">
                            ₹{opt.netRealisationPerQtl}
                          </td>
                          <td className="py-2.5 px-3 font-bold text-emerald-900 font-sans">
                            ₹{opt.totalNetRealisation.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right font-sans">
                            <button
                              onClick={() => setActiveTab('net-realisation')}
                              className="text-[11px] text-emerald-700 hover:text-emerald-800 font-bold"
                            >
                              Compare →
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="pt-3 text-center">
                <button
                  onClick={() => setActiveTab('net-realisation')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline"
                >
                  <span>Explore all {recommendations.length} evaluated options in Net Realisation Matrix</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Two Column Section: Produce Lots & Active Deals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lots Overview */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-base text-slate-900 font-serif">My Produce Lots</h3>
              <p className="text-xs text-slate-500">Your listed produce</p>
            </div>
            <button
              onClick={() => setActiveTab('lots')}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800"
            >
              View All ({lots.length}) →
            </button>
          </div>

          <div className="space-y-3 mt-4">
            {lots.slice(0, 3).map((lot) => (
              <div
                key={lot.id}
                className="p-4 rounded-xl border border-slate-200/80 hover:border-slate-300 transition-all bg-white flex items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">{lot.crop}</span>
                    <Badge variant="emerald" size="sm">
                      {lot.grade}
                    </Badge>
                    <span className="text-xs text-slate-500 font-mono">
                      {lot.quantityQuintals} Quintals
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {lot.variety} • Moisture: {lot.moisturePercentage}% • {lot.packagingType}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    📍 {lot.village}, {lot.taluka}, {lot.district}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs text-slate-400">Expected</div>
                  <div className="text-sm font-bold text-slate-800">₹{lot.expectedPricePerQtl}/Qtl</div>
                  <button
                    onClick={() => setActiveTab('matches')}
                    className="mt-1.5 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[11px] font-semibold transition-colors"
                  >
                    Find Buyers
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Deals & Payment State Tracking */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-base text-slate-900 font-serif">Deal Lifecycle Tracking</h3>
              <p className="text-xs text-slate-500">Track your sale and bank payment</p>
            </div>
            <button
              onClick={() => setActiveTab('deals')}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800"
            >
              Track Details ({deals.length}) →
            </button>
          </div>

          <div className="space-y-4 mt-4">
            {deals.slice(0, 2).map((deal) => (
              <div
                key={deal.id}
                className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-100/70 px-2 py-0.5 rounded">
                    {deal.dealNumber}
                  </span>
                  <Badge variant="blue" size="sm">
                    {deal.currentState.replace('_', ' ')}
                  </Badge>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-500">Buyer:</span>{' '}
                    <span className="font-semibold text-slate-800">{deal.buyerOrg}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Total:</span>{' '}
                    <span className="font-bold text-slate-900">₹{deal.totalDealAmount.toLocaleString()}</span>
                  </div>
                </div>

                {/* Mini State Progress Indicator */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>Assay & Offer</span>
                    <span>Inspection</span>
                    <span>Payment Confirmed</span>
                    <span>Delivered</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                      style={{
                        width:
                          deal.currentState === 'COMPLETED' || deal.currentState === 'DELIVERED'
                            ? '100%'
                            : deal.currentState === 'PAYMENT_ESCROW_INITIATED' ||
                              deal.currentState === 'DISPATCHED'
                            ? '75%'
                            : deal.currentState === 'VERIFICATION_PASSED' ||
                              deal.currentState === 'DEAL_CONFIRMED'
                            ? '50%'
                            : '25%',
                      }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 text-[11px] text-slate-500 border-t border-slate-200/60">
                  <span>Payment: {deal.payment.status}</span>
                  <span className="text-emerald-700 font-semibold cursor-pointer hover:underline" onClick={() => setActiveTab('deals')}>
                    Open Contract & Transition →
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
