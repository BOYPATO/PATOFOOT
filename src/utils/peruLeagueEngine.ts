import type { Club, Fixture, Standing } from '../types/game';
import { assignVariedMatchDaySlot } from './calendarUtils';

export const CURRENT_PERU_FORMAT_VERSION = 1;
export const CURRENT_PERU_SEGUNDA_VERSION = 1;

export const PERU_2027_SQUAD_RULES = {
  maxForeignRegistered: 6,
  maxForeignOnPitch: 5,
  requiredU23OnPitch: 1,
  u20MinutesAnnual: 2200,
  u20MinutesPerSplit: 1100,
  u20MinutesCapPerMatch: 120,
  allowYouthDoubleCount: false,
  relegatedCount: 2,
} as const;

// Rebaixados da Liga 1 FPF (2026 -> 2027)
const DEFAULT_PERU_2027_RELEGATED_TO_TIER2 = new Set<string>(['per_caj', 'utc']);
// Promovidos da Liga 2 para a Liga 1 (2026 -> 2027)
const DEFAULT_PERU_2027_PROMOTED_TO_TIER1 = new Set<string>([
  'sa_per2_san_martin',
  'sa_per2_mannucci',
]);

export function resolveDefaultPeru2027Tier(
  club: Pick<Club, 'id' | 'country' | 'division' | 'peruLeagueTier'>
): 1 | 2 | 3 {
  if (
    club.peruLeagueTier === 1 ||
    club.peruLeagueTier === 2 ||
    club.peruLeagueTier === 3
  ) {
    return club.peruLeagueTier;
  }
  if (DEFAULT_PERU_2027_PROMOTED_TO_TIER1.has(club.id)) return 1;
  if (DEFAULT_PERU_2027_RELEGATED_TO_TIER2.has(club.id)) return 2;
  if (club.id.startsWith('sa_per2_')) return 2;
  return 1;
}

export function isPeruAperturaFixture(f: Fixture): boolean {
  return f.competition === 'liga_per' && f.round >= 1 && f.round <= 17;
}

export function isPeruClausuraFixture(f: Fixture): boolean {
  return f.competition === 'liga_per' && f.round >= 18 && f.round <= 34;
}

/**
 * Critério FPF de desempate:
 * 1) Pontos
 * 2) Saldo de gols geral
 * 3) Gols marcados
 * 4) Vitórias
 */
export function sortPeruTableFPF(table: Standing[]): Standing[] {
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
  return sortPeruTableFPF(
    Array.from(map.values()).map((s) => ({ ...s, form: s.form.slice(-5) }))
  );
}

export function computePeruSplitStandings(
  fixtures: Fixture[] | undefined,
  baseStandings: Standing[] | undefined,
  split: 'apertura' | 'clausura'
): Standing[] {
  const list = (fixtures || []).filter(
    split === 'apertura' ? isPeruAperturaFixture : isPeruClausuraFixture
  );
  const ids = new Set<string>((baseStandings || []).map((s) => s.teamId));
  for (const f of list) {
    if (f.homeTeamId && !f.homeTeamId.startsWith('TBD')) ids.add(f.homeTeamId);
    if (f.awayTeamId && !f.awayTeamId.startsWith('TBD')) ids.add(f.awayTeamId);
  }
  return computeStandingsFromFixtures(Array.from(ids), list);
}

export function computePeruCumulativeStandings(
  fixtures: Fixture[] | undefined,
  baseStandings: Standing[] | undefined
): Standing[] {
  const list = (fixtures || []).filter((f) => f.competition === 'liga_per');
  const ids = new Set<string>((baseStandings || []).map((s) => s.teamId));
  for (const f of list) {
    if (f.homeTeamId && !f.homeTeamId.startsWith('TBD')) ids.add(f.homeTeamId);
    if (f.awayTeamId && !f.awayTeamId.startsWith('TBD')) ids.add(f.awayTeamId);
  }
  return computeStandingsFromFixtures(Array.from(ids), list);
}

export function resolvePeruChampions(
  fixtures: Fixture[] | undefined,
  standings: Standing[] | undefined
): {
  aperturaChampId: string | null;
  aperturaRunnerUpId: string | null;
  clausuraChampId: string | null;
  clausuraRunnerUpId: string | null;
} {
  const apeTable = computePeruSplitStandings(fixtures, standings, 'apertura');
  const claTable = computePeruSplitStandings(fixtures, standings, 'clausura');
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
 * Gera o calendário 2027 da Liga 1 FPF (18 clubes):
 * - Torneo Apertura: 30 de janeiro a 27 de junho (R1–17)
 * - Torneo Clausura: 17 de julho a 28 de novembro (R18–34)
 * Total: 34 rodadas (306 partidas) + Tabela Acumulada.
 */
export function generatePeruLigaSchedule(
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
  const totalRounds = apeRounds.length + claRounds.length;

  const apeStart = seasonYear === 2027 ? '2027-01-29' : `${seasonYear}-01-30`;
  const apeEnd = `${seasonYear}-06-27`;
  const claStart = `${seasonYear}-07-17`;
  const claEnd = `${seasonYear}-11-28`;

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
          totalRounds,
          `liga_per_${tournament}_${seasonYear}`,
          {
            minDate,
            maxDate,
            prevRoundBaseDate: prevDate,
            nextRoundBaseDate: nextDate,
            region: 'south_america',
            fallbackTime: mIdx % 2 === 0 ? '15:30' : '20:00',
          }
        );
        const matchDate =
          seasonYear === 2027 && tournament === 'ape' && rIdx === 0
            ? openingDates2027[mIdx % openingDates2027.length]
            : slot.date;
        fixtures.push({
          id: `liga_per_${seasonYear}_${tournament}_r${rIdx + 1}_m${mIdx}`,
          round: actualRound,
          competition: 'liga_per',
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

export function ensurePeruLigaFixtures(
  existingFixtures: Fixture[] | undefined,
  leagueClubs: Club[],
  seasonYear: number = 2027
): Fixture[] {
  const list = existingFixtures || [];
  const hasApe = list.some((f) => f.id.includes('_ape_'));
  const hasCla = list.some((f) => f.id.includes('_cla_'));
  const expected = leagueClubs.length * (leagueClubs.length - 1);
  if (list.length >= expected && expected > 0 && hasApe && hasCla) {
    return list;
  }
  return generatePeruLigaSchedule(leagueClubs, seasonYear);
}
