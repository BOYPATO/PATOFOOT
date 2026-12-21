import type { Club, Fixture, Standing } from '../types/game';
import { PERU_AFFILIATE_CLUB_IDS } from '../data/peruSegunda2026';
import { assignVariedMatchDaySlot } from './calendarUtils';
import { sortPeruTableFPF } from './peruLeagueEngine';

export const PERU_LIGA2_RULES = {
  promotedCount: 2,
  relegatedCount: 2,
  affiliatesBlocked: true,
} as const;

export function isPeruAffiliateClub(clubId?: string | null): boolean {
  if (!clubId) return false;
  return PERU_AFFILIATE_CLUB_IDS.has(clubId);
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
 * Gera o calendário da Liga 2 FPF (18 clubes):
 * 34 rodadas (turno e returno entre os 18 clubes), março a novembro.
 * Nota: O regulamento oficial 2027 ainda está pendente de publicação pela FPF.
 */
export function generatePeruLiga2Schedule(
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
  const startIso = `${seasonYear}-03-20`;
  const endIso = `${seasonYear}-11-14`;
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
        `liga_per_2_${seasonYear}`,
        {
          minDate: startIso,
          maxDate: endIso,
          prevRoundBaseDate: prevDate,
          nextRoundBaseDate: nextDate,
          region: 'south_america',
          fallbackTime: mIdx % 2 === 0 ? '15:00' : '15:30',
        }
      );
      fixtures.push({
        id: `liga_per_2_${seasonYear}_r${roundNum}_m${mIdx}`,
        round: roundNum,
        competition: 'liga_per_2',
        groupName: 'Liga 2 FPF',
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

/**
 * Resolve campeão, vice, 2 acessos (bloqueando filiais: Alianza Lima B e Sport Huancayo B!)
 * e 2 rebaixados para a Liga 3.
 */
export function resolvePeruBOutcome(
  standings: Standing[] | undefined
): {
  championId: string | null;
  runnerUpId: string | null;
  promotedIds: string[];
  relegatedIds: string[];
} {
  const sorted = sortPeruTableFPF(standings || []);
  const eligible = sorted
    .map((s) => s.teamId)
    .filter((id) => !isPeruAffiliateClub(id));

  return {
    championId: sorted[0]?.teamId || null,
    runnerUpId: sorted[1]?.teamId || null,
    promotedIds: eligible.slice(0, 2),
    relegatedIds: sorted.slice(-2).map((s) => s.teamId),
  };
}

export function ensurePeruLiga2Fixtures(
  existingFixtures: Fixture[] | undefined,
  leagueClubs: Club[],
  seasonYear: number = 2027
): Fixture[] {
  const list = existingFixtures || [];
  const expected = leagueClubs.length * (leagueClubs.length - 1);
  if (list.length >= expected && expected > 0) return list;
  return generatePeruLiga2Schedule(leagueClubs, seasonYear);
}
