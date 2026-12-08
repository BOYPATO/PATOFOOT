import {
  Club,
  Fixture,
  InboxMessage,
  PreSeasonCupId,
  PreSeasonFixture,
  PreSeasonHistoryRecord,
  PreSeasonMode,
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
  matchCount: 2 | 3;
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
      'Quadrangular europeu de 3 jogos em julho antes da abertura das ligas oficiais. Ótimo ritmo competitivo e oportunidade de rodar jovens da base.',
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
      'Torneio amistoso de 3 jogos em julho nos EUA com grande exposição comercial, premiação elevada e confrontos internacionais.',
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
      'Quadrangular de altíssimo nível técnico em julho (3 jogos) contra potências europeias antes do início dos campeonatos oficiais.',
    prizeChampion: 12_000_000,
    prizeRunnerUp: 6_200_000,
    prizeParticipation: 3_400_000,
    minReputationHint: 80,
  },

  // =========================================================================
  // AMÉRICA DO SUL & BRASIL (INÍCIO 01/01 · 2 AMISTOSOS EM JANEIRO)
  // =========================================================================
  {
    cupId: 'amistosos_sa_nacional',
    cupName: 'Série Preparatória Nacional',
    locationLabel: 'Em Casa & CT (Janeiro)',
    hemisphere: 'SA',
    mode: 'FRIENDLIES_2',
    matchCount: 2,
    difficultyLabel: 'Regional',
    description:
      'Dois amistosos preparatórios no início de janeiro contra clubes nacionais para ajustar a formação e dar ritmo antes da estreia oficial.',
    prizeChampion: 1_600_000,
    prizeRunnerUp: 1_100_000,
    prizeParticipation: 800_000,
    minReputationHint: 35,
  },
  {
    cupId: 'amistosos_sa_continental',
    cupName: 'Amistosos Internacionais de Verão',
    locationLabel: 'América do Sul (Janeiro)',
    hemisphere: 'SA',
    mode: 'FRIENDLIES_2',
    matchCount: 2,
    difficultyLabel: 'Continental',
    description:
      'Dois amistosos internacionais no início de janeiro contra rivais tradicionais da América do Sul, com maior cota comercial e teste de alto nível.',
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

export function getPreSeasonHemisphere(club?: Club | null): 'EU' | 'SA' {
  return isSplitCalendarClub(club) ? 'EU' : 'SA';
}

export function getPreSeasonCatalogForClub(club?: Club | null): PreSeasonCupCatalogEntry[] {
  const hemisphere = getPreSeasonHemisphere(club);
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
 * Computes valid pre-season match dates strictly BEFORE the club's first official fixture:
 * - Europe (July): 3 dates in July (e.g. Jul 8, Jul 14, Jul 20 — or compressed to Jul 5, 11, 17 if Russia starts Jul 24)
 * - South America / Brazil (January): 2 dates in January (e.g. Jan 4 & Jan 7 before Estaduais on Jan 10+)
 */
export function computePreSeasonScheduleDates(params: {
  hemisphere: 'EU' | 'SA';
  currentDate: string;
  firstOfficialDate: string | null;
  existingBusyDates?: Set<string>;
}): string[] {
  const { hemisphere, currentDate, firstOfficialDate, existingBusyDates } = params;
  const year = Number(currentDate.slice(0, 4)) || 2026;
  const month = Number(currentDate.slice(5, 7)) || (hemisphere === 'EU' ? 7 : 1);
  const busy = existingBusyDates || new Set<string>();

  const targetCount = hemisphere === 'EU' ? 3 : 2;
  const expectedMonth = hemisphere === 'EU' ? 7 : 1;
  if (month !== expectedMonth) return [];

  const monthEnd = hemisphere === 'EU' ? `${year}-07-31` : `${year}-01-31`;
  // Keep at least 2 days before the first official fixture when possible, fallback to 1 day if very tight
  const hardCeiling =
    firstOfficialDate && firstOfficialDate <= monthEnd
      ? addDays(firstOfficialDate, -2)
      : firstOfficialDate && firstOfficialDate > monthEnd
      ? monthEnd
      : monthEnd;

  const fallbackCeiling =
    firstOfficialDate && firstOfficialDate <= monthEnd
      ? addDays(firstOfficialDate, -1)
      : monthEnd;

  const minDate = addDays(currentDate, 1);
  if (minDate > fallbackCeiling) return [];

  // Preferred template dates for clean spacing
  const preferredTemplates: string[][] =
    hemisphere === 'EU'
      ? [
          [`${year}-07-08`, `${year}-07-14`, `${year}-07-20`],
          [`${year}-07-06`, `${year}-07-12`, `${year}-07-18`],
          [`${year}-07-05`, `${year}-07-10`, `${year}-07-16`],
          [`${year}-07-04`, `${year}-07-09`, `${year}-07-14`],
        ]
      : [
          [`${year}-01-04`, `${year}-01-07`],
          [`${year}-01-03`, `${year}-01-06`],
          [`${year}-01-05`, `${year}-01-08`],
          [`${year}-01-02`, `${year}-01-05`],
        ];

  for (const template of preferredTemplates) {
    const valid = template.every(
      (d) => d >= minDate && d <= hardCeiling && !busy.has(d)
    );
    if (valid) return template;
  }

  // Dynamic fallback spacing between minDate and hardCeiling (then fallbackCeiling)
  const tryPack = (ceiling: string, minGapDays: number): string[] => {
    const span = daysBetween(minDate, ceiling);
    if (span < (targetCount - 1) * minGapDays) return [];
    const step = Math.max(minGapDays, Math.floor(span / targetCount));
    const picked: string[] = [];
    let cursor = minDate;
    for (let i = 0; i < targetCount; i++) {
      let candidate = i === 0 ? cursor : addDays(picked[i - 1], step);
      while (candidate <= ceiling && busy.has(candidate)) {
        candidate = addDays(candidate, 1);
      }
      if (candidate > ceiling) return [];
      picked.push(candidate);
      cursor = addDays(candidate, minGapDays);
    }
    return picked;
  };

  const packed =
    tryPack(hardCeiling, hemisphere === 'EU' ? 4 : 3) ||
    [];
  if (packed.length === targetCount) return packed;

  const packedTight = tryPack(hardCeiling, 2);
  if (packedTight.length === targetCount) return packedTight;

  const packedLastResort = tryPack(fallbackCeiling, 2);
  return packedLastResort.length === targetCount ? packedLastResort : [];
}

export interface PreSeasonWindowAvailability {
  isOpen: boolean;
  hemisphere: 'EU' | 'SA';
  requiredMatches: 2 | 3;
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
}): PreSeasonWindowAvailability {
  const { userClub, currentDate, seasonYear, allFixtures, tournament, history = [] } = params;
  const hemisphere = getPreSeasonHemisphere(userClub);
  const requiredMatches: 2 | 3 = hemisphere === 'EU' ? 3 : 2;
  const firstOfficialDate = getEarliestOfficialClubFixtureDate(
    userClub.id,
    allFixtures,
    currentDate
  );

  const alreadyCompleted =
    (tournament && tournament.year === seasonYear && tournament.completed) ||
    history.some((h) => h.year === seasonYear);

  if (alreadyCompleted) {
    return {
      isOpen: false,
      hemisphere,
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
    currentDate,
    firstOfficialDate,
    existingBusyDates: busyDates,
  });

  if (scheduledDates.length < requiredMatches) {
    const windowMonthLabel = hemisphere === 'EU' ? 'Julho' : 'Janeiro';
    return {
      isOpen: false,
      hemisphere,
      requiredMatches,
      firstOfficialDate,
      scheduledDates: [],
      reasonClosed:
        firstOfficialDate && currentDate >= firstOfficialDate
          ? `Os campeonatos oficiais já começaram. Novos convites de pré-temporada abrirão em ${
              hemisphere === 'EU' ? `01/07/${seasonYear + 1}` : `01/01/${seasonYear + 1}`
            }.`
          : `Não há datas livres suficientes em ${windowMonthLabel} antes da estreia oficial (${
              firstOfficialDate ? formatCalendarDate(firstOfficialDate) : 'em breve'
            }) para agendar ${requiredMatches} jogos.`,
    };
  }

  return {
    isOpen: true,
    hemisphere,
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
  } = params;
  const meta = getPreSeasonCatalogEntry(cupId);
  const mode: PreSeasonMode = meta.mode;
  const hemisphere = meta.hemisphere;
  const totalMatches = meta.matchCount;

  const opponentsCount = mode === 'TOURNAMENT_3' ? 3 : 2;
  const opponents = selectOpponentsForCup(cupId, userClub, allClubs, opponentsCount);
  const participants = [userClub, ...opponents];
  const ids = participants.map((c) => c.id);

  const fallbackDates =
    scheduledDates.length >= totalMatches
      ? scheduledDates.slice(0, totalMatches)
      : hemisphere === 'EU'
      ? [`${year}-07-08`, `${year}-07-14`, `${year}-07-20`]
      : [`${year}-01-04`, `${year}-01-07`];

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
      : [
          { round: 1, h: 0, a: 1 },
          { round: 2, h: 2, a: 0 },
        ];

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
      const perMatchFee =
        mode === 'FRIENDLIES_2'
          ? Math.round(meta.prizeParticipation / 2)
          : Math.round(meta.prizeParticipation / 3);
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
            : `Amistoso de Pré-Temporada ${pair.round}/2`,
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
  const inboxDate = currentDate
    ? formatCalendarDate(currentDate)
    : formatCalendarDate(fallbackDates[0]);

  const inboxMessage: InboxMessage = {
    id: `msg_preseason_sched_${year}_${Date.now()}`,
    title:
      mode === 'TOURNAMENT_3'
        ? `Pré-Temporada Confirmada: ${meta.cupName} (3 Jogos em Julho)`
        : `Pré-Temporada Confirmada: 2 Amistosos em Janeiro (${meta.cupName})`,
    message:
      mode === 'TOURNAMENT_3'
        ? `O ${userClub.shortName} confirmou participação na ${meta.cupName} (${meta.locationLabel}) com 3 jogos no calendário de julho antes dos campeonatos oficiais! Adversários: ${oppNames}. Datas agendadas: ${datesSummary}. Os jogos já aparecem no seu calendário — você pode jogá-los normalmente no dia da partida ou simular pela aba Pré-Temporada.`
        : `O ${userClub.shortName} agendou 2 amistosos preparatórios em janeiro antes da estreia oficial! Adversários: ${oppNames}. Datas agendadas: ${datesSummary}. Os jogos já estão no seu calendário de janeiro — você pode disputá-los no dia da partida ou acompanhar pela aba Pré-Temporada.`,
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
  const totalMatches = tournament.totalMatches || (mode === 'FRIENDLIES_2' ? 2 : 3);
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
        nextProgress = Math.min(95, nextProgress + 28);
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

  if (mode === 'FRIENDLIES_2') {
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
    userWon = wins === 2;
    userFinalRank = wins === 2 ? 1 : wins === 1 ? 2 : 3;
    prizeAwarded =
      wins === 2
        ? tournament.prizeChampion
        : wins === 1
        ? tournament.prizeRunnerUp
        : tournament.prizeParticipation;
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
        mode === 'FRIENDLIES_2'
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
      mode === 'FRIENDLIES_2'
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
    mode === 'FRIENDLIES_2'
      ? `Pré-Temporada de Janeiro concluída (${summaryText})! Último jogo: ${userResultLine} · +R$ ${(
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
  const totalMatches = tournament.totalMatches || (mode === 'FRIENDLIES_2' ? 2 : 3);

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
