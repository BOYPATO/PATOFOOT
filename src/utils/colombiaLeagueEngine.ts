import type { Club, Fixture, Standing } from '../types/game';
import { assignVariedMatchDaySlot, getRoundDate, getSeasonStartDate } from './calendarUtils';

export const CURRENT_COLOMBIA_FORMAT_VERSION = 1;
export const CURRENT_COLOMBIA_SEGUNDA_VERSION = 1;

export type ColombiaPromediosHistory = Record<
  string,
  Array<{ seasonYear: number; points: number; played: number }>
>;

// Rebaixados da Liga BetPlay (2026 -> 2027)
const DEFAULT_COLOMBIA_2027_RELEGATED_TO_TIER2 = new Set<string>(['col_jag', 'chi_co']);
// Promovidos da Primera B para a Liga BetPlay (2026 -> 2027)
const DEFAULT_COLOMBIA_2027_PROMOTED_TO_TIER1 = new Set<string>([
  'sa_col2_quindio',
  'sa_col2_real_cartagena',
]);

export function resolveDefaultColombia2027Tier(
  club: Pick<Club, 'id' | 'country' | 'division' | 'colombiaLeagueTier'>
): 1 | 2 {
  if (club.colombiaLeagueTier === 1 || club.colombiaLeagueTier === 2) {
    return club.colombiaLeagueTier;
  }
  if (DEFAULT_COLOMBIA_2027_PROMOTED_TO_TIER1.has(club.id)) return 1;
  if (DEFAULT_COLOMBIA_2027_RELEGATED_TO_TIER2.has(club.id)) return 2;
  if (club.id.startsWith('sa_col2_')) return 2;
  return 1;
}

export function isColombiaPlayoffFixture(f: Fixture): boolean {
  return f.competition === 'liga_col' && (f.id.includes('_quad_') || f.id.includes('_final_'));
}

export function isColombiaRegularFixture(f: Fixture): boolean {
  return f.competition === 'liga_col' && !isColombiaPlayoffFixture(f);
}

export function isColombiaAperturaRegularFixture(f: Fixture): boolean {
  return isColombiaRegularFixture(f) && f.round >= 1 && f.round <= 19;
}

export function isColombiaFinalizacionRegularFixture(f: Fixture): boolean {
  return isColombiaRegularFixture(f) && f.round >= 28 && f.round <= 46;
}

function sortTable(table: Standing[]): Standing[] {
  return [...table].sort(
    (a, b) =>
      b.points - a.points ||
      b.goalDifference - a.goalDifference ||
      b.won - a.won ||
      b.goalsFor - a.goalsFor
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
  return sortTable(Array.from(map.values()).map((s) => ({ ...s, form: s.form.slice(-5) })));
}

/**
 * Reclasificación oficial DIMAYOR: soma TODOS os jogos da Liga BetPlay no ano
 * (Fase Regular + Quadrangulares + Finais dos dois semestres).
 */
export function computeColombiaReclasificacion(
  fixtures: Fixture[] | undefined,
  baseStandings: Standing[] | undefined
): Standing[] {
  const list = fixtures || [];
  const baseIds = (baseStandings || []).map((s) => s.teamId);
  if (list.length === 0) return sortTable(baseStandings || []);
  const teamSet = new Set<string>(baseIds);
  for (const f of list) {
    if (f.homeTeamId && !f.homeTeamId.startsWith('TBD')) teamSet.add(f.homeTeamId);
    if (f.awayTeamId && !f.awayTeamId.startsWith('TBD')) teamSet.add(f.awayTeamId);
  }
  return computeStandingsFromFixtures(Array.from(teamSet), list);
}

export function computeColombiaQuadrangularStandings(
  fixtures: Fixture[] | undefined,
  semester: 'ape' | 'fin',
  group: 'A' | 'B'
): Standing[] {
  const prefix = `_${semester}_quad_${group.toLowerCase()}_`;
  const groupFixtures = (fixtures || []).filter((f) => f.id.includes(prefix));
  const ids = new Set<string>();
  groupFixtures.forEach((f) => {
    if (f.homeTeamId && !f.homeTeamId.startsWith('TBD')) ids.add(f.homeTeamId);
    if (f.awayTeamId && !f.awayTeamId.startsWith('TBD')) ids.add(f.awayTeamId);
  });
  return computeStandingsFromFixtures(Array.from(ids), groupFixtures);
}

function getTwoLegWinner(leg1?: Fixture, leg2?: Fixture): string | null {
  if (!leg1?.played || !leg2?.played) return null;
  const teamA = leg1.homeTeamId;
  const teamB = leg1.awayTeamId;
  if (!teamA || !teamB || teamA.startsWith('TBD') || teamB.startsWith('TBD')) return null;
  const goalsA = (leg1.homeScore ?? 0) + (leg2.awayScore ?? 0);
  const goalsB = (leg1.awayScore ?? 0) + (leg2.homeScore ?? 0);
  if (goalsA > goalsB) return teamA;
  if (goalsB > goalsA) return teamB;
  if (leg2.penaltiesHome !== undefined && leg2.penaltiesAway !== undefined) {
    if (leg2.penaltiesHome > leg2.penaltiesAway) return leg2.homeTeamId;
    if (leg2.penaltiesAway > leg2.penaltiesHome) return leg2.awayTeamId;
  }
  return leg2.homeTeamId;
}

export interface ColombiaPromedioRow {
  teamId: string;
  average: number;
  totalPoints: number;
  totalPlayed: number;
  seasonsCount: number;
  currentSeasonPoints: number;
  currentSeasonPlayed: number;
  isRelegated: boolean;
}

/**
 * Tabela de Promedios da Colômbia (rebaixamento dos 2 piores na média das últimas 3 temporadas).
 */
export function computeColombiaPromedios(
  standings: Standing[],
  history?: ColombiaPromediosHistory
): ColombiaPromedioRow[] {
  const rows: ColombiaPromedioRow[] = standings.map((s) => {
    const prev = (history?.[s.teamId] || []).slice(-2);
    const totalPoints = prev.reduce((acc, r) => acc + r.points, 0) + s.points;
    const totalPlayed = prev.reduce((acc, r) => acc + r.played, 0) + s.played;
    const average = totalPlayed > 0 ? totalPoints / totalPlayed : 0;
    return {
      teamId: s.teamId,
      average,
      totalPoints,
      totalPlayed,
      seasonsCount: prev.length + 1,
      currentSeasonPoints: s.points,
      currentSeasonPlayed: s.played,
      isRelegated: false,
    };
  });
  const sorted = [...rows].sort(
    (a, b) =>
      b.average - a.average ||
      b.totalPoints - a.totalPoints ||
      b.currentSeasonPoints - a.currentSeasonPoints
  );
  if (sorted.length >= 2) {
    sorted[sorted.length - 1].isRelegated = true;
    sorted[sorted.length - 2].isRelegated = true;
  }
  return sorted;
}

export function computeColombiaRelegatedIds(
  standings: Standing[],
  history?: ColombiaPromediosHistory
): string[] {
  if (standings.length < 2) return [];
  const rows = computeColombiaPromedios(standings, history);
  return rows.slice(-2).map((r) => r.teamId);
}

export function recordColombiaSeasonIntoPromediosHistory(
  history: ColombiaPromediosHistory | undefined,
  fixtures: Fixture[] | undefined,
  standings: Standing[] | undefined,
  seasonYear: number
): ColombiaPromediosHistory {
  const next: ColombiaPromediosHistory = {};
  if (history) {
    for (const [k, v] of Object.entries(history)) {
      next[k] = [...v];
    }
  }
  const regular = (fixtures || []).filter(isColombiaRegularFixture);
  const regStandings =
    regular.length > 0 && standings?.length
      ? computeStandingsFromFixtures(
          standings.map((s) => s.teamId),
          regular
        )
      : standings || [];
  for (const s of regStandings) {
    const arr = next[s.teamId] ? [...next[s.teamId]] : [];
    const filtered = arr.filter((item) => item.seasonYear !== seasonYear);
    filtered.push({ seasonYear, points: s.points, played: s.played });
    next[s.teamId] = filtered.slice(-3);
  }
  return next;
}

/**
 * Gera os 2 torneios anuais da Liga BetPlay (20 clubes):
 * - Apertura: R1–19 (regular) + R20–25 (Quadrangulares A e B) + R26–27 (Final ida/volta)
 * - Finalización: R28–46 (regular c/ mandos invertidos) + R47–52 (Quadrangulares A e B) + R53–54 (Final ida/volta)
 */
export function generateColombiaLigaSchedule(
  leagueClubs: Club[],
  seasonYear: number = 2027
): Fixture[] {
  const evenTeams = leagueClubs.length % 2 === 0 ? leagueClubs : leagueClubs.slice(0, leagueClubs.length - 1);
  const count = evenTeams.length;
  if (count < 2) return [];
  const halfRounds = count - 1; // 19
  const matchesPerRound = count / 2;

  const teamIds = evenTeams.map((c) => c.id);
  for (let i = teamIds.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [teamIds[i], teamIds[j]] = [teamIds[j], teamIds[i]];
  }
  const clubMap = new Map(evenTeams.map((c) => [c.id, c]));

  // Berger pairings for 19 rounds
  const fixed = teamIds[0];
  let rotating = teamIds.slice(1);
  const firstHalfRounds: Array<Array<[string, string]>> = [];
  for (let r = 0; r < halfRounds; r++) {
    const currentOrder = [fixed, ...rotating];
    const pairings: Array<[string, string]> = [];
    for (let m = 0; m < matchesPerRound; m++) {
      const a = currentOrder[m];
      const b = currentOrder[count - 1 - m];
      pairings.push((r + m) % 2 === 0 ? [a, b] : [b, a]);
    }
    firstHalfRounds.push(pairings);
    rotating = [rotating[rotating.length - 1], ...rotating.slice(0, rotating.length - 1)];
  }

  const fixtures: Fixture[] = [];
  const minSeasonDate = seasonYear === 2027 ? '2027-01-22' : getSeasonStartDate(seasonYear);
  const openingDates2027 = ['2027-01-22', '2027-01-23', '2027-01-24'];

  const buildSemester = (semester: 'ape' | 'fin') => {
    const isApe = semester === 'ape';
    const label = isApe ? 'Apertura' : 'Finalización';
    const baseStartSlot = isApe ? 1 : 20;
    const roundOffset = isApe ? 0 : 27;
    const maxDate = isApe ? `${seasonYear}-05-18` : `${seasonYear}-11-12`;
    const roundBaseDates = Array.from({ length: halfRounds }, (_, i) => {
      if (isApe && seasonYear === 2027 && i === 0) {
        return '2027-01-22';
      }
      const slotIdx = Math.max(
        1,
        Math.min(38, Math.round(baseStartSlot + (i * 15) / Math.max(1, halfRounds - 1)))
      );
      return getRoundDate(slotIdx, seasonYear).date;
    });

    for (let r = 0; r < halfRounds; r++) {
      const actualRound = roundOffset + r + 1;
      const baseDate = roundBaseDates[r];
      const prevDate = r > 0 ? (isApe && seasonYear === 2027 && r === 1 ? '2027-01-24' : roundBaseDates[r - 1]) : undefined;
      const nextDate = r < halfRounds - 1 ? roundBaseDates[r + 1] : undefined;
      firstHalfRounds[r].forEach(([a, b], m) => {
        const homeId = isApe ? a : b;
        const awayId = isApe ? b : a;
        const slot = assignVariedMatchDaySlot(
          baseDate,
          m,
          actualRound,
          54,
          `liga_col_${semester}_${seasonYear}`,
          {
            minDate: isApe ? minSeasonDate : `${seasonYear}-07-10`,
            maxDate,
            prevRoundBaseDate: prevDate,
            nextRoundBaseDate: nextDate,
            region: 'south_america',
            fallbackTime: m % 2 === 0 ? '18:00' : '20:30',
          }
        );
        const isExactOpeningRound2027 = isApe && seasonYear === 2027 && r === 0;
        const matchDate = isExactOpeningRound2027
          ? openingDates2027[m % openingDates2027.length]
          : slot.date;
        fixtures.push({
          id: `liga_col_${seasonYear}_${semester}_r${r + 1}_m${m}`,
          round: actualRound,
          competition: 'liga_col',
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
    }

    // Quadrangulares Semifinais (2 grupos de 4, ida e volta = 6 rodadas)
    const quadDates = isApe
      ? [`${seasonYear}-05-23`, `${seasonYear}-05-27`, `${seasonYear}-05-31`, `${seasonYear}-06-04`, `${seasonYear}-06-08`, `${seasonYear}-06-12`]
      : [`${seasonYear}-11-16`, `${seasonYear}-11-20`, `${seasonYear}-11-24`, `${seasonYear}-11-28`, `${seasonYear}-12-01`, `${seasonYear}-12-04`];
    const quadRoundStart = isApe ? 20 : 47;
    const quadSchedule: Array<[number, number]>[] = [
      [[0, 3], [1, 2]],
      [[3, 1], [2, 0]],
      [[0, 1], [2, 3]],
      [[1, 0], [3, 2]],
      [[1, 3], [0, 2]],
      [[3, 0], [2, 1]],
    ];
    for (const grp of ['A', 'B'] as const) {
      quadSchedule.forEach((matches, qi) => {
        matches.forEach(([hIdx, aIdx], mi) => {
          fixtures.push({
            id: `liga_col_${seasonYear}_${semester}_quad_${grp.toLowerCase()}_r${qi + 1}_m${mi}`,
            round: quadRoundStart + qi,
            competition: 'liga_col',
            cupPhase: `${label} • Quadrangular ${grp} (R${qi + 1})`,
            groupName: `${label} - Grupo ${grp}`,
            homeTeamId: `TBD_COL_${semester.toUpperCase()}_${grp}${hIdx + 1}`,
            awayTeamId: `TBD_COL_${semester.toUpperCase()}_${grp}${aIdx + 1}`,
            homeScore: null,
            awayScore: null,
            played: false,
            date: quadDates[qi],
            time: mi === 0 ? '18:00' : '20:30',
            stadiumName: 'Estádio a definir',
          });
        });
      });
    }

    // Final do Semestre (ida e volta)
    const finRoundStart = isApe ? 26 : 53;
    const finDates = isApe
      ? [`${seasonYear}-06-17`, `${seasonYear}-06-21`]
      : [`${seasonYear}-12-08`, `${seasonYear}-12-12`];
    fixtures.push(
      {
        id: `liga_col_${seasonYear}_${semester}_final_ida`,
        round: finRoundStart,
        competition: 'liga_col',
        cupPhase: `${label} • Final (Ida)`,
        groupName: `Final ${label}`,
        leg: 1,
        homeTeamId: `TBD_COL_${semester.toUpperCase()}_FIN_H`,
        awayTeamId: `TBD_COL_${semester.toUpperCase()}_FIN_A`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: finDates[0],
        time: '20:00',
        stadiumName: 'Estádio a definir',
      },
      {
        id: `liga_col_${seasonYear}_${semester}_final_volta`,
        round: finRoundStart + 1,
        competition: 'liga_col',
        cupPhase: `${label} • Final (Volta)`,
        groupName: `Final ${label}`,
        leg: 2,
        homeTeamId: `TBD_COL_${semester.toUpperCase()}_FIN_A`,
        awayTeamId: `TBD_COL_${semester.toUpperCase()}_FIN_H`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: finDates[1],
        time: '20:00',
        stadiumName: 'Estádio a definir',
      }
    );
  };

  buildSemester('ape');
  buildSemester('fin');

  return fixtures;
}

export function syncColombiaPlayoffBrackets(
  fixtures: Fixture[],
  table: Standing[],
  clubs: Club[]
): Fixture[] {
  if (!fixtures.length || table.length < 8) return fixtures;
  const clubMap = new Map(clubs.map((c) => [c.id, c]));
  const allIds = table.map((s) => s.teamId);
  const updated = fixtures.map((f) => ({ ...f }));

  const syncSemester = (semester: 'ape' | 'fin') => {
    const regFilter = semester === 'ape' ? isColombiaAperturaRegularFixture : isColombiaFinalizacionRegularFixture;
    const reg = updated.filter(regFilter);
    if (reg.length === 0 || !reg.every((f) => f.played)) return;

    const semStandings = computeStandingsFromFixtures(allIds, reg);
    if (semStandings.length < 8) return;
    // Cabeças de chave: Grupo A = 1º, 4º, 5º, 8º | Grupo B = 2º, 3º, 6º, 7º
    const groupA = [semStandings[0].teamId, semStandings[3].teamId, semStandings[4].teamId, semStandings[7].teamId];
    const groupB = [semStandings[1].teamId, semStandings[2].teamId, semStandings[5].teamId, semStandings[6].teamId];
    const rankMap = new Map(semStandings.map((s, i) => [s.teamId, i + 1]));

    const mapPlaceholder = (val: string): string => {
      const mA = val.match(new RegExp(`^TBD_COL_${semester.toUpperCase()}_A([1-4])$`));
      if (mA) return groupA[Number(mA[1]) - 1];
      const mB = val.match(new RegExp(`^TBD_COL_${semester.toUpperCase()}_B([1-4])$`));
      if (mB) return groupB[Number(mB[1]) - 1];
      return val;
    };

    for (const f of updated) {
      if (!f.played && f.id.includes(`_${semester}_quad_`)) {
        const nextHome = mapPlaceholder(f.homeTeamId);
        const nextAway = mapPlaceholder(f.awayTeamId);
        if (nextHome !== f.homeTeamId) {
          f.homeTeamId = nextHome;
          f.stadiumName = clubMap.get(nextHome)?.stadium?.name || f.stadiumName;
        }
        if (nextAway !== f.awayTeamId) {
          f.awayTeamId = nextAway;
        }
      }
    }

    const qA = updated.filter((f) => f.id.includes(`_${semester}_quad_a_`));
    const qB = updated.filter((f) => f.id.includes(`_${semester}_quad_b_`));
    if (qA.length > 0 && qB.length > 0 && qA.every((f) => f.played) && qB.every((f) => f.played)) {
      const sA = computeColombiaQuadrangularStandings(updated, semester, 'A');
      const sB = computeColombiaQuadrangularStandings(updated, semester, 'B');
      const winA = sA[0]?.teamId;
      const winB = sB[0]?.teamId;
      if (winA && winB) {
        const [firstLegHost, secondLegHost] =
          (rankMap.get(winA) ?? 99) <= (rankMap.get(winB) ?? 99) ? [winB, winA] : [winA, winB];
        const ida = updated.find((f) => f.id.endsWith(`_${semester}_final_ida`));
        const volta = updated.find((f) => f.id.endsWith(`_${semester}_final_volta`));
        if (ida && !ida.played) {
          ida.homeTeamId = firstLegHost;
          ida.awayTeamId = secondLegHost;
          ida.stadiumName = clubMap.get(firstLegHost)?.stadium?.name || ida.stadiumName;
        }
        if (volta && !volta.played) {
          volta.homeTeamId = secondLegHost;
          volta.awayTeamId = firstLegHost;
          volta.stadiumName = clubMap.get(secondLegHost)?.stadium?.name || volta.stadiumName;
        }
      }
    }
  };

  syncSemester('ape');
  syncSemester('fin');
  return updated;
}

export function resolveColombiaChampions(
  fixtures: Fixture[] | undefined,
  standings: Standing[] | undefined
): {
  aperturaChampId: string | null;
  aperturaRunnerUpId: string | null;
  finalizacionChampId: string | null;
  finalizacionRunnerUpId: string | null;
} {
  const list = fixtures || [];
  const apeIda = list.find((f) => f.id.endsWith('_ape_final_ida'));
  const apeVolta = list.find((f) => f.id.endsWith('_ape_final_volta'));
  const finIda = list.find((f) => f.id.endsWith('_fin_final_ida'));
  const finVolta = list.find((f) => f.id.endsWith('_fin_final_volta'));

  const apeChamp = getTwoLegWinner(apeIda, apeVolta);
  const apeRunner =
    apeChamp && apeVolta
      ? apeVolta.homeTeamId === apeChamp
        ? apeVolta.awayTeamId
        : apeVolta.homeTeamId
      : null;

  const finChamp = getTwoLegWinner(finIda, finVolta);
  const finRunner =
    finChamp && finVolta
      ? finVolta.homeTeamId === finChamp
        ? finVolta.awayTeamId
        : finVolta.homeTeamId
      : null;

  const fallback1 = standings?.[0]?.teamId || null;
  const fallback2 = standings?.[1]?.teamId || null;

  return {
    aperturaChampId: apeChamp || fallback1,
    aperturaRunnerUpId: apeRunner || fallback2,
    finalizacionChampId: finChamp || fallback1,
    finalizacionRunnerUpId: finRunner || fallback2,
  };
}

export function ensureColombiaLigaFixtures(
  existingFixtures: Fixture[] | undefined,
  leagueClubs: Club[],
  seasonYear: number = 2027
): Fixture[] {
  const list = existingFixtures || [];
  const hasQuad = list.some((f) => f.id.includes('_quad_'));
  const hasFin = list.some((f) => f.id.includes('_final_'));
  const regCount = list.filter(isColombiaRegularFixture).length;
  if (regCount >= 380 && hasQuad && hasFin) return list;
  return generateColombiaLigaSchedule(leagueClubs, seasonYear);
}
