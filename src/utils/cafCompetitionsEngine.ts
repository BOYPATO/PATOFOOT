import { Club, Fixture, Standing, WorldCupId, WorldLeagueId } from '../types/game';
import { getCafCompetitionCalendarDates } from './calendarUtils';
import { withWorldGuestClubs } from './intercontinentalEngine';
import { resolveSudanChampionId } from './sudanPremierEngine';
import { getClubWorldLeagueId } from './worldLeaguesEngine';

export const CURRENT_CAF_CHAMPIONS_2026_VERSION = 1;
export const CURRENT_CAF_CONFEDERATION_2026_VERSION = 1;

export interface CafCountrySpec {
  leagueId: WorldLeagueId;
  cupId: WorldCupId;
  country: string;
  code: string;
}

/**
 * Exatamente os 16 países africanos e suas respectivas ligas/copas nacionais:
 * - Liga dos Campeões da África (1º escalão): 2 vagas por país (Campeão + Vice-campeão da Liga Nacional) = 32 clubes
 * - Copa das Confederações da África (2º escalão): 2 vagas por país (Campeão da Copa Nacional + 3º lugar da Liga Nacional) = 32 clubes
 */
export const AFRICA_CAF_COUNTRIES: CafCountrySpec[] = [
  { leagueId: 'egy_premier', cupId: 'wl_cup_egy', country: 'Egito', code: 'EGY' },
  { leagueId: 'mar_botola', cupId: 'wl_cup_mar', country: 'Marrocos', code: 'MAR' },
  { leagueId: 'alg_ligue1', cupId: 'wl_cup_alg', country: 'Argélia', code: 'ALG' },
  { leagueId: 'rsa_psl', cupId: 'wl_cup_rsa', country: 'África do Sul', code: 'RSA' },
  { leagueId: 'tan_premier', cupId: 'wl_cup_tan', country: 'Tanzânia', code: 'TAN' },
  { leagueId: 'tun_ligue1', cupId: 'wl_cup_tun', country: 'Tunísia', code: 'TUN' },
  { leagueId: 'cod_linafoot', cupId: 'wl_cup_cod', country: 'RD Congo', code: 'COD' },
  { leagueId: 'ang_girabola', cupId: 'wl_cup_ang', country: 'Angola', code: 'ANG' },
  { leagueId: 'sud_premier', cupId: 'wl_cup_sud', country: 'Sudão', code: 'SUD' },
  { leagueId: 'mli_premiere', cupId: 'wl_cup_mli', country: 'Mali', code: 'MLI' },
  { leagueId: 'civ_ligue1', cupId: 'wl_cup_civ', country: 'Costa do Marfim', code: 'CIV' },
  { leagueId: 'nga_npfl', cupId: 'wl_cup_nga', country: 'Nigéria', code: 'NGA' },
  { leagueId: 'gha_premier', cupId: 'wl_cup_gha', country: 'Gana', code: 'GHA' },
  { leagueId: 'sen_ligue1', cupId: 'wl_cup_sen', country: 'Senegal', code: 'SEN' },
  { leagueId: 'cmr_elite1', cupId: 'wl_cup_cmr', country: 'Camarões', code: 'CMR' },
  { leagueId: 'moz_mocambola', cupId: 'wl_cup_moz', country: 'Moçambique', code: 'MOZ' },
];

export const CAF_GROUP_NAMES = [
  'Grupo A',
  'Grupo B',
  'Grupo C',
  'Grupo D',
  'Grupo E',
  'Grupo F',
  'Grupo G',
  'Grupo H',
] as const;

export interface CafCountryPair {
  leagueId: WorldLeagueId;
  country: string;
  clubIds: [string, string];
}

export interface CafQualificationPlan {
  championsClubIds: string[]; // 32 clubes (16 países × 2)
  confederationClubIds: string[]; // 32 clubes (16 países × 2)
  championsPairs: CafCountryPair[];
  confederationPairs: CafCountryPair[];
  countryByClubId: Record<string, WorldLeagueId>;
}

function getClubStrengthScore(club?: Club): number {
  if (!club) return 60;
  const ovr =
    club.squad && club.squad.length > 0
      ? [...club.squad]
          .sort((a, b) => b.overall - a.overall)
          .slice(0, 11)
          .reduce((acc, p) => acc + p.overall, 0) / Math.min(11, club.squad.length)
      : 65;
  return ovr + club.reputation * 2;
}

function sortStandingsOrder(rows: Standing[], clubsMap: Map<string, Club>): string[] {
  return [...rows]
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.won !== a.won) return b.won - a.won;
      if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
      if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
      return getClubStrengthScore(clubsMap.get(b.teamId)) - getClubStrengthScore(clubsMap.get(a.teamId));
    })
    .map((r) => r.teamId);
}

export function resolveCafSingleMatchWinner(f?: Fixture): string | null {
  if (!f || !f.played || f.homeTeamId === 'tbd' || f.awayTeamId === 'tbd') return null;
  if (f.aggregateWinnerId) return f.aggregateWinnerId;
  const hs = f.homeScore ?? 0;
  const as = f.awayScore ?? 0;
  if (hs > as) return f.homeTeamId;
  if (as > hs) return f.awayTeamId;
  if (typeof f.penaltiesHome === 'number' && typeof f.penaltiesAway === 'number') {
    if (f.penaltiesHome > f.penaltiesAway) return f.homeTeamId;
    if (f.penaltiesAway > f.penaltiesHome) return f.awayTeamId;
  }
  return f.homeTeamId;
}

export function resolveCafTwoLegWinner(leg1?: Fixture, leg2?: Fixture): string | null {
  if (!leg1?.played || !leg2?.played) return null;
  if (leg2.aggregateWinnerId) return leg2.aggregateWinnerId;
  const t1 = leg2.homeTeamId; // Mandante da volta (melhor campanha)
  const t2 = leg2.awayTeamId;
  const leg1T1Score = leg1.homeTeamId === t1 ? (leg1.homeScore ?? 0) : (leg1.awayScore ?? 0);
  const leg1T2Score = leg1.homeTeamId === t2 ? (leg1.homeScore ?? 0) : (leg1.awayScore ?? 0);
  const s1 = leg1T1Score + (leg2.homeScore ?? 0);
  const s2 = leg1T2Score + (leg2.awayScore ?? 0);
  if (s1 > s2) return t1;
  if (s2 > s1) return t2;
  if (typeof leg2.penaltiesHome === 'number' && typeof leg2.penaltiesAway === 'number') {
    if (leg2.penaltiesHome > leg2.penaltiesAway) return leg2.homeTeamId;
    if (leg2.penaltiesAway > leg2.penaltiesHome) return leg2.awayTeamId;
  }
  return t1;
}

function resolveDomesticCupFinalists(fixtures?: Fixture[]): {
  winnerId: string | null;
  runnerUpId: string | null;
} {
  if (!fixtures || fixtures.length === 0) return { winnerId: null, runnerUpId: null };

  const isPureFinalPhase = (cupPhase?: string): boolean => {
    const lower = (cupPhase || '').toLowerCase();
    return (
      lower.includes('final') &&
      !lower.includes('semi') &&
      !lower.includes('oitava') &&
      !lower.includes('quarta') &&
      !lower.includes('16-avos') &&
      !lower.includes('32-avos')
    );
  };

  const singleFinal = fixtures.find(
    (f) => !f.leg && (f.id.endsWith('_final') || isPureFinalPhase(f.cupPhase))
  );
  if (singleFinal && singleFinal.played) {
    const winnerId = resolveCafSingleMatchWinner(singleFinal);
    if (!winnerId) return { winnerId: null, runnerUpId: null };
    const runnerUpId =
      singleFinal.homeTeamId === winnerId ? singleFinal.awayTeamId : singleFinal.homeTeamId;
    return { winnerId, runnerUpId };
  }

  const finalVolta = fixtures.find(
    (f) => f.leg === 2 && (f.id.endsWith('_final_volta') || f.id.endsWith('_final_2') || isPureFinalPhase(f.cupPhase))
  );
  if (finalVolta && finalVolta.played) {
    const finalIda = fixtures.find(
      (f) =>
        f.leg === 1 &&
        (f.id.endsWith('_final_ida') ||
          f.id.endsWith('_final_1') ||
          isPureFinalPhase(f.cupPhase) ||
          (f.homeTeamId === finalVolta.awayTeamId && f.awayTeamId === finalVolta.homeTeamId))
    );
    const winnerId = finalIda
      ? resolveCafTwoLegWinner(finalIda, finalVolta)
      : resolveCafSingleMatchWinner(finalVolta);
    if (!winnerId) return { winnerId: null, runnerUpId: null };
    const runnerUpId =
      finalVolta.homeTeamId === winnerId ? finalVolta.awayTeamId : finalVolta.homeTeamId;
    return { winnerId, runnerUpId };
  }

  return { winnerId: null, runnerUpId: null };
}

function getOrderedCountryLeagueIds(
  leagueId: WorldLeagueId,
  allClubs: Club[],
  clubsMap: Map<string, Club>,
  standingsWorldLeagues?: Partial<Record<WorldLeagueId, Standing[]>>,
  fixturesWorldLeagues?: Partial<Record<WorldLeagueId, Fixture[]>>
): string[] {
  const rows = standingsWorldLeagues?.[leagueId] || [];
  const hasPlayed = rows.some((r) => r.played > 0);
  const fromTable = hasPlayed ? sortStandingsOrder(rows, clubsMap) : [];
  const fallback = allClubs
    .filter((c) => getClubWorldLeagueId(c) === leagueId)
    .sort((a, b) => getClubStrengthScore(b) - getClubStrengthScore(a))
    .map((c) => c.id);

  const baseOrder = Array.from(new Set([...fromTable, ...fallback])).filter((id) => clubsMap.has(id));

  if (leagueId !== 'sud_premier') {
    return baseOrder;
  }

  // Sudão: campeão e vice vêm dos Playoffs (Ida e Volta) quando encerrados
  const sudFixtures = fixturesWorldLeagues?.['sud_premier'] || [];
  const sudChamp = resolveSudanChampionId(sudFixtures);
  const fVolta = sudFixtures.find((f) => f.id === 'sud_premier_po_final_volta');
  const sudRunner =
    sudChamp && fVolta && fVolta.played
      ? fVolta.homeTeamId === sudChamp
        ? fVolta.awayTeamId
        : fVolta.homeTeamId
      : undefined;

  const prioritized: string[] = [];
  if (sudChamp && clubsMap.has(sudChamp)) prioritized.push(sudChamp);
  if (sudRunner && clubsMap.has(sudRunner) && !prioritized.includes(sudRunner)) {
    prioritized.push(sudRunner);
  }
  return Array.from(new Set([...prioritized, ...baseOrder]));
}

/**
 * Seleciona os 64 clubes africanos (32 na Liga dos Campeões da África + 32 na Copa das Confederações da África)
 * seguindo exatamente a distribuição de vagas de VAGAS_AFRICA:
 * - Cada um dos 16 países recebe 2 vagas na Liga dos Campeões (Campeão + Vice da Liga Nacional)
 * - Cada um dos 16 países recebe 2 vagas na Copa das Confederações (Campeão da Copa Nacional + 3º lugar da Liga Nacional)
 */
export function computeCafContinentalQualifiers(params: {
  clubs: Club[];
  standingsWorldLeagues?: Partial<Record<WorldLeagueId, Standing[]>>;
  fixturesWorldLeagues?: Partial<Record<WorldLeagueId, Fixture[]>>;
  fixturesWorldCups?: Partial<Record<WorldCupId, Fixture[]>>;
}): CafQualificationPlan {
  const allClubs = withWorldGuestClubs(params.clubs);
  const clubsMap = new Map<string, Club>(allClubs.map((c) => [c.id, c]));

  const championsClubIds: string[] = [];
  const confederationClubIds: string[] = [];
  const championsPairs: CafCountryPair[] = [];
  const confederationPairs: CafCountryPair[] = [];
  const countryByClubId: Record<string, WorldLeagueId> = {};
  const usedGlobal = new Set<string>();

  for (const spec of AFRICA_CAF_COUNTRIES) {
    const ordered = getOrderedCountryLeagueIds(
      spec.leagueId,
      allClubs,
      clubsMap,
      params.standingsWorldLeagues,
      params.fixturesWorldLeagues
    );
    const { winnerId: cupWinner, runnerUpId: cupRunnerUp } = resolveDomesticCupFinalists(
      params.fixturesWorldCups?.[spec.cupId]
    );

    // 1) Liga dos Campeões da África: Campeão + Vice-campeão da Liga Nacional
    const champPair: string[] = [];
    for (const id of ordered) {
      if (champPair.length >= 2) break;
      if (!usedGlobal.has(id)) {
        champPair.push(id);
        usedGlobal.add(id);
        countryByClubId[id] = spec.leagueId;
      }
    }

    // 2) Copa das Confederações da África: Campeão da Copa Nacional + 3º lugar da Liga Nacional
    //    (com repescagem limpa para o 4º da Liga ou vice da Copa caso o campeão da Copa já esteja na Champions)
    const confedPair: string[] = [];
    if (cupWinner && clubsMap.has(cupWinner) && !usedGlobal.has(cupWinner)) {
      confedPair.push(cupWinner);
      usedGlobal.add(cupWinner);
      countryByClubId[cupWinner] = spec.leagueId;
    }

    for (const id of ordered) {
      if (confedPair.length >= 2) break;
      if (!usedGlobal.has(id)) {
        confedPair.push(id);
        usedGlobal.add(id);
        countryByClubId[id] = spec.leagueId;
      }
    }

    if (confedPair.length < 2 && cupRunnerUp && clubsMap.has(cupRunnerUp) && !usedGlobal.has(cupRunnerUp)) {
      confedPair.push(cupRunnerUp);
      usedGlobal.add(cupRunnerUp);
      countryByClubId[cupRunnerUp] = spec.leagueId;
    }

    if (champPair.length === 2) {
      championsClubIds.push(...champPair);
      championsPairs.push({
        leagueId: spec.leagueId,
        country: spec.country,
        clubIds: [champPair[0], champPair[1]],
      });
    }

    if (confedPair.length === 2) {
      confederationClubIds.push(...confedPair);
      confederationPairs.push({
        leagueId: spec.leagueId,
        country: spec.country,
        clubIds: [confedPair[0], confedPair[1]],
      });
    }
  }

  return {
    championsClubIds,
    confederationClubIds,
    championsPairs,
    confederationPairs,
    countryByClubId,
  };
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Distribui os 32 clubes (16 países × 2 clubes) em 8 grupos de 4 clubes (Grupo A..Grupo H),
 * garantindo matematicamente que DOIS CLUBES DO MESMO PAÍS NUNCA CAIAM NO MESMO GRUPO.
 */
export function buildCafCountrySeparatedGroups(
  pairs: CafCountryPair[],
  countryByClubId: Record<string, WorldLeagueId>,
  shuffle: boolean = true
): Record<string, string[]> {
  const resolveCountry = (clubId: string): string => countryByClubId[clubId] || clubId;
  const orderedPairs = shuffle ? shuffleArray(pairs) : [...pairs];

  // Se houver exatamente 16 pares com 2 clubes por país, garantimos 0 conflitos por busca + fallback cíclico
  if (orderedPairs.length === 16) {
    const pot1 = shuffle ? shuffleArray(orderedPairs.map((p) => p.clubIds[0])) : orderedPairs.map((p) => p.clubIds[0]);
    const pot2Pool = orderedPairs.map((p) => p.clubIds[1]);

    for (let attempt = 0; attempt < 250; attempt++) {
      const baseGroups: string[][] = Array.from({ length: 8 }, (_, idx) => [
        pot1[idx * 2],
        pot1[idx * 2 + 1],
      ]);
      const baseCountries: Array<Set<string>> = baseGroups.map(
        (g) => new Set(g.map((id) => resolveCountry(id)))
      );

      const candidatePot2 = shuffle ? shuffleArray(pot2Pool) : [...pot2Pool];
      const remSlots = new Array<number>(8).fill(2);

      const backtrack = (idx: number): boolean => {
        if (idx >= candidatePot2.length) return true;
        const clubId = candidatePot2[idx];
        const country = resolveCountry(clubId);

        const groupOrder = shuffle
          ? shuffleArray([0, 1, 2, 3, 4, 5, 6, 7])
          : [0, 1, 2, 3, 4, 5, 6, 7];

        for (const gIdx of groupOrder) {
          if (remSlots[gIdx] <= 0) continue;
          if (baseCountries[gIdx].has(country)) continue;

          baseGroups[gIdx].push(clubId);
          baseCountries[gIdx].add(country);
          remSlots[gIdx]--;

          if (backtrack(idx + 1)) return true;

          remSlots[gIdx]++;
          baseCountries[gIdx].delete(country);
          baseGroups[gIdx].pop();
        }
        return false;
      };

      if (backtrack(0)) {
        const result: Record<string, string[]> = {};
        CAF_GROUP_NAMES.forEach((gName, idx) => {
          result[gName] = baseGroups[idx];
        });
        return result;
      }
    }

    // Fallback determinístico 100% livre de conflito: deslocamento cíclico de pares
    const fallbackResult: Record<string, string[]> = {};
    for (let g = 0; g < 8; g++) {
      const pA = orderedPairs[g * 2];
      const pB = orderedPairs[g * 2 + 1];
      const pC = orderedPairs[(g * 2 + 2) % 16];
      const pD = orderedPairs[(g * 2 + 3) % 16];
      fallbackResult[CAF_GROUP_NAMES[g]] = [
        pA.clubIds[0],
        pB.clubIds[0],
        pC.clubIds[1],
        pD.clubIds[1],
      ];
    }
    return fallbackResult;
  }

  // Fallback genérico caso haja menos/mais pares
  const flatClubs = orderedPairs.flatMap((p) => p.clubIds);
  const generic: Record<string, string[]> = {};
  CAF_GROUP_NAMES.forEach((gName, gIdx) => {
    generic[gName] = flatClubs.slice(gIdx * 4, (gIdx + 1) * 4);
  });
  return generic;
}

const CAF_GROUP_ROUNDS_PAIRINGS: Array<Array<[number, number]>> = [
  [[0, 3], [1, 2]], // R1
  [[3, 1], [2, 0]], // R2
  [[0, 1], [3, 2]], // R3
  [[3, 0], [2, 1]], // R4
  [[1, 3], [0, 2]], // R5
  [[1, 0], [2, 3]], // R6
];

const CAF_GROUP_MATCH_TIMES = ['16:00', '18:30', '20:00'];

function generateCafTournamentByParams(params: {
  rawClubs: Club[];
  pairs: CafCountryPair[];
  countryByClubId: Record<string, WorldLeagueId>;
  seasonYear: number;
  competition: 'caf_champions' | 'caf_confederation';
  idPrefix: 'caf' | 'caf2';
  fixedGroups?: Record<string, string[]>;
}): { fixtures: Fixture[]; standings: Standing[] } {
  const allClubs = withWorldGuestClubs(params.rawClubs);
  const clubsMap = new Map<string, Club>(allClubs.map((c) => [c.id, c]));
  const cal = getCafCompetitionCalendarDates(params.seasonYear);
  const prefix = params.idPrefix;
  const comp = params.competition;

  const groupsMap =
    params.fixedGroups && Object.keys(params.fixedGroups).length === 8
      ? params.fixedGroups
      : buildCafCountrySeparatedGroups(params.pairs, params.countryByClubId, true);

  const standings: Standing[] = [];
  const groupFixtures: Fixture[] = [];

  CAF_GROUP_NAMES.forEach((groupName, gIdx) => {
    const teamIds = groupsMap[groupName] || [];
    teamIds.forEach((teamId) => {
      standings.push({
        teamId,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDifference: 0,
        points: 0,
        form: [],
        group: groupName,
      });
    });

    if (teamIds.length < 4) return;

    for (let rIdx = 0; rIdx < 6; rIdx++) {
      const round = rIdx + 1;
      const windowDays = cal.groupWindows[rIdx]?.days || [cal.groupWindows[0].start, cal.groupWindows[0].start, cal.groupWindows[0].end];
      const pairings = CAF_GROUP_ROUNDS_PAIRINGS[rIdx];

      pairings.forEach(([hIdx, aIdx], mIdx) => {
        const homeTeamId = teamIds[hIdx];
        const awayTeamId = teamIds[aIdx];
        const daySlotIdx = (gIdx + mIdx) % 3;
        const date = windowDays[daySlotIdx] || windowDays[1];
        const time = CAF_GROUP_MATCH_TIMES[(gIdx * 2 + mIdx) % CAF_GROUP_MATCH_TIMES.length];

        groupFixtures.push({
          id: `${prefix}_${params.seasonYear}_g${gIdx}_r${round}_m${mIdx}`,
          round,
          competition: comp,
          cupPhase: `Fase de Grupos · ${round}ª Rodada`,
          groupName,
          homeTeamId,
          awayTeamId,
          homeScore: null,
          awayScore: null,
          played: false,
          date,
          time,
          stadiumName: clubsMap.get(homeTeamId)?.stadium.name || 'Estádio Africano',
        });
      });
    }
  });

  // Oitavas de Final (8 confrontos Ida e Volta: Rounds 7 & 8)
  const r16Fixtures: Fixture[] = [];
  for (let i = 1; i <= 8; i++) {
    const dayIdx = (i - 1) % 3;
    const matchTime = i % 2 === 0 ? '19:00' : '16:30';
    r16Fixtures.push({
      id: `${prefix}_r16_${i}_1`,
      round: 7,
      competition: comp,
      cupPhase: 'Oitavas de Final',
      groupName: `Oitavas · Jogo ${i} (Ida)`,
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.r16IdaWindow[dayIdx],
      time: matchTime,
      stadiumName: 'A definir (Ida)',
    });
    r16Fixtures.push({
      id: `${prefix}_r16_${i}_2`,
      round: 8,
      competition: comp,
      cupPhase: 'Oitavas de Final',
      groupName: `Oitavas · Jogo ${i} (Volta)`,
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.r16VoltaWindow[dayIdx],
      time: matchTime,
      stadiumName: 'A definir (Volta)',
    });
  }

  // Quartas de Final (4 confrontos Ida e Volta: Rounds 9 & 10)
  const qfFixtures: Fixture[] = [];
  for (let i = 1; i <= 4; i++) {
    const dayIdx = i <= 2 ? i : i - 2; // Sab/Dom distribution across the 3-day Fri-Sun window
    const matchTime = i % 2 === 0 ? '19:30' : '16:30';
    qfFixtures.push({
      id: `${prefix}_qf_${i}_1`,
      round: 9,
      competition: comp,
      cupPhase: 'Quartas de Final',
      groupName: `Quartas · Jogo ${i} (Ida)`,
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.qfIdaWindow[dayIdx % 3],
      time: matchTime,
      stadiumName: 'A definir (Ida)',
    });
    qfFixtures.push({
      id: `${prefix}_qf_${i}_2`,
      round: 10,
      competition: comp,
      cupPhase: 'Quartas de Final',
      groupName: `Quartas · Jogo ${i} (Volta)`,
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.qfVoltaWindow[dayIdx % 3],
      time: matchTime,
      stadiumName: 'A definir (Volta)',
    });
  }

  // Semifinais (2 confrontos Ida e Volta: Rounds 11 & 12)
  const sfFixtures: Fixture[] = [];
  for (let i = 1; i <= 2; i++) {
    sfFixtures.push({
      id: `${prefix}_sf_${i}_1`,
      round: 11,
      competition: comp,
      cupPhase: 'Semifinal',
      groupName: `Semifinal · Jogo ${i} (Ida)`,
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.sfIdaWindow[i], // Sábado e Domingo
      time: '18:00',
      stadiumName: 'A definir (Ida)',
    });
    sfFixtures.push({
      id: `${prefix}_sf_${i}_2`,
      round: 12,
      competition: comp,
      cupPhase: 'Semifinal',
      groupName: `Semifinal · Jogo ${i} (Volta)`,
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.sfVoltaWindow[i],
      time: '18:00',
      stadiumName: 'A definir (Volta)',
    });
  }

  // Grande Final (Ida e Volta: Rounds 13 & 14 — 09/05 e 31/05)
  const finalFixtures: Fixture[] = [
    {
      id: `${prefix}_final_1`,
      round: 13,
      competition: comp,
      cupPhase: 'Grande Final',
      groupName: 'Grande Final (Ida)',
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.finalIdaDate,
      time: '17:00',
      stadiumName: 'A definir (Ida)',
    },
    {
      id: `${prefix}_final_2`,
      round: 14,
      competition: comp,
      cupPhase: 'Grande Final',
      groupName: 'Grande Final (Volta)',
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.finalVoltaDate,
      time: '17:00',
      stadiumName: 'A definir (Volta)',
    },
  ];

  return {
    fixtures: [...groupFixtures, ...r16Fixtures, ...qfFixtures, ...sfFixtures, ...finalFixtures],
    standings,
  };
}

/**
 * Gera a temporada completa da Liga dos Campeões da África (`caf_champions`).
 */
export function generateCafChampionsFixtures(
  rawClubs: Club[],
  seasonYear: number = 2026,
  standingsWorldLeagues?: Partial<Record<WorldLeagueId, Standing[]>>,
  fixturesWorldLeagues?: Partial<Record<WorldLeagueId, Fixture[]>>,
  fixturesWorldCups?: Partial<Record<WorldCupId, Fixture[]>>,
  fixedGroups?: Record<string, string[]>
): { fixtures: Fixture[]; standings: Standing[] } {
  const plan = computeCafContinentalQualifiers({
    clubs: rawClubs,
    standingsWorldLeagues,
    fixturesWorldLeagues,
    fixturesWorldCups,
  });

  return generateCafTournamentByParams({
    rawClubs,
    pairs: plan.championsPairs,
    countryByClubId: plan.countryByClubId,
    seasonYear,
    competition: 'caf_champions',
    idPrefix: 'caf',
    fixedGroups,
  });
}

/**
 * Gera a temporada completa da Copa das Confederações da África (`caf_confederation`).
 */
export function generateCafConfederationFixtures(
  rawClubs: Club[],
  seasonYear: number = 2026,
  standingsWorldLeagues?: Partial<Record<WorldLeagueId, Standing[]>>,
  fixturesWorldLeagues?: Partial<Record<WorldLeagueId, Fixture[]>>,
  fixturesWorldCups?: Partial<Record<WorldCupId, Fixture[]>>,
  fixedGroups?: Record<string, string[]>
): { fixtures: Fixture[]; standings: Standing[] } {
  const plan = computeCafContinentalQualifiers({
    clubs: rawClubs,
    standingsWorldLeagues,
    fixturesWorldLeagues,
    fixturesWorldCups,
  });

  return generateCafTournamentByParams({
    rawClubs,
    pairs: plan.confederationPairs,
    countryByClubId: plan.countryByClubId,
    seasonYear,
    competition: 'caf_confederation',
    idPrefix: 'caf2',
    fixedGroups,
  });
}

const CAF_R16_GROUP_PAIRINGS: Array<[string, string]> = [
  ['Grupo A', 'Grupo B'],
  ['Grupo C', 'Grupo D'],
  ['Grupo E', 'Grupo F'],
  ['Grupo G', 'Grupo H'],
  ['Grupo B', 'Grupo A'],
  ['Grupo D', 'Grupo C'],
  ['Grupo F', 'Grupo E'],
  ['Grupo H', 'Grupo G'],
];

function syncCafBracketByPrefix(
  fixtures: Fixture[],
  standings: Standing[],
  clubsMap: Map<string, Club>,
  idPrefix: 'caf' | 'caf2'
): Fixture[] {
  if (fixtures.length === 0) return fixtures;

  const updated = fixtures.map((f) => ({ ...f }));
  const groupFixtures = updated.filter((f) => f.round <= 6 && !f.leg);
  const allGroupDone = groupFixtures.length >= 96 && groupFixtures.every((f) => f.played);

  const assignTwoLegPair = (baseId: string, firstHostId: string, secondHostId: string) => {
    const leg1 = updated.find((f) => f.id === `${baseId}_1`);
    const leg2 = updated.find((f) => f.id === `${baseId}_2`);
    if (leg1 && leg1.homeTeamId === 'tbd') {
      leg1.homeTeamId = firstHostId;
      leg1.awayTeamId = secondHostId;
      leg1.stadiumName = clubsMap.get(firstHostId)?.stadium.name || leg1.stadiumName;
    }
    if (leg2 && leg2.homeTeamId === 'tbd') {
      leg2.homeTeamId = secondHostId;
      leg2.awayTeamId = firstHostId;
      leg2.stadiumName = clubsMap.get(secondHostId)?.stadium.name || leg2.stadiumName;
    }
  };

  if (allGroupDone) {
    const rankedByGroup = new Map<string, Standing[]>();
    for (const gName of CAF_GROUP_NAMES) {
      const rows = standings
        .filter((s) => s.group === gName)
        .sort((a, b) => {
          if (b.points !== a.points) return b.points - a.points;
          if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
          if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
          if (b.won !== a.won) return b.won - a.won;
          return getClubStrengthScore(clubsMap.get(b.teamId)) - getClubStrengthScore(clubsMap.get(a.teamId));
        });
      rankedByGroup.set(gName, rows);
    }

    CAF_R16_GROUP_PAIRINGS.forEach(([winnerGroup, runnerGroup], idx) => {
      const firstRow = rankedByGroup.get(winnerGroup)?.[0];
      const secondRow = rankedByGroup.get(runnerGroup)?.[1];
      if (firstRow && secondRow) {
        // 2º colocado manda a Ida, 1º colocado manda a Volta
        assignTwoLegPair(`${idPrefix}_r16_${idx + 1}`, secondRow.teamId, firstRow.teamId);
      }
    });
  }

  const getTieWinner = (baseId: string): string | null => {
    const leg1 = updated.find((f) => f.id === `${baseId}_1`);
    const leg2 = updated.find((f) => f.id === `${baseId}_2`);
    return resolveCafTwoLegWinner(leg1, leg2);
  };

  // Oitavas -> Quartas
  for (let qIdx = 1; qIdx <= 4; qIdx++) {
    const wA = getTieWinner(`${idPrefix}_r16_${qIdx * 2 - 1}`);
    const wB = getTieWinner(`${idPrefix}_r16_${qIdx * 2}`);
    if (wA && wB) {
      assignTwoLegPair(`${idPrefix}_qf_${qIdx}`, wA, wB);
    }
  }

  // Quartas -> Semifinais
  for (let sIdx = 1; sIdx <= 2; sIdx++) {
    const wA = getTieWinner(`${idPrefix}_qf_${sIdx * 2 - 1}`);
    const wB = getTieWinner(`${idPrefix}_qf_${sIdx * 2}`);
    if (wA && wB) {
      assignTwoLegPair(`${idPrefix}_sf_${sIdx}`, wA, wB);
    }
  }

  // Semifinais -> Grande Final (Ida e Volta)
  const sf1W = getTieWinner(`${idPrefix}_sf_1`);
  const sf2W = getTieWinner(`${idPrefix}_sf_2`);
  if (sf1W && sf2W) {
    assignTwoLegPair(`${idPrefix}_final`, sf1W, sf2W);
  }

  return updated;
}

export function syncCafChampionsBracket(
  fixtures: Fixture[],
  standings: Standing[],
  clubsMap: Map<string, Club>
): Fixture[] {
  return syncCafBracketByPrefix(fixtures, standings, clubsMap, 'caf');
}

export function syncCafConfederationBracket(
  fixtures: Fixture[],
  standings: Standing[],
  clubsMap: Map<string, Club>
): Fixture[] {
  return syncCafBracketByPrefix(fixtures, standings, clubsMap, 'caf2');
}

export function resolveCafCountryByClubId(
  clubIds: string[],
  allClubs: Club[],
  fallback?: Record<string, WorldLeagueId>
): Record<string, WorldLeagueId> {
  const clubsMap = new Map<string, Club>(withWorldGuestClubs(allClubs).map((c) => [c.id, c]));
  const result: Record<string, WorldLeagueId> = {};
  for (const id of clubIds) {
    const club = clubsMap.get(id);
    const detected = club ? getClubWorldLeagueId(club) : undefined;
    if (detected) {
      result[id] = detected;
    } else if (fallback?.[id]) {
      result[id] = fallback[id];
    }
  }
  return result;
}

