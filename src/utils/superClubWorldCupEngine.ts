import {
  Club,
  Fixture,
  GameSave,
  Standing,
  SuperMundialClubCycleStats,
  SuperMundialCycleConfederation,
  SuperMundialCycleRecord,
} from '../types/game';
import {
  EUROPEAN_LEAGUE_IDS,
  EUROPEAN_LEAGUES_META,
  getClubEuropeanLeagueId,
} from './europeLeaguesEngine';
import {
  SOUTH_AMERICAN_LEAGUE_IDS,
  SOUTH_AMERICAN_LEAGUES_META,
  getClubSouthAmericanLeagueId,
} from './southAmericaLeaguesEngine';
import {
  WORLD_LEAGUE_IDS,
  WORLD_LEAGUES_META,
  NORTH_AMERICAN_LEAGUE_IDS,
  ASIA_RUSSIA_LEAGUE_IDS,
  AFRICA_LEAGUE_IDS,
  getClubWorldLeagueId,
} from './worldLeaguesEngine';
import { resolveCupChampionId } from './multiLeagueEngine';
import { resolveOfcChampionsChampionId } from './ofcChampionsEngine';
import { OFC_CHAMPIONS_CLUB_IDS } from '../data/ofcChampionsData';

export const CURRENT_SUPERMUNDIAL_2029_VERSION = 1;

export interface SuperMundialQualifierEntry {
  slotNumber: number;
  clubId: string;
  clubName: string;
  clubShortName: string;
  confederation: SuperMundialCycleConfederation | 'FIFA_HOST';
  country: string;
  qualificationMethod: string;
  overallAvg: number;
  cyclePoints?: number;
  goalDifference?: number;
  goalsFor?: number;
  bestStageLabel?: string;
  isConfirmedChampion?: boolean;
  championYears?: number[];
}

export const SUPER_MUNDIAL_QUOTAS = {
  UEFA: 12,
  CONMEBOL: 6,
  AFC: 4,
  CAF: 4,
  CONCACAF: 4,
  OFC: 1,
  FIFA_HOST: 1,
} as const;

export const SUPER_MUNDIAL_CONFED_SCORING: Record<
  SuperMundialCycleConfederation,
  {
    win: number;
    draw: number;
    group: number;
    r16: number;
    nextStage: number;
    label: string;
  }
> = {
  UEFA: {
    win: 2,
    draw: 1,
    group: 4,
    r16: 5,
    nextStage: 1,
    label: '2V / 1E · +4 Grupos · +5 Oitavas · +1 Q/S/F',
  },
  CONMEBOL: {
    win: 3,
    draw: 1,
    group: 3,
    r16: 3,
    nextStage: 3,
    label: '3V / 1E · +3 Grupos · +3 Oitavas · +3 Q/S/F',
  },
  AFC: {
    win: 3,
    draw: 1,
    group: 3,
    r16: 3,
    nextStage: 3,
    label: '3V / 1E · +3 Grupos · +3 Oitavas · +3 Q/S/F',
  },
  CAF: {
    win: 3,
    draw: 1,
    group: 3,
    r16: 3,
    nextStage: 3,
    label: '3V / 1E · +3 Grupos · +3 Oitavas · +3 Q/S/F',
  },
  CONCACAF: {
    win: 3,
    draw: 1,
    group: 3,
    r16: 3,
    nextStage: 3,
    label: '3V / 1E · +3 Grupos · +3 Oitavas · +3 Q/S/F',
  },
  OFC: {
    win: 3,
    draw: 1,
    group: 3,
    r16: 3,
    nextStage: 3,
    label: '3V / 1E · +3 Grupos · +3 Oitavas · +3 Q/S/F',
  },
};

const ALL_CYCLE_CONFEDERATIONS: SuperMundialCycleConfederation[] = [
  'UEFA',
  'CONMEBOL',
  'AFC',
  'CAF',
  'CONCACAF',
  'OFC',
];

const SUPER_MUNDIAL_GROUPS = [
  'Grupo A',
  'Grupo B',
  'Grupo C',
  'Grupo D',
  'Grupo E',
  'Grupo F',
  'Grupo G',
  'Grupo H',
];

const STAGE_LABELS: Record<number, string> = {
  0: '—',
  1: 'Fase de Grupos/Liga',
  2: 'Oitavas de Final',
  3: 'Quartas de Final',
  4: 'Semifinal',
  5: 'Vice-Campeão',
  6: 'Campeão',
};

function makeSeedStat(
  points: number,
  wins: number,
  draws: number,
  losses: number,
  goalsFor: number,
  goalsAgainst: number,
  bestStage: number,
  bestStageSeason: number
): SuperMundialClubCycleStats {
  return {
    points,
    wins,
    draws,
    losses,
    goalsFor,
    goalsAgainst,
    bestStage,
    bestStageSeason,
    lastSeasonPlayed: bestStageSeason,
    lastSeasonStage: bestStage,
    seasonsRecorded: [2025, 2026],
  };
}

/**
 * Dados oficiais do ciclo 2025–2028 para o Super Mundial de Clubes da FIFA 2029 (até dez/2026):
 * - 8 clubes já matematicamente garantidos por conquistas continentais de 2024/25, 2025 e 2026
 * - PSG (UEFA) e Al-Ahli (AFC) venceram 2 edições seguidas → abrem +1 vaga extra via ranking em cada confederação
 * - Brasil (Flamengo + Palmeiras) e México (Cruz Azul + Toluca) já atingiram o teto de 2 clubes via ranking
 * - Ranking inicial coerente com as projeções do início do ciclo (Arsenal, Bayern, Barcelona, Liverpool na UEFA;
 *   LDU, Racing e Estudiantes na CONMEBOL), totalmente superável pelos desempenhos reais de 2027 e 2028.
 */
export const OFFICIAL_SUPERMUNDIAL_2029_SEED: SuperMundialCycleRecord = {
  editionYear: 2029,
  hostLabel: 'Sede a definir (FIFA 2029)',
  champions: {
    CONMEBOL: {
      2025: 'fla', // Flamengo — Libertadores 2025
      2026: 'pal', // Palmeiras — Libertadores 2026
    },
    UEFA: {
      2025: 'eu_psg', // Paris Saint-Germain — Champions League 2024/25
      2026: 'eu_psg', // Paris Saint-Germain — Champions League 2025/26
    },
    AFC: {
      2025: 'wl_sau_ahl', // Al-Ahli Saudi FC — AFC Champions Elite 2024/25
      2026: 'wl_sau_ahl', // Al-Ahli Saudi FC — AFC Champions Elite 2025/26
    },
    CAF: {
      2025: 'wl_egy_pyr', // Pyramids FC — CAF Champions League 2024/25
      2026: 'wl_rsa_sun', // Mamelodi Sundowns — CAF Champions League 2025/26
    },
    CONCACAF: {
      2025: 'wl_mex_caz', // Cruz Azul — Concacaf Champions Cup 2025
      2026: 'wl_mex_tol', // Deportivo Toluca — Concacaf Champions Cup 2026
    },
    OFC: {},
  },
  ranking: {
    UEFA: {
      // Líderes iniciais do ciclo 2024/25–2025/26 (fórmula FIFA 2V/1E +4/+5/+1/+1/+1)
      eu_psg: makeSeedStat(68, 17, 4, 3, 52, 18, 6, 2026),
      eu_ars: makeSeedStat(61, 15, 5, 2, 46, 17, 4, 2026),
      eu_bay: makeSeedStat(59, 15, 4, 3, 49, 21, 4, 2025),
      eu_fcb: makeSeedStat(58, 14, 5, 3, 51, 24, 4, 2025),
      eu_liv: makeSeedStat(56, 14, 4, 3, 42, 18, 3, 2026),
      eu_rma: makeSeedStat(55, 14, 3, 4, 44, 22, 3, 2025),
      eu_int: makeSeedStat(54, 13, 5, 3, 38, 19, 5, 2025),
      eu_atm: makeSeedStat(49, 12, 4, 4, 34, 20, 3, 2026),
      eu_bvb: makeSeedStat(48, 12, 3, 5, 37, 23, 3, 2025),
      eu_mci: makeSeedStat(47, 11, 5, 4, 39, 24, 2, 2026),
      eu_slb: makeSeedStat(43, 10, 4, 5, 30, 22, 2, 2026),
      eu_mil: makeSeedStat(42, 10, 4, 5, 29, 23, 2, 2025),
      eu_scp: makeSeedStat(40, 9, 5, 5, 28, 22, 2, 2026),
      eu_psv: makeSeedStat(38, 9, 4, 6, 27, 25, 2, 2025),
    },
    CONMEBOL: {
      // Fórmula FIFA 3V/1E +3 Grupos +3 Oitavas +3 Quartas +3 Semi +3 Final
      fla: makeSeedStat(76, 16, 4, 2, 44, 14, 6, 2025),
      pal: makeSeedStat(74, 15, 5, 2, 42, 13, 6, 2026),
      ldu: makeSeedStat(58, 12, 4, 4, 31, 18, 4, 2025),
      rac: makeSeedStat(55, 11, 4, 4, 30, 17, 4, 2026),
      est: makeSeedStat(50, 10, 5, 4, 26, 18, 3, 2025),
      riv: makeSeedStat(48, 9, 6, 4, 27, 18, 3, 2026),
      boc: makeSeedStat(44, 8, 5, 5, 22, 17, 3, 2026),
      idv: makeSeedStat(43, 8, 4, 5, 24, 19, 2, 2026),
      oli: makeSeedStat(39, 7, 6, 5, 21, 19, 2, 2025),
      pen: makeSeedStat(38, 7, 5, 6, 20, 19, 2, 2026),
    },
    AFC: {
      wl_sau_ahl: makeSeedStat(74, 15, 5, 1, 43, 12, 6, 2026),
      wl_sau_hil: makeSeedStat(54, 11, 3, 3, 36, 17, 4, 2025),
      wl_sau_nas: makeSeedStat(50, 10, 2, 4, 33, 19, 3, 2026),
    },
    CAF: {
      wl_egy_pyr: makeSeedStat(68, 13, 5, 2, 34, 13, 6, 2025),
      wl_rsa_sun: makeSeedStat(66, 13, 3, 3, 32, 14, 6, 2026),
      wl_egy_ahl: makeSeedStat(52, 10, 4, 4, 29, 16, 4, 2025),
      wl_mar_wac: makeSeedStat(44, 8, 5, 5, 23, 18, 3, 2026),
      wl_tun_est: makeSeedStat(42, 8, 3, 5, 22, 18, 3, 2025),
    },
    CONCACAF: {
      wl_mex_caz: makeSeedStat(66, 12, 6, 1, 35, 11, 6, 2025),
      wl_mex_tol: makeSeedStat(64, 12, 4, 2, 34, 13, 6, 2026),
      wl_usa_mia: makeSeedStat(46, 9, 4, 3, 31, 18, 4, 2025),
      wl_usa_lafc: makeSeedStat(43, 8, 4, 4, 26, 18, 3, 2026),
    },
    OFC: {
      wl_aus_auk: makeSeedStat(42, 8, 3, 2, 25, 11, 5, 2026),
    },
  },
};

function createEmptyCycleRecord(editionYear: number): SuperMundialCycleRecord {
  return {
    editionYear,
    hostLabel: editionYear === 2029 ? 'Sede a definir (FIFA 2029)' : `Sede FIFA ${editionYear}`,
    champions: {
      UEFA: {},
      CONMEBOL: {},
      AFC: {},
      CAF: {},
      CONCACAF: {},
      OFC: {},
    },
    ranking: {
      UEFA: {},
      CONMEBOL: {},
      AFC: {},
      CAF: {},
      CONCACAF: {},
      OFC: {},
    },
  };
}

function cloneCycleStats(s: SuperMundialClubCycleStats): SuperMundialClubCycleStats {
  return {
    ...s,
    seasonsRecorded: [...(s.seasonsRecorded || [])],
  };
}

function cloneCycleRecord(rec: SuperMundialCycleRecord): SuperMundialCycleRecord {
  const out = createEmptyCycleRecord(rec.editionYear);
  out.hostClubId = rec.hostClubId;
  out.hostLabel = rec.hostLabel;
  for (const conf of ALL_CYCLE_CONFEDERATIONS) {
    out.champions[conf] = { ...(rec.champions?.[conf] || {}) };
    const r = rec.ranking?.[conf] || {};
    for (const [clubId, stat] of Object.entries(r)) {
      out.ranking[conf][clubId] = cloneCycleStats(stat);
    }
  }
  return out;
}

/**
 * Ciclo quadrienal oficial FIFA:
 * 2025 -> 2029 -> 2033 -> 2037...
 */
export function isSuperClubWorldCupYear(year: number): boolean {
  return year >= 2029 && (year - 2025) % 4 === 0;
}

export function getNextSuperClubWorldCupYear(currentYear: number): number {
  let y = Math.max(2029, currentYear);
  while (!isSuperClubWorldCupYear(y)) {
    y++;
  }
  return y;
}

/**
 * Mapeia o ano de encerramento de uma temporada continental para a edição-alvo do Super Mundial:
 * 2025..2028 -> 2029 | 2029..2032 -> 2033 | 2033..2036 -> 2037...
 */
export function getCycleTargetEditionYear(competitionEndYear: number): number {
  if (competitionEndYear <= 2028) return 2029;
  const offset = Math.floor((competitionEndYear - 2025) / 4);
  return 2025 + (offset + 1) * 4;
}

export function getCycleWindowYears(editionYear: number): [number, number, number, number] {
  return [editionYear - 4, editionYear - 3, editionYear - 2, editionYear - 1];
}

export function ensureSuperMundialCycleHistory(
  history?: Record<number, SuperMundialCycleRecord>
): Record<number, SuperMundialCycleRecord> {
  const out: Record<number, SuperMundialCycleRecord> = {};
  if (history) {
    for (const [k, rec] of Object.entries(history)) {
      const y = Number(k);
      if (Number.isFinite(y) && rec) {
        out[y] = cloneCycleRecord(rec);
      }
    }
  }
  if (!out[2029]) {
    out[2029] = cloneCycleRecord(OFFICIAL_SUPERMUNDIAL_2029_SEED);
  } else {
    // Garante que os 8 campeões oficiais 2025/2026 estejam preservados no ciclo 2029
    for (const conf of ALL_CYCLE_CONFEDERATIONS) {
      const seedChamps = OFFICIAL_SUPERMUNDIAL_2029_SEED.champions[conf];
      for (const [yrStr, clubId] of Object.entries(seedChamps)) {
        const yr = Number(yrStr);
        if (!out[2029].champions[conf][yr]) {
          out[2029].champions[conf][yr] = clubId;
        }
      }
      if (Object.keys(out[2029].ranking[conf]).length === 0) {
        for (const [cid, stat] of Object.entries(OFFICIAL_SUPERMUNDIAL_2029_SEED.ranking[conf])) {
          out[2029].ranking[conf][cid] = cloneCycleStats(stat);
        }
      }
    }
  }
  return out;
}

function getAvgOvr(club: Club, cache?: Map<string, number>): number {
  if (cache) {
    const hit = cache.get(club.id);
    if (hit !== undefined) return hit;
  }
  let val = 72;
  if (club.squad && club.squad.length > 0) {
    const top14 = [...club.squad].sort((a, b) => b.overall - a.overall).slice(0, 14);
    val = Math.round(top14.reduce((acc, p) => acc + p.overall, 0) / top14.length);
  }
  if (cache) cache.set(club.id, val);
  return val;
}

function resolveClubCountry(club: Club): string {
  if (club.country && club.country.trim().length > 0) return club.country;
  const euId = getClubEuropeanLeagueId(club);
  if (euId) return EUROPEAN_LEAGUES_META[euId].country;
  const saId = getClubSouthAmericanLeagueId(club);
  if (saId) return SOUTH_AMERICAN_LEAGUES_META[saId].country;
  const wlId = getClubWorldLeagueId(club);
  if (wlId) return WORLD_LEAGUES_META[wlId].country;
  return club.division === 'A' || club.division === 'B' || club.division === 'C' || club.division === 'D'
    ? 'Brasil'
    : 'Internacional';
}

function isPreliminaryMatch(fixture: Fixture): boolean {
  const idLower = (fixture.id || '').toLowerCase();
  if (idLower.startsWith('lib_pre') || idLower.includes('_pre1_') || idLower.includes('_pre2_') || idLower.includes('_pre3_')) {
    return true;
  }
  const phase = (fixture.cupPhase || '').toLowerCase();
  return (
    phase.includes('preliminar') ||
    phase.includes('pré-libertadores') ||
    phase.includes('pre-libertadores') ||
    phase.includes('pré-champions') ||
    phase.includes('1ª fase nacional')
  );
}

/**
 * Classifica o estágio de uma partida válida no ranking FIFA:
 * 1 = Fase de Grupos / Fase de Liga
 * 2 = Oitavas de Final
 * 3 = Quartas de Final
 * 4 = Semifinal
 * 5 = Final
 * 0 = Playoff intermediário (conta V/E/gols, sem bônus de fase de avanço)
 */
function classifyMatchStage(fixture: Fixture): number {
  const phase = (fixture.cupPhase || '').toLowerCase();
  const idLower = (fixture.id || '').toLowerCase();
  if (phase.includes('oitava') || idLower.includes('oitavas') || idLower.includes('_r16_')) return 2;
  if (phase.includes('quarta') || idLower.includes('quartas') || idLower.includes('_qf_')) return 3;
  if (phase.includes('semi') || idLower.includes('semi') || idLower.includes('_sf_')) return 4;
  if (
    (phase.includes('final') && !phase.includes('oitava') && !phase.includes('quarta') && !phase.includes('semi')) ||
    idLower.includes('_final')
  ) {
    return 5;
  }
  if (phase.includes('playoff') || idLower.includes('playoff')) return 0;
  if (phase.includes('grupo') || phase.includes('fase de liga') || Boolean(fixture.groupName) || idLower.includes('_grp_') || idLower.includes('_g')) {
    return 1;
  }
  return 0;
}

export interface SeasonCycleDelta {
  championId?: string;
  clubStats: Record<string, SuperMundialClubCycleStats>;
}

/**
 * Calcula a pontuação exata da FIFA para UMA temporada da principal competição continental:
 * - Fases preliminares são ignoradas (não pontuam).
 * - UEFA (Champions League): 2V / 1E + 4 Grupos/Liga + 5 Oitavas + 1 Quartas + 1 Semi + 1 Final
 * - CONMEBOL (Libertadores) e demais confederações: 3V / 1E + 3 Grupos + 3 Oitavas + 3 Quartas + 3 Semi + 3 Final
 */
export function computeSuperMundialCycleSeasonDelta(
  confederation: SuperMundialCycleConfederation,
  fixtures: Fixture[] | undefined,
  seasonEndYear: number,
  explicitChampionId?: string
): SeasonCycleDelta {
  const clubStats: Record<string, SuperMundialClubCycleStats> = {};
  if (!fixtures || fixtures.length === 0) {
    return { championId: explicitChampionId, clubStats };
  }

  const rule = SUPER_MUNDIAL_CONFED_SCORING[confederation];
  const validFixtures = fixtures.filter(
    (f) => f.played && !isPreliminaryMatch(f) && f.homeTeamId && f.awayTeamId && f.homeTeamId !== 'tbd' && f.awayTeamId !== 'tbd' && !f.homeTeamId.toUpperCase().startsWith('TBD_') && !f.awayTeamId.toUpperCase().startsWith('TBD_')
  );

  const stageReached = new Map<string, Set<number>>();
  const ensureClub = (id: string): SuperMundialClubCycleStats => {
    if (!clubStats[id]) {
      clubStats[id] = {
        points: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        bestStage: 0,
        bestStageSeason: seasonEndYear,
        lastSeasonPlayed: seasonEndYear,
        lastSeasonStage: 0,
        seasonsRecorded: [seasonEndYear],
      };
    }
    return clubStats[id];
  };
  const markStage = (id: string, stage: number) => {
    if (stage <= 0) return;
    let set = stageReached.get(id);
    if (!set) {
      set = new Set<number>();
      stageReached.set(id, set);
    }
    set.add(stage);
  };

  for (const f of validFixtures) {
    const hs = f.homeScore ?? 0;
    const as = f.awayScore ?? 0;
    const home = ensureClub(f.homeTeamId);
    const away = ensureClub(f.awayTeamId);
    home.goalsFor += hs;
    home.goalsAgainst += as;
    away.goalsFor += as;
    away.goalsAgainst += hs;

    if (hs > as) {
      home.wins += 1;
      home.points += rule.win;
      away.losses += 1;
    } else if (as > hs) {
      away.wins += 1;
      away.points += rule.win;
      home.losses += 1;
    } else {
      home.draws += 1;
      away.draws += 1;
      home.points += rule.draw;
      away.points += rule.draw;
    }

    const st = classifyMatchStage(f);
    if (st > 0) {
      markStage(f.homeTeamId, st);
      markStage(f.awayTeamId, st);
    }
  }

  const championId =
    explicitChampionId ||
    (confederation === 'OFC'
      ? resolveOfcChampionsChampionId(fixtures)
      : resolveCupChampionId(fixtures));

  for (const [id, st] of Object.entries(clubStats)) {
    const reached = stageReached.get(id) || new Set<number>();
    let maxStage = 0;
    if (reached.has(1)) {
      st.points += rule.group;
      maxStage = Math.max(maxStage, 1);
    }
    if (reached.has(2)) {
      st.points += rule.r16;
      maxStage = Math.max(maxStage, 2);
    }
    if (reached.has(3)) {
      st.points += rule.nextStage;
      maxStage = Math.max(maxStage, 3);
    }
    if (reached.has(4)) {
      st.points += rule.nextStage;
      maxStage = Math.max(maxStage, 4);
    }
    if (reached.has(5)) {
      st.points += rule.nextStage;
      maxStage = Math.max(maxStage, 5);
    }
    if (championId && id === championId) {
      maxStage = 6;
    }
    st.bestStage = maxStage;
    st.bestStageSeason = seasonEndYear;
    st.lastSeasonPlayed = seasonEndYear;
    st.lastSeasonStage = maxStage;
  }

  return { championId, clubStats };
}

function mergeStats(
  base: SuperMundialClubCycleStats | undefined,
  delta: SuperMundialClubCycleStats
): SuperMundialClubCycleStats {
  if (!base) return cloneCycleStats(delta);
  const seasonAlreadyIn = (base.seasonsRecorded || []).includes(delta.lastSeasonPlayed);
  if (seasonAlreadyIn) return cloneCycleStats(base);

  const nextBestStage =
    delta.bestStage > base.bestStage
      ? delta.bestStage
      : base.bestStage;
  const nextBestSeason =
    delta.bestStage > base.bestStage
      ? delta.bestStageSeason
      : delta.bestStage === base.bestStage
      ? Math.max(base.bestStageSeason, delta.bestStageSeason)
      : base.bestStageSeason;

  const isMoreRecent = delta.lastSeasonPlayed >= base.lastSeasonPlayed;

  return {
    points: base.points + delta.points,
    wins: base.wins + delta.wins,
    draws: base.draws + delta.draws,
    losses: base.losses + delta.losses,
    goalsFor: base.goalsFor + delta.goalsFor,
    goalsAgainst: base.goalsAgainst + delta.goalsAgainst,
    bestStage: nextBestStage,
    bestStageSeason: nextBestSeason,
    lastSeasonPlayed: isMoreRecent ? delta.lastSeasonPlayed : base.lastSeasonPlayed,
    lastSeasonStage: isMoreRecent ? delta.lastSeasonStage : base.lastSeasonStage,
    seasonsRecorded: [...(base.seasonsRecorded || []), ...delta.seasonsRecorded],
  };
}

/**
 * Registra de forma idempotente os resultados e campeões de uma ou mais confederações
 * no histórico quadrienal (2025..2028 -> 2029, 2029..2032 -> 2033, ...).
 */
export function recordSuperMundialSeasonIntoHistory(
  existingHistory: Record<number, SuperMundialCycleRecord> | undefined,
  updates: Array<{
    confederation: SuperMundialCycleConfederation;
    seasonEndYear: number;
    fixtures?: Fixture[];
    explicitChampionId?: string;
  }>
): Record<number, SuperMundialCycleRecord> {
  const next = ensureSuperMundialCycleHistory(existingHistory);

  for (const upd of updates) {
    const editionYear = getCycleTargetEditionYear(upd.seasonEndYear);
    if (!next[editionYear]) {
      next[editionYear] = createEmptyCycleRecord(editionYear);
    }
    const rec = next[editionYear];
    const delta = computeSuperMundialCycleSeasonDelta(
      upd.confederation,
      upd.fixtures,
      upd.seasonEndYear,
      upd.explicitChampionId
    );
    if (delta.championId && !delta.championId.toUpperCase().startsWith('TBD')) {
      rec.champions[upd.confederation][upd.seasonEndYear] = delta.championId;
    }
    for (const [clubId, stat] of Object.entries(delta.clubStats)) {
      rec.ranking[upd.confederation][clubId] = mergeStats(
        rec.ranking[upd.confederation][clubId],
        stat
      );
    }
  }

  return next;
}

/**
 * Critérios oficiais de desempate FIFA no ranking quadrienal:
 * 1. Maior pontuação no ciclo de 4 anos
 * 2. Melhor resultado individual em uma única edição do ciclo (Campeão > Vice > Semi > Quartas > Oitavas > Grupos)
 * 3. Melhor resultado na temporada mais recente do ciclo
 * 4. Maior saldo de gols acumulado no ciclo
 * 5. Maior número de gols marcados no ciclo
 */
export function compareSuperMundialRankingEntries(
  a: { club: Club; stat?: SuperMundialClubCycleStats },
  b: { club: Club; stat?: SuperMundialClubCycleStats },
  avgOvrCache?: Map<string, number>
): number {
  const sa = a.stat;
  const sb = b.stat;
  const pa = sa?.points ?? 0;
  const pb = sb?.points ?? 0;
  if (pb !== pa) return pb - pa;

  const bsa = sa?.bestStage ?? 0;
  const bsb = sb?.bestStage ?? 0;
  if (bsb !== bsa) return bsb - bsa;

  const lpa = sa?.lastSeasonPlayed ?? 0;
  const lpb = sb?.lastSeasonPlayed ?? 0;
  const lsa = sa?.lastSeasonStage ?? 0;
  const lsb = sb?.lastSeasonStage ?? 0;
  if (lpb !== lpa && lsb !== lsa) {
    if (lpb > lpa && lsb > lsa) return 1;
    if (lpa > lpb && lsa > lsb) return -1;
  }
  if (lsb !== lsa) return lsb - lsa;

  const gda = (sa?.goalsFor ?? 0) - (sa?.goalsAgainst ?? 0);
  const gdb = (sb?.goalsFor ?? 0) - (sb?.goalsAgainst ?? 0);
  if (gdb !== gda) return gdb - gda;

  const gfa = sa?.goalsFor ?? 0;
  const gfb = sb?.goalsFor ?? 0;
  if (gfb !== gfa) return gfb - gfa;

  return getAvgOvr(b.club, avgOvrCache) - getAvgOvr(a.club, avgOvrCache);
}

/**
 * Seleciona dinamicamente os 32 classificados do Super Mundial de Clubes da FIFA (2029, 2033, 2037...)
 * aplicando fielmente o regulamento quadrienal oficial:
 * - 12 UEFA + 6 CONMEBOL + 4 AFC + 4 CAF + 4 CONCACAF + 1 OFC + 1 País-Sede = 32
 * - Todos os campeões continentais do ciclo entram automaticamente (mesmo se 3 ou 4 forem do mesmo país)
 * - Campeões repetidos no ciclo abrem vagas extras automaticamente para o ranking da confederação
 * - Limite de 2 clubes por país para vagas via ranking (ex: Brasil e México já no teto 2/2 no ciclo 2029)
 * - Desempate oficial de 4 níveis (melhor edição, edição mais recente, saldo de gols, gols pró)
 */
export function computeSuperMundial32Qualifiers(state: {
  clubs: Club[];
  standingsA?: Standing[];
  standingsEurope?: GameSave['standingsEurope'];
  standingsSouthAmerica?: GameSave['standingsSouthAmerica'];
  standingsWorldLeagues?: GameSave['standingsWorldLeagues'];
  fixturesChampionsLeague?: Fixture[];
  fixturesLibertadores?: Fixture[];
  fixturesCopaInternacional?: Fixture[];
  fixturesConcacafChampions?: Fixture[];
  fixturesAfcChampions?: Fixture[];
  fixturesCafChampions?: Fixture[];
  fixturesCafConfederation?: Fixture[];
  fixturesOfcChampions?: Fixture[];
  reigningUclChampId?: string;
  reigningCafChampId?: string;
  saSeasonYear?: number;
  europeSeasonYear?: number;
  targetEditionYear?: number;
  superMundialCycleHistory?: Record<number, SuperMundialCycleRecord>;
}): SuperMundialQualifierEntry[] {
  const entries: SuperMundialQualifierEntry[] = [];
  const pickedIds = new Set<string>();
  const clubsById = new Map(state.clubs.map((c) => [c.id, c]));
  const avgOvrCache = new Map<string, number>();
  const getCachedAvgOvr = (club: Club): number => getAvgOvr(club, avgOvrCache);

  const currentYear = state.saSeasonYear ?? state.europeSeasonYear ?? 2027;
  const editionYear = state.targetEditionYear ?? getNextSuperClubWorldCupYear(currentYear);
  const [winStart, , , winEnd] = getCycleWindowYears(editionYear);

  const history = ensureSuperMundialCycleHistory(state.superMundialCycleHistory);
  const baseRecord = history[editionYear]
    ? cloneCycleRecord(history[editionYear])
    : createEmptyCycleRecord(editionYear);

  // Mescla em modo leitura/projeção as partidas em andamento da temporada atual se pertencem ao mesmo ciclo
  const liveEuEndYear = (state.europeSeasonYear ?? currentYear) + 1;
  const liveSaEndYear = state.saSeasonYear ?? currentYear;

  const liveUpdates: Array<{
    confederation: SuperMundialCycleConfederation;
    seasonEndYear: number;
    fixtures?: Fixture[];
  }> = [];

  if (liveEuEndYear >= winStart && liveEuEndYear <= winEnd) {
    liveUpdates.push({
      confederation: 'UEFA',
      seasonEndYear: liveEuEndYear,
      fixtures: state.fixturesChampionsLeague,
    });
    liveUpdates.push({
      confederation: 'AFC',
      seasonEndYear: liveEuEndYear,
      fixtures: state.fixturesAfcChampions,
    });
    liveUpdates.push({
      confederation: 'CAF',
      seasonEndYear: liveEuEndYear,
      fixtures: state.fixturesCafChampions,
    });
    liveUpdates.push({
      confederation: 'OFC',
      seasonEndYear: liveEuEndYear,
      fixtures: state.fixturesOfcChampions,
    });
  }
  if (liveSaEndYear >= winStart && liveSaEndYear <= winEnd) {
    liveUpdates.push({
      confederation: 'CONMEBOL',
      seasonEndYear: liveSaEndYear,
      fixtures: state.fixturesLibertadores,
    });
    liveUpdates.push({
      confederation: 'CONCACAF',
      seasonEndYear: liveSaEndYear,
      fixtures: state.fixturesConcacafChampions,
    });
  }

  const effectiveRecord = recordSuperMundialSeasonIntoHistory(
    { [editionYear]: baseRecord },
    liveUpdates
  )[editionYear];

  const getConfCompetitionLabel = (conf: SuperMundialCycleConfederation): string => {
    switch (conf) {
      case 'UEFA':
        return 'Champions League';
      case 'CONMEBOL':
        return 'Libertadores';
      case 'AFC':
        return 'Champions da Ásia';
      case 'CAF':
        return 'Champions da África';
      case 'CONCACAF':
        return 'Copa dos Campeões CONCACAF';
      case 'OFC':
        return 'Champions da Oceania';
    }
  };

  const formatChampYear = (conf: SuperMundialCycleConfederation, yr: number): string => {
    if (conf === 'UEFA' || conf === 'AFC' || conf === 'CAF') {
      return `${yr - 1}/${String(yr).slice(-2)}`;
    }
    return String(yr);
  };

  const selectForConfederation = (
    conf: SuperMundialCycleConfederation,
    quota: number,
    fallbackCandidates: Club[]
  ) => {
    const countryCounts = new Map<string, number>();
    let addedCount = 0;

    // 1. Campeões continentais do ciclo (sem teto por país! Campeões repetidos ocupam apenas 1 vaga!)
    const champsByYear = effectiveRecord.champions[conf] || {};
    const yearsByClub = new Map<string, number[]>();
    Object.entries(champsByYear)
      .map(([yrStr, clubId]) => ({ yr: Number(yrStr), clubId }))
      .sort((a, b) => a.yr - b.yr)
      .forEach(({ yr, clubId }) => {
        if (!clubId || !clubsById.has(clubId)) return;
        const arr = yearsByClub.get(clubId) || [];
        arr.push(yr);
        yearsByClub.set(clubId, arr);
      });

    for (const [clubId, yrs] of yearsByClub.entries()) {
      if (pickedIds.has(clubId)) continue;
      const club = clubsById.get(clubId);
      if (!club) continue;
      // Caso extremo: mais campeões únicos que a cota (praticamente impossível em 4 anos)
      if (addedCount >= quota) break;

      const country = resolveClubCountry(club);
      const stat = effectiveRecord.ranking[conf][clubId];
      const yrsText = yrs.map((y) => formatChampYear(conf, y)).join(' e ');
      const extraNote = yrs.length > 1 ? ' (abre +1 vaga ranking)' : '';
      pickedIds.add(clubId);
      countryCounts.set(country, (countryCounts.get(country) || 0) + 1);
      addedCount++;
      entries.push({
        slotNumber: entries.length + 1,
        clubId: club.id,
        clubName: club.name,
        clubShortName: club.shortName,
        confederation: conf,
        country,
        qualificationMethod: `Campeão da ${getConfCompetitionLabel(conf)} ${yrsText}${extraNote}`,
        overallAvg: getCachedAvgOvr(club),
        cyclePoints: stat?.points,
        goalDifference: stat ? stat.goalsFor - stat.goalsAgainst : undefined,
        goalsFor: stat?.goalsFor,
        bestStageLabel: stat ? STAGE_LABELS[stat.bestStage] || 'Campeão' : 'Campeão',
        isConfirmedChampion: true,
        championYears: yrs,
      });
    }

    // 2. Vagas restantes via Ranking Quadrienal FIFA (teto estrito de 2 clubes por país!)
    if (addedCount < quota) {
      const rankMap = effectiveRecord.ranking[conf] || {};
      const candidatePool = new Map<string, { club: Club; stat?: SuperMundialClubCycleStats }>();

      for (const [cid, stat] of Object.entries(rankMap)) {
        const club = clubsById.get(cid);
        if (club && !pickedIds.has(cid)) {
          candidatePool.set(cid, { club, stat });
        }
      }
      for (const club of fallbackCandidates) {
        if (!pickedIds.has(club.id) && !candidatePool.has(club.id)) {
          candidatePool.set(club.id, { club, stat: rankMap[club.id] });
        }
      }

      const sorted = Array.from(candidatePool.values()).sort((a, b) =>
        compareSuperMundialRankingEntries(a, b, avgOvrCache)
      );

      for (const item of sorted) {
        if (addedCount >= quota) break;
        const country = resolveClubCountry(item.club);
        // Trava nacional oficial FIFA: máximo de 2 clubes por associação somando campeões + ranking
        if ((countryCounts.get(country) || 0) >= 2) continue;

        pickedIds.add(item.club.id);
        countryCounts.set(country, (countryCounts.get(country) || 0) + 1);
        addedCount++;
        const pts = item.stat?.points;
        entries.push({
          slotNumber: entries.length + 1,
          clubId: item.club.id,
          clubName: item.club.name,
          clubShortName: item.club.shortName,
          confederation: conf,
          country,
          qualificationMethod:
            pts !== undefined && pts > 0
              ? `Ranking Quadrienal ${conf} (${pts} pts)`
              : `Ranking Quadrienal ${conf} (ciclo ${winStart}–${winEnd})`,
          overallAvg: getCachedAvgOvr(item.club),
          cyclePoints: pts,
          goalDifference: item.stat ? item.stat.goalsFor - item.stat.goalsAgainst : undefined,
          goalsFor: item.stat?.goalsFor,
          bestStageLabel: item.stat ? STAGE_LABELS[item.stat.bestStage] || '—' : undefined,
          isConfirmedChampion: false,
        });
      }
    }
  };

  // Candidatos de fallback por confederação (usados apenas se o ranking do ciclo ainda tiver menos elegíveis que a cota)
  const euFallback = state.clubs
    .filter((c) => c.division === 'EU')
    .sort((a, b) => getCachedAvgOvr(b) - getCachedAvgOvr(a));
  const euPriorityLeagues = [
    'eng_premier',
    'esp_laliga',
    'ger_bundesliga',
    'ita_serie_a',
    'fra_ligue1',
    'por_primeira',
    'ned_eredivisie',
    ...EUROPEAN_LEAGUE_IDS,
  ];
  const euTableClubs: Club[] = [];
  for (const lid of euPriorityLeagues) {
    const tbl =
      state.standingsEurope?.[lid as keyof NonNullable<GameSave['standingsEurope']>] || [];
    for (const row of tbl.slice(0, 4)) {
      const c = clubsById.get(row.teamId);
      if (c) euTableClubs.push(c);
    }
  }
  selectForConfederation('UEFA', SUPER_MUNDIAL_QUOTAS.UEFA, [...euTableClubs, ...euFallback]);

  const saTableClubs: Club[] = [];
  for (const saId of SOUTH_AMERICAN_LEAGUE_IDS) {
    const tbl = state.standingsSouthAmerica?.[saId] || [];
    for (const row of tbl.slice(0, 4)) {
      const c = clubsById.get(row.teamId);
      if (c) saTableClubs.push(c);
    }
  }
  const brFallback =
    (state.standingsA || []).length > 0
      ? (state.standingsA || [])
          .map((s) => clubsById.get(s.teamId))
          .filter((c): c is Club => Boolean(c))
      : state.clubs
          .filter((c) => c.division === 'A')
          .sort((a, b) => getCachedAvgOvr(b) - getCachedAvgOvr(a));
  const saFallback = state.clubs
    .filter((c) => Boolean(getClubSouthAmericanLeagueId(c)))
    .sort((a, b) => getCachedAvgOvr(b) - getCachedAvgOvr(a));
  selectForConfederation('CONMEBOL', SUPER_MUNDIAL_QUOTAS.CONMEBOL, [
    ...saTableClubs,
    ...saFallback,
    ...brFallback,
  ]);

  const afcCandidates: Club[] = [];
  for (const lid of ASIA_RUSSIA_LEAGUE_IDS) {
    const tbl = state.standingsWorldLeagues?.[lid] || [];
    const pool =
      tbl.length > 0
        ? tbl.map((s) => clubsById.get(s.teamId)).filter((c): c is Club => Boolean(c))
        : state.clubs
            .filter((c) => getClubWorldLeagueId(c) === lid)
            .sort((a, b) => getCachedAvgOvr(b) - getCachedAvgOvr(a));
    afcCandidates.push(...pool.slice(0, 4));
  }
  selectForConfederation('AFC', SUPER_MUNDIAL_QUOTAS.AFC, afcCandidates);

  const cafCandidates: Club[] = [];
  for (const lid of AFRICA_LEAGUE_IDS) {
    const tbl = state.standingsWorldLeagues?.[lid] || [];
    const pool =
      tbl.length > 0
        ? tbl.map((s) => clubsById.get(s.teamId)).filter((c): c is Club => Boolean(c))
        : state.clubs
            .filter((c) => getClubWorldLeagueId(c) === lid)
            .sort((a, b) => getCachedAvgOvr(b) - getCachedAvgOvr(a));
    cafCandidates.push(...pool.slice(0, 4));
  }
  selectForConfederation('CAF', SUPER_MUNDIAL_QUOTAS.CAF, cafCandidates);

  const concacafCandidates: Club[] = [];
  for (const lid of NORTH_AMERICAN_LEAGUE_IDS) {
    const tbl = state.standingsWorldLeagues?.[lid] || [];
    const pool =
      tbl.length > 0
        ? tbl.map((s) => clubsById.get(s.teamId)).filter((c): c is Club => Boolean(c))
        : state.clubs
            .filter((c) => getClubWorldLeagueId(c) === lid)
            .sort((a, b) => getCachedAvgOvr(b) - getCachedAvgOvr(a));
    concacafCandidates.push(...pool.slice(0, 4));
  }
  selectForConfederation('CONCACAF', SUPER_MUNDIAL_QUOTAS.CONCACAF, concacafCandidates);

  const ofcCandidates = OFC_CHAMPIONS_CLUB_IDS.map((id) => clubsById.get(id)).filter(
    (c): c is Club => Boolean(c)
  );
  selectForConfederation('OFC', SUPER_MUNDIAL_QUOTAS.OFC, ofcCandidates);

  // País-Sede FIFA (1 vaga para completar 32: 12+6+4+4+4+1+1 = 32)
  if (entries.length < 32) {
    const explicitHost =
      effectiveRecord.hostClubId && !pickedIds.has(effectiveRecord.hostClubId)
        ? clubsById.get(effectiveRecord.hostClubId)
        : undefined;
    const cintChampId = resolveCupChampionId(state.fixturesCopaInternacional);
    const cintHost =
      !explicitHost && cintChampId && !pickedIds.has(cintChampId)
        ? clubsById.get(cintChampId)
        : undefined;
    const preferredHostIds = ['wl_usa_mia', 'wl_usa_sea', 'wl_usa_clb', 'wl_usa_lag', 'wl_mar_rca'];
    const preferredHost = preferredHostIds
      .filter((id) => !pickedIds.has(id))
      .map((id) => clubsById.get(id))
      .find((c): c is Club => Boolean(c));
    const fallbackHost =
      explicitHost ||
      cintHost ||
      preferredHost ||
      state.clubs
        .filter((c) => !pickedIds.has(c.id))
        .sort((a, b) => getCachedAvgOvr(b) - getCachedAvgOvr(a))[0];

    if (fallbackHost && !pickedIds.has(fallbackHost.id)) {
      pickedIds.add(fallbackHost.id);
      entries.push({
        slotNumber: entries.length + 1,
        clubId: fallbackHost.id,
        clubName: fallbackHost.name,
        clubShortName: fallbackHost.shortName,
        confederation: 'FIFA_HOST',
        country: resolveClubCountry(fallbackHost),
        qualificationMethod: explicitHost
          ? `País-Sede FIFA ${editionYear}`
          : editionYear === 2029
          ? 'Vaga País-Sede FIFA (sede de 2029 a definir)'
          : `Vaga País-Sede FIFA ${editionYear}`,
        overallAvg: getCachedAvgOvr(fallbackHost),
      });
    }
  }

  // Fallback de segurança caso alguma confederação menor não tenha clubes suficientes na base
  if (entries.length < 32) {
    const remainingPool = state.clubs
      .filter((c) => !pickedIds.has(c.id))
      .sort((a, b) => getCachedAvgOvr(b) - getCachedAvgOvr(a));
    for (const club of remainingPool) {
      if (entries.length >= 32) break;
      pickedIds.add(club.id);
      entries.push({
        slotNumber: entries.length + 1,
        clubId: club.id,
        clubName: club.name,
        clubShortName: club.shortName,
        confederation: 'FIFA_HOST',
        country: resolveClubCountry(club),
        qualificationMethod: 'Vaga Complementar FIFA',
        overallAvg: getCachedAvgOvr(club),
      });
    }
  }

  return entries.slice(0, 32).map((e, idx) => ({ ...e, slotNumber: idx + 1 }));
}

/**
 * Generates the 32-club FIFA Super Club World Cup (8 groups A–H of 4 teams, 3 single-leg rounds
 * + single-leg Oitavas, Quartas, Semifinal, and Grande Final) from June 15 to July 13.
 */
export function generateSuperMundialFixtures(
  state: {
    clubs: Club[];
    standingsA?: Standing[];
    standingsEurope?: GameSave['standingsEurope'];
    standingsSouthAmerica?: GameSave['standingsSouthAmerica'];
    standingsWorldLeagues?: GameSave['standingsWorldLeagues'];
    fixturesChampionsLeague?: Fixture[];
    fixturesLibertadores?: Fixture[];
    fixturesCopaInternacional?: Fixture[];
    fixturesConcacafChampions?: Fixture[];
    fixturesAfcChampions?: Fixture[];
    fixturesCafChampions?: Fixture[];
    fixturesCafConfederation?: Fixture[];
    fixturesOfcChampions?: Fixture[];
    reigningUclChampId?: string;
    reigningCafChampId?: string;
    saSeasonYear?: number;
    europeSeasonYear?: number;
    superMundialCycleHistory?: Record<number, SuperMundialCycleRecord>;
  },
  year: number,
  customGroupClubs?: string[][]
): {
  fixtures: Fixture[];
  standings: Standing[];
  qualifiers: SuperMundialQualifierEntry[];
} {
  if (!isSuperClubWorldCupYear(year) && (!customGroupClubs || customGroupClubs.length === 0)) {
    return {
      fixtures: [],
      standings: [],
      qualifiers: computeSuperMundial32Qualifiers({ ...state, targetEditionYear: getNextSuperClubWorldCupYear(year) }),
    };
  }

  const qualifiers = computeSuperMundial32Qualifiers({ ...state, targetEditionYear: year });
  // Seed into 4 pots of 8 by OVR + confederation diversity
  const sortedByPot = [...qualifiers].sort((a, b) => b.overallAvg - a.overallAvg);
  let groupsClubs: string[][] = Array.from({ length: 8 }, () => []);

  if (customGroupClubs && customGroupClubs.length === 8) {
    groupsClubs = customGroupClubs.map((grp) => [...grp]);
  } else {
    for (let pot = 0; pot < 4; pot++) {
      const potSlice = sortedByPot.slice(pot * 8, (pot + 1) * 8);
      potSlice.forEach((entry, gIdx) => {
        const targetGroup = pot % 2 === 0 ? gIdx : 7 - gIdx;
        groupsClubs[targetGroup].push(entry.clubId);
      });
    }
  }

  const standings: Standing[] = [];
  const fixtures: Fixture[] = [];

  const groupDates = [`${year}-06-15`, `${year}-06-20`, `${year}-06-25`];

  groupsClubs.forEach((groupIds, gIdx) => {
    const groupName = SUPER_MUNDIAL_GROUPS[gIdx];
    groupIds.forEach((teamId) => {
      standings.push({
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
      });
    });

    if (groupIds.length === 4) {
      const [t0, t1, t2, t3] = groupIds;
      const pairings: Array<[number, string, string]> = [
        [1, t0, t1],
        [1, t2, t3],
        [2, t0, t2],
        [2, t1, t3],
        [3, t3, t0],
        [3, t1, t2],
      ];

      pairings.forEach(([rnd, homeId, awayId], pIdx) => {
        fixtures.push({
          id: `smwc_${year}_g${gIdx}_r${rnd}_m${pIdx}`,
          round: rnd,
          date: groupDates[rnd - 1],
          competition: 'super_mundial_clubes',
          cupPhase: `Fase de Grupos · ${groupName}`,
          homeTeamId: homeId,
          awayTeamId: awayId,
          homeScore: null,
          awayScore: null,
          played: false,
        });
      });
    }
  });

  // Oitavas de Final (Jogo Único — 30/06 e 01/07)
  for (let m = 0; m < 8; m++) {
    fixtures.push({
      id: `smwc_oitavas_m${m}`,
      round: 4,
      date: m < 4 ? `${year}-06-30` : `${year}-07-01`,
      competition: 'super_mundial_clubes',
      cupPhase: 'Oitavas de Final (Jogo Único)',
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
    });
  }

  // Quartas de Final (Jogo Único — 05/07)
  for (let q = 0; q < 4; q++) {
    fixtures.push({
      id: `smwc_quartas_m${q}`,
      round: 5,
      date: `${year}-07-05`,
      competition: 'super_mundial_clubes',
      cupPhase: 'Quartas de Final (Jogo Único)',
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
    });
  }

  // Semifinal (Jogo Único — 09/07)
  for (let s = 0; s < 2; s++) {
    fixtures.push({
      id: `smwc_semi_${s}`,
      round: 6,
      date: `${year}-07-09`,
      competition: 'super_mundial_clubes',
      cupPhase: 'Semifinal do Super Mundial',
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
    });
  }

  // Grande Final do Super Mundial de Clubes FIFA (13/07)
  fixtures.push({
    id: 'smwc_grande_final',
    round: 7,
    date: `${year}-07-13`,
    competition: 'super_mundial_clubes',
    cupPhase: 'Grande Final · Super Mundial FIFA (32 Clubes)',
    homeTeamId: 'tbd',
    awayTeamId: 'tbd',
    homeScore: null,
    awayScore: null,
    played: false,
  });

  return { fixtures, standings, qualifiers };
}

function resolveSingleWinner(fix?: Fixture): string | undefined {
  if (!fix || !fix.played) return undefined;
  if (fix.aggregateWinnerId) return fix.aggregateWinnerId;
  if (
    fix.penaltiesHome !== undefined &&
    fix.penaltiesAway !== undefined &&
    fix.penaltiesHome !== fix.penaltiesAway
  ) {
    return fix.penaltiesHome > fix.penaltiesAway ? fix.homeTeamId : fix.awayTeamId;
  }
  return (fix.homeScore ?? 0) >= (fix.awayScore ?? 0) ? fix.homeTeamId : fix.awayTeamId;
}

/**
 * Advances top 2 of Groups A–H into single-leg Oitavas -> Quartas -> Semifinal -> Grande Final.
 */
export function syncSuperMundialKnockoutBracket(
  fixtures: Fixture[] = [],
  standings: Standing[] = []
): Fixture[] {
  if (fixtures.length === 0) return fixtures;
  let list = [...fixtures];
  const getFix = (id: string) => list.find((f) => f.id === id);
  const assignSingle = (id: string, homeId?: string, awayId?: string) => {
    if (!homeId && !awayId) return;
    list = list.map((f) => {
      if (f.id !== id || f.played) return f;
      return {
        ...f,
        homeTeamId: homeId && homeId !== 'tbd' ? homeId : f.homeTeamId,
        awayTeamId: awayId && awayId !== 'tbd' ? awayId : f.awayTeamId,
      };
    });
  };

  const groupGames = list.filter((f) => (f.cupPhase || '').startsWith('Fase de Grupos'));
  const allGroupPlayed = groupGames.length > 0 && groupGames.every((f) => f.played);

  if (allGroupPlayed) {
    const topTwo = (grp: string): [string | undefined, string | undefined] => {
      const rows = standings
        .filter((s) => s.group === grp)
        .sort((a, b) => {
          if (b.points !== a.points) return b.points - a.points;
          if (b.won !== a.won) return b.won - a.won;
          if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
          return b.goalsFor - a.goalsFor;
        });
      return [rows[0]?.teamId, rows[1]?.teamId];
    };

    const [a1, a2] = topTwo('Grupo A');
    const [b1, b2] = topTwo('Grupo B');
    const [c1, c2] = topTwo('Grupo C');
    const [d1, d2] = topTwo('Grupo D');
    const [e1, e2] = topTwo('Grupo E');
    const [f1, f2] = topTwo('Grupo F');
    const [g1, g2] = topTwo('Grupo G');
    const [h1, h2] = topTwo('Grupo H');

    assignSingle('smwc_oitavas_m0', a1, b2);
    assignSingle('smwc_oitavas_m1', c1, d2);
    assignSingle('smwc_oitavas_m2', e1, f2);
    assignSingle('smwc_oitavas_m3', g1, h2);
    assignSingle('smwc_oitavas_m4', b1, a2);
    assignSingle('smwc_oitavas_m5', d1, c2);
    assignSingle('smwc_oitavas_m6', f1, e2);
    assignSingle('smwc_oitavas_m7', h1, g2);
  }

  for (let q = 0; q < 4; q++) {
    const w1 = resolveSingleWinner(getFix(`smwc_oitavas_m${q * 2}`));
    const w2 = resolveSingleWinner(getFix(`smwc_oitavas_m${q * 2 + 1}`));
    assignSingle(`smwc_quartas_m${q}`, w1, w2);
  }

  for (let s = 0; s < 2; s++) {
    const w1 = resolveSingleWinner(getFix(`smwc_quartas_m${s * 2}`));
    const w2 = resolveSingleWinner(getFix(`smwc_quartas_m${s * 2 + 1}`));
    assignSingle(`smwc_semi_${s}`, w1, w2);
  }

  const fin1 = resolveSingleWinner(getFix('smwc_semi_0'));
  const fin2 = resolveSingleWinner(getFix('smwc_semi_1'));
  assignSingle('smwc_grande_final', fin1, fin2);

  return list;
}
