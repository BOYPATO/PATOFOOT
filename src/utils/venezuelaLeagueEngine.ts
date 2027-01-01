import type { Club, Fixture, Standing } from '../types/game';
import { assignVariedMatchDaySlot } from './calendarUtils';

export const CURRENT_VENEZUELA_FORMAT_VERSION = 1;
export const CURRENT_VENEZUELA_SEGUNDA_VERSION = 1;

// Rebaixado da Liga FUTVE (2026 -> 2027): Anzoátegui FC
const DEFAULT_VENEZUELA_2027_RELEGATED_TO_TIER2 = new Set<string>([
  'anz',
]);

// Promovido da Liga FUTVE 2 para a elite (2026 -> 2027): Barquisimeto SC (campeão)
const DEFAULT_VENEZUELA_2027_PROMOTED_TO_TIER1 = new Set<string>([
  'sa_ven2_barquisimeto',
]);

export function resolveDefaultVenezuela2027Tier(
  club: Pick<Club, 'id' | 'country' | 'division' | 'venezuelaLeagueTier'>
): 1 | 2 | 3 {
  if (
    club.venezuelaLeagueTier === 1 ||
    club.venezuelaLeagueTier === 2 ||
    club.venezuelaLeagueTier === 3
  ) {
    return club.venezuelaLeagueTier;
  }
  if (DEFAULT_VENEZUELA_2027_PROMOTED_TO_TIER1.has(club.id)) return 1;
  if (DEFAULT_VENEZUELA_2027_RELEGATED_TO_TIER2.has(club.id)) return 2;
  if (club.id.startsWith('sa_ven2_')) return 2;
  return 1;
}

export function isVenezuelaAperturaRegularFixture(f: Fixture): boolean {
  return f.competition === 'liga_ven' && f.id.includes('_ape_r');
}

export function isVenezuelaClausuraRegularFixture(f: Fixture): boolean {
  return f.competition === 'liga_ven' && f.id.includes('_cla_r');
}

export function isVenezuelaRegularFixture(f: Fixture): boolean {
  return isVenezuelaAperturaRegularFixture(f) || isVenezuelaClausuraRegularFixture(f);
}

export function isVenezuelaKnockoutFixture(f: Fixture): boolean {
  return f.competition === 'liga_ven' && !isVenezuelaRegularFixture(f);
}

export function sortVenezuelaTable(table: Standing[]): Standing[] {
  return [...table].sort(
    (a, b) =>
      b.points - a.points ||
      b.goalDifference - a.goalDifference ||
      b.goalsFor - a.goalsFor ||
      b.won - a.won
  );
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

/**
 * Tabela Acumulada da Liga FUTVE 2027 (26 rodadas: 13 Apertura + 13 Clausura).
 * Exclui todos os mata-matas (quartas, semifinais, finais de semestre e Final Absoluta).
 */
export function computeVenezuelaAnnualStandings(
  fixtures: Fixture[] | undefined,
  baseStandings: Standing[] | undefined
): Standing[] {
  const list = (fixtures || []).filter(isVenezuelaRegularFixture);
  const ids = new Set<string>((baseStandings || []).map((s) => s.teamId));
  for (const f of list) {
    if (f.homeTeamId && !f.homeTeamId.startsWith('TBD')) ids.add(f.homeTeamId);
    if (f.awayTeamId && !f.awayTeamId.startsWith('TBD')) ids.add(f.awayTeamId);
  }
  return computeStandingsFromFixtures(Array.from(ids), list);
}

export function computeVenezuelaSplitStandings(
  fixtures: Fixture[] | undefined,
  baseStandings: Standing[] | undefined,
  split: 'apertura' | 'clausura'
): Standing[] {
  const filterFn =
    split === 'apertura' ? isVenezuelaAperturaRegularFixture : isVenezuelaClausuraRegularFixture;
  const list = (fixtures || []).filter(filterFn);
  const ids = new Set<string>((baseStandings || []).map((s) => s.teamId));
  for (const f of list) {
    if (f.homeTeamId && !f.homeTeamId.startsWith('TBD')) ids.add(f.homeTeamId);
    if (f.awayTeamId && !f.awayTeamId.startsWith('TBD')) ids.add(f.awayTeamId);
  }
  return computeStandingsFromFixtures(Array.from(ids), list);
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

export interface VenezuelaSeasonOutcome {
  aperturaChampId: string | null;
  aperturaRunnerUpId: string | null;
  clausuraChampId: string | null;
  clausuraRunnerUpId: string | null;
  annualLeaderId: string | null;
  championId: string | null;
  runnerUpId: string | null;
}

export function resolveVenezuelaSeasonOutcome(
  fixtures: Fixture[] | undefined,
  standings: Standing[] | undefined
): VenezuelaSeasonOutcome {
  const list = fixtures || [];
  const annual = computeVenezuelaAnnualStandings(list, standings);
  const apeTable = computeVenezuelaSplitStandings(list, standings, 'apertura');
  const claTable = computeVenezuelaSplitStandings(list, standings, 'clausura');

  const apeFinIda = list.find((f) => f.id.includes('_ape_fin_ida'));
  const apeFinVolta = list.find((f) => f.id.includes('_ape_fin_volta'));
  const claFinIda = list.find((f) => f.id.includes('_cla_fin_ida'));
  const claFinVolta = list.find((f) => f.id.includes('_cla_fin_volta'));
  const absFinIda = list.find((f) => f.id.includes('_abs_fin_ida'));
  const absFinVolta = list.find((f) => f.id.includes('_abs_fin_volta'));

  const aperturaChampId = getTwoLegWinner(apeFinIda, apeFinVolta) || apeTable[0]?.teamId || null;
  const aperturaRunnerUpId =
    getTwoLegLoser(apeFinIda, apeFinVolta) ||
    apeTable.find((r) => r.teamId !== aperturaChampId)?.teamId ||
    null;

  const clausuraChampId = getTwoLegWinner(claFinIda, claFinVolta) || claTable[0]?.teamId || null;
  const clausuraRunnerUpId =
    getTwoLegLoser(claFinIda, claFinVolta) ||
    claTable.find((r) => r.teamId !== clausuraChampId)?.teamId ||
    null;

  const annualLeaderId = annual[0]?.teamId || null;

  let championId: string | null = annualLeaderId;
  let runnerUpId: string | null = annual[1]?.teamId || null;

  if (aperturaChampId && clausuraChampId && aperturaChampId === clausuraChampId) {
    championId = aperturaChampId;
    runnerUpId = annual.find((r) => r.teamId !== championId)?.teamId || annual[1]?.teamId || null;
  } else {
    const absWinner = getTwoLegWinner(absFinIda, absFinVolta);
    const absLoser = getTwoLegLoser(absFinIda, absFinVolta);
    if (absWinner) {
      championId = absWinner;
      runnerUpId = absLoser || annual.find((r) => r.teamId !== championId)?.teamId || null;
    } else if (aperturaChampId) {
      championId = aperturaChampId;
      runnerUpId =
        clausuraChampId && clausuraChampId !== aperturaChampId
          ? clausuraChampId
          : annual.find((r) => r.teamId !== championId)?.teamId || null;
    }
  }

  return {
    aperturaChampId,
    aperturaRunnerUpId,
    clausuraChampId,
    clausuraRunnerUpId,
    annualLeaderId,
    championId,
    runnerUpId,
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

/**
 * Gera o calendário oficial 2027 da Liga FUTVE (14 clubes):
 * - Apertura: Fase Regular turno único (R1–R13, 22/jan–18/abr) + Quartas (R14–R15), Semifinais (R16–R17) e Final (R18–R19) ida e volta.
 * - Clausura: Fase Regular returno invertido (R20–R32, 10/jul–03/out) + Quartas (R33–R34), Semifinais (R35–R36) e Final (R37–R38) ida e volta.
 * - Final Absoluta (ida e volta, R39–R40, nov): Campeão Apertura × Campeão Clausura.
 */
export function generateVenezuelaLigaSchedule(
  clubs: Club[],
  seasonYear: number = 2027
): Fixture[] {
  const pool = [...clubs];
  if (pool.length < 2) return [];
  const clubMap = new Map(pool.map((c) => [c.id, c]));

  const shuffled = pool.map((c) => c.id);
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const apeRounds = buildSingleRoundRobin(shuffled);
  const claRounds = apeRounds.map((rm) => rm.map(([a, b]) => [b, a] as [string, string]));

  const fixtures: Fixture[] = [];

  const emitRegular = (
    split: 'ape' | 'cla',
    rounds: Array<Array<[string, string]>>,
    startIso: string,
    endIso: string,
    offset: number
  ) => {
    const dates = interpolateDates(startIso, endIso, rounds.length);
    const label = split === 'ape' ? 'Apertura' : 'Clausura';
    const openingDates2027 = ['2027-01-22', '2027-01-23', '2027-01-24'];
    rounds.forEach((matches, rIdx) => {
      const actualRound = offset + rIdx + 1;
      const baseDate = dates[rIdx];
      const prevDate = rIdx > 0 ? dates[rIdx - 1] : undefined;
      const nextDate = rIdx < rounds.length - 1 ? dates[rIdx + 1] : undefined;
      matches.forEach(([homeId, awayId], mIdx) => {
        const slot = assignVariedMatchDaySlot(
          baseDate,
          mIdx,
          actualRound,
          40,
          `liga_ven_${split}_${seasonYear}`,
          {
            minDate: startIso,
            maxDate: endIso,
            prevRoundBaseDate: prevDate,
            nextRoundBaseDate: nextDate,
            region: 'south_america',
            fallbackTime: mIdx % 2 === 0 ? '17:00' : '19:30',
          }
        );
        const matchDate =
          seasonYear === 2027 && split === 'ape' && rIdx === 0
            ? openingDates2027[mIdx % openingDates2027.length]
            : slot.date;
        fixtures.push({
          id: `liga_ven_${seasonYear}_${split}_r${rIdx + 1}_m${mIdx}`,
          round: actualRound,
          competition: 'liga_ven',
          groupName: label,
          homeTeamId: homeId,
          awayTeamId: awayId,
          homeScore: null,
          awayScore: null,
          played: false,
          date: matchDate,
          time: slot.time,
          stadiumName: clubMap.get(homeId)?.stadium?.name || 'Estádio a definir',
        });
      });
    });
  };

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
        competition: 'liga_ven',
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
        competition: 'liga_ven',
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

  const emitSplitKnockout = (
    split: 'ape' | 'cla',
    qfRoundIda: number,
    qfDates: [string, string],
    sfDates: [string, string],
    finDates: [string, string]
  ) => {
    const label = split === 'ape' ? 'Apertura' : 'Clausura';
    const tag = split.toUpperCase();
    // Quartas: A(1x8), B(2x7), C(3x6), D(4x5) — melhor colocado manda a volta
    const qfPairs: Array<[string, number, number, string]> = [
      ['qfa', 1, 8, 'Série A'],
      ['qfb', 2, 7, 'Série B'],
      ['qfc', 3, 6, 'Série C'],
      ['qfd', 4, 5, 'Série D'],
    ];
    qfPairs.forEach(([key, high, low, serie], idx) => {
      emitTwoLegPair(
        `liga_ven_${seasonYear}_${split}_${key}`,
        qfRoundIda,
        qfRoundIda + 1,
        qfDates[0],
        qfDates[1],
        `${label} - Quartas (${serie})`,
        `${label} • Quartas (${serie})`,
        `TBD_${tag}_${low}`,
        `TBD_${tag}_${high}`,
        idx % 2 === 0 ? '17:00' : '19:30',
        idx % 2 === 0 ? '17:00' : '19:30'
      );
    });
    // Semifinais: Vencedor A x Vencedor D; Vencedor B x Vencedor C
    emitTwoLegPair(
      `liga_ven_${seasonYear}_${split}_sf1`,
      qfRoundIda + 2,
      qfRoundIda + 3,
      sfDates[0],
      sfDates[1],
      `${label} - Semifinal`,
      `${label} • Semifinal 1`,
      `TBD_${tag}_QFD`,
      `TBD_${tag}_QFA`,
      '17:00',
      '17:00'
    );
    emitTwoLegPair(
      `liga_ven_${seasonYear}_${split}_sf2`,
      qfRoundIda + 2,
      qfRoundIda + 3,
      sfDates[0],
      sfDates[1],
      `${label} - Semifinal`,
      `${label} • Semifinal 2`,
      `TBD_${tag}_QFC`,
      `TBD_${tag}_QFB`,
      '19:30',
      '19:30'
    );
    // Final do semestre (ida e volta)
    emitTwoLegPair(
      `liga_ven_${seasonYear}_${split}_fin`,
      qfRoundIda + 4,
      qfRoundIda + 5,
      finDates[0],
      finDates[1],
      `${label} - Final`,
      `${label} • Final`,
      `TBD_${tag}_SF2`,
      `TBD_${tag}_SF1`,
      '18:00',
      '18:00'
    );
  };

  // Apertura (R1–R13 regular + R14–R19 mata-mata)
  emitRegular('ape', apeRounds, `${seasonYear}-01-22`, `${seasonYear}-04-18`, 0);
  emitSplitKnockout(
    'ape',
    apeRounds.length + 1,
    [`${seasonYear}-04-24`, `${seasonYear}-05-01`],
    [`${seasonYear}-05-08`, `${seasonYear}-05-15`],
    [`${seasonYear}-05-22`, `${seasonYear}-05-29`]
  );

  // Clausura (R20–R32 regular + R33–R38 mata-mata)
  const claOffset = apeRounds.length + 6;
  emitRegular('cla', claRounds, `${seasonYear}-07-10`, `${seasonYear}-10-03`, claOffset);
  emitSplitKnockout(
    'cla',
    claOffset + claRounds.length + 1,
    seasonYear === 2027 ? ['2027-10-16', '2027-10-23'] : [`${seasonYear}-10-09`, `${seasonYear}-10-16`],
    seasonYear === 2027 ? ['2027-10-30', '2027-11-06'] : [`${seasonYear}-10-23`, `${seasonYear}-10-30`],
    seasonYear === 2027 ? ['2027-11-13', '2027-11-20'] : [`${seasonYear}-11-06`, `${seasonYear}-11-13`]
  );

  // Final Absoluta (ida e volta, R39–R40)
  const absRound = claOffset + claRounds.length + 7;
  emitTwoLegPair(
    `liga_ven_${seasonYear}_abs_fin`,
    absRound,
    absRound + 1,
    seasonYear === 2027 ? '2027-11-28' : `${seasonYear}-11-20`,
    seasonYear === 2027 ? '2027-12-05' : `${seasonYear}-11-27`,
    'Final Absoluta',
    'Final Absoluta',
    'TBD_ABS_CLA',
    'TBD_ABS_APE',
    '18:00',
    '18:00'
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

function syncSplitBracket(
  next: Fixture[],
  split: 'ape' | 'cla'
): void {
  const regFixes =
    split === 'ape'
      ? next.filter(isVenezuelaAperturaRegularFixture)
      : next.filter(isVenezuelaClausuraRegularFixture);
  const allRegDone = regFixes.length > 0 && regFixes.every((f) => f.played);
  if (!allRegDone) return;

  const table = computeVenezuelaSplitStandings(
    next,
    undefined,
    split === 'ape' ? 'apertura' : 'clausura'
  );
  if (table.length < 8) return;
  const seedRank = new Map(table.map((s, idx) => [s.teamId, idx]));

  const findPair = (key: string): [Fixture | undefined, Fixture | undefined] => [
    next.find((f) => f.id.includes(`_${split}_${key}_ida`)),
    next.find((f) => f.id.includes(`_${split}_${key}_volta`)),
  ];

  // Quartas: A(1x8), B(2x7), C(3x6), D(4x5)
  const [qaI, qaV] = findPair('qfa');
  const [qbI, qbV] = findPair('qfb');
  const [qcI, qcV] = findPair('qfc');
  const [qdI, qdV] = findPair('qfd');
  assignPair(qaI, qaV, table[7].teamId, table[0].teamId);
  assignPair(qbI, qbV, table[6].teamId, table[1].teamId);
  assignPair(qcI, qcV, table[5].teamId, table[2].teamId);
  assignPair(qdI, qdV, table[4].teamId, table[3].teamId);

  const orderBySeed = (t1: string, t2: string): [string, string] => {
    const r1 = seedRank.get(t1) ?? 99;
    const r2 = seedRank.get(t2) ?? 99;
    // retorna [mandanteIda (pior), mandanteVolta (melhor)]
    return r1 <= r2 ? [t2, t1] : [t1, t2];
  };

  // Semifinais: Vencedor A x Vencedor D; Vencedor B x Vencedor C
  const [sf1I, sf1V] = findPair('sf1');
  const [sf2I, sf2V] = findPair('sf2');
  const wa = getTwoLegWinner(qaI, qaV);
  const wb = getTwoLegWinner(qbI, qbV);
  const wc = getTwoLegWinner(qcI, qcV);
  const wd = getTwoLegWinner(qdI, qdV);
  if (wa && wd) {
    const [first, second] = orderBySeed(wa, wd);
    assignPair(sf1I, sf1V, first, second);
  }
  if (wb && wc) {
    const [first, second] = orderBySeed(wb, wc);
    assignPair(sf2I, sf2V, first, second);
  }

  // Final do semestre (melhor na Fase Regular manda a volta)
  const [finI, finV] = findPair('fin');
  const wsf1 = getTwoLegWinner(sf1I, sf1V);
  const wsf2 = getTwoLegWinner(sf2I, sf2V);
  if (wsf1 && wsf2) {
    const [first, second] = orderBySeed(wsf1, wsf2);
    assignPair(finI, finV, first, second);
  }
}

/**
 * Sincroniza os mata-matas do Apertura, Clausura e Final Absoluta da Liga FUTVE 2027.
 */
export function syncVenezuelaPlayoffs(fixtures: Fixture[] | undefined): Fixture[] {
  if (!fixtures || fixtures.length === 0) return [];
  const next = fixtures.map((f) => ({ ...f }));

  syncSplitBracket(next, 'ape');
  syncSplitBracket(next, 'cla');

  const apeFinIda = next.find((f) => f.id.includes('_ape_fin_ida'));
  const apeFinVolta = next.find((f) => f.id.includes('_ape_fin_volta'));
  const claFinIda = next.find((f) => f.id.includes('_cla_fin_ida'));
  const claFinVolta = next.find((f) => f.id.includes('_cla_fin_volta'));
  const absFinIda = next.find((f) => f.id.includes('_abs_fin_ida'));
  const absFinVolta = next.find((f) => f.id.includes('_abs_fin_volta'));

  const apeChamp = getTwoLegWinner(apeFinIda, apeFinVolta);
  const claChamp = getTwoLegWinner(claFinIda, claFinVolta);

  if (apeChamp && claChamp && absFinIda && absFinVolta && !absFinIda.played && absFinIda.homeTeamId.startsWith('TBD')) {
    const annual = computeVenezuelaAnnualStandings(next, undefined);
    if (apeChamp === claChamp) {
      const runner = annual.find((r) => r.teamId !== apeChamp)?.teamId || apeChamp;
      assignPair(absFinIda, absFinVolta, runner, apeChamp);
    } else {
      const rank = new Map(annual.map((r, idx) => [r.teamId, idx]));
      const rApe = rank.get(apeChamp) ?? 99;
      const rCla = rank.get(claChamp) ?? 99;
      if (rApe <= rCla) {
        assignPair(absFinIda, absFinVolta, claChamp, apeChamp);
      } else {
        assignPair(absFinIda, absFinVolta, apeChamp, claChamp);
      }
    }
  }

  return next;
}

export function ensureVenezuelaLigaFixtures(
  existingFixtures: Fixture[] | undefined,
  leagueClubs: Club[],
  seasonYear: number = 2027
): Fixture[] {
  const list = existingFixtures || [];
  const hasApe = list.some((f) => f.id.includes('_ape_r'));
  const hasCla = list.some((f) => f.id.includes('_cla_r'));
  const hasQf = list.some((f) => f.id.includes('_ape_qfa_ida'));
  const hasAbs = list.some((f) => f.id.includes('_abs_fin_volta'));
  if (list.length >= 200 && hasApe && hasCla && hasQf && hasAbs) {
    return syncVenezuelaPlayoffs(list);
  }
  return generateVenezuelaLigaSchedule(leagueClubs, seasonYear);
}
