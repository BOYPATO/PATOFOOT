import { Club, Fixture, Standing } from '../types/game';
import { assignVariedMatchDaySlot, getSeasonFifaBlockedDatesSet } from './calendarUtils';

export type NewZealandGroup = 'Liga Norte' | 'Liga Central' | 'Liga Sul';

export const NEW_ZEALAND_PHASE1_GROUPS: NewZealandGroup[] = [
  'Liga Norte',
  'Liga Central',
  'Liga Sul',
];

export const NEW_ZEALAND_SECOND_PHASE_GROUP = 'Segunda Fase';

export const NEW_ZEALAND_GROUP_BY_CLUB_ID: Record<string, NewZealandGroup> = {
  // Liga Norte (10)
  wl_nzl_auc: 'Liga Norte',
  wl_nzl_bir: 'Liga Norte',
  wl_nzl_auu: 'Liga Norte',
  wl_nzl_esu: 'Liga Norte',
  wl_nzl_wsp: 'Liga Norte',
  wl_nzl_ecb: 'Liga Norte',
  wl_nzl_bol: 'Liga Norte',
  wl_nzl_tau: 'Liga Norte',
  wl_nzl_fen: 'Liga Norte',
  wl_nzl_mel: 'Liga Norte',
  // Liga Central (10)
  wl_nzl_wol: 'Liga Central',
  wl_nzl_ncr: 'Liga Central',
  wl_nzl_mir: 'Liga Central',
  wl_nzl_wsu: 'Liga Central',
  wl_nzl_wpr: 'Liga Central',
  wl_nzl_wak: 'Liga Central',
  wl_nzl_pet: 'Liga Central',
  wl_nzl_ibu: 'Liga Central',
  wl_nzl_uhc: 'Liga Central',
  wl_nzl_nwe: 'Liga Central',
  // Liga Sul (10)
  wl_nzl_cas: 'Liga Sul',
  wl_nzl_cos: 'Liga Sul',
  wl_nzl_chr: 'Liga Sul',
  wl_nzl_fer: 'Liga Sul',
  wl_nzl_nel: 'Liga Sul',
  wl_nzl_nom: 'Liga Sul',
  wl_nzl_dcr: 'Liga Sul',
  wl_nzl_sel: 'Liga Sul',
  wl_nzl_nor: 'Liga Sul',
  wl_nzl_wan: 'Liga Sul',
};

export const NEW_ZEALAND_PLAYOFF_SLOT_LABELS: Record<string, string> = {
  TBD_NZL_SF_0: 'Venc. Semifinal 1',
  TBD_NZL_SF_1: 'Venc. Semifinal 2',
  TBD_NZL_QF_0: 'Venc. Quartas 1',
  TBD_NZL_QF_1: 'Venc. Quartas 2',
  TBD_NZL_QF_2: 'Venc. Quartas 3',
  TBD_NZL_QF_3: 'Venc. Quartas 4',
  TBD_NZL_P2_1: '1º Segunda Fase',
  TBD_NZL_P2_2: '2º Segunda Fase',
  TBD_NZL_P2_3: '3º Segunda Fase',
  TBD_NZL_P2_4: '4º Segunda Fase',
  TBD_NZL_P2_5: '5º Segunda Fase',
  TBD_NZL_P2_6: '6º Segunda Fase',
  TBD_NZL_P2_7: '7º Segunda Fase',
  TBD_NZL_P2_8: '8º Segunda Fase',
  TBD_NZL_P2_9: '9º Segunda Fase',
  TBD_NZL_P2_10: '10º Segunda Fase',
  TBD_NZL_P2_11: '11º Segunda Fase',
  TBD_NZL_P2_12: '12º Segunda Fase',
};

for (let i = 1; i <= 12; i++) {
  const grp = i <= 4 ? 'Norte' : i <= 8 ? 'Central' : 'Sul';
  const pos = ((i - 1) % 4) + 1;
  NEW_ZEALAND_PLAYOFF_SLOT_LABELS[`TBD_NZL_Q${i}`] = `${pos}º ${grp}`;
}

export function getNewZealandSlotLabel(id: string): string {
  return NEW_ZEALAND_PLAYOFF_SLOT_LABELS[id] || 'A Definir';
}

export function isNewZealandPhase1Fixture(fixture: Fixture): boolean {
  return fixture.competition === 'nzl_national' && fixture.round >= 1 && fixture.round <= 9;
}

export function isNewZealandPhase2Fixture(fixture: Fixture): boolean {
  return (
    fixture.competition === 'nzl_national' &&
    (fixture.id.startsWith('nzl_national_p2_') || (fixture.round >= 10 && fixture.round <= 31))
  );
}

export function isNewZealandPlayoffFixture(fixture: Fixture): boolean {
  return (
    fixture.competition === 'nzl_national' &&
    (fixture.id.startsWith('nzl_national_po_') || fixture.round >= 32)
  );
}

function addDaysIso(startIso: string, daysToAdd: number): string {
  const [y, m, d] = startIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + daysToAdd));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(
    dt.getUTCDate()
  ).padStart(2, '0')}`;
}

function buildEvenScheduleDates(
  seasonYear: number,
  startIso: string,
  endIso: string,
  count: number
): string[] {
  const blocked = getSeasonFifaBlockedDatesSet(seasonYear, 'europe');
  const weekends: string[] = [];
  const midweeks: string[] = [];
  let cur = startIso;
  while (cur <= endIso) {
    const dow = new Date(`${cur}T12:00:00Z`).getUTCDay();
    if (dow === 6 && !blocked.has(cur) && !blocked.has(addDaysIso(cur, 1))) {
      weekends.push(cur);
    } else if (dow === 3 && !blocked.has(cur) && !blocked.has(addDaysIso(cur, -1))) {
      midweeks.push(cur);
    }
    cur = addDaysIso(cur, 1);
  }

  const pickEvenly = (pool: string[], needed: number): string[] => {
    if (pool.length <= needed) return [...pool];
    const out: string[] = [];
    const used = new Set<number>();
    for (let i = 0; i < needed; i++) {
      let idx = Math.round((i * (pool.length - 1)) / Math.max(1, needed - 1));
      while (used.has(idx) && idx + 1 < pool.length) idx++;
      used.add(idx);
      out.push(pool[idx]);
    }
    return out;
  };

  let picked: string[];
  if (weekends.length >= count) {
    picked = pickEvenly(weekends, count);
  } else {
    picked = [...weekends, ...pickEvenly(midweeks, count - weekends.length)].sort();
  }

  while (picked.length < count) {
    const last = picked[picked.length - 1] || startIso;
    picked.push(addDaysIso(last, 5));
  }
  return picked.slice(0, count).sort();
}

/**
 * Generates standard Berger single round-robin for even N.
 */
function buildBergerHalf(teamIds: string[]): Array<Array<[string, string]>> {
  const n = teamIds.length;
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

export function sortNewZealandStandings(standings: Standing[]): Standing[] {
  return [...standings].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    if (b.won !== a.won) return b.won - a.won;
    return a.teamId.localeCompare(b.teamId);
  });
}

function resolveNzTwoLegWinner(f1?: Fixture, f2?: Fixture): string | null {
  if (!f1 || !f2 || !f1.played || !f2.played) return null;
  if (f2.aggregateWinnerId) return f2.aggregateWinnerId;
  const teamA = f1.homeTeamId;
  const teamB = f1.awayTeamId;
  const aGoals =
    (f1.homeScore ?? 0) + (f2.homeTeamId === teamA ? f2.homeScore ?? 0 : f2.awayScore ?? 0);
  const bGoals =
    (f1.awayScore ?? 0) + (f2.homeTeamId === teamB ? f2.homeScore ?? 0 : f2.awayScore ?? 0);
  if (aGoals !== bGoals) return aGoals > bGoals ? teamA : teamB;
  if (
    f2.penaltiesHome !== undefined &&
    f2.penaltiesAway !== undefined &&
    f2.penaltiesHome !== f2.penaltiesAway
  ) {
    return f2.penaltiesHome > f2.penaltiesAway ? f2.homeTeamId : f2.awayTeamId;
  }
  return f2.homeTeamId;
}

/**
 * Generates the complete New Zealand National League season:
 * - Primeira Fase: 30 clubes em 3 grupos de 10 (Liga Norte, Liga Central, Liga Sul), só 1 turno (9 rodadas = 135 jogos).
 *   Top 4 de cada grupo avançam (12 clubes).
 * - Segunda Fase: 12 clubes, turno e returno (22 rodadas = 132 jogos).
 *   Top 8 avançam para o Mata-Mata.
 * - Mata-Mata: 8 clubes em Quartas, Semifinal e Final — sempre ida e volta (6 rodadas = 14 jogos).
 * Total: 37 rodadas, 281 partidas.
 */
export function generateNewZealandLeagueSeason(
  nzClubs: Club[],
  seasonYear: number = 2026
): { fixtures: Fixture[]; standings: Standing[] } {
  const byGroup: Record<NewZealandGroup, Club[]> = {
    'Liga Norte': [],
    'Liga Central': [],
    'Liga Sul': [],
  };

  for (const club of nzClubs) {
    const grp = NEW_ZEALAND_GROUP_BY_CLUB_ID[club.id];
    if (grp) byGroup[grp].push(club);
  }
  // Safety fallback if any extra club appears
  for (const club of nzClubs) {
    if (NEW_ZEALAND_GROUP_BY_CLUB_ID[club.id]) continue;
    const target = NEW_ZEALAND_PHASE1_GROUPS.reduce((best, g) =>
      byGroup[g].length < byGroup[best].length ? g : best
    );
    byGroup[target].push(club);
  }

  if (
    byGroup['Liga Norte'].length < 10 ||
    byGroup['Liga Central'].length < 10 ||
    byGroup['Liga Sul'].length < 10
  ) {
    return { fixtures: [], standings: [] };
  }

  const gNorte = byGroup['Liga Norte'].slice(0, 10);
  const gCentral = byGroup['Liga Central'].slice(0, 10);
  const gSul = byGroup['Liga Sul'].slice(0, 10);
  const all30 = [...gNorte, ...gCentral, ...gSul];
  const clubMap = new Map<string, Club>(all30.map((c) => [c.id, c]));

  const shuffleIds = (items: string[]): string[] => {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  // Phase 1 dates: Ago -> Out (9 rounds, single round-robin)
  const p1Dates = buildEvenScheduleDates(
    seasonYear,
    `${seasonYear}-08-08`,
    `${seasonYear}-10-03`,
    9
  );
  // Phase 2 dates: Out -> Abr (22 rounds, double round-robin)
  const p2Dates = buildEvenScheduleDates(
    seasonYear,
    `${seasonYear}-10-10`,
    `${seasonYear + 1}-04-17`,
    22
  );
  // Knockout dates: Abr -> Mai (6 rounds: QF ida/volta, SF ida/volta, Final ida/volta)
  const koDates = buildEvenScheduleDates(
    seasonYear,
    `${seasonYear + 1}-04-24`,
    `${seasonYear + 1}-05-29`,
    6
  );

  const fixtures: Fixture[] = [];
  const halfNorte = buildBergerHalf(shuffleIds(gNorte.map((c) => c.id)));
  const halfCentral = buildBergerHalf(shuffleIds(gCentral.map((c) => c.id)));
  const halfSul = buildBergerHalf(shuffleIds(gSul.map((c) => c.id)));

  // 1) Primeira Fase (Rodadas 1..9 — 3 grupos x 5 jogos/rodada = 15 jogos/rodada = 135 jogos)
  for (let r = 0; r < 9; r++) {
    const roundNum = r + 1;
    const baseDate = p1Dates[r];
    const groupsConfig: Array<{ groupName: NewZealandGroup; pairs: Array<[string, string]>; offset: number }> = [
      { groupName: 'Liga Norte', pairs: halfNorte[r], offset: 0 },
      { groupName: 'Liga Central', pairs: halfCentral[r], offset: 5 },
      { groupName: 'Liga Sul', pairs: halfSul[r], offset: 10 },
    ];

    for (const cfg of groupsConfig) {
      cfg.pairs.forEach(([homeId, awayId], mIdx) => {
        const idx = cfg.offset + mIdx;
        const slot = assignVariedMatchDaySlot(
          baseDate,
          idx,
          roundNum,
          9,
          `nzl_p1_${seasonYear}`,
          {
            minDate: `${seasonYear}-08-01`,
            maxDate: `${seasonYear}-10-08`,
            prevRoundBaseDate: r > 0 ? p1Dates[r - 1] : undefined,
            nextRoundBaseDate: r < 8 ? p1Dates[r + 1] : undefined,
            region: 'europe',
            allowFridayMonday: false,
            midweekDays: ['tue', 'wed'],
            fallbackTime: mIdx % 2 === 0 ? '14:00' : '15:00',
          }
        );

        fixtures.push({
          id: `nzl_national_${seasonYear}_p1_r${roundNum}_m${idx}`,
          round: roundNum,
          competition: 'nzl_national',
          cupPhase: `Primeira Fase · ${cfg.groupName} · ${roundNum}ª Rodada`,
          groupName: cfg.groupName,
          homeTeamId: homeId,
          awayTeamId: awayId,
          homeScore: null,
          awayScore: null,
          played: false,
          date: slot.date,
          time: slot.time,
          stadiumName: clubMap.get(homeId)?.stadium.name,
        });
      });
    }
  }

  // 2) Segunda Fase (Rodadas 10..31 — 12 classificados, turno e returno = 22 rodadas x 6 jogos = 132 jogos)
  const placeholder12 = Array.from({ length: 12 }, (_, i) => `TBD_NZL_Q${i + 1}`);
  const p2Half = buildBergerHalf(placeholder12);

  for (let r = 0; r < 11; r++) {
    const r1 = 10 + r;
    const r2 = 21 + r;
    const d1 = p2Dates[r];
    const d2 = p2Dates[11 + r];

    p2Half[r].forEach(([homeSlot, awaySlot], mIdx) => {
      const slot1 = assignVariedMatchDaySlot(d1, mIdx, r1, 31, `nzl_p2_${seasonYear}`, {
        minDate: `${seasonYear}-10-09`,
        maxDate: `${seasonYear + 1}-04-20`,
        prevRoundBaseDate: r > 0 ? p2Dates[r - 1] : undefined,
        nextRoundBaseDate: p2Dates[r + 1],
        region: 'europe',
        allowFridayMonday: false,
        midweekDays: ['tue', 'wed'],
        fallbackTime: mIdx % 2 === 0 ? '15:00' : '17:30',
      });

      fixtures.push({
        id: `nzl_national_p2_r${r1}_m${mIdx}`,
        round: r1,
        competition: 'nzl_national',
        cupPhase: `Segunda Fase · ${r + 1}ª Rodada`,
        groupName: NEW_ZEALAND_SECOND_PHASE_GROUP,
        homeTeamId: homeSlot,
        awayTeamId: awaySlot,
        homeScore: null,
        awayScore: null,
        played: false,
        date: slot1.date,
        time: slot1.time,
      });

      const slot2 = assignVariedMatchDaySlot(d2, mIdx, r2, 31, `nzl_p2_${seasonYear}`, {
        minDate: `${seasonYear}-10-09`,
        maxDate: `${seasonYear + 1}-04-20`,
        prevRoundBaseDate: p2Dates[10 + r],
        nextRoundBaseDate: r < 10 ? p2Dates[12 + r] : undefined,
        region: 'europe',
        allowFridayMonday: false,
        midweekDays: ['tue', 'wed'],
        fallbackTime: mIdx % 2 === 0 ? '15:00' : '17:30',
      });

      fixtures.push({
        id: `nzl_national_p2_r${r2}_m${mIdx}`,
        round: r2,
        competition: 'nzl_national',
        cupPhase: `Segunda Fase · ${r + 12}ª Rodada`,
        groupName: NEW_ZEALAND_SECOND_PHASE_GROUP,
        homeTeamId: awaySlot,
        awayTeamId: homeSlot,
        homeScore: null,
        awayScore: null,
        played: false,
        date: slot2.date,
        time: slot2.time,
      });
    });
  }

  // 3) Fase Mata-Mata em Ida e Volta (Rodadas 32..37 — Top 8 da Segunda Fase)
  const pushTwoLegPlayoff = (
    baseId: string,
    leg1Round: number,
    leg2Round: number,
    cupPhase: string,
    groupName: string,
    leg1Date: string,
    leg2Date: string,
    lowSeed: string,
    highSeed: string,
    time1 = '15:00',
    time2 = '15:00'
  ) => {
    fixtures.push({
      id: `${baseId}_ida`,
      round: leg1Round,
      leg: 1,
      competition: 'nzl_national',
      cupPhase,
      groupName,
      homeTeamId: lowSeed,
      awayTeamId: highSeed,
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
      competition: 'nzl_national',
      cupPhase,
      groupName,
      homeTeamId: highSeed,
      awayTeamId: lowSeed,
      homeScore: null,
      awayScore: null,
      played: false,
      date: leg2Date,
      time: time2,
    });
  };

  // Quartas de Final: 1ºx8º, 4ºx5º, 2ºx7º, 3ºx6º (melhor campanha decide em casa na volta)
  const qfPairs: Array<[string, string]> = [
    ['TBD_NZL_P2_8', 'TBD_NZL_P2_1'],
    ['TBD_NZL_P2_5', 'TBD_NZL_P2_4'],
    ['TBD_NZL_P2_7', 'TBD_NZL_P2_2'],
    ['TBD_NZL_P2_6', 'TBD_NZL_P2_3'],
  ];
  qfPairs.forEach(([low, high], i) => {
    pushTwoLegPlayoff(
      `nzl_national_po_qf_m${i}`,
      32,
      33,
      'Quartas de Final',
      'Mata-Mata (Ida e Volta)',
      koDates[0],
      koDates[1],
      low,
      high,
      i % 2 === 0 ? '14:00' : '16:30',
      i % 2 === 0 ? '14:00' : '16:30'
    );
  });

  // Semifinais (Ida e Volta)
  for (let i = 0; i < 2; i++) {
    pushTwoLegPlayoff(
      `nzl_national_po_sf_m${i}`,
      34,
      35,
      'Semifinal',
      'Mata-Mata (Ida e Volta)',
      koDates[2],
      koDates[3],
      `TBD_NZL_QF_${i * 2 + 1}`,
      `TBD_NZL_QF_${i * 2}`,
      '15:00',
      '15:00'
    );
  }

  // Grande Final (Ida e Volta)
  pushTwoLegPlayoff(
    'nzl_national_po_final',
    36,
    37,
    'Grande Final',
    'Grande Final (Ida e Volta)',
    koDates[4],
    koDates[5],
    'TBD_NZL_SF_1',
    'TBD_NZL_SF_0',
    '15:00',
    '15:00'
  );

  const createRow = (club: Club, group: NewZealandGroup): Standing => ({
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
    ...gNorte.map((c) => createRow(c, 'Liga Norte')),
    ...gCentral.map((c) => createRow(c, 'Liga Central')),
    ...gSul.map((c) => createRow(c, 'Liga Sul')),
  ];

  return { fixtures, standings };
}

/**
 * Recomputes Phase 1 standings (for the 3 regional groups) and Phase 2 standings (12 qualifiers).
 */
export function computeNewZealandPhaseStandings(
  fixtures: Fixture[],
  allNzClubs: Club[]
): {
  phase1ByGroup: Record<NewZealandGroup, Standing[]>;
  phase2Standings: Standing[];
} {
  const mkRow = (teamId: string, group?: string): Standing => ({
    teamId,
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

  const p1Maps: Record<NewZealandGroup, Map<string, Standing>> = {
    'Liga Norte': new Map(),
    'Liga Central': new Map(),
    'Liga Sul': new Map(),
  };

  for (const club of allNzClubs) {
    const grp = NEW_ZEALAND_GROUP_BY_CLUB_ID[club.id];
    if (grp) {
      p1Maps[grp].set(club.id, mkRow(club.id, grp));
    }
  }

  const p2Map = new Map<string, Standing>();

  const applyMatch = (map: Map<string, Standing>, f: Fixture, groupLabel?: string) => {
    if (!f.played || f.homeScore === null || f.awayScore === null) return;
    if (f.homeTeamId.startsWith('TBD_') || f.awayTeamId.startsWith('TBD_')) return;
    if (!map.has(f.homeTeamId)) map.set(f.homeTeamId, mkRow(f.homeTeamId, groupLabel));
    if (!map.has(f.awayTeamId)) map.set(f.awayTeamId, mkRow(f.awayTeamId, groupLabel));

    const h = map.get(f.homeTeamId)!;
    const a = map.get(f.awayTeamId)!;
    h.played++;
    a.played++;
    h.goalsFor += f.homeScore;
    h.goalsAgainst += f.awayScore;
    h.goalDifference = h.goalsFor - h.goalsAgainst;
    a.goalsFor += f.awayScore;
    a.goalsAgainst += f.homeScore;
    a.goalDifference = a.goalsFor - a.goalsAgainst;

    if (f.homeScore > f.awayScore) {
      h.won++;
      h.points += 3;
      a.lost++;
      h.form = [...h.form, 'V' as const].slice(-5);
      a.form = [...a.form, 'D' as const].slice(-5);
    } else if (f.homeScore < f.awayScore) {
      a.won++;
      a.points += 3;
      h.lost++;
      a.form = [...a.form, 'V' as const].slice(-5);
      h.form = [...h.form, 'D' as const].slice(-5);
    } else {
      h.drawn++;
      a.drawn++;
      h.points += 1;
      a.points += 1;
      h.form = [...h.form, 'E' as const].slice(-5);
      a.form = [...a.form, 'E' as const].slice(-5);
    }
  };

  for (const f of fixtures) {
    if (isNewZealandPhase1Fixture(f)) {
      const grp =
        (f.groupName as NewZealandGroup) || NEW_ZEALAND_GROUP_BY_CLUB_ID[f.homeTeamId];
      if (grp && p1Maps[grp]) applyMatch(p1Maps[grp], f, grp);
    } else if (isNewZealandPhase2Fixture(f)) {
      if (!f.homeTeamId.startsWith('TBD_') && !p2Map.has(f.homeTeamId)) {
        p2Map.set(f.homeTeamId, mkRow(f.homeTeamId, NEW_ZEALAND_SECOND_PHASE_GROUP));
      }
      if (!f.awayTeamId.startsWith('TBD_') && !p2Map.has(f.awayTeamId)) {
        p2Map.set(f.awayTeamId, mkRow(f.awayTeamId, NEW_ZEALAND_SECOND_PHASE_GROUP));
      }
      applyMatch(p2Map, f, NEW_ZEALAND_SECOND_PHASE_GROUP);
    }
  }

  return {
    phase1ByGroup: {
      'Liga Norte': sortNewZealandStandings(Array.from(p1Maps['Liga Norte'].values())),
      'Liga Central': sortNewZealandStandings(Array.from(p1Maps['Liga Central'].values())),
      'Liga Sul': sortNewZealandStandings(Array.from(p1Maps['Liga Sul'].values())),
    },
    phase2Standings: sortNewZealandStandings(Array.from(p2Map.values())),
  };
}

/**
 * Syncs the New Zealand National League progression:
 * 1) Once Phase 1 (9 rounds, 3 groups of 10) is finished, fills the 12 Phase 2 slots
 *    with the top 4 from Liga Norte, top 4 from Liga Central, and top 4 from Liga Sul.
 * 2) Once Phase 2 (22 rounds, 12 teams) is finished, fills the 2-leg Quarterfinals
 *    with the top 8 teams (1v8, 4v5, 2v7, 3v6).
 * 3) Advances winners through 2-leg Semifinals and 2-leg Final.
 */
export function syncNewZealandLeagueBracket(
  fixtures: Fixture[],
  standings?: Standing[],
  clubs: Club[] = []
): Fixture[] {
  if (!fixtures || fixtures.length === 0) return fixtures;
  const hasPhase2 = fixtures.some((f) => f.id.startsWith('nzl_national_p2_'));
  if (!hasPhase2) return fixtures;

  const p1Games = fixtures.filter(isNewZealandPhase1Fixture);
  const p1Done = p1Games.length > 0 && p1Games.every((f) => f.played);
  if (!p1Done) return fixtures;

  const nzClubs =
    clubs.length > 0
      ? clubs.filter((c) => c.worldLeagueId === 'nzl_national' || c.id.startsWith('wl_nzl_'))
      : Array.from(
          new Set(
            p1Games.flatMap((f) => [f.homeTeamId, f.awayTeamId]).filter((id) => !id.startsWith('TBD_'))
          )
        ).map((id) => ({ id } as Club));

  const { phase1ByGroup, phase2Standings } = computeNewZealandPhaseStandings(fixtures, nzClubs);
  const clubMap = new Map<string, Club>(clubs.map((c) => [c.id, c]));

  const qualifiers: Record<string, string> = {};
  const topNorte = phase1ByGroup['Liga Norte'].slice(0, 4);
  const topCentral = phase1ByGroup['Liga Central'].slice(0, 4);
  const topSul = phase1ByGroup['Liga Sul'].slice(0, 4);

  if (topNorte.length < 4 || topCentral.length < 4 || topSul.length < 4) {
    return fixtures;
  }

  topNorte.forEach((s, i) => {
    qualifiers[`TBD_NZL_Q${i + 1}`] = s.teamId;
  });
  topCentral.forEach((s, i) => {
    qualifiers[`TBD_NZL_Q${i + 5}`] = s.teamId;
  });
  topSul.forEach((s, i) => {
    qualifiers[`TBD_NZL_Q${i + 9}`] = s.teamId;
  });

  const list = [...fixtures];
  const idxById = new Map<string, number>();
  list.forEach((f, idx) => idxById.set(f.id, idx));

  // Populate Phase 2 fixtures
  for (let i = 0; i < list.length; i++) {
    const f = list[i];
    if (!isNewZealandPhase2Fixture(f) || f.played) continue;
    const nextHome = qualifiers[f.homeTeamId] || f.homeTeamId;
    const nextAway = qualifiers[f.awayTeamId] || f.awayTeamId;
    if (nextHome !== f.homeTeamId || nextAway !== f.awayTeamId) {
      list[i] = {
        ...f,
        homeTeamId: nextHome,
        awayTeamId: nextAway,
        stadiumName: clubMap.get(nextHome)?.stadium.name || f.stadiumName,
      };
    }
  }

  // Check if Phase 2 is complete before populating Knockouts
  const p2Games = list.filter(isNewZealandPhase2Fixture);
  const p2Done = p2Games.length > 0 && p2Games.every((f) => f.played);
  if (!p2Done) return list;

  // Compute Phase 2 standings from updated list
  const { phase2Standings: p2Sorted } = computeNewZealandPhaseStandings(list, nzClubs);
  const effectiveP2 = p2Sorted.length >= 8 ? p2Sorted : phase2Standings;
  if (effectiveP2.length < 8) return list;

  const p2Rank = new Map<string, number>();
  effectiveP2.forEach((s, idx) => p2Rank.set(s.teamId, idx));

  const getFix = (id: string) => {
    const idx = idxById.get(id);
    return idx !== undefined ? list[idx] : undefined;
  };

  const setTwoLeg = (baseId: string, teamA: string, teamB: string) => {
    const rA = p2Rank.get(teamA) ?? 99;
    const rB = p2Rank.get(teamB) ?? 99;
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

  // Quarterfinals: 1v8, 4v5, 2v7, 3v6
  const top8 = effectiveP2.slice(0, 8).map((s) => s.teamId);
  setTwoLeg('nzl_national_po_qf_m0', top8[0], top8[7]);
  setTwoLeg('nzl_national_po_qf_m1', top8[3], top8[4]);
  setTwoLeg('nzl_national_po_qf_m2', top8[1], top8[6]);
  setTwoLeg('nzl_national_po_qf_m3', top8[2], top8[5]);

  // Semifinals
  const qfWinners = [0, 1, 2, 3].map((i) =>
    resolveNzTwoLegWinner(
      getFix(`nzl_national_po_qf_m${i}_ida`),
      getFix(`nzl_national_po_qf_m${i}_volta`)
    )
  );
  if (qfWinners[0] && qfWinners[1]) {
    setTwoLeg('nzl_national_po_sf_m0', qfWinners[0], qfWinners[1]);
  }
  if (qfWinners[2] && qfWinners[3]) {
    setTwoLeg('nzl_national_po_sf_m1', qfWinners[2], qfWinners[3]);
  }

  // Final (Ida e Volta)
  const sf0 = resolveNzTwoLegWinner(
    getFix('nzl_national_po_sf_m0_ida'),
    getFix('nzl_national_po_sf_m0_volta')
  );
  const sf1 = resolveNzTwoLegWinner(
    getFix('nzl_national_po_sf_m1_ida'),
    getFix('nzl_national_po_sf_m1_volta')
  );
  if (sf0 && sf1) {
    setTwoLeg('nzl_national_po_final', sf0, sf1);
  }

  void standings;
  return list;
}

export function resolveNewZealandChampionId(fixtures?: Fixture[]): string | undefined {
  if (!fixtures || fixtures.length === 0) return undefined;
  const fIda = fixtures.find((f) => f.id === 'nzl_national_po_final_ida');
  const fVolta = fixtures.find((f) => f.id === 'nzl_national_po_final_volta');
  return resolveNzTwoLegWinner(fIda, fVolta) || undefined;
}
