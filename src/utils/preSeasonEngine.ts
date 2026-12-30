import {
  Club,
  Fixture,
  InboxMessage,
  PreSeasonCupId,
  PreSeasonFixture,
  PreSeasonHistoryRecord,
  PreSeasonMode,
  PreSeasonRegion,
  PreSeasonTeamStanding,
  PreSeasonTournamentState,
} from '../types/game';
import { addDays, daysBetween, formatCalendarDate } from './calendarUtils';
import { isSplitCalendarClub } from './worldLeaguesEngine';
import { recordFinanceLedgerMutation } from './financialFairPlayEngine';

export interface PreSeasonCupCatalogEntry {
  cupId: PreSeasonCupId;
  cupName: string;
  locationLabel: string;
  hemisphere: 'EU' | 'SA';
  mode: PreSeasonMode;
  matchCount: 1 | 2 | 3;
  difficultyLabel: 'Regional' | 'Continental' | 'Internacional' | 'Elite Mundial';
  description: string;
  prizeChampion: number;
  prizeRunnerUp: number;
  prizeParticipation: number;
  minReputationHint: number;
}

export const PRESEASON_TOURNAMENTS_CATALOG: PreSeasonCupCatalogEntry[] = [
  // =========================================================================
  // EUROPA & CALENDÁRIO SPLIT (INÍCIO 01/07 · TORNEIO AMISTOSO DE 3 JOGOS EM JULHO)
  // =========================================================================
  {
    cupId: 'copa_atlantica_eu',
    cupName: 'Copa Atlântica de Julho',
    locationLabel: 'Lisboa & Porto (Europa)',
    hemisphere: 'EU',
    mode: 'TOURNAMENT_3',
    matchCount: 3,
    difficultyLabel: 'Continental',
    description:
      'Série ou quadrangular europeu de pré-temporada (1, 2 ou 3 jogos) entre 20 e 31 de julho antes da abertura das ligas oficiais. Ótimo ritmo competitivo e espaço para jovens da base.',
    prizeChampion: 5_200_000,
    prizeRunnerUp: 2_600_000,
    prizeParticipation: 1_300_000,
    minReputationHint: 55,
  },
  {
    cupId: 'florida_cup_usa',
    cupName: 'Torneio de Verão da Flórida',
    locationLabel: 'Orlando & Miami (EUA)',
    hemisphere: 'EU',
    mode: 'TOURNAMENT_3',
    matchCount: 3,
    difficultyLabel: 'Internacional',
    description:
      'Série internacional de 1, 2 ou 3 jogos entre 20 e 31 de julho nos EUA com grande exposição comercial, premiação elevada e confrontos de peso.',
    prizeChampion: 7_500_000,
    prizeRunnerUp: 3_800_000,
    prizeParticipation: 2_000_000,
    minReputationHint: 70,
  },
  {
    cupId: 'supercopa_europa',
    cupName: 'Supercopa Europeia de Verão',
    locationLabel: 'Londres & Madri (Europa)',
    hemisphere: 'EU',
    mode: 'TOURNAMENT_3',
    matchCount: 3,
    difficultyLabel: 'Elite Mundial',
    description:
      'Preparação de altíssimo nível técnico (1, 2 ou 3 jogos) entre 20 e 31 de julho contra potências europeias antes do início dos campeonatos oficiais.',
    prizeChampion: 12_000_000,
    prizeRunnerUp: 6_200_000,
    prizeParticipation: 3_400_000,
    minReputationHint: 80,
  },

  // =========================================================================
  // AMÉRICA DO SUL, BRASIL & DEMAIS REGIÕES (1, 2 OU 3 AMISTOSOS)
  // =========================================================================
  {
    cupId: 'amistosos_sa_nacional',
    cupName: 'Série Preparatória Nacional',
    locationLabel: 'Em Casa & CT (Janela Regional)',
    hemisphere: 'SA',
    mode: 'FRIENDLIES_2',
    matchCount: 2,
    difficultyLabel: 'Regional',
    description:
      'Escolha disputar 1, 2 ou 3 amistosos preparatórios contra clubes nacionais dentro da janela regional para ajustar a formação antes da estreia oficial.',
    prizeChampion: 1_600_000,
    prizeRunnerUp: 1_100_000,
    prizeParticipation: 800_000,
    minReputationHint: 35,
  },
  {
    cupId: 'amistosos_sa_continental',
    cupName: 'Amistosos Internacionais de Verão',
    locationLabel: 'Internacional (Janela Regional)',
    hemisphere: 'SA',
    mode: 'FRIENDLIES_2',
    matchCount: 2,
    difficultyLabel: 'Continental',
    description:
      'Escolha disputar 1, 2 ou 3 amistosos internacionais contra rivais tradicionais dentro da janela regional, com maior cota comercial e teste de alto nível.',
    prizeChampion: 3_200_000,
    prizeRunnerUp: 2_100_000,
    prizeParticipation: 1_400_000,
    minReputationHint: 60,
  },
];

// Legacy fallback catalog entries for backwards compatibility with older saves
const LEGACY_CATALOG_FALLBACK: Record<string, PreSeasonCupCatalogEntry> = {
  copa_verao_br: {
    cupId: 'copa_verao_br',
    cupName: 'Copa Verão Brasil',
    locationLabel: 'Rio de Janeiro & São Paulo',
    hemisphere: 'SA',
    mode: 'TOURNAMENT_3',
    matchCount: 3,
    difficultyLabel: 'Regional',
    description: 'Quadrangular nacional de preparação.',
    prizeChampion: 2_500_000,
    prizeRunnerUp: 1_200_000,
    prizeParticipation: 650_000,
    minReputationHint: 40,
  },
  desafio_sulamericano: {
    cupId: 'desafio_sulamericano',
    cupName: 'Desafio Sul-Americano',
    locationLabel: 'Montevidéu & Buenos Aires',
    hemisphere: 'SA',
    mode: 'TOURNAMENT_3',
    matchCount: 3,
    difficultyLabel: 'Continental',
    description: 'Torneio sul-americano de verão.',
    prizeChampion: 4_800_000,
    prizeRunnerUp: 2_300_000,
    prizeParticipation: 1_100_000,
    minReputationHint: 60,
  },
};

const EUROPEAN_COUNTRIES_NORM = new Set([
  'inglaterra', 'pais de gales', 'escocia', 'irlanda', 'espanha', 'portugal',
  'italia', 'franca', 'alemanha', 'austria', 'suica', 'holanda', 'paises baixos',
  'belgica', 'dinamarca', 'noruega', 'suecia', 'polonia', 'republica tcheca',
  'eslovaquia', 'eslovenia', 'croacia', 'servia', 'hungria', 'romenia', 'grecia',
  'turquia', 'ucrania', 'georgia',
]);

const SOUTH_AMERICA_OTHER_COUNTRIES_NORM = new Set([
  'argentina', 'uruguai', 'colombia', 'equador', 'chile', 'paraguai',
  'peru', 'bolivia', 'venezuela',
]);

function normalizePreSeasonCountry(country?: string): string {
  return (country || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Classifies every club into its exact pre-season calendar region:
 * - EU: July 20 to July 31
 * - BR: February 10 to February 15
 * - SA_OTHER (rest of South America): January 15 to January 25
 * - OTHER (all other countries/continents): last match 7 days before season start
 */
export function getClubPreSeasonRegion(club?: Club | null): PreSeasonRegion {
  if (!club) return 'BR';
  const normCountry = normalizePreSeasonCountry(club.country);
  if (club.division === 'EU' || EUROPEAN_COUNTRIES_NORM.has(normCountry)) {
    return 'EU';
  }
  if (
    normCountry === 'brasil' ||
    normCountry === 'brazil' ||
    club.division === 'A' ||
    club.division === 'B' ||
    club.division === 'C' ||
    club.division === 'D' ||
    club.division === 'EST'
  ) {
    return 'BR';
  }
  if (SOUTH_AMERICA_OTHER_COUNTRIES_NORM.has(normCountry) || club.division === 'SA') {
    return 'SA_OTHER';
  }
  return 'OTHER';
}

export function getPreSeasonRegionTitle(region: PreSeasonRegion): string {
  if (region === 'EU') return 'Pré-Temporada Europeia (20 a 31 de Julho)';
  if (region === 'BR') return 'Pré-Temporada no Brasil (10 a 15 de Fevereiro)';
  if (region === 'SA_OTHER') return 'Pré-Temporada Sul-Americana (15 a 25 de Janeiro)';
  return 'Pré-Temporada (Último jogo 1 semana antes da estreia)';
}

export function getPreSeasonWindowLabel(
  region: PreSeasonRegion,
  firstOfficialDate?: string | null
): string {
  if (region === 'EU') return '20 a 31 de Julho';
  if (region === 'BR') return '10 a 15 de Fevereiro';
  if (region === 'SA_OTHER') return '15 a 25 de Janeiro';
  if (firstOfficialDate) {
    const targetLast = addDays(firstOfficialDate, -7);
    return `Último jogo em ${formatCalendarDate(targetLast)} (7 dias antes da estreia)`;
  }
  return 'Último jogo 7 dias antes do início da temporada';
}

export function getPreSeasonWindowBounds(params: {
  region: PreSeasonRegion;
  seasonYear: number;
  currentDate: string;
  firstOfficialDate: string | null;
}): { startDate: string; endDate: string } | null {
  const { region, seasonYear, currentDate, firstOfficialDate } = params;
  const year = Number(currentDate.slice(0, 4)) || seasonYear;

  if (region === 'EU') {
    // Next upcoming July window if current year's July 31 already passed
    const targetYear = currentDate > `${year}-07-31` ? year + 1 : year;
    return {
      startDate: `${targetYear}-07-20`,
      endDate: `${targetYear}-07-31`,
    };
  }
  if (region === 'BR') {
    const targetYear = currentDate > `${year}-02-15` ? year + 1 : year;
    return {
      startDate: `${targetYear}-02-10`,
      endDate: `${targetYear}-02-15`,
    };
  }
  if (region === 'SA_OTHER') {
    const targetYear = currentDate > `${year}-01-25` ? year + 1 : year;
    return {
      startDate: `${targetYear}-01-15`,
      endDate: `${targetYear}-01-25`,
    };
  }

  // OTHER: anchor endDate exactly 7 days (1 week) before the first official match
  if (firstOfficialDate) {
    const endDate = addDays(firstOfficialDate, -7);
    if (endDate < addDays(currentDate, 1)) return null;
    const startDate = addDays(endDate, -14);
    return {
      startDate: startDate < addDays(currentDate, 1) ? addDays(currentDate, 1) : startDate,
      endDate,
    };
  }

  return null;
}

export function getPreSeasonHemisphere(club?: Club | null): 'EU' | 'SA' {
  return isSplitCalendarClub(club) ? 'EU' : 'SA';
}

export function getPreSeasonCatalogForClub(club?: Club | null): PreSeasonCupCatalogEntry[] {
  const region = getClubPreSeasonRegion(club);
  const hemisphere = region === 'EU' ? 'EU' : region === 'OTHER' ? getPreSeasonHemisphere(club) : 'SA';
  return PRESEASON_TOURNAMENTS_CATALOG.filter((entry) => entry.hemisphere === hemisphere);
}

export function getPreSeasonCatalogEntry(cupId: PreSeasonCupId): PreSeasonCupCatalogEntry {
  return (
    PRESEASON_TOURNAMENTS_CATALOG.find((c) => c.cupId === cupId) ||
    LEGACY_CATALOG_FALLBACK[cupId] ||
    PRESEASON_TOURNAMENTS_CATALOG[0]
  );
}

export function getEarliestOfficialClubFixtureDate(
  clubId: string,
  allFixtures: Fixture[],
  currentDate: string
): string | null {
  let earliest: string | null = null;
  for (const f of allFixtures) {
    if (f.played) continue;
    if (f.competition === 'amistoso_internacional' || f.isPreSeasonMatch) continue;
    if (f.homeTeamId !== clubId && f.awayTeamId !== clubId) continue;
    if (!f.date || f.date < currentDate) continue;
    if (!earliest || f.date < earliest) {
      earliest = f.date;
    }
  }
  return earliest;
}

/**
 * Computes valid pre-season match dates honoring exact regional rules:
 * - Europe (EU): July 20 to July 31
 * - Brazil (BR): February 10 to February 15
 * - Rest of South America (SA_OTHER): January 15 to January 25
 * - All other countries (OTHER): last match always anchored 7 days before the season opener
 * Supports choosing 1, 2, or 3 friendlies.
 */
export function computePreSeasonScheduleDates(params: {
  hemisphere: 'EU' | 'SA';
  region?: PreSeasonRegion;
  matchCount?: 1 | 2 | 3;
  currentDate: string;
  firstOfficialDate: string | null;
  existingBusyDates?: Set<string>;
  allowFutureWindow?: boolean;
}): string[] {
  const {
    hemisphere,
    region = hemisphere === 'EU' ? 'EU' : 'BR',
    matchCount,
    currentDate,
    firstOfficialDate,
    existingBusyDates,
    allowFutureWindow = false,
  } = params;
  const year = Number(currentDate.slice(0, 4)) || 2026;
  const busy = existingBusyDates || new Set<string>();
  const targetCount: 1 | 2 | 3 = matchCount || (region === 'EU' ? 3 : 2);

  const bounds = getPreSeasonWindowBounds({
    region,
    seasonYear: year,
    currentDate,
    firstOfficialDate,
  });

  if (!bounds) return [];

  // Unless allowFutureWindow is true (tours), only open pre-season in the active pre-season lead-in period
  if (!allowFutureWindow) {
    const daysUntilStart = daysBetween(currentDate, bounds.startDate);
    if (region === 'EU') {
      const month = Number(currentDate.slice(5, 7));
      if (month !== 7 && !(month === 6 && daysUntilStart <= 25)) return [];
    } else if (region === 'BR') {
      const month = Number(currentDate.slice(5, 7));
      if (month !== 1 && month !== 2) return [];
      if (currentDate > bounds.endDate) return [];
    } else if (region === 'SA_OTHER') {
      const month = Number(currentDate.slice(5, 7));
      if (month !== 1) return [];
      if (currentDate > bounds.endDate) return [];
    } else if (daysUntilStart > 35) {
      return [];
    }
  }

  const targetYear = Number(bounds.startDate.slice(0, 4)) || year;
  const minDate =
    addDays(currentDate, 1) > bounds.startDate ? addDays(currentDate, 1) : bounds.startDate;
  const windowEnd = bounds.endDate;

  if (minDate > windowEnd) return [];

  const preferredTemplates: string[][] = [];
  if (region === 'EU') {
    if (targetCount === 3) {
      preferredTemplates.push(
        [`${targetYear}-07-20`, `${targetYear}-07-25`, `${targetYear}-07-30`],
        [`${targetYear}-07-21`, `${targetYear}-07-26`, `${targetYear}-07-31`],
        [`${targetYear}-07-20`, `${targetYear}-07-24`, `${targetYear}-07-29`],
        [`${targetYear}-07-20`, `${targetYear}-07-23`, `${targetYear}-07-27`],
        [`${targetYear}-07-22`, `${targetYear}-07-26`, `${targetYear}-07-30`],
        [`${targetYear}-07-23`, `${targetYear}-07-27`, `${targetYear}-07-31`]
      );
    } else if (targetCount === 2) {
      preferredTemplates.push(
        [`${targetYear}-07-22`, `${targetYear}-07-28`],
        [`${targetYear}-07-20`, `${targetYear}-07-26`],
        [`${targetYear}-07-24`, `${targetYear}-07-30`],
        [`${targetYear}-07-25`, `${targetYear}-07-31`],
        [`${targetYear}-07-21`, `${targetYear}-07-27`]
      );
    } else {
      preferredTemplates.push(
        [`${targetYear}-07-26`],
        [`${targetYear}-07-25`],
        [`${targetYear}-07-27`],
        [`${targetYear}-07-24`],
        [`${targetYear}-07-28`],
        [`${targetYear}-07-30`],
        [`${targetYear}-07-22`]
      );
    }
  } else if (region === 'BR') {
    if (targetCount === 3) {
      preferredTemplates.push(
        [`${targetYear}-02-10`, `${targetYear}-02-12`, `${targetYear}-02-15`],
        [`${targetYear}-02-10`, `${targetYear}-02-13`, `${targetYear}-02-15`],
        [`${targetYear}-02-11`, `${targetYear}-02-13`, `${targetYear}-02-15`],
        [`${targetYear}-02-10`, `${targetYear}-02-12`, `${targetYear}-02-14`]
      );
    } else if (targetCount === 2) {
      preferredTemplates.push(
        [`${targetYear}-02-10`, `${targetYear}-02-14`],
        [`${targetYear}-02-11`, `${targetYear}-02-15`],
        [`${targetYear}-02-10`, `${targetYear}-02-13`],
        [`${targetYear}-02-12`, `${targetYear}-02-15`]
      );
    } else {
      preferredTemplates.push(
        [`${targetYear}-02-13`],
        [`${targetYear}-02-12`],
        [`${targetYear}-02-14`],
        [`${targetYear}-02-11`],
        [`${targetYear}-02-15`],
        [`${targetYear}-02-10`]
      );
    }
  } else if (region === 'SA_OTHER') {
    if (targetCount === 3) {
      preferredTemplates.push(
        [`${targetYear}-01-15`, `${targetYear}-01-20`, `${targetYear}-01-25`],
        [`${targetYear}-01-16`, `${targetYear}-01-20`, `${targetYear}-01-24`],
        [`${targetYear}-01-15`, `${targetYear}-01-19`, `${targetYear}-01-23`],
        [`${targetYear}-01-17`, `${targetYear}-01-21`, `${targetYear}-01-25`]
      );
    } else if (targetCount === 2) {
      preferredTemplates.push(
        [`${targetYear}-01-17`, `${targetYear}-01-23`],
        [`${targetYear}-01-16`, `${targetYear}-01-22`],
        [`${targetYear}-01-18`, `${targetYear}-01-24`],
        [`${targetYear}-01-15`, `${targetYear}-01-21`]
      );
    } else {
      preferredTemplates.push(
        [`${targetYear}-01-20`],
        [`${targetYear}-01-19`],
        [`${targetYear}-01-21`],
        [`${targetYear}-01-18`],
        [`${targetYear}-01-22`],
        [`${targetYear}-01-24`]
      );
    }
  } else {
    // OTHER: anchor strictly so the LAST match is 7 days before firstOfficialDate (windowEnd)
    const lastDate = windowEnd;
    if (targetCount === 3) {
      preferredTemplates.push(
        [addDays(lastDate, -10), addDays(lastDate, -5), lastDate],
        [addDays(lastDate, -8), addDays(lastDate, -4), lastDate],
        [addDays(lastDate, -6), addDays(lastDate, -3), lastDate],
        [addDays(lastDate, -5), addDays(lastDate, -2), lastDate]
      );
    } else if (targetCount === 2) {
      preferredTemplates.push(
        [addDays(lastDate, -5), lastDate],
        [addDays(lastDate, -4), lastDate],
        [addDays(lastDate, -3), lastDate],
        [addDays(lastDate, -6), lastDate]
      );
    } else {
      preferredTemplates.push([lastDate]);
    }
  }

  for (const template of preferredTemplates) {
    const valid = template.every(
      (d) => d >= minDate && d <= windowEnd && !busy.has(d)
    );
    if (valid) return template;
  }

  // Dynamic fallback packing inside [minDate, windowEnd]
  const tryPack = (minGapDays: number): string[] => {
    const available: string[] = [];
    let cursor = minDate;
    let safety = 0;
    while (cursor <= windowEnd && safety < 40) {
      if (!busy.has(cursor)) {
        available.push(cursor);
      }
      cursor = addDays(cursor, 1);
      safety++;
    }
    if (available.length < targetCount) return [];
    if (targetCount === 1) {
      return [region === 'OTHER' ? available[available.length - 1] : available[Math.floor(available.length / 2)]];
    }

    // For OTHER, anchor from the END so last match stays as close to firstOfficialDate - 7 as possible
    if (region === 'OTHER') {
      const picked: string[] = [available[available.length - 1]];
      for (let i = available.length - 2; i >= 0 && picked.length < targetCount; i--) {
        if (daysBetween(available[i], picked[0]) >= minGapDays) {
          picked.unshift(available[i]);
        }
      }
      return picked.length === targetCount ? picked : [];
    }

    const picked: string[] = [available[0]];
    for (let i = 1; i < available.length && picked.length < targetCount; i++) {
      if (daysBetween(picked[picked.length - 1], available[i]) >= minGapDays) {
        picked.push(available[i]);
      }
    }
    return picked.length === targetCount ? picked : [];
  };

  for (const gap of region === 'BR' ? [2, 1] : [4, 3, 2, 1]) {
    const packed = tryPack(gap);
    if (packed.length === targetCount) return packed;
  }

  return [];
}

export interface PreSeasonWindowAvailability {
  isOpen: boolean;
  hemisphere: 'EU' | 'SA';
  region: PreSeasonRegion;
  windowLabel: string;
  requiredMatches: 1 | 2 | 3;
  firstOfficialDate: string | null;
  scheduledDates: string[];
  reasonClosed?: string;
}

export function getPreSeasonWindowAvailability(params: {
  userClub: Club;
  currentDate: string;
  seasonYear: number;
  allFixtures: Fixture[];
  tournament?: PreSeasonTournamentState | null;
  history?: PreSeasonHistoryRecord[];
  desiredMatchCount?: 1 | 2 | 3;
}): PreSeasonWindowAvailability {
  const {
    userClub,
    currentDate,
    seasonYear,
    allFixtures,
    tournament,
    history = [],
    desiredMatchCount,
  } = params;
  const region = getClubPreSeasonRegion(userClub);
  const hemisphere = region === 'EU' ? 'EU' : region === 'OTHER' ? getPreSeasonHemisphere(userClub) : 'SA';
  const requiredMatches: 1 | 2 | 3 = desiredMatchCount || (region === 'EU' ? 3 : 2);
  const firstOfficialDate = getEarliestOfficialClubFixtureDate(
    userClub.id,
    allFixtures,
    currentDate
  );
  const windowLabel = getPreSeasonWindowLabel(region, firstOfficialDate);

  const alreadyCompleted =
    (tournament && tournament.year === seasonYear && tournament.completed) ||
    history.some((h) => h.year === seasonYear);

  if (alreadyCompleted) {
    return {
      isOpen: false,
      hemisphere,
      region,
      windowLabel,
      requiredMatches,
      firstOfficialDate,
      scheduledDates: [],
      reasonClosed: `A pré-temporada de ${seasonYear} já foi concluída.`,
    };
  }

  if (tournament && tournament.year === seasonYear && !tournament.completed) {
    return {
      isOpen: false,
      hemisphere,
      region,
      windowLabel,
      requiredMatches,
      firstOfficialDate,
      scheduledDates: tournament.scheduledDates || [],
    };
  }

  const busyDates = new Set<string>();
  for (const f of allFixtures) {
    if (f.date && (f.homeTeamId === userClub.id || f.awayTeamId === userClub.id)) {
      busyDates.add(f.date);
    }
  }

  const scheduledDates = computePreSeasonScheduleDates({
    hemisphere,
    region,
    matchCount: requiredMatches,
    currentDate,
    firstOfficialDate,
    existingBusyDates: busyDates,
  });

  if (scheduledDates.length < requiredMatches) {
    const nextOpenDate =
      region === 'EU'
        ? `20/07/${seasonYear + 1}`
        : region === 'BR'
        ? `10/02/${seasonYear + 1}`
        : region === 'SA_OTHER'
        ? `15/01/${seasonYear + 1}`
        : 'próxima pré-temporada';
    return {
      isOpen: false,
      hemisphere,
      region,
      windowLabel,
      requiredMatches,
      firstOfficialDate,
      scheduledDates: [],
      reasonClosed: `Janela de pré-temporada (${windowLabel}) indisponível para agendar ${requiredMatches} ${
        requiredMatches === 1 ? 'amistoso' : 'amistosos'
      }. Próxima abertura prevista: ${nextOpenDate}.`,
    };
  }

  return {
    isOpen: true,
    hemisphere,
    region,
    windowLabel,
    requiredMatches,
    firstOfficialDate,
    scheduledDates,
  };
}

function avgClubOvr(club: Club): number {
  if (!club.squad.length) return 68;
  const top14 = [...club.squad].sort((a, b) => b.overall - a.overall).slice(0, 14);
  return Math.round(top14.reduce((sum, p) => sum + p.overall, 0) / top14.length);
}

function selectOpponentsForCup(
  cupId: PreSeasonCupId,
  userClub: Club,
  allClubs: Club[],
  count: number
): Club[] {
  const others = allClubs.filter((c) => c.id !== userClub.id && c.squad.length >= 11);
  let pool: Club[] = [];

  if (cupId === 'amistosos_sa_nacional' || cupId === 'copa_verao_br') {
    pool = others.filter(
      (c) =>
        c.country === userClub.country ||
        c.division === userClub.division ||
        c.division === 'A' ||
        c.division === 'B'
    );
  } else if (cupId === 'amistosos_sa_continental' || cupId === 'desafio_sulamericano') {
    pool = others.filter(
      (c) => (c.division === 'SA' || c.division === 'A') && c.country !== userClub.country
    );
    if (pool.length < count) {
      pool = others.filter((c) => c.division === 'SA' || c.division === 'A');
    }
  } else if (cupId === 'copa_atlantica_eu') {
    pool = others.filter((c) => c.division === 'EU');
  } else if (cupId === 'florida_cup_usa') {
    pool = others.filter(
      (c) => c.division === 'EU' || c.division === 'WL' || c.division === 'A' || c.division === 'SA'
    );
  } else {
    pool = others.filter((c) => c.division === 'EU' && c.reputation >= 4);
    if (pool.length < count) {
      pool = others.filter((c) => c.division === 'EU');
    }
  }

  if (pool.length < count) {
    pool = others;
  }

  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

function sortPreSeasonStandings(rows: PreSeasonTeamStanding[]): PreSeasonTeamStanding[] {
  return [...rows].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    const gdA = a.goalsFor - a.goalsAgainst;
    const gdB = b.goalsFor - b.goalsAgainst;
    if (gdB !== gdA) return gdB - gdA;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    return a.clubName.localeCompare(b.clubName);
  });
}

export function startPreSeasonTournament(params: {
  cupId: PreSeasonCupId;
  year: number;
  userClub: Club;
  allClubs: Club[];
  useYouthAndReserves: boolean;
  scheduledDates?: string[];
  currentDate?: string;
  matchCount?: 1 | 2 | 3;
}): {
  tournament: PreSeasonTournamentState;
  calendarFixtures: Fixture[];
  inboxMessage: InboxMessage;
} {
  const {
    cupId,
    year,
    userClub,
    allClubs,
    useYouthAndReserves,
    scheduledDates = [],
    currentDate,
    matchCount,
  } = params;
  const meta = getPreSeasonCatalogEntry(cupId);
  const region = getClubPreSeasonRegion(userClub);
  const hemisphere = meta.hemisphere;
  const totalMatches: 1 | 2 | 3 = matchCount || meta.matchCount;
  const mode: PreSeasonMode =
    totalMatches === 1 ? 'FRIENDLIES_1' : totalMatches === 2 ? 'FRIENDLIES_2' : 'TOURNAMENT_3';

  const opponentsCount = mode === 'TOURNAMENT_3' ? 3 : mode === 'FRIENDLIES_2' ? 2 : 1;
  const opponents = selectOpponentsForCup(cupId, userClub, allClubs, opponentsCount);
  const participants = [userClub, ...opponents];
  const ids = participants.map((c) => c.id);

  const regionalFallbackAll: string[] =
    region === 'EU'
      ? [`${year}-07-20`, `${year}-07-25`, `${year}-07-30`]
      : region === 'BR'
      ? [`${year}-02-10`, `${year}-02-12`, `${year}-02-15`]
      : region === 'SA_OTHER'
      ? [`${year}-01-15`, `${year}-01-20`, `${year}-01-25`]
      : [`${year}-07-20`, `${year}-07-25`, `${year}-07-30`];

  const fallbackDates =
    scheduledDates.length >= totalMatches
      ? scheduledDates.slice(0, totalMatches)
      : totalMatches === 1
      ? [regionalFallbackAll[1] || regionalFallbackAll[0]]
      : totalMatches === 2
      ? [regionalFallbackAll[0], regionalFallbackAll[2] || regionalFallbackAll[1]]
      : regionalFallbackAll;

  const pairings: Array<{ round: 1 | 2 | 3; h: number; a: number }> =
    mode === 'TOURNAMENT_3'
      ? [
          { round: 1, h: 0, a: 1 },
          { round: 1, h: 2, a: 3 },
          { round: 2, h: 0, a: 2 },
          { round: 2, h: 1, a: 3 },
          { round: 3, h: 3, a: 0 },
          { round: 3, h: 1, a: 2 },
        ]
      : mode === 'FRIENDLIES_2'
      ? [
          { round: 1, h: 0, a: 1 },
          { round: 2, h: 2, a: 0 },
        ]
      : [{ round: 1, h: 0, a: 1 }];

  const clubMap = new Map(participants.map((c) => [c.id, c]));
  const calendarFixtures: Fixture[] = [];
  const tourId = `preseason_${year}_${cupId}_${Date.now()}`;

  const fixtures: PreSeasonFixture[] = pairings.map((pair, idx) => {
    const matchDate = fallbackDates[pair.round - 1] || fallbackDates[0];
    const homeId = ids[pair.h];
    const awayId = ids[pair.a];
    const involvesUser = homeId === userClub.id || awayId === userClub.id;
    const calFixId = involvesUser
      ? `fix_preseason_${year}_${cupId}_r${pair.round}_${Date.now()}_${idx}`
      : undefined;

    if (involvesUser && calFixId) {
      const homeClub = clubMap.get(homeId);
      const perMatchFee = Math.round(meta.prizeParticipation / totalMatches);
      calendarFixtures.push({
        id: calFixId,
        round: pair.round,
        competition: 'amistoso_internacional',
        homeTeamId: homeId,
        awayTeamId: awayId,
        homeScore: null,
        awayScore: null,
        played: false,
        date: matchDate,
        time: hemisphere === 'EU' ? '18:00' : '19:30',
        stadiumName: homeClub?.stadium.name || meta.locationLabel,
        cupPhase:
          mode === 'TOURNAMENT_3'
            ? `Pré-Temporada · Rodada ${pair.round}/3`
            : `Amistoso de Pré-Temporada ${pair.round}/${totalMatches}`,
        friendlyCommercialFee: perMatchFee,
        friendlyTourId: tourId,
        friendlyTourTitle: meta.cupName,
        isPreSeasonMatch: true,
        preSeasonRound: pair.round,
      });
    }

    return {
      id: `ps_${year}_${cupId}_r${pair.round}_${idx}`,
      round: pair.round,
      date: matchDate,
      calendarFixtureId: calFixId,
      homeClubId: homeId,
      awayClubId: awayId,
      played: false,
    };
  });

  const standings: PreSeasonTeamStanding[] = participants.map((c) => ({
    clubId: c.id,
    clubName: c.name,
    clubShortName: c.shortName,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    points: 0,
  }));

  const tournament: PreSeasonTournamentState = {
    year,
    cupId: meta.cupId,
    cupName: meta.cupName,
    locationLabel: meta.locationLabel,
    mode,
    hemisphere,
    totalMatches,
    scheduledDates: fallbackDates,
    prizeChampion: meta.prizeChampion,
    prizeRunnerUp: meta.prizeRunnerUp,
    prizeParticipation: meta.prizeParticipation,
    useYouthAndReserves,
    participantClubIds: ids,
    fixtures,
    standings,
    currentRound: 1,
    completed: false,
  };

  const oppNames = opponents.map((c) => c.shortName).join(', ');
  const datesSummary = fallbackDates.map((d) => formatCalendarDate(d)).join(' • ');
  const windowLabel = getPreSeasonWindowLabel(region);
  const inboxDate = currentDate
    ? formatCalendarDate(currentDate)
    : formatCalendarDate(fallbackDates[0]);

  const inboxMessage: InboxMessage = {
    id: `msg_preseason_sched_${year}_${Date.now()}`,
    title: `Pré-Temporada Confirmada: ${meta.cupName} (${totalMatches} ${
      totalMatches === 1 ? 'Jogo' : 'Jogos'
    })`,
    message: `O ${userClub.shortName} agendou ${totalMatches} ${
      totalMatches === 1 ? 'amistoso preparatório' : 'jogos preparatórios'
    } na janela oficial (${windowLabel})! Adversários: ${oppNames}. Datas: ${datesSummary}. Os jogos já estão no seu calendário — você pode disputá-los normalmente ou simular pela aba Pré-Temporada.`,
    date: inboxDate,
    round: 1,
    read: false,
    type: 'BOARD',
  };

  return { tournament, calendarFixtures, inboxMessage };
}

function simulatePreSeasonMatch(
  home: Club,
  away: Club,
  userClubId: string,
  useYouthAndReserves: boolean
): {
  homeScore: number;
  awayScore: number;
  scorers: Array<{ playerName: string; clubId: string; minute: number }>;
} {
  let homeStr = avgClubOvr(home) + 1.5;
  let awayStr = avgClubOvr(away);
  if (useYouthAndReserves) {
    if (home.id === userClubId) homeStr -= 2.5;
    if (away.id === userClubId) awayStr -= 2.5;
  }

  const diff = (homeStr - awayStr) / 14;
  const homeLambda = Math.max(
    0.45,
    Math.min(3.4, 1.35 + diff * 0.8 + (Math.random() - 0.45) * 0.7)
  );
  const awayLambda = Math.max(
    0.4,
    Math.min(3.2, 1.2 - diff * 0.75 + (Math.random() - 0.45) * 0.7)
  );

  const sampleGoals = (lambda: number) => {
    let g = 0;
    const L = Math.exp(-lambda);
    let p = 1;
    while (g < 6) {
      p *= Math.random();
      if (p <= L) break;
      g++;
    }
    return g;
  };

  const homeScore = sampleGoals(homeLambda);
  const awayScore = sampleGoals(awayLambda);

  const pickScorer = (club: Club): string => {
    const attackers = club.squad.filter((p) => p.position === 'FW' || p.position === 'MF');
    const pool = attackers.length > 0 ? attackers : club.squad;
    if (!pool.length) return 'Atacante';
    if (useYouthAndReserves && club.id === userClubId) {
      const youngOrBench = pool.filter((p) => p.age <= 23 || !p.isStarter);
      const usePool = youngOrBench.length > 0 ? youngOrBench : pool;
      return usePool[Math.floor(Math.random() * usePool.length)].name;
    }
    const sorted = [...pool].sort((a, b) => b.overall - a.overall).slice(0, 6);
    return sorted[Math.floor(Math.random() * sorted.length)].name;
  };

  const scorers: Array<{ playerName: string; clubId: string; minute: number }> = [];
  for (let i = 0; i < homeScore; i++) {
    scorers.push({
      playerName: pickScorer(home),
      clubId: home.id,
      minute: Math.max(2, Math.min(90, Math.floor(Math.random() * 88) + 2)),
    });
  }
  for (let i = 0; i < awayScore; i++) {
    scorers.push({
      playerName: pickScorer(away),
      clubId: away.id,
      minute: Math.max(2, Math.min(90, Math.floor(Math.random() * 88) + 2)),
    });
  }
  scorers.sort((a, b) => a.minute - b.minute);

  return { homeScore, awayScore, scorers };
}

function finalizePreSeasonCampaign(params: {
  tournament: PreSeasonTournamentState;
  nextFixtures: PreSeasonFixture[];
  sortedStandings: PreSeasonTeamStanding[];
  userClub: Club;
  date: string;
  userResultLine: string;
}): {
  updatedTournament: PreSeasonTournamentState;
  updatedUserClub: Club;
  completedHistoryRecord: PreSeasonHistoryRecord;
  roundHeadline: string;
} {
  const { tournament, nextFixtures, sortedStandings, userClub, date, userResultLine } = params;
  const mode: PreSeasonMode = tournament.mode || 'TOURNAMENT_3';
  const totalMatches =
    tournament.totalMatches || (mode === 'FRIENDLIES_1' ? 1 : mode === 'FRIENDLIES_2' ? 2 : 3);
  const developedYouthNames: string[] = [...(tournament.developedYouthNames || [])];

  // Realistic pre-season rhythm & U-22 training progress boost (respects realistic OVR caps — no free instant +1 OVR)
  let updatedUserClub: Club = {
    ...userClub,
    squad: userClub.squad.map((p) => {
      const isYoungOrReserve = p.age <= 22 || !p.isStarter;
      const pot = p.potential ?? Math.min(99, p.overall + 4);
      let nextProgress = p.trainingProgress ?? 0;
      if (
        tournament.useYouthAndReserves &&
        isYoungOrReserve &&
        p.age <= 22 &&
        p.overall < pot &&
        developedYouthNames.length < 2
      ) {
        nextProgress = Math.min(95, nextProgress + 6);
        developedYouthNames.push(p.name);
      }
      return {
        ...p,
        trainingProgress: nextProgress,
        condition: Math.max(78, Math.min(100, p.condition + (tournament.useYouthAndReserves && p.isStarter ? 6 : 2))),
      };
    }),
  };

  let championClubId: string | undefined;
  let userFinalRank: number | undefined;
  let prizeAwarded: number;
  let summaryText: string | undefined;
  let userWon = false;

  if (mode === 'FRIENDLIES_2' || mode === 'FRIENDLIES_1') {
    const userFixes = nextFixtures.filter(
      (f) => f.played && (f.homeClubId === userClub.id || f.awayClubId === userClub.id)
    );
    let wins = 0;
    let draws = 0;
    let losses = 0;
    for (const f of userFixes) {
      const isHome = f.homeClubId === userClub.id;
      const gf = isHome ? f.homeScore ?? 0 : f.awayScore ?? 0;
      const ga = isHome ? f.awayScore ?? 0 : f.homeScore ?? 0;
      if (gf > ga) wins += 1;
      else if (gf === ga) draws += 1;
      else losses += 1;
    }
    if (mode === 'FRIENDLIES_1') {
      userWon = wins === 1;
      userFinalRank = wins === 1 ? 1 : draws === 1 ? 2 : 3;
      prizeAwarded =
        wins === 1
          ? Math.round(tournament.prizeRunnerUp * 0.75)
          : Math.round(tournament.prizeParticipation * 0.6);
    } else {
      userWon = wins === 2;
      userFinalRank = wins === 2 ? 1 : wins === 1 ? 2 : 3;
      prizeAwarded =
        wins === 2
          ? tournament.prizeChampion
          : wins === 1
          ? tournament.prizeRunnerUp
          : tournament.prizeParticipation;
    }
    summaryText = `${wins}V ${draws}E ${losses}D`;
    championClubId = userWon ? userClub.id : undefined;
  } else {
    championClubId = sortedStandings[0]?.clubId;
    const rankIdx = sortedStandings.findIndex((s) => s.clubId === userClub.id);
    userFinalRank = rankIdx === -1 ? 4 : rankIdx + 1;
    userWon = championClubId === userClub.id;
    prizeAwarded =
      userFinalRank === 1
        ? tournament.prizeChampion
        : userFinalRank === 2
        ? tournament.prizeRunnerUp
        : tournament.prizeParticipation;
  }

  updatedUserClub = {
    ...updatedUserClub,
    finances: recordFinanceLedgerMutation(updatedUserClub.finances, {
      date,
      category: 'PRIZES',
      type: 'INCOME',
      amount: prizeAwarded,
      description:
        mode === 'FRIENDLIES_2' || mode === 'FRIENDLIES_1'
          ? `Cota & Bônus de Pré-Temporada (${tournament.cupName} · ${summaryText})`
          : `Premiação ${tournament.cupName} (${userFinalRank}º lugar)`,
      applyToBalance: true,
    }),
  };

  const completedHistoryRecord: PreSeasonHistoryRecord = {
    year: tournament.year,
    cupId: tournament.cupId,
    cupName: tournament.cupName,
    mode,
    championClubId: championClubId || userClub.id,
    championClubName:
      mode === 'FRIENDLIES_2' || mode === 'FRIENDLIES_1'
        ? `${userClub.shortName} (${summaryText})`
        : sortedStandings[0]?.clubName || userClub.name,
    userRank: userFinalRank || 1,
    userWon,
    prizeEarned: prizeAwarded,
    summaryText,
  };

  const updatedTournament: PreSeasonTournamentState = {
    ...tournament,
    fixtures: nextFixtures,
    standings: sortedStandings,
    currentRound: totalMatches + 1,
    completed: true,
    championClubId,
    userFinalRank,
    prizeAwarded,
    developedYouthNames,
  };

  const roundHeadline =
    mode === 'FRIENDLIES_2' || mode === 'FRIENDLIES_1'
      ? `Pré-Temporada concluída (${summaryText})! Último jogo: ${userResultLine} · +R$ ${(
          prizeAwarded / 1_000_000
        ).toFixed(2)}M em cotas comerciais.`
      : `${tournament.cupName} encerrada! ${userResultLine} — ${
          userFinalRank === 1 ? 'CAMPEÃO!' : `${userFinalRank}º lugar`
        } (+R$ ${(prizeAwarded / 1_000_000).toFixed(2)}M).`;

  return {
    updatedTournament,
    updatedUserClub,
    completedHistoryRecord,
    roundHeadline,
  };
}

function applyResultToStandings(
  standingsMap: Map<string, PreSeasonTeamStanding>,
  homeId: string,
  awayId: string,
  homeScore: number,
  awayScore: number
) {
  const sHome = standingsMap.get(homeId);
  const sAway = standingsMap.get(awayId);
  if (!sHome || !sAway) return;
  sHome.played += 1;
  sAway.played += 1;
  sHome.goalsFor += homeScore;
  sHome.goalsAgainst += awayScore;
  sAway.goalsFor += awayScore;
  sAway.goalsAgainst += homeScore;
  if (homeScore > awayScore) {
    sHome.won += 1;
    sHome.points += 3;
    sAway.lost += 1;
  } else if (homeScore < awayScore) {
    sAway.won += 1;
    sAway.points += 3;
    sHome.lost += 1;
  } else {
    sHome.drawn += 1;
    sAway.drawn += 1;
    sHome.points += 1;
    sAway.points += 1;
  }
}

/**
 * Automatically synchronizes PreSeasonTournamentState whenever the user plays or instant-simulates
 * a scheduled pre-season calendar fixture (`isPreSeasonMatch === true`).
 */
export function syncPreSeasonAfterPlayedFixture(params: {
  tournament: PreSeasonTournamentState;
  playedFixture: Fixture;
  userClub: Club;
  allClubs: Club[];
  date: string;
}): {
  updatedTournament: PreSeasonTournamentState;
  updatedUserClub: Club;
  completedHistoryRecord: PreSeasonHistoryRecord | null;
  roundHeadline: string;
} | null {
  const { tournament, playedFixture, userClub, allClubs, date } = params;
  if (tournament.completed) return null;

  const targetIdx = tournament.fixtures.findIndex(
    (f) =>
      !f.played &&
      (f.calendarFixtureId === playedFixture.id ||
        (playedFixture.preSeasonRound &&
          f.round === playedFixture.preSeasonRound &&
          ((f.homeClubId === playedFixture.homeTeamId && f.awayClubId === playedFixture.awayTeamId) ||
            (f.homeClubId === playedFixture.awayTeamId && f.awayClubId === playedFixture.homeTeamId))))
  );
  if (targetIdx === -1) return null;

  const targetFix = tournament.fixtures[targetIdx];
  const roundToSync = targetFix.round;
  const clubMap = new Map(allClubs.map((c) => [c.id, c]));
  clubMap.set(userClub.id, userClub);

  const standingsMap = new Map(tournament.standings.map((s) => [s.clubId, { ...s }]));
  const homeScore = playedFixture.homeScore ?? 0;
  const awayScore = playedFixture.awayScore ?? 0;
  const extractedScorers = (playedFixture.events || [])
    .filter((ev) => ev.type === 'GOL' || ev.type === 'PENALTI_GOL' || ev.type === 'GOL_CONTRA')
    .map((ev) => ({
      playerName: ev.playerName || 'Jogador',
      clubId: ev.teamId,
      minute: ev.minute,
    }));

  const homeClub = clubMap.get(targetFix.homeClubId);
  const awayClub = clubMap.get(targetFix.awayClubId);
  const userResultLine = `${homeClub?.shortName || targetFix.homeClubId} ${homeScore} x ${awayScore} ${
    awayClub?.shortName || targetFix.awayClubId
  }`;

  const nextFixtures = tournament.fixtures.map((fix, idx) => {
    if (idx === targetIdx) {
      applyResultToStandings(standingsMap, fix.homeClubId, fix.awayClubId, homeScore, awayScore);
      return {
        ...fix,
        played: true,
        homeScore,
        awayScore,
        scorers: extractedScorers,
      };
    }
    // Simulate paired CPU-vs-CPU match in the same round for 4-team EU tournament
    if (fix.round === roundToSync && !fix.played) {
      const h = clubMap.get(fix.homeClubId);
      const a = clubMap.get(fix.awayClubId);
      if (!h || !a) return fix;
      const sim = simulatePreSeasonMatch(h, a, userClub.id, tournament.useYouthAndReserves);
      applyResultToStandings(standingsMap, h.id, a.id, sim.homeScore, sim.awayScore);
      return {
        ...fix,
        played: true,
        homeScore: sim.homeScore,
        awayScore: sim.awayScore,
        scorers: sim.scorers,
      };
    }
    return fix;
  });

  const sortedStandings = sortPreSeasonStandings(Array.from(standingsMap.values()));
  const allPlayed = nextFixtures.every((f) => f.played);
  const nextUnplayedRound =
    nextFixtures.find((f) => !f.played)?.round ?? (tournament.totalMatches || 3) + 1;

  if (allPlayed) {
    return finalizePreSeasonCampaign({
      tournament,
      nextFixtures,
      sortedStandings,
      userClub,
      date,
      userResultLine,
    });
  }

  return {
    updatedTournament: {
      ...tournament,
      fixtures: nextFixtures,
      standings: sortedStandings,
      currentRound: nextUnplayedRound,
    },
    updatedUserClub: userClub,
    completedHistoryRecord: null,
    roundHeadline: `Jogo ${roundToSync} da pré-temporada (${tournament.cupName}): ${userResultLine}.`,
  };
}

export function simulateNextPreSeasonRound(params: {
  tournament: PreSeasonTournamentState;
  userClub: Club;
  allClubs: Club[];
  date: string;
}): {
  updatedTournament: PreSeasonTournamentState;
  updatedUserClub: Club;
  completedHistoryRecord: PreSeasonHistoryRecord | null;
  roundHeadline: string;
  simulatedCalendarUpdates: Array<{
    calendarFixtureId: string;
    homeScore: number;
    awayScore: number;
  }>;
} {
  const { tournament, userClub, allClubs, date } = params;
  const mode: PreSeasonMode = tournament.mode || 'TOURNAMENT_3';
  const totalMatches =
    tournament.totalMatches || (mode === 'FRIENDLIES_1' ? 1 : mode === 'FRIENDLIES_2' ? 2 : 3);

  if (tournament.completed || tournament.currentRound > totalMatches) {
    return {
      updatedTournament: tournament,
      updatedUserClub: userClub,
      completedHistoryRecord: null,
      roundHeadline: 'Pré-temporada já encerrada.',
      simulatedCalendarUpdates: [],
    };
  }

  const clubMap = new Map(allClubs.map((c) => [c.id, c]));
  clubMap.set(userClub.id, userClub);

  const standingsMap = new Map(tournament.standings.map((s) => [s.clubId, { ...s }]));
  const roundToPlay = tournament.currentRound;
  let userResultLine = '';
  const simulatedCalendarUpdates: Array<{
    calendarFixtureId: string;
    homeScore: number;
    awayScore: number;
  }> = [];

  const nextFixtures = tournament.fixtures.map((fix) => {
    if (fix.round !== roundToPlay || fix.played) return fix;
    const home = clubMap.get(fix.homeClubId);
    const away = clubMap.get(fix.awayClubId);
    if (!home || !away) return fix;

    const sim = simulatePreSeasonMatch(home, away, userClub.id, tournament.useYouthAndReserves);
    applyResultToStandings(standingsMap, home.id, away.id, sim.homeScore, sim.awayScore);

    if (home.id === userClub.id || away.id === userClub.id) {
      userResultLine = `${home.shortName} ${sim.homeScore} x ${sim.awayScore} ${away.shortName}`;
    }
    if (fix.calendarFixtureId) {
      simulatedCalendarUpdates.push({
        calendarFixtureId: fix.calendarFixtureId,
        homeScore: sim.homeScore,
        awayScore: sim.awayScore,
      });
    }

    return {
      ...fix,
      played: true,
      homeScore: sim.homeScore,
      awayScore: sim.awayScore,
      scorers: sim.scorers,
    };
  });

  const sortedStandings = sortPreSeasonStandings(Array.from(standingsMap.values()));
  const allPlayed = nextFixtures.every((f) => f.played);

  if (allPlayed) {
    const fin = finalizePreSeasonCampaign({
      tournament,
      nextFixtures,
      sortedStandings,
      userClub,
      date,
      userResultLine,
    });
    return {
      ...fin,
      simulatedCalendarUpdates,
    };
  }

  const nextRound = nextFixtures.find((f) => !f.played)?.round ?? roundToPlay + 1;
  const updatedUserClub: Club = {
    ...userClub,
    squad: userClub.squad.map((p) => ({
      ...p,
      condition: Math.max(
        74,
        Math.min(100, p.condition + (tournament.useYouthAndReserves && p.isStarter ? 4 : -2))
      ),
    })),
  };

  return {
    updatedTournament: {
      ...tournament,
      fixtures: nextFixtures,
      standings: sortedStandings,
      currentRound: nextRound,
      completed: false,
    },
    updatedUserClub,
    completedHistoryRecord: null,
    roundHeadline: `Rodada ${roundToPlay} da ${tournament.cupName}: ${userResultLine}.`,
    simulatedCalendarUpdates,
  };
}
