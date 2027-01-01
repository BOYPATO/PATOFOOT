import type { Club, Fixture, Standing } from '../types/game';
import { assignVariedMatchDaySlot } from './calendarUtils';

export const CURRENT_PARAGUAY_FORMAT_VERSION = 1;
export const CURRENT_PARAGUAY_SEGUNDA_VERSION = 1;

export type ParaguayPromediosHistory = Record<
  string,
  Array<{ seasonYear: number; points: number; played: number }>
>;

// Rebaixados da Copa de Primera APF (2026 -> 2027)
const DEFAULT_PARAGUAY_2027_RELEGATED_TO_TIER2 = new Set<string>(['par_rub', 'par_slo']);
// Promovidos da División Intermedia para a Copa de Primera (2026 -> 2027)
const DEFAULT_PARAGUAY_2027_PROMOTED_TO_TIER1 = new Set<string>([
  'sa_par2_dep_santani',
  'sa_par2_gen_caballero',
]);

export function resolveDefaultParaguay2027Tier(
  club: Pick<Club, 'id' | 'country' | 'division' | 'paraguayLeagueTier'>
): 1 | 2 | 3 {
  if (
    club.paraguayLeagueTier === 1 ||
    club.paraguayLeagueTier === 2 ||
    club.paraguayLeagueTier === 3
  ) {
    return club.paraguayLeagueTier;
  }
  if (DEFAULT_PARAGUAY_2027_PROMOTED_TO_TIER1.has(club.id)) return 1;
  if (DEFAULT_PARAGUAY_2027_RELEGATED_TO_TIER2.has(club.id)) return 2;
  if (club.id.startsWith('sa_par2_')) return 2;
  return 1;
}

export function isParaguayAperturaFixture(f: Fixture): boolean {
  return f.competition === 'liga_par' && f.round >= 1 && f.round <= 22;
}

export function isParaguayClausuraFixture(f: Fixture): boolean {
  return f.competition === 'liga_par' && f.round >= 23 && f.round <= 44;
}

/**
 * Critério oficial APF de desempate:
 * 1) Pontos
 * 2) Confronto direto (pontos no H2H)
 * 3) Confronto direto (saldo de gols no H2H)
 * 4) Saldo de gols geral
 * 5) Gols marcados
 */
export function sortParaguayTableAPF(table: Standing[], fixtures: Fixture[]): Standing[] {
  const h2hCache = new Map<string, { pts: number; gd: number }>();

  const getH2H = (teamA: string, teamB: string): { pts: number; gd: number } => {
    const key = `${teamA}__${teamB}`;
    const cached = h2hCache.get(key);
    if (cached) return cached;
    let pts = 0;
    let gd = 0;
    for (const f of fixtures) {
      if (!f.played || f.homeScore === null || f.awayScore === null) continue;
      if (f.homeTeamId === teamA && f.awayTeamId === teamB) {
        gd += f.homeScore - f.awayScore;
        if (f.homeScore > f.awayScore) pts += 3;
        else if (f.homeScore === f.awayScore) pts += 1;
      } else if (f.homeTeamId === teamB && f.awayTeamId === teamA) {
        gd += f.awayScore - f.homeScore;
        if (f.awayScore > f.homeScore) pts += 3;
        else if (f.awayScore === f.homeScore) pts += 1;
      }
    }
    const res = { pts, gd };
    h2hCache.set(key, res);
    return res;
  };

  return [...table].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    const hA = getH2H(a.teamId, b.teamId);
    const hB = getH2H(b.teamId, a.teamId);
    if (hB.pts !== hA.pts) return hB.pts - hA.pts;
    if (hB.gd !== hA.gd) return hB.gd - hA.gd;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    return b.won - a.won;
  });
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
  return sortParaguayTableAPF(
    Array.from(map.values()).map((s) => ({ ...s, form: s.form.slice(-5) })),
    fixtures
  );
}

export function computeParaguaySplitStandings(
  fixtures: Fixture[] | undefined,
  baseStandings: Standing[] | undefined,
  split: 'apertura' | 'clausura'
): Standing[] {
  const list = (fixtures || []).filter(
    split === 'apertura' ? isParaguayAperturaFixture : isParaguayClausuraFixture
  );
  const ids = new Set<string>((baseStandings || []).map((s) => s.teamId));
  for (const f of list) {
    if (f.homeTeamId && !f.homeTeamId.startsWith('TBD')) ids.add(f.homeTeamId);
    if (f.awayTeamId && !f.awayTeamId.startsWith('TBD')) ids.add(f.awayTeamId);
  }
  return computeStandingsFromFixtures(Array.from(ids), list);
}

export function computeParaguayCumulativeStandings(
  fixtures: Fixture[] | undefined,
  baseStandings: Standing[] | undefined
): Standing[] {
  const list = (fixtures || []).filter((f) => f.competition === 'liga_par');
  const ids = new Set<string>((baseStandings || []).map((s) => s.teamId));
  for (const f of list) {
    if (f.homeTeamId && !f.homeTeamId.startsWith('TBD')) ids.add(f.homeTeamId);
    if (f.awayTeamId && !f.awayTeamId.startsWith('TBD')) ids.add(f.awayTeamId);
  }
  return computeStandingsFromFixtures(Array.from(ids), list);
}

export interface PromedioRow {
  teamId: string;
  totalPoints: number;
  totalPlayed: number;
  average: number;
  seasonsCount: number;
  currentPoints: number;
  currentPlayed: number;
}

export function computeParaguayPromedios(
  teamIds: string[],
  currentStandings: Standing[] | undefined,
  history: ParaguayPromediosHistory | undefined,
  currentSeasonYear: number
): PromedioRow[] {
  const currMap = new Map((currentStandings || []).map((s) => [s.teamId, s]));
  const rows: PromedioRow[] = teamIds.map((teamId) => {
    const prev = (history?.[teamId] || [])
      .filter((e) => e.seasonYear < currentSeasonYear && e.seasonYear >= currentSeasonYear - 2)
      .slice(-2);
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

/**
 * Ordenado do melhor (maior média) para o pior (menor média) para exibição na tabela.
 */
export function computeParaguayPromediosDesc(
  teamIds: string[],
  currentStandings: Standing[] | undefined,
  history: ParaguayPromediosHistory | undefined,
  currentSeasonYear: number
): PromedioRow[] {
  return [...computeParaguayPromedios(teamIds, currentStandings, history, currentSeasonYear)].sort(
    (a, b) =>
      b.average - a.average ||
      b.totalPoints - a.totalPoints ||
      b.currentPoints - a.currentPoints
  );
}

export function computeParaguayRelegatedIds(
  teamIds: string[],
  currentStandings: Standing[] | undefined,
  history: ParaguayPromediosHistory | undefined,
  currentSeasonYear: number,
  relegationCount: number = 2
): string[] {
  return computeParaguayPromedios(teamIds, currentStandings, history, currentSeasonYear)
    .slice(0, relegationCount)
    .map((r) => r.teamId);
}

export function recordParaguaySeasonIntoPromediosHistory(
  history: ParaguayPromediosHistory | undefined,
  seasonStandings: Standing[] | undefined,
  seasonYear: number
): ParaguayPromediosHistory {
  const next: ParaguayPromediosHistory = {};
  if (history) {
    for (const [k, v] of Object.entries(history)) {
      next[k] = v.filter((e) => e.seasonYear !== seasonYear && e.seasonYear >= seasonYear - 2);
    }
  }
  for (const s of seasonStandings || []) {
    const arr = next[s.teamId] ? [...next[s.teamId]] : [];
    arr.push({ seasonYear, points: s.points, played: s.played });
    next[s.teamId] = arr.slice(-3);
  }
  return next;
}

export function resolveParaguayChampions(
  fixtures: Fixture[] | undefined,
  standings: Standing[] | undefined
): {
  aperturaChampId: string | null;
  aperturaRunnerUpId: string | null;
  clausuraChampId: string | null;
  clausuraRunnerUpId: string | null;
} {
  const apeTable = computeParaguaySplitStandings(fixtures, standings, 'apertura');
  const claTable = computeParaguaySplitStandings(fixtures, standings, 'clausura');
  const fallback1 = standings?.[0]?.teamId || null;
  const fallback2 = standings?.[1]?.teamId || null;

  return {
    aperturaChampId: apeTable[0]?.teamId || fallback1,
    aperturaRunnerUpId: apeTable[1]?.teamId || fallback2,
    clausuraChampId: claTable[0]?.teamId || fallback1,
    clausuraRunnerUpId: claTable[1]?.teamId || fallback2,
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

function buildDoubleRoundRobin(teamIds: string[]): Array<Array<[string, string]>> {
  const ids = [...teamIds];
  if (ids.length % 2 !== 0) ids.push('BYE');
  const n = ids.length;
  const half = n - 1;
  const fixed = ids[0];
  let rot = ids.slice(1);
  const firstHalf: Array<Array<[string, string]>> = [];
  for (let r = 0; r < half; r++) {
    const ord = [fixed, ...rot];
    const matches: Array<[string, string]> = [];
    for (let m = 0; m < n / 2; m++) {
      const a = ord[m];
      const b = ord[n - 1 - m];
      if (a === 'BYE' || b === 'BYE') continue;
      matches.push((r + m) % 2 === 0 ? [a, b] : [b, a]);
    }
    firstHalf.push(matches);
    rot = [rot[rot.length - 1], ...rot.slice(0, rot.length - 1)];
  }
  const secondHalf = firstHalf.map((rm) => rm.map(([a, b]) => [b, a] as [string, string]));
  return [...firstHalf, ...secondHalf];
}

/**
 * Gera o calendário oficial 2027 da Copa de Primera APF (12 clubes):
 * - Apertura: 29 de janeiro a 27 de junho (22 rodadas: turno e returno de 11 jogos)
 * - Clausura: 16 de julho a 5 de dezembro (22 rodadas: turno e returno de 11 jogos)
 * Total: 44 rodadas (264 partidas).
 */
export function generateParaguayLigaSchedule(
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

  const apeRounds = buildDoubleRoundRobin(shuffled);
  const claRounds = apeRounds.map((rm) => rm.map(([a, b]) => [b, a] as [string, string]));

  const apeStart = `${seasonYear}-01-29`;
  const apeEnd = `${seasonYear}-06-27`;
  const claStart = `${seasonYear}-07-16`;
  const claEnd = `${seasonYear}-12-05`;

  const apeDates = interpolateDates(apeStart, apeEnd, apeRounds.length);
  const claDates = interpolateDates(claStart, claEnd, claRounds.length);

  const fixtures: Fixture[] = [];

  const emitTournament = (
    tournament: 'ape' | 'cla',
    rounds: Array<Array<[string, string]>>,
    baseDates: string[],
    roundOffset: number,
    minDate: string,
    maxDate: string
  ) => {
    const label = tournament === 'ape' ? 'Apertura' : 'Clausura';
    const openingDates2027 = ['2027-01-29', '2027-01-30', '2027-01-31'];
    rounds.forEach((matches, rIdx) => {
      const actualRound = roundOffset + rIdx + 1;
      const baseDate = baseDates[rIdx];
      const prevDate = rIdx > 0 ? baseDates[rIdx - 1] : undefined;
      const nextDate = rIdx < rounds.length - 1 ? baseDates[rIdx + 1] : undefined;
      matches.forEach(([homeId, awayId], mIdx) => {
        const slot = assignVariedMatchDaySlot(
          baseDate,
          mIdx,
          actualRound,
          44,
          `liga_par_${tournament}_${seasonYear}`,
          {
            minDate,
            maxDate,
            prevRoundBaseDate: prevDate,
            nextRoundBaseDate: nextDate,
            region: 'south_america',
            fallbackTime: mIdx % 2 === 0 ? '18:00' : '20:30',
          }
        );
        let matchDate = slot.date;
        if (seasonYear === 2027 && tournament === 'ape' && rIdx === 0) {
          matchDate = openingDates2027[mIdx % openingDates2027.length];
        } else if (seasonYear === 2027 && rIdx === rounds.length - 1) {
          matchDate = maxDate;
        }
        fixtures.push({
          id: `liga_par_${seasonYear}_${tournament}_r${rIdx + 1}_m${mIdx}`,
          round: actualRound,
          competition: 'liga_par',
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

  emitTournament('ape', apeRounds, apeDates, 0, apeStart, apeEnd);
  emitTournament('cla', claRounds, claDates, apeRounds.length, claStart, claEnd);

  return fixtures;
}

export function ensureParaguayLigaFixtures(
  existingFixtures: Fixture[] | undefined,
  leagueClubs: Club[],
  seasonYear: number = 2027
): Fixture[] {
  const list = existingFixtures || [];
  const hasApe = list.some((f) => f.id.includes('_ape_'));
  const hasCla = list.some((f) => f.id.includes('_cla_'));
  const expected = leagueClubs.length * (leagueClubs.length - 1) * 2;
  if (list.length >= expected && expected > 0 && hasApe && hasCla) {
    return list;
  }
  return generateParaguayLigaSchedule(leagueClubs, seasonYear);
}
