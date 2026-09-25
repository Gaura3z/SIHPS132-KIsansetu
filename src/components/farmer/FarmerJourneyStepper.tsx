import React, { useState } from 'react';
import {
  TrendingUp,
  Scale,
  PackageCheck,
  FileCheck2,
  Truck,
  ArrowRight,
  Sparkles,
  Check,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';

interface StepConfig {
  stepNumber: number;
  tabId: string;
  relatedTabs: string[];
  title: { en: string; mr: string };
  shortName: { en: string; mr: string };
  tagline: { en: string; mr: string };
  icon: React.ComponentType<{ className?: string }>;
}

export const FarmerJourneyStepper: React.FC = () => {
  const { activeTab, setActiveTab, setAssistantModalOpen, role } = useAuth();
  const { language, t, formatNumber } = useLanguage();
  const [showFullOverview, setShowFullOverview] = useState(false);

  if (role !== 'FARMER') return null;

  const steps: StepConfig[] = [
    {
      stepNumber: 1,
      tabId: 'market',
      relatedTabs: ['market'],
      title: {
        en: 'Step 1: Market Prices',
        mr: 'पायरी १: बाजारभाव व हवामान',
      },
      shortName: {
        en: 'Market Prices',
        mr: 'बाजारभाव',
      },
      tagline: {
        en: "Today's nearby prices and weather",
        mr: 'स्थानिक बाजारभाव, हमीभाव व पाऊस तपासा',
      },
      icon: TrendingUp,
    },
    {
      stepNumber: 2,
      tabId: 'net-realisation',
      relatedTabs: ['net-realisation', 'recommendations'],
      title: {
        en: 'Step 2: Best Selling Option',
        mr: 'पायरी २: निव्वळ नफा तुलना',
      },
      shortName: {
        en: 'Best Selling Option',
        mr: 'निव्वळ नफा',
      },
      tagline: {
        en: 'Compare what you may actually receive',
        mr: 'वाहतूक व खर्च वजा जाता हातात येणारे प्रत्यक्ष पैसे',
      },
      icon: Scale,
    },
    {
      stepNumber: 3,
      tabId: 'lots',
      relatedTabs: ['lots', 'matches', 'offers'],
      title: {
        en: 'Step 3: Find Buyers',
        mr: 'पायरी ३: शेतमाल व खरेदीदार',
      },
      shortName: {
        en: 'Find Buyers',
        mr: 'खरेदीदार',
      },
      tagline: {
        en: 'View matching buyer offers',
        mr: 'शेतमाल नोंदवा व थेट खरेदीदारांचे भाव मिळवा',
      },
      icon: PackageCheck,
    },
    {
      stepNumber: 4,
      tabId: 'deals',
      relatedTabs: ['deals', 'storage'],
      title: {
        en: 'Step 4: My Deal & Payment',
        mr: 'पायरी ४: सौदा, वाहतूक व बँक पेमेंट',
      },
      shortName: {
        en: 'My Deal & Payment',
        mr: 'सौदा व वाहतूक',
      },
      tagline: {
        en: 'Track your confirmed sale',
        mr: 'सौदा पक्का करा व थेट खात्यात १००% पेमेंट मिळवा',
      },
      icon: FileCheck2,
    },
    {
      stepNumber: 5,
      tabId: 'transport-hub',
      relatedTabs: ['transport-hub', 'transport'],
      title: {
        en: 'Step 5: Transport',
        mr: 'पायरी ५: वाहतूक पाठवणी',
      },
      shortName: {
        en: 'Transport',
        mr: 'वाहतूक',
      },
      tagline: {
        en: 'Track pickup and delivery',
        mr: 'वाहन नेमा, माल पाठवा व खरेदीदाराच्या आवारापर्यंत मागोवा घ्या',
      },
      icon: Truck,
    },
  ];

  const currentStepIndex = steps.findIndex((s) => s.relatedTabs.includes(activeTab));
  const activeStepIdx = currentStepIndex !== -1 ? currentStepIndex : 0;
  const currentStep = steps[activeStepIdx];
  const nextStep = activeStepIdx < steps.length - 1 ? steps[activeStepIdx + 1] : null;

  // Calculate animated progress bar percentage
  const progressPercent = Math.round((activeStepIdx / (steps.length - 1)) * 100);

  const getStepNumberDisplay = (n: number) => {
    if (language === 'mr') {
      const mrNum = ['०', '१', '२', '३', '४', '५'][n] || String(n);
      return mrNum;
    }
    return String(n);
  };

  return (
    <div className="workflow-stepper bg-white rounded-2xl border border-slate-200/90 p-3 sm:p-4 shadow-xs mb-5 transition-all">
      {/* Minimal Stepper Bar: Animated Numbered Circles */}
      <div className="flex flex-col gap-3">
        {/* Top Line: Progress Line + Step Circles + Assistant Trigger */}
        <div className="flex items-center justify-between gap-3">
          {/* Animated Connecting Stepper Track */}
          <div className="flex-1 relative flex items-center justify-between max-w-md sm:max-w-lg">
            {/* Background connecting track */}
            <div className="absolute left-3 right-3 top-1/2 -translate-y-1/2 h-1 bg-slate-100 rounded-full z-0" />
            
            {/* Active filled connecting track */}
            <div
              className="absolute left-3 top-1/2 -translate-y-1/2 h-1 bg-emerald-500 rounded-full z-0 transition-all duration-500 ease-out"
              style={{ width: `calc(${progressPercent}% * 0.94)` }}
            />

            {/* Interactive workflow circles */}
            {steps.map((s, index) => {
              const isCurrent = index === activeStepIdx;
              const isPassed = index < activeStepIdx;
              const Icon = s.icon;

              return (
                <button
                  key={s.tabId}
                  type="button"
                  onClick={() => setActiveTab(s.tabId)}
                  className={`relative z-10 flex items-center justify-center transition-all duration-300 group cursor-pointer focus:outline-hidden ${
                    isCurrent
                      ? 'w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-600 text-white ring-4 ring-emerald-100 shadow-md scale-105'
                      : isPassed
                      ? 'w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-700 text-white hover:bg-emerald-800'
                      : 'w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white text-slate-400 border-2 border-slate-200 hover:border-slate-300'
                  }`}
                  title={`${s.title[language] || s.title.en}`}
                >
                  {isPassed ? (
                    <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
                  ) : (
                    <span className="text-xs sm:text-sm font-bold">
                      {getStepNumberDisplay(s.stepNumber)}
                    </span>
                  )}

                  {/* Pulsing indicator on active step circle */}
                  {isCurrent && (
                    <span className="absolute -inset-1 rounded-full border border-emerald-400 animate-ping opacity-40 pointer-events-none" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick Voice Assistant Pill */}
          <button
            type="button"
            onClick={() => setAssistantModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition-all shrink-0 cursor-pointer shadow-2xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
            <span className="hidden sm:inline">{t.voiceAiCallout}</span>
            <span className="sm:hidden">AI</span>
          </button>
        </div>

        {/* Current Active Step & Next Step Indicator (Backend heavy, frontend minimal) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
          {/* Active Step Information */}
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold text-[11px] shrink-0">
              {language === 'mr' ? `पायरी ${getStepNumberDisplay(currentStep.stepNumber)}/५` : `Step ${currentStep.stepNumber} of 5`}
            </span>
            <span className="step-title font-bold text-slate-800 text-xs sm:text-sm truncate">
              {currentStep.title[language] || currentStep.title.en}
            </span>
            <span className="text-slate-400 hidden md:inline">•</span>
            <span className="text-slate-500 hidden md:inline text-[11px] truncate max-w-sm">
              {currentStep.tagline[language] || currentStep.tagline.en}
            </span>
          </div>

          {/* Right Action: Next Step Button or Completed */}
          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            {nextStep ? (
              <button
                type="button"
                onClick={() => setActiveTab(nextStep.tabId)}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors shadow-2xs cursor-pointer group"
              >
                <span>
                  {language === 'mr' ? 'पुढील पायरी' : 'Next Step'}: {nextStep.shortName[language] || nextStep.shortName.en}
                </span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab('market')}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors cursor-pointer"
              >
                <span>{language === 'mr' ? 'पुन्हा सुरुवात करा' : 'Start from Step 1'}</span>
              </button>
            )}

            {/* Toggle Full Overview Button */}
            <button
              type="button"
              onClick={() => setShowFullOverview(!showFullOverview)}
              className="p-1 text-slate-400 hover:text-slate-700 rounded-md transition-colors cursor-pointer"
              title={showFullOverview ? 'Hide all steps' : 'View all 5 steps'}
            >
              {showFullOverview ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Collapsible full workflow grid */}
        {showFullOverview && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 pt-2 border-t border-slate-100 animate-in fade-in slide-in-from-top-1 duration-200">
            {steps.map((s, index) => {
              const isCurrent = index === activeStepIdx;
              const isPassed = index < activeStepIdx;
              const Icon = s.icon;

              return (
                <button
                  key={s.tabId}
                  type="button"
                  onClick={() => setActiveTab(s.tabId)}
                  className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-emerald-50/80 border-emerald-400 ring-2 ring-emerald-500/20'
                      : isPassed
                      ? 'bg-slate-50 border-slate-200 hover:border-emerald-300'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs ${
                        isCurrent
                          ? 'bg-emerald-600 text-white'
                          : isPassed
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-bold text-xs text-slate-900 truncate">
                      {s.shortName[language] || s.shortName.en}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-2">
                    {s.tagline[language] || s.tagline.en}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
