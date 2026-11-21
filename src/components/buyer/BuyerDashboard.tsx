import React, { useEffect, useState } from 'react';
import {
  ShoppingBag,
  Plus,
  Search,
  Building2,
  CheckCircle2,
  Send,
  Truck,
  ShieldCheck,
  DollarSign,
  Navigation,
  ExternalLink,
  MapPin,
  FileText,
  Clock,
  Layers,
  Sparkles,
  ArrowRight,
  Filter,
  Check,
  X,
  AlertCircle,
  Scale,
  Calendar,
  Lock,
  Boxes
} from 'lucide-react';
import {
  fetchBuyerDemands,
  createBuyerDemand,
  fetchProduceLots,
  createOffer,
  fetchOffers,
  acceptOffer,
  rejectOffer,
  fetchDeals,
  transitionDeal
} from '../../services/api.js';
import {
  BuyerDemand,
  ProduceCrop,
  ProduceLot,
  QualityGrade,
  TransactionDeal,
  DealOffer,
  DealLifecycleState
} from '../../types.js';
import { StatCard } from '../common/StatCard.js';
import { Badge } from '../common/Badge.js';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { GoogleRouteModal } from '../common/GoogleRouteModal.js';
import {
  CROP_VARIETIES_CATALOG,
  getVarietiesForCrop,
  getBenchmarkPriceForCrop
} from '../../data/cropVarieties.js';

interface TerminalHubPreset {
  name: string;
  district: string;
  lat: number;
  lng: number;
}

const TERMINAL_HUBS: TerminalHubPreset[] = [
  {
    name: 'Mahyco Agro Processing Terminal, Pimpalgaon Baswant',
    district: 'Nashik',
    lat: 20.1704,
    lng: 73.9856,
  },
  {
    name: 'Reliance Fresh Distribution Yard, Narayangaon',
    district: 'Pune',
    lat: 19.1242,
    lng: 73.9782,
  },
  {
    name: 'Vashi Agri Terminal Logistics Hub, Navi Mumbai',
    district: 'Thane',
    lat: 19.076,
    lng: 72.999,
  },
  {
    name: 'DeHaat Regional Aggregation Hub, Latur',
    district: 'Latur',
    lat: 18.4088,
    lng: 76.5604,
  },
  {
    name: 'Amravati Agro Cotton & Grain Terminal, Badnera',
    district: 'Amravati',
    lat: 20.8655,
    lng: 77.7289,
  },
];

const MAHARASHTRA_DISTRICTS = [
  'Nashik',
  'Ahmednagar',
  'Pune',
  'Latur',
  'Solapur',
  'Jalgaon',
  'Amravati',
  'Kolhapur',
  'Sangli',
  'Satara',
  'Chhatrapati Sambhajinagar',
  'Dhule',
  'Dharashiv',
  'Parbhani',
  'Beed',
];

export const BuyerDashboard: React.FC = () => {
  const { user, activeTab, setActiveTab } = useAuth();
  const { language, t } = useLanguage();

  const [activeSubTab, setActiveSubTab] = useState<'SUPPLY' | 'DEMANDS' | 'DEALS'>('SUPPLY');

  useEffect(() => {
    if (activeTab === 'buyer-demands') {
      setActiveSubTab('DEMANDS');
    } else if (activeTab === 'buyer-matches' || activeTab === 'dashboard') {
      setActiveSubTab('SUPPLY');
    } else if (activeTab === 'deals') {
      setActiveSubTab('DEALS');
    }
  }, [activeTab]);
  const [demands, setDemands] = useState<BuyerDemand[]>([]);
  const [supplyLots, setSupplyLots] = useState<ProduceLot[]>([]);
  const [deals, setDeals] = useState<TransactionDeal[]>([]);
  const [incomingCounters, setIncomingCounters] = useState<DealOffer[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals & Route Viewer State
  const [isDemandModalOpen, setIsDemandModalOpen] = useState(false);
  const [offerModalLot, setOfferModalLot] = useState<ProduceLot | null>(null);
  const [routeModalLot, setRouteModalLot] = useState<ProduceLot | null>(null);
  const [selectedTerminal, setSelectedTerminal] = useState<TerminalHubPreset>(TERMINAL_HUBS[0]);

  // Offer Creation State
  const [offeredPrice, setOfferedPrice] = useState<number>(2350);
  const [transportPaidBy, setTransportPaidBy] = useState<'BUYER' | 'FARMER'>('BUYER');
  const [offerSuccess, setOfferSuccess] = useState<string | null>(null);

  // Comprehensive Buyer Demand Form State
  const [demandCrop, setDemandCrop] = useState<ProduceCrop>('Onion');
  const [demandVariety, setDemandVariety] = useState<string>('Red Onion (Pol / Gavran)');
  const [isCustomVariety, setIsCustomVariety] = useState(false);
  const [customVarietyText, setCustomVarietyText] = useState('');
  const [quantityRequired, setQuantityRequired] = useState(250);
  const [minLotSize, setMinLotSize] = useState(25);
  const [targetPrice, setTargetPrice] = useState(2420);
  const [minGrade, setMinGrade] = useState<QualityGrade>('Grade A');
  const [maxMoisturePct, setMaxMoisturePct] = useState(11.5);
  const [maxForeignMatterPct, setMaxForeignMatterPct] = useState(1.0);
  const [minCaliberSizeMm, setMinCaliberSizeMm] = useState<number>(45);
  const [certificationRequired, setCertificationRequired] = useState('Standard Agmark FAQ');
  const [packagingPreference, setPackagingPreference] = useState('50kg Gunny Bags');
  const [deliveryMode, setDeliveryMode] = useState<'EX_FARMGATE' | 'DELIVERED_TO_WAREHOUSE' | 'SHARED_FREIGHT'>('EX_FARMGATE');
  const [paymentTerms, setPaymentTerms] = useState<'Direct bank payment after delivery' | '50% dispatch + 50% delivery' | 'UPI after weighbridge receipt'>('Direct bank payment after delivery');
  const [selectedHubIndex, setSelectedHubIndex] = useState(0);
  const [maxDistanceKm, setMaxDistanceKm] = useState(150);
  const [selectedDistricts, setSelectedDistricts] = useState<string[]>(['Nashik', 'Ahmednagar', 'Pune']);
  const [requiredByDate, setRequiredByDate] = useState(
    new Date(Date.now() + 86400000 * 14).toISOString().split('T')[0]
  );
  const [procurementNotes, setProcurementNotes] = useState(
    'Produce must be cured, free from rotting, uniform size. Payment is arranged directly between the buyer and farmer.'
  );

  // Filters for Supply
  const [cropFilter, setCropFilter] = useState<string>('ALL');

  const loadAllData = async () => {
    try {
      setLoading(true);
      const [demandsData, lotsData, dealsData, offersData] = await Promise.all([
        fetchBuyerDemands(),
        fetchProduceLots(),
        fetchDeals(),
        fetchOffers(undefined, user?.id),
      ]);
      setDemands(demandsData);
      setSupplyLots(lotsData);
      setDeals(dealsData);
      setIncomingCounters(offersData.filter((offer) => offer.status === 'COUNTERED'));
    } catch (e) {
      console.error('Failed to load buyer data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, [user?.id]);

  const respondToCounter = async (offer: DealOffer, accept: boolean) => {
    try {
      if (accept) {
        await acceptOffer(offer.id);
        setOfferSuccess(`Counteroffer accepted. Deal created for ${offer.quantityQuintals} Qtl at ₹${offer.offeredPricePerQtl}/Qtl.`);
      } else {
        await rejectOffer(offer.id);
        setOfferSuccess('Counteroffer declined. No deal was created.');
      }
      await loadAllData();
      setTimeout(() => setOfferSuccess(null), 4500);
    } catch (err: any) {
      alert(err.message || 'Could not record your decision.');
    }
  };

  // When crop changes, update variety default and benchmark price
  const handleCropChange = (selectedCrop: ProduceCrop) => {
    setDemandCrop(selectedCrop);
    const catalogVarieties = getVarietiesForCrop(selectedCrop);
    const benchmark = getBenchmarkPriceForCrop(selectedCrop);
    if (catalogVarieties.length > 0) {
      setDemandVariety(catalogVarieties[0].name);
      setTargetPrice(benchmark);
      setIsCustomVariety(false);
    } else {
      setDemandVariety('Standard Commercial');
      setTargetPrice(benchmark);
    }
  };

  const handleVarietyChange = (selectedVariety: string) => {
    if (selectedVariety === '__CUSTOM__') {
      setIsCustomVariety(true);
      setDemandVariety('');
    } else {
      setIsCustomVariety(false);
      setDemandVariety(selectedVariety);
      setTargetPrice(getBenchmarkPriceForCrop(demandCrop));
    }
  };

  const toggleDistrictSelection = (dist: string) => {
    if (selectedDistricts.includes(dist)) {
      setSelectedDistricts(selectedDistricts.filter((d) => d !== dist));
    } else {
      setSelectedDistricts([...selectedDistricts, dist]);
    }
  };

  const handleCreateDemand = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalVariety = isCustomVariety ? customVarietyText.trim() || 'Standard Commercial' : demandVariety;
    const targetHub = TERMINAL_HUBS[selectedHubIndex] || TERMINAL_HUBS[0];

    try {
      await createBuyerDemand({
        crop: demandCrop,
        variety: finalVariety,
        quantityRequiredQuintals: quantityRequired,
        minLotSizeQuintals: minLotSize,
        targetPricePerQtl: targetPrice,
        minGrade,
        maxMoisturePct,
        maxForeignMatterPct,
        minCaliberSizeMm,
        certificationRequired,
        packagingPreference,
        deliveryMode,
        paymentTerms,
        deliveryLocation: {
          name: targetHub.name,
          district: targetHub.district,
          state: 'Maharashtra',
          coordinates: { lat: targetHub.lat, lng: targetHub.lng },
        },
        maxDistanceKm,
        preferredDistricts: selectedDistricts,
        requiredByDate,
        procurementNotes,
      });

      setOfferSuccess(`Corporate procurement demand for ${quantityRequired} Qtl ${demandCrop} published successfully!`);
      setIsDemandModalOpen(false);
      loadAllData();
      setActiveSubTab('DEMANDS');
      setTimeout(() => setOfferSuccess(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to create procurement demand');
    }
  };

  const handleSendOffer = async () => {
    if (!offerModalLot) return;
    try {
      await createOffer({
        lotId: offerModalLot.id,
        offeredPricePerQtl: offeredPrice,
        transportPaidBy,
        notes: `Procurement offer from ${user?.businessName || 'buyer'}. Payment is arranged directly between the parties. Destination: ${selectedTerminal.name}.`,
      });
      setOfferSuccess(`Formal binding offer of ₹${offeredPrice}/Qtl dispatched to ${offerModalLot.farmerName}.`);
      setOfferModalLot(null);
      loadAllData();
      setTimeout(() => setOfferSuccess(null), 4000);
    } catch (e: any) {
      alert(e.message || 'Failed to send offer');
    }
  };

  // Dual Settlement Handling from Buyer View
  const handleBuyerApproveSettlement = async (deal: TransactionDeal) => {
    try {
      const updatedApproval = {
        ...deal.settlementApproval,
        buyerReleased: {
          approved: true,
          approvedAt: new Date().toISOString(),
          actorName: user?.businessName || user?.name || 'Mahyco AgriFoods Pvt. Ltd.',
          notes: 'Destination weighbridge verified. Buyer marked the normal bank payment for processing.',
        },
      };

      const isFarmerAlsoApproved = !!deal.settlementApproval?.farmerReceived?.approved;
      const nextState: DealLifecycleState = isFarmerAlsoApproved ? 'COMPLETED' : 'DELIVERED';
      const notes = isFarmerAlsoApproved
        ? 'Dual-party settlement finalized: Buyer marked bank payment and Farmer confirmed receipt.'
        : 'Buyer marked bank payment for processing. Waiting for farmer receipt confirmation.';

      await transitionDeal(
        deal.id,
        nextState,
        notes,
        undefined,
        undefined,
        {
          actor: `${user?.businessName || 'Corporate Buyer'} (Settlement Officer)`,
          settlementApproval: updatedApproval,
        }
      );

      setOfferSuccess(
        isFarmerAlsoApproved
          ? 'Both parties recorded their payment confirmations in this prototype. No bank transfer is initiated by KisanSetu.'
          : 'Your payment confirmation was recorded. Waiting for the farmer to confirm receipt; no bank transfer is initiated by KisanSetu.'
      );
      loadAllData();
      setTimeout(() => setOfferSuccess(null), 4500);
    } catch (err: any) {
      alert(err.message || 'Failed to authorize escrow payment');
    }
  };

  const filteredLots = supplyLots.filter((lot) => {
    if (cropFilter === 'ALL') return true;
    return lot.crop === cropFilter;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-sm border border-blue-800/40">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="bg-blue-800/80 border border-blue-400/30 text-blue-200 text-xs font-bold px-3 py-0.5 rounded-full font-mono">
                Buyer profile · Prototype
              </span>
              <span className="text-xs font-semibold text-blue-200">
                {user?.businessName || 'Mahyco Foods & Processing Pvt. Ltd.'}
              </span>
              <span className="text-[10px] bg-emerald-950/80 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold">
                Payment tracking · Prototype
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif">
              Corporate Buyer Procurement Desk
            </h1>
            <p className="text-xs sm:text-sm text-blue-200 mt-1 max-w-2xl leading-relaxed">
              Browse produce, review buyer demands, coordinate delivery and record payment confirmations.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={() => setIsDemandModalOpen(true)}
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md hover:shadow-lg flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Post Structured Procurement Demand</span>
            </button>
          </div>
        </div>
      </div>

      {offerSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{offerSuccess}</span>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Active Procurement Demands"
          value={`${demands.length} Demands`}
          subvalue={`${demands.reduce((acc, d) => acc + (d.quantityRequiredQuintals || 0), 0)} Qtl Target Volume`}
          icon={ShoppingBag}
          badgeText="Open Tenders"
          badgeVariant="blue"
        />
        <StatCard
          label="Listed Produce Lots"
          value={`${supplyLots.length} Supply Lots`}
          subvalue="Farmer provided lot details"
          icon={Search}
          badgeText="Direct Sourcing"
          badgeVariant="emerald"
        />
        <StatCard
          label="Deals awaiting delivery"
          value={`${deals.filter((deal) => !['DELIVERED', 'COMPLETED'].includes(deal.currentState)).length} deals`}
          subvalue="No bank funds are held in this app"
          icon={ShieldCheck}
          badgeText="Bank Backed"
          badgeVariant="amber"
        />
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveSubTab('SUPPLY');
              setActiveTab('buyer-matches');
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'SUPPLY'
                ? 'bg-blue-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Boxes className="w-4 h-4" />
            <span>Matching Farmer Supply ({filteredLots.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveSubTab('DEMANDS');
              setActiveTab('buyer-demands');
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'DEMANDS'
                ? 'bg-blue-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>My Procurement Demands ({demands.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveSubTab('DEALS');
              setActiveTab('deals');
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'DEALS'
                ? 'bg-blue-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Scale className="w-4 h-4" />
            <span>Contract Execution & Mutual Settlement ({deals.length})</span>
          </button>
        </div>

        {activeSubTab === 'SUPPLY' && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-semibold hidden sm:inline">Filter Commodity:</span>
            <select
              value={cropFilter}
              onChange={(e) => setCropFilter(e.target.value)}
              className="bg-white border border-slate-200 text-xs font-bold rounded-xl px-3 py-1.5 text-slate-700 shadow-2xs"
            >
              <option value="ALL">All Crops ({supplyLots.length})</option>
              <option value="Onion">Onion</option>
              <option value="Soybean">Soybean</option>
              <option value="Tomato">Tomato</option>
              <option value="Cotton">Cotton</option>
              <option value="Pomegranate">Pomegranate</option>
              <option value="Wheat">Wheat</option>
            </select>
          </div>
        )}
      </div>

      {/* TAB 1: MATCHING FARMER SUPPLY */}
      {activeSubTab === 'SUPPLY' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
            <div>
              <h3 className="font-bold text-base text-slate-900 font-serif">
                Farmer & FPO Lots Matching Quality Standards
              </h3>
              <p className="text-xs text-slate-500">
                Review farmer-listed produce, estimate routes to your terminal, and send a purchase offer.
              </p>
            </div>
            <div className="text-xs text-slate-500">
              Receiving Hub: <span className="font-bold text-blue-900">{selectedTerminal.name}</span>
            </div>
          </div>

          <div className="space-y-3">
            {filteredLots.map((lot) => {
              const lotCoords = lot.coordinates || { lat: 19.9975, lng: 73.7898 };
              const mapsDirectUrl = `https://www.google.com/maps/dir/?api=1&origin=${lotCoords.lat},${lotCoords.lng}&destination=${selectedTerminal.lat},${selectedTerminal.lng}&travelmode=driving`;

              return (
                <div
                  key={lot.id}
                  className="p-5 rounded-xl border border-slate-200 hover:border-blue-300 transition-all bg-white flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs hover:shadow-xs"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-bold text-base text-slate-900 font-serif">{lot.crop}</span>
                      <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                        {lot.variety}
                      </span>
                      <Badge variant="emerald" size="sm">
                        {lot.grade}
                      </Badge>
                      <span className="text-xs font-bold text-slate-900 font-mono bg-blue-50 text-blue-800 border border-blue-200 px-2 py-0.5 rounded-md">
                        {lot.quantityQuintals} Quintals
                      </span>
                      <span className="text-[10px] text-slate-500 uppercase font-bold bg-slate-100 px-2 py-0.5 rounded">
                        Lot #{lot.id}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-600 flex-wrap">
                      <span className="flex items-center gap-1 font-semibold text-slate-800">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        {lot.village}, {lot.taluka}, {lot.district}
                      </span>
                      <span>•</span>
                      <span>Farmer: <strong className="text-slate-800">{lot.farmerName}</strong></span>
                      <span>•</span>
                      <span>Moisture: <strong className="text-slate-800">{lot.moisturePercentage}%</strong></span>
                      <span>•</span>
                      <span>Packaging: <strong className="text-slate-800">{lot.packagingType}</strong></span>
                    </div>

                    <div className="text-[11px] text-slate-500 flex items-center gap-2 pt-0.5">
                      <span className="text-slate-600 font-medium">Farmer-provided lot details · not independently verified</span>
                      <span>•</span>
                      <span>Harvest: {lot.harvestDate}</span>
                      <span>•</span>
                      <span>Storage: {lot.storageLocationType}</span>
                    </div>
                  </div>

                  {/* Commercials & Actions */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    <div className="text-left sm:text-right pr-2">
                      <span className="text-[10px] text-slate-400 block font-bold uppercase">Farmer Ask</span>
                      <span className="font-bold text-emerald-700 text-lg font-serif">
                        ₹{lot.expectedPricePerQtl}/Qtl
                      </span>
                      <span className="text-[10px] text-slate-400 block">
                        Est. ₹{(lot.expectedPricePerQtl * lot.quantityQuintals).toLocaleString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Interactive Route Modal */}
                      <button
                        type="button"
                        onClick={() => setRouteModalLot(lot)}
                        className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                        title="View route map and driving metrics"
                      >
                        <Navigation className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Route</span>
                      </button>

                      {/* Direct Google Maps Navigation Redirect */}
                      <a
                        href={mapsDirectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-all border border-emerald-200 flex items-center gap-1.5 cursor-pointer"
                        title="Redirect directly to Google Maps navigation"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-emerald-700" />
                        <span className="hidden sm:inline">Open in Google Maps ↗</span>
                        <span className="sm:hidden">Maps ↗</span>
                      </a>

                      {/* Issue Offer */}
                      <button
                        type="button"
                        onClick={() => {
                          setOfferModalLot(lot);
                          setOfferedPrice(lot.expectedPricePerQtl);
                        }}
                        className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Offer</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: MY PROCUREMENT DEMANDS */}
      {activeSubTab === 'DEMANDS' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          {incomingCounters.length > 0 && <section className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4" aria-label="Farmer counteroffers">
            <div><h3 className="font-bold text-slate-900">Farmer counteroffers ({incomingCounters.length})</h3><p className="text-xs text-slate-600">Review each farmer’s proposed price and quantity. A deal is created only when you accept.</p></div>
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">{incomingCounters.map((offer) => <article key={offer.id} className="rounded-xl border border-amber-200 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2"><div><h4 className="font-bold text-slate-900">{offer.farmerName} · {offer.crop}</h4><p className="text-xs text-slate-600">{offer.variety} · {offer.quantityQuintals} Qtl</p></div><Badge variant="amber" size="sm">Awaiting your decision</Badge></div>
              <p className="mt-3 text-lg font-bold text-emerald-800">₹{offer.offeredPricePerQtl.toLocaleString()}/Qtl <span className="text-sm font-medium text-slate-500">· Total ₹{offer.totalGrossAmount.toLocaleString()}</span></p>
              {offer.notes && <p className="mt-1 text-sm text-slate-700">{offer.notes}</p>}
              <div className="mt-3 flex gap-2"><button type="button" onClick={() => respondToCounter(offer, true)} className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white">Accept and create deal</button><button type="button" onClick={() => respondToCounter(offer, false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Decline</button></div>
            </article>)}</div>
          </section>}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
            <div>
              <h3 className="font-bold text-base text-slate-900 font-serif">
                Active Corporate Procurement Demands ({demands.length})
              </h3>
              <p className="text-xs text-slate-500">
                Your procurement demands and farmer counteroffers.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsDemandModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>New Demand</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {demands.map((demand) => (
              <div
                key={demand.id}
                className="p-5 rounded-2xl border border-slate-200 hover:border-blue-300 transition-all bg-white shadow-2xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-base text-slate-900 font-serif">
                        {demand.crop}
                      </span>
                      <Badge variant="blue" size="sm">
                        {demand.variety || 'Standard FAQ'}
                      </Badge>
                      <Badge variant="emerald" size="sm">
                        {demand.minGrade}
                      </Badge>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
                      Demand #{demand.id} • Posted {new Date(demand.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {demand.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-3 rounded-xl bg-slate-50 text-xs border border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Target Volume</span>
                    <span className="font-bold text-slate-900 font-mono text-sm">
                      {demand.quantityRequiredQuintals} Qtl
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Offered Rate</span>
                    <span className="font-bold text-emerald-700 font-serif text-sm">
                      ₹{demand.targetPricePerQtl}/Qtl
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Min Lot Size</span>
                    <span className="font-semibold text-slate-700">
                      {demand.minLotSizeQuintals || 25} Qtl
                    </span>
                  </div>
                </div>

                <div className="space-y-1 text-xs text-slate-600">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Terminal Hub:</span>
                    <span className="font-semibold text-slate-800 truncate max-w-[220px]">
                      {demand.deliveryLocation?.name || 'Mahyco Hub, Pimpalgaon'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Max Moisture Allowed:</span>
                    <span className="font-semibold text-slate-800">
                      &le; {demand.maxMoisturePct}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Required By:</span>
                    <span className="font-semibold text-slate-800">
                      {demand.requiredByDate}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Payment Security:</span>
                    <span className="font-semibold text-emerald-700">
                      {demand.paymentTerms}
                    </span>
                  </div>
                </div>

                {demand.deliveryLocation?.coordinates && (
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">Sourcing Hub Pin</span>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${demand.deliveryLocation.coordinates.lat},${demand.deliveryLocation.coordinates.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                    >
                      <MapPin className="w-3 h-3 text-emerald-600" />
                      <span>Redirect to Google Maps ↗</span>
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: CONTRACT EXECUTION & MUTUAL SETTLEMENT */}
      {activeSubTab === 'DEALS' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
            <div>
              <h3 className="font-bold text-base text-slate-900 font-serif">
                Buyer Deals & Payment Confirmations ({deals.length})
              </h3>
              <p className="text-xs text-slate-500">
                Record delivery receipt and each party’s bank payment confirmation.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('deals')}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <span>Open Master Deals Tracker</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            </button>
          </div>

          <div className="space-y-4">
            {deals.map((deal) => {
              const isDelivered = deal.currentState === 'DELIVERED';
              const isCompleted = deal.currentState === 'COMPLETED';
              const buyerApproved = !!deal.settlementApproval?.buyerReleased?.approved;
              const farmerApproved = !!deal.settlementApproval?.farmerReceived?.approved;

              const originCoords = deal.logistics?.pickupLocation || { lat: 18.4088, lng: 76.5604 };
              const destCoords = deal.logistics?.deliveryLocation || { lat: 20.1704, lng: 73.9856 };
              const dealMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${originCoords.lat},${originCoords.lng}&destination=${destCoords.lat},${destCoords.lng}&travelmode=driving`;

              return (
                <div
                  key={deal.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    isDelivered
                      ? 'border-amber-300 bg-amber-50/20'
                      : isCompleted
                      ? 'border-emerald-200 bg-emerald-50/20'
                      : 'border-slate-200 bg-white'
                  } shadow-xs space-y-4`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold bg-blue-100 text-blue-900 px-2 py-0.5 rounded">
                          {deal.dealNumber}
                        </span>
                        <Badge
                          variant={isCompleted ? 'emerald' : isDelivered ? 'amber' : 'blue'}
                          size="sm"
                        >
                          {deal.currentState}
                        </Badge>
                      </div>
                      <h4 className="text-base font-bold font-serif text-slate-900 mt-1">
                        {deal.agreedQuantityQuintals} Qtl {deal.crop} ({deal.variety})
                      </h4>
                      <p className="text-xs text-slate-500">
                        Farmer: <strong className="text-slate-800">{deal.farmerName}</strong> • Buyer: <strong className="text-slate-800">{deal.buyerOrg}</strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Contract Value</span>
                        <span className="text-lg font-bold font-serif text-emerald-800">
                          ₹{deal.totalDealAmount.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-slate-500 block">
                          ₹{deal.agreedPricePerQtl}/Qtl
                        </span>
                      </div>

                      <a
                        href={dealMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 text-xs font-bold border border-slate-200 transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                        title="Open driving navigation in Google Maps"
                      >
                        <Navigation className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="hidden sm:inline">Google Maps Route ↗</span>
                        <span className="sm:hidden">Maps ↗</span>
                      </a>
                    </div>
                  </div>

                  {/* DUAL SETTLEMENT STEP (DELIVERED) */}
                  {isDelivered && (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="w-5 h-5 text-amber-700" />
                          <span className="font-bold text-sm text-amber-950 font-serif">
                            Final Step: Dual-Party Mutual Settlement Clearance
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300">
                          Prototype payment record · ₹{deal.totalDealAmount.toLocaleString()}
                        </span>
                      </div>

                      <p className="text-xs text-amber-900/80">
                        Record that you arranged the bank payment. The farmer separately records whether it arrived. KisanSetu does not initiate or verify bank transfers.
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                        {/* Buyer Release Box */}
                        <div className={`p-3.5 rounded-xl border ${
                          buyerApproved ? 'bg-emerald-50 border-emerald-300' : 'bg-white border-amber-200 shadow-xs'
                        }`}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                              <Building2 className="w-4 h-4 text-blue-600" />
                              <span>1. Your Buyer Authorization</span>
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                              buyerApproved ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-amber-100 text-amber-800 border-amber-200'
                            }`}>
                              {buyerApproved ? '✓ Released' : '⏳ Action Required'}
                            </span>
                          </div>

                          {buyerApproved ? (
                            <div className="text-[11px] text-emerald-900 space-y-0.5">
                              <p className="font-semibold">✓ Authorized by {deal.settlementApproval?.buyerReleased?.actorName}</p>
                              <p className="text-[10px] text-emerald-700">Bank reference: entered by parties if available</p>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleBuyerApproveSettlement(deal)}
                              className="w-full py-2 px-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer mt-1"
                            >
                              <ShieldCheck className="w-4 h-4 text-blue-200" />
                              <span>Record payment sent (₹{deal.totalDealAmount.toLocaleString()}) →</span>
                            </button>
                          )}
                        </div>

                        {/* Farmer Receipt Box */}
                        <div className={`p-3.5 rounded-xl border ${
                          farmerApproved ? 'bg-emerald-50 border-emerald-300' : 'bg-white border-amber-200 shadow-xs'
                        }`}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              <span>2. Farmer Bank Confirmation</span>
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                              farmerApproved ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-amber-100 text-amber-800 border-amber-200'
                            }`}>
                              {farmerApproved ? '✓ Confirmed' : '⏳ Awaiting Farmer'}
                            </span>
                          </div>

                          {farmerApproved ? (
                            <div className="text-[11px] text-emerald-900 space-y-0.5">
                              <p className="font-semibold">✓ Bank receipt confirmed by {deal.farmerName}</p>
                              <p className="font-mono text-[10px] text-emerald-700">{deal.settlementApproval?.farmerReceived?.bankAccountRef || 'Bank of Maharashtra (**0012)'}</p>
                            </div>
                          ) : (
                            <p className="text-[11px] text-slate-500 pt-1">
                              Farmer will confirm receipt of ₹{deal.totalDealAmount.toLocaleString()} directly in their bank account.
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* COMPLETED STATUS */}
                  {isCompleted && (
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-bold">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>Dual-Party Mutual Settlement Completed • ₹{deal.totalDealAmount.toLocaleString()} Disbursed with 0% Middleman Deduction</span>
                      </div>
                      <span className="text-[11px] font-mono text-emerald-700">
                        {deal.settlementApproval?.buyerReleased?.bankReference || 'Not provided'}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL 1: ISSUE PURCHASE OFFER */}
      {offerModalLot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg p-6 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center">
                  <Send className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base font-serif">
                    Issue Binding Purchase Offer
                  </h3>
                  <p className="text-xs text-slate-500">
                    To: {offerModalLot.farmerName} • Lot #{offerModalLot.id}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOfferModalLot(null)}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold uppercase">Crop & Variety</span>
                  <span className="font-bold text-slate-800">{offerModalLot.crop} ({offerModalLot.variety})</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold uppercase">Lot Quantity</span>
                  <span className="font-bold text-slate-800">{offerModalLot.quantityQuintals} Quintals</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold uppercase">Farmer Ask Rate</span>
                  <span className="font-bold text-emerald-700">₹{offerModalLot.expectedPricePerQtl}/Qtl</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold uppercase">Farmgate Origin</span>
                  <span className="font-semibold text-slate-700">{offerModalLot.village}, {offerModalLot.district}</span>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">
                  Your Offered Price (₹/Quintal)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400 font-bold">₹</span>
                  <input
                    type="number"
                    value={offeredPrice}
                    onChange={(e) => setOfferedPrice(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-sm font-bold text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">
                  Receiving Terminal Hub
                </label>
                <select
                  value={selectedTerminal.name}
                  onChange={(e) => {
                    const found = TERMINAL_HUBS.find((h) => h.name === e.target.value);
                    if (found) setSelectedTerminal(found);
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium"
                >
                  {TERMINAL_HUBS.map((hub) => (
                    <option key={hub.name} value={hub.name}>
                      {hub.name} ({hub.district})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">
                  Transport Freight Responsibility
                </label>
                <select
                  value={transportPaidBy}
                  onChange={(e) => setTransportPaidBy(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium"
                >
                  <option value="BUYER">Buyer Arranges & Pays Freight (Farmgate Pickup via Kisan Express)</option>
                  <option value="FARMER">Farmer Delivers to Destination Receiving Hub</option>
                </select>
              </div>

              <div className="p-3 bg-blue-50 rounded-xl border border-blue-200 text-blue-900 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold">Total Contract Value:</span>
                  <span className="text-base font-bold font-serif text-blue-950">
                    ₹{(offeredPrice * offerModalLot.quantityQuintals).toLocaleString()}
                  </span>
                </div>
                <p className="text-[11px] text-blue-700">
                  Prototype offer record only. KisanSetu does not hold or transfer funds.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setOfferModalLot(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSendOffer}
                className="px-5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Dispatch Binding Offer</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: COMPREHENSIVE STRUCTURED PROCUREMENT DEMAND */}
      {isDemandModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl p-6 space-y-5 my-6 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base font-serif">
                    Post Structured Corporate Procurement Demand
                  </h3>
                  <p className="text-xs text-slate-500">
                    Specify comprehensive quality assay specs, delivery mode, and pricing terms.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDemandModalOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDemand} className="space-y-4 text-xs">
              {/* Row 1: Commodity & Variety */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Produce Commodity <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={demandCrop}
                    onChange={(e) => handleCropChange(e.target.value as ProduceCrop)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-900"
                  >
                    <option value="Onion">Onion (कांदा)</option>
                    <option value="Soybean">Soybean (सोयाबीन)</option>
                    <option value="Tomato">Tomato (टोमॅटो)</option>
                    <option value="Cotton">Cotton (कापूस)</option>
                    <option value="Pomegranate">Pomegranate (डाळिंब)</option>
                    <option value="Wheat">Wheat (गहू)</option>
                    <option value="Gram/Chana">Gram / Chana (हरभरा)</option>
                    <option value="Tur/Arhar">Tur / Arhar (तूर)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Specific Variety / Caliber <span className="text-rose-500">*</span>
                  </label>
                  {!isCustomVariety ? (
                    <select
                      value={demandVariety}
                      onChange={(e) => handleVarietyChange(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-900"
                    >
                      {getVarietiesForCrop(demandCrop).map((v) => (
                        <option key={v.id} value={v.name}>
                          {v.name}
                        </option>
                      ))}
                      <option value="__CUSTOM__">+ Other Custom Variety / Spec</option>
                    </select>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        placeholder="Enter specific variety..."
                        value={customVarietyText}
                        onChange={(e) => setCustomVarietyText(e.target.value)}
                        className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => setIsCustomVariety(false)}
                        className="p-2 text-slate-400 hover:text-slate-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Row 2: Volume & Lot Sizing */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Target Volume (Quintals) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={10}
                    value={quantityRequired}
                    onChange={(e) => setQuantityRequired(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Min Lot Size per Farmer
                  </label>
                  <input
                    type="number"
                    min={5}
                    value={minLotSize}
                    onChange={(e) => setMinLotSize(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Offered Price (₹/Quintal) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={targetPrice}
                    onChange={(e) => setTargetPrice(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-emerald-800"
                  />
                </div>
              </div>

              {/* Row 3: Quality Specifications */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center gap-1.5 text-slate-800 font-bold text-xs">
                  <Scale className="w-3.5 h-3.5 text-blue-700" />
                  <span>Quality Assay Specifications</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-500 text-[11px] font-bold mb-1">Min Grade</label>
                    <select
                      value={minGrade}
                      onChange={(e) => setMinGrade(e.target.value as QualityGrade)}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5"
                    >
                      <option value="Grade A">Grade A (FAQ Premium)</option>
                      <option value="Grade B">Grade B (Fair Average)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 text-[11px] font-bold mb-1">Max Moisture %</label>
                    <input
                      type="number"
                      step="0.1"
                      value={maxMoisturePct}
                      onChange={(e) => setMaxMoisturePct(Number(e.target.value))}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 text-[11px] font-bold mb-1">Max Foreign Matter %</label>
                    <input
                      type="number"
                      step="0.1"
                      value={maxForeignMatterPct}
                      onChange={(e) => setMaxForeignMatterPct(Number(e.target.value))}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div>
                    <label className="block text-slate-500 text-[11px] font-bold mb-1">Min Caliber / Size (mm)</label>
                    <input
                      type="number"
                      value={minCaliberSizeMm}
                      onChange={(e) => setMinCaliberSizeMm(Number(e.target.value))}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5"
                      placeholder="e.g. 45mm"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 text-[11px] font-bold mb-1">Certification Standard</label>
                    <select
                      value={certificationRequired}
                      onChange={(e) => setCertificationRequired(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5"
                    >
                      <option value="Standard Agmark FAQ">Standard Agmark FAQ</option>
                      <option value="Residue-Free Tested">Residue-Free Tested</option>
                      <option value="APEDA Export Certified">APEDA Export Certified</option>
                      <option value="Organic NPOP">Organic NPOP</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 text-[11px] font-bold mb-1">Packaging Preference</label>
                    <select
                      value={packagingPreference}
                      onChange={(e) => setPackagingPreference(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5"
                    >
                      <option value="50kg Gunny Bags">50kg Gunny Bags</option>
                      <option value="Plastic Crates (20-25kg)">Plastic Crates (20-25kg)</option>
                      <option value="Jumbo PP Bags (500kg)">Jumbo PP Bags (500kg)</option>
                      <option value="Loose Bulk">Loose Bulk</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Row 4: Logistics & Delivery Terminal */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Delivery Responsibility Mode
                  </label>
                  <select
                    value={deliveryMode}
                    onChange={(e) => setDeliveryMode(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium"
                  >
                    <option value="EX_FARMGATE">Ex-Farmgate (Buyer arranges transport via Kisan Express)</option>
                    <option value="DELIVERED_TO_WAREHOUSE">Delivered to Buyer Hub (Farmer / FPO transports)</option>
                    <option value="SHARED_FREIGHT">Shared Freight (50% Buyer / 50% Farmer)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Destination Terminal Hub
                  </label>
                  <select
                    value={selectedHubIndex}
                    onChange={(e) => setSelectedHubIndex(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium"
                  >
                    {TERMINAL_HUBS.map((hub, idx) => (
                      <option key={hub.name} value={idx}>
                        {hub.name} ({hub.district})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 5: Payment Terms & Timeline */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Payment arrangement
                  </label>
                  <select
                    value={paymentTerms}
                    onChange={(e) => setPaymentTerms(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium text-emerald-800"
                  >
                    <option value="Direct bank payment after delivery">Direct bank payment after delivery</option>
                    <option value="50% dispatch + 50% delivery">50% dispatch + 50% delivery</option>
                    <option value="UPI after weighbridge receipt">UPI after weighbridge receipt</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Required-By Date (Delivery Window)
                  </label>
                  <input
                    type="date"
                    value={requiredByDate}
                    onChange={(e) => setRequiredByDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium"
                  />
                </div>
              </div>

              {/* Preferred Districts Multi-Select */}
              <div>
                <label className="block text-slate-700 font-bold mb-1.5">
                  Target Sourcing Districts in Maharashtra
                </label>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-200">
                  {MAHARASHTRA_DISTRICTS.map((dist) => {
                    const isSelected = selectedDistricts.includes(dist);
                    return (
                      <button
                        key={dist}
                        type="button"
                        onClick={() => toggleDistrictSelection(dist)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-blue-800 text-white'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {isSelected ? `✓ ${dist}` : `+ ${dist}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Procurement Notes */}
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Procurement Notes & Handling Guidelines
                </label>
                <textarea
                  rows={2}
                  value={procurementNotes}
                  onChange={(e) => setProcurementNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsDemandModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold transition-all shadow-xs cursor-pointer"
                >
                  Publish Procurement Demand
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: GOOGLE ROUTE & DRIVING DISTANCE */}
      {routeModalLot && (
        <GoogleRouteModal
          isOpen={true}
          onClose={() => setRouteModalLot(null)}
          origin={{
            name: `${routeModalLot.village}, ${routeModalLot.taluka} Farmgate (${routeModalLot.farmerName})`,
            lat: routeModalLot.coordinates?.lat || 18.4088,
            lng: routeModalLot.coordinates?.lng || 76.5604,
          }}
          destination={{
            name: selectedTerminal.name,
            lat: selectedTerminal.lat,
            lng: selectedTerminal.lng,
          }}
          buyerOrMarketName={user?.businessName || 'Mahyco Processing Terminal'}
          channelType="DIRECT_BUYER"
        />
      )}
    </div>
  );
};
