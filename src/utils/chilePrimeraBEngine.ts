import type { Club, Fixture, Standing } from '../types/game';
import { assignVariedMatchDaySlot, getRoundDate, getSeasonStartDate } from './calendarUtils';

export const CURRENT_CHILE_SEGUNDA_VERSION = 1;

// Rebaixados da Liga de Primera (2026 -> 2027)
const DEFAULT_CHILE_2027_RELEGATED_TO_TIER2 = new Set<string>(['ula', 'chi_udc']);
// Promovidos da Primera B para a Liga de Primera (2026 -> 2027)
const DEFAULT_CHILE_2027_PROMOTED_TO_TIER1 = new Set<string>([
  'sa_chi2_cobreloa',
  'sa_chi2_san_luis',
]);
// Rebaixado da Primera B para a 3ª divisão (2026 -> 2027)
const DEFAULT_CHILE_2027_RELEGATED_TO_TIER3 = new Set<string>(['sa_chi2_rangers']);

/**
 * Resolve o tier chileno inicial (temporada 2027) de um clube caso ainda não tenha `chileLeagueTier`.
 * 1 = Liga de Primera, 2 = Primera B (Liga de Ascenso), 3 = Segunda División Profesional
 */
export function resolveDefaultChile2027Tier(
  club: Pick<Club, 'id' | 'country' | 'division' | 'chileLeagueTier'>
): 1 | 2 | 3 {
  if (club.chileLeagueTier === 1 || club.chileLeagueTier === 2 || club.chileLeagueTier === 3) {
    return club.chileLeagueTier;
  }
  if (DEFAULT_CHILE_2027_PROMOTED_TO_TIER1.has(club.id)) return 1;
  if (DEFAULT_CHILE_2027_RELEGATED_TO_TIER3.has(club.id)) return 3;
  if (DEFAULT_CHILE_2027_RELEGATED_TO_TIER2.has(club.id)) return 2;
  if (club.id.startsWith('sa_chi2_')) return 2;
  return 1;
}

export function isChilePrimeraBPlayoffFixture(f: Fixture): boolean {
  return f.competition === 'liga_chi_2' && f.id.includes('_liguilla_');
}

export function isChilePrimeraBRegularFixture(f: Fixture): boolean {
  return f.competition === 'liga_chi_2' && !f.id.includes('_liguilla_');
}

function getTieWinner(leg1?: Fixture, leg2?: Fixture): string | null {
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
  // Em empate sem pênaltis registrados, favorece o mandante do jogo de volta (melhor campanha)
  return leg2.homeTeamId;
}

function sortPrimeraBTable(table: Standing[]): Standing[] {
  return [...table].sort(
    (a, b) =>
      b.points - a.points ||
      b.goalDifference - a.goalDifference ||
      b.won - a.won ||
      b.goalsFor - a.goalsFor
  );
}

/**
 * Gera os 30 rounds (turno e returno) para os 16 clubes da Primera B do Chile
 * + o chaveamento da Liguilla de Ascenso (2º–8º: Quartas, Semifinal com 2º direto e Final).
 */
export function generateChilePrimeraBSchedule(
  leagueClubs: Club[],
  seasonYear: number = 2027
): Fixture[] {
  const evenTeams = leagueClubs.length % 2 === 0 ? leagueClubs : leagueClubs.slice(0, leagueClubs.length - 1);
  const count = evenTeams.length;
  if (count < 2) return [];

  const halfRounds = count - 1;
  const totalRounds = halfRounds * 2;
  const matchesPerRound = count / 2;

  const teamIds = evenTeams.map((c) => c.id);
  for (let i = teamIds.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [teamIds[i], teamIds[j]] = [teamIds[j], teamIds[i]];
  }
  const clubMap = new Map<string, Club>();
  evenTeams.forEach((c) => clubMap.set(c.id, c));

  const fixtures: Fixture[] = [];
  const minSeasonDate = getSeasonStartDate(seasonYear);
  const maxSeasonDate = `${seasonYear}-11-12`;
  const roundBaseDates: string[] = Array.from({ length: totalRounds }, (_, idx) => {
    const rNum = idx + 1;
    const slotIdx = Math.max(1, Math.min(35, Math.round(1 + ((rNum - 1) * 34) / Math.max(1, totalRounds - 1))));
    return getRoundDate(slotIdx, seasonYear).date;
  });

  // Algoritmo de Berger para turno e returno exatos (30 rodadas)
  const arr = [...teamIds];
  const fixed = arr[0];
  let rotating = arr.slice(1);
  const firstHalfRounds: Array<Array<[string, string]>> = [];

  for (let r = 0; r < halfRounds; r++) {
    const currentOrder = [fixed, ...rotating];
    const pairings: Array<[string, string]> = [];
    for (let m = 0; m < matchesPerRound; m++) {
      const a = currentOrder[m];
      const b = currentOrder[count - 1 - m];
      if ((r + m) % 2 === 0) pairings.push([a, b]);
      else pairings.push([b, a]);
    }
    firstHalfRounds.push(pairings);
    rotating = [rotating[rotating.length - 1], ...rotating.slice(0, rotating.length - 1)];
  }

  for (let r = 0; r < totalRounds; r++) {
    const isSecondHalf = r >= halfRounds;
    const baseRound = isSecondHalf ? firstHalfRounds[r - halfRounds] : firstHalfRounds[r];
    const actualRound = r + 1;
    const baseDate = roundBaseDates[r];

    baseRound.forEach(([a, b], m) => {
      const homeId = isSecondHalf ? b : a;
      const awayId = isSecondHalf ? a : b;
      const prevDate = r > 0 ? roundBaseDates[r - 1] : undefined;
      const nextDate = r < totalRounds - 1 ? roundBaseDates[r + 1] : undefined;
      const slot = assignVariedMatchDaySlot(
        baseDate,
        m,
        actualRound,
        totalRounds,
        `liga_chi_2_${seasonYear}`,
        {
          minDate: minSeasonDate,
          maxDate: maxSeasonDate,
          prevRoundBaseDate: prevDate,
          nextRoundBaseDate: nextDate,
          region: 'south_america',
          fallbackTime: m % 2 === 0 ? '18:00' : '20:30',
        }
      );
      const homeClub = clubMap.get(homeId);
      fixtures.push({
        id: `liga_chi_2_${seasonYear}_r${actualRound}_m${m}`,
        round: actualRound,
        competition: 'liga_chi_2',
        homeTeamId: homeId,
        awayTeamId: awayId,
        homeScore: null,
        awayScore: null,
        played: false,
        date: slot.date,
        time: slot.time,
        stadiumName: homeClub?.stadium?.name || 'Estádio a definir',
      });
    });
  }

  // Liguilla de Ascenso (2º ao 8º lugar pela 2ª vaga à Liga de Primera)
  // Quartas: 3º×8º, 4º×7º, 5º×6º (ida e volta)
  const qfPairs = [
    { idx: 0, label: 'Quartas · 3º × 8º', homePlaceholder: 'TBD_CHI2_8', awayPlaceholder: 'TBD_CHI2_3' },
    { idx: 1, label: 'Quartas · 4º × 7º', homePlaceholder: 'TBD_CHI2_7', awayPlaceholder: 'TBD_CHI2_4' },
    { idx: 2, label: 'Quartas · 5º × 6º', homePlaceholder: 'TBD_CHI2_6', awayPlaceholder: 'TBD_CHI2_5' },
  ];
  for (const p of qfPairs) {
    fixtures.push(
      {
        id: `liga_chi_2_${seasonYear}_liguilla_qf_m${p.idx}_ida`,
        round: 31,
        competition: 'liga_chi_2',
        cupPhase: 'Liguilla • Quartas (Ida)',
        groupName: p.label,
        leg: 1,
        homeTeamId: p.homePlaceholder,
        awayTeamId: p.awayPlaceholder,
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-11-18`,
        time: '19:30',
        stadiumName: 'Estádio a definir',
      },
      {
        id: `liga_chi_2_${seasonYear}_liguilla_qf_m${p.idx}_volta`,
        round: 32,
        competition: 'liga_chi_2',
        cupPhase: 'Liguilla • Quartas (Volta)',
        groupName: p.label,
        leg: 2,
        homeTeamId: p.awayPlaceholder,
        awayTeamId: p.homePlaceholder,
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-11-22`,
        time: '19:30',
        stadiumName: 'Estádio a definir',
      }
    );
  }

  // Semifinais: 2º entra direto nas Semis vs pior vencedor das Quartas; outro duelo entre os 2 vencedores restantes
  for (let i = 0; i < 2; i++) {
    fixtures.push(
      {
        id: `liga_chi_2_${seasonYear}_liguilla_sf_m${i}_ida`,
        round: 33,
        competition: 'liga_chi_2',
        cupPhase: 'Liguilla • Semifinal (Ida)',
        groupName: i === 0 ? 'Semifinal 1 (2º entra direto)' : 'Semifinal 2',
        leg: 1,
        homeTeamId: `TBD_CHI2_SF${i}_H`,
        awayTeamId: i === 0 ? 'TBD_CHI2_2' : `TBD_CHI2_SF${i}_A`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-11-26`,
        time: '20:00',
        stadiumName: 'Estádio a definir',
      },
      {
        id: `liga_chi_2_${seasonYear}_liguilla_sf_m${i}_volta`,
        round: 34,
        competition: 'liga_chi_2',
        cupPhase: 'Liguilla • Semifinal (Volta)',
        groupName: i === 0 ? 'Semifinal 1 (2º entra direto)' : 'Semifinal 2',
        leg: 2,
        homeTeamId: i === 0 ? 'TBD_CHI2_2' : `TBD_CHI2_SF${i}_A`,
        awayTeamId: `TBD_CHI2_SF${i}_H`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-11-30`,
        time: '20:00',
        stadiumName: 'Estádio a definir',
      }
    );
  }

  // Final da Liguilla (ida e volta — vencedor conquista o 2º acesso)
  fixtures.push(
    {
      id: `liga_chi_2_${seasonYear}_liguilla_final_ida`,
      round: 35,
      competition: 'liga_chi_2',
      cupPhase: 'Liguilla • Final (Ida)',
      groupName: 'Final da Liguilla (2º Acesso)',
      leg: 1,
      homeTeamId: 'TBD_CHI2_FIN_H',
      awayTeamId: 'TBD_CHI2_FIN_A',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-12-04`,
      time: '20:00',
      stadiumName: 'Estádio a definir',
    },
    {
      id: `liga_chi_2_${seasonYear}_liguilla_final_volta`,
      round: 36,
      competition: 'liga_chi_2',
      cupPhase: 'Liguilla • Final (Volta)',
      groupName: 'Final da Liguilla (2º Acesso)',
      leg: 2,
      homeTeamId: 'TBD_CHI2_FIN_A',
      awayTeamId: 'TBD_CHI2_FIN_H',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-12-08`,
      time: '20:00',
      stadiumName: 'Estádio a definir',
    }
  );

  return fixtures;
}

/**
 * Sincroniza as vagas da Liguilla de Ascenso assim que as 30 rodadas regulares terminam.
 */
export function syncChilePrimeraBPlayoffBrackets(
  fixtures: Fixture[],
  table: Standing[],
  clubs: Club[]
): Fixture[] {
  if (!fixtures.length || table.length < 8) return fixtures;
  const regFixtures = fixtures.filter(isChilePrimeraBRegularFixture);
  if (regFixtures.length === 0 || !regFixtures.every((f) => f.played)) return fixtures;

  const sorted = sortPrimeraBTable(table);
  const rankByClub = new Map(sorted.map((r, i) => [r.teamId, i + 1]));
  const clubMap = new Map(clubs.map((c) => [c.id, c]));

  let updated = fixtures.map((f) => ({ ...f }));
  const findBySuffix = (suffix: string) => updated.find((f) => f.id.endsWith(suffix));

  const assignTwoLegs = (idaSuffix: string, voltaSuffix: string, lowerSeedId: string, higherSeedId: string) => {
    const ida = findBySuffix(idaSuffix);
    const volta = findBySuffix(voltaSuffix);
    if (!ida || !volta || ida.played) return;
    ida.homeTeamId = lowerSeedId;
    ida.awayTeamId = higherSeedId;
    ida.stadiumName = clubMap.get(lowerSeedId)?.stadium?.name || ida.stadiumName;
    volta.homeTeamId = higherSeedId;
    volta.awayTeamId = lowerSeedId;
    volta.stadiumName = clubMap.get(higherSeedId)?.stadium?.name || volta.stadiumName;
  };

  // Quartas: 3º×8º, 4º×7º, 5º×6º (mandante na volta = melhor colocado)
  assignTwoLegs('_liguilla_qf_m0_ida', '_liguilla_qf_m0_volta', sorted[7].teamId, sorted[2].teamId);
  assignTwoLegs('_liguilla_qf_m1_ida', '_liguilla_qf_m1_volta', sorted[6].teamId, sorted[3].teamId);
  assignTwoLegs('_liguilla_qf_m2_ida', '_liguilla_qf_m2_volta', sorted[5].teamId, sorted[4].teamId);

  // Semis: 2º entra direto vs pior vencedor das Quartas
  const qfWinners = [
    getTieWinner(findBySuffix('_liguilla_qf_m0_ida'), findBySuffix('_liguilla_qf_m0_volta')),
    getTieWinner(findBySuffix('_liguilla_qf_m1_ida'), findBySuffix('_liguilla_qf_m1_volta')),
    getTieWinner(findBySuffix('_liguilla_qf_m2_ida'), findBySuffix('_liguilla_qf_m2_volta')),
  ];
  if (qfWinners.every(Boolean)) {
    const orderedWinners = (qfWinners as string[]).sort(
      (a, b) => (rankByClub.get(a) ?? 99) - (rankByClub.get(b) ?? 99)
    );
    const bestQf = orderedWinners[0];
    const midQf = orderedWinners[1];
    const worstQf = orderedWinners[2];
    assignTwoLegs('_liguilla_sf_m0_ida', '_liguilla_sf_m0_volta', worstQf, sorted[1].teamId);
    assignTwoLegs('_liguilla_sf_m1_ida', '_liguilla_sf_m1_volta', midQf, bestQf);
  }

  // Final da Liguilla
  const sf0W = getTieWinner(findBySuffix('_liguilla_sf_m0_ida'), findBySuffix('_liguilla_sf_m0_volta'));
  const sf1W = getTieWinner(findBySuffix('_liguilla_sf_m1_ida'), findBySuffix('_liguilla_sf_m1_volta'));
  if (sf0W && sf1W) {
    const pair = [sf0W, sf1W].sort((a, b) => (rankByClub.get(a) ?? 99) - (rankByClub.get(b) ?? 99));
    assignTwoLegs('_liguilla_final_ida', '_liguilla_final_volta', pair[1], pair[0]);
  }

  return updated;
}

/**
 * Resolve o resultado final da Primera B do Chile:
 * - Campeão (1º lugar da fase regular) -> 1º acesso direto
 * - Vencedor da Liguilla (2º–8º) -> 2º acesso
 * - Rebaixado (16º e último) -> Segunda División Profesional
 */
export function resolveChilePrimeraBOutcome(
  fixtures: Fixture[] | undefined,
  table: Standing[] | undefined
): {
  championId: string | null;
  runnerUpId: string | null;
  liguillaWinnerId: string | null;
  promotedIds: string[];
  relegatedIds: string[];
} {
  if (!table || table.length === 0) {
    return { championId: null, runnerUpId: null, liguillaWinnerId: null, promotedIds: [], relegatedIds: [] };
  }
  const sorted = sortPrimeraBTable(table);
  const championId = sorted[0]?.teamId || null;
  const runnerUpId = sorted[1]?.teamId || null;
  const list = fixtures || [];
  const finIda = list.find((f) => f.id.endsWith('_liguilla_final_ida'));
  const finVolta = list.find((f) => f.id.endsWith('_liguilla_final_volta'));
  const liguillaWinnerId = getTieWinner(finIda, finVolta);
  const secondPromoted = liguillaWinnerId || runnerUpId;
  const promotedIds = Array.from(new Set([championId, secondPromoted].filter(Boolean) as string[]));
  const relegatedIds = sorted.length >= 1 ? [sorted[sorted.length - 1].teamId] : [];
  return { championId, runnerUpId, liguillaWinnerId, promotedIds, relegatedIds };
}

/**
 * Garante que uma lista de jogos da Primera B tenha os 30 rounds + os confrontos da Liguilla.
 */
export function ensureChilePrimeraBFixtures(
  existingFixtures: Fixture[] | undefined,
  leagueClubs: Club[],
  seasonYear: number = 2027
): Fixture[] {
  const list = existingFixtures || [];
  const hasPlayoffs = list.some(isChilePrimeraBPlayoffFixture);
  const regCount = list.filter(isChilePrimeraBRegularFixture).length;
  if (regCount >= 240 && hasPlayoffs) return list;
  return generateChilePrimeraBSchedule(leagueClubs, seasonYear);
}
