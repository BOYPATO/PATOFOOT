import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Club,
  Standing,
  Fixture,
  SuperMundialCycleRecord,
  CompetitionType,
  EuropeanCupId,
  SouthAmericanCupId,
  SouthAmericanLeagueId,
  EuropeanLeagueId,
  WorldCupId,
  WorldLeagueId,
  IndividualAwardRecord,
  WorldBallonDorAward,
  SeasonBestXIArchiveEntry,
  SeasonHistoryRecord,
} from '../types/game';
import { getCurrentRealWorldSyncPeriod } from '../services/october2026SquadAiService';
import { isPortugalBTeam } from '../data/portugal22026Rosters';
import { isNetherlandsJongTeam } from '../data/netherlands22026Rosters';
import { EERSTE_DIVISIE_SLOT_LABELS, isEersteDivisiePlayoffFixture } from '../utils/eersteDivisieEngine';
import { isBelgiumU23Team } from '../data/belgium22026Rosters';
import {
  CHALLENGER_PRO_LEAGUE_SLOT_LABELS,
  isChallengerProPlayoffFixture,
} from '../utils/challengerProLeagueEngine';
import {
  Trophy,
  Award,
  Crown,
  Calendar,
  Flame,
  Shield,
  Star,
  BarChart3,
  Sparkles,
  Globe,
  RefreshCw,
  Users,
  ExternalLink,
  X,
  Folder,
  FolderOpen,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Search,
  ListOrdered,
  Scale,
  History,
  Briefcase,
} from 'lucide-react';
import { soundEngine } from '../services/soundEngine';
import { formatCalendarDate, formatEuropeanSeason } from '../utils/calendarUtils';
import { COMPETITIONS_CATALOG, ESTADUAL_TOURNAMENT_KEYS } from '../utils/competitionsEngine';
import { ClubCrest, CompetitionCrest } from './ClubCrest';
import { ScrollableTabStrip } from './ScrollableTabStrip';
import { usePlayerInspection } from '../context/PlayerInspectionContext';
import {
  computeCompetitionPlayerStats,
  buildTeamOfTheRound,
  buildSeasonAwardsAndBestXI,
  computeMatchManOfTheMatch,
  MatchManOfTheMatchResult,
  CompetitionPlayerStatEntry,
} from '../utils/statsCentralEngine';
import {
  buildSingleCompetitionMultiSeasonStats,
  CompetitionStatCategory,
  isSplitCalendarCompetitionId,
  rankStatRows,
} from '../utils/competitionStatsEngine';
import {
  computeBestManagerAwards,
  computeIndividualAwardFinancialBonuses,
  computePlayerOfTheMonthAwards,
  computeSeasonRecords,
} from '../utils/awardsMasterEngine';
import {
  AwardFinancialBonusesCard,
  ManagersMonthlyAndRecordsPanel,
  SeasonHallOfFamePanel,
  WorldBallonDorPanel,
} from './SeasonAwardsExtendedPanels';
import { StatsHeadToHeadModal } from './StatsHeadToHeadModal';
import {
  buildEstadualQualificationMeritContext,
  computeSerieDOverallCampaignMap,
  resolveAllEstaduaisFinalClassifications,
  resolveCupChampionId,
  resolveCupRunnerUpId,
  resolveEstadualClassificationForConfig,
} from '../utils/multiLeagueEngine';
import {
  BrazilianMacroRegion,
  ESTADUAIS_2026_CONFIG,
  EstadualCompetitionConfig,
  getClubEstadualConfig,
  getEstadualConfigByName,
  getEstadualConfigByUf,
} from '../data/estaduais2026Config';
import {
  SOUTH_AMERICAN_LEAGUES_META,
  isSouthAmericanLeague,
  getClubSouthAmericanLeagueId,
  getSouthAmericanLeagueByCountry,
  computeConmebolContinentalQualifiers,
  CONMEBOL_COUNTRY_DISTRIBUTION_TABLE,
  ConmebolQualificationReport,
} from '../utils/southAmericaLeaguesEngine';
import {
  ArgentinaPromediosHistory,
  computeArgentinaPromedios,
  computeArgentinaRelegatedIds,
  isArgentinaPlayoffFixture,
  isArgentinaRegularFixture,
  resolveArgentinaChampions,
} from '../utils/argentinaLeagueEngine';
import {
  computePrimeraNacionalZoneStandings,
  getArgentinaClubRelegationDestinationLabel,
  isPrimeraNacionalPlayoffFixture,
  isPrimeraNacionalRegularFixture,
  resolvePrimeraNacionalOutcome,
  sortPrimeraNacionalStandings,
} from '../utils/argentinaPrimeraNacionalEngine';
import {
  isChilePrimeraBPlayoffFixture,
  isChilePrimeraBRegularFixture,
} from '../utils/chilePrimeraBEngine';
import {
  ColombiaPromediosHistory,
  computeColombiaPromedios,
  computeColombiaReclasificacion,
  computeColombiaRelegatedIds,
  isColombiaAperturaRegularFixture,
  isColombiaFinalizacionRegularFixture,
  isColombiaPlayoffFixture,
  isColombiaRegularFixture,
  resolveColombiaChampions,
} from '../utils/colombiaLeagueEngine';
import {
  computeColombiaBReclasificacion,
  isColombiaBPlayoffFixture,
  isColombiaBRegularFixture,
  isColombiaBTorneoIRegularFixture,
  isColombiaBTorneoIIRegularFixture,
  resolveColombiaBOutcome,
} from '../utils/colombiaPrimeraBEngine';
import {
  isEcuadorCopaLigaFixture,
  isEcuadorPlayoffFixture,
  isEcuadorRegularFixture,
  isEcuadorRelegationQuadFixture,
  resolveEcuadorSeasonOutcome,
} from '../utils/ecuadorLeagueEngine';
import {
  isEcuadorAffiliateClub,
  isEcuadorBPlayoffFixture,
  isEcuadorBRegularFixture,
  resolveEcuadorBOutcome,
} from '../utils/ecuadorSegundaEngine';
import {
  computeParaguayCumulativeStandings,
  computeParaguayPromediosDesc,
  computeParaguayRelegatedIds,
  computeParaguaySplitStandings,
  resolveParaguayChampions,
  type ParaguayPromediosHistory,
} from '../utils/paraguayLeagueEngine';
import {
  resolveParaguayBOutcome,
} from '../utils/paraguaySegundaEngine';
import {
  computePeruCumulativeStandings,
  computePeruSplitStandings,
  resolvePeruChampions,
} from '../utils/peruLeagueEngine';
import {
  isPeruAffiliateClub,
  resolvePeruBOutcome,
} from '../utils/peruSegundaEngine';
import {
  computeUruguayAnnualStandings,
  computeUruguayPromediosDesc,
  computeUruguayRelegatedIds,
  computeUruguaySplitStandings,
  resolveUruguaySeasonOutcome,
  type UruguayPromediosHistory,
} from '../utils/uruguayLeagueEngine';
import {
  computeUruguayBAnnualStandings,
  computeUruguayBPromediosDesc,
  isUruguayBCompetenciaGroupFixture,
  resolveUruguayBOutcome,
} from '../utils/uruguaySegundaEngine';
import {
  computeVenezuelaAnnualStandings,
  computeVenezuelaSplitStandings,
  resolveVenezuelaSeasonOutcome,
} from '../utils/venezuelaLeagueEngine';
import {
  computeVenezuelaBGroupStandings,
  computeVenezuelaBOverallStandings,
  isVenezuelaAffiliateClub,
  resolveVenezuelaBOutcome,
} from '../utils/venezuelaSegundaEngine';
import {
  EUROPEAN_LEAGUES_META,
  EUROPEAN_LEAGUE_DOMESTIC_CUP,
  isEuropeanLeague,
  isUefaContinental,
  getClubEuropeanLeagueId,
  computeUefaContinentalQualifiers,
  UefaQualificationResult,
} from '../utils/europeLeaguesEngine';
import {
  WORLD_LEAGUE_IDS,
  WORLD_LEAGUES_META,
  NORTH_AMERICAN_LEAGUE_IDS,
  ASIA_RUSSIA_LEAGUE_IDS,
  AFRICA_LEAGUE_IDS,
  isWorldLeague,
  isWorldInternational,
  isSplitYearWorldLeague,
  getClubWorldLeagueId,
  computeWorldInternationalQualifiers,
  WorldInternationalQualifierSummary,
} from '../utils/worldLeaguesEngine';
import {
  sortMlsStandings,
  getMlsPlayoffSlotLabel,
  resolveMlsCupChampionId,
  isMlsPlayoffFixture,
  isMlsSkippedBestOfThreeFixture,
} from '../utils/usaMlsEngine';
import {
  MLS_CONFERENCE_BY_CLUB_ID,
  MLS_META_BY_CLUB_ID,
} from '../data/usaMls2026Data';
import {
  SUDAN_CITY_BY_CLUB_ID,
  SUDAN_GROUP_BY_CLUB_ID,
  getSudanPlayoffSlotLabel,
  isSudanPlayoffFixture,
  resolveSudanChampionId,
  sortSudanStandings,
} from '../utils/sudanPremierEngine';
import {
  NEW_ZEALAND_PHASE1_GROUPS,
  computeNewZealandPhaseStandings,
  getNewZealandSlotLabel,
  isNewZealandPlayoffFixture,
  resolveNewZealandChampionId,
} from '../utils/newZealandLeagueEngine';
import { getIntercontinentalSlotLabel, withWorldGuestClubs } from '../utils/intercontinentalEngine';
import {
  computeSuperMundial32Qualifiers,
  getCycleWindowYears,
  getNextSuperClubWorldCupYear,
  isSuperClubWorldCupYear,
} from '../utils/superClubWorldCupEngine';
import { getClubSectorRatings } from '../utils/clubRatingsEngine';
import { CupDrawModal } from './CupDrawModal';
import { MatchDetailsModal } from './MatchDetailsModal';
import {
  CLUB_AUTO_DRAW_LEAD_DAYS,
  DRAWABLE_SHUFFLED_COMPETITIONS,
  getEarliestCompetitionFixtureDate,
  getScheduledGroupDrawDate,
  isConmebolPreliminaryFixture,
} from '../utils/tournamentDrawEngine';
import { addDays } from '../utils/calendarUtils';
import {
  isEuropeanCup,
  EUROPEAN_CUP_IDS,
  computeEuropeanCupGroupStandings,
} from '../utils/europeanCupsEngine';
import { isSouthAmericanCup, SOUTH_AMERICAN_CUP_IDS } from '../utils/southAmericanCupsEngine';
import { isWorldCup, SPLIT_YEAR_WORLD_CUP_IDS } from '../utils/worldCupsEngine';
import {
  ContinentFolderId,
  ORDERED_CONTINENT_FOLDERS,
  ORDERED_LEAGUE_FOLDERS,
  getContinentFolderById,
  getContinentFolderForCompetition,
  getLeagueFolderById,
  getLeagueFolderForCompetition,
} from '../data/leagueFoldersConfig';

interface StandingsViewProps {
  clubs: Club[];
  standingsA: Standing[];
  standingsB: Standing[];
  standingsC?: Standing[];
  standingsD?: Standing[];
  standingsLibertadores?: Standing[];
  standingsSulamericana?: Standing[];
  standingsEstadual?: Standing[];
  standingsCopaNordeste?: Standing[];
  standingsCopaVerde?: Standing[];
  standingsSouthAmerica?: Partial<Record<SouthAmericanLeagueId, Standing[]>>;
  standingsEurope?: Partial<Record<EuropeanLeagueId, Standing[]>>;
  standingsWorldLeagues?: Partial<Record<WorldLeagueId, Standing[]>>;
  standingsChampionsLeague?: Standing[];
  standingsEuropaLeague?: Standing[];
  standingsConferenceLeague?: Standing[];
  standingsCopaInternacional?: Standing[];
  standingsSuperMundial?: Standing[];
  superMundialCycleHistory?: Record<number, SuperMundialCycleRecord>;
  standingsAfcChampions?: Standing[];
  standingsAfcChampionsTwo?: Standing[];
  standingsCafChampions?: Standing[];
  standingsCafConfederation?: Standing[];
  standingsOfcChampions?: Standing[];
  standingsLeaguesCup?: Standing[];
  fixturesA: Fixture[];
  fixturesB: Fixture[];
  fixturesC?: Fixture[];
  fixturesD?: Fixture[];
  fixturesLibertadores?: Fixture[];
  fixturesSulamericana?: Fixture[];
  fixturesCopaBrasil?: Fixture[];
  fixturesSupercopa?: Fixture[];
  fixturesRecopa?: Fixture[];
  fixturesEstadual?: Fixture[];
  fixturesCopaNordeste?: Fixture[];
  fixturesCopaVerde?: Fixture[];
  fixturesIntercontinental?: Fixture[];
  fixturesConcacafChampions?: Fixture[];
  fixturesAfcChampions?: Fixture[];
  fixturesAfcChampionsTwo?: Fixture[];
  fixturesCafChampions?: Fixture[];
  fixturesCafConfederation?: Fixture[];
  fixturesOfcChampions?: Fixture[];
  fixturesLeaguesCup?: Fixture[];
  fixturesSouthAmerica?: Partial<Record<SouthAmericanLeagueId, Fixture[]>>;
  fixturesEurope?: Partial<Record<EuropeanLeagueId, Fixture[]>>;
  fixturesWorldLeagues?: Partial<Record<WorldLeagueId, Fixture[]>>;
  fixturesChampionsLeague?: Fixture[];
  fixturesEuropaLeague?: Fixture[];
  fixturesConferenceLeague?: Fixture[];
  fixturesUefaSupercup?: Fixture[];
  fixturesCopaInternacional?: Fixture[];
  fixturesSuperMundial?: Fixture[];
  fixturesEngCommunityShield?: Fixture[];
  fixturesEngFaCup?: Fixture[];
  fixturesEngEflCup?: Fixture[];
  fixturesEuropeanCups?: Partial<Record<EuropeanCupId, Fixture[]>>;
  fixturesSouthAmericanCups?: Partial<Record<SouthAmericanCupId, Fixture[]>>;
  fixturesWorldCups?: Partial<Record<WorldCupId, Fixture[]>>;
  drawnCompetitions?: CompetitionType[];
  onMarkCompetitionDrawn?: (comp: CompetitionType) => void;
  onGenerateCompetitionDraw?: (comp: CompetitionType) => void;
  userClub: Club;
  currentRound: number;
  seasonYear?: number;
  europeSeasonYear?: number;
  saSeasonYear?: number;
  argentinaPromediosHistory?: ArgentinaPromediosHistory;
  colombiaPromediosHistory?: ColombiaPromediosHistory;
  paraguayPromediosHistory?: ParaguayPromediosHistory;
  paraguayBPromediosHistory?: ParaguayPromediosHistory;
  uruguayPromediosHistory?: UruguayPromediosHistory;
  uruguayBPromediosHistory?: UruguayPromediosHistory;
  calibratingSaLeagueId?: string | null;
  saAiFeedback?: string | null;
  onCalibrateSouthAmericaLeague?: (target: SouthAmericanLeagueId | 'ALL') => void;
  calibratingEuLeagueId?: string | null;
  euAiFeedback?: string | null;
  onCalibrateEuropeLeague?: (target: EuropeanLeagueId | 'ALL') => void;
  calibratingWlLeagueId?: string | null;
  wlAiFeedback?: string | null;
  onCalibrateWorldLeague?: (target: WorldLeagueId | 'ALL') => void;
  syncingOct2026Target?: string | null;
  oct2026SyncFeedback?: string | null;
  oct2026GroundingSources?: Array<{ title: string; uri: string }>;
  onSyncCompetitionOct2026Squads?: (comp: CompetitionType) => void;
  onDismissOct2026Feedback?: () => void;
  onOpenOct2026GlobalSyncModal?: () => void;
  onInspectClub?: (clubId: string) => void;
  initialCompetition?: CompetitionType;
  initialSubTab?: 'table' | 'stats' | 'totw' | 'tots' | 'fixtures';
  initialEstadualGroup?: string;
  competitionSelectNonce?: number;
  managerName?: string;
  liveWorldBallonDor?: WorldBallonDorAward | null;
  worldBallonDorHistory?: WorldBallonDorAward[];
  individualAwardsHistory?: IndividualAwardRecord[];
  seasonBestXIHistory?: SeasonBestXIArchiveEntry[];
  seasonHistoryArchive?: SeasonHistoryRecord[];
  onOpenGlobalCompStats?: (competitionId?: string) => void;
  onBallonDorNeededChange?: (needed: boolean) => void;
}

export type CompetitionFolderId =
  | 'BRASIL'
  | 'EUROPA'
  | 'AMERICA_SUL'
  | 'AMERICA_NORTE'
  | 'ASIA'
  | 'AFRICA'
  | 'MUNDIAL';

export interface EuropeCountryFolder {
  id: string;
  name: string;
  flag: string;
  competitions: CompetitionType[];
  description: string;
}

export const EUROPE_COUNTRY_FOLDERS: EuropeCountryFolder[] = [
  {
    id: 'ENG',
    name: 'Inglaterra',
    flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    competitions: [
      'eng_premier',
      'eng_championship',
      'eng_league_one',
      'eng_league_two',
      'eng_community_shield',
      'eng_fa_cup',
      'eng_efl_cup',
      'eng_efl_trophy',
    ],
    description:
      'Premier League, EFL Championship, League One, League Two, FA Cup, Carabao Cup, EFL Trophy & Supercopa (8 competições)',
  },
  {
    id: 'ESP',
    name: 'Espanha',
    flag: '🇪🇸',
    competitions: ['esp_laliga', 'esp_laliga2', 'esp_copa_del_rey', 'esp_supercopa'],
    description: 'LaLiga EA Sports, LALIGA HYPERMOTION (LaLiga 2), Copa del Rey & Supercopa de España (4 competições)',
  },
  {
    id: 'ITA',
    name: 'Itália',
    flag: '🇮🇹',
    competitions: ['ita_serie_a', 'ita_serie_b', 'ita_coppa_italia', 'ita_supercoppa'],
    description: 'Serie A Enilive, Serie BKT, Coppa Italia Frecciarossa & Supercoppa Italiana (4 competições)',
  },
  {
    id: 'GER',
    name: 'Alemanha',
    flag: '🇩🇪',
    competitions: ['ger_bundesliga', 'ger_bundesliga2', 'ger_dfb_pokal', 'ger_supercup'],
    description: 'Bundesliga, 2. Bundesliga, DFB-Pokal & Franz Beckenbauer Supercup (4 competições)',
  },
  {
    id: 'FRA',
    name: 'França',
    flag: '🇫🇷',
    competitions: ['fra_ligue1', 'fra_ligue2', 'fra_coupe_de_france', 'fra_trophee_champions'],
    description: "Ligue 1 McDonald's, Ligue 2 BKT, Coupe de France & Trophée des Champions (4 competições)",
  },
  {
    id: 'POR',
    name: 'Portugal',
    flag: '🇵🇹',
    competitions: ['por_primeira', 'por_liga2', 'por_taca_portugal', 'por_taca_liga', 'por_supertaca'],
    description: 'Liga Portugal Betclic, Liga Portugal 2 Meu Super, Taça de Portugal, Taça da Liga & Supertaça Cândido de Oliveira (5 competições)',
  },
  {
    id: 'NED',
    name: 'Holanda',
    flag: '🇳🇱',
    competitions: ['ned_eredivisie', 'ned_eerste', 'ned_knvb_beker', 'ned_johan_cruyff'],
    description: 'Eredivisie, Eerste Divisie (Keuken Kampioen Divisie), KNVB Beker & Johan Cruijff Schaal (4 competições)',
  },
  {
    id: 'BEL',
    name: 'Bélgica',
    flag: '🇧🇪',
    competitions: ['bel_pro_league', 'bel_challenger_pro', 'bel_croky_cup', 'bel_supercup'],
    description: 'Jupiler Pro League, Challenger Pro League, Croky Cup & Supercopa da Bélgica (4 competições)',
  },
  {
    id: 'UKR',
    name: 'Ucrânia',
    flag: '🇺🇦',
    competitions: ['ukr_premier', 'ukr_cup', 'ukr_supercup'],
    description: 'Premier Liha, Copa da Ucrânia (32 clubes) & Supercopa da Ucrânia (3 competições)',
  },
  {
    id: 'CZE',
    name: 'República Tcheca',
    flag: '🇨🇿',
    competitions: ['cze_chance_liga', 'cze_mol_cup', 'cze_supercup'],
    description: 'Chance Liga, Copa da República Tcheca (32 clubes) & Supercopa Tcheca (3 competições)',
  },
  {
    id: 'AUT',
    name: 'Áustria',
    flag: '🇦🇹',
    competitions: ['aut_bundesliga', 'aut_ofb_cup', 'aut_supercup'],
    description: 'Bundesliga (12 clubes), Copa da Áustria (28 clubes) & Supercopa da Áustria (3 competições)',
  },
  {
    id: 'POL',
    name: 'Polônia',
    flag: '🇵🇱',
    competitions: ['pol_ekstraklasa', 'pol_puchar_polski', 'pol_supercup'],
    description: 'Ekstraklasa (18 clubes), Copa da Polônia (32 clubes) & Supercopa da Polônia (3 competições)',
  },
  {
    id: 'SRB',
    name: 'Sérvia',
    flag: '🇷🇸',
    competitions: ['srb_superliga', 'srb_kup_srbije', 'srb_supercup'],
    description: 'SuperLiga (14 clubes), Copa da Sérvia (32 clubes) & Supercopa da Sérvia (3 competições)',
  },
  {
    id: 'TUR',
    name: 'Turquia',
    flag: '🇹🇷',
    competitions: ['tur_super_lig', 'tur_turkiye_kupasi', 'tur_super_kupa'],
    description: 'Trendyol Süper Lig, Ziraat Türkiye Kupası & Turkcell Süper Kupa (3 competições)',
  },
  {
    id: 'GRE',
    name: 'Grécia',
    flag: '🇬🇷',
    competitions: ['gre_super_league', 'gre_kypello_elladas'],
    description: 'Stoiximan Super League & Betsson Kypello Elladas (2 competições)',
  },
  {
    id: 'NOR',
    name: 'Noruega',
    flag: '🇳🇴',
    competitions: ['nor_eliteserien', 'nor_nm_cup'],
    description: 'Eliteserien & Norgesmesterskapet NM Cupen (2 competições)',
  },
  {
    id: 'DEN',
    name: 'Dinamarca',
    flag: '🇩🇰',
    competitions: ['den_superliga', 'den_dbu_pokalen'],
    description: '3F Superliga & Oddset Pokalen (2 competições)',
  },
  {
    id: 'SUI',
    name: 'Suíça',
    flag: '🇨🇭',
    competitions: ['sui_super_league', 'sui_schweizer_cup'],
    description: 'Credit Suisse Super League & Schweizer Cup (2 competições)',
  },
  {
    id: 'SWE',
    name: 'Suécia',
    flag: '🇸🇪',
    competitions: ['swe_allsvenskan', 'swe_svenska_cupen'],
    description: 'Allsvenskan & Svenska Cupen (2 competições)',
  },
  {
    id: 'SCO',
    name: 'Escócia',
    flag: '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
    competitions: ['sco_premiership', 'sco_scottish_cup'],
    description: 'Scottish Premiership & Scottish Cup (2 competições)',
  },
  {
    id: 'UEFA',
    name: 'Torneios UEFA',
    flag: '🇪🇺',
    competitions: ['uefa_supercup', 'champions_league', 'europa_league', 'conference_league'],
    description: 'Supercopa da UEFA, Champions League, Europa League e Conference League',
  },
  {
    id: 'SPECIAL',
    name: 'Ligas Especiais',
    flag: '⭐',
    competitions: ['eu_special_1', 'eu_special_2', 'eu_sp1_cup', 'eu_sp2_cup'],
    description: 'Liga Especial Europa 1 & 2 e Taças Especiais Europa 1 & 2',
  },
  {
    id: 'ALL',
    name: 'Ver Todas',
    flag: '📂',
    competitions: [
      'eng_premier',
      'eng_championship',
      'eng_league_one',
      'eng_league_two',
      'eng_community_shield',
      'eng_fa_cup',
      'eng_efl_cup',
      'eng_efl_trophy',
      'esp_laliga',
      'esp_laliga2',
      'esp_copa_del_rey',
      'esp_supercopa',
      'ita_serie_a',
      'ita_serie_b',
      'ita_coppa_italia',
      'ita_supercoppa',
      'ger_bundesliga',
      'ger_bundesliga2',
      'ger_dfb_pokal',
      'ger_supercup',
      'fra_ligue1',
      'fra_ligue2',
      'fra_coupe_de_france',
      'fra_trophee_champions',
      'por_primeira',
      'por_liga2',
      'por_taca_portugal',
      'por_taca_liga',
      'por_supertaca',
      'ned_eredivisie',
      'ned_eerste',
      'ned_knvb_beker',
      'ned_johan_cruyff',
      'bel_pro_league',
      'bel_challenger_pro',
      'bel_croky_cup',
      'bel_supercup',
      'ukr_premier',
      'ukr_cup',
      'ukr_supercup',
      'cze_chance_liga',
      'cze_mol_cup',
      'cze_supercup',
      'aut_bundesliga',
      'aut_ofb_cup',
      'aut_supercup',
      'pol_ekstraklasa',
      'pol_puchar_polski',
      'pol_supercup',
      'srb_superliga',
      'srb_kup_srbije',
      'srb_supercup',
      'tur_super_lig',
      'tur_turkiye_kupasi',
      'tur_super_kupa',
      'gre_super_league',
      'gre_kypello_elladas',
      'nor_eliteserien',
      'nor_nm_cup',
      'den_superliga',
      'den_dbu_pokalen',
      'sui_super_league',
      'sui_schweizer_cup',
      'swe_allsvenskan',
      'swe_svenska_cupen',
      'sco_premiership',
      'sco_scottish_cup',
      'eu_special_1',
      'eu_special_2',
      'eu_sp1_cup',
      'eu_sp2_cup',
      'uefa_supercup',
      'champions_league',
      'europa_league',
      'conference_league',
    ],
    description: 'Todas as 51 competições oficiais da Europa',
  },
];

export function getEuropeCountryFolderForComp(comp: CompetitionType): string {
  const match = EUROPE_COUNTRY_FOLDERS.find(
    (f) => f.id !== 'ALL' && f.competitions.includes(comp)
  );
  return match ? match.id : 'ENG';
}

export interface SouthAmericaCountryFolder {
  id: string;
  name: string;
  flag: string;
  competitions: CompetitionType[];
  description: string;
}

export const SOUTH_AMERICA_COUNTRY_FOLDERS: SouthAmericaCountryFolder[] = [
  {
    id: 'ARG',
    name: 'Argentina',
    flag: '🇦🇷',
    competitions: ['liga_arg', 'liga_arg_2', 'sa_copa_argentina', 'sa_supercopa_argentina'],
    description: 'Liga Profesional, Primera Nacional (2ª), Copa Argentina & Supercopa (4 competições)',
  },
  {
    id: 'COL',
    name: 'Colômbia',
    flag: '🇨🇴',
    competitions: ['liga_col', 'liga_col_2', 'sa_copa_colombia', 'sa_superliga_colombia'],
    description: 'Liga BetPlay (Apertura/Finalización · Z-2 Promedios), Torneo BetPlay (16 clubes · 2 acessos), Copa (36 clubes) & Superliga (4 competições)',
  },
  {
    id: 'URU',
    name: 'Uruguai',
    flag: '🇺🇾',
    competitions: ['liga_uru', 'liga_uru_2', 'sa_copa_uruguay', 'sa_supercopa_uruguay'],
    description: 'Liga AUF Uruguaya (Inicial/Apertura/Clausura · Z-3 Promedio), Segunda División (14 clubes · Z-2 Promedio), Copa AUF Uruguay (30 clubes) & Supercopa (4 competições)',
  },
  {
    id: 'EQU',
    name: 'Equador',
    flag: '🇪🇨',
    competitions: ['liga_equ', 'liga_equ_2', 'sa_copa_ecuador', 'sa_supercopa_ecuador'],
    description: 'LigaPro Serie A (Play-In/Playoffs/Copa de la Liga), Serie B (12 clubes · 3 filiais), Copa Ecuador (28 clubes) & Supercopa (4 competições)',
  },
  {
    id: 'CHI',
    name: 'Chile',
    flag: '🇨🇱',
    competitions: ['liga_chi', 'liga_chi_2', 'sa_copa_chile', 'sa_supercopa_chile'],
    description: 'Liga de Primera (Z-2), Primera B (16 clubes · Liguilla 2º–8º), Copa Chile (32 clubes) & Supercopa (4 competições)',
  },
  {
    id: 'PAR',
    name: 'Paraguai',
    flag: '🇵🇾',
    competitions: ['liga_par', 'liga_par_2', 'sa_copa_paraguay', 'sa_supercopa_paraguay'],
    description: 'Copa de Primera (Apertura/Clausura · Z-2 Promedio), División Intermedia (16 clubes · Z-3 Promedio), Copa Paraguay (28 clubes) & Supercopa (4 competições)',
  },
  {
    id: 'PER',
    name: 'Peru',
    flag: '🇵🇪',
    competitions: ['liga_per', 'liga_per_2', 'sa_copa_peru', 'sa_supercopa_peru'],
    description: 'Liga 1 FPF (Apertura/Clausura · Z-2), Liga 2 FPF (18 clubes · filiais bloqueadas), Copa Peru (36 clubes) & Supercopa (4 competições)',
  },
  {
    id: 'BOL',
    name: 'Bolívia',
    flag: '🇧🇴',
    competitions: ['liga_bol', 'liga_bol_2', 'sa_copa_bolivia', 'sa_supercopa_bolivia'],
    description: 'División Profesional (Z-2), Segunda Divisão (16 clubes · 2 acessos / 2 descensos), Copa & Supercopa (4 competições)',
  },
  {
    id: 'VEN',
    name: 'Venezuela',
    flag: '🇻🇪',
    competitions: ['liga_ven', 'liga_ven_2', 'sa_copa_venezuela', 'sa_supercopa_venezuela'],
    description: 'Liga FUTVE (14), Liga FUTVE 2 (17), Copa Venezuela (31) & Supercopa (4 competições)',
  },
  {
    id: 'CONMEBOL',
    name: 'CONMEBOL',
    flag: '🏆',
    competitions: ['libertadores', 'sulamericana', 'recopa_sulamericana'],
    description: 'Copa Libertadores, Copa Sul-Americana & Recopa Sul-Americana (3 competições)',
  },
  {
    id: 'ALL',
    name: 'Ver Todas',
    flag: '📂',
    competitions: [
      'liga_arg',
      'liga_arg_2',
      'sa_copa_argentina',
      'sa_supercopa_argentina',
      'liga_col',
      'liga_col_2',
      'sa_copa_colombia',
      'sa_superliga_colombia',
      'liga_uru',
      'liga_uru_2',
      'sa_copa_uruguay',
      'sa_supercopa_uruguay',
      'liga_equ',
      'liga_equ_2',
      'sa_copa_ecuador',
      'sa_supercopa_ecuador',
      'liga_chi',
      'liga_chi_2',
      'sa_copa_chile',
      'sa_supercopa_chile',
      'liga_par',
      'liga_par_2',
      'sa_copa_paraguay',
      'sa_supercopa_paraguay',
      'liga_per',
      'liga_per_2',
      'sa_copa_peru',
      'sa_supercopa_peru',
      'liga_bol',
      'liga_bol_2',
      'sa_copa_bolivia',
      'sa_supercopa_bolivia',
      'liga_ven',
      'liga_ven_2',
      'sa_copa_venezuela',
      'sa_supercopa_venezuela',
      'libertadores',
      'sulamericana',
      'recopa_sulamericana',
    ],
    description: 'Todas as competições da América do Sul (18 Ligas + 18 Copas/Supercopas + 3 CONMEBOL)',
  },
];

export function getSouthAmericaCountryFolderForComp(comp: CompetitionType): string {
  const match = SOUTH_AMERICA_COUNTRY_FOLDERS.find(
    (f) => f.id !== 'ALL' && f.competitions.includes(comp)
  );
  return match ? match.id : 'ARG';
}

const EMPTY_CONMEBOL_REPORT: ConmebolQualificationReport = {
  libertadoresIds: [],
  libertadoresDirect28Ids: [],
  libertadoresPhase2Ids: [],
  libertadoresPhase1Ids: [],
  conmebolExtraEntries: [],
  sulamericanaIds: [],
  sulamericanaDirect12Ids: [],
  sulamericanaPhase1ByCountry: {},
  sulamericanaPhase1Ids: [],
  libertadoresEntries: [],
  sulamericanaEntries: [],
  allLibertadoresEntries: [],
  allSulamericanaEntries: [],
  preLibertadoresPhase3EliminatedIds: [],
  byLeague: {},
  orderedCountries: [],
};

const EMPTY_UEFA_REPORT: UefaQualificationResult = {
  championsLeagueIds: [],
  uclDirect29Ids: [],
  uclPlayoffQ1Ids: [],
  uclPlayoffQ2DirectIds: [],
  uclPlayoffQ3DirectIds: [],
  europaLeagueIds: [],
  uelDirectLeagueCupIds: [],
  uelPlayoffQ1Ids: [],
  uelPlayoffQ3DirectCupIds: [],
  conferenceLeagueIds: [],
  ueclDirectLeagueIds: [],
  ueclPlayoffQ1Ids: [],
  byLeague: {} as UefaQualificationResult['byLeague'],
  orderedTopLeagues: [],
};

const EMPTY_WORLD_REPORT: WorldInternationalQualifierSummary & {
  hasOfficialConcacafChampion: boolean;
  hasOfficialAfcChampion: boolean;
  hasOfficialCafChampion: boolean;
  cintChampId?: string;
  libChampId?: string;
  uclChampId?: string;
} = {
  copaInternacionalClubIds: [],
  byLeague: {} as WorldInternationalQualifierSummary['byLeague'],
  hasOfficialConcacafChampion: false,
  hasOfficialAfcChampion: false,
  hasOfficialCafChampion: false,
};

const EMPTY_COMP_PLAYER_STATS = computeCompetitionPlayerStats([], []);
const EMPTY_SEASON_AWARDS = buildSeasonAwardsAndBestXI({
  entries: [],
  summary: EMPTY_COMP_PLAYER_STATS.summary,
});
const EMPTY_MULTI_SEASON_STATS = buildSingleCompetitionMultiSeasonStats({
  competitionId: '',
  competitionName: '',
  competitionShortName: '',
  liveFixtures: [],
  liveStandings: [],
  liveSeasonLabel: '',
  liveYear: 0,
  isCup: false,
  clubs: [],
  userClubId: '',
  seasonHistoryArchive: [],
});
const EMPTY_MANAGER_AWARDS = computeBestManagerAwards({
  standings: [],
  fixtures: [],
  clubs: [],
  userClubId: '',
});
const EMPTY_SEASON_RECORDS = computeSeasonRecords([], []);
const EMPTY_MONTHLY_PLAYER_AWARDS = computePlayerOfTheMonthAwards([], [], '');
const EMPTY_PROJECTED_AWARD_BONUSES = computeIndividualAwardFinancialBonuses({
  competitionId: 'serie_a',
  awards: EMPTY_SEASON_AWARDS,
  managerAwards: EMPTY_MANAGER_AWARDS,
  ballonDor: null,
  userClubId: '',
});
const EMPTY_TOTW = buildTeamOfTheRound([], 0, []);
const EMPTY_MOTM_MAP = new Map<string, MatchManOfTheMatchResult>();
const EMPTY_ESTADUAL_MERIT_CTX = buildEstadualQualificationMeritContext({
  clubs: [],
  relegatedFromCIds: [],
  fixturesD: [],
  standingsD: [],
});

export const StandingsView: React.FC<StandingsViewProps> = ({
  clubs: rawClubs,
  standingsA,
  standingsB,
  standingsC = [],
  standingsD = [],
  standingsLibertadores = [],
  standingsSulamericana = [],
  standingsEstadual = [],
  standingsCopaNordeste = [],
  standingsCopaVerde = [],
  standingsSouthAmerica = {},
  standingsEurope = {},
  standingsWorldLeagues = {},
  standingsChampionsLeague = [],
  standingsEuropaLeague = [],
  standingsConferenceLeague = [],
  standingsCopaInternacional = [],
  standingsSuperMundial = [],
  superMundialCycleHistory,
  standingsAfcChampions = [],
  standingsAfcChampionsTwo = [],
  standingsCafChampions = [],
  standingsCafConfederation = [],
  standingsOfcChampions = [],
  standingsLeaguesCup = [],
  fixturesA,
  fixturesB,
  fixturesC = [],
  fixturesD = [],
  fixturesLibertadores = [],
  fixturesSulamericana = [],
  fixturesCopaBrasil = [],
  fixturesSupercopa = [],
  fixturesRecopa = [],
  fixturesEstadual = [],
  fixturesCopaNordeste = [],
  fixturesCopaVerde = [],
  fixturesIntercontinental = [],
  fixturesConcacafChampions = [],
  fixturesAfcChampions = [],
  fixturesAfcChampionsTwo = [],
  fixturesCafChampions = [],
  fixturesCafConfederation = [],
  fixturesOfcChampions = [],
  fixturesLeaguesCup = [],
  fixturesSouthAmerica = {},
  fixturesEurope = {},
  fixturesWorldLeagues = {},
  fixturesChampionsLeague = [],
  fixturesEuropaLeague = [],
  fixturesConferenceLeague = [],
  fixturesUefaSupercup = [],
  fixturesCopaInternacional = [],
  fixturesSuperMundial = [],
  fixturesEngCommunityShield = [],
  fixturesEngFaCup = [],
  fixturesEngEflCup = [],
  fixturesEuropeanCups = {},
  fixturesSouthAmericanCups = {},
  fixturesWorldCups = {},
  drawnCompetitions = [],
  onMarkCompetitionDrawn,
  onGenerateCompetitionDraw,
  userClub,
  currentRound,
  seasonYear = 2027,
  europeSeasonYear,
  saSeasonYear,
  argentinaPromediosHistory,
  colombiaPromediosHistory,
  paraguayPromediosHistory,
  paraguayBPromediosHistory,
  uruguayPromediosHistory,
  uruguayBPromediosHistory,
  calibratingSaLeagueId = null,
  saAiFeedback = null,
  onCalibrateSouthAmericaLeague,
  calibratingEuLeagueId = null,
  euAiFeedback = null,
  onCalibrateEuropeLeague,
  calibratingWlLeagueId = null,
  wlAiFeedback = null,
  onCalibrateWorldLeague,
  syncingOct2026Target = null,
  oct2026SyncFeedback = null,
  oct2026GroundingSources = [],
  onSyncCompetitionOct2026Squads,
  onDismissOct2026Feedback,
  onOpenOct2026GlobalSyncModal,
  onInspectClub,
  initialCompetition,
  initialSubTab,
  initialEstadualGroup,
  competitionSelectNonce,
  managerName,
  liveWorldBallonDor = null,
  worldBallonDorHistory = [],
  individualAwardsHistory = [],
  seasonBestXIHistory = [],
  seasonHistoryArchive = [],
  onOpenGlobalCompStats,
  onBallonDorNeededChange,
}) => {
  const clubs = useMemo(() => withWorldGuestClubs(rawClubs), [rawClubs]);
  const clubsByIdMap = useMemo(() => new Map(clubs.map((c) => [c.id, c])), [clubs]);
  const userWlId = userClub.division === 'WL' ? getClubWorldLeagueId(userClub) : null;
  const defaultUserComp: CompetitionType =
    userClub.division === 'EU'
      ? getClubEuropeanLeagueId(userClub) || 'eng_premier'
      : userClub.division === 'SA'
      ? getClubSouthAmericanLeagueId(userClub) || 'liga_arg'
      : userClub.division === 'WL'
      ? userWlId || 'usa_mls'
      : userClub.division === 'B'
      ? 'serie_b'
      : userClub.division === 'C'
      ? 'serie_c'
      : userClub.division === 'D'
      ? 'serie_d'
      : userClub.division === 'EST'
      ? 'estadual'
      : 'serie_a';

  const userEstadualGroup =
    standingsEstadual.find((s) => s.teamId === userClub.id)?.group ||
    (getClubEstadualConfig(userClub) || ESTADUAIS_2026_CONFIG[0]).name;

  const isPureKnockoutComp = (comp: CompetitionType) =>
    comp === 'copa_brasil' ||
    comp === 'supercopa_brasil' ||
    comp === 'recopa_sulamericana' ||
    comp === 'uefa_supercup' ||
    comp === 'intercontinental' ||
    comp === 'concacaf_champions' ||
    comp === 'eng_community_shield' ||
    comp === 'eng_fa_cup' ||
    comp === 'eng_efl_cup' ||
    (isEuropeanCup(comp) &&
      !(fixturesEuropeanCups?.[comp as EuropeanCupId] || []).some(
        (f) => f.cupPhase === 'Fase de Grupos'
      )) ||
    isSouthAmericanCup(comp) ||
    isWorldCup(comp);

  const getFolderForCompetition = (comp: CompetitionType): string => {
    return getLeagueFolderForCompetition(comp).id;
  };

  const [selectedComp, setSelectedComp] = useState<CompetitionType>(
    initialCompetition || defaultUserComp
  );
  const [showCompHeaderDetails, setShowCompHeaderDetails] = useState<boolean>(false);
  const [showEstadualSelector, setShowEstadualSelector] = useState<boolean>(false);
  const [activeContinent, setActiveContinent] = useState<ContinentFolderId>(() => {
    if (initialCompetition) return getContinentFolderForCompetition(initialCompetition).id;
    return getContinentFolderForCompetition(defaultUserComp).id;
  });
  const [activeFolder, setActiveFolder] = useState<string>(() => {
    if (initialCompetition) return getFolderForCompetition(initialCompetition);
    return getFolderForCompetition(defaultUserComp);
  });

  const [folderSearch, setFolderSearch] = useState<string>('');
  const [showFolderExplorer, setShowFolderExplorer] = useState<boolean>(false);
  const [isFolderGridExpanded, setIsFolderGridExpanded] = useState<boolean>(false);
  const [continentalSubCategory, setContinentalSubCategory] = useState<
    'ALL' | 'CONMEBOL' | 'UEFA' | 'MUNDIAL'
  >('ALL');
  const [brazilSubCategory, setBrazilSubCategory] = useState<
    'ALL' | 'SERIES' | 'COPAS' | 'REGIONAIS' | 'ESTADUAIS'
  >('ALL');
  const foldersBarScrollRef = useRef<HTMLDivElement>(null);

  const activeContinentGroup = useMemo(
    () => getContinentFolderById(activeContinent),
    [activeContinent]
  );

  const activeFolderEntry = useMemo(
    () => getLeagueFolderById(activeFolder),
    [activeFolder]
  );

  const searchMatchedFolders = useMemo(() => {
    const q = folderSearch.trim().toLowerCase();
    if (!q) return null;
    return ORDERED_LEAGUE_FOLDERS.filter((folder) => {
      const continentGroup = getContinentFolderById(folder.continentId);
      if (
        folder.name.toLowerCase().includes(q) ||
        folder.description.toLowerCase().includes(q) ||
        continentGroup.name.toLowerCase().includes(q) ||
        continentGroup.subtitle.toLowerCase().includes(q)
      ) {
        return true;
      }
      return folder.competitions.some((compId) => {
        const meta = COMPETITIONS_CATALOG[compId];
        return (
          compId.toLowerCase().includes(q) ||
          (meta?.name || '').toLowerCase().includes(q) ||
          (meta?.shortName || '').toLowerCase().includes(q)
        );
      });
    });
  }, [folderSearch]);

  const visibleCountryFolders = useMemo(() => {
    if (searchMatchedFolders) return searchMatchedFolders;
    if (activeContinent === 'CONTINENTAIS' || activeContinent === 'MUNDIAIS') return [];
    return activeContinentGroup.countries;
  }, [searchMatchedFolders, activeContinent, activeContinentGroup]);

  const inspection = usePlayerInspection();

  const [activeTab, setActiveTab] = useState<
    | 'table'
    | 'overall_ranking'
    | 'stats'
    | 'totw'
    | 'tots'
    | 'fixtures'
    | 'bracket'
    | 'conmebol_spots'
    | 'uefa_spots'
    | 'world_spots'
  >(initialSubTab || 'table');
  const [statsCategory, setStatsCategory] = useState<CompetitionStatCategory>('goals');
  const [statsSeasonScope, setStatsSeasonScope] = useState<string>('LIVE');
  const [statsSearchQuery, setStatsSearchQuery] = useState<string>('');
  const [awardsSubView, setAwardsSubView] = useState<
    'season' | 'ballon_dor' | 'managers_month' | 'hall_of_fame'
  >('season');
  const [compareLeft, setCompareLeft] = useState<CompetitionPlayerStatEntry | null>(null);
  const [compareRight, setCompareRight] = useState<CompetitionPlayerStatEntry | null>(null);
  const [viewRound, setViewRound] = useState<number>(currentRound);
  const [totwRound, setTotwRound] = useState<number | null>(null);
  const [selectedEstadualGroup, setSelectedEstadualGroup] = useState<string>(
    initialEstadualGroup || userEstadualGroup
  );
  const [estadualMacroRegion, setEstadualMacroRegion] = useState<'ALL' | BrazilianMacroRegion>('ALL');
  const [estadualTableMode, setEstadualTableMode] = useState<'GROUPS' | 'OVERALL'>('GROUPS');
  const [overallRankingMode, setOverallRankingMode] = useState<'serie_d' | 'estaduais'>('serie_d');
  const [overallRegionFilter, setOverallRegionFilter] = useState<'ALL' | BrazilianMacroRegion>('ALL');
  const [overallStateFilter, setOverallStateFilter] = useState<string>('ALL');
  const [overallSearch, setOverallSearch] = useState<string>('');
  const [overallSortBy, setOverallSortBy] = useState<'points' | 'efficiency'>('points');
  const [selectedBracketPhase, setSelectedBracketPhase] = useState<string>('ALL');
  const [mlsTableView, setMlsTableView] = useState<'conferences' | 'overall'>('conferences');
  const [sudanTableView, setSudanTableView] = useState<'groups' | 'overall'>('groups');
  const [nzTableView, setNzTableView] = useState<'phase1' | 'phase2'>('phase1');
  const [tableSliceFilter, setTableSliceFilter] = useState<
    'geral' | 'inicial' | 'turno1' | 'turno2' | 'promedios' | 'zona_a' | 'zona_b' | 'casa' | 'fora'
  >('geral');
  const [isDrawModalOpen, setIsDrawModalOpen] = useState<boolean>(false);
  const [selectedMatchDetailFixture, setSelectedMatchDetailFixture] = useState<Fixture | null>(null);
  const [conmebolSpotsViewMode, setConmebolSpotsViewMode] = useState<'clubs' | 'matrix'>('clubs');

  const compMeta = COMPETITIONS_CATALOG[selectedComp] || COMPETITIONS_CATALOG.serie_a;
  const selectedSaMeta = isSouthAmericanLeague(selectedComp)
    ? SOUTH_AMERICAN_LEAGUES_META[selectedComp]
    : null;
  const selectedEuMeta = isEuropeanLeague(selectedComp)
    ? EUROPEAN_LEAGUES_META[selectedComp]
    : null;
  const selectedWlMeta = isWorldLeague(selectedComp)
    ? WORLD_LEAGUES_META[selectedComp]
    : null;

  useEffect(() => {
    if (initialCompetition) {
      setSelectedComp(initialCompetition);
      setActiveContinent(getContinentFolderForCompetition(initialCompetition).id);
      setActiveFolder(getFolderForCompetition(initialCompetition));
      setSelectedBracketPhase('ALL');
      setStatsSeasonScope('LIVE');
      if (initialCompetition === 'estadual' && initialEstadualGroup) {
        setSelectedEstadualGroup(initialEstadualGroup);
      }
      setActiveTab(
        initialSubTab || (isPureKnockoutComp(initialCompetition) ? 'bracket' : 'table')
      );
      return;
    }
    if (initialSubTab) {
      setActiveTab(initialSubTab);
    }
  }, [initialCompetition, initialSubTab, initialEstadualGroup, competitionSelectNonce]);

  useEffect(() => {
    setStatsSeasonScope('LIVE');
    setStatsSearchQuery('');
    setTableSliceFilter(selectedComp === 'liga_arg_2' ? 'zona_a' : 'geral');
  }, [selectedComp, selectedEstadualGroup]);

  const supportsCupDraw =
    selectedComp === 'libertadores' ||
    selectedComp === 'sulamericana' ||
    selectedComp === 'copa_internacional' ||
    selectedComp === 'super_mundial_clubes' ||
    selectedComp === 'champions_league' ||
    selectedComp === 'europa_league' ||
    selectedComp === 'conference_league' ||
    selectedComp === 'copa_brasil' ||
    selectedComp === 'copa_nordeste' ||
    selectedComp === 'serie_d' ||
    selectedComp === 'concacaf_champions' ||
    selectedComp === 'afc_champions' ||
    selectedComp === 'afc_champions_2' ||
    selectedComp === 'caf_champions' ||
    selectedComp === 'caf_confederation' ||
    selectedComp === 'ofc_champions' ||
    selectedComp === 'leagues_cup' ||
    selectedComp === 'intercontinental';

  const needsBallonDor =
    activeTab === 'tots' && (awardsSubView === 'ballon_dor' || awardsSubView === 'season');

  useEffect(() => {
    onBallonDorNeededChange?.(needsBallonDor);
  }, [needsBallonDor, onBallonDorNeededChange]);

  useEffect(() => {
    return () => {
      onBallonDorNeededChange?.(false);
    };
  }, [onBallonDorNeededChange]);

  const needsConmebolReport =
    activeTab === 'conmebol_spots' ||
    activeTab === 'overall_ranking' ||
    selectedComp === 'estadual' ||
    (activeTab === 'table' &&
      (selectedComp === 'serie_a' ||
        selectedComp === 'serie_b' ||
        selectedComp === 'libertadores' ||
        selectedComp === 'sulamericana' ||
        Boolean(selectedSaMeta)));

  const needsUefaReport =
    activeTab === 'uefa_spots' || (activeTab === 'table' && Boolean(selectedEuMeta));

  const needsWorldReport =
    activeTab === 'world_spots' || (activeTab === 'table' && Boolean(selectedWlMeta));

  // Sistema Oficial de Vagas CONMEBOL em tempo real (CONMEBOL + 10 países -> 47 Libertadores [28 Grupos + 13 Pré F2 + 6 Pré F1] + 56 Sul-Americana [12 Grupos + 32 1ª Fase + 12 Lib])
  const conmebolReport = useMemo(() => {
    if (!needsConmebolReport) return EMPTY_CONMEBOL_REPORT;
    const libChamp = resolveCupChampionId(fixturesLibertadores);
    const sulaChamp = resolveCupChampionId(fixturesSulamericana);
    const cdbChamp = resolveCupChampionId(fixturesCopaBrasil);
    const cdbRunnerUp = resolveCupRunnerUpId(fixturesCopaBrasil);
    const domesticCupChampions: Partial<Record<SouthAmericanCupId, string>> = {};
    const domesticCupRunnersUp: Partial<Record<SouthAmericanCupId, string>> = {};
    if (fixturesSouthAmericanCups) {
      for (const [k, fixList] of Object.entries(fixturesSouthAmericanCups)) {
        const champ = resolveCupChampionId(fixList);
        if (champ) domesticCupChampions[k as SouthAmericanCupId] = champ;
        const runner = resolveCupRunnerUpId(fixList);
        if (runner) domesticCupRunnersUp[k as SouthAmericanCupId] = runner;
      }
    }
    const argChamps = resolveArgentinaChampions(
      fixturesSouthAmerica?.liga_arg,
      standingsSouthAmerica?.liga_arg
    );
    const argRelegatedIds = computeArgentinaRelegatedIds(
      standingsSouthAmerica?.liga_arg || [],
      argentinaPromediosHistory
    );
    const colChamps = resolveColombiaChampions(
      fixturesSouthAmerica?.liga_col,
      standingsSouthAmerica?.liga_col
    );
    const colRelegatedIds = computeColombiaRelegatedIds(
      standingsSouthAmerica?.liga_col || [],
      colombiaPromediosHistory
    );
    const equOutcome = resolveEcuadorSeasonOutcome(
      fixturesSouthAmerica?.liga_equ,
      standingsSouthAmerica?.liga_equ
    );
    const parChamps = resolveParaguayChampions(
      fixturesSouthAmerica?.liga_par,
      standingsSouthAmerica?.liga_par
    );
    const perChamps = resolvePeruChampions(
      fixturesSouthAmerica?.liga_per,
      standingsSouthAmerica?.liga_per
    );
    const uruOutcome = resolveUruguaySeasonOutcome(
      fixturesSouthAmerica?.liga_uru,
      standingsSouthAmerica?.liga_uru
    );
    const uruTable = standingsSouthAmerica?.liga_uru || [];
    const uruRelegatedIds = computeUruguayRelegatedIds(
      uruTable.map((s) => s.teamId),
      uruTable,
      uruguayPromediosHistory,
      saSeasonYear ?? seasonYear,
      3
    );
    const venOutcome = resolveVenezuelaSeasonOutcome(
      fixturesSouthAmerica?.liga_ven,
      standingsSouthAmerica?.liga_ven
    );
    return computeConmebolContinentalQualifiers({
      clubs,
      standingsA,
      standingsSouthAmerica,
      libertadoresChampId: libChamp,
      sulamericanaChampId: sulaChamp,
      copaBrasilChampId: cdbChamp,
      copaBrasilRunnerUpId: cdbRunnerUp,
      domesticCupChampions,
      domesticCupRunnersUp,
      argentinaAperturaChampId: argChamps.aperturaChampId,
      argentinaClausuraChampId: argChamps.clausuraChampId,
      argentinaLigaChampId: argChamps.ligaChampId,
      argentinaRelegatedIds: argRelegatedIds,
      colombiaAperturaChampId: colChamps.aperturaChampId || undefined,
      colombiaFinalizacionChampId: colChamps.finalizacionChampId || undefined,
      colombiaRelegatedIds: colRelegatedIds,
      ecuadorChampId: equOutcome.ligaChampId || undefined,
      ecuadorRunnerUpId: equOutcome.ligaRunnerUpId || undefined,
      ecuadorRegularLeaderId: equOutcome.regularSeasonLeaderId || undefined,
      ecuadorCopaLigaChampId: equOutcome.copaLigaChampId || undefined,
      ecuadorCopaLigaRunnerUpId: equOutcome.copaLigaRunnerUpId || undefined,
      paraguayAperturaChampId: parChamps.aperturaChampId || undefined,
      paraguayClausuraChampId: parChamps.clausuraChampId || undefined,
      peruAperturaChampId: perChamps.aperturaChampId || undefined,
      peruClausuraChampId: perChamps.clausuraChampId || undefined,
      uruguayChampionId: uruOutcome.championId || undefined,
      uruguayRunnerUpId: uruOutcome.runnerUpId || undefined,
      uruguayInicialChampId: uruOutcome.inicialChampId || undefined,
      uruguayRelegatedIds: uruRelegatedIds,
      venezuelaChampionId: venOutcome.championId || undefined,
      venezuelaRunnerUpId: venOutcome.runnerUpId || undefined,
      venezuelaAperturaChampId: venOutcome.aperturaChampId || undefined,
      venezuelaClausuraChampId: venOutcome.clausuraChampId || undefined,
      targetSeasonYear: (saSeasonYear ?? seasonYear) + 1,
      reservePendingCupSlots: true,
    });
  }, [
    needsConmebolReport,
    clubs,
    standingsA,
    standingsSouthAmerica,
    fixturesSouthAmerica,
    argentinaPromediosHistory,
    colombiaPromediosHistory,
    uruguayPromediosHistory,
    fixturesLibertadores,
    fixturesSulamericana,
    fixturesCopaBrasil,
    fixturesSouthAmericanCups,
    saSeasonYear,
    seasonYear,
  ]);

  // Sistema Oficial de Vagas UEFA em tempo real (17 ligas europeias + Copas Nacionais -> 36 Champions + 36 Europa + 36 Conference)
  const uefaReport = useMemo(() => {
    if (!needsUefaReport) return EMPTY_UEFA_REPORT;
    const uclChamp = resolveCupChampionId(fixturesChampionsLeague);
    const uelChamp = resolveCupChampionId(fixturesEuropaLeague);
    const ueclChamp = resolveCupChampionId(fixturesConferenceLeague);
    const faCupChamp = resolveCupChampionId(fixturesEngFaCup);
    const domesticCupChampions: Partial<Record<EuropeanCupId, string>> = {};
    if (fixturesEuropeanCups) {
      for (const [k, fixList] of Object.entries(fixturesEuropeanCups)) {
        const champ = resolveCupChampionId(fixList);
        if (champ) domesticCupChampions[k as EuropeanCupId] = champ;
      }
    }
    return computeUefaContinentalQualifiers({
      clubs,
      standingsEurope,
      uclTitleHolderId: uclChamp,
      uelTitleHolderId: uelChamp,
      ueclTitleHolderId: ueclChamp,
      faCupChampionId: faCupChamp,
      domesticCupChampions,
    });
  }, [
    needsUefaReport,
    clubs,
    standingsEurope,
    fixturesChampionsLeague,
    fixturesEuropaLeague,
    fixturesConferenceLeague,
    fixturesEngFaCup,
    fixturesEuropeanCups,
  ]);

  // Sistema Oficial de Vagas Internacionais (Ligas Norte/Ásia/África -> CONCACAF + AFC + Mundial FIFA)
  const worldReport = useMemo(() => {
    if (!needsWorldReport) return EMPTY_WORLD_REPORT;
    const cintChamp = resolveCupChampionId(fixturesCopaInternacional);
    const concacafCupChamp = resolveCupChampionId(fixturesConcacafChampions);
    const afcCupChamp = resolveCupChampionId(fixturesAfcChampions);
    const cafCupChamp = resolveCupChampionId(fixturesCafChampions);
    const libChamp = resolveCupChampionId(fixturesLibertadores);
    const uclChamp = resolveCupChampionId(fixturesChampionsLeague);
    const summary = computeWorldInternationalQualifiers(
      clubs,
      standingsWorldLeagues,
      cintChamp,
      fixturesWorldLeagues
    );
    return {
      ...summary,
      concacafChampionId: concacafCupChamp || summary.concacafChampionId,
      hasOfficialConcacafChampion: Boolean(concacafCupChamp),
      asiaRussiaChampionId: afcCupChamp || summary.asiaRussiaChampionId,
      hasOfficialAfcChampion: Boolean(afcCupChamp),
      africaChampionId: cafCupChamp || summary.africaChampionId,
      hasOfficialCafChampion: Boolean(cafCupChamp),
      cintChampId: cintChamp,
      libChampId: libChamp,
      uclChampId: uclChamp,
    };
  }, [
    needsWorldReport,
    clubs,
    standingsWorldLeagues,
    fixturesCopaInternacional,
    fixturesConcacafChampions,
    fixturesAfcChampions,
    fixturesCafChampions,
    fixturesLibertadores,
    fixturesChampionsLeague,
    fixturesWorldLeagues,
  ]);

  // Resolve current active standings and fixtures
  let currentStandings: Standing[] = [];
  let currentFixtures: Fixture[] = [];

  if (isEuropeanLeague(selectedComp)) {
    currentStandings = standingsEurope[selectedComp] || [];
    currentFixtures = fixturesEurope[selectedComp] || [];
  } else if (isEuropeanCup(selectedComp)) {
    currentFixtures = (fixturesEuropeanCups && fixturesEuropeanCups[selectedComp as EuropeanCupId]) || [];
    currentStandings = computeEuropeanCupGroupStandings(currentFixtures);
  } else if (isSouthAmericanCup(selectedComp)) {
    currentStandings = [];
    currentFixtures = (fixturesSouthAmericanCups && fixturesSouthAmericanCups[selectedComp as SouthAmericanCupId]) || [];
  } else if (isSouthAmericanLeague(selectedComp)) {
    currentStandings = standingsSouthAmerica[selectedComp] || [];
    currentFixtures = fixturesSouthAmerica[selectedComp] || [];
  } else if (isWorldLeague(selectedComp)) {
    currentStandings = standingsWorldLeagues[selectedComp] || [];
    currentFixtures = fixturesWorldLeagues[selectedComp] || [];
  } else if (isWorldCup(selectedComp)) {
    currentStandings = [];
    currentFixtures = (fixturesWorldCups && fixturesWorldCups[selectedComp]) || [];
  } else {
    switch (selectedComp) {
      case 'serie_a':
        currentStandings = standingsA;
        currentFixtures = fixturesA;
        break;
      case 'serie_b':
        currentStandings = standingsB;
        currentFixtures = fixturesB;
        break;
      case 'serie_c':
        currentStandings = standingsC;
        currentFixtures = fixturesC;
        break;
      case 'serie_d':
        currentStandings = standingsD;
        currentFixtures = fixturesD;
        break;
      case 'libertadores':
        currentStandings = standingsLibertadores;
        currentFixtures = fixturesLibertadores;
        break;
      case 'sulamericana':
        currentStandings = standingsSulamericana;
        currentFixtures = fixturesSulamericana;
        break;
      case 'copa_internacional':
        currentStandings = standingsCopaInternacional;
        currentFixtures = fixturesCopaInternacional;
        break;
      case 'champions_league':
        currentStandings = standingsChampionsLeague;
        currentFixtures = fixturesChampionsLeague;
        break;
      case 'europa_league':
        currentStandings = standingsEuropaLeague;
        currentFixtures = fixturesEuropaLeague;
        break;
      case 'conference_league':
        currentStandings = standingsConferenceLeague;
        currentFixtures = fixturesConferenceLeague;
        break;
      case 'uefa_supercup':
        currentStandings = [];
        currentFixtures = fixturesUefaSupercup;
        break;
      case 'copa_brasil':
        currentStandings = [];
        currentFixtures = fixturesCopaBrasil;
        break;
      case 'supercopa_brasil':
        currentStandings = [];
        currentFixtures = fixturesSupercopa;
        break;
      case 'recopa_sulamericana':
        currentStandings = [];
        currentFixtures = fixturesRecopa;
        break;
      case 'estadual':
        currentStandings = standingsEstadual;
        currentFixtures = fixturesEstadual;
        break;
      case 'copa_nordeste':
        currentStandings = standingsCopaNordeste;
        currentFixtures = fixturesCopaNordeste;
        break;
      case 'copa_verde':
        currentStandings = standingsCopaVerde;
        currentFixtures = fixturesCopaVerde;
        break;
      case 'intercontinental':
        currentStandings = [];
        currentFixtures = fixturesIntercontinental;
        break;
      case 'concacaf_champions':
        currentStandings = [];
        currentFixtures = fixturesConcacafChampions;
        break;
      case 'afc_champions':
        currentStandings = standingsAfcChampions;
        currentFixtures = fixturesAfcChampions;
        break;
      case 'afc_champions_2':
        currentStandings = standingsAfcChampionsTwo;
        currentFixtures = fixturesAfcChampionsTwo;
        break;
      case 'caf_champions':
        currentStandings = standingsCafChampions;
        currentFixtures = fixturesCafChampions;
        break;
      case 'caf_confederation':
        currentStandings = standingsCafConfederation;
        currentFixtures = fixturesCafConfederation;
        break;
      case 'ofc_champions':
        currentStandings = standingsOfcChampions;
        currentFixtures = fixturesOfcChampions;
        break;
      case 'leagues_cup':
        currentStandings = standingsLeaguesCup;
        currentFixtures = fixturesLeaguesCup;
        break;
      case 'super_mundial_clubes':
        currentStandings = standingsSuperMundial;
        currentFixtures = fixturesSuperMundial;
        break;
      case 'eng_community_shield':
        currentStandings = [];
        currentFixtures = fixturesEngCommunityShield;
        break;
      case 'eng_fa_cup':
        currentStandings = [];
        currentFixtures = fixturesEngFaCup;
        break;
      case 'eng_efl_cup':
        currentStandings = [];
        currentFixtures = fixturesEngEflCup;
        break;
    }
  }

  // Antes da bola rolar (nenhum jogo disputado), a tabela aparece em ordem alfabética.
  // Depois do primeiro jogo, volta a valer a ordenação normal por pontos e critérios de desempate.
  if (
    currentStandings.length > 1 &&
    currentStandings.every((st) => (st.played || 0) === 0 && (st.points || 0) === 0)
  ) {
    const alphaName = (teamId: string) => {
      const c = clubs.find((cl) => cl.id === teamId);
      return (c?.shortName || c?.name || teamId).toString();
    };
    currentStandings = [...currentStandings].sort(
      (a, b) =>
        alphaName(a.teamId).localeCompare(alphaName(b.teamId), 'pt-BR', { sensitivity: 'base' }) ||
        a.teamId.localeCompare(b.teamId)
    );
  }

  const activeCompSeasonYear =
    selectedComp === 'libertadores' || selectedComp === 'sulamericana'
      ? saSeasonYear ?? seasonYear
      : seasonYear;
  const scheduledActiveGroupDrawDate = getScheduledGroupDrawDate(
    selectedComp,
    activeCompSeasonYear
  );
  const hasPlayedActiveFixture = scheduledActiveGroupDrawDate
    ? currentFixtures.some(
        (f) => !isConmebolPreliminaryFixture(selectedComp, f) && f.played
      )
    : currentFixtures.some((f) => f.played);
  const canGenerateActiveDraw =
    supportsCupDraw &&
    DRAWABLE_SHUFFLED_COMPETITIONS.includes(selectedComp) &&
    currentFixtures.length > 0 &&
    !hasPlayedActiveFixture;
  const isActiveCompDrawn = drawnCompetitions.includes(selectedComp);

  const needsSuperMundialProjected =
    activeTab === 'table' &&
    selectedComp === 'super_mundial_clubes' &&
    currentStandings.length === 0;

  const superMundialProjected = useMemo(
    () =>
      needsSuperMundialProjected
        ? computeSuperMundial32Qualifiers({
            clubs,
            standingsA,
            standingsSouthAmerica,
            standingsEurope,
            standingsWorldLeagues,
            fixturesChampionsLeague,
            fixturesLibertadores,
            fixturesCopaInternacional,
            fixturesConcacafChampions,
            fixturesAfcChampions,
            fixturesCafChampions,
            fixturesCafConfederation,
            fixturesOfcChampions,
            saSeasonYear: saSeasonYear ?? seasonYear,
            europeSeasonYear: europeSeasonYear ?? seasonYear,
            superMundialCycleHistory,
          })
        : [],
    [
      needsSuperMundialProjected,
      clubs,
      standingsA,
      standingsSouthAmerica,
      standingsEurope,
      standingsWorldLeagues,
      fixturesChampionsLeague,
      fixturesLibertadores,
      fixturesCopaInternacional,
      fixturesConcacafChampions,
      fixturesAfcChampions,
      fixturesCafChampions,
      fixturesCafConfederation,
      fixturesOfcChampions,
      saSeasonYear,
      europeSeasonYear,
      seasonYear,
      superMundialCycleHistory,
    ]
  );

  // Scope stats specifically to the selected Estadual when viewing Estaduais so each of the 27 state tournaments has isolated individual stats
  const effectiveStatsScope = useMemo(() => {
    if (selectedComp === 'estadual' && selectedEstadualGroup) {
      const estKey = ESTADUAL_TOURNAMENT_KEYS[selectedEstadualGroup] || selectedEstadualGroup.slice(0, 4);
      const grpFixtures = currentFixtures.filter(
        (f) =>
          f.groupName === selectedEstadualGroup ||
          (f.cupPhase || '').startsWith(selectedEstadualGroup) ||
          f.id === `est_semi1_${estKey}` ||
          f.id === `est_semi2_${estKey}` ||
          f.id === `est_final_${estKey}` ||
          f.id === `est_final_${estKey}_ida` ||
          f.id === `est_final_${estKey}_volta`
      );
      const grpStandings = currentStandings.filter((s) => s.group === selectedEstadualGroup);
      return {
        compId: `estadual_${estKey}`,
        compName: selectedEstadualGroup,
        compShortName: selectedEstadualGroup,
        fixtures: grpFixtures,
        standings: grpStandings,
      };
    }
    return {
      compId: selectedComp,
      compName: compMeta.name,
      compShortName: compMeta.shortName,
      fixtures: currentFixtures,
      standings: currentStandings,
    };
  }, [selectedComp, selectedEstadualGroup, currentFixtures, currentStandings, compMeta.name, compMeta.shortName]);

  const needsLivePlayerStats =
    activeTab === 'stats' || (activeTab === 'tots' && awardsSubView === 'season');
  const needsMultiSeasonStats = activeTab === 'stats';
  const needsManagersMonthAwards = activeTab === 'tots' && awardsSubView === 'managers_month';

  // Exact per-competition player statistics aggregated from played fixtures
  const { entries: compPlayerStats, summary: compSummary } = useMemo(
    () =>
      needsLivePlayerStats
        ? computeCompetitionPlayerStats(effectiveStatsScope.fixtures, clubs)
        : EMPTY_COMP_PLAYER_STATS,
    [needsLivePlayerStats, effectiveStatsScope.fixtures, clubs]
  );

  // Multi-season + all-time historical stats specifically for the active competition
  const compMultiSeasonStats = useMemo(() => {
    if (!needsMultiSeasonStats) return EMPTY_MULTI_SEASON_STATS;
    const isSplit = isSplitCalendarCompetitionId(effectiveStatsScope.compId);
    const liveYear = isSplit ? (europeSeasonYear ?? seasonYear) : (saSeasonYear ?? seasonYear);
    const liveLabel = isSplit ? formatEuropeanSeason(liveYear) : String(liveYear);

    return buildSingleCompetitionMultiSeasonStats({
      competitionId: effectiveStatsScope.compId,
      competitionName: effectiveStatsScope.compName,
      competitionShortName: effectiveStatsScope.compShortName,
      liveFixtures: effectiveStatsScope.fixtures,
      liveStandings: effectiveStatsScope.standings,
      liveSeasonLabel: liveLabel,
      liveYear,
      isCup: compMeta.isCup || selectedComp === 'estadual',
      clubs,
      userClubId: userClub.id,
      seasonHistoryArchive,
    });
  }, [
    needsMultiSeasonStats,
    effectiveStatsScope,
    europeSeasonYear,
    saSeasonYear,
    seasonYear,
    compMeta.isCup,
    selectedComp,
    clubs,
    userClub.id,
    seasonHistoryArchive,
  ]);

  const activeHistoricalSlice = useMemo(() => {
    if (!needsMultiSeasonStats || statsSeasonScope === 'LIVE') return null;
    if (statsSeasonScope === 'ALL_TIME') {
      return {
        label: `Todas as Temporadas (${compMultiSeasonStats.seasons.length} ed.)`,
        isAllTime: true,
        summary: compMultiSeasonStats.allTimeSummary,
        entries: compMultiSeasonStats.allTimeEntries,
        topScorer: compMultiSeasonStats.allTimeTopScorer,
        topAssister: compMultiSeasonStats.allTimeTopAssister,
        bestPlayer: compMultiSeasonStats.allTimeBestPlayer,
        bestGoalkeeper: compMultiSeasonStats.allTimeBestGoalkeeper,
      };
    }
    const found = compMultiSeasonStats.seasons.find((s) => s.seasonKey === statsSeasonScope);
    if (!found) return null;
    return {
      label: found.isLive ? `Temporada Atual (${found.seasonLabel})` : `Temporada ${found.seasonLabel}`,
      isAllTime: false,
      summary: found.summary,
      entries: found.entries,
      topScorer: found.topScorer,
      topAssister: found.topAssister,
      bestPlayer: found.bestPlayer,
      bestGoalkeeper: found.bestGoalkeeper,
    };
  }, [needsMultiSeasonStats, statsSeasonScope, compMultiSeasonStats]);

  const rankedHistoricalStatsList = useMemo(() => {
    if (!needsMultiSeasonStats || !activeHistoricalSlice) return [];
    const q = statsSearchQuery.trim().toLowerCase();
    const filtered = q
      ? activeHistoricalSlice.entries.filter(
          (r) =>
            r.playerName.toLowerCase().includes(q) ||
            r.clubShortName.toLowerCase().includes(q) ||
            r.clubName.toLowerCase().includes(q)
        )
      : activeHistoricalSlice.entries;
    return rankStatRows(filtered, statsCategory, 40);
  }, [needsMultiSeasonStats, activeHistoricalSlice, statsCategory, statsSearchQuery]);

  // Live Season Awards & Best XI (Time da Temporada 4-3-3 + Melhor Jogador da Temporada)
  const seasonAwards = useMemo(
    () =>
      needsLivePlayerStats
        ? buildSeasonAwardsAndBestXI({
            entries: compPlayerStats,
            summary: compSummary,
            standings: effectiveStatsScope.standings,
            userClubId: userClub.id,
          })
        : EMPTY_SEASON_AWARDS,
    [needsLivePlayerStats, compPlayerStats, compSummary, effectiveStatsScope.standings, userClub.id]
  );

  const managerAwards = useMemo(
    () =>
      needsManagersMonthAwards || (activeTab === 'tots' && awardsSubView === 'season')
        ? computeBestManagerAwards({
            standings: currentStandings,
            fixtures: currentFixtures,
            clubs,
            userClubId: userClub.id,
            userManagerName: managerName,
          })
        : EMPTY_MANAGER_AWARDS,
    [
      needsManagersMonthAwards,
      activeTab,
      awardsSubView,
      currentStandings,
      currentFixtures,
      clubs,
      userClub.id,
      managerName,
    ]
  );

  const monthlyPlayerAwards = useMemo(
    () =>
      needsManagersMonthAwards
        ? computePlayerOfTheMonthAwards(currentFixtures, clubs, userClub.id)
        : EMPTY_MONTHLY_PLAYER_AWARDS,
    [needsManagersMonthAwards, currentFixtures, clubs, userClub.id]
  );

  const seasonRecords = useMemo(
    () =>
      needsManagersMonthAwards ? computeSeasonRecords(currentFixtures, clubs) : EMPTY_SEASON_RECORDS,
    [needsManagersMonthAwards, currentFixtures, clubs]
  );

  const projectedAwardBonuses = useMemo(
    () =>
      activeTab === 'tots' && awardsSubView === 'season'
        ? computeIndividualAwardFinancialBonuses({
            competitionId: selectedComp,
            awards: seasonAwards,
            managerAwards,
            ballonDor: liveWorldBallonDor,
            userClubId: userClub.id,
          })
        : EMPTY_PROJECTED_AWARD_BONUSES,
    [activeTab, awardsSubView, selectedComp, seasonAwards, managerAwards, liveWorldBallonDor, userClub.id]
  );

  const handleToggleCompareEntry = (entry: CompetitionPlayerStatEntry) => {
    soundEngine.playClick();
    if (compareLeft?.player.id === entry.player.id) {
      setCompareLeft(null);
      return;
    }
    if (!compareLeft) {
      setCompareLeft(entry);
      return;
    }
    setCompareRight(entry);
  };

  const rankedStatsList = useMemo(() => {
    if (activeTab !== 'stats') return [];
    const q = statsSearchQuery.trim().toLowerCase();
    const copy = q
      ? compPlayerStats.filter(
          (e) =>
            e.player.name.toLowerCase().includes(q) ||
            e.club.shortName.toLowerCase().includes(q) ||
            e.club.name.toLowerCase().includes(q)
        )
      : [...compPlayerStats];

    if (statsCategory === 'goals') {
      return copy
        .filter((e) => e.goals > 0)
        .sort(
          (a, b) =>
            b.goals - a.goals ||
            b.assists - a.assists ||
            a.matchesPlayed - b.matchesPlayed ||
            b.avgRating - a.avgRating
        )
        .slice(0, 30);
    }
    if (statsCategory === 'assists') {
      return copy
        .filter((e) => e.assists > 0)
        .sort(
          (a, b) =>
            b.assists - a.assists ||
            b.goals - a.goals ||
            a.matchesPlayed - b.matchesPlayed ||
            b.avgRating - a.avgRating
        )
        .slice(0, 30);
    }
    if (statsCategory === 'ga') {
      return copy
        .filter((e) => e.goalContributions > 0)
        .sort(
          (a, b) =>
            b.goalContributions - a.goalContributions ||
            b.goals - a.goals ||
            b.assists - a.assists ||
            b.avgRating - a.avgRating
        )
        .slice(0, 30);
    }
    if (statsCategory === 'rating') {
      const maxGames = copy.reduce((m, e) => Math.max(m, e.matchesPlayed), 1);
      const minGames = Math.max(1, Math.floor(maxGames * 0.35));
      const qualified = copy.filter((e) => e.matchesPlayed >= minGames);
      const pool = qualified.length >= 10 ? qualified : copy;
      return pool
        .sort(
          (a, b) =>
            b.avgRating - a.avgRating ||
            b.motmCount - a.motmCount ||
            b.goalContributions - a.goalContributions ||
            b.player.overall - a.player.overall
        )
        .slice(0, 30);
    }
    if (statsCategory === 'motm') {
      return copy
        .filter((e) => e.motmCount > 0)
        .sort(
          (a, b) =>
            b.motmCount - a.motmCount ||
            b.avgRating - a.avgRating ||
            b.goalContributions - a.goalContributions ||
            b.player.overall - a.player.overall
        )
        .slice(0, 30);
    }
    if (statsCategory === 'goalkeepers') {
      return copy
        .filter((e) => e.player.position === 'GK' || e.player.detailedRole === 'GOL')
        .sort(
          (a, b) =>
            b.cleanSheets - a.cleanSheets ||
            b.saves - a.saves ||
            b.avgRating - a.avgRating ||
            b.matchesPlayed - a.matchesPlayed
        )
        .slice(0, 30);
    }
    return copy
      .filter((e) => e.yellowCards > 0 || e.redCards > 0)
      .sort(
        (a, b) =>
          b.redCards - a.redCards ||
          b.yellowCards - a.yellowCards ||
          b.disciplinePoints - a.disciplinePoints ||
          b.matchesPlayed - a.matchesPlayed
      )
      .slice(0, 30);
  }, [activeTab, compPlayerStats, statsCategory, statsSearchQuery]);

  // Grouped standings (for Libertadores, Sul-Americana, or Estaduais)
  const groupedStandings = useMemo(() => {
    const groups: Record<string, Standing[]> = {};
    currentStandings.forEach((st) => {
      const gName = st.group || 'Geral';
      if (!groups[gName]) groups[gName] = [];
      groups[gName].push(st);
    });
    // Sort each group by points DESC, GD DESC
    Object.keys(groups).forEach((g) => {
      groups[g].sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        if (b.won !== a.won) return b.won - a.won;
        if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
        return b.goalsFor - a.goalsFor;
      });
    });
    return groups;
  }, [currentStandings]);

  const activeEstadualGroup = useMemo(() => {
    const keys = Object.keys(groupedStandings);
    if (keys.length === 0) return selectedEstadualGroup;
    return groupedStandings[selectedEstadualGroup] ? selectedEstadualGroup : keys[0];
  }, [groupedStandings, selectedEstadualGroup]);

  const scopedFixtures = useMemo(() => {
    if (selectedComp !== 'estadual') return currentFixtures;
    const filtered = currentFixtures.filter(
      (f) =>
        f.groupName === activeEstadualGroup ||
        (f.cupPhase || '').startsWith(activeEstadualGroup)
    );
    return filtered.length > 0 ? filtered : currentFixtures;
  }, [selectedComp, currentFixtures, activeEstadualGroup]);

  // Distinct rounds actually scheduled in this competition (avoids empty rounds in cups)
  const availableRounds = useMemo(() => {
    const distinct = Array.from(new Set(scopedFixtures.map((f) => f.round))).sort((a, b) => a - b);
    return distinct.length > 0 ? distinct : [1];
  }, [scopedFixtures]);

  const playedRounds = useMemo(() => {
    const distinct = Array.from(
      new Set(scopedFixtures.filter((f) => f.played).map((f) => f.round))
    ).sort((a, b) => a - b);
    return distinct;
  }, [scopedFixtures]);

  const effectiveViewRound = availableRounds.includes(viewRound)
    ? viewRound
    : availableRounds.reduce(
        (prev, curr) => (Math.abs(curr - currentRound) < Math.abs(prev - currentRound) ? curr : prev),
        availableRounds[0]
      );

  const effectiveTotwRound =
    totwRound !== null && playedRounds.includes(totwRound)
      ? totwRound
      : playedRounds.length > 0
      ? playedRounds[playedRounds.length - 1]
      : availableRounds[0];

  const teamOfTheRound = useMemo(
    () =>
      activeTab === 'totw'
        ? buildTeamOfTheRound(scopedFixtures, effectiveTotwRound, clubs, userClub.id)
        : EMPTY_TOTW,
    [activeTab, scopedFixtures, effectiveTotwRound, clubs, userClub.id]
  );

  const roundFixtures = scopedFixtures.filter((f) => f.round === effectiveViewRound);
  const playedInSelectedComp = scopedFixtures.filter((f) => f.played).length;

  // Man of the Match ("Melhor Jogador da Partida") per played fixture in the viewed round
  const roundMotmByFixtureId = useMemo(() => {
    if (activeTab !== 'fixtures') return EMPTY_MOTM_MAP;
    const map = new Map<string, MatchManOfTheMatchResult>();
    roundFixtures.forEach((fix) => {
      if (!fix.played) return;
      const motm = computeMatchManOfTheMatch(fix, clubsByIdMap);
      if (motm) map.set(fix.id, motm);
    });
    return map;
  }, [activeTab, roundFixtures, clubsByIdMap]);

  const activeEstadualCfg: EstadualCompetitionConfig | undefined = useMemo(
    () =>
      selectedComp === 'estadual'
        ? getEstadualConfigByName(activeEstadualGroup) || ESTADUAIS_2026_CONFIG[0]
        : undefined,
    [selectedComp, activeEstadualGroup]
  );

  const needsEstadualMeritCtx =
    selectedComp === 'estadual' || activeTab === 'overall_ranking';

  const liveEstadualMeritCtx = useMemo(() => {
    if (!needsEstadualMeritCtx) return EMPTY_ESTADUAL_MERIT_CTX;
    const libBrIds = (conmebolReport.byLeague.serie_a?.libertadoresClubs || []).map(
      (e) => e.clubId
    );
    const sulaBrIds = (conmebolReport.byLeague.serie_a?.sulamericanaClubs || []).map(
      (e) => e.clubId
    );
    const relegatedFromCIds = (standingsC || []).slice(-4).map((s) => s.teamId);
    return buildEstadualQualificationMeritContext({
      clubs,
      relegatedFromCIds,
      fixturesD,
      standingsD,
      copaBrasilChampId: resolveCupChampionId(fixturesCopaBrasil),
      copaNordesteChampId: resolveCupChampionId(fixturesCopaNordeste),
      copaVerdeChampId: resolveCupChampionId(fixturesCopaVerde),
      serieCChampId: standingsC?.[0]?.teamId,
      serieDChampId: resolveCupChampionId(fixturesD),
      libertadoresBrIds: libBrIds,
      sulamericanaBrIds: sulaBrIds,
    });
  }, [
    needsEstadualMeritCtx,
    clubs,
    conmebolReport,
    standingsC,
    fixturesD,
    standingsD,
    fixturesCopaBrasil,
    fixturesCopaNordeste,
    fixturesCopaVerde,
  ]);

  const activeEstadualClassification = useMemo(() => {
    if (selectedComp !== 'estadual' || !activeEstadualCfg) return null;
    return resolveEstadualClassificationForConfig(
      activeEstadualCfg,
      fixturesEstadual,
      standingsEstadual,
      clubs,
      liveEstadualMeritCtx
    );
  }, [selectedComp, activeEstadualCfg, fixturesEstadual, standingsEstadual, clubs, liveEstadualMeritCtx]);

  // Tabela Agregada Geral da Série D (96 clubes — campanha acumulada em 1ª Fase + Mata-Mata, critério oficial CBF)
  const serieDAggregatedRanking = useMemo(() => {
    if (activeTab !== 'overall_ranking') {
      return { rows: [], playedMatchesCount: 0 };
    }
    const clubMap = new Map(clubs.map((c) => [c.id, c]));
    const campaignMap = computeSerieDOverallCampaignMap(fixturesD, standingsD);

    // Track group & position inside each group (A01..A16)
    const groupPosByTeam = new Map<string, { group: string; groupPos: number }>();
    const groupCounters = new Map<string, number>();
    standingsD.forEach((st) => {
      const grp = st.group || 'Série D';
      const nextPos = (groupCounters.get(grp) || 0) + 1;
      groupCounters.set(grp, nextPos);
      groupPosByTeam.set(st.teamId, { group: grp, groupPos: nextPos });
    });

    // Track highest knockout stage reached per club
    const stageRank = new Map<string, { rank: number; label: string; tone: string }>();
    const setStage = (teamId: string, rank: number, label: string, tone: string) => {
      if (!teamId || teamId === 'tbd') return;
      const cur = stageRank.get(teamId);
      if (!cur || rank > cur.rank) {
        stageRank.set(teamId, { rank, label, tone });
      }
    };

    const champId = resolveCupChampionId(fixturesD);
    const runnerUpId = resolveCupRunnerUpId(fixturesD);
    if (champId) setStage(champId, 10, 'Campeão · Acesso C + 3ª Fase CdB', 'amber');
    if (runnerUpId) setStage(runnerUpId, 9, 'Vice · Acesso à Série C', 'emerald');

    fixturesD.forEach((f) => {
      const ids = [f.homeTeamId, f.awayTeamId];
      if (f.id.startsWith('sd_final')) {
        ids.forEach((id) => setStage(id, 8, 'Finalista · Acesso C', 'emerald'));
      } else if (f.id.startsWith('sd_semi_')) {
        ids.forEach((id) => setStage(id, 7, 'Semifinal · Acesso C', 'emerald'));
      } else if (f.id.startsWith('sd_quartas_')) {
        ids.forEach((id) => setStage(id, 6, 'Quartas (5ª Fase)', 'sky'));
      } else if (f.id.startsWith('sd_oitavas_')) {
        ids.forEach((id) => setStage(id, 5, 'Oitavas (4ª Fase)', 'sky'));
      } else if (f.id.startsWith('sd_f3_')) {
        ids.forEach((id) => setStage(id, 4, '3ª Fase · Vaga D Garantida', 'indigo'));
      } else if (f.id.startsWith('sd_f2_')) {
        ids.forEach((id) => setStage(id, 3, '2ª Fase (64)', 'slate'));
      }
    });

    // Tally full W/D/L/GF/GA across all played Série D fixtures (1ª fase + mata-mata)
    const fullStats = new Map<
      string,
      { played: number; won: number; drawn: number; lost: number; goalsFor: number; goalsAgainst: number; points: number }
    >();
    const ensureFull = (id: string) => {
      let row = fullStats.get(id);
      if (!row) {
        row = { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 };
        fullStats.set(id, row);
      }
      return row;
    };

    let playedMatchesCount = 0;
    fixturesD.forEach((f) => {
      if (!f.played || f.homeScore === null || f.awayScore === null) return;
      if (!f.homeTeamId || f.homeTeamId === 'tbd' || !f.awayTeamId || f.awayTeamId === 'tbd') return;
      playedMatchesCount++;
      const h = ensureFull(f.homeTeamId);
      const a = ensureFull(f.awayTeamId);
      h.played++;
      a.played++;
      h.goalsFor += f.homeScore;
      h.goalsAgainst += f.awayScore;
      a.goalsFor += f.awayScore;
      a.goalsAgainst += f.homeScore;
      if (f.homeScore > f.awayScore) {
        h.won++;
        h.points += 3;
        a.lost++;
      } else if (f.awayScore > f.homeScore) {
        a.won++;
        a.points += 3;
        h.lost++;
      } else {
        h.drawn++;
        a.drawn++;
        h.points += 1;
        a.points += 1;
      }
    });

    const teamIds =
      standingsD.length > 0
        ? Array.from(new Set(standingsD.map((s) => s.teamId)))
        : clubs.filter((c) => c.division === 'D').map((c) => c.id);

    const rows = teamIds
      .map((teamId) => {
        const club = clubMap.get(teamId);
        if (!club) return null;
        const stFallback = standingsD.find((s) => s.teamId === teamId);
        const fStat = fullStats.get(teamId);
        const camp = campaignMap.get(teamId);

        const played = fStat ? fStat.played : stFallback?.played ?? camp?.played ?? 0;
        const won = fStat ? fStat.won : stFallback?.won ?? camp?.won ?? 0;
        const drawn = fStat ? fStat.drawn : stFallback?.drawn ?? 0;
        const lost = fStat ? fStat.lost : stFallback?.lost ?? 0;
        const goalsFor = fStat ? fStat.goalsFor : stFallback?.goalsFor ?? camp?.goalsFor ?? 0;
        const goalsAgainst = fStat ? fStat.goalsAgainst : stFallback?.goalsAgainst ?? 0;
        const goalDifference = goalsFor - goalsAgainst;
        const points = fStat ? fStat.points : stFallback?.points ?? camp?.points ?? 0;
        const efficiency = played > 0 ? (points / (played * 3)) * 100 : 0;

        const grpInfo = groupPosByTeam.get(teamId);
        const ufCfg = getEstadualConfigByUf(club.state);
        const koStage = stageRank.get(teamId);
        const statusLabel = koStage
          ? koStage.label
          : grpInfo && grpInfo.groupPos <= 4
          ? `G-4 (${grpInfo.group.replace('Grupo ', '')})`
          : '1ª Fase';
        const statusTone = koStage
          ? koStage.tone
          : grpInfo && grpInfo.groupPos <= 4
          ? 'emerald'
          : 'slate';

        return {
          club,
          group: grpInfo?.group || 'Série D',
          groupShort: (grpInfo?.group || 'Série D').replace('Grupo ', ''),
          groupPos: grpInfo?.groupPos ?? 6,
          region: ufCfg?.region || ('Sudeste' as BrazilianMacroRegion),
          played,
          won,
          drawn,
          lost,
          goalsFor,
          goalsAgainst,
          goalDifference,
          points,
          efficiency,
          stageRank: koStage?.rank ?? (grpInfo && grpInfo.groupPos <= 4 ? 2 : 1),
          statusLabel,
          statusTone,
        };
      })
      .filter((r): r is NonNullable<typeof r> => Boolean(r));

    rows.sort((a, b) => {
      if (overallSortBy === 'efficiency') {
        if (Math.abs(b.efficiency - a.efficiency) > 0.01) return b.efficiency - a.efficiency;
      }
      if (b.points !== a.points) return b.points - a.points;
      if (b.won !== a.won) return b.won - a.won;
      if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
      if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
      if (b.club.reputation !== a.club.reputation) return b.club.reputation - a.club.reputation;
      return a.club.name.localeCompare(b.club.name);
    });

    return {
      rows,
      playedMatchesCount,
    };
  }, [activeTab, clubs, fixturesD, standingsD, overallSortBy]);

  // Ranking Geral Consolidado dos 27 Campeonatos Estaduais do Brasil
  const estaduaisOverallRanking = useMemo(() => {
    if (activeTab !== 'overall_ranking') {
      return {
        rows: [],
        playedMatchesCount: 0,
        definedChampionsCount: 0,
        totalSerieDSpots: 0,
      };
    }
    const clubMap = new Map(clubs.map((c) => [c.id, c]));
    const allEstSummary = resolveAllEstaduaisFinalClassifications(
      fixturesEstadual,
      standingsEstadual,
      clubs,
      liveEstadualMeritCtx
    );

    const serieDQualifiedSet = new Set(allEstSummary.allSerieDQualifiedIds);
    const cdbQualifiedSet = new Set(allEstSummary.allCopaBrasilQualifiedIds);
    const cneQualifiedSet = new Set(allEstSummary.allCopaNordesteQualifiedIds);
    const cvQualifiedSet = new Set(allEstSummary.allCopaVerdeQualifiedIds);

    const championStateByClubId = new Map<string, string>();
    const runnerUpStateByClubId = new Map<string, string>();
    let definedChampionsCount = 0;

    ESTADUAIS_2026_CONFIG.forEach((cfg) => {
      const st = allEstSummary.byUf[cfg.uf];
      // Check if the state championship actually finished its final fixture
      const finalPlayed = fixturesEstadual.some(
        (f) =>
          f.played &&
          (f.id.startsWith(`est_final_${cfg.key}`) || f.id.startsWith(`est_${cfg.key}_final`))
      );
      if (finalPlayed && st?.championId) {
        definedChampionsCount++;
        championStateByClubId.set(st.championId, cfg.shortName);
        if (st.runnerUpId) runnerUpStateByClubId.set(st.runnerUpId, cfg.shortName);
      }
    });

    // Aggregate all played Estadual fixtures (1ª fase + mata-mata) per club
    const fullStats = new Map<
      string,
      { played: number; won: number; drawn: number; lost: number; goalsFor: number; goalsAgainst: number; points: number }
    >();
    const ensureFull = (id: string) => {
      let row = fullStats.get(id);
      if (!row) {
        row = { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 };
        fullStats.set(id, row);
      }
      return row;
    };

    let playedMatchesCount = 0;
    fixturesEstadual.forEach((f) => {
      if (!f.played || f.homeScore === null || f.awayScore === null) return;
      if (!f.homeTeamId || f.homeTeamId === 'tbd' || !f.awayTeamId || f.awayTeamId === 'tbd') return;
      playedMatchesCount++;
      const h = ensureFull(f.homeTeamId);
      const a = ensureFull(f.awayTeamId);
      h.played++;
      a.played++;
      h.goalsFor += f.homeScore;
      h.goalsAgainst += f.awayScore;
      a.goalsFor += f.awayScore;
      a.goalsAgainst += f.homeScore;
      if (f.homeScore > f.awayScore) {
        h.won++;
        h.points += 3;
        a.lost++;
      } else if (f.awayScore > f.homeScore) {
        a.won++;
        a.points += 3;
        h.lost++;
      } else {
        h.drawn++;
        a.drawn++;
        h.points += 1;
        a.points += 1;
      }
    });

    const standingByTeam = new Map<string, Standing>();
    standingsEstadual.forEach((st) => {
      if (!standingByTeam.has(st.teamId)) standingByTeam.set(st.teamId, st);
    });

    const rows = Array.from(standingByTeam.entries())
      .map(([teamId, st]) => {
        const club = clubMap.get(teamId);
        if (!club) return null;
        const cfg = getEstadualConfigByName(st.group) || getEstadualConfigByUf(club.state);
        const fStat = fullStats.get(teamId);

        const played = fStat ? fStat.played : st.played;
        const won = fStat ? fStat.won : st.won;
        const drawn = fStat ? fStat.drawn : st.drawn;
        const lost = fStat ? fStat.lost : st.lost;
        const goalsFor = fStat ? fStat.goalsFor : st.goalsFor;
        const goalsAgainst = fStat ? fStat.goalsAgainst : st.goalsAgainst;
        const goalDifference = goalsFor - goalsAgainst;
        const points = fStat ? fStat.points : st.points;
        const efficiency = played > 0 ? (points / (played * 3)) * 100 : 0;

        return {
          club,
          estadualName: cfg?.shortName || st.group || club.state,
          uf: cfg?.uf || club.state,
          region: cfg?.region || ('Sudeste' as BrazilianMacroRegion),
          played,
          won,
          drawn,
          lost,
          goalsFor,
          goalsAgainst,
          goalDifference,
          points,
          efficiency,
          isChampion: championStateByClubId.has(teamId),
          isRunnerUp: runnerUpStateByClubId.has(teamId),
          isSerieDQualified: serieDQualifiedSet.has(teamId),
          isCopaBrasil: cdbQualifiedSet.has(teamId),
          isNordeste: cneQualifiedSet.has(teamId),
          isCopaVerde: cvQualifiedSet.has(teamId),
        };
      })
      .filter((r): r is NonNullable<typeof r> => Boolean(r));

    rows.sort((a, b) => {
      if (overallSortBy === 'efficiency') {
        if (Math.abs(b.efficiency - a.efficiency) > 0.01) return b.efficiency - a.efficiency;
        if (b.points !== a.points) return b.points - a.points;
      } else {
        if (b.points !== a.points) return b.points - a.points;
        if (Math.abs(b.efficiency - a.efficiency) > 0.01) return b.efficiency - a.efficiency;
      }
      if (b.won !== a.won) return b.won - a.won;
      if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
      if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
      if (b.club.reputation !== a.club.reputation) return b.club.reputation - a.club.reputation;
      return a.club.name.localeCompare(b.club.name);
    });

    return {
      rows,
      playedMatchesCount,
      definedChampionsCount,
      totalSerieDSpots: ESTADUAIS_2026_CONFIG.reduce((sum, cfg) => sum + cfg.serieDSpots, 0),
    };
  }, [activeTab, clubs, fixturesEstadual, standingsEstadual, overallSortBy, liveEstadualMeritCtx]);

  const orderedEstadualConfigs = useMemo(() => {
    const presentGroups = new Set(Object.keys(groupedStandings));
    const available = ESTADUAIS_2026_CONFIG.filter(
      (cfg) => presentGroups.size === 0 || presentGroups.has(cfg.name)
    );
    if (estadualMacroRegion === 'ALL') return available;
    return available.filter((cfg) => cfg.region === estadualMacroRegion);
  }, [groupedStandings, estadualMacroRegion]);

  const formatCompactPrize = (val: number) => {
    if (val >= 1_000_000) {
      return `R$ ${(val / 1_000_000).toFixed(val % 1_000_000 === 0 ? 0 : 1).replace('.', ',')} mi`;
    }
    return `R$ ${Math.round(val / 1_000).toLocaleString('pt-BR')} mil`;
  };

  const renderEstadualSelectorBar = (onAfterSelect?: () => void) => {
    if (selectedComp !== 'estadual') return null;
    const regionPills: Array<{ id: 'ALL' | BrazilianMacroRegion; label: string; count: number }> = [
      { id: 'ALL', label: 'Todos', count: ESTADUAIS_2026_CONFIG.length },
      {
        id: 'Sudeste',
        label: 'Sudeste',
        count: ESTADUAIS_2026_CONFIG.filter((c) => c.region === 'Sudeste').length,
      },
      {
        id: 'Sul',
        label: 'Sul',
        count: ESTADUAIS_2026_CONFIG.filter((c) => c.region === 'Sul').length,
      },
      {
        id: 'Nordeste',
        label: 'Nordeste',
        count: ESTADUAIS_2026_CONFIG.filter((c) => c.region === 'Nordeste').length,
      },
      {
        id: 'Centro-Oeste',
        label: 'Centro-Oeste',
        count: ESTADUAIS_2026_CONFIG.filter((c) => c.region === 'Centro-Oeste').length,
      },
      {
        id: 'Norte',
        label: 'Norte',
        count: ESTADUAIS_2026_CONFIG.filter((c) => c.region === 'Norte').length,
      },
    ];

    const currentEstadualCfg =
      ESTADUAIS_2026_CONFIG.find((c) => c.name === activeEstadualGroup) ||
      ESTADUAIS_2026_CONFIG[0];

    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Estadual:
            </span>
            <span className="text-xs font-black text-emerald-300 truncate">
              {currentEstadualCfg?.shortName || activeEstadualGroup}
            </span>
            {currentEstadualCfg && (
              <span className="text-[11px] font-mono text-slate-400">
                ({currentEstadualCfg.uf} · {currentEstadualCfg.region})
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowEstadualSelector((prev) => !prev);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-slate-200 transition-colors cursor-pointer shrink-0"
          >
            <span>{showEstadualSelector ? 'Ocultar estaduais' : 'Trocar Estadual (27)'}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                showEstadualSelector ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>

        {showEstadualSelector && (
          <div className="pt-2.5 border-t border-slate-800 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {regionPills.map((rp) => {
                  const active = estadualMacroRegion === rp.id;
                  return (
                    <button
                      key={rp.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setEstadualMacroRegion(rp.id);
                        const nextList =
                          rp.id === 'ALL'
                            ? ESTADUAIS_2026_CONFIG
                            : ESTADUAIS_2026_CONFIG.filter((c) => c.region === rp.id);
                        if (
                          nextList.length > 0 &&
                          !nextList.some((c) => c.name === activeEstadualGroup)
                        ) {
                          setSelectedEstadualGroup(nextList[0].name);
                          onAfterSelect?.();
                        }
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        active
                          ? 'bg-emerald-400 text-slate-950 font-black'
                          : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      <span>{rp.label}</span>{' '}
                      <span className="font-mono tabular-nums opacity-75">({rp.count})</span>
                    </button>
                  );
                })}
              </div>
              <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                27 Estaduais Oficiais · Série D, Copa do Brasil, Nordestão & Copa Verde
              </span>
            </div>

            <ScrollableTabStrip
              activeKey={activeEstadualGroup}
              ariaLabel="Campeonatos Estaduais"
              innerClassName="flex items-center gap-1.5"
            >
              {orderedEstadualConfigs.map((cfg) => {
                const clubCountInGrp = groupedStandings[cfg.name]?.length || cfg.clubsCount;
                const isSelected = activeEstadualGroup === cfg.name;
                const isUserState = userEstadualGroup === cfg.name;
                return (
                  <button
                    key={cfg.uf}
                    type="button"
                    data-tab-active={isSelected ? 'true' : undefined}
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedEstadualGroup(cfg.name);
                      setShowEstadualSelector(false);
                      onAfterSelect?.();
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-emerald-400 text-slate-950 font-black'
                        : isUserState
                        ? 'bg-slate-950 text-sky-300 border border-sky-500/40 hover:bg-slate-800'
                        : 'bg-slate-950 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
                    }`}
                  >
                    <span>{cfg.shortName}</span>
                    <span className="font-mono tabular-nums opacity-75 text-[11px]">
                      ({clubCountInGrp})
                    </span>
                  </button>
                );
              })}
            </ScrollableTabStrip>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Compact 1-Line Competition Picker + Expandable Full League Explorer */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-3.5 space-y-3">
        {/* Always-Visible Clean 1-Row Selector */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
            <div className="shrink-0">
              <CompetitionCrest
                meta={compMeta}
                size="sm"
              />
            </div>

            <select
              value={activeFolder}
              onChange={(e) => {
                soundEngine.playClick();
                const folderId = e.target.value;
                const folder = getLeagueFolderById(folderId);
                setActiveContinent(folder.continentId);
                setActiveFolder(folder.id);
                setFolderSearch('');
                if (!folder.competitions.includes(selectedComp)) {
                  const nextComp = folder.competitions[0];
                  setSelectedComp(nextComp);
                  setTotwRound(null);
                  setSelectedBracketPhase('ALL');
                  setActiveTab(isPureKnockoutComp(nextComp) ? 'bracket' : 'table');
                }
              }}
              aria-label="Selecionar país ou região"
              className="bg-[#090b0f] border border-white/[0.08] hover:border-white/20 rounded-xl px-3 py-2 text-xs font-bold text-slate-200 focus:outline-none focus:border-[#7ee259] cursor-pointer max-w-[190px] truncate"
            >
              {ORDERED_LEAGUE_FOLDERS.map((folder) => (
                <option key={folder.id} value={folder.id}>
                  {folder.flag} {folder.name}
                </option>
              ))}
            </select>

            <select
              value={selectedComp}
              onChange={(e) => {
                soundEngine.playClick();
                const cKey = e.target.value as CompetitionType;
                const meta = COMPETITIONS_CATALOG[cKey];
                setSelectedComp(cKey);
                setTotwRound(null);
                setSelectedBracketPhase('ALL');
                if (isPureKnockoutComp(cKey) && activeTab === 'table') {
                  setActiveTab('bracket');
                } else if (
                  activeTab === 'bracket' &&
                  !meta.isCup &&
                  cKey !== 'eng_championship' &&
                  cKey !== 'eng_league_two' &&
                  cKey !== 'eng_league_one' &&
                  cKey !== 'ger_bundesliga' &&
                  cKey !== 'ger_bundesliga2' &&
                  cKey !== 'por_primeira' &&
                  cKey !== 'por_liga2' &&
                  cKey !== 'ned_eredivisie' &&
                  cKey !== 'ned_eerste' &&
                  cKey !== 'bel_challenger_pro' &&
                  cKey !== 'fra_ligue1' &&
                  cKey !== 'fra_ligue2' &&
                  cKey !== 'esp_laliga2' &&
                  cKey !== 'ita_serie_b' &&
                  cKey !== 'serie_b' &&
                  cKey !== 'serie_c' &&
                  cKey !== 'usa_mls' &&
                  cKey !== 'sud_premier' &&
                  cKey !== 'nzl_national'
                ) {
                  setActiveTab('table');
                } else if (
                  !isPureKnockoutComp(cKey) &&
                  isPureKnockoutComp(selectedComp) &&
                  activeTab === 'bracket'
                ) {
                  setActiveTab('table');
                }
              }}
              aria-label="Selecionar competição"
              className="bg-[#090b0f] border border-white/[0.08] hover:border-white/20 rounded-xl px-3 py-2 text-xs font-black text-white focus:outline-none focus:border-[#7ee259] cursor-pointer flex-1 min-w-[180px] sm:max-w-[280px] truncate"
            >
              {activeFolderEntry.competitions.map((cKey) => {
                const meta = COMPETITIONS_CATALOG[cKey];
                return (
                  <option key={cKey} value={cKey}>
                    {meta.shortName} ({meta.officialClubsCount})
                  </option>
                );
              })}
            </select>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden sm:inline text-[11px] text-slate-400 font-mono tabular-nums">
              {playedInSelectedComp}/{currentFixtures.length} jogos
            </span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowFolderExplorer((prev) => !prev);
              }}
              aria-expanded={showFolderExplorer}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                showFolderExplorer
                  ? 'bg-white/[0.1] border-white/20 text-white'
                  : 'bg-[#090b0f] border-white/[0.08] text-slate-300 hover:text-white hover:border-white/15'
              }`}
            >
              <FolderOpen className="w-3.5 h-3.5 text-[#7ee259]" />
              <span>Explorar ligas</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  showFolderExplorer ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>
        </div>

        {/* On-Demand Full Continent & Country Folder Explorer */}
        {showFolderExplorer && (
          <div className="pt-3 border-t border-white/[0.07] space-y-3.5">
        {/* Header Row: Title + Quick Search + Expand Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <FolderOpen className="w-4 h-4 text-sky-400 shrink-0" />
            <span className="text-xs font-black text-white uppercase tracking-wider">
              Pastas por Continente
            </span>
            <span className="text-[11px] text-slate-400 hidden sm:inline">
              · Ligas Continentais primeiro · Continentes & Países de A a Z
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={folderSearch}
                onChange={(e) => setFolderSearch(e.target.value)}
                placeholder="Buscar continente, país ou liga..."
                className="w-48 sm:w-56 bg-slate-900 border border-slate-700/80 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>

            {((activeContinent !== 'CONTINENTAIS' && activeContinent !== 'MUNDIAIS') || Boolean(searchMatchedFolders)) && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setIsFolderGridExpanded((prev) => !prev);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isFolderGridExpanded
                    ? 'bg-sky-500/20 text-sky-300 border-sky-400/50'
                    : 'bg-slate-900 text-slate-300 hover:text-white border-slate-800'
                }`}
              >
                {isFolderGridExpanded ? 'Compactar Países' : 'Expandir Países'}
              </button>
            )}
          </div>
        </div>

        {/* Level 1: Continent Folders Row (Ligas Continentais FIRST, then Continents A–Z) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-thin scrollbar-thumb-sky-500/50 scrollbar-track-slate-950/80">
          {ORDERED_CONTINENT_FOLDERS.map((continent) => {
            const isActive = !searchMatchedFolders && activeContinent === continent.id;
            const isCont = Boolean(continent.isContinental);
            return (
              <button
                key={continent.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setFolderSearch('');
                  setActiveContinent(continent.id);
                  const currentCountryInContinent = continent.countries.find(
                    (c) => c.id === activeFolder
                  );
                  const targetCountry = currentCountryInContinent || continent.countries[0];
                  if (targetCountry) {
                    setActiveFolder(targetCountry.id);
                    if (!targetCountry.competitions.includes(selectedComp)) {
                      const nextComp = targetCountry.competitions[0];
                      setSelectedComp(nextComp);
                      setTotwRound(null);
                      setSelectedBracketPhase('ALL');
                      setActiveTab(isPureKnockoutComp(nextComp) ? 'bracket' : 'table');
                    }
                  }
                }}
                className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                  isActive
                    ? isCont
                      ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-lg shadow-amber-500/20 font-black'
                      : 'bg-sky-400 text-slate-950 border-sky-300 shadow-lg shadow-sky-500/20 font-black'
                    : isCont
                      ? 'bg-amber-500/10 text-amber-200 hover:bg-amber-500/20 border-amber-500/35'
                      : 'bg-slate-900/90 text-slate-200 hover:text-white hover:bg-slate-800 border-slate-800'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  {isActive ? (
                    <FolderOpen className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <Folder
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isCont ? 'text-amber-300' : 'text-slate-400'
                      }`}
                    />
                  )}
                  <span className="text-sm shrink-0">{continent.flag}</span>
                  <span>{continent.name}</span>
                </span>
                <span
                  className={`font-mono text-[10px] px-1.5 py-0.5 rounded-md shrink-0 tabular-nums ${
                    isActive
                      ? 'bg-slate-950/20 text-slate-950 font-black'
                      : isCont
                        ? 'bg-amber-500/20 text-amber-200'
                        : 'bg-slate-950 text-slate-400'
                  }`}
                >
                  {isCont ? continent.competitions.length : `${continent.countries.length}p`}
                </span>
              </button>
            );
          })}
        </div>

        {/* Level 2: Country Folders inside selected Continent (A–Z) OR Search Results */}
        {((activeContinent !== 'CONTINENTAIS' && activeContinent !== 'MUNDIAIS') || Boolean(searchMatchedFolders)) && (
          <div className="space-y-2 pt-2 border-t border-slate-800/70">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[11px]">
                <span className="font-black text-sky-300 flex items-center gap-1.5">
                  <span>{searchMatchedFolders ? '🔎' : activeContinentGroup.flag}</span>
                  <span>
                    {searchMatchedFolders
                      ? `Resultados da busca (${visibleCountryFolders.length})`
                      : `Pasta ${activeContinentGroup.name} · Países (A–Z)`}
                  </span>
                </span>
                {!searchMatchedFolders && (
                  <span className="text-slate-500 hidden md:inline">
                    · {activeContinentGroup.subtitle}
                  </span>
                )}
              </div>

              {!isFolderGridExpanded && visibleCountryFolders.length > 0 && (
                <div className="hidden sm:flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      foldersBarScrollRef.current?.scrollBy({ left: -280, behavior: 'smooth' });
                    }}
                    className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 cursor-pointer transition-colors"
                    title="Rolar países para a esquerda"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      foldersBarScrollRef.current?.scrollBy({ left: 280, behavior: 'smooth' });
                    }}
                    className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 cursor-pointer transition-colors"
                    title="Rolar países para a direita"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {visibleCountryFolders.length > 0 ? (
              <div
                ref={foldersBarScrollRef}
                className={
                  isFolderGridExpanded
                    ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 max-h-56 overflow-y-auto pr-1'
                    : 'flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-thin scrollbar-thumb-sky-500/50 scrollbar-track-slate-950/80 hover:scrollbar-thumb-sky-400'
                }
              >
                {visibleCountryFolders.map((folder) => {
                  const isActive = activeFolder === folder.id;
                  const isCont = Boolean(folder.isContinental);
                  return (
                    <button
                      key={folder.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setActiveContinent(folder.continentId);
                        setActiveFolder(folder.id);
                        if (!folder.competitions.includes(selectedComp)) {
                          const nextComp = folder.competitions[0];
                          setSelectedComp(nextComp);
                          setTotwRound(null);
                          setSelectedBracketPhase('ALL');
                          setActiveTab(isPureKnockoutComp(nextComp) ? 'bracket' : 'table');
                        }
                      }}
                      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                        isActive
                          ? isCont
                            ? 'bg-amber-500/20 text-amber-200 border-amber-400/70 shadow-md shadow-amber-500/15 font-black'
                            : 'bg-sky-500/20 text-sky-100 border-sky-400/70 shadow-md shadow-sky-500/15 font-black'
                          : isCont
                            ? 'bg-amber-500/10 text-amber-200/90 hover:bg-amber-500/15 border-amber-500/35'
                            : 'bg-slate-900/90 text-slate-300 hover:text-white hover:bg-slate-800 border-slate-800'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 min-w-0">
                        {isActive ? (
                          <FolderOpen
                            className={`w-3.5 h-3.5 shrink-0 ${
                              isCont ? 'text-amber-300' : 'text-sky-400'
                            }`}
                          />
                        ) : (
                          <Folder
                            className={`w-3.5 h-3.5 shrink-0 ${
                              isCont ? 'text-amber-400/80' : 'text-slate-500'
                            }`}
                          />
                        )}
                        <span className="text-sm shrink-0">{folder.flag}</span>
                        <span className="truncate">{folder.name}</span>
                      </span>
                      <span
                        className={`font-mono text-[10px] px-1.5 py-0.5 rounded-md shrink-0 tabular-nums ${
                          isActive
                            ? isCont
                              ? 'bg-amber-400 text-slate-950 font-black'
                              : 'bg-sky-400 text-slate-950 font-black'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {folder.competitions.length}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="py-2.5 px-2 text-xs text-slate-400 flex items-center justify-between">
                <span>Nenhuma pasta encontrada para &ldquo;{folderSearch}&rdquo;.</span>
                <button
                  type="button"
                  onClick={() => setFolderSearch('')}
                  className="text-sky-400 hover:text-sky-300 font-semibold cursor-pointer"
                >
                  Limpar busca
                </button>
              </div>
            )}
          </div>
        )}

        {/* Active Folder Drawer: Metadata + Sub-filters + Actions + Competition Buttons */}
        <div className="space-y-3 pt-1 border-t border-slate-800/70">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {activeFolder === 'CONTINENTAIS' && (
                <>
                  <span className="text-[11px] font-bold text-amber-300 mr-1">
                    🌍 Ligas Continentais:
                  </span>
                  {(
                    [
                      { id: 'ALL' as const, label: 'Todas (17)' },
                      { id: 'CONMEBOL' as const, label: 'CONMEBOL (3)' },
                      { id: 'UEFA' as const, label: 'UEFA (4)' },
                      { id: 'MUNDIAL' as const, label: 'CONCACAF, AFC, CAF, OFC & Mundiais (10)' },
                    ] as const
                  ).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setContinentalSubCategory(sub.id);
                        if (sub.id === 'CONMEBOL') {
                          setSelectedComp('libertadores');
                          setActiveTab('table');
                        } else if (sub.id === 'UEFA') {
                          setSelectedComp('champions_league');
                          setActiveTab('table');
                        } else if (sub.id === 'MUNDIAL') {
                          setSelectedComp('super_mundial_clubes');
                          setActiveTab('table');
                        }
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        continentalSubCategory === sub.id
                          ? 'bg-amber-500/20 text-amber-200 border border-amber-400/50 font-black'
                          : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800/80'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </>
              )}

              {activeFolder === 'BRASIL' && (
                <>
                  <span className="text-[11px] font-bold text-emerald-300 mr-1">🇧🇷 Brasil:</span>
                  {(
                    [
                      { id: 'ALL' as const, label: 'Todas do Brasil (9)' },
                      { id: 'SERIES' as const, label: 'Séries CBF (A, B, C, D)' },
                      { id: 'COPAS' as const, label: 'Copas Nacionais (2)' },
                      { id: 'REGIONAIS' as const, label: 'Copas Regionais (2)' },
                      { id: 'ESTADUAIS' as const, label: 'Estaduais (27 UFs)' },
                    ] as const
                  ).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setBrazilSubCategory(sub.id);
                        if (sub.id === 'ESTADUAIS') {
                          setSelectedComp('estadual');
                        } else if (
                          sub.id === 'SERIES' &&
                          !['serie_a', 'serie_b', 'serie_c', 'serie_d'].includes(selectedComp)
                        ) {
                          setSelectedComp('serie_a');
                        } else if (
                          sub.id === 'COPAS' &&
                          !['copa_brasil', 'supercopa_brasil'].includes(selectedComp)
                        ) {
                          setSelectedComp('copa_brasil');
                          setActiveTab('bracket');
                        } else if (
                          sub.id === 'REGIONAIS' &&
                          !['copa_nordeste', 'copa_verde'].includes(selectedComp)
                        ) {
                          setSelectedComp('copa_nordeste');
                        }
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        brazilSubCategory === sub.id
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-black'
                          : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800/80'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </>
              )}

              {activeFolder !== 'CONTINENTAIS' && activeFolder !== 'BRASIL' && (
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-black text-white flex items-center gap-1.5">
                    <span>{activeFolderEntry.flag}</span>
                    <span>Pasta {activeFolderEntry.name}</span>
                  </span>
                  <span className="text-slate-400 hidden md:inline">
                    · {activeFolderEntry.description}
                  </span>
                </div>
              )}
            </div>

            {/* Folder Actions (Calibrate / Progress Counter) */}
            <div className="flex flex-wrap items-center gap-2">
              {onCalibrateWorldLeague && activeFolderEntry.regionTag === 'MUNDO' && (
                <button
                  type="button"
                  disabled={Boolean(calibratingWlLeagueId)}
                  onClick={() => {
                    soundEngine.playClick();
                    onCalibrateWorldLeague('ALL');
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-50 border border-amber-500/40 text-amber-300 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${
                      calibratingWlLeagueId === 'ALL' ? 'animate-spin' : ''
                    }`}
                  />
                  <span>
                    {calibratingWlLeagueId === 'ALL'
                      ? 'Atualizando Ligas (IA 2026)...'
                      : 'Atualizar Ligas Internacionais (IA)'}
                  </span>
                </button>
              )}

              {onCalibrateEuropeLeague && activeFolderEntry.regionTag === 'EUROPA' && (
                <button
                  type="button"
                  disabled={Boolean(calibratingEuLeagueId)}
                  onClick={() => {
                    soundEngine.playClick();
                    onCalibrateEuropeLeague('ALL');
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 disabled:opacity-50 border border-indigo-500/40 text-indigo-300 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${
                      calibratingEuLeagueId === 'ALL' ? 'animate-spin' : ''
                    }`}
                  />
                  <span>
                    {calibratingEuLeagueId === 'ALL'
                      ? 'Atualizando Ligas Europeias (IA)...'
                      : 'Atualizar Ligas Europeias (IA)'}
                  </span>
                </button>
              )}

              {onCalibrateSouthAmericaLeague && activeFolderEntry.regionTag === 'AMERICA_SUL' && (
                <button
                  type="button"
                  disabled={Boolean(calibratingSaLeagueId)}
                  onClick={() => {
                    soundEngine.playClick();
                    onCalibrateSouthAmericaLeague('ALL');
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 disabled:opacity-50 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${
                      calibratingSaLeagueId === 'ALL' ? 'animate-spin' : ''
                    }`}
                  />
                  <span>
                    {calibratingSaLeagueId === 'ALL'
                      ? 'Calibrando Ligas Sul-Americanas...'
                      : 'Calibrar Ligas Sul-Americanas (IA)'}
                  </span>
                </button>
              )}

              <span className="text-[11px] text-slate-400 font-mono tabular-nums whitespace-nowrap">
                {playedInSelectedComp}/{currentFixtures.length} jogos
              </span>
            </div>
          </div>

          {/* Competitions inside Active Folder */}
          <ScrollableTabStrip
            activeKey={selectedComp}
            ariaLabel={`Competições na pasta ${activeFolderEntry.name}`}
            innerClassName="flex items-center gap-2"
          >
            {(() => {
              let compsToShow: CompetitionType[] = activeFolderEntry.competitions;
              if (activeFolder === 'CONTINENTAIS') {
                if (continentalSubCategory === 'CONMEBOL') {
                  compsToShow = ['libertadores', 'sulamericana', 'recopa_sulamericana'];
                } else if (continentalSubCategory === 'UEFA') {
                  compsToShow = [
                    'champions_league',
                    'europa_league',
                    'conference_league',
                    'uefa_supercup',
                  ];
                } else if (continentalSubCategory === 'MUNDIAL') {
                  compsToShow = [
                    'concacaf_champions',
                    'afc_champions',
                    'afc_champions_2',
                    'caf_champions',
                    'caf_confederation',
                    'ofc_champions',
                    'leagues_cup',
                    'copa_internacional',
                    'super_mundial_clubes',
                    'intercontinental',
                  ];
                }
              } else if (activeFolder === 'BRASIL') {
                if (brazilSubCategory === 'SERIES') {
                  compsToShow = ['serie_a', 'serie_b', 'serie_c', 'serie_d'];
                } else if (brazilSubCategory === 'COPAS') {
                  compsToShow = ['copa_brasil', 'supercopa_brasil'];
                } else if (brazilSubCategory === 'REGIONAIS') {
                  compsToShow = ['copa_nordeste', 'copa_verde'];
                } else if (brazilSubCategory === 'ESTADUAIS') {
                  compsToShow = ['estadual'];
                }
              }

              return compsToShow.map((cKey) => {
                const meta = COMPETITIONS_CATALOG[cKey];
                const isSelected = selectedComp === cKey;
                return (
                  <button
                    key={cKey}
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedComp(cKey);
                      setTotwRound(null);
                      setSelectedBracketPhase('ALL');
                      if (isPureKnockoutComp(cKey) && activeTab === 'table') {
                        setActiveTab('bracket');
                      } else if (
                        activeTab === 'bracket' &&
                        !meta.isCup &&
                        cKey !== 'eng_championship' &&
                        cKey !== 'eng_league_two' &&
                        cKey !== 'eng_league_one' &&
                        cKey !== 'ger_bundesliga' &&
                        cKey !== 'ger_bundesliga2' &&
                        cKey !== 'por_primeira' &&
                        cKey !== 'por_liga2' &&
                        cKey !== 'ned_eredivisie' &&
                        cKey !== 'ned_eerste' &&
                        cKey !== 'bel_challenger_pro' &&
                        cKey !== 'fra_ligue1' &&
                        cKey !== 'fra_ligue2' &&
                        cKey !== 'esp_laliga2' &&
                        cKey !== 'ita_serie_b' &&
                        cKey !== 'serie_b' &&
                        cKey !== 'serie_c' &&
                        cKey !== 'usa_mls' &&
                        cKey !== 'sud_premier' &&
                        cKey !== 'nzl_national'
                      ) {
                        setActiveTab('table');
                      } else if (
                        !isPureKnockoutComp(cKey) &&
                        isPureKnockoutComp(selectedComp) &&
                        activeTab === 'bracket'
                      ) {
                        setActiveTab('table');
                      }
                    }}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
                    }`}
                  >
                    <span className="text-sm">{meta.badgeEmoji}</span>
                    <span>{meta.shortName}</span>
                    <span
                      className={`font-mono tabular-nums text-[10px] ${
                        isSelected ? 'text-slate-900/80' : 'text-slate-500'
                      }`}
                    >
                      {meta.officialClubsCount}
                    </span>
                  </button>
                );
              });
            })()}
          </ScrollableTabStrip>
        </div>
          </div>
        )}

        {(wlAiFeedback || saAiFeedback || euAiFeedback) && (
          <div className="px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-emerald-300 flex flex-wrap items-center justify-between gap-2">
            <span>{wlAiFeedback || euAiFeedback || saAiFeedback}</span>
          </div>
        )}

        {oct2026SyncFeedback && (
          <div className="px-3.5 py-2.5 rounded-xl bg-sky-950/50 border border-sky-500/40 text-xs text-sky-100 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-400 shrink-0" />
                <span>{oct2026SyncFeedback}</span>
              </div>
              {onDismissOct2026Feedback && (
                <button
                  type="button"
                  onClick={onDismissOct2026Feedback}
                  className="text-slate-400 hover:text-white cursor-pointer shrink-0"
                  title="Fechar aviso"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            {oct2026GroundingSources.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-sky-500/20 text-[11px]">
                <span className="text-slate-400 font-semibold">Fontes {getCurrentRealWorldSyncPeriod().shortLabel}:</span>
                {oct2026GroundingSources.slice(0, 6).map((src, idx) => (
                  <a
                    key={`${src.uri}-${idx}`}
                    href={src.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-sky-300 hover:text-sky-200 transition-colors"
                  >
                    <span className="truncate max-w-[180px]">{src.title}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Competition Header Banner */}
      <div
        className="bg-slate-900 rounded-xl p-4 border relative overflow-hidden space-y-3"
        style={{
          borderColor: compMeta.primaryColor + '40',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <CompetitionCrest meta={compMeta} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400 font-mono tabular-nums">
                <span className="font-bold" style={{ color: compMeta.primaryColor }}>
                  {compMeta.category === 'world'
                    ? 'FIFA · Mundial de Clubes / Intercontinental'
                    : compMeta.category === 'world_continental'
                    ? selectedComp === 'afc_champions'
                      ? 'AFC · Liga dos Campeões da Ásia'
                      : selectedComp === 'afc_champions_2'
                      ? 'AFC · Liga dos Campeões Dois da Ásia'
                      : selectedComp === 'caf_champions'
                      ? 'CAF · Liga dos Campeões da África'
                      : selectedComp === 'caf_confederation'
                      ? 'CAF · Copa das Confederações da África'
                      : selectedComp === 'ofc_champions'
                      ? 'OFC · Liga dos Campeões da Oceania'
                      : selectedComp === 'leagues_cup'
                      ? 'CONCACAF · Leagues Cup (MLS × Liga MX)'
                      : selectedComp === 'concacaf_champions'
                      ? 'CONCACAF · Copa dos Campeões'
                      : 'FIFA · Champions Internacional (Norte, Ásia & África)'
                    : compMeta.category === 'world_league'
                    ? `${selectedWlMeta?.confederationCode || 'FIFA'} · ${selectedWlMeta?.country || 'Internacional'} (${selectedWlMeta?.macroRegionLabel || ''})`
                    : compMeta.category === 'uefa_continental'
                    ? 'UEFA · Competição Continental'
                    : compMeta.category === 'europe'
                    ? `${selectedEuMeta?.federation || 'UEFA'} · ${selectedEuMeta?.country || 'Europa'} (${selectedEuMeta?.tier || 1}ª Divisão)`
                    : compMeta.category === 'continental'
                    ? 'CONMEBOL'
                    : compMeta.category === 'south_america'
                    ? `${selectedSaMeta?.federation || 'CONMEBOL'} · ${selectedSaMeta?.country || 'América do Sul'}`
                    : compMeta.category === 'state'
                    ? 'Federações & Regionais'
                    : 'CBF'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Edição{' '}
                  {compMeta.category === 'europe' ||
                  compMeta.category === 'uefa_continental' ||
                  selectedComp === 'afc_champions' ||
                  selectedComp === 'afc_champions_2' ||
                  selectedComp === 'caf_champions' ||
                  selectedComp === 'caf_confederation' ||
                  selectedComp === 'ofc_champions' ||
                  (isWorldLeague(selectedComp) && isSplitYearWorldLeague(selectedComp)) ||
                  (isWorldCup(selectedComp) && SPLIT_YEAR_WORLD_CUP_IDS.includes(selectedComp))
                    ? `${formatEuropeanSeason(europeSeasonYear ?? seasonYear)} (${
                        selectedComp === 'rus_premier' || selectedComp === 'wl_cup_rus'
                          ? 'Jul–Mai'
                          : 'Ago–Mai'
                      })`
                    : `${saSeasonYear ?? seasonYear} (Jan–Dez)`}
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-black text-white leading-tight truncate">
                {compMeta.name}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowCompHeaderDetails((prev) => !prev);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-slate-300 transition-colors cursor-pointer shrink-0"
          >
            <span>{showCompHeaderDetails ? 'Ocultar detalhes' : 'Detalhes'}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                showCompHeaderDetails ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>

        {showCompHeaderDetails && (
          <div className="pt-2 border-t border-slate-800 text-xs text-slate-300 space-y-1">
            <div className="text-[11px] font-mono text-slate-400">
              {compMeta.formatSummary}
            </div>
            <p className="max-w-3xl leading-relaxed">{compMeta.description}</p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
            {onSyncCompetitionOct2026Squads &&
              (selectedComp === 'serie_a' ||
                selectedComp === 'serie_b' ||
                selectedComp === 'serie_c' ||
                selectedComp === 'serie_d' ||
                Boolean(selectedSaMeta || selectedEuMeta || selectedWlMeta)) && (
                <button
                  type="button"
                  disabled={Boolean(syncingOct2026Target)}
                  onClick={() => {
                    soundEngine.playClick();
                    onSyncCompetitionOct2026Squads(selectedComp);
                  }}
                  title={`Pesquisar com IA os elencos reais de ${getCurrentRealWorldSyncPeriod().fullLabel} de todos os clubes desta liga (até 30 jogadores por time)`}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-400/15 hover:bg-emerald-400/25 disabled:opacity-50 border border-emerald-400/40 text-emerald-300 text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${
                      syncingOct2026Target === `comp:${selectedComp}` ? 'animate-spin' : ''
                    }`}
                  />
                  <span>
                    {syncingOct2026Target === `comp:${selectedComp}`
                      ? `Pesquisando Elencos ${getCurrentRealWorldSyncPeriod().shortLabel}...`
                      : `Liga ${getCurrentRealWorldSyncPeriod().shortLabel} IA`}
                  </span>
                </button>
              )}

            {onOpenOct2026GlobalSyncModal && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onOpenOct2026GlobalSyncModal();
                }}
                title={`Abrir Central IA para atualizar os elencos de todos os clubes do jogo (${getCurrentRealWorldSyncPeriod().fullLabel})`}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-400/15 hover:bg-sky-400/25 border border-sky-400/40 text-sky-300 text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span>Todos os Times ({getCurrentRealWorldSyncPeriod().shortLabel})</span>
              </button>
            )}

            {selectedWlMeta && onCalibrateWorldLeague && (
              <button
                type="button"
                disabled={Boolean(calibratingWlLeagueId)}
                onClick={() => {
                  soundEngine.playClick();
                  onCalibrateWorldLeague(selectedWlMeta.id);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 disabled:opacity-50 border border-amber-400/40 text-amber-300 text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    calibratingWlLeagueId === selectedWlMeta.id ? 'animate-spin' : ''
                  }`}
                />
                <span>
                  {calibratingWlLeagueId === selectedWlMeta.id
                    ? 'Atualizando IA 2026...'
                    : 'Atualizar Liga com IA 2026'}
                </span>
              </button>
            )}

            {selectedEuMeta && onCalibrateEuropeLeague && (
              <button
                type="button"
                disabled={Boolean(calibratingEuLeagueId)}
                onClick={() => {
                  soundEngine.playClick();
                  onCalibrateEuropeLeague(selectedEuMeta.id);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-400/15 hover:bg-indigo-400/25 disabled:opacity-50 border border-indigo-400/40 text-indigo-300 text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    calibratingEuLeagueId === selectedEuMeta.id ? 'animate-spin' : ''
                  }`}
                />
                <span>
                  {calibratingEuLeagueId === selectedEuMeta.id
                    ? 'Atualizando IA 2026...'
                    : 'Atualizar Liga com IA 2026'}
                </span>
              </button>
            )}

            {selectedSaMeta && onCalibrateSouthAmericaLeague && (
              <button
                type="button"
                disabled={Boolean(calibratingSaLeagueId)}
                onClick={() => {
                  soundEngine.playClick();
                  onCalibrateSouthAmericaLeague(selectedSaMeta.id);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-400/15 hover:bg-sky-400/25 disabled:opacity-50 border border-sky-400/40 text-sky-300 text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    calibratingSaLeagueId === selectedSaMeta.id ? 'animate-spin' : ''
                  }`}
                />
                <span>
                  {calibratingSaLeagueId === selectedSaMeta.id
                    ? 'Calibrando com IA...'
                    : 'Calibrar Liga com IA'}
                </span>
              </button>
            )}

            {supportsCupDraw && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setIsDrawModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-300 text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {canGenerateActiveDraw && !isActiveCompDrawn
                    ? 'Gerar Sorteio'
                    : isActiveCompDrawn
                    ? 'Rever Sorteio Oficial'
                    : 'Sorteio ao Vivo'}
                </span>
              </button>
            )}

            {/* View Mode Tabs (Single Clean Scrollable Row) */}
            <div className="w-full overflow-x-auto bg-slate-950/80 p-1 rounded-xl border border-slate-800 flex items-center gap-1 flex-nowrap">
              {!isPureKnockoutComp(selectedComp) && (
                <button
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveTab('table');
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeTab === 'table'
                      ? 'bg-sky-400 text-slate-950 font-black shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Trophy className="w-3.5 h-3.5" />
                  <span>
                    {isUefaContinental(selectedComp)
                      ? 'Fase de Liga (36)'
                      : selectedComp === 'afc_champions' || selectedComp === 'afc_champions_2'
                      ? 'Conferências (Oeste & Leste)'
                      : compMeta.isCup
                      ? 'Grupos'
                      : 'Tabela'}
                  </span>
                </button>
              )}

              {(compMeta.isCup ||
                selectedComp === 'eng_championship' ||
                selectedComp === 'eng_league_two' ||
                selectedComp === 'eng_league_one' ||
                selectedComp === 'ger_bundesliga' ||
                selectedComp === 'ger_bundesliga2' ||
                selectedComp === 'por_primeira' ||
                selectedComp === 'por_liga2' ||
                selectedComp === 'ned_eredivisie' ||
                selectedComp === 'ned_eerste' ||
                selectedComp === 'bel_challenger_pro' ||
                selectedComp === 'fra_ligue1' ||
                selectedComp === 'fra_ligue2' ||
                selectedComp === 'esp_laliga2' ||
                selectedComp === 'ita_serie_b' ||
                selectedComp === 'serie_b' ||
                selectedComp === 'serie_c' ||
                selectedComp === 'usa_mls' ||
                selectedComp === 'sud_premier' ||
                selectedComp === 'nzl_national' ||
                selectedComp === 'liga_arg' ||
                selectedComp === 'liga_arg_2' ||
                selectedComp === 'liga_chi_2' ||
                selectedComp === 'liga_col' ||
                selectedComp === 'liga_col_2' ||
                selectedComp === 'liga_equ' ||
                selectedComp === 'liga_equ_2') && (
                <button
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveTab('bracket');
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeTab === 'bracket'
                      ? 'bg-sky-400 text-slate-950 font-black shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>
                    {selectedComp === 'eng_championship'
                      ? 'Playoffs (3º–8º)'
                      : selectedComp === 'ita_serie_b'
                      ? 'Playoffs & Playout'
                      : selectedComp === 'eng_league_two' || selectedComp === 'serie_c'
                      ? 'Playoffs (4º–7º)'
                      : selectedComp === 'eng_league_one' ||
                        selectedComp === 'esp_laliga2' ||
                        selectedComp === 'serie_b'
                      ? 'Playoffs (3º–6º)'
                      : selectedComp === 'ger_bundesliga' || selectedComp === 'ger_bundesliga2'
                      ? 'Playoff (16º × 3º)'
                      : selectedComp === 'por_primeira' || selectedComp === 'por_liga2'
                      ? 'Play-off (16º × 3º)'
                      : selectedComp === 'ned_eredivisie' || selectedComp === 'ned_eerste'
                      ? 'Nacompetitie (7 clubes)'
                      : selectedComp === 'bel_challenger_pro'
                      ? 'Promotion Play-offs (2º–5º)'
                      : selectedComp === 'fra_ligue1' || selectedComp === 'fra_ligue2'
                      ? 'Play-offs & Barrage'
                      : selectedComp === 'usa_mls'
                      ? 'Playoffs (MLS Cup)'
                      : selectedComp === 'sud_premier'
                      ? 'Mata-Mata (Oitavas–Final)'
                      : selectedComp === 'nzl_national'
                      ? 'Mata-Mata (Quartas–Final)'
                      : selectedComp === 'liga_arg'
                      ? 'Apertura & Clausura'
                      : selectedComp === 'liga_arg_2'
                      ? 'Final & Reducido'
                      : selectedComp === 'liga_chi_2'
                      ? 'Liguilla (2º–8º)'
                      : selectedComp === 'liga_col'
                      ? 'Quadrangulares & Finais'
                      : selectedComp === 'liga_col_2'
                      ? 'Torneo I/II & Gran Final'
                      : selectedComp === 'liga_equ'
                      ? 'Playoffs, Copa de la Liga & Permanência'
                      : selectedComp === 'liga_equ_2'
                      ? 'Hexagonais (Acesso & Permanência)'
                      : 'Mata-Mata'}
                  </span>
                </button>
              )}

              <button
                onClick={() => {
                  soundEngine.playClick();
                  if (selectedComp === 'estadual') {
                    setOverallRankingMode('estaduais');
                  } else if (selectedComp === 'serie_d') {
                    setOverallRankingMode('serie_d');
                  }
                  setActiveTab('overall_ranking');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === 'overall_ranking'
                    ? 'bg-rose-400 text-slate-950 font-black shadow'
                    : 'text-rose-300/90 hover:text-rose-200'
                }`}
              >
                <ListOrdered className="w-3.5 h-3.5" />
                <span>Classificação Geral</span>
              </button>

              <button
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab('world_spots');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === 'world_spots'
                    ? 'bg-emerald-400 text-slate-950 font-black shadow'
                    : 'text-emerald-300/90 hover:text-emerald-200'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Vagas Internacionais & Mundial</span>
              </button>

              <button
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab('uefa_spots');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === 'uefa_spots'
                    ? 'bg-indigo-400 text-slate-950 font-black shadow'
                    : 'text-indigo-300/90 hover:text-indigo-200'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Vagas UEFA</span>
              </button>

              <button
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab('conmebol_spots');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === 'conmebol_spots'
                    ? 'bg-amber-400 text-slate-950 font-black shadow'
                    : 'text-amber-300/90 hover:text-amber-200'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Vagas CONMEBOL</span>
              </button>

              <button
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab('stats');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === 'stats'
                    ? 'bg-sky-400 text-slate-950 font-black shadow'
                    : 'text-slate-400 hover:text-white'
                  }`}
                >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Estatísticas</span>
              </button>

              <button
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab('totw');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === 'totw'
                    ? 'bg-sky-400 text-slate-950 font-black shadow'
                    : 'text-slate-400 hover:text-white'
                  }`}
                >
                <Star className="w-3.5 h-3.5" />
                <span>Seleção da Rodada</span>
              </button>

              <button
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab('tots');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === 'tots'
                    ? 'bg-amber-400 text-slate-950 font-black shadow'
                    : 'text-amber-300/90 hover:text-amber-200'
                  }`}
                >
                <Crown className="w-3.5 h-3.5" />
                <span>Melhor 11 & Prêmios</span>
              </button>

              <button
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab('fixtures');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === 'fixtures'
                    ? 'bg-sky-400 text-slate-950 font-black shadow'
                    : 'text-slate-400 hover:text-white'
                  }`}
                >
                <Calendar className="w-3.5 h-3.5" />
                <span>Confrontos</span>
              </button>
            </div>
          </div>
      </div>

      {canGenerateActiveDraw && !isActiveCompDrawn && (
        <div className="bg-amber-500/10 border border-amber-400/35 rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-400/20 border border-amber-400/40 text-amber-300 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white">
                Classificados Definidos · Sorteio de Grupos e Chaves Disponível
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                {(() => {
                  if (scheduledActiveGroupDrawDate) {
                    const scheduledStr = scheduledActiveGroupDrawDate
                      .split('-')
                      .reverse()
                      .join('/');
                    return `O sorteio oficial da Fase de Grupos da ${compMeta.name} está marcado para ${scheduledStr} (após o encerramento das fases preliminares). Você pode realizar o sorteio manualmente agora ou aguardar o sorteio automático em ${scheduledStr}.`;
                  }
                  const earliest = getEarliestCompetitionFixtureDate(currentFixtures);
                  const autoDateStr = earliest
                    ? addDays(earliest, -CLUB_AUTO_DRAW_LEAD_DAYS).split('-').reverse().join('/')
                    : null;
                  return autoDateStr
                    ? `${compMeta.name} ainda não teve o sorteio oficial realizado nesta temporada. Gere manualmente agora ou o jogo fará o sorteio automático em ${autoDateStr} (antes da estreia).`
                    : `${compMeta.name} ainda não teve o sorteio oficial realizado nesta temporada. Gere manualmente agora ou o jogo fará o sorteio automático antes da estreia.`;
                })()}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setIsDrawModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-lg shadow-amber-500/20"
          >
            <Sparkles className="w-4 h-4" />
            <span>Gerar Sorteio dos Grupos / Chaves</span>
          </button>
        </div>
      )}

      {/* TAB: Table / Groups */}
      {activeTab === 'table' && (
        <div className="space-y-6">
          {/* For Estaduais: Macro-Region & 27-State Tournament Switcher */}
          {renderEstadualSelectorBar()}

          {/* Active Estadual Official Format, Prizes & CBF Berths Summary Header */}
          {selectedComp === 'estadual' && activeEstadualCfg && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-mono font-bold text-teal-400 tabular-nums">
                    {activeEstadualCfg.federation} · RNF #{activeEstadualCfg.rnfRank} · Região {activeEstadualCfg.region} · UF {activeEstadualCfg.uf} · Temporada {saSeasonYear ?? seasonYear}
                  </div>
                  <h2 className="text-base sm:text-lg font-black text-white">
                    {activeEstadualCfg.name}
                  </h2>
                  <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
                    {activeEstadualCfg.formatSummary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums shrink-0">
                  <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Prêmio Campeão</span>
                    <strong className="text-emerald-400">
                      {formatCompactPrize(activeEstadualCfg.championPrize)}
                    </strong>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Vagas Série D</span>
                    <strong className="text-sky-400">{activeEstadualCfg.serieDSpots} vagas</strong>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Copa do Brasil</span>
                    <strong className="text-amber-400">
                      {activeEstadualCfg.copaBrasilSpots} vagas
                    </strong>
                  </div>
                  {activeEstadualCfg.copaNordesteSpots > 0 && (
                    <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">Copa do Nordeste</span>
                      <strong className="text-orange-300">
                        {activeEstadualCfg.copaNordesteSpots} vagas
                      </strong>
                    </div>
                  )}
                  {activeEstadualCfg.copaVerdeSpots > 0 && (
                    <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">
                        Copa Verde ({activeEstadualCfg.copaVerdeBlock || 'Regional'})
                      </span>
                      <strong className="text-emerald-300">
                        {activeEstadualCfg.copaVerdeSpots}{' '}
                        {activeEstadualCfg.copaVerdeSpots === 1 ? 'vaga' : 'vagas'}
                      </strong>
                    </div>
                  )}
                  {activeEstadualCfg.copaSulSudesteSpots > 0 && (
                    <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">Copa Sul-Sudeste</span>
                      <strong className="text-violet-300">
                        {activeEstadualCfg.copaSulSudesteSpots} vagas
                      </strong>
                    </div>
                  )}
                </div>
              </div>

              {(groupedStandings[activeEstadualGroup] || []).some((s) => Boolean(s.subGroup)) && (
                <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-400">
                    Visualização da 1ª Fase ({activeEstadualCfg.firstPhaseRounds} rodadas):
                  </span>
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setEstadualTableMode('GROUPS');
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                        estadualTableMode === 'GROUPS'
                          ? 'bg-teal-400 text-slate-950 font-black'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Tabelas por Grupo
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setEstadualTableMode('OVERALL');
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                        estadualTableMode === 'OVERALL'
                          ? 'bg-teal-400 text-slate-950 font-black'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Classificação Geral
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Multi-group competitions: Série D, Libertadores, Sul-Americana, Copa do Nordeste, Copa Verde, Champions Internacional FIFA, Super Mundial 32, Estaduais */}
          {(selectedComp === 'serie_d' ||
            selectedComp === 'copa_nordeste' ||
            selectedComp === 'copa_verde' ||
            selectedComp === 'libertadores' ||
            selectedComp === 'sulamericana' ||
            selectedComp === 'copa_internacional' ||
            selectedComp === 'afc_champions' ||
            selectedComp === 'afc_champions_2' ||
            selectedComp === 'caf_champions' ||
            selectedComp === 'caf_confederation' ||
            selectedComp === 'ofc_champions' ||
            selectedComp === 'leagues_cup' ||
            (selectedComp === 'super_mundial_clubes' && currentStandings.length > 0) ||
            selectedComp === 'estadual' ||
            (isEuropeanCup(selectedComp) && currentStandings.length > 0) ||
            (isUefaContinental(selectedComp) &&
              currentStandings.some((s) => (s.group || '').startsWith('Grupo ')))) ? (
            (() => {
              // Build table panels: if Estadual has subGroups and GROUPS mode is active, split into Grupo A / B / C!
              const rawEntries = Object.entries(groupedStandings).filter(([gName]) => {
                if (selectedComp !== 'estadual') return true;
                return gName === activeEstadualGroup;
              });

              const tablePanels: Array<{
                panelKey: string;
                title: string;
                rows: Standing[];
                qualifyCount: number;
                qualifyLabel: string;
              }> = [];

              for (const [groupName, groupSts] of rawEntries) {
                const estCfg =
                  selectedComp === 'estadual' ? getEstadualConfigByName(groupName) : undefined;
                const hasSubGroups =
                  selectedComp === 'estadual' &&
                  estadualTableMode === 'GROUPS' &&
                  groupSts.some((s) => Boolean(s.subGroup));

                if (hasSubGroups && estCfg) {
                  const subNames = Array.from(
                    new Set(groupSts.map((s) => s.subGroup || 'Grupo A'))
                  ).sort();
                  const perSubQualify =
                    estCfg.knockoutModel === 'THREE_GROUPS_BEST2_SF'
                      ? 1
                      : estCfg.knockoutModel === 'TWO_GROUPS_TOP1_BYE_2TO3_QF'
                      ? 3
                      : 4;
                  const perSubLabel =
                    estCfg.knockoutModel === 'THREE_GROUPS_BEST2_SF'
                      ? 'Líder avança à Semifinal (+ melhor 2º geral)'
                      : estCfg.uf === 'SE'
                      ? '1º na Semifinal · 2º x 3º na Repescagem (jogo único) · 2 piores no geral caem'
                      : estCfg.knockoutModel === 'TWO_GROUPS_TOP1_BYE_2TO3_QF'
                      ? 'Top 3 avançam (1º na Semi, 2º e 3º nas Quartas)'
                      : estCfg.uf === 'MG'
                      ? 'Top 4 avançam às Quartas · 6º Rebaixado (Módulo II)'
                      : estCfg.uf === 'RS'
                      ? 'Top 4 avançam às Quartas · 5º e 6º no Quadrangular da Queda'
                      : estCfg.uf === 'PR'
                      ? 'Desafio de Vídeo (desde R1) · Top 4 avançam às Quartas · 5º e 6º nos Playoffs de Descenso'
                      : estCfg.uf === 'GO'
                      ? 'Top 4 avançam às Quartas (Ida e Volta) · 6º Rebaixado (2 últimos)'
                      : 'Top 4 do grupo avançam às Quartas de Final';

                  for (const sName of subNames) {
                    const subRows = groupSts
                      .filter((s) => (s.subGroup || 'Grupo A') === sName)
                      .sort(
                        (a, b) =>
                          b.points - a.points ||
                          b.won - a.won ||
                          b.goalDifference - a.goalDifference ||
                          b.goalsFor - a.goalsFor
                      );
                    tablePanels.push({
                      panelKey: `${groupName}__${sName}`,
                      title: `${estCfg.shortName} · ${sName}`,
                      rows: subRows,
                      qualifyCount: perSubQualify,
                      qualifyLabel: perSubLabel,
                    });
                  }
                } else if (estCfg) {
                  const overallQualify =
                    estCfg.knockoutModel === 'TOP8_OVERALL_QF' ||
                    estCfg.knockoutModel === 'TOP4_PER_GROUP_QF'
                      ? 8
                      : estCfg.knockoutModel === 'TOP1_BYE_2TO7_QF'
                      ? 7
                      : estCfg.knockoutModel === 'TOP2_BYE_3TO6_QF' ||
                        estCfg.knockoutModel === 'TWO_GROUPS_TOP1_BYE_2TO3_QF'
                      ? 6
                      : 4;
                  const overallLabel =
                    estCfg.uf === 'RN'
                      ? '12 clubes · 11 rodadas · Top 8 Quartas (Ida e Volta) · Top 2 Série D & Nordestão · Top 3 CdB'
                      : estCfg.uf === 'SP'
                      ? `${groupSts.length} clubes · ${estCfg.firstPhaseRounds} rodadas (4C/4F) · Top 8 Quartas · 15º–16º Rebaixados A2`
                      : estCfg.uf === 'ES'
                      ? `${groupSts.length} clubes · ${estCfg.firstPhaseRounds} rodadas · Top 8 Quartas · 9º–10º Rebaixados Série B`
                      : estCfg.uf === 'SC'
                      ? `${groupSts.length} clubes · ${estCfg.firstPhaseRounds} rodadas · Top 4 Semifinais · 9º–10º Rebaixados Série B`
                      : estCfg.uf === 'GO'
                      ? `${groupSts.length} clubes · ${estCfg.firstPhaseRounds} rodadas (2 grupos de 6) · Top 4/grupo Quartas · 11º–12º Rebaixados`
                      : estCfg.uf === 'DF'
                      ? `${groupSts.length} clubes · ${estCfg.firstPhaseRounds} rodadas (até 28/02) · Top 4 Semifinais · Final Mané Garrincha · 9º–10º Rebaixados`
                      : estCfg.uf === 'MT'
                      ? `${groupSts.length} clubes · ${estCfg.firstPhaseRounds} rodadas · 1º–2º Semifinal, 3º–6º Quartas (jogo único) · 9º–10º Rebaixados`
                      : estCfg.uf === 'MS'
                      ? `${groupSts.length} clubes · ${estCfg.firstPhaseRounds} rodadas · 1º–2º Semifinal, 3º–6º 2ª Fase (Ida e Volta) · 9º–10º Rebaixados`
                      : estCfg.uf === 'RO'
                      ? `${groupSts.length} clubes · ${estCfg.firstPhaseRounds} rodadas · Top 4 Semifinais · 8º Rebaixado Série B`
                      : estCfg.uf === 'RR'
                      ? `${groupSts.length} clubes · ${estCfg.firstPhaseRounds} rodadas · Top 4 Semifinais · 8º Rebaixado`
                      : estCfg.uf === 'AC'
                      ? `${groupSts.length} clubes · ${estCfg.firstPhaseRounds} rodadas (até 27/02) · Top 4 Semifinais · 3º Lugar (CdB) · Final Única · 7º–8º Rebaixados`
                      : estCfg.uf === 'AP'
                      ? `${groupSts.length} clubes · ${estCfg.firstPhaseRounds} rodadas · Top 4 Semifinais (vantagem 1º/2º) · Final Única (27/03) · 7º–8º Rebaixados`
                      : estCfg.uf === 'TO'
                      ? `Taça Otoniel Andrade · ${groupSts.length} clubes · ${estCfg.firstPhaseRounds} rodadas · Top 4 Semifinais e Final Ida e Volta · 7º–8º Rebaixados`
                      : estCfg.uf === 'AM'
                      ? `Barezão Sicredi · ${groupSts.length} clubes · ${estCfg.firstPhaseRounds} rodadas · 1º–2º Semifinais, 3º–6º Playoffs (vantagem 3º/4º) · Final Única · 8º Rebaixado`
                      : estCfg.uf === 'CE'
                      ? `${groupSts.length} clubes · ${estCfg.firstPhaseRounds} rodadas (05/01 a 14/02) · Top 4 Semifinal e 3º Lugar (jogo único) · Final Ida e Volta · 9º–10º Rebaixados`
                      : estCfg.uf === 'MA'
                      ? `${groupSts.length} clubes · ${estCfg.firstPhaseRounds} rodadas (09/01 a 13/03) · Top 4 Semifinal e Final Ida e Volta · 8º Rebaixado · Supercopa MA (27/12/2026): IAPE × Olímpia`
                      : estCfg.uf === 'PI'
                      ? `${groupSts.length} clubes · ${estCfg.firstPhaseRounds} rodadas (09/01 a 20/03) · Top 4 Semifinal e Final Ida e Volta · 7º–8º Rebaixados`
                      : estCfg.uf === 'PB'
                      ? `${groupSts.length} clubes · ${estCfg.firstPhaseRounds} rodadas (início 16/01) · Top 4 Semifinais Ida e Volta · Final Única (renda dividida) · 9º–10º Rebaixados`
                      : estCfg.uf === 'PE'
                      ? `${groupSts.length} clubes · 15 datas (início 09/01) · 9 rodadas · 1º–2º Semifinais, 3º–6º Quartas (Ida e Volta) · Final Ida e Volta · 10º Rebaixado`
                      : estCfg.uf === 'AL'
                      ? `${groupSts.length} clubes · 11 datas (09/01 a 07/03) · 7 rodadas · Top 4 Semifinais e Final Ida e Volta · 8º Rebaixado`
                      : estCfg.uf === 'SE'
                      ? `${groupSts.length} clubes (2 grupos de 5) · 15 datas (09/01 a 21/03) · 10 rodadas cruzadas (Ida e Volta) · 1º Semi, 2º–3º Repescagem · 9º–10º Rebaixados`
                      : estCfg.uf === 'BA'
                      ? `${groupSts.length} clubes · 11 datas (09/01 a 07/03) · 9 rodadas (Ba-Vi na 5ª) · Top 4 Semifinal e Final (jogo único, pênaltis) · 9º–10º Rebaixados`
                      : `${groupSts.length} clubes · ${estCfg.firstPhaseRounds} rodadas · Top ${overallQualify} avançam ao Mata-Mata`;
                  tablePanels.push({
                    panelKey: groupName,
                    title: groupName,
                    rows: groupSts,
                    qualifyCount: overallQualify,
                    qualifyLabel: overallLabel,
                  });
                } else {
                  const isCne4Groups =
                    selectedComp === 'copa_nordeste' && groupSts.length <= 5;
                  const isCv4Groups =
                    selectedComp === 'copa_verde' && groupSts.length <= 6;
                  const qCount =
                    selectedComp === 'afc_champions' || selectedComp === 'afc_champions_2'
                      ? 8
                      : selectedComp === 'sulamericana'
                      ? 1
                      : isCne4Groups || isCv4Groups
                      ? 2
                      : selectedComp === 'den_dbu_pokalen' ||
                        selectedComp === 'serie_d' ||
                        selectedComp === 'copa_nordeste' ||
                        selectedComp === 'copa_verde' ||
                        selectedComp === 'leagues_cup'
                      ? 4
                      : 2;
                  const qLabel =
                    selectedComp === 'afc_champions' || selectedComp === 'afc_champions_2'
                      ? '16 clubes · 8 rodadas (4C/4F) · Top 8 avançam às Oitavas'
                      : selectedComp === 'caf_champions' || selectedComp === 'caf_confederation'
                      ? '4 clubes (países distintos) · 6 rodadas (turno e returno) · Top 2 avançam às Oitavas (Ida e Volta)'
                      : selectedComp === 'ofc_champions'
                      ? '4 clubes · 6 rodadas (turno e returno) · Top 2 avançam às Quartas (Ida e Volta)'
                      : selectedComp === 'leagues_cup'
                      ? '18 clubes · 3 jogos vs rival · Sem empates (3/2/1/0 pts) · Top 4 avançam às Quartas (Jogo Único)'
                      : selectedComp === 'den_dbu_pokalen'
                      ? '6 clubes (3 da 1ª + 3 da 2ª) · 5 rodadas · Top 4 avançam às Oitavas (Ida e Volta)'
                      : selectedComp === 'eng_efl_trophy'
                      ? '3 clubes · 4 jogos/clube (Turno e Returno) · Top 2 avançam aos 16-avos (Ida e Volta)'
                      : selectedComp === 'sui_schweizer_cup' || selectedComp === 'sco_scottish_cup'
                      ? '4 clubes · 6 rodadas (Turno e Returno) · Top 2 avançam às Quartas (Ida e Volta)'
                      : selectedComp === 'libertadores'
                      ? '4 clubes · 1º–2º Oitavas · 3º Playoff Sul-Americana'
                      : selectedComp === 'sulamericana'
                      ? '4 clubes · 1º Oitavas Direto · 2º Playoff (vs 3º Lib)'
                      : isCne4Groups
                      ? '5 clubes · 8 jogos (Turno e Returno) · Top 2 avançam às Quartas (Ida e Volta)'
                      : isCv4Groups
                      ? '6 clubes · 5 rodadas · Top 2 avançam às Semifinais Regionais (Ida e Volta)'
                      : selectedComp === 'copa_nordeste' || selectedComp === 'copa_verde'
                      ? '8 clubes · Top 4 avançam às Quartas (Ida e Volta)'
                      : selectedComp === 'serie_d'
                      ? '6 clubes (máx. 3/UF) · 10 rodadas · Top 4 avançam'
                      : '4 clubes · Top 2 avançam às Oitavas';
                  tablePanels.push({
                    panelKey: groupName,
                    title: groupName,
                    rows: groupSts,
                    qualifyCount: qCount,
                    qualifyLabel: qLabel,
                  });
                }
              }

              const gridColsClass =
                selectedComp === 'estadual'
                  ? tablePanels.length >= 3
                    ? 'grid grid-cols-1 lg:grid-cols-3 gap-5'
                    : tablePanels.length === 2
                    ? 'grid grid-cols-1 md:grid-cols-2 gap-6'
                    : 'grid grid-cols-1 gap-6'
                  : 'grid grid-cols-1 md:grid-cols-2 gap-6';

              return (
                <div className="space-y-6">
                  <div className={gridColsClass}>
                    {tablePanels.map((panel) => {
                      const isPotiguar =
                        selectedComp === 'estadual' && panel.title === 'Campeonato Potiguar (RN)';
                      const isPaulistao =
                        selectedComp === 'estadual' && panel.title === 'Campeonato Paulista';
                      const isMineiroSubGroup =
                        selectedComp === 'estadual' && panel.title.startsWith('Mineiro ·');
                      const isGauchoSubGroup =
                        selectedComp === 'estadual' && panel.title.startsWith('Gauchão ·');
                      const isParanaenseSubGroup =
                        selectedComp === 'estadual' && panel.title.startsWith('Paranaense ·');
                      const isCapixaba =
                        selectedComp === 'estadual' && panel.title === 'Campeonato Capixaba';
                      const isCatarinense =
                        selectedComp === 'estadual' && panel.title === 'Campeonato Catarinense';
                      const isGoianoSubGroup =
                        selectedComp === 'estadual' && panel.title.startsWith('Goianão ·');
                      const isGoianoOverall =
                        selectedComp === 'estadual' && panel.title === 'Campeonato Goiano';
                      const isBrasiliense =
                        selectedComp === 'estadual' && panel.title === 'Campeonato Brasiliense';
                      const isMatogrossense =
                        selectedComp === 'estadual' && panel.title === 'Campeonato Mato-Grossense';
                      const isSulmatogrossense =
                        selectedComp === 'estadual' && panel.title === 'Campeonato Sul-Mato-Grossense';
                      const isRondoniense =
                        selectedComp === 'estadual' && panel.title === 'Campeonato Rondoniense';
                      const isRoraimense =
                        selectedComp === 'estadual' && panel.title === 'Campeonato Roraimense';
                      const isAcreano =
                        selectedComp === 'estadual' && panel.title === 'Campeonato Acreano';
                      const isAmapaense =
                        selectedComp === 'estadual' && panel.title === 'Campeonato Amapaense';
                      const isTocantinense =
                        selectedComp === 'estadual' && panel.title === 'Campeonato Tocantinense';
                      const isAmazonense =
                        selectedComp === 'estadual' && panel.title === 'Campeonato Amazonense';
                      const isCearense =
                        selectedComp === 'estadual' && panel.title === 'Campeonato Cearense';
                      const isMaranhense =
                        selectedComp === 'estadual' && panel.title === 'Campeonato Maranhense';
                      const isPiauiense =
                        selectedComp === 'estadual' && panel.title === 'Campeonato Piauiense';
                      const isParaibano =
                        selectedComp === 'estadual' && panel.title === 'Campeonato Paraibano';
                      const isPernambucano =
                        selectedComp === 'estadual' && panel.title === 'Campeonato Pernambucano';
                      const isAlagoano =
                        selectedComp === 'estadual' && panel.title === 'Campeonato Alagoano';
                      const isSergipanoOverall =
                        selectedComp === 'estadual' && panel.title === 'Campeonato Sergipano';
                      const isBaiano =
                        selectedComp === 'estadual' && panel.title === 'Campeonato Baiano';
                      return (
                        <div
                          key={panel.panelKey}
                          className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-xl"
                        >
                          <div className="p-3 bg-black border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-extrabold text-white text-xs flex items-center gap-2">
                              <CompetitionCrest meta={compMeta} size="xs" />
                              <span>{panel.title}</span>
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono tabular-nums">
                              {panel.qualifyLabel}
                            </span>
                          </div>

                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                              <thead className="bg-black/60 text-slate-400 text-[10px] uppercase font-bold border-b border-slate-800/80">
                                <tr>
                                  <th className="py-2.5 px-3 w-8 text-center">#</th>
                                  <th className="py-2.5 px-3">Clube</th>
                                  <th className="py-2.5 px-2 text-center text-sky-400 font-black">P</th>
                                  <th className="py-2.5 px-2 text-center">J</th>
                                  <th className="py-2.5 px-2 text-center">V</th>
                                  <th className="py-2.5 px-2 text-center">E</th>
                                  <th className="py-2.5 px-2 text-center">D</th>
                                  <th className="py-2.5 px-2 text-center">SG</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-800/50">
                                {panel.rows.map((st, idx) => {
                                  const club = clubsByIdMap.get(st.teamId);
                                  if (!club) {
                                    if (!st.teamId.toUpperCase().startsWith('TBD_')) return null;
                                    const posTbd = idx + 1;
                                    const upperTeamId = st.teamId.toUpperCase();
                                    const isSulaPre1 = upperTeamId.startsWith('TBD_SULA_PRE1_');
                                    const isSulaLib3 = upperTeamId.startsWith('TBD_SULA_LIB3_');
                                    const badgeCode = isSulaPre1 ? '1ªF' : 'P4';
                                    const tagText = isSulaPre1
                                      ? '1ª Fase Nacional'
                                      : isSulaLib3
                                      ? 'Elim. 3ª Fase Lib'
                                      : '3ª Fase Pré-Lib';
                                    const rowTint = isSulaPre1
                                      ? 'bg-cyan-500/5 hover:bg-slate-900/40'
                                      : isSulaLib3
                                      ? 'bg-sky-500/5 hover:bg-slate-900/40'
                                      : 'bg-amber-500/5 hover:bg-slate-900/40';
                                    const badgeStyle = isSulaPre1
                                      ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                                      : isSulaLib3
                                      ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                                      : 'bg-amber-500/15 border-amber-500/40 text-amber-300';
                                    const nameStyle = isSulaPre1
                                      ? 'text-cyan-200/90'
                                      : isSulaLib3
                                      ? 'text-sky-200/90'
                                      : 'text-amber-200/90';
                                    return (
                                      <tr
                                        key={st.teamId}
                                        className={`${rowTint} transition-colors`}
                                      >
                                        <td className="py-2 px-3 text-center font-bold">
                                          <span className="inline-flex w-5 h-5 rounded-md items-center justify-center text-[10px] font-black tabular-nums text-slate-500">
                                            {posTbd}
                                          </span>
                                        </td>
                                        <td className="py-2 px-3">
                                          <div className="flex items-center gap-2 min-w-0">
                                            <span className={`w-5 h-5 rounded-md border flex items-center justify-center text-[8px] font-black shrink-0 ${badgeStyle}`}>
                                              {badgeCode}
                                            </span>
                                            <span className={`font-bold truncate italic ${nameStyle}`}>
                                              {getIntercontinentalSlotLabel(st.teamId)}
                                            </span>
                                            <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 ${badgeStyle}`}>
                                              {tagText}
                                            </span>
                                          </div>
                                        </td>
                                        <td className="py-2 px-2 text-center font-black text-sky-400 font-mono tabular-nums">
                                          {st.points}
                                        </td>
                                        <td className="py-2 px-2 text-center text-slate-400 font-mono tabular-nums">
                                          {st.played}
                                        </td>
                                        <td className="py-2 px-2 text-center text-slate-400 font-mono tabular-nums">
                                          {st.won}
                                        </td>
                                        <td className="py-2 px-2 text-center text-slate-400 font-mono tabular-nums">
                                          {st.drawn}
                                        </td>
                                        <td className="py-2 px-2 text-center text-slate-400 font-mono tabular-nums">
                                          {st.lost}
                                        </td>
                                        <td className="py-2 px-2 text-center text-slate-400 font-mono tabular-nums">
                                          {st.goalDifference}
                                        </td>
                                      </tr>
                                    );
                                  }
                                  const pos = idx + 1;
                                  const isQualified = idx < panel.qualifyCount;
                                  const isPaulistaoRelegated =
                                    isPaulistao && panel.rows.length >= 16 && pos >= panel.rows.length - 1;
                                  const isMineiroRelegated =
                                    isMineiroSubGroup && panel.rows.length >= 6 && pos === panel.rows.length;
                                  const isGauchoQuadrangular =
                                    isGauchoSubGroup && panel.rows.length >= 6 && pos >= 5;
                                  const isParanaenseRelegPlayoff =
                                    isParanaenseSubGroup && panel.rows.length >= 6 && pos >= 5;
                                  const isCapixabaRelegated =
                                    isCapixaba && panel.rows.length >= 10 && pos >= panel.rows.length - 1;
                                  const isCatarinenseRelegated =
                                    isCatarinense && panel.rows.length >= 10 && pos >= panel.rows.length - 1;
                                  const isGoianoRelegated =
                                    (isGoianoSubGroup && panel.rows.length >= 6 && pos === panel.rows.length) ||
                                    (isGoianoOverall && panel.rows.length >= 12 && pos >= panel.rows.length - 1);
                                  const isBrasilienseRelegated =
                                    isBrasiliense && panel.rows.length >= 10 && pos >= panel.rows.length - 1;
                                  const isMatogrossenseRelegated =
                                    isMatogrossense && panel.rows.length >= 10 && pos >= panel.rows.length - 1;
                                  const isSulmatogrossenseRelegated =
                                    isSulmatogrossense && panel.rows.length >= 10 && pos >= panel.rows.length - 1;
                                  const isRondonienseRelegated =
                                    isRondoniense && panel.rows.length >= 8 && pos === panel.rows.length;
                                  const isRoraimenseRelegated =
                                    isRoraimense && panel.rows.length >= 8 && pos === panel.rows.length;
                                  const isAcreanoRelegated =
                                    isAcreano && panel.rows.length >= 8 && pos >= panel.rows.length - 1;
                                  const isAmapaenseRelegated =
                                    isAmapaense && panel.rows.length >= 8 && pos >= panel.rows.length - 1;
                                  const isTocantinenseRelegated =
                                    isTocantinense && panel.rows.length >= 8 && pos >= panel.rows.length - 1;
                                  const isAmazonenseRelegated =
                                    isAmazonense && panel.rows.length >= 8 && pos === panel.rows.length;
                                  const isCearenseRelegated =
                                    isCearense && panel.rows.length >= 10 && pos >= panel.rows.length - 1;
                                  const isMaranhenseRelegated =
                                    isMaranhense && panel.rows.length >= 8 && pos === panel.rows.length;
                                  const isPiauienseRelegated =
                                    isPiauiense && panel.rows.length >= 8 && pos >= panel.rows.length - 1;
                                  const isParaibanoRelegated =
                                    isParaibano && panel.rows.length >= 10 && pos >= panel.rows.length - 1;
                                  const isPernambucanoRelegated =
                                    isPernambucano && panel.rows.length >= 10 && pos === panel.rows.length;
                                  const isAlagoanoRelegated =
                                    isAlagoano && panel.rows.length >= 8 && pos === panel.rows.length;
                                  const isSergipanoRelegated =
                                    isSergipanoOverall && panel.rows.length >= 10 && pos >= panel.rows.length - 1;
                                  const isBaianoRelegated =
                                    isBaiano && panel.rows.length >= 10 && pos >= panel.rows.length - 1;
                                  const isLibPlayoffSula = selectedComp === 'libertadores' && pos === 3;
                                  const isSulaPlayoff = selectedComp === 'sulamericana' && pos === 2;
                                  const posBadgeClass = isPotiguar
                                    ? pos <= 2
                                      ? 'bg-amber-400/20 text-amber-300 border border-amber-400/50'
                                      : pos === 3
                                      ? 'bg-sky-400/20 text-sky-300 border border-sky-400/50'
                                      : pos <= 8
                                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                      : 'text-slate-500'
                                    : isQualified
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                    : isPaulistaoRelegated || isMineiroRelegated || isCapixabaRelegated || isCatarinenseRelegated || isGoianoRelegated || isBrasilienseRelegated || isMatogrossenseRelegated || isSulmatogrossenseRelegated || isRondonienseRelegated || isRoraimenseRelegated || isAcreanoRelegated || isAmapaenseRelegated || isTocantinenseRelegated || isAmazonenseRelegated || isCearenseRelegated || isMaranhenseRelegated || isPiauienseRelegated || isParaibanoRelegated || isPernambucanoRelegated || isAlagoanoRelegated || isSergipanoRelegated || isBaianoRelegated
                                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                                    : isGauchoQuadrangular || isParanaenseRelegPlayoff
                                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                    : isLibPlayoffSula
                                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                                    : isSulaPlayoff
                                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                    : 'text-slate-500';
                                  const cutoffBorder =
                                    pos === panel.qualifyCount && pos < panel.rows.length
                                      ? 'border-b-2 border-emerald-500/40'
                                      : isPaulistao && panel.rows.length >= 16 && pos === panel.rows.length - 2
                                      ? 'border-b-2 border-rose-500/40'
                                      : (isMineiroSubGroup || isGoianoSubGroup) && panel.rows.length >= 6 && pos === panel.rows.length - 1
                                      ? 'border-b-2 border-rose-500/40'
                                      : (isRondoniense || isRoraimense || isAmazonense || isMaranhense || isAlagoano) && panel.rows.length >= 8 && pos === panel.rows.length - 1
                                      ? 'border-b-2 border-rose-500/40'
                                      : (isAcreano || isAmapaense || isTocantinense || isPiauiense) && panel.rows.length >= 8 && pos === panel.rows.length - 2
                                      ? 'border-b-2 border-rose-500/40'
                                      : isPernambucano && panel.rows.length >= 10 && pos === panel.rows.length - 1
                                      ? 'border-b-2 border-rose-500/40'
                                      : (isCapixaba || isCatarinense || isBrasiliense || isMatogrossense || isSulmatogrossense || isCearense || isParaibano || isSergipanoOverall || isBaiano) && panel.rows.length >= 10 && pos === panel.rows.length - 2
                                      ? 'border-b-2 border-rose-500/40'
                                      : isGoianoOverall && panel.rows.length >= 12 && pos === panel.rows.length - 2
                                      ? 'border-b-2 border-rose-500/40'
                                      : isLibPlayoffSula && pos < panel.rows.length
                                      ? 'border-b-2 border-cyan-500/40'
                                      : isSulaPlayoff && pos < panel.rows.length
                                      ? 'border-b-2 border-amber-500/40'
                                      : '';

                                  return (
                                    <tr
                                      key={st.teamId}
                                      className={`transition-colors ${cutoffBorder} ${
                                        club.id === userClub.id ? 'bg-sky-500/10' : 'hover:bg-slate-900/40'
                                      }`}
                                    >
                                      <td className="py-2 px-3 text-center font-bold">
                                        <span
                                          className={`inline-flex w-5 h-5 rounded-md items-center justify-center text-[10px] font-black tabular-nums ${posBadgeClass}`}
                                        >
                                          {pos}
                                        </span>
                                      </td>
                                      <td className="py-2 px-3">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (onInspectClub) {
                                              soundEngine.playClick();
                                              onInspectClub(club.id);
                                            }
                                          }}
                                          title="Ver elenco, tática e estruturas do clube"
                                          className={`flex items-center gap-2 text-left group ${
                                            onInspectClub ? 'cursor-pointer' : ''
                                          }`}
                                        >
                                          <ClubCrest club={club} size="xs" rounded="md" />
                                          <span
                                            className={`font-bold truncate ${
                                              club.id === userClub.id
                                                ? 'text-sky-300'
                                                : 'text-white group-hover:text-sky-300 transition-colors'
                                            }`}
                                          >
                                            {club.name}
                                          </span>
                                          {club.division === 'EU' ||
                                          club.division === 'SA' ||
                                          club.division === 'WL' ? (
                                            <span className="text-[10px] text-slate-500 font-mono shrink-0">
                                              {club.country}
                                            </span>
                                          ) : (
                                            <span className="text-[10px] text-slate-500 font-mono shrink-0">
                                              {club.division === 'EST'
                                                ? club.state
                                                : `${club.state} · Série ${club.division}`}
                                            </span>
                                          )}
                                          {isPotiguar && pos <= 2 && (
                                            <span className="hidden sm:inline text-[10px] font-semibold text-amber-300/90 shrink-0">
                                              · G-2 Nordestão + Série D + CdB
                                            </span>
                                          )}
                                          {isPotiguar && pos === 3 && (
                                            <span className="hidden sm:inline text-[10px] font-semibold text-sky-300/90 shrink-0">
                                              · G-3 Copa do Brasil
                                            </span>
                                          )}
                                          {isPaulistaoRelegated && (
                                            <span className="hidden sm:inline text-[10px] font-semibold text-rose-400/90 shrink-0">
                                              · Z-2 Série A2
                                            </span>
                                          )}
                                          {isMineiroRelegated && (
                                            <span className="hidden sm:inline text-[10px] font-semibold text-rose-400/90 shrink-0">
                                              · Z-1 Módulo II
                                            </span>
                                          )}
                                          {isGauchoQuadrangular && (
                                            <span className="hidden sm:inline text-[10px] font-semibold text-amber-300/90 shrink-0">
                                              · Quadrangular da Queda
                                            </span>
                                          )}
                                          {isParanaenseRelegPlayoff && (
                                            <span className="hidden sm:inline text-[10px] font-semibold text-amber-300/90 shrink-0">
                                              · Playoff de Descenso
                                            </span>
                                          )}
                                          {isCapixabaRelegated && (
                                            <span className="hidden sm:inline text-[10px] font-semibold text-rose-400/90 shrink-0">
                                              · Z-2 Série B ES
                                            </span>
                                          )}
                                          {isCatarinenseRelegated && (
                                            <span className="hidden sm:inline text-[10px] font-semibold text-rose-400/90 shrink-0">
                                              · Z-2 Série B SC
                                            </span>
                                          )}
                                          {isLibPlayoffSula && (
                                            <span className="hidden sm:inline text-[10px] font-semibold text-cyan-300/90 shrink-0">
                                              · Playoff Sul-Americana
                                            </span>
                                          )}
                                          {isSulaPlayoff && (
                                            <span className="hidden sm:inline text-[10px] font-semibold text-amber-300/90 shrink-0">
                                              · Playoff vs 3º Lib
                                            </span>
                                          )}
                                        </button>
                                      </td>
                                      <td className="py-2 px-2 text-center font-black text-sky-400 font-mono tabular-nums">
                                        {st.points}
                                      </td>
                                      <td className="py-2 px-2 text-center font-mono tabular-nums text-slate-300">
                                        {st.played}
                                      </td>
                                      <td className="py-2 px-2 text-center font-mono tabular-nums text-slate-400">
                                        {st.won}
                                      </td>
                                      <td className="py-2 px-2 text-center font-mono tabular-nums text-slate-400">
                                        {st.drawn}
                                      </td>
                                      <td className="py-2 px-2 text-center font-mono tabular-nums text-slate-400">
                                        {st.lost}
                                      </td>
                                      <td
                                        className={`py-2 px-2 text-center font-mono tabular-nums font-bold ${
                                          st.goalDifference > 0
                                            ? 'text-emerald-400'
                                            : st.goalDifference < 0
                                            ? 'text-rose-400'
                                            : 'text-slate-400'
                                        }`}
                                      >
                                        {st.goalDifference > 0
                                          ? `+${st.goalDifference}`
                                          : st.goalDifference}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {selectedComp === 'estadual' && activeEstadualGroup === 'Campeonato Gaúcho' && (() => {
                    const relegFix = fixturesEstadual.filter((f) => f.id.startsWith('est_releg_gaucho_'));
                    const farrFix = fixturesEstadual.filter((f) => f.id.startsWith('est_farr_gaucho_'));
                    if (relegFix.length === 0 && farrFix.length === 0) return null;

                    const qTeams = Array.from(
                      new Set(
                        relegFix
                          .flatMap((f) => [f.homeTeamId, f.awayTeamId])
                          .filter((id) => id && id !== 'tbd')
                      )
                    );
                    const qRows = qTeams
                      .map((tid) => {
                        let pts = 0, p = 0, w = 0, d = 0, l = 0, gf = 0, ga = 0;
                        for (const f of relegFix) {
                          if (!f.played || f.homeScore === null || f.awayScore === null) continue;
                          if (f.homeTeamId === tid) {
                            p++; gf += f.homeScore; ga += f.awayScore;
                            if (f.homeScore > f.awayScore) { w++; pts += 3; }
                            else if (f.homeScore === f.awayScore) { d++; pts += 1; }
                            else { l++; }
                          } else if (f.awayTeamId === tid) {
                            p++; gf += f.awayScore; ga += f.homeScore;
                            if (f.awayScore > f.homeScore) { w++; pts += 3; }
                            else if (f.awayScore === f.homeScore) { d++; pts += 1; }
                            else { l++; }
                          }
                        }
                        return { teamId: tid, points: pts, played: p, won: w, drawn: d, lost: l, gd: gf - ga, gf };
                      })
                      .sort((a, b) => b.points - a.points || b.won - a.won || b.gd - a.gd || b.gf - a.gf);

                    const renderFarrTie = (label: string, idaId: string, voltaId: string) => {
                      const ida = farrFix.find((f) => f.id === idaId);
                      const volta = farrFix.find((f) => f.id === voltaId);
                      if (!ida && !volta) return null;
                      const hId = volta?.homeTeamId && volta.homeTeamId !== 'tbd' ? volta.homeTeamId : ida?.awayTeamId;
                      const aId = volta?.awayTeamId && volta.awayTeamId !== 'tbd' ? volta.awayTeamId : ida?.homeTeamId;
                      const cH = hId && hId !== 'tbd' ? clubsByIdMap.get(hId) : undefined;
                      const cA = aId && aId !== 'tbd' ? clubsByIdMap.get(aId) : undefined;
                      const scoreIda = ida?.played ? `${ida.homeScore}–${ida.awayScore}` : '—';
                      const scoreVolta = volta?.played ? `${volta.homeScore}–${volta.awayScore}` : '—';
                      return (
                        <div key={idaId} className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800/80 flex items-center justify-between gap-2 text-xs">
                          <div className="min-w-0">
                            <div className="text-[10px] font-bold uppercase text-amber-400/90 mb-1">{label}</div>
                            <div className="font-bold text-white truncate">
                              {cH ? cH.shortName : 'A definir'} <span className="text-slate-500 font-normal">×</span> {cA ? cA.shortName : 'A definir'}
                            </div>
                          </div>
                          <div className="text-right font-mono text-[11px] text-slate-300 shrink-0 tabular-nums">
                            <div>Ida: <span className="text-white font-bold">{scoreIda}</span></div>
                            <div>Volta: <span className="text-white font-bold">{scoreVolta}</span></div>
                          </div>
                        </div>
                      );
                    };

                    return (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden">
                          <div className="p-3 bg-black border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-extrabold text-white text-xs">
                              Quadrangular da Queda · Gauchão
                            </span>
                            <span className="text-[10px] text-rose-400 font-mono">
                              5º e 6º dos Grupos A e B · 3º e 4º caem à Série A2
                            </span>
                          </div>
                          {qRows.length === 0 ? (
                            <div className="p-4 text-xs text-slate-400">
                              Definido ao fim da 1ª Fase com os dois últimos colocados de cada grupo em turno e returno (6 rodadas).
                            </div>
                          ) : (
                            <div className="overflow-x-auto">
                              <table className="w-full text-left text-xs">
                                <thead className="bg-black/60 text-slate-400 text-[10px] uppercase font-bold border-b border-slate-800/80">
                                  <tr>
                                    <th className="py-2 px-3 w-8 text-center">#</th>
                                    <th className="py-2 px-3">Clube</th>
                                    <th className="py-2 px-2 text-center text-sky-400 font-black">P</th>
                                    <th className="py-2 px-2 text-center">J</th>
                                    <th className="py-2 px-2 text-center">V</th>
                                    <th className="py-2 px-2 text-center">SG</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/50">
                                  {qRows.map((row, rIdx) => {
                                    const c = clubsByIdMap.get(row.teamId);
                                    if (!c) return null;
                                    const pos = rIdx + 1;
                                    const isDrop = pos >= 3;
                                    return (
                                      <tr key={row.teamId} className={pos === 2 ? 'border-b-2 border-rose-500/40' : ''}>
                                        <td className="py-2 px-3 text-center font-bold">
                                          <span className={`inline-flex w-5 h-5 rounded-md items-center justify-center text-[10px] font-black tabular-nums ${isDrop ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'}`}>
                                            {pos}
                                          </span>
                                        </td>
                                        <td className="py-2 px-3">
                                          <div className="flex items-center gap-2">
                                            <ClubCrest club={c} size="xs" rounded="md" />
                                            <span className="font-bold text-white truncate">{c.shortName}</span>
                                            {isDrop && (
                                              <span className="hidden sm:inline text-[10px] font-semibold text-rose-400/90 shrink-0">
                                                · Z-2 Série A2
                                              </span>
                                            )}
                                          </div>
                                        </td>
                                        <td className="py-2 px-2 text-center font-black text-sky-400 font-mono tabular-nums">{row.points}</td>
                                        <td className="py-2 px-2 text-center font-mono tabular-nums text-slate-300">{row.played}</td>
                                        <td className="py-2 px-2 text-center font-mono tabular-nums text-slate-400">{row.won}</td>
                                        <td className="py-2 px-2 text-center font-mono tabular-nums text-slate-300">{row.gd > 0 ? `+${row.gd}` : row.gd}</td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>

                        <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                          <div className="p-3 bg-black border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-extrabold text-white text-xs">
                              Taça Farroupilha · Vaga Copa do Brasil
                            </span>
                            <span className="text-[10px] text-amber-300 font-mono">
                              Eliminados nas Quartas · Ida e Volta
                            </span>
                          </div>
                          <div className="p-3 space-y-2.5">
                            {renderFarrTie('Semifinal 1 (Ida e Volta)', 'est_farr_gaucho_semi_m0_ida', 'est_farr_gaucho_semi_m0_volta')}
                            {renderFarrTie('Semifinal 2 (Ida e Volta)', 'est_farr_gaucho_semi_m1_ida', 'est_farr_gaucho_semi_m1_volta')}
                            {renderFarrTie('Final da Taça Farroupilha (Vaga CdB)', 'est_farr_gaucho_final_ida', 'est_farr_gaucho_final_volta')}
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {selectedComp === 'estadual' && activeEstadualGroup === 'Campeonato Paranaense' && (() => {
                    const prRelegFix = fixturesEstadual.filter((f) =>
                      f.id.startsWith('est_releg_paranaense_')
                    );
                    if (prRelegFix.length === 0) return null;
                    const renderPrTie = (label: string, mIdx: number) => {
                      const ida = prRelegFix.find((f) => f.id === `est_releg_paranaense_m${mIdx}_ida`);
                      const volta = prRelegFix.find((f) => f.id === `est_releg_paranaense_m${mIdx}_volta`);
                      const hId = volta?.homeTeamId && volta.homeTeamId !== 'tbd' ? volta.homeTeamId : ida?.awayTeamId;
                      const aId = volta?.awayTeamId && volta.awayTeamId !== 'tbd' ? volta.awayTeamId : ida?.homeTeamId;
                      const cH = hId && hId !== 'tbd' ? clubsByIdMap.get(hId) : undefined;
                      const cA = aId && aId !== 'tbd' ? clubsByIdMap.get(aId) : undefined;
                      const scoreIda = ida?.played ? `${ida.homeScore}–${ida.awayScore}` : '—';
                      const scoreVolta = volta?.played ? `${volta.homeScore}–${volta.awayScore}` : '—';
                      return (
                        <div key={mIdx} className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80 flex items-center justify-between gap-2 text-xs">
                          <div className="min-w-0">
                            <div className="text-[10px] font-bold uppercase text-rose-400/90 mb-1">{label}</div>
                            <div className="font-bold text-white truncate">
                              {cH ? cH.shortName : 'A definir'} <span className="text-slate-500 font-normal">×</span> {cA ? cA.shortName : 'A definir'}
                            </div>
                          </div>
                          <div className="text-right font-mono text-[11px] text-slate-300 shrink-0 tabular-nums">
                            <div>Ida: <span className="text-white font-bold">{scoreIda}</span></div>
                            <div>Volta: <span className="text-white font-bold">{scoreVolta}</span></div>
                          </div>
                        </div>
                      );
                    };
                    return (
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                        <div className="p-3 bg-black border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-extrabold text-white text-xs">
                            Playoffs de Descenso · Paranaense
                          </span>
                          <span className="text-[10px] text-rose-400 font-mono">
                            4 piores campanhas em Ida e Volta · 2 perdedores caem à 2ª Divisão
                          </span>
                        </div>
                        <div className="p-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                          {renderPrTie('Confronto 1 (Ida e Volta · Perdedor Rebaixado)', 0)}
                          {renderPrTie('Confronto 2 (Ida e Volta · Perdedor Rebaixado)', 1)}
                        </div>
                      </div>
                    );
                  })()}

                  {selectedComp === 'estadual' && activeEstadualGroup === 'Campeonato Catarinense' && (() => {
                    const ida = fixturesEstadual.find((f) => f.id === 'est_3rd_catarinense_ida');
                    const volta = fixturesEstadual.find((f) => f.id === 'est_3rd_catarinense_volta');
                    if (!ida && !volta) return null;
                    const hId = volta?.homeTeamId && volta.homeTeamId !== 'tbd' ? volta.homeTeamId : ida?.awayTeamId;
                    const aId = volta?.awayTeamId && volta.awayTeamId !== 'tbd' ? volta.awayTeamId : ida?.homeTeamId;
                    const cH = hId && hId !== 'tbd' ? clubsByIdMap.get(hId) : undefined;
                    const cA = aId && aId !== 'tbd' ? clubsByIdMap.get(aId) : undefined;
                    const scoreIda = ida?.played ? `${ida.homeScore}–${ida.awayScore}` : '—';
                    const scoreVolta = volta?.played ? `${volta.homeScore}–${volta.awayScore}` : '—';
                    return (
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                        <div className="p-3 bg-black border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-extrabold text-white text-xs">
                            Disputa de 3º Lugar · Catarinense
                          </span>
                          <span className="text-[10px] text-amber-300 font-mono">
                            Perdedores das Semifinais · Ida e Volta
                          </span>
                        </div>
                        <div className="p-3">
                          <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80 flex items-center justify-between gap-2 text-xs">
                            <div className="min-w-0">
                              <div className="text-[10px] font-bold uppercase text-amber-400/90 mb-1">
                                Decisão do 3º Lugar (Ida e Volta)
                              </div>
                              <div className="font-bold text-white truncate">
                                {cH ? cH.shortName : 'A definir'} <span className="text-slate-500 font-normal">×</span> {cA ? cA.shortName : 'A definir'}
                              </div>
                            </div>
                            <div className="text-right font-mono text-[11px] text-slate-300 shrink-0 tabular-nums">
                              <div>Ida: <span className="text-white font-bold">{scoreIda}</span></div>
                              <div>Volta: <span className="text-white font-bold">{scoreVolta}</span></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {selectedComp === 'libertadores' && (
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 text-xs text-slate-300 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
                        <span className="font-black text-white text-sm">
                          🌎 Regulamento Oficial · Fase de Grupos da Libertadores ({saSeasonYear ?? seasonYear})
                        </span>
                        <span className="text-[11px] font-mono text-amber-300">
                          {(saSeasonYear ?? seasonYear) === 2027
                            ? 'Sorteio 17/03 · Grupos 06/04–27/05 · 32 Clubes (8 Grupos A–H)'
                            : '32 Clubes · 8 Grupos (A–H) · 6 Rodadas (Turno e Returno)'}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px] leading-relaxed">
                        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                          <div className="font-bold text-emerald-300 mb-1">1º e 2º Lugar · Oitavas da Libertadores</div>
                          <p className="text-slate-300">
                            Os 2 primeiros de cada grupo (16 clubes) avançam às Oitavas (ida e volta; líderes decidem em casa).{' '}
                            {(saSeasonYear ?? seasonYear) >= 2027 && (
                              <strong className="text-emerald-200">
                                Regra 2027: equipes do mesmo grupo não podem se enfrentar nas oitavas.
                              </strong>
                            )}
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30">
                          <div className="font-bold text-cyan-300 mb-1">3º Lugar · Playoffs da Sul-Americana</div>
                          <p className="text-slate-300">
                            Os 8 terceiros colocados dos grupos não são eliminados do continente: são transferidos para disputar os Playoffs da Copa Sul-Americana (ida e volta) contra os 8 segundos colocados da Sul-Americana.
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
                          <div className="font-bold text-slate-200 mb-1">
                            {(saSeasonYear ?? seasonYear) >= 2027
                              ? '4º Lugar & Cartões (Manual 2027)'
                              : '4º Lugar · Eliminado'}
                          </div>
                          <p className="text-slate-400">
                            O último colocado encerra sua campanha continental.{' '}
                            {(saSeasonYear ?? seasonYear) >= 2027 &&
                              'Novidade 2027: cartões amarelos são zerados apenas após as quartas de final (antes da semifinal).'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedComp === 'sulamericana' && (
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 text-xs text-slate-300 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
                        <span className="font-black text-white text-sm">
                          🌐 Regulamento Oficial · Fase de Grupos da Sul-Americana ({saSeasonYear ?? seasonYear})
                        </span>
                        <span className="text-[11px] font-mono text-cyan-300">
                          {(saSeasonYear ?? seasonYear) === 2027
                            ? 'Sorteio 17/03/2027 · Grupos 06/04–27/05 · 32 Clubes (8 Grupos A–H)'
                            : '32 Clubes · 8 Grupos (A–H) · 6 Rodadas (Turno e Returno)'}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px] leading-relaxed">
                        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                          <div className="font-bold text-emerald-300 mb-1">1º Lugar · Oitavas de Final Direto</div>
                          <p className="text-slate-300">
                            Apenas o líder de cada grupo (8 clubes) avança diretamente às Oitavas de Final da Sul-Americana, aguardando os vencedores dos Playoffs e decidindo a volta em casa.{' '}
                            {(saSeasonYear ?? seasonYear) === 2027 && (
                              <strong className="text-emerald-200">
                                Potes definidos pelo Ranking CONMEBOL 2027; os 4 eliminados da 3ª Fase da Pré-Libertadores entram no Pote 4 e podem enfrentar clubes do mesmo país.
                              </strong>
                            )}
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30">
                          <div className="font-bold text-amber-300 mb-1">2º Lugar · Playoffs vs 3º da Libertadores</div>
                          <p className="text-slate-300">
                            Os 8 segundos colocados enfrentam os 8 terceiros colocados dos grupos da Libertadores em jogos de ida e volta (2º da Sul-Americana decide em casa). Os 8 vencedores vão às Oitavas.
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
                          <div className="font-bold text-slate-200 mb-1">
                            {(saSeasonYear ?? seasonYear) === 2027
                              ? '3º e 4º Lugar & Final Única 2027'
                              : '3º e 4º Lugar · Eliminados'}
                          </div>
                          <p className="text-slate-400">
                            Os dois últimos colocados de cada grupo encerram sua campanha continental na fase de grupos.{' '}
                            {(saSeasonYear ?? seasonYear) === 2027 &&
                              'Final Única em 20/11/2027 no Estádio Ramón Tahuichi Aguilera (Santa Cruz de la Sierra, Bolívia).'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedComp === 'serie_d' && (
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 text-xs text-slate-300 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
                        <span className="font-black text-white text-sm">
                          🏅 Regulamento Oficial · Brasileirão Série D ({saSeasonYear ?? seasonYear})
                        </span>
                        <span className="text-[11px] font-mono text-rose-300">
                          96 Clubes · 16 Grupos A01–A16 · 04/04 a 12/09 · 4 Acessos à Série C
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px] leading-relaxed">
                        <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
                          <div className="font-bold text-white mb-1">1. Grupos Regionalizados (Norte → Sul)</div>
                          <p className="text-slate-400">
                            16 grupos de 6 equipes (A01–A16) em turno e returno (10 rodadas), respeitando proximidade geográfica e limite máximo de 3 clubes do mesmo estado por chave. Os 4 melhores avançam (64 classificados).
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
                          <div className="font-bold text-white mb-1">2. Mata-Mata &amp; Re-ranqueamento Geral</div>
                          <p className="text-slate-400">
                            2ª Fase com cruzamento olímpico entre grupos vizinhos (A01×A02..A15×A16). 3ª Fase (32 clubes garantem vaga no ano seguinte) e Oitavas em chave fixa. Quartas (1º×8º..4º×5º) e Semifinais (1º×4º, 2º×3º) re-ranqueadas pela campanha geral acumulada.
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
                          <div className="font-bold text-white mb-1">3. Acesso, Copa do Brasil &amp; Vagas (96)</div>
                          <p className="text-slate-400">
                            Os 4 semifinalistas sobem à Série C e o campeão entra direto na 3ª Fase da Copa do Brasil. Vagas anuais: 4 rebaixados da Série C + 64 via Estaduais (SP: 4; RJ/MG/RS/PR/CE/GO/SC/BA: 3; demais 18 UFs: 2) + 26 da 3ª Fase anterior + 2 pelo RNC.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {(selectedComp === 'afc_champions' || selectedComp === 'afc_champions_2') && (
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 text-xs text-slate-300 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
                        <span className="font-black text-white text-sm">
                          🐉 Regulamento Oficial · {selectedComp === 'afc_champions' ? 'Liga dos Campeões da Ásia' : 'Liga dos Campeões Dois da Ásia'} ({formatEuropeanSeason(europeSeasonYear ?? seasonYear)})
                        </span>
                        <span className="text-[11px] font-mono text-amber-300">
                          32 Clubes · 2 Conferências (16 Leste + 16 Oeste) · Mata-mata Ida e Volta
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px] leading-relaxed">
                        <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
                          <div className="font-bold text-white mb-1">1. Fase de Liga (Ago–Fev · 8 Jogos)</div>
                          <p className="text-slate-400">
                            Conferência Oeste (16) e Conferência Leste (16) separadas. Cada clube enfrenta 8 adversários distintos da própria conferência (4 em casa e 4 fora). Os 8 melhores de cada lado avançam.
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
                          <div className="font-bold text-white mb-1">2. Oitavas (Mar) &amp; Finais na Arábia Saudita (Abr–Mai)</div>
                          <p className="text-slate-400">
                            Oitavas ida e volta na conferência (1ºx8º, 4ºx5º, 2ºx7º, 3ºx6º; sem gol fora). Quartas, Semis e Grande Final (01/05) em jogo único centralizado em Jeddah e Riyadh.
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
                          <div className="font-bold text-white mb-1">3. Classificação 2027/28+ &amp; Mundial FIFA</div>
                          <p className="text-slate-400">
                            Oeste recebe 5 da Arábia Saudita + 4 da Rússia + 7 convidados; Leste recebe 5 do Japão + 11 convidados. Campeão vai à Copa Intercontinental FIFA (Dez) e ao Super Mundial.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {(selectedComp === 'caf_champions' || selectedComp === 'caf_confederation') && (
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 text-xs text-slate-300 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
                        <span className="font-black text-white text-sm">
                          🌍 Regulamento Oficial ·{' '}
                          {selectedComp === 'caf_champions'
                            ? 'Liga dos Campeões da África (CAF)'
                            : 'Copa das Confederações da África (CAF)'}{' '}
                          ({formatEuropeanSeason(europeSeasonYear ?? seasonYear)})
                        </span>
                        <span className="text-[11px] font-mono text-emerald-300">
                          32 Clubes · 8 Grupos de 4 (Sem Choque de País) · Mata-Mata Ida e Volta
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px] leading-relaxed">
                        <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
                          <div className="font-bold text-white mb-1">1. Fase de Grupos (Set–Dez · 6 Rodadas)</div>
                          <p className="text-slate-400">
                            8 grupos (A–H) com 4 clubes de países diferentes em turno e returno (11/09 a 20/12). Os 2 melhores de cada grupo (16 clubes) avançam às Oitavas.
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
                          <div className="font-bold text-white mb-1">2. Mata-Mata &amp; Final Ida e Volta (Jan–Mai)</div>
                          <p className="text-slate-400">
                            Oitavas (Jan), Quartas (Fev–Mar), Semifinais (Abr) e Grande Final (09/05 e 31/05) todas disputadas em jogos de ida e volta.
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
                          <div className="font-bold text-white mb-1">3. Distribuição das 32 Vagas (16 Países CAF)</div>
                          <p className="text-slate-400">
                            {selectedComp === 'caf_champions'
                              ? 'Cada um dos 16 países africanos envia 2 representantes: Campeão e Vice-campeão da Liga Nacional. O campeão vai à Copa Intercontinental FIFA e ao Super Mundial.'
                              : 'Cada um dos 16 países africanos envia 2 representantes exclusivos: Campeão da Copa Nacional + 3º colocado da Liga Nacional.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Live CBF National & Regional Berth Distribution Panel for the Selected Estadual */}
                  {selectedComp === 'estadual' &&
                    activeEstadualCfg &&
                    activeEstadualClassification && (
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                          <div>
                            <div className="text-[11px] font-mono font-bold text-emerald-400">
                              CBF · Distribuição Oficial de Vagas Nacionais & Regionais
                            </div>
                            <h3 className="text-sm sm:text-base font-black text-white mt-0.5">
                              Classificados de {activeEstadualCfg.shortName} para a Próxima Temporada
                            </h3>
                          </div>
                          <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                            RNF #{activeEstadualCfg.rnfRank} · Se um clube já tem vaga por outro mérito (Série A/B/C, CONMEBOL, título ou 3ª Fase Série D), a vaga estadual passa ao próximo melhor colocado
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {/* Série D Berths */}
                          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
                            <div className="flex items-center justify-between text-xs">
                              <strong className="text-sky-300 font-extrabold">
                                Brasileirão Série D
                              </strong>
                              <span className="font-mono tabular-nums text-slate-400 text-[11px]">
                                {activeEstadualCfg.serieDSpots} vaga(s)
                              </span>
                            </div>
                            <div className="space-y-1.5">
                              {activeEstadualClassification.serieDQualifiedIds.map((cid, idx) => {
                                const cObj = clubsByIdMap.get(cid);
                                if (!cObj) return null;
                                return (
                                  <button
                                    key={cid}
                                    type="button"
                                    onClick={() => onInspectClub?.(cObj.id)}
                                    className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950/80 hover:bg-slate-800 text-xs cursor-pointer transition-colors"
                                  >
                                    <div className="flex items-center gap-2 min-w-0">
                                      <ClubCrest club={cObj} size="xs" rounded="md" />
                                      <span className="font-bold text-white truncate">
                                        {cObj.shortName}
                                      </span>
                                    </div>
                                    <span className="font-mono tabular-nums text-[10px] text-sky-400 shrink-0">
                                      Vaga #{idx + 1}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Copa do Brasil Berths */}
                          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
                            <div className="flex items-center justify-between text-xs">
                              <strong className="text-amber-300 font-extrabold">
                                Copa do Brasil
                              </strong>
                              <span className="font-mono tabular-nums text-slate-400 text-[11px]">
                                {activeEstadualCfg.copaBrasilSpots} vaga(s)
                              </span>
                            </div>
                            <div className="space-y-1.5">
                              {activeEstadualClassification.copaBrasilIds.map((cid, idx) => {
                                const cObj = clubsByIdMap.get(cid);
                                if (!cObj) return null;
                                return (
                                  <button
                                    key={cid}
                                    type="button"
                                    onClick={() => onInspectClub?.(cObj.id)}
                                    className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950/80 hover:bg-slate-800 text-xs cursor-pointer transition-colors"
                                  >
                                    <div className="flex items-center gap-2 min-w-0">
                                      <ClubCrest club={cObj} size="xs" rounded="md" />
                                      <span className="font-bold text-white truncate">
                                        {cObj.shortName}
                                      </span>
                                    </div>
                                    <span className="font-mono tabular-nums text-[10px] text-amber-300 shrink-0">
                                      {idx === 0 ? 'Campeão / 1º' : `Vaga #${idx + 1}`}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Regional Cup Berths (Copa do Nordeste / Copa Verde / Copa Sul-Sudeste) */}
                          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
                            {activeEstadualCfg.copaNordesteSpots > 0 ? (
                              <>
                                <div className="flex items-center justify-between text-xs">
                                  <strong className="text-orange-300 font-extrabold">
                                    Copa do Nordeste
                                  </strong>
                                  <span className="font-mono tabular-nums text-slate-400 text-[11px]">
                                    {activeEstadualCfg.copaNordesteSpots} vaga(s)
                                  </span>
                                </div>
                                <div className="space-y-1.5">
                                  {activeEstadualClassification.copaNordesteIds.map((cid, idx) => {
                                    const cObj = clubsByIdMap.get(cid);
                                    if (!cObj) return null;
                                    return (
                                      <button
                                        key={cid}
                                        type="button"
                                        onClick={() => onInspectClub?.(cObj.id)}
                                        className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950/80 hover:bg-slate-800 text-xs cursor-pointer transition-colors"
                                      >
                                        <div className="flex items-center gap-2 min-w-0">
                                          <ClubCrest club={cObj} size="xs" rounded="md" />
                                          <span className="font-bold text-white truncate">
                                            {cObj.shortName}
                                          </span>
                                        </div>
                                        <span className="font-mono tabular-nums text-[10px] text-orange-300 shrink-0">
                                          Nordestão #{idx + 1}
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </>
                            ) : activeEstadualCfg.copaVerdeSpots > 0 ? (
                              <>
                                <div className="flex items-center justify-between text-xs">
                                  <strong className="text-emerald-300 font-extrabold">
                                    Copa Verde · {activeEstadualCfg.copaVerdeBlock || 'Regional'}
                                  </strong>
                                  <span className="font-mono tabular-nums text-slate-400 text-[11px]">
                                    {activeEstadualCfg.copaVerdeSpots} vaga(s)
                                  </span>
                                </div>
                                <div className="space-y-1.5">
                                  {activeEstadualClassification.copaVerdeIds.map((cid, idx) => {
                                    const cObj = clubsByIdMap.get(cid);
                                    if (!cObj) return null;
                                    return (
                                      <button
                                        key={cid}
                                        type="button"
                                        onClick={() => onInspectClub?.(cObj.id)}
                                        className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950/80 hover:bg-slate-800 text-xs cursor-pointer transition-colors"
                                      >
                                        <div className="flex items-center gap-2 min-w-0">
                                          <ClubCrest club={cObj} size="xs" rounded="md" />
                                          <span className="font-bold text-white truncate">
                                            {cObj.shortName}
                                          </span>
                                        </div>
                                        <span className="font-mono tabular-nums text-[10px] text-emerald-300 shrink-0">
                                          Copa Verde #{idx + 1}
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </>
                            ) : (
                              <>
                                <div className="flex items-center justify-between text-xs">
                                  <strong className="text-violet-300 font-extrabold">
                                    Copa Sul-Sudeste
                                  </strong>
                                  <span className="font-mono tabular-nums text-slate-400 text-[11px]">
                                    {activeEstadualCfg.copaSulSudesteSpots} vaga(s)
                                  </span>
                                </div>
                                <div className="space-y-1.5">
                                  {activeEstadualClassification.copaSulSudesteIds.map((cid, idx) => {
                                    const cObj = clubsByIdMap.get(cid);
                                    if (!cObj) return null;
                                    return (
                                      <button
                                        key={cid}
                                        type="button"
                                        onClick={() => onInspectClub?.(cObj.id)}
                                        className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950/80 hover:bg-slate-800 text-xs cursor-pointer transition-colors"
                                      >
                                        <div className="flex items-center gap-2 min-w-0">
                                          <ClubCrest club={cObj} size="xs" rounded="md" />
                                          <span className="font-bold text-white truncate">
                                            {cObj.shortName}
                                          </span>
                                        </div>
                                        <span className="font-mono tabular-nums text-[10px] text-violet-300 shrink-0">
                                          Sul-Sudeste #{idx + 1}
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </>
                            )}
                          </div>
                        </div>

                        {activeEstadualClassification.repassedBerths.length > 0 && (
                          <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-400 leading-relaxed">
                            <span className="text-emerald-400 font-bold">Vagas repassadas por outro mérito: </span>
                            {activeEstadualClassification.repassedBerths
                              .slice(0, 6)
                              .map((rep, idx) => {
                                const cObj = clubsByIdMap.get(rep.skippedClubId);
                                const compLabel =
                                  rep.competition === 'copa_brasil'
                                    ? 'Copa do Brasil'
                                    : rep.competition === 'serie_d'
                                    ? 'Série D'
                                    : rep.competition === 'copa_nordeste'
                                    ? 'Copa NE'
                                    : rep.competition === 'copa_verde'
                                    ? 'Copa Verde'
                                    : 'Sul-Sudeste';
                                return `${idx > 0 ? ' · ' : ''}${cObj?.shortName || rep.skippedClubId} (${compLabel} → ${rep.reason})`;
                              })
                              .join('')}
                            {activeEstadualClassification.repassedBerths.length > 6
                              ? ` e +${activeEstadualClassification.repassedBerths.length - 6} repasse(s)`
                              : ''}
                          </div>
                        )}
                      </div>
                    )}
                </div>
              );
            })()
          ) : selectedComp === 'super_mundial_clubes' && currentStandings.length === 0 ? (
            /* Non-host cycle year (e.g. 2026-2028): Show Live 32 Projected FIFA Club World Cup Qualifiers */
            (() => {
              const nextEditionYear = getNextSuperClubWorldCupYear(saSeasonYear ?? seasonYear);
              const isHostYear = isSuperClubWorldCupYear(saSeasonYear ?? seasonYear);
              const [cycleStart, , , cycleEnd] = getCycleWindowYears(nextEditionYear);
              const confirmedCount = superMundialProjected.filter((q) => q.isConfirmedChampion).length;
              return (
                <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                  <div className="p-5 bg-black/80 border-b border-slate-800 flex flex-col gap-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                          Ciclo Quadrienal FIFA ({cycleStart}–{cycleEnd}) · De 4 em 4 anos · Edição {nextEditionYear} ({nextEditionYear + 4}, {nextEditionYear + 8}...)
                        </div>
                        <h3 className="text-lg font-black text-white mt-0.5">
                          Ranking Quadrienal · 32 Vagas do Super Mundial FIFA {nextEditionYear}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">
                          {isHostYear
                            ? `Edição ${nextEditionYear} pronta para disputa (15/06 a 13/07) com 8 grupos (A–H) e mata-mata até a Grande Final.`
                            : `${confirmedCount} clube(s) garantido(s) por título continental no ciclo ${cycleStart}–${cycleEnd}. Teto de 2 clubes por país via ranking (sem limite para campeões continentais); campeões repetidos abrem vaga extra no ranking.`}
                        </p>
                      </div>
                      <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 text-center text-[11px] font-mono tabular-nums shrink-0">
                        {[
                          { conf: 'UEFA', spots: '12' },
                          { conf: 'CONMEBOL', spots: '6' },
                          { conf: 'AFC', spots: '4' },
                          { conf: 'CAF', spots: '4' },
                          { conf: 'CONCACAF', spots: '4' },
                          { conf: 'OFC', spots: '1' },
                          { conf: 'Sede', spots: '1' },
                        ].map((q) => (
                          <div key={q.conf} className="px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-800">
                            <div className="font-bold text-white text-[10px]">{q.conf}</div>
                            <div className="text-amber-300 text-[10px] font-bold">{q.spots} vagas</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-[11px] leading-relaxed">
                      <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                        <div className="font-bold text-sky-300 mb-0.5">Pontuação FIFA · UEFA (Champions)</div>
                        <div className="text-slate-300">
                          Vitória 2 pts · Empate 1 pt · Fase de Liga +4 · Oitavas +5 · Quartas/Semi/Final +1 cada. Fases preliminares e UEL/UECL não pontuam.
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                        <div className="font-bold text-emerald-300 mb-0.5">Pontuação FIFA · CONMEBOL (Libertadores)</div>
                        <div className="text-slate-300">
                          Vitória 3 pts · Empate 1 pt · Grupos +3 · Oitavas +3 · Quartas/Semi/Final +3 cada. Pré-Libertadores e Sul-Americana não pontuam.
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
                        <div className="font-bold text-amber-300 mb-0.5">Teto 2/país &amp; Desempate Oficial</div>
                        <div className="text-slate-300">
                          {nextEditionYear === 2029
                            ? 'Brasil (FLA/PAL) e México (Cruz Azul/Toluca) já estão no teto de 2 via ranking em 2029. '
                            : ''}
                          Desempate: 1) Melhor edição · 2) Edição mais recente · 3) Saldo de gols · 4) Gols pró.
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-black/60 text-slate-400 text-[10px] uppercase font-bold border-b border-slate-800">
                        <tr>
                          <th className="py-2.5 px-3 w-10 text-center">#</th>
                          <th className="py-2.5 px-3">Clube Classificado</th>
                          <th className="py-2.5 px-3">País</th>
                          <th className="py-2.5 px-3">Conf.</th>
                          <th className="py-2.5 px-3">Critério de Vaga FIFA</th>
                          <th className="py-2.5 px-3 text-right">Pts Ciclo</th>
                          <th className="py-2.5 px-3 text-right">Força</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {superMundialProjected.map((q, idx) => {
                          const club = clubsByIdMap.get(q.clubId);
                          if (!club) return null;
                          const sec = getClubSectorRatings(club);
                          const isUser = club.id === userClub.id;
                          return (
                            <tr
                              key={q.clubId}
                              className={
                                isUser
                                  ? 'bg-sky-500/10'
                                  : q.isConfirmedChampion
                                  ? 'bg-emerald-500/5 hover:bg-emerald-500/10'
                                  : 'hover:bg-slate-900/40'
                              }
                            >
                              <td className="py-2.5 px-3 text-center font-mono font-bold text-amber-300 tabular-nums">
                                {idx + 1}
                              </td>
                              <td className="py-2.5 px-3">
                                <button
                                  type="button"
                                  onClick={() => onInspectClub && onInspectClub(club.id)}
                                  className="flex items-center gap-2 text-left cursor-pointer group"
                                >
                                  <ClubCrest club={club} size="xs" rounded="md" />
                                  <span
                                    className={`font-bold ${
                                      isUser ? 'text-sky-300' : 'text-white group-hover:text-sky-300'
                                    }`}
                                  >
                                    {club.name}
                                  </span>
                                </button>
                              </td>
                              <td className="py-2.5 px-3 text-slate-300">{q.country}</td>
                              <td className="py-2.5 px-3 font-mono text-sky-300">
                                {q.confederation === 'FIFA_HOST' ? 'SEDE' : q.confederation}
                              </td>
                              <td
                                className={`py-2.5 px-3 ${
                                  q.isConfirmedChampion
                                    ? 'text-emerald-300 font-semibold'
                                    : 'text-slate-400'
                                }`}
                              >
                                {q.qualificationMethod}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-300 tabular-nums">
                                {q.cyclePoints !== undefined ? q.cyclePoints : '—'}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono font-bold text-white tabular-nums">
                                OVR {sec.overall}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()
          ) : selectedComp === 'usa_mls' ? (
            (() => {
              const overallSorted = sortMlsStandings(currentStandings, currentFixtures);
              const eastRaw = currentStandings.filter(
                (st) =>
                  st.group === 'Conferência Leste' ||
                  MLS_CONFERENCE_BY_CLUB_ID[st.teamId] === 'Leste'
              );
              const westRaw = currentStandings.filter(
                (st) =>
                  st.group === 'Conferência Oeste' ||
                  MLS_CONFERENCE_BY_CLUB_ID[st.teamId] === 'Oeste'
              );
              const eastSorted = sortMlsStandings(eastRaw, currentFixtures);
              const westSorted = sortMlsStandings(westRaw, currentFixtures);
              const shieldLeaderId = overallSorted[0]?.teamId;
              const mlsCupChampId = resolveMlsCupChampionId(currentFixtures);
              const wlQual = selectedWlMeta ? worldReport.byLeague[selectedWlMeta.id] : undefined;
              const wlIntClubSet = new Set(wlQual?.internationalIds || []);

              const renderMlsTableBlock = (
                title: string,
                subtitle: string,
                rows: Standing[],
                isOverall: boolean
              ) => (
                <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden">
                  <div className="p-4 bg-black border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <h3 className="font-black text-white text-sm flex items-center gap-2">
                        <CompetitionCrest meta={compMeta} size="xs" />
                        <span>{title}</span>
                      </h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">{subtitle}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 text-[10px] text-slate-400">
                      {!isOverall ? (
                        <>
                          <span className="flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" /> Playoffs (1º–7º)
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded bg-sky-400" /> Wild Card (8º–9º)
                          </span>
                          <span className="text-slate-500">10º–15º Eliminado · Sem Rebaixamento</span>
                        </>
                      ) : (
                        <>
                          <span className="flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded bg-amber-400" /> Supporters&apos; Shield (#1)
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" /> Champions Int. / Playoffs
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] text-left text-xs">
                      <thead className="bg-black text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                        <tr>
                          <th className="py-2.5 px-2.5 w-10 text-center">#</th>
                          <th className="py-2.5 px-3">Clube</th>
                          {isOverall && (
                            <th className="py-2.5 px-2.5 text-center whitespace-nowrap">Conf.</th>
                          )}
                          <th className="py-2.5 px-2.5 text-center whitespace-nowrap">OVR</th>
                          <th className="py-2.5 px-2.5 text-center font-bold text-sky-300">P</th>
                          <th className="py-2.5 px-2 text-center">J</th>
                          <th className="py-2.5 px-2 text-center">V</th>
                          <th className="py-2.5 px-2 text-center">E</th>
                          <th className="py-2.5 px-2 text-center">D</th>
                          <th className="py-2.5 px-2 text-center">GP</th>
                          <th className="py-2.5 px-2 text-center">GC</th>
                          <th className="py-2.5 px-2 text-center">SG</th>
                          <th className="py-2.5 px-3 text-center whitespace-nowrap">Forma</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 font-medium">
                        {rows.map((st, idx) => {
                          const club = clubsByIdMap.get(st.teamId);
                          if (!club) return null;
                          const pos = idx + 1;
                          const isUser = club.id === userClub.id;
                          const sectors = getClubSectorRatings(club);
                          const conf = MLS_CONFERENCE_BY_CLUB_ID[club.id];
                          const meta = MLS_META_BY_CLUB_ID[club.id];
                          const isShield = club.id === shieldLeaderId && st.played > 0;
                          const isMlsChamp = club.id === mlsCupChampId;
                          const isInt = wlIntClubSet.has(club.id);

                          let zoneBadge = 'text-slate-400 bg-slate-900';
                          if (isOverall) {
                            if (pos === 1) zoneBadge = 'text-slate-950 bg-amber-400 font-black';
                            else if (isInt) zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                          } else {
                            if (pos <= 7) zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            else if (pos <= 9) zoneBadge = 'text-slate-950 bg-sky-400 font-black';
                          }

                          const cutoffClass = !isOverall
                            ? pos === 7
                              ? 'border-b-2 border-emerald-500/50'
                              : pos === 9
                              ? 'border-b-2 border-sky-500/50'
                              : ''
                            : pos === 1
                            ? 'border-b-2 border-amber-500/40'
                            : '';

                          return (
                            <tr
                              key={st.teamId}
                              className={`transition-colors ${cutoffClass} ${
                                isUser ? 'bg-sky-500/10 font-bold' : 'hover:bg-slate-900/50'
                              }`}
                            >
                              <td className="py-2.5 px-2.5 text-center">
                                <span
                                  className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-xs tabular-nums ${zoneBadge}`}
                                >
                                  {pos}
                                </span>
                              </td>
                              <td className="py-2.5 px-3">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (onInspectClub) {
                                      soundEngine.playClick();
                                      onInspectClub(club.id);
                                    }
                                  }}
                                  className={`flex items-center gap-2.5 text-left group ${
                                    onInspectClub ? 'cursor-pointer' : ''
                                  }`}
                                >
                                  <ClubCrest club={club} size="sm" rounded="md" />
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span
                                        className={`truncate ${
                                          isUser
                                            ? 'text-sky-300 font-black'
                                            : 'text-white group-hover:text-sky-300 transition-colors'
                                        }`}
                                      >
                                        {club.name}
                                      </span>
                                      {isMlsChamp && (
                                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/40 font-black">
                                          🏆 MLS Cup
                                        </span>
                                      )}
                                      {isShield && (
                                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-sky-400/15 text-sky-300 border border-sky-400/30 font-bold">
                                          🛡️ Shield
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-[10px] text-slate-500 truncate">
                                      {meta?.city || club.country || ''}
                                      {club.managerName ? ` · Téc. ${club.managerName}` : ''}
                                    </div>
                                  </div>
                                </button>
                              </td>
                              {isOverall && (
                                <td className="py-2.5 px-2.5 text-center whitespace-nowrap">
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                      conf === 'Leste'
                                        ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                                        : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                                    }`}
                                  >
                                    {conf === 'Leste' ? 'Leste' : 'Oeste'}
                                  </span>
                                </td>
                              )}
                              <td className="py-2.5 px-2.5 text-center font-mono tabular-nums font-bold text-slate-300 whitespace-nowrap">
                                {sectors.overall}
                              </td>
                              <td className="py-2.5 px-2.5 text-center font-black text-sky-400 font-mono text-sm tabular-nums">
                                {st.points}
                              </td>
                              <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-200">
                                {st.played}
                              </td>
                              <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-300">
                                {st.won}
                              </td>
                              <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-400">
                                {st.drawn}
                              </td>
                              <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-400">
                                {st.lost}
                              </td>
                              <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-300">
                                {st.goalsFor}
                              </td>
                              <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-400">
                                {st.goalsAgainst}
                              </td>
                              <td
                                className={`py-2.5 px-2 text-center font-mono tabular-nums font-bold ${
                                  st.goalDifference > 0
                                    ? 'text-emerald-400'
                                    : st.goalDifference < 0
                                    ? 'text-rose-400'
                                    : 'text-slate-400'
                                }`}
                              >
                                {st.goalDifference > 0 ? `+${st.goalDifference}` : st.goalDifference}
                              </td>
                              <td className="py-2.5 px-3 text-center whitespace-nowrap">
                                <div className="flex items-center justify-center gap-0.5">
                                  {st.form.length === 0 ? (
                                    <span className="text-slate-600">-</span>
                                  ) : (
                                    st.form.map((res, i) => (
                                      <span
                                        key={i}
                                        className={`w-4 h-4 rounded text-[9px] font-black flex items-center justify-center ${
                                          res === 'V'
                                            ? 'bg-emerald-500 text-slate-950'
                                            : res === 'E'
                                            ? 'bg-amber-500 text-slate-950'
                                            : 'bg-rose-500 text-white'
                                        }`}
                                      >
                                        {res}
                                      </span>
                                    ))
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );

              return (
                <div className="space-y-4">
                  {/* View Mode Switcher: Conferências vs Supporters' Shield */}
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setMlsTableView('conferences');
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                          mlsTableView === 'conferences'
                            ? 'bg-sky-400 text-slate-950 shadow'
                            : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
                        }`}
                      >
                        Conferências (Leste & Oeste · 15 + 15)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setMlsTableView('overall');
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                          mlsTableView === 'overall'
                            ? 'bg-amber-400 text-slate-950 shadow'
                            : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
                        }`}
                      >
                        Supporters&apos; Shield (Classificação Geral · 30)
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setActiveTab('bracket');
                      }}
                      className="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-emerald-400/15 hover:bg-emerald-400/25 text-emerald-300 border border-emerald-400/40 cursor-pointer"
                    >
                      Ver Audi MLS Cup Playoffs →
                    </button>
                  </div>

                  {mlsTableView === 'conferences' ? (
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                      {renderMlsTableBlock(
                        'Conferência Leste (Eastern Conference)',
                        '15 franquias · 1º–7º Playoffs Direto · 8º–9º Wild Card',
                        eastSorted,
                        false
                      )}
                      {renderMlsTableBlock(
                        'Conferência Oeste (Western Conference)',
                        '15 franquias · 1º–7º Playoffs Direto · 8º–9º Wild Card',
                        westSorted,
                        false
                      )}
                    </div>
                  ) : (
                    renderMlsTableBlock(
                      "Supporters' Shield — Classificação Geral da MLS",
                      '30 clubes · Melhor campanha geral (34 jogos) garante o Supporters\' Shield e o mando na MLS Cup Final',
                      overallSorted,
                      true
                    )
                  )}

                  {/* Regulamento Oficial MLS 2026 */}
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 text-xs text-slate-300 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
                      <span className="font-black text-white text-sm">
                        Regulamento Oficial Major League Soccer (MLS {seasonYear})
                      </span>
                      <span className="text-[11px] font-mono text-sky-400">
                        Liga Franqueada · Sem Rebaixamento · 34 Jogos na Temporada Regular
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px] leading-relaxed">
                      <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
                        <div className="font-bold text-white mb-1">1. Temporada Regular & Calendário</div>
                        <p className="text-slate-400">
                          Cada franquia disputa 34 jogos (17 em casa, 17 fora): 28 intra-conferência (ida e volta contra os 14 rivais da mesma conferência) + 6 interconferências. Pausa de 25/05 a 16/07 para a Copa do Mundo FIFA 2026 e Decision Day em 07/11.
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
                        <div className="font-bold text-white mb-1">2. Critérios de Desempate (9 Níveis)</div>
                        <p className="text-slate-400">
                          1º Pontos · 2º Vitórias · 3º Saldo de Gols · 4º Gols Pró · 5º Menor pontuação disciplinar (Amarelo=1, Vermelho=3) · 6º Saldo Fora · 7º Gols Fora · 8º Saldo Casa · 9º Gols Casa.
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
                        <div className="font-bold text-white mb-1">3. Audi MLS Cup Playoffs (18 Clubes)</div>
                        <p className="text-slate-400">
                          Wild Card (8º x 9º, jogo único). 1ª Rodada Melhor de 3 (1º x WC, 4º x 5º, 2º x 7º, 3º x 6º — sem agregado, empate vai direto aos pênaltis; se 2–0, Jogo 3 é dispensado). Semis, Finais de Conferência e MLS Cup Final em jogo único (com prorrogação + pênaltis). A partir de 2027, após sprint de 14 rodadas, adota calendário europeu (2027–28).
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()
          ) : selectedComp === 'sud_premier' ? (
            (() => {
              const overallSorted = sortSudanStandings(currentStandings);
              const groupARaw = currentStandings.filter(
                (st) => st.group === 'Grupo A' || SUDAN_GROUP_BY_CLUB_ID[st.teamId] === 'Grupo A'
              );
              const groupBRaw = currentStandings.filter(
                (st) => st.group === 'Grupo B' || SUDAN_GROUP_BY_CLUB_ID[st.teamId] === 'Grupo B'
              );
              const groupASorted = sortSudanStandings(groupARaw);
              const groupBSorted = sortSudanStandings(groupBRaw);
              const sudChampId = resolveSudanChampionId(currentFixtures);
              const wlQual = selectedWlMeta ? worldReport.byLeague[selectedWlMeta.id] : undefined;
              const wlIntClubSet = new Set(wlQual?.internationalIds || []);

              const renderSudanTableBlock = (
                title: string,
                subtitle: string,
                rows: Standing[],
                isOverall: boolean
              ) => (
                <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden">
                  <div className="p-4 bg-black border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <h3 className="font-black text-white text-sm flex items-center gap-2">
                        <CompetitionCrest meta={compMeta} size="xs" />
                        <span>{title}</span>
                      </h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">{subtitle}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 text-[10px] text-slate-400">
                      {!isOverall ? (
                        <>
                          <span className="flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" /> Mata-Mata (1º–8º)
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded bg-rose-500" /> Rebaixamento (15º–16º)
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded bg-amber-400" /> Campeão Nacional
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" /> Champions Int.
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] text-left text-xs">
                      <thead className="bg-black text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                        <tr>
                          <th className="py-2.5 px-2.5 w-10 text-center">#</th>
                          <th className="py-2.5 px-3">Clube</th>
                          {isOverall && (
                            <th className="py-2.5 px-2.5 text-center whitespace-nowrap">Grupo</th>
                          )}
                          <th className="py-2.5 px-2.5 text-center whitespace-nowrap">OVR</th>
                          <th className="py-2.5 px-2.5 text-center font-bold text-sky-300">P</th>
                          <th className="py-2.5 px-2 text-center">J</th>
                          <th className="py-2.5 px-2 text-center">V</th>
                          <th className="py-2.5 px-2 text-center">E</th>
                          <th className="py-2.5 px-2 text-center">D</th>
                          <th className="py-2.5 px-2 text-center">GP</th>
                          <th className="py-2.5 px-2 text-center">GC</th>
                          <th className="py-2.5 px-2 text-center">SG</th>
                          <th className="py-2.5 px-3 text-center whitespace-nowrap">Forma</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 font-medium">
                        {rows.map((st, idx) => {
                          const club = clubsByIdMap.get(st.teamId);
                          if (!club) return null;
                          const pos = idx + 1;
                          const isUser = club.id === userClub.id;
                          const sectors = getClubSectorRatings(club);
                          const grp = st.group || SUDAN_GROUP_BY_CLUB_ID[club.id] || 'Grupo A';
                          const city = SUDAN_CITY_BY_CLUB_ID[club.id];
                          const isSudChamp = club.id === sudChampId;
                          const isInt = wlIntClubSet.has(club.id);

                          let zoneBadge = 'text-slate-400 bg-slate-900';
                          if (isOverall) {
                            if (isSudChamp || (pos === 1 && !sudChampId)) zoneBadge = 'text-slate-950 bg-amber-400 font-black';
                            else if (isInt) zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                          } else {
                            if (pos <= 8) zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            else if (pos >= 15) zoneBadge = 'text-white bg-rose-500 font-black';
                          }

                          const cutoffClass = !isOverall
                            ? pos === 8
                              ? 'border-b-2 border-emerald-500/50'
                              : pos === 14
                              ? 'border-b-2 border-rose-500/50'
                              : ''
                            : '';

                          return (
                            <tr
                              key={st.teamId}
                              className={`transition-colors ${cutoffClass} ${
                                isUser ? 'bg-sky-500/10 font-bold' : 'hover:bg-slate-900/50'
                              }`}
                            >
                              <td className="py-2.5 px-2.5 text-center">
                                <span
                                  className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-xs tabular-nums ${zoneBadge}`}
                                >
                                  {pos}
                                </span>
                              </td>
                              <td className="py-2.5 px-3">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (onInspectClub) {
                                      soundEngine.playClick();
                                      onInspectClub(club.id);
                                    }
                                  }}
                                  className={`flex items-center gap-2.5 text-left group ${
                                    onInspectClub ? 'cursor-pointer' : ''
                                  }`}
                                >
                                  <ClubCrest club={club} size="sm" rounded="md" />
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span
                                        className={`truncate ${
                                          isUser
                                            ? 'text-sky-300 font-black'
                                            : 'text-white group-hover:text-sky-300 transition-colors'
                                        }`}
                                      >
                                        {club.name}
                                      </span>
                                      {isSudChamp && (
                                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/40 font-black">
                                          🏆 Campeão
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-[10px] text-slate-500 truncate">
                                      {city || club.country || ''}
                                      {club.managerName ? ` · Téc. ${club.managerName}` : ''}
                                    </div>
                                  </div>
                                </button>
                              </td>
                              {isOverall && (
                                <td className="py-2.5 px-2.5 text-center whitespace-nowrap">
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                      grp === 'Grupo A'
                                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                        : 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                                    }`}
                                  >
                                    {grp}
                                  </span>
                                </td>
                              )}
                              <td className="py-2.5 px-2.5 text-center font-mono tabular-nums font-bold text-slate-300 whitespace-nowrap">
                                {sectors.overall}
                              </td>
                              <td className="py-2.5 px-2.5 text-center font-black text-sky-400 font-mono text-sm tabular-nums">
                                {st.points}
                              </td>
                              <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-200">
                                {st.played}
                              </td>
                              <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-300">
                                {st.won}
                              </td>
                              <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-400">
                                {st.drawn}
                              </td>
                              <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-400">
                                {st.lost}
                              </td>
                              <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-300">
                                {st.goalsFor}
                              </td>
                              <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-400">
                                {st.goalsAgainst}
                              </td>
                              <td
                                className={`py-2.5 px-2 text-center font-mono tabular-nums font-bold ${
                                  st.goalDifference > 0
                                    ? 'text-emerald-400'
                                    : st.goalDifference < 0
                                    ? 'text-rose-400'
                                    : 'text-slate-400'
                                }`}
                              >
                                {st.goalDifference > 0 ? `+${st.goalDifference}` : st.goalDifference}
                              </td>
                              <td className="py-2.5 px-3 text-center whitespace-nowrap">
                                <div className="flex items-center justify-center gap-0.5">
                                  {st.form.length === 0 ? (
                                    <span className="text-slate-600">-</span>
                                  ) : (
                                    st.form.map((res, i) => (
                                      <span
                                        key={i}
                                        className={`w-4 h-4 rounded text-[9px] font-black flex items-center justify-center ${
                                          res === 'V'
                                            ? 'bg-emerald-500 text-slate-950'
                                            : res === 'E'
                                            ? 'bg-amber-500 text-slate-950'
                                            : 'bg-rose-500 text-white'
                                        }`}
                                      >
                                        {res}
                                      </span>
                                    ))
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );

              return (
                <div className="space-y-4">
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setSudanTableView('groups');
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                          sudanTableView === 'groups'
                            ? 'bg-emerald-400 text-slate-950 shadow'
                            : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
                        }`}
                      >
                        Grupos A & B (16 + 16)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setSudanTableView('overall');
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                          sudanTableView === 'overall'
                            ? 'bg-amber-400 text-slate-950 shadow'
                            : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
                        }`}
                      >
                        Classificação Geral (32 clubes)
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setActiveTab('bracket');
                      }}
                      className="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-sky-400/15 hover:bg-sky-400/25 text-sky-300 border border-sky-400/40 cursor-pointer"
                    >
                      Ver Mata-Mata (Ida e Volta) →
                    </button>
                  </div>

                  {sudanTableView === 'groups' ? (
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                      {renderSudanTableBlock(
                        'Sudan Premier League · Grupo A',
                        '16 clubes · Turno e returno (30 rodadas) · Top 8 ao mata-mata · Z-2 rebaixamento',
                        groupASorted,
                        false
                      )}
                      {renderSudanTableBlock(
                        'Sudan Premier League · Grupo B',
                        '16 clubes · Turno e returno (30 rodadas) · Top 8 ao mata-mata · Z-2 rebaixamento',
                        groupBSorted,
                        false
                      )}
                    </div>
                  ) : (
                    renderSudanTableBlock(
                      'Classificação Geral — Sudan Premier League',
                      '32 clubes · Top 8 de cada grupo avançam às Oitavas em Ida e Volta',
                      overallSorted,
                      true
                    )
                  )}
                </div>
              );
            })()
          ) : selectedComp === 'nzl_national' ? (
            (() => {
              const nzClubs = clubs.filter(
                (c) => c.worldLeagueId === 'nzl_national' || c.id.startsWith('wl_nzl_')
              );
              const { phase1ByGroup, phase2Standings } = computeNewZealandPhaseStandings(
                currentFixtures,
                nzClubs
              );
              const nzChampId = resolveNewZealandChampionId(currentFixtures);

              const renderNzTable = (
                title: string,
                subtitle: string,
                rows: Standing[],
                qualCut: number,
                qualLabel: string
              ) => (
                <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden">
                  <div className="p-4 bg-black border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <h3 className="font-black text-white text-sm flex items-center gap-2">
                        <CompetitionCrest meta={compMeta} size="xs" />
                        <span>{title}</span>
                      </h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">{subtitle}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 text-[10px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded bg-emerald-400" /> {qualLabel}
                      </span>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[540px] text-left text-xs">
                      <thead className="bg-black text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                        <tr>
                          <th className="py-2 px-2 w-9 text-center">#</th>
                          <th className="py-2 px-3">Clube</th>
                          <th className="py-2 px-2 text-center">OVR</th>
                          <th className="py-2 px-2 text-center font-bold text-sky-300">P</th>
                          <th className="py-2 px-1.5 text-center">J</th>
                          <th className="py-2 px-1.5 text-center">V</th>
                          <th className="py-2 px-1.5 text-center">E</th>
                          <th className="py-2 px-1.5 text-center">D</th>
                          <th className="py-2 px-1.5 text-center">GP</th>
                          <th className="py-2 px-1.5 text-center">GC</th>
                          <th className="py-2 px-1.5 text-center">SG</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {rows.length === 0 ? (
                          <tr>
                            <td colSpan={11} className="py-8 text-center text-slate-500">
                              Aguardando classificação da Primeira Fase (Top 4 de cada grupo).
                            </td>
                          </tr>
                        ) : (
                          rows.map((st, idx) => {
                            const club = clubsByIdMap.get(st.teamId);
                            if (!club) return null;
                            const isUser = club.id === userClub.id;
                            const isChamp = Boolean(nzChampId && club.id === nzChampId);
                            const isQual = idx < qualCut;
                            const sectors = getClubSectorRatings(club);
                            return (
                              <tr
                                key={st.teamId}
                                className={`transition-colors hover:bg-slate-900/70 ${
                                  isUser ? 'bg-sky-500/10' : ''
                                }`}
                              >
                                <td className="py-2 px-2 text-center font-mono font-bold">
                                  <span
                                    className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-[11px] ${
                                      isChamp
                                        ? 'bg-amber-400 text-slate-950 font-black'
                                        : isQual
                                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                        : 'text-slate-400'
                                    }`}
                                  >
                                    {idx + 1}
                                  </span>
                                </td>
                                <td className="py-2 px-3">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (onInspectClub) {
                                        soundEngine.playClick();
                                        onInspectClub(club.id);
                                      }
                                    }}
                                    className={`flex items-center gap-2 text-left hover:text-sky-300 transition-colors ${
                                      onInspectClub ? 'cursor-pointer' : ''
                                    }`}
                                  >
                                    <ClubCrest club={club} size="sm" rounded="md" />
                                    <span className={`font-bold ${isUser ? 'text-sky-300' : 'text-white'}`}>
                                      {club.shortName || club.name}
                                    </span>
                                    {isChamp && (
                                      <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                    )}
                                  </button>
                                </td>
                                <td className="py-2 px-2 text-center font-mono tabular-nums font-bold text-slate-300">
                                  {sectors.overall}
                                </td>
                                <td className="py-2 px-2 text-center font-black text-sky-400 font-mono text-sm tabular-nums">
                                  {st.points}
                                </td>
                                <td className="py-2 px-1.5 text-center font-mono tabular-nums text-slate-200">
                                  {st.played}
                                </td>
                                <td className="py-2 px-1.5 text-center font-mono tabular-nums text-slate-300">
                                  {st.won}
                                </td>
                                <td className="py-2 px-1.5 text-center font-mono tabular-nums text-slate-400">
                                  {st.drawn}
                                </td>
                                <td className="py-2 px-1.5 text-center font-mono tabular-nums text-slate-400">
                                  {st.lost}
                                </td>
                                <td className="py-2 px-1.5 text-center font-mono tabular-nums text-slate-300">
                                  {st.goalsFor}
                                </td>
                                <td className="py-2 px-1.5 text-center font-mono tabular-nums text-slate-400">
                                  {st.goalsAgainst}
                                </td>
                                <td
                                  className={`py-2 px-1.5 text-center font-mono tabular-nums font-bold ${
                                    st.goalDifference > 0
                                      ? 'text-emerald-400'
                                      : st.goalDifference < 0
                                      ? 'text-rose-400'
                                      : 'text-slate-400'
                                  }`}
                                >
                                  {st.goalDifference > 0 ? `+${st.goalDifference}` : st.goalDifference}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              );

              return (
                <div className="space-y-4">
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setNzTableView('phase1');
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                          nzTableView === 'phase1'
                            ? 'bg-emerald-400 text-slate-950 shadow'
                            : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
                        }`}
                      >
                        1ª Fase · 3 Grupos (10+10+10)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setNzTableView('phase2');
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                          nzTableView === 'phase2'
                            ? 'bg-amber-400 text-slate-950 shadow'
                            : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
                        }`}
                      >
                        2ª Fase · 12 Clubes (Turno/Returno)
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setActiveTab('bracket');
                      }}
                      className="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-sky-400/15 hover:bg-sky-400/25 text-sky-300 border border-sky-400/40 cursor-pointer"
                    >
                      Ver Mata-Mata (Ida e Volta) →
                    </button>
                  </div>

                  {nzTableView === 'phase1' ? (
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                      {NEW_ZEALAND_PHASE1_GROUPS.map((grpName) => (
                        <React.Fragment key={grpName}>
                          {renderNzTable(
                            grpName,
                            '10 clubes · 1 turno (9 rodadas) · Top 4 avançam',
                            phase1ByGroup[grpName] || [],
                            4,
                            '2ª Fase (1º–4º)'
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  ) : (
                    renderNzTable(
                      'Segunda Fase — Liga Nacional da Nova Zelândia',
                      '12 classificados · Turno e returno (22 rodadas) · Top 8 ao Mata-Mata',
                      phase2Standings,
                      8,
                      'Quartas de Final (1º–8º)'
                    )
                  )}
                </div>
              );
            })()
          ) : (
            /* Single League Table (Brasil A/B/C, 9 Ligas Sul-Americanas, 13 Ligas Europeias & 3 Ligas Continentais UEFA de 36 Clubes) */
            (() => {
              const isUefaLeaguePhase = isUefaContinental(selectedComp);
              const baseOrderedStandings = isUefaLeaguePhase
                ? [...currentStandings].sort(
                    (a, b) =>
                      b.points - a.points ||
                      b.won - a.won ||
                      b.goalDifference - a.goalDifference ||
                      b.goalsFor - a.goalsFor
                  )
                : currentStandings;

              const isArgentinaLeague = selectedComp === 'liga_arg';
              const isPrimeraNacional = selectedComp === 'liga_arg_2';
              const isBoliviaSegunda = selectedComp === 'liga_bol_2';
              const isChilePrimeraB = selectedComp === 'liga_chi_2';
              const isColombiaLeague = selectedComp === 'liga_col';
              const isColombiaPrimeraB = selectedComp === 'liga_col_2';
              const isEcuadorLeague = selectedComp === 'liga_equ';
              const isEcuadorSerieB = selectedComp === 'liga_equ_2';
              const isParaguayLeague = selectedComp === 'liga_par';
              const isParaguayIntermedia = selectedComp === 'liga_par_2';
              const isPeruLeague = selectedComp === 'liga_per';
              const isPeruLiga2 = selectedComp === 'liga_per_2';
              const isUruguayLeague = selectedComp === 'liga_uru';
              const isUruguaySegunda = selectedComp === 'liga_uru_2';
              const isVenezuelaLeague = selectedComp === 'liga_ven';
              const isVenezuelaSegunda = selectedComp === 'liga_ven_2';
              const effectiveSlice =
                !isArgentinaLeague &&
                !isColombiaLeague &&
                !isParaguayLeague &&
                !isParaguayIntermedia &&
                !isUruguayLeague &&
                !isUruguaySegunda &&
                tableSliceFilter === 'promedios'
                  ? 'geral'
                  : !isUruguayLeague && !isUruguaySegunda && tableSliceFilter === 'inicial'
                  ? 'geral'
                  : !isPrimeraNacional &&
                    !isVenezuelaSegunda &&
                    (tableSliceFilter === 'zona_a' || tableSliceFilter === 'zona_b')
                  ? 'geral'
                  : tableSliceFilter;

              // Dynamic split standings computation (1º Turno / Apertura · 2º Turno / Clausura · Promedios · Zonas A/B · Em casa · Fora)
              const regularLeagueFixtures = currentFixtures.filter((f) =>
                isArgentinaLeague
                  ? isArgentinaRegularFixture(f)
                  : isPrimeraNacional
                  ? isPrimeraNacionalRegularFixture(f)
                  : isChilePrimeraB
                  ? isChilePrimeraBRegularFixture(f)
                  : isColombiaLeague
                  ? isColombiaRegularFixture(f)
                  : isColombiaPrimeraB
                  ? isColombiaBRegularFixture(f)
                  : isEcuadorLeague
                  ? isEcuadorRegularFixture(f)
                  : isEcuadorSerieB
                  ? isEcuadorBRegularFixture(f)
                  : !f.cupPhase || isUefaLeaguePhase
              );
              const maxLeagueRound = regularLeagueFixtures.reduce(
                (max, f) => Math.max(max, f.round || 0),
                0
              );
              const halfRoundCutoff = isArgentinaLeague
                ? 15
                : isColombiaLeague
                ? 19
                : isColombiaPrimeraB
                ? 15
                : isEcuadorLeague
                ? 15
                : isEcuadorSerieB
                ? 11
                : Math.max(1, Math.ceil(maxLeagueRound / 2));

              const argPromediosRows = isArgentinaLeague
                ? computeArgentinaPromedios(baseOrderedStandings, argentinaPromediosHistory)
                : [];
              const argPromediosByClub = new Map(argPromediosRows.map((r) => [r.teamId, r]));
              const argRelegatedSet = new Set(
                isArgentinaLeague
                  ? computeArgentinaRelegatedIds(baseOrderedStandings, argentinaPromediosHistory)
                  : []
              );
              const argChamps = isArgentinaLeague
                ? resolveArgentinaChampions(currentFixtures, baseOrderedStandings)
                : null;
              const arg2Outcome = isPrimeraNacional
                ? resolvePrimeraNacionalOutcome(currentFixtures, baseOrderedStandings, clubs)
                : null;

              const colReclasificacion = isColombiaLeague
                ? computeColombiaReclasificacion(currentFixtures, baseOrderedStandings)
                : [];
              const colPromediosRows = isColombiaLeague
                ? computeColombiaPromedios(
                    colReclasificacion.length ? colReclasificacion : baseOrderedStandings,
                    colombiaPromediosHistory
                  )
                : [];
              const colRelegatedSet = new Set(
                isColombiaLeague
                  ? computeColombiaRelegatedIds(
                      colReclasificacion.length ? colReclasificacion : baseOrderedStandings,
                      colombiaPromediosHistory
                    )
                  : []
              );
              const colChamps = isColombiaLeague
                ? resolveColombiaChampions(currentFixtures, colReclasificacion)
                : null;
              const colBReclasificacion = isColombiaPrimeraB
                ? computeColombiaBReclasificacion(currentFixtures, baseOrderedStandings)
                : [];
              const col2Outcome = isColombiaPrimeraB
                ? resolveColombiaBOutcome(currentFixtures, baseOrderedStandings)
                : null;
              const equOutcome = isEcuadorLeague
                ? resolveEcuadorSeasonOutcome(currentFixtures, baseOrderedStandings)
                : null;
              const equ2Outcome = isEcuadorSerieB
                ? resolveEcuadorBOutcome(currentFixtures, baseOrderedStandings)
                : null;
              const parCurYear = saSeasonYear ?? seasonYear;
              const parCumulative = isParaguayLeague
                ? computeParaguayCumulativeStandings(currentFixtures, baseOrderedStandings)
                : [];
              const parApertura = isParaguayLeague
                ? computeParaguaySplitStandings(currentFixtures, baseOrderedStandings, 'apertura')
                : [];
              const parClausura = isParaguayLeague
                ? computeParaguaySplitStandings(currentFixtures, baseOrderedStandings, 'clausura')
                : [];
              const parTeamIds = (parCumulative.length ? parCumulative : baseOrderedStandings).map((s) => s.teamId);
              const parPromediosRows = isParaguayLeague
                ? computeParaguayPromediosDesc(
                    parTeamIds,
                    parCumulative.length ? parCumulative : baseOrderedStandings,
                    paraguayPromediosHistory,
                    parCurYear
                  )
                : [];
              const parRelegatedSet = new Set(
                isParaguayLeague
                  ? computeParaguayRelegatedIds(
                      parTeamIds,
                      parCumulative.length ? parCumulative : baseOrderedStandings,
                      paraguayPromediosHistory,
                      parCurYear,
                      2
                    )
                  : []
              );
              const parChamps = isParaguayLeague
                ? resolveParaguayChampions(currentFixtures, parCumulative)
                : null;
              const parBTeamIds = baseOrderedStandings.map((s) => s.teamId);
              const parBPromediosRows = isParaguayIntermedia
                ? computeParaguayPromediosDesc(
                    parBTeamIds,
                    baseOrderedStandings,
                    paraguayBPromediosHistory,
                    parCurYear
                  )
                : [];
              const parBOutcome = isParaguayIntermedia
                ? resolveParaguayBOutcome(
                    currentFixtures,
                    baseOrderedStandings,
                    paraguayBPromediosHistory,
                    parCurYear
                  )
                : null;
              const parBRelegatedSet = new Set(parBOutcome?.relegatedIds || []);
              const perCumulative = isPeruLeague
                ? computePeruCumulativeStandings(currentFixtures, baseOrderedStandings)
                : [];
              const perApertura = isPeruLeague
                ? computePeruSplitStandings(currentFixtures, baseOrderedStandings, 'apertura')
                : [];
              const perClausura = isPeruLeague
                ? computePeruSplitStandings(currentFixtures, baseOrderedStandings, 'clausura')
                : [];
              const perChamps = isPeruLeague
                ? resolvePeruChampions(currentFixtures, perCumulative)
                : null;
              const per2Outcome = isPeruLiga2
                ? resolvePeruBOutcome(baseOrderedStandings)
                : null;
              const uruAnnual = isUruguayLeague
                ? computeUruguayAnnualStandings(currentFixtures, baseOrderedStandings)
                : [];
              const uruInicial = isUruguayLeague
                ? computeUruguaySplitStandings(currentFixtures, baseOrderedStandings, 'inicial')
                : [];
              const uruApertura = isUruguayLeague
                ? computeUruguaySplitStandings(currentFixtures, baseOrderedStandings, 'apertura')
                : [];
              const uruClausura = isUruguayLeague
                ? computeUruguaySplitStandings(currentFixtures, baseOrderedStandings, 'clausura')
                : [];
              const uruOutcome = isUruguayLeague
                ? resolveUruguaySeasonOutcome(currentFixtures, uruAnnual)
                : null;
              const uruPromediosRows = isUruguayLeague
                ? computeUruguayPromediosDesc(
                    uruAnnual.map((s) => s.teamId),
                    uruAnnual,
                    uruguayPromediosHistory,
                    saSeasonYear ?? seasonYear
                  )
                : [];
              const uruRelegatedSet = new Set(
                isUruguayLeague
                  ? computeUruguayRelegatedIds(
                      uruAnnual.map((s) => s.teamId),
                      uruAnnual,
                      uruguayPromediosHistory,
                      saSeasonYear ?? seasonYear,
                      3
                    )
                  : []
              );
              const uruBAnnual = isUruguaySegunda
                ? computeUruguayBAnnualStandings(currentFixtures, baseOrderedStandings)
                : [];
              const uruBCompStandings = isUruguaySegunda
                ? computeUruguayBAnnualStandings(
                    currentFixtures.filter(isUruguayBCompetenciaGroupFixture),
                    baseOrderedStandings
                  )
                : [];
              const uruBPromediosRows = isUruguaySegunda
                ? computeUruguayBPromediosDesc(
                    uruBAnnual.map((s) => s.teamId),
                    uruBAnnual,
                    uruguayBPromediosHistory,
                    saSeasonYear ?? seasonYear
                  )
                : [];
              const uruBOutcome = isUruguaySegunda
                ? resolveUruguayBOutcome(
                    currentFixtures,
                    uruBAnnual,
                    uruguayBPromediosHistory,
                    saSeasonYear ?? seasonYear
                  )
                : null;
              const uruBRelegatedSet = new Set(uruBOutcome?.relegatedIds || []);
              const venAnnual = isVenezuelaLeague
                ? computeVenezuelaAnnualStandings(currentFixtures, baseOrderedStandings)
                : [];
              const venApertura = isVenezuelaLeague
                ? computeVenezuelaSplitStandings(currentFixtures, baseOrderedStandings, 'apertura')
                : [];
              const venClausura = isVenezuelaLeague
                ? computeVenezuelaSplitStandings(currentFixtures, baseOrderedStandings, 'clausura')
                : [];
              const venOutcome = isVenezuelaLeague
                ? resolveVenezuelaSeasonOutcome(currentFixtures, venAnnual)
                : null;
              const venBOverall = isVenezuelaSegunda
                ? computeVenezuelaBOverallStandings(currentFixtures, baseOrderedStandings)
                : [];
              const venBOcc = isVenezuelaSegunda
                ? computeVenezuelaBGroupStandings(currentFixtures, 'occidental')
                : [];
              const venBOri = isVenezuelaSegunda
                ? computeVenezuelaBGroupStandings(currentFixtures, 'oriental')
                : [];
              const venBOutcome = isVenezuelaSegunda
                ? resolveVenezuelaBOutcome(currentFixtures, venBOverall)
                : null;

              const orderedTableStandings: Standing[] =
                isPrimeraNacional && effectiveSlice === 'zona_a'
                  ? computePrimeraNacionalZoneStandings(
                      baseOrderedStandings,
                      currentFixtures,
                      clubs,
                      'A'
                    )
                  : isPrimeraNacional && effectiveSlice === 'zona_b'
                  ? computePrimeraNacionalZoneStandings(
                      baseOrderedStandings,
                      currentFixtures,
                      clubs,
                      'B'
                    )
                  : isPrimeraNacional && effectiveSlice === 'geral'
                  ? sortPrimeraNacionalStandings(baseOrderedStandings)
                  : isVenezuelaSegunda && effectiveSlice === 'zona_a'
                  ? venBOcc
                  : isVenezuelaSegunda && effectiveSlice === 'zona_b'
                  ? venBOri
                  : isVenezuelaSegunda && effectiveSlice === 'geral'
                  ? venBOverall
                  : isVenezuelaLeague && effectiveSlice === 'geral'
                  ? venAnnual
                  : isVenezuelaLeague && effectiveSlice === 'turno1'
                  ? venApertura
                  : isVenezuelaLeague && effectiveSlice === 'turno2'
                  ? venClausura
                  : isColombiaLeague && (effectiveSlice === 'geral' || effectiveSlice === 'promedios')
                  ? colReclasificacion
                  : isColombiaPrimeraB && effectiveSlice === 'geral'
                  ? colBReclasificacion
                  : isParaguayLeague && effectiveSlice === 'geral'
                  ? parCumulative
                  : isParaguayLeague && effectiveSlice === 'turno1'
                  ? parApertura
                  : isParaguayLeague && effectiveSlice === 'turno2'
                  ? parClausura
                  : isPeruLeague && effectiveSlice === 'geral'
                  ? perCumulative
                  : isPeruLeague && effectiveSlice === 'turno1'
                  ? perApertura
                  : isPeruLeague && effectiveSlice === 'turno2'
                  ? perClausura
                  : isUruguayLeague && effectiveSlice === 'geral'
                  ? uruAnnual
                  : isUruguayLeague && effectiveSlice === 'inicial'
                  ? uruInicial
                  : isUruguayLeague && effectiveSlice === 'turno1'
                  ? uruApertura
                  : isUruguayLeague && effectiveSlice === 'turno2'
                  ? uruClausura
                  : isUruguaySegunda && effectiveSlice === 'geral'
                  ? uruBAnnual
                  : isUruguaySegunda && effectiveSlice === 'inicial'
                  ? uruBCompStandings
                  : effectiveSlice === 'geral' || effectiveSlice === 'promedios'
                  ? baseOrderedStandings
                  : baseOrderedStandings
                      .map((baseSt) => {
                        let played = 0;
                        let won = 0;
                        let drawn = 0;
                        let lost = 0;
                        let goalsFor = 0;
                        let goalsAgainst = 0;
                        let points = 0;
                        const form: ('V' | 'E' | 'D')[] = [];

                        for (const f of regularLeagueFixtures) {
                          if (!f.played || f.homeScore === null || f.awayScore === null) continue;
                          if (isColombiaLeague) {
                            if (tableSliceFilter === 'turno1' && !isColombiaAperturaRegularFixture(f)) continue;
                            if (tableSliceFilter === 'turno2' && !isColombiaFinalizacionRegularFixture(f)) continue;
                          } else if (isColombiaPrimeraB) {
                            if (tableSliceFilter === 'turno1' && !isColombiaBTorneoIRegularFixture(f)) continue;
                            if (tableSliceFilter === 'turno2' && !isColombiaBTorneoIIRegularFixture(f)) continue;
                          } else {
                            if (tableSliceFilter === 'turno1' && f.round > halfRoundCutoff) continue;
                            if (tableSliceFilter === 'turno2' && f.round <= halfRoundCutoff) continue;
                          }

                          const isHome = f.homeTeamId === baseSt.teamId;
                          const isAway = f.awayTeamId === baseSt.teamId;
                          if (!isHome && !isAway) continue;
                          if (tableSliceFilter === 'casa' && !isHome) continue;
                          if (tableSliceFilter === 'fora' && !isAway) continue;

                          const gf = isHome ? f.homeScore : f.awayScore;
                          const ga = isHome ? f.awayScore : f.homeScore;
                          played += 1;
                          goalsFor += gf;
                          goalsAgainst += ga;
                          if (gf > ga) {
                            won += 1;
                            points += 3;
                            form.push('V');
                          } else if (gf === ga) {
                            drawn += 1;
                            points += 1;
                            form.push('E');
                          } else {
                            lost += 1;
                            form.push('D');
                          }
                        }

                        return {
                          ...baseSt,
                          played,
                          won,
                          drawn,
                          lost,
                          goalsFor,
                          goalsAgainst,
                          goalDifference: goalsFor - goalsAgainst,
                          points,
                          form: form.slice(-5),
                        };
                      })
                      .sort((a, b) =>
                        isPrimeraNacional
                          ? b.points - a.points ||
                            b.goalDifference - a.goalDifference ||
                            b.goalsFor - a.goalsFor ||
                            b.won - a.won
                          : b.points - a.points ||
                            b.won - a.won ||
                            b.goalDifference - a.goalDifference ||
                            b.goalsFor - a.goalsFor
                      );

              const leagueQual = conmebolReport.byLeague[selectedComp];
              const libEntryByClub = new Map(
                (leagueQual?.libertadoresClubs || []).map((e) => [e.clubId, e])
              );
              const sulaEntryByClub = new Map(
                (leagueQual?.sulamericanaClubs || []).map((e) => [e.clubId, e])
              );

              const euQual = selectedEuMeta
                ? uefaReport.byLeague[selectedEuMeta.id]
                : undefined;
              const uclClubSet = new Set(euQual?.uclIds || []);
              const uelClubSet = new Set(euQual?.uelIds || []);
              const ueclClubSet = new Set(euQual?.ueclIds || []);

              const wlQual = selectedWlMeta
                ? worldReport.byLeague[selectedWlMeta.id]
                : undefined;
              const wlIntClubSet = new Set(wlQual?.internationalIds || []);

              const promotionCount = isUefaLeaguePhase
                ? 8
                : selectedEuMeta
                ? selectedEuMeta.promotionSlots
                : selectedWlMeta
                ? 0
                : leagueQual
                ? 0
                : 4;
              const relegationCount = isUefaLeaguePhase
                ? 12
                : selectedEuMeta
                ? selectedEuMeta.relegationSlots
                : selectedSaMeta
                ? selectedSaMeta.relegationSlots
                : selectedWlMeta
                ? selectedWlMeta.relegationSlots
                : 4;
              const showInternationalColumns = Boolean(
                selectedSaMeta || selectedEuMeta || selectedWlMeta || isUefaLeaguePhase
              );

              const sliceTabs: Array<{
                id: 'geral' | 'inicial' | 'turno1' | 'turno2' | 'promedios' | 'zona_a' | 'zona_b' | 'casa' | 'fora';
                label: string;
              }> = isUefaLeaguePhase
                ? [
                    { id: 'geral', label: 'Geral' },
                    { id: 'casa', label: 'Em casa' },
                    { id: 'fora', label: 'Fora' },
                  ]
                : isArgentinaLeague
                ? [
                    { id: 'geral', label: 'Geral (R1–30)' },
                    { id: 'turno1', label: 'Apertura (R1–15)' },
                    { id: 'turno2', label: 'Clausura (R16–30)' },
                    { id: 'promedios', label: 'Promedios (3 Temp.)' },
                    { id: 'casa', label: 'Em casa' },
                    { id: 'fora', label: 'Fora' },
                  ]
                : isColombiaLeague
                ? [
                    { id: 'geral', label: 'Reclasificación' },
                    { id: 'turno1', label: 'Apertura (R1–19)' },
                    { id: 'turno2', label: 'Finalización (R28–46)' },
                    { id: 'promedios', label: 'Promedios (3 Temp.)' },
                    { id: 'casa', label: 'Em casa' },
                    { id: 'fora', label: 'Fora' },
                  ]
                : isColombiaPrimeraB
                ? [
                    { id: 'geral', label: 'Reclasificación' },
                    { id: 'turno1', label: 'Torneo I (R1–15)' },
                    { id: 'turno2', label: 'Torneo II (R24–38)' },
                    { id: 'casa', label: 'Em casa' },
                    { id: 'fora', label: 'Fora' },
                  ]
                : isParaguayLeague
                ? [
                    { id: 'geral', label: 'Acumulada (44R)' },
                    { id: 'turno1', label: 'Apertura (R1–22)' },
                    { id: 'turno2', label: 'Clausura (R23–44)' },
                    { id: 'promedios', label: 'Promedios (Z-2)' },
                    { id: 'casa', label: 'Em casa' },
                    { id: 'fora', label: 'Fora' },
                  ]
                : isParaguayIntermedia
                ? [
                    { id: 'geral', label: 'Intermedia (30R)' },
                    { id: 'promedios', label: 'Promedios (Z-3)' },
                    { id: 'casa', label: 'Em casa' },
                    { id: 'fora', label: 'Fora' },
                  ]
                : isPeruLeague
                ? [
                    { id: 'geral', label: 'Acumulada (34R)' },
                    { id: 'turno1', label: 'Apertura (R1–17)' },
                    { id: 'turno2', label: 'Clausura (R18–34)' },
                    { id: 'casa', label: 'Em casa' },
                    { id: 'fora', label: 'Fora' },
                  ]
                : isPeruLiga2
                ? [
                    { id: 'geral', label: 'Liga 2 (34R)' },
                    { id: 'casa', label: 'Em casa' },
                    { id: 'fora', label: 'Fora' },
                  ]
                : isUruguayLeague
                ? [
                    { id: 'geral', label: 'Anual (37R)' },
                    { id: 'inicial', label: 'Inicial (R1–7)' },
                    { id: 'turno1', label: 'Apertura (R9–23)' },
                    { id: 'turno2', label: 'Clausura (R24–38)' },
                    { id: 'promedios', label: 'Promedios (Z-3)' },
                    { id: 'casa', label: 'Em casa' },
                    { id: 'fora', label: 'Fora' },
                  ]
                : isUruguaySegunda
                ? [
                    { id: 'geral', label: 'Anual (32R)' },
                    { id: 'inicial', label: 'Competencia' },
                    { id: 'promedios', label: 'Promedios (Z-2)' },
                    { id: 'casa', label: 'Em casa' },
                    { id: 'fora', label: 'Fora' },
                  ]
                : isVenezuelaLeague
                ? [
                    { id: 'geral', label: 'Acumulada (26R)' },
                    { id: 'turno1', label: 'Apertura (R1–13)' },
                    { id: 'turno2', label: 'Clausura (R20–32)' },
                    { id: 'casa', label: 'Em casa' },
                    { id: 'fora', label: 'Fora' },
                  ]
                : isVenezuelaSegunda
                ? [
                    { id: 'geral', label: 'Geral (17)' },
                    { id: 'zona_a', label: 'Centro-Ocidental (8)' },
                    { id: 'zona_b', label: 'Centro-Oriental (9)' },
                    { id: 'casa', label: 'Em casa' },
                    { id: 'fora', label: 'Fora' },
                  ]
                : isPrimeraNacional
                ? [
                    { id: 'zona_a', label: 'Zona A (18)' },
                    { id: 'zona_b', label: 'Zona B (18)' },
                    { id: 'geral', label: 'Geral (36)' },
                    { id: 'casa', label: 'Em casa' },
                    { id: 'fora', label: 'Fora' },
                  ]
                : [
                    { id: 'geral', label: 'Geral' },
                    { id: 'turno1', label: '1º turno' },
                    { id: 'turno2', label: '2º turno' },
                    { id: 'casa', label: 'Em casa' },
                    { id: 'fora', label: 'Fora' },
                  ];

              return (
                <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                  {/* Minimalist Quick Filter Bar (Geral · 1º turno / Apertura · 2º turno / Clausura · Promedios · Em casa · Fora) */}
                  <div className="px-4 pt-3.5 pb-3 border-b border-slate-800 bg-slate-950 flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-xl overflow-x-auto max-w-full">
                      {sliceTabs.map((tab) => {
                        const isActive = effectiveSlice === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              setTableSliceFilter(tab.id);
                            }}
                            className={`relative px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                              isActive
                                ? 'bg-white/[0.09] text-white'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            <span>{tab.label}</span>
                            {isActive && (
                              <span className="absolute left-3 right-3 bottom-0.5 h-[2px] rounded-full bg-[#7ee259]" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                      {effectiveSlice === 'geral'
                        ? isArgentinaLeague
                          ? `${orderedTableStandings.length} clubes · 30 rodadas (Clássicos na R30)`
                          : isColombiaLeague
                          ? 'Reclasificación · soma de todas as fases (Apertura + Finalización)'
                          : isColombiaPrimeraB
                          ? 'Reclasificación · 16 clubes · 2 acessos · sem rebaixamento'
                          : isParaguayLeague
                          ? 'APF · 12 clubes · Apertura + Clausura · Desempate H2H · Z-2 Promedio'
                          : isParaguayIntermedia
                          ? 'APF · 16 clubes · 30R (mar–out) · 2 acessos · Z-3 Promedio · Sub-25 / 1.300 min Sub-19'
                          : isPeruLeague
                          ? 'FPF · 18 clubes · 6 estrang. (5 em campo) · 1 Sub-23 · 2.200 min Sub-20 · Z-2'
                          : isPeruLiga2
                          ? 'FPF · 18 clubes · 34R · 2 acessos (filiais bloqueadas) · Z-2 Liga 3'
                          : isUruguayLeague
                          ? 'AUF · 16 clubes · 37 jogos (Inicial + Apertura + Clausura) · Z-3 Promedios (2 temp.)'
                          : isUruguaySegunda
                          ? 'AUF · 14 clubes · 32 jogos (Competencia + Regular) + Playoffs 3º acesso · Z-2 Promedios'
                          : isVenezuelaLeague
                          ? 'FVF · 14 clubes · Apertura/Clausura (13R + QF/SF/Final ida/volta) + Final Absoluta · Z-1'
                          : isVenezuelaSegunda
                          ? 'FVF · 17 clubes · 2 grupos (4 turnos) + Repescagem + Mata-mata · 1 acesso (filiais bloqueadas)'
                          : isPrimeraNacional
                          ? 'Tabela Geral · Pontos → SG → GP → V'
                          : `${orderedTableStandings.length} clubes`
                        : effectiveSlice === 'inicial'
                        ? isUruguayLeague
                          ? 'Torneo Inicial (Copa de la Liga AUF · 2 grupos de 8 + final) · Vaga Sul-Americana'
                          : 'Torneo Competencia (2 grupos de 7 + final) · Soma na Anual e garante vaga nos playoffs'
                        : effectiveSlice === 'zona_a'
                        ? isVenezuelaSegunda
                          ? 'Centro-Ocidental (8) · 4 turnos · 1º–3º Quartas diretas · 4º Repescagem'
                          : 'Zona A (18) · 1º Final · 2º–8º Reducido · 17º–18º Rebaixamento'
                        : effectiveSlice === 'zona_b'
                        ? isVenezuelaSegunda
                          ? 'Centro-Oriental (9) · 4 turnos · 1º–4º Quartas diretas · 5º Repescagem'
                          : 'Zona B (18) · 1º Final · 2º–8º Reducido · 17º–18º Rebaixamento'
                        : effectiveSlice === 'turno1'
                        ? isArgentinaLeague
                          ? 'Apertura (R1–15) · Top 16 vão às Oitavas'
                          : isColombiaLeague
                          ? 'Apertura (19 rodadas) · Top 8 vão aos Quadrangulares'
                          : isColombiaPrimeraB
                          ? 'Torneo I (15 rodadas) · Top 8 vão aos Quadrangulares'
                          : isParaguayLeague
                          ? 'Apertura (29/jan–27/jun · 22 rodadas) · Campeão vai à Libertadores'
                          : isPeruLeague
                          ? 'Apertura (R1–17) · Bolsa Sub-20: 1.100 min (teto 120/jogo)'
                          : isUruguayLeague
                          ? 'Apertura (20/mar–04/jul · 15R) · Campeão vai à Semifinal'
                          : isVenezuelaLeague
                          ? 'Apertura (13R · 22/jan–18/abr) · Top 8 vão às Quartas ida/volta'
                          : `Rodadas 1–${halfRoundCutoff}`
                        : effectiveSlice === 'turno2'
                        ? isArgentinaLeague
                          ? 'Clausura (R16–30, tabela zerada) · Top 16 vão às Oitavas'
                          : isColombiaLeague
                          ? 'Finalización (19 rodadas) · Top 8 vão aos Quadrangulares'
                          : isColombiaPrimeraB
                          ? 'Torneo II (15 rodadas) · Top 8 vão aos Quadrangulares'
                          : isParaguayLeague
                          ? 'Clausura (16/jul–5/dez · 22 rodadas) · Campeão vai à Libertadores'
                          : isPeruLeague
                          ? 'Clausura (R18–34) · Bolsa Sub-20: 1.100 min (teto 120/jogo)'
                          : isUruguayLeague
                          ? 'Clausura (07/ago–14/nov · 15R) · Campeão vai à Semifinal'
                          : isVenezuelaLeague
                          ? 'Clausura (13R · 10/jul–03/out) · Top 8 vão às Quartas ida/volta'
                          : `Rodadas ${halfRoundCutoff + 1}–${maxLeagueRound}`
                        : effectiveSlice === 'promedios'
                        ? isColombiaLeague
                          ? 'Média de pontos das últimas 3 temporadas · 2 piores caem'
                          : isParaguayLeague
                          ? 'Média APF das últimas 3 temporadas (2025–2027) · 2 piores caem'
                          : isParaguayIntermedia
                          ? 'Média APF na División Intermedia · 3 piores caem para a 3ª divisão'
                          : isUruguayLeague
                          ? 'Média AUF das últimas 2 temporadas · 3 piores caem para a Segunda División'
                          : isUruguaySegunda
                          ? 'Média AUF (2026 + 2027) · 2 piores caem para a Primera Divisional C'
                          : 'Média de pontos das últimas 3 temporadas · pior cai'
                        : effectiveSlice === 'casa'
                        ? 'Desempenho como Mandante'
                        : 'Desempenho como Visitante'}
                    </div>
                  </div>

                  <div className="px-4 py-3 bg-[#0b0e14] border-b border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <h2 className="font-bold text-white text-sm flex items-center gap-2">
                      <CompetitionCrest meta={compMeta} size="xs" />
                      <span>
                        {isUefaLeaguePhase ? `${compMeta.name} · Fase de Liga` : compMeta.name}
                      </span>
                      <span className="text-slate-500 font-mono tabular-nums text-xs">
                        · {orderedTableStandings.length} clubes
                        {isUefaLeaguePhase
                          ? ` · ${
                              selectedComp === 'conference_league' ? '6 rodadas' : '8 rodadas'
                            }`
                          : ''}
                      </span>
                    </h2>

                    {/* Zone legend */}
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                      {isUefaLeaguePhase ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
                            <span>Oitavas Direto (1º–8º)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-sky-400" />
                            <span>Playoffs Cabeça (9º–16º)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-amber-400" />
                            <span>Playoffs (17º–24º)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                            <span>Eliminado (25º–36º)</span>
                          </span>
                        </>
                      ) : selectedWlMeta ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-amber-400" />
                            <span>1º · Campeão & Vaga Mundial de Clubes</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
                            <span>
                                {selectedWlMeta.macroRegion === 'AFRICA'
                                  ? '2º CAF Champions · 3º Confederações (+ Copa)'
                                  : selectedWlMeta.id === 'sau_pro'
                                  ? 'AFC Champions (5 Oeste) + FIFA'
                                  : selectedWlMeta.id === 'rus_premier'
                                  ? 'AFC Champions (4 Oeste) + FIFA'
                                  : selectedWlMeta.id === 'jpn_j1'
                                  ? 'AFC Champions (5 Leste) + FIFA'
                                  : `Champions Internacional FIFA (G-${selectedWlMeta.internationalBerths}${
                                      wlQual?.extraTitleHolderSpot ? ' +1' : ''
                                    })`}
                            </span>
                          </span>
                          {relegationCount > 0 ? (
                            <span className="flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                              <span>Rebaixamento (Z-{relegationCount})</span>
                            </span>
                          ) : (
                            <span className="flex items-center gap-1.5 text-slate-500">
                              <span>Liga Franqueada · Sem Rebaixamento</span>
                            </span>
                          )}
                        </>
                      ) : selectedEuMeta && selectedEuMeta.tier === 1 ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-indigo-400" />
                            <span>
                              Champions League ({selectedEuMeta.uclBerths}
                              {selectedEuMeta.uclPlayoffBerths
                                ? ` + ${selectedEuMeta.uclPlayoffBerths} Playoff`
                                : ''}
                              )
                            </span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-amber-400" />
                            <span>
                              Europa League ({selectedEuMeta.uelBerths} Liga
                              {selectedEuMeta.uelPlayoffBerths
                                ? ` + ${selectedEuMeta.uelPlayoffBerths} Playoff`
                                : ` + ${EUROPEAN_LEAGUE_DOMESTIC_CUP[selectedEuMeta.id]?.cupName || 'Copa'}`}
                              )
                            </span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
                            <span>
                              Conference League ({selectedEuMeta.ueclBerths}
                              {selectedEuMeta.ueclPlayoffBerths
                                ? ` + ${selectedEuMeta.ueclPlayoffBerths} Playoff`
                                : ''}
                              )
                            </span>
                          </span>
                          {selectedComp === 'ger_bundesliga' && (
                            <span className="flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded bg-orange-400" />
                              <span>Playoff de Rebaixamento (16º vs 3º 2. Bundesliga · Ida/Volta)</span>
                            </span>
                          )}
                          {selectedComp === 'fra_ligue1' && (
                            <span className="flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded bg-orange-400" />
                              <span>Barrage de Rebaixamento (16º vs Vencedor Play-offs Ligue 2 · Ida/Volta)</span>
                            </span>
                          )}
                          {relegationCount > 0 && (
                            <span className="flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                              <span>Rebaixamento (Z-{relegationCount})</span>
                            </span>
                          )}
                        </>
                      ) : selectedComp === 'ger_bundesliga2' ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
                            <span>Acesso Direto à Bundesliga (1º–2º)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-sky-400" />
                            <span>Playoff de Acesso (3º vs 16º Bundesliga · Ida e Volta)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                            <span>Rebaixamento (16º–18º · 3 times)</span>
                          </span>
                        </>
                      ) : selectedComp === 'por_liga2' ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
                            <span>Acesso Direto à Primeira Liga (1º–2º elegíveis)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-sky-400" />
                            <span>Play-off de Subida (3º elegível vs 16º Primeira Liga · Ida e Volta)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-slate-500" />
                            <span>Equipas B (Benfica B, Sporting B, Porto B · sem subida)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-orange-400" />
                            <span>Play-off de Manutenção Liga 3 (16º)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                            <span>Descida Direta Liga 3 (17º–18º)</span>
                          </span>
                        </>
                      ) : selectedComp === 'ned_eerste' ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
                            <span>Acesso Direto à Eredivisie (1º–2º elegíveis)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-sky-400" />
                            <span>Nacompetitie (4 Campeões de Período R1–R36 + 2 melhores gerais + 16º Eredivisie)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-slate-500" />
                            <span>Times Jong (Ajax, PSV, AZ, Utrecht · sem subida/play-offs)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-amber-400/70" />
                            <span>Sem rebaixamento comum (KNVB)</span>
                          </span>
                        </>
                      ) : selectedComp === 'bel_challenger_pro' ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
                            <span>Acesso Direto à Jupiler Pro League (1º elegível)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-sky-400" />
                            <span>Promotion Play-offs (2º–5º elegíveis · ida e volta)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-slate-500" />
                            <span>Equipes Sub-23 (não sobem · caem normalmente)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                            <span>Rebaixamento Direto (14º–15º · sem proteção sub-23)</span>
                          </span>
                        </>
                      ) : selectedComp === 'fra_ligue2' ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
                            <span>Acesso Direto à Ligue 1 (1º–2º)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-sky-400" />
                            <span>Play-offs de Acesso (3º–5º · Jogo Único + Barrage vs 16º Ligue 1)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                            <span>Rebaixamento (16º–18º · 3 times)</span>
                          </span>
                        </>
                      ) : selectedComp === 'esp_laliga2' ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
                            <span>Acesso Direto à LaLiga (1º–2º)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-sky-400" />
                            <span>Play-offs de Acesso (3º–6º · Semis e Final em Ida e Volta)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                            <span>Rebaixamento à Primera Federación (19º–22º · 4 times)</span>
                          </span>
                        </>
                      ) : selectedComp === 'ita_serie_b' ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
                            <span>Acesso Direto à Serie A (1º–2º · 3º se abrir 15+ pts)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-sky-400" />
                            <span>Playoffs de Acesso (3º–8º · Quartas, Semis e Final em Ida e Volta)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-orange-400" />
                            <span>Playout de Rebaixamento (16º × 17º · Ida e Volta)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                            <span>Rebaixamento Direto à Serie C (18º–20º)</span>
                          </span>
                        </>
                      ) : selectedComp === 'eng_championship' ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
                            <span>Acesso Direto à Premier League (1º–2º)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-sky-400" />
                            <span>Playoffs de Acesso (3º–8º · R1 Jogo Único, Semis Ida/Volta e Final)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                            <span>Rebaixamento à League One (22º–24º)</span>
                          </span>
                        </>
                      ) : selectedComp === 'eng_league_one' ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
                            <span>Acesso Direto à Championship (1º–2º)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-sky-400" />
                            <span>Playoffs de Acesso (3º–6º · Semis Ida/Volta e Final)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                            <span>Rebaixamento à League Two (21º–24º)</span>
                          </span>
                        </>
                      ) : selectedComp === 'eng_league_two' ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
                            <span>Acesso Direto à League One (1º–3º)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-sky-400" />
                            <span>Playoffs de Acesso (4º–7º · Semis Ida/Volta e Final)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                            <span>Rebaixamento (23º–24º)</span>
                          </span>
                        </>
                      ) : selectedComp === 'serie_b' ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
                            <span>Acesso Direto à Série A (1º–2º)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-sky-400" />
                            <span>Playoff de Acesso (3º–6º · 3ºx6º e 4ºx5º Ida/Volta)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                            <span>Rebaixamento à Série C (17º–20º)</span>
                          </span>
                        </>
                      ) : selectedComp === 'serie_c' ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
                            <span>Acesso Direto à Série B (1º–3º)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-sky-400" />
                            <span>Playoff de Acesso (4º–7º · 4ºx7º e 5ºx6º Ida/Volta + Final Jogo Único)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                            <span>Rebaixamento à Série D (21º–24º)</span>
                          </span>
                        </>
                      ) : isPrimeraNacional ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
                            <span>Final pelo 1º Acesso (1º de cada zona)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-sky-400" />
                            <span>Torneio Reducido (2º–8º · + perdedor da Final nas Quartas)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                            <span>Rebaixamento (2 últimos/zona: B Metro ou Federal A)</span>
                          </span>
                        </>
                      ) : isBoliviaSegunda ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
                            <span>Acesso Direto à División Profesional (1º–2º)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                            <span>Rebaixamento (15º–16º · Z-2)</span>
                          </span>
                        </>
                      ) : isChilePrimeraB ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
                            <span>Campeão e Acesso Direto (1º · Cóndor)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-amber-400" />
                            <span>Liguilla · Semifinal direta (2º)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-sky-400" />
                            <span>Liguilla · Quartas (3º–8º)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                            <span>Rebaixamento (16º · Z-1)</span>
                          </span>
                        </>
                      ) : isColombiaPrimeraB ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
                            <span>Acesso à Liga BetPlay (2 vagas · Gran Final / Repechaje)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-sky-400" />
                            <span>Quadrangulares (Top 8 de cada Torneo)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-slate-500" />
                            <span>Sem rebaixamento para 3ª divisão</span>
                          </span>
                        </>
                      ) : isEcuadorSerieB ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
                            <span>Acesso à Serie A (2 melhores independentes)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-sky-400" />
                            <span>Hexagonal pelo Acesso (1º–6º)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-amber-500" />
                            <span>Filial (impedida de subir)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                            <span>Hexagonal da Permanência (7º–12º · Z-2 cai)</span>
                          </span>
                        </>
                      ) : isParaguayIntermedia ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
                            <span>Acesso direto à Copa de Primera (1º e 2º)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                            <span>Rebaixamento pelo Promedio (Z-3 · 3 piores)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-sky-400" />
                            <span>Sub-25 & 1.300 min Sub-19 (APF)</span>
                          </span>
                        </>
                      ) : isPeruLiga2 ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
                            <span>Acesso à Liga 1 (2 melhores independentes)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-amber-500" />
                            <span>Filial (Alianza Lima B / Sp. Huancayo B não sobem)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                            <span>Rebaixamento para a Liga 3 (Z-2)</span>
                          </span>
                        </>
                      ) : selectedEuMeta ? (
                        <>
                          {promotionCount > 0 && (
                            <span className="flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded bg-sky-400" />
                              <span>Acesso Direto (G-{promotionCount})</span>
                            </span>
                          )}
                          {relegationCount > 0 && (
                            <span className="flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                              <span>Rebaixamento (Z-{relegationCount})</span>
                            </span>
                          )}
                        </>
                      ) : leagueQual ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-amber-400" />
                            <span>
                              {leagueQual.country === 'Brasil'
                                ? 'Libertadores (7 vagas base: G4 + Campeão CdB nos Grupos · 5º + Vice CdB na Pré · até G8)'
                                : leagueQual.country === 'Argentina'
                                ? 'Libertadores (6 vagas: Apertura, Clausura, Liga Geral, Copa Arg + repasse Tabela Geral)'
                                : leagueQual.country === 'Colômbia'
                                ? 'Libertadores (4 vagas: Apertura e Finalización nos Grupos · 2 melhores Reclasificación Fase 2)'
                                : `Libertadores (${leagueQual.totalLibertadoresBerths} ${
                                    leagueQual.totalLibertadoresBerths === 1 ? 'vaga' : 'vagas'
                                  })`}
                            </span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-cyan-400" />
                            <span>
                              {leagueQual.country === 'Brasil'
                                ? 'Sul-Americana (6 vagas base: 6º–11º · até 14º com extras)'
                                : leagueQual.country === 'Argentina'
                                ? 'Sul-Americana (6 vagas · trava de rebaixamento)'
                                : leagueQual.country === 'Colômbia'
                                ? 'Sul-Americana (4 vagas: Copa BetPlay + 3 seguintes Reclasificación · trava de rebaixamento)'
                                : `Sul-Americana (${leagueQual.totalSulamericanaBerths} ${
                                    leagueQual.totalSulamericanaBerths === 1 ? 'vaga' : 'vagas'
                                  } · logo após Libertadores)`}
                            </span>
                          </span>
                          {relegationCount > 0 && (
                            <span className="flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                              <span>
                                {leagueQual.country === 'Argentina'
                                  ? 'Rebaixamento (2: último da geral + pior nos promedios)'
                                  : leagueQual.country === 'Colômbia'
                                  ? 'Rebaixamento (2 piores nos Promedios de 3 temp.)'
                                  : `Rebaixamento (Z-${relegationCount})`}
                              </span>
                            </span>
                          )}
                        </>
                      ) : (
                        <>
                          <span className="flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded bg-sky-400" /> Acesso (G-4)
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded bg-rose-500" /> Rebaixamento (Z-4)
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    {isArgentinaLeague && effectiveSlice === 'promedios' ? (
                      <table className="w-full min-w-[700px] text-left text-xs">
                        <thead className="bg-[#0a0d13] text-slate-400 uppercase tracking-wider font-semibold border-b border-white/[0.06]">
                          <tr>
                            <th className="py-3 px-3 w-12 text-center">#</th>
                            <th className="py-3 px-4">Clube</th>
                            <th className="py-3 px-3 text-center font-black text-white">Média</th>
                            <th className="py-3 px-3 text-center">Pts Total</th>
                            <th className="py-3 px-3 text-center">Jogos</th>
                            <th className="py-3 px-3 text-center">Temp.</th>
                            <th className="py-3 px-3 text-center">Pts Atual</th>
                            <th className="py-3 px-4 text-center">Situação</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.05] font-medium">
                          {argPromediosRows.map((row, idx) => {
                            const club = clubsByIdMap.get(row.teamId);
                            if (!club) return null;
                            const isUser = club.id === userClub.id;
                            const badgeCls = row.isRelegated
                              ? 'text-rose-200 bg-rose-950 font-bold border border-rose-700/50'
                              : idx === argPromediosRows.length - 1
                              ? 'text-amber-200 bg-amber-950 font-bold border border-amber-700/50'
                              : 'text-slate-400 bg-slate-900';
                            return (
                              <tr
                                key={row.teamId}
                                className={`transition-colors ${
                                  isUser ? 'bg-[#7ee259]/[0.09] font-bold' : 'hover:bg-white/[0.025]'
                                }`}
                              >
                                <td className="py-3 px-3 text-center">
                                  <span
                                    className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-xs tabular-nums ${badgeCls}`}
                                  >
                                    {idx + 1}
                                  </span>
                                </td>
                                <td className="py-3 px-4">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (onInspectClub) {
                                        soundEngine.playClick();
                                        onInspectClub(club.id);
                                      }
                                    }}
                                    className={`flex items-center gap-3 text-left group ${
                                      onInspectClub ? 'cursor-pointer' : ''
                                    }`}
                                  >
                                    <ClubCrest club={club} size="sm" rounded="md" />
                                    <span
                                      className={
                                        isUser
                                          ? 'text-[#7ee259] font-black'
                                          : 'text-white group-hover:text-[#7ee259] transition-colors'
                                      }
                                    >
                                      {club.name}
                                    </span>
                                  </button>
                                </td>
                                <td className="py-3 px-3 text-center font-black text-sky-400 font-mono text-sm tabular-nums">
                                  {row.average.toFixed(3)}
                                </td>
                                <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-200">
                                  {row.totalPoints}
                                </td>
                                <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-300">
                                  {row.totalPlayed}
                                </td>
                                <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-400">
                                  {row.seasonsCount}/3
                                </td>
                                <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-300">
                                  {row.currentSeasonPoints} ({row.currentSeasonPlayed}j)
                                </td>
                                <td className="py-3 px-4 text-center whitespace-nowrap">
                                  {row.isRelegatedByGeneral ? (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40">
                                      Rebaixado (Último Geral)
                                    </span>
                                  ) : row.isRelegatedByPromedio ? (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40">
                                      Rebaixado (Promedio) · Trava Sula
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-semibold text-emerald-400">
                                      Salvo
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    ) : isColombiaLeague && effectiveSlice === 'promedios' ? (
                      <table className="w-full min-w-[700px] text-left text-xs">
                        <thead className="bg-[#0a0d13] text-slate-400 uppercase tracking-wider font-semibold border-b border-white/[0.06]">
                          <tr>
                            <th className="py-3 px-3 w-12 text-center">#</th>
                            <th className="py-3 px-4">Clube</th>
                            <th className="py-3 px-3 text-center font-black text-white">Média</th>
                            <th className="py-3 px-3 text-center">Pts Total</th>
                            <th className="py-3 px-3 text-center">Jogos</th>
                            <th className="py-3 px-3 text-center">Temp.</th>
                            <th className="py-3 px-3 text-center">Pts Atual</th>
                            <th className="py-3 px-4 text-center">Situação</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.05] font-medium">
                          {colPromediosRows.map((row, idx) => {
                            const club = clubsByIdMap.get(row.teamId);
                            if (!club) return null;
                            const isUser = club.id === userClub.id;
                            const badgeCls = row.isRelegated
                              ? 'text-rose-200 bg-rose-950 font-bold border border-rose-700/50'
                              : idx === colPromediosRows.length - 3
                              ? 'text-amber-200 bg-amber-950 font-bold border border-amber-700/50'
                              : 'text-slate-400 bg-slate-900';
                            return (
                              <tr
                                key={row.teamId}
                                className={`transition-colors ${
                                  isUser ? 'bg-[#7ee259]/[0.09] font-bold' : 'hover:bg-white/[0.025]'
                                }`}
                              >
                                <td className="py-3 px-3 text-center">
                                  <span
                                    className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-xs tabular-nums ${badgeCls}`}
                                  >
                                    {idx + 1}
                                  </span>
                                </td>
                                <td className="py-3 px-4">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (onInspectClub) {
                                        soundEngine.playClick();
                                        onInspectClub(club.id);
                                      }
                                    }}
                                    className={`flex items-center gap-3 text-left group ${
                                      onInspectClub ? 'cursor-pointer' : ''
                                    }`}
                                  >
                                    <ClubCrest club={club} size="sm" rounded="md" />
                                    <span
                                      className={
                                        isUser
                                          ? 'text-[#7ee259] font-black'
                                          : 'text-white group-hover:text-[#7ee259] transition-colors'
                                      }
                                    >
                                      {club.name}
                                    </span>
                                  </button>
                                </td>
                                <td className="py-3 px-3 text-center font-black text-amber-400 font-mono text-sm tabular-nums">
                                  {row.average.toFixed(3)}
                                </td>
                                <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-200">
                                  {row.totalPoints}
                                </td>
                                <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-300">
                                  {row.totalPlayed}
                                </td>
                                <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-400">
                                  {row.seasonsCount}/3
                                </td>
                                <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-300">
                                  {row.currentSeasonPoints} ({row.currentSeasonPlayed}j)
                                </td>
                                <td className="py-3 px-4 text-center whitespace-nowrap">
                                  {row.isRelegated ? (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40">
                                      Rebaixado (Promedio) · Trava Sula
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-semibold text-emerald-400">
                                      Salvo
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    ) : (isParaguayLeague || isParaguayIntermedia || isUruguayLeague || isUruguaySegunda) && effectiveSlice === 'promedios' ? (
                      <table className="w-full min-w-[700px] text-left text-xs">
                        <thead className="bg-[#0a0d13] text-slate-400 uppercase tracking-wider font-semibold border-b border-white/[0.06]">
                          <tr>
                            <th className="py-3 px-3 w-12 text-center">#</th>
                            <th className="py-3 px-4">Clube</th>
                            <th className="py-3 px-3 text-center font-black text-white">Média</th>
                            <th className="py-3 px-3 text-center">Pts Total</th>
                            <th className="py-3 px-3 text-center">Jogos</th>
                            <th className="py-3 px-3 text-center">Temp.</th>
                            <th className="py-3 px-3 text-center">Pts Atual</th>
                            <th className="py-3 px-4 text-center">Situação</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.05] font-medium">
                          {(isParaguayLeague
                            ? parPromediosRows
                            : isParaguayIntermedia
                            ? parBPromediosRows
                            : isUruguayLeague
                            ? uruPromediosRows
                            : uruBPromediosRows
                          ).map((row, idx, arr) => {
                            const club = clubsByIdMap.get(row.teamId);
                            if (!club) return null;
                            const isUser = club.id === userClub.id;
                            const relCut = isParaguayLeague
                              ? 2
                              : isParaguayIntermedia
                              ? 3
                              : isUruguayLeague
                              ? 3
                              : 2;
                            const maxSeasons = isUruguayLeague || isUruguaySegunda ? 2 : 3;
                            const isRel = idx >= arr.length - relCut;
                            const badgeCls = isRel
                              ? 'text-rose-200 bg-rose-950 font-bold border border-rose-700/50'
                              : idx === arr.length - relCut - 1
                              ? 'text-amber-200 bg-amber-950 font-bold border border-amber-700/50'
                              : 'text-slate-400 bg-slate-900';
                            return (
                              <tr
                                key={row.teamId}
                                className={`transition-colors ${
                                  isUser ? 'bg-[#7ee259]/[0.09] font-bold' : 'hover:bg-white/[0.025]'
                                }`}
                              >
                                <td className="py-3 px-3 text-center">
                                  <span
                                    className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-xs tabular-nums ${badgeCls}`}
                                  >
                                    {idx + 1}
                                  </span>
                                </td>
                                <td className="py-3 px-4">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (onInspectClub) {
                                        soundEngine.playClick();
                                        onInspectClub(club.id);
                                      }
                                    }}
                                    className={`flex items-center gap-3 text-left group ${
                                      onInspectClub ? 'cursor-pointer' : ''
                                    }`}
                                  >
                                    <ClubCrest club={club} size="sm" rounded="md" />
                                    <span
                                      className={
                                        isUser
                                          ? 'text-[#7ee259] font-black'
                                          : 'text-white group-hover:text-[#7ee259] transition-colors'
                                      }
                                    >
                                      {club.name}
                                    </span>
                                  </button>
                                </td>
                                <td className="py-3 px-3 text-center font-black text-amber-400 font-mono text-sm tabular-nums">
                                  {row.average.toFixed(3)}
                                </td>
                                <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-200">
                                  {row.totalPoints}
                                </td>
                                <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-300">
                                  {row.totalPlayed}
                                </td>
                                <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-400">
                                  {row.seasonsCount}/{maxSeasons}
                                </td>
                                <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-300">
                                  {row.currentPoints} ({row.currentPlayed}j)
                                </td>
                                <td className="py-3 px-4 text-center whitespace-nowrap">
                                  {isRel ? (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40">
                                      {`Rebaixado (Z-${relCut})`}
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-semibold text-emerald-400">
                                      Salvo
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    ) : (
                    <table className="w-full min-w-[700px] text-left text-xs">
                      <thead className="bg-[#0a0d13] text-slate-400 uppercase tracking-wider font-semibold border-b border-white/[0.06]">
                        <tr>
                          <th className="py-3 px-3 w-12 text-center">#</th>
                          <th className="py-3 px-4">Time</th>
                          {showInternationalColumns && (
                            <th className="py-3 px-3 text-center whitespace-nowrap">Nível</th>
                          )}
                          <th className="py-3 px-3 text-center font-black text-white">PG</th>
                          <th className="py-3 px-3 text-center">J</th>
                          <th className="py-3 px-3 text-center">V</th>
                          <th className="py-3 px-3 text-center">E</th>
                          <th className="py-3 px-3 text-center">D</th>
                          <th className="py-3 px-3 text-center">GP</th>
                          <th className="py-3 px-3 text-center">GC</th>
                          <th className="py-3 px-3 text-center">SG</th>
                          <th className="py-3 px-3 text-center">%</th>
                          <th className="py-3 px-4 text-center whitespace-nowrap">Últimos Jogos</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.05] font-medium">
                        {orderedTableStandings.map((st, index) => {
                          const club = clubsByIdMap.get(st.teamId);
                          if (!club) return null;

                          const pos = index + 1;
                          const isUser = club.id === userClub.id;
                          const libQual = libEntryByClub.get(club.id);
                          const sulaQual = sulaEntryByClub.get(club.id);
                          const argPromRow = isArgentinaLeague
                            ? argPromediosByClub.get(club.id)
                            : undefined;
                          const isRelegated = isArgentinaLeague
                            ? argRelegatedSet.has(club.id)
                            : isColombiaLeague
                            ? colRelegatedSet.has(club.id)
                            : isColombiaPrimeraB
                            ? false
                            : isParaguayLeague
                            ? parRelegatedSet.has(club.id)
                            : isParaguayIntermedia
                            ? parBRelegatedSet.has(club.id)
                            : isUruguayLeague
                            ? uruRelegatedSet.has(club.id)
                            : isUruguaySegunda
                            ? uruBRelegatedSet.has(club.id)
                            : isVenezuelaLeague
                            ? pos === orderedTableStandings.length
                            : isVenezuelaSegunda
                            ? false
                            : isPrimeraNacional
                            ? (effectiveSlice === 'zona_a' || effectiveSlice === 'zona_b')
                              ? pos > orderedTableStandings.length - 2
                              : Boolean(arg2Outcome?.relegatedIds.includes(club.id))
                            : relegationCount > 0 &&
                              pos > orderedTableStandings.length - relegationCount;

                          let zoneBadge = 'text-slate-400 bg-slate-900';
                          if (isUefaLeaguePhase) {
                            if (pos <= 8) {
                              zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            } else if (pos <= 16) {
                              zoneBadge = 'text-slate-950 bg-sky-400 font-black';
                            } else if (pos <= 24) {
                              zoneBadge =
                                'text-amber-200 bg-amber-950 font-bold border border-amber-600/50';
                            } else {
                              zoneBadge =
                                'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                            }
                          } else if (selectedWlMeta) {
                            if (pos === 1) {
                              zoneBadge = 'text-slate-950 bg-amber-400 font-black';
                            } else if (wlIntClubSet.has(club.id)) {
                              zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            } else if (isRelegated) {
                              zoneBadge =
                                'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                            }
                          } else if (selectedEuMeta && selectedEuMeta.tier === 1) {
                            if (uclClubSet.has(club.id)) {
                              zoneBadge = 'text-slate-950 bg-indigo-400 font-black';
                            } else if (uelClubSet.has(club.id)) {
                              zoneBadge = 'text-slate-950 bg-amber-400 font-black';
                            } else if (ueclClubSet.has(club.id)) {
                              zoneBadge =
                                'text-emerald-200 bg-emerald-950 font-bold border border-emerald-700/50';
                            } else if (
                              (selectedComp === 'ger_bundesliga' || selectedComp === 'fra_ligue1') &&
                              pos === 16
                            ) {
                              zoneBadge = 'text-slate-950 bg-orange-400 font-black';
                            } else if (isRelegated) {
                              zoneBadge =
                                'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                            }
                          } else if (selectedComp === 'ger_bundesliga2') {
                            if (pos <= 2) {
                              zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            } else if (pos === 3) {
                              zoneBadge = 'text-slate-950 bg-sky-400 font-black';
                            } else if (isRelegated) {
                              zoneBadge =
                                'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                            }
                          } else if (selectedComp === 'por_liga2') {
                            const eligibleRank = orderedTableStandings
                              .slice(0, pos)
                              .filter((r) => !isPortugalBTeam(r.teamId)).length;
                            if (pos === 16) {
                              zoneBadge = 'text-slate-950 bg-orange-400 font-black';
                            } else if (pos >= 17) {
                              zoneBadge =
                                'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                            } else if (isPortugalBTeam(st.teamId)) {
                              zoneBadge =
                                'text-slate-300 bg-slate-800/90 font-bold border border-slate-600/60';
                            } else if (eligibleRank <= 2) {
                              zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            } else if (eligibleRank === 3) {
                              zoneBadge = 'text-slate-950 bg-sky-400 font-black';
                            }
                          } else if (selectedComp === 'ned_eerste') {
                            const eligibleRank = orderedTableStandings
                              .slice(0, pos)
                              .filter((r) => !isNetherlandsJongTeam(r.teamId)).length;
                            if (isNetherlandsJongTeam(st.teamId)) {
                              zoneBadge =
                                'text-slate-300 bg-slate-800/90 font-bold border border-slate-600/60';
                            } else if (eligibleRank <= 2) {
                              zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            } else if (eligibleRank <= 8) {
                              zoneBadge = 'text-slate-950 bg-sky-400 font-black';
                            }
                          } else if (selectedComp === 'bel_challenger_pro') {
                            const eligibleRank = orderedTableStandings
                              .slice(0, pos)
                              .filter((r) => !isBelgiumU23Team(r.teamId)).length;
                            if (pos >= 14) {
                              // A partir de 2026/27 (decisão da BMA), sub-23 caem normalmente!
                              zoneBadge =
                                'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                            } else if (isBelgiumU23Team(st.teamId)) {
                              zoneBadge =
                                'text-slate-300 bg-slate-800/90 font-bold border border-slate-600/60';
                            } else if (eligibleRank === 1) {
                              zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            } else if (eligibleRank <= 5) {
                              zoneBadge = 'text-slate-950 bg-sky-400 font-black';
                            }
                          } else if (selectedComp === 'fra_ligue2') {
                            if (pos <= 2) {
                              zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            } else if (pos <= 5) {
                              zoneBadge = 'text-slate-950 bg-sky-400 font-black';
                            } else if (isRelegated) {
                              zoneBadge =
                                'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                            }
                          } else if (selectedComp === 'ita_serie_b') {
                            if (pos <= 2) {
                              zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            } else if (pos <= 8) {
                              zoneBadge = 'text-slate-950 bg-sky-400 font-black';
                            } else if (pos === 16 || pos === 17) {
                              zoneBadge = 'text-slate-950 bg-orange-400 font-black';
                            } else if (isRelegated) {
                              zoneBadge =
                                'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                            }
                          } else if (selectedComp === 'eng_championship') {
                            if (pos <= 2) {
                              zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            } else if (pos <= 8) {
                              zoneBadge = 'text-slate-950 bg-sky-400 font-black';
                            } else if (isRelegated) {
                              zoneBadge =
                                'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                            }
                          } else if (
                            selectedComp === 'eng_league_one' ||
                            selectedComp === 'esp_laliga2' ||
                            selectedComp === 'serie_b'
                          ) {
                            if (pos <= 2) {
                              zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            } else if (pos <= 6) {
                              zoneBadge = 'text-slate-950 bg-sky-400 font-black';
                            } else if (isRelegated) {
                              zoneBadge =
                                'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                            }
                          } else if (selectedComp === 'eng_league_two' || selectedComp === 'serie_c') {
                            if (pos <= 3) {
                              zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            } else if (pos <= 7) {
                              zoneBadge = 'text-slate-950 bg-sky-400 font-black';
                            } else if (isRelegated) {
                              zoneBadge =
                                'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                            }
                          } else if (selectedEuMeta) {
                            if (promotionCount > 0 && pos <= promotionCount) {
                              zoneBadge = 'text-slate-950 bg-sky-400 font-black';
                            } else if (isRelegated) {
                              zoneBadge =
                                'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                            }
                          } else if (isArgentinaLeague && (effectiveSlice === 'turno1' || effectiveSlice === 'turno2')) {
                            if (pos <= 16) {
                              zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            } else {
                              zoneBadge = 'text-slate-400 bg-slate-900';
                            }
                          } else if (isColombiaLeague && (effectiveSlice === 'turno1' || effectiveSlice === 'turno2')) {
                            if (pos <= 8) {
                              zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            } else {
                              zoneBadge = 'text-slate-400 bg-slate-900';
                            }
                          } else if (isColombiaPrimeraB) {
                            if (effectiveSlice === 'turno1' || effectiveSlice === 'turno2') {
                              if (pos <= 8) {
                                zoneBadge = 'text-slate-950 bg-sky-400 font-black';
                              } else {
                                zoneBadge = 'text-slate-400 bg-slate-900';
                              }
                            } else if (col2Outcome?.promotedIds.includes(club.id)) {
                              zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            } else if (pos <= 2) {
                              zoneBadge = 'text-slate-950 bg-emerald-400/80 font-black';
                            } else if (pos <= 8) {
                              zoneBadge = 'text-slate-950 bg-sky-400 font-black';
                            }
                          } else if (isPrimeraNacional) {
                            if (effectiveSlice === 'zona_a' || effectiveSlice === 'zona_b') {
                              if (pos === 1) {
                                zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                              } else if (pos <= 8) {
                                zoneBadge = 'text-slate-950 bg-sky-400 font-black';
                              } else if (isRelegated) {
                                zoneBadge =
                                  'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                              }
                            } else if (isRelegated) {
                              zoneBadge =
                                'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                            }
                          } else if (isBoliviaSegunda) {
                            if (pos <= 2) {
                              zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            } else if (isRelegated) {
                              zoneBadge =
                                'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                            }
                          } else if (isChilePrimeraB) {
                            if (pos === 1) {
                              zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            } else if (pos === 2) {
                              zoneBadge = 'text-slate-950 bg-amber-400 font-black';
                            } else if (pos <= 8) {
                              zoneBadge = 'text-slate-950 bg-sky-400 font-black';
                            } else if (isRelegated) {
                              zoneBadge =
                                'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                            }
                          } else if (isEcuadorSerieB) {
                            if (equ2Outcome?.promotedIds.includes(club.id)) {
                              zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            } else if (isEcuadorAffiliateClub(club.id)) {
                              zoneBadge = 'text-amber-200 bg-amber-950 font-bold border border-amber-500/60';
                            } else if (pos <= 6) {
                              zoneBadge = 'text-slate-950 bg-sky-400 font-black';
                            } else if (isRelegated) {
                              zoneBadge =
                                'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                            }
                          } else if (isParaguayLeague && (effectiveSlice === 'turno1' || effectiveSlice === 'turno2')) {
                            if (pos === 1) {
                              zoneBadge = 'text-slate-950 bg-amber-400 font-black';
                            } else {
                              zoneBadge = 'text-slate-400 bg-slate-900';
                            }
                          } else if (isParaguayIntermedia) {
                            if (pos <= 2) {
                              zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            } else if (isRelegated) {
                              zoneBadge =
                                'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                            }
                          } else if (isPeruLeague && (effectiveSlice === 'turno1' || effectiveSlice === 'turno2')) {
                            if (pos === 1) {
                              zoneBadge = 'text-slate-950 bg-amber-400 font-black';
                            } else {
                              zoneBadge = 'text-slate-400 bg-slate-900';
                            }
                          } else if (isPeruLiga2) {
                            if (per2Outcome?.promotedIds.includes(club.id)) {
                              zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            } else if (isPeruAffiliateClub(club.id)) {
                              zoneBadge = 'text-amber-200 bg-amber-950 font-bold border border-amber-500/60';
                            } else if (isRelegated) {
                              zoneBadge =
                                'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                            }
                          } else if (isUruguayLeague && (effectiveSlice === 'inicial' || effectiveSlice === 'turno1' || effectiveSlice === 'turno2')) {
                            if (pos === 1) {
                              zoneBadge = 'text-slate-950 bg-amber-400 font-black';
                            } else {
                              zoneBadge = 'text-slate-400 bg-slate-900';
                            }
                          } else if (isUruguaySegunda) {
                            if (pos <= 2) {
                              zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            } else if (pos <= 6) {
                              zoneBadge = 'text-sky-200 bg-sky-950 font-bold border border-sky-500/50';
                            } else if (isRelegated) {
                              zoneBadge =
                                'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                            }
                          } else if (isVenezuelaLeague && (effectiveSlice === 'turno1' || effectiveSlice === 'turno2')) {
                            if (pos <= 8) {
                              zoneBadge = 'text-sky-200 bg-sky-950 font-bold border border-sky-500/50';
                            } else {
                              zoneBadge = 'text-slate-400 bg-slate-900';
                            }
                          } else if (isVenezuelaSegunda) {
                            if (venBOutcome?.promotedId === club.id && effectiveSlice === 'geral') {
                              zoneBadge = 'text-slate-950 bg-emerald-400 font-black';
                            } else if (isVenezuelaAffiliateClub(club.id)) {
                              zoneBadge = 'text-amber-200 bg-amber-950 font-bold border border-amber-500/60';
                            } else if (
                              (effectiveSlice === 'zona_a' && pos <= 3) ||
                              (effectiveSlice === 'zona_b' && pos <= 4)
                            ) {
                              zoneBadge = 'text-sky-200 bg-sky-950 font-bold border border-sky-500/50';
                            } else if (
                              (effectiveSlice === 'zona_a' && pos === 4) ||
                              (effectiveSlice === 'zona_b' && pos === 5)
                            ) {
                              zoneBadge = 'text-amber-200 bg-amber-950 font-bold border border-amber-500/40';
                            }
                          } else if (leagueQual) {
                            if (isRelegated && (isArgentinaLeague || isColombiaLeague || isParaguayLeague || isPeruLeague || isUruguayLeague || isVenezuelaLeague)) {
                              zoneBadge =
                                'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                            } else if (libQual) {
                              if (libQual.stage === 'libertadores_grupos') {
                                zoneBadge = 'text-slate-950 bg-amber-400 font-black';
                              } else if (libQual.stage === 'libertadores_pre_fase2') {
                                zoneBadge =
                                  'text-amber-200 bg-amber-950 font-bold border border-amber-500';
                              } else {
                                zoneBadge =
                                  'text-amber-300 bg-amber-950 font-bold border border-amber-600/70 border-dashed';
                              }
                            } else if (sulaQual) {
                              if (sulaQual.stage === 'sulamericana_grupos') {
                                zoneBadge = 'text-slate-950 bg-cyan-400 font-black';
                              } else {
                                zoneBadge =
                                  'text-cyan-200 bg-cyan-950 font-bold border border-cyan-700/60';
                              }
                            } else if (isRelegated) {
                              zoneBadge =
                                'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                            }
                          } else {
                            if (pos <= 4) zoneBadge = 'text-slate-950 bg-sky-400 font-black';
                            else if (isRelegated)
                              zoneBadge =
                                'text-rose-200 bg-rose-950 font-bold border border-rose-700/50';
                          }

                          const uefaCutoffBorder = isUefaLeaguePhase
                            ? pos === 8
                              ? 'border-b-2 border-emerald-500/50'
                              : pos === 16
                              ? 'border-b border-sky-500/40'
                              : pos === 24
                              ? 'border-b-2 border-amber-500/50'
                              : ''
                            : selectedComp === 'ger_bundesliga' || selectedComp === 'fra_ligue1'
                            ? pos === 15
                              ? 'border-b border-orange-500/50'
                              : pos === 16
                              ? 'border-b border-rose-500/50'
                              : ''
                            : selectedComp === 'ger_bundesliga2'
                            ? pos === 2
                              ? 'border-b-2 border-emerald-500/50'
                              : pos === 3
                              ? 'border-b-2 border-sky-500/50'
                              : pos === orderedTableStandings.length - 3
                              ? 'border-b border-rose-500/50'
                              : ''
                            : selectedComp === 'por_liga2'
                            ? pos === 15
                              ? 'border-b border-orange-500/50'
                              : pos === 16
                              ? 'border-b border-rose-500/50'
                              : ''
                            : selectedComp === 'fra_ligue2'
                            ? pos === 2
                              ? 'border-b-2 border-emerald-500/50'
                              : pos === 5
                              ? 'border-b-2 border-sky-500/50'
                              : pos === orderedTableStandings.length - 3
                              ? 'border-b border-rose-500/50'
                              : ''
                            : selectedComp === 'ita_serie_b'
                            ? pos === 2
                              ? 'border-b-2 border-emerald-500/50'
                              : pos === 8
                              ? 'border-b-2 border-sky-500/50'
                              : pos === 15
                              ? 'border-b border-orange-500/50'
                              : pos === 17
                              ? 'border-b-2 border-rose-500/50'
                              : ''
                            : selectedComp === 'eng_championship'
                            ? pos === 2
                              ? 'border-b-2 border-emerald-500/50'
                              : pos === 8
                              ? 'border-b-2 border-sky-500/50'
                              : pos === orderedTableStandings.length - 3
                              ? 'border-b border-rose-500/50'
                              : ''
                            : selectedComp === 'eng_league_one' ||
                              selectedComp === 'esp_laliga2' ||
                              selectedComp === 'serie_b'
                            ? pos === 2
                              ? 'border-b-2 border-emerald-500/50'
                              : pos === 6
                              ? 'border-b-2 border-sky-500/50'
                              : pos === orderedTableStandings.length - 4
                              ? 'border-b border-rose-500/50'
                              : ''
                            : selectedComp === 'eng_league_two'
                            ? pos === 3
                              ? 'border-b-2 border-emerald-500/50'
                              : pos === 7
                              ? 'border-b-2 border-sky-500/50'
                              : pos === orderedTableStandings.length - 2
                              ? 'border-b border-rose-500/50'
                              : ''
                            : selectedComp === 'serie_c'
                            ? pos === 3
                              ? 'border-b-2 border-emerald-500/50'
                              : pos === 7
                              ? 'border-b-2 border-sky-500/50'
                              : pos === orderedTableStandings.length - 4
                              ? 'border-b border-rose-500/50'
                              : ''
                            : isArgentinaLeague && (effectiveSlice === 'turno1' || effectiveSlice === 'turno2')
                            ? pos === 16
                              ? 'border-b-2 border-emerald-500/50'
                              : ''
                            : isColombiaLeague && (effectiveSlice === 'turno1' || effectiveSlice === 'turno2')
                            ? pos === 8
                              ? 'border-b-2 border-emerald-500/50'
                              : ''
                            : isColombiaPrimeraB
                            ? (effectiveSlice === 'turno1' || effectiveSlice === 'turno2')
                              ? pos === 8
                                ? 'border-b-2 border-sky-500/50'
                                : ''
                              : pos === 2
                              ? 'border-b-2 border-emerald-500/50'
                              : pos === 8
                              ? 'border-b-2 border-sky-500/50'
                              : ''
                            : isPrimeraNacional && (effectiveSlice === 'zona_a' || effectiveSlice === 'zona_b')
                            ? pos === 1
                              ? 'border-b-2 border-emerald-500/50'
                              : pos === 8
                              ? 'border-b-2 border-sky-500/50'
                              : pos === orderedTableStandings.length - 2
                              ? 'border-b border-rose-500/50'
                              : ''
                            : isBoliviaSegunda
                            ? pos === 2
                              ? 'border-b-2 border-emerald-500/50'
                              : pos === orderedTableStandings.length - 2
                              ? 'border-b border-rose-500/50'
                              : ''
                            : isChilePrimeraB
                            ? pos === 1
                              ? 'border-b-2 border-emerald-500/50'
                              : pos === 2
                              ? 'border-b-2 border-amber-500/50'
                              : pos === 8
                              ? 'border-b-2 border-sky-500/50'
                              : pos === orderedTableStandings.length - 1
                              ? 'border-b border-rose-500/50'
                              : ''
                            : isEcuadorSerieB
                            ? pos === 6
                              ? 'border-b-2 border-sky-500/50'
                              : pos === orderedTableStandings.length - 2
                              ? 'border-b border-rose-500/50'
                              : ''
                            : leagueQual
                            ? pos === (leagueQual.country === 'Brasil'
                                ? leagueQual.effectiveLibertadoresPreCutoff
                                : leagueQual.effectiveLibertadoresDirectCutoff)
                              ? 'border-b-2 border-amber-500/50'
                              : pos === leagueQual.effectiveSulamericanaCutoff
                              ? 'border-b-2 border-cyan-500/50'
                              : !isArgentinaLeague &&
                                !isColombiaLeague &&
                                relegationCount > 0 &&
                                pos === orderedTableStandings.length - relegationCount
                              ? 'border-b border-rose-500/50'
                              : isArgentinaLeague && pos === orderedTableStandings.length - 1
                              ? 'border-b border-rose-500/50'
                              : ''
                            : '';

                          const pct =
                            st.played > 0 ? Math.round((st.points / (st.played * 3)) * 100) : 0;
                          const sectors = showInternationalColumns
                            ? getClubSectorRatings(club)
                            : null;

                          return (
                            <tr
                              key={st.teamId}
                              className={`transition-colors ${uefaCutoffBorder} ${
                                isUser ? 'bg-[#7ee259]/[0.09] font-bold' : 'hover:bg-white/[0.025]'
                              }`}
                            >
                              <td className="py-3 px-3 text-center">
                                <span
                                  className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-xs tabular-nums ${zoneBadge}`}
                                >
                                  {pos}
                                </span>
                              </td>
                              <td className="py-3 px-4">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (onInspectClub) {
                                      soundEngine.playClick();
                                      onInspectClub(club.id);
                                    }
                                  }}
                                  title="Ver elenco, tática e estruturas do clube"
                                  className={`flex items-center gap-3 text-left group ${
                                    onInspectClub ? 'cursor-pointer' : ''
                                  }`}
                                >
                                  <ClubCrest club={club} size="sm" rounded="md" />
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span
                                        className={`${
                                          isUser
                                            ? 'text-[#7ee259] font-black'
                                            : 'text-white group-hover:text-[#7ee259] transition-colors'
                                        }`}
                                      >
                                        {club.name}
                                      </span>
                                      {isUefaLeaguePhase && club.country ? (
                                        <span className="text-[10px] text-slate-400 font-mono">
                                          {club.country}
                                        </span>
                                      ) : (
                                        club.state &&
                                        !showInternationalColumns && (
                                          <span className="text-[10px] text-slate-500 font-mono">
                                            {club.state}
                                          </span>
                                        )
                                      )}
                                      {libQual && (
                                        <span
                                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-amber-400/20 text-amber-300 border border-amber-400/40"
                                          title={libQual.stageName}
                                        >
                                          🏆 Liberta
                                          {libQual.reason &&
                                            (libQual.reason === 'Campeão da Copa do Brasil' ||
                                              libQual.reason === 'Campeão da Copa Argentina' ||
                                              libQual.reason === 'Campeão do Apertura' ||
                                              libQual.reason === 'Campeão do Clausura' ||
                                              libQual.reason === 'Campeão da Liga') && (
                                              <span className="opacity-80"> · {libQual.reason}</span>
                                            )}
                                        </span>
                                      )}
                                      {isArgentinaLeague && argChamps?.aperturaChampId === club.id && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-sky-400/20 text-sky-300 border border-sky-400/40">
                                          ★ Apertura
                                        </span>
                                      )}
                                      {isArgentinaLeague && argChamps?.clausuraChampId === club.id && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-indigo-400/20 text-indigo-300 border border-indigo-400/40">
                                          ★ Clausura
                                        </span>
                                      )}
                                      {isArgentinaLeague && isRelegated && effectiveSlice === 'geral' && (
                                        <span
                                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-rose-500/20 text-rose-300 border border-rose-500/40"
                                          title="Rebaixado (trava de vaga na Sul-Americana pela tabela anual)"
                                        >
                                          {argPromRow?.isRelegatedByPromedio
                                            ? '↓ Promedio'
                                            : '↓ Geral'}
                                        </span>
                                      )}
                                      {isColombiaLeague && colChamps?.aperturaChampId === club.id && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-amber-400/20 text-amber-300 border border-amber-400/40">
                                          ★ Apertura
                                        </span>
                                      )}
                                      {isColombiaLeague && colChamps?.finalizacionChampId === club.id && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-sky-400/20 text-sky-300 border border-sky-400/40">
                                          ★ Finalización
                                        </span>
                                      )}
                                      {isColombiaLeague && isRelegated && effectiveSlice === 'geral' && (
                                        <span
                                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-rose-500/20 text-rose-300 border border-rose-500/40"
                                          title="Rebaixado pelos Promedios (trava de vaga na Sul-Americana)"
                                        >
                                          ↓ Promedio
                                        </span>
                                      )}
                                      {isColombiaPrimeraB && col2Outcome?.torneoIChampId === club.id && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-sky-400/20 text-sky-300 border border-sky-400/40">
                                          ★ Torneo I
                                        </span>
                                      )}
                                      {isColombiaPrimeraB && col2Outcome?.torneoIIChampId === club.id && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-indigo-400/20 text-indigo-300 border border-indigo-400/40">
                                          ★ Torneo II
                                        </span>
                                      )}
                                      {isColombiaPrimeraB && col2Outcome?.promotedIds.includes(club.id) && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-emerald-400/20 text-emerald-300 border border-emerald-400/40">
                                          ↑ Acesso
                                        </span>
                                      )}
                                      {isEcuadorLeague && equOutcome?.copaLigaChampId === club.id && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-cyan-400/20 text-cyan-300 border border-cyan-400/40">
                                          ★ Copa de la Liga
                                        </span>
                                      )}
                                      {isEcuadorSerieB && isEcuadorAffiliateClub(club.id) && (
                                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded whitespace-nowrap bg-amber-500/20 text-amber-300 border border-amber-500/40">
                                          FILIAL
                                        </span>
                                      )}
                                      {isEcuadorSerieB && equ2Outcome?.promotedIds.includes(club.id) && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-emerald-400/20 text-emerald-300 border border-emerald-400/40">
                                          ↑ Acesso
                                        </span>
                                      )}
                                      {isParaguayLeague && parChamps?.aperturaChampId === club.id && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-amber-400/20 text-amber-300 border border-amber-400/40">
                                          ★ Apertura
                                        </span>
                                      )}
                                      {isParaguayLeague && parChamps?.clausuraChampId === club.id && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-sky-400/20 text-sky-300 border border-sky-400/40">
                                          ★ Clausura
                                        </span>
                                      )}
                                      {isParaguayLeague && isRelegated && effectiveSlice === 'geral' && (
                                        <span
                                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-rose-500/20 text-rose-300 border border-rose-500/40"
                                          title="Rebaixado pelos Promedios (APF)"
                                        >
                                          ↓ Promedio
                                        </span>
                                      )}
                                      {isParaguayIntermedia && parBOutcome?.promotedIds.includes(club.id) && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-emerald-400/20 text-emerald-300 border border-emerald-400/40">
                                          ↑ Acesso
                                        </span>
                                      )}
                                      {isParaguayIntermedia && isRelegated && effectiveSlice === 'geral' && (
                                        <span
                                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-rose-500/20 text-rose-300 border border-rose-500/40"
                                          title="Rebaixado pelo Promedio na División Intermedia (Z-3)"
                                        >
                                          ↓ Z-3 Promedio
                                        </span>
                                      )}
                                      {isPeruLeague && perChamps?.aperturaChampId === club.id && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-amber-400/20 text-amber-300 border border-amber-400/40">
                                          ★ Apertura
                                        </span>
                                      )}
                                      {isPeruLeague && perChamps?.clausuraChampId === club.id && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-sky-400/20 text-sky-300 border border-sky-400/40">
                                          ★ Clausura
                                        </span>
                                      )}
                                      {isPeruLeague && isRelegated && effectiveSlice === 'geral' && (
                                        <span
                                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-rose-500/20 text-rose-300 border border-rose-500/40"
                                          title="Rebaixado para a Liga 2 (Z-2)"
                                        >
                                          ↓ Liga 2
                                        </span>
                                      )}
                                      {isPeruLiga2 && isPeruAffiliateClub(club.id) && (
                                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded whitespace-nowrap bg-amber-500/20 text-amber-300 border border-amber-500/40">
                                          FILIAL
                                        </span>
                                      )}
                                      {isPeruLiga2 && per2Outcome?.promotedIds.includes(club.id) && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-emerald-400/20 text-emerald-300 border border-emerald-400/40">
                                          ↑ Acesso
                                        </span>
                                      )}
                                      {isPeruLiga2 && isRelegated && effectiveSlice === 'geral' && (
                                        <span
                                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-rose-500/20 text-rose-300 border border-rose-500/40"
                                          title="Rebaixado para a Liga 3 (Z-2)"
                                        >
                                          ↓ Liga 3
                                        </span>
                                      )}
                                      {isUruguayLeague && uruOutcome?.inicialChampId === club.id && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-emerald-400/20 text-emerald-300 border border-emerald-400/40">
                                          ★ Inicial
                                        </span>
                                      )}
                                      {isUruguayLeague && uruOutcome?.aperturaChampId === club.id && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-amber-400/20 text-amber-300 border border-amber-400/40">
                                          ★ Apertura
                                        </span>
                                      )}
                                      {isUruguayLeague && uruOutcome?.clausuraChampId === club.id && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-sky-400/20 text-sky-300 border border-sky-400/40">
                                          ★ Clausura
                                        </span>
                                      )}
                                      {isUruguayLeague && isRelegated && effectiveSlice === 'geral' && (
                                        <span
                                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-rose-500/20 text-rose-300 border border-rose-500/40"
                                          title="Rebaixado pelo Promedio (Z-3)"
                                        >
                                          ↓ Promedio
                                        </span>
                                      )}
                                      {isUruguaySegunda && pos <= 2 && effectiveSlice === 'geral' && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-emerald-400/20 text-emerald-300 border border-emerald-400/40">
                                          ↑ Acesso
                                        </span>
                                      )}
                                      {isUruguaySegunda && pos >= 3 && pos <= 6 && effectiveSlice === 'geral' && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-sky-400/20 text-sky-300 border border-sky-400/40">
                                          Playoff
                                        </span>
                                      )}
                                      {isUruguaySegunda && isRelegated && effectiveSlice === 'geral' && (
                                        <span
                                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-rose-500/20 text-rose-300 border border-rose-500/40"
                                          title="Rebaixado pelo Promedio (Z-2)"
                                        >
                                          ↓ Promedio
                                        </span>
                                      )}
                                      {isVenezuelaLeague && venOutcome?.aperturaChampId === club.id && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-amber-400/20 text-amber-300 border border-amber-400/40">
                                          ★ Apertura
                                        </span>
                                      )}
                                      {isVenezuelaLeague && venOutcome?.clausuraChampId === club.id && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-sky-400/20 text-sky-300 border border-sky-400/40">
                                          ★ Clausura
                                        </span>
                                      )}
                                      {isVenezuelaLeague && isRelegated && effectiveSlice === 'geral' && (
                                        <span
                                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-rose-500/20 text-rose-300 border border-rose-500/40"
                                          title="Rebaixado para a Liga FUTVE 2 (Z-1)"
                                        >
                                          ↓ Liga 2
                                        </span>
                                      )}
                                      {isVenezuelaSegunda && venBOutcome?.promotedId === club.id && effectiveSlice === 'geral' && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-emerald-400/20 text-emerald-300 border border-emerald-400/40">
                                          ↑ Acesso
                                        </span>
                                      )}
                                      {isVenezuelaSegunda && isVenezuelaAffiliateClub(club.id) && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-amber-500/15 text-amber-300 border border-amber-500/40">
                                          FILIAL
                                        </span>
                                      )}
                                      {isVenezuelaSegunda &&
                                        ((effectiveSlice === 'zona_a' && pos <= 3) ||
                                          (effectiveSlice === 'zona_b' && pos <= 4)) && (
                                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-sky-400/20 text-sky-300 border border-sky-400/40">
                                            Quartas
                                          </span>
                                        )}
                                      {isVenezuelaSegunda &&
                                        ((effectiveSlice === 'zona_a' && pos === 4) ||
                                          (effectiveSlice === 'zona_b' && pos === 5)) && (
                                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-amber-400/15 text-amber-300 border border-amber-400/40">
                                            Repescagem
                                          </span>
                                        )}
                                      {isPrimeraNacional && arg2Outcome?.championId === club.id && (
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-emerald-400/20 text-emerald-300 border border-emerald-400/40">
                                          🏆 Campeão · Acesso
                                        </span>
                                      )}
                                      {isPrimeraNacional &&
                                        arg2Outcome?.reducidoWinnerId === club.id && (
                                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-sky-400/20 text-sky-300 border border-sky-400/40">
                                            ↑ Reducido · Acesso
                                          </span>
                                        )}
                                      {isPrimeraNacional && isRelegated && (
                                        <span
                                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-rose-500/20 text-rose-300 border border-rose-500/40"
                                          title="Destino conforme afiliação à AFA"
                                        >
                                          ↓ {getArgentinaClubRelegationDestinationLabel(club.id)}
                                        </span>
                                      )}
                                      {sulaQual && (
                                        <span
                                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-cyan-400/20 text-cyan-300 border border-cyan-400/40"
                                          title={sulaQual.stageName}
                                        >
                                          🥈 Sul-Americana
                                        </span>
                                      )}
                                      {euQual && euQual.uelCupChampionId === club.id && (
                                        <span
                                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap bg-amber-400/20 text-amber-300 border border-amber-400/40"
                                          title={`Campeão da ${euQual.uelCupName || 'Copa Nacional'}`}
                                        >
                                          🏆 {euQual.uelCupName || 'Copa'}
                                        </span>
                                      )}
                                    </div>
                                    {showInternationalColumns && club.managerName && (
                                      <div className="text-[10px] text-slate-500">
                                        Téc. {club.managerName}
                                      </div>
                                    )}
                                  </div>
                                </button>
                              </td>
                              {showInternationalColumns && sectors && (
                                <td className="py-3 px-3 text-center whitespace-nowrap font-mono tabular-nums text-[11px] text-slate-300">
                                  <span className="font-bold text-white">{sectors.overall}</span>
                                  <span className="text-slate-500 ml-1.5">
                                    D{sectors.defense} · M{sectors.midfield} · A{sectors.attack}
                                  </span>
                                </td>
                              )}
                              <td className="py-3 px-3 text-center font-black text-sky-400 font-mono text-sm tabular-nums">
                                {st.points}
                              </td>
                              <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-200">
                                {st.played}
                              </td>
                              <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-300">
                                {st.won}
                              </td>
                              <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-400">
                                {st.drawn}
                              </td>
                              <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-400">
                                {st.lost}
                              </td>
                              <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-300">
                                {st.goalsFor}
                              </td>
                              <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-400">
                                {st.goalsAgainst}
                              </td>
                              <td
                                className={`py-3 px-3 text-center font-mono tabular-nums font-bold ${
                                  st.goalDifference > 0
                                    ? 'text-emerald-400'
                                    : st.goalDifference < 0
                                    ? 'text-rose-400'
                                    : 'text-slate-400'
                                }`}
                              >
                                {st.goalDifference > 0
                                  ? `+${st.goalDifference}`
                                  : st.goalDifference}
                              </td>
                              <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-400">
                                {pct}%
                              </td>
                              <td className="py-3 px-4 text-center">
                                <div className="flex items-center justify-center gap-1">
                                  {st.form.length === 0 ? (
                                    <span className="text-slate-600">-</span>
                                  ) : (
                                    st.form.map((res, i) => (
                                      <span
                                        key={i}
                                        className={`w-4 h-4 rounded text-[9px] font-black flex items-center justify-center ${
                                          res === 'V'
                                            ? 'bg-emerald-500 text-slate-950'
                                            : res === 'E'
                                            ? 'bg-amber-500 text-slate-950'
                                            : 'bg-rose-500 text-white'
                                        }`}
                                      >
                                        {res}
                                      </span>
                                    ))
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    )}
                  </div>
                </div>
              );
            })()
          )}
        </div>
      )}

      {/* TAB: Classificação Geral (Alternar entre Tabela Agregada da Série D e Ranking dos Estaduais) */}
      {activeTab === 'overall_ranking' && (() => {
        const searchNorm = overallSearch.trim().toLowerCase();
        const regionOptions: Array<{ id: 'ALL' | BrazilianMacroRegion; label: string }> = [
          { id: 'ALL', label: 'Todas Regiões' },
          { id: 'Norte', label: 'Norte' },
          { id: 'Nordeste', label: 'Nordeste' },
          { id: 'Centro-Oeste', label: 'Centro-Oeste' },
          { id: 'Sudeste', label: 'Sudeste' },
          { id: 'Sul', label: 'Sul' },
        ];

        const filteredSerieDRows = serieDAggregatedRanking.rows
          .map((row, idx) => ({ ...row, overallPos: idx + 1 }))
          .filter((row) => {
            if (overallRegionFilter !== 'ALL' && row.region !== overallRegionFilter) return false;
            if (overallStateFilter !== 'ALL' && row.club.state !== overallStateFilter) return false;
            if (searchNorm) {
              const hay = `${row.club.name} ${row.club.shortName} ${row.club.state} ${row.group} ${row.statusLabel}`.toLowerCase();
              if (!hay.includes(searchNorm)) return false;
            }
            return true;
          });

        const filteredEstaduaisRows = estaduaisOverallRanking.rows
          .map((row, idx) => ({ ...row, overallPos: idx + 1 }))
          .filter((row) => {
            if (overallRegionFilter !== 'ALL' && row.region !== overallRegionFilter) return false;
            if (overallStateFilter !== 'ALL' && row.uf !== overallStateFilter) return false;
            if (searchNorm) {
              const hay = `${row.club.name} ${row.club.shortName} ${row.uf} ${row.estadualName}`.toLowerCase();
              if (!hay.includes(searchNorm)) return false;
            }
            return true;
          });

        const serieDLeader = serieDAggregatedRanking.rows[0];
        const estadualLeader = estaduaisOverallRanking.rows[0];

        return (
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-5">
            {/* Header + Primary Mode Toggle */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <div className="text-xs text-rose-400 font-bold font-mono">
                  CBF · Classificação Geral Consolidada ({saSeasonYear ?? seasonYear})
                </div>
                <h2 className="text-lg sm:text-xl font-black text-white mt-0.5">
                  {overallRankingMode === 'serie_d'
                    ? 'Tabela Agregada · Brasileirão Série D (96 Clubes)'
                    : 'Ranking Geral · 27 Campeonatos Estaduais'}
                </h2>
                <p className="text-xs text-slate-400 mt-1 max-w-3xl">
                  {overallRankingMode === 'serie_d'
                    ? 'Campanha geral acumulada (1ª Fase + Mata-Mata) de todos os 96 clubes da Série D — usada oficialmente pela CBF para o re-ranqueamento nas Quartas (1º×8º ao 4º×5º), Semifinais (1º×4º e 2º×3º) e mando de campo da volta.'
                    : 'Ranking unificado com o desempenho acumulado de todos os clubes participantes dos 27 Campeonatos Estaduais do Brasil, incluindo líderes, campeões e vagas CBF para a Série D (64 vagas RNF) e Copa do Brasil.'}
                </p>
              </div>

              {/* Switcher between Série D Aggregated Table and Estaduais Ranking */}
              <div className="inline-flex items-center gap-1.5 p-1.5 rounded-xl bg-slate-900 border border-slate-800 self-start shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setOverallRankingMode('serie_d');
                  }}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                    overallRankingMode === 'serie_d'
                      ? 'bg-rose-400 text-slate-950 shadow'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Trophy className="w-3.5 h-3.5" />
                  <span>Tabela Agregada · Série D</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setOverallRankingMode('estaduais');
                  }}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                    overallRankingMode === 'estaduais'
                      ? 'bg-emerald-400 text-slate-950 shadow'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Ranking dos Estaduais</span>
                </button>
              </div>
            </div>

            {/* Summary KPI Cards */}
            {overallRankingMode === 'serie_d' ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Participantes</div>
                  <div className="text-lg font-black text-white font-mono tabular-nums mt-0.5">
                    {serieDAggregatedRanking.rows.length} clubes
                  </div>
                  <div className="text-[11px] text-slate-400">16 grupos (A01–A16)</div>
                </div>
                <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Jogos Disputados</div>
                  <div className="text-lg font-black text-sky-400 font-mono tabular-nums mt-0.5">
                    {serieDAggregatedRanking.playedMatchesCount}
                  </div>
                  <div className="text-[11px] text-slate-400">1ª Fase + Mata-Mata</div>
                </div>
                <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Melhor Campanha</div>
                  {serieDLeader ? (
                    <div className="flex items-center gap-2 mt-1 min-w-0">
                      <ClubCrest club={serieDLeader.club} size="xs" rounded="md" />
                      <div className="min-w-0">
                        <div className="text-xs font-black text-white truncate">
                          {serieDLeader.club.shortName}
                        </div>
                        <div className="text-[11px] text-emerald-400 font-mono tabular-nums">
                          {serieDLeader.points} pts · {serieDLeader.efficiency.toFixed(1)}%
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500 mt-1">Aguardando jogos</div>
                  )}
                </div>
                <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Critério CBF</div>
                  <div className="text-xs font-bold text-rose-300 mt-1">
                    4 Acessos · 3ª Fase = Vaga D
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Re-ranqueamento Quartas &amp; Semis
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Clubes Ranqueados</div>
                  <div className="text-lg font-black text-white font-mono tabular-nums mt-0.5">
                    {estaduaisOverallRanking.rows.length} clubes
                  </div>
                  <div className="text-[11px] text-slate-400">27 Federações Estaduais</div>
                </div>
                <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Campeões Definidos</div>
                  <div className="text-lg font-black text-amber-400 font-mono tabular-nums mt-0.5">
                    {estaduaisOverallRanking.definedChampionsCount} / 27
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {estaduaisOverallRanking.playedMatchesCount} jogos disputados
                  </div>
                </div>
                <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Líder dos Estaduais</div>
                  {estadualLeader ? (
                    <div className="flex items-center gap-2 mt-1 min-w-0">
                      <ClubCrest club={estadualLeader.club} size="xs" rounded="md" />
                      <div className="min-w-0">
                        <div className="text-xs font-black text-white truncate">
                          {estadualLeader.club.shortName} ({estadualLeader.uf})
                        </div>
                        <div className="text-[11px] text-emerald-400 font-mono tabular-nums">
                          {estadualLeader.points} pts · {estadualLeader.efficiency.toFixed(1)}%
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500 mt-1">Aguardando jogos</div>
                  )}
                </div>
                <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Vagas Série D (RNF)</div>
                  <div className="text-lg font-black text-emerald-400 font-mono tabular-nums mt-0.5">
                    {estaduaisOverallRanking.totalSerieDSpots} vagas
                  </div>
                  <div className="text-[11px] text-slate-400">SP: 4 · 8 UFs: 3 · 18 UFs: 2</div>
                </div>
              </div>
            )}

            {/* Filters & Sort Controls */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-slate-900/60 border border-slate-800/90 rounded-xl p-3">
              {/* Region filter strip */}
              <div className="flex flex-wrap items-center gap-1.5">
                {regionOptions.map((reg) => (
                  <button
                    key={reg.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setOverallRegionFilter(reg.id);
                      if (reg.id !== 'ALL') setOverallStateFilter('ALL');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      overallRegionFilter === reg.id
                        ? 'bg-sky-400 text-slate-950 font-black'
                        : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {reg.label}
                  </button>
                ))}
              </div>

              {/* Right controls: State dropdown + Sort toggle + Search */}
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={overallStateFilter}
                  onChange={(e) => setOverallStateFilter(e.target.value)}
                  aria-label="Filtrar por Estado (UF)"
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 font-semibold focus:outline-none focus:border-sky-400"
                >
                  <option value="ALL">Todos os Estados (27)</option>
                  {ESTADUAIS_2026_CONFIG.map((cfg) => (
                    <option key={cfg.uf} value={cfg.uf}>
                      {cfg.uf} · {cfg.shortName}
                    </option>
                  ))}
                </select>

                <div className="inline-flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => setOverallSortBy('points')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                      overallSortBy === 'points'
                        ? 'bg-sky-400 text-slate-950 font-black'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Pontos
                  </button>
                  <button
                    type="button"
                    onClick={() => setOverallSortBy('efficiency')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                      overallSortBy === 'efficiency'
                        ? 'bg-sky-400 text-slate-950 font-black'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Apr. %
                  </button>
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={overallSearch}
                    onChange={(e) => setOverallSearch(e.target.value)}
                    placeholder="Buscar clube, UF ou grupo..."
                    className="bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400 w-48 sm:w-56"
                  />
                </div>
              </div>
            </div>

            {/* Table Content */}
            {overallRankingMode === 'serie_d' ? (
              <div className="bg-black/40 border border-slate-800 rounded-xl overflow-hidden">
                <div className="overflow-x-auto max-h-[68vh] overflow-y-auto">
                  <table className="w-full text-left text-xs min-w-[760px]">
                    <thead className="sticky top-0 z-10 bg-black text-slate-400 text-[10px] uppercase font-bold border-b border-slate-800">
                      <tr>
                        <th className="py-3 px-3 w-10 text-center">#</th>
                        <th className="py-3 px-3">Clube</th>
                        <th className="py-3 px-2.5 text-center">Grupo</th>
                        <th className="py-3 px-2.5">Situação / Fase</th>
                        <th className="py-3 px-2 text-center text-sky-400 font-black">P</th>
                        <th className="py-3 px-2 text-center">J</th>
                        <th className="py-3 px-2 text-center">V</th>
                        <th className="py-3 px-2 text-center">E</th>
                        <th className="py-3 px-2 text-center">D</th>
                        <th className="py-3 px-2 text-center">GP</th>
                        <th className="py-3 px-2 text-center">GC</th>
                        <th className="py-3 px-2 text-center">SG</th>
                        <th className="py-3 px-3 text-right">Apr.%</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {filteredSerieDRows.map((row) => {
                        const posBadge =
                          row.overallPos <= 4
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : row.overallPos <= 8
                            ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                            : row.overallPos <= 32
                            ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                            : row.overallPos <= 64
                            ? 'bg-slate-800 text-slate-200 border border-slate-700'
                            : 'text-slate-500';
                        const statusColor =
                          row.statusTone === 'amber'
                            ? 'text-amber-300'
                            : row.statusTone === 'emerald'
                            ? 'text-emerald-400'
                            : row.statusTone === 'sky'
                            ? 'text-sky-300'
                            : row.statusTone === 'indigo'
                            ? 'text-indigo-300'
                            : 'text-slate-400';

                        return (
                          <tr
                            key={row.club.id}
                            className={`transition-colors ${
                              row.club.id === userClub.id
                                ? 'bg-sky-500/15'
                                : 'hover:bg-slate-900/50'
                            }`}
                          >
                            <td className="py-2.5 px-3 text-center">
                              <span
                                className={`inline-flex min-w-[24px] h-6 px-1 rounded-md items-center justify-center text-[10px] font-black font-mono tabular-nums ${posBadge}`}
                              >
                                {row.overallPos}
                              </span>
                            </td>
                            <td className="py-2.5 px-3">
                              <button
                                type="button"
                                onClick={() => {
                                  if (onInspectClub) {
                                    soundEngine.playClick();
                                    onInspectClub(row.club.id);
                                  }
                                }}
                                className={`flex items-center gap-2 text-left group ${
                                  onInspectClub ? 'cursor-pointer' : ''
                                }`}
                              >
                                <ClubCrest club={row.club} size="xs" rounded="md" />
                                <span
                                  className={`font-bold truncate ${
                                    row.club.id === userClub.id
                                      ? 'text-sky-300'
                                      : 'text-white group-hover:text-sky-300 transition-colors'
                                  }`}
                                >
                                  {row.club.name}
                                </span>
                                <span className="text-[10px] text-slate-500 font-mono shrink-0">
                                  {row.club.state}
                                </span>
                              </button>
                            </td>
                            <td className="py-2.5 px-2.5 text-center font-mono text-[11px] font-bold text-slate-300">
                              {row.groupShort}
                            </td>
                            <td className={`py-2.5 px-2.5 text-[11px] font-bold whitespace-nowrap ${statusColor}`}>
                              {row.statusLabel}
                            </td>
                            <td className="py-2.5 px-2 text-center font-black text-sky-400 font-mono tabular-nums">
                              {row.points}
                            </td>
                            <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-300">
                              {row.played}
                            </td>
                            <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-400">
                              {row.won}
                            </td>
                            <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-400">
                              {row.drawn}
                            </td>
                            <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-400">
                              {row.lost}
                            </td>
                            <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-400">
                              {row.goalsFor}
                            </td>
                            <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-400">
                              {row.goalsAgainst}
                            </td>
                            <td
                              className={`py-2.5 px-2 text-center font-mono tabular-nums font-bold ${
                                row.goalDifference > 0
                                  ? 'text-emerald-400'
                                  : row.goalDifference < 0
                                  ? 'text-rose-400'
                                  : 'text-slate-400'
                              }`}
                            >
                              {row.goalDifference > 0
                                ? `+${row.goalDifference}`
                                : row.goalDifference}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-300 font-semibold">
                              {row.efficiency.toFixed(1)}%
                            </td>
                          </tr>
                        );
                      })}
                      {filteredSerieDRows.length === 0 && (
                        <tr>
                          <td colSpan={13} className="py-8 text-center text-slate-500 text-xs">
                            Nenhum clube da Série D encontrado com os filtros atuais.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="px-4 py-2.5 bg-slate-900/80 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-emerald-400 font-semibold">● 1º–4º G-4 Geral / Acesso</span>
                    <span className="text-sky-300 font-semibold">● 5º–8º Zona de Quartas</span>
                    <span className="text-indigo-300 font-semibold">● 9º–32º Faixa 3ª Fase (Vaga D)</span>
                  </div>
                  <span className="font-mono tabular-nums">
                    Exibindo {filteredSerieDRows.length} de {serieDAggregatedRanking.rows.length} clubes
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-black/40 border border-slate-800 rounded-xl overflow-hidden">
                <div className="overflow-x-auto max-h-[68vh] overflow-y-auto">
                  <table className="w-full text-left text-xs min-w-[780px]">
                    <thead className="sticky top-0 z-10 bg-black text-slate-400 text-[10px] uppercase font-bold border-b border-slate-800">
                      <tr>
                        <th className="py-3 px-3 w-10 text-center">#</th>
                        <th className="py-3 px-3">Clube</th>
                        <th className="py-3 px-2.5">Estadual</th>
                        <th className="py-3 px-2.5">Status / Vagas CBF</th>
                        <th className="py-3 px-2 text-center text-sky-400 font-black">P</th>
                        <th className="py-3 px-2 text-center">J</th>
                        <th className="py-3 px-2 text-center">V</th>
                        <th className="py-3 px-2 text-center">E</th>
                        <th className="py-3 px-2 text-center">D</th>
                        <th className="py-3 px-2 text-center">GP</th>
                        <th className="py-3 px-2 text-center">GC</th>
                        <th className="py-3 px-2 text-center">SG</th>
                        <th className="py-3 px-3 text-right">Apr.%</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {filteredEstaduaisRows.map((row) => {
                        const posBadge = row.isChampion
                          ? 'bg-amber-400/20 text-amber-300 border border-amber-400/50'
                          : row.overallPos <= 10
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'text-slate-400';

                        const tags: Array<{ text: string; cls: string }> = [];
                        if (row.isChampion) tags.push({ text: 'Campeão', cls: 'text-amber-300 font-black' });
                        else if (row.isRunnerUp) tags.push({ text: 'Vice', cls: 'text-slate-200 font-bold' });
                        if (row.isSerieDQualified) tags.push({ text: 'Série D', cls: 'text-sky-300 font-bold' });
                        if (row.isCopaBrasil) tags.push({ text: 'CdB', cls: 'text-emerald-400 font-bold' });
                        if (row.isNordeste) tags.push({ text: 'Nordestão', cls: 'text-orange-300 font-semibold' });
                        if (row.isCopaVerde) tags.push({ text: 'Copa Verde', cls: 'text-teal-300 font-semibold' });

                        return (
                          <tr
                            key={`${row.club.id}_${row.uf}`}
                            className={`transition-colors ${
                              row.club.id === userClub.id
                                ? 'bg-sky-500/15'
                                : 'hover:bg-slate-900/50'
                            }`}
                          >
                            <td className="py-2.5 px-3 text-center">
                              <span
                                className={`inline-flex min-w-[24px] h-6 px-1 rounded-md items-center justify-center text-[10px] font-black font-mono tabular-nums ${posBadge}`}
                              >
                                {row.overallPos}
                              </span>
                            </td>
                            <td className="py-2.5 px-3">
                              <button
                                type="button"
                                onClick={() => {
                                  if (onInspectClub) {
                                    soundEngine.playClick();
                                    onInspectClub(row.club.id);
                                  }
                                }}
                                className={`flex items-center gap-2 text-left group ${
                                  onInspectClub ? 'cursor-pointer' : ''
                                }`}
                              >
                                <ClubCrest club={row.club} size="xs" rounded="md" />
                                <span
                                  className={`font-bold truncate ${
                                    row.club.id === userClub.id
                                      ? 'text-sky-300'
                                      : 'text-white group-hover:text-sky-300 transition-colors'
                                  }`}
                                >
                                  {row.club.name}
                                </span>
                                <span className="text-[10px] text-slate-500 font-mono shrink-0">
                                  {row.club.division === 'EST'
                                    ? 'Estadual'
                                    : `Série ${row.club.division}`}
                                </span>
                              </button>
                            </td>
                            <td className="py-2.5 px-2.5 whitespace-nowrap">
                              <span className="font-bold text-slate-200">{row.estadualName}</span>
                              <span className="text-[10px] text-slate-500 font-mono ml-1.5">
                                {row.uf}
                              </span>
                            </td>
                            <td className="py-2.5 px-2.5 text-[11px] whitespace-nowrap">
                              {tags.length > 0 ? (
                                <span className="inline-flex flex-wrap items-center gap-1.5">
                                  {tags.map((t, tIdx) => (
                                    <span key={t.text} className={t.cls}>
                                      {tIdx > 0 ? '· ' : ''}
                                      {t.text}
                                    </span>
                                  ))}
                                </span>
                              ) : (
                                <span className="text-slate-500">—</span>
                              )}
                            </td>
                            <td className="py-2.5 px-2 text-center font-black text-sky-400 font-mono tabular-nums">
                              {row.points}
                            </td>
                            <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-300">
                              {row.played}
                            </td>
                            <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-400">
                              {row.won}
                            </td>
                            <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-400">
                              {row.drawn}
                            </td>
                            <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-400">
                              {row.lost}
                            </td>
                            <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-400">
                              {row.goalsFor}
                            </td>
                            <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-400">
                              {row.goalsAgainst}
                            </td>
                            <td
                              className={`py-2.5 px-2 text-center font-mono tabular-nums font-bold ${
                                row.goalDifference > 0
                                  ? 'text-emerald-400'
                                  : row.goalDifference < 0
                                  ? 'text-rose-400'
                                  : 'text-slate-400'
                              }`}
                            >
                              {row.goalDifference > 0
                                ? `+${row.goalDifference}`
                                : row.goalDifference}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-300 font-semibold">
                              {row.efficiency.toFixed(1)}%
                            </td>
                          </tr>
                        );
                      })}
                      {filteredEstaduaisRows.length === 0 && (
                        <tr>
                          <td colSpan={13} className="py-8 text-center text-slate-500 text-xs">
                            Nenhum clube estadual encontrado com os filtros atuais.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="px-4 py-2.5 bg-slate-900/80 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-amber-300 font-semibold">● Campeão Estadual</span>
                    <span className="text-sky-300 font-semibold">● Vaga Série D (64 via RNF)</span>
                    <span className="text-emerald-400 font-semibold">● Vaga Copa do Brasil</span>
                  </div>
                  <span className="font-mono tabular-nums">
                    Exibindo {filteredEstaduaisRows.length} de {estaduaisOverallRanking.rows.length} clubes
                  </span>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* TAB: Mapa Oficial de Vagas das Ligas Continentais & Mundial de Clubes FIFA */}
      {activeTab === 'world_spots' && (
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 sm:p-6 shadow-2xl space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <div className="text-xs text-emerald-400 font-bold font-mono">
                FIFA · Sistema de Classificação Continental & Mundial de Clubes
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white mt-0.5">
                Vagas Continentais e Mundial de Clubes FIFA {seasonYear}
              </h2>
              <p className="text-xs text-slate-400 mt-1 max-w-3xl">
                As ligas da América do Norte, Ásia/Rússia e África enviam seus campeões diretamente para disputar a Copa Intercontinental FIFA / Mundial de Clubes em dezembro, além da corrida pelas vagas quadrienais no Super Mundial de Clubes da FIFA.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedComp('intercontinental');
                  setActiveTab('bracket');
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ver Chave do Mundial de Clubes
              </button>
            </div>
          </div>

          {/* Mundial de Clubes / Copa Intercontinental 6 Continental Berths */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-black text-white">
                Representantes da Copa Intercontinental FIFA (Catar)
              </h3>
              <span className="text-xs font-mono tabular-nums text-amber-300">
                Playoff + Copa África–Ásia–Pacífico + Dérbi das Américas → Copa Challenger → Final
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
              {(() => {
                const icFinal = fixturesIntercontinental.find((f) => f.id.includes('_final_'));
                const icQ1 = fixturesIntercontinental.find((f) => f.id.includes('_q1_'));
                const icQ2 = fixturesIntercontinental.find((f) => f.id.includes('_q2_'));
                const icPo = fixturesIntercontinental.find((f) => f.id.includes('_po_'));
                const isIc2026 = Boolean(icFinal && icFinal.id === 'intercont_final_2026');
                const icYearMatch = icFinal?.id.match(/_(\d{4})$/);
                const icYear = icYearMatch ? Number(icYearMatch[1]) : seasonYear;
                const splitSeasonLbl = `${icYear - 1}–${String(icYear).slice(2)}`;
                return [
                  {
                    slotKey: 'UEFA',
                    region: 'UEFA (Final · 16/12)',
                    origin: isIc2026
                      ? 'Campeão UEFA Champions 2025–26'
                      : `Campeão UEFA Champions ${splitSeasonLbl}`,
                    clubId: icFinal?.homeTeamId,
                  },
                  {
                    slotKey: 'CONMEBOL',
                    region: 'CONMEBOL (Dérbi · 09/12)',
                    origin: `Campeão Libertadores ${icYear}`,
                    clubId: icQ1?.homeTeamId,
                  },
                  {
                    slotKey: 'CONCACAF',
                    region: 'CONCACAF (Dérbi · 09/12)',
                    origin: `Campeão CONCACAF ${icYear}`,
                    clubId: icQ1?.awayTeamId,
                  },
                  {
                    slotKey: 'CAF',
                    region: isIc2026
                      ? 'CAF (Copa Challenger · 12/12)'
                      : 'CAF (2ª Fase · 19/09)',
                    origin: isIc2026
                      ? 'Campeão CAF Champions 2025–26'
                      : `Campeão CAF Champions ${splitSeasonLbl}`,
                    clubId: icQ2?.homeTeamId,
                  },
                  {
                    slotKey: 'AFC',
                    region: isIc2026 ? 'AFC (Eliminado 2ª Fase)' : 'AFC (Playoff · 26/08)',
                    origin: isIc2026
                      ? 'Campeão AFC Elite 2025–26'
                      : `Campeão AFC Elite ${splitSeasonLbl}`,
                    clubId: icPo?.homeTeamId,
                  },
                  {
                    slotKey: 'OFC',
                    region: isIc2026 ? 'OFC (Eliminado 1ª Fase)' : 'OFC (Playoff · 26/08)',
                    origin: `Campeão OFC Pro League ${icYear}`,
                    clubId: icPo?.awayTeamId,
                  },
                ];
              })().map((berth) => {
                const repClub =
                  berth.clubId && !berth.clubId.toUpperCase().startsWith('TBD')
                    ? clubsByIdMap.get(berth.clubId)
                    : undefined;
                return (
                  <div
                    key={berth.slotKey}
                    onClick={() => repClub && onInspectClub?.(repClub.id)}
                    className={`p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2 ${
                      repClub && onInspectClub ? 'hover:border-amber-400/50 cursor-pointer transition-colors' : ''
                    }`}
                  >
                    <div className="text-[11px] font-bold text-amber-400 truncate">
                      {berth.region}
                    </div>
                    {repClub ? (
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-[10px] shrink-0 border border-white/15"
                          style={{
                            backgroundColor: repClub.colors.primary,
                            color: repClub.colors.text,
                          }}
                        >
                          {repClub.initials}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-black text-white truncate">
                            {repClub.shortName}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {repClub.country || 'Brasil'}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs font-semibold text-slate-400 py-1.5">
                        Em definição na temporada
                      </div>
                    )}
                    <div className="text-[10px] text-slate-500 pt-1.5 border-t border-slate-800/80 truncate">
                      {berth.origin}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 7 National Leagues -> Continental Champions for Mundial de Clubes */}
          <div className="space-y-3 pt-2 border-t border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black text-white">
                Ligas Continentais e Campeões Nacionais
              </h3>
              <span className="text-xs font-mono tabular-nums text-emerald-400">
                Líderes de cada continente garantem acesso direto à Copa Intercontinental FIFA
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {WORLD_LEAGUE_IDS.map((wlId) => {
                const meta = WORLD_LEAGUES_META[wlId];
                const leagueEntry = worldReport.byLeague[wlId];
                const qualIds = leagueEntry?.internationalIds || [];

                return (
                  <div
                    key={wlId}
                    className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
                      <div className="flex items-center gap-2.5">
                        <span className="text-lg">{meta.flagEmoji}</span>
                        <div>
                          <div className="text-sm font-black text-white">
                            {meta.country} · {meta.shortName}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                            <span>{meta.macroRegionLabel}</span> ·{' '}
                            <span className="text-emerald-400">
                              Disputa Mundial FIFA
                            </span>
                            {meta.relegationSlots > 0
                              ? ` · Z-${meta.relegationSlots}`
                              : ' · Sem rebaixamento'}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setSelectedComp(wlId);
                          setActiveTab('table');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Ver Tabela
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                      {qualIds.map((clubId, idx) => {
                        const cObj = clubsByIdMap.get(clubId);
                        if (!cObj) return null;
                        const isLeader = clubId === leagueEntry?.championId;
                        return (
                          <button
                            key={clubId}
                            type="button"
                            onClick={() => onInspectClub?.(cObj.id)}
                            className="w-full flex items-center justify-between gap-2 py-1.5 px-2.5 rounded-lg bg-slate-950/60 hover:bg-slate-800/80 text-left transition-colors cursor-pointer"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="w-4 h-4 rounded flex items-center justify-center text-[8px] font-black shrink-0"
                                style={{
                                  backgroundColor: cObj.colors.primary,
                                  color: cObj.colors.text,
                                }}
                              >
                                {cObj.initials.slice(0, 2)}
                              </span>
                              <span
                                className={`truncate font-semibold ${
                                  cObj.id === userClub.id
                                    ? 'text-sky-300 font-black'
                                    : 'text-slate-100'
                                }`}
                              >
                                {cObj.shortName}
                              </span>
                            </div>
                            <span
                              className={`text-[10px] font-mono tabular-nums shrink-0 ${
                                isLeader ? 'text-amber-300 font-bold' : 'text-emerald-300'
                              }`}
                            >
                              {isLeader ? '1º · Mundial' : `${idx + 1}º`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB: Mapa Oficial de Vagas UEFA (10 Países -> 36 Champions + 36 Europa + 36 Conference) */}
      {activeTab === 'uefa_spots' && (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <div className="text-xs text-indigo-400 font-bold font-mono">
                UEFA · Sistema Oficial de Classificação Continental Europeu (Fase de Liga · 36 Clubes)
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white mt-0.5">
                Mapa de Vagas UEFA em Tempo Real — Temporada {seasonYear + 1}
              </h2>
              <p className="text-xs text-slate-400 mt-1 max-w-3xl">
                Os 36 classificados da UEFA Champions League, 36 da Europa League e 36 da Conference League no formato oficial de Fase de Liga são definidos pelas tabelas das 17 ligas de elite europeias, pelos campeões das copas nacionais de cada país (FA Cup na Inglaterra, Copa del Rey, DFB-Pokal, Coppa Italia e demais taças) para a Europa League e pelos campeões continentais da temporada.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums text-slate-300">
              <span>
                Champions:{' '}
                <strong className="text-indigo-400">
                  {uefaReport.championsLeagueIds.length}/36
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Europa:{' '}
                <strong className="text-amber-400">{uefaReport.europaLeagueIds.length}/36</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Conference:{' '}
                <strong className="text-emerald-400">
                  {uefaReport.conferenceLeagueIds.length}/36
                </strong>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {uefaReport.orderedTopLeagues.map((leagueSummary) => {
              const euMeta = EUROPEAN_LEAGUES_META[leagueSummary.leagueId];
              const cupLabel = leagueSummary.uelCupName || 'Copa';
              return (
                <div
                  key={leagueSummary.leagueId}
                  className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg">{leagueSummary.flagEmoji}</span>
                      <div>
                        <div className="text-sm font-black text-white">
                          {leagueSummary.country} · {leagueSummary.leagueName}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                          <span className="text-indigo-300">
                            {euMeta.uclBerths}
                            {euMeta.uclPlayoffBerths ? `+${euMeta.uclPlayoffBerths}P` : ''} UCL
                          </span>{' '}
                          ·{' '}
                          <span className="text-amber-300">
                            {euMeta.uelBerths}
                            {euMeta.uelPlayoffBerths ? `+${euMeta.uelPlayoffBerths}P` : '+1'} ({cupLabel}) UEL
                          </span>{' '}
                          ·{' '}
                          <span className="text-emerald-300">
                            {euMeta.ueclBerths}
                            {euMeta.ueclPlayoffBerths ? `+${euMeta.ueclPlayoffBerths}P` : ''} UECL
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setSelectedComp(leagueSummary.leagueId);
                        setActiveTab('table');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Ver Tabela
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold text-indigo-400">
                        Champions ({leagueSummary.uclIds.length})
                      </div>
                      {leagueSummary.uclIds.map((clubId, idx) => {
                        const cObj = clubsByIdMap.get(clubId);
                        if (!cObj) return null;
                        return (
                          <button
                            key={clubId}
                            type="button"
                            onClick={() => onInspectClub?.(cObj.id)}
                            className="w-full flex items-center justify-between gap-2 py-1 px-2 rounded-lg hover:bg-slate-800/80 text-left transition-colors cursor-pointer"
                          >
                            <span
                              className={`truncate font-semibold ${
                                cObj.id === userClub.id
                                  ? 'text-sky-300 font-black'
                                  : 'text-slate-100'
                              }`}
                            >
                              {cObj.shortName}
                            </span>
                            <span className="text-[10px] text-indigo-300 font-mono tabular-nums shrink-0">
                              {idx + 1}º
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold text-amber-400">
                        Europa League ({leagueSummary.uelIds.length})
                      </div>
                      {leagueSummary.uelIds.map((clubId) => {
                        const cObj = clubsByIdMap.get(clubId);
                        if (!cObj) return null;
                        const isCupChamp = leagueSummary.uelCupChampionId === clubId;
                        return (
                          <button
                            key={clubId}
                            type="button"
                            onClick={() => onInspectClub?.(cObj.id)}
                            className="w-full flex items-center justify-between gap-2 py-1 px-2 rounded-lg hover:bg-slate-800/80 text-left transition-colors cursor-pointer"
                          >
                            <span
                              className={`truncate font-semibold ${
                                cObj.id === userClub.id
                                  ? 'text-sky-300 font-black'
                                  : 'text-slate-200'
                              }`}
                            >
                              {cObj.shortName}
                            </span>
                            <span className="text-[10px] text-amber-300 font-mono tabular-nums shrink-0">
                              {isCupChamp ? cupLabel : 'UEL'}
                            </span>
                          </button>
                        );
                      })}
                      {!leagueSummary.uelCupChampionId && !leagueSummary.uelCupInheritedToLeague && (
                        <div className="py-1 px-2 rounded-lg border border-dashed border-amber-500/30 text-[10px] text-amber-300/80 truncate">
                          🏆 Campeão {cupLabel} (a definir)
                        </div>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold text-emerald-400">
                        Conference ({leagueSummary.ueclIds.length})
                      </div>
                      {leagueSummary.ueclIds.map((clubId) => {
                        const cObj = clubsByIdMap.get(clubId);
                        if (!cObj) return null;
                        return (
                          <button
                            key={clubId}
                            type="button"
                            onClick={() => onInspectClub?.(cObj.id)}
                            className="w-full flex items-center justify-between gap-2 py-1 px-2 rounded-lg hover:bg-slate-800/80 text-left transition-colors cursor-pointer"
                          >
                            <span
                              className={`truncate font-semibold ${
                                cObj.id === userClub.id
                                  ? 'text-sky-300 font-black'
                                  : 'text-slate-200'
                              }`}
                            >
                              {cObj.shortName}
                            </span>
                            <span className="text-[10px] text-emerald-300 font-mono tabular-nums shrink-0">
                              UECL
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB: Mapa Oficial de Vagas CONMEBOL (47 Libertadores [28 Grupos + 13 Pré F2 + 6 Pré F1] + 56 Sul-Americana [12 Grupos + 32 1ª Fase + 12 Lib]) */}
      {activeTab === 'conmebol_spots' && (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <div className="text-xs text-amber-400 font-bold font-mono uppercase tracking-wider flex items-center gap-1.5">
                <span>🌎 CONMEBOL</span>
                <span>·</span>
                <span>Sistema Oficial de Classificação Continental (47 LIB · 56 SULA)</span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white mt-1">
                Vagas Libertadores &amp; Sul-Americana — Temporada {(saSeasonYear ?? seasonYear) + 1}
              </h2>
              <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
                A <strong>Libertadores (47 clubes)</strong> divide suas vagas em{' '}
                <strong className="text-amber-300">Fase de Grupos (28 diretos)</strong>,{' '}
                <strong className="text-orange-300">2ª Fase Preliminar (13)</strong> e{' '}
                <strong className="text-rose-300">1ª Fase Preliminar (6)</strong>. A{' '}
                <strong>Sul-Americana (56 clubes)</strong> reúne{' '}
                <strong className="text-cyan-300">12 diretos nos Grupos (6 BRA + 6 ARG)</strong>,{' '}
                <strong className="text-sky-300">32 na 1ª Fase nacional (4 de cada um dos outros 8 países)</strong> e{' '}
                <strong className="text-indigo-300">12 migrantes da Libertadores</strong> (4 eliminados da 3ª Fase nos Grupos + 8 terceiros colocados nos Playoffs).
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3">
              <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setConmebolSpotsViewMode('clubs');
                  }}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    conmebolSpotsViewMode === 'clubs'
                      ? 'bg-amber-400 text-slate-950 font-black shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Clubes em Tempo Real
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setConmebolSpotsViewMode('matrix');
                  }}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    conmebolSpotsViewMode === 'matrix'
                      ? 'bg-amber-400 text-slate-950 font-black shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Matriz Oficial (47 / 56)
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono tabular-nums text-slate-300 bg-slate-900/80 px-3 py-2 rounded-xl border border-slate-800">
                <span>
                  LIB:{' '}
                  <strong className="text-amber-400 font-black">
                    {conmebolReport.libertadoresDirect28Ids.length +
                      conmebolReport.libertadoresPhase2Ids.length +
                      conmebolReport.libertadoresPhase1Ids.length}
                    /47
                  </strong>{' '}
                  <span className="text-[10px] text-slate-400">
                    ({conmebolReport.libertadoresDirect28Ids.length}G · {conmebolReport.libertadoresPhase2Ids.length}F2 · {conmebolReport.libertadoresPhase1Ids.length}F1)
                  </span>
                </span>
                <span className="text-slate-600" aria-hidden="true">|</span>
                <span>
                  SULA:{' '}
                  <strong className="text-cyan-400 font-black">
                    {conmebolReport.sulamericanaDirect12Ids.length + conmebolReport.sulamericanaPhase1Ids.length}+12/56
                  </strong>{' '}
                  <span className="text-[10px] text-slate-400">
                    ({conmebolReport.sulamericanaDirect12Ids.length}G · {conmebolReport.sulamericanaPhase1Ids.length} F1 + 12 Lib)
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* MODO MATRIZ OFICIAL: Comparativo detalhado das etapas + 10 países */}
          {conmebolSpotsViewMode === 'matrix' && (
            <div className="space-y-4">
              <div className="overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-black text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-3">Federação</th>
                      <th className="py-3 px-3">Competição</th>
                      <th className="py-3 px-2 text-center text-amber-300">LIB G</th>
                      <th className="py-3 px-2 text-center text-orange-300">Pré F2</th>
                      <th className="py-3 px-2 text-center text-rose-300">Pré F1</th>
                      <th className="py-3 px-2 text-center text-amber-400">Total LIB</th>
                      <th className="py-3 px-2 text-center text-cyan-300">SULA G</th>
                      <th className="py-3 px-2 text-center text-sky-300">SULA 1ªF</th>
                      <th className="py-3 px-2 text-center text-cyan-400">Total SULA</th>
                      <th className="py-3 px-4 min-w-[300px]">Critérios Oficiais de Classificação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-medium">
                    <tr className="bg-amber-500/10">
                      <td className="py-2.5 px-3 font-black text-amber-300 whitespace-nowrap">
                        <span className="mr-2 text-sm">🏆</span>
                        <span>CONMEBOL</span>
                      </td>
                      <td className="py-2.5 px-3 text-amber-200/90 whitespace-nowrap font-semibold">
                        Vagas Extras Continentais
                      </td>
                      <td className="py-2.5 px-2 text-center font-black font-mono text-amber-300 tabular-nums">
                        2
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-slate-500 tabular-nums">
                        0
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-slate-500 tabular-nums">
                        0
                      </td>
                      <td className="py-2.5 px-2 text-center font-black font-mono text-amber-400 tabular-nums">
                        2
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-slate-500 tabular-nums">
                        0
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-slate-500 tabular-nums">
                        0
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-slate-500 tabular-nums">
                        0
                      </td>
                      <td className="py-2.5 px-4 text-[11px] text-amber-100/90 leading-relaxed">
                        Vaga Extra 1 (Grupos · Cabeça do Grupo A): Campeão da Copa Libertadores anterior · Vaga Extra 2 (Grupos · Pote 2): Campeão da Copa Sul-Americana anterior.
                      </td>
                    </tr>
                    <tr className="bg-cyan-500/10">
                      <td className="py-2.5 px-3 font-black text-cyan-300 whitespace-nowrap">
                        <span className="mr-2 text-sm">🔄</span>
                        <span>Migração LIB</span>
                      </td>
                      <td className="py-2.5 px-3 text-cyan-200/90 whitespace-nowrap font-semibold">
                        Transferência Libertadores ➔ SULA
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-slate-500 tabular-nums">
                        —
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-slate-500 tabular-nums">
                        —
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-slate-500 tabular-nums">
                        —
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-slate-500 tabular-nums">
                        —
                      </td>
                      <td className="py-2.5 px-2 text-center font-black font-mono text-cyan-300 tabular-nums">
                        +4
                      </td>
                      <td className="py-2.5 px-2 text-center font-black font-mono text-indigo-300 tabular-nums" title="8 terceiros colocados dos grupos da Libertadores entram nos Playoffs das Oitavas">
                        +8 PO
                      </td>
                      <td className="py-2.5 px-2 text-center font-black font-mono text-cyan-400 tabular-nums">
                        12
                      </td>
                      <td className="py-2.5 px-4 text-[11px] text-cyan-100/90 leading-relaxed">
                        <strong>4 eliminados da 3ª Fase Pré-Lib</strong> entram no Pote 4 dos Grupos da Sul-Americana (com bloqueio total de país). <strong>8 terceiros colocados dos grupos da Libertadores</strong> entram nos Playoffs das Oitavas contra os 8 vices dos grupos da SULA.
                      </td>
                    </tr>
                    {CONMEBOL_COUNTRY_DISTRIBUTION_TABLE.map((row) => {
                      const isUserCountry =
                        (userClub.division === 'SA' &&
                          getSouthAmericanLeagueByCountry(userClub.country) === row.leagueId) ||
                        (userClub.division !== 'SA' &&
                          userClub.division !== 'EU' &&
                          userClub.division !== 'WL' &&
                          row.country === 'Brasil');
                      return (
                        <tr
                          key={row.country}
                          className={`transition-colors ${
                            isUserCountry ? 'bg-sky-500/10' : 'hover:bg-slate-900/40'
                          }`}
                        >
                          <td className="py-2.5 px-3 font-bold text-white whitespace-nowrap">
                            <span className="mr-2 text-sm">{row.flagEmoji}</span>
                            <span>{row.country}</span>
                            {isUserCountry && (
                              <span className="ml-1.5 text-[9px] bg-sky-500/20 text-sky-300 px-1 py-0.5 rounded font-black">
                                SUA LIGA
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-slate-300 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.playClick();
                                setSelectedComp(row.leagueId);
                                setActiveTab('table');
                              }}
                              className="hover:text-amber-300 transition-colors underline decoration-slate-700 hover:decoration-amber-400 cursor-pointer text-left"
                            >
                              {COMPETITIONS_CATALOG[row.leagueId]?.name || row.leagueId}
                            </button>
                          </td>
                          <td className="py-2.5 px-2 text-center font-black font-mono text-amber-300 tabular-nums">
                            {row.libertadoresGrupos}
                          </td>
                          <td className="py-2.5 px-2 text-center font-black font-mono text-orange-300 tabular-nums">
                            {row.libertadoresPreFase2}
                          </td>
                          <td className="py-2.5 px-2 text-center font-black font-mono text-rose-300 tabular-nums">
                            {row.libertadoresPreFase1}
                          </td>
                          <td className="py-2.5 px-2 text-center font-black font-mono text-amber-400 tabular-nums">
                            {row.libertadoresTotal}
                          </td>
                          <td className="py-2.5 px-2 text-center font-black font-mono text-cyan-300 tabular-nums">
                            {row.sulamericanaGrupos}
                          </td>
                          <td className="py-2.5 px-2 text-center font-black font-mono text-sky-300 tabular-nums">
                            {row.sulamericanaPreliminar}
                          </td>
                          <td className="py-2.5 px-2 text-center font-black font-mono text-cyan-400 tabular-nums">
                            {row.sulamericanaTotal}
                          </td>
                          <td className="py-2.5 px-4 text-[11px] text-slate-400 leading-relaxed">
                            <div className="space-y-0.5">
                              <div>
                                <strong className="text-amber-300 font-semibold">LIB:</strong>{' '}
                                {row.criteriaLibertadores}
                              </div>
                              <div>
                                <strong className="text-cyan-300 font-semibold">SULA:</strong>{' '}
                                {row.criteriaSulamericana}
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot className="bg-slate-900/90 font-bold text-xs border-t border-slate-700 text-slate-200">
                    <tr>
                      <td colSpan={2} className="py-3 px-3 uppercase tracking-wider text-slate-400">
                        Total Oficial CONMEBOL
                      </td>
                      <td className="py-3 px-2 text-center font-black text-amber-300 font-mono">
                        28
                      </td>
                      <td className="py-3 px-2 text-center font-black text-orange-300 font-mono">
                        13
                      </td>
                      <td className="py-3 px-2 text-center font-black text-rose-300 font-mono">
                        6
                      </td>
                      <td className="py-3 px-2 text-center font-black text-amber-400 font-mono">
                        47
                      </td>
                      <td className="py-3 px-2 text-center font-black text-cyan-300 font-mono">
                        12+4
                      </td>
                      <td className="py-3 px-2 text-center font-black text-sky-300 font-mono">
                        32
                      </td>
                      <td className="py-3 px-2 text-center font-black text-cyan-400 font-mono">
                        56
                      </td>
                      <td className="py-3 px-4 text-[11px] text-slate-400">
                        LIB: 28 diretos + 4 da Pré (G1–G4) = 32 Grupos. SULA: 12 BRA/ARG + 16 da 1ª Fase + 4 da Pré-Lib = 32 Grupos (+8 3ºs da Lib nos Playoffs).
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-3.5 space-y-1.5">
                  <div className="text-amber-400 font-bold flex items-center gap-1.5">
                    <span>🏆 Libertadores · 47 Clubes &amp; Repasse</span>
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    <strong>Grupos (28):</strong> Campeões da Libertadores e Sul-Americana + Vagas 1–5 de BRA/ARG + Vagas 1–2 dos outros 8 países.{' '}
                    <strong>Pré-Lib (13 F2 + 6 F1):</strong> 19 clubes disputam 4 vagas (G1–G4). No Brasil (2027+), Brasil 6 é do Vice da Copa do Brasil e Brasil 7 do 5º do Brasileirão.
                  </p>
                </div>

                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-3.5 space-y-1.5">
                  <div className="text-orange-300 font-bold flex items-center gap-1.5">
                    <span>🎱 Libertadores · Potes, Bloqueios &amp; Oitavas</span>
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    <strong>Pré-Lib:</strong> Potes pelo Ranking CONMEBOL sem confrontos do mesmo país.{' '}
                    <strong>Grupos:</strong> Pote 1 (Campeão Lib no Grupo A + 7 melhores), Pote 2 (Campeão Sula + 7), Pote 3 (8), Pote 4 (4 piores + G1–G4, que têm exceção de país).{' '}
                    <strong>Oitavas:</strong> Sorteio Pote 1 (1ºs) x Pote 2 (2ºs) sem restrição de país.
                  </p>
                </div>

                <div className="bg-slate-900/50 border border-cyan-900/50 rounded-xl p-3.5 space-y-1.5">
                  <div className="text-cyan-400 font-bold flex items-center gap-1.5">
                    <span>🥈 Sul-Americana · 56 Clubes &amp; 1ª Fase Nacional</span>
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    <strong>12 diretos nos Grupos:</strong> 6 do Brasil (6º–11º) e 6 da Argentina.{' '}
                    <strong>32 na 1ª Fase (8 países):</strong> 4 clubes de cada federação se enfrentam em 2 duelos nacionais por país (em 2026 jogo único; a partir de 2027 ida e volta), classificando 16 clubes (2 por país) aos Grupos.
                  </p>
                </div>

                <div className="bg-slate-900/50 border border-cyan-900/50 rounded-xl p-3.5 space-y-1.5">
                  <div className="text-sky-300 font-bold flex items-center gap-1.5">
                    <span>🛡️ Sul-Americana · Potes, Bloqueio Absoluto &amp; Playoffs</span>
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    <strong>Grupos (32):</strong> 4 Potes de 8 pelo Ranking CONMEBOL (Pote 4: 4 piores + 4 eliminados da 3ª Fase da Libertadores). <strong>Proibição total de mesmo país</strong>, sem exceção no Pote 4.{' '}
                    <strong>Playoffs (sem sorteio):</strong> 8 vices da Sula x 8 terceiros da Lib por campanha olímpica.{' '}
                    <strong>Oitavas:</strong> Sorteio único Pote 1 (líderes) x Pote 2 (vencedores dos Playoffs), sem restrição de país.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* MODO CLUBES EM TEMPO REAL: Vagas Extras CONMEBOL + Cards dos 10 países */}
          {conmebolSpotsViewMode === 'clubs' && (
            <div className="space-y-5">
              {/* Vagas Extras CONMEBOL (2 vagas diretas na Fase de Grupos) */}
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-black text-amber-300 flex items-center gap-2">
                    <span>🌎 CONMEBOL · 2 Vagas Extras na Fase de Grupos</span>
                  </div>
                  <span className="text-[10px] font-mono text-amber-200/80">
                    Campeão Libertadores (Pote 1 · Grupo A) &amp; Campeão Sul-Americana (Pote 2)
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  {(['libertadores', 'sulamericana'] as const).map((extraType) => {
                    const extraClubId =
                      extraType === 'libertadores'
                        ? conmebolReport.libertadoresDefendingChampId
                        : conmebolReport.sulamericanaDefendingChampId;
                    const extraClub = extraClubId ? clubsByIdMap.get(extraClubId) : undefined;
                    return (
                      <div
                        key={extraType}
                        className="bg-slate-950/75 border border-slate-800 rounded-lg px-3 py-2 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {extraClub ? (
                            <span
                              className="w-5 h-5 rounded flex items-center justify-center text-[9px] font-black shrink-0"
                              style={{
                                backgroundColor: extraClub.colors.primary,
                                color: extraClub.colors.text,
                              }}
                            >
                              {extraClub.initials.slice(0, 2)}
                            </span>
                          ) : (
                            <span className="w-5 h-5 rounded bg-amber-400/20 text-amber-300 flex items-center justify-center text-[10px] shrink-0">
                              🏆
                            </span>
                          )}
                          <div className="min-w-0">
                            <div className="text-[10px] text-slate-400 font-semibold">
                              {extraType === 'libertadores'
                                ? 'Vaga Extra 1 · Campeão da Libertadores'
                                : 'Vaga Extra 2 · Campeão da Sul-Americana'}
                            </div>
                            <div className="font-bold text-white truncate">
                              {extraClub ? extraClub.name : 'A definir na final atual'}
                            </div>
                          </div>
                        </div>
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 shrink-0">
                          {extraType === 'libertadores' ? 'Pote 1 · Gr. A' : 'Grupos · Pote 2'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {conmebolReport.orderedCountries.map((countrySummary) => {
                  const leagueCatMeta = COMPETITIONS_CATALOG[countrySummary.leagueId];
                  const formatReasonTag = (reason: string, pos: number) => {
                    if (reason === 'Campeão da Copa do Brasil') return 'CDB';
                    if (reason === 'Vice da Copa do Brasil') return 'Vice CDB';
                    if (reason === 'Campeão da Copa Argentina') return 'Copa ARG';
                    if (reason === 'Campeão da Copa Colômbia') return 'Copa COL';
                    if (reason === 'Campeão da Copa Nacional') return 'Copa Nac.';
                    if (reason === 'Vice da Copa Nacional') return 'Vice Copa';
                    if (reason === 'Campeão da Copa do Chile') return 'Copa CHI';
                    if (reason === 'Campeão da Copa Paraguai') return 'Copa PAR';
                    if (reason === 'Campeão da Copa Equador') return 'Copa EQU';
                    if (reason === 'Campeão da Copa Bolívia') return 'Copa BOL';
                    return pos > 0 ? `${pos}º` : 'Liga';
                  };
                  return (
                    <div
                      key={countrySummary.country}
                      className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3.5"
                    >
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl">{leagueCatMeta?.badgeEmoji || countrySummary.flagEmoji || '🌎'}</span>
                          <div>
                            <div className="text-sm font-black text-white flex items-center gap-2">
                              <span>{countrySummary.country}</span>
                              <span className="text-[10px] text-slate-500 font-mono">{countrySummary.flagCode}</span>
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {countrySummary.leagueName} ·{' '}
                              <span className="text-amber-300 font-mono tabular-nums font-bold">
                                {countrySummary.totalLibertadoresBerths} LIB
                              </span>{' '}
                              <span className="text-[10px] text-slate-500 font-mono">
                                ({countrySummary.libertadoresDirectBerths}G
                                {countrySummary.libertadoresPhase2Berths > 0 ? `+${countrySummary.libertadoresPhase2Berths}F2` : ''}
                                {countrySummary.libertadoresPhase1Berths > 0 ? `+${countrySummary.libertadoresPhase1Berths}F1` : ''})
                              </span>{' '}
                              /{' '}
                              <span className="text-cyan-300 font-mono tabular-nums font-bold">
                                {countrySummary.totalSulamericanaBerths} SULA
                              </span>{' '}
                              <span className="text-[10px] text-slate-500 font-mono">
                                ({countrySummary.sulamericanaDirectBerths > 0 ? `${countrySummary.sulamericanaDirectBerths}G` : `${countrySummary.sulamericanaPreliminaryBerths} F1`})
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setSelectedComp(countrySummary.leagueId);
                            setActiveTab('table');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Ver Tabela
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                        {/* Coluna Libertadores */}
                        <div className="space-y-2">
                          <div className="text-[11px] font-bold text-amber-400 flex items-center justify-between">
                            <span>🏆 CONMEBOL Libertadores ({countrySummary.libertadoresClubs.length})</span>
                            <span className="text-[10px] text-slate-500 font-mono">
                              {countrySummary.totalLibertadoresBerths} vagas
                            </span>
                          </div>

                          <div className="space-y-1">
                            {countrySummary.libertadoresClubs.map((entry) => {
                              const cObj = clubsByIdMap.get(entry.clubId);
                              if (!cObj) return null;
                              const stageBadgeClass =
                                entry.stage === 'libertadores_grupos'
                                  ? 'bg-amber-400/20 text-amber-300'
                                  : entry.stage === 'libertadores_pre_fase2'
                                  ? 'bg-orange-400/20 text-orange-300'
                                  : 'bg-rose-400/20 text-rose-300';
                              const stageBadgeLabel =
                                entry.stage === 'libertadores_grupos'
                                  ? 'Grupos'
                                  : entry.stage === 'libertadores_pre_fase2'
                                  ? 'Pré F2'
                                  : 'Pré F1';
                              return (
                                <button
                                  key={entry.clubId}
                                  type="button"
                                  onClick={() => onInspectClub?.(cObj.id)}
                                  className="w-full flex items-center justify-between gap-2 py-1 px-2 rounded-lg hover:bg-slate-800/80 text-left transition-colors cursor-pointer group"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span
                                      className="w-4 h-4 rounded flex items-center justify-center text-[8px] font-black shrink-0"
                                      style={{
                                        backgroundColor: cObj.colors.primary,
                                        color: cObj.colors.text,
                                      }}
                                    >
                                      {cObj.initials.slice(0, 2)}
                                    </span>
                                    <span
                                      className={`truncate font-semibold ${
                                        cObj.id === userClub.id
                                          ? 'text-sky-300 font-black'
                                          : 'text-slate-100 group-hover:text-amber-300 transition-colors'
                                      }`}
                                    >
                                      {cObj.shortName}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-1 shrink-0">
                                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${stageBadgeClass}`}>
                                      {stageBadgeLabel}
                                    </span>
                                    <span className="text-[10px] text-slate-400 font-mono tabular-nums">
                                      {formatReasonTag(entry.reason, entry.positionInLeague)}
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Coluna Sul-Americana */}
                        <div className="space-y-2">
                          <div className="text-[11px] font-bold text-cyan-400 flex items-center justify-between">
                            <span>🥈 CONMEBOL Sul-Americana ({countrySummary.sulamericanaClubs.length})</span>
                            <span className="text-[10px] text-slate-500 font-mono">
                              {countrySummary.totalSulamericanaBerths} vagas
                            </span>
                          </div>

                          <div className="space-y-1">
                            {countrySummary.sulamericanaClubs.map((entry) => {
                              const cObj = clubsByIdMap.get(entry.clubId);
                              if (!cObj) return null;
                              return (
                                <button
                                  key={entry.clubId}
                                  type="button"
                                  onClick={() => onInspectClub?.(cObj.id)}
                                  className="w-full flex items-center justify-between gap-2 py-1 px-2 rounded-lg hover:bg-slate-800/80 text-left transition-colors cursor-pointer group"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span
                                      className="w-4 h-4 rounded flex items-center justify-center text-[8px] font-black shrink-0"
                                      style={{
                                        backgroundColor: cObj.colors.primary,
                                        color: cObj.colors.text,
                                      }}
                                    >
                                      {cObj.initials.slice(0, 2)}
                                    </span>
                                    <span
                                      className={`truncate font-semibold ${
                                        cObj.id === userClub.id
                                          ? 'text-sky-300 font-black'
                                          : 'text-slate-200 group-hover:text-cyan-300 transition-colors'
                                      }`}
                                    >
                                      {cObj.shortName}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-1 shrink-0">
                                    <span
                                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                                        entry.stage === 'sulamericana_grupos'
                                          ? 'bg-cyan-400/20 text-cyan-300'
                                          : 'bg-sky-400/20 text-sky-300'
                                      }`}
                                    >
                                      {entry.stage === 'sulamericana_grupos' ? 'Grupos' : '1ª Fase'}
                                    </span>
                                    <span className="text-[10px] text-slate-400 font-mono tabular-nums">
                                      {formatReasonTag(entry.reason, entry.positionInLeague)}
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bloco Oficial: Transferência Fase 3 Pré-Libertadores para Sul-Americana */}
              {conmebolReport.preLibertadoresPhase3EliminatedIds.length > 0 && (
                <div className="bg-slate-900/80 border border-amber-600/30 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-bold text-amber-300 flex items-center gap-2">
                      <span>🔄</span>
                      <span>Repescagem Oficial: Transferência Pré-Libertadores Fase 3 ➔ Copa Sul-Americana</span>
                    </div>
                    <span className="text-[11px] text-cyan-300 font-mono font-bold">
                      {conmebolReport.preLibertadoresPhase3EliminatedIds.length}/4 Vagas nos Grupos
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    De acordo com o regulamento oficial da CONMEBOL, as 4 equipes derrotadas na Fase 3 da Pré-Libertadores não são desclassificadas do cenário internacional: ganham vaga direta nos potes da <strong>Fase de Grupos da CONMEBOL Sul-Americana</strong>.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    {conmebolReport.preLibertadoresPhase3EliminatedIds.map((cid) => {
                      const cObj = clubsByIdMap.get(cid);
                      if (!cObj) return null;
                      return (
                        <div
                          key={cid}
                          className="bg-slate-950/70 border border-slate-800 rounded-lg p-2 flex items-center gap-2"
                        >
                          <span
                            className="w-4 h-4 rounded flex items-center justify-center text-[8px] font-black shrink-0"
                            style={{
                              backgroundColor: cObj.colors.primary,
                              color: cObj.colors.text,
                            }}
                          >
                            {cObj.initials.slice(0, 2)}
                          </span>
                          <span className="text-xs text-white font-semibold truncate">{cObj.shortName}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB: Knockout / Mata-Mata Bracket */}
      {activeTab === 'bracket' && (
        <div className="space-y-4">
          {renderEstadualSelectorBar(() => setSelectedBracketPhase('ALL'))}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
          {(() => {
            const bracketPool = selectedComp === 'estadual' ? scopedFixtures : currentFixtures;
            const bracketSource =
              selectedComp === 'usa_mls'
                ? bracketPool.filter((f) => isMlsPlayoffFixture(f))
                : selectedComp === 'sud_premier'
                ? bracketPool.filter((f) => isSudanPlayoffFixture(f))
                : selectedComp === 'nzl_national'
                ? bracketPool.filter((f) => isNewZealandPlayoffFixture(f))
                : selectedComp === 'liga_arg'
                ? bracketPool.filter((f) => isArgentinaPlayoffFixture(f))
                : selectedComp === 'liga_arg_2'
                ? bracketPool.filter((f) => isPrimeraNacionalPlayoffFixture(f))
                : selectedComp === 'liga_chi_2'
                ? bracketPool.filter((f) => isChilePrimeraBPlayoffFixture(f))
                : selectedComp === 'liga_col'
                ? bracketPool.filter((f) => isColombiaPlayoffFixture(f))
                : selectedComp === 'liga_col_2'
                ? bracketPool.filter((f) => isColombiaBPlayoffFixture(f))
                : selectedComp === 'liga_equ'
                ? bracketPool.filter(
                    (f) =>
                      isEcuadorPlayoffFixture(f) ||
                      isEcuadorRelegationQuadFixture(f) ||
                      isEcuadorCopaLigaFixture(f)
                  )
                : selectedComp === 'liga_equ_2'
                ? bracketPool.filter((f) => isEcuadorBPlayoffFixture(f))
                : selectedComp === 'serie_b'
                ? bracketPool.filter((f) => f.id.startsWith('serie_b_playoff_'))
                : selectedComp === 'serie_c'
                ? bracketPool.filter((f) => f.id.startsWith('serie_c_playoff_'))
                : selectedComp === 'ger_bundesliga2'
                ? bracketPool.filter((f) => f.id.startsWith('ger_bundesliga2_playoff_'))
                : selectedComp === 'ger_bundesliga'
                ? (fixturesEurope?.ger_bundesliga2 || []).filter((f) =>
                    f.id.startsWith('ger_bundesliga2_playoff_')
                  )
                : selectedComp === 'por_liga2'
                ? bracketPool.filter((f) => f.id.startsWith('por_liga2_playoff_'))
                : selectedComp === 'por_primeira'
                ? (fixturesEurope?.por_liga2 || []).filter((f) =>
                    f.id.startsWith('por_liga2_playoff_')
                  )
                : selectedComp === 'ned_eerste'
                ? bracketPool.filter((f) => isEersteDivisiePlayoffFixture(f))
                : selectedComp === 'ned_eredivisie'
                ? (fixturesEurope?.ned_eerste || []).filter((f) =>
                    isEersteDivisiePlayoffFixture(f)
                  )
                : selectedComp === 'bel_challenger_pro'
                ? bracketPool.filter((f) => isChallengerProPlayoffFixture(f))
                : selectedComp === 'fra_ligue2'
                ? bracketPool.filter((f) => f.id.startsWith('fra_ligue2_playoff_'))
                : selectedComp === 'fra_ligue1'
                ? (fixturesEurope?.fra_ligue2 || []).filter((f) =>
                    f.id.startsWith('fra_ligue2_playoff_')
                  )
                : selectedComp === 'esp_laliga2'
                ? bracketPool.filter((f) => f.id.startsWith('esp_laliga2_playoff_'))
                : selectedComp === 'ita_serie_b'
                ? bracketPool.filter((f) => f.id.startsWith('ita_serie_b_playoff_'))
                : isPureKnockoutComp(selectedComp)
                ? bracketPool
                : bracketPool.filter(
                    (f) =>
                      !(f.cupPhase || '').includes('Rodada ') &&
                      f.cupPhase !== 'Fase de Grupos'
                  );
            const resolveBracketPhaseGroup = (f: Fixture): string => {
              if (selectedComp === 'libertadores') {
                if (f.id.startsWith('lib_pre1_')) return 'Pré-Libertadores • 1ª Fase';
                if (f.id.startsWith('lib_pre2_')) return 'Pré-Libertadores • 2ª Fase';
                if (f.id.startsWith('lib_pre3_')) return 'Pré-Libertadores • 3ª Fase';
              }
              return f.cupPhase || 'Fase Eliminatória';
            };
            const resolveTieBadge = (f: Fixture): string | null => {
              if (selectedComp !== 'libertadores') return null;
              if (f.groupName) return f.groupName;
              const match = f.id.match(/^lib_pre([123])_m(\d+)_/);
              if (!match) return null;
              const phaseNum = match[1];
              const idx = Number(match[2]);
              if (phaseNum === '1') return `Chave E${idx + 1}`;
              if (phaseNum === '2') return `Chave C${idx + 1}`;
              const phaseMatch = (f.cupPhase || '').match(/\((Vaga G\d+[^)]*)\)/);
              return phaseMatch ? phaseMatch[1] : `Vaga G${idx + 1}`;
            };
            const phases = Array.from(
              new Set(bracketSource.map((f) => resolveBracketPhaseGroup(f)))
            );
            const activePhaseFilter =
              selectedBracketPhase === 'ALL' || phases.includes(selectedBracketPhase)
                ? selectedBracketPhase
                : 'ALL';
            const visiblePhases =
              activePhaseFilter === 'ALL'
                ? phases
                : phases.filter((p) => p === activePhaseFilter);

            return (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
                  <div>
                    <h3 className="text-lg font-black text-white flex items-center gap-2">
                      <span>{compMeta.badgeEmoji}</span>
                      <span>
                        {selectedComp === 'estadual'
                          ? `${activeEstadualGroup} · Mata-Mata ${seasonYear}`
                          : selectedComp === 'usa_mls'
                          ? `Audi MLS Cup Playoffs ${seasonYear}`
                          : selectedComp === 'sud_premier'
                          ? `Sudan Premier League · Mata-Mata (Ida e Volta) ${seasonYear}`
                          : selectedComp === 'nzl_national'
                          ? `Liga Nacional da Nova Zelândia · Mata-Mata (Ida e Volta) ${seasonYear}`
                          : selectedComp === 'liga_arg'
                          ? `Liga Profesional Argentina · Mata-Mata Apertura & Clausura (16 clubes) ${seasonYear}`
                          : selectedComp === 'liga_arg_2'
                          ? `Primera Nacional · Final & Torneio Reducido ${seasonYear}`
                          : selectedComp === 'liga_chi_2'
                          ? `Primera B Chile · Liguilla de Ascenso (2º–8º) ${seasonYear}`
                          : selectedComp === 'liga_col'
                          ? `Liga BetPlay Dimayor · Quadrangulares & Finais (Apertura & Finalización) ${seasonYear}`
                          : selectedComp === 'liga_col_2'
                          ? `Torneo BetPlay Dimayor · Quadrangulares, Gran Final & Repechaje ${seasonYear}`
                          : selectedComp === 'liga_equ'
                          ? `LigaPro Serie A · Play-In, Playoffs, Quadrangular & Copa de la Liga ${seasonYear}`
                          : selectedComp === 'liga_equ_2'
                          ? `LigaPro Serie B · Hexagonais (Acesso & Permanência) ${seasonYear}`
                          : selectedComp === 'eng_championship'
                          ? `EFL Championship · Playoffs de Acesso (3º ao 8º) ${seasonYear}`
                          : selectedComp === 'eng_league_two'
                          ? `EFL League Two · Playoffs de Acesso (4º ao 7º) ${seasonYear}`
                          : selectedComp === 'eng_league_one'
                          ? `EFL League One · Playoffs de Acesso (3º ao 6º) ${seasonYear}`
                          : selectedComp === 'ger_bundesliga' || selectedComp === 'ger_bundesliga2'
                          ? `Alemanha · Playoff de Acesso/Rebaixamento (Bundesliga 16º × 2. Bundesliga 3º) ${formatEuropeanSeason(europeSeasonYear ?? seasonYear)}`
                          : selectedComp === 'por_primeira' || selectedComp === 'por_liga2'
                          ? `Portugal · Play-off de Subida/Descida (Primeira Liga 16º × Liga Portugal 2 3º elegível) ${formatEuropeanSeason(europeSeasonYear ?? seasonYear)}`
                          : selectedComp === 'ned_eredivisie' || selectedComp === 'ned_eerste'
                          ? `Holanda · Nacompetitie Keuken Kampioen Play-offs (6 Eerste Divisie + 16º Eredivisie) ${formatEuropeanSeason(europeSeasonYear ?? seasonYear)}`
                          : selectedComp === 'bel_challenger_pro'
                          ? `Bélgica · Challenger Pro League Promotion Play-offs (2º ao 5º elegíveis) ${formatEuropeanSeason(europeSeasonYear ?? seasonYear)}`
                          : selectedComp === 'fra_ligue1' || selectedComp === 'fra_ligue2'
                          ? `França · Play-offs de Acesso (3º–5º) & Barrage Ligue 1/Ligue 2 ${formatEuropeanSeason(europeSeasonYear ?? seasonYear)}`
                          : selectedComp === 'esp_laliga2'
                          ? `LALIGA HYPERMOTION · Play-offs de Acesso (3º ao 6º) ${formatEuropeanSeason(europeSeasonYear ?? seasonYear)}`
                          : selectedComp === 'ita_serie_b'
                          ? `Serie BKT · Playoffs de Acesso (3º–8º) & Playout (16º × 17º) ${formatEuropeanSeason(europeSeasonYear ?? seasonYear)}`
                          : selectedComp === 'serie_b'
                          ? `Brasileirão Série B · Playoff de Acesso (3º ao 6º) ${seasonYear}`
                          : selectedComp === 'serie_c'
                          ? `Brasileirão Série C · Playoff de Acesso (4º ao 7º) ${seasonYear}`
                          : selectedComp === 'eng_community_shield'
                          ? `FA Community Shield · Wembley Stadium ${seasonYear}`
                          : selectedComp === 'uefa_supercup'
                          ? `Supercopa da UEFA · Campo Neutro (${formatEuropeanSeason(europeSeasonYear ?? seasonYear)})`
                          : selectedComp === 'eng_efl_cup'
                          ? `Carabao Cup (EFL Cup) · Chaveamento Oficial ${seasonYear}`
                          : selectedComp === 'eng_efl_trophy'
                          ? `Copa EFL Trophy · Mata-Mata Oficial (Final em Wembley) ${seasonYear}`
                          : selectedComp === 'eng_fa_cup'
                          ? `Emirates FA Cup · Chaveamento Oficial ${seasonYear}`
                          : selectedComp === 'afc_champions'
                          ? `Liga dos Campeões da Ásia · Mata-Mata ${formatEuropeanSeason(europeSeasonYear ?? seasonYear)}`
                          : selectedComp === 'afc_champions_2'
                          ? `Liga dos Campeões Dois da Ásia · Mata-Mata ${formatEuropeanSeason(europeSeasonYear ?? seasonYear)}`
                          : selectedComp === 'caf_champions'
                          ? `Liga dos Campeões da África · Mata-Mata ${formatEuropeanSeason(europeSeasonYear ?? seasonYear)}`
                          : selectedComp === 'caf_confederation'
                          ? `Copa das Confederações da África · Mata-Mata ${formatEuropeanSeason(europeSeasonYear ?? seasonYear)}`
                          : `Chaveamento Mata-Mata Oficial ${seasonYear}`}
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {selectedComp === 'estadual' && activeEstadualCfg
                        ? activeEstadualCfg.formatSummary
                        : compMeta.formatSummary}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-slate-400">
                    <span className="text-sky-400 font-bold">
                      {selectedComp === 'estadual'
                        ? `${groupedStandings[activeEstadualGroup]?.length || 12} clubes`
                        : `${compMeta.officialClubsCount} clubes`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{bracketSource.length} partidas eliminatórias</span>
                  </div>
                </div>

                {selectedComp === 'liga_arg' && (
                  <div className="rounded-xl bg-sky-500/10 border border-sky-500/30 p-3.5 text-xs text-sky-100/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-black text-sky-300">
                        🇦🇷 Regulamento AFA (out/2026) · 30 clubes, 30 rodadas & 3 títulos
                      </div>
                      <p className="text-[11px] text-slate-300">
                        Pontos corridos em 30 rodadas (clássicos garantidos na R30). Apertura (R1–15) e Clausura (R16–30, tabela zerada) classificam os 16 melhores para mata-mata (Oitavas → Final). A soma das 30 rodadas define o Campeão da Liga. Caem 2 (último da geral + pior nos promedios de 3 temporadas), com repasse automático de vagas continentais e trava de rebaixamento para a Sul-Americana pela tabela anual.
                      </p>
                    </div>
                  </div>
                )}

                {selectedComp === 'liga_arg_2' && (
                  <div className="rounded-xl bg-sky-500/10 border border-sky-500/30 p-3.5 text-xs text-sky-100/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-black text-sky-300">
                        🇦🇷 Primera Nacional (AFA) · 36 clubes em 2 zonas de 18
                      </div>
                      <p className="text-[11px] text-slate-300">
                        36 rodadas (34 intra-zona + 2 interzonais na R18 e R36). Desempate: Pontos → Saldo de Gols → Gols Pró → Vitórias. Final pelo 1º acesso (1ºA × 1ºB em jogo único); Torneio Reducido pelo 2º acesso (2º ao 8º de cada zona na 1ª Fase + perdedor da Final entrando nas Quartas). Os 2 últimos de cada zona (4 no total) caem para Primera B Metropolitana (diretos) ou Torneo Federal A (indiretos).
                      </p>
                    </div>
                  </div>
                )}

                {selectedComp === 'liga_chi_2' && (
                  <div className="rounded-xl bg-blue-500/10 border border-blue-500/30 p-3.5 text-xs text-blue-100/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-black text-blue-300">
                        🇨🇱 Primera B / Liga de Ascenso (ANFP) · 16 clubes, 30 rodadas
                      </div>
                      <p className="text-[11px] text-slate-300">
                        Turno e returno em 30 rodadas. O campeão (troféu Cóndor) garante acesso direto à Liga de Primera. Do 2º ao 8º disputam a Liguilla de Ascenso (ida e volta): Quartas (3º×8º, 4º×7º, 5º×6º), Semifinais com o 2º entrando direto contra o pior vencedor das Quartas, e Final pela 2ª vaga. O 16º colocado cai para a Segunda División Profesional.
                      </p>
                    </div>
                  </div>
                )}

                {selectedComp === 'liga_col' && (
                  <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-xs text-amber-100/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-black text-amber-300">
                        🇨🇴 Liga BetPlay Dimayor (Primera A) · 20 clubes · Apertura & Finalización
                      </div>
                      <p className="text-[11px] text-slate-300">
                        Dois torneios semestrais: 19 rodadas regulares → Top 8 em Quadrangulares Semifinais (2 grupos de 4, ida e volta) → Final ida e volta. A Reclasificación soma todas as fases do ano. Caem 2 clubes pelos Promedios (média das últimas 3 temporadas). 4 vagas Libertadores (2 campeões nos Grupos + 2 melhores na Reclasificación na Fase 2) e 4 Sul-Americana (Copa BetPlay se não rebaixado + 3 na Reclasificación).
                      </p>
                    </div>
                  </div>
                )}

                {selectedComp === 'liga_col_2' && (
                  <div className="rounded-xl bg-blue-500/10 border border-blue-500/30 p-3.5 text-xs text-blue-100/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-black text-blue-300">
                        🇨🇴 Torneo BetPlay Dimayor (Primera B) · 16 clubes · 2 acessos · Sem rebaixamento
                      </div>
                      <p className="text-[11px] text-slate-300">
                        Dois torneios semestrais (Torneo I e II): 15 rodadas regulares → Top 8 em Quadrangulares (2 grupos de 4, ida e volta) → Final ida e volta. Os 2 acessos são definidos pelos 3 cenários oficiais DIMAYOR (Gran Final e Repechaje, ou acesso direto para bicampeão / campeões no Top-2 da Reclasificación). Não há descenso para a 3ª divisão.
                      </p>
                    </div>
                  </div>
                )}

                {selectedComp === 'liga_equ' && (
                  <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-xs text-amber-100/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-black text-amber-300">
                        🇪🇨 LigaPro Ecuabet Serie A (2027) · 16 clubes · Híbrido + Copa de la Liga
                      </div>
                      <p className="text-[11px] text-slate-300">
                        R1–15 (Jan–Abr) → Copa de la Liga independente em Mai–Jun (4 grupos com clássicos fixos + mata-mata ida/volta, vale vaga Equador 4 na Sul-Americana) → R16–30 (Jul–Out). Play-In (R31, jogo único: 5º×12º..8º×9º, empate = melhor campanha) → Quartas (Top 4 entram direto, empate agregado = melhor campanha) → Semis e Final (pênaltis). 13º–16º jogam Quadrangular da Permanência carregando pontos e gols (2 caem).
                      </p>
                    </div>
                  </div>
                )}

                {selectedComp === 'liga_equ_2' && (
                  <div className="rounded-xl bg-sky-500/10 border border-sky-500/30 p-3.5 text-xs text-sky-100/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-black text-sky-300">
                        🇪🇨 LigaPro Serie B · 12 clubes · Hexagonais carregando pontos e gols
                      </div>
                      <p className="text-[11px] text-slate-300">
                        22 rodadas (turno e returno) → Hexagonal pelo Acesso (1º–6º) e Hexagonal pela Permanência (7º–12º, Z-2 cai à Segunda Categoría), ambos carregando integralmente pontos e gols. As 3 filiais (Independiente Juniors, San Antonio FC e Aucas Juniors) podem ganhar o título e cair, mas NÃO podem subir à Serie A — as 2 vagas vão aos 2 melhores independentes (podendo chegar até o 5º lugar).
                      </p>
                    </div>
                  </div>
                )}

                {(selectedComp === 'ger_bundesliga' || selectedComp === 'ger_bundesliga2') && (
                  <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-3.5 text-xs text-red-100/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-black text-red-300">
                        🇩🇪 Regulamento Oficial · 2. Bundesliga ({formatEuropeanSeason(europeSeasonYear ?? seasonYear)})
                      </div>
                      <p className="text-[11px] text-slate-300">
                        18 clubes em 34 rodadas. Os 2 primeiros (1º e 2º) sobem direto para a Bundesliga; o 3º colocado enfrenta o 16º da Bundesliga em jogos de Ida e Volta pelo Playoff de Acesso/Rebaixamento (vencedor joga a 1ª Divisão). Os 3 últimos (16º, 17º e 18º) são rebaixados.
                      </p>
                    </div>
                  </div>
                )}

                {(selectedComp === 'por_primeira' || selectedComp === 'por_liga2') && (
                  <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 text-xs text-emerald-100/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-black text-emerald-300">
                        🇵🇹 Regulamento Oficial · Liga Portugal 2 Meu Super ({formatEuropeanSeason(europeSeasonYear ?? seasonYear)})
                      </div>
                      <p className="text-[11px] text-slate-300">
                        18 clubes em 34 rodadas (ida e volta). 1º e 2º elegíveis sobem direto à Primeira Liga; o 3º elegível disputa Play-off de Subida/Descida (Ida e Volta) contra o 16º da Primeira Liga. Equipas B (SL Benfica B, Sporting CP B e FC Porto B) não podem subir nem ocupam vaga de acesso. 16º vai ao Play-off de manutenção contra a Liga 3; 17º e 18º descem direto.
                      </p>
                    </div>
                  </div>
                )}

                {(selectedComp === 'ned_eredivisie' || selectedComp === 'ned_eerste') && (
                  <div className="rounded-xl bg-orange-500/10 border border-orange-500/30 p-3.5 text-xs text-orange-100/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-black text-orange-300">
                        🇳🇱 Regulamento Oficial · Eerste Divisie & Nacompetitie ({formatEuropeanSeason(europeSeasonYear ?? seasonYear)})
                      </div>
                      <p className="text-[11px] text-slate-300">
                        20 clubes em 38 rodadas (ida e volta). Desempate: Saldo de Gols → Gols Pró → Vitórias. 1º e 2º elegíveis sobem direto à Eredivisie. Os 4 períodos de 9 rodadas (R1–R9, R10–R18, R19–R27 e R28–R36; R37–R38 não contam) garantem vaga na Nacompetitie aos líderes elegíveis (+ 2 melhores da geral), juntando-se ao 16º da Eredivisie em Quartas, Semis e Final (ida e volta). Times Jong (Ajax, PSV, AZ, Utrecht) não podem subir nem jogar play-offs; sem rebaixamento comum.
                      </p>
                    </div>
                  </div>
                )}

                {selectedComp === 'bel_challenger_pro' && (
                  <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-xs text-amber-100/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-black text-amber-300">
                        🇧🇪 Regulamento Oficial · Challenger Pro League 2026/27 ({formatEuropeanSeason(europeSeasonYear ?? seasonYear)})
                      </div>
                      <p className="text-[11px] text-slate-300">
                        15 clubes (11 principais + 4 sub-23) em 30 rodadas (28 jogos por clube; 1 folga por rodada). Desempate: Pontos → Vitórias → Saldo → Gols Pró → Vitórias fora → Saldo fora → Gols Pró fora. O campeão elegível sobe direto à Jupiler Pro League; do 2º ao 5º elegíveis disputam os Promotion Play-offs em ida e volta (melhor campanha decide em casa) pela 2ª vaga. Times sub-23 (Club NXT, Jong Genk, Jong KAA Gent e RSCA Futures) não sobem nem disputam play-offs, mas caem normalmente se terminarem em 14º ou 15º (fim da imunidade após decisão da BMA em 2026).
                      </p>
                    </div>
                  </div>
                )}

                {(selectedComp === 'fra_ligue1' || selectedComp === 'fra_ligue2') && (
                  <div className="rounded-xl bg-blue-500/10 border border-blue-500/30 p-3.5 text-xs text-blue-100/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-black text-blue-300">
                        🇫🇷 Regulamento Oficial · Ligue 2 BKT & Barrage ({formatEuropeanSeason(europeSeasonYear ?? seasonYear)})
                      </div>
                      <p className="text-[11px] text-slate-300">
                        18 clubes em 34 rodadas. 1º e 2º sobem direto para a Ligue 1. Play-offs Internos (jogo único, empate vai direto para pênaltis): Play-off 1 (4º em casa × 5º) e Play-off 2 (3º em casa × vencedor PO1). O vencedor disputa o Barrage em Ida (casa da Ligue 2) e Volta (casa do 16º da Ligue 1) por uma vaga na elite. Os 3 últimos (16º–18º) são rebaixados.
                      </p>
                    </div>
                  </div>
                )}

                {selectedComp === 'esp_laliga2' && (
                  <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-xs text-amber-100/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-black text-amber-300">
                        🇪🇸 Regulamento Oficial · LALIGA HYPERMOTION ({formatEuropeanSeason(europeSeasonYear ?? seasonYear)})
                      </div>
                      <p className="text-[11px] text-slate-300">
                        22 clubes em 42 rodadas (turno e returno). 1º e 2º sobem direto para a LaLiga EA Sports. Do 3º ao 6º disputam os Play-offs de Acesso em Ida e Volta: Semifinais (6º × 3º e 5º × 4º, com 3º e 4º decidindo a volta em casa) e Final em Ida e Volta (melhor campanha decide a volta em casa) pela 3ª e última vaga na elite. Os 4 últimos (19º ao 22º) são rebaixados à Primera Federación.
                      </p>
                    </div>
                  </div>
                )}

                {selectedComp === 'ita_serie_b' && (
                  <div className="rounded-xl bg-sky-500/10 border border-sky-500/30 p-3.5 text-xs text-sky-100/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-black text-sky-300">
                        🇮🇹 Regulamento Oficial · Serie BKT ({formatEuropeanSeason(europeSeasonYear ?? seasonYear)})
                      </div>
                      <p className="text-[11px] text-slate-300">
                        20 clubes em 38 rodadas. 1º e 2º sobem direto à Serie A (o 3º também sobe direto sem playoffs se abrir 15+ pontos sobre o 4º). Caso contrário, 3º ao 8º disputam Playoffs de Acesso em Ida e Volta: Quartas (5º × 8º e 6º × 7º), Semifinais (3º × Venc. 6º/7º e 4º × Venc. 5º/8º) e Final pela 3ª vaga. Na parte de baixo, 18º–20º caem direto à Serie C e 16º × 17º disputam o Playout em Ida e Volta definindo o 4º rebaixado.
                      </p>
                    </div>
                  </div>
                )}

                {selectedComp === 'serie_b' && (
                  <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-xs text-amber-100/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-black text-amber-300">
                        🥈 Regulamento Oficial · Brasileirão Série B ({seasonYear})
                      </div>
                      <p className="text-[11px] text-slate-300">
                        20 clubes em 38 rodadas. 1º e 2º sobem direto para a Série A; 3º x 6º e 4º x 5º disputam o Playoff de Acesso em jogos de Ida e Volta (3º e 4º decidem a volta em casa) e os 2 vencedores garantem acesso à Série A. Os 4 últimos (17º ao 20º) são rebaixados à Série C.
                      </p>
                    </div>
                  </div>
                )}

                {selectedComp === 'serie_c' && (
                  <div className="rounded-xl bg-sky-500/10 border border-sky-500/30 p-3.5 text-xs text-sky-100/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-black text-sky-300">
                        🏆 Regulamento Oficial · Brasileirão Série C ({seasonYear})
                      </div>
                      <p className="text-[11px] text-slate-300">
                        24 clubes em turno e returno (46 rodadas, encerramento em Novembro). 1º ao 3º sobem direto para a Série B; 4º x 7º e 5º x 6º disputam Semifinais em Ida e Volta (melhor campanha decide em casa), e os vencedores fazem a Final em Jogo Único pela 4ª vaga de acesso. 21º ao 24º caem para a Série D.
                      </p>
                    </div>
                  </div>
                )}

                {selectedComp === 'concacaf_champions' && (
                  <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-xs text-amber-100/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-black text-amber-300">
                        🏆 Regulamento Oficial · Copa dos Campeões da CONCACAF ({seasonYear})
                      </div>
                      <p className="text-[11px] text-slate-300">
                        27 clubes (Fev–Jun): 5 campeões entram direto nas Oitavas (Liga MX, Copa MX, Liga EUA, Copa EUA e Liga do Canadá) + 22 clubes na 1ª Rodada. Vagas: EUA 5 (4 liga + copa), México 5 (4 liga + copa), Canadá 3 (2 liga + copa), Honduras 2, El Salvador 2, Guatemala 2, Costa Rica 2, Jamaica 2, Panamá 2 e Liga Especial 2 (campeão da liga + campeão da copa).
                      </p>
                    </div>
                  </div>
                )}

                {selectedComp === 'uefa_supercup' && (
                  <div className="rounded-xl bg-sky-500/10 border border-sky-500/30 p-3.5 text-xs text-sky-100/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-black text-sky-300">
                        🌟 Regulamento Oficial · Supercopa da UEFA ({formatEuropeanSeason(europeSeasonYear ?? seasonYear)})
                      </div>
                      <p className="text-[11px] text-slate-300">
                        Disputada em partida única em campo neutro na abertura da temporada europeia (agosto), entre o campeão da UEFA Champions League e o campeão da UEFA Europa League. Em caso de empate após os 90 minutos, sem prorrogação — decisão direta nos pênaltis. Cada clube relaciona 23 atletas (11 titulares + 12 no banco) com até 5 substituições. Premiação fixa: € 5 milhões (R$ 31M) ao campeão e € 4 milhões (R$ 24,8M) ao vice.
                      </p>
                    </div>
                  </div>
                )}

                {(selectedComp === 'afc_champions' || selectedComp === 'afc_champions_2') && (
                  <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-xs text-amber-100/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-black text-amber-300">
                        🐉 Fase Final · {selectedComp === 'afc_champions' ? 'Liga dos Campeões da Ásia' : 'Liga dos Campeões Dois da Ásia'} ({formatEuropeanSeason(europeSeasonYear ?? seasonYear)})
                      </div>
                      <p className="text-[11px] text-slate-300">
                        Oitavas de Final (Março), Quartas de Final (Abril), Semifinais (Abril) e Grande Final (Volta em 01/05) disputadas em jogos de ida e volta. Os 8 melhores de cada conferência (Oeste e Leste) avançam após as 8 rodadas da Fase de Liga.
                      </p>
                    </div>
                  </div>
                )}

                {(selectedComp === 'caf_champions' || selectedComp === 'caf_confederation') && (
                  <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 text-xs text-emerald-100/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-black text-emerald-300">
                        🌍 Fase Final ·{' '}
                        {selectedComp === 'caf_champions'
                          ? 'Liga dos Campeões da África (CAF)'
                          : 'Copa das Confederações da África (CAF)'}{' '}
                        ({formatEuropeanSeason(europeSeasonYear ?? seasonYear)})
                      </div>
                      <p className="text-[11px] text-slate-300">
                        Oitavas de Final (15–24/01), Quartas de Final (26/02–07/03), Semifinais (09–18/04) e Grande Final (09/05 e 31/05) todas em jogos de ida e volta. Avançam os 2 melhores de cada um dos 8 grupos (A–H).
                      </p>
                    </div>
                  </div>
                )}

                {selectedComp === 'libertadores' && (
                  <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-xs text-amber-100/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-black text-amber-300">
                        🌎 Pré-Libertadores &amp; Mata-Mata Oficial · CONMEBOL Libertadores ({saSeasonYear ?? seasonYear})
                      </div>
                      <p className="text-[11px] text-slate-300">
                        {(saSeasonYear ?? seasonYear) === 2027 ? (
                          <>
                            <strong>Calendário 2027:</strong> 1ª Fase (02–04/02 e 09–11/02 às 17h BRT) · 2ª Fase (16–18/02 e 23–25/02; eliminados deixam o continente em 2027) · 3ª Fase (02–04/03 e 09–11/03 · C1×C8, C2×C7, C3×C6, C4×C5; melhor ranking decide volta; eliminados vão aos grupos da Sul-Americana) · Sorteio Grupos (17/03; G1–G4 no Pote 4 podem cruzar com clubes do mesmo país) · Grupos (06/04–27/05) · Sorteio Mata-Mata (02/06) · Oitavas (10–19/08) · Quartas (07–16/09) · Semifinais (12–21/10) · Final Única (27/11).{' '}
                            <strong>Manual 2027:</strong> equipes do mesmo grupo não podem se enfrentar nas oitavas e os cartões amarelos são zerados apenas após as quartas de final (antes da semifinal). Os 3º colocados dos grupos vão aos Playoffs da Sul-Americana.
                          </>
                        ) : (
                          <>
                            <strong>Pré-Libertadores (Fev–Mar):</strong> 1ª Fase (6 clubes · Pote 1 decide volta em casa), 2ª Fase (13 diretos + 3 vencedores · Pote 1 decide volta) e 3ª Fase (chaveamento pré-definido; melhor no Ranking CONMEBOL decide a volta) classificam G1–G4 ao Pote 4 dos Grupos.{' '}
                            <strong>Mata-Mata Final (Ago–Nov):</strong> Sorteio das Oitavas (Pote 1 líderes x Pote 2 vices, sem repetir adversário do mesmo grupo), Quartas, Semifinais e Final Única. Cartões amarelos zerados apenas após as quartas. Os 3º colocados dos grupos vão aos Playoffs da Sul-Americana.
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                )}

                {selectedComp === 'sulamericana' && (
                  <div className="rounded-xl bg-cyan-500/10 border border-cyan-500/30 p-3.5 text-xs text-cyan-100/90 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-black text-cyan-300">
                        🌐 1ª Fase Nacional, Playoffs &amp; Mata-Mata · CONMEBOL Sul-Americana ({saSeasonYear ?? seasonYear})
                      </div>
                      <p className="text-[11px] text-slate-300">
                        {(saSeasonYear ?? seasonYear) === 2027 ? (
                          <>
                            <strong>Calendário 2027:</strong> Fase Preliminar Nacional (02–04/03 e 09–11/03 · ida e volta; direita decide volta) · Sorteio Grupos (17/03; Potes pelo Ranking CONMEBOL; 4 eliminados da 3ª Fase da Pré-Libertadores no Pote 4 podem cruzar com clubes do mesmo país) · Grupos (06/04–27/05) · Sorteio Mata-Mata (02/06) · Playoffs (20–29/07) · Oitavas (10–19/08) · Quartas (07–16/09) · Semifinais (12–21/10) · Final Única (20/11 em Santa Cruz de la Sierra, Bolívia — Estádio Ramón Tahuichi Aguilera).{' '}
                            <strong>Regras:</strong> Trava absoluta de país entre clubes diretos/preliminares; nos Playoffs, os 8 segundos da Sul-Americana decidem em casa contra os 8 terceiros da Libertadores.
                          </>
                        ) : (
                          <>
                            <strong>1ª Fase Nacional (Mar):</strong> 32 clubes de 8 países (exceto BRA/ARG) fazem 2 duelos dentro de cada federação ({(saSeasonYear ?? seasonYear) >= 2027 ? 'ida e volta a partir de 2027' : 'jogo único em 2026; ida e volta a partir de 2027'}), classificando 16 times aos Grupos (onde se somam a 12 de BRA/ARG e 4 eliminados da 3ª Fase da Libertadores, com restrição absoluta de país).{' '}
                            <strong>Playoffs das Oitavas (Jul):</strong> Cruzamento olímpico por campanha (sem sorteio) entre os 8 segundos da Sul-Americana (decidem volta em casa) e os 8 terceiros da Libertadores.{' '}
                            <strong>Oitavas em diante:</strong> Sorteio único Pote 1 (8 líderes de grupo) × Pote 2 (8 vencedores dos Playoffs), sem restrição de país, até a Final Única.
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                )}

                {selectedComp === 'intercontinental' && (() => {
                  const is2026Edition = fixturesIntercontinental.some((f) => f.id === 'intercont_final_2026');
                  const activeYear = is2026Edition ? 2026 : (saSeasonYear ?? seasonYear);
                  const afcPlaysPhase1 = activeYear % 2 === 0;
                  return (
                    <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-xs text-amber-100/90 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-black text-amber-300">
                          🌍 Copa Intercontinental da FIFA {activeYear} · 6 Campeões Continentais (Anual · sem vaga de país-sede)
                        </div>
                        <span className="text-[10px] font-mono text-amber-200/80">
                          {is2026Edition
                            ? 'Fase Final no Catar (09 a 16/12/2026) · Horário de Brasília'
                            : `Alternância ${activeYear}: ${afcPlaysPhase1 ? 'AFC vs OFC (1ª Fase) · CAF aguarda' : 'CAF vs OFC (1ª Fase) · AFC aguarda'}`}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300">
                        {is2026Edition
                          ? '6 campeões continentais: Paris Saint-Germain (UEFA · Final 16/12), Palmeiras (CONMEBOL · Dérbi das Américas 09/12), Toluca (Concacaf · Dérbi das Américas 09/12), Mamelodi Sundowns (CAF · Copa Challenger 12/12), Al-Ahli (AFC · eliminado na 2ª fase) e Auckland FC (OFC · eliminado na 1ª fase).'
                          : `6 vagas anuais exclusivas dos campeões continentais: 1ª Fase (${afcPlaysPhase1 ? 'AFC' : 'CAF'} recebe OFC em casa, 26/08) → 2ª Fase (${afcPlaysPhase1 ? 'CAF' : 'AFC'} recebe vencedor do Jogo 1 pela Copa África–Ásia–Pacífico, 19/09; e Dérbi das Américas CONMEBOL × Concacaf, 09/12) → 3ª Fase (Copa Challenger, 12/12) → Final (UEFA entra direto, 16/12).`}
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 text-[10px]">
                        {[
                          { conf: 'UEFA', comp: 'Champions League', entry: 'Final' },
                          { conf: 'CONMEBOL', comp: 'Libertadores', entry: 'Dérbi Américas' },
                          { conf: 'Concacaf', comp: 'Champions Cup', entry: 'Dérbi Américas' },
                          { conf: 'CAF', comp: 'CAF Champions', entry: afcPlaysPhase1 ? '2ª Fase (casa)' : '1ª Fase (casa)' },
                          { conf: 'AFC', comp: 'AFC Elite', entry: afcPlaysPhase1 ? '1ª Fase (casa)' : '2ª Fase (casa)' },
                          { conf: 'OFC', comp: 'OFC Pro League', entry: '1ª Fase (fora)' },
                        ].map((row) => (
                          <div key={row.conf} className="rounded-lg bg-slate-950/70 border border-slate-800 px-2 py-1.5">
                            <div className="font-bold text-amber-300">{row.conf}</div>
                            <div className="text-slate-200 truncate">{row.comp}</div>
                            <div className="text-slate-400">{row.entry}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* Interactive Phase Filter Tabs when tournament has multiple phases */}
                {phases.length > 1 && (
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    <button
                      onClick={() => {
                        soundEngine.playClick();
                        setSelectedBracketPhase('ALL');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        activePhaseFilter === 'ALL'
                          ? 'bg-sky-400 text-slate-950 font-black'
                          : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      Todas as Fases ({phases.length})
                    </button>
                    {phases.map((pName) => {
                      const phaseItems = bracketSource.filter(
                        (f) => resolveBracketPhaseGroup(f) === pName
                      );
                      const isLibPrePhase = pName.startsWith('Pré-Libertadores • ');
                      const count = isLibPrePhase
                        ? Math.ceil(phaseItems.length / 2)
                        : phaseItems.length;
                      return (
                        <button
                          key={pName}
                          onClick={() => {
                            soundEngine.playClick();
                            setSelectedBracketPhase(pName);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                            activePhaseFilter === pName
                              ? 'bg-sky-400 text-slate-950 font-black'
                              : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                          }`}
                        >
                          {pName} <span className="font-mono tabular-nums opacity-75">({count})</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="space-y-6">
                  {visiblePhases.map((phaseName) => {
                    const phaseFixtures = bracketSource.filter(
                      (f) => resolveBracketPhaseGroup(f) === phaseName
                    );
                    const isLibPrePhase = phaseName.startsWith('Pré-Libertadores • ');
                    const tieCount = Math.ceil(phaseFixtures.length / 2);

                    return (
                      <div key={phaseName} className="space-y-3">
                        <div className="flex items-center justify-between gap-2 text-xs font-black uppercase tracking-wider text-sky-400 border-b border-slate-800/80 pb-1.5">
                          <div className="flex items-center gap-2">
                            <Shield className="w-3.5 h-3.5" />
                            <span>{phaseName}</span>
                          </div>
                          <span className="text-[11px] font-mono tabular-nums text-slate-500 normal-case font-semibold">
                            {isLibPrePhase
                              ? `${tieCount} confrontos · ${phaseFixtures.length} jogos`
                              : `${phaseFixtures.length} jogo(s)`}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {phaseFixtures.map((fix) => {
                            const home =
                              !fix.homeTeamId.toUpperCase().startsWith('TBD')
                                ? clubsByIdMap.get(fix.homeTeamId)
                                : undefined;
                            const away =
                              !fix.awayTeamId.toUpperCase().startsWith('TBD')
                                ? clubsByIdMap.get(fix.awayTeamId)
                                : undefined;
                            const homeLabel = home
                              ? home.shortName
                              : fix.homeTeamId.toUpperCase().startsWith('TBD_MLS_') ||
                                fix.homeTeamId === 'TBD_SERIE_2X0'
                              ? getMlsPlayoffSlotLabel(fix.homeTeamId)
                              : fix.homeTeamId.toUpperCase().startsWith('TBD_SUD_')
                              ? getSudanPlayoffSlotLabel(fix.homeTeamId)
                              : fix.homeTeamId.toUpperCase().startsWith('TBD_NZL_')
                              ? getNewZealandSlotLabel(fix.homeTeamId)
                              : fix.homeTeamId.toUpperCase().startsWith('TBD_NED_')
                              ? EERSTE_DIVISIE_SLOT_LABELS[fix.homeTeamId] || 'A Definir'
                              : fix.homeTeamId.toUpperCase().startsWith('TBD_BEL_')
                              ? CHALLENGER_PRO_LEAGUE_SLOT_LABELS[fix.homeTeamId] || 'A Definir'
                              : fix.homeTeamId.toUpperCase().startsWith('TBD_')
                              ? getIntercontinentalSlotLabel(fix.homeTeamId)
                              : 'A Definir';
                            const awayLabel = away
                              ? away.shortName
                              : fix.awayTeamId.toUpperCase().startsWith('TBD_MLS_') ||
                                fix.awayTeamId === 'TBD_SERIE_2X0'
                              ? getMlsPlayoffSlotLabel(fix.awayTeamId)
                              : fix.awayTeamId.toUpperCase().startsWith('TBD_SUD_')
                              ? getSudanPlayoffSlotLabel(fix.awayTeamId)
                              : fix.awayTeamId.toUpperCase().startsWith('TBD_NZL_')
                              ? getNewZealandSlotLabel(fix.awayTeamId)
                              : fix.awayTeamId.toUpperCase().startsWith('TBD_NED_')
                              ? EERSTE_DIVISIE_SLOT_LABELS[fix.awayTeamId] || 'A Definir'
                              : fix.awayTeamId.toUpperCase().startsWith('TBD_BEL_')
                              ? CHALLENGER_PRO_LEAGUE_SLOT_LABELS[fix.awayTeamId] || 'A Definir'
                              : fix.awayTeamId.toUpperCase().startsWith('TBD_')
                              ? getIntercontinentalSlotLabel(fix.awayTeamId)
                              : 'A Definir';
                            const isSkippedMlsG3 = isMlsSkippedBestOfThreeFixture(fix);

                            return (
                              <div
                                key={fix.id}
                                className={`p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col gap-2 shadow-md hover:border-slate-700 transition-all ${
                                  isSkippedMlsG3 ? 'opacity-55' : ''
                                }`}
                              >
                                <div className="flex items-center justify-between gap-3">
                                  <div className="flex items-center gap-2 min-w-[120px] flex-1">
                                    <div
                                      className="w-6 h-6 rounded flex items-center justify-center font-black text-[10px] shrink-0"
                                      style={{
                                        backgroundColor: home ? home.colors.primary : '#1e293b',
                                        color: home ? home.colors.text : '#94a3b8',
                                      }}
                                    >
                                      {home ? home.initials : 'TBD'}
                                    </div>
                                    <span
                                      className={`text-xs font-bold truncate ${
                                        !home
                                          ? 'text-slate-400 italic'
                                          : fix.homeTeamId === userClub.id
                                          ? 'text-sky-300'
                                          : 'text-white'
                                      }`}
                                    >
                                      {homeLabel}
                                    </span>
                                  </div>

                                  <div className="text-center font-mono tabular-nums shrink-0">
                                    {isSkippedMlsG3 ? (
                                      <span className="text-[10px] text-emerald-300 font-bold bg-emerald-950/60 border border-emerald-700/40 px-2 py-0.5 rounded">
                                        Série 2–0 (Disp.)
                                      </span>
                                    ) : fix.played ? (
                                      <>
                                        <span className="px-2.5 py-1 rounded bg-black border border-slate-800 text-sky-300 font-black text-xs">
                                          {fix.homeScore} x {fix.awayScore}
                                        </span>
                                        {fix.penaltiesHome !== undefined && fix.penaltiesAway !== undefined && (
                                          <span className="text-[9px] text-amber-300 font-bold block mt-0.5">
                                            (Pên: {fix.penaltiesHome} x {fix.penaltiesAway})
                                          </span>
                                        )}
                                      </>
                                    ) : (
                                      <span className="text-[10px] text-slate-400 font-semibold bg-slate-950 px-2 py-0.5 rounded">
                                        {fix.time || '21:30'}
                                      </span>
                                    )}
                                    {fix.leg && (
                                      <span className="text-[9px] text-slate-500 block mt-0.5">
                                        {fix.leg === 1 ? 'Jogo de Ida' : 'Jogo de Volta'}
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex items-center gap-2 min-w-[120px] flex-1 justify-end">
                                    <span
                                      className={`text-xs font-bold truncate text-right ${
                                        !away
                                          ? 'text-slate-400 italic'
                                          : fix.awayTeamId === userClub.id
                                          ? 'text-sky-300'
                                          : 'text-white'
                                      }`}
                                    >
                                      {awayLabel}
                                    </span>
                                    <div
                                      className="w-6 h-6 rounded flex items-center justify-center font-black text-[10px] shrink-0"
                                      style={{
                                        backgroundColor: away ? away.colors.primary : '#1e293b',
                                        color: away ? away.colors.text : '#94a3b8',
                                      }}
                                    >
                                      {away ? away.initials : 'TBD'}
                                    </div>
                                  </div>
                                </div>

                                {(() => {
                                  const tieBadge = resolveTieBadge(fix);
                                  if (!fix.date && !fix.stadiumName && !tieBadge) return null;
                                  return (
                                    <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400 pt-1.5 border-t border-slate-800/70">
                                      <div className="flex items-center gap-2 min-w-0">
                                        {tieBadge && (
                                          <span className="font-mono font-bold text-amber-300 shrink-0">
                                            {tieBadge}
                                          </span>
                                        )}
                                        <span>{fix.date ? formatCalendarDate(fix.date) : ''}</span>
                                      </div>
                                      {fix.stadiumName && (
                                        <span className="text-slate-500 truncate max-w-[180px]">{fix.stadiumName}</span>
                                      )}
                                    </div>
                                  );
                                })()}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            );
          })()}
          </div>
        </div>
      )}

      {/* TAB: Central de Estatísticas (Temporada Atual, Histórico Acumulado e Edições Anteriores) */}
      {activeTab === 'stats' && (() => {
        const displaySummary = activeHistoricalSlice ? activeHistoricalSlice.summary : compSummary;
        const isLiveMode = statsSeasonScope === 'LIVE';
        const inspectPlayerById = (playerId: string) => {
          for (const club of clubs) {
            const p = club.squad.find((pl) => pl.id === playerId);
            if (p) {
              soundEngine.playClick();
              inspection?.inspectPlayer(p, club);
              return;
            }
          }
        };

        return (
          <div className="space-y-5">
            {/* Season Scope Switcher + Global All-Competitions Hub Button */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-400">
                  Período em {effectiveStatsScope.compShortName}:
                </span>
                <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg overflow-x-auto">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setStatsSeasonScope('LIVE');
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      statsSeasonScope === 'LIVE'
                        ? 'bg-sky-400 text-slate-950 font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Temporada Atual
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setStatsSeasonScope('ALL_TIME');
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      statsSeasonScope === 'ALL_TIME'
                        ? 'bg-amber-400 text-slate-950 font-bold'
                        : 'text-amber-300/90 hover:text-amber-200'
                    }`}
                  >
                    Todas as Temporadas ({compMultiSeasonStats.seasons.length})
                  </button>
                  {compMultiSeasonStats.seasons
                    .filter((s) => !s.isLive)
                    .map((s) => (
                      <button
                        key={s.seasonKey}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setStatsSeasonScope(s.seasonKey);
                        }}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold font-mono transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          statsSeasonScope === s.seasonKey
                            ? 'bg-sky-400 text-slate-950 font-bold'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {s.seasonLabel}
                      </button>
                    ))}
                </div>
              </div>

              {onOpenGlobalCompStats && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onOpenGlobalCompStats(effectiveStatsScope.compId);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 shrink-0" />
                  <span>Recordes, Clubes &amp; Corrida</span>
                </button>
              )}
            </div>

            {/* Quick Podium Leaders (Top Scorer, Top Assister, MVP/Avg Rating, Best GK) */}
            {displaySummary.playedMatches > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 tabular-nums">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-amber-400 block">
                      {activeHistoricalSlice?.isAllTime
                        ? 'Maior Artilheiro (Histórico)'
                        : 'Artilheiro do Campeonato'}
                    </span>
                    {isLiveMode ? (
                      seasonAwards.topScorer ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              inspection?.inspectPlayer(
                                seasonAwards.topScorer!.player,
                                seasonAwards.topScorer!.club
                              );
                            }}
                            className="text-sm font-black text-white hover:text-amber-300 truncate block mt-0.5 cursor-pointer text-left"
                          >
                            {seasonAwards.topScorer.player.name}
                          </button>
                          <span className="text-xs text-slate-400">
                            {seasonAwards.topScorer.club.shortName} · {seasonAwards.topScorer.matchesPlayed} jogos
                          </span>
                        </>
                      ) : (
                        <span className="text-xs text-slate-500 mt-1 block">Sem gols ainda</span>
                      )
                    ) : activeHistoricalSlice?.topScorer ? (
                      <>
                        <button
                          type="button"
                          onClick={() => inspectPlayerById(activeHistoricalSlice.topScorer!.playerId)}
                          className="text-sm font-black text-white hover:text-amber-300 truncate block mt-0.5 cursor-pointer text-left"
                        >
                          {activeHistoricalSlice.topScorer.playerName}
                        </button>
                        <span className="text-xs text-slate-400">
                          {activeHistoricalSlice.topScorer.clubShortName} · {activeHistoricalSlice.topScorer.matchesPlayed} jogos
                        </span>
                      </>
                    ) : (
                      <span className="text-xs text-slate-500 mt-1 block">Sem gols</span>
                    )}
                  </div>
                  {(isLiveMode ? seasonAwards.topScorer : activeHistoricalSlice?.topScorer) && (
                    <div className="text-right shrink-0">
                      <span className="text-2xl font-black text-amber-400 font-mono leading-none block">
                        {isLiveMode
                          ? seasonAwards.topScorer!.goals
                          : activeHistoricalSlice!.topScorer!.goals}
                      </span>
                      <span className="text-[10px] text-slate-400">gols</span>
                    </div>
                  )}
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-emerald-400 block">
                      {activeHistoricalSlice?.isAllTime
                        ? 'Maior Garçom (Histórico)'
                        : 'Líder em Assistências'}
                    </span>
                    {isLiveMode ? (
                      seasonAwards.topAssister ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              inspection?.inspectPlayer(
                                seasonAwards.topAssister!.player,
                                seasonAwards.topAssister!.club
                              );
                            }}
                            className="text-sm font-black text-white hover:text-emerald-300 truncate block mt-0.5 cursor-pointer text-left"
                          >
                            {seasonAwards.topAssister.player.name}
                          </button>
                          <span className="text-xs text-slate-400">
                            {seasonAwards.topAssister.club.shortName} · {seasonAwards.topAssister.goals}G
                          </span>
                        </>
                      ) : (
                        <span className="text-xs text-slate-500 mt-1 block">Sem assistências ainda</span>
                      )
                    ) : activeHistoricalSlice?.topAssister ? (
                      <>
                        <button
                          type="button"
                          onClick={() => inspectPlayerById(activeHistoricalSlice.topAssister!.playerId)}
                          className="text-sm font-black text-white hover:text-emerald-300 truncate block mt-0.5 cursor-pointer text-left"
                        >
                          {activeHistoricalSlice.topAssister.playerName}
                        </button>
                        <span className="text-xs text-slate-400">
                          {activeHistoricalSlice.topAssister.clubShortName} · {activeHistoricalSlice.topAssister.goals}G
                        </span>
                      </>
                    ) : (
                      <span className="text-xs text-slate-500 mt-1 block">Sem assistências</span>
                    )}
                  </div>
                  {(isLiveMode ? seasonAwards.topAssister : activeHistoricalSlice?.topAssister) && (
                    <div className="text-right shrink-0">
                      <span className="text-2xl font-black text-emerald-400 font-mono leading-none block">
                        {isLiveMode
                          ? seasonAwards.topAssister!.assists
                          : activeHistoricalSlice!.topAssister!.assists}
                      </span>
                      <span className="text-[10px] text-slate-400">assist.</span>
                    </div>
                  )}
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-sky-400 block">
                      {isLiveMode ? 'Melhor Jogador da Temporada' : 'Melhor Nota Média'}
                    </span>
                    {isLiveMode ? (
                      seasonAwards.playerOfTheSeason ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              setActiveTab('tots');
                            }}
                            className="text-sm font-black text-white hover:text-sky-300 truncate block mt-0.5 cursor-pointer text-left"
                          >
                            {seasonAwards.playerOfTheSeason.player.name}
                          </button>
                          <span className="text-xs text-slate-400">
                            {seasonAwards.playerOfTheSeason.club.shortName} · {seasonAwards.playerOfTheSeason.motmCount}× Craque
                          </span>
                        </>
                      ) : (
                        <span className="text-xs text-slate-500 mt-1 block">Aguardando jogos</span>
                      )
                    ) : activeHistoricalSlice?.bestPlayer ? (
                      <>
                        <button
                          type="button"
                          onClick={() => inspectPlayerById(activeHistoricalSlice.bestPlayer!.playerId)}
                          className="text-sm font-black text-white hover:text-sky-300 truncate block mt-0.5 cursor-pointer text-left"
                        >
                          {activeHistoricalSlice.bestPlayer.playerName}
                        </button>
                        <span className="text-xs text-slate-400">
                          {activeHistoricalSlice.bestPlayer.clubShortName} · {activeHistoricalSlice.bestPlayer.motmCount}× MOTM
                        </span>
                      </>
                    ) : (
                      <span className="text-xs text-slate-500 mt-1 block">Aguardando jogos</span>
                    )}
                  </div>
                  {(isLiveMode ? seasonAwards.playerOfTheSeason : activeHistoricalSlice?.bestPlayer) && (
                    <div className="text-right shrink-0">
                      <span className="text-2xl font-black text-sky-400 font-mono leading-none block">
                        {(isLiveMode
                          ? seasonAwards.playerOfTheSeason!.avgRating
                          : activeHistoricalSlice!.bestPlayer!.avgRating
                        ).toFixed(2)}
                      </span>
                      <span className="text-[10px] text-slate-400">nota média</span>
                    </div>
                  )}
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-teal-400 block">
                      Melhor Goleiro
                    </span>
                    {isLiveMode ? (
                      seasonAwards.bestGoalkeeper ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              inspection?.inspectPlayer(
                                seasonAwards.bestGoalkeeper!.player,
                                seasonAwards.bestGoalkeeper!.club
                              );
                            }}
                            className="text-sm font-black text-white hover:text-teal-300 truncate block mt-0.5 cursor-pointer text-left"
                          >
                            {seasonAwards.bestGoalkeeper.player.name}
                          </button>
                          <span className="text-xs text-slate-400">
                            {seasonAwards.bestGoalkeeper.club.shortName} · {seasonAwards.bestGoalkeeper.saves} defesas
                          </span>
                        </>
                      ) : (
                        <span className="text-xs text-slate-500 mt-1 block">Aguardando jogos</span>
                      )
                    ) : activeHistoricalSlice?.bestGoalkeeper ? (
                      <>
                        <button
                          type="button"
                          onClick={() => inspectPlayerById(activeHistoricalSlice.bestGoalkeeper!.playerId)}
                          className="text-sm font-black text-white hover:text-teal-300 truncate block mt-0.5 cursor-pointer text-left"
                        >
                          {activeHistoricalSlice.bestGoalkeeper.playerName}
                        </button>
                        <span className="text-xs text-slate-400">
                          {activeHistoricalSlice.bestGoalkeeper.clubShortName} · {activeHistoricalSlice.bestGoalkeeper.saves} defesas
                        </span>
                      </>
                    ) : (
                      <span className="text-xs text-slate-500 mt-1 block">Aguardando jogos</span>
                    )}
                  </div>
                  {(isLiveMode ? seasonAwards.bestGoalkeeper : activeHistoricalSlice?.bestGoalkeeper) && (
                    <div className="text-right shrink-0">
                      <span className="text-2xl font-black text-teal-400 font-mono leading-none block">
                        {isLiveMode
                          ? seasonAwards.bestGoalkeeper!.cleanSheets
                          : activeHistoricalSlice!.bestGoalkeeper!.cleanSheets}
                      </span>
                      <span className="text-[10px] text-slate-400">s/ sofrer</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Competition Telemetry KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                <span className="text-xs text-slate-400 block">Gols na Competição</span>
                <div className="mt-1 flex items-baseline justify-between gap-2">
                  <span className="text-2xl font-black text-white font-mono tabular-nums">
                    {displaySummary.totalGoals}
                  </span>
                  <span className="text-xs text-slate-400 font-mono tabular-nums">
                    {displaySummary.playedMatches} jogos
                  </span>
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                <span className="text-xs text-slate-400 block">Média por Partida</span>
                <div className="mt-1 flex items-baseline justify-between gap-2">
                  <span className="text-2xl font-black text-sky-400 font-mono tabular-nums">
                    {displaySummary.avgGoalsPerMatch.toFixed(2)}
                  </span>
                  <span className="text-xs text-slate-400">gols / jogo</span>
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                <span className="text-xs text-slate-400 block">Assistências Diretas</span>
                <div className="mt-1 flex items-baseline justify-between gap-2">
                  <span className="text-2xl font-black text-emerald-400 font-mono tabular-nums">
                    {displaySummary.totalAssists}
                  </span>
                  <span className="text-xs text-slate-400">passes decisivos</span>
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                <span className="text-xs text-slate-400 block">Cartões Aplicados</span>
                <div className="mt-1 flex items-baseline justify-between gap-2">
                  <span className="text-xl font-black text-amber-400 font-mono tabular-nums">
                    {displaySummary.totalYellowCards} CA · {displaySummary.totalRedCards} CV
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
              <div className="p-4 bg-black border-b border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-white text-sm flex items-center gap-2">
                      <Flame className="w-4 h-4 text-amber-400" />
                      <span>
                        Central de Estatísticas · {effectiveStatsScope.compName}
                        {activeHistoricalSlice ? ` (${activeHistoricalSlice.label})` : ''}
                      </span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Artilharia, assistências, notas médias, goleiros e disciplina exclusivamente desta competição
                    </p>
                  </div>

                  {/* Interactive Segmented Ranking Filter */}
                  <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900 rounded-xl border border-slate-800">
                    {(
                      [
                        { id: 'goals', label: 'Artilharia' },
                        { id: 'assists', label: 'Assistências' },
                        { id: 'ga', label: 'G + A' },
                        { id: 'rating', label: 'Melhores Notas' },
                        { id: 'motm', label: 'Craques do Jogo' },
                        { id: 'goalkeepers', label: 'Goleiros' },
                        { id: 'discipline', label: 'Disciplina' },
                      ] as const
                    ).map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => {
                          soundEngine.playClick();
                          setStatsCategory(cat.id);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          statsCategory === cat.id
                            ? 'bg-sky-400 text-slate-950 font-black'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quick search by player or club */}
                <div className="relative max-w-xs">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5 pointer-events-none" />
                  <input
                    type="text"
                    value={statsSearchQuery}
                    onChange={(e) => setStatsSearchQuery(e.target.value)}
                    placeholder="Buscar atleta ou clube neste campeonato..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-8 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
                  />
                  {statsSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setStatsSearchQuery('')}
                      aria-label="Limpar busca"
                      className="absolute right-2 top-1.5 p-0.5 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {isLiveMode && compareLeft && !compareRight && (
                <div className="px-4 py-2.5 bg-sky-950/35 border-b border-sky-500/35 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <Scale className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span className="text-slate-300">
                      Comparando <strong className="text-white">{compareLeft.player.name}</strong> ({compareLeft.club.shortName}) — clique em <strong className="text-sky-300">Comparar</strong> em outro atleta da tabela para ver o Cara a Cara.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCompareLeft(null)}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-semibold text-slate-300 cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              )}

              {isLiveMode ? (
                rankedStatsList.length === 0 ? (
                  <div className="p-12 text-center space-y-2">
                    <p className="text-slate-300 font-semibold text-sm">
                      Nenhum registro contabilizado nesta categoria ainda.
                    </p>
                    <p className="text-slate-500 text-xs">
                      Assim que as partidas de {effectiveStatsScope.compName} forem disputadas, o ranking será preenchido automaticamente.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-black text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                        <tr>
                          <th className="py-3 px-3 w-12 text-center">#</th>
                          <th className="py-3 px-4">Atleta</th>
                          <th className="py-3 px-4">Clube</th>
                          <th className="py-3 px-3 text-center">Pos</th>
                          <th className="py-3 px-3 text-center">OVR</th>
                          <th className="py-3 px-3 text-right">Jogos</th>
                          {statsCategory === 'discipline' ? (
                            <>
                              <th className="py-3 px-3 text-right text-amber-400">Amarelos</th>
                              <th className="py-3 px-3 text-right text-rose-400">Vermelhos</th>
                              <th className="py-3 px-4 text-right font-black text-white">Índice Disc.</th>
                            </>
                          ) : statsCategory === 'goalkeepers' ? (
                            <>
                              <th className="py-3 px-3 text-right font-black text-emerald-400">Jogos s/ Gol</th>
                              <th className="py-3 px-3 text-right text-sky-300">Defesas</th>
                              <th className="py-3 px-3 text-right text-amber-300">MOTM</th>
                              <th className="py-3 px-4 text-right text-slate-300">Nota Média</th>
                            </>
                          ) : (
                            <>
                              <th
                                className={`py-3 px-3 text-right ${
                                  statsCategory === 'goals' ? 'font-black text-amber-400' : 'text-slate-300'
                                }`}
                              >
                                Gols
                              </th>
                              <th
                                className={`py-3 px-3 text-right ${
                                  statsCategory === 'assists' ? 'font-black text-emerald-400' : 'text-slate-300'
                                }`}
                              >
                                Assist.
                              </th>
                              <th
                                className={`py-3 px-3 text-right ${
                                  statsCategory === 'ga' ? 'font-black text-sky-400' : 'text-slate-300'
                                }`}
                              >
                                G + A
                              </th>
                              <th
                                className={`py-3 px-3 text-right ${
                                  statsCategory === 'motm' ? 'font-black text-amber-300' : 'text-slate-300'
                                }`}
                              >
                                MOTM
                              </th>
                              <th
                                className={`py-3 px-4 text-right ${
                                  statsCategory === 'rating' ? 'font-black text-sky-300' : 'text-slate-400'
                                }`}
                              >
                                Nota Média
                              </th>
                            </>
                          )}
                          <th className="py-3 px-3 text-center">Cara a Cara</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 font-medium">
                        {rankedStatsList.map((item, idx) => {
                          const isUserClubPlayer = item.club.id === userClub.id;
                          return (
                            <tr
                              key={item.player.id}
                              className={
                                isUserClubPlayer ? 'bg-sky-500/10' : 'hover:bg-slate-900/50 transition-colors'
                              }
                            >
                              <td className="py-3 px-3 text-center font-mono tabular-nums font-bold text-slate-400">
                                {idx + 1}
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      soundEngine.playClick();
                                      inspection?.inspectPlayer(item.player, item.club);
                                    }}
                                    className={`font-bold text-left hover:underline cursor-pointer ${
                                      isUserClubPlayer ? 'text-sky-300 font-black' : 'text-white hover:text-sky-300'
                                    }`}
                                  >
                                    {item.player.name}
                                  </button>
                                  {item.player.specialSkill !== 'Normal' && (
                                    <span className="text-[11px] text-slate-400">
                                      · {item.player.specialSkill}
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-2">
                                  <div
                                    className="w-5 h-5 rounded text-[9px] font-black flex items-center justify-center shrink-0"
                                    style={{
                                      backgroundColor: item.club.colors.primary,
                                      color: item.club.colors.text,
                                    }}
                                  >
                                    {item.club.initials.slice(0, 2)}
                                  </div>
                                  <span className="text-slate-200">{item.club.shortName}</span>
                                </div>
                              </td>
                              <td className="py-3 px-3 text-center font-mono text-slate-400">
                                {item.player.detailedRole}
                              </td>
                              <td className="py-3 px-3 text-center font-mono tabular-nums font-bold text-sky-400">
                                {item.player.overall}
                              </td>
                              <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-300">
                                {item.matchesPlayed}
                              </td>
                              {statsCategory === 'discipline' ? (
                                <>
                                  <td className="py-3 px-3 text-right font-mono tabular-nums font-bold text-amber-400">
                                    {item.yellowCards}
                                  </td>
                                  <td className="py-3 px-3 text-right font-mono tabular-nums font-bold text-rose-400">
                                    {item.redCards}
                                  </td>
                                  <td className="py-3 px-4 text-right font-mono tabular-nums font-black text-white">
                                    {item.disciplinePoints} pts
                                  </td>
                                </>
                              ) : statsCategory === 'goalkeepers' ? (
                                <>
                                  <td className="py-3 px-3 text-right font-mono tabular-nums font-black text-emerald-400 text-sm">
                                    {item.cleanSheets}
                                  </td>
                                  <td className="py-3 px-3 text-right font-mono tabular-nums text-sky-300 font-bold">
                                    {item.saves}
                                  </td>
                                  <td className="py-3 px-3 text-right font-mono tabular-nums text-amber-300">
                                    {item.motmCount > 0 ? `${item.motmCount}×` : '—'}
                                  </td>
                                  <td className="py-3 px-4 text-right font-mono tabular-nums text-white font-bold">
                                    {item.avgRating.toFixed(2)}
                                  </td>
                                </>
                              ) : (
                                <>
                                  <td
                                    className={`py-3 px-3 text-right font-mono tabular-nums ${
                                      statsCategory === 'goals'
                                        ? 'font-black text-amber-400 text-sm'
                                        : 'text-slate-200'
                                    }`}
                                  >
                                    {item.goals}
                                  </td>
                                  <td
                                    className={`py-3 px-3 text-right font-mono tabular-nums ${
                                      statsCategory === 'assists'
                                        ? 'font-black text-emerald-400 text-sm'
                                        : 'text-slate-200'
                                    }`}
                                  >
                                    {item.assists}
                                  </td>
                                  <td
                                    className={`py-3 px-3 text-right font-mono tabular-nums ${
                                      statsCategory === 'ga'
                                        ? 'font-black text-sky-400 text-sm'
                                        : 'font-bold text-slate-300'
                                    }`}
                                  >
                                    {item.goalContributions}
                                  </td>
                                  <td
                                    className={`py-3 px-3 text-right font-mono tabular-nums ${
                                      statsCategory === 'motm'
                                        ? 'font-black text-amber-300 text-sm'
                                        : 'text-slate-300'
                                    }`}
                                  >
                                    {item.motmCount > 0 ? `${item.motmCount}×` : '—'}
                                  </td>
                                  <td
                                    className={`py-3 px-4 text-right font-mono tabular-nums ${
                                      statsCategory === 'rating'
                                        ? 'font-black text-sky-300 text-sm'
                                        : 'text-emerald-400 font-bold'
                                    }`}
                                  >
                                    {item.avgRating.toFixed(2)}
                                  </td>
                                </>
                              )}
                              <td className="py-3 px-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleToggleCompareEntry(item)}
                                  className={`px-2 py-1 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                                    compareLeft?.player.id === item.player.id
                                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                                      : compareLeft
                                      ? 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-500/40 text-emerald-300'
                                      : 'bg-slate-900 hover:bg-slate-800 border-slate-700/80 text-slate-300 hover:text-white'
                                  }`}
                                >
                                  <Scale className="w-3 h-3 shrink-0" />
                                  <span>
                                    {compareLeft?.player.id === item.player.id
                                      ? 'Selecionado'
                                      : compareLeft
                                      ? 'vs. Este'
                                      : 'Comparar'}
                                  </span>
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )
              ) : rankedHistoricalStatsList.length === 0 ? (
                <div className="p-12 text-center space-y-2">
                  <p className="text-slate-300 font-semibold text-sm">
                    Nenhum registro encontrado nesta categoria para o período selecionado.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-black text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                      <tr>
                        <th className="py-3 px-3 w-12 text-center">#</th>
                        <th className="py-3 px-4">Atleta</th>
                        <th className="py-3 px-4">Clube</th>
                        <th className="py-3 px-3 text-center">Pos</th>
                        <th className="py-3 px-3 text-center">OVR</th>
                        {activeHistoricalSlice?.isAllTime && (
                          <th className="py-3 px-3 text-right">Temp.</th>
                        )}
                        <th className="py-3 px-3 text-right">Jogos</th>
                        {statsCategory === 'discipline' ? (
                          <>
                            <th className="py-3 px-3 text-right text-amber-400">Amarelos</th>
                            <th className="py-3 px-3 text-right text-rose-400">Vermelhos</th>
                            <th className="py-3 px-4 text-right font-black text-white">Índice</th>
                          </>
                        ) : statsCategory === 'goalkeepers' ? (
                          <>
                            <th className="py-3 px-3 text-right font-black text-emerald-400">Jogos s/ Gol</th>
                            <th className="py-3 px-3 text-right text-sky-300">Defesas</th>
                            <th className="py-3 px-3 text-right text-amber-300">MOTM</th>
                            <th className="py-3 px-4 text-right text-slate-300">Nota Média</th>
                          </>
                        ) : (
                          <>
                            <th className="py-3 px-3 text-right text-amber-400">Gols</th>
                            <th className="py-3 px-3 text-right text-emerald-400">Assist.</th>
                            <th className="py-3 px-3 text-right text-sky-400">G + A</th>
                            <th className="py-3 px-3 text-right text-amber-300">MOTM</th>
                            <th className="py-3 px-4 text-right text-slate-300">Nota Média</th>
                          </>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-medium tabular-nums">
                      {rankedHistoricalStatsList.map((row, idx) => {
                        const isUserClubPlayer = row.clubId === userClub.id;
                        return (
                          <tr
                            key={`${row.playerId}_${idx}`}
                            className={
                              isUserClubPlayer ? 'bg-sky-500/10' : 'hover:bg-slate-900/50 transition-colors'
                            }
                          >
                            <td className="py-3 px-3 text-center font-mono font-bold text-slate-400">
                              {idx + 1}
                            </td>
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() => inspectPlayerById(row.playerId)}
                                className={`font-bold text-left hover:underline cursor-pointer ${
                                  isUserClubPlayer ? 'text-sky-300 font-black' : 'text-white hover:text-sky-300'
                                }`}
                              >
                                {row.playerName}
                              </button>
                              {row.goldenBootsCount > 0 && activeHistoricalSlice?.isAllTime && (
                                <span className="text-[11px] text-amber-400 ml-2">
                                  · {row.goldenBootsCount}× Artilheiro
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <span
                                  className="w-5 h-5 rounded text-[9px] font-black flex items-center justify-center shrink-0"
                                  style={{
                                    backgroundColor: row.clubColors.primary,
                                    color: row.clubColors.text,
                                  }}
                                >
                                  {row.clubShortName.slice(0, 2).toUpperCase()}
                                </span>
                                <span className="text-slate-200">{row.clubShortName}</span>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-center font-mono text-slate-400">
                              {row.detailedRole}
                            </td>
                            <td className="py-3 px-3 text-center font-mono font-bold text-sky-400">
                              {row.overall}
                            </td>
                            {activeHistoricalSlice?.isAllTime && (
                              <td className="py-3 px-3 text-right font-mono text-slate-400">
                                {row.seasonsCount}
                              </td>
                            )}
                            <td className="py-3 px-3 text-right font-mono text-slate-300">
                              {row.matchesPlayed}
                            </td>
                            {statsCategory === 'discipline' ? (
                              <>
                                <td className="py-3 px-3 text-right font-mono font-bold text-amber-400">
                                  {row.yellowCards}
                                </td>
                                <td className="py-3 px-3 text-right font-mono font-bold text-rose-400">
                                  {row.redCards}
                                </td>
                                <td className="py-3 px-4 text-right font-mono font-black text-white">
                                  {row.disciplinePoints} pts
                                </td>
                              </>
                            ) : statsCategory === 'goalkeepers' ? (
                              <>
                                <td className="py-3 px-3 text-right font-mono font-black text-emerald-400 text-sm">
                                  {row.cleanSheets}
                                </td>
                                <td className="py-3 px-3 text-right font-mono font-bold text-sky-300">
                                  {row.saves}
                                </td>
                                <td className="py-3 px-3 text-right font-mono text-amber-300">
                                  {row.motmCount > 0 ? `${row.motmCount}×` : '—'}
                                </td>
                                <td className="py-3 px-4 text-right font-mono font-bold text-white">
                                  {row.avgRating.toFixed(2)}
                                </td>
                              </>
                            ) : (
                              <>
                                <td className="py-3 px-3 text-right font-mono font-bold text-amber-400">
                                  {row.goals}
                                </td>
                                <td className="py-3 px-3 text-right font-mono font-bold text-emerald-400">
                                  {row.assists}
                                </td>
                                <td className="py-3 px-3 text-right font-mono font-bold text-sky-400">
                                  {row.goalContributions}
                                </td>
                                <td className="py-3 px-3 text-right font-mono text-amber-300">
                                  {row.motmCount > 0 ? `${row.motmCount}×` : '—'}
                                </td>
                                <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                                  {row.avgRating.toFixed(2)}
                                </td>
                              </>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Season-by-Season Top Scorers & Champions Archive of THIS Competition */}
            {compMultiSeasonStats.seasons.length > 0 && (
              <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="px-4 py-3.5 bg-black border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <History className="w-4 h-4 text-sky-400 shrink-0" />
                      <span>
                        Artilheiros & Campeões por Temporada · {effectiveStatsScope.compShortName}
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Histórico individual de todas as edições desta competição. Clique em qualquer temporada para abrir seus números.
                    </p>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-black/80 text-slate-400 border-b border-slate-800 font-semibold">
                      <tr>
                        <th className="py-2.5 px-4">Temporada</th>
                        <th className="py-2.5 px-3.5">Campeão / Líder</th>
                        <th className="py-2.5 px-3.5">Artilheiro</th>
                        <th className="py-2.5 px-3.5">Assistências</th>
                        <th className="py-2.5 px-3.5">Melhor Nota</th>
                        <th className="py-2.5 px-4 text-right">Gols (Média)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 tabular-nums">
                      {compMultiSeasonStats.seasons.map((season) => {
                        const targetKey = season.isLive ? 'LIVE' : season.seasonKey;
                        const activeRow = statsSeasonScope === targetKey;
                        return (
                          <tr
                            key={season.seasonKey}
                            onClick={() => {
                              soundEngine.playClick();
                              setStatsSeasonScope(targetKey);
                            }}
                            className={`cursor-pointer transition-colors ${
                              activeRow ? 'bg-sky-500/15' : 'hover:bg-slate-900/60'
                            }`}
                          >
                            <td className="py-2.5 px-4 whitespace-nowrap">
                              <span className="font-mono font-bold text-white">
                                {season.seasonLabel}
                              </span>
                              <span className="text-[11px] text-slate-400 ml-2">
                                {season.isLive ? 'Atual' : 'Encerrada'}
                              </span>
                            </td>
                            <td className="py-2.5 px-3.5 text-slate-200 font-semibold">
                              {season.championClubShortName || season.championClubName || '—'}
                            </td>
                            <td className="py-2.5 px-3.5">
                              {season.topScorer ? (
                                <span className="text-amber-300 font-semibold">
                                  {season.topScorer.playerName}{' '}
                                  <span className="text-slate-400 font-mono font-normal">
                                    ({season.topScorer.clubShortName} · {season.topScorer.goals}G)
                                  </span>
                                </span>
                              ) : (
                                <span className="text-slate-600">—</span>
                              )}
                            </td>
                            <td className="py-2.5 px-3.5">
                              {season.topAssister ? (
                                <span className="text-emerald-300 font-semibold">
                                  {season.topAssister.playerName}{' '}
                                  <span className="text-slate-400 font-mono font-normal">
                                    ({season.topAssister.assists}A)
                                  </span>
                                </span>
                              ) : (
                                <span className="text-slate-600">—</span>
                              )}
                            </td>
                            <td className="py-2.5 px-3.5">
                              {season.bestPlayer ? (
                                <span className="text-sky-300 font-semibold">
                                  {season.bestPlayer.playerName}{' '}
                                  <span className="text-slate-400 font-mono font-normal">
                                    ({season.bestPlayer.avgRating.toFixed(2)})
                                  </span>
                                </span>
                              ) : (
                                <span className="text-slate-600">—</span>
                              )}
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono text-slate-300 whitespace-nowrap">
                              {season.summary.totalGoals}
                              {season.summary.playedMatches > 0 && (
                                <span className="text-slate-500 ml-1">
                                  ({season.summary.avgGoalsPerMatch.toFixed(2)})
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* TAB: Seleção da Rodada (11 Ideais + Craque da Rodada) */}
      {activeTab === 'totw' && (
        <div className="space-y-5">
          {/* Round Selector Bar */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Award className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-xs font-bold text-slate-300 whitespace-nowrap">
                Seleção da Rodada:
              </span>
              {playedRounds.length === 0 ? (
                <span className="text-xs text-slate-500">Nenhuma rodada concluída</span>
              ) : (
                <div className="flex items-center gap-1 overflow-x-auto max-w-xl pb-0.5">
                  {playedRounds.map((r, idx) => (
                    <button
                      key={r}
                      onClick={() => {
                        soundEngine.playClick();
                        setTotwRound(r);
                      }}
                      className={`px-2.5 py-1 rounded text-xs font-bold whitespace-nowrap shrink-0 tabular-nums cursor-pointer transition-colors ${
                        effectiveTotwRound === r
                          ? 'bg-amber-400 text-slate-950 font-black'
                          : 'bg-slate-900 text-slate-400 hover:text-white'
                      }`}
                    >
                      {compMeta.isCup ? `${idx + 1}ª Fase (R${r})` : `Rodada ${r}`}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="text-xs text-slate-400 font-mono tabular-nums">
              {teamOfTheRound.playedMatchesCount}/{teamOfTheRound.totalMatchesInRound} jogos avaliados · Formação 4-3-3
            </div>
          </div>

          {teamOfTheRound.lineup.length === 0 ? (
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-12 text-center space-y-2">
              <p className="text-slate-200 font-bold text-sm">
                A Seleção da Rodada ainda não foi definida para {compMeta.name}.
              </p>
              <p className="text-slate-500 text-xs max-w-md mx-auto">
                Dispute ou avance a primeira rodada desta competição para que os olheiros da imprensa elejam os 11 ideais e o Craque da Rodada.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left Column: Visual 4-3-3 Tactical Pitch */}
              <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-sm font-black text-white">
                      Os 11 Ideais · Rodada {teamOfTheRound.round}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {compMeta.name} · Notas oficiais baseadas em gols, assistências, saldo defensivo e resultado
                    </p>
                  </div>
                  {teamOfTheRound.userHonorees.length > 0 && (
                    <span className="text-xs font-semibold text-sky-300 font-mono tabular-nums whitespace-nowrap">
                      {teamOfTheRound.userHonorees.length} do {userClub.shortName}
                    </span>
                  )}
                </div>

                {/* Pitch SVG/CSS Canvas */}
                <div
                  className="relative w-full aspect-[4/4.6] max-h-[520px] rounded-xl overflow-hidden border border-emerald-800/60 select-none"
                  style={{
                    background:
                      'repeating-linear-gradient(0deg, #064e3b 0px, #064e3b 38px, #065f46 38px, #065f46 76px)',
                  }}
                >
                  {/* Pitch Markings */}
                  <div className="absolute inset-3 border border-white/25 rounded-sm pointer-events-none" />
                  <div className="absolute left-3 right-3 top-1/2 h-px bg-white/25 pointer-events-none" />
                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border border-white/25 pointer-events-none" />
                  {/* Top Penalty Box */}
                  <div className="absolute top-3 left-1/2 -translate-x-1/2 w-2/5 h-16 border-x border-b border-white/25 pointer-events-none" />
                  {/* Bottom Penalty Box */}
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-2/5 h-16 border-x border-t border-white/25 pointer-events-none" />

                  {/* 11 Players on Pitch */}
                  {teamOfTheRound.lineup.map((slot) => {
                    const isUserPlayer = slot.club.id === userClub.id;
                    return (
                      <div
                        key={slot.slotId}
                        className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center text-center w-24 sm:w-28"
                        style={{ left: `${slot.pitchX}%`, top: `${slot.pitchY}%` }}
                      >
                        <div className="relative">
                          <div
                            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-black text-[11px] shadow-lg border-2 ${
                              slot.isPlayerOfTheRound
                                ? 'border-amber-300 ring-2 ring-amber-400/50'
                                : isUserPlayer
                                ? 'border-sky-300 ring-2 ring-sky-400/40'
                                : 'border-white/80'
                            }`}
                            style={{
                              backgroundColor: slot.club.colors.primary,
                              color: slot.club.colors.text,
                            }}
                          >
                            {slot.club.initials.slice(0, 3)}
                          </div>
                          <span
                            className={`absolute -top-1.5 -right-2 px-1.5 py-0.5 rounded text-[10px] font-mono tabular-nums font-black shadow ${
                              slot.isPlayerOfTheRound
                                ? 'bg-amber-400 text-slate-950'
                                : 'bg-slate-950 text-emerald-300 border border-slate-700'
                            }`}
                          >
                            {slot.rating.toFixed(1)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            inspection?.inspectPlayer(slot.player, slot.club);
                          }}
                          className="mt-1 px-1.5 py-0.5 rounded bg-slate-950/90 border border-slate-800/90 max-w-full hover:border-sky-400/60 transition-colors cursor-pointer"
                        >
                          <p
                            className={`text-[10px] sm:text-[11px] font-bold truncate leading-tight ${
                              slot.isPlayerOfTheRound
                                ? 'text-amber-300'
                                : isUserPlayer
                                ? 'text-sky-300'
                                : 'text-white'
                            }`}
                          >
                            {slot.player.name}
                          </p>
                          <p className="text-[9px] text-slate-400 font-mono tabular-nums leading-tight">
                            {slot.slotLabel}
                            {slot.goalsInRound > 0 ? ` · ${slot.goalsInRound}G` : ''}
                            {slot.assistsInRound > 0 ? ` · ${slot.assistsInRound}A` : ''}
                            {slot.cleanSheet && (slot.player.position === 'GK' || slot.player.position === 'DF')
                              ? ' · SG'
                              : ''}
                          </p>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Craque da Rodada Highlight + Full 11 Ideais Table */}
              <div className="lg:col-span-5 flex flex-col gap-4">
                {teamOfTheRound.playerOfTheRound && (
                  <div className="bg-slate-900 border border-amber-500/40 rounded-xl p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-amber-300 font-semibold">
                      <span>Craque da Rodada {teamOfTheRound.round}</span>
                      <span className="font-mono tabular-nums text-slate-400">
                        {teamOfTheRound.playerOfTheRound.matchScoreLabel}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm shrink-0 border border-white/20"
                          style={{
                            backgroundColor: teamOfTheRound.playerOfTheRound.club.colors.primary,
                            color: teamOfTheRound.playerOfTheRound.club.colors.text,
                          }}
                        >
                          {teamOfTheRound.playerOfTheRound.club.initials}
                        </div>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              inspection?.inspectPlayer(
                                teamOfTheRound.playerOfTheRound!.player,
                                teamOfTheRound.playerOfTheRound!.club
                              );
                            }}
                            className="text-base font-black text-white hover:text-amber-300 truncate block text-left cursor-pointer"
                          >
                            {teamOfTheRound.playerOfTheRound.player.name}
                          </button>
                          <p className="text-xs text-slate-400">
                            {teamOfTheRound.playerOfTheRound.club.name} ·{' '}
                            {teamOfTheRound.playerOfTheRound.player.detailedRole} · OVR{' '}
                            <span className="font-mono tabular-nums text-slate-200">
                              {teamOfTheRound.playerOfTheRound.player.overall}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-2xl font-black text-amber-400 font-mono tabular-nums block leading-none">
                          {teamOfTheRound.playerOfTheRound.rating.toFixed(1)}
                        </span>
                        <span className="text-[10px] text-slate-400">Nota Oficial</span>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-2 text-xs text-slate-300 font-mono tabular-nums">
                      <span>{teamOfTheRound.playerOfTheRound.goalsInRound} gol(s)</span>
                      <span aria-hidden="true">·</span>
                      <span>{teamOfTheRound.playerOfTheRound.assistsInRound} assist.</span>
                      {teamOfTheRound.playerOfTheRound.savesInRound > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{teamOfTheRound.playerOfTheRound.savesInRound} defesa(s) difícil(eis)</span>
                        </>
                      )}
                      {teamOfTheRound.playerOfTheRound.cleanSheet && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Baliza Zero (SG)</span>
                        </>
                      )}
                    </div>
                  </div>
                )}

                <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden flex-1">
                  <div className="px-4 py-3 bg-black border-b border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-bold text-white">Boletim dos 11 Selecionados</span>
                    <span className="text-[11px] text-slate-400 font-mono">Nota</span>
                  </div>
                  <div className="divide-y divide-slate-800/60">
                    {teamOfTheRound.lineup.map((slot) => {
                      const isUser = slot.club.id === userClub.id;
                      return (
                        <div
                          key={slot.slotId}
                          className={`px-4 py-2.5 flex items-center justify-between gap-2 text-xs ${
                            isUser ? 'bg-sky-500/10' : 'hover:bg-slate-900/40'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-8 font-mono text-[10px] font-bold text-slate-400 shrink-0">
                              {slot.slotLabel}
                            </span>
                            <div
                              className="w-5 h-5 rounded text-[9px] font-black flex items-center justify-center shrink-0"
                              style={{
                                backgroundColor: slot.club.colors.primary,
                                color: slot.club.colors.text,
                              }}
                            >
                              {slot.club.initials.slice(0, 2)}
                            </div>
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.playClick();
                                  inspection?.inspectPlayer(slot.player, slot.club);
                                }}
                                className={`font-bold truncate block text-left hover:underline cursor-pointer ${
                                  slot.isPlayerOfTheRound
                                    ? 'text-amber-300'
                                    : isUser
                                    ? 'text-sky-300'
                                    : 'text-white'
                                }`}
                              >
                                {slot.player.name}
                              </button>
                              <span className="text-[10px] text-slate-400 font-mono tabular-nums">
                                {slot.matchScoreLabel}
                                {slot.goalsInRound > 0 ? ` · ${slot.goalsInRound}G` : ''}
                                {slot.assistsInRound > 0 ? ` · ${slot.assistsInRound}A` : ''}
                              </span>
                            </div>
                          </div>

                          <span
                            className={`font-mono tabular-nums font-black text-xs shrink-0 ${
                              slot.isPlayerOfTheRound ? 'text-amber-400' : 'text-emerald-400'
                            }`}
                          >
                            {slot.rating.toFixed(1)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: Melhor 11 da Temporada & Prêmios Individuais (Time da Temporada + Craque da Temporada) */}
      {activeTab === 'tots' && (
        <div className="space-y-5 tabular-nums">
          {/* Season Progress Header */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Crown className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <h2 className="text-sm font-black text-white">
                  Prêmios & Time da Temporada · {compMeta.name}
                </h2>
                <p className="text-xs text-slate-400">
                  {seasonAwards.progressPct >= 100
                    ? 'Premiação oficial encerrada com base em todas as partidas da temporada'
                    : `Parcial ao vivo (${seasonAwards.progressPct}% da competição disputada · atualizado a cada rodada)`}
                </p>
              </div>
            </div>
            <div className="text-xs text-slate-300 font-mono">
              {seasonAwards.playedMatchesCount}/{seasonAwards.totalMatchesCount} jogos avaliados
              {seasonAwards.userHonorees.length > 0 && (
                <span className="text-sky-300 font-bold">
                  {' '}
                  · {seasonAwards.userHonorees.length} do {userClub.shortName} no Melhor 11
                </span>
              )}
            </div>
          </div>

          {/* 4-Mode Awards Sub-Navigation: Temporada & Melhor 11 | Bola de Ouro | Técnicos & Mês | Hall da Fama */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'season' as const, label: 'Melhor 11 & Bônus', icon: Crown },
              { id: 'ballon_dor' as const, label: 'Bola de Ouro Mundial', icon: Globe },
              { id: 'managers_month' as const, label: 'Técnicos, Mês & Recordes', icon: Briefcase },
              {
                id: 'hall_of_fame' as const,
                label: `Hall da Fama (${seasonBestXIHistory.length})`,
                icon: History,
              },
            ].map((sub) => {
              const Icon = sub.icon;
              const active = awardsSubView === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setAwardsSubView(sub.id);
                  }}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                      : 'bg-slate-950 hover:bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{sub.label}</span>
                </button>
              );
            })}
          </div>

          {awardsSubView === 'ballon_dor' && (
            <WorldBallonDorPanel
              liveBallonDor={liveWorldBallonDor}
              history={worldBallonDorHistory}
              clubsByIdMap={clubsByIdMap}
              userClubId={userClub.id}
              onInspectPlayer={(p, c) => inspection?.inspectPlayer(p, c)}
            />
          )}

          {awardsSubView === 'managers_month' && (
            <ManagersMonthlyAndRecordsPanel
              compName={compMeta.name}
              managerAwards={managerAwards}
              monthlyAwards={monthlyPlayerAwards}
              records={seasonRecords}
              userClubId={userClub.id}
              onInspectPlayer={(p, c) => inspection?.inspectPlayer(p, c)}
            />
          )}

          {awardsSubView === 'hall_of_fame' && (
            <SeasonHallOfFamePanel
              bestXIHistory={seasonBestXIHistory}
              individualAwardsHistory={individualAwardsHistory}
              ballonDorHistory={worldBallonDorHistory}
              clubsByIdMap={clubsByIdMap}
              onInspectPlayer={(p, c) => inspection?.inspectPlayer(p, c)}
            />
          )}

          {awardsSubView === 'season' && (seasonAwards.bestXI.length === 0 ? (
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-12 text-center space-y-2">
              <p className="text-slate-200 font-bold text-sm">
                O Time da Temporada e os Prêmios de {compMeta.name} ainda não foram iniciados.
              </p>
              <p className="text-slate-500 text-xs max-w-md mx-auto">
                Dispute a primeira rodada da competição para acompanhar em tempo real a corrida pelo Melhor Jogador da Temporada e o Melhor 11 em campo.
              </p>
            </div>
          ) : (
            <>
              {/* Premiação Financeira Projetada por Destaques Individuais */}
              <AwardFinancialBonusesCard
                bonuses={projectedAwardBonuses}
                userClubName={userClub.shortName}
              />
              {/* Hero Row: Player of the Season + Top 5 MVP Race */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* Left 7: Player of the Season Spotlight */}
                {seasonAwards.playerOfTheSeason && (
                  <div className="lg:col-span-7 bg-slate-900 border border-amber-500/40 rounded-xl p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-amber-300 font-semibold">
                        <span className="flex items-center gap-1.5">
                          <Crown className="w-4 h-4 text-amber-400" />
                          <span>
                            {seasonAwards.progressPct >= 100
                              ? 'Melhor Jogador da Temporada (Vencedor)'
                              : 'Líder — Melhor Jogador da Temporada'}
                          </span>
                        </span>
                        <span className="text-slate-400 font-mono">
                          {seasonAwards.playerOfTheSeason.matchesPlayed} jogos
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div
                            className="w-14 h-14 rounded-xl flex items-center justify-center font-black text-base shrink-0 border border-amber-400/50"
                            style={{
                              backgroundColor: seasonAwards.playerOfTheSeason.club.colors.primary,
                              color: seasonAwards.playerOfTheSeason.club.colors.text,
                            }}
                          >
                            {seasonAwards.playerOfTheSeason.club.initials}
                          </div>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.playClick();
                                inspection?.inspectPlayer(
                                  seasonAwards.playerOfTheSeason!.player,
                                  seasonAwards.playerOfTheSeason!.club
                                );
                              }}
                              className="text-xl font-black text-white hover:text-amber-300 truncate block text-left cursor-pointer"
                            >
                              {seasonAwards.playerOfTheSeason.player.name}
                            </button>
                            <p className="text-xs text-slate-400 mt-0.5">
                              {seasonAwards.playerOfTheSeason.club.name} ·{' '}
                              {seasonAwards.playerOfTheSeason.player.detailedRole} ·{' '}
                              {seasonAwards.playerOfTheSeason.player.age} anos · OVR{' '}
                              <span className="text-slate-200 font-mono font-bold">
                                {seasonAwards.playerOfTheSeason.player.overall}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-3xl font-black text-amber-400 font-mono block leading-none">
                            {seasonAwards.playerOfTheSeason.avgRating.toFixed(2)}
                          </span>
                          <span className="text-[11px] text-slate-400">Nota Média</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div>
                        <span className="text-slate-500 block">Gols</span>
                        <strong className="text-base font-black text-amber-300 font-mono">
                          {seasonAwards.playerOfTheSeason.goals}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Assistências</span>
                        <strong className="text-base font-black text-emerald-400 font-mono">
                          {seasonAwards.playerOfTheSeason.assists}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Craque do Jogo</span>
                        <strong className="text-base font-black text-sky-400 font-mono">
                          {seasonAwards.playerOfTheSeason.motmCount}×
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Índice Craque</span>
                        <strong className="text-base font-black text-white font-mono">
                          {seasonAwards.playerOfTheSeason.seasonScore.toFixed(2)}
                        </strong>
                      </div>
                    </div>
                  </div>
                )}

                {/* Right 5: Top 5 MVP Race */}
                <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden flex flex-col">
                  <div className="px-4 py-3 bg-black border-b border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-bold text-white">
                      Corrida ao Craque da Temporada (Top 5)
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">Nota</span>
                  </div>
                  <div className="divide-y divide-slate-800/60 flex-1">
                    {seasonAwards.mvpRace.map((cand, idx) => {
                      const isUser = cand.club.id === userClub.id;
                      return (
                        <div
                          key={cand.player.id}
                          className={`px-4 py-2.5 flex items-center justify-between gap-2 text-xs ${
                            isUser ? 'bg-sky-500/10' : 'hover:bg-slate-900/40'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-5 font-mono font-black text-center shrink-0 ${
                                idx === 0 ? 'text-amber-400' : 'text-slate-500'
                              }`}
                            >
                              {idx + 1}º
                            </span>
                            <div
                              className="w-5 h-5 rounded text-[9px] font-black flex items-center justify-center shrink-0"
                              style={{
                                backgroundColor: cand.club.colors.primary,
                                color: cand.club.colors.text,
                              }}
                            >
                              {cand.club.initials.slice(0, 2)}
                            </div>
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.playClick();
                                  inspection?.inspectPlayer(cand.player, cand.club);
                                }}
                                className={`font-bold truncate block text-left hover:underline cursor-pointer ${
                                  idx === 0
                                    ? 'text-amber-300'
                                    : isUser
                                    ? 'text-sky-300'
                                    : 'text-white'
                                }`}
                              >
                                {cand.player.name}
                              </button>
                              <span className="text-[10px] text-slate-400 font-mono">
                                {cand.club.shortName} · {cand.goals}G {cand.assists}A
                                {cand.motmCount > 0 ? ` · ${cand.motmCount}× MOTM` : ''}
                              </span>
                            </div>
                          </div>
                          <span className="font-mono font-black text-emerald-400 shrink-0">
                            {cand.avgRating.toFixed(2)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 4 Individual Season Awards Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* Artilheiro */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-amber-400">
                    <span>Chuteira de Ouro · Artilheiro</span>
                    <Trophy className="w-3.5 h-3.5" />
                  </div>
                  {seasonAwards.topScorer ? (
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            inspection?.inspectPlayer(
                              seasonAwards.topScorer!.player,
                              seasonAwards.topScorer!.club
                            );
                          }}
                          className="text-sm font-black text-white hover:text-amber-300 truncate block text-left cursor-pointer"
                        >
                          {seasonAwards.topScorer.player.name}
                        </button>
                        <p className="text-[11px] text-slate-400">
                          {seasonAwards.topScorer.club.shortName} · {seasonAwards.topScorer.goalsPerMatch.toFixed(2)} g/j
                        </p>
                      </div>
                      <span className="text-xl font-black text-amber-400 font-mono shrink-0">
                        {seasonAwards.topScorer.goals}G
                      </span>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">Sem gols registrados</p>
                  )}
                </div>

                {/* Rei das Assistências */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-400">
                    <span>Garçom · Rei das Assistências</span>
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  {seasonAwards.topAssister ? (
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            inspection?.inspectPlayer(
                              seasonAwards.topAssister!.player,
                              seasonAwards.topAssister!.club
                            );
                          }}
                          className="text-sm font-black text-white hover:text-emerald-300 truncate block text-left cursor-pointer"
                        >
                          {seasonAwards.topAssister.player.name}
                        </button>
                        <p className="text-[11px] text-slate-400">
                          {seasonAwards.topAssister.club.shortName} · {seasonAwards.topAssister.goalContributions} G+A
                        </p>
                      </div>
                      <span className="text-xl font-black text-emerald-400 font-mono shrink-0">
                        {seasonAwards.topAssister.assists}A
                      </span>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">Sem assistências registradas</p>
                  )}
                </div>

                {/* Melhor Goleiro */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-sky-400">
                    <span>Luva de Ouro · Melhor Goleiro</span>
                    <Shield className="w-3.5 h-3.5" />
                  </div>
                  {seasonAwards.bestGoalkeeper ? (
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            inspection?.inspectPlayer(
                              seasonAwards.bestGoalkeeper!.player,
                              seasonAwards.bestGoalkeeper!.club
                            );
                          }}
                          className="text-sm font-black text-white hover:text-sky-300 truncate block text-left cursor-pointer"
                        >
                          {seasonAwards.bestGoalkeeper.player.name}
                        </button>
                        <p className="text-[11px] text-slate-400">
                          {seasonAwards.bestGoalkeeper.club.shortName} · {seasonAwards.bestGoalkeeper.cleanSheets} jogos s/ gol
                        </p>
                      </div>
                      <span className="text-xl font-black text-sky-400 font-mono shrink-0">
                        {seasonAwards.bestGoalkeeper.avgRating.toFixed(1)}
                      </span>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">Aguardando jogos</p>
                  )}
                </div>

                {/* Revelação Sub-21 */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-violet-400">
                    <span>Revelação Jovem (Sub-21)</span>
                    <Star className="w-3.5 h-3.5" />
                  </div>
                  {seasonAwards.revelationU21 ? (
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            inspection?.inspectPlayer(
                              seasonAwards.revelationU21!.player,
                              seasonAwards.revelationU21!.club
                            );
                          }}
                          className="text-sm font-black text-white hover:text-violet-300 truncate block text-left cursor-pointer"
                        >
                          {seasonAwards.revelationU21.player.name}
                        </button>
                        <p className="text-[11px] text-slate-400">
                          {seasonAwards.revelationU21.club.shortName} · {seasonAwards.revelationU21.player.age} anos · {seasonAwards.revelationU21.goals}G {seasonAwards.revelationU21.assists}A
                        </p>
                      </div>
                      <span className="text-xl font-black text-violet-400 font-mono shrink-0">
                        {seasonAwards.revelationU21.avgRating.toFixed(1)}
                      </span>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">Aguardando jogos</p>
                  )}
                </div>
              </div>

              {/* Team of the Season / Melhor 11 da Temporada (4-3-3 Pitch + Full List) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Left 7: Visual 4-3-3 Best XI Pitch */}
                <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div>
                      <h3 className="text-sm font-black text-white">
                        Melhor 11 da Temporada (Time da Temporada)
                      </h3>
                      <p className="text-xs text-slate-400">
                        {compMeta.name} · Formação 4-3-3 · Média de notas, gols, assistências, MOTMs e campanha
                      </p>
                    </div>
                    {seasonAwards.motmLeader && (
                      <span className="text-[11px] text-amber-300 font-mono whitespace-nowrap">
                        Recordista MOTM: {seasonAwards.motmLeader.player.name.split(' ')[0]} ({seasonAwards.motmLeader.motmCount}×)
                      </span>
                    )}
                  </div>

                  {/* Pitch Canvas */}
                  <div
                    className="relative w-full aspect-[4/4.6] max-h-[540px] rounded-xl overflow-hidden border border-emerald-800/60 select-none"
                    style={{
                      background:
                        'repeating-linear-gradient(0deg, #064e3b 0px, #064e3b 38px, #065f46 38px, #065f46 76px)',
                    }}
                  >
                    <div className="absolute inset-3 border border-white/25 rounded-sm pointer-events-none" />
                    <div className="absolute left-3 right-3 top-1/2 h-px bg-white/25 pointer-events-none" />
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border border-white/25 pointer-events-none" />
                    <div className="absolute top-3 left-1/2 -translate-x-1/2 w-2/5 h-16 border-x border-b border-white/25 pointer-events-none" />
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-2/5 h-16 border-x border-t border-white/25 pointer-events-none" />

                    {seasonAwards.bestXI.map((slot) => {
                      const isUserPlayer = slot.club.id === userClub.id;
                      return (
                        <div
                          key={slot.slotId}
                          className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center text-center w-24 sm:w-28"
                          style={{ left: `${slot.pitchX}%`, top: `${slot.pitchY}%` }}
                        >
                          <div className="relative">
                            <div
                              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-black text-[11px] shadow-lg border-2 ${
                                slot.isPlayerOfTheSeason
                                  ? 'border-amber-300 ring-2 ring-amber-400/60'
                                  : isUserPlayer
                                  ? 'border-sky-300 ring-2 ring-sky-400/40'
                                  : 'border-white/80'
                              }`}
                              style={{
                                backgroundColor: slot.club.colors.primary,
                                color: slot.club.colors.text,
                              }}
                            >
                              {slot.club.initials.slice(0, 3)}
                            </div>
                            <span
                              className={`absolute -top-1.5 -right-2 px-1.5 py-0.5 rounded text-[10px] font-mono font-black shadow ${
                                slot.isPlayerOfTheSeason
                                  ? 'bg-amber-400 text-slate-950'
                                  : 'bg-slate-950 text-emerald-300 border border-slate-700'
                              }`}
                            >
                              {slot.avgRating.toFixed(1)}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              inspection?.inspectPlayer(slot.player, slot.club);
                            }}
                            className="mt-1 px-1.5 py-0.5 rounded bg-slate-950/90 border border-slate-800/90 max-w-full hover:border-amber-400/60 transition-colors cursor-pointer"
                          >
                            <p
                              className={`text-[10px] sm:text-[11px] font-bold truncate leading-tight ${
                                slot.isPlayerOfTheSeason
                                  ? 'text-amber-300'
                                  : isUserPlayer
                                  ? 'text-sky-300'
                                  : 'text-white'
                              }`}
                            >
                              {slot.player.name}
                            </p>
                            <p className="text-[9px] text-slate-400 font-mono leading-tight">
                              {slot.slotLabel}
                              {slot.goals > 0 ? ` · ${slot.goals}G` : ''}
                              {slot.assists > 0 ? ` · ${slot.assists}A` : ''}
                              {slot.player.position === 'GK' || slot.player.position === 'DF'
                                ? ` · ${slot.cleanSheets} SG`
                                : ''}
                            </p>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right 5: Full 11 Selected Table */}
                <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden flex flex-col">
                  <div className="px-4 py-3 bg-black border-b border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-bold text-white">
                      Escalação do Time da Temporada (11)
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">Nota Média</span>
                  </div>
                  <div className="divide-y divide-slate-800/60 flex-1">
                    {seasonAwards.bestXI.map((slot) => {
                      const isUser = slot.club.id === userClub.id;
                      return (
                        <div
                          key={slot.slotId}
                          className={`px-4 py-2.5 flex items-center justify-between gap-2 text-xs ${
                            isUser ? 'bg-sky-500/10' : 'hover:bg-slate-900/40'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-8 font-mono text-[10px] font-bold text-slate-400 shrink-0">
                              {slot.slotLabel}
                            </span>
                            <div
                              className="w-5 h-5 rounded text-[9px] font-black flex items-center justify-center shrink-0"
                              style={{
                                backgroundColor: slot.club.colors.primary,
                                color: slot.club.colors.text,
                              }}
                            >
                              {slot.club.initials.slice(0, 2)}
                            </div>
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.playClick();
                                  inspection?.inspectPlayer(slot.player, slot.club);
                                }}
                                className={`font-bold truncate block text-left hover:underline cursor-pointer ${
                                  slot.isPlayerOfTheSeason
                                    ? 'text-amber-300'
                                    : isUser
                                    ? 'text-sky-300'
                                    : 'text-white'
                                }`}
                              >
                                {slot.player.name}
                                {slot.isPlayerOfTheSeason ? ' ★' : ''}
                              </button>
                              <span className="text-[10px] text-slate-400 font-mono">
                                {slot.club.shortName} · {slot.matchesPlayed}J
                                {slot.goals > 0 ? ` · ${slot.goals}G` : ''}
                                {slot.assists > 0 ? ` · ${slot.assists}A` : ''}
                                {slot.motmCount > 0 ? ` · ${slot.motmCount}× MOTM` : ''}
                              </span>
                            </div>
                          </div>

                          <span
                            className={`font-mono font-black text-xs shrink-0 ${
                              slot.isPlayerOfTheSeason ? 'text-amber-400' : 'text-emerald-400'
                            }`}
                          >
                            {slot.avgRating.toFixed(2)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          ))}
        </div>
      )}

      {/* TAB: Fixtures by Round */}
      {activeTab === 'fixtures' && (
        <div className="space-y-4">
          {renderEstadualSelectorBar(() => setViewRound(1))}

          {/* Round Selector Bar */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-sky-400" />
              <span className="text-xs font-bold text-slate-300">
                {compMeta.isCup ? 'Rodada / Fase:' : 'Rodada:'}
              </span>
              <div className="flex items-center gap-1 overflow-x-auto max-w-xl pb-0.5">
                {availableRounds.map((r, idx) => (
                  <button
                    key={r}
                    onClick={() => {
                      soundEngine.playClick();
                      setViewRound(r);
                    }}
                    className={`px-2.5 py-1 rounded text-xs font-bold whitespace-nowrap tabular-nums cursor-pointer transition-all ${
                      effectiveViewRound === r
                        ? 'bg-sky-400 text-slate-950 font-black shadow'
                        : 'bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    {compMeta.isCup ? `${idx + 1}ª (R${r})` : r}
                  </button>
                ))}
              </div>
            </div>

            <span className="text-xs text-slate-400 font-mono tabular-nums">
              Total: {roundFixtures.length} partidas nesta rodada
            </span>
          </div>

          {/* Fixtures list */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {roundFixtures.map((fix) => {
              const home =
                !fix.homeTeamId.toUpperCase().startsWith('TBD')
                  ? clubsByIdMap.get(fix.homeTeamId)
                  : undefined;
              const away =
                !fix.awayTeamId.toUpperCase().startsWith('TBD')
                  ? clubsByIdMap.get(fix.awayTeamId)
                  : undefined;
              const homeName = home
                ? home.name
                : fix.homeTeamId.toUpperCase().startsWith('TBD_MLS_') ||
                  fix.homeTeamId === 'TBD_SERIE_2X0'
                ? getMlsPlayoffSlotLabel(fix.homeTeamId)
                : fix.homeTeamId.toUpperCase().startsWith('TBD_SUD_')
                ? getSudanPlayoffSlotLabel(fix.homeTeamId)
                : fix.homeTeamId.toUpperCase().startsWith('TBD_NZL_')
                ? getNewZealandSlotLabel(fix.homeTeamId)
                : fix.homeTeamId.toUpperCase().startsWith('TBD_NED_')
                ? EERSTE_DIVISIE_SLOT_LABELS[fix.homeTeamId] || 'A Definir'
                : fix.homeTeamId.toUpperCase().startsWith('TBD_BEL_')
                ? CHALLENGER_PRO_LEAGUE_SLOT_LABELS[fix.homeTeamId] || 'A Definir'
                : fix.homeTeamId.toUpperCase().startsWith('TBD_')
                ? getIntercontinentalSlotLabel(fix.homeTeamId)
                : 'A Definir';
              const awayName = away
                ? away.name
                : fix.awayTeamId.toUpperCase().startsWith('TBD_MLS_') ||
                  fix.awayTeamId === 'TBD_SERIE_2X0'
                ? getMlsPlayoffSlotLabel(fix.awayTeamId)
                : fix.awayTeamId.toUpperCase().startsWith('TBD_SUD_')
                ? getSudanPlayoffSlotLabel(fix.awayTeamId)
                : fix.awayTeamId.toUpperCase().startsWith('TBD_NZL_')
                ? getNewZealandSlotLabel(fix.awayTeamId)
                : fix.awayTeamId.toUpperCase().startsWith('TBD_NED_')
                ? EERSTE_DIVISIE_SLOT_LABELS[fix.awayTeamId] || 'A Definir'
                : fix.awayTeamId.toUpperCase().startsWith('TBD_BEL_')
                ? CHALLENGER_PRO_LEAGUE_SLOT_LABELS[fix.awayTeamId] || 'A Definir'
                : fix.awayTeamId.toUpperCase().startsWith('TBD_')
                ? getIntercontinentalSlotLabel(fix.awayTeamId)
                : 'A Definir';
              const isSkippedMlsG3 = isMlsSkippedBestOfThreeFixture(fix);
              const isUserGame = fix.homeTeamId === userClub.id || fix.awayTeamId === userClub.id;
              const matchMotm = fix.played ? roundMotmByFixtureId.get(fix.id) : undefined;

              return (
                <div
                  key={fix.id}
                  onClick={() => {
                    if (isSkippedMlsG3) return;
                    if (
                      fix.homeTeamId.toUpperCase().startsWith('TBD') ||
                      fix.awayTeamId.toUpperCase().startsWith('TBD')
                    ) {
                      return;
                    }
                    soundEngine.playClick();
                    setSelectedMatchDetailFixture(fix);
                  }}
                  title={isSkippedMlsG3 ? undefined : 'Clique para ver detalhes da partida'}
                  className={`p-4 rounded-xl border space-y-2.5 transition-all ${
                    !isSkippedMlsG3 &&
                    !fix.homeTeamId.toUpperCase().startsWith('TBD') &&
                    !fix.awayTeamId.toUpperCase().startsWith('TBD')
                      ? 'cursor-pointer hover:border-sky-400/60 hover:bg-slate-900/90 '
                      : ''
                  }${
                    isSkippedMlsG3 ? 'opacity-55 ' : ''
                  }${
                    isUserGame
                      ? 'bg-sky-950/20 border-sky-500/50 shadow-lg'
                      : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 flex-1 min-w-[130px]">
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs shrink-0"
                        style={{
                          backgroundColor: home ? home.colors.primary : '#1e293b',
                          color: home ? home.colors.text : '#94a3b8',
                        }}
                      >
                        {home ? home.initials : 'TBD'}
                      </div>
                      <span
                        className={`text-xs font-bold truncate ${
                          !home
                            ? 'text-slate-400 italic'
                            : fix.homeTeamId === userClub.id
                            ? 'text-sky-300 font-black'
                            : 'text-white'
                        }`}
                      >
                        {homeName}
                      </span>
                    </div>

                    <div className="text-center font-mono tabular-nums shrink-0">
                      {isSkippedMlsG3 ? (
                        <span className="text-[10px] text-emerald-300 font-bold bg-emerald-950/60 border border-emerald-700/40 px-2.5 py-1 rounded">
                          Série 2–0 (Disp.)
                        </span>
                      ) : fix.played ? (
                        <>
                          <span className="px-3 py-1 rounded-lg bg-black text-sky-300 font-black text-sm border border-slate-800">
                            {fix.homeScore} x {fix.awayScore}
                          </span>
                          {fix.penaltiesHome !== undefined && fix.penaltiesAway !== undefined && (
                            <span className="text-[10px] text-amber-300 font-bold block mt-0.5">
                              (Pên: {fix.penaltiesHome} x {fix.penaltiesAway})
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-xs text-slate-500 font-semibold px-2.5 py-1 bg-slate-900 rounded">
                          {fix.time || '16:00'}
                        </span>
                      )}
                      {fix.cupPhase && (
                        <span className="text-[9px] text-sky-400/80 block mt-1 truncate max-w-[140px]">
                          {fix.cupPhase}
                        </span>
                      )}
                      {fix.date && (
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          {formatCalendarDate(fix.date)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5 flex-1 justify-end min-w-[130px]">
                      <span
                        className={`text-xs font-bold truncate text-right ${
                          !away
                            ? 'text-slate-400 italic'
                            : fix.awayTeamId === userClub.id
                            ? 'text-sky-300 font-black'
                            : 'text-white'
                        }`}
                      >
                        {awayName}
                      </span>
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs shrink-0"
                        style={{
                          backgroundColor: away ? away.colors.primary : '#1e293b',
                          color: away ? away.colors.text : '#94a3b8',
                        }}
                      >
                        {away ? away.initials : 'TBD'}
                      </div>
                    </div>
                  </div>

                  {/* Man of the Match ("Melhor Jogador da Partida") strip */}
                  {matchMotm && (
                    <div className="pt-2 border-t border-slate-800/70 flex items-center justify-between gap-2 text-[11px] tabular-nums">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Star className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span className="text-slate-400 shrink-0">Craque da Partida:</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            soundEngine.playClick();
                            inspection?.inspectPlayer(matchMotm.player, matchMotm.club);
                          }}
                          className="font-bold text-amber-300 hover:underline truncate cursor-pointer text-left"
                        >
                          {matchMotm.player.name}
                        </button>
                        <span className="text-slate-500 font-mono shrink-0">
                          ({matchMotm.club.initials})
                        </span>
                      </div>
                      <div className="flex items-center gap-2 font-mono shrink-0">
                        <span className="text-slate-400">
                          {matchMotm.goals > 0 ? `${matchMotm.goals}G` : ''}
                          {matchMotm.goals > 0 && matchMotm.assists > 0 ? ' · ' : ''}
                          {matchMotm.assists > 0 ? `${matchMotm.assists}A` : ''}
                          {matchMotm.goals === 0 && matchMotm.assists === 0 && matchMotm.cleanSheet
                            ? 'SG'
                            : ''}
                        </span>
                        <span className="font-black text-emerald-400">
                          {matchMotm.rating.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Interactive Cup Draw Ceremony Modal */}
      <CupDrawModal
        isOpen={isDrawModalOpen}
        onClose={() => setIsDrawModalOpen(false)}
        competition={selectedComp}
        seasonYear={seasonYear}
        clubs={clubs}
        userClubId={userClub.id}
        fixtures={currentFixtures}
        standings={currentStandings}
        canGenerateDraw={canGenerateActiveDraw && !isActiveCompDrawn}
        alreadyDrawn={isActiveCompDrawn}
        onGenerateDraw={(comp) => {
          onGenerateCompetitionDraw?.(comp);
        }}
        onCompleteDraw={(comp) => {
          onMarkCompetitionDrawn?.(comp);
        }}
      />

      {/* Head-to-Head Statistics Comparator Modal */}
      {compareLeft && compareRight && (
        <StatsHeadToHeadModal
          leftEntry={compareLeft}
          rightEntry={compareRight}
          competitionName={compMeta.name}
          onSwap={() => {
            setCompareLeft(compareRight);
            setCompareRight(compareLeft);
          }}
          onInspectPlayer={(entry) => {
            setCompareLeft(null);
            setCompareRight(null);
            inspection?.inspectPlayer(entry.player, entry.club);
          }}
          onClose={() => {
            setCompareLeft(null);
            setCompareRight(null);
          }}
        />
      )}
      {/* Match Pre/Post Details Modal */}
      <MatchDetailsModal
        isOpen={Boolean(selectedMatchDetailFixture)}
        fixture={selectedMatchDetailFixture}
        allClubs={clubs}
        userClubId={userClub.id}
        standings={currentStandings}
        allFixtures={currentFixtures}
        seasonYear={seasonYear}
        onClose={() => setSelectedMatchDetailFixture(null)}
        onInspectPlayer={(player, club) => {
          setSelectedMatchDetailFixture(null);
          inspection?.inspectPlayer(player, club);
        }}
      />
    </div>
  );
};
