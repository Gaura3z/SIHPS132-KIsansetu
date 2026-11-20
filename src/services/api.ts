import {
  BuyerDemand,
  DealOffer,
  DiagnosticsHealth,
  FarmerAssistantExtraction,
  GrievanceCase,
  MandiObservation,
  MarketTrendAnalysis,
  MspInformation,
  NetRealisationOption,
  ProduceLot,
  StorageBookingRequest,
  StorageFacility,
  TransactionDeal,
  TransportBookingRequest,
  TransportDriverOption,
  TransportRequestStatus,
  TransportRouteCalculation,
  UserProfile,
  UserRole,
  VehicleConfig,
  WeatherCondition,
  AggregationBatch,
} from '../types.js';
import { MAHARASHTRA_MANDI_DATA, MSP_REGISTRY } from '../../server/data/mandiData.js';

async function apiFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers || {});
  try {
    const sessionToken = localStorage.getItem('kisansetu_session_token');
    if (sessionToken) headers.set('Authorization', `Bearer ${sessionToken}`);
  } catch {
    // Server endpoints remain usable when browser storage is unavailable.
  }
  return fetch(input, { ...init, headers });
}

export async function fetchCurrentUser(): Promise<{ user: UserProfile; roles: UserRole[] }> {
  const res = await apiFetch('/api/auth/me');
  if (!res.ok) throw new Error('Failed to fetch current user');
  return res.json();
}

export async function switchUserRole(role: UserRole): Promise<{ success: boolean; user: UserProfile }> {
  const res = await apiFetch('/api/auth/switch-role', {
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
  const res = await apiFetch(`/api/lots?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch lots');
  return res.json();
}

export async function fetchAggregationBatches(fpoId?: string): Promise<AggregationBatch[]> {
  const query = fpoId ? `?fpoId=${encodeURIComponent(fpoId)}` : '';
  const res = await apiFetch(`/api/aggregation/batches${query}`);
  if (!res.ok) throw new Error('Failed to fetch aggregation batches');
  return res.json();
}

export async function createAggregationBatch(lotIds: string[]): Promise<AggregationBatch> {
  const res = await apiFetch('/api/aggregation/batches', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lotIds }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to create aggregation batch');
  }
  return res.json();
}

export async function setFpoAggregationConsent(lotId: string, approved: boolean, fpoId = 'user-fpo-1'): Promise<ProduceLot> {
  const res = await apiFetch(`/api/lots/${lotId}/fpo-approval`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ approved, fpoId }),
  });
  if (!res.ok) { const error = await res.json().catch(() => ({})); throw new Error(error.error || 'Could not update FPO consent.'); }
  return res.json();
}

export async function recordBuyerReceipt(dealId: string, weighbridgeReceipt: any): Promise<TransactionDeal> {
  const res = await apiFetch(`/api/deals/${dealId}/receive`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ weighbridgeReceipt }),
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.error || 'Failed to record buyer receipt');
  }
  return res.json();
}

export async function confirmContractSignature(dealId: string, signature: { farmerSignature?: any; buyerSignature?: any }): Promise<TransactionDeal> {
  const res = await apiFetch(`/api/deals/${dealId}/contract-signature`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(signature),
  });
  if (!res.ok) { const error = await res.json().catch(() => ({})); throw new Error(error.error || 'Failed to record contract signature'); }
  return res.json();
}

export async function initiateBankPayment(dealId: string, bankReference?: string): Promise<TransactionDeal> {
  const res = await apiFetch(`/api/deals/${dealId}/payment-initiate`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ bankReference }),
  });
  if (!res.ok) { const error = await res.json().catch(() => ({})); throw new Error(error.error || 'Failed to record bank payment'); }
  return res.json();
}

export async function confirmBankReceipt(dealId: string, bankAccountRef?: string): Promise<TransactionDeal> {
  const res = await apiFetch(`/api/deals/${dealId}/payment-receive`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ bankAccountRef }),
  });
  if (!res.ok) { const error = await res.json().catch(() => ({})); throw new Error(error.error || 'Failed to confirm bank receipt'); }
  return res.json();
}

export async function resetDemoPresentationData(): Promise<{ success: boolean; summary: Record<string, number> }> {
  const res = await apiFetch('/api/demo/reset', { method: 'POST' });
  if (!res.ok) throw new Error('Only an administrator can reset demo data.');
  return res.json();
}

export async function createProduceLot(lotData: Partial<ProduceLot>): Promise<ProduceLot> {
  const res = await apiFetch('/api/lots', {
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

export async function deleteProduceLot(lotId: string): Promise<boolean> {
  const res = await apiFetch(`/api/lots/${lotId}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to delete produce lot');
  }
  return true;
}

export async function fetchBuyerDemands(crop?: string): Promise<BuyerDemand[]> {
  const params = new URLSearchParams();
  if (crop) params.append('crop', crop);
  const res = await apiFetch(`/api/demands?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch buyer demands');
  return res.json();
}

export async function createBuyerDemand(demandData: Partial<BuyerDemand>): Promise<BuyerDemand> {
  const res = await apiFetch('/api/demands', {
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
  const res = await apiFetch(`/api/matches/farmer/${lotId}`);
  if (!res.ok) throw new Error('Failed to fetch matches');
  return res.json();
}

export async function fetchOffers(farmerId?: string, buyerId?: string): Promise<DealOffer[]> {
  const params = new URLSearchParams();
  if (farmerId) params.append('farmerId', farmerId);
  if (buyerId) params.append('buyerId', buyerId);
  const res = await apiFetch(`/api/offers?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch offers');
  return res.json();
}

export async function createOffer(offerData: any): Promise<DealOffer> {
  const res = await apiFetch('/api/offers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(offerData),
  });
  if (!res.ok) throw new Error('Failed to create offer');
  return res.json();
}

export async function acceptOffer(offerId: string): Promise<{ offer: DealOffer; deal: TransactionDeal }> {
  const res = await apiFetch(`/api/offers/${offerId}/accept`, {
    method: 'PATCH',
  });
  if (!res.ok) throw new Error('Failed to accept offer');
  return res.json();
}

export async function rejectOffer(offerId: string): Promise<DealOffer> {
  const res = await apiFetch(`/api/offers/${offerId}/reject`, {
    method: 'PATCH',
  });
  if (!res.ok) throw new Error('Failed to reject offer');
  return res.json();
}

export async function fetchDeals(farmerId?: string, buyerId?: string): Promise<TransactionDeal[]> {
  const params = new URLSearchParams();
  if (farmerId) params.append('farmerId', farmerId);
  if (buyerId) params.append('buyerId', buyerId);
  const res = await apiFetch(`/api/deals?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch deals');
  return res.json();
}

export async function transitionDeal(
  dealId: string,
  nextState: string,
  notes?: string,
  verificationData?: any,
  logisticsData?: any,
  extra?: {
    actor?: string;
    farmerSignature?: any;
    buyerSignature?: any;
    logisticsBooking?: any;
    weighbridgeReceipt?: any;
    settlementApproval?: any;
  }
): Promise<TransactionDeal> {
  const res = await apiFetch(`/api/deals/${dealId}/transition`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nextState,
      notes,
      verificationData,
      logisticsData,
      actor: extra?.actor,
      farmerSignature: extra?.farmerSignature,
      buyerSignature: extra?.buyerSignature,
      logisticsBooking: extra?.logisticsBooking,
      weighbridgeReceipt: extra?.weighbridgeReceipt,
      settlementApproval: extra?.settlementApproval,
    }),
  });
  if (!res.ok) throw new Error('Failed to transition deal');
  return res.json();
}

export async function fileDealGrievance(dealId: string, reason: string, description: string): Promise<TransactionDeal> {
  const res = await apiFetch(`/api/deals/${dealId}/grievance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason, description }),
  });
  if (!res.ok) throw new Error('Failed to file grievance');
  return res.json();
}

export async function fetchGrievances(): Promise<GrievanceCase[]> {
  const res = await apiFetch('/api/grievances');
  if (!res.ok) throw new Error('Failed to fetch grievances');
  return res.json();
}

export async function createGrievance(data: Partial<GrievanceCase>): Promise<GrievanceCase> {
  const res = await apiFetch('/api/grievances', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create grievance');
  return res.json();
}

export async function resolveGrievance(
  id: string,
  resolutionData: {
    orderSummary: string;
    settlementAmountToFarmer: number;
    settlementRefundToBuyer: number;
    penaltiesImposed?: string;
  }
): Promise<GrievanceCase> {
  const res = await apiFetch(`/api/grievances/${id}/resolve`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(resolutionData),
  });
  if (!res.ok) throw new Error('Failed to resolve grievance');
  return res.json();
}

export async function fetchMandiData(commodity?: string, district?: string, market?: string): Promise<MandiObservation[]> {
  try {
    const params = new URLSearchParams();
    if (commodity && commodity !== 'All') params.append('commodity', commodity);
    if (district && district !== 'All') params.append('district', district);
    if (market && market !== 'All') params.append('market', market);
    const res = await apiFetch(`/api/market/latest?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) return data;
    }
  } catch (err) {
    console.warn('Notice: using baseline mandi observations');
  }
  return MAHARASHTRA_MANDI_DATA;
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
  const res = await apiFetch('/api/market/status');
  if (!res.ok) throw new Error('Failed to fetch government API status');
  return res.json();
}

export async function refreshGovMandiData(): Promise<{ success: boolean; totalRecords: number }> {
  const res = await apiFetch('/api/market/refresh', { method: 'POST' });
  if (!res.ok) throw new Error('Failed to refresh government data');
  return res.json();
}

export async function fetchLiveCommodities(): Promise<string[]> {
  const res = await apiFetch('/api/market/commodities');
  if (!res.ok) return ['Onion', 'Tomato', 'Soybean', 'Cotton', 'Pomegranate', 'Wheat', 'Gram/Chana'];
  return res.json();
}

export async function fetchLiveDistricts(): Promise<string[]> {
  const res = await apiFetch('/api/market/districts');
  if (!res.ok) return ['Nashik', 'Pune', 'Ahilyanagar', 'Jalgaon', 'Solapur', 'Latur', 'Amravati', 'Nagpur'];
  return res.json();
}

export async function fetchMarketTrends(commodity: string, market: string): Promise<MarketTrendAnalysis> {
  const res = await apiFetch(`/api/market/trends?commodity=${encodeURIComponent(commodity)}&market=${encodeURIComponent(market)}`);
  if (!res.ok) throw new Error('Failed to fetch market trends');
  return res.json();
}

export async function fetchMspData(): Promise<Record<string, MspInformation>> {
  try {
    const res = await apiFetch('/api/msp');
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Notice: using baseline MSP data');
  }
  return MSP_REGISTRY;
}

export async function fetchRecommendations(lotId: string): Promise<{
  lotId: string;
  crop: string;
  quantityQuintals: number;
  options: NetRealisationOption[];
}> {
  const res = await apiFetch(`/api/recommendations/${lotId}`);
  if (!res.ok) throw new Error('Failed to fetch recommendations');
  return res.json();
}

export async function fetchStorageFacilities(district?: string): Promise<StorageFacility[]> {
  const params = new URLSearchParams();
  if (district) params.append('district', district);
  const res = await apiFetch(`/api/storage?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch storage facilities');
  return res.json();
}

export async function fetchMswcSyncStatus(): Promise<{
  source: string;
  sourceUrl: string;
  sourceUpdatedAt: string;
  syncedAt: string;
  syncStatus: string;
  statusMessage: string;
  officialTariffReference: string;
  totalWarehousesTracked: number;
}> {
  const res = await apiFetch('/api/storage/mswc-status');
  if (!res.ok) throw new Error('Failed to fetch MSWC synchronization status');
  return res.json();
}

export async function forceSyncMswcData(): Promise<{ success: boolean; message: string }> {
  const res = await apiFetch('/api/storage/sync-now', { method: 'POST' });
  if (!res.ok) throw new Error('Failed to sync MSWC data');
  return res.json();
}

export async function fetchStorageRequests(farmerId?: string): Promise<StorageBookingRequest[]> {
  const params = new URLSearchParams();
  if (farmerId) params.append('farmerId', farmerId);
  const res = await apiFetch(`/api/storage/requests?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch storage requests');
  return res.json();
}

export async function createStorageRequest(data: {
  warehouseId: string;
  crop: string;
  quantityQuintals: number;
  depositDate: string;
  holdingDaysEstimated: number;
  farmerName?: string;
  farmerPhone?: string;
}): Promise<StorageBookingRequest> {
  const res = await apiFetch('/api/storage/requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.error || 'Failed to submit storage space request');
  }
  return res.json();
}

export async function calculateTransport(
  origin: { name: string; coordinates: { lat: number; lng: number } },
  destination: { name: string; coordinates: { lat: number; lng: number } },
  vehicleType: string
): Promise<TransportRouteCalculation> {
  const res = await apiFetch('/api/transport/route', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ origin, destination, vehicleType }),
  });
  if (!res.ok) throw new Error('Failed to calculate transport route');
  return res.json();
}

export async function fetchVehicleConfigs(): Promise<VehicleConfig[]> {
  const res = await apiFetch('/api/transport/vehicles');
  if (!res.ok) throw new Error('Failed to fetch vehicles');
  return res.json();
}

export async function fetchWeather(district?: string): Promise<WeatherCondition> {
  const params = new URLSearchParams();
  if (district) params.append('district', district);
  const res = await apiFetch(`/api/weather?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch weather');
  return res.json();
}

export async function parseFarmerQuery(text: string, context?: any): Promise<FarmerAssistantExtraction> {
  const res = await apiFetch('/api/assistant/parse', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, context }),
  });
  if (!res.ok) throw new Error('Failed to parse query');
  return res.json();
}

export async function fetchDiagnostics(): Promise<DiagnosticsHealth> {
  const res = await apiFetch('/api/diagnostics');
  if (!res.ok) throw new Error('Failed to fetch diagnostics');
  return res.json();
}

export async function fetchMarketComparison(
  commodity: string = 'Onion',
  originLat?: number,
  originLng?: number
): Promise<{
  commodity: string;
  farmerOrigin: { lat: number; lng: number };
  totalMarkets: number;
  markets: Array<{
    market: string;
    district: string;
    state: string;
    commodity: string;
    variety: string;
    grossPricePerQtl: number;
    minPrice: number;
    maxPrice: number;
    arrivalsQuintals: number;
    distanceKm: number | null;
    distanceStatus: string;
    transportCostPerQtl: number | null;
    transportBreakdown?: any;
    otherCostPerQtl: number;
    otherCostBreakdown: {
      cessPerQtl: number;
      handlingPerQtl: number;
      details: string;
    };
    netRealizationPerQtl: number | null;
    trend: {
      direction: string;
      percentageChange7Days: number;
    };
    dataTimestamp: string;
    dataSource: string;
    isRealLiveApiData: boolean;
  }>;
}> {
  const params = new URLSearchParams();
  params.append('commodity', commodity);
  if (originLat !== undefined) params.append('originLat', String(originLat));
  if (originLng !== undefined) params.append('originLng', String(originLng));
  const res = await apiFetch(`/api/market/comparison?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch market comparison');
  return res.json();
}

export async function fetchAuditTransactions(
  lotId?: string,
  dealId?: string
): Promise<{
  totalRecords: number;
  auditLedgerSource: string;
  protection: string;
  records: Array<{
    id: string;
    transactionRef: string;
    lotId?: string;
    dealId?: string;
    actionType: string;
    previousQuantity: number;
    allocatedQuantity: number;
    remainingQuantity: number;
    unit: string;
    amount?: number;
    status: string;
    actor: string;
    notes?: string;
    createdAt: string;
  }>;
}> {
  const params = new URLSearchParams();
  if (lotId) params.append('lotId', lotId);
  if (dealId) params.append('dealId', dealId);
  const res = await apiFetch(`/api/audit/transactions?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch audit transactions');
  return res.json();
}

// ==========================================
// KISANSETU AGRI-TRANSPORT WORKFLOW APIS
// ==========================================
export async function fetchTransportDrivers(vehicleType?: string): Promise<{
  total: number;
  drivers: TransportDriverOption[];
  source: string;
}> {
  const params = new URLSearchParams();
  if (vehicleType) params.append('vehicleType', vehicleType);
  const res = await apiFetch(`/api/transport/drivers?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch transport providers');
  return res.json();
}

export async function fetchTransportBookings(farmerId?: string, status?: string): Promise<TransportBookingRequest[]> {
  const params = new URLSearchParams();
  if (farmerId) params.append('farmerId', farmerId);
  if (status) params.append('status', status);
  const res = await apiFetch(`/api/transport/bookings?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch transport bookings');
  return res.json();
}

export async function createTransportBooking(data: Partial<TransportBookingRequest>): Promise<TransportBookingRequest> {
  const res = await apiFetch('/api/transport/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to create transport booking request');
  }
  return res.json();
}

export async function updateTransportBookingStatus(
  bookingId: string,
  update: { status: TransportRequestStatus; statusNotes?: string; driverId?: string; otp?: string }
): Promise<TransportBookingRequest> {
  const res = await apiFetch(`/api/transport/bookings/${bookingId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(update),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to update transport booking status');
  }
  return res.json();
}

export async function registerUserAccount(profile: Partial<UserProfile>): Promise<{ success: boolean; user: UserProfile; sessionToken?: string }> {
  const res = await apiFetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profile),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Registration failed');
  }
  const result = await res.json();
  if (result.sessionToken) localStorage.setItem('kisansetu_session_token', result.sessionToken);
  return result;
}

export async function loginUserAccount(phoneOrEmail: string, role?: UserRole, securityPin?: string): Promise<{ success: boolean; user: UserProfile; sessionToken?: string }> {
  const res = await apiFetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneOrEmail, role, securityPin }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Login failed');
  }
  const result = await res.json();
  if (result.sessionToken) localStorage.setItem('kisansetu_session_token', result.sessionToken);
  return result;
}

export async function explainWeatherAdvisory(params: {
  crop: string;
  district: string;
  condition: string;
  temperatureC: number;
  precipitationRiskPct: number;
  advisoryText: string;
  language?: 'mr' | 'en';
}): Promise<{
  simpleExplanation: string;
  safetyScore: number;
  keyPoints: string[];
  recommendedAction: string;
}> {
  const res = await apiFetch('/api/ai/explain-weather-advisory', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to explain weather advisory');
  }
  return res.json();
}

export async function sendNegotiationMessage(params: {
  buyerName: string;
  buyerOrg: string;
  crop: string;
  variety?: string;
  quantityQuintals: number;
  initialOfferedPrice: number;
  farmerCounterPrice: number;
  farmerMessage?: string;
  language?: 'mr' | 'en';
}): Promise<{
  buyerName: string;
  buyerOrg: string;
  status: 'ACCEPTED' | 'COUNTERED' | 'REJECTED';
  buyerCounterPrice: number;
  replyMessage: string;
  dealReady: boolean;
  timestamp: string;
}> {
  const res = await apiFetch('/api/negotiation/respond', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Negotiation failed');
  }
  return res.json();
}


