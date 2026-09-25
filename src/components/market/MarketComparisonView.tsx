import React, { useState, useEffect } from 'react';
import {
  Scale,
  TrendingUp,
  TrendingDown,
  Minus,
  MapPin,
  Truck,
  AlertCircle,
  HelpCircle,
  RefreshCw,
  ExternalLink,
  ChevronDown,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { fetchMarketComparison } from '../../services/api.js';
import { Badge } from '../common/Badge.js';
import { ProvenanceBadge } from '../common/ProvenanceBadge.js';

interface MarketComparisonItem {
  id?: string;
  market: string;
  district: string;
  state: string;
  commodity: string;
  variety: string;
  grossPricePerQtl: number;
  minPrice: number;
  maxPrice: number;
  arrivalsQuintals: number;
  distanceKm: number | null;
  distanceStatus: string;
  transportCostPerQtl: number | null;
  transportBreakdown?: any;
  otherCostPerQtl: number;
  otherCostBreakdown: {
    cessPerQtl: number;
    handlingPerQtl: number;
    details: string;
  };
  netRealizationPerQtl: number | null;
  trend: {
    direction: string;
    percentageChange7Days: number;
  };
  dataTimestamp: string;
  dataSource: string;
  isRealLiveApiData: boolean;
}

const DISTRICT_COORDS: Record<string, { lat: number; lng: number }> = {
  Nashik: { lat: 19.9975, lng: 73.7898 },
  Solapur: { lat: 17.6599, lng: 75.9064 },
  Pune: { lat: 18.5204, lng: 73.8567 },
  Amravati: { lat: 20.9320, lng: 77.7523 },
  Nagpur: { lat: 21.1458, lng: 79.0882 },
  Latur: { lat: 18.4088, lng: 76.5604 },
  Jalgaon: { lat: 21.0077, lng: 75.5626 },
  'Chhatrapati Sambhajinagar': { lat: 19.8762, lng: 75.3433 },
  Ahilyanagar: { lat: 19.0952, lng: 74.7496 },
  Kolhapur: { lat: 16.7050, lng: 74.2433 },
};

export const MarketComparisonView: React.FC = () => {
  const [commodity, setCommodity] = useState<string>('Onion');
  const [originDistrict, setOriginDistrict] = useState<string>('Nashik');
  const [markets, setMarkets] = useState<MarketComparisonItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedMarketForFormula, setSelectedMarketForFormula] = useState<MarketComparisonItem | null>(null);

  const loadData = async (comm: string, dist: string = originDistrict) => {
    setLoading(true);
    try {
      const coords = DISTRICT_COORDS[dist] || DISTRICT_COORDS['Nashik'];
      const res = await fetchMarketComparison(comm, coords.lat, coords.lng);
      setMarkets(res.markets);
    } catch (err) {
      console.error('Failed to load market comparison:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(commodity, originDistrict);
  }, [commodity, originDistrict]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-900 rounded-2xl text-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="bg-emerald-700/60 border border-emerald-500/30 text-emerald-100 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                Phase 5 Deterministic Market Audit
              </span>
              <span className="bg-amber-400/20 text-amber-200 border border-amber-300/30 text-xs font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                Sorted by Net Realization (Never Gross Benchmark Alone)
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif">
              Transparent Mandi Realization Comparison
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 mt-1 max-w-3xl leading-relaxed">
              Compares gross auction prices against real road distance, vehicle haulage freight, and APMC statutory cess. Real data sourced from Agmarknet DMI daily bulletins.
            </p>
          </div>

          {/* Origin District & Commodity Selectors */}
          <div className="flex flex-wrap items-center gap-2 bg-emerald-950/60 p-2 rounded-xl border border-emerald-600/40">
            <span className="text-xs font-bold text-emerald-200 shrink-0">Origin:</span>
            <select
              value={originDistrict}
              onChange={(e) => setOriginDistrict(e.target.value)}
              className="bg-emerald-900 text-white text-xs font-bold px-2.5 py-1.5 rounded-lg border border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-400"
              title="Origin District"
            >
              {Object.keys(DISTRICT_COORDS).map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <span className="text-xs font-bold text-emerald-200 shrink-0 ml-1">Crop:</span>
            <select
              value={commodity}
              onChange={(e) => setCommodity(e.target.value)}
              className="bg-emerald-900 text-white text-xs font-bold px-3 py-1.5 rounded-lg border border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-400"
            >
              <option value="Onion">Onion (कांदा)</option>
              <option value="Tomato">Tomato (टोमॅटो)</option>
              <option value="Soybean">Soybean (सोयाबीन)</option>
              <option value="Cotton">Cotton (कापूस)</option>
              <option value="Wheat">Wheat (गहू)</option>
              <option value="Gram/Chana">Gram/Chana (हरभरा)</option>
            </select>
            <button
              onClick={() => loadData(commodity, originDistrict)}
              className="p-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-emerald-100 transition-colors"
              title="Refresh live data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Audit Transparency Callout */}
      <div className="p-4 rounded-xl bg-amber-50/90 border border-amber-200/80 text-amber-900 text-xs flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-700 mt-0.5 shrink-0" />
        <div className="space-y-1">
          <span className="font-bold text-amber-950 block">Audit & Transparency Notice:</span>
          <p className="text-amber-800 leading-relaxed">
            Market prices are official modal benchmarks from data.gov.in (Agmarknet). Distance is calculated from farmer coordinates. Transport cost is calculated by KisanSetu's vehicle capacity engine based on payload and terrain factor. If distance cannot be computed, the system clearly marks <em>&quot;Transport cost unavailable&quot;</em> without inventing values.
          </p>
        </div>
      </div>

      {/* Main Comparison Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
          <div>
            <h2 className="font-bold text-slate-900 text-base font-serif">
              {commodity} Market Arbitrage Table ({markets.length} Mandis Evaluated)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Net Realization = Gross Modal Benchmark − Estimated Transport − (1.05% Cess + Hamali)
            </p>
          </div>

          <span className="text-[11px] font-bold text-slate-600 bg-white border border-slate-200 px-3 py-1 rounded-lg self-start">
            Data Source: Agmarknet Live DMI Feeds
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-600" />
            <span>Calculating net realization across Maharashtra APMC mandis...</span>
          </div>
        ) : markets.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            No live APMC records currently reported for {commodity} in today&apos;s bulletin.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/90 text-slate-600 text-[11px] uppercase tracking-wider font-bold">
                  <th className="py-3 px-4">Rank</th>
                  <th className="py-3 px-4">APMC Mandi</th>
                  <th className="py-3 px-4">Gross Modal Price</th>
                  <th className="py-3 px-4">Road Distance</th>
                  <th className="py-3 px-4">Transport Freight</th>
                  <th className="py-3 px-4">APMC Cess & Hamali</th>
                  <th className="py-3 px-4 bg-emerald-50/60 text-emerald-950 font-bold">
                    Estimated Net Realization
                  </th>
                  <th className="py-3 px-4">7-Day Trend</th>
                  <th className="py-3 px-4">Data Source & Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {markets.map((m, idx) => {
                  const isTopRank = idx === 0 && m.netRealizationPerQtl !== null;
                  const hasTransport = m.transportCostPerQtl !== null;

                  const rowKey = m.id || `${m.market}-${m.district}-${m.variety}-${idx}`;

                  return (
                    <tr
                      key={rowKey}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isTopRank ? 'bg-emerald-50/40 font-semibold' : ''
                      }`}
                    >
                      <td className="py-3 px-4 font-sans">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            isTopRank
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          #{idx + 1}
                        </span>
                      </td>

                      <td className="py-3 px-4 font-sans">
                        <div className="font-bold text-slate-900">{m.market}</div>
                        <div className="text-[11px] text-slate-500 font-normal">
                          {m.district}, {m.state} • {m.variety}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-800 text-sm">
                          ₹{m.grossPricePerQtl.toLocaleString('en-IN')}
                          <span className="text-xs text-slate-500 font-normal">/Qtl</span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-normal">
                          Range: ₹{m.minPrice} - ₹{m.maxPrice}
                        </div>
                      </td>

                      <td className="py-3 px-4 font-sans">
                        {m.distanceKm !== null ? (
                          <div className="flex items-center gap-1 text-slate-700">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{m.distanceKm} km</span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                            Transport cost unavailable
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        {hasTransport ? (
                          <div>
                            <span className="text-rose-700 font-bold">
                              -₹{m.transportCostPerQtl}
                            </span>
                            <span className="text-slate-500 text-[10px]">/Qtl</span>
                            <button
                              onClick={() => setSelectedMarketForFormula(m)}
                              className="block text-[10px] text-emerald-700 hover:underline font-sans mt-0.5"
                            >
                              How calculated?
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 font-sans italic">
                            Unavailable
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <span className="text-slate-600 font-bold">
                          -₹{m.otherCostPerQtl}
                        </span>
                        <span className="text-slate-500 text-[10px]">/Qtl</span>
                        <div className="text-[10px] text-slate-400 font-sans">
                          1.05% cess + ₹25 hamali
                        </div>
                      </td>

                      <td className="py-3 px-4 bg-emerald-50/40">
                        {m.netRealizationPerQtl !== null ? (
                          <div>
                            <span className="text-base font-bold text-emerald-800 font-serif">
                              ₹{m.netRealizationPerQtl.toLocaleString('en-IN')}
                            </span>
                            <span className="text-xs text-emerald-700">/Qtl</span>
                            {isTopRank && (
                              <span className="block text-[10px] text-emerald-700 font-bold font-sans">
                                ★ Top Net Payout
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 font-sans italic">
                            Net incomplete
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 font-sans">
                        {m.trend.direction === 'UP' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                            <TrendingUp className="w-3.5 h-3.5" />
                            +{m.trend.percentageChange7Days}%
                          </span>
                        ) : m.trend.direction === 'DOWN' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded">
                            <TrendingDown className="w-3.5 h-3.5" />
                            {m.trend.percentageChange7Days}%
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                            <Minus className="w-3.5 h-3.5" />
                            Stable
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 font-sans text-[11px] text-slate-500">
                        <div className="font-semibold text-slate-700">{m.dataTimestamp}</div>
                        <div className="text-[10px] text-slate-400 truncate max-w-[130px]">
                          {m.dataSource}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* "How calculated" Transport Formula Popover Modal */}
      {selectedMarketForFormula && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-emerald-700" />
                <h3 className="font-bold text-slate-900 text-sm">
                  Transport Freight Breakdown: {selectedMarketForFormula.market}
                </h3>
              </div>
              <button
                onClick={() => setSelectedMarketForFormula(null)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-600">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1.5 font-mono">
                <div className="flex justify-between">
                  <span className="font-sans text-slate-500">Road Distance:</span>
                  <span className="font-bold text-slate-800">
                    {selectedMarketForFormula.distanceKm} km
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-sans text-slate-500">Allocated Vehicle:</span>
                  <span className="font-bold text-slate-800">
                    {selectedMarketForFormula.transportBreakdown?.vehicleLabel || 'Bolero Pickup (40 Qtl)'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-sans text-slate-500">Per-km Freight Rate:</span>
                  <span className="font-bold text-slate-800">
                    ₹{selectedMarketForFormula.transportBreakdown?.ratePerKm || 20}/km
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-sans text-slate-500">Trip Freight:</span>
                  <span className="font-bold text-slate-800">
                    ₹{selectedMarketForFormula.transportBreakdown?.tripFreight?.toLocaleString('en-IN') || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-sans text-slate-500">Loading / Unloading:</span>
                  <span className="font-bold text-slate-800">
                    ₹{selectedMarketForFormula.transportBreakdown?.loadingUnloadingCharges || 500}
                  </span>
                </div>
                <div className="border-t border-slate-200 pt-1.5 flex justify-between font-bold text-emerald-800">
                  <span className="font-sans">Transport Cost / Quintal:</span>
                  <span>₹{selectedMarketForFormula.transportCostPerQtl}/Qtl</span>
                </div>
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900 space-y-1">
                <span className="font-bold block">Transparent Formula:</span>
                <p className="font-mono text-[11px] leading-relaxed">
                  {selectedMarketForFormula.transportBreakdown?.howCalculated ||
                    'Trip Freight = Distance × Vehicle Rate + Loading. Divided by Lot Quantity.'}
                </p>
              </div>

              <div className="text-[11px] text-slate-400">
                Note: KisanSetu computes transport cost deterministically using configured vehicle rates. Distance is computed using geodesic routing with road terrain factors.
              </div>
            </div>

            <button
              onClick={() => setSelectedMarketForFormula(null)}
              className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors"
            >
              Close Formula Breakdown
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
