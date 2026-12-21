import { Club, Fixture, Standing } from '../types/game';
import { assignVariedMatchDaySlot, getRoundDate, getSeasonStartDate } from './calendarUtils';

export const CURRENT_ARGENTINA_SEGUNDA_VERSION = 1;
export const PRIMERA_NACIONAL_CLUBS_COUNT = 36;
export const PRIMERA_NACIONAL_ZONE_SIZE = 18;
export const PRIMERA_NACIONAL_REGULAR_ROUNDS = 36; // 34 intra-zona + 2 interzonais

/**
 * Clubes promovidos da Primera Nacional 2026 para a Liga Profesional 2027.
 */
export const ARGENTINA_2027_PROMOTED_TO_TIER1_IDS: ReadonlySet<string> = new Set([
  'sa_arg2_godoy_cruz', // Campeão (3x1 no Tristán Suárez na Final)
  'sa_arg2_madryn', // Vencedor do Torneio Reducido (sobre o Colón)
]);

/**
 * Clubes rebaixados da Liga Profesional 2026 para a Primera Nacional 2027.
 */
export const ARGENTINA_2027_RELEGATED_TO_TIER2_IDS: ReadonlySet<string> = new Set([
  'ald', // Aldosivi (Tabela Anual)
  'erc', // Estudiantes de Río Cuarto (Promedios)
]);

/**
 * Clubes rebaixados da Primera Nacional 2026 para a 3ª divisão (mantidos para Copa Argentina e futuros acessos).
 */
export const ARGENTINA_2027_RELEGATED_TO_TIER3_IDS: ReadonlySet<string> = new Set([
  'sa_arg2_acassuso',
  'sa_arg2_nueva_chicago',
]);

/**
 * Distribuição oficial das 2 Zonas da Primera Nacional 2027 (18 clubes cada):
 * - Zona A (18): 15 remanescentes + Aldosivi (rebaixado elite) + Excursionistas e Arsenal de Sarandí (Primera B Metro) -> Cipolletti entra na Zona A? Ver equilíbrio exato abaixo.
 * - Zona B (18): 15 remanescentes + Estudiantes de Río Cuarto (rebaixado elite) + San Martín de Formosa (Federal A) + Cipolletti (Federal A).
 */
export const PRIMERA_NACIONAL_2027_ZONA_A_IDS: ReadonlySet<string> = new Set([
  'ald', // Aldosivi (rebaixado Liga Prof. 2026)
  'sa_arg2_all_boys',
  'sa_arg2_almirante_brown',
  'sa_arg2_arsenal_sarandi', // 2º promovido Primera B Metro 2026
  'sa_arg2_central_norte',
  'sa_arg2_chaco_for_ever',
  'sa_arg2_cipolletti', // 2º promovido Federal A 2026
  'sa_arg2_ciudad_bolivar',
  'sa_arg2_colon',
  'sa_arg2_defensores_belgrano',
  'sa_arg2_moron',
  'sa_arg2_estudiantes_ba',
  'sa_arg2_excursionistas', // Campeão Primera B Metro 2026
  'sa_arg2_ferro',
  'sa_arg2_los_andes',
  'sa_arg2_mitre',
  'sa_arg2_racing_cba',
  'sa_arg2_san_telmo',
]);

export const PRIMERA_NACIONAL_2027_ZONA_B_IDS: ReadonlySet<string> = new Set([
  'sa_arg2_agropecuario',
  'sa_arg2_almagro',
  'sa_arg2_atlanta',
  'sa_arg2_rafaela',
  'sa_arg2_chacarita',
  'sa_arg2_colegiales',
  'sa_arg2_maipu',
  'erc', // Estudiantes de Río Cuarto (rebaixado Liga Prof. 2026)
  'sa_arg2_midland',
  'sa_arg2_gimnasia_jujuy',
  'sa_arg2_gimnasia_tiro',
  'sa_arg2_patronato',
  'sa_arg2_quilmes',
  'sa_arg2_san_martin_for', // Campeão Federal A 2026
  'sa_arg2_san_martin_sj',
  'sa_arg2_san_martin_tuc',
  'sa_arg2_temperley',
  'sa_arg2_tristan_suarez',
]);

/**
 * Afiliação oficial à AFA para destino de rebaixamento:
 * - 'directa'  -> Primera B Metropolitana (região metropolitana de Buenos Aires e parte de Santa Fé)
 * - 'indirecta' -> Torneo Federal A (interior do país)
 */
export const ARGENTINA_CLUB_AFFILIATION_MAP: Record<string, 'directa' | 'indirecta'> = {
  ald: 'indirecta',
  erc: 'indirecta',
  sa_arg2_all_boys: 'directa',
  sa_arg2_almirante_brown: 'directa',
  sa_arg2_arsenal_sarandi: 'directa',
  sa_arg2_central_norte: 'indirecta',
  sa_arg2_chaco_for_ever: 'indirecta',
  sa_arg2_cipolletti: 'indirecta',
  sa_arg2_ciudad_bolivar: 'indirecta',
  sa_arg2_colon: 'directa',
  sa_arg2_defensores_belgrano: 'directa',
  sa_arg2_moron: 'directa',
  sa_arg2_estudiantes_ba: 'directa',
  sa_arg2_excursionistas: 'directa',
  sa_arg2_ferro: 'directa',
  sa_arg2_los_andes: 'directa',
  sa_arg2_mitre: 'indirecta',
  sa_arg2_racing_cba: 'indirecta',
  sa_arg2_san_telmo: 'directa',
  sa_arg2_agropecuario: 'indirecta',
  sa_arg2_almagro: 'directa',
  sa_arg2_atlanta: 'directa',
  sa_arg2_rafaela: 'indirecta',
  sa_arg2_chacarita: 'directa',
  sa_arg2_colegiales: 'directa',
  sa_arg2_maipu: 'indirecta',
  sa_arg2_midland: 'directa',
  sa_arg2_gimnasia_jujuy: 'indirecta',
  sa_arg2_gimnasia_tiro: 'indirecta',
  sa_arg2_patronato: 'indirecta',
  sa_arg2_quilmes: 'directa',
  sa_arg2_san_martin_for: 'indirecta',
  sa_arg2_san_martin_sj: 'indirecta',
  sa_arg2_san_martin_tuc: 'indirecta',
  sa_arg2_temperley: 'directa',
  sa_arg2_tristan_suarez: 'directa',
  sa_arg2_acassuso: 'directa',
  sa_arg2_nueva_chicago: 'directa',
  sa_arg2_godoy_cruz: 'indirecta',
  sa_arg2_madryn: 'indirecta',
};

export function getArgentinaClubRelegationDestinationLabel(clubId: string): string {
  const aff = ARGENTINA_CLUB_AFFILIATION_MAP[clubId] || 'directa';
  return aff === 'indirecta' ? 'Federal A' : 'B Metro';
}

export function isPrimeraNacionalPlayoffFixture(
  f?: Pick<Fixture, 'id' | 'competition'> | null
): boolean {
  if (!f || !f.id) return false;
  return f.id === 'arg2_final' || f.id.startsWith('arg2_red_');
}

export function isPrimeraNacionalRegularFixture(
  f?: Pick<Fixture, 'id' | 'competition' | 'round'> | null
): boolean {
  if (!f) return false;
  if (f.competition !== 'liga_arg_2') return false;
  if (isPrimeraNacionalPlayoffFixture(f)) return false;
  return f.round >= 1 && f.round <= PRIMERA_NACIONAL_REGULAR_ROUNDS;
}

/**
 * Resolve o tier inicial (2027) de um clube argentino caso ainda não tenha `argentinaLeagueTier` definido.
 */
export function resolveDefaultArgentina2027Tier(club: Pick<Club, 'id' | 'country' | 'division' | 'argentinaLeagueTier'>): 1 | 2 | 3 {
  if (club.argentinaLeagueTier === 1 || club.argentinaLeagueTier === 2 || club.argentinaLeagueTier === 3) {
    return club.argentinaLeagueTier;
  }
  if (ARGENTINA_2027_PROMOTED_TO_TIER1_IDS.has(club.id)) return 1;
  if (ARGENTINA_2027_RELEGATED_TO_TIER2_IDS.has(club.id)) return 2;
  if (ARGENTINA_2027_RELEGATED_TO_TIER3_IDS.has(club.id)) return 3;
  if (club.id.startsWith('sa_arg2_')) return 2;
  return 1;
}

/**
 * Aplica a transição oficial 2026 -> 2027 nos tiers argentinos para saves existentes
 * (sem alterar IDs, escudos ou histórico de Copa Argentina).
 */
export function ensureArgentina2027ClubTiers(clubs: Club[]): Club[] {
  return clubs.map((c) => {
    if (c.country !== 'Argentina' || c.division !== 'SA') return c;
    if (c.argentinaLeagueTier === 1 || c.argentinaLeagueTier === 2 || c.argentinaLeagueTier === 3) {
      return c;
    }
    return {
      ...c,
      argentinaLeagueTier: resolveDefaultArgentina2027Tier(c),
    };
  });
}

/**
 * Determina a Zona (A ou B) de cada clube participante da Primera Nacional.
 * Prioriza a distribuição oficial 2027 e equilibra automaticamente qualquer clube promovido/rebaixado em temporadas futuras.
 */
export function assignPrimeraNacionalZones(leagueClubs: Club[]): {
  zoneA: Club[];
  zoneB: Club[];
  zoneByClubId: Record<string, 'A' | 'B'>;
} {
  const zoneA: Club[] = [];
  const zoneB: Club[] = [];
  const unassigned: Club[] = [];

  for (const club of leagueClubs) {
    if (PRIMERA_NACIONAL_2027_ZONA_A_IDS.has(club.id)) {
      zoneA.push(club);
    } else if (PRIMERA_NACIONAL_2027_ZONA_B_IDS.has(club.id)) {
      zoneB.push(club);
    } else {
      unassigned.push(club);
    }
  }

  // Equilibra clubes vindos de promoção/rebaixamento em temporadas futuras
  const targetHalf = Math.ceil(leagueClubs.length / 2);
  unassigned.sort((a, b) => (b.reputation || 0) - (a.reputation || 0) || a.id.localeCompare(b.id));
  for (const club of unassigned) {
    if (zoneA.length < targetHalf && zoneA.length <= zoneB.length) {
      zoneA.push(club);
    } else if (zoneB.length < targetHalf) {
      zoneB.push(club);
    } else {
      zoneA.push(club);
    }
  }

  // Garante paridade exata se alguém sobrar de um lado
  while (zoneA.length > zoneB.length + 1) {
    const moved = zoneA.pop();
    if (moved) zoneB.push(moved);
  }
  while (zoneB.length > zoneA.length + 1) {
    const moved = zoneB.pop();
    if (moved) zoneA.push(moved);
  }

  const zoneByClubId: Record<string, 'A' | 'B'> = {};
  zoneA.forEach((c) => {
    zoneByClubId[c.id] = 'A';
  });
  zoneB.forEach((c) => {
    zoneByClubId[c.id] = 'B';
  });

  return { zoneA, zoneB, zoneByClubId };
}

/**
 * Gera o mapa de zona a partir das partidas já geradas (preservando a chave da temporada mesmo em saves salvos).
 */
export function inferPrimeraNacionalZoneMap(
  fixtures: Fixture[] | undefined,
  clubs: Club[]
): Record<string, 'A' | 'B'> {
  const zoneMap: Record<string, 'A' | 'B'> = {};
  if (fixtures) {
    for (const f of fixtures) {
      if (!isPrimeraNacionalRegularFixture(f)) continue;
      if (f.groupName === 'Zona A') {
        if (!f.homeTeamId.startsWith('TBD_')) zoneMap[f.homeTeamId] = 'A';
        if (!f.awayTeamId.startsWith('TBD_')) zoneMap[f.awayTeamId] = 'A';
      } else if (f.groupName === 'Zona B') {
        if (!f.homeTeamId.startsWith('TBD_')) zoneMap[f.homeTeamId] = 'B';
        if (!f.awayTeamId.startsWith('TBD_')) zoneMap[f.awayTeamId] = 'B';
      }
    }
  }
  if (Object.keys(zoneMap).length >= 2) return zoneMap;
  const fallback = assignPrimeraNacionalZones(clubs);
  return fallback.zoneByClubId;
}

/**
 * Gera o template dos mata-matas oficiais da Primera Nacional:
 * - Final pelo 1º Acesso: 1º Zona A × 1º Zona B (jogo único)
 * - Torneio Reducido (2º Acesso):
 *   - 1ª Fase (7 jogos): 2ºA×8ºB, 3ºA×7ºB, 4ºA×6ºB, 5ºA×5ºB, 6ºA×4ºB, 7ºA×3ºB, 8ºA×2ºB
 *   - Quartas de Final (4 jogos): Perdedor da Final entra direto como seed 1 + os 7 vencedores da 1ª Fase
 *   - Semifinais (2 jogos)
 *   - Final do Reducido (1 jogo) -> 2º Acesso à Liga Profesional
 */
export function generatePrimeraNacionalPlayoffTemplate(seasonYear: number): Fixture[] {
  const fixtures: Fixture[] = [];

  // Final (1º Acesso)
  fixtures.push({
    id: 'arg2_final',
    round: 37,
    competition: 'liga_arg_2',
    cupPhase: 'Final pelo 1º Acesso',
    groupName: 'Final (1ºA × 1ºB)',
    homeTeamId: 'TBD_ARG2_ZA1',
    awayTeamId: 'TBD_ARG2_ZB1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${seasonYear}-11-08`,
    time: '19:00',
    stadiumName: 'Estádio Neutro (AFA)',
  });

  // Torneio Reducido — 1ª Fase (7 jogos: 2º ao 8º de cada zona)
  const r1Pairs: Array<[number, number]> = [
    [2, 8],
    [3, 7],
    [4, 6],
    [5, 5],
    [6, 4],
    [7, 3],
    [8, 2],
  ];
  r1Pairs.forEach(([posA, posB], idx) => {
    fixtures.push({
      id: `arg2_red_r1_m${idx}`,
      round: 37,
      competition: 'liga_arg_2',
      cupPhase: 'Reducido · 1ª Fase',
      groupName: `Reducido · Jogo ${idx + 1} (${posA}ºA × ${posB}ºB)`,
      homeTeamId: `TBD_ARG2_ZA${posA}`,
      awayTeamId: `TBD_ARG2_ZB${posB}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-11-09`,
      time: idx % 2 === 0 ? '17:00' : '20:00',
      stadiumName: 'Estádio do Melhor Colocado',
    });
  });

  // Reducido — Quartas de Final (4 jogos: Perdedor da Final + 7 vencedores da 1ª Fase)
  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `arg2_red_qf_m${i}`,
      round: 38,
      competition: 'liga_arg_2',
      cupPhase: 'Reducido · Quartas de Final',
      groupName: i === 0 ? 'Quartas 1 (Perdedor Final entra)' : `Quartas ${i + 1}`,
      homeTeamId: i === 0 ? 'TBD_ARG2_FINAL_LOSER' : `TBD_ARG2_QF_H${i}`,
      awayTeamId: `TBD_ARG2_QF_A${i}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-11-22`,
      time: i % 2 === 0 ? '17:00' : '20:00',
      stadiumName: 'Estádio do Melhor Colocado',
    });
  }

  // Reducido — Semifinais (2 jogos)
  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `arg2_red_sf_m${i}`,
      round: 39,
      competition: 'liga_arg_2',
      cupPhase: 'Reducido · Semifinal',
      groupName: `Semifinal ${i + 1}`,
      homeTeamId: `TBD_ARG2_SF_H${i}`,
      awayTeamId: `TBD_ARG2_SF_A${i}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-11-29`,
      time: i === 0 ? '17:30' : '20:30',
      stadiumName: 'Estádio do Melhor Colocado',
    });
  }

  // Reducido — Final (2º Acesso)
  fixtures.push({
    id: 'arg2_red_final',
    round: 40,
    competition: 'liga_arg_2',
    cupPhase: 'Reducido · Final (2º Acesso)',
    groupName: 'Decisão do 2º Acesso',
    homeTeamId: 'TBD_ARG2_RED_SF_W0',
    awayTeamId: 'TBD_ARG2_RED_SF_W1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${seasonYear}-12-06`,
    time: '19:30',
    stadiumName: 'Estádio Neutro (AFA)',
  });

  return fixtures;
}

function generateZoneDoubleRoundRobin(
  zoneTeams: Club[],
  zoneLabel: 'A' | 'B',
  seasonYear: number,
  roundSlots: number[],
  roundBaseDates: string[],
  clubMap: Map<string, Club>
): Fixture[] {
  const count = zoneTeams.length;
  if (count < 2 || count % 2 !== 0) return [];
  const halfRounds = count - 1; // 17
  const matchesPerRound = count / 2; // 9
  const teamIds = zoneTeams.map((c) => c.id);
  for (let i = teamIds.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [teamIds[i], teamIds[j]] = [teamIds[j], teamIds[i]];
  }

  const fixtures: Fixture[] = [];
  const minSeasonDate = getSeasonStartDate(seasonYear);
  const maxSeasonDate = `${seasonYear}-10-31`;

  for (let turn = 0; turn < 2; turn++) {
    for (let r = 0; r < halfRounds; r++) {
      const slotIdx = turn * halfRounds + r;
      const actualRound = roundSlots[slotIdx];
      const baseDate = roundBaseDates[actualRound - 1];
      const prevDate = actualRound > 1 ? roundBaseDates[actualRound - 2] : undefined;
      const nextDate = actualRound < PRIMERA_NACIONAL_REGULAR_ROUNDS ? roundBaseDates[actualRound] : undefined;

      for (let m = 0; m < matchesPerRound; m++) {
        const hIdx = (r + m) % (count - 1);
        let aIdx = (count - 1 - m + r) % (count - 1);
        if (m === 0) aIdx = count - 1;

        const swap = (r % 2 === 1) !== (turn === 1);
        const homeId = swap ? teamIds[aIdx] : teamIds[hIdx];
        const awayId = swap ? teamIds[hIdx] : teamIds[aIdx];

        const slotInfo = assignVariedMatchDaySlot(
          baseDate,
          m,
          actualRound,
          PRIMERA_NACIONAL_REGULAR_ROUNDS,
          `liga_arg_2_${zoneLabel}_${seasonYear}`,
          {
            minDate: minSeasonDate,
            maxDate: maxSeasonDate,
            prevRoundBaseDate: prevDate,
            nextRoundBaseDate: nextDate,
            region: 'south_america',
            fallbackTime: m % 2 === 0 ? '16:00' : '19:00',
          }
        );

        fixtures.push({
          id: `liga_arg_2_${seasonYear}_z${zoneLabel}_r${actualRound}_m${m}`,
          round: actualRound,
          competition: 'liga_arg_2',
          cupPhase: `Zona ${zoneLabel} · ${actualRound}ª Rodada`,
          groupName: `Zona ${zoneLabel}`,
          homeTeamId: homeId,
          awayTeamId: awayId,
          homeScore: null,
          awayScore: null,
          played: false,
          date: slotInfo.date,
          time: slotInfo.time,
          stadiumName: clubMap.get(homeId)?.stadium?.name,
        });
      }
    }
  }

  return fixtures;
}

/**
 * Gera o calendário completo oficial da Primera Nacional (36 clubes em 2 zonas de 18):
 * - 34 rodadas intra-zona (turno e returno contra os 17 rivais da chave)
 * - 2 rodadas interzonais (R18 e R36 — clássicos/pareamentos entre Zona A e Zona B)
 * - Final (1ºA × 1ºB) + Torneio Reducido (2º–8º de cada zona + perdedor da Final nas Quartas)
 */
export function generatePrimeraNacionalSchedule(
  leagueClubs: Club[],
  seasonYear: number = 2027
): Fixture[] {
  if (leagueClubs.length < 4) return [];
  const evenCount = leagueClubs.length % 2 === 0 ? leagueClubs.length : leagueClubs.length - 1;
  const usable = leagueClubs.slice(0, evenCount);
  const { zoneA, zoneB } = assignPrimeraNacionalZones(usable);
  const clubMap = new Map(usable.map((c) => [c.id, c]));

  const minSeasonDate = getSeasonStartDate(seasonYear);
  const maxSeasonDate = `${seasonYear}-10-31`;

  // 36 rodadas entre fevereiro (slot 1) e fim de outubro (slot 33)
  const roundBaseDates: string[] = Array.from(
    { length: PRIMERA_NACIONAL_REGULAR_ROUNDS },
    (_, idx) => {
      const slot = Math.max(1, Math.min(33, Math.round(1 + (idx * 32) / 35)));
      return getRoundDate(slot, seasonYear).date;
    }
  );

  // Rodadas intra-zona: 1..17 (1º turno) e 19..35 (2º turno) — deixando R18 e R36 para Interzonais!
  const intraRoundSlots: number[] = [];
  for (let r = 1; r <= 17; r++) intraRoundSlots.push(r);
  for (let r = 19; r <= 35; r++) intraRoundSlots.push(r);

  const fixtures: Fixture[] = [
    ...generateZoneDoubleRoundRobin(zoneA, 'A', seasonYear, intraRoundSlots, roundBaseDates, clubMap),
    ...generateZoneDoubleRoundRobin(zoneB, 'B', seasonYear, intraRoundSlots, roundBaseDates, clubMap),
  ];

  // 2 Rodadas Interzonais (R18 e R36 — ida e volta entre Zona A e Zona B)
  const pairCount = Math.min(zoneA.length, zoneB.length);
  const interzoneRounds: Array<{ round: number; flipHome: boolean }> = [
    { round: 18, flipHome: false },
    { round: 36, flipHome: true },
  ];
  for (const iz of interzoneRounds) {
    const baseDate = roundBaseDates[iz.round - 1];
    const prevDate = iz.round > 1 ? roundBaseDates[iz.round - 2] : undefined;
    const nextDate =
      iz.round < PRIMERA_NACIONAL_REGULAR_ROUNDS ? roundBaseDates[iz.round] : undefined;

    for (let i = 0; i < pairCount; i++) {
      const tA = zoneA[i].id;
      const tB = zoneB[i].id;
      const homeId = iz.flipHome ? tB : tA;
      const awayId = iz.flipHome ? tA : tB;

      const slotInfo = assignVariedMatchDaySlot(
        baseDate,
        i,
        iz.round,
        PRIMERA_NACIONAL_REGULAR_ROUNDS,
        `liga_arg_2_IZ_${seasonYear}`,
        {
          minDate: minSeasonDate,
          maxDate: maxSeasonDate,
          prevRoundBaseDate: prevDate,
          nextRoundBaseDate: nextDate,
          region: 'south_america',
          fallbackTime: i % 2 === 0 ? '16:30' : '19:30',
        }
      );

      fixtures.push({
        id: `liga_arg_2_${seasonYear}_iz_r${iz.round}_m${i}`,
        round: iz.round,
        competition: 'liga_arg_2',
        cupPhase: `Interzonal · ${iz.round}ª Rodada`,
        groupName: 'Interzonal',
        homeTeamId: homeId,
        awayTeamId: awayId,
        homeScore: null,
        awayScore: null,
        played: false,
        date: slotInfo.date,
        time: slotInfo.time,
        stadiumName: clubMap.get(homeId)?.stadium?.name,
      });
    }
  }

  // Final (1º acesso) e Torneio Reducido (2º acesso)
  fixtures.push(...generatePrimeraNacionalPlayoffTemplate(seasonYear));

  return fixtures.sort((a, b) => a.round - b.round);
}

/**
 * Ordena a classificação de zona (ou geral) seguindo o critério oficial da Primera Nacional:
 * Pontos -> Saldo de Gols -> Gols Pró -> Vitórias.
 */
export function sortPrimeraNacionalStandings(rows: Standing[]): Standing[] {
  return [...rows].sort(
    (a, b) =>
      b.points - a.points ||
      b.goalDifference - a.goalDifference ||
      b.goalsFor - a.goalsFor ||
      b.won - a.won
  );
}

export function computePrimeraNacionalZoneStandings(
  standings: Standing[],
  fixtures: Fixture[] | undefined,
  clubs: Club[],
  zone: 'A' | 'B'
): Standing[] {
  const zoneMap = inferPrimeraNacionalZoneMap(fixtures, clubs);
  const filtered = standings.filter((s) => zoneMap[s.teamId] === zone);
  return sortPrimeraNacionalStandings(filtered);
}

function getSingleMatchWinnerId(f?: Fixture): string | undefined {
  if (!f || !f.played || f.homeScore === null || f.awayScore === null) return undefined;
  if (f.homeScore > f.awayScore) return f.homeTeamId;
  if (f.awayScore > f.homeScore) return f.awayTeamId;
  if (f.penaltiesHome !== undefined && f.penaltiesAway !== undefined) {
    if (f.penaltiesHome > f.penaltiesAway) return f.homeTeamId;
    if (f.penaltiesAway > f.penaltiesHome) return f.awayTeamId;
  }
  return f.homeTeamId;
}

function getSingleMatchLoserId(f?: Fixture): string | undefined {
  const winner = getSingleMatchWinnerId(f);
  if (!f || !winner) return undefined;
  return winner === f.homeTeamId ? f.awayTeamId : f.homeTeamId;
}

function isTbd(id?: string): boolean {
  return !id || id === 'tbd' || id.startsWith('TBD_');
}

/**
 * Sincroniza a Final (1ºA × 1ºB) e o Torneio Reducido (2º–8º de cada zona + perdedor da Final nas Quartas).
 */
export function syncPrimeraNacionalPlayoffBrackets(
  fixtures: Fixture[],
  standings: Standing[],
  clubs: Club[] = []
): Fixture[] {
  if (!fixtures || fixtures.length === 0) return fixtures;
  if (!fixtures.some((f) => isPrimeraNacionalPlayoffFixture(f))) return fixtures;

  const clubMap = new Map(clubs.map((c) => [c.id, c]));
  const next = [...fixtures];
  const byId = new Map<string, number>();
  next.forEach((f, idx) => byId.set(f.id, idx));

  const setTeams = (id: string, homeId?: string, awayId?: string) => {
    const idx = byId.get(id);
    if (idx === undefined) return;
    const f = next[idx];
    if (f.played) return;
    const nextHome = homeId && !isTbd(homeId) ? homeId : f.homeTeamId;
    const nextAway = awayId && !isTbd(awayId) ? awayId : f.awayTeamId;
    if (nextHome === f.homeTeamId && nextAway === f.awayTeamId) return;
    const stadiumName =
      !isTbd(nextHome) && id !== 'arg2_final' && id !== 'arg2_red_final'
        ? clubMap.get(nextHome)?.stadium?.name || f.stadiumName
        : f.stadiumName;
    next[idx] = { ...f, homeTeamId: nextHome, awayTeamId: nextAway, stadiumName };
  };

  const regular = next.filter((f) => isPrimeraNacionalRegularFixture(f));
  const regularDone = regular.length > 0 && regular.every((f) => f.played);

  const tableA = computePrimeraNacionalZoneStandings(standings, next, clubs, 'A');
  const tableB = computePrimeraNacionalZoneStandings(standings, next, clubs, 'B');
  const overall = sortPrimeraNacionalStandings(standings);
  const rankMap = new Map<string, number>();
  overall.forEach((row, idx) => rankMap.set(row.teamId, idx + 1));

  if (regularDone && tableA.length >= 8 && tableB.length >= 8) {
    // Final (1º Acesso)
    setTeams('arg2_final', tableA[0].teamId, tableB[0].teamId);

    // 1ª Fase do Reducido (7 confrontos cruzados: 2ºA×8ºB ... 8ºA×2ºB)
    const r1Pairs: Array<[number, number]> = [
      [2, 8],
      [3, 7],
      [4, 6],
      [5, 5],
      [6, 4],
      [7, 3],
      [8, 2],
    ];
    r1Pairs.forEach(([pA, pB], idx) => {
      setTeams(`arg2_red_r1_m${idx}`, tableA[pA - 1].teamId, tableB[pB - 1].teamId);
    });
  }

  const getFix = (id: string) => {
    const idx = byId.get(id);
    return idx !== undefined ? next[idx] : undefined;
  };

  // Quartas de Final: perdedor da Final entra como seed 1 + 7 vencedores da 1ª Fase
  const finalLoser = getSingleMatchLoserId(getFix('arg2_final'));
  const r1Winners = Array.from({ length: 7 }, (_, i) => getSingleMatchWinnerId(getFix(`arg2_red_r1_m${i}`)));
  const allR1Done = r1Winners.every((w) => Boolean(w));

  if (finalLoser && allR1Done) {
    const seeds = (r1Winners as string[]).sort(
      (a, b) => (rankMap.get(a) ?? 99) - (rankMap.get(b) ?? 99)
    );
    const ordered8 = [finalLoser, ...seeds]; // 1 (perdedor da final) .. 8
    const qfPairs: Array<[number, number]> = [
      [0, 7], // QF1: Perdedor da Final × pior seed
      [1, 6],
      [2, 5],
      [3, 4],
    ];
    qfPairs.forEach(([hi, ai], idx) => {
      setTeams(`arg2_red_qf_m${idx}`, ordered8[hi], ordered8[ai]);
    });
  }

  // Semifinais
  const qfWinners = Array.from({ length: 4 }, (_, i) => getSingleMatchWinnerId(getFix(`arg2_red_qf_m${i}`)));
  if (qfWinners.every((w) => Boolean(w))) {
    const ordered4 = (qfWinners as string[]).sort(
      (a, b) => (rankMap.get(a) ?? 99) - (rankMap.get(b) ?? 99)
    );
    setTeams('arg2_red_sf_m0', ordered4[0], ordered4[3]);
    setTeams('arg2_red_sf_m1', ordered4[1], ordered4[2]);
  }

  // Final do Reducido
  const sf0 = getSingleMatchWinnerId(getFix('arg2_red_sf_m0'));
  const sf1 = getSingleMatchWinnerId(getFix('arg2_red_sf_m1'));
  if (sf0 && sf1) {
    const ordered2 = [sf0, sf1].sort((a, b) => (rankMap.get(a) ?? 99) - (rankMap.get(b) ?? 99));
    setTeams('arg2_red_final', ordered2[0], ordered2[1]);
  }

  return next;
}

export interface PrimeraNacionalOutcome {
  championId?: string;
  championRunnerUpId?: string;
  reducidoWinnerId?: string;
  reducidoRunnerUpId?: string;
  promotedIds: string[]; // até 2 acessos à Liga Profesional
  relegatedZoneAIds: string[]; // 2 últimos da Zona A
  relegatedZoneBIds: string[]; // 2 últimos da Zona B
  relegatedIds: string[]; // 4 rebaixados totais
  relegatedDirectaIds: string[]; // caem para Primera B Metro
  relegatedIndirectaIds: string[]; // caem para Torneo Federal A
}

export function resolvePrimeraNacionalOutcome(
  fixtures: Fixture[] | undefined,
  standings: Standing[] | undefined,
  clubs: Club[] = []
): PrimeraNacionalOutcome {
  const finalFix = fixtures?.find((f) => f.id === 'arg2_final');
  const redFinalFix = fixtures?.find((f) => f.id === 'arg2_red_final');
  const championId = getSingleMatchWinnerId(finalFix);
  const championRunnerUpId = getSingleMatchLoserId(finalFix);
  const reducidoWinnerId = getSingleMatchWinnerId(redFinalFix);
  const reducidoRunnerUpId = getSingleMatchLoserId(redFinalFix);

  const promotedSet = new Set<string>();
  if (championId) promotedSet.add(championId);
  if (reducidoWinnerId) promotedSet.add(reducidoWinnerId);

  const tableA = standings ? computePrimeraNacionalZoneStandings(standings, fixtures, clubs, 'A') : [];
  const tableB = standings ? computePrimeraNacionalZoneStandings(standings, fixtures, clubs, 'B') : [];
  const hasPlayed = (standings || []).some((s) => s.played > 0);

  const relegatedZoneAIds = hasPlayed && tableA.length >= 2 ? tableA.slice(-2).map((r) => r.teamId) : [];
  const relegatedZoneBIds = hasPlayed && tableB.length >= 2 ? tableB.slice(-2).map((r) => r.teamId) : [];
  const relegatedIds = [...relegatedZoneAIds, ...relegatedZoneBIds];

  const relegatedDirectaIds = relegatedIds.filter(
    (id) => (ARGENTINA_CLUB_AFFILIATION_MAP[id] || 'directa') === 'directa'
  );
  const relegatedIndirectaIds = relegatedIds.filter(
    (id) => ARGENTINA_CLUB_AFFILIATION_MAP[id] === 'indirecta'
  );

  return {
    championId,
    championRunnerUpId,
    reducidoWinnerId,
    reducidoRunnerUpId,
    promotedIds: Array.from(promotedSet),
    relegatedZoneAIds,
    relegatedZoneBIds,
    relegatedIds,
    relegatedDirectaIds,
    relegatedIndirectaIds,
  };
}

export function ensurePrimeraNacionalFixtures(
  existingFixtures: Fixture[] | undefined,
  leagueClubs: Club[],
  seasonYear: number
): Fixture[] {
  if (!existingFixtures || existingFixtures.length === 0) {
    return generatePrimeraNacionalSchedule(leagueClubs, seasonYear);
  }
  const hasPlayoffs = existingFixtures.some((f) => isPrimeraNacionalPlayoffFixture(f));
  if (!hasPlayoffs && !existingFixtures.some((f) => f.played)) {
    return generatePrimeraNacionalSchedule(leagueClubs, seasonYear);
  }
  if (!hasPlayoffs) {
    return [...existingFixtures, ...generatePrimeraNacionalPlayoffTemplate(seasonYear)].sort(
      (a, b) => a.round - b.round
    );
  }
  return existingFixtures;
}
