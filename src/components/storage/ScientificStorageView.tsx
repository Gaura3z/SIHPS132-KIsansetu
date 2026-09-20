import React, { useEffect, useState } from 'react';
import {
  Warehouse,
  ShieldCheck,
  Thermometer,
  CheckCircle2,
  TrendingUp,
  MapPin,
  Clock,
  Sparkles,
  ArrowRight,
  Info,
  Building2,
  Phone,
  FileCheck2,
  Check,
  X,
  RefreshCw,
  ExternalLink,
  Navigation,
  FileText,
  AlertCircle,
} from 'lucide-react';
import {
  fetchStorageFacilities,
  fetchMswcSyncStatus,
  forceSyncMswcData,
  fetchStorageRequests,
  createStorageRequest,
} from '../../services/api.js';
import { StorageBookingRequest, StorageFacility } from '../../types.js';
import { Badge } from '../common/Badge.js';
import { GoogleRouteModal } from '../common/GoogleRouteModal.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { useAuth } from '../../context/AuthContext.js';

export const ScientificStorageView: React.FC = () => {
  const { language, t, formatNumber } = useLanguage();
  const { user } = useAuth();
  const [facilities, setFacilities] = useState<StorageFacility[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncMetadata, setSyncMetadata] = useState<{
    source: string;
    sourceUrl: string;
    sourceUpdatedAt: string;
    syncedAt: string;
    syncStatus: string;
    statusMessage: string;
    officialTariffReference: string;
    totalWarehousesTracked: number;
  } | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [storageRequests, setStorageRequests] = useState<StorageBookingRequest[]>([]);

  const [selectedHoldingDays, setSelectedHoldingDays] = useState(45);
  const [holdingQuantity, setHoldingQuantity] = useState(65);

  // Filter by district
  const [districtFilter, setDistrictFilter] = useState<string>('All');

  // Booking Modal State
  const [bookingFacility, setBookingFacility] = useState<StorageFacility | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookedReceipt, setBookedReceipt] = useState<StorageBookingRequest | null>(null);

  const [bookingForm, setBookingForm] = useState({
    farmerName: user?.name || 'Ramesh Balasaheb Patil',
    phone: user?.phone || '+91 98224 51890',
    crop: 'Onion (Red Gavran)',
    quantity: 65,
    depositDate: '2026-09-24',
  });

  // Google Maps Route Modal State
  const [routeModalFacility, setRouteModalFacility] = useState<StorageFacility | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [facs, meta, reqs] = await Promise.all([
        fetchStorageFacilities(districtFilter === 'All' ? undefined : districtFilter),
        fetchMswcSyncStatus().catch(() => null),
        fetchStorageRequests(user?.id).catch(() => []),
      ]);
      setFacilities(facs);
      if (meta) setSyncMetadata(meta);
      setStorageRequests(reqs);
    } catch (e) {
      console.error('Failed to load storage data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [districtFilter]);

  const handleManualSync = async () => {
    try {
      setIsSyncing(true);
      await forceSyncMswcData();
      await loadData();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSyncing(false);
    }
  };

  // Storage Economics calculation:
  // Rent: ₹22-26/quintal per month (approx ₹0.73-0.86/day)
  // Historical seasonal price recovery between Sep and Nov is typically +₹300 to +₹450/quintal!
  const averageRate = 22;
  const storageCostTotal = Math.round((averageRate / 30) * selectedHoldingDays * holdingQuantity);
  const expectedSurgePerQtl = selectedHoldingDays >= 60 ? 420 : selectedHoldingDays >= 40 ? 320 : 180;
  const grossGainTotal = expectedSurgePerQtl * holdingQuantity;
  const netStorageSurplus = grossGainTotal - storageCostTotal;

  const handleOpenBooking = (fac: StorageFacility) => {
    setBookingFacility(fac);
    setBookingError(null);
    setBookingForm((prev) => ({
      ...prev,
      quantity: holdingQuantity,
      farmerName: user?.name || prev.farmerName,
      phone: user?.phone || prev.phone,
    }));
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingFacility) return;

    try {
      setBookingSubmitting(true);
      setBookingError(null);

      const request = await createStorageRequest({
        warehouseId: bookingFacility.id,
        crop: bookingForm.crop,
        quantityQuintals: Number(bookingForm.quantity),
        depositDate: bookingForm.depositDate,
        holdingDaysEstimated: selectedHoldingDays,
        farmerName: bookingForm.farmerName,
        farmerPhone: bookingForm.phone,
      });

      setBookedReceipt(request);
      setStorageRequests((prev) => [request, ...prev]);
      setBookingFacility(null);
    } catch (err: any) {
      setBookingError(err.message || 'Failed to submit storage space request');
    } finally {
      setBookingSubmitting(false);
    }
  };

  // Farmer's location
  const farmerOrigin = {
    name: user ? `${user.villageOrCity || 'Khedgaon'}, ${user.district}` : 'Khedgaon, Dindori, Nashik',
    lat: user?.coordinates?.lat || 20.2012,
    lng: user?.coordinates?.lng || 73.8322,
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold font-serif text-slate-900 tracking-tight">
              {t.warehouseTitle}
            </h1>
            <Badge variant="emerald" size="sm">
              {t.warehouseBadge}
            </Badge>
          </div>
          <p className="text-xs text-slate-500">
            {t.warehouseDesc}
          </p>
        </div>

        {/* Sync Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleManualSync}
            disabled={isSyncing}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-all disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? (language === 'mr' ? 'अपडेट होत आहे...' : 'Refreshing...') : (language === 'mr' ? 'MSWC सिंक करा' : 'Refresh MSWC Snapshot')}</span>
          </button>
        </div>
      </div>

      {/* Latest Available MSWC Data Transparency Banner */}
      <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800 shrink-0 mt-0.5 md:mt-0">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-emerald-950">
                {t.liveDataStatus}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-200/80 text-emerald-900">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                {syncMetadata?.syncStatus === 'LATEST_SYNCHRONIZED_SNAPSHOT'
                  ? (language === 'mr' ? 'नवीनतम अधिकृत स्नॅपशॉट' : 'Latest Available Snapshot')
                  : (language === 'mr' ? 'सुरक्षित कॅशे डेटा' : 'Preserved Offline Snapshot')}
              </span>
              {syncMetadata && (
                <span className="text-[10px] text-emerald-700 bg-white/70 px-2 py-0.5 rounded-md border border-emerald-200">
                  {language === 'mr' ? 'MSWC स्त्रोत वेळ:' : 'MSWC Source Time:'} <strong>{syncMetadata.sourceUpdatedAt}</strong>
                </span>
              )}
            </div>
            <p className="text-emerald-900/90 text-[11px] mt-1">
              {t.liveDataDesc}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
          <a
            href={syncMetadata?.sourceUrl || 'https://mswarehousing.com/aplcsn/mbSearch'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-white px-3 py-1.5 rounded-xl border border-emerald-200 hover:bg-emerald-50 transition-colors shadow-2xs"
          >
            <span>{language === 'mr' ? 'MSWC मूळ पोर्टल' : 'MSWC Public Portal'}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Booking Success Receipt */}
      {bookedReceipt && (
        <div className="bg-gradient-to-r from-emerald-800 to-emerald-900 text-white rounded-2xl p-5 shadow-sm space-y-3 animate-in zoom-in-95">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-emerald-600 rounded-lg">
                <CheckCircle2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-sm font-serif">
                  {t.bookingSuccessTitle}
                </h3>
                <p className="text-xs text-emerald-200">
                  {language === 'mr' ? 'KisanSetu विनंती आयडी:' : 'KisanSetu Storage Request ID:'}{' '}
                  <span className="font-mono font-bold text-white bg-emerald-700/80 px-2 py-0.5 rounded ml-1">
                    {bookedReceipt.id}
                  </span>
                </p>
              </div>
            </div>
            <button
              onClick={() => setBookedReceipt(null)}
              className="p-1 hover:bg-emerald-700/60 rounded-lg text-emerald-200 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs border-t border-emerald-700/80">
            <div>
              <span className="text-emerald-300 text-[10px] block">{language === 'mr' ? 'गोदाम केंद्र' : 'Warehouse Hub'}</span>
              <span className="font-semibold text-white truncate block">{bookedReceipt.warehouseName}</span>
            </div>
            <div>
              <span className="text-emerald-300 text-[10px] block">{language === 'mr' ? 'विनंती केलेले प्रमाण' : 'Requested Quantity'}</span>
              <span className="font-semibold text-white">{formatNumber(bookedReceipt.quantityQuintals)} {language === 'mr' ? 'क्विंटल' : 'Qtl'}</span>
            </div>
            <div>
              <span className="text-emerald-300 text-[10px] block">{language === 'mr' ? 'अपेक्षित भाडे' : 'Estimated Rent'}</span>
              <span className="font-semibold text-white">₹{formatNumber(bookedReceipt.totalEstimatedRent)}</span>
            </div>
            <div>
              <span className="text-emerald-300 text-[10px] block">{language === 'mr' ? 'पात्र बँक कर्ज मर्यादा' : 'Eligible Pledge Loan'}</span>
              <span className="font-semibold text-amber-300 font-serif">₹{formatNumber(bookedReceipt.eligiblePledgeLoanAmount)}</span>
            </div>
          </div>

          <div className="pt-2 text-[11px] text-emerald-200 flex items-center gap-1.5 border-t border-emerald-700/50">
            <Info className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            <span>
              {language === 'mr'
                ? 'स्थिती: UNDER_REVIEW (पडताळणी प्रलंबित). वखार व्यवस्थापकांकडून जागेची पाहणी व पावती तयार केली जाईल.'
                : 'Status: UNDER_REVIEW. The warehouse manager will inspect packaging and generate official e-NWR on physical intake.'}
            </span>
          </div>
        </div>
      )}

      {/* Farmer's Active Storage Requests List */}
      {storageRequests.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              <h3 className="font-bold text-sm text-slate-900 font-serif">
                {language === 'mr' ? 'माझ्या साठवणूक विनंत्या (Storage Requests)' : 'My Active KisanSetu Storage Requests'}
              </h3>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              {storageRequests.length} {language === 'mr' ? 'नोंदी' : 'Requests'}
            </span>
          </div>

          <div className="space-y-2.5">
            {storageRequests.map((req) => (
              <div
                key={req.id}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                      {req.id}
                    </span>
                    <span className="font-bold text-slate-900">{req.warehouseName}</span>
                    <Badge
                      variant={
                        req.status === 'CONFIRMED'
                          ? 'emerald'
                          : req.status === 'UNDER_REVIEW'
                          ? 'blue'
                          : 'amber'
                      }
                      size="sm"
                    >
                      {req.status}
                    </Badge>
                  </div>
                  <p className="text-slate-500 text-[11px] mt-1">
                    {req.crop} • {formatNumber(req.quantityQuintals)} {language === 'mr' ? 'क्विंटल' : 'Qtl'} • {language === 'mr' ? 'दाखल दिनांक' : 'Deposit Date'}: {req.depositDate} • {language === 'mr' ? 'कालावधी' : 'Duration'}: {req.holdingDaysEstimated} {language === 'mr' ? 'दिवस' : 'days'}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-slate-900 font-bold">
                    ₹{formatNumber(req.totalEstimatedRent)} {language === 'mr' ? 'भाडे' : 'Rent'}
                  </div>
                  {req.eligiblePledgeLoanAmount > 0 && (
                    <div className="text-emerald-700 font-semibold text-[11px]">
                      {language === 'mr' ? 'तारण कर्ज:' : 'Loan:'} ₹{formatNumber(req.eligiblePledgeLoanAmount)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Storage Holding ROI Simulator */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 shadow-md">
        <div className="flex items-center justify-between pb-4 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-bold font-serif text-white">
              {t.calculatorTitle}
            </h2>
          </div>
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
            {t.calculatorBadge}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-5 text-xs">
          <div>
            <label className="text-slate-400 block mb-1">{t.holdingDurationLabel}</label>
            <select
              value={selectedHoldingDays}
              onChange={(e) => setSelectedHoldingDays(Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-emerald-500"
            >
              <option value={30}>
                {language === 'mr' ? '३० दिवस (१ महिना)' : '30 Days (1 Month)'}
              </option>
              <option value={45}>
                {language === 'mr' ? '४५ दिवस (योग्य वेळ)' : '45 Days (Optimal Window)'}
              </option>
              <option value={60}>
                {language === 'mr' ? '६० दिवस (२ महिने)' : '60 Days (2 Months)'}
              </option>
              <option value={90}>
                {language === 'mr' ? '९० दिवस (हंगामाअखेर)' : '90 Days (Late Season)'}
              </option>
            </select>
          </div>

          <div>
            <label className="text-slate-400 block mb-1">{t.holdingQtyLabel}</label>
            <input
              type="number"
              value={holdingQuantity}
              onChange={(e) => setHoldingQuantity(Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">
              {t.storageCostLabel}
            </span>
            <span className="text-lg font-bold text-rose-400 mt-0.5 block">
              -₹{formatNumber(storageCostTotal)}
            </span>
            <span className="text-[10px] text-slate-400">
              {t.storageTariffNote}
            </span>
          </div>

          <div className="p-3 bg-emerald-950/60 rounded-xl border border-emerald-600/40">
            <span className="text-emerald-300 block text-[10px] uppercase font-bold">
              {t.storageSurplusLabel}
            </span>
            <span className="text-xl font-bold font-serif text-emerald-400 mt-0.5 block">
              +₹{formatNumber(netStorageSurplus)}
            </span>
            <span className="text-[10px] text-emerald-300">
              {t.netPocketNote}
            </span>
          </div>
        </div>
      </div>

      {/* Facilities Filter and Listing */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-base text-slate-900 font-serif">
              {language === 'mr' ? 'सार्वजनिक वखार निर्देशिका' : 'Public Warehouse Directory'}
            </h2>
            <p className="text-xs text-slate-500">
              {language === 'mr'
                ? 'MSWC अधिकृत गोदामे व रिक्त जागा तपशील'
                : 'Accredited warehouse hubs with live vacant capacity and Google Maps farmgate routing.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-600 font-medium">
              {language === 'mr' ? 'जिल्हा:' : 'District:'}
            </span>
            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:border-emerald-600"
            >
              <option value="All">{language === 'mr' ? 'सर्व जिल्हे (All)' : 'All Districts'}</option>
              <option value="Nashik">Nashik (नाशिक)</option>
              <option value="Pune">Pune (पुणे)</option>
              <option value="Chattrapati Sambhajinagar">Chattrapati Sambhajinagar (छ. संभाजीनगर)</option>
              <option value="Latur">Latur (लातूर)</option>
              <option value="Amravati">Amravati (अमरावती)</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500 bg-white rounded-2xl border border-slate-200">
            {t.loading}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {facilities.map((fac) => (
              <div
                key={fac.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:border-emerald-300 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      {fac.type === 'MSWC_GOV_WAREHOUSE'
                        ? (language === 'mr' ? 'शासकीय वखार महामंडळ (MSWC)' : 'Govt Warehouse (MSWC)')
                        : fac.type === 'WDRA_COLD_STORAGE'
                        ? (language === 'mr' ? 'WDRA नियंत्रित शीतगृह' : 'WDRA Cold Storage')
                        : (language === 'mr' ? 'हवाशीर कांदा चाळ' : 'Ventilated Onion Chawl')}
                    </span>
                    <span className="text-xs font-mono font-semibold text-slate-600">
                      ₹{formatNumber(fac.ratePerQtlPerMonth)}/{language === 'mr' ? 'क्विंटल/महिना' : 'Qtl/mo'}
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-slate-900 font-serif leading-tight">
                    {fac.name}
                  </h3>

                  {fac.warehouseCode && (
                    <span className="text-[10px] font-mono text-slate-500 block mt-0.5">
                      MSWC Code: <strong>{fac.warehouseCode}</strong>
                    </span>
                  )}

                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{fac.address}, {fac.district}</span>
                  </p>

                  <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-100 text-xs">
                    <div>
                      <span className="text-slate-400 text-[10px] block">{t.capacityLabel}</span>
                      <span className="font-bold text-slate-800">
                        {formatNumber(fac.totalCapacityQuintals)} {language === 'mr' ? 'क्विंटल' : 'Qtl'}
                        {fac.totalCapacityMT && (
                          <span className="text-[10px] text-slate-500 block font-normal">
                            ({formatNumber(fac.totalCapacityMT)} MT)
                          </span>
                        )}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block">{t.availableLabel}</span>
                      <span className="font-bold text-emerald-700">
                        {formatNumber(fac.availableCapacityQuintals)} {language === 'mr' ? 'क्विंटल' : 'Qtl'}
                        {fac.vacantCapacityMT && (
                          <span className="text-[10px] text-emerald-600 block font-normal">
                            ({formatNumber(fac.vacantCapacityMT)} MT)
                          </span>
                        )}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block">{t.tempControlLabel}</span>
                      <span className="font-semibold text-slate-700">
                        {fac.temperatureControlled
                          ? (language === 'mr' ? 'सक्रिय (१-४°C शीतगृह)' : 'Active (1-4°C Cold Storage)')
                          : (language === 'mr' ? 'हवाशीर नैसर्गिक वायुवीजन' : 'Ambient Ventilated')}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block">{t.bankLoanLabel}</span>
                      <span className="font-semibold text-emerald-700">
                        {fac.pledgeLoanAvailable
                          ? (language === 'mr' ? 'e-NWR तारण कर्ज पात्र' : 'e-NWR Eligible')
                          : (language === 'mr' ? 'मानक पावती' : 'Standard')}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 text-xs text-slate-600 flex items-center justify-between border-t border-slate-100 pt-2">
                    <div>
                      <span className="font-semibold text-slate-800">{t.insuranceLabel}: </span>
                      {fac.insuranceCovered
                        ? (language === 'mr' ? 'सार्वजनिक वखार विमा समाविष्ट' : 'Full Warehouse Insurance')
                        : (language === 'mr' ? 'मूलभूत' : 'Basic')}
                    </div>
                    {fac.contactPhone && (
                      <a
                        href={`tel:${fac.contactPhone}`}
                        className="text-[11px] text-emerald-700 hover:text-emerald-800 flex items-center gap-1 font-semibold"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Call</span>
                      </a>
                    )}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setRouteModalFacility(fac)}
                    className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                    title={language === 'mr' ? 'नकाशा अंतर पहा' : 'View Google Route & Distance'}
                  >
                    <Navigation className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{language === 'mr' ? 'नकाशा' : 'Route'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenBooking(fac)}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                  >
                    <span>{t.bookSpaceBtn}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Interactive Booking Modal */}
      {bookingFacility && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-base text-slate-900 font-serif">
                  {t.bookModalTitle}
                </h3>
                <p className="text-xs text-slate-500">{bookingFacility.name}</p>
              </div>
              <button
                onClick={() => setBookingFacility(null)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {bookingError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{bookingError}</span>
              </div>
            )}

            <form onSubmit={handleConfirmBooking} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-700 font-semibold block mb-1">
                  {t.farmerNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={bookingForm.farmerName}
                  onChange={(e) => setBookingForm({ ...bookingForm, farmerName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-emerald-600 text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 font-semibold block mb-1">
                    {t.contactNumberLabel}
                  </label>
                  <input
                    type="tel"
                    required
                    value={bookingForm.phone}
                    onChange={(e) => setBookingForm({ ...bookingForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-emerald-600 text-slate-800 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-700 font-semibold block mb-1">
                    {t.cropToStoreLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={bookingForm.crop}
                    onChange={(e) => setBookingForm({ ...bookingForm, crop: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-emerald-600 text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 font-semibold block mb-1">
                    {t.holdingQtyLabel}
                  </label>
                  <input
                    type="number"
                    min="5"
                    max={bookingFacility.availableCapacityQuintals}
                    required
                    value={bookingForm.quantity}
                    onChange={(e) => setBookingForm({ ...bookingForm, quantity: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-emerald-600 text-slate-800 font-bold"
                  />
                  <span className="text-[10px] text-slate-500 mt-0.5 block">
                    Max: {formatNumber(bookingFacility.availableCapacityQuintals)} Qtl
                  </span>
                </div>
                <div>
                  <label className="text-slate-700 font-semibold block mb-1">
                    {t.depositDateLabel}
                  </label>
                  <input
                    type="date"
                    required
                    value={bookingForm.depositDate}
                    onChange={(e) => setBookingForm({ ...bookingForm, depositDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-emerald-600 text-slate-800"
                  />
                </div>
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900 space-y-1">
                <div className="flex justify-between font-medium">
                  <span>{language === 'mr' ? 'मासिक भाडे दर:' : 'Monthly Tariff:'}</span>
                  <span className="font-bold">₹{formatNumber(bookingFacility.ratePerQtlPerMonth)} / {language === 'mr' ? 'क्विंटल' : 'Qtl'}</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span>{language === 'mr' ? 'अपेक्षित एकूण भाडे (' : 'Estimated Rent ('}{formatNumber(selectedHoldingDays)} {language === 'mr' ? 'दिवस):' : 'Days):'}</span>
                  <span className="font-bold text-emerald-800">
                    ₹{formatNumber(Math.round((bookingFacility.ratePerQtlPerMonth / 30) * selectedHoldingDays * bookingForm.quantity))}
                  </span>
                </div>
                {bookingFacility.pledgeLoanAvailable && (
                  <div className="flex justify-between font-bold text-amber-900 pt-1 border-t border-emerald-200/80">
                    <span>{language === 'mr' ? 'पात्र बँक तारण कर्ज (७५%):' : 'Eligible Bank Pledge Loan (75%):'}</span>
                    <span>₹{formatNumber(Math.round(bookingForm.quantity * 2400 * 0.75))}</span>
                  </div>
                )}
              </div>

              <div className="pt-3 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setBookingFacility(null)}
                  disabled={bookingSubmitting}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={bookingSubmitting}
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
                >
                  {bookingSubmitting ? (
                    <span>{language === 'mr' ? 'नोंदणी होत आहे...' : 'Submitting...'}</span>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{t.confirmBookingBtn}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Google Route Modal for Farmgate to Warehouse */}
      {routeModalFacility && (
        <GoogleRouteModal
          isOpen={!!routeModalFacility}
          onClose={() => setRouteModalFacility(null)}
          origin={farmerOrigin}
          destination={{
            name: `${routeModalFacility.name}, ${routeModalFacility.district}`,
            lat: routeModalFacility.coordinates.lat,
            lng: routeModalFacility.coordinates.lng,
          }}
          channelType="STORAGE_HOLD_30D"
          channelName="MSWC Scientific Warehouse"
          buyerOrMarketName={routeModalFacility.name}
          grossPrice={2400}
          netRealisation={2400 - routeModalFacility.ratePerQtlPerMonth}
          freightPerQtl={routeModalFacility.ratePerQtlPerMonth}
        />
      )}
    </div>
  );
};
