import type { Club, Fixture, Standing } from '../types/game';
import { assignVariedMatchDaySlot } from './calendarUtils';
import { sortVenezuelaTable } from './venezuelaLeagueEngine';

// Equipes B / filiais permitidas na Liga FUTVE 2 (não podem subir para a 1ª divisão)
export const VENEZUELA_AFFILIATE_CLUB_IDS = new Set<string>([
  'sa_ven2_monagas_b',
  'sa_ven2_zamora_b',
  'sa_ven2_puerto_cabello_b',
]);

export function isVenezuelaAffiliateClub(clubId: string | undefined | null): boolean {
  if (!clubId) return false;
  return VENEZUELA_AFFILIATE_CLUB_IDS.has(clubId);
}

// Grupo Centro-Ocidental (8 clubes na base 2027)
export const VENEZUELA_B_GROUP_OCCIDENTAL: readonly string[] = [
  'sa_ven2_deportivo_lara',
  'sa_ven2_yaracuyanos',
  'sa_ven2_urena',
  'sa_ven2_zamora_b',
  'sa_ven2_el_vigia',
  'sa_ven2_puerto_cabello_b',
  'sa_ven2_atletico_barinas',
  'sa_ven2_real_frontera',
];

// Grupo Centro-Oriental (9 clubes na base 2027, com a chegada do Anzoátegui FC rebaixado)
export const VENEZUELA_B_GROUP_ORIENTAL: readonly string[] = [
  'anz',
  'sa_ven2_monagas_b',
  'sa_ven2_aragua',
  'sa_ven2_deportivo_miranda',
  'sa_ven2_bolivar_sc',
  'sa_ven2_dynamo_puerto',
  'sa_ven2_mineros',
  'sa_ven2_atletico_avila',
  'sa_ven2_maritimo',
];

export function isVenezuelaBRegularFixture(f: Fixture): boolean {
  return (
    f.competition === 'liga_ven_2' &&
    (f.id.includes('_gocc_') || f.id.includes('_gori_'))
  );
}

export function isVenezuelaBGroupFixture(f: Fixture, group: 'occidental' | 'oriental'): boolean {
  return (
    f.competition === 'liga_ven_2' &&
    f.id.includes(group === 'occidental' ? '_gocc_' : '_gori_')
  );
}

export function isVenezuelaBKnockoutFixture(f: Fixture): boolean {
  return f.competition === 'liga_ven_2' && !isVenezuelaBRegularFixture(f);
}

function computeStandingsFromFixtures(teamIds: string[], fixtures: Fixture[]): Standing[] {
  const map = new Map<string, Standing>();
  for (const tid of teamIds) {
    if (!tid || tid.startsWith('TBD')) continue;
    map.set(tid, {
      teamId: tid,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0,
      form: [],
    });
  }
  for (const f of fixtures) {
    if (!f.played || f.homeScore === null || f.awayScore === null) continue;
    const h = map.get(f.homeTeamId);
    const a = map.get(f.awayTeamId);
    if (!h || !a) continue;
    h.played++;
    a.played++;
    h.goalsFor += f.homeScore;
    h.goalsAgainst += f.awayScore;
    a.goalsFor += f.awayScore;
    a.goalsAgainst += f.homeScore;
    h.goalDifference = h.goalsFor - h.goalsAgainst;
    a.goalDifference = a.goalsFor - a.goalsAgainst;
    if (f.homeScore > f.awayScore) {
      h.won++;
      h.points += 3;
      h.form.push('V');
      a.lost++;
      a.form.push('D');
    } else if (f.homeScore < f.awayScore) {
      a.won++;
      a.points += 3;
      a.form.push('V');
      h.lost++;
      h.form.push('D');
    } else {
      h.drawn++;
      a.drawn++;
      h.points++;
      a.points++;
      h.form.push('E');
      a.form.push('E');
    }
  }
  return sortVenezuelaTable(
    Array.from(map.values()).map((s) => ({ ...s, form: s.form.slice(-5) }))
  );
}

export function computeVenezuelaBGroupStandings(
  fixtures: Fixture[] | undefined,
  group: 'occidental' | 'oriental'
): Standing[] {
  const list = (fixtures || []).filter((f) => isVenezuelaBGroupFixture(f, group));
  const ids = new Set<string>();
  for (const f of list) {
    if (f.homeTeamId && !f.homeTeamId.startsWith('TBD')) ids.add(f.homeTeamId);
    if (f.awayTeamId && !f.awayTeamId.startsWith('TBD')) ids.add(f.awayTeamId);
  }
  return computeStandingsFromFixtures(Array.from(ids), list);
}

export function computeVenezuelaBOverallStandings(
  fixtures: Fixture[] | undefined,
  baseStandings: Standing[] | undefined
): Standing[] {
  const list = (fixtures || []).filter(isVenezuelaBRegularFixture);
  const ids = new Set<string>((baseStandings || []).map((s) => s.teamId));
  for (const f of list) {
    if (f.homeTeamId && !f.homeTeamId.startsWith('TBD')) ids.add(f.homeTeamId);
    if (f.awayTeamId && !f.awayTeamId.startsWith('TBD')) ids.add(f.awayTeamId);
  }
  return computeStandingsFromFixtures(Array.from(ids), list);
}

function getSingleMatchWinner(f: Fixture | undefined): string | null {
  if (!f || !f.played || f.homeScore === null || f.awayScore === null) return null;
  if (f.homeScore > f.awayScore) return f.homeTeamId;
  if (f.awayScore > f.homeScore) return f.awayTeamId;
  if ((f.penaltiesHome ?? 0) > (f.penaltiesAway ?? 0)) return f.homeTeamId;
  if ((f.penaltiesAway ?? 0) > (f.penaltiesHome ?? 0)) return f.awayTeamId;
  return f.homeTeamId;
}

function getTwoLegWinner(ida: Fixture | undefined, volta: Fixture | undefined): string | null {
  if (!ida || !volta || !ida.played || !volta.played) return null;
  if (
    ida.homeScore === null ||
    ida.awayScore === null ||
    volta.homeScore === null ||
    volta.awayScore === null
  ) {
    return null;
  }
  const hostSecond = volta.homeTeamId;
  const guestSecond = volta.awayTeamId;
  const hostGoals =
    (ida.homeTeamId === hostSecond ? ida.homeScore : ida.awayScore) + volta.homeScore;
  const guestGoals =
    (ida.homeTeamId === guestSecond ? ida.homeScore : ida.awayScore) + volta.awayScore;
  if (hostGoals > guestGoals) return hostSecond;
  if (guestGoals > hostGoals) return guestSecond;
  if ((volta.penaltiesHome ?? 0) > (volta.penaltiesAway ?? 0)) return hostSecond;
  if ((volta.penaltiesAway ?? 0) > (volta.penaltiesHome ?? 0)) return guestSecond;
  return hostSecond;
}

function getTwoLegLoser(ida: Fixture | undefined, volta: Fixture | undefined): string | null {
  const w = getTwoLegWinner(ida, volta);
  if (!w || !volta) return null;
  return w === volta.homeTeamId ? volta.awayTeamId : volta.homeTeamId;
}

export interface VenezuelaBOutcome {
  championId: string | null;
  runnerUpId: string | null;
  promotedId: string | null; // apenas 1 vaga; se o campeão for filial, sobe o melhor clube independente
  promotedIds: string[];
}

export function resolveVenezuelaBOutcome(
  fixtures: Fixture[] | undefined,
  standings: Standing[] | undefined
): VenezuelaBOutcome {
  const list = fixtures || [];
  const overall = computeVenezuelaBOverallStandings(list, standings);
  const finIda = list.find((f) => f.id.includes('_po_fin_ida'));
  const finVolta = list.find((f) => f.id.includes('_po_fin_volta'));
  const championId = getTwoLegWinner(finIda, finVolta) || overall[0]?.teamId || null;
  const runnerUpId =
    getTwoLegLoser(finIda, finVolta) ||
    overall.find((r) => r.teamId !== championId)?.teamId ||
    null;

  let promotedId: string | null = null;
  if (championId && !isVenezuelaAffiliateClub(championId)) {
    promotedId = championId;
  } else if (runnerUpId && !isVenezuelaAffiliateClub(runnerUpId)) {
    promotedId = runnerUpId;
  } else {
    promotedId = overall.find((r) => !isVenezuelaAffiliateClub(r.teamId))?.teamId || null;
  }

  return {
    championId,
    runnerUpId,
    promotedId,
    promotedIds: promotedId ? [promotedId] : [],
  };
}

function interpolateDates(startIso: string, endIso: string, count: number): string[] {
  const startMs = Date.parse(`${startIso}T12:00:00Z`);
  const endMs = Date.parse(`${endIso}T12:00:00Z`);
  if (count <= 1) return [startIso];
  const step = (endMs - startMs) / (count - 1);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(startMs + step * i);
    return d.toISOString().slice(0, 10);
  });
}

function buildSingleRoundRobin(teamIds: string[]): Array<Array<[string, string]>> {
  const ids = [...teamIds];
  if (ids.length % 2 !== 0) ids.push('BYE');
  const n = ids.length;
  const roundsCount = n - 1;
  const fixed = ids[0];
  let rot = ids.slice(1);
  const rounds: Array<Array<[string, string]>> = [];
  for (let r = 0; r < roundsCount; r++) {
    const ord = [fixed, ...rot];
    const matches: Array<[string, string]> = [];
    for (let m = 0; m < n / 2; m++) {
      const a = ord[m];
      const b = ord[n - 1 - m];
      if (a === 'BYE' || b === 'BYE') continue;
      matches.push((r + m) % 2 === 0 ? [a, b] : [b, a]);
    }
    rounds.push(matches);
    rot = [rot[rot.length - 1], ...rot.slice(0, rot.length - 1)];
  }
  return rounds;
}

function buildQuadRoundRobin(teamIds: string[]): Array<Array<[string, string]>> {
  const t1 = buildSingleRoundRobin(teamIds);
  const t2 = t1.map((rm) => rm.map(([a, b]) => [b, a] as [string, string]));
  return [...t1, ...t2, ...t1, ...t2];
}

/**
 * Gera o calendário da Liga FUTVE 2 (17 clubes):
 * - 2 grupos regionalizados em 4 turnos:
 *   • Grupo Centro-Ocidental (8 clubes, 28 rodadas / 28 jogos por clube)
 *   • Grupo Centro-Oriental (9 clubes, 36 rodadas com folga / 32 jogos por clube)
 * - Repescagem (jogo único): 5º do grupo maior × 4º do grupo menor.
 * - Quartas de final, Semifinais e Final em ida e volta. Apenas 1 acesso.
 */
export function generateVenezuelaSegundaSchedule(
  clubs: Club[],
  seasonYear: number = 2027
): Fixture[] {
  const pool = [...clubs];
  if (pool.length < 2) return [];
  const clubMap = new Map(pool.map((c) => [c.id, c]));
  const availableIds = new Set(pool.map((c) => c.id));

  const occ = VENEZUELA_B_GROUP_OCCIDENTAL.filter((id) => availableIds.has(id));
  const ori = VENEZUELA_B_GROUP_ORIENTAL.filter((id) => availableIds.has(id));
  const placed = new Set([...occ, ...ori]);
  const unplaced = pool.map((c) => c.id).filter((id) => !placed.has(id));
  for (const id of unplaced) {
    if (occ.length <= ori.length) occ.push(id);
    else ori.push(id);
  }
  while (occ.length > ori.length + 1) {
    const moved = occ.pop();
    if (moved) ori.push(moved);
  }
  while (ori.length > occ.length + 1) {
    const moved = ori.pop();
    if (moved) occ.push(moved);
  }

  const occRounds = buildQuadRoundRobin(occ);
  const oriRounds = buildQuadRoundRobin(ori);
  const maxRegRounds = Math.max(occRounds.length, oriRounds.length);

  const regStart = `${seasonYear}-02-20`;
  const regEnd = `${seasonYear}-10-24`;
  const occDates = interpolateDates(regStart, regEnd, occRounds.length);
  const oriDates = interpolateDates(regStart, regEnd, oriRounds.length);

  const fixtures: Fixture[] = [];

  const emitGroup = (
    group: 'occidental' | 'oriental',
    rounds: Array<Array<[string, string]>>,
    dates: string[]
  ) => {
    const tag = group === 'occidental' ? 'gocc' : 'gori';
    const label = group === 'occidental' ? 'Centro-Ocidental' : 'Centro-Oriental';
    rounds.forEach((matches, rIdx) => {
      const round = rIdx + 1;
      const baseDate = dates[rIdx];
      const prevDate = rIdx > 0 ? dates[rIdx - 1] : undefined;
      const nextDate = rIdx < rounds.length - 1 ? dates[rIdx + 1] : undefined;
      matches.forEach(([homeId, awayId], mIdx) => {
        const slot = assignVariedMatchDaySlot(
          baseDate,
          mIdx,
          round,
          maxRegRounds + 7,
          `liga_ven_2_${tag}_${seasonYear}`,
          {
            minDate: regStart,
            maxDate: regEnd,
            prevRoundBaseDate: prevDate,
            nextRoundBaseDate: nextDate,
            region: 'south_america',
            fallbackTime: mIdx % 2 === 0 ? '15:30' : '18:00',
          }
        );
        fixtures.push({
          id: `liga_ven_2_${seasonYear}_${tag}_r${round}_m${mIdx}`,
          round,
          competition: 'liga_ven_2',
          groupName: label,
          homeTeamId: homeId,
          awayTeamId: awayId,
          homeScore: null,
          awayScore: null,
          played: false,
          date: slot.date,
          time: slot.time,
          stadiumName: clubMap.get(homeId)?.stadium?.name || 'Estádio a definir',
        });
      });
    });
  };

  emitGroup('occidental', occRounds, occDates);
  emitGroup('oriental', oriRounds, oriDates);

  // Repescagem (jogo único — 8ª vaga das quartas)
  const playInRound = maxRegRounds + 1;
  fixtures.push({
    id: `liga_ven_2_${seasonYear}_po_playin`,
    round: playInRound,
    competition: 'liga_ven_2',
    groupName: 'Repescagem',
    homeTeamId: 'TBD_VENB_PI_H',
    awayTeamId: 'TBD_VENB_PI_A',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${seasonYear}-10-31`,
    time: '16:00',
    stadiumName: 'Estádio a definir',
    cupPhase: 'Repescagem',
  });

  const emitTwoLegPair = (
    idPrefix: string,
    roundIda: number,
    roundVolta: number,
    dateIda: string,
    dateVolta: string,
    groupLabel: string,
    phaseLabel: string,
    awayFirstPlaceholder: string,
    homeFirstPlaceholder: string,
    timeIda: string,
    timeVolta: string
  ) => {
    fixtures.push(
      {
        id: `${idPrefix}_ida`,
        round: roundIda,
        competition: 'liga_ven_2',
        groupName: groupLabel,
        homeTeamId: awayFirstPlaceholder,
        awayTeamId: homeFirstPlaceholder,
        homeScore: null,
        awayScore: null,
        played: false,
        date: dateIda,
        time: timeIda,
        stadiumName: 'Estádio a definir',
        cupPhase: `${phaseLabel} • Ida`,
        leg: 1,
      },
      {
        id: `${idPrefix}_volta`,
        round: roundVolta,
        competition: 'liga_ven_2',
        groupName: groupLabel,
        homeTeamId: homeFirstPlaceholder,
        awayTeamId: awayFirstPlaceholder,
        homeScore: null,
        awayScore: null,
        played: false,
        date: dateVolta,
        time: timeVolta,
        stadiumName: 'Estádio a definir',
        cupPhase: `${phaseLabel} • Volta`,
        leg: 2,
      }
    );
  };

  // Quartas de final (ida e volta, cruzadas entre grupos)
  const qfRound = playInRound + 1;
  emitTwoLegPair(
    `liga_ven_2_${seasonYear}_po_qf1`,
    qfRound,
    qfRound + 1,
    `${seasonYear}-11-07`,
    `${seasonYear}-11-14`,
    'Quartas de Final',
    'Quartas 1',
    'TBD_VENB_PIW',
    'TBD_VENB_G1_1',
    '15:30',
    '15:30'
  );
  emitTwoLegPair(
    `liga_ven_2_${seasonYear}_po_qf2`,
    qfRound,
    qfRound + 1,
    `${seasonYear}-11-07`,
    `${seasonYear}-11-14`,
    'Quartas de Final',
    'Quartas 2',
    'TBD_VENB_G1_4',
    'TBD_VENB_G2_1',
    '16:00',
    '16:00'
  );
  emitTwoLegPair(
    `liga_ven_2_${seasonYear}_po_qf3`,
    qfRound,
    qfRound + 1,
    `${seasonYear}-11-07`,
    `${seasonYear}-11-14`,
    'Quartas de Final',
    'Quartas 3',
    'TBD_VENB_G2_3',
    'TBD_VENB_G1_2',
    '16:30',
    '16:30'
  );
  emitTwoLegPair(
    `liga_ven_2_${seasonYear}_po_qf4`,
    qfRound,
    qfRound + 1,
    `${seasonYear}-11-07`,
    `${seasonYear}-11-14`,
    'Quartas de Final',
    'Quartas 4',
    'TBD_VENB_G1_3',
    'TBD_VENB_G2_2',
    '17:00',
    '17:00'
  );

  // Semifinais (ida e volta)
  const sfRound = qfRound + 2;
  emitTwoLegPair(
    `liga_ven_2_${seasonYear}_po_sf1`,
    sfRound,
    sfRound + 1,
    `${seasonYear}-11-21`,
    `${seasonYear}-11-28`,
    'Semifinal',
    'Semifinal 1',
    'TBD_VENB_QF4',
    'TBD_VENB_QF1',
    '16:00',
    '16:00'
  );
  emitTwoLegPair(
    `liga_ven_2_${seasonYear}_po_sf2`,
    sfRound,
    sfRound + 1,
    `${seasonYear}-11-21`,
    `${seasonYear}-11-28`,
    'Semifinal',
    'Semifinal 2',
    'TBD_VENB_QF3',
    'TBD_VENB_QF2',
    '18:00',
    '18:00'
  );

  // Final (ida e volta)
  const finRound = sfRound + 2;
  emitTwoLegPair(
    `liga_ven_2_${seasonYear}_po_fin`,
    finRound,
    finRound + 1,
    `${seasonYear}-12-05`,
    `${seasonYear}-12-12`,
    'Final',
    'Final Liga FUTVE 2',
    'TBD_VENB_SF2',
    'TBD_VENB_SF1',
    '16:30',
    '16:30'
  );

  return fixtures;
}

function assignPair(
  ida: Fixture | undefined,
  volta: Fixture | undefined,
  homeFirstLegId: string,
  homeSecondLegId: string
): void {
  if (!ida || !volta || ida.played) return;
  if (!ida.homeTeamId.startsWith('TBD')) return;
  ida.homeTeamId = homeFirstLegId;
  ida.awayTeamId = homeSecondLegId;
  volta.homeTeamId = homeSecondLegId;
  volta.awayTeamId = homeFirstLegId;
}

export function syncVenezuelaBPlayoffs(fixtures: Fixture[] | undefined): Fixture[] {
  if (!fixtures || fixtures.length === 0) return [];
  const next = fixtures.map((f) => ({ ...f }));

  const regFixes = next.filter(isVenezuelaBRegularFixture);
  const allRegDone = regFixes.length > 0 && regFixes.every((f) => f.played);

  const playIn = next.find((f) => f.id.includes('_po_playin'));
  const findPair = (key: string): [Fixture | undefined, Fixture | undefined] => [
    next.find((f) => f.id.includes(`_po_${key}_ida`)),
    next.find((f) => f.id.includes(`_po_${key}_volta`)),
  ];

  const [qf1I, qf1V] = findPair('qf1');
  const [qf2I, qf2V] = findPair('qf2');
  const [qf3I, qf3V] = findPair('qf3');
  const [qf4I, qf4V] = findPair('qf4');
  const [sf1I, sf1V] = findPair('sf1');
  const [sf2I, sf2V] = findPair('sf2');
  const [finI, finV] = findPair('fin');

  if (allRegDone) {
    const occ = computeVenezuelaBGroupStandings(next, 'occidental');
    const ori = computeVenezuelaBGroupStandings(next, 'oriental');
    // Grupo maior (normalmente Oriental com 9) classifica 4 diretos + 5º na repescagem;
    // grupo menor (normalmente Ocidental com 8) classifica 3 diretos + 4º na repescagem.
    const larger = ori.length >= occ.length ? ori : occ;
    const smaller = ori.length >= occ.length ? occ : ori;

    if (playIn && !playIn.played && playIn.homeTeamId.startsWith('TBD') && larger[4] && smaller[3]) {
      playIn.homeTeamId = larger[4].teamId;
      playIn.awayTeamId = smaller[3].teamId;
    }

    if (larger.length >= 4 && smaller.length >= 3) {
      assignPair(qf2I, qf2V, larger[3].teamId, smaller[0].teamId);
      assignPair(qf3I, qf3V, smaller[2].teamId, larger[1].teamId);
      assignPair(qf4I, qf4V, larger[2].teamId, smaller[1].teamId);

      const piWinner = getSingleMatchWinner(playIn);
      if (piWinner) {
        assignPair(qf1I, qf1V, piWinner, larger[0].teamId);
      }
    }
  }

  const wqf1 = getTwoLegWinner(qf1I, qf1V);
  const wqf2 = getTwoLegWinner(qf2I, qf2V);
  const wqf3 = getTwoLegWinner(qf3I, qf3V);
  const wqf4 = getTwoLegWinner(qf4I, qf4V);
  if (wqf1 && wqf4) assignPair(sf1I, sf1V, wqf4, wqf1);
  if (wqf2 && wqf3) assignPair(sf2I, sf2V, wqf3, wqf2);

  const wsf1 = getTwoLegWinner(sf1I, sf1V);
  const wsf2 = getTwoLegWinner(sf2I, sf2V);
  if (wsf1 && wsf2) assignPair(finI, finV, wsf2, wsf1);

  return next;
}

export function ensureVenezuelaSegundaFixtures(
  existingFixtures: Fixture[] | undefined,
  leagueClubs: Club[],
  seasonYear: number = 2027
): Fixture[] {
  const list = existingFixtures || [];
  const hasOcc = list.some((f) => f.id.includes('_gocc_'));
  const hasOri = list.some((f) => f.id.includes('_gori_'));
  const hasPo = list.some((f) => f.id.includes('_po_fin_volta'));
  if (list.length >= 220 && hasOcc && hasOri && hasPo) {
    return syncVenezuelaBPlayoffs(list);
  }
  return generateVenezuelaSegundaSchedule(leagueClubs, seasonYear);
}
