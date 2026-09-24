import { desc, eq, sql } from 'drizzle-orm';
import { db } from '../../src/db/index.ts';
import {
  buyerDemands,
  buyerProfiles,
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
  users,
} from '../../src/db/schema.ts';
import {
  DEMO_USERS,
  INITIAL_BUYER_DEMANDS,
  INITIAL_DEALS,
  INITIAL_OFFERS,
  INITIAL_PRODUCE_LOTS,
} from '../data/seedData.js';
import {
  DealLifecycleState,
  GrievanceCase,
  ProduceLot,
  StorageBookingRequest,
  TransactionDeal,
  UserProfile,
  UserRole,
} from '../../src/types.js';

/**
 * Seeds initial mock data into Cloud SQL PostgreSQL if database is empty.
 */
export async function seedInitialDataIfEmpty() {
  try {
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

      // Seed Deal Status History
      for (const h of deal.stateHistory) {
        await db.insert(dealStatusHistory).values({
          dealId: deal.id,
          state: h.state,
          actor: h.actor,
          notes: h.notes,
        }).onConflictDoNothing();
      }

      // Seed Transaction Record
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
    await db.insert(grievances).values([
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
        quantityQuintals: '50',
        disputedAmount: '8840',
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
        quantityQuintals: '40',
        disputedAmount: '12000',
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
    ]).onConflictDoNothing();

    // 8. Seed Storage Requests
    await db.insert(storageRequests).values([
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
        quantityQuintals: '40',
        depositDate: '2026-09-24',
        holdingDaysEstimated: 45,
        monthlyTariffPerQtl: '22',
        totalEstimatedRent: '1320',
        eligiblePledgeLoanAmount: '148500',
        status: 'UNDER_REVIEW',
        statusNotes: 'Verification of moisture and packing bags scheduled by Niphad warehouse superintendent.',
        sourceProvenance: {
          source: 'MSWC',
          sourceUpdatedAt: '19 Sep 2026, 10:16 PM IST',
          syncedAt: '20 Sep 2026, 08:00 AM IST',
        },
      },
    ]).onConflictDoNothing();

    console.log('[DB] Seeding completed successfully.');
  } catch (err) {
    console.error('[DB] Seeding failed:', err);
  }
}

// ----------------------------------------------------
// USERS REPOSITORY
// ----------------------------------------------------
export async function getUsers(): Promise<UserProfile[]> {
  const rows = await db.select().from(users);
  return rows.map((r) => ({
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
}

export async function getUserById(id: string): Promise<UserProfile | null> {
  const rows = await db.select().from(users).where(eq(users.id, id)).limit(1);
  if (rows.length === 0) return null;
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
}

// ----------------------------------------------------
// PRODUCE LOTS REPOSITORY
// ----------------------------------------------------
export async function getProduceLots(farmerId?: string, crop?: string, status?: string): Promise<ProduceLot[]> {
  let query = db.select().from(produceLots).orderBy(desc(produceLots.createdAt));
  const rows = await query;
  let filtered = rows;
  if (farmerId) filtered = filtered.filter((r) => r.farmerId === farmerId);
  if (crop) filtered = filtered.filter((r) => r.crop.toLowerCase() === crop.toLowerCase());
  if (status) filtered = filtered.filter((r) => r.status === status);

  return filtered.map((r) => ({
    id: r.id,
    farmerId: r.farmerId,
    farmerName: r.farmerName,
    farmerPhone: r.farmerPhone || '',
    fpoId: r.fpoId || undefined,
    crop: r.crop as any,
    variety: r.variety,
    grade: r.grade as any,
    quantityQuintals: Number(r.availableQuantityQuintals), // available quantity for trading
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
}

export async function getProduceLotById(id: string): Promise<ProduceLot | null> {
  const rows = await db.select().from(produceLots).where(eq(produceLots.id, id)).limit(1);
  if (rows.length === 0) return null;
  const r = rows[0];
  return {
    id: r.id,
    farmerId: r.farmerId,
    farmerName: r.farmerName,
    farmerPhone: r.farmerPhone || '',
    fpoId: r.fpoId || undefined,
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
}

export async function createProduceLot(data: Partial<ProduceLot>, actorUser: UserProfile): Promise<ProduceLot> {
  const lotId = `lot-gen-${Date.now()}`;
  const qty = Number(data.quantityQuintals);
  const price = Number(data.expectedPricePerQtl);

  const newLotRecord = {
    id: lotId,
    farmerId: actorUser.id,
    farmerName: actorUser.name,
    farmerPhone: actorUser.phone,
    fpoId: actorUser.fpoName ? 'fpo-sahyadri' : undefined,
    crop: data.crop || 'Onion',
    variety: data.variety || 'Standard FAQ Local',
    grade: data.grade || 'Grade A',
    initialQuantityQuintals: String(qty),
    availableQuantityQuintals: String(qty),
    allocatedQuantityQuintals: '0',
    soldQuantityQuintals: '0',
    expectedPricePerQtl: String(price),
    harvestDate: data.harvestDate || new Date().toISOString().split('T')[0],
    moisturePercentage: String(data.moisturePercentage || 11.5),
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
  };

  await db.insert(produceLots).values(newLotRecord);

  // Insert component breakdown
  await db.insert(lotComponents).values({
    lotId: lotId,
    batchCode: `BATCH-${lotId.toUpperCase()}-01`,
    quantityQuintals: String(qty),
    bagCount: Math.round(qty * 2),
    moisturePct: String(data.moisturePercentage || 11.5),
    foreignMatterPct: '0.8',
    grade: data.grade || 'Grade A',
    samplingDate: new Date().toISOString().split('T')[0],
  });

  return (await getProduceLotById(lotId))!;
}

export async function deleteProduceLot(id: string): Promise<boolean> {
  const res = await db.delete(produceLots).where(eq(produceLots.id, id)).returning({ id: produceLots.id });
  return res.length > 0;
}

// ----------------------------------------------------
// BUYER DEMANDS REPOSITORY
// ----------------------------------------------------
export async function getBuyerDemands(crop?: string, buyerId?: string) {
  const rows = await db.select().from(buyerDemands).orderBy(desc(buyerDemands.createdAt));
  let filtered = rows;
  if (crop) filtered = filtered.filter((r) => r.crop.toLowerCase() === crop.toLowerCase());
  if (buyerId) filtered = filtered.filter((r) => r.buyerId === buyerId);

  return filtered.map((r) => ({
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
    paymentTerms: (r.paymentTerms as any) || '100% Escrow on Verification',
    deliveryMode: (r.deliveryMode as any) || 'EX_FARMGATE',
    status: r.status as any,
    createdAt: r.createdAt ? r.createdAt.toISOString() : new Date().toISOString(),
  }));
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
    maxMoisturePct: String(body.maxMoisturePct || 12.0),
    quantityRequiredQuintals: String(body.quantityRequiredQuintals),
    quantityFulfilledQuintals: '0',
    targetPricePerQtl: String(body.targetPricePerQtl),
    deliveryLocation: body.deliveryLocation || {
      name: `${actorUser.district} Regional Terminal Hub`,
      district: actorUser.district,
      state: 'Maharashtra',
      coordinates: actorUser.coordinates,
    },
    maxDistanceKm: String(body.maxDistanceKm || 200),
    requiredByDate: body.requiredByDate || new Date(Date.now() + 86400000 * 10).toISOString().split('T')[0],
    paymentTerms: body.paymentTerms || '100% Escrow on Verification',
    deliveryMode: body.deliveryMode || 'EX_FARMGATE',
    status: 'ACTIVE',
  };

  await db.insert(buyerDemands).values(newDemand);
  return (await getBuyerDemands(undefined, undefined)).find((d) => d.id === demandId);
}

// ----------------------------------------------------
// OFFERS REPOSITORY
// ----------------------------------------------------
export async function getOffers(farmerId?: string, buyerId?: string, lotId?: string) {
  const rows = await db.select().from(offers).orderBy(desc(offers.createdAt));
  let filtered = rows;
  if (farmerId) filtered = filtered.filter((r) => r.farmerId === farmerId);
  if (buyerId) filtered = filtered.filter((r) => r.buyerId === buyerId);
  if (lotId) filtered = filtered.filter((r) => r.lotId === lotId);

  return filtered.map((r) => ({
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
    paymentTerms: r.paymentTerms || '100% Escrow on Verification',
    notes: r.notes || '',
    status: r.status as any,
    createdAt: r.createdAt ? r.createdAt.toISOString() : new Date().toISOString(),
    expiresAt: r.expiresAt ? r.expiresAt.toISOString() : new Date(Date.now() + 86400000 * 3).toISOString(),
  }));
}

export async function createOffer(body: any, actorUser: UserProfile) {
  const { lotId, demandId, offeredPricePerQtl, transportPaidBy, notes } = body;
  const lot = await getProduceLotById(lotId);
  if (!lot) throw new Error('Target produce lot not found');

  const price = Number(offeredPricePerQtl);
  const qty = lot.quantityQuintals; // default to available lot quantity
  const gross = price * qty;
  const offerId = `offer-${Date.now()}`;

  await db.insert(offers).values({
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
    requestedQuantityQuintals: String(qty),
    offeredPricePerQtl: String(price),
    totalGrossAmount: String(gross),
    transportPaidBy: transportPaidBy || 'BUYER',
    pickupLocation: {
      name: `${lot.village}, ${lot.taluka}, ${lot.district}`,
      coordinates: lot.coordinates,
    },
    deliveryLocation: {
      name: actorUser.villageOrCity || 'Buyer Central Hub',
      coordinates: actorUser.coordinates,
    },
    distanceKm: '165',
    estimatedFreight: '3300',
    netRealisationToFarmerPerQtl: String(transportPaidBy === 'BUYER' ? price : price - 20),
    paymentTerms: '100% Escrow on Verification',
    notes: notes || 'Formal binding digital procurement offer.',
    status: 'PENDING',
    expiresAt: new Date(Date.now() + 86400000 * 4),
  });

  // Update lot status to OFFER_RECEIVED if still available
  await db.update(produceLots).set({ status: 'OFFER_RECEIVED' }).where(eq(produceLots.id, lot.id));

  const list = await getOffers(undefined, undefined, lotId);
  return list.find((o) => o.id === offerId);
}

// ----------------------------------------------------
// ATOMIC QUANTITY ALLOCATION TRANSACTION (PHASE 2 ZERO OVERSELLING)
// ----------------------------------------------------
/**
 * Executes a REAL PostgreSQL transaction with row-level locking (FOR UPDATE)
 * to atomically reserve produce lot quantity and prevent double-spending/overselling.
 */
export async function acceptOfferWithAtomicAllocation(
  offerId: string,
  actorName: string,
  actorRole: string
): Promise<{ offer: any; deal: TransactionDeal }> {
  return await db.transaction(async (tx) => {
    // 1. Fetch offer
    const offerRows = await tx.select().from(offers).where(eq(offers.id, offerId)).limit(1);
    if (offerRows.length === 0) {
      throw new Error(`Offer ${offerId} not found`);
    }
    const offerRecord = offerRows[0];
    if (offerRecord.status === 'ACCEPTED') {
      throw new Error('Offer has already been accepted');
    }
    if (offerRecord.status === 'REJECTED' || offerRecord.status === 'EXPIRED') {
      throw new Error(`Cannot accept offer in ${offerRecord.status} state`);
    }

    const requestedQty = Number(offerRecord.requestedQuantityQuintals);
    const agreedPrice = Number(offerRecord.offeredPricePerQtl);
    const totalAmount = Number(offerRecord.totalGrossAmount);

    // 2. CRITICAL TRANSACTION: Lock produce lot row FOR UPDATE to prevent race conditions
    const lotRows = await tx.execute(
      sql`SELECT id, available_quantity_quintals, allocated_quantity_quintals, sold_quantity_quintals, status FROM produce_lots WHERE id = ${offerRecord.lotId} FOR UPDATE`
    );

    if (!lotRows.rows || lotRows.rows.length === 0) {
      throw new Error(`Produce lot ${offerRecord.lotId} not found for allocation`);
    }

    const currentLot = lotRows.rows[0] as any;
    const currentAvailable = Number(currentLot.available_quantity_quintals);
    const currentAllocated = Number(currentLot.allocated_quantity_quintals);

    // 3. STRICT CHECK: Zero Overselling Protection
    if (requestedQty > currentAvailable) {
      throw new Error(
        `Allocation rejected: Requested ${requestedQty} Qtl exceeds available inventory (${currentAvailable} Qtl remaining on lot ${offerRecord.lotId}).`
      );
    }

    // 4. Reserve quantity atomically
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

    // 5. Update offer status to ACCEPTED
    await tx.execute(
      sql`UPDATE offers SET status = 'ACCEPTED' WHERE id = ${offerId}`
    );

    // 6. Create Deal
    const dealId = `deal-ksetu-${Date.now()}`;
    const dealNumber = `KS-2026-MH-${Math.floor(1000 + Math.random() * 9000)}`;
    const escrowRef = `ESCROW-ICICI-${Date.now().toString().slice(-6)}`;

    const newDealValues = {
      id: dealId,
      dealNumber: dealNumber,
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
      escrowAccountRef: escrowRef,
      amountHeld: '0',
    };

    await tx.insert(deals).values(newDealValues);

    // 7. Insert Deal Status History
    await tx.insert(dealStatusHistory).values({
      dealId: dealId,
      state: 'OFFER_ACCEPTED',
      actor: `${actorName} (${actorRole})`,
      notes: `Offer accepted at ₹${agreedPrice}/Qtl. Atomically reserved ${requestedQty} Qtl produce. Available lot inventory now ${newAvailable} Qtl.`,
      payload: {
        requestedQty,
        agreedPrice,
        totalAmount,
        previousAvailable: currentAvailable,
        remainingAvailable: newAvailable,
      },
    });

    // 8. Insert Transaction Record for audit ledger
    await tx.insert(transactionRecords).values({
      id: `tx-alloc-${Date.now()}`,
      dealId: dealId,
      lotId: offerRecord.lotId,
      transactionType: 'QUANTITY_ALLOCATED',
      quantityChangeQuintals: String(requestedQty),
      remainingLotQuantityQuintals: String(newAvailable),
      amount: String(totalAmount),
      initiatedBy: `${actorName} (${actorRole})`,
      description: `Atomically allocated ${requestedQty} Qtl for deal ${dealNumber}. Remaining lot stock: ${newAvailable} Qtl.`,
    });

    // Construct response deal object
    const createdDeal: TransactionDeal = {
      id: dealId,
      dealNumber: dealNumber,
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
          actor: `${actorName} (${actorRole})`,
          notes: `Offer accepted at ₹${agreedPrice}/Qtl. Atomically reserved ${requestedQty} Qtl produce.`,
        },
      ],
      payment: {
        status: 'PENDING',
        escrowAccountRef: escrowRef,
        amountHeld: 0,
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
}

// ----------------------------------------------------
// DEALS REPOSITORY & TRANSACTION STATE MACHINE
// ----------------------------------------------------
export async function getDeals(farmerId?: string, buyerId?: string): Promise<TransactionDeal[]> {
  const dealRows = await db.select().from(deals).orderBy(desc(deals.createdAt));
  let filtered = dealRows;
  if (farmerId) filtered = filtered.filter((d) => d.farmerId === farmerId);
  if (buyerId) filtered = filtered.filter((d) => d.buyerId === buyerId);

  const historyRows = await db.select().from(dealStatusHistory).orderBy(dealStatusHistory.createdAt);

  return filtered.map((d) => {
    const dealHist = historyRows
      .filter((h) => h.dealId === d.id)
      .map((h) => ({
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
        escrowAccountRef: d.escrowAccountRef || 'ESCROW-ICICI-DEMO',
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
  return await db.transaction(async (tx) => {
    const existingDeals = await tx.select().from(deals).where(eq(deals.id, dealId)).limit(1);
    if (existingDeals.length === 0) throw new Error('Deal not found');

    const deal = existingDeals[0];
    const allocatedQty = Number(deal.allocatedQuantityQuintals);
    const actorDesc = body.actor || `${actorUser.name} (${actorUser.role})`;
    const notesDesc = body.notes || `Transitioned deal to ${nextState}`;

    // 1. Handle Escrow & Settlement state changes
    let newPaymentStatus = deal.paymentStatus;
    let newAmountHeld = deal.amountHeld;

    if (nextState === 'VERIFICATION_PASSED' || nextState === 'DEAL_CONFIRMED' || nextState === 'PAYMENT_ESCROW_INITIATED') {
      newPaymentStatus = 'ESCROW_FUNDED';
      newAmountHeld = deal.totalDealAmount;
    } else if (nextState === 'COMPLETED') {
      newPaymentStatus = 'RELEASED_TO_FARMER';
      
      // Update Produce Lot: allocatedQuantity moves to soldQuantity
      await tx.execute(sql`
        UPDATE produce_lots 
        SET allocated_quantity_quintals = allocated_quantity_quintals - ${allocatedQty},
            sold_quantity_quintals = sold_quantity_quintals + ${allocatedQty},
            status = CASE WHEN available_quantity_quintals <= 0 THEN 'SOLD' ELSE status END,
            updated_at = NOW()
        WHERE id = ${deal.lotId}
      `);

      // Record transaction
      await tx.insert(transactionRecords).values({
        id: `tx-comp-${Date.now()}`,
        dealId: deal.id,
        lotId: deal.lotId,
        transactionType: 'DEAL_COMPLETED',
        quantityChangeQuintals: String(allocatedQty),
        remainingLotQuantityQuintals: '0',
        amount: deal.totalDealAmount,
        initiatedBy: actorDesc,
        description: `Deal ${deal.dealNumber} completed. ${allocatedQty} Qtl permanently marked sold. Escrow released to farmer.`,
      });
    } else if (nextState === 'DISPUTED') {
      newPaymentStatus = 'DISPUTED';
    }

    // 2. Handle Verification failure or deal cancellation (Release allocated quantity back!)
    if (nextState === 'DISPUTED' && body.cancelDeal) {
      await tx.execute(sql`
        UPDATE produce_lots 
        SET available_quantity_quintals = available_quantity_quintals + ${allocatedQty},
            allocated_quantity_quintals = allocated_quantity_quintals - ${allocatedQty},
            status = 'AVAILABLE',
            updated_at = NOW()
        WHERE id = ${deal.lotId}
      `);

      await tx.insert(transactionRecords).values({
        id: `tx-rel-${Date.now()}`,
        dealId: deal.id,
        lotId: deal.lotId,
        transactionType: 'QUANTITY_RELEASED',
        quantityChangeQuintals: String(allocatedQty),
        remainingLotQuantityQuintals: String(allocatedQty),
        amount: '0',
        initiatedBy: actorDesc,
        description: `Deal cancelled/disputed. Safely released ${allocatedQty} Qtl reserved produce back to farmer available inventory.`,
      });
    }

    // 3. Update Deal Metadata
    const updatePayload: any = {
      currentState: nextState,
      paymentStatus: newPaymentStatus,
      amountHeld: newAmountHeld,
      updatedAt: new Date(),
    };

    if (body.verificationData) {
      updatePayload.verificationReport = body.verificationData;
      // Record in physical_verifications table
      await tx.insert(physicalVerifications).values({
        id: `verif-${Date.now()}`,
        dealId: deal.id,
        lotId: deal.lotId,
        verifierName: body.verificationData.inspectorName || actorUser.name,
        verifierDesignation: body.verificationData.inspectorDesignation || 'APMC Quality Assayer',
        verificationDate: body.verificationData.inspectionDate || new Date().toISOString().split('T')[0],
        sampleTestedBags: 10,
        verifiedQuantityQuintals: String(allocatedQty),
        measuredMoisturePct: String(body.verificationData.moisturePct || 11.5),
        foreignMatterPct: String(body.verificationData.foreignMatterPct || 0.8),
        passedGrade: body.verificationData.passedGrade || deal.grade || 'Grade A',
        status: body.verificationData.passed ? 'PASSED' : 'FAILED',
        notes: body.verificationData.certificateNumber || 'Physical quality inspection certified at farmgate.',
      }).onConflictDoNothing();
    }

    if (body.logisticsData) {
      updatePayload.logistics = body.logisticsData;
    }
    if (body.farmerSignature) {
      updatePayload.farmerSignature = body.farmerSignature;
    }
    if (body.buyerSignature) {
      updatePayload.buyerSignature = body.buyerSignature;
    }
    if (body.logisticsBooking) {
      updatePayload.logisticsBooking = body.logisticsBooking;
    }
    if (body.weighbridgeReceipt) {
      updatePayload.weighbridgeReceipt = body.weighbridgeReceipt;
    }
    if (body.settlementApproval) {
      updatePayload.settlementApproval = body.settlementApproval;
    }

    await tx.update(deals).set(updatePayload).where(eq(deals.id, dealId));

    // 4. Record State History
    await tx.insert(dealStatusHistory).values({
      dealId: deal.id,
      state: nextState,
      actor: actorDesc,
      notes: notesDesc,
      payload: body,
    });

    const updated = await getDealById(dealId);
    return updated!;
  });
}

// ----------------------------------------------------
// GRIEVANCES REPOSITORY
// ----------------------------------------------------
export async function getGrievances(): Promise<GrievanceCase[]> {
  const rows = await db.select().from(grievances).orderBy(desc(grievances.createdAt));
  return rows.map((r) => ({
    id: r.id,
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
}

export async function createGrievance(data: any, actorUser: UserProfile): Promise<GrievanceCase> {
  const caseNum = `MH-GRIEV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  const grievId = `griev-${Date.now()}`;

  const newRecord = {
    id: grievId,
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
    quantityQuintals: data.quantityQuintals ? String(data.quantityQuintals) : undefined,
    disputedAmount: String(data.disputedAmount || 5000),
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

  await db.insert(grievances).values(newRecord);

  // If tied to deal, update deal state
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

  const list = await getGrievances();
  return list.find((g) => g.id === grievId)!;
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

  await db.update(grievances).set({
    status: 'RESOLVED',
    resolution,
    updatedAt: new Date(),
  }).where(eq(grievances.id, id));

  const list = await getGrievances();
  const item = list.find((g) => g.id === id)!;

  if (item.dealId) {
    await db.update(deals).set({
      currentState: 'COMPLETED',
      paymentStatus: 'RELEASED_TO_FARMER',
      updatedAt: new Date(),
    }).where(eq(deals.id, item.dealId));

    await db.insert(dealStatusHistory).values({
      dealId: item.dealId,
      state: 'COMPLETED',
      actor: 'APMC Conciliation Arbitrator',
      notes: `Dispute resolved via ruling ${item.caseNumber}. Settlement disbursed.`,
    });
  }

  return item;
}

// ----------------------------------------------------
// STORAGE REQUESTS REPOSITORY
// ----------------------------------------------------
export async function getStorageRequests(farmerId?: string): Promise<StorageBookingRequest[]> {
  const rows = await db.select().from(storageRequests).orderBy(desc(storageRequests.createdAt));
  let filtered = rows;
  if (farmerId) filtered = filtered.filter((r) => r.farmerId === farmerId);

  return filtered.map((r) => ({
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
}

export async function createStorageRequest(record: any): Promise<StorageBookingRequest> {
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

  const list = await getStorageRequests();
  return list.find((r) => r.id === record.id)!;
}

// ----------------------------------------------------
// TRANSACTION RECORDS (AUDIT LEDGER)
// ----------------------------------------------------
export async function getTransactionRecords(lotId?: string, dealId?: string) {
  const rows = await db.select().from(transactionRecords).orderBy(desc(transactionRecords.createdAt));
  let filtered = rows;
  if (lotId) filtered = filtered.filter((r) => r.lotId === lotId);
  if (dealId) filtered = filtered.filter((r) => r.dealId === dealId);
  return filtered;
}
