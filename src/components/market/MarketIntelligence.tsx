import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  Filter,
  Calendar,
  Info,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Sparkles,
  Layers,
  Landmark,
  Navigation,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { fetchMandiData, fetchMarketTrends, fetchMspData } from '../../services/api.js';
import { MandiObservation, MarketTrendAnalysis, MspInformation, ProduceCrop } from '../../types.js';
import { ProvenanceBadge } from '../common/ProvenanceBadge.js';
import { Badge } from '../common/Badge.js';
import { GoogleRouteModal } from '../common/GoogleRouteModal.js';
import { getApmcCoordinates } from '../../utils/googleMapsLoader.js';

export const MarketIntelligence: React.FC = () => {
  const [mandiList, setMandiList] = useState<MandiObservation[]>([]);
  const [selectedCommodity, setSelectedCommodity] = useState<string>('Onion');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('Nashik');
  const [selectedMarket, setSelectedMarket] = useState<string>('Lasalgaon APMC');
  const [trendData, setTrendData] = useState<MarketTrendAnalysis | null>(null);
  const [mspRegistry, setMspRegistry] = useState<Record<string, MspInformation>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [showRouteModal, setShowRouteModal] = useState<boolean>(false);

  const commodities: ProduceCrop[] = ['Onion', 'Tomato', 'Soybean', 'Cotton', 'Pomegranate', 'Wheat', 'Gram/Chana'];
  const districts = ['Nashik', 'Pune', 'Latur', 'Jalgaon', 'Solapur', 'Amravati', 'Nagpur'];

  useEffect(() => {
    async function loadInitial() {
      setLoading(true);
      try {
        const [mandis, msps] = await Promise.all([
          fetchMandiData(),
          fetchMspData(),
        ]);
        setMandiList(mandis);
        setMspRegistry(msps);

        // Fetch initial trend
        const trend = await fetchMarketTrends('Onion', 'Lasalgaon APMC');
        setTrendData(trend);
      } catch (err) {
        console.error('Market intelligence error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadInitial();
  }, []);

  // Update filtered markets when commodity or district changes
  const filteredMandis = mandiList.filter(
    (m) =>
      (!selectedCommodity || m.commodity.toLowerCase() === selectedCommodity.toLowerCase()) &&
      (!selectedDistrict || m.district.toLowerCase() === selectedDistrict.toLowerCase())
  );

  const activeMandi =
    filteredMandis.find((m) => m.marketName === selectedMarket) ||
    filteredMandis[0] ||
    mandiList[0];

  const handleSelectMarket = async (marketName: string) => {
    setSelectedMarket(marketName);
    try {
      const trend = await fetchMarketTrends(selectedCommodity, marketName);
      setTrendData(trend);
    } catch (e) {
      console.warn('Trend fetch failed:', e);
    }
  };

  const currentMspInfo: MspInformation | undefined = mspRegistry[selectedCommodity];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header & Provenance */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold font-serif text-slate-900 tracking-tight">
              APMC Mandi Intelligence & Benchmarks
            </h1>
            <Badge variant="emerald" size="sm">
              Maharashtra Mandis
            </Badge>
          </div>
          <p className="text-xs text-slate-500">
            Cascading mandi rate observations, modal price history, and statutory procurement distinctions.
          </p>
        </div>

        <ProvenanceBadge
          source="DMI Agmarknet & MSAMB Daily Bulletin"
          date="19 Sep 2026"
        />
      </div>

      {/* Cascading Filter Selector Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Commodity Dropdown */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            1. Select Commodity
          </label>
          <select
            value={selectedCommodity}
            onChange={(e) => {
              setSelectedCommodity(e.target.value);
              fetchMarketTrends(e.target.value, selectedMarket).then(setTrendData).catch(() => {});
            }}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-emerald-600/30 transition-all"
          >
            {commodities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* District Dropdown */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            2. Select District
          </label>
          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-emerald-600/30 transition-all"
          >
            {districts.map((d) => (
              <option key={d} value={d}>
                {d} District
              </option>
            ))}
          </select>
        </div>

        {/* Market Dropdown */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            3. Select APMC Mandi
          </label>
          <select
            value={activeMandi?.marketName || ''}
            onChange={(e) => handleSelectMarket(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-emerald-600/30 transition-all"
          >
            {filteredMandis.length > 0 ? (
              filteredMandis.map((m) => (
                <option key={m.id} value={m.marketName}>
                  {m.marketName}
                </option>
              ))
            ) : (
              <option value="">No reported APMCs in {selectedDistrict}</option>
            )}
          </select>
        </div>
      </div>

      {/* Active APMC Price Card (Min, Modal, Max clearly labeled in ₹/Quintal) */}
      {activeMandi && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-lg text-slate-900 font-serif">
                  {activeMandi.marketName}
                </span>
                <span className="text-xs text-slate-500 font-medium">({activeMandi.district}, Maharashtra)</span>
                <Badge variant="emerald" size="sm">
                  {activeMandi.variety}
                </Badge>
              </div>
              <p className="text-xs text-slate-500">
                Grade: <span className="font-semibold text-slate-700">{activeMandi.grade}</span> • Reported Daily Inflow: <span className="font-semibold text-slate-700">{activeMandi.arrivalsQuintals.toLocaleString()} Quintals</span>
              </p>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={() => setShowRouteModal(true)}
                className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                title="Calculate driving route and distance on Google Maps"
              >
                <Navigation className="w-3.5 h-3.5 text-emerald-600" />
                <span>Google Maps Route</span>
              </button>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">Provenance:</span>
                <span className="font-medium text-slate-700 bg-slate-100 px-2 py-1 rounded">
                  DMI Agmarknet Obs. {activeMandi.arrivalDate}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6">
            {/* Minimum Price */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block mb-1">
                Minimum Reported Price
              </span>
              <div className="text-2xl font-bold font-serif text-slate-700">
                ₹{activeMandi.minPrice}
                <span className="text-xs font-normal text-slate-500"> /Quintal</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Lower quality / high defect arrivals</p>
            </div>

            {/* Modal Price (Key Benchmark) */}
            <div className="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200 relative overflow-hidden">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-800">
                  Modal Price (Benchmark)
                </span>
                <span className="text-[10px] font-bold bg-emerald-200/80 text-emerald-900 px-1.5 py-0.2 rounded">
                  Most Common Traded
                </span>
              </div>
              <div className="text-3xl font-bold font-serif text-emerald-800">
                ₹{activeMandi.modalPrice}
                <span className="text-xs font-normal text-emerald-700"> /Quintal</span>
              </div>
              <p className="text-[11px] text-emerald-700 mt-1">
                Standard Fair Average Quality (FAQ) lot baseline
              </p>
            </div>

            {/* Maximum Price */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block mb-1">
                Maximum Reported Price
              </span>
              <div className="text-2xl font-bold font-serif text-slate-700">
                ₹{activeMandi.maxPrice}
                <span className="text-xs font-normal text-slate-500"> /Quintal</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Premium export grade / dry cured lots</p>
            </div>
          </div>
        </div>
      )}

      {/* 14-Day Historical Trend Chart (Recharts) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-base text-slate-900 font-serif">
              Modal Price & Arrival Volume Trend
            </h3>
            <p className="text-xs text-slate-500">
              Visualizing price movements and supply arrivals at {selectedMarket}
            </p>
          </div>

          {trendData && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">Trend Direction:</span>
              <span
                className={`font-bold px-2 py-0.5 rounded-full ${
                  trendData.trendDirection === 'RISING'
                    ? 'bg-emerald-100 text-emerald-800'
                    : trendData.trendDirection === 'FALLING'
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-slate-100 text-slate-800'
                }`}
              >
                {trendData.trendDirection} ({trendData.percentageChange7Days > 0 ? '+' : ''}
                {trendData.percentageChange7Days}%)
              </span>
            </div>
          )}
        </div>

        {/* Chart Rendering */}
        <div className="h-72 w-full">
          {trendData && trendData.historicalPoints && trendData.historicalPoints.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData.historicalPoints} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis
                  domain={['auto', 'auto']}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickFormatter={(val: number) => `₹${val}`}
                />
                <Tooltip
                  content={({ active, payload }: any) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-900 text-white text-xs p-3 rounded-xl shadow-xl border border-slate-700">
                          <p className="font-bold text-slate-200 mb-1">{data.date}</p>
                          <p className="text-emerald-400 font-bold">
                            Modal Price: ₹{data.modalPrice}/Qtl
                          </p>
                          <p className="text-slate-300">
                            Range: ₹{data.minPrice} - ₹{data.maxPrice}
                          </p>
                          <p className="text-slate-400 mt-1 text-[10px]">
                            Arrivals: {data.arrivals?.toLocaleString()} Quintals
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="modalPrice"
                  stroke="#059669"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#059669' }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-slate-400">
              Loading historical observations...
            </div>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
          <span>Source: Agmarknet Daily Time-Series Archives</span>
          <span>Observations recorded at 18:00 IST daily</span>
        </div>
      </div>

      {/* CRITICAL MANDATORY SECTION:
          Statutory MSP (CACP) vs PSS Procurement Floor (Buffer Stock) Legal Distinction */}
      <div className="bg-gradient-to-br from-amber-50/70 via-white to-amber-50/40 rounded-2xl border border-amber-200/90 p-6 shadow-xs">
        <div className="flex items-start gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-amber-100 text-amber-900 mt-0.5 shrink-0">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-amber-950 font-serif">
                Regulatory Distinction: Statutory MSP vs. PSS Procurement Floor
              </h3>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-amber-200/80 text-amber-900">
                SIH PS26132 Mandate
              </span>
            </div>
            <p className="text-xs text-amber-800/90 mt-1 leading-relaxed">
              In Indian agricultural law, not all crops have statutory MSPs. It is legally and operationally critical to distinguish between CACP Statutory MSP and Price Support Scheme (PSS) Buffer Procurement.
            </p>
          </div>
        </div>

        {/* Comparison Details for Active Commodity */}
        {currentMspInfo && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
            {/* Box 1: Statutory MSP */}
            <div className="p-4 rounded-xl bg-white border border-amber-200/70 shadow-2xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-900">
                  1. Statutory MSP (CACP Economic Benchmark)
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    currentMspInfo.statutoryCategory === 'STATUTORY_MSP_CACP'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {currentMspInfo.statutoryCategory === 'STATUTORY_MSP_CACP'
                    ? 'Statutory MSP Applicable'
                    : 'No Statutory MSP'}
                </span>
              </div>

              {currentMspInfo.statutoryCategory === 'STATUTORY_MSP_CACP' ? (
                <div>
                  <div className="text-2xl font-bold font-serif text-slate-900">
                    ₹{currentMspInfo.ratePerQtl}
                    <span className="text-xs font-normal text-slate-500"> /Quintal</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Cabinet Committee on Economic Affairs (CCEA) approved price for {currentMspInfo.commodity} ({currentMspInfo.effectiveYear}).
                  </p>
                </div>
              ) : (
                <div>
                  <div className="text-lg font-bold text-slate-700">None Approved by CCEA</div>
                  <p className="text-xs text-slate-600 mt-1">
                    Perishable horticultural crops like Onion and Tomato do not fall under the 23 CACP statutory crops. They operate under buffer procurement and export regulations.
                  </p>
                </div>
              )}
            </div>

            {/* Box 2: PSS Procurement Floor */}
            <div className="p-4 rounded-xl bg-white border border-amber-200/70 shadow-2xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-900">
                  2. PSS Procurement Floor (Buffer Stock)
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  {currentMspInfo.procurementStatus}
                </span>
              </div>

              <div>
                <div className="text-2xl font-bold font-serif text-slate-900">
                  {currentMspInfo.ratePerQtl ? `₹${currentMspInfo.ratePerQtl}` : 'Intervention Buffer'}{' '}
                  <span className="text-xs font-normal text-slate-500">/Quintal</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  Procuring Agency: <span className="font-semibold text-slate-800">{currentMspInfo.notifyingAgency}</span>
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Operated via Price Stabilization Fund (PSF) and NCCF / NAFED collection centers across Maharashtra.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="p-3 rounded-xl bg-amber-100/60 border border-amber-200 text-xs text-amber-950 flex items-start gap-2">
          <Info className="w-4 h-4 text-amber-800 mt-0.5 shrink-0" />
          <p>
            <span className="font-bold">Maharashtra Context:</span> for {selectedCommodity}:{' '}
            {currentMspInfo?.legalNote ||
              'Ensure physical assay parameters match FAQ specification before dispatching to state buffer procurement.'}
          </p>
        </div>
      </div>

      {/* Google Route Modal for APMC Mandi */}
      {showRouteModal && activeMandi && (
        <GoogleRouteModal
          isOpen={showRouteModal}
          onClose={() => setShowRouteModal(false)}
          origin={{
            name: 'Farmer Farmgate (Latur District)',
            lat: 18.4088,
            lng: 76.5604,
          }}
          destination={{
            name: `${activeMandi.marketName}, ${activeMandi.district}`,
            ...getApmcCoordinates(activeMandi.marketName),
          }}
          channelType="APMC_MANDI"
          channelName="APMC Physical Mandi"
          buyerOrMarketName={activeMandi.marketName}
          grossPrice={activeMandi.modalPrice}
        />
      )}
    </div>
  );
};
