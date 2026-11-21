import { desc, eq, inArray, sql } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { db, isDbConfigured } from '../../src/db/index.ts';
import {
  buyerDemands,
  buyerProfiles,
  aggregationBatches,
  dealStatusHistory,
  deals,
  farmerProfiles,
  fpos,
  grievances,
  logistics,
  lotComponents,
  offers,
  physicalVerifications,
  produceLots,
  storageRequests,
  transactionRecords,
  transportBookings,
  users,
} from '../../src/db/schema.ts';
import {
  DEMO_USERS,
  INITIAL_BUYER_DEMANDS,
  INITIAL_DEALS,
  INITIAL_OFFERS,
  INITIAL_PRODUCE_LOTS,
  INITIAL_TRANSPORT_BOOKINGS,
} from '../data/seedData.js';
import {
  DealLifecycleState,
  GrievanceCase,
  ProduceLot,
  StorageBookingRequest,
  TransactionDeal,
  UserProfile,
  UserRole,
  AggregationBatch,
} from '../../src/types.js';
import { loadLocalCollection, saveLocalStore } from './localStore.js';
import { setUserPin, validatePin, verifyUserPin } from './authService.js';

// ==========================================
// IN-MEMORY DATA STORE (Zero-Latency Fallback)
// Ensures full functionality when PostgreSQL is offline
// ==========================================
const inMemoryUsers: UserProfile[] = loadLocalCollection('users', Object.values(DEMO_USERS));
Object.values(DEMO_USERS).forEach((demoUser) => {
  if (!inMemoryUsers.some((user) => user.id === demoUser.id)) inMemoryUsers.push(demoUser);
});
const inMemoryProduceLots: ProduceLot[] = loadLocalCollection('produceLots', INITIAL_PRODUCE_LOTS);
const inMemoryBuyerDemands: any[] = loadLocalCollection('buyerDemands', INITIAL_BUYER_DEMANDS);
const inMemoryOffers: any[] = loadLocalCollection('offers', INITIAL_OFFERS);
const inMemoryDeals: TransactionDeal[] = loadLocalCollection('deals', INITIAL_DEALS);
const inMemoryAggregationBatches: AggregationBatch[] = loadLocalCollection('aggregationBatches', []);
const inMemoryTransportBookings: any[] = loadLocalCollection('transportBookings', INITIAL_TRANSPORT_BOOKINGS);

const inMemoryGrievances: GrievanceCase[] = loadLocalCollection('grievances', [
  {
    id: 'griev-2026-0041',
    caseNumber: 'MH-GRIEV-2026-0041',
    dealId: 'deal-1',
    dealNumber: 'KS-2026-MH-4421',
    category: 'WEIGHBRIDGE_DISCREPANCY',
    title: 'Weighbridge Gross-Tare discrepancy at Vashi Terminal (3.4 Qtl shortage reported)',
    claimantRole: 'FARMER',
    claimantName: 'Ramesh Balasaheb Patil',
    claimantPhone: '+91 98224 51890',
    respondentName: 'Vikramaditya Shinde',
    respondentOrg: 'Metro Agri Wholesale Ltd',
    commodity: 'Onion (Garva)',
    quantityQuintals: 50,
    disputedAmount: 8840,
    description: 'Farmgate certified weighbridge at Dindori APMC certified 50.00 Quintals net produce. Upon arrival at Vashi buyer depot, terminal scale operator deducted 3.4 Quintals claiming vehicle fuel and tare difference without calibration certificate.',
    evidence: {
      weighbridgeSlipNo: 'WB-DIN-8819',
      supportingDocName: 'Dindori APMC Certified Weighbridge Slip & Loading Gatepass',
    },
    status: 'IN_CONCILIATION',
    filedDate: '2026-09-19',
    assignedMediator: {
      name: 'Anand Gokhale',
      designation: 'District Agricultural Marketing Officer, APMC Nashik',
      jurisdiction: 'Nashik-Mumbai Inter-District APMC Division',
    },
  },
  {
    id: 'griev-2026-0038',
    caseNumber: 'MH-GRIEV-2026-0038',
    dealId: 'deal-2',
    dealNumber: 'KS-2026-MH-1029',
    category: 'MOISTURE_ASSAY_DOWNGRADE',
    title: 'Arbitrary moisture penalty applied on Grade A Soybean lot',
    claimantRole: 'FARMER',
    claimantName: 'Suresh Jadhav (Sahyadri FPC)',
    claimantPhone: '+91 94222 88123',
    respondentName: 'Pravin Kulkarni',
    respondentOrg: 'Adani Wilmar Agri Procurement',
    commodity: 'Soybean',
    quantityQuintals: 40,
    disputedAmount: 12000,
    description: 'Initial pre-dispatch assay by Sahyadri FPC agronomist confirmed moisture at 11.2%. At processing terminal, unloading agent claimed 13.8% using an uncalibrated hand meter and withheld ₹300/Qtl from payment escrow.',
    evidence: {
      assayLabReportNo: 'QC-CERT-44102',
      supportingDocName: 'FPC Certified Moisture Assayer Report',
    },
    status: 'RESOLVED',
    filedDate: '2026-09-17',
    assignedMediator: {
      name: 'Dr. Sunita Kulkarni',
      designation: 'Joint Director of Agriculture, Pune',
      jurisdiction: 'MSAMB Conciliation Directorate',
    },
    resolution: {
      rulingDate: '2026-09-19',
      orderSummary: 'Independent NABL lab re-test confirmed moisture at 11.4% (well within FAQ 12% limit). Buyer instructed to waive deduction. Full contract amount of ₹1,92,000 released from ICICI Escrow to farmer account.',
      settlementAmountToFarmer: 192000,
      settlementRefundToBuyer: 0,
      penaltiesImposed: 'Warning issued to buyer against uncalibrated field meters.',
      arbitratorSignature: 'Dr. S. Kulkarni (JDA / MSAMB)',
    },
  },
]);

const inMemoryStorageRequests: StorageBookingRequest[] = loadLocalCollection('storageRequests', [
  {
    id: 'KS-STOR-2026-00142',
    warehouseId: 'mswc-wh-1402',
    warehouseCode: '1402',
    warehouseName: 'MSWC Niphad Agri-Logistics & Storage Hub',
    warehouseType: 'MSWC_GOV_WAREHOUSE',
    district: 'Nashik',
    farmerId: 'user-farmer-1',
    farmerName: 'Ramesh Balasaheb Patil',
    farmerPhone: '+91 98224 51890',
    crop: 'Soybean (JS-335)',
    quantityQuintals: 40,
    depositDate: '2026-09-24',
    holdingDaysEstimated: 45,
    monthlyTariffPerQtl: 22,
    totalEstimatedRent: 1320,
    eligiblePledgeLoanAmount: 148500,
    status: 'UNDER_REVIEW',
    statusNotes: 'Verification of moisture and packing bags scheduled by Niphad warehouse superintendent.',
    sourceProvenance: {
      source: 'MSWC',
      sourceUpdatedAt: '19 Sep 2026, 10:16 PM IST',
      syncedAt: '20 Sep 2026, 08:00 AM IST',
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]);

const inMemoryTransactions: any[] = loadLocalCollection('transactions', [
  {
    id: 'tx-init-deal-1',
    dealId: 'deal-1',
    lotId: 'lot-onion-nashik-01',
    transactionType: 'QUANTITY_ALLOCATED',
    quantityChangeQuintals: '50',
    remainingLotQuantityQuintals: '0',
    amount: '130000',
    initiatedBy: 'System Bootstrap Seed',
    description: 'Initial deal KS-2026-MH-4421 allocated 50 Qtl produce.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'tx-init-deal-2',
    dealId: 'deal-2',
    lotId: 'lot-soybean-latur-01',
    transactionType: 'QUANTITY_ALLOCATED',
    quantityChangeQuintals: '40',
    remainingLotQuantityQuintals: '0',
    amount: '192000',
    initiatedBy: 'System Bootstrap Seed',
    description: 'Initial deal KS-2026-MH-1029 allocated 40 Qtl produce.',
    createdAt: new Date().toISOString(),
  },
]);

function persistLocalData() {
  if (isDbConfigured && db) return;
  saveLocalStore({
    users: inMemoryUsers,
    produceLots: inMemoryProduceLots,
    buyerDemands: inMemoryBuyerDemands,
    offers: inMemoryOffers,
    deals: inMemoryDeals,
    grievances: inMemoryGrievances,
    storageRequests: inMemoryStorageRequests,
    transactions: inMemoryTransactions,
    aggregationBatches: inMemoryAggregationBatches,
    transportBookings: inMemoryTransportBookings,
  });
}

export async function getAggregationBatches(fpoId?: string): Promise<AggregationBatch[]> {
  if (isDbConfigured && db) {
    try {
      const rows = await db.select().from(aggregationBatches);
      return rows
        .filter((row: any) => !fpoId || row.fpoId === fpoId)
        .map((row: any) => ({ ...row, totalQuantityQuintals: Number(row.totalQuantityQuintals), createdAt: row.createdAt?.toISOString?.() || new Date().toISOString() }));
    } catch {
      // Fall through to local compatibility mode when the optional table has not been migrated yet.
    }
  }
  return fpoId ? inMemoryAggregationBatches.filter((batch) => batch.fpoId === fpoId) : [...inMemoryAggregationBatches];
}

export async function setLotFpoApproval(lotId: string, farmerId: string, fpoId: string, approved: boolean): Promise<ProduceLot> {
  const lot = await getProduceLotById(lotId);
  if (!lot || lot.farmerId !== farmerId) throw new Error('Lot not found for this farmer.');
  if (lot.quantityQuintals <= 0 || lot.status === 'SOLD' || lot.status === 'IN_DEAL') throw new Error('This lot is no longer available for FPO consent.');
  lot.fpoApprovalStatus = approved ? 'APPROVED' : 'REJECTED';
  if (isDbConfigured && db) {
    await db.update(produceLots).set({ fpoApprovalStatus: lot.fpoApprovalStatus, fpoApprovalFpoId: approved ? fpoId : null, updatedAt: new Date() }).where(eq(produceLots.id, lotId));
  } else {
    const memory = inMemoryProduceLots.find((entry) => entry.id === lotId);
    if (memory) { memory.fpoApprovalStatus = lot.fpoApprovalStatus; (memory as any).fpoApprovalFpoId = approved ? fpoId : undefined; }
    persistLocalData();
  }
  return lot;
}

export async function createAggregationBatch(lotIds: string[], actorUser: UserProfile): Promise<AggregationBatch> {
  if (!['FPO', 'ADMIN'].includes(actorUser.role)) throw new Error('Only an FPO can create an aggregation batch.');
  if (!lotIds.length || new Set(lotIds).size !== lotIds.length) throw new Error('Select unique farmer lots.');
  if (isDbConfigured && db) {
    return db.transaction(async (tx: any) => {
      const rows = await tx.select().from(produceLots).where(inArray(produceLots.id, lotIds)).for('update');
      if (rows.length !== lotIds.length) throw new Error('Select valid available farmer lots.');
      const selectedLots: ProduceLot[] = rows.map((r: any) => ({
        id: r.id, farmerId: r.farmerId, farmerName: r.farmerName, farmerPhone: r.farmerPhone || '', fpoId: r.fpoId || undefined,
        fpoApprovalStatus: r.fpoApprovalStatus || undefined, crop: r.crop, variety: r.variety, grade: r.grade,
        quantityQuintals: Number(r.availableQuantityQuintals), totalQuantityQuintals: Number(r.initialQuantityQuintals),
        allocatedQuantityQuintals: Number(r.allocatedQuantityQuintals), soldQuantityQuintals: Number(r.soldQuantityQuintals),
        expectedPricePerQtl: Number(r.expectedPricePerQtl), harvestDate: r.harvestDate || '', moisturePercentage: Number(r.moisturePercentage) || 12,
        packagingType: r.packagingType || 'Gunny Bags (50kg)', storageLocationType: r.storageLocationType || 'On-Farm Chawl',
        district: r.district, taluka: r.taluka || '', village: r.village || '', coordinates: r.coordinates || { lat: 20.0894, lng: 73.8421 },
        status: r.status, createdAt: r.createdAt?.toISOString?.() || new Date().toISOString(),
      }));
      if (selectedLots.some((lot, idx) => rows[idx].fpoApprovalStatus !== 'APPROVED' || rows[idx].fpoApprovalFpoId !== actorUser.id)) throw new Error('Each lot must have explicit approval from its farmer for this FPO.');
      if (selectedLots.some((lot) => lot.quantityQuintals <= 0 || ['SOLD', 'IN_DEAL'].includes(lot.status))) throw new Error('One or more selected lots are no longer available.');
      const crop = selectedLots[0].crop, grade = selectedLots[0].grade;
      if (selectedLots.some((lot) => lot.crop !== crop || lot.grade !== grade)) throw new Error('Batch lots must have the same crop and grade.');
      const batch: AggregationBatch = {
        id: `agg-${Date.now()}`, fpoId: actorUser.id, fpoName: actorUser.businessName || actorUser.fpoName || actorUser.name,
        crop, grade, totalQuantityQuintals: selectedLots.reduce((sum, lot) => sum + lot.quantityQuintals, 0),
        lotIds: selectedLots.map((lot) => lot.id), memberLots: selectedLots.map((lot) => ({ lotId: lot.id, farmerId: lot.farmerId, farmerName: lot.farmerName, quantityQuintals: lot.quantityQuintals })),
        status: 'ALLOCATED', createdAt: new Date().toISOString(),
      };
      await tx.insert(aggregationBatches).values({ ...batch, totalQuantityQuintals: String(batch.totalQuantityQuintals) });
      for (const lot of selectedLots) {
        await tx.update(produceLots).set({ availableQuantityQuintals: '0', allocatedQuantityQuintals: String((lot.allocatedQuantityQuintals || 0) + lot.quantityQuintals), status: 'MATCHED', updatedAt: new Date() }).where(eq(produceLots.id, lot.id));
      }
      return batch;
    });
  }
  const selectedLots = lotIds.map((id) => inMemoryProduceLots.find((lot) => lot.id === id)).filter(Boolean) as ProduceLot[];
  if (selectedLots.length !== lotIds.length || selectedLots.length === 0) throw new Error('Select valid available farmer lots.');
  if (selectedLots.some((lot) => lot.fpoApprovalStatus !== 'APPROVED' || (lot as any).fpoApprovalFpoId !== actorUser.id)) {
    throw new Error('Farmer approval is required before this lot can be added to an FPO batch.');
  }
  if (selectedLots.some((lot) => lot.quantityQuintals <= 0 || lot.status === 'SOLD' || lot.status === 'IN_DEAL')) {
    throw new Error('One or more selected lots are no longer available. Refresh and try again.');
  }
  const crop = selectedLots[0].crop;
  const grade = selectedLots[0].grade;
  if (selectedLots.some((lot) => lot.crop !== crop || lot.grade !== grade)) throw new Error('Batch lots must have the same crop and grade.');
  const batch: AggregationBatch = {
    id: `agg-${Date.now()}`,
    fpoId: actorUser.id,
    fpoName: actorUser.businessName || actorUser.fpoName || actorUser.name,
    crop,
    grade,
    totalQuantityQuintals: selectedLots.reduce((sum, lot) => sum + lot.quantityQuintals, 0),
    lotIds: selectedLots.map((lot) => lot.id),
    memberLots: selectedLots.map((lot) => ({ lotId: lot.id, farmerId: lot.farmerId, farmerName: lot.farmerName, quantityQuintals: lot.quantityQuintals })),
    status: 'ALLOCATED',
    createdAt: new Date().toISOString(),
  };
  selectedLots.forEach((lot) => {
    lot.allocatedQuantityQuintals = (lot.allocatedQuantityQuintals || 0) + lot.quantityQuintals;
    lot.quantityQuintals = 0;
    lot.status = 'MATCHED';
  });
  inMemoryAggregationBatches.unshift(batch);
  if (isDbConfigured && db) {
    try {
      await db.insert(aggregationBatches).values({
        id: batch.id,
        fpoId: batch.fpoId,
        fpoName: batch.fpoName,
        crop: batch.crop,
        grade: batch.grade,
        totalQuantityQuintals: String(batch.totalQuantityQuintals),
        lotIds: batch.lotIds,
        memberLots: batch.memberLots,
        status: batch.status,
      }).onConflictDoNothing();
    } catch (error) {
      console.warn('[DB] Aggregation table is not migrated; batch retained in local compatibility store.', error);
    }
  }
  inMemoryTransactions.unshift({
    id: `tx-aggregation-${Date.now()}`,
    transactionType: 'FPO_AGGREGATION_ALLOCATED',
    quantityChangeQuintals: String(batch.totalQuantityQuintals),
    remainingLotQuantityQuintals: '0',
    initiatedBy: actorUser.name,
    description: `Persisted FPO aggregation batch ${batch.id} created from ${batch.lotIds.length} member lots.`,
    createdAt: new Date().toISOString(),
  });
  persistLocalData();
  return batch;
}

export async function listTransportBookings(actor: UserProfile, status?: string): Promise<any[]> {
  let rows: any[];
  if (isDbConfigured && db) {
    const found = await db.select().from(transportBookings).orderBy(desc(transportBookings.createdAt));
    rows = found.map((row: any) => row.bookingData);
  } else rows = [...inMemoryTransportBookings];
  if (actor.role === 'ADMIN') return rows.filter((booking) => !status || booking.status === status);
  if (actor.role === 'FARMER') return rows.filter((booking) => booking.farmerId === actor.id && (!status || booking.status === status));
  if (actor.role === 'LOGISTICS') return rows
    .filter((booking) => (!booking.logisticsUserId || booking.logisticsUserId === actor.id) && (!status || booking.status === status))
    .map(({ otpStart: _otp, ...booking }) => booking);
  return [];
}

export async function saveTransportBooking(booking: any, farmer: UserProfile): Promise<void> {
  const owned = { ...booking, farmerId: farmer.id, farmerName: farmer.name, farmerPhone: farmer.phone };
  if (isDbConfigured && db) {
    await db.insert(transportBookings).values({ id: owned.id, farmerId: farmer.id, logisticsUserId: null, dealId: owned.dealId || null, status: owned.status, bookingData: owned }).onConflictDoNothing();
  } else {
    inMemoryTransportBookings.unshift(owned);
    persistLocalData();
  }
}

export async function updateTransportBooking(booking: any, actor: UserProfile): Promise<any> {
  const updated = { ...booking, updatedAt: new Date().toISOString() };
  if (actor.role === 'LOGISTICS') updated.logisticsUserId = actor.id;
  if (isDbConfigured && db) {
    await db.update(transportBookings).set({ logisticsUserId: updated.logisticsUserId || null, status: updated.status, bookingData: updated, updatedAt: new Date() }).where(eq(transportBookings.id, updated.id));
  } else {
    const idx = inMemoryTransportBookings.findIndex((item) => item.id === updated.id);
    if (idx < 0) throw new Error('Transport booking not found.');
    inMemoryTransportBookings[idx] = updated;
    persistLocalData();
  }
  return updated;
}

export async function getTransportBooking(id: string): Promise<any | null> {
  if (isDbConfigured && db) {
    const rows = await db.select().from(transportBookings).where(eq(transportBookings.id, id)).limit(1);
    return rows[0]?.bookingData || null;
  }
  return inMemoryTransportBookings.find((booking) => booking.id === id) || null;
}

export function resetDemoData(): Record<string, number> {
  inMemoryUsers.splice(0, inMemoryUsers.length, ...Object.values(DEMO_USERS));
  inMemoryProduceLots.splice(0, inMemoryProduceLots.length, ...JSON.parse(JSON.stringify(INITIAL_PRODUCE_LOTS)));
  inMemoryBuyerDemands.splice(0, inMemoryBuyerDemands.length, ...JSON.parse(JSON.stringify(INITIAL_BUYER_DEMANDS)));
  inMemoryOffers.splice(0, inMemoryOffers.length, ...JSON.parse(JSON.stringify(INITIAL_OFFERS)));
  inMemoryDeals.splice(0, inMemoryDeals.length, ...JSON.parse(JSON.stringify(INITIAL_DEALS)));
  inMemoryAggregationBatches.splice(0);
  inMemoryTransactions.splice(0);
  persistLocalData();
  return {
    users: inMemoryUsers.length,
    produceLots: inMemoryProduceLots.length,
    buyerDemands: inMemoryBuyerDemands.length,
    offers: inMemoryOffers.length,
    deals: inMemoryDeals.length,
    aggregationBatches: inMemoryAggregationBatches.length,
  };
}

/**
 * Seeds initial mock data into Cloud SQL PostgreSQL if database is empty.
 */
export async function seedInitialDataIfEmpty() {
  if (!isDbConfigured || !db) {
    // Local mode starts from the bundled demo snapshot only once, then keeps
    // all subsequent changes in .data/kisansetu.local.json.
    persistLocalData();
    console.log('[In-Memory] Database running in memory with demo datasets.');
    return;
  }

  try {
    await db.execute(sql`ALTER TABLE produce_lots ADD COLUMN IF NOT EXISTS fpo_approval_status TEXT`);
    await db.execute(sql`ALTER TABLE produce_lots ADD COLUMN IF NOT EXISTS fpo_approval_fpo_id TEXT`);
    await db.execute(sql`ALTER TABLE grievances ADD COLUMN IF NOT EXISTS claimant_user_id TEXT`);
    await db.execute(sql`CREATE TABLE IF NOT EXISTS transport_bookings (id TEXT PRIMARY KEY, farmer_id TEXT NOT NULL, logistics_user_id TEXT, deal_id TEXT, status TEXT NOT NULL, booking_data JSONB NOT NULL, created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ DEFAULT NOW())`);
    for (const booking of INITIAL_TRANSPORT_BOOKINGS) {
      await db.insert(transportBookings).values({ id: booking.id, farmerId: booking.farmerId, logisticsUserId: null, dealId: booking.dealId || null, status: booking.status, bookingData: booking as any }).onConflictDoNothing();
    }
    const existingUsers = await db.select({ id: users.id }).from(users).limit(1);
    if (existingUsers.length > 0) {
      return; // Already seeded
    }

    console.log('[DB] Seeding initial data into Cloud SQL PostgreSQL...');

    // 1. Seed Users & Profiles
    for (const key of Object.keys(DEMO_USERS)) {
      const u = DEMO_USERS[key];
      await db.insert(users).values({
        id: u.id,
        role: u.role,
        name: u.name,
        phone: u.phone,
        email: u.email,
        district: u.district,
        taluka: 'Dindori',
        villageOrCity: u.villageOrCity,
        businessName: u.businessName,
        verificationDocId: u.verificationDocId,
        fpoName: u.fpoName,
        coordinates: u.coordinates,
      }).onConflictDoNothing();

      if (u.role === 'FARMER') {
        await db.insert(farmerProfiles).values({
          userId: u.id,
          kisanCreditCardNo: 'KCC-MH-9941-8821',
          landHoldingAcres: '4.5',
          irrigationType: 'Drip Irrigation (Netafim Solar Pump)',
          primaryCrops: ['Onion', 'Tomato', 'Soybean'],
          fpoMember: u.fpoName || 'Sahyadri Farmers Producer Co.',
          bankAccountLast4: '4192',
          ifscCode: 'BARB0DINDOR',
        }).onConflictDoNothing();
      } else if (u.role === 'BUYER') {
        await db.insert(buyerProfiles).values({
          userId: u.id,
          companyName: u.businessName || u.name,
          businessType: 'Processor',
          gstin: u.verificationDocId || '27AAACM1944H1ZS',
          apmcLicenseNo: 'APMC-VASHI-TR-4491',
          creditRating: 'AAA',
          verifiedStatus: 'VERIFIED',
        }).onConflictDoNothing();
      }
    }

    // 2. Seed FPOs
    await db.insert(fpos).values([
      {
        id: 'fpo-sahyadri',
        name: 'Sahyadri Farmers Producer Co. Collection Hub',
        registrationNo: 'MH-FPO-NSK-2016-004',
        district: 'Nashik',
        taluka: 'Dindori',
        contactPerson: 'Vilas Shinde',
        phone: '+91 253 280 1200',
        memberFarmerCount: 18500,
        aggregationCenter: 'Mohadi Packhouse & Agri Campus, Dindori, Nashik',
        lat: '20.0894',
        lng: '73.8421',
        premiumBonusPerQtl: '120',
        transportRatePerQtl: '18',
        adminFeePct: '0.02',
      },
      {
        id: 'fpo-mahafpc',
        name: 'MahaFPC State Consortium Pooling Center',
        registrationNo: 'MH-FPO-PUN-2014-001',
        district: 'Pune',
        taluka: 'Haveli',
        contactPerson: 'Prashant Pawar',
        phone: '+91 20 2426 8800',
        memberFarmerCount: 125000,
        aggregationCenter: 'MSAMB Terminal Center, Market Yard, Gultekdi, Pune',
        lat: '18.4967',
        lng: '73.8654',
        premiumBonusPerQtl: '140',
        transportRatePerQtl: '42',
        adminFeePct: '0.015',
      },
    ]).onConflictDoNothing();

    // 3. Seed Produce Lots
    for (const lot of INITIAL_PRODUCE_LOTS) {
      await db.insert(produceLots).values({
        id: lot.id,
        farmerId: lot.farmerId,
        farmerName: lot.farmerName,
        farmerPhone: lot.farmerPhone,
        fpoId: lot.fpoId,
        crop: lot.crop,
        variety: lot.variety,
        grade: lot.grade,
        initialQuantityQuintals: String(lot.quantityQuintals),
        availableQuantityQuintals: String(lot.quantityQuintals),
        allocatedQuantityQuintals: '0',
        soldQuantityQuintals: '0',
        expectedPricePerQtl: String(lot.expectedPricePerQtl),
        harvestDate: lot.harvestDate,
        moisturePercentage: String(lot.moisturePercentage),
        packagingType: lot.packagingType,
        storageLocationType: lot.storageLocationType,
        storageFacilityName: lot.storageFacilityName,
        district: lot.district,
        taluka: lot.taluka,
        village: lot.village,
        coordinates: lot.coordinates,
        qualityReport: lot.qualityReport,
        status: lot.status,
      }).onConflictDoNothing();

      // Seed lot component breakdown
      await db.insert(lotComponents).values({
        lotId: lot.id,
        batchCode: `BATCH-${lot.id.toUpperCase()}-01`,
        quantityQuintals: String(lot.quantityQuintals),
        bagCount: Math.round(lot.quantityQuintals * 2), // 50kg bags
        moisturePct: String(lot.moisturePercentage),
        foreignMatterPct: '0.8',
        grade: lot.grade,
        samplingDate: lot.harvestDate,
      }).onConflictDoNothing();
    }

    // 4. Seed Buyer Demands
    for (const dem of INITIAL_BUYER_DEMANDS) {
      await db.insert(buyerDemands).values({
        id: dem.id,
        buyerId: dem.buyerId,
        buyerName: dem.buyerName,
        buyerOrganization: dem.buyerOrganization,
        buyerType: dem.buyerType,
        verifiedGst: dem.verifiedGst,
        crop: dem.crop,
        variety: dem.variety,
        minGrade: dem.minGrade,
        maxMoisturePct: String(dem.maxMoisturePct),
        quantityRequiredQuintals: String(dem.quantityRequiredQuintals),
        quantityFulfilledQuintals: String(dem.quantityFulfilledQuintals),
        targetPricePerQtl: String(dem.targetPricePerQtl),
        deliveryLocation: dem.deliveryLocation,
        maxDistanceKm: String(dem.maxDistanceKm),
        requiredByDate: dem.requiredByDate,
        paymentTerms: dem.paymentTerms,
        deliveryMode: dem.deliveryMode || 'EX_FARMGATE',
        status: dem.status,
      }).onConflictDoNothing();
    }

    // 5. Seed Offers
    for (const off of INITIAL_OFFERS) {
      await db.insert(offers).values({
        id: off.id,
        lotId: off.lotId,
        demandId: off.demandId,
        farmerId: off.farmerId,
        farmerName: off.farmerName,
        buyerId: off.buyerId,
        buyerName: off.buyerName,
        buyerOrg: off.buyerOrg,
        crop: off.crop,
        variety: off.variety,
        grade: off.grade,
        requestedQuantityQuintals: String(off.quantityQuintals),
        offeredPricePerQtl: String(off.offeredPricePerQtl),
        totalGrossAmount: String(off.totalGrossAmount),
        transportPaidBy: off.transportPaidBy,
        pickupLocation: off.pickupLocation,
        deliveryLocation: off.deliveryLocation,
        distanceKm: String(off.distanceKm),
        estimatedFreight: String(off.estimatedFreight),
        netRealisationToFarmerPerQtl: String(off.netRealisationToFarmerPerQtl),
        paymentTerms: off.paymentTerms,
        notes: off.notes,
        status: off.status,
        expiresAt: new Date(Date.now() + 86400000 * 3),
      }).onConflictDoNothing();
    }

    // 6. Seed Deals & Status History
    for (const deal of INITIAL_DEALS) {
      // Some presentation deals use historical lot IDs that are not part of
      // the three editable local lots. Create a lightweight inventory record
      // before inserting those deals so PostgreSQL foreign keys remain valid.
      const referencedLot = await db.select({ id: produceLots.id }).from(produceLots).where(eq(produceLots.id, deal.lotId)).limit(1);
      if (referencedLot.length === 0) {
        await db.insert(produceLots).values({
          id: deal.lotId,
          farmerId: deal.farmerId,
          farmerName: deal.farmerName,
          farmerPhone: undefined,
          crop: deal.crop,
          variety: deal.variety,
          grade: deal.grade,
          initialQuantityQuintals: String(deal.agreedQuantityQuintals),
          availableQuantityQuintals: '0',
          allocatedQuantityQuintals: '0',
          soldQuantityQuintals: String(deal.currentState === 'COMPLETED' ? deal.agreedQuantityQuintals : 0),
          expectedPricePerQtl: String(deal.agreedPricePerQtl),
          harvestDate: new Date().toISOString().slice(0, 10),
          moisturePercentage: '0',
          packagingType: 'Bulk Loose',
          storageLocationType: 'Field Yard',
          district: 'Maharashtra',
          taluka: 'Demo',
          village: 'Presentation Demo',
          coordinates: { lat: 19.076, lng: 73.0 },
          status: deal.currentState === 'COMPLETED' ? 'SOLD' : 'IN_DEAL',
        }).onConflictDoNothing();
      }
      await db.insert(deals).values({
        id: deal.id,
        dealNumber: deal.dealNumber,
        lotId: deal.lotId,
        offerId: deal.offerId,
        farmerId: deal.farmerId,
        farmerName: deal.farmerName,
        buyerId: deal.buyerId,
        buyerName: deal.buyerName,
        buyerOrg: deal.buyerOrg,
        crop: deal.crop,
        variety: deal.variety,
        grade: deal.grade,
        allocatedQuantityQuintals: String(deal.agreedQuantityQuintals),
        finalVerifiedQuantityQuintals: String(deal.agreedQuantityQuintals),
        agreedPricePerQtl: String(deal.agreedPricePerQtl),
        totalDealAmount: String(deal.totalDealAmount),
        currentState: deal.currentState,
        paymentStatus: deal.payment.status,
        escrowAccountRef: deal.payment.escrowAccountRef,
        amountHeld: String(deal.payment.amountHeld),
        verificationReport: deal.verificationReport,
        logistics: deal.logistics,
        logisticsBooking: deal.logisticsBooking,
        weighbridgeReceipt: deal.weighbridgeReceipt,
        settlementApproval: deal.settlementApproval,
        farmerSignature: deal.farmerSignature,
        buyerSignature: deal.buyerSignature,
        grievance: deal.grievance,
      }).onConflictDoNothing();

      for (const h of deal.stateHistory) {
        await db.insert(dealStatusHistory).values({
          dealId: deal.id,
          state: h.state,
          actor: h.actor,
          notes: h.notes,
        }).onConflictDoNothing();
      }

      await db.insert(transactionRecords).values({
        id: `tx-init-${deal.id}`,
        dealId: deal.id,
        lotId: deal.lotId,
        transactionType: 'QUANTITY_ALLOCATED',
        quantityChangeQuintals: String(deal.agreedQuantityQuintals),
        remainingLotQuantityQuintals: '0',
        amount: String(deal.totalDealAmount),
        initiatedBy: 'System Bootstrap Seed',
        description: `Initial deal ${deal.dealNumber} allocated ${deal.agreedQuantityQuintals} Qtl produce.`,
      }).onConflictDoNothing();
    }

    // 7. Seed Grievances
    await db.insert(grievances).values(inMemoryGrievances.map((item) => ({
      ...item,
      createdAt: new Date(),
      updatedAt: new Date(),
    })) as any).onConflictDoNothing();

    // 8. Seed Storage Requests
    await db.insert(storageRequests).values(inMemoryStorageRequests.map((item) => ({
      ...item,
      createdAt: new Date(),
      updatedAt: new Date(),
    })) as any).onConflictDoNothing();

    console.log('[DB] Seeding completed successfully.');
  } catch (err) {
    console.error('[DB] Seeding warning:', err);
  }
}

// ----------------------------------------------------
// USERS REPOSITORY
// ----------------------------------------------------
export async function getUsers(): Promise<UserProfile[]> {
  if (!isDbConfigured || !db) {
    return inMemoryUsers;
  }
  try {
    const rows = await db.select().from(users);
    if (!rows || rows.length === 0) return inMemoryUsers;
    return rows.map((r: any) => ({
      id: r.id,
      name: r.name,
      phone: r.phone || '',
      email: r.email || undefined,
      role: r.role as UserRole,
      district: r.district || 'Nashik',
      state: 'Maharashtra',
      villageOrCity: r.villageOrCity || undefined,
      businessName: r.businessName || undefined,
      verificationDocId: r.verificationDocId || undefined,
      fpoName: r.fpoName || undefined,
      coordinates: (r.coordinates as { lat: number; lng: number }) || { lat: 20.0894, lng: 73.8421 },
      verified: true,
    }));
  } catch (err) {
    return inMemoryUsers;
  }
}

export async function getUserById(id: string): Promise<UserProfile | null> {
  if (!isDbConfigured || !db) {
    return inMemoryUsers.find((u) => u.id === id) || null;
  }
  try {
    const rows = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (rows.length === 0) return inMemoryUsers.find((u) => u.id === id) || null;
    const r = rows[0];
    return {
      id: r.id,
      name: r.name,
      phone: r.phone || '',
      email: r.email || undefined,
      role: r.role as UserRole,
      district: r.district || 'Nashik',
      state: 'Maharashtra',
      villageOrCity: r.villageOrCity || undefined,
      businessName: r.businessName || undefined,
      verificationDocId: r.verificationDocId || undefined,
      fpoName: r.fpoName || undefined,
      coordinates: (r.coordinates as { lat: number; lng: number }) || { lat: 20.0894, lng: 73.8421 },
      verified: true,
    };
  } catch (err) {
    return inMemoryUsers.find((u) => u.id === id) || null;
  }
}

export async function registerUser(profile: Partial<UserProfile>): Promise<UserProfile> {
  if (profile.role === 'ADMIN') {
    throw new Error('Administrator accounts cannot be self-registered. Use an approved government onboarding process.');
  }
  validatePin(profile.securityPin);
  const normalizedPhone = (profile.phone || '').replace(/\D/g, '');
  const normalizedEmail = (profile.email || '').trim().toLowerCase();
  const memoryDuplicate = inMemoryUsers.some((user) =>
    (normalizedPhone && user.phone?.replace(/\D/g, '') === normalizedPhone) ||
    (normalizedEmail && user.email?.trim().toLowerCase() === normalizedEmail)
  );
  if (memoryDuplicate) throw new Error('An account already exists for this phone number or email. Sign in instead.');
  if (isDbConfigured && db) {
    const rows = await db.select({ phone: users.phone, email: users.email }).from(users);
    if (rows.some((user: any) =>
      (normalizedPhone && user.phone?.replace(/\D/g, '') === normalizedPhone) ||
      (normalizedEmail && user.email?.trim().toLowerCase() === normalizedEmail)
    )) throw new Error('An account already exists for this phone number or email. Sign in instead.');
  }
  const uniqueId = `user-${(profile.role || 'farmer').toLowerCase()}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const newUser: UserProfile = {
    id: uniqueId,
    name: profile.name || 'शेतकरी उत्पादक',
    phone: profile.phone || '+91 98000 12345',
    email: profile.email,
    role: profile.role || 'FARMER',
    district: profile.district || 'Nashik',
    state: 'Maharashtra',
    villageOrCity: profile.villageOrCity || `${profile.district || 'Nashik'} Rural`,
    businessName: profile.businessName,
    verificationDocType: profile.verificationDocType || (profile.role === 'FARMER' ? '7/12 Land Record (सातबारा)' : 'GSTIN / Official License'),
    verificationDocId: profile.verificationDocId || `REG-MH-${Date.now().toString().slice(-5)}`,
    fpoName: profile.fpoName,
    coordinates: profile.coordinates || { lat: 20.0894, lng: 73.8421 },
    verified: true,
    rating: 5.0,
  };
  await setUserPin(uniqueId, profile.securityPin!);

  // Upsert in memory
  inMemoryUsers.unshift(newUser);
  persistLocalData();

  // Persist in Cloud SQL PostgreSQL if active
  if (isDbConfigured && db) {
    try {
      await db.insert(users).values({
        id: newUser.id,
        role: newUser.role,
        name: newUser.name,
        phone: newUser.phone,
        email: newUser.email,
        district: newUser.district,
        taluka: 'Taluka Central',
        villageOrCity: newUser.villageOrCity,
        businessName: newUser.businessName,
        verificationDocId: newUser.verificationDocId,
        fpoName: newUser.fpoName,
        coordinates: newUser.coordinates,
      }).onConflictDoUpdate({
        target: users.id,
        set: {
          name: newUser.name,
          phone: newUser.phone,
          district: newUser.district,
          villageOrCity: newUser.villageOrCity,
          businessName: newUser.businessName,
        },
      });

      if (newUser.role === 'FARMER') {
        await db.insert(farmerProfiles).values({
          userId: newUser.id,
          kisanCreditCardNo: 'KCC-MH-REG-2026',
          landHoldingAcres: '5.0',
          irrigationType: 'Drip / Well',
          primaryCrops: ['Onion', 'Soybean', 'Tomato'],
          fpoMember: newUser.fpoName || 'Sahyadri Farmers Producer Co.',
          bankAccountLast4: '8821',
          ifscCode: 'SBIN0001234',
        }).onConflictDoNothing();
      } else if (newUser.role === 'BUYER') {
        await db.insert(buyerProfiles).values({
          userId: newUser.id,
          companyName: newUser.businessName || newUser.name,
          businessType: 'Institutional Processor',
          gstin: newUser.verificationDocId || '27AAACM1944H1ZS',
          creditRating: 'AAA',
          verifiedStatus: 'VERIFIED',
        }).onConflictDoNothing();
      }
    } catch (e) {
      console.warn('[DB] registerUser fallback to in-memory:', e);
    }
  }

  return newUser;
}

export async function loginUser(phoneOrEmail: string, preferredRole?: UserRole, securityPin?: string): Promise<UserProfile> {
  const cleanInput = (phoneOrEmail || '').trim().toLowerCase();
  if (!cleanInput) throw new Error('Mobile number or email is required.');
  
  // Find match in in-memory
  let match = inMemoryUsers.find(
    (u) =>
      (!preferredRole || u.role === preferredRole) &&
      (
        (u.phone && u.phone.toLowerCase().includes(cleanInput)) ||
        (u.email && u.email.toLowerCase().includes(cleanInput)) ||
        (u.name && u.name.toLowerCase().includes(cleanInput))
      )
  );

  if (!match && isDbConfigured && db) {
    const rows = await db.select().from(users);
    const row = rows.find((u: any) =>
      (!preferredRole || u.role === preferredRole) &&
      ((u.phone && u.phone.toLowerCase().includes(cleanInput)) ||
        (u.email && u.email.toLowerCase().includes(cleanInput)) ||
        (u.name && u.name.toLowerCase().includes(cleanInput)))
    );
    if (row) {
      const dbMatch = await getUserById(row.id);
      if (dbMatch) match = dbMatch;
    }
  }

  if (!match) {
    throw new Error('No registered account found for those credentials and selected role.');
  }

  if (!await verifyUserPin(match.id, securityPin || '')) throw new Error('Invalid security PIN.');

  return match;
}

export async function updateUserProfile(userId: string, patch: Partial<UserProfile>): Promise<UserProfile> {
  const index = inMemoryUsers.findIndex((user) => user.id === userId);
  const existingUser = index >= 0 ? inMemoryUsers[index] : await getUserById(userId);
  if (!existingUser) throw new Error('User profile not found.');
  const nextUser = { ...existingUser, ...patch, id: userId, securityPin: undefined };
  if (index >= 0) inMemoryUsers[index] = nextUser;
  else inMemoryUsers.unshift(nextUser);
  persistLocalData();
  if (isDbConfigured && db) {
    await db.update(users).set({
      name: nextUser.name,
      phone: nextUser.phone,
      email: nextUser.email,
      district: nextUser.district,
      villageOrCity: nextUser.villageOrCity,
      businessName: nextUser.businessName,
      verificationDocId: nextUser.verificationDocId,
      fpoName: nextUser.fpoName,
      coordinates: nextUser.coordinates,
      updatedAt: new Date(),
    }).where(eq(users.id, userId));
  }
  return nextUser;
}


// ----------------------------------------------------
// PRODUCE LOTS REPOSITORY
// ----------------------------------------------------
export async function getProduceLots(farmerId?: string, crop?: string, status?: string): Promise<ProduceLot[]> {
  if (!isDbConfigured || !db) {
    let filtered = [...inMemoryProduceLots];
    if (farmerId) filtered = filtered.filter((r) => r.farmerId === farmerId);
    if (crop) filtered = filtered.filter((r) => r.crop.toLowerCase() === crop.toLowerCase());
    if (status) filtered = filtered.filter((r) => r.status === status);
    return filtered;
  }
  try {
    const query = db.select().from(produceLots).orderBy(desc(produceLots.createdAt));
    const rows = await query;
    let filtered = rows;
    if (farmerId) filtered = filtered.filter((r: any) => r.farmerId === farmerId);
    if (crop) filtered = filtered.filter((r: any) => r.crop.toLowerCase() === crop.toLowerCase());
    if (status) filtered = filtered.filter((r: any) => r.status === status);

    return filtered.map((r: any) => ({
      id: r.id,
      farmerId: r.farmerId,
      farmerName: r.farmerName,
      farmerPhone: r.farmerPhone || '',
      fpoId: r.fpoId || undefined,
      fpoApprovalStatus: r.fpoApprovalStatus || undefined,
      fpoApprovalFpoId: r.fpoApprovalFpoId || undefined,
      crop: r.crop as any,
      variety: r.variety,
      grade: r.grade as any,
      quantityQuintals: Number(r.availableQuantityQuintals),
      initialQuantityQuintals: Number(r.initialQuantityQuintals),
      allocatedQuantityQuintals: Number(r.allocatedQuantityQuintals),
      soldQuantityQuintals: Number(r.soldQuantityQuintals),
      expectedPricePerQtl: Number(r.expectedPricePerQtl),
      harvestDate: r.harvestDate || '',
      moisturePercentage: Number(r.moisturePercentage) || 12,
      packagingType: (r.packagingType as any) || 'Gunny Bags (50kg)',
      storageLocationType: (r.storageLocationType as any) || 'On-Farm Chawl',
      storageFacilityName: r.storageFacilityName || undefined,
      district: r.district,
      taluka: r.taluka || '',
      village: r.village || '',
      coordinates: (r.coordinates as any) || { lat: 20.0894, lng: 73.8421 },
      qualityReport: r.qualityReport as any,
      status: r.status as any,
      createdAt: r.createdAt ? r.createdAt.toISOString() : new Date().toISOString(),
    }));
  } catch (err) {
    let filtered = [...inMemoryProduceLots];
    if (farmerId) filtered = filtered.filter((r) => r.farmerId === farmerId);
    if (crop) filtered = filtered.filter((r) => r.crop.toLowerCase() === crop.toLowerCase());
    if (status) filtered = filtered.filter((r) => r.status === status);
    return filtered;
  }
}

export async function getProduceLotById(id: string): Promise<ProduceLot | null> {
  if (!isDbConfigured || !db) {
    return inMemoryProduceLots.find((l) => l.id === id) || null;
  }
  try {
    const rows = await db.select().from(produceLots).where(eq(produceLots.id, id)).limit(1);
    if (rows.length === 0) return inMemoryProduceLots.find((l) => l.id === id) || null;
    const r = rows[0];
    return {
      id: r.id,
      farmerId: r.farmerId,
      farmerName: r.farmerName,
      farmerPhone: r.farmerPhone || '',
      fpoId: r.fpoId || undefined,
      fpoApprovalStatus: r.fpoApprovalStatus || undefined,
      fpoApprovalFpoId: r.fpoApprovalFpoId || undefined,
      crop: r.crop as any,
      variety: r.variety,
      grade: r.grade as any,
      quantityQuintals: Number(r.availableQuantityQuintals),
      totalQuantityQuintals: Number(r.initialQuantityQuintals),
      allocatedQuantityQuintals: Number(r.allocatedQuantityQuintals),
      soldQuantityQuintals: Number(r.soldQuantityQuintals),
      expectedPricePerQtl: Number(r.expectedPricePerQtl),
      harvestDate: r.harvestDate || '',
      moisturePercentage: Number(r.moisturePercentage) || 12,
      packagingType: (r.packagingType as any) || 'Gunny Bags (50kg)',
      storageLocationType: (r.storageLocationType as any) || 'On-Farm Chawl',
      storageFacilityName: r.storageFacilityName || undefined,
      district: r.district,
      taluka: r.taluka || '',
      village: r.village || '',
      coordinates: (r.coordinates as any) || { lat: 20.0894, lng: 73.8421 },
      qualityReport: r.qualityReport as any,
      status: r.status as any,
      createdAt: r.createdAt ? r.createdAt.toISOString() : new Date().toISOString(),
    };
  } catch (err) {
    return inMemoryProduceLots.find((l) => l.id === id) || null;
  }
}

export async function createProduceLot(data: Partial<ProduceLot>, actorUser: UserProfile): Promise<ProduceLot> {
  const lotId = `lot-gen-${Date.now()}`;
  const qty = Number(data.quantityQuintals);
  const price = Number(data.expectedPricePerQtl);

  const newLot: ProduceLot = {
    id: lotId,
    farmerId: actorUser.id,
    farmerName: actorUser.name,
    farmerPhone: actorUser.phone,
    fpoId: actorUser.fpoName ? 'user-fpo-1' : undefined,
    fpoApprovalStatus: undefined,
    crop: data.crop || 'Onion',
    variety: data.variety || 'Standard FAQ Local',
    grade: data.grade || 'Grade A',
    quantityQuintals: qty,
    totalQuantityQuintals: qty,
    allocatedQuantityQuintals: 0,
    soldQuantityQuintals: 0,
    expectedPricePerQtl: price,
    harvestDate: data.harvestDate || new Date().toISOString().split('T')[0],
    moisturePercentage: Number(data.moisturePercentage) || 11.5,
    packagingType: data.packagingType || 'Gunny Bags (50kg)',
    storageLocationType: data.storageLocationType || 'On-Farm Chawl',
    storageFacilityName: data.storageFacilityName,
    district: data.district || actorUser.district,
    taluka: data.taluka || 'Dindori',
    village: data.village || actorUser.villageOrCity || 'Khedgaon',
    coordinates: data.coordinates || actorUser.coordinates,
    qualityReport: {
      assayedBy: 'KisanSetu Digital Assay & Self-Declaration',
      assayDate: new Date().toISOString().split('T')[0],
      moisture: Number(data.moisturePercentage) || 11.5,
      foreignMatterPct: 0.8,
      sizeUniformityPct: 91.0,
      defectsPct: 1.2,
      passedGrade: data.grade || 'Grade A',
    },
    status: 'AVAILABLE',
    createdAt: new Date().toISOString(),
  };

  inMemoryProduceLots.unshift(newLot);
  persistLocalData();

  if (isDbConfigured && db) {
    try {
      await db.insert(produceLots).values({
        id: lotId,
        farmerId: actorUser.id,
        farmerName: actorUser.name,
        farmerPhone: actorUser.phone,
        fpoId: actorUser.fpoName ? 'user-fpo-1' : undefined,
        fpoApprovalStatus: null,
        fpoApprovalFpoId: null,
        crop: newLot.crop,
        variety: newLot.variety,
        grade: newLot.grade,
        initialQuantityQuintals: String(qty),
        availableQuantityQuintals: String(qty),
        allocatedQuantityQuintals: '0',
        soldQuantityQuintals: '0',
        expectedPricePerQtl: String(price),
        harvestDate: newLot.harvestDate,
        moisturePercentage: String(newLot.moisturePercentage),
        packagingType: newLot.packagingType,
        storageLocationType: newLot.storageLocationType,
        storageFacilityName: newLot.storageFacilityName,
        district: newLot.district,
        taluka: newLot.taluka,
        village: newLot.village,
        coordinates: newLot.coordinates,
        qualityReport: newLot.qualityReport,
        status: newLot.status,
      });

      await db.insert(lotComponents).values({
        lotId: lotId,
        batchCode: `BATCH-${lotId.toUpperCase()}-01`,
        quantityQuintals: String(qty),
        bagCount: Math.round(qty * 2),
        moisturePct: String(newLot.moisturePercentage),
        foreignMatterPct: '0.8',
        grade: newLot.grade,
        samplingDate: new Date().toISOString().split('T')[0],
      });
    } catch (e) {
      console.warn('[DB] createProduceLot fallback to memory:', e);
    }
  }

  return newLot;
}

export async function deleteProduceLot(id: string): Promise<boolean> {
  const idx = inMemoryProduceLots.findIndex((l) => l.id === id);
  if (idx !== -1) {
    inMemoryProduceLots.splice(idx, 1);
    persistLocalData();
  }

  if (isDbConfigured && db) {
    try {
      const res = await db.delete(produceLots).where(eq(produceLots.id, id)).returning({ id: produceLots.id });
      return res.length > 0;
    } catch {
      return idx !== -1;
    }
  }

  return idx !== -1;
}

// ----------------------------------------------------
// BUYER DEMANDS REPOSITORY
// ----------------------------------------------------
export async function getBuyerDemands(crop?: string, buyerId?: string) {
  if (!isDbConfigured || !db) {
    let filtered = [...inMemoryBuyerDemands];
    if (crop) filtered = filtered.filter((r) => r.crop.toLowerCase() === crop.toLowerCase());
    if (buyerId) filtered = filtered.filter((r) => r.buyerId === buyerId);
    return filtered;
  }

  try {
    const rows = await db.select().from(buyerDemands).orderBy(desc(buyerDemands.createdAt));
    let filtered = rows;
    if (crop) filtered = filtered.filter((r: any) => r.crop.toLowerCase() === crop.toLowerCase());
    if (buyerId) filtered = filtered.filter((r: any) => r.buyerId === buyerId);

    return filtered.map((r: any) => ({
      id: r.id,
      buyerId: r.buyerId,
      buyerName: r.buyerName,
      buyerOrganization: r.buyerOrganization,
      buyerType: r.buyerType as any,
      verifiedGst: r.verifiedGst || '27AAACM1944H1ZS',
      crop: r.crop as any,
      variety: r.variety,
      minGrade: r.minGrade as any,
      maxMoisturePct: Number(r.maxMoisturePct) || 12.0,
      quantityRequiredQuintals: Number(r.quantityRequiredQuintals),
      quantityFulfilledQuintals: Number(r.quantityFulfilledQuintals),
      targetPricePerQtl: Number(r.targetPricePerQtl),
      deliveryLocation: r.deliveryLocation as any,
      maxDistanceKm: Number(r.maxDistanceKm) || 200,
      requiredByDate: r.requiredByDate || '',
      paymentTerms: (r.paymentTerms as any) || 'Direct bank payment after delivery',
      deliveryMode: (r.deliveryMode as any) || 'EX_FARMGATE',
      status: r.status as any,
      createdAt: r.createdAt ? r.createdAt.toISOString() : new Date().toISOString(),
    }));
  } catch {
    let filtered = [...inMemoryBuyerDemands];
    if (crop) filtered = filtered.filter((r) => r.crop.toLowerCase() === crop.toLowerCase());
    if (buyerId) filtered = filtered.filter((r) => r.buyerId === buyerId);
    return filtered;
  }
}

export async function createBuyerDemand(body: any, actorUser: UserProfile) {
  const demandId = `demand-${Date.now()}`;
  const newDemand = {
    id: demandId,
    buyerId: actorUser.id,
    buyerName: actorUser.name,
    buyerOrganization: actorUser.businessName || actorUser.name,
    buyerType: body.buyerType || 'Processor',
    verifiedGst: actorUser.verificationDocId || '27AAACM1944H1ZS',
    crop: body.crop,
    variety: body.variety || 'Standard FAQ Variety',
    minGrade: body.minGrade || 'Grade A',
    maxMoisturePct: Number(body.maxMoisturePct || 12.0),
    quantityRequiredQuintals: Number(body.quantityRequiredQuintals),
    quantityFulfilledQuintals: 0,
    targetPricePerQtl: Number(body.targetPricePerQtl),
    deliveryLocation: body.deliveryLocation || {
      name: `${actorUser.district} Regional Terminal Hub`,
      district: actorUser.district,
      state: 'Maharashtra',
      coordinates: actorUser.coordinates,
    },
    maxDistanceKm: Number(body.maxDistanceKm || 200),
    requiredByDate: body.requiredByDate || new Date(Date.now() + 86400000 * 10).toISOString().split('T')[0],
    paymentTerms: body.paymentTerms || 'Direct bank payment after delivery',
    deliveryMode: body.deliveryMode || 'EX_FARMGATE',
    status: 'ACTIVE',
    createdAt: new Date().toISOString(),
  };

  inMemoryBuyerDemands.unshift(newDemand);
  persistLocalData();

  if (isDbConfigured && db) {
    try {
      await db.insert(buyerDemands).values({
        ...newDemand,
        maxMoisturePct: String(newDemand.maxMoisturePct),
        quantityRequiredQuintals: String(newDemand.quantityRequiredQuintals),
        quantityFulfilledQuintals: '0',
        targetPricePerQtl: String(newDemand.targetPricePerQtl),
        maxDistanceKm: String(newDemand.maxDistanceKm),
      });
    } catch (e) {
      console.warn('[DB] createBuyerDemand fallback to memory:', e);
    }
  }

  return newDemand;
}

// ----------------------------------------------------
// OFFERS REPOSITORY
// ----------------------------------------------------
export async function getOffers(farmerId?: string, buyerId?: string, lotId?: string) {
  if (!isDbConfigured || !db) {
    let filtered = [...inMemoryOffers];
    if (farmerId) filtered = filtered.filter((r) => r.farmerId === farmerId);
    if (buyerId) filtered = filtered.filter((r) => r.buyerId === buyerId);
    if (lotId) filtered = filtered.filter((r) => r.lotId === lotId);
    return filtered;
  }

  try {
    const rows = await db.select().from(offers).orderBy(desc(offers.createdAt));
    let filtered = rows;
    if (farmerId) filtered = filtered.filter((r: any) => r.farmerId === farmerId);
    if (buyerId) filtered = filtered.filter((r: any) => r.buyerId === buyerId);
    if (lotId) filtered = filtered.filter((r: any) => r.lotId === lotId);

    return filtered.map((r: any) => ({
      id: r.id,
      lotId: r.lotId,
      demandId: r.demandId || undefined,
      farmerId: r.farmerId,
      farmerName: r.farmerName,
      buyerId: r.buyerId,
      buyerName: r.buyerName,
      buyerOrg: r.buyerOrg || '',
      crop: r.crop as any,
      variety: r.variety || '',
      grade: (r.grade as any) || 'Grade A',
      quantityQuintals: Number(r.requestedQuantityQuintals),
      offeredPricePerQtl: Number(r.offeredPricePerQtl),
      totalGrossAmount: Number(r.totalGrossAmount),
      transportPaidBy: (r.transportPaidBy as any) || 'BUYER',
      pickupLocation: (r.pickupLocation as any) || { name: 'Farmgate', coordinates: { lat: 20.0894, lng: 73.8421 } },
      deliveryLocation: (r.deliveryLocation as any) || { name: 'Buyer Terminal', coordinates: { lat: 19.0760, lng: 72.9982 } },
      distanceKm: Number(r.distanceKm) || 165,
      estimatedFreight: Number(r.estimatedFreight) || 3300,
      netRealisationToFarmerPerQtl: Number(r.netRealisationToFarmerPerQtl) || Number(r.offeredPricePerQtl),
      paymentTerms: r.paymentTerms || 'Direct bank payment after delivery',
      notes: r.notes || '',
      status: r.status as any,
      createdAt: r.createdAt ? r.createdAt.toISOString() : new Date().toISOString(),
      expiresAt: r.expiresAt ? r.expiresAt.toISOString() : new Date(Date.now() + 86400000 * 3).toISOString(),
    }));
  } catch {
    let filtered = [...inMemoryOffers];
    if (farmerId) filtered = filtered.filter((r) => r.farmerId === farmerId);
    if (buyerId) filtered = filtered.filter((r) => r.buyerId === buyerId);
    if (lotId) filtered = filtered.filter((r) => r.lotId === lotId);
    return filtered;
  }
}

export async function createOffer(body: any, actorUser: UserProfile) {
  const { lotId, demandId, offeredPricePerQtl, transportPaidBy, notes } = body;
  const lot = await getProduceLotById(lotId);
  if (!lot) throw new Error('Target produce lot not found');
  if (actorUser.role === 'FPO' && (lot.fpoApprovalStatus !== 'APPROVED' || lot.fpoApprovalFpoId !== actorUser.id)) throw new Error('Farmer consent for this FPO is required before making an offer on the lot.');
  if (actorUser.role === 'FARMER') throw new Error('Farmers respond to buyer offers; they cannot create a buyer offer.');

  const price = Number(offeredPricePerQtl);
  const qty = Number(body.quantityQuintals ?? lot.quantityQuintals);
  if (!Number.isFinite(price) || price <= 0) throw new Error('Offer price must be greater than zero.');
  if (!Number.isFinite(qty) || qty <= 0 || qty > lot.quantityQuintals) throw new Error('Offer quantity must be within the available lot quantity.');
  const gross = price * qty;
  const offerId = `offer-${Date.now()}`;

  const newOffer = {
    id: offerId,
    lotId: lot.id,
    demandId: demandId || undefined,
    farmerId: lot.farmerId,
    farmerName: lot.farmerName,
    buyerId: actorUser.id,
    buyerName: actorUser.name,
    buyerOrg: actorUser.businessName || actorUser.name,
    crop: lot.crop,
    variety: lot.variety,
    grade: lot.grade,
    quantityQuintals: qty,
    requestedQuantityQuintals: String(qty),
    offeredPricePerQtl: price,
    totalGrossAmount: gross,
    transportPaidBy: transportPaidBy || 'BUYER',
    pickupLocation: {
      name: `${lot.village}, ${lot.taluka}, ${lot.district}`,
      coordinates: lot.coordinates,
    },
    deliveryLocation: {
      name: actorUser.villageOrCity || 'Buyer Central Hub',
      coordinates: actorUser.coordinates,
    },
    distanceKm: 165,
    estimatedFreight: 3300,
    netRealisationToFarmerPerQtl: transportPaidBy === 'BUYER' ? price : price - 20,
    paymentTerms: 'Direct bank payment after delivery',
    notes: notes || 'Formal binding digital procurement offer.',
    status: 'PENDING' as const,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 86400000 * 4).toISOString(),
  };

  if (isDbConfigured && db) {
    const { quantityQuintals: _quantityQuintals, ...offerRow } = newOffer;
      await db.insert(offers).values({
        ...offerRow,
        requestedQuantityQuintals: String(qty),
        offeredPricePerQtl: String(price),
        totalGrossAmount: String(gross),
        distanceKm: '165',
        estimatedFreight: '3300',
        netRealisationToFarmerPerQtl: String(newOffer.netRealisationToFarmerPerQtl),
        createdAt: new Date(newOffer.createdAt),
        expiresAt: new Date(newOffer.expiresAt),
      });

      await db.update(produceLots).set({ status: 'OFFER_RECEIVED' }).where(eq(produceLots.id, lot.id));
  }

  inMemoryOffers.unshift(newOffer);
  const memoryLot = inMemoryProduceLots.find((l) => l.id === lot.id);
  if (memoryLot && memoryLot.status === 'AVAILABLE') memoryLot.status = 'OFFER_RECEIVED';
  persistLocalData();

  return newOffer;
}

export async function createFarmerCounterOffer(body: any, actorUser: UserProfile) {
  const lot = await getProduceLotById(String(body.lotId || ''));
  if (!lot || lot.farmerId !== actorUser.id) throw new Error('You can only counteroffer on your own produce lot.');
  const demand = (await getBuyerDemands()).find((entry: any) => entry.id === body.demandId);
  if (!demand || demand.status !== 'ACTIVE') throw new Error('This buyer demand is no longer active.');
  if (String(demand.crop).toLowerCase() !== String(lot.crop).toLowerCase()) throw new Error('The buyer demand does not match this crop.');
  if (demand.variety && lot.variety && String(demand.variety).toLowerCase() !== String(lot.variety).toLowerCase()) throw new Error('The buyer demand does not match this variety.');
  const price = Number(body.offeredPricePerQtl);
  const quantity = Number(body.quantityQuintals);
  const demandRemaining = Number(demand.quantityRequiredQuintals) - Number(demand.quantityFulfilledQuintals || 0);
  if (!Number.isFinite(price) || price <= 0) throw new Error('Counteroffer price must be greater than zero.');
  if (!Number.isFinite(quantity) || quantity <= 0 || quantity > lot.quantityQuintals || quantity > demandRemaining) throw new Error('Counteroffer quantity must fit both the available lot and buyer demand.');
  if (quantity < Number(demand.minLotSizeQuintals || 0)) throw new Error(`This buyer requires at least ${demand.minLotSizeQuintals} Qtl per lot.`);
  const buyer = await getUserById(demand.buyerId);
  if (!buyer) throw new Error('Buyer account for this demand could not be found.');
  const id = `counter-${randomUUID()}`;
  const createdAt = new Date().toISOString();
  const counter = {
    id, lotId: lot.id, demandId: demand.id, farmerId: actorUser.id, farmerName: actorUser.name,
    buyerId: demand.buyerId, buyerName: demand.buyerName, buyerOrg: demand.buyerOrganization || demand.buyerName,
    crop: lot.crop, variety: lot.variety, grade: lot.grade, quantityQuintals: quantity,
    requestedQuantityQuintals: String(quantity), offeredPricePerQtl: price,
    totalGrossAmount: price * quantity, transportPaidBy: 'BUYER',
    pickupLocation: { name: `${lot.village}, ${lot.taluka}, ${lot.district}`, coordinates: lot.coordinates },
    deliveryLocation: demand.deliveryLocation, distanceKm: 0, estimatedFreight: 0,
    netRealisationToFarmerPerQtl: price, paymentTerms: demand.paymentTerms || 'Direct bank payment by agreement',
    notes: String(body.notes || '').slice(0, 1000), status: 'COUNTERED' as const, createdAt,
    expiresAt: demand.requiredByDate ? new Date(demand.requiredByDate).toISOString() : new Date(Date.now() + 86400000 * 3).toISOString(),
  };
  if (isDbConfigured && db) {
    const { quantityQuintals: _quantityQuintals, ...counterRow } = counter;
    await db.insert(offers).values({ ...counterRow, offeredPricePerQtl: String(price), totalGrossAmount: String(price * quantity), requestedQuantityQuintals: String(quantity), distanceKm: '0', estimatedFreight: '0', netRealisationToFarmerPerQtl: String(price), createdAt: new Date(counter.createdAt), expiresAt: new Date(counter.expiresAt) });
  }
  inMemoryOffers.unshift(counter);
  persistLocalData();
  return counter;
}

export async function rejectOffer(offerId: string): Promise<any> {
  const memoryOffer = inMemoryOffers.find((offer) => offer.id === offerId);
  if (!memoryOffer && isDbConfigured && db) {
    const rows = await db.select().from(offers).where(eq(offers.id, offerId)).limit(1);
    if (rows.length === 0) throw new Error(`Offer ${offerId} not found`);
    if (rows[0].status === 'ACCEPTED') throw new Error('Accepted offers cannot be rejected');
    await db.update(offers).set({ status: 'REJECTED' }).where(eq(offers.id, offerId));
    await db.update(produceLots).set({ status: 'AVAILABLE' }).where(eq(produceLots.id, rows[0].lotId));
    return { ...rows[0], status: 'REJECTED' };
  }
  if (!memoryOffer) throw new Error(`Offer ${offerId} not found`);
  if (memoryOffer.status === 'ACCEPTED') throw new Error('Accepted offers cannot be rejected');

  memoryOffer.status = 'REJECTED';
  const memoryLot = inMemoryProduceLots.find((lot) => lot.id === memoryOffer.lotId);
  if (memoryLot && memoryLot.status === 'OFFER_RECEIVED') memoryLot.status = 'AVAILABLE';
  persistLocalData();

  if (isDbConfigured && db) {
    await db.update(offers).set({ status: 'REJECTED' }).where(eq(offers.id, offerId));
    await db.update(produceLots).set({ status: 'AVAILABLE' }).where(eq(produceLots.id, memoryOffer.lotId));
  }

  return memoryOffer;
}

// ----------------------------------------------------
// ATOMIC QUANTITY ALLOCATION TRANSACTION (ZERO OVERSELLING)
// ----------------------------------------------------
export async function acceptOfferWithAtomicAllocation(
  offerId: string,
  actor: UserProfile
): Promise<{ offer: any; deal: TransactionDeal }> {
  // If Cloud SQL is connected, run real PostgreSQL transaction
  if (isDbConfigured && db) {
    try {
      return await db.transaction(async (tx: any) => {
        const offerRows = await tx.select().from(offers).where(eq(offers.id, offerId)).limit(1).for('update');
        if (offerRows.length === 0) {
          throw new Error(`Offer ${offerId} not found`);
        }
        const offerRecord = offerRows[0];
        if (offerRecord.status === 'ACCEPTED') {
          throw new Error('Offer has already been accepted');
        }
        const authorized = offerRecord.status === 'COUNTERED'
          ? ['BUYER', 'FPO'].includes(actor.role) && offerRecord.buyerId === actor.id
          : actor.role === 'FARMER' && offerRecord.farmerId === actor.id && offerRecord.status === 'PENDING';
        if (!authorized) throw new Error('Only the receiving party can accept this offer.');

        if (offerRecord.demandId) {
          const demandRows = await tx.select().from(buyerDemands).where(eq(buyerDemands.id, offerRecord.demandId)).limit(1).for('update');
          const demand = demandRows[0];
          if (!demand || demand.status !== 'ACTIVE') throw new Error('Buyer demand is no longer active.');
          const fulfilled = Number(demand.quantityFulfilledQuintals || 0);
          const required = Number(demand.quantityRequiredQuintals);
          if (fulfilled + Number(offerRecord.requestedQuantityQuintals) > required) throw new Error('Accepting this counteroffer would exceed the buyer’s remaining demand.');
          const nextFulfilled = fulfilled + Number(offerRecord.requestedQuantityQuintals);
          await tx.update(buyerDemands).set({
            quantityFulfilledQuintals: String(nextFulfilled),
            status: nextFulfilled >= required ? 'FULFILLED' : 'ACTIVE',
          }).where(eq(buyerDemands.id, offerRecord.demandId));
        }

        const requestedQty = Number(offerRecord.requestedQuantityQuintals);
        const agreedPrice = Number(offerRecord.offeredPricePerQtl);
        const totalAmount = Number(offerRecord.totalGrossAmount);

        const lotRows = await tx.execute(
          sql`SELECT id, available_quantity_quintals, allocated_quantity_quintals, sold_quantity_quintals, status FROM produce_lots WHERE id = ${offerRecord.lotId} FOR UPDATE`
        );

        if (!lotRows.rows || lotRows.rows.length === 0) {
          throw new Error(`Produce lot ${offerRecord.lotId} not found for allocation`);
        }

        const currentLot = lotRows.rows[0] as any;
        const currentAvailable = Number(currentLot.available_quantity_quintals);
        const currentAllocated = Number(currentLot.allocated_quantity_quintals);

        if (requestedQty > currentAvailable) {
          throw new Error(
            `Allocation rejected: Requested ${requestedQty} Qtl exceeds available inventory (${currentAvailable} Qtl remaining on lot ${offerRecord.lotId}).`
          );
        }

        const newAvailable = currentAvailable - requestedQty;
        const newAllocated = currentAllocated + requestedQty;
        const newLotStatus = newAvailable <= 0 ? 'IN_DEAL' : 'PARTIALLY_ALLOCATED';

        await tx.execute(
          sql`UPDATE produce_lots 
              SET available_quantity_quintals = ${newAvailable}, 
                  allocated_quantity_quintals = ${newAllocated}, 
                  status = ${newLotStatus},
                  updated_at = NOW() 
              WHERE id = ${offerRecord.lotId}`
        );

        await tx.execute(sql`UPDATE offers SET status = 'ACCEPTED' WHERE id = ${offerId}`);

        const dealId = `deal-ksetu-${Date.now()}`;
        const dealNumber = `KS-2026-MH-${Math.floor(1000 + Math.random() * 9000)}`;

        const newDealValues = {
          id: dealId,
          dealNumber,
          lotId: offerRecord.lotId,
          offerId: offerRecord.id,
          farmerId: offerRecord.farmerId,
          farmerName: offerRecord.farmerName,
          buyerId: offerRecord.buyerId,
          buyerName: offerRecord.buyerName,
          buyerOrg: offerRecord.buyerOrg,
          crop: offerRecord.crop,
          variety: offerRecord.variety,
          grade: offerRecord.grade,
          allocatedQuantityQuintals: String(requestedQty),
          finalVerifiedQuantityQuintals: String(requestedQty),
          agreedPricePerQtl: String(agreedPrice),
          totalDealAmount: String(totalAmount),
          currentState: 'OFFER_ACCEPTED',
          paymentStatus: 'PENDING',
          amountHeld: '0',
        };

        await tx.insert(deals).values(newDealValues);

        await tx.insert(dealStatusHistory).values({
          dealId,
          state: 'OFFER_ACCEPTED',
          actor: `${actor.name} (${actor.role})`,
          notes: `Offer accepted at ₹${agreedPrice}/Qtl. Atomically reserved ${requestedQty} Qtl produce.`,
        });

        await tx.insert(transactionRecords).values({
          id: `tx-alloc-${Date.now()}`,
          dealId,
          lotId: offerRecord.lotId,
          transactionType: 'QUANTITY_ALLOCATED',
          quantityChangeQuintals: String(requestedQty),
          remainingLotQuantityQuintals: String(newAvailable),
          amount: String(totalAmount),
          initiatedBy: `${actor.name} (${actor.role})`,
          description: `Atomically allocated ${requestedQty} Qtl for deal ${dealNumber}. Remaining lot stock: ${newAvailable} Qtl.`,
        });

        const createdDeal: TransactionDeal = {
          id: dealId,
          dealNumber,
          lotId: offerRecord.lotId,
          offerId: offerRecord.id,
          farmerId: offerRecord.farmerId,
          farmerName: offerRecord.farmerName,
          buyerId: offerRecord.buyerId,
          buyerName: offerRecord.buyerName,
          buyerOrg: offerRecord.buyerOrg || '',
          crop: offerRecord.crop as any,
          variety: offerRecord.variety || '',
          grade: (offerRecord.grade as any) || 'Grade A',
          agreedQuantityQuintals: requestedQty,
          agreedPricePerQtl: agreedPrice,
          totalDealAmount: totalAmount,
          currentState: 'OFFER_ACCEPTED',
          stateHistory: [
            {
              state: 'OFFER_ACCEPTED',
              timestamp: new Date().toISOString(),
              actor: `${actor.name} (${actor.role})`,
              notes: `Offer accepted at ₹${agreedPrice}/Qtl. Atomically reserved ${requestedQty} Qtl produce.`,
            },
          ],
          payment: {
            status: 'PENDING',
            bankTransferReference: undefined,
            updatedAt: new Date().toISOString(),
          },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        return {
          offer: { ...offerRecord, status: 'ACCEPTED' },
          deal: createdDeal,
        };
      });
    } catch (dbErr) {
      throw dbErr;
    }
  }

  // In-memory atomic allocation
  const offer = inMemoryOffers.find((o) => o.id === offerId);
  if (!offer) throw new Error(`Offer ${offerId} not found`);
  if (offer.status === 'ACCEPTED') throw new Error('Offer has already been accepted');
  const authorized = offer.status === 'COUNTERED'
    ? ['BUYER', 'FPO'].includes(actor.role) && offer.buyerId === actor.id
    : actor.role === 'FARMER' && offer.farmerId === actor.id && offer.status === 'PENDING';
  if (!authorized) throw new Error('Only the receiving party can accept this offer.');

  const requestedQty = Number(offer.requestedQuantityQuintals || offer.quantityQuintals);
  const agreedPrice = Number(offer.offeredPricePerQtl);
  const totalAmount = Number(offer.totalGrossAmount || agreedPrice * requestedQty);

  const lot = inMemoryProduceLots.find((l) => l.id === offer.lotId);
  if (!lot) throw new Error(`Produce lot ${offer.lotId} not found`);

  const currentAvailable = Number(lot.quantityQuintals);
  if (requestedQty > currentAvailable) {
    throw new Error(
      `Allocation rejected: Requested ${requestedQty} Qtl exceeds available inventory (${currentAvailable} Qtl remaining on lot ${offer.lotId}).`
    );
  }

  if (offer.demandId) {
    const demand = inMemoryBuyerDemands.find((entry) => entry.id === offer.demandId);
    if (!demand || demand.status !== 'ACTIVE') throw new Error('Buyer demand is no longer active.');
    const nextFulfilled = Number(demand.quantityFulfilledQuintals || 0) + requestedQty;
    if (nextFulfilled > Number(demand.quantityRequiredQuintals)) throw new Error('Accepting this counteroffer would exceed the buyer’s remaining demand.');
    demand.quantityFulfilledQuintals = nextFulfilled;
    demand.status = nextFulfilled >= Number(demand.quantityRequiredQuintals) ? 'FULFILLED' : 'ACTIVE';
  }

  // Atomically update in-memory lot
  const newAvailable = currentAvailable - requestedQty;
  lot.quantityQuintals = newAvailable;
  lot.allocatedQuantityQuintals = (lot.allocatedQuantityQuintals || 0) + requestedQty;
  lot.status = newAvailable <= 0 ? 'IN_DEAL' : 'MATCHED';

  offer.status = 'ACCEPTED';

  const dealId = `deal-ksetu-${Date.now()}`;
  const dealNumber = `KS-2026-MH-${Math.floor(1000 + Math.random() * 9000)}`;

  const createdDeal: TransactionDeal = {
    id: dealId,
    dealNumber,
    lotId: offer.lotId,
    offerId: offer.id,
    farmerId: offer.farmerId,
    farmerName: offer.farmerName,
    buyerId: offer.buyerId,
    buyerName: offer.buyerName,
    buyerOrg: offer.buyerOrg || '',
    crop: offer.crop as any,
    variety: offer.variety || '',
    grade: (offer.grade as any) || 'Grade A',
    agreedQuantityQuintals: requestedQty,
    agreedPricePerQtl: agreedPrice,
    totalDealAmount: totalAmount,
    currentState: 'OFFER_ACCEPTED',
    stateHistory: [
      {
        state: 'OFFER_ACCEPTED',
        timestamp: new Date().toISOString(),
        actor: `${actor.name} (${actor.role})`,
        notes: `Offer accepted at ₹${agreedPrice}/Qtl. Atomically reserved ${requestedQty} Qtl produce.`,
      },
    ],
    payment: {
      status: 'PENDING',
      bankTransferReference: undefined,
      updatedAt: new Date().toISOString(),
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  inMemoryDeals.unshift(createdDeal);

  inMemoryTransactions.unshift({
    id: `tx-alloc-${Date.now()}`,
    dealId,
    lotId: offer.lotId,
    transactionType: 'QUANTITY_ALLOCATED',
    quantityChangeQuintals: String(requestedQty),
    remainingLotQuantityQuintals: String(newAvailable),
    amount: String(totalAmount),
    initiatedBy: `${actor.name} (${actor.role})`,
    description: `Atomically allocated ${requestedQty} Qtl for deal ${dealNumber}. Remaining lot stock: ${newAvailable} Qtl.`,
    createdAt: new Date().toISOString(),
  });
  persistLocalData();

  return { offer, deal: createdDeal };
}

// ----------------------------------------------------
// DEALS REPOSITORY & TRANSACTION STATE MACHINE
// ----------------------------------------------------
export async function getDeals(farmerId?: string, buyerId?: string): Promise<TransactionDeal[]> {
  if (!isDbConfigured || !db) {
    let filtered = [...inMemoryDeals];
    if (farmerId) filtered = filtered.filter((d) => d.farmerId === farmerId);
    if (buyerId) filtered = filtered.filter((d) => d.buyerId === buyerId);
    return filtered;
  }

  try {
    const dealRows = await db.select().from(deals).orderBy(desc(deals.createdAt));
    let filtered = dealRows;
    if (farmerId) filtered = filtered.filter((d: any) => d.farmerId === farmerId);
    if (buyerId) filtered = filtered.filter((d: any) => d.buyerId === buyerId);

    const historyRows = await db.select().from(dealStatusHistory).orderBy(dealStatusHistory.createdAt);

    return filtered.map((d: any) => {
      const dealHist = historyRows
        .filter((h: any) => h.dealId === d.id)
        .map((h: any) => ({
          state: h.state as DealLifecycleState,
          timestamp: h.createdAt ? h.createdAt.toISOString() : new Date().toISOString(),
          actor: h.actor,
          notes: h.notes || undefined,
        }));

      return {
        id: d.id,
        dealNumber: d.dealNumber,
        lotId: d.lotId,
        offerId: d.offerId || '',
        farmerId: d.farmerId,
        farmerName: d.farmerName,
        buyerId: d.buyerId,
        buyerName: d.buyerName,
        buyerOrg: d.buyerOrg || '',
        crop: d.crop as any,
        variety: d.variety || '',
        grade: (d.grade as any) || 'Grade A',
        agreedQuantityQuintals: Number(d.allocatedQuantityQuintals),
        agreedPricePerQtl: Number(d.agreedPricePerQtl),
        totalDealAmount: Number(d.totalDealAmount),
        currentState: d.currentState as DealLifecycleState,
        stateHistory: dealHist.length > 0 ? dealHist : [
          {
            state: d.currentState as DealLifecycleState,
            timestamp: d.createdAt ? d.createdAt.toISOString() : new Date().toISOString(),
            actor: 'System',
            notes: 'Deal record',
          },
        ],
        payment: {
          status: (d.paymentStatus as any) || 'PENDING',
          bankTransferReference: undefined,
          amountHeld: Number(d.amountHeld) || 0,
          updatedAt: d.updatedAt ? d.updatedAt.toISOString() : new Date().toISOString(),
        },
        verificationReport: d.verificationReport as any,
        logistics: d.logistics as any,
        logisticsBooking: d.logisticsBooking as any,
        weighbridgeReceipt: d.weighbridgeReceipt as any,
        settlementApproval: d.settlementApproval as any,
        farmerSignature: d.farmerSignature as any,
        buyerSignature: d.buyerSignature as any,
        grievance: d.grievance as any,
        createdAt: d.createdAt ? d.createdAt.toISOString() : new Date().toISOString(),
        updatedAt: d.updatedAt ? d.updatedAt.toISOString() : new Date().toISOString(),
      };
    });
  } catch {
    let filtered = [...inMemoryDeals];
    if (farmerId) filtered = filtered.filter((d) => d.farmerId === farmerId);
    if (buyerId) filtered = filtered.filter((d) => d.buyerId === buyerId);
    return filtered;
  }
}

export async function getDealById(id: string): Promise<TransactionDeal | null> {
  const list = await getDeals();
  return list.find((d) => d.id === id) || null;
}

export async function transitionDealLifecycle(
  dealId: string,
  nextState: DealLifecycleState,
  body: any,
  actorUser: UserProfile
): Promise<TransactionDeal> {
  const allowedTransitions: Record<string, string[]> = {
    OFFER_ACCEPTED: ['PHYSICAL_VERIFICATION', 'DISPUTED'],
    PHYSICAL_VERIFICATION: ['VERIFICATION_PASSED', 'DISPUTED'],
    VERIFICATION_PASSED: ['VERIFICATION_PASSED', 'DEAL_CONFIRMED', 'DISPUTED'],
    DEAL_CONFIRMED: ['DEAL_CONFIRMED', 'LOGISTICS_COORDINATED', 'DISPUTED'],
    LOGISTICS_COORDINATED: ['LOGISTICS_COORDINATED', 'DISPATCHED', 'DISPUTED'],
    DISPATCHED: ['DELIVERED', 'DISPUTED'],
    DELIVERED: ['DELIVERED', 'PAYMENT_INITIATED', 'COMPLETED', 'DISPUTED'],
    PAYMENT_INITIATED: ['PAYMENT_INITIATED', 'COMPLETED', 'DISPUTED'],
    COMPLETED: [],
    DISPUTED: [],
  };

  const currentForAuth = await getDealById(dealId);
  if (!currentForAuth) throw new Error('Deal not found');
  if (actorUser.role === 'ADMIN' && nextState !== 'DISPUTED') {
    throw new Error('Admin accounts are read-only for operational deal actions.');
  }
  if (actorUser.role !== 'ADMIN') {
    const ownsDeal = actorUser.role === 'FARMER' && actorUser.id === currentForAuth.farmerId
      || actorUser.role === 'BUYER' && actorUser.id === currentForAuth.buyerId
      || actorUser.role === 'LOGISTICS' && (currentForAuth.logisticsBooking?.providerId === actorUser.id
        || actorUser.id === 'user-logistics-1' && currentForAuth.logisticsBooking?.providerId?.startsWith('opt-'));
    if (!ownsDeal) throw new Error('This account is not a participant in the deal.');
    const permitted =
      (nextState === 'PHYSICAL_VERIFICATION' || nextState === 'VERIFICATION_PASSED') && actorUser.role === 'BUYER' ||
      nextState === 'VERIFICATION_PASSED' && (body.farmerSignature && actorUser.role === 'FARMER' || body.buyerSignature && actorUser.role === 'BUYER') ||
      nextState === 'DEAL_CONFIRMED' && (actorUser.role === 'FARMER' || actorUser.role === 'BUYER') ||
      nextState === 'LOGISTICS_COORDINATED' && (actorUser.role === 'FARMER' || actorUser.role === 'LOGISTICS') ||
      nextState === 'DISPATCHED' && (actorUser.role === 'FARMER' || actorUser.role === 'LOGISTICS') ||
      nextState === 'DELIVERED' && actorUser.role === 'BUYER' ||
      nextState === 'PAYMENT_INITIATED' && actorUser.role === 'BUYER' ||
      nextState === 'COMPLETED' && actorUser.role === 'FARMER';
    if (!permitted) throw new Error(`The ${actorUser.role.toLowerCase()} role cannot perform this deal step.`);
  }
  if (nextState === 'DELIVERED' && !body.weighbridgeReceipt) {
    throw new Error('Only a buyer receiving-yard weighbridge receipt can mark a deal delivered.');
  }
  if (nextState === 'COMPLETED') {
    const settlement = body.settlementApproval || currentForAuth.settlementApproval || {};
    if (!(settlement.paymentInitiated?.approved && settlement.paymentReceived?.approved)) {
      throw new Error('Buyer bank payment and farmer receipt confirmation are required before completion.');
    }
  }

  // Try PostgreSQL if configured
  if (isDbConfigured && db) {
    try {
      return await db.transaction(async (tx: any) => {
        const existingDeals = await tx.select().from(deals).where(eq(deals.id, dealId)).limit(1);
        if (existingDeals.length > 0) {
          const deal = existingDeals[0];
          if (!allowedTransitions[deal.currentState]?.includes(nextState)) {
            throw new Error(`Invalid deal transition: ${deal.currentState} -> ${nextState}`);
          }
          const settlementApproval = body.settlementApproval || deal.settlementApproval || {};
          const allocatedQty = Number(deal.allocatedQuantityQuintals);
          const actorDesc = body.actor || `${actorUser.name} (${actorUser.role})`;
          const notesDesc = body.notes || `Transitioned deal to ${nextState}`;

          let newPaymentStatus = deal.paymentStatus;
          let newAmountHeld = deal.amountHeld;

          if (nextState === 'PAYMENT_INITIATED') {
            newPaymentStatus = 'PAYMENT_INITIATED';
            newAmountHeld = 0;
          } else if (nextState === 'COMPLETED') {
            newPaymentStatus = 'RELEASED_TO_FARMER';
            await tx.execute(sql`
              UPDATE produce_lots 
              SET allocated_quantity_quintals = allocated_quantity_quintals - ${allocatedQty},
                  sold_quantity_quintals = sold_quantity_quintals + ${allocatedQty},
                  status = CASE WHEN available_quantity_quintals <= 0 THEN 'SOLD' ELSE status END,
                  updated_at = NOW() 
              WHERE id = ${deal.lotId}
            `);
          }

          const updatePayload: any = {
            currentState: nextState,
            paymentStatus: newPaymentStatus,
            amountHeld: newAmountHeld,
            updatedAt: new Date(),
          };

          if (body.verificationData) updatePayload.verificationReport = body.verificationData;
          if (body.logisticsData) updatePayload.logistics = body.logisticsData;
          if (body.farmerSignature) updatePayload.farmerSignature = body.farmerSignature;
          if (body.buyerSignature) updatePayload.buyerSignature = body.buyerSignature;
          if (body.logisticsBooking) updatePayload.logisticsBooking = body.logisticsBooking;
          if (body.weighbridgeReceipt) updatePayload.weighbridgeReceipt = body.weighbridgeReceipt;
          if (body.settlementApproval) updatePayload.settlementApproval = body.settlementApproval;

          await tx.update(deals).set(updatePayload).where(eq(deals.id, dealId));

          await tx.insert(dealStatusHistory).values({
            dealId: deal.id,
            state: nextState,
            actor: actorDesc,
            notes: notesDesc,
            payload: body,
          });

          // Read after the transaction commits below; a separate connection
          // cannot reliably see this uncommitted update from inside the tx.
          return true;
        }
      });
      const updated = await getDealById(dealId);
      if (!updated) throw new Error(`Deal ${dealId} could not be reloaded after transition`);
      return updated as TransactionDeal;
    } catch (e) {
      console.warn('[DB] transitionDealLifecycle fallback to memory:', e);
    }
  }

  // In-memory transition
  const deal = inMemoryDeals.find((d) => d.id === dealId);
  if (!deal) throw new Error('Deal not found');

  if (!allowedTransitions[deal.currentState]?.includes(nextState)) {
    throw new Error(`Invalid deal transition: ${deal.currentState} -> ${nextState}`);
  }
  const allocatedQty = Number(deal.agreedQuantityQuintals);
  const actorDesc = body.actor || `${actorUser.name} (${actorUser.role})`;
  const notesDesc = body.notes || `Transitioned deal to ${nextState}`;

  deal.currentState = nextState;

  if (nextState === 'PAYMENT_INITIATED') {
    deal.payment.status = 'PAYMENT_CONFIRMED';
    deal.payment.amountHeld = 0;
  } else if (nextState === 'COMPLETED') {
    deal.payment.status = 'RELEASED_TO_FARMER';
    const lot = inMemoryProduceLots.find((l) => l.id === deal.lotId);
    if (lot) {
      lot.allocatedQuantityQuintals = Math.max(0, (lot.allocatedQuantityQuintals || 0) - allocatedQty);
      lot.soldQuantityQuintals = (lot.soldQuantityQuintals || 0) + allocatedQty;
      if (lot.quantityQuintals <= 0) lot.status = 'SOLD';
    }

    inMemoryTransactions.unshift({
      id: `tx-comp-${Date.now()}`,
      dealId: deal.id,
      lotId: deal.lotId,
      transactionType: 'DEAL_COMPLETED',
      quantityChangeQuintals: String(allocatedQty),
      remainingLotQuantityQuintals: '0',
      amount: String(deal.totalDealAmount),
      initiatedBy: actorDesc,
      description: `Deal ${deal.dealNumber} completed. ${allocatedQty} Qtl permanently marked sold. Escrow released to farmer.`,
      createdAt: new Date().toISOString(),
    });
  } else if (nextState === 'DISPUTED' && body.cancelDeal) {
    const lot = inMemoryProduceLots.find((l) => l.id === deal.lotId);
    if (lot) {
      lot.quantityQuintals += allocatedQty;
      lot.allocatedQuantityQuintals = Math.max(0, (lot.allocatedQuantityQuintals || 0) - allocatedQty);
      lot.status = 'AVAILABLE';
    }

    inMemoryTransactions.unshift({
      id: `tx-rel-${Date.now()}`,
      dealId: deal.id,
      lotId: deal.lotId,
      transactionType: 'QUANTITY_RELEASED',
      quantityChangeQuintals: String(allocatedQty),
      remainingLotQuantityQuintals: String(allocatedQty),
      amount: '0',
      initiatedBy: actorDesc,
      description: `Deal cancelled/disputed. Safely released ${allocatedQty} Qtl reserved produce back to farmer available inventory.`,
      createdAt: new Date().toISOString(),
    });
  }

  if (body.verificationData) deal.verificationReport = body.verificationData;
  if (body.logisticsData) deal.logistics = body.logisticsData;
  if (body.farmerSignature) deal.farmerSignature = body.farmerSignature;
  if (body.buyerSignature) deal.buyerSignature = body.buyerSignature;
  if (body.logisticsBooking) deal.logisticsBooking = body.logisticsBooking;
  if (body.weighbridgeReceipt) deal.weighbridgeReceipt = body.weighbridgeReceipt;
  if (body.settlementApproval) deal.settlementApproval = body.settlementApproval;

  deal.stateHistory.push({
    state: nextState,
    timestamp: new Date().toISOString(),
    actor: actorDesc,
    notes: notesDesc,
  });
  deal.updatedAt = new Date().toISOString();
  persistLocalData();

  return deal;
}

// ----------------------------------------------------
// GRIEVANCES REPOSITORY
// ----------------------------------------------------
export async function getGrievances(): Promise<GrievanceCase[]> {
  if (!isDbConfigured || !db) {
    return inMemoryGrievances;
  }
  try {
    const rows = await db.select().from(grievances).orderBy(desc(grievances.createdAt));
    return rows.map((r: any) => ({
      id: r.id,
      claimantUserId: r.claimantUserId || undefined,
      caseNumber: r.caseNumber,
      dealId: r.dealId || undefined,
      dealNumber: r.dealNumber || undefined,
      category: r.category as any,
      title: r.title,
      claimantRole: r.claimantRole as any,
      claimantName: r.claimantName,
      claimantPhone: r.claimantPhone || '',
      respondentName: r.respondentName,
      respondentOrg: r.respondentOrg || '',
      commodity: r.commodity || '',
      quantityQuintals: r.quantityQuintals ? Number(r.quantityQuintals) : undefined,
      disputedAmount: Number(r.disputedAmount),
      description: r.description,
      evidence: (r.evidence as any) || {},
      status: r.status as any,
      filedDate: r.filedDate,
      assignedMediator: r.assignedMediator as any,
      resolution: r.resolution as any,
    }));
  } catch {
    return inMemoryGrievances;
  }
}

export async function createGrievance(data: any, actorUser: UserProfile): Promise<GrievanceCase> {
  const caseNum = `MH-GRIEV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  const grievId = `griev-${Date.now()}`;

  const newRecord: GrievanceCase = {
    id: grievId,
    claimantUserId: actorUser.id,
    caseNumber: caseNum,
    dealId: data.dealId || undefined,
    dealNumber: data.dealNumber || undefined,
    category: data.category || 'WEIGHBRIDGE_DISCREPANCY',
    title: data.title || `Grievance re: ${data.dealNumber || 'APMC Trade Issue'}`,
    claimantRole: actorUser.role === 'BUYER' ? 'BUYER' : actorUser.role === 'FPO' ? 'FPO' : 'FARMER',
    claimantName: actorUser.name,
    claimantPhone: actorUser.phone,
    respondentName: data.respondentName || 'Buyer / Counterparty',
    respondentOrg: data.respondentOrg || 'Registered APMC Licensee',
    commodity: data.commodity || 'Onion',
    quantityQuintals: data.quantityQuintals ? Number(data.quantityQuintals) : undefined,
    disputedAmount: Number(data.disputedAmount) || 5000,
    description: data.description || 'Dispute submitted for formal conciliation.',
    evidence: {
      weighbridgeSlipNo: data.evidence?.weighbridgeSlipNo,
      assayLabReportNo: data.evidence?.assayLabReportNo,
      supportingDocName: data.evidence?.supportingDocName || 'Uploaded Evidence Document',
    },
    status: 'OPEN',
    filedDate: new Date().toISOString().split('T')[0],
    assignedMediator: {
      name: 'Sanjay Deshmukh',
      designation: 'APMC Arbitrator & State Marketing Inspector',
      jurisdiction: `${actorUser.district} APMC Jurisdiction`,
    },
  };

  inMemoryGrievances.unshift(newRecord);
  persistLocalData();

  if (isDbConfigured && db) {
    try {
      await db.insert(grievances).values({
        ...newRecord,
        disputedAmount: String(newRecord.disputedAmount),
        quantityQuintals: newRecord.quantityQuintals ? String(newRecord.quantityQuintals) : undefined,
      });

      if (data.dealId) {
        await db.update(deals).set({
          currentState: 'DISPUTED',
          paymentStatus: 'DISPUTED',
          grievance: {
            filedBy: newRecord.claimantRole === 'BUYER' ? 'BUYER' : 'FARMER',
            reason: newRecord.title,
            description: newRecord.description,
            status: 'OPEN',
            filedAt: new Date().toISOString(),
          },
        }).where(eq(deals.id, data.dealId));

        await db.insert(dealStatusHistory).values({
          dealId: data.dealId,
          state: 'DISPUTED',
          actor: `${actorUser.name} (${actorUser.role})`,
          notes: `Formal dispute case filed: ${caseNum}`,
        });
      }
    } catch (e) {
      console.warn('[DB] createGrievance fallback to memory:', e);
    }
  }

  return newRecord;
}

export async function resolveGrievance(id: string, body: any): Promise<GrievanceCase> {
  const { orderSummary, settlementAmountToFarmer, settlementRefundToBuyer, penaltiesImposed } = body;
  const resolution = {
    rulingDate: new Date().toISOString().split('T')[0],
    orderSummary: orderSummary || 'Arbitration hearing concluded. Settlement terms finalized.',
    settlementAmountToFarmer: Number(settlementAmountToFarmer) || 0,
    settlementRefundToBuyer: Number(settlementRefundToBuyer) || 0,
    penaltiesImposed,
    arbitratorSignature: 'MSAMB Conciliation Directorate',
  };

  const item = (await getGrievances()).find((g) => g.id === id || g.caseNumber === id);
  if (!item) throw new Error('Grievance case not found.');
  if (item) {
    item.status = 'RESOLVED';
    item.resolution = resolution;
    persistLocalData();
  }

  if (isDbConfigured && db) {
    try {
      await db.update(grievances).set({
        status: 'RESOLVED',
        resolution,
        updatedAt: new Date(),
      }).where(eq(grievances.id, item.id));

      if (item?.dealId) {
        await db.update(deals).set({
          currentState: 'COMPLETED',
          paymentStatus: 'RELEASED_TO_FARMER',
          updatedAt: new Date(),
        }).where(eq(deals.id, item.dealId));
      }
    } catch (e) {
      console.warn('[DB] resolveGrievance fallback to memory:', e);
    }
  }

  return item;
}

// ----------------------------------------------------
// STORAGE REQUESTS REPOSITORY
// ----------------------------------------------------
export async function getStorageRequests(farmerId?: string): Promise<StorageBookingRequest[]> {
  if (!isDbConfigured || !db) {
    let filtered = [...inMemoryStorageRequests];
    if (farmerId) filtered = filtered.filter((r) => r.farmerId === farmerId);
    return filtered;
  }

  try {
    const rows = await db.select().from(storageRequests).orderBy(desc(storageRequests.createdAt));
    let filtered = rows;
    if (farmerId) filtered = filtered.filter((r: any) => r.farmerId === farmerId);

    return filtered.map((r: any) => ({
      id: r.id,
      warehouseId: r.warehouseId,
      warehouseCode: r.warehouseCode || '',
      warehouseName: r.warehouseName,
      warehouseType: r.warehouseType as any,
      district: r.district,
      farmerId: r.farmerId,
      farmerName: r.farmerName,
      farmerPhone: r.farmerPhone || '',
      crop: r.crop,
      quantityQuintals: Number(r.quantityQuintals),
      depositDate: r.depositDate,
      holdingDaysEstimated: r.holdingDaysEstimated,
      monthlyTariffPerQtl: Number(r.monthlyTariffPerQtl),
      totalEstimatedRent: Number(r.totalEstimatedRent),
      eligiblePledgeLoanAmount: Number(r.eligiblePledgeLoanAmount) || 0,
      status: r.status as any,
      statusNotes: r.statusNotes || '',
      sourceProvenance: (r.sourceProvenance as any) || { source: 'MSWC' },
      createdAt: r.createdAt ? r.createdAt.toISOString() : new Date().toISOString(),
      updatedAt: r.updatedAt ? r.updatedAt.toISOString() : new Date().toISOString(),
    }));
  } catch {
    let filtered = [...inMemoryStorageRequests];
    if (farmerId) filtered = filtered.filter((r) => r.farmerId === farmerId);
    return filtered;
  }
}

export async function createStorageRequest(record: any): Promise<StorageBookingRequest> {
  const newRequest: StorageBookingRequest = {
    id: record.id,
    warehouseId: record.warehouseId,
    warehouseCode: record.warehouseCode,
    warehouseName: record.warehouseName,
    warehouseType: record.warehouseType,
    district: record.district,
    farmerId: record.farmerId,
    farmerName: record.farmerName,
    farmerPhone: record.farmerPhone,
    crop: record.crop,
    quantityQuintals: Number(record.quantityQuintals),
    depositDate: record.depositDate,
    holdingDaysEstimated: record.holdingDaysEstimated,
    monthlyTariffPerQtl: Number(record.monthlyTariffPerQtl),
    totalEstimatedRent: Number(record.totalEstimatedRent),
    eligiblePledgeLoanAmount: Number(record.eligiblePledgeLoanAmount),
    status: record.status || 'REQUESTED',
    statusNotes: record.statusNotes,
    sourceProvenance: record.sourceProvenance,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  inMemoryStorageRequests.unshift(newRequest);
  persistLocalData();

  if (isDbConfigured && db) {
    try {
      await db.insert(storageRequests).values({
        id: record.id,
        warehouseId: record.warehouseId,
        warehouseCode: record.warehouseCode,
        warehouseName: record.warehouseName,
        warehouseType: record.warehouseType,
        district: record.district,
        farmerId: record.farmerId,
        farmerName: record.farmerName,
        farmerPhone: record.farmerPhone,
        crop: record.crop,
        quantityQuintals: String(record.quantityQuintals),
        depositDate: record.depositDate,
        holdingDaysEstimated: record.holdingDaysEstimated,
        monthlyTariffPerQtl: String(record.monthlyTariffPerQtl),
        totalEstimatedRent: String(record.totalEstimatedRent),
        eligiblePledgeLoanAmount: String(record.eligiblePledgeLoanAmount),
        status: record.status || 'REQUESTED',
        statusNotes: record.statusNotes,
        sourceProvenance: record.sourceProvenance,
      });
    } catch (e) {
      console.warn('[DB] createStorageRequest fallback to memory:', e);
    }
  }

  return newRequest;
}

// ----------------------------------------------------
// TRANSACTION RECORDS (AUDIT LEDGER)
// ----------------------------------------------------
export async function getTransactionRecords(lotId?: string, dealId?: string) {
  if (!isDbConfigured || !db) {
    let filtered = [...inMemoryTransactions];
    if (lotId) filtered = filtered.filter((r) => r.lotId === lotId);
    if (dealId) filtered = filtered.filter((r) => r.dealId === dealId);
    return filtered;
  }

  try {
    const rows = await db.select().from(transactionRecords).orderBy(desc(transactionRecords.createdAt));
    let filtered = rows;
    if (lotId) filtered = filtered.filter((r: any) => r.lotId === lotId);
    if (dealId) filtered = filtered.filter((r: any) => r.dealId === dealId);
    return filtered;
  } catch {
    let filtered = [...inMemoryTransactions];
    if (lotId) filtered = filtered.filter((r) => r.lotId === lotId);
    if (dealId) filtered = filtered.filter((r) => r.dealId === dealId);
    return filtered;
  }
}
