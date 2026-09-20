import React, { useState } from 'react';
import {
  Truck,
  MapPin,
  Phone,
  User,
  Building2,
  Calendar,
  CheckCircle2,
  AlertCircle,
  X,
  ShieldCheck,
  DollarSign,
  Package,
  Navigation
} from 'lucide-react';
import { TransactionDeal } from '../../types.js';

interface TransporterJobAcceptanceModalProps {
  deal: TransactionDeal;
  onClose: () => void;
  onAcceptJob: (logisticsData: any) => Promise<void>;
  language?: string;
}

export const TransporterJobAcceptanceModal: React.FC<TransporterJobAcceptanceModalProps> = ({
  deal,
  onClose,
  onAcceptJob,
  language = 'en',
}) => {
  const providerName = deal.logisticsBooking?.providerName || 'Kisan Express Agri Fleet';
  const freightAmount = deal.logisticsBooking?.estimatedFreight || 3680;
  const distanceKm = 184;

  const [vehicleNumber, setVehicleNumber] = useState<string>('MH-15-EG-4421');
  const [vehicleType, setVehicleType] = useState<'PICKUP' | 'SMALL_TRUCK' | 'LARGE_TRUCK'>('PICKUP');
  const [driverName, setDriverName] = useState<string>('Santosh Gaikwad');
  const [driverPhone, setDriverPhone] = useState<string>('+91 94222 10982');
  const [pickupTime, setPickupTime] = useState<string>('2026-09-20 14:00 IST');
  const [deliveryEta, setDeliveryEta] = useState<string>('2026-09-20 18:30 IST');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const logisticsData = {
        jobId: `JOB-TR-${Math.floor(1000 + Math.random() * 9000)}`,
        transporterName: providerName,
        vehicleType,
        vehicleNumber,
        driverPhone: `${driverName} (${driverPhone})`,
        pickupTime,
        deliveryEta,
        distanceKm,
        freightAmount,
        pickupLocation: {
          lat: 20.2012,
          lng: 73.8322,
          name: 'Gat 142/A, Khedgaon Farmgate, Dindori, Nashik',
        },
        deliveryLocation: {
          lat: 19.076,
          lng: 72.9982,
          name: `${deal.buyerOrg}, Vashi Terminal, Navi Mumbai`,
        },
        currentStatus: 'DISPATCH_PENDING',
      };

      await onAcceptJob(logisticsData);
      onClose();
    } catch (err) {
      console.error('Failed to accept transport job:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-200">
        {/* Header - Transporter Persona */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-amber-900 via-slate-900 to-blue-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/80 text-white flex items-center justify-center font-bold shadow-inner">
              <Truck className="w-6 h-6 text-amber-100" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-amber-400/30 text-amber-200 text-[10px] font-bold uppercase tracking-wider border border-amber-300/30">
                  Transporter Acceptance Portal
                </span>
                <span className="text-slate-300 text-xs">• Trip Booking Request</span>
              </div>
              <h3 className="text-lg font-bold font-serif text-white mt-0.5">
                {language === 'mr'
                  ? 'शेतमाल वाहतूक मागणी स्वीकारा व वाहन नियुक्त करा'
                  : 'Review & Accept Farmgate Transport Trip'}
              </h3>
              <p className="text-xs text-amber-200/90">
                Assigned to: <span className="font-bold text-white">{providerName}</span>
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 text-xs text-slate-600">
          {/* Section 1: Detailed Origin & Destination User Intelligence */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-blue-600" />
                Transit Locations & Contact Dossier
              </span>
              <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                {distanceKm} km Direct Transit
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {/* Pickup / Farmer */}
              <div className="p-3 rounded-xl bg-white border border-slate-200">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-emerald-700 font-bold uppercase block">
                    1. Pickup (शेतकऱ्याचे शेत / Farmgate)
                  </span>
                  <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-1.5 py-0.5 rounded">
                    Origin
                  </span>
                </div>
                <span className="text-sm font-bold text-slate-900 block">{deal.farmerName}</span>
                <span className="text-[11px] text-slate-600 block mt-0.5 flex items-start gap-1">
                  <MapPin className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
                  Gat 142/A, Khedgaon, Dindori, Nashik (20.201° N, 73.832° E)
                </span>
                <div className="mt-2 pt-2 border-t border-slate-100 flex items-center gap-1 text-[11px] font-semibold text-blue-700">
                  <Phone className="w-3 h-3 text-blue-600" />
                  +91 98224 51890 (Ramesh Patil)
                </div>
              </div>

              {/* Delivery / Buyer */}
              <div className="p-3 rounded-xl bg-white border border-slate-200">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-blue-700 font-bold uppercase block">
                    2. Destination (खरेदीदार टर्मिनल / Hub)
                  </span>
                  <span className="text-[10px] bg-blue-50 text-blue-800 font-bold px-1.5 py-0.5 rounded">
                    Drop-off
                  </span>
                </div>
                <span className="text-sm font-bold text-slate-900 block">{deal.buyerOrg}</span>
                <span className="text-[11px] text-slate-600 block mt-0.5 flex items-start gap-1">
                  <Building2 className="w-3 h-3 text-blue-600 shrink-0 mt-0.5" />
                  Vashi Agri Processing Complex, Turbhe, Navi Mumbai
                </span>
                <div className="mt-2 pt-2 border-t border-slate-100 flex items-center gap-1 text-[11px] font-semibold text-blue-700">
                  <Phone className="w-3 h-3 text-blue-600" />
                  +91 94220 89112 (Vikram Singhania / Receiving)
                </div>
              </div>
            </div>

            {/* Cargo & Commercial Payout */}
            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/60 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-amber-700" />
                <div>
                  <span className="text-[10px] text-amber-800 font-bold uppercase block">Cargo Specifications</span>
                  <span className="text-xs font-bold text-amber-950">
                    {deal.agreedQuantityQuintals} Qtl {deal.crop} (100 Gunny Bags • Net 5,000 kg)
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-amber-800 uppercase font-bold block">Guaranteed Freight Payout</span>
                <span className="text-sm font-bold text-emerald-800">₹{freightAmount.toLocaleString()}</span>
                <span className="text-[9px] text-slate-500 block">100% Escrow Backed</span>
              </div>
            </div>
          </div>

          {/* Section 2: Transporter Input: Vehicle & Driver Details */}
          <div>
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block mb-2">
              Assign Vehicle & Driver Details (वाहन व चालक माहिती)
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Vehicle Reg Number
                </label>
                <input
                  type="text"
                  required
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value)}
                  placeholder="e.g. MH-15-EG-4421"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 uppercase"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Driver Full Name
                </label>
                <input
                  type="text"
                  required
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  placeholder="e.g. Santosh Gaikwad"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Driver Mobile Number
                </label>
                <input
                  type="text"
                  required
                  value={driverPhone}
                  onChange={(e) => setDriverPhone(e.target.value)}
                  placeholder="e.g. +91 94222 10982"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Scheduled Pickup Time at Farmgate
                </label>
                <input
                  type="text"
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Estimated Delivery Time (ETA) at Terminal
                </label>
                <input
                  type="text"
                  value={deliveryEta}
                  onChange={(e) => setDeliveryEta(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-[11px] text-slate-500">
              Trip Route: <span className="font-semibold text-slate-800">Dindori → Vashi ({distanceKm} km)</span>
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
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4 text-amber-200" />
                <span>
                  {isSubmitting
                    ? 'Assigning Vehicle...'
                    : 'Accept Trip & Assign Vehicle (वाहतूक स्वीकारा) →'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
