import { MandiObservation, ProduceCrop, QualityGrade } from '../../src/types.js';
import { pool } from '../../src/db/index.js';

const DATA_GOV_API_KEY =
  process.env.DATA_GOV_API_KEY || '';
const RESOURCE_ID =
  process.env.DATA_GOV_RESOURCE_ID || '';
const BASE_URL = `https://api.data.gov.in/resource/${RESOURCE_ID}`;

// In-memory cache for live government data, initialized with official baseline observations
// Keep this cache strictly limited to records fetched from data.gov.in.
// Never seed it with demo/baseline values, otherwise a failed live request
// can look like current government prices in the UI.
let cachedLiveRecords: MandiObservation[] = [];
let lastFetchedTimestamp: number = 0;
let lastUpdatedDateStr: string = new Date().toISOString().split('T')[0];
let fetchErrorCount: number = 0;
let hasLiveSync = false;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes cache
let archiveTableReady: Promise<void> | null = null;

async function ensureArchiveTable(): Promise<boolean> {
  if (!pool) return false;
  archiveTableReady ||= pool.query(`
    CREATE TABLE IF NOT EXISTS kisan_market_daily_snapshots (
      report_date DATE PRIMARY KEY,
      records JSONB NOT NULL,
      record_count INTEGER NOT NULL,
      source_updated_at TEXT,
      fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `).then(() => undefined).catch((error) => {
    archiveTableReady = null;
    throw error;
  });
  await archiveTableReady;
  return true;
}

function marketRecordKey(record: MandiObservation): string {
  return [record.commodity, record.district, record.marketName, record.variety]
    .map((part) => String(part || '').trim().toLowerCase())
    .join('|');
}

function newestMarketRecords(records: MandiObservation[]): MandiObservation[] {
  const latest = new Map<string, MandiObservation>();
  for (const record of records) {
    const key = marketRecordKey(record);
    const existing = latest.get(key);
    if (!existing || record.arrivalDate >= existing.arrivalDate) latest.set(key, record);
  }
  return Array.from(latest.values());
}

/** Persist daily snapshots so prior published reports survive serverless cold starts. */
export async function archiveMandiRecords(records: MandiObservation[]): Promise<number> {
  if (!records.length || !(await ensureArchiveTable()) || !pool) return 0;
  const byDate = new Map<string, MandiObservation[]>();
  for (const record of records) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(record.arrivalDate)) continue;
    const group = byDate.get(record.arrivalDate) || [];
    group.push(record);
    byDate.set(record.arrivalDate, group);
  }

  for (const [reportDate, incoming] of byDate) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`kisan-market-${reportDate}`]);
      const existing = await client.query<{ records: MandiObservation[] }>(
        'SELECT records FROM kisan_market_daily_snapshots WHERE report_date = $1 FOR UPDATE',
        [reportDate],
      );
      const prior = existing.rows[0]?.records || [];
      const merged = newestMarketRecords([...prior, ...incoming]);
      await client.query(`
        INSERT INTO kisan_market_daily_snapshots (report_date, records, record_count, source_updated_at, fetched_at)
        VALUES ($1, $2::jsonb, $3, $4, NOW())
        ON CONFLICT (report_date) DO UPDATE SET
          records = EXCLUDED.records,
          record_count = EXCLUDED.record_count,
          source_updated_at = EXCLUDED.source_updated_at,
          fetched_at = NOW()
      `, [reportDate, JSON.stringify(merged), merged.length, lastUpdatedDateStr]);
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }
  return byDate.size;
}

async function getArchivedMarketRecords(): Promise<MandiObservation[]> {
  if (!(await ensureArchiveTable()) || !pool) return [];
  const result = await pool.query<{ records: MandiObservation[] }>(
    `SELECT records FROM kisan_market_daily_snapshots WHERE report_date >= CURRENT_DATE - INTERVAL '180 days' ORDER BY report_date`,
  );
  return newestMarketRecords(result.rows.flatMap((row) => row.records || []));
}

/**
 * Normalizes district names to standard Maharashtra district nomenclature
 */
export function normalizeDistrict(rawDistrict?: string): string {
  if (!rawDistrict) return 'Maharashtra';
  const d = rawDistrict.trim();
  const lower = d.toLowerCase();

  if (lower.includes('amarawat') || lower.includes('amravat')) return 'Amravati';
  if (lower.includes('ahilya') || lower.includes('ahmednagar')) return 'Ahilyanagar';
  if (lower.includes('sambhajinagar') || lower.includes('aurangabad')) return 'Chattrapati Sambhajinagar';
  if (lower.includes('dharashiv') || lower.includes('osmanabad')) return 'Dharashiv';
  if (lower.includes('nasik') || lower.includes('nashik')) return 'Nashik';
  if (lower.includes('pune') || lower.includes('poona')) return 'Pune';
  if (lower.includes('bombay') || lower.includes('mumbai') || lower.includes('vashi') || lower.includes('thane')) return 'Thane';
  if (lower.includes('beed') || lower.includes('bid')) return 'Beed';
  if (lower.includes('buldhana') || lower.includes('buldana')) return 'Buldhana';
  if (lower.includes('gondia') || lower.includes('gondiya')) return 'Gondia';
  if (lower.includes('jalgaon')) return 'Jalgaon';
  if (lower.includes('solapur') || lower.includes('sholapur')) return 'Solapur';
  if (lower.includes('kolhapur')) return 'Kolhapur';
  if (lower.includes('satara')) return 'Satara';
  if (lower.includes('sangli')) return 'Sangli';
  if (lower.includes('nagpur')) return 'Nagpur';
  if (lower.includes('latur')) return 'Latur';
  if (lower.includes('nanded')) return 'Nanded';
  if (lower.includes('raigad') || lower.includes('raigarh')) return 'Raigad';
  if (lower.includes('gadchiroli')) return 'Gadchiroli';

  return d;
}

/**
 * Normalizes commodity names from data.gov.in (Agmarknet) to KisanSetu produce types
 */
function normalizeCommodity(rawCommodity: string): { normalized: ProduceCrop | string; original: string } {
  const c = rawCommodity.trim();
  const lower = c.toLowerCase();

  if (lower.includes('onion')) return { normalized: 'Onion', original: c };
  if (lower.includes('tomato')) return { normalized: 'Tomato', original: c };
  if (lower.includes('soya') || lower.includes('soybean')) return { normalized: 'Soybean', original: c };
  if (lower.includes('cotton')) return { normalized: 'Cotton', original: c };
  if (lower.includes('pomegranate')) return { normalized: 'Pomegranate', original: c };
  if (lower.includes('wheat')) return { normalized: 'Wheat', original: c };
  if (lower.includes('bengal gram') || lower.includes('gram') || lower.includes('chana')) return { normalized: 'Gram/Chana', original: c };
  if (lower.includes('arhar') || lower.includes('tur')) return { normalized: 'Tur/Arhar', original: c };
  if (lower.includes('potato')) return { normalized: 'Potato', original: c };

  return { normalized: c, original: c };
}

/**
 * Parses Agmarknet date formats (e.g., '20/09/2026' or '2026-09-20') to standard YYYY-MM-DD
 */
function normalizeDate(rawDate?: string): string {
  if (!rawDate) return new Date().toISOString().split('T')[0];
  if (rawDate.includes('/')) {
    const parts = rawDate.split('/');
    if (parts.length === 3) {
      const [day, month, year] = parts;
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }
  }
  return rawDate;
}

/**
 * Normalizes quality grade strings
 */
function normalizeGrade(rawGrade?: string): QualityGrade {
  if (!rawGrade) return 'Grade B';
  const g = rawGrade.toUpperCase();
  if (g.includes('FAQ') || g.includes('GRADE A') || g.includes('SUPER') || g.includes('I')) {
    return 'Grade A';
  }
  if (g.includes('GRADE C') || g.includes('III') || g.includes('SMALL')) {
    return 'Grade C';
  }
  return 'Grade B';
}

/**
 * Cleans market names (removes trailing spaces, adds APMC if missing)
 */
function cleanMarketName(rawMarket: string): string {
  let m = rawMarket.trim();
  if (!m.toLowerCase().includes('apmc') && !m.toLowerCase().includes('mandi') && !m.toLowerCase().includes('yard')) {
    m = `${m} APMC`;
  }
  return m;
}

/**
 * Fetches fresh live Maharashtra Mandi records from data.gov.in
 */
export async function fetchLiveGovMandiData(forceRefresh = false): Promise<MandiObservation[]> {
  const now = Date.now();
  if (!forceRefresh && cachedLiveRecords.length > 0 && now - lastFetchedTimestamp < CACHE_TTL_MS) {
    return cachedLiveRecords;
  }

  try {
    const url = new URL(BASE_URL);
    url.searchParams.append('api-key', DATA_GOV_API_KEY);
    url.searchParams.append('format', 'json');
    url.searchParams.append('limit', '5000');
    // Agmarknet exposes arrival_date as a text field. data.gov.in rejects
    // sorting on it (HTTP 400), which previously made every market request
    // look like an empty feed. Keep the official API's record order and sort
    // parsed observations locally when a latest-per-market view is needed.
    url.searchParams.append('filters[state.keyword]', 'Maharashtra');

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      // data.gov.in can take several seconds for the Maharashtra feed, especially
      // when requesting the full record set. Keep the request below Vercel's
      // function limit while avoiding false fallback responses from a 3s timeout.
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      console.warn(`[GovMandiService] data.gov.in returned HTTP ${response.status}: ${response.statusText}`);
      fetchErrorCount++;
      return cachedLiveRecords;
    }

    const data: any = await response.json();
    lastUpdatedDateStr = data.updated_date || new Date().toISOString();

    if (Array.isArray(data.records) && data.records.length > 0) {
      const liveList: MandiObservation[] = data.records.map((rec: any, idx: number) => {
        const { normalized: commodityName } = normalizeCommodity(rec.commodity || 'Produce');
        const district = normalizeDistrict(rec.district || 'Maharashtra');
        const marketName = cleanMarketName(rec.market || `${district} Mandi`);
        const arrivalDate = normalizeDate(rec.arrival_date);
        const minPrice = Number(rec.min_price) || 0;
        const maxPrice = Number(rec.max_price) || 0;
        const modalPrice = Number(rec.modal_price) || 0;

        const arrivalsQuintals = Number(rec.arrivals) || 0;

        return {
          id: `gov-${idx}-${district.toLowerCase()}-${marketName.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
          state: 'Maharashtra',
          district,
          marketName,
          commodity: commodityName as ProduceCrop,
          variety: rec.variety?.trim() || 'General / Local',
          grade: normalizeGrade(rec.grade),
          arrivalDate,
          minPrice,
          maxPrice,
          modalPrice,
          arrivalsQuintals,
          provenance: {
            source: 'Open Government Data (data.gov.in) • Agmarknet API (Maharashtra Daily Feed)',
            reportedOn: `${rec.arrival_date || 'Live Bulletin'} • DMI Official Gazette`,
            isRealTime: false,
            reliability: 'OFFICIAL_GOV_AGMARKNET',
          },
        };
      });

      // Retain a rolling 30-day source window so crops with no report today
      // can still show their latest actual market observation and report date.
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 30);
      const recentLive = liveList.filter((record) => {
        const reportDate = new Date(`${record.arrivalDate}T00:00:00`);
        return !Number.isNaN(reportDate.getTime()) && reportDate >= cutoff;
      });
      cachedLiveRecords = recentLive;
      lastFetchedTimestamp = now;
      fetchErrorCount = 0;
      hasLiveSync = true;
      await archiveMandiRecords(recentLive).catch((error) => {
        console.warn('[GovMandiService] Could not persist daily market snapshot:', error);
      });
      console.log(`[GovMandiService] Successfully synced ${liveList.length} live mandi records for Maharashtra.`);
      return cachedLiveRecords;
    }

      console.warn('[GovMandiService] data.gov.in returned no records. No live records available.');
    return cachedLiveRecords;
  } catch (error) {
    console.error('[GovMandiService] Error connecting to data.gov.in:', error);
    fetchErrorCount++;
    return cachedLiveRecords;
  }
}

/**
 * Returns only filtered observations fetched from data.gov.in.
 */
export async function getLiveMaharashtraMandiData(filters?: {
  commodity?: string;
  district?: string;
  market?: string;
}): Promise<MandiObservation[]> {
  const liveRecords = await fetchLiveGovMandiData();
  const archivedRecords = await getArchivedMarketRecords().catch((error) => {
    console.warn('[GovMandiService] Could not read archived market snapshots:', error);
    return [];
  });
  const allRecords = newestMarketRecords([...archivedRecords, ...liveRecords]);

  let filtered = allRecords;

  if (filters?.commodity && filters.commodity !== 'All') {
    const query = filters.commodity.toLowerCase();
    filtered = filtered.filter((m) => {
      const c = m.commodity.toLowerCase();
      return c === query || c.includes(query) || query.includes(c);
    });

  }

  if (filters?.district && filters.district !== 'All') {
    const dist = normalizeDistrict(filters.district).toLowerCase();
    filtered = filtered.filter((m) => normalizeDistrict(m.district).toLowerCase() === dist);

  }

  if (filters?.market && filters.market !== 'All') {
    const mkt = filters.market.toLowerCase();
    filtered = filtered.filter((m) => m.marketName.toLowerCase().includes(mkt));
  }

  return filtered;
}

/**
 * Status check for Government API connectivity
 */
export function getGovMandiApiStatus() {
  const isLive = hasLiveSync;
  return {
    isLive,
    source: 'data.gov.in (Agmarknet Live)',
    resourceId: RESOURCE_ID,
    totalRecords: cachedLiveRecords.length,
    lastFetchedAt: lastFetchedTimestamp ? new Date(lastFetchedTimestamp).toISOString() : null,
    lastUpdatedDateStr,
    stateTarget: 'Maharashtra',
    fetchErrorCount,
    apiKeyConfigured: Boolean(DATA_GOV_API_KEY && DATA_GOV_API_KEY.length > 10),
  };
}

/**
 * Gets unique list of commodities currently reporting in Maharashtra
 */
export async function getLiveCommoditiesList(): Promise<string[]> {
  const records = await getLiveMaharashtraMandiData();
  const set = new Set<string>();

  records.forEach((r) => set.add(r.commodity));
  return Array.from(set);
}

/**
 * Gets unique list of districts currently reporting in Maharashtra
 */
export async function getLiveDistrictsList(): Promise<string[]> {
  const records = await getLiveMaharashtraMandiData();
  const set = new Set<string>();

  records.forEach((r) => set.add(r.district));
  return Array.from(set).sort();
}
