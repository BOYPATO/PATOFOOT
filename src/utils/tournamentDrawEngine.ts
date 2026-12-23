import { Club, CompetitionType, Fixture, GameSave, InboxMessage, SouthAmericanCupId, Standing } from '../types/game';
import {
  build32ClubContinentalCompetition,
  build36ClubUefaLeagueCompetition,
  buildCopaNordeste20Competition,
  buildSerieDRegionalizedGroups,
  COMPETITIONS_CATALOG,
  COPA_NORDESTE_2026_CLUB_IDS,
  drawCopaNordesteGroups,
  generateLibertadoresFixtures,
  generateSulamericanaFixtures,
} from './competitionsEngine';
import {
  addDays,
  assignVariedMatchDaySlot,
  getAfcChampionsCalendarDates,
  getContinentalFinalDates,
  getRoundDate,
  getSerieDScheduleDates,
  getUefaCompetitionCalendarDates,
  LIBERTADORES_2027_CALENDAR,
} from './calendarUtils';
import {
  computeConmebolContinentalQualifiers,
  getConmebolClubRankingScore,
  OFFICIAL_LIBERTADORES_2027,
  OFFICIAL_SULAMERICANA_2027,
  seedContinentalGroupsWithCountryProtection,
  seedLibertadoresGroupsWithConmebolPots,
  SULA_COUNTRY_CODE_TO_NAME,
} from './southAmericaLeaguesEngine';
import { computeUefaContinentalQualifiers } from './europeLeaguesEngine';
import { buildBalancedEightRoundConferenceFixtures } from './afcChampionsEngine';
import {
  buildCafCountrySeparatedGroups,
  computeCafContinentalQualifiers,
  generateCafChampionsFixtures,
  generateCafConfederationFixtures,
  resolveCafCountryByClubId,
} from './cafCompetitionsEngine';
import { computeSuperMundial32Qualifiers, generateSuperMundialFixtures } from './superClubWorldCupEngine';
import { getClubSectorRatings } from './clubRatingsEngine';
import { withWorldGuestClubs } from './intercontinentalEngine';
import { resolveCupChampionId, resolveCupRunnerUpId } from './multiLeagueEngine';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getCompetitionSeasonYear(save: GameSave, competition: CompetitionType): number {
  const isEu =
    competition === 'champions_league' ||
    competition === 'europa_league' ||
    competition === 'conference_league' ||
    competition === 'afc_champions' ||
    competition === 'afc_champions_2' ||
    competition === 'caf_champions' ||
    competition === 'caf_confederation';
  if (isEu) {
    return save.europeSeasonYear ?? save.currentSeasonYear;
  }
  return save.saSeasonYear ?? save.currentSeasonYear;
}

export function getClubCompetitionFixturesAndStandings(
  save: GameSave,
  competition: CompetitionType
): { fixtures: Fixture[]; standings: Standing[] } {
  switch (competition) {
    case 'libertadores':
      return {
        fixtures: save.fixturesLibertadores || [],
        standings: save.standingsLibertadores || [],
      };
    case 'sulamericana':
      return {
        fixtures: save.fixturesSulamericana || [],
        standings: save.standingsSulamericana || [],
      };
    case 'copa_internacional':
      return {
        fixtures: save.fixturesCopaInternacional || [],
        standings: save.standingsCopaInternacional || [],
      };
    case 'super_mundial_clubes':
      return {
        fixtures: save.fixturesSuperMundial || [],
        standings: save.standingsSuperMundial || [],
      };
    case 'champions_league':
      return {
        fixtures: save.fixturesChampionsLeague || [],
        standings: save.standingsChampionsLeague || [],
      };
    case 'europa_league':
      return {
        fixtures: save.fixturesEuropaLeague || [],
        standings: save.standingsEuropaLeague || [],
      };
    case 'conference_league':
      return {
        fixtures: save.fixturesConferenceLeague || [],
        standings: save.standingsConferenceLeague || [],
      };
    case 'afc_champions':
      return {
        fixtures: save.fixturesAfcChampions || [],
        standings: save.standingsAfcChampions || [],
      };
    case 'afc_champions_2':
      return {
        fixtures: save.fixturesAfcChampionsTwo || [],
        standings: save.standingsAfcChampionsTwo || [],
      };
    case 'caf_champions':
      return {
        fixtures: save.fixturesCafChampions || [],
        standings: save.standingsCafChampions || [],
      };
    case 'caf_confederation':
      return {
        fixtures: save.fixturesCafConfederation || [],
        standings: save.standingsCafConfederation || [],
      };
    case 'serie_d':
      return {
        fixtures: save.fixturesD || [],
        standings: save.standingsD || [],
      };
    case 'copa_brasil':
      return {
        fixtures: save.fixturesCopaBrasil || [],
        standings: [],
      };
    case 'concacaf_champions':
      return {
        fixtures: save.fixturesConcacafChampions || [],
        standings: [],
      };
    case 'copa_nordeste':
      return {
        fixtures: save.fixturesCopaNordeste || [],
        standings: save.standingsCopaNordeste || [],
      };
    case 'intercontinental':
      return {
        fixtures: save.fixturesIntercontinental || [],
        standings: [],
      };
    default:
      return { fixtures: [], standings: [] };
  }
}

export const CLUB_AUTO_DRAW_LEAD_DAYS = 5;

export const SPLIT_YEAR_DRAWABLE_COMPETITIONS: CompetitionType[] = [
  'champions_league',
  'europa_league',
  'conference_league',
  'afc_champions',
  'afc_champions_2',
  'caf_champions',
  'caf_confederation',
];

export const CALENDAR_YEAR_DRAWABLE_COMPETITIONS: CompetitionType[] = [
  'libertadores',
  'sulamericana',
  'copa_internacional',
  'super_mundial_clubes',
  'serie_d',
  'copa_brasil',
  'copa_nordeste',
  'concacaf_champions',
];

export const DRAWABLE_SHUFFLED_COMPETITIONS: CompetitionType[] = [
  ...CALENDAR_YEAR_DRAWABLE_COMPETITIONS,
  ...SPLIT_YEAR_DRAWABLE_COMPETITIONS,
];

export function getEarliestCompetitionFixtureDate(fixtures: Fixture[]): string | null {
  if (!fixtures || fixtures.length === 0) return null;
  let earliestConcrete: string | null = null;
  let earliestAny: string | null = null;
  for (const f of fixtures) {
    if (!f.date || !/^\d{4}-\d{2}-\d{2}$/.test(f.date)) continue;
    if (!earliestAny || f.date < earliestAny) {
      earliestAny = f.date;
    }
    if (f.homeTeamId !== 'tbd' && f.awayTeamId !== 'tbd') {
      if (!earliestConcrete || f.date < earliestConcrete) {
        earliestConcrete = f.date;
      }
    }
  }
  return earliestConcrete || earliestAny;
}

export function getScheduledGroupDrawDate(
  competition: CompetitionType,
  year: number
): string | null {
  if ((competition === 'libertadores' || competition === 'sulamericana') && year === 2027) {
    return LIBERTADORES_2027_CALENDAR.groupDrawDate; // '2027-03-17'
  }
  return null;
}

export function isConmebolPreliminaryFixture(
  competition: CompetitionType,
  f: Fixture
): boolean {
  if (competition === 'libertadores') {
    return (
      f.id.startsWith('lib_pre1_') ||
      f.id.startsWith('lib_pre2_') ||
      f.id.startsWith('lib_pre3_')
    );
  }
  if (competition === 'sulamericana') {
    return f.id.startsWith('sula_pre1_');
  }
  return false;
}

export function getClubCompetitionAutoDrawDate(
  save: GameSave,
  competition: CompetitionType
): string | null {
  if (!DRAWABLE_SHUFFLED_COMPETITIONS.includes(competition)) return null;
  const { fixtures } = getClubCompetitionFixturesAndStandings(save, competition);
  if (fixtures.length === 0) return null;
  const year = getCompetitionSeasonYear(save, competition);
  const scheduled = getScheduledGroupDrawDate(competition, year);
  if (scheduled) {
    const hasPlayedMain = fixtures.some(
      (f) => !isConmebolPreliminaryFixture(competition, f) && f.played
    );
    return hasPlayedMain ? null : scheduled;
  }
  if (fixtures.some((f) => f.played)) return null;
  const earliestDate = getEarliestCompetitionFixtureDate(fixtures);
  if (!earliestDate) return null;
  return addDays(earliestDate, -CLUB_AUTO_DRAW_LEAD_DAYS);
}

export function canRegenerateClubCompetitionDraw(
  save: GameSave,
  competition: CompetitionType
): boolean {
  if (!DRAWABLE_SHUFFLED_COMPETITIONS.includes(competition)) return false;
  const { fixtures } = getClubCompetitionFixturesAndStandings(save, competition);
  if (fixtures.length === 0) return false;
  const year = getCompetitionSeasonYear(save, competition);
  if (getScheduledGroupDrawDate(competition, year)) {
    return !fixtures.some((f) => !isConmebolPreliminaryFixture(competition, f) && f.played);
  }
  return !fixtures.some((f) => f.played);
}

function resolveClubDrawSeedOrder(
  ids: string[],
  clubs: Club[],
  defendingChampId?: string | null
): string[] {
  const clubMap = new Map(clubs.map((c) => [c.id, c]));
  return Array.from(new Set(ids))
    .filter((id) => clubMap.has(id))
    .sort((aId, bId) => {
      if (defendingChampId) {
        if (aId === defendingChampId && bId !== defendingChampId) return -1;
        if (bId === defendingChampId && aId !== defendingChampId) return 1;
      }
      const ca = clubMap.get(aId)!;
      const cb = clubMap.get(bId)!;
      const oa = getClubSectorRatings(ca).overall;
      const ob = getClubSectorRatings(cb).overall;
      if (ob !== oa) return ob - oa;
      if (cb.reputation !== ca.reputation) return cb.reputation - ca.reputation;
      return cb.stadium.capacity - ca.stadium.capacity;
    });
}

function seedSerieDGroupsWithShuffle(clubIds: string[], clubs: Club[]): string[][] {
  const clubMap = new Map(clubs.map((c) => [c.id, c]));
  const unique96Clubs = Array.from(new Set(clubIds))
    .map((id) => clubMap.get(id))
    .filter((c): c is Club => Boolean(c))
    .slice(0, 96);

  return buildSerieDRegionalizedGroups(unique96Clubs, { shuffleWithinRegion: true }).map((grp) =>
    grp.map((c) => c.id)
  );
}

function buildSerieDFromGroups(
  groupClubsList: string[][],
  year: number
): { fixtures: Fixture[]; standings: Standing[] } {
  const firstHalfTemplate: Array<Array<[number, number]>> = [
    [
      [0, 5],
      [1, 4],
      [2, 3],
    ],
    [
      [4, 0],
      [5, 3],
      [1, 2],
    ],
    [
      [0, 3],
      [2, 5],
      [4, 1],
    ],
    [
      [2, 0],
      [3, 1],
      [5, 4],
    ],
    [
      [0, 1],
      [4, 2],
      [3, 5],
    ],
  ];
  const fullTenRoundsTemplate: Array<Array<[number, number]>> = [
    ...firstHalfTemplate,
    ...firstHalfTemplate.map((pairs) => pairs.map(([h, a]) => [a, h] as [number, number])),
  ];

  const serieDDates = getSerieDScheduleDates(year);
  const firstOfficialDate = serieDDates[0] || `${year}-04-04`;
  const finalOfficialDate = serieDDates[serieDDates.length - 1] || `${year}-09-12`;
  const fixtures: Fixture[] = [];
  const standings: Standing[] = [];

  for (let gIdx = 0; gIdx < 16; gIdx++) {
    const groupCode = String(gIdx + 1).padStart(2, '0');
    const groupName = `Grupo A${groupCode}`;
    const groupSlice = groupClubsList[gIdx] || [];
    if (groupSlice.length === 0) continue;

    groupSlice.forEach((teamId) => {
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

    if (groupSlice.length < 6) continue;

    fullTenRoundsTemplate.forEach((pairs, rIdx) => {
      const roundNum = rIdx + 1;
      const roundDate = serieDDates[rIdx] || getRoundDate(roundNum, year).date;
      const prevRoundDate = rIdx > 0 ? serieDDates[rIdx - 1] : undefined;
      const nextRoundDate = rIdx + 1 < fullTenRoundsTemplate.length ? serieDDates[rIdx + 1] : undefined;
      pairs.forEach(([hIdx, aIdx], mIdx) => {
        const slot = assignVariedMatchDaySlot(
          roundDate,
          mIdx + gIdx * 3,
          roundNum,
          fullTenRoundsTemplate.length,
          `serie_d_${year}`,
          {
            minDate: firstOfficialDate,
            maxDate: finalOfficialDate,
            prevRoundBaseDate: prevRoundDate,
            nextRoundBaseDate: nextRoundDate,
            region: 'south_america',
            fallbackTime: mIdx === 0 ? '16:00' : '15:00',
          }
        );
        fixtures.push({
          id: `sd_g${groupCode}_r${roundNum}_m${mIdx}`,
          round: roundNum,
          competition: 'serie_d',
          cupPhase: `${groupName} • Rodada ${roundNum}`,
          homeTeamId: groupSlice[hIdx],
          awayTeamId: groupSlice[aIdx],
          homeScore: null,
          awayScore: null,
          played: false,
          date: slot.date,
          time: slot.time,
        });
      });
    });
  }

  const pushTwoLeggedSerieDStage = (
    stagePrefix: string,
    cupPhaseLabel: string,
    tiesCount: number,
    idaRound: number,
    voltaRound: number,
    idaSlotIdx: number,
    voltaSlotIdx: number
  ) => {
    const idaDate = serieDDates[idaSlotIdx] || getRoundDate(idaRound, year).date;
    const voltaDate = serieDDates[voltaSlotIdx] || getRoundDate(voltaRound, year).date;

    for (let i = 0; i < tiesCount; i++) {
      const idaId = tiesCount === 1 ? `${stagePrefix}_ida` : `${stagePrefix}_m${i}_ida`;
      const voltaId = tiesCount === 1 ? `${stagePrefix}_volta` : `${stagePrefix}_m${i}_volta`;
      fixtures.push({
        id: idaId,
        round: idaRound,
        competition: 'serie_d',
        cupPhase: cupPhaseLabel,
        leg: 1,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: idaDate,
        time: '16:00',
      });
      fixtures.push({
        id: voltaId,
        round: voltaRound,
        competition: 'serie_d',
        cupPhase: cupPhaseLabel,
        leg: 2,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: voltaDate,
        time: '16:00',
      });
    }
  };

  pushTwoLeggedSerieDStage('sd_f2', '2ª Fase', 32, 11, 12, 10, 11);
  pushTwoLeggedSerieDStage('sd_f3', '3ª Fase', 16, 13, 14, 12, 13);
  pushTwoLeggedSerieDStage('sd_oitavas', 'Oitavas de Final', 8, 15, 16, 14, 15);
  pushTwoLeggedSerieDStage('sd_quartas', 'Quartas de Final (Valendo Acesso)', 4, 17, 18, 16, 17);
  pushTwoLeggedSerieDStage('sd_semi', 'Semifinal', 2, 19, 20, 18, 19);
  pushTwoLeggedSerieDStage('sd_final', 'Grande Final da Série D', 1, 21, 22, 20, 21);

  return { fixtures, standings };
}

/**
 * Gera um sorteio real e aleatório (respeitando potes, cabeças de chave e trava por país quando aplicável)
 * para qualquer campeonato de clubes ainda não iniciado (0 partidas disputadas).
 */
export function regenerateClubCompetitionDraw(
  save: GameSave,
  competition: CompetitionType
): { updatedSave: GameSave; regenerated: boolean; feedback: string } {
  const allClubs = withWorldGuestClubs(save.clubs);
  const clubsMap = new Map(allClubs.map((c) => [c.id, c]));
  const year = getCompetitionSeasonYear(save, competition);
  const compName = COMPETITIONS_CATALOG[competition]?.name || competition;
  const currentDrawn = save.drawnCompetitions || [];
  const nextDrawn = currentDrawn.includes(competition)
    ? currentDrawn
    : [...currentDrawn, competition];

  const { fixtures: existingFixtures, standings: existingStandings } =
    getClubCompetitionFixturesAndStandings(save, competition);

  if (currentDrawn.includes(competition)) {
    return {
      updatedSave: save,
      regenerated: false,
      feedback: `${compName} já teve o sorteio oficial realizado — não é possível refazer o sorteio.`,
    };
  }

  const scheduledGroupDrawDate = getScheduledGroupDrawDate(competition, year);
  const hasPlayedMainStage = scheduledGroupDrawDate
    ? existingFixtures.some((f) => !isConmebolPreliminaryFixture(competition, f) && f.played)
    : existingFixtures.some((f) => f.played);

  if (existingFixtures.length === 0 || hasPlayedMainStage) {
    return {
      updatedSave: { ...save, drawnCompetitions: nextDrawn },
      regenerated: false,
      feedback: `${compName} já está em andamento — exibindo o sorteio oficial vigente.`,
    };
  }

  const groupLetters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

  const isGroupStageOnlyConmebolDraw =
    Boolean(scheduledGroupDrawDate) &&
    existingFixtures.some((f) => isConmebolPreliminaryFixture(competition, f) && f.played);

  if (isGroupStageOnlyConmebolDraw && competition === 'libertadores') {
    const prelimFixtures = existingFixtures.filter((f) =>
      isConmebolPreliminaryFixture('libertadores', f)
    );
    const maxPrelimRound = prelimFixtures.reduce((max, f) => Math.max(max, f.round), 6);
    const hasAllOfficialDirect28 =
      year === 2027 &&
      OFFICIAL_LIBERTADORES_2027.direct28Ids.every((id) => clubsMap.has(id));

    let groups: Record<string, string[]> = {};
    if (hasAllOfficialDirect28) {
      const direct28Set = new Set(OFFICIAL_LIBERTADORES_2027.direct28Ids);
      const qualifiedOrTbd4 = existingStandings
        .map((s) => s.teamId)
        .filter((id) => !direct28Set.has(id))
        .slice(0, 4);
      while (qualifiedOrTbd4.length < 4) {
        qualifiedOrTbd4.push(`TBD_LIB_G${qualifiedOrTbd4.length + 1}`);
      }
      const fixedPots: [string[], string[], string[], string[]] = [
        [...OFFICIAL_LIBERTADORES_2027.pots[0]],
        [...OFFICIAL_LIBERTADORES_2027.pots[1]],
        [...OFFICIAL_LIBERTADORES_2027.pots[2]],
        [...OFFICIAL_LIBERTADORES_2027.pots[3].slice(0, 4), ...qualifiedOrTbd4],
      ];
      const seeded = seedLibertadoresGroupsWithConmebolPots({
        direct28Ids: [...OFFICIAL_LIBERTADORES_2027.direct28Ids],
        phase3Slots: qualifiedOrTbd4,
        clubs: allClubs,
        libertadoresChampId: 'pal',
        shufflePots: true,
        fixedPots,
      });
      groupLetters.forEach((letter, idx) => {
        groups[`Grupo ${letter}`] = seeded.groups[idx] || [];
      });
    } else {
      const byPot: string[][] = [[], [], [], []];
      groupLetters.forEach((letter) => {
        const rows = existingStandings.filter((s) => s.group === `Grupo ${letter}`);
        rows.forEach((row, pIdx) => {
          if (byPot[pIdx]) byPot[pIdx].push(row.teamId);
        });
      });
      const shuffledPots = byPot.map((p) => shuffleArray(p));
      groupLetters.forEach((letter, idx) => {
        groups[`Grupo ${letter}`] = shuffledPots.map((p) => p[idx]).filter(Boolean);
      });
    }

    const { libertadoresFinalDate } = getContinentalFinalDates(year);
    const mainStage = build32ClubContinentalCompetition(
      'libertadores',
      'lib',
      groups,
      year,
      'lib_grande_final',
      'Grande Final da Glória Eterna',
      'Estádio Centenario (Montevidéu)',
      libertadoresFinalDate,
      '21:30'
    );
    const shiftedMainFixtures = mainStage.fixtures.map((f) => ({
      ...f,
      round: f.round + maxPrelimRound,
    }));

    return {
      updatedSave: {
        ...save,
        fixturesLibertadores: [...prelimFixtures, ...shiftedMainFixtures],
        standingsLibertadores: mainStage.standings,
        drawnCompetitions: nextDrawn,
      },
      regenerated: true,
      feedback: `Sorteio oficial da Fase de Grupos da ${compName} ${year} realizado (17/03/2027)! Resultados das fases preliminares preservados.`,
    };
  }

  if (isGroupStageOnlyConmebolDraw && competition === 'sulamericana') {
    const prelimFixtures = existingFixtures.filter((f) =>
      isConmebolPreliminaryFixture('sulamericana', f)
    );
    const maxPrelimRound = prelimFixtures.reduce((max, f) => Math.max(max, f.round), 2);
    const isOfficial2027 =
      year === 2027 &&
      OFFICIAL_SULAMERICANA_2027.direct12Ids.every((id) => clubsMap.has(id));

    // Identifica os 4 eliminados da 3ª Fase da Pré-Libertadores (entram no Pote 4 sem trava de país!)
    const sulaDirectAndPrelimIds = new Set<string>([
      ...OFFICIAL_SULAMERICANA_2027.direct12Ids,
      ...OFFICIAL_SULAMERICANA_2027.phase1Ids,
    ]);
    const lib3LoserSet = new Set<string>();
    const allStandingIds = existingStandings.map((s) => s.teamId);
    for (const id of allStandingIds) {
      if (id.startsWith('TBD_SULA_LIB3_')) {
        lib3LoserSet.add(id);
      } else if (isOfficial2027 && !id.startsWith('TBD_') && !sulaDirectAndPrelimIds.has(id)) {
        lib3LoserSet.add(id);
      }
    }

    const byPot: string[][] = [[], [], [], []];
    if (isOfficial2027) {
      const rankScore = (id: string): number => {
        if (id.startsWith('TBD_SULA_PRE1_')) {
          const m = /^TBD_SULA_PRE1_([A-Z]{3})_(1|2)$/.exec(id);
          if (m) {
            const tie = OFFICIAL_SULAMERICANA_2027.phase1Ties.find(
              (t) => t.countryCode === m[1] && String(t.tieIndexInCountry) === m[2]
            );
            if (tie) {
              return Math.max(
                OFFICIAL_SULAMERICANA_2027.officialRankingPoints2027[tie.idaHomeId] ?? 0,
                OFFICIAL_SULAMERICANA_2027.officialRankingPoints2027[tie.voltaHomeId] ?? 0
              );
            }
          }
          return 0;
        }
        const officialPts = OFFICIAL_SULAMERICANA_2027.officialRankingPoints2027[id];
        if (officialPts !== undefined) return officialPts;
        return getConmebolClubRankingScore(clubsMap.get(id));
      };
      const lib3Slots = allStandingIds.filter((id) => lib3LoserSet.has(id)).slice(0, 4);
      const base28 = allStandingIds
        .filter((id) => !lib3LoserSet.has(id))
        .slice(0, 28)
        .sort((a, b) => rankScore(b) - rankScore(a) || a.localeCompare(b));
      byPot[0] = base28.slice(0, 8);
      byPot[1] = base28.slice(8, 16);
      byPot[2] = base28.slice(16, 24);
      byPot[3] = [...base28.slice(24, 28), ...lib3Slots];
    } else {
      groupLetters.forEach((letter) => {
        const rows = existingStandings.filter((s) => s.group === `Grupo ${letter}`);
        rows.forEach((row, pIdx) => {
          if (byPot[pIdx]) byPot[pIdx].push(row.teamId);
        });
      });
    }

    const getSulaCountry = (tid: string): string | null => {
      // Exceção oficial 2027: eliminados da 3ª Fase da Pré-Libertadores (Pote 4) podem enfrentar clubes do mesmo país
      if (tid.toUpperCase().startsWith('TBD_') || lib3LoserSet.has(tid)) return null;
      return clubsMap.get(tid)?.country || null;
    };

    const nextGroups: string[][] = Array.from({ length: 8 }, () => []);
    const pot0 = shuffleArray(byPot[0] || []);
    pot0.forEach((id, idx) => {
      if (nextGroups[idx]) nextGroups[idx].push(id);
    });
    for (let pIdx = 1; pIdx < 4; pIdx++) {
      const pool = shuffleArray(byPot[pIdx] || []);
      // Aloca primeiro clubes com país definido (mais frequentes primeiro) via backtracking exato
      // e por último os slots TBD / eliminados da 3ª Fase da Pré-Libertadores (sem trava de país)
      const countryCounts = new Map<string, number>();
      pool.forEach((id) => {
        const c = getSulaCountry(id);
        if (c) countryCounts.set(c, (countryCounts.get(c) || 0) + 1);
      });
      const constrained = pool
        .filter((id) => getSulaCountry(id) !== null)
        .sort((a, b) => {
          const ca = getSulaCountry(a) || '';
          const cb = getSulaCountry(b) || '';
          return (countryCounts.get(cb) || 0) - (countryCounts.get(ca) || 0);
        });
      const unconstrained = pool.filter((id) => getSulaCountry(id) === null);
      const ordered = [...constrained, ...unconstrained];

      const groupChoices = Array.from({ length: 8 }, (_, g) => g);
      const chosenForIdx = new Array<number>(ordered.length).fill(-1);
      const used = new Set<number>();

      const backtrack = (idx: number): boolean => {
        if (idx >= ordered.length) return true;
        const id = ordered[idx];
        const ctry = getSulaCountry(id);
        const candidates = shuffleArray(groupChoices);
        for (const g of candidates) {
          if (used.has(g)) continue;
          if (
            ctry &&
            nextGroups[g].some((m) => getSulaCountry(m) !== null && getSulaCountry(m) === ctry)
          ) {
            continue;
          }
          used.add(g);
          chosenForIdx[idx] = g;
          if (backtrack(idx + 1)) return true;
          used.delete(g);
          chosenForIdx[idx] = -1;
        }
        return false;
      };

      if (!backtrack(0)) {
        // Fallback seguro caso um cenário extremo não permita alocação perfeita no pote
        for (let idx = 0; idx < ordered.length; idx++) {
          if (chosenForIdx[idx] !== -1) continue;
          const freeG = groupChoices.find((g) => !used.has(g)) ?? 0;
          chosenForIdx[idx] = freeG;
          used.add(freeG);
        }
      }

      ordered.forEach((id, idx) => {
        const g = chosenForIdx[idx];
        if (g >= 0 && nextGroups[g]) nextGroups[g].push(id);
      });
    }

    const groups: Record<string, string[]> = {};
    groupLetters.forEach((letter, idx) => {
      groups[`Grupo ${letter}`] = nextGroups[idx] || [];
    });

    const { sulamericanaFinalDate } = getContinentalFinalDates(year);
    const finalStadium =
      year === 2027
        ? OFFICIAL_SULAMERICANA_2027.finalStadium
        : 'Estádio Metropolitano (Barranquilla)';
    const mainStage = build32ClubContinentalCompetition(
      'sulamericana',
      'sula',
      groups,
      year,
      'sula_final',
      'Grande Final Sul-Americana',
      finalStadium,
      sulamericanaFinalDate,
      '19:30'
    );
    const shiftedMainFixtures = mainStage.fixtures.map((f) => ({
      ...f,
      round: f.round + maxPrelimRound,
    }));

    return {
      updatedSave: {
        ...save,
        fixturesSulamericana: [...prelimFixtures, ...shiftedMainFixtures],
        standingsSulamericana: mainStage.standings,
        drawnCompetitions: nextDrawn,
      },
      regenerated: true,
      feedback: `Sorteio oficial da Fase de Grupos da ${compName} ${year} realizado (17/03/2027)! Potes atualizados pelo Ranking CONMEBOL 2027 e resultados preliminares preservados.`,
    };
  }

  if (competition === 'libertadores') {
    const recopaVolta = (save.fixturesRecopa || []).find((f) => f.leg === 2);
    const libChampId =
      resolveCupChampionId(save.fixturesLibertadores) ||
      (recopaVolta && clubsMap.has(recopaVolta.homeTeamId) ? recopaVolta.homeTeamId : undefined) ||
      (existingStandings[0] && clubsMap.has(existingStandings[0].teamId) ? existingStandings[0].teamId : undefined);
    const sulaChampId =
      resolveCupChampionId(save.fixturesSulamericana) ||
      (recopaVolta && clubsMap.has(recopaVolta.awayTeamId) ? recopaVolta.awayTeamId : undefined);
    const cdbChampId = resolveCupChampionId(save.fixturesCopaBrasil);
    const cdbRunnerUpId = resolveCupRunnerUpId(save.fixturesCopaBrasil);
    const domesticCupChamps: Partial<Record<SouthAmericanCupId, string>> = {};
    if (save.fixturesSouthAmericanCups) {
      for (const [cId, fixList] of Object.entries(save.fixturesSouthAmericanCups)) {
        const champ = resolveCupChampionId(fixList);
        if (champ) domesticCupChamps[cId as SouthAmericanCupId] = champ;
      }
    }

    // Preserva os clubes já classificados da edição atual (28 diretos + 13 Pré F2 + 6 Pré F1) se existirem
    const existingPre1Ids = Array.from(
      new Set(
        existingFixtures
          .filter((f) => f.id.startsWith('lib_pre1_') && f.leg === 1)
          .flatMap((f) => [f.homeTeamId, f.awayTeamId])
          .filter((id) => clubsMap.has(id))
      )
    );
    const existingPre2Ids = Array.from(
      new Set(
        existingFixtures
          .filter((f) => f.id.startsWith('lib_pre2_') && f.leg === 1)
          .flatMap((f) => [f.homeTeamId, f.awayTeamId])
          .filter((id) => clubsMap.has(id))
      )
    );
    const existingDirect28 = existingStandings
      .map((s) => s.teamId)
      .filter((id) => clubsMap.has(id));

    let direct28Ids = existingDirect28;
    let phase2Ids = existingPre2Ids;
    let phase1Ids = existingPre1Ids;

    if (direct28Ids.length < 28 || phase2Ids.length < 13 || phase1Ids.length < 6) {
      const qual = computeConmebolContinentalQualifiers({
        clubs: allClubs,
        standingsA: save.standingsA,
        standingsSouthAmerica: save.standingsSouthAmerica,
        libertadoresChampId: libChampId,
        sulamericanaChampId: sulaChampId,
        copaBrasilChampId: cdbChampId,
        copaBrasilRunnerUpId: cdbRunnerUpId,
        domesticCupChampions: domesticCupChamps,
        targetSeasonYear: year,
      });
      direct28Ids = qual.libertadoresDirect28Ids;
      phase2Ids = qual.libertadoresPhase2Ids;
      phase1Ids = qual.libertadoresPhase1Ids;
    }

    const hasAllOfficial2027 =
      year === 2027 &&
      OFFICIAL_LIBERTADORES_2027.phase1Ids.every((id) => clubsMap.has(id)) &&
      OFFICIAL_LIBERTADORES_2027.phase2Direct13Ids.every((id) => clubsMap.has(id)) &&
      OFFICIAL_LIBERTADORES_2027.direct28Ids.every((id) => clubsMap.has(id));

    if (hasAllOfficial2027) {
      direct28Ids = [...OFFICIAL_LIBERTADORES_2027.direct28Ids];
      phase2Ids = [...OFFICIAL_LIBERTADORES_2027.phase2Direct13Ids];
      phase1Ids = [...OFFICIAL_LIBERTADORES_2027.phase1Ids];
    }

    const built = generateLibertadoresFixtures(
      allClubs,
      year,
      undefined,
      undefined,
      libChampId,
      {
        direct28Ids,
        phase2Ids,
        phase1Ids,
        libertadoresChampId: hasAllOfficial2027 ? libChampId || 'pal' : libChampId,
        sulamericanaChampId: sulaChampId,
        shufflePots: true,
        ...(hasAllOfficial2027
          ? {
              fixedPots: OFFICIAL_LIBERTADORES_2027.pots.map((p) => [...p]) as [
                string[],
                string[],
                string[],
                string[],
              ],
              useOfficial2027Draw: true,
            }
          : {}),
      }
    );

    return {
      updatedSave: {
        ...save,
        fixturesLibertadores: built.fixtures,
        standingsLibertadores: built.standings,
        drawnCompetitions: nextDrawn,
      },
      regenerated: true,
      feedback: `Sorteio oficial da ${compName} ${year} gerado! Pré-Libertadores (1ª, 2ª e 3ª Fase) + 8 grupos sorteados pelos Potes oficiais da CONMEBOL.`,
    };
  }

  if (competition === 'sulamericana') {
    const recopaVolta = (save.fixturesRecopa || []).find((f) => f.leg === 2);
    const libChampId =
      resolveCupChampionId(save.fixturesLibertadores) ||
      (recopaVolta && clubsMap.has(recopaVolta.homeTeamId) ? recopaVolta.homeTeamId : undefined);
    const sulaChampId =
      resolveCupChampionId(save.fixturesSulamericana) ||
      (recopaVolta && clubsMap.has(recopaVolta.awayTeamId) ? recopaVolta.awayTeamId : undefined);
    const cdbChampId = resolveCupChampionId(save.fixturesCopaBrasil);
    const cdbRunnerUpId = resolveCupRunnerUpId(save.fixturesCopaBrasil);
    const domesticCupChamps: Partial<Record<SouthAmericanCupId, string>> = {};
    const domesticCupRunnersUp: Partial<Record<SouthAmericanCupId, string>> = {};
    if (save.fixturesSouthAmericanCups) {
      for (const [cId, fixList] of Object.entries(save.fixturesSouthAmericanCups)) {
        const champ = resolveCupChampionId(fixList);
        if (champ) domesticCupChamps[cId as SouthAmericanCupId] = champ;
        const runner = resolveCupRunnerUpId(fixList);
        if (runner) domesticCupRunnersUp[cId as SouthAmericanCupId] = runner;
      }
    }

    // Preserva os clubes já classificados da edição atual (12 diretos BRA/ARG + 32 1ª Fase por código de país) se existirem
    const existingDirect12 = Array.from(
      new Set(
        existingStandings
          .map((s) => s.teamId)
          .filter((id) => {
            const c = clubsMap.get(id);
            if (!c) return false;
            return c.country === 'Brasil' || c.country === 'Argentina' || c.division === 'A' || c.division === 'B';
          })
      )
    );

    const existingPhase1ByCountry: Record<string, string[]> = {};
    for (const f of existingFixtures) {
      const m = /^sula_pre1_([A-Z]{3})_(?:1|2)(?:_ida)?$/.exec(f.id);
      if (!m) continue;
      if (f.leg === 2) continue;
      const countryCode = m[1];
      if (!SULA_COUNTRY_CODE_TO_NAME[countryCode]) continue;
      if (!existingPhase1ByCountry[countryCode]) existingPhase1ByCountry[countryCode] = [];
      for (const tid of [f.homeTeamId, f.awayTeamId]) {
        if (clubsMap.has(tid) && !existingPhase1ByCountry[countryCode].includes(tid)) {
          existingPhase1ByCountry[countryCode].push(tid);
        }
      }
    }
    const existingPhase1CountriesValid =
      Object.keys(existingPhase1ByCountry).length === 8 &&
      Object.values(existingPhase1ByCountry).every((arr) => arr.length >= 4);

    let direct12Ids = existingDirect12;
    let phase1ByCountry = existingPhase1ByCountry;

    if (direct12Ids.length < 12 || !existingPhase1CountriesValid) {
      const qual = computeConmebolContinentalQualifiers({
        clubs: allClubs,
        standingsA: save.standingsA,
        standingsSouthAmerica: save.standingsSouthAmerica,
        libertadoresChampId: libChampId,
        sulamericanaChampId: sulaChampId,
        copaBrasilChampId: cdbChampId,
        copaBrasilRunnerUpId: cdbRunnerUpId,
        domesticCupChampions: domesticCupChamps,
        domesticCupRunnersUp,
        targetSeasonYear: year,
      });
      direct12Ids = qual.sulamericanaDirect12Ids;
      phase1ByCountry = qual.sulamericanaPhase1ByCountry;
    }

    const hasAllOfficialSula2027 =
      year === 2027 &&
      OFFICIAL_SULAMERICANA_2027.direct12Ids.every((id) => clubsMap.has(id)) &&
      OFFICIAL_SULAMERICANA_2027.phase1Ids.every((id) => clubsMap.has(id));

    if (hasAllOfficialSula2027) {
      direct12Ids = [...OFFICIAL_SULAMERICANA_2027.direct12Ids];
      phase1ByCountry = { ...OFFICIAL_SULAMERICANA_2027.phase1ByCountry };
    }

    const built = generateSulamericanaFixtures(
      allClubs,
      year,
      undefined,
      undefined,
      undefined,
      {
        direct12Ids,
        phase1ByCountry,
        shufflePots: true,
        ...(hasAllOfficialSula2027 ? { useOfficial2027Draw: true } : {}),
      }
    );

    return {
      updatedSave: {
        ...save,
        fixturesSulamericana: built.fixtures,
        standingsSulamericana: built.standings,
        drawnCompetitions: nextDrawn,
      },
      regenerated: true,
      feedback: `Sorteio oficial da ${compName} ${year} gerado! 1ª Fase nacional (8 países) + 8 grupos sorteados por Potes CONMEBOL com restrição absoluta de país.`,
    };
  }

  if (competition === 'copa_internacional') {
    const ids = existingStandings.map((s) => s.teamId).filter((id) => clubsMap.has(id));
    const seededGroups = seedContinentalGroupsWithCountryProtection(
      ids.slice(0, 32),
      allClubs,
      undefined,
      { shufflePots: true }
    );
    const groups: Record<string, string[]> = {};
    groupLetters.forEach((l, idx) => {
      groups[`Grupo ${l}`] = seededGroups[idx] || [];
    });
    const { sulamericanaFinalDate } = getContinentalFinalDates(year);
    const built = build32ClubContinentalCompetition(
      'copa_internacional',
      'cint',
      groups,
      year,
      'cint_final',
      'Grande Final da Champions Internacional',
      'King Abdullah Sports City (Jeddah)',
      sulamericanaFinalDate,
      '20:00'
    );
    return {
      updatedSave: {
        ...save,
        fixturesCopaInternacional: built.fixtures,
        standingsCopaInternacional: built.standings,
        drawnCompetitions: nextDrawn,
      },
      regenerated: true,
      feedback: `Sorteio oficial da ${compName} ${year} gerado!`,
    };
  }

  if (competition === 'super_mundial_clubes') {
    let ids = existingStandings.map((s) => s.teamId).filter((id) => clubsMap.has(id));
    if (ids.length < 32) {
      ids = computeSuperMundial32Qualifiers(save).map((q) => q.clubId);
    }
    const smwcGroups = seedContinentalGroupsWithCountryProtection(
      ids.slice(0, 32),
      allClubs,
      save.reigningUclChampId,
      { shufflePots: true }
    );
    const built = generateSuperMundialFixtures(save, year, smwcGroups);
    return {
      updatedSave: {
        ...save,
        fixturesSuperMundial: built.fixtures,
        standingsSuperMundial: built.standings,
        drawnCompetitions: nextDrawn,
      },
      regenerated: true,
      feedback: `Sorteio do Super Mundial de Clubes FIFA ${year} gerado! 8 grupos A–H definidos.`,
    };
  }

  if (
    competition === 'champions_league' ||
    competition === 'europa_league' ||
    competition === 'conference_league'
  ) {
    const defChamp =
      competition === 'champions_league'
        ? save.reigningUclChampId
        : competition === 'europa_league'
        ? save.reigningUelChampId
        : save.reigningUeclChampId;

    let ids = existingStandings.map((s) => s.teamId).filter((id) => clubsMap.has(id));
    if (ids.length < 36) {
      const q = computeUefaContinentalQualifiers({
        clubs: allClubs,
        standingsEurope: save.standingsEurope,
        uclTitleHolderId: save.reigningUclChampId,
        uelTitleHolderId: save.reigningUelChampId,
        ueclTitleHolderId: save.reigningUeclChampId,
      });
      ids =
        competition === 'champions_league'
          ? q.championsLeagueIds
          : competition === 'europa_league'
          ? q.europaLeagueIds
          : q.conferenceLeagueIds;
    }

    const ordered36 = resolveClubDrawSeedOrder(ids, allClubs, defChamp).slice(0, 36);
    const isConference = competition === 'conference_league';
    const potSize = isConference ? 6 : 9;
    const potCount = isConference ? 6 : 4;
    const shuffled36: string[] = [];
    for (let p = 0; p < potCount; p++) {
      const slice = ordered36.slice(p * potSize, (p + 1) * potSize);
      if (p === 0 && defChamp && slice[0] === defChamp) {
        shuffled36.push(slice[0], ...shuffleArray(slice.slice(1)));
      } else {
        shuffled36.push(...shuffleArray(slice));
      }
    }

    const uefaDates = getUefaCompetitionCalendarDates(year);
    const built = build36ClubUefaLeagueCompetition({
      competition,
      prefix: competition === 'champions_league' ? 'ucl' : competition === 'europa_league' ? 'uel' : 'uecl',
      seededClubIds: shuffled36,
      leagueRoundsCount: isConference ? 6 : 8,
      year,
      finalFixtureId:
        competition === 'champions_league'
          ? 'ucl_final'
          : competition === 'europa_league'
          ? 'uel_final'
          : 'uecl_final',
      finalPhaseTitle:
        competition === 'champions_league'
          ? 'Grande Final da UEFA Champions League'
          : competition === 'europa_league'
          ? 'Grande Final da UEFA Europa League'
          : 'Grande Final da UEFA Conference League',
      finalStadiumName:
        competition === 'champions_league'
          ? 'Estádio Metropolitano (Madrid)'
          : competition === 'europa_league'
          ? 'Waldstadion (Frankfurt)'
          : 'Beşiktaş Stadium (Istambul)',
      finalDate:
        competition === 'champions_league'
          ? uefaDates.uclFinalDate
          : competition === 'europa_league'
          ? uefaDates.uelFinalDate
          : uefaDates.ueclFinalDate,
      defaultKickoffTime: '16:00',
    });

    const patch: Partial<GameSave> =
      competition === 'champions_league'
        ? { fixturesChampionsLeague: built.fixtures, standingsChampionsLeague: built.standings }
        : competition === 'europa_league'
        ? { fixturesEuropaLeague: built.fixtures, standingsEuropaLeague: built.standings }
        : { fixturesConferenceLeague: built.fixtures, standingsConferenceLeague: built.standings };

    return {
      updatedSave: {
        ...save,
        ...patch,
        drawnCompetitions: nextDrawn,
      },
      regenerated: true,
      feedback: `Sorteio da Fase de Liga da ${compName} gerado! Novos confrontos definidos pelos potes UEFA.`,
    };
  }

  if (competition === 'afc_champions') {
    const westRows = existingStandings
      .filter((s) => s.group === 'Conferência Oeste')
      .map((s) => s.teamId);
    const eastRows = existingStandings
      .filter((s) => s.group === 'Conferência Leste')
      .map((s) => s.teamId);
    if (westRows.length === 16 && eastRows.length === 16) {
      const shuffleConfByPots = (ids: string[]) => {
        const ordered = resolveClubDrawSeedOrder(ids, allClubs);
        return [
          ...shuffleArray(ordered.slice(0, 4)),
          ...shuffleArray(ordered.slice(4, 8)),
          ...shuffleArray(ordered.slice(8, 12)),
          ...shuffleArray(ordered.slice(12, 16)),
        ];
      };
      const westIds = shuffleConfByPots(westRows);
      const eastIds = shuffleConfByPots(eastRows);
      const cal = getAfcChampionsCalendarDates(year);

      const newWestFixes = buildBalancedEightRoundConferenceFixtures(
        westIds,
        'Conferência Oeste',
        'west',
        year,
        cal.leagueDates,
        clubsMap
      );
      const newEastFixes = buildBalancedEightRoundConferenceFixtures(
        eastIds,
        'Conferência Leste',
        'east',
        year,
        cal.leagueDates,
        clubsMap
      );
      const knockoutSkeleton = existingFixtures.filter(
        (f) => !(f.cupPhase || '').toLowerCase().includes('fase de liga')
      );
      const newStandings: Standing[] = [
        ...westIds.map((teamId) => ({
          teamId,
          played: 0,
          won: 0,
          drawn: 0,
          lost: 0,
          goalsFor: 0,
          goalsAgainst: 0,
          goalDifference: 0,
          points: 0,
          form: [] as ('V' | 'E' | 'D')[],
          group: 'Conferência Oeste',
        })),
        ...eastIds.map((teamId) => ({
          teamId,
          played: 0,
          won: 0,
          drawn: 0,
          lost: 0,
          goalsFor: 0,
          goalsAgainst: 0,
          goalDifference: 0,
          points: 0,
          form: [] as ('V' | 'E' | 'D')[],
          group: 'Conferência Leste',
        })),
      ];

      return {
        updatedSave: {
          ...save,
          fixturesAfcChampions: [...newWestFixes, ...newEastFixes, ...knockoutSkeleton],
          standingsAfcChampions: newStandings,
          drawnCompetitions: nextDrawn,
        },
        regenerated: true,
        feedback: `Sorteio da ${compName} gerado! Novos duelos das conferências Oeste e Leste definidos.`,
      };
    }
  }

  if (competition === 'caf_champions' || competition === 'caf_confederation') {
    const plan = computeCafContinentalQualifiers({
      clubs: allClubs,
      standingsWorldLeagues: save.standingsWorldLeagues,
      fixturesWorldLeagues: save.fixturesWorldLeagues,
      fixturesWorldCups: save.fixturesWorldCups,
    });
    const existingIds = Array.from(
      new Set(existingStandings.map((s) => s.teamId).filter((id) => clubsMap.has(id)))
    );
    const isChampions = competition === 'caf_champions';
    let built;
    if (existingIds.length === 32) {
      const countryById = resolveCafCountryByClubId(existingIds, allClubs, plan.countryByClubId);
      const pairsMap = new Map<string, string[]>();
      for (const id of existingIds) {
        const lid = countryById[id] || 'unknown';
        const arr = pairsMap.get(lid) || [];
        arr.push(id);
        pairsMap.set(lid, arr);
      }
      const validPairs = Array.from(pairsMap.entries()).every(([, arr]) => arr.length === 2);
      if (validPairs) {
        const customPairs = Array.from(pairsMap.entries()).map(([lid, arr]) => ({
          leagueId: lid as any,
          country: lid,
          clubIds: [arr[0], arr[1]] as [string, string],
        }));
        const customGroups = buildCafCountrySeparatedGroups(customPairs, countryById, true);
        built = isChampions
          ? generateCafChampionsFixtures(
              allClubs,
              year,
              save.standingsWorldLeagues,
              save.fixturesWorldLeagues,
              save.fixturesWorldCups,
              customGroups
            )
          : generateCafConfederationFixtures(
              allClubs,
              year,
              save.standingsWorldLeagues,
              save.fixturesWorldLeagues,
              save.fixturesWorldCups,
              customGroups
            );
      }
    }
    if (!built) {
      const fallbackGroups = buildCafCountrySeparatedGroups(
        isChampions ? plan.championsPairs : plan.confederationPairs,
        plan.countryByClubId,
        true
      );
      built = isChampions
        ? generateCafChampionsFixtures(
            allClubs,
            year,
            save.standingsWorldLeagues,
            save.fixturesWorldLeagues,
            save.fixturesWorldCups,
            fallbackGroups
          )
        : generateCafConfederationFixtures(
            allClubs,
            year,
            save.standingsWorldLeagues,
            save.fixturesWorldLeagues,
            save.fixturesWorldCups,
            fallbackGroups
          );
    }

    return {
      updatedSave: {
        ...save,
        ...(isChampions
          ? { fixturesCafChampions: built.fixtures, standingsCafChampions: built.standings }
          : {
              fixturesCafConfederation: built.fixtures,
              standingsCafConfederation: built.standings,
            }),
        drawnCompetitions: nextDrawn,
      },
      regenerated: true,
      feedback: `Sorteio oficial da ${compName} ${year}/${String(year + 1).slice(-2)} gerado! 8 grupos A–H definidos sem clubes do mesmo país.`,
    };
  }

  if (competition === 'serie_d') {
    const rawIds = existingStandings.map((s) => s.teamId).filter((id) => clubsMap.has(id));
    const fallbackIds =
      rawIds.length >= 96
        ? rawIds
        : allClubs
            .filter((c) => c.division === 'D')
            .slice(0, 96)
            .map((c) => c.id);
    const groupsList = seedSerieDGroupsWithShuffle(fallbackIds, allClubs);
    const built = buildSerieDFromGroups(groupsList, year);
    return {
      updatedSave: {
        ...save,
        fixturesD: built.fixtures,
        standingsD: built.standings,
        drawnCompetitions: nextDrawn,
      },
      regenerated: true,
      feedback: `Sorteio do Brasileirão Série D ${year} gerado! 16 grupos (A01–A16) definidos.`,
    };
  }

  if (competition === 'copa_brasil') {
    const f1Fixtures = existingFixtures.filter((f) => f.id.startsWith('cdb_f1_m'));
    const f2DirectFixtures = existingFixtures.filter(
      (f) => f.cupPhase === '2ª Fase' && f.homeTeamId !== 'tbd' && f.awayTeamId !== 'tbd'
    );
    const keepOfficial2027F1 = year === 2027;
    const f1Homes = keepOfficial2027F1 ? f1Fixtures.map((f) => f.homeTeamId) : shuffleArray(f1Fixtures.map((f) => f.homeTeamId));
    const f1Aways = keepOfficial2027F1 ? f1Fixtures.map((f) => f.awayTeamId) : shuffleArray(f1Fixtures.map((f) => f.awayTeamId));
    const f2DirectHomes = shuffleArray(f2DirectFixtures.map((f) => f.homeTeamId));
    const f2DirectAways = shuffleArray(f2DirectFixtures.map((f) => f.awayTeamId));

    const f1Map = new Map<string, [string, string]>();
    f1Fixtures.forEach((f, idx) => {
      f1Map.set(f.id, [f1Homes[idx] || f.homeTeamId, f1Aways[idx] || f.awayTeamId]);
    });
    const f2DirectMap = new Map<string, [string, string]>();
    f2DirectFixtures.forEach((f, idx) => {
      f2DirectMap.set(f.id, [f2DirectHomes[idx] || f.homeTeamId, f2DirectAways[idx] || f.awayTeamId]);
    });

    const updatedFixtures = existingFixtures.map((f) => {
      const f1Pair = f1Map.get(f.id);
      if (f1Pair) {
        return {
          ...f,
          homeTeamId: f1Pair[0],
          awayTeamId: f1Pair[1],
          ...(f.stadiumName ? { stadiumName: clubsMap.get(f1Pair[0])?.stadium.name || f.stadiumName } : {}),
        };
      }
      const f2Pair = f2DirectMap.get(f.id);
      if (f2Pair) {
        return {
          ...f,
          homeTeamId: f2Pair[0],
          awayTeamId: f2Pair[1],
          ...(f.stadiumName ? { stadiumName: clubsMap.get(f2Pair[0])?.stadium.name || f.stadiumName } : {}),
        };
      }
      return f;
    });

    return {
      updatedSave: {
        ...save,
        fixturesCopaBrasil: updatedFixtures,
        drawnCompetitions: nextDrawn,
      },
      regenerated: true,
      feedback: keepOfficial2027F1
        ? `Confrontos oficiais da 1ª Fase (EY) confirmados e chaves da 2ª Fase da Copa do Brasil ${year} sorteadas!`
        : `Sorteio oficial da Copa do Brasil ${year} gerado! Chaves da 1ª e 2ª Fase sorteadas.`,
    };
  }

  if (competition === 'concacaf_champions') {
    if (year === 2027) {
      return {
        updatedSave: {
          ...save,
          drawnCompetitions: nextDrawn,
        },
        regenerated: false,
        feedback: `Chaveamento oficial da ${compName} ${year} confirmado!`,
      };
    }
    const r1Ida = existingFixtures.filter((f) => f.cupPhase === 'Primeira Rodada' && f.leg === 1);
    const r1Homes = shuffleArray(r1Ida.map((f) => f.homeTeamId));
    const r1Aways = shuffleArray(r1Ida.map((f) => f.awayTeamId));
    const r1PairByIdx = new Map<string, [string, string]>();
    r1Ida.forEach((f, idx) => {
      const key = f.id.replace(/_ida$/, '');
      r1PairByIdx.set(key, [r1Homes[idx] || f.homeTeamId, r1Aways[idx] || f.awayTeamId]);
    });
    const updatedFixtures = existingFixtures.map((f) => {
      const baseId = f.id.replace(/_(ida|volta)$/, '');
      const pair = r1PairByIdx.get(baseId);
      if (!pair) return f;
      if (f.leg === 1) {
        return {
          ...f,
          homeTeamId: pair[0],
          awayTeamId: pair[1],
          stadiumName: clubsMap.get(pair[0])?.stadium.name || f.stadiumName,
        };
      }
      return {
        ...f,
        homeTeamId: pair[1],
        awayTeamId: pair[0],
        stadiumName: clubsMap.get(pair[1])?.stadium.name || f.stadiumName,
      };
    });

    return {
      updatedSave: {
        ...save,
        fixturesConcacafChampions: updatedFixtures,
        drawnCompetitions: nextDrawn,
      },
      regenerated: true,
      feedback: `Sorteio oficial da ${compName} ${year} gerado!`,
    };
  }

  if (competition === 'copa_nordeste') {
    const existingIds = Array.from(
      new Set((existingStandings || []).map((s) => s.teamId).filter((id) => clubsMap.has(id)))
    );
    const poolIds =
      existingIds.length >= 20
        ? existingIds.slice(0, 20)
        : COPA_NORDESTE_2026_CLUB_IDS.filter((id) => clubsMap.has(id));
    const drawnGroups = drawCopaNordesteGroups(poolIds, allClubs, { shufflePots: true });
    const built = buildCopaNordeste20Competition(drawnGroups, year);

    return {
      updatedSave: {
        ...save,
        fixturesCopaNordeste: built.fixtures,
        standingsCopaNordeste: built.standings,
        drawnCompetitions: nextDrawn,
      },
      regenerated: true,
      feedback: `Sorteio oficial da Copa do Nordeste ${year} realizado! 20 clubes sorteados em 4 grupos de 5 (turno e returno).`,
    };
  }

  return {
    updatedSave: { ...save, drawnCompetitions: nextDrawn },
    regenerated: false,
    feedback: `Cerimônia de sorteio de ${compName} concluída.`,
  };
}

function isCompetitionRelevantForAutoDrawNotice(
  save: GameSave,
  competition: CompetitionType,
  userIsParticipant: boolean
): boolean {
  if (userIsParticipant) return true;
  if (competition === 'super_mundial_clubes') return true;
  const userClub = save.clubs.find((c) => c.id === save.userClubId);
  const country = userClub?.country || 'Brasil';
  const saCountries = new Set([
    'Brasil',
    'Argentina',
    'Uruguai',
    'Colômbia',
    'Chile',
    'Equador',
    'Paraguai',
    'Peru',
    'Bolívia',
    'Venezuela',
  ]);
  const isBrazil = !userClub?.country || country === 'Brasil';
  const isSouthAmerica = isBrazil || saCountries.has(country);
  if (isSouthAmerica) {
    return (
      competition === 'libertadores' ||
      competition === 'sulamericana' ||
      (isBrazil && competition === 'copa_brasil')
    );
  }
  const asiaCountries = new Set(['Japão', 'Arábia Saudita', 'Coreia do Sul', 'China', 'Austrália', 'Catar', 'Emirados Árabes']);
  if (asiaCountries.has(country)) {
    return competition === 'afc_champions';
  }
  const africaCountries = new Set([
    'Egito',
    'Marrocos',
    'Argélia',
    'África do Sul',
    'Tanzânia',
    'Tunísia',
    'RD Congo',
    'Angola',
    'Sudão',
    'Mali',
    'Costa do Marfim',
    'Nigéria',
    'Gana',
    'Senegal',
    'Camarões',
    'Moçambique',
  ]);
  if (africaCountries.has(country)) {
    return competition === 'caf_champions' || competition === 'caf_confederation';
  }
  const concacafCountries = new Set(['Estados Unidos', 'México', 'Canadá', 'Costa Rica']);
  if (concacafCountries.has(country)) {
    return competition === 'concacaf_champions';
  }
  return (
    competition === 'champions_league' ||
    competition === 'europa_league' ||
    competition === 'conference_league'
  );
}

function buildClubAutoDrawInboxMessage(
  save: GameSave,
  competition: CompetitionType,
  year: number,
  noticeDate: string
): InboxMessage | null {
  const allClubs = withWorldGuestClubs(save.clubs);
  const clubsMap = new Map(allClubs.map((c) => [c.id, c]));
  const userClub = clubsMap.get(save.userClubId);
  const { fixtures, standings } = getClubCompetitionFixturesAndStandings(save, competition);
  const compName = COMPETITIONS_CATALOG[competition]?.name || competition;

  const userStanding = standings.find((s) => s.teamId === save.userClubId);
  const userFixtures = fixtures
    .filter(
      (f) =>
        (f.homeTeamId === save.userClubId || f.awayTeamId === save.userClubId) &&
        f.homeTeamId !== 'tbd' &&
        f.awayTeamId !== 'tbd'
    )
    .sort((a, b) => (a.date || '').localeCompare(b.date || '') || a.round - b.round);

  const userIsParticipant = Boolean(userStanding || userFixtures.length > 0);
  if (!isCompetitionRelevantForAutoDrawNotice(save, competition, userIsParticipant)) {
    return null;
  }

  const msgId = `auto_draw_${competition}_${year}`;
  if ((save.inbox || []).some((m) => m.id === msgId)) {
    return null;
  }

  let details = `Os grupos e confrontos oficiais da ${compName} ${year} já estão disponíveis na aba Competições.`;

  if (userIsParticipant && userClub) {
    const firstFix = userFixtures[0];
    const firstOppId = firstFix
      ? firstFix.homeTeamId === save.userClubId
        ? firstFix.awayTeamId
        : firstFix.homeTeamId
      : null;
    const firstOppName = firstOppId ? clubsMap.get(firstOppId)?.name || 'adversário definido' : null;
    const isUefaLeague =
      competition === 'champions_league' ||
      competition === 'europa_league' ||
      competition === 'conference_league';

    if (userStanding?.group && !isUefaLeague) {
      const rivals = standings
        .filter((s) => s.group === userStanding.group && s.teamId !== save.userClubId)
        .map((s) => clubsMap.get(s.teamId)?.shortName || clubsMap.get(s.teamId)?.name || s.teamId);
      const rivalsText =
        rivals.length > 0 && rivals.length <= 5
          ? ` ao lado de ${rivals.join(', ')}`
          : '';
      const openerText =
        firstFix && firstOppName
          ? ` A estreia será contra ${firstOppName}${firstFix.date ? ` em ${firstFix.date.split('-').reverse().join('/')}` : ''}.`
          : '';
      details = `O ${userClub.name} foi sorteado no ${userStanding.group}${rivalsText}.${openerText}`;
    } else if (firstFix && firstOppName) {
      const phaseLabel = firstFix.cupPhase ? ` (${firstFix.cupPhase})` : '';
      const dateLabel = firstFix.date ? ` em ${firstFix.date.split('-').reverse().join('/')}` : '';
      details = `O ${userClub.name} estreará contra ${firstOppName}${phaseLabel}${dateLabel}.`;
    }
  }

  const scheduledDate = getScheduledGroupDrawDate(competition, year);
  const drawDateDisplay = scheduledDate ? scheduledDate.split('-').reverse().join('/') : null;
  const title = drawDateDisplay
    ? `🎲 Sorteio Oficial da Fase de Grupos (${drawDateDisplay}) · ${compName} ${year}`
    : `🎲 Sorteio Automático · ${compName} ${year}`;
  const intro = drawDateDisplay
    ? `Hoje (${drawDateDisplay}), após o encerramento das fases preliminares, a CONMEBOL realizou o sorteio oficial da Fase de Grupos da ${compName} ${year}.`
    : `Como o sorteio manual não foi realizado antes da data limite, a organização executou automaticamente o sorteio oficial da ${compName} ${year}.`;

  return {
    id: msgId,
    title,
    message: `${intro} ${details}`,
    date: noticeDate,
    round: save.currentRound,
    read: false,
    type: 'PRESS',
  };
}

/**
 * Verifica todas as competições de clubes com sorteio disponível e executa automaticamente
 * o sorteio oficial caso o jogador tenha esquecido de fazê-lo manualmente antes da abertura
 * do campeonato (com 5 dias de antecedência do primeiro jogo, ou imediatamente se já estiver na data).
 */
export function autoDrawDueClubCompetitions(
  save: GameSave,
  checkDate?: string
): {
  updatedSave: GameSave;
  autoDrawnCompetitions: CompetitionType[];
  inboxMessages: InboxMessage[];
} {
  const effectiveDate =
    checkDate && /^\d{4}-\d{2}-\d{2}$/.test(checkDate) && checkDate > save.currentDate
      ? checkDate
      : save.currentDate;
  if (!effectiveDate || !/^\d{4}-\d{2}-\d{2}$/.test(effectiveDate)) {
    return { updatedSave: save, autoDrawnCompetitions: [], inboxMessages: [] };
  }

  let workingState = save;
  const autoDrawnCompetitions: CompetitionType[] = [];
  const inboxMessages: InboxMessage[] = [];

  for (const comp of DRAWABLE_SHUFFLED_COMPETITIONS) {
    const drawnList = workingState.drawnCompetitions || [];
    if (drawnList.includes(comp)) continue;

    const { fixtures } = getClubCompetitionFixturesAndStandings(workingState, comp);
    if (fixtures.length === 0) continue;

    const year = getCompetitionSeasonYear(workingState, comp);
    const scheduledDrawDate = getScheduledGroupDrawDate(comp, year);

    if (scheduledDrawDate) {
      // Para Libertadores e Sul-Americana 2027, preserva as fases preliminares e realiza o sorteio dos grupos em 17/03/2027
      if (fixtures.some((f) => !isConmebolPreliminaryFixture(comp, f) && f.played)) {
        workingState = {
          ...workingState,
          drawnCompetitions: [...drawnList, comp],
        };
        continue;
      }
      if (effectiveDate < scheduledDrawDate) continue;
    } else {
      // Se a competição já possui jogos disputados (ex.: save antigo), apenas marca como sorteada sem sobrescrever resultados
      if (fixtures.some((f) => f.played)) {
        workingState = {
          ...workingState,
          drawnCompetitions: [...drawnList, comp],
        };
        continue;
      }

      const earliestDate = getEarliestCompetitionFixtureDate(fixtures);
      if (!earliestDate) continue;

      const autoDrawDate = addDays(earliestDate, -CLUB_AUTO_DRAW_LEAD_DAYS);
      if (effectiveDate < autoDrawDate) continue;
    }

    const res = regenerateClubCompetitionDraw(workingState, comp);
    workingState = res.updatedSave;

    if (res.regenerated) {
      autoDrawnCompetitions.push(comp);
      const year = getCompetitionSeasonYear(workingState, comp);
      const noticeDate =
        workingState.currentDate && /^\d{4}-\d{2}-\d{2}$/.test(workingState.currentDate)
          ? workingState.currentDate
          : effectiveDate;
      const msg = buildClubAutoDrawInboxMessage(workingState, comp, year, noticeDate);
      if (msg) {
        inboxMessages.push(msg);
      }
    }
  }

  if (inboxMessages.length > 0) {
    workingState = {
      ...workingState,
      inbox: [...inboxMessages, ...(workingState.inbox || [])],
    };
  }

  return {
    updatedSave: workingState,
    autoDrawnCompetitions,
    inboxMessages,
  };
}

