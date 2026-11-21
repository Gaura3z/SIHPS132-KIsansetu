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
  /** Never returned by the API; used only during registration/login. */
  securityPin?: string;
}

export interface AggregationBatch {
  id: string;
  fpoId: string;
  fpoName: string;
  crop: ProduceCrop;
  grade: QualityGrade;
  totalQuantityQuintals: number;
  lotIds: string[];
  memberLots: Array<{ lotId: string; farmerId: string; farmerName: string; quantityQuintals: number }>;
  status: 'CREATED' | 'ALLOCATED' | 'DISPATCHED' | 'COMPLETED';
  createdAt: string;
}

export type ProduceCrop = 'Onion' | 'Tomato' | 'Soybean' | 'Cotton' | 'Pomegranate' | 'Wheat' | 'Gram/Chana' | 'Tur/Arhar';

export type QualityGrade = 'Grade A' | 'Grade B' | 'Grade C';

export interface ProduceLot {
  id: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  fpoId?: string;
  /** Explicit farmer consent is required before an FPO can pool a newly created lot. */
  fpoApprovalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
  fpoApprovalFpoId?: string;
  crop: ProduceCrop;
  variety: string;
  grade: QualityGrade;
  quantityQuintals: number;
  totalQuantityQuintals?: number;
  allocatedQuantityQuintals?: number;
  soldQuantityQuintals?: number;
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
  paymentTerms: 'Direct bank payment after delivery' | '50% dispatch + 50% delivery' | 'UPI after weighbridge receipt' | '100% Escrow on Verification' | '50% Dispatch + 50% Delivery' | 'Instant Direct UPI';
  minLotSizeQuintals?: number;
  maxForeignMatterPct?: number;
  minCaliberSizeMm?: number;
  certificationRequired?: string;
  packagingPreference?: string;
  deliveryMode?: 'EX_FARMGATE' | 'DELIVERED_TO_WAREHOUSE' | 'SHARED_FREIGHT';
  preferredDistricts?: string[];
  procurementNotes?: string;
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
  | 'PAYMENT_INITIATED'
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
    status: 'PENDING' | 'PAYMENT_CONFIRMED' | 'PAYMENT_INITIATED' | 'ESCROW_FUNDED' | 'RELEASED_TO_FARMER' | 'DISPUTED';
    /** Optional bank reference entered by the parties; never generated by KisanSetu. */
    bankTransferReference?: string;
    /** Legacy fields retained only for reading old records. New records do not populate them. */
    escrowAccountRef?: string;
    amountHeld?: number;
    updatedAt: string;
  };
  grievance?: {
    filedBy: 'FARMER' | 'BUYER';
    reason: string;
    description: string;
    status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED';
    filedAt: string;
  };
  farmerSignature?: {
    signed: boolean;
    timestamp?: string;
    signerName?: string;
  };
  buyerSignature?: {
    signed: boolean;
    timestamp?: string;
    signerName?: string;
    escrowFunded?: boolean;
    escrowRef?: string;
    amount?: number;
    paymentTermsConfirmed?: boolean;
  };
  logisticsBooking?: {
    providerId: string;
    providerName: string;
    vehicleType: string;
    ratePerKm: number;
    estimatedFreight: number;
    status: 'PENDING_ACCEPTANCE' | 'ACCEPTED' | 'REJECTED';
    requestedAt: string;
    vehicleNumber?: string;
    driverName?: string;
    driverPhone?: string;
  };
  weighbridgeReceipt?: {
    slipNumber: string;
    weighbridgeName: string;
    grossWeightKg: number;
    tareWeightKg: number;
    netWeightKg: number;
    verifiedAt: string;
    verifiedBy: string;
    approved: boolean;
  };
  settlementApproval?: {
    paymentInitiated?: {
      approved: boolean;
      approvedAt?: string;
      actorName?: string;
      bankReference?: string;
      notes?: string;
    };
    paymentReceived?: {
      approved: boolean;
      approvedAt?: string;
      actorName?: string;
      bankAccountRef?: string;
      notes?: string;
    };
    buyerReleased?: {
      approved: boolean;
      approvedAt?: string;
      actorName?: string;
      bankReference?: string;
      notes?: string;
    };
    farmerReceived?: {
      approved: boolean;
      approvedAt?: string;
      actorName?: string;
      bankAccountRef?: string;
      notes?: string;
    };
  };
  createdAt: string;
  updatedAt: string;
}

export type GrievanceCategory =
  | 'WEIGHBRIDGE_DISCREPANCY'
  | 'MOISTURE_ASSAY_DOWNGRADE'
  | 'TRANSIT_DAMAGE_SPOILAGE'
  | 'ESCROW_PAYMENT_DELAY'
  | 'UNAUTHORIZED_APMC_DEDUCTION';

export type GrievanceStatus = 'OPEN' | 'IN_CONCILIATION' | 'HEARING_SCHEDULED' | 'RESOLVED' | 'REJECTED';

export interface GrievanceCase {
  id: string;
  claimantUserId?: string;
  caseNumber: string;
  dealId?: string;
  dealNumber?: string;
  category: GrievanceCategory;
  title: string;
  claimantRole: 'FARMER' | 'BUYER' | 'FPO';
  claimantName: string;
  claimantPhone: string;
  respondentName: string;
  respondentOrg?: string;
  commodity?: string;
  quantityQuintals?: number;
  disputedAmount: number;
  description: string;
  evidence: {
    weighbridgeSlipNo?: string;
    assayLabReportNo?: string;
    photographicProof?: string;
    supportingDocName?: string;
  };
  status: GrievanceStatus;
  filedDate: string;
  assignedMediator?: {
    name: string;
    designation: string;
    jurisdiction: string;
  };
  resolution?: {
    rulingDate: string;
    orderSummary: string;
    settlementAmountToFarmer: number;
    settlementRefundToBuyer: number;
    penaltiesImposed?: string;
    arbitratorSignature: string;
  };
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
  warehouseCode?: string;
  name: string;
  type: 'MSWC_GOV_WAREHOUSE' | 'WDRA_COLD_STORAGE' | 'VENTILATED_ONION_CHAWL' | 'AGRI_LOGISTICS_PARK';
  district: string;
  region?: string;
  taluka?: string;
  address: string;
  coordinates: { lat: number; lng: number };
  totalCapacityQuintals: number;
  availableCapacityQuintals: number;
  totalCapacityMT?: number;
  vacantCapacityMT?: number;
  ratePerQtlPerMonth: number;
  minHoldingDays: number;
  temperatureControlled: boolean;
  insuranceCovered: boolean;
  pledgeLoanAvailable: boolean; // e-NWR warehouse receipt loan eligibility
  source?: 'MSWC' | 'WDRA_REGISTERED_FPO' | 'APMC_COMPLEX';
  sourceUrl?: string;
  sourceUpdatedAt?: string;
  syncedAt?: string;
  dataStatus?: 'LATEST_AVAILABLE' | 'OFFLINE_CACHE';
  contactPhone?: string;
  contactEmail?: string;
  tariffReference?: string;
}

export type StorageRequestStatus = 'REQUESTED' | 'UNDER_REVIEW' | 'CONFIRMED' | 'REJECTED' | 'CANCELLED';

export interface StorageBookingRequest {
  id: string; // KS-STOR-YYYY-XXXXX
  warehouseId: string;
  warehouseCode?: string;
  warehouseName: string;
  warehouseType: string;
  district: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  crop: string;
  quantityQuintals: number;
  depositDate: string;
  holdingDaysEstimated: number;
  monthlyTariffPerQtl: number;
  totalEstimatedRent: number;
  eligiblePledgeLoanAmount: number;
  status: StorageRequestStatus;
  statusNotes: string;
  sourceProvenance: {
    source: 'MSWC' | 'WDRA';
    sourceUpdatedAt: string;
    syncedAt: string;
  };
  createdAt: string;
  updatedAt: string;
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

export type TransportRequestStatus =
  | 'REQUESTED'
  | 'MATCHING'
  | 'DRIVER_SELECTED'
  | 'DRIVER_ACCEPTED'
  | 'BOOKING_CONFIRMED'
  | 'DRIVER_EN_ROUTE'
  | 'ARRIVED_AT_PICKUP'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'ARRIVED_AT_DESTINATION'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'CANCELLED';

export interface TransportDriverOption {
  id: string;
  driverName: string;
  driverPhone: string;
  providerName: string;
  vehicleType: VehicleType;
  vehicleNumber: string;
  vehicleModel: string;
  capacityQuintals: number;
  capacityText: string;
  serviceArea: string;
  currentLocationName?: string;
  coordinates?: { lat: number; lng: number };
  distanceToPickupKm: number;
  etaMinutes: number;
  ratePerKm: number;
  estimatedFreight: number;
  availabilityStatus: 'AVAILABLE' | 'ON_TRIP' | 'OFFLINE';
  rating: number;
  completedTrips: number;
  verifiedStatus: 'VERIFIED' | 'DEMO_VERIFIED' | 'PENDING' | 'REJECTED';
  badgeNote?: string;
}

export interface TransportBookingRequest {
  id: string; // KS-TR-YYYY-XXXXX
  dealId?: string;
  lotId?: string;
  driverId?: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  pickupLocation: {
    name: string;
    district: string;
    coordinates: { lat: number; lng: number };
  };
  deliveryLocation: {
    name: string;
    district: string;
    coordinates: { lat: number; lng: number };
  };
  commodity: ProduceCrop | string;
  quantityQuintals: number;
  selectedVehicleType: VehicleType;
  distanceKm: number;
  estimatedFreight: number;
  status: TransportRequestStatus;
  statusNotes?: string;
  assignedDriver?: TransportDriverOption;
  otpStart: string;
  otpDelivered?: string;
  createdAt: string;
  updatedAt: string;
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

export type DataRealityClassification =
  | 'REAL_LIVE_API_DATA'
  | 'REAL_DATABASE_DATA'
  | 'CALCULATED_BY_KISANSETU'
  | 'ESTIMATED'
  | 'SEEDED_DEMO_DATA'
  | 'SIMULATED_WORKFLOW'
  | 'HARDCODED'
  | 'UNAVAILABLE';

export interface TransportBreakdown {
  distanceKm: number;
  distanceCalculated: boolean;
  vehicleType: VehicleType;
  vehicleLabel: string;
  vehicleCapacityQuintals: number;
  ratePerKm: number;
  tripFreight: number;
  loadingUnloadingCharges: number;
  totalTransportCost: number;
  costPerQuintal: number;
  costPerKg: number;
  howCalculated: string;
  distanceDataSource: string;
  pricingSource: string;
}

export interface StorageBreakdown {
  warehouseName: string;
  holdingDays: number;
  monthlyTariffPerQtl: number;
  storageCostPerQtl: number;
  totalStorageCost: number;
  expectedBenchmarkPricePerQtl?: number;
  modelAssumptions?: string;
  capacityStatus: string;
}

export interface NetRealisationOption {
  id: string;
  channelType: 'DIRECT_BUYER' | 'APMC_MANDI' | 'FPO_AGGREGATION' | 'STORAGE_HOLD_30D';
  channelName: string;
  buyerOrMarketName: string;
  referenceEntityId?: string;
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
  explainableSignals?: { signal: string; impact: string; isPositive: boolean }[];
  dataFreshness: string;
  paymentCertainty: string;
  categoryTags?: string[];
  answers?: OptionFarmerAnswers;
  scoreBreakdown?: ScoreBreakdown;
  transportBreakdown?: TransportBreakdown;
  storageBreakdown?: StorageBreakdown;
  dataReality?: DataRealityClassification;
  demandQuantityQuintals?: number;
  isVerified?: boolean;
  transitRiskNote?: string;
  timeWindow?: string;
  originCoordinates?: { lat: number; lng: number; name?: string };
  destinationCoordinates?: { lat: number; lng: number; name?: string };
}

export interface DailyAgrometForecast {
  date: string;
  dayName: string;
  dateFormatted: string;
  maxTempC: number;
  minTempC: number;
  condition: string;
  weatherCode: number;
  precipitationRiskPct: number;
  precipitationMm: number;
  windSpeedKmh: number;
  harvestSuitability: 'OPTIMAL' | 'MODERATE' | 'UNFAVORABLE';
  harvestAdvisory: string;
  transportRisk: 'LOW' | 'MEDIUM' | 'HIGH';
  transportAdvisory: string;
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
  forecast?: DailyAgrometForecast[];
  harvestSummary?: string;
  transportSummary?: string;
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
