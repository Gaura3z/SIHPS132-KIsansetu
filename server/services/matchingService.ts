import { BuyerDemand, MatchResult, ProduceLot, QualityGrade } from '../../src/types.js';

// Haversine distance calculator between coordinates (in km)
export function calculateHaversineDistanceKm(
  coord1: { lat: number; lng: number },
  coord2: { lat: number; lng: number }
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((coord2.lat - coord1.lat) * Math.PI) / 180;
  const dLon = ((coord2.lng - coord1.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((coord1.lat * Math.PI) / 180) *
      Math.cos((coord2.lat * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

const GRADE_HIERARCHY: Record<QualityGrade, number> = {
  'Grade A': 3,
  'Grade B': 2,
  'Grade C': 1,
};

/**
 * Deterministic Matching Engine
 * 1. Hard Constraints:
 *    - Crop commodity must strictly match
 *    - Lot quality grade must satisfy or exceed buyer's minimum required grade
 *    - Transit distance must be within buyer's maxDistanceKm limit
 *    - Moisture percentage must not exceed buyer's max moisture threshold
 * 2. Soft Scoring (0-100 total):
 *    - Price Alignment (up to 40 pts): Compares buyer target price vs farmer expected price
 *    - Proximity Score (up to 25 pts): Shorter transit distance scores higher
 *    - Grade Match (up to 20 pts): Premium grades award full marks
 *    - Buyer Trust Rating (up to 15 pts): Verified GST & high transaction fulfillment
 */
export function findFarmerMatches(lot: ProduceLot, demands: BuyerDemand[]): MatchResult[] {
  const matches: MatchResult[] = [];

  for (const demand of demands) {
    if (demand.status !== 'ACTIVE') continue;

    // Hard constraint 1: Crop match
    if (lot.crop !== demand.crop) continue;

    // Hard constraint 2: Grade compatibility
    const lotGradeScore = GRADE_HIERARCHY[lot.grade] || 1;
    const demandMinGradeScore = GRADE_HIERARCHY[demand.minGrade] || 1;
    if (lotGradeScore < demandMinGradeScore) continue;

    // Hard constraint 3: Moisture threshold
    if (lot.moisturePercentage > demand.maxMoisturePct) continue;

    // Hard constraint 4: Distance within buyer's service perimeter
    const distanceKm = calculateHaversineDistanceKm(lot.coordinates, demand.deliveryLocation.coordinates);
    if (distanceKm > demand.maxDistanceKm) continue;

    // Soft Scoring
    // 1. Price Alignment (0-40)
    let priceAlignment = 20;
    if (demand.targetPricePerQtl >= lot.expectedPricePerQtl) {
      // Buyer offering equal or higher than farmer expectation
      const excess = demand.targetPricePerQtl - lot.expectedPricePerQtl;
      priceAlignment = Math.min(40, 30 + (excess / lot.expectedPricePerQtl) * 100);
    } else {
      // Buyer offer is lower than expectation
      const deficit = lot.expectedPricePerQtl - demand.targetPricePerQtl;
      const pctDeficit = (deficit / lot.expectedPricePerQtl) * 100;
      priceAlignment = Math.max(0, 30 - pctDeficit * 2);
    }
    priceAlignment = Math.round(priceAlignment);

    // 2. Proximity Score (0-25)
    // Distance closer to 0km gets 25 pts, at maxDistanceKm gets 5 pts
    const proximityRatio = Math.max(0, 1 - distanceKm / demand.maxDistanceKm);
    const proximityScore = Math.round(5 + proximityRatio * 20);

    // 3. Grade Match (0-20)
    const gradeMatchScore = lotGradeScore === 3 ? 20 : lotGradeScore === 2 ? 16 : 12;

    // 4. Buyer Trust Score (0-15)
    const buyerTrustScore = demand.verifiedGst ? 15 : 10;

    const totalScore = Math.min(100, Math.round(priceAlignment + proximityScore + gradeMatchScore + buyerTrustScore));

    const estimatedTransitHours = Math.round((distanceKm / 42) * 10) / 10; // Approx 42 km/h heavy vehicle speed

    const reasons: string[] = [];
    if (demand.targetPricePerQtl >= lot.expectedPricePerQtl) {
      reasons.push(`Target price ₹${demand.targetPricePerQtl}/Qtl meets or exceeds expected ₹${lot.expectedPricePerQtl}/Qtl (+₹${demand.targetPricePerQtl - lot.expectedPricePerQtl})`);
    } else {
      reasons.push(`Target price ₹${demand.targetPricePerQtl}/Qtl is within negotiation range of ₹${lot.expectedPricePerQtl}/Qtl`);
    }

    reasons.push(`Certified ${lot.grade} complies with buyer requirement of min ${demand.minGrade}`);
    reasons.push(`Transit distance ${distanceKm} km is within buyer operating radius of ${demand.maxDistanceKm} km`);
    reasons.push(`Payment guarantee: ${demand.paymentTerms}`);

    const eligibilityNotes = `Hard constraints verified: Crop ${lot.crop} matched, moisture ${lot.moisturePercentage}% <= ${demand.maxMoisturePct}%, radius ${distanceKm}km <= ${demand.maxDistanceKm}km.`;

    matches.push({
      id: `match-${lot.id}-${demand.id}`,
      lotId: lot.id,
      demandId: demand.id,
      farmerId: lot.farmerId,
      buyerId: demand.buyerId,
      buyerName: demand.buyerName,
      buyerOrg: demand.buyerOrganization,
      crop: lot.crop,
      variety: lot.variety,
      lotQuantity: lot.quantityQuintals,
      demandQuantity: demand.quantityRequiredQuintals,
      buyerTargetPrice: demand.targetPricePerQtl,
      farmerExpectedPrice: lot.expectedPricePerQtl,
      distanceKm,
      estimatedTransitHours,
      hardConstraintPassed: true,
      score: totalScore,
      scoreBreakdown: {
        priceAlignment,
        proximityScore,
        gradeMatchScore,
        buyerTrustScore,
      },
      reasons,
      eligibilityNotes,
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

  // Sort by highest score first
  return matches.sort((a, b) => b.score - a.score);
}
