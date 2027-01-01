import type { Club, Fixture, Standing } from '../types/game';
import { assignVariedMatchDaySlot } from './calendarUtils';

export const CURRENT_URUGUAY_FORMAT_VERSION = 1;
export const CURRENT_URUGUAY_SEGUNDA_VERSION = 1;

export type UruguayPromediosHistory = Record<
  string,
  Array<{ seasonYear: number; points: number; played: number }>
>;

// Rebaixados da Liga AUF Uruguaya (2026 -> 2027)
const DEFAULT_URUGUAY_2027_RELEGATED_TO_TIER2 = new Set<string>([
  'uru_cla', // Cerro Largo
  'dan',     // Danubio
  'pro_uy',  // Progreso
]);

// Promovidos da Segunda División Profesional para a 1ª Divisão (2026 -> 2027)
const DEFAULT_URUGUAY_2027_PROMOTED_TO_TIER1 = new Set<string>([
  'sa_uru2_plaza_colonia', // Campeão
  'sa_uru2_rentistas',     // Vice-campeão
  'sa_uru2_colon',         // Vencedor dos playoffs
]);

// Grupos oficiais do Torneo Inicial (Copa de la Liga AUF 2027), baseados na Tabela Anual de 2026
export const URUGUAY_INICIAL_GROUP_A: readonly string[] = [
  'pen',
  'uru_mal',
  'liv_uy',
  'uru_alb',
  'uru_ces',
  'juy',
  'bor',
  'sa_uru2_colon',
];

export const URUGUAY_INICIAL_GROUP_B: readonly string[] = [
  'mct',
  'rac_uy',
  'nac',
  'wan',
  'def',
  'cer_uy',
  'sa_uru2_plaza_colonia',
  'sa_uru2_rentistas',
];

export function resolveDefaultUruguay2027Tier(
  club: Pick<Club, 'id' | 'country' | 'division' | 'uruguayLeagueTier'>
): 1 | 2 | 3 {
  if (
    club.uruguayLeagueTier === 1 ||
    club.uruguayLeagueTier === 2 ||
    club.uruguayLeagueTier === 3
  ) {
    return club.uruguayLeagueTier;
  }
  if (DEFAULT_URUGUAY_2027_PROMOTED_TO_TIER1.has(club.id)) return 1;
  if (DEFAULT_URUGUAY_2027_RELEGATED_TO_TIER2.has(club.id)) return 2;
  if (club.id.startsWith('sa_uru2_')) return 2;
  return 1;
}

export function isUruguayInicialFixture(f: Fixture): boolean {
  return f.competition === 'liga_uru' && (f.id.includes('_ini_') || (f.round >= 1 && f.round <= 8));
}

export function isUruguayInicialGroupFixture(f: Fixture): boolean {
  return (
    f.competition === 'liga_uru' &&
    !f.id.includes('_ini_final') &&
    (f.id.includes('_ini_r') || (f.round >= 1 && f.round <= 7))
  );
}

export function isUruguayAperturaFixture(f: Fixture): boolean {
  return f.competition === 'liga_uru' && (f.id.includes('_ape_') || (f.round >= 9 && f.round <= 23));
}

export function isUruguayClausuraFixture(f: Fixture): boolean {
  return f.competition === 'liga_uru' && (f.id.includes('_cla_') || (f.round >= 24 && f.round <= 38));
}

export function isUruguayFinalPhaseFixture(f: Fixture): boolean {
  return (
    f.competition === 'liga_uru' &&
    (f.id.includes('_sf') || f.id.includes('_final') || f.round >= 39) &&
    !f.id.includes('_ini_final')
  );
}

export function sortUruguayTableAUF(table: Standing[]): Standing[] {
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
  return sortUruguayTableAUF(
    Array.from(map.values()).map((s) => ({ ...s, form: s.form.slice(-5) }))
  );
}

/**
 * Tabela Anual da Liga AUF Uruguaya (37 jogos: 7 Inicial + 15 Apertura + 15 Clausura).
 * Exclui finais mata-mata (_ini_final, _sf, _final).
 */
export function computeUruguayAnnualStandings(
  fixtures: Fixture[] | undefined,
  baseStandings: Standing[] | undefined
): Standing[] {
  const list = (fixtures || []).filter(
    (f) =>
      f.competition === 'liga_uru' &&
      !f.id.includes('_ini_final') &&
      !f.id.includes('_sf') &&
      !f.id.includes('_final')
  );
  const ids = new Set<string>((baseStandings || []).map((s) => s.teamId));
  for (const f of list) {
    if (f.homeTeamId && !f.homeTeamId.startsWith('TBD')) ids.add(f.homeTeamId);
    if (f.awayTeamId && !f.awayTeamId.startsWith('TBD')) ids.add(f.awayTeamId);
  }
  return computeStandingsFromFixtures(Array.from(ids), list);
}

export function computeUruguaySplitStandings(
  fixtures: Fixture[] | undefined,
  baseStandings: Standing[] | undefined,
  split: 'inicial' | 'apertura' | 'clausura'
): Standing[] {
  const filterFn =
    split === 'inicial'
      ? isUruguayInicialGroupFixture
      : split === 'apertura'
        ? isUruguayAperturaFixture
        : isUruguayClausuraFixture;
  const list = (fixtures || []).filter(filterFn);
  const ids = new Set<string>((baseStandings || []).map((s) => s.teamId));
  for (const f of list) {
    if (f.homeTeamId && !f.homeTeamId.startsWith('TBD')) ids.add(f.homeTeamId);
    if (f.awayTeamId && !f.awayTeamId.startsWith('TBD')) ids.add(f.awayTeamId);
  }
  return computeStandingsFromFixtures(Array.from(ids), list);
}

export function computeUruguayInicialGroupStandings(
  fixtures: Fixture[] | undefined,
  group: 'A' | 'B'
): Standing[] {
  const label = group === 'A' ? 'Inicial - Grupo A' : 'Inicial - Grupo B';
  const list = (fixtures || []).filter(
    (f) => isUruguayInicialGroupFixture(f) && f.groupName === label
  );
  const ids = new Set<string>();
  for (const f of list) {
    if (f.homeTeamId && !f.homeTeamId.startsWith('TBD')) ids.add(f.homeTeamId);
    if (f.awayTeamId && !f.awayTeamId.startsWith('TBD')) ids.add(f.awayTeamId);
  }
  return computeStandingsFromFixtures(Array.from(ids), list);
}

export interface UruguayPromedioRow {
  teamId: string;
  totalPoints: number;
  totalPlayed: number;
  average: number;
  seasonsCount: number;
  currentPoints: number;
  currentPlayed: number;
}

/**
 * Promedio oficial do Uruguai: média de pontos por jogo nas ÚLTIMAS 2 TEMPORADAS
 * (temporada anterior + temporada atual). Recém-promovidos contabilizam apenas a atual.
 */
export function computeUruguayPromedios(
  teamIds: string[],
  currentStandings: Standing[] | undefined,
  history: UruguayPromediosHistory | undefined,
  currentSeasonYear: number
): UruguayPromedioRow[] {
  const currMap = new Map((currentStandings || []).map((s) => [s.teamId, s]));
  const rows: UruguayPromedioRow[] = teamIds.map((teamId) => {
    const prev = (history?.[teamId] || [])
      .filter((e) => e.seasonYear < currentSeasonYear && e.seasonYear >= currentSeasonYear - 1)
      .slice(-1);
    const curr = currMap.get(teamId);
    const currentPoints = curr?.points ?? 0;
    const currentPlayed = curr?.played ?? 0;
    const histPts = prev.reduce((acc, r) => acc + r.points, 0);
    const histPly = prev.reduce((acc, r) => acc + r.played, 0);
    const totalPoints = histPts + currentPoints;
    const totalPlayed = histPly + currentPlayed;
    const average = totalPlayed > 0 ? totalPoints / totalPlayed : 0;
    return {
      teamId,
      totalPoints,
      totalPlayed,
      average,
      seasonsCount: prev.length + (currentPlayed > 0 ? 1 : 0),
      currentPoints,
      currentPlayed,
    };
  });

  return rows.sort(
    (a, b) =>
      a.average - b.average ||
      a.totalPoints - b.totalPoints ||
      a.currentPoints - b.currentPoints
  );
}

export function computeUruguayPromediosDesc(
  teamIds: string[],
  currentStandings: Standing[] | undefined,
  history: UruguayPromediosHistory | undefined,
  currentSeasonYear: number
): UruguayPromedioRow[] {
  return [...computeUruguayPromedios(teamIds, currentStandings, history, currentSeasonYear)].sort(
    (a, b) =>
      b.average - a.average ||
      b.totalPoints - a.totalPoints ||
      b.currentPoints - a.currentPoints
  );
}

export function computeUruguayRelegatedIds(
  teamIds: string[],
  currentStandings: Standing[] | undefined,
  history: UruguayPromediosHistory | undefined,
  currentSeasonYear: number,
  relegationCount: number = 3
): string[] {
  return computeUruguayPromedios(teamIds, currentStandings, history, currentSeasonYear)
    .slice(0, relegationCount)
    .map((r) => r.teamId);
}

export function recordUruguaySeasonIntoPromediosHistory(
  history: UruguayPromediosHistory | undefined,
  seasonStandings: Standing[] | undefined,
  seasonYear: number
): UruguayPromediosHistory {
  const next: UruguayPromediosHistory = {};
  if (history) {
    for (const [k, v] of Object.entries(history)) {
      next[k] = v.filter((e) => e.seasonYear !== seasonYear && e.seasonYear >= seasonYear - 1);
    }
  }
  for (const s of seasonStandings || []) {
    const arr = next[s.teamId] ? [...next[s.teamId]] : [];
    arr.push({ seasonYear, points: s.points, played: s.played });
    next[s.teamId] = arr.slice(-2);
  }
  return next;
}

function getMatchWinnerId(f: Fixture | undefined): string | null {
  if (!f || !f.played || f.homeScore === null || f.awayScore === null) return null;
  if (f.homeScore > f.awayScore) return f.homeTeamId;
  if (f.awayScore > f.homeScore) return f.awayTeamId;
  if ((f.penaltiesHome ?? 0) > (f.penaltiesAway ?? 0)) return f.homeTeamId;
  if ((f.penaltiesAway ?? 0) > (f.penaltiesHome ?? 0)) return f.awayTeamId;
  return f.homeTeamId;
}

function getMatchLoserId(f: Fixture | undefined): string | null {
  const winner = getMatchWinnerId(f);
  if (!winner || !f) return null;
  return winner === f.homeTeamId ? f.awayTeamId : f.homeTeamId;
}

export interface UruguaySeasonOutcome {
  inicialChampId: string | null;
  aperturaChampId: string | null;
  clausuraChampId: string | null;
  annualLeaderId: string | null;
  championId: string | null;
  runnerUpId: string | null;
}

export function resolveUruguaySeasonOutcome(
  fixtures: Fixture[] | undefined,
  standings: Standing[] | undefined
): UruguaySeasonOutcome {
  const list = fixtures || [];
  const annual = computeUruguayAnnualStandings(list, standings);
  const groupA = computeUruguayInicialGroupStandings(list, 'A');
  const groupB = computeUruguayInicialGroupStandings(list, 'B');
  const ape = computeUruguaySplitStandings(list, standings, 'apertura');
  const cla = computeUruguaySplitStandings(list, standings, 'clausura');

  const iniFinal = list.find((f) => f.id.includes('_ini_final'));
  const iniWinner = getMatchWinnerId(iniFinal) || groupA[0]?.teamId || groupB[0]?.teamId || null;

  const aperturaChampId = ape[0]?.teamId || annual[0]?.teamId || null;
  const clausuraChampId = cla[0]?.teamId || annual[0]?.teamId || null;
  const annualLeaderId = annual[0]?.teamId || null;

  let championId: string | null = annualLeaderId;
  let runnerUpId: string | null = annual[1]?.teamId || null;

  const sf = list.find((f) => f.id.includes('_sf') && !f.id.includes('_ini_'));
  const fin = list.find((f) => f.id.includes('_final') && !f.id.includes('_ini_final'));

  if (aperturaChampId && clausuraChampId && aperturaChampId === clausuraChampId) {
    championId = aperturaChampId;
    runnerUpId =
      annual.find((r) => r.teamId !== championId)?.teamId || annual[1]?.teamId || null;
  } else {
    const sfWinner = getMatchWinnerId(sf);
    const finWinner = getMatchWinnerId(fin);
    const finLoser = getMatchLoserId(fin);
    if (finWinner) {
      championId = finWinner;
      runnerUpId =
        finLoser ||
        annual.find((r) => r.teamId !== championId)?.teamId ||
        null;
    } else if (sfWinner && annualLeaderId && sfWinner === annualLeaderId) {
      championId = sfWinner;
      runnerUpId =
        annual.find((r) => r.teamId !== championId)?.teamId || null;
    } else if (sfWinner) {
      championId = annualLeaderId || sfWinner;
      runnerUpId =
        annualLeaderId && annualLeaderId !== sfWinner
          ? sfWinner
          : annual.find((r) => r.teamId !== championId)?.teamId || null;
    }
  }

  return {
    inicialChampId: iniWinner,
    aperturaChampId,
    clausuraChampId,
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
 * Gera o calendário oficial 2027 da Liga AUF Uruguaya (16 clubes, 37 jogos na Tabela Anual):
 * - Torneo Inicial (Copa de la Liga AUF): 2 grupos de 8 em turno único (R1–R7, 22/jan–14/mar)
 *   + Final única em campo neutro (R8).
 * - Torneo Apertura: turno único 16 clubes (R9–R23, 20/mar–04/jul).
 * - Torneo Clausura: turno único com mandos invertidos (R24–R38, 07/ago–14/nov).
 * - Finais: Semifinal (R39) + Final (R40) (15/nov–07/dez).
 */
export function generateUruguayLigaSchedule(
  clubs: Club[],
  seasonYear: number = 2027
): Fixture[] {
  const pool = [...clubs];
  if (pool.length < 2) return [];
  const clubMap = new Map(pool.map((c) => [c.id, c]));
  const availableIds = new Set(pool.map((c) => c.id));

  // Montar grupos do Torneo Inicial (preserva grupos oficiais 2027 quando todos estiverem presentes)
  let groupA = URUGUAY_INICIAL_GROUP_A.filter((id) => availableIds.has(id));
  let groupB = URUGUAY_INICIAL_GROUP_B.filter((id) => availableIds.has(id));
  const placed = new Set([...groupA, ...groupB]);
  const unplaced = pool.map((c) => c.id).filter((id) => !placed.has(id));
  for (const id of unplaced) {
    if (groupA.length <= groupB.length) groupA.push(id);
    else groupB.push(id);
  }
  // Garantir equilíbrio entre os grupos em temporadas futuras após promoções/rebaixamentos
  while (groupA.length > groupB.length + 1) {
    const moved = groupA.pop();
    if (moved) groupB.push(moved);
  }
  while (groupB.length > groupA.length + 1) {
    const moved = groupB.pop();
    if (moved) groupA.push(moved);
  }

  const iniARounds = buildSingleRoundRobin(groupA);
  const iniBRounds = buildSingleRoundRobin(groupB);
  const iniCount = Math.max(iniARounds.length, iniBRounds.length); // 7

  const iniStart = `${seasonYear}-01-22`;
  const iniEnd = `${seasonYear}-03-10`;
  const iniDates = interpolateDates(iniStart, iniEnd, iniCount);

  const fixtures: Fixture[] = [];

  const iniOpeningDates2027 = ['2027-01-22', '2027-01-23', '2027-01-24'];
  for (let rIdx = 0; rIdx < iniCount; rIdx++) {
    const round = rIdx + 1;
    const baseDate = iniDates[rIdx];
    const prevDate = rIdx > 0 ? iniDates[rIdx - 1] : undefined;
    const nextDate = rIdx < iniCount - 1 ? iniDates[rIdx + 1] : undefined;
    let mCounter = 0;
    const emitGroup = (matches: Array<[string, string]>, grp: 'A' | 'B') => {
      matches.forEach(([homeId, awayId], localIdx) => {
        const orderIdx = mCounter++;
        const slot = assignVariedMatchDaySlot(
          baseDate,
          orderIdx,
          round,
          40,
          `liga_uru_ini_${seasonYear}`,
          {
            minDate: iniStart,
            maxDate: iniEnd,
            prevRoundBaseDate: prevDate,
            nextRoundBaseDate: nextDate,
            region: 'south_america',
            fallbackTime: localIdx % 2 === 0 ? '17:00' : '20:00',
          }
        );
        const matchDate =
          seasonYear === 2027 && rIdx === 0
            ? iniOpeningDates2027[orderIdx % iniOpeningDates2027.length]
            : slot.date;
        fixtures.push({
          id: `liga_uru_${seasonYear}_ini_g${grp}_r${round}_m${localIdx}`,
          round,
          competition: 'liga_uru',
          groupName: `Inicial - Grupo ${grp}`,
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
    };
    emitGroup(iniARounds[rIdx] || [], 'A');
    emitGroup(iniBRounds[rIdx] || [], 'B');
  }

  // R8: Final do Torneo Inicial (campo neutro — Estadio Centenario)
  fixtures.push({
    id: `liga_uru_${seasonYear}_ini_final`,
    round: 8,
    competition: 'liga_uru',
    groupName: 'Inicial - Final',
    homeTeamId: 'TBD_INI_A',
    awayTeamId: 'TBD_INI_B',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${seasonYear}-03-14`,
    time: '18:00',
    stadiumName: 'Estadio Centenario (Montevidéu)',
    cupPhase: 'Inicial - Final',
  });

  // Apertura (R9–R23) e Clausura (R24–R38)
  const shuffled = pool.map((c) => c.id);
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const apeRounds = buildSingleRoundRobin(shuffled);
  const claRounds = apeRounds.map((rm) => rm.map(([a, b]) => [b, a] as [string, string]));

  const apeStart = `${seasonYear}-03-20`;
  const apeEnd = `${seasonYear}-07-04`;
  const claStart = `${seasonYear}-08-07`;
  const claEnd = `${seasonYear}-11-14`;
  const apeDates = interpolateDates(apeStart, apeEnd, apeRounds.length);
  const claDates = interpolateDates(claStart, claEnd, claRounds.length);

  const emitRegular = (
    split: 'ape' | 'cla',
    rounds: Array<Array<[string, string]>>,
    dates: string[],
    offset: number,
    minDate: string,
    maxDate: string
  ) => {
    const label = split === 'ape' ? 'Apertura' : 'Clausura';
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
          `liga_uru_${split}_${seasonYear}`,
          {
            minDate,
            maxDate,
            prevRoundBaseDate: prevDate,
            nextRoundBaseDate: nextDate,
            region: 'south_america',
            fallbackTime: mIdx % 2 === 0 ? '16:00' : '19:00',
          }
        );
        fixtures.push({
          id: `liga_uru_${seasonYear}_${split}_r${rIdx + 1}_m${mIdx}`,
          round: actualRound,
          competition: 'liga_uru',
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

  emitRegular('ape', apeRounds, apeDates, 8, apeStart, apeEnd);
  emitRegular('cla', claRounds, claDates, 8 + apeRounds.length, claStart, claEnd);

  // Definição do título (15/nov–07/dez): SF (R39) + Final (R40)
  fixtures.push({
    id: `liga_uru_${seasonYear}_sf`,
    round: 39,
    competition: 'liga_uru',
    groupName: 'Semifinal',
    homeTeamId: 'TBD_APE',
    awayTeamId: 'TBD_CLA',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${seasonYear}-11-21`,
    time: '18:00',
    stadiumName: 'Estadio Centenario (Montevidéu)',
    cupPhase: 'Semifinal',
  });

  fixtures.push({
    id: `liga_uru_${seasonYear}_final`,
    round: 40,
    competition: 'liga_uru',
    groupName: 'Final',
    homeTeamId: 'TBD_ANU',
    awayTeamId: 'TBD_SF',
    homeScore: null,
    awayScore: null,
    played: false,
    date: seasonYear === 2027 ? '2027-12-01' : `${seasonYear}-12-05`,
    time: '18:00',
    stadiumName: 'Estadio Centenario (Montevidéu)',
    cupPhase: 'Grande Final',
  });

  return fixtures;
}

/**
 * Sincroniza as finais da Liga AUF Uruguaya:
 * - Final do Torneo Inicial: líder Grupo A × líder Grupo B
 * - Semifinal: Campeão Apertura × Campeão Clausura
 * - Final: Líder da Tabela Anual × Vencedor da Semifinal
 */
export function syncUruguayPlayoffs(fixtures: Fixture[] | undefined): Fixture[] {
  if (!fixtures || fixtures.length === 0) return [];
  const next = fixtures.map((f) => ({ ...f }));

  // 1. Final do Torneo Inicial
  const iniGroupFixes = next.filter(isUruguayInicialGroupFixture);
  const allIniDone = iniGroupFixes.length > 0 && iniGroupFixes.every((f) => f.played);
  const iniFinalIdx = next.findIndex((f) => f.id.includes('_ini_final'));
  if (allIniDone && iniFinalIdx >= 0 && !next[iniFinalIdx].played) {
    const gA = computeUruguayInicialGroupStandings(next, 'A');
    const gB = computeUruguayInicialGroupStandings(next, 'B');
    if (gA[0] && gB[0]) {
      next[iniFinalIdx].homeTeamId = gA[0].teamId;
      next[iniFinalIdx].awayTeamId = gB[0].teamId;
    }
  }

  // 2. Semifinal (Apertura × Clausura) e Final (Anual × vencedor SF)
  const apeFixes = next.filter(isUruguayAperturaFixture);
  const claFixes = next.filter(isUruguayClausuraFixture);
  const allApeDone = apeFixes.length > 0 && apeFixes.every((f) => f.played);
  const allClaDone = claFixes.length > 0 && claFixes.every((f) => f.played);
  const sfIdx = next.findIndex((f) => f.id.includes('_sf') && !f.id.includes('_ini_'));
  const finIdx = next.findIndex((f) => f.id.includes('_final') && !f.id.includes('_ini_final'));

  if (allApeDone && allClaDone && sfIdx >= 0 && finIdx >= 0) {
    const ape = computeUruguaySplitStandings(next, undefined, 'apertura');
    const cla = computeUruguaySplitStandings(next, undefined, 'clausura');
    const annual = computeUruguayAnnualStandings(next, undefined);
    const apeChamp = ape[0]?.teamId;
    const claChamp = cla[0]?.teamId;
    const annualLeader = annual[0]?.teamId;

    if (apeChamp && claChamp && annualLeader) {
      if (apeChamp === claChamp) {
        // Mesmo clube vence Apertura e Clausura → campeão automático (marca SF e Final como W.O./bypass)
        if (!next[sfIdx].played && next[sfIdx].homeTeamId.startsWith('TBD')) {
          next[sfIdx].homeTeamId = apeChamp;
          next[sfIdx].awayTeamId = annual[1]?.teamId || claChamp;
        }
        if (!next[finIdx].played && next[finIdx].homeTeamId.startsWith('TBD')) {
          next[finIdx].homeTeamId = apeChamp;
          next[finIdx].awayTeamId = annual[1]?.teamId || claChamp;
        }
      } else {
        if (!next[sfIdx].played) {
          next[sfIdx].homeTeamId = apeChamp;
          next[sfIdx].awayTeamId = claChamp;
        }
        if (next[sfIdx].played && !next[finIdx].played) {
          const sfWinner = getMatchWinnerId(next[sfIdx]);
          if (sfWinner) {
            next[finIdx].homeTeamId = annualLeader;
            next[finIdx].awayTeamId =
              sfWinner === annualLeader
                ? annual[1]?.teamId || sfWinner
                : sfWinner;
          }
        }
      }
    }
  }

  return next;
}

export function ensureUruguayLigaFixtures(
  existingFixtures: Fixture[] | undefined,
  leagueClubs: Club[],
  seasonYear: number = 2027
): Fixture[] {
  const list = existingFixtures || [];
  const hasIni = list.some((f) => f.id.includes('_ini_gA_'));
  const hasApe = list.some((f) => f.id.includes('_ape_'));
  const hasCla = list.some((f) => f.id.includes('_cla_'));
  if (list.length >= 290 && hasIni && hasApe && hasCla) {
    return syncUruguayPlayoffs(list);
  }
  return generateUruguayLigaSchedule(leagueClubs, seasonYear);
}
