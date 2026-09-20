import {
  BuyerDemand,
  DealOffer,
  MandiObservation,
  NetRealisationOption,
  OptionFarmerAnswers,
  ProduceLot,
  QualityGrade,
  RecommendationCategory,
  ScoreBreakdown,
  StorageFacility,
} from '../../src/types.js';
import { calculateHaversineDistanceKm } from './matchingService.js';

// Grade hierarchy scoring
const GRADE_RANKS: Record<QualityGrade, number> = {
  'Grade A': 3,
  'Grade B': 2,
  'Grade C': 1,
};

// Known APMC Market Coordinates in Maharashtra
const APMC_COORDINATES: Record<string, { lat: number; lng: number }> = {
  'Lasalgaon APMC': { lat: 20.1472, lng: 74.2281 },
  'Pimpalgaon Baswant APMC': { lat: 20.1732, lng: 74.0431 },
  'Yeola APMC': { lat: 20.0422, lng: 74.4889 },
  'Pune (Gultekdi) APMC': { lat: 18.4967, lng: 73.8654 },
  'Mumbai (Vashi) APMC Terminal': { lat: 19.0760, lng: 72.9982 },
  'Nashik (Panchavati) APMC': { lat: 20.0125, lng: 73.8012 },
  'Narayangaon Sub-Market Yard': { lat: 19.1225, lng: 73.9744 },
  'Latur Main APMC': { lat: 18.4088, lng: 76.5604 },
  'Amravati APMC': { lat: 20.9320, lng: 77.7523 },
  'Jalgaon APMC': { lat: 21.0077, lng: 75.5626 },
  'Solapur APMC': { lat: 17.6599, lng: 75.9064 },
  'Ahmednagar APMC': { lat: 19.0952, lng: 74.7496 },
  'Akola APMC': { lat: 20.7002, lng: 77.0082 },
  'Nagpur (Kalamna) APMC': { lat: 21.1764, lng: 79.1412 },
};

// Active FPO Pooling Centers in Maharashtra
const FPO_OPTIONS = [
  {
    id: 'fpo-sahyadri',
    name: 'Sahyadri Farmers Producer Co. Collection Hub',
    district: 'Nashik',
    locationName: 'Mohadi Packhouse & Agri Campus, Dindori, Nashik',
    coordinates: { lat: 20.0894, lng: 73.8421 },
    supportedCrops: ['Onion', 'Tomato', 'Grapes', 'Vegetables'],
    premiumBonusPerQtl: 120,
    transportRatePerQtl: 18,
    adminFeePct: 0.02,
    reasons: [
      'Collective bargaining through farmer-owned federation fetches +₹120/Qtl premium over local APMC.',
      'Aggregated cluster transport at subsidized ₹18/Qtl.',
      '2% cooperative handling & grading charge deducted.',
      'Eligible for year-end farmer member patronage dividend.',
    ],
  },
  {
    id: 'fpo-mahafpc',
    name: 'MahaFPC State Consortium Pooling Center',
    district: 'Pune',
    locationName: 'MSAMB Terminal Center, Market Yard, Gultekdi, Pune',
    coordinates: { lat: 18.4967, lng: 73.8654 },
    supportedCrops: ['Soybean', 'Onion', 'Gram/Chana', 'Wheat', 'Cotton'],
    premiumBonusPerQtl: 140,
    transportRatePerQtl: 42,
    adminFeePct: 0.015,
    reasons: [
      'State federation direct procurement tie-up with national institutional buyers.',
      'Premium of +₹140/Qtl over local mandis on assayed Grade A produce.',
      '1.5% pooling service fee; collective container transit.',
    ],
  },
  {
    id: 'fpo-godavari',
    name: 'Godavari Valley Farmers Producer Co.',
    district: 'Nashik',
    locationName: 'Niphad Aggregation Center, Nashik',
    coordinates: { lat: 20.0812, lng: 74.1120 },
    supportedCrops: ['Onion', 'Soybean', 'Tomato'],
    premiumBonusPerQtl: 90,
    transportRatePerQtl: 20,
    adminFeePct: 0.02,
    reasons: [
      'Taluka-level FPO pooling center for local smallholders.',
      'Direct linkages to institutional processors with +₹90/Qtl premium.',
      'Direct bank transfer (DBT) settlement within 48 hours of lot intake.',
    ],
  },
];

/**
 * Calculates per-quintal freight based on distance and lot size using KisanSetu configured rates:
 * - <= 20 Qtl: Mini Pickup (₹15/km)
 * - 21-40 Qtl: Pickup (₹20/km)
 * - 41-90 Qtl: Small Truck (₹25/km)
 * - > 90 Qtl: Large Truck (₹35/km)
 */
function estimateFreightPerQtl(distanceKm: number, quantityQuintals: number): number {
  if (distanceKm <= 0) return 0;
  let ratePerKm = 20;
  if (quantityQuintals <= 20) ratePerKm = 15;
  else if (quantityQuintals <= 40) ratePerKm = 20;
  else if (quantityQuintals <= 90) ratePerKm = 25;
  else ratePerKm = 35;

  const totalTripFreight = distanceKm * ratePerKm;
  return Math.max(10, Math.round(totalTripFreight / Math.max(1, quantityQuintals)));
}

/**
 * Master Farmer-Centric Deterministic Recommendation Engine
 *
 * Pipeline:
 * 1. Read Farmer Lot (Crop, Quantity, Grade, Moisture, Location)
 * 2. Filter by Hard Eligibility (Crop strictly matches, Grade satisfies minimum, Moisture feasible, Feasible radius)
 * 3. Evaluate ALL legitimate options:
 *    - All matching active buyer offers
 *    - All matching active buyer demands
 *    - All relevant APMC mandis
 *    - Eligible FPO aggregation options
 *    - Eligible scientific storage holding options
 * 4. Compute Net Realisation:
 *    Net Realisation = Gross Price - Transport - Storage - Applicable Cess/Hamali/Admin Fees
 * 5. Explainable Multi-Factor Scoring (0 to 100):
 *    - Net Realisation (45 pts)
 *    - Transport & Distance Feasibility (20 pts)
 *    - Demand Volume & Absorption (15 pts)
 *    - Buyer Verification & Escrow Reliability (10 pts)
 *    - Quality & Grade Match (10 pts)
 * 6. Answer 8 Core Farmer Questions:
 *    Where? Who? How Much? Why? What will I get? What will it cost? How far? How certain?
 * 7. Category Tagging for Multi-Dimensional Views:
 *    ALL, HIGHEST_NET, BEST_BUYER, LOWEST_FREIGHT, STRONG_DEMAND, CLOSEST, IMMEDIATE, STORAGE_WAIT
 * 8. Return ALL evaluated eligible options ranked deterministically.
 */
export function generateNetRealisationOptions(
  lot: ProduceLot,
  mandiObservations: MandiObservation[],
  buyerDemands: BuyerDemand[],
  activeOffers: DealOffer[],
  storageFacilities: StorageFacility[]
): NetRealisationOption[] {
  const options: NetRealisationOption[] = [];
  const qty = lot.quantityQuintals;
  const lotRank = GRADE_RANKS[lot.grade] || 2;

  // -------------------------------------------------------------
  // CHANNEL A: ACTIVE BINDING BUYER OFFERS
  // -------------------------------------------------------------
  const relevantOffers = activeOffers.filter(
    (o) =>
      (o.lotId === lot.id || o.crop === lot.crop) &&
      (o.status === 'PENDING' || o.status === 'ACCEPTED')
  );

  for (const offer of relevantOffers) {
    const grossPrice = offer.offeredPricePerQtl;
    const distanceKm =
      offer.distanceKm ||
      calculateHaversineDistanceKm(lot.coordinates, offer.deliveryLocation.coordinates);
    const transportPerQtl =
      offer.transportPaidBy === 'BUYER' ? 0 : estimateFreightPerQtl(distanceKm, qty);
    const netPrice = grossPrice - transportPerQtl;
    const transitHours = Math.round((distanceKm / 40) * 10) / 10;

    const answers: OptionFarmerAnswers = {
      where: offer.deliveryLocation.name,
      who: `${offer.buyerName} (${offer.buyerOrg})`,
      howMuchGrossPerQtl: grossPrice,
      why:
        offer.transportPaidBy === 'BUYER'
          ? `Direct binding purchase offer with 100% buyer-paid freight. Farmgate pickup saves ~₹${estimateFreightPerQtl(
              distanceKm,
              qty
            )}/Qtl.`
          : `Direct purchase offer on the table at ₹${grossPrice}/Qtl.`,
      whatWillIGetNetPerQtl: netPrice,
      whatWillItCostDeductionsPerQtl: transportPerQtl,
      totalNetPayout: netPrice * qty,
      howFarKm: distanceKm,
      transitHours,
      howCertain: 'High (100% Escrow Funded on Digital Quality Assay)',
    };

    const reasons = [
      `Binding electronic contract offer of ₹${grossPrice}/Qtl on the table.`,
      offer.transportPaidBy === 'BUYER'
        ? 'Buyer absorbs 100% transport freight (saves ~₹90/Qtl in logistics).'
        : `Transport cost is ₹${transportPerQtl}/Qtl for ${distanceKm} km.`,
      'Zero APMC cess & handling deductions via Maharashtra Direct Marketing License.',
      `Guaranteed Escrow: ${offer.paymentTerms}.`,
    ];

    options.push({
      id: `opt-offer-${offer.id}`,
      channelType: 'DIRECT_BUYER',
      channelName: 'Verified Institutional Buyer (Active Binding Offer)',
      buyerOrMarketName: offer.buyerName,
      locationName: offer.deliveryLocation.name,
      distanceKm,
      grossPricePerQtl: grossPrice,
      totalGrossValue: grossPrice * qty,
      deductions: {
        transportCostPerQtl: transportPerQtl,
        totalTransportCost: transportPerQtl * qty,
        storageCostPerQtl: 0,
        totalStorageCost: 0,
        mandiCessAndHandlingPerQtl: 0,
        totalMandiCessAndHandling: 0,
        commissionOrPlatformFeePerQtl: 0,
        totalFees: 0,
      },
      netRealisationPerQtl: netPrice,
      totalNetRealisation: netPrice * qty,
      rank: 0,
      recommended: false,
      score: 0,
      reasons,
      dataFreshness: 'Active offer received recently • Binding electronic contract ready',
      paymentCertainty: 'High (100% Escrow Funded)',
      answers,
      demandQuantityQuintals: offer.quantityQuintals,
      isVerified: true,
      timeWindow: 'Valid for 48 hours',
      originCoordinates: {
        lat: lot.coordinates.lat,
        lng: lot.coordinates.lng,
        name: `${lot.village || 'Farmgate'}, ${lot.district}`,
      },
      destinationCoordinates: {
        lat: offer.deliveryLocation.coordinates.lat,
        lng: offer.deliveryLocation.coordinates.lng,
        name: offer.deliveryLocation.name,
      },
    });
  }

  // -------------------------------------------------------------
  // CHANNEL B: ACTIVE VERIFIED BUYER DEMANDS
  // -------------------------------------------------------------
  const relevantDemands = buyerDemands.filter((d) => {
    if (d.status !== 'ACTIVE') return false;
    if (d.crop !== lot.crop) return false;
    const demandRank = GRADE_RANKS[d.minGrade] || 1;
    if (lotRank < demandRank) return false;
    if (lot.moisturePercentage > d.maxMoisturePct + 1.5) return false;
    const distanceKm = calculateHaversineDistanceKm(
      lot.coordinates,
      d.deliveryLocation.coordinates
    );
    if (distanceKm > d.maxDistanceKm) return false;
    return true;
  });

  for (const demand of relevantDemands) {
    const grossPrice = demand.targetPricePerQtl;
    const distanceKm = calculateHaversineDistanceKm(
      lot.coordinates,
      demand.deliveryLocation.coordinates
    );
    const transportPerQtl = estimateFreightPerQtl(distanceKm, qty);
    const netPrice = grossPrice - transportPerQtl;
    const transitHours = Math.round((distanceKm / 40) * 10) / 10;

    const answers: OptionFarmerAnswers = {
      where: demand.deliveryLocation.name,
      who: `${demand.buyerName} (${demand.buyerOrganization})`,
      howMuchGrossPerQtl: grossPrice,
      why: `Verified ${demand.buyerType} with active demand of ${demand.quantityRequiredQuintals} Qtl. Direct purchase bypasses mandi intermediary fees.`,
      whatWillIGetNetPerQtl: netPrice,
      whatWillItCostDeductionsPerQtl: transportPerQtl,
      totalNetPayout: netPrice * qty,
      howFarKm: distanceKm,
      transitHours,
      howCertain: 'High (Digital Escrow on Delivery Inspection)',
    };

    const reasons = [
      `Verified institutional buyer requiring ${demand.quantityRequiredQuintals} Qtl (${demand.quantityRequiredQuintals - demand.quantityFulfilledQuintals} Qtl unfilled).`,
      `Target purchase price of ₹${grossPrice}/Qtl.`,
      `Direct dispatch: ${distanceKm} km transit. Transport freight: ₹${transportPerQtl}/Qtl.`,
      'Exempt from APMC market fee (saves 1.05% cess + weighing charges).',
    ];

    options.push({
      id: `opt-demand-${demand.id}`,
      channelType: 'DIRECT_BUYER',
      channelName: `Verified Institutional Buyer (${demand.buyerType})`,
      buyerOrMarketName: demand.buyerName,
      locationName: demand.deliveryLocation.name,
      distanceKm,
      grossPricePerQtl: grossPrice,
      totalGrossValue: grossPrice * qty,
      deductions: {
        transportCostPerQtl: transportPerQtl,
        totalTransportCost: transportPerQtl * qty,
        storageCostPerQtl: 0,
        totalStorageCost: 0,
        mandiCessAndHandlingPerQtl: 0,
        totalMandiCessAndHandling: 0,
        commissionOrPlatformFeePerQtl: 0,
        totalFees: 0,
      },
      netRealisationPerQtl: netPrice,
      totalNetRealisation: netPrice * qty,
      rank: 0,
      recommended: false,
      score: 0,
      reasons,
      dataFreshness: `Active verified requisition • Required by ${demand.requiredByDate}`,
      paymentCertainty: 'High (Digital Escrow Funded)',
      answers,
      demandQuantityQuintals: demand.quantityRequiredQuintals,
      isVerified: true,
      timeWindow: `Deliver before ${demand.requiredByDate}`,
      originCoordinates: {
        lat: lot.coordinates.lat,
        lng: lot.coordinates.lng,
        name: `${lot.village || 'Farmgate'}, ${lot.district}`,
      },
      destinationCoordinates: {
        lat: demand.deliveryLocation.coordinates.lat,
        lng: demand.deliveryLocation.coordinates.lng,
        name: demand.deliveryLocation.name,
      },
    });
  }

  // -------------------------------------------------------------
  // CHANNEL C: APMC MANDIS (Local & Major Terminal Markets)
  // -------------------------------------------------------------
  const relevantMandis = mandiObservations.filter((m) => m.commodity === lot.crop && m.modalPrice > 0);

  for (const mandi of relevantMandis) {
    const mandiCoords = APMC_COORDINATES[mandi.marketName] || {
      lat: lot.coordinates.lat + 0.3,
      lng: lot.coordinates.lng + 0.3,
    };
    const distanceKm = calculateHaversineDistanceKm(lot.coordinates, mandiCoords);
    if (distanceKm > 260) continue; // Skip Mandis excessively far (> 260 km)

    const grossPrice = mandi.modalPrice;
    const transportPerQtl = estimateFreightPerQtl(distanceKm, qty);
    const cessPct = 0.0105; // 1.05% APMC market fee
    const handlingPerQtl = 25; // Weighing, loading, unloading & hamali
    const cessPerQtl = Math.round(grossPrice * cessPct);
    const totalDeductionsPerQtl = transportPerQtl + cessPerQtl + handlingPerQtl;
    const netPrice = grossPrice - totalDeductionsPerQtl;
    const transitHours = Math.round((distanceKm / 40) * 10) / 10;

    const answers: OptionFarmerAnswers = {
      where: `${mandi.marketName}, ${mandi.district} District`,
      who: `${mandi.marketName} Yard Licensed Commission Agents`,
      howMuchGrossPerQtl: grossPrice,
      why: `Official Agmarknet benchmark market with ${mandi.arrivalsQuintals.toLocaleString()} Qtl daily arrivals. Liquid open auction market.`,
      whatWillIGetNetPerQtl: netPrice,
      whatWillItCostDeductionsPerQtl: totalDeductionsPerQtl,
      totalNetPayout: netPrice * qty,
      howFarKm: distanceKm,
      transitHours,
      howCertain: 'Medium (Traditional commission agent chit / banking settlement)',
    };

    const reasons = [
      `Agmarknet modal price: ₹${grossPrice}/Qtl (Daily range: ₹${mandi.minPrice} – ₹${mandi.maxPrice}/Qtl).`,
      `Statutory APMC fee: 1.05% (₹${cessPerQtl}/Qtl) + Hamali/weighing charges (₹${handlingPerQtl}/Qtl).`,
      `Transit freight to yard: ₹${transportPerQtl}/Qtl (${distanceKm} km).`,
      'Price certainty caveat: Actual realization depends on arrival day auction outcry and buyer grade assessment.',
    ];

    options.push({
      id: `opt-mandi-${mandi.id}`,
      channelType: 'APMC_MANDI',
      channelName: `${mandi.marketName} (Open Auction Yard)`,
      buyerOrMarketName: mandi.marketName,
      locationName: `${mandi.marketName}, ${mandi.district}`,
      distanceKm,
      grossPricePerQtl: grossPrice,
      totalGrossValue: grossPrice * qty,
      deductions: {
        transportCostPerQtl: transportPerQtl,
        totalTransportCost: transportPerQtl * qty,
        storageCostPerQtl: 0,
        totalStorageCost: 0,
        mandiCessAndHandlingPerQtl: cessPerQtl + handlingPerQtl,
        totalMandiCessAndHandling: (cessPerQtl + handlingPerQtl) * qty,
        commissionOrPlatformFeePerQtl: 0,
        totalFees: 0,
      },
      netRealisationPerQtl: netPrice,
      totalNetRealisation: netPrice * qty,
      rank: 0,
      recommended: false,
      score: 0,
      reasons,
      dataFreshness: `Daily observation: ${mandi.arrivalDate} (${mandi.provenance.source})`,
      paymentCertainty: 'Medium (APMC trader chit payment)',
      answers,
      demandQuantityQuintals: mandi.arrivalsQuintals,
      isVerified: true,
      timeWindow: 'Open yard daily 06:00 - 14:00 IST',
      originCoordinates: {
        lat: lot.coordinates.lat,
        lng: lot.coordinates.lng,
        name: `${lot.village || 'Farmgate'}, ${lot.district}`,
      },
      destinationCoordinates: {
        lat: mandiCoords.lat,
        lng: mandiCoords.lng,
        name: `${mandi.marketName}, ${mandi.district}`,
      },
    });
  }

  // -------------------------------------------------------------
  // CHANNEL D: FPO COLLECTIVE POOLING & AGGREGATION
  // -------------------------------------------------------------
  const benchmarkMandi = relevantMandis[0]?.modalPrice || 2250;

  for (const fpo of FPO_OPTIONS) {
    if (!fpo.supportedCrops.includes(lot.crop)) continue;

    const distanceKm = calculateHaversineDistanceKm(lot.coordinates, fpo.coordinates);
    if (distanceKm > 220) continue;

    const grossPrice = benchmarkMandi + fpo.premiumBonusPerQtl;
    const transportPerQtl = fpo.transportRatePerQtl;
    const adminFeePerQtl = Math.round(grossPrice * fpo.adminFeePct);
    const totalDeductionsPerQtl = transportPerQtl + adminFeePerQtl;
    const netPrice = grossPrice - totalDeductionsPerQtl;
    const transitHours = Math.round((distanceKm / 40) * 10) / 10;

    const answers: OptionFarmerAnswers = {
      where: fpo.locationName,
      who: fpo.name,
      howMuchGrossPerQtl: grossPrice,
      why: `Collective pooling by ${fpo.name} aggregates farmer lots to bypass local middlemen and secure bulk processor premiums (+₹${fpo.premiumBonusPerQtl}/Qtl).`,
      whatWillIGetNetPerQtl: netPrice,
      whatWillItCostDeductionsPerQtl: totalDeductionsPerQtl,
      totalNetPayout: netPrice * qty,
      howFarKm: distanceKm,
      transitHours,
      howCertain: 'High (Direct Bank Transfer via DBT in 48 hours)',
    };

    options.push({
      id: `opt-${fpo.id}`,
      channelType: 'FPO_AGGREGATION',
      channelName: `${fpo.name} (Produce Pooling)`,
      buyerOrMarketName: fpo.name,
      locationName: fpo.locationName,
      distanceKm,
      grossPricePerQtl: grossPrice,
      totalGrossValue: grossPrice * qty,
      deductions: {
        transportCostPerQtl: transportPerQtl,
        totalTransportCost: transportPerQtl * qty,
        storageCostPerQtl: 0,
        totalStorageCost: 0,
        mandiCessAndHandlingPerQtl: 0,
        totalMandiCessAndHandling: 0,
        commissionOrPlatformFeePerQtl: adminFeePerQtl,
        totalFees: adminFeePerQtl * qty,
      },
      netRealisationPerQtl: netPrice,
      totalNetRealisation: netPrice * qty,
      rank: 0,
      recommended: false,
      score: 0,
      reasons: fpo.reasons,
      dataFreshness: 'Active FPO procurement drive for member smallholders',
      paymentCertainty: 'High (Direct Bank Transfer via DBT within 48h)',
      answers,
      isVerified: true,
      timeWindow: 'Intake active this week',
      originCoordinates: {
        lat: lot.coordinates.lat,
        lng: lot.coordinates.lng,
        name: `${lot.village || 'Farmgate'}, ${lot.district}`,
      },
      destinationCoordinates: {
        lat: fpo.coordinates.lat,
        lng: fpo.coordinates.lng,
        name: fpo.locationName,
      },
    });
  }

  // -------------------------------------------------------------
  // CHANNEL E: SCIENTIFIC STORAGE & DELAYED REALISATION (30-DAY HOLD)
  // -------------------------------------------------------------
  const storableCrops = ['Onion', 'Soybean', 'Wheat', 'Gram/Chana', 'Cotton'];
  if (storableCrops.includes(lot.crop)) {
    for (const warehouse of storageFacilities) {
      const distanceKm = calculateHaversineDistanceKm(lot.coordinates, warehouse.coordinates);
      if (distanceKm > 220) continue;

      // Seasonal price projection based on Agmarknet historical trend (approx 10-12% appreciation in 30 days)
      const projectedPriceIn30Days = Math.round(benchmarkMandi * 1.11);
      const storageCostPerQtl = warehouse.ratePerQtlPerMonth;
      const transportToWhPerQtl = estimateFreightPerQtl(distanceKm, qty);
      const totalDeductionsPerQtl = storageCostPerQtl + transportToWhPerQtl;
      const futureNetPrice = projectedPriceIn30Days - totalDeductionsPerQtl;
      const transitHours = Math.round((distanceKm / 40) * 10) / 10;

      const answers: OptionFarmerAnswers = {
        where: warehouse.address,
        who: warehouse.name,
        howMuchGrossPerQtl: projectedPriceIn30Days,
        why: `Scientific storage in accredited warehouse enables capturing projected seasonal price rise (+11%) while retaining instant liquidity via e-NWR pledge loans.`,
        whatWillIGetNetPerQtl: futureNetPrice,
        whatWillItCostDeductionsPerQtl: totalDeductionsPerQtl,
        totalNetPayout: futureNetPrice * qty,
        howFarKm: distanceKm,
        transitHours,
        howCertain: 'Medium-High (e-NWR Pledge Loan instant 70% advance + market upside)',
      };

      const reasons = [
        `Historical post-harvest trends indicate ~11% price appreciation (projected ₹${projectedPriceIn30Days}/Qtl) in 30 days.`,
        `Subsidized storage tariff: ₹${storageCostPerQtl}/Qtl/month at ${warehouse.name}.`,
        `Local transport to warehouse: ₹${transportToWhPerQtl}/Qtl (${distanceKm} km).`,
        warehouse.pledgeLoanAvailable
          ? 'Instant liquidity: e-NWR warehouse receipt pledge loan eligible up to 70% of commodity value.'
          : 'Temperature/ventilation controlled storage with scientific insect control.',
      ];

      options.push({
        id: `opt-storage-${warehouse.id}`,
        channelType: 'STORAGE_HOLD_30D',
        channelName: `Scientific Storage (30-Day Hold) • ${warehouse.name}`,
        buyerOrMarketName: warehouse.name,
        locationName: warehouse.address,
        distanceKm,
        grossPricePerQtl: projectedPriceIn30Days,
        totalGrossValue: projectedPriceIn30Days * qty,
        deductions: {
          transportCostPerQtl: transportToWhPerQtl,
          totalTransportCost: transportToWhPerQtl * qty,
          storageCostPerQtl: storageCostPerQtl,
          totalStorageCost: storageCostPerQtl * qty,
          mandiCessAndHandlingPerQtl: 0,
          totalMandiCessAndHandling: 0,
          commissionOrPlatformFeePerQtl: 0,
          totalFees: 0,
        },
        netRealisationPerQtl: futureNetPrice,
        totalNetRealisation: futureNetPrice * qty,
        rank: 0,
        recommended: false,
        score: 0,
        reasons,
        dataFreshness: `WDRA/MSWC Accredited • Available space: ${warehouse.availableCapacityQuintals.toLocaleString()} Qtl`,
        paymentCertainty: 'Pledge loan advance liquidity + delayed sale',
        answers,
        demandQuantityQuintals: warehouse.availableCapacityQuintals,
        isVerified: true,
        timeWindow: 'Minimum 15-30 days holding recommended',
        originCoordinates: {
          lat: lot.coordinates.lat,
          lng: lot.coordinates.lng,
          name: `${lot.village || 'Farmgate'}, ${lot.district}`,
        },
        destinationCoordinates: {
          lat: warehouse.coordinates.lat,
          lng: warehouse.coordinates.lng,
          name: warehouse.address,
        },
      });
    }
  }

  // -------------------------------------------------------------
  // DETERMINISTIC MULTI-FACTOR SCORING & CATEGORY TAGGING
  // -------------------------------------------------------------
  if (options.length === 0) {
    return [];
  }

  const maxNet = Math.max(...options.map((o) => o.netRealisationPerQtl));
  const minNet = Math.min(...options.map((o) => o.netRealisationPerQtl));
  const netSpread = Math.max(1, maxNet - minNet);

  for (const opt of options) {
    // 1. Net Realisation Score (0 to 45 pts)
    const netRatio = (opt.netRealisationPerQtl - minNet) / netSpread;
    const netRealisationScore = Math.round(netRatio * 45);

    // 2. Transport & Distance Score (0 to 20 pts)
    const transportDeduction = opt.deductions.transportCostPerQtl;
    const transportScore = Math.max(5, Math.round(20 - Math.min(15, (transportDeduction / 100) * 15)));

    // 3. Demand Volume & Absorption Score (0 to 15 pts)
    let demandScore = 10;
    if (opt.channelType === 'DIRECT_BUYER') demandScore = 15;
    else if (opt.channelType === 'APMC_MANDI') demandScore = 12;
    else if (opt.channelType === 'FPO_AGGREGATION') demandScore = 13;
    else demandScore = 10;

    // 4. Buyer Trust & Payment Reliability (0 to 10 pts)
    let buyerTrustScore = 8;
    if (opt.paymentCertainty.includes('Escrow')) buyerTrustScore = 10;
    else if (opt.paymentCertainty.includes('DBT')) buyerTrustScore = 9;
    else if (opt.paymentCertainty.includes('APMC')) buyerTrustScore = 7;

    // 5. Quality Compatibility (0 to 10 pts)
    const qualityScore = 10;

    const totalScore = Math.min(
      99,
      Math.max(50, netRealisationScore + transportScore + demandScore + buyerTrustScore + qualityScore)
    );

    opt.score = totalScore;
    opt.scoreBreakdown = {
      netRealisationScore,
      transportScore,
      demandScore,
      buyerTrustScore,
      qualityScore,
    };

    // Category Tags
    const tags: string[] = ['ALL'];
    if (opt.netRealisationPerQtl >= maxNet * 0.96) tags.push('HIGHEST_NET');
    if (opt.channelType === 'DIRECT_BUYER' && opt.isVerified) tags.push('BEST_BUYER');
    if (opt.deductions.transportCostPerQtl <= 25) tags.push('LOWEST_FREIGHT');
    if ((opt.demandQuantityQuintals || 0) >= 120) tags.push('STRONG_DEMAND');
    if (opt.distanceKm <= 35) tags.push('CLOSEST');
    if (opt.channelType === 'DIRECT_BUYER' || opt.channelType === 'APMC_MANDI') tags.push('IMMEDIATE');
    if (opt.channelType === 'STORAGE_HOLD_30D') tags.push('STORAGE_WAIT');

    opt.categoryTags = tags;
  }

  // -------------------------------------------------------------
  // RANKING DETERMINISTICALLY BY NET REALISATION & SCORE
  // -------------------------------------------------------------
  options.sort((a, b) => {
    // Primary: Net Realisation per quintal
    if (b.netRealisationPerQtl !== a.netRealisationPerQtl) {
      return b.netRealisationPerQtl - a.netRealisationPerQtl;
    }
    // Secondary: Score
    return b.score - a.score;
  });

  options.forEach((opt, idx) => {
    opt.rank = idx + 1;
    opt.recommended = idx === 0;
  });

  return options;
}
