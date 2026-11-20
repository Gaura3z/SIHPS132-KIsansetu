import { relations } from 'drizzle-orm';
import {
  integer,
  jsonb,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

// ----------------------------------------------------
// 1. USERS TABLE
// ----------------------------------------------------
export const users = pgTable('users', {
  id: text('id').primaryKey(),
  uid: text('uid').unique(),
  role: text('role').notNull(), // 'FARMER' | 'FPO' | 'BUYER' | 'LOGISTICS' | 'ADMIN'
  name: text('name').notNull(),
  phone: text('phone'),
  email: text('email'),
  district: text('district'),
  taluka: text('taluka'),
  villageOrCity: text('village_or_city'),
  businessName: text('business_name'),
  verificationDocId: text('verification_doc_id'),
  fpoName: text('fpo_name'),
  fpoDesignation: text('fpo_designation'),
  coordinates: jsonb('coordinates').$type<{ lat: number; lng: number }>(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// ----------------------------------------------------
// 2. FARMER PROFILES TABLE
// ----------------------------------------------------
export const farmerProfiles = pgTable('farmer_profiles', {
  id: serial('id').primaryKey(),
  userId: text('user_id').references(() => users.id).notNull().unique(),
  kisanCreditCardNo: text('kisan_credit_card_no'),
  landHoldingAcres: numeric('land_holding_acres'),
  irrigationType: text('irrigation_type'),
  primaryCrops: jsonb('primary_crops').$type<string[]>(),
  fpoMember: text('fpo_member'),
  bankAccountLast4: text('bank_account_last4'),
  ifscCode: text('ifsc_code'),
  createdAt: timestamp('created_at').defaultNow(),
});

// ----------------------------------------------------
// 3. FPO DIRECTORY TABLE
// ----------------------------------------------------
export const fpos = pgTable('fpos', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  registrationNo: text('registration_no'),
  district: text('district').notNull(),
  taluka: text('taluka'),
  contactPerson: text('contact_person'),
  phone: text('phone'),
  memberFarmerCount: integer('member_farmer_count').default(500),
  aggregationCenter: text('aggregation_center'),
  lat: numeric('lat'),
  lng: numeric('lng'),
  premiumBonusPerQtl: numeric('premium_bonus_per_qtl').default('100'),
  transportRatePerQtl: numeric('transport_rate_per_qtl').default('25'),
  adminFeePct: numeric('admin_fee_pct').default('0.02'),
  createdAt: timestamp('created_at').defaultNow(),
});

// ----------------------------------------------------
// 3B. FPO AGGREGATION BATCHES
// ----------------------------------------------------
export const aggregationBatches = pgTable('aggregation_batches', {
  id: text('id').primaryKey(),
  fpoId: text('fpo_id').references(() => users.id).notNull(),
  fpoName: text('fpo_name').notNull(),
  crop: text('crop').notNull(),
  grade: text('grade').notNull(),
  totalQuantityQuintals: numeric('total_quantity_quintals').notNull(),
  lotIds: jsonb('lot_ids').$type<string[]>().notNull(),
  memberLots: jsonb('member_lots').$type<Array<{ lotId: string; farmerId: string; farmerName: string; quantityQuintals: number }>>().notNull(),
  status: text('status').default('ALLOCATED').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// ----------------------------------------------------
// 4. BUYER PROFILES TABLE
// ----------------------------------------------------
export const buyerProfiles = pgTable('buyer_profiles', {
  id: serial('id').primaryKey(),
  userId: text('user_id').references(() => users.id).notNull().unique(),
  companyName: text('company_name').notNull(),
  businessType: text('business_type'), // 'Processor' | 'Exporter' | 'Retail' | 'Wholesale'
  gstin: text('gstin'),
  apmcLicenseNo: text('apmc_license_no'),
  creditRating: text('credit_rating').default('AA+'),
  verifiedStatus: text('verified_status').default('VERIFIED'),
  createdAt: timestamp('created_at').defaultNow(),
});

// ----------------------------------------------------
// 5. PRODUCE LOTS TABLE (Core Inventory with Locking)
// ----------------------------------------------------
export const produceLots = pgTable('produce_lots', {
  id: text('id').primaryKey(),
  farmerId: text('farmer_id').references(() => users.id).notNull(),
  farmerName: text('farmer_name').notNull(),
  farmerPhone: text('farmer_phone'),
  fpoId: text('fpo_id'),
  fpoApprovalStatus: text('fpo_approval_status'),
  fpoApprovalFpoId: text('fpo_approval_fpo_id'),
  crop: text('crop').notNull(),
  variety: text('variety').notNull(),
  grade: text('grade').notNull(), // 'Grade A' | 'Grade B' | 'Grade C'
  initialQuantityQuintals: numeric('initial_quantity_quintals').notNull(),
  availableQuantityQuintals: numeric('available_quantity_quintals').notNull(),
  allocatedQuantityQuintals: numeric('allocated_quantity_quintals').default('0').notNull(),
  soldQuantityQuintals: numeric('sold_quantity_quintals').default('0').notNull(),
  expectedPricePerQtl: numeric('expected_price_per_qtl').notNull(),
  harvestDate: text('harvest_date'),
  moisturePercentage: numeric('moisture_percentage'),
  packagingType: text('packaging_type'),
  storageLocationType: text('storage_location_type'),
  storageFacilityName: text('storage_facility_name'),
  district: text('district').notNull(),
  taluka: text('taluka'),
  village: text('village'),
  coordinates: jsonb('coordinates').$type<{ lat: number; lng: number }>(),
  qualityReport: jsonb('quality_report'),
  status: text('status').default('AVAILABLE').notNull(), // 'AVAILABLE' | 'OFFER_RECEIVED' | 'MATCHED' | 'IN_DEAL' | 'SOLD'
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// ----------------------------------------------------
// 6. LOT COMPONENTS TABLE (Physical Breakdown)
// ----------------------------------------------------
export const lotComponents = pgTable('lot_components', {
  id: serial('id').primaryKey(),
  lotId: text('lot_id').references(() => produceLots.id, { onDelete: 'cascade' }).notNull(),
  batchCode: text('batch_code').notNull(),
  quantityQuintals: numeric('quantity_quintals').notNull(),
  bagCount: integer('bag_count'),
  moisturePct: numeric('moisture_pct'),
  foreignMatterPct: numeric('foreign_matter_pct'),
  grade: text('grade'),
  samplingDate: text('sampling_date'),
});

// ----------------------------------------------------
// 7. BUYER DEMANDS TABLE
// ----------------------------------------------------
export const buyerDemands = pgTable('buyer_demands', {
  id: text('id').primaryKey(),
  buyerId: text('buyer_id').references(() => users.id).notNull(),
  buyerName: text('buyer_name').notNull(),
  buyerOrganization: text('buyer_organization').notNull(),
  buyerType: text('buyer_type'),
  verifiedGst: text('verified_gst'),
  crop: text('crop').notNull(),
  variety: text('variety').notNull(),
  minGrade: text('min_grade').notNull(),
  maxMoisturePct: numeric('max_moisture_pct'),
  quantityRequiredQuintals: numeric('quantity_required_quintals').notNull(),
  quantityFulfilledQuintals: numeric('quantity_fulfilled_quintals').default('0').notNull(),
  targetPricePerQtl: numeric('target_price_per_qtl').notNull(),
  deliveryLocation: jsonb('delivery_location').$type<{
    name: string;
    district: string;
    state: string;
    coordinates?: { lat: number; lng: number };
  }>(),
  maxDistanceKm: numeric('max_distance_km').default('250'),
  requiredByDate: text('required_by_date'),
  paymentTerms: text('payment_terms').default('100% Escrow on Verification'),
  deliveryMode: text('delivery_mode').default('EX_FARMGATE'),
  status: text('status').default('ACTIVE').notNull(), // 'ACTIVE' | 'FULFILLED' | 'CLOSED'
  createdAt: timestamp('created_at').defaultNow(),
});

// ----------------------------------------------------
// 8. OFFERS TABLE (Negotiation Stage)
// ----------------------------------------------------
export const offers = pgTable('offers', {
  id: text('id').primaryKey(),
  lotId: text('lot_id').references(() => produceLots.id).notNull(),
  demandId: text('demand_id'),
  farmerId: text('farmer_id').references(() => users.id).notNull(),
  farmerName: text('farmer_name').notNull(),
  buyerId: text('buyer_id').references(() => users.id).notNull(),
  buyerName: text('buyer_name').notNull(),
  buyerOrg: text('buyer_org'),
  crop: text('crop').notNull(),
  variety: text('variety'),
  grade: text('grade'),
  requestedQuantityQuintals: numeric('requested_quantity_quintals').notNull(),
  offeredPricePerQtl: numeric('offered_price_per_qtl').notNull(),
  totalGrossAmount: numeric('total_gross_amount').notNull(),
  transportPaidBy: text('transport_paid_by').default('BUYER'), // 'BUYER' | 'FARMER'
  pickupLocation: jsonb('pickup_location').$type<{ name: string; coordinates?: { lat: number; lng: number } }>(),
  deliveryLocation: jsonb('delivery_location').$type<{ name: string; coordinates?: { lat: number; lng: number } }>(),
  distanceKm: numeric('distance_km'),
  estimatedFreight: numeric('estimated_freight'),
  netRealisationToFarmerPerQtl: numeric('net_realisation_to_farmer_per_qtl'),
  paymentTerms: text('payment_terms'),
  notes: text('notes'),
  status: text('status').default('PENDING').notNull(), // 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED'
  createdAt: timestamp('created_at').defaultNow(),
  expiresAt: timestamp('expires_at'),
});

// ----------------------------------------------------
// 9. DEALS TABLE (Lifecycle State Machine)
// ----------------------------------------------------
export const deals = pgTable('deals', {
  id: text('id').primaryKey(),
  dealNumber: text('deal_number').notNull().unique(),
  lotId: text('lot_id').references(() => produceLots.id).notNull(),
  offerId: text('offer_id'),
  farmerId: text('farmer_id').references(() => users.id).notNull(),
  farmerName: text('farmer_name').notNull(),
  buyerId: text('buyer_id').references(() => users.id).notNull(),
  buyerName: text('buyer_name').notNull(),
  buyerOrg: text('buyer_org'),
  crop: text('crop').notNull(),
  variety: text('variety'),
  grade: text('grade'),
  allocatedQuantityQuintals: numeric('allocated_quantity_quintals').notNull(),
  finalVerifiedQuantityQuintals: numeric('final_verified_quantity_quintals'),
  agreedPricePerQtl: numeric('agreed_price_per_qtl').notNull(),
  totalDealAmount: numeric('total_deal_amount').notNull(),
  currentState: text('current_state').notNull(),
  paymentStatus: text('payment_status').default('PENDING').notNull(), // 'PENDING' | 'ESCROW_FUNDED' | 'RELEASED_TO_FARMER' | 'DISPUTED'
  escrowAccountRef: text('escrow_account_ref'),
  amountHeld: numeric('amount_held').default('0'),
  verificationReport: jsonb('verification_report'),
  logistics: jsonb('logistics'),
  logisticsBooking: jsonb('logistics_booking'),
  weighbridgeReceipt: jsonb('weighbridge_receipt'),
  settlementApproval: jsonb('settlement_approval'),
  farmerSignature: jsonb('farmer_signature'),
  buyerSignature: jsonb('buyer_signature'),
  grievance: jsonb('grievance'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// ----------------------------------------------------
// 10. DEAL STATUS HISTORY (Immutable Audit Trail)
// ----------------------------------------------------
export const dealStatusHistory = pgTable('deal_status_history', {
  id: serial('id').primaryKey(),
  dealId: text('deal_id').references(() => deals.id, { onDelete: 'cascade' }).notNull(),
  state: text('state').notNull(),
  actor: text('actor').notNull(),
  notes: text('notes'),
  payload: jsonb('payload'),
  createdAt: timestamp('created_at').defaultNow(),
});

// ----------------------------------------------------
// 11. PHYSICAL VERIFICATIONS
// ----------------------------------------------------
export const physicalVerifications = pgTable('physical_verifications', {
  id: text('id').primaryKey(),
  dealId: text('deal_id').references(() => deals.id).notNull(),
  lotId: text('lot_id').references(() => produceLots.id).notNull(),
  verifierName: text('verifier_name').notNull(),
  verifierDesignation: text('verifier_designation'),
  verificationDate: text('verification_date').notNull(),
  sampleTestedBags: integer('sample_tested_bags'),
  verifiedQuantityQuintals: numeric('verified_quantity_quintals').notNull(),
  measuredMoisturePct: numeric('measured_moisture_pct'),
  foreignMatterPct: numeric('foreign_matter_pct'),
  passedGrade: text('passed_grade').notNull(),
  status: text('status').notNull(), // 'PASSED' | 'FAILED' | 'CONDITIONAL_APPROVAL'
  notes: text('notes'),
  evidencePhotoUrl: text('evidence_photo_url'),
  createdAt: timestamp('created_at').defaultNow(),
});

// ----------------------------------------------------
// 12. LOGISTICS TABLE
// ----------------------------------------------------
export const logistics = pgTable('logistics', {
  id: text('id').primaryKey(),
  dealId: text('deal_id').references(() => deals.id).notNull(),
  transporterId: text('transporter_id'),
  transporterName: text('transporter_name').notNull(),
  transporterPhone: text('transporter_phone'),
  vehicleType: text('vehicle_type').notNull(),
  vehicleNumber: text('vehicle_number').notNull(),
  driverName: text('driver_name').notNull(),
  driverPhone: text('driver_phone').notNull(),
  pickupLocation: jsonb('pickup_location'),
  dropLocation: jsonb('drop_location'),
  distanceKm: numeric('distance_km').notNull(),
  estimatedFreight: numeric('estimated_freight').notNull(),
  status: text('status').default('ASSIGNED').notNull(),
  gpsTrackingUrl: text('gps_tracking_url'),
  dispatchedAt: timestamp('dispatched_at'),
  deliveredAt: timestamp('delivered_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

// ----------------------------------------------------
// 13. STORAGE REQUESTS (MSWC / WDRA)
// ----------------------------------------------------
export const storageRequests = pgTable('storage_requests', {
  id: text('id').primaryKey(),
  warehouseId: text('warehouse_id').notNull(),
  warehouseCode: text('warehouse_code'),
  warehouseName: text('warehouse_name').notNull(),
  warehouseType: text('warehouse_type').notNull(),
  district: text('district').notNull(),
  farmerId: text('farmer_id').references(() => users.id).notNull(),
  farmerName: text('farmer_name').notNull(),
  farmerPhone: text('farmer_phone'),
  crop: text('crop').notNull(),
  quantityQuintals: numeric('quantity_quintals').notNull(),
  depositDate: text('deposit_date').notNull(),
  holdingDaysEstimated: integer('holding_days_estimated').notNull(),
  monthlyTariffPerQtl: numeric('monthly_tariff_per_qtl').notNull(),
  totalEstimatedRent: numeric('total_estimated_rent').notNull(),
  eligiblePledgeLoanAmount: numeric('eligible_pledge_loan_amount'),
  status: text('status').default('REQUESTED').notNull(),
  statusNotes: text('status_notes'),
  sourceProvenance: jsonb('source_provenance'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// ----------------------------------------------------
// 14. GRIEVANCES & DISPUTES
// ----------------------------------------------------
export const grievances = pgTable('grievances', {
  claimantUserId: text('claimant_user_id'),
  id: text('id').primaryKey(),
  caseNumber: text('case_number').notNull().unique(),
  dealId: text('deal_id'),
  dealNumber: text('deal_number'),
  category: text('category').notNull(),
  title: text('title').notNull(),
  claimantRole: text('claimant_role').notNull(),
  claimantName: text('claimant_name').notNull(),
  claimantPhone: text('claimant_phone'),
  respondentName: text('respondent_name').notNull(),
  respondentOrg: text('respondent_org'),
  commodity: text('commodity'),
  quantityQuintals: numeric('quantity_quintals'),
  disputedAmount: numeric('disputed_amount').notNull(),
  description: text('description').notNull(),
  evidence: jsonb('evidence'),
  status: text('status').default('OPEN').notNull(),
  filedDate: text('filed_date').notNull(),
  assignedMediator: jsonb('assigned_mediator'),
  resolution: jsonb('resolution'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const transportBookings = pgTable('transport_bookings', {
  id: text('id').primaryKey(),
  farmerId: text('farmer_id').notNull(),
  logisticsUserId: text('logistics_user_id'),
  dealId: text('deal_id'),
  status: text('status').notNull(),
  bookingData: jsonb('booking_data').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// ----------------------------------------------------
// 15. TRANSACTION RECORDS (Atomic Inventory Ledger)
// ----------------------------------------------------
export const transactionRecords = pgTable('transaction_records', {
  id: text('id').primaryKey(),
  dealId: text('deal_id').references(() => deals.id),
  lotId: text('lot_id').references(() => produceLots.id).notNull(),
  transactionType: text('transaction_type').notNull(), // 'QUANTITY_ALLOCATED' | 'QUANTITY_RELEASED' | 'DEAL_COMPLETED' | 'ESCROW_FUNDED' | 'ESCROW_SETTLED'
  quantityChangeQuintals: numeric('quantity_change_quintals').notNull(),
  remainingLotQuantityQuintals: numeric('remaining_lot_quantity_quintals').notNull(),
  amount: numeric('amount'),
  initiatedBy: text('initiated_by').notNull(),
  description: text('description').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// ----------------------------------------------------
// 16. RECOMMENDATION SNAPSHOTS
// ----------------------------------------------------
export const recommendationSnapshots = pgTable('recommendation_snapshots', {
  id: serial('id').primaryKey(),
  lotId: text('lot_id').references(() => produceLots.id).notNull(),
  crop: text('crop').notNull(),
  quantityQuintals: numeric('quantity_quintals').notNull(),
  optionsSnapshot: jsonb('options_snapshot').notNull(),
  topRecommendation: jsonb('top_recommendation'),
  createdAt: timestamp('created_at').defaultNow(),
});

// ----------------------------------------------------
// RELATIONS
// ----------------------------------------------------
export const usersRelations = relations(users, ({ many, one }) => ({
  farmerProfile: one(farmerProfiles, {
    fields: [users.id],
    references: [farmerProfiles.userId],
  }),
  buyerProfile: one(buyerProfiles, {
    fields: [users.id],
    references: [buyerProfiles.userId],
  }),
  lots: many(produceLots),
  demands: many(buyerDemands),
  offersAsBuyer: many(offers, { relationName: 'buyerOffers' }),
  dealsAsBuyer: many(deals, { relationName: 'buyerDeals' }),
  dealsAsFarmer: many(deals, { relationName: 'farmerDeals' }),
}));

export const produceLotsRelations = relations(produceLots, ({ one, many }) => ({
  farmer: one(users, {
    fields: [produceLots.farmerId],
    references: [users.id],
  }),
  components: many(lotComponents),
  offers: many(offers),
  deals: many(deals),
  transactionRecords: many(transactionRecords),
}));

export const dealsRelations = relations(deals, ({ one, many }) => ({
  lot: one(produceLots, {
    fields: [deals.lotId],
    references: [produceLots.id],
  }),
  farmer: one(users, {
    fields: [deals.farmerId],
    references: [users.id],
    relationName: 'farmerDeals',
  }),
  buyer: one(users, {
    fields: [deals.buyerId],
    references: [users.id],
    relationName: 'buyerDeals',
  }),
  statusHistory: many(dealStatusHistory),
  verifications: many(physicalVerifications),
  logisticsEntries: many(logistics),
  transactionRecords: many(transactionRecords),
}));
