import React, { useState, useEffect } from 'react';
import {
  Truck,
  MapPin,
  Navigation,
  Clock,
  CheckCircle2,
  AlertCircle,
  Phone,
  ShieldCheck,
  ChevronRight,
  ArrowRight,
  RefreshCw,
  Search,
  DollarSign,
  User,
  Star,
  Check,
  X,
  Plus,
  Compass,
  Layers,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { useFreight } from '../../context/FreightContext.js';
import {
  fetchTransportDrivers,
  fetchTransportBookings,
  createTransportBooking,
  updateTransportBookingStatus,
} from '../../services/api.js';
import {
  TransportBookingRequest,
  TransportDriverOption,
  TransportRequestStatus,
  VehicleType,
} from '../../types.js';
import { GoogleMapView } from '../common/GoogleMapView.js';

export const TransportBookingHubView: React.FC = () => {
  const { user, role, setActiveTab } = useAuth();
  const { language } = useLanguage();
  const { originName, originCoords, destinationName, destinationCoords } = useFreight();

  // State
  const [activeTabSub, setActiveTabSub] = useState<'NEW_REQUEST' | 'AVAILABLE_DRIVERS' | 'MY_BOOKINGS'>('NEW_REQUEST');
  const [drivers, setDrivers] = useState<TransportDriverOption[]>([]);
  const [bookings, setBookings] = useState<TransportBookingRequest[]>([]);
  const [loadingDrivers, setLoadingDrivers] = useState<boolean>(true);
  const [loadingBookings, setLoadingBookings] = useState<boolean>(true);
  const [selectedDriver, setSelectedDriver] = useState<TransportDriverOption | null>(null);

  // Form Fields for new booking request
  const [pickupAddr, setPickupAddr] = useState<string>(originName || 'Dindori Farmgate (Nashik)');
  const [pickupDistrict, setPickupDistrict] = useState<string>('Nashik');
  const [deliveryAddr, setDeliveryAddr] = useState<string>(destinationName || 'Lasalgaon APMC Onion Yard');
  const [deliveryDistrict, setDeliveryDistrict] = useState<string>('Nashik');
  const [commodity, setCommodity] = useState<string>('Onion');
  const [quantityQuintals, setQuantityQuintals] = useState<number>(25);
  const [selectedVehicleType, setSelectedVehicleType] = useState<VehicleType>('PICKUP');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Selected Booking for tracking / driver actions
  const [activeTrackingBooking, setActiveTrackingBooking] = useState<TransportBookingRequest | null>(null);
  const [otpVerifyInput, setOtpVerifyInput] = useState<string>('');
  const [otpError, setOtpError] = useState<boolean>(false);

  const isMr = language === 'mr';

  const loadData = async () => {
    try {
      setLoadingDrivers(true);
      const drvRes = await fetchTransportDrivers();
      setDrivers(drvRes.drivers || []);
      if (drvRes.drivers?.length > 0 && !selectedDriver) {
        setSelectedDriver(drvRes.drivers[0]);
      }
    } catch (e) {
      console.warn('Failed loading drivers:', e);
    } finally {
      setLoadingDrivers(false);
    }

    try {
      setLoadingBookings(true);
      const bkRes = await fetchTransportBookings();
      setBookings(bkRes || []);
      if (bkRes?.length > 0 && !activeTrackingBooking) {
        setActiveTrackingBooking(bkRes[0]);
      }
    } catch (e) {
      console.warn('Failed loading bookings:', e);
    } finally {
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Sync coords from Freight context if changed
  useEffect(() => {
    if (originName) setPickupAddr(originName);
    if (destinationName) setDeliveryAddr(destinationName);
  }, [originName, destinationName]);

  // Compute estimated distance & freight
  const estimatedDistanceKm = selectedVehicleType === 'MINI_PICKUP' ? 38 : selectedVehicleType === 'PICKUP' ? 48 : 194;
  const ratePerKm = selectedVehicleType === 'MINI_PICKUP' ? 15 : selectedVehicleType === 'PICKUP' ? 20 : selectedVehicleType === 'SMALL_TRUCK' ? 25 : 35;
  const estimatedFreightAmount = estimatedDistanceKm * ratePerKm;

  // Filter eligible drivers matching vehicle type
  const eligibleDrivers = drivers.filter(
    (d) => d.vehicleType === selectedVehicleType || selectedVehicleType === 'PICKUP'
  );

  // Handle Create Transport Request
  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatusMessage(null);

    try {
      const payload: Partial<TransportBookingRequest> = {
        pickupLocation: {
          name: pickupAddr,
          district: pickupDistrict,
          coordinates: originCoords,
        },
        deliveryLocation: {
          name: deliveryAddr,
          district: deliveryDistrict,
          coordinates: destinationCoords,
        },
        commodity,
        quantityQuintals: Number(quantityQuintals),
        selectedVehicleType,
        distanceKm: estimatedDistanceKm,
        estimatedFreight: estimatedFreightAmount,
        driverId: selectedDriver?.id,
      };

      const created = await createTransportBooking(payload);
      setStatusMessage(
        isMr
          ? `वाहतूक मागणी #${created.id} यशस्वीरीत्या नोंदवली! उपलब्ध चालकांची यादी खालीलप्रमाणे आहे.`
          : `Transport request #${created.id} initiated! Available agricultural transport providers matching your load are displayed.`
      );
      await loadData();
      setActiveTrackingBooking(created);
      setActiveTabSub('AVAILABLE_DRIVERS');
    } catch (err: any) {
      setStatusMessage(`Error: ${err.message || 'Failed to submit transport request'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Status transition handler
  const handleTransitionStatus = async (
    bookingId: string,
    nextStatus: TransportRequestStatus,
    statusNotes?: string,
    driverId?: string,
    otp?: string
  ) => {
    try {
      setOtpError(false);
      const updated = await updateTransportBookingStatus(bookingId, {
        status: nextStatus,
        statusNotes,
        driverId,
        otp,
      });
      setActiveTrackingBooking(updated);
      await loadData();
    } catch (err: any) {
      setOtpError(true);
      console.error('Transition error:', err);
    }
  };

  // Lifecycle status badge formatter
  const renderStatusBadge = (status: TransportRequestStatus) => {
    switch (status) {
      case 'REQUESTED':
      case 'MATCHING':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
            {isMr ? 'चालक शोधत आहोत' : 'Matching Providers'}
          </span>
        );
      case 'DRIVER_SELECTED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-900 border border-blue-300">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
            {isMr ? 'चालक निवडला (संमती प्रतीक्षेत)' : 'Driver Selected'}
          </span>
        );
      case 'DRIVER_ACCEPTED':
      case 'BOOKING_CONFIRMED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
            {isMr ? 'बुकिंग पक्के झाले' : 'Booking Confirmed'}
          </span>
        );
      case 'DRIVER_EN_ROUTE':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-900 border border-indigo-300">
            <Truck className="w-3.5 h-3.5 text-indigo-700 animate-bounce" />
            {isMr ? 'चालक शेताकडे येत आहे' : 'Driver En-Route'}
          </span>
        );
      case 'ARRIVED_AT_PICKUP':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-900 border border-purple-300">
            <MapPin className="w-3.5 h-3.5 text-purple-700" />
            {isMr ? 'चालक शेतात पोहोचला (OTP द्या)' : 'Arrived at Pickup'}
          </span>
        );
      case 'PICKED_UP':
      case 'IN_TRANSIT':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-100 text-sky-900 border border-sky-300">
            <Navigation className="w-3.5 h-3.5 text-sky-700 animate-spin" />
            {isMr ? 'मार्गस्थ (वाहतूक सुरू)' : 'In-Transit on Highway'}
          </span>
        );
      case 'ARRIVED_AT_DESTINATION':
      case 'DELIVERED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
            {isMr ? 'बाजार समितीत पोहोचले' : 'Delivered to Mandi'}
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-900 text-white">
            <Check className="w-3.5 h-3.5 text-emerald-400" />
            {isMr ? 'वाहतूक पूर्ण व पावती तयार' : 'Transport Completed'}
          </span>
        );
      case 'CANCELLED':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-900 border border-rose-300">
            <X className="w-3.5 h-3.5 text-rose-700" />
            {isMr ? 'रद्द' : 'Cancelled'}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Agricultural Transport Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-lg border border-emerald-500/30 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[11px] font-bold tracking-wide uppercase flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-emerald-400" />
                KisanSetu Agri-Transport System
              </span>
              <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-200 border border-amber-400/30 text-[10px] font-semibold">
                Agricultural Produce Freight & Dispatch
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-white tracking-tight">
              {isMr ? 'किसानसेतू कृषी माल वाहतूक व चालक नियुक्ती कक्ष' : 'KisanSetu Transport: Farm Produce Dispatch'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Transparent, end-to-end booking of agricultural produce transit. Request transport from farmgate to APMC mandi or buyer processing unit, discover available verified drivers, verify pickup via OTP, and track highway delivery.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('ride-booking')}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              <Navigation className="w-4 h-4 text-emerald-100" />
              <span>{isMr ? 'चालक थेट कॉकपिट (Live Console)' : 'Interactive Driver Console'}</span>
            </button>
          </div>
        </div>

        {/* 3 Step Navigation Tabs */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex items-center gap-2 overflow-x-auto text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTabSub('NEW_REQUEST')}
            className={`px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
              activeTabSub === 'NEW_REQUEST'
                ? 'bg-emerald-500 text-slate-950 font-black shadow-sm'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>1. {isMr ? 'नवीन वाहतूक मागणी (Create Request)' : 'Create Transport Request'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTabSub('AVAILABLE_DRIVERS')}
            className={`px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
              activeTabSub === 'AVAILABLE_DRIVERS'
                ? 'bg-emerald-500 text-slate-950 font-black shadow-sm'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>2. {isMr ? 'उपलब्ध चालक यादी (Available Providers)' : 'Available Transport Providers'}</span>
            <span className="px-1.5 py-0.2 rounded-full bg-emerald-950/60 text-emerald-200 text-[10px]">
              {drivers.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTabSub('MY_BOOKINGS')}
            className={`px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
              activeTabSub === 'MY_BOOKINGS'
                ? 'bg-emerald-500 text-slate-950 font-black shadow-sm'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>3. {isMr ? 'वाहतूक ट्रॅकिंग व नोंदी (Track & History)' : 'Live Tracking & Receipts'}</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-700 text-white text-[10px]">
              {bookings.length}
            </span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{statusMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-emerald-800 hover:text-emerald-950 text-xs font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* ============================================================ */}
      {/* SUB-VIEW 1: CREATE TRANSPORT REQUEST (FARMER WORKFLOW)       */}
      {/* ============================================================ */}
      {activeTabSub === 'NEW_REQUEST' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-in fade-in">
          {/* Form Column */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold font-serif text-slate-900">
                  {isMr ? 'शेतमाल वाहतूक मागणी फॉर्म' : 'Create Farm Produce Transport Request'}
                </h2>
                <p className="text-xs text-slate-500">
                  {isMr
                    ? 'शेतातून माल उचलण्याचा पत्ता, गंतव्य बाजार समिती व वाहनाचा प्रकार भरा.'
                    : 'Specify pickup farmgate, destination mandi, crop weight and suitable agricultural vehicle class.'}
                </p>
              </div>
              <span className="px-2 py-1 rounded-md bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-200">
                Transparent Tariff
              </span>
            </div>

            <form onSubmit={handleCreateRequest} className="space-y-4 text-xs">
              {/* Pickup & Delivery Locations */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                    {isMr ? '१. शेतातून माल उचलण्याचा पत्ता (Pickup Location)' : '1. Produce Pickup Location (Farmgate)'}
                  </label>
                  <input
                    type="text"
                    required
                    value={pickupAddr}
                    onChange={(e) => setPickupAddr(e.target.value)}
                    placeholder="e.g. Farmgate Gat 142/A, Khedgaon, Dindori"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-800 focus:bg-white focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <Navigation className="w-3.5 h-3.5 text-blue-600" />
                    {isMr ? '२. पोहोचवण्याचे ठिकाण (Delivery Mandi / Hub)' : '2. Delivery Location (Mandi / Warehouse)'}
                  </label>
                  <input
                    type="text"
                    required
                    value={deliveryAddr}
                    onChange={(e) => setDeliveryAddr(e.target.value)}
                    placeholder="e.g. Lasalgaon APMC Onion Yard"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-800 focus:bg-white focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Commodity & Load */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isMr ? 'शेतमालाचे नाव (Produce Crop)' : 'Produce Commodity'}
                  </label>
                  <select
                    value={commodity}
                    onChange={(e) => setCommodity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-800 focus:bg-white focus:border-emerald-500"
                  >
                    <option value="Onion">Onion (कांदा)</option>
                    <option value="Tomato">Tomato (टोमॅटो)</option>
                    <option value="Soybean">Soybean (सोयाबीन)</option>
                    <option value="Cotton">Cotton (कापूस)</option>
                    <option value="Pomegranate">Pomegranate (डाळिंब)</option>
                    <option value="Wheat">Wheat (गहू)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isMr ? 'वजन क्विंटलमध्ये (Produce Quantity in Quintals)' : 'Produce Quantity (Quintals)'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="300"
                    required
                    value={quantityQuintals}
                    onChange={(e) => setQuantityQuintals(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-800 focus:bg-white focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Vehicle Selection Cards */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                  {isMr ? 'योग्य शेतमाल वाहन वर्ग निवडा (Select Vehicle Class)' : 'Select Agricultural Vehicle Class'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    {
                      type: 'MINI_PICKUP' as VehicleType,
                      name: 'Mini Pickup (Tata Ace Gold)',
                      mrName: 'छोटा हत्ती / टाटा एस',
                      cap: '15 Qtl (1.5 MT)',
                      rate: 15,
                    },
                    {
                      type: 'PICKUP' as VehicleType,
                      name: 'Pickup Truck (Bolero Maxi)',
                      mrName: 'महिंद्रा बोलेरो पिकअप',
                      cap: '25 Qtl (2.5 MT)',
                      rate: 20,
                    },
                    {
                      type: 'SMALL_TRUCK' as VehicleType,
                      name: 'Small Truck (Eicher 14ft)',
                      mrName: 'आयशर १४ फूट ट्रक',
                      cap: '70 Qtl (7.0 MT)',
                      rate: 25,
                    },
                    {
                      type: 'LARGE_TRUCK' as VehicleType,
                      name: 'Heavy Multi-Axle (10-Tyre)',
                      mrName: '१० चाकी अवजड ट्रक',
                      cap: '180 Qtl (18 MT)',
                      rate: 35,
                    },
                  ].map((v) => {
                    const isSelected = selectedVehicleType === v.type;
                    return (
                      <div
                        key={v.type}
                        onClick={() => setSelectedVehicleType(v.type)}
                        className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'bg-emerald-50/80 border-emerald-600 ring-2 ring-emerald-500/20'
                            : 'bg-white border-slate-200/90 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                              isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            <Truck className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-900">{isMr ? v.mrName : v.name}</div>
                            <div className="text-[11px] text-slate-500">Cap: {v.cap}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-bold text-emerald-800">₹{v.rate}/km</div>
                          <span className="text-[10px] text-slate-400">Standard</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Cost Summary Box */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600">Calculated Highway Distance:</span>
                  <span className="font-bold text-slate-900 font-mono">{estimatedDistanceKm} km (Google Routes)</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600">Applicable Freight Rate:</span>
                  <span className="font-bold text-slate-900 font-mono">₹{ratePerKm}/km</span>
                </div>
                <div className="flex items-center justify-between text-sm font-bold pt-2 border-t border-slate-200 text-slate-900">
                  <span>Estimated Total Freight (अंदाजे भाडे):</span>
                  <span className="text-base font-black text-emerald-700 font-mono">
                    ₹{estimatedFreightAmount.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Truck className="w-4 h-4 text-emerald-200" />
                <span>
                  {isSubmitting
                    ? 'Submitting Request...'
                    : isMr
                    ? 'वाहतूक मागणी नोंदवा व उपलब्ध चालक शोधा →'
                    : 'Post Transport Request & View Eligible Providers →'}
                </span>
              </button>
            </form>
          </div>

          {/* Right Information & Preview Column */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-900 font-serif">
                  {isMr ? 'गुगल नकाशे थेट मार्ग' : 'Google Routes Transit Corridor'}
                </h3>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                  ~{estimatedDistanceKm} km
                </span>
              </div>

              <GoogleMapView
                origin={{ name: pickupAddr, coordinates: originCoords }}
                destination={{ name: deliveryAddr, coordinates: destinationCoords }}
                distanceKm={estimatedDistanceKm}
                durationMinutes={Math.round((estimatedDistanceKm / 42) * 60)}
                vehicleType={selectedVehicleType}
                freightAmount={estimatedFreightAmount}
              />

              <div className="text-[11px] text-slate-500 space-y-1 pt-1 border-t border-slate-100">
                <div className="flex items-center gap-1.5 font-medium text-slate-700">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>KisanSetu Guaranteed Agricultural Transit Process</span>
                </div>
                <p>
                  Drivers cannot unilaterally alter agreed freight rates upon arrival. Complete pickup verification requires OTP confirmation.
                </p>
              </div>
            </div>

            {/* Quick Available Driver Card Preview */}
            {eligibleDrivers.length > 0 && (
              <div className="bg-emerald-950 text-white rounded-3xl p-5 shadow-md border border-emerald-800/60 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-emerald-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    Top Matching Driver
                  </span>
                  <span className="text-[10px] bg-emerald-800 px-2 py-0.5 rounded-full font-mono">
                    {eligibleDrivers[0].distanceToPickupKm} km away
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-sm text-white">{eligibleDrivers[0].driverName}</h4>
                  <p className="text-xs text-slate-300">
                    {eligibleDrivers[0].vehicleModel} • {eligibleDrivers[0].vehicleNumber}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-300 pt-1 border-t border-emerald-800">
                  <span>Rating: ★ {eligibleDrivers[0].rating} ({eligibleDrivers[0].completedTrips} trips)</span>
                  <span className="text-emerald-300 font-bold">Estimated ETA: {eligibleDrivers[0].etaMinutes}m</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* SUB-VIEW 2: AVAILABLE DRIVER LIST (WHO ACCEPTS / SELECTION)   */}
      {/* ============================================================ */}
      {activeTabSub === 'AVAILABLE_DRIVERS' && (
        <div className="space-y-4 animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-lg font-bold font-serif text-slate-900">
                  {isMr ? 'उपलब्ध शेतमाल वाहतूकदार व चालक' : 'Available Transport Providers & Drivers'}
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                  {drivers.length} Registered Providers
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {isMr
                  ? 'आपल्या शेताजवळ उपलब्ध असलेले अधिकृत कृषी वाहतूकदार. ज्या चालकाचे भाडे व क्षमता अनुकूल आहे, त्याला मागणी पाठवा.'
                  : 'Review verified agricultural transport providers in your vicinity. Compare vehicle capacity, distance from farmgate, rating, and transparent freight.'}
              </p>
            </div>

            <button
              type="button"
              onClick={loadData}
              className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Provider Registry</span>
            </button>
          </div>

          {/* Driver Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {drivers.map((driver) => {
              const isSelected = selectedDriver?.id === driver.id;
              return (
                <div
                  key={driver.id}
                  className={`bg-white rounded-3xl border-2 p-5 shadow-xs transition-all space-y-4 ${
                    isSelected ? 'border-emerald-600 ring-2 ring-emerald-500/20' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {/* Driver Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-lg">
                        🚛
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-900">{driver.driverName}</h3>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              driver.verifiedStatus === 'VERIFIED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {driver.verifiedStatus === 'VERIFIED' ? 'Verified Driver' : 'Demo / Verified'}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500">{driver.providerName}</div>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-amber-500 font-bold text-xs flex items-center justify-end gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        {driver.rating}
                      </span>
                      <span className="text-[10px] text-slate-400 block">{driver.completedTrips} trips completed</span>
                    </div>
                  </div>

                  {/* Vehicle Spec Grid */}
                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Vehicle</span>
                      <span className="font-semibold text-slate-900">{driver.vehicleModel}</span>
                      <span className="text-[10px] text-slate-500 font-mono block">{driver.vehicleNumber}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Payload Capacity</span>
                      <span className="font-semibold text-emerald-800">{driver.capacityText}</span>
                      <span className="text-[10px] text-slate-500 block">Rate: ₹{driver.ratePerKm}/km</span>
                    </div>
                  </div>

                  {/* Location & Service Area */}
                  <div className="text-xs space-y-1 text-slate-600">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Current Stand / Location:</span>
                      <span className="font-medium text-slate-800">{driver.currentLocationName}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Distance to Farmgate:</span>
                      <span className="font-bold text-emerald-700">~{driver.distanceToPickupKm} km (ETA: {driver.etaMinutes} mins)</span>
                    </div>
                    {driver.badgeNote && (
                      <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-100">
                        🛡️ {driver.badgeNote}
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[10px] uppercase text-slate-400 font-bold block">Estimated Freight</span>
                      <span className="text-base font-black text-slate-900">
                        ₹{(estimatedDistanceKm * driver.ratePerKm).toLocaleString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedDriver(driver)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                      >
                        {isSelected ? 'Selected' : 'Select Driver'}
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          setSelectedDriver(driver);
                          if (activeTrackingBooking) {
                            await handleTransitionStatus(
                              activeTrackingBooking.id,
                              'DRIVER_ACCEPTED',
                              `Driver ${driver.driverName} confirmed agricultural pickup. Scheduled farmgate loading.`,
                              driver.id
                            );
                            setActiveTabSub('MY_BOOKINGS');
                          } else {
                            setActiveTabSub('NEW_REQUEST');
                          }
                        }}
                        className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                      >
                        <span>{isMr ? 'चालक नियुक्त करा' : 'Assign to Booking'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* SUB-VIEW 3: LIVE TRACKING, WORKFLOW LIFECYCLE & RECEIPTS     */}
      {/* ============================================================ */}
      {activeTabSub === 'MY_BOOKINGS' && (
        <div className="space-y-6 animate-in fade-in">
          {bookings.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-3">
              <Truck className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-bold text-base text-slate-800">No Active Transport Bookings Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Create a new produce transport request to track the driver dispatch lifecycle.
              </p>
              <button
                type="button"
                onClick={() => setActiveTabSub('NEW_REQUEST')}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs"
              >
                + Create Transport Request
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Bookings List */}
              <div className="lg:col-span-5 space-y-3">
                <div className="flex items-center justify-between pb-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Transport Bookings ({bookings.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTabSub('NEW_REQUEST')}
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Booking</span>
                  </button>
                </div>

                {bookings.map((b) => {
                  const isCurrent = activeTrackingBooking?.id === b.id;
                  return (
                    <div
                      key={b.id}
                      onClick={() => setActiveTrackingBooking(b)}
                      className={`p-4 rounded-2xl border-2 transition-all cursor-pointer space-y-2.5 ${
                        isCurrent
                          ? 'bg-white border-emerald-600 ring-2 ring-emerald-500/20 shadow-xs'
                          : 'bg-white border-slate-200/90 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black font-mono text-slate-900">{b.id}</span>
                        {renderStatusBadge(b.status)}
                      </div>

                      <div className="text-xs text-slate-700 font-semibold truncate">
                        {b.pickupLocation.name.split(',')[0]} → {b.deliveryLocation.name.split(',')[0]}
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                        <span>{b.quantityQuintals} Qtl {b.commodity}</span>
                        <span className="font-bold text-slate-900">₹{b.estimatedFreight.toLocaleString()}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Column: Detailed Lifecycle Machine & Live Tracking */}
              {activeTrackingBooking && (
                <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs space-y-6">
                  {/* Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg font-bold font-serif text-slate-900">
                          Consignment #{activeTrackingBooking.id}
                        </h2>
                        {renderStatusBadge(activeTrackingBooking.status)}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Produce: <strong className="text-slate-800">{activeTrackingBooking.commodity}</strong> ({activeTrackingBooking.quantityQuintals} Qtl)
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="text-xs text-slate-400">Total Freight</div>
                      <div className="text-lg font-black text-emerald-800 font-mono">
                        ₹{activeTrackingBooking.estimatedFreight.toLocaleString()}
                      </div>
                    </div>
                  </div>

                  {/* Complete 13-Step Lifecycle Visual Indicator */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Transport Lifecycle Progression
                    </label>
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-3 text-xs">
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-slate-800">Current Phase:</span>
                        <span className="text-emerald-700">{activeTrackingBooking.status.replace(/_/g, ' ')}</span>
                      </div>
                      {activeTrackingBooking.statusNotes && (
                        <p className="text-xs text-slate-600 bg-white p-2.5 rounded-xl border border-slate-200">
                          📌 {activeTrackingBooking.statusNotes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Assigned Driver Dossier */}
                  {activeTrackingBooking.assignedDriver ? (
                    <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                          <Truck className="w-4 h-4 text-emerald-700" />
                          Assigned Driver & Vehicle
                        </span>
                        <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                          ★ {activeTrackingBooking.assignedDriver.rating} Rating
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <span className="text-[10px] text-emerald-700 uppercase font-bold block">Driver</span>
                          <span className="font-bold text-slate-900 text-sm">
                            {activeTrackingBooking.assignedDriver.driverName}
                          </span>
                          <span className="text-xs text-slate-600 block">{activeTrackingBooking.assignedDriver.driverPhone}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-emerald-700 uppercase font-bold block">Vehicle Details</span>
                          <span className="font-bold text-slate-900 text-sm">
                            {activeTrackingBooking.assignedDriver.vehicleNumber}
                          </span>
                          <span className="text-xs text-slate-600 block">{activeTrackingBooking.assignedDriver.vehicleModel}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>No driver assigned yet. Select a provider from the Available Drivers list.</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTabSub('AVAILABLE_DRIVERS')}
                        className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs"
                      >
                        Choose Driver
                      </button>
                    </div>
                  )}

                  {/* Security OTP Start Box (When Arrived at Pickup) */}
                  <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        Pickup Verification OTP
                      </span>
                      <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-400">
                        Security Handover
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="text-2xl font-black font-mono tracking-widest text-emerald-300">
                          {activeTrackingBooking.otpStart}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Share this 4-digit code with the driver ONLY after produce is loaded and weighed.
                        </p>
                      </div>

                      {/* Driver Sim Input for demo */}
                      <div className="flex items-center gap-2 shrink-0">
                        <input
                          type="text"
                          maxLength={4}
                          placeholder="Enter OTP"
                          value={otpVerifyInput}
                          onChange={(e) => setOtpVerifyInput(e.target.value)}
                          className="w-24 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-mono font-bold text-center text-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            handleTransitionStatus(
                              activeTrackingBooking.id,
                              'IN_TRANSIT',
                              'Consignment successfully loaded at farmgate. Produce weighed and in transit.',
                              undefined,
                              otpVerifyInput
                            );
                          }}
                          className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs cursor-pointer"
                        >
                          Verify & Dispatch
                        </button>
                      </div>
                    </div>

                    {otpError && (
                      <span className="text-xs text-rose-400 font-bold block">
                        ❌ Invalid OTP. Enter {activeTrackingBooking.otpStart} to simulate dispatch.
                      </span>
                    )}
                  </div>

                  {/* Quick Workflow Action Triggers (Simulate Complete Lifecycle) */}
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                      Advance Transport Lifecycle State (Operational Simulation)
                    </span>
                    <div className="flex flex-wrap gap-2 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() =>
                          handleTransitionStatus(
                            activeTrackingBooking.id,
                            'DRIVER_EN_ROUTE',
                            'Driver is en-route to farmgate pickup location.'
                          )
                        }
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
                      >
                        1. Driver En-Route
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleTransitionStatus(
                            activeTrackingBooking.id,
                            'ARRIVED_AT_PICKUP',
                            'Vehicle arrived at farmgate. Loading and weighing in progress.'
                          )
                        }
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
                      >
                        2. Arrived at Farm
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleTransitionStatus(
                            activeTrackingBooking.id,
                            'IN_TRANSIT',
                            'Produce loaded and transit started under Google Turn-by-Turn GPS.'
                          )
                        }
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
                      >
                        3. In-Transit
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleTransitionStatus(
                            activeTrackingBooking.id,
                            'DELIVERED',
                            'Truck arrived at destination weighbridge. Produce unloaded.'
                          )
                        }
                        className="px-3 py-1.5 rounded-xl bg-blue-100 hover:bg-blue-200 text-blue-900 cursor-pointer"
                      >
                        4. Mark Delivered
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleTransitionStatus(
                            activeTrackingBooking.id,
                            'COMPLETED',
                            'Consignment receipt signed and freight payment cleared.'
                          )
                        }
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                      >
                        5. Complete Transport
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
