import fs from 'node:fs';
import path from 'node:path';

/**
 * Durable local-mode store used when PostgreSQL is not configured.
 * It deliberately keeps the service's existing domain-shaped records so the
 * same API can run from a downloaded zip without Firebase or cloud SQL.
 */
export type LocalStoreState = Record<string, unknown[]>;

const defaultFile = path.resolve(process.cwd(), '.data', 'kisansetu.local.json');
const filePath = path.resolve(process.env.LOCAL_DATA_FILE || defaultFile);
let loadedState: LocalStoreState | null = null;

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function getLocalDataFilePath(): string {
  return filePath;
}

export function loadLocalCollection<T>(name: string, fallback: T[]): T[] {
  if (!loadedState) {
    try {
      const raw = fs.readFileSync(filePath, 'utf8');
      loadedState = JSON.parse(raw) as LocalStoreState;
    } catch {
      loadedState = {};
    }
  }

  const saved = loadedState[name];
  return Array.isArray(saved) ? clone(saved as T[]) : clone(fallback);
}

export function saveLocalStore(state: LocalStoreState): void {
  if (process.env.LOCAL_PERSISTENCE === 'false') return;

  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    const tempPath = `${filePath}.tmp`;
    const serialized = JSON.stringify(state, null, 2);
    fs.writeFileSync(tempPath, serialized, 'utf8');
    try {
      fs.renameSync(tempPath, filePath);
    } catch {
      // Windows does not replace an existing destination during rename.
      fs.writeFileSync(filePath, serialized, 'utf8');
      fs.rmSync(tempPath, { force: true });
    }
    loadedState = clone(state);
  } catch (error) {
    console.warn('[Local persistence] Could not save local data:', error);
  }
}

export function updateLocalCollection<T>(name: string, records: T[]): void {
  if (!loadedState) loadLocalCollection(name, []);
  saveLocalStore({ ...(loadedState || {}), [name]: records });
}
