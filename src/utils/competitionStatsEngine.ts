import {
  Club,
  CompetitionSeasonClubStatSnapshot,
  CompetitionSeasonPlayerStatSnapshot,
  CompetitionSeasonRecordsSnapshot,
  CompetitionSeasonSummarySnapshot,
  CompetitionType,
  DetailedRole,
  EuropeanCupId,
  EuropeanLeagueId,
  Fixture,
  GameSave,
  Position,
  SeasonCompetitionArchive,
  SeasonHistoryRecord,
  SouthAmericanCupId,
  SouthAmericanLeagueId,
  Standing,
  WorldCupId,
  WorldLeagueId,
} from '../types/game';
import {
  COMPETITIONS_CATALOG,
  ESTADUAL_TOURNAMENT_KEYS,
} from './competitionsEngine';
import {
  computeCompetitionPlayerStats,
  CompetitionPlayerStatEntry,
} from './statsCentralEngine';
import {
  ORDERED_LEAGUE_FOLDERS,
  CompetitionFolderEntry,
} from '../data/leagueFoldersConfig';
import { ESTADUAIS_2026_CONFIG } from '../data/estaduais2026Config';
import { isEuropeanLeague } from './europeLeaguesEngine';
import { isEuropeanCup } from './europeanCupsEngine';
import { isSouthAmericanLeague } from './southAmericaLeaguesEngine';
import { isSouthAmericanCup } from './southAmericanCupsEngine';
import {
  isWorldLeague,
  SPLIT_YEAR_WORLD_LEAGUE_IDS,
} from './worldLeaguesEngine';
import {
  isWorldCup,
  SPLIT_YEAR_WORLD_CUP_IDS,
} from './worldCupsEngine';
import { formatEuropeanSeason } from './calendarUtils';
import { resolveCupChampionId } from './multiLeagueEngine';

export type CompetitionStatCategory =
  | 'goals'
  | 'assists'
  | 'ga'
  | 'rating'
  | 'motm'
  | 'goalkeepers'
  | 'discipline';

export type CompetitionStatsContinentFilter =
  | 'ALL'
  | 'CONTINENTAIS'
  | 'MUNDIAIS'
  | 'BRASIL'
  | 'SULAMERICA'
  | 'EUROPA'
  | 'AMERICA_NORTE'
  | 'ASIA'
  | 'OCEANIA'
  | 'AFRICA';

export type CompetitionStatsKind = 'LIGA' | 'COPA' | 'CONTINENTAL' | 'ESTADUAL';

export interface CompetitionCatalogItem {
  id: string; // CompetitionType or `estadual_<key>`
  baseCompType: CompetitionType;
  estadualGroupName?: string;
  name: string;
  shortName: string;
  countryName: string;
  flag: string;
  continent: Exclude<CompetitionStatsContinentFilter, 'ALL'>;
  kind: CompetitionStatsKind;
  isSplitCalendar: boolean;
  liveSeasonLabel: string;
  liveYear: number;
  liveFixtures: Fixture[];
  liveStandings: Standing[];
}

export interface AggregatedPlayerStatRow {
  playerId: string;
  playerName: string;
  detailedRole: DetailedRole;
  position: Position;
  overall: number;
  clubId: string;
  clubName: string;
  clubShortName: string;
  clubColors: { primary: string; secondary: string; text: string };
  matchesPlayed: number;
  goals: number;
  assists: number;
  goalContributions: number;
  goalsPerMatch: number;
  yellowCards: number;
  redCards: number;
  disciplinePoints: number;
  avgRating: number;
  motmCount: number;
  cleanSheets: number;
  saves: number;
  seasonsCount: number;
  goldenBootsCount: number;
  competitionsCount: number;
  competitionNames: string[];
  clubsRepresented: string[];
}

export interface CompetitionSeasonStatsBundle {
  seasonKey: string;
  seasonLabel: string;
  year: number;
  isLive: boolean;
  isDecided: boolean;
  championClubId?: string;
  championClubName?: string;
  championClubShortName?: string;
  championColors?: { primary: string; secondary: string; text: string };
  runnerUpClubName?: string;
  userWon: boolean;
  summary: CompetitionSeasonSummarySnapshot;
  entries: AggregatedPlayerStatRow[];
  clubStats?: CompetitionSeasonClubStatSnapshot[];
  records?: CompetitionSeasonRecordsSnapshot;
  topScorer: AggregatedPlayerStatRow | null;
  topAssister: AggregatedPlayerStatRow | null;
  bestPlayer: AggregatedPlayerStatRow | null;
  bestGoalkeeper: AggregatedPlayerStatRow | null;
}

export interface CompetitionFullStatsData {
  item: CompetitionCatalogItem;
  seasons: CompetitionSeasonStatsBundle[];
  allTimeEntries: AggregatedPlayerStatRow[];
  allTimeSummary: CompetitionSeasonSummarySnapshot;
  allTimeTopScorer: AggregatedPlayerStatRow | null;
  allTimeTopAssister: AggregatedPlayerStatRow | null;
  allTimeBestPlayer: AggregatedPlayerStatRow | null;
  allTimeBestGoalkeeper: AggregatedPlayerStatRow | null;
}

export interface AllCompetitionsOverviewDataset {
  catalog: CompetitionCatalogItem[];
  byCompetitionId: Map<string, CompetitionFullStatsData>;
  availableSeasons: Array<{ key: string; label: string; year: number; isLive: boolean }>;
}

const DEFAULT_CLUB_COLORS = {
  primary: '#1e293b',
  secondary: '#0f172a',
  text: '#f8fafc',
};

const EMPTY_SUMMARY: CompetitionSeasonSummarySnapshot = {
  playedMatches: 0,
  totalMatches: 0,
  totalGoals: 0,
  avgGoalsPerMatch: 0,
  totalAssists: 0,
  totalYellowCards: 0,
  totalRedCards: 0,
};

export function isSplitCalendarCompetitionId(compId: string): boolean {
  if (compId.startsWith('estadual_')) return false;
  const c = compId as CompetitionType;
  if (isEuropeanLeague(c) || isEuropeanCup(c)) return true;
  if (
    c === 'champions_league' ||
    c === 'europa_league' ||
    c === 'conference_league' ||
    c === 'uefa_supercup' ||
    c === 'afc_champions' ||
    c === 'afc_champions_2' ||
    c === 'caf_champions' ||
    c === 'caf_confederation' ||
    c === 'eng_community_shield' ||
    c === 'eng_fa_cup' ||
    c === 'eng_efl_cup'
  ) {
    return true;
  }
  if (isWorldLeague(c) && SPLIT_YEAR_WORLD_LEAGUE_IDS.includes(c as WorldLeagueId)) {
    return true;
  }
  if (isWorldCup(c) && SPLIT_YEAR_WORLD_CUP_IDS.includes(c as WorldCupId)) {
    return true;
  }
  return false;
}

export function getLiveFixturesAndStandingsForCompetition(
  state: GameSave,
  comp: CompetitionType,
  estadualGroupName?: string
): { fixtures: Fixture[]; standings: Standing[] } {
  if (comp === 'estadual') {
    const allEstFix = state.fixturesEstadual || [];
    const allEstSt = state.standingsEstadual || [];
    if (!estadualGroupName) {
      return { fixtures: allEstFix, standings: allEstSt };
    }
    const key = ESTADUAL_TOURNAMENT_KEYS[estadualGroupName] || estadualGroupName.slice(0, 4);
    const grpFix = allEstFix.filter(
      (f) =>
        f.groupName === estadualGroupName ||
        (f.cupPhase || '').startsWith(estadualGroupName) ||
        f.id === `est_semi1_${key}` ||
        f.id === `est_semi2_${key}` ||
        f.id === `est_final_${key}` ||
        f.id === `est_final_${key}_ida` ||
        f.id === `est_final_${key}_volta`
    );
    const grpSt = allEstSt.filter((s) => s.group === estadualGroupName);
    return { fixtures: grpFix, standings: grpSt };
  }

  if (isEuropeanLeague(comp)) {
    return {
      fixtures: state.fixturesEurope?.[comp as EuropeanLeagueId] || [],
      standings: state.standingsEurope?.[comp as EuropeanLeagueId] || [],
    };
  }
  if (isEuropeanCup(comp)) {
    return {
      fixtures: state.fixturesEuropeanCups?.[comp as EuropeanCupId] || [],
      standings: [],
    };
  }
  if (isSouthAmericanLeague(comp)) {
    return {
      fixtures: state.fixturesSouthAmerica?.[comp as SouthAmericanLeagueId] || [],
      standings: state.standingsSouthAmerica?.[comp as SouthAmericanLeagueId] || [],
    };
  }
  if (isSouthAmericanCup(comp)) {
    return {
      fixtures: state.fixturesSouthAmericanCups?.[comp as SouthAmericanCupId] || [],
      standings: [],
    };
  }
  if (isWorldLeague(comp)) {
    return {
      fixtures: state.fixturesWorldLeagues?.[comp as WorldLeagueId] || [],
      standings: state.standingsWorldLeagues?.[comp as WorldLeagueId] || [],
    };
  }
  if (isWorldCup(comp)) {
    return {
      fixtures: state.fixturesWorldCups?.[comp as WorldCupId] || [],
      standings: [],
    };
  }

  switch (comp) {
    case 'serie_a':
      return { fixtures: state.fixturesA || [], standings: state.standingsA || [] };
    case 'serie_b':
      return { fixtures: state.fixturesB || [], standings: state.standingsB || [] };
    case 'serie_c':
      return { fixtures: state.fixturesC || [], standings: state.standingsC || [] };
    case 'serie_d':
      return { fixtures: state.fixturesD || [], standings: state.standingsD || [] };
    case 'copa_brasil':
      return { fixtures: state.fixturesCopaBrasil || [], standings: [] };
    case 'supercopa_brasil':
      return { fixtures: state.fixturesSupercopa || [], standings: [] };
    case 'copa_nordeste':
      return { fixtures: state.fixturesCopaNordeste || [], standings: state.standingsCopaNordeste || [] };
    case 'copa_verde':
      return { fixtures: state.fixturesCopaVerde || [], standings: state.standingsCopaVerde || [] };
    case 'libertadores':
      return { fixtures: state.fixturesLibertadores || [], standings: state.standingsLibertadores || [] };
    case 'sulamericana':
      return { fixtures: state.fixturesSulamericana || [], standings: state.standingsSulamericana || [] };
    case 'recopa_sulamericana':
      return { fixtures: state.fixturesRecopa || [], standings: [] };
    case 'champions_league':
      return { fixtures: state.fixturesChampionsLeague || [], standings: state.standingsChampionsLeague || [] };
    case 'europa_league':
      return { fixtures: state.fixturesEuropaLeague || [], standings: state.standingsEuropaLeague || [] };
    case 'conference_league':
      return { fixtures: state.fixturesConferenceLeague || [], standings: state.standingsConferenceLeague || [] };
    case 'uefa_supercup':
      return { fixtures: state.fixturesUefaSupercup || [], standings: [] };
    case 'concacaf_champions':
      return { fixtures: state.fixturesConcacafChampions || [], standings: [] };
    case 'afc_champions':
      return { fixtures: state.fixturesAfcChampions || [], standings: state.standingsAfcChampions || [] };
    case 'afc_champions_2':
      return { fixtures: state.fixturesAfcChampionsTwo || [], standings: state.standingsAfcChampionsTwo || [] };
    case 'caf_champions':
      return { fixtures: state.fixturesCafChampions || [], standings: state.standingsCafChampions || [] };
    case 'caf_confederation':
      return { fixtures: state.fixturesCafConfederation || [], standings: state.standingsCafConfederation || [] };
    case 'ofc_champions':
      return { fixtures: state.fixturesOfcChampions || [], standings: state.standingsOfcChampions || [] };
    case 'leagues_cup':
      return { fixtures: state.fixturesLeaguesCup || [], standings: state.standingsLeaguesCup || [] };
    case 'copa_internacional':
      return { fixtures: state.fixturesCopaInternacional || [], standings: state.standingsCopaInternacional || [] };
    case 'super_mundial_clubes':
      return { fixtures: state.fixturesSuperMundial || [], standings: state.standingsSuperMundial || [] };
    case 'intercontinental':
      return { fixtures: state.fixturesIntercontinental || [], standings: [] };
    case 'eng_community_shield':
      return { fixtures: state.fixturesEngCommunityShield || [], standings: [] };
    case 'eng_fa_cup':
      return { fixtures: state.fixturesEngFaCup || [], standings: [] };
    case 'eng_efl_cup':
      return { fixtures: state.fixturesEngEflCup || [], standings: [] };
    default:
      return { fixtures: [], standings: [] };
  }
}

function mapFolderToContinent(
  folder: CompetitionFolderEntry
): Exclude<CompetitionStatsContinentFilter, 'ALL'> {
  if (folder.id === 'MUNDIAIS' || folder.continentId === 'MUNDIAIS') return 'MUNDIAIS';
  if (folder.isContinental) return 'CONTINENTAIS';
  if (folder.isBrazil) return 'BRASIL';
  return folder.continentId === 'CONTINENTAIS' ? 'CONTINENTAIS' : folder.continentId;
}

/**
 * Builds the complete, canonical catalog of EVERY competition in the game:
 * - All continental & world tournaments
 * - All Brazilian national leagues, national/regional cups, and all 27 individual State Championships
 * - All South American leagues & domestic cups
 * - All European leagues & domestic cups
 * - All North American, Asian & African leagues & domestic cups
 */
export function buildAllCompetitionsCatalog(state: GameSave): CompetitionCatalogItem[] {
  const saYear = state.saSeasonYear ?? state.currentSeasonYear;
  const euYear = state.europeSeasonYear ?? state.currentSeasonYear;
  const euLabel = formatEuropeanSeason(euYear);
  const saLabel = String(saYear);

  const items: CompetitionCatalogItem[] = [];
  const seenIds = new Set<string>();

  for (const folder of ORDERED_LEAGUE_FOLDERS) {
    const continent = mapFolderToContinent(folder);

    for (const compId of folder.competitions) {
      if (compId === 'estadual') {
        // Expand into ALL 27 individual Brazilian State Championships
        for (const estCfg of ESTADUAIS_2026_CONFIG) {
          const estId = `estadual_${estCfg.key}`;
          if (seenIds.has(estId)) continue;
          seenIds.add(estId);
          const { fixtures, standings } = getLiveFixturesAndStandingsForCompetition(
            state,
            'estadual',
            estCfg.name
          );
          items.push({
            id: estId,
            baseCompType: 'estadual',
            estadualGroupName: estCfg.name,
            name: estCfg.name,
            shortName: estCfg.shortName || estCfg.name,
            countryName: `Brasil (${estCfg.uf})`,
            flag: '🇧🇷',
            continent: 'BRASIL',
            kind: 'ESTADUAL',
            isSplitCalendar: false,
            liveSeasonLabel: saLabel,
            liveYear: saYear,
            liveFixtures: fixtures,
            liveStandings: standings,
          });
        }
        continue;
      }

      if (seenIds.has(compId)) continue;
      seenIds.add(compId);

      const meta = COMPETITIONS_CATALOG[compId];
      if (!meta) continue;

      const isSplit = isSplitCalendarCompetitionId(compId);
      const { fixtures, standings } = getLiveFixturesAndStandingsForCompetition(state, compId);
      const kind: CompetitionStatsKind = folder.isContinental
        ? 'CONTINENTAL'
        : meta.isCup && compId !== 'serie_d'
        ? 'COPA'
        : 'LIGA';

      items.push({
        id: compId,
        baseCompType: compId,
        name: meta.name,
        shortName: meta.shortName,
        countryName: folder.isContinental ? 'Continental / Mundial' : folder.name,
        flag: folder.flag,
        continent,
        kind,
        isSplitCalendar: isSplit,
        liveSeasonLabel: isSplit ? euLabel : saLabel,
        liveYear: isSplit ? euYear : saYear,
        liveFixtures: fixtures,
        liveStandings: standings,
      });
    }
  }

  return items;
}

function mapLiveEntryToRow(
  e: CompetitionPlayerStatEntry,
  compShortName: string
): AggregatedPlayerStatRow {
  return {
    playerId: e.player.id,
    playerName: e.player.name,
    detailedRole: e.player.detailedRole,
    position: e.player.position,
    overall: e.player.overall,
    clubId: e.club.id,
    clubName: e.club.name,
    clubShortName: e.club.shortName,
    clubColors: e.club.colors || DEFAULT_CLUB_COLORS,
    matchesPlayed: e.matchesPlayed,
    goals: e.goals,
    assists: e.assists,
    goalContributions: e.goalContributions,
    goalsPerMatch: e.goalsPerMatch,
    yellowCards: e.yellowCards,
    redCards: e.redCards,
    disciplinePoints: e.disciplinePoints,
    avgRating: e.avgRating,
    motmCount: e.motmCount,
    cleanSheets: e.cleanSheets,
    saves: e.saves,
    seasonsCount: 1,
    goldenBootsCount: 0,
    competitionsCount: 1,
    competitionNames: [compShortName],
    clubsRepresented: [e.club.shortName],
  };
}

function mapSnapshotToRow(
  s: CompetitionSeasonPlayerStatSnapshot,
  compShortName: string
): AggregatedPlayerStatRow {
  const played = Math.max(1, s.matchesPlayed);
  const goalContributions = s.goals + s.assists;
  return {
    playerId: s.playerId,
    playerName: s.playerName,
    detailedRole: s.detailedRole,
    position: s.position,
    overall: s.overall,
    clubId: s.clubId,
    clubName: s.clubName,
    clubShortName: s.clubShortName,
    clubColors: s.clubColors || DEFAULT_CLUB_COLORS,
    matchesPlayed: played,
    goals: s.goals,
    assists: s.assists,
    goalContributions,
    goalsPerMatch: Math.round((s.goals / played) * 100) / 100,
    yellowCards: s.yellowCards,
    redCards: s.redCards,
    disciplinePoints: s.yellowCards + s.redCards * 3,
    avgRating: s.avgRating,
    motmCount: s.motmCount,
    cleanSheets: s.cleanSheets,
    saves: s.saves,
    seasonsCount: 1,
    goldenBootsCount: 0,
    competitionsCount: 1,
    competitionNames: [compShortName],
    clubsRepresented: [s.clubShortName],
  };
}

function inferPositionFromRole(role: DetailedRole): Position {
  if (role === 'GOL') return 'GK';
  if (role === 'ZAG' || role === 'LAT') return 'DF';
  if (role === 'VOL' || role === 'MEI') return 'MF';
  return 'FW';
}

function extractArchiveRowsFallback(
  arc: SeasonCompetitionArchive,
  clubsMap: Map<string, Club>
): AggregatedPlayerStatRow[] {
  if (arc.playerStats && arc.playerStats.length > 0) {
    return arc.playerStats.map((s) => mapSnapshotToRow(s, arc.shortName));
  }

  // Graceful fallback for older saves that only recorded topScorer / topAssister / bestPlayer
  const byId = new Map<string, AggregatedPlayerStatRow>();
  const ensure = (
    playerId: string,
    playerName: string,
    detailedRole: DetailedRole,
    clubId: string,
    clubName: string,
    clubShortName: string,
    matches: number,
    goals: number,
    assists: number,
    overall = 75
  ) => {
    const club = clubsMap.get(clubId);
    const existing = byId.get(playerId);
    if (existing) {
      existing.goals = Math.max(existing.goals, goals);
      existing.assists = Math.max(existing.assists, assists);
      existing.matchesPlayed = Math.max(existing.matchesPlayed, Math.max(1, matches));
      existing.goalContributions = existing.goals + existing.assists;
      existing.goalsPerMatch =
        Math.round((existing.goals / Math.max(1, existing.matchesPlayed)) * 100) / 100;
      existing.overall = Math.max(existing.overall, overall);
      return;
    }
    const played = Math.max(1, matches);
    byId.set(playerId, {
      playerId,
      playerName,
      detailedRole,
      position: inferPositionFromRole(detailedRole),
      overall,
      clubId,
      clubName,
      clubShortName,
      clubColors: club?.colors || DEFAULT_CLUB_COLORS,
      matchesPlayed: played,
      goals,
      assists,
      goalContributions: goals + assists,
      goalsPerMatch: Math.round((goals / played) * 100) / 100,
      yellowCards: 0,
      redCards: 0,
      disciplinePoints: 0,
      avgRating: 7.4,
      motmCount: 1,
      cleanSheets: 0,
      saves: 0,
      seasonsCount: 1,
      goldenBootsCount: 0,
      competitionsCount: 1,
      competitionNames: [arc.shortName],
      clubsRepresented: [clubShortName],
    });
  };

  if (arc.topScorer) {
    ensure(
      arc.topScorer.playerId,
      arc.topScorer.playerName,
      arc.topScorer.detailedRole,
      arc.topScorer.clubId,
      arc.topScorer.clubName,
      arc.topScorer.clubShortName,
      arc.topScorer.matches,
      arc.topScorer.goals,
      arc.topScorer.assists
    );
  }
  if (arc.topAssister) {
    ensure(
      arc.topAssister.playerId,
      arc.topAssister.playerName,
      arc.topAssister.detailedRole,
      arc.topAssister.clubId,
      arc.topAssister.clubName,
      arc.topAssister.clubShortName,
      arc.topAssister.matches,
      arc.topAssister.goals,
      arc.topAssister.assists
    );
  }
  if (arc.bestPlayer) {
    ensure(
      arc.bestPlayer.playerId,
      arc.bestPlayer.playerName,
      arc.bestPlayer.detailedRole,
      arc.bestPlayer.clubId,
      arc.bestPlayer.clubName,
      arc.bestPlayer.clubShortName,
      1,
      0,
      0,
      arc.bestPlayer.overall
    );
  }

  return Array.from(byId.values());
}

export function rankStatRows(
  rows: AggregatedPlayerStatRow[],
  category: CompetitionStatCategory,
  limit = 40
): AggregatedPlayerStatRow[] {
  const copy = [...rows];
  if (category === 'goals') {
    return copy
      .filter((r) => r.goals > 0)
      .sort(
        (a, b) =>
          b.goals - a.goals ||
          b.assists - a.assists ||
          a.matchesPlayed - b.matchesPlayed ||
          b.avgRating - a.avgRating
      )
      .slice(0, limit);
  }
  if (category === 'assists') {
    return copy
      .filter((r) => r.assists > 0)
      .sort(
        (a, b) =>
          b.assists - a.assists ||
          b.goals - a.goals ||
          a.matchesPlayed - b.matchesPlayed ||
          b.avgRating - a.avgRating
      )
      .slice(0, limit);
  }
  if (category === 'ga') {
    return copy
      .filter((r) => r.goalContributions > 0)
      .sort(
        (a, b) =>
          b.goalContributions - a.goalContributions ||
          b.goals - a.goals ||
          b.avgRating - a.avgRating
      )
      .slice(0, limit);
  }
  if (category === 'rating') {
    const maxGames = copy.reduce((m, r) => Math.max(m, r.matchesPlayed), 1);
    const minGames = maxGames >= 4 ? Math.max(2, Math.floor(maxGames * 0.25)) : 1;
    const pool = copy.filter((r) => r.matchesPlayed >= minGames);
    return (pool.length > 0 ? pool : copy)
      .sort(
        (a, b) =>
          b.avgRating - a.avgRating ||
          b.motmCount - a.motmCount ||
          b.goalContributions - a.goalContributions
      )
      .slice(0, limit);
  }
  if (category === 'motm') {
    return copy
      .filter((r) => r.motmCount > 0)
      .sort(
        (a, b) =>
          b.motmCount - a.motmCount ||
          b.avgRating - a.avgRating ||
          b.goalContributions - a.goalContributions
      )
      .slice(0, limit);
  }
  if (category === 'goalkeepers') {
    return copy
      .filter((r) => r.position === 'GK' || r.detailedRole === 'GOL')
      .sort(
        (a, b) =>
          b.cleanSheets - a.cleanSheets ||
          b.saves - a.saves ||
          b.avgRating - a.avgRating ||
          b.matchesPlayed - a.matchesPlayed
      )
      .slice(0, limit);
  }
  return copy
    .filter((r) => r.disciplinePoints > 0)
    .sort(
      (a, b) =>
        b.disciplinePoints - a.disciplinePoints ||
        b.redCards - a.redCards ||
        b.yellowCards - a.yellowCards
    )
    .slice(0, limit);
}

function pickSeasonPodium(entries: AggregatedPlayerStatRow[]): {
  topScorer: AggregatedPlayerStatRow | null;
  topAssister: AggregatedPlayerStatRow | null;
  bestPlayer: AggregatedPlayerStatRow | null;
  bestGoalkeeper: AggregatedPlayerStatRow | null;
} {
  return {
    topScorer: rankStatRows(entries, 'goals', 1)[0] || null,
    topAssister: rankStatRows(entries, 'assists', 1)[0] || null,
    bestPlayer: rankStatRows(entries, 'rating', 1)[0] || null,
    bestGoalkeeper: rankStatRows(entries, 'goalkeepers', 1)[0] || null,
  };
}

/**
 * Merges multiple season stat lists (either multiple seasons of ONE competition,
 * or multiple competitions across ALL seasons) into a single cumulative player leaderboard.
 */
export function mergePlayerStatRows(
  batches: Array<{
    entries: AggregatedPlayerStatRow[];
    topScorerPlayerId?: string;
    competitionName?: string;
  }>
): AggregatedPlayerStatRow[] {
  const acc = new Map<
    string,
    {
      row: AggregatedPlayerStatRow;
      ratingWeightedSum: number;
      ratingWeightTotal: number;
      compSet: Set<string>;
      clubSet: Set<string>;
    }
  >();

  for (const batch of batches) {
    for (const entry of batch.entries) {
      const isGoldenBoot =
        Boolean(batch.topScorerPlayerId) &&
        batch.topScorerPlayerId === entry.playerId &&
        entry.goals > 0;
      const existing = acc.get(entry.playerId);
      const weight = Math.max(1, entry.matchesPlayed);

      if (!existing) {
        const compSet = new Set<string>(entry.competitionNames);
        if (batch.competitionName) compSet.add(batch.competitionName);
        const clubSet = new Set<string>(entry.clubsRepresented);
        clubSet.add(entry.clubShortName);

        acc.set(entry.playerId, {
          row: {
            ...entry,
            seasonsCount: entry.seasonsCount || 1,
            goldenBootsCount: (entry.goldenBootsCount || 0) + (isGoldenBoot ? 1 : 0),
            competitionsCount: compSet.size,
            competitionNames: Array.from(compSet),
            clubsRepresented: Array.from(clubSet),
          },
          ratingWeightedSum: entry.avgRating * weight,
          ratingWeightTotal: weight,
          compSet,
          clubSet,
        });
      } else {
        const r = existing.row;
        r.matchesPlayed += entry.matchesPlayed;
        r.goals += entry.goals;
        r.assists += entry.assists;
        r.goalContributions = r.goals + r.assists;
        r.goalsPerMatch =
          Math.round((r.goals / Math.max(1, r.matchesPlayed)) * 100) / 100;
        r.yellowCards += entry.yellowCards;
        r.redCards += entry.redCards;
        r.disciplinePoints = r.yellowCards + r.redCards * 3;
        r.motmCount += entry.motmCount;
        r.cleanSheets += entry.cleanSheets;
        r.saves += entry.saves;
        r.seasonsCount += entry.seasonsCount || 1;
        r.goldenBootsCount += (entry.goldenBootsCount || 0) + (isGoldenBoot ? 1 : 0);
        if (entry.overall > r.overall) r.overall = entry.overall;
        existing.ratingWeightedSum += entry.avgRating * weight;
        existing.ratingWeightTotal += weight;
        r.avgRating =
          Math.round((existing.ratingWeightedSum / Math.max(1, existing.ratingWeightTotal)) * 100) /
          100;
        entry.competitionNames.forEach((cn) => existing.compSet.add(cn));
        if (batch.competitionName) existing.compSet.add(batch.competitionName);
        entry.clubsRepresented.forEach((cl) => existing.clubSet.add(cl));
        existing.clubSet.add(entry.clubShortName);
        r.competitionsCount = existing.compSet.size;
        r.competitionNames = Array.from(existing.compSet);
        r.clubsRepresented = Array.from(existing.clubSet);
      }
    }
  }

  return Array.from(acc.values()).map((x) => x.row);
}

export function sumCompetitionSummaries(
  summaries: CompetitionSeasonSummarySnapshot[]
): CompetitionSeasonSummarySnapshot {
  let playedMatches = 0;
  let totalMatches = 0;
  let totalGoals = 0;
  let totalAssists = 0;
  let totalYellowCards = 0;
  let totalRedCards = 0;

  for (const s of summaries) {
    playedMatches += s.playedMatches;
    totalMatches += s.totalMatches;
    totalGoals += s.totalGoals;
    totalAssists += s.totalAssists;
    totalYellowCards += s.totalYellowCards;
    totalRedCards += s.totalRedCards;
  }

  return {
    playedMatches,
    totalMatches,
    totalGoals,
    avgGoalsPerMatch:
      playedMatches > 0 ? Math.round((totalGoals / playedMatches) * 100) / 100 : 0,
    totalAssists,
    totalYellowCards,
    totalRedCards,
  };
}

function buildLiveSeasonBundle(params: {
  competitionName: string;
  competitionShortName: string;
  liveFixtures: Fixture[];
  liveStandings: Standing[];
  liveSeasonLabel: string;
  liveYear: number;
  clubs: Club[];
  clubsMap: Map<string, Club>;
  userClubId: string;
  isCup: boolean;
}): CompetitionSeasonStatsBundle | null {
  const {
    competitionShortName,
    liveFixtures,
    liveStandings,
    liveSeasonLabel,
    liveYear,
    clubs,
    clubsMap,
    userClubId,
    isCup,
  } = params;

  if (liveFixtures.length === 0 && liveStandings.length === 0) return null;

  const { entries: rawEntries, summary } = computeCompetitionPlayerStats(liveFixtures, clubs);
  const entries = rawEntries.map((e) => mapLiveEntryToRow(e, competitionShortName));
  const podium = pickSeasonPodium(entries);

  let championClub: Club | undefined;
  let runnerUpClub: Club | undefined;
  let isDecided = false;

  if (isCup) {
    const champId = resolveCupChampionId(liveFixtures);
    if (champId) {
      championClub = clubsMap.get(champId);
      isDecided = true;
    } else if (liveStandings.length > 0) {
      championClub = clubsMap.get(liveStandings[0].teamId);
      runnerUpClub = liveStandings[1] ? clubsMap.get(liveStandings[1].teamId) : undefined;
    }
  } else if (liveStandings.length > 0) {
    championClub = clubsMap.get(liveStandings[0].teamId);
    runnerUpClub = liveStandings[1] ? clubsMap.get(liveStandings[1].teamId) : undefined;
    isDecided = summary.totalMatches > 0 && summary.playedMatches >= summary.totalMatches;
  }

  return {
    seasonKey: `live_${liveSeasonLabel}`,
    seasonLabel: liveSeasonLabel,
    year: liveYear,
    isLive: true,
    isDecided,
    championClubId: championClub?.id,
    championClubName: championClub?.name,
    championClubShortName: championClub?.shortName,
    championColors: championClub?.colors,
    runnerUpClubName: runnerUpClub?.name,
    userWon: Boolean(isDecided && championClub && championClub.id === userClubId),
    summary,
    entries,
    ...podium,
  };
}

function buildArchivedSeasonBundlesForCompetition(params: {
  competitionId: string;
  archive: SeasonHistoryRecord[];
  clubsMap: Map<string, Club>;
  excludeLiveSeasonLabel?: string;
}): CompetitionSeasonStatsBundle[] {
  const { competitionId, archive, clubsMap, excludeLiveSeasonLabel } = params;
  const bundles: CompetitionSeasonStatsBundle[] = [];

  for (const seasonRec of archive) {
    if (seasonRec.isLivePreview) continue;
    if (excludeLiveSeasonLabel && seasonRec.seasonLabel === excludeLiveSeasonLabel) {
      continue;
    }
    const compArc = seasonRec.competitions.find((c) => c.competitionId === competitionId);
    if (!compArc) continue;

    const entries = extractArchiveRowsFallback(compArc, clubsMap);
    const podium = pickSeasonPodium(entries);
    const fallbackPlayed = entries.reduce((m, e) => Math.max(m, e.matchesPlayed), 0);
    const fallbackGoals = entries.reduce((sum, e) => sum + e.goals, 0);
    const summary: CompetitionSeasonSummarySnapshot = compArc.summary || {
      playedMatches: fallbackPlayed,
      totalMatches: fallbackPlayed,
      totalGoals: fallbackGoals,
      avgGoalsPerMatch: 0,
      totalAssists: entries.reduce((sum, e) => sum + e.assists, 0),
      totalYellowCards: entries.reduce((sum, e) => sum + e.yellowCards, 0),
      totalRedCards: entries.reduce((sum, e) => sum + e.redCards, 0),
    };

    bundles.push({
      seasonKey: `arc_${seasonRec.seasonLabel}`,
      seasonLabel: seasonRec.seasonLabel,
      year: seasonRec.year,
      isLive: false,
      isDecided: compArc.isDecided,
      championClubId: compArc.championClubId,
      championClubName: compArc.championClubName,
      championClubShortName: compArc.championClubShortName,
      championColors: compArc.championColors,
      runnerUpClubName: compArc.runnerUpClubName,
      userWon: compArc.userWon,
      summary,
      entries,
      clubStats: compArc.clubStats,
      records: compArc.records,
      ...podium,
    });
  }

  return bundles.sort((a, b) => b.year - a.year);
}

/**
 * Builds complete multi-season + all-time stats for a SINGLE competition.
 * Used both inside CompetitionStatsHubView and directly inside StandingsView's Estatísticas tab.
 */
export function buildSingleCompetitionMultiSeasonStats(params: {
  competitionId: string;
  competitionName: string;
  competitionShortName: string;
  liveFixtures: Fixture[];
  liveStandings: Standing[];
  liveSeasonLabel: string;
  liveYear: number;
  isCup: boolean;
  clubs: Club[];
  userClubId: string;
  seasonHistoryArchive: SeasonHistoryRecord[];
}): {
  seasons: CompetitionSeasonStatsBundle[];
  allTimeEntries: AggregatedPlayerStatRow[];
  allTimeSummary: CompetitionSeasonSummarySnapshot;
  allTimeTopScorer: AggregatedPlayerStatRow | null;
  allTimeTopAssister: AggregatedPlayerStatRow | null;
  allTimeBestPlayer: AggregatedPlayerStatRow | null;
  allTimeBestGoalkeeper: AggregatedPlayerStatRow | null;
} {
  const {
    competitionId,
    competitionName,
    competitionShortName,
    liveFixtures,
    liveStandings,
    liveSeasonLabel,
    liveYear,
    isCup,
    clubs,
    userClubId,
    seasonHistoryArchive,
  } = params;

  const clubsMap = new Map<string, Club>(clubs.map((c) => [c.id, c]));

  const liveBundle = buildLiveSeasonBundle({
    competitionName,
    competitionShortName,
    liveFixtures,
    liveStandings,
    liveSeasonLabel,
    liveYear,
    clubs,
    clubsMap,
    userClubId,
    isCup,
  });

  const archivedBundles = buildArchivedSeasonBundlesForCompetition({
    competitionId,
    archive: seasonHistoryArchive,
    clubsMap,
    excludeLiveSeasonLabel: liveBundle ? liveSeasonLabel : undefined,
  });

  const seasons: CompetitionSeasonStatsBundle[] = [
    ...(liveBundle ? [liveBundle] : []),
    ...archivedBundles,
  ];

  const allTimeEntries = mergePlayerStatRows(
    seasons.map((s) => ({
      entries: s.entries,
      topScorerPlayerId: s.topScorer?.playerId,
      competitionName: competitionShortName,
    }))
  );

  const allTimeSummary =
    seasons.length > 0 ? sumCompetitionSummaries(seasons.map((s) => s.summary)) : EMPTY_SUMMARY;

  const allTimePodium = pickSeasonPodium(allTimeEntries);

  return {
    seasons,
    allTimeEntries,
    allTimeSummary,
    allTimeTopScorer: allTimePodium.topScorer,
    allTimeTopAssister: allTimePodium.topAssister,
    allTimeBestPlayer: allTimePodium.bestPlayer,
    allTimeBestGoalkeeper: allTimePodium.bestGoalkeeper,
  };
}

/**
 * Builds the complete dataset for ALL competitions in the game across ALL seasons (live + archived).
 */
export function buildAllCompetitionsStatsDataset(
  state: GameSave,
  clubs: Club[]
): AllCompetitionsOverviewDataset {
  const catalog = buildAllCompetitionsCatalog(state);
  const archive = state.seasonHistoryArchive || [];
  const byCompetitionId = new Map<string, CompetitionFullStatsData>();
  const seasonLabelMap = new Map<string, { key: string; label: string; year: number; isLive: boolean }>();

  for (const item of catalog) {
    const compStats = buildSingleCompetitionMultiSeasonStats({
      competitionId: item.id,
      competitionName: item.name,
      competitionShortName: item.shortName,
      liveFixtures: item.liveFixtures,
      liveStandings: item.liveStandings,
      liveSeasonLabel: item.liveSeasonLabel,
      liveYear: item.liveYear,
      isCup: item.kind === 'COPA' || item.kind === 'CONTINENTAL' || item.kind === 'ESTADUAL',
      clubs,
      userClubId: state.userClubId,
      seasonHistoryArchive: archive,
    });

    byCompetitionId.set(item.id, {
      item,
      ...compStats,
    });

    for (const s of compStats.seasons) {
      const existing = seasonLabelMap.get(s.seasonLabel);
      if (!existing || (s.isLive && !existing.isLive)) {
        seasonLabelMap.set(s.seasonLabel, {
          key: s.seasonLabel,
          label: s.seasonLabel,
          year: s.year,
          isLive: s.isLive,
        });
      }
    }
  }

  const availableSeasons = Array.from(seasonLabelMap.values()).sort((a, b) => {
    if (b.year !== a.year) return b.year - a.year;
    if (a.isLive !== b.isLive) return a.isLive ? -1 : 1;
    return b.label.localeCompare(a.label);
  });

  return {
    catalog,
    byCompetitionId,
    availableSeasons,
  };
}
