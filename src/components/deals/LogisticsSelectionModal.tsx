import React, { useState } from 'react';
import {
  Truck,
  MapPin,
  Clock,
  ShieldCheck,
  Star,
  CheckCircle2,
  ArrowRight,
  X,
  Gauge,
  Info
} from 'lucide-react';
import { TransactionDeal } from '../../types.js';

export interface LogisticsOption {
  id: string;
  name: string;
  vehicleType: 'PICKUP' | 'SMALL_TRUCK' | 'LARGE_TRUCK' | 'TRACTOR_TROLLEY';
  vehicleModel: string;
  capacityQuintals: number;
  ratePerKm: number;
  totalFreight: number;
  rating: number;
  completedTrips: number;
  pickupWindow: string;
  isSelfHaul: boolean;
  features: string[];
}

interface LogisticsSelectionModalProps {
  deal: TransactionDeal;
  onClose: () => void;
  onSelectOption: (option: LogisticsOption) => Promise<void>;
  language?: string;
}

export const LogisticsSelectionModal: React.FC<LogisticsSelectionModalProps> = ({
  deal,
  onClose,
  onSelectOption,
  language = 'en',
}) => {
  const distanceKm = 184; // Typical Dindori-Vashi or calculated route
  const [selectedOptionId, setSelectedOptionId] = useState<string>('opt-kisan-express');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const options: LogisticsOption[] = [
    {
      id: 'opt-kisan-express',
      name: 'Kisan Express Agri Fleet (किरण ट्रान्सपोर्ट)',
      vehicleType: 'PICKUP',
      vehicleModel: 'Tata 407 (2.5T Payload)',
      capacityQuintals: 55,
      ratePerKm: 20,
      totalFreight: Math.round(distanceKm * 20),
      rating: 4.9,
      completedTrips: 342,
      pickupWindow: 'Today within 2-3 hours (आज दुपारी २:००)',
      isSelfHaul: false,
      features: ['Live GPS Tracking', 'Heavy Tarpaulin Covered', 'Digital POD Verified', 'APMC Entry Permit'],
    },
    {
      id: 'opt-sahyadri-coop',
      name: 'Sahyadri Rural Transporters Co-op (सह्याद्री शेतकरी वाहतूक)',
      vehicleType: 'SMALL_TRUCK',
      vehicleModel: 'Mahindra Bolero Maxi Truck HD',
      capacityQuintals: 50,
      ratePerKm: 18,
      totalFreight: Math.round(distanceKm * 18),
      rating: 4.8,
      completedTrips: 185,
      pickupWindow: 'Tomorrow early morning (उद्या सकाळी ७:००)',
      isSelfHaul: false,
      features: ['FPC Verified Local Drivers', 'Farmgate mud-road specialist', 'Direct loading assistance'],
    },
    {
      id: 'opt-mahakrishi-express',
      name: 'MahaKrishi Speed Freightlines (महाकृषी एक्सप्रेस)',
      vehicleType: 'LARGE_TRUCK',
      vehicleModel: 'Eicher Pro 14-ft Closed Container',
      capacityQuintals: 80,
      ratePerKm: 23,
      totalFreight: Math.round(distanceKm * 23),
      rating: 4.9,
      completedTrips: 520,
      pickupWindow: 'Today within 4 hours (आज दुपारी ४:००)',
      isSelfHaul: false,
      features: ['Weatherproof Closed Body', 'Zero Transit Shrinkage', 'Express Corridor Pass'],
    },
    {
      id: 'opt-farmer-self',
      name: 'Farmer Self-Haul (स्वतःची वाहतूक - Own Tractor Trolley)',
      vehicleType: 'TRACTOR_TROLLEY',
      vehicleModel: 'Mahindra 575 DI + Hydraulic Trolley (MH-24-TK-7712)',
      capacityQuintals: 60,
      ratePerKm: 0,
      totalFreight: 0,
      rating: 5.0,
      completedTrips: 14,
      pickupWindow: 'Immediate / At Farmer Convenience (शेतकऱ्याच्या सोयीनुसार)',
      isSelfHaul: true,
      features: ['₹0 Platform Freight Deducted', 'Farmer Direct Custody', 'No external driver dependency'],
    },
  ];

  const selected = options.find((o) => o.id === selectedOptionId) || options[0];

  const handleConfirm = async () => {
    setIsSubmitting(true);
    try {
      await onSelectOption(selected);
      onClose();
    } catch (err) {
      console.error('Failed to select logistics:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-3xl w-full overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-amber-950 via-slate-900 to-emerald-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-600/80 text-white flex items-center justify-center font-bold shadow-inner">
              <Truck className="w-6 h-6 text-amber-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-amber-500/30 text-amber-200 text-[10px] font-bold uppercase tracking-wider border border-amber-400/30">
                  Step 4: Logistics Selection
                </span>
                <span className="text-slate-300 text-xs">• Deal #{deal.dealNumber}</span>
              </div>
              <h3 className="text-lg font-bold font-serif text-white mt-0.5">
                {language === 'mr'
                  ? 'शेतमाल वाहतूक पर्याय निवडा व मागणी पाठवा'
                  : 'Select Best Logistics Provider for Farmgate Pickup'}
              </h3>
              <p className="text-xs text-amber-200/90">
                Compare verified transporters or choose self-haul. The request will be dispatched to the selected provider.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-5 text-xs text-slate-600">
          {/* Route Corridor Banner */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Pickup Farmgate</span>
                <span className="font-bold text-slate-800 text-xs">Khedgaon, Dindori (Nashik)</span>
              </div>
            </div>

            <div className="flex flex-col items-center">
              <span className="text-[10px] font-bold text-amber-700 font-mono">
                NH-60 Corridor • {distanceKm} km
              </span>
              <div className="w-24 h-0.5 bg-gradient-to-r from-emerald-500 to-blue-500 my-0.5" />
              <span className="text-[9px] text-slate-400">Est. 4h 30m Transit</span>
            </div>

            <div className="flex items-center gap-2 text-right">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Destination Hub</span>
                <span className="font-bold text-slate-800 text-xs">{deal.buyerOrg} (Vashi)</span>
              </div>
              <div className="w-2 h-2 rounded-full bg-blue-500" />
            </div>
          </div>

          {/* Available Logistics Options Grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Available Verified Fleets ({options.length} Providers Found)
              </span>
              <span className="text-[11px] text-emerald-700 font-medium">
                Load: {deal.agreedQuantityQuintals} Qtl (~5,000 kg / 100 bags)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {options.map((opt) => {
                const isSelected = opt.id === selectedOptionId;
                return (
                  <div
                    key={opt.id}
                    onClick={() => setSelectedOptionId(opt.id)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer relative flex flex-col justify-between ${
                      isSelected
                        ? 'bg-emerald-50/70 border-emerald-500 shadow-md ring-2 ring-emerald-500/20'
                        : 'bg-white hover:bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div>
                      {/* Top Row: Provider Name and Price */}
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <div>
                          <span className="text-xs font-bold text-slate-900 block leading-tight">
                            {opt.name}
                          </span>
                          <span className="text-[11px] text-slate-500 font-medium">
                            {opt.vehicleModel}
                          </span>
                        </div>

                        <div className="text-right shrink-0">
                          {opt.isSelfHaul ? (
                            <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                              ₹0 (Self)
                            </span>
                          ) : (
                            <div>
                              <span className="text-xs font-bold text-slate-900">
                                ₹{opt.totalFreight.toLocaleString()}
                              </span>
                              <span className="text-[9px] text-slate-400 block">₹{opt.ratePerKm}/km</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Rating & ETA */}
                      <div className="flex items-center gap-3 text-[10px] text-slate-500 my-2">
                        <span className="flex items-center gap-1 font-bold text-amber-600">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                          {opt.rating} ({opt.completedTrips} trips)
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-slate-600 font-medium">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {opt.pickupWindow}
                        </span>
                      </div>

                      {/* Feature Tags */}
                      <div className="flex flex-wrap gap-1 mt-2">
                        {opt.features.map((feat, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[9px] font-medium"
                          >
                            {feat}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Radio Selector Footer */}
                    <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 font-medium">
                        Capacity: {opt.capacityQuintals} Quintals
                      </span>
                      <div className="flex items-center gap-1.5">
                        <div
                          className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            isSelected
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </div>
                        <span className={`text-[11px] font-bold ${isSelected ? 'text-emerald-700' : 'text-slate-500'}`}>
                          {isSelected ? 'Selected' : 'Select'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Notice */}
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-[11px] text-blue-900 flex items-start gap-2">
            <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div>
              {selected.isSelfHaul ? (
                <span>
                  <strong>Farmer Self-Haul:</strong> You will transport the lot using your own tractor-trolley directly to the buyer's destination hub. No commercial transporter will be booked.
                </span>
              ) : (
                <span>
                  <strong>Workflow Guarantee:</strong> Selecting <strong>{selected.name}</strong> will send the trip booking request to the transporter. The transporter will review pickup coordinates, farmer contact details, and cargo volume, and assign a vehicle & driver.
                </span>
              )}
            </div>
          </div>

          {/* Action Footer */}
          <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-[11px] text-slate-500">
              Selected: <strong className="text-slate-900">{selected.name}</strong> ({selected.isSelfHaul ? 'Free' : `₹${selected.totalFreight.toLocaleString()}`})
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs cursor-pointer transition-colors"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirm}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Truck className="w-4 h-4 text-emerald-200" />
                <span>
                  {isSubmitting
                    ? 'Dispatching Booking...'
                    : selected.isSelfHaul
                    ? 'Confirm Self-Haul Transport (स्वतःची वाहतूक निश्चित करा)'
                    : `Book & Dispatch Job to Transporter (मागणी पाठवा) →`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
