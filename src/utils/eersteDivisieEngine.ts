import { Fixture, Standing } from '../types/game';
import { isNetherlandsJongTeam } from '../data/netherlands22026Rosters';

export interface EersteDivisiePeriodDef {
  index: 1 | 2 | 3 | 4;
  label: string;
  startRound: number;
  endRound: number;
}

export const EERSTE_DIVISIE_PERIODS: readonly EersteDivisiePeriodDef[] = [
  { index: 1, label: '1º Período (R1–R9)', startRound: 1, endRound: 9 },
  { index: 2, label: '2º Período (R10–R18)', startRound: 10, endRound: 18 },
  { index: 3, label: '3º Período (R19–R27)', startRound: 19, endRound: 27 },
  { index: 4, label: '4º Período (R28–R36)', startRound: 28, endRound: 36 },
];

export const EERSTE_DIVISIE_SLOT_LABELS: Record<string, string> = {
  TBD_NED_L2_S1: 'Eerste Divisie · 1º Play-off',
  TBD_NED_L2_S2: 'Eerste Divisie · 2º Play-off',
  TBD_NED_L2_S3: 'Eerste Divisie · 3º Play-off',
  TBD_NED_L2_S4: 'Eerste Divisie · 4º Play-off',
  TBD_NED_L2_S5: 'Eerste Divisie · 5º Play-off',
  TBD_NED_L2_S6: 'Eerste Divisie · 6º Play-off',
  TBD_NED_ERE_16TH: 'Eredivisie · 16º Colocado',
  TBD_NED_PO_WQF0: 'Vencedor Quartas 1',
  TBD_NED_PO_WQF1: 'Vencedor Quartas 2',
  TBD_NED_PO_WQF2: 'Vencedor Quartas 3',
  TBD_NED_PO_WSF0: 'Vencedor Semifinal 1',
  TBD_NED_PO_WSF1: 'Vencedor Semifinal 2',
};

export function isEersteDivisiePlayoffFixture(f: Fixture): boolean {
  return f.id.startsWith('ned_eerste_po_');
}

export function isEersteDivisieRegularFixture(f: Fixture): boolean {
  return (
    f.competition === 'ned_eerste' &&
    !isEersteDivisiePlayoffFixture(f) &&
    f.round >= 1 &&
    f.round <= 38
  );
}

export function sortEersteDivisieStandings(rows: Standing[]): Standing[] {
  return [...rows].sort(
    (a, b) =>
      b.points - a.points ||
      b.goalDifference - a.goalDifference ||
      b.goalsFor - a.goalsFor ||
      b.won - a.won ||
      a.teamId.localeCompare(b.teamId)
  );
}

export function computeEersteDivisiePeriodStandings(
  fixtures: Fixture[],
  periodIndex: 1 | 2 | 3 | 4
): { standings: Standing[]; completed: boolean; playedCount: number; totalCount: number } {
  const def = EERSTE_DIVISIE_PERIODS[periodIndex - 1];
  const block = fixtures.filter(
    (f) => isEersteDivisieRegularFixture(f) && f.round >= def.startRound && f.round <= def.endRound
  );
  const map = new Map<string, Standing>();

  const ensureRow = (teamId: string): Standing => {
    let row = map.get(teamId);
    if (!row) {
      row = {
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
      };
      map.set(teamId, row);
    }
    return row;
  };

  let playedCount = 0;
  for (const f of block) {
    ensureRow(f.homeTeamId);
    ensureRow(f.awayTeamId);
    if (!f.played || f.homeScore === null || f.awayScore === null) continue;
    playedCount++;
    const h = ensureRow(f.homeTeamId);
    const a = ensureRow(f.awayTeamId);
    h.played++;
    a.played++;
    h.goalsFor += f.homeScore;
    h.goalsAgainst += f.awayScore;
    h.goalDifference = h.goalsFor - h.goalsAgainst;
    a.goalsFor += f.awayScore;
    a.goalsAgainst += f.homeScore;
    a.goalDifference = a.goalsFor - a.goalsAgainst;
    if (f.homeScore > f.awayScore) {
      h.won++;
      h.points += 3;
      a.lost++;
      h.form = [...h.form, 'V' as const].slice(-5);
      a.form = [...a.form, 'D' as const].slice(-5);
    } else if (f.homeScore < f.awayScore) {
      a.won++;
      a.points += 3;
      h.lost++;
      a.form = [...a.form, 'V' as const].slice(-5);
      h.form = [...h.form, 'D' as const].slice(-5);
    } else {
      h.drawn++;
      a.drawn++;
      h.points += 1;
      a.points += 1;
      h.form = [...h.form, 'E' as const].slice(-5);
      a.form = [...a.form, 'E' as const].slice(-5);
    }
  }

  return {
    standings: sortEersteDivisieStandings(Array.from(map.values())),
    completed: block.length > 0 && playedCount === block.length,
    playedCount,
    totalCount: block.length,
  };
}

export interface EersteDivisieQualificationSummary {
  directPromotedIds: string[];
  periodWinners: Array<{
    periodIndex: 1 | 2 | 3 | 4;
    label: string;
    teamId: string | null;
    completed: boolean;
    rawLeaderId: string | null;
  }>;
  playoffQualifiedIds: string[];
  playoffSeedIds: string[]; // Ordered 1..6 by overall league table
}

export function resolveEersteDivisieQualifiers(
  fixtures: Fixture[],
  overallStandings: Standing[]
): EersteDivisieQualificationSummary {
  const orderedOverall = sortEersteDivisieStandings(overallStandings);
  const eligibleOverallIds = orderedOverall
    .map((r) => r.teamId)
    .filter((id) => !isNetherlandsJongTeam(id));

  const directPromotedIds = eligibleOverallIds.slice(0, 2);
  const taken = new Set<string>(directPromotedIds);
  const periodWinners: EersteDivisieQualificationSummary['periodWinners'] = [];
  const playoffSet = new Set<string>();

  for (const def of EERSTE_DIVISIE_PERIODS) {
    const p = computeEersteDivisiePeriodStandings(fixtures, def.index);
    const rawLeaderId =
      p.standings.find((r) => !isNetherlandsJongTeam(r.teamId))?.teamId || null;
    let chosen: string | null = null;
    if (p.completed) {
      chosen =
        p.standings.find(
          (r) => !isNetherlandsJongTeam(r.teamId) && !taken.has(r.teamId)
        )?.teamId || null;
      if (chosen) {
        taken.add(chosen);
        playoffSet.add(chosen);
      }
    }
    periodWinners.push({
      periodIndex: def.index,
      label: def.label,
      teamId: chosen,
      completed: p.completed,
      rawLeaderId,
    });
  }

  // Fill remaining slots up to 6 playoff teams from best remaining eligible overall teams
  for (const id of eligibleOverallIds) {
    if (playoffSet.size >= 6) break;
    if (!taken.has(id)) {
      taken.add(id);
      playoffSet.add(id);
    }
  }

  // Order seeds 1..6 by overall classification
  const playoffSeedIds = eligibleOverallIds.filter((id) => playoffSet.has(id)).slice(0, 6);

  return {
    directPromotedIds,
    periodWinners,
    playoffQualifiedIds: Array.from(playoffSet),
    playoffSeedIds,
  };
}

export function generateEersteDivisieNacompetitieFixtures(seasonYear: number): Fixture[] {
  const nextYear = seasonYear + 1;
  return [
    // 1ª Fase / Quartas (Ida e Volta)
    {
      id: 'ned_eerste_po_qf_m0_ida',
      round: 39,
      competition: 'ned_eerste',
      homeTeamId: 'TBD_NED_L2_S6',
      awayTeamId: 'TBD_NED_L2_S1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-18`,
      time: '20:00',
      cupPhase: 'Nacompetitie · Quartas 1 (Ida)',
      groupName: 'Nacompetitie · 1ª Fase (Ida)',
      leg: 1,
    },
    {
      id: 'ned_eerste_po_qf_m0_volta',
      round: 40,
      competition: 'ned_eerste',
      homeTeamId: 'TBD_NED_L2_S1',
      awayTeamId: 'TBD_NED_L2_S6',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-21`,
      time: '20:00',
      cupPhase: 'Nacompetitie · Quartas 1 (Volta)',
      groupName: 'Nacompetitie · 1ª Fase (Volta)',
      leg: 2,
    },
    {
      id: 'ned_eerste_po_qf_m1_ida',
      round: 39,
      competition: 'ned_eerste',
      homeTeamId: 'TBD_NED_L2_S5',
      awayTeamId: 'TBD_NED_L2_S2',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-18`,
      time: '20:00',
      cupPhase: 'Nacompetitie · Quartas 2 (Ida)',
      groupName: 'Nacompetitie · 1ª Fase (Ida)',
      leg: 1,
    },
    {
      id: 'ned_eerste_po_qf_m1_volta',
      round: 40,
      competition: 'ned_eerste',
      homeTeamId: 'TBD_NED_L2_S2',
      awayTeamId: 'TBD_NED_L2_S5',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-21`,
      time: '20:00',
      cupPhase: 'Nacompetitie · Quartas 2 (Volta)',
      groupName: 'Nacompetitie · 1ª Fase (Volta)',
      leg: 2,
    },
    {
      id: 'ned_eerste_po_qf_m2_ida',
      round: 39,
      competition: 'ned_eerste',
      homeTeamId: 'TBD_NED_L2_S4',
      awayTeamId: 'TBD_NED_L2_S3',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-19`,
      time: '20:00',
      cupPhase: 'Nacompetitie · Quartas 3 (Ida)',
      groupName: 'Nacompetitie · 1ª Fase (Ida)',
      leg: 1,
    },
    {
      id: 'ned_eerste_po_qf_m2_volta',
      round: 40,
      competition: 'ned_eerste',
      homeTeamId: 'TBD_NED_L2_S3',
      awayTeamId: 'TBD_NED_L2_S4',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-22`,
      time: '20:00',
      cupPhase: 'Nacompetitie · Quartas 3 (Volta)',
      groupName: 'Nacompetitie · 1ª Fase (Volta)',
      leg: 2,
    },
    // Semifinais (Ida e Volta) — 16º da Eredivisie entra nesta fase!
    {
      id: 'ned_eerste_po_sf_m0_ida',
      round: 41,
      competition: 'ned_eerste',
      homeTeamId: 'TBD_NED_PO_WQF2',
      awayTeamId: 'TBD_NED_ERE_16TH',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-25`,
      time: '20:00',
      cupPhase: 'Nacompetitie · Semifinal 1 (Ida)',
      groupName: 'Nacompetitie · Semifinal (Ida)',
      leg: 1,
    },
    {
      id: 'ned_eerste_po_sf_m0_volta',
      round: 42,
      competition: 'ned_eerste',
      homeTeamId: 'TBD_NED_ERE_16TH',
      awayTeamId: 'TBD_NED_PO_WQF2',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-28`,
      time: '20:00',
      cupPhase: 'Nacompetitie · Semifinal 1 (Volta)',
      groupName: 'Nacompetitie · Semifinal (Volta)',
      leg: 2,
    },
    {
      id: 'ned_eerste_po_sf_m1_ida',
      round: 41,
      competition: 'ned_eerste',
      homeTeamId: 'TBD_NED_PO_WQF1',
      awayTeamId: 'TBD_NED_PO_WQF0',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-25`,
      time: '20:00',
      cupPhase: 'Nacompetitie · Semifinal 2 (Ida)',
      groupName: 'Nacompetitie · Semifinal (Ida)',
      leg: 1,
    },
    {
      id: 'ned_eerste_po_sf_m1_volta',
      round: 42,
      competition: 'ned_eerste',
      homeTeamId: 'TBD_NED_PO_WQF0',
      awayTeamId: 'TBD_NED_PO_WQF1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-28`,
      time: '20:00',
      cupPhase: 'Nacompetitie · Semifinal 2 (Volta)',
      groupName: 'Nacompetitie · Semifinal (Volta)',
      leg: 2,
    },
    // Final (Ida e Volta) — vale a 3ª e última vaga na Eredivisie!
    {
      id: 'ned_eerste_po_final_ida',
      round: 43,
      competition: 'ned_eerste',
      homeTeamId: 'TBD_NED_PO_WSF1',
      awayTeamId: 'TBD_NED_PO_WSF0',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-06-01`,
      time: '20:00',
      cupPhase: 'Nacompetitie · Final (Ida)',
      groupName: 'Nacompetitie · Final (Ida)',
      leg: 1,
    },
    {
      id: 'ned_eerste_po_final_volta',
      round: 44,
      competition: 'ned_eerste',
      homeTeamId: 'TBD_NED_PO_WSF0',
      awayTeamId: 'TBD_NED_PO_WSF1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-06-04`,
      time: '20:00',
      cupPhase: 'Nacompetitie · Final (Volta)',
      groupName: 'Nacompetitie · Final (Volta)',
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
  return leg1.awayTeamId;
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

export function syncEersteDivisiePlayoffBracket(
  l2Fixtures: Fixture[],
  l1Fixtures?: Fixture[],
  l1Standings?: Standing[],
  l2Standings?: Standing[]
): Fixture[] {
  if (!l2Fixtures.some((f) => f.id === 'ned_eerste_po_qf_m0_ida')) return l2Fixtures;
  let list = [...l2Fixtures];

  const l2Reg = list.filter(isEersteDivisieRegularFixture);
  const l2Done = l2Reg.length > 0 && l2Reg.every((f) => f.played);
  const l1Reg = (l1Fixtures || []).filter((f) => f.competition === 'ned_eredivisie' && f.round <= 34);
  const l1Done = l1Reg.length > 0 && l1Reg.every((f) => f.played);

  if (l2Done && l2Standings && l2Standings.length >= 8) {
    const q = resolveEersteDivisieQualifiers(list, l2Standings);
    if (q.playoffSeedIds.length === 6) {
      list = assignPair(list, 'ned_eerste_po_qf_m0_ida', 'ned_eerste_po_qf_m0_volta', q.playoffSeedIds[5], q.playoffSeedIds[0]);
      list = assignPair(list, 'ned_eerste_po_qf_m1_ida', 'ned_eerste_po_qf_m1_volta', q.playoffSeedIds[4], q.playoffSeedIds[1]);
      list = assignPair(list, 'ned_eerste_po_qf_m2_ida', 'ned_eerste_po_qf_m2_volta', q.playoffSeedIds[3], q.playoffSeedIds[2]);
    }
  }

  const getFix = (id: string) => list.find((f) => f.id === id);
  const wQf0 = resolveTwoLegWinner(getFix('ned_eerste_po_qf_m0_ida'), getFix('ned_eerste_po_qf_m0_volta'));
  const wQf1 = resolveTwoLegWinner(getFix('ned_eerste_po_qf_m1_ida'), getFix('ned_eerste_po_qf_m1_volta'));
  const wQf2 = resolveTwoLegWinner(getFix('ned_eerste_po_qf_m2_ida'), getFix('ned_eerste_po_qf_m2_volta'));

  if (l1Done && l1Standings && l1Standings.length >= 16 && wQf2) {
    const l1Ordered = sortEersteDivisieStandings(l1Standings);
    const ere16 = l1Ordered[15]?.teamId;
    if (ere16) {
      list = assignPair(list, 'ned_eerste_po_sf_m0_ida', 'ned_eerste_po_sf_m0_volta', wQf2, ere16);
    }
  }
  if (wQf0 && wQf1) {
    list = assignPair(list, 'ned_eerste_po_sf_m1_ida', 'ned_eerste_po_sf_m1_volta', wQf1, wQf0);
  }

  const wSf0 = resolveTwoLegWinner(getFix('ned_eerste_po_sf_m0_ida'), getFix('ned_eerste_po_sf_m0_volta'));
  const wSf1 = resolveTwoLegWinner(getFix('ned_eerste_po_sf_m1_ida'), getFix('ned_eerste_po_sf_m1_volta'));
  if (wSf0 && wSf1) {
    list = assignPair(list, 'ned_eerste_po_final_ida', 'ned_eerste_po_final_volta', wSf1, wSf0);
  }

  return list;
}

export function resolveEersteDivisiePlayoffWinnerId(l2Fixtures: Fixture[]): string | undefined {
  const leg1 = l2Fixtures.find((f) => f.id === 'ned_eerste_po_final_ida');
  const leg2 = l2Fixtures.find((f) => f.id === 'ned_eerste_po_final_volta');
  return resolveTwoLegWinner(leg1, leg2);
}
