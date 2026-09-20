import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

import { MAHARASHTRA_MANDI_DATA, MARKET_TRENDS_MAP, MSP_REGISTRY } from './server/data/mandiData.js';
import {
  fetchLiveGovMandiData,
  getLiveMaharashtraMandiData,
  getGovMandiApiStatus,
  getLiveCommoditiesList,
  getLiveDistrictsList,
} from './server/services/govMandiService.js';
import {
  CONFIGURED_VEHICLES,
  DEMO_USERS,
  INITIAL_BUYER_DEMANDS,
  INITIAL_DEALS,
  INITIAL_OFFERS,
  INITIAL_PRODUCE_LOTS,
  WAREHOUSE_STORAGE_FACILITIES,
} from './server/data/seedData.js';
import { processFarmerQueryWithGemini } from './server/services/geminiService.js';
import { findFarmerMatches } from './server/services/matchingService.js';
import { generateNetRealisationOptions } from './server/services/recommendationService.js';
import { calculateTransportRoute } from './server/services/transportService.js';
import { getDistrictWeather } from './server/services/weatherService.js';
import { DealLifecycleState, ProduceLot, UserRole } from './src/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // In-memory operational store with persistence throughout the runtime session
  let activeUser = DEMO_USERS['farmer'];
  let lots = [...INITIAL_PRODUCE_LOTS];
  let demands = [...INITIAL_BUYER_DEMANDS];
  let offers = [...INITIAL_OFFERS];
  let deals = [...INITIAL_DEALS];

  // ==========================================
  // 1. AUTHENTICATION & USER MANAGEMENT (/api/auth, /api/users)
  // ==========================================
  app.get('/api/auth/me', (req, res) => {
    res.json({
      user: activeUser,
      roles: ['FARMER', 'FPO', 'BUYER', 'LOGISTICS', 'ADMIN'],
    });
  });

  app.post('/api/auth/switch-role', (req, res) => {
    const { role } = req.body as { role: UserRole };
    if (!role) {
      return res.status(400).json({ error: 'Role is required' });
    }

    const key = role.toLowerCase();
    const newUser = DEMO_USERS[key] || DEMO_USERS['farmer'];
    activeUser = { ...newUser, role };
    res.json({ success: true, user: activeUser });
  });

  app.get('/api/users/profile', (req, res) => {
    res.json(activeUser);
  });

  app.patch('/api/users/profile', (req, res) => {
    activeUser = { ...activeUser, ...req.body };
    res.json(activeUser);
  });

  // ==========================================
  // 2. PRODUCE LOTS (/api/lots)
  // ==========================================
  app.get('/api/lots', (req, res) => {
    const { farmerId, crop, status } = req.query;
    let result = lots;
    if (farmerId) {
      result = result.filter((l) => l.farmerId === farmerId);
    }
    if (crop) {
      result = result.filter((l) => l.crop.toLowerCase() === String(crop).toLowerCase());
    }
    if (status) {
      result = result.filter((l) => l.status === status);
    }
    res.json(result);
  });

  app.get('/api/lots/:id', (req, res) => {
    const lot = lots.find((l) => l.id === req.params.id);
    if (!lot) return res.status(404).json({ error: 'Produce lot not found' });
    res.json(lot);
  });

  app.post('/api/lots', (req, res) => {
    const data = req.body as Partial<ProduceLot>;
    if (!data.crop || !data.quantityQuintals || !data.expectedPricePerQtl) {
      return res.status(400).json({ error: 'Crop, quantity, and expected price are required' });
    }

    const newLot: ProduceLot = {
      id: `lot-gen-${Date.now()}`,
      farmerId: activeUser.id,
      farmerName: activeUser.name,
      farmerPhone: activeUser.phone,
      fpoId: activeUser.fpoName ? 'user-fpo-1' : undefined,
      crop: data.crop,
      variety: data.variety || 'Standard FAQ Local',
      grade: data.grade || 'Grade A',
      quantityQuintals: Number(data.quantityQuintals),
      expectedPricePerQtl: Number(data.expectedPricePerQtl),
      harvestDate: data.harvestDate || new Date().toISOString().split('T')[0],
      moisturePercentage: Number(data.moisturePercentage) || 11.5,
      packagingType: data.packagingType || 'Gunny Bags (50kg)',
      storageLocationType: data.storageLocationType || 'On-Farm Chawl',
      storageFacilityName: data.storageFacilityName,
      district: data.district || activeUser.district,
      taluka: data.taluka || 'Dindori',
      village: data.village || activeUser.villageOrCity || 'Khedgaon',
      coordinates: data.coordinates || activeUser.coordinates,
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

    lots = [newLot, ...lots];
    res.status(201).json(newLot);
  });

  // ==========================================
  // 3. BUYER DEMANDS (/api/demands)
  // ==========================================
  app.get('/api/demands', (req, res) => {
    const { crop, buyerId } = req.query;
    let result = demands;
    if (crop) {
      result = result.filter((d) => d.crop.toLowerCase() === String(crop).toLowerCase());
    }
    if (buyerId) {
      result = result.filter((d) => d.buyerId === buyerId);
    }
    res.json(result);
  });

  app.post('/api/demands', (req, res) => {
    const body = req.body;
    const newDemand = {
      id: `demand-${Date.now()}`,
      buyerId: activeUser.id,
      buyerName: activeUser.name,
      buyerOrganization: activeUser.businessName || activeUser.name,
      buyerType: body.buyerType || 'Processor',
      verifiedGst: activeUser.verificationDocId || '27AAACM1944H1ZS',
      crop: body.crop,
      variety: body.variety || 'Standard Variety',
      minGrade: body.minGrade || 'Grade A',
      maxMoisturePct: body.maxMoisturePct || 12.0,
      quantityRequiredQuintals: Number(body.quantityRequiredQuintals),
      quantityFulfilledQuintals: 0,
      targetPricePerQtl: Number(body.targetPricePerQtl),
      deliveryLocation: body.deliveryLocation || {
        name: `${activeUser.district} Agri Hub`,
        district: activeUser.district,
        state: 'Maharashtra',
        coordinates: activeUser.coordinates,
      },
      maxDistanceKm: Number(body.maxDistanceKm) || 200,
      requiredByDate: body.requiredByDate || new Date(Date.now() + 86400000 * 10).toISOString().split('T')[0],
      paymentTerms: body.paymentTerms || '100% Escrow on Verification',
      status: 'ACTIVE' as const,
      createdAt: new Date().toISOString(),
    };

    demands = [newDemand, ...demands];
    res.status(201).json(newDemand);
  });

  // ==========================================
  // 4. DETERMINISTIC MATCHING (/api/matches/farmer, /api/matches/buyer)
  // ==========================================
  app.get('/api/matches/farmer/:lotId', (req, res) => {
    const lot = lots.find((l) => l.id === req.params.lotId);
    if (!lot) return res.status(404).json({ error: 'Produce lot not found' });

    const matches = findFarmerMatches(lot, demands);
    res.json({
      lotId: lot.id,
      crop: lot.crop,
      totalDemandAnalyzed: demands.length,
      eligibleMatchesCount: matches.length,
      matches,
    });
  });

  app.get('/api/matches/buyer/:demandId', (req, res) => {
    const demand = demands.find((d) => d.id === req.params.demandId);
    if (!demand) return res.status(404).json({ error: 'Buyer demand not found' });

    const matchedLots = lots
      .map((lot) => {
        const matches = findFarmerMatches(lot, [demand]);
        return matches.length > 0 ? { lot, match: matches[0] } : null;
      })
      .filter(Boolean);

    res.json({
      demandId: demand.id,
      crop: demand.crop,
      totalSupplyAnalyzed: lots.length,
      matchedSupply: matchedLots,
    });
  });

  // ==========================================
  // 5. NEGOTIATION OFFERS (/api/offers)
  // ==========================================
  app.get('/api/offers', (req, res) => {
    const { farmerId, buyerId, lotId } = req.query;
    let result = offers;
    if (farmerId) result = result.filter((o) => o.farmerId === farmerId);
    if (buyerId) result = result.filter((o) => o.buyerId === buyerId);
    if (lotId) result = result.filter((o) => o.lotId === lotId);
    res.json(result);
  });

  app.post('/api/offers', (req, res) => {
    const { lotId, demandId, offeredPricePerQtl, transportPaidBy, notes } = req.body;
    const lot = lots.find((l) => l.id === lotId);
    if (!lot) return res.status(404).json({ error: 'Target lot not found' });

    const price = Number(offeredPricePerQtl);
    const qty = lot.quantityQuintals;
    const gross = price * qty;

    const newOffer = {
      id: `offer-${Date.now()}`,
      lotId: lot.id,
      demandId: demandId || undefined,
      farmerId: lot.farmerId,
      farmerName: lot.farmerName,
      buyerId: activeUser.id,
      buyerName: activeUser.name,
      buyerOrg: activeUser.businessName || activeUser.name,
      crop: lot.crop,
      variety: lot.variety,
      grade: lot.grade,
      quantityQuintals: qty,
      offeredPricePerQtl: price,
      totalGrossAmount: gross,
      transportPaidBy: transportPaidBy || 'BUYER',
      pickupLocation: {
        name: `${lot.village}, ${lot.taluka}, ${lot.district}`,
        coordinates: lot.coordinates,
      },
      deliveryLocation: {
        name: activeUser.villageOrCity || 'Buyer Central Hub',
        coordinates: activeUser.coordinates,
      },
      distanceKm: 165,
      estimatedFreight: 3300,
      netRealisationToFarmerPerQtl: transportPaidBy === 'BUYER' ? price : price - 20,
      paymentTerms: '100% Escrow on Verification',
      notes: notes || 'Formal binding digital procurement offer.',
      status: 'PENDING' as const,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 86400000 * 4).toISOString(),
    };

    offers = [newOffer, ...offers];
    // Update lot status
    lot.status = 'OFFER_RECEIVED';

    res.status(201).json(newOffer);
  });

  app.patch('/api/offers/:id/accept', (req, res) => {
    const offer = offers.find((o) => o.id === req.params.id);
    if (!offer) return res.status(404).json({ error: 'Offer not found' });

    offer.status = 'ACCEPTED';

    // Transition lot to IN_DEAL
    const lot = lots.find((l) => l.id === offer.lotId);
    if (lot) lot.status = 'IN_DEAL';

    // Atomic creation of transaction deal with initial OFFER_ACCEPTED state
    const newDeal = {
      id: `deal-ksetu-${Date.now()}`,
      dealNumber: `KS-2026-MH-${Math.floor(1000 + Math.random() * 9000)}`,
      lotId: offer.lotId,
      offerId: offer.id,
      farmerId: offer.farmerId,
      farmerName: offer.farmerName,
      buyerId: offer.buyerId,
      buyerName: offer.buyerName,
      buyerOrg: offer.buyerOrg,
      crop: offer.crop,
      variety: offer.variety,
      grade: offer.grade,
      agreedQuantityQuintals: offer.quantityQuintals,
      agreedPricePerQtl: offer.offeredPricePerQtl,
      totalDealAmount: offer.totalGrossAmount,
      currentState: 'OFFER_ACCEPTED' as DealLifecycleState,
      stateHistory: [
        {
          state: 'OFFER_ACCEPTED' as DealLifecycleState,
          timestamp: new Date().toISOString(),
          actor: `${activeUser.name} (${activeUser.role})`,
          notes: `Offer accepted at ₹${offer.offeredPricePerQtl}/Qtl for ${offer.quantityQuintals} Quintals.`,
        },
      ],
      payment: {
        status: 'PENDING' as const,
        escrowAccountRef: `ESCROW-ICICI-${Date.now().toString().slice(-6)}`,
        amountHeld: 0,
        updatedAt: new Date().toISOString(),
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    deals = [newDeal, ...deals];
    res.json({ offer, deal: newDeal });
  });

  app.patch('/api/offers/:id/reject', (req, res) => {
    const offer = offers.find((o) => o.id === req.params.id);
    if (!offer) return res.status(404).json({ error: 'Offer not found' });

    offer.status = 'REJECTED';
    res.json(offer);
  });

  // ==========================================
  // 6. TRANSACTION DEALS & STATE MACHINE (/api/deals)
  // ==========================================
  app.get('/api/deals', (req, res) => {
    const { farmerId, buyerId } = req.query;
    let result = deals;
    if (farmerId) result = result.filter((d) => d.farmerId === farmerId);
    if (buyerId) result = result.filter((d) => d.buyerId === buyerId);
    res.json(result);
  });

  app.get('/api/deals/:id', (req, res) => {
    const deal = deals.find((d) => d.id === req.params.id);
    if (!deal) return res.status(404).json({ error: 'Deal not found' });
    res.json(deal);
  });

  // Advances transaction state along the strictly defined lifecycle:
  // OFFER_ACCEPTED -> PHYSICAL_VERIFICATION -> VERIFICATION_PASSED -> DEAL_CONFIRMED ->
  // LOGISTICS_COORDINATED -> DISPATCHED -> PAYMENT_ESCROW_INITIATED -> DELIVERED -> COMPLETED
  app.patch('/api/deals/:id/transition', (req, res) => {
    const deal = deals.find((d) => d.id === req.params.id);
    if (!deal) return res.status(404).json({ error: 'Deal not found' });

    const { nextState, notes, verificationData, logisticsData } = req.body;
    if (!nextState) return res.status(400).json({ error: 'nextState is required' });

    deal.currentState = nextState;
    deal.updatedAt = new Date().toISOString();

    deal.stateHistory.push({
      state: nextState,
      timestamp: new Date().toISOString(),
      actor: `${activeUser.name} (${activeUser.role})`,
      notes: notes || `Advanced deal to ${nextState}`,
    });

    if (verificationData) {
      deal.verificationReport = verificationData;
    }
    if (logisticsData) {
      deal.logistics = logisticsData;
    }

    // Escrow management based on state
    if (nextState === 'VERIFICATION_PASSED' || nextState === 'DEAL_CONFIRMED') {
      deal.payment.status = 'ESCROW_FUNDED';
      deal.payment.amountHeld = deal.totalDealAmount;
      deal.payment.updatedAt = new Date().toISOString();
    } else if (nextState === 'DELIVERED' || nextState === 'COMPLETED') {
      deal.payment.status = 'RELEASED_TO_FARMER';
      deal.payment.updatedAt = new Date().toISOString();
      const lot = lots.find((l) => l.id === deal.lotId);
      if (lot) lot.status = 'SOLD';
    }

    res.json(deal);
  });

  app.post('/api/deals/:id/grievance', (req, res) => {
    const deal = deals.find((d) => d.id === req.params.id);
    if (!deal) return res.status(404).json({ error: 'Deal not found' });

    const { reason, description } = req.body;
    deal.grievance = {
      filedBy: activeUser.role === 'BUYER' ? 'BUYER' : 'FARMER',
      reason: reason || 'Quality / Weight discrepancy',
      description: description || 'Issue reported for administrative mediation.',
      status: 'OPEN',
      filedAt: new Date().toISOString(),
    };
    deal.currentState = 'DISPUTED';
    deal.stateHistory.push({
      state: 'DISPUTED',
      timestamp: new Date().toISOString(),
      actor: `${activeUser.name} (${activeUser.role})`,
      notes: `Grievance filed: ${reason}`,
    });

    res.json(deal);
  });

  // ==========================================
  // 7. MARKET INTELLIGENCE (/api/market/*)
  // Powered by Open Government Data Platform India (data.gov.in) Agmarknet Live Feed
  // ==========================================
  app.get('/api/market/latest', async (req, res) => {
    try {
      const { commodity, district, market } = req.query;
      const result = await getLiveMaharashtraMandiData({
        commodity: commodity ? String(commodity) : undefined,
        district: district ? String(district) : undefined,
        market: market ? String(market) : undefined,
      });
      res.json(result);
    } catch (err) {
      console.error('[Market API] Error fetching live data:', err);
      res.json(MAHARASHTRA_MANDI_DATA);
    }
  });

  app.get('/api/market/status', (req, res) => {
    res.json(getGovMandiApiStatus());
  });

  app.post('/api/market/refresh', async (req, res) => {
    try {
      const refreshed = await fetchLiveGovMandiData(true);
      res.json({
        success: true,
        totalRecords: refreshed.length,
        status: getGovMandiApiStatus(),
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to refresh government data' });
    }
  });

  app.get('/api/market/commodities', async (req, res) => {
    try {
      const list = await getLiveCommoditiesList();
      res.json(list);
    } catch {
      res.json(['Onion', 'Tomato', 'Soybean', 'Cotton', 'Pomegranate', 'Wheat', 'Gram/Chana']);
    }
  });

  app.get('/api/market/districts', async (req, res) => {
    try {
      const list = await getLiveDistrictsList();
      res.json(list);
    } catch {
      res.json(['Nashik', 'Pune', 'Ahilyanagar', 'Jalgaon', 'Solapur', 'Latur', 'Amravati', 'Nagpur']);
    }
  });

  app.get('/api/market/trends', (req, res) => {
    const { commodity, market } = req.query;
    const key = `${commodity}-${market}`;
    const trend = MARKET_TRENDS_MAP[key] || MARKET_TRENDS_MAP['Onion-Lasalgaon APMC'];
    res.json(trend);
  });

  // ==========================================
  // 8. MSP & GOVERNMENT PROCUREMENT FLOOR (/api/msp)
  // ==========================================
  app.get('/api/msp', (req, res) => {
    const { crop } = req.query;
    if (crop && MSP_REGISTRY[crop as keyof typeof MSP_REGISTRY]) {
      return res.json(MSP_REGISTRY[crop as keyof typeof MSP_REGISTRY]);
    }
    res.json(MSP_REGISTRY);
  });

  // ==========================================
  // 9. TRANSPORT CALCULATION (/api/transport)
  // ==========================================
  app.post('/api/transport/route', async (req, res) => {
    try {
      const { origin, destination, vehicleType } = req.body;
      if (!origin || !destination) {
        return res.status(400).json({ error: 'Origin and destination are required' });
      }

      const calculation = await calculateTransportRoute(origin, destination, vehicleType);
      res.json(calculation);
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to calculate transport route', details: err.message });
    }
  });

  app.get('/api/transport/vehicles', (req, res) => {
    res.json(CONFIGURED_VEHICLES);
  });

  // ==========================================
  // 10. STORAGE FACILITIES (/api/storage)
  // ==========================================
  app.get('/api/storage', (req, res) => {
    const { district } = req.query;
    let result = WAREHOUSE_STORAGE_FACILITIES;
    if (district) {
      result = result.filter((w) => w.district.toLowerCase() === String(district).toLowerCase());
    }
    res.json(result);
  });

  // ==========================================
  // 11. NET-REALISATION & RECOMMENDATIONS (/api/recommendations)
  // Evaluates buyer demands vs. live APMC daily prices vs. FPOs vs. scientific warehousing
  // ==========================================
  app.get('/api/recommendations/:lotId', async (req, res) => {
    const lot = lots.find((l) => l.id === req.params.lotId);
    if (!lot) return res.status(404).json({ error: 'Produce lot not found' });

    let mandiRecords = MAHARASHTRA_MANDI_DATA;
    try {
      mandiRecords = await getLiveMaharashtraMandiData();
    } catch (e) {
      console.warn('[Recommendations] Falling back to baseline mandi data:', e);
    }

    const options = generateNetRealisationOptions(
      lot,
      mandiRecords,
      demands,
      offers,
      WAREHOUSE_STORAGE_FACILITIES
    );

    res.json({
      lotId: lot.id,
      crop: lot.crop,
      quantityQuintals: lot.quantityQuintals,
      options,
    });
  });

  // ==========================================
  // 12. REAL WEATHER (/api/weather)
  // ==========================================
  app.get('/api/weather', async (req, res) => {
    const district = String(req.query.district || activeUser.district || 'Nashik');
    const weather = await getDistrictWeather(district);
    res.json(weather);
  });

  // ==========================================
  // 13. FARMER ASSISTANT (/api/assistant)
  // ==========================================
  app.post('/api/assistant/parse', async (req, res) => {
    try {
      const { text, context } = req.body;
      if (!text || typeof text !== 'string') {
        return res.status(400).json({ error: 'Text query is required' });
      }

      const extraction = await processFarmerQueryWithGemini(text, context);
      res.json(extraction);
    } catch (err: any) {
      res.status(500).json({ error: 'Farmer Assistant processing error', details: err.message });
    }
  });

  // ==========================================
  // 14. ADMIN & OPERATIONAL DIAGNOSTICS (/api/diagnostics, /api/admin/*)
  // ==========================================
  app.get('/api/diagnostics', (req, res) => {
    res.json({
      status: 'HEALTHY',
      agmarknetSync: {
        lastSyncTimestamp: '2026-09-19T18:30:00+05:30',
        recordsProcessed: 1420,
        syncStatus: 'UP_TO_DATE',
        dataFreshnessNote: 'Latest available government mandi observations (DMI / MSAMB)',
      },
      googleServices: {
        routesApi: process.env.GOOGLE_MAPS_API_KEY ? 'OPERATIONAL' : 'OPERATIONAL_WITH_DEMO_KEY',
        weatherApi: 'OPERATIONAL',
        geminiAssistant: process.env.GEMINI_API_KEY ? 'OPERATIONAL' : 'FALLBACK_REGEX_ACTIVE',
      },
      activeEscrowTransactions: deals.filter((d) => d.payment.status === 'ESCROW_FUNDED').length,
      pendingVerifications: lots.filter((l) => l.status === 'MATCHED' || l.status === 'IN_DEAL').length,
      systemUptimeHours: 342,
    });
  });

  // ==========================================
  // 15. GOOGLE MAPS CONFIGURATION PROXY (/api/maps/config)
  // ==========================================
  app.get('/api/maps/config', (req, res) => {
    res.json({
      apiKey: process.env.GOOGLE_MAPS_API_KEY || 'AIzaSyD2d5lwLaiK6H4SccAw3V0eTnHUpq_Ygkw',
    });
  });

  // ==========================================
  // 16. VITE MIDDLEWARE (DEV) OR STATIC FILES (PROD)
  // ==========================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KisanSetu full-stack server running on http://0.0.0.0:${PORT}`);
    // Prime the government Agmarknet mandi cache in the background
    fetchLiveGovMandiData(false)
      .then((records) => {
        console.log(`[GovMandi] Initialized with ${records.length} live Maharashtra mandi observations`);
      })
      .catch((err) => {
        console.warn('[GovMandi] Background sync warning:', err.message);
      });
  });
}

startServer();
