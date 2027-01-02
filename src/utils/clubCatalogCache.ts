import { Club } from '../types/game';
import {
  DECEMBER_2026_TRANSFERS_VERSION,
} from '../data/december2026TransfersOverride';
import {
  PERNAMBUCO_2027_ROSTERS_VERSION,
} from '../data/pernambuco2027Rosters';
import {
  CEARA_2027_ROSTERS_VERSION,
} from '../data/ceara2027Rosters';
import {
  GOIAS_2027_ROSTERS_VERSION,
} from '../data/goias2027Rosters';
import {
  MINEIRO_2027_ROSTERS_VERSION,
} from '../data/mineiro2027Rosters';
import {
  PARANA_2027_ROSTERS_VERSION,
} from '../data/parana2027Rosters';
import {
  BRASIL_OVERALLS_VERSION,
} from '../data/brasilOverallsOverride';
import {
  BRASIL_BC_OVERALLS_VERSION,
} from '../data/brasilBCOverallsOverride';
import {
  WORLD_OVERALLS_VERSION,
} from '../data/worldOverallsOverride';
import {
  CURRENT_SERIE_A_2026_ROSTER_VERSION,
  CURRENT_SERIE_B_2026_ROSTER_VERSION,
  CURRENT_SERIE_C_2026_ROSTER_VERSION,
  CURRENT_POTIGUAR_2026_ROSTER_VERSION,
  CURRENT_ESTADUAIS_2026_VERSION,
  CURRENT_PREMIER_LEAGUE_2026_ROSTER_VERSION,
  CURRENT_LALIGA_2026_ROSTER_VERSION,
  CURRENT_BUNDESLIGA_2026_ROSTER_VERSION,
  CURRENT_ARGENTINA_2026_ROSTER_VERSION,
  getBaseInitialClubsReadonly,
} from '../data/initialData';

const CATALOG_DB_NAME = 'patofoot_catalog_cache_v1';
const CATALOG_STORE_NAME = 'snapshots';
const CATALOG_KEY = 'clubs_readonly';

export function getClubCatalogVersionFingerprint(): string {
  return [
    'v1',
    `t${DECEMBER_2026_TRANSFERS_VERSION}`,
    `bo${BRASIL_OVERALLS_VERSION}`,
    `bco${BRASIL_BC_OVERALLS_VERSION}`,
    `wo${WORLD_OVERALLS_VERSION}`,
    `sa${CURRENT_SERIE_A_2026_ROSTER_VERSION}`,
    `sb${CURRENT_SERIE_B_2026_ROSTER_VERSION}`,
    `sc${CURRENT_SERIE_C_2026_ROSTER_VERSION}`,
    `pot${CURRENT_POTIGUAR_2026_ROSTER_VERSION}`,
    `est${CURRENT_ESTADUAIS_2026_VERSION}`,
    `epl${CURRENT_PREMIER_LEAGUE_2026_ROSTER_VERSION}`,
    `lal${CURRENT_LALIGA_2026_ROSTER_VERSION}`,
    `bun${CURRENT_BUNDESLIGA_2026_ROSTER_VERSION}`,
    `arg${CURRENT_ARGENTINA_2026_ROSTER_VERSION}`,
    `pe${PERNAMBUCO_2027_ROSTERS_VERSION}`,
    `ce${CEARA_2027_ROSTERS_VERSION}`,
    `go${GOIAS_2027_ROSTERS_VERSION}`,
    `mg${MINEIRO_2027_ROSTERS_VERSION}`,
    `pr${PARANA_2027_ROSTERS_VERSION}`,
  ].join('_');
}

interface CatalogSnapshotRecord {
  version: string;
  clubs: Club[];
  savedAt: number;
}

let inMemoryHydratedCatalog: Club[] | null = null;
let inFlightHydrationPromise: Promise<Club[]> | null = null;

function openCatalogDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(CATALOG_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(CATALOG_STORE_NAME)) {
          db.createObjectStore(CATALOG_STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readCachedCatalog(expectedVersion: string): Promise<Club[] | null> {
  const db = await openCatalogDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(CATALOG_STORE_NAME, 'readonly');
      const store = tx.objectStore(CATALOG_STORE_NAME);
      const req = store.get(CATALOG_KEY);
      req.onsuccess = () => {
        const rec = req.result as CatalogSnapshotRecord | undefined;
        if (rec && rec.version === expectedVersion && Array.isArray(rec.clubs) && rec.clubs.length > 2000) {
          resolve(rec.clubs);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeCachedCatalog(version: string, clubs: Club[]): Promise<void> {
  const db = await openCatalogDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(CATALOG_STORE_NAME, 'readwrite');
      const store = tx.objectStore(CATALOG_STORE_NAME);
      const record: CatalogSnapshotRecord = {
        version,
        clubs,
        savedAt: Date.now(),
      };
      store.put(record, CATALOG_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

/**
 * Returns the 2,587-club readonly catalog instantaneously from IndexedDB when available
 * (matching the exact current roster/transfer/overall version fingerprint), otherwise
 * builds it once and caches it for future visits (~150ms vs ~6,000ms).
 */
export async function loadBaseClubsCatalogFast(): Promise<Club[]> {
  if (inMemoryHydratedCatalog) return inMemoryHydratedCatalog;
  if (inFlightHydrationPromise) return inFlightHydrationPromise;

  const expectedVersion = getClubCatalogVersionFingerprint();
  inFlightHydrationPromise = (async () => {
    try {
      const cached = await readCachedCatalog(expectedVersion);
      if (cached) {
        inMemoryHydratedCatalog = cached;
        return cached;
      }
    } catch {
      // Fallback to synchronous build below
    }

    // Yield one frame so any loading state paints smoothly before building
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 0);
    });

    const built = getBaseInitialClubsReadonly();
    inMemoryHydratedCatalog = built;
    void writeCachedCatalog(expectedVersion, built);
    return built;
  })().finally(() => {
    inFlightHydrationPromise = null;
  });

  return inFlightHydrationPromise;
}

export function getHydratedClubsCatalogIfReady(): Club[] | null {
  return inMemoryHydratedCatalog;
}
