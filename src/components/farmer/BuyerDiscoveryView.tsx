import React, { useEffect, useState } from 'react';
import {
  Search,
  Building2,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  DollarSign,
  Send,
  Star,
  ArrowRight,
  Info,
  Layers,
  Sparkles,
  Navigation,
  ExternalLink,
  Compass,
  PackageCheck,
  MessageSquareDiff,
  Eye,
} from 'lucide-react';
import { fetchProduceLots, fetchFarmerMatches, createOffer } from '../../services/api.js';
import { MatchResult, ProduceLot } from '../../types.js';
import { Badge } from '../common/Badge.js';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { GoogleRouteModal } from '../common/GoogleRouteModal.js';
import { getGoogleMapsDirectionsUrl } from '../../utils/googleMapsLoader.js';

export const BuyerDiscoveryView: React.FC = () => {
  const { user, setActiveTab, selectedTargetBuyerId, setSelectedTargetBuyerId } = useAuth();
  const { language, formatNumber } = useLanguage();
  const [lots, setLots] = useState<ProduceLot[]>([]);
  const [selectedLotId, setSelectedLotId] = useState<string>('');
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [requestSuccess, setRequestSuccess] = useState<string | null>(null);
  const [selectedRouteMatch, setSelectedRouteMatch] = useState<MatchResult | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const lotData = await fetchProduceLots(user?.id || 'user-farmer-1');
        setLots(lotData);
        if (lotData.length > 0) {
          const firstLotId = lotData[0].id;
          setSelectedLotId(firstLotId);
          loadMatchesForLot(firstLotId);
        }
      } catch (err) {
        console.error('Buyer discovery error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user?.id]);

  const loadMatchesForLot = async (lotId: string) => {
    try {
      const res = await fetchFarmerMatches(lotId);
      setMatches(res.matches || []);
    } catch (err) {
      console.error('Failed to load matches:', err);
    }
  };

  const handleLotSelect = (lotId: string) => {
    setSelectedLotId(lotId);
    loadMatchesForLot(lotId);
  };

  const selectedLot = lots.find((l) => l.id === selectedLotId) || lots[0];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold font-serif text-slate-900 tracking-tight">
              Verified Buyer Discovery & Scoring
            </h1>
            <Badge variant="blue" size="sm">
              Deterministic Matching
            </Badge>
          </div>
          <p className="text-xs text-slate-500">
            Algorithmic pairing of your registered produce lots against verified corporate, exporter, and processor demand.
          </p>
        </div>

        {/* Lot Selector */}
        {lots.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Produce Lot:</span>
            <select
              value={selectedLotId}
              onChange={(e) => handleLotSelect(e.target.value)}
              className="bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-emerald-600/30"
            >
              {lots.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.crop} ({l.variety}) • {l.quantityQuintals} Qtl • ₹{l.expectedPricePerQtl}/Qtl
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Stage 3 Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-100/80 border border-slate-200/80 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('lots')}
          className="px-3 py-1.5 rounded-lg text-slate-700 hover:bg-white hover:text-slate-900 font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
        >
          <PackageCheck className="w-3.5 h-3.5 text-slate-500" />
          <span>
            {language === 'mr'
              ? `१. माझा शेतमाल (${formatNumber(lots.length)})`
              : `1. My Harvest Lots (${lots.length})`}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('matches')}
          className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-bold text-xs shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Search className="w-3.5 h-3.5 text-white" />
          <span>
            {language === 'mr'
              ? `२. खरेदीदार शोध (${formatNumber(matches.length)})`
              : `2. Direct Buyers Search (${matches.length})`}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('offers')}
          className="px-3 py-1.5 rounded-lg text-slate-700 hover:bg-white hover:text-slate-900 font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
        >
          <MessageSquareDiff className="w-3.5 h-3.5 text-slate-500" />
          <span>
            {language === 'mr' ? '३. आलेले प्रस्ताव व बोली' : '3. Incoming Buyer Offers & Bids'}
          </span>
        </button>
      </div>

      {requestSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{requestSuccess}</span>
        </div>
      )}

      {/* Selected Lot Metadata strip */}
      {selectedLot && (
        <div className="p-4 rounded-xl bg-slate-900 text-white flex flex-wrap items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center font-bold font-serif text-white">
              {selectedLot.crop.slice(0, 2)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-white">{selectedLot.crop}</span>
                <span className="text-xs text-slate-300">({selectedLot.variety})</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 font-semibold">
                  {selectedLot.grade}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {selectedLot.quantityQuintals} Quintals • Farmgate at {selectedLot.village}, {selectedLot.district} • Target: ₹{selectedLot.expectedPricePerQtl}/Qtl
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <div>
              <span className="text-slate-400 block text-[10px]">Moisture</span>
              <span className="text-emerald-400 font-bold">{selectedLot.moisturePercentage}%</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Packaging</span>
              <span className="text-slate-200 font-medium">{selectedLot.packagingType}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Matches</span>
              <span className="text-emerald-400 font-bold">{matches.length} Eligible</span>
            </div>
          </div>
        </div>
      )}

      {/* Matching criteria stays available without taking over the page. */}
      <details className="group rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
        <summary className="flex cursor-pointer list-none items-center gap-2 p-3 font-bold text-slate-800">
          <Eye className="w-4 h-4 text-emerald-600" />
          <span>View how buyers are matched</span>
          <span className="ml-auto text-slate-400 group-open:rotate-180 transition-transform">⌄</span>
        </summary>
        <div className="space-y-2 px-3 pb-3">
          <div className="flex items-center gap-2 font-bold text-slate-800">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>100-point matching formula</span>
          </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px] text-slate-700">
          <div className="p-2 rounded bg-white border border-slate-200">
            <span className="font-bold block text-slate-900">Price Alignment: 40%</span>
            <span>Buyer Target vs Expected</span>
          </div>
          <div className="p-2 rounded bg-white border border-slate-200">
            <span className="font-bold block text-slate-900">Transit Distance: 25%</span>
            <span>Closer proximity = lower freight</span>
          </div>
          <div className="p-2 rounded bg-white border border-slate-200">
            <span className="font-bold block text-slate-900">Quality Match: 20%</span>
            <span>Grade A compliance & moisture</span>
          </div>
          <div className="p-2 rounded bg-white border border-slate-200">
            <span className="font-bold block text-slate-900">Buyer Trust: 15%</span>
            <span>GST & payment terms recorded</span>
          </div>
        </div>
        </div>
      </details>

      {/* Matched Buyers List */}
      {selectedTargetBuyerId && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-900 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>
              Pre-selected buyer recommendation: <strong>{selectedTargetBuyerId}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedTargetBuyerId(null)}
            className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 underline cursor-pointer"
          >
            Clear selection
          </button>
        </div>
      )}

      <div className="space-y-4">
        {matches.map((item, idx) => {
          const isTargeted =
            selectedTargetBuyerId &&
            (item.buyerOrg.toLowerCase().includes(selectedTargetBuyerId.toLowerCase()) ||
              selectedTargetBuyerId.toLowerCase().includes(item.buyerOrg.toLowerCase()) ||
              item.id.toLowerCase() === selectedTargetBuyerId.toLowerCase());

          return (
            <div
              key={item.id}
              className={`bg-white rounded-2xl border p-5 shadow-xs transition-all space-y-3 ${
                isTargeted
                  ? 'border-emerald-500 ring-2 ring-emerald-500/40 bg-emerald-50/10'
                  : 'border-slate-200/90 hover:border-emerald-300'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono">
                      Match Rank #{idx + 1}
                    </span>
                    {isTargeted && (
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-600 text-white flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        <span>Chosen Recommendation</span>
                      </span>
                    )}
                    <h3 className="text-base font-bold text-slate-900 font-serif">
                      {item.buyerOrg}
                    </h3>
                  <Badge variant="blue" size="sm">
                    Verified Corporate Buyer
                  </Badge>
                  <span className="text-xs text-slate-500 font-medium">
                    Buyer Rep: {item.buyerName}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <p className="text-xs text-slate-600">
                    Demand Quantity: <span className="font-semibold text-slate-800">{item.demandQuantity} Qtl</span>
                  </p>
                  <span className="text-slate-300">•</span>
                  <button
                    onClick={() => setSelectedRouteMatch(item)}
                    className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded-md transition-colors cursor-pointer border border-emerald-200"
                    title="View route from your farm to buyer location on Google Maps"
                  >
                    <Compass className="w-3 h-3 text-emerald-600 shrink-0" />
                    <span>Transit Distance: {item.distanceKm} km (~{item.estimatedTransitHours} hrs)</span>
                  </button>
                </div>
              </div>

              {/* Overall Match Score */}
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                    Match Score
                  </span>
                  <div className="text-2xl font-bold font-serif text-emerald-700">
                    {item.score}/100
                  </div>
                </div>
                <div className="w-12 h-12 rounded-full border-4 border-emerald-500/30 flex items-center justify-center font-bold text-xs text-emerald-800 bg-emerald-50">
                  {item.score}%
                </div>
              </div>
            </div>

            {/* Subscores and reasons are available on demand. */}
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center gap-2 py-2 text-xs font-semibold text-emerald-700">
                <Eye className="w-4 h-4" />
                <span>View score details and match reasons</span>
                <span className="text-slate-400 group-open:rotate-180 transition-transform">⌄</span>
              </summary>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-sans font-bold">
                  Price Score (40%)
                </span>
                <span className="font-bold text-slate-900 text-sm">
                  {item.scoreBreakdown.priceAlignment}/40
                </span>
                <span className="text-[10px] text-slate-500 block font-sans">
                  Target: ₹{item.buyerTargetPrice}/Qtl
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-sans font-bold">
                  Proximity Score (25%)
                </span>
                <span className="font-bold text-slate-900 text-sm">
                  {item.scoreBreakdown.proximityScore}/25
                </span>
                <span className="text-[10px] text-slate-500 block font-sans">
                  {item.distanceKm} km transit
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-sans font-bold">
                  Quality Score (20%)
                </span>
                <span className="font-bold text-slate-900 text-sm">
                  {item.scoreBreakdown.gradeMatchScore}/20
                </span>
                <span className="text-[10px] text-slate-500 block font-sans">
                  Grade A Verified
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-sans font-bold">
                  Trust & payment history (15%)
                </span>
                <span className="font-bold text-slate-900 text-sm">
                  {item.scoreBreakdown.buyerTrustScore}/15
                </span>
                <span className="text-[10px] text-emerald-700 block font-sans font-semibold">
                  Payment terms recorded
                </span>
              </div>
            </div>

            {/* Why This Match Was Scored */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600 space-y-1">
              <span className="font-bold text-slate-800 text-[11px] block">Transparent Match Reasoning:</span>
              {item.reasons.map((r: string, i: number) => (
                <div key={i} className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{r}</span>
                </div>
              ))}
            </div>
            </details>

            {/* Action Bar */}
            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                Payment Terms: <span className="font-semibold text-slate-800">Bank payment after verified delivery</span>
              </span>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => setSelectedRouteMatch(item)}
                  className="px-3 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                  title="View driving route and distance on Google Maps"
                >
                  <Navigation className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Google Maps Route</span>
                </button>

                <button
                  onClick={() => setActiveTab('offers')}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>View / Accept Buyer Offer</span>
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>

      {/* Farmer Next Step Callout */}
      <div className="bg-gradient-to-r from-emerald-800 to-emerald-950 text-white rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider mb-1">
            पायरी ३ पूर्ण झाली? (Completed Step 3?)
          </div>
          <h4 className="text-base font-bold font-serif">
            आता झालेला सौदा व बँक पेमेंट तपासा (Track Deals & Bank Payment)
          </h4>
          <p className="text-xs text-emerald-100/80 mt-0.5 max-w-2xl">
            खरेदीदाराने मंजूर केलेला सौदा, वाहनाचे थेट लोकेशन आणि बँक पेमेंटची नोंद तपासा.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('deals')}
          className="px-5 py-2.5 rounded-xl bg-white text-emerald-900 hover:bg-emerald-50 text-xs font-bold transition-all shadow-sm flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <span>पुढील पायरी ४: सौदा व पेमेंट तपासा</span>
          <ArrowRight className="w-4 h-4 text-emerald-700" />
        </button>
      </div>

      {/* Google Route & Distance Modal */}
      {selectedRouteMatch && (
        <GoogleRouteModal
          isOpen={!!selectedRouteMatch}
          onClose={() => setSelectedRouteMatch(null)}
          origin={{
            name: selectedRouteMatch.originCoordinates?.name || 'Farmer Farmgate',
            lat: selectedRouteMatch.originCoordinates?.lat || 18.4088,
            lng: selectedRouteMatch.originCoordinates?.lng || 76.5604,
          }}
          destination={{
            name: selectedRouteMatch.destinationCoordinates?.name || selectedRouteMatch.buyerOrg,
            lat: selectedRouteMatch.destinationCoordinates?.lat || 18.4088,
            lng: selectedRouteMatch.destinationCoordinates?.lng || 76.5604,
          }}
          distanceKm={selectedRouteMatch.distanceKm}
          transitHours={selectedRouteMatch.estimatedTransitHours}
          channelType="DIRECT_BUYER"
          buyerOrMarketName={selectedRouteMatch.buyerOrg}
          grossPrice={selectedRouteMatch.buyerTargetPrice}
        />
      )}
    </div>
  );
};
