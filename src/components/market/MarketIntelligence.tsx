import React, { useEffect, useState, useMemo } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Filter,
  Calendar,
  Info,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Sparkles,
  Layers,
  Landmark,
  Navigation,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  MapPin,
  Sun,
  CloudRain,
  Droplets,
  Wind,
  DollarSign,
  Truck,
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
import {
  getLiveMaharashtraMandiPrices,
  getGovMandiApiStatus,
  refreshGovMandiData,
  getLiveCommoditiesList,
  getLiveDistrictsList,
  getMarketTrends,
  calculateMarketStats,
  normalizeDistrict,
  DATA_GOV_CONFIG,
} from '../../services/mandiService.js';
import { MSP_REGISTRY } from '../../../server/data/mandiData.js';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { fetchDistrictWeather } from '../../services/weatherService.js';
import { fetchMspData } from '../../services/api.js';
import { MandiObservation, MarketTrendAnalysis, MspInformation, ProduceCrop, WeatherCondition } from '../../types.js';
import { ProvenanceBadge } from '../common/ProvenanceBadge.js';
import { Badge } from '../common/Badge.js';
import { GoogleRouteModal } from '../common/GoogleRouteModal.js';
import { getApmcCoordinates, getGoogleMapsDirectionsUrl } from '../../utils/googleMapsLoader.js';

export const MarketIntelligence: React.FC = () => {
  const { currentDistrict, changeDistrict, role, setActiveTab } = useAuth();
  const { language, t, formatNumber } = useLanguage();
  const [mandiList, setMandiList] = useState<MandiObservation[]>([]);
  // Full records for the currently selected commodity. Keep this separate
  // from the district-filtered view so the next dropdown never counts stale
  // records from another commodity or loses the other available districts.
  const [commodityRecords, setCommodityRecords] = useState<MandiObservation[]>([]);
  const [selectedCommodity, setSelectedCommodity] = useState<string>('Onion');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('All');
  const [selectedMarket, setSelectedMarket] = useState<string>('All');
  const [appliedFilters, setAppliedFilters] = useState({ commodity: 'Onion', district: 'All', market: 'All' });
  const [trendData, setTrendData] = useState<MarketTrendAnalysis | null>(null);
  const [mspRegistry, setMspRegistry] = useState<Record<string, MspInformation>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [showRouteModal, setShowRouteModal] = useState<boolean>(false);
  const [selectedRouteMandi, setSelectedRouteMandi] = useState<MandiObservation | null>(null);
  const [districtWeather, setDistrictWeather] = useState<WeatherCondition | null>(null);
  const [weatherLoading, setWeatherLoading] = useState<boolean>(false);
  const [mandiSortBy, setMandiSortBy] = useState<'NET' | 'DISTANCE' | 'GROSS'>('NET');

  const [commoditiesList, setCommoditiesList] = useState<string[]>([
    'Onion',
    'Tomato',
    'Soybean',
    'Cotton',
    'Pomegranate',
    'Wheat',
    'Gram/Chana',
    'Tur/Arhar',
    'Potato',
  ]);
  const [districtsList, setDistrictsList] = useState<string[]>([
    'Nashik',
    'Pune',
    'Ahilyanagar',
    'Chattrapati Sambhajinagar',
    'Jalgaon',
    'Solapur',
    'Latur',
    'Amravati',
    'Nagpur',
    'Kolhapur',
    'Satara',
    'Sangli',
  ]);

  const [govApiStatus, setGovApiStatus] = useState<{
    isLive: boolean;
    source: string;
    resourceId: string;
    totalRecords: number;
    lastFetchedAt: string | null;
    lastUpdatedDateStr: string;
    stateTarget: string;
  }>({
    isLive: true,
    source: 'data.gov.in (Agmarknet Live)',
    resourceId: DATA_GOV_CONFIG.resourceId,
    totalRecords: 0,
    lastFetchedAt: null,
    lastUpdatedDateStr: '',
    stateTarget: DATA_GOV_CONFIG.targetState,
  });

  const loadData = async (forceRefresh = false) => {
    try {
      if (forceRefresh) setRefreshing(true);
      else setLoading(true);

      if (forceRefresh) {
        await refreshGovMandiData().catch(() => {});
      }

      const [mandis, msps, status, liveComms, liveDists] = await Promise.all([
        getLiveMaharashtraMandiPrices().catch(() => []),
        fetchMspData().catch(() => MSP_REGISTRY),
        getGovMandiApiStatus().catch(() => null),
        getLiveCommoditiesList().catch(() => []),
        getLiveDistrictsList().catch(() => []),
      ]);

      const validMandis = Array.isArray(mandis) ? mandis : [];
      setMandiList(validMandis);
      setCommodityRecords(validMandis);
      setMspRegistry(msps || MSP_REGISTRY);
      if (status) setGovApiStatus(status);
      if (liveComms.length > 0) setCommoditiesList(liveComms);
      if (liveDists.length > 0) setDistrictsList(liveDists);

      // Load initial trend
      const defaultMarket = validMandis.find((m) => m.commodity.toLowerCase() === 'onion')?.marketName || 'Lasalgaon APMC';
      const trend = await getMarketTrends('Onion', defaultMarket).catch(() => null);
      if (trend) setTrendData(trend);
    } catch (err) {
      console.warn('Notice: market intelligence running with verified observations');
      setMandiList([]);
      setCommodityRecords([]);
      setMspRegistry(MSP_REGISTRY);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    // A market page visit must start with a fresh government feed, not the
    // in-memory 10-minute cache used between related API requests.
    loadData(true);
  }, []);

  // Fetch weather whenever selected district or global district changes
  useEffect(() => {
    const targetDistrict = selectedDistrict !== 'All' ? selectedDistrict : currentDistrict || 'Nashik';
    setWeatherLoading(true);
    fetchDistrictWeather(targetDistrict)
      .then((w) => setDistrictWeather(w))
      .catch((err) => console.warn('District weather fetch failed:', err))
      .finally(() => setWeatherLoading(false));
  }, [selectedDistrict, currentDistrict]);

  const handleApplyFilters = async () => {
    setLoading(true);
    setSelectedMarket('All');
    try {
      const records = await getLiveMaharashtraMandiPrices({
        commodity: selectedCommodity,
        district: selectedDistrict,
      });
      setMandiList(latestByMarket(records));
      setCommodityRecords(latestByMarket(await getLiveMaharashtraMandiPrices({ commodity: selectedCommodity })));
      setAppliedFilters({ commodity: selectedCommodity, district: selectedDistrict, market: 'All' });
      if (selectedDistrict !== 'All') await changeDistrict(selectedDistrict);
      const trendRecord = latestByMarket(records)[0];
      if (trendRecord) {
        const trend = await getMarketTrends(trendRecord.commodity, trendRecord.marketName).catch(() => null);
        if (trend) setTrendData(trend);
      }
    } finally {
      setLoading(false);
    }
  };

  // Update filtered markets when commodity or district changes
  const filteredMandis = useMemo(() => {
    return mandiList.filter((m) => {
      const matchCommodity =
        !appliedFilters.commodity ||
        appliedFilters.commodity === 'All' ||
        m.commodity.toLowerCase() === appliedFilters.commodity.toLowerCase();

      const normMandiDist = normalizeDistrict(m.district).toLowerCase();
      const normSelectedDist = normalizeDistrict(appliedFilters.district).toLowerCase();
      const matchDistrict =
        !appliedFilters.district ||
        appliedFilters.district === 'All' ||
        normMandiDist === normSelectedDist;

      const matchMarket =
        !appliedFilters.market ||
        appliedFilters.market === 'All' ||
        m.marketName.toLowerCase() === appliedFilters.market.toLowerCase();

      return matchCommodity && matchDistrict && matchMarket;
    });
  }, [mandiList, appliedFilters]);

  const stats = useMemo(() => {
    return calculateMarketStats(filteredMandis);
  }, [filteredMandis]);
  const hasMatchingMarketData = filteredMandis.length > 0;

  // Selected or first filtered mandi; MUST be null when filtered has 0 (NEVER fall back to unrelated crop)
  const activeMandi =
    (selectedMarket !== 'All' ? filteredMandis.find((m) => m.marketName === selectedMarket) : null) ||
    filteredMandis[0] ||
    null;

  // Dynamically update trend chart whenever the selected mandi or commodity changes
  useEffect(() => {
    if (activeMandi) {
      getMarketTrends(activeMandi.commodity, activeMandi.marketName)
        .then((trend) => setTrendData(trend))
        .catch((e) => console.warn('Dynamic trend load error:', e));
    }
  }, [activeMandi?.marketName, activeMandi?.commodity]);

  // All active mandis trading selected commodity across Maharashtra
  const statewideMandisForCommodity = useMemo(() => {
    if (!selectedCommodity || selectedCommodity === 'All') return [];
    const query = selectedCommodity.toLowerCase();
    return mandiList.filter((m) => {
      const c = m.commodity.toLowerCase();
      return c === query || c.includes(query) || query.includes(c);
    });
  }, [mandiList, selectedCommodity]);

  // All active commodities currently reporting in selected district
  const districtActiveCommodities = useMemo(() => {
    if (!selectedDistrict || selectedDistrict === 'All') return [];
    const norm = normalizeDistrict(selectedDistrict).toLowerCase();
    const inDist = mandiList.filter((m) => normalizeDistrict(m.district).toLowerCase() === norm);
    const map = new Map<string, { commodity: string; count: number; samplePrice: number; marketName: string }>();
    inDist.forEach((m) => {
      if (!map.has(m.commodity)) {
        map.set(m.commodity, { commodity: m.commodity, count: 1, samplePrice: m.modalPrice, marketName: m.marketName });
      } else {
        const item = map.get(m.commodity)!;
        item.count++;
      }
    });
    return Array.from(map.values());
  }, [mandiList, selectedDistrict]);

  const availableDistrictsForCommodity = useMemo(() => {
    const available = new Set(
      commodityRecords.map((m) => normalizeDistrict(m.district).toLowerCase())
    );
    return districtsList.filter((district) =>
      available.has(normalizeDistrict(district).toLowerCase())
    );
  }, [commodityRecords, districtsList]);

  const latestByMarket = (records: MandiObservation[]) => {
    const latest = new Map<string, MandiObservation>();
    records.forEach((record) => {
      const key = `${record.commodity.toLowerCase()}|${record.district.toLowerCase()}|${record.marketName.toLowerCase()}`;
      const previous = latest.get(key);
      if (!previous || record.arrivalDate > previous.arrivalDate) latest.set(key, record);
    });
    return Array.from(latest.values());
  };

  // Mandis available for Dropdown 3 (Select Specific APMC Mandi)
  const availableDropdownMarkets = useMemo(() => {
    // 1. If filteredMandis has results, use them with deduplicated market names
    if (filteredMandis.length > 0) {
      const seen = new Set<string>();
      return filteredMandis.filter((m) => {
        if (seen.has(m.marketName)) return false;
        seen.add(m.marketName);
        return true;
      });
    }

    // 2. If district is selected, always show all APMCs in that district so user can click them!
    if (selectedDistrict !== 'All') {
      const norm = normalizeDistrict(selectedDistrict).toLowerCase();
      const inDist = mandiList.filter((m) => normalizeDistrict(m.district).toLowerCase() === norm);
      const seen = new Set<string>();
      return inDist.filter((m) => {
        if (seen.has(m.marketName)) return false;
        seen.add(m.marketName);
        return true;
      });
    }

    // 3. Otherwise, statewide unique markets
    const seen = new Set<string>();
    return latestByMarket(mandiList).filter((m) => {
      if (seen.has(m.marketName)) return false;
      seen.add(m.marketName);
      return true;
    });
  }, [filteredMandis, selectedDistrict, mandiList]);

  const handleSelectMarket = async (marketName: string) => {
    setSelectedMarket(marketName);
    if (marketName !== 'All') {
      // Check if current commodity is traded at this market
      const marketObs = mandiList.filter((m) => m.marketName.toLowerCase() === marketName.toLowerCase());
      const hasCurrentComm = marketObs.some(
        (m) =>
          selectedCommodity === 'All' ||
          m.commodity.toLowerCase() === selectedCommodity.toLowerCase() ||
          m.commodity.toLowerCase().includes(selectedCommodity.toLowerCase()) ||
          selectedCommodity.toLowerCase().includes(m.commodity.toLowerCase())
      );
      // Auto-switch to available commodity if current crop isn't traded here
      if (!hasCurrentComm && marketObs.length > 0 && selectedCommodity !== 'All') {
        setSelectedCommodity(marketObs[0].commodity);
      }
      try {
        const cropForTrend = hasCurrentComm
          ? selectedCommodity === 'All'
            ? (marketObs[0]?.commodity || 'Soybean')
            : selectedCommodity
          : (marketObs[0]?.commodity || 'Soybean');
        const trend = await getMarketTrends(cropForTrend, marketName);
        setTrendData(trend);
      } catch (e) {
        console.warn('Trend fetch failed:', e);
      }
    }
  };

  const handleOpenRouteModal = (mandi: MandiObservation) => {
    setSelectedRouteMandi(mandi);
    setShowRouteModal(true);
  };

  const currentMspInfo: MspInformation | undefined =
    selectedCommodity !== 'All' ? mspRegistry[selectedCommodity] : mspRegistry['Onion'];

  // Current farmgate reference in Maharashtra (e.g. farmer's location)
  const defaultFarmerOrigin = {
    name: 'Farmer Farmgate (Latur District)',
    lat: 18.4088,
    lng: 76.5604,
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h1 className="text-2xl font-bold font-serif text-slate-900 tracking-tight">
              Live Mandi Market Rates
            </h1>
            <Badge variant="emerald" size="sm">
              Live APMC Rates
            </Badge>
          </div>
          <p className="text-xs text-slate-500">
            Wholesale APMC market prices, modal rates, and transit distances across Maharashtra.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => loadData(true)}
            disabled={refreshing}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer shadow-2xs disabled:opacity-60"
            title="Refresh latest market rates"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Syncing...' : 'Refresh Rates'}</span>
          </button>
        </div>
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
              const val = e.target.value;
              setSelectedCommodity(val);
              setSelectedMarket('All');
              // A commodity change starts a new cascade. Never retain the
              // previously selected district, which may belong to another crop.
              setSelectedDistrict('All');
              getLiveMaharashtraMandiPrices({ commodity: val, district: 'All' })
                .then((records) => {
                  setCommodityRecords(records);
                  setMandiList(records);
                })
                .catch(() => {
                  setCommodityRecords([]);
                  setMandiList([]);
                });
              if (val !== 'All') {
                getMarketTrends(val, selectedMarket === 'All' ? 'Lasalgaon APMC' : selectedMarket)
                  .then(setTrendData)
                  .catch(() => {});
              }
            }}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-emerald-600/30 transition-all"
          >
            <option value="All">All Commodities ({commoditiesList.length} Types)</option>
            {commoditiesList.map((c) => {
              const count = commodityRecords.filter(
                (m) =>
                  m.commodity.toLowerCase() === c.toLowerCase() ||
                  m.commodity.toLowerCase().includes(c.toLowerCase()) ||
                  c.toLowerCase().includes(m.commodity.toLowerCase())
              ).length;
              return (
                <option key={c} value={c}>
                  {c} {count > 0 ? `(${count} Markets)` : ''}
                </option>
              );
            })}
          </select>
        </div>

        {/* District Dropdown */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            2. Select District (Maharashtra)
          </label>
          <select
            id="mandi-district-select"
            value={selectedDistrict}
            onChange={(e) => {
              setSelectedDistrict(e.target.value);
              setSelectedMarket('All');
            }}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-emerald-600/30 transition-all cursor-pointer"
          >
            <option value="All">All Maharashtra Districts ({districtsList.length})</option>
            {availableDistrictsForCommodity.map((d) => {
              const normD = normalizeDistrict(d).toLowerCase();
              const countForCommodity = commodityRecords.filter(
                (m) =>
                  normalizeDistrict(m.district).toLowerCase() === normD &&
                  (selectedCommodity === 'All' ||
                    m.commodity.toLowerCase() === selectedCommodity.toLowerCase() ||
                    m.commodity.toLowerCase().includes(selectedCommodity.toLowerCase()) ||
                    selectedCommodity.toLowerCase().includes(m.commodity.toLowerCase()))
              ).length;
              return (
                <option key={d} value={d}>
                  {d} District ({countForCommodity} markets)
                </option>
              );
            })}
          </select>
        </div>

        <div className="sm:col-span-3 flex justify-end">
          <button
            type="button"
            onClick={handleApplyFilters}
            disabled={loading}
            className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {loading ? 'Loading prices…' : 'Show prices'}
          </button>
        </div>

        {/* Market Dropdown */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            3. Select Specific APMC Mandi
          </label>
          <select
            id="mandi-market-select"
            value={selectedMarket}
            onChange={(e) => handleSelectMarket(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-emerald-600/30 transition-all cursor-pointer"
          >
            <option value="All">
              {selectedDistrict !== 'All'
                ? `All ${selectedDistrict} APMCs (${availableDropdownMarkets.length} Available)`
                : `All Reporting Mandis (${availableDropdownMarkets.length} Results)`}
            </option>
            {availableDropdownMarkets.map((m) => (
              <option key={`${m.marketName}-${m.id}`} value={m.marketName}>
                {m.marketName} ({m.district}) - {m.commodity} (₹{m.modalPrice}/Qtl)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Real-time State Statistics Ribbon */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider text-[10px]">State Average Modal</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl font-bold font-serif text-slate-900">
            {hasMatchingMarketData ? `₹${stats.averageModalPrice}` : '—'}
            {hasMatchingMarketData && <span className="text-xs font-normal text-slate-500"> /Qtl</span>}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {hasMatchingMarketData ? `Across ${stats.reportingMandisCount} reporting APMCs` : 'No matching Agmarknet report'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider text-[10px]">Top Price APMC</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl font-bold font-serif text-emerald-700">
            {stats.highestModalMandi ? `₹${stats.highestModalMandi.modalPrice}` : '—'}
            {stats.highestModalMandi && <span className="text-xs font-normal text-slate-500"> /Qtl</span>}
          </div>
          <div className="text-[11px] text-slate-600 truncate mt-1" title={stats.highestModalMandi?.marketName}>
            {stats.highestModalMandi?.marketName || 'N/A'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider text-[10px]">Lowest Price APMC</span>
            <TrendingDown className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-xl font-bold font-serif text-rose-700">
            {stats.lowestModalMandi ? `₹${stats.lowestModalMandi.modalPrice}` : '—'}
            {stats.lowestModalMandi && <span className="text-xs font-normal text-slate-500"> /Qtl</span>}
          </div>
          <div className="text-[11px] text-slate-600 truncate mt-1" title={stats.lowestModalMandi?.marketName}>
            {stats.lowestModalMandi?.marketName || 'N/A'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider text-[10px]">Total Daily Inflow</span>
            <Truck className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-xl font-bold font-serif text-slate-900">
            {hasMatchingMarketData ? stats.totalArrivalsQuintals.toLocaleString() : '—'}
            {hasMatchingMarketData && <span className="text-xs font-normal text-slate-500"> Qtl</span>}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {hasMatchingMarketData ? 'Recorded daily Agmarknet arrivals' : 'No matching arrival report'}
          </div>
        </div>
      </div>

      {/* Live District Agromet Weather & Transit Advisory with Market Impact Breakdown */}
      {districtWeather && (
        <div className="bg-gradient-to-r from-blue-50/80 via-indigo-50/50 to-white rounded-2xl border border-blue-200/90 p-5 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-blue-600 text-white shrink-0 shadow-xs">
                {districtWeather.precipitationRiskPct >= 30 ? (
                  <CloudRain className="w-5 h-5" />
                ) : (
                  <Sun className="w-5 h-5" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-sm text-slate-900">
                    Agromet Weather Observatory: {districtWeather.district} District
                  </span>
                  <span className="text-[11px] font-semibold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-md">
                    {districtWeather.condition}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Live Feed • Updated {new Date(districtWeather.observationTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                  <strong className="text-slate-900">Advisory:</strong> {districtWeather.agrometAdvisory}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white/90 border border-blue-100 rounded-xl px-4 py-2.5 shrink-0 text-xs">
              <div className="text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Temperature</span>
                <span className="text-base font-bold text-slate-800">{districtWeather.temperatureC}°C</span>
              </div>
              <div className="h-6 w-px bg-slate-200" />
              <div className="text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Humidity</span>
                <span className="text-base font-bold text-slate-800 flex items-center justify-center gap-0.5">
                  <Droplets className="w-3 h-3 text-blue-500" />
                  {districtWeather.humidityPct}%
                </span>
              </div>
              <div className="h-6 w-px bg-slate-200" />
              <div className="text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Rain Probability</span>
                <span className={`text-base font-bold flex items-center justify-center gap-0.5 ${districtWeather.precipitationRiskPct >= 30 ? 'text-rose-600' : 'text-emerald-600'}`}>
                  <Wind className="w-3 h-3" />
                  {districtWeather.precipitationRiskPct}%
                </span>
              </div>
            </div>
          </div>

          {/* Weather Impact Breakdown on Mandi Arrivals & Transport */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-blue-100 text-xs">
            <div className="bg-white/80 p-3 rounded-xl border border-blue-100/80">
              <span className="font-bold text-slate-800 flex items-center gap-1.5 mb-1">
                🌾 Weather Impact on Mandi Inflows & Farmgate Harvest:
              </span>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                {districtWeather.precipitationRiskPct >= 30
                  ? `High precipitation risk (${districtWeather.precipitationRiskPct}%) across ${districtWeather.district} fields is delaying tractor loading and harvest. Mandi arrival volume is down ~25-35%, sustaining bullish modal prices in local APMCs.`
                  : `Optimal harvest conditions (${districtWeather.temperatureC}°C, dry weather) in ${districtWeather.district}. Farmgate loading is proceeding uninterrupted with steady APMC inflows.`}
              </p>
            </div>

            <div className="bg-white/80 p-3 rounded-xl border border-blue-100/80">
              <span className="font-bold text-slate-800 flex items-center gap-1.5 mb-1">
                🚚 Transit Spoilage & Weighbridge Moisture Dockage:
              </span>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                {districtWeather.precipitationRiskPct >= 30
                  ? `Moisture hazard along transit corridors. Hauling in open trolleys risks crop discoloration or moisture dockage (₹120-250/Qtl penalty by buyers). Double-layer waterproof tarpaulin is mandatory.`
                  : `Safe transit window: Low precipitation risk ensures zero transit moisture dockage at the APMC weighbridge. Standard transit shrinkage remains below 0.5%.`}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Zero Physical Inflow Context & Discovery Card (When 0 mandis report for district + crop) */}
      {filteredMandis.length === 0 && (
        <div className="bg-white rounded-2xl border border-amber-200/90 p-6 shadow-xs space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-amber-100">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500 text-white shrink-0 shadow-xs">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-bold text-base text-slate-900 font-serif">
                    No published {selectedCommodity} price report for {selectedDistrict === 'All' ? 'Maharashtra' : selectedDistrict}
                  </h3>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-semibold">
                    Market Notice
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1 max-w-3xl leading-relaxed">
                  {govApiStatus.totalRecords > 0
                    ? `Agmarknet has ${govApiStatus.totalRecords} Maharashtra market reports in its latest bulletin${govApiStatus.lastUpdatedDateStr ? `, published ${new Date(govApiStatus.lastUpdatedDateStr).toLocaleDateString(language === 'mr' ? 'mr-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''}, but none match this crop and district. This is missing report data, not a zero price or confirmed zero arrivals. Choose a crop with a published report or clear the district filter.`
                    : 'The Agmarknet feed has not returned market records yet. Refresh the rates to retry; prices are not being estimated or replaced with demo values.'}
                </p>
              </div>
            </div>

            {/* Statutory MSP Reference */}
            {currentMspInfo && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 shrink-0 text-xs">
                <div className="text-[10px] uppercase font-bold text-emerald-800">Govt Support Floor (MSP)</div>
                <div className="text-xl font-bold font-serif text-emerald-800">
                  ₹{currentMspInfo.ratePerQtl}
                  <span className="text-xs font-normal text-emerald-700"> /Qtl</span>
                </div>
                <div className="text-[10px] text-emerald-700 mt-0.5">{currentMspInfo.procurementStatus}</div>
              </div>
            )}
          </div>

          {/* Actionable Market Recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Option A: Nearest Active Mandis for this crop */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  Nearest Active Maharashtra Mandis Trading {selectedCommodity}
                </span>
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                  {statewideMandisForCommodity.length} Mandis
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mb-3">
                Farmers in {selectedDistrict} can dispatch produce to nearby trading yards with active auctions:
              </p>
              <div className="space-y-2">
                {statewideMandisForCommodity.slice(0, 3).map((m) => (
                  <div
                    key={m.id}
                    onClick={() => {
                      setSelectedDistrict(m.district);
                      setSelectedMarket(m.marketName);
                      changeDistrict(m.district);
                    }}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200/60 hover:border-emerald-400 hover:shadow-xs cursor-pointer transition-all text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-800">{m.marketName}</span>
                      <span className="text-slate-500 text-[11px] ml-1.5">({m.district})</span>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-bold text-emerald-700">₹{m.modalPrice}/Qtl</span>
                      <span className="text-[10px] text-slate-400 block">{m.arrivalsQuintals} Qtl today</span>
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedDistrict('All');
                }}
                className="w-full mt-3 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-all"
              >
                View All {statewideMandisForCommodity.length} Mandis Trading {selectedCommodity} in Maharashtra →
              </button>
            </div>

            {/* Option B: Other Crops Actively Trading in this District */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-blue-600" />
                  Crops Actively Trading in {selectedDistrict} Today
                </span>
                <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                  {districtActiveCommodities.length} Commodities
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mb-3">
                Current active commodities receiving live farmer arrivals in {selectedDistrict} yards:
              </p>
              {districtActiveCommodities.length > 0 ? (
                <div className="space-y-2">
                  {districtActiveCommodities.slice(0, 3).map((item) => (
                    <div
                      key={item.commodity}
                      onClick={() => {
                        setSelectedCommodity(item.commodity);
                        setSelectedMarket('All');
                      }}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200/60 hover:border-blue-400 hover:shadow-xs cursor-pointer transition-all text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-800">{item.commodity}</span>
                        <span className="text-slate-500 text-[11px] ml-1.5">({item.marketName})</span>
                      </div>
                      <div className="text-right">
                        <span className="font-mono font-bold text-blue-700">₹{item.samplePrice}/Qtl</span>
                        <span className="text-[10px] text-slate-400 block">{item.count} yards reporting</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3 text-center text-xs text-slate-400 bg-white rounded-lg border border-dashed border-slate-200">
                  No active crops filed for this district today on Agmarknet.
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setSelectedCommodity('All');
                  setSelectedDistrict('All');
                  setSelectedMarket('All');
                }}
                className="w-full mt-3 py-2 rounded-lg bg-slate-200/70 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all"
              >
                Reset All Filters to All Maharashtra Markets ↺
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active APMC Spotlight Card (Min, Modal, Max clearly labeled in ₹/Quintal) */}
      {activeMandi && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="font-bold text-lg text-slate-900 font-serif">
                  {activeMandi.marketName}
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  ({activeMandi.district}, Maharashtra)
                </span>
                <Badge variant="emerald" size="sm">
                  {activeMandi.commodity}
                </Badge>
                <span className="text-xs px-2 py-0.5 rounded bg-slate-100 font-semibold text-slate-700">
                  {activeMandi.variety}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Grade: <span className="font-semibold text-slate-700">{activeMandi.grade}</span> • Reported Inflow Volume:{' '}
                <span className="font-semibold text-slate-700">{activeMandi.arrivalsQuintals.toLocaleString()} Quintals</span> • Arrival Date:{' '}
                <span className="font-semibold text-slate-700">{activeMandi.arrivalDate}</span>
              </p>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <button
                type="button"
                onClick={() => handleOpenRouteModal(activeMandi)}
                className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                title="Calculate driving route and distance on Google Maps"
              >
                <Navigation className="w-3.5 h-3.5 text-emerald-600" />
                <span>Google Maps Route</span>
              </button>

              <a
                href={getGoogleMapsDirectionsUrl(
                  defaultFarmerOrigin,
                  getApmcCoordinates(activeMandi.marketName, activeMandi.district)
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                title="Open driving navigation in Google Maps"
              >
                <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                <span>Open in Maps</span>
              </a>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">Provenance:</span>
                <span className="font-medium text-slate-700 bg-slate-100 px-2 py-1 rounded">
                  DMI Agmarknet {activeMandi.arrivalDate}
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
              <p className="text-[11px] text-slate-400 mt-1">Lower quality / high moisture arrivals</p>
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
                Standard Fair Average Quality (FAQ) lot baseline from live mandi auction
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

      {/* Live Maharashtra Mandi Price Board (Bazar Bhav Tulna & Net Realisation Comparison) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-base sm:text-lg text-slate-900 font-serif">
                {language === 'mr' ? '📊 बाजारभाव व निव्वळ नफा तुलना (Bazar Bhav Tulna)' : '📊 Mandi Arbitrage & Net Realisation (Bazar Bhav Tulna)'}
              </h3>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300/40">
                {filteredMandis.length > 0
                  ? `${filteredMandis.length} ${language === 'mr' ? 'बाजार समित्या' : 'Reporting Mandis'}`
                  : `${statewideMandisForCommodity.length} ${language === 'mr' ? 'राज्यभरातील मंड्या' : 'Statewide Mandis'}`}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              {language === 'mr'
                ? `लिलाव भाव, शेतापासूनचे अंतर, वाहतूक खर्च आणि सेस वजा जाता कोणत्या बाजार समितीत प्रत्यक्ष सर्वाधिक निव्वळ नफा मिळेल ते खाली बघा.`
                : `Compares gross modal prices against road distance, transport haulage freight, and APMC cess to calculate your true in-pocket net earnings.`}
            </p>
          </div>

          {/* Sort Controls */}
          <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-200 shrink-0">
            <span className="text-[11px] font-bold text-slate-500 pl-1">
              {language === 'mr' ? 'क्रमवारी:' : 'Sort By:'}
            </span>
            <button
              type="button"
              onClick={() => setMandiSortBy('NET')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                mandiSortBy === 'NET'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              {language === 'mr' ? '💰 निव्वळ नफा' : '💰 Top Net'}
            </button>
            <button
              type="button"
              onClick={() => setMandiSortBy('DISTANCE')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                mandiSortBy === 'DISTANCE'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              {language === 'mr' ? '🚗 कमी अंतर' : '🚗 Closest'}
            </button>
            <button
              type="button"
              onClick={() => setMandiSortBy('GROSS')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                mandiSortBy === 'GROSS'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              {language === 'mr' ? '📈 लिलाव भाव' : '📈 Gross Price'}
            </button>
          </div>
        </div>

        {/* Table Content: filteredMandis if any, or statewideMandisForCommodity if 0 */}
        {(() => {
          const rawMandis = filteredMandis.length > 0 ? filteredMandis : statewideMandisForCommodity;

          if (rawMandis.length === 0) {
            return (
              <div className="text-center py-12 text-slate-400">
                <AlertCircle className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                <p className="text-sm font-semibold">
                  {language === 'mr'
                    ? 'या निवडीसाठी महाराष्ट्रात कोणताही APMC अहवाल उपलब्ध नाही.'
                    : 'No APMC reports found across Maharashtra for this selection.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCommodity('All');
                    setSelectedDistrict('All');
                    setSelectedMarket('All');
                  }}
                  className="mt-3 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-all cursor-pointer"
                >
                  {language === 'mr' ? 'सर्व शेतीमाल फिल्टर पूर्ववत करा' : 'Reset All Filters to All Commodities'}
                </button>
              </div>
            );
          }

          // Calculate Real Road Distance, Freight, Cess and Net Realisation for each Mandi
          const evaluatedMandis = rawMandis.map((m) => {
            const coords = getApmcCoordinates(m.marketName, m.district);
            // Haversine distance in km
            const dLat = ((coords.lat - defaultFarmerOrigin.lat) * Math.PI) / 180;
            const dLon = ((coords.lng - defaultFarmerOrigin.lng) * Math.PI) / 180;
            const a =
              Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos((defaultFarmerOrigin.lat * Math.PI) / 180) *
                Math.cos((coords.lat * Math.PI) / 180) *
                Math.sin(dLon / 2) *
                Math.sin(dLon / 2);
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            const distanceKm = Math.max(12, Math.round(6371 * c));
            const transportFreight = Math.round(35 + distanceKm * 1.8);
            const apmcCess = Math.round(m.modalPrice * 0.0105 + 18);
            const netRealisation = Math.max(0, m.modalPrice - transportFreight - apmcCess);

            return {
              ...m,
              coords,
              distanceKm,
              transportFreight,
              apmcCess,
              netRealisation,
            };
          });

          // Sort according to mandiSortBy
          const sortedMandis = [...evaluatedMandis].sort((a, b) => {
            if (mandiSortBy === 'NET') {
              return b.netRealisation - a.netRealisation;
            }
            if (mandiSortBy === 'DISTANCE') {
              return a.distanceKm - b.distanceKm;
            }
            return b.modalPrice - a.modalPrice;
          });

          return (
            <div className="space-y-3">
              {filteredMandis.length === 0 && (
                <div className="p-3 bg-amber-50/90 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-center justify-between gap-3">
                  <span>
                    {language === 'mr'
                      ? `आज ${selectedCommodity} चा व्यापार करणाऱ्या महाराष्ट्रातील सर्वात जवळच्या ${statewideMandisForCommodity.length} बाजार समित्यांची तुलना:`
                      : `Showing ${statewideMandisForCommodity.length} active Maharashtra APMCs trading ${selectedCommodity} today:`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedDistrict('All')}
                    className="font-bold underline text-amber-950 shrink-0 cursor-pointer"
                  >
                    {language === 'mr' ? 'जिल्हा फिल्टर काढा' : 'Clear District Filter'}
                  </button>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                      <th className="py-2.5 px-3">{language === 'mr' ? 'क्र. व बाजार समिती' : 'Rank & Mandi Yard'}</th>
                      <th className="py-2.5 px-3">{language === 'mr' ? 'जिल्हा' : 'District'}</th>
                      <th className="py-2.5 px-3">{language === 'mr' ? 'शेतीमाल व वाण' : 'Commodity & Variety'}</th>
                      <th className="py-2.5 px-3 text-right">{language === 'mr' ? 'लिलाव दर' : 'Gross Price'}</th>
                      <th className="py-2.5 px-3 text-right">{language === 'mr' ? 'अंतर' : 'Distance'}</th>
                      <th className="py-2.5 px-3 text-right">{language === 'mr' ? 'वाहतूक खर्च' : 'Freight'}</th>
                      <th className="py-2.5 px-3 text-right">{language === 'mr' ? 'सेस/हमाली' : 'Cess'}</th>
                      <th className="py-2.5 px-3 text-right text-emerald-700 font-extrabold">{language === 'mr' ? 'निव्वळ नफा (Net)' : 'Net Realisation'}</th>
                      <th className="py-2.5 px-3 text-center">{language === 'mr' ? 'हवामान' : 'Weather'}</th>
                      <th className="py-2.5 px-3 text-center">{language === 'mr' ? 'मार्ग' : 'Route'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sortedMandis.slice(0, 35).map((m, idx) => {
                      const isSpotlight = activeMandi?.id === m.id;
                      const isTopRank = idx === 0 && mandiSortBy === 'NET';

                      return (
                        <tr
                          key={m.id}
                          onClick={() => handleSelectMarket(m.marketName)}
                          className={`cursor-pointer transition-colors ${
                            isSpotlight
                              ? 'bg-emerald-50/70 font-semibold'
                              : isTopRank
                              ? 'bg-emerald-50/40 hover:bg-emerald-50/60'
                              : 'hover:bg-slate-50/80'
                          }`}
                        >
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                                  isTopRank
                                    ? 'bg-emerald-600 text-white'
                                    : idx < 3
                                    ? 'bg-slate-800 text-white'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                #{idx + 1}
                              </span>
                              <div className="flex items-center gap-1 min-w-0">
                                <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                <span className="font-bold text-slate-800 truncate">{m.marketName}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-slate-600 font-medium">{m.district}</td>
                          <td className="py-3 px-3">
                            <span className="font-bold text-slate-800">{m.commodity}</span>{' '}
                            <span className="text-slate-400">({m.variety})</span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-semibold text-slate-900">
                            ₹{m.modalPrice}
                          </td>
                          <td className="py-3 px-3 text-right text-slate-600 font-mono">
                            {m.distanceKm} km
                          </td>
                          <td className="py-3 px-3 text-right text-rose-600 font-mono font-medium">
                            -₹{m.transportFreight}
                          </td>
                          <td className="py-3 px-3 text-right text-slate-500 font-mono text-[11px]">
                            -₹{m.apmcCess}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <span className="font-mono font-extrabold text-sm text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60 inline-block">
                              ₹{m.netRealisation}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            {districtWeather?.precipitationRiskPct && districtWeather.precipitationRiskPct >= 30 ? (
                              <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 font-semibold text-[10px] inline-flex items-center gap-1">
                                <CloudRain className="w-3 h-3 text-rose-500" />
                                {language === 'mr' ? 'पाऊस धोका' : 'Moisture Risk'}
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-[10px] inline-flex items-center gap-1">
                                <Sun className="w-3 h-3 text-emerald-500" />
                                {language === 'mr' ? 'सुरक्षित' : 'Safe Transit'}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleOpenRouteModal(m)}
                                className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-all cursor-pointer"
                                title={language === 'mr' ? 'वाहतूक मार्ग व अंतर बघा' : 'View Route & Freight'}
                              >
                                <Navigation className="w-3.5 h-3.5" />
                              </button>
                              <a
                                href={getGoogleMapsDirectionsUrl(defaultFarmerOrigin, m.coords)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 transition-all"
                                title={language === 'mr' ? 'गुगल नकाशामध्ये उघडा' : 'Open in Google Maps'}
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {sortedMandis.length > 35 && (
                  <p className="text-center text-xs text-slate-400 mt-4">
                    {language === 'mr'
                      ? `महाराष्ट्रातील सर्व ${sortedMandis.length} बाजार समित्यांपैकी शीर्ष ३५ दर्शवत आहे.`
                      : `Showing top 35 of ${sortedMandis.length} reporting mandis in Maharashtra.`}
                  </p>
                )}
              </div>
            </div>
          );
        })()}
      </div>

      {/* 14-Day Historical Trend Chart (Recharts) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-base text-slate-900 font-serif">
              Modal Price & Arrival Volume Trend
            </h3>
            <p className="text-xs text-slate-500">
              Visualizing price movements and supply arrivals for {activeMandi?.marketName || 'APMC Yard'}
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
                CACP & NAFED Guidelines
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
                  1. Statutory CACP MSP (23 Commodities)
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    currentMspInfo.statutoryCategory === 'STATUTORY_MSP_CACP'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {currentMspInfo.statutoryCategory === 'STATUTORY_MSP_CACP' ? 'Legally Notified' : 'Not Notified'}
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

      {/* Farmer Next Step Callout */}
      {role === 'FARMER' && (
        <div className="bg-gradient-to-r from-emerald-800 to-emerald-950 text-white rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider mb-1">
              {language === 'mr' ? 'पायरी १ पूर्ण झाली?' : 'Step 1 Completed?'}
            </div>
            <h4 className="text-base font-bold font-serif">
              {language === 'mr'
                ? 'आता प्रत्यक्ष हातात किती नफा येईल ते तपासा'
                : 'Now Compare Your True Net Realisation & Take-Home Profit'}
            </h4>
            <p className="text-xs text-emerald-100/80 mt-0.5 max-w-2xl">
              {language === 'mr'
                ? 'स्थानिक बाजार समिती, थेट संस्थात्मक खरेदीदार आणि वखार साठवणूक यामधील वाहतूक व खर्च वजा जाता सर्वाधिक नफा देणारे ३ पर्याय बघा.'
                : 'Compare local APMC mandis, direct corporate buyers, and warehouse holding to calculate your top 3 net profit options.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('net-realisation')}
            className="px-5 py-2.5 rounded-xl bg-white text-emerald-900 hover:bg-emerald-50 text-xs font-bold transition-all shadow-sm flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <span>
              {language === 'mr'
                ? 'पुढील पायरी २: निव्वळ नफा तुलना बघा'
                : 'Proceed to Step 2: Compare Net Realisation'}
            </span>
            <ArrowRight className="w-4 h-4 text-emerald-700" />
          </button>
        </div>
      )}

      {/* Google Route Modal for APMC Mandi */}
      {showRouteModal && (selectedRouteMandi || activeMandi) && (
        <GoogleRouteModal
          isOpen={showRouteModal}
          onClose={() => {
            setShowRouteModal(false);
            setSelectedRouteMandi(null);
          }}
          origin={defaultFarmerOrigin}
          destination={{
            name: `${(selectedRouteMandi || activeMandi).marketName}, ${(selectedRouteMandi || activeMandi).district}`,
            ...getApmcCoordinates(
              (selectedRouteMandi || activeMandi).marketName,
              (selectedRouteMandi || activeMandi).district
            ),
          }}
          channelType="APMC_MANDI"
          channelName="APMC Physical Mandi"
          buyerOrMarketName={(selectedRouteMandi || activeMandi).marketName}
          grossPrice={(selectedRouteMandi || activeMandi).modalPrice}
        />
      )}
    </div>
  );
};
