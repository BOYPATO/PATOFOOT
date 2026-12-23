import {
  Club,
  CompetitionType,
  Fixture,
  InboxMessage,
  Standing,
  WorldContinentalId,
  WorldLeagueId,
} from '../types/game';
import { generateInitialStandings } from '../data/initialData';
import {
  assignVariedMatchDaySlot,
  getAfricaSplitLeagueScheduleDates,
  getJapanJ1LeagueScheduleDates,
  getKoreaK1LeagueScheduleDates,
  getChinaSuperLeagueScheduleDates,
  getAustraliaALeagueScheduleDates,
  getRoundDate,
  getRussiaLeagueScheduleDates,
  getSaudiLeagueScheduleDates,
  getSeasonStartDate,
} from './calendarUtils';
import { formatMoney } from './prizeEngine';
import { generateUsaMlsSeason, resolveMlsCupChampionId } from './usaMlsEngine';
import { generateSudanPremierSeason, resolveSudanChampionId } from './sudanPremierEngine';
import {
  generateNewZealandLeagueSeason,
  resolveNewZealandChampionId,
} from './newZealandLeagueEngine';
import { KOREA_COPA_EXTRA_2026 } from '../data/koreaCopaExtra2026';
import { CHINA_COPA_EXTRA_2026 } from '../data/chinaCopaExtra2026';
import { SAUDI_COPA_EXTRA_2026 } from '../data/saudiCopaExtra2026';
import { RUSSIA_COPA_EXTRA_2026 } from '../data/russiaCopaExtra2026';
import { JAPAN_COPA_EXTRA_2026 } from '../data/japanCopaExtra2026';
import { AUSTRALIA_COPA_EXTRA_2026 } from '../data/australiaCopaExtra2026';
import { COSTA_RICA_COPA_EXTRA_2026 } from '../data/costaRicaCopaExtra2026';
import { JAMAICA_COPA_EXTRA_2026 } from '../data/jamaicaCopaExtra2026';
import { HONDURAS_COPA_EXTRA_2026 } from '../data/hondurasCopaExtra2026';
import { PANAMA_COPA_EXTRA_2026 } from '../data/panamaCopaExtra2026';
import { EL_SALVADOR_COPA_EXTRA_2026 } from '../data/elSalvadorCopaExtra2026';
import { GUATEMALA_COPA_EXTRA_2026 } from '../data/guatemalaCopaExtra2026';
import { USA_COPA_EXTRA_2026 } from '../data/usaCopaExtra2026';
import { MEXICO_COPA_EXTRA_2026 } from '../data/mexicoCopaExtra2026';
import { CANADA_COPA_EXTRA_2026 } from '../data/canadaCopaExtra2026';
import { UAE_COPA_EXTRA_2026 } from '../data/uaeCopaExtra2026';
import { QATAR_COPA_EXTRA_2026 } from '../data/qatarCopaExtra2026';
import { IRAN_COPA_EXTRA_2026 } from '../data/iranCopaExtra2026';
import { INDIA_COPA_EXTRA_2026 } from '../data/indiaCopaExtra2026';
import { BAHRAIN_COPA_EXTRA_2026 } from '../data/bahrainCopaExtra2026';
import { EGYPT_COPA_EXTRA_2026 } from '../data/egyptCopaExtra2026';
import { MOROCCO_COPA_EXTRA_2026 } from '../data/moroccoCopaExtra2026';
import { ALGERIA_COPA_EXTRA_2026 } from '../data/algeriaCopaExtra2026';
import { SOUTH_AFRICA_COPA_EXTRA_2026 } from '../data/southAfricaCopaExtra2026';
import { TUNISIA_COPA_EXTRA_2026 } from '../data/tunisiaCopaExtra2026';
import { TANZANIA_COPA_EXTRA_2026 } from '../data/tanzaniaCopaExtra2026';
import { DR_CONGO_COPA_EXTRA_2026 } from '../data/drCongoCopaExtra2026';
import { ANGOLA_COPA_EXTRA_2026 } from '../data/angolaCopaExtra2026';
import { SENEGAL_COPA_EXTRA_2026 } from '../data/senegalCopaExtra2026';
import { NIGERIA_COPA_EXTRA_2026 } from '../data/nigeriaCopaExtra2026';
import { MOZAMBIQUE_COPA_EXTRA_2026 } from '../data/mozambiqueCopaExtra2026';
import { MALI_COPA_EXTRA_2026 } from '../data/maliCopaExtra2026';
import { GHANA_COPA_EXTRA_2026 } from '../data/ghanaCopaExtra2026';
import { IVORY_COAST_COPA_EXTRA_2026 } from '../data/ivoryCoastCopaExtra2026';
import { CAMEROON_COPA_EXTRA_2026 } from '../data/cameroonCopaExtra2026';

const EXTRA_CUP_ONLY_CLUB_IDS = new Set<string>([
  ...KOREA_COPA_EXTRA_2026.map((c) => c.id),
  ...CHINA_COPA_EXTRA_2026.map((c) => c.id),
  ...SAUDI_COPA_EXTRA_2026.map((c) => c.id),
  ...RUSSIA_COPA_EXTRA_2026.map((c) => c.id),
  ...JAPAN_COPA_EXTRA_2026.map((c) => c.id),
  ...AUSTRALIA_COPA_EXTRA_2026.map((c) => c.id),
  ...COSTA_RICA_COPA_EXTRA_2026.map((c) => c.id),
  ...JAMAICA_COPA_EXTRA_2026.map((c) => c.id),
  ...HONDURAS_COPA_EXTRA_2026.map((c) => c.id),
  ...PANAMA_COPA_EXTRA_2026.map((c) => c.id),
  ...EL_SALVADOR_COPA_EXTRA_2026.map((c) => c.id),
  ...GUATEMALA_COPA_EXTRA_2026.map((c) => c.id),
  ...USA_COPA_EXTRA_2026.map((c) => c.id),
  ...MEXICO_COPA_EXTRA_2026.map((c) => c.id),
  ...CANADA_COPA_EXTRA_2026.map((c) => c.id),
  ...UAE_COPA_EXTRA_2026.map((c) => c.id),
  ...QATAR_COPA_EXTRA_2026.map((c) => c.id),
  ...IRAN_COPA_EXTRA_2026.map((c) => c.id),
  ...INDIA_COPA_EXTRA_2026.map((c) => c.id),
  ...BAHRAIN_COPA_EXTRA_2026.map((c) => c.id),
  ...EGYPT_COPA_EXTRA_2026.map((c) => c.id),
  ...MOROCCO_COPA_EXTRA_2026.map((c) => c.id),
  ...ALGERIA_COPA_EXTRA_2026.map((c) => c.id),
  ...SOUTH_AFRICA_COPA_EXTRA_2026.map((c) => c.id),
  ...TUNISIA_COPA_EXTRA_2026.map((c) => c.id),
  ...TANZANIA_COPA_EXTRA_2026.map((c) => c.id),
  ...DR_CONGO_COPA_EXTRA_2026.map((c) => c.id),
  ...ANGOLA_COPA_EXTRA_2026.map((c) => c.id),
  ...SENEGAL_COPA_EXTRA_2026.map((c) => c.id),
  ...NIGERIA_COPA_EXTRA_2026.map((c) => c.id),
  ...MOZAMBIQUE_COPA_EXTRA_2026.map((c) => c.id),
  ...MALI_COPA_EXTRA_2026.map((c) => c.id),
  ...GHANA_COPA_EXTRA_2026.map((c) => c.id),
  ...IVORY_COAST_COPA_EXTRA_2026.map((c) => c.id),
  ...CAMEROON_COPA_EXTRA_2026.map((c) => c.id),
]);

export function isExtraCupOnlyClubId(clubId?: string | null): boolean {
  return Boolean(clubId && EXTRA_CUP_ONLY_CLUB_IDS.has(clubId));
}

export type WorldMacroRegion = 'AMERICA_NORTE' | 'ASIA_RUSSIA' | 'AFRICA' | 'OCEANIA';

export interface WorldLeagueMeta {
  id: WorldLeagueId;
  country: string;
  macroRegion: WorldMacroRegion;
  macroRegionLabel: string;
  confederationCode: 'CONCACAF' | 'AFC' | 'UEFA/RPL' | 'CAF' | 'OFC';
  name: string;
  shortName: string;
  flagEmoji: string;
  primaryColor: string;
  clubsCount: number;
  totalRounds: number;
  internationalBerths: number; // Vagas para a Champions Internacional FIFA (soma 32 clubes!)
  relegationSlots: number;
  championPrize: number;
  runnerUpPrize: number;
}

export const WORLD_LEAGUE_IDS: WorldLeagueId[] = [
  'usa_mls',
  'mex_ligamx',
  'can_cpl',
  'crc_primera',
  'jam_premier',
  'hon_liga',
  'pan_lpf',
  'slv_primera',
  'gua_liga',
  'concacaf_especial',
  'sau_pro',
  'uae_pro',
  'qat_stars',
  'irn_pro',
  'uzb_super',
  'tha_league1',
  'irq_stars',
  'ind_isl',
  'bhr_premier',
  'jpn_j1',
  'kor_k1',
  'chn_csl',
  'aus_aleague',
  'rus_premier',
  'egy_premier',
  'mar_botola',
  'alg_ligue1',
  'rsa_psl',
  'tun_ligue1',
  'tan_premier',
  'cod_linafoot',
  'ang_girabola',
  'sud_premier',
  'sen_ligue1',
  'nga_npfl',
  'moz_mocambola',
  'mli_premiere',
  'gha_premier',
  'civ_ligue1',
  'cmr_elite1',
  'nzl_national',
];

export const NORTH_AMERICAN_LEAGUE_IDS: WorldLeagueId[] = ['usa_mls', 'mex_ligamx', 'can_cpl', 'crc_primera', 'jam_premier', 'hon_liga', 'pan_lpf', 'slv_primera', 'gua_liga', 'concacaf_especial'];
export const ASIA_RUSSIA_LEAGUE_IDS: WorldLeagueId[] = ['sau_pro', 'uae_pro', 'qat_stars', 'irn_pro', 'uzb_super', 'tha_league1', 'irq_stars', 'ind_isl', 'bhr_premier', 'jpn_j1', 'kor_k1', 'chn_csl', 'aus_aleague', 'rus_premier'];
export const AFRICA_LEAGUE_IDS: WorldLeagueId[] = ['egy_premier', 'mar_botola', 'alg_ligue1', 'rsa_psl', 'tun_ligue1', 'tan_premier', 'cod_linafoot', 'ang_girabola', 'sud_premier', 'sen_ligue1', 'nga_npfl', 'moz_mocambola', 'mli_premiere', 'gha_premier', 'civ_ligue1', 'cmr_elite1'];
export const OCEANIA_LEAGUE_IDS: WorldLeagueId[] = ['nzl_national'];
export const SPLIT_YEAR_WORLD_LEAGUE_IDS: WorldLeagueId[] = [
  'sau_pro',
  'uae_pro',
  'qat_stars',
  'irn_pro',
  'uzb_super',
  'tha_league1',
  'irq_stars',
  'ind_isl',
  'bhr_premier',
  'jpn_j1',
  'kor_k1',
  'chn_csl',
  'aus_aleague',
  'rus_premier',
  'egy_premier',
  'mar_botola',
  'alg_ligue1',
  'rsa_psl',
  'tun_ligue1',
  'tan_premier',
  'cod_linafoot',
  'ang_girabola',
  'sud_premier',
  'sen_ligue1',
  'nga_npfl',
  'moz_mocambola',
  'mli_premiere',
  'gha_premier',
  'civ_ligue1',
  'cmr_elite1',
  'nzl_national',
];
export const JAN_DEC_WORLD_LEAGUE_IDS: WorldLeagueId[] = [
  'usa_mls',
  'mex_ligamx',
  'can_cpl',
  'crc_primera',
  'jam_premier',
  'hon_liga',
  'pan_lpf',
  'slv_primera',
  'gua_liga',
  'concacaf_especial',
];

export function isAsiaRussiaLeague(comp: CompetitionType | string): boolean {
  return (ASIA_RUSSIA_LEAGUE_IDS as string[]).includes(comp);
}

export function isAfricaLeague(comp: CompetitionType | string): boolean {
  return (AFRICA_LEAGUE_IDS as string[]).includes(comp);
}

export function isOceaniaLeague(comp: CompetitionType | string): boolean {
  return (OCEANIA_LEAGUE_IDS as string[]).includes(comp);
}

export function isSplitYearWorldLeague(comp: CompetitionType | string): boolean {
  return (SPLIT_YEAR_WORLD_LEAGUE_IDS as string[]).includes(comp);
}

// Soma exata de vagas na Champions Internacional FIFA (32 clubes em 8 grupos A-H):
// Arábia Saudita (6) + EUA (4) + México (4) + Canadá (2) + Japão (4) + Rússia (4) + Egito (4) + Marrocos (4) = 32 clubes!
export const WORLD_LEAGUES_META: Record<WorldLeagueId, WorldLeagueMeta> = {
  usa_mls: {
    id: 'usa_mls',
    country: 'Estados Unidos',
    macroRegion: 'AMERICA_NORTE',
    macroRegionLabel: 'América do Norte',
    confederationCode: 'CONCACAF',
    name: 'Major League Soccer (MLS)',
    shortName: 'MLS (EUA)',
    flagEmoji: '🇺🇸',
    primaryColor: '#2563EB',
    clubsCount: 30,
    totalRounds: 34,
    internationalBerths: 4,
    relegationSlots: 0,
    championPrize: 48_000_000,
    runnerUpPrize: 24_000_000,
  },
  mex_ligamx: {
    id: 'mex_ligamx',
    country: 'México',
    macroRegion: 'AMERICA_NORTE',
    macroRegionLabel: 'América do Norte',
    confederationCode: 'CONCACAF',
    name: 'Liga BBVA MX (México)',
    shortName: 'Liga MX',
    flagEmoji: '🇲🇽',
    primaryColor: '#16A34A',
    clubsCount: 18,
    totalRounds: 34,
    internationalBerths: 4,
    relegationSlots: 2,
    championPrize: 38_000_000,
    runnerUpPrize: 19_000_000,
  },
  can_cpl: {
    id: 'can_cpl',
    country: 'Canadá',
    macroRegion: 'AMERICA_NORTE',
    macroRegionLabel: 'América do Norte',
    confederationCode: 'CONCACAF',
    name: 'Canadian Premier League (CPL)',
    shortName: 'Liga Canadá (CPL)',
    flagEmoji: '🇨🇦',
    primaryColor: '#DC2626',
    clubsCount: 8,
    totalRounds: 28,
    internationalBerths: 2,
    relegationSlots: 0,
    championPrize: 18_000_000,
    runnerUpPrize: 9_000_000,
  },
  crc_primera: {
    id: 'crc_primera',
    country: 'Costa Rica',
    macroRegion: 'AMERICA_NORTE',
    macroRegionLabel: 'América do Norte',
    confederationCode: 'CONCACAF',
    name: 'Primera División (Costa Rica)',
    shortName: 'Liga Costa Rica',
    flagEmoji: '🇨🇷',
    primaryColor: '#DC2626',
    clubsCount: 10,
    totalRounds: 18,
    internationalBerths: 0,
    relegationSlots: 1,
    championPrize: 14_000_000,
    runnerUpPrize: 7_000_000,
  },
  jam_premier: {
    id: 'jam_premier',
    country: 'Jamaica',
    macroRegion: 'AMERICA_NORTE',
    macroRegionLabel: 'América do Norte',
    confederationCode: 'CONCACAF',
    name: 'Jamaica Premier League',
    shortName: 'Liga Jamaica',
    flagEmoji: '🇯🇲',
    primaryColor: '#15803D',
    clubsCount: 14,
    totalRounds: 26,
    internationalBerths: 0,
    relegationSlots: 2,
    championPrize: 10_000_000,
    runnerUpPrize: 5_000_000,
  },
  hon_liga: {
    id: 'hon_liga',
    country: 'Honduras',
    macroRegion: 'AMERICA_NORTE',
    macroRegionLabel: 'América do Norte',
    confederationCode: 'CONCACAF',
    name: 'Liga Nacional (Honduras)',
    shortName: 'Liga Honduras',
    flagEmoji: '🇭🇳',
    primaryColor: '#0284C7',
    clubsCount: 12,
    totalRounds: 22,
    internationalBerths: 0,
    relegationSlots: 1,
    championPrize: 12_000_000,
    runnerUpPrize: 6_000_000,
  },
  pan_lpf: {
    id: 'pan_lpf',
    country: 'Panamá',
    macroRegion: 'AMERICA_NORTE',
    macroRegionLabel: 'América do Norte',
    confederationCode: 'CONCACAF',
    name: 'Liga Panameña de Fútbol',
    shortName: 'LPF (Panamá)',
    flagEmoji: '🇵🇦',
    primaryColor: '#DC2626',
    clubsCount: 12,
    totalRounds: 22,
    internationalBerths: 0,
    relegationSlots: 1,
    championPrize: 12_000_000,
    runnerUpPrize: 6_000_000,
  },
  slv_primera: {
    id: 'slv_primera',
    country: 'El Salvador',
    macroRegion: 'AMERICA_NORTE',
    macroRegionLabel: 'América do Norte',
    confederationCode: 'CONCACAF',
    name: 'Primera División (El Salvador)',
    shortName: 'Liga El Salvador',
    flagEmoji: '🇸🇻',
    primaryColor: '#1D4ED8',
    clubsCount: 12,
    totalRounds: 22,
    internationalBerths: 0,
    relegationSlots: 1,
    championPrize: 12_000_000,
    runnerUpPrize: 6_000_000,
  },
  gua_liga: {
    id: 'gua_liga',
    country: 'Guatemala',
    macroRegion: 'AMERICA_NORTE',
    macroRegionLabel: 'América do Norte',
    confederationCode: 'CONCACAF',
    name: 'Liga Nacional (Guatemala)',
    shortName: 'Liga Guatemala',
    flagEmoji: '🇬🇹',
    primaryColor: '#0284C7',
    clubsCount: 12,
    totalRounds: 22,
    internationalBerths: 0,
    relegationSlots: 2,
    championPrize: 14_000_000,
    runnerUpPrize: 7_000_000,
  },
  concacaf_especial: {
    id: 'concacaf_especial',
    country: 'CONCACAF Especial',
    macroRegion: 'AMERICA_NORTE',
    macroRegionLabel: 'América do Norte',
    confederationCode: 'CONCACAF',
    name: 'Liga Especial (CONCACAF)',
    shortName: 'Liga Especial',
    flagEmoji: '🌎',
    primaryColor: '#0EA5E9',
    clubsCount: 12,
    totalRounds: 22,
    internationalBerths: 0,
    relegationSlots: 0,
    championPrize: 16_000_000,
    runnerUpPrize: 8_000_000,
  },
  sau_pro: {
    id: 'sau_pro',
    country: 'Arábia Saudita',
    macroRegion: 'ASIA_RUSSIA',
    macroRegionLabel: 'Ásia & Rússia',
    confederationCode: 'AFC',
    name: 'Roshn Saudi Pro League',
    shortName: 'Saudi Pro League',
    flagEmoji: '🇸🇦',
    primaryColor: '#10B981',
    clubsCount: 18,
    totalRounds: 34,
    internationalBerths: 6,
    relegationSlots: 3,
    championPrize: 95_000_000,
    runnerUpPrize: 48_000_000,
  },
  uae_pro: {
    id: 'uae_pro',
    country: 'Emirados Árabes Unidos',
    macroRegion: 'ASIA_RUSSIA',
    macroRegionLabel: 'Ásia & Rússia',
    confederationCode: 'AFC',
    name: 'ADNOC UAE Pro League',
    shortName: 'UAE Pro League',
    flagEmoji: '🇦🇪',
    primaryColor: '#16A34A',
    clubsCount: 14,
    totalRounds: 26,
    internationalBerths: 3,
    relegationSlots: 2,
    championPrize: 32_000_000,
    runnerUpPrize: 16_000_000,
  },
  qat_stars: {
    id: 'qat_stars',
    country: 'Catar',
    macroRegion: 'ASIA_RUSSIA',
    macroRegionLabel: 'Ásia & Rússia',
    confederationCode: 'AFC',
    name: 'Qatar Stars League',
    shortName: 'Stars League (CAT)',
    flagEmoji: '🇶🇦',
    primaryColor: '#881337',
    clubsCount: 12,
    totalRounds: 22,
    internationalBerths: 3,
    relegationSlots: 2,
    championPrize: 30_000_000,
    runnerUpPrize: 15_000_000,
  },
  irn_pro: {
    id: 'irn_pro',
    country: 'Irã',
    macroRegion: 'ASIA_RUSSIA',
    macroRegionLabel: 'Ásia & Rússia',
    confederationCode: 'AFC',
    name: 'Iran Pro League',
    shortName: 'Iran Pro League',
    flagEmoji: '🇮🇷',
    primaryColor: '#15803d',
    clubsCount: 18,
    totalRounds: 34,
    internationalBerths: 3,
    relegationSlots: 2,
    championPrize: 22_000_000,
    runnerUpPrize: 11_000_000,
  },
  uzb_super: {
    id: 'uzb_super',
    country: 'Uzbequistão',
    macroRegion: 'ASIA_RUSSIA',
    macroRegionLabel: 'Ásia & Rússia',
    confederationCode: 'AFC',
    name: 'Uzbekistan Super League',
    shortName: 'Super League (UZB)',
    flagEmoji: '🇺🇿',
    primaryColor: '#0284c7',
    clubsCount: 16,
    totalRounds: 30,
    internationalBerths: 3,
    relegationSlots: 2,
    championPrize: 16_000_000,
    runnerUpPrize: 8_000_000,
  },
  tha_league1: {
    id: 'tha_league1',
    country: 'Tailândia',
    macroRegion: 'ASIA_RUSSIA',
    macroRegionLabel: 'Ásia & Rússia',
    confederationCode: 'AFC',
    name: 'Thai League 1',
    shortName: 'Thai League 1',
    flagEmoji: '🇹🇭',
    primaryColor: '#1e3a8a',
    clubsCount: 16,
    totalRounds: 30,
    internationalBerths: 3,
    relegationSlots: 3,
    championPrize: 18_000_000,
    runnerUpPrize: 9_000_000,
  },
  irq_stars: {
    id: 'irq_stars',
    country: 'Iraque',
    macroRegion: 'ASIA_RUSSIA',
    macroRegionLabel: 'Ásia & Rússia',
    confederationCode: 'AFC',
    name: 'Iraq Stars League',
    shortName: 'Iraq Stars League',
    flagEmoji: '🇮🇶',
    primaryColor: '#15803d',
    clubsCount: 20,
    totalRounds: 38,
    internationalBerths: 3,
    relegationSlots: 2,
    championPrize: 18_000_000,
    runnerUpPrize: 9_000_000,
  },
  ind_isl: {
    id: 'ind_isl',
    country: 'Índia',
    macroRegion: 'ASIA_RUSSIA',
    macroRegionLabel: 'Ásia & Rússia',
    confederationCode: 'AFC',
    name: 'Indian Super League',
    shortName: 'Indian Super League',
    flagEmoji: '🇮🇳',
    primaryColor: '#ea580c',
    clubsCount: 13,
    totalRounds: 24,
    internationalBerths: 2,
    relegationSlots: 1,
    championPrize: 18_000_000,
    runnerUpPrize: 9_000_000,
  },
  bhr_premier: {
    id: 'bhr_premier',
    country: 'Bahrein',
    macroRegion: 'ASIA_RUSSIA',
    macroRegionLabel: 'Ásia & Rússia',
    confederationCode: 'AFC',
    name: 'Bahrain Premier League',
    shortName: 'Bahrain Premier',
    flagEmoji: '🇧🇭',
    primaryColor: '#dc2626',
    clubsCount: 12,
    totalRounds: 22,
    internationalBerths: 2,
    relegationSlots: 2,
    championPrize: 16_000_000,
    runnerUpPrize: 8_000_000,
  },
  jpn_j1: {
    id: 'jpn_j1',
    country: 'Japão',
    macroRegion: 'ASIA_RUSSIA',
    macroRegionLabel: 'Ásia & Rússia',
    confederationCode: 'AFC',
    name: 'Meiji Yasuda J1 League',
    shortName: 'J1 League (Japão)',
    flagEmoji: '🇯🇵',
    primaryColor: '#E11D48',
    clubsCount: 20,
    totalRounds: 38,
    internationalBerths: 4,
    relegationSlots: 3,
    championPrize: 36_000_000,
    runnerUpPrize: 18_000_000,
  },
  kor_k1: {
    id: 'kor_k1',
    country: 'Coreia do Sul',
    macroRegion: 'ASIA_RUSSIA',
    macroRegionLabel: 'Ásia & Rússia',
    confederationCode: 'AFC',
    name: 'Hana Bank K League 1',
    shortName: 'K League 1 (Coreia)',
    flagEmoji: '🇰🇷',
    primaryColor: '#1E3A8A',
    clubsCount: 12,
    totalRounds: 22,
    internationalBerths: 3,
    relegationSlots: 2,
    championPrize: 28_000_000,
    runnerUpPrize: 14_000_000,
  },
  chn_csl: {
    id: 'chn_csl',
    country: 'China',
    macroRegion: 'ASIA_RUSSIA',
    macroRegionLabel: 'Ásia & Rússia',
    confederationCode: 'AFC',
    name: 'Chinese Super League',
    shortName: 'Super League (China)',
    flagEmoji: '🇨🇳',
    primaryColor: '#DC2626',
    clubsCount: 16,
    totalRounds: 30,
    internationalBerths: 3,
    relegationSlots: 2,
    championPrize: 32_000_000,
    runnerUpPrize: 16_000_000,
  },
  aus_aleague: {
    id: 'aus_aleague',
    country: 'Austrália',
    macroRegion: 'ASIA_RUSSIA',
    macroRegionLabel: 'Ásia & Rússia',
    confederationCode: 'AFC',
    name: 'Isuzu UTE A-League Men',
    shortName: 'A-League (Austrália)',
    flagEmoji: '🇦🇺',
    primaryColor: '#0284C7',
    clubsCount: 12,
    totalRounds: 22,
    internationalBerths: 2,
    relegationSlots: 0,
    championPrize: 22_000_000,
    runnerUpPrize: 11_000_000,
  },
  rus_premier: {
    id: 'rus_premier',
    country: 'Rússia',
    macroRegion: 'ASIA_RUSSIA',
    macroRegionLabel: 'Ásia & Rússia',
    confederationCode: 'UEFA/RPL',
    name: 'Premier Liga Russa',
    shortName: 'Premier Liga (RUS)',
    flagEmoji: '🇷🇺',
    primaryColor: '#3B82F6',
    clubsCount: 16,
    totalRounds: 30,
    internationalBerths: 4,
    relegationSlots: 2,
    championPrize: 44_000_000,
    runnerUpPrize: 22_000_000,
  },
  egy_premier: {
    id: 'egy_premier',
    country: 'Egito',
    macroRegion: 'AFRICA',
    macroRegionLabel: 'África',
    confederationCode: 'CAF',
    name: 'Egyptian Premier League',
    shortName: 'Liga Egípcia',
    flagEmoji: '🇪🇬',
    primaryColor: '#DC2626',
    clubsCount: 20,
    totalRounds: 38,
    internationalBerths: 4,
    relegationSlots: 3,
    championPrize: 24_000_000,
    runnerUpPrize: 12_000_000,
  },
  mar_botola: {
    id: 'mar_botola',
    country: 'Marrocos',
    macroRegion: 'AFRICA',
    macroRegionLabel: 'África',
    confederationCode: 'CAF',
    name: 'Botola Pro Inwi (Marrocos)',
    shortName: 'Botola Pro',
    flagEmoji: '🇲🇦',
    primaryColor: '#059669',
    clubsCount: 16,
    totalRounds: 30,
    internationalBerths: 4,
    relegationSlots: 2,
    championPrize: 20_000_000,
    runnerUpPrize: 10_000_000,
  },
  alg_ligue1: {
    id: 'alg_ligue1',
    country: 'Argélia',
    macroRegion: 'AFRICA',
    macroRegionLabel: 'África',
    confederationCode: 'CAF',
    name: 'Ligue Professionnelle 1 (Argélia)',
    shortName: 'Ligue 1 Argélia',
    flagEmoji: '🇩🇿',
    primaryColor: '#15803D',
    clubsCount: 16,
    totalRounds: 30,
    internationalBerths: 4,
    relegationSlots: 2,
    championPrize: 18_000_000,
    runnerUpPrize: 9_000_000,
  },
  rsa_psl: {
    id: 'rsa_psl',
    country: 'África do Sul',
    macroRegion: 'AFRICA',
    macroRegionLabel: 'África',
    confederationCode: 'CAF',
    name: 'Premier Soccer League (África do Sul)',
    shortName: 'PSL África do Sul',
    flagEmoji: '🇿🇦',
    primaryColor: '#007749',
    clubsCount: 16,
    totalRounds: 30,
    internationalBerths: 4,
    relegationSlots: 2,
    championPrize: 21_000_000,
    runnerUpPrize: 10_500_000,
  },
  tun_ligue1: {
    id: 'tun_ligue1',
    country: 'Tunísia',
    macroRegion: 'AFRICA',
    macroRegionLabel: 'África',
    confederationCode: 'CAF',
    name: 'Ligue Professionnelle 1 (Tunísia)',
    shortName: 'Ligue 1 Tunísia',
    flagEmoji: '🇹🇳',
    primaryColor: '#DC2626',
    clubsCount: 16,
    totalRounds: 30,
    internationalBerths: 4,
    relegationSlots: 2,
    championPrize: 18_000_000,
    runnerUpPrize: 9_000_000,
  },
  tan_premier: {
    id: 'tan_premier',
    country: 'Tanzânia',
    macroRegion: 'AFRICA',
    macroRegionLabel: 'África',
    confederationCode: 'CAF',
    name: 'Tanzanian Premier League (Tanzânia)',
    shortName: 'Premier Tanzânia',
    flagEmoji: '🇹🇿',
    primaryColor: '#15803D',
    clubsCount: 16,
    totalRounds: 30,
    internationalBerths: 4,
    relegationSlots: 2,
    championPrize: 17_000_000,
    runnerUpPrize: 8_500_000,
  },
  cod_linafoot: {
    id: 'cod_linafoot',
    country: 'RD Congo',
    macroRegion: 'AFRICA',
    macroRegionLabel: 'África',
    confederationCode: 'CAF',
    name: 'Linafoot (RD Congo)',
    shortName: 'Linafoot RD Congo',
    flagEmoji: '🇨🇩',
    primaryColor: '#0284C7',
    clubsCount: 20,
    totalRounds: 38,
    internationalBerths: 4,
    relegationSlots: 3,
    championPrize: 18_000_000,
    runnerUpPrize: 9_000_000,
  },
  ang_girabola: {
    id: 'ang_girabola',
    country: 'Angola',
    macroRegion: 'AFRICA',
    macroRegionLabel: 'África',
    confederationCode: 'CAF',
    name: 'Girabola (Angola)',
    shortName: 'Girabola Angola',
    flagEmoji: '🇦🇴',
    primaryColor: '#DC2626',
    clubsCount: 16,
    totalRounds: 30,
    internationalBerths: 4,
    relegationSlots: 2,
    championPrize: 18_000_000,
    runnerUpPrize: 9_000_000,
  },
  sud_premier: {
    id: 'sud_premier',
    country: 'Sudão',
    macroRegion: 'AFRICA',
    macroRegionLabel: 'África',
    confederationCode: 'CAF',
    name: 'Sudan Premier League (Sudão)',
    shortName: 'Sudan Premier',
    flagEmoji: '🇸🇩',
    primaryColor: '#15803D',
    clubsCount: 32,
    totalRounds: 38,
    internationalBerths: 4,
    relegationSlots: 4,
    championPrize: 18_000_000,
    runnerUpPrize: 9_000_000,
  },
  sen_ligue1: {
    id: 'sen_ligue1',
    country: 'Senegal',
    macroRegion: 'AFRICA',
    macroRegionLabel: 'África',
    confederationCode: 'CAF',
    name: 'Senegal Ligue 1 (Senegal)',
    shortName: 'Ligue 1 Senegal',
    flagEmoji: '🇸🇳',
    primaryColor: '#15803D',
    clubsCount: 16,
    totalRounds: 30,
    internationalBerths: 4,
    relegationSlots: 2,
    championPrize: 18_000_000,
    runnerUpPrize: 9_000_000,
  },
  nga_npfl: {
    id: 'nga_npfl',
    country: 'Nigéria',
    macroRegion: 'AFRICA',
    macroRegionLabel: 'África',
    confederationCode: 'CAF',
    name: 'Nigeria Premier Football League (Nigéria)',
    shortName: 'NPFL Nigéria',
    flagEmoji: '🇳🇬',
    primaryColor: '#15803D',
    clubsCount: 20,
    totalRounds: 38,
    internationalBerths: 4,
    relegationSlots: 4,
    championPrize: 18_000_000,
    runnerUpPrize: 9_000_000,
  },
  moz_mocambola: {
    id: 'moz_mocambola',
    country: 'Moçambique',
    macroRegion: 'AFRICA',
    macroRegionLabel: 'África',
    confederationCode: 'CAF',
    name: 'Moçambola (Moçambique)',
    shortName: 'Moçambola',
    flagEmoji: '🇲🇿',
    primaryColor: '#15803D',
    clubsCount: 14,
    totalRounds: 26,
    internationalBerths: 4,
    relegationSlots: 3,
    championPrize: 16_000_000,
    runnerUpPrize: 8_000_000,
  },
  mli_premiere: {
    id: 'mli_premiere',
    country: 'Mali',
    macroRegion: 'AFRICA',
    macroRegionLabel: 'África',
    confederationCode: 'CAF',
    name: 'Première Division (Mali)',
    shortName: 'Première Div. Mali',
    flagEmoji: '🇲🇱',
    primaryColor: '#15803D',
    clubsCount: 14,
    totalRounds: 26,
    internationalBerths: 4,
    relegationSlots: 3,
    championPrize: 16_000_000,
    runnerUpPrize: 8_000_000,
  },
  gha_premier: {
    id: 'gha_premier',
    country: 'Gana',
    macroRegion: 'AFRICA',
    macroRegionLabel: 'África',
    confederationCode: 'CAF',
    name: 'Ghana Premier League (Gana)',
    shortName: 'Premier Gana',
    flagEmoji: '🇬🇭',
    primaryColor: '#DC2626',
    clubsCount: 18,
    totalRounds: 34,
    internationalBerths: 4,
    relegationSlots: 3,
    championPrize: 18_000_000,
    runnerUpPrize: 9_000_000,
  },
  civ_ligue1: {
    id: 'civ_ligue1',
    country: 'Costa do Marfim',
    macroRegion: 'AFRICA',
    macroRegionLabel: 'África',
    confederationCode: 'CAF',
    name: "Ligue 1 de Côte d'Ivoire (Costa do Marfim)",
    shortName: 'Ligue 1 Marfim',
    flagEmoji: '🇨🇮',
    primaryColor: '#EA580C',
    clubsCount: 16,
    totalRounds: 30,
    internationalBerths: 4,
    relegationSlots: 2,
    championPrize: 18_000_000,
    runnerUpPrize: 9_000_000,
  },
  cmr_elite1: {
    id: 'cmr_elite1',
    country: 'Camarões',
    macroRegion: 'AFRICA',
    macroRegionLabel: 'África',
    confederationCode: 'CAF',
    name: 'MTN Elite One (Camarões)',
    shortName: 'Elite One Camarões',
    flagEmoji: '🇨🇲',
    primaryColor: '#15803D',
    clubsCount: 14,
    totalRounds: 26,
    internationalBerths: 4,
    relegationSlots: 3,
    championPrize: 18_000_000,
    runnerUpPrize: 9_000_000,
  },
  nzl_national: {
    id: 'nzl_national',
    country: 'Nova Zelândia',
    macroRegion: 'OCEANIA',
    macroRegionLabel: 'Oceania',
    confederationCode: 'OFC',
    name: 'Liga Nacional da Nova Zelândia',
    shortName: 'NZ National League',
    flagEmoji: '🇳🇿',
    primaryColor: '#111827',
    clubsCount: 30,
    totalRounds: 37,
    internationalBerths: 2,
    relegationSlots: 0,
    championPrize: 10_000_000,
    runnerUpPrize: 5_000_000,
  },
};

export const COUNTRY_TO_WORLD_LEAGUE_ID: Record<string, WorldLeagueId> = {
  'Estados Unidos': 'usa_mls',
  México: 'mex_ligamx',
  Canadá: 'can_cpl',
  'Costa Rica': 'crc_primera',
  Jamaica: 'jam_premier',
  Honduras: 'hon_liga',
  Panamá: 'pan_lpf',
  'El Salvador': 'slv_primera',
  Guatemala: 'gua_liga',
  'Arábia Saudita': 'sau_pro',
  'Emirados Árabes Unidos': 'uae_pro',
  Catar: 'qat_stars',
  'Irã': 'irn_pro',
  'Uzbequistão': 'uzb_super',
  'Tailândia': 'tha_league1',
  Iraque: 'irq_stars',
  'Índia': 'ind_isl',
  Bahrein: 'bhr_premier',
  Japão: 'jpn_j1',
  'Coreia do Sul': 'kor_k1',
  China: 'chn_csl',
  Austrália: 'aus_aleague',
  Rússia: 'rus_premier',
  Egito: 'egy_premier',
  Marrocos: 'mar_botola',
  'Argélia': 'alg_ligue1',
  'África do Sul': 'rsa_psl',
  'Tunísia': 'tun_ligue1',
  'Tanzânia': 'tan_premier',
  'RD Congo': 'cod_linafoot',
  Angola: 'ang_girabola',
  'Sudão': 'sud_premier',
  Senegal: 'sen_ligue1',
  'Nigéria': 'nga_npfl',
  'Moçambique': 'moz_mocambola',
  Mali: 'mli_premiere',
  Gana: 'gha_premier',
  'Costa do Marfim': 'civ_ligue1',
  'Camarões': 'cmr_elite1',
  'Nova Zelândia': 'nzl_national',
};

export function isWorldLeague(comp: CompetitionType | string): comp is WorldLeagueId {
  return (WORLD_LEAGUE_IDS as string[]).includes(comp);
}

export function isWorldInternational(
  comp: CompetitionType | string
): comp is WorldContinentalId {
  return (
    comp === 'copa_internacional' ||
    comp === 'afc_champions' ||
    comp === 'afc_champions_2' ||
    comp === 'caf_champions' ||
    comp === 'caf_confederation' ||
    comp === 'ofc_champions' ||
    comp === 'leagues_cup'
  );
}

export function getClubWorldLeagueId(club?: Club | null): WorldLeagueId | null {
  if (!club || club.division !== 'WL') return null;
  if (club.worldLeagueId === null || EXTRA_CUP_ONLY_CLUB_IDS.has(club.id)) {
    return null;
  }
  if (club.worldLeagueId && isWorldLeague(club.worldLeagueId)) {
    return club.worldLeagueId;
  }
  if (club.country && COUNTRY_TO_WORLD_LEAGUE_ID[club.country]) {
    return COUNTRY_TO_WORLD_LEAGUE_ID[club.country];
  }
  return null;
}

/**
 * Returns true if the club follows the Aug–May split-year season cycle
 * (European leagues + Russia + Saudi Arabia + Japan).
 */
export function isSplitCalendarClub(club?: Club | null): boolean {
  if (!club) return false;
  if (club.division === 'EU') return true;
  if (club.division === 'WL') {
    const wlId = getClubWorldLeagueId(club);
    return Boolean(wlId && isSplitYearWorldLeague(wlId));
  }
  return false;
}

export function getWorldLeagueClubs(allClubs: Club[], leagueId: WorldLeagueId): Club[] {
  return allClubs.filter(
    (c) => c.division === 'WL' && getClubWorldLeagueId(c) === leagueId
  );
}

/**
 * Generates full double round-robin calendar and initial standings for one World League
 * aligned with the Jan–Nov season cycle so champions enter December's Mundial de Clubes.
 */
export function generateWorldLeagueSchedule(
  leagueClubs: Club[],
  leagueId: WorldLeagueId,
  seasonYear: number = 2026
): Fixture[] {
  const numTeams = leagueClubs.length;
  if (numTeams < 2) return [];

  const evenTeams = numTeams % 2 === 0 ? leagueClubs : leagueClubs.slice(0, numTeams - 1);
  const count = evenTeams.length;
  const halfRounds = count - 1;
  // Canadian Premier League (8 clubs) uses a quadruple round-robin (28 rounds: 2H + 2A vs each opponent)
  const cycles = leagueId === 'can_cpl' ? 2 : 1;
  const totalRounds = halfRounds * 2 * cycles;
  const matchesPerRound = count / 2;

  const teamIds = evenTeams.map((c) => c.id);
  for (let i = teamIds.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [teamIds[i], teamIds[j]] = [teamIds[j], teamIds[i]];
  }
  const clubMap = new Map<string, Club>();
  evenTeams.forEach((c) => clubMap.set(c.id, c));

  const isAfrLeague = isAfricaLeague(leagueId);
  const splitDateSlots =
    leagueId === 'sau_pro'
      ? getSaudiLeagueScheduleDates(totalRounds, seasonYear)
      : leagueId === 'rus_premier'
      ? getRussiaLeagueScheduleDates(totalRounds, seasonYear)
      : leagueId === 'jpn_j1'
      ? getJapanJ1LeagueScheduleDates(totalRounds, seasonYear)
      : leagueId === 'kor_k1'
      ? getKoreaK1LeagueScheduleDates(totalRounds, seasonYear)
      : leagueId === 'chn_csl'
      ? getChinaSuperLeagueScheduleDates(totalRounds, seasonYear)
      : leagueId === 'aus_aleague'
      ? getAustraliaALeagueScheduleDates(totalRounds, seasonYear)
      : isAfrLeague
      ? getAfricaSplitLeagueScheduleDates(totalRounds, seasonYear)
      : null;

  const fixtures: Fixture[] = [];
  const isSplitWl = isSplitYearWorldLeague(leagueId);
  const minWlDate = isSplitWl
    ? leagueId === 'rus_premier'
      ? `${seasonYear}-07-24`
      : `${seasonYear}-08-01`
    : getSeasonStartDate(seasonYear);
  const maxWlDate = isSplitWl
    ? isAfrLeague
      ? `${seasonYear + 1}-05-26`
      : `${seasonYear + 1}-06-15`
    : `${seasonYear}-12-20`;
  const wlRegion: 'europe' | 'south_america' = isSplitWl ? 'europe' : 'south_america';

  const wlRoundSlots: Array<{ date: string; time: string }> = Array.from(
    { length: totalRounds },
    (_, idx) => {
      const rNum = idx + 1;
      const splitSlot = splitDateSlots?.[idx];
      if (splitSlot) return splitSlot;
      const mappedSlot =
        totalRounds <= 1
          ? 1
          : Math.max(1, Math.min(38, Math.round(1 + ((rNum - 1) * 37) / (totalRounds - 1))));
      const info = getRoundDate(mappedSlot, seasonYear);
      return { date: info.date, time: info.time };
    }
  );

  for (let cycle = 0; cycle < cycles; cycle++) {
    const cycleOffset = cycle * halfRounds * 2;
    for (let round = 0; round < halfRounds; round++) {
      const firstHalfRound = cycleOffset + round + 1;
      const secondHalfRound = cycleOffset + round + 1 + halfRounds;

      const firstDateInfo = wlRoundSlots[firstHalfRound - 1] || wlRoundSlots[0];
      const firstPrevDate = firstHalfRound > 1 ? wlRoundSlots[firstHalfRound - 2]?.date : undefined;
      const firstNextDate = firstHalfRound < totalRounds ? wlRoundSlots[firstHalfRound]?.date : undefined;

      const secondDateInfo = wlRoundSlots[secondHalfRound - 1] || wlRoundSlots[wlRoundSlots.length - 1];
      const secondPrevDate = secondHalfRound > 1 ? wlRoundSlots[secondHalfRound - 2]?.date : undefined;
      const secondNextDate = secondHalfRound < totalRounds ? wlRoundSlots[secondHalfRound]?.date : undefined;

      for (let match = 0; match < matchesPerRound; match++) {
        const homeIdx = (round + match) % (count - 1);
        let awayIdx = (count - 1 - match + round) % (count - 1);
        if (match === 0) {
          awayIdx = count - 1;
        }

        const isEvenRound = round % 2 === 0;
        const t1 = isEvenRound ? teamIds[homeIdx] : teamIds[awayIdx];
        const t2 = isEvenRound ? teamIds[awayIdx] : teamIds[homeIdx];

        const firstSlotInfo = assignVariedMatchDaySlot(
          firstDateInfo.date,
          match,
          firstHalfRound,
          totalRounds,
          `${leagueId}_${seasonYear}`,
          {
            minDate: minWlDate,
            maxDate: maxWlDate,
            prevRoundBaseDate: firstPrevDate,
            nextRoundBaseDate: firstNextDate,
            region: wlRegion,
            ...(isAfrLeague ? { allowFridayMonday: false, midweekDays: ['tue', 'wed'] as Array<'tue' | 'wed'> } : {}),
            fallbackTime: firstDateInfo.time,
          }
        );

        fixtures.push({
          id: `${leagueId}_${seasonYear}_r${firstHalfRound}_m${match}`,
          round: firstHalfRound,
          competition: leagueId as CompetitionType,
          cupPhase: `${firstHalfRound}ª Rodada`,
          homeTeamId: t1,
          awayTeamId: t2,
          homeScore: null,
          awayScore: null,
          played: false,
          date: firstSlotInfo.date,
          time: firstSlotInfo.time,
          stadiumName: clubMap.get(t1)?.stadium.name,
        });

        const secondSlotInfo = assignVariedMatchDaySlot(
          secondDateInfo.date,
          match,
          secondHalfRound,
          totalRounds,
          `${leagueId}_${seasonYear}`,
          {
            minDate: minWlDate,
            maxDate: maxWlDate,
            prevRoundBaseDate: secondPrevDate,
            nextRoundBaseDate: secondNextDate,
            region: wlRegion,
            ...(isAfrLeague ? { allowFridayMonday: false, midweekDays: ['tue', 'wed'] as Array<'tue' | 'wed'> } : {}),
            fallbackTime: secondDateInfo.time,
          }
        );

        fixtures.push({
          id: `${leagueId}_${seasonYear}_r${secondHalfRound}_m${match}`,
          round: secondHalfRound,
          competition: leagueId as CompetitionType,
          cupPhase: `${secondHalfRound}ª Rodada`,
          homeTeamId: t2,
          awayTeamId: t1,
          homeScore: null,
          awayScore: null,
          played: false,
          date: secondSlotInfo.date,
          time: secondSlotInfo.time,
          stadiumName: clubMap.get(t2)?.stadium.name,
        });
      }
    }
  }

  return fixtures.sort((a, b) => a.round - b.round);
}

export function generateWorldLeagueSeason(
  allClubs: Club[],
  leagueId: WorldLeagueId,
  seasonYear: number
): { fixtures: Fixture[]; standings: Standing[] } {
  const clubs = getWorldLeagueClubs(allClubs, leagueId);
  if (leagueId === 'usa_mls') {
    return generateUsaMlsSeason(clubs, seasonYear);
  }
  if (leagueId === 'sud_premier') {
    return generateSudanPremierSeason(clubs, seasonYear);
  }
  if (leagueId === 'nzl_national') {
    return generateNewZealandLeagueSeason(clubs, seasonYear);
  }
  if (clubs.length < 4) {
    return { fixtures: [], standings: [] };
  }

  const evenClubs = clubs.length % 2 === 0 ? clubs : clubs.slice(0, clubs.length - 1);
  const fixtures = generateWorldLeagueSchedule(evenClubs, leagueId, seasonYear);
  const standings = generateInitialStandings(evenClubs.map((c) => c.id));
  return { fixtures, standings };
}

export function generateAllWorldLeaguesData(
  allClubs: Club[],
  seasonYear: number,
  leagueFilter?: WorldLeagueId[]
): {
  fixturesWorldLeagues: Record<WorldLeagueId, Fixture[]>;
  standingsWorldLeagues: Record<WorldLeagueId, Standing[]>;
} {
  const fixturesWorldLeagues = {} as Record<WorldLeagueId, Fixture[]>;
  const standingsWorldLeagues = {} as Record<WorldLeagueId, Standing[]>;
  const targetLeagues = leagueFilter && leagueFilter.length > 0 ? leagueFilter : WORLD_LEAGUE_IDS;

  for (const leagueId of targetLeagues) {
    const { fixtures, standings } = generateWorldLeagueSeason(
      allClubs,
      leagueId,
      seasonYear
    );
    fixturesWorldLeagues[leagueId] = fixtures;
    standingsWorldLeagues[leagueId] = standings;
  }

  return { fixturesWorldLeagues, standingsWorldLeagues };
}

export interface WorldInternationalQualifierSummary {
  copaInternacionalClubIds: string[]; // Exatamente até 32 clubes para a Champions Internacional FIFA
  concacafChampionId?: string; // Melhor campeão América do Norte (EUA/México) -> Mundial de Clubes
  asiaRussiaChampionId?: string; // Campeão da Champions Internacional ou melhor campeão Ásia/Rússia -> Mundial
  africaChampionId?: string; // Melhor campeão da África (Egito/Marrocos) -> Mundial
  byLeague: Record<
    WorldLeagueId,
    {
      internationalIds: string[];
      extraTitleHolderSpot: boolean;
      championId?: string;
    }
  >;
}

function getSortedLeagueClubIds(
  clubs: Club[],
  standings?: Standing[]
): string[] {
  if (standings && standings.length > 0 && standings.some((s) => s.played > 0)) {
    return standings.map((s) => s.teamId);
  }
  return [...clubs]
    .sort((a, b) => {
      if (b.reputation !== a.reputation) return b.reputation - a.reputation;
      const avgA =
        a.squad.reduce((acc, p) => acc + p.overall, 0) / Math.max(1, a.squad.length);
      const avgB =
        b.squad.reduce((acc, p) => acc + p.overall, 0) / Math.max(1, b.squad.length);
      return avgB - avgA;
    })
    .map((c) => c.id);
}

function pickStrongerChampion(
  clubIds: (string | undefined)[],
  clubsMap: Map<string, Club>,
  standingsByClubId: Map<string, Standing>
): string | undefined {
  const valid = clubIds
    .filter((id): id is string => Boolean(id && clubsMap.has(id)))
    .map((id) => {
      const club = clubsMap.get(id)!;
      const st = standingsByClubId.get(id);
      const ppg = st && st.played > 0 ? st.points / st.played : 0;
      const avgOvr =
        club.squad.reduce((acc, p) => acc + p.overall, 0) /
        Math.max(1, club.squad.length);
      return {
        id,
        score: ppg * 22 + club.reputation * 6 + avgOvr,
      };
    })
    .sort((a, b) => b.score - a.score);

  return valid[0]?.id;
}

export function resolveWorldLeagueChampionId(
  leagueId: WorldLeagueId,
  standingsWorldLeagues?: Partial<Record<WorldLeagueId, Standing[]>>,
  fixturesWorldLeagues?: Partial<Record<WorldLeagueId, Fixture[]>>
): string | undefined {
  if (leagueId === 'usa_mls') {
    const mlsCupChamp = resolveMlsCupChampionId(fixturesWorldLeagues?.usa_mls);
    if (mlsCupChamp) return mlsCupChamp;
  }
  if (leagueId === 'sud_premier') {
    const sudChamp = resolveSudanChampionId(fixturesWorldLeagues?.sud_premier);
    if (sudChamp) return sudChamp;
  }
  if (leagueId === 'nzl_national') {
    const nzChamp = resolveNewZealandChampionId(fixturesWorldLeagues?.nzl_national);
    if (nzChamp) return nzChamp;
  }
  return standingsWorldLeagues?.[leagueId]?.[0]?.teamId;
}

/**
 * Computes the 32 qualified clubs across USA, Mexico, Saudi Arabia, Japan, Russia, Egypt, and Morocco
 * for the Champions Internacional FIFA (`copa_internacional`) AND determines the continental champions
 * for the FIFA Club World Cup / Copa Intercontinental (`intercontinental`).
 */
export function computeWorldInternationalQualifiers(
  allClubs: Club[],
  standingsWorldLeagues?: Partial<Record<WorldLeagueId, Standing[]>>,
  titleHolderId?: string | null,
  fixturesWorldLeagues?: Partial<Record<WorldLeagueId, Fixture[]>>
): WorldInternationalQualifierSummary {
  const clubsMap = new Map<string, Club>(allClubs.map((c) => [c.id, c]));
  const standingsByClubId = new Map<string, Standing>();

  if (standingsWorldLeagues) {
    for (const lid of WORLD_LEAGUE_IDS) {
      for (const st of standingsWorldLeagues[lid] || []) {
        standingsByClubId.set(st.teamId, st);
      }
    }
  }

  const copaSet = new Set<string>();
  if (titleHolderId && clubsMap.get(titleHolderId)?.division === 'WL') {
    copaSet.add(titleHolderId);
  }

  const byLeague = {} as WorldInternationalQualifierSummary['byLeague'];

  for (const leagueId of WORLD_LEAGUE_IDS) {
    const meta = WORLD_LEAGUES_META[leagueId];
    const leagueClubs = getWorldLeagueClubs(allClubs, leagueId);
    const orderedIds = getSortedLeagueClubIds(
      leagueClubs,
      standingsWorldLeagues?.[leagueId]
    );
    const mlsCupChampId =
      leagueId === 'usa_mls'
        ? resolveMlsCupChampionId(fixturesWorldLeagues?.usa_mls)
        : leagueId === 'sud_premier'
        ? resolveSudanChampionId(fixturesWorldLeagues?.sud_premier)
        : leagueId === 'nzl_national'
        ? resolveNewZealandChampionId(fixturesWorldLeagues?.nzl_national)
        : undefined;
    const prioritizedIds = mlsCupChampId
      ? [mlsCupChampId, ...orderedIds.filter((id) => id !== mlsCupChampId)]
      : orderedIds;

    const picked: string[] = [];
    let extraSpot = false;

    for (const teamId of prioritizedIds) {
      if (picked.length >= meta.internationalBerths) break;
      if (copaSet.has(teamId)) {
        // Title holder already has automatic berth -> open G+1 for their national league!
        extraSpot = true;
        continue;
      }
      picked.push(teamId);
      copaSet.add(teamId);
    }

    const holderInLeague =
      titleHolderId && leagueClubs.some((c) => c.id === titleHolderId)
        ? [titleHolderId]
        : [];

    byLeague[leagueId] = {
      internationalIds: Array.from(new Set([...holderInLeague, ...picked])),
      extraTitleHolderSpot: extraSpot,
      championId: mlsCupChampId || orderedIds[0],
    };
  }

  const concacafChampionId = pickStrongerChampion(
    [
      byLeague.mex_ligamx?.championId,
      byLeague.usa_mls?.championId,
      byLeague.can_cpl?.championId,
      byLeague.crc_primera?.championId,
      byLeague.jam_premier?.championId,
      byLeague.hon_liga?.championId,
      byLeague.pan_lpf?.championId,
      byLeague.slv_primera?.championId,
      byLeague.gua_liga?.championId,
      byLeague.concacaf_especial?.championId,
    ],
    clubsMap,
    standingsByClubId
  );

  const asiaRussiaChampionId =
    titleHolderId && clubsMap.has(titleHolderId)
      ? titleHolderId
      : pickStrongerChampion(
          [
            byLeague.sau_pro?.championId,
            byLeague.jpn_j1?.championId,
            byLeague.rus_premier?.championId,
          ],
          clubsMap,
          standingsByClubId
        );

  const africaChampionId = pickStrongerChampion(
    [
      byLeague.egy_premier?.championId,
      byLeague.mar_botola?.championId,
      byLeague.alg_ligue1?.championId,
      byLeague.rsa_psl?.championId,
      byLeague.tun_ligue1?.championId,
      byLeague.tan_premier?.championId,
      byLeague.cod_linafoot?.championId,
      byLeague.ang_girabola?.championId,
      byLeague.sud_premier?.championId,
      byLeague.sen_ligue1?.championId,
      byLeague.nga_npfl?.championId,
      byLeague.moz_mocambola?.championId,
      byLeague.mli_premiere?.championId,
      byLeague.gha_premier?.championId,
      byLeague.civ_ligue1?.championId,
      byLeague.cmr_elite1?.championId,
    ],
    clubsMap,
    standingsByClubId
  );

  return {
    copaInternacionalClubIds: Array.from(copaSet).slice(0, 32),
    concacafChampionId,
    asiaRussiaChampionId,
    africaChampionId,
    byLeague,
  };
}

/**
 * Awards prize money to champions & runners-up of all 7 World Leagues at season end.
 */
export function awardWorldLeagueEndPrizes(
  standingsWorldLeagues: Partial<Record<WorldLeagueId, Standing[]>> | undefined,
  allClubs: Club[],
  userClubId: string,
  seasonYear: number,
  currentDate: string,
  fixturesWorldLeagues?: Partial<Record<WorldLeagueId, Fixture[]>>,
  leagueFilter?: WorldLeagueId[],
  skipFinancialCredit: boolean = false
): {
  updatedClubs: Club[];
  inboxMessages: InboxMessage[];
} {
  if (!standingsWorldLeagues || skipFinancialCredit) {
    return { updatedClubs: allClubs, inboxMessages: [] };
  }

  const inboxMessages: InboxMessage[] = [];
  const prizeByTeamId = new Map<string, { leagueId: WorldLeagueId; prize: number; pos: number; points: number }>();
  const targetLeagues = leagueFilter && leagueFilter.length > 0 ? leagueFilter : WORLD_LEAGUE_IDS;

  for (const leagueId of targetLeagues) {
    const meta = WORLD_LEAGUES_META[leagueId];
    const table = standingsWorldLeagues[leagueId] || [];
    if (table.length === 0) continue;

    const playoffChampId =
      leagueId === 'usa_mls'
        ? resolveMlsCupChampionId(fixturesWorldLeagues?.usa_mls)
        : leagueId === 'sud_premier'
        ? resolveSudanChampionId(fixturesWorldLeagues?.sud_premier)
        : leagueId === 'nzl_national'
        ? resolveNewZealandChampionId(fixturesWorldLeagues?.nzl_national)
        : undefined;
    const orderedForPrize = playoffChampId
      ? [
          ...table.filter((s) => s.teamId === playoffChampId),
          ...table.filter((s) => s.teamId !== playoffChampId),
        ]
      : table;

    orderedForPrize.slice(0, 4).forEach((st, idx) => {
      const pos = idx + 1;
      const prize =
        pos === 1
          ? meta.championPrize
          : pos === 2
          ? meta.runnerUpPrize
          : pos === 3
          ? Math.round(meta.runnerUpPrize * 0.6)
          : Math.round(meta.runnerUpPrize * 0.4);
      if (prize <= 0) return;
      prizeByTeamId.set(st.teamId, { leagueId, prize, pos, points: st.points });
    });
  }

  const updatedClubs = allClubs.map((club) => {
    const award = prizeByTeamId.get(club.id);
    if (!award || (club.worldLeagueId && club.worldLeagueId !== award.leagueId)) return club;
    if (!club.worldLeagueId) return club;

    if (club.id === userClubId) {
      const meta = WORLD_LEAGUES_META[award.leagueId];
      inboxMessages.push({
        id: `msg_wl_prize_${award.leagueId}_${seasonYear}`,
        title:
          award.pos === 1
            ? `🏆 CAMPEÃO NACIONAL (${meta.shortName}): +${formatMoney(award.prize)}!`
            : `💰 Premiação Final — ${meta.shortName}: +${formatMoney(award.prize)}`,
        message:
          award.pos === 1
            ? `Campanha histórica em ${meta.country}! O ${club.name} conquistou o título da ${meta.name} ${seasonYear} com ${award.points} pontos, garantiu vaga internacional e embolsou ${formatMoney(award.prize)}!`
            : `O ${club.name} encerrou a ${meta.name} ${seasonYear} na ${award.pos}ª colocação (${award.points} pts), recebendo ${formatMoney(award.prize)} de premiação oficial.`,
        date: currentDate,
        round: meta.totalRounds,
        read: false,
        type: 'AWARD',
      });
    }

    return {
      ...club,
      finances: {
        ...club.finances,
        balance: club.finances.balance + award.prize,
        totalIncomeSeason: club.finances.totalIncomeSeason + award.prize,
      },
    };
  });

  return {
    updatedClubs,
    inboxMessages,
  };
}
