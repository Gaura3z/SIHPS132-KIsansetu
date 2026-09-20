import React from 'react';
import {
  TrendingUp,
  Scale,
  PackageCheck,
  FileCheck2,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';

interface StepConfig {
  stepNumber: number;
  stepMarathiNumber: string;
  tabId: string;
  relatedTabs: string[];
  titleMarathi: string;
  titleEnglish: string;
  tagline: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const FarmerJourneyStepper: React.FC = () => {
  const { activeTab, setActiveTab, setAssistantModalOpen, role } = useAuth();

  // Only display the farmer journey stepper when role is FARMER
  if (role !== 'FARMER') return null;

  const steps: StepConfig[] = [
    {
      stepNumber: 1,
      stepMarathiNumber: 'पायरी १',
      tabId: 'market',
      relatedTabs: ['market'],
      titleMarathi: 'आजचे बाजारभाव व हवामान',
      titleEnglish: "Today's Mandi & Weather",
      tagline: 'स्थानिक बाजारभाव, सरकारी हमीभाव (MSP) व पाऊस तपासा',
      icon: TrendingUp,
    },
    {
      stepNumber: 2,
      stepMarathiNumber: 'पायरी २',
      tabId: 'net-realisation',
      relatedTabs: ['net-realisation', 'recommendations'],
      titleMarathi: 'कुठे जास्त नफा मिळेल?',
      titleEnglish: 'Best Profit (Top 3)',
      tagline: 'खर्च, वाहतूक व कमिशन वजा जाता प्रत्यक्ष हातात येणारे पैसे',
      icon: Scale,
    },
    {
      stepNumber: 3,
      stepMarathiNumber: 'पायरी ३',
      tabId: 'lots',
      relatedTabs: ['lots', 'matches', 'offers'],
      titleMarathi: 'शेतमाल विक्री व खरेदीदार',
      titleEnglish: 'Sell Produce & Direct Buyers',
      tagline: 'आपला शेतमाल जोडा व थेट प्रमाणित खरेदीदारांशी जोडा',
      icon: PackageCheck,
    },
    {
      stepNumber: 4,
      stepMarathiNumber: 'पायरी ४',
      tabId: 'deals',
      relatedTabs: ['deals', 'transport', 'storage'],
      titleMarathi: 'सौदा, वाहतूक व बँक पेमेंट',
      titleEnglish: 'Deals, Delivery & Payment',
      tagline: 'सौदा पक्का करा, गाडी ट्रॅक करा व सुरक्षित बँक पेमेंट मिळवा',
      icon: FileCheck2,
    },
  ];

  // Determine current active step index (0 to 3)
  const currentStepIndex = steps.findIndex((s) => s.relatedTabs.includes(activeTab));
  const isKnownStep = currentStepIndex !== -1;
  const activeStep = isKnownStep ? steps[currentStepIndex] : null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs mb-6 space-y-4">
      {/* Header bar with Guidance & Voice Assistant */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
            ४
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 font-serif">
                शेतकरी विक्री मार्गदर्शक (Farmer Selling Journey)
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 hidden sm:inline-block">
                ४ सोप्या पायऱ्या
              </span>
            </div>
            <p className="text-xs text-slate-500">
              बाजारभावापासून थेट बँक खात्यात पैसे मिळेपर्यंतचा सोपा प्रवास
            </p>
          </div>
        </div>

        {/* Voice AI Help Trigger */}
        <button
          type="button"
          onClick={() => setAssistantModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition-all shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>काही अडचण आहे? बोला (Voice AI)</span>
        </button>
      </div>

      {/* 4 Interactive Progress Steps */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {steps.map((s, index) => {
          const isCurrent = s.relatedTabs.includes(activeTab);
          const isPassed = isKnownStep && currentStepIndex > index;
          const Icon = s.icon;

          return (
            <button
              key={s.tabId}
              type="button"
              onClick={() => setActiveTab(s.tabId)}
              className={`text-left p-3 rounded-xl border transition-all relative overflow-hidden group cursor-pointer ${
                isCurrent
                  ? 'bg-emerald-50/90 border-emerald-400 ring-2 ring-emerald-600/20 shadow-xs'
                  : isPassed
                  ? 'bg-slate-50/70 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/30'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
              }`}
            >
              {/* Step indicator pill */}
              <div className="flex items-center justify-between gap-1 mb-1.5">
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                    isCurrent
                      ? 'bg-emerald-700 text-white'
                      : isPassed
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {isPassed ? (
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                      {s.stepMarathiNumber}
                    </span>
                  ) : (
                    s.stepMarathiNumber
                  )}
                </span>

                <Icon
                  className={`w-4 h-4 ${
                    isCurrent ? 'text-emerald-700' : isPassed ? 'text-emerald-600' : 'text-slate-400'
                  }`}
                />
              </div>

              {/* Title in Marathi & English */}
              <div className="font-bold text-xs sm:text-[13px] text-slate-900 leading-snug line-clamp-1">
                {s.titleMarathi}
              </div>
              <div className="text-[10px] text-slate-500 font-medium mb-1 line-clamp-1">
                {s.titleEnglish}
              </div>

              {/* Tagline */}
              <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                {s.tagline}
              </p>

              {/* Current active indicator accent bar */}
              {isCurrent && (
                <div className="absolute bottom-0 inset-x-0 h-1 bg-emerald-600" />
              )}
            </button>
          );
        })}
      </div>

      {/* Dynamic Contextual Action Banner ("Next Step Guidance") */}
      {isKnownStep && (
        <div className="bg-slate-50 rounded-xl border border-slate-200/80 p-3 sm:px-4 sm:py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0 animate-pulse" />
            <span>
              <strong>सध्याची पायरी:</strong>{' '}
              {activeStep?.stepMarathiNumber} - {activeStep?.titleMarathi}
            </span>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            {currentStepIndex === 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('net-realisation')}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <span>पुढील पायरी २: कुठे जास्त नफा मिळेल ते बघा</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {currentStepIndex === 1 && (
              <button
                type="button"
                onClick={() => setActiveTab('lots')}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <span>पुढील पायरी ३: शेतमाल विक्री व खरेदीदार जोडा</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {currentStepIndex === 2 && (
              <button
                type="button"
                onClick={() => setActiveTab('deals')}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <span>पुढील पायरी ४: सौदा, गाडी व बँक पेमेंट तपासा</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {currentStepIndex === 3 && (
              <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                <span>सौदा व बँक पेमेंट खात्रीशीर सुरू आहे</span>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
