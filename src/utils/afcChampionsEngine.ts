import { Club, Fixture, Standing, WorldCupId, WorldLeagueId } from '../types/game';
import { getAfcChampionsCalendarDates } from './calendarUtils';
import { withWorldGuestClubs } from './intercontinentalEngine';
import { getClubWorldLeagueId } from './worldLeaguesEngine';

export const CURRENT_AFC_CHAMPIONS_2026_VERSION = 2;
export const CURRENT_AFC_CHAMPIONS_TWO_2026_VERSION = 1;

export interface AfcQualificationPlan {
  westClubIds: string[]; // Exactly 16 clubs
  eastClubIds: string[]; // Exactly 16 clubs
  allParticipants: string[]; // Exactly 32 clubs
}

export interface AfcDualQualificationPlans {
  elite: AfcQualificationPlan; // AFC Champions League Elite (32 clubs: 16 East + 16 West)
  two: AfcQualificationPlan;   // AFC Champions League Two (32 clubs: 16 East + 16 West)
}

interface CountryBerthSpec {
  leagueId: WorldLeagueId;
  cupId: WorldCupId;
  eliteLeagueSlots: number;
  eliteCupSlot: boolean;
  twoLeagueSlots: number;
  twoCupSlot: boolean;
}

/**
 * Distribuição oficial de vagas da Ásia:
 *
 * LADO LESTE (16 Elite + 16 ACL Two = 32):
 * - Japão:         Elite 4 (3 liga + copa) | ACL Two 1 (4º liga)
 * - Rússia:        Elite 4 (3 liga + copa) | ACL Two 1 (4º liga)
 * - Coreia do Sul: Elite 3 (2 liga + copa) | ACL Two 2 (3º, 4º liga)
 * - China:         Elite 2 (2 liga)        | ACL Two 3 (3º, 4º liga + copa)
 * - Austrália:     Elite 1 (campeão liga)  | ACL Two 3 (2º, 3º liga + copa)
 * - Tailândia:     Elite 1 (campeão liga)  | ACL Two 3 (2º, 3º liga + copa)
 * - Índia:         Elite 1 (campeão liga)  | ACL Two 3 (2º, 3º liga + copa)
 *
 * LADO OESTE (16 Elite + 16 ACL Two = 32):
 * - Arábia Saudita: Elite 4 (3 liga + copa) | ACL Two 1 (4º liga)
 * - EAU:            Elite 4 (3 liga + copa) | ACL Two 1 (4º liga)
 * - Catar:          Elite 3 (2 liga + copa) | ACL Two 2 (3º, 4º liga)
 * - Irã:            Elite 2 (2 liga)        | ACL Two 3 (3º, 4º liga + copa)
 * - Uzbequistão:    Elite 1 (campeão liga)  | ACL Two 3 (2º, 3º liga + copa)
 * - Iraque:         Elite 1 (campeão liga)  | ACL Two 3 (2º, 3º liga + copa)
 * - Bahrein:        Elite 1 (campeão liga)  | ACL Two 3 (2º, 3º liga + copa)
 */
const AFC_EAST_BERTHS: CountryBerthSpec[] = [
  { leagueId: 'jpn_j1',      cupId: 'wl_cup_jpn', eliteLeagueSlots: 3, eliteCupSlot: true,  twoLeagueSlots: 1, twoCupSlot: false },
  { leagueId: 'rus_premier', cupId: 'wl_cup_rus', eliteLeagueSlots: 3, eliteCupSlot: true,  twoLeagueSlots: 1, twoCupSlot: false },
  { leagueId: 'kor_k1',      cupId: 'wl_cup_kor', eliteLeagueSlots: 2, eliteCupSlot: true,  twoLeagueSlots: 2, twoCupSlot: false },
  { leagueId: 'chn_csl',     cupId: 'wl_cup_chn', eliteLeagueSlots: 2, eliteCupSlot: false, twoLeagueSlots: 2, twoCupSlot: true  },
  { leagueId: 'aus_aleague', cupId: 'wl_cup_aus', eliteLeagueSlots: 1, eliteCupSlot: false, twoLeagueSlots: 2, twoCupSlot: true  },
  { leagueId: 'tha_league1', cupId: 'wl_cup_tha', eliteLeagueSlots: 1, eliteCupSlot: false, twoLeagueSlots: 2, twoCupSlot: true  },
  { leagueId: 'ind_isl',     cupId: 'wl_cup_ind', eliteLeagueSlots: 1, eliteCupSlot: false, twoLeagueSlots: 2, twoCupSlot: true  },
];

const AFC_WEST_BERTHS: CountryBerthSpec[] = [
  { leagueId: 'sau_pro',     cupId: 'wl_cup_sau', eliteLeagueSlots: 3, eliteCupSlot: true,  twoLeagueSlots: 1, twoCupSlot: false },
  { leagueId: 'uae_pro',     cupId: 'wl_cup_uae', eliteLeagueSlots: 3, eliteCupSlot: true,  twoLeagueSlots: 1, twoCupSlot: false },
  { leagueId: 'qat_stars',   cupId: 'wl_cup_qat', eliteLeagueSlots: 2, eliteCupSlot: true,  twoLeagueSlots: 2, twoCupSlot: false },
  { leagueId: 'irn_pro',     cupId: 'wl_cup_irn', eliteLeagueSlots: 2, eliteCupSlot: false, twoLeagueSlots: 2, twoCupSlot: true  },
  { leagueId: 'uzb_super',   cupId: 'wl_cup_uzb', eliteLeagueSlots: 1, eliteCupSlot: false, twoLeagueSlots: 2, twoCupSlot: true  },
  { leagueId: 'irq_stars',   cupId: 'wl_cup_irq', eliteLeagueSlots: 1, eliteCupSlot: false, twoLeagueSlots: 2, twoCupSlot: true  },
  { leagueId: 'bhr_premier', cupId: 'wl_cup_bhr', eliteLeagueSlots: 1, eliteCupSlot: false, twoLeagueSlots: 2, twoCupSlot: true  },
];

function getClubStrengthScore(club?: Club): number {
  if (!club) return 60;
  const ovr =
    club.squad && club.squad.length > 0
      ? [...club.squad]
          .sort((a, b) => b.overall - a.overall)
          .slice(0, 11)
          .reduce((acc, p) => acc + p.overall, 0) / Math.min(11, club.squad.length)
      : 65;
  return ovr + club.reputation * 2;
}

function sortStandingsOrder(rows: Standing[], clubsMap: Map<string, Club>): string[] {
  return [...rows]
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.won !== a.won) return b.won - a.won;
      if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
      if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
      return getClubStrengthScore(clubsMap.get(b.teamId)) - getClubStrengthScore(clubsMap.get(a.teamId));
    })
    .map((r) => r.teamId);
}

function resolveDomesticCupWinner(fixtures?: Fixture[]): string | null {
  if (!fixtures || fixtures.length === 0) return null;
  const finalFix = fixtures.find(
    (f) => f.id.endsWith('_final') || (f.cupPhase && f.cupPhase.toLowerCase().includes('final') && !f.cupPhase.toLowerCase().includes('semi') && !f.cupPhase.toLowerCase().includes('oitava') && !f.cupPhase.toLowerCase().includes('quarta'))
  );
  if (!finalFix || !finalFix.played) return null;
  return resolveAfcSingleMatchWinner(finalFix);
}

function allocateConferenceBerths(
  specs: CountryBerthSpec[],
  allClubs: Club[],
  clubsMap: Map<string, Club>,
  standingsWorldLeagues?: Partial<Record<WorldLeagueId, Standing[]>>,
  fixturesWorldCups?: Partial<Record<WorldCupId, Fixture[]>>
): { eliteIds: string[]; twoIds: string[] } {
  const eliteIds: string[] = [];
  const twoIds: string[] = [];
  const usedGlobal = new Set<string>();

  const getOrderedLeagueIds = (leagueId: WorldLeagueId): string[] => {
    const fromTable = sortStandingsOrder(standingsWorldLeagues?.[leagueId] || [], clubsMap);
    const fallback = allClubs
      .filter((c) => getClubWorldLeagueId(c) === leagueId)
      .sort((a, b) => getClubStrengthScore(b) - getClubStrengthScore(a))
      .map((c) => c.id);
    return Array.from(new Set([...fromTable, ...fallback])).filter((id) => clubsMap.has(id));
  };

  for (const spec of specs) {
    const ordered = getOrderedLeagueIds(spec.leagueId);
    const cupWinner = resolveDomesticCupWinner(fixturesWorldCups?.[spec.cupId]);

    // --- Elite slots ---
    let eliteAdded = 0;
    for (const id of ordered) {
      if (eliteAdded >= spec.eliteLeagueSlots) break;
      if (!usedGlobal.has(id)) {
        eliteIds.push(id);
        usedGlobal.add(id);
        eliteAdded++;
      }
    }
    if (spec.eliteCupSlot) {
      if (cupWinner && clubsMap.has(cupWinner) && !usedGlobal.has(cupWinner)) {
        eliteIds.push(cupWinner);
        usedGlobal.add(cupWinner);
      } else {
        const next = ordered.find((id) => !usedGlobal.has(id));
        if (next) {
          eliteIds.push(next);
          usedGlobal.add(next);
        }
      }
    }

    // --- ACL Two slots (strictly disjoint from Elite) ---
    let twoAdded = 0;
    for (const id of ordered) {
      if (twoAdded >= spec.twoLeagueSlots) break;
      if (!usedGlobal.has(id)) {
        twoIds.push(id);
        usedGlobal.add(id);
        twoAdded++;
      }
    }
    if (spec.twoCupSlot) {
      if (cupWinner && clubsMap.has(cupWinner) && !usedGlobal.has(cupWinner)) {
        twoIds.push(cupWinner);
        usedGlobal.add(cupWinner);
      } else {
        const next = ordered.find((id) => !usedGlobal.has(id));
        if (next) {
          twoIds.push(next);
          usedGlobal.add(next);
        }
      }
    }
  }

  return {
    eliteIds: eliteIds.slice(0, 16),
    twoIds: twoIds.slice(0, 16),
  };
}

export function selectAfcDualCompetitionPlans(
  rawClubs: Club[],
  _seasonYear: number = 2026,
  standingsWorldLeagues?: Partial<Record<WorldLeagueId, Standing[]>>,
  fixturesWorldCups?: Partial<Record<WorldCupId, Fixture[]>>
): AfcDualQualificationPlans {
  const allClubs = withWorldGuestClubs(rawClubs);
  const clubsMap = new Map<string, Club>(allClubs.map((c) => [c.id, c]));

  const west = allocateConferenceBerths(AFC_WEST_BERTHS, allClubs, clubsMap, standingsWorldLeagues, fixturesWorldCups);
  const east = allocateConferenceBerths(AFC_EAST_BERTHS, allClubs, clubsMap, standingsWorldLeagues, fixturesWorldCups);

  return {
    elite: {
      westClubIds: west.eliteIds,
      eastClubIds: east.eliteIds,
      allParticipants: [...west.eliteIds, ...east.eliteIds],
    },
    two: {
      westClubIds: west.twoIds,
      eastClubIds: east.twoIds,
      allParticipants: [...west.twoIds, ...east.twoIds],
    },
  };
}

/**
 * Computes the 32 qualified clubs (16 Conferência Oeste + 16 Conferência Leste)
 * for AFC Champions League Elite (`afc_champions`).
 */
export function selectAfcChampionsParticipants(
  rawClubs: Club[],
  seasonYear: number = 2026,
  standingsWorldLeagues?: Partial<Record<WorldLeagueId, Standing[]>>,
  _titleHolderId?: string | null,
  fixturesWorldCups?: Partial<Record<WorldCupId, Fixture[]>>
): AfcQualificationPlan {
  return selectAfcDualCompetitionPlans(rawClubs, seasonYear, standingsWorldLeagues, fixturesWorldCups).elite;
}

/**
 * Computes the 32 qualified clubs (16 Conferência Oeste + 16 Conferência Leste)
 * for AFC Champions League Two (`afc_champions_2`).
 */
export function selectAfcChampionsTwoParticipants(
  rawClubs: Club[],
  seasonYear: number = 2026,
  standingsWorldLeagues?: Partial<Record<WorldLeagueId, Standing[]>>,
  fixturesWorldCups?: Partial<Record<WorldCupId, Fixture[]>>
): AfcQualificationPlan {
  return selectAfcDualCompetitionPlans(rawClubs, seasonYear, standingsWorldLeagues, fixturesWorldCups).two;
}

/**
 * Generates an 8-round League Phase schedule for a 16-club conference where:
 * - Every club plays 8 distinct opponents within its conference
 * - Every club plays EXACTLY 4 matches at home and 4 matches away (guaranteed via Eulerian orientation)
 */
export function buildBalancedEightRoundConferenceFixtures(
  teamIds: string[],
  conferenceLabel: 'Conferência Oeste' | 'Conferência Leste',
  confKey: 'west' | 'east',
  seasonYear: number,
  leagueDates: string[],
  clubsMap: Map<string, Club>,
  competition: 'afc_champions' | 'afc_champions_2' = 'afc_champions',
  idPrefix: 'afc' | 'afc2' = 'afc'
): Fixture[] {
  const n = teamIds.length; // 16
  if (n !== 16) return [];

  interface UndirectedMatch {
    id: number;
    roundIdx: number; // 0..7
    u: number;
    v: number;
  }

  const matches: UndirectedMatch[] = [];
  const adj: number[][] = Array.from({ length: n }, () => []);

  for (let r = 0; r < 8; r++) {
    const addEdge = (a: number, b: number) => {
      const edgeId = matches.length;
      matches.push({ id: edgeId, roundIdx: r, u: a, v: b });
      adj[a].push(edgeId);
      adj[b].push(edgeId);
    };
    addEdge(15, r);
    for (let m = 1; m < 8; m++) {
      const t1 = (r + m) % 15;
      const t2 = (r - m + 15) % 15;
      addEdge(t1, t2);
    }
  }

  const usedEdge = new Array<boolean>(matches.length).fill(false);
  const homeIdxByMatch = new Array<number>(matches.length).fill(0);
  const awayIdxByMatch = new Array<number>(matches.length).fill(0);
  const adjPtr = new Array<number>(n).fill(0);

  for (let start = 0; start < n; start++) {
    while (adjPtr[start] < adj[start].length && usedEdge[adj[start][adjPtr[start]]]) {
      adjPtr[start]++;
    }
    if (adjPtr[start] >= adj[start].length) continue;

    const stack: Array<{ node: number; viaEdge: number | null }> = [{ node: start, viaEdge: null }];
    while (stack.length > 0) {
      const top = stack[stack.length - 1];
      const u = top.node;
      while (adjPtr[u] < adj[u].length && usedEdge[adj[u][adjPtr[u]]]) {
        adjPtr[u]++;
      }
      if (adjPtr[u] < adj[u].length) {
        const edgeId = adj[u][adjPtr[u]++];
        usedEdge[edgeId] = true;
        const edge = matches[edgeId];
        const nextNode = edge.u === u ? edge.v : edge.u;
        stack.push({ node: nextNode, viaEdge: edgeId });
      } else {
        const popped = stack.pop()!;
        if (popped.viaEdge !== null && stack.length > 0) {
          const prevNode = stack[stack.length - 1].node;
          homeIdxByMatch[popped.viaEdge] = prevNode;
          awayIdxByMatch[popped.viaEdge] = popped.node;
        }
      }
    }
  }

  const fixtures: Fixture[] = [];
  matches.forEach((m, idx) => {
    const homeTeamId = teamIds[homeIdxByMatch[idx]];
    const awayTeamId = teamIds[awayIdxByMatch[idx]];
    const round = m.roundIdx + 1;
    const matchInRound = idx % 8;
    fixtures.push({
      id: `${idPrefix}_${seasonYear}_${confKey}_r${round}_m${matchInRound}`,
      round,
      competition,
      cupPhase: `Fase de Liga · Rodada ${round}`,
      groupName: conferenceLabel,
      homeTeamId,
      awayTeamId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: leagueDates[m.roundIdx] || leagueDates[leagueDates.length - 1],
      time: confKey === 'west' ? '15:00' : '08:30',
      stadiumName: clubsMap.get(homeTeamId)?.stadium.name || 'Estádio Asiático',
    });
  });

  return fixtures;
}

function generateAfcConferenceTournament(
  rawClubs: Club[],
  plan: AfcQualificationPlan,
  seasonYear: number,
  competition: 'afc_champions' | 'afc_champions_2',
  idPrefix: 'afc' | 'afc2'
): {
  fixtures: Fixture[];
  standings: Standing[];
} {
  const allClubs = withWorldGuestClubs(rawClubs);
  const clubsMap = new Map<string, Club>(allClubs.map((c) => [c.id, c]));
  const cal = getAfcChampionsCalendarDates(seasonYear);

  const standings: Standing[] = [
    ...plan.westClubIds.map((teamId) => ({
      teamId,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0,
      form: [] as ('V' | 'E' | 'D')[],
      group: 'Conferência Oeste',
    })),
    ...plan.eastClubIds.map((teamId) => ({
      teamId,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0,
      form: [] as ('V' | 'E' | 'D')[],
      group: 'Conferência Leste',
    })),
  ];

  const shuffleAfcConfByPots = (ids: string[]) => {
    const shuffleSlice = (slice: string[]) => {
      const arr = [...slice];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    };
    return [
      ...shuffleSlice(ids.slice(0, 4)),
      ...shuffleSlice(ids.slice(4, 8)),
      ...shuffleSlice(ids.slice(8, 12)),
      ...shuffleSlice(ids.slice(12, 16)),
    ];
  };

  const westFixtures = buildBalancedEightRoundConferenceFixtures(
    shuffleAfcConfByPots(plan.westClubIds),
    'Conferência Oeste',
    'west',
    seasonYear,
    cal.westLeagueDates,
    clubsMap,
    competition,
    idPrefix
  );

  const eastFixtures = buildBalancedEightRoundConferenceFixtures(
    shuffleAfcConfByPots(plan.eastClubIds),
    'Conferência Leste',
    'east',
    seasonYear,
    cal.eastLeagueDates,
    clubsMap,
    competition,
    idPrefix
  );

  // Oitavas de Final (8 ties, Ida e Volta, Rounds 9 & 10)
  const r16TieSlots = [
    { key: 'w1', groupName: 'Oitavas · Oeste', isWest: true },
    { key: 'w2', groupName: 'Oitavas · Oeste', isWest: true },
    { key: 'w3', groupName: 'Oitavas · Oeste', isWest: true },
    { key: 'w4', groupName: 'Oitavas · Oeste', isWest: true },
    { key: 'e1', groupName: 'Oitavas · Leste', isWest: false },
    { key: 'e2', groupName: 'Oitavas · Leste', isWest: false },
    { key: 'e3', groupName: 'Oitavas · Leste', isWest: false },
    { key: 'e4', groupName: 'Oitavas · Leste', isWest: false },
  ];

  const r16Fixtures: Fixture[] = [];
  r16TieSlots.forEach((slot) => {
    r16Fixtures.push({
      id: `${idPrefix}_r16_${slot.key}_1`,
      round: 9,
      competition,
      cupPhase: 'Oitavas de Final',
      groupName: slot.groupName,
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: slot.isWest ? cal.westR16IdaDate : cal.eastR16IdaDate,
      time: slot.isWest ? '15:00' : '08:30',
      stadiumName: 'A definir (Ida)',
    });
    r16Fixtures.push({
      id: `${idPrefix}_r16_${slot.key}_2`,
      round: 10,
      competition,
      cupPhase: 'Oitavas de Final',
      groupName: slot.groupName,
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: slot.isWest ? cal.westR16VoltaDate : cal.eastR16VoltaDate,
      time: slot.isWest ? '15:00' : '08:30',
      stadiumName: 'A definir (Volta)',
    });
  });

  // Quartas de Final (4 ties, Ida e Volta, Rounds 11 & 12)
  const qfFixtures: Fixture[] = [];
  [1, 2, 3, 4].forEach((idx) => {
    qfFixtures.push({
      id: `${idPrefix}_qf_${idx}_1`,
      round: 11,
      competition,
      cupPhase: 'Quartas de Final',
      groupName: `Quartas · Jogo ${idx} (Ida)`,
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.qfIdaDate,
      time: idx % 2 === 0 ? '13:30' : '16:30',
      stadiumName: 'A definir (Ida)',
    });
    qfFixtures.push({
      id: `${idPrefix}_qf_${idx}_2`,
      round: 12,
      competition,
      cupPhase: 'Quartas de Final',
      groupName: `Quartas · Jogo ${idx} (Volta)`,
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.qfVoltaDate,
      time: idx % 2 === 0 ? '13:30' : '16:30',
      stadiumName: 'A definir (Volta)',
    });
  });

  // Semifinal (2 ties, Ida e Volta, Rounds 13 & 14)
  const sfFixtures: Fixture[] = [];
  [1, 2].forEach((idx) => {
    sfFixtures.push({
      id: `${idPrefix}_sf_${idx}_1`,
      round: 13,
      competition,
      cupPhase: 'Semifinal',
      groupName: `Semifinal · Jogo ${idx} (Ida)`,
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.sfIdaDate,
      time: '15:30',
      stadiumName: 'A definir (Ida)',
    });
    sfFixtures.push({
      id: `${idPrefix}_sf_${idx}_2`,
      round: 14,
      competition,
      cupPhase: 'Semifinal',
      groupName: `Semifinal · Jogo ${idx} (Volta)`,
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.sfVoltaDate,
      time: '15:30',
      stadiumName: 'A definir (Volta)',
    });
  });

  // Grande Final (Ida e Volta, Rounds 15 & 16 — Volta em 1º de Maio)
  const finalFixtures: Fixture[] = [
    {
      id: `${idPrefix}_final_1`,
      round: 15,
      competition,
      cupPhase: 'Grande Final',
      groupName: 'Grande Final (Ida)',
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.finalIdaDate,
      time: '15:30',
      stadiumName: 'A definir (Ida)',
    },
    {
      id: `${idPrefix}_final_2`,
      round: 16,
      competition,
      cupPhase: 'Grande Final',
      groupName: 'Grande Final (Volta)',
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.finalVoltaDate,
      time: '15:30',
      stadiumName: 'A definir (Volta)',
    },
  ];

  return {
    fixtures: [...westFixtures, ...eastFixtures, ...r16Fixtures, ...qfFixtures, ...sfFixtures, ...finalFixtures],
    standings,
  };
}

/**
 * Generates the complete AFC Champions League Elite (`afc_champions`) season.
 */
export function generateAfcChampionsFixtures(
  rawClubs: Club[],
  seasonYear: number = 2026,
  standingsWorldLeagues?: Partial<Record<WorldLeagueId, Standing[]>>,
  titleHolderId?: string | null,
  fixturesWorldCups?: Partial<Record<WorldCupId, Fixture[]>>
): {
  fixtures: Fixture[];
  standings: Standing[];
} {
  const plan = selectAfcChampionsParticipants(
    rawClubs,
    seasonYear,
    standingsWorldLeagues,
    titleHolderId,
    fixturesWorldCups
  );
  return generateAfcConferenceTournament(rawClubs, plan, seasonYear, 'afc_champions', 'afc');
}

/**
 * Generates the complete AFC Champions League Two (`afc_champions_2`) season.
 */
export function generateAfcChampionsTwoFixtures(
  rawClubs: Club[],
  seasonYear: number = 2026,
  standingsWorldLeagues?: Partial<Record<WorldLeagueId, Standing[]>>,
  fixturesWorldCups?: Partial<Record<WorldCupId, Fixture[]>>
): {
  fixtures: Fixture[];
  standings: Standing[];
} {
  const plan = selectAfcChampionsTwoParticipants(
    rawClubs,
    seasonYear,
    standingsWorldLeagues,
    fixturesWorldCups
  );
  return generateAfcConferenceTournament(rawClubs, plan, seasonYear, 'afc_champions_2', 'afc2');
}

export function resolveAfcSingleMatchWinner(f?: Fixture): string | null {
  if (!f || !f.played || f.homeTeamId === 'tbd' || f.awayTeamId === 'tbd') return null;
  if (f.aggregateWinnerId) return f.aggregateWinnerId;
  const hs = f.homeScore ?? 0;
  const as = f.awayScore ?? 0;
  if (hs > as) return f.homeTeamId;
  if (as > hs) return f.awayTeamId;
  if (typeof f.penaltiesHome === 'number' && typeof f.penaltiesAway === 'number') {
    if (f.penaltiesHome > f.penaltiesAway) return f.homeTeamId;
    if (f.penaltiesAway > f.penaltiesHome) return f.awayTeamId;
  }
  return f.homeTeamId;
}

export function resolveAfcTwoLegWinner(leg1?: Fixture, leg2?: Fixture): string | null {
  if (!leg1?.played || !leg2?.played) return null;
  if (leg2.aggregateWinnerId) return leg2.aggregateWinnerId;
  const t1 = leg1.awayTeamId; // Higher seed (hosts Leg 2)
  const t2 = leg1.homeTeamId;
  const s1 = (leg1.awayScore ?? 0) + (leg2.homeScore ?? 0);
  const s2 = (leg1.homeScore ?? 0) + (leg2.awayScore ?? 0);
  if (s1 > s2) return t1;
  if (s2 > s1) return t2;
  if (typeof leg2.penaltiesHome === 'number' && typeof leg2.penaltiesAway === 'number') {
    if (leg2.penaltiesHome > leg2.penaltiesAway) return leg2.homeTeamId;
    if (leg2.penaltiesAway > leg2.penaltiesHome) return leg2.awayTeamId;
  }
  return t1;
}

function syncAfcBracketByPrefix(
  fixtures: Fixture[],
  standings: Standing[],
  clubsMap: Map<string, Club>,
  idPrefix: 'afc' | 'afc2'
): Fixture[] {
  if (fixtures.length === 0) return fixtures;

  const updated = fixtures.map((f) => ({ ...f }));
  const leagueFixtures = updated.filter((f) => f.round <= 8 && !f.leg);
  const allLeagueDone = leagueFixtures.length >= 128 && leagueFixtures.every((f) => f.played);

  const assignTwoLegPair = (baseId: string, firstHostId: string, secondHostId: string) => {
    const leg1 = updated.find((f) => f.id === `${baseId}_1`);
    const leg2 = updated.find((f) => f.id === `${baseId}_2`);
    if (leg1 && leg1.homeTeamId === 'tbd') {
      leg1.homeTeamId = firstHostId;
      leg1.awayTeamId = secondHostId;
      leg1.stadiumName = clubsMap.get(firstHostId)?.stadium.name || leg1.stadiumName;
    }
    if (leg2 && leg2.homeTeamId === 'tbd') {
      leg2.homeTeamId = secondHostId;
      leg2.awayTeamId = firstHostId;
      leg2.stadiumName = clubsMap.get(secondHostId)?.stadium.name || leg2.stadiumName;
    }
  };

  if (allLeagueDone) {
    const westTable = standings.filter((s) => s.group === 'Conferência Oeste');
    const eastTable = standings.filter((s) => s.group === 'Conferência Leste');

    if (westTable.length >= 8 && eastTable.length >= 8) {
      assignTwoLegPair(`${idPrefix}_r16_w1`, westTable[7].teamId, westTable[0].teamId);
      assignTwoLegPair(`${idPrefix}_r16_w2`, westTable[4].teamId, westTable[3].teamId);
      assignTwoLegPair(`${idPrefix}_r16_w3`, westTable[6].teamId, westTable[1].teamId);
      assignTwoLegPair(`${idPrefix}_r16_w4`, westTable[5].teamId, westTable[2].teamId);

      assignTwoLegPair(`${idPrefix}_r16_e1`, eastTable[7].teamId, eastTable[0].teamId);
      assignTwoLegPair(`${idPrefix}_r16_e2`, eastTable[4].teamId, eastTable[3].teamId);
      assignTwoLegPair(`${idPrefix}_r16_e3`, eastTable[6].teamId, eastTable[1].teamId);
      assignTwoLegPair(`${idPrefix}_r16_e4`, eastTable[5].teamId, eastTable[2].teamId);
    }
  }

  const getTieWinner = (baseId: string): string | null => {
    const leg1 = updated.find((f) => f.id === `${baseId}_1`);
    const leg2 = updated.find((f) => f.id === `${baseId}_2`);
    if (leg1 && leg2) return resolveAfcTwoLegWinner(leg1, leg2);
    const single = updated.find((f) => f.id === baseId);
    return resolveAfcSingleMatchWinner(single);
  };

  // Oitavas -> Quartas (cross-conference)
  const w1 = getTieWinner(`${idPrefix}_r16_w1`);
  const w2 = getTieWinner(`${idPrefix}_r16_w2`);
  const w3 = getTieWinner(`${idPrefix}_r16_w3`);
  const w4 = getTieWinner(`${idPrefix}_r16_w4`);
  const e1 = getTieWinner(`${idPrefix}_r16_e1`);
  const e2 = getTieWinner(`${idPrefix}_r16_e2`);
  const e3 = getTieWinner(`${idPrefix}_r16_e3`);
  const e4 = getTieWinner(`${idPrefix}_r16_e4`);

  const hasTwoLegQf = updated.some((f) => f.id === `${idPrefix}_qf_1_1`);
  const qfPairs: Array<[string, string | null, string | null]> = [
    [`${idPrefix}_qf_1`, w1, e2],
    [`${idPrefix}_qf_2`, e3, w4],
    [`${idPrefix}_qf_3`, e1, w2],
    [`${idPrefix}_qf_4`, w3, e4],
  ];

  qfPairs.forEach(([qfBase, teamA, teamB]) => {
    if (!teamA || !teamB) return;
    if (hasTwoLegQf) {
      assignTwoLegPair(qfBase, teamA, teamB);
    } else {
      const qf = updated.find((f) => f.id === qfBase);
      if (qf && qf.homeTeamId === 'tbd') {
        qf.homeTeamId = teamA;
        qf.awayTeamId = teamB;
      }
    }
  });

  // Quartas -> Semifinal
  const qf1W = getTieWinner(`${idPrefix}_qf_1`);
  const qf2W = getTieWinner(`${idPrefix}_qf_2`);
  const qf3W = getTieWinner(`${idPrefix}_qf_3`);
  const qf4W = getTieWinner(`${idPrefix}_qf_4`);

  const hasTwoLegSf = updated.some((f) => f.id === `${idPrefix}_sf_1_1`);
  if (qf1W && qf2W) {
    if (hasTwoLegSf) {
      assignTwoLegPair(`${idPrefix}_sf_1`, qf1W, qf2W);
    } else {
      const sf1 = updated.find((f) => f.id === `${idPrefix}_sf_1`);
      if (sf1 && sf1.homeTeamId === 'tbd') {
        sf1.homeTeamId = qf1W;
        sf1.awayTeamId = qf2W;
      }
    }
  }
  if (qf3W && qf4W) {
    if (hasTwoLegSf) {
      assignTwoLegPair(`${idPrefix}_sf_2`, qf3W, qf4W);
    } else {
      const sf2 = updated.find((f) => f.id === `${idPrefix}_sf_2`);
      if (sf2 && sf2.homeTeamId === 'tbd') {
        sf2.homeTeamId = qf3W;
        sf2.awayTeamId = qf4W;
      }
    }
  }

  // Semifinal -> Grande Final
  const sf1W = getTieWinner(`${idPrefix}_sf_1`);
  const sf2W = getTieWinner(`${idPrefix}_sf_2`);
  const hasTwoLegFinal = updated.some((f) => f.id === `${idPrefix}_final_1`);
  if (sf1W && sf2W) {
    if (hasTwoLegFinal) {
      assignTwoLegPair(`${idPrefix}_final`, sf1W, sf2W);
    } else {
      const fin = updated.find((f) => f.id === `${idPrefix}_final`);
      if (fin && fin.homeTeamId === 'tbd') {
        fin.homeTeamId = sf1W;
        fin.awayTeamId = sf2W;
      }
    }
  }

  return updated;
}

export function syncAfcChampionsBracket(
  fixtures: Fixture[],
  standings: Standing[],
  clubsMap: Map<string, Club>
): Fixture[] {
  return syncAfcBracketByPrefix(fixtures, standings, clubsMap, 'afc');
}

export function syncAfcChampionsTwoBracket(
  fixtures: Fixture[],
  standings: Standing[],
  clubsMap: Map<string, Club>
): Fixture[] {
  return syncAfcBracketByPrefix(fixtures, standings, clubsMap, 'afc2');
}
