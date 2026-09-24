import React, { useState } from 'react';
import {
  CloudSun,
  Sun,
  CloudRain,
  CloudLightning,
  CloudDrizzle,
  CloudFog,
  Wind,
  Droplets,
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  Truck,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  ChevronRight,
  Calendar,
  Thermometer,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { DailyAgrometForecast } from '../../types.js';

const MAHARASHTRA_DISTRICTS = [
  { id: 'Nashik', label: 'Nashik (Dindori / Lasalgaon Onion Zone)' },
  { id: 'Pune', label: 'Pune (Shivajinagar / Haveli APMC)' },
  { id: 'Ahilyanagar', label: 'Ahilyanagar / Ahmednagar (Rahuri APMC)' },
  { id: 'Solapur', label: 'Solapur (Pomegranate & Onion Belt)' },
  { id: 'Jalgaon', label: 'Jalgaon (Banana & Cotton Hub)' },
  { id: 'Latur', label: 'Latur (Marathwada Pulses & Soybean)' },
  { id: 'Kolhapur', label: 'Kolhapur (Sugarcane & Jaggery)' },
  { id: 'Chattrapati Sambhajinagar', label: 'Chhatrapati Sambhajinagar (Maize / Bajra)' },
  { id: 'Amravati', label: 'Amravati (Vidarbha Soybean Hub)' },
  { id: 'Nagpur', label: 'Nagpur (Central Mandarin & Orange Zone)' },
  { id: 'Satara', label: 'Satara (Strawberry & Vegetable)' },
  { id: 'Sangli', label: 'Sangli (Turmeric & Raisin Belt)' },
];

export const LocalizedWeatherForecast: React.FC = () => {
  const { weather, currentDistrict, changeDistrict, setActiveTab } = useAuth();
  const { language } = useLanguage();
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const isMr = language === 'mr';

  const handleDistrictSelect = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    setIsRefreshing(true);
    try {
      await changeDistrict(e.target.value);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      await changeDistrict(currentDistrict || 'Nashik');
    } finally {
      setIsRefreshing(false);
    }
  };

  const forecast = weather?.forecast || [];
  const selectedDay: DailyAgrometForecast | undefined = forecast[selectedDayIndex] || forecast[0];

  const getWeatherIcon = (condition: string, code: number) => {
    if (code >= 95) return <CloudLightning className="w-5 h-5 text-amber-500" />;
    if (code >= 80 || code >= 61) return <CloudRain className="w-5 h-5 text-blue-500" />;
    if (code >= 51) return <CloudDrizzle className="w-5 h-5 text-cyan-500" />;
    if (code === 45 || code === 48) return <CloudFog className="w-5 h-5 text-slate-400" />;
    if (code === 0) return <Sun className="w-5 h-5 text-amber-400" />;
    return <CloudSun className="w-5 h-5 text-amber-500" />;
  };

  // Harvest suitability styling helper
  const getHarvestBadge = (suitability: string) => {
    switch (suitability) {
      case 'OPTIMAL':
        return {
          bg: 'bg-emerald-50 text-emerald-800 border-emerald-300',
          dot: 'bg-emerald-500',
          label: isMr ? 'उत्कृष्ट कापणी वेळ' : 'Optimal Harvest Window',
          icon: CheckCircle2,
        };
      case 'MODERATE':
        return {
          bg: 'bg-amber-50 text-amber-800 border-amber-300',
          dot: 'bg-amber-500',
          label: isMr ? 'सावधगिरीने काढा' : 'Moderate / Use Caution',
          icon: Clock,
        };
      default:
        return {
          bg: 'bg-rose-50 text-rose-800 border-rose-300',
          dot: 'bg-rose-500',
          label: isMr ? 'कापणी पुढे ढकला' : 'Delay Harvest / Rain Risk',
          icon: AlertTriangle,
        };
    }
  };

  // Transport risk styling helper
  const getTransportBadge = (risk: string) => {
    switch (risk) {
      case 'LOW':
        return {
          bg: 'bg-emerald-50 text-emerald-800 border-emerald-300',
          dot: 'bg-emerald-500',
          label: isMr ? 'सुरक्षित वाहतूक' : 'Low Transit Risk',
        };
      case 'MEDIUM':
        return {
          bg: 'bg-amber-50 text-amber-800 border-amber-300',
          dot: 'bg-amber-500',
          label: isMr ? 'ताडपत्री अनिवार्य' : 'Tarpaulin Mandatory',
        };
      default:
        return {
          bg: 'bg-rose-50 text-rose-800 border-rose-300',
          dot: 'bg-rose-500',
          label: isMr ? 'पावसाचा धोका' : 'High Spoilage Risk',
        };
    }
  };

  const isCurrentRainy = (weather?.precipitationRiskPct || 0) >= 35;
  const currentHarvestBadge = getHarvestBadge(isCurrentRainy ? 'UNFAVORABLE' : (weather?.precipitationRiskPct || 0) >= 20 ? 'MODERATE' : 'OPTIMAL');
  const currentTransitBadge = getTransportBadge(isCurrentRainy ? 'HIGH' : (weather?.precipitationRiskPct || 0) >= 20 ? 'MEDIUM' : 'LOW');

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-6 space-y-6">
      {/* Header with District Selector & Live Observatory Tag */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300/60">
              <CloudSun className="w-3.5 h-3.5 text-emerald-700" />
              {isMr ? 'हवामान व कापणी नियोजन केंद्र' : 'Agromet Harvest & Logistics Weather Center'}
            </span>
            <span className="text-slate-400 text-xs hidden sm:inline">•</span>
            <span className="text-[11px] text-slate-500 flex items-center gap-1 font-mono">
              <ShieldCheck className="w-3 h-3 text-emerald-600" />
              {weather?.dataSource || 'WMO Agromet Observatories'}
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold font-serif text-slate-900 tracking-tight">
            {isMr ? 'स्थानिक हवामान अंदाज व शेती-वाहतूक नियोजन' : 'Localized Weather Forecast & Farm Activity Planner'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isMr
              ? 'पाऊस, आर्द्रता व तापमानाच्या आधारे कांदा, टोमॅटो व सोयाबीन कापणी आणि वाहतूक सुरक्षित करा.'
              : 'Actionable harvest curing windows and transit protection guidance based on real-time weather patterns.'}
          </p>
        </div>

        {/* District Selector & Refresh */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative">
            <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={currentDistrict || 'Nashik'}
              onChange={handleDistrictSelect}
              className="pl-8 pr-7 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:bg-white focus:outline-emerald-600 cursor-pointer shadow-2xs appearance-none"
            >
              {MAHARASHTRA_DISTRICTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="p-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
            title="Refresh Weather Data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-emerald-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* Current Real-Time Conditions Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
        {/* Temp */}
        <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/80 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-100/80 text-amber-700 flex items-center justify-center shrink-0">
            <Thermometer className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block">{isMr ? 'तापमान' : 'Temperature'}</span>
            <div className="text-base font-bold text-slate-800 font-mono">
              {weather?.temperatureC ?? 28}°C
              <span className="text-[10px] font-normal text-slate-500 ml-1">
                ({isMr ? 'जाणवणारे' : 'feels'} {weather?.feelsLikeC ?? 30}°C)
              </span>
            </div>
          </div>
        </div>

        {/* Condition */}
        <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/80 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-100/80 text-blue-700 flex items-center justify-center shrink-0">
            {getWeatherIcon(weather?.condition || 'Partly Cloudy', weather?.precipitationRiskPct && weather.precipitationRiskPct > 35 ? 61 : 2)}
          </div>
          <div className="min-w-0">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">{isMr ? 'हवामान स्थिती' : 'Condition'}</span>
            <div className="text-xs font-bold text-slate-800 truncate" title={weather?.condition}>
              {weather?.condition || 'Partly Cloudy'}
            </div>
          </div>
        </div>

        {/* Rain Risk */}
        <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/80 flex items-center gap-3">
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
            (weather?.precipitationRiskPct || 0) >= 35 ? 'bg-rose-100 text-rose-700' : 'bg-cyan-100 text-cyan-700'
          }`}>
            <CloudRain className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block">{isMr ? 'पाऊस शक्यता' : 'Rain Risk'}</span>
            <div className="text-base font-bold font-mono text-slate-800">
              {weather?.precipitationRiskPct ?? 15}%
            </div>
          </div>
        </div>

        {/* Humidity */}
        <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/80 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-100/80 text-emerald-700 flex items-center justify-center shrink-0">
            <Droplets className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block">{isMr ? 'हवेतील आर्द्रता' : 'Humidity'}</span>
            <div className="text-base font-bold font-mono text-slate-800">
              {weather?.humidityPct ?? 58}%
            </div>
          </div>
        </div>

        {/* Wind Speed */}
        <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/80 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-slate-200/80 text-slate-700 flex items-center justify-center shrink-0">
            <Wind className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block">{isMr ? 'वाऱ्याचा वेग' : 'Wind Speed'}</span>
            <div className="text-base font-bold font-mono text-slate-800">
              {weather?.windSpeedKmh ?? 14} <span className="text-[10px] font-normal text-slate-500">km/h</span>
            </div>
          </div>
        </div>

        {/* Quick Route Link */}
        <div
          onClick={() => setActiveTab('transport')}
          className="p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 transition-colors flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <Truck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] text-emerald-700 font-bold uppercase block">{isMr ? 'वाहतूक खर्च' : 'Freight Engine'}</span>
            <div className="text-xs font-bold text-emerald-800 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
              <span>{isMr ? 'नकाशा व भाडे' : 'Routes & Freight'}</span>
              <ArrowRight className="w-3 h-3" />
            </div>
          </div>
        </div>
      </div>

      {/* Two Actionable Activity Planning Banners: Harvesting vs Transport */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Banner 1: Harvesting Activity Planner */}
        <div className="p-4 rounded-xl border bg-gradient-to-br from-amber-50/60 to-white border-amber-200 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-800 font-bold text-xs">
                🌾 {isMr ? 'कापणी व शेतात वाळवणी' : 'Harvesting & Field Curing'}
              </span>
              <span className="text-xs font-bold text-slate-800 font-serif">
                {isMr ? 'कापणी सल्ला' : 'Crop Advisory'}
              </span>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border flex items-center gap-1 ${currentHarvestBadge.bg}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${currentHarvestBadge.dot}`} />
              {currentHarvestBadge.label}
            </span>
          </div>

          <p className="text-xs text-slate-700 leading-relaxed font-medium">
            {weather?.harvestSummary || weather?.agrometAdvisory || 'Safe dry harvest window. High solar curing efficiency.'}
          </p>

          <div className="pt-2 border-t border-amber-200/60 grid grid-cols-2 gap-2 text-[11px] text-slate-600">
            <div className="bg-white/80 p-2 rounded-lg border border-amber-100">
              <span className="font-bold text-slate-900 block mb-0.5">🧅 {isMr ? 'कांदा' : 'Onion (Kanda)'}</span>
              <span>{isMr ? 'कमी आर्द्रता, शेतात पात सुकवून कांदे भरणे सुरक्षित.' : 'Low rain risk, ideal for neck curing and mesh bagging.'}</span>
            </div>
            <div className="bg-white/80 p-2 rounded-lg border border-amber-100">
              <span className="font-bold text-slate-900 block mb-0.5">🍅 {isMr ? 'टोमॅटो / भाजी' : 'Tomato / Veg'}</span>
              <span>{isMr ? 'सकाळच्या वेळेत तोडणी करा, दुपारच्या उन्हात फळ मऊ पडत नाही.' : 'Pick in early morning (06:00-09:00) to stop softening.'}</span>
            </div>
          </div>
        </div>

        {/* Banner 2: Transport & Mandi Dispatch Planner */}
        <div className="p-4 rounded-xl border bg-gradient-to-br from-blue-50/60 to-white border-blue-200 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-blue-500/20 text-blue-800 font-bold text-xs">
                🚚 {isMr ? 'वाहतूक व बाजार पाठवणे' : 'Transport & Mandi Transit'}
              </span>
              <span className="text-xs font-bold text-slate-800 font-serif">
                {isMr ? 'वाहतूक सल्ला' : 'Logistics Advisory'}
              </span>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border flex items-center gap-1 ${currentTransitBadge.bg}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${currentTransitBadge.dot}`} />
              {currentTransitBadge.label}
            </span>
          </div>

          <p className="text-xs text-slate-700 leading-relaxed font-medium">
            {weather?.transportSummary || 'Clear highway transit to Vashi and Lasalgaon. Dry road conditions.'}
          </p>

          <div className="pt-2 border-t border-blue-200/60 grid grid-cols-2 gap-2 text-[11px] text-slate-600">
            <div className="bg-white/80 p-2 rounded-lg border border-blue-100">
              <span className="font-bold text-slate-900 block mb-0.5">🛡️ {isMr ? 'वाहनाची ताडपत्री' : 'Vehicle Covering'}</span>
              <span>{isMr ? 'साधी किंवा वॉटरप्रूफ ताडपत्री ट्रकमध्ये सोबत ठेवा.' : 'Carry standard tarpaulin to prevent road dust and sun damage.'}</span>
            </div>
            <div className="bg-white/80 p-2 rounded-lg border border-blue-100">
              <span className="font-bold text-slate-900 block mb-0.5">⏱️ {isMr ? 'रवाना वेळ' : 'Dispatch Timing'}</span>
              <span>{isMr ? 'संध्याकाळी किंवा पहाटे गाडी सोडल्यास वजन घट शून्य.' : 'Evening/early morning dispatch minimizes weight shrinkage.'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 5-Day Interactive Localized Forecast Ribbon */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-600" />
            <h3 className="text-sm font-bold text-slate-900 font-serif">
              {isMr ? 'पुढील ५ दिवसांचा हवामान व नियोजन तक्ता' : '5-Day Localized Agromet Forecast & Activity Matrix'}
            </h3>
          </div>
          <span className="text-[11px] text-slate-400">
            {isMr ? 'तपशील पाहण्यासाठी दिवसावर क्लिक करा' : 'Click any day to view detailed advisory'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {forecast.map((day, idx) => {
            const isSelected = selectedDayIndex === idx;
            const hBadge = getHarvestBadge(day.harvestSuitability);
            const tBadge = getTransportBadge(day.transportRisk);

            return (
              <div
                key={day.date || idx}
                onClick={() => setSelectedDayIndex(idx)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative ${
                  isSelected
                    ? 'bg-emerald-50/80 border-emerald-500 ring-2 ring-emerald-500/20 shadow-xs'
                    : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                }`}
              >
                {/* Day Header */}
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-xs font-bold ${isSelected ? 'text-emerald-900' : 'text-slate-800'}`}>
                    {day.dayName}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">{day.dateFormatted}</span>
                </div>

                {/* Weather Icon & Condition */}
                <div className="flex items-center gap-2 my-2">
                  {getWeatherIcon(day.condition, day.weatherCode)}
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-800 font-mono">
                      {day.maxTempC}° <span className="text-[10px] text-slate-400 font-normal">/ {day.minTempC}°</span>
                    </div>
                    <div className="text-[10px] text-slate-500 truncate" title={day.condition}>
                      {day.condition}
                    </div>
                  </div>
                </div>

                {/* Rain Probability Mini Bar */}
                <div className="space-y-1 mb-2">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-slate-400">{isMr ? 'पाऊस' : 'Rain'}</span>
                    <span className={`font-bold font-mono ${day.precipitationRiskPct >= 35 ? 'text-rose-600' : 'text-slate-600'}`}>
                      {day.precipitationRiskPct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        day.precipitationRiskPct >= 35
                          ? 'bg-rose-500'
                          : day.precipitationRiskPct >= 20
                          ? 'bg-amber-400'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(10, day.precipitationRiskPct))}%` }}
                    />
                  </div>
                </div>

                {/* Status Badges */}
                <div className="space-y-1 pt-1 border-t border-slate-100 text-[10px]">
                  <div className={`px-1.5 py-0.5 rounded text-[10px] font-semibold truncate ${hBadge.bg}`}>
                    {hBadge.label}
                  </div>
                  <div className={`px-1.5 py-0.5 rounded text-[10px] font-semibold truncate ${tBadge.bg}`}>
                    {tBadge.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Day Expanded Detail Card */}
        {selectedDay && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-3 mt-3 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm">
                  {selectedDay.dayName} ({selectedDay.dateFormatted}) {isMr ? 'सविस्तर शेती सल्ला' : 'Detailed Agromet Action Plan'}
                </span>
                <span className="text-xs text-slate-500 font-mono">
                  Max: {selectedDay.maxTempC}°C • Min: {selectedDay.minTempC}°C • Rain: {selectedDay.precipitationRiskPct}% ({selectedDay.precipitationMm} mm)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('transport')}
                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Truck className="w-3 h-3" />
                  <span>{isMr ? 'या दिवसासाठी गाडी खर्च बघा' : 'Calculate Freight for Day'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-700">
              <div className="bg-white p-3 rounded-lg border border-slate-200">
                <div className="flex items-center gap-1.5 font-bold text-slate-900 mb-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{isMr ? 'कापणी कृती योजना:' : 'Harvest Action Plan:'}</span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600">
                  {selectedDay.harvestAdvisory}
                </p>
              </div>

              <div className="bg-white p-3 rounded-lg border border-slate-200">
                <div className="flex items-center gap-1.5 font-bold text-slate-900 mb-1">
                  <Truck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>{isMr ? 'वाहतूक व रस्ता स्थिती योजना:' : 'Transit & Road Action Plan:'}</span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600">
                  {selectedDay.transportAdvisory}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
