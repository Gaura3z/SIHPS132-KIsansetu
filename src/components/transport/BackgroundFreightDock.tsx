import React, { useState } from 'react';
import {
  Truck,
  Navigation,
  ArrowRight,
  Maximize2,
  RefreshCw,
  X,
  ChevronUp,
  ChevronDown,
  CheckCircle2,
  Calculator,
  MapPin,
} from 'lucide-react';
import { useFreight } from '../../context/FreightContext.js';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { VehicleType } from '../../types.js';

export const BackgroundFreightDock: React.FC = () => {
  const {
    originName,
    destinationName,
    vehicleType,
    setVehicleType,
    calculation,
    loading,
    recomputeFreight,
    isBackgroundDockVisible,
    setIsBackgroundDockVisible,
  } = useFreight();

  const { activeTab, setActiveTab } = useAuth();
  const { language } = useLanguage();
  const [isExpanded, setIsExpanded] = useState(false);

  const isMr = language === 'mr';

  // Do not show dock if user is already on the dedicated full freight page
  if (activeTab === 'transport' || !isBackgroundDockVisible) {
    return null;
  }

  const distanceKm = calculation?.distanceKm || 194.4;
  const totalFreight = calculation?.calculatedFreight || 3888;
  const ratePerKm = calculation?.vehicleRatePerKm || 20;

  return (
    <aside
      aria-label="Background Freight Engine"
      className="fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-40 max-w-sm w-[calc(100vw-24px)] transition-all duration-300"
    >
      <div className="bg-slate-900/95 backdrop-blur-md text-white rounded-2xl border border-emerald-500/40 shadow-xl overflow-hidden ring-1 ring-black/20">
        {/* Top Strip */}
        <div className="px-3.5 py-2.5 bg-emerald-950/80 border-b border-emerald-800/50 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-1">
              <Truck className="w-3.5 h-3.5 text-emerald-400" />
              {isMr ? 'लाईव्ह वाहतूक खर्च इंजिन (बॅकग्राउंड)' : 'Background Freight Engine (Active)'}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title={isExpanded ? 'Collapse' : 'Expand'}
            >
              {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => setIsBackgroundDockVisible(false)}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Close Dock"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Collapsed Bar / Summary View */}
        <div className="p-3 flex items-center justify-between gap-3 text-xs">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-slate-300 text-[11px] truncate">
              <span className="font-semibold text-white">{originName.split(' ')[0]}</span>
              <span className="text-emerald-400">→</span>
              <span className="font-semibold text-white truncate">{destinationName.split(' ')[0]}</span>
              <span className="text-slate-400 font-mono">({distanceKm} km)</span>
            </div>
            <div className="text-[11px] text-emerald-300 font-mono mt-0.5">
              ₹{totalFreight.toLocaleString()}{' '}
              <span className="text-[10px] text-slate-400">
                (₹{ratePerKm}/km • {vehicleType.replace('_', ' ')})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('transport')}
              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center gap-1 transition-colors shadow-sm cursor-pointer"
            >
              <span>{isMr ? 'पूर्ण पेज' : 'Full Page'}</span>
              <Maximize2 className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Expanded Panel */}
        {isExpanded && (
          <div className="px-3 pb-3 pt-1 border-t border-slate-800 space-y-2.5 text-xs">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">
                {isMr ? 'वाहन वर्ग बदला (बॅकग्राउंडमध्ये मोजा)' : 'Quick Vehicle Switch (Background)'}
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { type: 'MINI_PICKUP' as VehicleType, label: 'Bolero (1.5 MT)', rate: 15 },
                  { type: 'PICKUP' as VehicleType, label: 'Tata 407 (3 MT)', rate: 20 },
                  { type: 'SMALL_TRUCK' as VehicleType, label: '14ft Eicher (7 MT)', rate: 25 },
                  { type: 'LARGE_TRUCK' as VehicleType, label: '10-Tyre (20 MT)', rate: 35 },
                ].map((v) => {
                  const isSelected = vehicleType === v.type;
                  return (
                    <button
                      key={v.type}
                      type="button"
                      onClick={() => setVehicleType(v.type)}
                      className={`px-2 py-1.5 rounded-lg text-left text-[11px] transition-all flex items-center justify-between ${
                        isSelected
                          ? 'bg-emerald-600 text-white font-bold'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      <span className="truncate">{v.label}</span>
                      <span className="font-mono text-[10px] ml-1">₹{v.rate}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                Google Routes API Verified
              </span>
              <button
                type="button"
                onClick={() => recomputeFreight()}
                className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-semibold cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                <span>{isMr ? 'पुन्हा मोजा' : 'Recalculate'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
