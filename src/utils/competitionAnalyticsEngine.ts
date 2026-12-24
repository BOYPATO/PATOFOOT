import {
  Club,
  CompetitionSeasonBiggestWinSnapshot,
  CompetitionSeasonClubStatSnapshot,
  CompetitionSeasonRecordsSnapshot,
  DetailedRole,
  Fixture,
  Position,
} from '../types/game';
import type {
  AggregatedPlayerStatRow,
  AllCompetitionsOverviewDataset,
  CompetitionFullStatsData,
} from './competitionStatsEngine';
import { resolveFixtureStatEvents } from './statsCentralEngine';

const DEFAULT_CLUB_COLORS = {
  primary: '#1e293b',
  secondary: '#0f172a',
  text: '#f8fafc',
};

// ============================================================================
// 1. GOLDEN BOOT (CHUTEIRA DE OURO) WEIGHTED BY LEAGUE/DIVISION PRESTIGE
// ============================================================================

export type GoldenBootScope = 'WORLD' | 'EUROPE' | 'SOUTH_AMERICA' | 'BRASIL';

export interface GoldenBootWeightInfo {
  multiplier: number;
  tierLabel: string;
  tierRank: 1 | 2 | 3 | 4;
}

const TIER1_ELITE_IDS = new Set<string>([
  'eng_premier',
  'esp_laliga',
  'ita_serie_a',
  'ger_bundesliga',
  'fra_ligue1',
  'serie_a',
  'liga_arg',
  'champions_league',
  'libertadores',
  'super_mundial_clubes',
  'intercontinental',
  'copa_internacional',
]);

const TIER2_STRONG_IDS = new Set<string>([
  'por_primeira',
  'ned_eredivisie',
  'bel_pro_league',
  'ukr_premier',
  'cze_chance_liga',
  'aut_bundesliga',
  'pol_ekstraklasa',
  'srb_superliga',
  'tur_super_lig',
  'sco_premiership',
  'rus_premier',
  'eng_championship',
  'eu_special_1',
  'liga_col',
  'liga_uru',
  'liga_chi',
  'liga_equ',
  'liga_par',
  'mex_ligamx',
  'usa_mls',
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
  'serie_b',
  'europa_league',
  'sulamericana',
  'concacaf_champions',
  'afc_champions',
  'afc_champions_2',
  'caf_champions',
  'caf_confederation',
  'ofc_champions',
  'leagues_cup',
  'copa_brasil',
  'eng_fa_cup',
  'eng_efl_cup',
  'esp_copa_del_rey',
  'ita_coppa_italia',
  'ger_dfb_pokal',
  'fra_coupe_de_france',
  'sa_copa_argentina',
  'supercopa_brasil',
  'recopa_sulamericana',
  'uefa_supercup',
  'eng_community_shield',
]);

const TIER3_MID_IDS = new Set<string>([
  'conference_league',
  'copa_nordeste',
  'copa_verde',
  'liga_per',
  'liga_bol',
  'liga_ven',
  'esp_laliga2',
  'ita_serie_b',
  'ger_bundesliga2',
  'fra_ligue2',
  'por_liga2',
  'ned_eerste',
  'bel_challenger_pro',
  'eu_special_2',
  'sui_super_league',
  'gre_super_league',
  'den_superliga',
  'nor_eliteserien',
  'swe_allsvenskan',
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
  'can_cpl',
  'crc_primera',
  'jam_premier',
  'hon_liga',
  'pan_lpf',
  'slv_primera',
  'gua_liga',
  'concacaf_especial',
  'eu_nor_1',
  'eu_swe_1',
  'eu_ukr_1',
  'eu_srb_1',
  'wl_can_1',
  'wl_aus_1',
  'wl_egy_1',
  'wl_mar_1',
  'wl_rsa_1',
  'wl_chn_1',
  'wl_qat_1',
  'wl_uae_1',
  'estadual_paulistao',
  'estadual_carioca',
  'estadual_mineiro',
  'estadual_gaucho',
]);

export function getCompetitionGoldenBootWeight(compId: string): GoldenBootWeightInfo {
  if (TIER1_ELITE_IDS.has(compId)) {
    return { multiplier: 2.0, tierLabel: 'Elite (×2.0)', tierRank: 1 };
  }
  if (TIER2_STRONG_IDS.has(compId)) {
    return { multiplier: 1.6, tierLabel: '1ª Linha (×1.6)', tierRank: 2 };
  }
  if (compId === 'serie_c') {
    return { multiplier: 1.0, tierLabel: '3ª Divisão (×1.0)', tierRank: 4 };
  }
  if (compId === 'serie_d') {
    return { multiplier: 0.75, tierLabel: '4ª Divisão (×0.75)', tierRank: 4 };
  }
  if (TIER3_MID_IDS.has(compId) || compId.endsWith('_cup')) {
    return { multiplier: 1.3, tierLabel: 'Intermediária (×1.3)', tierRank: 3 };
  }
  if (compId.startsWith('estadual_')) {
    return { multiplier: 0.9, tierLabel: 'Estadual (×0.9)', tierRank: 4 };
  }
  if (compId.endsWith('_3') || compId.endsWith('_4')) {
    return { multiplier: 0.85, tierLabel: 'Acesso (×0.85)', tierRank: 4 };
  }
  if (compId.endsWith('_2')) {
    return { multiplier: 1.2, tierLabel: '2ª Divisão (×1.2)', tierRank: 3 };
  }
  return { multiplier: 1.25, tierLabel: 'Oficial (×1.25)', tierRank: 3 };
}

export interface GoldenBootContributionItem {
  compId: string;
  compName: string;
  shortName: string;
  flag: string;
  goals: number;
  matches: number;
  multiplier: number;
  points: number;
}

export interface GoldenBootEntry {
  playerId: string;
  playerName: string;
  detailedRole: DetailedRole;
  position: Position;
  overall: number;
  clubId: string;
  clubName: string;
  clubShortName: string;
  clubColors: { primary: string; secondary: string; text: string };
  rawGoals: number;
  assists: number;
  matchesPlayed: number;
  weightedPoints: number;
  effectiveMultiplier: number;
  avgRating: number;
  motmCount: number;
  primaryCompName: string;
  primaryCompFlag: string;
  primaryTierLabel: string;
  primaryTierRank: 1 | 2 | 3 | 4;
  breakdown: GoldenBootContributionItem[];
  seasonsCount: number;
}

export function computeGoldenBootRankings(
  dataset: AllCompetitionsOverviewDataset,
  scope: GoldenBootScope,
  seasonScope: string, // 'ALL_TIME' | 'LIVE' | seasonLabel
  includeCupsAndContinentals: boolean
): GoldenBootEntry[] {
  const playerMap = new Map<
    string,
    {
      playerId: string;
      playerName: string;
      detailedRole: DetailedRole;
      position: Position;
      overall: number;
      clubId: string;
      clubName: string;
      clubShortName: string;
      clubColors: { primary: string; secondary: string; text: string };
      rawGoals: number;
      assists: number;
      matchesPlayed: number;
      weightedPoints: number;
      weightedRatingSum: number;
      ratingWeight: number;
      motmCount: number;
      seasonsSet: Set<string>;
      compMap: Map<string, GoldenBootContributionItem>;
    }
  >();

  for (const item of dataset.catalog) {
    // Scope filtering
    if (scope === 'EUROPE') {
      const isEuroComp =
        item.continent === 'EUROPA' ||
        (includeCupsAndContinentals &&
          (item.id === 'champions_league' ||
            item.id === 'europa_league' ||
            item.id === 'conference_league' ||
            item.id === 'uefa_supercup'));
      if (!isEuroComp) continue;
      if (!includeCupsAndContinentals && item.kind !== 'LIGA') continue;
    } else if (scope === 'SOUTH_AMERICA') {
      const isSaComp =
        item.continent === 'BRASIL' ||
        item.continent === 'SULAMERICA' ||
        (includeCupsAndContinentals &&
          (item.id === 'libertadores' ||
            item.id === 'sulamericana' ||
            item.id === 'recopa'));
      if (!isSaComp) continue;
      if (!includeCupsAndContinentals && item.kind !== 'LIGA') continue;
    } else if (scope === 'BRASIL') {
      if (item.continent !== 'BRASIL') continue;
      if (!includeCupsAndContinentals && item.kind !== 'LIGA') continue;
    } else {
      // WORLD
      if (!includeCupsAndContinentals && item.kind !== 'LIGA') continue;
    }

    const compData = dataset.byCompetitionId.get(item.id);
    if (!compData) continue;

    const weight = getCompetitionGoldenBootWeight(item.id);
    const matchingSeasons =
      seasonScope === 'ALL_TIME'
        ? compData.seasons
        : seasonScope === 'LIVE'
        ? compData.seasons.filter((s) => s.isLive)
        : compData.seasons.filter((s) => s.seasonLabel === seasonScope);

    for (const season of matchingSeasons) {
      for (const row of season.entries) {
        if (row.goals <= 0) continue;
        const pts = Number((row.goals * weight.multiplier).toFixed(2));
        let acc = playerMap.get(row.playerId);
        if (!acc) {
          acc = {
            playerId: row.playerId,
            playerName: row.playerName,
            detailedRole: row.detailedRole,
            position: row.position,
            overall: row.overall,
            clubId: row.clubId,
            clubName: row.clubName,
            clubShortName: row.clubShortName,
            clubColors: row.clubColors,
            rawGoals: 0,
            assists: 0,
            matchesPlayed: 0,
            weightedPoints: 0,
            weightedRatingSum: 0,
            ratingWeight: 0,
            motmCount: 0,
            seasonsSet: new Set<string>(),
            compMap: new Map(),
          };
          playerMap.set(row.playerId, acc);
        } else {
          if (row.overall > acc.overall) acc.overall = row.overall;
        }

        acc.rawGoals += row.goals;
        acc.assists += row.assists;
        acc.matchesPlayed += row.matchesPlayed;
        acc.weightedPoints += pts;
        const rw = Math.max(1, row.matchesPlayed);
        acc.weightedRatingSum += row.avgRating * rw;
        acc.ratingWeight += rw;
        acc.motmCount += row.motmCount;
        acc.seasonsSet.add(season.seasonLabel);

        const existingComp = acc.compMap.get(item.id);
        if (!existingComp) {
          acc.compMap.set(item.id, {
            compId: item.id,
            compName: item.name,
            shortName: item.shortName,
            flag: item.flag,
            goals: row.goals,
            matches: row.matchesPlayed,
            multiplier: weight.multiplier,
            points: pts,
          });
        } else {
          existingComp.goals += row.goals;
          existingComp.matches += row.matchesPlayed;
          existingComp.points = Number((existingComp.points + pts).toFixed(2));
        }
      }
    }
  }

  const results: GoldenBootEntry[] = [];
  for (const acc of playerMap.values()) {
    const breakdown = Array.from(acc.compMap.values()).sort(
      (a, b) => b.points - a.points || b.goals - a.goals
    );
    const primary = breakdown[0];
    const primaryWeight = primary
      ? getCompetitionGoldenBootWeight(primary.compId)
      : { multiplier: 1.0, tierLabel: 'Oficial (×1.0)', tierRank: 3 as const };

    results.push({
      playerId: acc.playerId,
      playerName: acc.playerName,
      detailedRole: acc.detailedRole,
      position: acc.position,
      overall: acc.overall,
      clubId: acc.clubId,
      clubName: acc.clubName,
      clubShortName: acc.clubShortName,
      clubColors: acc.clubColors,
      rawGoals: acc.rawGoals,
      assists: acc.assists,
      matchesPlayed: acc.matchesPlayed,
      weightedPoints: Number(acc.weightedPoints.toFixed(1)),
      effectiveMultiplier:
        acc.rawGoals > 0 ? Number((acc.weightedPoints / acc.rawGoals).toFixed(2)) : 1,
      avgRating:
        acc.ratingWeight > 0 ? Number((acc.weightedRatingSum / acc.ratingWeight).toFixed(2)) : 6.5,
      motmCount: acc.motmCount,
      primaryCompName: primary?.shortName || primary?.compName || '—',
      primaryCompFlag: primary?.flag || '⚽',
      primaryTierLabel: primaryWeight.tierLabel,
      primaryTierRank: primaryWeight.tierRank,
      breakdown,
      seasonsCount: acc.seasonsSet.size,
    });
  }

  results.sort((a, b) => {
    if (b.weightedPoints !== a.weightedPoints) return b.weightedPoints - a.weightedPoints;
    if (b.rawGoals !== a.rawGoals) return b.rawGoals - a.rawGoals;
    if (a.matchesPlayed !== b.matchesPlayed) return a.matchesPlayed - b.matchesPlayed;
    return b.avgRating - a.avgRating;
  });

  return results;
}

// ============================================================================
// 2. CLUB PERFORMANCE STATS PER COMPETITION (LIVE + ARCHIVED)
// ============================================================================

export type ClubStatSortKey =
  | 'points'
  | 'attack'
  | 'defense'
  | 'efficiency'
  | 'home'
  | 'away'
  | 'unbeaten'
  | 'cleanSheets';

export interface CompetitionClubAnalyticsRow extends CompetitionSeasonClubStatSnapshot {
  clubColors: { primary: string; secondary: string; text: string };
  goalDiff: number;
  efficiencyPct: number;
  goalsPerMatch: number;
  concededPerMatch: number;
  currentUnbeatenStreak: number;
  recentForm: Array<'W' | 'D' | 'L'>;
  seasonsCount: number;
}

export function computeClubStatsAndRecordsFromFixtures(
  fixtures: Fixture[],
  clubs: Club[]
): {
  clubStats: CompetitionClubAnalyticsRow[];
  clubSnapshots: CompetitionSeasonClubStatSnapshot[];
  records: CompetitionSeasonRecordsSnapshot;
} {
  const clubLookup = new Map<string, Club>();
  for (const c of clubs) clubLookup.set(c.id, c);

  const playedFixtures = fixtures
    .filter((f) => f.played && f.homeScore !== null && f.awayScore !== null)
    .sort((a, b) => {
      if (a.round !== b.round) return a.round - b.round;
      if (a.date && b.date) return a.date.localeCompare(b.date);
      return a.id.localeCompare(b.id);
    });

  interface MutableClubAcc {
    clubId: string;
    clubName: string;
    clubShortName: string;
    clubColors: { primary: string; secondary: string; text: string };
    played: number;
    wins: number;
    draws: number;
    losses: number;
    points: number;
    goalsFor: number;
    goalsAgainst: number;
    cleanSheets: number;
    homePlayed: number;
    homeWins: number;
    homeDraws: number;
    homeLosses: number;
    homePoints: number;
    awayPlayed: number;
    awayWins: number;
    awayDraws: number;
    awayLosses: number;
    awayPoints: number;
    curWinStreak: number;
    longestWinStreak: number;
    curUnbeatenStreak: number;
    longestUnbeatenStreak: number;
    recentForm: Array<'W' | 'D' | 'L'>;
  }

  const accMap = new Map<string, MutableClubAcc>();

  const ensureAcc = (clubId: string): MutableClubAcc => {
    let acc = accMap.get(clubId);
    if (!acc) {
      const c = clubLookup.get(clubId);
      acc = {
        clubId,
        clubName: c?.name || clubId,
        clubShortName: c?.shortName || clubId.slice(0, 4).toUpperCase(),
        clubColors: c?.colors || DEFAULT_CLUB_COLORS,
        played: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        points: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        cleanSheets: 0,
        homePlayed: 0,
        homeWins: 0,
        homeDraws: 0,
        homeLosses: 0,
        homePoints: 0,
        awayPlayed: 0,
        awayWins: 0,
        awayDraws: 0,
        awayLosses: 0,
        awayPoints: 0,
        curWinStreak: 0,
        longestWinStreak: 0,
        curUnbeatenStreak: 0,
        longestUnbeatenStreak: 0,
        recentForm: [],
      };
      accMap.set(clubId, acc);
    }
    return acc;
  };

  let biggestWin: CompetitionSeasonBiggestWinSnapshot | undefined;

  for (const fix of playedFixtures) {
    const hs = fix.homeScore ?? 0;
    const as = fix.awayScore ?? 0;
    const home = ensureAcc(fix.homeTeamId);
    const away = ensureAcc(fix.awayTeamId);

    home.played += 1;
    away.played += 1;
    home.homePlayed += 1;
    away.awayPlayed += 1;
    home.goalsFor += hs;
    home.goalsAgainst += as;
    away.goalsFor += as;
    away.goalsAgainst += hs;
    if (as === 0) home.cleanSheets += 1;
    if (hs === 0) away.cleanSheets += 1;

    if (hs > as) {
      home.wins += 1;
      home.homeWins += 1;
      home.points += 3;
      home.homePoints += 3;
      home.curWinStreak += 1;
      home.curUnbeatenStreak += 1;
      home.longestWinStreak = Math.max(home.longestWinStreak, home.curWinStreak);
      home.longestUnbeatenStreak = Math.max(home.longestUnbeatenStreak, home.curUnbeatenStreak);
      home.recentForm.push('W');

      away.losses += 1;
      away.awayLosses += 1;
      away.curWinStreak = 0;
      away.curUnbeatenStreak = 0;
      away.recentForm.push('L');

      const margin = hs - as;
      if (
        !biggestWin ||
        margin > biggestWin.margin ||
        (margin === biggestWin.margin && hs > biggestWin.winnerScore)
      ) {
        biggestWin = {
          winnerClubId: home.clubId,
          winnerClubName: home.clubName,
          winnerShortName: home.clubShortName,
          winnerColors: home.clubColors,
          loserClubId: away.clubId,
          loserClubName: away.clubName,
          loserShortName: away.clubShortName,
          winnerScore: hs,
          loserScore: as,
          margin,
          isHomeWin: true,
          round: fix.round,
          phaseLabel: fix.cupPhase,
        };
      }
    } else if (as > hs) {
      away.wins += 1;
      away.awayWins += 1;
      away.points += 3;
      away.awayPoints += 3;
      away.curWinStreak += 1;
      away.curUnbeatenStreak += 1;
      away.longestWinStreak = Math.max(away.longestWinStreak, away.curWinStreak);
      away.longestUnbeatenStreak = Math.max(away.longestUnbeatenStreak, away.curUnbeatenStreak);
      away.recentForm.push('W');

      home.losses += 1;
      home.homeLosses += 1;
      home.curWinStreak = 0;
      home.curUnbeatenStreak = 0;
      home.recentForm.push('L');

      const margin = as - hs;
      if (
        !biggestWin ||
        margin > biggestWin.margin ||
        (margin === biggestWin.margin && as > biggestWin.winnerScore)
      ) {
        biggestWin = {
          winnerClubId: away.clubId,
          winnerClubName: away.clubName,
          winnerShortName: away.clubShortName,
          winnerColors: away.clubColors,
          loserClubId: home.clubId,
          loserClubName: home.clubName,
          loserShortName: home.clubShortName,
          winnerScore: as,
          loserScore: hs,
          margin,
          isHomeWin: false,
          round: fix.round,
          phaseLabel: fix.cupPhase,
        };
      }
    } else {
      home.draws += 1;
      home.homeDraws += 1;
      home.points += 1;
      home.homePoints += 1;
      home.curWinStreak = 0;
      home.curUnbeatenStreak += 1;
      home.longestUnbeatenStreak = Math.max(home.longestUnbeatenStreak, home.curUnbeatenStreak);
      home.recentForm.push('D');

      away.draws += 1;
      away.awayDraws += 1;
      away.points += 1;
      away.awayPoints += 1;
      away.curWinStreak = 0;
      away.curUnbeatenStreak += 1;
      away.longestUnbeatenStreak = Math.max(away.longestUnbeatenStreak, away.curUnbeatenStreak);
      away.recentForm.push('D');
    }
  }

  const clubStats: CompetitionClubAnalyticsRow[] = [];
  const clubSnapshots: CompetitionSeasonClubStatSnapshot[] = [];

  for (const acc of accMap.values()) {
    const goalDiff = acc.goalsFor - acc.goalsAgainst;
    const efficiencyPct = acc.played > 0 ? Number(((acc.points / (acc.played * 3)) * 100).toFixed(1)) : 0;
    const goalsPerMatch = acc.played > 0 ? Number((acc.goalsFor / acc.played).toFixed(2)) : 0;
    const concededPerMatch = acc.played > 0 ? Number((acc.goalsAgainst / acc.played).toFixed(2)) : 0;

    const snap: CompetitionSeasonClubStatSnapshot = {
      clubId: acc.clubId,
      clubName: acc.clubName,
      clubShortName: acc.clubShortName,
      clubColors: acc.clubColors,
      played: acc.played,
      wins: acc.wins,
      draws: acc.draws,
      losses: acc.losses,
      points: acc.points,
      goalsFor: acc.goalsFor,
      goalsAgainst: acc.goalsAgainst,
      cleanSheets: acc.cleanSheets,
      homePlayed: acc.homePlayed,
      homeWins: acc.homeWins,
      homeDraws: acc.homeDraws,
      homeLosses: acc.homeLosses,
      homePoints: acc.homePoints,
      awayPlayed: acc.awayPlayed,
      awayWins: acc.awayWins,
      awayDraws: acc.awayDraws,
      awayLosses: acc.awayLosses,
      awayPoints: acc.awayPoints,
      longestWinStreak: acc.longestWinStreak,
      longestUnbeatenStreak: acc.longestUnbeatenStreak,
    };
    clubSnapshots.push(snap);
    clubStats.push({
      ...snap,
      clubColors: acc.clubColors,
      goalDiff,
      efficiencyPct,
      goalsPerMatch,
      concededPerMatch,
      currentUnbeatenStreak: acc.curUnbeatenStreak,
      recentForm: acc.recentForm.slice(-5),
      seasonsCount: 1,
    });
  }

  clubStats.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.wins !== a.wins) return b.wins - a.wins;
    if (b.goalDiff !== a.goalDiff) return b.goalDiff - a.goalDiff;
    return b.goalsFor - a.goalsFor;
  });

  // Compute records snapshot
  const records: CompetitionSeasonRecordsSnapshot = {};
  if (biggestWin) records.biggestWin = biggestWin;

  const minMatchesForDefense = clubStats.length > 0 ? Math.max(1, Math.floor(Math.max(...clubStats.map((c) => c.played)) * 0.5)) : 1;

  const bestPoints = clubStats[0];
  if (bestPoints && bestPoints.played > 0) {
    records.bestPointsCampaign = {
      clubId: bestPoints.clubId,
      clubName: bestPoints.clubName,
      clubShortName: bestPoints.clubShortName,
      clubColors: bestPoints.clubColors,
      points: bestPoints.points,
      played: bestPoints.played,
      wins: bestPoints.wins,
      draws: bestPoints.draws,
      losses: bestPoints.losses,
      goalsFor: bestPoints.goalsFor,
      goalsAgainst: bestPoints.goalsAgainst,
    };
  }

  const bestAttack = [...clubStats].sort(
    (a, b) => b.goalsFor - a.goalsFor || b.goalsPerMatch - a.goalsPerMatch
  )[0];
  if (bestAttack && bestAttack.goalsFor > 0) {
    records.bestAttack = {
      clubId: bestAttack.clubId,
      clubName: bestAttack.clubName,
      clubShortName: bestAttack.clubShortName,
      clubColors: bestAttack.clubColors,
      goalsFor: bestAttack.goalsFor,
      played: bestAttack.played,
    };
  }

  const bestDefense = [...clubStats]
    .filter((c) => c.played >= minMatchesForDefense)
    .sort(
      (a, b) =>
        a.concededPerMatch - b.concededPerMatch ||
        a.goalsAgainst - b.goalsAgainst ||
        b.cleanSheets - a.cleanSheets
    )[0];
  if (bestDefense) {
    records.bestDefense = {
      clubId: bestDefense.clubId,
      clubName: bestDefense.clubName,
      clubShortName: bestDefense.clubShortName,
      clubColors: bestDefense.clubColors,
      goalsAgainst: bestDefense.goalsAgainst,
      played: bestDefense.played,
      cleanSheets: bestDefense.cleanSheets,
    };
  }

  const bestWinStreak = [...clubStats].sort((a, b) => b.longestWinStreak - a.longestWinStreak)[0];
  if (bestWinStreak && bestWinStreak.longestWinStreak >= 2) {
    records.longestWinStreak = {
      clubId: bestWinStreak.clubId,
      clubName: bestWinStreak.clubName,
      clubShortName: bestWinStreak.clubShortName,
      clubColors: bestWinStreak.clubColors,
      streak: bestWinStreak.longestWinStreak,
    };
  }

  const bestUnbeaten = [...clubStats].sort(
    (a, b) => b.longestUnbeatenStreak - a.longestUnbeatenStreak
  )[0];
  if (bestUnbeaten && bestUnbeaten.longestUnbeatenStreak >= 2) {
    records.longestUnbeatenStreak = {
      clubId: bestUnbeaten.clubId,
      clubName: bestUnbeaten.clubName,
      clubShortName: bestUnbeaten.clubShortName,
      clubColors: bestUnbeaten.clubColors,
      streak: bestUnbeaten.longestUnbeatenStreak,
    };
  }

  return { clubStats, clubSnapshots, records };
}

export function buildCompetitionClubStats(
  compData: CompetitionFullStatsData,
  clubs: Club[],
  seasonScope: string, // 'ALL_TIME' | seasonKey
  sortKey: ClubStatSortKey
): CompetitionClubAnalyticsRow[] {
  const clubLookup = new Map<string, Club>();
  for (const c of clubs) clubLookup.set(c.id, c);

  const seasonsToUse =
    seasonScope === 'ALL_TIME'
      ? compData.seasons
      : compData.seasons.filter((s) => s.seasonKey === seasonScope);

  const merged = new Map<string, CompetitionClubAnalyticsRow>();

  for (const season of seasonsToUse) {
    let rows: CompetitionClubAnalyticsRow[] = [];
    if (season.isLive) {
      rows = computeClubStatsAndRecordsFromFixtures(compData.item.liveFixtures, clubs).clubStats;
    } else if (season.clubStats && season.clubStats.length > 0) {
      rows = season.clubStats.map((s) => {
        const liveClub = clubLookup.get(s.clubId);
        const goalDiff = s.goalsFor - s.goalsAgainst;
        return {
          ...s,
          clubColors: liveClub?.colors || s.clubColors || DEFAULT_CLUB_COLORS,
          goalDiff,
          efficiencyPct: s.played > 0 ? Number(((s.points / (s.played * 3)) * 100).toFixed(1)) : 0,
          goalsPerMatch: s.played > 0 ? Number((s.goalsFor / s.played).toFixed(2)) : 0,
          concededPerMatch: s.played > 0 ? Number((s.goalsAgainst / s.played).toFixed(2)) : 0,
          currentUnbeatenStreak: 0,
          recentForm: [],
          seasonsCount: 1,
        };
      });
    }

    for (const r of rows) {
      const existing = merged.get(r.clubId);
      if (!existing) {
        merged.set(r.clubId, { ...r, recentForm: [...r.recentForm] });
      } else {
        existing.played += r.played;
        existing.wins += r.wins;
        existing.draws += r.draws;
        existing.losses += r.losses;
        existing.points += r.points;
        existing.goalsFor += r.goalsFor;
        existing.goalsAgainst += r.goalsAgainst;
        existing.cleanSheets += r.cleanSheets;
        existing.homePlayed += r.homePlayed;
        existing.homeWins += r.homeWins;
        existing.homeDraws += r.homeDraws;
        existing.homeLosses += r.homeLosses;
        existing.homePoints += r.homePoints;
        existing.awayPlayed += r.awayPlayed;
        existing.awayWins += r.awayWins;
        existing.awayDraws += r.awayDraws;
        existing.awayLosses += r.awayLosses;
        existing.awayPoints += r.awayPoints;
        existing.longestWinStreak = Math.max(existing.longestWinStreak, r.longestWinStreak);
        existing.longestUnbeatenStreak = Math.max(
          existing.longestUnbeatenStreak,
          r.longestUnbeatenStreak
        );
        existing.seasonsCount += 1;
        if (season.isLive) {
          existing.currentUnbeatenStreak = r.currentUnbeatenStreak;
          existing.recentForm = [...r.recentForm];
        }
        existing.goalDiff = existing.goalsFor - existing.goalsAgainst;
        existing.efficiencyPct =
          existing.played > 0
            ? Number(((existing.points / (existing.played * 3)) * 100).toFixed(1))
            : 0;
        existing.goalsPerMatch =
          existing.played > 0 ? Number((existing.goalsFor / existing.played).toFixed(2)) : 0;
        existing.concededPerMatch =
          existing.played > 0 ? Number((existing.goalsAgainst / existing.played).toFixed(2)) : 0;
      }
    }
  }

  const list = Array.from(merged.values());
  list.sort((a, b) => {
    switch (sortKey) {
      case 'attack':
        return b.goalsFor - a.goalsFor || b.goalsPerMatch - a.goalsPerMatch || b.points - a.points;
      case 'defense':
        return (
          a.concededPerMatch - b.concededPerMatch ||
          a.goalsAgainst - b.goalsAgainst ||
          b.cleanSheets - a.cleanSheets
        );
      case 'efficiency':
        return b.efficiencyPct - a.efficiencyPct || b.points - a.points || b.goalDiff - a.goalDiff;
      case 'home':
        return b.homePoints - a.homePoints || b.homeWins - a.homeWins || b.points - a.points;
      case 'away':
        return b.awayPoints - a.awayPoints || b.awayWins - a.awayWins || b.points - a.points;
      case 'unbeaten':
        return (
          b.longestUnbeatenStreak - a.longestUnbeatenStreak ||
          b.longestWinStreak - a.longestWinStreak ||
          b.points - a.points
        );
      case 'cleanSheets':
        return (
          b.cleanSheets - a.cleanSheets ||
          a.concededPerMatch - b.concededPerMatch ||
          b.points - a.points
        );
      case 'points':
      default:
        return b.points - a.points || b.wins - a.wins || b.goalDiff - a.goalDiff || b.goalsFor - a.goalsFor;
    }
  });

  return list;
}

// ============================================================================
// 3. COMPETITION BOOK OF RECORDS (LIVRO DE RECORDES DO CAMPEONATO)
// ============================================================================

export interface CompetitionRecordCard {
  id: string;
  category: 'INDIVIDUAL' | 'CLUBE' | 'PARTIDA';
  title: string;
  holderName: string;
  holderSubLabel: string;
  valueLabel: string;
  seasonLabel: string;
  clubId?: string;
  playerId?: string;
  clubColors?: { primary: string; secondary: string; text: string };
}

export interface CompetitionTitleHolderEntry {
  clubId?: string;
  clubName: string;
  clubShortName: string;
  clubColors: { primary: string; secondary: string; text: string };
  titles: number;
  runnerUps: number;
  seasonsWon: string[];
  isUserClub: boolean;
}

export interface CompetitionRecordsBook {
  records: CompetitionRecordCard[];
  titleHolders: CompetitionTitleHolderEntry[];
  editionsTracked: number;
  totalHistoricalGoals: number;
  totalHistoricalMatches: number;
}

export function buildCompetitionRecordsBook(
  compData: CompetitionFullStatsData,
  clubs: Club[],
  userClubId: string
): CompetitionRecordsBook {
  const records: CompetitionRecordCard[] = [];
  const clubLookup = new Map<string, Club>();
  for (const c of clubs) clubLookup.set(c.id, c);

  // Track best single-season individual performances
  let bestSingleSeasonScorer: {
    row: AggregatedPlayerStatRow;
    seasonLabel: string;
  } | null = null;
  let bestSingleSeasonAssister: {
    row: AggregatedPlayerStatRow;
    seasonLabel: string;
  } | null = null;
  let bestSingleSeasonRating: {
    row: AggregatedPlayerStatRow;
    seasonLabel: string;
  } | null = null;

  // Track best club/match records across LIVE + archived seasons
  let biggestWinRec: {
    snap: CompetitionSeasonBiggestWinSnapshot;
    seasonLabel: string;
  } | null = null;
  let bestPointsRec: {
    snap: NonNullable<CompetitionSeasonRecordsSnapshot['bestPointsCampaign']>;
    seasonLabel: string;
  } | null = null;
  let bestAttackRec: {
    snap: NonNullable<CompetitionSeasonRecordsSnapshot['bestAttack']>;
    seasonLabel: string;
  } | null = null;
  let bestDefenseRec: {
    snap: NonNullable<CompetitionSeasonRecordsSnapshot['bestDefense']>;
    seasonLabel: string;
  } | null = null;
  let longestWinRec: {
    snap: NonNullable<CompetitionSeasonRecordsSnapshot['longestWinStreak']>;
    seasonLabel: string;
  } | null = null;
  let longestUnbeatenRec: {
    snap: NonNullable<CompetitionSeasonRecordsSnapshot['longestUnbeatenStreak']>;
    seasonLabel: string;
  } | null = null;

  // Club titles tally
  const titleMap = new Map<string, CompetitionTitleHolderEntry>();
  const ensureTitleEntry = (
    clubId: string | undefined,
    clubName: string,
    clubShortName: string | undefined,
    clubColors: { primary: string; secondary: string; text: string } | undefined
  ): CompetitionTitleHolderEntry => {
    const key = clubId || clubName.toLowerCase();
    let entry = titleMap.get(key);
    if (!entry) {
      const liveClub = clubId ? clubLookup.get(clubId) : undefined;
      entry = {
        clubId: clubId || liveClub?.id,
        clubName: liveClub?.name || clubName,
        clubShortName: liveClub?.shortName || clubShortName || clubName.slice(0, 4).toUpperCase(),
        clubColors: liveClub?.colors || clubColors || DEFAULT_CLUB_COLORS,
        titles: 0,
        runnerUps: 0,
        seasonsWon: [],
        isUserClub: Boolean(clubId && clubId === userClubId),
      };
      titleMap.set(key, entry);
    }
    return entry;
  };

  for (const season of compData.seasons) {
    // Individual single-season records
    if (
      season.topScorer &&
      season.topScorer.goals > 0 &&
      (!bestSingleSeasonScorer ||
        season.topScorer.goals > bestSingleSeasonScorer.row.goals ||
        (season.topScorer.goals === bestSingleSeasonScorer.row.goals &&
          season.topScorer.matchesPlayed < bestSingleSeasonScorer.row.matchesPlayed))
    ) {
      bestSingleSeasonScorer = { row: season.topScorer, seasonLabel: season.seasonLabel };
    }

    if (
      season.topAssister &&
      season.topAssister.assists > 0 &&
      (!bestSingleSeasonAssister ||
        season.topAssister.assists > bestSingleSeasonAssister.row.assists)
    ) {
      bestSingleSeasonAssister = { row: season.topAssister, seasonLabel: season.seasonLabel };
    }

    if (
      season.bestPlayer &&
      season.bestPlayer.matchesPlayed >= 3 &&
      (!bestSingleSeasonRating ||
        season.bestPlayer.avgRating > bestSingleSeasonRating.row.avgRating)
    ) {
      bestSingleSeasonRating = { row: season.bestPlayer, seasonLabel: season.seasonLabel };
    }

    // Titles tally
    if (season.isDecided && season.championClubName) {
      const champEntry = ensureTitleEntry(
        season.championClubId,
        season.championClubName,
        season.championClubShortName,
        season.championColors
      );
      champEntry.titles += 1;
      champEntry.seasonsWon.push(season.seasonLabel);

      if (season.runnerUpClubName && season.runnerUpClubName !== 'A definir' && season.runnerUpClubName !== 'Vice-Campeão') {
        const runnerEntry = ensureTitleEntry(
          undefined,
          season.runnerUpClubName,
          undefined,
          undefined
        );
        runnerEntry.runnerUps += 1;
      }
    }

    // Club / match records for this season
    const seasonRecs: CompetitionSeasonRecordsSnapshot | undefined = season.isLive
      ? computeClubStatsAndRecordsFromFixtures(compData.item.liveFixtures, clubs).records
      : season.records;

    if (seasonRecs?.biggestWin) {
      const bw = seasonRecs.biggestWin;
      if (
        !biggestWinRec ||
        bw.margin > biggestWinRec.snap.margin ||
        (bw.margin === biggestWinRec.snap.margin && bw.winnerScore > biggestWinRec.snap.winnerScore)
      ) {
        biggestWinRec = { snap: bw, seasonLabel: season.seasonLabel };
      }
    }

    if (seasonRecs?.bestPointsCampaign) {
      const bp = seasonRecs.bestPointsCampaign;
      if (!bestPointsRec || bp.points > bestPointsRec.snap.points) {
        bestPointsRec = { snap: bp, seasonLabel: season.seasonLabel };
      }
    }

    if (seasonRecs?.bestAttack) {
      const ba = seasonRecs.bestAttack;
      if (!bestAttackRec || ba.goalsFor > bestAttackRec.snap.goalsFor) {
        bestAttackRec = { snap: ba, seasonLabel: season.seasonLabel };
      }
    }

    if (seasonRecs?.bestDefense) {
      const bd = seasonRecs.bestDefense;
      const curRate = bd.played > 0 ? bd.goalsAgainst / bd.played : 99;
      const prevRate =
        bestDefenseRec && bestDefenseRec.snap.played > 0
          ? bestDefenseRec.snap.goalsAgainst / bestDefenseRec.snap.played
          : 99;
      if (!bestDefenseRec || curRate < prevRate) {
        bestDefenseRec = { snap: bd, seasonLabel: season.seasonLabel };
      }
    }

    if (seasonRecs?.longestWinStreak) {
      const lw = seasonRecs.longestWinStreak;
      if (!longestWinRec || lw.streak > longestWinRec.snap.streak) {
        longestWinRec = { snap: lw, seasonLabel: season.seasonLabel };
      }
    }

    if (seasonRecs?.longestUnbeatenStreak) {
      const lu = seasonRecs.longestUnbeatenStreak;
      if (!longestUnbeatenRec || lu.streak > longestUnbeatenRec.snap.streak) {
        longestUnbeatenRec = { snap: lu, seasonLabel: season.seasonLabel };
      }
    }
  }

  // Assemble records cards
  if (compData.allTimeTopScorer && compData.allTimeTopScorer.goals > 0) {
    const s = compData.allTimeTopScorer;
    records.push({
      id: 'all_time_scorer',
      category: 'INDIVIDUAL',
      title: 'Maior Artilheiro da História',
      holderName: s.playerName,
      holderSubLabel: `${s.clubShortName} · ${s.matchesPlayed}J · ${s.seasonsCount} ed.`,
      valueLabel: `${s.goals} gols`,
      seasonLabel: 'Todas as Temporadas',
      playerId: s.playerId,
      clubId: s.clubId,
      clubColors: s.clubColors,
    });
  }

  if (bestSingleSeasonScorer) {
    const { row, seasonLabel } = bestSingleSeasonScorer;
    records.push({
      id: 'single_season_scorer',
      category: 'INDIVIDUAL',
      title: 'Mais Gols em Uma Única Edição',
      holderName: row.playerName,
      holderSubLabel: `${row.clubShortName} · ${row.matchesPlayed}J (${row.goalsPerMatch.toFixed(2)} G/J)`,
      valueLabel: `${row.goals} gols`,
      seasonLabel: `Temp. ${seasonLabel}`,
      playerId: row.playerId,
      clubId: row.clubId,
      clubColors: row.clubColors,
    });
  }

  if (bestSingleSeasonAssister) {
    const { row, seasonLabel } = bestSingleSeasonAssister;
    records.push({
      id: 'single_season_assister',
      category: 'INDIVIDUAL',
      title: 'Mais Assistências em Uma Edição',
      holderName: row.playerName,
      holderSubLabel: `${row.clubShortName} · ${row.matchesPlayed}J`,
      valueLabel: `${row.assists} assist.`,
      seasonLabel: `Temp. ${seasonLabel}`,
      playerId: row.playerId,
      clubId: row.clubId,
      clubColors: row.clubColors,
    });
  }

  if (bestSingleSeasonRating) {
    const { row, seasonLabel } = bestSingleSeasonRating;
    records.push({
      id: 'single_season_rating',
      category: 'INDIVIDUAL',
      title: 'Maior Nota Média em Uma Edição',
      holderName: row.playerName,
      holderSubLabel: `${row.clubShortName} · ${row.goals}G ${row.assists}A`,
      valueLabel: row.avgRating.toFixed(2),
      seasonLabel: `Temp. ${seasonLabel}`,
      playerId: row.playerId,
      clubId: row.clubId,
      clubColors: row.clubColors,
    });
  }

  if (biggestWinRec) {
    const { snap, seasonLabel } = biggestWinRec;
    records.push({
      id: 'biggest_win',
      category: 'PARTIDA',
      title: 'Maior Goleada Registrada',
      holderName: `${snap.winnerShortName} ${snap.winnerScore} × ${snap.loserScore} ${snap.loserShortName}`,
      holderSubLabel: snap.phaseLabel
        ? `${snap.phaseLabel} · Saldo +${snap.margin}`
        : `Rodada ${snap.round} · Saldo +${snap.margin}`,
      valueLabel: `${snap.winnerScore}–${snap.loserScore}`,
      seasonLabel: `Temp. ${seasonLabel}`,
      clubId: snap.winnerClubId,
      clubColors: snap.winnerColors,
    });
  }

  if (bestPointsRec) {
    const { snap, seasonLabel } = bestPointsRec;
    records.push({
      id: 'best_points',
      category: 'CLUBE',
      title: 'Melhor Campanha de Pontos',
      holderName: snap.clubName,
      holderSubLabel: `${snap.wins}V ${snap.draws}E ${snap.losses}D em ${snap.played}J`,
      valueLabel: `${snap.points} pts`,
      seasonLabel: `Temp. ${seasonLabel}`,
      clubId: snap.clubId,
      clubColors: snap.clubColors,
    });
  }

  if (bestAttackRec) {
    const { snap, seasonLabel } = bestAttackRec;
    const avg = snap.played > 0 ? (snap.goalsFor / snap.played).toFixed(2) : '0.00';
    records.push({
      id: 'best_attack',
      category: 'CLUBE',
      title: 'Melhor Ataque em Uma Edição',
      holderName: snap.clubName,
      holderSubLabel: `${snap.played} jogos · ${avg} gols/jogo`,
      valueLabel: `${snap.goalsFor} gols`,
      seasonLabel: `Temp. ${seasonLabel}`,
      clubId: snap.clubId,
      clubColors: snap.clubColors,
    });
  }

  if (bestDefenseRec) {
    const { snap, seasonLabel } = bestDefenseRec;
    const avg = snap.played > 0 ? (snap.goalsAgainst / snap.played).toFixed(2) : '0.00';
    records.push({
      id: 'best_defense',
      category: 'CLUBE',
      title: 'Melhor Defesa em Uma Edição',
      holderName: snap.clubName,
      holderSubLabel: `${snap.cleanSheets} jogos sem sofrer gol · ${avg}/jogo`,
      valueLabel: `${snap.goalsAgainst} GS`,
      seasonLabel: `Temp. ${seasonLabel}`,
      clubId: snap.clubId,
      clubColors: snap.clubColors,
    });
  }

  if (longestWinRec) {
    const { snap, seasonLabel } = longestWinRec;
    records.push({
      id: 'longest_win_streak',
      category: 'CLUBE',
      title: 'Maior Sequência de Vitórias',
      holderName: snap.clubName,
      holderSubLabel: 'Vitórias consecutivas na mesma edição',
      valueLabel: `${snap.streak} vitórias`,
      seasonLabel: `Temp. ${seasonLabel}`,
      clubId: snap.clubId,
      clubColors: snap.clubColors,
    });
  }

  if (longestUnbeatenRec) {
    const { snap, seasonLabel } = longestUnbeatenRec;
    records.push({
      id: 'longest_unbeaten',
      category: 'CLUBE',
      title: 'Maior Sequência Invicta',
      holderName: snap.clubName,
      holderSubLabel: 'Jogos seguidos sem derrota',
      valueLabel: `${snap.streak} jogos`,
      seasonLabel: `Temp. ${seasonLabel}`,
      clubId: snap.clubId,
      clubColors: snap.clubColors,
    });
  }

  const titleHolders = Array.from(titleMap.values())
    .filter((t) => t.titles > 0 || t.runnerUps > 0)
    .sort((a, b) => b.titles - a.titles || b.runnerUps - a.runnerUps);

  return {
    records,
    titleHolders,
    editionsTracked: compData.seasons.length,
    totalHistoricalGoals: compData.allTimeSummary.totalGoals,
    totalHistoricalMatches: compData.allTimeSummary.playedMatches,
  };
}

// ============================================================================
// 4. TOP SCORER RACE (RODADA A RODADA) & HOT STREAKS / HAT-TRICKS
// ============================================================================

export interface ScorerRaceSeries {
  playerId: string;
  playerName: string;
  clubId: string;
  clubShortName: string;
  clubColors: { primary: string; secondary: string; text: string };
  lineColor: string;
  totalGoals: number;
  pointsByRound: Array<{ round: number; cumulativeGoals: number; goalsInRound: number }>;
}

export interface PlayerHotFormEntry {
  playerId: string;
  playerName: string;
  clubId: string;
  clubShortName: string;
  clubColors: { primary: string; secondary: string; text: string };
  totalGoals: number;
  hatTricks: number;
  braces: number;
  knockoutGoals: number;
  currentScoringStreak: number;
  bestScoringStreak: number;
  last5Goals: number;
}

export interface CompetitionScorerRaceData {
  rounds: number[];
  maxGoals: number;
  series: ScorerRaceSeries[];
  hotFormLeaders: PlayerHotFormEntry[];
  hatTrickCount: number;
  knockoutGoalsTotal: number;
}

const RACE_LINE_COLORS = ['#fbbf24', '#38bdf8', '#34d399', '#fb7185', '#c084fc'];

const KNOCKOUT_PHASE_PATTERN =
  /oitav|quart|semi|final|mata|playoff|repesc|decis|eliminat|pré|pre-/i;

export function extractPlayerFormMetricsFromFixtures(
  fixtures: Fixture[],
  clubs: Club[]
): Map<string, PlayerHotFormEntry> {
  const clubLookup = new Map<string, Club>();
  const playerLookup = new Map<string, { name: string; club: Club }>();
  for (const club of clubs) {
    clubLookup.set(club.id, club);
    for (const p of club.squad) {
      playerLookup.set(p.id, { name: p.name, club });
    }
  }

  const playedFixtures = fixtures
    .filter((f) => f.played)
    .sort((a, b) => {
      if (a.round !== b.round) return a.round - b.round;
      if (a.date && b.date) return a.date.localeCompare(b.date);
      return a.id.localeCompare(b.id);
    });

  // Track club's played fixtures sequence to compute real consecutive scoring streaks per team game
  const clubFixturesPlayed = new Map<string, Fixture[]>();
  for (const fix of playedFixtures) {
    if (!clubFixturesPlayed.has(fix.homeTeamId)) clubFixturesPlayed.set(fix.homeTeamId, []);
    if (!clubFixturesPlayed.has(fix.awayTeamId)) clubFixturesPlayed.set(fix.awayTeamId, []);
    clubFixturesPlayed.get(fix.homeTeamId)!.push(fix);
    clubFixturesPlayed.get(fix.awayTeamId)!.push(fix);
  }

  const playerGoalsByFixture = new Map<string, Map<string, number>>();
  const playerMeta = new Map<
    string,
    {
      playerName: string;
      clubId: string;
      clubShortName: string;
      clubColors: { primary: string; secondary: string; text: string };
      totalGoals: number;
      hatTricks: number;
      braces: number;
      knockoutGoals: number;
    }
  >();

  for (const fix of playedFixtures) {
    const isKnockout = Boolean(
      fix.cupPhase &&
        KNOCKOUT_PHASE_PATTERN.test(fix.cupPhase) &&
        !/grupo|fase de grupos/i.test(fix.cupPhase)
    );
    const fixScorers = new Map<string, { count: number; name: string; teamId: string }>();
    const resolvedEvents = resolveFixtureStatEvents(fix, clubLookup);

    for (const ev of resolvedEvents) {
      if (ev.type !== 'GOL' && ev.type !== 'PENALTI_GOL') continue;
      const pid = ev.playerId || `name:${ev.teamId}:${ev.playerName}`;
      const existing = fixScorers.get(pid);
      if (existing) {
        existing.count += 1;
      } else {
        fixScorers.set(pid, { count: 1, name: ev.playerName, teamId: ev.teamId });
      }
    }

    for (const [pid, info] of fixScorers.entries()) {
      if (!playerGoalsByFixture.has(pid)) playerGoalsByFixture.set(pid, new Map());
      playerGoalsByFixture.get(pid)!.set(fix.id, info.count);

      let meta = playerMeta.get(pid);
      if (!meta) {
        const found = playerLookup.get(pid);
        const club = found?.club || clubLookup.get(info.teamId);
        meta = {
          playerName: found?.name || info.name,
          clubId: club?.id || info.teamId,
          clubShortName: club?.shortName || info.teamId.slice(0, 4).toUpperCase(),
          clubColors: club?.colors || DEFAULT_CLUB_COLORS,
          totalGoals: 0,
          hatTricks: 0,
          braces: 0,
          knockoutGoals: 0,
        };
        playerMeta.set(pid, meta);
      }

      meta.totalGoals += info.count;
      if (info.count >= 3) meta.hatTricks += 1;
      else if (info.count === 2) meta.braces += 1;
      if (isKnockout) meta.knockoutGoals += info.count;
    }
  }

  const formMap = new Map<string, PlayerHotFormEntry>();

  for (const [pid, meta] of playerMeta.entries()) {
    const teamFixtures = clubFixturesPlayed.get(meta.clubId) || [];
    const perFix = playerGoalsByFixture.get(pid) || new Map<string, number>();

    let curStreak = 0;
    let bestStreak = 0;
    let last5Goals = 0;
    const last5Slice = teamFixtures.slice(-5);

    for (const f of teamFixtures) {
      const g = perFix.get(f.id) || 0;
      if (g > 0) {
        curStreak += 1;
        if (curStreak > bestStreak) bestStreak = curStreak;
      } else {
        curStreak = 0;
      }
    }

    for (const f of last5Slice) {
      last5Goals += perFix.get(f.id) || 0;
    }

    formMap.set(pid, {
      playerId: pid,
      playerName: meta.playerName,
      clubId: meta.clubId,
      clubShortName: meta.clubShortName,
      clubColors: meta.clubColors,
      totalGoals: meta.totalGoals,
      hatTricks: meta.hatTricks,
      braces: meta.braces,
      knockoutGoals: meta.knockoutGoals,
      currentScoringStreak: curStreak,
      bestScoringStreak: bestStreak,
      last5Goals,
    });
  }

  return formMap;
}

export function computeTopScorerRaceAndForm(
  fixtures: Fixture[],
  clubs: Club[]
): CompetitionScorerRaceData {
  const playedFixtures = fixtures
    .filter((f) => f.played)
    .sort((a, b) => a.round - b.round);

  if (playedFixtures.length === 0) {
    return {
      rounds: [],
      maxGoals: 0,
      series: [],
      hotFormLeaders: [],
      hatTrickCount: 0,
      knockoutGoalsTotal: 0,
    };
  }

  const clubLookup = new Map<string, Club>();
  for (const club of clubs) {
    clubLookup.set(club.id, club);
  }

  const formMap = extractPlayerFormMetricsFromFixtures(playedFixtures, clubs);
  const allForm = Array.from(formMap.values());

  const roundSet = new Set<number>();
  const goalsByPlayerRound = new Map<string, Map<number, number>>();

  for (const fix of playedFixtures) {
    roundSet.add(fix.round);
    const resolvedEvents = resolveFixtureStatEvents(fix, clubLookup);
    for (const ev of resolvedEvents) {
      if (ev.type !== 'GOL' && ev.type !== 'PENALTI_GOL') continue;
      const pid = ev.playerId || `name:${ev.teamId}:${ev.playerName}`;
      if (!goalsByPlayerRound.has(pid)) goalsByPlayerRound.set(pid, new Map());
      const rMap = goalsByPlayerRound.get(pid)!;
      rMap.set(fix.round, (rMap.get(fix.round) || 0) + 1);
    }
  }

  const rounds = Array.from(roundSet).sort((a, b) => a - b);

  // Pick Top 5 scorers
  const top5 = [...allForm]
    .sort((a, b) => b.totalGoals - a.totalGoals || b.hatTricks - a.hatTricks)
    .slice(0, 5);

  let maxGoals = 0;
  const series: ScorerRaceSeries[] = top5.map((p, idx) => {
    const rMap = goalsByPlayerRound.get(p.playerId) || new Map<number, number>();
    let cumulative = 0;
    const pointsByRound = rounds.map((r) => {
      const inRound = rMap.get(r) || 0;
      cumulative += inRound;
      if (cumulative > maxGoals) maxGoals = cumulative;
      return { round: r, cumulativeGoals: cumulative, goalsInRound: inRound };
    });

    return {
      playerId: p.playerId,
      playerName: p.playerName,
      clubId: p.clubId,
      clubShortName: p.clubShortName,
      clubColors: p.clubColors,
      lineColor: RACE_LINE_COLORS[idx % RACE_LINE_COLORS.length],
      totalGoals: p.totalGoals,
      pointsByRound,
    };
  });

  const hotFormLeaders = [...allForm]
    .filter(
      (p) =>
        p.hatTricks > 0 ||
        p.bestScoringStreak >= 2 ||
        p.knockoutGoals > 0 ||
        p.last5Goals >= 2
    )
    .sort((a, b) => {
      const scoreA =
        a.currentScoringStreak * 6 +
        a.hatTricks * 5 +
        a.knockoutGoals * 3 +
        a.last5Goals * 2 +
        a.bestScoringStreak * 2 +
        a.totalGoals * 0.5;
      const scoreB =
        b.currentScoringStreak * 6 +
        b.hatTricks * 5 +
        b.knockoutGoals * 3 +
        b.last5Goals * 2 +
        b.bestScoringStreak * 2 +
        b.totalGoals * 0.5;
      return scoreB - scoreA;
    })
    .slice(0, 10);

  const hatTrickCount = allForm.reduce((s, p) => s + p.hatTricks, 0);
  const knockoutGoalsTotal = allForm.reduce((s, p) => s + p.knockoutGoals, 0);

  return {
    rounds,
    maxGoals,
    series,
    hotFormLeaders,
    hatTrickCount,
    knockoutGoalsTotal,
  };
}

// ============================================================================
// 5. PLAYER CAREER X-RAY BY COMPETITION & SEASON (RAIO-X DE CARREIRA)
// ============================================================================

export interface PlayerCompetitionBreakdownRow {
  compId: string;
  compName: string;
  shortName: string;
  flag: string;
  countryName: string;
  multiplier: number;
  seasonsCount: number;
  matchesPlayed: number;
  goals: number;
  assists: number;
  goalContributions: number;
  goalsPerMatch: number;
  avgRating: number;
  motmCount: number;
  cleanSheets: number;
  saves: number;
  yellowCards: number;
  redCards: number;
  goldenBootPoints: number;
  goldenBootsWon: number;
  goalSharePct: number;
}

export interface PlayerSeasonBreakdownRow {
  seasonLabel: string;
  year: number;
  isLive: boolean;
  clubs: string[];
  competitions: string[];
  matchesPlayed: number;
  goals: number;
  assists: number;
  goalContributions: number;
  avgRating: number;
  motmCount: number;
  goldenBootPoints: number;
}

export interface PlayerCareerXRayData {
  playerId: string;
  playerName: string;
  detailedRole: DetailedRole;
  position: Position;
  overall: number;
  latestClubId: string;
  latestClubName: string;
  latestClubShortName: string;
  latestClubColors: { primary: string; secondary: string; text: string };
  totals: {
    matchesPlayed: number;
    goals: number;
    assists: number;
    goalContributions: number;
    goalsPerMatch: number;
    avgRating: number;
    motmCount: number;
    cleanSheets: number;
    saves: number;
    yellowCards: number;
    redCards: number;
    goldenBootPoints: number;
    goldenBootsWon: number;
    seasonsCount: number;
    competitionsCount: number;
  };
  clubsRepresented: string[];
  byCompetition: PlayerCompetitionBreakdownRow[];
  bySeason: PlayerSeasonBreakdownRow[];
  bestSeason: PlayerSeasonBreakdownRow | null;
}

export function buildPlayerCareerXRay(
  playerId: string,
  dataset: AllCompetitionsOverviewDataset
): PlayerCareerXRayData | null {
  let latestMeta: {
    playerName: string;
    detailedRole: DetailedRole;
    position: Position;
    overall: number;
    clubId: string;
    clubName: string;
    clubShortName: string;
    clubColors: { primary: string; secondary: string; text: string };
    latestYear: number;
  } | null = null;

  const compAccMap = new Map<
    string,
    {
      compId: string;
      compName: string;
      shortName: string;
      flag: string;
      countryName: string;
      multiplier: number;
      seasonsSet: Set<string>;
      matchesPlayed: number;
      goals: number;
      assists: number;
      weightedRatingSum: number;
      ratingWeight: number;
      motmCount: number;
      cleanSheets: number;
      saves: number;
      yellowCards: number;
      redCards: number;
      goldenBootPoints: number;
      goldenBootsWon: number;
    }
  >();

  const seasonAccMap = new Map<
    string,
    {
      seasonLabel: string;
      year: number;
      isLive: boolean;
      clubs: Set<string>;
      competitions: Set<string>;
      matchesPlayed: number;
      goals: number;
      assists: number;
      weightedRatingSum: number;
      ratingWeight: number;
      motmCount: number;
      goldenBootPoints: number;
    }
  >();

  const allClubsSet = new Set<string>();

  for (const item of dataset.catalog) {
    const compData = dataset.byCompetitionId.get(item.id);
    if (!compData) continue;
    const weight = getCompetitionGoldenBootWeight(item.id);

    for (const season of compData.seasons) {
      const row = season.entries.find((e) => e.playerId === playerId);
      if (!row) continue;

      const prevOverall: number = latestMeta ? latestMeta.overall : 0;
      if (!latestMeta || season.year >= latestMeta.latestYear) {
        latestMeta = {
          playerName: row.playerName,
          detailedRole: row.detailedRole,
          position: row.position,
          overall: Math.max(prevOverall, row.overall),
          clubId: row.clubId,
          clubName: row.clubName,
          clubShortName: row.clubShortName,
          clubColors: row.clubColors,
          latestYear: season.year,
        };
      }
      allClubsSet.add(row.clubShortName);

      const gbPts = Number((row.goals * weight.multiplier).toFixed(2));
      const wonGoldenBoot =
        season.isDecided && season.topScorer?.playerId === playerId && row.goals > 0 ? 1 : 0;

      // By competition
      let cAcc = compAccMap.get(item.id);
      if (!cAcc) {
        cAcc = {
          compId: item.id,
          compName: item.name,
          shortName: item.shortName,
          flag: item.flag,
          countryName: item.countryName,
          multiplier: weight.multiplier,
          seasonsSet: new Set<string>(),
          matchesPlayed: 0,
          goals: 0,
          assists: 0,
          weightedRatingSum: 0,
          ratingWeight: 0,
          motmCount: 0,
          cleanSheets: 0,
          saves: 0,
          yellowCards: 0,
          redCards: 0,
          goldenBootPoints: 0,
          goldenBootsWon: 0,
        };
        compAccMap.set(item.id, cAcc);
      }
      cAcc.seasonsSet.add(season.seasonLabel);
      cAcc.matchesPlayed += row.matchesPlayed;
      cAcc.goals += row.goals;
      cAcc.assists += row.assists;
      const rw = Math.max(1, row.matchesPlayed);
      cAcc.weightedRatingSum += row.avgRating * rw;
      cAcc.ratingWeight += rw;
      cAcc.motmCount += row.motmCount;
      cAcc.cleanSheets += row.cleanSheets;
      cAcc.saves += row.saves;
      cAcc.yellowCards += row.yellowCards;
      cAcc.redCards += row.redCards;
      cAcc.goldenBootPoints += gbPts;
      cAcc.goldenBootsWon += wonGoldenBoot;

      // By season
      let sAcc = seasonAccMap.get(season.seasonLabel);
      if (!sAcc) {
        sAcc = {
          seasonLabel: season.seasonLabel,
          year: season.year,
          isLive: season.isLive,
          clubs: new Set<string>(),
          competitions: new Set<string>(),
          matchesPlayed: 0,
          goals: 0,
          assists: 0,
          weightedRatingSum: 0,
          ratingWeight: 0,
          motmCount: 0,
          goldenBootPoints: 0,
        };
        seasonAccMap.set(season.seasonLabel, sAcc);
      }
      sAcc.isLive = sAcc.isLive || season.isLive;
      sAcc.clubs.add(row.clubShortName);
      sAcc.competitions.add(item.shortName);
      sAcc.matchesPlayed += row.matchesPlayed;
      sAcc.goals += row.goals;
      sAcc.assists += row.assists;
      sAcc.weightedRatingSum += row.avgRating * rw;
      sAcc.ratingWeight += rw;
      sAcc.motmCount += row.motmCount;
      sAcc.goldenBootPoints += gbPts;
    }
  }

  if (!latestMeta) return null;

  const totalGoals = Array.from(compAccMap.values()).reduce((s, c) => s + c.goals, 0);
  const totalAssists = Array.from(compAccMap.values()).reduce((s, c) => s + c.assists, 0);
  const totalMatches = Array.from(compAccMap.values()).reduce((s, c) => s + c.matchesPlayed, 0);
  const totalRatingWeighted = Array.from(compAccMap.values()).reduce(
    (s, c) => s + c.weightedRatingSum,
    0
  );
  const totalRatingWeight = Array.from(compAccMap.values()).reduce((s, c) => s + c.ratingWeight, 0);
  const totalMotm = Array.from(compAccMap.values()).reduce((s, c) => s + c.motmCount, 0);
  const totalCleanSheets = Array.from(compAccMap.values()).reduce((s, c) => s + c.cleanSheets, 0);
  const totalSaves = Array.from(compAccMap.values()).reduce((s, c) => s + c.saves, 0);
  const totalYellow = Array.from(compAccMap.values()).reduce((s, c) => s + c.yellowCards, 0);
  const totalRed = Array.from(compAccMap.values()).reduce((s, c) => s + c.redCards, 0);
  const totalGbPts = Number(
    Array.from(compAccMap.values())
      .reduce((s, c) => s + c.goldenBootPoints, 0)
      .toFixed(1)
  );
  const totalGoldenBoots = Array.from(compAccMap.values()).reduce(
    (s, c) => s + c.goldenBootsWon,
    0
  );

  const byCompetition: PlayerCompetitionBreakdownRow[] = Array.from(compAccMap.values())
    .map((c) => ({
      compId: c.compId,
      compName: c.compName,
      shortName: c.shortName,
      flag: c.flag,
      countryName: c.countryName,
      multiplier: c.multiplier,
      seasonsCount: c.seasonsSet.size,
      matchesPlayed: c.matchesPlayed,
      goals: c.goals,
      assists: c.assists,
      goalContributions: c.goals + c.assists,
      goalsPerMatch: c.matchesPlayed > 0 ? Number((c.goals / c.matchesPlayed).toFixed(2)) : 0,
      avgRating:
        c.ratingWeight > 0 ? Number((c.weightedRatingSum / c.ratingWeight).toFixed(2)) : 6.5,
      motmCount: c.motmCount,
      cleanSheets: c.cleanSheets,
      saves: c.saves,
      yellowCards: c.yellowCards,
      redCards: c.redCards,
      goldenBootPoints: Number(c.goldenBootPoints.toFixed(1)),
      goldenBootsWon: c.goldenBootsWon,
      goalSharePct: totalGoals > 0 ? Math.round((c.goals / totalGoals) * 100) : 0,
    }))
    .sort((a, b) => b.goals - a.goals || b.goalContributions - a.goalContributions || b.matchesPlayed - a.matchesPlayed);

  const bySeason: PlayerSeasonBreakdownRow[] = Array.from(seasonAccMap.values())
    .map((s) => ({
      seasonLabel: s.seasonLabel,
      year: s.year,
      isLive: s.isLive,
      clubs: Array.from(s.clubs),
      competitions: Array.from(s.competitions),
      matchesPlayed: s.matchesPlayed,
      goals: s.goals,
      assists: s.assists,
      goalContributions: s.goals + s.assists,
      avgRating:
        s.ratingWeight > 0 ? Number((s.weightedRatingSum / s.ratingWeight).toFixed(2)) : 6.5,
      motmCount: s.motmCount,
      goldenBootPoints: Number(s.goldenBootPoints.toFixed(1)),
    }))
    .sort((a, b) => b.year - a.year || (b.isLive ? 1 : 0) - (a.isLive ? 1 : 0));

  const bestSeason =
    [...bySeason].sort(
      (a, b) =>
        b.goals - a.goals ||
        b.goalContributions - a.goalContributions ||
        b.avgRating - a.avgRating
    )[0] || null;

  return {
    playerId,
    playerName: latestMeta.playerName,
    detailedRole: latestMeta.detailedRole,
    position: latestMeta.position,
    overall: latestMeta.overall,
    latestClubId: latestMeta.clubId,
    latestClubName: latestMeta.clubName,
    latestClubShortName: latestMeta.clubShortName,
    latestClubColors: latestMeta.clubColors,
    totals: {
      matchesPlayed: totalMatches,
      goals: totalGoals,
      assists: totalAssists,
      goalContributions: totalGoals + totalAssists,
      goalsPerMatch: totalMatches > 0 ? Number((totalGoals / totalMatches).toFixed(2)) : 0,
      avgRating:
        totalRatingWeight > 0 ? Number((totalRatingWeighted / totalRatingWeight).toFixed(2)) : 6.5,
      motmCount: totalMotm,
      cleanSheets: totalCleanSheets,
      saves: totalSaves,
      yellowCards: totalYellow,
      redCards: totalRed,
      goldenBootPoints: totalGbPts,
      goldenBootsWon: totalGoldenBoots,
      seasonsCount: bySeason.length,
      competitionsCount: byCompetition.length,
    },
    clubsRepresented: Array.from(allClubsSet),
    byCompetition,
    bySeason,
    bestSeason,
  };
}
