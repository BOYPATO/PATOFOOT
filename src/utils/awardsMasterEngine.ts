import {
  Club,
  CompetitionType,
  Fixture,
  GameSave,
  InboxMessage,
  Player,
  PlayerAwardHonor,
  PlayerCareerAwards,
  SeasonBestXIArchiveEntry,
  Standing,
  WorldBallonDorAward,
} from '../types/game';
import {
  buildSeasonAwardsAndBestXI,
  CompetitionPlayerStatEntry,
  computeCompetitionPlayerStats,
  evaluateFixturePlayerPerformances,
  SeasonAwardsSnapshot,
} from './statsCentralEngine';
import { COMPETITIONS_CATALOG } from './competitionsEngine';
import {
  EUROPEAN_LEAGUES_META,
  getClubEuropeanLeagueId,
} from './europeLeaguesEngine';
import {
  SOUTH_AMERICAN_LEAGUES_META,
  getClubSouthAmericanLeagueId,
} from './southAmericaLeaguesEngine';
import {
  WORLD_LEAGUES_META,
  getClubWorldLeagueId,
} from './worldLeaguesEngine';
import { recordFinanceLedgerMutation } from './financialFairPlayEngine';

// ============================================================================
// 1. MELHOR TÉCNICO DA TEMPORADA & TÉCNICO DO MÊS
// ============================================================================

export interface ManagerAwardCandidate {
  club: Club;
  managerName: string;
  isUser: boolean;
  matches: number;
  won: number;
  drawn: number;
  lost: number;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  winRatePct: number;
  actualRank: number;
  expectedRank: number;
  overperformanceDelta: number; // positive = above squad strength expectation
  bestUnbeatenStreak: number;
  managerScore: number;
}

export interface MonthlyManagerAward {
  monthKey: string;
  monthLabel: string;
  club: Club;
  managerName: string;
  isUser: boolean;
  matches: number;
  won: number;
  drawn: number;
  lost: number;
  points: number;
  goalDifference: number;
  winRatePct: number;
}

export interface BestManagerAwardsSnapshot {
  seasonRanking: ManagerAwardCandidate[];
  managerOfTheSeason: ManagerAwardCandidate | null;
  monthlyAwards: MonthlyManagerAward[];
  latestManagerOfTheMonth: MonthlyManagerAward | null;
}

const BRAZILIAN_COACH_POOL = [
  'Abel Ferreira',
  'Filipe Luís',
  'Dorival Júnior',
  'Rogério Ceni',
  'Juan Pablo Vojvoda',
  'Renato Gaúcho',
  'Fernando Diniz',
  'Tite',
  'Mano Menezes',
  'Cuca',
  'Eduardo Coudet',
  'Ramón Díaz',
  'Luis Zubeldía',
  'Artur Jorge',
  'Pedro Caixinha',
  'Léo Condé',
  'Thiago Carpini',
  'Jair Ventura',
  'Claudio Tencati',
  'Mozart Santos',
  'Enderson Moreira',
  'Guto Ferreira',
  'Hélio dos Anjos',
  'Dado Cavalcanti',
];

const INTERNATIONAL_COACH_POOL = [
  'Pep Guardiola',
  'Carlo Ancelotti',
  'Mikel Arteta',
  'Arne Slot',
  'Simone Inzaghi',
  'Xabi Alonso',
  'Luis Enrique',
  'Diego Simeone',
  'Hansi Flick',
  'Unai Emery',
  'Antonio Conte',
  'Ruben Amorim',
  'Marcelo Gallardo',
  'Lionel Scaloni',
  'Gustavo Costas',
  'Martín Anselmi',
  'Thomas Tuchel',
  'Julian Nagelsmann',
  'Roberto De Zerbi',
  'Gian Piero Gasperini',
];

function deterministicIndex(seed: string, length: number): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % Math.max(1, length);
}

export function resolveClubCoachName(
  club: Club,
  userClubId?: string,
  userManagerName?: string
): string {
  if (userClubId && club.id === userClubId && userManagerName) {
    return userManagerName;
  }
  const isBrazilian = !club.country || club.country.toLowerCase().includes('brasil');
  const pool = isBrazilian ? BRAZILIAN_COACH_POOL : INTERNATIONAL_COACH_POOL;
  return pool[deterministicIndex(`coach_${club.id}`, pool.length)];
}

const MONTH_NAMES_PT: Record<number, string> = {
  1: 'Janeiro',
  2: 'Fevereiro',
  3: 'Março',
  4: 'Abril',
  5: 'Maio',
  6: 'Junho',
  7: 'Julho',
  8: 'Agosto',
  9: 'Setembro',
  10: 'Outubro',
  11: 'Novembro',
  12: 'Dezembro',
};

function getFixtureMonthBucket(fix: Fixture): { key: string; label: string } {
  if (fix.date && /^\d{4}-\d{2}-\d{2}/.test(fix.date)) {
    const year = fix.date.slice(0, 4);
    const monthNum = parseInt(fix.date.slice(5, 7), 10);
    const monthName = MONTH_NAMES_PT[monthNum] || `Mês ${monthNum}`;
    return {
      key: `${year}-${String(monthNum).padStart(2, '0')}`,
      label: `${monthName} ${year}`,
    };
  }
  const blockIdx = Math.max(1, Math.ceil((fix.round || 1) / 4));
  const startR = (blockIdx - 1) * 4 + 1;
  const endR = blockIdx * 4;
  return {
    key: `B${String(blockIdx).padStart(2, '0')}`,
    label: `Bloco R${startR}–R${endR}`,
  };
}

function getClubAvgOverall(club: Club): number {
  if (!club.squad || club.squad.length === 0) return 65;
  const sorted = [...club.squad].sort((a, b) => b.overall - a.overall).slice(0, 14);
  return sorted.reduce((s, p) => s + p.overall, 0) / sorted.length;
}

export function computeBestManagerAwards(params: {
  standings: Standing[];
  fixtures: Fixture[];
  clubs: Club[];
  userClubId?: string;
  userManagerName?: string;
}): BestManagerAwardsSnapshot {
  const { standings, fixtures, clubs, userClubId, userManagerName } = params;
  const clubMap = new Map<string, Club>(clubs.map((c) => [c.id, c]));
  const playedFixtures = fixtures.filter((f) => f.played);

  if (playedFixtures.length === 0) {
    return {
      seasonRanking: [],
      managerOfTheSeason: null,
      monthlyAwards: [],
      latestManagerOfTheMonth: null,
    };
  }

  // Build stats per club from fixtures (works for both leagues AND cups!)
  interface ClubFormAccum {
    club: Club;
    matches: number;
    won: number;
    drawn: number;
    lost: number;
    points: number;
    goalsFor: number;
    goalsAgainst: number;
    resultsChrono: ('W' | 'D' | 'L')[];
  }

  const orderedFixtures = [...playedFixtures].sort((a, b) => {
    if (a.date && b.date && a.date !== b.date) return a.date.localeCompare(b.date);
    return (a.round || 0) - (b.round || 0);
  });

  const accMap = new Map<string, ClubFormAccum>();
  const ensureAcc = (clubId: string): ClubFormAccum | null => {
    const existing = accMap.get(clubId);
    if (existing) return existing;
    const club = clubMap.get(clubId);
    if (!club) return null;
    const created: ClubFormAccum = {
      club,
      matches: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      points: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      resultsChrono: [],
    };
    accMap.set(clubId, created);
    return created;
  };

  for (const fix of orderedFixtures) {
    const hs = fix.homeScore ?? 0;
    const as = fix.awayScore ?? 0;
    const homeAcc = ensureAcc(fix.homeTeamId);
    const awayAcc = ensureAcc(fix.awayTeamId);
    if (homeAcc) {
      homeAcc.matches += 1;
      homeAcc.goalsFor += hs;
      homeAcc.goalsAgainst += as;
      if (hs > as) {
        homeAcc.won += 1;
        homeAcc.points += 3;
        homeAcc.resultsChrono.push('W');
      } else if (hs === as) {
        homeAcc.drawn += 1;
        homeAcc.points += 1;
        homeAcc.resultsChrono.push('D');
      } else {
        homeAcc.lost += 1;
        homeAcc.resultsChrono.push('L');
      }
    }
    if (awayAcc) {
      awayAcc.matches += 1;
      awayAcc.goalsFor += as;
      awayAcc.goalsAgainst += hs;
      if (as > hs) {
        awayAcc.won += 1;
        awayAcc.points += 3;
        awayAcc.resultsChrono.push('W');
      } else if (as === hs) {
        awayAcc.drawn += 1;
        awayAcc.points += 1;
        awayAcc.resultsChrono.push('D');
      } else {
        awayAcc.lost += 1;
        awayAcc.resultsChrono.push('L');
      }
    }
  }

  const participatingClubs = Array.from(accMap.values()).map((a) => a.club);
  // Expected rank by squad OVR
  const expectedOrder = [...participatingClubs].sort(
    (a, b) => getClubAvgOverall(b) - getClubAvgOverall(a)
  );
  const expectedRankByClubId = new Map<string, number>();
  expectedOrder.forEach((c, idx) => expectedRankByClubId.set(c.id, idx + 1));

  // Actual rank from standings if available, else sorted by points/GD
  const actualRankByClubId = new Map<string, number>();
  if (standings.length > 0) {
    const sortedSt = [...standings].sort(
      (a, b) =>
        b.points - a.points ||
        b.won - a.won ||
        b.goalDifference - a.goalDifference ||
        b.goalsFor - a.goalsFor
    );
    sortedSt.forEach((s, idx) => actualRankByClubId.set(s.teamId, idx + 1));
  } else {
    const sortedAcc = Array.from(accMap.values()).sort(
      (a, b) =>
        b.points - a.points ||
        b.won - a.won ||
        b.goalsFor - b.goalsAgainst - (a.goalsFor - a.goalsAgainst)
    );
    sortedAcc.forEach((a, idx) => actualRankByClubId.set(a.club.id, idx + 1));
  }

  const seasonCandidates: ManagerAwardCandidate[] = Array.from(accMap.values()).map((acc) => {
    const winRatePct =
      acc.matches > 0 ? Math.round((acc.points / (acc.matches * 3)) * 100) : 0;
    const actualRank = actualRankByClubId.get(acc.club.id) ?? participatingClubs.length;
    const expectedRank = expectedRankByClubId.get(acc.club.id) ?? participatingClubs.length;
    const overperformanceDelta = expectedRank - actualRank;
    const gd = acc.goalsFor - acc.goalsAgainst;

    let bestUnbeaten = 0;
    let curUnbeaten = 0;
    for (const r of acc.resultsChrono) {
      if (r !== 'L') {
        curUnbeaten += 1;
        if (curUnbeaten > bestUnbeaten) bestUnbeaten = curUnbeaten;
      } else {
        curUnbeaten = 0;
      }
    }

    const rankBonus =
      actualRank === 1 ? 18 : actualRank === 2 ? 12 : actualRank <= 4 ? 7 : 0;
    const overperfScore = Math.max(-10, Math.min(20, overperformanceDelta * 2.2));
    const managerScore =
      Math.round(
        (winRatePct * 0.85 +
          overperfScore +
          rankBonus +
          Math.max(-8, Math.min(16, gd * 0.45)) +
          Math.min(10, bestUnbeaten * 1.1)) *
          10
      ) / 10;

    return {
      club: acc.club,
      managerName: resolveClubCoachName(acc.club, userClubId, userManagerName),
      isUser: Boolean(userClubId && acc.club.id === userClubId),
      matches: acc.matches,
      won: acc.won,
      drawn: acc.drawn,
      lost: acc.lost,
      points: acc.points,
      goalsFor: acc.goalsFor,
      goalsAgainst: acc.goalsAgainst,
      goalDifference: gd,
      winRatePct,
      actualRank,
      expectedRank,
      overperformanceDelta,
      bestUnbeatenStreak: bestUnbeaten,
      managerScore,
    };
  });

  seasonCandidates.sort(
    (a, b) =>
      b.managerScore - a.managerScore ||
      b.points - a.points ||
      b.goalDifference - a.goalDifference
  );

  // Monthly Manager Awards
  const monthBuckets = new Map<string, { label: string; fixtures: Fixture[] }>();
  for (const fix of orderedFixtures) {
    const b = getFixtureMonthBucket(fix);
    const entry = monthBuckets.get(b.key) || { label: b.label, fixtures: [] };
    entry.fixtures.push(fix);
    monthBuckets.set(b.key, entry);
  }

  const monthlyAwards: MonthlyManagerAward[] = [];
  for (const [monthKey, bucket] of Array.from(monthBuckets.entries()).sort((a, b) =>
    a[0].localeCompare(b[0])
  )) {
    const mMap = new Map<
      string,
      { club: Club; matches: number; won: number; drawn: number; lost: number; points: number; gd: number }
    >();
    const touch = (clubId: string) => {
      const ex = mMap.get(clubId);
      if (ex) return ex;
      const club = clubMap.get(clubId);
      if (!club) return null;
      const obj = { club, matches: 0, won: 0, drawn: 0, lost: 0, points: 0, gd: 0 };
      mMap.set(clubId, obj);
      return obj;
    };
    for (const fix of bucket.fixtures) {
      const hs = fix.homeScore ?? 0;
      const as = fix.awayScore ?? 0;
      const h = touch(fix.homeTeamId);
      const a = touch(fix.awayTeamId);
      if (h) {
        h.matches += 1;
        h.gd += hs - as;
        if (hs > as) {
          h.won += 1;
          h.points += 3;
        } else if (hs === as) {
          h.drawn += 1;
          h.points += 1;
        } else {
          h.lost += 1;
        }
      }
      if (a) {
        a.matches += 1;
        a.gd += as - hs;
        if (as > hs) {
          a.won += 1;
          a.points += 3;
        } else if (as === hs) {
          a.drawn += 1;
          a.points += 1;
        } else {
          a.lost += 1;
        }
      }
    }

    const best = Array.from(mMap.values()).sort(
      (a, b) =>
        b.points - a.points ||
        b.won - a.won ||
        b.gd - a.gd ||
        b.matches - a.matches
    )[0];

    if (best) {
      monthlyAwards.push({
        monthKey,
        monthLabel: bucket.label,
        club: best.club,
        managerName: resolveClubCoachName(best.club, userClubId, userManagerName),
        isUser: Boolean(userClubId && best.club.id === userClubId),
        matches: best.matches,
        won: best.won,
        drawn: best.drawn,
        lost: best.lost,
        points: best.points,
        goalDifference: best.gd,
        winRatePct: best.matches > 0 ? Math.round((best.points / (best.matches * 3)) * 100) : 0,
      });
    }
  }

  return {
    seasonRanking: seasonCandidates.slice(0, 8),
    managerOfTheSeason: seasonCandidates[0] || null,
    monthlyAwards: [...monthlyAwards].reverse(),
    latestManagerOfTheMonth: monthlyAwards[monthlyAwards.length - 1] || null,
  };
}

// ============================================================================
// 2. CRAQUE DO MÊS (PLAYER OF THE MONTH) & RECORDES DA TEMPORADA
// ============================================================================

export interface PlayerOfTheMonthEntry {
  monthKey: string;
  monthLabel: string;
  player: Player;
  club: Club;
  matches: number;
  goals: number;
  assists: number;
  motmCount: number;
  cleanSheets: number;
  avgRating: number;
  monthScore: number;
  isUserPlayer: boolean;
}

export interface PlayerOfTheMonthSnapshot {
  months: PlayerOfTheMonthEntry[];
  latestMonthTop3: PlayerOfTheMonthEntry[];
  latestWinner: PlayerOfTheMonthEntry | null;
}

export function computePlayerOfTheMonthAwards(
  fixtures: Fixture[],
  clubs: Club[],
  userClubId?: string
): PlayerOfTheMonthSnapshot {
  const playedFixtures = fixtures.filter((f) => f.played);
  if (playedFixtures.length === 0) {
    return { months: [], latestMonthTop3: [], latestWinner: null };
  }

  const clubMap = new Map<string, Club>(clubs.map((c) => [c.id, c]));
  const monthBuckets = new Map<string, { label: string; fixtures: Fixture[] }>();

  for (const fix of playedFixtures) {
    const b = getFixtureMonthBucket(fix);
    const bucket = monthBuckets.get(b.key) || { label: b.label, fixtures: [] };
    bucket.fixtures.push(fix);
    monthBuckets.set(b.key, bucket);
  }

  const sortedKeys = Array.from(monthBuckets.keys()).sort((a, b) => a.localeCompare(b));
  const winners: PlayerOfTheMonthEntry[] = [];
  let latestMonthTop3: PlayerOfTheMonthEntry[] = [];

  for (let idx = 0; idx < sortedKeys.length; idx++) {
    const monthKey = sortedKeys[idx];
    const bucket = monthBuckets.get(monthKey)!;

    interface MonthlyPlayerAccum {
      player: Player;
      club: Club;
      matches: number;
      goals: number;
      assists: number;
      motmCount: number;
      cleanSheets: number;
      ratingSum: number;
    }

    const pMap = new Map<string, MonthlyPlayerAccum>();

    for (const fix of bucket.fixtures) {
      const perfs = evaluateFixturePlayerPerformances(fix, clubMap);
      if (perfs.length === 0) continue;
      let topPerf = perfs[0];
      for (let i = 1; i < perfs.length; i++) {
        if (
          perfs[i].rating > topPerf.rating ||
          (perfs[i].rating === topPerf.rating &&
            perfs[i].goals + perfs[i].assists > topPerf.goals + topPerf.assists)
        ) {
          topPerf = perfs[i];
        }
      }

      for (const perf of perfs) {
        let acc = pMap.get(perf.player.id);
        if (!acc) {
          acc = {
            player: perf.player,
            club: perf.club,
            matches: 0,
            goals: 0,
            assists: 0,
            motmCount: 0,
            cleanSheets: 0,
            ratingSum: 0,
          };
          pMap.set(perf.player.id, acc);
        }
        acc.matches += 1;
        acc.goals += perf.goals;
        acc.assists += perf.assists;
        acc.ratingSum += perf.rating;
        if (perf.cleanSheet) acc.cleanSheets += 1;
        if (perf.player.id === topPerf.player.id) acc.motmCount += 1;
      }
    }

    const ranked: PlayerOfTheMonthEntry[] = Array.from(pMap.values())
      .map((acc) => {
        const avgRating = Math.round((acc.ratingSum / Math.max(1, acc.matches)) * 100) / 100;
        const monthScore =
          Math.round(
            (avgRating * 10 +
              acc.goals * 4.2 +
              acc.assists * 3.1 +
              acc.motmCount * 5.0 +
              (acc.player.position === 'GK' ? acc.cleanSheets * 3.0 : 0) +
              Math.min(4, acc.matches) * 0.8) *
              10
          ) / 10;
        return {
          monthKey,
          monthLabel: bucket.label,
          player: acc.player,
          club: acc.club,
          matches: acc.matches,
          goals: acc.goals,
          assists: acc.assists,
          motmCount: acc.motmCount,
          cleanSheets: acc.cleanSheets,
          avgRating,
          monthScore,
          isUserPlayer: Boolean(userClubId && acc.club.id === userClubId),
        };
      })
      .sort(
        (a, b) =>
          b.monthScore - a.monthScore ||
          b.goals + b.assists - (a.goals + a.assists) ||
          b.avgRating - a.avgRating
      );

    if (ranked[0]) {
      winners.push(ranked[0]);
    }
    if (idx === sortedKeys.length - 1) {
      latestMonthTop3 = ranked.slice(0, 3);
    }
  }

  return {
    months: [...winners].reverse(),
    latestMonthTop3,
    latestWinner: winners[winners.length - 1] || null,
  };
}

export interface TopMatchPerformanceRecord {
  fixtureId: string;
  round: number;
  date?: string;
  player: Player;
  club: Club;
  opponent: Club;
  scoreLabel: string;
  rating: number;
  goals: number;
  assists: number;
  saves: number;
}

export interface ScoringStreakRecord {
  player: Player;
  club: Club;
  streakMatches: number;
  goalsInStreak: number;
}

export interface CleanSheetStreakRecord {
  player: Player;
  club: Club;
  streakMatches: number;
  totalCleanSheets: number;
}

export interface SeasonRecordsSnapshot {
  topSingleMatchPerformances: TopMatchPerformanceRecord[];
  hatTricks: TopMatchPerformanceRecord[];
  perfectTenMatchesCount: number;
  longestScoringStreaks: ScoringStreakRecord[];
  longestCleanSheetStreaks: CleanSheetStreakRecord[];
}

export function computeSeasonRecords(
  fixtures: Fixture[],
  clubs: Club[]
): SeasonRecordsSnapshot {
  const playedFixtures = fixtures
    .filter((f) => f.played)
    .sort((a, b) => {
      if (a.date && b.date && a.date !== b.date) return a.date.localeCompare(b.date);
      return (a.round || 0) - (b.round || 0);
    });

  if (playedFixtures.length === 0) {
    return {
      topSingleMatchPerformances: [],
      hatTricks: [],
      perfectTenMatchesCount: 0,
      longestScoringStreaks: [],
      longestCleanSheetStreaks: [],
    };
  }

  const clubMap = new Map<string, Club>(clubs.map((c) => [c.id, c]));
  const allTopPerformances: TopMatchPerformanceRecord[] = [];
  const hatTricks: TopMatchPerformanceRecord[] = [];
  let perfectTenMatchesCount = 0;

  // Track consecutive scoring streak & GK clean-sheet streak
  const goalStreakTracker = new Map<
    string,
    { player: Player; club: Club; cur: number; curGoals: number; best: number; bestGoals: number }
  >();
  const csStreakTracker = new Map<
    string,
    { player: Player; club: Club; cur: number; best: number; total: number }
  >();

  for (const fix of playedFixtures) {
    const home = clubMap.get(fix.homeTeamId);
    const away = clubMap.get(fix.awayTeamId);
    if (!home || !away) continue;
    const scoreLabel = `${home.initials} ${fix.homeScore ?? 0}–${fix.awayScore ?? 0} ${away.initials}`;

    const perfs = evaluateFixturePlayerPerformances(fix, clubMap);
    for (const perf of perfs) {
      const opp = perf.club.id === home.id ? away : home;

      if (perf.rating >= 9.95) {
        perfectTenMatchesCount += 1;
      }

      if (perf.rating >= 8.4 || perf.goals >= 2 || perf.assists >= 2 || perf.saves >= 3) {
        allTopPerformances.push({
          fixtureId: fix.id,
          round: fix.round,
          date: fix.date,
          player: perf.player,
          club: perf.club,
          opponent: opp,
          scoreLabel,
          rating: perf.rating,
          goals: perf.goals,
          assists: perf.assists,
          saves: perf.saves,
        });
      }

      if (perf.goals >= 3) {
        hatTricks.push({
          fixtureId: fix.id,
          round: fix.round,
          date: fix.date,
          player: perf.player,
          club: perf.club,
          opponent: opp,
          scoreLabel,
          rating: perf.rating,
          goals: perf.goals,
          assists: perf.assists,
          saves: perf.saves,
        });
      }

      // Scoring streak
      let gs = goalStreakTracker.get(perf.player.id);
      if (!gs) {
        gs = { player: perf.player, club: perf.club, cur: 0, curGoals: 0, best: 0, bestGoals: 0 };
        goalStreakTracker.set(perf.player.id, gs);
      }
      if (perf.goals > 0) {
        gs.cur += 1;
        gs.curGoals += perf.goals;
        if (gs.cur > gs.best || (gs.cur === gs.best && gs.curGoals > gs.bestGoals)) {
          gs.best = gs.cur;
          gs.bestGoals = gs.curGoals;
        }
      } else {
        gs.cur = 0;
        gs.curGoals = 0;
      }

      // GK Clean sheet streak
      if (perf.player.position === 'GK') {
        let cs = csStreakTracker.get(perf.player.id);
        if (!cs) {
          cs = { player: perf.player, club: perf.club, cur: 0, best: 0, total: 0 };
          csStreakTracker.set(perf.player.id, cs);
        }
        if (perf.cleanSheet) {
          cs.total += 1;
          cs.cur += 1;
          if (cs.cur > cs.best) cs.best = cs.cur;
        } else {
          cs.cur = 0;
        }
      }
    }
  }

  allTopPerformances.sort(
    (a, b) =>
      b.rating - a.rating ||
      b.goals - a.goals ||
      b.assists - a.assists ||
      b.saves - a.saves
  );

  hatTricks.sort((a, b) => b.goals - a.goals || b.rating - a.rating);

  const longestScoringStreaks: ScoringStreakRecord[] = Array.from(goalStreakTracker.values())
    .filter((s) => s.best >= 2)
    .map((s) => ({
      player: s.player,
      club: s.club,
      streakMatches: s.best,
      goalsInStreak: s.bestGoals,
    }))
    .sort((a, b) => b.streakMatches - a.streakMatches || b.goalsInStreak - a.goalsInStreak)
    .slice(0, 5);

  const longestCleanSheetStreaks: CleanSheetStreakRecord[] = Array.from(csStreakTracker.values())
    .filter((s) => s.best >= 1)
    .map((s) => ({
      player: s.player,
      club: s.club,
      streakMatches: s.best,
      totalCleanSheets: s.total,
    }))
    .sort((a, b) => b.streakMatches - a.streakMatches || b.totalCleanSheets - a.totalCleanSheets)
    .slice(0, 5);

  return {
    topSingleMatchPerformances: allTopPerformances.slice(0, 6),
    hatTricks: hatTricks.slice(0, 8),
    perfectTenMatchesCount,
    longestScoringStreaks,
    longestCleanSheetStreaks,
  };
}

// ============================================================================
// 3. PREMIAÇÃO FINANCEIRA POR DESTAQUES INDIVIDUAIS
// ============================================================================

export interface IndividualBonusItem {
  id: string;
  label: string;
  recipientName: string;
  amount: number;
  category: 'MVP' | 'SCORER' | 'ASSISTER' | 'GK' | 'REVELATION' | 'BEST_XI' | 'MANAGER' | 'BALLON_DOR';
}

export interface IndividualBonusesProjection {
  items: IndividualBonusItem[];
  totalAmount: number;
}

function getCompetitionPrizeMultiplier(compId: string): number {
  if (
    compId === 'serie_a' ||
    compId === 'eng_premier' ||
    compId === 'esp_laliga' ||
    compId === 'ita_serie_a' ||
    compId === 'ger_bundesliga' ||
    compId === 'fra_ligue1' ||
    compId === 'champions_league' ||
    compId === 'libertadores' ||
    compId === 'super_mundial_clubes'
  ) {
    return 1.0;
  }
  if (
    compId === 'serie_b' ||
    compId === 'eng_championship' ||
    compId === 'esp_laliga2' ||
    compId === 'ita_serie_b' ||
    compId === 'ger_bundesliga2' ||
    compId === 'fra_ligue2' ||
    compId === 'por_liga2' ||
    compId === 'ned_eerste' ||
    compId === 'bel_challenger_pro' ||
    compId === 'europa_league' ||
    compId === 'sulamericana' ||
    compId === 'copa_brasil'
  ) {
    return 0.4;
  }
  if (compId === 'serie_c' || compId === 'serie_d' || compId === 'estadual') {
    return 0.16;
  }
  return 0.6;
}

export function computeIndividualAwardFinancialBonuses(params: {
  competitionId: string;
  awards: SeasonAwardsSnapshot;
  managerAwards?: BestManagerAwardsSnapshot | null;
  ballonDor?: WorldBallonDorAward | null;
  userClubId: string;
  excludeBrasileiraoCoreFour?: boolean;
}): IndividualBonusesProjection {
  const {
    competitionId,
    awards,
    managerAwards,
    ballonDor,
    userClubId,
    excludeBrasileiraoCoreFour = false,
  } = params;

  const mult = getCompetitionPrizeMultiplier(competitionId);
  const scale = (base: number) => Math.round((base * mult) / 10_000) * 10_000;
  const items: IndividualBonusItem[] = [];

  if (!excludeBrasileiraoCoreFour) {
    if (awards.playerOfTheSeason?.club.id === userClubId) {
      items.push({
        id: `mvp_${awards.playerOfTheSeason.player.id}`,
        label: 'Melhor Jogador da Temporada',
        recipientName: awards.playerOfTheSeason.player.name,
        amount: scale(3_500_000),
        category: 'MVP',
      });
    }
    if (awards.topScorer?.club.id === userClubId) {
      items.push({
        id: `scorer_${awards.topScorer.player.id}`,
        label: 'Artilheiro do Campeonato',
        recipientName: awards.topScorer.player.name,
        amount: scale(2_200_000),
        category: 'SCORER',
      });
    }
    if (awards.bestGoalkeeper?.club.id === userClubId) {
      items.push({
        id: `gk_${awards.bestGoalkeeper.player.id}`,
        label: 'Melhor Goleiro (Luva de Ouro)',
        recipientName: awards.bestGoalkeeper.player.name,
        amount: scale(1_400_000),
        category: 'GK',
      });
    }
    if (awards.revelationU21?.club.id === userClubId) {
      items.push({
        id: `rev_${awards.revelationU21.player.id}`,
        label: 'Revelação Sub-21',
        recipientName: awards.revelationU21.player.name,
        amount: scale(1_400_000),
        category: 'REVELATION',
      });
    }
  }

  if (awards.topAssister?.club.id === userClubId) {
    items.push({
      id: `assist_${awards.topAssister.player.id}`,
      label: 'Rei das Assistências',
      recipientName: awards.topAssister.player.name,
      amount: scale(1_500_000),
      category: 'ASSISTER',
    });
  }

  if (awards.userHonorees.length > 0) {
    const perPlayer = scale(650_000);
    items.push({
      id: `bestxi_${awards.userHonorees.length}`,
      label: `Melhor 11 da Temporada (${awards.userHonorees.length} ${
        awards.userHonorees.length === 1 ? 'atleta' : 'atletas'
      })`,
      recipientName: awards.userHonorees.map((u) => u.player.name).slice(0, 3).join(', '),
      amount: perPlayer * awards.userHonorees.length,
      category: 'BEST_XI',
    });
  }

  if (managerAwards?.managerOfTheSeason?.isUser) {
    items.push({
      id: `mgr_${userClubId}`,
      label: 'Melhor Técnico da Temporada',
      recipientName: managerAwards.managerOfTheSeason.managerName,
      amount: scale(1_500_000),
      category: 'MANAGER',
    });
  }

  if (ballonDor?.winner?.clubId === userClubId) {
    items.push({
      id: `ballondor_${ballonDor.winner.playerId}`,
      label: 'Bola de Ouro Mundial',
      recipientName: ballonDor.winner.playerName,
      amount: 8_000_000,
      category: 'BALLON_DOR',
    });
  } else if (ballonDor?.goldenBoyU21?.clubId === userClubId) {
    items.push({
      id: `goldenboy_${ballonDor.goldenBoyU21.playerId}`,
      label: 'Golden Boy Sub-21 Mundial',
      recipientName: ballonDor.goldenBoyU21.playerName,
      amount: 2_500_000,
      category: 'BALLON_DOR',
    });
  }

  return {
    items,
    totalAmount: items.reduce((sum, it) => sum + it.amount, 0),
  };
}

// ============================================================================
// 4. HALL DA FAMA PERSISTENTE + CURRÍCULO DO JOGADOR + VALORIZAÇÃO + BÔNUS
// ============================================================================

export function emptyCareerAwards(): PlayerCareerAwards {
  return {
    motmCount: 0,
    totwCount: 0,
    bestXICount: 0,
    topScorerCount: 0,
    topAssisterCount: 0,
    mvpCount: 0,
    bestGkCount: 0,
    revelationCount: 0,
    ballonDorCount: 0,
    goldenBoyCount: 0,
    playerOfMonthCount: 0,
    honors: [],
  };
}

export function getUserPrimaryCompetitionPayload(state: GameSave): {
  competitionId: CompetitionType;
  competitionName: string;
  fixtures: Fixture[];
  standings: Standing[];
  isBrasileiraoAD: boolean;
} {
  const userClub = state.clubs.find((c) => c.id === state.userClubId);
  const div = userClub?.division || 'A';

  if (div === 'EU' && userClub) {
    const euId = getClubEuropeanLeagueId(userClub) || 'eng_premier';
    return {
      competitionId: euId,
      competitionName: EUROPEAN_LEAGUES_META[euId]?.name || 'Liga Europeia',
      fixtures: state.fixturesEurope?.[euId] || [],
      standings: state.standingsEurope?.[euId] || [],
      isBrasileiraoAD: false,
    };
  }
  if (div === 'SA' && userClub) {
    const saId = getClubSouthAmericanLeagueId(userClub) || 'liga_arg';
    return {
      competitionId: saId,
      competitionName: SOUTH_AMERICAN_LEAGUES_META[saId]?.name || 'Liga Sul-Americana',
      fixtures: state.fixturesSouthAmerica?.[saId] || [],
      standings: state.standingsSouthAmerica?.[saId] || [],
      isBrasileiraoAD: false,
    };
  }
  if (div === 'WL' && userClub) {
    const wlId = getClubWorldLeagueId(userClub) || 'usa_mls';
    return {
      competitionId: wlId,
      competitionName: WORLD_LEAGUES_META[wlId]?.name || 'Liga Internacional',
      fixtures: state.fixturesWorldLeagues?.[wlId] || [],
      standings: state.standingsWorldLeagues?.[wlId] || [],
      isBrasileiraoAD: false,
    };
  }
  if (div === 'B') {
    return {
      competitionId: 'serie_b',
      competitionName: COMPETITIONS_CATALOG.serie_b.name,
      fixtures: state.fixturesB || [],
      standings: state.standingsB || [],
      isBrasileiraoAD: true,
    };
  }
  if (div === 'C') {
    return {
      competitionId: 'serie_c',
      competitionName: COMPETITIONS_CATALOG.serie_c.name,
      fixtures: state.fixturesC || [],
      standings: state.standingsC || [],
      isBrasileiraoAD: true,
    };
  }
  if (div === 'D') {
    return {
      competitionId: 'serie_d',
      competitionName: COMPETITIONS_CATALOG.serie_d.name,
      fixtures: state.fixturesD || [],
      standings: state.standingsD || [],
      isBrasileiraoAD: true,
    };
  }
  if (div === 'EST') {
    return {
      competitionId: 'estadual',
      competitionName: COMPETITIONS_CATALOG.estadual.name,
      fixtures: state.fixturesEstadual || [],
      standings: state.standingsEstadual || [],
      isBrasileiraoAD: false,
    };
  }
  return {
    competitionId: 'serie_a',
    competitionName: COMPETITIONS_CATALOG.serie_a.name,
    fixtures: state.fixturesA || [],
    standings: state.standingsA || [],
    isBrasileiraoAD: true,
  };
}

/**
 * Runs at season end:
 * 1) Archives the official Season Best XI, MVP, Top Scorer, Top Assister, Best GK,
 *    Revelation U-21, and Best Manager into `seasonBestXIHistory` (Hall of Fame).
 * 2) Stamps persistent `careerAwards` onto honored players (including MOTM totals,
 *    Player of the Month count, Best XI, and Ballon d'Or / Golden Boy).
 * 3) Applies Market Value boost (+8% to +20%) and Morale boost ('Excelente') to honored players.
 * 4) Pays out individual & Best XI & Best Manager financial bonuses to the user club + sends Inbox Gala report.
 */
export function archiveSeasonBestXIAndApplyCareerAwards(
  state: GameSave,
  seasonYear: number,
  recordedAtDate: string,
  worldBallonDorAward?: WorldBallonDorAward | null
): {
  updatedState: GameSave;
  archiveEntry: SeasonBestXIArchiveEntry | null;
  bonusPaid: number;
} {
  const existingHistory = state.seasonBestXIHistory || [];
  const primary = getUserPrimaryCompetitionPayload(state);
  const archiveId = `${seasonYear}_${primary.competitionId}`;

  if (existingHistory.some((e) => e.id === archiveId)) {
    return {
      updatedState: state,
      archiveEntry: existingHistory.find((e) => e.id === archiveId) || null,
      bonusPaid: 0,
    };
  }

  const { entries, summary } = computeCompetitionPlayerStats(primary.fixtures, state.clubs);
  if (summary.playedMatches === 0 || entries.length === 0) {
    return { updatedState: state, archiveEntry: null, bonusPaid: 0 };
  }

  const awards = buildSeasonAwardsAndBestXI({
    entries,
    summary,
    standings: primary.standings,
    userClubId: state.userClubId,
  });

  const managerAwards = computeBestManagerAwards({
    standings: primary.standings,
    fixtures: primary.fixtures,
    clubs: state.clubs,
    userClubId: state.userClubId,
    userManagerName: state.managerName,
  });

  const monthlyAwards = computePlayerOfTheMonthAwards(
    primary.fixtures,
    state.clubs,
    state.userClubId
  );

  // Exclude the 4 Brasileirão awards already paid by individualAwardsEngine to avoid double payout
  const bonusReport = computeIndividualAwardFinancialBonuses({
    competitionId: primary.competitionId,
    awards,
    managerAwards,
    ballonDor: worldBallonDorAward,
    userClubId: state.userClubId,
    excludeBrasileiraoCoreFour: primary.isBrasileiraoAD,
  });

  const leaderStanding = primary.standings[0];
  const leaderClub = leaderStanding
    ? state.clubs.find((c) => c.id === leaderStanding.teamId)
    : undefined;

  const archiveEntry: SeasonBestXIArchiveEntry = {
    id: archiveId,
    year: seasonYear,
    competitionId: primary.competitionId,
    competitionName: primary.competitionName,
    recordedAtDate,
    bestTeam:
      leaderStanding && leaderClub
        ? {
            clubId: leaderClub.id,
            clubName: leaderClub.name,
            clubShortName: leaderClub.shortName,
            points: leaderStanding.points,
            played: leaderStanding.played,
            won: leaderStanding.won,
            drawn: leaderStanding.drawn,
            lost: leaderStanding.lost,
            goalsFor: leaderStanding.goalsFor,
            goalsAgainst: leaderStanding.goalsAgainst,
            userWon: leaderClub.id === state.userClubId,
          }
        : undefined,
    playerOfTheSeason: awards.playerOfTheSeason
      ? {
          playerId: awards.playerOfTheSeason.player.id,
          playerName: awards.playerOfTheSeason.player.name,
          clubId: awards.playerOfTheSeason.club.id,
          clubShortName: awards.playerOfTheSeason.club.shortName,
          avgRating: awards.playerOfTheSeason.avgRating,
          goals: awards.playerOfTheSeason.goals,
          assists: awards.playerOfTheSeason.assists,
          motmCount: awards.playerOfTheSeason.motmCount,
          userWon: awards.playerOfTheSeason.club.id === state.userClubId,
        }
      : undefined,
    topScorer: awards.topScorer
      ? {
          playerId: awards.topScorer.player.id,
          playerName: awards.topScorer.player.name,
          clubId: awards.topScorer.club.id,
          clubShortName: awards.topScorer.club.shortName,
          goals: awards.topScorer.goals,
          matches: awards.topScorer.matchesPlayed,
          userWon: awards.topScorer.club.id === state.userClubId,
        }
      : undefined,
    topAssister: awards.topAssister
      ? {
          playerId: awards.topAssister.player.id,
          playerName: awards.topAssister.player.name,
          clubId: awards.topAssister.club.id,
          clubShortName: awards.topAssister.club.shortName,
          assists: awards.topAssister.assists,
          matches: awards.topAssister.matchesPlayed,
          userWon: awards.topAssister.club.id === state.userClubId,
        }
      : undefined,
    bestGoalkeeper: awards.bestGoalkeeper
      ? {
          playerId: awards.bestGoalkeeper.player.id,
          playerName: awards.bestGoalkeeper.player.name,
          clubId: awards.bestGoalkeeper.club.id,
          clubShortName: awards.bestGoalkeeper.club.shortName,
          cleanSheets: awards.bestGoalkeeper.cleanSheets,
          saves: awards.bestGoalkeeper.saves,
          avgRating: awards.bestGoalkeeper.avgRating,
          userWon: awards.bestGoalkeeper.club.id === state.userClubId,
        }
      : undefined,
    revelationU21: awards.revelationU21
      ? {
          playerId: awards.revelationU21.player.id,
          playerName: awards.revelationU21.player.name,
          clubId: awards.revelationU21.club.id,
          clubShortName: awards.revelationU21.club.shortName,
          age: awards.revelationU21.player.age,
          goals: awards.revelationU21.goals,
          assists: awards.revelationU21.assists,
          avgRating: awards.revelationU21.avgRating,
          userWon: awards.revelationU21.club.id === state.userClubId,
        }
      : undefined,
    bestManager: managerAwards.managerOfTheSeason
      ? {
          managerName: managerAwards.managerOfTheSeason.managerName,
          clubId: managerAwards.managerOfTheSeason.club.id,
          clubShortName: managerAwards.managerOfTheSeason.club.shortName,
          winRatePct: managerAwards.managerOfTheSeason.winRatePct,
          points: managerAwards.managerOfTheSeason.points,
          overperformanceDelta: managerAwards.managerOfTheSeason.overperformanceDelta,
          userWon: managerAwards.managerOfTheSeason.isUser,
        }
      : undefined,
    bestXI: awards.bestXI.map((slot) => ({
      slotLabel: slot.slotLabel,
      playerId: slot.player.id,
      playerName: slot.player.name,
      clubId: slot.club.id,
      clubShortName: slot.club.shortName,
      clubColors: slot.club.colors,
      avgRating: slot.avgRating,
      goals: slot.goals,
      assists: slot.assists,
      motmCount: slot.motmCount,
      isPlayerOfTheSeason: slot.isPlayerOfTheSeason,
    })),
    userClubAwardBonusPaid: bonusReport.totalAmount,
  };

  // Build maps for stamping careerAwards + market value boosts
  const motmByPlayerId = new Map<string, number>();
  for (const e of entries) {
    if (e.motmCount > 0) motmByPlayerId.set(e.player.id, e.motmCount);
  }
  const pomCountByPlayerId = new Map<string, number>();
  for (const m of monthlyAwards.months) {
    pomCountByPlayerId.set(m.player.id, (pomCountByPlayerId.get(m.player.id) || 0) + 1);
  }

  const bestXIIds = new Set(awards.bestXI.map((s) => s.player.id));
  const mvpId = awards.playerOfTheSeason?.player.id;
  const scorerId = awards.topScorer?.player.id;
  const assisterId = awards.topAssister?.player.id;
  const gkId = awards.bestGoalkeeper?.player.id;
  const revId = awards.revelationU21?.player.id;
  const bdWinnerId = worldBallonDorAward?.winner?.playerId;
  const gbWinnerId = worldBallonDorAward?.goldenBoyU21?.playerId;

  const updatedClubs = state.clubs.map((club) => {
    let clubChanged = false;
    const updatedSquad = club.squad.map((p) => {
      const motmDelta = motmByPlayerId.get(p.id) || 0;
      const pomDelta = pomCountByPlayerId.get(p.id) || 0;
      const inBestXI = bestXIIds.has(p.id);
      const isMvp = p.id === mvpId;
      const isScorer = p.id === scorerId;
      const isAssister = p.id === assisterId;
      const isGk = p.id === gkId;
      const isRev = p.id === revId;
      const isBd = p.id === bdWinnerId;
      const isGb = p.id === gbWinnerId;

      if (
        !motmDelta &&
        !pomDelta &&
        !inBestXI &&
        !isMvp &&
        !isScorer &&
        !isAssister &&
        !isGk &&
        !isRev &&
        !isBd &&
        !isGb
      ) {
        return p;
      }

      clubChanged = true;
      const prev = p.careerAwards || emptyCareerAwards();
      const newHonors: PlayerAwardHonor[] = [...(prev.honors || [])];
      const pushHonor = (h: PlayerAwardHonor) => {
        if (!newHonors.some((ex) => ex.id === h.id)) {
          newHonors.unshift(h);
        }
      };

      if (isBd) {
        pushHonor({
          id: `${seasonYear}_bd_${p.id}`,
          year: seasonYear,
          type: 'BALLON_DOR',
          title: 'Bola de Ouro Mundial',
          competitionName: 'Futebol Mundial',
          clubName: club.shortName,
          statSummary: `${p.goals}G · ${p.assists}A`,
        });
      }
      if (isGb) {
        pushHonor({
          id: `${seasonYear}_gb_${p.id}`,
          year: seasonYear,
          type: 'GOLDEN_BOY',
          title: 'Golden Boy Sub-21 Mundial',
          competitionName: 'Futebol Mundial',
          clubName: club.shortName,
        });
      }
      if (isMvp) {
        pushHonor({
          id: `${seasonYear}_mvp_${primary.competitionId}_${p.id}`,
          year: seasonYear,
          type: 'SEASON_MVP',
          title: 'Melhor Jogador da Temporada',
          competitionName: primary.competitionName,
          clubName: club.shortName,
          statSummary: `Nota ${awards.playerOfTheSeason?.avgRating.toFixed(2)}`,
        });
      }
      if (isScorer && awards.topScorer) {
        pushHonor({
          id: `${seasonYear}_scorer_${primary.competitionId}_${p.id}`,
          year: seasonYear,
          type: 'TOP_SCORER',
          title: 'Artilheiro do Campeonato',
          competitionName: primary.competitionName,
          clubName: club.shortName,
          statSummary: `${awards.topScorer.goals} gols`,
        });
      }
      if (isAssister && awards.topAssister) {
        pushHonor({
          id: `${seasonYear}_assist_${primary.competitionId}_${p.id}`,
          year: seasonYear,
          type: 'TOP_ASSISTER',
          title: 'Rei das Assistências',
          competitionName: primary.competitionName,
          clubName: club.shortName,
          statSummary: `${awards.topAssister.assists} assistências`,
        });
      }
      if (isGk && awards.bestGoalkeeper) {
        pushHonor({
          id: `${seasonYear}_gk_${primary.competitionId}_${p.id}`,
          year: seasonYear,
          type: 'BEST_GK',
          title: 'Melhor Goleiro (Luva de Ouro)',
          competitionName: primary.competitionName,
          clubName: club.shortName,
          statSummary: `${awards.bestGoalkeeper.cleanSheets} jogos sem sofrer gol`,
        });
      }
      if (isRev) {
        pushHonor({
          id: `${seasonYear}_rev_${primary.competitionId}_${p.id}`,
          year: seasonYear,
          type: 'REVELATION',
          title: 'Revelação Sub-21',
          competitionName: primary.competitionName,
          clubName: club.shortName,
        });
      }
      if (inBestXI) {
        pushHonor({
          id: `${seasonYear}_bxi_${primary.competitionId}_${p.id}`,
          year: seasonYear,
          type: 'BEST_XI',
          title: 'Melhor 11 da Temporada',
          competitionName: primary.competitionName,
          clubName: club.shortName,
        });
      }

      // Valorização de mercado + boost de moral por prêmios individuais
      let marketBoostPct = 0;
      if (isBd) marketBoostPct += 0.14;
      if (isMvp && !primary.isBrasileiraoAD) marketBoostPct += 0.15;
      if (isScorer && !primary.isBrasileiraoAD) marketBoostPct += 0.12;
      if (isAssister) marketBoostPct += 0.10;
      if (inBestXI) marketBoostPct += 0.08;
      if (isRev && !primary.isBrasileiraoAD) marketBoostPct += 0.14;
      marketBoostPct = Math.min(0.28, marketBoostPct);

      const boostedMarketValue =
        marketBoostPct > 0
          ? Math.round((p.marketValue * (1 + marketBoostPct)) / 50_000) * 50_000
          : p.marketValue;
      const honoredSignificantly = inBestXI || isMvp || isScorer || isAssister || isBd || isGb;

      return {
        ...p,
        marketValue: boostedMarketValue,
        morale: honoredSignificantly ? ('Excelente' as const) : p.morale,
        careerAwards: {
          motmCount: prev.motmCount + motmDelta,
          totwCount: prev.totwCount,
          bestXICount: prev.bestXICount + (inBestXI ? 1 : 0),
          topScorerCount: prev.topScorerCount + (isScorer ? 1 : 0),
          topAssisterCount: prev.topAssisterCount + (isAssister ? 1 : 0),
          mvpCount: prev.mvpCount + (isMvp ? 1 : 0),
          bestGkCount: prev.bestGkCount + (isGk ? 1 : 0),
          revelationCount: prev.revelationCount + (isRev ? 1 : 0),
          ballonDorCount: prev.ballonDorCount + (isBd ? 1 : 0),
          goldenBoyCount: prev.goldenBoyCount + (isGb ? 1 : 0),
          playerOfMonthCount: prev.playerOfMonthCount + pomDelta,
          honors: newHonors.slice(0, 30),
        },
      };
    });

    const isUser = club.id === state.userClubId;
    const shouldCreditBonus = isUser && bonusReport.totalAmount > 0;

    if (!clubChanged && !shouldCreditBonus) return club;

    return {
      ...club,
      squad: updatedSquad,
      finances: shouldCreditBonus
        ? recordFinanceLedgerMutation(club.finances, {
            date: recordedAtDate,
            category: 'PRIZES',
            type: 'INCOME',
            amount: bonusReport.totalAmount,
            description: `Prêmios Individuais & Melhor 11 (${primary.competitionName} ${seasonYear})`,
            applyToBalance: true,
          })
        : club.finances,
    };
  });

  const extraMessages: InboxMessage[] = [];
  if (bonusReport.totalAmount > 0) {
    const fmt = (v: number) =>
      new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        maximumFractionDigits: 0,
      }).format(v);
    extraMessages.push({
      id: `awards_gala_bonus_${seasonYear}_${primary.competitionId}`,
      round: state.currentRound,
      date: recordedAtDate,
      title: `Premiação da Temporada ${seasonYear}: +${fmt(bonusReport.totalAmount)} em Bônus!`,
      message: `Seus destaques em ${primary.competitionName} renderam bônus oficiais ao caixa e valorizaram o elenco: ${bonusReport.items
        .map((it) => `${it.label} (${it.recipientName}: ${fmt(it.amount)})`)
        .join(' · ')}. Confira o histórico completo na aba Melhor 11 & Prêmios → Hall da Fama.`,
      type: 'AWARD',
      read: false,
    });
  }

  return {
    updatedState: {
      ...state,
      clubs: updatedClubs,
      seasonBestXIHistory: [archiveEntry, ...existingHistory].sort(
        (a, b) => b.year - a.year
      ),
      inbox: [...extraMessages, ...state.inbox],
    },
    archiveEntry,
    bonusPaid: bonusReport.totalAmount,
  };
}

export type BestXIFormationId = '4-3-3' | '4-4-2' | '3-5-2';

export interface FormationBestXISlot {
  slotLabel: string;
  line: 'gk' | 'def' | 'mid' | 'fwd';
  player: Player;
  club: Club;
  avgRating: number;
  goals: number;
  assists: number;
  motmCount: number;
  isPlayerOfTheSeason: boolean;
}

/**
 * Dynamically builds the Season Best XI in 4-3-3, 4-4-2, or 3-5-2
 * from real competition player stats, ensuring no duplicate players.
 */
export function buildBestXIForFormation(
  entries: CompetitionPlayerStatEntry[],
  formation: BestXIFormationId,
  playerOfTheSeasonId?: string | null
): FormationBestXISlot[] {
  if (entries.length === 0) return [];

  const scoreOf = (e: CompetitionPlayerStatEntry) =>
    e.avgRating * 14 +
    e.goals * 2.1 +
    e.assists * 1.6 +
    e.motmCount * 3.2 +
    e.cleanSheets * (e.player.position === 'GK' ? 1.8 : 0.4) +
    Math.min(12, e.matchesPlayed * 0.5);

  const sorted = [...entries].sort((a, b) => scoreOf(b) - scoreOf(a));
  const used = new Set<string>();

  const pickBest = (
    preferredPositions: Array<Player['position']>,
    preferredRoles?: string[]
  ): CompetitionPlayerStatEntry | null => {
    if (preferredRoles && preferredRoles.length > 0) {
      const exact = sorted.find(
        (e) =>
          !used.has(e.player.id) &&
          preferredPositions.includes(e.player.position) &&
          preferredRoles.includes(e.player.detailedRole || '')
      );
      if (exact) {
        used.add(exact.player.id);
        return exact;
      }
    }
    const posMatch = sorted.find(
      (e) => !used.has(e.player.id) && preferredPositions.includes(e.player.position)
    );
    if (posMatch) {
      used.add(posMatch.player.id);
      return posMatch;
    }
    const anyLeft = sorted.find((e) => !used.has(e.player.id));
    if (anyLeft) {
      used.add(anyLeft.player.id);
      return anyLeft;
    }
    return null;
  };

  const templates: Record<
    BestXIFormationId,
    Array<{
      slotLabel: string;
      line: 'gk' | 'def' | 'mid' | 'fwd';
      pos: Array<Player['position']>;
      roles?: string[];
    }>
  > = {
    '4-3-3': [
      { slotLabel: 'GOL', line: 'gk', pos: ['GK'] },
      { slotLabel: 'LE', line: 'def', pos: ['DF'], roles: ['LE', 'ALA'] },
      { slotLabel: 'ZAG', line: 'def', pos: ['DF'], roles: ['ZAG'] },
      { slotLabel: 'ZAG', line: 'def', pos: ['DF'], roles: ['ZAG'] },
      { slotLabel: 'LD', line: 'def', pos: ['DF'], roles: ['LD', 'ALA'] },
      { slotLabel: 'VOL', line: 'mid', pos: ['MF'], roles: ['VOL'] },
      { slotLabel: 'MC', line: 'mid', pos: ['MF'], roles: ['MC', 'MEI'] },
      { slotLabel: 'MEI', line: 'mid', pos: ['MF'], roles: ['MEI', 'MC'] },
      { slotLabel: 'PE', line: 'fwd', pos: ['FW', 'MF'], roles: ['PE', 'SA', 'ME'] },
      { slotLabel: 'ATA', line: 'fwd', pos: ['FW'], roles: ['CA', 'SA'] },
      { slotLabel: 'PD', line: 'fwd', pos: ['FW', 'MF'], roles: ['PD', 'SA', 'MD'] },
    ],
    '4-4-2': [
      { slotLabel: 'GOL', line: 'gk', pos: ['GK'] },
      { slotLabel: 'LE', line: 'def', pos: ['DF'], roles: ['LE', 'ALA'] },
      { slotLabel: 'ZAG', line: 'def', pos: ['DF'], roles: ['ZAG'] },
      { slotLabel: 'ZAG', line: 'def', pos: ['DF'], roles: ['ZAG'] },
      { slotLabel: 'LD', line: 'def', pos: ['DF'], roles: ['LD', 'ALA'] },
      { slotLabel: 'ME', line: 'mid', pos: ['MF', 'FW'], roles: ['ME', 'PE', 'MEI'] },
      { slotLabel: 'VOL', line: 'mid', pos: ['MF'], roles: ['VOL', 'MC'] },
      { slotLabel: 'MC', line: 'mid', pos: ['MF'], roles: ['MC', 'MEI'] },
      { slotLabel: 'MD', line: 'mid', pos: ['MF', 'FW'], roles: ['MD', 'PD', 'MEI'] },
      { slotLabel: 'ATA', line: 'fwd', pos: ['FW'], roles: ['CA', 'SA'] },
      { slotLabel: 'ATA', line: 'fwd', pos: ['FW'], roles: ['SA', 'CA', 'PE', 'PD'] },
    ],
    '3-5-2': [
      { slotLabel: 'GOL', line: 'gk', pos: ['GK'] },
      { slotLabel: 'ZAG', line: 'def', pos: ['DF'], roles: ['ZAG', 'LE'] },
      { slotLabel: 'ZAG', line: 'def', pos: ['DF'], roles: ['ZAG'] },
      { slotLabel: 'ZAG', line: 'def', pos: ['DF'], roles: ['ZAG', 'LD'] },
      { slotLabel: 'ALE', line: 'mid', pos: ['DF', 'MF'], roles: ['LE', 'ME', 'PE'] },
      { slotLabel: 'VOL', line: 'mid', pos: ['MF'], roles: ['VOL'] },
      { slotLabel: 'MC', line: 'mid', pos: ['MF'], roles: ['MC'] },
      { slotLabel: 'MEI', line: 'mid', pos: ['MF'], roles: ['MEI', 'MC'] },
      { slotLabel: 'ALD', line: 'mid', pos: ['DF', 'MF'], roles: ['LD', 'MD', 'PD'] },
      { slotLabel: 'ATA', line: 'fwd', pos: ['FW'], roles: ['CA'] },
      { slotLabel: 'ATA', line: 'fwd', pos: ['FW'], roles: ['SA', 'CA', 'PE', 'PD'] },
    ],
  };

  const result: FormationBestXISlot[] = [];
  for (const spec of templates[formation]) {
    const picked = pickBest(spec.pos, spec.roles);
    if (!picked) continue;
    result.push({
      slotLabel: spec.slotLabel,
      line: spec.line,
      player: picked.player,
      club: picked.club,
      avgRating: picked.avgRating,
      goals: picked.goals,
      assists: picked.assists,
      motmCount: picked.motmCount,
      isPlayerOfTheSeason: Boolean(
        playerOfTheSeasonId && picked.player.id === playerOfTheSeasonId
      ),
    });
  }
  return result;
}
