import React, { useEffect, useState } from 'react';
import {
  Scale,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Warehouse,
  Building2,
  Briefcase,
  Store,
  Info,
  DollarSign,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  CheckSquare,
  Square,
  MapPin,
  Clock,
  Award,
  Layers,
  HelpCircle,
  Truck,
  SlidersHorizontal,
  X,
  Navigation,
  Compass,
  ExternalLink,
} from 'lucide-react';
import { fetchProduceLots, fetchRecommendations } from '../../services/api.js';
import {
  NetRealisationOption,
  ProduceLot,
  RecommendationCategory,
} from '../../types.js';
import { Badge } from '../common/Badge.js';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { GoogleRouteModal } from '../common/GoogleRouteModal.js';
import { DecisionAssistantPanel } from '../recommendations/DecisionAssistantPanel.js';

interface CategoryFilter {
  id: RecommendationCategory;
  label: { en: string; mr: string };
  description: { en: string; mr: string };
}

const CATEGORY_FILTERS: CategoryFilter[] = [
  {
    id: 'ALL',
    label: { en: 'All Ranked Options', mr: 'सर्व उपलब्ध पर्याय' },
    description: { en: 'Complete evaluation of all eligible channels', mr: 'सर्व विक्री मार्गांचे एकत्रित मूल्यमापन' },
  },
  {
    id: 'HIGHEST_NET',
    label: { en: 'Highest Net Realisation', mr: 'सर्वाधिक निव्वळ नफा (जास्त पैसे)' },
    description: { en: 'Options giving top in-pocket bank payout', mr: 'सर्व खर्च वजा जाता सर्वाधिक बँक खात्यात पैसे' },
  },
  {
    id: 'BEST_BUYER',
    label: { en: 'Best Verified Buyers', mr: 'खात्रीशीर नोंदणीकृत खरेदीदार' },
    description: { en: 'Institutional buyers with 100% Escrow funding', mr: '१००% बँक एस्क्रो हमी असलेले मोठे खरेदीदार' },
  },
  {
    id: 'LOWEST_FREIGHT',
    label: { en: 'Lowest Transport Cost', mr: 'कमीत कमी वाहतूक खर्च' },
    description: { en: 'Zero-freight or subsidized short-haul options', mr: 'शून्य वाहतूक भाडे किंवा जवळचे पर्याय' },
  },
  {
    id: 'STRONG_DEMAND',
    label: { en: 'Strong Buyer Demand', mr: 'मोठी खरेदी मागणी' },
    description: { en: 'High-volume absorption with immediate intake', mr: 'एकाच वेळी संपूर्ण माल घेणारे खरेदीदार' },
  },
  {
    id: 'CLOSEST',
    label: { en: 'Closest Options (<35 km)', mr: 'जवळचे पर्याय (<३५ किमी)' },
    description: { en: 'Nearby collection points minimizing transit risk', mr: 'कमी अंतर व तातडीचे वजन' },
  },
  {
    id: 'IMMEDIATE',
    label: { en: 'Immediate Sale', mr: 'आजच तातडीची विक्री' },
    description: { en: 'Same-day or next-day liquidation', mr: '२४ तासांत विक्री व पेमेंट' },
  },
  {
    id: 'STORAGE_WAIT',
    label: { en: 'Store & Wait (Optimal Window)', mr: 'गोदाम साठवणूक (भाववाढ होईपर्यंत)' },
    description: { en: 'Scientific warehousing capturing seasonal price recovery', mr: 'हंगामी भाववाढीसाठी वैज्ञानिक वखार साठवणूक' },
  },
];

export const NetRealisationMatrix: React.FC = () => {
  const {
    setActiveTab,
    user,
    role,
    setSelectedTargetWarehouseId,
    setSelectedTargetBuyerId,
    setSelectedTargetMandiName,
  } = useAuth();
  const { language, t, formatNumber } = useLanguage();
  const [lots, setLots] = useState<ProduceLot[]>([]);
  const [selectedLotId, setSelectedLotId] = useState<string>('');
  const [options, setOptions] = useState<NetRealisationOption[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeCategory, setActiveCategory] = useState<RecommendationCategory>('ALL');
  const [showAllOptions, setShowAllOptions] = useState<boolean>(false);
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);
  const [inspectingOption, setInspectingOption] = useState<NetRealisationOption | null>(null);
  const [showScoreModal, setShowScoreModal] = useState<NetRealisationOption | null>(null);
  const [selectedRouteOption, setSelectedRouteOption] = useState<NetRealisationOption | null>(null);

  useEffect(() => {
    async function loadLots() {
      try {
        const lotList = await fetchProduceLots(user?.id || 'user-farmer-1');
        setLots(lotList);
        if (lotList.length > 0) {
          const firstLotId = lotList[0].id;
          setSelectedLotId(firstLotId);
          await loadRecs(firstLotId);
        }
      } catch (err) {
        console.error('Error loading lots:', err);
      } finally {
        setLoading(false);
      }
    }
    loadLots();
  }, [user?.id]);

  const loadRecs = async (lotId: string) => {
    setLoading(true);
    try {
      const data = await fetchRecommendations(lotId);
      const recs = data.options || [];
      setOptions(recs);
      // Auto-select top 2 for comparison initially
      if (recs.length >= 2) {
        setSelectedForCompare([recs[0].id, recs[1].id]);
      } else if (recs.length === 1) {
        setSelectedForCompare([recs[0].id]);
      } else {
        setSelectedForCompare([]);
      }
    } catch (err) {
      console.error('Error loading recommendations:', err);
      setOptions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLotChange = (lotId: string) => {
    setSelectedLotId(lotId);
    loadRecs(lotId);
  };

  const selectedLot = lots.find((l) => l.id === selectedLotId) || lots[0];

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

  // Filter options based on active category
  const filteredOptions = options.filter((opt) => {
    if (activeCategory === 'ALL') return true;
    return opt.categoryTags?.includes(activeCategory);
  });

  // Display top 4 initially unless showAllOptions is toggled
  const displayLimit = showAllOptions ? filteredOptions.length : Math.min(4, filteredOptions.length);
  const visibleOptions = filteredOptions.slice(0, displayLimit);
  const hiddenCount = Math.max(0, filteredOptions.length - 4);

  // Toggle option selection for comparison
  const toggleCompare = (id: string) => {
    if (selectedForCompare.includes(id)) {
      setSelectedForCompare(selectedForCompare.filter((item) => item !== id));
    } else {
      if (selectedForCompare.length >= 4) {
        // limit to 4 comparisons max
        setSelectedForCompare([...selectedForCompare.slice(1), id]);
      } else {
        setSelectedForCompare([...selectedForCompare, id]);
      }
    }
  };

  const comparedOptionsList = options.filter((o) => selectedForCompare.includes(o.id));

  const handleSelectOptionFromAssistant = (optionId: string) => {
    const opt = options.find((o) => o.id === optionId);
    if (opt) {
      setInspectingOption(opt);
    }
  };

  const handleOpenRouteFromAssistant = (opt: NetRealisationOption) => {
    setSelectedRouteOption(opt);
  };

  const handleProceedWithOption = (opt: NetRealisationOption) => {
    if (opt.channelType === 'STORAGE_HOLD_30D') {
      setSelectedTargetWarehouseId(opt.referenceEntityId || opt.buyerOrMarketName);
      setActiveTab('storage');
    } else if (opt.channelType === 'DIRECT_BUYER') {
      setSelectedTargetBuyerId(opt.referenceEntityId || opt.buyerOrMarketName);
      setActiveTab('matches');
    } else if (opt.channelType === 'APMC_MANDI') {
      setSelectedTargetMandiName(opt.buyerOrMarketName);
      setActiveTab('market');
    } else if (opt.channelType === 'FPO_AGGREGATION') {
      setSelectedTargetBuyerId(opt.buyerOrMarketName);
      setActiveTab('matches');
    } else {
      setActiveTab('deals');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 pb-12">
      {/* Header & Unified Prominent Lot Selector */}
      <div className="bg-gradient-to-r from-emerald-900 via-slate-900 to-slate-900 text-white rounded-2xl p-4 sm:p-5 shadow-md border border-emerald-500/30">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Active Lot Overview */}
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-400 flex items-center justify-center shrink-0 shadow-inner">
              <Scale className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
                  {language === 'mr' ? 'निवडलेला शेतीमाल' : 'Active Produce Lot'}
                </span>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs text-emerald-300/90 font-medium">
                  {selectedLot?.village ? `${selectedLot.village}, ` : ''}{selectedLot?.district}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight mt-0.5">
                🌾 {selectedLot?.crop} ({selectedLot?.variety}) • {selectedLot?.quantityQuintals || 50} {language === 'mr' ? 'क्विंटल' : 'Qtl'}
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                {language === 'mr'
                  ? `प्रत: ${selectedLot?.grade || 'A'} • वाहतूक भाडे व सर्व कपाती वजा करून खिशात राहणाऱ्या नफ्याची थेट पडताळणी`
                  : `Grade ${selectedLot?.grade || 'A'} • Live comparison of net earnings after all transport freight & cess deductions`}
              </p>
            </div>
          </div>

          {/* Prominent Lot Switching Control */}
          {lots.length > 0 && (
            <div className="flex items-center gap-2.5 bg-slate-800/90 border border-emerald-500/40 p-2 sm:p-2.5 rounded-xl self-start lg:self-auto shrink-0 shadow-inner">
              <label htmlFor="lot-switcher" className="text-xs font-bold text-emerald-300 whitespace-nowrap pl-1">
                {language === 'mr' ? '🔄 माल बदला:' : '🔄 Switch Lot:'}
              </label>
              <select
                id="lot-switcher"
                value={selectedLotId}
                onChange={(e) => handleLotChange(e.target.value)}
                className="bg-slate-900 border border-slate-700 hover:border-emerald-400 focus:border-emerald-500 rounded-lg px-3 py-1.5 text-xs font-bold text-white focus:ring-2 focus:ring-emerald-500 cursor-pointer transition-all"
              >
                {lots.map((l) => (
                  <option key={l.id} value={l.id} className="bg-slate-900 text-white">
                    {l.crop} ({l.variety}) • {l.quantityQuintals} {language === 'mr' ? 'क्विंटल' : 'Qtl'} • प्रत {l.grade}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* KisanSetu AI Decision Engine & Dispatch Advisor (Customer Perspective: Top 3 Fast Cash & Zero Waste) */}
      {selectedLot && options.length > 0 && (
        <DecisionAssistantPanel
          lot={selectedLot}
          options={options}
          onSelectOption={handleSelectOptionFromAssistant}
          onOpenRoute={handleOpenRouteFromAssistant}
          onProceedWithOption={handleProceedWithOption}
        />
      )}

      {/* Multi-Dimensional Filter Navigation */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-slate-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              {language === 'mr' ? 'सर्व विक्री पर्याय (नफ्यानुसार वर्गवारी)' : 'All Selling Options (Ranked by Profit)'}
            </span>
          </div>
          <span className="text-xs text-slate-500 font-medium">
            {language === 'mr'
              ? `${options.length} पैकी ${filteredOptions.length} पर्याय उपलब्ध`
              : `Showing ${filteredOptions.length} of ${options.length} eligible options`}
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
          {CATEGORY_FILTERS.map((cat) => {
            const count = options.filter(
              (o) => cat.id === 'ALL' || o.categoryTags?.includes(cat.id)
            ).length;
            const isSelected = activeCategory === cat.id;
            const labelText = cat.label[language === 'mr' ? 'mr' : 'en'] || cat.label.en;
            const descText = cat.description[language === 'mr' ? 'mr' : 'en'] || cat.description.en;

            return (
              <button
                key={cat.id}
                onClick={() => {
                  setActiveCategory(cat.id);
                  setShowAllOptions(false);
                }}
                className={`whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-700 text-white shadow-xs font-bold'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                }`}
                title={descText}
              >
                <span>{labelText}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    isSelected ? 'bg-emerald-800 text-emerald-100' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Comparison Selector Bar */}
      {selectedForCompare.length > 0 && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-emerald-700 shrink-0" />
            <span className="font-semibold text-emerald-900">
              {selectedForCompare.length} Option{selectedForCompare.length > 1 ? 's' : ''} Selected for Side-by-Side Comparison
            </span>
            <span className="text-emerald-700 text-[11px] hidden sm:inline">
              (Select up to 4 options to contrast price, freight, deductions & net payout)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="#comparison-matrix-table"
              className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg shadow-xs transition-colors"
            >
              View Comparison Table Below ↓
            </a>
            <button
              onClick={() => setSelectedForCompare([])}
              className="px-2.5 py-1.5 text-slate-600 hover:text-slate-800 font-medium"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Loading or Empty State */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-semibold text-slate-600">
            Running multi-channel deterministic evaluation across APMC Mandis, verified buyers, FPOs & warehouses...
          </p>
        </div>
      ) : filteredOptions.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
          <h3 className="font-bold text-base text-slate-800 font-serif">
            No Eligible Selling Options Found for this Filter
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {language === 'mr'
              ? `${selectedLot?.crop} साठी सध्याच्या कृषी बाजारभाव, खरेदीदार मागणी व साठवणूक क्षमतेनुसार "${CATEGORY_FILTERS.find((c) => c.id === activeCategory)?.label.mr}" या प्रकारात कोणताही पर्याय आढळला नाही.`
              : `Based on available Agmarknet mandi feeds, buyer requisitions, and warehouse capacities for ${selectedLot?.crop}, no active options matched the "${CATEGORY_FILTERS.find((c) => c.id === activeCategory)?.label.en}" criteria.`}
          </p>
          <button
            onClick={() => setActiveCategory('ALL')}
            className="px-4 py-2 bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs hover:bg-emerald-800 transition-colors"
          >
            Reset to All Ranked Options ({options.length})
          </button>
        </div>
      ) : (
        /* Ranked Options Grid */
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {visibleOptions.map((opt) => {
              const Icon = getChannelIcon(opt.channelType);
              const isWinner = opt.rank === 1;
              const isChecked = selectedForCompare.includes(opt.id);

              return (
                <div
                  key={opt.id}
                  id={`option-card-${opt.id}`}
                  className={`rounded-2xl border p-5 flex flex-col justify-between transition-all duration-200 relative ${
                    isWinner
                      ? 'bg-gradient-to-b from-emerald-50/80 via-white to-emerald-50/40 border-emerald-400 ring-2 ring-emerald-600/20 shadow-md'
                      : 'bg-white border-slate-200/90 shadow-xs hover:border-slate-300'
                  }`}
                >
                  <div>
                    {/* Top Row: Rank Badge, Channel Icon & Compare Checkbox */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            isWinner
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : opt.rank <= 3
                              ? 'bg-slate-800 text-white'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {isWinner ? '★ Ranked #1 (Top Net)' : `Rank #${opt.rank}`}
                        </span>

                        <button
                          onClick={() => toggleCompare(opt.id)}
                          className="flex items-center gap-1 text-[10px] font-semibold text-slate-500 hover:text-emerald-700 transition-colors"
                          title="Select to compare side-by-side"
                        >
                          {isChecked ? (
                            <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Square className="w-3.5 h-3.5 text-slate-400" />
                          )}
                          <span>Compare</span>
                        </button>
                      </div>

                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                          isWinner ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>

                    {/* Channel Title & Buyer/Mandi Name */}
                    <h3 className="font-bold text-base text-slate-900 font-serif leading-tight">
                      {opt.channelName}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 font-medium line-clamp-1">
                      {opt.buyerOrMarketName}
                    </p>

                    <div className="flex items-center justify-between gap-1 mt-1.5 pt-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 truncate max-w-[65%]">
                        <MapPin className="w-3 h-3 text-red-500 shrink-0" />
                        <span className="truncate">{opt.locationName}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedRouteOption(opt)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-bold border border-emerald-200 transition-colors shrink-0 cursor-pointer"
                        title="View route from your farm location to this destination on Google Maps"
                      >
                        <Navigation className="w-2.5 h-2.5 text-emerald-600" />
                        <span>{opt.distanceKm} km</span>
                      </button>
                    </div>

                    {/* Calculated Net Realisation Highlight */}
                    <div className="mt-4 pt-4 border-t border-slate-100 pb-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                          Calculated Net In-Pocket
                        </span>
                        <button
                          onClick={() => setShowScoreModal(opt)}
                          className="text-[10px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
                        >
                          <span>Score {opt.score}/100</span>
                          <Info className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="flex items-baseline gap-1 mt-0.5">
                        <span
                          className={`text-2xl sm:text-3xl font-bold font-serif ${
                            isWinner ? 'text-emerald-700' : 'text-slate-900'
                          }`}
                        >
                          ₹{opt.netRealisationPerQtl}
                        </span>
                        <span className="text-xs text-slate-500 font-normal">/Quintal</span>
                      </div>
                      <div className="text-xs font-bold text-slate-700 mt-0.5">
                        Total Payout: ₹{opt.totalNetRealisation.toLocaleString()}
                      </div>
                    </div>

                    {/* Deductions Breakdown Table */}
                    <div className="space-y-1.5 text-xs py-3 border-t border-slate-100 font-mono">
                      <div className="flex justify-between text-slate-600">
                        <span className="font-sans text-slate-500">Gross Price:</span>
                        <span className="font-bold text-slate-900">₹{opt.grossPricePerQtl}</span>
                      </div>

                      <div className="flex justify-between text-slate-600">
                        <span className="font-sans text-slate-500">Transport Freight:</span>
                        <span
                          className={
                            opt.deductions.transportCostPerQtl === 0
                              ? 'text-emerald-700 font-bold'
                              : 'text-rose-700'
                          }
                        >
                          {opt.deductions.transportCostPerQtl === 0
                            ? '₹0 (Buyer Paid)'
                            : `-₹${opt.deductions.transportCostPerQtl}`}
                        </span>
                      </div>

                      <div className="flex justify-between text-slate-600">
                        <span className="font-sans text-slate-500">APMC Cess & Hamali:</span>
                        <span
                          className={
                            opt.deductions.mandiCessAndHandlingPerQtl === 0
                              ? 'text-emerald-700 font-bold'
                              : 'text-rose-700'
                          }
                        >
                          {opt.deductions.mandiCessAndHandlingPerQtl === 0
                            ? '₹0 (Exempt)'
                            : `-₹${opt.deductions.mandiCessAndHandlingPerQtl}`}
                        </span>
                      </div>

                      <div className="flex justify-between text-slate-600">
                        <span className="font-sans text-slate-500">Storage / Fees:</span>
                        <span
                          className={
                            opt.deductions.storageCostPerQtl === 0 &&
                            opt.deductions.commissionOrPlatformFeePerQtl === 0
                              ? 'text-slate-400'
                              : 'text-rose-700'
                          }
                        >
                          {opt.deductions.storageCostPerQtl === 0 &&
                          opt.deductions.commissionOrPlatformFeePerQtl === 0
                            ? '₹0'
                            : `-₹${
                                opt.deductions.storageCostPerQtl +
                                opt.deductions.commissionOrPlatformFeePerQtl
                              }`}
                        </span>
                      </div>
                    </div>

                    {/* Why This Option / Transparent Rationale */}
                    <div className="mt-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-600 leading-relaxed">
                      <span className="font-bold text-slate-800 block mb-0.5">Primary Reason:</span>
                      {opt.reasons[0]}
                    </div>
                  </div>

                  {/* Action & Explain Buttons */}
                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                    <button
                      type="button"
                      onClick={() => setSelectedRouteOption(opt)}
                      className="w-full py-1.5 px-2 rounded-lg text-[11px] font-bold text-slate-700 hover:text-emerald-800 bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      title="Directly view driving route and distance on Google Maps"
                    >
                      <Navigation className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Google Maps Route & Distance</span>
                    </button>

                    <button
                      onClick={() => setInspectingOption(opt)}
                      className="w-full py-1.5 px-2 rounded-lg text-[11px] font-bold text-slate-600 hover:text-emerald-800 hover:bg-slate-100 transition-colors flex items-center justify-center gap-1"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>Explain 8 Farmer Questions</span>
                    </button>

                    <button
                      onClick={() => handleProceedWithOption(opt)}
                      className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 ${
                        isWinner
                          ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                      }`}
                    >
                      <span>Proceed with Option</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Expand / Collapse More Ranked Options Toggle */}
          {filteredOptions.length > 4 && (
            <div className="text-center pt-2">
              <button
                onClick={() => setShowAllOptions(!showAllOptions)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-emerald-600 text-slate-800 hover:text-emerald-700 font-bold text-xs shadow-xs transition-all"
              >
                {showAllOptions ? (
                  <>
                    <ChevronUp className="w-4 h-4" />
                    <span>Collapse to Top 4 Options</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4" />
                    <span>
                      View All {filteredOptions.length} Ranked Options ({hiddenCount} more available)
                    </span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Side-by-Side Comparison Matrix Table */}
      {comparedOptionsList.length >= 2 && (
        <div id="comparison-matrix-table" className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-base text-slate-900 font-serif">
                  Side-by-Side Mathematical Comparison
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Direct itemized comparison of your {comparedOptionsList.length} chosen selling avenues for {selectedLot?.crop} ({selectedLot?.quantityQuintals} Qtl).
              </p>
            </div>

            <button
              onClick={() => setSelectedForCompare([])}
              className="text-xs font-semibold text-slate-500 hover:text-rose-600"
            >
              Close Comparison
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80">
                  <th className="p-3 font-bold text-slate-700 w-44">Comparison Metric</th>
                  {comparedOptionsList.map((opt) => (
                    <th key={opt.id} className="p-3 font-bold text-slate-900 min-w-[200px]">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-slate-200 text-slate-800 text-[10px] font-bold">
                          #{opt.rank}
                        </span>
                        <span className="font-serif truncate">{opt.buyerOrMarketName}</span>
                      </div>
                      <span className="text-[11px] font-normal text-slate-500 block mt-0.5">
                        {opt.channelName}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                <tr>
                  <td className="p-3 font-sans font-semibold text-slate-600">Transit Distance</td>
                  {comparedOptionsList.map((opt) => (
                    <td key={opt.id} className="p-3 text-slate-800">
                      {opt.distanceKm} km ({opt.answers?.transitHours || Math.round(opt.distanceKm / 40)} hrs)
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-sans font-semibold text-slate-600">Gross Price (₹/Qtl)</td>
                  {comparedOptionsList.map((opt) => (
                    <td key={opt.id} className="p-3 font-bold text-slate-900">
                      ₹{opt.grossPricePerQtl}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-sans font-semibold text-slate-600">Freight Cost (₹/Qtl)</td>
                  {comparedOptionsList.map((opt) => (
                    <td
                      key={opt.id}
                      className={`p-3 ${
                        opt.deductions.transportCostPerQtl === 0
                          ? 'text-emerald-700 font-bold'
                          : 'text-rose-700'
                      }`}
                    >
                      {opt.deductions.transportCostPerQtl === 0
                        ? '₹0 (Buyer Paid)'
                        : `-₹${opt.deductions.transportCostPerQtl}`}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-sans font-semibold text-slate-600">Mandi Cess & Hamali</td>
                  {comparedOptionsList.map((opt) => (
                    <td
                      key={opt.id}
                      className={`p-3 ${
                        opt.deductions.mandiCessAndHandlingPerQtl === 0
                          ? 'text-emerald-700 font-bold'
                          : 'text-rose-700'
                      }`}
                    >
                      {opt.deductions.mandiCessAndHandlingPerQtl === 0
                        ? '₹0 (Exempt)'
                        : `-₹${opt.deductions.mandiCessAndHandlingPerQtl}`}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-sans font-semibold text-slate-600">Storage Tariff</td>
                  {comparedOptionsList.map((opt) => (
                    <td
                      key={opt.id}
                      className={`p-3 ${
                        opt.deductions.storageCostPerQtl === 0
                          ? 'text-slate-400'
                          : 'text-rose-700 font-bold'
                      }`}
                    >
                      {opt.deductions.storageCostPerQtl === 0
                        ? '₹0'
                        : `-₹${opt.deductions.storageCostPerQtl}/month`}
                    </td>
                  ))}
                </tr>
                <tr className="bg-emerald-50/50 font-bold">
                  <td className="p-3 font-sans text-emerald-950 font-bold">
                    Net Realisation / Qtl
                  </td>
                  {comparedOptionsList.map((opt) => (
                    <td key={opt.id} className="p-3 text-emerald-800 text-base font-serif">
                      ₹{opt.netRealisationPerQtl}
                    </td>
                  ))}
                </tr>
                <tr className="bg-emerald-50/70 font-bold">
                  <td className="p-3 font-sans text-emerald-950 font-bold">
                    Total In-Pocket Payout
                  </td>
                  {comparedOptionsList.map((opt) => (
                    <td key={opt.id} className="p-3 text-emerald-900 font-sans text-sm">
                      ₹{opt.totalNetRealisation.toLocaleString()}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-sans font-semibold text-slate-600">Payment Certainty</td>
                  {comparedOptionsList.map((opt) => (
                    <td key={opt.id} className="p-3 text-slate-700 font-sans text-[11px]">
                      {opt.paymentCertainty}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-sans font-semibold text-slate-600">Primary Advantage</td>
                  {comparedOptionsList.map((opt) => (
                    <td key={opt.id} className="p-3 text-slate-600 font-sans text-[11px] leading-relaxed">
                      {opt.reasons[0]}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 8 Core Farmer Questions Explanation Modal / Drawer */}
      {inspectingOption && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    Rank #{inspectingOption.rank}
                  </span>
                  <h3 className="font-bold text-lg text-slate-900 font-serif">
                    Explainable Assessment: 8 Farmer Inquiries
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Direct, transparent answers for {inspectingOption.buyerOrMarketName}
                </p>
              </div>

              <button
                onClick={() => setInspectingOption(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {inspectingOption.answers ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                    1. WHERE?
                  </span>
                  <p className="font-semibold text-slate-800">{inspectingOption.answers.where}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                    2. WHO?
                  </span>
                  <p className="font-semibold text-slate-800">{inspectingOption.answers.who}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                    3. HOW MUCH? (Gross Offer)
                  </span>
                  <p className="font-bold font-mono text-base text-slate-900">
                    ₹{inspectingOption.answers.howMuchGrossPerQtl} /Quintal
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                    4. WHAT WILL I GET? (Net In-Pocket)
                  </span>
                  <p className="font-bold font-mono text-base text-emerald-800">
                    ₹{inspectingOption.answers.whatWillIGetNetPerQtl} /Qtl (Total ₹
                    {inspectingOption.answers.totalNetPayout.toLocaleString()})
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                    5. WHAT WILL IT COST? (Deductions)
                  </span>
                  <p className="font-semibold text-rose-700 font-mono">
                    ₹{inspectingOption.answers.whatWillItCostDeductionsPerQtl} /Qtl total deductions
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                      6. HOW FAR?
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedRouteOption(inspectingOption)}
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 cursor-pointer"
                    >
                      <Navigation className="w-2.5 h-2.5" />
                      <span>Google Map Route</span>
                    </button>
                  </div>
                  <p className="font-semibold text-slate-800">
                    {inspectingOption.answers.howFarKm} km ({inspectingOption.answers.transitHours} hrs transit)
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1 sm:col-span-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                    7. HOW CERTAIN IS THIS?
                  </span>
                  <p className="font-semibold text-slate-800">{inspectingOption.answers.howCertain}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1 sm:col-span-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                    8. WHY IS THIS RANKED HERE?
                  </span>
                  <p className="text-slate-700 leading-relaxed">{inspectingOption.answers.why}</p>
                </div>
              </div>
            ) : (
              <div className="space-y-2 text-xs">
                {inspectingOption.reasons.map((r, i) => (
                  <div key={i} className="p-2.5 rounded-lg bg-slate-50 text-slate-700">
                    • {r}
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-3 border-t border-slate-200">
              <button
                onClick={() => setInspectingOption(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors cursor-pointer text-center"
              >
                Close Breakdown
              </button>
              <button
                onClick={() => {
                  const target = inspectingOption;
                  setInspectingOption(null);
                  handleProceedWithOption(target);
                }}
                className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer ring-2 ring-emerald-600/30"
              >
                <span>Go with this Option & Proceed →</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Explainable Score Breakdown Modal */}
      {showScoreModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-base text-slate-900 font-serif">
                  Deterministic Score Breakdown
                </h3>
                <p className="text-xs text-slate-500">
                  Total Score: {showScoreModal.score} / 100 points
                </p>
              </div>

              <button
                onClick={() => setShowScoreModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {showScoreModal.scoreBreakdown ? (
              <div className="space-y-3 text-xs">
                <div>
                  <div className="flex justify-between font-semibold mb-1">
                    <span>1. Net Realisation Score:</span>
                    <span className="font-mono text-emerald-700">
                      {showScoreModal.scoreBreakdown.netRealisationScore} / 45 pts
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full"
                      style={{
                        width: `${(showScoreModal.scoreBreakdown.netRealisationScore / 45) * 100}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-semibold mb-1">
                    <span>2. Transport & Proximity Score:</span>
                    <span className="font-mono text-emerald-700">
                      {showScoreModal.scoreBreakdown.transportScore} / 20 pts
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full"
                      style={{
                        width: `${(showScoreModal.scoreBreakdown.transportScore / 20) * 100}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-semibold mb-1">
                    <span>3. Demand & Absorption Score:</span>
                    <span className="font-mono text-emerald-700">
                      {showScoreModal.scoreBreakdown.demandScore} / 15 pts
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full"
                      style={{
                        width: `${(showScoreModal.scoreBreakdown.demandScore / 15) * 100}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-semibold mb-1">
                    <span>4. Buyer Trust & Escrow Reliability:</span>
                    <span className="font-mono text-emerald-700">
                      {showScoreModal.scoreBreakdown.buyerTrustScore} / 10 pts
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full"
                      style={{
                        width: `${(showScoreModal.scoreBreakdown.buyerTrustScore / 10) * 100}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-semibold mb-1">
                    <span>5. Quality & Grade Match:</span>
                    <span className="font-mono text-emerald-700">
                      {showScoreModal.scoreBreakdown.qualityScore} / 10 pts
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full"
                      style={{
                        width: `${(showScoreModal.scoreBreakdown.qualityScore / 10) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">Deterministic scoring applied.</p>
            )}

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setShowScoreModal(null)}
                className="px-4 py-2 bg-slate-800 text-white font-bold text-xs rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Transparency & Regulatory Compliance Proof */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <h3 className="font-bold text-base text-slate-900 font-serif">
            Regulatory Compliance & Deductions Authenticity
          </h3>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          All net-realisation deductions comply with the Maharashtra Agricultural Produce Marketing (Development and Regulation) Act and e-NAM uniform settlement principles. Direct farmgate sales to licensed processors legally bypass APMC market fees (saving 1.05% cess + weighing/hamali deductions), passing full value back into the farmer's verified bank account.
        </p>
      </div>

      {/* Farmer Next Step Callout */}
      {role === 'FARMER' && (
        <div className="bg-gradient-to-r from-emerald-800 to-emerald-950 text-white rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider mb-1">
              {language === 'mr' ? 'पायरी २ पूर्ण झाली?' : 'Step 2 Completed?'}
            </div>
            <h4 className="text-base font-bold font-serif">
              {language === 'mr'
                ? 'आता थेट खरेदीदारांशी सौदा करण्यासाठी शेतमाल जोडा'
                : 'Now List Your Produce to Connect with Direct Buyers'}
            </h4>
            <p className="text-xs text-emerald-100/80 mt-0.5 max-w-2xl">
              {language === 'mr'
                ? 'आपल्या पिकाची नोंद करा, प्रमाणित खरेदीदारांकडून थेट बोली मिळवा आणि मध्यस्थांशिवाय नफा सुरक्षित करा.'
                : 'Register your harvested crop lot, receive algorithmic direct bids from corporate buyers, and lock farmgate contracts.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('lots')}
            className="px-5 py-2.5 rounded-xl bg-white text-emerald-900 hover:bg-emerald-50 text-xs font-bold transition-all shadow-sm flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <span>
              {language === 'mr'
                ? 'पुढील पायरी ३: शेतमाल जोडा व खरेदीदार बघा'
                : 'Proceed to Step 3: List Produce & Buyers'}
            </span>
            <ArrowRight className="w-4 h-4 text-emerald-700" />
          </button>
        </div>
      )}

      {/* Google Route Modal */}
      {selectedRouteOption && (
        <GoogleRouteModal
          isOpen={!!selectedRouteOption}
          onClose={() => setSelectedRouteOption(null)}
          origin={{
            name: selectedRouteOption.originCoordinates?.name || 'Farmer Farmgate',
            lat: selectedRouteOption.originCoordinates?.lat || 18.4088,
            lng: selectedRouteOption.originCoordinates?.lng || 76.5604,
          }}
          destination={{
            name: selectedRouteOption.destinationCoordinates?.name || selectedRouteOption.locationName,
            lat: selectedRouteOption.destinationCoordinates?.lat || 18.4088,
            lng: selectedRouteOption.destinationCoordinates?.lng || 76.5604,
          }}
          distanceKm={selectedRouteOption.distanceKm}
          transitHours={selectedRouteOption.answers?.transitHours}
          channelType={selectedRouteOption.channelType}
          channelName={selectedRouteOption.channelName}
          buyerOrMarketName={selectedRouteOption.buyerOrMarketName}
          grossPrice={selectedRouteOption.grossPricePerQtl}
          netRealisation={selectedRouteOption.netRealisationPerQtl}
          freightPerQtl={selectedRouteOption.deductions.transportCostPerQtl}
        />
      )}
    </div>
  );
};
