import {
  BuyerDemand,
  DealOffer,
  DiagnosticsHealth,
  FarmerAssistantExtraction,
  MandiObservation,
  MarketTrendAnalysis,
  MspInformation,
  NetRealisationOption,
  ProduceLot,
  StorageFacility,
  TransactionDeal,
  TransportRouteCalculation,
  UserProfile,
  UserRole,
  VehicleConfig,
  WeatherCondition,
} from '../types.js';

export async function fetchCurrentUser(): Promise<{ user: UserProfile; roles: UserRole[] }> {
  const res = await fetch('/api/auth/me');
  if (!res.ok) throw new Error('Failed to fetch current user');
  return res.json();
}

export async function switchUserRole(role: UserRole): Promise<{ success: boolean; user: UserProfile }> {
  const res = await fetch('/api/auth/switch-role', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role }),
  });
  if (!res.ok) throw new Error('Failed to switch role');
  return res.json();
}

export async function fetchProduceLots(farmerId?: string, crop?: string): Promise<ProduceLot[]> {
  const params = new URLSearchParams();
  if (farmerId) params.append('farmerId', farmerId);
  if (crop) params.append('crop', crop);
  const res = await fetch(`/api/lots?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch lots');
  return res.json();
}

export async function createProduceLot(lotData: Partial<ProduceLot>): Promise<ProduceLot> {
  const res = await fetch('/api/lots', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(lotData),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to create produce lot');
  }
  return res.json();
}

export async function fetchBuyerDemands(crop?: string): Promise<BuyerDemand[]> {
  const params = new URLSearchParams();
  if (crop) params.append('crop', crop);
  const res = await fetch(`/api/demands?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch buyer demands');
  return res.json();
}

export async function createBuyerDemand(demandData: Partial<BuyerDemand>): Promise<BuyerDemand> {
  const res = await fetch('/api/demands', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(demandData),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to create buyer demand');
  }
  return res.json();
}

export async function fetchFarmerMatches(lotId: string) {
  const res = await fetch(`/api/matches/farmer/${lotId}`);
  if (!res.ok) throw new Error('Failed to fetch matches');
  return res.json();
}

export async function fetchOffers(farmerId?: string, buyerId?: string): Promise<DealOffer[]> {
  const params = new URLSearchParams();
  if (farmerId) params.append('farmerId', farmerId);
  if (buyerId) params.append('buyerId', buyerId);
  const res = await fetch(`/api/offers?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch offers');
  return res.json();
}

export async function createOffer(offerData: any): Promise<DealOffer> {
  const res = await fetch('/api/offers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(offerData),
  });
  if (!res.ok) throw new Error('Failed to create offer');
  return res.json();
}

export async function acceptOffer(offerId: string): Promise<{ offer: DealOffer; deal: TransactionDeal }> {
  const res = await fetch(`/api/offers/${offerId}/accept`, {
    method: 'PATCH',
  });
  if (!res.ok) throw new Error('Failed to accept offer');
  return res.json();
}

export async function rejectOffer(offerId: string): Promise<DealOffer> {
  const res = await fetch(`/api/offers/${offerId}/reject`, {
    method: 'PATCH',
  });
  if (!res.ok) throw new Error('Failed to reject offer');
  return res.json();
}

export async function fetchDeals(farmerId?: string, buyerId?: string): Promise<TransactionDeal[]> {
  const params = new URLSearchParams();
  if (farmerId) params.append('farmerId', farmerId);
  if (buyerId) params.append('buyerId', buyerId);
  const res = await fetch(`/api/deals?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch deals');
  return res.json();
}

export async function transitionDeal(
  dealId: string,
  nextState: string,
  notes?: string,
  verificationData?: any,
  logisticsData?: any
): Promise<TransactionDeal> {
  const res = await fetch(`/api/deals/${dealId}/transition`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nextState, notes, verificationData, logisticsData }),
  });
  if (!res.ok) throw new Error('Failed to transition deal');
  return res.json();
}

export async function fileDealGrievance(dealId: string, reason: string, description: string): Promise<TransactionDeal> {
  const res = await fetch(`/api/deals/${dealId}/grievance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason, description }),
  });
  if (!res.ok) throw new Error('Failed to file grievance');
  return res.json();
}

export async function fetchMandiData(commodity?: string, district?: string, market?: string): Promise<MandiObservation[]> {
  const params = new URLSearchParams();
  if (commodity && commodity !== 'All') params.append('commodity', commodity);
  if (district && district !== 'All') params.append('district', district);
  if (market && market !== 'All') params.append('market', market);
  const res = await fetch(`/api/market/latest?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch mandi data');
  return res.json();
}

export async function fetchGovMandiStatus(): Promise<{
  isLive: boolean;
  source: string;
  resourceId: string;
  totalRecords: number;
  lastFetchedAt: string | null;
  lastUpdatedDateStr: string;
  stateTarget: string;
  apiKeyConfigured: boolean;
}> {
  const res = await fetch('/api/market/status');
  if (!res.ok) throw new Error('Failed to fetch government API status');
  return res.json();
}

export async function refreshGovMandiData(): Promise<{ success: boolean; totalRecords: number }> {
  const res = await fetch('/api/market/refresh', { method: 'POST' });
  if (!res.ok) throw new Error('Failed to refresh government data');
  return res.json();
}

export async function fetchLiveCommodities(): Promise<string[]> {
  const res = await fetch('/api/market/commodities');
  if (!res.ok) return ['Onion', 'Tomato', 'Soybean', 'Cotton', 'Pomegranate', 'Wheat', 'Gram/Chana'];
  return res.json();
}

export async function fetchLiveDistricts(): Promise<string[]> {
  const res = await fetch('/api/market/districts');
  if (!res.ok) return ['Nashik', 'Pune', 'Ahilyanagar', 'Jalgaon', 'Solapur', 'Latur', 'Amravati', 'Nagpur'];
  return res.json();
}

export async function fetchMarketTrends(commodity: string, market: string): Promise<MarketTrendAnalysis> {
  const res = await fetch(`/api/market/trends?commodity=${encodeURIComponent(commodity)}&market=${encodeURIComponent(market)}`);
  if (!res.ok) throw new Error('Failed to fetch market trends');
  return res.json();
}

export async function fetchMspData(): Promise<Record<string, MspInformation>> {
  const res = await fetch('/api/msp');
  if (!res.ok) throw new Error('Failed to fetch MSP data');
  return res.json();
}

export async function fetchRecommendations(lotId: string): Promise<{
  lotId: string;
  crop: string;
  quantityQuintals: number;
  options: NetRealisationOption[];
}> {
  const res = await fetch(`/api/recommendations/${lotId}`);
  if (!res.ok) throw new Error('Failed to fetch recommendations');
  return res.json();
}

export async function fetchStorageFacilities(district?: string): Promise<StorageFacility[]> {
  const params = new URLSearchParams();
  if (district) params.append('district', district);
  const res = await fetch(`/api/storage?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch storage facilities');
  return res.json();
}

export async function calculateTransport(
  origin: { name: string; coordinates: { lat: number; lng: number } },
  destination: { name: string; coordinates: { lat: number; lng: number } },
  vehicleType: string
): Promise<TransportRouteCalculation> {
  const res = await fetch('/api/transport/route', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ origin, destination, vehicleType }),
  });
  if (!res.ok) throw new Error('Failed to calculate transport route');
  return res.json();
}

export async function fetchVehicleConfigs(): Promise<VehicleConfig[]> {
  const res = await fetch('/api/transport/vehicles');
  if (!res.ok) throw new Error('Failed to fetch vehicles');
  return res.json();
}

export async function fetchWeather(district?: string): Promise<WeatherCondition> {
  const params = new URLSearchParams();
  if (district) params.append('district', district);
  const res = await fetch(`/api/weather?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch weather');
  return res.json();
}

export async function parseFarmerQuery(text: string, context?: any): Promise<FarmerAssistantExtraction> {
  const res = await fetch('/api/assistant/parse', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, context }),
  });
  if (!res.ok) throw new Error('Failed to parse query');
  return res.json();
}

export async function fetchDiagnostics(): Promise<DiagnosticsHealth> {
  const res = await fetch('/api/diagnostics');
  if (!res.ok) throw new Error('Failed to fetch diagnostics');
  return res.json();
}
