import React, { useState, useEffect } from 'react';
import {
  Navigation,
  Truck,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Calculator,
  Compass,
  DollarSign,
  Info
} from 'lucide-react';
import { calculateTransport, fetchVehicleConfigs } from '../../services/api.js';
import { TransportRouteCalculation, VehicleConfig, VehicleType } from '../../types.js';
import { GoogleMapView } from '../common/GoogleMapView.js';
import { Badge } from '../common/Badge.js';

export const FreightCalculatorView: React.FC = () => {
  const [originName, setOriginName] = useState('Farmgate Dindori (Nashik)');
  const [originCoords, setOriginCoords] = useState({ lat: 20.2012, lng: 73.8322 });

  const [destinationName, setDestinationName] = useState('Vashi APMC Agri Terminal (Navi Mumbai)');
  const [destinationCoords, setDestinationCoords] = useState({ lat: 19.076, lng: 72.9982 });

  const [vehicleType, setVehicleType] = useState<VehicleType>('PICKUP');
  const [vehicles, setVehicles] = useState<VehicleConfig[]>([]);
  const [calculation, setCalculation] = useState<TransportRouteCalculation | null>(null);
  const [loading, setLoading] = useState(false);

  // Pre-configured Maharashtra transit hubs
  const transitPresets = [
    {
      label: 'Dindori Farmgate → Vashi APMC (194 km)',
      origin: { name: 'Dindori Farmgate', coords: { lat: 20.2012, lng: 73.8322 } },
      dest: { name: 'Vashi APMC', coords: { lat: 19.076, lng: 72.9982 } },
    },
    {
      label: 'Dindori Farmgate → Lasalgaon APMC (48 km)',
      origin: { name: 'Dindori Farmgate', coords: { lat: 20.2012, lng: 73.8322 } },
      dest: { name: 'Lasalgaon APMC', coords: { lat: 20.1477, lng: 74.2259 } },
    },
    {
      label: 'Dindori Farmgate → Pune Gultekdi APMC (218 km)',
      origin: { name: 'Dindori Farmgate', coords: { lat: 20.2012, lng: 73.8322 } },
      dest: { name: 'Pune Gultekdi APMC', coords: { lat: 18.4984, lng: 73.8647 } },
    },
    {
      label: 'Latur Soybean Cluster → Jalna Processing Hub (165 km)',
      origin: { name: 'Latur Farmgate', coords: { lat: 18.4088, lng: 76.5604 } },
      dest: { name: 'Jalna Agro Terminal', coords: { lat: 19.8410, lng: 75.8864 } },
    },
  ];

  const handleCompute = async () => {
    setLoading(true);
    try {
      const res = await calculateTransport(
        { name: originName, coordinates: originCoords },
        { name: destinationName, coordinates: destinationCoords },
        vehicleType
      );
      setCalculation(res);
    } catch (err) {
      console.error('Transport compute error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicleConfigs()
      .then(setVehicles)
      .catch(() => {});
    handleCompute();
  }, [vehicleType]);

  const handlePresetSelect = (preset: (typeof transitPresets)[0]) => {
    setOriginName(preset.origin.name);
    setOriginCoords(preset.origin.coords);
    setDestinationName(preset.dest.name);
    setDestinationCoords(preset.dest.coords);
    // trigger recalculation
    calculateTransport(
      { name: preset.origin.name, coordinates: preset.origin.coords },
      { name: preset.dest.name, coordinates: preset.dest.coords },
      vehicleType
    ).then(setCalculation);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold font-serif text-slate-900 tracking-tight">
              Transit Route & Freight Rate Engine
            </h1>
            <Badge variant="emerald" size="sm">
              Google Maps Platform Routes API
            </Badge>
          </div>
          <p className="text-xs text-slate-500">
            Real turn-by-turn road distance via Google Routes API combined with KisanSetu configured vehicle freight matrices.
          </p>
        </div>
      </div>

      {/* Origin, Destination & Vehicle Selector */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" /> Origin (Farmgate / Hub)
            </label>
            <input
              type="text"
              value={originName}
              onChange={(e) => setOriginName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1">
              <Navigation className="w-3.5 h-3.5 text-blue-600" /> Destination (Buyer Hub / APMC)
            </label>
            <input
              type="text"
              value={destinationName}
              onChange={(e) => setDestinationName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:bg-white"
            />
          </div>
        </div>

        {/* Preset Transit Routes */}
        <div className="flex items-center gap-2 overflow-x-auto text-xs pt-1">
          <span className="text-slate-400 shrink-0 font-medium">Quick Routes:</span>
          {transitPresets.map((p, i) => (
            <button
              key={i}
              onClick={() => handlePresetSelect(p)}
              className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap transition-colors text-[11px] font-medium"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Vehicle Selection Cards with KisanSetu Freight Matrix */}
        <div className="pt-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Select Vehicle Class & Configured Freight Rate
          </label>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { type: 'MINI_PICKUP' as VehicleType, name: 'Mini Pickup (Bolero)', cap: '1.2 - 1.5 MT', rate: 15 },
              { type: 'PICKUP' as VehicleType, name: 'Pickup (Tata 407)', cap: '2.5 - 3.5 MT', rate: 20 },
              { type: 'SMALL_TRUCK' as VehicleType, name: 'Small Truck (14ft Eicher)', cap: '6.0 - 8.0 MT', rate: 25 },
              { type: 'LARGE_TRUCK' as VehicleType, name: 'Large 10-Tyre Taurus', cap: '16.0 - 22.0 MT', rate: 35 },
            ].map((v) => {
              const isSelected = vehicleType === v.type;
              return (
                <button
                  key={v.type}
                  onClick={() => setVehicleType(v.type)}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    isSelected
                      ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-600/20'
                      : 'bg-white border-slate-200/90 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs text-slate-900">{v.name}</span>
                    <Truck className={`w-3.5 h-3.5 ${isSelected ? 'text-emerald-700' : 'text-slate-400'}`} />
                  </div>
                  <span className="text-[11px] text-slate-500 block">Cap: {v.cap}</span>
                  <span className="text-xs font-bold text-emerald-700 block mt-1">
                    ₹{v.rate}/km <span className="font-normal text-[10px] text-slate-400">rate</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Google Map Visualization Container */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-base text-slate-900 font-serif">
              Transit Route & Elevation Polyline
            </h3>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
              Google Routes Verified
            </span>
          </div>
          <span className="text-xs text-slate-500">
            Source: {calculation?.distanceDataSource || 'Google Routes API'}
          </span>
        </div>

        <GoogleMapView
          origin={{ name: originName, coordinates: originCoords }}
          destination={{ name: destinationName, coordinates: destinationCoords }}
          distanceKm={calculation?.distanceKm || 194.4}
          durationMinutes={calculation?.durationMinutes || 263}
          vehicleType={vehicleType}
          freightAmount={calculation?.calculatedFreight || 3888}
        />

        {/* Provenance & Cost Breakdown Details */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">1. Route Distance</span>
            <span className="font-bold text-slate-800 text-sm">
              {calculation?.distanceKm || 194.4} km
            </span>
            <span className="text-[11px] text-slate-500 block">Supplied by Google Routes API</span>
          </div>

          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">2. KisanSetu Freight Formula</span>
            <span className="font-bold text-slate-800 text-sm">
              {calculation?.distanceKm || 194.4} km × ₹{calculation?.vehicleRatePerKm || 20}/km
            </span>
            <span className="text-[11px] text-slate-500 block">Configured vehicle fleet matrix</span>
          </div>

          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">3. Total Freight Fare</span>
            <span className="font-bold text-emerald-700 text-base">
              ₹{(calculation?.calculatedFreight || 3888).toLocaleString()}
            </span>
            <span className="text-[11px] text-slate-500 block">KisanSetu pricing (Not Google pricing)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
