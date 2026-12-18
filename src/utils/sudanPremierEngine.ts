import { Club, Fixture, Standing } from '../types/game';
import {
  assignVariedMatchDaySlot,
  getAfricaSplitLeagueScheduleDates,
  getCafBlockedDatesSet,
  getSeasonFifaBlockedDatesSet,
} from './calendarUtils';

export type SudanGroup = 'Grupo A' | 'Grupo B';

export const SUDAN_GROUP_BY_CLUB_ID: Record<string, SudanGroup> = {
  // Grupo A (16)
  wl_sud_gas: 'Grupo A',
  wl_sud_mkg: 'Grupo A',
  wl_sud_mir: 'Grupo A',
  wl_sud_sho: 'Grupo A',
  wl_sud_taq: 'Grupo A',
  wl_sud_dab: 'Grupo A',
  wl_sud_has: 'Grupo A',
  wl_sud_aho: 'Grupo A',
  wl_sud_ahk: 'Grupo A',
  wl_sud_faj: 'Grupo A',
  wl_sud_mer: 'Grupo A',
  wl_sud_nas: 'Grupo A',
  wl_sud_hai: 'Grupo A',
  wl_sud_hay: 'Grupo A',
  wl_sud_hef: 'Grupo A',
  wl_sud_kob: 'Grupo A',
  // Grupo B (16)
  wl_sud_ahm: 'Grupo B',
  wl_sud_ama: 'Grupo B',
  wl_sud_ami: 'Grupo B',
  wl_sud_fal: 'Grupo B',
  wl_sud_hka: 'Grupo B',
  wl_sud_hil: 'Grupo B',
  wl_sud_ras: 'Grupo B',
  wl_sud_sah: 'Grupo B',
  wl_sud_ahw: 'Grupo B',
  wl_sud_hma: 'Grupo B',
  wl_sud_meo: 'Grupo B',
  wl_sud_sha: 'Grupo B',
  wl_sud_zam: 'Grupo B',
  wl_sud_mek: 'Grupo B',
  wl_sud_rak: 'Grupo B',
  wl_sud_umm: 'Grupo B',
};

export const SUDAN_CITY_BY_CLUB_ID: Record<string, string> = {
  wl_sud_gas: 'Kassala',
  wl_sud_mkg: 'Khashm El Girba',
  wl_sud_mir: 'Kassala',
  wl_sud_sho: 'Al Qadarif',
  wl_sud_taq: 'Port Sudan',
  wl_sud_dab: 'New Halfa',
  wl_sud_has: 'Port Sudan',
  wl_sud_aho: 'El Obeid',
  wl_sud_ahk: 'Cartum',
  wl_sud_faj: 'Omdurman',
  wl_sud_mer: 'Omdurman',
  wl_sud_nas: 'Omdurman',
  wl_sud_hai: 'En Nahud',
  wl_sud_hay: 'Nyala',
  wl_sud_hef: 'El-Fasher',
  wl_sud_kob: 'Cartum Norte',
  wl_sud_ahm: 'Merowe',
  wl_sud_ama: 'Atbara',
  wl_sud_ami: 'Dongola',
  wl_sud_fal: 'Atbara',
  wl_sud_hka: 'Karima',
  wl_sud_hil: 'Omdurman',
  wl_sud_ras: 'Al Damer',
  wl_sud_sah: 'Al Damer',
  wl_sud_ahw: 'Wad Madani',
  wl_sud_hma: 'Al Manaqil',
  wl_sud_meo: 'El Obeid',
  wl_sud_sha: 'Al Manaqil',
  wl_sud_zam: 'Umm Ruwaba',
  wl_sud_mek: 'Kosti',
  wl_sud_rak: 'Kosti',
  wl_sud_umm: 'Omdurman',
};

export const SUDAN_PLAYOFF_SLOT_LABELS: Record<string, string> = {
  TBD_SUD_A1: '1º Grupo A',
  TBD_SUD_A2: '2º Grupo A',
  TBD_SUD_A3: '3º Grupo A',
  TBD_SUD_A4: '4º Grupo A',
  TBD_SUD_A5: '5º Grupo A',
  TBD_SUD_A6: '6º Grupo A',
  TBD_SUD_A7: '7º Grupo A',
  TBD_SUD_A8: '8º Grupo A',
  TBD_SUD_B1: '1º Grupo B',
  TBD_SUD_B2: '2º Grupo B',
  TBD_SUD_B3: '3º Grupo B',
  TBD_SUD_B4: '4º Grupo B',
  TBD_SUD_B5: '5º Grupo B',
  TBD_SUD_B6: '6º Grupo B',
  TBD_SUD_B7: '7º Grupo B',
  TBD_SUD_B8: '8º Grupo B',
  TBD_SUD_R16_0: 'Venc. (A1 × B8)',
  TBD_SUD_R16_1: 'Venc. (B4 × A5)',
  TBD_SUD_R16_2: 'Venc. (A3 × B6)',
  TBD_SUD_R16_3: 'Venc. (B2 × A7)',
  TBD_SUD_R16_4: 'Venc. (B1 × A8)',
  TBD_SUD_R16_5: 'Venc. (A4 × B5)',
  TBD_SUD_R16_6: 'Venc. (B3 × A6)',
  TBD_SUD_R16_7: 'Venc. (A2 × B7)',
  TBD_SUD_QF_0: 'Venc. Quartas 1',
  TBD_SUD_QF_1: 'Venc. Quartas 2',
  TBD_SUD_QF_2: 'Venc. Quartas 3',
  TBD_SUD_QF_3: 'Venc. Quartas 4',
  TBD_SUD_SF_0: 'Venc. Semifinal 1',
  TBD_SUD_SF_1: 'Venc. Semifinal 2',
};

export function getSudanPlayoffSlotLabel(id: string): string {
  return SUDAN_PLAYOFF_SLOT_LABELS[id] || 'A Definir';
}

export function isSudanPlayoffFixture(fixture: Fixture): boolean {
  return (
    fixture.competition === 'sud_premier' &&
    (fixture.id.startsWith('sud_premier_po_') || fixture.round > 30)
  );
}

function addDaysIso(startIso: string, daysToAdd: number): string {
  const [y, m, d] = startIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + daysToAdd));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

const SUDAN_ROUND_DATES_CACHE = new Map<number, string[]>();

function buildSudanRegularScheduleDates(seasonYear: number): string[] {
  const cached = SUDAN_ROUND_DATES_CACHE.get(seasonYear);
  if (cached) return cached;

  const nextYear = seasonYear + 1;
  const blocked = getSeasonFifaBlockedDatesSet(seasonYear, 'europe');
  const cafBlocked = getCafBlockedDatesSet(seasonYear);
  const startDate = `${seasonYear}-08-15`;
  const endDate = `${nextYear}-04-04`;

  const weekends: string[] = [];
  const midweeks: string[] = [];
  let c = startDate;
  while (c <= endDate) {
    const dow = new Date(`${c}T12:00:00Z`).getUTCDay();
    if (dow === 6) {
      const fri = addDaysIso(c, -1);
      const sun = addDaysIso(c, 1);
      if (
        !blocked.has(c) &&
        !blocked.has(sun) &&
        !cafBlocked.has(fri) &&
        !cafBlocked.has(c) &&
        !cafBlocked.has(sun)
      ) {
        weekends.push(c);
      }
    } else if (dow === 3) {
      const tue = addDaysIso(c, -1);
      const thu = addDaysIso(c, 1);
      const fri = addDaysIso(c, 2);
      if (
        !blocked.has(tue) &&
        !blocked.has(c) &&
        !cafBlocked.has(tue) &&
        !cafBlocked.has(c) &&
        !cafBlocked.has(thu) &&
        !cafBlocked.has(fri)
      ) {
        midweeks.push(c);
      }
    }
    c = addDaysIso(c, 1);
  }

  const pickEvenly = (pool: string[], count: number): string[] => {
    if (pool.length <= count) return [...pool];
    const picked: string[] = [];
    const used = new Set<number>();
    for (let i = 0; i < count; i++) {
      let idx = Math.round((i * (pool.length - 1)) / Math.max(1, count - 1));
      while (used.has(idx) && idx + 1 < pool.length) idx++;
      used.add(idx);
      picked.push(pool[idx]);
    }
    return picked;
  };

  let all30: string[] = [];
  if (weekends.length >= 30) {
    all30 = pickEvenly(weekends, 30);
  } else {
    const needed = 30 - weekends.length;
    all30 = [...weekends, ...pickEvenly(midweeks, needed)].sort();
  }

  if (all30.length < 30) {
    const fallback = getAfricaSplitLeagueScheduleDates(30, seasonYear).map((s) => s.date);
    for (const d of fallback) {
      if (all30.length >= 30) break;
      if (!all30.includes(d)) all30.push(d);
    }
  }
  all30.sort();

  SUDAN_ROUND_DATES_CACHE.set(seasonYear, all30.slice(0, 30));
  return SUDAN_ROUND_DATES_CACHE.get(seasonYear)!;
}

function buildSudanPlayoffDates(seasonYear: number, afterIso: string): string[] {
  const nextYear = seasonYear + 1;
  const blocked = getSeasonFifaBlockedDatesSet(seasonYear, 'europe');
  const cafBlocked = getCafBlockedDatesSet(seasonYear);
  const maxPoDate = `${nextYear}-05-27`;
  const minPoStart = addDaysIso(afterIso, 3);

  const candidates: string[] = [];
  let cur = minPoStart;
  while (cur <= maxPoDate) {
    const dow = new Date(`${cur}T12:00:00Z`).getUTCDay();
    const isAllowedDow = dow === 6 || dow === 0 || dow === 3 || dow === 2;
    if (isAllowedDow && !blocked.has(cur) && !cafBlocked.has(cur)) {
      if (dow === 6 || dow === 0) {
        const sat = dow === 6 ? cur : addDaysIso(cur, -1);
        const sun = addDaysIso(sat, 1);
        const fri = addDaysIso(sat, -1);
        if (!blocked.has(sat) && !blocked.has(sun) && !cafBlocked.has(fri) && !cafBlocked.has(sat) && !cafBlocked.has(sun)) {
          if (dow === 6) candidates.push(cur);
        }
      } else {
        const thu = addDaysIso(cur, 1);
        const fri = dow === 3 ? addDaysIso(cur, 2) : addDaysIso(cur, 3);
        if (!cafBlocked.has(thu) && !cafBlocked.has(fri)) {
          candidates.push(cur);
        }
      }
    }
    cur = addDaysIso(cur, 1);
  }

  // Pick 8 chronologically spaced dates with >= 3 days between successive rounds
  const chosen: string[] = [];
  for (const cand of candidates) {
    if (chosen.length === 0 || cand >= addDaysIso(chosen[chosen.length - 1], 3)) {
      chosen.push(cand);
    }
  }

  if (chosen.length >= 8) {
    // Prefer spreading evenly across candidates >=3 days apart, always keeping final near late May
    if (chosen.length === 8) return chosen;
    const result: string[] = [];
    for (let i = 0; i < 8; i++) {
      const idx = Math.round((i * (chosen.length - 1)) / 7);
      result.push(chosen[idx]);
    }
    return result;
  }

  // Fallback spacing backwards from May 26
  const fallback: string[] = [];
  for (let i = 7; i >= 0; i--) {
    fallback.push(addDaysIso(`${nextYear}-05-26`, -i * 6));
  }
  return fallback;
}

/**
 * Generates standard even-N Berger single round-robin (15 rounds of 8 matches for N=16).
 */
function buildBerger16Half(teamIds: string[]): Array<Array<[string, string]>> {
  const n = teamIds.length; // 16
  const rounds: Array<Array<[string, string]>> = [];
  for (let r = 0; r < n - 1; r++) {
    const pairs: Array<[string, string]> = [];
    for (let m = 0; m < n / 2; m++) {
      const homeIdx = (r + m) % (n - 1);
      let awayIdx = (n - 1 - m + r) % (n - 1);
      if (m === 0) awayIdx = n - 1;
      const isEven = r % 2 === 0;
      const h = isEven ? teamIds[homeIdx] : teamIds[awayIdx];
      const a = isEven ? teamIds[awayIdx] : teamIds[homeIdx];
      pairs.push([h, a]);
    }
    rounds.push(pairs);
  }
  return rounds;
}

export function sortSudanStandings(standings: Standing[]): Standing[] {
  return [...standings].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    if (b.won !== a.won) return b.won - a.won;
    return a.teamId.localeCompare(b.teamId);
  });
}

/**
 * Gera a temporada completa da Sudan Premier League:
 * - 32 clubes divididos em Grupo A (16) e Grupo B (16)
 * - Turno e returno dentro de cada grupo = 30 rodadas (240 jogos/grupo = 480 jogos)
 * - Mata-Mata em Ida e Volta (Top 8 de cada grupo -> Oitavas, Quartas, Semifinal e Final = 30 jogos)
 */
export function generateSudanPremierSeason(
  sudanClubs: Club[],
  seasonYear: number = 2026
): { fixtures: Fixture[]; standings: Standing[] } {
  const groupAClubs: Club[] = [];
  const groupBClubs: Club[] = [];

  sudanClubs.forEach((c) => {
    const grp = SUDAN_GROUP_BY_CLUB_ID[c.id];
    if (grp === 'Grupo A') groupAClubs.push(c);
    else if (grp === 'Grupo B') groupBClubs.push(c);
  });

  sudanClubs.forEach((c) => {
    if (groupAClubs.includes(c) || groupBClubs.includes(c)) return;
    if (groupAClubs.length <= groupBClubs.length) groupAClubs.push(c);
    else groupBClubs.push(c);
  });

  const groupA16 = groupAClubs.slice(0, 16);
  const groupB16 = groupBClubs.slice(0, 16);

  if (groupA16.length < 16 || groupB16.length < 16) {
    return { fixtures: [], standings: [] };
  }

  const clubMap = new Map<string, Club>([...groupA16, ...groupB16].map((c) => [c.id, c]));
  const shuffleIds = (items: string[]): string[] => {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const aHalf = buildBerger16Half(shuffleIds(groupA16.map((c) => c.id)));
  const bHalf = buildBerger16Half(shuffleIds(groupB16.map((c) => c.id)));

  const regularDates = buildSudanRegularScheduleDates(seasonYear);
  const lastRegularDate = regularDates[regularDates.length - 1] || `${seasonYear + 1}-04-04`;
  const playoffDates = buildSudanPlayoffDates(seasonYear, lastRegularDate);
  const minSudDate = `${seasonYear}-08-01`;
  const maxSudDate = `${seasonYear + 1}-04-10`;
  const fixtures: Fixture[] = [];

  // Rounds 1..30: 8 matches in Grupo A + 8 matches in Grupo B = 16 matches/round (480 total)
  for (let r = 0; r < 15; r++) {
    const r1 = r + 1;
    const r2 = r + 16;
    const d1 = regularDates[r1 - 1];
    const d2 = regularDates[r2 - 1];
    const d1Prev = r1 > 1 ? regularDates[r1 - 2] : undefined;
    const d1Next = regularDates[r1];
    const d2Prev = regularDates[r2 - 2];
    const d2Next = r2 < 30 ? regularDates[r2] : undefined;

    const roundMatchConfigs: Array<{
      groupName: SudanGroup;
      pairs: Array<[string, string]>;
      offsetIdx: number;
    }> = [
      { groupName: 'Grupo A', pairs: aHalf[r], offsetIdx: 0 },
      { groupName: 'Grupo B', pairs: bHalf[r], offsetIdx: 8 },
    ];

    for (const cfg of roundMatchConfigs) {
      cfg.pairs.forEach(([homeId, awayId], mIdx) => {
        const idx = cfg.offsetIdx + mIdx;
        const slot1 = assignVariedMatchDaySlot(
          d1,
          idx,
          r1,
          30,
          `sud_premier_${seasonYear}`,
          {
            minDate: minSudDate,
            maxDate: maxSudDate,
            prevRoundBaseDate: d1Prev,
            nextRoundBaseDate: d1Next,
            region: 'europe',
            allowFridayMonday: false,
            midweekDays: ['tue', 'wed'],
            fallbackTime: mIdx % 2 === 0 ? '16:00' : '19:30',
          }
        );

        fixtures.push({
          id: `sud_premier_${seasonYear}_r${r1}_m${idx}`,
          round: r1,
          competition: 'sud_premier',
          cupPhase: `${r1}ª Rodada · ${cfg.groupName}`,
          groupName: cfg.groupName,
          homeTeamId: homeId,
          awayTeamId: awayId,
          homeScore: null,
          awayScore: null,
          played: false,
          date: slot1.date,
          time: slot1.time,
          stadiumName: clubMap.get(homeId)?.stadium.name,
        });

        const slot2 = assignVariedMatchDaySlot(
          d2,
          idx,
          r2,
          30,
          `sud_premier_${seasonYear}`,
          {
            minDate: minSudDate,
            maxDate: maxSudDate,
            prevRoundBaseDate: d2Prev,
            nextRoundBaseDate: d2Next,
            region: 'europe',
            allowFridayMonday: false,
            midweekDays: ['tue', 'wed'],
            fallbackTime: mIdx % 2 === 0 ? '16:00' : '19:30',
          }
        );

        fixtures.push({
          id: `sud_premier_${seasonYear}_r${r2}_m${idx}`,
          round: r2,
          competition: 'sud_premier',
          cupPhase: `${r2}ª Rodada · ${cfg.groupName}`,
          groupName: cfg.groupName,
          homeTeamId: awayId,
          awayTeamId: homeId,
          homeScore: null,
          awayScore: null,
          played: false,
          date: slot2.date,
          time: slot2.time,
          stadiumName: clubMap.get(awayId)?.stadium.name,
        });
      });
    }
  }

  // Playoffs em Ida e Volta (rounds 31..38)
  // Higher-seeded club in the tie plays Leg 1 away (Ida) and Leg 2 at home (Volta)
  const pushTwoLegPlayoff = (
    baseId: string,
    leg1Round: number,
    leg2Round: number,
    cupPhase: string,
    groupName: string,
    leg1Date: string,
    leg2Date: string,
    lowerSeedOrFirst: string,
    higherSeedOrSecond: string,
    time1 = '18:30',
    time2 = '19:30'
  ) => {
    fixtures.push({
      id: `${baseId}_ida`,
      round: leg1Round,
      leg: 1,
      competition: 'sud_premier',
      cupPhase,
      groupName,
      homeTeamId: lowerSeedOrFirst,
      awayTeamId: higherSeedOrSecond,
      homeScore: null,
      awayScore: null,
      played: false,
      date: leg1Date,
      time: time1,
    });
    fixtures.push({
      id: `${baseId}_volta`,
      round: leg2Round,
      leg: 2,
      competition: 'sud_premier',
      cupPhase,
      groupName,
      homeTeamId: higherSeedOrSecond,
      awayTeamId: lowerSeedOrFirst,
      homeScore: null,
      awayScore: null,
      played: false,
      date: leg2Date,
      time: time2,
    });
  };

  // 1) Oitavas de Final (Ida / Volta em Abril) — 1º–8º Grupo A vs 1º–8º Grupo B
  const r16Pairings: Array<[string, string]> = [
    ['TBD_SUD_B8', 'TBD_SUD_A1'], // m0: A1 x B8 (volta na casa do A1)
    ['TBD_SUD_A5', 'TBD_SUD_B4'], // m1: B4 x A5
    ['TBD_SUD_B6', 'TBD_SUD_A3'], // m2: A3 x B6
    ['TBD_SUD_A7', 'TBD_SUD_B2'], // m3: B2 x A7
    ['TBD_SUD_A8', 'TBD_SUD_B1'], // m4: B1 x A8
    ['TBD_SUD_B5', 'TBD_SUD_A4'], // m5: A4 x B5
    ['TBD_SUD_A6', 'TBD_SUD_B3'], // m6: B3 x A6
    ['TBD_SUD_B7', 'TBD_SUD_A2'], // m7: A2 x B7
  ];

  r16Pairings.forEach(([low, high], i) => {
    pushTwoLegPlayoff(
      `sud_premier_po_r16_m${i}`,
      31,
      32,
      'Oitavas de Final',
      'Sudan Premier · Mata-Mata (Ida e Volta)',
      playoffDates[0],
      playoffDates[1],
      low,
      high,
      i % 2 === 0 ? '16:30' : '19:30',
      i % 2 === 0 ? '16:30' : '19:30'
    );
  });

  // 2) Quartas de Final (Ida / Volta)
  for (let i = 0; i < 4; i++) {
    pushTwoLegPlayoff(
      `sud_premier_po_qf_m${i}`,
      33,
      34,
      'Quartas de Final',
      'Sudan Premier · Mata-Mata (Ida e Volta)',
      playoffDates[2],
      playoffDates[3],
      `TBD_SUD_R16_${i * 2 + 1}`,
      `TBD_SUD_R16_${i * 2}`,
      i % 2 === 0 ? '17:00' : '19:30',
      i % 2 === 0 ? '17:00' : '19:30'
    );
  }

  // 3) Semifinais (Ida / Volta)
  for (let i = 0; i < 2; i++) {
    pushTwoLegPlayoff(
      `sud_premier_po_sf_m${i}`,
      35,
      36,
      'Semifinal',
      'Sudan Premier · Mata-Mata (Ida e Volta)',
      playoffDates[4],
      playoffDates[5],
      `TBD_SUD_QF_${i * 2 + 1}`,
      `TBD_SUD_QF_${i * 2}`,
      '19:00',
      '19:00'
    );
  }

  // 4) Grande Final em Ida e Volta (Maio)
  pushTwoLegPlayoff(
    'sud_premier_po_final',
    37,
    38,
    'Grande Final',
    'Sudan Premier · Grande Final (Ida e Volta)',
    playoffDates[6],
    playoffDates[7],
    'TBD_SUD_SF_1',
    'TBD_SUD_SF_0',
    '19:30',
    '20:00'
  );

  const createRow = (club: Club, group: SudanGroup): Standing => ({
    teamId: club.id,
    group,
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

  const standings: Standing[] = [
    ...groupA16.map((c) => createRow(c, 'Grupo A')),
    ...groupB16.map((c) => createRow(c, 'Grupo B')),
  ];

  return { fixtures, standings };
}

/**
 * Sincroniza o chaveamento de Mata-Mata em Ida e Volta da Sudan Premier League
 * (Oitavas -> Quartas -> Semifinal -> Final) conforme as fases terminam.
 */
export function syncSudanPlayoffBracket(
  fixtures: Fixture[],
  standings?: Standing[],
  clubs: Club[] = []
): Fixture[] {
  const hasPlayoffs = fixtures.some((f) => f.id.startsWith('sud_premier_po_r16_m0'));
  if (!hasPlayoffs || !standings || standings.length < 32) return fixtures;

  const groupGames = fixtures.filter((f) => !isSudanPlayoffFixture(f));
  const groupsDone = groupGames.length > 0 && groupGames.every((f) => f.played);
  if (!groupsDone) return fixtures;

  const clubMap = new Map<string, Club>(clubs.map((c) => [c.id, c]));
  const overallSorted = sortSudanStandings(standings);
  const overallRank = new Map<string, number>();
  overallSorted.forEach((s, idx) => overallRank.set(s.teamId, idx));

  const groupASorted = sortSudanStandings(
    standings.filter((s) => s.group === 'Grupo A' || SUDAN_GROUP_BY_CLUB_ID[s.teamId] === 'Grupo A')
  );
  const groupBSorted = sortSudanStandings(
    standings.filter((s) => s.group === 'Grupo B' || SUDAN_GROUP_BY_CLUB_ID[s.teamId] === 'Grupo B')
  );

  if (groupASorted.length < 8 || groupBSorted.length < 8) return fixtures;

  const list = [...fixtures];
  const idxById = new Map<string, number>();
  list.forEach((f, idx) => idxById.set(f.id, idx));

  const getFix = (id: string) => {
    const idx = idxById.get(id);
    return idx !== undefined ? list[idx] : undefined;
  };

  const setTwoLegTeams = (baseId: string, teamA: string, teamB: string) => {
    // Higher overall seed hosts Leg 2 (Volta)
    const rA = overallRank.get(teamA) ?? 99;
    const rB = overallRank.get(teamB) ?? 99;
    const [lowSeed, highSeed] = rA <= rB ? [teamB, teamA] : [teamA, teamB];

    const i1 = idxById.get(`${baseId}_ida`);
    if (i1 !== undefined && !list[i1].played) {
      list[i1] = {
        ...list[i1],
        homeTeamId: lowSeed,
        awayTeamId: highSeed,
        stadiumName: clubMap.get(lowSeed)?.stadium.name || list[i1].stadiumName,
      };
    }

    const i2 = idxById.get(`${baseId}_volta`);
    if (i2 !== undefined && !list[i2].played) {
      list[i2] = {
        ...list[i2],
        homeTeamId: highSeed,
        awayTeamId: lowSeed,
        stadiumName: clubMap.get(highSeed)?.stadium.name || list[i2].stadiumName,
      };
    }
  };

  const setExactTwoLegTeams = (baseId: string, leg1Home: string, leg2Home: string) => {
    const i1 = idxById.get(`${baseId}_ida`);
    if (i1 !== undefined && !list[i1].played) {
      list[i1] = {
        ...list[i1],
        homeTeamId: leg1Home,
        awayTeamId: leg2Home,
        stadiumName: clubMap.get(leg1Home)?.stadium.name || list[i1].stadiumName,
      };
    }

    const i2 = idxById.get(`${baseId}_volta`);
    if (i2 !== undefined && !list[i2].played) {
      list[i2] = {
        ...list[i2],
        homeTeamId: leg2Home,
        awayTeamId: leg1Home,
        stadiumName: clubMap.get(leg2Home)?.stadium.name || list[i2].stadiumName,
      };
    }
  };

  // 1) Oitavas de Final (1º–8º de A e B: A sempre manda volta nos confrontos em que tem melhor semente de grupo)
  const a = groupASorted.map((s) => s.teamId);
  const b = groupBSorted.map((s) => s.teamId);
  const seededR16: Array<[string, string]> = [
    [b[7], a[0]], // A1 x B8
    [a[4], b[3]], // B4 x A5
    [b[5], a[2]], // A3 x B6
    [a[6], b[1]], // B2 x A7
    [a[7], b[0]], // B1 x A8
    [b[4], a[3]], // A4 x B5
    [a[5], b[2]], // B3 x A6
    [b[6], a[1]], // A2 x B7
  ];
  seededR16.forEach(([leg1Home, leg2Home], i) => {
    setExactTwoLegTeams(`sud_premier_po_r16_m${i}`, leg1Home, leg2Home);
  });

  // 2) Quartas de Final
  const r16Winners: Array<string | null> = [];
  for (let i = 0; i < 8; i++) {
    r16Winners.push(
      resolveSudanTwoLegWinner(
        getFix(`sud_premier_po_r16_m${i}_ida`),
        getFix(`sud_premier_po_r16_m${i}_volta`)
      )
    );
  }
  for (let i = 0; i < 4; i++) {
    const w0 = r16Winners[i * 2];
    const w1 = r16Winners[i * 2 + 1];
    if (w0 && w1) {
      setTwoLegTeams(`sud_premier_po_qf_m${i}`, w0, w1);
    }
  }

  // 3) Semifinais
  const qfWinners: Array<string | null> = [];
  for (let i = 0; i < 4; i++) {
    qfWinners.push(
      resolveSudanTwoLegWinner(
        getFix(`sud_premier_po_qf_m${i}_ida`),
        getFix(`sud_premier_po_qf_m${i}_volta`)
      )
    );
  }
  for (let i = 0; i < 2; i++) {
    const w0 = qfWinners[i * 2];
    const w1 = qfWinners[i * 2 + 1];
    if (w0 && w1) {
      setTwoLegTeams(`sud_premier_po_sf_m${i}`, w0, w1);
    }
  }

  // 4) Grande Final (Ida e Volta)
  const sf0 = resolveSudanTwoLegWinner(
    getFix('sud_premier_po_sf_m0_ida'),
    getFix('sud_premier_po_sf_m0_volta')
  );
  const sf1 = resolveSudanTwoLegWinner(
    getFix('sud_premier_po_sf_m1_ida'),
    getFix('sud_premier_po_sf_m1_volta')
  );
  if (sf0 && sf1) {
    setTwoLegTeams('sud_premier_po_final', sf0, sf1);
  }

  return list;
}

function resolveSudanTwoLegWinner(f1?: Fixture, f2?: Fixture): string | null {
  if (!f1 || !f2 || !f1.played || !f2.played) return null;
  if (f2.aggregateWinnerId) return f2.aggregateWinnerId;
  const teamA = f1.homeTeamId;
  const teamB = f1.awayTeamId;
  const aGoals =
    (f1.homeScore ?? 0) +
    (f2.homeTeamId === teamA ? f2.homeScore ?? 0 : f2.awayScore ?? 0);
  const bGoals =
    (f1.awayScore ?? 0) +
    (f2.homeTeamId === teamB ? f2.homeScore ?? 0 : f2.awayScore ?? 0);
  if (aGoals !== bGoals) return aGoals > bGoals ? teamA : teamB;
  if (
    f2.penaltiesHome !== undefined &&
    f2.penaltiesAway !== undefined &&
    f2.penaltiesHome !== f2.penaltiesAway
  ) {
    const winnerIsF2Home = f2.penaltiesHome > f2.penaltiesAway;
    return winnerIsF2Home ? f2.homeTeamId : f2.awayTeamId;
  }
  return f2.homeTeamId;
}

export function resolveSudanChampionId(fixtures?: Fixture[]): string | undefined {
  if (!fixtures || fixtures.length === 0) return undefined;
  const fIda = fixtures.find((f) => f.id === 'sud_premier_po_final_ida');
  const fVolta = fixtures.find((f) => f.id === 'sud_premier_po_final_volta');
  return resolveSudanTwoLegWinner(fIda, fVolta) || undefined;
}
