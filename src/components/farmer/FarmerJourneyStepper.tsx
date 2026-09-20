import React from 'react';
import {
  TrendingUp,
  Scale,
  PackageCheck,
  FileCheck2,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';

interface StepConfig {
  stepNumber: number;
  tabId: string;
  relatedTabs: string[];
  title: { en: string; mr: string };
  tagline: { en: string; mr: string };
  icon: React.ComponentType<{ className?: string }>;
}

export const FarmerJourneyStepper: React.FC = () => {
  const { activeTab, setActiveTab, setAssistantModalOpen, role } = useAuth();
  const { language, t, formatNumber } = useLanguage();

  if (role !== 'FARMER') return null;

  const steps: StepConfig[] = [
    {
      stepNumber: 1,
      tabId: 'market',
      relatedTabs: ['market'],
      title: {
        en: '1. Market Rates & Weather',
        mr: '१. बाजारभाव व हवामान',
      },
      tagline: {
        en: 'Live APMC mandi arrivals, MSP benchmark & weather',
        mr: 'स्थानिक बाजारभाव, शासकीय हमीभाव (MSP) व पाऊस तपासा',
      },
      icon: TrendingUp,
    },
    {
      stepNumber: 2,
      tabId: 'net-realisation',
      relatedTabs: ['net-realisation', 'recommendations'],
      title: {
        en: '2. Net Profit Comparison',
        mr: '२. कुठे जास्त नफा?',
      },
      tagline: {
        en: 'Deduct freight, cess & commission to find true take-home pay',
        mr: 'खर्च, वाहतूक व कमिशन वजा जाता प्रत्यक्ष हातात येणारे पैसे',
      },
      icon: Scale,
    },
    {
      stepNumber: 3,
      tabId: 'lots',
      relatedTabs: ['lots', 'matches', 'offers'],
      title: {
        en: '3. Produce & Direct Buyers',
        mr: '३. शेतमाल विक्री व खरेदीदार',
      },
      tagline: {
        en: 'Declare harvest lot, algorithmic matching & review offers',
        mr: 'आपला शेतमाल जोडा, खरेदीदार शोधा व आलेले भाव तपासा',
      },
      icon: PackageCheck,
    },
    {
      stepNumber: 4,
      tabId: 'deals',
      relatedTabs: ['deals', 'transport', 'storage'],
      title: {
        en: '4. Deals, Delivery & Payment',
        mr: '४. सौदा, वाहतूक व बँक पेमेंट',
      },
      tagline: {
        en: 'Lock contract, live truck tracking & 100% escrow bank payout',
        mr: 'सौदा पक्का करा, गाडी ट्रॅक करा व सुरक्षित बँक पेमेंट मिळवा',
      },
      icon: FileCheck2,
    },
  ];

  const currentStepIndex = steps.findIndex((s) => s.relatedTabs.includes(activeTab));
  const isKnownStep = currentStepIndex !== -1;
  const activeStep = isKnownStep ? steps[currentStepIndex] : null;

  const getStepNumberDisplay = (n: number) => {
    if (language === 'mr') {
      const mrNum = ['०', '१', '२', '३', '४'][n] || String(n);
      return `पायरी ${mrNum}`;
    }
    return `Step ${n}`;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs mb-6 space-y-4">
      {/* Header bar with Guidance & Voice Assistant */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
            {formatNumber(4)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 font-serif">
                {t.stepperHeader}
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 hidden sm:inline-block">
                {t.stepperBadge}
              </span>
            </div>
            <p className="text-xs text-slate-500">{t.stepperSub}</p>
          </div>
        </div>

        {/* Voice AI Help Trigger */}
        <button
          type="button"
          onClick={() => setAssistantModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition-all shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>{t.voiceAiCallout}</span>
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
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {getStepNumberDisplay(s.stepNumber)}
                </span>

                <div className="flex items-center gap-1 text-[10px]">
                  {isCurrent && (
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                      {t.currentStepPill}
                    </span>
                  )}
                  {isPassed && (
                    <span className="text-emerald-700 font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      {t.completedStepPill}
                    </span>
                  )}
                </div>
              </div>

              {/* Title & Tagline in Selected Language */}
              <div className="space-y-1">
                <div className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 transition-colors flex items-center justify-between">
                  <span>{s.title[language]}</span>
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isCurrent
                        ? 'text-emerald-700'
                        : isPassed
                        ? 'text-emerald-600'
                        : 'text-slate-400 group-hover:text-emerald-600'
                    }`}
                  />
                </div>
                <p className="text-[11px] text-slate-500 leading-snug line-clamp-2">
                  {s.tagline[language]}
                </p>
              </div>

              {/* Active step bottom progress accent */}
              {isCurrent && (
                <div className="absolute bottom-0 inset-x-0 h-1 bg-emerald-600" />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Stage Contextual Navigation Strip */}
      {activeStep && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs text-slate-600 bg-slate-50/80 rounded-xl px-3 py-2 border border-slate-100">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800">
              {getStepNumberDisplay(activeStep.stepNumber)}:
            </span>
            <span className="text-slate-700">{activeStep.title[language]}</span>
            <span className="text-slate-400 hidden md:inline">•</span>
            <span className="text-slate-500 text-[11px] hidden md:inline">
              {activeStep.tagline[language]}
            </span>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            {currentStepIndex > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab(steps[currentStepIndex - 1].tabId)}
                className="px-2.5 py-1 text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer"
              >
                ← {t.backBtn}
              </button>
            )}

            {currentStepIndex < steps.length - 1 && (
              <button
                type="button"
                onClick={() => setActiveTab(steps[currentStepIndex + 1].tabId)}
                className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-[11px] font-bold transition-colors shadow-2xs cursor-pointer"
              >
                <span>{getStepNumberDisplay(steps[currentStepIndex + 1].stepNumber)}: {t.nextBtn}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
