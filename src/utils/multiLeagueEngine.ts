import {
  Club,
  CompetitionType,
  EuropeanCupId,
  EuropeanLeagueId,
  Fixture,
  GameSave,
  SouthAmericanCupId,
  SouthAmericanLeagueId,
  Standing,
  WorldCupId,
  WorldLeagueId,
} from '../types/game';
import { simulateQuickMatch } from '../services/matchSimulation';
import { ESTADUAL_TOURNAMENT_KEYS } from './competitionsEngine';
import { isPortugalBTeam } from '../data/portugal22026Rosters';
import {
  isEersteDivisiePlayoffFixture,
  syncEersteDivisiePlayoffBracket,
} from './eersteDivisieEngine';
import {
  isChallengerProPlayoffFixture,
  syncChallengerProPlayoffBracket,
} from './challengerProLeagueEngine';
import { isAfcIntercontinentalPhase1Host, withWorldGuestClubs } from './intercontinentalEngine';
import { applyCpuClubsDynamicRatingsAfterFixtures } from './clubRatingsEngine';
import {
  getConmebolClubRankingScore,
  isSouthAmericanLeague,
  LIB_PRE3_PAIRINGS_2027,
  resolveSulamericanaSlotCountry,
  SOUTH_AMERICAN_LEAGUE_IDS,
  SULA_PRE1_COUNTRY_CODES,
} from './southAmericaLeaguesEngine';
import { EUROPEAN_LEAGUE_IDS, isEuropeanLeague } from './europeLeaguesEngine';
import {
  computeWorldInternationalQualifiers,
  isSplitYearWorldLeague,
  isWorldLeague,
  WORLD_LEAGUE_IDS,
} from './worldLeaguesEngine';
import {
  isMlsPlayoffFixture,
  isMlsSkippedBestOfThreeFixture,
  sortMlsStandings,
  syncMlsPlayoffBracket,
} from './usaMlsEngine';
import {
  isSudanPlayoffFixture,
  syncSudanPlayoffBracket,
} from './sudanPremierEngine';
import { syncNewZealandLeagueBracket } from './newZealandLeagueEngine';
import {
  isArgentinaPlayoffFixture,
  syncArgentinaPlayoffBrackets,
} from './argentinaLeagueEngine';
import {
  isPrimeraNacionalPlayoffFixture,
  syncPrimeraNacionalPlayoffBrackets,
} from './argentinaPrimeraNacionalEngine';
import {
  isChilePrimeraBPlayoffFixture,
  syncChilePrimeraBPlayoffBrackets,
} from './chilePrimeraBEngine';
import {
  isColombiaPlayoffFixture,
  syncColombiaPlayoffBrackets,
} from './colombiaLeagueEngine';
import {
  isColombiaBPlayoffFixture,
  syncColombiaBPlayoffBrackets,
} from './colombiaPrimeraBEngine';
import {
  isEcuadorCopaLigaFixture,
  isEcuadorPlayoffFixture,
  isEcuadorRelegationQuadFixture,
  syncEcuadorPlayoffBrackets,
} from './ecuadorLeagueEngine';
import {
  isEcuadorBPlayoffFixture,
  syncEcuadorBHexagonals,
} from './ecuadorSegundaEngine';
import { syncSuperMundialKnockoutBracket } from './superClubWorldCupEngine';
import {
  resolveConcacafTieWinner,
  syncConcacafChampionsBracket,
} from './concacafChampionsEngine';
import {
  resolveAfcSingleMatchWinner,
  resolveAfcTwoLegWinner,
  syncAfcChampionsBracket,
  syncAfcChampionsTwoBracket,
} from './afcChampionsEngine';
import {
  resolveCafSingleMatchWinner,
  resolveCafTwoLegWinner,
  syncCafChampionsBracket,
  syncCafConfederationBracket,
} from './cafCompetitionsEngine';
import {
  resolveOfcChampionsChampionId,
  syncOfcChampionsKnockoutBrackets,
} from './ofcChampionsEngine';
import {
  recomputeLeaguesCupStandings,
  syncLeaguesCupKnockoutBrackets,
} from './leaguesCupEngine';
import {
  BrazilianStateUF,
  ESTADUAIS_2026_CONFIG,
  EstadualCompetitionConfig,
  getEstadualConfigByName,
  getEstadualConfigByUf,
} from '../data/estaduais2026Config';
import { syncEnglishCupsKnockoutBracket } from './englishCupsEngine';
import {
  EUROPEAN_CUP_IDS,
  flattenEuropeanCupsFixtures,
  isEuropeanCup,
  syncEuropeanCupsKnockoutBrackets,
} from './europeanCupsEngine';
import {
  SOUTH_AMERICAN_CUP_IDS,
  flattenSouthAmericanCupsFixtures,
  isSouthAmericanCup,
  syncSouthAmericanCupsKnockoutBrackets,
} from './southAmericanCupsEngine';
import {
  SPLIT_YEAR_WORLD_CUP_IDS,
  WORLD_CUP_IDS,
  flattenWorldCupsFixtures,
  isWorldCup,
  syncWorldCupsKnockoutBrackets,
} from './worldCupsEngine';
import { resolveCrossCompetitionScheduleConflicts } from './scheduleConflictResolver';

const CLASSIC_LEAGUES_38: CompetitionType[] = ['serie_a', 'serie_b', 'serie_c'];

export function flattenSouthAmericaFixtures(
  fixturesSouthAmerica?: Partial<Record<SouthAmericanLeagueId, Fixture[]>>
): Fixture[] {
  if (!fixturesSouthAmerica) return [];
  const list: Fixture[] = [];
  for (const leagueId of SOUTH_AMERICAN_LEAGUE_IDS) {
    const arr = fixturesSouthAmerica[leagueId];
    if (arr && arr.length > 0) {
      list.push(...arr);
    }
  }
  return list;
}

export function flattenEuropeFixtures(
  fixturesEurope?: Partial<Record<EuropeanLeagueId, Fixture[]>>
): Fixture[] {
  if (!fixturesEurope) return [];
  const list: Fixture[] = [];
  for (const leagueId of EUROPEAN_LEAGUE_IDS) {
    const arr = fixturesEurope[leagueId];
    if (arr && arr.length > 0) {
      list.push(...arr);
    }
  }
  return list;
}

export function flattenWorldLeaguesFixtures(
  fixturesWorldLeagues?: Partial<Record<WorldLeagueId, Fixture[]>>
): Fixture[] {
  if (!fixturesWorldLeagues) return [];
  const list: Fixture[] = [];
  for (const leagueId of WORLD_LEAGUE_IDS) {
    const arr = fixturesWorldLeagues[leagueId];
    if (arr && arr.length > 0) {
      list.push(...arr);
    }
  }
  return list;
}

/**
 * Determines whether a fixture counts toward league / group-stage standings.
 * Pure knockout phases (1ª–5ª Fase, Oitavas, Quartas, Semifinal, Final, Decisão, or two-legged ties)
 * do not add points to group tables.
 */
export function isStandingsFixture(fixture: Fixture): boolean {
  if (
    fixture.competition === 'copa_brasil' ||
    fixture.competition === 'supercopa_brasil' ||
    fixture.competition === 'recopa_sulamericana' ||
    fixture.competition === 'uefa_supercup' ||
    fixture.competition === 'intercontinental' ||
    fixture.competition === 'concacaf_champions' ||
    fixture.competition === 'eng_community_shield' ||
    fixture.competition === 'eng_fa_cup' ||
    fixture.competition === 'eng_efl_cup' ||
    isEuropeanCup(fixture.competition) ||
    isSouthAmericanCup(fixture.competition) ||
    isWorldCup(fixture.competition)
  ) {
    return false;
  }

  if (fixture.leg !== undefined) return false;
  if (
    fixture.id.includes('playoff') ||
    isMlsPlayoffFixture(fixture) ||
    isSudanPlayoffFixture(fixture) ||
    isArgentinaPlayoffFixture(fixture) ||
    isPrimeraNacionalPlayoffFixture(fixture) ||
    isEcuadorCopaLigaFixture(fixture) ||
    isEcuadorPlayoffFixture(fixture) ||
    isEcuadorRelegationQuadFixture(fixture) ||
    isEcuadorBPlayoffFixture(fixture)
  ) {
    return false;
  }

  const phase = (fixture.cupPhase || '').toLowerCase();
  if (
    phase.includes('1ª fase') ||
    phase.includes('2ª fase') ||
    phase.includes('3ª fase') ||
    phase.includes('4ª fase') ||
    phase.includes('5ª fase') ||
    phase.includes('wild card') ||
    phase.includes('primeira rodada') ||
    phase.includes('conferência') ||
    phase.includes('mls cup') ||
    phase.includes('playoff') ||
    phase.includes('oitavas') ||
    phase.includes('quartas') ||
    phase.includes('semifinal') ||
    phase.includes('final') ||
    phase.includes('decisão') ||
    phase.includes('taça farroupilha') ||
    phase.includes('quadrangular') ||
    phase.includes('3º lugar')
  ) {
    return false;
  }

  if (CLASSIC_LEAGUES_38.includes(fixture.competition)) return true;
  if (isSouthAmericanLeague(fixture.competition)) return true;
  if (isEuropeanLeague(fixture.competition)) return true;
  if (isWorldLeague(fixture.competition)) return true;

  return true;
}

/**
 * Pure, idempotent standings calculator from a competition's fixture list.
 * Preserves group assignments (e.g. 'Grupo A01', 'Grupo A', 'Paulistão (SP)') and never double-counts.
 */
export function recomputeStandingsFromFixtures(
  templateStandings: Standing[],
  fixtures: Fixture[],
  pointDeductionsByClub?: Record<string, number>
): Standing[] {
  const standingsMap = new Map<string, Standing>();

  templateStandings.forEach((st) => {
    const deduction = pointDeductionsByClub?.[st.teamId] || 0;
    standingsMap.set(st.teamId, {
      teamId: st.teamId,
      group: st.group,
      subGroup: st.subGroup,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: deduction > 0 ? -deduction : 0,
      form: [],
    });
  });

  // Sort played fixtures chronologically so recent form (last 5) is accurate
  const playedGroupFixtures = fixtures
    .filter(
      (f) =>
        f.played &&
        f.homeScore !== null &&
        f.awayScore !== null &&
        isStandingsFixture(f)
    )
    .sort((a, b) => {
      if (a.round !== b.round) return a.round - b.round;
      if (a.date && b.date) return a.date.localeCompare(b.date);
      return 0;
    });

  playedGroupFixtures.forEach((f) => {
    const hScore = f.homeScore as number;
    const aScore = f.awayScore as number;

    const home = standingsMap.get(f.homeTeamId);
    const away = standingsMap.get(f.awayTeamId);

    if (home) {
      home.played += 1;
      home.goalsFor += hScore;
      home.goalsAgainst += aScore;
      home.goalDifference = home.goalsFor - home.goalsAgainst;

      if (hScore > aScore) {
        home.won += 1;
        home.points += 3;
        home.form.unshift('V');
      } else if (hScore === aScore) {
        home.drawn += 1;
        home.points += 1;
        home.form.unshift('E');
      } else {
        home.lost += 1;
        home.form.unshift('D');
      }
      home.form = home.form.slice(0, 5);
    }

    if (away) {
      away.played += 1;
      away.goalsFor += aScore;
      away.goalsAgainst += hScore;
      away.goalDifference = away.goalsFor - away.goalsAgainst;

      if (aScore > hScore) {
        away.won += 1;
        away.points += 3;
        away.form.unshift('V');
      } else if (aScore === hScore) {
        away.drawn += 1;
        away.points += 1;
        away.form.unshift('E');
      } else {
        away.lost += 1;
        away.form.unshift('D');
      }
      away.form = away.form.slice(0, 5);
    }
  });

  const isMlsTable =
    fixtures.some((f) => f.competition === 'usa_mls') ||
    (!fixtures.some((f) => f.competition === 'afc_champions') &&
      templateStandings.some((s) => s.teamId.startsWith('wl_usa_')) &&
      templateStandings.some(
        (s) => s.group === 'Conferência Leste' || s.group === 'Conferência Oeste'
      ));
  if (isMlsTable) {
    return sortMlsStandings(Array.from(standingsMap.values()), playedGroupFixtures);
  }

  return Array.from(standingsMap.values()).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.won !== a.won) return b.won - a.won;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    return b.goalsFor - a.goalsFor;
  });
}

/**
 * Recomputes all 7 league and group-stage standings tables from their fixture lists.
 */
export function recomputeAllStandings(
  state: {
    clubs?: Club[];
    currentSeasonYear?: number;
    standingsA: Standing[];
    standingsB: Standing[];
    standingsC?: Standing[];
    standingsD?: Standing[];
    standingsLibertadores?: Standing[];
    standingsSulamericana?: Standing[];
    standingsEstadual?: Standing[];
    standingsCopaNordeste?: Standing[];
    standingsCopaVerde?: Standing[];
    standingsSouthAmerica?: Partial<Record<SouthAmericanLeagueId, Standing[]>>;
    standingsEurope?: Partial<Record<EuropeanLeagueId, Standing[]>>;
    standingsWorldLeagues?: Partial<Record<WorldLeagueId, Standing[]>>;
    standingsChampionsLeague?: Standing[];
    standingsEuropaLeague?: Standing[];
    standingsConferenceLeague?: Standing[];
    standingsCopaInternacional?: Standing[];
    standingsAfcChampions?: Standing[];
    standingsAfcChampionsTwo?: Standing[];
    standingsCafChampions?: Standing[];
    standingsCafConfederation?: Standing[];
    standingsOfcChampions?: Standing[];
    standingsLeaguesCup?: Standing[];
    standingsSuperMundial?: Standing[];
    fixturesA: Fixture[];
    fixturesB: Fixture[];
    fixturesC?: Fixture[];
    fixturesD?: Fixture[];
    fixturesLibertadores?: Fixture[];
    fixturesSulamericana?: Fixture[];
    fixturesEstadual?: Fixture[];
    fixturesCopaNordeste?: Fixture[];
    fixturesCopaVerde?: Fixture[];
    fixturesSouthAmerica?: Partial<Record<SouthAmericanLeagueId, Fixture[]>>;
    fixturesEurope?: Partial<Record<EuropeanLeagueId, Fixture[]>>;
    fixturesWorldLeagues?: Partial<Record<WorldLeagueId, Fixture[]>>;
    fixturesChampionsLeague?: Fixture[];
    fixturesEuropaLeague?: Fixture[];
    fixturesConferenceLeague?: Fixture[];
    fixturesCopaInternacional?: Fixture[];
    fixturesAfcChampions?: Fixture[];
    fixturesAfcChampionsTwo?: Fixture[];
    fixturesCafChampions?: Fixture[];
    fixturesCafConfederation?: Fixture[];
    fixturesOfcChampions?: Fixture[];
    fixturesLeaguesCup?: Fixture[];
    fixturesSuperMundial?: Fixture[];
  },
  onlyCompetitions?: Set<CompetitionType>
) {
  const shouldRecompute = (comp: CompetitionType): boolean =>
    !onlyCompetitions || onlyCompetitions.has(comp);

  const deductions: Record<string, number> = {};
  if (state.clubs) {
    for (let i = 0; i < state.clubs.length; i++) {
      const c = state.clubs[i];
      const pun = c.finances?.activePunishment;
      if (
        pun &&
        pun.pointsDeducted > 0 &&
        (!state.currentSeasonYear || pun.seasonYearApplied === state.currentSeasonYear)
      ) {
        deductions[c.id] = pun.pointsDeducted;
      }
    }
  }

  let standingsSouthAmerica: Partial<Record<SouthAmericanLeagueId, Standing[]>> =
    state.standingsSouthAmerica || {};
  if (state.standingsSouthAmerica || state.fixturesSouthAmerica) {
    let anySaChanged = !onlyCompetitions;
    if (onlyCompetitions) {
      for (const leagueId of SOUTH_AMERICAN_LEAGUE_IDS) {
        if (onlyCompetitions.has(leagueId)) {
          anySaChanged = true;
          break;
        }
      }
    }
    if (anySaChanged) {
      const nextSa: Partial<Record<SouthAmericanLeagueId, Standing[]>> = {
        ...(state.standingsSouthAmerica || {}),
      };
      for (const leagueId of SOUTH_AMERICAN_LEAGUE_IDS) {
        if (!shouldRecompute(leagueId)) continue;
        const tmpl = state.standingsSouthAmerica?.[leagueId] || [];
        const fixs = state.fixturesSouthAmerica?.[leagueId] || [];
        if (tmpl.length > 0 || fixs.length > 0) {
          nextSa[leagueId] = recomputeStandingsFromFixtures(tmpl, fixs, deductions);
        }
      }
      standingsSouthAmerica = nextSa;
    }
  }

  let standingsEurope: Partial<Record<EuropeanLeagueId, Standing[]>> =
    state.standingsEurope || {};
  if (state.standingsEurope || state.fixturesEurope) {
    let anyEuChanged = !onlyCompetitions;
    if (onlyCompetitions) {
      for (const leagueId of EUROPEAN_LEAGUE_IDS) {
        if (onlyCompetitions.has(leagueId)) {
          anyEuChanged = true;
          break;
        }
      }
    }
    if (anyEuChanged) {
      const nextEu: Partial<Record<EuropeanLeagueId, Standing[]>> = {
        ...(state.standingsEurope || {}),
      };
      for (const leagueId of EUROPEAN_LEAGUE_IDS) {
        if (!shouldRecompute(leagueId)) continue;
        const tmpl = state.standingsEurope?.[leagueId] || [];
        const fixs = state.fixturesEurope?.[leagueId] || [];
        if (tmpl.length > 0 || fixs.length > 0) {
          nextEu[leagueId] = recomputeStandingsFromFixtures(tmpl, fixs, deductions);
        }
      }
      standingsEurope = nextEu;
    }
  }

  let standingsWorldLeagues: Partial<Record<WorldLeagueId, Standing[]>> =
    state.standingsWorldLeagues || {};
  if (state.standingsWorldLeagues || state.fixturesWorldLeagues) {
    let anyWlChanged = !onlyCompetitions;
    if (onlyCompetitions) {
      for (const leagueId of WORLD_LEAGUE_IDS) {
        if (onlyCompetitions.has(leagueId)) {
          anyWlChanged = true;
          break;
        }
      }
    }
    if (anyWlChanged) {
      const nextWl: Partial<Record<WorldLeagueId, Standing[]>> = {
        ...(state.standingsWorldLeagues || {}),
      };
      for (const leagueId of WORLD_LEAGUE_IDS) {
        if (!shouldRecompute(leagueId)) continue;
        const tmpl = state.standingsWorldLeagues?.[leagueId] || [];
        const fixs = state.fixturesWorldLeagues?.[leagueId] || [];
        if (tmpl.length > 0 || fixs.length > 0) {
          nextWl[leagueId] = recomputeStandingsFromFixtures(tmpl, fixs, deductions);
        }
      }
      standingsWorldLeagues = nextWl;
    }
  }

  return {
    standingsA: shouldRecompute('serie_a')
      ? recomputeStandingsFromFixtures(state.standingsA, state.fixturesA, deductions)
      : state.standingsA,
    standingsB: shouldRecompute('serie_b')
      ? recomputeStandingsFromFixtures(state.standingsB, state.fixturesB, deductions)
      : state.standingsB,
    standingsC: shouldRecompute('serie_c')
      ? recomputeStandingsFromFixtures(state.standingsC || [], state.fixturesC || [], deductions)
      : state.standingsC || [],
    standingsD: shouldRecompute('serie_d')
      ? recomputeStandingsFromFixtures(state.standingsD || [], state.fixturesD || [], deductions)
      : state.standingsD || [],
    standingsLibertadores: shouldRecompute('libertadores')
      ? recomputeStandingsFromFixtures(
          syncLibertadoresGroupStandingsSlots(
            state.standingsLibertadores || [],
            state.fixturesLibertadores || []
          ),
          state.fixturesLibertadores || []
        )
      : state.standingsLibertadores || [],
    standingsSulamericana: shouldRecompute('sulamericana')
      ? recomputeStandingsFromFixtures(
          syncSulamericanaGroupStandingsSlots(
            state.standingsSulamericana || [],
            state.fixturesSulamericana || [],
            state.fixturesLibertadores || [],
            state.clubs
          ),
          state.fixturesSulamericana || []
        )
      : state.standingsSulamericana || [],
    standingsEstadual: shouldRecompute('estadual')
      ? recomputeStandingsFromFixtures(
          state.standingsEstadual || [],
          state.fixturesEstadual || []
        )
      : state.standingsEstadual || [],
    standingsCopaNordeste: shouldRecompute('copa_nordeste')
      ? recomputeStandingsFromFixtures(
          state.standingsCopaNordeste || [],
          state.fixturesCopaNordeste || []
        )
      : state.standingsCopaNordeste || [],
    standingsCopaVerde: shouldRecompute('copa_verde')
      ? recomputeStandingsFromFixtures(
          state.standingsCopaVerde || [],
          state.fixturesCopaVerde || []
        )
      : state.standingsCopaVerde || [],
    standingsSouthAmerica,
    standingsEurope,
    standingsWorldLeagues,
    standingsChampionsLeague: shouldRecompute('champions_league')
      ? recomputeStandingsFromFixtures(
          state.standingsChampionsLeague || [],
          state.fixturesChampionsLeague || []
        )
      : state.standingsChampionsLeague || [],
    standingsEuropaLeague: shouldRecompute('europa_league')
      ? recomputeStandingsFromFixtures(
          state.standingsEuropaLeague || [],
          state.fixturesEuropaLeague || []
        )
      : state.standingsEuropaLeague || [],
    standingsConferenceLeague: shouldRecompute('conference_league')
      ? recomputeStandingsFromFixtures(
          state.standingsConferenceLeague || [],
          state.fixturesConferenceLeague || []
        )
      : state.standingsConferenceLeague || [],
    standingsCopaInternacional: shouldRecompute('copa_internacional')
      ? recomputeStandingsFromFixtures(
          state.standingsCopaInternacional || [],
          state.fixturesCopaInternacional || []
        )
      : state.standingsCopaInternacional || [],
    standingsAfcChampions: shouldRecompute('afc_champions')
      ? recomputeStandingsFromFixtures(
          state.standingsAfcChampions || [],
          state.fixturesAfcChampions || []
        )
      : state.standingsAfcChampions || [],
    standingsAfcChampionsTwo: shouldRecompute('afc_champions_2')
      ? recomputeStandingsFromFixtures(
          state.standingsAfcChampionsTwo || [],
          state.fixturesAfcChampionsTwo || []
        )
      : state.standingsAfcChampionsTwo || [],
    standingsCafChampions: shouldRecompute('caf_champions')
      ? recomputeStandingsFromFixtures(
          state.standingsCafChampions || [],
          state.fixturesCafChampions || []
        )
      : state.standingsCafChampions || [],
    standingsCafConfederation: shouldRecompute('caf_confederation')
      ? recomputeStandingsFromFixtures(
          state.standingsCafConfederation || [],
          state.fixturesCafConfederation || []
        )
      : state.standingsCafConfederation || [],
    standingsOfcChampions: shouldRecompute('ofc_champions')
      ? recomputeStandingsFromFixtures(
          state.standingsOfcChampions || [],
          state.fixturesOfcChampions || []
        )
      : state.standingsOfcChampions || [],
    standingsLeaguesCup: shouldRecompute('leagues_cup')
      ? recomputeLeaguesCupStandings(
          state.standingsLeaguesCup || [],
          state.fixturesLeaguesCup || []
        )
      : state.standingsLeaguesCup || [],
    standingsSuperMundial: shouldRecompute('super_mundial_clubes')
      ? recomputeStandingsFromFixtures(
          state.standingsSuperMundial || [],
          state.fixturesSuperMundial || []
        )
      : state.standingsSuperMundial || [],
  };
}

/**
 * Credits CPU players' matches, goals, cards, and home gate revenue from newly simulated CPU fixtures.
 */
export function creditCpuPlayersFromFixtures(
  clubs: Club[],
  completedCpuFixtures: Fixture[],
  skipClubIds: Set<string> = new Set(),
  includeCards: boolean = true,
  skipDynamicRatings: boolean = false
): Club[] {
  if (completedCpuFixtures.length === 0) return clubs;

  const fixturesByClub = new Map<string, Fixture[]>();
  completedCpuFixtures.forEach((fix) => {
    if (!fix.played) return;
    if (!skipClubIds.has(fix.homeTeamId)) {
      const list = fixturesByClub.get(fix.homeTeamId) || [];
      list.push(fix);
      fixturesByClub.set(fix.homeTeamId, list);
    }
    if (!skipClubIds.has(fix.awayTeamId)) {
      const list = fixturesByClub.get(fix.awayTeamId) || [];
      list.push(fix);
      fixturesByClub.set(fix.awayTeamId, list);
    }
  });

  if (fixturesByClub.size === 0) return clubs;

  const userClubId = clubs.find((c) => c.isUser)?.id;

  const creditedClubs = clubs.map((club) => {
    const clubFixtures = fixturesByClub.get(club.id);
    if (!clubFixtures || clubFixtures.length === 0) return club;

    let addedRevenue = 0;
    const goalsByPlayer = new Map<string, number>();
    const assistsByPlayer = new Map<string, number>();
    const yellowsByPlayer = new Map<string, number>();
    const redsByPlayer = new Map<string, number>();

    clubFixtures.forEach((fix) => {
      if (fix.ticketRevenue) {
        if (fix.id === 'est_final_paraibano') {
          if (fix.homeTeamId === club.id || fix.awayTeamId === club.id) {
            addedRevenue += Math.round(fix.ticketRevenue * 0.5);
          }
        } else if (fix.homeTeamId === club.id) {
          addedRevenue += fix.ticketRevenue;
        }
      }
      (fix.events || []).forEach((ev) => {
        if (ev.teamId !== club.id) return;
        if (ev.type === 'GOL' || ev.type === 'PENALTI_GOL') {
          if (ev.playerId) {
            goalsByPlayer.set(ev.playerId, (goalsByPlayer.get(ev.playerId) || 0) + 1);
          }
          if (ev.assistPlayerId && ev.assistPlayerId !== ev.playerId) {
            assistsByPlayer.set(ev.assistPlayerId, (assistsByPlayer.get(ev.assistPlayerId) || 0) + 1);
          }
        } else if (includeCards && ev.type === 'CARTAO_AMARELO' && ev.playerId) {
          yellowsByPlayer.set(ev.playerId, (yellowsByPlayer.get(ev.playerId) || 0) + 1);
        } else if (includeCards && ev.type === 'CARTAO_VERMELHO' && ev.playerId) {
          redsByPlayer.set(ev.playerId, (redsByPlayer.get(ev.playerId) || 0) + 1);
        }
      });
    });

    const gamesCount = clubFixtures.length;
    const updatedSquad = club.squad.map((p) => {
      const g = goalsByPlayer.get(p.id) || 0;
      const a = assistsByPlayer.get(p.id) || 0;
      const y = yellowsByPlayer.get(p.id) || 0;
      const r = redsByPlayer.get(p.id) || 0;
      const playedGames = p.isStarter ? gamesCount : g > 0 || a > 0 || y > 0 || r > 0 ? 1 : 0;

      if (playedGames === 0 && g === 0 && a === 0 && y === 0 && r === 0) return p;

      return {
        ...p,
        matches: p.matches + playedGames,
        goals: p.goals + g,
        assists: p.assists + a,
        yellowCards: p.yellowCards + y,
        redCards: p.redCards + r,
      };
    });

    return {
      ...club,
      finances:
        addedRevenue > 0
          ? {
              ...club.finances,
              balance: club.finances.balance + addedRevenue,
              totalIncomeSeason: club.finances.totalIncomeSeason + addedRevenue,
            }
          : club.finances,
      squad: updatedSquad,
    };
  });

  if (skipDynamicRatings) {
    return creditedClubs;
  }

  return applyCpuClubsDynamicRatingsAfterFixtures(
    creditedClubs,
    completedCpuFixtures,
    userClubId
  );
}

/**
 * Resolves the winner of a two-legged or single-leg tie.
 */
export function resolveTieWinner(leg1?: Fixture, leg2OrSingle?: Fixture): string | null {
  if (!leg2OrSingle || !leg2OrSingle.played) return null;

  if (leg2OrSingle.competition === 'concacaf_champions') {
    return resolveConcacafTieWinner(leg1, leg2OrSingle);
  }

  if (leg2OrSingle.competition === 'afc_champions' || leg2OrSingle.competition === 'afc_champions_2') {
    return leg1
      ? resolveAfcTwoLegWinner(leg1, leg2OrSingle)
      : resolveAfcSingleMatchWinner(leg2OrSingle);
  }

  if (leg2OrSingle.competition === 'caf_champions' || leg2OrSingle.competition === 'caf_confederation') {
    return leg1
      ? resolveCafTwoLegWinner(leg1, leg2OrSingle)
      : resolveCafSingleMatchWinner(leg2OrSingle);
  }

  if (leg2OrSingle.aggregateWinnerId) return leg2OrSingle.aggregateWinnerId;

  if (
    leg2OrSingle.penaltiesHome !== undefined &&
    leg2OrSingle.penaltiesAway !== undefined &&
    leg2OrSingle.penaltiesHome !== leg2OrSingle.penaltiesAway
  ) {
    return leg2OrSingle.penaltiesHome > leg2OrSingle.penaltiesAway
      ? leg2OrSingle.homeTeamId
      : leg2OrSingle.awayTeamId;
  }

  if (leg1 && leg1.played) {
    const teamA = leg1.homeTeamId;
    const teamB = leg1.awayTeamId;
    const goalsA = (leg1.homeScore || 0) + (leg2OrSingle.awayScore || 0);
    const goalsB = (leg1.awayScore || 0) + (leg2OrSingle.homeScore || 0);
    if (goalsA > goalsB) return teamA;
    if (goalsB > goalsA) return teamB;
    return teamB;
  }

  const h = leg2OrSingle.homeScore || 0;
  const a = leg2OrSingle.awayScore || 0;
  return h >= a ? leg2OrSingle.homeTeamId : leg2OrSingle.awayTeamId;
}

/**
 * Resolves the champion club ID of a completed cup competition (Copa do Brasil, Libertadores, Sul-Americana, Série D, etc.)
 */
export function resolveCupChampionId(fixtures: Fixture[] = []): string | undefined {
  if (fixtures.length === 0) return undefined;

  // Single-leg final (e.g., Copa do Brasil, Libertadores, Sul-Americana, Supercopas, English/Euro/World Supercups)
  const isSingleFinalFixture = (f: Fixture): boolean =>
    !f.leg &&
    (fixtures.length === 1 ||
      f.id === 'cdb_final_unica' ||
      f.id === 'lib_grande_final' ||
      f.id === 'sula_final' ||
      f.id === 'cint_final' ||
      f.id === 'conc_final' ||
      f.id === 'afc_final' ||
      f.id === 'smwc_grande_final' ||
      f.id.startsWith('intercont_final') ||
      f.id.endsWith('_final') ||
      f.id.includes('_super') ||
      f.id.includes('supercup') ||
      f.id.includes('supercopa') ||
      f.id.includes('comm_shield') ||
      (f.cupPhase || '').toLowerCase().includes('grande final') ||
      (f.cupPhase || '').toLowerCase().includes('supercopa') ||
      (f.cupPhase || '').toLowerCase().includes('supertaça') ||
      (f.cupPhase || '').toLowerCase().includes('decisão'));

  const singleFinal = fixtures.find(isSingleFinalFixture);
  if (singleFinal && singleFinal.played) {
    return resolveTieWinner(undefined, singleFinal) || undefined;
  }

  // Two-legged final (e.g., Recopa, Série D Final, Campeonato Potiguar Final, Copa do Nordeste Final, CAF Finals, or legacy CdB final)
  const finalVolta = fixtures.find(
    (f) =>
      f.leg === 2 &&
      (f.id.includes('final_volta') ||
        f.id.endsWith('_final_rn_volta') ||
        f.id.endsWith('_final_2') ||
        (f.cupPhase || '').toLowerCase().includes('grande final') ||
        (f.cupPhase || '').toLowerCase().includes('final da copa do nordeste') ||
        (f.cupPhase || '').toLowerCase().includes('recopa'))
  );
  if (finalVolta && finalVolta.played) {
    const normFinalPhase = (finalVolta.cupPhase || '').replace(/\s*\((ida|volta)\)\s*/gi, '').trim().toLowerCase();
    const finalIda = fixtures.find(
      (f) =>
        f.leg === 1 &&
        (f.id === finalVolta.id.replace('_volta', '_ida') ||
          f.id === finalVolta.id.replace('_final_2', '_final_1') ||
          (f.cupPhase || '').replace(/\s*\((ida|volta)\)\s*/gi, '').trim().toLowerCase() === normFinalPhase ||
          (f.homeTeamId === finalVolta.awayTeamId && f.awayTeamId === finalVolta.homeTeamId))
    );
    return resolveTieWinner(finalIda, finalVolta) || undefined;
  }

  return undefined;
}

/**
 * Resolves the runner-up club ID of a completed cup competition final
 */
export function resolveCupRunnerUpId(fixtures: Fixture[] = []): string | undefined {
  if (fixtures.length === 0) return undefined;
  const champId = resolveCupChampionId(fixtures);
  if (!champId) return undefined;

  const singleFinal = fixtures.find(
    (f) =>
      !f.leg &&
      (fixtures.length === 1 ||
        f.id === 'cdb_final_unica' ||
        f.id === 'lib_grande_final' ||
        f.id === 'sula_final' ||
        f.id === 'cint_final' ||
        f.id === 'conc_final' ||
        f.id === 'afc_final' ||
        f.id === 'smwc_grande_final' ||
        f.id.startsWith('intercont_final') ||
        f.id.endsWith('_final') ||
        f.id.includes('_super') ||
        f.id.includes('supercup') ||
        f.id.includes('supercopa') ||
        f.id.includes('comm_shield') ||
        (f.cupPhase || '').toLowerCase().includes('grande final') ||
        (f.cupPhase || '').toLowerCase().includes('supercopa') ||
        (f.cupPhase || '').toLowerCase().includes('supertaça') ||
        (f.cupPhase || '').toLowerCase().includes('decisão'))
  );
  if (singleFinal && singleFinal.played) {
    return singleFinal.homeTeamId === champId ? singleFinal.awayTeamId : singleFinal.homeTeamId;
  }

  const finalVolta = fixtures.find(
    (f) =>
      f.leg === 2 &&
      (f.id.includes('final_volta') ||
        f.id.endsWith('_final_rn_volta') ||
        f.id.endsWith('_final_2') ||
        (f.cupPhase || '').toLowerCase().includes('grande final') ||
        (f.cupPhase || '').toLowerCase().includes('final da copa do nordeste') ||
        (f.cupPhase || '').toLowerCase().includes('recopa'))
  );
  if (finalVolta && finalVolta.played) {
    return finalVolta.homeTeamId === champId ? finalVolta.awayTeamId : finalVolta.homeTeamId;
  }

  return undefined;
}

export interface PotiguarFinalClassification {
  rankedClubIds: string[];
  championId?: string;
  runnerUpId?: string;
  top3Ids: string[]; // Vagas Série D + Copa do Brasil
  copaNordesteIds: string[]; // Top 2 -> Vagas Copa do Nordeste
  copaBrasilIds: string[]; // Top 3 -> Vagas Copa do Brasil
  serieDQualifiedIds: string[]; // 3 vagas para a Série D (repassando caso algum do Top 3 já esteja em A/B/C)
}

export interface EstadualRepassedBerth {
  competition: 'serie_d' | 'copa_brasil' | 'copa_nordeste' | 'copa_verde' | 'copa_sul_sudeste';
  skippedClubId: string;
  reason: string;
}

export interface EstadualQualificationMeritContext {
  /** Clubes já garantidos na Copa do Brasil por outro mérito (Série A, Campeões CdB/NE/Verde/C/D, Libertadores/Sul-Americana) */
  copaBrasilMeritIds?: Set<string>;
  /** Clubes já garantidos na Série D (ou divisão acima) por outro mérito (Séries A/B/C, rebaixados da Série C, 3ª Fase Série D) */
  serieDMeritIds?: Set<string>;
  /** Clubes classificados para Libertadores ou Sul-Americana (não disputam Copa NE, Copa Verde ou Copa Sul-Sudeste e repassam a vaga no estado) */
  conmebolClubIds?: Set<string>;
  /** Motivo legível do repasse por clube */
  copaBrasilReasonByClubId?: Record<string, string>;
  serieDReasonByClubId?: Record<string, string>;
  conmebolReasonByClubId?: Record<string, string>;
}

export interface EstadualStateClassification {
  uf: BrazilianStateUF;
  tournamentName: string;
  shortName: string;
  rankedClubIds: string[];
  championId?: string;
  runnerUpId?: string;
  serieDQualifiedIds: string[];
  copaBrasilIds: string[];
  copaNordesteIds: string[];
  copaVerdeIds: string[];
  copaSulSudesteIds: string[];
  repassedBerths: EstadualRepassedBerth[];
}

export interface AllEstaduaisClassificationSummary {
  byUf: Record<BrazilianStateUF, EstadualStateClassification>;
  allSerieDQualifiedIds: string[];
  allCopaBrasilQualifiedIds: string[];
  allCopaNordesteQualifiedIds: string[];
  allCopaVerdeQualifiedIds: string[];
  allCopaSulSudesteQualifiedIds: string[];
}

/**
 * Monta o contexto oficial de vagas já garantidas por outro mérito (critério CBF),
 * garantindo que, se um clube já tiver vaga por outro critério, a vaga do Estadual
 * seja repassada automaticamente ao próximo melhor colocado do mesmo Estado.
 */
export function buildEstadualQualificationMeritContext(params: {
  clubs: Club[];
  relegatedFromCIds?: string[];
  fixturesD?: Fixture[];
  standingsD?: Standing[];
  copaBrasilChampId?: string;
  copaNordesteChampId?: string;
  copaVerdeChampId?: string;
  serieCChampId?: string;
  serieDChampId?: string;
  libertadoresBrIds?: string[];
  sulamericanaBrIds?: string[];
}): EstadualQualificationMeritContext {
  const copaBrasilMeritIds = new Set<string>();
  const serieDMeritIds = new Set<string>();
  const conmebolClubIds = new Set<string>();
  const copaBrasilReasonByClubId: Record<string, string> = {};
  const serieDReasonByClubId: Record<string, string> = {};
  const conmebolReasonByClubId: Record<string, string> = {};

  const markCdb = (id: string | undefined, reason: string) => {
    if (!id) return;
    copaBrasilMeritIds.add(id);
    if (!copaBrasilReasonByClubId[id]) copaBrasilReasonByClubId[id] = reason;
  };
  const markSd = (id: string | undefined, reason: string) => {
    if (!id) return;
    serieDMeritIds.add(id);
    if (!serieDReasonByClubId[id]) serieDReasonByClubId[id] = reason;
  };
  const markConmebol = (id: string | undefined, reason: string) => {
    if (!id) return;
    conmebolClubIds.add(id);
    if (!conmebolReasonByClubId[id]) conmebolReasonByClubId[id] = reason;
  };

  for (const club of params.clubs) {
    if (club.division === 'A') {
      markCdb(club.id, 'Série A');
      markSd(club.id, 'Série A');
    } else if (club.division === 'B') {
      markSd(club.id, 'Série B');
    } else if (club.division === 'C') {
      markSd(club.id, 'Série C');
    }
  }

  // Campeões nacionais e regionais com vaga direta na Copa do Brasil
  markCdb(params.copaBrasilChampId, 'Campeão Copa do Brasil');
  markCdb(params.copaNordesteChampId, 'Campeão Copa do Nordeste');
  markCdb(params.copaVerdeChampId, 'Campeão Copa Verde');
  markCdb(params.serieCChampId, 'Campeão Série C');
  markCdb(params.serieDChampId, 'Campeão Série D');

  // Clubes brasileiros na Libertadores e Sul-Americana (vaga direta CdB + repassam vagas regionais)
  for (const id of params.libertadoresBrIds || []) {
    markCdb(id, 'Libertadores');
    markConmebol(id, 'Libertadores');
  }
  for (const id of params.sulamericanaBrIds || []) {
    markConmebol(id, 'Sul-Americana');
  }

  // Rebaixados da Série C e clubes que atingiram a 3ª Fase da Série D anterior já garantem vaga na Série D
  for (const id of params.relegatedFromCIds || []) {
    markSd(id, 'Rebaixado Série C');
  }
  if ((params.fixturesD && params.fixturesD.length > 0) || (params.standingsD && params.standingsD.length > 0)) {
    const thirdPhaseIds = resolveSerieDThirdPhaseParticipantIds(params.fixturesD, params.standingsD);
    for (const id of thirdPhaseIds) {
      markSd(id, '3ª Fase Série D');
    }
  }

  return {
    copaBrasilMeritIds,
    serieDMeritIds,
    conmebolClubIds,
    copaBrasilReasonByClubId,
    serieDReasonByClubId,
    conmebolReasonByClubId,
  };
}

export function resolveEstadualClassificationForConfig(
  cfg: EstadualCompetitionConfig,
  fixturesEstadual: Fixture[] = [],
  standingsEstadual: Standing[] = [],
  clubs: Club[] = [],
  meritCtx?: EstadualQualificationMeritContext
): EstadualStateClassification {
  const key = cfg.key;
  const stateName = cfg.name;
  const firstPhaseOrdered = standingsEstadual
    .filter((s) => s.group === stateName)
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.won !== a.won) return b.won - a.won;
      if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
      return b.goalsFor - a.goalsFor;
    });

  const phaseRankIndex = new Map<string, number>();
  firstPhaseOrdered.forEach((s, idx) => phaseRankIndex.set(s.teamId, idx));
  const sortByFirstPhase = (ids: string[]) =>
    [...ids].sort((a, b) => (phaseRankIndex.get(a) ?? 99) - (phaseRankIndex.get(b) ?? 99));

  const getFix = (id: string) => fixturesEstadual.find((f) => f.id === id);

  let championId: string | undefined;
  let runnerUpId: string | undefined;

  if (cfg.finalLegs === 1) {
    const singleFinal = getFix(`est_final_${key}`);
    if (singleFinal?.played) {
      championId = resolveTieWinner(undefined, singleFinal) || undefined;
      if (championId) {
        runnerUpId =
          singleFinal.homeTeamId === championId ? singleFinal.awayTeamId : singleFinal.homeTeamId;
      }
    }
  } else {
    const finalIda = getFix(`est_final_${key}_ida`);
    const finalVolta = getFix(`est_final_${key}_volta`);
    if (finalVolta?.played) {
      championId = resolveTieWinner(finalIda, finalVolta) || undefined;
      if (championId) {
        runnerUpId =
          finalVolta.homeTeamId === championId ? finalVolta.awayTeamId : finalVolta.homeTeamId;
      }
    }
  }
  if (runnerUpId === 'tbd') runnerUpId = undefined;

  const semiParticipants = new Set<string>();
  for (let s = 0; s < 2; s++) {
    const sfFix =
      cfg.sfLegs === 1 ? getFix(`est_semi_${key}_m${s}`) : getFix(`est_semi_${key}_m${s}_ida`);
    if (sfFix?.homeTeamId && sfFix.homeTeamId !== 'tbd') semiParticipants.add(sfFix.homeTeamId);
    if (sfFix?.awayTeamId && sfFix.awayTeamId !== 'tbd') semiParticipants.add(sfFix.awayTeamId);
  }

  const qfParticipants = new Set<string>();
  for (let q = 0; q < 4; q++) {
    const qfFix =
      cfg.qfLegs === 1 ? getFix(`est_qf_${key}_m${q}`) : getFix(`est_qf_${key}_m${q}_ida`);
    if (qfFix?.homeTeamId && qfFix.homeTeamId !== 'tbd') qfParticipants.add(qfFix.homeTeamId);
    if (qfFix?.awayTeamId && qfFix.awayTeamId !== 'tbd') qfParticipants.add(qfFix.awayTeamId);
  }

  const rankedClubIds: string[] = [];
  const pushUnique = (id?: string) => {
    if (id && id !== 'tbd' && !rankedClubIds.includes(id)) {
      rankedClubIds.push(id);
    }
  };

  pushUnique(championId);
  pushUnique(runnerUpId);
  if (cfg.key === 'catarinense') {
    const thirdIda = getFix('est_3rd_catarinense_ida');
    const thirdVolta = getFix('est_3rd_catarinense_volta');
    if (thirdVolta?.played) {
      const thirdWinner = resolveTieWinner(thirdIda, thirdVolta) || undefined;
      if (thirdWinner && thirdWinner !== 'tbd') {
        const fourthTeam =
          thirdVolta.homeTeamId === thirdWinner ? thirdVolta.awayTeamId : thirdVolta.homeTeamId;
        pushUnique(thirdWinner);
        if (fourthTeam && fourthTeam !== 'tbd') pushUnique(fourthTeam);
      }
    }
  } else if (cfg.key === 'acreano' || cfg.key === 'cearense') {
    const thirdSingle = getFix(`est_3rd_${cfg.key}`);
    if (thirdSingle?.played) {
      const thirdWinner = resolveTieWinner(undefined, thirdSingle) || undefined;
      if (thirdWinner && thirdWinner !== 'tbd') {
        const fourthTeam =
          thirdSingle.homeTeamId === thirdWinner ? thirdSingle.awayTeamId : thirdSingle.homeTeamId;
        pushUnique(thirdWinner);
        if (fourthTeam && fourthTeam !== 'tbd') pushUnique(fourthTeam);
      }
    }
  }
  sortByFirstPhase(Array.from(semiParticipants)).forEach(pushUnique);
  sortByFirstPhase(Array.from(qfParticipants)).forEach(pushUnique);
  firstPhaseOrdered.forEach((s) => pushUnique(s.teamId));

  if (rankedClubIds.length === 0 && clubs.length > 0) {
    clubs
      .filter((c) => c.state === cfg.uf && ['A', 'B', 'C', 'D', 'EST'].includes(c.division))
      .forEach((c) => pushUnique(c.id));
  }

  const clubsById = new Map(clubs.map((c) => [c.id, c]));
  const repassedBerths: EstadualRepassedBerth[] = [];

  // 1. Vagas da Série D (64 vagas estaduais): pula clubes já nas Séries A/B/C ou já classificados por outro mérito (rebaixado C / 3ª Fase Série D)
  const serieDQualifiedIds: string[] = [];
  for (const cid of rankedClubIds) {
    if (serieDQualifiedIds.length >= cfg.serieDSpots) break;
    const club = clubsById.get(cid);
    if (club && ['A', 'B', 'C'].includes(club.division)) {
      repassedBerths.push({
        competition: 'serie_d',
        skippedClubId: cid,
        reason: `Série ${club.division}`,
      });
      continue;
    }
    if (meritCtx?.serieDMeritIds?.has(cid)) {
      repassedBerths.push({
        competition: 'serie_d',
        skippedClubId: cid,
        reason: meritCtx.serieDReasonByClubId?.[cid] || 'Vaga por outro mérito',
      });
      continue;
    }
    serieDQualifiedIds.push(cid);
  }
  // Fallback seguro para estados menores caso faltem clubes sem mérito prévio (nunca inclui clubes de A/B/C)
  if (serieDQualifiedIds.length < cfg.serieDSpots) {
    for (const cid of rankedClubIds) {
      if (serieDQualifiedIds.length >= cfg.serieDSpots) break;
      const club = clubsById.get(cid);
      if (club && ['A', 'B', 'C'].includes(club.division)) continue;
      if (!serieDQualifiedIds.includes(cid)) serieDQualifiedIds.push(cid);
    }
  }

  // 2. Vagas da Copa do Brasil (102 vagas estaduais): pula clubes da Série A e campeões nacionais/regionais já garantidos, repassando ao próximo melhor colocado!
  // No Gauchão (RS), o campeão da Taça Farroupilha garante vaga direta na Copa do Brasil do ano seguinte!
  const copaBrasilIds: string[] = [];
  const farroupilhaChampId =
    cfg.key === 'gaucho'
      ? resolveTieWinner(
          getFix('est_farr_gaucho_final_ida'),
          getFix('est_farr_gaucho_final_volta')
        )
      : null;

  const isCdbEligibleViaEstadual = (cid: string): boolean => {
    const club = clubsById.get(cid);
    return !((club && club.division === 'A') || Boolean(meritCtx?.copaBrasilMeritIds?.has(cid)));
  };

  const reserveFarroupilhaSlot = Boolean(
    farroupilhaChampId &&
      farroupilhaChampId !== 'tbd' &&
      isCdbEligibleViaEstadual(farroupilhaChampId) &&
      cfg.copaBrasilSpots >= 2
  );
  const directRankLimit = reserveFarroupilhaSlot ? cfg.copaBrasilSpots - 1 : cfg.copaBrasilSpots;

  for (const cid of rankedClubIds) {
    if (copaBrasilIds.length >= directRankLimit) break;
    const club = clubsById.get(cid);
    const hasCdbMerit = (club && club.division === 'A') || Boolean(meritCtx?.copaBrasilMeritIds?.has(cid));
    if (hasCdbMerit) {
      repassedBerths.push({
        competition: 'copa_brasil',
        skippedClubId: cid,
        reason:
          meritCtx?.copaBrasilReasonByClubId?.[cid] ||
          (club?.division === 'A' ? 'Série A' : 'Vaga por outro mérito'),
      });
      continue;
    }
    copaBrasilIds.push(cid);
  }
  if (
    reserveFarroupilhaSlot &&
    farroupilhaChampId &&
    !copaBrasilIds.includes(farroupilhaChampId) &&
    copaBrasilIds.length < cfg.copaBrasilSpots
  ) {
    copaBrasilIds.push(farroupilhaChampId);
  }
  if (copaBrasilIds.length < cfg.copaBrasilSpots) {
    for (const cid of rankedClubIds) {
      if (copaBrasilIds.length >= cfg.copaBrasilSpots) break;
      const club = clubsById.get(cid);
      const hasCdbMerit = (club && club.division === 'A') || Boolean(meritCtx?.copaBrasilMeritIds?.has(cid));
      if (!hasCdbMerit && !copaBrasilIds.includes(cid)) copaBrasilIds.push(cid);
    }
  }
  if (copaBrasilIds.length < cfg.copaBrasilSpots) {
    for (const cid of rankedClubIds) {
      if (copaBrasilIds.length >= cfg.copaBrasilSpots) break;
      if (!copaBrasilIds.includes(cid)) copaBrasilIds.push(cid);
    }
  }

  // 3. Vagas da Copa do Nordeste (20 vagas): clubes em Libertadores ou Sul-Americana não participam e repassam a vaga no próprio estado!
  const copaNordesteIds: string[] = [];
  if (cfg.copaNordesteSpots > 0) {
    for (const cid of rankedClubIds) {
      if (copaNordesteIds.length >= cfg.copaNordesteSpots) break;
      if (meritCtx?.conmebolClubIds?.has(cid)) {
        repassedBerths.push({
          competition: 'copa_nordeste',
          skippedClubId: cid,
          reason: meritCtx.conmebolReasonByClubId?.[cid] || 'Competição CONMEBOL',
        });
        continue;
      }
      copaNordesteIds.push(cid);
    }
    if (copaNordesteIds.length < cfg.copaNordesteSpots) {
      for (const cid of rankedClubIds) {
        if (copaNordesteIds.length >= cfg.copaNordesteSpots) break;
        if (!copaNordesteIds.includes(cid)) copaNordesteIds.push(cid);
      }
    }
  }

  // 4. Vagas da Copa Verde (24 vagas: 12 Norte + 12 Centro-Oeste): clubes em Libertadores ou Sul-Americana repassam a vaga no próprio estado!
  const copaVerdeIds: string[] = [];
  if (cfg.copaVerdeSpots > 0) {
    for (const cid of rankedClubIds) {
      if (copaVerdeIds.length >= cfg.copaVerdeSpots) break;
      if (meritCtx?.conmebolClubIds?.has(cid)) {
        repassedBerths.push({
          competition: 'copa_verde',
          skippedClubId: cid,
          reason: meritCtx.conmebolReasonByClubId?.[cid] || 'Competição CONMEBOL',
        });
        continue;
      }
      copaVerdeIds.push(cid);
    }
    if (copaVerdeIds.length < cfg.copaVerdeSpots) {
      for (const cid of rankedClubIds) {
        if (copaVerdeIds.length >= cfg.copaVerdeSpots) break;
        if (!copaVerdeIds.includes(cid)) copaVerdeIds.push(cid);
      }
    }
  }

  // 5. Vagas da Copa Sul-Sudeste (12 vagas: 2 por estado para SP, RJ, MG, RS, PR e SC): clubes em CONMEBOL repassam a vaga no próprio estado!
  const copaSulSudesteIds: string[] = [];
  if (cfg.copaSulSudesteSpots > 0) {
    for (const cid of rankedClubIds) {
      if (copaSulSudesteIds.length >= cfg.copaSulSudesteSpots) break;
      if (meritCtx?.conmebolClubIds?.has(cid)) {
        repassedBerths.push({
          competition: 'copa_sul_sudeste',
          skippedClubId: cid,
          reason: meritCtx.conmebolReasonByClubId?.[cid] || 'Competição CONMEBOL',
        });
        continue;
      }
      copaSulSudesteIds.push(cid);
    }
    if (copaSulSudesteIds.length < cfg.copaSulSudesteSpots) {
      for (const cid of rankedClubIds) {
        if (copaSulSudesteIds.length >= cfg.copaSulSudesteSpots) break;
        if (!copaSulSudesteIds.includes(cid)) copaSulSudesteIds.push(cid);
      }
    }
  }

  return {
    uf: cfg.uf,
    tournamentName: cfg.name,
    shortName: cfg.shortName,
    rankedClubIds,
    championId,
    runnerUpId,
    serieDQualifiedIds,
    copaBrasilIds,
    copaNordesteIds,
    copaVerdeIds,
    copaSulSudesteIds,
    repassedBerths,
  };
}

/**
 * Resolves final classifications and official CBF national & regional competition berths
 * across all 27 Brazilian State Championships (Campeonatos Estaduais) with RNF quotas & merit spillover.
 */
export function resolveAllEstaduaisFinalClassifications(
  fixturesEstadual: Fixture[] = [],
  standingsEstadual: Standing[] = [],
  clubs: Club[] = [],
  meritCtx?: EstadualQualificationMeritContext
): AllEstaduaisClassificationSummary {
  const byUf = {} as Record<BrazilianStateUF, EstadualStateClassification>;
  const allSerieDQualifiedIds: string[] = [];
  const allCopaBrasilQualifiedIds: string[] = [];
  const allCopaNordesteQualifiedIds: string[] = [];
  const allCopaVerdeQualifiedIds: string[] = [];
  const allCopaSulSudesteQualifiedIds: string[] = [];

  const pushUniq = (arr: string[], id: string) => {
    if (id && !arr.includes(id)) arr.push(id);
  };

  for (const cfg of ESTADUAIS_2026_CONFIG) {
    const res = resolveEstadualClassificationForConfig(
      cfg,
      fixturesEstadual,
      standingsEstadual,
      clubs,
      meritCtx
    );
    byUf[cfg.uf] = res;
    res.serieDQualifiedIds.forEach((id) => pushUniq(allSerieDQualifiedIds, id));
    res.copaBrasilIds.forEach((id) => pushUniq(allCopaBrasilQualifiedIds, id));
    res.copaNordesteIds.forEach((id) => pushUniq(allCopaNordesteQualifiedIds, id));
    res.copaVerdeIds.forEach((id) => pushUniq(allCopaVerdeQualifiedIds, id));
    res.copaSulSudesteIds.forEach((id) => pushUniq(allCopaSulSudesteQualifiedIds, id));
  }

  return {
    byUf,
    allSerieDQualifiedIds,
    allCopaBrasilQualifiedIds,
    allCopaNordesteQualifiedIds,
    allCopaVerdeQualifiedIds,
    allCopaSulSudesteQualifiedIds,
  };
}

/**
 * Resolves the official final classification of Campeonato Potiguar (RN):
 * - Copa do Brasil (3 vagas), Série D (2 vagas) e Copa do Nordeste (2 vagas), com repasse por mérito
 */
export function resolvePotiguarFinalClassification(
  fixturesEstadual: Fixture[] = [],
  standingsEstadual: Standing[] = [],
  clubs: Club[] = [],
  meritCtx?: EstadualQualificationMeritContext
): PotiguarFinalClassification {
  const rnCfg = getEstadualConfigByUf('RN')!;
  const res = resolveEstadualClassificationForConfig(
    rnCfg,
    fixturesEstadual,
    standingsEstadual,
    clubs,
    meritCtx
  );
  return {
    rankedClubIds: res.rankedClubIds,
    championId: res.championId,
    runnerUpId: res.runnerUpId,
    top3Ids: res.rankedClubIds.slice(0, 3),
    copaNordesteIds: res.copaNordesteIds,
    copaBrasilIds: res.copaBrasilIds,
    serieDQualifiedIds: res.serieDQualifiedIds,
  };
}

interface SerieDCampaignStats {
  teamId: string;
  points: number;
  won: number;
  goalDifference: number;
  goalsFor: number;
  played: number;
}

/**
 * Computes accumulated overall campaign across ALL played Brasileirão Série D matches
 * (1ª Fase + Mata-Mata) used by CBF for Quarterfinals (5ª Fase), Semifinals and Final seeding.
 */
export function computeSerieDOverallCampaignMap(
  fixturesD: Fixture[] = [],
  standingsD: Standing[] = []
): Map<string, SerieDCampaignStats> {
  const map = new Map<string, SerieDCampaignStats>();
  const ensure = (id: string): SerieDCampaignStats => {
    let cur = map.get(id);
    if (!cur) {
      cur = { teamId: id, points: 0, won: 0, goalDifference: 0, goalsFor: 0, played: 0 };
      map.set(id, cur);
    }
    return cur;
  };

  let playedMatches = 0;
  for (const f of fixturesD) {
    if (!f.played || f.homeScore === null || f.awayScore === null) continue;
    if (!f.homeTeamId || f.homeTeamId === 'tbd' || !f.awayTeamId || f.awayTeamId === 'tbd') continue;
    playedMatches++;
    const h = ensure(f.homeTeamId);
    const a = ensure(f.awayTeamId);
    h.played++;
    a.played++;
    h.goalsFor += f.homeScore;
    a.goalsFor += f.awayScore;
    h.goalDifference += f.homeScore - f.awayScore;
    a.goalDifference += f.awayScore - f.homeScore;
    if (f.homeScore > f.awayScore) {
      h.points += 3;
      h.won += 1;
    } else if (f.awayScore > f.homeScore) {
      a.points += 3;
      a.won += 1;
    } else {
      h.points += 1;
      a.points += 1;
    }
  }

  // Fallback to standingsD if fixturesD wasn't populated
  if (playedMatches === 0) {
    for (const st of standingsD) {
      map.set(st.teamId, {
        teamId: st.teamId,
        points: st.points,
        won: st.won,
        goalDifference: st.goalDifference,
        goalsFor: st.goalsFor,
        played: st.played,
      });
    }
  }

  return map;
}

function compareSerieDCampaign(
  aId: string,
  bId: string,
  campaignMap: Map<string, SerieDCampaignStats>
): number {
  const a = campaignMap.get(aId) || { points: 0, won: 0, goalDifference: 0, goalsFor: 0 };
  const b = campaignMap.get(bId) || { points: 0, won: 0, goalDifference: 0, goalsFor: 0 };
  if (b.points !== a.points) return b.points - a.points;
  if (b.won !== a.won) return b.won - a.won;
  if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
  if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
  return aId.localeCompare(bId);
}

/**
 * Extracts all clubs that reached the 3ª Fase (16-avos de final — 32 clubs) of the previous Série D.
 * Under official CBF regulation, reaching the 3ª Fase guarantees a berth in next season's Série D
 * if the club does not earn promotion to Série C.
 */
export function resolveSerieDThirdPhaseParticipantIds(
  fixturesD: Fixture[] = [],
  standingsD: Standing[] = []
): string[] {
  const participantSet = new Set<string>();
  for (const f of fixturesD) {
    if (!f.id.startsWith('sd_f3_m')) continue;
    if (f.homeTeamId && f.homeTeamId !== 'tbd') participantSet.add(f.homeTeamId);
    if (f.awayTeamId && f.awayTeamId !== 'tbd') participantSet.add(f.awayTeamId);
  }

  const campaignMap = computeSerieDOverallCampaignMap(fixturesD, standingsD);
  if (participantSet.size > 0) {
    return Array.from(participantSet).sort((a, b) => compareSerieDCampaign(a, b, campaignMap));
  }

  // Fallback if knockout didn't populate 3ª Fase yet: top 32 overall campaigns from standingsD
  return [...standingsD]
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.won !== a.won) return b.won - a.won;
      if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
      return b.goalsFor - a.goalsFor;
    })
    .slice(0, 32)
    .map((s) => s.teamId);
}

/**
 * Applies official CBF Série D 96-club qualification criteria for the upcoming season:
 * 1. 4 rebaixados da Série C
 * 2. 64 vagas via Campeonatos Estaduais (cotas RNF: SP=4; RJ/MG/RS/PR/CE/GO/SC/BA=3; demais 18 UFs=2, pulando clubes em A/B/C)
 * 3. Até 26 vagas para clubes que alcançaram a 3ª Fase da Série D anterior (sem acesso e sem duplicidade)
 * 4. Vagas restantes (mínimo 2 + eventuais remanejamentos de sobreposição) preenchidas pelo Ranking Nacional de Clubes (RNC)
 */
export function applyAllEstaduaisQualificationsAndRebalanceSerieD(
  clubs: Club[],
  allEstaduais: AllEstaduaisClassificationSummary,
  standingsD: Standing[] = [],
  relegatedFromCIds: string[] = [],
  _userClubId?: string,
  fixturesD: Fixture[] = []
): Club[] {
  const TARGET_SERIE_D_CLUBS = 96;
  const eligibleClubs = clubs.filter(
    (c) => (c.division === 'D' || c.division === 'EST') && (!c.country || c.country === 'Brasil')
  );
  const eligibleSet = new Set(eligibleClubs.map((c) => c.id));

  const selectedIds: string[] = [];
  const selectedSet = new Set<string>();
  const addSlot = (id: string) => {
    if (selectedIds.length >= TARGET_SERIE_D_CLUBS) return false;
    if (!id || !eligibleSet.has(id) || selectedSet.has(id)) return false;
    selectedSet.add(id);
    selectedIds.push(id);
    return true;
  };

  // Critério 1: 4 rebaixados da Série C
  relegatedFromCIds.forEach((id) => addSlot(id));

  // Critério 2: 64 vagas via campeonatos estaduais (cotas RNF 4/3/2 já pulando clubes de A/B/C)
  allEstaduais.allSerieDQualifiedIds.forEach((id) => addSlot(id));

  // Critério 3: Até 26 vagas para clubes que chegaram à 3ª fase da Série D anterior (sem acesso)
  const thirdPhaseIds = resolveSerieDThirdPhaseParticipantIds(fixturesD, standingsD);
  let addedFromThirdPhase = 0;
  for (const id of thirdPhaseIds) {
    if (addedFromThirdPhase >= 26 || selectedIds.length >= TARGET_SERIE_D_CLUBS) break;
    if (addSlot(id)) {
      addedFromThirdPhase++;
    }
  }

  // Critério 4: Vagas restantes (2 + remanejamentos de sobreposição) pelo RNC (reputação + força do elenco + estádio)
  if (selectedIds.length < TARGET_SERIE_D_CLUBS) {
    const getSquadAvgOvr = (club: Club) => {
      if (!club.squad || club.squad.length === 0) return 60;
      const top11 = [...club.squad].sort((a, b) => b.overall - a.overall).slice(0, 11);
      return top11.reduce((acc, p) => acc + p.overall, 0) / top11.length;
    };

    const rncCandidates = eligibleClubs
      .filter((c) => !selectedSet.has(c.id))
      .sort((a, b) => {
        if (b.reputation !== a.reputation) return b.reputation - a.reputation;
        const ovrDiff = getSquadAvgOvr(b) - getSquadAvgOvr(a);
        if (Math.abs(ovrDiff) > 0.05) return ovrDiff;
        return (b.stadium?.capacity || 0) - (a.stadium?.capacity || 0);
      });

    for (const c of rncCandidates) {
      if (selectedIds.length >= TARGET_SERIE_D_CLUBS) break;
      addSlot(c.id);
    }
  }

  return clubs.map((c) => {
    if (!eligibleSet.has(c.id)) return c;
    return {
      ...c,
      division: selectedSet.has(c.id) ? ('D' as const) : ('EST' as const),
    };
  });
}

/**
 * Legacy wrapper compatible with existing call sites; delegates to 96-club Série D rebalancing.
 */
export function applyPotiguarQualificationsAndRebalanceSerieD(
  clubs: Club[],
  potiguarClass: PotiguarFinalClassification,
  standingsD: Standing[] = [],
  relegatedFromCIds: string[] = [],
  userClubId?: string,
  allEstaduais?: AllEstaduaisClassificationSummary,
  fixturesD: Fixture[] = []
): Club[] {
  if (allEstaduais) {
    return applyAllEstaduaisQualificationsAndRebalanceSerieD(
      clubs,
      allEstaduais,
      standingsD,
      relegatedFromCIds,
      userClubId,
      fixturesD
    );
  }
  const minimalSummary: AllEstaduaisClassificationSummary = {
    byUf: {
      RN: {
        uf: 'RN',
        tournamentName: 'Campeonato Potiguar (RN)',
        shortName: 'Potiguar (RN)',
        rankedClubIds: potiguarClass.rankedClubIds,
        championId: potiguarClass.championId,
        runnerUpId: potiguarClass.runnerUpId,
        serieDQualifiedIds: potiguarClass.serieDQualifiedIds,
        copaBrasilIds: potiguarClass.copaBrasilIds,
        copaNordesteIds: potiguarClass.copaNordesteIds,
        copaVerdeIds: [],
        copaSulSudesteIds: [],
        repassedBerths: [],
      },
    } as unknown as Record<BrazilianStateUF, EstadualStateClassification>,
    allSerieDQualifiedIds: potiguarClass.serieDQualifiedIds,
    allCopaBrasilQualifiedIds: potiguarClass.copaBrasilIds,
    allCopaNordesteQualifiedIds: potiguarClass.copaNordesteIds,
    allCopaVerdeQualifiedIds: [],
    allCopaSulSudesteQualifiedIds: [],
  };
  return applyAllEstaduaisQualificationsAndRebalanceSerieD(
    clubs,
    minimalSummary,
    standingsD,
    relegatedFromCIds,
    userClubId,
    fixturesD
  );
}

/**
 * Builds TrophyRecord entries for all 27 Campeonatos Estaduais, Copa do Nordeste, and Copa Verde at season end.
 */
export function buildRegionalCupTrophyRecords(
  clubs: Club[],
  seasonYear: number,
  userClubId: string,
  potiguarClass: PotiguarFinalClassification,
  fixturesCopaNordeste: Fixture[] = [],
  allEstaduais?: AllEstaduaisClassificationSummary,
  fixturesCopaVerde: Fixture[] = []
): Array<{
  year: number;
  competition: string;
  championTeamName: string;
  runnerUpTeamName: string;
  userWon: boolean;
}> {
  const records: Array<{
    year: number;
    competition: string;
    championTeamName: string;
    runnerUpTeamName: string;
    userWon: boolean;
  }> = [];
  const clubById = new Map(clubs.map((c) => [c.id, c]));

  if (allEstaduais) {
    for (const cfg of ESTADUAIS_2026_CONFIG) {
      const st = allEstaduais.byUf[cfg.uf];
      if (!st?.championId) continue;
      const champ = clubById.get(st.championId);
      const runner = st.runnerUpId ? clubById.get(st.runnerUpId) : undefined;
      if (champ) {
        records.push({
          year: seasonYear,
          competition: cfg.name,
          championTeamName: champ.name,
          runnerUpTeamName: runner?.name || `Vice-Campeão (${cfg.uf})`,
          userWon: champ.id === userClubId,
        });
      }
    }
  } else if (potiguarClass.championId) {
    const champ = clubById.get(potiguarClass.championId);
    const runner = potiguarClass.runnerUpId ? clubById.get(potiguarClass.runnerUpId) : undefined;
    if (champ) {
      records.push({
        year: seasonYear,
        competition: 'Campeonato Potiguar (RN)',
        championTeamName: champ.name,
        runnerUpTeamName: runner?.name || 'Vice-Campeão Potiguar',
        userWon: champ.id === userClubId,
      });
    }
  }

  const cneChampId = resolveCupChampionId(fixturesCopaNordeste);
  const cneFinalVolta = fixturesCopaNordeste.find((f) => f.id === 'cne_final_volta');
  if (cneChampId && cneFinalVolta?.played) {
    const champ = clubById.get(cneChampId);
    const runnerId =
      cneFinalVolta.homeTeamId === cneChampId
        ? cneFinalVolta.awayTeamId
        : cneFinalVolta.homeTeamId;
    const runner = clubById.get(runnerId);
    if (champ) {
      records.push({
        year: seasonYear,
        competition: 'Copa do Nordeste',
        championTeamName: champ.name,
        runnerUpTeamName: runner?.name || 'Vice-Campeão do Nordeste',
        userWon: champ.id === userClubId,
      });
    }
  }

  const cvChampId = resolveCupChampionId(fixturesCopaVerde);
  const cvFinalVolta = fixturesCopaVerde.find((f) => f.id === 'cv_final_volta');
  if (cvChampId && cvFinalVolta?.played) {
    const champ = clubById.get(cvChampId);
    const runnerId =
      cvFinalVolta.homeTeamId === cvChampId ? cvFinalVolta.awayTeamId : cvFinalVolta.homeTeamId;
    const runner = clubById.get(runnerId);
    if (champ) {
      records.push({
        year: seasonYear,
        competition: 'Copa Verde',
        championTeamName: champ.name,
        runnerUpTeamName: runner?.name || 'Vice-Campeão da Copa Verde',
        userWon: champ.id === userClubId,
      });
    }
  }

  return records;
}

/**
 * Resolves the 4 clubs promoted from Série D to Série C (the 4 Quarterfinal winners / Semifinalists,
 * falling back to top 4 overall campaign if knockout is incomplete).
 */
export function resolveSerieDPromotedIds(
  fixturesD: Fixture[] = [],
  standingsD: Standing[] = []
): string[] {
  const promoted: string[] = [];
  const getFix = (id: string) => fixturesD.find((f) => f.id === id);

  for (let i = 0; i < 4; i++) {
    const w = resolveTieWinner(getFix(`sd_quartas_m${i}_ida`), getFix(`sd_quartas_m${i}_volta`));
    if (w && w !== 'tbd' && !promoted.includes(w)) {
      promoted.push(w);
    }
  }

  if (promoted.length < 4) {
    const sortedCampaign = [...standingsD].sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.won !== a.won) return b.won - a.won;
      if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
      return b.goalsFor - a.goalsFor;
    });
    for (const st of sortedCampaign) {
      if (promoted.length >= 4) break;
      if (st.teamId && st.teamId !== 'tbd' && !promoted.includes(st.teamId)) {
        promoted.push(st.teamId);
      }
    }
  }

  return promoted.slice(0, 4);
}

export function assignSingleLegSlots(
  list: Fixture[],
  fixtureId: string,
  homeId?: string | null,
  awayId?: string | null
): Fixture[] {
  if (!homeId && !awayId) return list;
  for (let i = 0; i < list.length; i++) {
    const f = list[i];
    if (f.id !== fixtureId) continue;
    if (f.played) return list;
    const nextHome = homeId && homeId !== 'tbd' ? homeId : f.homeTeamId;
    const nextAway = awayId && awayId !== 'tbd' ? awayId : f.awayTeamId;
    if (nextHome === f.homeTeamId && nextAway === f.awayTeamId) {
      return list;
    }
    const next = list.slice();
    next[i] = { ...f, homeTeamId: nextHome, awayTeamId: nextAway };
    return next;
  }
  return list;
}

export function assignTwoLeggedSlots(
  list: Fixture[],
  idaId: string,
  voltaId: string,
  idaHomeId?: string | null,
  idaAwayId?: string | null
): Fixture[] {
  if (!idaHomeId && !idaAwayId) return list;
  let next: Fixture[] | null = null;
  for (let i = 0; i < list.length; i++) {
    const f = list[i];
    if (f.id === idaId && !f.played) {
      const nextHome = idaHomeId && idaHomeId !== 'tbd' ? idaHomeId : f.homeTeamId;
      const nextAway = idaAwayId && idaAwayId !== 'tbd' ? idaAwayId : f.awayTeamId;
      if (nextHome !== f.homeTeamId || nextAway !== f.awayTeamId) {
        if (!next) next = list.slice();
        next[i] = { ...f, homeTeamId: nextHome, awayTeamId: nextAway };
      }
    } else if (f.id === voltaId && !f.played) {
      const nextHome = idaAwayId && idaAwayId !== 'tbd' ? idaAwayId : f.homeTeamId;
      const nextAway = idaHomeId && idaHomeId !== 'tbd' ? idaHomeId : f.awayTeamId;
      if (nextHome !== f.homeTeamId || nextAway !== f.awayTeamId) {
        if (!next) next = list.slice();
        next[i] = { ...f, homeTeamId: nextHome, awayTeamId: nextAway };
      }
    }
  }
  return next || list;
}

function syncContinental32Bracket(
  fixtures: Fixture[],
  standings: Standing[],
  prefix: 'lib' | 'sula' | 'ucl' | 'uel' | 'uecl' | 'cint',
  finalId: string
): Fixture[] {
  let list = [...fixtures];
  const getFix = (id: string) => list.find((f) => f.id === id);

  const hasOitavas = list.some((f) => f.id === `${prefix}_oitavas_m0_ida`);
  const groupGames = list.filter((f) => isStandingsFixture(f));
  const allGroupPlayed = groupGames.length > 0 && groupGames.every((f) => f.played);

  if (hasOitavas) {
    if (allGroupPlayed) {
      const topTwoOf = (grp: string): [string | undefined, string | undefined] => {
        const ordered = standings
          .filter((s) => s.group === grp)
          .sort(
            (a, b) =>
              b.points - a.points ||
              b.won - a.won ||
              b.goalDifference - a.goalDifference ||
              b.goalsFor - a.goalsFor
          );
        return [ordered[0]?.teamId, ordered[1]?.teamId];
      };

      const [a1, a2] = topTwoOf('Grupo A');
      const [b1, b2] = topTwoOf('Grupo B');
      const [c1, c2] = topTwoOf('Grupo C');
      const [d1, d2] = topTwoOf('Grupo D');
      const [e1, e2] = topTwoOf('Grupo E');
      const [f1, f2] = topTwoOf('Grupo F');
      const [g1, g2] = topTwoOf('Grupo G');
      const [h1, h2] = topTwoOf('Grupo H');

      const pairings: Array<[string | undefined, string | undefined]> = [
        [b2, a1],
        [d2, c1],
        [f2, e1],
        [h2, g1],
        [a2, b1],
        [c2, d1],
        [e2, f1],
        [g2, h1],
      ];

      pairings.forEach(([idaHome, idaAway], idx) => {
        list = assignTwoLeggedSlots(
          list,
          `${prefix}_oitavas_m${idx}_ida`,
          `${prefix}_oitavas_m${idx}_volta`,
          idaHome,
          idaAway
        );
      });
    }

    // Oitavas (m0..7) -> Quartas (m0..3)
    for (let q = 0; q < 4; q++) {
      const w1 = resolveTieWinner(
        getFix(`${prefix}_oitavas_m${q * 2}_ida`),
        getFix(`${prefix}_oitavas_m${q * 2}_volta`)
      );
      const w2 = resolveTieWinner(
        getFix(`${prefix}_oitavas_m${q * 2 + 1}_ida`),
        getFix(`${prefix}_oitavas_m${q * 2 + 1}_volta`)
      );
      list = assignTwoLeggedSlots(
        list,
        `${prefix}_quartas_m${q}_ida`,
        `${prefix}_quartas_m${q}_volta`,
        w1,
        w2
      );
    }

    // Quartas (m0..3) -> Semifinal (1..2)
    for (let s = 0; s < 2; s++) {
      const w1 = resolveTieWinner(
        getFix(`${prefix}_quartas_m${s * 2}_ida`),
        getFix(`${prefix}_quartas_m${s * 2}_volta`)
      );
      const w2 = resolveTieWinner(
        getFix(`${prefix}_quartas_m${s * 2 + 1}_ida`),
        getFix(`${prefix}_quartas_m${s * 2 + 1}_volta`)
      );
      list = assignTwoLeggedSlots(
        list,
        `${prefix}_semi_${s + 1}_ida`,
        `${prefix}_semi_${s + 1}_volta`,
        w1,
        w2
      );
    }
  } else if (allGroupPlayed) {
    // Legacy 4-group fallback
    const leaderOf = (grp: string) => standings.filter((s) => s.group === grp)[0]?.teamId;
    list = assignTwoLeggedSlots(
      list,
      `${prefix}_semi_1_ida`,
      `${prefix}_semi_1_volta`,
      leaderOf('Grupo A'),
      leaderOf('Grupo B')
    );
    list = assignTwoLeggedSlots(
      list,
      `${prefix}_semi_2_ida`,
      `${prefix}_semi_2_volta`,
      leaderOf('Grupo C'),
      leaderOf('Grupo D')
    );
  }

  // Semifinal -> Grande Final (Jogo Único)
  const fin1 = resolveTieWinner(getFix(`${prefix}_semi_1_ida`), getFix(`${prefix}_semi_1_volta`));
  const fin2 = resolveTieWinner(getFix(`${prefix}_semi_2_ida`), getFix(`${prefix}_semi_2_volta`));
  list = assignSingleLegSlots(list, finalId, fin1, fin2);

  return list;
}

/**
 * Substitui os slots provisórios G1–G4 da Pré-Libertadores na tabela da Fase de Grupos
 * assim que os confrontos da 3ª Fase Preliminar são encerrados.
 */
export function syncLibertadoresGroupStandingsSlots(
  standings: Standing[],
  fixtures: Fixture[]
): Standing[] {
  if (!standings.length || !fixtures.length) return standings;
  const getFix = (id: string) => fixtures.find((f) => f.id === id);
  const replacements = new Map<string, string>();
  for (let i = 0; i < 4; i++) {
    const w = resolveTieWinner(getFix(`lib_pre3_m${i}_ida`), getFix(`lib_pre3_m${i}_volta`));
    if (w && !w.toUpperCase().startsWith('TBD')) {
      replacements.set(`TBD_LIB_G${i + 1}`, w);
    }
  }
  if (replacements.size === 0) return standings;

  const existingReal = new Set(standings.map((s) => s.teamId));
  let changed = false;
  const updated = standings.map((s) => {
    const rep = replacements.get(s.teamId);
    if (rep && !existingReal.has(rep)) {
      changed = true;
      existingReal.add(rep);
      return { ...s, teamId: rep };
    }
    return s;
  });
  return changed ? updated : standings;
}

function deterministicShuffleIds(ids: string[], seedStr: string): string[] {
  const arr = [...ids];
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const nextRand = () => {
    hash += 0x6d2b79f5;
    let t = Math.imul(hash ^ (hash >>> 15), 1 | hash);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Sincroniza todas as fases da CONMEBOL Libertadores:
 * 1) Pré-Libertadores 1ª Fase (3 duelos) -> 2ª Fase (substitui TBD_LIB_PRE1_W0..2 mantendo Pote 1 na Volta)
 * 2) Pré-Libertadores 2ª Fase (8 duelos) -> 3ª Fase (chaveamento pré-definido C1xC2..C7xC8;
 *    o clube de melhor posição no Ranking da CONMEBOL decide a Volta em casa)
 * 3) Pré-Libertadores 3ª Fase (4 duelos) -> Fase de Grupos (substitui TBD_LIB_G1..G4 nos jogos e tabela)
 * 4) Fase de Grupos -> Sorteio das Oitavas (Pote 1 = 8 primeiros x Pote 2 = 8 segundos,
 *    sem restrição de país ou adversário do mesmo grupo; Pote 1 decide a Volta em casa)
 * 5) Oitavas -> Quartas -> Semifinal -> Grande Final Única.
 */
function syncLibertadoresPreliminaryAndBracket(
  fixtures: Fixture[],
  standings: Standing[],
  clubs?: Club[]
): { fixtures: Fixture[]; standings: Standing[] } {
  let list = [...fixtures];
  const getFix = (id: string) => list.find((f) => f.id === id);
  const clubMap = new Map((clubs || []).map((c) => [c.id, c]));
  const isPlaceholder = (id?: string) =>
    !id || id === 'tbd' || id.toUpperCase().startsWith('TBD_');

  // 1. Pré-Libertadores 1ª Fase -> 2ª Fase (TBD_LIB_PRE1_W0..2)
  const pre1Replacements = new Map<string, string>();
  for (let i = 0; i < 3; i++) {
    const w = resolveTieWinner(getFix(`lib_pre1_m${i}_ida`), getFix(`lib_pre1_m${i}_volta`));
    if (w && !isPlaceholder(w)) {
      pre1Replacements.set(`TBD_LIB_PRE1_W${i}`, w);
    }
  }
  if (pre1Replacements.size > 0) {
    list = list.map((f) => {
      if (!f.id.startsWith('lib_pre2_') || f.played) return f;
      const nextHome = pre1Replacements.get(f.homeTeamId) || f.homeTeamId;
      const nextAway = pre1Replacements.get(f.awayTeamId) || f.awayTeamId;
      if (nextHome !== f.homeTeamId || nextAway !== f.awayTeamId) {
        return { ...f, homeTeamId: nextHome, awayTeamId: nextAway };
      }
      return f;
    });
  }

  // 2. Pré-Libertadores 2ª Fase -> 3ª Fase
  // Em 2027+: C1xC8 (G1), C2xC7 (G2), C3xC6 (G3), C4xC5 (G4). Em 2026: C1xC2, C3xC4, C5xC6, C7xC8.
  // Regra oficial CONMEBOL: não há novo sorteio; o melhor colocado no Ranking da CONMEBOL decide a Volta em casa.
  const firstPre3Ida = getFix('lib_pre3_m0_ida');
  const uses2027Pairings = Boolean(
    firstPre3Ida &&
      ((firstPre3Ida.date || '') >= '2027-01-01' ||
        firstPre3Ida.homeTeamId === 'TBD_LIB_PRE2_W7' ||
        firstPre3Ida.awayTeamId === 'TBD_LIB_PRE2_W7' ||
        (firstPre3Ida.cupPhase || '').includes('C1×C8') ||
        (firstPre3Ida.groupName || '').includes('C1×C8'))
  );
  const pre3Pairings: ReadonlyArray<[number, number]> = uses2027Pairings
    ? LIB_PRE3_PAIRINGS_2027
    : [
        [0, 1],
        [2, 3],
        [4, 5],
        [6, 7],
      ];

  for (let i = 0; i < 4; i++) {
    const [idxA, idxB] = pre3Pairings[i];
    const wA = resolveTieWinner(
      getFix(`lib_pre2_m${idxA}_ida`),
      getFix(`lib_pre2_m${idxA}_volta`)
    );
    const wB = resolveTieWinner(
      getFix(`lib_pre2_m${idxB}_ida`),
      getFix(`lib_pre2_m${idxB}_volta`)
    );
    const idaFix = getFix(`lib_pre3_m${i}_ida`);
    const voltaFix = getFix(`lib_pre3_m${i}_volta`);
    if (!idaFix || !voltaFix || idaFix.played) continue;

    if (wA && wB && !isPlaceholder(wA) && !isPlaceholder(wB)) {
      const scoreA = clubMap.has(wA) ? getConmebolClubRankingScore(clubMap.get(wA)!) : 0;
      const scoreB = clubMap.has(wB) ? getConmebolClubRankingScore(clubMap.get(wB)!) : 0;
      const higherId = scoreA >= scoreB ? wA : wB;
      const lowerId = scoreA >= scoreB ? wB : wA;
      // Ida: mando do pior ranqueado; Volta: mando do melhor ranqueado CONMEBOL
      if (
        idaFix.homeTeamId !== lowerId ||
        idaFix.awayTeamId !== higherId ||
        voltaFix.homeTeamId !== higherId ||
        voltaFix.awayTeamId !== lowerId
      ) {
        list = list.map((f) => {
          if (f.id === idaFix.id && !f.played) {
            return { ...f, homeTeamId: lowerId, awayTeamId: higherId };
          }
          if (f.id === voltaFix.id && !f.played) {
            return { ...f, homeTeamId: higherId, awayTeamId: lowerId };
          }
          return f;
        });
      }
    } else if ((wA && !isPlaceholder(wA)) || (wB && !isPlaceholder(wB))) {
      const slotA = `TBD_LIB_PRE2_W${idxA}`;
      const slotB = `TBD_LIB_PRE2_W${idxB}`;
      list = list.map((f) => {
        if ((f.id !== idaFix.id && f.id !== voltaFix.id) || f.played) return f;
        let nextHome = f.homeTeamId;
        let nextAway = f.awayTeamId;
        if (wA && !isPlaceholder(wA)) {
          if (nextHome === slotA) nextHome = wA;
          if (nextAway === slotA) nextAway = wA;
        }
        if (wB && !isPlaceholder(wB)) {
          if (nextHome === slotB) nextHome = wB;
          if (nextAway === slotB) nextAway = wB;
        }
        return nextHome !== f.homeTeamId || nextAway !== f.awayTeamId
          ? { ...f, homeTeamId: nextHome, awayTeamId: nextAway }
          : f;
      });
    }
  }

  // 3. Pré-Libertadores 3ª Fase -> Fase de Grupos (TBD_LIB_G1..G4)
  const gReplacements = new Map<string, string>();
  for (let i = 0; i < 4; i++) {
    const w = resolveTieWinner(getFix(`lib_pre3_m${i}_ida`), getFix(`lib_pre3_m${i}_volta`));
    if (w && !isPlaceholder(w)) {
      gReplacements.set(`TBD_LIB_G${i + 1}`, w);
    }
  }
  if (gReplacements.size > 0) {
    list = list.map((f) => {
      if (f.played || !isStandingsFixture(f)) return f;
      const nextHome = gReplacements.get(f.homeTeamId) || f.homeTeamId;
      const nextAway = gReplacements.get(f.awayTeamId) || f.awayTeamId;
      if (nextHome !== f.homeTeamId || nextAway !== f.awayTeamId) {
        return { ...f, homeTeamId: nextHome, awayTeamId: nextAway };
      }
      return f;
    });
  }

  const nextStandings = syncLibertadoresGroupStandingsSlots(standings, list);

  // 4. Fase de Grupos -> Sorteio das Oitavas (Pote 1 = 1ºs x Pote 2 = 2ºs, sem restrição de país ou grupo)
  const hasOitavas = list.some((f) => f.id === 'lib_oitavas_m0_ida');
  const groupGames = list.filter((f) => isStandingsFixture(f));
  const allGroupPlayed = groupGames.length > 0 && groupGames.every((f) => f.played);

  if (hasOitavas) {
    const oitavas0 = getFix('lib_oitavas_m0_ida');
    const oitavasNotYetDrawn = Boolean(oitavas0 && isPlaceholder(oitavas0.homeTeamId));

    if (allGroupPlayed && oitavasNotYetDrawn) {
      const groupLetters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
      const pot1Leaders: string[] = [];
      const pot2Runners: string[] = [];
      for (const letter of groupLetters) {
        const ordered = nextStandings
          .filter((s) => s.group === `Grupo ${letter}`)
          .sort(
            (a, b) =>
              b.points - a.points ||
              b.won - a.won ||
              b.goalDifference - a.goalDifference ||
              b.goalsFor - a.goalsFor
          );
        if (ordered[0]?.teamId) pot1Leaders.push(ordered[0].teamId);
        if (ordered[1]?.teamId) pot2Runners.push(ordered[1].teamId);
      }

      if (pot1Leaders.length === 8 && pot2Runners.length === 8) {
        const groupByTeamId = new Map<string, string>();
        nextStandings.forEach((s) => {
          if (s.group) groupByTeamId.set(s.teamId, s.group);
        });
        const seed = [...pot1Leaders, ...pot2Runners].join('|');
        const shuffledPot1 = deterministicShuffleIds(pot1Leaders, `${seed}_p1`);
        const shuffledPot2Base = deterministicShuffleIds(pot2Runners, `${seed}_p2`);

        // Novo Manual CONMEBOL 2027: equipes do MESMO grupo não podem se enfrentar nas Oitavas de Final!
        const pairedPot2: string[] = new Array(8).fill('');
        const usedP2 = new Array<boolean>(8).fill(false);
        const backtrackR16 = (idx: number): boolean => {
          if (idx >= 8) return true;
          const p1Group = groupByTeamId.get(shuffledPot1[idx]);
          for (let j = 0; j < 8; j++) {
            if (usedP2[j]) continue;
            const p2Candidate = shuffledPot2Base[j];
            if (p1Group && groupByTeamId.get(p2Candidate) === p1Group) continue;
            usedP2[j] = true;
            pairedPot2[idx] = p2Candidate;
            if (backtrackR16(idx + 1)) return true;
            usedP2[j] = false;
          }
          return false;
        };
        const finalPot2 = backtrackR16(0) ? pairedPot2 : shuffledPot2Base;

        for (let idx = 0; idx < 8; idx++) {
          // Pote 2 joga a Ida em casa; Pote 1 (líder de grupo) decide a Volta em casa
          list = assignTwoLeggedSlots(
            list,
            `lib_oitavas_m${idx}_ida`,
            `lib_oitavas_m${idx}_volta`,
            finalPot2[idx],
            shuffledPot1[idx]
          );
        }
      }
    }

    // Oitavas -> Quartas
    for (let q = 0; q < 4; q++) {
      const w1 = resolveTieWinner(
        getFix(`lib_oitavas_m${q * 2}_ida`),
        getFix(`lib_oitavas_m${q * 2}_volta`)
      );
      const w2 = resolveTieWinner(
        getFix(`lib_oitavas_m${q * 2 + 1}_ida`),
        getFix(`lib_oitavas_m${q * 2 + 1}_volta`)
      );
      list = assignTwoLeggedSlots(list, `lib_quartas_m${q}_ida`, `lib_quartas_m${q}_volta`, w1, w2);
    }

    // Quartas -> Semifinal
    for (let s = 0; s < 2; s++) {
      const w1 = resolveTieWinner(
        getFix(`lib_quartas_m${s * 2}_ida`),
        getFix(`lib_quartas_m${s * 2}_volta`)
      );
      const w2 = resolveTieWinner(
        getFix(`lib_quartas_m${s * 2 + 1}_ida`),
        getFix(`lib_quartas_m${s * 2 + 1}_volta`)
      );
      list = assignTwoLeggedSlots(
        list,
        `lib_semi_${s + 1}_ida`,
        `lib_semi_${s + 1}_volta`,
        w1,
        w2
      );
    }
  } else if (allGroupPlayed) {
    const leaderOf = (grp: string) => nextStandings.filter((s) => s.group === grp)[0]?.teamId;
    list = assignTwoLeggedSlots(list, 'lib_semi_1_ida', 'lib_semi_1_volta', leaderOf('Grupo A'), leaderOf('Grupo B'));
    list = assignTwoLeggedSlots(list, 'lib_semi_2_ida', 'lib_semi_2_volta', leaderOf('Grupo C'), leaderOf('Grupo D'));
  }

  // Semifinal -> Grande Final (Jogo Único)
  const fin1 = resolveTieWinner(getFix('lib_semi_1_ida'), getFix('lib_semi_1_volta'));
  const fin2 = resolveTieWinner(getFix('lib_semi_2_ida'), getFix('lib_semi_2_volta'));
  list = assignSingleLegSlots(list, 'lib_grande_final', fin1, fin2);

  return { fixtures: list, standings: nextStandings };
}

function resolveTieLoser(leg1?: Fixture, leg2?: Fixture): string | undefined {
  const winner = resolveTieWinner(leg1, leg2);
  if (!winner) return undefined;
  const ref = leg2 || leg1;
  if (!ref) return undefined;
  return ref.homeTeamId === winner ? ref.awayTeamId : ref.homeTeamId;
}

/**
 * Calcula o mapa de substituições de placeholders da Fase de Grupos da Sul-Americana:
 * - 16 vencedores da 1ª Fase nacional (TBD_SULA_PRE1_{CODE}_{1|2})
 * - 4 eliminados da 3ª Fase Preliminar da Libertadores (TBD_SULA_LIB3_L1..L4)
 *   alocados com RESTRIÇÃO ABSOLUTA DE PAÍS (nenhum clube do mesmo país no mesmo grupo).
 */
function computeSulamericanaSlotReplacements(
  sulaStandings: Standing[],
  sulaFixtures: Fixture[],
  libFixtures: Fixture[],
  clubs?: Club[]
): {
  replacements: Map<string, string>;
  pot4Swaps: Array<{ slotA: string; slotB: string }>;
} {
  const replacements = new Map<string, string>();
  const pot4Swaps: Array<{ slotA: string; slotB: string }> = [];
  const getSulaFix = (id: string) => sulaFixtures.find((f) => f.id === id);
  const getLibFix = (id: string) => libFixtures.find((f) => f.id === id);
  const isPlaceholder = (id?: string) =>
    !id || id === 'tbd' || id.toUpperCase().startsWith('TBD_');

  // 1. Vencedores da 1ª Fase nacional (jogo único 2026 ou ida e volta 2027+)
  for (const code of SULA_PRE1_COUNTRY_CODES) {
    for (const num of [1, 2] as const) {
      const slotId = `TBD_SULA_PRE1_${code}_${num}`;
      const ida = getSulaFix(`sula_pre1_${code}_${num}_ida`);
      const volta = getSulaFix(`sula_pre1_${code}_${num}_volta`);
      const single = getSulaFix(`sula_pre1_${code}_${num}`);
      const winner =
        ida && volta
          ? resolveTieWinner(ida, volta)
          : single
            ? resolveTieWinner(undefined, single)
            : undefined;
      if (winner && !isPlaceholder(winner)) {
        replacements.set(slotId, winner);
      }
    }
  }

  // 2. Eliminados da 3ª Fase Preliminar da Libertadores (L1..L4) com restrição absoluta de país
  const lib3Losers: string[] = [];
  for (let i = 0; i < 4; i++) {
    const loser = resolveTieLoser(
      getLibFix(`lib_pre3_m${i}_ida`),
      getLibFix(`lib_pre3_m${i}_volta`)
    );
    if (loser && !isPlaceholder(loser)) {
      lib3Losers.push(loser);
    }
  }

  const existingRealInStandings = new Set(
    sulaStandings.map((s) => replacements.get(s.teamId) || s.teamId).filter((id) => !isPlaceholder(id))
  );
  const pendingLosers = lib3Losers.filter((id) => !existingRealInStandings.has(id));
  const pendingLibSlots = sulaStandings
    .filter((s) => s.teamId.startsWith('TBD_SULA_LIB3_'))
    .map((s) => ({ slotId: s.teamId, group: s.group || '' }));

  if (pendingLosers.length > 0 && pendingLibSlots.length > 0) {
    const clubMap = new Map((clubs || []).map((c) => [c.id, c]));

    const groupMembers = new Map<string, string[]>();
    sulaStandings.forEach((s) => {
      const grp = s.group || '';
      const list = groupMembers.get(grp) || [];
      list.push(replacements.get(s.teamId) || s.teamId);
      groupMembers.set(grp, list);
    });

    const groupHasCountry = (grp: string, country: string | null, excludeSlot?: string): boolean => {
      if (!country) return false;
      const members = groupMembers.get(grp) || [];
      return members.some((m) => {
        if (excludeSlot && m === excludeSlot) return false;
        return resolveSulamericanaSlotCountry(m, clubMap) === country;
      });
    };

    // Backtracking exato para alocar os eliminados da Pré-Lib nos slots TBD_SULA_LIB3_* sem repetir país
    const assigned = new Map<string, string>();
    const usedSlots = new Set<string>();

    const solveDirect = (idx: number): boolean => {
      if (idx >= pendingLosers.length) return true;
      const loserId = pendingLosers[idx];
      const loserCountry = resolveSulamericanaSlotCountry(loserId, clubMap);
      for (const slot of pendingLibSlots) {
        if (usedSlots.has(slot.slotId)) continue;
        if (groupHasCountry(slot.group, loserCountry, slot.slotId)) continue;
        usedSlots.add(slot.slotId);
        assigned.set(slot.slotId, loserId);
        if (solveDirect(idx + 1)) return true;
        usedSlots.delete(slot.slotId);
        assigned.delete(slot.slotId);
      }
      return false;
    };

    const anyGroupPlayed = sulaFixtures.some((f) => isStandingsFixture(f) && f.played);

    if (solveDirect(0)) {
      assigned.forEach((loserId, slotId) => replacements.set(slotId, loserId));
    } else {
      // Se um grupo com slot TBD_SULA_LIB3_* já tiver clube do mesmo país e os grupos ainda não começaram,
      // troca o slot do Pote 4 com outro grupo livre daquele país para manter 100% de restrição absoluta!
      const workingSlots = [...pendingLibSlots];
      const workingGroupMembers = new Map(
        Array.from(groupMembers.entries()).map(([k, v]) => [k, [...v]])
      );

      const getWorkingHasCountry = (grp: string, country: string | null, ignoreId?: string) => {
        if (!country) return false;
        return (workingGroupMembers.get(grp) || []).some(
          (m) => m !== ignoreId && resolveSulamericanaSlotCountry(m, clubMap) === country
        );
      };

      const tryAssignWithSwaps = () => {
        const used = new Set<string>();
        for (const loserId of pendingLosers) {
          const loserCountry = resolveSulamericanaSlotCountry(loserId, clubMap);
          let chosen = workingSlots.find(
            (sl) => !used.has(sl.slotId) && !getWorkingHasCountry(sl.group, loserCountry, sl.slotId)
          );

          if (!chosen && !anyGroupPlayed && loserCountry) {
            const unchosenSlot = workingSlots.find((sl) => !used.has(sl.slotId));
            if (unchosenSlot) {
              // Procura outro grupo que NÃO tenha o país do loserId e cujo membro do Pote 4 (4ª linha) possa ir para unchosenSlot.group
              const otherGroups = Array.from(workingGroupMembers.keys()).filter(
                (g) => g !== unchosenSlot.group && !getWorkingHasCountry(g, loserCountry)
              );
              for (const targetGrp of otherGroups) {
                const targetMembers = workingGroupMembers.get(targetGrp) || [];
                // Candidato a trocar (preferencialmente o 4º membro do grupo — Pote 4 — e que não seja outro TBD_SULA_LIB3)
                const swapCandidate = [...targetMembers]
                  .reverse()
                  .find((m) => !m.startsWith('TBD_SULA_LIB3_'));
                if (!swapCandidate) continue;
                const candCountry = resolveSulamericanaSlotCountry(swapCandidate, clubMap);
                if (getWorkingHasCountry(unchosenSlot.group, candCountry, unchosenSlot.slotId)) {
                  continue;
                }
                // Troca válida encontrada!
                pot4Swaps.push({ slotA: unchosenSlot.slotId, slotB: swapCandidate });
                const oldList = workingGroupMembers.get(unchosenSlot.group) || [];
                const newList = workingGroupMembers.get(targetGrp) || [];
                workingGroupMembers.set(
                  unchosenSlot.group,
                  oldList.map((m) => (m === unchosenSlot.slotId ? swapCandidate : m))
                );
                workingGroupMembers.set(
                  targetGrp,
                  newList.map((m) => (m === swapCandidate ? unchosenSlot.slotId : m))
                );
                unchosenSlot.group = targetGrp;
                chosen = unchosenSlot;
                break;
              }
            }
          }

          if (!chosen) {
            chosen = workingSlots.find((sl) => !used.has(sl.slotId));
          }
          if (chosen) {
            used.add(chosen.slotId);
            replacements.set(chosen.slotId, loserId);
            const grpList = workingGroupMembers.get(chosen.group) || [];
            workingGroupMembers.set(
              chosen.group,
              grpList.map((m) => (m === chosen!.slotId ? loserId : m))
            );
          }
        }
      };

      tryAssignWithSwaps();
    }
  }

  return { replacements, pot4Swaps };
}

/**
 * Substitui os slots provisórios da 1ª Fase nacional e dos 4 eliminados da 3ª Fase da Libertadores
 * na tabela da Fase de Grupos da Sul-Americana, respeitando a restrição absoluta de país.
 */
export function syncSulamericanaGroupStandingsSlots(
  standings: Standing[],
  sulaFixtures: Fixture[],
  libFixtures: Fixture[],
  clubs?: Club[]
): Standing[] {
  if (!standings.length) return standings;
  const { replacements, pot4Swaps } = computeSulamericanaSlotReplacements(
    standings,
    sulaFixtures,
    libFixtures,
    clubs
  );
  if (replacements.size === 0 && pot4Swaps.length === 0) return standings;

  let working = standings.map((s) => ({ ...s }));
  let changed = false;

  for (const { slotA, slotB } of pot4Swaps) {
    const idxA = working.findIndex((s) => s.teamId === slotA);
    const idxB = working.findIndex((s) => s.teamId === slotB);
    if (idxA !== -1 && idxB !== -1) {
      const grpA = working[idxA].group;
      const grpB = working[idxB].group;
      working[idxA] = { ...working[idxA], group: grpB };
      working[idxB] = { ...working[idxB], group: grpA };
      changed = true;
    }
  }

  const existingReal = new Set(working.map((s) => s.teamId));
  working = working.map((s) => {
    const rep = replacements.get(s.teamId);
    if (rep && !existingReal.has(rep)) {
      changed = true;
      existingReal.add(rep);
      return { ...s, teamId: rep };
    }
    return s;
  });

  return changed ? working : standings;
}

/**
 * Sincroniza o chaveamento oficial CONMEBOL da Copa Sul-Americana (56 clubes):
 * 1) 1ª Fase Nacional (32 clubes de 8 países -> 16 classificados) + 4 eliminados da 3ª Fase da Libertadores
 *    preenchem os grupos A–H com restrição absoluta de país.
 * 2) Fase de Grupos (8 grupos A–H):
 *    · 1º de cada grupo (8 clubes): entram no Pote 1 das Oitavas de Final (decidem a Volta em casa)
 *    · 2º de cada grupo (8 clubes): disputam os Playoffs das Oitavas em cruzamento olímpico por campanha
 *      contra os 8 terceiros colocados da Libertadores (1º melhor 2º x 8º pior 3º ...; 2º Sula decide Volta)
 * 3) Oitavas em diante: sorteio único Pote 1 (líderes) x Pote 2 (vencedores dos Playoffs), sem restrição de país;
 *    chaveamento fixo até a Grande Final Única.
 */
function syncSulamericanaWithPlayoffsBracket(
  sulaFixtures: Fixture[],
  sulaStandings: Standing[],
  libFixtures: Fixture[],
  libStandings: Standing[],
  clubs?: Club[]
): { fixtures: Fixture[]; standings: Standing[] } {
  const hasPlayoffs = sulaFixtures.some((f) => f.id === 'sula_playoffs_m0_ida');
  if (!hasPlayoffs) {
    return {
      fixtures: syncContinental32Bracket(sulaFixtures, sulaStandings, 'sula', 'sula_final'),
      standings: sulaStandings,
    };
  }

  let list = [...sulaFixtures];
  const getFix = (id: string) => list.find((f) => f.id === id);
  const isPlaceholder = (id?: string) =>
    !id || id === 'tbd' || id.toUpperCase().startsWith('TBD_');

  // 0. Substitui slots da 1ª Fase Nacional e dos 4 eliminados da 3ª Fase da Libertadores nos jogos e na tabela
  const { replacements, pot4Swaps } = computeSulamericanaSlotReplacements(
    sulaStandings,
    list,
    libFixtures,
    clubs
  );

  if (pot4Swaps.length > 0) {
    const swapMap = new Map<string, string>();
    pot4Swaps.forEach(({ slotA, slotB }) => {
      swapMap.set(slotA, slotB);
      swapMap.set(slotB, slotA);
    });
    list = list.map((f) => {
      if (f.played || !isStandingsFixture(f)) return f;
      const nh = swapMap.get(f.homeTeamId) || f.homeTeamId;
      const na = swapMap.get(f.awayTeamId) || f.awayTeamId;
      if (nh !== f.homeTeamId || na !== f.awayTeamId) {
        return { ...f, homeTeamId: nh, awayTeamId: na };
      }
      return f;
    });
  }

  if (replacements.size > 0) {
    list = list.map((f) => {
      if (f.played || !isStandingsFixture(f)) return f;
      const nh = replacements.get(f.homeTeamId) || f.homeTeamId;
      const na = replacements.get(f.awayTeamId) || f.awayTeamId;
      if (nh !== f.homeTeamId || na !== f.awayTeamId) {
        return { ...f, homeTeamId: nh, awayTeamId: na };
      }
      return f;
    });
  }

  const nextStandings = syncSulamericanaGroupStandingsSlots(
    sulaStandings,
    list,
    libFixtures,
    clubs
  );

  const compareStandings = (a: Standing, b: Standing) =>
    b.points - a.points ||
    b.won - a.won ||
    b.goalDifference - a.goalDifference ||
    b.goalsFor - a.goalsFor;

  const groupNames = [
    'Grupo A',
    'Grupo B',
    'Grupo C',
    'Grupo D',
    'Grupo E',
    'Grupo F',
    'Grupo G',
    'Grupo H',
  ];

  const sulaGroupGames = list.filter((f) => isStandingsFixture(f));
  const allSulaGroupPlayed = sulaGroupGames.length > 0 && sulaGroupGames.every((f) => f.played);

  const libGroupGames = libFixtures.filter((f) => isStandingsFixture(f));
  const allLibGroupPlayed = libGroupGames.length > 0 && libGroupGames.every((f) => f.played);

  // Ordem olímpica dos 8 segundos colocados da Sul-Americana vs 8 terceiros colocados da Libertadores:
  // Melhor 2º Sula (0) vs Pior 3º Lib (7), 2º melhor 2º Sula (1) vs 7º 3º Lib (6), ..., Pior 2º Sula (7) vs Melhor 3º Lib (0)
  const sulaSecondOrder = [0, 7, 3, 4, 1, 6, 2, 5];
  const libThirdOrder = [7, 0, 4, 3, 6, 1, 5, 2];

  // Determina a permutação determinística do sorteio único das Oitavas (Pote 1 líderes x Pote 2 vencedores dos Playoffs, sem restrição de país)
  let playoffToOitavasOrder: number[] = [0, 1, 2, 3, 4, 5, 6, 7];

  if (allSulaGroupPlayed) {
    const sulaFirsts: Standing[] = [];
    const sulaSeconds: Standing[] = [];

    groupNames.forEach((grp) => {
      const ordered = nextStandings.filter((s) => s.group === grp).sort(compareStandings);
      if (ordered[0]) sulaFirsts.push(ordered[0]);
      if (ordered[1]) sulaSeconds.push(ordered[1]);
    });

    sulaFirsts.sort(compareStandings);
    sulaSeconds.sort(compareStandings);

    const leaderIds = sulaFirsts.map((s) => s.teamId);
    const drawSeed = leaderIds.join('|');
    const drawnLeaders = deterministicShuffleIds(leaderIds, `${drawSeed}_sula_r16_p1`);
    playoffToOitavasOrder = deterministicShuffleIds(
      ['0', '1', '2', '3', '4', '5', '6', '7'],
      `${drawSeed}_sula_r16_p2`
    ).map((x) => Number(x));

    // Pote 1: 8 líderes de grupo sorteados nas 8 chaves das Oitavas (decidem a Volta em casa)
    const oitavas0 = getFix('sula_oitavas_m0_ida');
    const oitavasLeadersNotSet = Boolean(oitavas0 && isPlaceholder(oitavas0.awayTeamId));
    if (oitavasLeadersNotSet && drawnLeaders.length === 8) {
      for (let idx = 0; idx < 8; idx++) {
        list = assignTwoLeggedSlots(
          list,
          `sula_oitavas_m${idx}_ida`,
          `sula_oitavas_m${idx}_volta`,
          undefined,
          drawnLeaders[idx]
        );
      }
    }

    // Playoffs das Oitavas (sem sorteio — cruzamento olímpico por campanha): 2º da Sula decide a Volta em casa
    for (let idx = 0; idx < 8; idx++) {
      const runnerUpId = sulaSeconds[sulaSecondOrder[idx]]?.teamId;
      if (runnerUpId) {
        list = assignTwoLeggedSlots(
          list,
          `sula_playoffs_m${idx}_ida`,
          `sula_playoffs_m${idx}_volta`,
          undefined,
          runnerUpId
        );
      }
    }
  }

  if (allLibGroupPlayed) {
    const libThirds: Standing[] = [];
    groupNames.forEach((grp) => {
      const ordered = libStandings.filter((s) => s.group === grp).sort(compareStandings);
      if (ordered[2]) libThirds.push(ordered[2]);
    });
    libThirds.sort(compareStandings);

    // 3º colocados de cada grupo da Libertadores disputam os Playoffs da Sul-Americana (mandando a Ida em casa)
    for (let idx = 0; idx < 8; idx++) {
      const thirdId = libThirds[libThirdOrder[idx]]?.teamId;
      if (thirdId) {
        list = assignTwoLeggedSlots(
          list,
          `sula_playoffs_m${idx}_ida`,
          `sula_playoffs_m${idx}_volta`,
          thirdId,
          undefined
        );
      }
    }
  }

  // Pote 2 das Oitavas: vencedores dos Playoffs (m0..7) avançam às chaves sorteadas das Oitavas (mandam a Ida)
  for (let oitIdx = 0; oitIdx < 8; oitIdx++) {
    const pIdx = playoffToOitavasOrder[oitIdx] ?? oitIdx;
    const playoffWinner = resolveTieWinner(
      getFix(`sula_playoffs_m${pIdx}_ida`),
      getFix(`sula_playoffs_m${pIdx}_volta`)
    );
    if (playoffWinner) {
      list = assignTwoLeggedSlots(
        list,
        `sula_oitavas_m${oitIdx}_ida`,
        `sula_oitavas_m${oitIdx}_volta`,
        playoffWinner,
        undefined
      );
    }
  }

  // Oitavas (m0..7) -> Quartas (m0..3) — chaveamento fixo sem novo sorteio
  for (let q = 0; q < 4; q++) {
    const w1 = resolveTieWinner(
      getFix(`sula_oitavas_m${q * 2}_ida`),
      getFix(`sula_oitavas_m${q * 2}_volta`)
    );
    const w2 = resolveTieWinner(
      getFix(`sula_oitavas_m${q * 2 + 1}_ida`),
      getFix(`sula_oitavas_m${q * 2 + 1}_volta`)
    );
    list = assignTwoLeggedSlots(
      list,
      `sula_quartas_m${q}_ida`,
      `sula_quartas_m${q}_volta`,
      w1,
      w2
    );
  }

  // Quartas (m0..3) -> Semifinal (1..2)
  for (let s = 0; s < 2; s++) {
    const w1 = resolveTieWinner(
      getFix(`sula_quartas_m${s * 2}_ida`),
      getFix(`sula_quartas_m${s * 2}_volta`)
    );
    const w2 = resolveTieWinner(
      getFix(`sula_quartas_m${s * 2 + 1}_ida`),
      getFix(`sula_quartas_m${s * 2 + 1}_volta`)
    );
    list = assignTwoLeggedSlots(
      list,
      `sula_semi_${s + 1}_ida`,
      `sula_semi_${s + 1}_volta`,
      w1,
      w2
    );
  }

  // Semifinal -> Grande Final (Jogo Único)
  const fin1 = resolveTieWinner(getFix('sula_semi_1_ida'), getFix('sula_semi_1_volta'));
  const fin2 = resolveTieWinner(getFix('sula_semi_2_ida'), getFix('sula_semi_2_volta'));
  list = assignSingleLegSlots(list, 'sula_final', fin1, fin2);

  return { fixtures: list, standings: nextStandings };
}

/**
 * Sincroniza o chaveamento oficial atual de 36 clubes da UEFA (Champions, Europa e Conference League):
 * - Tabela única de 36 clubes ("Fase de Liga"):
 *   · 1º ao 8º: Direto às Oitavas de Final (decidem a volta em casa)
 *   · 9º ao 24º: Playoffs do Mata-Mata (Ida e Volta; 9º–16º decidem a volta em casa)
 *   · 25º ao 36º: Eliminados diretamente
 * - Chaveamento estilo tênis (1º e 2º em lados opostos até a Grande Final)
 */
function syncUefaLeague36Bracket(
  fixtures: Fixture[],
  standings: Standing[],
  prefix: 'ucl' | 'uel' | 'uecl',
  finalId: string
): Fixture[] {
  const hasPlayoffs36 = fixtures.some((f) => f.id === `${prefix}_playoffs_m0_ida`);
  if (!hasPlayoffs36) {
    return syncContinental32Bracket(fixtures, standings, prefix, finalId);
  }

  let list = [...fixtures];
  const getFix = (id: string) => list.find((f) => f.id === id);

  const leagueGames = list.filter((f) => isStandingsFixture(f));
  const allLeaguePlayed = leagueGames.length > 0 && leagueGames.every((f) => f.played);

  const ordered = [...standings].sort(
    (a, b) =>
      b.points - a.points ||
      b.won - a.won ||
      b.goalDifference - a.goalDifference ||
      b.goalsFor - a.goalsFor
  );

  if (allLeaguePlayed && ordered.length >= 24) {
    // Playoffs (9º ao 24º): 17º–24º mandam a Ida; 9º–16º decidem a Volta em casa
    const playoffPairings: Array<[string | undefined, string | undefined]> = [
      [ordered[16]?.teamId, ordered[15]?.teamId], // m0: 17º vs 16º -> pega 1º
      [ordered[23]?.teamId, ordered[8]?.teamId],  // m1: 24º vs 9º  -> pega 8º
      [ordered[20]?.teamId, ordered[11]?.teamId], // m2: 21º vs 12º -> pega 5º
      [ordered[19]?.teamId, ordered[12]?.teamId], // m3: 20º vs 13º -> pega 4º
      [ordered[17]?.teamId, ordered[14]?.teamId], // m4: 18º vs 15º -> pega 2º
      [ordered[22]?.teamId, ordered[9]?.teamId],  // m5: 23º vs 10º -> pega 7º
      [ordered[21]?.teamId, ordered[10]?.teamId], // m6: 22º vs 11º -> pega 6º
      [ordered[18]?.teamId, ordered[13]?.teamId], // m7: 19º vs 14º -> pega 3º
    ];

    playoffPairings.forEach(([idaHome, idaAway], idx) => {
      list = assignTwoLeggedSlots(
        list,
        `${prefix}_playoffs_m${idx}_ida`,
        `${prefix}_playoffs_m${idx}_volta`,
        idaHome,
        idaAway
      );
    });

    // Oitavas de Final: Top 8 (1º, 8º, 5º, 4º | 2º, 7º, 6º, 3º) já entram pré-alocados decidindo a Volta em casa!
    const top8SeedIndices = [0, 7, 4, 3, 1, 6, 5, 2];
    for (let idx = 0; idx < 8; idx++) {
      const playoffWinner = resolveTieWinner(
        getFix(`${prefix}_playoffs_m${idx}_ida`),
        getFix(`${prefix}_playoffs_m${idx}_volta`)
      );
      const top8SeedTeamId = ordered[top8SeedIndices[idx]]?.teamId;
      list = assignTwoLeggedSlots(
        list,
        `${prefix}_oitavas_m${idx}_ida`,
        `${prefix}_oitavas_m${idx}_volta`,
        playoffWinner,
        top8SeedTeamId
      );
    }
  }

  // Oitavas (m0..7) -> Quartas (m0..3)
  for (let q = 0; q < 4; q++) {
    const w1 = resolveTieWinner(
      getFix(`${prefix}_oitavas_m${q * 2}_ida`),
      getFix(`${prefix}_oitavas_m${q * 2}_volta`)
    );
    const w2 = resolveTieWinner(
      getFix(`${prefix}_oitavas_m${q * 2 + 1}_ida`),
      getFix(`${prefix}_oitavas_m${q * 2 + 1}_volta`)
    );
    list = assignTwoLeggedSlots(
      list,
      `${prefix}_quartas_m${q}_ida`,
      `${prefix}_quartas_m${q}_volta`,
      w1,
      w2
    );
  }

  // Quartas (m0..3) -> Semifinal (1..2)
  for (let s = 0; s < 2; s++) {
    const w1 = resolveTieWinner(
      getFix(`${prefix}_quartas_m${s * 2}_ida`),
      getFix(`${prefix}_quartas_m${s * 2}_volta`)
    );
    const w2 = resolveTieWinner(
      getFix(`${prefix}_quartas_m${s * 2 + 1}_ida`),
      getFix(`${prefix}_quartas_m${s * 2 + 1}_volta`)
    );
    list = assignTwoLeggedSlots(
      list,
      `${prefix}_semi_${s + 1}_ida`,
      `${prefix}_semi_${s + 1}_volta`,
      w1,
      w2
    );
  }

  // Semifinal -> Grande Final (Jogo Único)
  const fin1 = resolveTieWinner(getFix(`${prefix}_semi_1_ida`), getFix(`${prefix}_semi_1_volta`));
  const fin2 = resolveTieWinner(getFix(`${prefix}_semi_2_ida`), getFix(`${prefix}_semi_2_volta`));
  list = assignSingleLegSlots(list, finalId, fin1, fin2);

  return list;
}

/**
 * Sincroniza os Playoffs de Acesso da EFL Championship (Inglaterra 2ª Divisão):
 * - 3º ao 8º colocados da fase regular disputam os playoffs pela 3ª vaga de acesso à Premier League:
 *   - 1ª Rodada (Jogo Único):
 *     - 5º vs 8º (5º manda o jogo)
 *     - 6º vs 7º (6º manda o jogo)
 *   - 2ª Rodada (Semifinais em Ida e Volta):
 *     - Semifinal A: 3º colocado vs Vencedor de (6º vs 7º) (Ida na casa do Venc 6/7, Volta na casa do 3º)
 *     - Semifinal B: 4º colocado vs Vencedor de (5º vs 8º) (Ida na casa do Venc 5/8, Volta na casa do 4º)
 *   - Grande Final (Jogo Único em Wembley):
 *     - Vencedor Semifinal A vs Vencedor Semifinal B
 *     - O campeão dos Playoffs garante a 3ª vaga de acesso à Premier League!
 */
function syncChampionshipPlayoffBracket(
  fixtures: Fixture[],
  standings?: Standing[]
): Fixture[] {
  const hasPlayoffs = fixtures.some((f) => f.id === 'eng_championship_playoff_r1_5v8');
  if (!hasPlayoffs) return fixtures;

  let list = [...fixtures];
  const getFix = (id: string) => list.find((f) => f.id === id);

  const regularGames = list.filter((f) => isStandingsFixture(f));
  const regularDone = regularGames.length > 0 && regularGames.every((f) => f.played);

  if (regularDone && standings && standings.length >= 8) {
    const ordered = [...standings].sort(
      (a, b) =>
        b.points - a.points ||
        b.won - a.won ||
        b.goalDifference - a.goalDifference ||
        b.goalsFor - a.goalsFor
    );

    // 3º ao 8º colocados
    const team3 = ordered[2]?.teamId;
    const team4 = ordered[3]?.teamId;
    const team5 = ordered[4]?.teamId;
    const team6 = ordered[5]?.teamId;
    const team7 = ordered[6]?.teamId;
    const team8 = ordered[7]?.teamId;

    // 1ª Rodada (Jogo Único)
    // 5º vs 8º (5º em casa)
    list = assignSingleLegSlots(
      list,
      'eng_championship_playoff_r1_5v8',
      team5,
      team8
    );

    // 6º vs 7º (6º em casa)
    list = assignSingleLegSlots(
      list,
      'eng_championship_playoff_r1_6v7',
      team6,
      team7
    );

    // Vencedores da 1ª Rodada
    const r1Win58 = resolveTieWinner(undefined, getFix('eng_championship_playoff_r1_5v8'));
    const r1Win67 = resolveTieWinner(undefined, getFix('eng_championship_playoff_r1_6v7'));

    // 2ª Rodada: Semifinais (Ida e Volta)
    // Semifinal A: 3º vs Vencedor (6º vs 7º) (Ida na casa do Venc 6/7, Volta na casa do 3º)
    list = assignTwoLeggedSlots(
      list,
      'eng_championship_playoff_semiA_ida',
      'eng_championship_playoff_semiA_volta',
      r1Win67,
      team3
    );

    // Semifinal B: 4º vs Vencedor (5º vs 8º) (Ida na casa do Venc 5/8, Volta na casa do 4º)
    list = assignTwoLeggedSlots(
      list,
      'eng_championship_playoff_semiB_ida',
      'eng_championship_playoff_semiB_volta',
      r1Win58,
      team4
    );

    // Vencedores das Semifinais
    const semiWinnerA = resolveTieWinner(
      getFix('eng_championship_playoff_semiA_ida'),
      getFix('eng_championship_playoff_semiA_volta')
    );
    const semiWinnerB = resolveTieWinner(
      getFix('eng_championship_playoff_semiB_ida'),
      getFix('eng_championship_playoff_semiB_volta')
    );

    // Grande Final em Wembley (Jogo Único)
    if (semiWinnerA || semiWinnerB) {
      list = assignSingleLegSlots(
        list,
        'eng_championship_playoff_final',
        semiWinnerA,
        semiWinnerB
      );
    }
  }

  return list;
}

/**
 * Sincroniza os Playoffs de Acesso da EFL League One (Inglaterra 3ª Divisão):
 * - 3º colocado vs 6º colocado (Semifinal 1 em Ida e Volta - 3º decide em casa)
 * - 4º colocado vs 5º colocado (Semifinal 2 em Ida e Volta - 4º decide em casa)
 * - Vencedor Semi 1 vs Vencedor Semi 2 (Grande Final em Wembley em Jogo Único)
 * - Campeão dos Playoffs garante a 3ª vaga de acesso à EFL Championship!
 */
function syncLeagueOnePlayoffBracket(
  fixtures: Fixture[],
  standings?: Standing[]
): Fixture[] {
  const hasPlayoffs = fixtures.some((f) => f.id === 'eng_league_one_playoff_semi1_ida');
  if (!hasPlayoffs) return fixtures;

  let list = [...fixtures];
  const getFix = (id: string) => list.find((f) => f.id === id);

  const regularGames = list.filter((f) => isStandingsFixture(f));
  const regularDone = regularGames.length > 0 && regularGames.every((f) => f.played);

  if (regularDone && standings && standings.length >= 6) {
    const ordered = [...standings].sort(
      (a, b) =>
        b.points - a.points ||
        b.won - a.won ||
        b.goalDifference - a.goalDifference ||
        b.goalsFor - a.goalsFor
    );

    // 3º ao 6º colocados
    const team3 = ordered[2]?.teamId;
    const team4 = ordered[3]?.teamId;
    const team5 = ordered[4]?.teamId;
    const team6 = ordered[5]?.teamId;

    // Semifinal 1: 3º vs 6º (6º manda a Ida, 3º decide a Volta em casa)
    list = assignTwoLeggedSlots(
      list,
      'eng_league_one_playoff_semi1_ida',
      'eng_league_one_playoff_semi1_volta',
      team6,
      team3
    );

    // Semifinal 2: 4º vs 5º (5º manda a Ida, 4º decide a Volta em casa)
    list = assignTwoLeggedSlots(
      list,
      'eng_league_one_playoff_semi2_ida',
      'eng_league_one_playoff_semi2_volta',
      team5,
      team4
    );

    const semi1Winner = resolveTieWinner(
      getFix('eng_league_one_playoff_semi1_ida'),
      getFix('eng_league_one_playoff_semi1_volta')
    );
    const semi2Winner = resolveTieWinner(
      getFix('eng_league_one_playoff_semi2_ida'),
      getFix('eng_league_one_playoff_semi2_volta')
    );

    if (semi1Winner || semi2Winner) {
      list = assignSingleLegSlots(
        list,
        'eng_league_one_playoff_final',
        semi1Winner,
        semi2Winner
      );
    }
  }

  return list;
}

/**
 * Sincroniza os Playoffs da EFL League Two (Inglaterra 4ª Divisão):
 * - 4º colocado vs 7º colocado (Semifinal 1 em Ida e Volta - 4º decide em casa)
 * - 5º colocado vs 6º colocado (Semifinal 2 em Ida e Volta - 5º decide em casa)
 * - Vencedor Semi 1 vs Vencedor Semi 2 (Grande Final em Wembley em Jogo Único)
 * - Campeão dos Playoffs garante a 4ª vaga de acesso à EFL League One!
 */
function syncLeagueTwoPlayoffBracket(
  fixtures: Fixture[],
  standings?: Standing[]
): Fixture[] {
  const hasPlayoffs = fixtures.some((f) => f.id === 'eng_league_two_playoff_semi1_ida');
  if (!hasPlayoffs) return fixtures;

  let list = [...fixtures];
  const getFix = (id: string) => list.find((f) => f.id === id);

  const regularGames = list.filter((f) => isStandingsFixture(f));
  const regularDone = regularGames.length > 0 && regularGames.every((f) => f.played);

  if (regularDone && standings && standings.length >= 7) {
    const ordered = [...standings].sort(
      (a, b) =>
        b.points - a.points ||
        b.won - a.won ||
        b.goalDifference - a.goalDifference ||
        b.goalsFor - a.goalsFor
    );

    // 4º ao 7º colocados
    const team4 = ordered[3]?.teamId;
    const team5 = ordered[4]?.teamId;
    const team6 = ordered[5]?.teamId;
    const team7 = ordered[6]?.teamId;

    // Semifinal 1: 4º vs 7º (7º manda a Ida, 4º decide a Volta em casa)
    list = assignTwoLeggedSlots(
      list,
      'eng_league_two_playoff_semi1_ida',
      'eng_league_two_playoff_semi1_volta',
      team7,
      team4
    );

    // Semifinal 2: 5º vs 6º (6º manda a Ida, 5º decide a Volta em casa)
    list = assignTwoLeggedSlots(
      list,
      'eng_league_two_playoff_semi2_ida',
      'eng_league_two_playoff_semi2_volta',
      team6,
      team5
    );

    const semi1Winner = resolveTieWinner(
      getFix('eng_league_two_playoff_semi1_ida'),
      getFix('eng_league_two_playoff_semi1_volta')
    );
    const semi2Winner = resolveTieWinner(
      getFix('eng_league_two_playoff_semi2_ida'),
      getFix('eng_league_two_playoff_semi2_volta')
    );

    if (semi1Winner || semi2Winner) {
      list = assignSingleLegSlots(
        list,
        'eng_league_two_playoff_final',
        semi1Winner,
        semi2Winner
      );
    }
  }

  return list;
}

/**
 * Sincroniza o Playoff de Acesso/Rebaixamento da Alemanha (Ida e Volta):
 * - 16º colocado da Bundesliga vs 3º colocado da 2. Bundesliga
 * - Ida na casa do 16º da Bundesliga, Volta na casa do 3º da 2. Bundesliga
 * - O vencedor no placar agregado (ou pênaltis na volta) disputa a 1ª Divisão na temporada seguinte.
 */
function syncGermanRelegationPlayoffBracket(
  bl2Fixtures: Fixture[],
  bl1Fixtures?: Fixture[],
  bl1Standings?: Standing[],
  bl2Standings?: Standing[]
): Fixture[] {
  const hasPlayoff = bl2Fixtures.some((f) => f.id === 'ger_bundesliga2_playoff_ida');
  if (!hasPlayoff) return bl2Fixtures;

  let list = [...bl2Fixtures];
  const bl2RegularGames = list.filter((f) => isStandingsFixture(f));
  const bl2RegularDone = bl2RegularGames.length > 0 && bl2RegularGames.every((f) => f.played);

  const bl1RegularGames = (bl1Fixtures || []).filter((f) => isStandingsFixture(f));
  const bl1RegularDone = bl1RegularGames.length > 0 && bl1RegularGames.every((f) => f.played);

  if (
    bl1RegularDone &&
    bl2RegularDone &&
    bl1Standings &&
    bl1Standings.length >= 16 &&
    bl2Standings &&
    bl2Standings.length >= 3
  ) {
    const sortTable = (table: Standing[]) =>
      [...table].sort(
        (a, b) =>
          b.points - a.points ||
          b.won - a.won ||
          b.goalDifference - a.goalDifference ||
          b.goalsFor - a.goalsFor
      );

    const bl1Ordered = sortTable(bl1Standings);
    const bl2Ordered = sortTable(bl2Standings);

    const bl1Sixteenth = bl1Ordered[15]?.teamId;
    const bl2Third = bl2Ordered[2]?.teamId;

    if (bl1Sixteenth && bl2Third) {
      // Ida na casa do 16º da Bundesliga, Volta na casa do 3º da 2. Bundesliga
      list = assignTwoLeggedSlots(
        list,
        'ger_bundesliga2_playoff_ida',
        'ger_bundesliga2_playoff_volta',
        bl1Sixteenth,
        bl2Third
      );
    }
  }

  return list;
}

/**
 * Sincroniza o Play-off de Subida/Descida de Portugal (Primeira Liga 16º × Liga Portugal 2 3º elegível):
 * - Equipas B (SL Benfica B, Sporting CP B, FC Porto B) são ignoradas na disputa pela vaga de subida/play-off
 * - Ida na casa do 3º elegível da Liga Portugal 2, Volta na casa do 16º da Primeira Liga
 */
function syncPortugueseRelegationPlayoffBracket(
  l2Fixtures: Fixture[],
  l1Fixtures?: Fixture[],
  l1Standings?: Standing[],
  l2Standings?: Standing[]
): Fixture[] {
  const hasPlayoff = l2Fixtures.some((f) => f.id === 'por_liga2_playoff_ida');
  if (!hasPlayoff) return l2Fixtures;

  let list = [...l2Fixtures];
  const l2RegularGames = list.filter((f) => isStandingsFixture(f));
  const l2RegularDone = l2RegularGames.length > 0 && l2RegularGames.every((f) => f.played);

  const l1RegularGames = (l1Fixtures || []).filter((f) => isStandingsFixture(f));
  const l1RegularDone = l1RegularGames.length > 0 && l1RegularGames.every((f) => f.played);

  if (
    l1RegularDone &&
    l2RegularDone &&
    l1Standings &&
    l1Standings.length >= 16 &&
    l2Standings &&
    l2Standings.length >= 6
  ) {
    const sortTable = (table: Standing[]) =>
      [...table].sort(
        (a, b) =>
          b.points - a.points ||
          b.won - a.won ||
          b.goalDifference - a.goalDifference ||
          b.goalsFor - a.goalsFor
      );

    const l1Ordered = sortTable(l1Standings);
    const l2Ordered = sortTable(l2Standings);
    const l2Eligible = l2Ordered.filter((row) => !isPortugalBTeam(row.teamId));

    const l1Sixteenth = l1Ordered[15]?.teamId;
    const l2ThirdEligible = l2Eligible[2]?.teamId;

    if (l1Sixteenth && l2ThirdEligible) {
      // Ida na casa do 3º elegível da Liga Portugal 2, Volta na casa do 16º da Primeira Liga
      list = assignTwoLeggedSlots(
        list,
        'por_liga2_playoff_ida',
        'por_liga2_playoff_volta',
        l2ThirdEligible,
        l1Sixteenth
      );
    }
  }

  return list;
}

/**
 * Sincroniza os Play-offs Internos da Ligue 2 (3º ao 5º) e o Barrage Acesso/Rebaixamento (Ligue 1 16º × Ligue 2):
 * - Play-off 1 (Jogo Único): 4º colocado (casa) × 5º colocado
 * - Play-off 2 (Jogo Único): 3º colocado (casa) × Vencedor Play-off 1
 * - Barrage (Ida e Volta): Ida na casa do Vencedor Play-off 2, Volta na casa do 16º da Ligue 1
 */
function syncFrenchPlayoffAndBarrageBracket(
  l2Fixtures: Fixture[],
  l1Fixtures?: Fixture[],
  l1Standings?: Standing[],
  l2Standings?: Standing[]
): Fixture[] {
  const hasPlayoff = l2Fixtures.some((f) => f.id === 'fra_ligue2_playoff_r1');
  if (!hasPlayoff) return l2Fixtures;

  let list = [...l2Fixtures];
  const getFix = (id: string) => list.find((f) => f.id === id);

  const l2RegularGames = list.filter((f) => isStandingsFixture(f));
  const l2RegularDone = l2RegularGames.length > 0 && l2RegularGames.every((f) => f.played);

  const l1RegularGames = (l1Fixtures || []).filter((f) => isStandingsFixture(f));
  const l1RegularDone = l1RegularGames.length > 0 && l1RegularGames.every((f) => f.played);

  const sortTable = (table: Standing[]) =>
    [...table].sort(
      (a, b) =>
        b.points - a.points ||
        b.won - a.won ||
        b.goalDifference - a.goalDifference ||
        b.goalsFor - a.goalsFor
    );

  if (l2RegularDone && l2Standings && l2Standings.length >= 5) {
    const l2Ordered = sortTable(l2Standings);
    const team3 = l2Ordered[2]?.teamId;
    const team4 = l2Ordered[3]?.teamId;
    const team5 = l2Ordered[4]?.teamId;

    // Play-off 1: 4º (casa) x 5º (jogo único)
    list = assignSingleLegSlots(list, 'fra_ligue2_playoff_r1', team4, team5);

    // Play-off 2: 3º (casa) x Vencedor Play-off 1 (jogo único)
    const po1Winner = resolveTieWinner(undefined, getFix('fra_ligue2_playoff_r1'));
    if (team3 || po1Winner) {
      list = assignSingleLegSlots(list, 'fra_ligue2_playoff_r2', team3, po1Winner);
    }

    // Barrage (Ida e Volta): Vencedor Play-off 2 (manda a Ida) x 16º da Ligue 1 (manda a Volta)
    const po2Winner = resolveTieWinner(undefined, getFix('fra_ligue2_playoff_r2'));
    const l1Sixteenth =
      l1RegularDone && l1Standings && l1Standings.length >= 16
        ? sortTable(l1Standings)[15]?.teamId
        : undefined;

    if (po2Winner || l1Sixteenth) {
      list = assignTwoLeggedSlots(
        list,
        'fra_ligue2_playoff_barrage_ida',
        'fra_ligue2_playoff_barrage_volta',
        po2Winner,
        l1Sixteenth
      );
    }
  }

  return list;
}

/**
 * Sincroniza os Play-offs de Acesso da LALIGA HYPERMOTION (2ª Divisão da Espanha):
 * - 1º e 2º sobem direto à LaLiga EA Sports
 * - 3º ao 6º disputam Play-offs em Ida e Volta:
 *   Semifinal 1: 6º (Ida) × 3º (Volta)
 *   Semifinal 2: 5º (Ida) × 4º (Volta)
 *   Final (Ida e Volta): Melhor campanha na fase regular decide a volta em casa
 */
function syncSpanishLaLiga2PlayoffBracket(
  l2Fixtures: Fixture[],
  l2Standings?: Standing[]
): Fixture[] {
  const hasPlayoff = l2Fixtures.some((f) => f.id === 'esp_laliga2_playoff_semi1_ida');
  if (!hasPlayoff) return l2Fixtures;

  let list = [...l2Fixtures];
  const getFix = (id: string) => list.find((f) => f.id === id);

  const regularGames = list.filter((f) => isStandingsFixture(f));
  const regularDone = regularGames.length > 0 && regularGames.every((f) => f.played);

  if (regularDone && l2Standings && l2Standings.length >= 6) {
    const ordered = [...l2Standings].sort(
      (a, b) =>
        b.points - a.points ||
        b.won - a.won ||
        b.goalDifference - a.goalDifference ||
        b.goalsFor - a.goalsFor
    );
    const seedRank = new Map<string, number>();
    ordered.forEach((row, idx) => seedRank.set(row.teamId, idx));

    const team3 = ordered[2]?.teamId;
    const team4 = ordered[3]?.teamId;
    const team5 = ordered[4]?.teamId;
    const team6 = ordered[5]?.teamId;

    // Semifinal 1: 6º manda Ida, 3º manda Volta
    list = assignTwoLeggedSlots(
      list,
      'esp_laliga2_playoff_semi1_ida',
      'esp_laliga2_playoff_semi1_volta',
      team6,
      team3
    );

    // Semifinal 2: 5º manda Ida, 4º manda Volta
    list = assignTwoLeggedSlots(
      list,
      'esp_laliga2_playoff_semi2_ida',
      'esp_laliga2_playoff_semi2_volta',
      team5,
      team4
    );

    const semi1Winner = resolveTieWinner(
      getFix('esp_laliga2_playoff_semi1_ida'),
      getFix('esp_laliga2_playoff_semi1_volta')
    );
    const semi2Winner = resolveTieWinner(
      getFix('esp_laliga2_playoff_semi2_ida'),
      getFix('esp_laliga2_playoff_semi2_volta')
    );

    if (semi1Winner && semi2Winner) {
      const rank1 = seedRank.get(semi1Winner) ?? 99;
      const rank2 = seedRank.get(semi2Winner) ?? 99;
      // Melhor campanha na fase regular decide a Volta em casa; pior campanha manda a Ida
      const higherSeed = rank1 <= rank2 ? semi1Winner : semi2Winner;
      const lowerSeed = rank1 <= rank2 ? semi2Winner : semi1Winner;
      list = assignTwoLeggedSlots(
        list,
        'esp_laliga2_playoff_final_ida',
        'esp_laliga2_playoff_final_volta',
        lowerSeed,
        higherSeed
      );
    } else if (semi1Winner || semi2Winner) {
      // Atribui parcialmente o classificado já conhecido
      const known = semi1Winner || semi2Winner;
      const knownRank = known ? seedRank.get(known) ?? 99 : 99;
      if (knownRank === 2) {
        // 3º colocado é sempre melhor campanha na final (decide a Volta em casa)
        list = assignTwoLeggedSlots(
          list,
          'esp_laliga2_playoff_final_ida',
          'esp_laliga2_playoff_final_volta',
          undefined,
          known
        );
      } else if (knownRank === 5) {
        // 6º colocado é sempre pior campanha na final (manda a Ida em casa)
        list = assignTwoLeggedSlots(
          list,
          'esp_laliga2_playoff_final_ida',
          'esp_laliga2_playoff_final_volta',
          known,
          undefined
        );
      }
    }
  }

  return list;
}

/**
 * Sincroniza Playoffs de Acesso (3º–8º em Ida e Volta) e Playout de Rebaixamento (16º × 17º em Ida e Volta)
 * da Serie BKT (2ª Divisão da Itália · 20 clubes · 38 rodadas):
 * - Regra da diferença de pontos: se 3º abrir 15+ pontos sobre o 4º, não há playoffs de acesso (3º sobe direto)
 * - Quartas: 8º (Ida) × 5º (Volta) e 7º (Ida) × 6º (Volta)
 * - Semifinais: Venc. 6º/7º (Ida) × 3º (Volta) e Venc. 5º/8º (Ida) × 4º (Volta)
 * - Final (Ida e Volta): pior campanha manda a Ida, melhor campanha decide a Volta em casa
 * - Playout de Rebaixamento (Ida e Volta): 17º (Ida) × 16º (Volta)
 */
function syncItalianSerieBPlayoffBracket(
  sbFixtures: Fixture[],
  sbStandings?: Standing[]
): Fixture[] {
  const hasPlayoff = sbFixtures.some((f) => f.id === 'ita_serie_b_playoff_qf1_ida');
  if (!hasPlayoff) return sbFixtures;

  let list = [...sbFixtures];
  const getFix = (id: string) => list.find((f) => f.id === id);

  const regularGames = list.filter((f) => isStandingsFixture(f));
  const allRegularPlayed = regularGames.length > 0 && regularGames.every((f) => f.played);

  if (allRegularPlayed && sbStandings && sbStandings.length >= 17) {
    const ordered = [...sbStandings].sort(
      (a, b) =>
        b.points - a.points ||
        b.won - a.won ||
        b.goalDifference - a.goalDifference ||
        b.goalsFor - a.goalsFor
    );
    const seedRank = new Map<string, number>();
    ordered.forEach((st, idx) => seedRank.set(st.teamId, idx));

    const team3 = ordered[2]?.teamId;
    const team4 = ordered[3]?.teamId;
    const team5 = ordered[4]?.teamId;
    const team6 = ordered[5]?.teamId;
    const team7 = ordered[6]?.teamId;
    const team8 = ordered[7]?.teamId;
    const team16 = ordered[15]?.teamId;
    const team17 = ordered[16]?.teamId;

    // Playout de Rebaixamento (16º × 17º em Ida e Volta; 16º decide a Volta em casa)
    list = assignTwoLeggedSlots(
      list,
      'ita_serie_b_playoff_playout_ida',
      'ita_serie_b_playoff_playout_volta',
      team17,
      team16
    );

    // Regra oficial dos 15 pontos: se o 3º abrir > 14 pts (>= 15 pts) sobre o 4º, não há playoffs de acesso
    const gap3vs4 = (ordered[2]?.points ?? 0) - (ordered[3]?.points ?? 0);
    if (gap3vs4 < 15) {
      // Quartas 1: 8º (Ida) × 5º (Volta)
      list = assignTwoLeggedSlots(
        list,
        'ita_serie_b_playoff_qf1_ida',
        'ita_serie_b_playoff_qf1_volta',
        team8,
        team5
      );
      // Quartas 2: 7º (Ida) × 6º (Volta)
      list = assignTwoLeggedSlots(
        list,
        'ita_serie_b_playoff_qf2_ida',
        'ita_serie_b_playoff_qf2_volta',
        team7,
        team6
      );

      const qf1Winner = resolveTieWinner(
        getFix('ita_serie_b_playoff_qf1_ida'),
        getFix('ita_serie_b_playoff_qf1_volta')
      );
      const qf2Winner = resolveTieWinner(
        getFix('ita_serie_b_playoff_qf2_ida'),
        getFix('ita_serie_b_playoff_qf2_volta')
      );

      // Semifinal 1: Vencedor 6º/7º (Ida) × 3º (Volta)
      list = assignTwoLeggedSlots(
        list,
        'ita_serie_b_playoff_sf1_ida',
        'ita_serie_b_playoff_sf1_volta',
        qf2Winner,
        team3
      );
      // Semifinal 2: Vencedor 5º/8º (Ida) × 4º (Volta)
      list = assignTwoLeggedSlots(
        list,
        'ita_serie_b_playoff_sf2_ida',
        'ita_serie_b_playoff_sf2_volta',
        qf1Winner,
        team4
      );

      const sf1Winner = resolveTieWinner(
        getFix('ita_serie_b_playoff_sf1_ida'),
        getFix('ita_serie_b_playoff_sf1_volta')
      );
      const sf2Winner = resolveTieWinner(
        getFix('ita_serie_b_playoff_sf2_ida'),
        getFix('ita_serie_b_playoff_sf2_volta')
      );

      if (sf1Winner && sf2Winner) {
        const rank1 = seedRank.get(sf1Winner) ?? 99;
        const rank2 = seedRank.get(sf2Winner) ?? 99;
        const higherSeed = rank1 <= rank2 ? sf1Winner : sf2Winner;
        const lowerSeed = rank1 <= rank2 ? sf2Winner : sf1Winner;
        list = assignTwoLeggedSlots(
          list,
          'ita_serie_b_playoff_final_ida',
          'ita_serie_b_playoff_final_volta',
          lowerSeed,
          higherSeed
        );
      } else if (sf1Winner || sf2Winner) {
        const known = sf1Winner || sf2Winner;
        const knownRank = known ? seedRank.get(known) ?? 99 : 99;
        if (knownRank === 2) {
          list = assignTwoLeggedSlots(
            list,
            'ita_serie_b_playoff_final_ida',
            'ita_serie_b_playoff_final_volta',
            undefined,
            known
          );
        } else if (knownRank === 7) {
          list = assignTwoLeggedSlots(
            list,
            'ita_serie_b_playoff_final_ida',
            'ita_serie_b_playoff_final_volta',
            known,
            undefined
          );
        }
      }
    }
  }

  return list;
}

/**
 * Sincroniza o Playoff de Acesso do Brasileirão Série C (24 clubes · 46 rodadas):
 * - 1º ao 3º colocados sobem direto à Série B
 * - 4º colocado vs 7º colocado (Semifinal 1 em Ida e Volta - 4º decide em casa)
 * - 5º colocado vs 6º colocado (Semifinal 2 em Ida e Volta - 5º decide em casa)
 * - Vencedor Semi 1 vs Vencedor Semi 2 (Final em Jogo Único, mando da melhor campanha)
 * - Campeão do Playoff garante a 4ª vaga de acesso à Série B!
 */
function syncSerieCPlayoffBracket(
  fixtures: Fixture[],
  standings?: Standing[]
): Fixture[] {
  const hasPlayoffs = fixtures.some((f) => f.id === 'serie_c_playoff_semi1_ida');
  if (!hasPlayoffs) return fixtures;

  let list = [...fixtures];
  const getFix = (id: string) => list.find((f) => f.id === id);

  const regularGames = list.filter((f) => isStandingsFixture(f));
  const regularDone = regularGames.length > 0 && regularGames.every((f) => f.played);

  if (regularDone && standings && standings.length >= 7) {
    const ordered = [...standings].sort(
      (a, b) =>
        b.points - a.points ||
        b.won - a.won ||
        b.goalDifference - a.goalDifference ||
        b.goalsFor - a.goalsFor
    );
    const rankIndex = new Map<string, number>();
    ordered.forEach((s, idx) => rankIndex.set(s.teamId, idx));

    const team4 = ordered[3]?.teamId;
    const team5 = ordered[4]?.teamId;
    const team6 = ordered[5]?.teamId;
    const team7 = ordered[6]?.teamId;

    // Semifinal 1: 4º vs 7º (7º manda a Ida, 4º decide a Volta em casa)
    list = assignTwoLeggedSlots(
      list,
      'serie_c_playoff_semi1_ida',
      'serie_c_playoff_semi1_volta',
      team7,
      team4
    );

    // Semifinal 2: 5º vs 6º (6º manda a Ida, 5º decide a Volta em casa)
    list = assignTwoLeggedSlots(
      list,
      'serie_c_playoff_semi2_ida',
      'serie_c_playoff_semi2_volta',
      team6,
      team5
    );

    const semi1Winner = resolveTieWinner(
      getFix('serie_c_playoff_semi1_ida'),
      getFix('serie_c_playoff_semi1_volta')
    );
    const semi2Winner = resolveTieWinner(
      getFix('serie_c_playoff_semi2_ida'),
      getFix('serie_c_playoff_semi2_volta')
    );

    if (semi1Winner || semi2Winner) {
      let finalHome = semi1Winner || undefined;
      let finalAway = semi2Winner || undefined;
      if (semi1Winner && semi2Winner) {
        const r1 = rankIndex.get(semi1Winner) ?? 99;
        const r2 = rankIndex.get(semi2Winner) ?? 99;
        if (r2 < r1) {
          finalHome = semi2Winner;
          finalAway = semi1Winner;
        }
      }
      list = assignSingleLegSlots(
        list,
        'serie_c_playoff_final',
        finalHome,
        finalAway
      );
    }
  }

  return list;
}

/**
 * Resolve os 4 clubes promovidos da Série C para a Série B:
 * - 1º, 2º e 3º colocados da fase regular (acesso direto)
 * - Campeão do Playoff de Acesso (4º ao 7º) na 4ª vaga (fallback: 4º colocado)
 */
export function resolveSerieCPromotedIds(
  standingsC?: Standing[],
  fixturesC?: Fixture[]
): string[] {
  const ordered = [...(standingsC || [])].sort(
    (a, b) =>
      b.points - a.points ||
      b.won - a.won ||
      b.goalDifference - a.goalDifference ||
      b.goalsFor - a.goalsFor
  );
  const direct = ordered.slice(0, 3).map((s) => s.teamId);
  const finalFix = (fixturesC || []).find((f) => f.id === 'serie_c_playoff_final');
  const playoffWinner = resolveTieWinner(undefined, finalFix);
  const fourthSpot =
    playoffWinner && !direct.includes(playoffWinner)
      ? playoffWinner
      : ordered[3]?.teamId;
  return fourthSpot ? [...direct, fourthSpot] : direct;
}

/**
 * Brasileirão Série B (20 clubes · 38 rodadas):
 * - 1º e 2º colocados sobem direto à Série A
 * - 3º x 6º (Chave 1 em Ida e Volta — 6º manda a Ida, 3º decide a Volta em casa)
 * - 4º x 5º (Chave 2 em Ida e Volta — 5º manda a Ida, 4º decide a Volta em casa)
 * - Os 2 vencedores sobem à Série A! Os 4 últimos (17º–20º) são rebaixados à Série C.
 */
function syncSerieBPlayoffBracket(
  fixtures: Fixture[],
  standings?: Standing[]
): Fixture[] {
  const hasPlayoffs = fixtures.some((f) => f.id === 'serie_b_playoff_1_ida');
  if (!hasPlayoffs) return fixtures;

  let list = fixtures;
  const regularGames = list.filter((f) => isStandingsFixture(f));
  const regularDone = regularGames.length > 0 && regularGames.every((f) => f.played);

  if (regularDone && standings && standings.length >= 6) {
    const ordered = [...standings].sort(
      (a, b) =>
        b.points - a.points ||
        b.won - a.won ||
        b.goalDifference - a.goalDifference ||
        b.goalsFor - a.goalsFor
    );

    const team3 = ordered[2]?.teamId;
    const team4 = ordered[3]?.teamId;
    const team5 = ordered[4]?.teamId;
    const team6 = ordered[5]?.teamId;

    // Chave 1: 3º vs 6º (6º manda a Ida, 3º decide a Volta em casa)
    list = assignTwoLeggedSlots(
      list,
      'serie_b_playoff_1_ida',
      'serie_b_playoff_1_volta',
      team6,
      team3
    );

    // Chave 2: 4º vs 5º (5º manda a Ida, 4º decide a Volta em casa)
    list = assignTwoLeggedSlots(
      list,
      'serie_b_playoff_2_ida',
      'serie_b_playoff_2_volta',
      team5,
      team4
    );
  }

  return list;
}

/**
 * Resolve os 4 clubes promovidos da Série B para a Série A:
 * - 1º e 2º colocados da fase regular (acesso direto)
 * - Vencedor do Playoff 3º x 6º (Ida e Volta; fallback: 3º colocado)
 * - Vencedor do Playoff 4º x 5º (Ida e Volta; fallback: 4º colocado)
 */
export function resolveSerieBPromotedIds(
  standingsB?: Standing[],
  fixturesB?: Fixture[]
): string[] {
  const ordered = [...(standingsB || [])].sort(
    (a, b) =>
      b.points - a.points ||
      b.won - a.won ||
      b.goalDifference - a.goalDifference ||
      b.goalsFor - a.goalsFor
  );
  const direct = ordered.slice(0, 2).map((s) => s.teamId);
  const getFix = (id: string) => (fixturesB || []).find((f) => f.id === id);

  const winner1 = resolveTieWinner(
    getFix('serie_b_playoff_1_ida'),
    getFix('serie_b_playoff_1_volta')
  );
  const winner2 = resolveTieWinner(
    getFix('serie_b_playoff_2_ida'),
    getFix('serie_b_playoff_2_volta')
  );

  const promoted = [...direct];
  const pushUnique = (id?: string | null) => {
    if (id && id !== 'tbd' && !id.startsWith('TBD') && !promoted.includes(id)) {
      promoted.push(id);
    }
  };

  pushUnique(winner1 || ordered[2]?.teamId);
  pushUnique(winner2 || ordered[3]?.teamId);

  for (const st of ordered) {
    if (promoted.length >= 4) break;
    pushUnique(st.teamId);
  }

  return promoted.slice(0, 4);
}

/**
 * Updates unplayed knockout fixtures in Copa do Brasil (9 phases), Libertadores (32 clubs),
 * Sul-Americana (32 clubs), Brasileirão Série B (playoff 3º-6º), Série C (playoff 4º-7º), Série D (96 clubs -> 64 knockout), and 27 Estaduais!
 */
export function syncDynamicKnockoutBrackets(state: {
  clubs?: Club[];
  currentDate?: string;
  fixturesCopaBrasil: Fixture[];
  fixturesLibertadores: Fixture[];
  fixturesSulamericana: Fixture[];
  fixturesEstadual: Fixture[];
  fixturesCopaNordeste?: Fixture[];
  fixturesCopaVerde?: Fixture[];
  fixturesB?: Fixture[];
  fixturesC?: Fixture[];
  fixturesD?: Fixture[];
  fixturesIntercontinental?: Fixture[];
  fixturesChampionsLeague?: Fixture[];
  fixturesEuropaLeague?: Fixture[];
  fixturesConferenceLeague?: Fixture[];
  fixturesCopaInternacional?: Fixture[];
  fixturesConcacafChampions?: Fixture[];
  fixturesAfcChampions?: Fixture[];
  fixturesAfcChampionsTwo?: Fixture[];
  fixturesCafChampions?: Fixture[];
  fixturesCafConfederation?: Fixture[];
  fixturesOfcChampions?: Fixture[];
  fixturesLeaguesCup?: Fixture[];
  fixturesSuperMundial?: Fixture[];
  fixturesEngCommunityShield?: Fixture[];
  fixturesEngEflCup?: Fixture[];
  fixturesEngFaCup?: Fixture[];
  fixturesSouthAmerica?: Partial<Record<SouthAmericanLeagueId, Fixture[]>>;
  fixturesEurope?: Partial<Record<EuropeanLeagueId, Fixture[]>>;
  fixturesEuropeanCups?: Partial<Record<EuropeanCupId, Fixture[]>>;
  fixturesSouthAmericanCups?: Partial<Record<SouthAmericanCupId, Fixture[]>>;
  fixturesWorldLeagues?: Partial<Record<WorldLeagueId, Fixture[]>>;
  fixturesWorldCups?: Partial<Record<WorldCupId, Fixture[]>>;
  standingsLibertadores: Standing[];
  standingsSulamericana: Standing[];
  standingsEstadual: Standing[];
  standingsCopaNordeste?: Standing[];
  standingsCopaVerde?: Standing[];
  standingsB?: Standing[];
  standingsC?: Standing[];
  standingsD?: Standing[];
  standingsChampionsLeague?: Standing[];
  standingsEuropaLeague?: Standing[];
  standingsConferenceLeague?: Standing[];
  standingsCopaInternacional?: Standing[];
  standingsAfcChampions?: Standing[];
  standingsAfcChampionsTwo?: Standing[];
  standingsCafChampions?: Standing[];
  standingsCafConfederation?: Standing[];
  standingsOfcChampions?: Standing[];
  standingsLeaguesCup?: Standing[];
  standingsSuperMundial?: Standing[];
  standingsSouthAmerica?: Partial<Record<SouthAmericanLeagueId, Standing[]>>;
  standingsEurope?: Partial<Record<EuropeanLeagueId, Standing[]>>;
  standingsWorldLeagues?: Partial<Record<WorldLeagueId, Standing[]>>;
}, options?: {
  touchedCompetitions?: Set<CompetitionType>;
  clubsMapWithGuests?: Map<string, Club>;
}) {
  const touched = options?.touchedCompetitions;
  const shouldSync = (...comps: CompetitionType[]): boolean =>
    !touched || comps.some((c) => touched.has(c));
  let touchedAnyEuCup = !touched;
  let touchedAnySaCup = !touched;
  let touchedAnyWlCup = !touched;
  if (touched) {
    touched.forEach((comp) => {
      if (!touchedAnyEuCup && isEuropeanCup(comp)) touchedAnyEuCup = true;
      if (!touchedAnySaCup && isSouthAmericanCup(comp)) touchedAnySaCup = true;
      if (!touchedAnyWlCup && isWorldCup(comp)) touchedAnyWlCup = true;
    });
  }

  const getFix = (list: Fixture[], id: string) => list.find((f) => f.id === id);

  // 1. Copa do Brasil (9 fases oficiais: 1ª -> 2ª -> 3ª -> 4ª -> 5ª -> Oitavas -> Quartas -> Semifinal -> Final Única)
  let cdb = shouldSync('copa_brasil') ? [...state.fixturesCopaBrasil] : state.fixturesCopaBrasil;
  const has2026Phases = shouldSync('copa_brasil') && cdb.some((f) => f.id === 'cdb_f1_m0');

  if (has2026Phases) {
    // 1ª Fase (20 jogos em 2027+ [40 clubes] / 14 em 2026 [28 clubes]) -> 2ª Fase (m0..m{f1Count-1} awayTeamId)
    const f1Count = cdb.filter((f) => f.id.startsWith('cdb_f1_m')).length;
    for (let i = 0; i < f1Count; i++) {
      const w = resolveTieWinner(undefined, getFix(cdb, `cdb_f1_m${i}`));
      if (w) {
        cdb = assignSingleLegSlots(cdb, `cdb_f2_m${i}`, undefined, w);
      }
    }

    // 2ª Fase (40 jogos em 2027+ [60+20=80] / 44 em 2026 [74+14=88]) -> 3ª Fase (24 jogos [8 seeds em 2027+, 4 seeds em 2026])
    const f2Count = cdb.filter((f) => f.id.startsWith('cdb_f2_m')).length;
    const f3Count = cdb.filter((f) => f.id.startsWith('cdb_f3_m')).length;
    const f3SeedCount = Math.max(0, f3Count * 2 - f2Count); // 8 em 2027+ (48-40), 4 em 2026 (48-44)
    const f3PairCount = Math.max(0, f3Count - f3SeedCount); // 16 em 2027+, 20 em 2026
    for (let i = 0; i < f3SeedCount; i++) {
      const w = resolveTieWinner(undefined, getFix(cdb, `cdb_f2_m${i}`));
      if (w) {
        cdb = assignSingleLegSlots(cdb, `cdb_f3_m${i}`, undefined, w);
      }
    }
    for (let k = 0; k < f3PairCount; k++) {
      const wHome = resolveTieWinner(undefined, getFix(cdb, `cdb_f2_m${f3SeedCount + k * 2}`));
      const wAway = resolveTieWinner(undefined, getFix(cdb, `cdb_f2_m${f3SeedCount + k * 2 + 1}`));
      cdb = assignSingleLegSlots(cdb, `cdb_f3_m${f3SeedCount + k}`, wHome, wAway);
    }

    // 3ª Fase (24 jogos -> 24 classificados) -> 4ª Fase (12 jogos -> 12 classificados); mantém suporte legado a saves antigos com Play-in
    const hasPlayin = cdb.some((f) => f.id === 'cdb_f4_playin');
    if (hasPlayin && f3Count === 25) {
      const f3Winners: string[] = [];
      for (let i = 0; i < 25; i++) {
        const w = resolveTieWinner(undefined, getFix(cdb, `cdb_f3_m${i}`));
        if (w) f3Winners.push(w);
      }
      if (f3Winners.length === 25) {
        const clubMap = new Map<string, Club>((state.clubs || []).map((c) => [c.id, c]));
        const divRank: Record<string, number> = { A: 1, B: 2, C: 3, D: 4, EST: 5 };
        const rankedWinners = [...f3Winners].sort((aId, bId) => {
          const a = clubMap.get(aId);
          const b = clubMap.get(bId);
          const dDiff =
            (divRank[a?.division || 'EST'] || 5) - (divRank[b?.division || 'EST'] || 5);
          if (dDiff !== 0) return dDiff;
          const rDiff = (b?.reputation || 1) - (a?.reputation || 1);
          if (rDiff !== 0) return rDiff;
          const cDiff = (b?.stadium?.capacity || 0) - (a?.stadium?.capacity || 0);
          if (cDiff !== 0) return cDiff;
          return aId.localeCompare(bId);
        });
        // Os 2 piores colocados no RNC disputam o Play-in em jogo único para definir o 24º integrante
        const playinHome = rankedWinners[24];
        const playinAway = rankedWinners[23];
        const playinFix = getFix(cdb, 'cdb_f4_playin');
        if (playinFix && !playinFix.played && playinFix.homeTeamId === 'tbd') {
          cdb = assignSingleLegSlots(cdb, 'cdb_f4_playin', playinHome, playinAway);
        }
        // Os 23 melhores no RNC avançam direto aos 12 confrontos da 4ª Fase (cdb_f4_m0 aguarda vencedor do Play-in)
        const f4m0 = getFix(cdb, 'cdb_f4_m0');
        if (f4m0 && !f4m0.played && f4m0.homeTeamId === 'tbd') {
          cdb = assignSingleLegSlots(cdb, 'cdb_f4_m0', rankedWinners[0], undefined);
        }
        for (let i = 1; i < 12; i++) {
          const f4m = getFix(cdb, `cdb_f4_m${i}`);
          if (f4m && !f4m.played && f4m.homeTeamId === 'tbd' && f4m.awayTeamId === 'tbd') {
            cdb = assignSingleLegSlots(cdb, `cdb_f4_m${i}`, rankedWinners[23 - i], rankedWinners[i]);
          }
        }
      }
      const playinWinner = resolveTieWinner(undefined, getFix(cdb, 'cdb_f4_playin'));
      if (playinWinner) {
        cdb = assignSingleLegSlots(cdb, 'cdb_f4_m0', undefined, playinWinner);
      }
    } else {
      // Formato 2026 (24 jogos na 3ª Fase -> 12 jogos na 4ª Fase)
      for (let i = 0; i < 12; i++) {
        const wHome = resolveTieWinner(undefined, getFix(cdb, `cdb_f3_m${i * 2}`));
        const wAway = resolveTieWinner(undefined, getFix(cdb, `cdb_f3_m${i * 2 + 1}`));
        cdb = assignSingleLegSlots(cdb, `cdb_f4_m${i}`, wHome, wAway);
      }
    }

    // 4ª Fase (12) -> 5ª Fase (m0..m11, opposing the 12 seeded Série A clubs; m12..m15 already pit the other 8 Série A clubs)
    for (let i = 0; i < 12; i++) {
      const w = resolveTieWinner(undefined, getFix(cdb, `cdb_f4_m${i}`));
      if (w) {
        cdb = assignTwoLeggedSlots(cdb, `cdb_f5_m${i}_ida`, `cdb_f5_m${i}_volta`, w, undefined);
      }
    }

    // 5ª Fase (16) -> Oitavas de Final (8)
    for (let i = 0; i < 8; i++) {
      const w1 = resolveTieWinner(
        getFix(cdb, `cdb_f5_m${i * 2}_ida`),
        getFix(cdb, `cdb_f5_m${i * 2}_volta`)
      );
      const w2 = resolveTieWinner(
        getFix(cdb, `cdb_f5_m${i * 2 + 1}_ida`),
        getFix(cdb, `cdb_f5_m${i * 2 + 1}_volta`)
      );
      cdb = assignTwoLeggedSlots(cdb, `cdb_oitavas_m${i}_ida`, `cdb_oitavas_m${i}_volta`, w1, w2);
    }
  }

  // Oitavas (m0..m7) -> Quartas (m0..m3)
  for (let q = 0; q < 4; q++) {
    const w1 = resolveTieWinner(
      getFix(cdb, `cdb_oitavas_m${q * 2}_ida`),
      getFix(cdb, `cdb_oitavas_m${q * 2}_volta`)
    );
    const w2 = resolveTieWinner(
      getFix(cdb, `cdb_oitavas_m${q * 2 + 1}_ida`),
      getFix(cdb, `cdb_oitavas_m${q * 2 + 1}_volta`)
    );
    cdb = assignTwoLeggedSlots(cdb, `cdb_quartas_m${q}_ida`, `cdb_quartas_m${q}_volta`, w1, w2);
  }

  // Quartas (m0..m3) -> Semifinal (m0..m1)
  for (let s = 0; s < 2; s++) {
    const w1 = resolveTieWinner(
      getFix(cdb, `cdb_quartas_m${s * 2}_ida`),
      getFix(cdb, `cdb_quartas_m${s * 2}_volta`)
    );
    const w2 = resolveTieWinner(
      getFix(cdb, `cdb_quartas_m${s * 2 + 1}_ida`),
      getFix(cdb, `cdb_quartas_m${s * 2 + 1}_volta`)
    );
    cdb = assignTwoLeggedSlots(cdb, `cdb_semi_m${s}_ida`, `cdb_semi_m${s}_volta`, w1, w2);
  }

  // Semifinal -> Grande Final (Jogo Único 2026 + fallback legacy two-legged)
  if (shouldSync('copa_brasil')) {
    const cdbFin1 = resolveTieWinner(getFix(cdb, 'cdb_semi_m0_ida'), getFix(cdb, 'cdb_semi_m0_volta'));
    const cdbFin2 = resolveTieWinner(getFix(cdb, 'cdb_semi_m1_ida'), getFix(cdb, 'cdb_semi_m1_volta'));
    cdb = assignSingleLegSlots(cdb, 'cdb_final_unica', cdbFin1, cdbFin2);
    cdb = assignTwoLeggedSlots(cdb, 'cdb_final_ida', 'cdb_final_volta', cdbFin1, cdbFin2);
  }

  // 2. Libertadores (Pré-Libertadores 1ª/2ª/3ª Fase -> 8 Grupos -> Oitavas Pote 1 x Pote 2 -> Quartas -> Semifinal -> Final Única)
  const libSync = shouldSync('libertadores', 'sulamericana')
    ? syncLibertadoresPreliminaryAndBracket(
        state.fixturesLibertadores,
        state.standingsLibertadores,
        state.clubs
      )
    : { fixtures: state.fixturesLibertadores, standings: state.standingsLibertadores };
  const lib = libSync.fixtures;
  const libStandingsSynced = libSync.standings;

  // 3. Sul-Americana (1ª Fase Nacional -> 8 Grupos com 4 eliminados da Pré-Lib -> Playoffs olímpicos -> Oitavas sorteadas Pote 1 x Pote 2 -> Final Única)
  const sulaSync = shouldSync('libertadores', 'sulamericana')
    ? syncSulamericanaWithPlayoffsBracket(
        state.fixturesSulamericana,
        state.standingsSulamericana,
        lib,
        libStandingsSynced,
        state.clubs
      )
    : { fixtures: state.fixturesSulamericana, standings: state.standingsSulamericana };
  const sula = sulaSync.fixtures;
  const sulaStandingsSynced = sulaSync.standings;

  // 4. Brasileirão Série D 2027 (16 grupos A01–A16 -> Top 4 = 64 clubes -> 2ª Fase cruzamento olímpico ->
  //    3ª Fase -> Oitavas -> Quartas re-ranqueadas 1ºx8º..4ºx5º -> Semis re-ranqueadas 1ºx4º & 2ºx3º -> Final)
  let serieD = shouldSync('serie_d') ? [...(state.fixturesD || [])] : (state.fixturesD || []);
  const standingsD = state.standingsD || [];
  const hasSerieDKnockout = shouldSync('serie_d') && serieD.some((f) => f.id === 'sd_f2_m0_ida');
  if (hasSerieDKnockout) {
    const sdGroupGames = serieD.filter((f) => isStandingsFixture(f));
    const allSdGroupPlayed = sdGroupGames.length > 0 && sdGroupGames.every((f) => f.played);

    if (allSdGroupPlayed) {
      for (let p = 0; p < 8; p++) {
        const g1Name = `Grupo A${String(p * 2 + 1).padStart(2, '0')}`;
        const g2Name = `Grupo A${String(p * 2 + 2).padStart(2, '0')}`;
        const g1 = standingsD.filter((s) => s.group === g1Name);
        const g2 = standingsD.filter((s) => s.group === g2Name);

        // Cruzamento olímpico regionalizado entre grupos vizinhos (melhor colocado decide a volta em casa)
        serieD = assignTwoLeggedSlots(
          serieD,
          `sd_f2_m${p * 4 + 0}_ida`,
          `sd_f2_m${p * 4 + 0}_volta`,
          g2[3]?.teamId,
          g1[0]?.teamId
        );
        serieD = assignTwoLeggedSlots(
          serieD,
          `sd_f2_m${p * 4 + 1}_ida`,
          `sd_f2_m${p * 4 + 1}_volta`,
          g1[2]?.teamId,
          g2[1]?.teamId
        );
        serieD = assignTwoLeggedSlots(
          serieD,
          `sd_f2_m${p * 4 + 2}_ida`,
          `sd_f2_m${p * 4 + 2}_volta`,
          g1[3]?.teamId,
          g2[0]?.teamId
        );
        serieD = assignTwoLeggedSlots(
          serieD,
          `sd_f2_m${p * 4 + 3}_ida`,
          `sd_f2_m${p * 4 + 3}_volta`,
          g2[2]?.teamId,
          g1[1]?.teamId
        );
      }
    }

    const campaignMap = computeSerieDOverallCampaignMap(serieD, standingsD);
    const orderPairByCampaign = (
      t1?: string | null,
      t2?: string | null
    ): [string | null | undefined, string | null | undefined] => {
      if (!t1 || !t2) return [t1, t2];
      // Better campaign plays the 2nd leg (volta) at home -> placed as 2nd parameter (idaAwayId)
      return compareSerieDCampaign(t1, t2, campaignMap) <= 0 ? [t2, t1] : [t1, t2];
    };

    // 2ª Fase (32) -> 3ª Fase / 16-avos (16 confrontos em chave pré-definida; melhor campanha decide em casa)
    for (let i = 0; i < 16; i++) {
      const w1 = resolveTieWinner(
        getFix(serieD, `sd_f2_m${i * 2}_ida`),
        getFix(serieD, `sd_f2_m${i * 2}_volta`)
      );
      const w2 = resolveTieWinner(
        getFix(serieD, `sd_f2_m${i * 2 + 1}_ida`),
        getFix(serieD, `sd_f2_m${i * 2 + 1}_volta`)
      );
      const [idaHome, voltaHome] = orderPairByCampaign(w1, w2);
      serieD = assignTwoLeggedSlots(serieD, `sd_f3_m${i}_ida`, `sd_f3_m${i}_volta`, idaHome, voltaHome);
    }

    // 3ª Fase (16) -> 4ª Fase / Oitavas de Final (8 confrontos em chave pré-definida)
    for (let i = 0; i < 8; i++) {
      const w1 = resolveTieWinner(
        getFix(serieD, `sd_f3_m${i * 2}_ida`),
        getFix(serieD, `sd_f3_m${i * 2}_volta`)
      );
      const w2 = resolveTieWinner(
        getFix(serieD, `sd_f3_m${i * 2 + 1}_ida`),
        getFix(serieD, `sd_f3_m${i * 2 + 1}_volta`)
      );
      const [idaHome, voltaHome] = orderPairByCampaign(w1, w2);
      serieD = assignTwoLeggedSlots(
        serieD,
        `sd_oitavas_m${i}_ida`,
        `sd_oitavas_m${i}_volta`,
        idaHome,
        voltaHome
      );
    }

    // 4ª Fase / Oitavas (8) -> 5ª Fase / Quartas de Final (Valendo Acesso):
    // Regra oficial CBF: re-ranqueamento geral (1ª+2ª+3ª+4ª fases) -> 1ºx8º, 2ºx7º, 3ºx6º, 4ºx5º!
    const oitavasWinners: string[] = [];
    for (let i = 0; i < 8; i++) {
      const w = resolveTieWinner(
        getFix(serieD, `sd_oitavas_m${i}_ida`),
        getFix(serieD, `sd_oitavas_m${i}_volta`)
      );
      if (w && w !== 'tbd') oitavasWinners.push(w);
    }
    if (oitavasWinners.length === 8) {
      const ranked8 = [...oitavasWinners].sort((a, b) => compareSerieDCampaign(a, b, campaignMap));
      const qfPairs: Array<[string, string]> = [
        [ranked8[7], ranked8[0]], // 8º (ida) x 1º (volta)
        [ranked8[6], ranked8[1]], // 7º (ida) x 2º (volta)
        [ranked8[5], ranked8[2]], // 6º (ida) x 3º (volta)
        [ranked8[4], ranked8[3]], // 5º (ida) x 4º (volta)
      ];
      qfPairs.forEach(([idaHome, voltaHome], i) => {
        serieD = assignTwoLeggedSlots(
          serieD,
          `sd_quartas_m${i}_ida`,
          `sd_quartas_m${i}_volta`,
          idaHome,
          voltaHome
        );
      });
    }

    // 5ª Fase / Quartas (4) -> Semifinais (4 clubes promovidos à Série C):
    // Regra oficial CBF: novo re-ranqueamento geral acumulado -> 1ºx4º e 2ºx3º!
    const quartasWinners: string[] = [];
    for (let i = 0; i < 4; i++) {
      const w = resolveTieWinner(
        getFix(serieD, `sd_quartas_m${i}_ida`),
        getFix(serieD, `sd_quartas_m${i}_volta`)
      );
      if (w && w !== 'tbd') quartasWinners.push(w);
    }
    if (quartasWinners.length === 4) {
      const ranked4 = [...quartasWinners].sort((a, b) => compareSerieDCampaign(a, b, campaignMap));
      serieD = assignTwoLeggedSlots(serieD, 'sd_semi_m0_ida', 'sd_semi_m0_volta', ranked4[3], ranked4[0]);
      serieD = assignTwoLeggedSlots(serieD, 'sd_semi_m1_ida', 'sd_semi_m1_volta', ranked4[2], ranked4[1]);
    }

    // Semifinal (2) -> Grande Final da Série D (melhor campanha geral decide a volta em casa!)
    const sdFin1 = resolveTieWinner(getFix(serieD, 'sd_semi_m0_ida'), getFix(serieD, 'sd_semi_m0_volta'));
    const sdFin2 = resolveTieWinner(getFix(serieD, 'sd_semi_m1_ida'), getFix(serieD, 'sd_semi_m1_volta'));
    const [finalIdaHome, finalVoltaHome] = orderPairByCampaign(sdFin1, sdFin2);
    serieD = assignTwoLeggedSlots(serieD, 'sd_final_ida', 'sd_final_volta', finalIdaHome, finalVoltaHome);
  }

  // 5. Campeonatos Estaduais 2026 (Todos os 27 Estados + formatos oficiais de mata-mata 1 ou 2 jogos + byes)
  let est = shouldSync('estadual') ? [...state.fixturesEstadual] : state.fixturesEstadual;
  const groupNameToKey: Record<string, string> = {
    ...ESTADUAL_TOURNAMENT_KEYS,
    'Copa do Nordeste': 'ne',
    'Copa Sul-Centro-Norte': 'scn',
  };

  const estGroups = shouldSync('estadual')
    ? (Array.from(
        new Set(state.standingsEstadual.map((s) => s.group).filter(Boolean))
      ) as string[])
    : [];

  estGroups.forEach((grp) => {
    const cfg = getEstadualConfigByName(grp);
    const key = cfg?.key || groupNameToKey[grp] || grp.slice(0, 4);
    const grpFixtures = est.filter(
      (f) => isStandingsFixture(f) && ((f.cupPhase || '').startsWith(grp) || f.groupName === grp)
    );
    const grpComplete = grpFixtures.length > 0 && grpFixtures.every((f) => f.played);
    if (!grpComplete) return;

    const ordered = state.standingsEstadual.filter((s) => s.group === grp);
    const seedIdx = new Map<string, number>();
    ordered.forEach((s, idx) => seedIdx.set(s.teamId, idx));

    const orderHigherFirst = (
      team1?: string | null,
      team2?: string | null
    ): [string | undefined, string | undefined] => {
      if (!team1 || !team2) return [team1 || undefined, team2 || undefined];
      const r1 = seedIdx.get(team1) ?? 99;
      const r2 = seedIdx.get(team2) ?? 99;
      return r1 <= r2 ? [team1, team2] : [team2, team1];
    };

    const assignEstStage = (
      stage: 'qf' | 'semi' | 'final',
      mIdx: number | null,
      legs: 0 | 1 | 2,
      higherSeedId?: string | null,
      lowerSeedId?: string | null
    ) => {
      if (legs === 0) return;
      const baseId =
        stage === 'final' ? `est_final_${key}` : `est_${stage}_${key}_m${mIdx}`;
      if (legs === 1) {
        // Jogo único: melhor campanha decide em casa (ou campo neutro na Final)
        est = assignSingleLegSlots(est, baseId, higherSeedId, lowerSeedId);
      } else {
        // Ida e volta: pior campanha manda a Ida; melhor campanha decide a Volta em casa!
        est = assignTwoLeggedSlots(
          est,
          `${baseId}_ida`,
          `${baseId}_volta`,
          lowerSeedId,
          higherSeedId
        );
      }
    };

    const getEstStageWinner = (
      stage: 'qf' | 'semi' | 'final',
      mIdx: number | null,
      legs: 0 | 1 | 2
    ): string | null => {
      if (legs === 0) return null;
      const baseId =
        stage === 'final' ? `est_final_${key}` : `est_${stage}_${key}_m${mIdx}`;
      if (legs === 1) {
        return resolveTieWinner(undefined, getFix(est, baseId));
      }
      return resolveTieWinner(getFix(est, `${baseId}_ida`), getFix(est, `${baseId}_volta`));
    };

    // Legacy save fallback (`est_semi1_${key}`)
    if (!cfg || est.some((f) => f.id === `est_semi1_${key}`)) {
      const semi1Id = `est_semi1_${key}`;
      const semi2Id = `est_semi2_${key}`;
      const finalId = `est_final_${key}`;
      if (ordered.length >= 4) {
        est = assignSingleLegSlots(est, semi1Id, ordered[0].teamId, ordered[3].teamId);
        est = assignSingleLegSlots(est, semi2Id, ordered[1].teamId, ordered[2].teamId);
        const semiW1 = resolveTieWinner(undefined, getFix(est, semi1Id));
        const semiW2 = resolveTieWinner(undefined, getFix(est, semi2Id));
        est = assignSingleLegSlots(est, finalId, semiW1, semiW2);
      }
      return;
    }

    const qfLegs = cfg.qfLegs;
    const sfLegs = cfg.sfLegs;
    const finLegs = cfg.finalLegs;

    if (cfg.knockoutModel === 'TOP8_OVERALL_QF' && ordered.length >= 8 && qfLegs > 0) {
      // m0: 1ºx8º, m1: 4ºx5º, m2: 2ºx7º, m3: 3ºx6º
      assignEstStage('qf', 0, qfLegs, ordered[0].teamId, ordered[7].teamId);
      assignEstStage('qf', 1, qfLegs, ordered[3].teamId, ordered[4].teamId);
      assignEstStage('qf', 2, qfLegs, ordered[1].teamId, ordered[6].teamId);
      assignEstStage('qf', 3, qfLegs, ordered[2].teamId, ordered[5].teamId);

      const w0 = getEstStageWinner('qf', 0, qfLegs);
      const w1 = getEstStageWinner('qf', 1, qfLegs);
      const w2 = getEstStageWinner('qf', 2, qfLegs);
      const w3 = getEstStageWinner('qf', 3, qfLegs);

      const [s0H, s0L] = orderHigherFirst(w0, w1);
      const [s1H, s1L] = orderHigherFirst(w2, w3);
      assignEstStage('semi', 0, sfLegs, s0H, s0L);
      assignEstStage('semi', 1, sfLegs, s1H, s1L);
    } else if (cfg.knockoutModel === 'TOP4_PER_GROUP_QF' && qfLegs > 0) {
      const gA = ordered.filter((s) => s.subGroup === 'Grupo A');
      const gB = ordered.filter((s) => s.subGroup === 'Grupo B');
      if (gA.length >= 4 && gB.length >= 4) {
        if (cfg.crossGroupQuarterfinals) {
          // RS / PR: 1ºA x 4ºB, 2ºB x 3ºA, 1ºB x 4ºA, 2ºA x 3ºB
          assignEstStage('qf', 0, qfLegs, gA[0].teamId, gB[3].teamId);
          assignEstStage('qf', 1, qfLegs, gB[1].teamId, gA[2].teamId);
          assignEstStage('qf', 2, qfLegs, gB[0].teamId, gA[3].teamId);
          assignEstStage('qf', 3, qfLegs, gA[1].teamId, gB[2].teamId);
        } else {
          // RJ / SC: 1ºA x 4ºA, 2ºA x 3ºA, 1ºB x 4ºB, 2ºB x 3ºB
          assignEstStage('qf', 0, qfLegs, gA[0].teamId, gA[3].teamId);
          assignEstStage('qf', 1, qfLegs, gA[1].teamId, gA[2].teamId);
          assignEstStage('qf', 2, qfLegs, gB[0].teamId, gB[3].teamId);
          assignEstStage('qf', 3, qfLegs, gB[1].teamId, gB[2].teamId);
        }

        const w0 = getEstStageWinner('qf', 0, qfLegs);
        const w1 = getEstStageWinner('qf', 1, qfLegs);
        const w2 = getEstStageWinner('qf', 2, qfLegs);
        const w3 = getEstStageWinner('qf', 3, qfLegs);

        const [s0H, s0L] = orderHigherFirst(w0, w1);
        const [s1H, s1L] = orderHigherFirst(w2, w3);
        assignEstStage('semi', 0, sfLegs, s0H, s0L);
        assignEstStage('semi', 1, sfLegs, s1H, s1L);
      }
    } else if (cfg.knockoutModel === 'THREE_GROUPS_BEST2_SF') {
      // Mineiro (MG): 3 líderes de grupo + melhor 2º colocado geral -> Semifinal
      const gA = ordered.filter((s) => s.subGroup === 'Grupo A');
      const gB = ordered.filter((s) => s.subGroup === 'Grupo B');
      const gC = ordered.filter((s) => s.subGroup === 'Grupo C');
      const leaders = [gA[0], gB[0], gC[0]].filter(Boolean);
      const runners = [gA[1], gB[1], gC[1]]
        .filter(Boolean)
        .sort(
          (a, b) =>
            b.points - a.points ||
            b.won - a.won ||
            b.goalDifference - a.goalDifference ||
            b.goalsFor - a.goalsFor
        );
      const qualifiers = [...leaders, ...(runners[0] ? [runners[0]] : [])].sort(
        (a, b) => (seedIdx.get(a.teamId) ?? 99) - (seedIdx.get(b.teamId) ?? 99)
      );
      if (qualifiers.length >= 4) {
        assignEstStage('semi', 0, sfLegs, qualifiers[0].teamId, qualifiers[3].teamId);
        assignEstStage('semi', 1, sfLegs, qualifiers[1].teamId, qualifiers[2].teamId);
      }
    } else if (cfg.knockoutModel === 'TOP2_BYE_3TO6_QF' && ordered.length >= 6 && qfLegs > 0) {
      // PE / MT / MS: 1º e 2º direto na Semifinal; m0 = 4ºx5º, m1 = 3ºx6º
      assignEstStage('qf', 0, qfLegs, ordered[3].teamId, ordered[4].teamId);
      assignEstStage('qf', 1, qfLegs, ordered[2].teamId, ordered[5].teamId);
      const w0 = getEstStageWinner('qf', 0, qfLegs);
      const w1 = getEstStageWinner('qf', 1, qfLegs);
      assignEstStage('semi', 0, sfLegs, ordered[0].teamId, w0);
      assignEstStage('semi', 1, sfLegs, ordered[1].teamId, w1);
    } else if (cfg.knockoutModel === 'TWO_GROUPS_TOP1_BYE_2TO3_QF' && qfLegs > 0) {
      const gA = ordered.filter((s) => s.subGroup === 'Grupo A');
      const gB = ordered.filter((s) => s.subGroup === 'Grupo B');
      if (gA.length >= 3 && gB.length >= 3) {
        if (cfg.key === 'sergipano') {
          // Sergipano (SE): Líderes A1 e B1 direto na Semifinal; Repescagem intra-grupo (2ºA x 3ºA, 2ºB x 3ºB);
          // Semifinais definidas pela classificação geral dos 4 classificados (1º x 4º e 2º x 3º)
          assignEstStage('qf', 0, qfLegs, gA[1].teamId, gA[2].teamId);
          assignEstStage('qf', 1, qfLegs, gB[1].teamId, gB[2].teamId);
          const w0 = getEstStageWinner('qf', 0, qfLegs);
          const w1 = getEstStageWinner('qf', 1, qfLegs);
          if (w0 && w1) {
            const ranked4 = [gA[0].teamId, gB[0].teamId, w0, w1].sort(
              (a, b) => (seedIdx.get(a) ?? 99) - (seedIdx.get(b) ?? 99)
            );
            assignEstStage('semi', 0, sfLegs, ranked4[0], ranked4[3]);
            assignEstStage('semi', 1, sfLegs, ranked4[1], ranked4[2]);
          }
        } else {
          // Padrão cruzado: Líderes A1 e B1 direto na Semifinal; m0 = 2ºB x 3ºA, m1 = 2ºA x 3ºB
          assignEstStage('qf', 0, qfLegs, gB[1].teamId, gA[2].teamId);
          assignEstStage('qf', 1, qfLegs, gA[1].teamId, gB[2].teamId);
          const w0 = getEstStageWinner('qf', 0, qfLegs);
          const w1 = getEstStageWinner('qf', 1, qfLegs);
          assignEstStage('semi', 0, sfLegs, gA[0].teamId, w0);
          assignEstStage('semi', 1, sfLegs, gB[0].teamId, w1);
        }
      }
    } else if (cfg.knockoutModel === 'TOP1_BYE_2TO7_QF' && ordered.length >= 7 && qfLegs > 0) {
      // SE: 1º geral direto na Semifinal; m0 = 4ºx5º, m1 = 2ºx7º, m2 = 3ºx6º
      assignEstStage('qf', 0, qfLegs, ordered[3].teamId, ordered[4].teamId);
      assignEstStage('qf', 1, qfLegs, ordered[1].teamId, ordered[6].teamId);
      assignEstStage('qf', 2, qfLegs, ordered[2].teamId, ordered[5].teamId);
      const w0 = getEstStageWinner('qf', 0, qfLegs);
      const w1 = getEstStageWinner('qf', 1, qfLegs);
      const w2 = getEstStageWinner('qf', 2, qfLegs);
      const [s1H, s1L] = orderHigherFirst(w1, w2);
      assignEstStage('semi', 0, sfLegs, ordered[0].teamId, w0);
      assignEstStage('semi', 1, sfLegs, s1H, s1L);
    } else if (ordered.length >= 4) {
      // TOP4_OVERALL_SF (BA, AL, MA, PB, PI, DF, TO, AC, RO, RR, AP)
      assignEstStage('semi', 0, sfLegs, ordered[0].teamId, ordered[3].teamId);
      assignEstStage('semi', 1, sfLegs, ordered[1].teamId, ordered[2].teamId);
    }

    // Semifinal -> Grande Final
    const semiW0 = getEstStageWinner('semi', 0, sfLegs);
    const semiW1 = getEstStageWinner('semi', 1, sfLegs);
    let [finH, finL] = orderHigherFirst(semiW0, semiW1);
    if (
      (cfg.key === 'cearense' ||
        cfg.key === 'paraibano' ||
        cfg.key === 'pernambucano' ||
        cfg.key === 'baiano') &&
      semiW0 &&
      semiW1
    ) {
      // Cearense (CE), Paraibano (PB), Pernambucano (PE) e Baiano (BA): melhor campanha geral acumulada manda a decisão
      const calcAccum = (teamId: string) => {
        const base = ordered.find((s) => s.teamId === teamId);
        let pts = base?.points ?? 0;
        let won = base?.won ?? 0;
        let gd = base?.goalDifference ?? 0;
        let gf = base?.goalsFor ?? 0;
        const koFixIds =
          cfg.key === 'cearense'
            ? ['est_semi_cearense_m0', 'est_semi_cearense_m1']
            : cfg.key === 'baiano'
            ? ['est_semi_baiano_m0', 'est_semi_baiano_m1']
            : cfg.key === 'paraibano'
            ? [
                'est_semi_paraibano_m0_ida',
                'est_semi_paraibano_m0_volta',
                'est_semi_paraibano_m1_ida',
                'est_semi_paraibano_m1_volta',
              ]
            : [
                'est_qf_pernambucano_m0_ida',
                'est_qf_pernambucano_m0_volta',
                'est_qf_pernambucano_m1_ida',
                'est_qf_pernambucano_m1_volta',
                'est_semi_pernambucano_m0_ida',
                'est_semi_pernambucano_m0_volta',
                'est_semi_pernambucano_m1_ida',
                'est_semi_pernambucano_m1_volta',
              ];
        for (const koId of koFixIds) {
          const ko = getFix(est, koId);
          if (ko?.played && (ko.homeTeamId === teamId || ko.awayTeamId === teamId)) {
            const isHome = ko.homeTeamId === teamId;
            const tGoals = (isHome ? ko.homeScore : ko.awayScore) ?? 0;
            const oGoals = (isHome ? ko.awayScore : ko.homeScore) ?? 0;
            gf += tGoals;
            gd += tGoals - oGoals;
            if (tGoals > oGoals) {
              pts += 3;
              won += 1;
            } else if (tGoals === oGoals) {
              pts += 1;
            }
          }
        }
        return { pts, won, gd, gf, seed: seedIdx.get(teamId) ?? 99 };
      };
      const a0 = calcAccum(semiW0);
      const a1 = calcAccum(semiW1);
      const cmp =
        a0.pts - a1.pts ||
        a0.won - a1.won ||
        a0.gd - a1.gd ||
        a0.gf - a1.gf ||
        a1.seed - a0.seed;
      [finH, finL] = cmp >= 0 ? [semiW0, semiW1] : [semiW1, semiW0];
    }
    assignEstStage('final', null, finLegs, finH, finL);

    // Gauchão (RS): Quadrangular da Queda (5º e 6º de cada grupo) + Taça Farroupilha (4 eliminados das Quartas)
    if (cfg.key === 'gaucho') {
      const gA = ordered.filter((s) => s.subGroup === 'Grupo A');
      const gB = ordered.filter((s) => s.subGroup === 'Grupo B');
      if (gA.length >= 6 && gB.length >= 6 && est.some((f) => f.id === 'est_releg_gaucho_r1_m0')) {
        const qTeams = [gA[4].teamId, gA[5].teamId, gB[4].teamId, gB[5].teamId];
        const qSchedule: Array<[number, number, number, number]> = [
          [0, 1, 2, 3],
          [0, 2, 3, 1],
          [0, 3, 1, 2],
          [1, 0, 3, 2],
          [2, 0, 1, 3],
          [3, 0, 2, 1],
        ];
        qSchedule.forEach(([h0, a0, h1, a1], rIdx) => {
          est = assignSingleLegSlots(est, `est_releg_gaucho_r${rIdx + 1}_m0`, qTeams[h0], qTeams[a0]);
          est = assignSingleLegSlots(est, `est_releg_gaucho_r${rIdx + 1}_m1`, qTeams[h1], qTeams[a1]);
        });
      }

      if (est.some((f) => f.id === 'est_farr_gaucho_semi_m0_ida')) {
        const qfLosers: string[] = [];
        for (let q = 0; q < 4; q++) {
          const qfFix = getFix(est, `est_qf_gaucho_m${q}`);
          const winner = resolveTieWinner(undefined, qfFix);
          if (qfFix && winner && qfFix.homeTeamId !== 'tbd' && qfFix.awayTeamId !== 'tbd') {
            const loser = qfFix.homeTeamId === winner ? qfFix.awayTeamId : qfFix.homeTeamId;
            if (loser && loser !== 'tbd' && !qfLosers.includes(loser)) {
              qfLosers.push(loser);
            }
          }
        }
        if (qfLosers.length === 4) {
          const seededLosers = [...qfLosers].sort(
            (a, b) => (seedIdx.get(a) ?? 99) - (seedIdx.get(b) ?? 99)
          );
          est = assignTwoLeggedSlots(
            est,
            'est_farr_gaucho_semi_m0_ida',
            'est_farr_gaucho_semi_m0_volta',
            seededLosers[3],
            seededLosers[0]
          );
          est = assignTwoLeggedSlots(
            est,
            'est_farr_gaucho_semi_m1_ida',
            'est_farr_gaucho_semi_m1_volta',
            seededLosers[2],
            seededLosers[1]
          );
          const farrW0 = resolveTieWinner(
            getFix(est, 'est_farr_gaucho_semi_m0_ida'),
            getFix(est, 'est_farr_gaucho_semi_m0_volta')
          );
          const farrW1 = resolveTieWinner(
            getFix(est, 'est_farr_gaucho_semi_m1_ida'),
            getFix(est, 'est_farr_gaucho_semi_m1_volta')
          );
          const [farrFinH, farrFinL] = orderHigherFirst(farrW0, farrW1);
          est = assignTwoLeggedSlots(
            est,
            'est_farr_gaucho_final_ida',
            'est_farr_gaucho_final_volta',
            farrFinL,
            farrFinH
          );
        }
      }
    }

    // Paranaense (PR): Playoffs de Descenso (4 piores campanhas: 5º e 6º de cada grupo em Ida e Volta; 2 perdedores caem)
    if (cfg.key === 'paranaense' && est.some((f) => f.id === 'est_releg_paranaense_m0_ida')) {
      const gA = ordered.filter((s) => s.subGroup === 'Grupo A');
      const gB = ordered.filter((s) => s.subGroup === 'Grupo B');
      if (gA.length >= 6 && gB.length >= 6) {
        const relegPool = [gA[4].teamId, gA[5].teamId, gB[4].teamId, gB[5].teamId].sort(
          (a, b) => (seedIdx.get(a) ?? 99) - (seedIdx.get(b) ?? 99)
        );
        est = assignTwoLeggedSlots(
          est,
          'est_releg_paranaense_m0_ida',
          'est_releg_paranaense_m0_volta',
          relegPool[3],
          relegPool[0]
        );
        est = assignTwoLeggedSlots(
          est,
          'est_releg_paranaense_m1_ida',
          'est_releg_paranaense_m1_volta',
          relegPool[2],
          relegPool[1]
        );
      }
    }

    // Catarinense (SC): Disputa de 3º Lugar em Ida e Volta entre os 2 eliminados das Semifinais
    if (cfg.key === 'catarinense' && est.some((f) => f.id === 'est_3rd_catarinense_ida')) {
      const semiLosers: string[] = [];
      for (let s = 0; s < 2; s++) {
        const sIda = getFix(est, `est_semi_catarinense_m${s}_ida`);
        const sVolta = getFix(est, `est_semi_catarinense_m${s}_volta`);
        const winner = resolveTieWinner(sIda, sVolta);
        if (sVolta && winner && sVolta.homeTeamId !== 'tbd' && sVolta.awayTeamId !== 'tbd') {
          const loser = sVolta.homeTeamId === winner ? sVolta.awayTeamId : sVolta.homeTeamId;
          if (loser && loser !== 'tbd' && !semiLosers.includes(loser)) {
            semiLosers.push(loser);
          }
        }
      }
      if (semiLosers.length === 2) {
        const [thirdH, thirdL] = orderHigherFirst(semiLosers[0], semiLosers[1]);
        est = assignTwoLeggedSlots(
          est,
          'est_3rd_catarinense_ida',
          'est_3rd_catarinense_volta',
          thirdL,
          thirdH
        );
      }
    }

    // Acreano (AC): Disputa de 3º Lugar em jogo único entre os 2 eliminados das Semifinais (define 3ª vaga na Copa do Brasil)
    if (cfg.key === 'acreano' && est.some((f) => f.id === 'est_3rd_acreano')) {
      const semiLosers: string[] = [];
      for (let s = 0; s < 2; s++) {
        const sIda = getFix(est, `est_semi_acreano_m${s}_ida`);
        const sVolta = getFix(est, `est_semi_acreano_m${s}_volta`);
        const winner = resolveTieWinner(sIda, sVolta);
        if (sVolta && winner && sVolta.homeTeamId !== 'tbd' && sVolta.awayTeamId !== 'tbd') {
          const loser = sVolta.homeTeamId === winner ? sVolta.awayTeamId : sVolta.homeTeamId;
          if (loser && loser !== 'tbd' && !semiLosers.includes(loser)) {
            semiLosers.push(loser);
          }
        }
      }
      if (semiLosers.length === 2) {
        const [thirdH, thirdL] = orderHigherFirst(semiLosers[0], semiLosers[1]);
        est = assignSingleLegSlots(est, 'est_3rd_acreano', thirdH, thirdL);
      }
    }

    // Cearense (CE): Disputa de 3º Lugar em jogo único entre os 2 eliminados das Semifinais
    if (cfg.key === 'cearense' && est.some((f) => f.id === 'est_3rd_cearense')) {
      const semiLosers: string[] = [];
      for (let s = 0; s < 2; s++) {
        const sFix = getFix(est, `est_semi_cearense_m${s}`);
        const winner = resolveTieWinner(undefined, sFix);
        if (sFix && winner && sFix.homeTeamId !== 'tbd' && sFix.awayTeamId !== 'tbd') {
          const loser = sFix.homeTeamId === winner ? sFix.awayTeamId : sFix.homeTeamId;
          if (loser && loser !== 'tbd' && !semiLosers.includes(loser)) {
            semiLosers.push(loser);
          }
        }
      }
      if (semiLosers.length === 2) {
        const [thirdH, thirdL] = orderHigherFirst(semiLosers[0], semiLosers[1]);
        est = assignSingleLegSlots(est, 'est_3rd_cearense', thirdH, thirdL);
      }
    }
  });

  const syncRegional16Cup = (
    cupFixtures: Fixture[],
    cupStandings: Standing[],
    prefix: 'cne' | 'cv',
    groupALabel: string,
    groupBLabel: string
  ): Fixture[] => {
    let list = [...cupFixtures];
    if (list.length === 0 || cupStandings.length === 0) return list;
    const grpGames = list.filter((f) => isStandingsFixture(f));
    const grpDone = grpGames.length > 0 && grpGames.every((f) => f.played);
    if (!grpDone) return list;

    const grpA = cupStandings.filter((s) => s.group === groupALabel);
    const grpB = cupStandings.filter((s) => s.group === groupBLabel);
    if (grpA.length >= 4 && grpB.length >= 4) {
      list = assignTwoLeggedSlots(list, `${prefix}_qf_m0_ida`, `${prefix}_qf_m0_volta`, grpB[3].teamId, grpA[0].teamId);
      list = assignTwoLeggedSlots(list, `${prefix}_qf_m1_ida`, `${prefix}_qf_m1_volta`, grpA[2].teamId, grpB[1].teamId);
      list = assignTwoLeggedSlots(list, `${prefix}_qf_m2_ida`, `${prefix}_qf_m2_volta`, grpA[3].teamId, grpB[0].teamId);
      list = assignTwoLeggedSlots(list, `${prefix}_qf_m3_ida`, `${prefix}_qf_m3_volta`, grpB[2].teamId, grpA[1].teamId);

      const qf0 = resolveTieWinner(getFix(list, `${prefix}_qf_m0_ida`), getFix(list, `${prefix}_qf_m0_volta`));
      const qf1 = resolveTieWinner(getFix(list, `${prefix}_qf_m1_ida`), getFix(list, `${prefix}_qf_m1_volta`));
      const qf2 = resolveTieWinner(getFix(list, `${prefix}_qf_m2_ida`), getFix(list, `${prefix}_qf_m2_volta`));
      const qf3 = resolveTieWinner(getFix(list, `${prefix}_qf_m3_ida`), getFix(list, `${prefix}_qf_m3_volta`));

      list = assignTwoLeggedSlots(list, `${prefix}_semi_m0_ida`, `${prefix}_semi_m0_volta`, qf1, qf0);
      list = assignTwoLeggedSlots(list, `${prefix}_semi_m1_ida`, `${prefix}_semi_m1_volta`, qf3, qf2);

      const semi0 = resolveTieWinner(getFix(list, `${prefix}_semi_m0_ida`), getFix(list, `${prefix}_semi_m0_volta`));
      const semi1 = resolveTieWinner(getFix(list, `${prefix}_semi_m1_ida`), getFix(list, `${prefix}_semi_m1_volta`));
      list = assignTwoLeggedSlots(list, `${prefix}_final_ida`, `${prefix}_final_volta`, semi1, semi0);
    }
    return list;
  };

  const syncCopaNordesteCup = (
    cupFixtures: Fixture[],
    cupStandings: Standing[]
  ): Fixture[] => {
    const grpC = cupStandings.filter((s) => s.group === 'Grupo C');
    const grpD = cupStandings.filter((s) => s.group === 'Grupo D');
    if (grpC.length === 0 && grpD.length === 0) {
      // Compatibilidade com saves antigos no formato de 2 grupos de 8 clubes
      return syncRegional16Cup(cupFixtures, cupStandings, 'cne', 'Grupo A', 'Grupo B');
    }

    let list = [...cupFixtures];
    if (list.length === 0 || cupStandings.length === 0) return list;
    const grpGames = list.filter((f) => isStandingsFixture(f));
    const grpDone = grpGames.length > 0 && grpGames.every((f) => f.played);
    if (!grpDone) return list;

    const grpA = cupStandings.filter((s) => s.group === 'Grupo A');
    const grpB = cupStandings.filter((s) => s.group === 'Grupo B');
    if (grpA.length >= 2 && grpB.length >= 2 && grpC.length >= 2 && grpD.length >= 2) {
      // Top 2 de cada grupo: 1º colocado tem o mando (jogo único em 2027+ ou volta em casa em 2026)
      // Chave 1: (1º A x 2º B) vs (1º C x 2º D) | Chave 2: (1º B x 2º A) vs (1º D x 2º C)
      const isSingleLegQf = list.some((f) => f.id === 'cne_qf_m0');
      let qf0: string | null = null;
      let qf1: string | null = null;
      let qf2: string | null = null;
      let qf3: string | null = null;

      if (isSingleLegQf) {
        list = assignSingleLegSlots(list, 'cne_qf_m0', grpA[0].teamId, grpB[1].teamId);
        list = assignSingleLegSlots(list, 'cne_qf_m1', grpC[0].teamId, grpD[1].teamId);
        list = assignSingleLegSlots(list, 'cne_qf_m2', grpB[0].teamId, grpA[1].teamId);
        list = assignSingleLegSlots(list, 'cne_qf_m3', grpD[0].teamId, grpC[1].teamId);

        qf0 = resolveTieWinner(undefined, getFix(list, 'cne_qf_m0'));
        qf1 = resolveTieWinner(undefined, getFix(list, 'cne_qf_m1'));
        qf2 = resolveTieWinner(undefined, getFix(list, 'cne_qf_m2'));
        qf3 = resolveTieWinner(undefined, getFix(list, 'cne_qf_m3'));
      } else {
        list = assignTwoLeggedSlots(list, 'cne_qf_m0_ida', 'cne_qf_m0_volta', grpB[1].teamId, grpA[0].teamId);
        list = assignTwoLeggedSlots(list, 'cne_qf_m1_ida', 'cne_qf_m1_volta', grpD[1].teamId, grpC[0].teamId);
        list = assignTwoLeggedSlots(list, 'cne_qf_m2_ida', 'cne_qf_m2_volta', grpA[1].teamId, grpB[0].teamId);
        list = assignTwoLeggedSlots(list, 'cne_qf_m3_ida', 'cne_qf_m3_volta', grpC[1].teamId, grpD[0].teamId);

        qf0 = resolveTieWinner(getFix(list, 'cne_qf_m0_ida'), getFix(list, 'cne_qf_m0_volta'));
        qf1 = resolveTieWinner(getFix(list, 'cne_qf_m1_ida'), getFix(list, 'cne_qf_m1_volta'));
        qf2 = resolveTieWinner(getFix(list, 'cne_qf_m2_ida'), getFix(list, 'cne_qf_m2_volta'));
        qf3 = resolveTieWinner(getFix(list, 'cne_qf_m3_ida'), getFix(list, 'cne_qf_m3_volta'));
      }

      list = assignTwoLeggedSlots(list, 'cne_semi_m0_ida', 'cne_semi_m0_volta', qf1, qf0);
      list = assignTwoLeggedSlots(list, 'cne_semi_m1_ida', 'cne_semi_m1_volta', qf3, qf2);

      const semi0 = resolveTieWinner(getFix(list, 'cne_semi_m0_ida'), getFix(list, 'cne_semi_m0_volta'));
      const semi1 = resolveTieWinner(getFix(list, 'cne_semi_m1_ida'), getFix(list, 'cne_semi_m1_volta'));
      list = assignTwoLeggedSlots(list, 'cne_final_ida', 'cne_final_volta', semi1, semi0);
    }
    return list;
  };

  const syncCopaVerdeCup = (
    cupFixtures: Fixture[],
    cupStandings: Standing[]
  ): Fixture[] => {
    const northA = cupStandings.filter((s) => s.group === 'Copa Norte · Grupo A');
    const northB = cupStandings.filter((s) => s.group === 'Copa Norte · Grupo B');
    const cwA = cupStandings.filter((s) => s.group === 'Copa Centro-Oeste · Grupo A');
    const cwB = cupStandings.filter((s) => s.group === 'Copa Centro-Oeste · Grupo B');
    if (northA.length === 0 && cwA.length === 0) {
      // Compatibilidade com saves antigos no formato de 16 clubes (2 grupos de 8)
      return syncRegional16Cup(cupFixtures, cupStandings, 'cv', 'Grupo Norte', 'Grupo Centro-Oeste');
    }

    let list = [...cupFixtures];
    if (list.length === 0 || cupStandings.length === 0) return list;
    const grpGames = list.filter((f) => isStandingsFixture(f));
    const grpDone = grpGames.length > 0 && grpGames.every((f) => f.played);
    if (!grpDone) return list;

    if (northA.length >= 2 && northB.length >= 2 && cwA.length >= 2 && cwB.length >= 2) {
      const isSingleLegQf = list.some((f) => f.id === 'cv_qf_m0');
      let qf0: string | null = null;
      let qf1: string | null = null;
      let qf2: string | null = null;
      let qf3: string | null = null;

      if (isSingleLegQf) {
        // Semifinais Regionais em jogo único (2027+): 1º colocado tem o mando
        list = assignSingleLegSlots(list, 'cv_qf_m0', northA[0].teamId, northB[1].teamId);
        list = assignSingleLegSlots(list, 'cv_qf_m1', northB[0].teamId, northA[1].teamId);
        list = assignSingleLegSlots(list, 'cv_qf_m2', cwA[0].teamId, cwB[1].teamId);
        list = assignSingleLegSlots(list, 'cv_qf_m3', cwB[0].teamId, cwA[1].teamId);

        qf0 = resolveTieWinner(undefined, getFix(list, 'cv_qf_m0'));
        qf1 = resolveTieWinner(undefined, getFix(list, 'cv_qf_m1'));
        qf2 = resolveTieWinner(undefined, getFix(list, 'cv_qf_m2'));
        qf3 = resolveTieWinner(undefined, getFix(list, 'cv_qf_m3'));
      } else {
        // Semifinais Copa Norte: (1º Norte A x 2º Norte B) e (1º Norte B x 2º Norte A)
        list = assignTwoLeggedSlots(list, 'cv_qf_m0_ida', 'cv_qf_m0_volta', northB[1].teamId, northA[0].teamId);
        list = assignTwoLeggedSlots(list, 'cv_qf_m1_ida', 'cv_qf_m1_volta', northA[1].teamId, northB[0].teamId);
        // Semifinais Copa Centro-Oeste: (1º C-O A x 2º C-O B) e (1º C-O B x 2º C-O A)
        list = assignTwoLeggedSlots(list, 'cv_qf_m2_ida', 'cv_qf_m2_volta', cwB[1].teamId, cwA[0].teamId);
        list = assignTwoLeggedSlots(list, 'cv_qf_m3_ida', 'cv_qf_m3_volta', cwA[1].teamId, cwB[0].teamId);

        qf0 = resolveTieWinner(getFix(list, 'cv_qf_m0_ida'), getFix(list, 'cv_qf_m0_volta'));
        qf1 = resolveTieWinner(getFix(list, 'cv_qf_m1_ida'), getFix(list, 'cv_qf_m1_volta'));
        qf2 = resolveTieWinner(getFix(list, 'cv_qf_m2_ida'), getFix(list, 'cv_qf_m2_volta'));
        qf3 = resolveTieWinner(getFix(list, 'cv_qf_m3_ida'), getFix(list, 'cv_qf_m3_volta'));
      }

      // Finais Regionais: Final Copa Norte (semi_m0) & Final Copa Centro-Oeste (semi_m1)
      list = assignTwoLeggedSlots(list, 'cv_semi_m0_ida', 'cv_semi_m0_volta', qf1, qf0);
      list = assignTwoLeggedSlots(list, 'cv_semi_m1_ida', 'cv_semi_m1_volta', qf3, qf2);

      // Grande Final Copa Verde: Campeão Norte x Campeão Centro-Oeste
      const semi0 = resolveTieWinner(getFix(list, 'cv_semi_m0_ida'), getFix(list, 'cv_semi_m0_volta'));
      const semi1 = resolveTieWinner(getFix(list, 'cv_semi_m1_ida'), getFix(list, 'cv_semi_m1_volta'));
      list = assignTwoLeggedSlots(list, 'cv_final_ida', 'cv_final_volta', semi1, semi0);
    }
    return list;
  };

  // 5b. Copa do Nordeste (20 clubes, 4 grupos de 5) & Copa Verde (24 clubes: 12 Norte + 12 Centro-Oeste)
  const cne = shouldSync('copa_nordeste')
    ? syncCopaNordesteCup(
        state.fixturesCopaNordeste || [],
        state.standingsCopaNordeste || []
      )
    : (state.fixturesCopaNordeste || []);
  const cv = shouldSync('copa_verde')
    ? syncCopaVerdeCup(
        state.fixturesCopaVerde || [],
        state.standingsCopaVerde || []
      )
    : (state.fixturesCopaVerde || []);

  // 6. UEFA Champions League, Europa League & Conference League (36 clubes em Fase de Liga -> Playoffs 9º–24º -> Oitavas Top 8 -> Quartas -> Semifinal -> Final Única)
  const ucl = shouldSync('champions_league')
    ? syncUefaLeague36Bracket(
        state.fixturesChampionsLeague || [],
        state.standingsChampionsLeague || [],
        'ucl',
        'ucl_final'
      )
    : (state.fixturesChampionsLeague || []);
  const uel = shouldSync('europa_league')
    ? syncUefaLeague36Bracket(
        state.fixturesEuropaLeague || [],
        state.standingsEuropaLeague || [],
        'uel',
        'uel_final'
      )
    : (state.fixturesEuropaLeague || []);
  const uecl = shouldSync('conference_league')
    ? syncUefaLeague36Bracket(
        state.fixturesConferenceLeague || [],
        state.standingsConferenceLeague || [],
        'uecl',
        'uecl_final'
      )
    : (state.fixturesConferenceLeague || []);

  // 6b. Champions Internacional FIFA (32 clubes: América do Norte, Ásia/Rússia e África -> Oitavas -> Quartas -> Semifinal -> Final Única)
  const cint = shouldSync('copa_internacional')
    ? syncContinental32Bracket(
        state.fixturesCopaInternacional || [],
        state.standingsCopaInternacional || [],
        'cint',
        'cint_final'
      )
    : (state.fixturesCopaInternacional || []);

  // 6c. Copa dos Campeões da CONCACAF (27 clubes · Fev–Mai · Gol fora até Semi · Final Única)
  const concacaf = shouldSync('concacaf_champions')
    ? syncConcacafChampionsBracket(
        state.fixturesConcacafChampions || [],
        state.clubs || []
      )
    : (state.fixturesConcacafChampions || []);

  // 6d. Liga dos Campeões de Elite da AFC (32 clubes em Oeste/Leste · 8 rodadas · Oitavas Ida/Volta · Finais em Sede Única na Arábia Saudita)
  const needsGuestMap = shouldSync(
    'afc_champions',
    'afc_champions_2',
    'caf_champions',
    'caf_confederation'
  );
  const clubsMapWithGuests = needsGuestMap
    ? options?.clubsMapWithGuests ||
      new Map<string, Club>(withWorldGuestClubs(state.clubs || []).map((c) => [c.id, c]))
    : new Map<string, Club>();
  const afc = shouldSync('afc_champions')
    ? syncAfcChampionsBracket(
        state.fixturesAfcChampions || [],
        state.standingsAfcChampions || [],
        clubsMapWithGuests
      )
    : (state.fixturesAfcChampions || []);
  const afc2 = shouldSync('afc_champions_2')
    ? syncAfcChampionsTwoBracket(
        state.fixturesAfcChampionsTwo || [],
        state.standingsAfcChampionsTwo || [],
        clubsMapWithGuests
      )
    : (state.fixturesAfcChampionsTwo || []);
  const caf = shouldSync('caf_champions')
    ? syncCafChampionsBracket(
        state.fixturesCafChampions || [],
        state.standingsCafChampions || [],
        clubsMapWithGuests
      )
    : (state.fixturesCafChampions || []);
  const caf2 = shouldSync('caf_confederation')
    ? syncCafConfederationBracket(
        state.fixturesCafConfederation || [],
        state.standingsCafConfederation || [],
        clubsMapWithGuests
      )
    : (state.fixturesCafConfederation || []);

  // 6e. Liga dos Campeões da Oceania (16 clubes · 4 grupos de 4 ida/volta · Mata-mata ida/volta)
  const ofc = shouldSync('ofc_champions')
    ? syncOfcChampionsKnockoutBrackets(
        state.fixturesOfcChampions || [],
        state.standingsOfcChampions || [],
        state.clubs || []
      )
    : (state.fixturesOfcChampions || []);

  // 6f. Leagues Cup (36 clubes: 18 MLS + 18 Liga MX · Fase 1 sem empates · Mata-mata único)
  const lc = shouldSync('leagues_cup')
    ? syncLeaguesCupKnockoutBrackets(
        state.fixturesLeaguesCup || [],
        state.standingsLeaguesCup || [],
        state.clubs || []
      )
    : (state.fixturesLeaguesCup || []);

  // 7. Copa Intercontinental FIFA (Playoff África–Ásia–Pacífico, Copa África–Ásia–Pacífico, Dérbi das Américas, Copa Challenger e Final)
  const shouldSyncIntercont = shouldSync(
    'intercontinental',
    'libertadores',
    'champions_league',
    'concacaf_champions',
    'afc_champions',
    'caf_champions',
    'ofc_champions',
    'copa_internacional'
  );
  let intercont = shouldSyncIntercont
    ? [...(state.fixturesIntercontinental || [])]
    : (state.fixturesIntercontinental || []);
  if (shouldSyncIntercont && intercont.length > 0) {
    const libChampId = resolveTieWinner(undefined, getFix(lib, 'lib_grande_final'));
    const cintChampId = resolveTieWinner(undefined, getFix(cint, 'cint_final'));
    const concacafCupChampId = resolveCupChampionId(concacaf);
    const afcCupChampId = resolveCupChampionId(afc);
    const cafCupChampId = resolveCupChampionId(caf);
    const ofcCupChampId = resolveOfcChampionsChampionId(ofc);
    const has4MatchBracket = intercont.some((f) => f.id.startsWith('intercont_q1'));
    const hasPoMatch = intercont.some((f) => f.id.startsWith('intercont_po'));

    const poFix = intercont.find((f) => f.id.startsWith('intercont_po'));
    const q2Fix = intercont.find((f) => f.id.startsWith('intercont_q2'));
    const q1Fix = intercont.find((f) => f.id.startsWith('intercont_q1'));
    const isPoWindowReached = Boolean(
      state.currentDate && poFix?.date && state.currentDate >= poFix.date.slice(0, 7) + '-01'
    );
    const isQ2WindowReached = Boolean(
      state.currentDate && q2Fix?.date && state.currentDate >= q2Fix.date.slice(0, 7) + '-01'
    );
    const isDecemberReached = Boolean(
      state.currentDate && q1Fix?.date && state.currentDate >= q1Fix.date.slice(0, 7) + '-01'
    );
    const isLocked2026Edition = intercont.some((f) => f.id === 'intercont_final_2026');
    const isTbdSlot = (id?: string) => !id || id === 'tbd' || id.toUpperCase().startsWith('TBD');

    const isLeagueDone = (lid: WorldLeagueId) => {
      const fxs = state.fixturesWorldLeagues?.[lid] || [];
      return (
        fxs.length > 0 &&
        fxs.every((f) => f.played || isMlsSkippedBestOfThreeFixture(f))
      );
    };

    const qualifiers =
      state.clubs && state.clubs.length > 0
        ? computeWorldInternationalQualifiers(
            state.clubs,
            state.standingsWorldLeagues,
            cintChampId,
            state.fixturesWorldLeagues
          )
        : undefined;

    if (has4MatchBracket) {
      // Dérbi das Américas: Campeão CONMEBOL Libertadores vs Campeão Concacaf Champions Cup
      const concacafReady =
        (isLeagueDone('usa_mls') &&
          isLeagueDone('mex_ligamx') &&
          isLeagueDone('can_cpl') &&
          isLeagueDone('crc_primera') &&
          isLeagueDone('jam_premier') &&
          isLeagueDone('hon_liga') &&
          isLeagueDone('pan_lpf') &&
          isLeagueDone('slv_primera') &&
          isLeagueDone('gua_liga') &&
          isLeagueDone('concacaf_especial')) ||
        isDecemberReached;
      const concacafChampId =
        concacafCupChampId || (concacafReady ? qualifiers?.concacafChampionId : undefined);

      intercont = intercont.map((f) => {
        if (!f.id.startsWith('intercont_q1') || f.played) return f;
        return {
          ...f,
          homeTeamId:
            isTbdSlot(f.homeTeamId) && libChampId && !isTbdSlot(libChampId)
              ? libChampId
              : f.homeTeamId,
          awayTeamId:
            isTbdSlot(f.awayTeamId) && concacafChampId && !isTbdSlot(concacafChampId)
              ? concacafChampId
              : f.awayTeamId,
        };
      });

      // Playoff África–Ásia–Pacífico & Copa África–Ásia–Pacífico
      const africaReady =
        (isLeagueDone('egy_premier') && isLeagueDone('mar_botola') && isLeagueDone('alg_ligue1') && isLeagueDone('rsa_psl') && isLeagueDone('tun_ligue1') && isLeagueDone('tan_premier') && isLeagueDone('cod_linafoot') && isLeagueDone('ang_girabola') && isLeagueDone('sud_premier') && isLeagueDone('sen_ligue1') && isLeagueDone('nga_npfl') && isLeagueDone('moz_mocambola') && isLeagueDone('mli_premiere') && isLeagueDone('gha_premier') && isLeagueDone('civ_ligue1') && isLeagueDone('cmr_elite1')) ||
        isQ2WindowReached ||
        isDecemberReached;
      const africaChampId =
        cafCupChampId || (africaReady ? qualifiers?.africaChampionId : undefined);
      const asiaChampId =
        afcCupChampId ||
        (isPoWindowReached || isQ2WindowReached || isDecemberReached
          ? qualifiers?.asiaRussiaChampionId
          : undefined);
      const intercontYearMatch = /(\d{4})$/.exec(poFix?.id || q2Fix?.id || q1Fix?.id || '');
      const intercontYearNum = intercontYearMatch
        ? parseInt(intercontYearMatch[1], 10)
        : Number((poFix?.date || q1Fix?.date || '2026').slice(0, 4));
      const afcHostsPhase1 = isAfcIntercontinentalPhase1Host(intercontYearNum);
      const poHostCandidateId = afcHostsPhase1 ? asiaChampId : africaChampId;
      const q2HostCandidateId = afcHostsPhase1 ? africaChampId : asiaChampId;
      const ofcChampCandidateId =
        ofcCupChampId || (isPoWindowReached ? 'guest_auckland' : undefined);
      const resolveIntercontStadium = (teamId: string, fallback: string) => {
        if (!isTbdSlot(teamId)) {
          const c = clubsMapWithGuests.get(teamId);
          if (c?.stadium?.name) return c.stadium.name;
        }
        return fallback;
      };

      if (hasPoMatch) {
        intercont = intercont.map((f) => {
          if (!f.id.startsWith('intercont_po') || f.played) return f;
          const nextHome =
            isTbdSlot(f.homeTeamId) && poHostCandidateId && !isTbdSlot(poHostCandidateId)
              ? poHostCandidateId
              : f.homeTeamId;
          const nextAway =
            isTbdSlot(f.awayTeamId) && ofcChampCandidateId && !isTbdSlot(ofcChampCandidateId)
              ? ofcChampCandidateId
              : f.awayTeamId;
          return {
            ...f,
            homeTeamId: nextHome,
            awayTeamId: nextAway,
            stadiumName: isLocked2026Edition
              ? f.stadiumName
              : resolveIntercontStadium(nextHome, f.stadiumName || 'Estádio do Mandante'),
          };
        });
        const poPlayed = intercont.find((f) => f.id.startsWith('intercont_po'));
        const poWinnerId = poPlayed?.played ? resolveTieWinner(undefined, poPlayed) : null;

        intercont = intercont.map((f) => {
          if (!f.id.startsWith('intercont_q2') || f.played) return f;
          const nextHome =
            isTbdSlot(f.homeTeamId) && q2HostCandidateId && !isTbdSlot(q2HostCandidateId)
              ? q2HostCandidateId
              : f.homeTeamId;
          const nextAway =
            isTbdSlot(f.awayTeamId) && poWinnerId && !isTbdSlot(poWinnerId)
              ? poWinnerId
              : f.awayTeamId;
          return {
            ...f,
            homeTeamId: nextHome,
            awayTeamId: nextAway,
            stadiumName: isLocked2026Edition
              ? f.stadiumName
              : resolveIntercontStadium(nextHome, f.stadiumName || 'Estádio do Mandante'),
          };
        });
      } else {
        const legacyAsiaId = afcCupChampId || cintChampId || qualifiers?.asiaRussiaChampionId;
        intercont = intercont.map((f) => {
          if (!f.id.startsWith('intercont_q2') || f.played) return f;
          return {
            ...f,
            homeTeamId:
              isTbdSlot(f.homeTeamId) && legacyAsiaId && !isTbdSlot(legacyAsiaId)
                ? legacyAsiaId
                : f.homeTeamId,
            awayTeamId:
              isTbdSlot(f.awayTeamId) && africaChampId && !isTbdSlot(africaChampId)
                ? africaChampId
                : f.awayTeamId,
          };
        });
      }

      // 2ª Fase (Dérbi das Américas & Copa África–Ásia–Pacífico) -> Semifinal (Copa Challenger FIFA)
      const q1Played = intercont.find((f) => f.id.startsWith('intercont_q1'));
      const q2Played = intercont.find((f) => f.id.startsWith('intercont_q2'));
      const q1WinnerId = q1Played?.played ? resolveTieWinner(undefined, q1Played) : null;
      const q2WinnerId = q2Played?.played ? resolveTieWinner(undefined, q2Played) : null;

      intercont = intercont.map((f) => {
        if (!f.id.startsWith('intercont_semi') || f.played) return f;
        let nextHome = f.homeTeamId;
        let nextAway = f.awayTeamId;
        if (nextHome === 'TBD_INTERCONT_Q2' && q2WinnerId && !isTbdSlot(q2WinnerId)) {
          nextHome = q2WinnerId;
        } else if (nextHome === 'TBD_INTERCONT_Q1' && q1WinnerId && !isTbdSlot(q1WinnerId)) {
          nextHome = q1WinnerId;
        }
        if (nextAway === 'TBD_INTERCONT_Q1' && q1WinnerId && !isTbdSlot(q1WinnerId)) {
          nextAway = q1WinnerId;
        } else if (nextAway === 'TBD_INTERCONT_Q2' && q2WinnerId && !isTbdSlot(q2WinnerId)) {
          nextAway = q2WinnerId;
        }
        return {
          ...f,
          homeTeamId: nextHome,
          awayTeamId: nextAway,
        };
      });
    } else if (libChampId && !isTbdSlot(libChampId)) {
      // Legacy 2-match bracket compatibility
      intercont = intercont.map((f) =>
        f.id.startsWith('intercont_semi') && !f.played ? { ...f, homeTeamId: libChampId } : f
      );
    }

    const uclFinalFix = getFix(ucl, 'ucl_final');
    const intercontFinalFix = intercont.find((f) => f.id.startsWith('intercont_final'));
    const uclChampId = uclFinalFix?.played ? resolveTieWinner(undefined, uclFinalFix) : null;
    const uclSameEditionYear = Boolean(
      uclFinalFix?.date &&
        intercontFinalFix?.date &&
        uclFinalFix.date.slice(0, 4) === intercontFinalFix.date.slice(0, 4)
    );
    if (
      !isLocked2026Edition &&
      uclChampId &&
      !isTbdSlot(uclChampId) &&
      (uclSameEditionYear ||
        (!uclFinalFix?.date ||
          !intercontFinalFix?.date ||
          uclFinalFix.date <= intercontFinalFix.date))
    ) {
      intercont = intercont.map((f) =>
        f.id.startsWith('intercont_final') && !f.played && (isTbdSlot(f.homeTeamId) || uclSameEditionYear)
          ? { ...f, homeTeamId: uclChampId }
          : f
      );
    }

    const semiFix = intercont.find((f) => f.id.startsWith('intercont_semi'));
    if (semiFix && semiFix.played) {
      const semiWinnerId = resolveTieWinner(undefined, semiFix);
      if (semiWinnerId && !isTbdSlot(semiWinnerId)) {
        intercont = intercont.map((f) =>
          f.id.startsWith('intercont_final') && !f.played ? { ...f, awayTeamId: semiWinnerId } : f
        );
      }
    }
  }

  const smwc = shouldSync('super_mundial_clubes')
    ? syncSuperMundialKnockoutBracket(
        state.fixturesSuperMundial || [],
        state.standingsSuperMundial || []
      )
    : (state.fixturesSuperMundial || []);

  // 8. EFL Championship, League One & League Two Playoffs
  const fixturesEurope: Partial<Record<EuropeanLeagueId, Fixture[]>> = {
    ...(state.fixturesEurope || {}),
  };
  if (shouldSync('eng_championship') && fixturesEurope.eng_championship && state.standingsEurope?.eng_championship) {
    fixturesEurope.eng_championship = syncChampionshipPlayoffBracket(
      fixturesEurope.eng_championship,
      state.standingsEurope.eng_championship
    );
  }
  if (shouldSync('eng_league_one') && fixturesEurope.eng_league_one && state.standingsEurope?.eng_league_one) {
    fixturesEurope.eng_league_one = syncLeagueOnePlayoffBracket(
      fixturesEurope.eng_league_one,
      state.standingsEurope.eng_league_one
    );
  }
  if (shouldSync('eng_league_two') && fixturesEurope.eng_league_two && state.standingsEurope?.eng_league_two) {
    fixturesEurope.eng_league_two = syncLeagueTwoPlayoffBracket(
      fixturesEurope.eng_league_two,
      state.standingsEurope.eng_league_two
    );
  }
  if (shouldSync('ger_bundesliga', 'ger_bundesliga2') && fixturesEurope.ger_bundesliga2 && state.standingsEurope?.ger_bundesliga2) {
    fixturesEurope.ger_bundesliga2 = syncGermanRelegationPlayoffBracket(
      fixturesEurope.ger_bundesliga2,
      fixturesEurope.ger_bundesliga,
      state.standingsEurope.ger_bundesliga,
      state.standingsEurope.ger_bundesliga2
    );
  }
  if (shouldSync('por_primeira', 'por_liga2') && fixturesEurope.por_liga2 && state.standingsEurope?.por_liga2) {
    fixturesEurope.por_liga2 = syncPortugueseRelegationPlayoffBracket(
      fixturesEurope.por_liga2,
      fixturesEurope.por_primeira,
      state.standingsEurope.por_primeira,
      state.standingsEurope.por_liga2
    );
  }
  if (shouldSync('ned_eredivisie', 'ned_eerste') && fixturesEurope.ned_eerste && state.standingsEurope?.ned_eerste) {
    fixturesEurope.ned_eerste = syncEersteDivisiePlayoffBracket(
      fixturesEurope.ned_eerste,
      fixturesEurope.ned_eredivisie,
      state.standingsEurope.ned_eredivisie,
      state.standingsEurope.ned_eerste
    );
  }
  if (shouldSync('bel_challenger_pro') && fixturesEurope.bel_challenger_pro && state.standingsEurope?.bel_challenger_pro) {
    fixturesEurope.bel_challenger_pro = syncChallengerProPlayoffBracket(
      fixturesEurope.bel_challenger_pro,
      state.standingsEurope.bel_challenger_pro
    );
  }
  if (shouldSync('fra_ligue1', 'fra_ligue2') && fixturesEurope.fra_ligue2 && state.standingsEurope?.fra_ligue2) {
    fixturesEurope.fra_ligue2 = syncFrenchPlayoffAndBarrageBracket(
      fixturesEurope.fra_ligue2,
      fixturesEurope.fra_ligue1,
      state.standingsEurope.fra_ligue1,
      state.standingsEurope.fra_ligue2
    );
  }
  if (shouldSync('esp_laliga2') && fixturesEurope.esp_laliga2 && state.standingsEurope?.esp_laliga2) {
    fixturesEurope.esp_laliga2 = syncSpanishLaLiga2PlayoffBracket(
      fixturesEurope.esp_laliga2,
      state.standingsEurope.esp_laliga2
    );
  }
  if (shouldSync('ita_serie_b') && fixturesEurope.ita_serie_b && state.standingsEurope?.ita_serie_b) {
    fixturesEurope.ita_serie_b = syncItalianSerieBPlayoffBracket(
      fixturesEurope.ita_serie_b,
      state.standingsEurope.ita_serie_b
    );
  }

  // 9. Copas Inglesas (Community Shield, Carabao Cup & FA Cup)
  const englishCupsSynced = shouldSync('eng_community_shield', 'eng_efl_cup', 'eng_fa_cup')
    ? syncEnglishCupsKnockoutBracket({
        fixturesEngCommunityShield: state.fixturesEngCommunityShield,
        fixturesEngEflCup: state.fixturesEngEflCup,
        fixturesEngFaCup: state.fixturesEngFaCup,
        clubs: state.clubs,
      })
    : {
        fixturesEngCommunityShield: state.fixturesEngCommunityShield,
        fixturesEngEflCup: state.fixturesEngEflCup,
        fixturesEngFaCup: state.fixturesEngFaCup,
      };

  // 10. Copas Nacionais Europeias
  const europeanCupsSynced = touchedAnyEuCup
    ? syncEuropeanCupsKnockoutBrackets({
        fixturesEuropeanCups: state.fixturesEuropeanCups,
        clubs: state.clubs,
      })
    : state.fixturesEuropeanCups;

  // 11. Copas Nacionais Sul-Americanas
  const southAmericanCupsSynced = touchedAnySaCup
    ? syncSouthAmericanCupsKnockoutBrackets({
        fixturesSouthAmericanCups: state.fixturesSouthAmericanCups,
        clubs: state.clubs,
      })
    : state.fixturesSouthAmericanCups;

  // 11b. Liga Profesional Argentina (AFA) — Mata-Mata Apertura (R1–15) & Clausura (R16–30)
  const fixturesSouthAmerica: Partial<Record<SouthAmericanLeagueId, Fixture[]>> = {
    ...(state.fixturesSouthAmerica || {}),
  };
  if (shouldSync('liga_arg') && fixturesSouthAmerica.liga_arg && state.standingsSouthAmerica?.liga_arg) {
    fixturesSouthAmerica.liga_arg = syncArgentinaPlayoffBrackets(
      fixturesSouthAmerica.liga_arg,
      state.standingsSouthAmerica.liga_arg,
      state.clubs || []
    );
  }
  if (shouldSync('liga_arg_2') && fixturesSouthAmerica.liga_arg_2 && state.standingsSouthAmerica?.liga_arg_2) {
    fixturesSouthAmerica.liga_arg_2 = syncPrimeraNacionalPlayoffBrackets(
      fixturesSouthAmerica.liga_arg_2,
      state.standingsSouthAmerica.liga_arg_2,
      state.clubs || []
    );
  }
  if (shouldSync('liga_chi_2') && fixturesSouthAmerica.liga_chi_2 && state.standingsSouthAmerica?.liga_chi_2) {
    fixturesSouthAmerica.liga_chi_2 = syncChilePrimeraBPlayoffBrackets(
      fixturesSouthAmerica.liga_chi_2,
      state.standingsSouthAmerica.liga_chi_2,
      state.clubs || []
    );
  }
  if (shouldSync('liga_col') && fixturesSouthAmerica.liga_col && state.standingsSouthAmerica?.liga_col) {
    fixturesSouthAmerica.liga_col = syncColombiaPlayoffBrackets(
      fixturesSouthAmerica.liga_col,
      state.standingsSouthAmerica.liga_col,
      state.clubs || []
    );
  }
  if (shouldSync('liga_col_2') && fixturesSouthAmerica.liga_col_2 && state.standingsSouthAmerica?.liga_col_2) {
    fixturesSouthAmerica.liga_col_2 = syncColombiaBPlayoffBrackets(
      fixturesSouthAmerica.liga_col_2,
      state.standingsSouthAmerica.liga_col_2,
      state.clubs || []
    );
  }
  if (shouldSync('liga_equ') && fixturesSouthAmerica.liga_equ && state.standingsSouthAmerica?.liga_equ) {
    fixturesSouthAmerica.liga_equ = syncEcuadorPlayoffBrackets(
      fixturesSouthAmerica.liga_equ,
      state.standingsSouthAmerica.liga_equ,
      state.clubs || []
    );
  }
  if (shouldSync('liga_equ_2') && fixturesSouthAmerica.liga_equ_2 && state.standingsSouthAmerica?.liga_equ_2) {
    fixturesSouthAmerica.liga_equ_2 = syncEcuadorBHexagonals(
      fixturesSouthAmerica.liga_equ_2,
      state.standingsSouthAmerica.liga_equ_2,
      state.clubs || []
    );
  }

  // 12. MLS (EUA/Canadá) Audi MLS Cup Playoffs
  const fixturesWorldLeagues: Partial<Record<WorldLeagueId, Fixture[]>> = {
    ...(state.fixturesWorldLeagues || {}),
  };
  if (shouldSync('usa_mls') && fixturesWorldLeagues.usa_mls && state.standingsWorldLeagues?.usa_mls) {
    fixturesWorldLeagues.usa_mls = syncMlsPlayoffBracket(
      fixturesWorldLeagues.usa_mls,
      state.standingsWorldLeagues.usa_mls,
      state.clubs || []
    );
  }
  if (shouldSync('sud_premier') && fixturesWorldLeagues.sud_premier && state.standingsWorldLeagues?.sud_premier) {
    fixturesWorldLeagues.sud_premier = syncSudanPlayoffBracket(
      fixturesWorldLeagues.sud_premier,
      state.standingsWorldLeagues.sud_premier,
      state.clubs || []
    );
  }
  if (shouldSync('nzl_national') && fixturesWorldLeagues.nzl_national) {
    fixturesWorldLeagues.nzl_national = syncNewZealandLeagueBracket(
      fixturesWorldLeagues.nzl_national,
      state.standingsWorldLeagues?.nzl_national,
      state.clubs || []
    );
  }

  // 13. Copas Nacionais da América do Norte, Ásia/Rússia & África
  const worldCupsSynced = touchedAnyWlCup
    ? syncWorldCupsKnockoutBrackets({
        fixturesWorldCups: state.fixturesWorldCups,
        clubs: state.clubs,
      })
    : state.fixturesWorldCups;

  // 14. Brasileirão Série B · Playoff de Acesso (3º ao 6º)
  const serieB = shouldSync('serie_b') && state.fixturesB
    ? syncSerieBPlayoffBracket(state.fixturesB, state.standingsB)
    : state.fixturesB;

  // 15. Brasileirão Série C · Playoff de Acesso (4º ao 7º)
  const serieC = shouldSync('serie_c') && state.fixturesC
    ? syncSerieCPlayoffBracket(state.fixturesC, state.standingsC)
    : state.fixturesC;

  return {
    fixturesCopaBrasil: cdb,
    fixturesLibertadores: lib,
    standingsLibertadores: libStandingsSynced,
    fixturesSulamericana: sula,
    standingsSulamericana: sulaStandingsSynced,
    fixturesEstadual: est,
    fixturesCopaNordeste: cne,
    fixturesCopaVerde: cv,
    ...(serieB ? { fixturesB: serieB } : {}),
    ...(serieC ? { fixturesC: serieC } : {}),
    fixturesD: serieD,
    fixturesIntercontinental: intercont,
    fixturesChampionsLeague: ucl,
    fixturesEuropaLeague: uel,
    fixturesConferenceLeague: uecl,
    fixturesCopaInternacional: cint,
    fixturesConcacafChampions: concacaf,
    fixturesAfcChampions: afc,
    fixturesAfcChampionsTwo: afc2,
    fixturesCafChampions: caf,
    fixturesCafConfederation: caf2,
    fixturesOfcChampions: ofc,
    fixturesLeaguesCup: lc,
    fixturesSuperMundial: smwc,
    ...(state.fixturesSouthAmerica ? { fixturesSouthAmerica } : {}),
    ...(state.fixturesEurope ? { fixturesEurope } : {}),
    ...(state.fixturesWorldLeagues ? { fixturesWorldLeagues } : {}),
    fixturesEuropeanCups: europeanCupsSynced,
    fixturesSouthAmericanCups: southAmericanCupsSynced,
    fixturesWorldCups: worldCupsSynced,
    fixturesEngCommunityShield: englishCupsSynced.fixturesEngCommunityShield,
    fixturesEngEflCup: englishCupsSynced.fixturesEngEflCup,
    fixturesEngFaCup: englishCupsSynced.fixturesEngFaCup,
  };
}

/**
 * Collects all unplayed CPU fixtures across ALL championships (Brazil, South America, Europe & FIFA)
 * that should be played simultaneously alongside `userFixture` on this matchday/round.
 */
export function getSimultaneousMatchdayFixtures(
  state: GameSave,
  userFixture: Fixture
): Fixture[] {
  const matchDate = userFixture.date || state.currentDate;
  const isUserMatchClassicLeague = CLASSIC_LEAGUES_38.includes(userFixture.competition);

  const allPools: Fixture[] = [
    ...state.fixturesA,
    ...state.fixturesB,
    ...(state.fixturesC || []),
    ...(state.fixturesD || []),
    ...(state.fixturesSupercopa || []),
    ...(state.fixturesRecopa || []),
    ...(state.fixturesLibertadores || []),
    ...(state.fixturesSulamericana || []),
    ...(state.fixturesCopaBrasil || []),
    ...(state.fixturesEstadual || []),
    ...(state.fixturesCopaNordeste || []),
    ...(state.fixturesCopaVerde || []),
    ...(state.fixturesIntercontinental || []),
    ...flattenSouthAmericaFixtures(state.fixturesSouthAmerica),
    ...flattenEuropeFixtures(state.fixturesEurope),
    ...flattenWorldLeaguesFixtures(state.fixturesWorldLeagues),
    ...(state.fixturesChampionsLeague || []),
    ...(state.fixturesEuropaLeague || []),
    ...(state.fixturesConferenceLeague || []),
    ...(state.fixturesUefaSupercup || []),
    ...(state.fixturesCopaInternacional || []),
    ...(state.fixturesConcacafChampions || []),
    ...(state.fixturesAfcChampions || []),
    ...(state.fixturesAfcChampionsTwo || []),
    ...(state.fixturesCafChampions || []),
    ...(state.fixturesCafConfederation || []),
    ...(state.fixturesOfcChampions || []),
    ...(state.fixturesLeaguesCup || []),
    ...(state.fixturesSuperMundial || []),
    ...(state.fixturesEngCommunityShield || []),
    ...(state.fixturesEngEflCup || []),
    ...(state.fixturesEngFaCup || []),
    ...flattenEuropeanCupsFixtures(state.fixturesEuropeanCups),
    ...flattenSouthAmericanCupsFixtures(state.fixturesSouthAmericanCups),
    ...flattenWorldCupsFixtures(state.fixturesWorldCups),
  ];

  const simultaneousCpu = allPools.filter((f) => {
    if (f.played || f.id === userFixture.id) return false;
    if (
      f.homeTeamId === 'tbd' ||
      f.awayTeamId === 'tbd' ||
      f.homeTeamId.startsWith('TBD') ||
      f.awayTeamId.startsWith('TBD')
    ) {
      return false;
    }
    // Never auto-simulate another match of the user's own club!
    if (f.homeTeamId === state.userClubId || f.awayTeamId === state.userClubId) return false;

    // Same competition & round as user's current match (only fixtures scheduled on or before matchDate)
    if (
      f.competition === userFixture.competition &&
      f.round === userFixture.round &&
      (!f.date || f.date <= matchDate)
    ) {
      return true;
    }

    // If user is playing a 38-round National League round R, keep A/B/C synchronized up to matchDate
    if (
      isUserMatchClassicLeague &&
      CLASSIC_LEAGUES_38.includes(f.competition) &&
      f.round <= userFixture.round &&
      (!f.date || f.date <= matchDate)
    ) {
      return true;
    }

    // Include any CPU match across any tournament scheduled on or before matchDate
    if (f.date && f.date <= matchDate) {
      return true;
    }

    return false;
  });

  return [userFixture, ...simultaneousCpu];
}

/**
 * Applies a batch of completed fixtures into all competition fixture arrays on GameSave.
 */
export function mergeCompletedFixturesIntoState(
  state: Pick<
    GameSave,
    | 'fixturesA'
    | 'fixturesB'
    | 'fixturesC'
    | 'fixturesD'
    | 'fixturesSupercopa'
    | 'fixturesRecopa'
    | 'fixturesLibertadores'
    | 'fixturesSulamericana'
    | 'fixturesCopaBrasil'
    | 'fixturesEstadual'
    | 'fixturesCopaNordeste'
    | 'fixturesCopaVerde'
    | 'fixturesIntercontinental'
    | 'fixturesSouthAmerica'
    | 'fixturesEurope'
    | 'fixturesWorldLeagues'
    | 'fixturesChampionsLeague'
    | 'fixturesEuropaLeague'
    | 'fixturesConferenceLeague'
    | 'fixturesUefaSupercup'
    | 'fixturesCopaInternacional'
    | 'fixturesConcacafChampions'
    | 'fixturesAfcChampions'
    | 'fixturesAfcChampionsTwo'
    | 'fixturesCafChampions'
    | 'fixturesCafConfederation'
    | 'fixturesOfcChampions'
    | 'fixturesLeaguesCup'
    | 'fixturesSuperMundial'
    | 'fixturesEngCommunityShield'
    | 'fixturesEngEflCup'
    | 'fixturesEngFaCup'
    | 'fixturesEuropeanCups'
    | 'fixturesSouthAmericanCups'
    | 'fixturesWorldCups'
  >,
  completedFixtures: Fixture[]
) {
  const completedMap = new Map<string, Fixture>();
  const touchedComps = new Set<CompetitionType>();
  for (let i = 0; i < completedFixtures.length; i++) {
    const f = completedFixtures[i];
    completedMap.set(f.id, f);
    touchedComps.add(f.competition);
  }

  const replaceList = (list: Fixture[] = [], comp?: CompetitionType): Fixture[] => {
    if (list.length === 0) return list;
    if (comp && !touchedComps.has(comp)) return list;
    let next: Fixture[] | null = null;
    for (let i = 0; i < list.length; i++) {
      const f = list[i];
      const replacement = completedMap.get(f.id);
      if (replacement && replacement !== f) {
        if (!next) next = list.slice();
        next[i] = replacement;
      }
    }
    return next || list;
  };

  const replacePoolRecord = <K extends CompetitionType>(
    record: Partial<Record<K, Fixture[]>> | undefined,
    keys: readonly K[]
  ): Partial<Record<K, Fixture[]>> => {
    if (!record) return {};
    let nextRecord: Partial<Record<K, Fixture[]>> | null = null;
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (!touchedComps.has(k)) continue;
      const list = record[k];
      if (!list) continue;
      const updated = replaceList(list, k);
      if (updated !== list) {
        if (!nextRecord) nextRecord = { ...record };
        nextRecord[k] = updated;
      }
    }
    return nextRecord || record;
  };

  const fixturesSouthAmerica = replacePoolRecord<SouthAmericanLeagueId>(
    state.fixturesSouthAmerica,
    SOUTH_AMERICAN_LEAGUE_IDS
  );
  const fixturesEurope = replacePoolRecord<EuropeanLeagueId>(
    state.fixturesEurope,
    EUROPEAN_LEAGUE_IDS
  );
  const fixturesEuropeanCups = replacePoolRecord<EuropeanCupId>(
    state.fixturesEuropeanCups,
    EUROPEAN_CUP_IDS
  );
  const fixturesSouthAmericanCups = replacePoolRecord<SouthAmericanCupId>(
    state.fixturesSouthAmericanCups,
    SOUTH_AMERICAN_CUP_IDS
  );
  const fixturesWorldLeagues = replacePoolRecord<WorldLeagueId>(
    state.fixturesWorldLeagues,
    WORLD_LEAGUE_IDS
  );
  const fixturesWorldCups = replacePoolRecord<WorldCupId>(
    state.fixturesWorldCups,
    WORLD_CUP_IDS
  );

  return {
    fixturesA: replaceList(state.fixturesA, 'serie_a'),
    fixturesB: replaceList(state.fixturesB, 'serie_b'),
    fixturesC: replaceList(state.fixturesC || [], 'serie_c'),
    fixturesD: replaceList(state.fixturesD || [], 'serie_d'),
    fixturesSupercopa: replaceList(state.fixturesSupercopa || [], 'supercopa_brasil'),
    fixturesRecopa: replaceList(state.fixturesRecopa || [], 'recopa_sulamericana'),
    fixturesLibertadores: replaceList(state.fixturesLibertadores || [], 'libertadores'),
    fixturesSulamericana: replaceList(state.fixturesSulamericana || [], 'sulamericana'),
    fixturesCopaBrasil: replaceList(state.fixturesCopaBrasil || [], 'copa_brasil'),
    fixturesEstadual: replaceList(state.fixturesEstadual || [], 'estadual'),
    fixturesCopaNordeste: replaceList(state.fixturesCopaNordeste || [], 'copa_nordeste'),
    fixturesCopaVerde: replaceList(state.fixturesCopaVerde || [], 'copa_verde'),
    fixturesIntercontinental: replaceList(state.fixturesIntercontinental || [], 'intercontinental'),
    fixturesSouthAmerica,
    fixturesEurope,
    fixturesEuropeanCups,
    fixturesSouthAmericanCups,
    fixturesWorldLeagues,
    fixturesWorldCups,
    fixturesChampionsLeague: replaceList(state.fixturesChampionsLeague || [], 'champions_league'),
    fixturesEuropaLeague: replaceList(state.fixturesEuropaLeague || [], 'europa_league'),
    fixturesConferenceLeague: replaceList(state.fixturesConferenceLeague || [], 'conference_league'),
    fixturesUefaSupercup: replaceList(state.fixturesUefaSupercup || [], 'uefa_supercup'),
    fixturesCopaInternacional: replaceList(state.fixturesCopaInternacional || [], 'copa_internacional'),
    fixturesConcacafChampions: replaceList(state.fixturesConcacafChampions || [], 'concacaf_champions'),
    fixturesAfcChampions: replaceList(state.fixturesAfcChampions || [], 'afc_champions'),
    fixturesAfcChampionsTwo: replaceList(state.fixturesAfcChampionsTwo || [], 'afc_champions_2'),
    fixturesCafChampions: replaceList(state.fixturesCafChampions || [], 'caf_champions'),
    fixturesCafConfederation: replaceList(state.fixturesCafConfederation || [], 'caf_confederation'),
    fixturesOfcChampions: replaceList(state.fixturesOfcChampions || [], 'ofc_champions'),
    fixturesLeaguesCup: replaceList(state.fixturesLeaguesCup || [], 'leagues_cup'),
    fixturesSuperMundial: replaceList(state.fixturesSuperMundial || [], 'super_mundial_clubes'),
    fixturesEngCommunityShield: replaceList(state.fixturesEngCommunityShield || [], 'eng_community_shield'),
    fixturesEngEflCup: replaceList(state.fixturesEngEflCup || [], 'eng_efl_cup'),
    fixturesEngFaCup: replaceList(state.fixturesEngFaCup || [], 'eng_fa_cup'),
  };
}

function isFixtureInFinishingHemisphere(
  f: Fixture,
  hemisphere: 'SA_BR' | 'EU' | 'ALL'
): boolean {
  if (hemisphere === 'ALL') return true;
  const comp = f.competition;
  const isEuPool =
    isEuropeanLeague(comp) ||
    isEuropeanCup(comp) ||
    comp === 'champions_league' ||
    comp === 'europa_league' ||
    comp === 'conference_league' ||
    comp === 'uefa_supercup' ||
    comp === 'eng_community_shield' ||
    comp === 'eng_efl_cup' ||
    comp === 'eng_fa_cup' ||
    comp === 'afc_champions' ||
    comp === 'afc_champions_2' ||
    comp === 'caf_champions' ||
    comp === 'caf_confederation' ||
    comp === 'ofc_champions' ||
    (isWorldLeague(comp) && isSplitYearWorldLeague(comp)) ||
    (isWorldCup(comp) && SPLIT_YEAR_WORLD_CUP_IDS.includes(comp as WorldCupId));

  return hemisphere === 'EU' ? isEuPool : !isEuPool;
}

function buildFallbackSyntheticClub(clubId: string, templateClub?: Club): Club {
  const baseSquad = (templateClub?.squad || []).slice(0, 18).map((p, idx) => ({
    ...p,
    id: `${clubId}_synth_p${idx}`,
    overall: 70,
    condition: 95,
    injuredWeeks: 0,
    injuryDaysRemaining: 0,
    suspended: false,
    yellowCards: 0,
    goals: 0,
    assists: 0,
    matchesPlayed: 0,
    competitionDisciplinary: undefined,
  }));

  return {
    ...(templateClub || ({} as Club)),
    id: clubId,
    name: clubId,
    shortName: clubId.slice(0, 3).toUpperCase(),
    reputation: 3,
    squad: baseSquad,
  };
}

export interface SimulateCpuFixturesOptions {
  /**
   * When true, if any wave unlocks an unplayed user fixture dated earlier than `cutoffDate`
   * (e.g. a newly unlocked knockout tie), simulation clamps `cutoffDate` and `currentDate`
   * to that fixture's date so the user NEVER jumps over a newly unlocked match.
   */
  stopAtUserFixture?: boolean;
  /**
   * Lower bound when clamping `currentDate` during `stopAtUserFixture` so the calendar never moves backwards.
   */
  minCurrentDate?: string;
  /**
   * At season end, forces every remaining unplayed CPU fixture in the finishing hemisphere's
   * competitions (group stages and knockouts) to complete even if rescheduled slightly past `cutoffDate`.
   */
  finishHemispherePools?: 'SA_BR' | 'EU' | 'ALL';
  /**
   * When true (used strictly during initial Day-1 save creation pre-simulation),
   * populates standings and player match stats without shifting any club's overall.
   */
  skipDynamicRatings?: boolean;
  /**
   * When true, defers cross-competition conflict resolution to a single pass
   * after all chronological waves finish (much faster during batch pre-sim).
   */
  deferScheduleConflictResolution?: boolean;
}

/**
 * Simulates all unplayed CPU fixtures scheduled on or before `cutoffDate`,
 * credits CPU player stats, updates dynamic brackets, and recomputes all standings tables!
 * Iterates chronologically wave-by-wave so multi-stage cup progressions resolve in order.
 */
export function simulateCpuFixturesUpToDate(
  state: GameSave,
  cutoffDate: string,
  includeCurrentDate: boolean = true,
  options?: SimulateCpuFixturesOptions
): GameSave {
  let workingState = { ...state };
  let effectiveCutoffDate = cutoffDate;
  let effectiveIncludeCurrentDate = includeCurrentDate;
  const stopAtUserFixture = Boolean(options?.stopAtUserFixture);
  const deferScheduleConflictResolution = Boolean(options?.deferScheduleConflictResolution);
  const minCurrentDate = options?.minCurrentDate || state.currentDate;
  const finishHemispherePools = options?.finishHemispherePools;

  const isRealTeam = (id?: string): boolean =>
    Boolean(id && id !== 'tbd' && !id.startsWith('TBD'));

  const isCupOrGroupedUnlockFixture = (f: Fixture): boolean =>
    f.competition === 'copa_brasil' ||
    f.competition === 'libertadores' ||
    f.competition === 'sulamericana' ||
    f.competition === 'copa_internacional' ||
    f.competition === 'concacaf_champions' ||
    f.competition === 'afc_champions' ||
    f.competition === 'afc_champions_2' ||
    f.competition === 'caf_champions' ||
    f.competition === 'caf_confederation' ||
    f.competition === 'ofc_champions' ||
    f.competition === 'leagues_cup' ||
    f.competition === 'estadual' ||
    f.competition === 'copa_nordeste' ||
    f.competition === 'copa_verde' ||
    f.competition === 'serie_d' ||
    f.competition === 'intercontinental' ||
    f.competition === 'super_mundial_clubes' ||
    f.competition === 'champions_league' ||
    f.competition === 'europa_league' ||
    f.competition === 'conference_league' ||
    f.competition === 'supercopa_brasil' ||
    f.competition === 'recopa_sulamericana' ||
    f.competition === 'uefa_supercup' ||
    f.competition === 'eng_community_shield' ||
    f.competition === 'eng_fa_cup' ||
    f.competition === 'eng_efl_cup' ||
    f.id.startsWith('serie_b_playoff_') ||
    (f.competition === 'serie_b' && f.round >= 38) ||
    f.id.startsWith('serie_c_playoff_') ||
    (f.competition === 'serie_c' && f.round >= 46) ||
    f.id.startsWith('ger_bundesliga2_playoff_') ||
    ((f.competition === 'ger_bundesliga' || f.competition === 'ger_bundesliga2') && f.round >= 34) ||
    f.id.startsWith('por_liga2_playoff_') ||
    ((f.competition === 'por_primeira' || f.competition === 'por_liga2') && f.round >= 34) ||
    isEersteDivisiePlayoffFixture(f) ||
    (f.competition === 'ned_eerste' && f.round >= 38) ||
    isChallengerProPlayoffFixture(f) ||
    (f.competition === 'bel_challenger_pro' && f.round >= 30) ||
    f.id.startsWith('fra_ligue2_playoff_') ||
    ((f.competition === 'fra_ligue1' || f.competition === 'fra_ligue2') && f.round >= 34) ||
    f.id.startsWith('esp_laliga2_playoff_') ||
    (f.competition === 'esp_laliga2' && f.round >= 42) ||
    f.id.startsWith('ita_serie_b_playoff_') ||
    (f.competition === 'ita_serie_b' && f.round >= 38) ||
    isMlsPlayoffFixture(f) ||
    isSudanPlayoffFixture(f) ||
    isArgentinaPlayoffFixture(f) ||
    (f.competition === 'liga_arg' && (f.round === 15 || f.round === 30)) ||
    isPrimeraNacionalPlayoffFixture(f) ||
    (f.competition === 'liga_arg_2' && f.round === 36) ||
    isChilePrimeraBPlayoffFixture(f) ||
    (f.competition === 'liga_chi_2' && f.round === 30) ||
    isColombiaPlayoffFixture(f) ||
    (f.competition === 'liga_col' && (f.round === 19 || f.round === 46)) ||
    isColombiaBPlayoffFixture(f) ||
    (f.competition === 'liga_col_2' && (f.round === 15 || f.round === 38)) ||
    isEcuadorPlayoffFixture(f) ||
    isEcuadorRelegationQuadFixture(f) ||
    isEcuadorCopaLigaFixture(f) ||
    (f.competition === 'liga_equ' && (f.round === 15 || f.round === 30)) ||
    isEcuadorBPlayoffFixture(f) ||
    (f.competition === 'liga_equ_2' && f.round === 22) ||
    isEuropeanCup(f.competition) ||
    isSouthAmericanCup(f.competition) ||
    isWorldCup(f.competition);

  const collectAllPools = (s: GameSave): Fixture[] => [
    ...s.fixturesA,
    ...s.fixturesB,
    ...(s.fixturesC || []),
    ...(s.fixturesD || []),
    ...(s.fixturesSupercopa || []),
    ...(s.fixturesRecopa || []),
    ...(s.fixturesLibertadores || []),
    ...(s.fixturesSulamericana || []),
    ...(s.fixturesCopaBrasil || []),
    ...(s.fixturesEstadual || []),
    ...(s.fixturesCopaNordeste || []),
    ...(s.fixturesCopaVerde || []),
    ...(s.fixturesIntercontinental || []),
    ...flattenSouthAmericaFixtures(s.fixturesSouthAmerica),
    ...flattenEuropeFixtures(s.fixturesEurope),
    ...flattenWorldLeaguesFixtures(s.fixturesWorldLeagues),
    ...(s.fixturesChampionsLeague || []),
    ...(s.fixturesEuropaLeague || []),
    ...(s.fixturesConferenceLeague || []),
    ...(s.fixturesUefaSupercup || []),
    ...(s.fixturesCopaInternacional || []),
    ...(s.fixturesConcacafChampions || []),
    ...(s.fixturesAfcChampions || []),
    ...(s.fixturesAfcChampionsTwo || []),
    ...(s.fixturesCafChampions || []),
    ...(s.fixturesCafConfederation || []),
    ...(s.fixturesOfcChampions || []),
    ...(s.fixturesLeaguesCup || []),
    ...(s.fixturesSuperMundial || []),
    ...(s.fixturesEngCommunityShield || []),
    ...(s.fixturesEngEflCup || []),
    ...(s.fixturesEngFaCup || []),
    ...flattenEuropeanCupsFixtures(s.fixturesEuropeanCups),
    ...flattenSouthAmericanCupsFixtures(s.fixturesSouthAmericanCups),
    ...flattenWorldCupsFixtures(s.fixturesWorldCups),
  ];

  let anyFixturesSimulated = false;
  let pendingScheduleConflictCheck = false;
  let cachedClubsSource: Club[] | null = null;
  let cachedClubsMap: Map<string, Club> | null = null;
  const syncCachedClubsMap = (nextClubs: Club[]): Map<string, Club> => {
    if (!cachedClubsMap || !cachedClubsSource || cachedClubsSource.length !== nextClubs.length) {
      cachedClubsMap = new Map<string, Club>(withWorldGuestClubs(nextClubs).map((c) => [c.id, c]));
      cachedClubsSource = nextClubs;
      return cachedClubsMap;
    }
    if (nextClubs !== cachedClubsSource) {
      for (let i = 0; i < nextClubs.length; i++) {
        if (nextClubs[i] !== cachedClubsSource[i]) {
          cachedClubsMap.set(nextClubs[i].id, nextClubs[i]);
        }
      }
      cachedClubsSource = nextClubs;
    }
    return cachedClubsMap;
  };

  // Helper to detect whether syncDynamicKnockoutBrackets actually assigned any new team slots
  const didBracketsChange = (
    prevState: GameSave,
    nextBrackets: ReturnType<typeof syncDynamicKnockoutBrackets>
  ): boolean => {
    const checkFlat = (a?: Fixture[], b?: Fixture[]): boolean => {
      if (a === b) return false;
      if (!a || !b || a.length !== b.length) return true;
      for (let i = 0; i < a.length; i++) {
        if (a[i].homeTeamId !== b[i].homeTeamId || a[i].awayTeamId !== b[i].awayTeamId) {
          return true;
        }
      }
      return false;
    };
    const checkRecord = (
      a?: Partial<Record<string, Fixture[]>>,
      b?: Partial<Record<string, Fixture[]>>
    ): boolean => {
      if (a === b) return false;
      if (!a || !b) return true;
      const keys = Object.keys(b);
      for (let i = 0; i < keys.length; i++) {
        if (checkFlat(a[keys[i]], b[keys[i]])) return true;
      }
      return false;
    };

    return (
      checkFlat(prevState.fixturesCopaBrasil, nextBrackets.fixturesCopaBrasil) ||
      checkFlat(prevState.fixturesLibertadores, nextBrackets.fixturesLibertadores) ||
      checkFlat(prevState.fixturesSulamericana, nextBrackets.fixturesSulamericana) ||
      checkFlat(prevState.fixturesEstadual, nextBrackets.fixturesEstadual) ||
      checkFlat(prevState.fixturesCopaNordeste, nextBrackets.fixturesCopaNordeste) ||
      checkFlat(prevState.fixturesCopaVerde, nextBrackets.fixturesCopaVerde) ||
      checkFlat(prevState.fixturesB, nextBrackets.fixturesB) ||
      checkFlat(prevState.fixturesC, nextBrackets.fixturesC) ||
      checkFlat(prevState.fixturesD, nextBrackets.fixturesD) ||
      checkFlat(prevState.fixturesIntercontinental, nextBrackets.fixturesIntercontinental) ||
      checkFlat(prevState.fixturesChampionsLeague, nextBrackets.fixturesChampionsLeague) ||
      checkFlat(prevState.fixturesEuropaLeague, nextBrackets.fixturesEuropaLeague) ||
      checkFlat(prevState.fixturesConferenceLeague, nextBrackets.fixturesConferenceLeague) ||
      checkFlat(prevState.fixturesCopaInternacional, nextBrackets.fixturesCopaInternacional) ||
      checkFlat(prevState.fixturesConcacafChampions, nextBrackets.fixturesConcacafChampions) ||
      checkFlat(prevState.fixturesAfcChampions, nextBrackets.fixturesAfcChampions) ||
      checkFlat(prevState.fixturesAfcChampionsTwo, nextBrackets.fixturesAfcChampionsTwo) ||
      checkFlat(prevState.fixturesCafChampions, nextBrackets.fixturesCafChampions) ||
      checkFlat(prevState.fixturesCafConfederation, nextBrackets.fixturesCafConfederation) ||
      checkFlat(prevState.fixturesOfcChampions, nextBrackets.fixturesOfcChampions) ||
      checkFlat(prevState.fixturesLeaguesCup, nextBrackets.fixturesLeaguesCup) ||
      checkFlat(prevState.fixturesSuperMundial, nextBrackets.fixturesSuperMundial) ||
      checkFlat(prevState.fixturesEngCommunityShield, nextBrackets.fixturesEngCommunityShield) ||
      checkFlat(prevState.fixturesEngEflCup, nextBrackets.fixturesEngEflCup) ||
      checkFlat(prevState.fixturesEngFaCup, nextBrackets.fixturesEngFaCup) ||
      checkRecord(prevState.fixturesEuropeanCups, nextBrackets.fixturesEuropeanCups) ||
      checkRecord(prevState.fixturesSouthAmericanCups, nextBrackets.fixturesSouthAmericanCups) ||
      checkRecord(prevState.fixturesSouthAmerica, nextBrackets.fixturesSouthAmerica) ||
      checkRecord(prevState.fixturesEurope, nextBrackets.fixturesEurope) ||
      checkRecord(prevState.fixturesWorldLeagues, nextBrackets.fixturesWorldLeagues) ||
      checkRecord(prevState.fixturesWorldCups, nextBrackets.fixturesWorldCups)
    );
  };

  // Up to 300 chronological waves, batching pure round-robin league games up to the next cup matchday
  for (let pass = 0; pass < 300; pass++) {
    // On pass 0, sync brackets once (standings are already up to date from prior rounds)
    // and only trigger full-world conflict resolution if a bracket actually unlocked new teams!
    if (pass === 0) {
      const preBrackets = syncDynamicKnockoutBrackets({
        clubs: workingState.clubs,
        currentDate: effectiveCutoffDate,
        fixturesCopaBrasil: workingState.fixturesCopaBrasil || [],
        fixturesLibertadores: workingState.fixturesLibertadores || [],
        fixturesSulamericana: workingState.fixturesSulamericana || [],
        fixturesEstadual: workingState.fixturesEstadual || [],
        fixturesCopaNordeste: workingState.fixturesCopaNordeste || [],
        fixturesCopaVerde: workingState.fixturesCopaVerde || [],
        fixturesB: workingState.fixturesB || [],
        fixturesC: workingState.fixturesC || [],
        fixturesD: workingState.fixturesD || [],
        fixturesIntercontinental: workingState.fixturesIntercontinental || [],
        fixturesChampionsLeague: workingState.fixturesChampionsLeague || [],
        fixturesEuropaLeague: workingState.fixturesEuropaLeague || [],
        fixturesConferenceLeague: workingState.fixturesConferenceLeague || [],
        fixturesCopaInternacional: workingState.fixturesCopaInternacional || [],
        fixturesConcacafChampions: workingState.fixturesConcacafChampions || [],
        fixturesAfcChampions: workingState.fixturesAfcChampions || [],
        fixturesAfcChampionsTwo: workingState.fixturesAfcChampionsTwo || [],
        fixturesCafChampions: workingState.fixturesCafChampions || [],
        fixturesCafConfederation: workingState.fixturesCafConfederation || [],
        fixturesOfcChampions: workingState.fixturesOfcChampions || [],
        fixturesLeaguesCup: workingState.fixturesLeaguesCup || [],
        fixturesSuperMundial: workingState.fixturesSuperMundial || [],
        fixturesEngCommunityShield: workingState.fixturesEngCommunityShield,
        fixturesEngEflCup: workingState.fixturesEngEflCup,
        fixturesEngFaCup: workingState.fixturesEngFaCup,
        fixturesEuropeanCups: workingState.fixturesEuropeanCups,
        fixturesSouthAmericanCups: workingState.fixturesSouthAmericanCups,
        fixturesSouthAmerica: workingState.fixturesSouthAmerica,
        fixturesEurope: workingState.fixturesEurope,
        fixturesWorldLeagues: workingState.fixturesWorldLeagues,
        fixturesWorldCups: workingState.fixturesWorldCups,
        standingsLibertadores: workingState.standingsLibertadores || [],
        standingsSulamericana: workingState.standingsSulamericana || [],
        standingsEstadual: workingState.standingsEstadual || [],
        standingsCopaNordeste: workingState.standingsCopaNordeste,
        standingsCopaVerde: workingState.standingsCopaVerde,
        standingsB: workingState.standingsB,
        standingsC: workingState.standingsC,
        standingsD: workingState.standingsD,
        standingsChampionsLeague: workingState.standingsChampionsLeague,
        standingsEuropaLeague: workingState.standingsEuropaLeague,
        standingsConferenceLeague: workingState.standingsConferenceLeague,
        standingsCopaInternacional: workingState.standingsCopaInternacional,
        standingsAfcChampions: workingState.standingsAfcChampions,
        standingsAfcChampionsTwo: workingState.standingsAfcChampionsTwo,
        standingsCafChampions: workingState.standingsCafChampions,
        standingsCafConfederation: workingState.standingsCafConfederation,
        standingsOfcChampions: workingState.standingsOfcChampions,
        standingsLeaguesCup: workingState.standingsLeaguesCup,
        standingsSuperMundial: workingState.standingsSuperMundial,
        standingsSouthAmerica: workingState.standingsSouthAmerica,
        standingsEurope: workingState.standingsEurope,
        standingsWorldLeagues: workingState.standingsWorldLeagues,
      });

      if (didBracketsChange(workingState, preBrackets)) {
        if (deferScheduleConflictResolution) {
          workingState = {
            ...workingState,
            ...preBrackets,
          };
          pendingScheduleConflictCheck = true;
        } else {
          workingState = resolveCrossCompetitionScheduleConflicts({
            ...workingState,
            ...preBrackets,
          });
        }
      }
    }

    const allPools = collectAllPools(workingState);

    // If a newly unlocked user match falls earlier than our jump target, stop at its date
    // so the user ALWAYS plays every group-stage and knockout fixture in chronological order!
    let hasPendingUserFixture = false;
    if (stopAtUserFixture) {
      let earliestUserDate: string | undefined;
      for (let i = 0; i < allPools.length; i++) {
        const f = allPools[i];
        if (
          !f.played &&
          f.date &&
          (f.homeTeamId === workingState.userClubId || f.awayTeamId === workingState.userClubId) &&
          isRealTeam(f.homeTeamId) &&
          isRealTeam(f.awayTeamId)
        ) {
          if (!earliestUserDate || f.date < earliestUserDate) {
            earliestUserDate = f.date;
          }
        }
      }

      if (earliestUserDate) {
        hasPendingUserFixture = true;
        if (
          earliestUserDate < effectiveCutoffDate ||
          (earliestUserDate === effectiveCutoffDate && effectiveIncludeCurrentDate)
        ) {
          effectiveCutoffDate = earliestUserDate;
          effectiveIncludeCurrentDate = false;
        }
        const clampedCurrent =
          minCurrentDate && earliestUserDate < minCurrentDate ? minCurrentDate : earliestUserDate;
        if (workingState.currentDate && workingState.currentDate > clampedCurrent) {
          workingState = {
            ...workingState,
            currentDate: clampedCurrent,
          };
        }
      }
    }

    const dueCpuFixtures: Fixture[] = [];
    for (let i = 0; i < allPools.length; i++) {
      const f = allPools[i];
      if (f.played) continue;
      if (f.homeTeamId === workingState.userClubId || f.awayTeamId === workingState.userClubId) {
        continue;
      }
      if (!isRealTeam(f.homeTeamId) || !isRealTeam(f.awayTeamId)) {
        continue;
      }

      if (
        finishHemispherePools &&
        !hasPendingUserFixture &&
        isFixtureInFinishingHemisphere(f, finishHemispherePools)
      ) {
        dueCpuFixtures.push(f);
        continue;
      }

      if (f.date) {
        const dateDue = effectiveIncludeCurrentDate
          ? f.date <= effectiveCutoffDate
          : f.date < effectiveCutoffDate;
        if (dateDue) {
          dueCpuFixtures.push(f);
        }
      } else if (CLASSIC_LEAGUES_38.includes(f.competition) && f.round < workingState.currentRound) {
        dueCpuFixtures.push(f);
      }
    }

    if (dueCpuFixtures.length === 0) {
      break;
    }

    dueCpuFixtures.sort((a, b) => (a.date || '').localeCompare(b.date || ''));

    const earliestCupDue = dueCpuFixtures.find((f) => isCupOrGroupedUnlockFixture(f));
    const waveCutoffDate = earliestCupDue?.date || effectiveCutoffDate;
    const waveFixtures = !earliestCupDue
      ? dueCpuFixtures
      : dueCpuFixtures.filter((f) => !f.date || f.date <= waveCutoffDate);

    // Build O(1) leg-1 lookup maps only when this wave actually contains 2nd-leg ties
    let leg1ById: Map<string, Fixture> | null = null;
    let leg1ByPair: Map<string, Fixture> | null = null;
    const waveHasLeg2 = waveFixtures.some((f) => f.leg === 2);
    if (waveHasLeg2) {
      leg1ById = new Map<string, Fixture>();
      leg1ByPair = new Map<string, Fixture>();
      const normPhase = (s?: string) => (s || '').replace(/\s*\((ida|volta)\)\s*/gi, '').trim().toLowerCase();
      for (let i = 0; i < allPools.length; i++) {
        const prev = allPools[i];
        if (prev.leg === 1) {
          leg1ById.set(prev.id, prev);
          leg1ByPair.set(
            `${prev.competition}|${normPhase(prev.cupPhase)}|${prev.homeTeamId}|${prev.awayTeamId}`,
            prev
          );
        }
      }
    }

    const clubsMap = syncCachedClubsMap(workingState.clubs);
    const templateClub = workingState.clubs[0];

    const simulatedBatch: Fixture[] = waveFixtures.map((f) => {
      const h = clubsMap.get(f.homeTeamId) || buildFallbackSyntheticClub(f.homeTeamId, templateClub);
      const a = clubsMap.get(f.awayTeamId) || buildFallbackSyntheticClub(f.awayTeamId, templateClub);
      let leg1: Fixture | undefined;
      if (f.leg === 2 && leg1ById && leg1ByPair) {
        const normP = (f.cupPhase || '').replace(/\s*\((ida|volta)\)\s*/gi, '').trim().toLowerCase();
        leg1 =
          leg1ById.get(f.id.replace('_volta', '_ida')) ||
          leg1ByPair.get(
            `${f.competition}|${normP}|${f.awayTeamId}|${f.homeTeamId}`
          );
      }
      return simulateQuickMatch(h, a, f, leg1);
    });

    if (!simulatedBatch.some((f) => f.played)) {
      break;
    }

    anyFixturesSimulated = true;
    const touchedCompetitions = new Set<CompetitionType>();
    let touchedAnyCupOrBracket = false;
    for (let i = 0; i < simulatedBatch.length; i++) {
      const sf = simulatedBatch[i];
      touchedCompetitions.add(sf.competition);
      if (!touchedAnyCupOrBracket && isCupOrGroupedUnlockFixture(sf)) {
        touchedAnyCupOrBracket = true;
      }
    }

    const mergedFixtures = mergeCompletedFixturesIntoState(workingState, simulatedBatch);
    const updatedClubs = creditCpuPlayersFromFixtures(
      workingState.clubs,
      simulatedBatch,
      undefined,
      true,
      Boolean(options?.skipDynamicRatings)
    );

    const passStandings = recomputeAllStandings(
      {
        ...workingState,
        ...mergedFixtures,
      },
      touchedCompetitions
    );

    if (touchedAnyCupOrBracket) {
      const syncedBrackets = syncDynamicKnockoutBrackets({
        clubs: updatedClubs,
        currentDate: waveCutoffDate < effectiveCutoffDate ? waveCutoffDate : effectiveCutoffDate,
        fixturesCopaBrasil: mergedFixtures.fixturesCopaBrasil,
        fixturesLibertadores: mergedFixtures.fixturesLibertadores,
        fixturesSulamericana: mergedFixtures.fixturesSulamericana,
        fixturesEstadual: mergedFixtures.fixturesEstadual,
        fixturesCopaNordeste: mergedFixtures.fixturesCopaNordeste,
        fixturesCopaVerde: mergedFixtures.fixturesCopaVerde,
        fixturesB: mergedFixtures.fixturesB,
        fixturesC: mergedFixtures.fixturesC,
        fixturesD: mergedFixtures.fixturesD,
        fixturesIntercontinental: mergedFixtures.fixturesIntercontinental,
        fixturesChampionsLeague: mergedFixtures.fixturesChampionsLeague,
        fixturesEuropaLeague: mergedFixtures.fixturesEuropaLeague,
        fixturesConferenceLeague: mergedFixtures.fixturesConferenceLeague,
        fixturesCopaInternacional: mergedFixtures.fixturesCopaInternacional,
        fixturesConcacafChampions: mergedFixtures.fixturesConcacafChampions,
        fixturesAfcChampions: mergedFixtures.fixturesAfcChampions,
        fixturesAfcChampionsTwo: mergedFixtures.fixturesAfcChampionsTwo,
        fixturesCafChampions: mergedFixtures.fixturesCafChampions,
        fixturesCafConfederation: mergedFixtures.fixturesCafConfederation,
        fixturesOfcChampions: mergedFixtures.fixturesOfcChampions,
        fixturesLeaguesCup: mergedFixtures.fixturesLeaguesCup,
        fixturesSuperMundial: mergedFixtures.fixturesSuperMundial,
        fixturesEngCommunityShield: mergedFixtures.fixturesEngCommunityShield,
        fixturesEngEflCup: mergedFixtures.fixturesEngEflCup,
        fixturesEngFaCup: mergedFixtures.fixturesEngFaCup,
        fixturesEuropeanCups: mergedFixtures.fixturesEuropeanCups,
        fixturesSouthAmericanCups: mergedFixtures.fixturesSouthAmericanCups,
        fixturesSouthAmerica: mergedFixtures.fixturesSouthAmerica,
        fixturesEurope: mergedFixtures.fixturesEurope,
        fixturesWorldLeagues: mergedFixtures.fixturesWorldLeagues,
        fixturesWorldCups: mergedFixtures.fixturesWorldCups,
        standingsLibertadores: passStandings.standingsLibertadores,
        standingsSulamericana: passStandings.standingsSulamericana,
        standingsEstadual: passStandings.standingsEstadual,
        standingsCopaNordeste: passStandings.standingsCopaNordeste,
        standingsCopaVerde: passStandings.standingsCopaVerde,
        standingsB: passStandings.standingsB,
        standingsC: passStandings.standingsC,
        standingsD: passStandings.standingsD,
        standingsChampionsLeague: passStandings.standingsChampionsLeague,
        standingsEuropaLeague: passStandings.standingsEuropaLeague,
        standingsConferenceLeague: passStandings.standingsConferenceLeague,
        standingsCopaInternacional: passStandings.standingsCopaInternacional,
        standingsAfcChampions: passStandings.standingsAfcChampions,
        standingsAfcChampionsTwo: passStandings.standingsAfcChampionsTwo,
        standingsCafChampions: passStandings.standingsCafChampions,
        standingsCafConfederation: passStandings.standingsCafConfederation,
        standingsOfcChampions: passStandings.standingsOfcChampions,
        standingsLeaguesCup: passStandings.standingsLeaguesCup,
        standingsSuperMundial: passStandings.standingsSuperMundial,
        standingsSouthAmerica: passStandings.standingsSouthAmerica,
        standingsEurope: passStandings.standingsEurope,
        standingsWorldLeagues: passStandings.standingsWorldLeagues,
      }, {
        touchedCompetitions,
        clubsMapWithGuests: syncCachedClubsMap(updatedClubs),
      });

      const nextWaveState: GameSave = {
        ...workingState,
        clubs: updatedClubs,
        ...mergedFixtures,
        ...passStandings,
        ...syncedBrackets,
      };

      if (deferScheduleConflictResolution) {
        workingState = nextWaveState;
        pendingScheduleConflictCheck = true;
      } else if (didBracketsChange({ ...workingState, ...mergedFixtures }, syncedBrackets)) {
        workingState = resolveCrossCompetitionScheduleConflicts(nextWaveState);
        pendingScheduleConflictCheck = false;
      } else {
        workingState = nextWaveState;
        pendingScheduleConflictCheck = true;
      }
    } else {
      workingState = {
        ...workingState,
        clubs: updatedClubs,
        ...mergedFixtures,
        ...passStandings,
      };
    }
  }

  if (anyFixturesSimulated && pendingScheduleConflictCheck) {
    workingState = resolveCrossCompetitionScheduleConflicts(workingState);
  }

  // Return original state reference if nothing changed so callers can detect no-op days in O(1)
  if (!anyFixturesSimulated && workingState.currentDate === state.currentDate && workingState.clubs === state.clubs) {
    return state;
  }

  return workingState;
}
