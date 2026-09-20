// KisanSetu Data Models & Enums

export type UserRole = 'FARMER' | 'FPO' | 'BUYER' | 'LOGISTICS' | 'ADMIN';

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email?: string;
  role: UserRole;
  district: string;
  state: string;
  villageOrCity?: string;
  coordinates: { lat: number; lng: number };
  verified: boolean;
  verificationDocType?: string; // e.g. '7/12 Extract', 'FSSAI License', 'GSTIN', 'MSCS Registration'
  verificationDocId?: string;
  rating?: number;
  fpoName?: string;
  businessName?: string;
  avatar?: string;
}

export type ProduceCrop = 'Onion' | 'Tomato' | 'Soybean' | 'Cotton' | 'Pomegranate' | 'Wheat' | 'Gram/Chana' | 'Tur/Arhar';

export type QualityGrade = 'Grade A' | 'Grade B' | 'Grade C';

export interface ProduceLot {
  id: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  fpoId?: string;
  crop: ProduceCrop;
  variety: string;
  grade: QualityGrade;
  quantityQuintals: number;
  expectedPricePerQtl: number;
  harvestDate: string;
  moisturePercentage: number;
  packagingType: 'Gunny Bags (50kg)' | 'Plastic Crates' | 'Leno Mesh Bags' | 'Bulk Loose';
  storageLocationType: 'On-Farm Chawl' | 'MSWC Warehouse' | 'Cold Storage' | 'Field Yard';
  storageFacilityName?: string;
  district: string;
  taluka: string;
  village: string;
  coordinates: { lat: number; lng: number };
  qualityReport?: {
    assayedBy: string;
    assayDate: string;
    moisture: number;
    foreignMatterPct: number;
    sizeUniformityPct: number;
    defectsPct: number;
    passedGrade: QualityGrade;
  };
  status: 'AVAILABLE' | 'MATCHED' | 'OFFER_RECEIVED' | 'IN_DEAL' | 'SOLD';
  createdAt: string;
}

export interface BuyerDemand {
  id: string;
  buyerId: string;
  buyerName: string;
  buyerOrganization: string;
  buyerType: 'Processor' | 'Retail Chain' | 'Exporter' | 'Bulk Trader';
  verifiedGst: string;
  crop: ProduceCrop;
  variety: string;
  minGrade: QualityGrade;
  maxMoisturePct: number;
  quantityRequiredQuintals: number;
  quantityFulfilledQuintals: number;
  targetPricePerQtl: number;
  deliveryLocation: {
    name: string;
    district: string;
    state: string;
    coordinates: { lat: number; lng: number };
  };
  maxDistanceKm: number;
  requiredByDate: string;
  paymentTerms: '100% Escrow on Verification' | '50% Dispatch + 50% Delivery' | 'Instant Direct UPI';
  status: 'ACTIVE' | 'PARTIALLY_FULFILLED' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
}

export interface MatchResult {
  id: string;
  lotId: string;
  demandId: string;
  farmerId: string;
  buyerId: string;
  buyerName: string;
  buyerOrg: string;
  crop: ProduceCrop;
  variety: string;
  lotQuantity: number;
  demandQuantity: number;
  buyerTargetPrice: number;
  farmerExpectedPrice: number;
  distanceKm: number;
  estimatedTransitHours: number;
  hardConstraintPassed: boolean;
  score: number; // 0-100
  scoreBreakdown: {
    priceAlignment: number; // 0-40
    proximityScore: number;  // 0-25
    gradeMatchScore: number; // 0-20
    buyerTrustScore: number; // 0-15
  };
  reasons: string[];
  eligibilityNotes: string;
  originCoordinates?: { lat: number; lng: number; name?: string };
  destinationCoordinates?: { lat: number; lng: number; name?: string };
}

export type OfferStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COUNTERED' | 'EXPIRED';

export interface DealOffer {
  id: string;
  lotId: string;
  demandId?: string;
  farmerId: string;
  farmerName: string;
  buyerId: string;
  buyerName: string;
  buyerOrg: string;
  crop: ProduceCrop;
  variety: string;
  grade: QualityGrade;
  quantityQuintals: number;
  offeredPricePerQtl: number;
  totalGrossAmount: number;
  transportPaidBy: 'BUYER' | 'SELLER' | 'SHARED_50_50';
  pickupLocation: {
    name: string;
    coordinates: { lat: number; lng: number };
  };
  deliveryLocation: {
    name: string;
    coordinates: { lat: number; lng: number };
  };
  distanceKm: number;
  estimatedFreight: number;
  netRealisationToFarmerPerQtl: number;
  paymentTerms: string;
  notes?: string;
  status: OfferStatus;
  createdAt: string;
  expiresAt: string;
  counterOffer?: {
    proposedBy: 'FARMER' | 'BUYER';
    pricePerQtl: number;
    quantityQuintals: number;
    notes: string;
    timestamp: string;
  };
}

export type DealLifecycleState =
  | 'OFFER_ACCEPTED'
  | 'PHYSICAL_VERIFICATION'
  | 'VERIFICATION_PASSED'
  | 'DEAL_CONFIRMED'
  | 'LOGISTICS_COORDINATED'
  | 'DISPATCHED'
  | 'PAYMENT_ESCROW_INITIATED'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'DISPUTED';

export interface TransactionDeal {
  id: string;
  dealNumber: string;
  lotId: string;
  offerId: string;
  farmerId: string;
  farmerName: string;
  buyerId: string;
  buyerName: string;
  buyerOrg: string;
  crop: ProduceCrop;
  variety: string;
  grade: QualityGrade;
  agreedQuantityQuintals: number;
  agreedPricePerQtl: number;
  totalDealAmount: number;
  currentState: DealLifecycleState;
  stateHistory: {
    state: DealLifecycleState;
    timestamp: string;
    actor: string;
    notes?: string;
  }[];
  verificationReport?: {
    inspectorName: string;
    inspectorDesignation: string;
    inspectionDate: string;
    moisturePct: number;
    foreignMatterPct: number;
    passedGrade: QualityGrade;
    passed: boolean;
    certificateNumber: string;
  };
  logistics?: {
    jobId: string;
    transporterName: string;
    vehicleType: 'MINI_PICKUP' | 'PICKUP' | 'SMALL_TRUCK' | 'LARGE_TRUCK';
    vehicleNumber: string;
    driverPhone: string;
    pickupTime?: string;
    deliveryEta?: string;
    distanceKm: number;
    freightAmount: number;
    pickupLocation: { lat: number; lng: number; name: string };
    deliveryLocation: { lat: number; lng: number; name: string };
    currentStatus: 'DISPATCH_PENDING' | 'IN_TRANSIT' | 'DELIVERED';
  };
  payment: {
    status: 'PENDING' | 'ESCROW_FUNDED' | 'RELEASED_TO_FARMER' | 'DISPUTED';
    escrowAccountRef: string;
    amountHeld: number;
    updatedAt: string;
  };
  grievance?: {
    filedBy: 'FARMER' | 'BUYER';
    reason: string;
    description: string;
    status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED';
    filedAt: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface MandiObservation {
  id: string;
  state: string;
  district: string;
  marketName: string;
  commodity: ProduceCrop;
  variety: string;
  grade: QualityGrade;
  arrivalDate: string;
  minPrice: number; // ₹/Qtl
  maxPrice: number; // ₹/Qtl
  modalPrice: number; // ₹/Qtl
  arrivalsQuintals: number;
  provenance: {
    source: string;
    reportedOn: string;
    isRealTime: false; // Must strictly never be called real-time
    reliability: 'OFFICIAL_GOV_AGMARKNET';
  };
}

export interface PriceTrendPoint {
  date: string;
  modalPrice: number;
  minPrice: number;
  maxPrice: number;
  arrivals: number;
}

export interface MarketTrendAnalysis {
  commodity: ProduceCrop;
  marketName: string;
  trendDirection: 'RISING' | 'FALLING' | 'STABLE' | 'INSUFFICIENT_DATA';
  percentageChange7Days: number;
  historicalPoints: PriceTrendPoint[];
  observationSummary: string;
  dataFreshnessDate: string;
}

export interface MspInformation {
  commodity: ProduceCrop;
  effectiveYear: string;
  ratePerQtl: number;
  statutoryCategory: 'STATUTORY_MSP_CACP' | 'PSS_PROCUREMENT_FLOOR_BUFFER';
  categoryLabel: string;
  notifyingAgency: string;
  procurementStatus: string;
  legalNote: string;
}

export interface StorageFacility {
  id: string;
  name: string;
  type: 'MSWC_GOV_WAREHOUSE' | 'WDRA_COLD_STORAGE' | 'VENTILATED_ONION_CHAWL' | 'AGRI_LOGISTICS_PARK';
  district: string;
  address: string;
  coordinates: { lat: number; lng: number };
  totalCapacityQuintals: number;
  availableCapacityQuintals: number;
  ratePerQtlPerMonth: number;
  minHoldingDays: number;
  temperatureControlled: boolean;
  insuranceCovered: boolean;
  pledgeLoanAvailable: boolean; // e-NWR warehouse receipt loan
}

export type VehicleType = 'MINI_PICKUP' | 'PICKUP' | 'SMALL_TRUCK' | 'LARGE_TRUCK';

export interface VehicleConfig {
  type: VehicleType;
  label: string;
  capacityQuintals: number;
  ratePerKm: number; // KisanSetu configured rates: 15, 20, 25, 35
  suitableFor: string;
}

export interface TransportRouteCalculation {
  origin: { name: string; lat: number; lng: number };
  destination: { name: string; lat: number; lng: number };
  distanceKm: number;
  durationMinutes: number;
  routePolyline?: string;
  vehicleType: VehicleType;
  vehicleRatePerKm: number;
  calculatedFreight: number;
  distanceDataSource: 'Google Routes API' | 'Haversine Geographic Route with Terrain Road Factor';
  pricingSource: 'KisanSetu Configured Vehicle Rates (Not Google Pricing)';
}

export type RecommendationCategory =
  | 'ALL'
  | 'HIGHEST_NET'
  | 'BEST_BUYER'
  | 'LOWEST_FREIGHT'
  | 'STRONG_DEMAND'
  | 'CLOSEST'
  | 'IMMEDIATE'
  | 'STORAGE_WAIT';

export interface OptionFarmerAnswers {
  where: string;
  who: string;
  howMuchGrossPerQtl: number;
  why: string;
  whatWillIGetNetPerQtl: number;
  whatWillItCostDeductionsPerQtl: number;
  totalNetPayout: number;
  howFarKm: number;
  transitHours: number;
  howCertain: string;
}

export interface ScoreBreakdown {
  netRealisationScore: number; // up to 45 pts
  transportScore: number; // up to 20 pts
  demandScore: number; // up to 15 pts
  buyerTrustScore: number; // up to 10 pts
  qualityScore: number; // up to 10 pts
}

export interface NetRealisationOption {
  id: string;
  channelType: 'DIRECT_BUYER' | 'APMC_MANDI' | 'FPO_AGGREGATION' | 'STORAGE_HOLD_30D';
  channelName: string;
  buyerOrMarketName: string;
  locationName: string;
  distanceKm: number;
  grossPricePerQtl: number;
  totalGrossValue: number;
  deductions: {
    transportCostPerQtl: number;
    totalTransportCost: number;
    storageCostPerQtl: number;
    totalStorageCost: number;
    mandiCessAndHandlingPerQtl: number; // 1.05% APMC cess + loading
    totalMandiCessAndHandling: number;
    commissionOrPlatformFeePerQtl: number;
    totalFees: number;
  };
  netRealisationPerQtl: number;
  totalNetRealisation: number;
  rank: number;
  recommended: boolean;
  score: number;
  reasons: string[];
  dataFreshness: string;
  paymentCertainty: string;
  categoryTags?: string[];
  answers?: OptionFarmerAnswers;
  scoreBreakdown?: ScoreBreakdown;
  demandQuantityQuintals?: number;
  isVerified?: boolean;
  transitRiskNote?: string;
  timeWindow?: string;
  originCoordinates?: { lat: number; lng: number; name?: string };
  destinationCoordinates?: { lat: number; lng: number; name?: string };
}

export interface WeatherCondition {
  location: string;
  district: string;
  temperatureC: number;
  feelsLikeC: number;
  condition: string;
  precipitationRiskPct: number;
  humidityPct: number;
  windSpeedKmh: number;
  agrometAdvisory: string;
  dataSource: string;
  observationTime: string;
  isRealData: boolean;
}

export interface FarmerAssistantExtraction {
  crop?: ProduceCrop;
  quantityQuintals?: number;
  district?: string;
  timeWindowDays?: number;
  requiresStorage?: boolean;
  missingFields: string[];
  intent: 'SELL_PRODUCE' | 'PRICE_INQUIRY' | 'STORAGE_INQUIRY' | 'BUYER_SEARCH' | 'GENERAL_HELP';
  clarificationQuestion?: string;
  isReadyForPipeline: boolean;
  usedFallbackParser: boolean;
}

export interface DiagnosticsHealth {
  status: 'HEALTHY' | 'DEGRADED' | 'MAINTENANCE';
  agmarknetSync: {
    lastSyncTimestamp: string;
    recordsProcessed: number;
    syncStatus: 'UP_TO_DATE' | 'DELAYED';
    dataFreshnessNote: string;
  };
  googleServices: {
    routesApi: 'OPERATIONAL' | 'RATE_LIMITED' | 'FALLBACK';
    weatherApi: 'OPERATIONAL' | 'FALLBACK_AGROMET';
    geminiAssistant: 'OPERATIONAL' | 'FALLBACK_REGEX_ACTIVE';
  };
  activeEscrowTransactions: number;
  pendingVerifications: number;
  systemUptimeHours: number;
}
