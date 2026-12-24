import { Fixture, Standing } from '../types/game';
import { isBelgiumU23Team } from '../data/belgium22026Rosters';

export const CHALLENGER_PRO_LEAGUE_SLOT_LABELS: Record<string, string> = {
  TBD_BEL_L2_S1: 'Challenger Pro · 1º Play-off',
  TBD_BEL_L2_S2: 'Challenger Pro · 2º Play-off',
  TBD_BEL_L2_S3: 'Challenger Pro · 3º Play-off',
  TBD_BEL_L2_S4: 'Challenger Pro · 4º Play-off',
  TBD_BEL_PO_WSF0: 'Vencedor Semifinal 1',
  TBD_BEL_PO_WSF1: 'Vencedor Semifinal 2',
};

export function isChallengerProPlayoffFixture(f: Fixture): boolean {
  return f.id.startsWith('bel_challenger_po_');
}

export function isChallengerProRegularFixture(f: Fixture): boolean {
  return (
    f.competition === 'bel_challenger_pro' &&
    !isChallengerProPlayoffFixture(f) &&
    f.round >= 1 &&
    f.round <= 30
  );
}

interface AwayStats {
  awayWins: number;
  awayGoalsFor: number;
  awayGoalsAgainst: number;
}

function computeAwayStats(fixtures: Fixture[]): Map<string, AwayStats> {
  const map = new Map<string, AwayStats>();
  const ensure = (id: string): AwayStats => {
    let s = map.get(id);
    if (!s) {
      s = { awayWins: 0, awayGoalsFor: 0, awayGoalsAgainst: 0 };
      map.set(id, s);
    }
    return s;
  };
  for (const f of fixtures) {
    if (
      !isChallengerProRegularFixture(f) ||
      !f.played ||
      f.homeScore === null ||
      f.awayScore === null
    ) {
      continue;
    }
    const a = ensure(f.awayTeamId);
    a.awayGoalsFor += f.awayScore;
    a.awayGoalsAgainst += f.homeScore;
    if (f.awayScore > f.homeScore) {
      a.awayWins += 1;
    }
  }
  return map;
}

/**
 * Critérios oficiais de desempate da Challenger Pro League 2026/27:
 * 1. Pontos
 * 2. Vitórias
 * 3. Saldo de gols
 * 4. Gols marcados
 * 5. Vitórias fora de casa
 * 6. Saldo de gols fora de casa
 * 7. Gols marcados fora de casa
 */
export function sortChallengerProStandings(
  rows: Standing[],
  fixtures: Fixture[] = []
): Standing[] {
  const awayMap = fixtures.length > 0 ? computeAwayStats(fixtures) : new Map<string, AwayStats>();
  return [...rows].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.won !== a.won) return b.won - a.won;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    const aAway = awayMap.get(a.teamId);
    const bAway = awayMap.get(b.teamId);
    const aAw = aAway?.awayWins ?? 0;
    const bAw = bAway?.awayWins ?? 0;
    if (bAw !== aAw) return bAw - aAw;
    const aAgd = (aAway?.awayGoalsFor ?? 0) - (aAway?.awayGoalsAgainst ?? 0);
    const bAgd = (bAway?.awayGoalsFor ?? 0) - (bAway?.awayGoalsAgainst ?? 0);
    if (bAgd !== aAgd) return bAgd - aAgd;
    const aAgf = aAway?.awayGoalsFor ?? 0;
    const bAgf = bAway?.awayGoalsFor ?? 0;
    if (bAgf !== aAgf) return bAgf - aAgf;
    return a.teamId.localeCompare(b.teamId);
  });
}

export interface ChallengerProQualificationSummary {
  directPromotedId: string | null;
  playoffSeedIds: string[]; // 4 clubes elegíveis (2º ao 5º elegíveis)
  relegatedIds: string[]; // 14º e 15º colocados gerais (sub-23 NÃO têm imunidade em 2026/27!)
}

export function resolveChallengerProQualifiers(
  fixtures: Fixture[],
  standings: Standing[]
): ChallengerProQualificationSummary {
  const ordered = sortChallengerProStandings(standings, fixtures);
  const eligibleIds = ordered
    .map((r) => r.teamId)
    .filter((id) => !isBelgiumU23Team(id));
  const directPromotedId = eligibleIds[0] || null;
  const playoffSeedIds = eligibleIds.slice(1, 5);
  const relegatedIds = ordered.length >= 15 ? ordered.slice(-2).map((r) => r.teamId) : [];

  return {
    directPromotedId,
    playoffSeedIds,
    relegatedIds,
  };
}

export function generateChallengerProPlayoffFixtures(seasonYear: number): Fixture[] {
  const nextYear = seasonYear + 1;
  return [
    // Semifinais (Ida e Volta) — melhor campanha decide a volta em casa!
    {
      id: 'bel_challenger_po_sf_m0_ida',
      round: 31,
      competition: 'bel_challenger_pro',
      homeTeamId: 'TBD_BEL_L2_S4',
      awayTeamId: 'TBD_BEL_L2_S1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-19`,
      time: '20:00',
      cupPhase: 'Promotion Play-offs · Semifinal 1 (Ida)',
      groupName: 'Promotion Play-offs · Semifinais (Ida)',
      leg: 1,
    },
    {
      id: 'bel_challenger_po_sf_m0_volta',
      round: 32,
      competition: 'bel_challenger_pro',
      homeTeamId: 'TBD_BEL_L2_S1',
      awayTeamId: 'TBD_BEL_L2_S4',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-23`,
      time: '19:30',
      cupPhase: 'Promotion Play-offs · Semifinal 1 (Volta)',
      groupName: 'Promotion Play-offs · Semifinais (Volta)',
      leg: 2,
    },
    {
      id: 'bel_challenger_po_sf_m1_ida',
      round: 31,
      competition: 'bel_challenger_pro',
      homeTeamId: 'TBD_BEL_L2_S3',
      awayTeamId: 'TBD_BEL_L2_S2',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-19`,
      time: '20:00',
      cupPhase: 'Promotion Play-offs · Semifinal 2 (Ida)',
      groupName: 'Promotion Play-offs · Semifinais (Ida)',
      leg: 1,
    },
    {
      id: 'bel_challenger_po_sf_m1_volta',
      round: 32,
      competition: 'bel_challenger_pro',
      homeTeamId: 'TBD_BEL_L2_S2',
      awayTeamId: 'TBD_BEL_L2_S3',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-23`,
      time: '19:30',
      cupPhase: 'Promotion Play-offs · Semifinal 2 (Volta)',
      groupName: 'Promotion Play-offs · Semifinais (Volta)',
      leg: 2,
    },
    // Final (Ida e Volta) — melhor campanha da fase regular decide em casa!
    {
      id: 'bel_challenger_po_final_ida',
      round: 33,
      competition: 'bel_challenger_pro',
      homeTeamId: 'TBD_BEL_PO_WSF1',
      awayTeamId: 'TBD_BEL_PO_WSF0',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-27`,
      time: '20:00',
      cupPhase: 'Promotion Play-offs · Final (Ida)',
      groupName: 'Promotion Play-offs · Final (Ida)',
      leg: 1,
    },
    {
      id: 'bel_challenger_po_final_volta',
      round: 34,
      competition: 'bel_challenger_pro',
      homeTeamId: 'TBD_BEL_PO_WSF0',
      awayTeamId: 'TBD_BEL_PO_WSF1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-31`,
      time: '19:30',
      cupPhase: 'Promotion Play-offs · Final (Volta)',
      groupName: 'Promotion Play-offs · Final (Volta)',
      leg: 2,
    },
  ];
}

function resolveTwoLegWinner(leg1?: Fixture, leg2?: Fixture): string | undefined {
  if (
    !leg1 ||
    !leg2 ||
    !leg1.played ||
    !leg2.played ||
    leg1.homeScore === null ||
    leg1.awayScore === null ||
    leg2.homeScore === null ||
    leg2.awayScore === null ||
    leg1.homeTeamId.startsWith('TBD_') ||
    leg1.awayTeamId.startsWith('TBD_')
  ) {
    return undefined;
  }
  const teamA = leg1.homeTeamId;
  const teamB = leg1.awayTeamId;
  const scoreA =
    leg1.homeScore + (leg2.homeTeamId === teamA ? leg2.homeScore : leg2.awayScore);
  const scoreB =
    leg1.awayScore + (leg2.homeTeamId === teamB ? leg2.homeScore : leg2.awayScore);
  if (scoreA > scoreB) return teamA;
  if (scoreB > scoreA) return teamB;
  if (leg2.penaltiesHome !== undefined && leg2.penaltiesAway !== undefined) {
    return leg2.penaltiesHome > leg2.penaltiesAway ? leg2.homeTeamId : leg2.awayTeamId;
  }
  // Em empate no agregado sem pênaltis registrados, avança o mandante da volta (melhor campanha).
  return leg2.homeTeamId;
}

function assignPair(
  list: Fixture[],
  idaId: string,
  voltaId: string,
  idaHome: string,
  idaAway: string
): Fixture[] {
  return list.map((f) => {
    if (f.id === idaId && !f.played) {
      return { ...f, homeTeamId: idaHome, awayTeamId: idaAway };
    }
    if (f.id === voltaId && !f.played) {
      return { ...f, homeTeamId: idaAway, awayTeamId: idaHome };
    }
    return f;
  });
}

export function syncChallengerProPlayoffBracket(
  fixtures: Fixture[],
  standings?: Standing[]
): Fixture[] {
  if (!fixtures.some((f) => f.id === 'bel_challenger_po_sf_m0_ida')) return fixtures;
  let list = [...fixtures];

  const reg = list.filter(isChallengerProRegularFixture);
  const regDone = reg.length > 0 && reg.every((f) => f.played);

  let orderedIds: string[] = [];
  if (standings && standings.length > 0) {
    orderedIds = sortChallengerProStandings(standings, list).map((r) => r.teamId);
  }

  if (regDone && standings && standings.length >= 6) {
    const q = resolveChallengerProQualifiers(list, standings);
    if (q.playoffSeedIds.length === 4) {
      list = assignPair(
        list,
        'bel_challenger_po_sf_m0_ida',
        'bel_challenger_po_sf_m0_volta',
        q.playoffSeedIds[3],
        q.playoffSeedIds[0]
      );
      list = assignPair(
        list,
        'bel_challenger_po_sf_m1_ida',
        'bel_challenger_po_sf_m1_volta',
        q.playoffSeedIds[2],
        q.playoffSeedIds[1]
      );
    }
  }

  const getFix = (id: string) => list.find((f) => f.id === id);
  const wSf0 = resolveTwoLegWinner(
    getFix('bel_challenger_po_sf_m0_ida'),
    getFix('bel_challenger_po_sf_m0_volta')
  );
  const wSf1 = resolveTwoLegWinner(
    getFix('bel_challenger_po_sf_m1_ida'),
    getFix('bel_challenger_po_sf_m1_volta')
  );

  if (wSf0 && wSf1) {
    // Melhor campanha da fase regular decide a final em casa (jogo de volta).
    const idx0 = orderedIds.indexOf(wSf0);
    const idx1 = orderedIds.indexOf(wSf1);
    const higherSeed =
      idx0 >= 0 && idx1 >= 0 ? (idx0 < idx1 ? wSf0 : wSf1) : wSf0;
    const lowerSeed = higherSeed === wSf0 ? wSf1 : wSf0;
    list = assignPair(
      list,
      'bel_challenger_po_final_ida',
      'bel_challenger_po_final_volta',
      lowerSeed,
      higherSeed
    );
  }

  return list;
}

export function resolveChallengerProPlayoffWinnerId(
  fixtures: Fixture[]
): string | undefined {
  const leg1 = fixtures.find((f) => f.id === 'bel_challenger_po_final_ida');
  const leg2 = fixtures.find((f) => f.id === 'bel_challenger_po_final_volta');
  return resolveTwoLegWinner(leg1, leg2);
}
