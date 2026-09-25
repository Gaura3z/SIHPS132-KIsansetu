import React, { useEffect, useState } from 'react';
import {
  Building2,
  Layers,
  Users,
  PackageCheck,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  DollarSign,
  FileCheck2,
  Sparkles,
  Truck,
  Check,
} from 'lucide-react';
import { fetchProduceLots, fetchBuyerDemands, fetchAggregationBatches, createAggregationBatch } from '../../services/api.js';
import { AggregationBatch, BuyerDemand, ProduceLot } from '../../types.js';
import { StatCard } from '../common/StatCard.js';
import { Badge } from '../common/Badge.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { useAuth } from '../../context/AuthContext.js';

export const FpoDashboard: React.FC = () => {
  const { activeTab, setActiveTab, user } = useAuth();
  const { language, formatNumber } = useLanguage();
  const [lots, setLots] = useState<ProduceLot[]>([]);
  const [demands, setDemands] = useState<BuyerDemand[]>([]);
  const [pooledLots, setPooledLots] = useState<string[]>([]);
  const [poolSuccess, setPoolSuccess] = useState<string | null>(null);
  const [activeFpoTab, setActiveFpoTab] = useState<'POOLING' | 'BUYER_CONTRACTS'>('POOLING');
  const [batches, setBatches] = useState<AggregationBatch[]>([]);

  useEffect(() => {
    if (activeTab === 'fpo-demands') {
      setActiveFpoTab('BUYER_CONTRACTS');
    } else if (activeTab === 'aggregation' || activeTab === 'dashboard') {
      setActiveFpoTab('POOLING');
    }
  }, [activeTab]);

  useEffect(() => {
    Promise.all([fetchProduceLots(), fetchBuyerDemands(), fetchAggregationBatches(user?.id)])
      .then(([l, d, b]) => {
        setLots(l);
        setDemands(d);
        setBatches(b);
      })
      .catch(console.error);
  }, [user?.id]);

  const totalAggregatedQtl = lots.reduce((acc, l) => acc + l.quantityQuintals, 0);

  const togglePoolLot = (id: string) => {
    setPooledLots((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedTotalQtl = lots
    .filter((l) => pooledLots.includes(l.id))
    .reduce((acc, l) => acc + l.quantityQuintals, 0);

  const handleCreateCollectiveBatch = async () => {
    if (pooledLots.length === 0) return;
    try {
      const batch = await createAggregationBatch(pooledLots);
      setBatches((prev) => [batch, ...prev]);
      setLots((prev) => prev.filter((lot) => !pooledLots.includes(lot.id)));
      setPooledLots([]);
      setPoolSuccess(language === 'mr'
        ? `बॅच ${batch.id} मध्ये ${batch.totalQuantityQuintals} क्विंटल साठा कायमस्वरूपी नोंदवला.`
        : `Batch ${batch.id} persisted ${batch.totalQuantityQuintals} Qtl from ${batch.memberLots.length} member lots.`);
    } catch (error: any) {
      setPoolSuccess(error.message || 'Could not create the aggregation batch.');
    }
    setTimeout(() => setPoolSuccess(null), 5000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-900 to-indigo-800 text-white rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-indigo-700/60 border border-indigo-400/30 text-indigo-100 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                SFAC Registered FPC #MH-FPC-00912
              </span>
              <span className="text-xs text-indigo-200">
                {language === 'mr' ? '१,२४० सभासद शेतकरी' : '1,240 Smallholder Members'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif">
              {language === 'mr' ? 'सह्याद्री फार्मर प्रोड्युसर कंपनी एकत्रिकरण केंद्र' : 'Sahyadri Farmer Producer Co. Aggregation Portal'}
            </h1>
            <p className="text-xs sm:text-sm text-indigo-200 mt-1 max-w-2xl">
              {language === 'mr'
                ? 'अल्पभूधारक शेतकऱ्यांचा शेतमाल एकत्र करून संस्थात्मक खरेदीदार व निर्यातदारांसाठी मोठ्या प्रमाणावर पुरवठा करार करा.'
                : 'Consolidate smallholder member lots into standardized truckload batches for institutional buyers and export tenders.'}
            </p>
          </div>

          <button
            onClick={handleCreateCollectiveBatch}
            disabled={pooledLots.length === 0}
            className="px-5 py-2.5 rounded-xl bg-white text-indigo-900 disabled:opacity-40 hover:bg-indigo-50 text-xs font-bold transition-all shadow-sm flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Layers className="w-4 h-4 text-indigo-700" />
            <span>
              {language === 'mr'
                ? `निवडलेले लॉट एकत्र करा (${pooledLots.length})`
                : `Pool Selected Lots (${pooledLots.length})`}
            </span>
          </button>
        </div>
      </div>

      {poolSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{poolSuccess}</span>
        </div>
      )}

      {batches.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs">
          <h3 className="font-bold text-sm text-slate-900">Persisted aggregation batches</h3>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {batches.slice(0, 6).map((batch) => (
              <div key={batch.id} className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 text-xs">
                <div className="font-bold text-indigo-900">{batch.id}</div>
                <div className="text-slate-600 mt-1">{batch.crop} · {batch.grade} · {batch.totalQuantityQuintals} Qtl</div>
                <div className="text-emerald-700 font-semibold mt-1">{batch.memberLots.length} member lots · {batch.status}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label={language === 'mr' ? 'उपलब्ध सभासद शेतमाल' : 'Total Member Lots Available'}
          value={`${formatNumber(lots.length)} ${language === 'mr' ? 'लॉट' : 'Lots'}`}
          subvalue={`${formatNumber(totalAggregatedQtl)} ${language === 'mr' ? 'क्विंटल' : 'Quintals'}`}
          icon={PackageCheck}
          badgeText={language === 'mr' ? 'एकत्रिकरणासाठी तयार' : 'Ready to Pool'}
          badgeVariant="emerald"
        />
        <StatCard
          label={language === 'mr' ? 'सक्रिय संस्थात्मक खरेदीदार' : 'Active Institutional Demands'}
          value={`${formatNumber(demands.length)} ${language === 'mr' ? 'खरेदीदार' : 'Bulk Buyers'}`}
          subvalue={language === 'mr' ? 'प्रक्रिया उद्योग व निर्यातदार' : 'Processors & Exporters'}
          icon={Building2}
          badgeText={language === 'mr' ? 'थेट मागणी' : 'Immediate Dispatch'}
          badgeVariant="blue"
        />
        <StatCard
          label={language === 'mr' ? 'FPO एकत्रित सौदा प्रीमियम' : 'FPO Bargaining Premium'}
          value="+₹180/Qtl"
          subvalue={language === 'mr' ? 'वैयक्तिक बाजारभावापेक्षा अधिक' : 'Over individual mandi sale'}
          icon={TrendingUp}
          badgeText={language === 'mr' ? 'सामूहिक ताकद' : 'Collective Power'}
          badgeVariant="amber"
        />
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-slate-200 gap-4">
        <button
          onClick={() => {
            setActiveFpoTab('POOLING');
            setActiveTab('aggregation');
          }}
          className={`pb-3 text-xs font-bold border-b-2 cursor-pointer transition-colors ${
            activeFpoTab === 'POOLING'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          {language === 'mr' ? '१. शेतकरी लॉट एकत्रिकरण' : '1. Member Smallholder Lot Pooling'}
        </button>
        <button
          onClick={() => {
            setActiveFpoTab('BUYER_CONTRACTS');
            setActiveTab('fpo-demands');
          }}
          className={`pb-3 text-xs font-bold border-b-2 cursor-pointer transition-colors ${
            activeFpoTab === 'BUYER_CONTRACTS'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          {language === 'mr' ? '२. संस्थात्मक खरेदीदार करार' : '2. Institutional Demand Contracts'}
        </button>
      </div>

      {activeFpoTab === 'POOLING' ? (
        /* Member Lots Table */
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-base text-slate-900 font-serif">
                {language === 'mr'
                  ? 'एकत्रिकरणासाठी उपलब्ध सभासद शेतमाल (Member Lots)'
                  : 'Member Smallholder Lots Available for Aggregation'}
              </h3>
              <p className="text-xs text-slate-500">
                {language === 'mr'
                  ? 'सामूहिक पुरवठा करारासाठी शेतमाल निवडा.'
                  : 'Select lots to pool into collective supply contracts.'}
              </p>
            </div>
            <span className="text-xs font-semibold text-slate-600">
              {formatNumber(pooledLots.length)} {language === 'mr' ? 'लॉट निवडले' : 'Lots Selected'}{' '}
              ({formatNumber(selectedTotalQtl)} {language === 'mr' ? 'क्विंटल' : 'Qtl'})
            </span>
          </div>

          <div className="space-y-3">
            {lots.map((lot) => {
              const isSelected = pooledLots.includes(lot.id);
              return (
                <div
                  key={lot.id}
                  onClick={() => togglePoolLot(lot.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                    isSelected
                      ? 'bg-indigo-50/70 border-indigo-400 ring-2 ring-indigo-600/20'
                      : 'bg-white border-slate-200/80 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => {}}
                      className="w-4 h-4 text-indigo-600 rounded border-slate-300 pointer-events-none"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">{lot.crop}</span>
                        <Badge variant="emerald" size="sm">
                          {lot.grade}
                        </Badge>
                        <span className="text-xs text-slate-600 font-medium">
                          {language === 'mr' ? 'शेतकरी:' : 'Farmer:'} {lot.farmerName}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {lot.variety} • {lot.village}, {lot.district} • {language === 'mr' ? 'ओलावा:' : 'Moisture:'} {lot.moisturePercentage}%
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold text-slate-900">
                      {formatNumber(lot.quantityQuintals)} {language === 'mr' ? 'क्विंटल' : 'Quintals'}
                    </div>
                    <div className="text-xs text-emerald-700 font-semibold">
                      ₹{formatNumber(lot.expectedPricePerQtl)}/{language === 'mr' ? 'क्विंटल' : 'Qtl'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Buyer Demand Contracts */
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="font-bold text-base text-slate-900 font-serif">
              {language === 'mr'
                ? 'सक्रिय संस्थात्मक खरेदीदार मागणी (Active Demand Tenders)'
                : 'Active Institutional Demand Tenders'}
            </h3>
            <p className="text-xs text-slate-500">
              {language === 'mr'
                ? 'एफपीओ सामूहिक पुरवठ्यासाठी सत्यापित कॉर्पोरेट खरेदीदार व प्रक्रिया उद्योग.'
                : 'Verified corporate food processors and exporters sourcing full truckload volumes from FPOs.'}
            </p>
          </div>

          <div className="space-y-3">
            {demands.map((demand) => (
              <div
                key={demand.id}
                className="p-4 rounded-xl border border-slate-200/80 bg-white hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">{demand.buyerName}</span>
                    <Badge variant="blue" size="sm">
                      {demand.buyerType}
                    </Badge>
                    <span className="text-[10px] text-slate-500 font-mono">
                      GST: {demand.verifiedGst}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    {language === 'mr' ? 'मागणी:' : 'Looking for:'} <strong>{demand.crop}</strong> ({demand.variety}) • {language === 'mr' ? 'किमान प्रत:' : 'Min Grade:'} {demand.minGrade}
                  </p>
                  <p className="text-xs text-slate-500">
                    {language === 'mr' ? 'स्थान:' : 'Delivery Location:'} {demand.deliveryLocation?.name || 'Navi Mumbai Hub'}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-sm font-bold text-slate-900">
                    {formatNumber(demand.quantityRequiredQuintals)} {language === 'mr' ? 'क्विंटल आवश्यकता' : 'Qtl Required'}
                  </div>
                  <div className="text-xs text-emerald-700 font-bold">
                    ₹{formatNumber(demand.targetPricePerQtl)}/{language === 'mr' ? 'क्विंटल लक्ष्य भाव' : 'Qtl Target'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

