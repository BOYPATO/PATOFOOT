import type { Club, Fixture, Standing } from '../types/game';
import { assignVariedMatchDaySlot } from './calendarUtils';
import type { UruguayPromediosHistory, UruguayPromedioRow } from './uruguayLeagueEngine';
import { sortUruguayTableAUF } from './uruguayLeagueEngine';

/**
 * Pontuação inicial carregada da temporada 2026 (32 jogos disputados) para o Promedio
 * da Segunda División Profesional 2027 (média 2026 + 2027).
 * Os 3 rebaixados da 1ª divisão (uru_cla, dan, pro_uy) e os 2 promovidos da
 * Primera Divisional C (sa_uru2_bella_vista, sa_uru2_bella_italia) começam zerados.
 */
export const DEFAULT_URUGUAY_B_PROMEDIOS_2026: UruguayPromediosHistory = {
  sa_uru2_atenas: [{ seasonYear: 2026, points: 51, played: 32 }],
  sa_uru2_oriental: [{ seasonYear: 2026, points: 44, played: 32 }],
  sa_uru2_huracan_fc: [{ seasonYear: 2026, points: 44, played: 32 }],
  sa_uru2_la_luz: [{ seasonYear: 2026, points: 44, played: 32 }],
  sa_uru2_fenix: [{ seasonYear: 2026, points: 42, played: 32 }],
  sa_uru2_paysandu: [{ seasonYear: 2026, points: 39, played: 32 }],
  sa_uru2_river_plate_uy: [{ seasonYear: 2026, points: 38, played: 32 }],
  sa_uru2_miramar_misiones: [{ seasonYear: 2026, points: 38, played: 32 }],
  sa_uru2_tacuarembo: [{ seasonYear: 2026, points: 29, played: 32 }],
};

export function mergeUruguayBPromediosHistory(
  history: UruguayPromediosHistory | undefined
): UruguayPromediosHistory {
  const merged: UruguayPromediosHistory = {};
  for (const [k, v] of Object.entries(DEFAULT_URUGUAY_B_PROMEDIOS_2026)) {
    merged[k] = v.map((e) => ({ ...e }));
  }
  if (history) {
    for (const [k, v] of Object.entries(history)) {
      if (v && v.length > 0) {
        merged[k] = v.map((e) => ({ ...e }));
      }
    }
  }
  return merged;
}

export function isUruguayBCompetenciaFixture(f: Fixture): boolean {
  return f.competition === 'liga_uru_2' && (f.id.includes('_comp_') || (f.round >= 1 && f.round <= 7));
}

export function isUruguayBCompetenciaGroupFixture(f: Fixture): boolean {
  return (
    f.competition === 'liga_uru_2' &&
    !f.id.includes('_comp_final') &&
    (f.id.includes('_comp_g') || (f.round >= 1 && f.round <= 6))
  );
}

export function isUruguayBRegularFixture(f: Fixture): boolean {
  return f.competition === 'liga_uru_2' && (f.id.includes('_reg_') || (f.round >= 8 && f.round <= 33));
}

export function isUruguayBPlayoffFixture(f: Fixture): boolean {
  return f.competition === 'liga_uru_2' && (f.id.includes('_po_') || f.round >= 34);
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
  return sortUruguayTableAUF(
    Array.from(map.values()).map((s) => ({ ...s, form: s.form.slice(-5) }))
  );
}

/**
 * Tabela Anual da Segunda División Profesional (32 jogos: 6 Competencia + 26 Fase Regular).
 * Exclui final do Competencia e playoffs do 3º acesso.
 */
export function computeUruguayBAnnualStandings(
  fixtures: Fixture[] | undefined,
  baseStandings: Standing[] | undefined
): Standing[] {
  const list = (fixtures || []).filter(
    (f) =>
      f.competition === 'liga_uru_2' &&
      !f.id.includes('_comp_final') &&
      !f.id.includes('_po_')
  );
  const ids = new Set<string>((baseStandings || []).map((s) => s.teamId));
  for (const f of list) {
    if (f.homeTeamId && !f.homeTeamId.startsWith('TBD')) ids.add(f.homeTeamId);
    if (f.awayTeamId && !f.awayTeamId.startsWith('TBD')) ids.add(f.awayTeamId);
  }
  return computeStandingsFromFixtures(Array.from(ids), list);
}

export function computeUruguayBCompetenciaGroupStandings(
  fixtures: Fixture[] | undefined,
  group: 'A' | 'B'
): Standing[] {
  const label = group === 'A' ? 'Competencia - Grupo A' : 'Competencia - Grupo B';
  const list = (fixtures || []).filter(
    (f) => isUruguayBCompetenciaGroupFixture(f) && f.groupName === label
  );
  const ids = new Set<string>();
  for (const f of list) {
    if (f.homeTeamId && !f.homeTeamId.startsWith('TBD')) ids.add(f.homeTeamId);
    if (f.awayTeamId && !f.awayTeamId.startsWith('TBD')) ids.add(f.awayTeamId);
  }
  return computeStandingsFromFixtures(Array.from(ids), list);
}

export function computeUruguayBPromedios(
  teamIds: string[],
  currentStandings: Standing[] | undefined,
  history: UruguayPromediosHistory | undefined,
  currentSeasonYear: number
): UruguayPromedioRow[] {
  const effectiveHist = mergeUruguayBPromediosHistory(history);
  const currMap = new Map((currentStandings || []).map((s) => [s.teamId, s]));
  const rows: UruguayPromedioRow[] = teamIds.map((teamId) => {
    const prev = (effectiveHist[teamId] || [])
      .filter((e) => e.seasonYear < currentSeasonYear && e.seasonYear >= currentSeasonYear - 1)
      .slice(-1);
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

export function computeUruguayBPromediosDesc(
  teamIds: string[],
  currentStandings: Standing[] | undefined,
  history: UruguayPromediosHistory | undefined,
  currentSeasonYear: number
): UruguayPromedioRow[] {
  return [...computeUruguayBPromedios(teamIds, currentStandings, history, currentSeasonYear)].sort(
    (a, b) =>
      b.average - a.average ||
      b.totalPoints - a.totalPoints ||
      b.currentPoints - a.currentPoints
  );
}

export function recordUruguayBSeasonIntoPromediosHistory(
  history: UruguayPromediosHistory | undefined,
  seasonStandings: Standing[] | undefined,
  seasonYear: number
): UruguayPromediosHistory {
  const base = mergeUruguayBPromediosHistory(history);
  const next: UruguayPromediosHistory = {};
  for (const [k, v] of Object.entries(base)) {
    next[k] = v.filter((e) => e.seasonYear !== seasonYear && e.seasonYear >= seasonYear - 1);
  }
  for (const s of seasonStandings || []) {
    const arr = next[s.teamId] ? [...next[s.teamId]] : [];
    arr.push({ seasonYear, points: s.points, played: s.played });
    next[s.teamId] = arr.slice(-2);
  }
  return next;
}

function getSingleMatchWinner(f: Fixture | undefined): string | null {
  if (!f || !f.played || f.homeScore === null || f.awayScore === null) return null;
  if (f.homeScore > f.awayScore) return f.homeTeamId;
  if (f.awayScore > f.homeScore) return f.awayTeamId;
  if ((f.penaltiesHome ?? 0) > (f.penaltiesAway ?? 0)) return f.homeTeamId;
  if ((f.penaltiesAway ?? 0) > (f.penaltiesHome ?? 0)) return f.awayTeamId;
  return f.homeTeamId;
}

function getTwoLegWinner(ida: Fixture | undefined, volta: Fixture | undefined): string | null {
  if (!ida || !volta || !ida.played || !volta.played) return null;
  if (ida.homeScore === null || ida.awayScore === null || volta.homeScore === null || volta.awayScore === null) {
    return null;
  }
  const teamA = volta.homeTeamId; // mandante da volta (melhor campanha)
  const teamB = volta.awayTeamId;
  const goalsA = ida.awayScore + volta.homeScore;
  const goalsB = ida.homeScore + volta.awayScore;
  if (goalsA > goalsB) return teamA;
  if (goalsB > goalsA) return teamB;
  if ((volta.penaltiesHome ?? 0) > (volta.penaltiesAway ?? 0)) return teamA;
  if ((volta.penaltiesAway ?? 0) > (volta.penaltiesHome ?? 0)) return teamB;
  return teamA;
}

export interface UruguayBOutcome {
  competenciaChampId: string | null;
  promotedIds: string[]; // 3 clubes: campeão, vice e vencedor dos playoffs
  playoffWinnerId: string | null;
  relegatedIds: string[]; // 2 últimos no promedio
}

export function resolveUruguayBOutcome(
  fixtures: Fixture[] | undefined,
  standings: Standing[] | undefined,
  history: UruguayPromediosHistory | undefined,
  currentSeasonYear: number
): UruguayBOutcome {
  const list = fixtures || [];
  const annual = computeUruguayBAnnualStandings(list, standings);
  const compA = computeUruguayBCompetenciaGroupStandings(list, 'A');
  const compB = computeUruguayBCompetenciaGroupStandings(list, 'B');
  const compFinal = list.find((f) => f.id.includes('_comp_final'));
  const competenciaChampId =
    getSingleMatchWinner(compFinal) || compA[0]?.teamId || compB[0]?.teamId || null;

  const direct1 = annual[0]?.teamId;
  const direct2 = annual[1]?.teamId;
  const finIda = list.find((f) => f.id.includes('_po_final_ida'));
  const finVolta = list.find((f) => f.id.includes('_po_final_volta'));
  const playoffWinnerId =
    getTwoLegWinner(finIda, finVolta) || annual[2]?.teamId || null;

  const promotedIds = Array.from(
    new Set([direct1, direct2, playoffWinnerId].filter((id): id is string => Boolean(id)))
  );
  // Fallback garante 3 promovidos se playoffs empatarem/não terminarem
  for (const r of annual) {
    if (promotedIds.length >= 3) break;
    if (!promotedIds.includes(r.teamId)) promotedIds.push(r.teamId);
  }

  const teamIds = annual.map((r) => r.teamId);
  const relegatedIds = computeUruguayBPromedios(teamIds, annual, history, currentSeasonYear)
    .slice(0, 2)
    .map((r) => r.teamId);

  return {
    competenciaChampId,
    promotedIds,
    playoffWinnerId,
    relegatedIds,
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
 * Gera o calendário da Segunda División Profesional (14 clubes):
 * - Torneo Competencia: 2 grupos de 7 em turno único (R1–R6, mar–abr) + Final única (R7).
 * - Fase Regular: turno e returno entre os 14 clubes (R8–R33, abr–nov).
 * - Playoffs do 3º acesso: SF e Final ida e volta (R34–R37, nov–dez).
 */
export function generateUruguaySegundaSchedule(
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

  const mid = Math.ceil(shuffled.length / 2);
  const groupA = shuffled.slice(0, mid);
  const groupB = shuffled.slice(mid);

  const compARounds = buildSingleRoundRobin(groupA);
  const compBRounds = buildSingleRoundRobin(groupB);
  const compCount = Math.max(compARounds.length, compBRounds.length); // 7 com bye = 6 jogos por clube

  const compStart = `${seasonYear}-03-06`;
  const compEnd = `${seasonYear}-04-18`;
  const compDates = interpolateDates(compStart, compEnd, compCount);

  const fixtures: Fixture[] = [];

  for (let rIdx = 0; rIdx < compCount; rIdx++) {
    const round = rIdx + 1;
    const baseDate = compDates[rIdx];
    const prevDate = rIdx > 0 ? compDates[rIdx - 1] : undefined;
    const nextDate = rIdx < compCount - 1 ? compDates[rIdx + 1] : undefined;
    let mCounter = 0;
    const emitGroup = (matches: Array<[string, string]>, grp: 'A' | 'B') => {
      matches.forEach(([homeId, awayId], localIdx) => {
        const slot = assignVariedMatchDaySlot(
          baseDate,
          mCounter++,
          round,
          37,
          `liga_uru_2_comp_${seasonYear}`,
          {
            minDate: compStart,
            maxDate: compEnd,
            prevRoundBaseDate: prevDate,
            nextRoundBaseDate: nextDate,
            region: 'south_america',
            fallbackTime: localIdx % 2 === 0 ? '15:30' : '18:00',
          }
        );
        fixtures.push({
          id: `liga_uru_2_${seasonYear}_comp_g${grp}_r${round}_m${localIdx}`,
          round,
          competition: 'liga_uru_2',
          groupName: `Competencia - Grupo ${grp}`,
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
    };
    emitGroup(compARounds[rIdx] || [], 'A');
    emitGroup(compBRounds[rIdx] || [], 'B');
  }

  // Final única do Torneo Competencia
  fixtures.push({
    id: `liga_uru_2_${seasonYear}_comp_final`,
    round: compCount + 1,
    competition: 'liga_uru_2',
    groupName: 'Competencia - Final',
    homeTeamId: 'TBD_COMP_A',
    awayTeamId: 'TBD_COMP_B',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${seasonYear}-04-25`,
    time: '16:00',
    stadiumName: 'Estadio Charrúa (Montevidéu)',
    cupPhase: 'Competencia - Final',
  });

  // Fase Regular: turno e returno (26 rodadas)
  const firstHalf = buildSingleRoundRobin(shuffled);
  const secondHalf = firstHalf.map((rm) => rm.map(([a, b]) => [b, a] as [string, string]));
  const regRounds = [...firstHalf, ...secondHalf];
  const regStart = `${seasonYear}-05-02`;
  const regEnd = `${seasonYear}-11-07`;
  const regDates = interpolateDates(regStart, regEnd, regRounds.length);
  const regOffset = compCount + 1;

  regRounds.forEach((matches, rIdx) => {
    const actualRound = regOffset + rIdx + 1;
    const baseDate = regDates[rIdx];
    const prevDate = rIdx > 0 ? regDates[rIdx - 1] : undefined;
    const nextDate = rIdx < regRounds.length - 1 ? regDates[rIdx + 1] : undefined;
    matches.forEach(([homeId, awayId], mIdx) => {
      const slot = assignVariedMatchDaySlot(
        baseDate,
        mIdx,
        actualRound,
        regOffset + regRounds.length + 4,
        `liga_uru_2_reg_${seasonYear}`,
        {
          minDate: regStart,
          maxDate: regEnd,
          prevRoundBaseDate: prevDate,
          nextRoundBaseDate: nextDate,
          region: 'south_america',
          fallbackTime: mIdx % 2 === 0 ? '15:00' : '17:30',
        }
      );
      fixtures.push({
        id: `liga_uru_2_${seasonYear}_reg_r${rIdx + 1}_m${mIdx}`,
        round: actualRound,
        competition: 'liga_uru_2',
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
  });

  // Playoffs do 3º acesso (SF e Final ida e volta)
  const poRound = regOffset + regRounds.length;
  fixtures.push(
    {
      id: `liga_uru_2_${seasonYear}_po_sf1_ida`,
      round: poRound + 1,
      competition: 'liga_uru_2',
      groupName: 'Playoff Acesso - SF',
      homeTeamId: 'TBD_PO_6',
      awayTeamId: 'TBD_PO_3',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-11-14`,
      time: '16:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Playoff Acesso - SF • Ida',
      leg: 1,
    },
    {
      id: `liga_uru_2_${seasonYear}_po_sf2_ida`,
      round: poRound + 1,
      competition: 'liga_uru_2',
      groupName: 'Playoff Acesso - SF',
      homeTeamId: 'TBD_PO_5',
      awayTeamId: 'TBD_PO_4',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-11-14`,
      time: '18:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Playoff Acesso - SF • Ida',
      leg: 1,
    },
    {
      id: `liga_uru_2_${seasonYear}_po_sf1_volta`,
      round: poRound + 2,
      competition: 'liga_uru_2',
      groupName: 'Playoff Acesso - SF',
      homeTeamId: 'TBD_PO_3',
      awayTeamId: 'TBD_PO_6',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-11-21`,
      time: '16:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Playoff Acesso - SF • Volta',
      leg: 2,
    },
    {
      id: `liga_uru_2_${seasonYear}_po_sf2_volta`,
      round: poRound + 2,
      competition: 'liga_uru_2',
      groupName: 'Playoff Acesso - SF',
      homeTeamId: 'TBD_PO_4',
      awayTeamId: 'TBD_PO_5',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-11-21`,
      time: '18:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Playoff Acesso - SF • Volta',
      leg: 2,
    },
    {
      id: `liga_uru_2_${seasonYear}_po_final_ida`,
      round: poRound + 3,
      competition: 'liga_uru_2',
      groupName: 'Playoff Acesso - Final',
      homeTeamId: 'TBD_PO_F2',
      awayTeamId: 'TBD_PO_F1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-11-28`,
      time: '17:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Playoff Acesso - Final • Ida',
      leg: 1,
    },
    {
      id: `liga_uru_2_${seasonYear}_po_final_volta`,
      round: poRound + 4,
      competition: 'liga_uru_2',
      groupName: 'Playoff Acesso - Final',
      homeTeamId: 'TBD_PO_F1',
      awayTeamId: 'TBD_PO_F2',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-12-05`,
      time: '17:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Playoff Acesso - Final • Volta',
      leg: 2,
    }
  );

  return fixtures;
}

export function syncUruguayBPlayoffs(fixtures: Fixture[] | undefined): Fixture[] {
  if (!fixtures || fixtures.length === 0) return [];
  const next = fixtures.map((f) => ({ ...f }));

  // 1. Final do Torneo Competencia
  const compGroups = next.filter(isUruguayBCompetenciaGroupFixture);
  const compDone = compGroups.length > 0 && compGroups.every((f) => f.played);
  const compFinIdx = next.findIndex((f) => f.id.includes('_comp_final'));
  if (compDone && compFinIdx >= 0 && !next[compFinIdx].played) {
    const gA = computeUruguayBCompetenciaGroupStandings(next, 'A');
    const gB = computeUruguayBCompetenciaGroupStandings(next, 'B');
    if (gA[0] && gB[0]) {
      next[compFinIdx].homeTeamId = gA[0].teamId;
      next[compFinIdx].awayTeamId = gB[0].teamId;
    }
  }

  // 2. Playoffs do 3º acesso (3º ao 6º; campeão do Competencia garante vaga se estiver fora do G-6)
  const regFixes = next.filter(isUruguayBRegularFixture);
  const regDone = regFixes.length > 0 && regFixes.every((f) => f.played);
  const sf1Ida = next.find((f) => f.id.includes('_po_sf1_ida'));
  const sf1Volta = next.find((f) => f.id.includes('_po_sf1_volta'));
  const sf2Ida = next.find((f) => f.id.includes('_po_sf2_ida'));
  const sf2Volta = next.find((f) => f.id.includes('_po_sf2_volta'));
  const fIda = next.find((f) => f.id.includes('_po_final_ida'));
  const fVolta = next.find((f) => f.id.includes('_po_final_volta'));

  if (regDone && sf1Ida && sf1Volta && sf2Ida && sf2Volta && sf1Ida.homeTeamId.startsWith('TBD')) {
    const annual = computeUruguayBAnnualStandings(next, undefined);
    const directIds = new Set(annual.slice(0, 2).map((r) => r.teamId));
    const compChamp = compFinIdx >= 0 ? getSingleMatchWinner(next[compFinIdx]) : null;

    let qualifiers = annual.slice(2, 6).map((r) => r.teamId);
    if (
      compChamp &&
      !directIds.has(compChamp) &&
      !qualifiers.includes(compChamp) &&
      qualifiers.length >= 4
    ) {
      qualifiers[3] = compChamp;
    }

    if (qualifiers.length >= 4) {
      sf1Ida.homeTeamId = qualifiers[3];
      sf1Ida.awayTeamId = qualifiers[0];
      sf1Volta.homeTeamId = qualifiers[0];
      sf1Volta.awayTeamId = qualifiers[3];
      sf2Ida.homeTeamId = qualifiers[2];
      sf2Ida.awayTeamId = qualifiers[1];
      sf2Volta.homeTeamId = qualifiers[1];
      sf2Volta.awayTeamId = qualifiers[2];
    }
  }

  if (fIda && fVolta && !fIda.played && fIda.homeTeamId.startsWith('TBD')) {
    const w1 = getTwoLegWinner(sf1Ida, sf1Volta);
    const w2 = getTwoLegWinner(sf2Ida, sf2Volta);
    if (w1 && w2) {
      fIda.homeTeamId = w2;
      fIda.awayTeamId = w1;
      fVolta.homeTeamId = w1;
      fVolta.awayTeamId = w2;
    }
  }

  return next;
}

export function ensureUruguaySegundaFixtures(
  existingFixtures: Fixture[] | undefined,
  leagueClubs: Club[],
  seasonYear: number = 2027
): Fixture[] {
  const list = existingFixtures || [];
  const hasComp = list.some((f) => f.id.includes('_comp_'));
  const hasReg = list.some((f) => f.id.includes('_reg_'));
  const hasPo = list.some((f) => f.id.includes('_po_final_volta'));
  if (list.length >= 200 && hasComp && hasReg && hasPo) {
    return syncUruguayBPlayoffs(list);
  }
  return generateUruguaySegundaSchedule(leagueClubs, seasonYear);
}
