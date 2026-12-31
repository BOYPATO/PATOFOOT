import { Club, DetailedRole, Division, Fixture, Morale, Player, Position } from '../types/game';
import { EconomyTierId, getClubEconomyProfile } from './clubEconomyScale';
import { SOUTH_AMERICA_SECTOR_TARGETS } from '../data/southAmericaSectorTargets';
import { EUROPE_SECTOR_TARGETS } from '../data/europeSectorTargets';
import { WORLD_LEAGUES_SECTOR_TARGETS } from '../data/worldLeaguesData';
import {
  EA_FC_CLUB_PLAYER_RATINGS,
  EA_FC_GLOBAL_PLAYER_RATINGS,
} from '../data/eaFc27RatingsCatalog';
import {
  getSectorBucketFromRole,
  PlayerSlotFitEvaluation,
  resolveClubLineupTacticalReport,
} from './tacticalPositioningEngine';
import { resolveClubEloOverall } from '../data/clubEloOveralls';
import {
  resolveSofifaFc27ClubRating,
  resolveSofifaFc27PlayerRating,
} from '../data/sofifaFc27Ratings';
import { lookupExactPlayerPosition } from '../data/exactPlayerPositionsCatalog';

export const CURRENT_RATINGS_VERSION = 12;

interface OfficialPlayerMeta {
  name?: string;
  position: Position;
  detailedRole: DetailedRole;
  pitchRoleCode?: string;
  age?: number;
  squadNumber?: number;
  nationality?: string;
}

const FLAMENGO_OFFICIAL_PLAYER_META: Record<string, OfficialPlayerMeta> = {
  'agustin rossi': { position: 'GK', detailedRole: 'GOL', pitchRoleCode: 'GOL', age: 31, squadNumber: 1, nationality: 'Argentina' },
  'andrew': { position: 'GK', detailedRole: 'GOL', pitchRoleCode: 'GOL', age: 25, squadNumber: 42, nationality: 'Brasil' },
  'dyogo alves': { position: 'GK', detailedRole: 'GOL', pitchRoleCode: 'GOL', age: 22, squadNumber: 49, nationality: 'Brasil' },
  'leo pereira': { position: 'DF', detailedRole: 'ZAG', pitchRoleCode: 'ZAG', age: 30, squadNumber: 4, nationality: 'Brasil' },
  'leo ortiz': { position: 'DF', detailedRole: 'ZAG', pitchRoleCode: 'ZAG', age: 30, squadNumber: 3, nationality: 'Brasil' },
  'vitao': { position: 'DF', detailedRole: 'ZAG', pitchRoleCode: 'ZAG', age: 26, squadNumber: 44, nationality: 'Brasil' },
  'danilo': { position: 'DF', detailedRole: 'ZAG', pitchRoleCode: 'ZAG', age: 35, squadNumber: 13, nationality: 'Brasil' },
  'joao souza': { position: 'DF', detailedRole: 'ZAG', pitchRoleCode: 'ZAG', age: 19, squadNumber: 61, nationality: 'Brasil' },
  'joao victor': { position: 'DF', detailedRole: 'ZAG', pitchRoleCode: 'ZAG', age: 19, squadNumber: 61, nationality: 'Brasil' },
  'ayrton lucas': { position: 'DF', detailedRole: 'LAT', pitchRoleCode: 'LE', age: 29, squadNumber: 6, nationality: 'Brasil' },
  'alex sandro': { position: 'DF', detailedRole: 'LAT', pitchRoleCode: 'LE', age: 35, squadNumber: 26, nationality: 'Brasil' },
  'emerson royal': { position: 'DF', detailedRole: 'LAT', pitchRoleCode: 'LD', age: 27, squadNumber: 22, nationality: 'Brasil' },
  'guillermo varela': { position: 'DF', detailedRole: 'LAT', pitchRoleCode: 'LD', age: 33, squadNumber: 2, nationality: 'Uruguai' },
  'everton araujo': { position: 'MF', detailedRole: 'VOL', pitchRoleCode: 'VOL', age: 23, squadNumber: 52, nationality: 'Brasil' },
  'evertton araujo': { position: 'MF', detailedRole: 'VOL', pitchRoleCode: 'VOL', age: 23, squadNumber: 52, nationality: 'Brasil' },
  'erick pulgar': { position: 'MF', detailedRole: 'VOL', pitchRoleCode: 'VOL', age: 32, squadNumber: 5, nationality: 'Chile' },
  'jorginho': { position: 'MF', detailedRole: 'VOL', pitchRoleCode: 'VOL', age: 34, squadNumber: 21, nationality: 'Itália' },
  'nicolas de la cruz': { position: 'MF', detailedRole: 'VOL', pitchRoleCode: 'VOL', age: 29, squadNumber: 18, nationality: 'Uruguai' },
  'saul niguez': { name: 'Saúl Ñíguez', position: 'MF', detailedRole: 'VOL', pitchRoleCode: 'VOL', age: 32, squadNumber: 8, nationality: 'Espanha' },
  'saul': { name: 'Saúl Ñíguez', position: 'MF', detailedRole: 'VOL', pitchRoleCode: 'VOL', age: 32, squadNumber: 8, nationality: 'Espanha' },
  'lucas paqueta': { position: 'MF', detailedRole: 'MEI', pitchRoleCode: 'MEI', age: 29, squadNumber: 11, nationality: 'Brasil' },
  'jorge carrascal': { position: 'MF', detailedRole: 'MEI', pitchRoleCode: 'MEI', age: 28, squadNumber: 15, nationality: 'Colômbia' },
  'giorgian de arrascaeta': { position: 'MF', detailedRole: 'MEI', pitchRoleCode: 'MEI', age: 32, squadNumber: 10, nationality: 'Uruguai' },
  'samuel lino': { position: 'FW', detailedRole: 'ATA', pitchRoleCode: 'PE', age: 26, squadNumber: 16, nationality: 'Brasil' },
  'gonzalo plata': { position: 'FW', detailedRole: 'ATA', pitchRoleCode: 'PD', age: 26, squadNumber: 19, nationality: 'Equador' },
  'luiz araujo': { position: 'FW', detailedRole: 'ATA', pitchRoleCode: 'PD', age: 30, squadNumber: 7, nationality: 'Brasil' },
  'anthony valencia': { position: 'FW', detailedRole: 'ATA', pitchRoleCode: 'PD', age: 23, squadNumber: 14, nationality: 'Equador' },
  'pedro': { position: 'FW', detailedRole: 'ATA', pitchRoleCode: 'CA', age: 29, squadNumber: 9, nationality: 'Brasil' },
  'joaquin freitas': { position: 'FW', detailedRole: 'ATA', pitchRoleCode: 'CA', age: 20, squadNumber: 30, nationality: 'Argentina' },
  'bruno henrique': { position: 'FW', detailedRole: 'ATA', pitchRoleCode: 'PE', age: 35, squadNumber: 27, nationality: 'Brasil' },
};
export const AI_OVERALL_CACHE_STORAGE_KEY = 'patofoot_ai_overalls_v1';

export interface ClubSectorRatings {
  overall: number;
  defense: number;
  midfield: number;
  attack: number;
  rawOverall: number;
  rawDefense: number;
  rawMidfield: number;
  rawAttack: number;
  deltaOverall: number;
  deltaDefense: number;
  deltaMidfield: number;
  deltaAttack: number;
  positionalPenaltyPoints?: number;
  wrongPositionCount?: number;
  adaptedCount?: number;
}

export interface ClubTargetSectorProfile {
  def: number;
  mei: number;
  ata: number;
}

/**
 * Perfis reais calibrados por setor (DEF, MEI, ATA) para clubes brasileiros e mundiais (Temporada 2026/27).
 * Escala realista alinhada a EA FC 26/27 & Opta Power Rankings:
 * - Série A: ~68 a 77 (média ~74.0)
 * - Série B: ~62 a 68 (média ~65.4)
 * - Série C: ~58 a 62 (média ~60.1)
 * - Série D: ~52 a 57 (média ~54.5)
 * - Estaduais: ~48 a 52
 */
export const REAL_CLUB_SECTOR_TARGETS: Record<string, ClubTargetSectorProfile> = {
  // === SÉRIE A (20 clubes — média ~74.0) ===
  pal: { def: 77, mei: 77, ata: 77 }, // OVR 77
  fla: { def: 77, mei: 80, ata: 79 }, // OVR 79 (maior da América do Sul)
  flu: { def: 75, mei: 75, ata: 76 }, // OVR 75
  cru: { def: 75, mei: 74, ata: 77 }, // OVR 75
  cor: { def: 74, mei: 75, ata: 76 }, // OVR 75
  san: { def: 75, mei: 75, ata: 76 }, // OVR 75
  bot: { def: 73, mei: 73, ata: 73 }, // OVR 73
  vas: { def: 73, mei: 73, ata: 74 }, // OVR 73
  cam: { def: 74, mei: 73, ata: 74 }, // OVR 74
  int: { def: 72, mei: 73, ata: 73 }, // OVR 73
  bah: { def: 73, mei: 74, ata: 74 }, // OVR 74
  sao: { def: 72, mei: 73, ata: 74 }, // OVR 73
  cap: { def: 73, mei: 73, ata: 75 }, // OVR 73
  gre: { def: 72, mei: 74, ata: 76 }, // OVR 73
  vit: { def: 71, mei: 72, ata: 72 }, // OVR 72
  cfc: { def: 72, mei: 71, ata: 72 }, // OVR 72
  mir: { def: 73, mei: 71, ata: 70 }, // OVR 72
  rbb: { def: 71, mei: 72, ata: 73 }, // OVR 72
  rem: { def: 70, mei: 71, ata: 65 }, // OVR 70
  cha: { def: 68, mei: 68, ata: 67 }, // OVR 68

  // === SÉRIE B (20 clubes — média ~65.4) ===
  for: { def: 67, mei: 67, ata: 69 }, // OVR 68
  cri: { def: 67, mei: 67, ata: 67 }, // OVR 67
  nov: { def: 65, mei: 67, ata: 71 }, // OVR 67
  juv: { def: 66, mei: 66, ata: 67 }, // OVR 66
  spo: { def: 65, mei: 67, ata: 69 }, // OVR 66
  acg: { def: 67, mei: 65, ata: 69 }, // OVR 66
  vil: { def: 65, mei: 66, ata: 69 }, // OVR 66
  sbe: { def: 66, mei: 66, ata: 66 }, // OVR 66
  ope: { def: 65, mei: 65, ata: 67 }, // OVR 66
  goi: { def: 65, mei: 63, ata: 67 }, // OVR 65
  cea: { def: 64, mei: 65, ata: 65 }, // OVR 65
  crb: { def: 64, mei: 65, ata: 68 }, // OVR 65
  cui: { def: 65, mei: 65, ata: 67 }, // OVR 65
  nau: { def: 63, mei: 64, ata: 64 }, // OVR 64
  ame: { def: 63, mei: 64, ata: 65 }, // OVR 64
  bsp: { def: 64, mei: 64, ata: 66 }, // OVR 64
  ath: { def: 64, mei: 64, ata: 65 }, // OVR 64
  ava: { def: 64, mei: 64, ata: 65 }, // OVR 64
  lon: { def: 64, mei: 62, ata: 63 }, // OVR 63
  pon: { def: 62, mei: 62, ata: 63 }, // OVR 62

  // === SÉRIE C (58 - 62 — média ~60.1) ===
  afe: { def: 62, mei: 62, ata: 62 },
  pay: { def: 61, mei: 62, ata: 62 },
  gua: { def: 61, mei: 61, ata: 62 },
  mga: { def: 61, mei: 61, ata: 61 },
  stc: { def: 61, mei: 61, ata: 62 },
  fig: { def: 60, mei: 61, ata: 61 },
  ama: { def: 60, mei: 61, ata: 61 },
  vre: { def: 60, mei: 60, ata: 61 },
  lim: { def: 60, mei: 60, ata: 60 },
  itu: { def: 60, mei: 60, ata: 60 },
  bru: { def: 60, mei: 59, ata: 60 },
  cax: { def: 60, mei: 60, ata: 59 },
  ypi: { def: 59, mei: 60, ata: 60 },
  bpb: { def: 59, mei: 59, ata: 60 },
  abc: { def: 59, mei: 59, ata: 60 },
  flo: { def: 59, mei: 59, ata: 59 },
  ana: { def: 59, mei: 58, ata: 59 },
  mar: { def: 59, mei: 59, ata: 58 },
  bar: { def: 58, mei: 59, ata: 59 },
  asa: { def: 58, mei: 59, ata: 59 },
  ube: { def: 58, mei: 58, ata: 59 },
  gam: { def: 58, mei: 58, ata: 59 },
  gtb: { def: 58, mei: 58, ata: 58 },
  nam: { def: 58, mei: 58, ata: 58 },

  // === SÉRIE D DESTAQUES (52 - 57 — média ~54.5) ===
  con: { def: 57, mei: 57, ata: 57 },
  ita: { def: 56, mei: 56, ata: 57 },
  ret: { def: 56, mei: 56, ata: 56 },
  csa: { def: 56, mei: 56, ata: 56 },
  arn: { def: 55, mei: 56, ata: 56 },
  sam: { def: 55, mei: 55, ata: 55 },
  fer: { def: 55, mei: 55, ata: 55 },
  por: { def: 54, mei: 55, ata: 55 },
  man: { def: 54, mei: 54, ata: 55 },
  trz: { def: 54, mei: 54, ata: 54 },
  sou: { def: 53, mei: 53, ata: 54 },
  cmp: { def: 53, mei: 53, ata: 53 },
  bsb: { def: 53, mei: 53, ata: 54 },

  ...SOUTH_AMERICA_SECTOR_TARGETS,
  ...EUROPE_SECTOR_TARGETS,
  ...WORLD_LEAGUES_SECTOR_TARGETS,
};

/**
 * Âncoras nominais extras para futebol sul-americano (nomes completos inequívocos;
 * nomes curtos/homônimos ficam em EA_FC_CLUB_PLAYER_RATINGS com chave clubId::nome).
 */
const REAL_PLAYER_OVERALL_REFERENCE: Record<string, number> = {
  'giorgian de arrascaeta': 84,
  'de arrascaeta': 84,
  'lucas paqueta': 79,
  'leo ortiz': 77,
  'agustin rossi': 78,
  'nicolas de la cruz': 76,
  'samuel lino': 78,
  'leo pereira': 76,
  'alex sandro': 76,
  'luiz araujo': 77,
  'gonzalo plata': 76,
  'emerson royal': 76,
  'ayrton lucas': 74,
  'jorge carrascal': 78,
  'guillermo varela': 76,
  'erick pulgar': 77,
  'fabricio bruno': 79,
  'everton cebolinha': 77,
  'gustavo gomez': 80,
  'jhon arias': 80,
  'andreas pereira': 80,
  'vitor roque': 81,
  'joaquin piquerez': 79,
  'alexander barboza': 78,
  'marlon freitas': 78,
  'flaco lopez': 79,
  'carlos miguel': 79,
  'felipe anderson': 77,
  'ramon sosa': 78,
  'agustin giay': 77,
  'raphael veiga': 78,
  'anibal moreno': 78,
  'memphis depay': 80,
  'rodrigo garro': 79,
  'yuri alberto': 79,
  'hugo souza': 78,
  'breno bidon': 77,
  'lucas moura': 79,
  'jonathan calleri': 78,
  'robert arboleda': 78,
  'pablo maia': 77,
  'neymar': 82,
  'neymar jr': 82,
  'gabriel brazao': 78,
  'guilherme arana': 79,
  'gustavo scarpa': 78,
  'junior alonso': 78,
  'kaio jorge': 79,
  'alan patrick': 79,
  'rafael borre': 78,
  'enner valencia': 77,
  'sergio rochet': 78,
  'martin braithwaite': 77,
  'franco cristaldo': 77,
  'mathias villasanti': 78,
  'thiago silva': 80,
  'german cano': 77,
  'ph ganso': 76,
  'pablo vegetti': 78,
  'philippe coutinho': 77,
  'leo jardim': 78,
  'lucas piton': 77,
  'everton ribeiro': 77,
  'jean lucas': 77,
  'edinson cavani': 78,
  'miguel merentiel': 78,
  'leandro paredes': 80,
  'franco armani': 78,
  'german pezzella': 78,
  'marcos acuna': 79,
  'thiago almada': 80,
};

function normalizePlayerLookupKey(name: string): string {
  return (name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .trim();
}

function deterministicHash(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

export function getCachedAiOverallMap(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(AI_OVERALL_CACHE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed as Record<string, number>;
    }
  } catch {
    // ignore storage errors
  }
  return {};
}

export function saveCachedAiOverallMap(entries: Record<string, number>): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = getCachedAiOverallMap();
    const merged = { ...existing, ...entries };
    window.localStorage.setItem(AI_OVERALL_CACHE_STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // ignore storage errors
  }
}

export function makeAiOverallLookupKey(clubId: string, playerName: string): string {
  return `${clubId.toLowerCase()}::${normalizePlayerLookupKey(playerName)}`;
}

/**
 * Retorna a faixa-alvo realista de setores (DEF, MEI, ATA) de um clube,
 * levando em conta sua divisão, reputação e identidade histórica.
 */
export function getBaselineClubSectorTarget(
  club: Pick<Club, 'id' | 'division' | 'reputation' | 'europeanLeagueId' | 'southAmericanLeagueId' | 'worldLeagueId'> &
    Partial<Pick<Club, 'name' | 'shortName' | 'country'>>
): ClubTargetSectorProfile {
  const sofifaClub = resolveSofifaFc27ClubRating(club.id);
  if (sofifaClub) {
    return {
      def: sofifaClub.defense,
      mei: sofifaClub.midfield,
      ata: sofifaClub.attack,
    };
  }

  const clubElo = resolveClubEloOverall({
    id: club.id,
    name: club.name || club.id,
    shortName: club.shortName || club.name || club.id,
    division: club.division,
    reputation: club.reputation,
    country: club.country,
    europeanLeagueId: club.europeanLeagueId,
    southAmericanLeagueId: club.southAmericanLeagueId,
    worldLeagueId: club.worldLeagueId,
  });

  const known = REAL_CLUB_SECTOR_TARGETS[club.id];
  if (known) {
    // Preserva o perfil relativo DEF/MEI/ATA do clube e desloca a média para bater exatamente com o ClubElo
    const knownAvg = known.def * 0.34 + known.mei * 0.33 + known.ata * 0.33;
    const shift = clubElo.overall - knownAvg;
    const clampSector = (v: number) => Math.max(41, Math.min(96, Math.round(v)));
    return {
      def: clampSector(known.def + shift),
      mei: clampSector(known.mei + shift),
      ata: clampSector(known.ata + shift),
    };
  }

  const h = deterministicHash(club.id);
  const defBias = (h % 3) - 1;
  const meiBias = ((h >> 3) % 3) - 1;
  const ataBias = ((h >> 6) % 3) - 1;
  const base = clubElo.overall;

  return {
    def: Math.max(41, Math.min(96, base + defBias)),
    mei: Math.max(41, Math.min(96, base + meiBias)),
    ata: Math.max(41, Math.min(96, base + ataBias)),
  };
}

/**
 * Recalcula valor de mercado e salário mensal de forma contínua e coerente com Overall,
 * idade e prateleira econômica da divisão (evitando folha inflada na Série D / Estadual / Série C).
 */
export interface PlayerMarketValueContext {
  potential?: number | null;
  detailedRole?: string | null;
  position?: string | null;
  contractYears?: number | null;
  contractMonths?: number | null;
}

function getAgeMarketValueMultiplier(age: number): number {
  if (age <= 20) return 1.35;
  if (age <= 24) return 1.25; // Pico financeiro de revenda
  if (age <= 27) return 1.10;
  if (age <= 29) return 0.95;
  if (age <= 31) return 0.72;
  if (age <= 33) return 0.48;
  return 0.25;
}

function getPotentialGapMultiplier(overall: number, potential?: number | null): number {
  if (potential === undefined || potential === null || Number.isNaN(potential)) return 1.0;
  const gap = Math.round(potential) - Math.round(overall);
  if (gap >= 12) return 1.45;
  if (gap >= 8) return 1.28;
  if (gap >= 4) return 1.12;
  if (gap >= 1) return 1.03;
  return 1.0;
}

function getPositionMarketValueMultiplier(
  detailedRole?: string | null,
  position?: string | null
): number {
  const code = (detailedRole || position || '').toUpperCase().trim();
  if (code === 'ATA' || code === 'CA' || code === 'SA' || code === 'PE' || code === 'PD') {
    return 1.18;
  }
  if (code === 'MEI' || code === 'MC' || code === 'ME' || code === 'MD' || code === 'MEIA') {
    return 1.10;
  }
  if (code === 'VOL') {
    return 1.0;
  }
  if (code === 'LAT' || code === 'LD' || code === 'LE' || code === 'ALA') {
    return 0.95;
  }
  if (code === 'ZAG' || code === 'DEF') {
    return 0.92;
  }
  if (code === 'GOL' || code === 'G') {
    return 0.80;
  }
  return 1.0;
}

function getLeagueStrengthMultiplier(tierId?: EconomyTierId): number {
  if (!tierId) return 1.0;
  if (tierId === 'EU_TOP5') return 1.35; // Elite europeia Top 5
  if (
    tierId === 'BR_A' ||
    tierId === 'SA_TOP' ||
    tierId === 'WL_ELITE' ||
    tierId === 'EU_2'
  ) {
    return 1.0; // Ligas intermediárias fortes (Brasil A, Portugal, Holanda, MLS, Arábia Saudita)
  }
  if (
    tierId === 'BR_B' ||
    tierId === 'EU_3' ||
    tierId === 'SA_MID' ||
    tierId === 'WL_HIGH'
  ) {
    return 0.65; // Segundas divisões fortes / ligas sul-americanas médias
  }
  return 0.35; // Divisões inferiores / mercados menores
}

function getContractRemainingMultiplier(
  contractYears?: number | null,
  contractMonths?: number | null
): number {
  const totalMonths =
    contractMonths !== undefined && contractMonths !== null && !Number.isNaN(contractMonths)
      ? contractMonths
      : contractYears !== undefined && contractYears !== null && !Number.isNaN(contractYears)
      ? contractYears * 12
      : null;
  if (totalMonths === null) return 1.0;
  if (totalMonths <= 6) return 0.55;
  if (totalMonths <= 12) return 0.78;
  if (totalMonths <= 24) return 0.95;
  if (totalMonths <= 36) return 1.05;
  return 1.15;
}

function roundMarketValueByTier(raw: number): number {
  if (raw <= 50_000) return 50_000;
  if (raw < 1_000_000) {
    return Math.max(50_000, Math.round(raw / 50_000) * 50_000);
  }
  if (raw <= 20_000_000) {
    return Math.round(raw / 250_000) * 250_000;
  }
  return Math.round(raw / 1_000_000) * 1_000_000;
}

/**
 * Deterministic football market valuation engine (R$):
 * valor_base = round(150000 * (1.225 ^ (OVR - 55)), -4)
 * multiplied by Age, Potential GAP, Position, League Strength, and Remaining Contract,
 * then rounded cleanly by tier (50k / 250k / 1M) with a R$ 50.000 floor.
 */
export function computeDeterministicMarketValue(params: {
  overall: number;
  age: number;
  division?: Division;
  clubContext?: {
    id?: string;
    division?: Division;
    reputation?: number;
    country?: string;
    europeanLeagueId?: Club['europeanLeagueId'];
    southAmericanLeagueId?: Club['southAmericanLeagueId'];
    worldLeagueId?: Club['worldLeagueId'];
  };
  potential?: number | null;
  detailedRole?: string | null;
  position?: string | null;
  contractYears?: number | null;
  contractMonths?: number | null;
}): number {
  const clampedOvr = Math.max(46, Math.min(94, Math.round(params.overall)));
  const valorBase = Math.round((150_000 * Math.pow(1.225, clampedOvr - 55)) / 10_000) * 10_000;

  const hasLeagueInfo = Boolean(params.clubContext || params.division);
  const resolvedTierId = hasLeagueInfo
    ? getClubEconomyProfile({
        ...(params.clubContext || {}),
        division: params.clubContext?.division || params.division,
      }).tierId
    : undefined;

  const ageMult = getAgeMarketValueMultiplier(params.age);
  const potMult = getPotentialGapMultiplier(clampedOvr, params.potential);
  const posMult = getPositionMarketValueMultiplier(params.detailedRole, params.position);
  const leagueMult = getLeagueStrengthMultiplier(resolvedTierId);
  const contractMult = getContractRemainingMultiplier(
    params.contractYears,
    params.contractMonths
  );

  const rawValue = valorBase * ageMult * potMult * posMult * leagueMult * contractMult;
  return roundMarketValueByTier(rawValue);
}

export function recalculatePlayerEconomics(
  overall: number,
  age: number,
  division?: Division,
  clubContext?: {
    id?: string;
    division?: Division;
    reputation?: number;
    country?: string;
    europeanLeagueId?: Club['europeanLeagueId'];
    southAmericanLeagueId?: Club['southAmericanLeagueId'];
    worldLeagueId?: Club['worldLeagueId'];
  },
  playerContext?: PlayerMarketValueContext
): { marketValue: number; wage: number } {
  const clampedOvr = Math.max(46, Math.min(94, Math.round(overall)));
  const ageWageFactor =
    age <= 20 ? 0.8 : age <= 24 ? 0.95 : age <= 30 ? 1.08 : age <= 33 ? 0.95 : 0.78;

  const resolvedDiv = clubContext?.division || division;
  const resolvedTier = clubContext
    ? getClubEconomyProfile({ ...clubContext, division: resolvedDiv })
    : getClubEconomyProfile({ division: resolvedDiv });

  const marketValue = computeDeterministicMarketValue({
    overall: clampedOvr,
    age,
    division,
    clubContext,
    potential: playerContext?.potential,
    detailedRole: playerContext?.detailedRole,
    position: playerContext?.position,
    contractYears: playerContext?.contractYears,
    contractMonths: playerContext?.contractMonths,
  });

  const defaultRepByTier: Record<EconomyTierId, number> = {
    EST: 1,
    BR_D: 2,
    BR_C: 2,
    EU_4: 2,
    TIER_LOWER_PRO: 2,
    BR_B: 3,
    EU_3: 3,
    SA_MID: 3,
    SA_TOP: 4,
    WL_HIGH: 3,
    EU_2: 3,
    BR_A: 4,
    EU_TOP5: 5,
    WL_ELITE: 4,
  };
  const resolvedRep = Math.max(
    1,
    Math.min(5, clubContext?.reputation ?? defaultRepByTier[resolvedTier.tierId] ?? 3)
  );
  const repWageFactor =
    resolvedRep <= 1
      ? 0.85
      : resolvedRep === 2
      ? 0.94
      : resolvedRep === 3
      ? 1.02
      : resolvedRep === 4
      ? 1.1
      : 1.18;

  const rawWage =
    1_150 *
    Math.pow(1.158, Math.max(0, clampedOvr - 45)) *
    ageWageFactor *
    resolvedTier.playerWageScale *
    repWageFactor;
  const wageStep = rawWage < 6_000 ? 200 : rawWage < 20_000 ? 500 : 1_000;
  const wage = Math.min(
    2_200_000,
    Math.max(
      resolvedTier.playerWageFloor,
      Math.round(rawWage / wageStep) * wageStep
    )
  );

  return { marketValue, wage };
}

export function computeRealisticPotential(overall: number, age: number, division?: Division): number {
  const cap = division === 'EST' ? 76 : division === 'D' ? 79 : division === 'C' ? 83 : 94;
  if (age <= 19) return Math.min(cap, overall + 9);
  if (age <= 22) return Math.min(cap, overall + 6);
  if (age <= 25) return Math.min(cap, overall + 4);
  if (age <= 28) return Math.min(cap, overall + 2);
  return overall;
}

function getPlayerSectorBucket(player: Player): 'DEF' | 'MEI' | 'ATA' {
  if (player.detailedRole === 'GOL' || player.detailedRole === 'ZAG' || player.detailedRole === 'LAT') {
    return 'DEF';
  }
  if (player.detailedRole === 'VOL' || player.detailedRole === 'MEI') {
    return 'MEI';
  }
  if (player.detailedRole === 'ATA') {
    return 'ATA';
  }
  if (player.position === 'GK' || player.position === 'DF') return 'DEF';
  if (player.position === 'MF') return 'MEI';
  return 'ATA';
}

function getMoraleBonus(morale?: Morale): number {
  switch (morale) {
    case 'Excelente':
      return 1.0;
    case 'Boa':
      return 0.4;
    case 'Baixa':
      return -0.8;
    case 'Péssima':
      return -1.6;
    default:
      return 0;
  }
}

/**
 * Calcula os níveis reais de Defesa (DEF), Meio (MEI), Ataque (ATA) e Geral (OVR) de um clube.
 * - `matchReady: false` (padrão para telas de elenco, explorador e seleção): mede a força estrutural dos 11 titulares.
 * - `matchReady: true` (usado na simulação de jogo): pondera condição física e moral atuais dos titulares!
 */
export function getClubSectorRatings(
  club: Club,
  options?: { matchReady?: boolean }
): ClubSectorRatings {
  const matchReady = Boolean(options?.matchReady);
  const squad = club.squad || [];
  if (squad.length === 0) {
    return {
      overall: 55,
      defense: 55,
      midfield: 55,
      attack: 55,
      rawOverall: 55,
      rawDefense: 55,
      rawMidfield: 55,
      rawAttack: 55,
      deltaOverall: 0,
      deltaDefense: 0,
      deltaMidfield: 0,
      deltaAttack: 0,
    };
  }

  const starters = squad.filter((p) => p.isStarter);
  const usingStarterLineup = starters.length >= 8;
  const activePool = usingStarterLineup
    ? starters
    : [...squad].sort((a, b) => b.overall - a.overall).slice(0, Math.min(11, squad.length));

  const tacticalReport = usingStarterLineup ? resolveClubLineupTacticalReport(club) : null;

  const getPlayerFit = (p: Player): PlayerSlotFitEvaluation | null => {
    if (!tacticalReport) return null;
    return tacticalReport.assignmentByPlayerId.get(p.id)?.fit || null;
  };

  const effectiveRating = (p: Player): number => {
    const fit = getPlayerFit(p);
    const tacticalBaseOverall = fit ? fit.effectiveOverall : p.overall;
    if (!matchReady) return tacticalBaseOverall;
    const condFactor = 0.86 + (Math.max(30, Math.min(100, p.condition ?? 100)) / 100) * 0.14;
    return tacticalBaseOverall * condFactor + getMoraleBonus(p.morale);
  };

  let defWeightedSum = 0;
  let defWeightTotal = 0;
  let meiWeightedSum = 0;
  let meiWeightTotal = 0;
  let ataWeightedSum = 0;
  let ataWeightTotal = 0;

  activePool.forEach((p) => {
    const fit = getPlayerFit(p);
    const val = effectiveRating(p);
    const activeRole = fit ? fit.assignedRole : p.detailedRole;
    const bucket = fit ? getSectorBucketFromRole(activeRole) : getPlayerSectorBucket(p);
    if (bucket === 'DEF') {
      const w = activeRole === 'GOL' ? 1.25 : activeRole === 'ZAG' ? 1.1 : 0.95;
      defWeightedSum += val * w;
      defWeightTotal += w;
    } else if (bucket === 'MEI') {
      const w = activeRole === 'MEI' ? 1.08 : 1.0;
      meiWeightedSum += val * w;
      meiWeightTotal += w;
    } else {
      const w = 1.12;
      ataWeightedSum += val * w;
      ataWeightTotal += w;
    }
  });

  // Fallback caso uma escalação improvisada não tenha alguém em um setor
  const avgAll =
    activePool.reduce((acc, p) => acc + effectiveRating(p), 0) / Math.max(1, activePool.length);

  const rawDefense = defWeightTotal > 0 ? defWeightedSum / defWeightTotal : avgAll - 3;
  const rawMidfield = meiWeightTotal > 0 ? meiWeightedSum / meiWeightTotal : avgAll - 3;
  const rawAttack = ataWeightTotal > 0 ? ataWeightedSum / ataWeightTotal : avgAll - 3;
  const rawOverall = rawDefense * 0.34 + rawMidfield * 0.33 + rawAttack * 0.33;

  const defense = Math.round(rawDefense);
  const midfield = Math.round(rawMidfield);
  const attack = Math.round(rawAttack);
  const overall = Math.round(rawOverall);

  const baseline = club.seasonStartSectorRatings;

  return {
    overall,
    defense,
    midfield,
    attack,
    rawOverall,
    rawDefense,
    rawMidfield,
    rawAttack,
    deltaOverall: baseline ? overall - baseline.overall : 0,
    deltaDefense: baseline ? defense - baseline.defense : 0,
    deltaMidfield: baseline ? midfield - baseline.midfield : 0,
    deltaAttack: baseline ? attack - baseline.attack : 0,
    positionalPenaltyPoints: tacticalReport?.totalPenaltyPoints ?? 0,
    wrongPositionCount: tacticalReport
      ? tacticalReport.wrongPositionCount + tacticalReport.criticalCount
      : 0,
    adaptedCount: tacticalReport?.adaptedCount ?? 0,
  };
}

function getDivisionOverallBounds(club: Club, clubEloTarget?: number): { minDiv: number; maxDiv: number } {
  // Garante margem suficiente acima/abaixo da meta do ClubElo para preservar hierarquia interna do elenco
  let baseBounds: { minDiv: number; maxDiv: number };
  if (club.division === 'EU') {
    if (club.id.startsWith('eu_eng5_')) baseBounds = { minDiv: 52, maxDiv: 74 };
    else if (
      club.id.startsWith('eu_esp3_') ||
      club.id.startsWith('eu_ita3_') ||
      club.id.startsWith('eu_fra3_') ||
      club.id.startsWith('eu_ger3_')
    ) {
      baseBounds = { minDiv: 58, maxDiv: 80 };
    } else if (
      club.id.startsWith('eu_por2_') ||
      club.id.startsWith('eu_ned2_') ||
      club.id.startsWith('eu_bel2_') ||
      club.id.startsWith('eu_tur2_') ||
      club.id.startsWith('eu_gre2_') ||
      club.id.startsWith('eu_nor2_') ||
      club.id.startsWith('eu_den2_') ||
      club.id.startsWith('eu_sui2_') ||
      club.id.startsWith('eu_swe2_') ||
      club.id.startsWith('eu_sco2_') ||
      club.europeanLeagueId === 'por_liga2' ||
      club.europeanLeagueId === 'ned_eerste' ||
      club.europeanLeagueId === 'bel_challenger_pro'
    ) {
      baseBounds = { minDiv: 56, maxDiv: 78 };
    } else if (club.europeanLeagueId === 'eng_league_two') baseBounds = { minDiv: 57, maxDiv: 76 };
    else if (club.europeanLeagueId === 'eng_league_one') baseBounds = { minDiv: 60, maxDiv: 80 };
    else if (club.europeanLeagueId === 'eng_championship') baseBounds = { minDiv: 63, maxDiv: 85 };
    else if (
      club.europeanLeagueId === 'ger_bundesliga2' ||
      club.europeanLeagueId === 'fra_ligue2' ||
      club.europeanLeagueId === 'esp_laliga2' ||
      club.europeanLeagueId === 'ita_serie_b'
    ) {
      baseBounds = { minDiv: 62, maxDiv: 85 };
    } else if (
      club.europeanLeagueId === 'eng_premier' ||
      club.europeanLeagueId === 'esp_laliga' ||
      club.europeanLeagueId === 'ita_serie_a' ||
      club.europeanLeagueId === 'ger_bundesliga' ||
      club.europeanLeagueId === 'fra_ligue1'
    ) {
      baseBounds = { minDiv: 68, maxDiv: 97 };
    } else {
      baseBounds = { minDiv: 56, maxDiv: 92 };
    }
  } else if (club.division === 'WL') {
    baseBounds = { minDiv: 40, maxDiv: 88 };
  } else if (club.division === 'A') {
    baseBounds = { minDiv: 66, maxDiv: 91 };
  } else if (club.division === 'B') {
    baseBounds = { minDiv: 60, maxDiv: 85 };
  } else if (club.division === 'C') {
    baseBounds = { minDiv: 56, maxDiv: 79 };
  } else if (club.division === 'D') {
    baseBounds = { minDiv: 52, maxDiv: 74 };
  } else if (club.division === 'EST') {
    baseBounds = { minDiv: 46, maxDiv: 68 };
  } else {
    // SA
    if (club.id.startsWith('sa_arg2_')) baseBounds = { minDiv: 58, maxDiv: 82 };
    else if (club.id.startsWith('sa_bol2_')) baseBounds = { minDiv: 52, maxDiv: 74 };
    else if (club.id.startsWith('sa_chi2_')) baseBounds = { minDiv: 56, maxDiv: 78 };
    else if (club.id.startsWith('sa_col2_')) baseBounds = { minDiv: 56, maxDiv: 78 };
    else if (club.id.startsWith('sa_equ2_')) baseBounds = { minDiv: 54, maxDiv: 76 };
    else if (club.id.startsWith('sa_par2_')) baseBounds = { minDiv: 54, maxDiv: 76 };
    else if (club.id.startsWith('sa_per2_')) baseBounds = { minDiv: 54, maxDiv: 76 };
    else if (club.id.startsWith('sa_uru2_')) baseBounds = { minDiv: 54, maxDiv: 76 };
    else if (club.id.startsWith('sa_ven2_')) baseBounds = { minDiv: 52, maxDiv: 74 };
    else baseBounds = { minDiv: 58, maxDiv: 89 };
  }

  if (typeof clubEloTarget === 'number') {
    return {
      minDiv: Math.min(baseBounds.minDiv, Math.max(36, clubEloTarget - 10)),
      maxDiv: Math.max(baseBounds.maxDiv, Math.min(97, clubEloTarget + 7)),
    };
  }
  return baseBounds;
}

/**
 * Calibra o elenco de um clube para refletir fielmente a hierarquia das ligas e divisões
 * (padrão EA FC 26/27 + Opta Power Rankings), mantendo âncoras individuais de estrelas,
 * corrigindo inflações artificiais de reservas/jogadores secundários e ajustando DEF/MEI/ATA.
 */
export function calibrateClubSquadRealism(
  club: Club,
  aiCacheOverride?: Record<string, number>,
  options?: { preserveUserProgress?: boolean; userClubId?: string }
): Club {
  const aiMap = aiCacheOverride ?? getCachedAiOverallMap();
  const target = getBaselineClubSectorTarget(club);
  const clubEloAvg = Math.round(target.def * 0.34 + target.mei * 0.33 + target.ata * 0.33);
  const { minDiv, maxDiv } = getDivisionOverallBounds(club, clubEloAvg);
  const isUserClubForMigration = Boolean(options?.userClubId && club.id === options.userClubId);
  const preserveUserProgress =
    Boolean(options?.preserveUserProgress) && (!options?.userClubId || isUserClubForMigration);

  const canApplySaBrazilRef =
    club.division === 'A' || club.division === 'B' || club.division === 'SA';

  const isLowerDivisionClub =
    club.division === 'EST' ||
    club.division === 'D' ||
    club.division === 'C' ||
    club.id.startsWith('sa_arg2_') ||
    club.id.startsWith('sa_chi2_') ||
    club.id.startsWith('sa_col2_') ||
    club.id.startsWith('sa_equ2_') ||
    club.id.startsWith('sa_par2_') ||
    club.id.startsWith('sa_per2_') ||
    club.id.startsWith('sa_uru2_') ||
    club.id.startsWith('sa_ven2_') ||
    club.worldLeagueId === 'can_cpl' ||
    club.worldLeagueId === 'crc_primera' ||
    club.worldLeagueId === 'jam_premier' ||
    club.worldLeagueId === 'hon_liga' ||
    club.worldLeagueId === 'pan_lpf' ||
    club.worldLeagueId === 'slv_primera' ||
    club.worldLeagueId === 'gua_liga' ||
    club.worldLeagueId === 'concacaf_especial' ||
    club.europeanLeagueId === 'eng_league_two' ||
    club.europeanLeagueId === 'eng_league_one' ||
    club.id.startsWith('eu_eng5_') ||
    club.id.startsWith('eu_esp3_') ||
    club.id.startsWith('eu_ita3_') ||
    club.id.startsWith('eu_fra3_') ||
    club.id.startsWith('eu_ger3_') ||
    club.id.startsWith('eu_por2_') ||
    club.id.startsWith('eu_ned2_') ||
    club.id.startsWith('eu_bel2_') ||
    club.id.startsWith('eu_tur2_') ||
    club.id.startsWith('eu_gre2_') ||
    club.id.startsWith('eu_nor2_') ||
    club.id.startsWith('eu_den2_') ||
    club.id.startsWith('eu_sui2_') ||
    club.id.startsWith('eu_swe2_') ||
    club.id.startsWith('eu_sco2_');

  // Pass 1: Resolve âncoras explícitas (cache IA > catálogo por clube EA FC > catálogo global EA FC > ref Brasil/SA)
  // e sanitiza discrepâncias gritantes de jogadores não ancorados antes da normalização por setor.
  const pass1 = club.squad.map((rawPlayer) => {
    const rawNormName = normalizePlayerLookupKey(rawPlayer.name);
    const flaMeta = club.id === 'fla' ? FLAMENGO_OFFICIAL_PLAYER_META[rawNormName] : undefined;
    const isGenericGenerated =
      rawPlayer.id.startsWith(`${club.id}_gen_`) ||
      rawPlayer.id.startsWith(`${club.id}_depth_`) ||
      rawPlayer.id.startsWith(`${club.id}_p_`) ||
      rawPlayer.id.startsWith('regen_');

    const exactPos =
      !flaMeta && !isGenericGenerated
        ? lookupExactPlayerPosition(rawPlayer.name, rawPlayer.detailedRole)
        : null;

    const player: Player = flaMeta
      ? {
          ...rawPlayer,
          name: flaMeta.name ?? rawPlayer.name,
          position: flaMeta.position,
          detailedRole: flaMeta.detailedRole,
          pitchRoleCode: flaMeta.pitchRoleCode ?? rawPlayer.pitchRoleCode,
          age: flaMeta.age ?? rawPlayer.age,
          squadNumber: flaMeta.squadNumber ?? rawPlayer.squadNumber,
          nationality: flaMeta.nationality ?? rawPlayer.nationality,
        }
      : exactPos
      ? {
          ...rawPlayer,
          position: exactPos.position,
          detailedRole: exactPos.detailedRole,
          pitchRoleCode: exactPos.code,
          preferredFoot: exactPos.preferredFoot ?? rawPlayer.preferredFoot,
        }
      : rawPlayer;
    const aiKey = makeAiOverallLookupKey(club.id, player.name);
    const normName = normalizePlayerLookupKey(player.name);

    const sofifaFc27Player = !isGenericGenerated
      ? resolveSofifaFc27PlayerRating(club.id, player.name, player.age, player.overall)
      : null;

    const cachedAiOvr = aiMap[aiKey];
    const clubCatalogOvr = !isGenericGenerated ? EA_FC_CLUB_PLAYER_RATINGS[aiKey] : undefined;

    const rawGlobalOvr =
      !isGenericGenerated && !isLowerDivisionClub
        ? EA_FC_GLOBAL_PLAYER_RATINGS[normName]
        : undefined;
    const globalCatalogOvr =
      typeof rawGlobalOvr === 'number' &&
      player.overall >= 71 &&
      rawGlobalOvr - player.overall <= 13
        ? rawGlobalOvr
        : undefined;

    const rawSaRefOvr =
      !isGenericGenerated && canApplySaBrazilRef
        ? club.id === 'fla' && normName === 'erick'
          ? 77
          : club.id === 'pal' && normName === 'emiliano martinez'
          ? 76
          : REAL_PLAYER_OVERALL_REFERENCE[normName]
        : undefined;
    const saRefOvr =
      typeof rawSaRefOvr === 'number' &&
      player.overall >= 69 &&
      rawSaRefOvr - player.overall <= 12
        ? rawSaRefOvr
        : undefined;

    const bucket = getPlayerSectorBucket(player);
    const sectorTarget =
      bucket === 'DEF' ? target.def : bucket === 'MEI' ? target.mei : target.ata;

    let anchorOvr: number | undefined;
    if (sofifaFc27Player) {
      anchorOvr = sofifaFc27Player.overall;
    } else if (typeof clubCatalogOvr === 'number') {
      anchorOvr = clubCatalogOvr;
    } else if (typeof cachedAiOvr === 'number' && cachedAiOvr >= 45 && cachedAiOvr <= 95) {
      anchorOvr = Math.round(cachedAiOvr);
    } else if (typeof globalCatalogOvr === 'number') {
      anchorOvr = globalCatalogOvr;
    } else if (typeof saRefOvr === 'number') {
      anchorOvr = saRefOvr;
    }

    let baseOvr = player.overall;
    if (typeof anchorOvr === 'number') {
      baseOvr = anchorOvr;
    } else if (isGenericGenerated) {
      const seed = deterministicHash(`${club.id}_${player.id}_${player.name}`);
      const spread = (seed % 5) - 2; // -2 a +2
      const roleBias = player.isStarter ? 1 : player.isSubstitute ? -2 : -5;
      baseOvr = sectorTarget + roleBias + spread;
    } else {
      // Jogador real sem entrada individual explícita: evita extremos irreais em relação ao nível do clube
      const maxNonAnchor = Math.min(maxDiv, sectorTarget + (player.isStarter ? 4 : player.isSubstitute ? 1 : -1));
      const minNonAnchor = Math.max(minDiv, sectorTarget - (player.isStarter ? 6 : player.isSubstitute ? 8 : 11));
      baseOvr = Math.max(minNonAnchor, Math.min(maxNonAnchor, player.overall));
    }

    return {
      player,
      bucket,
      sectorTarget,
      baseOvr,
      isAnchored: typeof anchorOvr === 'number',
      isSofifaLocked: Boolean(sofifaFc27Player),
      sofifaPotential: sofifaFc27Player?.potential,
    };
  });

  // Pass 2: Alinhamento fino dos setores (DEF, MEI, ATA) dos titulares ao perfil do clube,
  // deslocando apenas jogadores não ancorados para que times sem estrelas catalogadas também fiquem no nível real.
  const activeIndices = new Set<number>();
  const starterIndices = pass1
    .map((entry, idx) => ({ idx, isStarter: entry.player.isStarter, ovr: entry.baseOvr }))
    .filter((x) => x.isStarter)
    .map((x) => x.idx);

  if (starterIndices.length >= 8) {
    starterIndices.forEach((i) => activeIndices.add(i));
  } else {
    [...pass1]
      .map((entry, idx) => ({ idx, ovr: entry.baseOvr }))
      .sort((a, b) => b.ovr - a.ovr)
      .slice(0, Math.min(11, pass1.length))
      .forEach((x) => activeIndices.add(x.idx));
  }

  const sectorShiftByBucket: Record<'DEF' | 'MEI' | 'ATA', number> = {
    DEF: 0,
    MEI: 0,
    ATA: 0,
  };

  (['DEF', 'MEI', 'ATA'] as const).forEach((bucketKey) => {
    const bucketActive = pass1.filter((entry, idx) => activeIndices.has(idx) && entry.bucket === bucketKey);
    if (bucketActive.length === 0) return;

    const bucketTarget =
      bucketKey === 'DEF' ? target.def : bucketKey === 'MEI' ? target.mei : target.ata;

    const unanchoredCount = bucketActive.filter((e) => !e.isAnchored).length;
    if (unanchoredCount === 0) return;

    const curSum = bucketActive.reduce((s, e) => s + e.baseOvr, 0);
    const desiredSum = bucketTarget * bucketActive.length;
    const rawShiftPerUnanchored = (desiredSum - curSum) / unanchoredCount;
    sectorShiftByBucket[bucketKey] = Math.max(-9, Math.min(9, Math.round(rawShiftPerUnanchored)));
  });

  const calibratedSquad = pass1.map((entry, idx) => {
    const { player, bucket, sectorTarget, baseOvr, isAnchored, sofifaPotential } = entry;
    let newOverall = baseOvr;

    if (!isAnchored) {
      const shift = sectorShiftByBucket[bucket];
      // Reservas absorvem 75% do deslocamento para preservar hierarquia natural titular > banco > reserva
      const appliedShift = activeIndices.has(idx) ? shift : Math.round(shift * 0.75);
      newOverall = baseOvr + appliedShift;
      const nonAnchorUpperCap = Math.min(
        maxDiv,
        sectorTarget + (player.isStarter ? 4 : player.isSubstitute ? 1 : -1)
      );
      newOverall = Math.min(nonAnchorUpperCap, newOverall);
    }

    if (preserveUserProgress && (player.evolutionsCount ?? 0) !== 0) {
      const earnedDelta = Math.max(-2, Math.min(3, player.evolutionsCount ?? 0));
      newOverall += earnedDelta;
    }

    const effectiveMaxDiv = isAnchored ? Math.max(maxDiv, baseOvr) : maxDiv;
    newOverall = Math.max(minDiv, Math.min(effectiveMaxDiv, Math.round(newOverall)));

    const potential =
      typeof sofifaPotential === 'number'
        ? Math.max(newOverall, sofifaPotential)
        : Math.max(newOverall, computeRealisticPotential(newOverall, player.age, club.division));
    const econ = recalculatePlayerEconomics(newOverall, player.age, club.division, club, {
      potential,
      detailedRole: player.detailedRole,
      position: player.position,
      contractYears: player.contractYears,
    });

    return {
      ...player,
      overall: newOverall,
      seasonStartOverall: newOverall,
      potential,
      marketValue: econ.marketValue,
      wage: econ.wage,
      regressionProgress: preserveUserProgress ? (player.regressionProgress ?? 0) : 0,
      trainingProgress: preserveUserProgress ? (player.trainingProgress ?? 0) : 0,
      evolutionsCount: preserveUserProgress ? (player.evolutionsCount ?? 0) : 0,
    };
  });

  const sofifaLockedIndices = new Set<number>();
  pass1.forEach((entry, idx) => {
    if (entry.isSofifaLocked) sofifaLockedIndices.add(idx);
  });

  // Pass 3 (Global FC27 / ClubElo Alignment): Ajusta jogadores não travados pelo snapshot SoFIFA FC27
  // para que o OVR por setor bata com a meta do clube sem distorcer estrelas oficiais (ex: Pedri 90, Yamal 90, Mbappé 91).
  {
    const shiftByBucket: Record<'DEF' | 'MEI' | 'ATA', number> = {
      DEF: 0,
      MEI: 0,
      ATA: 0,
    };
    (['DEF', 'MEI', 'ATA'] as const).forEach((bucketKey) => {
      const activePlayers = calibratedSquad
        .map((p, idx) => ({ p, idx }))
        .filter(({ p, idx }) => activeIndices.has(idx) && getPlayerSectorBucket(p) === bucketKey);
      if (activePlayers.length === 0) return;
      const unlockedCount = activePlayers.filter(({ idx }) => !sofifaLockedIndices.has(idx)).length;
      if (unlockedCount === 0) return;
      const bucketTarget =
        bucketKey === 'DEF' ? target.def : bucketKey === 'MEI' ? target.mei : target.ata;
      const curSum = activePlayers.reduce((sum, { p }) => sum + p.overall, 0);
      const desiredSum = bucketTarget * activePlayers.length;
      const diff = (desiredSum - curSum) / unlockedCount;
      if (Math.abs(diff) >= 0.55) {
        shiftByBucket[bucketKey] = Math.max(-14, Math.min(14, Math.round(diff)));
      }
    });

    if (shiftByBucket.DEF !== 0 || shiftByBucket.MEI !== 0 || shiftByBucket.ATA !== 0) {
      for (let i = 0; i < calibratedSquad.length; i++) {
        if (sofifaLockedIndices.has(i)) continue;
        const p = calibratedSquad[i];
        const b = getPlayerSectorBucket(p);
        const rawShift = shiftByBucket[b];
        if (rawShift === 0) continue;
        const appliedShift = activeIndices.has(i) ? rawShift : Math.round(rawShift * 0.85);
        if (appliedShift === 0) continue;
        const shiftedOvr = Math.max(minDiv, Math.min(maxDiv, p.overall + appliedShift));
        if (shiftedOvr === p.overall) continue;
        const econ = recalculatePlayerEconomics(shiftedOvr, p.age, club.division, club);
        const potential = Math.max(
          shiftedOvr,
          computeRealisticPotential(shiftedOvr, p.age, club.division)
        );
        calibratedSquad[i] = {
          ...p,
          overall: shiftedOvr,
          seasonStartOverall: shiftedOvr,
          potential,
          marketValue: econ.marketValue,
          wage: econ.wage,
        };
      }
    }
  }

  // Pass 4 (Fine-tune final Overall): Corrige eventual diferença de ±1 causada por penalidade posicional
  // preservando jogadores travados no snapshot oficial SoFIFA FC27.
  const preFinalCheck: Club = { ...club, squad: calibratedSquad };
  const preFinalSectors = getClubSectorRatings(preFinalCheck);
  const unlockedActiveCount = [...activeIndices].filter((i) => !sofifaLockedIndices.has(i)).length;
  const rawFinalDiff = clubEloAvg - preFinalSectors.rawOverall;
  const finalDelta =
    unlockedActiveCount > 0
      ? Math.max(-4, Math.min(4, Math.round(rawFinalDiff)))
      : 0;
  if (Math.abs(finalDelta) >= 1) {
    for (let i = 0; i < calibratedSquad.length; i++) {
      if (sofifaLockedIndices.has(i)) continue;
      const p = calibratedSquad[i];
      const appliedShift = activeIndices.has(i) ? finalDelta : Math.round(finalDelta * 0.85);
      if (appliedShift === 0) continue;
      const shiftedOvr = Math.max(38, Math.min(97, p.overall + appliedShift));
      if (shiftedOvr === p.overall) continue;
      const econ = recalculatePlayerEconomics(shiftedOvr, p.age, club.division, club);
      const potential = Math.max(
        shiftedOvr,
        computeRealisticPotential(shiftedOvr, p.age, club.division)
      );
      calibratedSquad[i] = {
        ...p,
        overall: shiftedOvr,
        seasonStartOverall: shiftedOvr,
        potential,
        marketValue: econ.marketValue,
        wage: econ.wage,
      };
    }
  }

  const tempClub: Club = {
    ...club,
    squad: calibratedSquad,
  };
  const sectors = getClubSectorRatings(tempClub);

  return {
    ...tempClub,
    seasonStartSectorRatings: {
      overall: sectors.overall,
      defense: sectors.defense,
      midfield: sectors.midfield,
      attack: sectors.attack,
    },
  };
}

export function calibrateAllClubsRealism(
  clubs: Club[],
  options?: { preserveUserProgress?: boolean; userClubId?: string }
): Club[] {
  const aiMap = getCachedAiOverallMap();
  return clubs.map((club) => calibrateClubSquadRealism(club, aiMap, options));
}

export interface SeasonalOvrBounds {
  maxSeasonUp: number;
  softTaperUpAt: number;
  maxSeasonDown: number; // valor negativo (ex: -1, -2, -3)
  softTaperDownAt: number; // valor negativo
}

/**
 * Limites anuais realistas e lentos de evolução e queda de OVR por faixa etária:
 * - Sub-20: até +2 OVR/temporada (desacelera forte após +1); queda máxima -1
 * - 21–23: até +2 OVR/temporada (desacelera forte após +1); queda máxima -1
 * - 24–28 (Auge): até +1 OVR/temporada; queda máxima -1
 * - 29–31 (Experiente): até +1 OVR/temporada (só em grande fase); queda máxima -1
 * - 32–34 (Veterano): 0 subida; queda máxima -1
 * - 35+ (Fim de carreira): 0 subida; queda máxima -2 (desacelera após -1)
 */
export function getSeasonalOvrBounds(age: number): SeasonalOvrBounds {
  if (age <= 20) {
    return { maxSeasonUp: 2, softTaperUpAt: 1, maxSeasonDown: -1, softTaperDownAt: -1 };
  }
  if (age <= 23) {
    return { maxSeasonUp: 2, softTaperUpAt: 1, maxSeasonDown: -1, softTaperDownAt: -1 };
  }
  if (age <= 28) {
    return { maxSeasonUp: 1, softTaperUpAt: 1, maxSeasonDown: -1, softTaperDownAt: -1 };
  }
  if (age <= 31) {
    return { maxSeasonUp: 1, softTaperUpAt: 1, maxSeasonDown: -1, softTaperDownAt: -1 };
  }
  if (age <= 34) {
    return { maxSeasonUp: 0, softTaperUpAt: 0, maxSeasonDown: -1, softTaperDownAt: -1 };
  }
  return { maxSeasonUp: 0, softTaperUpAt: 0, maxSeasonDown: -2, softTaperDownAt: -1 };
}

export function getPlayerInSeasonOvrDelta(player: Player): number {
  const start = player.seasonStartOverall ?? player.overall;
  return player.overall - start;
}

export function canPlayerShiftOvrInSeason(
  player: Player,
  direction: 'UP' | 'DOWN'
): boolean {
  const bounds = getSeasonalOvrBounds(player.age);
  const delta = getPlayerInSeasonOvrDelta(player);
  if (direction === 'UP') {
    return delta < bounds.maxSeasonUp;
  }
  return delta > bounds.maxSeasonDown;
}

/**
 * Fator de retorno decrescente forte dentro da mesma temporada para impedir saltos ou quedas rápidas.
 */
export function getSeasonalProgressionMultiplier(
  player: Player,
  direction: 'UP' | 'DOWN'
): number {
  const bounds = getSeasonalOvrBounds(player.age);
  const delta = getPlayerInSeasonOvrDelta(player);
  if (direction === 'UP') {
    if (delta >= bounds.maxSeasonUp) return 0;
    if (delta >= bounds.softTaperUpAt) return 0.28;
    return 1.0;
  }
  if (delta <= bounds.maxSeasonDown) return 0;
  if (delta <= bounds.softTaperDownAt) return 0.3;
  return 1.0;
}

function roundProgress1(value: number): number {
  return Math.max(0, Math.min(99, Math.round(value * 10) / 10));
}

/**
 * Evolução e regressão dinâmica de um jogador do CLUBE DO USUÁRIO após uma partida,
 * baseada em desempenho real (nota da partida, média na temporada, gols, assistências, saldo defensivo),
 * idade (curva de desenvolvimento/declínio), ritmo de jogos e teto realista da temporada.
 */
export function applyUserPlayerPostMatchDynamicRating(
  player: Player,
  params: {
    participated: boolean;
    matchRating: number;
    goalsScoredByPlayer: number;
    assistsByPlayer: number;
    teamGoalsFor: number;
    teamGoalsAgainst: number;
    teamResult: 'WIN' | 'DRAW' | 'LOSS';
    trainingBonusPct: number;
    division?: Division;
    club?: Club;
    currentRound?: number;
  }
): {
  updatedPlayer: Player;
  deltaOvr: -1 | 0 | 1;
  reasonTag?: string;
} {
  let currentOvr = player.overall;
  let maxPot = player.potential ?? computeRealisticPotential(currentOvr, player.age, params.division);
  let trainProg = player.trainingProgress ?? 0;
  let regProg = player.regressionProgress ?? 0;
  let evolutionsCount = player.evolutionsCount ?? 0;
  const bucket = getPlayerSectorBucket(player);

  const matchesPlayed = player.matches || 0;
  const seasonAvg = player.ratingAverage || 0;
  const roundNum = params.currentRound || 1;
  const effectiveTrainingBonus = Math.min(0.25, Math.max(0, params.trainingBonusPct || 0));

  // Curva padronizada e gradual por faixa etária (evolução mais lenta e exigente)
  const ageGrowthMult =
    player.age <= 19
      ? 1.05
      : player.age <= 22
      ? 0.88
      : player.age <= 25
      ? 0.65
      : player.age <= 28
      ? 0.45
      : player.age <= 31
      ? 0.25
      : 0;

  const ageDeclineMult =
    player.age <= 19
      ? 0.35
      : player.age <= 22
      ? 0.45
      : player.age <= 25
      ? 0.58
      : player.age <= 28
      ? 0.72
      : player.age <= 31
      ? 0.9
      : player.age <= 34
      ? 1.05
      : 1.25;

  const upSeasonMult = getSeasonalProgressionMultiplier(player, 'UP');
  const downSeasonMult = getSeasonalProgressionMultiplier(player, 'DOWN');

  let reasonTag: string | undefined;

  if (!params.participated) {
    // Reserva não utilizado: quase não evolui sem minutos em campo; perda de ritmo é lenta e gradual.
    if (player.injuryWeeks === 0 && player.age <= 21 && currentOvr < maxPot && upSeasonMult > 0) {
      trainProg += 0.15 * (1 + effectiveTrainingBonus) * upSeasonMult;
    }
    if (
      player.injuryWeeks === 0 &&
      roundNum >= 14 &&
      matchesPlayed <= Math.max(2, Math.floor(roundNum * 0.14)) &&
      downSeasonMult > 0
    ) {
      if (player.age >= 32) {
        regProg += 0.9 * downSeasonMult;
      } else if (player.age >= 27) {
        regProg += 0.55 * downSeasonMult;
      }
    }
    if (player.age >= 33 && player.morale === 'Péssima' && downSeasonMult > 0) {
      regProg += 0.8 * downSeasonMult;
    }
  } else {
    // Multiplicador de sequência de jogos + consistência na temporada
    const rhythmMult =
      matchesPlayed >= 24 && seasonAvg >= 7.25
        ? 1.12
        : matchesPlayed >= 14 && seasonAvg >= 6.95
        ? 1.04
        : matchesPlayed >= 6 && seasonAvg >= 6.5
        ? 0.95
        : matchesPlayed >= 10 && seasonAvg > 0 && seasonAvg < 6.0
        ? 0.65
        : 0.85;

    const cleanSheet = params.teamGoalsAgainst === 0;
    const heavyConcede = params.teamGoalsAgainst >= 3;

    // 1. Impulso positivo (exige atuação realmente boa — evolução lenta e merecida)
    const strongPerformance =
      params.matchRating >= 7.2 ||
      params.goalsScoredByPlayer > 0 ||
      params.assistsByPlayer > 0 ||
      (bucket === 'DEF' && cleanSheet && params.teamResult !== 'LOSS' && params.matchRating >= 6.7);

    if (strongPerformance) {
      let gain = 1.6;
      if (params.matchRating >= 8.4) gain += 2.2;
      else if (params.matchRating >= 7.8) gain += 1.4;
      else if (params.matchRating >= 7.3) gain += 0.8;

      if (params.goalsScoredByPlayer > 0) gain += Math.min(3, params.goalsScoredByPlayer) * 1.0;
      if (params.assistsByPlayer > 0) gain += Math.min(3, params.assistsByPlayer) * 0.7;
      if (bucket === 'DEF' && cleanSheet) gain += 0.9;
      if (bucket === 'MEI' && params.teamResult === 'WIN') gain += 0.45;
      if (params.teamResult === 'WIN') gain += 0.4;
      if (matchesPlayed >= 18 && seasonAvg >= 7.35) gain += 0.75;

      const totalGain =
        gain * ageGrowthMult * rhythmMult * (1 + effectiveTrainingBonus) * upSeasonMult;

      // Potencial Dinâmico: raro — exige temporada longa e excepcional
      const eligibleForDynamicPotential =
        currentOvr >= maxPot &&
        maxPot < 93 &&
        upSeasonMult > 0 &&
        ((player.age <= 24 && matchesPlayed >= 28 && seasonAvg >= 7.55) ||
          (player.age <= 27 && matchesPlayed >= 32 && seasonAvg >= 7.75) ||
          (player.age <= 26 && ((player.goals || 0) >= 26 || (player.assists || 0) >= 18)));

      if (totalGain > 0 && (currentOvr < maxPot || eligibleForDynamicPotential)) {
        trainProg += totalGain;
      }
      regProg = Math.max(0, regProg - 6);
    } else if (params.matchRating <= 5.5 || (params.teamResult === 'LOSS' && params.matchRating < 5.9)) {
      // 2. Queda de rendimento / má fase (mais lenta e gradual — exige sequência longa ruim)
      let lossRisk = 1.8;
      if (params.matchRating <= 5.0) lossRisk += 1.9;
      if (bucket === 'DEF' && heavyConcede) lossRisk += 1.4;
      if (bucket === 'ATA' && params.teamGoalsFor === 0 && params.teamResult === 'LOSS') lossRisk += 1.0;
      if (bucket === 'MEI' && params.teamGoalsAgainst - params.teamGoalsFor >= 2) lossRisk += 1.0;
      if (player.morale === 'Baixa' || player.morale === 'Péssima') lossRisk += 0.9;
      if (matchesPlayed >= 12 && seasonAvg > 0 && seasonAvg < 5.95) lossRisk += 1.1;

      if (downSeasonMult > 0) {
        regProg += lossRisk * ageDeclineMult * downSeasonMult;
      }
      trainProg = Math.max(0, trainProg - 2.2);
    } else {
      // Atuação regular: quase estável (evolução mínima apenas para jovens até 24 anos)
      if (player.age <= 24 && currentOvr < maxPot && upSeasonMult > 0) {
        trainProg += 0.4 * ageGrowthMult * rhythmMult * (1 + effectiveTrainingBonus) * upSeasonMult;
      }
      regProg = Math.max(0, regProg - 2);
    }
  }

  let deltaOvr: -1 | 0 | 1 = 0;

  // Potencial dinâmico aplicado apenas em temporadas realmente extraordinárias
  if (
    trainProg >= 100 &&
    currentOvr >= maxPot &&
    maxPot < 93 &&
    canPlayerShiftOvrInSeason(player, 'UP')
  ) {
    const canBreakCeiling =
      (player.age <= 24 && matchesPlayed >= 28 && seasonAvg >= 7.55) ||
      (player.age <= 27 && matchesPlayed >= 32 && seasonAvg >= 7.75) ||
      (player.age <= 26 && ((player.goals || 0) >= 26 || (player.assists || 0) >= 18));
    if (canBreakCeiling) {
      maxPot = Math.min(93, maxPot + 1);
    }
  }

  if (
    trainProg >= 100 &&
    currentOvr < maxPot &&
    currentOvr < 94 &&
    canPlayerShiftOvrInSeason(player, 'UP')
  ) {
    currentOvr += 1;
    trainProg -= 100;
    regProg = 0;
    evolutionsCount += 1;
    deltaOvr = 1;
    reasonTag =
      matchesPlayed >= 12 && seasonAvg >= 7.15
        ? `grande consistência na temporada (${matchesPlayed} jogos · média ${seasonAvg.toFixed(1)})`
        : player.age <= 22
        ? `evolução contínua de jovem talento (${player.age} anos · ${matchesPlayed} jogos)`
        : `sequência sólida em campo (${matchesPlayed} jogos · nota ${params.matchRating.toFixed(1)})`;
  } else if (
    regProg >= 100 &&
    currentOvr > 46 &&
    canPlayerShiftOvrInSeason(player, 'DOWN')
  ) {
    currentOvr -= 1;
    regProg -= 100;
    trainProg = Math.min(trainProg, 25);
    evolutionsCount -= 1;
    deltaOvr = -1;
    reasonTag = !params.participated
      ? `falta prolongada de ritmo de jogo (${matchesPlayed} jogos na temporada)`
      : player.age >= 32
      ? `desgaste físico gradual (${player.age} anos)`
      : `sequência prolongada abaixo do esperado (média ${seasonAvg > 0 ? seasonAvg.toFixed(1) : params.matchRating.toFixed(1)})`;
  }

  const econ =
    deltaOvr !== 0
      ? recalculatePlayerEconomics(currentOvr, player.age, params.division, params.club)
      : { marketValue: player.marketValue, wage: player.wage };

  return {
    deltaOvr,
    reasonTag,
    updatedPlayer: {
      ...player,
      overall: currentOvr,
      potential: Math.max(currentOvr, maxPot),
      trainingProgress: roundProgress1(trainProg),
      regressionProgress: roundProgress1(regProg),
      evolutionsCount,
      marketValue: econ.marketValue,
    },
  };
}

/**
 * Evolução diária realista nos treinos de rotina do CT (acumulação fracionada suave):
 * - Um titular Sub-20 ganha ~0,35 a 0,55 XP/dia (~1,0 a 1,6 OVR/ano de treino passivo),
 *   precisando de boas atuações e sessões de CT para atingir +3/+4 OVR na temporada.
 * - Veteranos 32+ mantêm a forma, mas não sobem OVR só com o passar dos dias.
 */
export function applyDailySquadTrainingProgression(
  player: Player,
  params: {
    roleMult: number;
    sub23Mult: number;
    currentRound: number;
    division?: Division;
    club?: Club;
  }
): Player {
  if (player.injuryWeeks > 0) return player;

  const upSeasonMult = getSeasonalProgressionMultiplier(player, 'UP');
  if (upSeasonMult <= 0) return player;

  // Idade regula a absorção de treino físico/técnico diário (muito lenta: desempenho em campo manda)
  const ageFactor =
    player.age <= 20
      ? 1.0
      : player.age <= 23
      ? 0.72
      : player.age <= 26
      ? 0.42
      : player.age <= 28
      ? 0.2
      : 0; // 29+ não sobe OVR passivamente só por passar dias; depende de atuações em campo

  if (ageFactor <= 0) return player;

  const matches = player.matches || 0;
  const avg = player.ratingAverage || 0;

  // Ritmo de jogos + desempenho na temporada
  let formFactor = 0.85;
  if (matches >= 12 && avg >= 7.25) {
    formFactor = 1.18;
  } else if (matches >= 6 && avg >= 6.75) {
    formFactor = 1.0;
  } else if (matches >= 8 && avg > 0 && avg < 6.0) {
    formFactor = 0.2;
  } else if (params.currentRound >= 12 && matches <= 1 && player.age >= 22) {
    formFactor = 0.1;
  }

  // Nível do CT de Treinamento contribui suavemente (Nv.1: 0.90x até Nv.5: 1.18x)
  const rawCtLevel = params.club?.finances?.trainingFacilityLevel ?? 2;
  const ctLevelClamped = Math.max(1, Math.min(5, rawCtLevel));
  const ctDailyMult = 0.83 + ctLevelClamped * 0.07;

  const baseDaily = player.isStarter ? 0.07 : 0.04;
  const rawGain =
    baseDaily *
    ageFactor *
    formFactor *
    ctDailyMult *
    params.roleMult *
    params.sub23Mult *
    upSeasonMult;
  const gain = Math.round(rawGain * 100) / 100;
  if (gain <= 0) return player;

  let trainingProgress = Math.round(((player.trainingProgress || 0) + gain) * 10) / 10;
  let overall = player.overall;
  let evolutionsCount = player.evolutionsCount || 0;
  const maxPot = player.potential || computeRealisticPotential(overall, player.age, params.division);

  if (trainingProgress >= 100) {
    if (overall < maxPot && overall < 94 && canPlayerShiftOvrInSeason(player, 'UP')) {
      overall += 1;
      evolutionsCount += 1;
      trainingProgress = Math.max(0, Math.round((trainingProgress - 100) * 10) / 10);
    } else {
      trainingProgress = 99;
    }
  }

  if (overall !== player.overall) {
    const econ = recalculatePlayerEconomics(overall, player.age, params.division, params.club);
    return {
      ...player,
      overall,
      trainingProgress: roundProgress1(trainingProgress),
      evolutionsCount,
      marketValue: econ.marketValue,
    };
  }

  const clampedProgress = roundProgress1(trainingProgress);
  if (clampedProgress === (player.trainingProgress || 0)) {
    return player;
  }

  return {
    ...player,
    trainingProgress: clampedProgress,
  };
}

/**
 * Consolidação de fim de temporada de um jogador baseada em:
 * 1) Desempenho na temporada (nota média, gols e assistências conforme posição),
 * 2) Quantidade de jogos disputados (ritmo e protagonismo),
 * 3) Curva de idade + variação já acumulada durante a temporada (`inSeasonDelta`) para nunca empilhar saltos ou quedas duplas!
 */
export function evaluateSeasonEndPlayerProgression(
  player: Player,
  newAge: number,
  club: Club,
  isUserClub: boolean
): {
  newOverall: number;
  newPotential: number;
  deltaOvr: number;
  newMarketValue: number;
  newWage: number;
  reason: string;
} {
  const matches = player.matches || 0;
  const avg = player.ratingAverage || 0;
  const goals = player.goals || 0;
  const assists = player.assists || 0;
  const curOvr = player.overall;
  const seasonStartOvr = player.seasonStartOverall ?? curOvr;
  const inSeasonDelta = curOvr - seasonStartOvr;
  let maxPot = player.potential ?? computeRealisticPotential(curOvr, newAge, club.division);

  // 1. Pontuação por Desempenho (Nota Média + Participações em Gol por posição)
  let perfScore = 0;
  if (matches >= 6 && avg > 0) {
    if (avg >= 7.55) perfScore += 36;
    else if (avg >= 7.2) perfScore += 24;
    else if (avg >= 6.85) perfScore += 12;
    else if (avg >= 6.4) perfScore += 2;
    else if (avg >= 6.0) perfScore -= 12;
    else perfScore -= 24;
  }

  if (player.position === 'FW') {
    if (goals >= 22) perfScore += 18;
    else if (goals >= 14) perfScore += 11;
    else if (goals >= 8) perfScore += 5;
    if (goals + assists >= 20) perfScore += 6;
  } else if (player.position === 'MF') {
    if (goals + assists >= 15) perfScore += 16;
    else if (goals + assists >= 9) perfScore += 9;
    else if (goals + assists >= 5) perfScore += 4;
  } else {
    // GK / DF
    if (matches >= 22 && avg >= 7.1) perfScore += 14;
    else if (matches >= 15 && avg >= 6.85) perfScore += 8;
  }

  // 2. Pontuação por Jogos Disputados (Minutagem / Ritmo)
  let gamesScore = 0;
  if (matches >= 30) gamesScore = 16;
  else if (matches >= 20) gamesScore = 10;
  else if (matches >= 12) gamesScore = 3;
  else if (matches >= 5) gamesScore = -5;
  else gamesScore = newAge <= 21 ? -6 : -14; // Encostado na temporada inteira

  // 3. Curva de Idade (limites anuais padronizados)
  let ageScore = 0;
  let maxEndUp = 1;
  let maxEndDown = -1;

  if (newAge <= 20) {
    ageScore = 14;
    maxEndUp = 2;
    maxEndDown = matches >= 8 ? 0 : -1;
  } else if (newAge <= 23) {
    ageScore = 8;
    maxEndUp = 2;
    maxEndDown = -1;
  } else if (newAge <= 28) {
    ageScore = 0;
    maxEndUp = 1;
    maxEndDown = -1;
  } else if (newAge <= 31) {
    ageScore = -6;
    maxEndUp = 1;
    maxEndDown = -1;
  } else if (newAge <= 34) {
    ageScore = -16;
    maxEndUp = 0; // Consegue manter (0) se fizer boa temporada!
    maxEndDown = -1;
  } else {
    ageScore = -28;
    maxEndUp = 0;
    maxEndDown = -2;
  }

  const totalScore = perfScore + gamesScore + ageScore;

  let rawDelta = 0;
  if (totalScore >= 62) rawDelta = 2;
  else if (totalScore >= 30) rawDelta = 1;
  else if (totalScore <= -46) rawDelta = -2;
  else if (totalScore <= -22) rawDelta = -1;

  // Respeitar limites do ajuste de fim de temporada por idade
  rawDelta = Math.max(maxEndDown, Math.min(maxEndUp, rawDelta));

  // Jogador jovem que quase não jogou não pode subir +2 só pela idade
  if (matches < 10 && rawDelta > 1) {
    rawDelta = matches >= 5 && newAge <= 19 ? 1 : 0;
  }
  if (matches === 0 && rawDelta > 0) {
    rawDelta = 0;
  }

  // Envelopar estritamente dentro do limite anual (sem exceções que inflem o overall rapidamente)
  const annualBounds = getSeasonalOvrBounds(player.age);
  const annualMaxUp = annualBounds.maxSeasonUp;
  const annualMaxDown = annualBounds.maxSeasonDown;

  if (rawDelta > 0) {
    const remainingUpRoom = Math.max(0, annualMaxUp - inSeasonDelta);
    rawDelta = Math.min(rawDelta, remainingUpRoom);
  } else if (rawDelta < 0) {
    const remainingDownRoom = Math.min(0, annualMaxDown - inSeasonDelta);
    rawDelta = Math.max(rawDelta, remainingDownRoom);
  }

  // Potencial Dinâmico no fim de temporada: exige temporada histórica e muitos jogos
  if (
    (rawDelta > 0 || inSeasonDelta >= 2) &&
    newAge <= 25 &&
    totalScore >= 58 &&
    matches >= 28 &&
    maxPot < 93
  ) {
    maxPot = Math.min(93, maxPot + 1);
  }

  let newOverall = curOvr;
  if (rawDelta > 0) {
    newOverall = Math.min(95, Math.min(Math.max(curOvr, maxPot), curOvr + rawDelta));
  } else if (rawDelta < 0) {
    newOverall = Math.max(48, curOvr + rawDelta);
  }

  const deltaOvr = newOverall - curOvr;

  let newMarketValue = player.marketValue;
  let newWage = player.wage;
  if (deltaOvr !== 0) {
    const updatedEcon = recalculatePlayerEconomics(newOverall, newAge, club.division, club, {
      potential: player.potential,
      detailedRole: player.detailedRole,
      position: player.position,
      contractYears: player.contractYears,
    });
    if (deltaOvr > 0) {
      newMarketValue = Math.max(newMarketValue, updatedEcon.marketValue);
      if (!isUserClub) {
        newWage = Math.round((newWage * 0.72 + updatedEcon.wage * 0.28) / 500) * 500;
      }
    } else {
      newMarketValue = Math.min(
        newMarketValue,
        Math.max(updatedEcon.marketValue, Math.round(newMarketValue * 0.88))
      );
      if (!isUserClub) {
        newWage = Math.max(500, Math.round((newWage * 0.85 + updatedEcon.wage * 0.15) / 500) * 500);
      }
    }
  }

  let reason = 'temporada estável';
  if (deltaOvr > 0) {
    if (matches >= 20 && avg >= 7.15) {
      reason = `grande temporada (${matches} jogos · média ${avg.toFixed(1)})`;
    } else if (newAge <= 22) {
      reason = `evolução jovem (${newAge} anos · ${matches} jogos)`;
    } else {
      reason = `bom desempenho (${matches} jogos${goals > 0 ? ` · ${goals}G` : ''}${assists > 0 ? ` · ${assists}A` : ''})`;
    }
  } else if (deltaOvr < 0) {
    if (newAge >= 33) {
      reason = `desgaste físico natural (${newAge} anos · ${matches} jogos)`;
    } else if (matches <= 4) {
      reason = `poucos jogos na temporada (${matches} ${matches === 1 ? 'partida' : 'partidas'})`;
    } else {
      reason = `temporada abaixo da média (${matches} jogos · média ${avg > 0 ? avg.toFixed(1) : '—'})`;
    }
  }

  return {
    newOverall,
    newPotential: Math.max(newOverall, maxPot),
    deltaOvr,
    newMarketValue,
    newWage,
    reason,
  };
}

/**
 * Evolução e regressão dinâmica para TODOS os clubes da CPU com base nos resultados da rodada!
 * Padronizada com a mesma curva realista e limites sazonais do clube do usuário.
 */
export function applyCpuClubsDynamicRatingsAfterFixtures(
  clubs: Club[],
  completedFixtures: Fixture[],
  userClubId?: string
): Club[] {
  if (!completedFixtures || completedFixtures.length === 0) return clubs;

  // Agregar desempenho de cada clube CPU nos jogos concluídos nesta batelada
  const clubPerfMap = new Map<
    string,
    {
      gf: number;
      ga: number;
      wins: number;
      draws: number;
      losses: number;
      oppAvgOvr: number;
      matches: number;
    }
  >();

  const clubOvrQuick = new Map<string, number>();
  clubs.forEach((c) => {
    clubOvrQuick.set(c.id, getClubSectorRatings(c).overall);
  });

  completedFixtures.forEach((fx) => {
    if (!fx.played || fx.homeScore === null || fx.awayScore === null) return;
    const hOvr = clubOvrQuick.get(fx.homeTeamId) ?? 65;
    const aOvr = clubOvrQuick.get(fx.awayTeamId) ?? 65;

    const recordSide = (teamId: string, gf: number, ga: number, oppOvr: number) => {
      if (teamId === userClubId) return;
      const cur = clubPerfMap.get(teamId) || {
        gf: 0,
        ga: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        oppAvgOvr: 0,
        matches: 0,
      };
      cur.gf += gf;
      cur.ga += ga;
      if (gf > ga) cur.wins += 1;
      else if (gf === ga) cur.draws += 1;
      else cur.losses += 1;
      cur.oppAvgOvr += oppOvr;
      cur.matches += 1;
      clubPerfMap.set(teamId, cur);
    };

    recordSide(fx.homeTeamId, fx.homeScore, fx.awayScore, aOvr);
    recordSide(fx.awayTeamId, fx.awayScore, fx.homeScore, hOvr);
  });

  if (clubPerfMap.size === 0) return clubs;

  return clubs.map((club) => {
    if (club.id === userClubId) return club;
    const perf = clubPerfMap.get(club.id);
    if (!perf || perf.matches === 0) return club;

    const ownOvr = clubOvrQuick.get(club.id) ?? 65;
    const avgOppOvr = perf.oppAvgOvr / perf.matches;
    // Bônus moderado ao pontuar contra adversário mais forte
    const underdogBonus = Math.max(-1.5, Math.min(2.5, (avgOppOvr - ownOvr) * 0.2));

    const avgGf = perf.gf / perf.matches;
    const avgGa = perf.ga / perf.matches;
    const winRatio = perf.wins / perf.matches;
    const lossRatio = perf.losses / perf.matches;

    const updatedSquad = club.squad.map((p) => {
      if (!p.isStarter && !p.isSubstitute) return p;
      const partWeight = p.isStarter ? 1.0 : 0.4;
      const bucket = getPlayerSectorBucket(p);

      let trainProg = p.trainingProgress ?? 0;
      let regProg = p.regressionProgress ?? 0;
      let curOvr = p.overall;
      const maxPot = p.potential ?? computeRealisticPotential(curOvr, p.age, club.division);
      const upSeasonMult = getSeasonalProgressionMultiplier(p, 'UP');
      const downSeasonMult = getSeasonalProgressionMultiplier(p, 'DOWN');

      // Cálculo lento e equilibrado por setor (máx +1/+2 e -1/-2 por temporada)
      const cpuSeasonStart = p.seasonStartOverall ?? curOvr;
      const cpuInSeasonDelta = curOvr - cpuSeasonStart;
      const cpuCanGoUp = cpuInSeasonDelta < (p.age <= 21 ? 2 : p.age <= 31 ? 1 : 0);
      const cpuCanGoDown = cpuInSeasonDelta > (p.age >= 35 ? -2 : -1);

      let sectorScore = 0; // positivo = evoluindo, negativo = caindo
      if (bucket === 'DEF') {
        if (avgGa === 0) sectorScore += 2.0 + underdogBonus * 0.4;
        else if (avgGa <= 1) sectorScore += 0.3;
        else if (avgGa >= 2.5) sectorScore -= 3.2 - underdogBonus * 0.3;
        else if (avgGa >= 1.5) sectorScore -= 1.6;
      } else if (bucket === 'MEI') {
        if (winRatio >= 0.65) sectorScore += 1.8 + underdogBonus * 0.4;
        else if (lossRatio >= 0.6) sectorScore -= 2.4 - underdogBonus * 0.3;
        else if (lossRatio > winRatio) sectorScore -= 0.8;
      } else {
        // ATA
        if (avgGf >= 2.5) sectorScore += 2.2 + underdogBonus * 0.4;
        else if (avgGf >= 1.5 && winRatio > 0) sectorScore += 0.8;
        else if (avgGf === 0 && lossRatio >= 0.5) sectorScore -= 2.8 - underdogBonus * 0.3;
        else if (avgGf < 0.8) sectorScore -= 1.3;
      }

      if (sectorScore > 0 && upSeasonMult > 0 && cpuCanGoUp) {
        const ageBoost = p.age <= 21 ? 1.0 : p.age <= 25 ? 0.68 : p.age <= 29 ? 0.35 : 0.1;
        trainProg += sectorScore * 0.38 * partWeight * ageBoost * upSeasonMult;
        regProg = Math.max(0, regProg - 2.5);
      } else if (sectorScore < 0 && downSeasonMult > 0 && cpuCanGoDown) {
        const agePenalty = p.age >= 32 ? 1.15 : p.age >= 29 ? 0.9 : 0.6;
        regProg += Math.abs(sectorScore) * 0.38 * partWeight * agePenalty * downSeasonMult;
        trainProg = Math.max(0, trainProg - 2);
      }

      let evolutionsCount = p.evolutionsCount ?? 0;
      if (
        trainProg >= 100 &&
        curOvr < maxPot &&
        curOvr < 92 &&
        cpuCanGoUp &&
        canPlayerShiftOvrInSeason(p, 'UP')
      ) {
        curOvr += 1;
        trainProg -= 100;
        regProg = 0;
        evolutionsCount += 1;
      } else if (
        regProg >= 100 &&
        curOvr > 46 &&
        cpuCanGoDown &&
        canPlayerShiftOvrInSeason(p, 'DOWN')
      ) {
        curOvr -= 1;
        regProg -= 100;
        evolutionsCount -= 1;
      }

      if (curOvr !== p.overall) {
        const econ = recalculatePlayerEconomics(curOvr, p.age, club.division, club);
        return {
          ...p,
          overall: curOvr,
          trainingProgress: roundProgress1(trainProg),
          regressionProgress: roundProgress1(regProg),
          evolutionsCount,
          marketValue: econ.marketValue,
        };
      }

      return {
        ...p,
        trainingProgress: roundProgress1(trainProg),
        regressionProgress: roundProgress1(regProg),
      };
    });

    return {
      ...club,
      squad: updatedSquad,
    };
  });
}

/**
 * Ajuste estrutural de virada de temporada (acesso / rebaixamento + baseline da nova temporada):
 * A evolução/queda individual por desempenho, idade e jogos já é calculada em `evaluateSeasonEndPlayerProgression`
 * antes do zeramento das estatísticas. Aqui aplicamos apenas um leve ajuste coletivo de acesso/rebaixamento
 * respeitando o limite anual de cada jogador, e atualizamos os baselines para a nova temporada.
 */
export function applySeasonEndRatingsTransition(
  clubs: Club[],
  promotedClubIds: Set<string>,
  relegatedClubIds: Set<string>
): Club[] {
  return clubs.map((club) => {
    const wasPromoted = promotedClubIds.has(club.id);
    const wasRelegated = relegatedClubIds.has(club.id);

    const nextSquad = club.squad.map((p, idx) => {
      let ovr = p.overall;
      let pot = p.potential ?? computeRealisticPotential(ovr, p.age, club.division);
      let evolutionsCount = p.evolutionsCount ?? 0;

      if (wasPromoted && (p.isStarter || idx < 13) && canPlayerShiftOvrInSeason(p, 'UP')) {
        // Leve impulso coletivo de acesso apenas para quem ainda tem margem anual
        if ((idx % 3 === 0 || p.age <= 23) && ovr < 92) {
          pot = Math.min(94, Math.max(pot, ovr + 1));
          ovr = Math.min(92, ovr + 1);
          evolutionsCount += ovr - p.overall;
        }
      } else if (wasRelegated && (p.isStarter || p.age >= 30) && canPlayerShiftOvrInSeason(p, 'DOWN')) {
        // Impacto moderado do rebaixamento sem causar quedas duplas acumuladas
        if (idx % 3 === 0 && ovr > 47) {
          ovr = Math.max(47, ovr - 1);
          evolutionsCount += ovr - p.overall;
        }
      }

      const econ =
        ovr !== p.overall
          ? recalculatePlayerEconomics(ovr, p.age, club.division, club)
          : { marketValue: p.marketValue, wage: p.wage };

      return {
        ...p,
        overall: ovr,
        seasonStartOverall: ovr,
        potential: Math.max(ovr, pot),
        evolutionsCount,
        regressionProgress: 0,
        marketValue: econ.marketValue,
      };
    });

    const tempClub: Club = {
      ...club,
      squad: nextSquad,
    };
    const nextSectors = getClubSectorRatings(tempClub);

    return {
      ...tempClub,
      seasonStartSectorRatings: {
        overall: nextSectors.overall,
        defense: nextSectors.defense,
        midfield: nextSectors.midfield,
        attack: nextSectors.attack,
      },
    };
  });
}
