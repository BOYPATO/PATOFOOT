import type { Club, Fixture, Standing } from '../types/game';
import { assignVariedMatchDaySlot } from './calendarUtils';

export const CURRENT_ECUADOR_FORMAT_VERSION = 1;
export const CURRENT_ECUADOR_SEGUNDA_VERSION = 1;

// Rebaixados da LigaPro Serie A (2026 -> 2027)
const DEFAULT_ECUADOR_2027_RELEGATED_TO_TIER2 = new Set<string>(['dln', 'man_ec']);
// Promovidos da LigaPro Serie B para a Serie A (2026 -> 2027)
const DEFAULT_ECUADOR_2027_PROMOTED_TO_TIER1 = new Set<string>([
  'sa_equ2_atletico_rojiblanco',
  'sa_equ2_9_de_octubre',
]);

export function resolveDefaultEcuador2027Tier(
  club: Pick<Club, 'id' | 'country' | 'division' | 'ecuadorLeagueTier'>
): 1 | 2 | 3 {
  if (
    club.ecuadorLeagueTier === 1 ||
    club.ecuadorLeagueTier === 2 ||
    club.ecuadorLeagueTier === 3
  ) {
    return club.ecuadorLeagueTier;
  }
  if (DEFAULT_ECUADOR_2027_PROMOTED_TO_TIER1.has(club.id)) return 1;
  if (DEFAULT_ECUADOR_2027_RELEGATED_TO_TIER2.has(club.id)) return 2;
  if (club.id.startsWith('sa_equ2_')) return 2;
  return 1;
}

export function isEcuadorCopaLigaFixture(f: Fixture): boolean {
  return f.competition === 'liga_equ' && f.id.includes('_cdl_');
}

export function isEcuadorPlayoffFixture(f: Fixture): boolean {
  return (
    f.competition === 'liga_equ' &&
    (f.id.includes('_playin_') ||
      f.id.includes('_qf_') ||
      f.id.includes('_sf_') ||
      f.id.includes('_final_'))
  );
}

export function isEcuadorRelegationQuadFixture(f: Fixture): boolean {
  return f.competition === 'liga_equ' && f.id.includes('_quad_perm_');
}

export function isEcuadorNonRegularFixture(f: Fixture): boolean {
  return (
    isEcuadorCopaLigaFixture(f) ||
    isEcuadorPlayoffFixture(f) ||
    isEcuadorRelegationQuadFixture(f)
  );
}

export function isEcuadorRegularFixture(f: Fixture): boolean {
  return f.competition === 'liga_equ' && !isEcuadorNonRegularFixture(f);
}

export function isEcuadorFirstHalfFixture(f: Fixture): boolean {
  return isEcuadorRegularFixture(f) && f.round >= 1 && f.round <= 15;
}

export function isEcuadorSecondHalfFixture(f: Fixture): boolean {
  return isEcuadorRegularFixture(f) && f.round >= 16 && f.round <= 30;
}

// Critério LigaPro: Pontos -> Saldo de Gols -> Gols Marcados -> Vitórias
function sortEcuadorTable(table: Standing[]): Standing[] {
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
  return sortEcuadorTable(Array.from(map.values()).map((s) => ({ ...s, form: s.form.slice(-5) })));
}

export function computeEcuadorRegularStandings(
  fixtures: Fixture[] | undefined,
  clubIds: string[]
): Standing[] {
  const reg = (fixtures || []).filter(isEcuadorRegularFixture);
  return computeStandingsFromFixtures(clubIds, reg);
}

export function computeEcuadorSplitStandings(
  fixtures: Fixture[] | undefined,
  clubIds: string[],
  half: 'first' | 'second'
): Standing[] {
  const filtered = (fixtures || []).filter(
    half === 'first' ? isEcuadorFirstHalfFixture : isEcuadorSecondHalfFixture
  );
  return computeStandingsFromFixtures(clubIds, filtered);
}

export function computeEcuadorCopaLigaGroupStandings(
  fixtures: Fixture[] | undefined,
  group: 'A' | 'B' | 'C' | 'D'
): Standing[] {
  const grpFix = (fixtures || []).filter((f) =>
    f.id.includes(`_cdl_grp_${group.toLowerCase()}_`)
  );
  const ids = new Set<string>();
  grpFix.forEach((f) => {
    if (f.homeTeamId && !f.homeTeamId.startsWith('TBD')) ids.add(f.homeTeamId);
    if (f.awayTeamId && !f.awayTeamId.startsWith('TBD')) ids.add(f.awayTeamId);
  });
  return computeStandingsFromFixtures(Array.from(ids), grpFix);
}

/**
 * Quadrangular da Permanência (13º–16º): carrega integralmente os pontos e gols da fase regular (30 rodadas)
 */
export function computeEcuadorQuadrangularStandings(
  fixtures: Fixture[] | undefined,
  baseRegularTable: Standing[] | undefined
): Standing[] {
  const list = fixtures || [];
  const quadFix = list.filter(isEcuadorRelegationQuadFixture);
  const ids = new Set<string>();
  quadFix.forEach((f) => {
    if (f.homeTeamId && !f.homeTeamId.startsWith('TBD')) ids.add(f.homeTeamId);
    if (f.awayTeamId && !f.awayTeamId.startsWith('TBD')) ids.add(f.awayTeamId);
  });
  if (ids.size === 0 && baseRegularTable && baseRegularTable.length >= 16) {
    baseRegularTable.slice(12, 16).forEach((s) => ids.add(s.teamId));
  }
  const seedMap = new Map<string, Standing>();
  for (const s of baseRegularTable || []) {
    if (ids.has(s.teamId)) seedMap.set(s.teamId, s);
  }
  return computeStandingsFromFixtures(Array.from(ids), quadFix, seedMap);
}

function getSingleLegWinnerWithAdvantage(f?: Fixture): string | null {
  if (!f?.played || f.homeScore === null || f.awayScore === null) return null;
  if (!f.homeTeamId || !f.awayTeamId || f.homeTeamId.startsWith('TBD') || f.awayTeamId.startsWith('TBD')) {
    return null;
  }
  if (f.homeScore > f.awayScore) return f.homeTeamId;
  if (f.awayScore > f.homeScore) return f.awayTeamId;
  // Empate no tempo normal: vantagem esportiva do mandante (melhor campanha), sem pênaltis
  return f.homeTeamId;
}

function getTwoLegWinner(
  leg1?: Fixture,
  leg2?: Fixture,
  advantageTeamId?: string | null
): string | null {
  if (!leg1?.played || !leg2?.played) return null;
  const teamA = leg1.homeTeamId;
  const teamB = leg1.awayTeamId;
  if (!teamA || !teamB || teamA.startsWith('TBD') || teamB.startsWith('TBD')) return null;
  const goalsA = (leg1.homeScore ?? 0) + (leg2.awayScore ?? 0);
  const goalsB = (leg1.awayScore ?? 0) + (leg2.homeScore ?? 0);
  if (goalsA > goalsB) return teamA;
  if (goalsB > goalsA) return teamB;
  if (advantageTeamId && (advantageTeamId === teamA || advantageTeamId === teamB)) {
    return advantageTeamId;
  }
  if (leg2.penaltiesHome !== undefined && leg2.penaltiesAway !== undefined) {
    if (leg2.penaltiesHome > leg2.penaltiesAway) return leg2.homeTeamId;
    if (leg2.penaltiesAway > leg2.penaltiesHome) return leg2.awayTeamId;
  }
  return leg2.homeTeamId;
}

function buildDateSequence(year: number, monthDays: Array<[number, number]>): string[] {
  return monthDays.map(
    ([m, d]) => `${year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
  );
}

/**
 * Monta os 4 grupos de 4 da Copa de la Liga preservando clássicos fixos:
 * - Grupo A: LDU Quito × Universidad Católica (quando presentes)
 * - Grupo B: Independiente del Valle × Aucas (quando presentes)
 * - Grupo C: Barcelona SC × Emelec (quando presentes)
 */
function buildCopaLigaGroups(clubs: Club[]): Record<'A' | 'B' | 'C' | 'D', string[]> {
  const groups: Record<'A' | 'B' | 'C' | 'D', string[]> = { A: [], B: [], C: [], D: [] };
  const available = new Set(clubs.map((c) => c.id));
  const used = new Set<string>();
  const add = (g: 'A' | 'B' | 'C' | 'D', id: string) => {
    if (available.has(id) && !used.has(id) && groups[g].length < 4) {
      groups[g].push(id);
      used.add(id);
    }
  };

  add('A', 'ldu');
  add('A', 'uca_eq');
  add('B', 'idv');
  add('B', 'auc');
  add('C', 'bsc');
  add('C', 'eme');

  const remaining = [...clubs]
    .filter((c) => !used.has(c.id))
    .sort((a, b) => (b.reputation ?? 60) - (a.reputation ?? 60));

  const order: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];
  let idx = 0;
  for (const c of remaining) {
    let attempts = 0;
    while (groups[order[idx % 4]].length >= 4 && attempts < 8) {
      idx++;
      attempts++;
    }
    add(order[idx % 4], c.id);
    idx++;
  }
  return groups;
}

/**
 * Gera o calendário completo da LigaPro Serie A 2027+ (16 clubes):
 * - R1–15 (Jan–Abr): 1ª metade da fase regular
 * - Copa de la Liga (Mai–Jun): 4 grupos de 4 (turno e returno) + Quartas, Semis e Final ida/volta
 * - R16–30 (Jul–Out): 2ª metade da fase regular (returno invertido)
 * - Play-In (R31): 5º×12º, 6º×11º, 7º×10º, 8º×9º (jogo único, empate = melhor campanha)
 * - Quartas (R32–33): 1º–4º entram direto (ida/volta, empate agregado = melhor campanha)
 * - Semis (R34–35) & Final (R36–37): ida/volta, empate agregado = pênaltis
 * - Quadrangular da Permanência (R38–43): 13º–16º carregando pontos e gols (2 caem)
 */
export function generateEcuadorLigaSchedule(
  leagueClubs: Club[],
  seasonYear: number = 2027
): Fixture[] {
  const teams = leagueClubs.length % 2 === 0 ? leagueClubs : leagueClubs.slice(0, leagueClubs.length - 1);
  const count = teams.length;
  if (count < 2) return [];
  const halfRounds = count - 1; // 15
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

  const fixtures: Fixture[] = [];

  // R1–15: Fim de janeiro a abril
  const firstHalfDates = buildDateSequence(seasonYear, [
    [1, seasonYear === 2027 ? 29 : 24], [seasonYear === 2027 ? 2 : 1, seasonYear === 2027 ? 5 : 31],
    [2, seasonYear === 2027 ? 12 : 7], [2, seasonYear === 2027 ? 19 : 14],
    [2, seasonYear === 2027 ? 24 : 21], [2, 28],
    [3, 7], [3, 14], [3, 21], [3, 28],
    [4, 4], [4, 11], [4, 15], [4, 19], [4, 25],
  ]);

  // R16–30: Julho a outubro
  const secondHalfDates = buildDateSequence(seasonYear, [
    [7, 11], [7, 18], [7, 25], [8, 1], [8, 8], [8, 15], [8, 22], [8, 29],
    [9, 5], [9, 12], [9, 19], [9, 26],
    [10, 3], [10, 10], [10, 18],
  ]);

  const openingDates2027 = ['2027-01-29', '2027-01-30', '2027-01-31'];
  for (let r = 0; r < halfRounds; r++) {
    const baseDate = firstHalfDates[r] || `${seasonYear}-04-25`;
    firstHalfRounds[r].forEach(([a, b], m) => {
      const slot = assignVariedMatchDaySlot(baseDate, m, r + 1, 45, `liga_equ_h1_${seasonYear}`, {
        minDate: seasonYear === 2027 ? '2027-01-29' : `${seasonYear}-01-20`,
        maxDate: `${seasonYear}-04-28`,
        prevRoundBaseDate: r > 0 ? firstHalfDates[r - 1] : undefined,
        nextRoundBaseDate: r < halfRounds - 1 ? firstHalfDates[r + 1] : undefined,
        region: 'south_america',
        fallbackTime: m % 2 === 0 ? '16:30' : '19:00',
      });
      const matchDate =
        seasonYear === 2027 && r === 0
          ? openingDates2027[m % openingDates2027.length]
          : slot.date;
      fixtures.push({
        id: `liga_equ_${seasonYear}_r${r + 1}_m${m}`,
        round: r + 1,
        competition: 'liga_equ',
        groupName: 'Fase Regular • 1ª Metade',
        homeTeamId: a,
        awayTeamId: b,
        homeScore: null,
        awayScore: null,
        played: false,
        date: matchDate,
        time: slot.time,
        stadiumName: clubMap.get(a)?.stadium?.name || 'Estádio a definir',
      });
    });
  }

  // === COPA DE LA LIGA (Maio e Junho — torneio independente, NÃO soma pontos na Serie A) ===
  const cdlGroups = buildCopaLigaGroups(teams);
  const cdlGrpDates = buildDateSequence(seasonYear, [
    [5, 3], [5, 10], [5, 17], [5, 24], [5, 30], [6, 3],
  ]);
  const cdlGrpSchedule: Array<[number, number]>[] = [
    [[0, 3], [1, 2]],
    [[3, 1], [2, 0]],
    [[0, 1], [2, 3]],
    [[1, 0], [3, 2]],
    [[1, 3], [0, 2]],
    [[3, 0], [2, 1]],
  ];
  (['A', 'B', 'C', 'D'] as const).forEach((grp) => {
    const members = cdlGroups[grp];
    if (members.length < 4) return;
    cdlGrpSchedule.forEach((pairs, ri) => {
      pairs.forEach(([hi, ai], mi) => {
        const homeId = members[hi];
        const awayId = members[ai];
        fixtures.push({
          id: `liga_equ_${seasonYear}_cdl_grp_${grp.toLowerCase()}_r${ri + 1}_m${mi}`,
          round: 44 + ri,
          competition: 'liga_equ',
          cupPhase: `Copa de la Liga • Grupo ${grp} (R${ri + 1})`,
          groupName: `Copa de la Liga - Grupo ${grp}`,
          homeTeamId: homeId,
          awayTeamId: awayId,
          homeScore: null,
          awayScore: null,
          played: false,
          date: cdlGrpDates[ri],
          time: mi === 0 ? '17:00' : '19:30',
          stadiumName: clubMap.get(homeId)?.stadium?.name || 'Estádio a definir',
        });
      });
    });
  });

  // Copa de la Liga — Quartas, Semis e Final (ida e volta, Junho)
  for (let m = 0; m < 4; m++) {
    fixtures.push(
      {
        id: `liga_equ_${seasonYear}_cdl_qf_m${m}_ida`,
        round: 50,
        competition: 'liga_equ',
        cupPhase: 'Copa de la Liga • Quartas (Ida)',
        groupName: 'Copa de la Liga - Mata-Mata',
        leg: 1,
        homeTeamId: `TBD_ECU_CDL_QF${m + 1}_H`,
        awayTeamId: `TBD_ECU_CDL_QF${m + 1}_A`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-06-08`,
        time: m % 2 === 0 ? '17:30' : '20:00',
        stadiumName: 'Estádio a definir',
      },
      {
        id: `liga_equ_${seasonYear}_cdl_qf_m${m}_volta`,
        round: 51,
        competition: 'liga_equ',
        cupPhase: 'Copa de la Liga • Quartas (Volta)',
        groupName: 'Copa de la Liga - Mata-Mata',
        leg: 2,
        homeTeamId: `TBD_ECU_CDL_QF${m + 1}_A`,
        awayTeamId: `TBD_ECU_CDL_QF${m + 1}_H`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-06-12`,
        time: m % 2 === 0 ? '17:30' : '20:00',
        stadiumName: 'Estádio a definir',
      }
    );
  }
  for (let m = 0; m < 2; m++) {
    fixtures.push(
      {
        id: `liga_equ_${seasonYear}_cdl_sf_m${m}_ida`,
        round: 52,
        competition: 'liga_equ',
        cupPhase: 'Copa de la Liga • Semifinal (Ida)',
        groupName: 'Copa de la Liga - Mata-Mata',
        leg: 1,
        homeTeamId: `TBD_ECU_CDL_SF${m + 1}_H`,
        awayTeamId: `TBD_ECU_CDL_SF${m + 1}_A`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-06-17`,
        time: '19:30',
        stadiumName: 'Estádio a definir',
      },
      {
        id: `liga_equ_${seasonYear}_cdl_sf_m${m}_volta`,
        round: 53,
        competition: 'liga_equ',
        cupPhase: 'Copa de la Liga • Semifinal (Volta)',
        groupName: 'Copa de la Liga - Mata-Mata',
        leg: 2,
        homeTeamId: `TBD_ECU_CDL_SF${m + 1}_A`,
        awayTeamId: `TBD_ECU_CDL_SF${m + 1}_H`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-06-21`,
        time: '19:30',
        stadiumName: 'Estádio a definir',
      }
    );
  }
  fixtures.push(
    {
      id: `liga_equ_${seasonYear}_cdl_final_ida`,
      round: 54,
      competition: 'liga_equ',
      cupPhase: 'Copa de la Liga • Final (Ida)',
      groupName: 'Copa de la Liga - Final',
      leg: 1,
      homeTeamId: 'TBD_ECU_CDL_FIN_H',
      awayTeamId: 'TBD_ECU_CDL_FIN_A',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-06-25`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
    },
    {
      id: `liga_equ_${seasonYear}_cdl_final_volta`,
      round: 55,
      competition: 'liga_equ',
      cupPhase: 'Copa de la Liga • Final (Volta)',
      groupName: 'Copa de la Liga - Final',
      leg: 2,
      homeTeamId: 'TBD_ECU_CDL_FIN_A',
      awayTeamId: 'TBD_ECU_CDL_FIN_H',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-06-29`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
    }
  );

  // R16–30: Julho a outubro (returno invertido)
  for (let r = 0; r < halfRounds; r++) {
    const actualRound = halfRounds + r + 1;
    const baseDate = secondHalfDates[r] || `${seasonYear}-10-18`;
    firstHalfRounds[r].forEach(([a, b], m) => {
      const slot = assignVariedMatchDaySlot(
        baseDate,
        m,
        actualRound,
        45,
        `liga_equ_h2_${seasonYear}`,
        {
          minDate: `${seasonYear}-07-08`,
          maxDate: `${seasonYear}-10-22`,
          prevRoundBaseDate: r > 0 ? secondHalfDates[r - 1] : undefined,
          nextRoundBaseDate: r < halfRounds - 1 ? secondHalfDates[r + 1] : undefined,
          region: 'south_america',
          fallbackTime: m % 2 === 0 ? '16:30' : '19:00',
        }
      );
      fixtures.push({
        id: `liga_equ_${seasonYear}_r${actualRound}_m${m}`,
        round: actualRound,
        competition: 'liga_equ',
        groupName: 'Fase Regular • 2ª Metade',
        homeTeamId: b,
        awayTeamId: a,
        homeScore: null,
        awayScore: null,
        played: false,
        date: slot.date,
        time: slot.time,
        stadiumName: clubMap.get(b)?.stadium?.name || 'Estádio a definir',
      });
    });
  }

  // === PLAY-IN (R31, jogo único: 5º×12º, 6º×11º, 7º×10º, 8º×9º) ===
  for (let m = 0; m < 4; m++) {
    fixtures.push({
      id: `liga_equ_${seasonYear}_playin_m${m}`,
      round: 31,
      competition: 'liga_equ',
      cupPhase: 'Play-In (Jogo Único • Empate = Melhor Campanha)',
      groupName: 'Playoffs LigaPro',
      homeTeamId: `TBD_ECU_PI_${m + 1}_H`,
      awayTeamId: `TBD_ECU_PI_${m + 1}_A`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: seasonYear === 2027 ? '2027-11-07' : `${seasonYear}-10-26`,
      time: m % 2 === 0 ? '17:30' : '20:00',
      stadiumName: 'Estádio a definir',
    });
  }

  // === QUARTAS DE FINAL (R32–33, ida/volta, empate agregado = vantagem do melhor) ===
  for (let m = 0; m < 4; m++) {
    fixtures.push(
      {
        id: `liga_equ_${seasonYear}_qf_m${m}_ida`,
        round: 32,
        competition: 'liga_equ',
        cupPhase: 'Quartas de Final (Ida)',
        groupName: 'Playoffs LigaPro',
        leg: 1,
        homeTeamId: `TBD_ECU_QF_${m + 1}_H`,
        awayTeamId: `TBD_ECU_QF_${m + 1}_A`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: seasonYear === 2027 ? '2027-11-14' : `${seasonYear}-11-01`,
        time: m % 2 === 0 ? '17:30' : '20:00',
        stadiumName: 'Estádio a definir',
      },
      {
        id: `liga_equ_${seasonYear}_qf_m${m}_volta`,
        round: 33,
        competition: 'liga_equ',
        cupPhase: 'Quartas de Final (Volta • Empate = Melhor Campanha)',
        groupName: 'Playoffs LigaPro',
        leg: 2,
        homeTeamId: `TBD_ECU_QF_${m + 1}_A`,
        awayTeamId: `TBD_ECU_QF_${m + 1}_H`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: seasonYear === 2027 ? '2027-11-21' : `${seasonYear}-11-08`,
        time: m % 2 === 0 ? '17:30' : '20:00',
        stadiumName: 'Estádio a definir',
      }
    );
  }

  // === SEMIFINAIS (R34–35, ida/volta, pênaltis) ===
  for (let m = 0; m < 2; m++) {
    fixtures.push(
      {
        id: `liga_equ_${seasonYear}_sf_m${m}_ida`,
        round: 34,
        competition: 'liga_equ',
        cupPhase: 'Semifinal (Ida)',
        groupName: 'Playoffs LigaPro',
        leg: 1,
        homeTeamId: `TBD_ECU_SF_${m + 1}_H`,
        awayTeamId: `TBD_ECU_SF_${m + 1}_A`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: seasonYear === 2027 ? '2027-11-28' : `${seasonYear}-11-15`,
        time: '19:30',
        stadiumName: 'Estádio a definir',
      },
      {
        id: `liga_equ_${seasonYear}_sf_m${m}_volta`,
        round: 35,
        competition: 'liga_equ',
        cupPhase: 'Semifinal (Volta)',
        groupName: 'Playoffs LigaPro',
        leg: 2,
        homeTeamId: `TBD_ECU_SF_${m + 1}_A`,
        awayTeamId: `TBD_ECU_SF_${m + 1}_H`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: seasonYear === 2027 ? '2027-12-05' : `${seasonYear}-11-22`,
        time: '19:30',
        stadiumName: 'Estádio a definir',
      }
    );
  }

  // === FINAL LIGAPRO (R36–37, ida/volta, pênaltis) ===
  fixtures.push(
    {
      id: `liga_equ_${seasonYear}_final_ida`,
      round: 36,
      competition: 'liga_equ',
      cupPhase: 'Final LigaPro (Ida)',
      groupName: 'Final LigaPro',
      leg: 1,
      homeTeamId: 'TBD_ECU_FIN_H',
      awayTeamId: 'TBD_ECU_FIN_A',
      homeScore: null,
      awayScore: null,
      played: false,
      date: seasonYear === 2027 ? '2027-12-12' : `${seasonYear}-11-29`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
    },
    {
      id: `liga_equ_${seasonYear}_final_volta`,
      round: 37,
      competition: 'liga_equ',
      cupPhase: 'Final LigaPro (Volta)',
      groupName: 'Final LigaPro',
      leg: 2,
      homeTeamId: 'TBD_ECU_FIN_A',
      awayTeamId: 'TBD_ECU_FIN_H',
      homeScore: null,
      awayScore: null,
      played: false,
      date: seasonYear === 2027 ? '2027-12-19' : `${seasonYear}-12-06`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
    }
  );

  // === QUADRANGULAR DA PERMANÊNCIA (R38–43, 13º–16º, carregando pontos e gols) ===
  const quadDates = buildDateSequence(
    seasonYear,
    seasonYear === 2027
      ? [[11, 7], [11, 14], [11, 21], [11, 28], [12, 5], [12, 12]]
      : [[10, 29], [11, 5], [11, 12], [11, 19], [11, 26], [12, 3]]
  );
  cdlGrpSchedule.forEach((pairs, qi) => {
    pairs.forEach(([hi, ai], mi) => {
      fixtures.push({
        id: `liga_equ_${seasonYear}_quad_perm_r${qi + 1}_m${mi}`,
        round: 38 + qi,
        competition: 'liga_equ',
        cupPhase: `Quadrangular da Permanência (R${qi + 1})`,
        groupName: 'Quadrangular da Permanência',
        homeTeamId: `TBD_ECU_QP_${hi + 1}`,
        awayTeamId: `TBD_ECU_QP_${ai + 1}`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: quadDates[qi],
        time: mi === 0 ? '16:00' : '18:30',
        stadiumName: 'Estádio a definir',
      });
    });
  });

  return fixtures;
}

export function syncEcuadorPlayoffBrackets(
  fixtures: Fixture[],
  table: Standing[],
  clubs: Club[]
): Fixture[] {
  if (!fixtures.length) return fixtures;
  const clubMap = new Map(clubs.map((c) => [c.id, c]));
  const updated = fixtures.map((f) => ({ ...f }));
  const allTeamIds = Array.from(
    new Set([
      ...table.map((s) => s.teamId),
      ...updated
        .filter(isEcuadorRegularFixture)
        .flatMap((f) => [f.homeTeamId, f.awayTeamId])
        .filter((id) => id && !id.startsWith('TBD')),
    ])
  );

  const assignFixtureTeams = (f: Fixture | undefined, h: string, a: string) => {
    if (!f || f.played) return;
    if (f.homeTeamId !== h || f.awayTeamId !== a) {
      f.homeTeamId = h;
      f.awayTeamId = a;
      f.stadiumName = clubMap.get(h)?.stadium?.name || f.stadiumName;
    }
  };

  // 1) Sync Copa de la Liga (grupos -> quartas -> semis -> final)
  const cdlGroups: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];
  const allCdlGrpPlayed = cdlGroups.every((g) => {
    const gf = updated.filter((f) => f.id.includes(`_cdl_grp_${g.toLowerCase()}_`));
    return gf.length > 0 && gf.every((f) => f.played);
  });
  if (allCdlGrpPlayed) {
    const grpTables = cdlGroups.map((g) => computeEcuadorCopaLigaGroupStandings(updated, g));
    const qfPairs: Array<[string, string]> = [
      [grpTables[0][0]?.teamId, grpTables[1][1]?.teamId],
      [grpTables[1][0]?.teamId, grpTables[0][1]?.teamId],
      [grpTables[2][0]?.teamId, grpTables[3][1]?.teamId],
      [grpTables[3][0]?.teamId, grpTables[2][1]?.teamId],
    ];
    qfPairs.forEach(([groupWin, runnerUp], i) => {
      if (!groupWin || !runnerUp) return;
      assignFixtureTeams(updated.find((f) => f.id.endsWith(`_cdl_qf_m${i}_ida`)), runnerUp, groupWin);
      assignFixtureTeams(updated.find((f) => f.id.endsWith(`_cdl_qf_m${i}_volta`)), groupWin, runnerUp);
    });

    const cdlQfW = [0, 1, 2, 3].map((i) =>
      getTwoLegWinner(
        updated.find((f) => f.id.endsWith(`_cdl_qf_m${i}_ida`)),
        updated.find((f) => f.id.endsWith(`_cdl_qf_m${i}_volta`))
      )
    );
    if (cdlQfW[0] && cdlQfW[2]) {
      assignFixtureTeams(updated.find((f) => f.id.endsWith('_cdl_sf_m0_ida')), cdlQfW[2], cdlQfW[0]);
      assignFixtureTeams(updated.find((f) => f.id.endsWith('_cdl_sf_m0_volta')), cdlQfW[0], cdlQfW[2]);
    }
    if (cdlQfW[1] && cdlQfW[3]) {
      assignFixtureTeams(updated.find((f) => f.id.endsWith('_cdl_sf_m1_ida')), cdlQfW[3], cdlQfW[1]);
      assignFixtureTeams(updated.find((f) => f.id.endsWith('_cdl_sf_m1_volta')), cdlQfW[1], cdlQfW[3]);
    }
    const cdlSf0 = getTwoLegWinner(
      updated.find((f) => f.id.endsWith('_cdl_sf_m0_ida')),
      updated.find((f) => f.id.endsWith('_cdl_sf_m0_volta'))
    );
    const cdlSf1 = getTwoLegWinner(
      updated.find((f) => f.id.endsWith('_cdl_sf_m1_ida')),
      updated.find((f) => f.id.endsWith('_cdl_sf_m1_volta'))
    );
    if (cdlSf0 && cdlSf1) {
      assignFixtureTeams(updated.find((f) => f.id.endsWith('_cdl_final_ida')), cdlSf1, cdlSf0);
      assignFixtureTeams(updated.find((f) => f.id.endsWith('_cdl_final_volta')), cdlSf0, cdlSf1);
    }
  }

  // 2) Sync Serie A Playoffs & Quadrangular da Permanência (após 30 rodadas completas)
  const regFix = updated.filter(isEcuadorRegularFixture);
  if (regFix.length === 0 || !regFix.every((f) => f.played)) {
    return updated;
  }

  const regTable = computeEcuadorRegularStandings(updated, allTeamIds);
  if (regTable.length < 16) return updated;
  const rankMap = new Map(regTable.map((s, i) => [s.teamId, i + 1]));

  // Quadrangular da Permanência (13º–16º)
  const bottom4 = regTable.slice(12, 16).map((s) => s.teamId);
  for (const f of updated) {
    if (f.id.includes('_quad_perm_') && !f.played) {
      const mH = f.homeTeamId.match(/^TBD_ECU_QP_([1-4])$/);
      const mA = f.awayTeamId.match(/^TBD_ECU_QP_([1-4])$/);
      const nextH = mH ? bottom4[Number(mH[1]) - 1] : f.homeTeamId;
      const nextA = mA ? bottom4[Number(mA[1]) - 1] : f.awayTeamId;
      assignFixtureTeams(f, nextH, nextA);
    }
  }

  // Play-In (5º×12º, 6º×11º, 7º×10º, 8º×9º)
  const playInPairs: Array<[string, string]> = [
    [regTable[4].teamId, regTable[11].teamId],
    [regTable[5].teamId, regTable[10].teamId],
    [regTable[6].teamId, regTable[9].teamId],
    [regTable[7].teamId, regTable[8].teamId],
  ];
  playInPairs.forEach(([better, lower], i) => {
    assignFixtureTeams(updated.find((f) => f.id.endsWith(`_playin_m${i}`)), better, lower);
  });

  // Quartas (Top 4 + 4 vencedores do Play-In reordenados 1–8 pela tabela geral)
  const piWinners = [0, 1, 2, 3].map((i) =>
    getSingleLegWinnerWithAdvantage(updated.find((f) => f.id.endsWith(`_playin_m${i}`)))
  );
  if (piWinners.every(Boolean)) {
    const seeded8 = [
      regTable[0].teamId,
      regTable[1].teamId,
      regTable[2].teamId,
      regTable[3].teamId,
      ...(piWinners as string[]),
    ].sort((a, b) => (rankMap.get(a) ?? 99) - (rankMap.get(b) ?? 99));

    const qfPairs: Array<[string, string]> = [
      [seeded8[0], seeded8[7]],
      [seeded8[1], seeded8[6]],
      [seeded8[2], seeded8[5]],
      [seeded8[3], seeded8[4]],
    ];
    qfPairs.forEach(([better, lower], i) => {
      assignFixtureTeams(updated.find((f) => f.id.endsWith(`_qf_m${i}_ida`)), lower, better);
      assignFixtureTeams(updated.find((f) => f.id.endsWith(`_qf_m${i}_volta`)), better, lower);
    });

    const qfWinners = qfPairs.map(([better], i) =>
      getTwoLegWinner(
        updated.find((f) => f.id.endsWith(`_qf_m${i}_ida`)),
        updated.find((f) => f.id.endsWith(`_qf_m${i}_volta`)),
        better
      )
    );
    if (qfWinners.every(Boolean)) {
      const assignPair = (idaId: string, voltaId: string, a: string, b: string) => {
        const [low, high] = (rankMap.get(a) ?? 99) <= (rankMap.get(b) ?? 99) ? [b, a] : [a, b];
        assignFixtureTeams(updated.find((f) => f.id.endsWith(idaId)), low, high);
        assignFixtureTeams(updated.find((f) => f.id.endsWith(voltaId)), high, low);
      };
      // Semis: (1×8 vs 4×5) e (2×7 vs 3×6)
      assignPair('_sf_m0_ida', '_sf_m0_volta', qfWinners[0]!, qfWinners[3]!);
      assignPair('_sf_m1_ida', '_sf_m1_volta', qfWinners[1]!, qfWinners[2]!);

      const sf0 = getTwoLegWinner(
        updated.find((f) => f.id.endsWith('_sf_m0_ida')),
        updated.find((f) => f.id.endsWith('_sf_m0_volta'))
      );
      const sf1 = getTwoLegWinner(
        updated.find((f) => f.id.endsWith('_sf_m1_ida')),
        updated.find((f) => f.id.endsWith('_sf_m1_volta'))
      );
      if (sf0 && sf1) {
        assignPair('_final_ida', '_final_volta', sf0, sf1);
      }
    }
  }

  return updated;
}

export function resolveEcuadorSeasonOutcome(
  fixtures: Fixture[] | undefined,
  baseRegularTable: Standing[] | undefined
): {
  ligaChampId: string | null;
  ligaRunnerUpId: string | null;
  regularSeasonLeaderId: string | null;
  copaLigaChampId: string | null;
  copaLigaRunnerUpId: string | null;
  relegatedIds: string[];
} {
  const list = fixtures || [];
  const allTeamIds = Array.from(
    new Set([
      ...(baseRegularTable || []).map((s) => s.teamId),
      ...list
        .filter(isEcuadorRegularFixture)
        .flatMap((f) => [f.homeTeamId, f.awayTeamId])
        .filter((id) => id && !id.startsWith('TBD')),
    ])
  );
  const regTable =
    list.some(isEcuadorRegularFixture)
      ? computeEcuadorRegularStandings(list, allTeamIds)
      : sortEcuadorTable(baseRegularTable || []);

  const finIda = list.find((f) => f.id.endsWith('_final_ida') && !f.id.includes('_cdl_'));
  const finVolta = list.find((f) => f.id.endsWith('_final_volta') && !f.id.includes('_cdl_'));
  const ligaChamp = getTwoLegWinner(finIda, finVolta);
  const ligaRunner =
    ligaChamp && finVolta
      ? finVolta.homeTeamId === ligaChamp
        ? finVolta.awayTeamId
        : finVolta.homeTeamId
      : null;

  const cdlIda = list.find((f) => f.id.endsWith('_cdl_final_ida'));
  const cdlVolta = list.find((f) => f.id.endsWith('_cdl_final_volta'));
  const cdlChamp = getTwoLegWinner(cdlIda, cdlVolta);
  const cdlRunner =
    cdlChamp && cdlVolta
      ? cdlVolta.homeTeamId === cdlChamp
        ? cdlVolta.awayTeamId
        : cdlVolta.homeTeamId
      : null;

  const quadTable = computeEcuadorQuadrangularStandings(list, regTable);
  const relegatedIds =
    quadTable.length >= 4
      ? quadTable.slice(-2).map((s) => s.teamId)
      : regTable.slice(-2).map((s) => s.teamId);

  return {
    ligaChampId: ligaChamp || regTable[0]?.teamId || null,
    ligaRunnerUpId: ligaRunner || regTable[1]?.teamId || null,
    regularSeasonLeaderId: regTable[0]?.teamId || null,
    copaLigaChampId: cdlChamp || null,
    copaLigaRunnerUpId: cdlRunner || null,
    relegatedIds,
  };
}

export function ensureEcuadorLigaFixtures(
  existingFixtures: Fixture[] | undefined,
  leagueClubs: Club[],
  seasonYear: number = 2027
): Fixture[] {
  const list = existingFixtures || [];
  const hasCdl = list.some(isEcuadorCopaLigaFixture);
  const hasPlayIn = list.some((f) => f.id.includes('_playin_'));
  const hasQuadPerm = list.some(isEcuadorRelegationQuadFixture);
  const regCount = list.filter(isEcuadorRegularFixture).length;
  if (regCount >= 240 && hasCdl && hasPlayIn && hasQuadPerm) return list;
  return generateEcuadorLigaSchedule(leagueClubs, seasonYear);
}
