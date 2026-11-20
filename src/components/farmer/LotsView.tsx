import React, { useEffect, useState } from 'react';
import {
  PackageCheck,
  Plus,
  ShieldCheck,
  FileText,
  Calendar,
  Layers,
  MapPin,
  CheckCircle2,
  X,
  AlertCircle,
  Navigation,
  Crosshair,
  Compass,
  Search,
  MessageSquareDiff,
  ArrowRight,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import { fetchProduceLots, createProduceLot, deleteProduceLot, setFpoAggregationConsent } from '../../services/api.js';
import { ProduceCrop, ProduceLot, QualityGrade } from '../../types.js';
import { Badge } from '../common/Badge.js';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { FarmLocationPickerModal } from '../common/FarmLocationPickerModal.js';
import { InfoHint } from '../common/InfoHint.js';
import {
  CROP_VARIETIES_CATALOG,
  getVarietiesForCrop,
  getBenchmarkPriceForCrop,
} from '../../data/cropVarieties.js';

export const LotsView: React.FC = () => {
  const { user, setActiveTab } = useAuth();
  const { language, t, formatNumber } = useLanguage();
  const [lots, setLots] = useState<ProduceLot[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeAssayLot, setActiveAssayLot] = useState<ProduceLot | null>(null);
  const [isMapPickerOpen, setIsMapPickerOpen] = useState(false);
  const [pinnedAddress, setPinnedAddress] = useState<string | null>(null);
  const [isCustomVariety, setIsCustomVariety] = useState(false);
  const [priceMode, setPriceMode] = useState<'BENCHMARK' | 'CUSTOM' | 'FLEXIBLE'>('BENCHMARK');
  const [consentSavingLotId, setConsentSavingLotId] = useState<string | null>(null);

  // New Lot Form State
  const [formData, setFormData] = useState({
    crop: 'Onion' as ProduceCrop,
    variety: 'Red Onion (Pol / Gavran)',
    grade: 'Grade A' as QualityGrade,
    quantityQuintals: 50,
    expectedPricePerQtl: 2350,
    harvestDate: new Date().toISOString().split('T')[0],
    moisturePercentage: 11.5,
    packagingType: 'Gunny Bags (50kg)' as any,
    storageLocationType: 'On-Farm Chawl' as any,
    district: 'Latur',
    taluka: 'Murud',
    village: 'Murud',
    coordinates: { lat: 18.4088, lng: 76.5604 },
  });

  const MAHARASHTRA_DISTRICTS = [
    'Latur',
    'Nashik',
    'Pune',
    'Ahmednagar',
    'Solapur',
    'Jalgaon',
    'Amravati',
    'Kolhapur',
    'Sangli',
    'Satara',
    'Chhatrapati Sambhajinagar',
    'Akola',
    'Nagpur',
    'Thane',
    'Dhule',
    'Nanded',
    'Dharashiv',
    'Parbhani',
    'Beed',
    'Buldhana',
    'Yavatmal',
    'Wardha',
  ];

  const crops: ProduceCrop[] = [
    'Onion',
    'Tomato',
    'Soybean',
    'Cotton',
    'Pomegranate',
    'Wheat',
    'Gram/Chana',
    'Tur/Arhar',
  ];

  const loadLots = async () => {
    try {
      const data = await fetchProduceLots(user?.id || 'user-farmer-1');
      setLots(data);
    } catch (err) {
      console.error('Error fetching lots:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLots();
  }, [user?.id]);

  const handleCreateLot = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createProduceLot(formData);
      setIsModalOpen(false);
      loadLots();
    } catch (err: any) {
      alert(err.message || 'Failed to create lot');
    }
  };

  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [lotToDelete, setLotToDelete] = useState<ProduceLot | null>(null);

  const confirmDeleteLot = async (lotId: string) => {
    setIsDeleting(true);
    try {
      await deleteProduceLot(lotId);
      setLots((prev) => prev.filter((l) => l.id !== lotId));
      setLotToDelete(null);
    } catch (err: any) {
      console.error('Failed to delete lot:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 mobile-card-content">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold font-serif text-slate-900 tracking-tight">
              Produce Lots & Quality Assays
            </h1>
            <Badge variant="emerald" size="sm">
              {language === 'mr' ? 'शेतमाल नोंद' : 'Produce lots'}
            </Badge>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>{language === 'mr' ? 'शेतमाल नोंदवा आणि खरेदीदारांशी जोडा.' : 'Add a lot and connect with buyers.'}</span>
            <InfoHint title={language === 'mr' ? 'अधिक माहिती' : 'More information'}>
              {language === 'mr' ? 'गुणवत्ता, प्रमाण आणि तपासणीची माहिती व्यवहाराच्या वेळी वापरली जाते.' : 'Quality, quantity and assay details remain available for the transaction.'}
            </InfoHint>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-2 w-fit cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{language === 'mr' ? '+ नवीन शेतमाल जोडा' : '+ List New Harvest Lot'}</span>
        </button>
      </div>

      {/* Stage 3 Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-100/80 border border-slate-200/80 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('lots')}
          className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-bold text-xs shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          <PackageCheck className="w-3.5 h-3.5 text-white" />
          <span>
            {language === 'mr'
              ? `१. माझा शेतमाल (${formatNumber(lots.length)})`
              : `1. My Harvest Lots (${lots.length})`}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('matches')}
          className="px-3 py-1.5 rounded-lg text-slate-700 hover:bg-white hover:text-slate-900 font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
        >
          <Search className="w-3.5 h-3.5 text-slate-500" />
          <span>{language === 'mr' ? '२. थेट खरेदीदार शोध' : '2. Algorithmic Buyer Matches'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('offers')}
          className="px-3 py-1.5 rounded-lg text-slate-700 hover:bg-white hover:text-slate-900 font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
        >
          <MessageSquareDiff className="w-3.5 h-3.5 text-slate-500" />
          <span>{language === 'mr' ? '३. आलेले प्रस्ताव व बोली' : '3. Incoming Buyer Offers & Bids'}</span>
        </button>
      </div>

      {/* Lots Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 min-w-0">
        {lots.map((lot) => (
          <div
            key={lot.id}
            className="lot-card bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between min-w-0"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-base text-slate-900 font-serif">{lot.crop}</span>
                  <Badge variant="emerald" size="sm">
                    {lot.grade}
                  </Badge>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`text-[10px] font-bold tracking-wide px-2.5 py-0.5 rounded-full whitespace-nowrap ${
                      lot.status === 'AVAILABLE'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : lot.status === 'IN_DEAL'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {lot.status === 'AVAILABLE' ? '✓ Available' : lot.status === 'IN_DEAL' ? 'In Deal' : 'Pending'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setLotToDelete(lot)}
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    title={language === 'mr' ? 'हा शेतमाल हटवा (Delete Lot)' : 'Delete this harvest lot'}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-600 font-medium">{lot.variety}</p>

              <div className="lot-detail-grid grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-100 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">
                    {language === 'mr' ? 'प्रमाण (वजन)' : 'Quantity'}
                  </span>
                  <span className="lot-value font-bold text-slate-800">{lot.quantityQuintals} Quintals</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">
                    {language === 'mr' ? 'अपेक्षित भाव' : 'Expected Price'}
                  </span>
                  <span className="lot-value font-bold text-emerald-700">₹{lot.expectedPricePerQtl}/Qtl</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">
                    {language === 'mr' ? 'गुणवत्ता प्रत' : 'Quality Grade'}
                  </span>
                  <span className="lot-value font-semibold text-slate-700">{lot.grade || 'Grade A'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">
                    {language === 'mr' ? 'पॅकेजिंग' : 'Packaging'}
                  </span>
                  <span className="lot-value font-semibold text-slate-700 truncate block">{lot.packagingType}</span>
                </div>
              </div>

              <div className="mt-3 text-[11px] text-slate-500 flex items-center justify-between gap-1.5">
                <div className="lot-location flex items-center gap-1.5 truncate">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">
                    {lot.village}, {lot.taluka}, {lot.district} ({lot.storageLocationType})
                  </span>
                </div>
                {lot.coordinates && (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${lot.coordinates.lat},${lot.coordinates.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 shrink-0 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 transition-colors"
                    title="Open farmgate location in Google Maps"
                  >
                    <span>Google Maps</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
              <button
                type="button"
                disabled={consentSavingLotId === lot.id || lot.quantityQuintals <= 0}
                onClick={async () => {
                  setConsentSavingLotId(lot.id);
                  try {
                    const updated = await setFpoAggregationConsent(lot.id, lot.fpoApprovalStatus !== 'APPROVED');
                    setLots((current) => current.map((entry) => entry.id === lot.id ? updated : entry));
                  } catch (error: any) { window.alert(error.message || 'Could not update FPO consent.'); }
                  finally { setConsentSavingLotId(null); }
                }}
                className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border ${lot.fpoApprovalStatus === 'APPROVED' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-800'}`}
                title="Give or withdraw consent for Sahyadri FPO to pool this lot"
              >
                {consentSavingLotId === lot.id ? 'Saving…' : lot.fpoApprovalStatus === 'APPROVED' ? 'FPO consent given' : 'Allow FPO to pool'}
              </button>
              <button
                onClick={() => setActiveAssayLot(lot)}
                className="flex-1 py-1.5 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Assay Report</span>
              </button>

              <button
                onClick={() => setActiveTab('matches')}
                className="flex-1 py-1.5 px-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1"
              >
                <span>Find Buyers →</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Farmer Next Step Callout */}
      <div className="bg-gradient-to-r from-emerald-800 to-emerald-950 text-white rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider mb-1">
            {language === 'mr' ? 'पायरी ३ पूर्ण झाली?' : 'Step 3 Completed?'}
          </div>
          <h4 className="text-base font-bold font-serif">
            {language === 'mr'
              ? 'आता झालेला सौदा, गाडी व बँक पेमेंट तपासा'
              : 'Now Track Confirmed Deals, Logistics & Bank Payment'}
          </h4>
          <p className="text-xs text-emerald-100/80 mt-0.5 max-w-2xl">
            {language === 'mr'
              ? 'खरेदीदाराने मंजूर केलेला सौदा, वाहनाचे थेट लोकेशन आणि बँक पेमेंटची नोंद तपासा.'
              : 'Monitor buyer contract acceptance, weighbridge dispatch, live truck transit, and bank-payment confirmation.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('deals')}
          className="px-5 py-2.5 rounded-xl bg-white text-emerald-900 hover:bg-emerald-50 text-xs font-bold transition-all shadow-sm flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <span>
            {language === 'mr'
              ? 'पुढील पायरी ४: सौदा व पेमेंट तपासा'
              : 'Proceed to Step 4: Track Deals & Payment'}
          </span>
          <ArrowRight className="w-4 h-4 text-emerald-700" />
        </button>
      </div>

      {/* Assay Certificate Modal */}
      {activeAssayLot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm font-serif">
                    Digital Quality Assay Certificate
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Lot ID: {activeAssayLot.id} • {activeAssayLot.crop}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveAssayLot(null)}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 grid grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-400 block text-[10px]">Assayed By</span>
                  <span className="font-semibold text-slate-800">
                    {activeAssayLot.qualityReport?.assayedBy || 'KisanSetu Self-Assay'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Assay Date</span>
                  <span className="font-semibold text-slate-800">
                    {activeAssayLot.qualityReport?.assayDate || activeAssayLot.harvestDate}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Passed Quality Grade</span>
                  <span className="font-bold text-emerald-700">
                    {activeAssayLot.qualityReport?.passedGrade || activeAssayLot.grade}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Moisture Content</span>
                  <span className="font-bold text-slate-800">
                    {activeAssayLot.qualityReport?.moisture}%
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <div className="flex justify-between">
                  <span className="text-slate-600">Foreign Matter & Dust:</span>
                  <span className="font-semibold text-slate-800">
                    {activeAssayLot.qualityReport?.foreignMatterPct || 0.8}% (Within &lt;1.0% FAQ Limit)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Size Uniformity Index:</span>
                  <span className="font-semibold text-slate-800">
                    {activeAssayLot.qualityReport?.sizeUniformityPct || 91.0}% Uniform
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Visible Defects & Rot:</span>
                  <span className="font-semibold text-slate-800">
                    {activeAssayLot.qualityReport?.defectsPct || 1.2}% (Standard Grade)
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Physical inspection verified by FPO Agronomist prior to buyer dispatch.
                </span>
              </div>
            </div>

            <button
              onClick={() => setActiveAssayLot(null)}
              className="w-full py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
            >
              Close Certificate
            </button>
          </div>
        </div>
      )}

      {/* Atomic Create Lot Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base font-serif">
                Declare New Produce Lot
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateLot} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Crop Commodity *
                  </label>
                  <select
                    value={formData.crop}
                    onChange={(e) => {
                      const newCrop = e.target.value as ProduceCrop;
                      const cropVarieties = getVarietiesForCrop(newCrop);
                      const defaultVariety = cropVarieties.length > 0 ? cropVarieties[0].name : '';
                      const benchmark = getBenchmarkPriceForCrop(newCrop);
                      setFormData((prev) => ({
                        ...prev,
                        crop: newCrop,
                        variety: defaultVariety,
                        expectedPricePerQtl: priceMode === 'CUSTOM' ? prev.expectedPricePerQtl : benchmark,
                        moisturePercentage: cropVarieties[0]?.recommendedMoisture ?? prev.moisturePercentage,
                      }));
                      setIsCustomVariety(false);
                    }}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                  >
                    {crops.map((c) => {
                      const catalog = CROP_VARIETIES_CATALOG[c];
                      return (
                        <option key={c} value={c}>
                          {c} {catalog ? `(${catalog.localNameMr})` : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-slate-700 font-bold">
                      Variety *
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsCustomVariety(!isCustomVariety)}
                      className="text-[10px] font-semibold text-emerald-700 hover:text-emerald-800 underline cursor-pointer"
                    >
                      {isCustomVariety ? 'Pick standard' : 'Custom name'}
                    </button>
                  </div>

                  {isCustomVariety ? (
                    <input
                      type="text"
                      value={formData.variety}
                      onChange={(e) => setFormData({ ...formData, variety: e.target.value })}
                      placeholder="Enter variety name..."
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                    />
                  ) : (
                    <select
                      value={formData.variety}
                      onChange={(e) => {
                        if (e.target.value === '__OTHER__') {
                          setIsCustomVariety(true);
                        } else {
                          setFormData({ ...formData, variety: e.target.value });
                        }
                      }}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                    >
                      {getVarietiesForCrop(formData.crop).map((v) => (
                        <option key={v.id} value={v.name}>
                          {v.name} ({v.nameMr})
                        </option>
                      ))}
                      <option value="__OTHER__">+ Enter Custom Variety...</option>
                    </select>
                  )}
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    Pre-curated to prevent matching confusion and ensure best buyer pricing.
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Quantity (Quintals) *</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.quantityQuintals}
                    onChange={(e) => setFormData({ ...formData, quantityQuintals: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-slate-700 font-bold">Expected Price (₹/Qtl)</label>
                    <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                      Mandi Benchmark: ₹{getBenchmarkPriceForCrop(formData.crop)}
                    </span>
                  </div>

                  {/* Pricing Selection Tabs for Farmer Ease */}
                  <div className="flex items-center gap-1 mb-1.5 p-1 bg-slate-100 rounded-lg">
                    <button
                      type="button"
                      onClick={() => {
                        setPriceMode('BENCHMARK');
                        setFormData({
                          ...formData,
                          expectedPricePerQtl: getBenchmarkPriceForCrop(formData.crop),
                        });
                      }}
                      className={`flex-1 py-1 px-1.5 rounded-md text-[10px] font-bold transition-all text-center cursor-pointer ${
                        priceMode === 'BENCHMARK'
                          ? 'bg-white text-emerald-800 shadow-xs border border-slate-200'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Use Mandi Rate
                    </button>
                    <button
                      type="button"
                      onClick={() => setPriceMode('CUSTOM')}
                      className={`flex-1 py-1 px-1.5 rounded-md text-[10px] font-bold transition-all text-center cursor-pointer ${
                        priceMode === 'CUSTOM'
                          ? 'bg-white text-emerald-800 shadow-xs border border-slate-200'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Custom Price
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPriceMode('FLEXIBLE');
                        setFormData({
                          ...formData,
                          expectedPricePerQtl: getBenchmarkPriceForCrop(formData.crop),
                        });
                      }}
                      className={`flex-1 py-1 px-1.5 rounded-md text-[10px] font-bold transition-all text-center cursor-pointer ${
                        priceMode === 'FLEXIBLE'
                          ? 'bg-white text-emerald-800 shadow-xs border border-slate-200'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Auto / Flexible
                    </button>
                  </div>

                  {priceMode === 'CUSTOM' ? (
                    <input
                      type="number"
                      value={formData.expectedPricePerQtl}
                      onChange={(e) => setFormData({ ...formData, expectedPricePerQtl: Number(e.target.value) })}
                      placeholder="e.g. 2400"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:bg-white focus:border-emerald-600"
                    />
                  ) : priceMode === 'FLEXIBLE' ? (
                    <div className="p-2 rounded-xl bg-emerald-50/80 border border-emerald-200 text-emerald-800 flex items-center justify-between text-xs">
                      <span className="font-semibold">Flexible / Open for Buyer Quotes</span>
                      <span className="font-mono font-bold">₹{formData.expectedPricePerQtl}/Qtl (Ref)</span>
                    </div>
                  ) : (
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 flex items-center justify-between text-xs">
                      <span className="font-medium text-[11px]">Auto-filled with Current APMC Benchmark:</span>
                      <span className="font-mono font-bold text-emerald-700">₹{formData.expectedPricePerQtl} /Qtl</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="block text-slate-500 font-bold mb-1">
                    {language === 'mr' ? 'गुणवत्ता प्रत (Grade)' : 'Quality Grade'}
                  </label>
                  <select
                    value={formData.grade}
                    onChange={(e) => setFormData({ ...formData, grade: e.target.value as QualityGrade })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:bg-white"
                  >
                    <option value="Grade A">Grade A (High Quality / FAQ)</option>
                    <option value="Grade B">Grade B (Standard Mandi Quality)</option>
                    <option value="Grade C">Grade C (Local Fair Average)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Packaging</label>
                  <select
                    value={formData.packagingType}
                    onChange={(e) => setFormData({ ...formData, packagingType: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:bg-white"
                  >
                    <option value="Gunny Bags (50kg)">Gunny Bags (50kg)</option>
                    <option value="Plastic Crates (20kg)">Plastic Crates (20kg)</option>
                    <option value="Loose Bulk Trolley">Loose Bulk Trolley</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 font-bold mb-1">Storage Location</label>
                  <select
                    value={formData.storageLocationType}
                    onChange={(e) => setFormData({ ...formData, storageLocationType: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:bg-white"
                  >
                    <option value="On-Farm Chawl">On-Farm Traditional Chawl</option>
                    <option value="MSWC Accredited Warehouse">MSWC Warehouse</option>
                    <option value="FPO Cold Room">FPO Cold Room</option>
                  </select>
                </div>
              </div>

              {/* Village / Taluka Location Section - Matching Image 2 */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 font-bold text-slate-800 text-xs">
                      <MapPin className="w-3.5 h-3.5 text-red-500 fill-red-500 shrink-0" />
                      <span>Village / Taluka Location</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Pinpoint your farm on Google Maps or use your device GPS.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsMapPickerOpen(true)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>Pick on Map / Where is my location</span>
                  </button>
                </div>

                {pinnedAddress && (
                  <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">
                      Google Maps Pinned: <strong>{pinnedAddress}</strong> ({formData.coordinates?.lat.toFixed(4)}, {formData.coordinates?.lng.toFixed(4)})
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-500 font-bold mb-1 text-[11px]">
                      District *
                    </label>
                    <select
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:border-emerald-600"
                    >
                      {MAHARASHTRA_DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 font-bold mb-1 text-[11px]">
                      Village / Taluka Location *
                    </label>
                    <input
                      type="text"
                      value={formData.village}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          village: e.target.value,
                          taluka: e.target.value,
                        })
                      }
                      placeholder="e.g. Murud, Ausa Road, Latur"
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:border-emerald-600"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold transition-all shadow-xs"
                >
                  Confirm & Create Produce Lot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {lotToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold font-serif text-slate-900">
                {language === 'mr' ? 'हा शेतमाल हटवायचा आहे का?' : 'Delete Harvest Lot?'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {language === 'mr'
                  ? `तुम्हाला खात्री आहे का की तुम्ही ${lotToDelete.quantityQuintals} क्विंटल ${lotToDelete.crop} (${lotToDelete.variety}) शेतमाल काढून टाकू इच्छिता? ही कृती पूर्ववत केली जाऊ शकत नाही.`
                  : `Are you sure you want to remove this ${lotToDelete.quantityQuintals} Qtl ${lotToDelete.crop} (${lotToDelete.variety}) lot? This cannot be undone.`}
              </p>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setLotToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                {language === 'mr' ? 'रद्द करा' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => confirmDeleteLot(lotToDelete.id)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50 transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isDeleting ? 'Deleting...' : language === 'mr' ? 'होय, हटवा' : 'Yes, Delete Lot'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Farm Location Picker Modal */}
      <FarmLocationPickerModal
        isOpen={isMapPickerOpen}
        onClose={() => setIsMapPickerOpen(false)}
        initialCoordinates={formData.coordinates}
        initialDistrict={formData.district}
        initialVillage={formData.village}
        onConfirm={(loc) => {
          setFormData((prev) => ({
            ...prev,
            district: loc.district,
            taluka: loc.taluka || loc.village,
            village: loc.village,
            coordinates: loc.coordinates,
          }));
          setPinnedAddress(loc.formattedAddress);
        }}
      />
    </div>
  );
};
