import { Club, Fixture, WorldCupId, WorldLeagueId } from '../types/game';
import {
  getAfcChampionsCalendarDates,
  getCafBlockedDatesSet,
  getConmebolContinentalScheduleDates,
  getSeasonFifaBlockedDatesSet,
  resolveCupScheduleConflicts,
} from './calendarUtils';
import { getClubStadiumName } from './englishCupsEngine';
import { assignSingleLegSlots, assignTwoLeggedSlots, resolveTieWinner } from './multiLeagueEngine';
import { getClubWorldLeagueId, getWorldLeagueClubs, isAfricaLeague } from './worldLeaguesEngine';

export const WORLD_CUP_IDS: WorldCupId[] = [
  'wl_cup_usa',
  'wl_cup_mex',
  'wl_cup_can',
  'wl_cup_crc',
  'wl_cup_jam',
  'wl_cup_hon',
  'wl_cup_pan',
  'wl_cup_slv',
  'wl_cup_gua',
  'wl_cup_concacaf_esp',
  'wl_cup_sau',
  'wl_cup_uae',
  'wl_cup_qat',
  'wl_cup_irn',
  'wl_cup_uzb',
  'wl_cup_tha',
  'wl_cup_irq',
  'wl_cup_ind',
  'wl_cup_bhr',
  'wl_cup_jpn',
  'wl_cup_kor',
  'wl_cup_chn',
  'wl_cup_aus',
  'wl_cup_rus',
  'wl_cup_egy',
  'wl_cup_mar',
  'wl_cup_alg',
  'wl_cup_rsa',
  'wl_cup_tun',
  'wl_cup_tan',
  'wl_cup_cod',
  'wl_cup_ang',
  'wl_cup_sud',
  'wl_cup_sen',
  'wl_cup_nga',
  'wl_cup_moz',
  'wl_cup_mli',
  'wl_cup_gha',
  'wl_cup_civ',
  'wl_cup_cmr',
  'wl_cup_nzl',
];

export const JAN_DEC_WORLD_CUP_IDS: WorldCupId[] = [
  'wl_cup_usa',
  'wl_cup_mex',
  'wl_cup_can',
  'wl_cup_crc',
  'wl_cup_jam',
  'wl_cup_hon',
  'wl_cup_pan',
  'wl_cup_slv',
  'wl_cup_gua',
  'wl_cup_concacaf_esp',
];

export const SPLIT_YEAR_WORLD_CUP_IDS: WorldCupId[] = [
  'wl_cup_sau',
  'wl_cup_uae',
  'wl_cup_qat',
  'wl_cup_irn',
  'wl_cup_uzb',
  'wl_cup_tha',
  'wl_cup_irq',
  'wl_cup_ind',
  'wl_cup_bhr',
  'wl_cup_jpn',
  'wl_cup_kor',
  'wl_cup_chn',
  'wl_cup_aus',
  'wl_cup_rus',
  'wl_cup_egy',
  'wl_cup_mar',
  'wl_cup_alg',
  'wl_cup_rsa',
  'wl_cup_tun',
  'wl_cup_tan',
  'wl_cup_cod',
  'wl_cup_ang',
  'wl_cup_sud',
  'wl_cup_sen',
  'wl_cup_nga',
  'wl_cup_moz',
  'wl_cup_mli',
  'wl_cup_gha',
  'wl_cup_civ',
  'wl_cup_cmr',
  'wl_cup_nzl',
];

export function isWorldCup(comp: string): comp is WorldCupId {
  return (WORLD_CUP_IDS as string[]).includes(comp);
}

export function flattenWorldCupsFixtures(
  fixturesMap?: Partial<Record<WorldCupId, Fixture[]>>
): Fixture[] {
  if (!fixturesMap) return [];
  return Object.values(fixturesMap).flat().filter(Boolean);
}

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

function addIsoRange(blocked: Set<string>, startDate: string, endDate: string): void {
  const [sy, sm, sd] = startDate.split('-').map(Number);
  const [ey, em, ed] = endDate.split('-').map(Number);
  let curMs = Date.UTC(sy, sm - 1, sd);
  const endMs = Date.UTC(ey, em - 1, ed);
  while (curMs <= endMs) {
    const dt = new Date(curMs);
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const d = String(dt.getUTCDate()).padStart(2, '0');
    blocked.add(`${y}-${m}-${d}`);
    curMs += 86400000;
  }
}

export interface GenerateWorldCupsOptions {
  fixturesWorldLeagues?: Partial<Record<WorldLeagueId, Fixture[]>>;
  fixturesConcacafChampions?: Fixture[];
  fixturesAfcChampions?: Fixture[];
  fixturesCafChampions?: Fixture[];
  fixturesCafConfederation?: Fixture[];
  fixturesCopaInternacional?: Fixture[];
  targetCupIds?: WorldCupId[];
}

function buildJanDecBlockedSet(
  leagueIds: WorldLeagueId[],
  year: number,
  options?: GenerateWorldCupsOptions
): Set<string> {
  const blocked = getSeasonFifaBlockedDatesSet(year, 'south_america');

  // League fixture dates
  for (const lid of leagueIds) {
    for (const f of options?.fixturesWorldLeagues?.[lid] || []) {
      if (f.date) blocked.add(f.date);
    }
  }

  // Concacaf Champions dates
  if (options?.fixturesConcacafChampions && options.fixturesConcacafChampions.length > 0) {
    for (const f of options.fixturesConcacafChampions) {
      if (f.date) blocked.add(f.date);
    }
  } else {
    [
      `${year}-02-10`,
      `${year}-02-17`,
      `${year}-03-03`,
      `${year}-03-10`,
      `${year}-04-07`,
      `${year}-04-14`,
      `${year}-04-28`,
      `${year}-05-05`,
      `${year}-05-23`,
    ].forEach((d) => blocked.add(d));
  }

  // Copa Internacional FIFA (runs on CONMEBOL continental dates)
  if (options?.fixturesCopaInternacional && options.fixturesCopaInternacional.length > 0) {
    for (const f of options.fixturesCopaInternacional) {
      if (f.date) blocked.add(f.date);
    }
  } else {
    const c = getConmebolContinentalScheduleDates(year);
    [
      ...c.groupDates,
      c.oitavasIdaDate,
      c.oitavasVoltaDate,
      c.quartasIdaDate,
      c.quartasVoltaDate,
      c.semiIdaDate,
      c.semiVoltaDate,
      c.sulamericanaFinalDate,
      c.libertadoresFinalDate,
    ].forEach((d) => blocked.add(d));
  }

  // MLS/mid-year global tournament window (World Cup 2026 / Copa 2028 / Super Mundial 2029 / WC 2030)
  if (year === 2026 || year === 2030 || ((year % 4) + 4) % 4 === 2) {
    addIsoRange(blocked, `${year}-05-25`, `${year}-07-16`);
  }

  return blocked;
}

function buildSplitYearBlockedSet(
  leagueId: WorldLeagueId,
  splitStartYear: number,
  options?: GenerateWorldCupsOptions
): Set<string> {
  const nextYear = splitStartYear + 1;
  const blocked = getSeasonFifaBlockedDatesSet(splitStartYear, 'europe');

  // Domestic league dates
  for (const f of options?.fixturesWorldLeagues?.[leagueId] || []) {
    if (f.date) blocked.add(f.date);
  }

  // Continental dates (CAF for Africa, AFC for Asia/Russia)
  if (isAfricaLeague(leagueId)) {
    const cafSet = getCafBlockedDatesSet(splitStartYear);
    cafSet.forEach((d) => blocked.add(d));
    for (const f of options?.fixturesCafChampions || []) {
      if (f.date) blocked.add(f.date);
    }
    for (const f of options?.fixturesCafConfederation || []) {
      if (f.date) blocked.add(f.date);
    }
  } else if (options?.fixturesAfcChampions && options.fixturesAfcChampions.length > 0) {
    for (const f of options.fixturesAfcChampions) {
      if (f.date) blocked.add(f.date);
    }
  } else {
    const afc = getAfcChampionsCalendarDates(splitStartYear);
    [
      ...afc.leagueDates,
      afc.r16IdaDate,
      afc.r16VoltaDate,
      afc.qfDate,
      afc.sfDate,
      afc.finalDate,
    ].forEach((d) => blocked.add(d));
  }

  // Copa Internacional FIFA across both calendar years overlapped by this split season
  if (options?.fixturesCopaInternacional && options.fixturesCopaInternacional.length > 0) {
    for (const f of options.fixturesCopaInternacional) {
      if (f.date) blocked.add(f.date);
    }
  } else {
    for (const yr of [splitStartYear, nextYear]) {
      const c = getConmebolContinentalScheduleDates(yr);
      [
        ...c.groupDates,
        c.oitavasIdaDate,
        c.oitavasVoltaDate,
        c.quartasIdaDate,
        c.quartasVoltaDate,
        c.semiIdaDate,
        c.semiVoltaDate,
        c.sulamericanaFinalDate,
        c.libertadoresFinalDate,
      ].forEach((d) => blocked.add(d));
    }
  }

  // Country-specific mid-season winter / continental breaks
  if (leagueId === 'sau_pro') {
    addIsoRange(blocked, `${splitStartYear}-12-24`, `${nextYear}-02-07`);
  } else if (
    leagueId === 'jpn_j1' ||
    leagueId === 'kor_k1' ||
    leagueId === 'chn_csl' ||
    leagueId === 'aus_aleague'
  ) {
    addIsoRange(blocked, `${splitStartYear}-12-20`, `${nextYear}-02-14`);
  } else if (leagueId === 'rus_premier') {
    addIsoRange(blocked, `${splitStartYear}-12-07`, `${nextYear}-02-26`);
  }

  return blocked;
}

// =========================================================
// 1. ESTADOS UNIDOS: Lamar Hunt U.S. Open Cup (64 clubes: 30 MLS + 34 USL/Next Pro)
//    Regra: Times da MLS NÃO se enfrentam na 1ª Fase (32-avos de final)
// =========================================================
export function generateUsOpenCupFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const mlsClubs = pseudoShuffle(getWorldLeagueClubs(clubs, 'usa_mls'), seasonYear * 107);
  const lowerClubs = pseudoShuffle(
    clubs.filter((c) => c.id.startsWith('wl_usl_')),
    seasonYear * 211
  );
  const fixtures: Fixture[] = [];

  // Pareamento da 1ª Fase (32 jogos = 64 clubes):
  // - 30 jogos MLS vs USL/Next Pro (zero confrontos MLS x MLS na 1ª Fase!)
  // - 2 jogos entre os 4 clubes restantes da USL/Next Pro
  const r1Pairs: Array<[Club, Club]> = [];
  const pairedMlsCount = Math.min(mlsClubs.length, lowerClubs.length);
  for (let i = 0; i < pairedMlsCount; i++) {
    const mlsClub = mlsClubs[i];
    const lowerClub = lowerClubs[i];
    // Alterna mando de campo de forma equilibrada
    if ((i + seasonYear) % 2 === 0) {
      r1Pairs.push([mlsClub, lowerClub]);
    } else {
      r1Pairs.push([lowerClub, mlsClub]);
    }
  }
  const leftoverLower = lowerClubs.slice(pairedMlsCount);
  for (let i = 0; i + 1 < leftoverLower.length && r1Pairs.length < 32; i += 2) {
    r1Pairs.push([leftoverLower[i], leftoverLower[i + 1]]);
  }

  for (let i = 0; i < r1Pairs.length; i++) {
    const [home, away] = r1Pairs[i];
    fixtures.push({
      id: `usa_oc_r1_m${i}`,
      round: 1,
      competition: 'wl_cup_usa',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-03-18`,
      time: '20:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase (64)',
      groupName: 'U.S. Open Cup · 1ª Fase (64 clubes · Jogo Único)',
    });
  }

  // 2ª Fase / 16-avos de final (16 jogos = 32 vencedores da R1)
  for (let i = 0; i < 16; i++) {
    fixtures.push({
      id: `usa_oc_r32_m${i}`,
      round: 2,
      competition: 'wl_cup_usa',
      homeTeamId: 'TBD_USA_OC_R1',
      awayTeamId: 'TBD_USA_OC_R1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-04-15`,
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: '2ª Fase (32)',
      groupName: 'U.S. Open Cup · 2ª Fase (32 clubes)',
    });
  }

  // Oitavas de Final (8 jogos)
  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `usa_oc_r16_m${i}`,
      round: 3,
      competition: 'wl_cup_usa',
      homeTeamId: 'TBD_USA_OC_R32',
      awayTeamId: 'TBD_USA_OC_R32',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-05-13`,
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'U.S. Open Cup · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `usa_oc_qf_m${i}`,
      round: 4,
      competition: 'wl_cup_usa',
      homeTeamId: 'TBD_USA_OC_R16',
      awayTeamId: 'TBD_USA_OC_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-08-05`,
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'U.S. Open Cup · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `usa_oc_sf_m${i}`,
      round: 5,
      competition: 'wl_cup_usa',
      homeTeamId: 'TBD_USA_OC_QF',
      awayTeamId: 'TBD_USA_OC_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-09-23`,
      time: '20:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'U.S. Open Cup · Semifinal',
    });
  }

  fixtures.push({
    id: 'usa_oc_final',
    round: 6,
    competition: 'wl_cup_usa',
    homeTeamId: 'TBD_USA_OC_SF0',
    awayTeamId: 'TBD_USA_OC_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${seasonYear}-10-28`,
    time: '20:00',
    stadiumName: 'Mercedes-Benz Stadium (Atlanta)',
    cupPhase: 'Grande Final',
    groupName: 'Lamar Hunt U.S. Open Cup · Grande Final',
  });

  const blocked = buildJanDecBlockedSet(['usa_mls'], seasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${seasonYear}-02-05`, `${seasonYear}-11-20`);
}

// =========================================================
// Helper para Copas de 18 clubes (México, Egito, Arábia Saudita)
// =========================================================
function build18ClubCup(params: {
  clubs: Club[];
  leagueId: WorldLeagueId;
  cupId: WorldCupId;
  idPrefix: string;
  tbdTag: string;
  cupTitle: string;
  finalStadium: string;
  dates: [string, string, string, string, string];
  time: string;
  seedSalt: number;
}): Fixture[] {
  const leagueClubs = getWorldLeagueClubs(params.clubs, params.leagueId);
  const shuffled = pseudoShuffle(leagueClubs, params.seedSalt);
  const fixtures: Fixture[] = [];

  const prelim = shuffled.slice(14, 18); // 4 -> 2 winners
  const directR16 = shuffled.slice(0, 14); // 14

  for (let i = 0; i < 2; i++) {
    const home = prelim[i * 2];
    const away = prelim[i * 2 + 1];
    if (!home || !away) continue;
    fixtures.push({
      id: `${params.idPrefix}_r1_m${i}`,
      round: 1,
      competition: params.cupId,
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: params.dates[0],
      time: params.time,
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase (Preliminar)',
      groupName: `${params.cupTitle} · 1ª Fase em Jogo Único`,
    });
  }

  for (let i = 0; i < 8; i++) {
    const pairIdx = 2 + (i - 2) * 2;
    const home = i < 2 ? directR16[i] : directR16[pairIdx];
    const awayId = i < 2 ? `TBD_${params.tbdTag}_R1` : directR16[pairIdx + 1]?.id || 'tbd';
    fixtures.push({
      id: `${params.idPrefix}_r16_m${i}`,
      round: 2,
      competition: params.cupId,
      homeTeamId: home?.id || 'tbd',
      awayTeamId: awayId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: params.dates[1],
      time: params.time,
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Oitavas de Final',
      groupName: `${params.cupTitle} · Oitavas de Final`,
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `${params.idPrefix}_qf_m${i}`,
      round: 3,
      competition: params.cupId,
      homeTeamId: `TBD_${params.tbdTag}_R16`,
      awayTeamId: `TBD_${params.tbdTag}_R16`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: params.dates[2],
      time: params.time,
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: `${params.cupTitle} · Quartas de Final`,
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `${params.idPrefix}_sf_m${i}`,
      round: 4,
      competition: params.cupId,
      homeTeamId: `TBD_${params.tbdTag}_QF`,
      awayTeamId: `TBD_${params.tbdTag}_QF`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: params.dates[3],
      time: params.time,
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: `${params.cupTitle} · Semifinal`,
    });
  }

  fixtures.push({
    id: `${params.idPrefix}_final`,
    round: 5,
    competition: params.cupId,
    homeTeamId: `TBD_${params.tbdTag}_SF0`,
    awayTeamId: `TBD_${params.tbdTag}_SF1`,
    homeScore: null,
    awayScore: null,
    played: false,
    date: params.dates[4],
    time: params.time,
    stadiumName: params.finalStadium,
    cupPhase: 'Grande Final',
    groupName: `${params.cupTitle} · Grande Final`,
  });

  return fixtures;
}

// =========================================================
// 2. MÉXICO: Copa MX (32 clubes: 18 Liga MX + 14 Liga de Expansión MX)
// =========================================================
export function generateCopaMxFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const ligaMxClubs = pseudoShuffle(getWorldLeagueClubs(clubs, 'mex_ligamx'), seasonYear * 113);
  const expansionClubs = pseudoShuffle(
    clubs.filter((c) => c.id.startsWith('wl_mxe_')),
    seasonYear * 223
  );
  const fixtures: Fixture[] = [];

  // Pareamento da 1ª Fase (16 jogos = 32 clubes):
  // - 14 jogos Liga MX vs Expansión MX
  // - 2 jogos entre os 4 clubes restantes da Liga MX
  const r1Pairs: Array<[Club, Club]> = [];
  const pairedCount = Math.min(ligaMxClubs.length, expansionClubs.length);
  for (let i = 0; i < pairedCount; i++) {
    if ((i + seasonYear) % 2 === 0) {
      r1Pairs.push([ligaMxClubs[i], expansionClubs[i]]);
    } else {
      r1Pairs.push([expansionClubs[i], ligaMxClubs[i]]);
    }
  }
  const leftoverLigaMx = ligaMxClubs.slice(pairedCount);
  for (let i = 0; i + 1 < leftoverLigaMx.length && r1Pairs.length < 16; i += 2) {
    r1Pairs.push([leftoverLigaMx[i], leftoverLigaMx[i + 1]]);
  }

  for (let i = 0; i < r1Pairs.length; i++) {
    const [home, away] = r1Pairs[i];
    fixtures.push({
      id: `mex_cm_r1_m${i}`,
      round: 1,
      competition: 'wl_cup_mex',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-02-18`,
      time: '21:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase (32)',
      groupName: 'Copa MX · 1ª Fase (32 clubes · Jogo Único)',
    });
  }

  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `mex_cm_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_mex',
      homeTeamId: 'TBD_MEX_CM_R1',
      awayTeamId: 'TBD_MEX_CM_R1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-04-22`,
      time: '21:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa MX · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `mex_cm_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_mex',
      homeTeamId: 'TBD_MEX_CM_R16',
      awayTeamId: 'TBD_MEX_CM_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-08-05`,
      time: '21:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa MX · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `mex_cm_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_mex',
      homeTeamId: 'TBD_MEX_CM_QF',
      awayTeamId: 'TBD_MEX_CM_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-09-23`,
      time: '21:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa MX · Semifinal',
    });
  }

  fixtures.push({
    id: 'mex_cm_final',
    round: 5,
    competition: 'wl_cup_mex',
    homeTeamId: 'TBD_MEX_CM_SF0',
    awayTeamId: 'TBD_MEX_CM_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${seasonYear}-11-18`,
    time: '21:00',
    stadiumName: 'Estadio Azteca (Cidade do México)',
    cupPhase: 'Grande Final',
    groupName: 'Copa MX · Grande Final',
  });

  const blocked = buildJanDecBlockedSet(['mex_ligamx'], seasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${seasonYear}-02-01`, `${seasonYear}-12-05`);
}

// =========================================================
// 3. CANADÁ: Campeonato Canadense (8 CPL + 3 canadenses da MLS = 11 clubes)
// =========================================================
const CANADIAN_MLS_IDS = ['wl_usa_van', 'wl_usa_tor', 'wl_usa_mtl'];

export function generateCanadianChampionshipFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const cplClubs = getWorldLeagueClubs(clubs, 'can_cpl');
  const mlsCanadianClubs = clubs.filter(
    (c) => CANADIAN_MLS_IDS.includes(c.id) || (c.country === 'Canadá' && getClubWorldLeagueId(c) === 'usa_mls')
  );
  const league1Clubs = clubs.filter((c) => c.id.startsWith('wl_can1_'));
  const participants = [...mlsCanadianClubs, ...cplClubs, ...league1Clubs];
  const shuffled = pseudoShuffle(participants, seasonYear * 127);
  const fixtures: Fixture[] = [];

  // 16 clubes: Oitavas de Final (8 jogos) -> Quartas (4) -> Semifinal (2) -> Final (1)
  const r16Pool = shuffled.slice(0, 16);
  for (let i = 0; i < Math.floor(r16Pool.length / 2); i++) {
    const home = r16Pool[i * 2];
    const away = r16Pool[i * 2 + 1];
    fixtures.push({
      id: `can_cc_r16_m${i}`,
      round: 1,
      competition: 'wl_cup_can',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-04-22`,
      time: '19:30',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Oitavas de Final',
      groupName: 'Campeonato Canadense · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `can_cc_qf_m${i}`,
      round: 2,
      competition: 'wl_cup_can',
      homeTeamId: 'TBD_CAN_CC_R16',
      awayTeamId: 'TBD_CAN_CC_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-05-19`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Campeonato Canadense · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `can_cc_sf_m${i}`,
      round: 3,
      competition: 'wl_cup_can',
      homeTeamId: 'TBD_CAN_CC_QF',
      awayTeamId: 'TBD_CAN_CC_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-08-05`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Campeonato Canadense · Semifinal',
    });
  }

  fixtures.push({
    id: 'can_cc_final',
    round: 4,
    competition: 'wl_cup_can',
    homeTeamId: 'TBD_CAN_CC_SF0',
    awayTeamId: 'TBD_CAN_CC_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${seasonYear}-09-23`,
    time: '19:30',
    stadiumName: 'BC Place / BMO Field',
    cupPhase: 'Grande Final',
    groupName: 'Campeonato Canadense · Grande Decisão (Voyageurs Cup)',
  });

  // Bloqueia TANTO Liga Canadá quanto MLS (pois os 3 clubes canadenses jogam a MLS)
  const blocked = buildJanDecBlockedSet(['can_cpl', 'usa_mls'], seasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${seasonYear}-03-10`, `${seasonYear}-11-15`);
}

// =========================================================
// 3b. COSTA RICA: Copa da Costa Rica (Torneo de Copa — 26 clubes)
// =========================================================
export function generateCostaRicaCupFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const primeraClubs = getWorldLeagueClubs(clubs, 'crc_primera');
  const extraClubs = clubs.filter((c) => c.id.startsWith('wl_crc_') && getClubWorldLeagueId(c) !== 'crc_primera');
  // 6 melhores da Primera División vão direto às Oitavas (byes); os outros 4 + 16 extras disputam a 1ª Fase (20 -> 10 jogos)
  const rankedPrimera = [...primeraClubs].sort((a, b) => (b.reputation || 0) - (a.reputation || 0));
  const byeCount = Math.min(6, Math.max(0, rankedPrimera.length));
  const directR16 = rankedPrimera.slice(0, byeCount);
  const r1Pool = pseudoShuffle([...rankedPrimera.slice(byeCount), ...extraClubs], seasonYear * 139);
  const fixtures: Fixture[] = [];

  const r1Matches = Math.min(10, Math.floor(r1Pool.length / 2));
  for (let i = 0; i < r1Matches; i++) {
    const home = r1Pool[i * 2];
    const away = r1Pool[i * 2 + 1];
    fixtures.push({
      id: `crc_tc_r1_m${i}`,
      round: 1,
      competition: 'wl_cup_crc',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-03-25`,
      time: '19:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase',
      groupName: 'Copa da Costa Rica · 1ª Fase',
    });
  }

  // Oitavas de Final (8 jogos): 6 byes + 10 vencedores da 1ª Fase
  // m0..m5: directR16[i] vs TBD_CRC_TC_R1
  // m6..m7: TBD_CRC_TC_R1 vs TBD_CRC_TC_R1
  for (let i = 0; i < 8; i++) {
    const hasBye = i < directR16.length;
    const home = hasBye ? directR16[i] : undefined;
    fixtures.push({
      id: `crc_tc_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_crc',
      homeTeamId: home ? home.id : 'TBD_CRC_TC_R1',
      awayTeamId: 'TBD_CRC_TC_R1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-05-06`,
      time: '19:30',
      stadiumName: home ? getClubStadiumName(home) : 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa da Costa Rica · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `crc_tc_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_crc',
      homeTeamId: 'TBD_CRC_TC_R16',
      awayTeamId: 'TBD_CRC_TC_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-07-15`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa da Costa Rica · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `crc_tc_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_crc',
      homeTeamId: 'TBD_CRC_TC_QF',
      awayTeamId: 'TBD_CRC_TC_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-09-02`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa da Costa Rica · Semifinal',
    });
  }

  fixtures.push({
    id: 'crc_tc_final',
    round: 5,
    competition: 'wl_cup_crc',
    homeTeamId: 'TBD_CRC_TC_SF0',
    awayTeamId: 'TBD_CRC_TC_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${seasonYear}-10-28`,
    time: '20:00',
    stadiumName: 'Estadio Nacional de Costa Rica',
    cupPhase: 'Grande Final',
    groupName: 'Copa da Costa Rica · Grande Final',
  });

  const blocked = buildJanDecBlockedSet(['crc_primera'], seasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${seasonYear}-03-01`, `${seasonYear}-11-20`);
}

// =========================================================
// 3c. JAMAICA: Copa da Jamaica (JFF Champions Cup — 32 clubes)
// =========================================================
export function generateJamaicaCupFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const premierClubs = pseudoShuffle(getWorldLeagueClubs(clubs, 'jam_premier'), seasonYear * 151);
  const extraClubs = pseudoShuffle(
    clubs.filter((c) => c.id.startsWith('wl_jam_') && getClubWorldLeagueId(c) !== 'jam_premier'),
    seasonYear * 157
  );
  const fixtures: Fixture[] = [];

  // 32 clubes -> 16 jogos na 1ª Fase (14 Premier vs Extra + 2 Extra vs Extra)
  const r1Pairs: Array<[Club, Club]> = [];
  const pairedExtra = Math.min(premierClubs.length, extraClubs.length);
  for (let i = 0; i < pairedExtra; i++) {
    // Alterna mando de campo para maior equilíbrio
    const premier = premierClubs[i];
    const extra = extraClubs[i];
    r1Pairs.push(i % 2 === 0 ? [extra, premier] : [premier, extra]);
  }
  const leftoverExtras = extraClubs.slice(pairedExtra);
  for (let i = 0; i + 1 < leftoverExtras.length; i += 2) {
    r1Pairs.push([leftoverExtras[i], leftoverExtras[i + 1]]);
  }
  const leftoverPrem = premierClubs.slice(pairedExtra);
  for (let i = 0; i + 1 < leftoverPrem.length; i += 2) {
    r1Pairs.push([leftoverPrem[i], leftoverPrem[i + 1]]);
  }

  for (let i = 0; i < Math.min(16, r1Pairs.length); i++) {
    const [home, away] = r1Pairs[i];
    fixtures.push({
      id: `jam_cup_r1_m${i}`,
      round: 1,
      competition: 'wl_cup_jam',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-03-18`,
      time: '19:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase',
      groupName: 'Copa da Jamaica · 1ª Fase',
    });
  }

  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `jam_cup_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_jam',
      homeTeamId: 'TBD_JAM_CUP_R1',
      awayTeamId: 'TBD_JAM_CUP_R1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-05-13`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa da Jamaica · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `jam_cup_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_jam',
      homeTeamId: 'TBD_JAM_CUP_R16',
      awayTeamId: 'TBD_JAM_CUP_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-07-08`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa da Jamaica · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `jam_cup_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_jam',
      homeTeamId: 'TBD_JAM_CUP_QF',
      awayTeamId: 'TBD_JAM_CUP_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-09-09`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa da Jamaica · Semifinal',
    });
  }

  fixtures.push({
    id: 'jam_cup_final',
    round: 5,
    competition: 'wl_cup_jam',
    homeTeamId: 'TBD_JAM_CUP_SF0',
    awayTeamId: 'TBD_JAM_CUP_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${seasonYear}-11-04`,
    time: '20:00',
    stadiumName: 'Independence Park',
    cupPhase: 'Grande Final',
    groupName: 'Copa da Jamaica · Grande Final',
  });

  const blocked = buildJanDecBlockedSet(['jam_premier'], seasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${seasonYear}-03-01`, `${seasonYear}-11-25`);
}

// =========================================================
// 3d. HONDURAS: Copa da Honduras (32 clubes)
// =========================================================
export function generateHondurasCupFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const ligaClubs = pseudoShuffle(getWorldLeagueClubs(clubs, 'hon_liga'), seasonYear * 163);
  const extraClubs = pseudoShuffle(
    clubs.filter((c) => c.id.startsWith('wl_hon_') && getClubWorldLeagueId(c) !== 'hon_liga'),
    seasonYear * 167
  );
  const fixtures: Fixture[] = [];

  // 32 clubes -> 16 jogos na 1ª Fase (12 Liga Nacional vs Extra + 4 Extra vs Extra)
  const r1Pairs: Array<[Club, Club]> = [];
  const pairedExtra = Math.min(ligaClubs.length, extraClubs.length);
  for (let i = 0; i < pairedExtra; i++) {
    const ligaClub = ligaClubs[i];
    const extraClub = extraClubs[i];
    r1Pairs.push(i % 2 === 0 ? [extraClub, ligaClub] : [ligaClub, extraClub]);
  }
  const leftoverExtras = extraClubs.slice(pairedExtra);
  for (let i = 0; i + 1 < leftoverExtras.length; i += 2) {
    r1Pairs.push([leftoverExtras[i], leftoverExtras[i + 1]]);
  }
  const leftoverLiga = ligaClubs.slice(pairedExtra);
  for (let i = 0; i + 1 < leftoverLiga.length; i += 2) {
    r1Pairs.push([leftoverLiga[i], leftoverLiga[i + 1]]);
  }

  for (let i = 0; i < Math.min(16, r1Pairs.length); i++) {
    const [home, away] = r1Pairs[i];
    fixtures.push({
      id: `hon_cup_r1_m${i}`,
      round: 1,
      competition: 'wl_cup_hon',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-03-11`,
      time: '19:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase',
      groupName: 'Copa da Honduras · 1ª Fase',
    });
  }

  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `hon_cup_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_hon',
      homeTeamId: 'TBD_HON_CUP_R1',
      awayTeamId: 'TBD_HON_CUP_R1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-04-29`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa da Honduras · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `hon_cup_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_hon',
      homeTeamId: 'TBD_HON_CUP_R16',
      awayTeamId: 'TBD_HON_CUP_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-07-01`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa da Honduras · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `hon_cup_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_hon',
      homeTeamId: 'TBD_HON_CUP_QF',
      awayTeamId: 'TBD_HON_CUP_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-09-16`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa da Honduras · Semifinal',
    });
  }

  fixtures.push({
    id: 'hon_cup_final',
    round: 5,
    competition: 'wl_cup_hon',
    homeTeamId: 'TBD_HON_CUP_SF0',
    awayTeamId: 'TBD_HON_CUP_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${seasonYear}-11-11`,
    time: '20:00',
    stadiumName: 'Estadio Tiburcio Carías Andino',
    cupPhase: 'Grande Final',
    groupName: 'Copa da Honduras · Grande Final',
  });

  const blocked = buildJanDecBlockedSet(['hon_liga'], seasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${seasonYear}-03-01`, `${seasonYear}-11-25`);
}

// =========================================================
// 3e. PANAMÁ: Copa do Panamá (16 clubes: 12 LPF + 4 extras)
// =========================================================
export function generatePanamaCupFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const lpfClubs = pseudoShuffle(getWorldLeagueClubs(clubs, 'pan_lpf'), seasonYear * 173);
  const extraClubs = pseudoShuffle(
    clubs.filter((c) => c.id.startsWith('wl_pan_') && getClubWorldLeagueId(c) !== 'pan_lpf'),
    seasonYear * 179
  );
  const pool = [...lpfClubs, ...extraClubs].slice(0, 16);
  const fixtures: Fixture[] = [];

  // 16 clubes -> 8 jogos nas Oitavas (tenta evitar confronto entre extras)
  const r16Pairs: Array<[Club, Club]> = [];
  const pairedExtra = Math.min(lpfClubs.length, extraClubs.length);
  for (let i = 0; i < pairedExtra; i++) {
    r16Pairs.push([extraClubs[i], lpfClubs[i]]);
  }
  const leftoverLpf = lpfClubs.slice(pairedExtra);
  for (let i = 0; i + 1 < leftoverLpf.length; i += 2) {
    r16Pairs.push([leftoverLpf[i], leftoverLpf[i + 1]]);
  }
  const finalPairs = r16Pairs.length === 8
    ? r16Pairs
    : Array.from({ length: Math.floor(pool.length / 2) }, (_, i) => [pool[i * 2], pool[i * 2 + 1]] as [Club, Club]);

  for (let i = 0; i < Math.min(8, finalPairs.length); i++) {
    const [home, away] = finalPairs[i];
    fixtures.push({
      id: `pan_cup_r16_m${i}`,
      round: 1,
      competition: 'wl_cup_pan',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-04-15`,
      time: '19:30',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa do Panamá · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `pan_cup_qf_m${i}`,
      round: 2,
      competition: 'wl_cup_pan',
      homeTeamId: 'TBD_PAN_CUP_R16',
      awayTeamId: 'TBD_PAN_CUP_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-06-24`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa do Panamá · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `pan_cup_sf_m${i}`,
      round: 3,
      competition: 'wl_cup_pan',
      homeTeamId: 'TBD_PAN_CUP_QF',
      awayTeamId: 'TBD_PAN_CUP_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-09-02`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa do Panamá · Semifinal',
    });
  }

  fixtures.push({
    id: 'pan_cup_final',
    round: 4,
    competition: 'wl_cup_pan',
    homeTeamId: 'TBD_PAN_CUP_SF0',
    awayTeamId: 'TBD_PAN_CUP_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${seasonYear}-11-18`,
    time: '20:00',
    stadiumName: 'Estadio Rommel Fernández',
    cupPhase: 'Grande Final',
    groupName: 'Copa do Panamá · Grande Final',
  });

  const blocked = buildJanDecBlockedSet(['pan_lpf'], seasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${seasonYear}-03-15`, `${seasonYear}-11-28`);
}

// =========================================================
// 3f. EL SALVADOR: Copa de El Salvador (16 clubes: 12 Primera + 4 extras)
// =========================================================
export function generateElSalvadorCupFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const primeraClubs = pseudoShuffle(getWorldLeagueClubs(clubs, 'slv_primera'), seasonYear * 181);
  const extraClubs = pseudoShuffle(
    clubs.filter((c) => c.id.startsWith('wl_slv_') && getClubWorldLeagueId(c) !== 'slv_primera'),
    seasonYear * 191
  );
  const pool = [...primeraClubs, ...extraClubs].slice(0, 16);
  const fixtures: Fixture[] = [];

  const r16Pairs: Array<[Club, Club]> = [];
  const pairedExtra = Math.min(primeraClubs.length, extraClubs.length);
  for (let i = 0; i < pairedExtra; i++) {
    r16Pairs.push([extraClubs[i], primeraClubs[i]]);
  }
  const leftoverPrimera = primeraClubs.slice(pairedExtra);
  for (let i = 0; i + 1 < leftoverPrimera.length; i += 2) {
    r16Pairs.push([leftoverPrimera[i], leftoverPrimera[i + 1]]);
  }
  const finalPairs = r16Pairs.length === 8
    ? r16Pairs
    : Array.from({ length: Math.floor(pool.length / 2) }, (_, i) => [pool[i * 2], pool[i * 2 + 1]] as [Club, Club]);

  for (let i = 0; i < Math.min(8, finalPairs.length); i++) {
    const [home, away] = finalPairs[i];
    fixtures.push({
      id: `slv_cup_r16_m${i}`,
      round: 1,
      competition: 'wl_cup_slv',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-04-22`,
      time: '19:30',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa de El Salvador · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `slv_cup_qf_m${i}`,
      round: 2,
      competition: 'wl_cup_slv',
      homeTeamId: 'TBD_SLV_CUP_R16',
      awayTeamId: 'TBD_SLV_CUP_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-07-08`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa de El Salvador · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `slv_cup_sf_m${i}`,
      round: 3,
      competition: 'wl_cup_slv',
      homeTeamId: 'TBD_SLV_CUP_QF',
      awayTeamId: 'TBD_SLV_CUP_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-09-23`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa de El Salvador · Semifinal',
    });
  }

  fixtures.push({
    id: 'slv_cup_final',
    round: 4,
    competition: 'wl_cup_slv',
    homeTeamId: 'TBD_SLV_CUP_SF0',
    awayTeamId: 'TBD_SLV_CUP_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${seasonYear}-11-25`,
    time: '20:00',
    stadiumName: 'Estadio Cuscatlán',
    cupPhase: 'Grande Final',
    groupName: 'Copa de El Salvador · Grande Final',
  });

  const blocked = buildJanDecBlockedSet(['slv_primera'], seasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${seasonYear}-03-15`, `${seasonYear}-11-30`);
}

// =========================================================
// 3g. GUATEMALA: Copa da Guatemala (16 clubes: 12 Liga Nacional + 4 extras)
// =========================================================
export function generateGuatemalaCupFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const ligaClubs = pseudoShuffle(getWorldLeagueClubs(clubs, 'gua_liga'), seasonYear * 193);
  const extraClubs = pseudoShuffle(
    clubs.filter((c) => c.id.startsWith('wl_gua_') && getClubWorldLeagueId(c) !== 'gua_liga'),
    seasonYear * 197
  );
  const pool = [...ligaClubs, ...extraClubs].slice(0, 16);
  const fixtures: Fixture[] = [];

  const r16Pairs: Array<[Club, Club]> = [];
  const pairedExtra = Math.min(ligaClubs.length, extraClubs.length);
  for (let i = 0; i < pairedExtra; i++) {
    r16Pairs.push([extraClubs[i], ligaClubs[i]]);
  }
  const leftoverLiga = ligaClubs.slice(pairedExtra);
  for (let i = 0; i + 1 < leftoverLiga.length; i += 2) {
    r16Pairs.push([leftoverLiga[i], leftoverLiga[i + 1]]);
  }
  const finalPairs = r16Pairs.length === 8
    ? r16Pairs
    : Array.from({ length: Math.floor(pool.length / 2) }, (_, i) => [pool[i * 2], pool[i * 2 + 1]] as [Club, Club]);

  for (let i = 0; i < Math.min(8, finalPairs.length); i++) {
    const [home, away] = finalPairs[i];
    fixtures.push({
      id: `gua_cup_r16_m${i}`,
      round: 1,
      competition: 'wl_cup_gua',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-04-08`,
      time: '19:30',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa da Guatemala · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `gua_cup_qf_m${i}`,
      round: 2,
      competition: 'wl_cup_gua',
      homeTeamId: 'TBD_GUA_CUP_R16',
      awayTeamId: 'TBD_GUA_CUP_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-06-17`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa da Guatemala · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `gua_cup_sf_m${i}`,
      round: 3,
      competition: 'wl_cup_gua',
      homeTeamId: 'TBD_GUA_CUP_QF',
      awayTeamId: 'TBD_GUA_CUP_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-08-26`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa da Guatemala · Semifinal',
    });
  }

  fixtures.push({
    id: 'gua_cup_final',
    round: 4,
    competition: 'wl_cup_gua',
    homeTeamId: 'TBD_GUA_CUP_SF0',
    awayTeamId: 'TBD_GUA_CUP_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${seasonYear}-11-18`,
    time: '20:00',
    stadiumName: 'Estadio Doroteo Guamuch Flores',
    cupPhase: 'Grande Final',
    groupName: 'Copa da Guatemala · Grande Final',
  });

  const blocked = buildJanDecBlockedSet(['gua_liga'], seasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${seasonYear}-03-10`, `${seasonYear}-11-28`);
}

// =========================================================
// 3g2. EMIRADOS ÁRABES UNIDOS: Copa dos Emirados (President's Cup - 16 clubes: Oitavas -> Quartas -> Semifinal -> Final)
// =========================================================
export function generateUaeCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const proClubs = pseudoShuffle(getWorldLeagueClubs(clubs, 'uae_pro'), splitSeasonYear * 211);
  const extraClubs = pseudoShuffle(
    clubs.filter((c) => c.id.startsWith('wl_uae_') && getClubWorldLeagueId(c) !== 'uae_pro'),
    splitSeasonYear * 223
  );
  const pool = [...proClubs, ...extraClubs].slice(0, 16);
  const fixtures: Fixture[] = [];

  const r16Pairs: Array<[Club, Club]> = [];
  const pairedExtra = Math.min(proClubs.length, extraClubs.length);
  for (let i = 0; i < pairedExtra; i++) {
    r16Pairs.push([extraClubs[i], proClubs[i]]);
  }
  const leftoverPro = proClubs.slice(pairedExtra);
  for (let i = 0; i + 1 < leftoverPro.length; i += 2) {
    r16Pairs.push([leftoverPro[i], leftoverPro[i + 1]]);
  }
  const finalPairs = r16Pairs.length === 8
    ? r16Pairs
    : Array.from({ length: Math.floor(pool.length / 2) }, (_, i) => [pool[i * 2], pool[i * 2 + 1]] as [Club, Club]);

  for (let i = 0; i < Math.min(8, finalPairs.length); i++) {
    const [home, away] = finalPairs[i];
    fixtures.push({
      id: `uae_cup_r16_m${i}`,
      round: 1,
      competition: 'wl_cup_uae',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-10-22`,
      time: '19:30',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa dos Emirados · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `uae_cup_qf_m${i}`,
      round: 2,
      competition: 'wl_cup_uae',
      homeTeamId: 'TBD_UAE_CUP_R16',
      awayTeamId: 'TBD_UAE_CUP_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear + 1}-01-21`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa dos Emirados · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `uae_cup_sf_m${i}`,
      round: 3,
      competition: 'wl_cup_uae',
      homeTeamId: 'TBD_UAE_CUP_QF',
      awayTeamId: 'TBD_UAE_CUP_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear + 1}-03-18`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa dos Emirados · Semifinal',
    });
  }

  fixtures.push({
    id: 'uae_cup_final',
    round: 4,
    competition: 'wl_cup_uae',
    homeTeamId: 'TBD_UAE_CUP_SF0',
    awayTeamId: 'TBD_UAE_CUP_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${splitSeasonYear + 1}-05-15`,
    time: '20:00',
    stadiumName: 'Mohammad Bin Zayed Stadium',
    cupPhase: 'Grande Final',
    groupName: 'Copa dos Emirados · Grande Final',
  });

  const blocked = buildSplitYearBlockedSet('uae_pro', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-10-01`, `${splitSeasonYear + 1}-05-25`);
}

// =========================================================
// 3g3. CATAR: Copa do Catar (Emir Cup - 16 clubes: Oitavas -> Quartas -> Semifinal -> Final)
// =========================================================
export function generateQatarCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const proClubs = pseudoShuffle(getWorldLeagueClubs(clubs, 'qat_stars'), splitSeasonYear * 227);
  const extraClubs = pseudoShuffle(
    clubs.filter((c) => c.id.startsWith('wl_qat_') && getClubWorldLeagueId(c) !== 'qat_stars'),
    splitSeasonYear * 229
  );
  const pool = [...proClubs, ...extraClubs].slice(0, 16);
  const fixtures: Fixture[] = [];

  const r16Pairs: Array<[Club, Club]> = [];
  const pairedExtra = Math.min(proClubs.length, extraClubs.length);
  for (let i = 0; i < pairedExtra; i++) {
    r16Pairs.push([extraClubs[i], proClubs[i]]);
  }
  const leftoverPro = proClubs.slice(pairedExtra);
  for (let i = 0; i + 1 < leftoverPro.length; i += 2) {
    r16Pairs.push([leftoverPro[i], leftoverPro[i + 1]]);
  }
  const finalPairs = r16Pairs.length === 8
    ? r16Pairs
    : Array.from({ length: Math.floor(pool.length / 2) }, (_, i) => [pool[i * 2], pool[i * 2 + 1]] as [Club, Club]);

  for (let i = 0; i < Math.min(8, finalPairs.length); i++) {
    const [home, away] = finalPairs[i];
    fixtures.push({
      id: `qat_cup_r16_m${i}`,
      round: 1,
      competition: 'wl_cup_qat',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-10-29`,
      time: '19:30',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa do Catar · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `qat_cup_qf_m${i}`,
      round: 2,
      competition: 'wl_cup_qat',
      homeTeamId: 'TBD_QAT_CUP_R16',
      awayTeamId: 'TBD_QAT_CUP_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear + 1}-02-04`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa do Catar · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `qat_cup_sf_m${i}`,
      round: 3,
      competition: 'wl_cup_qat',
      homeTeamId: 'TBD_QAT_CUP_QF',
      awayTeamId: 'TBD_QAT_CUP_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear + 1}-03-25`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa do Catar · Semifinal',
    });
  }

  fixtures.push({
    id: 'qat_cup_final',
    round: 4,
    competition: 'wl_cup_qat',
    homeTeamId: 'TBD_QAT_CUP_SF0',
    awayTeamId: 'TBD_QAT_CUP_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${splitSeasonYear + 1}-05-22`,
    time: '20:00',
    stadiumName: 'Khalifa International Stadium',
    cupPhase: 'Grande Final',
    groupName: 'Copa do Catar · Grande Final',
  });

  const blocked = buildSplitYearBlockedSet('qat_stars', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-10-01`, `${splitSeasonYear + 1}-05-28`);
}

// =========================================================
// 3g4. IRÃ: Copa do Irã (Hazfi Cup - 24 clubes: Prelim 16 -> R16 -> QF -> SF -> Final)
// =========================================================
export function generateIranCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const proClubs = [...getWorldLeagueClubs(clubs, 'irn_pro')].sort(
    (a, b) => (b.reputation || 0) - (a.reputation || 0) || a.id.localeCompare(b.id)
  );
  const seeded = pseudoShuffle(proClubs.slice(0, 8), splitSeasonYear * 233);
  const nonSeededPro = proClubs.slice(8);
  const extraClubs = clubs.filter((c) => c.id.startsWith('wl_irn_') && getClubWorldLeagueId(c) !== 'irn_pro');
  const prelimPool = pseudoShuffle([...nonSeededPro, ...extraClubs], splitSeasonYear * 239).slice(0, 16);
  const fixtures: Fixture[] = [];

  for (let i = 0; i < Math.min(8, Math.floor(prelimPool.length / 2)); i++) {
    const home = prelimPool[i * 2];
    const away = prelimPool[i * 2 + 1];
    fixtures.push({
      id: `irn_cup_pre_m${i}`,
      round: 1,
      competition: 'wl_cup_irn',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-10-22`,
      time: '16:30',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Fase Preliminar',
      groupName: 'Copa do Irã · Fase Preliminar',
    });
  }

  for (let i = 0; i < Math.min(8, seeded.length); i++) {
    const home = seeded[i];
    fixtures.push({
      id: `irn_cup_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_irn',
      homeTeamId: home.id,
      awayTeamId: 'TBD_IRN_CUP_PRE',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-12-10`,
      time: '17:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa do Irã · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `irn_cup_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_irn',
      homeTeamId: 'TBD_IRN_CUP_R16',
      awayTeamId: 'TBD_IRN_CUP_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear + 1}-02-18`,
      time: '17:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa do Irã · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `irn_cup_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_irn',
      homeTeamId: 'TBD_IRN_CUP_QF',
      awayTeamId: 'TBD_IRN_CUP_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear + 1}-04-08`,
      time: '18:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa do Irã · Semifinal',
    });
  }

  fixtures.push({
    id: 'irn_cup_final',
    round: 5,
    competition: 'wl_cup_irn',
    homeTeamId: 'TBD_IRN_CUP_SF0',
    awayTeamId: 'TBD_IRN_CUP_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${splitSeasonYear + 1}-05-24`,
    time: '19:30',
    stadiumName: 'Azadi Stadium',
    cupPhase: 'Grande Final',
    groupName: 'Copa do Irã · Grande Final',
  });

  const blocked = buildSplitYearBlockedSet('irn_pro', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-10-01`, `${splitSeasonYear + 1}-05-30`);
}

// =========================================================
// 3g5. UZBEQUISTÃO: Copa do Uzbequistão (16 clubes: Oitavas -> Quartas -> Semifinal -> Final)
// =========================================================
export function generateUzbekistanCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const pool = pseudoShuffle(getWorldLeagueClubs(clubs, 'uzb_super'), splitSeasonYear * 241).slice(0, 16);
  const fixtures: Fixture[] = [];

  for (let i = 0; i < Math.min(8, Math.floor(pool.length / 2)); i++) {
    const home = pool[i * 2];
    const away = pool[i * 2 + 1];
    fixtures.push({
      id: `uzb_cup_r16_m${i}`,
      round: 1,
      competition: 'wl_cup_uzb',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-10-25`,
      time: '17:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa do Uzbequistão · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `uzb_cup_qf_m${i}`,
      round: 2,
      competition: 'wl_cup_uzb',
      homeTeamId: 'TBD_UZB_CUP_R16',
      awayTeamId: 'TBD_UZB_CUP_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear + 1}-02-11`,
      time: '17:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa do Uzbequistão · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `uzb_cup_sf_m${i}`,
      round: 3,
      competition: 'wl_cup_uzb',
      homeTeamId: 'TBD_UZB_CUP_QF',
      awayTeamId: 'TBD_UZB_CUP_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear + 1}-04-01`,
      time: '18:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa do Uzbequistão · Semifinal',
    });
  }

  fixtures.push({
    id: 'uzb_cup_final',
    round: 4,
    competition: 'wl_cup_uzb',
    homeTeamId: 'TBD_UZB_CUP_SF0',
    awayTeamId: 'TBD_UZB_CUP_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${splitSeasonYear + 1}-05-20`,
    time: '19:00',
    stadiumName: 'Bunyodkor Stadium',
    cupPhase: 'Grande Final',
    groupName: 'Copa do Uzbequistão · Grande Final',
  });

  const blocked = buildSplitYearBlockedSet('uzb_super', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-10-01`, `${splitSeasonYear + 1}-05-28`);
}

// =========================================================
// 3g6. TAILÂNDIA: Copa da Tailândia (Thai FA Cup - 16 clubes: Oitavas -> Quartas -> Semifinal -> Final)
// =========================================================
export function generateThailandCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const pool = pseudoShuffle(getWorldLeagueClubs(clubs, 'tha_league1'), splitSeasonYear * 251).slice(0, 16);
  const fixtures: Fixture[] = [];

  for (let i = 0; i < Math.min(8, Math.floor(pool.length / 2)); i++) {
    const home = pool[i * 2];
    const away = pool[i * 2 + 1];
    fixtures.push({
      id: `tha_cup_r16_m${i}`,
      round: 1,
      competition: 'wl_cup_tha',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-10-28`,
      time: '18:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa da Tailândia · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `tha_cup_qf_m${i}`,
      round: 2,
      competition: 'wl_cup_tha',
      homeTeamId: 'TBD_THA_CUP_R16',
      awayTeamId: 'TBD_THA_CUP_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear + 1}-02-17`,
      time: '18:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa da Tailândia · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `tha_cup_sf_m${i}`,
      round: 3,
      competition: 'wl_cup_tha',
      homeTeamId: 'TBD_THA_CUP_QF',
      awayTeamId: 'TBD_THA_CUP_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear + 1}-04-07`,
      time: '18:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa da Tailândia · Semifinal',
    });
  }

  fixtures.push({
    id: 'tha_cup_final',
    round: 4,
    competition: 'wl_cup_tha',
    homeTeamId: 'TBD_THA_CUP_SF0',
    awayTeamId: 'TBD_THA_CUP_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${splitSeasonYear + 1}-05-23`,
    time: '19:00',
    stadiumName: 'Rajamangala Stadium',
    cupPhase: 'Grande Final',
    groupName: 'Copa da Tailândia · Grande Final',
  });

  const blocked = buildSplitYearBlockedSet('tha_league1', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-10-01`, `${splitSeasonYear + 1}-05-28`);
}

// =========================================================
// 3g7. IRAQUE: Copa do Iraque (Iraq FA Cup - 20 clubes: Prelim 8 -> R16 -> QF -> SF -> Final)
// =========================================================
export function generateIraqCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const proClubs = [...getWorldLeagueClubs(clubs, 'irq_stars')].sort(
    (a, b) => (b.reputation || 0) - (a.reputation || 0) || a.id.localeCompare(b.id)
  );
  const seeded = pseudoShuffle(proClubs.slice(0, 12), splitSeasonYear * 257);
  const prelimPool = pseudoShuffle(proClubs.slice(12), splitSeasonYear * 263).slice(0, 8);
  const fixtures: Fixture[] = [];

  for (let i = 0; i < Math.min(4, Math.floor(prelimPool.length / 2)); i++) {
    const home = prelimPool[i * 2];
    const away = prelimPool[i * 2 + 1];
    fixtures.push({
      id: `irq_cup_pre_m${i}`,
      round: 1,
      competition: 'wl_cup_irq',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-10-20`,
      time: '16:30',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Fase Preliminar',
      groupName: 'Copa do Iraque · Fase Preliminar',
    });
  }

  for (let i = 0; i < 4; i++) {
    const home = seeded[i];
    fixtures.push({
      id: `irq_cup_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_irq',
      homeTeamId: home?.id || 'TBD_IRQ_CUP_SEED',
      awayTeamId: 'TBD_IRQ_CUP_PRE',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-12-08`,
      time: '17:00',
      stadiumName: home ? getClubStadiumName(home) : 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa do Iraque · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    const home = seeded[4 + i * 2];
    const away = seeded[5 + i * 2];
    fixtures.push({
      id: `irq_cup_r16_m${4 + i}`,
      round: 2,
      competition: 'wl_cup_irq',
      homeTeamId: home?.id || 'TBD_IRQ_CUP_SEED',
      awayTeamId: away?.id || 'TBD_IRQ_CUP_SEED',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-12-08`,
      time: '17:00',
      stadiumName: home ? getClubStadiumName(home) : 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa do Iraque · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `irq_cup_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_irq',
      homeTeamId: 'TBD_IRQ_CUP_R16',
      awayTeamId: 'TBD_IRQ_CUP_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear + 1}-02-19`,
      time: '17:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa do Iraque · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `irq_cup_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_irq',
      homeTeamId: 'TBD_IRQ_CUP_QF',
      awayTeamId: 'TBD_IRQ_CUP_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear + 1}-04-09`,
      time: '18:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa do Iraque · Semifinal',
    });
  }

  fixtures.push({
    id: 'irq_cup_final',
    round: 5,
    competition: 'wl_cup_irq',
    homeTeamId: 'TBD_IRQ_CUP_SF0',
    awayTeamId: 'TBD_IRQ_CUP_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${splitSeasonYear + 1}-05-25`,
    time: '19:30',
    stadiumName: 'Al-Shaab Stadium',
    cupPhase: 'Grande Final',
    groupName: 'Copa do Iraque · Grande Final',
  });

  const blocked = buildSplitYearBlockedSet('irq_stars', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-10-01`, `${splitSeasonYear + 1}-05-30`);
}

// =========================================================
// 3g8. ÍNDIA: Copa da Índia (Indian Super Cup - 24 clubes: Prelim 16 -> R16 -> QF -> SF -> Final)
// =========================================================
export function generateIndiaCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const proClubs = [...getWorldLeagueClubs(clubs, 'ind_isl')].sort(
    (a, b) => (b.reputation || 0) - (a.reputation || 0) || a.id.localeCompare(b.id)
  );
  const seeded = pseudoShuffle(proClubs.slice(0, 8), splitSeasonYear * 251);
  const nonSeededPro = proClubs.slice(8);
  const extraClubs = clubs.filter((c) => c.id.startsWith('wl_ind_') && getClubWorldLeagueId(c) !== 'ind_isl');
  const prelimPool = pseudoShuffle([...nonSeededPro, ...extraClubs], splitSeasonYear * 257).slice(0, 16);
  const fixtures: Fixture[] = [];

  for (let i = 0; i < Math.min(8, Math.floor(prelimPool.length / 2)); i++) {
    const home = prelimPool[i * 2];
    const away = prelimPool[i * 2 + 1];
    fixtures.push({
      id: `ind_cup_pre_m${i}`,
      round: 1,
      competition: 'wl_cup_ind',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-10-24`,
      time: '16:30',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Fase Preliminar',
      groupName: 'Copa da Índia · Fase Preliminar',
    });
  }

  for (let i = 0; i < Math.min(8, seeded.length); i++) {
    const home = seeded[i];
    fixtures.push({
      id: `ind_cup_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_ind',
      homeTeamId: home.id,
      awayTeamId: 'TBD_IND_CUP_PRE',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-12-12`,
      time: '17:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa da Índia · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `ind_cup_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_ind',
      homeTeamId: 'TBD_IND_CUP_R16',
      awayTeamId: 'TBD_IND_CUP_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear + 1}-02-20`,
      time: '17:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa da Índia · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `ind_cup_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_ind',
      homeTeamId: 'TBD_IND_CUP_QF',
      awayTeamId: 'TBD_IND_CUP_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear + 1}-04-10`,
      time: '18:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa da Índia · Semifinal',
    });
  }

  fixtures.push({
    id: 'ind_cup_final',
    round: 5,
    competition: 'wl_cup_ind',
    homeTeamId: 'TBD_IND_CUP_SF0',
    awayTeamId: 'TBD_IND_CUP_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${splitSeasonYear + 1}-05-26`,
    time: '19:30',
    stadiumName: 'Salt Lake Stadium',
    cupPhase: 'Grande Final',
    groupName: 'Copa da Índia · Grande Final',
  });

  const blocked = buildSplitYearBlockedSet('ind_isl', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-10-01`, `${splitSeasonYear + 1}-05-30`);
}

// =========================================================
// 3g9. BAHREIN: Copa do Bahrein (King's Cup - 16 clubes: Oitavas -> Quartas -> Semifinal -> Final)
// =========================================================
export function generateBahrainCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const proClubs = pseudoShuffle(getWorldLeagueClubs(clubs, 'bhr_premier'), splitSeasonYear * 263);
  const extraClubs = pseudoShuffle(
    clubs.filter((c) => c.id.startsWith('wl_bhr_') && getClubWorldLeagueId(c) !== 'bhr_premier'),
    splitSeasonYear * 269
  );
  const pool = [...proClubs, ...extraClubs].slice(0, 16);
  const fixtures: Fixture[] = [];

  const r16Pairs: Array<[Club, Club]> = [];
  const pairedExtra = Math.min(extraClubs.length, proClubs.length);
  for (let i = 0; i < pairedExtra; i++) {
    r16Pairs.push([proClubs[i], extraClubs[i]]);
  }
  const leftoverPro = proClubs.slice(pairedExtra);
  for (let i = 0; i + 1 < leftoverPro.length; i += 2) {
    r16Pairs.push([leftoverPro[i], leftoverPro[i + 1]]);
  }
  const finalPairs = r16Pairs.length === 8
    ? r16Pairs
    : Array.from({ length: Math.floor(pool.length / 2) }, (_, i) => [pool[i * 2], pool[i * 2 + 1]] as [Club, Club]);

  for (let i = 0; i < Math.min(8, finalPairs.length); i++) {
    const [home, away] = finalPairs[i];
    fixtures.push({
      id: `bhr_cup_r16_m${i}`,
      round: 1,
      competition: 'wl_cup_bhr',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-10-28`,
      time: '19:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa do Bahrein · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `bhr_cup_qf_m${i}`,
      round: 2,
      competition: 'wl_cup_bhr',
      homeTeamId: 'TBD_BHR_CUP_R16',
      awayTeamId: 'TBD_BHR_CUP_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear + 1}-02-06`,
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa do Bahrein · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `bhr_cup_sf_m${i}`,
      round: 3,
      competition: 'wl_cup_bhr',
      homeTeamId: 'TBD_BHR_CUP_QF',
      awayTeamId: 'TBD_BHR_CUP_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear + 1}-03-27`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa do Bahrein · Semifinal',
    });
  }

  fixtures.push({
    id: 'bhr_cup_final',
    round: 4,
    competition: 'wl_cup_bhr',
    homeTeamId: 'TBD_BHR_CUP_SF0',
    awayTeamId: 'TBD_BHR_CUP_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${splitSeasonYear + 1}-05-23`,
    time: '20:00',
    stadiumName: 'Bahrain National Stadium',
    cupPhase: 'Grande Final',
    groupName: 'Copa do Bahrein · Grande Final',
  });

  const blocked = buildSplitYearBlockedSet('bhr_premier', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-10-01`, `${splitSeasonYear + 1}-05-30`);
}

// =========================================================
// 3h. CONCACAF: Copa da Liga Especial (12 clubes: 4 grupos de 3, turno e returno, SF e Final ida e volta)
// =========================================================
const CESP_GROUPS: Array<{ name: string; teamIds: [string, string, string] }> = [
  { name: 'Grupo A', teamIds: ['wl_cesp_est', 'wl_cesp_rch', 'wl_cesp_bel'] },
  { name: 'Grupo B', teamIds: ['wl_cesp_dir', 'wl_cesp_vio', 'wl_cesp_ver'] },
  { name: 'Grupo C', teamIds: ['wl_cesp_moc', 'wl_cesp_def', 'wl_cesp_rob'] },
  { name: 'Grupo D', teamIds: ['wl_cesp_pan', 'wl_cesp_map', 'wl_cesp_tra'] },
];

export function generateConcacafEspecialCupFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const leagueClubs = getWorldLeagueClubs(clubs, 'concacaf_especial');
  const clubById = new Map(leagueClubs.map((c) => [c.id, c]));
  const fixtures: Fixture[] = [];

  const groupDates = [
    `${seasonYear}-03-11`,
    `${seasonYear}-03-25`,
    `${seasonYear}-04-08`,
    `${seasonYear}-04-22`,
    `${seasonYear}-05-13`,
    `${seasonYear}-05-27`,
  ];

  // Turno e returno (6 rodadas, 1 jogo por grupo por rodada = 24 jogos)
  const roundPairings: Array<[number, number]> = [
    [0, 1],
    [1, 2],
    [2, 0],
    [1, 0],
    [2, 1],
    [0, 2],
  ];

  CESP_GROUPS.forEach((group, gIdx) => {
    const resolved = group.teamIds.map((id) => clubById.get(id)).filter((c): c is Club => Boolean(c));
    if (resolved.length < 3) return;
    roundPairings.forEach(([hIdx, aIdx], rIdx) => {
      const home = resolved[hIdx];
      const away = resolved[aIdx];
      fixtures.push({
        id: `cesp_cup_g${gIdx}_r${rIdx + 1}`,
        round: rIdx + 1,
        competition: 'wl_cup_concacaf_esp',
        homeTeamId: home.id,
        awayTeamId: away.id,
        homeScore: null,
        awayScore: null,
        played: false,
        date: groupDates[rIdx],
        time: '20:00',
        stadiumName: getClubStadiumName(home),
        cupPhase: 'Fase de Grupos',
        groupName: group.name,
      });
    });
  });

  // Semifinais (ida e volta — apenas o campeão de cada grupo avança)
  fixtures.push(
    {
      id: 'cesp_cup_sf1_l1',
      round: 7,
      leg: 1,
      competition: 'wl_cup_concacaf_esp',
      homeTeamId: 'TBD_CESP_D1',
      awayTeamId: 'TBD_CESP_A1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-08-12`,
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa da Liga Especial · Semifinal (Ida)',
    },
    {
      id: 'cesp_cup_sf1_l2',
      round: 8,
      leg: 2,
      competition: 'wl_cup_concacaf_esp',
      homeTeamId: 'TBD_CESP_A1',
      awayTeamId: 'TBD_CESP_D1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-08-26`,
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa da Liga Especial · Semifinal (Volta)',
    },
    {
      id: 'cesp_cup_sf2_l1',
      round: 7,
      leg: 1,
      competition: 'wl_cup_concacaf_esp',
      homeTeamId: 'TBD_CESP_C1',
      awayTeamId: 'TBD_CESP_B1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-08-13`,
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa da Liga Especial · Semifinal (Ida)',
    },
    {
      id: 'cesp_cup_sf2_l2',
      round: 8,
      leg: 2,
      competition: 'wl_cup_concacaf_esp',
      homeTeamId: 'TBD_CESP_B1',
      awayTeamId: 'TBD_CESP_C1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-08-27`,
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa da Liga Especial · Semifinal (Volta)',
    },
    // Grande Final (ida e volta)
    {
      id: 'cesp_cup_final_l1',
      round: 9,
      leg: 1,
      competition: 'wl_cup_concacaf_esp',
      homeTeamId: 'TBD_CESP_SF2',
      awayTeamId: 'TBD_CESP_SF1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-11-04`,
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Grande Final',
      groupName: 'Copa da Liga Especial · Final (Ida)',
    },
    {
      id: 'cesp_cup_final_l2',
      round: 10,
      leg: 2,
      competition: 'wl_cup_concacaf_esp',
      homeTeamId: 'TBD_CESP_SF1',
      awayTeamId: 'TBD_CESP_SF2',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-11-18`,
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Grande Final',
      groupName: 'Copa da Liga Especial · Final (Volta)',
    }
  );

  const blocked = buildJanDecBlockedSet(['concacaf_especial'], seasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${seasonYear}-03-04`, `${seasonYear}-11-28`);
}

// =========================================================
// 4. EGITO: Copa do Egito (40 clubes: 20 Premier League + 20 Extras)
// =========================================================
export function generateEgyptCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const proClubs = [...getWorldLeagueClubs(clubs, 'egy_premier')].sort(
    (a, b) => (b.reputation || 0) - (a.reputation || 0) || a.id.localeCompare(b.id)
  );
  const proIds = new Set(proClubs.map((c) => c.id));
  const extraClubs = clubs.filter(
    (c) => c.id.startsWith('wl_egy_') && !proIds.has(c.id)
  );
  const shuffledPro = pseudoShuffle(proClubs, splitSeasonYear * 131);
  const shuffledExtra = pseudoShuffle(extraClubs, splitSeasonYear * 137);
  const fixtures: Fixture[] = [];

  const prelimPool = shuffledExtra.slice(0, 16);
  const directExtra = shuffledExtra.slice(16, 20);

  for (let i = 0; i < Math.min(8, Math.floor(prelimPool.length / 2)); i++) {
    const home = prelimPool[i * 2];
    const away = prelimPool[i * 2 + 1];
    fixtures.push({
      id: `egy_ec_pre_m${i}`,
      round: 1,
      competition: 'wl_cup_egy',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-09-23`,
      time: '18:30',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase',
      groupName: 'Copa do Egito · 1ª Fase (16 clubes)',
    });
  }

  const seededPro = shuffledPro.slice(0, 8);
  for (let i = 0; i < 8; i++) {
    const home = seededPro[i];
    fixtures.push({
      id: `egy_ec_r32_m${i}`,
      round: 2,
      competition: 'wl_cup_egy',
      homeTeamId: home?.id || 'TBD_EGY_EC_SEED',
      awayTeamId: 'TBD_EGY_EC_PRE',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-11-04`,
      time: '19:00',
      stadiumName: home ? getClubStadiumName(home) : 'Estádio a definir',
      cupPhase: '16-avos de Final',
      groupName: 'Copa do Egito · 16-avos de Final (32 clubes)',
    });
  }

  const remainingPro = shuffledPro.slice(8, 20);
  const directR32Pairs: Array<[Club, Club]> = [];
  for (let i = 0; i < directExtra.length && i < remainingPro.length; i++) {
    directR32Pairs.push([remainingPro[i], directExtra[i]]);
  }
  const leftoverPro = remainingPro.slice(directExtra.length);
  for (let i = 0; i + 1 < leftoverPro.length; i += 2) {
    directR32Pairs.push([leftoverPro[i], leftoverPro[i + 1]]);
  }

  for (let i = 0; i < Math.min(8, directR32Pairs.length); i++) {
    const [home, away] = directR32Pairs[i];
    fixtures.push({
      id: `egy_ec_r32_m${i + 8}`,
      round: 2,
      competition: 'wl_cup_egy',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-11-04`,
      time: '19:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '16-avos de Final',
      groupName: 'Copa do Egito · 16-avos de Final (32 clubes)',
    });
  }

  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `egy_ec_r16_m${i}`,
      round: 3,
      competition: 'wl_cup_egy',
      homeTeamId: 'TBD_EGY_EC_R32',
      awayTeamId: 'TBD_EGY_EC_R32',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-01-06`,
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa do Egito · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `egy_ec_qf_m${i}`,
      round: 4,
      competition: 'wl_cup_egy',
      homeTeamId: 'TBD_EGY_EC_R16',
      awayTeamId: 'TBD_EGY_EC_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-17`,
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa do Egito · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `egy_ec_sf_m${i}`,
      round: 5,
      competition: 'wl_cup_egy',
      homeTeamId: 'TBD_EGY_EC_QF',
      awayTeamId: 'TBD_EGY_EC_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-07`,
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa do Egito · Semifinal',
    });
  }

  fixtures.push({
    id: 'egy_ec_final',
    round: 6,
    competition: 'wl_cup_egy',
    homeTeamId: 'TBD_EGY_EC_SF0',
    awayTeamId: 'TBD_EGY_EC_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-19`,
    time: '19:30',
    stadiumName: 'Cairo International Stadium (Cairo)',
    cupPhase: 'Grande Final',
    groupName: 'Copa do Egito · Grande Final',
  });

  const blocked = buildSplitYearBlockedSet('egy_premier', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-09-01`, `${nextYear}-05-28`);
}

// =========================================================
// 5. MARROCOS: Coupe du Trône (32 clubes: 16 Botola Pro + 16 extras)
// =========================================================
export function generateMoroccoCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const botola = getWorldLeagueClubs(clubs, 'mar_botola');
  const botolaIds = new Set(botola.map((c) => c.id));
  const extraClubs = clubs.filter(
    (c) => c.id.startsWith('wl_mar_') && !botolaIds.has(c.id)
  );
  const shuffledBotola = pseudoShuffle(botola, splitSeasonYear * 137);
  const shuffledExtra = pseudoShuffle(extraClubs, splitSeasonYear * 139);
  const fixtures: Fixture[] = [];

  const r32Pairs: Array<[Club, Club]> = [];
  if (shuffledBotola.length >= 16 && shuffledExtra.length >= 16) {
    for (let i = 0; i < 16; i++) {
      const home = i % 2 === 0 ? shuffledBotola[i] : shuffledExtra[i];
      const away = i % 2 === 0 ? shuffledExtra[i] : shuffledBotola[i];
      r32Pairs.push([home, away]);
    }
  } else {
    const pool = [...shuffledBotola, ...shuffledExtra];
    for (let i = 0; i < 16 && i * 2 + 1 < pool.length; i++) {
      r32Pairs.push([pool[i * 2], pool[i * 2 + 1]]);
    }
  }

  for (let i = 0; i < r32Pairs.length; i++) {
    const [home, away] = r32Pairs[i];
    fixtures.push({
      id: `mar_ct_r32_m${i}`,
      round: 1,
      competition: 'wl_cup_mar',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-10-14`,
      time: '20:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '16-avos de Final',
      groupName: 'Coupe du Trône · 16-avos de Final (32 clubes)',
    });
  }

  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `mar_ct_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_mar',
      homeTeamId: 'TBD_MAR_CT_R32',
      awayTeamId: 'TBD_MAR_CT_R32',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-12-09`,
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Coupe du Trône · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `mar_ct_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_mar',
      homeTeamId: 'TBD_MAR_CT_R16',
      awayTeamId: 'TBD_MAR_CT_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-10`,
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Coupe du Trône · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `mar_ct_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_mar',
      homeTeamId: 'TBD_MAR_CT_QF',
      awayTeamId: 'TBD_MAR_CT_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-07`,
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Coupe du Trône · Semifinal',
    });
  }

  fixtures.push({
    id: 'mar_ct_final',
    round: 5,
    competition: 'wl_cup_mar',
    homeTeamId: 'TBD_MAR_CT_SF0',
    awayTeamId: 'TBD_MAR_CT_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-19`,
    time: '20:00',
    stadiumName: 'Stade Prince Moulay Abdellah (Rabat)',
    cupPhase: 'Grande Final',
    groupName: 'Coupe du Trône · Grande Final em Rabat',
  });

  const blocked = buildSplitYearBlockedSet('mar_botola', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-09-15`, `${nextYear}-05-28`);
}

// =========================================================
// 5b. ARGÉLIA: Coupe d'Algérie (32 clubes: 16 Ligue 1 + 16 extras)
// =========================================================
export function generateAlgeriaCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const ligue1 = getWorldLeagueClubs(clubs, 'alg_ligue1');
  const ligue1Ids = new Set(ligue1.map((c) => c.id));
  const extraClubs = clubs.filter(
    (c) => c.id.startsWith('wl_alg_') && !ligue1Ids.has(c.id)
  );
  const shuffledLigue1 = pseudoShuffle(ligue1, splitSeasonYear * 149);
  const shuffledExtra = pseudoShuffle(extraClubs, splitSeasonYear * 151);
  const fixtures: Fixture[] = [];

  const r32Pairs: Array<[Club, Club]> = [];
  if (shuffledLigue1.length >= 16 && shuffledExtra.length >= 16) {
    for (let i = 0; i < 16; i++) {
      const home = i % 2 === 0 ? shuffledLigue1[i] : shuffledExtra[i];
      const away = i % 2 === 0 ? shuffledExtra[i] : shuffledLigue1[i];
      r32Pairs.push([home, away]);
    }
  } else {
    const pool = [...shuffledLigue1, ...shuffledExtra];
    for (let i = 0; i < 16 && i * 2 + 1 < pool.length; i++) {
      r32Pairs.push([pool[i * 2], pool[i * 2 + 1]]);
    }
  }

  for (let i = 0; i < r32Pairs.length; i++) {
    const [home, away] = r32Pairs[i];
    fixtures.push({
      id: `alg_ca_r32_m${i}`,
      round: 1,
      competition: 'wl_cup_alg',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-10-14`,
      time: '20:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '16-avos de Final',
      groupName: "Coupe d'Algérie · 16-avos de Final (32 clubes)",
    });
  }

  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `alg_ca_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_alg',
      homeTeamId: 'TBD_ALG_CA_R32',
      awayTeamId: 'TBD_ALG_CA_R32',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-12-09`,
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: "Coupe d'Algérie · Oitavas de Final",
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `alg_ca_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_alg',
      homeTeamId: 'TBD_ALG_CA_R16',
      awayTeamId: 'TBD_ALG_CA_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-10`,
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: "Coupe d'Algérie · Quartas de Final",
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `alg_ca_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_alg',
      homeTeamId: 'TBD_ALG_CA_QF',
      awayTeamId: 'TBD_ALG_CA_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-07`,
      time: '20:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: "Coupe d'Algérie · Semifinal",
    });
  }

  fixtures.push({
    id: 'alg_ca_final',
    round: 5,
    competition: 'wl_cup_alg',
    homeTeamId: 'TBD_ALG_CA_SF0',
    awayTeamId: 'TBD_ALG_CA_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-19`,
    time: '20:00',
    stadiumName: 'Stade Nelson Mandela (Argel)',
    cupPhase: 'Grande Final',
    groupName: "Coupe d'Algérie · Grande Final em Argel",
  });

  const blocked = buildSplitYearBlockedSet('alg_ligue1', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-09-15`, `${nextYear}-05-28`);
}

// =========================================================
// 5c. ÁFRICA DO SUL: Nedbank Cup (32 clubes: 16 PSL + 16 extras)
// =========================================================
export function generateSouthAfricaCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const psl = getWorldLeagueClubs(clubs, 'rsa_psl');
  const pslIds = new Set(psl.map((c) => c.id));
  const extraClubs = clubs.filter(
    (c) => c.id.startsWith('wl_rsa_') && !pslIds.has(c.id)
  );
  const shuffledPsl = pseudoShuffle(psl, splitSeasonYear * 157);
  const shuffledExtra = pseudoShuffle(extraClubs, splitSeasonYear * 163);
  const fixtures: Fixture[] = [];

  const r32Pairs: Array<[Club, Club]> = [];
  if (shuffledPsl.length >= 16 && shuffledExtra.length >= 16) {
    for (let i = 0; i < 16; i++) {
      const home = i % 2 === 0 ? shuffledPsl[i] : shuffledExtra[i];
      const away = i % 2 === 0 ? shuffledExtra[i] : shuffledPsl[i];
      r32Pairs.push([home, away]);
    }
  } else {
    const pool = [...shuffledPsl, ...shuffledExtra];
    for (let i = 0; i < 16 && i * 2 + 1 < pool.length; i++) {
      r32Pairs.push([pool[i * 2], pool[i * 2 + 1]]);
    }
  }

  for (let i = 0; i < r32Pairs.length; i++) {
    const [home, away] = r32Pairs[i];
    fixtures.push({
      id: `rsa_nc_r32_m${i}`,
      round: 1,
      competition: 'wl_cup_rsa',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-10-14`,
      time: '19:30',
      stadiumName: getClubStadiumName(home),
      cupPhase: '16-avos de Final',
      groupName: 'Nedbank Cup · 16-avos de Final (32 clubes)',
    });
  }

  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `rsa_nc_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_rsa',
      homeTeamId: 'TBD_RSA_NC_R32',
      awayTeamId: 'TBD_RSA_NC_R32',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-12-09`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Nedbank Cup · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `rsa_nc_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_rsa',
      homeTeamId: 'TBD_RSA_NC_R16',
      awayTeamId: 'TBD_RSA_NC_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-10`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Nedbank Cup · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `rsa_nc_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_rsa',
      homeTeamId: 'TBD_RSA_NC_QF',
      awayTeamId: 'TBD_RSA_NC_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-07`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Nedbank Cup · Semifinal',
    });
  }

  fixtures.push({
    id: 'rsa_nc_final',
    round: 5,
    competition: 'wl_cup_rsa',
    homeTeamId: 'TBD_RSA_NC_SF0',
    awayTeamId: 'TBD_RSA_NC_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-19`,
    time: '18:00',
    stadiumName: 'FNB Stadium (Joanesburgo)',
    cupPhase: 'Grande Final',
    groupName: 'Nedbank Cup · Grande Final em Joanesburgo',
  });

  const blocked = buildSplitYearBlockedSet('rsa_psl', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-09-15`, `${nextYear}-05-28`);
}

// =========================================================
// 5d. TUNÍSIA: Tunisian Cup / Coupe de Tunisie (32 clubes: 16 Ligue 1 + 16 extras)
// =========================================================
export function generateTunisiaCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const ligue1 = getWorldLeagueClubs(clubs, 'tun_ligue1');
  const ligue1Ids = new Set(ligue1.map((c) => c.id));
  const extraClubs = clubs.filter(
    (c) => c.id.startsWith('wl_tun_') && !ligue1Ids.has(c.id)
  );
  const shuffledLigue1 = pseudoShuffle(ligue1, splitSeasonYear * 167);
  const shuffledExtra = pseudoShuffle(extraClubs, splitSeasonYear * 173);
  const fixtures: Fixture[] = [];

  const r32Pairs: Array<[Club, Club]> = [];
  if (shuffledLigue1.length >= 16 && shuffledExtra.length >= 16) {
    for (let i = 0; i < 16; i++) {
      const home = i % 2 === 0 ? shuffledLigue1[i] : shuffledExtra[i];
      const away = i % 2 === 0 ? shuffledExtra[i] : shuffledLigue1[i];
      r32Pairs.push([home, away]);
    }
  } else {
    const pool = [...shuffledLigue1, ...shuffledExtra];
    for (let i = 0; i < 16 && i * 2 + 1 < pool.length; i++) {
      r32Pairs.push([pool[i * 2], pool[i * 2 + 1]]);
    }
  }

  for (let i = 0; i < r32Pairs.length; i++) {
    const [home, away] = r32Pairs[i];
    fixtures.push({
      id: `tun_ct_r32_m${i}`,
      round: 1,
      competition: 'wl_cup_tun',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-10-14`,
      time: '19:30',
      stadiumName: getClubStadiumName(home),
      cupPhase: '16-avos de Final',
      groupName: 'Copa da Tunísia · 16-avos de Final (32 clubes)',
    });
  }

  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `tun_ct_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_tun',
      homeTeamId: 'TBD_TUN_CT_R32',
      awayTeamId: 'TBD_TUN_CT_R32',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-12-09`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa da Tunísia · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `tun_ct_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_tun',
      homeTeamId: 'TBD_TUN_CT_R16',
      awayTeamId: 'TBD_TUN_CT_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-10`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa da Tunísia · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `tun_ct_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_tun',
      homeTeamId: 'TBD_TUN_CT_QF',
      awayTeamId: 'TBD_TUN_CT_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-07`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa da Tunísia · Semifinal',
    });
  }

  fixtures.push({
    id: 'tun_ct_final',
    round: 5,
    competition: 'wl_cup_tun',
    homeTeamId: 'TBD_TUN_CT_SF0',
    awayTeamId: 'TBD_TUN_CT_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-19`,
    time: '18:00',
    stadiumName: 'Stade Olympique Hammadi Agrebi (Radès)',
    cupPhase: 'Grande Final',
    groupName: 'Copa da Tunísia · Grande Final em Radès',
  });

  const blocked = buildSplitYearBlockedSet('tun_ligue1', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-09-15`, `${nextYear}-05-28`);
}

// =========================================================
// 5e. TANZÂNIA: Federation Cup (32 clubes: 16 Premier League + 16 extras)
// =========================================================
export function generateTanzaniaCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const premier = getWorldLeagueClubs(clubs, 'tan_premier');
  const premierIds = new Set(premier.map((c) => c.id));
  const extraClubs = clubs.filter(
    (c) => c.id.startsWith('wl_tan_') && !premierIds.has(c.id)
  );
  const shuffledPremier = pseudoShuffle(premier, splitSeasonYear * 179);
  const shuffledExtra = pseudoShuffle(extraClubs, splitSeasonYear * 181);
  const fixtures: Fixture[] = [];

  const r32Pairs: Array<[Club, Club]> = [];
  if (shuffledPremier.length >= 16 && shuffledExtra.length >= 16) {
    for (let i = 0; i < 16; i++) {
      const home = i % 2 === 0 ? shuffledPremier[i] : shuffledExtra[i];
      const away = i % 2 === 0 ? shuffledExtra[i] : shuffledPremier[i];
      r32Pairs.push([home, away]);
    }
  } else {
    const pool = [...shuffledPremier, ...shuffledExtra];
    for (let i = 0; i < 16 && i * 2 + 1 < pool.length; i++) {
      r32Pairs.push([pool[i * 2], pool[i * 2 + 1]]);
    }
  }

  for (let i = 0; i < r32Pairs.length; i++) {
    const [home, away] = r32Pairs[i];
    fixtures.push({
      id: `tan_fc_r32_m${i}`,
      round: 1,
      competition: 'wl_cup_tan',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-10-14`,
      time: '19:30',
      stadiumName: getClubStadiumName(home),
      cupPhase: '16-avos de Final',
      groupName: 'Copa da Tanzânia · 16-avos de Final (32 clubes)',
    });
  }

  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `tan_fc_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_tan',
      homeTeamId: 'TBD_TAN_FC_R32',
      awayTeamId: 'TBD_TAN_FC_R32',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-12-09`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa da Tanzânia · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `tan_fc_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_tan',
      homeTeamId: 'TBD_TAN_FC_R16',
      awayTeamId: 'TBD_TAN_FC_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-10`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa da Tanzânia · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `tan_fc_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_tan',
      homeTeamId: 'TBD_TAN_FC_QF',
      awayTeamId: 'TBD_TAN_FC_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-07`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa da Tanzânia · Semifinal',
    });
  }

  fixtures.push({
    id: 'tan_fc_final',
    round: 5,
    competition: 'wl_cup_tan',
    homeTeamId: 'TBD_TAN_FC_SF0',
    awayTeamId: 'TBD_TAN_FC_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-19`,
    time: '18:00',
    stadiumName: 'Benjamin Mkapa National Stadium (Dar es Salaam)',
    cupPhase: 'Grande Final',
    groupName: 'Copa da Tanzânia · Grande Final em Dar es Salaam',
  });

  const blocked = buildSplitYearBlockedSet('tan_premier', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-09-15`, `${nextYear}-05-28`);
}

// =========================================================
// 5f. RD CONGO: Coupe du Congo / Copa da RD do Congo (32 clubes: 20 Linafoot + 12 Extra)
// =========================================================
export function generateDrCongoCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const linafoot = getWorldLeagueClubs(clubs, 'cod_linafoot');
  const linafootIds = new Set(linafoot.map((c) => c.id));
  const extraClubs = clubs.filter(
    (c) => c.id.startsWith('wl_cod_') && !linafootIds.has(c.id)
  );
  const shuffledLinafoot = pseudoShuffle(linafoot, splitSeasonYear * 191);
  const shuffledExtra = pseudoShuffle(extraClubs, splitSeasonYear * 193);
  const fixtures: Fixture[] = [];

  const r32Pairs: Array<[Club, Club]> = [];
  if (shuffledLinafoot.length >= 20 && shuffledExtra.length >= 12) {
    for (let i = 0; i < 12; i++) {
      const home = i % 2 === 0 ? shuffledLinafoot[i] : shuffledExtra[i];
      const away = i % 2 === 0 ? shuffledExtra[i] : shuffledLinafoot[i];
      r32Pairs.push([home, away]);
    }
    for (let i = 0; i < 4; i++) {
      r32Pairs.push([shuffledLinafoot[12 + i * 2], shuffledLinafoot[12 + i * 2 + 1]]);
    }
  } else {
    const pool = [...shuffledLinafoot, ...shuffledExtra];
    for (let i = 0; i < 16 && i * 2 + 1 < pool.length; i++) {
      r32Pairs.push([pool[i * 2], pool[i * 2 + 1]]);
    }
  }

  for (let i = 0; i < r32Pairs.length; i++) {
    const [home, away] = r32Pairs[i];
    fixtures.push({
      id: `cod_cc_r32_m${i}`,
      round: 1,
      competition: 'wl_cup_cod',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-10-14`,
      time: '19:30',
      stadiumName: getClubStadiumName(home),
      cupPhase: '16-avos de Final',
      groupName: 'Copa da RD do Congo · 16-avos de Final (32 clubes)',
    });
  }

  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `cod_cc_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_cod',
      homeTeamId: 'TBD_COD_CC_R32',
      awayTeamId: 'TBD_COD_CC_R32',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-12-09`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa da RD do Congo · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `cod_cc_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_cod',
      homeTeamId: 'TBD_COD_CC_R16',
      awayTeamId: 'TBD_COD_CC_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-10`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa da RD do Congo · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `cod_cc_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_cod',
      homeTeamId: 'TBD_COD_CC_QF',
      awayTeamId: 'TBD_COD_CC_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-07`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa da RD do Congo · Semifinal',
    });
  }

  fixtures.push({
    id: 'cod_cc_final',
    round: 5,
    competition: 'wl_cup_cod',
    homeTeamId: 'TBD_COD_CC_SF0',
    awayTeamId: 'TBD_COD_CC_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-19`,
    time: '18:00',
    stadiumName: 'Stade des Martyrs (Kinshasa)',
    cupPhase: 'Grande Final',
    groupName: 'Copa da RD do Congo · Grande Final em Kinshasa',
  });

  const blocked = buildSplitYearBlockedSet('cod_linafoot', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-09-15`, `${nextYear}-05-28`);
}

// =========================================================
// 5g. ANGOLA: Taça de Angola (32 clubes: 16 Girabola + 16 Extra)
// =========================================================
export function generateAngolaCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const girabola = getWorldLeagueClubs(clubs, 'ang_girabola');
  const girabolaIds = new Set(girabola.map((c) => c.id));
  const extraClubs = clubs.filter(
    (c) => c.id.startsWith('wl_ang_') && !girabolaIds.has(c.id)
  );
  const shuffledGirabola = pseudoShuffle(girabola, splitSeasonYear * 197);
  const shuffledExtra = pseudoShuffle(extraClubs, splitSeasonYear * 199);
  const fixtures: Fixture[] = [];

  const r32Pairs: Array<[Club, Club]> = [];
  if (shuffledGirabola.length >= 16 && shuffledExtra.length >= 16) {
    for (let i = 0; i < 16; i++) {
      const home = i % 2 === 0 ? shuffledGirabola[i] : shuffledExtra[i];
      const away = i % 2 === 0 ? shuffledExtra[i] : shuffledGirabola[i];
      r32Pairs.push([home, away]);
    }
  } else {
    const pool = [...shuffledGirabola, ...shuffledExtra];
    for (let i = 0; i < 16 && i * 2 + 1 < pool.length; i++) {
      r32Pairs.push([pool[i * 2], pool[i * 2 + 1]]);
    }
  }

  for (let i = 0; i < r32Pairs.length; i++) {
    const [home, away] = r32Pairs[i];
    fixtures.push({
      id: `ang_ta_r32_m${i}`,
      round: 1,
      competition: 'wl_cup_ang',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-10-14`,
      time: '19:30',
      stadiumName: getClubStadiumName(home),
      cupPhase: '16-avos de Final',
      groupName: 'Taça de Angola · 16-avos de Final (32 clubes)',
    });
  }

  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `ang_ta_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_ang',
      homeTeamId: 'TBD_ANG_TA_R32',
      awayTeamId: 'TBD_ANG_TA_R32',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-12-09`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Taça de Angola · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `ang_ta_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_ang',
      homeTeamId: 'TBD_ANG_TA_R16',
      awayTeamId: 'TBD_ANG_TA_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-10`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Taça de Angola · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `ang_ta_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_ang',
      homeTeamId: 'TBD_ANG_TA_QF',
      awayTeamId: 'TBD_ANG_TA_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-07`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Taça de Angola · Semifinal',
    });
  }

  fixtures.push({
    id: 'ang_ta_final',
    round: 5,
    competition: 'wl_cup_ang',
    homeTeamId: 'TBD_ANG_TA_SF0',
    awayTeamId: 'TBD_ANG_TA_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-19`,
    time: '18:00',
    stadiumName: 'Estádio 11 de Novembro (Luanda)',
    cupPhase: 'Grande Final',
    groupName: 'Taça de Angola · Grande Final em Luanda',
  });

  const blocked = buildSplitYearBlockedSet('ang_girabola', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-09-15`, `${nextYear}-05-28`);
}

// =========================================================
// 5h. SUDÃO: Copa do Sudão / Sudan Cup (32 clubes: mesmos 32 da Sudan Premier League)
// =========================================================
export function generateSudanCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const sudanClubs = getWorldLeagueClubs(clubs, 'sud_premier');
  const shuffled = pseudoShuffle(sudanClubs, splitSeasonYear * 211);
  const fixtures: Fixture[] = [];

  for (let i = 0; i < 16 && i * 2 + 1 < shuffled.length; i++) {
    const home = shuffled[i * 2];
    const away = shuffled[i * 2 + 1];
    fixtures.push({
      id: `sud_sc_r32_m${i}`,
      round: 1,
      competition: 'wl_cup_sud',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-10-14`,
      time: '19:30',
      stadiumName: getClubStadiumName(home),
      cupPhase: '16-avos de Final',
      groupName: 'Copa do Sudão · 16-avos de Final (32 clubes)',
    });
  }

  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `sud_sc_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_sud',
      homeTeamId: 'TBD_SUD_SC_R32',
      awayTeamId: 'TBD_SUD_SC_R32',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-12-09`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa do Sudão · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `sud_sc_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_sud',
      homeTeamId: 'TBD_SUD_SC_R16',
      awayTeamId: 'TBD_SUD_SC_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-10`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa do Sudão · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `sud_sc_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_sud',
      homeTeamId: 'TBD_SUD_SC_QF',
      awayTeamId: 'TBD_SUD_SC_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-07`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa do Sudão · Semifinal',
    });
  }

  fixtures.push({
    id: 'sud_sc_final',
    round: 5,
    competition: 'wl_cup_sud',
    homeTeamId: 'TBD_SUD_SC_SF0',
    awayTeamId: 'TBD_SUD_SC_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-19`,
    time: '18:30',
    stadiumName: 'Al-Merreikh Stadium (Omdurman)',
    cupPhase: 'Grande Final',
    groupName: 'Copa do Sudão · Grande Final em Omdurman',
  });

  const blocked = buildSplitYearBlockedSet('sud_premier', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-09-15`, `${nextYear}-05-28`);
}

// =========================================================
// 5h-nz. NOVA ZELÂNDIA: Copa da Nova Zelândia (todos os 30 clubes da liga)
// 2 cabeças de chave avançam direto às Oitavas; 28 clubes disputam a 1ª Fase (14 jogos)
// =========================================================
export function generateNewZealandCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const nzClubs = getWorldLeagueClubs(clubs, 'nzl_national');
  if (nzClubs.length < 16) return [];

  const sortedByRep = [...nzClubs].sort((a, b) => {
    if (b.reputation !== a.reputation) return b.reputation - a.reputation;
    return a.id.localeCompare(b.id);
  });
  const bye1 = sortedByRep[0];
  const bye2 = sortedByRep[1];
  const prePool = pseudoShuffle(sortedByRep.slice(2), splitSeasonYear * 313);
  const fixtures: Fixture[] = [];

  for (let i = 0; i < 14 && i * 2 + 1 < prePool.length; i++) {
    const home = prePool[i * 2];
    const away = prePool[i * 2 + 1];
    fixtures.push({
      id: `nzl_cup_pre_m${i}`,
      round: 1,
      competition: 'wl_cup_nzl',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-09-30`,
      time: '15:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase',
      groupName: 'Copa da Nova Zelândia · 1ª Fase (30 clubes)',
    });
  }

  for (let i = 0; i < 8; i++) {
    const isBye1 = i === 0;
    const isBye2 = i === 4;
    const preHome = isBye1 ? bye1.id : isBye2 ? bye2.id : 'TBD_NZL_CUP_PRE';
    const preStadium = isBye1
      ? getClubStadiumName(bye1)
      : isBye2
      ? getClubStadiumName(bye2)
      : 'Estádio a definir';
    fixtures.push({
      id: `nzl_cup_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_nzl',
      homeTeamId: preHome,
      awayTeamId: 'TBD_NZL_CUP_PRE',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-11-18`,
      time: '15:00',
      stadiumName: preStadium,
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa da Nova Zelândia · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `nzl_cup_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_nzl',
      homeTeamId: 'TBD_NZL_CUP_R16',
      awayTeamId: 'TBD_NZL_CUP_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-03`,
      time: '15:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa da Nova Zelândia · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `nzl_cup_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_nzl',
      homeTeamId: 'TBD_NZL_CUP_QF',
      awayTeamId: 'TBD_NZL_CUP_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-03-31`,
      time: '15:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa da Nova Zelândia · Semifinal',
    });
  }

  fixtures.push({
    id: 'nzl_cup_final',
    round: 5,
    competition: 'wl_cup_nzl',
    homeTeamId: 'TBD_NZL_CUP_SF0',
    awayTeamId: 'TBD_NZL_CUP_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-22`,
    time: '15:00',
    stadiumName: 'Kiwitea Street (Auckland)',
    cupPhase: 'Grande Final',
    groupName: 'Copa da Nova Zelândia · Grande Final',
  });

  const blocked = buildSplitYearBlockedSet('nzl_national', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-09-10`, `${nextYear}-05-28`);
}

// =========================================================
// 5i. SENEGAL: Coupe du Sénégal / Copa do Senegal (32 clubes: 16 Ligue 1 + 16 convidados)
// =========================================================
export function generateSenegalCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const ligue1 = getWorldLeagueClubs(clubs, 'sen_ligue1');
  const ligue1Ids = new Set(ligue1.map((c) => c.id));
  const extraClubs = clubs.filter(
    (c) => c.id.startsWith('wl_sen_') && !ligue1Ids.has(c.id)
  );
  const shuffledLigue1 = pseudoShuffle(ligue1, splitSeasonYear * 223);
  const shuffledExtra = pseudoShuffle(extraClubs, splitSeasonYear * 227);
  const fixtures: Fixture[] = [];

  const r32Pairs: Array<[Club, Club]> = [];
  if (shuffledLigue1.length >= 16 && shuffledExtra.length >= 16) {
    for (let i = 0; i < 16; i++) {
      const home = i % 2 === 0 ? shuffledLigue1[i] : shuffledExtra[i];
      const away = i % 2 === 0 ? shuffledExtra[i] : shuffledLigue1[i];
      r32Pairs.push([home, away]);
    }
  } else {
    const pool = [...shuffledLigue1, ...shuffledExtra];
    for (let i = 0; i < 16 && i * 2 + 1 < pool.length; i++) {
      r32Pairs.push([pool[i * 2], pool[i * 2 + 1]]);
    }
  }

  for (let i = 0; i < r32Pairs.length; i++) {
    const [home, away] = r32Pairs[i];
    fixtures.push({
      id: `sen_cs_r32_m${i}`,
      round: 1,
      competition: 'wl_cup_sen',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-10-14`,
      time: '17:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '16-avos de Final',
      groupName: 'Copa do Senegal · 16-avos de Final (32 clubes)',
    });
  }

  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `sen_cs_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_sen',
      homeTeamId: 'TBD_SEN_CS_R32',
      awayTeamId: 'TBD_SEN_CS_R32',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-12-09`,
      time: '17:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa do Senegal · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `sen_cs_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_sen',
      homeTeamId: 'TBD_SEN_CS_R16',
      awayTeamId: 'TBD_SEN_CS_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-10`,
      time: '17:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa do Senegal · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `sen_cs_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_sen',
      homeTeamId: 'TBD_SEN_CS_QF',
      awayTeamId: 'TBD_SEN_CS_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-07`,
      time: '17:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa do Senegal · Semifinal',
    });
  }

  fixtures.push({
    id: 'sen_cs_final',
    round: 5,
    competition: 'wl_cup_sen',
    homeTeamId: 'TBD_SEN_CS_SF0',
    awayTeamId: 'TBD_SEN_CS_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-19`,
    time: '17:00',
    stadiumName: 'Stade Léopold Sédar Senghor (Dakar)',
    cupPhase: 'Grande Final',
    groupName: 'Copa do Senegal · Grande Final em Dakar',
  });

  const blocked = buildSplitYearBlockedSet('sen_ligue1', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-09-15`, `${nextYear}-05-28`);
}

// =========================================================
// 5j. NIGÉRIA: Copa da Nigéria / Nigeria FA Cup (32 clubes: 20 NPFL + 12 Extra)
// =========================================================
export function generateNigeriaCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const npfl = getWorldLeagueClubs(clubs, 'nga_npfl');
  const npflIds = new Set(npfl.map((c) => c.id));
  const extraClubs = clubs.filter(
    (c) => c.id.startsWith('wl_nga_') && !npflIds.has(c.id)
  );
  const shuffledNpfl = pseudoShuffle(npfl, splitSeasonYear * 229);
  const shuffledExtra = pseudoShuffle(extraClubs, splitSeasonYear * 233);
  const fixtures: Fixture[] = [];

  const r32Pairs: Array<[Club, Club]> = [];
  if (shuffledNpfl.length >= 20 && shuffledExtra.length >= 12) {
    for (let i = 0; i < 12; i++) {
      const home = i % 2 === 0 ? shuffledNpfl[i] : shuffledExtra[i];
      const away = i % 2 === 0 ? shuffledExtra[i] : shuffledNpfl[i];
      r32Pairs.push([home, away]);
    }
    for (let i = 0; i < 4; i++) {
      r32Pairs.push([shuffledNpfl[12 + i * 2], shuffledNpfl[12 + i * 2 + 1]]);
    }
  } else {
    const pool = [...shuffledNpfl, ...shuffledExtra];
    for (let i = 0; i < 16 && i * 2 + 1 < pool.length; i++) {
      r32Pairs.push([pool[i * 2], pool[i * 2 + 1]]);
    }
  }

  for (let i = 0; i < r32Pairs.length; i++) {
    const [home, away] = r32Pairs[i];
    fixtures.push({
      id: `nga_fc_r32_m${i}`,
      round: 1,
      competition: 'wl_cup_nga',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-10-14`,
      time: '16:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '16-avos de Final',
      groupName: 'Copa da Nigéria · 16-avos de Final (32 clubes)',
    });
  }

  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `nga_fc_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_nga',
      homeTeamId: 'TBD_NGA_FC_R32',
      awayTeamId: 'TBD_NGA_FC_R32',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-12-09`,
      time: '16:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa da Nigéria · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `nga_fc_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_nga',
      homeTeamId: 'TBD_NGA_FC_R16',
      awayTeamId: 'TBD_NGA_FC_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-10`,
      time: '16:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa da Nigéria · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `nga_fc_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_nga',
      homeTeamId: 'TBD_NGA_FC_QF',
      awayTeamId: 'TBD_NGA_FC_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-07`,
      time: '16:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa da Nigéria · Semifinal',
    });
  }

  fixtures.push({
    id: 'nga_fc_final',
    round: 5,
    competition: 'wl_cup_nga',
    homeTeamId: 'TBD_NGA_FC_SF0',
    awayTeamId: 'TBD_NGA_FC_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-19`,
    time: '16:00',
    stadiumName: 'Moshood Abiola National Stadium (Abuja)',
    cupPhase: 'Grande Final',
    groupName: 'Copa da Nigéria · Grande Final em Abuja',
  });

  const blocked = buildSplitYearBlockedSet('nga_npfl', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-09-15`, `${nextYear}-05-28`);
}

// =========================================================
// 5k. MOÇAMBIQUE: Taça de Moçambique (16 clubes: 14 Moçambola + 2 Extra)
// =========================================================
export function generateMozambiqueCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const mocambola = getWorldLeagueClubs(clubs, 'moz_mocambola');
  const mocambolaIds = new Set(mocambola.map((c) => c.id));
  const extraClubs = clubs.filter(
    (c) => c.id.startsWith('wl_moz_') && !mocambolaIds.has(c.id)
  );
  const shuffledMoc = pseudoShuffle(mocambola, splitSeasonYear * 239);
  const shuffledExtra = pseudoShuffle(extraClubs, splitSeasonYear * 241);
  const fixtures: Fixture[] = [];

  const r16Pairs: Array<[Club, Club]> = [];
  if (shuffledMoc.length >= 14 && shuffledExtra.length >= 2) {
    for (let i = 0; i < 2; i++) {
      const home = i % 2 === 0 ? shuffledMoc[i] : shuffledExtra[i];
      const away = i % 2 === 0 ? shuffledExtra[i] : shuffledMoc[i];
      r16Pairs.push([home, away]);
    }
    for (let i = 0; i < 6; i++) {
      r16Pairs.push([shuffledMoc[2 + i * 2], shuffledMoc[2 + i * 2 + 1]]);
    }
  } else {
    const pool = [...shuffledMoc, ...shuffledExtra];
    for (let i = 0; i < 8 && i * 2 + 1 < pool.length; i++) {
      r16Pairs.push([pool[i * 2], pool[i * 2 + 1]]);
    }
  }

  for (let i = 0; i < r16Pairs.length; i++) {
    const [home, away] = r16Pairs[i];
    fixtures.push({
      id: `moz_tm_r16_m${i}`,
      round: 1,
      competition: 'wl_cup_moz',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-11-11`,
      time: '15:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Oitavas de Final',
      groupName: 'Taça de Moçambique · Oitavas de Final (16 clubes)',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `moz_tm_qf_m${i}`,
      round: 2,
      competition: 'wl_cup_moz',
      homeTeamId: 'TBD_MOZ_TM_R16',
      awayTeamId: 'TBD_MOZ_TM_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-10`,
      time: '15:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Taça de Moçambique · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `moz_tm_sf_m${i}`,
      round: 3,
      competition: 'wl_cup_moz',
      homeTeamId: 'TBD_MOZ_TM_QF',
      awayTeamId: 'TBD_MOZ_TM_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-07`,
      time: '15:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Taça de Moçambique · Semifinal',
    });
  }

  fixtures.push({
    id: 'moz_tm_final',
    round: 4,
    competition: 'wl_cup_moz',
    homeTeamId: 'TBD_MOZ_TM_SF0',
    awayTeamId: 'TBD_MOZ_TM_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-19`,
    time: '15:00',
    stadiumName: 'Estádio do Zimpeto (Maputo)',
    cupPhase: 'Grande Final',
    groupName: 'Taça de Moçambique · Grande Final em Maputo',
  });

  const blocked = buildSplitYearBlockedSet('moz_mocambola', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-10-01`, `${nextYear}-05-28`);
}

// =========================================================
// 5l. MALI: Copa do Mali (16 clubes: 14 Première Division + 2 Extra)
// =========================================================
export function generateMaliCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const premiere = getWorldLeagueClubs(clubs, 'mli_premiere');
  const premiereIds = new Set(premiere.map((c) => c.id));
  const extraClubs = clubs.filter(
    (c) => c.id.startsWith('wl_mli_') && !premiereIds.has(c.id)
  );
  const shuffledPrem = pseudoShuffle(premiere, splitSeasonYear * 251);
  const shuffledExtra = pseudoShuffle(extraClubs, splitSeasonYear * 257);
  const fixtures: Fixture[] = [];

  const r16Pairs: Array<[Club, Club]> = [];
  if (shuffledPrem.length >= 14 && shuffledExtra.length >= 2) {
    for (let i = 0; i < 2; i++) {
      const home = i % 2 === 0 ? shuffledPrem[i] : shuffledExtra[i];
      const away = i % 2 === 0 ? shuffledExtra[i] : shuffledPrem[i];
      r16Pairs.push([home, away]);
    }
    for (let i = 0; i < 6; i++) {
      r16Pairs.push([shuffledPrem[2 + i * 2], shuffledPrem[2 + i * 2 + 1]]);
    }
  } else {
    const pool = [...shuffledPrem, ...shuffledExtra];
    for (let i = 0; i < 8 && i * 2 + 1 < pool.length; i++) {
      r16Pairs.push([pool[i * 2], pool[i * 2 + 1]]);
    }
  }

  for (let i = 0; i < r16Pairs.length; i++) {
    const [home, away] = r16Pairs[i];
    fixtures.push({
      id: `mli_cm_r16_m${i}`,
      round: 1,
      competition: 'wl_cup_mli',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-11-11`,
      time: '16:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa do Mali · Oitavas de Final (16 clubes)',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `mli_cm_qf_m${i}`,
      round: 2,
      competition: 'wl_cup_mli',
      homeTeamId: 'TBD_MLI_CM_R16',
      awayTeamId: 'TBD_MLI_CM_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-10`,
      time: '16:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa do Mali · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `mli_cm_sf_m${i}`,
      round: 3,
      competition: 'wl_cup_mli',
      homeTeamId: 'TBD_MLI_CM_QF',
      awayTeamId: 'TBD_MLI_CM_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-07`,
      time: '16:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa do Mali · Semifinal',
    });
  }

  fixtures.push({
    id: 'mli_cm_final',
    round: 4,
    competition: 'wl_cup_mli',
    homeTeamId: 'TBD_MLI_CM_SF0',
    awayTeamId: 'TBD_MLI_CM_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-19`,
    time: '16:00',
    stadiumName: 'Stade du 26 Mars (Bamako)',
    cupPhase: 'Grande Final',
    groupName: 'Copa do Mali · Grande Final em Bamako',
  });

  const blocked = buildSplitYearBlockedSet('mli_premiere', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-10-01`, `${nextYear}-05-28`);
}

// =========================================================
// 5m. GANA: Copa de Gana / Ghanaian FA Cup (32 clubes: 18 Premier + 14 Extra)
// =========================================================
export function generateGhanaCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const gpl = getWorldLeagueClubs(clubs, 'gha_premier');
  const gplIds = new Set(gpl.map((c) => c.id));
  const extraClubs = clubs.filter(
    (c) => c.id.startsWith('wl_gha_') && !gplIds.has(c.id)
  );
  const shuffledGpl = pseudoShuffle(gpl, splitSeasonYear * 263);
  const shuffledExtra = pseudoShuffle(extraClubs, splitSeasonYear * 269);
  const fixtures: Fixture[] = [];

  const r32Pairs: Array<[Club, Club]> = [];
  if (shuffledGpl.length >= 18 && shuffledExtra.length >= 14) {
    for (let i = 0; i < 14; i++) {
      const home = i % 2 === 0 ? shuffledGpl[i] : shuffledExtra[i];
      const away = i % 2 === 0 ? shuffledExtra[i] : shuffledGpl[i];
      r32Pairs.push([home, away]);
    }
    for (let i = 0; i < 2; i++) {
      r32Pairs.push([shuffledGpl[14 + i * 2], shuffledGpl[14 + i * 2 + 1]]);
    }
  } else {
    const pool = [...shuffledGpl, ...shuffledExtra];
    for (let i = 0; i < 16 && i * 2 + 1 < pool.length; i++) {
      r32Pairs.push([pool[i * 2], pool[i * 2 + 1]]);
    }
  }

  for (let i = 0; i < r32Pairs.length; i++) {
    const [home, away] = r32Pairs[i];
    fixtures.push({
      id: `gha_fa_r32_m${i}`,
      round: 1,
      competition: 'wl_cup_gha',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-10-14`,
      time: '16:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '16-avos de Final',
      groupName: 'Copa de Gana · 16-avos de Final (32 clubes)',
    });
  }

  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `gha_fa_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_gha',
      homeTeamId: 'TBD_GHA_FA_R32',
      awayTeamId: 'TBD_GHA_FA_R32',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-12-09`,
      time: '16:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa de Gana · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `gha_fa_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_gha',
      homeTeamId: 'TBD_GHA_FA_R16',
      awayTeamId: 'TBD_GHA_FA_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-10`,
      time: '16:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa de Gana · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `gha_fa_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_gha',
      homeTeamId: 'TBD_GHA_FA_QF',
      awayTeamId: 'TBD_GHA_FA_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-07`,
      time: '16:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa de Gana · Semifinal',
    });
  }

  fixtures.push({
    id: 'gha_fa_final',
    round: 5,
    competition: 'wl_cup_gha',
    homeTeamId: 'TBD_GHA_FA_SF0',
    awayTeamId: 'TBD_GHA_FA_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-19`,
    time: '16:00',
    stadiumName: 'Accra Sports Stadium (Acra)',
    cupPhase: 'Grande Final',
    groupName: 'Copa de Gana · Grande Final em Acra',
  });

  const blocked = buildSplitYearBlockedSet('gha_premier', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-09-15`, `${nextYear}-05-28`);
}

// =========================================================
// 5n. COSTA DO MARFIM: Copa da Costa do Marfim / Coupe de Côte d'Ivoire (32 clubes: 16 Ligue 1 + 16 Extra)
// =========================================================
export function generateIvoryCoastCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const ligue1 = getWorldLeagueClubs(clubs, 'civ_ligue1');
  const ligue1Ids = new Set(ligue1.map((c) => c.id));
  const extraClubs = clubs.filter(
    (c) => c.id.startsWith('wl_civ_') && !ligue1Ids.has(c.id)
  );
  const shuffledLigue1 = pseudoShuffle(ligue1, splitSeasonYear * 271);
  const shuffledExtra = pseudoShuffle(extraClubs, splitSeasonYear * 277);
  const fixtures: Fixture[] = [];

  const r32Pairs: Array<[Club, Club]> = [];
  if (shuffledLigue1.length >= 16 && shuffledExtra.length >= 16) {
    for (let i = 0; i < 16; i++) {
      const home = i % 2 === 0 ? shuffledLigue1[i] : shuffledExtra[i];
      const away = i % 2 === 0 ? shuffledExtra[i] : shuffledLigue1[i];
      r32Pairs.push([home, away]);
    }
  } else {
    const pool = [...shuffledLigue1, ...shuffledExtra];
    for (let i = 0; i < 16 && i * 2 + 1 < pool.length; i++) {
      r32Pairs.push([pool[i * 2], pool[i * 2 + 1]]);
    }
  }

  for (let i = 0; i < r32Pairs.length; i++) {
    const [home, away] = r32Pairs[i];
    fixtures.push({
      id: `civ_cc_r32_m${i}`,
      round: 1,
      competition: 'wl_cup_civ',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-10-14`,
      time: '16:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '16-avos de Final',
      groupName: 'Copa da Costa do Marfim · 16-avos de Final (32 clubes)',
    });
  }

  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `civ_cc_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_civ',
      homeTeamId: 'TBD_CIV_CC_R32',
      awayTeamId: 'TBD_CIV_CC_R32',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-12-09`,
      time: '16:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa da Costa do Marfim · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `civ_cc_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_civ',
      homeTeamId: 'TBD_CIV_CC_R16',
      awayTeamId: 'TBD_CIV_CC_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-10`,
      time: '16:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa da Costa do Marfim · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `civ_cc_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_civ',
      homeTeamId: 'TBD_CIV_CC_QF',
      awayTeamId: 'TBD_CIV_CC_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-07`,
      time: '16:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa da Costa do Marfim · Semifinal',
    });
  }

  fixtures.push({
    id: 'civ_cc_final',
    round: 5,
    competition: 'wl_cup_civ',
    homeTeamId: 'TBD_CIV_CC_SF0',
    awayTeamId: 'TBD_CIV_CC_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-19`,
    time: '16:00',
    stadiumName: 'Stade Félix Houphouët-Boigny (Abidjan)',
    cupPhase: 'Grande Final',
    groupName: 'Copa da Costa do Marfim · Grande Final em Abidjan',
  });

  const blocked = buildSplitYearBlockedSet('civ_ligue1', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-09-15`, `${nextYear}-05-28`);
}

// =========================================================
// 5o. CAMARÕES: Copa dos Camarões / Cameroonian Cup (16 clubes: 14 Elite One + 2 Extra)
// =========================================================
export function generateCameroonCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const elite1 = getWorldLeagueClubs(clubs, 'cmr_elite1');
  const elite1Ids = new Set(elite1.map((c) => c.id));
  const extraClubs = clubs.filter(
    (c) => c.id.startsWith('wl_cmr_') && !elite1Ids.has(c.id)
  );
  const shuffledElite1 = pseudoShuffle(elite1, splitSeasonYear * 281);
  const shuffledExtra = pseudoShuffle(extraClubs, splitSeasonYear * 283);
  const fixtures: Fixture[] = [];

  const r16Pairs: Array<[Club, Club]> = [];
  if (shuffledElite1.length >= 14 && shuffledExtra.length >= 2) {
    for (let i = 0; i < 2; i++) {
      const home = i % 2 === 0 ? shuffledElite1[i] : shuffledExtra[i];
      const away = i % 2 === 0 ? shuffledExtra[i] : shuffledElite1[i];
      r16Pairs.push([home, away]);
    }
    for (let i = 0; i < 6; i++) {
      r16Pairs.push([shuffledElite1[2 + i * 2], shuffledElite1[2 + i * 2 + 1]]);
    }
  } else {
    const pool = [...shuffledElite1, ...shuffledExtra];
    for (let i = 0; i < 8 && i * 2 + 1 < pool.length; i++) {
      r16Pairs.push([pool[i * 2], pool[i * 2 + 1]]);
    }
  }

  for (let i = 0; i < r16Pairs.length; i++) {
    const [home, away] = r16Pairs[i];
    fixtures.push({
      id: `cmr_cc_r16_m${i}`,
      round: 1,
      competition: 'wl_cup_cmr',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-11-11`,
      time: '16:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa dos Camarões · Oitavas de Final (16 clubes)',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `cmr_cc_qf_m${i}`,
      round: 2,
      competition: 'wl_cup_cmr',
      homeTeamId: 'TBD_CMR_CC_R16',
      awayTeamId: 'TBD_CMR_CC_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-10`,
      time: '16:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa dos Camarões · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `cmr_cc_sf_m${i}`,
      round: 3,
      competition: 'wl_cup_cmr',
      homeTeamId: 'TBD_CMR_CC_QF',
      awayTeamId: 'TBD_CMR_CC_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-07`,
      time: '16:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa dos Camarões · Semifinal',
    });
  }

  fixtures.push({
    id: 'cmr_cc_final',
    round: 4,
    competition: 'wl_cup_cmr',
    homeTeamId: 'TBD_CMR_CC_SF0',
    awayTeamId: 'TBD_CMR_CC_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-19`,
    time: '16:00',
    stadiumName: 'Stade Ahmadou Ahidjo (Yaoundé)',
    cupPhase: 'Grande Final',
    groupName: 'Copa dos Camarões · Grande Final em Yaoundé',
  });

  const blocked = buildSplitYearBlockedSet('cmr_elite1', splitSeasonYear, options);
  return resolveCupScheduleConflicts(fixtures, blocked, `${splitSeasonYear}-10-01`, `${nextYear}-05-28`);
}

// =========================================================
// 6. ARÁBIA SAUDITA: Copa do Rei Saudita / King's Cup (36 clubes, Split-Year)
// =========================================================
export function generateSaudiKingsCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const proClubs = getWorldLeagueClubs(clubs, 'sau_pro');
  const proIds = new Set(proClubs.map((c) => c.id));
  const extraSauClubs = clubs.filter(
    (c) => c.division === 'WL' && c.country === 'Arábia Saudita' && !proIds.has(c.id)
  );
  const shuffledPro = pseudoShuffle(proClubs, splitSeasonYear * 139);
  const shuffledExtra = pseudoShuffle(extraSauClubs, splitSeasonYear * 143);
  const fixtures: Fixture[] = [];

  // 36 clubes (18 Pro League + 18 extras):
  // - Fase Preliminar: 8 extras -> 4 jogos (4 vencedores)
  // - 16-avos de Final (R32): 18 Pro League + 10 extras + 4 vencedores Prelim = 32 clubes -> 16 jogos
  // Total: 4 + 16 + 8 + 4 + 2 + 1 = 35 jogos
  const prelimClubs = shuffledExtra.slice(0, 8);
  const directExtras = shuffledExtra.slice(8, 18);

  for (let i = 0; i < 4; i++) {
    const home = prelimClubs[i * 2];
    const away = prelimClubs[i * 2 + 1];
    if (!home || !away) continue;
    fixtures.push({
      id: `sau_kc_pre_m${i}`,
      round: 1,
      competition: 'wl_cup_sau',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-09-08`,
      time: '20:30',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase',
      groupName: 'Copa do Rei Saudita · Fase Preliminar (8 clubes)',
    });
  }

  // R32 m0..m3: 4 cabeças de chave da Pro League x 4 vencedores da Preliminar
  const seededPro = shuffledPro.slice(0, 4);
  for (let i = 0; i < 4; i++) {
    const home = seededPro[i];
    fixtures.push({
      id: `sau_kc_r32_m${i}`,
      round: 2,
      competition: 'wl_cup_sau',
      homeTeamId: home?.id || 'TBD_SAU_KC_SEED',
      awayTeamId: 'TBD_SAU_KC_PRE',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-09-29`,
      time: '20:30',
      stadiumName: home ? getClubStadiumName(home) : 'Estádio a definir',
      cupPhase: '16-avos de Final',
      groupName: 'Copa do Rei Saudita · 16-avos de Final (32 clubes)',
    });
  }

  // R32 m4..m15: 14 restantes da Pro League + 10 extras diretos = 24 clubes -> 12 jogos
  const remainingR32 = pseudoShuffle(
    [...shuffledPro.slice(4), ...directExtras].slice(0, 24),
    splitSeasonYear * 157
  );
  for (let i = 0; i < 12; i++) {
    const home = remainingR32[i * 2];
    const away = remainingR32[i * 2 + 1];
    if (!home || !away) continue;
    fixtures.push({
      id: `sau_kc_r32_m${i + 4}`,
      round: 2,
      competition: 'wl_cup_sau',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-09-29`,
      time: '20:30',
      stadiumName: getClubStadiumName(home),
      cupPhase: '16-avos de Final',
      groupName: 'Copa do Rei Saudita · 16-avos de Final (32 clubes)',
    });
  }

  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `sau_kc_r16_m${i}`,
      round: 3,
      competition: 'wl_cup_sau',
      homeTeamId: 'TBD_SAU_KC_R32',
      awayTeamId: 'TBD_SAU_KC_R32',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-11-03`,
      time: '20:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa do Rei Saudita · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `sau_kc_qf_m${i}`,
      round: 4,
      competition: 'wl_cup_sau',
      homeTeamId: 'TBD_SAU_KC_R16',
      awayTeamId: 'TBD_SAU_KC_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-24`,
      time: '20:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa do Rei Saudita · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `sau_kc_sf_m${i}`,
      round: 5,
      competition: 'wl_cup_sau',
      homeTeamId: 'TBD_SAU_KC_QF',
      awayTeamId: 'TBD_SAU_KC_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-06`,
      time: '20:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa do Rei Saudita · Semifinal',
    });
  }

  fixtures.push({
    id: 'sau_kc_final',
    round: 6,
    competition: 'wl_cup_sau',
    homeTeamId: 'TBD_SAU_KC_SF0',
    awayTeamId: 'TBD_SAU_KC_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-19`,
    time: '20:30',
    stadiumName: 'King Abdullah Sports City (Jeddah)',
    cupPhase: 'Grande Final',
    groupName: 'Copa do Rei Saudita · Grande Final em Jeddah',
  });

  const blocked = buildSplitYearBlockedSet('sau_pro', splitSeasonYear, options);
  return resolveCupScheduleConflicts(
    fixtures,
    blocked,
    `${splitSeasonYear}-08-25`,
    `${nextYear}-06-05`
  );
}

// =========================================================
// 7. JAPÃO: Copa do Imperador / Emperor's Cup (37 clubes: 20 J1 + 17 extras, Split-Year)
// =========================================================
export function generateJapanEmperorsCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const j1 = getWorldLeagueClubs(clubs, 'jpn_j1');
  const j1Ids = new Set(j1.map((c) => c.id));
  const extraJpn = clubs.filter(
    (c) => c.division === 'WL' && c.country === 'Japão' && !j1Ids.has(c.id)
  );
  const shuffledJ1 = pseudoShuffle(j1, splitSeasonYear * 149);
  const shuffledExtra = pseudoShuffle(extraJpn, splitSeasonYear * 155);
  const fixtures: Fixture[] = [];

  // 37 clubes únicos (20 J1 + 17 extras):
  // - Fase Preliminar: 10 extras -> 5 jogos (5 vencedores)
  // - 16-avos (R32): 20 J1 + 7 extras diretos + 5 vencedores Prelim = 32 clubes -> 16 jogos
  // Total: 5 + 16 + 8 + 4 + 2 + 1 = 36 jogos
  const prelim = shuffledExtra.slice(0, 10);
  const directExtras = shuffledExtra.slice(10, 17);

  for (let i = 0; i < 5; i++) {
    const home = prelim[i * 2];
    const away = prelim[i * 2 + 1];
    if (!home || !away) continue;
    fixtures.push({
      id: `jpn_emp_pre_m${i}`,
      round: 1,
      competition: 'wl_cup_jpn',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-08-26`,
      time: '19:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase',
      groupName: 'Copa do Imperador · Fase Preliminar (10 clubes)',
    });
  }

  // R32 m0..m4: 5 cabeças de chave da J1 x 5 vencedores da Preliminar
  const seededJ1 = shuffledJ1.slice(0, 5);
  for (let i = 0; i < 5; i++) {
    const home = seededJ1[i];
    fixtures.push({
      id: `jpn_emp_r32_m${i}`,
      round: 2,
      competition: 'wl_cup_jpn',
      homeTeamId: home?.id || 'TBD_JPN_EMP_SEED',
      awayTeamId: 'TBD_JPN_EMP_PRE',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-09-16`,
      time: '19:00',
      stadiumName: home ? getClubStadiumName(home) : 'Estádio a definir',
      cupPhase: '16-avos de Final',
      groupName: 'Copa do Imperador · 16-avos de Final (32 clubes)',
    });
  }

  // R32 m5..m15: 15 restantes da J1 + 7 extras diretos = 22 clubes -> 11 jogos
  const remainingR32 = pseudoShuffle(
    [...shuffledJ1.slice(5), ...directExtras].slice(0, 22),
    splitSeasonYear * 161
  );
  for (let i = 0; i < 11; i++) {
    const home = remainingR32[i * 2];
    const away = remainingR32[i * 2 + 1];
    if (!home || !away) continue;
    fixtures.push({
      id: `jpn_emp_r32_m${i + 5}`,
      round: 2,
      competition: 'wl_cup_jpn',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-09-16`,
      time: '19:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '16-avos de Final',
      groupName: 'Copa do Imperador · 16-avos de Final (32 clubes)',
    });
  }

  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `jpn_emp_r16_m${i}`,
      round: 3,
      competition: 'wl_cup_jpn',
      homeTeamId: 'TBD_JPN_EMP_R32',
      awayTeamId: 'TBD_JPN_EMP_R32',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-11-11`,
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa do Imperador · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `jpn_emp_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_jpn',
      homeTeamId: 'TBD_JPN_EMP_R16',
      awayTeamId: 'TBD_JPN_EMP_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-24`,
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa do Imperador · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `jpn_emp_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_jpn',
      homeTeamId: 'TBD_JPN_EMP_QF',
      awayTeamId: 'TBD_JPN_EMP_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-07`,
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa do Imperador · Semifinal',
    });
  }

  fixtures.push({
    id: 'jpn_emp_final',
    round: 5,
    competition: 'wl_cup_jpn',
    homeTeamId: 'TBD_JPN_EMP_SF0',
    awayTeamId: 'TBD_JPN_EMP_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-19`,
    time: '14:00',
    stadiumName: 'Estádio Nacional de Tóquio',
    cupPhase: 'Grande Final',
    groupName: 'Copa do Imperador · Final no Estádio Nacional de Tóquio',
  });

  const blocked = buildSplitYearBlockedSet('jpn_j1', splitSeasonYear, options);
  return resolveCupScheduleConflicts(
    fixtures,
    blocked,
    `${splitSeasonYear}-08-20`,
    `${nextYear}-06-05`
  );
}

// =========================================================
// COREIA DO SUL: Copa da Coreia do Sul / Korean FA Cup (29 clubes)
// =========================================================
export function generateKoreaCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const k1Clubs = getWorldLeagueClubs(clubs, 'kor_k1');
  const k1Ids = new Set(k1Clubs.map((c) => c.id));
  const extraKorClubs = clubs.filter(
    (c) => c.division === 'WL' && c.country === 'Coreia do Sul' && !k1Ids.has(c.id)
  );
  const allKor = [...k1Clubs, ...extraKorClubs].slice(0, 29);
  const shuffled = pseudoShuffle(allKor, splitSeasonYear * 163);
  const fixtures: Fixture[] = [];

  // 29 clubes: 3 entram direto nas Oitavas (seeds); 26 jogam 1ª Fase -> 13 vencedores (3 + 13 = 16 nas Oitavas)
  const directR16 = shuffled.slice(0, 3);
  const prelim = shuffled.slice(3, 29);

  for (let i = 0; i < 13; i++) {
    const home = prelim[i * 2];
    const away = prelim[i * 2 + 1];
    if (!home || !away) continue;
    fixtures.push({
      id: `kor_fa_r1_m${i}`,
      round: 1,
      competition: 'wl_cup_kor',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-09-02`,
      time: '19:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase',
      groupName: 'Copa da Coreia do Sul · 1ª Fase em Jogo Único (26 clubes)',
    });
  }

  // Oitavas de Final (8 jogos):
  // m0..m2: 3 times diretos x vencedores R1 m0..m2
  // m3..m7: pares de vencedores R1 m3..m12
  for (let i = 0; i < 8; i++) {
    const home = i < 3 ? directR16[i] : undefined;
    fixtures.push({
      id: `kor_fa_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_kor',
      homeTeamId: home?.id || 'TBD_KOR_FA_R1',
      awayTeamId: 'TBD_KOR_FA_R1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-11-11`,
      time: '19:00',
      stadiumName: home ? getClubStadiumName(home) : 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa da Coreia do Sul · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `kor_fa_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_kor',
      homeTeamId: 'TBD_KOR_FA_R16',
      awayTeamId: 'TBD_KOR_FA_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-02-24`,
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa da Coreia do Sul · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `kor_fa_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_kor',
      homeTeamId: 'TBD_KOR_FA_QF',
      awayTeamId: 'TBD_KOR_FA_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-07`,
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa da Coreia do Sul · Semifinal',
    });
  }

  fixtures.push({
    id: 'kor_fa_final',
    round: 5,
    competition: 'wl_cup_kor',
    homeTeamId: 'TBD_KOR_FA_SF0',
    awayTeamId: 'TBD_KOR_FA_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-19`,
    time: '14:00',
    stadiumName: 'Seoul World Cup Stadium',
    cupPhase: 'Grande Final',
    groupName: 'Copa da Coreia do Sul · Final em Seul',
  });

  const blocked = buildSplitYearBlockedSet('kor_k1', splitSeasonYear, options);
  return resolveCupScheduleConflicts(
    fixtures,
    blocked,
    `${splitSeasonYear}-08-20`,
    `${nextYear}-06-05`
  );
}

// =========================================================
// CHINA: Copa da China / Chinese FA Cup (32 clubes)
// =========================================================
export function generateChinaCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const cslClubs = getWorldLeagueClubs(clubs, 'chn_csl');
  const cslIds = new Set(cslClubs.map((c) => c.id));
  const extraChnClubs = clubs.filter(
    (c) => c.division === 'WL' && c.country === 'China' && !cslIds.has(c.id)
  );
  const allChn = [...cslClubs, ...extraChnClubs].slice(0, 32);
  const shuffled = pseudoShuffle(allChn, splitSeasonYear * 179);
  const fixtures: Fixture[] = [];

  // 32 clubes: 16-avos de final (16 jogos) -> Oitavas (8) -> Quartas (4) -> Semifinal (2) -> Final (1) = 31 jogos
  for (let i = 0; i < 16; i++) {
    const home = shuffled[i * 2];
    const away = shuffled[i * 2 + 1];
    if (!home || !away) continue;
    fixtures.push({
      id: `chn_fa_r32_m${i}`,
      round: 1,
      competition: 'wl_cup_chn',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-09-09`,
      time: '19:30',
      stadiumName: getClubStadiumName(home),
      cupPhase: '1ª Fase',
      groupName: 'Copa da China · 16-avos de Final (32 clubes)',
    });
  }

  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `chn_fa_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_chn',
      homeTeamId: 'TBD_CHN_FA_R32',
      awayTeamId: 'TBD_CHN_FA_R32',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-11-18`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa da China · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `chn_fa_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_chn',
      homeTeamId: 'TBD_CHN_FA_R16',
      awayTeamId: 'TBD_CHN_FA_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-03-03`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa da China · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `chn_fa_sf_m${i}`,
      round: 4,
      competition: 'wl_cup_chn',
      homeTeamId: 'TBD_CHN_FA_QF',
      awayTeamId: 'TBD_CHN_FA_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-04-14`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa da China · Semifinal',
    });
  }

  fixtures.push({
    id: 'chn_fa_final',
    round: 5,
    competition: 'wl_cup_chn',
    homeTeamId: 'TBD_CHN_FA_SF0',
    awayTeamId: 'TBD_CHN_FA_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-22`,
    time: '15:00',
    stadiumName: 'Workers Stadium',
    cupPhase: 'Grande Final',
    groupName: 'Copa da China · Final em Pequim',
  });

  const blocked = buildSplitYearBlockedSet('chn_csl', splitSeasonYear, options);
  return resolveCupScheduleConflicts(
    fixtures,
    blocked,
    `${splitSeasonYear}-08-20`,
    `${nextYear}-06-05`
  );
}

// =========================================================
// AUSTRÁLIA: Copa da Austrália / Australia Cup (16 clubes: 12 A-League + 4 extras)
// =========================================================
export function generateAustraliaCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const aLeagueClubs = getWorldLeagueClubs(clubs, 'aus_aleague');
  const aLeagueIds = new Set(aLeagueClubs.map((c) => c.id));
  const extraAusClubs = clubs.filter(
    (c) => c.division === 'WL' && c.country === 'Austrália' && !aLeagueIds.has(c.id)
  );
  const allAus = [...aLeagueClubs, ...extraAusClubs].slice(0, 16);
  const shuffled = pseudoShuffle(allAus, splitSeasonYear * 191);
  const fixtures: Fixture[] = [];

  // 16 clubes: Oitavas (8) -> Quartas (4) -> Semifinal (2) -> Final (1) = 15 jogos
  for (let i = 0; i < 8; i++) {
    const home = shuffled[i * 2];
    const away = shuffled[i * 2 + 1];
    if (!home || !away) continue;
    fixtures.push({
      id: `aus_cup_r16_m${i}`,
      round: 1,
      competition: 'wl_cup_aus',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-09-16`,
      time: '19:30',
      stadiumName: getClubStadiumName(home),
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa da Austrália · Oitavas de Final (16 clubes)',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `aus_cup_qf_m${i}`,
      round: 2,
      competition: 'wl_cup_aus',
      homeTeamId: 'TBD_AUS_CUP_R16',
      awayTeamId: 'TBD_AUS_CUP_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-11-18`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa da Austrália · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `aus_cup_sf_m${i}`,
      round: 3,
      competition: 'wl_cup_aus',
      homeTeamId: 'TBD_AUS_CUP_QF',
      awayTeamId: 'TBD_AUS_CUP_QF',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-03-17`,
      time: '19:30',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Copa da Austrália · Semifinal',
    });
  }

  fixtures.push({
    id: 'aus_cup_final',
    round: 4,
    competition: 'wl_cup_aus',
    homeTeamId: 'TBD_AUS_CUP_SF0',
    awayTeamId: 'TBD_AUS_CUP_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-22`,
    time: '16:00',
    stadiumName: 'AAMI Park (Melbourne)',
    cupPhase: 'Grande Final',
    groupName: 'Copa da Austrália · Final em Melbourne',
  });

  const blocked = buildSplitYearBlockedSet('aus_aleague', splitSeasonYear, options);
  return resolveCupScheduleConflicts(
    fixtures,
    blocked,
    `${splitSeasonYear}-08-20`,
    `${nextYear}-06-05`
  );
}

// =========================================================
// 8. RÚSSIA: Copa da Rússia (32 clubes: 16 RPL + 16 extras, Split-Year)
// =========================================================
export function generateRussianCupFixtures(
  clubs: Club[],
  splitSeasonYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Fixture[] {
  const nextYear = splitSeasonYear + 1;
  const rpl = getWorldLeagueClubs(clubs, 'rus_premier');
  const rplIds = new Set(rpl.map((c) => c.id));
  const extraRus = clubs.filter(
    (c) => c.division === 'WL' && c.country === 'Rússia' && !rplIds.has(c.id)
  );
  const allRus = [...rpl, ...extraRus].slice(0, 32);
  const shuffled = pseudoShuffle(allRus, splitSeasonYear * 151);
  const fixtures: Fixture[] = [];

  // 32 clubes: 16-avos (16 jogos) -> Oitavas (8) -> Quartas (4) -> Semifinal Ida/Volta (4) -> Final (1) = 33 jogos
  for (let i = 0; i < 16; i++) {
    const home = shuffled[i * 2];
    const away = shuffled[i * 2 + 1];
    if (!home || !away) continue;
    fixtures.push({
      id: `rus_cup_r32_m${i}`,
      round: 1,
      competition: 'wl_cup_rus',
      homeTeamId: home.id,
      awayTeamId: away.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-08-26`,
      time: '19:00',
      stadiumName: getClubStadiumName(home),
      cupPhase: '16-avos de Final',
      groupName: 'Copa da Rússia · 16-avos de Final (32 clubes)',
    });
  }

  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `rus_cup_r16_m${i}`,
      round: 2,
      competition: 'wl_cup_rus',
      homeTeamId: 'TBD_RUS_CUP_R32',
      awayTeamId: 'TBD_RUS_CUP_R32',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-09-16`,
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Oitavas de Final',
      groupName: 'Copa da Rússia · Oitavas de Final',
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `rus_cup_qf_m${i}`,
      round: 3,
      competition: 'wl_cup_rus',
      homeTeamId: 'TBD_RUS_CUP_R16',
      awayTeamId: 'TBD_RUS_CUP_R16',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${splitSeasonYear}-11-04`,
      time: '19:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: 'Copa da Rússia · Quartas de Final',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push(
      {
        id: `rus_cup_sf_m${i}_ida`,
        round: 4,
        competition: 'wl_cup_rus',
        homeTeamId: 'TBD_RUS_CUP_QF',
        awayTeamId: 'TBD_RUS_CUP_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-03-17`,
        time: '19:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Ida)',
        groupName: 'Copa da Rússia · Semifinal Ida',
        leg: 1,
      },
      {
        id: `rus_cup_sf_m${i}_volta`,
        round: 5,
        competition: 'wl_cup_rus',
        homeTeamId: 'TBD_RUS_CUP_QF',
        awayTeamId: 'TBD_RUS_CUP_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-04-21`,
        time: '19:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Volta)',
        groupName: 'Copa da Rússia · Semifinal Volta',
        leg: 2,
      }
    );
  }

  fixtures.push({
    id: 'rus_cup_final',
    round: 6,
    competition: 'wl_cup_rus',
    homeTeamId: 'TBD_RUS_CUP_SF0',
    awayTeamId: 'TBD_RUS_CUP_SF1',
    homeScore: null,
    awayScore: null,
    played: false,
    date: `${nextYear}-05-23`,
    time: '17:00',
    stadiumName: 'Estádio Lujniki (Moscou)',
    cupPhase: 'Grande Final',
    groupName: 'Copa da Rússia · Grande Decisão no Estádio Lujniki',
  });

  const blocked = buildSplitYearBlockedSet('rus_premier', splitSeasonYear, options);
  return resolveCupScheduleConflicts(
    fixtures,
    blocked,
    `${splitSeasonYear}-08-10`,
    `${nextYear}-06-05`
  );
}

// =========================================================
// GERADOR UNIFICADO DE TODAS AS COPAS DO MUNDO (WL)
// =========================================================
export function generateAllWorldCupsFixtures(
  clubs: Club[],
  janDecYear: number = 2026,
  splitYear: number = 2026,
  options?: GenerateWorldCupsOptions
): Partial<Record<WorldCupId, Fixture[]>> {
  const targets = new Set<WorldCupId>(options?.targetCupIds || WORLD_CUP_IDS);
  const result: Partial<Record<WorldCupId, Fixture[]>> = {};

  if (targets.has('wl_cup_usa')) {
    result.wl_cup_usa = generateUsOpenCupFixtures(clubs, janDecYear, options);
  }
  if (targets.has('wl_cup_mex')) {
    result.wl_cup_mex = generateCopaMxFixtures(clubs, janDecYear, options);
  }
  if (targets.has('wl_cup_can')) {
    // Bloqueia também as datas da U.S. Open Cup para clubes canadenses da MLS não terem colisão dupla
    const usaOpenDates = new Set<string>(
      (result.wl_cup_usa || []).map((f) => f.date).filter((d): d is string => Boolean(d))
    );
    const canFixtures = generateCanadianChampionshipFixtures(clubs, janDecYear, options);
    if (usaOpenDates.size > 0) {
      const canBlocked = buildJanDecBlockedSet(['can_cpl', 'usa_mls'], janDecYear, options);
      for (const d of usaOpenDates) canBlocked.add(d);
      result.wl_cup_can = resolveCupScheduleConflicts(
        canFixtures,
        canBlocked,
        `${janDecYear}-03-10`,
        `${janDecYear}-11-15`
      );
    } else {
      result.wl_cup_can = canFixtures;
    }
  }
  if (targets.has('wl_cup_crc')) {
    result.wl_cup_crc = generateCostaRicaCupFixtures(clubs, janDecYear, options);
  }
  if (targets.has('wl_cup_jam')) {
    result.wl_cup_jam = generateJamaicaCupFixtures(clubs, janDecYear, options);
  }
  if (targets.has('wl_cup_hon')) {
    result.wl_cup_hon = generateHondurasCupFixtures(clubs, janDecYear, options);
  }
  if (targets.has('wl_cup_pan')) {
    result.wl_cup_pan = generatePanamaCupFixtures(clubs, janDecYear, options);
  }
  if (targets.has('wl_cup_slv')) {
    result.wl_cup_slv = generateElSalvadorCupFixtures(clubs, janDecYear, options);
  }
  if (targets.has('wl_cup_gua')) {
    result.wl_cup_gua = generateGuatemalaCupFixtures(clubs, janDecYear, options);
  }
  if (targets.has('wl_cup_concacaf_esp')) {
    result.wl_cup_concacaf_esp = generateConcacafEspecialCupFixtures(clubs, janDecYear, options);
  }
  if (targets.has('wl_cup_egy')) {
    result.wl_cup_egy = generateEgyptCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_mar')) {
    result.wl_cup_mar = generateMoroccoCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_alg')) {
    result.wl_cup_alg = generateAlgeriaCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_rsa')) {
    result.wl_cup_rsa = generateSouthAfricaCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_tun')) {
    result.wl_cup_tun = generateTunisiaCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_tan')) {
    result.wl_cup_tan = generateTanzaniaCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_cod')) {
    result.wl_cup_cod = generateDrCongoCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_ang')) {
    result.wl_cup_ang = generateAngolaCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_sud')) {
    result.wl_cup_sud = generateSudanCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_sen')) {
    result.wl_cup_sen = generateSenegalCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_nga')) {
    result.wl_cup_nga = generateNigeriaCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_moz')) {
    result.wl_cup_moz = generateMozambiqueCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_mli')) {
    result.wl_cup_mli = generateMaliCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_gha')) {
    result.wl_cup_gha = generateGhanaCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_civ')) {
    result.wl_cup_civ = generateIvoryCoastCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_cmr')) {
    result.wl_cup_cmr = generateCameroonCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_nzl')) {
    result.wl_cup_nzl = generateNewZealandCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_sau')) {
    result.wl_cup_sau = generateSaudiKingsCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_uae')) {
    result.wl_cup_uae = generateUaeCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_qat')) {
    result.wl_cup_qat = generateQatarCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_irn')) {
    result.wl_cup_irn = generateIranCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_uzb')) {
    result.wl_cup_uzb = generateUzbekistanCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_tha')) {
    result.wl_cup_tha = generateThailandCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_irq')) {
    result.wl_cup_irq = generateIraqCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_ind')) {
    result.wl_cup_ind = generateIndiaCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_bhr')) {
    result.wl_cup_bhr = generateBahrainCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_jpn')) {
    result.wl_cup_jpn = generateJapanEmperorsCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_kor')) {
    result.wl_cup_kor = generateKoreaCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_chn')) {
    result.wl_cup_chn = generateChinaCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_aus')) {
    result.wl_cup_aus = generateAustraliaCupFixtures(clubs, splitYear, options);
  }
  if (targets.has('wl_cup_rus')) {
    result.wl_cup_rus = generateRussianCupFixtures(clubs, splitYear, options);
  }

  return result;
}

// =========================================================
// SINCRONIZADOR DE MATA-MATA DAS COPAS NACIONAIS (WL)
// =========================================================
export function syncWorldCupsKnockoutBrackets(params: {
  fixturesWorldCups?: Partial<Record<WorldCupId, Fixture[]>>;
  clubs?: Club[];
}): Partial<Record<WorldCupId, Fixture[]>> {
  const result: Partial<Record<WorldCupId, Fixture[]>> = {
    ...(params.fixturesWorldCups || {}),
  };
  const clubsMap = new Map((params.clubs || []).map((c) => [c.id, c]));
  const getFix = (list: Fixture[], id: string) => list.find((f) => f.id === id);

  const updateStadiumIfKnown = (fixtures: Fixture[], fixId: string, homeId?: string | null) => {
    if (!homeId || !clubsMap.has(homeId)) return fixtures;
    const stadium = getClubStadiumName(clubsMap.get(homeId));
    return fixtures.map((f) =>
      f.id === fixId && (f.stadiumName || '').includes('definir')
        ? { ...f, stadiumName: stadium }
        : f
    );
  };

  // Helper padrão para copas em jogo único (R16 -> QF -> SF -> Final)
  const syncFromR16ToFinal = (list: Fixture[], prefix: string): Fixture[] => {
    let cur = [...list];
    for (let i = 0; i < 4; i++) {
      const w0 = resolveTieWinner(undefined, getFix(cur, `${prefix}_r16_m${i * 2}`));
      const w1 = resolveTieWinner(undefined, getFix(cur, `${prefix}_r16_m${i * 2 + 1}`));
      if (w0 || w1) {
        cur = assignSingleLegSlots(cur, `${prefix}_qf_m${i}`, w0, w1);
        cur = updateStadiumIfKnown(cur, `${prefix}_qf_m${i}`, w0);
      }
    }
    for (let i = 0; i < 2; i++) {
      const w0 = resolveTieWinner(undefined, getFix(cur, `${prefix}_qf_m${i * 2}`));
      const w1 = resolveTieWinner(undefined, getFix(cur, `${prefix}_qf_m${i * 2 + 1}`));
      if (w0 || w1) {
        cur = assignSingleLegSlots(cur, `${prefix}_sf_m${i}`, w0, w1);
        cur = updateStadiumIfKnown(cur, `${prefix}_sf_m${i}`, w0);
      }
    }
    const sf0 = resolveTieWinner(undefined, getFix(cur, `${prefix}_sf_m0`));
    const sf1 = resolveTieWinner(undefined, getFix(cur, `${prefix}_sf_m1`));
    if (sf0 || sf1) {
      cur = assignSingleLegSlots(cur, `${prefix}_final`, sf0, sf1);
    }
    return cur;
  };

  // 1. U.S. Open Cup (64 clubes: 32 R1 -> 16 R32 -> 8 R16 -> QF -> SF -> Final)
  if (result.wl_cup_usa) {
    let usa = [...result.wl_cup_usa];
    for (let i = 0; i < 16; i++) {
      const w0 = resolveTieWinner(undefined, getFix(usa, `usa_oc_r1_m${i * 2}`));
      const w1 = resolveTieWinner(undefined, getFix(usa, `usa_oc_r1_m${i * 2 + 1}`));
      if (w0 || w1) {
        usa = assignSingleLegSlots(usa, `usa_oc_r32_m${i}`, w0, w1);
        usa = updateStadiumIfKnown(usa, `usa_oc_r32_m${i}`, w0);
      }
    }
    for (let i = 0; i < 8; i++) {
      const w0 = resolveTieWinner(undefined, getFix(usa, `usa_oc_r32_m${i * 2}`));
      const w1 = resolveTieWinner(undefined, getFix(usa, `usa_oc_r32_m${i * 2 + 1}`));
      if (w0 || w1) {
        usa = assignSingleLegSlots(usa, `usa_oc_r16_m${i}`, w0, w1);
        usa = updateStadiumIfKnown(usa, `usa_oc_r16_m${i}`, w0);
      }
    }
    result.wl_cup_usa = syncFromR16ToFinal(usa, 'usa_oc');
  }

  // 2. Copa MX (32 clubes: 16 R1 -> 8 R16 -> QF -> SF -> Final)
  if (result.wl_cup_mex) {
    let mex = [...result.wl_cup_mex];
    for (let i = 0; i < 8; i++) {
      const w0 = resolveTieWinner(undefined, getFix(mex, `mex_cm_r1_m${i * 2}`));
      const w1 = resolveTieWinner(undefined, getFix(mex, `mex_cm_r1_m${i * 2 + 1}`));
      if (w0 || w1) {
        mex = assignSingleLegSlots(mex, `mex_cm_r16_m${i}`, w0, w1);
        mex = updateStadiumIfKnown(mex, `mex_cm_r16_m${i}`, w0);
      }
    }
    result.wl_cup_mex = syncFromR16ToFinal(mex, 'mex_cm');
  }

  // 3. Campeonato Canadense (16 clubes: 8 R16 -> 4 QF -> 2 SF -> Final)
  if (result.wl_cup_can) {
    result.wl_cup_can = syncFromR16ToFinal([...result.wl_cup_can], 'can_cc');
  }

  // 3b. Copa da Costa Rica (10 R1 -> 6 byes + 10 winners = 8 R16 -> QF -> SF -> Final)
  if (result.wl_cup_crc) {
    let crc = [...result.wl_cup_crc];
    for (let i = 0; i < 6; i++) {
      const w = resolveTieWinner(undefined, getFix(crc, `crc_tc_r1_m${i}`));
      if (w) crc = assignSingleLegSlots(crc, `crc_tc_r16_m${i}`, undefined, w);
    }
    const w6 = resolveTieWinner(undefined, getFix(crc, 'crc_tc_r1_m6'));
    const w7 = resolveTieWinner(undefined, getFix(crc, 'crc_tc_r1_m7'));
    if (w6 || w7) crc = assignSingleLegSlots(crc, 'crc_tc_r16_m6', w6, w7);
    const w8 = resolveTieWinner(undefined, getFix(crc, 'crc_tc_r1_m8'));
    const w9 = resolveTieWinner(undefined, getFix(crc, 'crc_tc_r1_m9'));
    if (w8 || w9) crc = assignSingleLegSlots(crc, 'crc_tc_r16_m7', w8, w9);
    result.wl_cup_crc = syncFromR16ToFinal(crc, 'crc_tc');
  }

  // 3c. Copa da Jamaica (16 R1 -> 8 R16 -> 4 QF -> 2 SF -> Final)
  if (result.wl_cup_jam) {
    let jam = [...result.wl_cup_jam];
    for (let i = 0; i < 8; i++) {
      const wA = resolveTieWinner(undefined, getFix(jam, `jam_cup_r1_m${i * 2}`));
      const wB = resolveTieWinner(undefined, getFix(jam, `jam_cup_r1_m${i * 2 + 1}`));
      if (wA || wB) jam = assignSingleLegSlots(jam, `jam_cup_r16_m${i}`, wA, wB);
    }
    result.wl_cup_jam = syncFromR16ToFinal(jam, 'jam_cup');
  }

  // 3d. Copa da Honduras (16 R1 -> 8 R16 -> 4 QF -> 2 SF -> Final)
  if (result.wl_cup_hon) {
    let hon = [...result.wl_cup_hon];
    for (let i = 0; i < 8; i++) {
      const wA = resolveTieWinner(undefined, getFix(hon, `hon_cup_r1_m${i * 2}`));
      const wB = resolveTieWinner(undefined, getFix(hon, `hon_cup_r1_m${i * 2 + 1}`));
      if (wA || wB) hon = assignSingleLegSlots(hon, `hon_cup_r16_m${i}`, wA, wB);
    }
    result.wl_cup_hon = syncFromR16ToFinal(hon, 'hon_cup');
  }

  // 3e. Copa do Panamá (16 clubes: 8 R16 -> 4 QF -> 2 SF -> Final)
  if (result.wl_cup_pan) {
    result.wl_cup_pan = syncFromR16ToFinal([...result.wl_cup_pan], 'pan_cup');
  }

  // 3f. Copa de El Salvador (16 clubes: 8 R16 -> 4 QF -> 2 SF -> Final)
  if (result.wl_cup_slv) {
    result.wl_cup_slv = syncFromR16ToFinal([...result.wl_cup_slv], 'slv_cup');
  }

  // 3g. Copa da Guatemala (16 clubes: 8 R16 -> 4 QF -> 2 SF -> Final)
  if (result.wl_cup_gua) {
    result.wl_cup_gua = syncFromR16ToFinal([...result.wl_cup_gua], 'gua_cup');
  }

  // 3h. Copa da Liga Especial CONCACAF (4 grupos de 3 turno e returno -> 1º de cada grupo -> SF ida/volta -> Final ida/volta)
  if (result.wl_cup_concacaf_esp) {
    let cesp = [...result.wl_cup_concacaf_esp];
    const getGroupWinner = (groupName: string): string | undefined => {
      const gFix = cesp.filter((f) => f.cupPhase === 'Fase de Grupos' && f.groupName === groupName);
      if (gFix.length < 6 || gFix.some((f) => !f.played)) return undefined;
      const stats = new Map<string, { pts: number; gf: number; ga: number }>();
      for (const f of gFix) {
        const hs = f.homeScore ?? 0;
        const as = f.awayScore ?? 0;
        if (!stats.has(f.homeTeamId)) stats.set(f.homeTeamId, { pts: 0, gf: 0, ga: 0 });
        if (!stats.has(f.awayTeamId)) stats.set(f.awayTeamId, { pts: 0, gf: 0, ga: 0 });
        const h = stats.get(f.homeTeamId)!;
        const a = stats.get(f.awayTeamId)!;
        h.gf += hs;
        h.ga += as;
        a.gf += as;
        a.ga += hs;
        if (hs > as) h.pts += 3;
        else if (as > hs) a.pts += 3;
        else {
          h.pts += 1;
          a.pts += 1;
        }
      }
      const ranked = Array.from(stats.entries()).sort((x, y) => {
        if (y[1].pts !== x[1].pts) return y[1].pts - x[1].pts;
        const gdY = y[1].gf - y[1].ga;
        const gdX = x[1].gf - x[1].ga;
        if (gdY !== gdX) return gdY - gdX;
        if (y[1].gf !== x[1].gf) return y[1].gf - x[1].gf;
        return x[0].localeCompare(y[0]);
      });
      return ranked[0]?.[0];
    };

    const gA = getGroupWinner('Grupo A');
    const gB = getGroupWinner('Grupo B');
    const gC = getGroupWinner('Grupo C');
    const gD = getGroupWinner('Grupo D');

    if (gA || gD) {
      cesp = assignTwoLeggedSlots(cesp, 'cesp_cup_sf1_l1', 'cesp_cup_sf1_l2', gD, gA);
      cesp = updateStadiumIfKnown(cesp, 'cesp_cup_sf1_l1', gD);
      cesp = updateStadiumIfKnown(cesp, 'cesp_cup_sf1_l2', gA);
    }
    if (gB || gC) {
      cesp = assignTwoLeggedSlots(cesp, 'cesp_cup_sf2_l1', 'cesp_cup_sf2_l2', gC, gB);
      cesp = updateStadiumIfKnown(cesp, 'cesp_cup_sf2_l1', gC);
      cesp = updateStadiumIfKnown(cesp, 'cesp_cup_sf2_l2', gB);
    }

    const wSf1 = resolveTieWinner(getFix(cesp, 'cesp_cup_sf1_l1'), getFix(cesp, 'cesp_cup_sf1_l2'));
    const wSf2 = resolveTieWinner(getFix(cesp, 'cesp_cup_sf2_l1'), getFix(cesp, 'cesp_cup_sf2_l2'));
    if (wSf1 || wSf2) {
      cesp = assignTwoLeggedSlots(cesp, 'cesp_cup_final_l1', 'cesp_cup_final_l2', wSf2, wSf1);
      cesp = updateStadiumIfKnown(cesp, 'cesp_cup_final_l1', wSf2);
      cesp = updateStadiumIfKnown(cesp, 'cesp_cup_final_l2', wSf1);
    }
    result.wl_cup_concacaf_esp = cesp;
  }

  // 4. Copa do Egito (40 clubes: 8 Prelim -> 16 R32 -> 8 R16 -> 4 QF -> 2 SF -> Final)
  if (result.wl_cup_egy) {
    let egy = [...result.wl_cup_egy];
    const hasNew40Format = egy.some((f) => f.id.startsWith('egy_ec_r32_'));
    if (hasNew40Format) {
      for (let i = 0; i < 8; i++) {
        const w = resolveTieWinner(undefined, getFix(egy, `egy_ec_pre_m${i}`));
        if (w) egy = assignSingleLegSlots(egy, `egy_ec_r32_m${i}`, undefined, w);
      }
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(undefined, getFix(egy, `egy_ec_r32_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(egy, `egy_ec_r32_m${i * 2 + 1}`));
        if (w0 || w1) {
          egy = assignSingleLegSlots(egy, `egy_ec_r16_m${i}`, w0, w1);
          egy = updateStadiumIfKnown(egy, `egy_ec_r16_m${i}`, w0);
        }
      }
    } else {
      for (let i = 0; i < 2; i++) {
        const w = resolveTieWinner(undefined, getFix(egy, `egy_ec_r1_m${i}`));
        if (w) egy = assignSingleLegSlots(egy, `egy_ec_r16_m${i}`, undefined, w);
      }
    }
    result.wl_cup_egy = syncFromR16ToFinal(egy, 'egy_ec');
  }

  // 5. Coupe du Trône (Marrocos - 32 clubes: R32 -> R16 -> QF -> SF -> Final)
  if (result.wl_cup_mar) {
    let mar = [...result.wl_cup_mar];
    const has32Format = mar.some((f) => f.id.startsWith('mar_ct_r32_'));
    if (has32Format) {
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(undefined, getFix(mar, `mar_ct_r32_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(mar, `mar_ct_r32_m${i * 2 + 1}`));
        if (w0 || w1) {
          mar = assignSingleLegSlots(mar, `mar_ct_r16_m${i}`, w0, w1);
          mar = updateStadiumIfKnown(mar, `mar_ct_r16_m${i}`, w0);
        }
      }
    }
    result.wl_cup_mar = syncFromR16ToFinal(mar, 'mar_ct');
  }

  // 5b. Coupe d'Algérie (Argélia - 32 clubes: R32 -> R16 -> QF -> SF -> Final)
  if (result.wl_cup_alg) {
    let alg = [...result.wl_cup_alg];
    const has32Format = alg.some((f) => f.id.startsWith('alg_ca_r32_'));
    if (has32Format) {
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(undefined, getFix(alg, `alg_ca_r32_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(alg, `alg_ca_r32_m${i * 2 + 1}`));
        if (w0 || w1) {
          alg = assignSingleLegSlots(alg, `alg_ca_r16_m${i}`, w0, w1);
          alg = updateStadiumIfKnown(alg, `alg_ca_r16_m${i}`, w0);
        }
      }
    }
    result.wl_cup_alg = syncFromR16ToFinal(alg, 'alg_ca');
  }

  // 5c. Nedbank Cup (África do Sul - 32 clubes: R32 -> R16 -> QF -> SF -> Final)
  if (result.wl_cup_rsa) {
    let rsa = [...result.wl_cup_rsa];
    const has32Format = rsa.some((f) => f.id.startsWith('rsa_nc_r32_'));
    if (has32Format) {
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(undefined, getFix(rsa, `rsa_nc_r32_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(rsa, `rsa_nc_r32_m${i * 2 + 1}`));
        if (w0 || w1) {
          rsa = assignSingleLegSlots(rsa, `rsa_nc_r16_m${i}`, w0, w1);
          rsa = updateStadiumIfKnown(rsa, `rsa_nc_r16_m${i}`, w0);
        }
      }
    }
    result.wl_cup_rsa = syncFromR16ToFinal(rsa, 'rsa_nc');
  }

  // 5d. Copa da Tunísia (32 clubes: R32 -> R16 -> QF -> SF -> Final)
  if (result.wl_cup_tun) {
    let tun = [...result.wl_cup_tun];
    const has32Format = tun.some((f) => f.id.startsWith('tun_ct_r32_'));
    if (has32Format) {
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(undefined, getFix(tun, `tun_ct_r32_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(tun, `tun_ct_r32_m${i * 2 + 1}`));
        if (w0 || w1) {
          tun = assignSingleLegSlots(tun, `tun_ct_r16_m${i}`, w0, w1);
          tun = updateStadiumIfKnown(tun, `tun_ct_r16_m${i}`, w0);
        }
      }
    }
    result.wl_cup_tun = syncFromR16ToFinal(tun, 'tun_ct');
  }

  // 5e. Copa da Tanzânia (32 clubes: R32 -> R16 -> QF -> SF -> Final)
  if (result.wl_cup_tan) {
    let tan = [...result.wl_cup_tan];
    const has32Format = tan.some((f) => f.id.startsWith('tan_fc_r32_'));
    if (has32Format) {
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(undefined, getFix(tan, `tan_fc_r32_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(tan, `tan_fc_r32_m${i * 2 + 1}`));
        if (w0 || w1) {
          tan = assignSingleLegSlots(tan, `tan_fc_r16_m${i}`, w0, w1);
          tan = updateStadiumIfKnown(tan, `tan_fc_r16_m${i}`, w0);
        }
      }
    }
    result.wl_cup_tan = syncFromR16ToFinal(tan, 'tan_fc');
  }

  // 5f. Copa da RD do Congo (32 clubes: R32 -> R16 -> QF -> SF -> Final)
  if (result.wl_cup_cod) {
    let cod = [...result.wl_cup_cod];
    const has32Format = cod.some((f) => f.id.startsWith('cod_cc_r32_'));
    if (has32Format) {
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(undefined, getFix(cod, `cod_cc_r32_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(cod, `cod_cc_r32_m${i * 2 + 1}`));
        if (w0 || w1) {
          cod = assignSingleLegSlots(cod, `cod_cc_r16_m${i}`, w0, w1);
          cod = updateStadiumIfKnown(cod, `cod_cc_r16_m${i}`, w0);
        }
      }
    }
    result.wl_cup_cod = syncFromR16ToFinal(cod, 'cod_cc');
  }

  // 5g. Taça de Angola (32 clubes: R32 -> R16 -> QF -> SF -> Final)
  if (result.wl_cup_ang) {
    let ang = [...result.wl_cup_ang];
    const has32Format = ang.some((f) => f.id.startsWith('ang_ta_r32_'));
    if (has32Format) {
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(undefined, getFix(ang, `ang_ta_r32_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(ang, `ang_ta_r32_m${i * 2 + 1}`));
        if (w0 || w1) {
          ang = assignSingleLegSlots(ang, `ang_ta_r16_m${i}`, w0, w1);
          ang = updateStadiumIfKnown(ang, `ang_ta_r16_m${i}`, w0);
        }
      }
    }
    result.wl_cup_ang = syncFromR16ToFinal(ang, 'ang_ta');
  }

  // 5h. Copa do Sudão (32 clubes: R32 -> R16 -> QF -> SF -> Final)
  if (result.wl_cup_sud) {
    let sud = [...result.wl_cup_sud];
    const has32Format = sud.some((f) => f.id.startsWith('sud_sc_r32_'));
    if (has32Format) {
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(undefined, getFix(sud, `sud_sc_r32_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(sud, `sud_sc_r32_m${i * 2 + 1}`));
        if (w0 || w1) {
          sud = assignSingleLegSlots(sud, `sud_sc_r16_m${i}`, w0, w1);
          sud = updateStadiumIfKnown(sud, `sud_sc_r16_m${i}`, w0);
        }
      }
    }
    result.wl_cup_sud = syncFromR16ToFinal(sud, 'sud_sc');
  }

  // 5h-nz. Copa da Nova Zelândia (30 clubes: 14 jogos preliminares + 2 byes -> R16 -> QF -> SF -> Final)
  if (result.wl_cup_nzl) {
    let nzl = [...result.wl_cup_nzl];
    const hasPre = nzl.some((f) => f.id.startsWith('nzl_cup_pre_'));
    if (hasPre) {
      const preW = Array.from({ length: 14 }, (_, idx) =>
        resolveTieWinner(undefined, getFix(nzl, `nzl_cup_pre_m${idx}`))
      );
      if (preW[0]) {
        nzl = assignSingleLegSlots(nzl, 'nzl_cup_r16_m0', undefined, preW[0]);
      }
      if (preW[1] || preW[2]) {
        nzl = assignSingleLegSlots(nzl, 'nzl_cup_r16_m1', preW[1], preW[2]);
        nzl = updateStadiumIfKnown(nzl, 'nzl_cup_r16_m1', preW[1]);
      }
      if (preW[3] || preW[4]) {
        nzl = assignSingleLegSlots(nzl, 'nzl_cup_r16_m2', preW[3], preW[4]);
        nzl = updateStadiumIfKnown(nzl, 'nzl_cup_r16_m2', preW[3]);
      }
      if (preW[5] || preW[6]) {
        nzl = assignSingleLegSlots(nzl, 'nzl_cup_r16_m3', preW[5], preW[6]);
        nzl = updateStadiumIfKnown(nzl, 'nzl_cup_r16_m3', preW[5]);
      }
      if (preW[7]) {
        nzl = assignSingleLegSlots(nzl, 'nzl_cup_r16_m4', undefined, preW[7]);
      }
      if (preW[8] || preW[9]) {
        nzl = assignSingleLegSlots(nzl, 'nzl_cup_r16_m5', preW[8], preW[9]);
        nzl = updateStadiumIfKnown(nzl, 'nzl_cup_r16_m5', preW[8]);
      }
      if (preW[10] || preW[11]) {
        nzl = assignSingleLegSlots(nzl, 'nzl_cup_r16_m6', preW[10], preW[11]);
        nzl = updateStadiumIfKnown(nzl, 'nzl_cup_r16_m6', preW[10]);
      }
      if (preW[12] || preW[13]) {
        nzl = assignSingleLegSlots(nzl, 'nzl_cup_r16_m7', preW[12], preW[13]);
        nzl = updateStadiumIfKnown(nzl, 'nzl_cup_r16_m7', preW[12]);
      }
    }
    result.wl_cup_nzl = syncFromR16ToFinal(nzl, 'nzl_cup');
  }

  // 5i. Coupe du Sénégal (32 clubes: R32 -> R16 -> QF -> SF -> Final)
  if (result.wl_cup_sen) {
    let sen = [...result.wl_cup_sen];
    const has32Format = sen.some((f) => f.id.startsWith('sen_cs_r32_'));
    if (has32Format) {
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(undefined, getFix(sen, `sen_cs_r32_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(sen, `sen_cs_r32_m${i * 2 + 1}`));
        if (w0 || w1) {
          sen = assignSingleLegSlots(sen, `sen_cs_r16_m${i}`, w0, w1);
          sen = updateStadiumIfKnown(sen, `sen_cs_r16_m${i}`, w0);
        }
      }
    }
    result.wl_cup_sen = syncFromR16ToFinal(sen, 'sen_cs');
  }

  // 5j. Copa da Nigéria (32 clubes: R32 -> R16 -> QF -> SF -> Final)
  if (result.wl_cup_nga) {
    let nga = [...result.wl_cup_nga];
    const has32Format = nga.some((f) => f.id.startsWith('nga_fc_r32_'));
    if (has32Format) {
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(undefined, getFix(nga, `nga_fc_r32_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(nga, `nga_fc_r32_m${i * 2 + 1}`));
        if (w0 || w1) {
          nga = assignSingleLegSlots(nga, `nga_fc_r16_m${i}`, w0, w1);
          nga = updateStadiumIfKnown(nga, `nga_fc_r16_m${i}`, w0);
        }
      }
    }
    result.wl_cup_nga = syncFromR16ToFinal(nga, 'nga_fc');
  }

  // 5k. Taça de Moçambique (16 clubes: R16 -> QF -> SF -> Final)
  if (result.wl_cup_moz) {
    result.wl_cup_moz = syncFromR16ToFinal([...result.wl_cup_moz], 'moz_tm');
  }

  // 5l. Copa do Mali (16 clubes: R16 -> QF -> SF -> Final)
  if (result.wl_cup_mli) {
    result.wl_cup_mli = syncFromR16ToFinal([...result.wl_cup_mli], 'mli_cm');
  }

  // 5m. Copa de Gana (32 clubes: R32 -> R16 -> QF -> SF -> Final)
  if (result.wl_cup_gha) {
    let gha = [...result.wl_cup_gha];
    const has32Format = gha.some((f) => f.id.startsWith('gha_fa_r32_'));
    if (has32Format) {
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(undefined, getFix(gha, `gha_fa_r32_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(gha, `gha_fa_r32_m${i * 2 + 1}`));
        if (w0 || w1) {
          gha = assignSingleLegSlots(gha, `gha_fa_r16_m${i}`, w0, w1);
          gha = updateStadiumIfKnown(gha, `gha_fa_r16_m${i}`, w0);
        }
      }
    }
    result.wl_cup_gha = syncFromR16ToFinal(gha, 'gha_fa');
  }

  // 5n. Copa da Costa do Marfim (32 clubes: R32 -> R16 -> QF -> SF -> Final)
  if (result.wl_cup_civ) {
    let civ = [...result.wl_cup_civ];
    const has32Format = civ.some((f) => f.id.startsWith('civ_cc_r32_'));
    if (has32Format) {
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(undefined, getFix(civ, `civ_cc_r32_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(civ, `civ_cc_r32_m${i * 2 + 1}`));
        if (w0 || w1) {
          civ = assignSingleLegSlots(civ, `civ_cc_r16_m${i}`, w0, w1);
          civ = updateStadiumIfKnown(civ, `civ_cc_r16_m${i}`, w0);
        }
      }
    }
    result.wl_cup_civ = syncFromR16ToFinal(civ, 'civ_cc');
  }

  // 5o. Copa dos Camarões (16 clubes: R16 -> QF -> SF -> Final)
  if (result.wl_cup_cmr) {
    result.wl_cup_cmr = syncFromR16ToFinal([...result.wl_cup_cmr], 'cmr_cc');
  }

  // 6. Copa do Rei Saudita (36 clubes: 4 Prelim -> R32 m0..m3 away -> R16 -> QF -> SF -> Final)
  if (result.wl_cup_sau) {
    let sau = [...result.wl_cup_sau];
    const hasNew36Format = sau.some((f) => f.id.startsWith('sau_kc_r32_'));
    if (hasNew36Format) {
      for (let i = 0; i < 4; i++) {
        const w = resolveTieWinner(undefined, getFix(sau, `sau_kc_pre_m${i}`));
        if (w) sau = assignSingleLegSlots(sau, `sau_kc_r32_m${i}`, undefined, w);
      }
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(undefined, getFix(sau, `sau_kc_r32_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(sau, `sau_kc_r32_m${i * 2 + 1}`));
        if (w0 || w1) {
          sau = assignSingleLegSlots(sau, `sau_kc_r16_m${i}`, w0, w1);
          sau = updateStadiumIfKnown(sau, `sau_kc_r16_m${i}`, w0);
        }
      }
    } else {
      for (let i = 0; i < 2; i++) {
        const w = resolveTieWinner(undefined, getFix(sau, `sau_kc_r1_m${i}`));
        if (w) sau = assignSingleLegSlots(sau, `sau_kc_r16_m${i}`, undefined, w);
      }
    }
    result.wl_cup_sau = syncFromR16ToFinal(sau, 'sau_kc');
  }

  if (result.wl_cup_uae) {
    result.wl_cup_uae = syncFromR16ToFinal([...result.wl_cup_uae], 'uae_cup');
  }

  if (result.wl_cup_qat) {
    result.wl_cup_qat = syncFromR16ToFinal([...result.wl_cup_qat], 'qat_cup');
  }

  if (result.wl_cup_irn) {
    let irn = [...result.wl_cup_irn];
    for (let i = 0; i < 8; i++) {
      const w = resolveTieWinner(undefined, getFix(irn, `irn_cup_pre_m${i}`));
      if (w) irn = assignSingleLegSlots(irn, `irn_cup_r16_m${i}`, undefined, w);
    }
    result.wl_cup_irn = syncFromR16ToFinal(irn, 'irn_cup');
  }

  if (result.wl_cup_uzb) {
    result.wl_cup_uzb = syncFromR16ToFinal([...result.wl_cup_uzb], 'uzb_cup');
  }

  if (result.wl_cup_tha) {
    result.wl_cup_tha = syncFromR16ToFinal([...result.wl_cup_tha], 'tha_cup');
  }

  if (result.wl_cup_irq) {
    let irq = [...result.wl_cup_irq];
    for (let i = 0; i < 4; i++) {
      const w = resolveTieWinner(undefined, getFix(irq, `irq_cup_pre_m${i}`));
      if (w) irq = assignSingleLegSlots(irq, `irq_cup_r16_m${i}`, undefined, w);
    }
    result.wl_cup_irq = syncFromR16ToFinal(irq, 'irq_cup');
  }

  if (result.wl_cup_ind) {
    let ind = [...result.wl_cup_ind];
    for (let i = 0; i < 8; i++) {
      const w = resolveTieWinner(undefined, getFix(ind, `ind_cup_pre_m${i}`));
      if (w) ind = assignSingleLegSlots(ind, `ind_cup_r16_m${i}`, undefined, w);
    }
    result.wl_cup_ind = syncFromR16ToFinal(ind, 'ind_cup');
  }

  if (result.wl_cup_bhr) {
    result.wl_cup_bhr = syncFromR16ToFinal([...result.wl_cup_bhr], 'bhr_cup');
  }

  // 7. Copa do Imperador (Japão: 37 clubes -> 5 Prelim -> R32 m0..m4 away -> R16 -> QF -> SF -> Final)
  if (result.wl_cup_jpn) {
    let jpn = [...result.wl_cup_jpn];
    const hasNew37Format = jpn.some((f) => f.id.startsWith('jpn_emp_r32_'));
    if (hasNew37Format) {
      for (let i = 0; i < 5; i++) {
        const w = resolveTieWinner(undefined, getFix(jpn, `jpn_emp_pre_m${i}`));
        if (w) jpn = assignSingleLegSlots(jpn, `jpn_emp_r32_m${i}`, undefined, w);
      }
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(undefined, getFix(jpn, `jpn_emp_r32_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(jpn, `jpn_emp_r32_m${i * 2 + 1}`));
        if (w0 || w1) {
          jpn = assignSingleLegSlots(jpn, `jpn_emp_r16_m${i}`, w0, w1);
          jpn = updateStadiumIfKnown(jpn, `jpn_emp_r16_m${i}`, w0);
        }
      }
    } else {
      for (let i = 0; i < 4; i++) {
        const w = resolveTieWinner(undefined, getFix(jpn, `jpn_emp_r1_m${i}`));
        if (w) jpn = assignSingleLegSlots(jpn, `jpn_emp_r16_m${i}`, undefined, w);
      }
    }
    result.wl_cup_jpn = syncFromR16ToFinal(jpn, 'jpn_emp');
  }

  // 7b. Copa da Coreia do Sul (29 clubes: 3 diretos + 13 vencedores R1 -> R16)
  if (result.wl_cup_kor) {
    let kor = [...result.wl_cup_kor];
    for (let i = 0; i < 3; i++) {
      const w = resolveTieWinner(undefined, getFix(kor, `kor_fa_r1_m${i}`));
      if (w) kor = assignSingleLegSlots(kor, `kor_fa_r16_m${i}`, undefined, w);
    }
    for (let i = 3; i < 8; i++) {
      const r1A = 3 + (i - 3) * 2;
      const r1B = r1A + 1;
      const w0 = resolveTieWinner(undefined, getFix(kor, `kor_fa_r1_m${r1A}`));
      const w1 = resolveTieWinner(undefined, getFix(kor, `kor_fa_r1_m${r1B}`));
      if (w0 || w1) {
        kor = assignSingleLegSlots(kor, `kor_fa_r16_m${i}`, w0, w1);
        kor = updateStadiumIfKnown(kor, `kor_fa_r16_m${i}`, w0);
      }
    }
    result.wl_cup_kor = syncFromR16ToFinal(kor, 'kor_fa');
  }

  // 7c. Copa da China (32 clubes: 16-avos -> Oitavas -> Quartas -> Semi -> Final)
  if (result.wl_cup_chn) {
    let chn = [...result.wl_cup_chn];
    for (let i = 0; i < 8; i++) {
      const w0 = resolveTieWinner(undefined, getFix(chn, `chn_fa_r32_m${i * 2}`));
      const w1 = resolveTieWinner(undefined, getFix(chn, `chn_fa_r32_m${i * 2 + 1}`));
      if (w0 || w1) {
        chn = assignSingleLegSlots(chn, `chn_fa_r16_m${i}`, w0, w1);
        chn = updateStadiumIfKnown(chn, `chn_fa_r16_m${i}`, w0);
      }
    }
    result.wl_cup_chn = syncFromR16ToFinal(chn, 'chn_fa');
  }

  // 7d. Copa da Austrália (16 clubes: Oitavas -> Quartas -> Semi -> Final)
  if (result.wl_cup_aus) {
    result.wl_cup_aus = syncFromR16ToFinal(result.wl_cup_aus, 'aus_cup');
  }

  // 8. Copa da Rússia (32 clubes: R32 -> R16 -> QF -> SF Ida/Volta -> Final)
  if (result.wl_cup_rus) {
    let rus = [...result.wl_cup_rus];
    const hasNew32Format = rus.some((f) => f.id.startsWith('rus_cup_r32_'));
    if (hasNew32Format) {
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(undefined, getFix(rus, `rus_cup_r32_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(rus, `rus_cup_r32_m${i * 2 + 1}`));
        if (w0 || w1) {
          rus = assignSingleLegSlots(rus, `rus_cup_r16_m${i}`, w0, w1);
          rus = updateStadiumIfKnown(rus, `rus_cup_r16_m${i}`, w0);
        }
      }
    }
    for (let i = 0; i < 4; i++) {
      const w0 = resolveTieWinner(undefined, getFix(rus, `rus_cup_r16_m${i * 2}`));
      const w1 = resolveTieWinner(undefined, getFix(rus, `rus_cup_r16_m${i * 2 + 1}`));
      if (w0 || w1) {
        rus = assignSingleLegSlots(rus, `rus_cup_qf_m${i}`, w0, w1);
        rus = updateStadiumIfKnown(rus, `rus_cup_qf_m${i}`, w0);
      }
    }
    for (let i = 0; i < 2; i++) {
      const w0 = resolveTieWinner(undefined, getFix(rus, `rus_cup_qf_m${i * 2}`));
      const w1 = resolveTieWinner(undefined, getFix(rus, `rus_cup_qf_m${i * 2 + 1}`));
      if (w0 || w1) {
        rus = assignTwoLeggedSlots(rus, `rus_cup_sf_m${i}_ida`, `rus_cup_sf_m${i}_volta`, w0, w1);
        rus = updateStadiumIfKnown(rus, `rus_cup_sf_m${i}_ida`, w0);
        rus = updateStadiumIfKnown(rus, `rus_cup_sf_m${i}_volta`, w1);
      }
    }
    const sf0 = resolveTieWinner(getFix(rus, 'rus_cup_sf_m0_ida'), getFix(rus, 'rus_cup_sf_m0_volta'));
    const sf1 = resolveTieWinner(getFix(rus, 'rus_cup_sf_m1_ida'), getFix(rus, 'rus_cup_sf_m1_volta'));
    if (sf0 || sf1) {
      rus = assignSingleLegSlots(rus, 'rus_cup_final', sf0, sf1);
    }
    result.wl_cup_rus = rus;
  }

  return result;
}
