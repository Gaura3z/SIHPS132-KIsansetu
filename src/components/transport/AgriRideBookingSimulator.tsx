import React, { useState, useEffect, useRef } from 'react';
import {
  Car,
  Truck,
  MapPin,
  Navigation,
  Phone,
  MessageSquare,
  ShieldCheck,
  CheckCircle2,
  Star,
  Clock,
  ArrowRight,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  Smartphone,
  Check,
  X,
  IndianRupee,
  Share2,
  ChevronRight,
  Zap,
  Info,
  Layers,
  Map as MapIcon,
  Compass
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.js';
import { useAuth } from '../../context/AuthContext.js';

// Audio feedback helper using Web Audio API
class RideSoundManager {
  private ctx: AudioContext | null = null;

  private init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
  }

  playRing() {
    try {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      // Dual tone ring like Uber/Ola
      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(660, now);
      osc1.frequency.exponentialRampToValueAtTime(880, now + 0.15);
      osc2.frequency.setValueAtTime(440, now);
      osc2.frequency.exponentialRampToValueAtTime(550, now + 0.15);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.3);
      osc2.stop(now + 0.3);
    } catch {
      // Audio autoplay policy catch
    }
  }

  playSuccess() {
    try {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.1); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.2); // G5

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.4);
    } catch {
      // Audio catch
    }
  }
}

const soundManager = new RideSoundManager();

export type RideLifecycleStep =
  | 'REQUEST_FORM'
  | 'SEARCHING_DRIVERS'
  | 'SHOW_OPTIONS'
  | 'DRIVER_INCOMING'
  | 'DRIVER_ACCEPTED'
  | 'DRIVER_ARRIVED'
  | 'ON_TRIP'
  | 'RIDE_COMPLETED';

interface VehicleOption {
  id: string;
  name: string;
  marathiName: string;
  type: string;
  capacityText: string;
  etaMins: number;
  distanceKm: number;
  baseFare: number;
  totalFare: number;
  iconType: 'mini' | 'pickup' | 'truck' | 'auto';
  driverName: string;
  driverPhone: string;
  driverRating: number;
  totalTrips: number;
  vehicleNumber: string;
  vehicleModel: string;
  isRecommended?: boolean;
}

export const AgriRideBookingSimulator: React.FC = () => {
  const { language } = useLanguage();
  const { role } = useAuth();

  // Active step in the Ola/Uber lifecycle
  const [currentStep, setCurrentStep] = useState<RideLifecycleStep>('REQUEST_FORM');
  const [displayMode, setDisplayMode] = useState<'SPLIT' | 'CUSTOMER' | 'DRIVER'>('SPLIT');
  const [isSoundEnabled, setIsSoundEnabled] = useState<boolean>(true);

  // Form Inputs
  const [pickupLocation, setPickupLocation] = useState('Dindori Farmgate (Nashik)');
  const [dropLocation, setDropLocation] = useState('Lasalgaon APMC Onion Market');
  const [produceType, setProduceType] = useState('Red Onion (लाल कांदा)');
  const [loadWeightQuintals, setLoadWeightQuintals] = useState<number>(15);
  const [paymentMode, setPaymentMode] = useState<'CASH' | 'UPI' | 'ESCROW'>('UPI');

  // Available Cab / Transport Options
  const vehicleOptions: VehicleOption[] = [
    {
      id: 'mini-ace',
      name: 'Agri-Cab Mini (Tata Ace Gold)',
      marathiName: 'ॲग्री-कॅब मिनी (छोटा हत्ती)',
      type: 'Mini Pickup',
      capacityText: 'Up to 15 Qtl (1.5 MT)',
      etaMins: 3,
      distanceKm: 0.9,
      baseFare: 150,
      totalFare: 480,
      iconType: 'mini',
      driverName: 'Ganesh Chavan',
      driverPhone: '+91 98231 44521',
      driverRating: 4.9,
      totalTrips: 842,
      vehicleNumber: 'MH-15-EG-4421',
      vehicleModel: 'Tata Ace Gold (White)',
      isRecommended: true,
    },
    {
      id: 'maxi-bolero',
      name: 'Agri-Cab Pro (Mahindra Bolero Maxi)',
      marathiName: 'ॲग्री-कॅब प्रो (महिंद्रा बोलेरो पिकअप)',
      type: 'Maxi Truck',
      capacityText: 'Up to 25 Qtl (2.5 MT)',
      etaMins: 6,
      distanceKm: 2.1,
      baseFare: 220,
      totalFare: 720,
      iconType: 'pickup',
      driverName: 'Dnyaneshwar Shinde',
      driverPhone: '+91 97645 88129',
      driverRating: 4.85,
      totalTrips: 620,
      vehicleNumber: 'MH-15-BD-8832',
      vehicleModel: 'Bolero Maxi Truck HD',
    },
    {
      id: 'heavy-eicher',
      name: 'Agri-Cab Heavy (14-ft Eicher Pro)',
      marathiName: 'ॲग्री-कॅब हेवी (१४ फूट आयशर)',
      type: 'Heavy Truck',
      capacityText: 'Up to 60 Qtl (6.0 MT)',
      etaMins: 11,
      distanceKm: 3.8,
      baseFare: 450,
      totalFare: 1350,
      iconType: 'truck',
      driverName: 'Kailas Jadhav',
      driverPhone: '+91 94222 10984',
      driverRating: 4.95,
      totalTrips: 1250,
      vehicleNumber: 'MH-15-AK-2004',
      vehicleModel: 'Eicher Pro 2049 Covered',
    },
    {
      id: 'auto-ape',
      name: 'Agri-Auto Cargo (Piaggio Ape)',
      marathiName: 'ॲग्री-ऑटो कार्गो (पियाजिओ आपे)',
      type: 'Auto Loader',
      capacityText: 'Up to 6 Qtl (0.6 MT)',
      etaMins: 2,
      distanceKm: 0.5,
      baseFare: 80,
      totalFare: 290,
      iconType: 'auto',
      driverName: 'Sanjay More',
      driverPhone: '+91 98901 77312',
      driverRating: 4.78,
      totalTrips: 410,
      vehicleNumber: 'MH-15-CQ-1190',
      vehicleModel: 'Piaggio Ape Extra LDX',
    },
  ];

  const [selectedVehicle, setSelectedVehicle] = useState<VehicleOption>(vehicleOptions[0]);

  // Ride Security Start OTP
  const [startOtp, setStartOtp] = useState('4829');
  const [driverOtpInput, setDriverOtpInput] = useState('');
  const [otpError, setOtpError] = useState(false);

  // Driver Request Incoming Countdown (seconds)
  const [driverCountdown, setDriverCountdown] = useState<number>(15);
  const countdownIntervalRef = useRef<any>(null);

  // Live Simulation Progress (0 to 100%)
  const [tripProgress, setTripProgress] = useState<number>(0);
  const [simulationSpeed, setSimulationSpeed] = useState<number>(1); // 1x, 2x, 4x
  const [vehicleSpeedKmph, setVehicleSpeedKmph] = useState<number>(44);
  const [remainingMinutes, setRemainingMinutes] = useState<number>(38);
  const [distanceRemainingKm, setDistanceRemainingKm] = useState<number>(48.2);

  // Driver Rating after trip
  const [userRating, setUserRating] = useState<number>(5);
  const [tipAmount, setTipAmount] = useState<number>(0);

  // Quick preset farm routes
  const farmPresets = [
    {
      label: 'Dindori Farmgate → Lasalgaon APMC (48 km)',
      pickup: 'Dindori Farmgate (Nashik)',
      drop: 'Lasalgaon APMC Onion Market',
      crop: 'Red Onion (लाल कांदा)',
      qtl: 15,
    },
    {
      label: 'Niphad Vineyard → Pimpalgaon Mandi (28 km)',
      pickup: 'Niphad Grape Orchard (Nashik)',
      drop: 'Pimpalgaon Baswant APMC Yard',
      crop: 'Table Grapes (द्राक्ष)',
      qtl: 12,
    },
    {
      label: 'Khedgaon Farm → Vashi APMC Terminal (192 km)',
      pickup: 'Khedgaon Farm Cluster',
      drop: 'Vashi Agri Terminal (Navi Mumbai)',
      crop: 'Export Onion (निर्यात कांदा)',
      qtl: 25,
    },
  ];

  // Auto-switch display mode on small screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024 && displayMode === 'SPLIT') {
        setDisplayMode('CUSTOMER');
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Step 2 timer: Finding nearby drivers animation
  useEffect(() => {
    if (currentStep === 'SEARCHING_DRIVERS') {
      const timer = setTimeout(() => {
        setCurrentStep('SHOW_OPTIONS');
      }, 2200);
      return () => clearTimeout(timer);
    }
  }, [currentStep]);

  // Step 4: Driver incoming countdown sound and timer
  useEffect(() => {
    if (currentStep === 'DRIVER_INCOMING') {
      setDriverCountdown(15);
      if (isSoundEnabled) {
        soundManager.playRing();
      }

      countdownIntervalRef.current = setInterval(() => {
        setDriverCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(countdownIntervalRef.current);
            return 0;
          }
          if (isSoundEnabled && prev % 2 === 0) {
            soundManager.playRing();
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(countdownIntervalRef.current);
    }
  }, [currentStep, isSoundEnabled]);

  // Step 7: Live on-trip simulation animation
  useEffect(() => {
    if (currentStep === 'ON_TRIP') {
      const interval = setInterval(() => {
        setTripProgress((prev) => {
          const next = prev + 1.2 * simulationSpeed;
          if (next >= 100) {
            clearInterval(interval);
            if (isSoundEnabled) soundManager.playSuccess();
            setCurrentStep('RIDE_COMPLETED');
            return 100;
          }
          // Update dynamic distance and ETA
          const remainingFraction = (100 - next) / 100;
          setDistanceRemainingKm(Math.max(0.1, Number((48.2 * remainingFraction).toFixed(1))));
          setRemainingMinutes(Math.max(1, Math.round(38 * remainingFraction)));
          // slight realistic speed fluctuation
          setVehicleSpeedKmph(Math.round(42 + Math.sin(next * 0.2) * 8));
          return next;
        });
      }, 300);

      return () => clearInterval(interval);
    }
  }, [currentStep, simulationSpeed, isSoundEnabled]);

  // Handler: Customer requests ride
  const handleRequestRide = () => {
    // Generate fresh 4-digit OTP
    const randomOtp = Math.floor(1000 + Math.random() * 9000).toString();
    setStartOtp(randomOtp);
    setDriverOtpInput('');
    setOtpError(false);
    setTripProgress(0);
    setCurrentStep('SEARCHING_DRIVERS');
  };

  // Handler: Customer selects vehicle & sends request to driver
  const handleConfirmVehicle = () => {
    setCurrentStep('DRIVER_INCOMING');
  };

  // Handler: Driver accepts ride
  const handleDriverAccept = () => {
    clearInterval(countdownIntervalRef.current);
    if (isSoundEnabled) soundManager.playSuccess();
    setCurrentStep('DRIVER_ACCEPTED');
  };

  // Handler: Driver declines ride
  const handleDriverDecline = () => {
    clearInterval(countdownIntervalRef.current);
    // Find next driver option
    const nextVeh = vehicleOptions.find((v) => v.id !== selectedVehicle.id) || vehicleOptions[0];
    setSelectedVehicle(nextVeh);
    setCurrentStep('SHOW_OPTIONS');
  };

  // Handler: Driver arrives at farmgate
  const handleDriverArrive = () => {
    if (isSoundEnabled) soundManager.playSuccess();
    setCurrentStep('DRIVER_ARRIVED');
  };

  // Handler: Verify OTP and start trip
  const handleStartTripWithOtp = () => {
    if (driverOtpInput.trim() === startOtp) {
      setOtpError(false);
      if (isSoundEnabled) soundManager.playSuccess();
      setCurrentStep('ON_TRIP');
    } else {
      setOtpError(true);
    }
  };

  // Handler: Reset simulator to beginning
  const handleReset = () => {
    clearInterval(countdownIntervalRef.current);
    setTripProgress(0);
    setDriverOtpInput('');
    setOtpError(false);
    setCurrentStep('REQUEST_FORM');
  };

  // Preset selector
  const handleSelectPreset = (preset: (typeof farmPresets)[0]) => {
    setPickupLocation(preset.pickup);
    setDropLocation(preset.drop);
    setProduceType(preset.crop);
    setLoadWeightQuintals(preset.qtl);
  };

  // Helper step indices for progress bar
  const stepList = [
    { key: 'REQUEST_FORM', title: '1. Request', mr: '१. मागणी' },
    { key: 'SEARCHING_DRIVERS', title: '2. Search', mr: '२. शोध' },
    { key: 'SHOW_OPTIONS', title: '3. Pricing', mr: '३. दर' },
    { key: 'DRIVER_INCOMING', title: '4. Dispatch', mr: '४. चालक' },
    { key: 'DRIVER_ACCEPTED', title: '5. Accepted', mr: '५. संमती' },
    { key: 'DRIVER_ARRIVED', title: '6. Arrived', mr: '६. शेतात' },
    { key: 'ON_TRIP', title: '7. Tracking', mr: '७. मार्ग' },
    { key: 'RIDE_COMPLETED', title: '8. Completed', mr: '८. पूर्ण' },
  ];

  const getStepIndex = (step: RideLifecycleStep) => {
    const idx = stepList.findIndex((s) => s.key === step);
    return idx >= 0 ? idx : 0;
  };

  const currentStepIndex = getStepIndex(currentStep);

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Top Banner & Title */}
      <div className="bg-gradient-to-r from-emerald-900 via-slate-900 to-emerald-950 rounded-2xl text-white p-5 sm:p-6 shadow-md border border-emerald-800/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white to-transparent pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold tracking-wide uppercase flex items-center gap-1">
                <Zap className="w-3 h-3 text-emerald-400 animate-pulse" />
                Ola / Uber Architecture Prototype
              </span>
              <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-400/30 text-[10px] font-semibold">
                Two-Sided Real-Time Dispatch Engine
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold font-serif tracking-tight text-white flex items-center gap-2">
              <Car className="w-6 h-6 text-emerald-400" />
              {language === 'mr'
                ? 'शेतकरी ॲग्री-कॅब व वाहतूक बुकिंग (ओला / उबर मॉडेल)'
                : 'KisanSetu Agri-Cab: On-Demand Farm Ride & Freight Booking'}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/80 mt-1 max-w-2xl">
              {language === 'mr'
                ? 'ग्राहक/शेतकरी मागणी करतो → जवळचे चालक शोधले जातात → वाहन व दर निवडले जातात → चालकाला रिंग जाते → चालक स्वीकारतो → थेट जीपीएस ट्रॅकिंग → सुरक्षित ओटीपी व पावती!'
                : 'Customer requests ride → Finds nearby drivers → Compares transparent pricing → Driver accepts request → Live GPS polyline tracking → OTP verification & instant completion.'}
            </p>
          </div>

          {/* Controls: Mode Switcher & Sound Toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Split Screen / Single Screen Switcher */}
            <div className="inline-flex rounded-xl bg-slate-800/90 p-1 border border-slate-700/80 text-xs">
              <button
                type="button"
                onClick={() => setDisplayMode('SPLIT')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  displayMode === 'SPLIT'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
                title="View Customer phone & Driver console side-by-side"
              >
                <Layers className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Split Dual View</span>
                <span className="sm:hidden">Dual</span>
              </button>

              <button
                type="button"
                onClick={() => setDisplayMode('CUSTOMER')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  displayMode === 'CUSTOMER'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Customer</span>
              </button>

              <button
                type="button"
                onClick={() => setDisplayMode('DRIVER')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  displayMode === 'DRIVER'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Car className="w-3.5 h-3.5" />
                <span>Driver App</span>
              </button>
            </div>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={() => setIsSoundEnabled(!isSoundEnabled)}
              className={`p-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
                isSoundEnabled
                  ? 'bg-slate-800 border-emerald-500/40 text-emerald-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
              title={isSoundEnabled ? 'Ola/Uber chime enabled' : 'Muted'}
            >
              {isSoundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Restart Button */}
            <button
              type="button"
              onClick={handleReset}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition-colors cursor-pointer"
              title="Reset Simulator"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dynamic Interactive Flow Stepper */}
        <div className="mt-4 pt-4 border-t border-emerald-800/40 overflow-x-auto pb-1">
          <div className="flex items-center min-w-[650px] justify-between text-xs font-semibold">
            {stepList.map((st, idx) => {
              const isPast = idx < currentStepIndex;
              const isCurrent = idx === currentStepIndex;
              return (
                <div key={st.key} className="flex items-center gap-1.5">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 transition-all ${
                      isPast
                        ? 'bg-emerald-500 text-slate-950 font-black'
                        : isCurrent
                        ? 'bg-white text-slate-900 ring-2 ring-emerald-400 shadow-md animate-pulse'
                        : 'bg-slate-800/80 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {isPast ? <Check className="w-3 h-3 stroke-[3]" /> : idx + 1}
                  </div>
                  <span
                    className={`whitespace-nowrap text-[11px] ${
                      isCurrent
                        ? 'text-white font-bold'
                        : isPast
                        ? 'text-emerald-300 font-medium'
                        : 'text-slate-400'
                    }`}
                  >
                    {language === 'mr' ? st.mr : st.title}
                  </span>
                  {idx < stepList.length - 1 && (
                    <div
                      className={`w-6 sm:w-10 h-0.5 mx-1 transition-colors ${
                        idx < currentStepIndex ? 'bg-emerald-400' : 'bg-slate-700/80'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Simulation Viewport (Side-by-Side Dual Phone or Single) */}
      <div
        className={`grid gap-6 ${
          displayMode === 'SPLIT' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1 max-w-2xl mx-auto'
        }`}
      >
        {/* ========================================================= */}
        {/* PANEL 1: CUSTOMER (FARMER) APP VIEW                       */}
        {/* ========================================================= */}
        {(displayMode === 'SPLIT' || displayMode === 'CUSTOMER') && (
          <div className="bg-white rounded-3xl border-2 border-slate-200/90 shadow-xl overflow-hidden flex flex-col min-h-[640px]">
            {/* Phone Screen Mock Header */}
            <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span className="font-bold text-xs tracking-wider uppercase">
                  {language === 'mr' ? 'ग्राहक ॲप (शेतकरी)' : 'Customer App (Farmer)'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <span>4G • 9:41 AM</span>
                <div className="w-5 h-2.5 rounded-xs border border-slate-400 p-0.5 flex items-center">
                  <div className="w-3/4 h-full bg-emerald-400 rounded-2xs" />
                </div>
              </div>
            </div>

            {/* Customer Body Content by Step */}
            <div className="flex-1 p-5 flex flex-col justify-between space-y-4">
              {/* STEP 1: REQUEST RIDE FORM */}
              {currentStep === 'REQUEST_FORM' && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div>
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-bold font-serif text-slate-900">
                        {language === 'mr' ? 'कुठून शेतमाल न्यायचा आहे?' : 'Where to pickup your harvest?'}
                      </h2>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        Ola/Uber Style
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {language === 'mr'
                        ? 'शेताचा पत्ता व बाजार समिती निवडा. जवळची उपलब्ध वाहने शोधली जातील.'
                        : 'Select farm pickup location and target Mandi to find nearby available cabs & trucks.'}
                    </p>
                  </div>

                  {/* Preset quick routes */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                    <span className="text-[11px] font-semibold text-slate-400 shrink-0">Presets:</span>
                    {farmPresets.map((p, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleSelectPreset(p)}
                        className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 border border-slate-200 text-slate-700 whitespace-nowrap text-[11px] font-medium transition-colors cursor-pointer"
                      >
                        {p.crop.split(' ')[0]} ({p.qtl} Qtl)
                      </button>
                    ))}
                  </div>

                  {/* Pickup & Drop Inputs */}
                  <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/90 relative">
                    {/* Visual route line */}
                    <div className="absolute left-[27px] top-[34px] bottom-[34px] w-0.5 bg-slate-300 border-l border-dashed border-slate-400" />

                    {/* Pickup */}
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 z-10 shadow-xs">
                        <MapPin className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1">
                        <label className="block text-[10px] uppercase font-bold text-emerald-700 tracking-wider">
                          {language === 'mr' ? 'शेत / संकलन केंद्र (Pickup)' : 'Farmgate Pickup (Current)'}
                        </label>
                        <input
                          type="text"
                          value={pickupLocation}
                          onChange={(e) => setPickupLocation(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    {/* Drop */}
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 z-10 shadow-xs">
                        <Navigation className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1">
                        <label className="block text-[10px] uppercase font-bold text-blue-700 tracking-wider">
                          {language === 'mr' ? 'बाजार समिती / गोदाम (Destination)' : 'Mandi Terminal (Destination)'}
                        </label>
                        <input
                          type="text"
                          value={dropLocation}
                          onChange={(e) => setDropLocation(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Produce & Weight */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                        {language === 'mr' ? 'शेतमाल प्रकार (Produce)' : 'Crop / Cargo'}
                      </label>
                      <input
                        type="text"
                        value={produceType}
                        onChange={(e) => setProduceType(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                        {language === 'mr' ? 'वजन (Quintals)' : 'Load (Quintals)'}
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="200"
                        value={loadWeightQuintals}
                        onChange={(e) => setLoadWeightQuintals(Number(e.target.value))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900"
                      />
                    </div>
                  </div>

                  {/* Payment Mode Selector */}
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">
                      {language === 'mr' ? 'पेमेंट पर्याय (Payment Mode)' : 'Payment Method'}
                    </label>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      {(['UPI', 'CASH', 'ESCROW'] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setPaymentMode(mode)}
                          className={`py-2 px-2.5 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                            paymentMode === mode
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-1 ring-emerald-500'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {mode === 'UPI' && 'UPI / QR'}
                          {mode === 'CASH' && 'Cash on Pickup'}
                          {mode === 'ESCROW' && 'Bank Escrow'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Primary CTA: Request Ride */}
                  <button
                    type="button"
                    onClick={handleRequestRide}
                    className="w-full py-3.5 px-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Car className="w-4 h-4 text-emerald-200" />
                    <span>{language === 'mr' ? 'जवळचे वाहन शोधा (Find Nearby Cabs)' : 'Find Nearby Agri-Cabs & Trucks →'}</span>
                  </button>
                </div>
              )}

              {/* STEP 2: SEARCHING DRIVERS (RADAR SCANNER) */}
              {currentStep === 'SEARCHING_DRIVERS' && (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-5 animate-in fade-in zoom-in-95 duration-300">
                  {/* Radar Sonar Animation */}
                  <div className="relative w-40 h-40 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full border border-emerald-400/30 animate-ping" />
                    <div className="absolute inset-4 rounded-full border-2 border-emerald-500/40 animate-pulse" />
                    <div className="absolute inset-8 rounded-full bg-emerald-50/80 border border-emerald-200 flex items-center justify-center shadow-inner">
                      <div className="w-14 h-14 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-lg">
                        <MapPin className="w-7 h-7" />
                      </div>
                    </div>

                    {/* Nearby Driver Pings */}
                    <div className="absolute top-3 right-6 w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center text-[10px] font-bold shadow-md animate-bounce">
                      🚗
                    </div>
                    <div className="absolute bottom-4 left-6 w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center text-[10px] font-bold shadow-md animate-bounce delay-150">
                      🛻
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {language === 'mr' ? 'जवळचे चालक शोधत आहोत...' : 'Scanning for nearby drivers...'}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-xs">
                      {language === 'mr'
                        ? 'दिंडोरी / नाशिक परिसरात ५ किमी त्रिज्येत ४ ॲग्री-कॅब उपलब्ध आहेत.'
                        : 'Contacting GPS fleet within 5 km radius of your farmgate. Computing dynamic transparent freight rates.'}
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                    <Clock className="w-3.5 h-3.5 text-emerald-600 animate-spin" />
                    <span>Average driver arrival: 3 to 6 mins</span>
                  </div>
                </div>
              )}

              {/* STEP 3: SHOW VEHICLE OPTIONS & PRICING (UBER GO / OLA MINI STYLE) */}
              {currentStep === 'SHOW_OPTIONS' && (
                <div className="space-y-4 animate-in fade-in duration-300">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-bold font-serif text-slate-900">
                        {language === 'mr' ? 'वाहन व दर निवडा' : 'Select Vehicle & Transparent Price'}
                      </h2>
                      <p className="text-[11px] text-slate-500">
                        {pickupLocation.split(' ')[0]} → {dropLocation.split(' ')[0]} (48 km)
                      </p>
                    </div>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      4 Available
                    </span>
                  </div>

                  {/* Vehicle Cards List */}
                  <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                    {vehicleOptions.map((v) => {
                      const isSelected = selectedVehicle.id === v.id;
                      return (
                        <div
                          key={v.id}
                          onClick={() => setSelectedVehicle(v)}
                          className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                            isSelected
                              ? 'bg-emerald-50/80 border-emerald-600 ring-2 ring-emerald-500/20 shadow-sm'
                              : 'bg-white border-slate-200/90 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                                isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {v.iconType === 'mini' && <Truck className="w-6 h-6" />}
                              {v.iconType === 'pickup' && <Car className="w-6 h-6" />}
                              {v.iconType === 'truck' && <Truck className="w-6 h-6" />}
                              {v.iconType === 'auto' && <Car className="w-6 h-6" />}
                            </div>

                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-900">
                                  {language === 'mr' ? v.marathiName : v.name}
                                </span>
                                {v.isRecommended && (
                                  <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-emerald-500 text-white">
                                    Top Choice
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                                <span className="font-semibold text-emerald-700">{v.etaMins} mins away</span>
                                <span>•</span>
                                <span>{v.capacityText}</span>
                              </div>

                              <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
                                <span>Driver: {v.driverName}</span>
                                <span className="text-amber-500 font-bold flex items-center">
                                  ★ {v.driverRating}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <div className="text-base font-black text-slate-900">₹{v.totalFare}</div>
                            <span className="text-[10px] text-slate-400 block">No Surge</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Payment & Booking Bar */}
                  <div className="pt-2 border-t border-slate-200">
                    <div className="flex items-center justify-between text-xs mb-3">
                      <div className="flex items-center gap-1.5 text-slate-600 font-medium">
                        <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Payment via: <strong className="text-slate-900">{paymentMode}</strong></span>
                      </div>
                      <span className="text-[11px] text-emerald-700 font-bold">100% Escrow Protected</span>
                    </div>

                    <button
                      type="button"
                      onClick={handleConfirmVehicle}
                      className="w-full py-3.5 px-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Check className="w-4 h-4 text-emerald-200" />
                      <span>
                        {language === 'mr'
                          ? `कॅब बुक करा - ₹${selectedVehicle.totalFare} (चालकाला मागणी पाठवा)`
                          : `Book ${selectedVehicle.name.split('(')[0]} • ₹${selectedVehicle.totalFare}`}
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: DRIVER INCOMING (CUSTOMER WAITING SCREEN) */}
              {currentStep === 'DRIVER_INCOMING' && (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-4 animate-in fade-in duration-200">
                  <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center animate-bounce shadow-md">
                    <Car className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {language === 'mr' ? 'चालकाला मागणी पाठवत आहोत...' : `Pinging Driver ${selectedVehicle.driverName}...`}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-xs">
                      {language === 'mr'
                        ? 'चालकाच्या स्क्रीनवर ॲग्री-कॅब विनंती वाजली आहे. चालक स्वीकारताच येथे दिसेल.'
                        : 'Driver partner has received your ride offer. Awaiting instant driver acceptance.'}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left w-full max-w-sm space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Selected Fleet:</span>
                      <span className="font-bold text-slate-900">{selectedVehicle.name}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Trip Fare:</span>
                      <span className="font-bold text-emerald-700">₹{selectedVehicle.totalFare}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Pickup:</span>
                      <span className="font-semibold text-slate-800 truncate max-w-[200px]">{pickupLocation}</span>
                    </div>
                  </div>

                  <div className="text-[11px] text-amber-700 font-semibold bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
                    👉 In this prototype: Look at the Driver App console on the right (or switch tab) to click "Accept"!
                  </div>
                </div>
              )}

              {/* STEP 5: DRIVER ACCEPTED */}
              {currentStep === 'DRIVER_ACCEPTED' && (
                <div className="space-y-4 animate-in fade-in duration-300">
                  {/* Driver Accepted Banner */}
                  <div className="p-4 rounded-2xl bg-emerald-600 text-white shadow-md flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white text-emerald-700 flex items-center justify-center font-bold">
                        <Check className="w-6 h-6 stroke-[3]" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                          {language === 'mr' ? 'चालकाने स्वीकारले!' : 'Driver Accepted!'}
                        </span>
                        <h3 className="text-sm font-bold">
                          {selectedVehicle.driverName} is on the way
                        </h3>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-black text-white">{selectedVehicle.etaMins} mins</span>
                      <span className="text-[10px] text-emerald-100 block">ETA to Farm</span>
                    </div>
                  </div>

                  {/* OTP Card (Ola/Uber Style Security) */}
                  <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 flex items-center justify-between shadow-lg">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                        {language === 'mr' ? 'सहल सुरू करण्यासाठी OTP' : 'Start Ride Security PIN / OTP'}
                      </span>
                      <p className="text-[11px] text-slate-300">
                        {language === 'mr' ? 'गाडी शेतात पोहोचल्यावर चालकाला हा कोड सांगा' : 'Share with driver only after vehicle arrives at farm'}
                      </p>
                    </div>
                    <div className="px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400 text-emerald-300 text-xl font-mono font-black tracking-widest">
                      {startOtp}
                    </div>
                  </div>

                  {/* Driver Profile Card */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-slate-800 text-white flex items-center justify-center text-base font-bold">
                          {selectedVehicle.driverName.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-xs text-slate-900">{selectedVehicle.driverName}</span>
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-bold">
                              Verified
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-2">
                            <span className="text-amber-600 font-bold">★ {selectedVehicle.driverRating}</span>
                            <span>•</span>
                            <span>{selectedVehicle.totalTrips} Trips</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-mono font-black text-slate-900 px-2 py-1 rounded bg-slate-200 block">
                          {selectedVehicle.vehicleNumber}
                        </span>
                        <span className="text-[10px] text-slate-500 mt-0.5 block">{selectedVehicle.vehicleModel}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        className="py-2 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        <Phone className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Call Driver</span>
                      </button>
                      <button
                        type="button"
                        className="py-2 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                        <span>Send Message</span>
                      </button>
                    </div>
                  </div>

                  {/* Simulation Fast-Forward CTA */}
                  <div className="text-center pt-2">
                    <button
                      type="button"
                      onClick={handleDriverArrive}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center justify-center gap-2 mx-auto"
                    >
                      <Car className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Simulate: Driver Reaches Farmgate →</span>
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 6: DRIVER ARRIVED AT FARMGATE */}
              {currentStep === 'DRIVER_ARRIVED' && (
                <div className="space-y-4 animate-in fade-in duration-300">
                  <div className="p-4 rounded-2xl bg-blue-600 text-white shadow-md flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white text-blue-700 flex items-center justify-center font-bold">
                        <MapPin className="w-6 h-6 stroke-[3]" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                          {language === 'mr' ? 'गाडी शेतावर पोहोचली!' : 'Driver Arrived at Farmgate!'}
                        </span>
                        <h3 className="text-sm font-bold">
                          {selectedVehicle.driverName} is waiting at pickup
                        </h3>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-mono font-bold bg-white/20 px-2 py-1 rounded">
                        PIN: {startOtp}
                      </span>
                    </div>
                  </div>

                  {/* Interactive farm loading status */}
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2 text-xs">
                    <div className="flex items-center justify-between font-bold text-amber-900">
                      <span>Loading Produce: {loadWeightQuintals} Qtl {produceType}</span>
                      <span className="px-2 py-0.5 rounded bg-amber-200 text-amber-950 font-mono text-[10px]">
                        Weight Checked
                      </span>
                    </div>
                    <p className="text-amber-800 text-[11px]">
                      Share the 4-digit PIN <strong className="font-mono text-sm underline">{startOtp}</strong> with the driver to verify and commence navigation towards {dropLocation}.
                    </p>
                  </div>

                  {/* Quick driver action trigger */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
                    <span className="text-xs font-semibold text-slate-600 block">
                      Awaiting driver to enter customer OTP {startOtp}...
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDriverOtpInput(startOtp);
                        setCurrentStep('ON_TRIP');
                      }}
                      className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center justify-center gap-2 mx-auto"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-200" />
                      <span>Start Trip (Verify OTP & Depart Farm) →</span>
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 7: ON TRIP & LIVE GPS TRACKING */}
              {currentStep === 'ON_TRIP' && (
                <div className="space-y-4 animate-in fade-in duration-300">
                  {/* Live Status Header */}
                  <div className="p-3.5 rounded-2xl bg-slate-900 text-white flex items-center justify-between shadow-md">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                          Live On-Trip Transit
                        </span>
                      </div>
                      <h3 className="text-xs font-bold mt-0.5">En route to {dropLocation}</h3>
                    </div>
                    <div className="text-right">
                      <span className="text-base font-black text-white">{remainingMinutes} mins</span>
                      <span className="text-[10px] text-slate-400 block">{distanceRemainingKm} km left</span>
                    </div>
                  </div>

                  {/* Visual Polyline GPS Map Simulation */}
                  <div className="h-56 bg-slate-900 rounded-2xl border border-slate-800 relative overflow-hidden flex flex-col justify-between p-3">
                    {/* Simulated Highway Grid */}
                    <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]" />

                    {/* Polyline Path SVG */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 400 200">
                      {/* Background Road */}
                      <path
                        d="M 40 160 Q 120 40, 220 110 T 360 50"
                        fill="none"
                        stroke="#334155"
                        strokeWidth="10"
                        strokeLinecap="round"
                      />
                      {/* Completed Route Segment */}
                      <path
                        d="M 40 160 Q 120 40, 220 110 T 360 50"
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="5"
                        strokeDasharray="400"
                        strokeDashoffset={400 - (tripProgress * 4)}
                        strokeLinecap="round"
                      />
                    </svg>

                    {/* Origin Pin */}
                    <div className="absolute left-6 bottom-6 flex items-center gap-1 bg-emerald-950/90 text-emerald-300 border border-emerald-500/60 px-2 py-0.5 rounded-full text-[10px] font-bold z-10 shadow-md">
                      <MapPin className="w-3 h-3 text-emerald-400" />
                      <span>Farmgate</span>
                    </div>

                    {/* Destination Pin */}
                    <div className="absolute right-6 top-6 flex items-center gap-1 bg-blue-950/90 text-blue-300 border border-blue-500/60 px-2 py-0.5 rounded-full text-[10px] font-bold z-10 shadow-md">
                      <Navigation className="w-3 h-3 text-blue-400" />
                      <span>APMC Mandi</span>
                    </div>

                    {/* Moving Cab Icon on Map */}
                    <div
                      className="absolute z-20 transition-all duration-300 transform -translate-x-1/2 -translate-y-1/2"
                      style={{
                        left: `${Math.min(90, Math.max(10, 10 + tripProgress * 0.8))}%`,
                        top: `${Math.min(80, Math.max(25, 80 - Math.sin((tripProgress / 100) * Math.PI) * 45))}%`,
                      }}
                    >
                      <div className="relative">
                        <div className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg border-2 border-white animate-pulse">
                          <Car className="w-5 h-5" />
                        </div>
                        <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-slate-900/90 text-white text-[9px] px-1.5 py-0.2 rounded font-mono font-bold whitespace-nowrap">
                          {vehicleSpeedKmph} km/h
                        </span>
                      </div>
                    </div>

                    {/* Map Footer Telemetry */}
                    <div className="z-10 mt-auto flex items-center justify-between text-[11px] bg-slate-950/80 backdrop-blur-xs p-2 rounded-xl border border-slate-800 text-slate-300">
                      <span>Speed: <strong className="text-emerald-400 font-mono">{vehicleSpeedKmph} km/h</strong></span>
                      <span>Progress: <strong className="text-white font-mono">{Math.round(tripProgress)}%</strong></span>
                      <span>Driver: <strong className="text-white">{selectedVehicle.driverName}</strong></span>
                    </div>
                  </div>

                  {/* Trip Speed Accelerators */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-xs text-slate-500 font-medium">Simulator Speed:</span>
                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      {[1, 2, 5].map((spd) => (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => setSimulationSpeed(spd)}
                          className={`px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                            simulationSpeed === spd
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white text-slate-600 border-slate-200'
                          }`}
                        >
                          {spd}x
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setTripProgress(100);
                          if (isSoundEnabled) soundManager.playSuccess();
                          setCurrentStep('RIDE_COMPLETED');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-900 text-white transition-colors cursor-pointer text-xs"
                      >
                        Skip to End →
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 8: RIDE COMPLETED & INVOICE */}
              {currentStep === 'RIDE_COMPLETED' && (
                <div className="space-y-4 animate-in fade-in zoom-in-95 duration-300">
                  {/* Success Banner */}
                  <div className="p-5 rounded-2xl bg-emerald-600 text-white text-center space-y-1 shadow-lg">
                    <div className="w-12 h-12 rounded-full bg-white text-emerald-700 flex items-center justify-center mx-auto shadow-md">
                      <Check className="w-7 h-7 stroke-[3]" />
                    </div>
                    <h3 className="text-lg font-bold font-serif pt-1">
                      {language === 'mr' ? 'शेतमाल सुरक्षित पोहोचवला!' : 'Ride Completed Successfully!'}
                    </h3>
                    <p className="text-xs text-emerald-100">
                      Produce unloaded at {dropLocation}. Electronic receipt generated.
                    </p>
                  </div>

                  {/* Trip Receipt */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200 font-bold">
                      <span className="text-slate-900">Trip Fare Breakdown</span>
                      <span className="text-emerald-700 font-mono">Invoice #KS-RIDE-9421</span>
                    </div>

                    <div className="flex items-center justify-between text-slate-600">
                      <span>Base Fare ({selectedVehicle.name})</span>
                      <span>₹{selectedVehicle.baseFare}</span>
                    </div>

                    <div className="flex items-center justify-between text-slate-600">
                      <span>Distance Freight (48 km)</span>
                      <span>₹{selectedVehicle.totalFare - selectedVehicle.baseFare}</span>
                    </div>

                    <div className="flex items-center justify-between text-slate-600">
                      <span>KisanSetu Platform Fee</span>
                      <span className="text-emerald-600 font-bold">₹0 (Waived for Farmers)</span>
                    </div>

                    {tipAmount > 0 && (
                      <div className="flex items-center justify-between text-amber-700 font-semibold">
                        <span>Driver Tip</span>
                        <span>+ ₹{tipAmount}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200 font-bold text-sm text-slate-900">
                      <span>Total Paid ({paymentMode})</span>
                      <span className="text-base text-emerald-700">₹{selectedVehicle.totalFare + tipAmount}</span>
                    </div>
                  </div>

                  {/* Star Rating for Driver */}
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 text-center space-y-2">
                    <span className="text-xs font-bold text-slate-700 block">
                      Rate Driver {selectedVehicle.driverName}
                    </span>
                    <div className="flex items-center justify-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setUserRating(star)}
                          className="p-1 text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                        >
                          <Star
                            className={`w-6 h-6 ${
                              star <= userRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>

                    {/* Driver Tip options */}
                    <div className="flex items-center justify-center gap-2 pt-1 text-xs">
                      <span className="text-slate-400">Add Tip:</span>
                      {[20, 50, 100].map((tip) => (
                        <button
                          key={tip}
                          type="button"
                          onClick={() => setTipAmount(tipAmount === tip ? 0 : tip)}
                          className={`px-2.5 py-1 rounded-lg border font-bold transition-all cursor-pointer ${
                            tipAmount === tip
                              ? 'bg-amber-100 border-amber-400 text-amber-900'
                              : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}
                        >
                          ₹{tip}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Reset CTA */}
                  <button
                    type="button"
                    onClick={handleReset}
                    className="w-full py-3 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Book Another Ride (नवीन बुकिंग सुरू करा)</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PANEL 2: DRIVER PARTNER APP VIEW                          */}
        {/* ========================================================= */}
        {(displayMode === 'SPLIT' || displayMode === 'DRIVER') && (
          <div className="bg-slate-950 text-white rounded-3xl border-2 border-slate-800 shadow-xl overflow-hidden flex flex-col min-h-[640px]">
            {/* Driver App Header */}
            <div className="bg-slate-900 px-5 py-3.5 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <div>
                  <span className="font-bold text-xs tracking-wider uppercase text-slate-200">
                    {language === 'mr' ? 'चालक ॲप (Driver Partner)' : 'Driver Partner Cockpit'}
                  </span>
                  <span className="text-[10px] text-emerald-400 block font-mono">
                    Online • {selectedVehicle.driverName}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 font-mono text-[11px] font-bold border border-slate-700">
                  Today: ₹1,420
                </span>
              </div>
            </div>

            {/* Driver Body Content */}
            <div className="flex-1 p-5 flex flex-col justify-between space-y-4">
              {/* Idle State: Driver Waiting for Requests */}
              {(currentStep === 'REQUEST_FORM' || currentStep === 'SEARCHING_DRIVERS' || currentStep === 'SHOW_OPTIONS') && (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-slate-800 text-emerald-400 border border-slate-700 flex items-center justify-center shadow-lg animate-pulse">
                    <Navigation className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      {language === 'mr' ? 'तुम्ही ऑनलाइन आहात' : "You're Online & Ready for Trips"}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 max-w-xs">
                      {language === 'mr'
                        ? 'दिंडोरी व नाशिक ग्रामीण भागात मागणी शोधत आहोत. शेतकऱ्याने बुकिंग करताच येथे बेल वाजेल.'
                        : 'Cruising near Dindori farm belt. When a farmer books a ride, the incoming job alert will chime here with 15s timer.'}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-left w-full max-w-xs space-y-1.5">
                    <div className="flex justify-between text-slate-400">
                      <span>Vehicle:</span>
                      <span className="text-white font-mono font-bold">{selectedVehicle.vehicleNumber}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Rating:</span>
                      <span className="text-amber-400 font-bold">★ {selectedVehicle.driverRating}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Acceptance Rate:</span>
                      <span className="text-emerald-400 font-bold">98%</span>
                    </div>
                  </div>

                  {currentStep === 'SHOW_OPTIONS' && (
                    <div className="text-[11px] text-emerald-400 bg-emerald-950/60 px-3 py-1.5 rounded-xl border border-emerald-800/60 animate-pulse">
                      Farmer is viewing vehicle options... Incoming request expected!
                    </div>
                  )}
                </div>
              )}

              {/* STEP 4: DRIVER INCOMING REQUEST (OLA/UBER RING ALERT!) */}
              {currentStep === 'DRIVER_INCOMING' && (
                <div className="flex-1 flex flex-col justify-between space-y-4 animate-in fade-in zoom-in-95 duration-200">
                  {/* Flashing Alert Header with Countdown Ring */}
                  <div className="text-center space-y-2">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-xs font-bold uppercase tracking-wider animate-pulse">
                      <Zap className="w-3.5 h-3.5 text-rose-400" />
                      Incoming Ride Request!
                    </div>

                    <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
                      <div className="absolute inset-0 rounded-full border-4 border-slate-700" />
                      <div
                        className="absolute inset-0 rounded-full border-4 border-emerald-400 border-t-transparent animate-spin"
                        style={{ animationDuration: '3s' }}
                      />
                      <span className="text-2xl font-black font-mono text-emerald-400">
                        {driverCountdown}s
                      </span>
                    </div>

                    <h2 className="text-xl font-bold font-serif text-white">
                      ₹{selectedVehicle.totalFare} Estimated Fare
                    </h2>
                    <span className="text-xs text-slate-400 block">48 km Trip • Cashless UPI</span>
                  </div>

                  {/* Route & Cargo Details Card */}
                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
                    <div className="flex items-center gap-2.5 text-emerald-400 font-semibold">
                      <MapPin className="w-4 h-4 shrink-0" />
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase block">Pickup (0.9 km away)</span>
                        <span className="text-white font-bold">{pickupLocation}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 text-blue-400 font-semibold">
                      <Navigation className="w-4 h-4 shrink-0" />
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase block">Drop Destination</span>
                        <span className="text-white font-bold">{dropLocation}</span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/80 flex items-center justify-between text-[11px]">
                      <span className="text-slate-300">Cargo: {loadWeightQuintals} Qtl {produceType}</span>
                      <span className="text-emerald-400 font-bold">Guaranteed Rate</span>
                    </div>
                  </div>

                  {/* Driver Accept / Decline Buttons (Like Uber) */}
                  <div className="grid grid-cols-3 gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleDriverDecline}
                      className="py-3 px-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1"
                    >
                      <X className="w-4 h-4 text-rose-400" />
                      <span>Decline</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDriverAccept}
                      className="col-span-2 py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black text-sm transition-all shadow-lg hover:shadow-emerald-500/20 cursor-pointer flex items-center justify-center gap-2 animate-bounce"
                    >
                      <Check className="w-5 h-5 stroke-[3]" />
                      <span>ACCEPT RIDE (स्वीकारा)</span>
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 5 & 6: DRIVER NAVIGATING TO FARMGATE & ENTERING OTP */}
              {(currentStep === 'DRIVER_ACCEPTED' || currentStep === 'DRIVER_ARRIVED') && (
                <div className="space-y-4 animate-in fade-in duration-300">
                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-bold text-emerald-400">
                        {currentStep === 'DRIVER_ACCEPTED' ? 'Navigate to Farmgate Pickup' : 'At Pickup Location'}
                      </span>
                      <span className="text-xs font-mono font-bold bg-slate-800 px-2 py-0.5 rounded text-white">
                        0.9 km
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white">{pickupLocation}</h3>
                    <p className="text-xs text-slate-400">Farmer: Ramesh Patil • Produce: {produceType}</p>
                  </div>

                  {/* State Action: Arrive or Enter OTP */}
                  {currentStep === 'DRIVER_ACCEPTED' ? (
                    <div className="text-center py-6 space-y-3">
                      <p className="text-xs text-slate-400">
                        Driving towards farmer's field under Google Turn-by-Turn directions...
                      </p>
                      <button
                        type="button"
                        onClick={handleDriverArrive}
                        className="py-3 px-5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-2 mx-auto"
                      >
                        <MapPin className="w-4 h-4" />
                        <span>Tap: I Have Arrived at Farmgate (पोहोचलो)</span>
                      </button>
                    </div>
                  ) : (
                    /* Step 6: Enter Customer Start OTP */
                    <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                      <div>
                        <label className="block text-xs font-bold text-emerald-400 mb-1">
                          {language === 'mr' ? 'शेतकऱ्याकडून ४-अंकी OTP टाका:' : 'Enter 4-Digit Customer Start OTP:'}
                        </label>
                        <p className="text-[11px] text-slate-400">
                          Ask farmer for the OTP displayed on their screen ({startOtp}).
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          maxLength={4}
                          placeholder="4829"
                          value={driverOtpInput}
                          onChange={(e) => {
                            setDriverOtpInput(e.target.value);
                            setOtpError(false);
                          }}
                          className={`flex-1 bg-slate-800 border rounded-xl px-4 py-3 text-center text-lg font-mono font-black tracking-widest text-white focus:outline-none ${
                            otpError ? 'border-rose-500 ring-2 ring-rose-500/20' : 'border-slate-700 focus:border-emerald-500'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setDriverOtpInput(startOtp)}
                          className="px-3 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-300 transition-colors cursor-pointer shrink-0"
                          title="Auto-fill OTP for test"
                        >
                          Fill ({startOtp})
                        </button>
                      </div>

                      {otpError && (
                        <span className="text-[11px] text-rose-400 block font-semibold">
                          Invalid OTP. Please check customer screen.
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={handleStartTripWithOtp}
                        className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black text-xs transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4 stroke-[3]" />
                        <span>VERIFY OTP & START TRIP (सहल सुरू करा)</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 7: DRIVER TRIP IN PROGRESS */}
              {currentStep === 'ON_TRIP' && (
                <div className="space-y-4 animate-in fade-in duration-300">
                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase text-emerald-400 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                        Driving to Destination
                      </span>
                      <span className="font-mono text-xs text-white font-bold">{remainingMinutes} mins</span>
                    </div>

                    <h3 className="text-base font-bold text-white">{dropLocation}</h3>

                    <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                      <div className="bg-slate-800/80 p-2.5 rounded-xl">
                        <span className="text-[10px] text-slate-400 block uppercase">Speed</span>
                        <span className="font-mono font-black text-emerald-400 text-sm">
                          {vehicleSpeedKmph} km/h
                        </span>
                      </div>
                      <div className="bg-slate-800/80 p-2.5 rounded-xl">
                        <span className="text-[10px] text-slate-400 block uppercase">Distance Remaining</span>
                        <span className="font-mono font-black text-white text-sm">
                          {distanceRemainingKm} km
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-center py-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTripProgress(100);
                        if (isSoundEnabled) soundManager.playSuccess();
                        setCurrentStep('RIDE_COMPLETED');
                      }}
                      className="w-full py-3.5 px-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>Complete Trip (पोहोचलो व शेतमाल खाली केला) →</span>
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 8: DRIVER TRIP COMPLETED */}
              {currentStep === 'RIDE_COMPLETED' && (
                <div className="flex-1 flex flex-col justify-between space-y-4 text-center animate-in fade-in zoom-in-95 duration-200">
                  <div className="space-y-2 pt-4">
                    <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-400/40 flex items-center justify-center mx-auto shadow-md">
                      <Check className="w-7 h-7 stroke-[3]" />
                    </div>
                    <h3 className="text-base font-bold text-white">
                      Trip Settled & Payout Credited!
                    </h3>
                    <div className="text-2xl font-black font-mono text-emerald-400">
                      + ₹{selectedVehicle.totalFare + tipAmount}
                    </div>
                    <span className="text-xs text-slate-400 block">
                      Added to Driver Wallet • Zero Commission
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-left space-y-2">
                    <div className="flex justify-between text-slate-400">
                      <span>Trip Distance:</span>
                      <span className="text-white font-mono">48.2 km</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Customer Rating:</span>
                      <span className="text-amber-400 font-bold">★ {userRating}.0</span>
                    </div>
                    {tipAmount > 0 && (
                      <div className="flex justify-between text-emerald-400 font-semibold">
                        <span>Customer Tip:</span>
                        <span>+ ₹{tipAmount}</span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black text-xs transition-all cursor-pointer"
                  >
                    Go Back Online for Next Trip
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
