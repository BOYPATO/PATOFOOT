import type { Club, Fixture, Standing } from '../types/game';
import { assignVariedMatchDaySlot } from './calendarUtils';
import {
  computeParaguayPromedios,
  recordParaguaySeasonIntoPromediosHistory,
  sortParaguayTableAPF,
  type ParaguayPromediosHistory,
} from './paraguayLeagueEngine';

export const PARAGUAY_B_SQUAD_RULES = {
  maxAgeLimitLabel: 'Sub-25',
  minU19Minutes: 1300,
  promotedCount: 2,
  relegatedCount: 3,
} as const;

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
 * Gera o calendário oficial 2027 da División Intermedia APF (16 clubes):
 * 26 de março a 30 de outubro de 2027 — 30 rodadas (turno e returno de 15 rodadas),
 * sem rodadas antecipadas.
 */
export function generateParaguayIntermediaSchedule(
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

  const rounds = buildDoubleRoundRobin(shuffled);
  const startIso = `${seasonYear}-03-26`;
  const endIso = `${seasonYear}-10-30`;
  const baseDates = interpolateDates(startIso, endIso, rounds.length);

  const fixtures: Fixture[] = [];
  rounds.forEach((matches, rIdx) => {
    const roundNum = rIdx + 1;
    const baseDate = baseDates[rIdx];
    const prevDate = rIdx > 0 ? baseDates[rIdx - 1] : undefined;
    const nextDate = rIdx < rounds.length - 1 ? baseDates[rIdx + 1] : undefined;
    matches.forEach(([homeId, awayId], mIdx) => {
      const slot = assignVariedMatchDaySlot(
        baseDate,
        mIdx,
        roundNum,
        rounds.length,
        `liga_par_2_${seasonYear}`,
        {
          minDate: startIso,
          maxDate: endIso,
          prevRoundBaseDate: prevDate,
          nextRoundBaseDate: nextDate,
          region: 'south_america',
          fallbackTime: mIdx % 2 === 0 ? '15:00' : '17:30',
        }
      );
      fixtures.push({
        id: `liga_par_2_${seasonYear}_r${roundNum}_m${mIdx}`,
        round: roundNum,
        competition: 'liga_par_2',
        groupName: 'División Intermedia',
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

  return fixtures;
}

export function resolveParaguayBOutcome(
  fixtures: Fixture[] | undefined,
  standings: Standing[] | undefined,
  history: ParaguayPromediosHistory | undefined,
  currentSeasonYear: number
): {
  championId: string | null;
  runnerUpId: string | null;
  promotedIds: string[];
  relegatedIds: string[];
} {
  const sorted = sortParaguayTableAPF(standings || [], fixtures || []);
  const championId = sorted[0]?.teamId || null;
  const runnerUpId = sorted[1]?.teamId || null;
  const promotedIds = sorted.slice(0, 2).map((s) => s.teamId);
  const teamIds = sorted.map((s) => s.teamId);
  const relegatedIds = computeParaguayPromedios(
    teamIds,
    sorted,
    history,
    currentSeasonYear
  )
    .slice(0, 3)
    .map((r) => r.teamId);

  return { championId, runnerUpId, promotedIds, relegatedIds };
}

export function recordParaguayBSeasonIntoPromediosHistory(
  history: ParaguayPromediosHistory | undefined,
  seasonStandings: Standing[] | undefined,
  seasonYear: number
): ParaguayPromediosHistory {
  return recordParaguaySeasonIntoPromediosHistory(history, seasonStandings, seasonYear);
}

export function ensureParaguayIntermediaFixtures(
  existingFixtures: Fixture[] | undefined,
  leagueClubs: Club[],
  seasonYear: number = 2027
): Fixture[] {
  const list = existingFixtures || [];
  const expected = leagueClubs.length * (leagueClubs.length - 1);
  if (list.length >= expected && expected > 0) return list;
  return generateParaguayIntermediaSchedule(leagueClubs, seasonYear);
}
