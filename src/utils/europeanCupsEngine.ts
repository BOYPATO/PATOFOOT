import { Club, Fixture, EuropeanCupId, EuropeanLeagueId, Standing } from '../types/game';
import { getClubEuropeanLeagueId, getClubsForEuropeanLeague } from './europeLeaguesEngine';
import {
  getEuropeanLeagueScheduleDates,
  getSeasonFifaBlockedDatesSet,
  getUefaBlockedDatesSet,
  resolveCupScheduleConflicts,
} from './calendarUtils';
import { assignSingleLegSlots, assignTwoLeggedSlots, resolveTieWinner } from './multiLeagueEngine';
import { getClubStadiumName } from './englishCupsEngine';
import { isBelgiumU23Team } from '../data/belgium22026Rosters';

export const EUROPEAN_CUP_IDS: EuropeanCupId[] = [
  'eng_efl_trophy',
  'esp_copa_del_rey',
  'esp_supercopa',
  'ger_dfb_pokal',
  'ger_supercup',
  'fra_coupe_de_france',
  'fra_trophee_champions',
  'ita_coppa_italia',
  'ita_supercoppa',
  'por_taca_portugal',
  'por_taca_liga',
  'por_supertaca',
  'ned_knvb_beker',
  'ned_johan_cruyff',
  'bel_croky_cup',
  'bel_supercup',
  'tur_turkiye_kupasi',
  'tur_super_kupa',
  'gre_kypello_elladas',
  'nor_nm_cup',
  'den_dbu_pokalen',
  'sui_schweizer_cup',
  'swe_svenska_cupen',
  'sco_scottish_cup',
  'ukr_cup',
  'ukr_supercup',
  'cze_mol_cup',
  'cze_supercup',
  'aut_ofb_cup',
  'aut_supercup',
  'pol_puchar_polski',
  'pol_supercup',
  'srb_kup_srbije',
  'srb_supercup',
  'eu_sp1_cup',
  'eu_sp2_cup',
];

export function isEuropeanCup(comp: string): comp is EuropeanCupId {
  return (EUROPEAN_CUP_IDS as string[]).includes(comp);
}

export function flattenEuropeanCupsFixtures(
  fixturesMap?: Partial<Record<EuropeanCupId, Fixture[]>>
): Fixture[] {
  if (!fixturesMap) return [];
  return Object.values(fixturesMap).flat().filter(Boolean);
}

// Pseudo-shuffle determinístico por ano/seed
function pseudoShuffle<T>(arr: T[], seedSalt: number = 42): T[] {
  const result = [...arr];
  let seed = Math.abs(seedSalt) + 1;
  for (let i = result.length - 1; i > 0; i--) {
    seed = (seed * 9301 + 49297) % 233280;
    const rnd = seed / 233280;
    const j = Math.floor(rnd * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}

// ==========================================
// 1. ESPANHA: Copa del Rey & Supercopa de España
// ==========================================

export function generateCopaDelReyFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const laLigaClubs = getClubsForEuropeanLeague(clubs, 'esp_laliga');
  const laLiga2Clubs = getClubsForEuropeanLeague(clubs, 'esp_laliga2');
  const esp3Clubs = clubs.filter((c) => c.id.startsWith('eu_esp3_'));
  const shuffled1 = pseudoShuffle(laLigaClubs, seasonYear * 31);
  const fixtures: Fixture[] = [];

  // Formato oficial completo (68 clubes · 133 jogos):
  // - Primeira Fase (48 clubes = 21 LaLiga 2 [sem Real Sociedad B] + 27 divisões inferiores): 24 confrontos Ida e Volta (48 jogos) -> 24 avançam
  //   Datas: Ida 25 e 26/08, Volta 01 e 02/09
  // - Segunda Fase (24 clubes): 12 confrontos Ida e Volta (24 jogos) -> 12 avançam
  //   Datas: Ida 26 e 27/09, Volta 03 e 04/10
  // - 1/16 de Final (32 clubes = 12 classificados + 20 LaLiga): 16 confrontos Ida e Volta (32 jogos) -> 16 avançam
  //   Datas: Ida 27/10, Volta 18/11
  // - Oitavas de Final (16 clubes): 8 confrontos Ida e Volta (16 jogos) -> 8 avançam
  //   Datas: Ida 02/12, Volta 16/12
  // - Quartas de Final (8 clubes): 4 confrontos Ida e Volta (8 jogos) -> 4 avançam
  //   Datas: Ida 06/01, Volta 13/01
  // - Semifinal (4 clubes): 2 confrontos Ida e Volta (4 jogos) -> 2 avançam
  //   Datas: Ida 10/02, Volta 03/03
  // - Grande Final (Jogo Único): 24/04 no Estadio de La Cartuja (Sevilha)
  const eligibleL2 = laLiga2Clubs.filter((c) => c.id !== 'eu_rsob').slice(0, 21);
  const primeiraFasePool = [...eligibleL2, ...esp3Clubs];

  if (shuffled1.length >= 20 && primeiraFasePool.length >= 48) {
    const shuffledP1 = pseudoShuffle(primeiraFasePool.slice(0, 48), seasonYear * 47);

    // 1. PRIMEIRA FASE: 48 times -> 24 confrontos Ida e Volta (48 jogos)
    for (let i = 0; i < 24; i++) {
      const home = shuffledP1[i * 2];
      const away = shuffledP1[i * 2 + 1];
      const idaDate = i < 12 ? `${seasonYear}-08-25` : `${seasonYear}-08-26`;
      const voltaDate = i < 12 ? `${seasonYear}-09-01` : `${seasonYear}-09-02`;
      fixtures.push(
        {
          id: `esp_cdr_p1_m${i}_ida`,
          round: 1,
          competition: 'esp_copa_del_rey',
          homeTeamId: home?.id || 'tbd',
          awayTeamId: away?.id || 'tbd',
          homeScore: null,
          awayScore: null,
          played: false,
          date: idaDate,
          time: '20:00',
          stadiumName: getClubStadiumName(home),
          cupPhase: 'Primeira Fase (Ida)',
          groupName: 'Copa del Rey · Primeira Fase (48 clubes) · Jogo de Ida',
          leg: 1,
        },
        {
          id: `esp_cdr_p1_m${i}_volta`,
          round: 2,
          competition: 'esp_copa_del_rey',
          homeTeamId: away?.id || 'tbd',
          awayTeamId: home?.id || 'tbd',
          homeScore: null,
          awayScore: null,
          played: false,
          date: voltaDate,
          time: '20:00',
          stadiumName: getClubStadiumName(away),
          cupPhase: 'Primeira Fase (Volta)',
          groupName: 'Copa del Rey · Primeira Fase (48 clubes) · Jogo de Volta',
          leg: 2,
        }
      );
    }

    // 2. SEGUNDA FASE: 24 times -> 12 confrontos Ida e Volta (24 jogos)
    for (let i = 0; i < 12; i++) {
      const idaDate = i < 6 ? `${seasonYear}-09-26` : `${seasonYear}-09-27`;
      const voltaDate = i < 6 ? `${seasonYear}-10-03` : `${seasonYear}-10-04`;
      fixtures.push(
        {
          id: `esp_cdr_p2_m${i}_ida`,
          round: 3,
          competition: 'esp_copa_del_rey',
          homeTeamId: `TBD_CDR_P1_${i * 2}`,
          awayTeamId: `TBD_CDR_P1_${i * 2 + 1}`,
          homeScore: null,
          awayScore: null,
          played: false,
          date: idaDate,
          time: '19:00',
          stadiumName: 'Estádio a definir',
          cupPhase: 'Segunda Fase (Ida)',
          groupName: 'Copa del Rey · Segunda Fase (24 clubes) · Jogo de Ida',
          leg: 1,
        },
        {
          id: `esp_cdr_p2_m${i}_volta`,
          round: 4,
          competition: 'esp_copa_del_rey',
          homeTeamId: `TBD_CDR_P1_${i * 2 + 1}`,
          awayTeamId: `TBD_CDR_P1_${i * 2}`,
          homeScore: null,
          awayScore: null,
          played: false,
          date: voltaDate,
          time: '19:00',
          stadiumName: 'Estádio a definir',
          cupPhase: 'Segunda Fase (Volta)',
          groupName: 'Copa del Rey · Segunda Fase (24 clubes) · Jogo de Volta',
          leg: 2,
        }
      );
    }

    // 3. 1/16 DE FINAL: 32 times (12 classificados da 2ª Fase + 20 LaLiga) -> 16 confrontos Ida e Volta (32 jogos)
    for (let i = 0; i < 16; i++) {
      let idaHomeId = 'tbd';
      let idaAwayId = 'tbd';
      let idaHomeClub: Club | undefined;
      let idaAwayClub: Club | undefined;
      if (i < 12) {
        idaHomeId = `TBD_CDR_P2_${i}`;
        idaAwayClub = shuffled1[i];
        idaAwayId = idaAwayClub?.id || 'tbd';
      } else {
        const l1Idx = 12 + (i - 12) * 2;
        idaHomeClub = shuffled1[l1Idx];
        idaAwayClub = shuffled1[l1Idx + 1];
        idaHomeId = idaHomeClub?.id || 'tbd';
        idaAwayId = idaAwayClub?.id || 'tbd';
      }
      fixtures.push(
        {
          id: `esp_cdr_r32_m${i}_ida`,
          round: 5,
          competition: 'esp_copa_del_rey',
          homeTeamId: idaHomeId,
          awayTeamId: idaAwayId,
          homeScore: null,
          awayScore: null,
          played: false,
          date: `${seasonYear}-10-27`,
          time: '20:30',
          stadiumName: idaHomeClub ? getClubStadiumName(idaHomeClub) : 'Estádio a definir',
          cupPhase: '1/16 de Final (Ida)',
          groupName: 'Copa del Rey · 1/16 de Final (32 clubes) · Jogo de Ida',
          leg: 1,
        },
        {
          id: `esp_cdr_r32_m${i}_volta`,
          round: 6,
          competition: 'esp_copa_del_rey',
          homeTeamId: idaAwayId,
          awayTeamId: idaHomeId,
          homeScore: null,
          awayScore: null,
          played: false,
          date: `${seasonYear}-11-18`,
          time: '20:30',
          stadiumName: idaAwayClub ? getClubStadiumName(idaAwayClub) : 'Estádio a definir',
          cupPhase: '1/16 de Final (Volta)',
          groupName: 'Copa del Rey · 1/16 de Final (32 clubes) · Jogo de Volta',
          leg: 2,
        }
      );
    }

    // 4. OITAVAS DE FINAL: 16 times -> 8 confrontos Ida e Volta (16 jogos)
    for (let i = 0; i < 8; i++) {
      fixtures.push(
        {
          id: `esp_cdr_r16_m${i}_ida`,
          round: 7,
          competition: 'esp_copa_del_rey',
          homeTeamId: `TBD_CDR_R32_${i * 2}`,
          awayTeamId: `TBD_CDR_R32_${i * 2 + 1}`,
          homeScore: null,
          awayScore: null,
          played: false,
          date: `${seasonYear}-12-02`,
          time: '20:30',
          stadiumName: 'Estádio a definir',
          cupPhase: 'Oitavas de Final (Ida)',
          groupName: 'Copa del Rey · Oitavas de Final · Jogo de Ida',
          leg: 1,
        },
        {
          id: `esp_cdr_r16_m${i}_volta`,
          round: 8,
          competition: 'esp_copa_del_rey',
          homeTeamId: `TBD_CDR_R32_${i * 2 + 1}`,
          awayTeamId: `TBD_CDR_R32_${i * 2}`,
          homeScore: null,
          awayScore: null,
          played: false,
          date: `${seasonYear}-12-16`,
          time: '20:30',
          stadiumName: 'Estádio a definir',
          cupPhase: 'Oitavas de Final (Volta)',
          groupName: 'Copa del Rey · Oitavas de Final · Jogo de Volta',
          leg: 2,
        }
      );
    }

    // 5. QUARTAS DE FINAL: 8 times -> 4 confrontos Ida e Volta (8 jogos)
    for (let i = 0; i < 4; i++) {
      fixtures.push(
        {
          id: `esp_cdr_qf_m${i}_ida`,
          round: 9,
          competition: 'esp_copa_del_rey',
          homeTeamId: `TBD_CDR_R16_${i * 2}`,
          awayTeamId: `TBD_CDR_R16_${i * 2 + 1}`,
          homeScore: null,
          awayScore: null,
          played: false,
          date: `${nextYear}-01-06`,
          time: '21:00',
          stadiumName: 'Estádio a definir',
          cupPhase: 'Quartas de Final (Ida)',
          groupName: 'Copa del Rey · Quartas de Final · Jogo de Ida',
          leg: 1,
        },
        {
          id: `esp_cdr_qf_m${i}_volta`,
          round: 10,
          competition: 'esp_copa_del_rey',
          homeTeamId: `TBD_CDR_R16_${i * 2 + 1}`,
          awayTeamId: `TBD_CDR_R16_${i * 2}`,
          homeScore: null,
          awayScore: null,
          played: false,
          date: `${nextYear}-01-13`,
          time: '21:00',
          stadiumName: 'Estádio a definir',
          cupPhase: 'Quartas de Final (Volta)',
          groupName: 'Copa del Rey · Quartas de Final · Jogo de Volta',
          leg: 2,
        }
      );
    }

    // 6. SEMIFINAL: 4 times -> 2 confrontos Ida e Volta (4 jogos)
    for (let i = 0; i < 2; i++) {
      fixtures.push(
        {
          id: `esp_cdr_sf_m${i}_ida`,
          round: 11,
          competition: 'esp_copa_del_rey',
          homeTeamId: `TBD_CDR_QF_${i * 2}`,
          awayTeamId: `TBD_CDR_QF_${i * 2 + 1}`,
          homeScore: null,
          awayScore: null,
          played: false,
          date: `${nextYear}-02-10`,
          time: '21:00',
          stadiumName: 'Estádio a definir',
          cupPhase: 'Semifinal (Ida)',
          groupName: 'Copa del Rey · Semifinal · Jogo de Ida',
          leg: 1,
        },
        {
          id: `esp_cdr_sf_m${i}_volta`,
          round: 12,
          competition: 'esp_copa_del_rey',
          homeTeamId: `TBD_CDR_QF_${i * 2 + 1}`,
          awayTeamId: `TBD_CDR_QF_${i * 2}`,
          homeScore: null,
          awayScore: null,
          played: false,
          date: `${nextYear}-03-03`,
          time: '21:00',
          stadiumName: 'Estádio a definir',
          cupPhase: 'Semifinal (Volta)',
          groupName: 'Copa del Rey · Semifinal · Jogo de Volta',
          leg: 2,
        }
      );
    }

    // 7. GRANDE FINAL (Jogo Único) - 24 de abril de 2027
    fixtures.push({
      id: 'esp_cdr_final',
      round: 13,
      competition: 'esp_copa_del_rey',
      homeTeamId: 'TBD_CDR_SF0',
      awayTeamId: 'TBD_CDR_SF1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-24`,
      time: '21:30',
      stadiumName: 'Estadio de La Cartuja (Sevilla)',
      cupPhase: 'Grande Final',
      groupName: 'Copa del Rey · Grande Final (Jogo Único) · Estadio de La Cartuja',
    });

    return fixtures;
  }

  // Fallback legado (20 clubes): 8 clubes disputam a 1ª Fase (Preliminar) -> 4 avançam; 12 clubes entram direto nas Oitavas.
  const prelimClubs = shuffled1.slice(12, 20);
  const directR16Clubs = shuffled1.slice(0, 12);

  for (let i = 0; i < 4; i++) {
    const home = prelimClubs[i * 2];
    const away = prelimClubs[i * 2 + 1];
    fixtures.push({
      id: `esp_cdr_r1_m${i}`,
      round: 1,
      competition: 'esp_copa_del_rey',
      homeTeamId: home?.id || 'tbd',
      awayTeamId: away?.id || 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-10-28`,
      time: '20:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase (Preliminar)',
      groupName: 'Copa del Rey · 1ª Fase Eliminatória em Jogo Único',
    });
  }

  for (let i = 0; i < 8; i++) {
    const home = directR16Clubs[i] || directR16Clubs[0];
    const awayId = i < 4 ? 'TBD_CDR_R1' : directR16Clubs[i + 4]?.id || 'tbd';
    fixtures.push({
      id: `esp_cdr_r16_m${i}`,
      round: 2,
      competition: 'esp_copa_del_rey',
      homeTeamId: home?.id || 'tbd',
      awayTeamId: awayId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-01-13`,
      time: '20:30',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa del Rey · Oitavas de Final em Jogo Único',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `esp_cdr_qf_m${i}`,
      round: 3,
      competition: 'esp_copa_del_rey',
      homeTeamId: 'TBD_CDR_R16',
      awayTeamId: 'TBD_CDR_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-03`,
      time: '21:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa del Rey · Quartas de Final em Jogo Único',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push(
      {
        id: `esp_cdr_sf_m${i}_ida`,
        round: 4,
        competition: 'esp_copa_del_rey',
        homeTeamId: 'TBD_CDR_QF',
        awayTeamId: 'TBD_CDR_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-03-03`,
        time: '21:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Ida)',
        groupName: 'Copa del Rey · Semifinal · Jogo de Ida',
        leg: 1,
      },
      {
        id: `esp_cdr_sf_m${i}_volta`,
        round: 5,
        competition: 'esp_copa_del_rey',
        homeTeamId: 'TBD_CDR_QF',
        awayTeamId: 'TBD_CDR_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-04-21`,
        time: '21:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Volta)',
        groupName: 'Copa del Rey · Semifinal · Jogo de Volta',
        leg: 2,
      }
    );
  }

  fixtures.push({
    id: 'esp_cdr_final',
    round: 6,
    competition: 'esp_copa_del_rey',
    homeTeamId: 'TBD_CDR_SF0',
    awayTeamId: 'TBD_CDR_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-08`,
    time: '21:30',
    stadiumName: 'Estadio de La Cartuja (Sevilla)',
    cupPhase: 'Grande Final',
    groupName: 'Copa del Rey · Grande Decisão no Estadio de La Cartuja',
  });

  return fixtures;
}

export function generateSpanishSupercupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const laLiga = getClubsForEuropeanLeague(clubs, 'esp_laliga');

  // Semifinal 1: 02/02/2027 (Istambul) Barcelona x Atlético de Madrid
  // Semifinal 2: 03/02/2027 (Istambul) Real Sociedad x Real Madrid
  // Final: 06/02/2027 (Istambul)
  const bcn = laLiga.find((c) => c.id === 'eu_fcb')?.id || 'eu_fcb';
  const atm = laLiga.find((c) => c.id === 'eu_atm')?.id || 'eu_atm';
  const rso = laLiga.find((c) => c.id === 'eu_rso')?.id || 'eu_rso';
  const rma = laLiga.find((c) => c.id === 'eu_rma')?.id || 'eu_rma';

  return [
    {
      id: 'esp_super_sf0',
      round: 1,
      competition: 'esp_supercopa',
      homeTeamId: bcn,
      awayTeamId: atm,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-02`,
      time: '20:00',
      stadiumName: 'Atatürk Olympic Stadium (Istambul)',
      cupPhase: 'Semifinal 1',
      groupName: 'Supercopa de España · Semifinal 1 · Istambul',
    },
    {
      id: 'esp_super_sf1',
      round: 1,
      competition: 'esp_supercopa',
      homeTeamId: rso,
      awayTeamId: rma,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-03`,
      time: '20:00',
      stadiumName: 'Atatürk Olympic Stadium (Istambul)',
      cupPhase: 'Semifinal 2',
      groupName: 'Supercopa de España · Semifinal 2 · Istambul',
    },
    {
      id: 'esp_super_final',
      round: 2,
      competition: 'esp_supercopa',
      homeTeamId: 'TBD_SUPER_SF0',
      awayTeamId: 'TBD_SUPER_SF1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-06`,
      time: '20:00',
      stadiumName: 'Atatürk Olympic Stadium (Istambul)',
      cupPhase: 'Grande Final',
      groupName: 'Supercopa de España · Grande Decisão · Istambul',
    },
  ];
}

// ==========================================
// 2. ALEMANHA: DFB-Pokal & Franz Beckenbauer Supercup
// ==========================================

export function generateDfbPokalFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const bld1 = getClubsForEuropeanLeague(clubs, 'ger_bundesliga');
  const bld2 = getClubsForEuropeanLeague(clubs, 'ger_bundesliga2');
  const ger3Clubs = clubs.filter((c) => c.id.startsWith('eu_ger3_'));
  const shuffled1 = pseudoShuffle(bld1, seasonYear * 37);
  const shuffled2 = pseudoShuffle(bld2, seasonYear * 53);
  const shuffled3 = pseudoShuffle(ger3Clubs, seasonYear * 71);
  const fixtures: Fixture[] = [];

  // Formato oficial completo com 64 clubes (18 Bundesliga + 18 2. Bundesliga + 28 clubes da 3. Liga/Regionalliga):
  // - Todos os 64 clubes iniciam na Primeira Fase (32 confrontos Ida e Volta = 64 jogos)
  // - Regra de chaveamento: Clubes da Bundesliga (Série A) NÃO podem se enfrentar na 1ª Fase nem na 2ª Fase (somente a partir das Oitavas)
  // - Todas as fases em Ida e Volta, exceto a Grande Final em Jogo Único no Olympiastadion (Berlim)
  // - Datas oficiais 2026/27:
  //   1ª Fase: 21–24/08/2026 (Ida) e 01–02/09/2026 (Volta) — 64 jogos
  //   2ª Fase: 06–07/10/2026 (Ida) e 27–28/10/2026 (Volta) — 32 jogos
  //   Oitavas: 01–02/12/2026 (Ida) e 15–16/12/2026 (Volta) — 16 jogos
  //   Quartas: 02–03/02/2027 (Ida) e 09–10/02/2027 (Volta) — 8 jogos
  //   Semifinal: 20–21/04/2027 (Ida) e 11–12/05/2027 (Volta) — 4 jogos
  //   Final: 29/05/2027 (Jogo Único em Berlim) — 1 jogo
  //   Total: 125 jogos
  if (shuffled1.length >= 18 && shuffled2.length >= 18 && shuffled3.length >= 28) {
    const b1Pool = shuffled1.slice(0, 18); // 18 Bundesliga
    const lowerPool = pseudoShuffle(
      [...shuffled2.slice(0, 18), ...shuffled3.slice(0, 28)],
      seasonYear * 89
    ); // 46 clubes fora da Bundesliga

    // Monta os 32 confrontos da 1ª Fase garantindo ZERO duelos Bundesliga x Bundesliga:
    // 18 confrontos: clube de divisão inferior (manda Ida) x clube da Bundesliga (manda Volta)
    // 14 confrontos: clube inferior x clube inferior
    const rawTies: Array<{ homeIda: Club; awayIda: Club }> = [];
    for (let i = 0; i < 18; i++) {
      rawTies.push({ homeIda: lowerPool[i], awayIda: b1Pool[i] });
    }
    for (let i = 0; i < 14; i++) {
      rawTies.push({
        homeIda: lowerPool[18 + i * 2],
        awayIda: lowerPool[18 + i * 2 + 1],
      });
    }

    // Move confrontos de Bayern (eu_bay) e Dortmund (eu_bvb) para os últimos 8 slots (24..31),
    // que jogam a Ida em 24/08/2026 (evitando qualquer conflito com a Supercopa em 22/08/2026).
    const supercupTeams = new Set(['eu_bay', 'eu_bvb']);
    const supercupTies = rawTies.filter(
      (t) => supercupTeams.has(t.homeIda.id) || supercupTeams.has(t.awayIda.id)
    );
    const otherTies = rawTies.filter(
      (t) => !supercupTeams.has(t.homeIda.id) && !supercupTeams.has(t.awayIda.id)
    );
    const orderedTies = [...otherTies, ...supercupTies];

    const p1IdaDates = [
      `${seasonYear}-08-21`,
      `${seasonYear}-08-22`,
      `${seasonYear}-08-23`,
      `${seasonYear}-08-24`,
    ];
    const p1VoltaDates = [`${seasonYear}-09-01`, `${seasonYear}-09-02`];

    // 1ª Fase (64 clubes -> 32 confrontos Ida e Volta = 64 jogos)
    for (let i = 0; i < 32; i++) {
      const { homeIda, awayIda } = orderedTies[i];
      const idaDate = p1IdaDates[Math.floor(i / 8)];
      const voltaDate = p1VoltaDates[i < 16 ? 0 : 1];
      const idaTime = i % 2 === 0 ? '15:30' : '18:00';
      const voltaTime = i % 2 === 0 ? '18:30' : '20:45';

      fixtures.push({
        id: `ger_dfb_p1_m${i}_ida`,
        round: 1,
        leg: 1,
        competition: 'ger_dfb_pokal',
        homeTeamId: homeIda?.id || 'tbd',
        awayTeamId: awayIda?.id || 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: idaDate,
        time: idaTime,
        stadiumName: getClubStadiumName(homeIda),
        cupPhase: 'Primeira Fase (Ida)',
        groupName: 'DFB-Pokal · Primeira Fase (Ida · 64 Clubes)',
      });
      fixtures.push({
        id: `ger_dfb_p1_m${i}_volta`,
        round: 2,
        leg: 2,
        competition: 'ger_dfb_pokal',
        homeTeamId: awayIda?.id || 'tbd',
        awayTeamId: homeIda?.id || 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: voltaDate,
        time: voltaTime,
        stadiumName: getClubStadiumName(awayIda),
        cupPhase: 'Primeira Fase (Volta)',
        groupName: 'DFB-Pokal · Primeira Fase (Volta · 64 Clubes)',
      });
    }

    // 2ª Fase (32 clubes -> 16 confrontos Ida e Volta = 32 jogos)
    // Os pares são sorteados dinamicamente no sincronizador ao término da 1ª Fase,
    // separando clubes da Bundesliga para evitar confrontos entre times da Série A antes das Oitavas!
    for (let i = 0; i < 16; i++) {
      const idaDate = i < 8 ? `${seasonYear}-10-06` : `${seasonYear}-10-07`;
      const voltaDate = i < 8 ? `${seasonYear}-10-27` : `${seasonYear}-10-28`;
      const time = i % 2 === 0 ? '18:30' : '20:45';
      const slotA = `TBD_DFB_P1_${i * 2}`;
      const slotB = `TBD_DFB_P1_${i * 2 + 1}`;

      fixtures.push({
        id: `ger_dfb_r32_m${i}_ida`,
        round: 3,
        leg: 1,
        competition: 'ger_dfb_pokal',
        homeTeamId: slotA,
        awayTeamId: slotB,
        homeScore: null,
        awayScore: null,
        played: false,
        date: idaDate,
        time,
        stadiumName: 'Estádio a definir',
        cupPhase: 'Segunda Fase (Ida)',
        groupName: 'DFB-Pokal · Segunda Fase (Ida · 32 Clubes)',
      });
      fixtures.push({
        id: `ger_dfb_r32_m${i}_volta`,
        round: 4,
        leg: 2,
        competition: 'ger_dfb_pokal',
        homeTeamId: slotB,
        awayTeamId: slotA,
        homeScore: null,
        awayScore: null,
        played: false,
        date: voltaDate,
        time,
        stadiumName: 'Estádio a definir',
        cupPhase: 'Segunda Fase (Volta)',
        groupName: 'DFB-Pokal · Segunda Fase (Volta · 32 Clubes)',
      });
    }

    // Oitavas de Final (16 clubes -> 8 confrontos Ida e Volta = 16 jogos)
    // A partir desta fase clubes da Bundesliga podem se enfrentar livremente.
    for (let i = 0; i < 8; i++) {
      const idaDate = i < 4 ? `${seasonYear}-12-01` : `${seasonYear}-12-02`;
      const voltaDate = i < 4 ? `${seasonYear}-12-15` : `${seasonYear}-12-16`;
      const time = i % 2 === 0 ? '18:30' : '20:45';
      const slotA = `TBD_DFB_R32_${i * 2}`;
      const slotB = `TBD_DFB_R32_${i * 2 + 1}`;

      fixtures.push({
        id: `ger_dfb_r16_m${i}_ida`,
        round: 5,
        leg: 1,
        competition: 'ger_dfb_pokal',
        homeTeamId: slotA,
        awayTeamId: slotB,
        homeScore: null,
        awayScore: null,
        played: false,
        date: idaDate,
        time,
        stadiumName: 'Estádio a definir',
        cupPhase: 'Oitavas de Final (Ida)',
        groupName: 'DFB-Pokal · Oitavas de Final (Ida)',
      });
      fixtures.push({
        id: `ger_dfb_r16_m${i}_volta`,
        round: 6,
        leg: 2,
        competition: 'ger_dfb_pokal',
        homeTeamId: slotB,
        awayTeamId: slotA,
        homeScore: null,
        awayScore: null,
        played: false,
        date: voltaDate,
        time,
        stadiumName: 'Estádio a definir',
        cupPhase: 'Oitavas de Final (Volta)',
        groupName: 'DFB-Pokal · Oitavas de Final (Volta)',
      });
    }

    // Quartas de Final (8 clubes -> 4 confrontos Ida e Volta = 8 jogos)
    for (let i = 0; i < 4; i++) {
      const idaDate = i < 2 ? `${nextYear}-02-02` : `${nextYear}-02-03`;
      const voltaDate = i < 2 ? `${nextYear}-02-09` : `${nextYear}-02-10`;
      const time = i % 2 === 0 ? '18:30' : '20:45';
      const slotA = `TBD_DFB_R16_${i * 2}`;
      const slotB = `TBD_DFB_R16_${i * 2 + 1}`;

      fixtures.push({
        id: `ger_dfb_qf_m${i}_ida`,
        round: 7,
        leg: 1,
        competition: 'ger_dfb_pokal',
        homeTeamId: slotA,
        awayTeamId: slotB,
        homeScore: null,
        awayScore: null,
        played: false,
        date: idaDate,
        time,
        stadiumName: 'Estádio a definir',
        cupPhase: 'Quartas de Final (Ida)',
        groupName: 'DFB-Pokal · Quartas de Final (Ida)',
      });
      fixtures.push({
        id: `ger_dfb_qf_m${i}_volta`,
        round: 8,
        leg: 2,
        competition: 'ger_dfb_pokal',
        homeTeamId: slotB,
        awayTeamId: slotA,
        homeScore: null,
        awayScore: null,
        played: false,
        date: voltaDate,
        time,
        stadiumName: 'Estádio a definir',
        cupPhase: 'Quartas de Final (Volta)',
        groupName: 'DFB-Pokal · Quartas de Final (Volta)',
      });
    }

    // Semifinal (4 clubes -> 2 confrontos Ida e Volta = 4 jogos)
    for (let i = 0; i < 2; i++) {
      const idaDate = i === 0 ? `${nextYear}-04-20` : `${nextYear}-04-21`;
      const voltaDate = i === 0 ? `${nextYear}-05-11` : `${nextYear}-05-12`;
      const slotA = `TBD_DFB_QF_${i * 2}`;
      const slotB = `TBD_DFB_QF_${i * 2 + 1}`;

      fixtures.push({
        id: `ger_dfb_sf_m${i}_ida`,
        round: 9,
        leg: 1,
        competition: 'ger_dfb_pokal',
        homeTeamId: slotA,
        awayTeamId: slotB,
        homeScore: null,
        awayScore: null,
        played: false,
        date: idaDate,
        time: '20:45',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Ida)',
        groupName: 'DFB-Pokal · Semifinal (Ida)',
      });
      fixtures.push({
        id: `ger_dfb_sf_m${i}_volta`,
        round: 10,
        leg: 2,
        competition: 'ger_dfb_pokal',
        homeTeamId: slotB,
        awayTeamId: slotA,
        homeScore: null,
        awayScore: null,
        played: false,
        date: voltaDate,
        time: '20:45',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Volta)',
        groupName: 'DFB-Pokal · Semifinal (Volta)',
      });
    }

    // Grande Final em Jogo Único no Olympiastadion (Berlim) — 29 de maio de 2027
    fixtures.push({
      id: 'ger_dfb_final',
      round: 11,
      competition: 'ger_dfb_pokal',
      homeTeamId: 'TBD_DFB_SF0',
      awayTeamId: 'TBD_DFB_SF1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-29`,
      time: '20:00',
      stadiumName: 'Olympiastadion (Berlin)',
      cupPhase: 'Grande Final',
      groupName: 'DFB-Pokal · Grande Decisão em Jogo Único (Berlim)',
    });

    return fixtures;
  }

  // Fallback legado com 36 clubes (18 Bundesliga + 18 2. Bundesliga):
  if (shuffled2.length >= 18 && shuffled1.length >= 18) {
    const prelimClubs = shuffled2.slice(10, 18); // 8 clubes da 2. Bundesliga
    const directBld2 = shuffled2.slice(0, 10); // 10 clubes da 2. Bundesliga entram nos 16-avos

    for (let i = 0; i < 4; i++) {
      const home = prelimClubs[i * 2];
      const away = prelimClubs[i * 2 + 1];
      fixtures.push({
        id: `ger_dfb_r0_m${i}`,
        round: 1,
        competition: 'ger_dfb_pokal',
        homeTeamId: home?.id || 'tbd',
        awayTeamId: away?.id || 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-08-15`,
        time: '15:30',
        stadiumName: getClubStadiumName(home),
        cupPhase: '1ª Fase (Preliminar)',
        groupName: 'DFB-Pokal · 1ª Fase Preliminar em Jogo Único',
      });
    }

    for (let i = 0; i < 16; i++) {
      let homeId = 'tbd';
      let awayId = 'tbd';
      let homeClub: Club | undefined;
      if (i < 4) {
        homeId = `TBD_DFB_R0_${i}`;
        awayId = shuffled1[i]?.id || 'tbd';
      } else if (i < 14) {
        homeClub = directBld2[i - 4];
        homeId = homeClub?.id || 'tbd';
        awayId = shuffled1[i]?.id || 'tbd';
      } else {
        const bIdx = 14 + (i - 14) * 2;
        homeClub = shuffled1[bIdx];
        homeId = homeClub?.id || 'tbd';
        awayId = shuffled1[bIdx + 1]?.id || 'tbd';
      }
      fixtures.push({
        id: `ger_dfb_r1_m${i}`,
        round: 2,
        competition: 'ger_dfb_pokal',
        homeTeamId: homeId,
        awayTeamId: awayId,
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-10-28`,
        time: '19:45',
        stadiumName: homeClub ? getClubStadiumName(homeClub) : 'Estádio a definir',
        cupPhase: '2ª Fase (16-avos)',
        groupName: 'DFB-Pokal · 16-avos de Final em Jogo Único',
      });
    }

    for (let i = 0; i < 8; i++) {
      fixtures.push({
        id: `ger_dfb_r16_m${i}`,
        round: 3,
        competition: 'ger_dfb_pokal',
        homeTeamId: 'TBD_DFB_R1',
        awayTeamId: 'TBD_DFB_R1',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-12-02`,
        time: '20:45',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Oitavas de Final',
        groupName: 'DFB-Pokal · Oitavas de Final em Jogo Único',
      });
    }

    for (let i = 0; i < 4; i++) {
      fixtures.push({
        id: `ger_dfb_qf_m${i}`,
        round: 4,
        competition: 'ger_dfb_pokal',
        homeTeamId: 'TBD_DFB_R16',
        awayTeamId: 'TBD_DFB_R16',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-02-10`,
        time: '20:45',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Quartas de Final',
        groupName: 'DFB-Pokal · Quartas de Final em Jogo Único',
      });
    }

    for (let i = 0; i < 2; i++) {
      fixtures.push({
        id: `ger_dfb_sf_m${i}`,
        round: 5,
        competition: 'ger_dfb_pokal',
        homeTeamId: 'TBD_DFB_QF',
        awayTeamId: 'TBD_DFB_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-04-07`,
        time: '20:45',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal',
        groupName: 'DFB-Pokal · Semifinal em Jogo Único',
      });
    }

    fixtures.push({
      id: 'ger_dfb_final',
      round: 6,
      competition: 'ger_dfb_pokal',
      homeTeamId: 'TBD_DFB_SF0',
      awayTeamId: 'TBD_DFB_SF1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-29`,
      time: '20:00',
      stadiumName: 'Olympiastadion (Berlin)',
      cupPhase: 'Grande Final',
      groupName: 'DFB-Pokal · Grande Decisão no Olympiastadion de Berlim',
    });

    return fixtures;
  }

  // Fallback legado (18 clubes): 4 disputam preliminar -> 2 avançam; 14 entram direto nas Oitavas (16 clubes).
  const prelim = shuffled1.slice(14, 18);
  const directR16 = shuffled1.slice(0, 14);

  for (let i = 0; i < 2; i++) {
    const home = prelim[i * 2];
    const away = prelim[i * 2 + 1];
    fixtures.push({
      id: `ger_dfb_r1_m${i}`,
      round: 1,
      competition: 'ger_dfb_pokal',
      homeTeamId: home?.id || 'tbd',
      awayTeamId: away?.id || 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-10-28`,
      time: '19:45',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Rodada',
      groupName: 'DFB-Pokal · 1ª Fase em Jogo Único',
    });
  }

  for (let i = 0; i < 8; i++) {
    const pairIdx = 2 + (i - 2) * 2;
    const home = i < 2 ? directR16[i] : directR16[pairIdx];
    const awayId = i < 2 ? 'TBD_DFB_R1' : directR16[pairIdx + 1]?.id || 'tbd';
    fixtures.push({
      id: `ger_dfb_r16_m${i}`,
      round: 2,
      competition: 'ger_dfb_pokal',
      homeTeamId: home?.id || 'tbd',
      awayTeamId: awayId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-12-02`,
      time: '20:45',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Oitavas de Final',
      groupName: 'DFB-Pokal · Oitavas de Final em Jogo Único',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `ger_dfb_qf_m${i}`,
      round: 3,
      competition: 'ger_dfb_pokal',
      homeTeamId: 'TBD_DFB_R16',
      awayTeamId: 'TBD_DFB_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-10`,
      time: '20:45',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'DFB-Pokal · Quartas de Final em Jogo Único',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `ger_dfb_sf_m${i}`,
      round: 4,
      competition: 'ger_dfb_pokal',
      homeTeamId: 'TBD_DFB_QF',
      awayTeamId: 'TBD_DFB_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-07`,
      time: '20:45',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'DFB-Pokal · Semifinal em Jogo Único',
    });
  }

  fixtures.push({
    id: 'ger_dfb_final',
    round: 5,
    competition: 'ger_dfb_pokal',
    homeTeamId: 'TBD_DFB_SF0',
    awayTeamId: 'TBD_DFB_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-29`,
    time: '20:00',
    stadiumName: 'Olympiastadion (Berlin)',
    cupPhase: 'Grande Final',
    groupName: 'DFB-Pokal · Grande Decisão no Olympiastadion de Berlim',
  });

  return fixtures;
}

export function generateGermanSupercupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const bld = getClubsForEuropeanLeague(clubs, 'ger_bundesliga');
  const bay = bld.find((c) => c.id === 'eu_bay')?.id || 'eu_bay';
  const bvb = bld.find((c) => c.id === 'eu_bvb')?.id || 'eu_bvb';

  // 22 de agosto de 2026: Bayern de Munique x Borussia Dortmund
  return [
    {
      id: 'ger_supercup_final',
      round: 1,
      competition: 'ger_supercup',
      homeTeamId: bay,
      awayTeamId: bvb,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-08-22`,
      time: '20:30',
      stadiumName: 'Allianz Arena (Munique)',
      cupPhase: 'Franz Beckenbauer Supercup',
      groupName: 'Supercopa da Alemanha · Franz Beckenbauer Supercup',
    },
  ];
}

// ==========================================
// 3. FRANÇA: Coupe de France & Trophée des Champions
// ==========================================

export function generateCoupeDeFranceFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const ligue1 = getClubsForEuropeanLeague(clubs, 'fra_ligue1');
  const ligue2 = getClubsForEuropeanLeague(clubs, 'fra_ligue2');
  const fra3Clubs = clubs.filter((c) => c.id.startsWith('eu_fra3_'));
  const shuffled1 = pseudoShuffle(ligue1, seasonYear * 41);
  const shuffled2 = pseudoShuffle(ligue2, seasonYear * 67);
  const fixtures: Fixture[] = [];

  // Formato oficial completo (56 clubes · 109 jogos):
  // - Primeira Fase (20 clubes National/N2): 10 confrontos Ida e Volta (20 jogos) -> 10 avançam
  //   Datas: Ida 02/09, Volta 12/09
  // - Segunda Fase (28 clubes = 10 classificados da 1ª Fase + 18 Ligue 2): 14 confrontos Ida e Volta (28 jogos) -> 14 avançam
  //   Datas: Ida 26/09, Volta 10/10
  // - Terceira Fase / 16-avos (32 clubes = 14 classificados da 2ª Fase + 18 Ligue 1): 16 confrontos Ida e Volta (32 jogos) -> 16 avançam
  //   Datas: Ida 24/10, Volta 15/11
  // - Oitavas de Final (16 clubes): 8 confrontos Ida e Volta (16 jogos) -> 8 avançam
  //   Datas: Ida 28/11, Volta 19/12
  // - Quartas de Final (8 clubes): 4 confrontos Ida e Volta (8 jogos) -> 4 avançam
  //   Datas: Ida 10/01, Volta 03/02
  // - Semifinal (4 clubes): 2 confrontos Ida e Volta (4 jogos) -> 2 avançam
  //   Datas: Ida 03/03, Volta 21/04
  // - Grande Final (Jogo Único): 15/05 no Stade de France (Saint-Denis)
  if (shuffled1.length >= 18 && shuffled2.length >= 18 && fra3Clubs.length >= 20) {
    const shuffledP1 = pseudoShuffle(fra3Clubs.slice(0, 20), seasonYear * 59);

    // 1. PRIMEIRA FASE: 20 times -> 10 confrontos Ida e Volta (20 jogos)
    for (let i = 0; i < 10; i++) {
      const home = shuffledP1[i * 2];
      const away = shuffledP1[i * 2 + 1];
      fixtures.push(
        {
          id: `fra_cdf_p1_m${i}_ida`,
          round: 1,
          competition: 'fra_coupe_de_france',
          homeTeamId: home?.id || 'tbd',
          awayTeamId: away?.id || 'tbd',
          homeScore: null,
          awayScore: null,
          played: false,
          date: `${seasonYear}-09-02`,
          time: '20:00',
          stadiumName: getClubStadiumName(home),
          cupPhase: 'Primeira Fase (Ida)',
          groupName: 'Coupe de France · Primeira Fase (20 clubes) · Jogo de Ida',
          leg: 1,
        },
        {
          id: `fra_cdf_p1_m${i}_volta`,
          round: 2,
          competition: 'fra_coupe_de_france',
          homeTeamId: away?.id || 'tbd',
          awayTeamId: home?.id || 'tbd',
          homeScore: null,
          awayScore: null,
          played: false,
          date: `${seasonYear}-09-12`,
          time: '19:00',
          stadiumName: getClubStadiumName(away),
          cupPhase: 'Primeira Fase (Volta)',
          groupName: 'Coupe de France · Primeira Fase (20 clubes) · Jogo de Volta',
          leg: 2,
        }
      );
    }

    // 2. SEGUNDA FASE: 28 times (10 classificados da 1ª Fase + 18 Ligue 2) -> 14 confrontos Ida e Volta (28 jogos)
    for (let i = 0; i < 14; i++) {
      let idaHomeId = 'tbd';
      let idaAwayId = 'tbd';
      let idaHomeClub: Club | undefined;
      let idaAwayClub: Club | undefined;
      if (i < 10) {
        idaHomeId = `TBD_CDF_P1_${i}`;
        idaAwayClub = shuffled2[i];
        idaAwayId = idaAwayClub?.id || 'tbd';
      } else {
        const l2Idx = 10 + (i - 10) * 2;
        idaHomeClub = shuffled2[l2Idx];
        idaAwayClub = shuffled2[l2Idx + 1];
        idaHomeId = idaHomeClub?.id || 'tbd';
        idaAwayId = idaAwayClub?.id || 'tbd';
      }
      fixtures.push(
        {
          id: `fra_cdf_p2_m${i}_ida`,
          round: 3,
          competition: 'fra_coupe_de_france',
          homeTeamId: idaHomeId,
          awayTeamId: idaAwayId,
          homeScore: null,
          awayScore: null,
          played: false,
          date: `${seasonYear}-09-26`,
          time: '19:00',
          stadiumName: idaHomeClub ? getClubStadiumName(idaHomeClub) : 'Estádio a definir',
          cupPhase: 'Segunda Fase (Ida)',
          groupName: 'Coupe de France · Segunda Fase (28 clubes) · Jogo de Ida',
          leg: 1,
        },
        {
          id: `fra_cdf_p2_m${i}_volta`,
          round: 4,
          competition: 'fra_coupe_de_france',
          homeTeamId: idaAwayId,
          awayTeamId: idaHomeId,
          homeScore: null,
          awayScore: null,
          played: false,
          date: `${seasonYear}-10-10`,
          time: '19:00',
          stadiumName: idaAwayClub ? getClubStadiumName(idaAwayClub) : 'Estádio a definir',
          cupPhase: 'Segunda Fase (Volta)',
          groupName: 'Coupe de France · Segunda Fase (28 clubes) · Jogo de Volta',
          leg: 2,
        }
      );
    }

    // 3. TERCEIRA FASE: 32 times (14 classificados da 2ª Fase + 18 Ligue 1) -> 16 confrontos Ida e Volta (32 jogos)
    for (let i = 0; i < 16; i++) {
      let idaHomeId = 'tbd';
      let idaAwayId = 'tbd';
      let idaHomeClub: Club | undefined;
      let idaAwayClub: Club | undefined;
      if (i < 14) {
        idaHomeId = `TBD_CDF_P2_${i}`;
        idaAwayClub = shuffled1[i];
        idaAwayId = idaAwayClub?.id || 'tbd';
      } else {
        const l1Idx = 14 + (i - 14) * 2;
        idaHomeClub = shuffled1[l1Idx];
        idaAwayClub = shuffled1[l1Idx + 1];
        idaHomeId = idaHomeClub?.id || 'tbd';
        idaAwayId = idaAwayClub?.id || 'tbd';
      }
      fixtures.push(
        {
          id: `fra_cdf_r32_m${i}_ida`,
          round: 5,
          competition: 'fra_coupe_de_france',
          homeTeamId: idaHomeId,
          awayTeamId: idaAwayId,
          homeScore: null,
          awayScore: null,
          played: false,
          date: `${seasonYear}-10-24`,
          time: '20:45',
          stadiumName: idaHomeClub ? getClubStadiumName(idaHomeClub) : 'Estádio a definir',
          cupPhase: 'Terceira Fase (Ida)',
          groupName: 'Coupe de France · Terceira Fase (32 clubes) · Jogo de Ida',
          leg: 1,
        },
        {
          id: `fra_cdf_r32_m${i}_volta`,
          round: 6,
          competition: 'fra_coupe_de_france',
          homeTeamId: idaAwayId,
          awayTeamId: idaHomeId,
          homeScore: null,
          awayScore: null,
          played: false,
          date: `${seasonYear}-11-15`,
          time: '20:45',
          stadiumName: idaAwayClub ? getClubStadiumName(idaAwayClub) : 'Estádio a definir',
          cupPhase: 'Terceira Fase (Volta)',
          groupName: 'Coupe de France · Terceira Fase (32 clubes) · Jogo de Volta',
          leg: 2,
        }
      );
    }

    // 4. OITAVAS DE FINAL: 16 times -> 8 confrontos Ida e Volta (16 jogos)
    for (let i = 0; i < 8; i++) {
      fixtures.push(
        {
          id: `fra_cdf_r16_m${i}_ida`,
          round: 7,
          competition: 'fra_coupe_de_france',
          homeTeamId: `TBD_CDF_R32_${i * 2}`,
          awayTeamId: `TBD_CDF_R32_${i * 2 + 1}`,
          homeScore: null,
          awayScore: null,
          played: false,
          date: `${seasonYear}-11-28`,
          time: '20:45',
          stadiumName: 'Estádio a definir',
          cupPhase: 'Oitavas de Final (Ida)',
          groupName: 'Coupe de France · Oitavas de Final · Jogo de Ida',
          leg: 1,
        },
        {
          id: `fra_cdf_r16_m${i}_volta`,
          round: 8,
          competition: 'fra_coupe_de_france',
          homeTeamId: `TBD_CDF_R32_${i * 2 + 1}`,
          awayTeamId: `TBD_CDF_R32_${i * 2}`,
          homeScore: null,
          awayScore: null,
          played: false,
          date: `${seasonYear}-12-19`,
          time: '20:45',
          stadiumName: 'Estádio a definir',
          cupPhase: 'Oitavas de Final (Volta)',
          groupName: 'Coupe de France · Oitavas de Final · Jogo de Volta',
          leg: 2,
        }
      );
    }

    // 5. QUARTAS DE FINAL: 8 times -> 4 confrontos Ida e Volta (8 jogos)
    for (let i = 0; i < 4; i++) {
      fixtures.push(
        {
          id: `fra_cdf_qf_m${i}_ida`,
          round: 9,
          competition: 'fra_coupe_de_france',
          homeTeamId: `TBD_CDF_R16_${i * 2}`,
          awayTeamId: `TBD_CDF_R16_${i * 2 + 1}`,
          homeScore: null,
          awayScore: null,
          played: false,
          date: `${nextYear}-01-10`,
          time: '21:00',
          stadiumName: 'Estádio a definir',
          cupPhase: 'Quartas de Final (Ida)',
          groupName: 'Coupe de France · Quartas de Final · Jogo de Ida',
          leg: 1,
        },
        {
          id: `fra_cdf_qf_m${i}_volta`,
          round: 10,
          competition: 'fra_coupe_de_france',
          homeTeamId: `TBD_CDF_R16_${i * 2 + 1}`,
          awayTeamId: `TBD_CDF_R16_${i * 2}`,
          homeScore: null,
          awayScore: null,
          played: false,
          date: `${nextYear}-02-03`,
          time: '21:00',
          stadiumName: 'Estádio a definir',
          cupPhase: 'Quartas de Final (Volta)',
          groupName: 'Coupe de France · Quartas de Final · Jogo de Volta',
          leg: 2,
        }
      );
    }

    // 6. SEMIFINAL: 4 times -> 2 confrontos Ida e Volta (4 jogos)
    for (let i = 0; i < 2; i++) {
      fixtures.push(
        {
          id: `fra_cdf_sf_m${i}_ida`,
          round: 11,
          competition: 'fra_coupe_de_france',
          homeTeamId: `TBD_CDF_QF_${i * 2}`,
          awayTeamId: `TBD_CDF_QF_${i * 2 + 1}`,
          homeScore: null,
          awayScore: null,
          played: false,
          date: `${nextYear}-03-03`,
          time: '21:00',
          stadiumName: 'Estádio a definir',
          cupPhase: 'Semifinal (Ida)',
          groupName: 'Coupe de France · Semifinal · Jogo de Ida',
          leg: 1,
        },
        {
          id: `fra_cdf_sf_m${i}_volta`,
          round: 12,
          competition: 'fra_coupe_de_france',
          homeTeamId: `TBD_CDF_QF_${i * 2 + 1}`,
          awayTeamId: `TBD_CDF_QF_${i * 2}`,
          homeScore: null,
          awayScore: null,
          played: false,
          date: `${nextYear}-04-21`,
          time: '21:00',
          stadiumName: 'Estádio a definir',
          cupPhase: 'Semifinal (Volta)',
          groupName: 'Coupe de France · Semifinal · Jogo de Volta',
          leg: 2,
        }
      );
    }

    // 7. GRANDE FINAL (Jogo Único) - 15 de maio de 2027
    fixtures.push({
      id: 'fra_cdf_final',
      round: 13,
      competition: 'fra_coupe_de_france',
      homeTeamId: 'TBD_CDF_SF0',
      awayTeamId: 'TBD_CDF_SF1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-15`,
      time: '21:00',
      stadiumName: 'Stade de France (Saint-Denis)',
      cupPhase: 'Grande Final',
      groupName: 'Coupe de France · Grande Final (Jogo Único) · Stade de France',
    });

    return fixtures;
  }

  // Fallback legado (18 clubes)
  const prelim = shuffled1.slice(14, 18);
  const directR16 = shuffled1.slice(0, 14);

  for (let i = 0; i < 2; i++) {
    const home = prelim[i * 2];
    const away = prelim[i * 2 + 1];
    fixtures.push({
      id: `fra_cdf_r1_m${i}`,
      round: 1,
      competition: 'fra_coupe_de_france',
      homeTeamId: home?.id || 'tbd',
      awayTeamId: away?.id || 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-12-02`,
      time: '20:45',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase',
      groupName: 'Coupe de France · 1ª Fase Eliminatória',
    });
  }

  for (let i = 0; i < 8; i++) {
    const pairIdx = 2 + (i - 2) * 2;
    const home = i < 2 ? directR16[i] : directR16[pairIdx];
    const awayId = i < 2 ? 'TBD_CDF_R1' : directR16[pairIdx + 1]?.id || 'tbd';
    fixtures.push({
      id: `fra_cdf_r16_m${i}`,
      round: 2,
      competition: 'fra_coupe_de_france',
      homeTeamId: home?.id || 'tbd',
      awayTeamId: awayId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-01-13`,
      time: '21:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Oitavas de Final',
      groupName: 'Coupe de France · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `fra_cdf_qf_m${i}`,
      round: 3,
      competition: 'fra_coupe_de_france',
      homeTeamId: 'TBD_CDF_R16',
      awayTeamId: 'TBD_CDF_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-10`,
      time: '21:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Coupe de France · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `fra_cdf_sf_m${i}`,
      round: 4,
      competition: 'fra_coupe_de_france',
      homeTeamId: 'TBD_CDF_QF',
      awayTeamId: 'TBD_CDF_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-07`,
      time: '21:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Coupe de France · Semifinal',
    });
  }

  fixtures.push({
    id: 'fra_cdf_final',
    round: 5,
    competition: 'fra_coupe_de_france',
    homeTeamId: 'TBD_CDF_SF0',
    awayTeamId: 'TBD_CDF_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-29`,
    time: '21:00',
    stadiumName: 'Stade de France (Saint-Denis)',
    cupPhase: 'Grande Final',
    groupName: 'Coupe de France · Grande Decisão no Stade de France',
  });

  return fixtures;
}

export function generateFrenchSupercupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const l1 = getClubsForEuropeanLeague(clubs, 'fra_ligue1');
  const rcl = l1.find((c) => c.id === 'eu_rcl')?.id || 'eu_rcl';
  const psg = l1.find((c) => c.id === 'eu_psg')?.id || 'eu_psg';

  // Supercopa da França · 16 de agosto de 2026 · LENS X PSG
  return [
    {
      id: 'fra_super_final',
      round: 1,
      competition: 'fra_trophee_champions',
      homeTeamId: rcl,
      awayTeamId: psg,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-08-16`,
      time: '20:45',
      stadiumName: 'Stade de France (Saint-Denis)',
      cupPhase: 'Trophée des Champions',
      groupName: 'Supercopa da França · Trophée des Champions',
    },
  ];
}

// ==========================================
// 4. ITÁLIA: Coppa Italia & Supercoppa Italiana
// ==========================================

export function generateCoppaItaliaFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const serieA = getClubsForEuropeanLeague(clubs, 'ita_serie_a');
  const serieB = getClubsForEuropeanLeague(clubs, 'ita_serie_b');
  const ita3Clubs = clubs.filter((c) => c.id.startsWith('eu_ita3_'));
  const fixtures: Fixture[] = [];

  // Formato oficial completo (44 clubes · 85 jogos):
  // - Primeira Fase (24 clubes = 20 Serie B + 4 Serie C): 12 confrontos Ida e Volta (24 jogos) -> 12 avançam
  //   Datas: Ida 19 e 20/08, Volta 26 e 27/08
  // - Segunda Fase (32 clubes = 12 classificados da 1ª Fase + 20 Serie A): 16 confrontos Ida e Volta (32 jogos) -> 16 avançam
  //   Datas: Ida 01 e 02/09, Volta 15 e 16/09
  // - Oitavas de Final (16 clubes): 8 confrontos Ida e Volta (16 jogos) -> 8 avançam
  //   Datas: Ida 02 e 03/12, Volta 16 e 17/12
  // - Quartas de Final (8 clubes): 4 confrontos Ida e Volta (8 jogos) -> 4 avançam
  //   Datas: Ida 03 e 04/02, Volta 10 e 11/02
  // - Semifinal (4 clubes): 2 confrontos Ida e Volta (4 jogos) -> 2 avançam
  //   Datas: Ida 02 e 03/03, Volta 20 e 21/04
  // - Grande Final (Jogo Único): 19/05 no Stadio Olimpico (Roma)
  const primeiraFasePool = [...serieB.slice(0, 20), ...ita3Clubs.slice(0, 4)];

  if (serieA.length >= 20 && primeiraFasePool.length >= 24) {
    const shuffledP1 = pseudoShuffle(primeiraFasePool, seasonYear * 43 + 11);
    const shuffledA = pseudoShuffle(serieA, seasonYear * 43 + 29);

    // 1. PRIMEIRA FASE: 24 times -> 12 confrontos Ida e Volta (24 jogos)
    for (let i = 0; i < 12; i++) {
      const home = shuffledP1[i * 2];
      const away = shuffledP1[i * 2 + 1];
      const idaDate = i < 6 ? `${seasonYear}-08-19` : `${seasonYear}-08-20`;
      const voltaDate = i < 6 ? `${seasonYear}-08-26` : `${seasonYear}-08-27`;
      fixtures.push(
        {
          id: `ita_ci_p1_m${i}_ida`,
          round: 1,
          competition: 'ita_coppa_italia',
          homeTeamId: home?.id || 'tbd',
          awayTeamId: away?.id || 'tbd',
          homeScore: null,
          awayScore: null,
          played: false,
          date: idaDate,
          time: '20:45',
          stadiumName: getClubStadiumName(home),
          cupPhase: 'Primeira Fase (Ida)',
          groupName: 'Coppa Italia · Primeira Fase (24 clubes) · Jogo de Ida',
          leg: 1,
        },
        {
          id: `ita_ci_p1_m${i}_volta`,
          round: 2,
          competition: 'ita_coppa_italia',
          homeTeamId: away?.id || 'tbd',
          awayTeamId: home?.id || 'tbd',
          homeScore: null,
          awayScore: null,
          played: false,
          date: voltaDate,
          time: '20:45',
          stadiumName: getClubStadiumName(away),
          cupPhase: 'Primeira Fase (Volta)',
          groupName: 'Coppa Italia · Primeira Fase (24 clubes) · Jogo de Volta',
          leg: 2,
        }
      );
    }

    // 2. SEGUNDA FASE (32 times = 12 classificados da 1ª Fase + 20 Serie A) -> 16 confrontos Ida e Volta (32 jogos)
    for (let i = 0; i < 16; i++) {
      const idaDate = i < 8 ? `${seasonYear}-09-01` : `${seasonYear}-09-02`;
      const voltaDate = i < 8 ? `${seasonYear}-09-15` : `${seasonYear}-09-16`;
      let idaHomeId = 'tbd';
      let idaAwayId = 'tbd';
      let idaHomeClub: Club | undefined;
      let idaAwayClub: Club | undefined;
      if (i < 12) {
        idaHomeId = `TBD_CI_P1_${i}`;
        idaAwayClub = shuffledA[i];
        idaAwayId = idaAwayClub?.id || 'tbd';
      } else {
        const aIdx = 12 + (i - 12) * 2;
        idaHomeClub = shuffledA[aIdx];
        idaAwayClub = shuffledA[aIdx + 1];
        idaHomeId = idaHomeClub?.id || 'tbd';
        idaAwayId = idaAwayClub?.id || 'tbd';
      }
      fixtures.push(
        {
          id: `ita_ci_r32_m${i}_ida`,
          round: 3,
          competition: 'ita_coppa_italia',
          homeTeamId: idaHomeId,
          awayTeamId: idaAwayId,
          homeScore: null,
          awayScore: null,
          played: false,
          date: idaDate,
          time: '20:45',
          stadiumName: idaHomeClub ? getClubStadiumName(idaHomeClub) : 'Estádio a definir',
          cupPhase: 'Segunda Fase (Ida)',
          groupName: 'Coppa Italia · Segunda Fase (32 clubes) · Jogo de Ida',
          leg: 1,
        },
        {
          id: `ita_ci_r32_m${i}_volta`,
          round: 4,
          competition: 'ita_coppa_italia',
          homeTeamId: idaAwayId,
          awayTeamId: idaHomeId,
          homeScore: null,
          awayScore: null,
          played: false,
          date: voltaDate,
          time: '20:45',
          stadiumName: idaAwayClub ? getClubStadiumName(idaAwayClub) : 'Estádio a definir',
          cupPhase: 'Segunda Fase (Volta)',
          groupName: 'Coppa Italia · Segunda Fase (32 clubes) · Jogo de Volta',
          leg: 2,
        }
      );
    }

    // 3. OITAVAS DE FINAL: 16 times -> 8 confrontos Ida e Volta (16 jogos)
    for (let i = 0; i < 8; i++) {
      const idaDate = i < 4 ? `${seasonYear}-12-02` : `${seasonYear}-12-03`;
      const voltaDate = i < 4 ? `${seasonYear}-12-16` : `${seasonYear}-12-17`;
      fixtures.push(
        {
          id: `ita_ci_r16_m${i}_ida`,
          round: 5,
          competition: 'ita_coppa_italia',
          homeTeamId: `TBD_CI_R32_${i * 2}`,
          awayTeamId: `TBD_CI_R32_${i * 2 + 1}`,
          homeScore: null,
          awayScore: null,
          played: false,
          date: idaDate,
          time: '20:45',
          stadiumName: 'Estádio a definir',
          cupPhase: 'Oitavas de Final (Ida)',
          groupName: 'Coppa Italia · Oitavas de Final · Jogo de Ida',
          leg: 1,
        },
        {
          id: `ita_ci_r16_m${i}_volta`,
          round: 6,
          competition: 'ita_coppa_italia',
          homeTeamId: `TBD_CI_R32_${i * 2 + 1}`,
          awayTeamId: `TBD_CI_R32_${i * 2}`,
          homeScore: null,
          awayScore: null,
          played: false,
          date: voltaDate,
          time: '20:45',
          stadiumName: 'Estádio a definir',
          cupPhase: 'Oitavas de Final (Volta)',
          groupName: 'Coppa Italia · Oitavas de Final · Jogo de Volta',
          leg: 2,
        }
      );
    }

    // 4. QUARTAS DE FINAL: 8 times -> 4 confrontos Ida e Volta (8 jogos)
    for (let i = 0; i < 4; i++) {
      const idaDate = i < 2 ? `${nextYear}-02-03` : `${nextYear}-02-04`;
      const voltaDate = i < 2 ? `${nextYear}-02-10` : `${nextYear}-02-11`;
      fixtures.push(
        {
          id: `ita_ci_qf_m${i}_ida`,
          round: 7,
          competition: 'ita_coppa_italia',
          homeTeamId: `TBD_CI_R16_${i * 2}`,
          awayTeamId: `TBD_CI_R16_${i * 2 + 1}`,
          homeScore: null,
          awayScore: null,
          played: false,
          date: idaDate,
          time: '20:45',
          stadiumName: 'Estádio a definir',
          cupPhase: 'Quartas de Final (Ida)',
          groupName: 'Coppa Italia · Quartas de Final · Jogo de Ida',
          leg: 1,
        },
        {
          id: `ita_ci_qf_m${i}_volta`,
          round: 8,
          competition: 'ita_coppa_italia',
          homeTeamId: `TBD_CI_R16_${i * 2 + 1}`,
          awayTeamId: `TBD_CI_R16_${i * 2}`,
          homeScore: null,
          awayScore: null,
          played: false,
          date: voltaDate,
          time: '20:45',
          stadiumName: 'Estádio a definir',
          cupPhase: 'Quartas de Final (Volta)',
          groupName: 'Coppa Italia · Quartas de Final · Jogo de Volta',
          leg: 2,
        }
      );
    }

    // 5. SEMIFINAL: 4 times -> 2 confrontos Ida e Volta (4 jogos)
    for (let i = 0; i < 2; i++) {
      const idaDate = i === 0 ? `${nextYear}-03-02` : `${nextYear}-03-03`;
      const voltaDate = i === 0 ? `${nextYear}-04-20` : `${nextYear}-04-21`;
      fixtures.push(
        {
          id: `ita_ci_sf_m${i}_ida`,
          round: 9,
          competition: 'ita_coppa_italia',
          homeTeamId: `TBD_CI_QF_${i * 2}`,
          awayTeamId: `TBD_CI_QF_${i * 2 + 1}`,
          homeScore: null,
          awayScore: null,
          played: false,
          date: idaDate,
          time: '20:45',
          stadiumName: 'Estádio a definir',
          cupPhase: 'Semifinal (Ida)',
          groupName: 'Coppa Italia · Semifinal · Jogo de Ida',
          leg: 1,
        },
        {
          id: `ita_ci_sf_m${i}_volta`,
          round: 10,
          competition: 'ita_coppa_italia',
          homeTeamId: `TBD_CI_QF_${i * 2 + 1}`,
          awayTeamId: `TBD_CI_QF_${i * 2}`,
          homeScore: null,
          awayScore: null,
          played: false,
          date: voltaDate,
          time: '20:45',
          stadiumName: 'Estádio a definir',
          cupPhase: 'Semifinal (Volta)',
          groupName: 'Coppa Italia · Semifinal · Jogo de Volta',
          leg: 2,
        }
      );
    }

    // 6. GRANDE FINAL (Jogo Único) - 19 de maio de 2027
    fixtures.push({
      id: 'ita_ci_final',
      round: 11,
      competition: 'ita_coppa_italia',
      homeTeamId: 'TBD_CI_SF0',
      awayTeamId: 'TBD_CI_SF1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-19`,
      time: '20:45',
      stadiumName: 'Stadio Olimpico (Roma)',
      cupPhase: 'Grande Final',
      groupName: 'Coppa Italia · Grande Final (Jogo Único) · Stadio Olimpico de Roma',
    });

    return fixtures;
  }

  // Fallback legado (saves antigos sem Serie B): 20 clubes da Serie A
  const shuffled = pseudoShuffle(serieA, seasonYear * 43);
  const prelim = shuffled.slice(12, 20);
  const directR16 = shuffled.slice(0, 12);

  for (let i = 0; i < 4; i++) {
    const home = prelim[i * 2];
    const away = prelim[i * 2 + 1];
    fixtures.push({
      id: `ita_ci_r1_m${i}`,
      round: 1,
      competition: 'ita_coppa_italia',
      homeTeamId: home?.id || 'tbd',
      awayTeamId: away?.id || 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-10-28`,
      time: '20:45',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase',
      groupName: 'Coppa Italia · 1ª Fase Eliminatória',
    });
  }

  for (let i = 0; i < 8; i++) {
    const home = directR16[i] || directR16[0];
    const awayId = i < 4 ? 'TBD_CI_R1' : directR16[i + 4]?.id || 'tbd';
    fixtures.push({
      id: `ita_ci_r16_m${i}`,
      round: 2,
      competition: 'ita_coppa_italia',
      homeTeamId: home?.id || 'tbd',
      awayTeamId: awayId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-01-13`,
      time: '20:45',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Oitavas de Final',
      groupName: 'Coppa Italia · Oitavas de Final em Jogo Único',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `ita_ci_qf_m${i}`,
      round: 3,
      competition: 'ita_coppa_italia',
      homeTeamId: 'TBD_CI_R16',
      awayTeamId: 'TBD_CI_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-03`,
      time: '20:45',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Coppa Italia · Quartas de Final em Jogo Único',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push(
      {
        id: `ita_ci_sf_m${i}_ida`,
        round: 4,
        competition: 'ita_coppa_italia',
        homeTeamId: 'TBD_CI_QF',
        awayTeamId: 'TBD_CI_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-03-03`,
        time: '20:45',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Ida)',
        groupName: 'Coppa Italia · Semifinal · Jogo de Ida',
        leg: 1,
      },
      {
        id: `ita_ci_sf_m${i}_volta`,
        round: 5,
        competition: 'ita_coppa_italia',
        homeTeamId: 'TBD_CI_QF',
        awayTeamId: 'TBD_CI_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-04-21`,
        time: '20:45',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Volta)',
        groupName: 'Coppa Italia · Semifinal · Jogo de Volta',
        leg: 2,
      }
    );
  }

  fixtures.push({
    id: 'ita_ci_final',
    round: 6,
    competition: 'ita_coppa_italia',
    homeTeamId: 'TBD_CI_SF0',
    awayTeamId: 'TBD_CI_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-12`,
    time: '20:45',
    stadiumName: 'Stadio Olimpico (Roma)',
    cupPhase: 'Grande Final',
    groupName: 'Coppa Italia · Grande Decisão no Stadio Olimpico de Roma',
  });

  return fixtures;
}

export function generateItalianSupercupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const serieA = getClubsForEuropeanLeague(clubs, 'ita_serie_a');
  const int = serieA.find((c) => c.id === 'eu_int')?.id || 'eu_int';
  const laz = serieA.find((c) => c.id === 'eu_laz')?.id || 'eu_laz';

  // Supercopa Italiana · 22/12, 17:00 · INTER X LAZIO · Final
  return [
    {
      id: 'ita_super_final',
      round: 1,
      competition: 'ita_supercoppa',
      homeTeamId: int,
      awayTeamId: laz,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-12-22`,
      time: '17:00',
      stadiumName: 'Stadio Olimpico (Roma)',
      cupPhase: 'Final',
      groupName: 'Supercoppa Italiana · Grande Final em Jogo Único',
    },
  ];
}

// ==========================================
// 5. PORTUGAL: Taça de Portugal, Taça da Liga & Supertaça
// ==========================================

export function generateTacaDePortugalFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const clubMap = new Map<string, Club>(clubs.map((c) => [c.id, c]));
  const por = getClubsForEuropeanLeague(clubs, 'por_primeira');
  const porBTeamIds = new Set(['eu_por2_slbb', 'eu_por2_scpb', 'eu_por2_fcpb']);
  const hasSp1Torreense = clubMap.has('eu_sp1_tor');
  const porExtra = clubs.filter(
    (c) =>
      (c.id.startsWith('eu_por2_') &&
        !porBTeamIds.has(c.id) &&
        !(hasSp1Torreense && c.id === 'eu_por2_tor')) ||
      c.id === 'eu_sp1_tor'
  );
  const fixtures: Fixture[] = [];

  const addQuartasToFinal = () => {
    // Quartas de Final (3 e 4 de fevereiro · 4 jogos em jogo único)
    const qfDates = [`${nextYear}-02-03`, `${nextYear}-02-03`, `${nextYear}-02-04`, `${nextYear}-02-04`];
    for (let i = 0; i < 4; i++) {
      fixtures.push({
        id: `por_tp_qf_m${i}`,
        round: 3,
        competition: 'por_taca_portugal',
        homeTeamId: `TBD_TP_R16_W${i * 2}`,
        awayTeamId: `TBD_TP_R16_W${i * 2 + 1}`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: qfDates[i],
        time: i % 2 === 0 ? '18:45' : '20:45',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Quartas de Final',
        groupName: 'Taça de Portugal · Quartas de Final (Jogo Único)',
      });
    }

    // Semifinais (22 e 23 de maio · 2 jogos em jogo único)
    const sfDates = [`${nextYear}-05-22`, `${nextYear}-05-23`];
    for (let i = 0; i < 2; i++) {
      fixtures.push({
        id: `por_tp_sf_m${i}`,
        round: 4,
        competition: 'por_taca_portugal',
        homeTeamId: `TBD_TP_QF_W${i * 2}`,
        awayTeamId: `TBD_TP_QF_W${i * 2 + 1}`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: sfDates[i],
        time: '20:45',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal',
        groupName: 'Taça de Portugal · Semifinal (Jogo Único)',
      });
    }

    // Grande Final (30 de maio · Estádio Nacional do Jamor)
    fixtures.push({
      id: 'por_tp_final',
      round: 5,
      competition: 'por_taca_portugal',
      homeTeamId: 'TBD_TP_SF_W0',
      awayTeamId: 'TBD_TP_SF_W1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-30`,
      time: '17:15',
      stadiumName: 'Estádio Nacional do Jamor (Oeiras)',
      cupPhase: 'Grande Final',
      groupName: 'Taça de Portugal · Festa da Taça no Jamor',
    });
  };

  // === TEMPORADA 2026/27: TABELA OFICIAL EXATA DA TAÇA DE PORTUGAL (32 CLUBES · 31 JOGOS) ===
  if (seasonYear === 2026 && porExtra.length >= 19) {
    // 1ª Fase (16-avos · 20/11 a 22/11/2026 · 16 jogos)
    const r1Official: Array<[string, string, string, string]> = [
      // 20/11/2026 (1 jogo)
      ['eu_fcp', 'eu_por2_par', '2026-11-20', '20:45'],      // m0: FC Porto x USC Paredes
      // 21/11/2026 (7 jogos)
      ['eu_por2_acp', 'eu_cas_pt', '2026-11-21', '14:00'],   // m1: Atlético CP x Casa Pia AC
      ['eu_por2_maf', 'eu_aro', '2026-11-21', '15:00'],      // m2: CD Mafra x FC Arouca
      ['eu_por2_afs', 'eu_por2_ton', '2026-11-21', '15:00'], // m3: AFS x CD Tondela
      ['eu_eto', 'eu_por2_fel', '2026-11-21', '16:00'],      // m4: Estoril Praia x FC Felgueiras
      ['eu_mar', 'eu_por2_cha', '2026-11-21', '17:00'],      // m5: Marítimo x GD Chaves
      ['eu_scp', 'eu_por2_uds', '2026-11-21', '18:30'],      // m6: Sporting x União da Serra
      ['eu_vit', 'eu_bra', '2026-11-21', '20:45'],           // m7: Vitória SC x SC Braga
      // 22/11/2026 (8 jogos)
      ['eu_por2_san', 'eu_por2_oaf', '2026-11-22', '11:00'], // m8: AD Sanjoanense x Académica OAF
      ['eu_gil_pt', 'eu_por2_olh', '2026-11-22', '14:00'],   // m9: Gil Vicente x Olhanense
      ['eu_por2_via', 'eu_rio', '2026-11-22', '15:00'],      // m10: Vianense x Rio Ave
      ['eu_por2_vse', 'eu_por2_lus', '2026-11-22', '15:00'], // m11: Vitória Sernache x Lusitânia de Lourosa
      ['eu_por2_far', 'eu_por2_fat', '2026-11-22', '16:00'], // m12: Farense x CD Fátima
      ['eu_est_pt', 'eu_por2_ptm', '2026-11-22', '17:00'],   // m13: Est. Amadora x Portimonense
      ['eu_por2_lei', 'eu_por2_lec', '2026-11-22', '18:00'], // m14: UD Leiria x Leça FC
      ['eu_sp1_tor', 'eu_slb', '2026-11-22', '20:45'],       // m15: Torreense x Benfica
    ];

    r1Official.forEach(([homeId, awayId, date, time], i) => {
      fixtures.push({
        id: `por_tp_r1_m${i}`,
        round: 1,
        competition: 'por_taca_portugal',
        homeTeamId: homeId,
        awayTeamId: awayId,
        homeScore: null,
        awayScore: null,
        played: false,
        date,
        time,
        stadiumName: getClubStadiumName(clubMap.get(homeId)),
        cupPhase: '1ª Fase (16-avos)',
        groupName: 'Taça de Portugal · 1ª Fase (Jogo Único)',
      });
    });

    // Oitavas de Final (16/12, 17/12, 31/12/2026 e 03/01/2027 · 8 jogos)
    const r16Official: Array<[string, string, string, string]> = [
      // 16/12/2026 (3 jogos)
      ['TBD_TP_R1_W10', 'TBD_TP_R1_W2', '2026-12-16', '11:00'],  // Vianense x CD Mafra
      ['TBD_TP_R1_W5', 'TBD_TP_R1_W11', '2026-12-16', '15:00'],  // Marítimo x Lusitânia de Lourosa
      ['TBD_TP_R1_W6', 'TBD_TP_R1_W1', '2026-12-16', '17:45'],   // Sporting x Atlético CP
      // 17/12/2026 (2 jogos)
      ['TBD_TP_R1_W14', 'TBD_TP_R1_W0', '2026-12-17', '16:00'],  // UD Leiria x FC Porto
      ['TBD_TP_R1_W15', 'TBD_TP_R1_W3', '2026-12-17', '17:45'],  // Benfica x CD Tondela
      // 31/12/2026 (1 jogo)
      ['TBD_TP_R1_W4', 'TBD_TP_R1_W13', '2026-12-31', '08:00'],  // FC Felgueiras x Est. Amadora
      // 03/01/2027 (2 jogos)
      ['TBD_TP_R1_W12', 'TBD_TP_R1_W8', '2027-01-03', '12:30'],  // Farense x Académica OAF
      ['TBD_TP_R1_W9', 'TBD_TP_R1_W7', '2027-01-03', '15:00'],   // Gil Vicente x SC Braga
    ];

    r16Official.forEach(([homeId, awayId, date, time], i) => {
      fixtures.push({
        id: `por_tp_r16_m${i}`,
        round: 2,
        competition: 'por_taca_portugal',
        homeTeamId: homeId,
        awayTeamId: awayId,
        homeScore: null,
        awayScore: null,
        played: false,
        date,
        time,
        stadiumName: 'Estádio a definir',
        cupPhase: 'Oitavas de Final',
        groupName: 'Taça de Portugal · Oitavas de Final (Jogo Único)',
      });
    });

    addQuartasToFinal();
    return fixtures;
  }

  // === TEMPORADAS FUTURAS (2027+): 32 CLUBES (PRIMEIRA LIGA + DIVISÕES INFERIORES) · 31 JOGOS ===
  const shuffledPor = pseudoShuffle(por, seasonYear * 47);
  const shuffledExtra = pseudoShuffle(porExtra, seasonYear * 53);
  const pool32 = pseudoShuffle([...shuffledPor.slice(0, 18), ...shuffledExtra].slice(0, 32), seasonYear * 59);

  const r1Dates = [`${seasonYear}-11-20`, `${seasonYear}-11-21`, `${seasonYear}-11-22`];
  for (let i = 0; i < 16; i++) {
    const home = pool32[i * 2];
    const away = pool32[i * 2 + 1];
    const d = i === 0 ? r1Dates[0] : i < 8 ? r1Dates[1] : r1Dates[2];
    fixtures.push({
      id: `por_tp_r1_m${i}`,
      round: 1,
      competition: 'por_taca_portugal',
      homeTeamId: home?.id || `TBD_TP_R1_H${i}`,
      awayTeamId: away?.id || `TBD_TP_R1_A${i}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: d,
      time: i === 0 || i === 7 || i === 15 ? '20:45' : '15:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase (16-avos)',
      groupName: 'Taça de Portugal · 1ª Fase (Jogo Único)',
    });
  }

  const r16Dates = [
    `${seasonYear}-12-16`,
    `${seasonYear}-12-16`,
    `${seasonYear}-12-16`,
    `${seasonYear}-12-17`,
    `${seasonYear}-12-17`,
    `${seasonYear}-12-31`,
    `${nextYear}-01-03`,
    `${nextYear}-01-03`,
  ];
  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `por_tp_r16_m${i}`,
      round: 2,
      competition: 'por_taca_portugal',
      homeTeamId: `TBD_TP_R1_W${i * 2}`,
      awayTeamId: `TBD_TP_R1_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16Dates[i],
      time: i % 2 === 0 ? '15:00' : '17:45',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Taça de Portugal · Oitavas de Final (Jogo Único)',
    });
  }

  addQuartasToFinal();
  return fixtures;
}

/**
 * TAÇA DA LIGA DE PORTUGAL (Allianz Cup)
 * 8 clubes qualificados (Top 6 da Primeira Liga + Top 2 da Liga Portugal 2):
 * - Quartas de Final (29/08 e 30/08): 4 jogos em jogo único (melhores classificados em casa)
 * - Semifinais / Final Four (19/09 e 20/09): 2 jogos em jogo único em Leiria
 * - Grande Final (17/10): Jogo único em Leiria
 */
export function generateTacaDaLigaPortugalFixtures(
  clubs: Club[],
  seasonYear: number = 2026
): Fixture[] {
  const clubMap = new Map<string, Club>(clubs.map((c) => [c.id, c]));
  const por = getClubsForEuropeanLeague(clubs, 'por_primeira');
  const porBTeamIds = new Set(['eu_por2_slbb', 'eu_por2_scpb', 'eu_por2_fcpb']);
  const porExtra = clubs.filter((c) => c.id.startsWith('eu_por2_') && !porBTeamIds.has(c.id));
  const FINAL_FOUR_STADIUM = 'Estádio Dr. Magalhães Pessoa, Leiria';

  let qfPairs: Array<[string, string, string, string]>;

  if (seasonYear === 2026) {
    // 2026/27 Oficial: 1º Porto, 2º Sporting, 3º Benfica, 4º Braga, 5º Famalicão, 6º Gil Vicente + L2: Marítimo, Ac. Viseu
    qfPairs = [
      ['eu_scp', 'eu_mar', '2026-08-30', '20:30'],    // m0: Sporting CP x Marítimo (Lisboa)
      ['eu_fcp', 'eu_aca', '2026-08-30', '18:00'],    // m1: FC Porto x Académico de Viseu (Porto)
      ['eu_bra', 'eu_fam', '2026-08-29', '18:00'],    // m2: SC Braga x Famalicão (Braga)
      ['eu_slb', 'eu_gil_pt', '2026-08-29', '20:30'], // m3: SL Benfica x Gil Vicente (Lisboa)
    ];
  } else {
    // 2027+: Top 6 Primeira Liga + 2 melhores Liga Portugal 2 (Marítimo/Ac. Viseu ou topo eu_por2_)
    const sortedPrimeira = [...por].sort((a, b) => (b.reputation || 0) - (a.reputation || 0));
    const top6 = sortedPrimeira.slice(0, 6);
    const top6Ids = new Set(top6.map((c) => c.id));
    const l2Pool = pseudoShuffle(
      [
        ...por.filter((c) => !top6Ids.has(c.id)),
        ...porExtra,
      ],
      seasonYear * 71
    ).slice(0, 2);

    // 1º x 2º L2, 2º x 1º L2, 3º x 6º, 4º x 5º (melhores classificados em casa)
    qfPairs = [
      [top6[1]?.id || 'eu_scp', l2Pool[0]?.id || 'eu_mar', `${seasonYear}-08-30`, '20:30'],
      [top6[0]?.id || 'eu_fcp', l2Pool[1]?.id || 'eu_aca', `${seasonYear}-08-30`, '18:00'],
      [top6[3]?.id || 'eu_bra', top6[4]?.id || 'eu_fam', `${seasonYear}-08-29`, '18:00'],
      [top6[2]?.id || 'eu_slb', top6[5]?.id || 'eu_gil_pt', `${seasonYear}-08-29`, '20:30'],
    ];
  }

  const fixtures: Fixture[] = [];

  // Quartas de Final (4 jogos)
  qfPairs.forEach(([homeId, awayId, date, time], i) => {
    fixtures.push({
      id: `por_tl_qf_m${i}`,
      round: 1,
      competition: 'por_taca_liga',
      homeTeamId: homeId,
      awayTeamId: awayId,
      homeScore: null,
      awayScore: null,
      played: false,
      date,
      time,
      stadiumName: getClubStadiumName(clubMap.get(homeId)),
      cupPhase: 'Quartas de Final',
      groupName: 'Taça da Liga · Quartas de Final (Jogo Único)',
    });
  });

  // Semifinais (19/09: Vencedor Porto/Viseu x Vencedor Benfica/Gil Vicente; 20/09: Vencedor Sporting/Marítimo x Vencedor Braga/Famalicão)
  fixtures.push(
    {
      id: 'por_tl_sf_m0',
      round: 2,
      competition: 'por_taca_liga',
      homeTeamId: 'TBD_TL_QF_W1',
      awayTeamId: 'TBD_TL_QF_W3',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-09-19`,
      time: '19:45',
      stadiumName: FINAL_FOUR_STADIUM,
      cupPhase: 'Semifinal',
      groupName: 'Taça da Liga · Final Four (Semifinal 1)',
    },
    {
      id: 'por_tl_sf_m1',
      round: 2,
      competition: 'por_taca_liga',
      homeTeamId: 'TBD_TL_QF_W0',
      awayTeamId: 'TBD_TL_QF_W2',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-09-20`,
      time: '19:45',
      stadiumName: FINAL_FOUR_STADIUM,
      cupPhase: 'Semifinal',
      groupName: 'Taça da Liga · Final Four (Semifinal 2)',
    }
  );

  // Grande Final (17/10)
  fixtures.push({
    id: 'por_tl_final',
    round: 3,
    competition: 'por_taca_liga',
    homeTeamId: 'TBD_TL_SF_W0',
    awayTeamId: 'TBD_TL_SF_W1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${seasonYear}-10-17`,
    time: '19:45',
    stadiumName: FINAL_FOUR_STADIUM,
    cupPhase: 'Grande Final',
    groupName: 'Taça da Liga · Grande Final em Leiria',
  });

  return fixtures;
}

export function generatePortugueseSupercupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const por = getClubsForEuropeanLeague(clubs, 'por_primeira');
  const scp = por.find((c) => c.id === 'eu_scp')?.id || 'eu_scp';
  const fcp = por.find((c) => c.id === 'eu_fcp')?.id || 'eu_fcp';

  return [
    {
      id: 'por_super_final',
      round: 1,
      competition: 'por_supertaca',
      homeTeamId: scp,
      awayTeamId: fcp,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-08-15`,
      time: '20:45',
      stadiumName: 'Estádio Municipal de Aveiro',
      cupPhase: 'Supertaça Cândido de Oliveira',
      groupName: 'Supertaça de Portugal',
    },
  ];
}

// ==========================================
// 6. HOLANDA: KNVB Beker & Johan Cruyff Schaal
// ==========================================

export function generateKnvbBekerFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const nedDiv1 = getClubsForEuropeanLeague(clubs, 'ned_eredivisie').slice(0, 18);
  const nedJongIds = new Set([
    'eu_ned2_jong_ajax',
    'eu_ned2_jong_psv',
    'eu_ned2_jong_az',
    'eu_ned2_jong_utr',
  ]);
  const nedDiv2 = clubs
    .filter((c) => c.id.startsWith('eu_ned2_') && !nedJongIds.has(c.id))
    .slice(0, 14);
  const fixtures: Fixture[] = [];

  // Regra da 1ª Fase: clubes da 1ª Divisão (Eredivisie) não se enfrentam na 1ª fase.
  // Emparelha todos os clubes da 2ª Divisão (14) contra os 14 principais clubes da 1ª Divisão
  // (maior reputação primeiro), minimizando ao máximo qualquer confronto entre clubes da Eredivisie
  // (restam apenas os 4 clubes de menor reputação da 1ª Divisão em 2 chaves, pois 18 > 16).
  const sortedDiv1 = [...nedDiv1].sort(
    (a, b) => (b.reputation || 0) - (a.reputation || 0) || a.id.localeCompare(b.id)
  );
  const crossCount = Math.min(sortedDiv1.length, nedDiv2.length);
  const potDiv1 = pseudoShuffle(sortedDiv1.slice(0, crossCount), seasonYear * 53 + 7);
  const potDiv2 = pseudoShuffle(nedDiv2.slice(0, crossCount), seasonYear * 53 + 19);
  const remainingClubs = pseudoShuffle(
    [...sortedDiv1.slice(crossCount), ...nedDiv2.slice(crossCount)],
    seasonYear * 53 + 31
  );

  const rawPairs: Array<[Club | undefined, Club | undefined]> = [];
  for (let i = 0; i < crossCount; i++) {
    // Clube da 2ª Divisão manda a partida de ida; clube da 1ª Divisão decide em casa na volta
    rawPairs.push([potDiv2[i], potDiv1[i]]);
  }
  for (let i = 0; i + 1 < remainingClubs.length && rawPairs.length < 16; i += 2) {
    rawPairs.push([remainingClubs[i], remainingClubs[i + 1]]);
  }
  const r32Pairs = pseudoShuffle(rawPairs, seasonYear * 53 + 47);

  // 1ª FASE (16avos de Final) - 32 clubes, 16 confrontos em IDA E VOLTA (32 jogos)
  const r32IdaDates = [`${seasonYear}-10-27`, `${seasonYear}-10-28`, `${seasonYear}-10-29`];
  const r32VoltaDates = [`${seasonYear}-11-10`, `${seasonYear}-11-11`, `${seasonYear}-11-12`];
  for (let i = 0; i < 16; i++) {
    const [home, away] = r32Pairs[i] || [undefined, undefined];
    const idaDate = r32IdaDates[i % r32IdaDates.length];
    const voltaDate = r32VoltaDates[i % r32VoltaDates.length];
    fixtures.push({
      id: `ned_kb_r32_m${i}_ida`,
      round: 1,
      leg: 1,
      competition: 'ned_knvb_beker',
      homeTeamId: home?.id || 'tbd',
      awayTeamId: away?.id || 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: idaDate,
      time: i % 2 === 0 ? '19:30' : '21:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase - Ida',
      groupName: 'KNVB Beker · 1ª Fase (Ida)',
    });
    fixtures.push({
      id: `ned_kb_r32_m${i}_volta`,
      round: 2,
      leg: 2,
      competition: 'ned_knvb_beker',
      homeTeamId: away?.id || 'tbd',
      awayTeamId: home?.id || 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: voltaDate,
      time: i % 2 === 0 ? '19:30' : '21:00',
      stadiumName: getClubStadiumName(away),
      cupPhase: '1ª Fase - Volta',
      groupName: 'KNVB Beker · 1ª Fase (Volta)',
    });
  }

  // OITAVAS DE FINAL - 8 confrontos em IDA E VOLTA (16 jogos)
  const r16IdaDates = [`${seasonYear}-12-15`, `${seasonYear}-12-16`];
  const r16VoltaDates = [`${nextYear}-01-12`, `${nextYear}-01-13`];
  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `ned_kb_r16_m${i}_ida`,
      round: 3,
      leg: 1,
      competition: 'ned_knvb_beker',
      homeTeamId: `TBD_KB_R32_W${i * 2}`,
      awayTeamId: `TBD_KB_R32_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16IdaDates[i % r16IdaDates.length],
      time: i % 2 === 0 ? '19:30' : '21:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final - Ida',
      groupName: 'KNVB Beker · Oitavas de Final (Ida)',
    });
    fixtures.push({
      id: `ned_kb_r16_m${i}_volta`,
      round: 4,
      leg: 2,
      competition: 'ned_knvb_beker',
      homeTeamId: `TBD_KB_R32_W${i * 2 + 1}`,
      awayTeamId: `TBD_KB_R32_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16VoltaDates[i % r16VoltaDates.length],
      time: i % 2 === 0 ? '19:30' : '21:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final - Volta',
      groupName: 'KNVB Beker · Oitavas de Final (Volta)',
    });
  }

  // QUARTAS DE FINAL - 4 confrontos em IDA E VOLTA (8 jogos)
  const qfIdaDates = [`${nextYear}-02-02`, `${nextYear}-02-03`];
  const qfVoltaDates = [`${nextYear}-02-17`, `${nextYear}-02-18`];
  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `ned_kb_qf_m${i}_ida`,
      round: 5,
      leg: 1,
      competition: 'ned_knvb_beker',
      homeTeamId: `TBD_KB_R16_W${i * 2}`,
      awayTeamId: `TBD_KB_R16_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfIdaDates[i % qfIdaDates.length],
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final - Ida',
      groupName: 'KNVB Beker · Quartas de Final (Ida)',
    });
    fixtures.push({
      id: `ned_kb_qf_m${i}_volta`,
      round: 6,
      leg: 2,
      competition: 'ned_knvb_beker',
      homeTeamId: `TBD_KB_R16_W${i * 2 + 1}`,
      awayTeamId: `TBD_KB_R16_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfVoltaDates[i % qfVoltaDates.length],
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final - Volta',
      groupName: 'KNVB Beker · Quartas de Final (Volta)',
    });
  }

  // SEMIFINAL - 2 confrontos em IDA E VOLTA (4 jogos)
  const sfIdaDates = [`${nextYear}-03-03`, `${nextYear}-03-04`];
  const sfVoltaDates = [`${nextYear}-04-06`, `${nextYear}-04-07`];
  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `ned_kb_sf_m${i}_ida`,
      round: 7,
      leg: 1,
      competition: 'ned_knvb_beker',
      homeTeamId: `TBD_KB_QF_W${i * 2}`,
      awayTeamId: `TBD_KB_QF_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: sfIdaDates[i % sfIdaDates.length],
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal - Ida',
      groupName: 'KNVB Beker · Semifinal (Ida)',
    });
    fixtures.push({
      id: `ned_kb_sf_m${i}_volta`,
      round: 8,
      leg: 2,
      competition: 'ned_knvb_beker',
      homeTeamId: `TBD_KB_QF_W${i * 2 + 1}`,
      awayTeamId: `TBD_KB_QF_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: sfVoltaDates[i % sfVoltaDates.length],
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal - Volta',
      groupName: 'KNVB Beker · Semifinal (Volta)',
    });
  }

  // GRANDE FINAL - JOGO ÚNICO NO DE KUIP (1 jogo)
  fixtures.push({
    id: 'ned_kb_final',
    round: 9,
    competition: 'ned_knvb_beker',
    homeTeamId: 'TBD_KB_SF_W0',
    awayTeamId: 'TBD_KB_SF_W1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-16`,
    time: '18:00',
    stadiumName: "Stadion Feijenoord 'De Kuip' (Rotterdam)",
    cupPhase: 'Grande Final',
    groupName: 'KNVB Beker · Final Única no De Kuip',
  });

  return fixtures;
}

export function generateDutchSupercupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const ned = getClubsForEuropeanLeague(clubs, 'ned_eredivisie');
  const psv = ned.find((c) => c.id === 'eu_psv')?.id || 'eu_psv';
  const fey = ned.find((c) => c.id === 'eu_fey')?.id || 'eu_fey';

  return [
    {
      id: 'ned_super_final',
      round: 1,
      competition: 'ned_johan_cruyff',
      homeTeamId: psv,
      awayTeamId: fey,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-08-08`,
      time: '20:00',
      stadiumName: 'Johan Cruyff Arena (Amsterdam)',
      cupPhase: 'Johan Cruyff Schaal',
      groupName: 'Supercopa da Holanda · Johan Cruyff Schaal',
    },
  ];
}

// ==========================================
// 7. BÉLGICA: Croky Cup & Supercopa da Bélgica
// ==========================================

export function generateCrokyCupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const belDiv1 = getClubsForEuropeanLeague(clubs, 'bel_pro_league').slice(0, 18);
  const belDiv2 = clubs
    .filter((c) => c.id.startsWith('eu_bel2_') && !isBelgiumU23Team(c.id))
    .slice(0, 14);
  const fixtures: Fixture[] = [];

  // Regra da 1ª Fase: clubes da 1ª Divisão (Jupiler Pro League) não se enfrentam na 1ª fase.
  // Emparelha todos os 14 clubes das divisões inferiores contra os 14 principais clubes da 1ª Divisão
  // (maior reputação/força primeiro), minimizando ao máximo qualquer confronto entre equipes da 1ª Divisão
  // (restam apenas os 4 clubes de menor ranking da 1ª Divisão em 2 chaves, pois 18 > 16).
  const avgSquadOvr = (c: Club) =>
    c.squad && c.squad.length > 0
      ? c.squad.reduce((acc, p) => acc + (p.overall || 0), 0) / c.squad.length
      : 0;
  const sortedDiv1 = [...belDiv1].sort(
    (a, b) =>
      (b.reputation || 0) - (a.reputation || 0) ||
      avgSquadOvr(b) - avgSquadOvr(a) ||
      a.id.localeCompare(b.id)
  );
  const crossCount = Math.min(sortedDiv1.length, belDiv2.length);
  const potDiv1 = pseudoShuffle(sortedDiv1.slice(0, crossCount), seasonYear * 59 + 7);
  const potDiv2 = pseudoShuffle(belDiv2.slice(0, crossCount), seasonYear * 59 + 19);
  const remainingClubs = pseudoShuffle(
    [...sortedDiv1.slice(crossCount), ...belDiv2.slice(crossCount)],
    seasonYear * 59 + 31
  );

  const rawPairs: Array<[Club | undefined, Club | undefined]> = [];
  for (let i = 0; i < crossCount; i++) {
    // Clube de divisão inferior manda a ida; clube da 1ª Divisão decide em casa na volta
    rawPairs.push([potDiv2[i], potDiv1[i]]);
  }
  for (let i = 0; i + 1 < remainingClubs.length && rawPairs.length < 16; i += 2) {
    rawPairs.push([remainingClubs[i], remainingClubs[i + 1]]);
  }
  const r32Pairs = pseudoShuffle(rawPairs, seasonYear * 59 + 47);

  // 1ª FASE (16avos de Final) - 32 clubes, 16 confrontos em IDA E VOLTA (32 jogos)
  const r32IdaDates = [`${seasonYear}-10-27`, `${seasonYear}-10-28`, `${seasonYear}-10-29`];
  const r32VoltaDates = [`${seasonYear}-11-10`, `${seasonYear}-11-11`, `${seasonYear}-11-12`];
  for (let i = 0; i < 16; i++) {
    const [home, away] = r32Pairs[i] || [undefined, undefined];
    const idaDate = r32IdaDates[i % r32IdaDates.length];
    const voltaDate = r32VoltaDates[i % r32VoltaDates.length];
    fixtures.push({
      id: `bel_cc_r32_m${i}_ida`,
      round: 1,
      leg: 1,
      competition: 'bel_croky_cup',
      homeTeamId: home?.id || 'tbd',
      awayTeamId: away?.id || 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: idaDate,
      time: i % 2 === 0 ? '20:00' : '20:45',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase - Ida',
      groupName: 'Croky Cup · 1ª Fase (Ida)',
    });
    fixtures.push({
      id: `bel_cc_r32_m${i}_volta`,
      round: 2,
      leg: 2,
      competition: 'bel_croky_cup',
      homeTeamId: away?.id || 'tbd',
      awayTeamId: home?.id || 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: voltaDate,
      time: i % 2 === 0 ? '20:00' : '20:45',
      stadiumName: getClubStadiumName(away),
      cupPhase: '1ª Fase - Volta',
      groupName: 'Croky Cup · 1ª Fase (Volta)',
    });
  }

  // OITAVAS DE FINAL - 8 confrontos em IDA E VOLTA (16 jogos)
  const r16IdaDates = [`${seasonYear}-12-15`, `${seasonYear}-12-16`];
  const r16VoltaDates = [`${nextYear}-01-12`, `${nextYear}-01-13`];
  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `bel_cc_r16_m${i}_ida`,
      round: 3,
      leg: 1,
      competition: 'bel_croky_cup',
      homeTeamId: `TBD_CC_R32_W${i * 2}`,
      awayTeamId: `TBD_CC_R32_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16IdaDates[i % r16IdaDates.length],
      time: '20:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final - Ida',
      groupName: 'Croky Cup · Oitavas de Final (Ida)',
    });
    fixtures.push({
      id: `bel_cc_r16_m${i}_volta`,
      round: 4,
      leg: 2,
      competition: 'bel_croky_cup',
      homeTeamId: `TBD_CC_R32_W${i * 2 + 1}`,
      awayTeamId: `TBD_CC_R32_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16VoltaDates[i % r16VoltaDates.length],
      time: '20:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final - Volta',
      groupName: 'Croky Cup · Oitavas de Final (Volta)',
    });
  }

  // QUARTAS DE FINAL - 4 confrontos em IDA E VOLTA (8 jogos)
  const qfIdaDates = [`${nextYear}-02-02`, `${nextYear}-02-03`];
  const qfVoltaDates = [`${nextYear}-02-17`, `${nextYear}-02-18`];
  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `bel_cc_qf_m${i}_ida`,
      round: 5,
      leg: 1,
      competition: 'bel_croky_cup',
      homeTeamId: `TBD_CC_R16_W${i * 2}`,
      awayTeamId: `TBD_CC_R16_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfIdaDates[i % qfIdaDates.length],
      time: '20:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final - Ida',
      groupName: 'Croky Cup · Quartas de Final (Ida)',
    });
    fixtures.push({
      id: `bel_cc_qf_m${i}_volta`,
      round: 6,
      leg: 2,
      competition: 'bel_croky_cup',
      homeTeamId: `TBD_CC_R16_W${i * 2 + 1}`,
      awayTeamId: `TBD_CC_R16_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfVoltaDates[i % qfVoltaDates.length],
      time: '20:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final - Volta',
      groupName: 'Croky Cup · Quartas de Final (Volta)',
    });
  }

  // SEMIFINAL - 2 confrontos em IDA E VOLTA (4 jogos)
  const sfIdaDates = [`${nextYear}-03-03`, `${nextYear}-03-04`];
  const sfVoltaDates = [`${nextYear}-04-06`, `${nextYear}-04-07`];
  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `bel_cc_sf_m${i}_ida`,
      round: 7,
      leg: 1,
      competition: 'bel_croky_cup',
      homeTeamId: `TBD_CC_QF_W${i * 2}`,
      awayTeamId: `TBD_CC_QF_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: sfIdaDates[i % sfIdaDates.length],
      time: '20:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal - Ida',
      groupName: 'Croky Cup · Semifinal (Ida)',
    });
    fixtures.push({
      id: `bel_cc_sf_m${i}_volta`,
      round: 8,
      leg: 2,
      competition: 'bel_croky_cup',
      homeTeamId: `TBD_CC_QF_W${i * 2 + 1}`,
      awayTeamId: `TBD_CC_QF_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: sfVoltaDates[i % sfVoltaDates.length],
      time: '20:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal - Volta',
      groupName: 'Croky Cup · Semifinal (Volta)',
    });
  }

  // GRANDE FINAL - JOGO ÚNICO EM BRUXELAS (1 jogo)
  fixtures.push({
    id: 'bel_cc_final',
    round: 9,
    competition: 'bel_croky_cup',
    homeTeamId: 'TBD_CC_SF_W0',
    awayTeamId: 'TBD_CC_SF_W1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-15`,
    time: '20:30',
    stadiumName: 'King Baudouin Stadium (Bruxelas)',
    cupPhase: 'Grande Final',
    groupName: 'Croky Cup · Final Única no King Baudouin Stadium',
  });

  return fixtures;
}

export function generateBelgianSupercupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const bel = getClubsForEuropeanLeague(clubs, 'bel_pro_league');
  const clu = bel.find((c) => c.id === 'eu_clu')?.id || 'eu_clu';
  const usg = bel.find((c) => c.id === 'eu_usg')?.id || 'eu_usg';

  return [
    {
      id: 'bel_super_final',
      round: 1,
      competition: 'bel_supercup',
      homeTeamId: clu,
      awayTeamId: usg,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-07-26`,
      time: '20:00',
      stadiumName: 'Jan Breydel Stadium (Brugge)',
      cupPhase: 'Supercopa da Bélgica',
      groupName: 'Supercopa da Bélgica',
    },
  ];
}

// ==========================================
// 7B. UCRÂNIA: Copa da Ucrânia (32 clubes) & Supercopa da Ucrânia
// ==========================================

export function generateUkrainianCupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const ukrDiv1 = getClubsForEuropeanLeague(clubs, 'ukr_premier').slice(0, 16);
  const ukrDiv2 = clubs.filter((c) => c.id.startsWith('eu_ukr2_')).slice(0, 16);
  const fixtures: Fixture[] = [];

  const avgSquadOvr = (c: Club) =>
    c.squad && c.squad.length > 0
      ? c.squad.reduce((acc, p) => acc + (p.overall || 0), 0) / c.squad.length
      : 0;
  const sortedDiv1 = [...ukrDiv1].sort(
    (a, b) =>
      (b.reputation || 0) - (a.reputation || 0) ||
      avgSquadOvr(b) - avgSquadOvr(a) ||
      a.id.localeCompare(b.id)
  );
  const crossCount = Math.min(sortedDiv1.length, ukrDiv2.length);
  const potDiv1 = pseudoShuffle(sortedDiv1.slice(0, crossCount), seasonYear * 67 + 11);
  const potDiv2 = pseudoShuffle(ukrDiv2.slice(0, crossCount), seasonYear * 67 + 23);
  const remainingClubs = pseudoShuffle(
    [...sortedDiv1.slice(crossCount), ...ukrDiv2.slice(crossCount)],
    seasonYear * 67 + 37
  );

  const rawPairs: Array<[Club | undefined, Club | undefined]> = [];
  for (let i = 0; i < crossCount; i++) {
    rawPairs.push([potDiv2[i], potDiv1[i]]);
  }
  for (let i = 0; i + 1 < remainingClubs.length && rawPairs.length < 16; i += 2) {
    rawPairs.push([remainingClubs[i], remainingClubs[i + 1]]);
  }
  const r32Pairs = pseudoShuffle(rawPairs, seasonYear * 67 + 53);

  // 1ª FASE (16avos de Final) - 32 clubes, 16 confrontos em IDA E VOLTA
  const r32IdaDates = [`${seasonYear}-10-20`, `${seasonYear}-10-21`, `${seasonYear}-10-22`];
  const r32VoltaDates = [`${seasonYear}-11-03`, `${seasonYear}-11-04`, `${seasonYear}-11-05`];
  for (let i = 0; i < 16; i++) {
    const [home, away] = r32Pairs[i] || [undefined, undefined];
    fixtures.push({
      id: `ukr_cup_r32_m${i}_ida`,
      round: 1,
      leg: 1,
      competition: 'ukr_cup',
      homeTeamId: home?.id || 'tbd',
      awayTeamId: away?.id || 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: r32IdaDates[i % r32IdaDates.length],
      time: i % 2 === 0 ? '18:00' : '20:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase - Ida',
      groupName: 'Copa da Ucrânia · 1ª Fase (Ida)',
    });
    fixtures.push({
      id: `ukr_cup_r32_m${i}_volta`,
      round: 2,
      leg: 2,
      competition: 'ukr_cup',
      homeTeamId: away?.id || 'tbd',
      awayTeamId: home?.id || 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: r32VoltaDates[i % r32VoltaDates.length],
      time: i % 2 === 0 ? '18:00' : '20:00',
      stadiumName: getClubStadiumName(away),
      cupPhase: '1ª Fase - Volta',
      groupName: 'Copa da Ucrânia · 1ª Fase (Volta)',
    });
  }

  // OITAVAS DE FINAL - 8 confrontos ida e volta
  const r16IdaDates = [`${seasonYear}-12-01`, `${seasonYear}-12-02`];
  const r16VoltaDates = [`${seasonYear}-12-15`, `${seasonYear}-12-16`];
  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `ukr_cup_r16_m${i}_ida`,
      round: 3,
      leg: 1,
      competition: 'ukr_cup',
      homeTeamId: `TBD_UKR_R32_W${i * 2}`,
      awayTeamId: `TBD_UKR_R32_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16IdaDates[i % r16IdaDates.length],
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas - Ida',
      groupName: 'Copa da Ucrânia · Oitavas (Ida)',
    });
    fixtures.push({
      id: `ukr_cup_r16_m${i}_volta`,
      round: 4,
      leg: 2,
      competition: 'ukr_cup',
      homeTeamId: `TBD_UKR_R32_W${i * 2 + 1}`,
      awayTeamId: `TBD_UKR_R32_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16VoltaDates[i % r16VoltaDates.length],
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas - Volta',
      groupName: 'Copa da Ucrânia · Oitavas (Volta)',
    });
  }

  // QUARTAS DE FINAL - 4 confrontos ida e volta
  const qfIdaDates = [`${nextYear}-03-02`, `${nextYear}-03-03`];
  const qfVoltaDates = [`${nextYear}-03-16`, `${nextYear}-03-17`];
  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `ukr_cup_qf_m${i}_ida`,
      round: 5,
      leg: 1,
      competition: 'ukr_cup',
      homeTeamId: `TBD_UKR_R16_W${i * 2}`,
      awayTeamId: `TBD_UKR_R16_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfIdaDates[i % qfIdaDates.length],
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas - Ida',
      groupName: 'Copa da Ucrânia · Quartas (Ida)',
    });
    fixtures.push({
      id: `ukr_cup_qf_m${i}_volta`,
      round: 6,
      leg: 2,
      competition: 'ukr_cup',
      homeTeamId: `TBD_UKR_R16_W${i * 2 + 1}`,
      awayTeamId: `TBD_UKR_R16_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfVoltaDates[i % qfVoltaDates.length],
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas - Volta',
      groupName: 'Copa da Ucrânia · Quartas (Volta)',
    });
  }

  // SEMIFINAL - 2 confrontos ida e volta
  const sfIdaDates = [`${nextYear}-04-14`, `${nextYear}-04-15`];
  const sfVoltaDates = [`${nextYear}-04-28`, `${nextYear}-04-29`];
  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `ukr_cup_sf_m${i}_ida`,
      round: 7,
      leg: 1,
      competition: 'ukr_cup',
      homeTeamId: `TBD_UKR_QF_W${i * 2}`,
      awayTeamId: `TBD_UKR_QF_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: sfIdaDates[i % sfIdaDates.length],
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal - Ida',
      groupName: 'Copa da Ucrânia · Semifinal (Ida)',
    });
    fixtures.push({
      id: `ukr_cup_sf_m${i}_volta`,
      round: 8,
      leg: 2,
      competition: 'ukr_cup',
      homeTeamId: `TBD_UKR_QF_W${i * 2 + 1}`,
      awayTeamId: `TBD_UKR_QF_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: sfVoltaDates[i % sfVoltaDates.length],
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal - Volta',
      groupName: 'Copa da Ucrânia · Semifinal (Volta)',
    });
  }

  // GRANDE FINAL - JOGO ÚNICO EM KIEV
  fixtures.push({
    id: 'ukr_cup_final',
    round: 9,
    competition: 'ukr_cup',
    homeTeamId: 'TBD_UKR_SF_W0',
    awayTeamId: 'TBD_UKR_SF_W1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-19`,
    time: '20:00',
    stadiumName: 'Olimpiysky NSC (Kiev)',
    cupPhase: 'Grande Final',
    groupName: 'Copa da Ucrânia · Final Única em Kiev',
  });

  return fixtures;
}

export function generateUkrainianSupercupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const ukr = getClubsForEuropeanLeague(clubs, 'ukr_premier');
  const shk = ukr.find((c) => c.id === 'eu_shk')?.id || 'eu_shk';
  const dyn = ukr.find((c) => c.id === 'eu_ukr_dyn')?.id || 'eu_ukr_dyn';

  return [
    {
      id: 'ukr_super_final',
      round: 1,
      competition: 'ukr_supercup',
      homeTeamId: shk,
      awayTeamId: dyn,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-07-25`,
      time: '19:30',
      stadiumName: 'Olimpiysky NSC (Kiev)',
      cupPhase: 'Supercopa da Ucrânia',
      groupName: 'Supercopa da Ucrânia · Campeão da Liga x Campeão da Copa',
    },
  ];
}

// ==========================================
// 7C. REPÚBLICA TCHECA: Copa da República Tcheca (32 clubes) & Supercopa Tcheca
// ==========================================

export function generateCzechMolCupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const czeDiv1 = getClubsForEuropeanLeague(clubs, 'cze_chance_liga').slice(0, 16);
  const czeDiv2 = clubs.filter((c) => c.id.startsWith('eu_cze2_')).slice(0, 16);
  const fixtures: Fixture[] = [];

  const avgSquadOvr = (c: Club) =>
    c.squad && c.squad.length > 0
      ? c.squad.reduce((acc, p) => acc + (p.overall || 0), 0) / c.squad.length
      : 0;
  const sortedDiv1 = [...czeDiv1].sort(
    (a, b) =>
      (b.reputation || 0) - (a.reputation || 0) ||
      avgSquadOvr(b) - avgSquadOvr(a) ||
      a.id.localeCompare(b.id)
  );
  const crossCount = Math.min(sortedDiv1.length, czeDiv2.length);
  const potDiv1 = pseudoShuffle(sortedDiv1.slice(0, crossCount), seasonYear * 71 + 13);
  const potDiv2 = pseudoShuffle(czeDiv2.slice(0, crossCount), seasonYear * 71 + 29);
  const remainingClubs = pseudoShuffle(
    [...sortedDiv1.slice(crossCount), ...czeDiv2.slice(crossCount)],
    seasonYear * 71 + 41
  );

  const rawPairs: Array<[Club | undefined, Club | undefined]> = [];
  for (let i = 0; i < crossCount; i++) {
    rawPairs.push([potDiv2[i], potDiv1[i]]);
  }
  for (let i = 0; i + 1 < remainingClubs.length && rawPairs.length < 16; i += 2) {
    rawPairs.push([remainingClubs[i], remainingClubs[i + 1]]);
  }
  const r32Pairs = pseudoShuffle(rawPairs, seasonYear * 71 + 59);

  // 1ª FASE (16avos de Final) - 32 clubes, 16 confrontos em IDA E VOLTA
  const r32IdaDates = [`${seasonYear}-10-14`, `${seasonYear}-10-15`, `${seasonYear}-10-16`];
  const r32VoltaDates = [`${seasonYear}-10-28`, `${seasonYear}-10-29`, `${seasonYear}-10-30`];
  for (let i = 0; i < 16; i++) {
    const [home, away] = r32Pairs[i] || [undefined, undefined];
    fixtures.push({
      id: `cze_cup_r32_m${i}_ida`,
      round: 1,
      leg: 1,
      competition: 'cze_mol_cup',
      homeTeamId: home?.id || 'tbd',
      awayTeamId: away?.id || 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: r32IdaDates[i % r32IdaDates.length],
      time: i % 2 === 0 ? '18:00' : '20:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase - Ida',
      groupName: 'Copa da República Tcheca · 1ª Fase (Ida)',
    });
    fixtures.push({
      id: `cze_cup_r32_m${i}_volta`,
      round: 2,
      leg: 2,
      competition: 'cze_mol_cup',
      homeTeamId: away?.id || 'tbd',
      awayTeamId: home?.id || 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: r32VoltaDates[i % r32VoltaDates.length],
      time: i % 2 === 0 ? '18:00' : '20:00',
      stadiumName: getClubStadiumName(away),
      cupPhase: '1ª Fase - Volta',
      groupName: 'Copa da República Tcheca · 1ª Fase (Volta)',
    });
  }

  // OITAVAS DE FINAL - 8 confrontos ida e volta
  const r16IdaDates = [`${seasonYear}-11-18`, `${seasonYear}-11-19`];
  const r16VoltaDates = [`${seasonYear}-12-02`, `${seasonYear}-12-03`];
  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `cze_cup_r16_m${i}_ida`,
      round: 3,
      leg: 1,
      competition: 'cze_mol_cup',
      homeTeamId: `TBD_CZE_R32_W${i * 2}`,
      awayTeamId: `TBD_CZE_R32_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16IdaDates[i % r16IdaDates.length],
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas - Ida',
      groupName: 'Copa da República Tcheca · Oitavas (Ida)',
    });
    fixtures.push({
      id: `cze_cup_r16_m${i}_volta`,
      round: 4,
      leg: 2,
      competition: 'cze_mol_cup',
      homeTeamId: `TBD_CZE_R32_W${i * 2 + 1}`,
      awayTeamId: `TBD_CZE_R32_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16VoltaDates[i % r16VoltaDates.length],
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas - Volta',
      groupName: 'Copa da República Tcheca · Oitavas (Volta)',
    });
  }

  // QUARTAS DE FINAL - 4 confrontos ida e volta
  const qfIdaDates = [`${nextYear}-02-24`, `${nextYear}-02-25`];
  const qfVoltaDates = [`${nextYear}-03-10`, `${nextYear}-03-11`];
  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `cze_cup_qf_m${i}_ida`,
      round: 5,
      leg: 1,
      competition: 'cze_mol_cup',
      homeTeamId: `TBD_CZE_R16_W${i * 2}`,
      awayTeamId: `TBD_CZE_R16_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfIdaDates[i % qfIdaDates.length],
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas - Ida',
      groupName: 'Copa da República Tcheca · Quartas (Ida)',
    });
    fixtures.push({
      id: `cze_cup_qf_m${i}_volta`,
      round: 6,
      leg: 2,
      competition: 'cze_mol_cup',
      homeTeamId: `TBD_CZE_R16_W${i * 2 + 1}`,
      awayTeamId: `TBD_CZE_R16_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfVoltaDates[i % qfVoltaDates.length],
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas - Volta',
      groupName: 'Copa da República Tcheca · Quartas (Volta)',
    });
  }

  // SEMIFINAL - 2 confrontos ida e volta
  const sfIdaDates = [`${nextYear}-04-07`, `${nextYear}-04-08`];
  const sfVoltaDates = [`${nextYear}-04-21`, `${nextYear}-04-22`];
  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `cze_cup_sf_m${i}_ida`,
      round: 7,
      leg: 1,
      competition: 'cze_mol_cup',
      homeTeamId: `TBD_CZE_QF_W${i * 2}`,
      awayTeamId: `TBD_CZE_QF_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: sfIdaDates[i % sfIdaDates.length],
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal - Ida',
      groupName: 'Copa da República Tcheca · Semifinal (Ida)',
    });
    fixtures.push({
      id: `cze_cup_sf_m${i}_volta`,
      round: 8,
      leg: 2,
      competition: 'cze_mol_cup',
      homeTeamId: `TBD_CZE_QF_W${i * 2 + 1}`,
      awayTeamId: `TBD_CZE_QF_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: sfVoltaDates[i % sfVoltaDates.length],
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal - Volta',
      groupName: 'Copa da República Tcheca · Semifinal (Volta)',
    });
  }

  // GRANDE FINAL - JOGO ÚNICO EM PRAGA
  fixtures.push({
    id: 'cze_cup_final',
    round: 9,
    competition: 'cze_mol_cup',
    homeTeamId: 'TBD_CZE_SF_W0',
    awayTeamId: 'TBD_CZE_SF_W1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-13`,
    time: '20:00',
    stadiumName: 'Fortuna Arena (Praga)',
    cupPhase: 'Grande Final',
    groupName: 'Copa da República Tcheca · Final Única em Praga',
  });

  return fixtures;
}

export function generateCzechSupercupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const cze = getClubsForEuropeanLeague(clubs, 'cze_chance_liga');
  const sla = cze.find((c) => c.id === 'eu_sp1_sla')?.id || 'eu_sp1_sla';
  const spa = cze.find((c) => c.id === 'eu_sp1_spa')?.id || 'eu_sp1_spa';

  return [
    {
      id: 'cze_super_final',
      round: 1,
      competition: 'cze_supercup',
      homeTeamId: sla,
      awayTeamId: spa,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-07-19`,
      time: '19:30',
      stadiumName: 'Fortuna Arena (Praga)',
      cupPhase: 'Supercopa da República Tcheca',
      groupName: 'Supercopa Tcheca · Campeão da Liga x Campeão da Copa',
    },
  ];
}

// ==========================================
// 7D. ÁUSTRIA: Copa da Áustria (28 clubes: 16 da 2ª div. -> 8 -> 4 + 12 da Bundesliga nas Oitavas) & Supercopa
// ==========================================

export function generateAustrianOfbCupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const autDiv1 = getClubsForEuropeanLeague(clubs, 'aut_bundesliga').slice(0, 12);
  const autDiv2 = clubs.filter((c) => c.id.startsWith('eu_aut2_')).slice(0, 16);
  const fixtures: Fixture[] = [];

  const shuffledDiv2 = pseudoShuffle(autDiv2, seasonYear * 79 + 17);
  const shuffledDiv1 = pseudoShuffle(autDiv1, seasonYear * 79 + 31);

  // 1ª FASE PRELIMINAR (2ª Divisão): 16 clubes -> 8 jogos únicos -> 8 vencedores
  const p1Dates = [`${seasonYear}-07-24`, `${seasonYear}-07-25`, `${seasonYear}-07-26`];
  for (let i = 0; i < 8; i++) {
    const home = shuffledDiv2[i * 2];
    const away = shuffledDiv2[i * 2 + 1];
    fixtures.push({
      id: `aut_cup_p1_m${i}`,
      round: 1,
      competition: 'aut_ofb_cup',
      homeTeamId: home?.id || 'tbd',
      awayTeamId: away?.id || 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: p1Dates[i % p1Dates.length],
      time: i % 2 === 0 ? '17:30' : '19:30',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase Preliminar',
      groupName: 'Copa da Áustria · 1ª Fase Preliminar (16 clubes da 2ª div.)',
    });
  }

  // 2ª FASE PRELIMINAR (2ª Divisão): 8 vencedores -> 4 jogos únicos -> 4 vencedores que avançam às Oitavas
  const p2Dates = [`${seasonYear}-08-25`, `${seasonYear}-08-26`];
  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `aut_cup_p2_m${i}`,
      round: 2,
      competition: 'aut_ofb_cup',
      homeTeamId: `TBD_AUT_P1_W${i * 2}`,
      awayTeamId: `TBD_AUT_P1_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: p2Dates[i % p2Dates.length],
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: '2ª Fase Preliminar',
      groupName: 'Copa da Áustria · 2ª Fase Preliminar (vale vaga nas Oitavas)',
    });
  }

  // OITAVAS DE FINAL (16 clubes): 4 vencedores da 2ª div. + 12 clubes da Bundesliga (8 confrontos ida e volta)
  const r16IdaDates = [`${seasonYear}-10-27`, `${seasonYear}-10-28`];
  const r16VoltaDates = [`${seasonYear}-11-10`, `${seasonYear}-11-11`];
  for (let i = 0; i < 8; i++) {
    // Primeiros 4 jogos: classificado da 2ª divisão (manda a ida) x cabeça de chave da Bundesliga (decide em casa)
    // Últimos 4 jogos: duelos entre os outros 8 clubes da Bundesliga
    const homeId = i < 4 ? `TBD_AUT_P2_W${i}` : shuffledDiv1[4 + (i - 4) * 2]?.id || 'tbd';
    const awayId = i < 4 ? shuffledDiv1[i]?.id || 'tbd' : shuffledDiv1[4 + (i - 4) * 2 + 1]?.id || 'tbd';
    const homeClub = i < 4 ? undefined : shuffledDiv1[4 + (i - 4) * 2];
    const awayClub = i < 4 ? shuffledDiv1[i] : shuffledDiv1[4 + (i - 4) * 2 + 1];
    fixtures.push({
      id: `aut_cup_r16_m${i}_ida`,
      round: 3,
      leg: 1,
      competition: 'aut_ofb_cup',
      homeTeamId: homeId,
      awayTeamId: awayId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16IdaDates[i % r16IdaDates.length],
      time: '19:30',
      stadiumName: homeClub ? getClubStadiumName(homeClub) : 'Estádio a definir',
      cupPhase: 'Oitavas - Ida',
      groupName: 'Copa da Áustria · Oitavas de Final (Ida)',
    });
    fixtures.push({
      id: `aut_cup_r16_m${i}_volta`,
      round: 4,
      leg: 2,
      competition: 'aut_ofb_cup',
      homeTeamId: awayId,
      awayTeamId: homeId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16VoltaDates[i % r16VoltaDates.length],
      time: '19:30',
      stadiumName: awayClub ? getClubStadiumName(awayClub) : 'Estádio a definir',
      cupPhase: 'Oitavas - Volta',
      groupName: 'Copa da Áustria · Oitavas de Final (Volta)',
    });
  }

  // QUARTAS DE FINAL - 4 confrontos ida e volta
  const qfIdaDates = [`${nextYear}-02-02`, `${nextYear}-02-03`];
  const qfVoltaDates = [`${nextYear}-02-16`, `${nextYear}-02-17`];
  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `aut_cup_qf_m${i}_ida`,
      round: 5,
      leg: 1,
      competition: 'aut_ofb_cup',
      homeTeamId: `TBD_AUT_R16_W${i * 2}`,
      awayTeamId: `TBD_AUT_R16_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfIdaDates[i % qfIdaDates.length],
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas - Ida',
      groupName: 'Copa da Áustria · Quartas de Final (Ida)',
    });
    fixtures.push({
      id: `aut_cup_qf_m${i}_volta`,
      round: 6,
      leg: 2,
      competition: 'aut_ofb_cup',
      homeTeamId: `TBD_AUT_R16_W${i * 2 + 1}`,
      awayTeamId: `TBD_AUT_R16_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfVoltaDates[i % qfVoltaDates.length],
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas - Volta',
      groupName: 'Copa da Áustria · Quartas de Final (Volta)',
    });
  }

  // SEMIFINAL - 2 confrontos ida e volta
  const sfIdaDates = [`${nextYear}-04-06`, `${nextYear}-04-07`];
  const sfVoltaDates = [`${nextYear}-04-20`, `${nextYear}-04-21`];
  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `aut_cup_sf_m${i}_ida`,
      round: 7,
      leg: 1,
      competition: 'aut_ofb_cup',
      homeTeamId: `TBD_AUT_QF_W${i * 2}`,
      awayTeamId: `TBD_AUT_QF_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: sfIdaDates[i % sfIdaDates.length],
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal - Ida',
      groupName: 'Copa da Áustria · Semifinal (Ida)',
    });
    fixtures.push({
      id: `aut_cup_sf_m${i}_volta`,
      round: 8,
      leg: 2,
      competition: 'aut_ofb_cup',
      homeTeamId: `TBD_AUT_QF_W${i * 2 + 1}`,
      awayTeamId: `TBD_AUT_QF_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: sfVoltaDates[i % sfVoltaDates.length],
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal - Volta',
      groupName: 'Copa da Áustria · Semifinal (Volta)',
    });
  }

  // GRANDE FINAL - JOGO ÚNICO EM KLAGENFURT
  fixtures.push({
    id: 'aut_cup_final',
    round: 9,
    competition: 'aut_ofb_cup',
    homeTeamId: 'TBD_AUT_SF_W0',
    awayTeamId: 'TBD_AUT_SF_W1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-01`,
    time: '17:00',
    stadiumName: 'Wörthersee Stadion (Klagenfurt)',
    cupPhase: 'Grande Final',
    groupName: 'Copa da Áustria · Final Única em Klagenfurt',
  });

  return fixtures;
}

export function generateAustrianSupercupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const aut = getClubsForEuropeanLeague(clubs, 'aut_bundesliga');
  const rbs = aut.find((c) => c.id === 'eu_sp1_rbs')?.id || 'eu_sp1_rbs';
  const stu = aut.find((c) => c.id === 'eu_sp1_stu')?.id || 'eu_sp1_stu';

  return [
    {
      id: 'aut_super_final',
      round: 1,
      competition: 'aut_supercup',
      homeTeamId: rbs,
      awayTeamId: stu,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-07-18`,
      time: '19:30',
      stadiumName: 'Red Bull Arena (Salzburg)',
      cupPhase: 'Supercopa da Áustria',
      groupName: 'Supercopa da Áustria · Campeão da Liga x Campeão da Copa',
    },
  ];
}

// ==========================================
// 7E. POLÔNIA: Copa da Polônia (32 clubes: 18 Ekstraklasa + 14 da 2ª div.) & Supercopa
// ==========================================

export function generatePolishCupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const polDiv1 = getClubsForEuropeanLeague(clubs, 'pol_ekstraklasa').slice(0, 18);
  const polDiv2 = clubs.filter((c) => c.id.startsWith('eu_pol2_')).slice(0, 14);
  const sortedDiv1 = [...polDiv1].sort((a, b) => (b.reputation || 0) - (a.reputation || 0));
  const fixtures: Fixture[] = [];

  const crossCount = Math.min(sortedDiv1.length, polDiv2.length);
  const potDiv1 = pseudoShuffle(sortedDiv1.slice(0, crossCount), seasonYear * 79 + 17);
  const potDiv2 = pseudoShuffle(polDiv2.slice(0, crossCount), seasonYear * 79 + 31);
  const remainingClubs = pseudoShuffle(
    [...sortedDiv1.slice(crossCount), ...polDiv2.slice(crossCount)],
    seasonYear * 79 + 47
  );

  const rawPairs: Array<[Club | undefined, Club | undefined]> = [];
  for (let i = 0; i < crossCount; i++) {
    rawPairs.push([potDiv2[i], potDiv1[i]]);
  }
  for (let i = 0; i + 1 < remainingClubs.length && rawPairs.length < 16; i += 2) {
    rawPairs.push([remainingClubs[i], remainingClubs[i + 1]]);
  }
  const r32Pairs = pseudoShuffle(rawPairs, seasonYear * 79 + 61);

  // 1ª FASE (16avos de Final) - 32 clubes, 16 confrontos em IDA E VOLTA
  const r32IdaDates = [`${seasonYear}-10-14`, `${seasonYear}-10-15`, `${seasonYear}-10-16`];
  const r32VoltaDates = [`${seasonYear}-10-28`, `${seasonYear}-10-29`, `${seasonYear}-10-30`];
  for (let i = 0; i < 16; i++) {
    const [home, away] = r32Pairs[i] || [undefined, undefined];
    fixtures.push({
      id: `pol_cup_r32_m${i}_ida`,
      round: 1,
      leg: 1,
      competition: 'pol_puchar_polski',
      homeTeamId: home?.id || 'tbd',
      awayTeamId: away?.id || 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: r32IdaDates[i % r32IdaDates.length],
      time: i % 2 === 0 ? '18:00' : '20:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase - Ida',
      groupName: 'Copa da Polônia · 1ª Fase (Ida)',
    });
    fixtures.push({
      id: `pol_cup_r32_m${i}_volta`,
      round: 2,
      leg: 2,
      competition: 'pol_puchar_polski',
      homeTeamId: away?.id || 'tbd',
      awayTeamId: home?.id || 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: r32VoltaDates[i % r32VoltaDates.length],
      time: i % 2 === 0 ? '18:00' : '20:00',
      stadiumName: getClubStadiumName(away),
      cupPhase: '1ª Fase - Volta',
      groupName: 'Copa da Polônia · 1ª Fase (Volta)',
    });
  }

  // OITAVAS DE FINAL - 8 confrontos ida e volta
  const r16IdaDates = [`${seasonYear}-11-18`, `${seasonYear}-11-19`];
  const r16VoltaDates = [`${seasonYear}-12-02`, `${seasonYear}-12-03`];
  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `pol_cup_r16_m${i}_ida`,
      round: 3,
      leg: 1,
      competition: 'pol_puchar_polski',
      homeTeamId: `TBD_POL_R32_W${i * 2}`,
      awayTeamId: `TBD_POL_R32_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16IdaDates[i % r16IdaDates.length],
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas - Ida',
      groupName: 'Copa da Polônia · Oitavas (Ida)',
    });
    fixtures.push({
      id: `pol_cup_r16_m${i}_volta`,
      round: 4,
      leg: 2,
      competition: 'pol_puchar_polski',
      homeTeamId: `TBD_POL_R32_W${i * 2 + 1}`,
      awayTeamId: `TBD_POL_R32_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16VoltaDates[i % r16VoltaDates.length],
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas - Volta',
      groupName: 'Copa da Polônia · Oitavas (Volta)',
    });
  }

  // QUARTAS DE FINAL - 4 confrontos ida e volta
  const qfIdaDates = [`${nextYear}-02-24`, `${nextYear}-02-25`];
  const qfVoltaDates = [`${nextYear}-03-10`, `${nextYear}-03-11`];
  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `pol_cup_qf_m${i}_ida`,
      round: 5,
      leg: 1,
      competition: 'pol_puchar_polski',
      homeTeamId: `TBD_POL_R16_W${i * 2}`,
      awayTeamId: `TBD_POL_R16_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfIdaDates[i % qfIdaDates.length],
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas - Ida',
      groupName: 'Copa da Polônia · Quartas (Ida)',
    });
    fixtures.push({
      id: `pol_cup_qf_m${i}_volta`,
      round: 6,
      leg: 2,
      competition: 'pol_puchar_polski',
      homeTeamId: `TBD_POL_R16_W${i * 2 + 1}`,
      awayTeamId: `TBD_POL_R16_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfVoltaDates[i % qfVoltaDates.length],
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas - Volta',
      groupName: 'Copa da Polônia · Quartas (Volta)',
    });
  }

  // SEMIFINAL - 2 confrontos ida e volta
  const sfIdaDates = [`${nextYear}-04-07`, `${nextYear}-04-08`];
  const sfVoltaDates = [`${nextYear}-04-21`, `${nextYear}-04-22`];
  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `pol_cup_sf_m${i}_ida`,
      round: 7,
      leg: 1,
      competition: 'pol_puchar_polski',
      homeTeamId: `TBD_POL_QF_W${i * 2}`,
      awayTeamId: `TBD_POL_QF_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: sfIdaDates[i % sfIdaDates.length],
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal - Ida',
      groupName: 'Copa da Polônia · Semifinal (Ida)',
    });
    fixtures.push({
      id: `pol_cup_sf_m${i}_volta`,
      round: 8,
      leg: 2,
      competition: 'pol_puchar_polski',
      homeTeamId: `TBD_POL_QF_W${i * 2 + 1}`,
      awayTeamId: `TBD_POL_QF_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: sfVoltaDates[i % sfVoltaDates.length],
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal - Volta',
      groupName: 'Copa da Polônia · Semifinal (Volta)',
    });
  }

  // GRANDE FINAL - JOGO ÚNICO EM VARSÓVIA
  fixtures.push({
    id: 'pol_cup_final',
    round: 9,
    competition: 'pol_puchar_polski',
    homeTeamId: 'TBD_POL_SF_W0',
    awayTeamId: 'TBD_POL_SF_W1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-02`,
    time: '16:00',
    stadiumName: 'PGE Narodowy (Varsóvia)',
    cupPhase: 'Grande Final',
    groupName: 'Copa da Polônia · Final Única em Varsóvia',
  });

  return fixtures;
}

export function generatePolishSupercupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const pol = getClubsForEuropeanLeague(clubs, 'pol_ekstraklasa');
  const lec = pol.find((c) => c.id === 'eu_sp1_lec')?.id || 'eu_sp1_lec';
  const jag = pol.find((c) => c.id === 'eu_sp1_jag')?.id || 'eu_sp1_jag';

  return [
    {
      id: 'pol_super_final',
      round: 1,
      competition: 'pol_supercup',
      homeTeamId: lec,
      awayTeamId: jag,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-07-13`,
      time: '18:00',
      stadiumName: 'Enea Stadion (Poznan)',
      cupPhase: 'Supercopa da Polônia',
      groupName: 'Supercopa da Polônia · Campeão da Liga x Campeão da Copa',
    },
  ];
}

// ==========================================
// 7F. SÉRVIA: Copa da Sérvia (32 clubes: 14 SuperLiga + 18 da 2ª/3ª div.) & Supercopa
// ==========================================

export function generateSerbianCupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const srbDiv1 = getClubsForEuropeanLeague(clubs, 'srb_superliga').slice(0, 14);
  const srbDiv2 = clubs.filter((c) => c.id.startsWith('eu_srb2_')).slice(0, 18);
  const sortedDiv1 = [...srbDiv1].sort((a, b) => (b.reputation || 0) - (a.reputation || 0));
  const fixtures: Fixture[] = [];

  const crossCount = Math.min(sortedDiv1.length, srbDiv2.length);
  const potDiv1 = pseudoShuffle(sortedDiv1.slice(0, crossCount), seasonYear * 83 + 19);
  const potDiv2 = pseudoShuffle(srbDiv2.slice(0, crossCount), seasonYear * 83 + 37);
  const remainingClubs = pseudoShuffle(
    [...sortedDiv1.slice(crossCount), ...srbDiv2.slice(crossCount)],
    seasonYear * 83 + 53
  );

  const rawPairs: Array<[Club | undefined, Club | undefined]> = [];
  for (let i = 0; i < crossCount; i++) {
    rawPairs.push([potDiv2[i], potDiv1[i]]);
  }
  for (let i = 0; i + 1 < remainingClubs.length && rawPairs.length < 16; i += 2) {
    rawPairs.push([remainingClubs[i], remainingClubs[i + 1]]);
  }
  const r32Pairs = pseudoShuffle(rawPairs, seasonYear * 83 + 71);

  // 1ª FASE (16avos de Final) - 32 clubes, 16 confrontos em IDA E VOLTA
  const r32IdaDates = [`${seasonYear}-10-14`, `${seasonYear}-10-15`, `${seasonYear}-10-16`];
  const r32VoltaDates = [`${seasonYear}-10-28`, `${seasonYear}-10-29`, `${seasonYear}-10-30`];
  for (let i = 0; i < 16; i++) {
    const [home, away] = r32Pairs[i] || [undefined, undefined];
    fixtures.push({
      id: `srb_cup_r32_m${i}_ida`,
      round: 1,
      leg: 1,
      competition: 'srb_kup_srbije',
      homeTeamId: home?.id || 'tbd',
      awayTeamId: away?.id || 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: r32IdaDates[i % r32IdaDates.length],
      time: i % 2 === 0 ? '18:00' : '20:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase - Ida',
      groupName: 'Copa da Sérvia · 1ª Fase (Ida)',
    });
    fixtures.push({
      id: `srb_cup_r32_m${i}_volta`,
      round: 2,
      leg: 2,
      competition: 'srb_kup_srbije',
      homeTeamId: away?.id || 'tbd',
      awayTeamId: home?.id || 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: r32VoltaDates[i % r32VoltaDates.length],
      time: i % 2 === 0 ? '18:00' : '20:00',
      stadiumName: getClubStadiumName(away),
      cupPhase: '1ª Fase - Volta',
      groupName: 'Copa da Sérvia · 1ª Fase (Volta)',
    });
  }

  // OITAVAS DE FINAL - 8 confrontos ida e volta
  const r16IdaDates = [`${seasonYear}-11-18`, `${seasonYear}-11-19`];
  const r16VoltaDates = [`${seasonYear}-12-02`, `${seasonYear}-12-03`];
  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `srb_cup_r16_m${i}_ida`,
      round: 3,
      leg: 1,
      competition: 'srb_kup_srbije',
      homeTeamId: `TBD_SRB_R32_W${i * 2}`,
      awayTeamId: `TBD_SRB_R32_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16IdaDates[i % r16IdaDates.length],
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas - Ida',
      groupName: 'Copa da Sérvia · Oitavas (Ida)',
    });
    fixtures.push({
      id: `srb_cup_r16_m${i}_volta`,
      round: 4,
      leg: 2,
      competition: 'srb_kup_srbije',
      homeTeamId: `TBD_SRB_R32_W${i * 2 + 1}`,
      awayTeamId: `TBD_SRB_R32_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16VoltaDates[i % r16VoltaDates.length],
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas - Volta',
      groupName: 'Copa da Sérvia · Oitavas (Volta)',
    });
  }

  // QUARTAS DE FINAL - 4 confrontos ida e volta
  const qfIdaDates = [`${nextYear}-02-24`, `${nextYear}-02-25`];
  const qfVoltaDates = [`${nextYear}-03-10`, `${nextYear}-03-11`];
  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `srb_cup_qf_m${i}_ida`,
      round: 5,
      leg: 1,
      competition: 'srb_kup_srbije',
      homeTeamId: `TBD_SRB_R16_W${i * 2}`,
      awayTeamId: `TBD_SRB_R16_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfIdaDates[i % qfIdaDates.length],
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas - Ida',
      groupName: 'Copa da Sérvia · Quartas (Ida)',
    });
    fixtures.push({
      id: `srb_cup_qf_m${i}_volta`,
      round: 6,
      leg: 2,
      competition: 'srb_kup_srbije',
      homeTeamId: `TBD_SRB_R16_W${i * 2 + 1}`,
      awayTeamId: `TBD_SRB_R16_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfVoltaDates[i % qfVoltaDates.length],
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas - Volta',
      groupName: 'Copa da Sérvia · Quartas (Volta)',
    });
  }

  // SEMIFINAL - 2 confrontos ida e volta
  const sfIdaDates = [`${nextYear}-04-07`, `${nextYear}-04-08`];
  const sfVoltaDates = [`${nextYear}-04-21`, `${nextYear}-04-22`];
  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `srb_cup_sf_m${i}_ida`,
      round: 7,
      leg: 1,
      competition: 'srb_kup_srbije',
      homeTeamId: `TBD_SRB_QF_W${i * 2}`,
      awayTeamId: `TBD_SRB_QF_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: sfIdaDates[i % sfIdaDates.length],
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal - Ida',
      groupName: 'Copa da Sérvia · Semifinal (Ida)',
    });
    fixtures.push({
      id: `srb_cup_sf_m${i}_volta`,
      round: 8,
      leg: 2,
      competition: 'srb_kup_srbije',
      homeTeamId: `TBD_SRB_QF_W${i * 2 + 1}`,
      awayTeamId: `TBD_SRB_QF_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: sfVoltaDates[i % sfVoltaDates.length],
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal - Volta',
      groupName: 'Copa da Sérvia · Semifinal (Volta)',
    });
  }

  // GRANDE FINAL - JOGO ÚNICO EM BELGRADO
  fixtures.push({
    id: 'srb_cup_final',
    round: 9,
    competition: 'srb_kup_srbije',
    homeTeamId: 'TBD_SRB_SF_W0',
    awayTeamId: 'TBD_SRB_SF_W1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-21`,
    time: '19:00',
    stadiumName: 'Stadion Rajko Mitić (Belgrado)',
    cupPhase: 'Grande Final',
    groupName: 'Copa da Sérvia · Final Única em Belgrado',
  });

  return fixtures;
}

export function generateSerbianSupercupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const srb = getClubsForEuropeanLeague(clubs, 'srb_superliga');
  const est = srb.find((c) => c.id === 'eu_sp2_est')?.id || 'eu_sp2_est';
  const par = srb.find((c) => c.id === 'eu_srb_par')?.id || 'eu_srb_par';

  return [
    {
      id: 'srb_super_final',
      round: 1,
      competition: 'srb_supercup',
      homeTeamId: est,
      awayTeamId: par,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-07-14`,
      time: '19:30',
      stadiumName: 'Stadion Rajko Mitić (Belgrado)',
      cupPhase: 'Supercopa da Sérvia',
      groupName: 'Supercopa da Sérvia · Campeão da Liga x Campeão da Copa',
    },
  ];
}

// ==========================================
// 8. TURQUIA: Türkiye Kupası & Süper Kupa
// ==========================================

export function generateTurkiyeKupasiFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const turDiv1 = getClubsForEuropeanLeague(clubs, 'tur_super_lig').slice(0, 18);
  const turDiv2 = clubs.filter((c) => c.id.startsWith('eu_tur2_')).slice(0, 14);
  const fixtures: Fixture[] = [];

  // Regra da 1ª Fase: clubes da 1ª Divisão (Süper Lig) não se enfrentam na 1ª fase.
  // Emparelha todos os 14 clubes das divisões inferiores contra os 14 principais clubes da 1ª Divisão
  // (maior reputação/força primeiro), minimizando ao máximo qualquer confronto entre equipes da 1ª Divisão
  // (restam apenas os 4 clubes de menor ranking da 1ª Divisão em 2 chaves, pois 18 > 16).
  const avgSquadOvr = (c: Club) =>
    c.squad && c.squad.length > 0
      ? c.squad.reduce((acc, p) => acc + (p.overall || 0), 0) / c.squad.length
      : 0;
  const sortedDiv1 = [...turDiv1].sort(
    (a, b) =>
      (b.reputation || 0) - (a.reputation || 0) ||
      avgSquadOvr(b) - avgSquadOvr(a) ||
      a.id.localeCompare(b.id)
  );
  const crossCount = Math.min(sortedDiv1.length, turDiv2.length);
  const potDiv1 = pseudoShuffle(sortedDiv1.slice(0, crossCount), seasonYear * 61 + 7);
  const potDiv2 = pseudoShuffle(turDiv2.slice(0, crossCount), seasonYear * 61 + 19);
  const remainingClubs = pseudoShuffle(
    [...sortedDiv1.slice(crossCount), ...turDiv2.slice(crossCount)],
    seasonYear * 61 + 31
  );

  const rawPairs: Array<[Club | undefined, Club | undefined]> = [];
  for (let i = 0; i < crossCount; i++) {
    // Clube de divisão inferior manda a ida; clube da 1ª Divisão decide em casa na volta
    rawPairs.push([potDiv2[i], potDiv1[i]]);
  }
  for (let i = 0; i + 1 < remainingClubs.length && rawPairs.length < 16; i += 2) {
    rawPairs.push([remainingClubs[i], remainingClubs[i + 1]]);
  }
  const r32Pairs = pseudoShuffle(rawPairs, seasonYear * 61 + 47);

  // 1ª FASE (16avos de Final) - 32 clubes, 16 confrontos em IDA E VOLTA (32 jogos)
  const r32IdaDates = [`${seasonYear}-10-27`, `${seasonYear}-10-28`, `${seasonYear}-10-29`];
  const r32VoltaDates = [`${seasonYear}-11-10`, `${seasonYear}-11-11`, `${seasonYear}-11-12`];
  for (let i = 0; i < 16; i++) {
    const [home, away] = r32Pairs[i] || [undefined, undefined];
    const idaDate = r32IdaDates[i % r32IdaDates.length];
    const voltaDate = r32VoltaDates[i % r32VoltaDates.length];
    fixtures.push({
      id: `tur_tk_r32_m${i}_ida`,
      round: 1,
      leg: 1,
      competition: 'tur_turkiye_kupasi',
      homeTeamId: home?.id || 'tbd',
      awayTeamId: away?.id || 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: idaDate,
      time: i % 2 === 0 ? '19:30' : '20:45',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase - Ida',
      groupName: 'Türkiye Kupası · 1ª Fase (Ida)',
    });
    fixtures.push({
      id: `tur_tk_r32_m${i}_volta`,
      round: 2,
      leg: 2,
      competition: 'tur_turkiye_kupasi',
      homeTeamId: away?.id || 'tbd',
      awayTeamId: home?.id || 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: voltaDate,
      time: i % 2 === 0 ? '19:30' : '20:45',
      stadiumName: getClubStadiumName(away),
      cupPhase: '1ª Fase - Volta',
      groupName: 'Türkiye Kupası · 1ª Fase (Volta)',
    });
  }

  // OITAVAS DE FINAL - 8 confrontos em IDA E VOLTA (16 jogos)
  const r16IdaDates = [`${seasonYear}-12-15`, `${seasonYear}-12-16`];
  const r16VoltaDates = [`${nextYear}-01-12`, `${nextYear}-01-13`];
  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `tur_tk_r16_m${i}_ida`,
      round: 3,
      leg: 1,
      competition: 'tur_turkiye_kupasi',
      homeTeamId: `TBD_TK_R32_W${i * 2}`,
      awayTeamId: `TBD_TK_R32_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16IdaDates[i % r16IdaDates.length],
      time: '20:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final - Ida',
      groupName: 'Türkiye Kupası · Oitavas de Final (Ida)',
    });
    fixtures.push({
      id: `tur_tk_r16_m${i}_volta`,
      round: 4,
      leg: 2,
      competition: 'tur_turkiye_kupasi',
      homeTeamId: `TBD_TK_R32_W${i * 2 + 1}`,
      awayTeamId: `TBD_TK_R32_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16VoltaDates[i % r16VoltaDates.length],
      time: '20:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final - Volta',
      groupName: 'Türkiye Kupası · Oitavas de Final (Volta)',
    });
  }

  // QUARTAS DE FINAL - 4 confrontos em IDA E VOLTA (8 jogos)
  const qfIdaDates = [`${nextYear}-02-02`, `${nextYear}-02-03`];
  const qfVoltaDates = [`${nextYear}-02-17`, `${nextYear}-02-18`];
  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `tur_tk_qf_m${i}_ida`,
      round: 5,
      leg: 1,
      competition: 'tur_turkiye_kupasi',
      homeTeamId: `TBD_TK_R16_W${i * 2}`,
      awayTeamId: `TBD_TK_R16_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfIdaDates[i % qfIdaDates.length],
      time: '20:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final - Ida',
      groupName: 'Türkiye Kupası · Quartas de Final (Ida)',
    });
    fixtures.push({
      id: `tur_tk_qf_m${i}_volta`,
      round: 6,
      leg: 2,
      competition: 'tur_turkiye_kupasi',
      homeTeamId: `TBD_TK_R16_W${i * 2 + 1}`,
      awayTeamId: `TBD_TK_R16_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfVoltaDates[i % qfVoltaDates.length],
      time: '20:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final - Volta',
      groupName: 'Türkiye Kupası · Quartas de Final (Volta)',
    });
  }

  // SEMIFINAL - 2 confrontos em IDA E VOLTA (4 jogos)
  const sfIdaDates = [`${nextYear}-03-03`, `${nextYear}-03-04`];
  const sfVoltaDates = [`${nextYear}-04-06`, `${nextYear}-04-07`];
  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `tur_tk_sf_m${i}_ida`,
      round: 7,
      leg: 1,
      competition: 'tur_turkiye_kupasi',
      homeTeamId: `TBD_TK_QF_W${i * 2}`,
      awayTeamId: `TBD_TK_QF_W${i * 2 + 1}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: sfIdaDates[i % sfIdaDates.length],
      time: '20:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal - Ida',
      groupName: 'Türkiye Kupası · Semifinal (Ida)',
    });
    fixtures.push({
      id: `tur_tk_sf_m${i}_volta`,
      round: 8,
      leg: 2,
      competition: 'tur_turkiye_kupasi',
      homeTeamId: `TBD_TK_QF_W${i * 2 + 1}`,
      awayTeamId: `TBD_TK_QF_W${i * 2}`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: sfVoltaDates[i % sfVoltaDates.length],
      time: '20:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal - Volta',
      groupName: 'Türkiye Kupası · Semifinal (Volta)',
    });
  }

  // GRANDE FINAL - JOGO ÚNICO NO ATATÜRK OLYMPIC STADIUM (1 jogo)
  fixtures.push({
    id: 'tur_tk_final',
    round: 9,
    competition: 'tur_turkiye_kupasi',
    homeTeamId: 'TBD_TK_SF_W0',
    awayTeamId: 'TBD_TK_SF_W1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-20`,
    time: '20:45',
    stadiumName: 'Atatürk Olympic Stadium (Istambul)',
    cupPhase: 'Grande Final',
    groupName: 'Türkiye Kupası · Final Única no Atatürk Stadium',
  });

  return fixtures;
}

export function generateTurkishSupercupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const tur = getClubsForEuropeanLeague(clubs, 'tur_super_lig');
  const gal = tur.find((c) => c.id === 'eu_gal')?.id || 'eu_gal';
  const bjk = tur.find((c) => c.id === 'eu_bjk')?.id || 'eu_bjk';

  return [
    {
      id: 'tur_super_final',
      round: 1,
      competition: 'tur_super_kupa',
      homeTeamId: gal,
      awayTeamId: bjk,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-08-18`,
      time: '20:45',
      stadiumName: 'Atatürk Olympic Stadium (Istambul)',
      cupPhase: 'TFF Süper Kupa',
      groupName: 'Supercopa da Turquia · Süper Kupa',
    },
  ];
}

// ==========================================
// ==========================================
// 9. GRÉCIA: Kypello Elladas (Copa da Grécia — 16 clubes · Mata-mata Ida e Volta em TODAS as fases, incluindo Final em 2 jogos)
// ==========================================

export function generateKypelloElladasFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const greTop = getClubsForEuropeanLeague(clubs, 'gre_super_league');
  const greLower = clubs.filter((c) => c.id.startsWith('eu_gre2_'));
  const all16 = [...greTop, ...greLower];

  // Garante 16 clubes únicos (14 da Super League + AEL Larissa e Athens Kallithea)
  const seen = new Set<string>();
  const unique16: Club[] = [];
  for (const c of all16) {
    if (!seen.has(c.id)) {
      seen.add(c.id);
      unique16.push(c);
    }
  }
  const entrants = pseudoShuffle(unique16, seasonYear * 67 + 16).slice(0, 16);
  const fixtures: Fixture[] = [];

  // 1) Oitavas de Final — 16 clubes (8 confrontos em ida e volta)
  for (let i = 0; i < 8; i++) {
    const clubA = entrants[i * 2];
    const clubB = entrants[i * 2 + 1];
    fixtures.push(
      {
        id: `gre_ke_r16_m${i}_ida`,
        round: 1,
        competition: 'gre_kypello_elladas',
        homeTeamId: clubA?.id || 'tbd',
        awayTeamId: clubB?.id || 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-10-28`,
        time: '19:30',
        stadiumName: getClubStadiumName(clubA),
        cupPhase: 'Oitavas de Final (Ida)',
        groupName: 'Kypello Elladas · Oitavas de Final (Ida)',
        leg: 1,
      },
      {
        id: `gre_ke_r16_m${i}_volta`,
        round: 2,
        competition: 'gre_kypello_elladas',
        homeTeamId: clubB?.id || 'tbd',
        awayTeamId: clubA?.id || 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-11-25`,
        time: '19:30',
        stadiumName: getClubStadiumName(clubB),
        cupPhase: 'Oitavas de Final (Volta)',
        groupName: 'Kypello Elladas · Oitavas de Final (Volta)',
        leg: 2,
      }
    );
  }

  // 2) Quartas de Final — 8 clubes (4 confrontos em ida e volta)
  for (let i = 0; i < 4; i++) {
    fixtures.push(
      {
        id: `gre_ke_qf_m${i}_ida`,
        round: 3,
        competition: 'gre_kypello_elladas',
        homeTeamId: 'TBD_KE_R16',
        awayTeamId: 'TBD_KE_R16',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-12-16`,
        time: '19:30',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Quartas de Final (Ida)',
        groupName: 'Kypello Elladas · Quartas de Final (Ida)',
        leg: 1,
      },
      {
        id: `gre_ke_qf_m${i}_volta`,
        round: 4,
        competition: 'gre_kypello_elladas',
        homeTeamId: 'TBD_KE_R16',
        awayTeamId: 'TBD_KE_R16',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-01-13`,
        time: '19:30',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Quartas de Final (Volta)',
        groupName: 'Kypello Elladas · Quartas de Final (Volta)',
        leg: 2,
      }
    );
  }

  // 3) Semifinais — 4 clubes (2 confrontos em ida e volta)
  for (let i = 0; i < 2; i++) {
    fixtures.push(
      {
        id: `gre_ke_sf_m${i}_ida`,
        round: 5,
        competition: 'gre_kypello_elladas',
        homeTeamId: 'TBD_KE_QF',
        awayTeamId: 'TBD_KE_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-02-10`,
        time: '20:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Ida)',
        groupName: 'Kypello Elladas · Semifinal (Ida)',
        leg: 1,
      },
      {
        id: `gre_ke_sf_m${i}_volta`,
        round: 6,
        competition: 'gre_kypello_elladas',
        homeTeamId: 'TBD_KE_QF',
        awayTeamId: 'TBD_KE_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-03-03`,
        time: '20:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Volta)',
        groupName: 'Kypello Elladas · Semifinal (Volta)',
        leg: 2,
      }
    );
  }

  // 4) Grande Final — 2 clubes (decisão em 2 jogos: Ida e Volta)
  fixtures.push(
    {
      id: 'gre_ke_final_ida',
      round: 7,
      competition: 'gre_kypello_elladas',
      homeTeamId: 'TBD_KE_SF0',
      awayTeamId: 'TBD_KE_SF1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-05`,
      time: '20:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Grande Final (Ida)',
      groupName: 'Kypello Elladas · Grande Final (Ida)',
      leg: 1,
    },
    {
      id: 'gre_ke_final_volta',
      round: 8,
      competition: 'gre_kypello_elladas',
      homeTeamId: 'TBD_KE_SF1',
      awayTeamId: 'TBD_KE_SF0',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-19`,
      time: '20:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Grande Final (Volta)',
      groupName: 'Kypello Elladas · Grande Final (Volta)',
      leg: 2,
    }
  );

  return fixtures;
}

// ==========================================
// 10. NORUEGA: NM Cupen (Copa da Noruega — 32 clubes · Mata-mata Ida e Volta em TODAS as fases, incluindo Final em 2 jogos)
// Regra: clubes da 1ª Divisão (Eliteserien) não podem se enfrentar na 1ª Fase.
// ==========================================

export function generateNmCupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const norTop = pseudoShuffle(
    getClubsForEuropeanLeague(clubs, 'nor_eliteserien'),
    seasonYear * 71 + 1
  );
  const norLower = pseudoShuffle(
    clubs.filter((c) => c.id.startsWith('eu_nor2_')),
    seasonYear * 71 + 2
  );
  const fixtures: Fixture[] = [];

  // 1) 1ª Fase (16-avos de Final) — 32 clubes: 16 da 2ª Divisão x 16 da 1ª Divisão (Ida e Volta)
  // Garante 100% que clubes da 1ª Divisão (Eliteserien) nunca se enfrentam na 1ª Fase.
  const tiesCount = Math.min(16, norTop.length, norLower.length);
  for (let i = 0; i < tiesCount; i++) {
    const lowerClub = norLower[i];
    const topClub = norTop[i];
    fixtures.push(
      {
        id: `nor_nm_r32_m${i}_ida`,
        round: 1,
        competition: 'nor_nm_cup',
        homeTeamId: lowerClub?.id || 'tbd',
        awayTeamId: topClub?.id || 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-09-23`,
        time: '19:00',
        stadiumName: getClubStadiumName(lowerClub),
        cupPhase: '1ª Fase (Ida)',
        groupName: 'NM Cupen · 1ª Fase (Ida)',
        leg: 1,
      },
      {
        id: `nor_nm_r32_m${i}_volta`,
        round: 2,
        competition: 'nor_nm_cup',
        homeTeamId: topClub?.id || 'tbd',
        awayTeamId: lowerClub?.id || 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-10-21`,
        time: '19:00',
        stadiumName: getClubStadiumName(topClub),
        cupPhase: '1ª Fase (Volta)',
        groupName: 'NM Cupen · 1ª Fase (Volta)',
        leg: 2,
      }
    );
  }

  // 2) Oitavas de Final — 16 clubes (8 confrontos em ida e volta)
  for (let i = 0; i < 8; i++) {
    fixtures.push(
      {
        id: `nor_nm_r16_m${i}_ida`,
        round: 3,
        competition: 'nor_nm_cup',
        homeTeamId: 'TBD_NM_R32',
        awayTeamId: 'TBD_NM_R32',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-11-18`,
        time: '19:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Oitavas de Final (Ida)',
        groupName: 'NM Cupen · Oitavas de Final (Ida)',
        leg: 1,
      },
      {
        id: `nor_nm_r16_m${i}_volta`,
        round: 4,
        competition: 'nor_nm_cup',
        homeTeamId: 'TBD_NM_R32',
        awayTeamId: 'TBD_NM_R32',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-12-09`,
        time: '19:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Oitavas de Final (Volta)',
        groupName: 'NM Cupen · Oitavas de Final (Volta)',
        leg: 2,
      }
    );
  }

  // 3) Quartas de Final — 8 clubes (4 confrontos em ida e volta)
  for (let i = 0; i < 4; i++) {
    fixtures.push(
      {
        id: `nor_nm_qf_m${i}_ida`,
        round: 5,
        competition: 'nor_nm_cup',
        homeTeamId: 'TBD_NM_R16',
        awayTeamId: 'TBD_NM_R16',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-01-20`,
        time: '19:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Quartas de Final (Ida)',
        groupName: 'NM Cupen · Quartas de Final (Ida)',
        leg: 1,
      },
      {
        id: `nor_nm_qf_m${i}_volta`,
        round: 6,
        competition: 'nor_nm_cup',
        homeTeamId: 'TBD_NM_R16',
        awayTeamId: 'TBD_NM_R16',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-02-10`,
        time: '19:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Quartas de Final (Volta)',
        groupName: 'NM Cupen · Quartas de Final (Volta)',
        leg: 2,
      }
    );
  }

  // 4) Semifinais — 4 clubes (2 confrontos em ida e volta)
  for (let i = 0; i < 2; i++) {
    fixtures.push(
      {
        id: `nor_nm_sf_m${i}_ida`,
        round: 7,
        competition: 'nor_nm_cup',
        homeTeamId: 'TBD_NM_QF',
        awayTeamId: 'TBD_NM_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-03-17`,
        time: '19:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Ida)',
        groupName: 'NM Cupen · Semifinal (Ida)',
        leg: 1,
      },
      {
        id: `nor_nm_sf_m${i}_volta`,
        round: 8,
        competition: 'nor_nm_cup',
        homeTeamId: 'TBD_NM_QF',
        awayTeamId: 'TBD_NM_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-04-14`,
        time: '19:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Volta)',
        groupName: 'NM Cupen · Semifinal (Volta)',
        leg: 2,
      }
    );
  }

  // 5) Grande Final — 2 clubes (decisão em 2 jogos: Ida e Volta)
  fixtures.push(
    {
      id: 'nor_nm_final_ida',
      round: 9,
      competition: 'nor_nm_cup',
      homeTeamId: 'TBD_NM_SF0',
      awayTeamId: 'TBD_NM_SF1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-06`,
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Grande Final (Ida)',
      groupName: 'NM Cupen · Grande Final (Ida)',
      leg: 1,
    },
    {
      id: 'nor_nm_final_volta',
      round: 10,
      competition: 'nor_nm_cup',
      homeTeamId: 'TBD_NM_SF1',
      awayTeamId: 'TBD_NM_SF0',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-20`,
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Grande Final (Volta)',
      groupName: 'NM Cupen · Grande Final (Volta)',
      leg: 2,
    }
  );

  return fixtures;
}

// ==========================================
// 11. DINAMARCA: DBU Pokalen (Copa da Dinamarca — 24 clubes)
// Fase de Grupos: 4 grupos de 6 times (3 da 1ª Divisão + 3 da 2ª Divisão em cada grupo), 5 rodadas.
// Top 4 de cada grupo (16 clubes) avançam às Oitavas de Final.
// Mata-mata (Oitavas, Quartas, Semifinal e Final) em jogos de Ida e Volta.
// ==========================================

export function computeEuropeanCupGroupStandings(fixtures: Fixture[] = []): Standing[] {
  const groupFixtures = fixtures.filter(
    (f) => f.cupPhase === 'Fase de Grupos' && Boolean(f.groupName)
  );
  if (groupFixtures.length === 0) return [];

  const rowMap = new Map<string, Standing>();
  const ensureRow = (teamId: string, groupName: string): Standing => {
    const key = `${groupName}__${teamId}`;
    let row = rowMap.get(key);
    if (!row) {
      row = {
        teamId,
        group: groupName,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDifference: 0,
        points: 0,
        form: [],
      };
      rowMap.set(key, row);
    }
    return row;
  };

  const ordered = [...groupFixtures].sort(
    (a, b) => a.round - b.round || (a.date || '').localeCompare(b.date || '')
  );
  for (const f of ordered) {
    const gName = f.groupName || 'Grupo A';
    if (!f.homeTeamId || f.homeTeamId.startsWith('TBD') || f.homeTeamId === 'tbd') continue;
    if (!f.awayTeamId || f.awayTeamId.startsWith('TBD') || f.awayTeamId === 'tbd') continue;
    const home = ensureRow(f.homeTeamId, gName);
    const away = ensureRow(f.awayTeamId, gName);
    if (!f.played || f.homeScore === null || f.awayScore === null) continue;

    home.played += 1;
    away.played += 1;
    home.goalsFor += f.homeScore;
    home.goalsAgainst += f.awayScore;
    away.goalsFor += f.awayScore;
    away.goalsAgainst += f.homeScore;
    home.goalDifference = home.goalsFor - home.goalsAgainst;
    away.goalDifference = away.goalsFor - away.goalsAgainst;

    if (f.homeScore > f.awayScore) {
      home.won += 1;
      home.points += 3;
      away.lost += 1;
      home.form.push('V');
      away.form.push('D');
    } else if (f.homeScore < f.awayScore) {
      away.won += 1;
      away.points += 3;
      home.lost += 1;
      away.form.push('V');
      home.form.push('D');
    } else {
      home.drawn += 1;
      away.drawn += 1;
      home.points += 1;
      away.points += 1;
      home.form.push('E');
      away.form.push('E');
    }
  }

  for (const row of rowMap.values()) {
    if (row.form.length > 5) row.form = row.form.slice(-5);
  }

  return Array.from(rowMap.values()).sort((a, b) => {
    const gCmp = (a.group || '').localeCompare(b.group || '');
    if (gCmp !== 0) return gCmp;
    if (b.points !== a.points) return b.points - a.points;
    if (b.won !== a.won) return b.won - a.won;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    return a.teamId.localeCompare(b.teamId);
  });
}

export function generateDbuPokalenFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const denTop = pseudoShuffle(
    getClubsForEuropeanLeague(clubs, 'den_superliga'),
    seasonYear * 73 + 1
  );
  const denLower = pseudoShuffle(
    clubs.filter((c) => c.id.startsWith('eu_den2_')),
    seasonYear * 73 + 2
  );
  const fixtures: Fixture[] = [];

  // 1) FASE DE GRUPOS — 4 Grupos (A, B, C, D) de 6 clubes (3 da 1ª Divisão + 3 da 2ª Divisão em cada grupo), 5 rodadas
  const groupLetters = ['A', 'B', 'C', 'D'] as const;
  const groupRoundDates = [
    `${seasonYear}-09-09`,
    `${seasonYear}-09-23`,
    `${seasonYear}-10-07`,
    `${seasonYear}-10-28`,
    `${seasonYear}-11-11`,
  ];

  // Tabela circular padrão para 6 times (5 rodadas, 3 jogos por rodada, mandos equilibrados 2-3 jogos em casa)
  const rr6Pairings: ReadonlyArray<ReadonlyArray<[number, number]>> = [
    [[0, 5], [1, 4], [2, 3]],
    [[5, 3], [4, 2], [0, 1]],
    [[1, 5], [2, 0], [3, 4]],
    [[5, 4], [0, 3], [1, 2]],
    [[2, 5], [3, 1], [4, 0]],
  ];

  groupLetters.forEach((letter, gIdx) => {
    const groupTop3 = denTop.slice(gIdx * 3, gIdx * 3 + 3);
    const groupLow3 = denLower.slice(gIdx * 3, gIdx * 3 + 3);
    // Intercala 1ª e 2ª divisão no grupo para confrontos equilibrados desde a 1ª rodada
    const groupTeams: Club[] = [
      groupTop3[0],
      groupLow3[0],
      groupTop3[1],
      groupLow3[1],
      groupTop3[2],
      groupLow3[2],
    ].filter(Boolean);

    rr6Pairings.forEach((roundMatches, rIdx) => {
      roundMatches.forEach(([homePos, awayPos], mIdx) => {
        const home = groupTeams[homePos];
        const away = groupTeams[awayPos];
        fixtures.push({
          id: `den_dp_grp_${letter.toLowerCase()}_r${rIdx + 1}_m${mIdx}`,
          round: rIdx + 1,
          competition: 'den_dbu_pokalen',
          homeTeamId: home?.id || 'tbd',
          awayTeamId: away?.id || 'tbd',
          homeScore: null,
          awayScore: null,
          played: false,
          date: groupRoundDates[rIdx],
          time: '19:00',
          stadiumName: getClubStadiumName(home),
          cupPhase: 'Fase de Grupos',
          groupName: `Grupo ${letter}`,
        });
      });
    });
  });

  // 2) OITAVAS DE FINAL — 16 classificados (Top 4 de cada grupo), 8 confrontos em Ida e Volta
  for (let i = 0; i < 8; i++) {
    fixtures.push(
      {
        id: `den_dp_r16_m${i}_ida`,
        round: 6,
        competition: 'den_dbu_pokalen',
        homeTeamId: 'TBD_DP_GRP',
        awayTeamId: 'TBD_DP_GRP',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-11-25`,
        time: '19:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Oitavas de Final (Ida)',
        groupName: 'DBU Pokalen · Oitavas de Final (Ida)',
        leg: 1,
      },
      {
        id: `den_dp_r16_m${i}_volta`,
        round: 7,
        competition: 'den_dbu_pokalen',
        homeTeamId: 'TBD_DP_GRP',
        awayTeamId: 'TBD_DP_GRP',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-12-09`,
        time: '19:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Oitavas de Final (Volta)',
        groupName: 'DBU Pokalen · Oitavas de Final (Volta)',
        leg: 2,
      }
    );
  }

  // 3) QUARTAS DE FINAL — 8 clubes, 4 confrontos em Ida e Volta
  for (let i = 0; i < 4; i++) {
    fixtures.push(
      {
        id: `den_dp_qf_m${i}_ida`,
        round: 8,
        competition: 'den_dbu_pokalen',
        homeTeamId: 'TBD_DP_R16',
        awayTeamId: 'TBD_DP_R16',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-02-10`,
        time: '19:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Quartas de Final (Ida)',
        groupName: 'DBU Pokalen · Quartas de Final (Ida)',
        leg: 1,
      },
      {
        id: `den_dp_qf_m${i}_volta`,
        round: 9,
        competition: 'den_dbu_pokalen',
        homeTeamId: 'TBD_DP_R16',
        awayTeamId: 'TBD_DP_R16',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-02-24`,
        time: '19:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Quartas de Final (Volta)',
        groupName: 'DBU Pokalen · Quartas de Final (Volta)',
        leg: 2,
      }
    );
  }

  // 4) SEMIFINAIS — 4 clubes, 2 confrontos em Ida e Volta
  for (let i = 0; i < 2; i++) {
    fixtures.push(
      {
        id: `den_dp_sf_m${i}_ida`,
        round: 10,
        competition: 'den_dbu_pokalen',
        homeTeamId: 'TBD_DP_QF',
        awayTeamId: 'TBD_DP_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-03-17`,
        time: '19:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Ida)',
        groupName: 'DBU Pokalen · Semifinal (Ida)',
        leg: 1,
      },
      {
        id: `den_dp_sf_m${i}_volta`,
        round: 11,
        competition: 'den_dbu_pokalen',
        homeTeamId: 'TBD_DP_QF',
        awayTeamId: 'TBD_DP_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-04-14`,
        time: '19:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Volta)',
        groupName: 'DBU Pokalen · Semifinal (Volta)',
        leg: 2,
      }
    );
  }

  // 5) GRANDE FINAL — 2 clubes (decisão em 2 jogos: Ida e Volta)
  fixtures.push(
    {
      id: 'den_dp_final_ida',
      round: 12,
      competition: 'den_dbu_pokalen',
      homeTeamId: 'TBD_DP_SF0',
      awayTeamId: 'TBD_DP_SF1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-05`,
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Grande Final (Ida)',
      groupName: 'DBU Pokalen · Grande Final (Ida)',
      leg: 1,
    },
    {
      id: 'den_dp_final_volta',
      round: 13,
      competition: 'den_dbu_pokalen',
      homeTeamId: 'TBD_DP_SF1',
      awayTeamId: 'TBD_DP_SF0',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-19`,
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Grande Final (Volta)',
      groupName: 'DBU Pokalen · Grande Final (Volta)',
      leg: 2,
    }
  );

  return fixtures;
}

// ==========================================
// 12. SUÍÇA: Schweizer Cup (Copa da Suíça — 16 clubes)
// Fase de Grupos: 4 grupos de 4 times em Turno e Returno (6 rodadas, 48 jogos).
// Top 2 de cada grupo (8 clubes) avançam às Quartas de Final.
// Mata-mata (Quartas, Semifinal e Final) em jogos de Ida e Volta.
// ==========================================

export function generateSchweizerCupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const suiTop = pseudoShuffle(
    getClubsForEuropeanLeague(clubs, 'sui_super_league'),
    seasonYear * 79 + 1
  );
  const suiLower = pseudoShuffle(
    clubs.filter((c) => c.id.startsWith('eu_sui2_')),
    seasonYear * 79 + 2
  );
  const fixtures: Fixture[] = [];

  // 1) FASE DE GRUPOS — 4 Grupos (A, B, C, D) de 4 clubes (3 Super League + 1 Challenge League por grupo), Turno e Returno (6 rodadas)
  const groupLetters = ['A', 'B', 'C', 'D'] as const;
  const groupRoundDates = [
    `${seasonYear}-09-09`,
    `${seasonYear}-09-23`,
    `${seasonYear}-10-07`,
    `${seasonYear}-10-28`,
    `${seasonYear}-11-11`,
    `${seasonYear}-11-25`,
  ];

  // Turno (rodadas 1–3) + Returno com mandos invertidos (rodadas 4–6) para 4 clubes
  const doubleRr4Pairings: ReadonlyArray<ReadonlyArray<[number, number]>> = [
    [[0, 3], [1, 2]],
    [[3, 2], [0, 1]],
    [[1, 3], [2, 0]],
    [[3, 0], [2, 1]],
    [[2, 3], [1, 0]],
    [[3, 1], [0, 2]],
  ];

  groupLetters.forEach((letter, gIdx) => {
    const groupTop3 = suiTop.slice(gIdx * 3, gIdx * 3 + 3);
    const groupLow1 = suiLower[gIdx];
    const groupTeams: Club[] = [...groupTop3, ...(groupLow1 ? [groupLow1] : [])];

    doubleRr4Pairings.forEach((roundMatches, rIdx) => {
      roundMatches.forEach(([homePos, awayPos], mIdx) => {
        const home = groupTeams[homePos];
        const away = groupTeams[awayPos];
        fixtures.push({
          id: `sui_sc_grp_${letter.toLowerCase()}_r${rIdx + 1}_m${mIdx}`,
          round: rIdx + 1,
          competition: 'sui_schweizer_cup',
          homeTeamId: home?.id || 'tbd',
          awayTeamId: away?.id || 'tbd',
          homeScore: null,
          awayScore: null,
          played: false,
          date: groupRoundDates[rIdx],
          time: '20:15',
          stadiumName: getClubStadiumName(home),
          cupPhase: 'Fase de Grupos',
          groupName: `Grupo ${letter}`,
        });
      });
    });
  });

  // 2) QUARTAS DE FINAL — 8 classificados (Top 2 de cada grupo), 4 confrontos em Ida e Volta
  for (let i = 0; i < 4; i++) {
    fixtures.push(
      {
        id: `sui_sc_qf_m${i}_ida`,
        round: 7,
        competition: 'sui_schweizer_cup',
        homeTeamId: 'TBD_SC_GRP',
        awayTeamId: 'TBD_SC_GRP',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-12-16`,
        time: '20:15',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Quartas de Final (Ida)',
        groupName: 'Schweizer Cup · Quartas de Final (Ida)',
        leg: 1,
      },
      {
        id: `sui_sc_qf_m${i}_volta`,
        round: 8,
        competition: 'sui_schweizer_cup',
        homeTeamId: 'TBD_SC_GRP',
        awayTeamId: 'TBD_SC_GRP',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-02-10`,
        time: '20:15',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Quartas de Final (Volta)',
        groupName: 'Schweizer Cup · Quartas de Final (Volta)',
        leg: 2,
      }
    );
  }

  // 3) SEMIFINAIS — 4 clubes, 2 confrontos em Ida e Volta
  for (let i = 0; i < 2; i++) {
    fixtures.push(
      {
        id: `sui_sc_sf_m${i}_ida`,
        round: 9,
        competition: 'sui_schweizer_cup',
        homeTeamId: 'TBD_SC_QF',
        awayTeamId: 'TBD_SC_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-03-17`,
        time: '20:15',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Ida)',
        groupName: 'Schweizer Cup · Semifinal (Ida)',
        leg: 1,
      },
      {
        id: `sui_sc_sf_m${i}_volta`,
        round: 10,
        competition: 'sui_schweizer_cup',
        homeTeamId: 'TBD_SC_QF',
        awayTeamId: 'TBD_SC_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-04-14`,
        time: '20:15',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Volta)',
        groupName: 'Schweizer Cup · Semifinal (Volta)',
        leg: 2,
      }
    );
  }

  // 4) GRANDE FINAL — 2 clubes (decisão em 2 jogos: Ida e Volta)
  fixtures.push(
    {
      id: 'sui_sc_final_ida',
      round: 11,
      competition: 'sui_schweizer_cup',
      homeTeamId: 'TBD_SC_SF0',
      awayTeamId: 'TBD_SC_SF1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-05`,
      time: '20:15',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Grande Final (Ida)',
      groupName: 'Schweizer Cup · Grande Final (Ida)',
      leg: 1,
    },
    {
      id: 'sui_sc_final_volta',
      round: 12,
      competition: 'sui_schweizer_cup',
      homeTeamId: 'TBD_SC_SF1',
      awayTeamId: 'TBD_SC_SF0',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-19`,
      time: '20:15',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Grande Final (Volta)',
      groupName: 'Schweizer Cup · Grande Final (Volta)',
      leg: 2,
    }
  );

  return fixtures;
}

// ==========================================
// 13. SUÉCIA: Svenska Cupen (Copa da Suécia — 32 clubes)
// 1ª Fase (16-avos): 16 clubes da Superettan x 16 clubes da Allsvenskan (1ª Divisão não se enfrenta na 1ª fase)
// Todo o mata-mata (1ª Fase, Oitavas, Quartas, Semifinais e Grande Final) em jogos de Ida e Volta.
// ==========================================

export function generateSvenskaCupenFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const sweTop = pseudoShuffle(
    getClubsForEuropeanLeague(clubs, 'swe_allsvenskan'),
    seasonYear * 83 + 1
  );
  const sweLower = pseudoShuffle(
    clubs.filter((c) => c.id.startsWith('eu_swe2_')),
    seasonYear * 83 + 2
  );
  const fixtures: Fixture[] = [];

  // 1) 1ª Fase (16-avos de Final) — 32 clubes: 16 da 2ª Divisão x 16 da 1ª Divisão (Ida e Volta)
  // Garante 100% que clubes da 1ª Divisão (Allsvenskan) nunca se enfrentam na 1ª Fase.
  const tiesCount = Math.min(16, sweTop.length, sweLower.length);
  for (let i = 0; i < tiesCount; i++) {
    const lowerClub = sweLower[i];
    const topClub = sweTop[i];
    fixtures.push(
      {
        id: `swe_svc_r32_m${i}_ida`,
        round: 1,
        competition: 'swe_svenska_cupen',
        homeTeamId: lowerClub?.id || 'tbd',
        awayTeamId: topClub?.id || 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-09-23`,
        time: '19:00',
        stadiumName: getClubStadiumName(lowerClub),
        cupPhase: '1ª Fase (Ida)',
        groupName: 'Svenska Cupen · 1ª Fase (Ida)',
        leg: 1,
      },
      {
        id: `swe_svc_r32_m${i}_volta`,
        round: 2,
        competition: 'swe_svenska_cupen',
        homeTeamId: topClub?.id || 'tbd',
        awayTeamId: lowerClub?.id || 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-10-21`,
        time: '19:00',
        stadiumName: getClubStadiumName(topClub),
        cupPhase: '1ª Fase (Volta)',
        groupName: 'Svenska Cupen · 1ª Fase (Volta)',
        leg: 2,
      }
    );
  }

  // 2) Oitavas de Final — 16 clubes (8 confrontos em ida e volta)
  for (let i = 0; i < 8; i++) {
    fixtures.push(
      {
        id: `swe_svc_r16_m${i}_ida`,
        round: 3,
        competition: 'swe_svenska_cupen',
        homeTeamId: 'TBD_SVC_R32',
        awayTeamId: 'TBD_SVC_R32',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-11-18`,
        time: '19:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Oitavas de Final (Ida)',
        groupName: 'Svenska Cupen · Oitavas de Final (Ida)',
        leg: 1,
      },
      {
        id: `swe_svc_r16_m${i}_volta`,
        round: 4,
        competition: 'swe_svenska_cupen',
        homeTeamId: 'TBD_SVC_R32',
        awayTeamId: 'TBD_SVC_R32',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-12-09`,
        time: '19:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Oitavas de Final (Volta)',
        groupName: 'Svenska Cupen · Oitavas de Final (Volta)',
        leg: 2,
      }
    );
  }

  // 3) Quartas de Final — 8 clubes (4 confrontos em ida e volta)
  for (let i = 0; i < 4; i++) {
    fixtures.push(
      {
        id: `swe_svc_qf_m${i}_ida`,
        round: 5,
        competition: 'swe_svenska_cupen',
        homeTeamId: 'TBD_SVC_R16',
        awayTeamId: 'TBD_SVC_R16',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-01-20`,
        time: '19:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Quartas de Final (Ida)',
        groupName: 'Svenska Cupen · Quartas de Final (Ida)',
        leg: 1,
      },
      {
        id: `swe_svc_qf_m${i}_volta`,
        round: 6,
        competition: 'swe_svenska_cupen',
        homeTeamId: 'TBD_SVC_R16',
        awayTeamId: 'TBD_SVC_R16',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-02-10`,
        time: '19:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Quartas de Final (Volta)',
        groupName: 'Svenska Cupen · Quartas de Final (Volta)',
        leg: 2,
      }
    );
  }

  // 4) Semifinais — 4 clubes (2 confrontos em ida e volta)
  for (let i = 0; i < 2; i++) {
    fixtures.push(
      {
        id: `swe_svc_sf_m${i}_ida`,
        round: 7,
        competition: 'swe_svenska_cupen',
        homeTeamId: 'TBD_SVC_QF',
        awayTeamId: 'TBD_SVC_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-03-17`,
        time: '19:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Ida)',
        groupName: 'Svenska Cupen · Semifinal (Ida)',
        leg: 1,
      },
      {
        id: `swe_svc_sf_m${i}_volta`,
        round: 8,
        competition: 'swe_svenska_cupen',
        homeTeamId: 'TBD_SVC_QF',
        awayTeamId: 'TBD_SVC_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-04-14`,
        time: '19:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Volta)',
        groupName: 'Svenska Cupen · Semifinal (Volta)',
        leg: 2,
      }
    );
  }

  // 5) Grande Final — 2 clubes (decisão em 2 jogos: Ida e Volta)
  fixtures.push(
    {
      id: 'swe_svc_final_ida',
      round: 9,
      competition: 'swe_svenska_cupen',
      homeTeamId: 'TBD_SVC_SF0',
      awayTeamId: 'TBD_SVC_SF1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-06`,
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Grande Final (Ida)',
      groupName: 'Svenska Cupen · Grande Final (Ida)',
      leg: 1,
    },
    {
      id: 'swe_svc_final_volta',
      round: 10,
      competition: 'swe_svenska_cupen',
      homeTeamId: 'TBD_SVC_SF1',
      awayTeamId: 'TBD_SVC_SF0',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-20`,
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Grande Final (Volta)',
      groupName: 'Svenska Cupen · Grande Final (Volta)',
      leg: 2,
    }
  );

  return fixtures;
}

// ==========================================
// 14. ESCÓCIA: Scottish Cup (Copa da Escócia — 16 clubes)
// Fase de Grupos: 4 grupos de 4 clubes (3 da Premiership + 1 das divisões de acesso por grupo), Turno e Returno (6 rodadas).
// Top 2 de cada grupo (8 clubes) avançam às Quartas de Final.
// Mata-mata (Quartas, Semifinal e Final) em jogos de Ida e Volta.
// ==========================================

export function generateScottishCupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const scoTop = pseudoShuffle(
    getClubsForEuropeanLeague(clubs, 'sco_premiership'),
    seasonYear * 89 + 1
  );
  const scoLower = pseudoShuffle(
    clubs.filter((c) => c.id.startsWith('eu_sco2_')),
    seasonYear * 89 + 2
  );
  const fixtures: Fixture[] = [];

  // 1) FASE DE GRUPOS — 4 Grupos (A, B, C, D) de 4 clubes (3 Premiership + 1 Acesso por grupo), Turno e Returno (6 rodadas)
  const groupLetters = ['A', 'B', 'C', 'D'] as const;
  const groupRoundDates = [
    `${seasonYear}-09-09`,
    `${seasonYear}-09-23`,
    `${seasonYear}-10-07`,
    `${seasonYear}-10-28`,
    `${seasonYear}-11-11`,
    `${seasonYear}-11-25`,
  ];

  // Turno (rodadas 1–3) + Returno com mandos invertidos (rodadas 4–6) para 4 clubes
  const doubleRr4Pairings: ReadonlyArray<ReadonlyArray<[number, number]>> = [
    [[0, 3], [1, 2]],
    [[3, 2], [0, 1]],
    [[1, 3], [2, 0]],
    [[3, 0], [2, 1]],
    [[2, 3], [1, 0]],
    [[3, 1], [0, 2]],
  ];

  groupLetters.forEach((letter, gIdx) => {
    const groupTop3 = scoTop.slice(gIdx * 3, gIdx * 3 + 3);
    const groupLow1 = scoLower[gIdx];
    const groupTeams: Club[] = [...groupTop3, ...(groupLow1 ? [groupLow1] : [])];

    doubleRr4Pairings.forEach((roundMatches, rIdx) => {
      roundMatches.forEach(([homePos, awayPos], mIdx) => {
        const home = groupTeams[homePos];
        const away = groupTeams[awayPos];
        fixtures.push({
          id: `sco_sc_grp_${letter.toLowerCase()}_r${rIdx + 1}_m${mIdx}`,
          round: rIdx + 1,
          competition: 'sco_scottish_cup',
          homeTeamId: home?.id || 'tbd',
          awayTeamId: away?.id || 'tbd',
          homeScore: null,
          awayScore: null,
          played: false,
          date: groupRoundDates[rIdx],
          time: '19:45',
          stadiumName: getClubStadiumName(home),
          cupPhase: 'Fase de Grupos',
          groupName: `Grupo ${letter}`,
        });
      });
    });
  });

  // 2) QUARTAS DE FINAL — 8 classificados (Top 2 de cada grupo), 4 confrontos em Ida e Volta
  for (let i = 0; i < 4; i++) {
    fixtures.push(
      {
        id: `sco_sc_qf_m${i}_ida`,
        round: 7,
        competition: 'sco_scottish_cup',
        homeTeamId: 'TBD_SCO_GRP',
        awayTeamId: 'TBD_SCO_GRP',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-12-16`,
        time: '19:45',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Quartas de Final (Ida)',
        groupName: 'Scottish Cup · Quartas de Final (Ida)',
        leg: 1,
      },
      {
        id: `sco_sc_qf_m${i}_volta`,
        round: 8,
        competition: 'sco_scottish_cup',
        homeTeamId: 'TBD_SCO_GRP',
        awayTeamId: 'TBD_SCO_GRP',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-02-10`,
        time: '19:45',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Quartas de Final (Volta)',
        groupName: 'Scottish Cup · Quartas de Final (Volta)',
        leg: 2,
      }
    );
  }

  // 3) SEMIFINAIS — 4 clubes, 2 confrontos em Ida e Volta
  for (let i = 0; i < 2; i++) {
    fixtures.push(
      {
        id: `sco_sc_sf_m${i}_ida`,
        round: 9,
        competition: 'sco_scottish_cup',
        homeTeamId: 'TBD_SCO_QF',
        awayTeamId: 'TBD_SCO_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-03-17`,
        time: '19:45',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Ida)',
        groupName: 'Scottish Cup · Semifinal (Ida)',
        leg: 1,
      },
      {
        id: `sco_sc_sf_m${i}_volta`,
        round: 10,
        competition: 'sco_scottish_cup',
        homeTeamId: 'TBD_SCO_QF',
        awayTeamId: 'TBD_SCO_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-04-14`,
        time: '19:45',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Volta)',
        groupName: 'Scottish Cup · Semifinal (Volta)',
        leg: 2,
      }
    );
  }

  // 4) GRANDE FINAL — 2 clubes (decisão em 2 jogos: Ida e Volta)
  fixtures.push(
    {
      id: 'sco_sc_final_ida',
      round: 11,
      competition: 'sco_scottish_cup',
      homeTeamId: 'TBD_SCO_SF0',
      awayTeamId: 'TBD_SCO_SF1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-06`,
      time: '19:45',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Grande Final (Ida)',
      groupName: 'Scottish Cup · Grande Final (Ida)',
      leg: 1,
    },
    {
      id: 'sco_sc_final_volta',
      round: 12,
      competition: 'sco_scottish_cup',
      homeTeamId: 'TBD_SCO_SF1',
      awayTeamId: 'TBD_SCO_SF0',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-22`,
      time: '15:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Grande Final (Volta)',
      groupName: 'Scottish Cup · Grande Final (Volta)',
      leg: 2,
    }
  );

  return fixtures;
}

// ==========================================
// 15. LIGAS ESPECIAIS: Taça Especial 1 & 2
// ==========================================

export function generateSpecial1CupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const sp1 = getClubsForEuropeanLeague(clubs, 'eu_special_1');
  const shuffled = pseudoShuffle(sp1, seasonYear * 97);
  const fixtures: Fixture[] = [];

  for (let i = 0; i < 8; i++) {
    const home = shuffled[i * 2];
    const away = shuffled[i * 2 + 1];
    fixtures.push({
      id: `sp1_cup_r16_m${i}`,
      round: 1,
      competition: 'eu_sp1_cup',
      homeTeamId: home?.id || 'tbd',
      awayTeamId: away?.id || 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-01-13`,
      time: '20:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Oitavas de Final',
      groupName: 'Taça Especial Europa 1 · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `sp1_cup_qf_m${i}`,
      round: 2,
      competition: 'eu_sp1_cup',
      homeTeamId: 'TBD_SP1_R16',
      awayTeamId: 'TBD_SP1_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-10`,
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Taça Especial Europa 1 · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `sp1_cup_sf_m${i}`,
      round: 3,
      competition: 'eu_sp1_cup',
      homeTeamId: 'TBD_SP1_QF',
      awayTeamId: 'TBD_SP1_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-07`,
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Taça Especial Europa 1 · Semifinal',
    });
  }

  fixtures.push({
    id: 'sp1_cup_final',
    round: 4,
    competition: 'eu_sp1_cup',
    homeTeamId: 'TBD_SP1_SF0',
    awayTeamId: 'TBD_SP1_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-19`,
    time: '20:45',
    stadiumName: 'Estádio Central de Viena (Ernst Happel)',
    cupPhase: 'Grande Final',
    groupName: 'Taça Especial Europa 1 · Grande Decisão',
  });

  return fixtures;
}

export function generateSpecial2CupFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const sp2 = getClubsForEuropeanLeague(clubs, 'eu_special_2');
  const shuffled = pseudoShuffle(sp2, seasonYear * 101);
  const fixtures: Fixture[] = [];

  for (let i = 0; i < 8; i++) {
    const home = shuffled[i * 2];
    const away = shuffled[i * 2 + 1];
    fixtures.push({
      id: `sp2_cup_r16_m${i}`,
      round: 1,
      competition: 'eu_sp2_cup',
      homeTeamId: home?.id || 'tbd',
      awayTeamId: away?.id || 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-01-13`,
      time: '20:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Oitavas de Final',
      groupName: 'Taça Especial Europa 2 · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `sp2_cup_qf_m${i}`,
      round: 2,
      competition: 'eu_sp2_cup',
      homeTeamId: 'TBD_SP2_R16',
      awayTeamId: 'TBD_SP2_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-10`,
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Taça Especial Europa 2 · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `sp2_cup_sf_m${i}`,
      round: 3,
      competition: 'eu_sp2_cup',
      homeTeamId: 'TBD_SP2_QF',
      awayTeamId: 'TBD_SP2_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-07`,
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Taça Especial Europa 2 · Semifinal',
    });
  }

  fixtures.push({
    id: 'sp2_cup_final',
    round: 4,
    competition: 'eu_sp2_cup',
    homeTeamId: 'TBD_SP2_SF0',
    awayTeamId: 'TBD_SP2_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-19`,
    time: '20:45',
    stadiumName: 'Stadion Rajko Mitić (Belgrado)',
    cupPhase: 'Grande Final',
    groupName: 'Taça Especial Europa 2 · Grande Decisão',
  });

  return fixtures;
}

// ==========================================
// 0. INGLATERRA: Copa EFL Trophy (48 clubes — 24 League One + 24 League Two)
// Fase de Grupos: 16 grupos de 3 clubes (Turno e Returno — 4 jogos por clube em 6 datas).
// Top 2 de cada grupo (32 clubes) avançam ao Mata-Mata:
// 16-avos, Oitavas, Quartas e Semifinais em Ida e Volta; Grande Final em Jogo Único (Wembley).
// ==========================================

export function generateEflTrophyFixtures(clubs: Club[], seasonYear: number = 2026): Fixture[] {
  const nextYear = seasonYear + 1;
  const l1 = pseudoShuffle(
    getClubsForEuropeanLeague(clubs, 'eng_league_one'),
    seasonYear * 97 + 1
  );
  const l2 = pseudoShuffle(
    getClubsForEuropeanLeague(clubs, 'eng_league_two'),
    seasonYear * 97 + 2
  );
  const fixtures: Fixture[] = [];

  // 1) FASE DE GRUPOS — 16 Grupos (A–P) de 3 clubes (8 grupos 2 L1 + 1 L2; 8 grupos 1 L1 + 2 L2)
  // Turno e Returno: cada clube disputa 4 jogos (2C/2F) ao longo de 6 rodadas/datas (1 folga por rodada em cada grupo).
  const groupLetters = [
    'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H',
    'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P',
  ] as const;
  const groupRoundDates = [
    `${seasonYear}-08-25`,
    `${seasonYear}-09-15`,
    `${seasonYear}-10-06`,
    `${seasonYear}-10-20`,
    `${seasonYear}-11-03`,
    `${seasonYear}-11-17`,
  ];
  const doubleRr3Pairings: ReadonlyArray<[number, number]> = [
    [0, 1],
    [2, 0],
    [1, 2],
    [1, 0],
    [0, 2],
    [2, 1],
  ];

  groupLetters.forEach((letter, gIdx) => {
    const groupTeams: Club[] =
      gIdx < 8
        ? [l1[gIdx * 2], l1[gIdx * 2 + 1], l2[gIdx]].filter(Boolean)
        : [l1[16 + (gIdx - 8)], l2[8 + (gIdx - 8) * 2], l2[8 + (gIdx - 8) * 2 + 1]].filter(Boolean);

    doubleRr3Pairings.forEach(([homePos, awayPos], rIdx) => {
      const home = groupTeams[homePos];
      const away = groupTeams[awayPos];
      fixtures.push({
        id: `eng_eflt_grp_${letter.toLowerCase()}_r${rIdx + 1}`,
        round: rIdx + 1,
        competition: 'eng_efl_trophy',
        homeTeamId: home?.id || 'tbd',
        awayTeamId: away?.id || 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: groupRoundDates[rIdx],
        time: '19:45',
        stadiumName: getClubStadiumName(home),
        cupPhase: 'Fase de Grupos',
        groupName: `Grupo ${letter}`,
      });
    });
  });

  // 2) 16-AVOS DE FINAL — 32 classificados (Top 2 de cada grupo), 16 confrontos em Ida e Volta
  for (let i = 0; i < 16; i++) {
    fixtures.push(
      {
        id: `eng_eflt_r32_m${i}_ida`,
        round: 7,
        competition: 'eng_efl_trophy',
        homeTeamId: 'TBD_EFLT_GRP',
        awayTeamId: 'TBD_EFLT_GRP',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-12-08`,
        time: '19:45',
        stadiumName: 'Estádio a definir',
        cupPhase: '16-avos de Final (Ida)',
        groupName: 'EFL Trophy · 16-avos de Final (Ida)',
        leg: 1,
      },
      {
        id: `eng_eflt_r32_m${i}_volta`,
        round: 8,
        competition: 'eng_efl_trophy',
        homeTeamId: 'TBD_EFLT_GRP',
        awayTeamId: 'TBD_EFLT_GRP',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${seasonYear}-12-22`,
        time: '19:45',
        stadiumName: 'Estádio a definir',
        cupPhase: '16-avos de Final (Volta)',
        groupName: 'EFL Trophy · 16-avos de Final (Volta)',
        leg: 2,
      }
    );
  }

  // 3) OITAVAS DE FINAL — 16 clubes, 8 confrontos em Ida e Volta
  for (let i = 0; i < 8; i++) {
    fixtures.push(
      {
        id: `eng_eflt_r16_m${i}_ida`,
        round: 9,
        competition: 'eng_efl_trophy',
        homeTeamId: 'TBD_EFLT_R32',
        awayTeamId: 'TBD_EFLT_R32',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-01-12`,
        time: '19:45',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Oitavas de Final (Ida)',
        groupName: 'EFL Trophy · Oitavas de Final (Ida)',
        leg: 1,
      },
      {
        id: `eng_eflt_r16_m${i}_volta`,
        round: 10,
        competition: 'eng_efl_trophy',
        homeTeamId: 'TBD_EFLT_R32',
        awayTeamId: 'TBD_EFLT_R32',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-01-26`,
        time: '19:45',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Oitavas de Final (Volta)',
        groupName: 'EFL Trophy · Oitavas de Final (Volta)',
        leg: 2,
      }
    );
  }

  // 4) QUARTAS DE FINAL — 8 clubes, 4 confrontos em Ida e Volta
  for (let i = 0; i < 4; i++) {
    fixtures.push(
      {
        id: `eng_eflt_qf_m${i}_ida`,
        round: 11,
        competition: 'eng_efl_trophy',
        homeTeamId: 'TBD_EFLT_R16',
        awayTeamId: 'TBD_EFLT_R16',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-02-09`,
        time: '19:45',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Quartas de Final (Ida)',
        groupName: 'EFL Trophy · Quartas de Final (Ida)',
        leg: 1,
      },
      {
        id: `eng_eflt_qf_m${i}_volta`,
        round: 12,
        competition: 'eng_efl_trophy',
        homeTeamId: 'TBD_EFLT_R16',
        awayTeamId: 'TBD_EFLT_R16',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-02-23`,
        time: '19:45',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Quartas de Final (Volta)',
        groupName: 'EFL Trophy · Quartas de Final (Volta)',
        leg: 2,
      }
    );
  }

  // 5) SEMIFINAIS — 4 clubes, 2 confrontos em Ida e Volta
  for (let i = 0; i < 2; i++) {
    fixtures.push(
      {
        id: `eng_eflt_sf_m${i}_ida`,
        round: 13,
        competition: 'eng_efl_trophy',
        homeTeamId: 'TBD_EFLT_QF',
        awayTeamId: 'TBD_EFLT_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-03-09`,
        time: '19:45',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Ida)',
        groupName: 'EFL Trophy · Semifinal (Ida)',
        leg: 1,
      },
      {
        id: `eng_eflt_sf_m${i}_volta`,
        round: 14,
        competition: 'eng_efl_trophy',
        homeTeamId: 'TBD_EFLT_QF',
        awayTeamId: 'TBD_EFLT_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-03-23`,
        time: '19:45',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Volta)',
        groupName: 'EFL Trophy · Semifinal (Volta)',
        leg: 2,
      }
    );
  }

  // 6) GRANDE FINAL — Jogo Único em Wembley
  fixtures.push({
    id: 'eng_eflt_final',
    round: 15,
    competition: 'eng_efl_trophy',
    homeTeamId: 'TBD_EFLT_SF0',
    awayTeamId: 'TBD_EFLT_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-04-11`,
    time: '15:00',
    stadiumName: 'Wembley Stadium (Londres)',
    cupPhase: 'Grande Final',
    groupName: 'EFL Trophy · Grande Final em Wembley',
  });

  return fixtures;
}

// ==========================================
// GERADOR UNIFICADO DE TODAS AS COPAS EUROPEIAS
// ==========================================

const CUP_TO_EUROPEAN_LEAGUE: Record<EuropeanCupId, EuropeanLeagueId> = {
  eng_efl_trophy: 'eng_league_one',
  esp_copa_del_rey: 'esp_laliga',
  esp_supercopa: 'esp_laliga',
  ger_dfb_pokal: 'ger_bundesliga',
  ger_supercup: 'ger_bundesliga',
  fra_coupe_de_france: 'fra_ligue1',
  fra_trophee_champions: 'fra_ligue1',
  ita_coppa_italia: 'ita_serie_a',
  ita_supercoppa: 'ita_serie_a',
  por_taca_portugal: 'por_primeira',
  por_taca_liga: 'por_primeira',
  por_supertaca: 'por_primeira',
  ned_knvb_beker: 'ned_eredivisie',
  ned_johan_cruyff: 'ned_eredivisie',
  bel_croky_cup: 'bel_pro_league',
  bel_supercup: 'bel_pro_league',
  tur_turkiye_kupasi: 'tur_super_lig',
  tur_super_kupa: 'tur_super_lig',
  gre_kypello_elladas: 'gre_super_league',
  nor_nm_cup: 'nor_eliteserien',
  den_dbu_pokalen: 'den_superliga',
  sui_schweizer_cup: 'sui_super_league',
  swe_svenska_cupen: 'swe_allsvenskan',
  sco_scottish_cup: 'sco_premiership',
  ukr_cup: 'ukr_premier',
  ukr_supercup: 'ukr_premier',
  cze_mol_cup: 'cze_chance_liga',
  cze_supercup: 'cze_chance_liga',
  aut_ofb_cup: 'aut_bundesliga',
  aut_supercup: 'aut_bundesliga',
  pol_puchar_polski: 'pol_ekstraklasa',
  pol_supercup: 'pol_ekstraklasa',
  srb_kup_srbije: 'srb_superliga',
  srb_supercup: 'srb_superliga',
  eu_sp1_cup: 'eu_special_1',
  eu_sp2_cup: 'eu_special_2',
};

function getLeagueBlockedDates(
  leagueId: EuropeanLeagueId,
  clubs: Club[],
  seasonYear: number,
  fixturesEurope?: Partial<Record<EuropeanLeagueId, Fixture[]>>
): Set<string> {
  const blocked = getSeasonFifaBlockedDatesSet(seasonYear, 'europe');
  for (const d of getUefaBlockedDatesSet(seasonYear)) blocked.add(d);

  const existing = fixturesEurope?.[leagueId];
  if (existing && existing.length > 0) {
    for (const f of existing) {
      if (f.date) blocked.add(f.date);
    }
  } else {
    const clubCount = getClubsForEuropeanLeague(clubs, leagueId).length || 18;
    const totalRounds = Math.max(22, (clubCount - 1) * 2);
    for (const slot of getEuropeanLeagueScheduleDates(leagueId, totalRounds, seasonYear)) {
      blocked.add(slot.date);
    }
  }
  return blocked;
}

export function resolveEuropeanCupsMapConflicts(
  rawMap: Record<EuropeanCupId, Fixture[]>,
  clubs: Club[],
  seasonYear: number = 2026,
  fixturesEurope?: Partial<Record<EuropeanLeagueId, Fixture[]>>
): Record<EuropeanCupId, Fixture[]> {
  const nextYear = seasonYear + 1;
  const minDate = `${seasonYear}-07-20`;
  const maxDate = `${nextYear}-06-06`;

  // Group cups by their domestic league so Supercup dates block Main Cup dates in the same country
  const cupsByLeague = new Map<EuropeanLeagueId, EuropeanCupId[]>();
  const order: EuropeanCupId[] = [
    // Supercups first, then main domestic cups
    'eng_efl_trophy',
    'esp_supercopa', 'esp_copa_del_rey',
    'ger_supercup', 'ger_dfb_pokal',
    'fra_trophee_champions', 'fra_coupe_de_france',
    'ita_supercoppa', 'ita_coppa_italia',
    'por_supertaca', 'por_taca_liga', 'por_taca_portugal',
    'ned_johan_cruyff', 'ned_knvb_beker',
    'bel_supercup', 'bel_croky_cup',
    'tur_super_kupa', 'tur_turkiye_kupasi',
    'gre_kypello_elladas',
    'nor_nm_cup',
    'den_dbu_pokalen',
    'sui_schweizer_cup',
    'swe_svenska_cupen',
    'sco_scottish_cup',
    'ukr_supercup', 'ukr_cup',
    'cze_supercup', 'cze_mol_cup',
    'aut_supercup', 'aut_ofb_cup',
    'pol_supercup', 'pol_puchar_polski',
    'srb_supercup', 'srb_kup_srbije',
    'eu_sp1_cup',
    'eu_sp2_cup',
  ];

  for (const cupId of order) {
    const lid = CUP_TO_EUROPEAN_LEAGUE[cupId];
    if (!cupsByLeague.has(lid)) cupsByLeague.set(lid, []);
    cupsByLeague.get(lid)!.push(cupId);
  }

  const resolved: Record<EuropeanCupId, Fixture[]> = { ...rawMap };
  for (const [lid, cupIds] of cupsByLeague.entries()) {
    const blocked = getLeagueBlockedDates(lid, clubs, seasonYear, fixturesEurope);
    for (const cupId of cupIds) {
      // Copas com calendário oficial fixo definido por regulamento (Espanha, Itália, França, Alemanha e Portugal)
      if (
        cupId === 'esp_copa_del_rey' ||
        cupId === 'esp_supercopa' ||
        cupId === 'ita_coppa_italia' ||
        cupId === 'ita_supercoppa' ||
        cupId === 'fra_coupe_de_france' ||
        cupId === 'fra_trophee_champions' ||
        cupId === 'ger_dfb_pokal' ||
        cupId === 'ger_supercup' ||
        cupId === 'por_taca_portugal' ||
        cupId === 'por_taca_liga'
      ) {
        const fixedCup = resolved[cupId] || [];
        resolved[cupId] = fixedCup;
        for (const f of fixedCup) {
          if (f.date) blocked.add(f.date);
        }
        continue;
      }
      const resolvedCup = resolveCupScheduleConflicts(
        resolved[cupId] || [],
        blocked,
        minDate,
        maxDate
      );
      resolved[cupId] = resolvedCup;
      for (const f of resolvedCup) {
        if (f.date) blocked.add(f.date);
      }
    }
  }
  return resolved;
}

export function generateAllEuropeanCupsFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  options?: {
    fixturesEurope?: Partial<Record<EuropeanLeagueId, Fixture[]>>;
  }
): Record<EuropeanCupId, Fixture[]> {
  const rawMap: Record<EuropeanCupId, Fixture[]> = {
    eng_efl_trophy: generateEflTrophyFixtures(clubs, seasonYear),
    esp_copa_del_rey: generateCopaDelReyFixtures(clubs, seasonYear),
    esp_supercopa: generateSpanishSupercupFixtures(clubs, seasonYear),
    ger_dfb_pokal: generateDfbPokalFixtures(clubs, seasonYear),
    ger_supercup: generateGermanSupercupFixtures(clubs, seasonYear),
    fra_coupe_de_france: generateCoupeDeFranceFixtures(clubs, seasonYear),
    fra_trophee_champions: generateFrenchSupercupFixtures(clubs, seasonYear),
    ita_coppa_italia: generateCoppaItaliaFixtures(clubs, seasonYear),
    ita_supercoppa: generateItalianSupercupFixtures(clubs, seasonYear),
    por_taca_portugal: generateTacaDePortugalFixtures(clubs, seasonYear),
    por_taca_liga: generateTacaDaLigaPortugalFixtures(clubs, seasonYear),
    por_supertaca: generatePortugueseSupercupFixtures(clubs, seasonYear),
    ned_knvb_beker: generateKnvbBekerFixtures(clubs, seasonYear),
    ned_johan_cruyff: generateDutchSupercupFixtures(clubs, seasonYear),
    bel_croky_cup: generateCrokyCupFixtures(clubs, seasonYear),
    bel_supercup: generateBelgianSupercupFixtures(clubs, seasonYear),
    tur_turkiye_kupasi: generateTurkiyeKupasiFixtures(clubs, seasonYear),
    tur_super_kupa: generateTurkishSupercupFixtures(clubs, seasonYear),
    gre_kypello_elladas: generateKypelloElladasFixtures(clubs, seasonYear),
    nor_nm_cup: generateNmCupFixtures(clubs, seasonYear),
    den_dbu_pokalen: generateDbuPokalenFixtures(clubs, seasonYear),
    sui_schweizer_cup: generateSchweizerCupFixtures(clubs, seasonYear),
    swe_svenska_cupen: generateSvenskaCupenFixtures(clubs, seasonYear),
    sco_scottish_cup: generateScottishCupFixtures(clubs, seasonYear),
    ukr_cup: generateUkrainianCupFixtures(clubs, seasonYear),
    ukr_supercup: generateUkrainianSupercupFixtures(clubs, seasonYear),
    cze_mol_cup: generateCzechMolCupFixtures(clubs, seasonYear),
    cze_supercup: generateCzechSupercupFixtures(clubs, seasonYear),
    aut_ofb_cup: generateAustrianOfbCupFixtures(clubs, seasonYear),
    aut_supercup: generateAustrianSupercupFixtures(clubs, seasonYear),
    pol_puchar_polski: generatePolishCupFixtures(clubs, seasonYear),
    pol_supercup: generatePolishSupercupFixtures(clubs, seasonYear),
    srb_kup_srbije: generateSerbianCupFixtures(clubs, seasonYear),
    srb_supercup: generateSerbianSupercupFixtures(clubs, seasonYear),
    eu_sp1_cup: generateSpecial1CupFixtures(clubs, seasonYear),
    eu_sp2_cup: generateSpecial2CupFixtures(clubs, seasonYear),
  };

  return resolveEuropeanCupsMapConflicts(rawMap, clubs, seasonYear, options?.fixturesEurope);
}

// ==========================================
// SINCRONIZADOR DINÂMICO DE CHAVES DE MATA-MATA
// ==========================================

export function syncEuropeanCupsKnockoutBrackets(params: {
  fixturesEuropeanCups?: Partial<Record<EuropeanCupId, Fixture[]>>;
  clubs?: Club[];
}): Partial<Record<EuropeanCupId, Fixture[]>> {
  const result: Partial<Record<EuropeanCupId, Fixture[]>> = {
    ...(params.fixturesEuropeanCups || {}),
  };
  const clubsMap = new Map((params.clubs || []).map((c) => [c.id, c]));
  const getFix = (list: Fixture[], id: string) => list.find((f) => f.id === id);

  // Helper para atualizar estádio da casa quando o mandante for definido
  const updateStadiumIfKnown = (fixtures: Fixture[], fixId: string, homeId?: string | null) => {
    if (!homeId || !clubsMap.has(homeId)) return fixtures;
    const stadium = getClubStadiumName(clubsMap.get(homeId));
    return fixtures.map((f) =>
      f.id === fixId && (f.stadiumName || '').includes('definir')
        ? { ...f, stadiumName: stadium }
        : f
    );
  };

  // 1. ESPANHA - Supercopa
  if (result.esp_supercopa) {
    let superFix = [...result.esp_supercopa];
    const sf0W = resolveTieWinner(undefined, getFix(superFix, 'esp_super_sf0'));
    const sf1W = resolveTieWinner(undefined, getFix(superFix, 'esp_super_sf1'));
    if (sf0W || sf1W) {
      superFix = assignSingleLegSlots(superFix, 'esp_super_final', sf0W, sf1W);
    }
    result.esp_supercopa = superFix;
  }

  // 2. ESPANHA - Copa del Rey (suporta formato oficial 68 clubes ida e volta, legado 42 clubes e legado 20 clubes)
  if (result.esp_copa_del_rey) {
    let cdr = [...result.esp_copa_del_rey];
    const has68TwoLegFormat = cdr.some((f) => f.id === 'esp_cdr_p1_m0_ida');
    const has42ClubFormat = cdr.some((f) => f.id === 'esp_cdr_r0_m0');

    if (has68TwoLegFormat) {
      // Primeira Fase (24 confrontos ida e volta) -> Segunda Fase (12 confrontos ida e volta)
      for (let i = 0; i < 12; i++) {
        const w0 = resolveTieWinner(
          getFix(cdr, `esp_cdr_p1_m${i * 2}_ida`),
          getFix(cdr, `esp_cdr_p1_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(cdr, `esp_cdr_p1_m${i * 2 + 1}_ida`),
          getFix(cdr, `esp_cdr_p1_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          cdr = assignTwoLeggedSlots(cdr, `esp_cdr_p2_m${i}_ida`, `esp_cdr_p2_m${i}_volta`, w0, w1);
          cdr = updateStadiumIfKnown(cdr, `esp_cdr_p2_m${i}_ida`, w0);
          cdr = updateStadiumIfKnown(cdr, `esp_cdr_p2_m${i}_volta`, w1);
        }
      }
      // Segunda Fase (12 confrontos ida e volta) -> 1/16 de Final (12 vagas contra clubes da LaLiga)
      for (let i = 0; i < 12; i++) {
        const w = resolveTieWinner(
          getFix(cdr, `esp_cdr_p2_m${i}_ida`),
          getFix(cdr, `esp_cdr_p2_m${i}_volta`)
        );
        if (w) {
          cdr = assignTwoLeggedSlots(cdr, `esp_cdr_r32_m${i}_ida`, `esp_cdr_r32_m${i}_volta`, w, undefined);
          cdr = updateStadiumIfKnown(cdr, `esp_cdr_r32_m${i}_ida`, w);
        }
      }
      // 1/16 de Final (16 confrontos ida e volta) -> Oitavas de Final (8 confrontos ida e volta)
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(
          getFix(cdr, `esp_cdr_r32_m${i * 2}_ida`),
          getFix(cdr, `esp_cdr_r32_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(cdr, `esp_cdr_r32_m${i * 2 + 1}_ida`),
          getFix(cdr, `esp_cdr_r32_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          cdr = assignTwoLeggedSlots(cdr, `esp_cdr_r16_m${i}_ida`, `esp_cdr_r16_m${i}_volta`, w0, w1);
          cdr = updateStadiumIfKnown(cdr, `esp_cdr_r16_m${i}_ida`, w0);
          cdr = updateStadiumIfKnown(cdr, `esp_cdr_r16_m${i}_volta`, w1);
        }
      }
      // Oitavas de Final (8 confrontos ida e volta) -> Quartas de Final (4 confrontos ida e volta)
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(
          getFix(cdr, `esp_cdr_r16_m${i * 2}_ida`),
          getFix(cdr, `esp_cdr_r16_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(cdr, `esp_cdr_r16_m${i * 2 + 1}_ida`),
          getFix(cdr, `esp_cdr_r16_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          cdr = assignTwoLeggedSlots(cdr, `esp_cdr_qf_m${i}_ida`, `esp_cdr_qf_m${i}_volta`, w0, w1);
          cdr = updateStadiumIfKnown(cdr, `esp_cdr_qf_m${i}_ida`, w0);
          cdr = updateStadiumIfKnown(cdr, `esp_cdr_qf_m${i}_volta`, w1);
        }
      }
      // Quartas de Final (4 confrontos ida e volta) -> Semifinal (2 confrontos ida e volta)
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(
          getFix(cdr, `esp_cdr_qf_m${i * 2}_ida`),
          getFix(cdr, `esp_cdr_qf_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(cdr, `esp_cdr_qf_m${i * 2 + 1}_ida`),
          getFix(cdr, `esp_cdr_qf_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          cdr = assignTwoLeggedSlots(cdr, `esp_cdr_sf_m${i}_ida`, `esp_cdr_sf_m${i}_volta`, w0, w1);
          cdr = updateStadiumIfKnown(cdr, `esp_cdr_sf_m${i}_ida`, w0);
          cdr = updateStadiumIfKnown(cdr, `esp_cdr_sf_m${i}_volta`, w1);
        }
      }
      // Semifinal (ida e volta) -> Grande Final (jogo único)
      const sf0W = resolveTieWinner(getFix(cdr, 'esp_cdr_sf_m0_ida'), getFix(cdr, 'esp_cdr_sf_m0_volta'));
      const sf1W = resolveTieWinner(getFix(cdr, 'esp_cdr_sf_m1_ida'), getFix(cdr, 'esp_cdr_sf_m1_volta'));
      if (sf0W || sf1W) {
        cdr = assignSingleLegSlots(cdr, 'esp_cdr_final', sf0W, sf1W);
      }
    } else {
      if (has42ClubFormat) {
        // Legado 42 clubes: 1ª Fase Preliminar (10 jogos LaLiga 2) -> 2ª Fase (16-avos)
        for (let i = 0; i < 10; i++) {
          const w = resolveTieWinner(undefined, getFix(cdr, `esp_cdr_r0_m${i}`));
          if (w) {
            cdr = assignSingleLegSlots(cdr, `esp_cdr_r1_m${i}`, w, undefined);
            cdr = updateStadiumIfKnown(cdr, `esp_cdr_r1_m${i}`, w);
          }
        }
        // 2ª Fase (16 jogos) -> Oitavas de Final (8 jogos)
        for (let i = 0; i < 8; i++) {
          const w0 = resolveTieWinner(undefined, getFix(cdr, `esp_cdr_r1_m${i * 2}`));
          const w1 = resolveTieWinner(undefined, getFix(cdr, `esp_cdr_r1_m${i * 2 + 1}`));
          if (w0 || w1) {
            cdr = assignSingleLegSlots(cdr, `esp_cdr_r16_m${i}`, w0, w1);
            cdr = updateStadiumIfKnown(cdr, `esp_cdr_r16_m${i}`, w0);
          }
        }
      } else {
        // Legado 20 clubes: R1 -> R16 (4 vagas visitantes de esp_cdr_r16_m0..m3)
        for (let i = 0; i < 4; i++) {
          const w = resolveTieWinner(undefined, getFix(cdr, `esp_cdr_r1_m${i}`));
          if (w) cdr = assignSingleLegSlots(cdr, `esp_cdr_r16_m${i}`, undefined, w);
        }
      }
      // R16 -> QF (4 jogos)
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(undefined, getFix(cdr, `esp_cdr_r16_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(cdr, `esp_cdr_r16_m${i * 2 + 1}`));
        if (w0 || w1) {
          cdr = assignSingleLegSlots(cdr, `esp_cdr_qf_m${i}`, w0, w1);
          cdr = updateStadiumIfKnown(cdr, `esp_cdr_qf_m${i}`, w0);
        }
      }
      // QF -> SF (ida e volta)
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(undefined, getFix(cdr, `esp_cdr_qf_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(cdr, `esp_cdr_qf_m${i * 2 + 1}`));
        if (w0 || w1) {
          cdr = assignTwoLeggedSlots(cdr, `esp_cdr_sf_m${i}_ida`, `esp_cdr_sf_m${i}_volta`, w0, w1);
          cdr = updateStadiumIfKnown(cdr, `esp_cdr_sf_m${i}_ida`, w0);
          cdr = updateStadiumIfKnown(cdr, `esp_cdr_sf_m${i}_volta`, w1);
        }
      }
      // SF -> Final
      const sf0W = resolveTieWinner(getFix(cdr, 'esp_cdr_sf_m0_ida'), getFix(cdr, 'esp_cdr_sf_m0_volta'));
      const sf1W = resolveTieWinner(getFix(cdr, 'esp_cdr_sf_m1_ida'), getFix(cdr, 'esp_cdr_sf_m1_volta'));
      if (sf0W || sf1W) {
        cdr = assignSingleLegSlots(cdr, 'esp_cdr_final', sf0W, sf1W);
      }
    }
    result.esp_copa_del_rey = cdr;
  }

  // 3. ALEMANHA - DFB-Pokal (suporta formato 64 clubes ida e volta, legado 36 clubes e legado 18 clubes)
  if (result.ger_dfb_pokal) {
    let dfb = [...result.ger_dfb_pokal];
    const has64TwoLegFormat = dfb.some((f) => f.id === 'ger_dfb_p1_m0_ida');
    const has36ClubFormat = dfb.some((f) => f.id === 'ger_dfb_r0_m0');

    if (has64TwoLegFormat) {
      // Primeira Fase (32 confrontos ida e volta) -> Segunda Fase (16 confrontos ida e volta)
      // Regra oficial: Clubes da Bundesliga NÃO se enfrentam na Segunda Fase (somente a partir das Oitavas).
      // Assim que todos os 32 vencedores da 1ª Fase forem definidos, emparelha-se Bundesliga vs não-Bundesliga.
      const p1Winners: string[] = [];
      for (let i = 0; i < 32; i++) {
        const w = resolveTieWinner(
          getFix(dfb, `ger_dfb_p1_m${i}_ida`),
          getFix(dfb, `ger_dfb_p1_m${i}_volta`)
        );
        if (w) p1Winners.push(w);
      }

      const firstR32 = getFix(dfb, 'ger_dfb_r32_m0_ida');
      const r32NeedsDraw =
        !!firstR32 &&
        (firstR32.homeTeamId.startsWith('TBD_') || firstR32.awayTeamId.startsWith('TBD_'));

      if (p1Winners.length === 32 && r32NeedsDraw) {
        const b1Winners = p1Winners.filter(
          (id) => getClubEuropeanLeagueId(clubsMap.get(id)) === 'ger_bundesliga'
        );
        const nonB1Winners = p1Winners.filter(
          (id) => getClubEuropeanLeagueId(clubsMap.get(id)) !== 'ger_bundesliga'
        );

        const r32Pairs: Array<[string, string]> = [];
        const crossPairs = Math.min(b1Winners.length, nonB1Winners.length);
        // Clube de divisão inferior manda o jogo de Ida; clube da Bundesliga manda a Volta
        for (let k = 0; k < crossPairs; k++) {
          r32Pairs.push([nonB1Winners[k], b1Winners[k]]);
        }
        const remainingNonB1 = nonB1Winners.slice(crossPairs);
        for (let k = 0; k + 1 < remainingNonB1.length; k += 2) {
          r32Pairs.push([remainingNonB1[k], remainingNonB1[k + 1]]);
        }
        const remainingB1 = b1Winners.slice(crossPairs);
        for (let k = 0; k + 1 < remainingB1.length; k += 2) {
          r32Pairs.push([remainingB1[k], remainingB1[k + 1]]);
        }

        for (let i = 0; i < Math.min(16, r32Pairs.length); i++) {
          const [homeIda, awayIda] = r32Pairs[i];
          dfb = assignTwoLeggedSlots(dfb, `ger_dfb_r32_m${i}_ida`, `ger_dfb_r32_m${i}_volta`, homeIda, awayIda);
          dfb = updateStadiumIfKnown(dfb, `ger_dfb_r32_m${i}_ida`, homeIda);
          dfb = updateStadiumIfKnown(dfb, `ger_dfb_r32_m${i}_volta`, awayIda);
        }
      }

      // Segunda Fase (16 confrontos ida e volta) -> Oitavas de Final (8 confrontos ida e volta)
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(
          getFix(dfb, `ger_dfb_r32_m${i * 2}_ida`),
          getFix(dfb, `ger_dfb_r32_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(dfb, `ger_dfb_r32_m${i * 2 + 1}_ida`),
          getFix(dfb, `ger_dfb_r32_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          dfb = assignTwoLeggedSlots(dfb, `ger_dfb_r16_m${i}_ida`, `ger_dfb_r16_m${i}_volta`, w0, w1);
          dfb = updateStadiumIfKnown(dfb, `ger_dfb_r16_m${i}_ida`, w0);
          dfb = updateStadiumIfKnown(dfb, `ger_dfb_r16_m${i}_volta`, w1);
        }
      }

      // Oitavas de Final (8 confrontos ida e volta) -> Quartas de Final (4 confrontos ida e volta)
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(
          getFix(dfb, `ger_dfb_r16_m${i * 2}_ida`),
          getFix(dfb, `ger_dfb_r16_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(dfb, `ger_dfb_r16_m${i * 2 + 1}_ida`),
          getFix(dfb, `ger_dfb_r16_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          dfb = assignTwoLeggedSlots(dfb, `ger_dfb_qf_m${i}_ida`, `ger_dfb_qf_m${i}_volta`, w0, w1);
          dfb = updateStadiumIfKnown(dfb, `ger_dfb_qf_m${i}_ida`, w0);
          dfb = updateStadiumIfKnown(dfb, `ger_dfb_qf_m${i}_volta`, w1);
        }
      }

      // Quartas de Final (4 confrontos ida e volta) -> Semifinal (2 confrontos ida e volta)
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(
          getFix(dfb, `ger_dfb_qf_m${i * 2}_ida`),
          getFix(dfb, `ger_dfb_qf_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(dfb, `ger_dfb_qf_m${i * 2 + 1}_ida`),
          getFix(dfb, `ger_dfb_qf_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          dfb = assignTwoLeggedSlots(dfb, `ger_dfb_sf_m${i}_ida`, `ger_dfb_sf_m${i}_volta`, w0, w1);
          dfb = updateStadiumIfKnown(dfb, `ger_dfb_sf_m${i}_ida`, w0);
          dfb = updateStadiumIfKnown(dfb, `ger_dfb_sf_m${i}_volta`, w1);
        }
      }

      // Semifinal (2 confrontos ida e volta) -> Grande Final (Jogo Único em Berlim)
      const sf0W = resolveTieWinner(
        getFix(dfb, 'ger_dfb_sf_m0_ida'),
        getFix(dfb, 'ger_dfb_sf_m0_volta')
      );
      const sf1W = resolveTieWinner(
        getFix(dfb, 'ger_dfb_sf_m1_ida'),
        getFix(dfb, 'ger_dfb_sf_m1_volta')
      );
      if (sf0W || sf1W) {
        dfb = assignSingleLegSlots(dfb, 'ger_dfb_final', sf0W, sf1W);
      }
    } else {
      if (has36ClubFormat) {
        for (let i = 0; i < 4; i++) {
          const w = resolveTieWinner(undefined, getFix(dfb, `ger_dfb_r0_m${i}`));
          if (w) {
            dfb = assignSingleLegSlots(dfb, `ger_dfb_r1_m${i}`, w, undefined);
            dfb = updateStadiumIfKnown(dfb, `ger_dfb_r1_m${i}`, w);
          }
        }
        for (let i = 0; i < 8; i++) {
          const w0 = resolveTieWinner(undefined, getFix(dfb, `ger_dfb_r1_m${i * 2}`));
          const w1 = resolveTieWinner(undefined, getFix(dfb, `ger_dfb_r1_m${i * 2 + 1}`));
          if (w0 || w1) {
            dfb = assignSingleLegSlots(dfb, `ger_dfb_r16_m${i}`, w0, w1);
            dfb = updateStadiumIfKnown(dfb, `ger_dfb_r16_m${i}`, w0);
          }
        }
      } else {
        for (let i = 0; i < 2; i++) {
          const w = resolveTieWinner(undefined, getFix(dfb, `ger_dfb_r1_m${i}`));
          if (w) dfb = assignSingleLegSlots(dfb, `ger_dfb_r16_m${i}`, undefined, w);
        }
      }
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(undefined, getFix(dfb, `ger_dfb_r16_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(dfb, `ger_dfb_r16_m${i * 2 + 1}`));
        if (w0 || w1) {
          dfb = assignSingleLegSlots(dfb, `ger_dfb_qf_m${i}`, w0, w1);
          dfb = updateStadiumIfKnown(dfb, `ger_dfb_qf_m${i}`, w0);
        }
      }
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(undefined, getFix(dfb, `ger_dfb_qf_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(dfb, `ger_dfb_qf_m${i * 2 + 1}`));
        if (w0 || w1) {
          dfb = assignSingleLegSlots(dfb, `ger_dfb_sf_m${i}`, w0, w1);
          dfb = updateStadiumIfKnown(dfb, `ger_dfb_sf_m${i}`, w0);
        }
      }
      const sf0W = resolveTieWinner(undefined, getFix(dfb, 'ger_dfb_sf_m0'));
      const sf1W = resolveTieWinner(undefined, getFix(dfb, 'ger_dfb_sf_m1'));
      if (sf0W || sf1W) {
        dfb = assignSingleLegSlots(dfb, 'ger_dfb_final', sf0W, sf1W);
      }
    }
    result.ger_dfb_pokal = dfb;
  }

  // 4. FRANÇA - Coupe de France (suporta formato 56 clubes ida e volta, legado 36 clubes e legado 18 clubes)
  if (result.fra_coupe_de_france) {
    let cdf = [...result.fra_coupe_de_france];
    const has56TwoLegFormat = cdf.some((f) => f.id === 'fra_cdf_p1_m0_ida');
    const has36ClubFormat = cdf.some((f) => f.id === 'fra_cdf_r0_m0');

    if (has56TwoLegFormat) {
      // Primeira Fase (10 confrontos ida e volta) -> Segunda Fase (10 vagas contra clubes da Ligue 2)
      for (let i = 0; i < 10; i++) {
        const w = resolveTieWinner(
          getFix(cdf, `fra_cdf_p1_m${i}_ida`),
          getFix(cdf, `fra_cdf_p1_m${i}_volta`)
        );
        if (w) {
          cdf = assignTwoLeggedSlots(cdf, `fra_cdf_p2_m${i}_ida`, `fra_cdf_p2_m${i}_volta`, w, undefined);
          cdf = updateStadiumIfKnown(cdf, `fra_cdf_p2_m${i}_ida`, w);
        }
      }
      // Segunda Fase (14 confrontos ida e volta) -> Terceira Fase (14 vagas contra clubes da Ligue 1)
      for (let i = 0; i < 14; i++) {
        const w = resolveTieWinner(
          getFix(cdf, `fra_cdf_p2_m${i}_ida`),
          getFix(cdf, `fra_cdf_p2_m${i}_volta`)
        );
        if (w) {
          cdf = assignTwoLeggedSlots(cdf, `fra_cdf_r32_m${i}_ida`, `fra_cdf_r32_m${i}_volta`, w, undefined);
          cdf = updateStadiumIfKnown(cdf, `fra_cdf_r32_m${i}_ida`, w);
        }
      }
      // Terceira Fase (16 confrontos ida e volta) -> Oitavas de Final (8 confrontos ida e volta)
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(
          getFix(cdf, `fra_cdf_r32_m${i * 2}_ida`),
          getFix(cdf, `fra_cdf_r32_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(cdf, `fra_cdf_r32_m${i * 2 + 1}_ida`),
          getFix(cdf, `fra_cdf_r32_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          cdf = assignTwoLeggedSlots(cdf, `fra_cdf_r16_m${i}_ida`, `fra_cdf_r16_m${i}_volta`, w0, w1);
          cdf = updateStadiumIfKnown(cdf, `fra_cdf_r16_m${i}_ida`, w0);
          cdf = updateStadiumIfKnown(cdf, `fra_cdf_r16_m${i}_volta`, w1);
        }
      }
      // Oitavas de Final (8 confrontos ida e volta) -> Quartas de Final (4 confrontos ida e volta)
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(
          getFix(cdf, `fra_cdf_r16_m${i * 2}_ida`),
          getFix(cdf, `fra_cdf_r16_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(cdf, `fra_cdf_r16_m${i * 2 + 1}_ida`),
          getFix(cdf, `fra_cdf_r16_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          cdf = assignTwoLeggedSlots(cdf, `fra_cdf_qf_m${i}_ida`, `fra_cdf_qf_m${i}_volta`, w0, w1);
          cdf = updateStadiumIfKnown(cdf, `fra_cdf_qf_m${i}_ida`, w0);
          cdf = updateStadiumIfKnown(cdf, `fra_cdf_qf_m${i}_volta`, w1);
        }
      }
      // Quartas de Final (4 confrontos ida e volta) -> Semifinal (2 confrontos ida e volta)
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(
          getFix(cdf, `fra_cdf_qf_m${i * 2}_ida`),
          getFix(cdf, `fra_cdf_qf_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(cdf, `fra_cdf_qf_m${i * 2 + 1}_ida`),
          getFix(cdf, `fra_cdf_qf_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          cdf = assignTwoLeggedSlots(cdf, `fra_cdf_sf_m${i}_ida`, `fra_cdf_sf_m${i}_volta`, w0, w1);
          cdf = updateStadiumIfKnown(cdf, `fra_cdf_sf_m${i}_ida`, w0);
          cdf = updateStadiumIfKnown(cdf, `fra_cdf_sf_m${i}_volta`, w1);
        }
      }
      // Semifinal (ida e volta) -> Grande Final (jogo único)
      const sf0W = resolveTieWinner(getFix(cdf, 'fra_cdf_sf_m0_ida'), getFix(cdf, 'fra_cdf_sf_m0_volta'));
      const sf1W = resolveTieWinner(getFix(cdf, 'fra_cdf_sf_m1_ida'), getFix(cdf, 'fra_cdf_sf_m1_volta'));
      if (sf0W || sf1W) {
        cdf = assignSingleLegSlots(cdf, 'fra_cdf_final', sf0W, sf1W);
      }
    } else {
      if (has36ClubFormat) {
        for (let i = 0; i < 4; i++) {
          const w = resolveTieWinner(undefined, getFix(cdf, `fra_cdf_r0_m${i}`));
          if (w) {
            cdf = assignSingleLegSlots(cdf, `fra_cdf_r1_m${i}`, w, undefined);
            cdf = updateStadiumIfKnown(cdf, `fra_cdf_r1_m${i}`, w);
          }
        }
        for (let i = 0; i < 8; i++) {
          const w0 = resolveTieWinner(undefined, getFix(cdf, `fra_cdf_r1_m${i * 2}`));
          const w1 = resolveTieWinner(undefined, getFix(cdf, `fra_cdf_r1_m${i * 2 + 1}`));
          if (w0 || w1) {
            cdf = assignSingleLegSlots(cdf, `fra_cdf_r16_m${i}`, w0, w1);
            cdf = updateStadiumIfKnown(cdf, `fra_cdf_r16_m${i}`, w0);
          }
        }
      } else {
        for (let i = 0; i < 2; i++) {
          const w = resolveTieWinner(undefined, getFix(cdf, `fra_cdf_r1_m${i}`));
          if (w) cdf = assignSingleLegSlots(cdf, `fra_cdf_r16_m${i}`, undefined, w);
        }
      }
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(undefined, getFix(cdf, `fra_cdf_r16_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(cdf, `fra_cdf_r16_m${i * 2 + 1}`));
        if (w0 || w1) {
          cdf = assignSingleLegSlots(cdf, `fra_cdf_qf_m${i}`, w0, w1);
          cdf = updateStadiumIfKnown(cdf, `fra_cdf_qf_m${i}`, w0);
        }
      }
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(undefined, getFix(cdf, `fra_cdf_qf_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(cdf, `fra_cdf_qf_m${i * 2 + 1}`));
        if (w0 || w1) {
          cdf = assignSingleLegSlots(cdf, `fra_cdf_sf_m${i}`, w0, w1);
          cdf = updateStadiumIfKnown(cdf, `fra_cdf_sf_m${i}`, w0);
        }
      }
      const sf0W = resolveTieWinner(undefined, getFix(cdf, 'fra_cdf_sf_m0'));
      const sf1W = resolveTieWinner(undefined, getFix(cdf, 'fra_cdf_sf_m1'));
      if (sf0W || sf1W) {
        cdf = assignSingleLegSlots(cdf, 'fra_cdf_final', sf0W, sf1W);
      }
    }
    result.fra_coupe_de_france = cdf;
  }

  // 5. ITÁLIA - Supercoppa & Coppa Italia (suporta formato 44 clubes ida e volta, legado 40 clubes e legado 20 clubes)
  if (result.ita_supercoppa) {
    let superFix = [...result.ita_supercoppa];
    if (superFix.some((f) => f.id === 'ita_super_sf0')) {
      const sf0W = resolveTieWinner(undefined, getFix(superFix, 'ita_super_sf0'));
      const sf1W = resolveTieWinner(undefined, getFix(superFix, 'ita_super_sf1'));
      if (sf0W || sf1W) {
        superFix = assignSingleLegSlots(superFix, 'ita_super_final', sf0W, sf1W);
      }
    }
    result.ita_supercoppa = superFix;
  }

  if (result.ita_coppa_italia) {
    let ci = [...result.ita_coppa_italia];
    const has44TwoLegFormat = ci.some((f) => f.id === 'ita_ci_p1_m0_ida');
    const is40ClubFormat = ci.some((f) => f.id === 'ita_ci_r0_m0');

    if (has44TwoLegFormat) {
      // Primeira Fase (12 confrontos ida e volta) -> Segunda Fase (12 vagas contra clubes da Serie A)
      for (let i = 0; i < 12; i++) {
        const w = resolveTieWinner(
          getFix(ci, `ita_ci_p1_m${i}_ida`),
          getFix(ci, `ita_ci_p1_m${i}_volta`)
        );
        if (w) {
          ci = assignTwoLeggedSlots(ci, `ita_ci_r32_m${i}_ida`, `ita_ci_r32_m${i}_volta`, w, undefined);
          ci = updateStadiumIfKnown(ci, `ita_ci_r32_m${i}_ida`, w);
        }
      }
      // Segunda Fase (16 confrontos ida e volta) -> Oitavas de Final (8 confrontos ida e volta)
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(
          getFix(ci, `ita_ci_r32_m${i * 2}_ida`),
          getFix(ci, `ita_ci_r32_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(ci, `ita_ci_r32_m${i * 2 + 1}_ida`),
          getFix(ci, `ita_ci_r32_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          ci = assignTwoLeggedSlots(ci, `ita_ci_r16_m${i}_ida`, `ita_ci_r16_m${i}_volta`, w0, w1);
          ci = updateStadiumIfKnown(ci, `ita_ci_r16_m${i}_ida`, w0);
          ci = updateStadiumIfKnown(ci, `ita_ci_r16_m${i}_volta`, w1);
        }
      }
      // Oitavas de Final (8 confrontos ida e volta) -> Quartas de Final (4 confrontos ida e volta)
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(
          getFix(ci, `ita_ci_r16_m${i * 2}_ida`),
          getFix(ci, `ita_ci_r16_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(ci, `ita_ci_r16_m${i * 2 + 1}_ida`),
          getFix(ci, `ita_ci_r16_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          ci = assignTwoLeggedSlots(ci, `ita_ci_qf_m${i}_ida`, `ita_ci_qf_m${i}_volta`, w0, w1);
          ci = updateStadiumIfKnown(ci, `ita_ci_qf_m${i}_ida`, w0);
          ci = updateStadiumIfKnown(ci, `ita_ci_qf_m${i}_volta`, w1);
        }
      }
      // Quartas de Final (4 confrontos ida e volta) -> Semifinal (2 confrontos ida e volta)
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(
          getFix(ci, `ita_ci_qf_m${i * 2}_ida`),
          getFix(ci, `ita_ci_qf_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(ci, `ita_ci_qf_m${i * 2 + 1}_ida`),
          getFix(ci, `ita_ci_qf_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          ci = assignTwoLeggedSlots(ci, `ita_ci_sf_m${i}_ida`, `ita_ci_sf_m${i}_volta`, w0, w1);
          ci = updateStadiumIfKnown(ci, `ita_ci_sf_m${i}_ida`, w0);
          ci = updateStadiumIfKnown(ci, `ita_ci_sf_m${i}_volta`, w1);
        }
      }
      // Semifinal (ida e volta) -> Grande Final (jogo único)
      const sf0W = resolveTieWinner(getFix(ci, 'ita_ci_sf_m0_ida'), getFix(ci, 'ita_ci_sf_m0_volta'));
      const sf1W = resolveTieWinner(getFix(ci, 'ita_ci_sf_m1_ida'), getFix(ci, 'ita_ci_sf_m1_volta'));
      if (sf0W || sf1W) {
        ci = assignSingleLegSlots(ci, 'ita_ci_final', sf0W, sf1W);
      }
    } else {
      if (is40ClubFormat) {
        for (let i = 0; i < 8; i++) {
          const w = resolveTieWinner(undefined, getFix(ci, `ita_ci_r0_m${i}`));
          if (w) ci = assignSingleLegSlots(ci, `ita_ci_r1_m${i}`, undefined, w);
        }
        for (let i = 0; i < 8; i++) {
          const w0 = resolveTieWinner(undefined, getFix(ci, `ita_ci_r1_m${i * 2}`));
          const w1 = resolveTieWinner(undefined, getFix(ci, `ita_ci_r1_m${i * 2 + 1}`));
          if (w0 || w1) {
            ci = assignSingleLegSlots(ci, `ita_ci_r16_m${i}`, w0, w1);
            ci = updateStadiumIfKnown(ci, `ita_ci_r16_m${i}`, w0);
          }
        }
      } else {
        for (let i = 0; i < 4; i++) {
          const w = resolveTieWinner(undefined, getFix(ci, `ita_ci_r1_m${i}`));
          if (w) ci = assignSingleLegSlots(ci, `ita_ci_r16_m${i}`, undefined, w);
        }
      }
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(undefined, getFix(ci, `ita_ci_r16_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(ci, `ita_ci_r16_m${i * 2 + 1}`));
        if (w0 || w1) {
          ci = assignSingleLegSlots(ci, `ita_ci_qf_m${i}`, w0, w1);
          ci = updateStadiumIfKnown(ci, `ita_ci_qf_m${i}`, w0);
        }
      }
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(undefined, getFix(ci, `ita_ci_qf_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(ci, `ita_ci_qf_m${i * 2 + 1}`));
        if (w0 || w1) {
          ci = assignTwoLeggedSlots(ci, `ita_ci_sf_m${i}_ida`, `ita_ci_sf_m${i}_volta`, w0, w1);
          ci = updateStadiumIfKnown(ci, `ita_ci_sf_m${i}_ida`, w0);
          ci = updateStadiumIfKnown(ci, `ita_ci_sf_m${i}_volta`, w1);
        }
      }
      const sf0W = resolveTieWinner(getFix(ci, 'ita_ci_sf_m0_ida'), getFix(ci, 'ita_ci_sf_m0_volta'));
      const sf1W = resolveTieWinner(getFix(ci, 'ita_ci_sf_m1_ida'), getFix(ci, 'ita_ci_sf_m1_volta'));
      if (sf0W || sf1W) {
        ci = assignSingleLegSlots(ci, 'ita_ci_final', sf0W, sf1W);
      }
    }
    result.ita_coppa_italia = ci;
  }

  // 6. PORTUGAL - Taça de Portugal
  if (result.por_taca_portugal) {
    let tp = [...result.por_taca_portugal];
    const has32Format = tp.some((f) => f.id === 'por_tp_r1_m15');

    if (has32Format) {
      const tpTokens = new Map<string, string>();
      const applyTpTokens = (list: Fixture[]): Fixture[] => {
        if (tpTokens.size === 0) return list;
        let changed = false;
        const next = list.map((f) => {
          const nextHome = tpTokens.get(f.homeTeamId) ?? f.homeTeamId;
          const nextAway = tpTokens.get(f.awayTeamId) ?? f.awayTeamId;
          if (nextHome === f.homeTeamId && nextAway === f.awayTeamId) return f;
          changed = true;
          let nextStadium = f.stadiumName;
          if (
            nextHome !== f.homeTeamId &&
            clubsMap.has(nextHome) &&
            f.id !== 'por_tp_final' &&
            (f.stadiumName || '').includes('definir')
          ) {
            nextStadium = getClubStadiumName(clubsMap.get(nextHome));
          }
          return {
            ...f,
            homeTeamId: nextHome,
            awayTeamId: nextAway,
            stadiumName: nextStadium,
          };
        });
        return changed ? next : list;
      };

      // 1ª Fase (16) -> Oitavas (8)
      for (let i = 0; i < 16; i++) {
        const w = resolveTieWinner(undefined, getFix(tp, `por_tp_r1_m${i}`));
        if (w) tpTokens.set(`TBD_TP_R1_W${i}`, w);
      }
      tp = applyTpTokens(tp);

      // Oitavas (8) -> Quartas (4)
      for (let i = 0; i < 8; i++) {
        const w = resolveTieWinner(undefined, getFix(tp, `por_tp_r16_m${i}`));
        if (w) tpTokens.set(`TBD_TP_R16_W${i}`, w);
      }
      tp = applyTpTokens(tp);

      // Quartas (4) -> Semifinais (2)
      for (let i = 0; i < 4; i++) {
        const w = resolveTieWinner(undefined, getFix(tp, `por_tp_qf_m${i}`));
        if (w) tpTokens.set(`TBD_TP_QF_W${i}`, w);
      }
      tp = applyTpTokens(tp);

      // Semifinais (2) -> Final no Jamor (1)
      for (let i = 0; i < 2; i++) {
        const w = resolveTieWinner(undefined, getFix(tp, `por_tp_sf_m${i}`));
        if (w) tpTokens.set(`TBD_TP_SF_W${i}`, w);
      }
      tp = applyTpTokens(tp);
    } else {
      // Compatibilidade com saves antigos (18 clubes + Semifinal ida e volta)
      for (let i = 0; i < 2; i++) {
        const w = resolveTieWinner(undefined, getFix(tp, `por_tp_r1_m${i}`));
        if (w) tp = assignSingleLegSlots(tp, `por_tp_r16_m${i}`, undefined, w);
      }
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(undefined, getFix(tp, `por_tp_r16_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(tp, `por_tp_r16_m${i * 2 + 1}`));
        if (w0 || w1) {
          tp = assignSingleLegSlots(tp, `por_tp_qf_m${i}`, w0, w1);
          tp = updateStadiumIfKnown(tp, `por_tp_qf_m${i}`, w0);
        }
      }
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(undefined, getFix(tp, `por_tp_qf_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(tp, `por_tp_qf_m${i * 2 + 1}`));
        if (w0 || w1) {
          tp = assignTwoLeggedSlots(tp, `por_tp_sf_m${i}_ida`, `por_tp_sf_m${i}_volta`, w0, w1);
          tp = updateStadiumIfKnown(tp, `por_tp_sf_m${i}_ida`, w0);
          tp = updateStadiumIfKnown(tp, `por_tp_sf_m${i}_volta`, w1);
        }
      }
      const sf0W = resolveTieWinner(getFix(tp, 'por_tp_sf_m0_ida'), getFix(tp, 'por_tp_sf_m0_volta'));
      const sf1W = resolveTieWinner(getFix(tp, 'por_tp_sf_m1_ida'), getFix(tp, 'por_tp_sf_m1_volta'));
      if (sf0W || sf1W) {
        tp = assignSingleLegSlots(tp, 'por_tp_final', sf0W, sf1W);
      }
    }
    result.por_taca_portugal = tp;
  }

  // 6b. PORTUGAL - Taça da Liga de Portugal (Allianz Cup)
  if (result.por_taca_liga) {
    let tl = [...result.por_taca_liga];
    const tlTokens = new Map<string, string>();
    const applyTlTokens = (list: Fixture[]): Fixture[] => {
      if (tlTokens.size === 0) return list;
      let changed = false;
      const next = list.map((f) => {
        const nextHome = tlTokens.get(f.homeTeamId) ?? f.homeTeamId;
        const nextAway = tlTokens.get(f.awayTeamId) ?? f.awayTeamId;
        if (nextHome === f.homeTeamId && nextAway === f.awayTeamId) return f;
        changed = true;
        return {
          ...f,
          homeTeamId: nextHome,
          awayTeamId: nextAway,
        };
      });
      return changed ? next : list;
    };

    for (let i = 0; i < 4; i++) {
      const w = resolveTieWinner(undefined, getFix(tl, `por_tl_qf_m${i}`));
      if (w) tlTokens.set(`TBD_TL_QF_W${i}`, w);
    }
    tl = applyTlTokens(tl);

    for (let i = 0; i < 2; i++) {
      const w = resolveTieWinner(undefined, getFix(tl, `por_tl_sf_m${i}`));
      if (w) tlTokens.set(`TBD_TL_SF_W${i}`, w);
    }
    tl = applyTlTokens(tl);

    result.por_taca_liga = tl;
  }

  // 7. HOLANDA - KNVB Beker (32 clubes ida e volta + final única; com suporte ao formato legado 18 clubes)
  if (result.ned_knvb_beker) {
    let kb = [...result.ned_knvb_beker];
    const has32TwoLegFormat = kb.some((f) => f.id === 'ned_kb_r32_m0_ida');
    if (has32TwoLegFormat) {
      // 1ª Fase (16 confrontos ida e volta) -> Oitavas de Final (8 confrontos ida e volta)
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(
          getFix(kb, `ned_kb_r32_m${i * 2}_ida`),
          getFix(kb, `ned_kb_r32_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(kb, `ned_kb_r32_m${i * 2 + 1}_ida`),
          getFix(kb, `ned_kb_r32_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          kb = assignTwoLeggedSlots(kb, `ned_kb_r16_m${i}_ida`, `ned_kb_r16_m${i}_volta`, w0, w1);
          kb = updateStadiumIfKnown(kb, `ned_kb_r16_m${i}_ida`, w0);
          kb = updateStadiumIfKnown(kb, `ned_kb_r16_m${i}_volta`, w1);
        }
      }
      // Oitavas de Final (8 confrontos ida e volta) -> Quartas de Final (4 confrontos ida e volta)
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(
          getFix(kb, `ned_kb_r16_m${i * 2}_ida`),
          getFix(kb, `ned_kb_r16_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(kb, `ned_kb_r16_m${i * 2 + 1}_ida`),
          getFix(kb, `ned_kb_r16_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          kb = assignTwoLeggedSlots(kb, `ned_kb_qf_m${i}_ida`, `ned_kb_qf_m${i}_volta`, w0, w1);
          kb = updateStadiumIfKnown(kb, `ned_kb_qf_m${i}_ida`, w0);
          kb = updateStadiumIfKnown(kb, `ned_kb_qf_m${i}_volta`, w1);
        }
      }
      // Quartas de Final (4 confrontos ida e volta) -> Semifinal (2 confrontos ida e volta)
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(
          getFix(kb, `ned_kb_qf_m${i * 2}_ida`),
          getFix(kb, `ned_kb_qf_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(kb, `ned_kb_qf_m${i * 2 + 1}_ida`),
          getFix(kb, `ned_kb_qf_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          kb = assignTwoLeggedSlots(kb, `ned_kb_sf_m${i}_ida`, `ned_kb_sf_m${i}_volta`, w0, w1);
          kb = updateStadiumIfKnown(kb, `ned_kb_sf_m${i}_ida`, w0);
          kb = updateStadiumIfKnown(kb, `ned_kb_sf_m${i}_volta`, w1);
        }
      }
      // Semifinal (ida e volta) -> Grande Final (jogo único no De Kuip)
      const sf0W = resolveTieWinner(getFix(kb, 'ned_kb_sf_m0_ida'), getFix(kb, 'ned_kb_sf_m0_volta'));
      const sf1W = resolveTieWinner(getFix(kb, 'ned_kb_sf_m1_ida'), getFix(kb, 'ned_kb_sf_m1_volta'));
      if (sf0W || sf1W) {
        kb = assignSingleLegSlots(kb, 'ned_kb_final', sf0W, sf1W);
      }
    } else {
      for (let i = 0; i < 2; i++) {
        const w = resolveTieWinner(undefined, getFix(kb, `ned_kb_r1_m${i}`));
        if (w) kb = assignSingleLegSlots(kb, `ned_kb_r16_m${i}`, undefined, w);
      }
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(undefined, getFix(kb, `ned_kb_r16_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(kb, `ned_kb_r16_m${i * 2 + 1}`));
        if (w0 || w1) {
          kb = assignSingleLegSlots(kb, `ned_kb_qf_m${i}`, w0, w1);
          kb = updateStadiumIfKnown(kb, `ned_kb_qf_m${i}`, w0);
        }
      }
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(undefined, getFix(kb, `ned_kb_qf_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(kb, `ned_kb_qf_m${i * 2 + 1}`));
        if (w0 || w1) {
          kb = assignSingleLegSlots(kb, `ned_kb_sf_m${i}`, w0, w1);
          kb = updateStadiumIfKnown(kb, `ned_kb_sf_m${i}`, w0);
        }
      }
      const sf0W = resolveTieWinner(undefined, getFix(kb, 'ned_kb_sf_m0'));
      const sf1W = resolveTieWinner(undefined, getFix(kb, 'ned_kb_sf_m1'));
      if (sf0W || sf1W) {
        kb = assignSingleLegSlots(kb, 'ned_kb_final', sf0W, sf1W);
      }
    }
    result.ned_knvb_beker = kb;
  }

  // 8. BÉLGICA - Croky Cup (32 clubes ida e volta + final única; com suporte ao formato legado 18 clubes)
  if (result.bel_croky_cup) {
    let cc = [...result.bel_croky_cup];
    const has32TwoLegFormat = cc.some((f) => f.id === 'bel_cc_r32_m0_ida');
    if (has32TwoLegFormat) {
      // 1ª Fase (16 confrontos ida e volta) -> Oitavas de Final (8 confrontos ida e volta)
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(
          getFix(cc, `bel_cc_r32_m${i * 2}_ida`),
          getFix(cc, `bel_cc_r32_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(cc, `bel_cc_r32_m${i * 2 + 1}_ida`),
          getFix(cc, `bel_cc_r32_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          cc = assignTwoLeggedSlots(cc, `bel_cc_r16_m${i}_ida`, `bel_cc_r16_m${i}_volta`, w0, w1);
          cc = updateStadiumIfKnown(cc, `bel_cc_r16_m${i}_ida`, w0);
          cc = updateStadiumIfKnown(cc, `bel_cc_r16_m${i}_volta`, w1);
        }
      }
      // Oitavas de Final (8 confrontos ida e volta) -> Quartas de Final (4 confrontos ida e volta)
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(
          getFix(cc, `bel_cc_r16_m${i * 2}_ida`),
          getFix(cc, `bel_cc_r16_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(cc, `bel_cc_r16_m${i * 2 + 1}_ida`),
          getFix(cc, `bel_cc_r16_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          cc = assignTwoLeggedSlots(cc, `bel_cc_qf_m${i}_ida`, `bel_cc_qf_m${i}_volta`, w0, w1);
          cc = updateStadiumIfKnown(cc, `bel_cc_qf_m${i}_ida`, w0);
          cc = updateStadiumIfKnown(cc, `bel_cc_qf_m${i}_volta`, w1);
        }
      }
      // Quartas de Final (4 confrontos ida e volta) -> Semifinal (2 confrontos ida e volta)
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(
          getFix(cc, `bel_cc_qf_m${i * 2}_ida`),
          getFix(cc, `bel_cc_qf_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(cc, `bel_cc_qf_m${i * 2 + 1}_ida`),
          getFix(cc, `bel_cc_qf_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          cc = assignTwoLeggedSlots(cc, `bel_cc_sf_m${i}_ida`, `bel_cc_sf_m${i}_volta`, w0, w1);
          cc = updateStadiumIfKnown(cc, `bel_cc_sf_m${i}_ida`, w0);
          cc = updateStadiumIfKnown(cc, `bel_cc_sf_m${i}_volta`, w1);
        }
      }
      // Semifinal (ida e volta) -> Grande Final (jogo único em Bruxelas)
      const sf0W = resolveTieWinner(getFix(cc, 'bel_cc_sf_m0_ida'), getFix(cc, 'bel_cc_sf_m0_volta'));
      const sf1W = resolveTieWinner(getFix(cc, 'bel_cc_sf_m1_ida'), getFix(cc, 'bel_cc_sf_m1_volta'));
      if (sf0W || sf1W) {
        cc = assignSingleLegSlots(cc, 'bel_cc_final', sf0W, sf1W);
      }
    } else {
      for (let i = 0; i < 2; i++) {
        const w = resolveTieWinner(undefined, getFix(cc, `bel_cc_r1_m${i}`));
        if (w) cc = assignSingleLegSlots(cc, `bel_cc_r16_m${i}`, undefined, w);
      }
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(undefined, getFix(cc, `bel_cc_r16_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(cc, `bel_cc_r16_m${i * 2 + 1}`));
        if (w0 || w1) {
          cc = assignSingleLegSlots(cc, `bel_cc_qf_m${i}`, w0, w1);
          cc = updateStadiumIfKnown(cc, `bel_cc_qf_m${i}`, w0);
        }
      }
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(undefined, getFix(cc, `bel_cc_qf_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(cc, `bel_cc_qf_m${i * 2 + 1}`));
        if (w0 || w1) {
          cc = assignTwoLeggedSlots(cc, `bel_cc_sf_m${i}_ida`, `bel_cc_sf_m${i}_volta`, w0, w1);
          cc = updateStadiumIfKnown(cc, `bel_cc_sf_m${i}_ida`, w0);
          cc = updateStadiumIfKnown(cc, `bel_cc_sf_m${i}_volta`, w1);
        }
      }
      const sf0W = resolveTieWinner(getFix(cc, 'bel_cc_sf_m0_ida'), getFix(cc, 'bel_cc_sf_m0_volta'));
      const sf1W = resolveTieWinner(getFix(cc, 'bel_cc_sf_m1_ida'), getFix(cc, 'bel_cc_sf_m1_volta'));
      if (sf0W || sf1W) {
        cc = assignSingleLegSlots(cc, 'bel_cc_final', sf0W, sf1W);
      }
    }
    result.bel_croky_cup = cc;
  }

  // 8B. UCRÂNIA - Copa da Ucrânia (32 clubes ida e volta + final única em Kiev)
  if (result.ukr_cup) {
    let uc = [...result.ukr_cup];
    for (let i = 0; i < 8; i++) {
      const w0 = resolveTieWinner(
        getFix(uc, `ukr_cup_r32_m${i * 2}_ida`),
        getFix(uc, `ukr_cup_r32_m${i * 2}_volta`)
      );
      const w1 = resolveTieWinner(
        getFix(uc, `ukr_cup_r32_m${i * 2 + 1}_ida`),
        getFix(uc, `ukr_cup_r32_m${i * 2 + 1}_volta`)
      );
      if (w0 || w1) {
        uc = assignTwoLeggedSlots(uc, `ukr_cup_r16_m${i}_ida`, `ukr_cup_r16_m${i}_volta`, w0, w1);
        uc = updateStadiumIfKnown(uc, `ukr_cup_r16_m${i}_ida`, w0);
        uc = updateStadiumIfKnown(uc, `ukr_cup_r16_m${i}_volta`, w1);
      }
    }
    for (let i = 0; i < 4; i++) {
      const w0 = resolveTieWinner(
        getFix(uc, `ukr_cup_r16_m${i * 2}_ida`),
        getFix(uc, `ukr_cup_r16_m${i * 2}_volta`)
      );
      const w1 = resolveTieWinner(
        getFix(uc, `ukr_cup_r16_m${i * 2 + 1}_ida`),
        getFix(uc, `ukr_cup_r16_m${i * 2 + 1}_volta`)
      );
      if (w0 || w1) {
        uc = assignTwoLeggedSlots(uc, `ukr_cup_qf_m${i}_ida`, `ukr_cup_qf_m${i}_volta`, w0, w1);
        uc = updateStadiumIfKnown(uc, `ukr_cup_qf_m${i}_ida`, w0);
        uc = updateStadiumIfKnown(uc, `ukr_cup_qf_m${i}_volta`, w1);
      }
    }
    for (let i = 0; i < 2; i++) {
      const w0 = resolveTieWinner(
        getFix(uc, `ukr_cup_qf_m${i * 2}_ida`),
        getFix(uc, `ukr_cup_qf_m${i * 2}_volta`)
      );
      const w1 = resolveTieWinner(
        getFix(uc, `ukr_cup_qf_m${i * 2 + 1}_ida`),
        getFix(uc, `ukr_cup_qf_m${i * 2 + 1}_volta`)
      );
      if (w0 || w1) {
        uc = assignTwoLeggedSlots(uc, `ukr_cup_sf_m${i}_ida`, `ukr_cup_sf_m${i}_volta`, w0, w1);
        uc = updateStadiumIfKnown(uc, `ukr_cup_sf_m${i}_ida`, w0);
        uc = updateStadiumIfKnown(uc, `ukr_cup_sf_m${i}_volta`, w1);
      }
    }
    const sf0W = resolveTieWinner(getFix(uc, 'ukr_cup_sf_m0_ida'), getFix(uc, 'ukr_cup_sf_m0_volta'));
    const sf1W = resolveTieWinner(getFix(uc, 'ukr_cup_sf_m1_ida'), getFix(uc, 'ukr_cup_sf_m1_volta'));
    if (sf0W || sf1W) {
      uc = assignSingleLegSlots(uc, 'ukr_cup_final', sf0W, sf1W);
    }
    result.ukr_cup = uc;
  }

  // 8C. REPÚBLICA TCHECA - Copa da República Tcheca (32 clubes ida e volta + final única em Praga)
  if (result.cze_mol_cup) {
    let cc = [...result.cze_mol_cup];
    for (let i = 0; i < 8; i++) {
      const w0 = resolveTieWinner(
        getFix(cc, `cze_cup_r32_m${i * 2}_ida`),
        getFix(cc, `cze_cup_r32_m${i * 2}_volta`)
      );
      const w1 = resolveTieWinner(
        getFix(cc, `cze_cup_r32_m${i * 2 + 1}_ida`),
        getFix(cc, `cze_cup_r32_m${i * 2 + 1}_volta`)
      );
      if (w0 || w1) {
        cc = assignTwoLeggedSlots(cc, `cze_cup_r16_m${i}_ida`, `cze_cup_r16_m${i}_volta`, w0, w1);
        cc = updateStadiumIfKnown(cc, `cze_cup_r16_m${i}_ida`, w0);
        cc = updateStadiumIfKnown(cc, `cze_cup_r16_m${i}_volta`, w1);
      }
    }
    for (let i = 0; i < 4; i++) {
      const w0 = resolveTieWinner(
        getFix(cc, `cze_cup_r16_m${i * 2}_ida`),
        getFix(cc, `cze_cup_r16_m${i * 2}_volta`)
      );
      const w1 = resolveTieWinner(
        getFix(cc, `cze_cup_r16_m${i * 2 + 1}_ida`),
        getFix(cc, `cze_cup_r16_m${i * 2 + 1}_volta`)
      );
      if (w0 || w1) {
        cc = assignTwoLeggedSlots(cc, `cze_cup_qf_m${i}_ida`, `cze_cup_qf_m${i}_volta`, w0, w1);
        cc = updateStadiumIfKnown(cc, `cze_cup_qf_m${i}_ida`, w0);
        cc = updateStadiumIfKnown(cc, `cze_cup_qf_m${i}_volta`, w1);
      }
    }
    for (let i = 0; i < 2; i++) {
      const w0 = resolveTieWinner(
        getFix(cc, `cze_cup_qf_m${i * 2}_ida`),
        getFix(cc, `cze_cup_qf_m${i * 2}_volta`)
      );
      const w1 = resolveTieWinner(
        getFix(cc, `cze_cup_qf_m${i * 2 + 1}_ida`),
        getFix(cc, `cze_cup_qf_m${i * 2 + 1}_volta`)
      );
      if (w0 || w1) {
        cc = assignTwoLeggedSlots(cc, `cze_cup_sf_m${i}_ida`, `cze_cup_sf_m${i}_volta`, w0, w1);
        cc = updateStadiumIfKnown(cc, `cze_cup_sf_m${i}_ida`, w0);
        cc = updateStadiumIfKnown(cc, `cze_cup_sf_m${i}_volta`, w1);
      }
    }
    const sf0W = resolveTieWinner(getFix(cc, 'cze_cup_sf_m0_ida'), getFix(cc, 'cze_cup_sf_m0_volta'));
    const sf1W = resolveTieWinner(getFix(cc, 'cze_cup_sf_m1_ida'), getFix(cc, 'cze_cup_sf_m1_volta'));
    if (sf0W || sf1W) {
      cc = assignSingleLegSlots(cc, 'cze_cup_final', sf0W, sf1W);
    }
    result.cze_mol_cup = cc;
  }

  // 8D. ÁUSTRIA - Copa da Áustria (28 clubes: 16 da 2ª div. -> 8 -> 4 + 12 da Bundesliga nas Oitavas)
  if (result.aut_ofb_cup) {
    let ac = [...result.aut_ofb_cup];
    // 1ª Fase Preliminar (8 jogos únicos) -> 2ª Fase Preliminar (4 jogos únicos)
    for (let i = 0; i < 4; i++) {
      const w0 = resolveTieWinner(undefined, getFix(ac, `aut_cup_p1_m${i * 2}`));
      const w1 = resolveTieWinner(undefined, getFix(ac, `aut_cup_p1_m${i * 2 + 1}`));
      if (w0 || w1) {
        ac = assignSingleLegSlots(ac, `aut_cup_p2_m${i}`, w0, w1);
        ac = updateStadiumIfKnown(ac, `aut_cup_p2_m${i}`, w0);
      }
    }
    // 2ª Fase Preliminar (4 jogos únicos) -> Oitavas de Final (substitui TBD_AUT_P2_W{i} nos confrontos 0..3)
    for (let i = 0; i < 4; i++) {
      const w = resolveTieWinner(undefined, getFix(ac, `aut_cup_p2_m${i}`));
      if (w) {
        const idaFix = getFix(ac, `aut_cup_r16_m${i}_ida`);
        const voltaFix = getFix(ac, `aut_cup_r16_m${i}_volta`);
        if (idaFix && idaFix.homeTeamId.startsWith('TBD_AUT_P2_W')) {
          ac = assignTwoLeggedSlots(ac, `aut_cup_r16_m${i}_ida`, `aut_cup_r16_m${i}_volta`, w, idaFix.awayTeamId);
          ac = updateStadiumIfKnown(ac, `aut_cup_r16_m${i}_ida`, w);
        } else if (voltaFix && voltaFix.awayTeamId.startsWith('TBD_AUT_P2_W')) {
          ac = assignTwoLeggedSlots(ac, `aut_cup_r16_m${i}_ida`, `aut_cup_r16_m${i}_volta`, w, voltaFix.homeTeamId);
          ac = updateStadiumIfKnown(ac, `aut_cup_r16_m${i}_ida`, w);
        }
      }
    }
    // Oitavas de Final (8 confrontos ida e volta) -> Quartas de Final (4 confrontos ida e volta)
    for (let i = 0; i < 4; i++) {
      const w0 = resolveTieWinner(
        getFix(ac, `aut_cup_r16_m${i * 2}_ida`),
        getFix(ac, `aut_cup_r16_m${i * 2}_volta`)
      );
      const w1 = resolveTieWinner(
        getFix(ac, `aut_cup_r16_m${i * 2 + 1}_ida`),
        getFix(ac, `aut_cup_r16_m${i * 2 + 1}_volta`)
      );
      if (w0 || w1) {
        ac = assignTwoLeggedSlots(ac, `aut_cup_qf_m${i}_ida`, `aut_cup_qf_m${i}_volta`, w0, w1);
        ac = updateStadiumIfKnown(ac, `aut_cup_qf_m${i}_ida`, w0);
        ac = updateStadiumIfKnown(ac, `aut_cup_qf_m${i}_volta`, w1);
      }
    }
    // Quartas de Final (4 confrontos ida e volta) -> Semifinal (2 confrontos ida e volta)
    for (let i = 0; i < 2; i++) {
      const w0 = resolveTieWinner(
        getFix(ac, `aut_cup_qf_m${i * 2}_ida`),
        getFix(ac, `aut_cup_qf_m${i * 2}_volta`)
      );
      const w1 = resolveTieWinner(
        getFix(ac, `aut_cup_qf_m${i * 2 + 1}_ida`),
        getFix(ac, `aut_cup_qf_m${i * 2 + 1}_volta`)
      );
      if (w0 || w1) {
        ac = assignTwoLeggedSlots(ac, `aut_cup_sf_m${i}_ida`, `aut_cup_sf_m${i}_volta`, w0, w1);
        ac = updateStadiumIfKnown(ac, `aut_cup_sf_m${i}_ida`, w0);
        ac = updateStadiumIfKnown(ac, `aut_cup_sf_m${i}_volta`, w1);
      }
    }
    const sf0W = resolveTieWinner(getFix(ac, 'aut_cup_sf_m0_ida'), getFix(ac, 'aut_cup_sf_m0_volta'));
    const sf1W = resolveTieWinner(getFix(ac, 'aut_cup_sf_m1_ida'), getFix(ac, 'aut_cup_sf_m1_volta'));
    if (sf0W || sf1W) {
      ac = assignSingleLegSlots(ac, 'aut_cup_final', sf0W, sf1W);
    }
    result.aut_ofb_cup = ac;
  }

  // 8E. POLÔNIA - Copa da Polônia (32 clubes ida e volta + final única em Varsóvia)
  if (result.pol_puchar_polski) {
    let pc = [...result.pol_puchar_polski];
    for (let i = 0; i < 8; i++) {
      const w0 = resolveTieWinner(
        getFix(pc, `pol_cup_r32_m${i * 2}_ida`),
        getFix(pc, `pol_cup_r32_m${i * 2}_volta`)
      );
      const w1 = resolveTieWinner(
        getFix(pc, `pol_cup_r32_m${i * 2 + 1}_ida`),
        getFix(pc, `pol_cup_r32_m${i * 2 + 1}_volta`)
      );
      if (w0 || w1) {
        pc = assignTwoLeggedSlots(pc, `pol_cup_r16_m${i}_ida`, `pol_cup_r16_m${i}_volta`, w0, w1);
        pc = updateStadiumIfKnown(pc, `pol_cup_r16_m${i}_ida`, w0);
        pc = updateStadiumIfKnown(pc, `pol_cup_r16_m${i}_volta`, w1);
      }
    }
    for (let i = 0; i < 4; i++) {
      const w0 = resolveTieWinner(
        getFix(pc, `pol_cup_r16_m${i * 2}_ida`),
        getFix(pc, `pol_cup_r16_m${i * 2}_volta`)
      );
      const w1 = resolveTieWinner(
        getFix(pc, `pol_cup_r16_m${i * 2 + 1}_ida`),
        getFix(pc, `pol_cup_r16_m${i * 2 + 1}_volta`)
      );
      if (w0 || w1) {
        pc = assignTwoLeggedSlots(pc, `pol_cup_qf_m${i}_ida`, `pol_cup_qf_m${i}_volta`, w0, w1);
        pc = updateStadiumIfKnown(pc, `pol_cup_qf_m${i}_ida`, w0);
        pc = updateStadiumIfKnown(pc, `pol_cup_qf_m${i}_volta`, w1);
      }
    }
    for (let i = 0; i < 2; i++) {
      const w0 = resolveTieWinner(
        getFix(pc, `pol_cup_qf_m${i * 2}_ida`),
        getFix(pc, `pol_cup_qf_m${i * 2}_volta`)
      );
      const w1 = resolveTieWinner(
        getFix(pc, `pol_cup_qf_m${i * 2 + 1}_ida`),
        getFix(pc, `pol_cup_qf_m${i * 2 + 1}_volta`)
      );
      if (w0 || w1) {
        pc = assignTwoLeggedSlots(pc, `pol_cup_sf_m${i}_ida`, `pol_cup_sf_m${i}_volta`, w0, w1);
        pc = updateStadiumIfKnown(pc, `pol_cup_sf_m${i}_ida`, w0);
        pc = updateStadiumIfKnown(pc, `pol_cup_sf_m${i}_volta`, w1);
      }
    }
    const sf0W = resolveTieWinner(getFix(pc, 'pol_cup_sf_m0_ida'), getFix(pc, 'pol_cup_sf_m0_volta'));
    const sf1W = resolveTieWinner(getFix(pc, 'pol_cup_sf_m1_ida'), getFix(pc, 'pol_cup_sf_m1_volta'));
    if (sf0W || sf1W) {
      pc = assignSingleLegSlots(pc, 'pol_cup_final', sf0W, sf1W);
    }
    result.pol_puchar_polski = pc;
  }

  // 8F. SÉRVIA - Copa da Sérvia (32 clubes ida e volta + final única em Belgrado)
  if (result.srb_kup_srbije) {
    let sc = [...result.srb_kup_srbije];
    for (let i = 0; i < 8; i++) {
      const w0 = resolveTieWinner(
        getFix(sc, `srb_cup_r32_m${i * 2}_ida`),
        getFix(sc, `srb_cup_r32_m${i * 2}_volta`)
      );
      const w1 = resolveTieWinner(
        getFix(sc, `srb_cup_r32_m${i * 2 + 1}_ida`),
        getFix(sc, `srb_cup_r32_m${i * 2 + 1}_volta`)
      );
      if (w0 || w1) {
        sc = assignTwoLeggedSlots(sc, `srb_cup_r16_m${i}_ida`, `srb_cup_r16_m${i}_volta`, w0, w1);
        sc = updateStadiumIfKnown(sc, `srb_cup_r16_m${i}_ida`, w0);
        sc = updateStadiumIfKnown(sc, `srb_cup_r16_m${i}_volta`, w1);
      }
    }
    for (let i = 0; i < 4; i++) {
      const w0 = resolveTieWinner(
        getFix(sc, `srb_cup_r16_m${i * 2}_ida`),
        getFix(sc, `srb_cup_r16_m${i * 2}_volta`)
      );
      const w1 = resolveTieWinner(
        getFix(sc, `srb_cup_r16_m${i * 2 + 1}_ida`),
        getFix(sc, `srb_cup_r16_m${i * 2 + 1}_volta`)
      );
      if (w0 || w1) {
        sc = assignTwoLeggedSlots(sc, `srb_cup_qf_m${i}_ida`, `srb_cup_qf_m${i}_volta`, w0, w1);
        sc = updateStadiumIfKnown(sc, `srb_cup_qf_m${i}_ida`, w0);
        sc = updateStadiumIfKnown(sc, `srb_cup_qf_m${i}_volta`, w1);
      }
    }
    for (let i = 0; i < 2; i++) {
      const w0 = resolveTieWinner(
        getFix(sc, `srb_cup_qf_m${i * 2}_ida`),
        getFix(sc, `srb_cup_qf_m${i * 2}_volta`)
      );
      const w1 = resolveTieWinner(
        getFix(sc, `srb_cup_qf_m${i * 2 + 1}_ida`),
        getFix(sc, `srb_cup_qf_m${i * 2 + 1}_volta`)
      );
      if (w0 || w1) {
        sc = assignTwoLeggedSlots(sc, `srb_cup_sf_m${i}_ida`, `srb_cup_sf_m${i}_volta`, w0, w1);
        sc = updateStadiumIfKnown(sc, `srb_cup_sf_m${i}_ida`, w0);
        sc = updateStadiumIfKnown(sc, `srb_cup_sf_m${i}_volta`, w1);
      }
    }
    const sf0W = resolveTieWinner(getFix(sc, 'srb_cup_sf_m0_ida'), getFix(sc, 'srb_cup_sf_m0_volta'));
    const sf1W = resolveTieWinner(getFix(sc, 'srb_cup_sf_m1_ida'), getFix(sc, 'srb_cup_sf_m1_volta'));
    if (sf0W || sf1W) {
      sc = assignSingleLegSlots(sc, 'srb_cup_final', sf0W, sf1W);
    }
    result.srb_kup_srbije = sc;
  }

  // 9. TURQUIA - Türkiye Kupası (32 clubes ida e volta + final única; com suporte ao formato legado 16 clubes)
  if (result.tur_turkiye_kupasi) {
    let tk = [...result.tur_turkiye_kupasi];
    const has32TwoLegFormat = tk.some((f) => f.id === 'tur_tk_r32_m0_ida');
    if (has32TwoLegFormat) {
      // 1ª Fase (16 confrontos ida e volta) -> Oitavas de Final (8 confrontos ida e volta)
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(
          getFix(tk, `tur_tk_r32_m${i * 2}_ida`),
          getFix(tk, `tur_tk_r32_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(tk, `tur_tk_r32_m${i * 2 + 1}_ida`),
          getFix(tk, `tur_tk_r32_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          tk = assignTwoLeggedSlots(tk, `tur_tk_r16_m${i}_ida`, `tur_tk_r16_m${i}_volta`, w0, w1);
          tk = updateStadiumIfKnown(tk, `tur_tk_r16_m${i}_ida`, w0);
          tk = updateStadiumIfKnown(tk, `tur_tk_r16_m${i}_volta`, w1);
        }
      }
      // Oitavas de Final (8 confrontos ida e volta) -> Quartas de Final (4 confrontos ida e volta)
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(
          getFix(tk, `tur_tk_r16_m${i * 2}_ida`),
          getFix(tk, `tur_tk_r16_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(tk, `tur_tk_r16_m${i * 2 + 1}_ida`),
          getFix(tk, `tur_tk_r16_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          tk = assignTwoLeggedSlots(tk, `tur_tk_qf_m${i}_ida`, `tur_tk_qf_m${i}_volta`, w0, w1);
          tk = updateStadiumIfKnown(tk, `tur_tk_qf_m${i}_ida`, w0);
          tk = updateStadiumIfKnown(tk, `tur_tk_qf_m${i}_volta`, w1);
        }
      }
      // Quartas de Final (4 confrontos ida e volta) -> Semifinal (2 confrontos ida e volta)
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(
          getFix(tk, `tur_tk_qf_m${i * 2}_ida`),
          getFix(tk, `tur_tk_qf_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(tk, `tur_tk_qf_m${i * 2 + 1}_ida`),
          getFix(tk, `tur_tk_qf_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          tk = assignTwoLeggedSlots(tk, `tur_tk_sf_m${i}_ida`, `tur_tk_sf_m${i}_volta`, w0, w1);
          tk = updateStadiumIfKnown(tk, `tur_tk_sf_m${i}_ida`, w0);
          tk = updateStadiumIfKnown(tk, `tur_tk_sf_m${i}_volta`, w1);
        }
      }
      // Semifinal (ida e volta) -> Grande Final (jogo único em Istambul)
      const sf0W = resolveTieWinner(getFix(tk, 'tur_tk_sf_m0_ida'), getFix(tk, 'tur_tk_sf_m0_volta'));
      const sf1W = resolveTieWinner(getFix(tk, 'tur_tk_sf_m1_ida'), getFix(tk, 'tur_tk_sf_m1_volta'));
      if (sf0W || sf1W) {
        tk = assignSingleLegSlots(tk, 'tur_tk_final', sf0W, sf1W);
      }
    } else {
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(undefined, getFix(tk, `tur_tk_r16_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(tk, `tur_tk_r16_m${i * 2 + 1}`));
        if (w0 || w1) {
          tk = assignSingleLegSlots(tk, `tur_tk_qf_m${i}`, w0, w1);
          tk = updateStadiumIfKnown(tk, `tur_tk_qf_m${i}`, w0);
        }
      }
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(undefined, getFix(tk, `tur_tk_qf_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(tk, `tur_tk_qf_m${i * 2 + 1}`));
        if (w0 || w1) {
          tk = assignTwoLeggedSlots(tk, `tur_tk_sf_m${i}_ida`, `tur_tk_sf_m${i}_volta`, w0, w1);
          tk = updateStadiumIfKnown(tk, `tur_tk_sf_m${i}_ida`, w0);
          tk = updateStadiumIfKnown(tk, `tur_tk_sf_m${i}_volta`, w1);
        }
      }
      const sf0W = resolveTieWinner(getFix(tk, 'tur_tk_sf_m0_ida'), getFix(tk, 'tur_tk_sf_m0_volta'));
      const sf1W = resolveTieWinner(getFix(tk, 'tur_tk_sf_m1_ida'), getFix(tk, 'tur_tk_sf_m1_volta'));
      if (sf0W || sf1W) {
        tk = assignSingleLegSlots(tk, 'tur_tk_final', sf0W, sf1W);
      }
    }
    result.tur_turkiye_kupasi = tk;
  }

  // 10. GRÉCIA - Kypello Elladas (16 clubes · Mata-mata Ida e Volta em todas as fases, incluindo Final em 2 jogos)
  if (result.gre_kypello_elladas) {
    let ke = [...result.gre_kypello_elladas];
    const has16AllTwoLegFormat = ke.some((f) => f.id === 'gre_ke_r16_m0_ida');
    if (has16AllTwoLegFormat) {
      // Oitavas (Ida e Volta) -> Quartas (Ida e Volta)
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(
          getFix(ke, `gre_ke_r16_m${i * 2}_ida`),
          getFix(ke, `gre_ke_r16_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(ke, `gre_ke_r16_m${i * 2 + 1}_ida`),
          getFix(ke, `gre_ke_r16_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          ke = assignTwoLeggedSlots(ke, `gre_ke_qf_m${i}_ida`, `gre_ke_qf_m${i}_volta`, w0, w1);
          ke = updateStadiumIfKnown(ke, `gre_ke_qf_m${i}_ida`, w0);
          ke = updateStadiumIfKnown(ke, `gre_ke_qf_m${i}_volta`, w1);
        }
      }
      // Quartas (Ida e Volta) -> Semifinais (Ida e Volta)
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(
          getFix(ke, `gre_ke_qf_m${i * 2}_ida`),
          getFix(ke, `gre_ke_qf_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(ke, `gre_ke_qf_m${i * 2 + 1}_ida`),
          getFix(ke, `gre_ke_qf_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          ke = assignTwoLeggedSlots(ke, `gre_ke_sf_m${i}_ida`, `gre_ke_sf_m${i}_volta`, w0, w1);
          ke = updateStadiumIfKnown(ke, `gre_ke_sf_m${i}_ida`, w0);
          ke = updateStadiumIfKnown(ke, `gre_ke_sf_m${i}_volta`, w1);
        }
      }
      // Semifinais (Ida e Volta) -> Grande Final (Ida e Volta)
      const sf0W = resolveTieWinner(getFix(ke, 'gre_ke_sf_m0_ida'), getFix(ke, 'gre_ke_sf_m0_volta'));
      const sf1W = resolveTieWinner(getFix(ke, 'gre_ke_sf_m1_ida'), getFix(ke, 'gre_ke_sf_m1_volta'));
      if (sf0W || sf1W) {
        ke = assignTwoLeggedSlots(ke, 'gre_ke_final_ida', 'gre_ke_final_volta', sf0W, sf1W);
        ke = updateStadiumIfKnown(ke, 'gre_ke_final_ida', sf0W);
        ke = updateStadiumIfKnown(ke, 'gre_ke_final_volta', sf1W);
      }
    } else {
      // Compatibilidade com saves legados (14 clubes com final única)
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(undefined, getFix(ke, `gre_ke_r1_m${i}`));
        const w1 = resolveTieWinner(undefined, getFix(ke, `gre_ke_r1_m${i + 2}`));
        if (i >= 2 && (w0 || w1)) {
          ke = assignSingleLegSlots(ke, `gre_ke_qf_m${i}`, w0, w1);
        } else if (i < 2 && w0) {
          ke = assignSingleLegSlots(ke, `gre_ke_qf_m${i}`, undefined, w0);
        }
      }
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(undefined, getFix(ke, `gre_ke_qf_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(ke, `gre_ke_qf_m${i * 2 + 1}`));
        if (w0 || w1) {
          ke = assignTwoLeggedSlots(ke, `gre_ke_sf_m${i}_ida`, `gre_ke_sf_m${i}_volta`, w0, w1);
        }
      }
      const sf0W = resolveTieWinner(getFix(ke, 'gre_ke_sf_m0_ida'), getFix(ke, 'gre_ke_sf_m0_volta'));
      const sf1W = resolveTieWinner(getFix(ke, 'gre_ke_sf_m1_ida'), getFix(ke, 'gre_ke_sf_m1_volta'));
      if (sf0W || sf1W) {
        ke = assignSingleLegSlots(ke, 'gre_ke_final', sf0W, sf1W);
      }
    }
    result.gre_kypello_elladas = ke;
  }

  // 11. NORUEGA - NM Cup (32 clubes · Mata-mata Ida e Volta em todas as fases, incluindo Final em 2 jogos)
  if (result.nor_nm_cup) {
    let nor = [...result.nor_nm_cup];
    const has32AllTwoLegFormat = nor.some((f) => f.id === 'nor_nm_r32_m0_ida');
    if (has32AllTwoLegFormat) {
      // 1ª Fase (Ida e Volta) -> Oitavas (Ida e Volta)
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(
          getFix(nor, `nor_nm_r32_m${i * 2}_ida`),
          getFix(nor, `nor_nm_r32_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(nor, `nor_nm_r32_m${i * 2 + 1}_ida`),
          getFix(nor, `nor_nm_r32_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          nor = assignTwoLeggedSlots(nor, `nor_nm_r16_m${i}_ida`, `nor_nm_r16_m${i}_volta`, w0, w1);
          nor = updateStadiumIfKnown(nor, `nor_nm_r16_m${i}_ida`, w0);
          nor = updateStadiumIfKnown(nor, `nor_nm_r16_m${i}_volta`, w1);
        }
      }
      // Oitavas (Ida e Volta) -> Quartas (Ida e Volta)
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(
          getFix(nor, `nor_nm_r16_m${i * 2}_ida`),
          getFix(nor, `nor_nm_r16_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(nor, `nor_nm_r16_m${i * 2 + 1}_ida`),
          getFix(nor, `nor_nm_r16_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          nor = assignTwoLeggedSlots(nor, `nor_nm_qf_m${i}_ida`, `nor_nm_qf_m${i}_volta`, w0, w1);
          nor = updateStadiumIfKnown(nor, `nor_nm_qf_m${i}_ida`, w0);
          nor = updateStadiumIfKnown(nor, `nor_nm_qf_m${i}_volta`, w1);
        }
      }
      // Quartas (Ida e Volta) -> Semifinais (Ida e Volta)
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(
          getFix(nor, `nor_nm_qf_m${i * 2}_ida`),
          getFix(nor, `nor_nm_qf_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(nor, `nor_nm_qf_m${i * 2 + 1}_ida`),
          getFix(nor, `nor_nm_qf_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          nor = assignTwoLeggedSlots(nor, `nor_nm_sf_m${i}_ida`, `nor_nm_sf_m${i}_volta`, w0, w1);
          nor = updateStadiumIfKnown(nor, `nor_nm_sf_m${i}_ida`, w0);
          nor = updateStadiumIfKnown(nor, `nor_nm_sf_m${i}_volta`, w1);
        }
      }
      // Semifinais (Ida e Volta) -> Grande Final (Ida e Volta)
      const sf0W = resolveTieWinner(getFix(nor, 'nor_nm_sf_m0_ida'), getFix(nor, 'nor_nm_sf_m0_volta'));
      const sf1W = resolveTieWinner(getFix(nor, 'nor_nm_sf_m1_ida'), getFix(nor, 'nor_nm_sf_m1_volta'));
      if (sf0W || sf1W) {
        nor = assignTwoLeggedSlots(nor, 'nor_nm_final_ida', 'nor_nm_final_volta', sf0W, sf1W);
        nor = updateStadiumIfKnown(nor, 'nor_nm_final_ida', sf0W);
        nor = updateStadiumIfKnown(nor, 'nor_nm_final_volta', sf1W);
      }
    } else {
      // Compatibilidade com saves legados (16 clubes jogo único)
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(undefined, getFix(nor, `nor_nm_r16_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(nor, `nor_nm_r16_m${i * 2 + 1}`));
        if (w0 || w1) {
          nor = assignSingleLegSlots(nor, `nor_nm_qf_m${i}`, w0, w1);
          nor = updateStadiumIfKnown(nor, `nor_nm_qf_m${i}`, w0);
        }
      }
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(undefined, getFix(nor, `nor_nm_qf_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(nor, `nor_nm_qf_m${i * 2 + 1}`));
        if (w0 || w1) {
          nor = assignSingleLegSlots(nor, `nor_nm_sf_m${i}`, w0, w1);
          nor = updateStadiumIfKnown(nor, `nor_nm_sf_m${i}`, w0);
        }
      }
      const sf0W = resolveTieWinner(undefined, getFix(nor, 'nor_nm_sf_m0'));
      const sf1W = resolveTieWinner(undefined, getFix(nor, 'nor_nm_sf_m1'));
      if (sf0W || sf1W) {
        nor = assignSingleLegSlots(nor, 'nor_nm_final', sf0W, sf1W);
      }
    }
    result.nor_nm_cup = nor;
  }

  // 12. DINAMARCA - DBU Pokalen (24 clubes · 4 Grupos de 6 -> Top 4 às Oitavas · Mata-mata Ida e Volta incl. Final)
  if (result.den_dbu_pokalen) {
    let dp = [...result.den_dbu_pokalen];
    const has24GroupFormat = dp.some((f) => f.id === 'den_dp_r16_m0_ida');
    if (has24GroupFormat) {
      // Fase de Grupos (4 grupos de 6 · 5 rodadas = 15 jogos/grupo) -> Top 4 de cada grupo às Oitavas (Ida e Volta)
      const groupStandings = computeEuropeanCupGroupStandings(dp);
      const getCompletedGroupTop4 = (groupLabel: string): string[] | null => {
        const gMatches = dp.filter(
          (f) => f.cupPhase === 'Fase de Grupos' && f.groupName === groupLabel
        );
        if (gMatches.length === 0 || !gMatches.every((f) => f.played)) return null;
        return groupStandings
          .filter((s) => s.group === groupLabel)
          .slice(0, 4)
          .map((s) => s.teamId);
      };

      const topA = getCompletedGroupTop4('Grupo A');
      const topB = getCompletedGroupTop4('Grupo B');
      const topC = getCompletedGroupTop4('Grupo C');
      const topD = getCompletedGroupTop4('Grupo D');

      // Cruzamento oficial sem reencontro imediato do mesmo grupo (melhor campanha decide a Volta em casa)
      const r16Pairings: Array<[string | undefined, string | undefined]> = [
        [topB?.[3], topA?.[0]], // 4º B (Ida) x 1º A (Volta)
        [topC?.[2], topD?.[1]], // 3º C (Ida) x 2º D (Volta)
        [topD?.[3], topC?.[0]], // 4º D (Ida) x 1º C (Volta)
        [topA?.[2], topB?.[1]], // 3º A (Ida) x 2º B (Volta)
        [topA?.[3], topB?.[0]], // 4º A (Ida) x 1º B (Volta)
        [topD?.[2], topC?.[1]], // 3º D (Ida) x 2º C (Volta)
        [topC?.[3], topD?.[0]], // 4º C (Ida) x 1º D (Volta)
        [topB?.[2], topA?.[1]], // 3º B (Ida) x 2º A (Volta)
      ];
      r16Pairings.forEach(([homeIda, homeVolta], i) => {
        if (homeIda || homeVolta) {
          dp = assignTwoLeggedSlots(dp, `den_dp_r16_m${i}_ida`, `den_dp_r16_m${i}_volta`, homeIda, homeVolta);
          dp = updateStadiumIfKnown(dp, `den_dp_r16_m${i}_ida`, homeIda);
          dp = updateStadiumIfKnown(dp, `den_dp_r16_m${i}_volta`, homeVolta);
        }
      });

      // Oitavas (Ida e Volta) -> Quartas (Ida e Volta)
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(
          getFix(dp, `den_dp_r16_m${i * 2}_ida`),
          getFix(dp, `den_dp_r16_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(dp, `den_dp_r16_m${i * 2 + 1}_ida`),
          getFix(dp, `den_dp_r16_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          dp = assignTwoLeggedSlots(dp, `den_dp_qf_m${i}_ida`, `den_dp_qf_m${i}_volta`, w0, w1);
          dp = updateStadiumIfKnown(dp, `den_dp_qf_m${i}_ida`, w0);
          dp = updateStadiumIfKnown(dp, `den_dp_qf_m${i}_volta`, w1);
        }
      }

      // Quartas (Ida e Volta) -> Semifinais (Ida e Volta)
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(
          getFix(dp, `den_dp_qf_m${i * 2}_ida`),
          getFix(dp, `den_dp_qf_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(dp, `den_dp_qf_m${i * 2 + 1}_ida`),
          getFix(dp, `den_dp_qf_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          dp = assignTwoLeggedSlots(dp, `den_dp_sf_m${i}_ida`, `den_dp_sf_m${i}_volta`, w0, w1);
          dp = updateStadiumIfKnown(dp, `den_dp_sf_m${i}_ida`, w0);
          dp = updateStadiumIfKnown(dp, `den_dp_sf_m${i}_volta`, w1);
        }
      }

      // Semifinais (Ida e Volta) -> Grande Final (Ida e Volta)
      const sf0W = resolveTieWinner(getFix(dp, 'den_dp_sf_m0_ida'), getFix(dp, 'den_dp_sf_m0_volta'));
      const sf1W = resolveTieWinner(getFix(dp, 'den_dp_sf_m1_ida'), getFix(dp, 'den_dp_sf_m1_volta'));
      if (sf0W || sf1W) {
        dp = assignTwoLeggedSlots(dp, 'den_dp_final_ida', 'den_dp_final_volta', sf0W, sf1W);
        dp = updateStadiumIfKnown(dp, 'den_dp_final_ida', sf0W);
        dp = updateStadiumIfKnown(dp, 'den_dp_final_volta', sf1W);
      }
    } else {
      // Compatibilidade com saves legados (12 clubes com final única)
      for (let i = 0; i < 4; i++) {
        const w = resolveTieWinner(undefined, getFix(dp, `den_dp_r1_m${i}`));
        if (w) dp = assignSingleLegSlots(dp, `den_dp_qf_m${i}`, undefined, w);
      }
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(undefined, getFix(dp, `den_dp_qf_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(dp, `den_dp_qf_m${i * 2 + 1}`));
        if (w0 || w1) {
          dp = assignTwoLeggedSlots(dp, `den_dp_sf_m${i}_ida`, `den_dp_sf_m${i}_volta`, w0, w1);
        }
      }
      const sf0W = resolveTieWinner(getFix(dp, 'den_dp_sf_m0_ida'), getFix(dp, 'den_dp_sf_m0_volta'));
      const sf1W = resolveTieWinner(getFix(dp, 'den_dp_sf_m1_ida'), getFix(dp, 'den_dp_sf_m1_volta'));
      if (sf0W || sf1W) {
        dp = assignSingleLegSlots(dp, 'den_dp_final', sf0W, sf1W);
      }
    }
    result.den_dbu_pokalen = dp;
  }

  // 13. SUÍÇA - Schweizer Cup (16 clubes · 4 Grupos de 4 Turno e Returno -> Top 2 às Quartas · Mata-mata Ida e Volta)
  if (result.sui_schweizer_cup) {
    let sc = [...result.sui_schweizer_cup];
    const has16GroupFormat = sc.some((f) => f.id === 'sui_sc_qf_m0_ida');
    if (has16GroupFormat) {
      // Fase de Grupos (4 grupos de 4 · 6 rodadas = 12 jogos/grupo) -> Top 2 de cada grupo às Quartas (Ida e Volta)
      const groupStandings = computeEuropeanCupGroupStandings(sc);
      const getCompletedGroupTop2 = (groupLabel: string): string[] | null => {
        const gMatches = sc.filter(
          (f) => f.cupPhase === 'Fase de Grupos' && f.groupName === groupLabel
        );
        if (gMatches.length === 0 || !gMatches.every((f) => f.played)) return null;
        return groupStandings
          .filter((s) => s.group === groupLabel)
          .slice(0, 2)
          .map((s) => s.teamId);
      };

      const topA = getCompletedGroupTop2('Grupo A');
      const topB = getCompletedGroupTop2('Grupo B');
      const topC = getCompletedGroupTop2('Grupo C');
      const topD = getCompletedGroupTop2('Grupo D');

      // Cruzamento oficial sem reencontro imediato do mesmo grupo (líder do grupo decide a Volta em casa)
      const qfPairings: Array<[string | undefined, string | undefined]> = [
        [topB?.[1], topA?.[0]], // 2º B (Ida) x 1º A (Volta)
        [topD?.[1], topC?.[0]], // 2º D (Ida) x 1º C (Volta)
        [topA?.[1], topB?.[0]], // 2º A (Ida) x 1º B (Volta)
        [topC?.[1], topD?.[0]], // 2º C (Ida) x 1º D (Volta)
      ];
      qfPairings.forEach(([homeIda, homeVolta], i) => {
        if (homeIda || homeVolta) {
          sc = assignTwoLeggedSlots(sc, `sui_sc_qf_m${i}_ida`, `sui_sc_qf_m${i}_volta`, homeIda, homeVolta);
          sc = updateStadiumIfKnown(sc, `sui_sc_qf_m${i}_ida`, homeIda);
          sc = updateStadiumIfKnown(sc, `sui_sc_qf_m${i}_volta`, homeVolta);
        }
      });

      // Quartas (Ida e Volta) -> Semifinais (Ida e Volta)
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(
          getFix(sc, `sui_sc_qf_m${i * 2}_ida`),
          getFix(sc, `sui_sc_qf_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(sc, `sui_sc_qf_m${i * 2 + 1}_ida`),
          getFix(sc, `sui_sc_qf_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          sc = assignTwoLeggedSlots(sc, `sui_sc_sf_m${i}_ida`, `sui_sc_sf_m${i}_volta`, w0, w1);
          sc = updateStadiumIfKnown(sc, `sui_sc_sf_m${i}_ida`, w0);
          sc = updateStadiumIfKnown(sc, `sui_sc_sf_m${i}_volta`, w1);
        }
      }

      // Semifinais (Ida e Volta) -> Grande Final (Ida e Volta)
      const sf0W = resolveTieWinner(getFix(sc, 'sui_sc_sf_m0_ida'), getFix(sc, 'sui_sc_sf_m0_volta'));
      const sf1W = resolveTieWinner(getFix(sc, 'sui_sc_sf_m1_ida'), getFix(sc, 'sui_sc_sf_m1_volta'));
      if (sf0W || sf1W) {
        sc = assignTwoLeggedSlots(sc, 'sui_sc_final_ida', 'sui_sc_final_volta', sf0W, sf1W);
        sc = updateStadiumIfKnown(sc, 'sui_sc_final_ida', sf0W);
        sc = updateStadiumIfKnown(sc, 'sui_sc_final_volta', sf1W);
      }
    } else {
      // Compatibilidade com saves legados (12 clubes jogo único)
      for (let i = 0; i < 4; i++) {
        const w = resolveTieWinner(undefined, getFix(sc, `sui_sc_r1_m${i}`));
        if (w) sc = assignSingleLegSlots(sc, `sui_sc_qf_m${i}`, undefined, w);
      }
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(undefined, getFix(sc, `sui_sc_qf_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(sc, `sui_sc_qf_m${i * 2 + 1}`));
        if (w0 || w1) {
          sc = assignSingleLegSlots(sc, `sui_sc_sf_m${i}`, w0, w1);
          sc = updateStadiumIfKnown(sc, `sui_sc_sf_m${i}`, w0);
        }
      }
      const sf0W = resolveTieWinner(undefined, getFix(sc, 'sui_sc_sf_m0'));
      const sf1W = resolveTieWinner(undefined, getFix(sc, 'sui_sc_sf_m1'));
      if (sf0W || sf1W) {
        sc = assignSingleLegSlots(sc, 'sui_sc_final', sf0W, sf1W);
      }
    }
    result.sui_schweizer_cup = sc;
  }

  // 14. SUÉCIA - Svenska Cupen (32 clubes · Mata-mata Ida e Volta em todas as fases, incluindo Final em 2 jogos)
  if (result.swe_svenska_cupen) {
    let swe = [...result.swe_svenska_cupen];
    const has32AllTwoLegFormat = swe.some((f) => f.id === 'swe_svc_r32_m0_ida');
    if (has32AllTwoLegFormat) {
      // 1ª Fase (Ida e Volta) -> Oitavas (Ida e Volta)
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(
          getFix(swe, `swe_svc_r32_m${i * 2}_ida`),
          getFix(swe, `swe_svc_r32_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(swe, `swe_svc_r32_m${i * 2 + 1}_ida`),
          getFix(swe, `swe_svc_r32_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          swe = assignTwoLeggedSlots(swe, `swe_svc_r16_m${i}_ida`, `swe_svc_r16_m${i}_volta`, w0, w1);
          swe = updateStadiumIfKnown(swe, `swe_svc_r16_m${i}_ida`, w0);
          swe = updateStadiumIfKnown(swe, `swe_svc_r16_m${i}_volta`, w1);
        }
      }
      // Oitavas (Ida e Volta) -> Quartas (Ida e Volta)
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(
          getFix(swe, `swe_svc_r16_m${i * 2}_ida`),
          getFix(swe, `swe_svc_r16_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(swe, `swe_svc_r16_m${i * 2 + 1}_ida`),
          getFix(swe, `swe_svc_r16_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          swe = assignTwoLeggedSlots(swe, `swe_svc_qf_m${i}_ida`, `swe_svc_qf_m${i}_volta`, w0, w1);
          swe = updateStadiumIfKnown(swe, `swe_svc_qf_m${i}_ida`, w0);
          swe = updateStadiumIfKnown(swe, `swe_svc_qf_m${i}_volta`, w1);
        }
      }
      // Quartas (Ida e Volta) -> Semifinais (Ida e Volta)
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(
          getFix(swe, `swe_svc_qf_m${i * 2}_ida`),
          getFix(swe, `swe_svc_qf_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(swe, `swe_svc_qf_m${i * 2 + 1}_ida`),
          getFix(swe, `swe_svc_qf_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          swe = assignTwoLeggedSlots(swe, `swe_svc_sf_m${i}_ida`, `swe_svc_sf_m${i}_volta`, w0, w1);
          swe = updateStadiumIfKnown(swe, `swe_svc_sf_m${i}_ida`, w0);
          swe = updateStadiumIfKnown(swe, `swe_svc_sf_m${i}_volta`, w1);
        }
      }
      // Semifinais (Ida e Volta) -> Grande Final (Ida e Volta)
      const sf0W = resolveTieWinner(getFix(swe, 'swe_svc_sf_m0_ida'), getFix(swe, 'swe_svc_sf_m0_volta'));
      const sf1W = resolveTieWinner(getFix(swe, 'swe_svc_sf_m1_ida'), getFix(swe, 'swe_svc_sf_m1_volta'));
      if (sf0W || sf1W) {
        swe = assignTwoLeggedSlots(swe, 'swe_svc_final_ida', 'swe_svc_final_volta', sf0W, sf1W);
        swe = updateStadiumIfKnown(swe, 'swe_svc_final_ida', sf0W);
        swe = updateStadiumIfKnown(swe, 'swe_svc_final_volta', sf1W);
      }
    } else {
      // Compatibilidade com saves legados (16 clubes jogo único)
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(undefined, getFix(swe, `swe_svc_r16_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(swe, `swe_svc_r16_m${i * 2 + 1}`));
        if (w0 || w1) {
          swe = assignSingleLegSlots(swe, `swe_svc_qf_m${i}`, w0, w1);
          swe = updateStadiumIfKnown(swe, `swe_svc_qf_m${i}`, w0);
        }
      }
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(undefined, getFix(swe, `swe_svc_qf_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(swe, `swe_svc_qf_m${i * 2 + 1}`));
        if (w0 || w1) {
          swe = assignSingleLegSlots(swe, `swe_svc_sf_m${i}`, w0, w1);
          swe = updateStadiumIfKnown(swe, `swe_svc_sf_m${i}`, w0);
        }
      }
      const sf0W = resolveTieWinner(undefined, getFix(swe, 'swe_svc_sf_m0'));
      const sf1W = resolveTieWinner(undefined, getFix(swe, 'swe_svc_sf_m1'));
      if (sf0W || sf1W) {
        swe = assignSingleLegSlots(swe, 'swe_svc_final', sf0W, sf1W);
      }
    }
    result.swe_svenska_cupen = swe;
  }

  // 15. ESCÓCIA - Scottish Cup (16 clubes · 4 Grupos de 4 Turno e Returno -> Top 2 às Quartas · Mata-mata Ida e Volta)
  if (result.sco_scottish_cup) {
    let sco = [...result.sco_scottish_cup];
    const has16GroupFormat = sco.some((f) => f.id === 'sco_sc_qf_m0_ida');
    if (has16GroupFormat) {
      // Fase de Grupos (4 grupos de 4 · 6 rodadas = 12 jogos/grupo) -> Top 2 de cada grupo às Quartas (Ida e Volta)
      const groupStandings = computeEuropeanCupGroupStandings(sco);
      const getCompletedGroupTop2 = (groupLabel: string): string[] | null => {
        const gMatches = sco.filter(
          (f) => f.cupPhase === 'Fase de Grupos' && f.groupName === groupLabel
        );
        if (gMatches.length === 0 || !gMatches.every((f) => f.played)) return null;
        return groupStandings
          .filter((s) => s.group === groupLabel)
          .slice(0, 2)
          .map((s) => s.teamId);
      };

      const topA = getCompletedGroupTop2('Grupo A');
      const topB = getCompletedGroupTop2('Grupo B');
      const topC = getCompletedGroupTop2('Grupo C');
      const topD = getCompletedGroupTop2('Grupo D');

      // Cruzamento oficial sem reencontro imediato do mesmo grupo (líder do grupo decide a Volta em casa)
      const qfPairings: Array<[string | undefined, string | undefined]> = [
        [topB?.[1], topA?.[0]], // 2º B (Ida) x 1º A (Volta)
        [topD?.[1], topC?.[0]], // 2º D (Ida) x 1º C (Volta)
        [topA?.[1], topB?.[0]], // 2º A (Ida) x 1º B (Volta)
        [topC?.[1], topD?.[0]], // 2º C (Ida) x 1º D (Volta)
      ];
      qfPairings.forEach(([homeIda, homeVolta], i) => {
        if (homeIda || homeVolta) {
          sco = assignTwoLeggedSlots(sco, `sco_sc_qf_m${i}_ida`, `sco_sc_qf_m${i}_volta`, homeIda, homeVolta);
          sco = updateStadiumIfKnown(sco, `sco_sc_qf_m${i}_ida`, homeIda);
          sco = updateStadiumIfKnown(sco, `sco_sc_qf_m${i}_volta`, homeVolta);
        }
      });

      // Quartas (Ida e Volta) -> Semifinais (Ida e Volta)
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(
          getFix(sco, `sco_sc_qf_m${i * 2}_ida`),
          getFix(sco, `sco_sc_qf_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(sco, `sco_sc_qf_m${i * 2 + 1}_ida`),
          getFix(sco, `sco_sc_qf_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          sco = assignTwoLeggedSlots(sco, `sco_sc_sf_m${i}_ida`, `sco_sc_sf_m${i}_volta`, w0, w1);
          sco = updateStadiumIfKnown(sco, `sco_sc_sf_m${i}_ida`, w0);
          sco = updateStadiumIfKnown(sco, `sco_sc_sf_m${i}_volta`, w1);
        }
      }

      // Semifinais (Ida e Volta) -> Grande Final (Ida e Volta)
      const sf0W = resolveTieWinner(getFix(sco, 'sco_sc_sf_m0_ida'), getFix(sco, 'sco_sc_sf_m0_volta'));
      const sf1W = resolveTieWinner(getFix(sco, 'sco_sc_sf_m1_ida'), getFix(sco, 'sco_sc_sf_m1_volta'));
      if (sf0W || sf1W) {
        sco = assignTwoLeggedSlots(sco, 'sco_sc_final_ida', 'sco_sc_final_volta', sf0W, sf1W);
        sco = updateStadiumIfKnown(sco, 'sco_sc_final_ida', sf0W);
        sco = updateStadiumIfKnown(sco, 'sco_sc_final_volta', sf1W);
      }
    } else {
      // Compatibilidade com saves legados (12 clubes jogo único)
      for (let i = 0; i < 4; i++) {
        const w = resolveTieWinner(undefined, getFix(sco, `sco_sc_r1_m${i}`));
        if (w) sco = assignSingleLegSlots(sco, `sco_sc_qf_m${i}`, undefined, w);
      }
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(undefined, getFix(sco, `sco_sc_qf_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(sco, `sco_sc_qf_m${i * 2 + 1}`));
        if (w0 || w1) {
          sco = assignSingleLegSlots(sco, `sco_sc_sf_m${i}`, w0, w1);
        }
      }
      const sf0W = resolveTieWinner(undefined, getFix(sco, 'sco_sc_sf_m0'));
      const sf1W = resolveTieWinner(undefined, getFix(sco, 'sco_sc_sf_m1'));
      if (sf0W || sf1W) {
        sco = assignSingleLegSlots(sco, 'sco_sc_final', sf0W, sf1W);
      }
    }
    result.sco_scottish_cup = sco;
  }

  // 16. LIGAS ESPECIAIS 1 & 2
  if (result.eu_sp1_cup) {
    let sp1 = [...result.eu_sp1_cup];
    for (let i = 0; i < 4; i++) {
      const w0 = resolveTieWinner(undefined, getFix(sp1, `sp1_cup_r16_m${i * 2}`));
      const w1 = resolveTieWinner(undefined, getFix(sp1, `sp1_cup_r16_m${i * 2 + 1}`));
      if (w0 || w1) {
        sp1 = assignSingleLegSlots(sp1, `sp1_cup_qf_m${i}`, w0, w1);
        sp1 = updateStadiumIfKnown(sp1, `sp1_cup_qf_m${i}`, w0);
      }
    }
    for (let i = 0; i < 2; i++) {
      const w0 = resolveTieWinner(undefined, getFix(sp1, `sp1_cup_qf_m${i * 2}`));
      const w1 = resolveTieWinner(undefined, getFix(sp1, `sp1_cup_qf_m${i * 2 + 1}`));
      if (w0 || w1) {
        sp1 = assignSingleLegSlots(sp1, `sp1_cup_sf_m${i}`, w0, w1);
        sp1 = updateStadiumIfKnown(sp1, `sp1_cup_sf_m${i}`, w0);
      }
    }
    const sf0W = resolveTieWinner(undefined, getFix(sp1, 'sp1_cup_sf_m0'));
    const sf1W = resolveTieWinner(undefined, getFix(sp1, 'sp1_cup_sf_m1'));
    if (sf0W || sf1W) {
      sp1 = assignSingleLegSlots(sp1, 'sp1_cup_final', sf0W, sf1W);
    }
    result.eu_sp1_cup = sp1;
  }

  if (result.eu_sp2_cup) {
    let sp2 = [...result.eu_sp2_cup];
    for (let i = 0; i < 4; i++) {
      const w0 = resolveTieWinner(undefined, getFix(sp2, `sp2_cup_r16_m${i * 2}`));
      const w1 = resolveTieWinner(undefined, getFix(sp2, `sp2_cup_r16_m${i * 2 + 1}`));
      if (w0 || w1) {
        sp2 = assignSingleLegSlots(sp2, `sp2_cup_qf_m${i}`, w0, w1);
        sp2 = updateStadiumIfKnown(sp2, `sp2_cup_qf_m${i}`, w0);
      }
    }
    for (let i = 0; i < 2; i++) {
      const w0 = resolveTieWinner(undefined, getFix(sp2, `sp2_cup_qf_m${i * 2}`));
      const w1 = resolveTieWinner(undefined, getFix(sp2, `sp2_cup_qf_m${i * 2 + 1}`));
      if (w0 || w1) {
        sp2 = assignSingleLegSlots(sp2, `sp2_cup_sf_m${i}`, w0, w1);
        sp2 = updateStadiumIfKnown(sp2, `sp2_cup_sf_m${i}`, w0);
      }
    }
    const sf0W = resolveTieWinner(undefined, getFix(sp2, 'sp2_cup_sf_m0'));
    const sf1W = resolveTieWinner(undefined, getFix(sp2, 'sp2_cup_sf_m1'));
    if (sf0W || sf1W) {
      sp2 = assignSingleLegSlots(sp2, 'sp2_cup_final', sf0W, sf1W);
    }
    result.eu_sp2_cup = sp2;
  }

  // 17. INGLATERRA - Copa EFL Trophy (48 clubes · 16 Grupos de 3 Turno e Returno -> Top 2 aos 16-avos · Mata-mata Ida e Volta · Final Única em Wembley)
  if (result.eng_efl_trophy) {
    let eflt = [...result.eng_efl_trophy];
    const groupStandings = computeEuropeanCupGroupStandings(eflt);
    const getCompletedGroupTop2 = (groupLabel: string): string[] | null => {
      const gMatches = eflt.filter(
        (f) => f.cupPhase === 'Fase de Grupos' && f.groupName === groupLabel
      );
      if (gMatches.length === 0 || !gMatches.every((f) => f.played)) return null;
      return groupStandings
        .filter((s) => s.group === groupLabel)
        .slice(0, 2)
        .map((s) => s.teamId);
    };

    const groupLetters = [
      'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H',
      'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P',
    ] as const;
    const tops: Record<string, string[] | null> = {};
    for (const letter of groupLetters) {
      tops[letter] = getCompletedGroupTop2(`Grupo ${letter}`);
    }

    // Cruzamento dos 16-avos: 1º decide a Volta em casa contra 2º de outro grupo;
    // clubes do mesmo grupo ficam em lados opostos da chave (só podem se reencontrar na Final em Wembley).
    const r32Pairings: Array<[string | undefined, string | undefined]> = [
      // Chave Esquerda (m0..m7)
      [tops.B?.[1], tops.A?.[0]],
      [tops.D?.[1], tops.C?.[0]],
      [tops.F?.[1], tops.E?.[0]],
      [tops.H?.[1], tops.G?.[0]],
      [tops.J?.[1], tops.I?.[0]],
      [tops.L?.[1], tops.K?.[0]],
      [tops.N?.[1], tops.M?.[0]],
      [tops.P?.[1], tops.O?.[0]],
      // Chave Direita (m8..m15)
      [tops.A?.[1], tops.B?.[0]],
      [tops.C?.[1], tops.D?.[0]],
      [tops.E?.[1], tops.F?.[0]],
      [tops.G?.[1], tops.H?.[0]],
      [tops.I?.[1], tops.J?.[0]],
      [tops.K?.[1], tops.L?.[0]],
      [tops.M?.[1], tops.N?.[0]],
      [tops.O?.[1], tops.P?.[0]],
    ];

    r32Pairings.forEach(([homeIda, homeVolta], i) => {
      if (homeIda || homeVolta) {
        eflt = assignTwoLeggedSlots(eflt, `eng_eflt_r32_m${i}_ida`, `eng_eflt_r32_m${i}_volta`, homeIda, homeVolta);
        eflt = updateStadiumIfKnown(eflt, `eng_eflt_r32_m${i}_ida`, homeIda);
        eflt = updateStadiumIfKnown(eflt, `eng_eflt_r32_m${i}_volta`, homeVolta);
      }
    });

    // 16-avos (Ida e Volta) -> Oitavas (Ida e Volta)
    for (let i = 0; i < 8; i++) {
      const w0 = resolveTieWinner(
        getFix(eflt, `eng_eflt_r32_m${i * 2}_ida`),
        getFix(eflt, `eng_eflt_r32_m${i * 2}_volta`)
      );
      const w1 = resolveTieWinner(
        getFix(eflt, `eng_eflt_r32_m${i * 2 + 1}_ida`),
        getFix(eflt, `eng_eflt_r32_m${i * 2 + 1}_volta`)
      );
      if (w0 || w1) {
        eflt = assignTwoLeggedSlots(eflt, `eng_eflt_r16_m${i}_ida`, `eng_eflt_r16_m${i}_volta`, w0, w1);
        eflt = updateStadiumIfKnown(eflt, `eng_eflt_r16_m${i}_ida`, w0);
        eflt = updateStadiumIfKnown(eflt, `eng_eflt_r16_m${i}_volta`, w1);
      }
    }

    // Oitavas (Ida e Volta) -> Quartas (Ida e Volta)
    for (let i = 0; i < 4; i++) {
      const w0 = resolveTieWinner(
        getFix(eflt, `eng_eflt_r16_m${i * 2}_ida`),
        getFix(eflt, `eng_eflt_r16_m${i * 2}_volta`)
      );
      const w1 = resolveTieWinner(
        getFix(eflt, `eng_eflt_r16_m${i * 2 + 1}_ida`),
        getFix(eflt, `eng_eflt_r16_m${i * 2 + 1}_volta`)
      );
      if (w0 || w1) {
        eflt = assignTwoLeggedSlots(eflt, `eng_eflt_qf_m${i}_ida`, `eng_eflt_qf_m${i}_volta`, w0, w1);
        eflt = updateStadiumIfKnown(eflt, `eng_eflt_qf_m${i}_ida`, w0);
        eflt = updateStadiumIfKnown(eflt, `eng_eflt_qf_m${i}_volta`, w1);
      }
    }

    // Quartas (Ida e Volta) -> Semifinais (Ida e Volta)
    for (let i = 0; i < 2; i++) {
      const w0 = resolveTieWinner(
        getFix(eflt, `eng_eflt_qf_m${i * 2}_ida`),
        getFix(eflt, `eng_eflt_qf_m${i * 2}_volta`)
      );
      const w1 = resolveTieWinner(
        getFix(eflt, `eng_eflt_qf_m${i * 2 + 1}_ida`),
        getFix(eflt, `eng_eflt_qf_m${i * 2 + 1}_volta`)
      );
      if (w0 || w1) {
        eflt = assignTwoLeggedSlots(eflt, `eng_eflt_sf_m${i}_ida`, `eng_eflt_sf_m${i}_volta`, w0, w1);
        eflt = updateStadiumIfKnown(eflt, `eng_eflt_sf_m${i}_ida`, w0);
        eflt = updateStadiumIfKnown(eflt, `eng_eflt_sf_m${i}_volta`, w1);
      }
    }

    // Semifinais (Ida e Volta) -> Grande Final (Jogo Único em Wembley)
    const sf0W = resolveTieWinner(getFix(eflt, 'eng_eflt_sf_m0_ida'), getFix(eflt, 'eng_eflt_sf_m0_volta'));
    const sf1W = resolveTieWinner(getFix(eflt, 'eng_eflt_sf_m1_ida'), getFix(eflt, 'eng_eflt_sf_m1_volta'));
    if (sf0W || sf1W) {
      eflt = assignSingleLegSlots(eflt, 'eng_eflt_final', sf0W, sf1W);
    }

    result.eng_efl_trophy = eflt;
  }

  return result;
}
