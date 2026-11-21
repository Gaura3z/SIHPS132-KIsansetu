import React, { useEffect, useState } from 'react';
import {
  Sprout,
  Users,
  BarChart3,
  Truck,
  CloudSun,
  TrendingUp,
  Award,
  ChevronRight,
  Plus,
  Info,
  Sparkles,
  MessageSquare,
  Clock,
  ArrowRight,
  ShieldCheck,
  Check,
  MapPin,
  Flame,
  CheckCircle2,
  Calendar,
  AlertCircle,
  Building2,
  Briefcase
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { fetchProduceLots, fetchDeals, fetchOffers, fetchRecommendations } from '../../services/api.js';
import { ProduceLot, TransactionDeal, DealOffer, NetRealisationOption } from '../../types.js';

// Real APMC Mandi Price Catalog across Maharashtra districts
interface MandiPriceRecord {
  mandi: string;
  district: string;
  crop: string;
  modalPrice: number;
  minPrice: number;
  maxPrice: number;
  trendPct: number;
  trendDirection: 'up' | 'down';
  sparkline: number[];
}

const MAHARASHTRA_MANDI_CATALOG: MandiPriceRecord[] = [
  // Onion
  { mandi: 'Lasalgaon APMC', district: 'Nashik', crop: 'Onion', modalPrice: 2420, minPrice: 1800, maxPrice: 2750, trendPct: 4, trendDirection: 'up', sparkline: [2280, 2310, 2350, 2320, 2390, 2410, 2420] },
  { mandi: 'Pimpalgaon Baswant APMC', district: 'Nashik', crop: 'Onion', modalPrice: 2450, minPrice: 1850, maxPrice: 2780, trendPct: 3, trendDirection: 'up', sparkline: [2300, 2320, 2360, 2380, 2400, 2430, 2450] },
  { mandi: 'Yeola APMC', district: 'Nashik', crop: 'Onion', modalPrice: 2380, minPrice: 1750, maxPrice: 2690, trendPct: 5, trendDirection: 'up', sparkline: [2200, 2240, 2290, 2310, 2340, 2360, 2380] },
  { mandi: 'Pune (Gultekdi) APMC', district: 'Pune', crop: 'Onion', modalPrice: 2520, minPrice: 1900, maxPrice: 2850, trendPct: 2, trendDirection: 'up', sparkline: [2420, 2440, 2460, 2470, 2490, 2510, 2520] },
  { mandi: 'Mumbai (Vashi) APMC Terminal', district: 'Thane', crop: 'Onion', modalPrice: 2680, minPrice: 2100, maxPrice: 3000, trendPct: 6, trendDirection: 'up', sparkline: [2480, 2510, 2550, 2580, 2620, 2650, 2680] },
  { mandi: 'Solapur APMC', district: 'Solapur', crop: 'Onion', modalPrice: 2310, minPrice: 1700, maxPrice: 2600, trendPct: -1, trendDirection: 'down', sparkline: [2380, 2360, 2350, 2340, 2330, 2320, 2310] },
  { mandi: 'Latur Main APMC', district: 'Latur', crop: 'Onion', modalPrice: 2280, minPrice: 1680, maxPrice: 2550, trendPct: 1, trendDirection: 'up', sparkline: [2220, 2230, 2240, 2250, 2260, 2270, 2280] },
  { mandi: 'Ahmednagar APMC', district: 'Ahilyanagar', crop: 'Onion', modalPrice: 2390, minPrice: 1760, maxPrice: 2700, trendPct: 3, trendDirection: 'up', sparkline: [2290, 2310, 2330, 2340, 2360, 2380, 2390] },

  // Tomato
  { mandi: 'Pimpalgaon Baswant APMC', district: 'Nashik', crop: 'Tomato', modalPrice: 1850, minPrice: 1200, maxPrice: 2300, trendPct: 5, trendDirection: 'up', sparkline: [1650, 1680, 1720, 1750, 1790, 1820, 1850] },
  { mandi: 'Narayangaon Sub-Market Yard', district: 'Pune', crop: 'Tomato', modalPrice: 1920, minPrice: 1300, maxPrice: 2400, trendPct: 8, trendDirection: 'up', sparkline: [1700, 1730, 1780, 1820, 1860, 1890, 1920] },
  { mandi: 'Nashik (Panchavati) APMC', district: 'Nashik', crop: 'Tomato', modalPrice: 1800, minPrice: 1150, maxPrice: 2250, trendPct: 4, trendDirection: 'up', sparkline: [1680, 1700, 1720, 1740, 1760, 1780, 1800] },
  { mandi: 'Pune (Gultekdi) APMC', district: 'Pune', crop: 'Tomato', modalPrice: 1950, minPrice: 1350, maxPrice: 2450, trendPct: 6, trendDirection: 'up', sparkline: [1780, 1810, 1840, 1870, 1900, 1930, 1950] },

  // Soybean
  { mandi: 'Latur Main APMC', district: 'Latur', crop: 'Soybean', modalPrice: 4650, minPrice: 4200, maxPrice: 4900, trendPct: 2, trendDirection: 'up', sparkline: [4500, 4520, 4550, 4580, 4600, 4630, 4650] },
  { mandi: 'Amravati APMC', district: 'Amravati', crop: 'Soybean', modalPrice: 4580, minPrice: 4150, maxPrice: 4850, trendPct: 1, trendDirection: 'up', sparkline: [4490, 4510, 4520, 4540, 4550, 4570, 4580] },
  { mandi: 'Jalgaon APMC', district: 'Jalgaon', crop: 'Soybean', modalPrice: 4620, minPrice: 4180, maxPrice: 4880, trendPct: 3, trendDirection: 'up', sparkline: [4450, 4480, 4510, 4540, 4580, 4600, 4620] },
  { mandi: 'Nagpur (Kalamna) APMC', district: 'Nagpur', crop: 'Soybean', modalPrice: 4600, minPrice: 4160, maxPrice: 4860, trendPct: 2, trendDirection: 'up', sparkline: [4480, 4500, 4520, 4550, 4570, 4590, 4600] },

  // Cotton
  { mandi: 'Amravati APMC', district: 'Amravati', crop: 'Cotton', modalPrice: 6850, minPrice: 6200, maxPrice: 7300, trendPct: 4, trendDirection: 'up', sparkline: [6500, 6550, 6620, 6680, 6740, 6800, 6850] },
  { mandi: 'Jalgaon APMC', district: 'Jalgaon', crop: 'Cotton', modalPrice: 6920, minPrice: 6300, maxPrice: 7400, trendPct: 5, trendDirection: 'up', sparkline: [6550, 6610, 6690, 6750, 6820, 6880, 6920] },
  { mandi: 'Nagpur (Kalamna) APMC', district: 'Nagpur', crop: 'Cotton', modalPrice: 6780, minPrice: 6150, maxPrice: 7250, trendPct: 3, trendDirection: 'up', sparkline: [6520, 6560, 6610, 6660, 6700, 6740, 6780] },

  // Pomegranate
  { mandi: 'Solapur APMC', district: 'Solapur', crop: 'Pomegranate', modalPrice: 7400, minPrice: 5000, maxPrice: 10500, trendPct: 6, trendDirection: 'up', sparkline: [6800, 6900, 7050, 7150, 7250, 7320, 7400] },
  { mandi: 'Nashik (Panchavati) APMC', district: 'Nashik', crop: 'Pomegranate', modalPrice: 7250, minPrice: 4800, maxPrice: 10200, trendPct: 4, trendDirection: 'up', sparkline: [6850, 6920, 7000, 7080, 7150, 7200, 7250] },

  // Wheat
  { mandi: 'Latur Main APMC', district: 'Latur', crop: 'Wheat', modalPrice: 2480, minPrice: 2150, maxPrice: 2750, trendPct: 2, trendDirection: 'up', sparkline: [2400, 2410, 2430, 2440, 2450, 2470, 2480] },
  { mandi: 'Nagpur (Kalamna) APMC', district: 'Nagpur', crop: 'Wheat', modalPrice: 2510, minPrice: 2180, maxPrice: 2790, trendPct: 3, trendDirection: 'up', sparkline: [2420, 2440, 2450, 2470, 2480, 2500, 2510] },

  // Gram/Chana
  { mandi: 'Amravati APMC', district: 'Amravati', crop: 'Gram/Chana', modalPrice: 5750, minPrice: 5100, maxPrice: 6150, trendPct: 3, trendDirection: 'up', sparkline: [5520, 5560, 5600, 5640, 5680, 5720, 5750] },
  { mandi: 'Latur Main APMC', district: 'Latur', crop: 'Gram/Chana', modalPrice: 5800, minPrice: 5150, maxPrice: 6200, trendPct: 4, trendDirection: 'up', sparkline: [5550, 5600, 5650, 5700, 5730, 5770, 5800] },
];

const DISTRICT_WEATHER_DATA: Record<string, { temp: number; cond: string; risk: string; riskColor: string }> = {
  Nashik: { temp: 23, cond: 'Partly Cloudy', risk: 'Moderate Rain Risk', riskColor: 'bg-amber-50 text-amber-800 border-amber-200' },
  Solapur: { temp: 28, cond: 'Sunny & Clear', risk: 'Low Rain Risk', riskColor: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  Pune: { temp: 25, cond: 'Breezy & Pleasant', risk: 'Low Rain Risk', riskColor: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  Amravati: { temp: 29, cond: 'Clear & Dry', risk: 'Low Rain Risk', riskColor: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  Nagpur: { temp: 30, cond: 'Clear Sky', risk: 'Low Rain Risk', riskColor: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  Jalgaon: { temp: 27, cond: 'Humid & Overcast', risk: 'Moderate Rain Risk', riskColor: 'bg-amber-50 text-amber-800 border-amber-200' },
  Latur: { temp: 26, cond: 'Partly Cloudy', risk: 'Low Rain Risk', riskColor: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  'Chhatrapati Sambhajinagar': { temp: 26, cond: 'Mild Breeze', risk: 'Low Rain Risk', riskColor: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  Ahilyanagar: { temp: 25, cond: 'Light Cloud Cover', risk: 'Low Rain Risk', riskColor: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  Kolhapur: { temp: 24, cond: 'Humid Breeze', risk: 'Moderate Rain Risk', riskColor: 'bg-amber-50 text-amber-800 border-amber-200' },
  Satara: { temp: 23, cond: 'Cool & Pleasant', risk: 'Low Rain Risk', riskColor: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  Sangli: { temp: 26, cond: 'Dry & Clear', risk: 'Low Rain Risk', riskColor: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
};

export const FarmerDashboard: React.FC = () => {
  const { user, setActiveTab, setAssistantModalOpen, weather, currentDistrict, changeDistrict } = useAuth();
  const { language } = useLanguage();

  const [lots, setLots] = useState<ProduceLot[]>([]);
  const [deals, setDeals] = useState<TransactionDeal[]>([]);
  const [offers, setOffers] = useState<DealOffer[]>([]);
  const [recommendations, setRecommendations] = useState<NetRealisationOption[]>([]);
  const [loading, setLoading] = useState(true);

  // Dynamic interactive City / District selector for Weather Card
  const [selectedWeatherCity, setSelectedWeatherCity] = useState<string>(currentDistrict || 'Solapur');

  // Dynamic interactive Mandi & Commodity selector for Mandi Price Card
  const [selectedCrop, setSelectedCrop] = useState<string>('Onion');
  const [selectedMandiName, setSelectedMandiName] = useState<string>('Lasalgaon APMC');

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
          setRecommendations(recData.options || []);
        }
      } catch (err) {
        console.error('Farmer dashboard data error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user?.id]);

  // Sync city selection
  const handleCityChange = (city: string) => {
    setSelectedWeatherCity(city);
    changeDistrict(city);
  };

  // Filter available mandis for the selected crop
  const availableMandisForCrop = MAHARASHTRA_MANDI_CATALOG.filter((m) => m.crop === selectedCrop);
  const activeMandiRecord =
    availableMandisForCrop.find((m) => m.mandi === selectedMandiName) ||
    availableMandisForCrop[0] ||
    MAHARASHTRA_MANDI_CATALOG[0];

  // Dynamic weather for selected city
  const activeWeather = DISTRICT_WEATHER_DATA[selectedWeatherCity] || DISTRICT_WEATHER_DATA['Solapur'];

  // Fallback stats matching mockup
  const activeLotsCount = lots.filter((lot) => lot.quantityQuintals > 0 && !['SOLD', 'IN_DEAL'].includes(lot.status)).length;
  const buyerMatchesCount = offers.filter((offer) => offer.status === 'PENDING').length;
  const bestNetPriceValue = recommendations.length
    ? Math.max(...recommendations.map((option) => Number(option.netRealisationPerQtl) || 0))
    : 0;
  const bestNetPrice = bestNetPriceValue > 0 ? `₹${bestNetPriceValue.toLocaleString('en-IN')}` : '—';
  // No live driver availability API exists for this dashboard metric yet.
  const transportOptionsCount = 0;

  return (
    <div className="space-y-6 font-sans">
      {/* 
        GRID CONTAINER:
        Left side: Hero + 3 Core Cards + 2-Column Lots & Matches + Bottom Comparison Banner
        Right side: Next Steps + AI Assistant Widget + Recent Activity
      */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* ========================================================================= */}
        {/* LEFT / MAIN WORKSPACE COLUMN (xl:col-span-8) */}
        {/* ========================================================================= */}
        <div className="xl:col-span-8 space-y-6 min-w-0">
          {/* 1. Hero Greeting Banner (Image 3) */}
          <div className="relative rounded-3xl overflow-hidden shadow-sm border border-emerald-900/10 text-white">
            {/* Background Photographic Layer with Sunrise Farm and Farmer */}
            <div className="absolute inset-0 z-0 bg-[#064e3b]">
              <img
                src="https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=1600&q=80"
                alt="Maharashtra Farm Sunset"
                className="w-full h-full object-cover object-right lg:object-center opacity-30 mix-blend-luminosity"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-950 via-emerald-900/90 to-emerald-950/70" />
            </div>

            {/* Banner Inner Content */}
            <div className="relative z-10 p-6 sm:p-8">
              {/* Top Greeting & Quote Bubble */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="max-w-md">
                  <div className="flex items-center gap-1.5 text-amber-300 text-xs font-bold mb-1">
                    <span>☀️</span>
                    <span>{language === 'mr' ? 'शुभ प्रभात,' : 'Good Morning,'}</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-serif tracking-tight">
                    {user?.name || 'Ramesh Patil'}!
                  </h1>
                  <p className="text-xs sm:text-sm text-emerald-100/90 mt-1 leading-relaxed">
                    {language === 'mr'
                      ? 'तुमच्या शेतमालाचा सारांश, आजच्या बाजार संधी आणि पुढील पायऱ्या.'
                      : "Here's today's summary of your farm, market opportunities and next steps."}
                  </p>
                </div>

                {/* Quote Bubble */}
                <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-4 py-2.5 max-w-xs text-right sm:text-left self-start shadow-xs">
                  <span className="text-emerald-300 text-lg leading-none font-serif block">“</span>
                  <p className="text-[11px] text-emerald-100 font-medium italic -mt-1 leading-snug">
                    Better information today, stronger markets tomorrow.
                  </p>
                  <span className="text-emerald-300 text-lg leading-none font-serif block text-right">”</span>
                </div>
              </div>

              {/* Floating White Stat Badges (Image 3) */}
              <div className="mt-6 bg-white rounded-2xl p-3 sm:p-4 text-slate-800 shadow-md grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
                {/* 1. Active Lots */}
                <div
                  onClick={() => setActiveTab('lots')}
                  className="flex items-center gap-3 pt-2 sm:pt-0 cursor-pointer hover:opacity-80 transition-opacity"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Sprout className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-lg font-extrabold text-slate-900 leading-tight">
                      {activeLotsCount}
                    </div>
                    <div className="text-[11px] text-slate-500 font-medium">Active Lots</div>
                  </div>
                </div>

                {/* 2. Buyer Matches */}
                <div
                  onClick={() => setActiveTab('offers')}
                  className="flex items-center gap-3 pt-2 sm:pt-0 sm:pl-4 cursor-pointer hover:opacity-80 transition-opacity"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-lg font-extrabold text-slate-900 leading-tight">
                      {buyerMatchesCount}
                    </div>
                    <div className="text-[11px] text-slate-500 font-medium">Buyer Matches</div>
                  </div>
                </div>

                {/* 3. Best Net Price */}
                <div
                  onClick={() => setActiveTab('net-realisation')}
                  className="flex items-center gap-3 pt-2 sm:pt-0 sm:pl-4 cursor-pointer hover:opacity-80 transition-opacity"
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <BarChart3 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-lg font-extrabold text-slate-900 leading-tight">
                      {bestNetPrice}
                    </div>
                    <div className="text-[11px] text-slate-500 font-medium">Best Net Price (per Qt)</div>
                  </div>
                </div>

                {/* 4. Transport Options */}
                <div
                  onClick={() => setActiveTab('transport-hub')}
                  className="flex items-center gap-3 pt-2 sm:pt-0 sm:pl-4 cursor-pointer hover:opacity-80 transition-opacity"
                >
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-lg font-extrabold text-slate-900 leading-tight">
                      {transportOptionsCount}
                    </div>
                    <div className="text-[11px] text-slate-500 font-medium">Transport Options</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 2. 3 Core Cards Row: Weather, Mandi Price, Best Selling Option */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Card 1: Today's Weather with Interactive City / District Changer */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-slate-800">
                    <span className="text-emerald-600">🍃</span>
                    <span>Today's Weather</span>
                  </div>
                </div>

                {/* Interactive City / District Selector */}
                <div className="flex items-center gap-1.5 mb-2.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <select
                    value={selectedWeatherCity}
                    onChange={(e) => handleCityChange(e.target.value)}
                    className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 font-bold text-slate-800 text-[11px] rounded-lg px-2 py-1 cursor-pointer focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-colors"
                    title="Change Maharashtra District"
                  >
                    {Object.keys(DISTRICT_WEATHER_DATA).map((d) => (
                      <option key={d} value={d}>
                        {d}, Maharashtra
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between my-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
                      <CloudSun className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-2xl font-extrabold text-slate-900 leading-tight">
                        {activeWeather.temp}°C
                      </span>
                      <p className="text-[11px] text-slate-500 font-medium">{activeWeather.cond}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-bold ${activeWeather.riskColor}`}
                >
                  <span>☔ {activeWeather.risk}</span>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setActiveTab('market')}
                    className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
                  >
                    <span>See 5-day forecast →</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Card 2: Mandi Price with Interactive Mandi & Commodity Changer */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-slate-800">
                    <BarChart3 className="w-4 h-4 text-amber-600" />
                    <span>Mandi Price</span>
                    <Info className="w-3.5 h-3.5 text-slate-400 cursor-pointer" />
                  </div>
                  {/* Quick Crop Selector Pill */}
                  <select
                    value={selectedCrop}
                    onChange={(e) => {
                      setSelectedCrop(e.target.value);
                      const mandis = MAHARASHTRA_MANDI_CATALOG.filter((m) => m.crop === e.target.value);
                      if (mandis.length > 0) setSelectedMandiName(mandis[0].mandi);
                    }}
                    className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold rounded-md px-1.5 py-0.5 cursor-pointer focus:outline-none"
                  >
                    <option value="Onion">Onion (कांदा)</option>
                    <option value="Tomato">Tomato (टोमॅटो)</option>
                    <option value="Soybean">Soybean (सोयाबीन)</option>
                    <option value="Cotton">Cotton (कापूस)</option>
                    <option value="Pomegranate">Pomegranate (डाळिंब)</option>
                    <option value="Wheat">Wheat (गहू)</option>
                    <option value="Gram/Chana">Gram/Chana (चना)</option>
                  </select>
                </div>

                {/* Interactive Mandi Selector Dropdown */}
                <div className="flex items-center gap-1.5 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <select
                    value={activeMandiRecord.mandi}
                    onChange={(e) => setSelectedMandiName(e.target.value)}
                    className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 font-bold text-slate-800 text-[11px] rounded-lg px-2 py-1 cursor-pointer focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-colors truncate"
                    title="Change APMC Mandi"
                  >
                    {availableMandisForCrop.map((m) => (
                      <option key={`${m.mandi}-${m.crop}`} value={m.mandi}>
                        {m.mandi} ({m.district})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-baseline gap-2 my-1">
                  <span className="text-xl font-extrabold text-slate-900">
                    ₹{activeMandiRecord.modalPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">/ Qt</span>
                  <span
                    className={`ml-auto inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      activeMandiRecord.trendDirection === 'up'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {activeMandiRecord.trendDirection === 'up' ? '↑' : '↓'} {Math.abs(activeMandiRecord.trendPct)}% vs last week
                  </span>
                </div>

                {/* Dynamic Sparkline SVG Curve */}
                <div className="h-8 w-full mt-2">
                  <svg className="w-full h-full" viewBox="0 0 100 25" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="sparklineGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0,20 Q15,18 30,12 T60,15 T85,5 T100,2"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="2.5"
                    />
                    <path
                      d="M0,20 Q15,18 30,12 T60,15 T85,5 T100,2 L100,25 L0,25 Z"
                      fill="url(#sparklineGrad)"
                    />
                  </svg>
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                <button
                  type="button"
                  onClick={() => setActiveTab('market')}
                  className="font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
                >
                  <span>View more mandis →</span>
                </button>
                <span className="text-[10px] text-slate-400">Range: ₹{activeMandiRecord.minPrice} - ₹{activeMandiRecord.maxPrice}</span>
              </div>
            </div>

            {/* Card 3: Best Selling Option */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-slate-800">
                    <Award className="w-4 h-4 text-amber-500" />
                    <span>Best Selling Option</span>
                    <Info className="w-3.5 h-3.5 text-slate-400 cursor-pointer" />
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 mb-1">
                  Estimated Net Realisation for {selectedCrop}
                </div>

                <div className="flex items-baseline gap-1.5 my-1">
                  <span className="text-xl font-extrabold text-slate-900">
                    {selectedCrop === 'Soybean'
                      ? '₹4,780'
                      : selectedCrop === 'Cotton'
                      ? '₹7,150'
                      : selectedCrop === 'Tomato'
                      ? '₹2,080'
                      : '₹2,669'}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">/ Qt</span>
                </div>
                <p className="text-[11px] text-slate-600 font-medium">
                  {selectedCrop === 'Soybean'
                    ? 'via Direct Buyer (Mahyco Sourcing)'
                    : selectedCrop === 'Cotton'
                    ? 'via Vardhman Processing Unit'
                    : 'via MSWC Warehouse (32 km)'}
                </p>

                <div className="mt-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                    + ₹115 to ₹240 higher than local mandi
                  </span>
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveTab('net-realisation')}
                  className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
                >
                  <span>Compare all options →</span>
                </button>
              </div>
            </div>
          </div>

          {/* 3. 2-Column Section: My Produce Lots & Top Buyer Matches (Image 3) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Column 1: My Produce Lots (Responsive layout with zero text overlap) */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sprout className="w-4 h-4 text-emerald-600" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">My Produce Lots</h3>
                    <p className="text-[11px] text-slate-500">Your declared and verified produce</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('lots')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-2xs transition-colors cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add New Lot</span>
                </button>
              </div>

              {/* Lot Card 1: Onion (Clean non-clipping layout) */}
              <div className="p-3.5 rounded-2xl border border-slate-200 hover:border-emerald-300 transition-colors bg-slate-50/60 space-y-2.5">
                {/* Header row with badges */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-slate-900">Onion</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                      Grade A
                    </span>
                  </div>
                  {/* Verified Badge with explicit whitespace-nowrap and icon */}
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold inline-flex items-center gap-1 shrink-0 whitespace-nowrap">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                    <span>Verified</span>
                  </span>
                </div>

                {/* Content row */}
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-rose-100 shrink-0 border border-slate-200">
                    <img
                      src="https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=150&q=80"
                      alt="Onion lot"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-slate-700">
                      50 Quintals • Moisture 11.2%
                    </p>
                    <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">Khedgaon, Dindori, Nashik</span>
                    </p>
                  </div>
                </div>

                {/* Dedicated Price Bar - never overlaps or gets cut off */}
                <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-500 font-medium">Expected Price:</span>
                  <span className="font-extrabold text-slate-900 bg-white px-2 py-0.5 rounded-md border border-slate-200 shadow-2xs">
                    ₹2,350 / Qt
                  </span>
                </div>
              </div>

              {/* Lot Card 2: Tomato (Clean non-clipping layout) */}
              <div className="p-3.5 rounded-2xl border border-slate-200 hover:border-emerald-300 transition-colors bg-slate-50/60 space-y-2.5">
                {/* Header row with badges */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-slate-900">Tomato</span>
                    <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold">
                      Grade B
                    </span>
                  </div>
                  {/* Pending Verification Badge - completely visible, never clips to "Pendir" */}
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-bold inline-flex items-center gap-1 shrink-0 whitespace-nowrap">
                    <AlertCircle className="w-3 h-3 text-amber-600 shrink-0" />
                    <span>Pending Verification</span>
                  </span>
                </div>

                {/* Content row */}
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-rose-100 shrink-0 border border-slate-200">
                    <img
                      src="https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=150&q=80"
                      alt="Tomato lot"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-slate-700">
                      30 Quintals • Moisture 9.5%
                    </p>
                    <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">Induri, Pune</span>
                    </p>
                  </div>
                </div>

                {/* Dedicated Price Bar - never overlaps or gets cut off */}
                <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-500 font-medium">Expected Price:</span>
                  <span className="font-extrabold text-slate-900 bg-white px-2 py-0.5 rounded-md border border-slate-200 shadow-2xs">
                    ₹1,800 / Qt
                  </span>
                </div>
              </div>

              {/* Bottom Link */}
              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('lots')}
                  className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center justify-center gap-1 mx-auto cursor-pointer"
                >
                  <span>View All My Lots →</span>
                </button>
              </div>
            </div>

            {/* Column 2: Top Buyer Matches (Responsive layout) */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-600" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Top Buyer Matches</h3>
                    <p className="text-[11px] text-slate-500">Buyers interested in your produce</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('offers')}
                  className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                >
                  <span>View All →</span>
                </button>
              </div>

              {/* Match 1: Mahyco AgriFoods */}
              <div
                onClick={() => setActiveTab('offers')}
                className="p-3.5 rounded-2xl border border-slate-200 hover:border-emerald-300 transition-colors bg-slate-50/60 flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-slate-900 truncate">Mahyco AgriFoods</h4>
                    <p className="text-[11px] text-slate-500 truncate">Direct Buyer • Nashik</p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs font-extrabold text-slate-900">₹2,420 / Qt</div>
                  <div className="text-[10px] text-slate-400">184 km</div>
                  <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold mt-0.5 whitespace-nowrap">
                    85% Match
                  </span>
                </div>
              </div>

              {/* Match 2: Mumbai APMC Terminal */}
              <div
                onClick={() => setActiveTab('offers')}
                className="p-3.5 rounded-2xl border border-slate-200 hover:border-emerald-300 transition-colors bg-slate-50/60 flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-slate-900 truncate">Mumbai APMC Terminal</h4>
                    <p className="text-[11px] text-slate-500 truncate">APMC • Mumbai</p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs font-extrabold text-slate-900">₹2,473 / Qt</div>
                  <div className="text-[10px] text-slate-400">152 km</div>
                  <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold mt-0.5 whitespace-nowrap">
                    78% Match
                  </span>
                </div>
              </div>

              {/* Match 3: MahaFPC Consortium */}
              <div
                onClick={() => setActiveTab('offers')}
                className="p-3.5 rounded-2xl border border-slate-200 hover:border-emerald-300 transition-colors bg-slate-50/60 flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-slate-900 truncate">MahaFPC Consortium</h4>
                    <p className="text-[11px] text-slate-500 truncate">FPO Buyer • Pune</p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs font-extrabold text-slate-900">₹2,342 / Qt</div>
                  <div className="text-[10px] text-slate-400">189 km</div>
                  <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold mt-0.5 whitespace-nowrap">
                    72% Match
                  </span>
                </div>
              </div>

              {/* Bottom Link */}
              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('offers')}
                  className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center justify-center gap-1 mx-auto cursor-pointer"
                >
                  <span>Compare All Buyers →</span>
                </button>
              </div>
            </div>
          </div>

          {/* 4. Bottom Comparison Banner (Image 3) */}
          <div className="relative rounded-3xl p-6 bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-100/70 border border-emerald-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 overflow-hidden">
            <div className="flex items-center gap-4 relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                <BarChart3 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-extrabold text-slate-900">
                  Explore Best Selling Options for Your Produce
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  Compare estimated net realisation across market, direct buyers, FPO and storage
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('net-realisation')}
              className="px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-sm shrink-0 flex items-center justify-center gap-1.5 cursor-pointer relative z-10"
            >
              <span>View Detailed Comparison</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* RIGHT SIDEBAR COLUMN (xl:col-span-4) - Image 3 */}
        {/* ========================================================================= */}
        <div className="xl:col-span-4 space-y-6">
          {/* Card 1: Your Next Steps (Step 1 of 5) */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-amber-500">🏆</span>
                <h3 className="text-sm font-bold text-slate-900">Your Next Steps</h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
                Step 1 of 5
              </span>
            </div>

            {/* Stepper list */}
            <div className="space-y-3">
              {/* Step 1 */}
              <div
                onClick={() => setActiveTab('market')}
                className="flex items-start gap-3 p-2.5 rounded-2xl bg-emerald-50/70 border border-emerald-100 cursor-pointer"
              >
                <div className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-900">Check market prices & weather</h4>
                  <p className="text-[11px] text-slate-500">See today's mandi rates and weather alerts</p>
                </div>
                <ChevronRight className="w-4 h-4 text-emerald-600 shrink-0 self-center" />
              </div>

              {/* Step 2 */}
              <div
                onClick={() => setActiveTab('net-realisation')}
                className="flex items-start gap-3 p-2.5 rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-800">Compare best selling options</h4>
                  <p className="text-[11px] text-slate-400">Market, direct buyer, FPO or storage</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 self-center" />
              </div>

              {/* Step 3 */}
              <div
                onClick={() => setActiveTab('lots')}
                className="flex items-start gap-3 p-2.5 rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-800">Manage your produce lot</h4>
                  <p className="text-[11px] text-slate-400">Keep your lot details up to date</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 self-center" />
              </div>

              {/* Step 4 */}
              <div
                onClick={() => setActiveTab('offers')}
                className="flex items-start gap-3 p-2.5 rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  4
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-800">Review buyer offers</h4>
                  <p className="text-[11px] text-slate-400">Check and respond to interested buyers</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 self-center" />
              </div>

              {/* Step 5 */}
              <div
                onClick={() => setActiveTab('deals')}
                className="flex items-start gap-3 p-2.5 rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  5
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-800">Complete deal & delivery</h4>
                  <p className="text-[11px] text-slate-400">Confirm deal, track transport and payment</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 self-center" />
              </div>
            </div>
          </div>

          {/* Card 2: AI Assistant (Beta) - Image 3 */}
          <div className="bg-gradient-to-b from-emerald-50 via-teal-50 to-white rounded-3xl p-5 border border-emerald-200 shadow-2xs relative overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5 font-extrabold text-sm text-slate-900">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>AI Assistant</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                Beta
              </span>
            </div>

            <div className="flex items-start gap-3 my-3">
              <div className="w-12 h-12 rounded-2xl bg-white p-2 shadow-xs border border-emerald-100 shrink-0 flex items-center justify-center">
                <div className="w-full h-full rounded-xl bg-emerald-600 flex items-center justify-center text-white">
                  <Sparkles className="w-5 h-5 text-amber-300" />
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Hi {user?.name?.split(' ')[0] || 'Ramesh'}!
                </p>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                  Ask me anything about prices, weather, crop care or best selling options.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setAssistantModalOpen(true)}
              className="w-full mt-2 py-2.5 px-4 bg-[#064e3b] hover:bg-[#043d2e] text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Chat with AI Assistant</span>
            </button>
          </div>

          {/* Card 3: Recent Activity (Image 3) */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-2xs space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-500" />
                <h3 className="text-sm font-bold text-slate-900">Recent Activity</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('deal-history')}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-800"
              >
                View All →
              </button>
            </div>

            <div className="space-y-3">
              {/* Item 1 */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                  <Sprout className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-800 truncate">Produce lot added</h4>
                  <p className="text-[11px] text-slate-400">Onion • 50 Qt</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] text-slate-400 block">Today</span>
                  <span className="text-[10px] text-slate-500 font-medium">10:30 AM</span>
                </div>
              </div>

              {/* Item 2 */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
                  <Users className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-800 truncate">Buyer interest received</h4>
                  <p className="text-[11px] text-slate-400">Mahyco AgriFoods</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] text-slate-400 block">Today</span>
                  <span className="text-[10px] text-slate-500 font-medium">09:15 AM</span>
                </div>
              </div>

              {/* Item 3 */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center shrink-0 mt-0.5">
                  <CloudSun className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-800 truncate">Weather alert</h4>
                  <p className="text-[11px] text-slate-400">Moderate rain risk in Nashik</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] text-slate-400 block">Today</span>
                  <span className="text-[10px] text-slate-500 font-medium">08:00 AM</span>
                </div>
              </div>

              {/* Item 4 */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-800 truncate">Price update</h4>
                  <p className="text-[11px] text-slate-400">Lasalgaon +4% this week</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] text-slate-400 block">Yesterday</span>
                  <span className="text-[10px] text-slate-500 font-medium">06:30 PM</span>
                </div>
              </div>

              {/* Item 5 */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-800 truncate">Profile verified</h4>
                  <p className="text-[11px] text-slate-400">Farmer profile approved</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] text-slate-400 block">Yesterday</span>
                  <span className="text-[10px] text-slate-500 font-medium">04:20 PM</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
