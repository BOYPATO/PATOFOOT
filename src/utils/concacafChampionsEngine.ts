import { Club, Fixture, Standing, WorldCupId, WorldLeagueId } from '../types/game';
import { withWorldGuestClubs } from './intercontinentalEngine';
import { resolveMlsCupChampionId, sortMlsStandings } from './usaMlsEngine';
import { resolveTieWinner } from './multiLeagueEngine';
import { getClubWorldLeagueId } from './worldLeaguesEngine';
import { addDays, isDateInFifaPause } from './calendarUtils';
import {
  CONCACAF_2026_BYE_R16_IDS,
  CONCACAF_2026_ROUND1_PAIRS,
} from '../data/concacafChampionsData';

export interface ConcacafQualificationPlan {
  byeR16Ids: string[]; // 5 clubs entering directly in the Round of 16
  round1Pairs: Array<[string, string]>; // 11 ties (22 clubs)
  allParticipants: string[]; // 27 clubs
}

function getClubRankingScore(club?: Club): number {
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

function sortGenericStandings(rows: Standing[], clubsMap: Map<string, Club>): string[] {
  return [...rows]
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.won !== a.won) return b.won - a.won;
      if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
      if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
      return getClubRankingScore(clubsMap.get(b.teamId)) - getClubRankingScore(clubsMap.get(a.teamId));
    })
    .map((r) => r.teamId);
}

function resolveWorldCupChampionId(cupFixtures?: Fixture[]): string | null {
  if (!cupFixtures || cupFixtures.length === 0) return null;
  const finalLegs = cupFixtures.filter(
    (f) =>
      f.id.includes('_final') ||
      ((f.cupPhase || '').toLowerCase().includes('final') &&
        !(f.cupPhase || '').toLowerCase().includes('semi') &&
        !(f.cupPhase || '').toLowerCase().includes('oitavas') &&
        !(f.cupPhase || '').toLowerCase().includes('quartas'))
  );
  if (finalLegs.length === 0) return null;
  if (finalLegs.length >= 2) {
    const l1 =
      finalLegs.find((f) => f.leg === 1 || f.id.endsWith('_l1') || f.id.endsWith('_ida')) ||
      finalLegs[0];
    const l2 =
      finalLegs.find((f) => f.leg === 2 || f.id.endsWith('_l2') || f.id.endsWith('_volta')) ||
      finalLegs[1];
    const winner = resolveTieWinner(l1, l2);
    return winner && !winner.startsWith('TBD') ? winner : null;
  }
  const winner = resolveTieWinner(undefined, finalLegs[0]);
  return winner && !winner.startsWith('TBD') ? winner : null;
}

/**
 * Resolves the 27 participating clubs (5 R16 Byes + 22 Round One) for the
 * Concacaf Champions Cup using the official 27-slot distribution:
 *
 * 5 Direct Byes (Oitavas de Final):
 *   1. Campeão da Liga do México (mex_ligamx)
 *   2. Campeão da Copa do México (wl_cup_mex)
 *   3. Campeão da Liga dos Estados Unidos (usa_mls)
 *   4. Campeão da Copa dos Estados Unidos (wl_cup_usa)
 *   5. Campeão da Liga do Canadá (can_cpl)
 *
 * Total Slots by Country / League (27):
 *   - Estados Unidos: 5 (4 melhores da liga + campeão da copa)
 *   - México: 5 (4 melhores da liga + campeão da copa)
 *   - Canadá: 3 (2 melhores da liga + campeão da copa)
 *   - Honduras: 2 (campeão da liga + campeão da copa)
 *   - El Salvador: 2 (campeão da liga + campeão da copa)
 *   - Guatemala: 2 (campeão da liga + campeão da copa)
 *   - Costa Rica: 2 (campeão da liga + campeão da copa)
 *   - Jamaica: 2 (campeão da liga + campeão da copa)
 *   - Panamá: 2 (campeão da liga + campeão da copa)
 *   - Liga Especial: 2 (campeão da liga + campeão da copa)
 */
export function selectConcacafChampionsParticipants(
  rawClubs: Club[],
  _year: number = 2026,
  standingsWorldLeagues?: Partial<Record<WorldLeagueId, Standing[]>>,
  fixturesWorldLeagues?: Partial<Record<WorldLeagueId, Fixture[]>>,
  _fixturesLeaguesCup?: Fixture[],
  fixturesWorldCups?: Partial<Record<WorldCupId, Fixture[]>>
): ConcacafQualificationPlan {
  const allClubs = withWorldGuestClubs(rawClubs);
  const clubsMap = new Map<string, Club>(allClubs.map((c) => [c.id, c]));

  // Chaveamento oficial da Concacaf Champions Cup 2027 (5 cabeças de chave nas Oitavas + 11 confrontos da 1ª Rodada)
  if (_year === 2027) {
    const byeValid = CONCACAF_2026_BYE_R16_IDS.every((id) => clubsMap.has(id));
    const pairsValid = CONCACAF_2026_ROUND1_PAIRS.every(
      ([a, b]) => clubsMap.has(a) && clubsMap.has(b)
    );
    if (byeValid && pairsValid) {
      return {
        byeR16Ids: [...CONCACAF_2026_BYE_R16_IDS],
        round1Pairs: CONCACAF_2026_ROUND1_PAIRS.map(([a, b]) => [a, b] as [string, string]),
        allParticipants: [
          ...CONCACAF_2026_BYE_R16_IDS,
          ...CONCACAF_2026_ROUND1_PAIRS.flatMap(([a, b]) => [a, b]),
        ],
      };
    }
  }

  const picked = new Set<string>();

  const getLeagueOrdered = (leagueId: WorldLeagueId): string[] => {
    const fromStandings =
      leagueId === 'usa_mls'
        ? sortMlsStandings(
            standingsWorldLeagues?.usa_mls || [],
            fixturesWorldLeagues?.usa_mls || []
          ).map((s) => s.teamId)
        : sortGenericStandings(standingsWorldLeagues?.[leagueId] || [], clubsMap);
    const fallback = allClubs
      .filter((c) => getClubWorldLeagueId(c) === leagueId)
      .sort((a, b) => getClubRankingScore(b) - getClubRankingScore(a))
      .map((c) => c.id);
    return Array.from(new Set([...fromStandings, ...fallback])).filter((id) => clubsMap.has(id));
  };

  const pickNextFrom = (ordered: string[]): string | null => {
    for (const id of ordered) {
      if (!picked.has(id) && clubsMap.has(id)) {
        picked.add(id);
        return id;
      }
    }
    return null;
  };

  const pickCupOrNext = (cupId: WorldCupId, leagueOrdered: string[]): string | null => {
    const champ = resolveWorldCupChampionId(fixturesWorldCups?.[cupId]);
    if (champ && clubsMap.has(champ) && !picked.has(champ)) {
      picked.add(champ);
      return champ;
    }
    return pickNextFrom(leagueOrdered);
  };

  const mexOrdered = getLeagueOrdered('mex_ligamx');
  const usaOrdered = getLeagueOrdered('usa_mls');
  const canOrdered = getLeagueOrdered('can_cpl');
  const mlsCupChampId = resolveMlsCupChampionId(fixturesWorldLeagues?.usa_mls);

  // 5 Direct Byes (Oitavas de Final)
  // 0: Campeão da Liga do México
  const bye0 = pickNextFrom(mexOrdered) || 'wl_mex_tol';
  // 1: Campeão da Copa do México
  const bye1 = pickCupOrNext('wl_cup_mex', mexOrdered) || 'wl_mex_ame';
  // 2: Campeão da Liga dos Estados Unidos
  let bye2: string | null = null;
  if (mlsCupChampId && clubsMap.has(mlsCupChampId) && !picked.has(mlsCupChampId)) {
    picked.add(mlsCupChampId);
    bye2 = mlsCupChampId;
  } else {
    bye2 = pickNextFrom(usaOrdered);
  }
  bye2 = bye2 || 'wl_usa_mia';
  // 3: Campeão da Copa dos Estados Unidos
  const bye3 = pickCupOrNext('wl_cup_usa', usaOrdered) || 'wl_usa_lafc';
  // 4: Campeão da Liga do Canadá
  const bye4 = pickNextFrom(canOrdered) || 'wl_can_for';

  const byeR16Ids = [bye0, bye1, bye2, bye3, bye4];

  // 22 Round One clubs
  const r1All: string[] = [];
  const pushR1 = (id: string | null) => {
    if (id && !r1All.includes(id)) r1All.push(id);
  };

  // México: 5 total (2 já nas Oitavas -> +3 melhores da liga)
  for (let i = 0; i < 3; i++) {
    pushR1(pickNextFrom(mexOrdered));
  }

  // Estados Unidos: 5 total (2 já nas Oitavas -> +3 melhores da liga)
  for (let i = 0; i < 3; i++) {
    pushR1(pickNextFrom(usaOrdered));
  }

  // Canadá: 3 total (1 campeão da liga já nas Oitavas -> +1 campeão da copa +1 próximo da liga)
  pushR1(pickCupOrNext('wl_cup_can', canOrdered));
  pushR1(pickNextFrom(canOrdered));

  // 7 ligas com 2 vagas cada (campeão da liga + campeão da copa nacional)
  const twoSlotLeagues: Array<{ leagueId: WorldLeagueId; cupId: WorldCupId }> = [
    { leagueId: 'hon_liga', cupId: 'wl_cup_hon' },
    { leagueId: 'slv_primera', cupId: 'wl_cup_slv' },
    { leagueId: 'gua_liga', cupId: 'wl_cup_gua' },
    { leagueId: 'crc_primera', cupId: 'wl_cup_crc' },
    { leagueId: 'jam_premier', cupId: 'wl_cup_jam' },
    { leagueId: 'pan_lpf', cupId: 'wl_cup_pan' },
    { leagueId: 'concacaf_especial', cupId: 'wl_cup_concacaf_esp' },
  ];

  for (const { leagueId, cupId } of twoSlotLeagues) {
    const ordered = getLeagueOrdered(leagueId);
    pushR1(pickNextFrom(ordered));
    pushR1(pickCupOrNext(cupId, ordered));
  }

  // Safety fallback to ensure exactly 22 R1 clubs
  if (r1All.length < 22) {
    const fallbackPool = [
      ...mexOrdered,
      ...usaOrdered,
      ...canOrdered,
      ...getLeagueOrdered('crc_primera'),
      ...getLeagueOrdered('hon_liga'),
      ...getLeagueOrdered('gua_liga'),
      ...getLeagueOrdered('pan_lpf'),
      ...getLeagueOrdered('slv_primera'),
      ...getLeagueOrdered('jam_premier'),
      ...getLeagueOrdered('concacaf_especial'),
    ];
    for (const id of fallbackPool) {
      if (r1All.length >= 22) break;
      if (!picked.has(id) && clubsMap.has(id)) {
        picked.add(id);
        r1All.push(id);
      }
    }
  }

  // Seed Pot A (top 11 by ranking: hosts Leg 2) vs Pot B (remaining 11: hosts Leg 1)
  const sortedR1 = [...r1All.slice(0, 22)].sort(
    (a, b) => getClubRankingScore(clubsMap.get(b)) - getClubRankingScore(clubsMap.get(a))
  );
  const potA = sortedR1.slice(0, 11);
  const potB = sortedR1.slice(11, 22).reverse();

  // Swap Pot B entries when possible to avoid same-country ties in Round One
  for (let i = 0; i < potA.length; i++) {
    const cA = clubsMap.get(potA[i])?.country;
    const cB = clubsMap.get(potB[i])?.country;
    if (cA && cA === cB) {
      const swapIdx = potB.findIndex(
        (cand, idx) =>
          idx !== i &&
          clubsMap.get(cand)?.country !== cA &&
          clubsMap.get(potB[i])?.country !== clubsMap.get(potA[idx])?.country
      );
      if (swapIdx >= 0) {
        const tmp = potB[i];
        potB[i] = potB[swapIdx];
        potB[swapIdx] = tmp;
      }
    }
  }

  // Map pairs so Pot B hosts Ida (home) and Pot A hosts Volta (away in Leg 1, home in Leg 2)
  const round1Pairs: Array<[string, string]> = potA.map((teamA, idx) => [potB[idx], teamA]);

  return {
    byeR16Ids,
    round1Pairs,
    allParticipants: [...byeR16Ids, ...round1Pairs.flatMap(([a, b]) => [a, b])],
  };
}

function getClubStadium(clubsMap: Map<string, Club>, clubId: string, fallback: string): string {
  if (!clubId || clubId.startsWith('TBD')) return fallback;
  return clubsMap.get(clubId)?.stadium.name || fallback;
}

/**
 * Generates all 51 fixtures of the Copa dos Campeões da CONCACAF (Feb–May every year):
 * - Primeira Rodada: 11 confrontos ida e volta (22 clubes -> 11 vencedores)
 * - Oitavas de Final: 8 confrontos ida e volta (11 vencedores R1 + 5 pré-classificados)
 * - Quartas de Final: 4 confrontos ida e volta
 * - Semifinais: 2 confrontos ida e volta
 * - Grande Final: Jogo Único em Junho
 */
export function generateConcacafChampionsFixtures(
  rawClubs: Club[],
  year: number = 2026,
  standingsWorldLeagues?: Partial<Record<WorldLeagueId, Standing[]>>,
  fixturesWorldLeagues?: Partial<Record<WorldLeagueId, Fixture[]>>,
  fixturesLeaguesCup?: Fixture[],
  fixturesWorldCups?: Partial<Record<WorldCupId, Fixture[]>>
): {
  fixtures: Fixture[];
  plan: ConcacafQualificationPlan;
} {
  const allClubs = withWorldGuestClubs(rawClubs);
  const clubsMap = new Map<string, Club>(allClubs.map((c) => [c.id, c]));
  const plan = selectConcacafChampionsParticipants(
    allClubs,
    year,
    standingsWorldLeagues,
    fixturesWorldLeagues,
    fixturesLeaguesCup,
    fixturesWorldCups
  );

  const fixtures: Fixture[] = [];

  const northBlockedDates = new Set<string>();
  for (const leagueId of ['usa_mls', 'mex_ligamx', 'can_cpl', 'crc_primera', 'jam_premier', 'hon_liga', 'pan_lpf', 'slv_primera', 'gua_liga', 'concacaf_especial'] as const) {
    for (const f of fixturesWorldLeagues?.[leagueId] || []) {
      if (f.date) northBlockedDates.add(f.date);
    }
  }

  const pickCleanDate = (preferred: string, minExclusiveDate: string = ''): string => {
    const offsets = [0, 1, -1, 2, -2, 7, -7, 8, -8, 6, -6, 14];
    for (const off of offsets) {
      const cand = off === 0 ? preferred : addDays(preferred, off);
      if (minExclusiveDate && cand <= minExclusiveDate) continue;
      if (!northBlockedDates.has(cand) && !isDateInFifaPause(cand)) {
        return cand;
      }
    }
    return preferred;
  };

  // Calendário oficial CONCACAF Champions Cup 2027 (2 fev – 5 jun)
  const r1IdaDate = pickCleanDate(`${year}-02-03`);
  const r1VoltaDate = pickCleanDate(`${year}-02-17`, r1IdaDate);
  const r16IdaDate = pickCleanDate(`${year}-03-10`, r1VoltaDate);
  const r16VoltaDate = pickCleanDate(`${year}-03-17`, r16IdaDate);
  const qfIdaDate = pickCleanDate(`${year}-04-07`, r16VoltaDate);
  const qfVoltaDate = pickCleanDate(`${year}-04-14`, qfIdaDate);
  const sfIdaDate = pickCleanDate(`${year}-04-28`, qfVoltaDate);
  const sfVoltaDate = pickCleanDate(`${year}-05-05`, sfIdaDate);
  const finalDate = year === 2027 ? '2027-06-05' : pickCleanDate(`${year}-06-05`, sfVoltaDate);

  // 1. Primeira Rodada (11 ties = 22 matches)
  plan.round1Pairs.forEach(([homeId, awayId], idx) => {
    fixtures.push({
      id: `conc_r1_m${idx}_ida`,
      round: 1,
      competition: 'concacaf_champions',
      cupPhase: 'Primeira Rodada',
      leg: 1,
      homeTeamId: homeId,
      awayTeamId: awayId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r1IdaDate,
      time: '20:00',
      stadiumName: getClubStadium(clubsMap, homeId, 'Estádio CONCACAF'),
    });
    fixtures.push({
      id: `conc_r1_m${idx}_volta`,
      round: 1,
      competition: 'concacaf_champions',
      cupPhase: 'Primeira Rodada',
      leg: 2,
      homeTeamId: awayId,
      awayTeamId: homeId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r1VoltaDate,
      time: '20:00',
      stadiumName: getClubStadium(clubsMap, awayId, 'Estádio CONCACAF'),
    });
  });

  // 2. Oitavas de Final (8 ties = 16 matches: 5 Byes + 11 Round One winners)
  // Lado Esquerdo (SF-1): R16-1 (m0) & R16-2 (m1) -> QF-1 | R16-3 (m2) & R16-4 (m3) -> QF-2
  // Lado Direito  (SF-2): R16-5 (m4) & R16-6 (m5) -> QF-3 | R16-7 (m6) & R16-8 (m7) -> QF-4
  const [bye0, bye1, bye2, bye3, bye4] = plan.byeR16Ids;
  const r16Pairings: Array<[string, string]> = [
    ['TBD_CONCACAF_R1_W0', bye0 || 'TBD_CONCACAF_BYE0'], // R16-1: W1 x CF Cruz Azul
    ['TBD_CONCACAF_R1_W1', bye1 || 'TBD_CONCACAF_BYE1'], // R16-2: W2 x Mount Pleasant FA
    ['TBD_CONCACAF_R1_W2', 'TBD_CONCACAF_R1_W3'], // R16-3: W3 x W4
    ['TBD_CONCACAF_R1_W4', bye2 || 'TBD_CONCACAF_BYE2'], // R16-4: W5 x LD Alajuelense
    ['TBD_CONCACAF_R1_W5', bye3 || 'TBD_CONCACAF_BYE3'], // R16-5: W6 x Toluca
    ['TBD_CONCACAF_R1_W6', 'TBD_CONCACAF_R1_W7'], // R16-6: W7 x W8
    ['TBD_CONCACAF_R1_W8', 'TBD_CONCACAF_R1_W9'], // R16-7: W9 x W10
    ['TBD_CONCACAF_R1_W10', bye4 || 'TBD_CONCACAF_BYE4'], // R16-8: W11 x Vancouver Whitecaps
  ];

  r16Pairings.forEach(([slotA, slotB], idx) => {
    fixtures.push({
      id: `conc_r16_m${idx}_ida`,
      round: 2,
      competition: 'concacaf_champions',
      cupPhase: 'Oitavas de Final',
      leg: 1,
      homeTeamId: slotA,
      awayTeamId: slotB,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16IdaDate,
      time: '20:00',
      stadiumName: getClubStadium(clubsMap, slotA, 'Estádio a definir'),
    });
    fixtures.push({
      id: `conc_r16_m${idx}_volta`,
      round: 2,
      competition: 'concacaf_champions',
      cupPhase: 'Oitavas de Final',
      leg: 2,
      homeTeamId: slotB,
      awayTeamId: slotA,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16VoltaDate,
      time: '20:00',
      stadiumName: getClubStadium(clubsMap, slotB, 'Estádio a definir'),
    });
  });

  // 3. Quartas de Final (4 ties = 8 matches)
  for (let q = 0; q < 4; q++) {
    const slotA = `TBD_CONCACAF_R16_W${q * 2}`;
    const slotB = `TBD_CONCACAF_R16_W${q * 2 + 1}`;
    fixtures.push({
      id: `conc_qf_m${q}_ida`,
      round: 3,
      competition: 'concacaf_champions',
      cupPhase: 'Quartas de Final',
      leg: 1,
      homeTeamId: slotA,
      awayTeamId: slotB,
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfIdaDate,
      time: '20:30',
      stadiumName: 'Estádio a definir',
    });
    fixtures.push({
      id: `conc_qf_m${q}_volta`,
      round: 3,
      competition: 'concacaf_champions',
      cupPhase: 'Quartas de Final',
      leg: 2,
      homeTeamId: slotB,
      awayTeamId: slotA,
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfVoltaDate,
      time: '20:30',
      stadiumName: 'Estádio a definir',
    });
  }

  // 4. Semifinais (2 ties = 4 matches)
  for (let s = 0; s < 2; s++) {
    const slotA = `TBD_CONCACAF_QF_W${s * 2}`;
    const slotB = `TBD_CONCACAF_QF_W${s * 2 + 1}`;
    fixtures.push({
      id: `conc_sf_m${s}_ida`,
      round: 4,
      competition: 'concacaf_champions',
      cupPhase: 'Semifinais',
      leg: 1,
      homeTeamId: slotA,
      awayTeamId: slotB,
      homeScore: null,
      awayScore: null,
      played: false,
      date: sfIdaDate,
      time: '21:00',
      stadiumName: 'Estádio a definir',
    });
    fixtures.push({
      id: `conc_sf_m${s}_volta`,
      round: 4,
      competition: 'concacaf_champions',
      cupPhase: 'Semifinais',
      leg: 2,
      homeTeamId: slotB,
      awayTeamId: slotA,
      homeScore: null,
      awayScore: null,
      played: false,
      date: sfVoltaDate,
      time: '21:00',
      stadiumName: 'Estádio a definir',
    });
  }

  // 5. Grande Final (Jogo Único em Maio)
  fixtures.push({
    id: 'conc_final',
    round: 5,
    competition: 'concacaf_champions',
    cupPhase: 'Grande Final da Concacaf Champions Cup',
    homeTeamId: 'TBD_CONCACAF_SF_W0',
    awayTeamId: 'TBD_CONCACAF_SF_W1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: finalDate,
    time: '20:00',
    stadiumName: 'Estádio Sede da Final CONCACAF',
  });

  return { fixtures, plan };
}

/**
 * Resolves the winner of a CONCACAF Champions Cup tie using aggregate score,
 * official away-goals tiebreaker (Gols Fora), and penalties if still level.
 */
export function resolveConcacafTieWinner(
  leg1?: Fixture,
  leg2OrSingle?: Fixture
): string | null {
  if (!leg2OrSingle || !leg2OrSingle.played) return null;

  if (leg2OrSingle.aggregateWinnerId) return leg2OrSingle.aggregateWinnerId;

  if (
    leg2OrSingle.penaltiesHome !== undefined &&
    leg2OrSingle.penaltiesAway !== undefined &&
    leg2OrSingle.penaltiesHome !== leg2OrSingle.penaltiesAway
  ) {
    return leg2OrSingle.penaltiesHome > leg2OrSingle.penaltiesAway
      ? leg2OrSingle.homeTeamId
      : leg2OrSingle.awayTeamId;
  }

  if (leg1 && leg1.played) {
    const teamA = leg1.homeTeamId; // hosts Leg 1, plays away in Leg 2
    const teamB = leg1.awayTeamId; // plays away in Leg 1, hosts Leg 2
    const teamA_AwayGoals = leg2OrSingle.awayScore || 0;
    const teamB_AwayGoals = leg1.awayScore || 0;
    const goalsA = (leg1.homeScore || 0) + teamA_AwayGoals;
    const goalsB = teamB_AwayGoals + (leg2OrSingle.homeScore || 0);

    if (goalsA > goalsB) return teamA;
    if (goalsB > goalsA) return teamB;

    // Regra oficial do Gol Fora de Casa na Concacaf Champions Cup
    if (teamA_AwayGoals > teamB_AwayGoals) return teamA;
    if (teamB_AwayGoals > teamA_AwayGoals) return teamB;

    return teamB;
  }

  const h = leg2OrSingle.homeScore || 0;
  const a = leg2OrSingle.awayScore || 0;
  return h >= a ? leg2OrSingle.homeTeamId : leg2OrSingle.awayTeamId;
}

/**
 * Synchronizes all 5 phases of the Concacaf Champions Cup bracket dynamically.
 */
export function syncConcacafChampionsBracket(
  fixtures: Fixture[],
  rawClubs: Club[] = []
): Fixture[] {
  if (!fixtures || fixtures.length === 0) return fixtures;
  const allClubs = withWorldGuestClubs(rawClubs);
  const clubsMap = new Map<string, Club>(allClubs.map((c) => [c.id, c]));

  let list = [...fixtures];
  const getFix = (id: string) => list.find((f) => f.id === id);

  const updateTwoLegs = (
    idaId: string,
    voltaId: string,
    slotA?: string | null,
    slotB?: string | null
  ) => {
    list = list.map((f) => {
      if (f.id === idaId && !f.played) {
        const nextHome = slotA && !slotA.startsWith('TBD') ? slotA : f.homeTeamId;
        const nextAway = slotB && !slotB.startsWith('TBD') ? slotB : f.awayTeamId;
        return {
          ...f,
          homeTeamId: nextHome,
          awayTeamId: nextAway,
          stadiumName: getClubStadium(clubsMap, nextHome, f.stadiumName || 'Estádio CONCACAF'),
        };
      }
      if (f.id === voltaId && !f.played) {
        const nextHome = slotB && !slotB.startsWith('TBD') ? slotB : f.homeTeamId;
        const nextAway = slotA && !slotA.startsWith('TBD') ? slotA : f.awayTeamId;
        return {
          ...f,
          homeTeamId: nextHome,
          awayTeamId: nextAway,
          stadiumName: getClubStadium(clubsMap, nextHome, f.stadiumName || 'Estádio CONCACAF'),
        };
      }
      return f;
    });
  };

  // Resolve 11 Primeira Rodada winners
  const r1Winners: Array<string | null> = [];
  for (let i = 0; i < 11; i++) {
    r1Winners.push(
      resolveConcacafTieWinner(getFix(`conc_r1_m${i}_ida`), getFix(`conc_r1_m${i}_volta`))
    );
  }

  // Assign into Oitavas de Final slots (11 R1 winners + 5 pre-seeded Byes — chaveamento oficial 2027)
  updateTwoLegs('conc_r16_m0_ida', 'conc_r16_m0_volta', r1Winners[0], undefined); // R16-1: W1 x CF Cruz Azul
  updateTwoLegs('conc_r16_m1_ida', 'conc_r16_m1_volta', r1Winners[1], undefined); // R16-2: W2 x Mount Pleasant FA
  updateTwoLegs('conc_r16_m2_ida', 'conc_r16_m2_volta', r1Winners[2], r1Winners[3]); // R16-3: W3 x W4
  updateTwoLegs('conc_r16_m3_ida', 'conc_r16_m3_volta', r1Winners[4], undefined); // R16-4: W5 x LD Alajuelense
  updateTwoLegs('conc_r16_m4_ida', 'conc_r16_m4_volta', r1Winners[5], undefined); // R16-5: W6 x Toluca
  updateTwoLegs('conc_r16_m5_ida', 'conc_r16_m5_volta', r1Winners[6], r1Winners[7]); // R16-6: W7 x W8
  updateTwoLegs('conc_r16_m6_ida', 'conc_r16_m6_volta', r1Winners[8], r1Winners[9]); // R16-7: W9 x W10
  updateTwoLegs('conc_r16_m7_ida', 'conc_r16_m7_volta', r1Winners[10], undefined); // R16-8: W11 x Vancouver Whitecaps

  // Oitavas -> Quartas
  for (let q = 0; q < 4; q++) {
    const w1 = resolveConcacafTieWinner(
      getFix(`conc_r16_m${q * 2}_ida`),
      getFix(`conc_r16_m${q * 2}_volta`)
    );
    const w2 = resolveConcacafTieWinner(
      getFix(`conc_r16_m${q * 2 + 1}_ida`),
      getFix(`conc_r16_m${q * 2 + 1}_volta`)
    );
    updateTwoLegs(`conc_qf_m${q}_ida`, `conc_qf_m${q}_volta`, w1, w2);
  }

  // Quartas -> Semifinais
  for (let s = 0; s < 2; s++) {
    const w1 = resolveConcacafTieWinner(
      getFix(`conc_qf_m${s * 2}_ida`),
      getFix(`conc_qf_m${s * 2}_volta`)
    );
    const w2 = resolveConcacafTieWinner(
      getFix(`conc_qf_m${s * 2 + 1}_ida`),
      getFix(`conc_qf_m${s * 2 + 1}_volta`)
    );
    updateTwoLegs(`conc_sf_m${s}_ida`, `conc_sf_m${s}_volta`, w1, w2);
  }

  // Semifinais -> Grande Final (Jogo Único)
  const fin1 = resolveConcacafTieWinner(getFix('conc_sf_m0_ida'), getFix('conc_sf_m0_volta'));
  const fin2 = resolveConcacafTieWinner(getFix('conc_sf_m1_ida'), getFix('conc_sf_m1_volta'));

  list = list.map((f) => {
    if (f.id !== 'conc_final' || f.played) return f;
    const nextHome = fin1 && !fin1.startsWith('TBD') ? fin1 : f.homeTeamId;
    const nextAway = fin2 && !fin2.startsWith('TBD') ? fin2 : f.awayTeamId;
    const hostClub = !nextHome.startsWith('TBD') ? clubsMap.get(nextHome) : undefined;
    return {
      ...f,
      homeTeamId: nextHome,
      awayTeamId: nextAway,
      stadiumName: hostClub ? `${hostClub.stadium.name} (Final Única CONCACAF)` : f.stadiumName,
    };
  });

  return list;
}
