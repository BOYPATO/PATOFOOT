import type { Club, Fixture, Standing } from '../types/game';
import { assignVariedMatchDaySlot, getRoundDate, getSeasonStartDate } from './calendarUtils';

export function isColombiaBPlayoffFixture(f: Fixture): boolean {
  return (
    f.competition === 'liga_col_2' &&
    (f.id.includes('_quad_') ||
      f.id.includes('_final_') ||
      f.id.includes('_gran_final_') ||
      f.id.includes('_repechaje_'))
  );
}

export function isColombiaBRegularFixture(f: Fixture): boolean {
  return f.competition === 'liga_col_2' && !isColombiaBPlayoffFixture(f);
}

export function isColombiaBTorneoIRegularFixture(f: Fixture): boolean {
  return isColombiaBRegularFixture(f) && f.round >= 1 && f.round <= 15;
}

export function isColombiaBTorneoIIRegularFixture(f: Fixture): boolean {
  return isColombiaBRegularFixture(f) && f.round >= 24 && f.round <= 38;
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

export function computeColombiaBReclasificacion(
  fixtures: Fixture[] | undefined,
  baseStandings: Standing[] | undefined
): Standing[] {
  const list = fixtures || [];
  const teamSet = new Set<string>((baseStandings || []).map((s) => s.teamId));
  for (const f of list) {
    if (f.homeTeamId && !f.homeTeamId.startsWith('TBD')) teamSet.add(f.homeTeamId);
    if (f.awayTeamId && !f.awayTeamId.startsWith('TBD')) teamSet.add(f.awayTeamId);
  }
  if (list.length === 0) return sortTable(baseStandings || []);
  return computeStandingsFromFixtures(Array.from(teamSet), list);
}

export function computeColombiaBQuadrangularStandings(
  fixtures: Fixture[] | undefined,
  semester: 't1' | 't2',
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

/**
 * Gera os 2 torneios anuais do Torneo BetPlay DIMAYOR (16 clubes, sem rebaixamento):
 * - Torneo I: R1–15 (regular) + R16–21 (Quadrangulares A e B) + R22–23 (Final)
 * - Torneo II: R24–38 (regular invertido) + R39–44 (Quadrangulares A e B) + R45–46 (Final)
 * - Gran Final (R47–48) & Repechaje (R49–50) para definir as 2 vagas de acesso
 */
export function generateColombiaPrimeraBSchedule(
  leagueClubs: Club[],
  seasonYear: number = 2027
): Fixture[] {
  const evenTeams = leagueClubs.length % 2 === 0 ? leagueClubs : leagueClubs.slice(0, leagueClubs.length - 1);
  const count = evenTeams.length;
  if (count < 2) return [];
  const halfRounds = count - 1; // 15
  const matchesPerRound = count / 2;

  const teamIds = evenTeams.map((c) => c.id);
  for (let i = teamIds.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [teamIds[i], teamIds[j]] = [teamIds[j], teamIds[i]];
  }
  const clubMap = new Map(evenTeams.map((c) => [c.id, c]));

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
  const minSeasonDate = getSeasonStartDate(seasonYear);

  const buildSemester = (semester: 't1' | 't2') => {
    const isT1 = semester === 't1';
    const label = isT1 ? 'Torneo I' : 'Torneo II';
    const baseStartSlot = isT1 ? 1 : 20;
    const roundOffset = isT1 ? 0 : 23;
    const maxDate = isT1 ? `${seasonYear}-05-10` : `${seasonYear}-10-30`;
    const roundBaseDates = Array.from({ length: halfRounds }, (_, i) => {
      const slotIdx = Math.max(
        1,
        Math.min(36, Math.round(baseStartSlot + (i * 14) / Math.max(1, halfRounds - 1)))
      );
      return getRoundDate(slotIdx, seasonYear).date;
    });

    for (let r = 0; r < halfRounds; r++) {
      const actualRound = roundOffset + r + 1;
      const baseDate = roundBaseDates[r];
      const prevDate = r > 0 ? roundBaseDates[r - 1] : undefined;
      const nextDate = r < halfRounds - 1 ? roundBaseDates[r + 1] : undefined;
      firstHalfRounds[r].forEach(([a, b], m) => {
        const homeId = isT1 ? a : b;
        const awayId = isT1 ? b : a;
        const slot = assignVariedMatchDaySlot(
          baseDate,
          m,
          actualRound,
          50,
          `liga_col_2_${semester}_${seasonYear}`,
          {
            minDate: isT1 ? minSeasonDate : `${seasonYear}-07-10`,
            maxDate,
            prevRoundBaseDate: prevDate,
            nextRoundBaseDate: nextDate,
            region: 'south_america',
            fallbackTime: m % 2 === 0 ? '16:00' : '18:30',
          }
        );
        fixtures.push({
          id: `liga_col_2_${seasonYear}_${semester}_r${r + 1}_m${m}`,
          round: actualRound,
          competition: 'liga_col_2',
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
    }

    const quadDates = isT1
      ? [`${seasonYear}-05-15`, `${seasonYear}-05-19`, `${seasonYear}-05-23`, `${seasonYear}-05-27`, `${seasonYear}-05-31`, `${seasonYear}-06-04`]
      : [`${seasonYear}-11-03`, `${seasonYear}-11-07`, `${seasonYear}-11-11`, `${seasonYear}-11-15`, `${seasonYear}-11-19`, `${seasonYear}-11-23`];
    const quadRoundStart = isT1 ? 16 : 39;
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
            id: `liga_col_2_${seasonYear}_${semester}_quad_${grp.toLowerCase()}_r${qi + 1}_m${mi}`,
            round: quadRoundStart + qi,
            competition: 'liga_col_2',
            cupPhase: `${label} • Quadrangular ${grp} (R${qi + 1})`,
            groupName: `${label} - Grupo ${grp}`,
            homeTeamId: `TBD_COL2_${semester.toUpperCase()}_${grp}${hIdx + 1}`,
            awayTeamId: `TBD_COL2_${semester.toUpperCase()}_${grp}${aIdx + 1}`,
            homeScore: null,
            awayScore: null,
            played: false,
            date: quadDates[qi],
            time: mi === 0 ? '16:30' : '19:00',
            stadiumName: 'Estádio a definir',
          });
        });
      });
    }

    const finRoundStart = isT1 ? 22 : 45;
    const finDates = isT1
      ? [`${seasonYear}-06-08`, `${seasonYear}-06-12`]
      : [`${seasonYear}-11-27`, `${seasonYear}-12-01`];
    fixtures.push(
      {
        id: `liga_col_2_${seasonYear}_${semester}_final_ida`,
        round: finRoundStart,
        competition: 'liga_col_2',
        cupPhase: `${label} • Final (Ida)`,
        groupName: `Final ${label}`,
        leg: 1,
        homeTeamId: `TBD_COL2_${semester.toUpperCase()}_FIN_H`,
        awayTeamId: `TBD_COL2_${semester.toUpperCase()}_FIN_A`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: finDates[0],
        time: '19:00',
        stadiumName: 'Estádio a definir',
      },
      {
        id: `liga_col_2_${seasonYear}_${semester}_final_volta`,
        round: finRoundStart + 1,
        competition: 'liga_col_2',
        cupPhase: `${label} • Final (Volta)`,
        groupName: `Final ${label}`,
        leg: 2,
        homeTeamId: `TBD_COL2_${semester.toUpperCase()}_FIN_A`,
        awayTeamId: `TBD_COL2_${semester.toUpperCase()}_FIN_H`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: finDates[1],
        time: '19:00',
        stadiumName: 'Estádio a definir',
      }
    );
  };

  buildSemester('t1');
  buildSemester('t2');

  // Gran Final (1º acesso quando há dois campeões fora do Top-2 da Reclasificación)
  fixtures.push(
    {
      id: `liga_col_2_${seasonYear}_gran_final_ida`,
      round: 47,
      competition: 'liga_col_2',
      cupPhase: 'Gran Final • Ida (1º Acesso)',
      groupName: 'Gran Final (Acesso)',
      leg: 1,
      homeTeamId: 'TBD_COL2_GF_H',
      awayTeamId: 'TBD_COL2_GF_A',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-12-05`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
    },
    {
      id: `liga_col_2_${seasonYear}_gran_final_volta`,
      round: 48,
      competition: 'liga_col_2',
      cupPhase: 'Gran Final • Volta (1º Acesso)',
      groupName: 'Gran Final (Acesso)',
      leg: 2,
      homeTeamId: 'TBD_COL2_GF_A',
      awayTeamId: 'TBD_COL2_GF_H',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-12-09`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
    },
    // Repechaje (2ª vaga de acesso)
    {
      id: `liga_col_2_${seasonYear}_repechaje_ida`,
      round: 49,
      competition: 'liga_col_2',
      cupPhase: 'Repechaje • Ida (2º Acesso)',
      groupName: 'Repechaje (2º Acesso)',
      leg: 1,
      homeTeamId: 'TBD_COL2_REP_H',
      awayTeamId: 'TBD_COL2_REP_A',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-12-13`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
    },
    {
      id: `liga_col_2_${seasonYear}_repechaje_volta`,
      round: 50,
      competition: 'liga_col_2',
      cupPhase: 'Repechaje • Volta (2º Acesso)',
      groupName: 'Repechaje (2º Acesso)',
      leg: 2,
      homeTeamId: 'TBD_COL2_REP_A',
      awayTeamId: 'TBD_COL2_REP_H',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-12-17`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
    }
  );

  return fixtures;
}

export function syncColombiaBPlayoffBrackets(
  fixtures: Fixture[],
  table: Standing[],
  clubs: Club[]
): Fixture[] {
  if (!fixtures.length || table.length < 8) return fixtures;
  const clubMap = new Map(clubs.map((c) => [c.id, c]));
  const allIds = table.map((s) => s.teamId);
  const updated = fixtures.map((f) => ({ ...f }));

  const syncSemester = (semester: 't1' | 't2') => {
    const regFilter =
      semester === 't1' ? isColombiaBTorneoIRegularFixture : isColombiaBTorneoIIRegularFixture;
    const reg = updated.filter(regFilter);
    if (reg.length === 0 || !reg.every((f) => f.played)) return;

    const semStandings = computeStandingsFromFixtures(allIds, reg);
    if (semStandings.length < 8) return;
    const groupA = [semStandings[0].teamId, semStandings[3].teamId, semStandings[4].teamId, semStandings[7].teamId];
    const groupB = [semStandings[1].teamId, semStandings[2].teamId, semStandings[5].teamId, semStandings[6].teamId];
    const rankMap = new Map(semStandings.map((s, i) => [s.teamId, i + 1]));

    const mapPlaceholder = (val: string): string => {
      const mA = val.match(new RegExp(`^TBD_COL2_${semester.toUpperCase()}_A([1-4])$`));
      if (mA) return groupA[Number(mA[1]) - 1];
      const mB = val.match(new RegExp(`^TBD_COL2_${semester.toUpperCase()}_B([1-4])$`));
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
      const sA = computeColombiaBQuadrangularStandings(updated, semester, 'A');
      const sB = computeColombiaBQuadrangularStandings(updated, semester, 'B');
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

  syncSemester('t1');
  syncSemester('t2');

  // Gran Final & Repechaje (regras oficiais DIMAYOR dos 3 cenários)
  const t1Champ = getTwoLegWinner(
    updated.find((f) => f.id.endsWith('_t1_final_ida')),
    updated.find((f) => f.id.endsWith('_t1_final_volta'))
  );
  const t2Champ = getTwoLegWinner(
    updated.find((f) => f.id.endsWith('_t2_final_ida')),
    updated.find((f) => f.id.endsWith('_t2_final_volta'))
  );
  if (t1Champ && t2Champ) {
    const recl = computeColombiaBReclasificacion(
      updated.filter((f) => !f.id.includes('_gran_final_') && !f.id.includes('_repechaje_')),
      table
    );
    const rankMap = new Map(recl.map((s, i) => [s.teamId, i + 1]));
    const gfIda = updated.find((f) => f.id.endsWith('_gran_final_ida'));
    const gfVolta = updated.find((f) => f.id.endsWith('_gran_final_volta'));
    const repIda = updated.find((f) => f.id.endsWith('_repechaje_ida'));
    const repVolta = updated.find((f) => f.id.endsWith('_repechaje_volta'));

    const assignTwoLegs = (ida: Fixture | undefined, volta: Fixture | undefined, a: string, b: string) => {
      if (!ida || !volta || ida.played) return;
      const [h1, h2] = (rankMap.get(a) ?? 99) <= (rankMap.get(b) ?? 99) ? [b, a] : [a, b];
      ida.homeTeamId = h1;
      ida.awayTeamId = h2;
      ida.stadiumName = clubMap.get(h1)?.stadium?.name || ida.stadiumName;
      volta.homeTeamId = h2;
      volta.awayTeamId = h1;
      volta.stadiumName = clubMap.get(h2)?.stadium?.name || volta.stadiumName;
    };

    const t1InTop2 = (rankMap.get(t1Champ) ?? 99) <= 2;
    const t2InTop2 = (rankMap.get(t2Champ) ?? 99) <= 2;

    if (t1Champ === t2Champ) {
      // Cenário 3: Bicampeão sobe direto; Repechaje entre os 2 seguintes da reclasificación
      const next2 = recl.map((s) => s.teamId).filter((id) => id !== t1Champ).slice(0, 2);
      if (next2.length === 2) assignTwoLegs(repIda, repVolta, next2[0], next2[1]);
    } else if (t1InTop2 && t2InTop2) {
      // Cenário 2a: Ambos campeões estão no Top 2 da reclasificación -> ambos sobem direto
      // (Gran Final/Repechaje ficam vazios/não necessários)
    } else if (t1InTop2 || t2InTop2) {
      // Cenário 2b: Um campeão está no Top 2 (sobe direto); o outro faz Repechaje vs melhor da reclasificación
      const directChamp = t1InTop2 ? t1Champ : t2Champ;
      const otherChamp = t1InTop2 ? t2Champ : t1Champ;
      const bestRecl = recl
        .map((s) => s.teamId)
        .find((id) => id !== directChamp && id !== otherChamp);
      if (bestRecl) assignTwoLegs(repIda, repVolta, otherChamp, bestRecl);
    } else {
      // Cenário 1: Campeões diferentes fora do Top 2 -> Gran Final + Repechaje
      assignTwoLegs(gfIda, gfVolta, t1Champ, t2Champ);
      const gfWin = getTwoLegWinner(gfIda, gfVolta);
      if (gfWin) {
        const gfLoser = gfWin === t1Champ ? t2Champ : t1Champ;
        const bestRecl = recl
          .map((s) => s.teamId)
          .find((id) => id !== gfWin && id !== gfLoser);
        if (bestRecl) assignTwoLegs(repIda, repVolta, gfLoser, bestRecl);
      }
    }
  }

  return updated;
}

export function resolveColombiaBOutcome(
  fixtures: Fixture[] | undefined,
  table: Standing[] | undefined
): {
  torneoIChampId: string | null;
  torneoIRunnerUpId: string | null;
  torneoIIChampId: string | null;
  torneoIIRunnerUpId: string | null;
  granFinalWinnerId: string | null;
  repechajeWinnerId: string | null;
  promotedIds: string[];
  relegatedIds: string[];
} {
  const list = fixtures || [];
  const recl = computeColombiaBReclasificacion(
    list.filter((f) => !f.id.includes('_gran_final_') && !f.id.includes('_repechaje_')),
    table
  );
  const rankMap = new Map(recl.map((s, i) => [s.teamId, i + 1]));

  const t1Ida = list.find((f) => f.id.endsWith('_t1_final_ida'));
  const t1Volta = list.find((f) => f.id.endsWith('_t1_final_volta'));
  const t2Ida = list.find((f) => f.id.endsWith('_t2_final_ida'));
  const t2Volta = list.find((f) => f.id.endsWith('_t2_final_volta'));
  const gfIda = list.find((f) => f.id.endsWith('_gran_final_ida'));
  const gfVolta = list.find((f) => f.id.endsWith('_gran_final_volta'));
  const repIda = list.find((f) => f.id.endsWith('_repechaje_ida'));
  const repVolta = list.find((f) => f.id.endsWith('_repechaje_volta'));

  const t1Champ = getTwoLegWinner(t1Ida, t1Volta);
  const t2Champ = getTwoLegWinner(t2Ida, t2Volta);
  const gfWin = getTwoLegWinner(gfIda, gfVolta);
  const repWin = getTwoLegWinner(repIda, repVolta);

  const promoted: string[] = [];
  const pushProm = (id?: string | null) => {
    if (id && !id.startsWith('TBD') && !promoted.includes(id)) promoted.push(id);
  };

  if (t1Champ && t2Champ) {
    const t1InTop2 = (rankMap.get(t1Champ) ?? 99) <= 2;
    const t2InTop2 = (rankMap.get(t2Champ) ?? 99) <= 2;
    if (t1Champ === t2Champ) {
      pushProm(t1Champ);
      pushProm(repWin);
    } else if (t1InTop2 && t2InTop2) {
      pushProm(t1Champ);
      pushProm(t2Champ);
    } else if (t1InTop2 || t2InTop2) {
      pushProm(t1InTop2 ? t1Champ : t2Champ);
      pushProm(repWin);
    } else {
      pushProm(gfWin);
      pushProm(repWin);
    }
  }

  for (const r of recl) {
    if (promoted.length >= 2) break;
    pushProm(r.teamId);
  }

  const t1Runner =
    t1Champ && t1Volta
      ? t1Volta.homeTeamId === t1Champ
        ? t1Volta.awayTeamId
        : t1Volta.homeTeamId
      : null;
  const t2Runner =
    t2Champ && t2Volta
      ? t2Volta.homeTeamId === t2Champ
        ? t2Volta.awayTeamId
        : t2Volta.homeTeamId
      : null;

  return {
    torneoIChampId: t1Champ || recl[0]?.teamId || null,
    torneoIRunnerUpId: t1Runner || recl[1]?.teamId || null,
    torneoIIChampId: t2Champ || recl[0]?.teamId || null,
    torneoIIRunnerUpId: t2Runner || recl[1]?.teamId || null,
    granFinalWinnerId: gfWin,
    repechajeWinnerId: repWin,
    promotedIds: promoted.slice(0, 2),
    relegatedIds: [], // Primera B não possui rebaixamento para 3ª divisão
  };
}

export function ensureColombiaPrimeraBFixtures(
  existingFixtures: Fixture[] | undefined,
  leagueClubs: Club[],
  seasonYear: number = 2027
): Fixture[] {
  const list = existingFixtures || [];
  const hasQuad = list.some((f) => f.id.includes('_quad_'));
  const hasRep = list.some((f) => f.id.includes('_repechaje_'));
  const regCount = list.filter(isColombiaBRegularFixture).length;
  if (regCount >= 240 && hasQuad && hasRep) return list;
  return generateColombiaPrimeraBSchedule(leagueClubs, seasonYear);
}
