import {
  Club,
  PreSeasonCupId,
  PreSeasonFixture,
  PreSeasonHistoryRecord,
  PreSeasonTeamStanding,
  PreSeasonTournamentState,
} from '../types/game';
import { recordFinanceLedgerMutation } from './financialFairPlayEngine';

export interface PreSeasonCupCatalogEntry {
  cupId: PreSeasonCupId;
  cupName: string;
  locationLabel: string;
  difficultyLabel: 'Regional' | 'Continental' | 'Internacional' | 'Elite Mundial';
  description: string;
  prizeChampion: number;
  prizeRunnerUp: number;
  prizeParticipation: number;
  minReputationHint: number;
}

export const PRESEASON_TOURNAMENTS_CATALOG: PreSeasonCupCatalogEntry[] = [
  {
    cupId: 'copa_verao_br',
    cupName: 'Copa Verão Brasil',
    locationLabel: 'Rio de Janeiro & São Paulo',
    difficultyLabel: 'Regional',
    description: 'Quadrangular nacional de preparação com ritmo forte, zero desgaste de viagem e boa chance de testar promessas da base.',
    prizeChampion: 2_500_000,
    prizeRunnerUp: 1_200_000,
    prizeParticipation: 650_000,
    minReputationHint: 40,
  },
  {
    cupId: 'desafio_sulamericano',
    cupName: 'Desafio Sul-Americano',
    locationLabel: 'Montevidéu & Buenos Aires',
    difficultyLabel: 'Continental',
    description: 'Torneio de verão contra rivais tradicionais da América do Sul em clima de Libertadores.',
    prizeChampion: 4_800_000,
    prizeRunnerUp: 2_300_000,
    prizeParticipation: 1_100_000,
    minReputationHint: 60,
  },
  {
    cupId: 'florida_cup_usa',
    cupName: 'Torneio da Flórida',
    locationLabel: 'Orlando & Miami (EUA)',
    difficultyLabel: 'Internacional',
    description: 'Turnê norte-americana com alta visibilidade internacional, grandes cotas de patrocínio e estádios cheios.',
    prizeChampion: 7_500_000,
    prizeRunnerUp: 3_800_000,
    prizeParticipation: 2_000_000,
    minReputationHint: 72,
  },
  {
    cupId: 'supercopa_europa',
    cupName: 'Supercopa Internacional de Verão',
    locationLabel: 'Londres & Madri (Europa)',
    difficultyLabel: 'Elite Mundial',
    description: 'Quadrangular de altíssimo nível técnico contra potências mundiais. Premiação máxima nos cofres.',
    prizeChampion: 12_000_000,
    prizeRunnerUp: 6_200_000,
    prizeParticipation: 3_400_000,
    minReputationHint: 82,
  },
];

function avgClubOvr(club: Club): number {
  if (!club.squad.length) return 68;
  const top14 = [...club.squad].sort((a, b) => b.overall - a.overall).slice(0, 14);
  return Math.round(top14.reduce((sum, p) => sum + p.overall, 0) / top14.length);
}

function selectOpponentsForCup(
  cupId: PreSeasonCupId,
  userClub: Club,
  allClubs: Club[]
): Club[] {
  const others = allClubs.filter((c) => c.id !== userClub.id && c.squad.length >= 11);
  let pool: Club[] = [];

  if (cupId === 'copa_verao_br') {
    pool = others.filter((c) => c.division === userClub.division || c.division === 'A' || c.division === 'B');
  } else if (cupId === 'desafio_sulamericano') {
    pool = others.filter((c) => c.division === 'SA' || c.division === 'A');
  } else if (cupId === 'florida_cup_usa') {
    pool = others.filter((c) => c.division === 'WL' || c.division === 'EU' || c.division === 'A' || c.division === 'SA');
  } else {
    pool = others.filter((c) => c.division === 'EU' || c.reputation >= 80);
  }

  if (pool.length < 3) {
    pool = others;
  }

  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 3);
}

function sortPreSeasonStandings(rows: PreSeasonTeamStanding[]): PreSeasonTeamStanding[] {
  return [...rows].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    const gdA = a.goalsFor - a.goalsAgainst;
    const gdB = b.goalsFor - b.goalsAgainst;
    if (gdB !== gdA) return gdB - gdA;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    return a.clubName.localeCompare(b.clubName);
  });
}

export function startPreSeasonTournament(params: {
  cupId: PreSeasonCupId;
  year: number;
  userClub: Club;
  allClubs: Club[];
  useYouthAndReserves: boolean;
}): PreSeasonTournamentState {
  const { cupId, year, userClub, allClubs, useYouthAndReserves } = params;
  const meta =
    PRESEASON_TOURNAMENTS_CATALOG.find((c) => c.cupId === cupId) || PRESEASON_TOURNAMENTS_CATALOG[0];

  const opponents = selectOpponentsForCup(cupId, userClub, allClubs);
  const participants = [userClub, ...opponents];
  const ids = participants.map((c) => c.id);

  // 4-team single round-robin (3 rounds, 2 fixtures per round)
  const pairings: Array<{ round: 1 | 2 | 3; h: number; a: number }> = [
    { round: 1, h: 0, a: 1 },
    { round: 1, h: 2, a: 3 },
    { round: 2, h: 0, a: 2 },
    { round: 2, h: 1, a: 3 },
    { round: 3, h: 3, a: 0 },
    { round: 3, h: 1, a: 2 },
  ];

  const fixtures: PreSeasonFixture[] = pairings.map((pair, idx) => ({
    id: `ps_${year}_${cupId}_r${pair.round}_${idx}`,
    round: pair.round,
    homeClubId: ids[pair.h],
    awayClubId: ids[pair.a],
    played: false,
  }));

  const standings: PreSeasonTeamStanding[] = participants.map((c) => ({
    clubId: c.id,
    clubName: c.name,
    clubShortName: c.shortName,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    points: 0,
  }));

  return {
    year,
    cupId: meta.cupId,
    cupName: meta.cupName,
    locationLabel: meta.locationLabel,
    prizeChampion: meta.prizeChampion,
    prizeRunnerUp: meta.prizeRunnerUp,
    prizeParticipation: meta.prizeParticipation,
    useYouthAndReserves,
    participantClubIds: ids,
    fixtures,
    standings,
    currentRound: 1,
    completed: false,
  };
}

function simulatePreSeasonMatch(
  home: Club,
  away: Club,
  userClubId: string,
  useYouthAndReserves: boolean
): {
  homeScore: number;
  awayScore: number;
  scorers: Array<{ playerName: string; clubId: string; minute: number }>;
} {
  let homeStr = avgClubOvr(home) + 1.5;
  let awayStr = avgClubOvr(away);
  if (useYouthAndReserves) {
    if (home.id === userClubId) homeStr -= 2.5;
    if (away.id === userClubId) awayStr -= 2.5;
  }

  const diff = (homeStr - awayStr) / 14;
  const homeLambda = Math.max(0.45, Math.min(3.4, 1.35 + diff * 0.8 + (Math.random() - 0.45) * 0.7));
  const awayLambda = Math.max(0.4, Math.min(3.2, 1.2 - diff * 0.75 + (Math.random() - 0.45) * 0.7));

  const sampleGoals = (lambda: number) => {
    let g = 0;
    const L = Math.exp(-lambda);
    let p = 1;
    while (g < 6) {
      p *= Math.random();
      if (p <= L) break;
      g++;
    }
    return g;
  };

  const homeScore = sampleGoals(homeLambda);
  const awayScore = sampleGoals(awayLambda);

  const pickScorer = (club: Club): string => {
    const attackers = club.squad.filter((p) => p.position === 'FW' || p.position === 'MF');
    const pool = attackers.length > 0 ? attackers : club.squad;
    if (!pool.length) return 'Atacante';
    if (useYouthAndReserves && club.id === userClubId) {
      const youngOrBench = pool.filter((p) => p.age <= 23 || !p.isStarter);
      const usePool = youngOrBench.length > 0 ? youngOrBench : pool;
      return usePool[Math.floor(Math.random() * usePool.length)].name;
    }
    const sorted = [...pool].sort((a, b) => b.overall - a.overall).slice(0, 6);
    return sorted[Math.floor(Math.random() * sorted.length)].name;
  };

  const scorers: Array<{ playerName: string; clubId: string; minute: number }> = [];
  for (let i = 0; i < homeScore; i++) {
    scorers.push({
      playerName: pickScorer(home),
      clubId: home.id,
      minute: Math.max(2, Math.min(90, Math.floor(Math.random() * 88) + 2)),
    });
  }
  for (let i = 0; i < awayScore; i++) {
    scorers.push({
      playerName: pickScorer(away),
      clubId: away.id,
      minute: Math.max(2, Math.min(90, Math.floor(Math.random() * 88) + 2)),
    });
  }
  scorers.sort((a, b) => a.minute - b.minute);

  return { homeScore, awayScore, scorers };
}

export function simulateNextPreSeasonRound(params: {
  tournament: PreSeasonTournamentState;
  userClub: Club;
  allClubs: Club[];
  date: string;
}): {
  updatedTournament: PreSeasonTournamentState;
  updatedUserClub: Club;
  completedHistoryRecord: PreSeasonHistoryRecord | null;
  roundHeadline: string;
} {
  const { tournament, userClub, allClubs, date } = params;
  if (tournament.completed || tournament.currentRound > 3) {
    return {
      updatedTournament: tournament,
      updatedUserClub: userClub,
      completedHistoryRecord: null,
      roundHeadline: 'Torneio de pré-temporada já encerrado.',
    };
  }

  const clubMap = new Map(allClubs.map((c) => [c.id, c]));
  clubMap.set(userClub.id, userClub);

  const standingsMap = new Map(tournament.standings.map((s) => [s.clubId, { ...s }]));
  const roundToPlay = tournament.currentRound;
  let userResultLine = '';

  const nextFixtures = tournament.fixtures.map((fix) => {
    if (fix.round !== roundToPlay || fix.played) return fix;
    const home = clubMap.get(fix.homeClubId);
    const away = clubMap.get(fix.awayClubId);
    if (!home || !away) return fix;

    const sim = simulatePreSeasonMatch(home, away, userClub.id, tournament.useYouthAndReserves);
    const sHome = standingsMap.get(home.id);
    const sAway = standingsMap.get(away.id);
    if (sHome && sAway) {
      sHome.played += 1;
      sAway.played += 1;
      sHome.goalsFor += sim.homeScore;
      sHome.goalsAgainst += sim.awayScore;
      sAway.goalsFor += sim.awayScore;
      sAway.goalsAgainst += sim.homeScore;
      if (sim.homeScore > sim.awayScore) {
        sHome.won += 1;
        sHome.points += 3;
        sAway.lost += 1;
      } else if (sim.homeScore < sim.awayScore) {
        sAway.won += 1;
        sAway.points += 3;
        sHome.lost += 1;
      } else {
        sHome.drawn += 1;
        sAway.drawn += 1;
        sHome.points += 1;
        sAway.points += 1;
      }
    }

    if (home.id === userClub.id || away.id === userClub.id) {
      userResultLine = `${home.shortName} ${sim.homeScore} x ${sim.awayScore} ${away.shortName}`;
    }

    return {
      ...fix,
      played: true,
      homeScore: sim.homeScore,
      awayScore: sim.awayScore,
      scorers: sim.scorers,
    };
  });

  const sortedStandings = sortPreSeasonStandings(Array.from(standingsMap.values()));
  const nextRound = roundToPlay + 1;
  const finished = nextRound > 3;

  let updatedUserClub = { ...userClub };
  let completedHistoryRecord: PreSeasonHistoryRecord | null = null;
  const developedYouthNames: string[] = [...(tournament.developedYouthNames || [])];

  // Match fitness & rhythm boost each pre-season round
  updatedUserClub = {
    ...updatedUserClub,
    squad: updatedUserClub.squad.map((p) => {
      const isStarter = p.isStarter;
      const isYoungOrReserve = p.age <= 22 || !isStarter;
      const pot = p.potential ?? Math.min(99, p.overall + 4);
      // Youth/Reserve toggle gives +1 OVR chance to up to 2 U-22 prospects at tournament end
      let nextOvr = p.overall;
      if (
        finished &&
        tournament.useYouthAndReserves &&
        isYoungOrReserve &&
        p.age <= 22 &&
        p.overall < pot &&
        developedYouthNames.length < 2
      ) {
        nextOvr = Math.min(pot, p.overall + 1);
        developedYouthNames.push(p.name);
      }
      return {
        ...p,
        overall: nextOvr,
        condition: Math.max(72, Math.min(100, p.condition + (tournament.useYouthAndReserves && isStarter ? 4 : -2))),
      };
    }),
  };

  let championClubId: string | undefined;
  let userFinalRank: number | undefined;
  let prizeAwarded: number | undefined;

  if (finished) {
    championClubId = sortedStandings[0]?.clubId;
    const rankIdx = sortedStandings.findIndex((s) => s.clubId === userClub.id);
    userFinalRank = rankIdx === -1 ? 4 : rankIdx + 1;
    prizeAwarded =
      userFinalRank === 1
        ? tournament.prizeChampion
        : userFinalRank === 2
        ? tournament.prizeRunnerUp
        : tournament.prizeParticipation;

    updatedUserClub = {
      ...updatedUserClub,
      finances: recordFinanceLedgerMutation(updatedUserClub.finances, {
        date,
        category: 'PRIZES',
        type: 'INCOME',
        amount: prizeAwarded,
        description: `Premiação ${tournament.cupName} (${userFinalRank}º lugar)`,
        applyToBalance: true,
      }),
    };

    completedHistoryRecord = {
      year: tournament.year,
      cupId: tournament.cupId,
      cupName: tournament.cupName,
      championClubId: championClubId || userClub.id,
      championClubName: sortedStandings[0]?.clubName || userClub.name,
      userRank: userFinalRank,
      userWon: championClubId === userClub.id,
      prizeEarned: prizeAwarded,
    };
  }

  const updatedTournament: PreSeasonTournamentState = {
    ...tournament,
    fixtures: nextFixtures,
    standings: sortedStandings,
    currentRound: nextRound,
    completed: finished,
    championClubId,
    userFinalRank,
    prizeAwarded,
    developedYouthNames,
  };

  const roundHeadline = finished
    ? `${tournament.cupName} encerrada! ${userResultLine} — ${userFinalRank === 1 ? 'CAMPEÃO!' : `${userFinalRank}º lugar`} (+R$ ${((prizeAwarded || 0) / 1_000_000).toFixed(2)}M).`
    : `Rodada ${roundToPlay} da ${tournament.cupName}: ${userResultLine}.`;

  return {
    updatedTournament,
    updatedUserClub,
    completedHistoryRecord,
    roundHeadline,
  };
}
