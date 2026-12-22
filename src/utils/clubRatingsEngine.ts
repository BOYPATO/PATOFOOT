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

export const CURRENT_RATINGS_VERSION = 9;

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
  'nicolas de la cruz': { position: 'MF', detailedRole: 'MEI', pitchRoleCode: 'MC', age: 29, squadNumber: 18, nationality: 'Uruguai' },
  'saul niguez': { name: 'Saúl Ñíguez', position: 'MF', detailedRole: 'MEI', pitchRoleCode: 'MC', age: 32, squadNumber: 8, nationality: 'Espanha' },
  'saul': { name: 'Saúl Ñíguez', position: 'MF', detailedRole: 'MEI', pitchRoleCode: 'MC', age: 32, squadNumber: 8, nationality: 'Espanha' },
  'lucas paqueta': { position: 'MF', detailedRole: 'MEI', pitchRoleCode: 'MEI', age: 29, squadNumber: 11, nationality: 'Brasil' },
  'jorge carrascal': { position: 'MF', detailedRole: 'MEI', pitchRoleCode: 'MEI', age: 28, squadNumber: 15, nationality: 'Colômbia' },
  'giorgian de arrascaeta': { position: 'MF', detailedRole: 'MEI', pitchRoleCode: 'MEI', age: 32, squadNumber: 10, nationality: 'Uruguai' },
  'samuel lino': { position: 'FW', detailedRole: 'ATA', pitchRoleCode: 'PE', age: 26, squadNumber: 16, nationality: 'Brasil' },
  'gonzalo plata': { position: 'FW', detailedRole: 'ATA', pitchRoleCode: 'PD', age: 26, squadNumber: 19, nationality: 'Equador' },
  'luiz araujo': { position: 'FW', detailedRole: 'ATA', pitchRoleCode: 'PD', age: 30, squadNumber: 7, nationality: 'Brasil' },
  'anthony valencia': { position: 'FW', detailedRole: 'ATA', pitchRoleCode: 'PD', age: 23, squadNumber: 14, nationality: 'Equador' },
  'pedro': { position: 'FW', detailedRole: 'ATA', pitchRoleCode: 'ATA', age: 29, squadNumber: 9, nationality: 'Brasil' },
  'joaquin freitas': { position: 'FW', detailedRole: 'ATA', pitchRoleCode: 'ATA', age: 20, squadNumber: 30, nationality: 'Argentina' },
  'bruno henrique': { position: 'FW', detailedRole: 'ATA', pitchRoleCode: 'ATA', age: 35, squadNumber: 27, nationality: 'Brasil' },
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
  club: Pick<Club, 'id' | 'division' | 'reputation' | 'europeanLeagueId' | 'southAmericanLeagueId' | 'worldLeagueId'>
): ClubTargetSectorProfile {
  const known = REAL_CLUB_SECTOR_TARGETS[club.id];
  if (known) return known;

  const h = deterministicHash(club.id);
  const defBias = (h % 3) - 1;
  const meiBias = ((h >> 3) % 3) - 1;
  const ataBias = ((h >> 6) % 3) - 1;

  let base = 60;
  if (club.division === 'A') {
    base = club.reputation >= 5 ? 77 : club.reputation === 4 ? 74 : 71;
  } else if (club.division === 'B') {
    base = club.reputation >= 4 ? 67 : club.reputation === 3 ? 65 : 63;
  } else if (club.division === 'C') {
    base = club.reputation >= 3 ? 61 : 59;
  } else if (club.division === 'D') {
    base = club.reputation >= 2 ? 55 : 53;
  } else if (club.division === 'EST') {
    base = club.reputation >= 2 ? 50 : 48;
  } else if (club.division === 'SA') {
    if (club.id.startsWith('sa_arg2_')) {
      base = club.reputation >= 3 ? 62 : 60;
    } else if (club.id.startsWith('sa_chi2_')) {
      base = club.reputation >= 3 ? 63 : 60;
    } else if (club.id.startsWith('sa_col2_')) {
      base = club.reputation >= 3 ? 62 : 59;
    } else if (club.id.startsWith('sa_equ2_')) {
      base = club.reputation >= 64 ? 64 : club.reputation >= 60 ? 60 : 58;
    } else if (club.id.startsWith('sa_par2_')) {
      base = club.reputation >= 64 ? 64 : club.reputation >= 60 ? 60 : 57;
    } else if (club.id.startsWith('sa_per2_')) {
      base = club.reputation >= 65 ? 65 : club.reputation >= 61 ? 61 : 58;
    } else if (club.id.startsWith('sa_uru2_')) {
      base = club.reputation >= 63 ? 64 : club.reputation >= 59 ? 61 : 58;
    } else if (club.id.startsWith('sa_ven2_')) {
      base = club.reputation >= 64 ? 62 : club.reputation >= 58 ? 59 : 56;
    } else {
      base = club.reputation >= 5 ? 74 : club.reputation === 4 ? 70 : club.reputation === 3 ? 66 : 63;
    }
  } else if (club.division === 'EU') {
    if (club.id.startsWith('eu_eng5_')) {
      base = club.reputation >= 2 ? 55 : 53;
    } else if (
      club.id.startsWith('eu_esp3_') ||
      club.id.startsWith('eu_ita3_') ||
      club.id.startsWith('eu_fra3_') ||
      club.id.startsWith('eu_ger3_')
    ) {
      base = club.reputation >= 3 ? 64 : 61;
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
      club.id.startsWith('eu_sco2_')
    ) {
      base = club.reputation >= 3 ? 63 : 60;
    } else if (club.europeanLeagueId === 'eng_league_two') {
      base = club.reputation >= 2 ? 62 : 60;
    } else if (club.europeanLeagueId === 'eng_league_one') {
      base = club.reputation >= 3 ? 66 : 64;
    } else if (club.europeanLeagueId === 'eng_championship') {
      base = club.reputation >= 4 ? 74 : 71;
    } else if (
      club.europeanLeagueId === 'ger_bundesliga2' ||
      club.europeanLeagueId === 'esp_laliga2' ||
      club.europeanLeagueId === 'ita_serie_b'
    ) {
      base = club.reputation >= 4 ? 72 : club.reputation === 3 ? 69 : 67;
    } else if (club.europeanLeagueId === 'fra_ligue2') {
      base = club.reputation >= 4 ? 71 : club.reputation === 3 ? 68 : 66;
    } else {
      base = club.reputation >= 5 ? 83 : club.reputation === 4 ? 77 : club.reputation === 3 ? 72 : 68;
    }
  } else if (club.division === 'WL') {
    if (club.worldLeagueId === 'can_cpl') {
      base = 64;
    } else if (club.worldLeagueId === 'crc_primera') {
      base = club.reputation >= 3 ? 68 : club.reputation === 2 ? 64 : 61;
    } else if (club.worldLeagueId === 'jam_premier') {
      base = club.reputation >= 3 ? 65 : club.reputation === 2 ? 61 : 58;
    } else if (club.worldLeagueId === 'hon_liga') {
      base = club.reputation >= 3 ? 67 : club.reputation === 2 ? 63 : 59;
    } else if (club.worldLeagueId === 'pan_lpf') {
      base = club.reputation >= 3 ? 66 : club.reputation === 2 ? 62 : 59;
    } else if (club.worldLeagueId === 'slv_primera') {
      base = club.reputation >= 3 ? 66 : club.reputation === 2 ? 62 : 58;
    } else if (club.worldLeagueId === 'gua_liga') {
      base = club.reputation >= 3 ? 67 : club.reputation === 2 ? 63 : 59;
    } else if (club.worldLeagueId === 'concacaf_especial') {
      base = club.reputation >= 3 ? 65 : 61;
    } else if (club.worldLeagueId === 'egy_premier' || club.worldLeagueId === 'mar_botola' || club.worldLeagueId === 'alg_ligue1' || club.worldLeagueId === 'rsa_psl' || club.worldLeagueId === 'tun_ligue1' || club.worldLeagueId === 'tan_premier' || club.worldLeagueId === 'cod_linafoot' || club.worldLeagueId === 'ang_girabola' || club.worldLeagueId === 'sud_premier' || club.worldLeagueId === 'sen_ligue1' || club.worldLeagueId === 'nga_npfl' || club.worldLeagueId === 'moz_mocambola' || club.worldLeagueId === 'mli_premiere' || club.worldLeagueId === 'gha_premier' || club.worldLeagueId === 'civ_ligue1' || club.worldLeagueId === 'cmr_elite1' || club.worldLeagueId === 'irn_pro') {
      base = club.reputation >= 4 ? 72 : club.reputation === 3 ? 67 : 64;
    } else if (club.worldLeagueId === 'uzb_super' || club.worldLeagueId === 'tha_league1' || club.worldLeagueId === 'irq_stars') {
      base = club.reputation >= 4 ? 70 : club.reputation === 3 ? 66 : 62;
    } else if (club.worldLeagueId === 'ind_isl') {
      base = club.reputation >= 4 ? 69 : club.reputation === 3 ? 65 : 61;
    } else if (club.worldLeagueId === 'bhr_premier') {
      base = club.reputation >= 4 ? 68 : club.reputation === 3 ? 64 : 60;
    } else if (club.worldLeagueId === 'uae_pro' || club.worldLeagueId === 'qat_stars') {
      base = club.reputation >= 4 ? 73 : club.reputation === 3 ? 69 : 64;
    } else if (
      club.worldLeagueId === 'jpn_j1' ||
      club.worldLeagueId === 'kor_k1' ||
      club.worldLeagueId === 'chn_csl' ||
      club.worldLeagueId === 'aus_aleague'
    ) {
      base = club.reputation >= 4 ? 71 : club.reputation === 3 ? 68 : 66;
    } else {
      base = club.reputation >= 5 ? 78 : club.reputation === 4 ? 73 : club.reputation === 3 ? 69 : 66;
    }
  }

  return {
    def: Math.max(50, Math.min(91, base + defBias)),
    mei: Math.max(50, Math.min(91, base + meiBias)),
    ata: Math.max(50, Math.min(92, base + ataBias)),
  };
}

/**
 * Recalcula valor de mercado e salário mensal de forma contínua e coerente com Overall,
 * idade e prateleira econômica da divisão (evitando folha inflada na Série D / Estadual / Série C).
 */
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
  }
): { marketValue: number; wage: number } {
  const clampedOvr = Math.max(46, Math.min(94, Math.round(overall)));
  const ageValueFactor =
    age <= 21 ? 1.32 : age <= 25 ? 1.24 : age <= 29 ? 1.12 : age <= 32 ? 0.82 : 0.52;
  const ageWageFactor =
    age <= 20 ? 0.8 : age <= 24 ? 0.95 : age <= 30 ? 1.08 : age <= 33 ? 0.95 : 0.78;

  const resolvedDiv = clubContext?.division || division;
  const resolvedTier = clubContext
    ? getClubEconomyProfile({ ...clubContext, division: resolvedDiv })
    : getClubEconomyProfile({ division: resolvedDiv });

  const divValueMod =
    resolvedTier.tierId === 'EST'
      ? 0.58
      : resolvedTier.tierId === 'BR_D'
      ? 0.72
      : resolvedTier.tierId === 'BR_C' || resolvedTier.tierId === 'EU_4'
      ? 0.84
      : resolvedTier.tierId === 'TIER_LOWER_PRO'
      ? 0.88
      : resolvedTier.tierId === 'BR_B' || resolvedTier.tierId === 'EU_3' || resolvedTier.tierId === 'SA_MID'
      ? 0.94
      : resolvedTier.tierId === 'EU_TOP5' || resolvedTier.tierId === 'WL_ELITE'
      ? 1.08
      : 1.0;

  const rawValue =
    35_000 * Math.pow(1.205, Math.max(0, clampedOvr - 48)) * ageValueFactor * divValueMod;
  const roundStep = rawValue < 200_000 ? 10_000 : rawValue < 2_000_000 ? 50_000 : 100_000;
  const marketValue = Math.min(
    220_000_000,
    Math.max(
      resolvedTier.playerValueFloor,
      Math.round(rawValue / roundStep) * roundStep
    )
  );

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

function getDivisionOverallBounds(club: Club): { minDiv: number; maxDiv: number } {
  if (club.division === 'EU') {
    if (club.id.startsWith('eu_eng5_')) return { minDiv: 46, maxDiv: 62 };
    if (
      club.id.startsWith('eu_esp3_') ||
      club.id.startsWith('eu_ita3_') ||
      club.id.startsWith('eu_fra3_') ||
      club.id.startsWith('eu_ger3_')
    ) {
      return { minDiv: 52, maxDiv: 71 };
    }
    if (
      club.id.startsWith('eu_por2_') ||
      club.id.startsWith('eu_ned2_') ||
      club.id.startsWith('eu_bel2_') ||
      club.id.startsWith('eu_tur2_') ||
      club.id.startsWith('eu_gre2_') ||
      club.id.startsWith('eu_nor2_') ||
      club.id.startsWith('eu_den2_') ||
      club.id.startsWith('eu_sui2_') ||
      club.id.startsWith('eu_swe2_') ||
      club.id.startsWith('eu_sco2_')
    ) {
      return { minDiv: 52, maxDiv: 70 };
    }
    if (club.europeanLeagueId === 'eng_league_two') return { minDiv: 53, maxDiv: 68 };
    if (club.europeanLeagueId === 'eng_league_one') return { minDiv: 57, maxDiv: 74 };
    if (club.europeanLeagueId === 'eng_championship') return { minDiv: 61, maxDiv: 79 };
    if (
      club.europeanLeagueId === 'ger_bundesliga2' ||
      club.europeanLeagueId === 'fra_ligue2' ||
      club.europeanLeagueId === 'esp_laliga2' ||
      club.europeanLeagueId === 'ita_serie_b'
    ) {
      return { minDiv: 59, maxDiv: 78 };
    }
    if (
      club.europeanLeagueId === 'eng_premier' ||
      club.europeanLeagueId === 'esp_laliga' ||
      club.europeanLeagueId === 'ita_serie_a' ||
      club.europeanLeagueId === 'ger_bundesliga' ||
      club.europeanLeagueId === 'fra_ligue1'
    ) {
      return { minDiv: 64, maxDiv: 93 };
    }
    return { minDiv: 59, maxDiv: 84 };
  }

  if (club.division === 'WL') {
    if (club.worldLeagueId === 'can_cpl') return { minDiv: 56, maxDiv: 71 };
    if (club.worldLeagueId === 'crc_primera') return { minDiv: 56, maxDiv: 74 };
    if (club.worldLeagueId === 'jam_premier') return { minDiv: 53, maxDiv: 71 };
    if (club.worldLeagueId === 'hon_liga') return { minDiv: 55, maxDiv: 73 };
    if (club.worldLeagueId === 'pan_lpf') return { minDiv: 54, maxDiv: 72 };
    if (club.worldLeagueId === 'slv_primera') return { minDiv: 54, maxDiv: 72 };
    if (club.worldLeagueId === 'gua_liga') return { minDiv: 55, maxDiv: 73 };
    if (club.worldLeagueId === 'concacaf_especial') return { minDiv: 53, maxDiv: 71 };
    if (club.worldLeagueId === 'uae_pro' || club.worldLeagueId === 'qat_stars') return { minDiv: 58, maxDiv: 80 };
    if (club.worldLeagueId === 'irn_pro') return { minDiv: 57, maxDiv: 78 };
    if (club.worldLeagueId === 'uzb_super' || club.worldLeagueId === 'tha_league1' || club.worldLeagueId === 'irq_stars') return { minDiv: 55, maxDiv: 75 };
    if (club.worldLeagueId === 'ind_isl') return { minDiv: 54, maxDiv: 74 };
    if (club.worldLeagueId === 'bhr_premier') return { minDiv: 53, maxDiv: 73 };
    if (
      club.worldLeagueId === 'jpn_j1' ||
      club.worldLeagueId === 'kor_k1' ||
      club.worldLeagueId === 'chn_csl' ||
      club.worldLeagueId === 'aus_aleague' ||
      club.worldLeagueId === 'egy_premier' ||
      club.worldLeagueId === 'mar_botola' ||
      club.worldLeagueId === 'alg_ligue1' ||
      club.worldLeagueId === 'rsa_psl' ||
      club.worldLeagueId === 'tun_ligue1' ||
      club.worldLeagueId === 'tan_premier' ||
      club.worldLeagueId === 'cod_linafoot' ||
      club.worldLeagueId === 'ang_girabola' ||
      club.worldLeagueId === 'sud_premier' ||
      club.worldLeagueId === 'sen_ligue1' ||
      club.worldLeagueId === 'nga_npfl' ||
      club.worldLeagueId === 'moz_mocambola' ||
      club.worldLeagueId === 'mli_premiere' ||
      club.worldLeagueId === 'gha_premier' ||
      club.worldLeagueId === 'civ_ligue1' ||
      club.worldLeagueId === 'cmr_elite1'
    ) {
      return { minDiv: 59, maxDiv: 79 };
    }
    return { minDiv: 61, maxDiv: 83 };
  }

  if (club.division === 'A') return { minDiv: 62, maxDiv: 84 };
  if (club.division === 'B') return { minDiv: 56, maxDiv: 73 };
  if (club.division === 'C') return { minDiv: 51, maxDiv: 67 };
  if (club.division === 'D') return { minDiv: 46, maxDiv: 61 };
  if (club.division === 'EST') return { minDiv: 42, maxDiv: 57 };

  // SA
  if (club.id.startsWith('sa_arg2_')) return { minDiv: 53, maxDiv: 69 };
  if (club.id.startsWith('sa_bol2_')) return { minDiv: 50, maxDiv: 67 };
  if (club.id.startsWith('sa_chi2_')) return { minDiv: 54, maxDiv: 71 };
  if (club.id.startsWith('sa_col2_')) return { minDiv: 52, maxDiv: 70 };
  if (club.id.startsWith('sa_equ2_')) return { minDiv: 51, maxDiv: 69 };
  if (club.id.startsWith('sa_par2_')) return { minDiv: 50, maxDiv: 68 };
  if (club.id.startsWith('sa_per2_')) return { minDiv: 50, maxDiv: 68 };
  if (club.id.startsWith('sa_uru2_')) return { minDiv: 50, maxDiv: 68 };
  if (club.id.startsWith('sa_ven2_')) return { minDiv: 48, maxDiv: 67 };
  if (club.southAmericanLeagueId === 'liga_arg') return { minDiv: 59, maxDiv: 79 };
  if (
    club.southAmericanLeagueId === 'liga_per' ||
    club.southAmericanLeagueId === 'liga_bol' ||
    club.southAmericanLeagueId === 'liga_ven'
  ) {
    return { minDiv: 55, maxDiv: 74 };
  }
  return { minDiv: 57, maxDiv: 77 };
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
  const { minDiv, maxDiv } = getDivisionOverallBounds(club);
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
      : rawPlayer;
    const aiKey = makeAiOverallLookupKey(club.id, player.name);
    const normName = normalizePlayerLookupKey(player.name);

    const isGenericGenerated =
      player.id.startsWith(`${club.id}_gen_`) ||
      player.id.startsWith(`${club.id}_depth_`) ||
      player.id.startsWith(`${club.id}_p_`) ||
      player.id.startsWith('regen_');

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
    if (typeof clubCatalogOvr === 'number') {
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
    const { player, bucket, sectorTarget, baseOvr, isAnchored } = entry;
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

    const econ = recalculatePlayerEconomics(newOverall, player.age, club.division, club);
    const potential = Math.max(
      newOverall,
      computeRealisticPotential(newOverall, player.age, club.division)
    );

    return {
      ...player,
      overall: newOverall,
      seasonStartOverall: newOverall,
      potential,
      marketValue: econ.marketValue,
      wage: econ.wage,
      regressionProgress: preserveUserProgress ? (player.regressionProgress ?? 0) : 0,
      trainingProgress: preserveUserProgress ? (player.trainingProgress ?? ((idx * 13) % 45)) : ((idx * 13) % 35),
      evolutionsCount: preserveUserProgress ? (player.evolutionsCount ?? 0) : 0,
    };
  });

  // Pass 3 (Brasil & América do Sul): Garante que clubes sul-americanos com estrelas ancoradas também atinjam
  // exatamente as metas realistas de DEF/MEI/ATA preservando a hierarquia interna do elenco.
  const isSouthAmericanAligned =
    club.division === 'A' ||
    club.division === 'B' ||
    club.division === 'C' ||
    club.division === 'D' ||
    club.division === 'EST' ||
    club.division === 'SA';

  if (isSouthAmericanAligned && club.id !== 'fla') {
    const brazilShiftByBucket: Record<'DEF' | 'MEI' | 'ATA', number> = {
      DEF: 0,
      MEI: 0,
      ATA: 0,
    };
    (['DEF', 'MEI', 'ATA'] as const).forEach((bucketKey) => {
      const activePlayers = calibratedSquad.filter(
        (p, idx) => activeIndices.has(idx) && getPlayerSectorBucket(p) === bucketKey
      );
      if (activePlayers.length === 0) return;
      const bucketTarget =
        bucketKey === 'DEF' ? target.def : bucketKey === 'MEI' ? target.mei : target.ata;
      const avg = activePlayers.reduce((sum, p) => sum + p.overall, 0) / activePlayers.length;
      const diff = bucketTarget - avg;
      if (Math.abs(diff) >= 0.65) {
        brazilShiftByBucket[bucketKey] = Math.max(-8, Math.min(8, Math.round(diff)));
      }
    });

    if (
      brazilShiftByBucket.DEF !== 0 ||
      brazilShiftByBucket.MEI !== 0 ||
      brazilShiftByBucket.ATA !== 0
    ) {
      for (let i = 0; i < calibratedSquad.length; i++) {
        const p = calibratedSquad[i];
        const b = getPlayerSectorBucket(p);
        const rawShift = brazilShiftByBucket[b];
        if (rawShift === 0) continue;
        const appliedShift = activeIndices.has(i) ? rawShift : Math.round(rawShift * 0.75);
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
 * Limites anuais realistas de evolução e queda de OVR por faixa etária (padrão de futebol real):
 * - Sub-20: até +4 OVR/temporada (desacelera após +2); queda máxima -1
 * - 21–23: até +3 OVR/temporada (desacelera após +2); queda máxima -1
 * - 24–28 (Auge): até +2 OVR/temporada (desacelera após +1); queda máxima -1
 * - 29–31 (Experiente): até +1 OVR/temporada; queda máxima -2 (desacelera após -1)
 * - 32–34 (Veterano): até +1 OVR/temporada (só em grande fase); queda máxima -2 (desacelera após -1)
 * - 35+ (Fim de carreira): 0 subida; queda máxima -3 (desacelera após -2)
 */
export function getSeasonalOvrBounds(age: number): SeasonalOvrBounds {
  if (age <= 20) {
    return { maxSeasonUp: 4, softTaperUpAt: 2, maxSeasonDown: -1, softTaperDownAt: -1 };
  }
  if (age <= 23) {
    return { maxSeasonUp: 3, softTaperUpAt: 2, maxSeasonDown: -1, softTaperDownAt: -1 };
  }
  if (age <= 28) {
    return { maxSeasonUp: 2, softTaperUpAt: 1, maxSeasonDown: -1, softTaperDownAt: -1 };
  }
  if (age <= 31) {
    return { maxSeasonUp: 1, softTaperUpAt: 1, maxSeasonDown: -2, softTaperDownAt: -1 };
  }
  if (age <= 34) {
    return { maxSeasonUp: 1, softTaperUpAt: 1, maxSeasonDown: -2, softTaperDownAt: -1 };
  }
  return { maxSeasonUp: 0, softTaperUpAt: 0, maxSeasonDown: -3, softTaperDownAt: -2 };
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
 * Fator de retorno decrescente dentro da mesma temporada para evitar saltos ou quedas bruscas em poucos meses.
 */
export function getSeasonalProgressionMultiplier(
  player: Player,
  direction: 'UP' | 'DOWN'
): number {
  const bounds = getSeasonalOvrBounds(player.age);
  const delta = getPlayerInSeasonOvrDelta(player);
  if (direction === 'UP') {
    if (delta >= bounds.maxSeasonUp) return 0;
    if (delta >= bounds.softTaperUpAt) return 0.45;
    if (delta >= 1 && bounds.maxSeasonUp <= 2) return 0.65;
    return 1.0;
  }
  if (delta <= bounds.maxSeasonDown) return 0;
  if (delta <= bounds.softTaperDownAt) return 0.45;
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

  // Curva padronizada e gradual por faixa etária (evita saltos ou quedas exageradas em poucos jogos)
  const ageGrowthMult =
    player.age <= 19
      ? 1.28
      : player.age <= 22
      ? 1.12
      : player.age <= 25
      ? 0.92
      : player.age <= 28
      ? 0.72
      : player.age <= 31
      ? 0.42
      : player.age <= 34
      ? 0.22
      : 0.08;

  const ageDeclineMult =
    player.age <= 19
      ? 0.45
      : player.age <= 22
      ? 0.58
      : player.age <= 25
      ? 0.72
      : player.age <= 28
      ? 0.85
      : player.age <= 31
      ? 1.05
      : player.age <= 34
      ? 1.25
      : 1.45;

  const upSeasonMult = getSeasonalProgressionMultiplier(player, 'UP');
  const downSeasonMult = getSeasonalProgressionMultiplier(player, 'DOWN');

  let reasonTag: string | undefined;

  if (!params.participated) {
    // Reserva não utilizado:
    // - Jovem até 22 anos absorve evolução leve nos treinos do CT, mas precisa de minutos para dar salto.
    // - Maduro/veterano sem minutagem acumula perda gradual de ritmo ao longo de meses (não semanas).
    if (player.injuryWeeks === 0 && player.age <= 22 && currentOvr < maxPot && upSeasonMult > 0) {
      trainProg += 0.9 * (1 + effectiveTrainingBonus) * upSeasonMult;
    }
    if (
      player.injuryWeeks === 0 &&
      roundNum >= 10 &&
      matchesPlayed <= Math.max(2, Math.floor(roundNum * 0.16)) &&
      downSeasonMult > 0
    ) {
      if (player.age >= 32) {
        regProg += 2.6 * downSeasonMult;
      } else if (player.age >= 27) {
        regProg += 1.6 * downSeasonMult;
      }
    }
    if (player.age >= 33 && player.morale === 'Péssima' && downSeasonMult > 0) {
      regProg += 2.0 * downSeasonMult;
    }
  } else {
    // Multiplicador de sequência de jogos + consistência na temporada
    const rhythmMult =
      matchesPlayed >= 20 && seasonAvg >= 7.15
        ? 1.18
        : matchesPlayed >= 10 && seasonAvg >= 6.85
        ? 1.08
        : matchesPlayed >= 5 && seasonAvg >= 6.5
        ? 1.0
        : matchesPlayed >= 8 && seasonAvg > 0 && seasonAvg < 6.0
        ? 0.75
        : 0.94;

    const cleanSheet = params.teamGoalsAgainst === 0;
    const heavyConcede = params.teamGoalsAgainst >= 3;

    // 1. Impulso positivo (Boa atuação / desempenho consistente / destaque do setor)
    const strongPerformance =
      params.matchRating >= 7.0 ||
      params.goalsScoredByPlayer > 0 ||
      params.assistsByPlayer > 0 ||
      (bucket === 'DEF' && cleanSheet && params.teamResult !== 'LOSS');

    if (strongPerformance) {
      let gain = 4.2;
      if (params.matchRating >= 8.2) gain += 5.5;
      else if (params.matchRating >= 7.7) gain += 3.6;
      else if (params.matchRating >= 7.2) gain += 2.0;

      if (params.goalsScoredByPlayer > 0) gain += Math.min(3, params.goalsScoredByPlayer) * 2.6;
      if (params.assistsByPlayer > 0) gain += Math.min(3, params.assistsByPlayer) * 1.8;
      if (bucket === 'DEF' && cleanSheet) gain += 2.6;
      if (bucket === 'MEI' && params.teamResult === 'WIN') gain += 1.4;
      if (params.teamResult === 'WIN') gain += 1.2;
      // Consistência de grande temporada sustenta o avanço sem explodir
      if (matchesPlayed >= 12 && seasonAvg >= 7.25) gain += 2.0;

      const totalGain =
        gain * ageGrowthMult * rhythmMult * (1 + effectiveTrainingBonus) * upSeasonMult;

      // Potencial Dinâmico: exige temporada longa e realmente acima da curva para expandir teto
      const eligibleForDynamicPotential =
        currentOvr >= maxPot &&
        maxPot < 93 &&
        upSeasonMult > 0 &&
        ((player.age <= 24 && matchesPlayed >= 18 && seasonAvg >= 7.35) ||
          (player.age <= 27 && matchesPlayed >= 24 && seasonAvg >= 7.55) ||
          (player.age <= 26 && ((player.goals || 0) >= 20 || (player.assists || 0) >= 14)));

      if (totalGain > 0 && (currentOvr < maxPot || eligibleForDynamicPotential)) {
        trainProg += totalGain;
      }
      regProg = Math.max(0, regProg - 14);
    } else if (params.matchRating <= 5.7 || (params.teamResult === 'LOSS' && params.matchRating < 6.1)) {
      // 2. Queda de rendimento / má fase (progressiva: exige sequência ruim, não 2 jogos ruins)
      let lossRisk = 4.5;
      if (params.matchRating <= 5.2) lossRisk += 4.5;
      if (bucket === 'DEF' && heavyConcede) lossRisk += 3.5;
      if (bucket === 'ATA' && params.teamGoalsFor === 0 && params.teamResult === 'LOSS') lossRisk += 2.6;
      if (bucket === 'MEI' && params.teamGoalsAgainst - params.teamGoalsFor >= 2) lossRisk += 2.6;
      if (player.morale === 'Baixa' || player.morale === 'Péssima') lossRisk += 2.2;
      if (matchesPlayed >= 10 && seasonAvg > 0 && seasonAvg < 6.05) lossRisk += 2.4;

      if (downSeasonMult > 0) {
        regProg += lossRisk * ageDeclineMult * downSeasonMult;
      }
      trainProg = Math.max(0, trainProg - 4.5);
    } else {
      // Atuação regular com minutos em campo: progressão discreta e constante
      if (currentOvr < maxPot && upSeasonMult > 0) {
        trainProg += 1.9 * ageGrowthMult * rhythmMult * (1 + effectiveTrainingBonus) * upSeasonMult;
      }
      regProg = Math.max(0, regProg - 5);
    }
  }

  let deltaOvr: -1 | 0 | 1 = 0;

  // Potencial dinâmico aplicado quando o jogador em temporada brilhante bate 100% no teto
  if (
    trainProg >= 100 &&
    currentOvr >= maxPot &&
    maxPot < 93 &&
    canPlayerShiftOvrInSeason(player, 'UP')
  ) {
    const canBreakCeiling =
      (player.age <= 24 && matchesPlayed >= 18 && seasonAvg >= 7.35) ||
      (player.age <= 27 && matchesPlayed >= 24 && seasonAvg >= 7.55) ||
      (player.age <= 26 && ((player.goals || 0) >= 20 || (player.assists || 0) >= 14));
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

  // Idade regula a absorção de treino físico/técnico diário
  const ageFactor =
    player.age <= 20
      ? 1.25
      : player.age <= 23
      ? 0.95
      : player.age <= 26
      ? 0.58
      : player.age <= 29
      ? 0.28
      : player.age <= 31
      ? 0.12
      : 0; // 32+ não sobe OVR passivamente só por passar dias; depende de atuações em campo

  if (ageFactor <= 0) return player;

  const matches = player.matches || 0;
  const avg = player.ratingAverage || 0;

  // Ritmo de jogos + desempenho na temporada
  let formFactor = 0.95;
  if (matches >= 8 && avg >= 7.15) {
    formFactor = 1.22;
  } else if (matches >= 4 && avg >= 6.65) {
    formFactor = 1.06;
  } else if (matches >= 6 && avg > 0 && avg < 6.0) {
    formFactor = 0.35;
  } else if (params.currentRound >= 10 && matches <= 1 && player.age >= 23) {
    formFactor = 0.2;
  }

  // Nível do CT de Treinamento contribui suavemente (Nv.1: 0.92x até Nv.5: 1.24x)
  const rawCtLevel = params.club?.finances?.trainingFacilityLevel ?? 2;
  const ctLevelClamped = Math.max(1, Math.min(5, rawCtLevel));
  const ctDailyMult = 0.84 + ctLevelClamped * 0.08;

  const baseDaily = player.isStarter ? 0.32 : 0.22;
  const rawGain =
    baseDaily *
    ageFactor *
    formFactor *
    ctDailyMult *
    params.roleMult *
    params.sub23Mult *
    upSeasonMult;
  const gain = Math.round(rawGain * 10) / 10;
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
  if (totalScore >= 54) rawDelta = 2;
  else if (totalScore >= 22) rawDelta = 1;
  else if (totalScore <= -40) rawDelta = -2;
  else if (totalScore <= -16) rawDelta = -1;

  // Respeitar limites do ajuste de fim de temporada por idade
  rawDelta = Math.max(maxEndDown, Math.min(maxEndUp, rawDelta));

  // Jogador jovem que quase não jogou não pode subir +2 só pela idade
  if (matches < 8 && rawDelta > 1) {
    rawDelta = matches >= 3 && newAge <= 19 ? 1 : 0;
  }
  if (matches === 0 && rawDelta > 0) {
    rawDelta = 0;
  }

  // Envelopar o total anual (variação durante a temporada + consolidação de fim de ano)
  // Assim evita empilhar +4 na temporada + +3 no fim do ano, ou -3 na temporada + -3 no fim do ano!
  const annualBounds = getSeasonalOvrBounds(player.age);
  const annualMaxUp =
    newAge <= 20 && totalScore >= 58
      ? annualBounds.maxSeasonUp + 1 // Até +5 apenas em temporada histórica de prodígio Sub-20
      : annualBounds.maxSeasonUp;
  const annualMaxDown = annualBounds.maxSeasonDown;

  if (rawDelta > 0) {
    const remainingUpRoom = Math.max(0, annualMaxUp - inSeasonDelta);
    rawDelta = Math.min(rawDelta, remainingUpRoom);
  } else if (rawDelta < 0) {
    const remainingDownRoom = Math.min(0, annualMaxDown - inSeasonDelta);
    rawDelta = Math.max(rawDelta, remainingDownRoom);
  }

  // Potencial Dinâmico no fim de temporada: temporada realmente extraordinária expande teto em +1
  if (
    (rawDelta > 0 || inSeasonDelta >= 2) &&
    newAge <= 26 &&
    totalScore >= 48 &&
    matches >= 20 &&
    maxPot < 94
  ) {
    maxPot = Math.min(94, maxPot + 1);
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
    const updatedEcon = recalculatePlayerEconomics(newOverall, newAge, club.division, club);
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

      let trainProg = p.trainingProgress ?? 20;
      let regProg = p.regressionProgress ?? 0;
      let curOvr = p.overall;
      const maxPot = p.potential ?? computeRealisticPotential(curOvr, p.age, club.division);
      const upSeasonMult = getSeasonalProgressionMultiplier(p, 'UP');
      const downSeasonMult = getSeasonalProgressionMultiplier(p, 'DOWN');

      // Cálculo equilibrado por setor (evita inflação descontrolada da CPU: máx ±2 OVR/temporada)
      const cpuSeasonStart = p.seasonStartOverall ?? curOvr;
      const cpuInSeasonDelta = curOvr - cpuSeasonStart;
      const cpuCanGoUp = cpuInSeasonDelta < (p.age <= 22 ? 2 : 1);
      const cpuCanGoDown = cpuInSeasonDelta > (p.age >= 32 ? -2 : -1);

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
        const ageBoost = p.age <= 21 ? 1.1 : p.age <= 25 ? 0.8 : p.age <= 29 ? 0.45 : 0.15;
        trainProg += sectorScore * partWeight * ageBoost * upSeasonMult;
        regProg = Math.max(0, regProg - 5);
      } else if (sectorScore < 0 && downSeasonMult > 0 && cpuCanGoDown) {
        const agePenalty = p.age >= 32 ? 1.25 : p.age >= 29 ? 1.0 : 0.72;
        regProg += Math.abs(sectorScore) * partWeight * agePenalty * downSeasonMult;
        trainProg = Math.max(0, trainProg - 4);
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
