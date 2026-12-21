import type { Club, Fixture, Standing } from '../types/game';
import { assignVariedMatchDaySlot } from './calendarUtils';
import { ECUADOR_AFFILIATE_CLUB_IDS } from '../data/ecuadorSegunda2026';

export function isEcuadorAffiliateClub(clubId?: string | null): boolean {
  if (!clubId) return false;
  return ECUADOR_AFFILIATE_CLUB_IDS.has(clubId);
}

export function isEcuadorBPromotionHexFixture(f: Fixture): boolean {
  return f.competition === 'liga_equ_2' && f.id.includes('_hex_prom_');
}

export function isEcuadorBRelegationHexFixture(f: Fixture): boolean {
  return f.competition === 'liga_equ_2' && f.id.includes('_hex_perm_');
}

export function isEcuadorBPlayoffFixture(f: Fixture): boolean {
  return isEcuadorBPromotionHexFixture(f) || isEcuadorBRelegationHexFixture(f);
}

export function isEcuadorBRegularFixture(f: Fixture): boolean {
  return f.competition === 'liga_equ_2' && !isEcuadorBPlayoffFixture(f);
}

// Critério LigaPro: Pontos -> Saldo -> Gols Marcados -> Vitórias
function sortEcuadorBTable(table: Standing[]): Standing[] {
  return [...table].sort(
    (a, b) =>
      b.points - a.points ||
      b.goalDifference - a.goalDifference ||
      b.goalsFor - a.goalsFor ||
      b.won - a.won
  );
}

function computeStandingsFromFixtures(
  teamIds: string[],
  fixtures: Fixture[],
  seedBase?: Map<string, Standing>
): Standing[] {
  const map = new Map<string, Standing>();
  for (const tid of teamIds) {
    if (!tid || tid.startsWith('TBD')) continue;
    const base = seedBase?.get(tid);
    map.set(tid, {
      teamId: tid,
      played: base?.played ?? 0,
      won: base?.won ?? 0,
      drawn: base?.drawn ?? 0,
      lost: base?.lost ?? 0,
      goalsFor: base?.goalsFor ?? 0,
      goalsAgainst: base?.goalsAgainst ?? 0,
      goalDifference: base?.goalDifference ?? 0,
      points: base?.points ?? 0,
      form: base ? [...base.form] : [],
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
  return sortEcuadorBTable(Array.from(map.values()).map((s) => ({ ...s, form: s.form.slice(-5) })));
}

export function computeEcuadorBRegularStandings(
  fixtures: Fixture[] | undefined,
  clubIds: string[]
): Standing[] {
  const reg = (fixtures || []).filter(isEcuadorBRegularFixture);
  return computeStandingsFromFixtures(clubIds, reg);
}

/**
 * Hexagonais pelo Acesso e pela Permanência: carregam integralmente pontos e gols da fase regular (22 rodadas)
 */
export function computeEcuadorBHexStandings(
  fixtures: Fixture[] | undefined,
  baseRegularTable: Standing[] | undefined,
  kind: 'prom' | 'perm'
): Standing[] {
  const list = fixtures || [];
  const hexFix = list.filter(
    kind === 'prom' ? isEcuadorBPromotionHexFixture : isEcuadorBRelegationHexFixture
  );
  const ids = new Set<string>();
  hexFix.forEach((f) => {
    if (f.homeTeamId && !f.homeTeamId.startsWith('TBD')) ids.add(f.homeTeamId);
    if (f.awayTeamId && !f.awayTeamId.startsWith('TBD')) ids.add(f.awayTeamId);
  });
  if (ids.size === 0 && baseRegularTable && baseRegularTable.length >= 12) {
    const slice = kind === 'prom' ? baseRegularTable.slice(0, 6) : baseRegularTable.slice(6, 12);
    slice.forEach((s) => ids.add(s.teamId));
  }
  const seedMap = new Map<string, Standing>();
  for (const s of baseRegularTable || []) {
    if (ids.has(s.teamId)) seedMap.set(s.teamId, s);
  }
  return computeStandingsFromFixtures(Array.from(ids), hexFix, seedMap);
}

function buildRoundRobin6(): Array<Array<[number, number]>> {
  // 5 rodadas ida (turno)
  const first: Array<Array<[number, number]>> = [
    [[0, 5], [1, 4], [2, 3]],
    [[5, 3], [4, 2], [0, 1]],
    [[1, 5], [2, 0], [3, 4]],
    [[5, 4], [0, 3], [1, 2]],
    [[2, 5], [3, 1], [4, 0]],
  ];
  const second = first.map((r) => r.map(([h, a]) => [a, h] as [number, number]));
  return [...first, ...second];
}

function buildDateSeq(year: number, md: Array<[number, number]>): string[] {
  return md.map(([m, d]) => `${year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
}

/**
 * Gera o calendário da LigaPro Serie B (12 clubes):
 * - Fase Regular (R1–22): turno e returno
 * - Hexagonal pelo Acesso (R23–32): 1º–6º, carregando pontos e gols
 * - Hexagonal pela Permanência (R33–42): 7º–12º, carregando pontos e gols (2 caem para a Segunda Categoría)
 */
export function generateEcuadorSerieBSchedule(
  leagueClubs: Club[],
  seasonYear: number = 2027
): Fixture[] {
  const teams = leagueClubs.length % 2 === 0 ? leagueClubs : leagueClubs.slice(0, leagueClubs.length - 1);
  const count = teams.length;
  if (count < 2) return [];
  const halfRounds = count - 1; // 11
  const matchesPerRound = count / 2;

  const teamIds = teams.map((c) => c.id);
  for (let i = teamIds.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [teamIds[i], teamIds[j]] = [teamIds[j], teamIds[i]];
  }
  const clubMap = new Map(teams.map((c) => [c.id, c]));

  const fixed = teamIds[0];
  let rotating = teamIds.slice(1);
  const firstHalfRounds: Array<Array<[string, string]>> = [];
  for (let r = 0; r < halfRounds; r++) {
    const order = [fixed, ...rotating];
    const pairings: Array<[string, string]> = [];
    for (let m = 0; m < matchesPerRound; m++) {
      const a = order[m];
      const b = order[count - 1 - m];
      pairings.push((r + m) % 2 === 0 ? [a, b] : [b, a]);
    }
    firstHalfRounds.push(pairings);
    rotating = [rotating[rotating.length - 1], ...rotating.slice(0, rotating.length - 1)];
  }

  const regDates = buildDateSeq(seasonYear, [
    [3, 18], [3, 25], [4, 1], [4, 8], [4, 15], [4, 22], [4, 29],
    [5, 6], [5, 13], [5, 20], [5, 27],
    [6, 3], [6, 10], [6, 17], [6, 24], [7, 1], [7, 8], [7, 15],
    [7, 22], [7, 29], [8, 5], [8, 12],
  ]);

  const fixtures: Fixture[] = [];
  for (let r = 0; r < halfRounds * 2; r++) {
    const isSecond = r >= halfRounds;
    const basePairs = isSecond ? firstHalfRounds[r - halfRounds] : firstHalfRounds[r];
    const baseDate = regDates[r] || `${seasonYear}-08-12`;
    basePairs.forEach(([a, b], m) => {
      const homeId = isSecond ? b : a;
      const awayId = isSecond ? a : b;
      const slot = assignVariedMatchDaySlot(
        baseDate,
        m,
        r + 1,
        42,
        `liga_equ_2_${seasonYear}`,
        {
          minDate: `${seasonYear}-03-10`,
          maxDate: `${seasonYear}-08-18`,
          prevRoundBaseDate: r > 0 ? regDates[r - 1] : undefined,
          nextRoundBaseDate: r < regDates.length - 1 ? regDates[r + 1] : undefined,
          region: 'south_america',
          fallbackTime: m % 2 === 0 ? '15:30' : '18:00',
        }
      );
      fixtures.push({
        id: `liga_equ_2_${seasonYear}_r${r + 1}_m${m}`,
        round: r + 1,
        competition: 'liga_equ_2',
        groupName: 'Fase Regular',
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
  }

  const hexDates = buildDateSeq(seasonYear, [
    [8, 26], [9, 2], [9, 9], [9, 16], [9, 23],
    [9, 30], [10, 7], [10, 14], [10, 21], [10, 28],
  ]);
  const rr6 = buildRoundRobin6();

  rr6.forEach((pairs, ri) => {
    pairs.forEach(([hi, ai], mi) => {
      fixtures.push({
        id: `liga_equ_2_${seasonYear}_hex_prom_r${ri + 1}_m${mi}`,
        round: 23 + ri,
        competition: 'liga_equ_2',
        cupPhase: `Hexagonal pelo Acesso (R${ri + 1})`,
        groupName: 'Hexagonal pelo Acesso',
        homeTeamId: `TBD_EQU2_HP_${hi + 1}`,
        awayTeamId: `TBD_EQU2_HP_${ai + 1}`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: hexDates[ri],
        time: mi === 0 ? '15:30' : '18:00',
        stadiumName: 'Estádio a definir',
      });
      fixtures.push({
        id: `liga_equ_2_${seasonYear}_hex_perm_r${ri + 1}_m${mi}`,
        round: 33 + ri,
        competition: 'liga_equ_2',
        cupPhase: `Hexagonal pela Permanência (R${ri + 1})`,
        groupName: 'Hexagonal pela Permanência',
        homeTeamId: `TBD_EQU2_HR_${hi + 1}`,
        awayTeamId: `TBD_EQU2_HR_${ai + 1}`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: hexDates[ri],
        time: mi === 0 ? '15:00' : '17:30',
        stadiumName: 'Estádio a definir',
      });
    });
  });

  return fixtures;
}

export function syncEcuadorBHexagonals(
  fixtures: Fixture[],
  table: Standing[],
  clubs: Club[]
): Fixture[] {
  if (!fixtures.length) return fixtures;
  const regFix = fixtures.filter(isEcuadorBRegularFixture);
  if (regFix.length === 0 || !regFix.every((f) => f.played)) return fixtures;

  const clubMap = new Map(clubs.map((c) => [c.id, c]));
  const allIds = Array.from(
    new Set([
      ...table.map((s) => s.teamId),
      ...regFix.flatMap((f) => [f.homeTeamId, f.awayTeamId]).filter((id) => id && !id.startsWith('TBD')),
    ])
  );
  const regTable = computeEcuadorBRegularStandings(fixtures, allIds);
  if (regTable.length < 12) return fixtures;

  const top6 = regTable.slice(0, 6).map((s) => s.teamId);
  const bottom6 = regTable.slice(6, 12).map((s) => s.teamId);

  return fixtures.map((f) => {
    if (f.played) return f;
    if (isEcuadorBPromotionHexFixture(f)) {
      const mH = f.homeTeamId.match(/^TBD_EQU2_HP_([1-6])$/);
      const mA = f.awayTeamId.match(/^TBD_EQU2_HP_([1-6])$/);
      const nextH = mH ? top6[Number(mH[1]) - 1] : f.homeTeamId;
      const nextA = mA ? top6[Number(mA[1]) - 1] : f.awayTeamId;
      if (nextH !== f.homeTeamId || nextA !== f.awayTeamId) {
        return {
          ...f,
          homeTeamId: nextH,
          awayTeamId: nextA,
          stadiumName: clubMap.get(nextH)?.stadium?.name || f.stadiumName,
        };
      }
    }
    if (isEcuadorBRelegationHexFixture(f)) {
      const mH = f.homeTeamId.match(/^TBD_EQU2_HR_([1-6])$/);
      const mA = f.awayTeamId.match(/^TBD_EQU2_HR_([1-6])$/);
      const nextH = mH ? bottom6[Number(mH[1]) - 1] : f.homeTeamId;
      const nextA = mA ? bottom6[Number(mA[1]) - 1] : f.awayTeamId;
      if (nextH !== f.homeTeamId || nextA !== f.awayTeamId) {
        return {
          ...f,
          homeTeamId: nextH,
          awayTeamId: nextA,
          stadiumName: clubMap.get(nextH)?.stadium?.name || f.stadiumName,
        };
      }
    }
    return f;
  });
}

/**
 * Resolve campeão, vice, 2 acessos (bloqueando as 3 filiais: IDV Juniors, San Antonio e Aucas Juniors!)
 * e 2 rebaixados da LigaPro Serie B.
 */
export function resolveEcuadorBOutcome(
  fixtures: Fixture[] | undefined,
  baseRegularTable: Standing[] | undefined
): {
  championId: string | null;
  runnerUpId: string | null;
  promotedIds: string[];
  relegatedIds: string[];
} {
  const list = fixtures || [];
  const allIds = Array.from(
    new Set([
      ...(baseRegularTable || []).map((s) => s.teamId),
      ...list
        .filter(isEcuadorBRegularFixture)
        .flatMap((f) => [f.homeTeamId, f.awayTeamId])
        .filter((id) => id && !id.startsWith('TBD')),
    ])
  );
  const regTable =
    list.some(isEcuadorBRegularFixture)
      ? computeEcuadorBRegularStandings(list, allIds)
      : sortEcuadorBTable(baseRegularTable || []);

  const promHex = computeEcuadorBHexStandings(list, regTable, 'prom');
  const permHex = computeEcuadorBHexStandings(list, regTable, 'perm');

  // Regra das 3 filiais: podem ser campeãs e cair, mas NÃO podem subir à Serie A
  const eligibleForPromotion = promHex
    .map((s) => s.teamId)
    .filter((id) => !isEcuadorAffiliateClub(id));
  if (eligibleForPromotion.length < 2) {
    for (const s of regTable) {
      if (!isEcuadorAffiliateClub(s.teamId) && !eligibleForPromotion.includes(s.teamId)) {
        eligibleForPromotion.push(s.teamId);
      }
    }
  }

  return {
    championId: promHex[0]?.teamId || regTable[0]?.teamId || null,
    runnerUpId: promHex[1]?.teamId || regTable[1]?.teamId || null,
    promotedIds: eligibleForPromotion.slice(0, 2),
    relegatedIds:
      permHex.length >= 2 ? permHex.slice(-2).map((s) => s.teamId) : regTable.slice(-2).map((s) => s.teamId),
  };
}

export function ensureEcuadorSerieBFixtures(
  existingFixtures: Fixture[] | undefined,
  leagueClubs: Club[],
  seasonYear: number = 2027
): Fixture[] {
  const list = existingFixtures || [];
  const hasProm = list.some(isEcuadorBPromotionHexFixture);
  const hasPerm = list.some(isEcuadorBRelegationHexFixture);
  const regCount = list.filter(isEcuadorBRegularFixture).length;
  if (regCount >= 132 && hasProm && hasPerm) return list;
  return generateEcuadorSerieBSchedule(leagueClubs, seasonYear);
}
