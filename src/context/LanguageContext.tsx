import React, { createContext, useContext, useEffect, useState } from 'react';

export type AppLanguage = 'mr' | 'en';

export interface Translations {
  // Brand & TopBar
  appName: string;
  appTagline: string;
  sihBadge: string;
  rainLabel: string;
  voiceAssistantBtn: string;
  voiceAssistantSub: string;
  switchPersona: string;
  activePersona: string;
  rbacNotice: string;
  selectDistrict: string;

  // Navigation & Stepper
  homeTab: string;
  sellingStepsHeader: string;
  toolsHeader: string;
  stepperHeader: string;
  stepperSub: string;
  stepperBadge: string;
  voiceAiCallout: string;
  currentStepPill: string;
  completedStepPill: string;
  upcomingStepPill: string;

  // Step 1: Market Rates
  step1Number: string;
  step1Title: string;
  step1Tagline: string;
  step1Desc: string;
  step1NextCallout: string;
  step1NextBtn: string;

  // Step 2: Net Realisation
  step2Number: string;
  step2Title: string;
  step2Tagline: string;
  step2Desc: string;
  step2NextCallout: string;
  step2NextBtn: string;

  // Step 3: Lots & Direct Buyers
  step3Number: string;
  step3Title: string;
  step3Tagline: string;
  step3Desc: string;
  tabMyLots: string;
  tabBuyerMatches: string;
  tabOffers: string;
  step3NextCallout: string;
  step3NextBtn: string;

  // Step 4: Deals & Escrow Payment
  step4Number: string;
  step4Title: string;
  step4Tagline: string;
  step4Desc: string;
  step4SafetyTitle: string;
  step4SafetyDesc: string;

  // Tools Navigation
  toolFreight: string;
  toolWarehouse: string;
  toolProfile: string;

  // Dashboard Summary
  welcomeGreeting: string;
  farmerSubtitle: string;
  activeLotsCard: string;
  pendingOffersCard: string;
  escrowSecuredCard: string;
  bestRecCard: string;
  topRecommendationBanner: string;
  quickActionTitle: string;
  newLotBtn: string;
  findBuyersBtn: string;
  checkMandiBtn: string;
  calculateProfitBtn: string;

  // Warehouse / Storage
  warehouseTitle: string;
  warehouseBadge: string;
  warehouseDesc: string;
  calculatorTitle: string;
  calculatorBadge: string;
  holdingDurationLabel: string;
  holdingQtyLabel: string;
  storageCostLabel: string;
  storageGainLabel: string;
  storageSurplusLabel: string;
  storageTariffNote: string;
  netPocketNote: string;
  bookSpaceBtn: string;
  capacityLabel: string;
  availableLabel: string;
  tempControlLabel: string;
  bankLoanLabel: string;
  insuranceLabel: string;
  liveDataStatus: string;
  liveDataDesc: string;
  bookModalTitle: string;
  bookModalSubtitle: string;
  farmerNameLabel: string;
  contactNumberLabel: string;
  cropToStoreLabel: string;
  depositDateLabel: string;
  confirmBookingBtn: string;
  bookingSuccessTitle: string;
  bookingSuccessDesc: string;

  // General Actions
  backBtn: string;
  nextBtn: string;
  closeBtn: string;
  cancelBtn: string;
  submitBtn: string;
  loading: string;
  verified: string;
}

const translations: Record<AppLanguage, Translations> = {
  en: {
    // Brand & TopBar
    appName: 'KisanSetu',
    appTagline: 'Strengthening Market Linkages & Transparent Price Discovery for Farmers',
    sihBadge: 'SIH 2026 • PS SIH26132',
    rainLabel: 'Rain Risk',
    voiceAssistantBtn: 'Farmer Friend AI',
    voiceAssistantSub: 'Voice Assistant',
    switchPersona: 'Switch Persona (5 RBAC Roles)',
    activePersona: 'Active',
    rbacNotice: 'Role permissions verified against KisanSetu RBAC security rules',
    selectDistrict: 'Select District',

    // Navigation & Stepper
    homeTab: 'Dashboard Home',
    sellingStepsHeader: '4 Selling Steps',
    toolsHeader: 'Additional Tools',
    stepperHeader: 'Farmer Selling Workflow',
    stepperSub: 'From transparent market rates to guaranteed escrow bank settlement',
    stepperBadge: '4 Easy Steps',
    voiceAiCallout: 'Need help? Speak now',
    currentStepPill: 'Current Step',
    completedStepPill: 'Completed',
    upcomingStepPill: 'Next',

    // Step 1: Market Rates
    step1Number: 'Step 1',
    step1Title: "Today's Mandi Rates & Weather",
    step1Tagline: 'Track real APMC arrivals, MSP benchmark, and localized weather',
    step1Desc: 'Real-time arrival trends and prices across Maharashtra APMC mandis.',
    step1NextCallout: 'Now calculate your true take-home earnings in Step 2 after transport and mandi deductions.',
    step1NextBtn: 'Proceed to Step 2: Net Profit Comparison',

    // Step 2: Net Realisation
    step2Number: 'Step 2',
    step2Title: 'Where Do You Get the Best Profit?',
    step2Tagline: 'Deterministic net payout after deducting freight, commission, and loading fees',
    step2Desc: 'Side-by-side comparison of Mandi vs Direct Corporate vs FPO Pooling.',
    step2NextCallout: 'Ready to sell? Declare your harvest lot in Step 3 to match with verified buyers.',
    step2NextBtn: 'Proceed to Step 3: Sell Produce & Direct Buyers',

    // Step 3: Lots & Direct Buyers
    step3Number: 'Step 3',
    step3Title: 'Sell Produce & Direct Buyers',
    step3Tagline: 'Declare your crop lot, get algorithmic buyer matches, and review offers',
    step3Desc: 'Unified produce management, algorithmic matching, and direct negotiations.',
    tabMyLots: '1. My Produce Lots',
    tabBuyerMatches: '2. Buyer Discovery & Matching',
    tabOffers: '3. Negotiation Offers Received',
    step3NextCallout: 'Received an offer you like? Confirm the deal in Step 4 for escrow-backed settlement.',
    step3NextBtn: 'Proceed to Step 4: Deals & Bank Payment',

    // Step 4: Deals & Escrow Payment
    step4Number: 'Step 4',
    step4Title: 'Deals, Transport & Bank Payment',
    step4Tagline: 'Lock verified contracts, track freight trucks, and receive 100% escrow payouts',
    step4Desc: '6-stage digital transaction tracker from contract signing to final disbursement.',
    step4SafetyTitle: '100% Guaranteed Escrow Settlement',
    step4SafetyDesc: 'Buyer funds are locked in ICICI Bank escrow before dispatch. Funds disburse straight to your bank account upon weighbridge verification.',

    // Tools Navigation
    toolFreight: 'Freight Calculator',
    toolWarehouse: 'Warehouses & Pledge Loans',
    toolProfile: '7/12 Land Record & Profile',

    // Dashboard Summary
    welcomeGreeting: 'Welcome,',
    farmerSubtitle: 'Transparent market linkages, verified buyer discovery, and guaranteed escrow bank payment.',
    activeLotsCard: 'Active Harvest Lots',
    pendingOffersCard: 'Pending Purchase Offers',
    escrowSecuredCard: 'Secured in Bank Escrow',
    bestRecCard: 'Best Payout Recommendation',
    topRecommendationBanner: 'Recommended Selling Channel',
    quickActionTitle: 'Quick Farmer Actions',
    newLotBtn: 'Declare New Lot',
    findBuyersBtn: 'Find Direct Buyers',
    checkMandiBtn: 'Check Mandi Rates',
    calculateProfitBtn: 'Calculate Net Profit',

    // Warehouse / Storage
    warehouseTitle: 'Scientific Storage & MSWC Warehousing',
    warehouseBadge: 'MSWC & WDRA Public Directory',
    warehouseDesc: 'Accredited post-harvest warehousing directory with negotiable warehouse receipts (e-NWR) eligible for bank pledge finance.',
    calculatorTitle: 'Storage Holding Decision Calculator',
    calculatorBadge: 'Price Surge Modeling',
    holdingDurationLabel: 'Holding Duration',
    holdingQtyLabel: 'Produce Quantity (Quintals)',
    storageCostLabel: 'Total Storage Rent',
    storageGainLabel: 'Expected Price Surge',
    storageSurplusLabel: 'Estimated Net Surplus in Pocket',
    storageTariffNote: 'Standard tariff per quintal per month',
    netPocketNote: 'Net profit gain after deducting all warehouse storage rent',
    bookSpaceBtn: 'Request Storage Space',
    capacityLabel: 'Total Capacity',
    availableLabel: 'Latest Vacant Space',
    tempControlLabel: 'Temperature Control',
    bankLoanLabel: 'Pledge Loan',
    insuranceLabel: 'Warehouse Insurance',
    liveDataStatus: 'Latest Available MSWC Data',
    liveDataDesc: 'Connected to Maharashtra State Warehousing Corporation public directory snapshot with published source timestamp and vacant capacity.',
    bookModalTitle: 'Submit Storage Space Request',
    bookModalSubtitle: 'Create a KisanSetu Storage Request ID with e-NWR receipt eligibility and bank pledge financing.',
    farmerNameLabel: 'Farmer Name',
    contactNumberLabel: 'Contact Phone Number',
    cropToStoreLabel: 'Crop & Variety',
    depositDateLabel: 'Intended Delivery Date',
    confirmBookingBtn: 'Submit Storage Request',
    bookingSuccessTitle: 'KisanSetu Storage Request Created!',
    bookingSuccessDesc: 'Your electronic storage request has been registered under review. Physical inspection and intake will be coordinated with the warehouse.',

    // General Actions
    backBtn: 'Back',
    nextBtn: 'Next',
    closeBtn: 'Close',
    cancelBtn: 'Cancel',
    submitBtn: 'Submit',
    loading: 'Loading data...',
    verified: 'Verified',
  },
  mr: {
    // Brand & TopBar
    appName: 'किसानसेतु',
    appTagline: 'शेतकऱ्यांसाठी थेट बाजारपेठ, पारदर्शक भाव आणि खात्रीशीर बँक पेमेंट',
    sihBadge: 'स्मार्ट इंडिया हॅकाथॉन २०२६ • PS SIH26132',
    rainLabel: 'पाऊस शक्यता',
    voiceAssistantBtn: 'शेतकरी मित्र AI',
    voiceAssistantSub: 'ध्वनी सहाय्यक',
    switchPersona: 'वापरकर्ता भूमिका बदला (५ RBAC भूमिका)',
    activePersona: 'सक्रिय',
    rbacNotice: 'किसानसेतु सुरक्षा व अधिकृतता नियमांनुसार प्रमाणित',
    selectDistrict: 'जिल्हा निवडा',

    // Navigation & Stepper
    homeTab: 'मुख्य पृष्ठ',
    sellingStepsHeader: '४ विक्री पायऱ्या',
    toolsHeader: 'इतर साधने',
    stepperHeader: 'शेतकरी विक्री मार्गदर्शक',
    stepperSub: 'बाजारभावापासून थेट बँक खात्यात पैसे मिळेपर्यंतचा सुलभ प्रवास',
    stepperBadge: '४ सोप्या पायऱ्या',
    voiceAiCallout: 'काही अडचण आहे? बोला',
    currentStepPill: 'चालू पायरी',
    completedStepPill: 'पूर्ण झाली',
    upcomingStepPill: 'पुढील',

    // Step 1: Market Rates
    step1Number: 'पायरी १',
    step1Title: 'आजचे बाजारभाव व हवामान',
    step1Tagline: 'महाराष्ट्र बाजार समित्यांचे थेट भाव, हमीभाव (MSP) व पाऊस तपासा',
    step1Desc: 'महाराष्ट्रातील सर्व बाजार समित्यांमधील आवक, किमान व कमाल दरांची खरी माहिती.',
    step1NextCallout: 'आता पायरी २ वर जाऊन वाहतूक व खर्च वजा जाता हातात किती निव्वळ नफा उरतो ते तपासा.',
    step1NextBtn: 'पायरी २ वर जा: निव्वळ नफा तुलना',

    // Step 2: Net Realisation
    step2Number: 'पायरी २',
    step2Title: 'कुठे जास्त नफा मिळेल?',
    step2Tagline: 'वाहतूक, हमाली व अडत वजा जाता प्रत्यक्ष खिशात किती पैसे मिळतील?',
    step2Desc: 'बाजार समिती, थेट खरेदीदार आणि शेतकरी उत्पादक कंपनी (FPO) यांची थेट नफा तुलना.',
    step2NextCallout: 'सर्वोत्तम नफा निवडला? आता पायरी ३ वर आपला शेतमाल नोंदवा आणि थेट खरेदीदारांशी जोडा.',
    step2NextBtn: 'पायरी ३ वर जा: शेतमाल विक्री व खरेदीदार',

    // Step 3: Lots & Direct Buyers
    step3Number: 'पायरी ३',
    step3Title: 'शेतमाल विक्री व खरेदीदार',
    step3Tagline: 'आपला शेतमाल जोडा, थेट खरेदीदार शोधा आणि आलेले भाव तपासा',
    step3Desc: 'शेतमाल लॉट नोंदणी, खरेदीदार शोध आणि थेट भाव वाटाघाटी एकाच ठिकाणी.',
    tabMyLots: '१. माझा शेतमाल',
    tabBuyerMatches: '२. खरेदीदार शोध व जुळवणी',
    tabOffers: '३. आलेले खरेदी प्रस्ताव',
    step3NextCallout: 'खरेदीदाराचा भाव पसंत पडला? सौदा पक्का करण्यासाठी आणि पेमेंट सुरक्षित करण्यासाठी पायरी ४ वर जा.',
    step3NextBtn: 'पायरी ४ वर जा: सौदा, वाहतूक व बँक पेमेंट',

    // Step 4: Deals & Escrow Payment
    step4Number: 'पायरी ४',
    step4Title: 'सौदा, वाहतूक व बँक पेमेंट',
    step4Tagline: 'सौदा पक्का करा, गाडी ट्रॅक करा आणि १००% सुरक्षित बँक पेमेंट मिळवा',
    step4Desc: 'करार मंजुरीपासून ते थेट बँक खात्यात पैसे जमा होईपर्यंत ६ टप्प्यांचा व्यवहार ट्रॅकर.',
    step4SafetyTitle: '१००% सुरक्षित एस्क्रो बँक पेमेंट',
    step4SafetyDesc: 'गाडी भरण्यापूर्वी खरेदीदाराचे पैसे ICICI एस्क्रो खात्यात सुरक्षित जमा होतात. वजनकाटा पडताळणी होताच पैसे थेट तुमच्या बँक खात्यात जमा होतात.',

    // Tools Navigation
    toolFreight: 'वाहतूक खर्च (गुगल नकाशे)',
    toolWarehouse: 'वैज्ञानिक वखार व तारण कर्ज',
    toolProfile: '७/१२ जमीन खाते व केवायसी',

    // Dashboard Summary
    welcomeGreeting: 'सस्नेह नमस्कार,',
    farmerSubtitle: 'थेट बाजारपेठ, प्रमाणित खरेदीदार, पारदर्शक भाव आणि सुरक्षित बँक पेमेंट.',
    activeLotsCard: 'विक्रीसाठी उपलब्ध शेतमाल',
    pendingOffersCard: 'आलेले खरेदी प्रस्ताव',
    escrowSecuredCard: 'एस्क्रो खात्यात सुरक्षित रक्कम',
    bestRecCard: 'सर्वोत्तम नफ्याची शिफारस',
    topRecommendationBanner: 'सर्वाधिक नफा देणारा विक्री पर्याय',
    quickActionTitle: 'शेतकऱ्यांसाठी जलद कृती',
    newLotBtn: 'नवीन शेतमाल जोडा',
    findBuyersBtn: 'थेट खरेदीदार शोधा',
    checkMandiBtn: 'बाजारभाव तपासा',
    calculateProfitBtn: 'नफा तुलना करा',

    // Warehouse / Storage
    warehouseTitle: 'शासकीय वखार महामंडळ (MSWC) साठवणूक',
    warehouseBadge: 'MSWC व WDRA सार्वजनिक निर्देशिका',
    warehouseDesc: 'महाराष्ट्र राज्य वखार महामंडळ मान्यताप्राप्त गोदामे, इलेक्ट्रॉनिक वखार पावती (e-NWR) व बँक तारण कर्ज सुविधा.',
    calculatorTitle: 'साठवणूक नफा निर्णय गणक',
    calculatorBadge: 'भाववाढ अंदाज मॉडेल',
    holdingDurationLabel: 'साठवणूक कालावधी',
    holdingQtyLabel: 'शेतमाल प्रमाण (क्विंटल)',
    storageCostLabel: 'एकूण साठवणूक भाडे',
    storageGainLabel: 'अपेक्षित हंगामी भाववाढ',
    storageSurplusLabel: 'खिशात राहणारा निव्वळ जास्तीचा नफा',
    storageTariffNote: 'प्रति क्विंटल प्रति महिना शासकीय दर',
    netPocketNote: 'सर्व गोदामाचे भाडे वजा जाऊन थेट मिळणारा अतिरिक्त निव्वळ नफा',
    bookSpaceBtn: 'साठवणूक जागेसाठी विनंती करा',
    capacityLabel: 'एकूण क्षमता',
    availableLabel: 'उपलब्ध रिक्त जागा',
    tempControlLabel: 'तापमान नियंत्रण',
    bankLoanLabel: 'तारण कर्ज',
    insuranceLabel: 'गोदाम विमा',
    liveDataStatus: 'MSWC कडील उपलब्ध नवीनतम माहिती',
    liveDataDesc: 'महाराष्ट्र राज्य वखार महामंडळाच्या सार्वजनिक निर्देशिकेशी जोडलेले, स्रोत अपडेट वेळ व रिक्त जागेसह शेतापासून थेट गुगल नकाशा अंतर.',
    bookModalTitle: 'साठवणूक जागेसाठी विनंती नोंदवा',
    bookModalSubtitle: 'KisanSetu साठवणूक विनंती आयडी (Storage Request ID) सह e-NWR व बँक तारण कर्जासाठी प्रक्रिया सुरू करा.',
    farmerNameLabel: 'शेतकऱ्याचे नाव',
    contactNumberLabel: 'संपर्क मोबाईल नंबर',
    cropToStoreLabel: 'शेतमाल व जात',
    depositDateLabel: 'गोदामात माल आणण्याची तारीख',
    confirmBookingBtn: 'विनंती दाखल करा',
    bookingSuccessTitle: 'KisanSetu साठवणूक विनंती यशस्वीरीत्या नोंदवली!',
    bookingSuccessDesc: 'आपली साठवणूक विनंती पडताळणी अंतर्गत (UNDER_REVIEW) नोंदवली गेली आहे. वखार व्यवस्थापकांशी जागेच्या निश्चितीसाठी संपर्क साधला जाईल.',

    // General Actions
    backBtn: 'मागे जा',
    nextBtn: 'पुढे जा',
    closeBtn: 'बंद करा',
    cancelBtn: 'रद्द करा',
    submitBtn: 'जतन करा',
    loading: 'माहिती लोड होत आहे...',
    verified: 'प्रमाणित',
  },
};

interface LanguageContextType {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: Translations;
  formatNumber: (num: number | string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<AppLanguage>(() => {
    const saved = localStorage.getItem('kisansetu_language');
    return saved === 'mr' || saved === 'en' ? saved : 'mr'; // Default to Marathi for Maharashtra farmers, with clean instant toggle
  });

  const setLanguage = (lang: AppLanguage) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('kisansetu_language', lang);
    } catch (e) {
      // ignore
    }
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const toDevanagariNumerals = (val: number | string): string => {
    if (language !== 'mr') return String(val);
    const devanagariDigits = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
    return String(val).replace(/[0-9]/g, (w) => devanagariDigits[+w]);
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t: translations[language],
        formatNumber: toDevanagariNumerals,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within a LanguageProvider');
  return ctx;
};
