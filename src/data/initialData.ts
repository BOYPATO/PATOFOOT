import {
  Club,
  CompetitionType,
  DetailedRole,
  Division,
  EuropeanLeagueId,
  Fixture,
  Player,
  Position,
  SouthAmericanLeagueId,
  Standing,
  TacticalSettings,
  WorldLeagueId,
  MAX_SQUAD_SIZE,
} from '../types/game';
import { getClubEconomyProfile } from '../utils/clubEconomyScale';
import { computeRealisticStartingBudget } from '../utils/seasonBudgetEngine';
import {
  calibrateAllClubsRealism,
  computeRealisticPotential,
  recalculatePlayerEconomics,
} from '../utils/clubRatingsEngine';
import {
  assignVariedMatchDaySlot,
  getRoundDate,
  getSeasonStartDate,
  getSerieBPlayoffDates,
  getSerieBRoundDate,
  getSerieCPlayoffDates,
  getSerieCRoundDate,
} from '../utils/calendarUtils';
import { applyBroadcastWindowsToFixtures } from '../utils/calendar2027BroadcastEngine';
import { resolvePlayerNationality } from '../utils/nationalityUtils';

import { BRAZIL_CURATED_ROSTERS_2026, CuratedPlayerTuple } from './brazilCuratedRosters2026';
import { SA_CURATED_ROSTERS_2026 } from './southAmericaCuratedRosters2026';
import { WORLD_CURATED_ROSTERS_2026 } from './worldCuratedRosters2026';
import { ESTADUAIS_2026_CONFIG } from './estaduais2026Config';
import { applyVerifiedClubCrestsToClubs } from './clubCrestsCatalog';
import { applyBrazilStadiumsOverride } from './brazilStadiumsOverride';
import { applyEuropeStadiumsOverride } from './europeStadiumsOverride';
import {
  buildOfficialSerieA2027Fixtures,
  isOfficialSerieA2027ClubSet,
} from './serieA2027OfficialSchedule';
import { applySouthAmericaStadiumsOverride } from './southAmericaStadiumsOverride';
import { applyWorldStadiumsOverride } from './worldStadiumsOverride';
import { applyEuropeTop5ManagersOverride } from './europeTop5ManagersOverride';
import {
  applyDecember2026TransfersToClubs,
  applyDecember2026TransfersToFreeAgents,
  applyDecember2026TransferredOveralls,
} from './december2026TransfersOverride';
import {
  applyPernambuco2027RostersAndManagers,
  PERNAMBUCO_2027_ROSTERS_VERSION,
} from './pernambuco2027Rosters';
import {
  applyCeara2027RostersAndManagers,
  CEARA_2027_ROSTERS_VERSION,
} from './ceara2027Rosters';
import {
  applyGoias2027RostersAndManagers,
  GOIAS_2027_ROSTERS_VERSION,
} from './goias2027Rosters';
import {
  applyMineiro2027RostersAndManagers,
  MINEIRO_2027_ROSTERS_VERSION,
} from './mineiro2027Rosters';
import {
  applyParana2027RostersAndManagers,
  PARANA_2027_ROSTERS_VERSION,
} from './parana2027Rosters';
import {
  applySerieA2026PositionsOverride,
  applySerieA2026PositionsToFreeAgents,
} from './serieA2026PositionsOverride';
import {
  applyBrasilOverallsToClubs,
  applyBrasilOverallsToFreeAgents,
} from './brasilOverallsOverride';
import { applyWorldOverallsToClubs } from './worldOverallsOverride';
import {
  applyBrasilBCOverallsToClubs,
  applyBrasilBCOverallsToFreeAgents,
} from './brasilBCOverallsOverride';
import { applyPremierLeagueOverallsToClubs } from './premierLeagueOverallsOverride';
import { applyFranceOverallsToClubs } from './franceOverallsOverride';
import { applyItalyOverallsToClubs } from './italyOverallsOverride';
import { applySpainOverallsToClubs } from './spainOverallsOverride';
import { applyGermanyOverallsToClubs } from './germanyOverallsOverride';
import { applyRestOfWorldOverallsToClubs } from './restOfWorldOverallsOverride';
import {
  BRAZIL_SERIES_A_B_C_META,
  BRAZIL_SERIE_D_META,
  BRAZIL_ESTADUAIS_EXTRA_META,
  SOUTH_AMERICA_CLUBS_META,
  WORLD_LEAGUES_CLUBS_META,
  NonEuClubMetaTuple,
} from './worldClubsMeta2026';

import { TOP5_CLUBS_META, TOP5_SQUADS_DATA, Top5PlayerTuple } from './europeTop5Rosters2026';
import { PORTUGAL_LEAGUE_2026 } from './portugal2026Rosters';
import { PORTUGAL_LEAGUE_2_2026 } from './portugal22026Rosters';
import { BELGIUM_LEAGUE_2026 } from './belgium2026Rosters';
import { BELGIUM_LEAGUE_2_2026 } from './belgium22026Rosters';
import { NETHERLANDS_LEAGUE_2026 } from './netherlands2026Rosters';
import { NETHERLANDS_LEAGUE_2_2026 } from './netherlands22026Rosters';
import { TURKEY_LEAGUE_2026 } from './turkey2026Rosters';
import { GREECE_LEAGUE_2026 } from './greece2026Rosters';
import { SCOTLAND_LEAGUE_2026 } from './scotland2026Rosters';
import { NORWAY_LEAGUE_2026 } from './norway2026Rosters';
import { SWITZERLAND_LEAGUE_2026 } from './switzerland2026Rosters';
import { DENMARK_LEAGUE_2026 } from './denmark2026Rosters';
import { SWEDEN_LEAGUE_2026 } from './sweden2026Rosters';
import { SPECIAL_LEAGUE_1_2026 } from './specialLeague1Rosters';
import { SPECIAL_LEAGUE_2_2026 } from './specialLeague2Rosters';
import { CHAMPIONSHIP_LEAGUE_2026 } from './championship2026Rosters';
import { LEAGUE_ONE_2026 } from './leagueOne2026Rosters';
import { LEAGUE_TWO_2026 } from './leagueTwo2026Rosters';
import { BUNDESLIGA2_LEAGUE_2026 } from './bundesliga2_2026Rosters';
import { LIGUE2_LEAGUE_2026 } from './ligue2_2026Rosters';
import { LALIGA2_LEAGUE_2026 } from './laliga2_2026Rosters';
import { SERIE_B_ITA_LEAGUE_2026 } from './serieBIta_2026Rosters';
import { SPAIN_COPA_EXTRA_2026 } from './spainCopaExtra2026';
import { ITALY_COPA_EXTRA_2026 } from './italyCopaExtra2026';
import { FRANCE_COPA_EXTRA_2026 } from './franceCopaExtra2026';
import { GERMANY_COPA_EXTRA_2026 } from './germanyCopaExtra2026';
import { ENGLAND_FACUP_EXTRA_2026 } from './englandFaCupExtra2026';
import { PORTUGAL_COPA_EXTRA_2026 } from './portugalCopaExtra2026';
import { NETHERLANDS_COPA_EXTRA_2026 } from './netherlandsCopaExtra2026';
import { BELGIUM_COPA_EXTRA_2026 } from './belgiumCopaExtra2026';
import { TURKEY_COPA_EXTRA_2026 } from './turkeyCopaExtra2026';
import { GREECE_COPA_EXTRA_2026 } from './greeceCopaExtra2026';
import { NORWAY_COPA_EXTRA_2026 } from './norwayCopaExtra2026';
import { DENMARK_COPA_EXTRA_2026 } from './denmarkCopaExtra2026';
import { SWITZERLAND_COPA_EXTRA_2026 } from './switzerlandCopaExtra2026';
import { SWEDEN_COPA_EXTRA_2026 } from './swedenCopaExtra2026';
import { SCOTLAND_COPA_EXTRA_2026 } from './scotlandCopaExtra2026';
import { UKRAINE_LEAGUE_2026 } from './ukraine2026Rosters';
import { UKRAINE_COPA_EXTRA_2026 } from './ukraineCopaExtra2026';
import { CZECH_LEAGUE_2026 } from './czech2026Rosters';
import { CZECH_COPA_EXTRA_2026 } from './czechCopaExtra2026';
import { AUSTRIA_LEAGUE_2026 } from './austria2026Rosters';
import { AUSTRIA_COPA_EXTRA_2026 } from './austriaCopaExtra2026';
import { POLAND_LEAGUE_2026 } from './poland2026Rosters';
import { POLAND_COPA_EXTRA_2026 } from './polandCopaExtra2026';
import { SERBIA_LEAGUE_2026 } from './serbia2026Rosters';
import { SERBIA_COPA_EXTRA_2026 } from './serbiaCopaExtra2026';
import { KOREA_COPA_EXTRA_2026 } from './koreaCopaExtra2026';
import { CHINA_COPA_EXTRA_2026 } from './chinaCopaExtra2026';
import { SAUDI_COPA_EXTRA_2026 } from './saudiCopaExtra2026';
import { RUSSIA_COPA_EXTRA_2026 } from './russiaCopaExtra2026';
import { JAPAN_COPA_EXTRA_2026 } from './japanCopaExtra2026';
import { AUSTRALIA_COPA_EXTRA_2026 } from './australiaCopaExtra2026';
import { COSTA_RICA_COPA_EXTRA_2026 } from './costaRicaCopaExtra2026';
import { JAMAICA_COPA_EXTRA_2026 } from './jamaicaCopaExtra2026';
import { HONDURAS_COPA_EXTRA_2026 } from './hondurasCopaExtra2026';
import { PANAMA_COPA_EXTRA_2026 } from './panamaCopaExtra2026';
import { EL_SALVADOR_COPA_EXTRA_2026 } from './elSalvadorCopaExtra2026';
import { GUATEMALA_COPA_EXTRA_2026 } from './guatemalaCopaExtra2026';
import { UAE_COPA_EXTRA_2026 } from './uaeCopaExtra2026';
import { QATAR_COPA_EXTRA_2026 } from './qatarCopaExtra2026';
import { IRAN_COPA_EXTRA_2026 } from './iranCopaExtra2026';
import { INDIA_COPA_EXTRA_2026 } from './indiaCopaExtra2026';
import { BAHRAIN_COPA_EXTRA_2026 } from './bahrainCopaExtra2026';
import { EGYPT_COPA_EXTRA_2026 } from './egyptCopaExtra2026';
import {
  EGYPT_CLUB_ID_TO_SOCCERWIKI_ID,
  pickEgyptPlayersWithPhotos,
} from '../utils/soccerWikiEgyptEngine';
import { MOROCCO_COPA_EXTRA_2026 } from './moroccoCopaExtra2026';
import {
  MOROCCO_CLUB_ID_TO_SOCCERWIKI_ID,
  pickMoroccoPlayersWithPhotos,
  resolveMoroccoClubLogoByIdOrName,
} from '../utils/soccerWikiMoroccoEngine';
import { ALGERIA_COPA_EXTRA_2026 } from './algeriaCopaExtra2026';
import {
  ALGERIA_CLUB_ID_TO_SOCCERWIKI_ID,
  pickAlgeriaPlayersWithPhotos,
  resolveAlgeriaClubLogoByIdOrName,
} from '../utils/soccerWikiAlgeriaEngine';
import { SOUTH_AFRICA_COPA_EXTRA_2026 } from './southAfricaCopaExtra2026';
import {
  SOUTH_AFRICA_CLUB_ID_TO_SOCCERWIKI_ID,
  pickSouthAfricaPlayersWithPhotos,
  resolveSouthAfricaClubLogoByIdOrName,
} from '../utils/soccerWikiSouthAfricaEngine';
import { TUNISIA_COPA_EXTRA_2026 } from './tunisiaCopaExtra2026';
import {
  TUNISIA_CLUB_ID_TO_SOCCERWIKI_ID,
  pickTunisiaPlayersWithPhotos,
  resolveTunisiaClubLogoByIdOrName,
} from '../utils/soccerWikiTunisiaEngine';
import { TANZANIA_COPA_EXTRA_2026 } from './tanzaniaCopaExtra2026';
import {
  TANZANIA_CLUB_ID_TO_SOCCERWIKI_ID,
  pickTanzaniaPlayersWithPhotos,
  resolveTanzaniaClubLogoByIdOrName,
} from '../utils/soccerWikiTanzaniaEngine';
import { DR_CONGO_COPA_EXTRA_2026 } from './drCongoCopaExtra2026';
import {
  DR_CONGO_CLUB_ID_TO_SOCCERWIKI_ID,
  pickDrCongoPlayersWithPhotos,
  resolveDrCongoClubLogoByIdOrName,
} from '../utils/soccerWikiDrCongoEngine';
import { ANGOLA_COPA_EXTRA_2026 } from './angolaCopaExtra2026';
import {
  ANGOLA_CLUB_ID_TO_SOCCERWIKI_ID,
  pickAngolaPlayersWithPhotos,
  resolveAngolaClubLogoByIdOrName,
} from '../utils/soccerWikiAngolaEngine';
import {
  SUDAN_CLUB_ID_TO_SOCCERWIKI_ID,
  pickSudanPlayersWithPhotos,
  resolveSudanClubLogoByIdOrName,
} from '../utils/soccerWikiSudanEngine';
import {
  NEW_ZEALAND_CLUB_ID_TO_SOCCERWIKI_ID,
  pickNewZealandPlayersWithPhotos,
  resolveNewZealandClubLogoByIdOrName,
} from '../utils/soccerWikiNewZealandEngine';
import { SENEGAL_COPA_EXTRA_2026 } from './senegalCopaExtra2026';
import {
  SENEGAL_CLUB_ID_TO_SOCCERWIKI_ID,
  pickSenegalPlayersWithPhotos,
  resolveSenegalClubLogoByIdOrName,
} from '../utils/soccerWikiSenegalEngine';
import { NIGERIA_COPA_EXTRA_2026 } from './nigeriaCopaExtra2026';
import {
  NIGERIA_CLUB_ID_TO_SOCCERWIKI_ID,
  pickNigeriaPlayersWithPhotos,
  resolveNigeriaClubLogoByIdOrName,
} from '../utils/soccerWikiNigeriaEngine';
import { MOZAMBIQUE_COPA_EXTRA_2026 } from './mozambiqueCopaExtra2026';
import {
  MOZAMBIQUE_CLUB_ID_TO_SOCCERWIKI_ID,
  pickMozambiquePlayersWithPhotos,
  resolveMozambiqueClubLogoByIdOrName,
} from '../utils/soccerWikiMozambiqueEngine';
import { MALI_COPA_EXTRA_2026 } from './maliCopaExtra2026';
import {
  MALI_CLUB_ID_TO_SOCCERWIKI_ID,
  pickMaliPlayersWithPhotos,
  resolveMaliClubLogoByIdOrName,
} from '../utils/soccerWikiMaliEngine';
import { GHANA_COPA_EXTRA_2026 } from './ghanaCopaExtra2026';
import {
  GHANA_CLUB_ID_TO_SOCCERWIKI_ID,
  pickGhanaPlayersWithPhotos,
  resolveGhanaClubLogoByIdOrName,
} from '../utils/soccerWikiGhanaEngine';
import { IVORY_COAST_COPA_EXTRA_2026 } from './ivoryCoastCopaExtra2026';
import {
  IVORY_COAST_CLUB_ID_TO_SOCCERWIKI_ID,
  pickIvoryCoastPlayersWithPhotos,
  resolveIvoryCoastClubLogoByIdOrName,
} from '../utils/soccerWikiIvoryCoastEngine';
import { CAMEROON_COPA_EXTRA_2026 } from './cameroonCopaExtra2026';
import {
  CAMEROON_CLUB_ID_TO_SOCCERWIKI_ID,
  pickCameroonPlayersWithPhotos,
  resolveCameroonClubLogoByIdOrName,
} from '../utils/soccerWikiCameroonEngine';
import { USA_COPA_EXTRA_2026 } from './usaCopaExtra2026';
import { MEXICO_COPA_EXTRA_2026 } from './mexicoCopaExtra2026';
import { CANADA_COPA_EXTRA_2026 } from './canadaCopaExtra2026';
import { UEFA_CONFERENCE_EXTRA_2026 } from './uefaConferenceExtra2026';
import { ARGENTINA_COPA_EXTRA_2026 } from './argentinaCopaExtra2026';
import { BOLIVIA_SEGUNDA_2026 } from './boliviaSegunda2026';
import { CHILE_SEGUNDA_2026 } from './chileSegunda2026';
import { COLOMBIA_SEGUNDA_2026 } from './colombiaSegunda2026';
import { ECUADOR_SEGUNDA_2026 } from './ecuadorSegunda2026';
import { PARAGUAY_SEGUNDA_2026 } from './paraguaySegunda2026';
import { PERU_SEGUNDA_2026 } from './peruSegunda2026';
import { URUGUAY_SEGUNDA_2026 } from './uruguaySegunda2026';
import { VENEZUELA_SEGUNDA_2026 } from './venezuelaSegunda2026';
import { ensureArgentina2027ClubTiers } from '../utils/argentinaPrimeraNacionalEngine';
import {
  FREE_AGENTS_2026_SPECS,
  CURRENT_FREE_AGENTS_2026_VERSION,
} from './freeAgents2026';

export { CURRENT_FREE_AGENTS_2026_VERSION };

// === VERSIONS OF OFFICIAL 2026 ROSTERS ===
export const CURRENT_FLAMENGO_ROSTER_VERSION = 2;
export const CURRENT_PALMEIRAS_ROSTER_VERSION = 2;
export const CURRENT_SERIE_A_2026_ROSTER_VERSION = 5;
export const CURRENT_SERIE_B_2026_ROSTER_VERSION = 2;
export const CURRENT_SERIE_C_2026_ROSTER_VERSION = 3;
export const CURRENT_POTIGUAR_2026_ROSTER_VERSION = 3;
export const CURRENT_ESTADUAIS_2026_VERSION = 2;
export const CURRENT_ECUADOR_2026_ROSTER_VERSION = 2;
export const CURRENT_COLOMBIA_2026_ROSTER_VERSION = 2;
export const CURRENT_URUGUAY_2026_ROSTER_VERSION = 2;
export const CURRENT_CHILE_2026_ROSTER_VERSION = 2;
export const CURRENT_PARAGUAY_2026_ROSTER_VERSION = 2;
export const CURRENT_PERU_2026_ROSTER_VERSION = 2;
export const CURRENT_BOLIVIA_2026_ROSTER_VERSION = 2;
export const CURRENT_VENEZUELA_2026_ROSTER_VERSION = 2;
export const CURRENT_ARGENTINA_2026_ROSTER_VERSION = 2;
export const CURRENT_SAUDI_2026_ROSTER_VERSION = 2;
export const CURRENT_MEXICO_2026_ROSTER_VERSION = 2;
export const CURRENT_USA_MLS_2026_ROSTER_VERSION = 2;
export const CURRENT_CANADA_2026_ROSTER_VERSION = 2;
export const CURRENT_RUSSIA_2026_ROSTER_VERSION = 2;
export const CURRENT_PREMIER_LEAGUE_2026_ROSTER_VERSION = 3;
export const CURRENT_LALIGA_2026_ROSTER_VERSION = 1;
export const CURRENT_BUNDESLIGA_2026_ROSTER_VERSION = 1;

// === CURATED CLUB ID SETS ===
export const SERIE_A_2026_CURATED_CLUB_IDS = new Set<string>(
  Object.keys(BRAZIL_CURATED_ROSTERS_2026.serieA || {})
);
export const SERIE_B_2026_CURATED_CLUB_IDS = new Set<string>(
  Object.keys(BRAZIL_CURATED_ROSTERS_2026.serieB || {})
);
export const SERIE_C_2026_CURATED_CLUB_IDS = new Set<string>(
  Object.keys(BRAZIL_CURATED_ROSTERS_2026.serieC || {})
);
export const POTIGUAR_2026_CURATED_CLUB_IDS = new Set<string>(
  Object.keys(BRAZIL_CURATED_ROSTERS_2026.potiguar || {})
);
export const ESTADUAIS_2026_CURATED_CLUB_IDS = new Set<string>(
  ESTADUAIS_2026_CONFIG.flatMap((cfg) => cfg.defaultClubIds)
);
export const ECUADOR_2026_CURATED_CLUB_IDS = new Set<string>(
  Object.keys(SA_CURATED_ROSTERS_2026.equador || {})
);
export const COLOMBIA_2026_CURATED_CLUB_IDS = new Set<string>(
  Object.keys(SA_CURATED_ROSTERS_2026.colombia || {})
);
export const URUGUAY_2026_CURATED_CLUB_IDS = new Set<string>(
  Object.keys(SA_CURATED_ROSTERS_2026.uruguai || {})
);
export const CHILE_2026_CURATED_CLUB_IDS = new Set<string>(
  Object.keys(SA_CURATED_ROSTERS_2026.chile || {})
);
export const PARAGUAY_2026_CURATED_CLUB_IDS = new Set<string>(
  Object.keys(SA_CURATED_ROSTERS_2026.paraguai || {})
);
export const PERU_2026_CURATED_CLUB_IDS = new Set<string>(
  Object.keys(SA_CURATED_ROSTERS_2026.peru || {})
);
export const BOLIVIA_2026_CURATED_CLUB_IDS = new Set<string>(
  Object.keys(SA_CURATED_ROSTERS_2026.bolivia || {})
);
export const VENEZUELA_2026_CURATED_CLUB_IDS = new Set<string>(
  Object.keys(SA_CURATED_ROSTERS_2026.venezuela || {})
);
export const ARGENTINA_2026_CURATED_CLUB_IDS = new Set<string>(
  Object.keys(SA_CURATED_ROSTERS_2026.argentina || {})
);
export const SAUDI_2026_CURATED_CLUB_IDS = new Set<string>(
  Object.keys(WORLD_CURATED_ROSTERS_2026.saudiArabia || {})
);
export const MEXICO_2026_CURATED_CLUB_IDS = new Set<string>(
  Object.keys(WORLD_CURATED_ROSTERS_2026.mexico || {})
);
export const USA_MLS_2026_CURATED_CLUB_IDS = new Set<string>(
  Object.keys(WORLD_CURATED_ROSTERS_2026.usaMls || {})
);
export const CANADA_2026_CURATED_CLUB_IDS = new Set<string>(
  Object.keys(WORLD_CURATED_ROSTERS_2026.canada || {})
);
export const RUSSIA_2026_CURATED_CLUB_IDS = new Set<string>(
  Object.keys(WORLD_CURATED_ROSTERS_2026.russia || {})
);
export const PREMIER_LEAGUE_2026_CURATED_CLUB_IDS = new Set<string>(
  Object.keys(WORLD_CURATED_ROSTERS_2026.premierLeague || {})
);
export const LALIGA_2026_CURATED_CLUB_IDS = new Set<string>(
  Object.keys(WORLD_CURATED_ROSTERS_2026.laLiga || {})
);
export const BUNDESLIGA_2026_CURATED_CLUB_IDS = new Set<string>(
  Object.keys(WORLD_CURATED_ROSTERS_2026.bundesliga || {})
);

// === HELPER UTILITIES ===
function getPositionFromRole(role: DetailedRole): Position {
  if (role === 'GOL') return 'GK';
  if (role === 'ZAG' || role === 'LAT') return 'DF';
  if (role === 'VOL' || role === 'MEI') return 'MF';
  return 'FW';
}

function stableHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function getDefaultSpecialSkill(role: DetailedRole, overall: number, seed: number): string {
  const skillsByRole: Record<DetailedRole, string[]> = {
    GOL: ['Paredão', 'Pegador de Pênaltis', 'Saída Rápida', 'Reflexo Felino'],
    ZAG: ['Xerife da Área', 'Jogo Aéreo Forte', 'Bote Preciso', 'Liderança Defensiva'],
    LAT: ['Cruzamento Certeiro', 'Motor Inesgotável', 'Apoio Ofensivo', 'Cobertura Rápida'],
    VOL: ['Cão de Guarda', 'Passe Longo', 'Desarme Limpo', 'Pulmão de Aço'],
    MEI: ['Maestro', 'Visão de Jogo', 'Batedor de Faltas', 'Passe em Profundidade'],
    ATA: ['Finalizador Clínico', 'Drible Curto', 'Faro de Gol', 'Velocista'],
  };
  if (overall < 64 && seed % 3 === 0) return 'Regular';
  const pool = skillsByRole[role];
  return pool[seed % pool.length];
}

export function createPlayer(
  id: string,
  name: string,
  detailedRole: DetailedRole,
  overall: number,
  age: number,
  squadNumber: number,
  isStarter: boolean,
  isSubstitute: boolean,
  specialSkill: string = '',
  clubCountry: string = 'Brasil',
  nationality?: string,
  clubContext?: {
    id?: string;
    division?: Division;
    reputation?: number;
    country?: string;
    europeanLeagueId?: EuropeanLeagueId;
    southAmericanLeagueId?: SouthAmericanLeagueId;
    worldLeagueId?: WorldLeagueId;
  }
): Player {
  const seed = stableHash(`${id}_${name}_${squadNumber}`);
  const safeOvr = Math.max(48, Math.min(96, Math.round(overall)));
  const safeAge = Math.max(16, Math.min(43, Math.round(age)));
  const econContext = clubContext || { division: 'A' as Division, country: clubCountry };
  const { marketValue, wage } = recalculatePlayerEconomics(
    safeOvr,
    safeAge,
    econContext.division,
    econContext
  );
  const resolvedNat =
    nationality || resolvePlayerNationality({ id, name }, clubCountry || 'Brasil');
  const contractYears =
    safeAge <= 21 ? 3 + (seed % 2) : safeAge >= 33 ? 1 + (seed % 2) : 2 + (seed % 3);
  const preferredFoot: Player['preferredFoot'] =
    seed % 11 === 0 ? 'Ambidestro' : seed % 4 === 0 ? 'Canhoto' : 'Destro';
  const resolvedSkill =
    specialSkill && specialSkill.trim().length > 0
      ? specialSkill.trim()
      : getDefaultSpecialSkill(detailedRole, safeOvr, seed);
  const profile = getClubEconomyProfile(econContext);
  const releaseClause = Math.max(
    profile.clauseFloor,
    Math.round((marketValue * (safeOvr >= 80 ? 2.4 : 1.9)) / 10_000) * 10_000
  );

  return {
    id,
    name,
    nationality: resolvedNat,
    position: getPositionFromRole(detailedRole),
    detailedRole,
    overall: safeOvr,
    age: safeAge,
    condition: 96 + (seed % 5),
    morale: isStarter ? 'Excelente' : 'Boa',
    wage,
    marketValue,
    releaseClause,
    contractYears,
    preferredFoot,
    specialSkill: resolvedSkill,
    matches: 0,
    goals: 0,
    assists: 0,
    yellowCards: 0,
    redCards: 0,
    competitionYellowCards: {},
    competitionRedCards: {},
    suspensions: [],
    isSuspended: false,
    injuryWeeks: 0,
    isStarter,
    isSubstitute,
    squadNumber,
    ratingAverage: Number((6.5 + Math.min(1.1, Math.max(0, (safeOvr - 62) * 0.035))).toFixed(1)),
    seasonStartOverall: safeOvr,
    potential: computeRealisticPotential(safeOvr, safeAge, econContext.division),
  };
}

/**
 * Selects a balanced starting XI (1 GOL + 4 DF + 3 MF + 3 FW or closest available) and substitutes,
 * assigning deterministic pitchSlot (0..10).
 */
function normalizeBalancedLineup(squad: Player[]): Player[] {
  if (squad.length === 0) return squad;

  const sortedByOvr = [...squad].sort((a, b) => b.overall - a.overall);
  const chosenIds = new Set<string>();
  const starters: Player[] = [];

  const pickPlayers = (predicate: (p: Player) => boolean, count: number) => {
    for (const p of sortedByOvr) {
      if (starters.length >= 11 || count <= 0) break;
      if (!chosenIds.has(p.id) && predicate(p)) {
        chosenIds.add(p.id);
        starters.push(p);
        count--;
      }
    }
  };

  // Desired 4-3-3 tactical core
  pickPlayers((p) => p.detailedRole === 'GOL', 1);
  pickPlayers((p) => p.detailedRole === 'LAT', 2);
  pickPlayers((p) => p.detailedRole === 'ZAG', 2);
  pickPlayers((p) => p.detailedRole === 'VOL', 1);
  pickPlayers((p) => p.detailedRole === 'MEI', 2);
  pickPlayers((p) => p.detailedRole === 'ATA', 3);

  // Fill any remaining out-of-slot outfield spots up to 11 (avoiding 2nd GK if possible)
  pickPlayers((p) => p.detailedRole !== 'GOL', 11 - starters.length);
  pickPlayers(() => true, 11 - starters.length);

  // Sort starters cleanly into 4-3-3 pitchSlot order: GOL -> LAT -> ZAG -> VOL -> MEI -> ATA
  const slotWeight = (role: DetailedRole): number => {
    if (role === 'GOL') return 0;
    if (role === 'LAT') return 1;
    if (role === 'ZAG') return 2;
    if (role === 'VOL') return 3;
    if (role === 'MEI') return 4;
    return 5;
  };
  starters.sort((a, b) => slotWeight(a.detailedRole) - slotWeight(b.detailedRole) || b.overall - a.overall);

  const starterSlotMap = new Map<string, number>();
  starters.forEach((p, idx) => starterSlotMap.set(p.id, idx));

  const benchCandidates = sortedByOvr.filter((p) => !starterSlotMap.has(p.id));
  const subIds = new Set<string>();
  // Guarantee 1 GK on bench if available
  const benchGk = benchCandidates.find((p) => p.detailedRole === 'GOL');
  if (benchGk) subIds.add(benchGk.id);
  for (const p of benchCandidates) {
    if (subIds.size >= 12) break;
    subIds.add(p.id);
  }

  return squad.map((p) => {
    const slot = starterSlotMap.get(p.id);
    if (slot !== undefined) {
      return {
        ...p,
        isStarter: true,
        isSubstitute: false,
        pitchSlot: slot,
      };
    }
    return {
      ...p,
      isStarter: false,
      isSubstitute: subIds.has(p.id),
      pitchSlot: undefined,
    };
  });
}

export function trimSquadToMaxPlayers(
  squad: Player[],
  maxSize: number = MAX_SQUAD_SIZE,
  normalizeStarters: boolean = false
): Player[] {
  if (!squad || squad.length === 0) return [];
  let working = [...squad];

  if (working.length > maxSize) {
    const gks = working
      .filter((p) => p.detailedRole === 'GOL')
      .sort((a, b) => (b.isStarter ? 1 : 0) - (a.isStarter ? 1 : 0) || b.overall - a.overall);
    const keptGks = new Set(gks.slice(0, Math.min(3, gks.length)).map((p) => p.id));

    const prioritized = [...working].sort((a, b) => {
      const aMust = (a.isStarter ? 4 : 0) + (keptGks.has(a.id) ? 3 : 0) + (a.isSubstitute ? 1 : 0);
      const bMust = (b.isStarter ? 4 : 0) + (keptGks.has(b.id) ? 3 : 0) + (b.isSubstitute ? 1 : 0);
      if (bMust !== aMust) return bMust - aMust;
      if (b.overall !== a.overall) return b.overall - a.overall;
      return a.age - b.age;
    });
    working = prioritized.slice(0, maxSize);
  }

  const starterCount = working.filter((p) => p.isStarter).length;
  const gkStarters = working.filter((p) => p.isStarter && p.detailedRole === 'GOL').length;
  if (normalizeStarters || starterCount !== 11 || gkStarters !== 1) {
    return normalizeBalancedLineup(working);
  }
  return working;
}

const PROCEDURAL_NAMES_BY_REGION: Record<
  'BR' | 'ES' | 'EN' | 'JP' | 'ARAB' | 'FR' | 'DE' | 'PT',
  { first: string[]; last: string[] }
> = {
  BR: {
    first: [
      'Lucas', 'Gabriel', 'Matheus', 'Rafael', 'Bruno', 'Gustavo', 'Felipe', 'Rodrigo',
      'Thiago', 'Vinícius', 'Pedro', 'João', 'Caio', 'Igor', 'Danilo', 'Leandro',
      'Fábio', 'Renato', 'Marcelo', 'Eduardo', 'Diego', 'Henrique', 'André', 'Kauã',
    ],
    last: [
      'Silva', 'Santos', 'Oliveira', 'Souza', 'Lima', 'Pereira', 'Costa', 'Ferreira',
      'Almeida', 'Nascimento', 'Rodrigues', 'Araújo', 'Ribeiro', 'Carvalho', 'Gomes',
      'Martins', 'Rocha', 'Barbosa', 'Mendes', 'Teixeira', 'Nogueira', 'Bezerra',
    ],
  },
  ES: {
    first: [
      'Mateo', 'Sebastián', 'Alejandro', 'Nicolás', 'Santiago', 'Diego', 'Carlos', 'Luis',
      'Andrés', 'Juan', 'Emiliano', 'Tomás', 'Facundo', 'Lautaro', 'Franco', 'Joaquín',
    ],
    last: [
      'González', 'Rodríguez', 'Martínez', 'López', 'García', 'Fernández', 'Pérez', 'Gómez',
      'Díaz', 'Sánchez', 'Ramírez', 'Torres', 'Vargas', 'Castro', 'Morales', 'Rojas',
    ],
  },
  EN: {
    first: [
      'Oliver', 'Harry', 'Jack', 'George', 'Charlie', 'Callum', 'Liam', 'Noah',
      'Ethan', 'Mason', 'Alfie', 'Owen', 'Ben', 'Sam', 'Jamie', 'Luke',
    ],
    last: [
      'Smith', 'Brown', 'Taylor', 'Wilson', 'Davies', 'Evans', 'Thomas', 'Roberts',
      'Walker', 'Wright', 'Robinson', 'Thompson', 'White', 'Hughes', 'Edwards', 'Green',
    ],
  },
  JP: {
    first: [
      'Takumi', 'Kenji', 'Haruto', 'Yuto', 'Sota', 'Kaito', 'Ren', 'Ryota',
      'Daiki', 'Shota', 'Koji', 'Yuki', 'Naoki', 'Tsubasa', 'Kazuki', 'Riku',
    ],
    last: [
      'Sato', 'Suzuki', 'Takahashi', 'Tanaka', 'Watanabe', 'Ito', 'Yamamoto', 'Nakamura',
      'Kobayashi', 'Kato', 'Yoshida', 'Yamada', 'Sasaki', 'Yamaguchi', 'Matsumoto', 'Inoue',
    ],
  },
  ARAB: {
    first: [
      'Ahmed', 'Mohamed', 'Omar', 'Youssef', 'Karim', 'Mostafa', 'Tarek', 'Ali',
      'Hassan', 'Ibrahim', 'Mahmoud', 'Khaled', 'Hamza', 'Ayman', 'Nabil', 'Sami',
    ],
    last: [
      'El-Sayed', 'Hassan', 'Mansour', 'El-Sharif', 'Abdelrahman', 'Zaki', 'Fathy', 'Nasser',
      'Benali', 'El-Amrani', 'Bennani', 'Chakir', 'Idrissi', 'Tazi', 'Farouk', 'Adel',
    ],
  },
  FR: {
    first: ['Hugo', 'Lucas', 'Léo', 'Théo', 'Maxime', 'Julien', 'Antoine', 'Clément'],
    last: ['Martin', 'Bernard', 'Dubois', 'Robert', 'Richard', 'Petit', 'Durand', 'Moreau'],
  },
  DE: {
    first: ['Lukas', 'Jonas', 'Leon', 'Tim', 'Julian', 'Felix', 'Max', 'Tobias'],
    last: ['Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber', 'Meyer', 'Wagner', 'Becker'],
  },
  PT: {
    first: ['Diogo', 'João', 'Tiago', 'Rúben', 'Gonçalo', 'Bruno', 'André', 'Nuno'],
    last: ['Silva', 'Ferreira', 'Pereira', 'Costa', 'Oliveira', 'Santos', 'Rodrigues', 'Martins'],
  },
};

function resolveRegionKey(country?: string): keyof typeof PROCEDURAL_NAMES_BY_REGION {
  const c = (country || 'Brasil').toLowerCase();
  if (c.includes('japão') || c.includes('japao')) return 'JP';
  if (c.includes('egito') || c.includes('marrocos') || c.includes('arábia') || c.includes('arabia')) {
    return 'ARAB';
  }
  if (c.includes('portugal')) return 'PT';
  if (c.includes('inglaterra') || c.includes('escócia') || c.includes('gales') || c.includes('estados unidos') || c.includes('canadá') || c.includes('austrália') || c.includes('australia') || c.includes('nova zelândia') || c.includes('nova zelandia')) {
    return 'EN';
  }
  if (c.includes('frança') || c.includes('franca') || c.includes('bélgica')) return 'FR';
  if (c.includes('alemanha') || c.includes('áustria') || c.includes('suíça')) return 'DE';
  if (
    c.includes('argentina') ||
    c.includes('colômbia') ||
    c.includes('uruguai') ||
    c.includes('chile') ||
    c.includes('equador') ||
    c.includes('paraguai') ||
    c.includes('peru') ||
    c.includes('bolívia') ||
    c.includes('venezuela') ||
    c.includes('méxico') ||
    c.includes('espanha')
  ) {
    return 'ES';
  }
  return 'BR';
}

function generateDeterministicPlayerName(seed: number, country?: string): string {
  const bank = PROCEDURAL_NAMES_BY_REGION[resolveRegionKey(country)];
  const first = bank.first[seed % bank.first.length];
  const last = bank.last[Math.floor(seed / 7) % bank.last.length];
  return `${first} ${last}`;
}

function getBaseDivisionOvrRange(division: Division, reputation: number = 2): [number, number] {
  if (division === 'EST') return reputation >= 2 ? [55, 62] : [52, 59];
  if (division === 'D') return reputation >= 2 ? [58, 65] : [55, 62];
  if (division === 'C') return [61, 69];
  if (division === 'B') return [66, 74];
  if (division === 'SA') return reputation >= 4 ? [72, 79] : [67, 74];
  if (division === 'WL') return reputation >= 4 ? [71, 78] : [65, 73];
  if (division === 'EU') return reputation >= 4 ? [74, 83] : [65, 75];
  return [72, 81];
}

export function ensureMinimumSquadDepth(
  clubId: string,
  division: Division,
  squad: Player[],
  minDepth: number = 22,
  forceStarterCheck: boolean = false,
  clubCountry: string = 'Brasil',
  seasonYear?: number
): Player[] {
  const isReplenishingExisting = squad.length > 0;
  // Deduplicate any pre-existing duplicate player IDs defensively
  const seenIds = new Set<string>();
  const working: Player[] = [];
  for (const p of squad) {
    if (!seenIds.has(p.id)) {
      seenIds.add(p.id);
      working.push(p);
    } else {
      let dedupNonce = 1;
      let nextId = `${p.id}_u${dedupNonce}`;
      while (seenIds.has(nextId)) {
        dedupNonce += 1;
        nextId = `${p.id}_u${dedupNonce}`;
      }
      seenIds.add(nextId);
      working.push({ ...p, id: nextId });
    }
  }

  const targetDepth = Math.max(18, Math.min(MAX_SQUAD_SIZE, minDepth));
  const usedNums = new Set(working.map((p) => p.squadNumber));
  const nextSquadNumber = (preferred: number): number => {
    let n = preferred;
    while (usedNums.has(n) || n < 1 || n > 99) {
      n = (n % 98) + 1;
    }
    usedNums.add(n);
    return n;
  };

  const [minOvr, maxOvr] = getBaseDivisionOvrRange(division, working.length > 0 ? 2 : 1);
  const avgCurrent =
    working.length > 0
      ? Math.round(working.reduce((acc, p) => acc + p.overall, 0) / working.length)
      : Math.round((minOvr + maxOvr) / 2);

  // Target positional distribution across a balanced 30-man squad
  const idealTargets: Record<DetailedRole, number> = {
    GOL: 3,
    ZAG: 5,
    LAT: 5,
    VOL: 5,
    MEI: 6,
    ATA: 6,
  };
  const roleOrder: DetailedRole[] = ['GOL', 'ZAG', 'LAT', 'VOL', 'MEI', 'ATA'];
  const roleCounts: Record<DetailedRole, number> = {
    GOL: 0,
    ZAG: 0,
    LAT: 0,
    VOL: 0,
    MEI: 0,
    ATA: 0,
  };
  for (const p of working) {
    roleCounts[p.detailedRole] = (roleCounts[p.detailedRole] || 0) + 1;
  }

  const missingRoles: DetailedRole[] = [];
  const mandatoryMins: Record<DetailedRole, number> = {
    GOL: 2,
    ZAG: 3,
    LAT: 2,
    VOL: 2,
    MEI: 3,
    ATA: 3,
  };
  for (const r of roleOrder) {
    while (roleCounts[r] < mandatoryMins[r]) {
      missingRoles.push(r);
      roleCounts[r] += 1;
    }
  }

  // Fill remaining depth up to targetDepth by picking the most under-represented role (prevents ZAG hoarding)
  const outfieldRoles: DetailedRole[] = ['ZAG', 'LAT', 'VOL', 'MEI', 'ATA'];
  while (working.length + missingRoles.length < targetDepth) {
    let bestRole: DetailedRole = 'MEI';
    let bestDeficit = -999;
    for (const r of roleOrder) {
      // Only add a 3rd GK if squad has room and < 3 GKs
      if (r === 'GOL' && roleCounts.GOL >= 3) continue;
      const deficit = idealTargets[r] - roleCounts[r];
      if (deficit > bestDeficit) {
        bestDeficit = deficit;
        bestRole = r;
      }
    }
    if (bestDeficit <= 0) {
      // Pick the least-populated outfield role
      bestRole = outfieldRoles.reduce((minR, r) =>
        roleCounts[r] < roleCounts[minR] ? r : minR
      );
    }
    missingRoles.push(bestRole);
    roleCounts[bestRole] += 1;
  }

  // If squad is already at MAX_SQUAD_SIZE but lacks a mandatory GK or FW, release weakest surplus non-starter from over-stocked roles
  const criticalRolesNeeded = missingRoles.filter((r) => r === 'GOL' || r === 'ATA');
  if (working.length >= MAX_SQUAD_SIZE && criticalRolesNeeded.length > 0) {
    for (let c = 0; c < criticalRolesNeeded.length && working.length >= MAX_SQUAD_SIZE; c++) {
      const cutIdx = working
        .map((p, idx) => ({ p, idx }))
        .filter(({ p }) => p.detailedRole !== 'GOL' && p.detailedRole !== 'ATA' && !p.isStarter && !p.isLoan)
        .sort((a, b) => a.p.overall - b.p.overall)[0]?.idx;
      if (cutIdx !== undefined) {
        working.splice(cutIdx, 1);
      }
    }
  }

  const yearTag = seasonYear ? `y${seasonYear}` : 'base';
  for (let i = 0; i < missingRoles.length && working.length < MAX_SQUAD_SIZE; i++) {
    const role = missingRoles[i];
    let nonce = 0;
    let seed = stableHash(`${clubId}_depth_${yearTag}_${i}_${working.length}_${nonce}`);
    let candidateId = `${clubId}_gen_${yearTag}_${working.length}_${seed % 99999}`;
    while (seenIds.has(candidateId)) {
      nonce += 1;
      seed = stableHash(`${clubId}_depth_${yearTag}_${i}_${working.length}_${nonce}`);
      candidateId = `${clubId}_gen_${yearTag}_${working.length}_${seed % 99999}`;
    }
    seenIds.add(candidateId);

    // Replenishing existing squads across seasons brings in young academy prospects (17-21) to keep world age balanced
    const age = isReplenishingExisting ? 17 + (seed % 5) : 19 + (seed % 12);
    const ovr = isReplenishingExisting
      ? Math.max(50, Math.min(maxOvr, avgCurrent - 4 + (seed % 6)))
      : Math.max(50, Math.min(maxOvr, avgCurrent - 2 + (seed % 4)));
    const num = nextSquadNumber(role === 'GOL' ? 12 + i : 14 + i);
    const created = createPlayer(
      candidateId,
      generateDeterministicPlayerName(seed, clubCountry),
      role,
      ovr,
      age,
      num,
      false,
      working.length < 18,
      '',
      clubCountry,
      clubCountry,
      { id: clubId, division, country: clubCountry }
    );
    if (isReplenishingExisting) {
      created.potential = Math.min(92, Math.max(ovr + 5, Math.min(maxOvr + 6, ovr + 6 + (seed % 7))));
    }
    working.push(created);
  }

  const finalSquad =
    working.length > MAX_SQUAD_SIZE ? trimSquadToMaxPlayers(working, MAX_SQUAD_SIZE, true) : working;

  if (
    forceStarterCheck ||
    finalSquad.filter((p) => p.isStarter).length !== 11 ||
    finalSquad.filter((p) => p.isStarter && p.position === 'GK').length !== 1
  ) {
    return normalizeBalancedLineup(finalSquad);
  }
  return finalSquad;
}

// === TACTICS & FINANCES HELPERS ===
function buildDefaultTactics(squad: Player[]): TacticalSettings {
  const starters = squad.filter((p) => p.isStarter);
  const pool = starters.length > 0 ? starters : squad;
  const captain =
    [...pool]
      .filter((p) => p.detailedRole === 'ZAG' || p.detailedRole === 'VOL' || p.detailedRole === 'GOL')
      .sort((a, b) => b.overall + b.age * 0.4 - (a.overall + a.age * 0.4))[0] || pool[0];
  const striker =
    [...pool]
      .filter((p) => p.detailedRole === 'ATA' || p.detailedRole === 'MEI')
      .sort((a, b) => b.overall - a.overall)[0] || pool[0];
  const creator =
    [...pool]
      .filter((p) => p.detailedRole === 'MEI' || p.detailedRole === 'LAT' || p.detailedRole === 'ATA')
      .sort((a, b) => b.overall - a.overall)[0] || striker;

  return {
    formation: '4-3-3',
    mentality: 'Equilibrado',
    marking: 'Normal',
    passing: 'Misto',
    captainId: captain?.id,
    penaltyTakerId: striker?.id,
    freekickTakerId: creator?.id,
    cornerTakerId: creator?.id,
  };
}

function buildInitialClubFinances(params: {
  id: string;
  division: Division;
  reputation: number;
  country: string;
  europeanLeagueId?: EuropeanLeagueId;
  southAmericanLeagueId?: SouthAmericanLeagueId;
  worldLeagueId?: WorldLeagueId;
  stadiumCapacity: number;
  squad: Player[];
}): Club['finances'] {
  const econ = getClubEconomyProfile({
    id: params.id,
    division: params.division,
    reputation: params.reputation,
    country: params.country,
    europeanLeagueId: params.europeanLeagueId,
    southAmericanLeagueId: params.southAmericanLeagueId,
    worldLeagueId: params.worldLeagueId,
  });

  const rep = Math.max(1, Math.min(5, params.reputation));
  const monthlyPayroll = params.squad.reduce((sum, p) => sum + p.wage, 0);

  const facilityLevel =
    econ.tierId === 'EST'
      ? 1
      : econ.tierId === 'BR_D'
      ? Math.min(2, rep)
      : econ.tierId === 'BR_C' || econ.tierId === 'EU_4' || econ.tierId === 'TIER_LOWER_PRO'
      ? Math.min(3, Math.max(1, rep))
      : econ.tierId === 'BR_B' || econ.tierId === 'SA_MID' || econ.tierId === 'EU_3'
      ? Math.min(4, Math.max(2, rep))
      : Math.min(5, Math.max(3, rep));

  // Weekly expenses reflect ~1/4 monthly payroll + modest ops scaled by tier facilityMult
  const weeklyPayrollEstimate = Math.round(monthlyPayroll / 4.3);
  const weeklyOps = Math.round(14_000 * Math.max(0.12, econ.facilityMult) * (0.85 + rep * 0.12));
  const minWeeklyExpenses =
    econ.tierId === 'EST' ? 7_500 : econ.tierId === 'BR_D' ? 9_500 : 12_000;
  const weeklyExpenses = Math.max(minWeeklyExpenses, weeklyPayrollEstimate + weeklyOps);

  const commercialSponsor = Math.round(
    (econ.broadcastBaseBase * 0.08 + econ.broadcastBasePerRep * rep * 0.04) *
      Math.max(0.75, econ.commercialMult)
  );
  const weeklySponsor = Math.max(
    econ.tierId === 'EST' ? 8_000 : econ.tierId === 'BR_D' ? 14_000 : 22_000,
    Math.round(Math.max(commercialSponsor, weeklyExpenses * 0.62) / 1_000) * 1_000
  );

  const startingBalance = computeRealisticStartingBudget({
    id: params.id,
    name: '',
    shortName: '',
    initials: '',
    state: '',
    division: params.division,
    reputation: params.reputation,
    country: params.country,
    europeanLeagueId: params.europeanLeagueId,
    southAmericanLeagueId: params.southAmericanLeagueId,
    worldLeagueId: params.worldLeagueId,
    colors: { primary: '', secondary: '', text: '' },
    stadium: { name: '', capacity: params.stadiumCapacity, ticketPrice: 0, level: facilityLevel },
    finances: {
      balance: 0,
      weeklySponsor,
      weeklyExpenses,
      stadiumLevel: facilityLevel,
      trainingFacilityLevel: facilityLevel,
      medicalFacilityLevel: facilityLevel,
      youthAcademyLevel: facilityLevel,
      seasonTicketHolders: 0,
      totalIncomeSeason: 0,
      totalExpensesSeason: 0,
    },
    tactics: { formation: '4-3-3', mentality: 'Equilibrado', marking: 'Normal', passing: 'Misto' },
    squad: params.squad,
    isUser: false,
    managerName: '',
  });

  const ticketHoldersRatio =
    econ.tierId === 'EST'
      ? 0.08
      : econ.tierId === 'BR_D'
      ? 0.12
      : econ.tierId === 'BR_C'
      ? 0.18
      : econ.tierId === 'BR_B'
      ? 0.25
      : 0.35;

  const seasonTicketHolders = Math.max(
    250,
    Math.round((params.stadiumCapacity * ticketHoldersRatio) / 50) * 50
  );

  return {
    balance: startingBalance,
    weeklySponsor,
    weeklyExpenses,
    stadiumLevel: facilityLevel,
    trainingFacilityLevel: facilityLevel,
    medicalFacilityLevel: facilityLevel,
    youthAcademyLevel: facilityLevel,
    seasonTicketHolders,
    totalIncomeSeason: 0,
    totalExpensesSeason: 0,
    seasonStartBalance: startingBalance,
    popularTicketPrice: Math.max(15, Math.round(econ.refTicket * 0.85)),
    vipTicketPrice: Math.round(econ.refTicket * 2.2),
    socioMonthlyFee: econ.socioDefaultFee,
    socioTicketDiscountPct: 25,
  };
}

// === CURATED ROSTER BUILDER & MIGRATION APPLIERS ===
function buildCuratedPlayersForClub(
  clubId: string,
  tag: string,
  tuples: CuratedPlayerTuple[],
  clubContext: {
    id: string;
    division: Division;
    reputation: number;
    country: string;
    europeanLeagueId?: EuropeanLeagueId;
    southAmericanLeagueId?: SouthAmericanLeagueId;
    worldLeagueId?: WorldLeagueId;
  }
): Player[] {
  const effectiveMaxSquadSize = Math.max(MAX_SQUAD_SIZE, tuples.length);
  const seenNums = new Set<number>();
  const players = tuples.slice(0, effectiveMaxSquadSize).map((tuple, idx) => {
    const [name, role, ovr, age, rawNum, nat] = tuple;
    let num = Math.max(1, Math.min(99, rawNum || idx + 1));
    while (seenNums.has(num)) {
      num = (num % 99) + 1;
    }
    seenNums.add(num);
    return createPlayer(
      `${clubId}_${tag}_${idx + 1}_${num}`,
      name,
      role,
      ovr,
      age,
      num,
      false,
      false,
      '',
      clubContext.country,
      nat || clubContext.country,
      clubContext
    );
  });

  const gkCount = players.filter((p) => p.position === 'GK').length;
  const dfCount = players.filter((p) => p.position === 'DF').length;
  const mfCount = players.filter((p) => p.position === 'MF').length;
  const fwCount = players.filter((p) => p.position === 'FW').length;
  const ensured =
    players.length < 18 || gkCount < 2 || dfCount < 4 || mfCount < 3 || fwCount < 2
      ? ensureMinimumSquadDepth(
          clubId,
          clubContext.division,
          players,
          Math.max(18, players.length),
          true,
          clubContext.country
        )
      : normalizeBalancedLineup(players);

  return trimSquadToMaxPlayers(ensured, effectiveMaxSquadSize, true);
}

function applyCuratedRosterMapToClub(
  club: Club,
  rosterMap: Record<string, CuratedPlayerTuple[]> | undefined,
  tag: string,
  forceFullRebuild: boolean = false
): Club {
  const tuples = rosterMap?.[club.id];
  if (!tuples || tuples.length === 0) return club;

  const hasTagAlready = club.squad.some((p) => p.id.includes(`_${tag}_`));
  if (!forceFullRebuild && hasTagAlready && club.squad.length >= 18) {
    return club;
  }

  const nextSquad = buildCuratedPlayersForClub(club.id, tag, tuples, {
    id: club.id,
    division: club.division,
    reputation: club.reputation,
    country: club.country || 'Brasil',
    europeanLeagueId: club.europeanLeagueId,
    southAmericanLeagueId: club.southAmericanLeagueId,
    worldLeagueId: club.worldLeagueId,
  });

  return {
    ...club,
    squad: nextSquad,
    tactics: {
      ...club.tactics,
      ...buildDefaultTactics(nextSquad),
      formation: club.tactics?.formation || '4-3-3',
    },
  };
}

export function applyOfficialFlamengoRosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  if (club.id !== 'fla') return club;
  return applyCuratedRosterMapToClub(club, BRAZIL_CURATED_ROSTERS_2026.serieA, 'sa26', forceFullRebuild);
}

export function applyOfficialPalmeirasRosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  if (club.id !== 'pal') return club;
  return applyCuratedRosterMapToClub(club, BRAZIL_CURATED_ROSTERS_2026.serieA, 'sa26', forceFullRebuild);
}

export function applyOfficialSerieA2026RosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  return applyCuratedRosterMapToClub(club, BRAZIL_CURATED_ROSTERS_2026.serieA, 'sa26', forceFullRebuild);
}

export function applyOfficialSerieB2026RosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  return applyCuratedRosterMapToClub(club, BRAZIL_CURATED_ROSTERS_2026.serieB, 'sb26', forceFullRebuild);
}

export function applyOfficialSerieC2026RosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  return applyCuratedRosterMapToClub(club, BRAZIL_CURATED_ROSTERS_2026.serieC, 'sc26', forceFullRebuild);
}

export function applyOfficialPotiguar2026RosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  return applyCuratedRosterMapToClub(club, BRAZIL_CURATED_ROSTERS_2026.potiguar, 'pot26', forceFullRebuild);
}

export function applyOfficialPernambuco2027ToClubs(clubs: Club[]): Club[] {
  return applyPernambuco2027RostersAndManagers(clubs, {
    createPlayer,
    buildDefaultTactics,
    normalizeBalancedLineup,
  });
}

export { PERNAMBUCO_2027_ROSTERS_VERSION };

export function applyOfficialCeara2027ToClubs(clubs: Club[]): Club[] {
  return applyCeara2027RostersAndManagers(clubs, {
    createPlayer,
    buildDefaultTactics,
    normalizeBalancedLineup,
  });
}

export { CEARA_2027_ROSTERS_VERSION };

export function applyOfficialGoias2027ToClubs(clubs: Club[]): Club[] {
  return applyGoias2027RostersAndManagers(clubs, {
    createPlayer,
    buildDefaultTactics,
    normalizeBalancedLineup,
  });
}

export { GOIAS_2027_ROSTERS_VERSION };

export function applyOfficialMineiro2027ToClubs(clubs: Club[]): Club[] {
  return applyMineiro2027RostersAndManagers(clubs, {
    createPlayer,
    buildDefaultTactics,
    normalizeBalancedLineup,
  });
}

export { MINEIRO_2027_ROSTERS_VERSION };

export function applyOfficialParana2027ToClubs(clubs: Club[]): Club[] {
  return applyParana2027RostersAndManagers(clubs, {
    createPlayer,
    buildDefaultTactics,
    normalizeBalancedLineup,
  });
}

export { PARANA_2027_ROSTERS_VERSION };

export function applyOfficialEcuador2026RosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  return applyCuratedRosterMapToClub(club, SA_CURATED_ROSTERS_2026.equador, 'equ26', forceFullRebuild);
}

export function applyOfficialColombia2026RosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  return applyCuratedRosterMapToClub(club, SA_CURATED_ROSTERS_2026.colombia, 'col26', forceFullRebuild);
}

export function applyOfficialUruguay2026RosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  return applyCuratedRosterMapToClub(club, SA_CURATED_ROSTERS_2026.uruguai, 'uru26', forceFullRebuild);
}

export function applyOfficialChile2026RosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  return applyCuratedRosterMapToClub(club, SA_CURATED_ROSTERS_2026.chile, 'chi26', forceFullRebuild);
}

export function applyOfficialParaguay2026RosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  return applyCuratedRosterMapToClub(club, SA_CURATED_ROSTERS_2026.paraguai, 'par26', forceFullRebuild);
}

export function applyOfficialPeru2026RosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  return applyCuratedRosterMapToClub(club, SA_CURATED_ROSTERS_2026.peru, 'per26', forceFullRebuild);
}

export function applyOfficialBolivia2026RosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  return applyCuratedRosterMapToClub(club, SA_CURATED_ROSTERS_2026.bolivia, 'bol26', forceFullRebuild);
}

export function applyOfficialVenezuela2026RosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  return applyCuratedRosterMapToClub(club, SA_CURATED_ROSTERS_2026.venezuela, 'ven26', forceFullRebuild);
}

export function applyOfficialArgentina2026RosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  return applyCuratedRosterMapToClub(club, SA_CURATED_ROSTERS_2026.argentina, 'arg26', forceFullRebuild);
}

export function applyOfficialSaudiArabia2026RosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  return applyCuratedRosterMapToClub(club, WORLD_CURATED_ROSTERS_2026.saudiArabia, 'sau26', forceFullRebuild);
}

export function applyOfficialMexico2026RosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  return applyCuratedRosterMapToClub(club, WORLD_CURATED_ROSTERS_2026.mexico, 'mex26', forceFullRebuild);
}

export function applyOfficialUsaMls2026RosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  return applyCuratedRosterMapToClub(club, WORLD_CURATED_ROSTERS_2026.usaMls, 'mls26', forceFullRebuild);
}

export function applyOfficialCanada2026RosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  return applyCuratedRosterMapToClub(club, WORLD_CURATED_ROSTERS_2026.canada, 'can26', forceFullRebuild);
}

export function applyOfficialRussia2026RosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  return applyCuratedRosterMapToClub(club, WORLD_CURATED_ROSTERS_2026.russia, 'rus26', forceFullRebuild);
}

export function applyOfficialPremierLeague2026RosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  return applyCuratedRosterMapToClub(club, WORLD_CURATED_ROSTERS_2026.premierLeague, 'epl26', forceFullRebuild);
}

export function applyOfficialLaLiga2026RosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  return applyCuratedRosterMapToClub(club, WORLD_CURATED_ROSTERS_2026.laLiga, 'esp26', forceFullRebuild);
}

export function applyOfficialBundesliga2026RosterToClub(club: Club, forceFullRebuild: boolean = false): Club {
  return applyCuratedRosterMapToClub(club, WORLD_CURATED_ROSTERS_2026.bundesliga, 'ger26', forceFullRebuild);
}

// === RIVALRIES ===
const DEFAULT_RIVAL_PAIRS: Array<[string, string]> = [
  ['fla', 'flu'], ['fla', 'vas'], ['fla', 'bot'], ['flu', 'bot'], ['flu', 'vas'], ['vas', 'bot'],
  ['pal', 'cor'], ['pal', 'sao'], ['cor', 'sao'], ['pal', 'san'], ['cor', 'san'], ['sao', 'san'],
  ['pon', 'gua'],
  ['cam', 'cru'], ['cam', 'ame'], ['cru', 'ame'],
  ['gre', 'int'], ['gre', 'juv'], ['int', 'juv'],
  ['bah', 'vit'], ['for', 'cea'], ['cea', 'fer'], ['for', 'fer'],
  ['cap', 'cfc'], ['rem', 'pay'], ['goi', 'vil'], ['goi', 'acg'], ['vil', 'acg'],
  ['ava', 'fig'], ['ava', 'cha'], ['fig', 'cha'], ['cri', 'ava'],
  ['spo', 'nau'], ['spo', 'stc'], ['nau', 'stc'],
  ['abc', 'arn'], ['rn_ass', 'rn_mos'], ['rn_ass', 'rn_pot'], ['rn_mos', 'rn_pot'],
  ['bpb', 'trz'], ['csa', 'crb'], ['ser', 'con'],
  ['fla', 'pal'], ['fla', 'cam'], ['bah', 'spo'],
  ['boc', 'riv'], ['pen', 'nac'], ['idv', 'ldu'], ['ccl', 'uch'], ['oli', 'cer'],
  ['atn', 'med'], ['mil', 'sfe'], ['uni', 'ali_pe'], ['bol', 'bol_str'],
];

const RIVAL_MAP = (() => {
  const map = new Map<string, Set<string>>();
  for (const [a, b] of DEFAULT_RIVAL_PAIRS) {
    if (!map.has(a)) map.set(a, new Set());
    if (!map.has(b)) map.set(b, new Set());
    map.get(a)!.add(b);
    map.get(b)!.add(a);
  }
  return map;
})();

export function getDefaultClubRivals(clubId: string): string[] {
  return Array.from(RIVAL_MAP.get(clubId) || []);
}

const NEW_ZEALAND_LEAGUE_USED_SW_IDS = new Set<number>();

// === PROCEDURAL SQUAD GENERATOR FOR NON-CURATED CLUBS (SÉRIE D, ESTADUAIS, JPN, EGY, MAR) ===
function buildProceduralSquad(params: {
  id: string;
  division: Division;
  reputation: number;
  country: string;
  worldLeagueId?: WorldLeagueId;
}): Player[] {
  const [minOvr, maxOvr] =
    params.worldLeagueId === 'nzl_national'
      ? params.reputation >= 3
        ? [59, 66]
        : params.reputation >= 2
        ? [55, 62]
        : [52, 59]
      : getBaseDivisionOvrRange(params.division, params.reputation);
  const templateRoles: DetailedRole[] = [
    'GOL', 'GOL', 'GOL',
    'LAT', 'LAT', 'LAT', 'LAT',
    'ZAG', 'ZAG', 'ZAG', 'ZAG',
    'VOL', 'VOL', 'VOL',
    'MEI', 'MEI', 'MEI', 'MEI',
    'ATA', 'ATA', 'ATA', 'ATA',
  ];
  const egyptLeagueUsedIds = new Set<number>();
  const moroccoLeagueUsedIds = new Set<number>();
  const algeriaLeagueUsedIds = new Set<number>();
  const southAfricaLeagueUsedIds = new Set<number>();
  const tunisiaLeagueUsedIds = new Set<number>();
  const tanzaniaLeagueUsedIds = new Set<number>();
  const drCongoLeagueUsedIds = new Set<number>();
  const angolaLeagueUsedIds = new Set<number>();
  const sudanLeagueUsedIds = new Set<number>();
  const senegalLeagueUsedIds = new Set<number>();
  const nigeriaLeagueUsedIds = new Set<number>();
  const mozambiqueLeagueUsedIds = new Set<number>();
  const maliLeagueUsedIds = new Set<number>();
  const ghanaLeagueUsedIds = new Set<number>();
  const ivoryCoastLeagueUsedIds = new Set<number>();
  const cameroonLeagueUsedIds = new Set<number>();
  const swLeaguePicked =
    params.worldLeagueId === 'egy_premier'
      ? pickEgyptPlayersWithPhotos(
          templateRoles.length,
          stableHash(params.id),
          egyptLeagueUsedIds
        )
      : params.worldLeagueId === 'mar_botola'
      ? pickMoroccoPlayersWithPhotos(
          templateRoles.length,
          stableHash(params.id),
          moroccoLeagueUsedIds
        )
      : params.worldLeagueId === 'alg_ligue1'
      ? pickAlgeriaPlayersWithPhotos(
          templateRoles.length,
          stableHash(params.id),
          algeriaLeagueUsedIds
        )
      : params.worldLeagueId === 'rsa_psl'
      ? pickSouthAfricaPlayersWithPhotos(
          templateRoles.length,
          stableHash(params.id),
          southAfricaLeagueUsedIds
        )
      : params.worldLeagueId === 'tun_ligue1'
      ? pickTunisiaPlayersWithPhotos(
          templateRoles.length,
          stableHash(params.id),
          tunisiaLeagueUsedIds
        )
      : params.worldLeagueId === 'tan_premier'
      ? pickTanzaniaPlayersWithPhotos(
          templateRoles.length,
          stableHash(params.id),
          tanzaniaLeagueUsedIds
        )
      : params.worldLeagueId === 'cod_linafoot'
      ? pickDrCongoPlayersWithPhotos(
          templateRoles.length,
          stableHash(params.id),
          drCongoLeagueUsedIds
        )
      : params.worldLeagueId === 'ang_girabola'
      ? pickAngolaPlayersWithPhotos(
          templateRoles.length,
          stableHash(params.id),
          angolaLeagueUsedIds
        )
      : params.worldLeagueId === 'sud_premier'
      ? pickSudanPlayersWithPhotos(
          templateRoles.length,
          stableHash(params.id),
          sudanLeagueUsedIds
        )
      : params.worldLeagueId === 'nzl_national'
      ? pickNewZealandPlayersWithPhotos(
          templateRoles.length,
          stableHash(params.id),
          NEW_ZEALAND_LEAGUE_USED_SW_IDS
        )
      : params.worldLeagueId === 'sen_ligue1'
      ? pickSenegalPlayersWithPhotos(
          templateRoles.length,
          stableHash(params.id),
          senegalLeagueUsedIds
        )
      : params.worldLeagueId === 'nga_npfl'
      ? pickNigeriaPlayersWithPhotos(
          templateRoles.length,
          stableHash(params.id),
          nigeriaLeagueUsedIds
        )
      : params.worldLeagueId === 'moz_mocambola'
      ? pickMozambiquePlayersWithPhotos(
          templateRoles.length,
          stableHash(params.id),
          mozambiqueLeagueUsedIds
        )
      : params.worldLeagueId === 'mli_premiere'
      ? pickMaliPlayersWithPhotos(
          templateRoles.length,
          stableHash(params.id),
          maliLeagueUsedIds
        )
      : params.worldLeagueId === 'gha_premier'
      ? pickGhanaPlayersWithPhotos(
          templateRoles.length,
          stableHash(params.id),
          ghanaLeagueUsedIds
        )
      : params.worldLeagueId === 'civ_ligue1'
      ? pickIvoryCoastPlayersWithPhotos(
          templateRoles.length,
          stableHash(params.id),
          ivoryCoastLeagueUsedIds
        )
      : params.worldLeagueId === 'cmr_elite1'
      ? pickCameroonPlayersWithPhotos(
          templateRoles.length,
          stableHash(params.id),
          cameroonLeagueUsedIds
        )
      : [];
  const usedNames = new Set<string>();
  const usedNums = new Set<number>();
  const players: Player[] = templateRoles.map((role, idx) => {
    const seed = stableHash(`${params.id}_proc_${idx}`);
    const swPick = swLeaguePicked[idx];
    let name = swPick?.name || generateDeterministicPlayerName(seed, params.country);
    let bump = 1;
    while (usedNames.has(name)) {
      name = generateDeterministicPlayerName(seed + bump * 13, params.country);
      bump++;
    }
    usedNames.add(name);

    const isCoreStarterTier = idx === 0 || idx === 3 || idx === 4 || idx === 7 || idx === 8 || idx === 11 || idx === 14 || idx === 15 || idx === 18 || idx === 19 || idx === 20;
    const span = Math.max(2, maxOvr - minOvr);
    const rawOvr = isCoreStarterTier
      ? minOvr + Math.floor(span * 0.55) + (seed % (Math.max(2, Math.ceil(span * 0.45)) + 1))
      : minOvr + (seed % (Math.max(2, Math.floor(span * 0.7)) + 1));
    const clampedOvr = Math.max(48, Math.min(maxOvr + (params.reputation >= 4 ? 1 : 0), rawOvr));
    const age = role === 'GOL' ? 22 + (seed % 14) : 18 + (seed % 15);
    let num = role === 'GOL' ? (idx === 0 ? 1 : idx === 1 ? 12 : 22) : idx + 2;
    while (usedNums.has(num) || num < 1 || num > 99) {
      num = (num % 98) + 1;
    }
    usedNums.add(num);

    const basePlayer = createPlayer(
      `${params.id}_p_${idx + 1}`,
      name,
      role,
      clampedOvr,
      age,
      num,
      false,
      false,
      '',
      params.country,
      params.country,
      {
        id: params.id,
        division: params.division,
        reputation: params.reputation,
        country: params.country,
        worldLeagueId: params.worldLeagueId,
      }
    );
    return swPick?.soccerWikiId ? { ...basePlayer, soccerWikiId: swPick.soccerWikiId } : basePlayer;
  });

  return trimSquadToMaxPlayers(normalizeBalancedLineup(players), MAX_SQUAD_SIZE, true);
}

const EGYPT_COPA_EXTRA_BY_ID = new Map(EGYPT_COPA_EXTRA_2026.map((c) => [c.id, c]));
const MOROCCO_COPA_EXTRA_BY_ID = new Map(MOROCCO_COPA_EXTRA_2026.map((c) => [c.id, c]));
const ALGERIA_COPA_EXTRA_BY_ID = new Map(ALGERIA_COPA_EXTRA_2026.map((c) => [c.id, c]));
const SOUTH_AFRICA_COPA_EXTRA_BY_ID = new Map(
  SOUTH_AFRICA_COPA_EXTRA_2026.map((c) => [c.id, c])
);
const TUNISIA_COPA_EXTRA_BY_ID = new Map(
  TUNISIA_COPA_EXTRA_2026.map((c) => [c.id, c])
);
const TANZANIA_COPA_EXTRA_BY_ID = new Map(
  TANZANIA_COPA_EXTRA_2026.map((c) => [c.id, c])
);
const DR_CONGO_COPA_EXTRA_BY_ID = new Map(
  DR_CONGO_COPA_EXTRA_2026.map((c) => [c.id, c])
);
const ANGOLA_COPA_EXTRA_BY_ID = new Map(
  ANGOLA_COPA_EXTRA_2026.map((c) => [c.id, c])
);
const SENEGAL_COPA_EXTRA_BY_ID = new Map(
  SENEGAL_COPA_EXTRA_2026.map((c) => [c.id, c])
);
const NIGERIA_COPA_EXTRA_BY_ID = new Map(
  NIGERIA_COPA_EXTRA_2026.map((c) => [c.id, c])
);
const MOZAMBIQUE_COPA_EXTRA_BY_ID = new Map(
  MOZAMBIQUE_COPA_EXTRA_2026.map((c) => [c.id, c])
);
const MALI_COPA_EXTRA_BY_ID = new Map(
  MALI_COPA_EXTRA_2026.map((c) => [c.id, c])
);
const GHANA_COPA_EXTRA_BY_ID = new Map(
  GHANA_COPA_EXTRA_2026.map((c) => [c.id, c])
);
const IVORY_COAST_COPA_EXTRA_BY_ID = new Map(
  IVORY_COAST_COPA_EXTRA_2026.map((c) => [c.id, c])
);
const CAMEROON_COPA_EXTRA_BY_ID = new Map(
  CAMEROON_COPA_EXTRA_2026.map((c) => [c.id, c])
);

// === LOOKUP FOR CURATED NON-EU CLUB ROSTERS ===
function resolveNonEuCuratedRoster(
  clubId: string,
  division: Division,
  subLeagueId: SouthAmericanLeagueId | WorldLeagueId | null
): { tag: string; tuples: CuratedPlayerTuple[] } | null {
  if (BRAZIL_CURATED_ROSTERS_2026.serieA?.[clubId]) {
    return { tag: 'sa26', tuples: BRAZIL_CURATED_ROSTERS_2026.serieA[clubId] };
  }
  if (BRAZIL_CURATED_ROSTERS_2026.serieB?.[clubId]) {
    return { tag: 'sb26', tuples: BRAZIL_CURATED_ROSTERS_2026.serieB[clubId] };
  }
  if (BRAZIL_CURATED_ROSTERS_2026.serieC?.[clubId]) {
    return { tag: 'sc26', tuples: BRAZIL_CURATED_ROSTERS_2026.serieC[clubId] };
  }
  if (BRAZIL_CURATED_ROSTERS_2026.potiguar?.[clubId]) {
    return { tag: 'pot26', tuples: BRAZIL_CURATED_ROSTERS_2026.potiguar[clubId] };
  }

  if (subLeagueId === 'liga_arg' && SA_CURATED_ROSTERS_2026.argentina?.[clubId]) {
    return { tag: 'arg26', tuples: SA_CURATED_ROSTERS_2026.argentina[clubId] };
  }
  if (subLeagueId === 'liga_bol' && SA_CURATED_ROSTERS_2026.bolivia?.[clubId]) {
    return { tag: 'bol26', tuples: SA_CURATED_ROSTERS_2026.bolivia[clubId] };
  }
  if (subLeagueId === 'liga_chi' && SA_CURATED_ROSTERS_2026.chile?.[clubId]) {
    return { tag: 'chi26', tuples: SA_CURATED_ROSTERS_2026.chile[clubId] };
  }
  if (subLeagueId === 'liga_col' && SA_CURATED_ROSTERS_2026.colombia?.[clubId]) {
    return { tag: 'col26', tuples: SA_CURATED_ROSTERS_2026.colombia[clubId] };
  }
  if (subLeagueId === 'liga_equ' && SA_CURATED_ROSTERS_2026.equador?.[clubId]) {
    return { tag: 'equ26', tuples: SA_CURATED_ROSTERS_2026.equador[clubId] };
  }
  if (subLeagueId === 'liga_par' && SA_CURATED_ROSTERS_2026.paraguai?.[clubId]) {
    return { tag: 'par26', tuples: SA_CURATED_ROSTERS_2026.paraguai[clubId] };
  }
  if (subLeagueId === 'liga_per' && SA_CURATED_ROSTERS_2026.peru?.[clubId]) {
    return { tag: 'per26', tuples: SA_CURATED_ROSTERS_2026.peru[clubId] };
  }
  if (subLeagueId === 'liga_uru' && SA_CURATED_ROSTERS_2026.uruguai?.[clubId]) {
    return { tag: 'uru26', tuples: SA_CURATED_ROSTERS_2026.uruguai[clubId] };
  }
  if (subLeagueId === 'liga_ven' && SA_CURATED_ROSTERS_2026.venezuela?.[clubId]) {
    return { tag: 'ven26', tuples: SA_CURATED_ROSTERS_2026.venezuela[clubId] };
  }

  if (subLeagueId === 'usa_mls' && WORLD_CURATED_ROSTERS_2026.usaMls?.[clubId]) {
    return { tag: 'mls26', tuples: WORLD_CURATED_ROSTERS_2026.usaMls[clubId] };
  }
  if (subLeagueId === 'mex_ligamx' && WORLD_CURATED_ROSTERS_2026.mexico?.[clubId]) {
    return { tag: 'mex26', tuples: WORLD_CURATED_ROSTERS_2026.mexico[clubId] };
  }
  if (subLeagueId === 'can_cpl' && WORLD_CURATED_ROSTERS_2026.canada?.[clubId]) {
    return { tag: 'can26', tuples: WORLD_CURATED_ROSTERS_2026.canada[clubId] };
  }
  if (subLeagueId === 'sau_pro' && WORLD_CURATED_ROSTERS_2026.saudiArabia?.[clubId]) {
    return { tag: 'sau26', tuples: WORLD_CURATED_ROSTERS_2026.saudiArabia[clubId] };
  }
  if (subLeagueId === 'rus_premier' && WORLD_CURATED_ROSTERS_2026.russia?.[clubId]) {
    return { tag: 'rus26', tuples: WORLD_CURATED_ROSTERS_2026.russia[clubId] };
  }
  const egyptExtra = EGYPT_COPA_EXTRA_BY_ID.get(clubId);
  if (egyptExtra) {
    return { tag: 'egy_cup26', tuples: egyptExtra.players };
  }
  const moroccoExtra = MOROCCO_COPA_EXTRA_BY_ID.get(clubId);
  if (moroccoExtra) {
    return { tag: 'mar_cup26', tuples: moroccoExtra.players };
  }
  const algeriaExtra = ALGERIA_COPA_EXTRA_BY_ID.get(clubId);
  if (algeriaExtra) {
    return { tag: 'alg_cup26', tuples: algeriaExtra.players };
  }
  const southAfricaExtra = SOUTH_AFRICA_COPA_EXTRA_BY_ID.get(clubId);
  if (southAfricaExtra) {
    return { tag: 'rsa_cup26', tuples: southAfricaExtra.players };
  }
  const tunisiaExtra = TUNISIA_COPA_EXTRA_BY_ID.get(clubId);
  if (tunisiaExtra) {
    return { tag: 'tun_cup26', tuples: tunisiaExtra.players };
  }
  const tanzaniaExtra = TANZANIA_COPA_EXTRA_BY_ID.get(clubId);
  if (tanzaniaExtra) {
    return { tag: 'tan_cup26', tuples: tanzaniaExtra.players };
  }
  const drCongoExtra = DR_CONGO_COPA_EXTRA_BY_ID.get(clubId);
  if (drCongoExtra) {
    return { tag: 'cod_cup26', tuples: drCongoExtra.players };
  }
  const angolaExtra = ANGOLA_COPA_EXTRA_BY_ID.get(clubId);
  if (angolaExtra) {
    return { tag: 'ang_cup26', tuples: angolaExtra.players };
  }
  const senegalExtra = SENEGAL_COPA_EXTRA_BY_ID.get(clubId);
  if (senegalExtra) {
    return { tag: 'sen_cup26', tuples: senegalExtra.players };
  }
  const nigeriaExtra = NIGERIA_COPA_EXTRA_BY_ID.get(clubId);
  if (nigeriaExtra) {
    return { tag: 'nga_cup26', tuples: nigeriaExtra.players };
  }
  const mozambiqueExtra = MOZAMBIQUE_COPA_EXTRA_BY_ID.get(clubId);
  if (mozambiqueExtra) {
    return { tag: 'moz_cup26', tuples: mozambiqueExtra.players };
  }
  const maliExtra = MALI_COPA_EXTRA_BY_ID.get(clubId);
  if (maliExtra) {
    return { tag: 'mli_cup26', tuples: maliExtra.players };
  }
  const ghanaExtra = GHANA_COPA_EXTRA_BY_ID.get(clubId);
  if (ghanaExtra) {
    return { tag: 'gha_cup26', tuples: ghanaExtra.players };
  }
  const ivoryCoastExtra = IVORY_COAST_COPA_EXTRA_BY_ID.get(clubId);
  if (ivoryCoastExtra) {
    return { tag: 'civ_cup26', tuples: ivoryCoastExtra.players };
  }
  const cameroonExtra = CAMEROON_COPA_EXTRA_BY_ID.get(clubId);
  if (cameroonExtra) {
    return { tag: 'cmr_cup26', tuples: cameroonExtra.players };
  }

  return null;
}

function buildNonEuClubFromMeta(meta: NonEuClubMetaTuple): Club {
  const [
    id,
    name,
    shortName,
    initials,
    state,
    division,
    subLeagueId,
    reputation,
    country,
    primary,
    secondary,
    text,
    stadiumName,
    capacity,
    managerName,
  ] = meta;

  const southAmericanLeagueId =
    division === 'SA' ? (subLeagueId as SouthAmericanLeagueId) : undefined;
  const worldLeagueId = division === 'WL' ? (subLeagueId as WorldLeagueId) : undefined;

  const curated = resolveNonEuCuratedRoster(id, division, subLeagueId);
  const clubContext = {
    id,
    division,
    reputation,
    country,
    southAmericanLeagueId,
    worldLeagueId,
  };

  const squad = curated
    ? buildCuratedPlayersForClub(id, curated.tag, curated.tuples, clubContext)
    : buildProceduralSquad({
        id,
        division,
        reputation,
        country,
        worldLeagueId,
      });

  const econ = getClubEconomyProfile(clubContext);
  const finances = buildInitialClubFinances({
    ...clubContext,
    stadiumCapacity: capacity,
    squad,
  });

  const CUSTOM_CLUB_LOGOS: Record<string, string> = {
    rn_ass: '/assets/aistudio/ASSU_6837087e.png',
  };

  const swEgyptId = EGYPT_CLUB_ID_TO_SOCCERWIKI_ID[id];
  const egyptLogo =
    id.startsWith('wl_egy_') && swEgyptId
      ? `https://cdn.soccerwiki.org/images/logos/clubs/${swEgyptId}.png`
      : undefined;
  const swMoroccoId = MOROCCO_CLUB_ID_TO_SOCCERWIKI_ID[id];
  const moroccoLogo = id.startsWith('wl_mar_')
    ? resolveMoroccoClubLogoByIdOrName(id, name) || undefined
    : undefined;
  const swAlgeriaId = ALGERIA_CLUB_ID_TO_SOCCERWIKI_ID[id];
  const algeriaLogo = id.startsWith('wl_alg_')
    ? resolveAlgeriaClubLogoByIdOrName(id, name) || undefined
    : undefined;
  const swSouthAfricaId = SOUTH_AFRICA_CLUB_ID_TO_SOCCERWIKI_ID[id];
  const southAfricaLogo = id.startsWith('wl_rsa_')
    ? resolveSouthAfricaClubLogoByIdOrName(id, name) || undefined
    : undefined;
  const swTunisiaId = TUNISIA_CLUB_ID_TO_SOCCERWIKI_ID[id];
  const tunisiaLogo = id.startsWith('wl_tun_')
    ? resolveTunisiaClubLogoByIdOrName(id, name) || undefined
    : undefined;
  const swTanzaniaId = TANZANIA_CLUB_ID_TO_SOCCERWIKI_ID[id];
  const tanzaniaLogo = id.startsWith('wl_tan_')
    ? resolveTanzaniaClubLogoByIdOrName(id, name) || undefined
    : undefined;
  const swDrCongoId = DR_CONGO_CLUB_ID_TO_SOCCERWIKI_ID[id];
  const drCongoLogo = id.startsWith('wl_cod_')
    ? resolveDrCongoClubLogoByIdOrName(id, name) || undefined
    : undefined;
  const swAngolaId = ANGOLA_CLUB_ID_TO_SOCCERWIKI_ID[id];
  const angolaLogo = id.startsWith('wl_ang_')
    ? resolveAngolaClubLogoByIdOrName(id, name) || undefined
    : undefined;
  const swSudanId = SUDAN_CLUB_ID_TO_SOCCERWIKI_ID[id];
  const sudanLogo = id.startsWith('wl_sud_')
    ? resolveSudanClubLogoByIdOrName(id, name) || undefined
    : undefined;
  const swSenegalId = SENEGAL_CLUB_ID_TO_SOCCERWIKI_ID[id];
  const senegalLogo = id.startsWith('wl_sen_')
    ? resolveSenegalClubLogoByIdOrName(id, name) || undefined
    : undefined;
  const swNigeriaId = NIGERIA_CLUB_ID_TO_SOCCERWIKI_ID[id];
  const nigeriaLogo = id.startsWith('wl_nga_')
    ? resolveNigeriaClubLogoByIdOrName(id, name) || undefined
    : undefined;
  const swMozambiqueId = MOZAMBIQUE_CLUB_ID_TO_SOCCERWIKI_ID[id];
  const mozambiqueLogo = id.startsWith('wl_moz_')
    ? resolveMozambiqueClubLogoByIdOrName(id, name) || undefined
    : undefined;
  const swMaliId = MALI_CLUB_ID_TO_SOCCERWIKI_ID[id];
  const maliLogo = id.startsWith('wl_mli_')
    ? resolveMaliClubLogoByIdOrName(id, name) || undefined
    : undefined;
  const swGhanaId = GHANA_CLUB_ID_TO_SOCCERWIKI_ID[id];
  const ghanaLogo = id.startsWith('wl_gha_')
    ? resolveGhanaClubLogoByIdOrName(id, name) || undefined
    : undefined;
  const swIvoryCoastId = IVORY_COAST_CLUB_ID_TO_SOCCERWIKI_ID[id];
  const ivoryCoastLogo = id.startsWith('wl_civ_')
    ? resolveIvoryCoastClubLogoByIdOrName(id, name) || undefined
    : undefined;
  const swCameroonId = CAMEROON_CLUB_ID_TO_SOCCERWIKI_ID[id];
  const cameroonLogo = id.startsWith('wl_cmr_')
    ? resolveCameroonClubLogoByIdOrName(id, name) || undefined
    : undefined;
  const swNewZealandId = NEW_ZEALAND_CLUB_ID_TO_SOCCERWIKI_ID[id];
  const newZealandLogo = id.startsWith('wl_nzl_')
    ? resolveNewZealandClubLogoByIdOrName(id, name) || undefined
    : undefined;
  const resolvedSwId = swEgyptId || swMoroccoId || swAlgeriaId || swSouthAfricaId || swTunisiaId || swTanzaniaId || swDrCongoId || swAngolaId || swSudanId || swSenegalId || swNigeriaId || swMozambiqueId || swMaliId || swGhanaId || swIvoryCoastId || swCameroonId || swNewZealandId;

  return {
    id,
    name,
    shortName,
    initials,
    state,
    division,
    reputation,
    country,
    southAmericanLeagueId,
    worldLeagueId,
    rivals: getDefaultClubRivals(id),
    colors: { primary, secondary, text },
    logoUrl: CUSTOM_CLUB_LOGOS[id] || egyptLogo || moroccoLogo || algeriaLogo || southAfricaLogo || tunisiaLogo || tanzaniaLogo || drCongoLogo || angolaLogo || sudanLogo || senegalLogo || nigeriaLogo || mozambiqueLogo || maliLogo || ghanaLogo || ivoryCoastLogo || cameroonLogo || newZealandLogo,
    ...(resolvedSwId ? { soccerWikiId: resolvedSwId } : {}),
    stadium: {
      name: stadiumName,
      capacity,
      ticketPrice: econ.refTicket,
      level: finances.stadiumLevel,
    },
    finances,
    tactics: buildDefaultTactics(squad),
    squad,
    isUser: false,
    managerName,
  };
}

// === EU CLUB BUILDERS ===
function contrastTextForHex(hex: string): string {
  const cleaned = hex.replace('#', '');
  if (cleaned.length !== 6) return '#ffffff';
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.72 ? '#0f172a' : '#ffffff';
}

function makeShortInitials(shortName: string): string {
  const cleaned = shortName.replace(/[^A-Za-zÀ-ÿ0-9]/g, '').toUpperCase();
  return (cleaned.slice(0, 3) || 'CLB').padEnd(3, 'X');
}

function buildEuClub(params: {
  id: string;
  name: string;
  shortName: string;
  country: string;
  state: string;
  reputation: number;
  primaryColor: string;
  managerName: string;
  europeanLeagueId?: EuropeanLeagueId;
  stadiumName?: string;
  tuples: Array<CuratedPlayerTuple | Top5PlayerTuple>;
  tag?: string;
}): Club {
  const isEplCurated =
    params.europeanLeagueId === 'eng_premier' &&
    Boolean(WORLD_CURATED_ROSTERS_2026.premierLeague?.[params.id]);
  const isLaLigaCurated =
    params.europeanLeagueId === 'esp_laliga' &&
    Boolean(WORLD_CURATED_ROSTERS_2026.laLiga?.[params.id]);
  const isBundesligaCurated =
    params.europeanLeagueId === 'ger_bundesliga' &&
    Boolean(WORLD_CURATED_ROSTERS_2026.bundesliga?.[params.id]);

  const finalTuples: CuratedPlayerTuple[] = isEplCurated
    ? WORLD_CURATED_ROSTERS_2026.premierLeague[params.id]
    : isLaLigaCurated
    ? WORLD_CURATED_ROSTERS_2026.laLiga[params.id]
    : isBundesligaCurated
    ? WORLD_CURATED_ROSTERS_2026.bundesliga[params.id]
    : params.tuples.map((t) => [t[0], t[1], t[2], t[3], t[4], t[5]]);

  const clubContext = {
    id: params.id,
    division: 'EU' as Division,
    reputation: params.reputation,
    country: params.country,
    europeanLeagueId: params.europeanLeagueId,
  };

  const tag = isEplCurated
    ? 'epl26'
    : isLaLigaCurated
    ? 'esp26'
    : isBundesligaCurated
    ? 'ger26'
    : params.tag || 'eu26';
  const squad = buildCuratedPlayersForClub(params.id, tag, finalTuples, clubContext);

  const econ = getClubEconomyProfile(clubContext);
  const seed = stableHash(params.id);
  const capacity =
    econ.tierId === 'EU_TOP5'
      ? 26_000 + params.reputation * 9_500 + (seed % 8_000)
      : econ.tierId === 'EU_2'
      ? 16_000 + params.reputation * 6_500 + (seed % 6_000)
      : econ.tierId === 'EU_3'
      ? 9_000 + params.reputation * 3_200 + (seed % 4_000)
      : 5_000 + params.reputation * 2_000 + (seed % 2_500);

  const finances = buildInitialClubFinances({
    ...clubContext,
    stadiumCapacity: capacity,
    squad,
  });

  const text = contrastTextForHex(params.primaryColor);
  const secondary = text === '#ffffff' ? '#ffffff' : '#111111';

  return {
    id: params.id,
    name: params.name,
    shortName: params.shortName,
    initials: makeShortInitials(params.shortName),
    state: params.state,
    division: 'EU',
    reputation: params.reputation,
    country: params.country,
    europeanLeagueId: params.europeanLeagueId,
    rivals: getDefaultClubRivals(params.id),
    colors: {
      primary: params.primaryColor,
      secondary,
      text,
    },
    stadium: {
      name: params.stadiumName || `${params.shortName} Arena`,
      capacity,
      ticketPrice: econ.refTicket,
      level: finances.stadiumLevel,
    },
    finances,
    tactics: buildDefaultTactics(squad),
    squad,
    isUser: false,
    managerName: params.managerName,
  };
}

function buildAllEuropeanClubs(): Club[] {
  const euClubs: Club[] = [];

  for (const meta of TOP5_CLUBS_META) {
    const rawTuples = TOP5_SQUADS_DATA[meta.id] || [];
    euClubs.push(
      buildEuClub({
        id: meta.id,
        name: meta.name,
        shortName: meta.shortName,
        country: meta.country,
        state: meta.state,
        reputation: meta.reputation,
        primaryColor: meta.primaryColor,
        managerName: meta.managerName,
        europeanLeagueId: meta.leagueId,
        tuples: rawTuples,
        tag: 'top5',
      })
    );
  }

  const pushEuLeague = (
    list: Array<{
      id: string;
      name: string;
      shortName: string;
      reputation: number;
      primaryColor: string;
      managerName: string;
      players: CuratedPlayerTuple[];
      country?: string;
      stateCode?: string;
    }>,
    europeanLeagueId: EuropeanLeagueId,
    defaultCountry: string,
    defaultState: string
  ) => {
    for (const c of list) {
      euClubs.push(
        buildEuClub({
          id: c.id,
          name: c.name,
          shortName: c.shortName,
          country: c.country || defaultCountry,
          state: c.stateCode || defaultState,
          reputation: c.reputation,
          primaryColor: c.primaryColor,
          managerName: c.managerName,
          europeanLeagueId: c.id === 'eu_sp2_hbs' ? undefined : europeanLeagueId,
          tuples: c.players,
        })
      );
    }
  };

  pushEuLeague(PORTUGAL_LEAGUE_2026, 'por_primeira', 'Portugal', 'POR');
  pushEuLeague(PORTUGAL_LEAGUE_2_2026, 'por_liga2', 'Portugal', 'POR');
  pushEuLeague(BELGIUM_LEAGUE_2026, 'bel_pro_league', 'Bélgica', 'BEL');
  pushEuLeague(BELGIUM_LEAGUE_2_2026, 'bel_challenger_pro', 'Bélgica', 'BEL');
  pushEuLeague(NETHERLANDS_LEAGUE_2026, 'ned_eredivisie', 'Holanda', 'NED');
  pushEuLeague(NETHERLANDS_LEAGUE_2_2026, 'ned_eerste', 'Holanda', 'NED');
  pushEuLeague(TURKEY_LEAGUE_2026, 'tur_super_lig', 'Turquia', 'TUR');
  pushEuLeague(GREECE_LEAGUE_2026, 'gre_super_league', 'Grécia', 'GRE');
  pushEuLeague(SCOTLAND_LEAGUE_2026, 'sco_premiership', 'Escócia', 'SCO');
  pushEuLeague(NORWAY_LEAGUE_2026, 'nor_eliteserien', 'Noruega', 'NOR');
  pushEuLeague(SWITZERLAND_LEAGUE_2026, 'sui_super_league', 'Suíça', 'SUI');
  pushEuLeague(DENMARK_LEAGUE_2026, 'den_superliga', 'Dinamarca', 'DEN');
  pushEuLeague(SWEDEN_LEAGUE_2026, 'swe_allsvenskan', 'Suécia', 'SWE');
  pushEuLeague(UKRAINE_LEAGUE_2026, 'ukr_premier', 'Ucrânia', 'UKR');
  pushEuLeague(CZECH_LEAGUE_2026, 'cze_chance_liga', 'República Tcheca', 'CZE');
  pushEuLeague(AUSTRIA_LEAGUE_2026, 'aut_bundesliga', 'Áustria', 'AUT');
  pushEuLeague(POLAND_LEAGUE_2026, 'pol_ekstraklasa', 'Polônia', 'POL');
  pushEuLeague(SERBIA_LEAGUE_2026, 'srb_superliga', 'Sérvia', 'SRB');
  pushEuLeague(SPECIAL_LEAGUE_1_2026, 'eu_special_1', 'Europa Central', 'EUR');
  pushEuLeague(SPECIAL_LEAGUE_2_2026, 'eu_special_2', 'Leste Europeu', 'EUR');
  pushEuLeague(CHAMPIONSHIP_LEAGUE_2026, 'eng_championship', 'Inglaterra', 'ENG');
  pushEuLeague(LEAGUE_ONE_2026, 'eng_league_one', 'Inglaterra', 'ENG');
  pushEuLeague(LEAGUE_TWO_2026, 'eng_league_two', 'Inglaterra', 'ENG');
  pushEuLeague(BUNDESLIGA2_LEAGUE_2026, 'ger_bundesliga2', 'Alemanha', 'GER');
  pushEuLeague(LIGUE2_LEAGUE_2026, 'fra_ligue2', 'França', 'FRA');
  pushEuLeague(LALIGA2_LEAGUE_2026, 'esp_laliga2', 'Espanha', 'ESP');
  pushEuLeague(SERIE_B_ITA_LEAGUE_2026, 'ita_serie_b', 'Itália', 'ITA');

  // 27 clubes espanhóis de divisões inferiores (Primera/Segunda Federación) exclusivos da Copa del Rey
  for (const c of SPAIN_COPA_EXTRA_2026) {
    euClubs.push(
      buildEuClub({
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        country: 'Espanha',
        state: 'ESP',
        reputation: c.reputation,
        primaryColor: c.primaryColor,
        managerName: c.managerName,
        stadiumName: c.stadiumName,
        tuples: c.players,
        tag: 'esp3_26',
      })
    );
  }

  // 4 clubes italianos da Serie C exclusivos da Coppa Italia (Catânia, Potência, Ravenna, União Brescia)
  for (const c of ITALY_COPA_EXTRA_2026) {
    euClubs.push(
      buildEuClub({
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        country: 'Itália',
        state: 'ITA',
        reputation: c.reputation,
        primaryColor: c.primaryColor,
        managerName: c.managerName,
        stadiumName: c.stadiumName,
        tuples: c.players,
        tag: 'ita3_26',
      })
    );
  }

  // 20 clubes franceses do Championnat National / N2 exclusivos da Coupe de France
  for (const c of FRANCE_COPA_EXTRA_2026) {
    euClubs.push(
      buildEuClub({
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        country: 'França',
        state: 'FRA',
        reputation: c.reputation,
        primaryColor: c.primaryColor,
        managerName: c.managerName,
        stadiumName: c.stadiumName,
        tuples: c.players,
        tag: 'fra3_26',
      })
    );
  }

  // 28 clubes alemães da 3. Liga / Regionalliga exclusivos da DFB-Pokal (Copa da Alemanha)
  for (const c of GERMANY_COPA_EXTRA_2026) {
    euClubs.push(
      buildEuClub({
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        country: 'Alemanha',
        state: 'GER',
        reputation: c.reputation,
        primaryColor: c.primaryColor,
        managerName: c.managerName,
        stadiumName: c.stadiumName,
        tuples: c.players,
        tag: 'ger3_26',
      })
    );
  }

  // 32 clubes ingleses Non-League (National League L5–L8) exclusivos da Emirates FA Cup
  for (const c of ENGLAND_FACUP_EXTRA_2026) {
    euClubs.push(
      buildEuClub({
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        country: 'Inglaterra',
        state: 'ENG',
        reputation: c.reputation,
        primaryColor: c.primaryColor,
        managerName: c.managerName,
        stadiumName: c.stadiumName,
        tuples: c.players,
        tag: 'eng5_26',
      })
    );
  }

  // 19 clubes portugueses de divisões inferiores (L2–L5) exclusivos da Taça de Portugal
  for (const c of PORTUGAL_COPA_EXTRA_2026) {
    euClubs.push(
      buildEuClub({
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        country: 'Portugal',
        state: 'POR',
        reputation: c.reputation,
        primaryColor: c.primaryColor,
        managerName: c.managerName,
        stadiumName: c.stadiumName,
        tuples: c.players,
        tag: 'por2_26',
      })
    );
  }

  // 14 clubes holandeses da 2ª divisão (Keuken Kampioen Divisie) exclusivos da KNVB Beker (32 clubes)
  for (const c of NETHERLANDS_COPA_EXTRA_2026) {
    euClubs.push(
      buildEuClub({
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        country: 'Holanda',
        state: 'NED',
        reputation: c.reputation,
        primaryColor: c.primaryColor,
        managerName: c.managerName,
        stadiumName: c.stadiumName,
        tuples: c.players,
        tag: 'ned2_26',
      })
    );
  }

  // 14 clubes belgas de divisões inferiores (Challenger Pro League / Nacional) exclusivos da Croky Cup (32 clubes)
  for (const c of BELGIUM_COPA_EXTRA_2026) {
    euClubs.push(
      buildEuClub({
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        country: 'Bélgica',
        state: 'BEL',
        reputation: c.reputation,
        primaryColor: c.primaryColor,
        managerName: c.managerName,
        stadiumName: c.stadiumName,
        tuples: c.players,
        tag: 'bel2_26',
      })
    );
  }

  // 16 clubes ucranianos de divisões inferiores exclusivos da Copa da Ucrânia (32 clubes)
  for (const c of UKRAINE_COPA_EXTRA_2026) {
    euClubs.push(
      buildEuClub({
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        country: 'Ucrânia',
        state: 'UKR',
        reputation: c.reputation,
        primaryColor: c.primaryColor,
        managerName: c.managerName,
        stadiumName: c.stadiumName,
        tuples: c.players,
        tag: 'ukr2_26',
      })
    );
  }

  // 16 clubes tchecos de divisões inferiores exclusivos da Copa da República Tcheca (32 clubes)
  for (const c of CZECH_COPA_EXTRA_2026) {
    euClubs.push(
      buildEuClub({
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        country: 'República Tcheca',
        state: 'CZE',
        reputation: c.reputation,
        primaryColor: c.primaryColor,
        managerName: c.managerName,
        stadiumName: c.stadiumName,
        tuples: c.players,
        tag: 'cze2_26',
      })
    );
  }

  // 16 clubes austríacos da 2ª divisão exclusivos da Copa da Áustria (28 clubes)
  for (const c of AUSTRIA_COPA_EXTRA_2026) {
    euClubs.push(
      buildEuClub({
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        country: 'Áustria',
        state: 'AUT',
        reputation: c.reputation,
        primaryColor: c.primaryColor,
        managerName: c.managerName,
        stadiumName: c.stadiumName,
        tuples: c.players,
        tag: 'aut2_26',
      })
    );
  }

  // 14 clubes poloneses de divisões inferiores exclusivos da Copa da Polônia (32 clubes)
  for (const c of POLAND_COPA_EXTRA_2026) {
    euClubs.push(
      buildEuClub({
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        country: 'Polônia',
        state: 'POL',
        reputation: c.reputation,
        primaryColor: c.primaryColor,
        managerName: c.managerName,
        stadiumName: c.stadiumName,
        tuples: c.players,
        tag: 'pol2_26',
      })
    );
  }

  // 18 clubes sérvios de divisões inferiores exclusivos da Copa da Sérvia (32 clubes)
  for (const c of SERBIA_COPA_EXTRA_2026) {
    euClubs.push(
      buildEuClub({
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        country: 'Sérvia',
        state: 'SRB',
        reputation: c.reputation,
        primaryColor: c.primaryColor,
        managerName: c.managerName,
        stadiumName: c.stadiumName,
        tuples: c.players,
        tag: 'srb2_26',
      })
    );
  }

  // 14 clubes turcos de divisões inferiores (TFF 1. Lig / 2. Lig) exclusivos da Türkiye Kupası (32 clubes)
  for (const c of TURKEY_COPA_EXTRA_2026) {
    euClubs.push(
      buildEuClub({
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        country: 'Turquia',
        state: 'TUR',
        reputation: c.reputation,
        primaryColor: c.primaryColor,
        managerName: c.managerName,
        stadiumName: c.stadiumName,
        tuples: c.players,
        tag: 'tur2_26',
      })
    );
  }

  // 2 clubes gregos da Super League 2 exclusivos da Copa da Grécia (Kypello Elladas — 16 clubes)
  for (const c of GREECE_COPA_EXTRA_2026) {
    euClubs.push(
      buildEuClub({
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        country: 'Grécia',
        state: 'GRE',
        reputation: c.reputation,
        primaryColor: c.primaryColor,
        managerName: c.managerName,
        stadiumName: c.stadiumName,
        tuples: c.players,
        tag: 'gre2_26',
      })
    );
  }

  // 16 clubes noruegueses da OBOS-ligaen exclusivos da Copa da Noruega (NM Cupen — 32 clubes)
  for (const c of NORWAY_COPA_EXTRA_2026) {
    euClubs.push(
      buildEuClub({
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        country: 'Noruega',
        state: 'NOR',
        reputation: c.reputation,
        primaryColor: c.primaryColor,
        managerName: c.managerName,
        stadiumName: c.stadiumName,
        tuples: c.players,
        tag: 'nor2_26',
      })
    );
  }

  // 12 clubes dinamarqueses da 1. Division exclusivos da Copa da Dinamarca (DBU Pokalen — 24 clubes)
  for (const c of DENMARK_COPA_EXTRA_2026) {
    euClubs.push(
      buildEuClub({
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        country: 'Dinamarca',
        state: 'DEN',
        reputation: c.reputation,
        primaryColor: c.primaryColor,
        managerName: c.managerName,
        stadiumName: c.stadiumName,
        tuples: c.players,
        tag: 'den2_26',
      })
    );
  }

  // 4 clubes suíços da Challenge League exclusivos da Copa da Suíça (Schweizer Cup — 16 clubes)
  for (const c of SWITZERLAND_COPA_EXTRA_2026) {
    euClubs.push(
      buildEuClub({
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        country: 'Suíça',
        state: 'SUI',
        reputation: c.reputation,
        primaryColor: c.primaryColor,
        managerName: c.managerName,
        stadiumName: c.stadiumName,
        tuples: c.players,
        tag: 'sui2_26',
      })
    );
  }

  // 16 clubes suecos da Superettan exclusivos da Copa da Suécia (Svenska Cupen — 32 clubes)
  for (const c of SWEDEN_COPA_EXTRA_2026) {
    euClubs.push(
      buildEuClub({
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        country: 'Suécia',
        state: 'SWE',
        reputation: c.reputation,
        primaryColor: c.primaryColor,
        managerName: c.managerName,
        stadiumName: c.stadiumName,
        tuples: c.players,
        tag: 'swe2_26',
      })
    );
  }

  // 4 clubes escoceses das divisões de acesso exclusivos da Copa da Escócia (Scottish Cup — 16 clubes)
  for (const c of SCOTLAND_COPA_EXTRA_2026) {
    euClubs.push(
      buildEuClub({
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        country: 'Escócia',
        state: 'SCO',
        reputation: c.reputation,
        primaryColor: c.primaryColor,
        managerName: c.managerName,
        stadiumName: c.stadiumName,
        tuples: c.players,
        tag: 'sco2_26',
      })
    );
  }

  // 2 clubes europeus extras exclusivos da UEFA Conference League 2026/27 (FC Iberia 1999 Tbilisi e Universitatea Craiova)
  for (const c of UEFA_CONFERENCE_EXTRA_2026) {
    euClubs.push(
      buildEuClub({
        id: c.id,
        name: c.name,
        shortName: c.shortName,
        country: c.country,
        state: c.stateCode,
        reputation: c.reputation,
        primaryColor: c.primaryColor,
        managerName: c.managerName,
        stadiumName: c.stadiumName,
        tuples: c.players,
        tag: 'uecl26',
      })
    );
  }

  return euClubs;
}

function buildSouthAmericanCopaExtraClubs(): Club[] {
  const saExtra: Club[] = [];
  for (const c of ARGENTINA_COPA_EXTRA_2026) {
    const clubContext = {
      id: c.id,
      division: 'SA' as Division,
      reputation: c.reputation,
      country: 'Argentina',
    };
    const finalTuples: CuratedPlayerTuple[] = c.players.map((t) => [
      t[0],
      t[1],
      t[2],
      t[3],
      t[4],
      t[5],
    ]);
    const squad = buildCuratedPlayersForClub(c.id, 'arg2_26', finalTuples, clubContext);
    const econ = getClubEconomyProfile(clubContext);
    const seed = stableHash(c.id);
    const capacity = 9_000 + c.reputation * 4_500 + (seed % 5_000);
    const finances = buildInitialClubFinances({
      ...clubContext,
      stadiumCapacity: capacity,
      squad,
    });
    const text = contrastTextForHex(c.primaryColor);
    const secondary = text === '#ffffff' ? '#ffffff' : '#111111';

    saExtra.push({
      id: c.id,
      name: c.name,
      shortName: c.shortName,
      initials: makeShortInitials(c.shortName),
      state: 'ARG',
      division: 'SA',
      reputation: c.reputation,
      country: 'Argentina',
      argentinaLeagueTier: c.tierLevel,
      southAmericanLeagueId: undefined,
      rivals: getDefaultClubRivals(c.id),
      colors: {
        primary: c.primaryColor,
        secondary,
        text,
      },
      stadium: {
        name: c.stadiumName,
        capacity,
        ticketPrice: econ.refTicket,
        level: finances.stadiumLevel,
      },
      finances,
      tactics: buildDefaultTactics(squad),
      squad,
      isUser: false,
      managerName: c.managerName,
    });
  }
  for (const c of BOLIVIA_SEGUNDA_2026) {
    const clubContext = {
      id: c.id,
      division: 'SA' as Division,
      reputation: c.reputation,
      country: 'Bolívia',
    };
    const finalTuples: CuratedPlayerTuple[] = c.players.map((t) => [
      t[0],
      t[1],
      t[2],
      t[3],
      t[4],
      t[5],
    ]);
    const squad = buildCuratedPlayersForClub(c.id, 'bol2_26', finalTuples, clubContext);
    const econ = getClubEconomyProfile(clubContext);
    const capacity = c.stadiumCapacity;
    const finances = buildInitialClubFinances({
      ...clubContext,
      stadiumCapacity: capacity,
      squad,
    });
    const text = contrastTextForHex(c.primaryColor);

    saExtra.push({
      id: c.id,
      name: c.name,
      shortName: c.shortName,
      initials: makeShortInitials(c.shortName),
      state: 'BOL',
      division: 'SA',
      reputation: c.reputation,
      country: 'Bolívia',
      boliviaLeagueTier: c.tierLevel,
      southAmericanLeagueId: undefined,
      rivals: getDefaultClubRivals(c.id),
      colors: {
        primary: c.primaryColor,
        secondary: c.secondaryColor,
        text,
      },
      stadium: {
        name: c.stadiumName,
        capacity,
        ticketPrice: econ.refTicket,
        level: finances.stadiumLevel,
      },
      finances,
      tactics: buildDefaultTactics(squad),
      squad,
      isUser: false,
      managerName: c.managerName,
    });
  }
  for (const c of CHILE_SEGUNDA_2026) {
    const clubContext = {
      id: c.id,
      division: 'SA' as Division,
      reputation: c.reputation,
      country: 'Chile',
    };
    const finalTuples: CuratedPlayerTuple[] = c.players.map((t) => [
      t[0],
      t[1],
      t[2],
      t[3],
      t[4],
      t[5],
    ]);
    const squad = buildCuratedPlayersForClub(c.id, 'chi2_26', finalTuples, clubContext);
    const econ = getClubEconomyProfile(clubContext);
    const capacity = c.stadiumCapacity;
    const finances = buildInitialClubFinances({
      ...clubContext,
      stadiumCapacity: capacity,
      squad,
    });
    const text = contrastTextForHex(c.primaryColor);

    saExtra.push({
      id: c.id,
      name: c.name,
      shortName: c.shortName,
      initials: makeShortInitials(c.shortName),
      state: 'CHI',
      division: 'SA',
      reputation: c.reputation,
      country: 'Chile',
      chileLeagueTier: c.tierLevel,
      southAmericanLeagueId: undefined,
      rivals: getDefaultClubRivals(c.id),
      colors: {
        primary: c.primaryColor,
        secondary: c.secondaryColor,
        text,
      },
      stadium: {
        name: c.stadiumName,
        capacity,
        ticketPrice: econ.refTicket,
        level: finances.stadiumLevel,
      },
      finances,
      tactics: buildDefaultTactics(squad),
      squad,
      isUser: false,
      managerName: c.managerName,
    });
  }
  for (const c of COLOMBIA_SEGUNDA_2026) {
    const clubContext = {
      id: c.id,
      division: 'SA' as Division,
      reputation: c.reputation,
      country: 'Colômbia',
    };
    const finalTuples: CuratedPlayerTuple[] = c.players.map((t) => [
      t[0],
      t[1],
      t[2],
      t[3],
      t[4],
      t[5],
    ]);
    const squad = buildCuratedPlayersForClub(c.id, 'col2_26', finalTuples, clubContext);
    const econ = getClubEconomyProfile(clubContext);
    const capacity = c.stadiumCapacity;
    const finances = buildInitialClubFinances({
      ...clubContext,
      stadiumCapacity: capacity,
      squad,
    });
    const text = contrastTextForHex(c.primaryColor);

    saExtra.push({
      id: c.id,
      name: c.name,
      shortName: c.shortName,
      initials: makeShortInitials(c.shortName),
      state: 'COL',
      division: 'SA',
      reputation: c.reputation,
      country: 'Colômbia',
      colombiaLeagueTier: c.tierLevel,
      southAmericanLeagueId: undefined,
      rivals: getDefaultClubRivals(c.id),
      colors: {
        primary: c.primaryColor,
        secondary: c.secondaryColor,
        text,
      },
      stadium: {
        name: c.stadiumName,
        capacity,
        ticketPrice: econ.refTicket,
        level: finances.stadiumLevel,
      },
      finances,
      tactics: buildDefaultTactics(squad),
      squad,
      isUser: false,
      managerName: c.managerName,
    });
  }
  for (const c of ECUADOR_SEGUNDA_2026) {
    const clubContext = {
      id: c.id,
      division: 'SA' as Division,
      reputation: c.reputation,
      country: 'Equador',
    };
    const finalTuples: CuratedPlayerTuple[] = c.players.map((t) => [
      t[0],
      t[1],
      t[2],
      t[3],
      t[4],
      t[5],
    ]);
    const squad = buildCuratedPlayersForClub(c.id, 'equ2_26', finalTuples, clubContext);
    const econ = getClubEconomyProfile(clubContext);
    const capacity = c.stadiumCapacity;
    const finances = buildInitialClubFinances({
      ...clubContext,
      stadiumCapacity: capacity,
      squad,
    });
    const text = contrastTextForHex(c.primaryColor);

    saExtra.push({
      id: c.id,
      name: c.name,
      shortName: c.shortName,
      initials: makeShortInitials(c.shortName),
      state: 'EQU',
      division: 'SA',
      reputation: c.reputation,
      country: 'Equador',
      ecuadorLeagueTier: c.tierLevel,
      southAmericanLeagueId: undefined,
      rivals: getDefaultClubRivals(c.id),
      colors: {
        primary: c.primaryColor,
        secondary: c.secondaryColor,
        text,
      },
      stadium: {
        name: c.stadiumName,
        capacity,
        ticketPrice: econ.refTicket,
        level: finances.stadiumLevel,
      },
      finances,
      tactics: buildDefaultTactics(squad),
      squad,
      isUser: false,
      managerName: c.managerName,
    });
  }
  for (const c of PARAGUAY_SEGUNDA_2026) {
    const clubContext = {
      id: c.id,
      division: 'SA' as Division,
      reputation: c.reputation,
      country: 'Paraguai',
    };
    const finalTuples: CuratedPlayerTuple[] = c.players.map((t) => [
      t[0],
      t[1],
      t[2],
      t[3],
      t[4],
      t[5],
    ]);
    const squad = buildCuratedPlayersForClub(c.id, 'par2_26', finalTuples, clubContext);
    const econ = getClubEconomyProfile(clubContext);
    const capacity = c.stadiumCapacity;
    const finances = buildInitialClubFinances({
      ...clubContext,
      stadiumCapacity: capacity,
      squad,
    });
    const text = contrastTextForHex(c.primaryColor);

    saExtra.push({
      id: c.id,
      name: c.name,
      shortName: c.shortName,
      initials: makeShortInitials(c.shortName),
      state: 'PAR',
      division: 'SA',
      reputation: c.reputation,
      country: 'Paraguai',
      paraguayLeagueTier: c.tierLevel,
      southAmericanLeagueId: undefined,
      rivals: getDefaultClubRivals(c.id),
      colors: {
        primary: c.primaryColor,
        secondary: c.secondaryColor,
        text,
      },
      stadium: {
        name: c.stadiumName,
        capacity,
        ticketPrice: econ.refTicket,
        level: finances.stadiumLevel,
      },
      finances,
      tactics: buildDefaultTactics(squad),
      squad,
      isUser: false,
      managerName: c.managerName,
    });
  }
  for (const c of PERU_SEGUNDA_2026) {
    const clubContext = {
      id: c.id,
      division: 'SA' as Division,
      reputation: c.reputation,
      country: 'Peru',
    };
    const finalTuples: CuratedPlayerTuple[] = c.players.map((t) => [
      t[0],
      t[1],
      t[2],
      t[3],
      t[4],
      t[5],
    ]);
    const squad = buildCuratedPlayersForClub(c.id, 'per2_26', finalTuples, clubContext);
    const econ = getClubEconomyProfile(clubContext);
    const capacity = c.stadiumCapacity;
    const finances = buildInitialClubFinances({
      ...clubContext,
      stadiumCapacity: capacity,
      squad,
    });
    const text = contrastTextForHex(c.primaryColor);

    saExtra.push({
      id: c.id,
      name: c.name,
      shortName: c.shortName,
      initials: makeShortInitials(c.shortName),
      state: 'PER',
      division: 'SA',
      reputation: c.reputation,
      country: 'Peru',
      peruLeagueTier: c.tierLevel,
      southAmericanLeagueId: undefined,
      rivals: getDefaultClubRivals(c.id),
      colors: {
        primary: c.primaryColor,
        secondary: c.secondaryColor,
        text,
      },
      stadium: {
        name: c.stadiumName,
        capacity,
        ticketPrice: econ.refTicket,
        level: finances.stadiumLevel,
      },
      finances,
      tactics: buildDefaultTactics(squad),
      squad,
      isUser: false,
      managerName: c.managerName,
    });
  }

  // Clubes da Segunda División Profesional e recém-promovidos da Liga AUF Uruguaya 2027 (14 clubes)
  for (const c of URUGUAY_SEGUNDA_2026) {
    const clubContext = {
      id: c.id,
      division: 'SA' as Division,
      country: 'Uruguai',
      reputation: c.reputation,
      state: 'URU',
    };
    const finalTuples: CuratedPlayerTuple[] = c.players.map((p) => [
      p[0],
      p[1],
      p[2],
      p[3],
      p[4],
      p[5],
    ]);
    const squad = buildCuratedPlayersForClub(c.id, 'uru2_26', finalTuples, clubContext);
    const econ = getClubEconomyProfile(clubContext);
    const capacity = c.stadiumCapacity;
    const finances = buildInitialClubFinances({
      ...clubContext,
      stadiumCapacity: capacity,
      squad,
    });
    const text = contrastTextForHex(c.primaryColor);

    saExtra.push({
      id: c.id,
      name: c.name,
      shortName: c.shortName,
      initials: makeShortInitials(c.shortName),
      state: 'URU',
      division: 'SA',
      reputation: c.reputation,
      country: 'Uruguai',
      uruguayLeagueTier: c.tierLevel,
      southAmericanLeagueId: undefined,
      rivals: getDefaultClubRivals(c.id),
      colors: {
        primary: c.primaryColor,
        secondary: c.secondaryColor,
        text,
      },
      stadium: {
        name: c.stadiumName,
        capacity,
        ticketPrice: econ.refTicket,
        level: finances.stadiumLevel,
      },
      finances,
      tactics: buildDefaultTactics(squad),
      squad,
      isUser: false,
      managerName: c.managerName,
    });
  }

  // Clubes da Liga FUTVE 2 e recém-promovido da Liga FUTVE 2027 (17 clubes)
  for (const c of VENEZUELA_SEGUNDA_2026) {
    const clubContext = {
      id: c.id,
      division: 'SA' as Division,
      country: 'Venezuela',
      reputation: c.reputation,
      state: 'VEN',
    };
    const finalTuples: CuratedPlayerTuple[] = c.players.map((p) => [
      p[0],
      p[1],
      p[2],
      p[3],
      p[4],
      p[5],
    ]);
    const squad = buildCuratedPlayersForClub(c.id, 'ven2_26', finalTuples, clubContext);
    const econ = getClubEconomyProfile(clubContext);
    const capacity = c.stadiumCapacity;
    const finances = buildInitialClubFinances({
      ...clubContext,
      stadiumCapacity: capacity,
      squad,
    });
    const text = contrastTextForHex(c.primaryColor);

    saExtra.push({
      id: c.id,
      name: c.name,
      shortName: c.shortName,
      initials: makeShortInitials(c.shortName),
      state: 'VEN',
      division: 'SA',
      reputation: c.reputation,
      country: 'Venezuela',
      venezuelaLeagueTier: c.tierLevel,
      southAmericanLeagueId: undefined,
      rivals: getDefaultClubRivals(c.id),
      colors: {
        primary: c.primaryColor,
        secondary: c.secondaryColor,
        text,
      },
      stadium: {
        name: c.stadiumName,
        capacity,
        ticketPrice: econ.refTicket,
        level: finances.stadiumLevel,
      },
      finances,
      tactics: buildDefaultTactics(squad),
      squad,
      isUser: false,
      managerName: c.managerName,
    });
  }
  return saExtra;
}

// === PUBLIC CLUB GENERATORS ===
let cachedReadonlyClubs: Club[] | null = null;

export function generateInitialClubs(): Club[] {
  const allRaw: Club[] = [
    ...BRAZIL_SERIES_A_B_C_META.map(buildNonEuClubFromMeta),
    ...BRAZIL_SERIE_D_META.map(buildNonEuClubFromMeta),
    ...BRAZIL_ESTADUAIS_EXTRA_META.map(buildNonEuClubFromMeta),
    ...SOUTH_AMERICA_CLUBS_META.map(buildNonEuClubFromMeta),
    ...buildSouthAmericanCopaExtraClubs(),
    ...WORLD_LEAGUES_CLUBS_META.map(buildNonEuClubFromMeta),
    ...KOREA_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'KOR',
        'WL',
        null,
        c.reputation,
        'Coreia do Sul',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        logoUrl: c.logoUrl,
      };
    }),
    ...CHINA_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'CHN',
        'WL',
        null,
        c.reputation,
        'China',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        logoUrl: c.logoUrl,
      };
    }),
    ...SAUDI_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'SAU',
        'WL',
        null,
        c.reputation,
        'Arábia Saudita',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...RUSSIA_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'RUS',
        'WL',
        null,
        c.reputation,
        'Rússia',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...JAPAN_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'JPN',
        'WL',
        null,
        c.reputation,
        'Japão',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...AUSTRALIA_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'AUS',
        'WL',
        null,
        c.reputation,
        'Austrália',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...COSTA_RICA_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'CRC',
        'WL',
        null,
        c.reputation,
        'Costa Rica',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...JAMAICA_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'JAM',
        'WL',
        null,
        c.reputation,
        'Jamaica',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...HONDURAS_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'HON',
        'WL',
        null,
        c.reputation,
        'Honduras',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...PANAMA_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'PAN',
        'WL',
        null,
        c.reputation,
        'Panamá',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...EL_SALVADOR_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'SLV',
        'WL',
        null,
        c.reputation,
        'El Salvador',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...GUATEMALA_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'GUA',
        'WL',
        null,
        c.reputation,
        'Guatemala',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...UAE_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'UAE',
        'WL',
        null,
        c.reputation,
        'Emirados Árabes Unidos',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...QATAR_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'QAT',
        'WL',
        null,
        c.reputation,
        'Catar',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...IRAN_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'IRN',
        'WL',
        null,
        c.reputation,
        'Irã',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...INDIA_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'IND',
        'WL',
        null,
        c.reputation,
        'Índia',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...BAHRAIN_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'BHR',
        'WL',
        null,
        c.reputation,
        'Bahrein',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...EGYPT_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'EGY',
        'WL',
        null,
        c.reputation,
        'Egito',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...MOROCCO_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'MAR',
        'WL',
        null,
        c.reputation,
        'Marrocos',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...ALGERIA_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'ALG',
        'WL',
        null,
        c.reputation,
        'Argélia',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...SOUTH_AFRICA_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'AFS',
        'WL',
        null,
        c.reputation,
        'África do Sul',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...TUNISIA_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'TUN',
        'WL',
        null,
        c.reputation,
        'Tunísia',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...TANZANIA_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'TAN',
        'WL',
        null,
        c.reputation,
        'Tanzânia',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...DR_CONGO_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'COD',
        'WL',
        null,
        c.reputation,
        'RD Congo',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...ANGOLA_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'ANG',
        'WL',
        null,
        c.reputation,
        'Angola',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...SENEGAL_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'SEN',
        'WL',
        null,
        c.reputation,
        'Senegal',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...NIGERIA_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'NGA',
        'WL',
        null,
        c.reputation,
        'Nigéria',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...MOZAMBIQUE_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'MOZ',
        'WL',
        null,
        c.reputation,
        'Moçambique',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...MALI_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'MLI',
        'WL',
        null,
        c.reputation,
        'Mali',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...GHANA_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'GHA',
        'WL',
        null,
        c.reputation,
        'Gana',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...IVORY_COAST_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'CIV',
        'WL',
        null,
        c.reputation,
        'Costa do Marfim',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...CAMEROON_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'CMR',
        'WL',
        null,
        c.reputation,
        'Camarões',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...USA_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'USA',
        'WL',
        null,
        c.reputation,
        'Estados Unidos',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...MEXICO_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'MEX',
        'WL',
        null,
        c.reputation,
        'México',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...CANADA_COPA_EXTRA_2026.map((c) => {
      const tuple: NonEuClubMetaTuple = [
        c.id,
        c.name,
        c.shortName,
        c.initials,
        'CAN',
        'WL',
        null,
        c.reputation,
        'Canadá',
        c.primaryColor,
        c.secondaryColor,
        '#ffffff',
        c.stadiumName,
        c.capacity,
        c.managerName,
      ];
      return {
        ...buildNonEuClubFromMeta(tuple),
        ...(c.logoUrl ? { logoUrl: c.logoUrl } : {}),
      };
    }),
    ...buildAllEuropeanClubs(),
  ];

  // Defensive deduplication to guarantee zero duplicate club IDs
  const seen = new Set<string>();
  const uniqueClubs: Club[] = [];
  for (const club of allRaw) {
    if (seen.has(club.id)) continue;
    seen.add(club.id);
    uniqueClubs.push(club);
  }
  const clubsBeforeDecTransfers = applyEuropeTop5ManagersOverride(
    applyWorldStadiumsOverride(
      applySouthAmericaStadiumsOverride(
        applyEuropeStadiumsOverride(
          applyBrazilStadiumsOverride(
            applyVerifiedClubCrestsToClubs(ensureArgentina2027ClubTiers(uniqueClubs))
          )
        )
      )
    )
  );
  const dec2026Transfers = applyDecember2026TransfersToClubs(
    clubsBeforeDecTransfers,
    buildBaseFreeAgents()
  );
  cachedDec2026TransfersDelta = {
    releasedToFreeAgents: dec2026Transfers.releasedToFreeAgents,
    consumedFreeAgentIds: dec2026Transfers.consumedFreeAgentIds,
    consumedFreeAgentNames: dec2026Transfers.consumedFreeAgentNames,
  };
  const rawFinalClubs = applyOfficialParana2027ToClubs(
    applyOfficialMineiro2027ToClubs(
      applyOfficialGoias2027ToClubs(
        applyOfficialCeara2027ToClubs(
          applyOfficialPernambuco2027ToClubs(
            applySerieA2026PositionsOverride(
            applyDecember2026TransferredOveralls(
              applyRestOfWorldOverallsToClubs(
                applyGermanyOverallsToClubs(
                  applySpainOverallsToClubs(
                    applyItalyOverallsToClubs(
                      applyFranceOverallsToClubs(
                        applyPremierLeagueOverallsToClubs(
                          applyBrasilBCOverallsToClubs(
                            applyBrasilOverallsToClubs(
                              applyWorldOverallsToClubs(calibrateAllClubsRealism(dec2026Transfers.clubs))
                            )
                          )
                        )
                      )
                    )
                  )
                )
              )
            )
          )
        )
        )
      )
    )
  );
  // Garante profundidade mínima real pós-transferências e pós-overrides de posição
  // (evita clubes com apenas 1 goleiro, <18 jogadores ou 0/1 zagueiro/lateral/atacante)
  // sem remover atletas reais de elencos cheios.
  return rawFinalClubs.map((club) => {
    const squad = club.squad;
    const roleCounts: Record<DetailedRole, number> = {
      GOL: 0,
      ZAG: 0,
      LAT: 0,
      VOL: 0,
      MEI: 0,
      ATA: 0,
    };
    for (const p of squad) {
      roleCounts[p.detailedRole] = (roleCounts[p.detailedRole] || 0) + 1;
    }
    const needRoles: DetailedRole[] = [];
    for (const r of ['GOL', 'ZAG', 'LAT', 'ATA'] as const) {
      while (roleCounts[r] < 2) {
        needRoles.push(r);
        roleCounts[r] += 1;
      }
    }
    const fillOrder: DetailedRole[] = ['ZAG', 'LAT', 'VOL', 'MEI', 'ATA'];
    while (squad.length + needRoles.length < 18) {
      const least = fillOrder.reduce((minR, r) => (roleCounts[r] < roleCounts[minR] ? r : minR));
      needRoles.push(least);
      roleCounts[least] += 1;
    }
    if (needRoles.length === 0) return club;

    const usedIds = new Set(squad.map((p) => p.id));
    const usedNums = new Set(squad.map((p) => p.squadNumber));
    const avgOvr =
      squad.length > 0
        ? Math.round(squad.reduce((acc, p) => acc + p.overall, 0) / squad.length)
        : 60;
    const clubCountry = club.country || 'Brasil';
    const additions: Player[] = [];
    needRoles.forEach((role, idx) => {
      let nonce = 0;
      let seed = stableHash(`${club.id}_post_tr_depth_${role}_${idx}_${nonce}`);
      let id = `${club.id}_acad_${role.toLowerCase()}_${idx}_${seed % 99999}`;
      while (usedIds.has(id)) {
        nonce += 1;
        seed = stableHash(`${club.id}_post_tr_depth_${role}_${idx}_${nonce}`);
        id = `${club.id}_acad_${role.toLowerCase()}_${idx}_${seed % 99999}`;
      }
      usedIds.add(id);
      let num = role === 'GOL' ? 12 + idx : 31 + idx;
      while (usedNums.has(num) || num < 1 || num > 99) {
        num = (num % 98) + 1;
      }
      usedNums.add(num);
      const age = 18 + (seed % 4);
      const ovr = Math.max(50, Math.min(82, avgOvr - 4 + (seed % 5)));
      additions.push(
        createPlayer(
          id,
          generateDeterministicPlayerName(seed, clubCountry),
          role,
          ovr,
          age,
          num,
          false,
          squad.length + additions.length < 18,
          '',
          clubCountry,
          clubCountry,
          {
            id: club.id,
            division: club.division,
            reputation: club.reputation,
            country: clubCountry,
            europeanLeagueId: club.europeanLeagueId,
            southAmericanLeagueId: club.southAmericanLeagueId,
            worldLeagueId: club.worldLeagueId,
          }
        )
      );
    });
    const nextSquad = [...squad, ...additions];
    return {
      ...club,
      squad: nextSquad,
    };
  });
}

let cachedDec2026TransfersDelta: {
  releasedToFreeAgents: Player[];
  consumedFreeAgentIds: Set<string>;
  consumedFreeAgentNames: Set<string>;
} | null = null;

let cachedReadonlyClubByIdMap: Map<string, Club> | null = null;
let cachedFreeAgents: Player[] | null = null;

export function getBaseInitialClubsReadonly(): Club[] {
  if (!cachedReadonlyClubs) {
    cachedReadonlyClubs = generateInitialClubs();
    cachedReadonlyClubByIdMap = null;
    cachedFreeAgents = null;
  }
  return cachedReadonlyClubs;
}

export function getBaseInitialClubByIdMapReadonly(): Map<string, Club> {
  const clubs = getBaseInitialClubsReadonly();
  if (!cachedReadonlyClubByIdMap) {
    cachedReadonlyClubByIdMap = new Map<string, Club>(clubs.map((c) => [c.id, c]));
  }
  return cachedReadonlyClubByIdMap;
}

// === LEAGUE SCHEDULE & STANDINGS ===
function shuffleLeagueTeamIds(items: readonly string[]): string[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generateLeagueSchedule(
  clubIds: string[],
  competition: CompetitionType,
  seasonYear: number = 2026
): Fixture[] {
  if (clubIds.length < 2) return [];
  if (
    competition === 'serie_a' &&
    seasonYear === 2027 &&
    isOfficialSerieA2027ClubSet(clubIds)
  ) {
    return buildOfficialSerieA2027Fixtures();
  }
  const teams = shuffleLeagueTeamIds(clubIds);
  if (teams.length % 2 !== 0) {
    teams.push('BYE');
  }

  const n = teams.length;
  const firstHalfRounds = n - 1;
  const matchesPerRound = n / 2;
  const fixtures: Fixture[] = [];

  const getScheduleSlotInfo = (roundNum: number): { date: string; time: string } => {
    if (competition === 'serie_b') {
      const info = getSerieBRoundDate(roundNum, seasonYear);
      return { date: info.date, time: info.time };
    }
    if (competition === 'serie_c') {
      const info = getSerieCRoundDate(roundNum, seasonYear);
      return { date: info.date, time: info.time };
    }
    const info = getRoundDate(roundNum, seasonYear);
    return { date: info.date, time: info.time };
  };

  // Turno (Rounds 1 .. N-1)
  const rotating = teams.slice(1);
  const fixed = teams[0];
  const turnoPairsByRound: Array<Array<[string, string]>> = [];

  for (let r = 0; r < firstHalfRounds; r++) {
    const roundPairs: Array<[string, string]> = [];
    const current = [fixed, ...rotating];

    for (let i = 0; i < matchesPerRound; i++) {
      const t1 = current[i];
      const t2 = current[n - 1 - i];
      if (t1 === 'BYE' || t2 === 'BYE') continue;

      const swap = (r + i) % 2 === 1;
      roundPairs.push(swap ? [t2, t1] : [t1, t2]);
    }

    turnoPairsByRound.push(roundPairs);

    const last = rotating.pop()!;
    rotating.unshift(last);
  }

  const totalRounds = firstHalfRounds * 2;
  const minSeasonDate = getSeasonStartDate(seasonYear);
  const serieBPlayoffDates = competition === 'serie_b' ? getSerieBPlayoffDates(seasonYear) : null;
  const serieCPlayoffDates = competition === 'serie_c' ? getSerieCPlayoffDates(seasonYear) : null;
  const maxSeasonDate = serieCPlayoffDates
    ? serieCPlayoffDates.regularEndDate
    : serieBPlayoffDates
    ? serieBPlayoffDates.regularEndDate
    : `${seasonYear}-12-20`;
  const roundBaseSlots: Array<{ date: string; time: string }> = Array.from(
    { length: totalRounds },
    (_, idx) => getScheduleSlotInfo(idx + 1)
  );

  const isPinned2027BrLeague =
    seasonYear === 2027 &&
    (competition === 'serie_a' || competition === 'serie_b' || competition === 'serie_c');
  const getPinned2027BrTime = (dateStr: string, mIdx: number, isFinalRound: boolean): string => {
    const dow = new Date(`${dateStr}T12:00:00Z`).getUTCDay();
    if (dow === 0 || dow === 6) {
      return isFinalRound ? '16:00' : mIdx % 2 === 0 ? '16:00' : '18:30';
    }
    if (dow === 4 || dow === 5) {
      return '19:00';
    }
    return isFinalRound ? '19:30' : mIdx % 2 === 0 ? '19:30' : '20:30';
  };

  // Push Turno fixtures
  turnoPairsByRound.forEach((pairs, rIdx) => {
    const roundNum = rIdx + 1;
    const baseSlot = roundBaseSlots[roundNum - 1];
    const prevBase = roundNum > 1 ? roundBaseSlots[roundNum - 2]?.date : undefined;
    const nextBase = roundNum < totalRounds ? roundBaseSlots[roundNum]?.date : undefined;
    pairs.forEach(([homeId, awayId], mIdx) => {
      const slot = isPinned2027BrLeague
        ? {
            date: baseSlot.date,
            time: getPinned2027BrTime(baseSlot.date, mIdx, roundNum === totalRounds),
          }
        : assignVariedMatchDaySlot(
            baseSlot.date,
            mIdx,
            roundNum,
            totalRounds,
            `${competition}_${seasonYear}`,
            {
              minDate: minSeasonDate,
              maxDate: maxSeasonDate,
              prevRoundBaseDate: prevBase,
              nextRoundBaseDate: nextBase,
              region: 'south_america',
              fallbackTime: baseSlot.time,
            }
          );
      fixtures.push({
        id: `${competition}_${seasonYear}_r${roundNum}_m${mIdx + 1}`,
        round: roundNum,
        date: slot.date,
        time: slot.time,
        homeTeamId: homeId,
        awayTeamId: awayId,
        homeScore: null,
        awayScore: null,
        played: false,
        competition,
        events: [],
      });
    });
  });

  // Push Returno fixtures (inverted home/away)
  turnoPairsByRound.forEach((pairs, rIdx) => {
    const roundNum = firstHalfRounds + rIdx + 1;
    const baseSlot = roundBaseSlots[roundNum - 1];
    const prevBase = roundNum > 1 ? roundBaseSlots[roundNum - 2]?.date : undefined;
    const nextBase = roundNum < totalRounds ? roundBaseSlots[roundNum]?.date : undefined;
    pairs.forEach(([homeId, awayId], mIdx) => {
      const slot = isPinned2027BrLeague
        ? {
            date: baseSlot.date,
            time: getPinned2027BrTime(baseSlot.date, mIdx, roundNum === totalRounds),
          }
        : assignVariedMatchDaySlot(
            baseSlot.date,
            mIdx,
            roundNum,
            totalRounds,
            `${competition}_${seasonYear}`,
            {
              minDate: minSeasonDate,
              maxDate: maxSeasonDate,
              prevRoundBaseDate: prevBase,
              nextRoundBaseDate: nextBase,
              region: 'south_america',
              fallbackTime: baseSlot.time,
            }
          );
      fixtures.push({
        id: `${competition}_${seasonYear}_r${roundNum}_m${mIdx + 1}`,
        round: roundNum,
        date: slot.date,
        time: slot.time,
        homeTeamId: awayId,
        awayTeamId: homeId,
        homeScore: null,
        awayScore: null,
        played: false,
        competition,
        events: [],
      });
    });
  });

  // Série C (24 clubes · 46 rodadas): Playoff de Acesso (4º x 7º e 5º x 6º Ida/Volta + Final Jogo Único)
  if (competition === 'serie_c' && serieCPlayoffDates) {
    const semiIdaRound = totalRounds + 1;
    const semiVoltaRound = totalRounds + 2;
    const finalRound = totalRounds + 3;
    const is2027Playoff = seasonYear === 2027;

    fixtures.push(
      {
        id: 'serie_c_playoff_semi1_ida',
        round: semiIdaRound,
        date: serieCPlayoffDates.semiIdaDate,
        time: is2027Playoff ? '16:00' : '19:30',
        homeTeamId: 'TBD_SC_7TH',
        awayTeamId: 'TBD_SC_4TH',
        homeScore: null,
        awayScore: null,
        played: false,
        competition: 'serie_c',
        cupPhase: 'Playoff de Acesso - Semifinal (Ida)',
        leg: 1,
        events: [],
      },
      {
        id: 'serie_c_playoff_semi1_volta',
        round: semiVoltaRound,
        date: serieCPlayoffDates.semiVoltaDate,
        time: is2027Playoff ? '19:00' : '16:00',
        homeTeamId: 'TBD_SC_4TH',
        awayTeamId: 'TBD_SC_7TH',
        homeScore: null,
        awayScore: null,
        played: false,
        competition: 'serie_c',
        cupPhase: 'Playoff de Acesso - Semifinal (Volta)',
        leg: 2,
        events: [],
      },
      {
        id: 'serie_c_playoff_semi2_ida',
        round: semiIdaRound,
        date: serieCPlayoffDates.semiIdaDate,
        time: is2027Playoff ? '18:30' : '21:30',
        homeTeamId: 'TBD_SC_6TH',
        awayTeamId: 'TBD_SC_5TH',
        homeScore: null,
        awayScore: null,
        played: false,
        competition: 'serie_c',
        cupPhase: 'Playoff de Acesso - Semifinal (Ida)',
        leg: 1,
        events: [],
      },
      {
        id: 'serie_c_playoff_semi2_volta',
        round: semiVoltaRound,
        date: serieCPlayoffDates.semiVoltaDate,
        time: is2027Playoff ? '19:00' : '18:30',
        homeTeamId: 'TBD_SC_5TH',
        awayTeamId: 'TBD_SC_6TH',
        homeScore: null,
        awayScore: null,
        played: false,
        competition: 'serie_c',
        cupPhase: 'Playoff de Acesso - Semifinal (Volta)',
        leg: 2,
        events: [],
      },
      {
        id: 'serie_c_playoff_final',
        round: finalRound,
        date: serieCPlayoffDates.finalDate,
        time: '16:00',
        homeTeamId: 'TBD_SC_WIN1',
        awayTeamId: 'TBD_SC_WIN2',
        homeScore: null,
        awayScore: null,
        played: false,
        competition: 'serie_c',
        cupPhase: 'Playoff de Acesso - Final (Jogo Único)',
        events: [],
      }
    );
  }

  // Série B (20 clubes · 38 rodadas): Playoff de Acesso (3º x 6º e 4º x 5º em Ida e Volta; os 2 vencedores sobem à Série A)
  if (competition === 'serie_b') {
    fixtures.push(...buildSerieBPlayoffFixtures(seasonYear, totalRounds));
  }

  return applyBroadcastWindowsToFixtures(fixtures, competition, seasonYear);
}

/**
 * Gera os 4 confrontos do Playoff de Acesso da Série B (3º x 6º e 4º x 5º em jogos de ida e volta).
 * Melhor campanha (3º e 4º) decide o jogo de volta em casa. Os 2 vencedores sobem à Série A.
 */
export function buildSerieBPlayoffFixtures(
  seasonYear: number,
  regularTotalRounds: number = 38
): Fixture[] {
  const dates = getSerieBPlayoffDates(seasonYear);
  const idaRound = regularTotalRounds + 1;
  const voltaRound = regularTotalRounds + 2;

  return [
    {
      id: 'serie_b_playoff_1_ida',
      round: idaRound,
      date: dates.playoffIdaDate,
      time: '19:30',
      homeTeamId: 'TBD_SB_6TH',
      awayTeamId: 'TBD_SB_3RD',
      homeScore: null,
      awayScore: null,
      played: false,
      competition: 'serie_b',
      cupPhase: 'Playoff de Acesso · 3º x 6º',
      leg: 1,
      events: [],
    },
    {
      id: 'serie_b_playoff_1_volta',
      round: voltaRound,
      date: dates.playoffVoltaDate,
      time: '16:00',
      homeTeamId: 'TBD_SB_3RD',
      awayTeamId: 'TBD_SB_6TH',
      homeScore: null,
      awayScore: null,
      played: false,
      competition: 'serie_b',
      cupPhase: 'Playoff de Acesso · 3º x 6º',
      leg: 2,
      events: [],
    },
    {
      id: 'serie_b_playoff_2_ida',
      round: idaRound,
      date: dates.playoffIdaDate,
      time: seasonYear === 2027 ? '21:00' : '21:30',
      homeTeamId: 'TBD_SB_5TH',
      awayTeamId: 'TBD_SB_4TH',
      homeScore: null,
      awayScore: null,
      played: false,
      competition: 'serie_b',
      cupPhase: 'Playoff de Acesso · 4º x 5º',
      leg: 1,
      events: [],
    },
    {
      id: 'serie_b_playoff_2_volta',
      round: voltaRound,
      date: dates.playoffVoltaDate,
      time: '18:30',
      homeTeamId: 'TBD_SB_4TH',
      awayTeamId: 'TBD_SB_5TH',
      homeScore: null,
      awayScore: null,
      played: false,
      competition: 'serie_b',
      cupPhase: 'Playoff de Acesso · 4º x 5º',
      leg: 2,
      events: [],
    },
  ];
}

export function generateInitialStandings(clubIds: string[]): Standing[] {
  return clubIds.map((teamId) => ({
    teamId,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    goalDifference: 0,
    points: 0,
    form: [],
  }));
}

function buildBaseFreeAgents(): Player[] {
  return FREE_AGENTS_2026_SPECS.map(([name, role, ovr, age, nat], idx) => {
    const targetDiv: Division = ovr >= 76 ? 'A' : ovr >= 70 ? 'B' : ovr >= 62 ? 'C' : 'EST';
    return createPlayer(
      `fa_2026_v2_${idx + 1}`,
      name,
      role,
      ovr,
      age,
      10 + (idx % 30),
      false,
      false,
      '',
      nat,
      nat,
      { division: targetDiv, country: nat }
    );
  });
}

function dedupeFreeAgentsAgainstClubs(freeAgents: Player[], clubs: Club[]): Player[] {
  const norm = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  const activeKeys = new Set<string>();
  for (const club of clubs) {
    for (const p of club.squad) {
      if (p.name.startsWith('Goleiro Reserva (')) continue;
      activeKeys.add(`${norm(p.name)}::${p.age}::${p.position}::${norm(p.nationality || '')}`);
    }
  }
  return freeAgents.filter((fa) => {
    const key = `${norm(fa.name)}::${fa.age}::${fa.position}::${norm(fa.nationality || '')}`;
    return !activeKeys.has(key);
  });
}

export function generateFreeAgents(): Player[] {
  const clubsAfter = getBaseInitialClubsReadonly();
  if (cachedFreeAgents) {
    return cachedFreeAgents.slice();
  }
  const baseFreeAgents = buildBaseFreeAgents();
  const delta = cachedDec2026TransfersDelta;
  const combined = !delta
    ? baseFreeAgents
    : applyDecember2026TransfersToFreeAgents(
        baseFreeAgents,
        clubsAfter,
        delta.releasedToFreeAgents,
        delta.consumedFreeAgentIds,
        delta.consumedFreeAgentNames
      );
  cachedFreeAgents = applySerieA2026PositionsToFreeAgents(
    dedupeFreeAgentsAgainstClubs(
      applyBrasilBCOverallsToFreeAgents(applyBrasilOverallsToFreeAgents(combined)),
      clubsAfter
    )
  );
  return cachedFreeAgents.slice();
}
