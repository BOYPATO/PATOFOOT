import {
  Club,
  Fixture,
  InboxMessage,
  MatchEvent,
  MatchStats,
  Player,
  PreMatchDerbyPosture,
} from '../types/game';
import { getClubSectorRatings } from './clubRatingsEngine';
import { computeClubInstructionsImpact } from './playerInstructionsEngine';
import { getMatchRivalryInfo } from './rivalryEngine';
import { sanitizeLineupForCompetition, pickWeightedFouler } from './suspensionEngine';
import {
  diagnosePlayerInjury,
  computeMatchFatigueCost,
  computeClubMatchInjuryMultiplier,
  pickWeightedInjuryVictim,
} from './medicalEngine';
import { GameSettings } from './settingsEngine';
import { computeClubStaffBonuses } from './coachingCarouselEngine';
import {
  calculateMatchDayEconomics,
  recordFinanceLedgerMutation,
} from './financialFairPlayEngine';
import { isKnockoutFixture } from '../services/matchSimulation';
import { getEffectiveFacilityLevel, getStadiumFacilitySpecs } from './clubFacilitiesEngine';
import {
  applyPostMatchRatingsToSquad,
  computeLiveMatchRatings,
  pickManOfTheMatch,
  resolveActiveTakersOnPitch,
} from './matchExperienceEngine';
import { getPlayerMatchPlayStyleBoost } from './playerAttributesEngine';

export interface InstantMatchExecutionResult {
  completedUserFixture: Fixture;
  otherMatches: Fixture[];
  updatedClubs: Club[];
  matchMedicalMessages: InboxMessage[];
  homeClub: Club;
  awayClub: Club;
  manOfTheMatchLabel: string;
}

function isKnockoutCompetitionFixture(fix: Fixture): boolean {
  return isKnockoutFixture(fix);
}

function simulateQuickCpuFixture(
  fix: Fixture,
  clubsMap: Map<string, Club>,
  leg1Fixture?: Fixture
): Fixture {
  if (fix.played) return fix;
  const hClub = clubsMap.get(fix.homeTeamId);
  const aClub = clubsMap.get(fix.awayTeamId);
  const hOvr = hClub ? getClubSectorRatings(hClub).overall : 72;
  const aOvr = aClub ? getClubSectorRatings(aClub).overall : 72;
  const homeStadiumBonus = hClub
    ? getStadiumFacilitySpecs(getEffectiveFacilityLevel(hClub, 'stadium')).homeStrengthBonusPct * 0.5
    : 0;

  const diff = hOvr + 2.5 + homeStadiumBonus - aOvr;
  const expH = Math.max(0.35, 1.35 + diff * 0.065);
  const expA = Math.max(0.25, 1.05 - diff * 0.055);

  let homeScore = 0;
  let awayScore = 0;
  const events: MatchEvent[] = [];

  for (let i = 0; i < 6; i++) {
    if (Math.random() < expH / 6) homeScore++;
    if (Math.random() < expA / 6) awayScore++;
  }

  const addQuickScorers = (club: Club | undefined, count: number, isHome: boolean) => {
    if (!club || count <= 0) return;
    const starters = club.squad.filter((p) => p.isStarter && p.position !== 'GK');
    const pool = starters.length > 0 ? starters : club.squad.filter((p) => p.position !== 'GK');
    for (let g = 0; g < count; g++) {
      const weighted = pool.flatMap((p) =>
        p.position === 'FW' ? [p, p, p, p] : p.position === 'MF' ? [p, p] : [p]
      );
      const scorer = weighted[Math.floor(Math.random() * weighted.length)] || pool[0];
      const assisterPool = pool.filter((p) => p.id !== scorer?.id);
      const assister =
        assisterPool.length > 0 && Math.random() < 0.68
          ? assisterPool[Math.floor(Math.random() * assisterPool.length)]
          : undefined;
      const min = Math.min(90, Math.max(2, Math.floor(Math.random() * 88) + 2));
      if (scorer) {
        events.push({
          id: `cpu_inst_g_${fix.id}_${g}_${min}`,
          minute: min,
          type: 'GOL',
          teamId: club.id,
          playerId: scorer.id,
          playerName: scorer.name,
          assistPlayerId: assister?.id,
          assistPlayerName: assister?.name,
          description: `Gol do ${club.shortName}: ${scorer.name} aos ${min}'`,
          isHomeTeam: isHome,
        });
      }
    }
  };

  addQuickScorers(hClub, homeScore, true);
  addQuickScorers(aClub, awayScore, false);
  events.sort((a, b) => a.minute - b.minute);

  let penaltiesHome: number | undefined;
  let penaltiesAway: number | undefined;
  let aggregateWinnerId: string | undefined;
  let aggregateHomeScore: number | undefined;
  let aggregateAwayScore: number | undefined;

  const isKo = isKnockoutCompetitionFixture(fix);
  let needsPenalties = false;

  if (isKo && fix.leg === 2 && leg1Fixture && leg1Fixture.played) {
    const leg1GoalsForCurrentHome =
      leg1Fixture.awayTeamId === fix.homeTeamId
        ? (leg1Fixture.awayScore ?? 0)
        : (leg1Fixture.homeScore ?? 0);
    const leg1GoalsForCurrentAway =
      leg1Fixture.homeTeamId === fix.awayTeamId
        ? (leg1Fixture.homeScore ?? 0)
        : (leg1Fixture.awayScore ?? 0);

    aggregateHomeScore = homeScore + leg1GoalsForCurrentHome;
    aggregateAwayScore = awayScore + leg1GoalsForCurrentAway;

    if (aggregateHomeScore > aggregateAwayScore) {
      aggregateWinnerId = fix.homeTeamId;
    } else if (aggregateAwayScore > aggregateHomeScore) {
      aggregateWinnerId = fix.awayTeamId;
    } else if (fix.competition === 'concacaf_champions') {
      if (leg1GoalsForCurrentHome > awayScore) {
        aggregateWinnerId = fix.homeTeamId;
      } else if (awayScore > leg1GoalsForCurrentHome) {
        aggregateWinnerId = fix.awayTeamId;
      } else {
        needsPenalties = true;
      }
    } else if (
      fix.id.startsWith('est_semi_acreano_') ||
      fix.id.startsWith('est_semi_amapaense_') ||
      fix.id.startsWith('est_qf_amazonense_')
    ) {
      aggregateWinnerId = fix.homeTeamId;
    } else {
      needsPenalties = true;
    }
  } else if (isKo && fix.leg !== 1) {
    if (homeScore > awayScore) {
      aggregateWinnerId = fix.homeTeamId;
    } else if (awayScore > homeScore) {
      aggregateWinnerId = fix.awayTeamId;
    } else {
      needsPenalties = true;
    }
  }

  if (needsPenalties) {
    const homeWins = Math.random() < 0.52;
    if (homeWins) {
      penaltiesHome = 4 + Math.floor(Math.random() * 2);
      penaltiesAway = Math.max(1, penaltiesHome - (Math.random() < 0.65 ? 1 : 2));
      aggregateWinnerId = fix.homeTeamId;
    } else {
      penaltiesAway = 4 + Math.floor(Math.random() * 2);
      penaltiesHome = Math.max(1, penaltiesAway - (Math.random() < 0.65 ? 1 : 2));
      aggregateWinnerId = fix.awayTeamId;
    }
  }

  let attendance: number;
  let ticketRevenue: number;
  if (hClub && aClub) {
    const econ = calculateMatchDayEconomics(hClub, aClub, {
      isKnockout: isKo,
      randomJitter: (Math.random() - 0.5) * 0.08,
    });
    attendance = econ.attendance;
    ticketRevenue = econ.totalMatchIncome;
  } else {
    const cap = hClub?.stadium.capacity || 28000;
    attendance = Math.round(cap * (0.62 + Math.random() * 0.28));
    ticketRevenue = attendance * (hClub?.stadium.ticketPrice || 50);
  }

  return {
    ...fix,
    homeScore,
    awayScore,
    played: true,
    attendance,
    ticketRevenue,
    events,
    aggregateHomeScore,
    aggregateAwayScore,
    penaltiesHome,
    penaltiesAway,
    aggregateWinnerId,
  };
}

/**
 * Executes a full 1-click Instant Match for the user's upcoming club fixture,
 * including tactical weights, auto-substitutions, yellow/red cards, injuries,
 * knockout aggregate/penalty shootout resolution, and simultaneous CPU fixtures.
 */
export function executeInstantUserMatch(params: {
  userClub: Club;
  allClubs: Club[];
  userFixture: Fixture;
  currentRoundFixtures: Fixture[];
  allFixtures: Fixture[];
  gameSettings: GameSettings;
  preMatchDerbyPosture?: PreMatchDerbyPosture;
  fanConfidence?: number;
  forceAutoSubs?: boolean;
}): InstantMatchExecutionResult {
  const {
    userClub,
    allClubs,
    userFixture,
    currentRoundFixtures,
    allFixtures,
    gameSettings,
    preMatchDerbyPosture = 'PADRAO',
    fanConfidence = 68,
    forceAutoSubs = false,
  } = params;

  const clubsMap = new Map(allClubs.map((c) => [c.id, c]));
  const rawHome = clubsMap.get(userFixture.homeTeamId) || userClub;
  const rawAway = clubsMap.get(userFixture.awayTeamId) || allClubs.find((c) => c.id !== rawHome.id)!;

  const { sanitizedSquad: homeSanitized } = sanitizeLineupForCompetition(
    rawHome.squad,
    userFixture.competition
  );
  const { sanitizedSquad: awaySanitized } = sanitizeLineupForCompetition(
    rawAway.squad,
    userFixture.competition
  );

  let currentHomeClub: Club = { ...rawHome, squad: homeSanitized };
  let currentAwayClub: Club = { ...rawAway, squad: awaySanitized };

  const isUserHome = currentHomeClub.id === userClub.id;
  const opponentClub = isUserHome ? currentAwayClub : currentHomeClub;
  const rivalryInfo = getMatchRivalryInfo(userClub, opponentClub);

  const homeRatings = getClubSectorRatings(currentHomeClub);
  const awayRatings = getClubSectorRatings(currentAwayClub);

  const mentalityShift = (club: Club): number => {
    const m = club.tactics.mentality;
    if (m === 'Pressão Total') return 0.014;
    if (m === 'Ofensivo') return 0.008;
    if (m === 'Defensivo') return -0.007;
    if (m === 'Muito Defensivo') return -0.013;
    return 0;
  };

  const setPieceRoutineBonus = (club: Club): number => {
    let bonus = computeClubStaffBonuses(club).setPieceBonus;
    if (club.tactics.cornerRoutine === 'CURTO_ENSAIADO' && club.tactics.passing === 'Curto (Posse)') {
      bonus += 0.004;
    } else if (
      (club.tactics.cornerRoutine === 'PRIMEIRO_PAU' || club.tactics.cornerRoutine === 'SEGUNDO_PAU') &&
      club.squad.some((p) => p.isStarter && p.detailedRole === 'ZAG' && p.overall >= 78)
    ) {
      bonus += 0.003;
    }
    if (club.tactics.freekickRoutine === 'JOGADA_ENSAIADA') {
      bonus += 0.002;
    }
    return bonus;
  };

  const homeInstImpact = computeClubInstructionsImpact(currentHomeClub);
  const awayInstImpact = computeClubInstructionsImpact(currentAwayClub);
  const homeInstChanceDelta =
    (homeInstImpact.attackDelta + homeInstImpact.midfieldDelta * 0.4 - awayInstImpact.defenseDelta * 0.85) * 0.0024;
  const awayInstChanceDelta =
    (awayInstImpact.attackDelta + awayInstImpact.midfieldDelta * 0.4 - homeInstImpact.defenseDelta * 0.85) * 0.0024;

  const strengthDiff = (homeRatings.overall + 2.2 - awayRatings.overall) * 0.0032;
  let baseHomeChance =
    0.054 +
    strengthDiff +
    mentalityShift(currentHomeClub) +
    setPieceRoutineBonus(currentHomeClub) +
    homeInstChanceDelta;
  let baseAwayChance =
    0.048 -
    strengthDiff +
    mentalityShift(currentAwayClub) +
    setPieceRoutineBonus(currentAwayClub) +
    awayInstChanceDelta;

  if (gameSettings.difficulty === 'CASUAL') {
    if (isUserHome) baseHomeChance += 0.008;
    else baseAwayChance += 0.008;
  } else if (gameSettings.difficulty === 'REALISTA') {
    if (isUserHome) baseAwayChance += 0.006;
    else baseHomeChance += 0.006;
  }

  if (rivalryInfo) {
    if (isUserHome) {
      baseAwayChance += rivalryInfo.cpuChanceBonus;
      if (preMatchDerbyPosture === 'CLIMA_DE_GUERRA') baseHomeChance += 0.007;
      if (preMatchDerbyPosture === 'SANGUE_FRIO') baseAwayChance -= 0.004;
    } else {
      baseHomeChance += rivalryInfo.cpuChanceBonus;
      if (preMatchDerbyPosture === 'CLIMA_DE_GUERRA') baseAwayChance += 0.007;
      if (preMatchDerbyPosture === 'SANGUE_FRIO') baseHomeChance -= 0.004;
    }
  }

  const homeSpecialists = resolveActiveTakersOnPitch(currentHomeClub);
  const awaySpecialists = resolveActiveTakersOnPitch(currentAwayClub);

  const homeStartersList = [...currentHomeClub.squad.filter((p) => p.isStarter)];
  const awayStartersList = [...currentAwayClub.squad.filter((p) => p.isStarter)];
  const subbedInIds = new Set<string>();
  const subbedOutIds = new Set<string>();
  const subsUsedByClub = new Map<string, number>();
  const MAX_MATCH_SUBS = 5;
  const events: MatchEvent[] = [];
  const matchMedicalMessages: InboxMessage[] = [];

  let homeScore = 0;
  let awayScore = 0;
  let homeShots = 0;
  let awayShots = 0;
  let homeOnTarget = 0;
  let awayOnTarget = 0;
  let homeFouls = 0;
  let awayFouls = 0;
  let homeYellows = 0;
  let awayYellows = 0;
  let homeReds = 0;
  let awayReds = 0;
  let homePossTicks = 0;
  let awayPossTicks = 0;
  const homeZoneCounts = { left: 1, center: 1, right: 1 };
  const awayZoneCounts = { left: 1, center: 1, right: 1 };

  const autoSubsForUser = Boolean(forceAutoSubs || (userClub.tactics.autoMatchSubsEnabled ?? true));
  const matchYellowIds = new Set<string>();
  const matchRedIds = new Set<string>();

  const performMatchSub = (
    club: Club,
    activeStarters: Player[],
    isHomeSide: boolean,
    minute: number,
    forcedOutPlayerId?: string
  ): boolean => {
    const used = subsUsedByClub.get(club.id) || 0;
    if (used >= MAX_MATCH_SUBS) return false;

    let outPlayer: Player | undefined;
    if (forcedOutPlayerId) {
      outPlayer = activeStarters.find((p) => p.id === forcedOutPlayerId);
    } else {
      const outfield = activeStarters.filter((p) => p.position !== 'GK' && !matchRedIds.has(p.id));
      outPlayer = [...outfield].sort((a, b) => {
        const effA =
          (a.condition ?? 100) -
          minute * 0.34 -
          (matchYellowIds.has(a.id) ? 14 : 0) -
          (subbedInIds.has(a.id) ? -40 : 0);
        const effB =
          (b.condition ?? 100) -
          minute * 0.34 -
          (matchYellowIds.has(b.id) ? 14 : 0) -
          (subbedInIds.has(b.id) ? -40 : 0);
        return effA - effB;
      })[0];
    }
    if (!outPlayer) return false;

    const needsGk = outPlayer.position === 'GK';
    const bench = club.squad.filter(
      (p) =>
        p.isSubstitute &&
        !p.isStarter &&
        !subbedInIds.has(p.id) &&
        !subbedOutIds.has(p.id) &&
        (needsGk ? p.position === 'GK' : p.position !== 'GK') &&
        p.injuryWeeks === 0 &&
        !p.injuryDetails
    );
    const fallbackBench =
      bench.length > 0 || !needsGk
        ? bench
        : club.squad.filter(
            (p) =>
              p.isSubstitute &&
              !p.isStarter &&
              !subbedInIds.has(p.id) &&
              !subbedOutIds.has(p.id) &&
              p.injuryWeeks === 0 &&
              !p.injuryDetails
          );
    if (fallbackBench.length === 0) return false;

    const replacement = [...fallbackBench].sort((a, b) => {
      const fitA =
        a.detailedRole === outPlayer!.detailedRole
          ? 18
          : a.position === outPlayer!.position
          ? 10
          : 0;
      const fitB =
        b.detailedRole === outPlayer!.detailedRole
          ? 18
          : b.position === outPlayer!.position
          ? 10
          : 0;
      return fitB + b.overall + (b.condition ?? 100) * 0.2 - (fitA + a.overall + (a.condition ?? 100) * 0.2);
    })[0];
    if (!replacement) return false;

    const idx = activeStarters.findIndex((p) => p.id === outPlayer!.id);
    if (idx !== -1) activeStarters[idx] = replacement;
    subbedOutIds.add(outPlayer.id);
    subbedInIds.add(replacement.id);
    subsUsedByClub.set(club.id, used + 1);
    events.push({
      id: `inst_sub_${club.id}_${minute}_${replacement.id}`,
      minute,
      type: 'SUBSTITUICAO',
      teamId: club.id,
      playerId: replacement.id,
      playerName: replacement.name,
      description: forcedOutPlayerId
        ? `🔄 Substituição por lesão no ${club.shortName} aos ${minute}': Sai ${outPlayer.name} e entra ${replacement.name}.`
        : `🔄 Substituição no ${club.shortName} aos ${minute}': Sai ${outPlayer.name} e entra ${replacement.name}.`,
      isHomeTeam: isHomeSide,
    });
    return true;
  };

  // Pre-schedule realistic in-match injury timing (~4.5% base, scaled by DM/staff/fatigue) so injured starter gets subbed cleanly
  const plannedInjuryRoll = Math.random() < 0.045;
  const plannedInjuryMin = plannedInjuryRoll ? Math.floor(Math.random() * 64) + 18 : -1;
  const plannedInjuryHome = Math.random() < 0.5;
  const subCheckMinutes = new Set([55, 62, 69, 76, 82]);

  for (let m = 1; m <= 90; m++) {
    // Handle in-match injury + immediate substitution when slots remain
    if (m === plannedInjuryMin) {
      const victimClub = plannedInjuryHome ? currentHomeClub : currentAwayClub;
      const victimStarters = plannedInjuryHome ? homeStartersList : awayStartersList;
      const starters = victimStarters.filter(
        (p) => p.injuryWeeks <= 0 && !p.injuryDetails && !matchRedIds.has(p.id)
      );
      const victimStaff = computeClubStaffBonuses(victimClub);
      const clubRiskMult = computeClubMatchInjuryMultiplier(
        victimClub,
        victimStaff.injuryRiskMultiplier,
        starters,
        plannedInjuryHome
      );
      const victim =
        clubRiskMult > 0 && Math.random() < Math.min(1, clubRiskMult)
          ? pickWeightedInjuryVictim(starters)
          : undefined;
      if (victim) {
        const { updatedPlayer: injuredPlayer, inboxMessage } = diagnosePlayerInjury(
          victim,
          userFixture.date || new Date().toISOString().slice(0, 10),
          userFixture.round,
          victimClub.finances.medicalFacilityLevel || 2
        );
        if (plannedInjuryHome) {
          currentHomeClub = {
            ...currentHomeClub,
            squad: currentHomeClub.squad.map((p) => (p.id === victim.id ? injuredPlayer : p)),
          };
        } else {
          currentAwayClub = {
            ...currentAwayClub,
            squad: currentAwayClub.squad.map((p) => (p.id === victim.id ? injuredPlayer : p)),
          };
        }
        if (victimClub.id === userClub.id) {
          matchMedicalMessages.push(inboxMessage);
        }
        events.push({
          id: `inst_inj_${m}_${victim.id}`,
          minute: m,
          type: 'LESAO',
          teamId: victimClub.id,
          playerId: victim.id,
          playerName: victim.name,
          description: `🚑 ${victim.name} (${victimClub.shortName}) sentiu desconforto muscular aos ${m}'.`,
          isHomeTeam: plannedInjuryHome,
        });
        const isVictimUser = victimClub.id === userClub.id;
        if (!isVictimUser || autoSubsForUser) {
          performMatchSub(victimClub, victimStarters, plannedInjuryHome, m, victim.id);
        }
      }
    }

    // Perform up to 5 realistic 2nd half substitutions (User assistant + CPU)
    if (subCheckMinutes.has(m)) {
      if (isUserHome) {
        if (autoSubsForUser) performMatchSub(currentHomeClub, homeStartersList, true, m);
        performMatchSub(currentAwayClub, awayStartersList, false, m);
      } else {
        performMatchSub(currentHomeClub, homeStartersList, true, m);
        if (autoSubsForUser) performMatchSub(currentAwayClub, awayStartersList, false, m);
      }
    }

    const homeStadiumSpecs = getStadiumFacilitySpecs(
      getEffectiveFacilityLevel(currentHomeClub, 'stadium')
    );
    const homeWeight = Math.min(
      0.7,
      Math.max(
        0.32,
        0.52 +
          (homeRatings.midfield - awayRatings.midfield) * 0.01 +
          homeStadiumSpecs.homeStrengthBonusPct * 0.004
      )
    );
    const isHomePoss = Math.random() < homeWeight;
    if (isHomePoss) homePossTicks++;
    else awayPossTicks++;

    // Sample attack sector channel
    const atkTeam = isHomePoss ? currentHomeClub : currentAwayClub;
    const zRoll = Math.random();
    const atkStyleWide = atkTeam.tactics.passing === 'Longo (Contra-ataque)' ? 0.38 : 0.31;
    const zoneBuckets = isHomePoss ? homeZoneCounts : awayZoneCounts;
    if (zRoll < atkStyleWide) zoneBuckets.left++;
    else if (zRoll > 1 - atkStyleWide) zoneBuckets.right++;
    else zoneBuckets.center++;

    const atkSpec = isHomePoss ? homeSpecialists : awaySpecialists;
    const atkStartersCurrent = isHomePoss ? homeStartersList : awayStartersList;
    const defStartersCurrent = isHomePoss ? awayStartersList : homeStartersList;
    const xerifeCount = defStartersCurrent.filter(
      (p) => !matchRedIds.has(p.id) && getPlayerMatchPlayStyleBoost(p).playStyle.id === 'XERIFE'
    ).length;
    const leadershipBoost = atkSpec.captainLeadership >= 80 && m >= 70 ? 0.004 : 0;
    const xerifeSuppression = Math.min(0.008, xerifeCount * 0.003);
    const chanceProb =
      (isHomePoss ? Math.max(0.018, baseHomeChance) : Math.max(0.018, baseAwayChance)) +
      leadershipBoost -
      xerifeSuppression;

    if (Math.random() < chanceProb) {
      if (isHomePoss) homeShots++;
      else awayShots++;

      const atkClub = isHomePoss ? currentHomeClub : currentAwayClub;
      const atkStarters = atkStartersCurrent;
      const atkRating = isHomePoss ? homeRatings.attack : awayRatings.attack;
      const defRating = isHomePoss ? awayRatings.defense : homeRatings.defense;
      const isCornerAssist = Boolean(atkSpec.cornerTaker) && Math.random() < 0.24;
      const stadiumConvBonus = isHomePoss ? homeStadiumSpecs.homeStrengthBonusPct * 0.003 : 0;

      const activeAtkStarters = atkStarters.filter((p) => !matchRedIds.has(p.id));
      const scorerBase = activeAtkStarters.length > 0 ? activeAtkStarters : atkStarters;
      const weightedScorers = scorerBase.flatMap((p) => {
        const ps = getPlayerMatchPlayStyleBoost(p);
        const roleCopies = p.position === 'FW' ? 4 : p.position === 'MF' ? 2 : p.position === 'DF' ? 1 : 0;
        const copies = Math.max(0, Math.round(roleCopies * ps.goalSelectionWeight));
        return Array(copies).fill(p) as Player[];
      });
      const shooter =
        weightedScorers[Math.floor(Math.random() * weightedScorers.length)] || scorerBase[0];
      const defKeeper = defStartersCurrent.find((p) => p.position === 'GK');
      const shooterBoost = getPlayerMatchPlayStyleBoost(shooter);
      const keeperBoost = getPlayerMatchPlayStyleBoost(defKeeper);

      const convProb = Math.min(
        0.54,
        Math.max(
          0.2,
          0.33 +
            (atkRating - defRating) * 0.008 +
            stadiumConvBonus +
            shooterBoost.goalConversionBonus -
            keeperBoost.keeperSaveBonus * 0.7 +
            (isCornerAssist && atkSpec.cornerSkill >= 80 ? 0.03 : 0)
        )
      );

      if (Math.random() < convProb) {
        if (isHomePoss) {
          homeScore++;
          homeOnTarget++;
        } else {
          awayScore++;
          awayOnTarget++;
        }

        const scorer = shooter;
        const assistCandidates = scorerBase
          .filter((p) => p.id !== scorer?.id && p.position !== 'GK')
          .flatMap((p) => {
            const ps = getPlayerMatchPlayStyleBoost(p);
            const baseCopies = p.position === 'MF' || p.detailedRole === 'LAT' ? 3 : p.position === 'FW' ? 2 : 1;
            return Array(Math.max(1, Math.round(baseCopies * ps.assistSelectionWeight))).fill(p) as Player[];
          });
        const assister =
          isCornerAssist &&
          atkSpec.cornerTaker &&
          atkSpec.cornerTaker.id !== scorer?.id &&
          !matchRedIds.has(atkSpec.cornerTaker.id)
            ? atkSpec.cornerTaker
            : assistCandidates.length > 0 && Math.random() < 0.74
            ? assistCandidates[Math.floor(Math.random() * assistCandidates.length)]
            : undefined;

        events.push({
          id: `inst_gol_${m}_${atkClub.id}_${homeScore}_${awayScore}`,
          minute: m,
          type: 'GOL',
          teamId: atkClub.id,
          playerId: scorer?.id,
          playerName: scorer?.name || 'Atacante',
          assistPlayerId: assister?.id,
          assistPlayerName: assister?.name,
          description: assister
            ? `⚽ GOOOL do ${atkClub.shortName}! ${scorer?.name} marca aos ${m}' (passe de ${assister.name})!`
            : `⚽ GOOOL do ${atkClub.shortName}! ${scorer?.name} balança as redes aos ${m}'!`,
          isHomeTeam: isHomePoss,
        });
      } else if (Math.random() < 0.45) {
        if (isHomePoss) homeOnTarget++;
        else awayOnTarget++;
      }
    }

    // Fouls & Cards (~10.5% notable foul chance/min -> ~3.8-4.4 yellows & ~0.20 reds/match)
    const foulMult = rivalryInfo?.foulRateMultiplier ?? 1;
    if (Math.random() < 0.105 * foulMult) {
      const homeMarkW =
        currentHomeClub.tactics.marking === 'Pesada'
          ? 1.22
          : currentHomeClub.tactics.marking === 'Leve'
          ? 0.8
          : 1.0;
      const awayMarkW =
        currentAwayClub.tactics.marking === 'Pesada'
          ? 1.22
          : currentAwayClub.tactics.marking === 'Leve'
          ? 0.8
          : 1.0;
      const isHomeFoul = Math.random() < homeMarkW / (homeMarkW + awayMarkW);
      const fClub = isHomeFoul ? currentHomeClub : currentAwayClub;
      const fStarters = isHomeFoul ? homeStartersList : awayStartersList;
      const fouler = pickWeightedFouler(fStarters, matchRedIds);
      if (fouler) {
        if (isHomeFoul) homeFouls++;
        else awayFouls++;
        const hasYellowAlready = matchYellowIds.has(fouler.id);
        const roll = Math.random();
        if (hasYellowAlready && roll < 0.24) {
          matchRedIds.add(fouler.id);
          if (isHomeFoul) homeReds++;
          else awayReds++;
          events.push({
            id: `inst_red2_${m}_${fouler.id}`,
            minute: m,
            type: 'CARTAO_VERMELHO',
            teamId: fClub.id,
            playerId: fouler.id,
            playerName: fouler.name,
            description: `🟥 Segundo amarelo! ${fouler.name} (${fClub.shortName}) expulso aos ${m}'!`,
            isHomeTeam: isHomeFoul,
          });
        } else if (roll < 0.022) {
          matchRedIds.add(fouler.id);
          if (isHomeFoul) homeReds++;
          else awayReds++;
          events.push({
            id: `inst_red_${m}_${fouler.id}`,
            minute: m,
            type: 'CARTAO_VERMELHO',
            teamId: fClub.id,
            playerId: fouler.id,
            playerName: fouler.name,
            description: `🟥 Cartão vermelho direto para ${fouler.name} (${fClub.shortName}) aos ${m}'!`,
            isHomeTeam: isHomeFoul,
          });
        } else if (!hasYellowAlready && roll < 0.41) {
          matchYellowIds.add(fouler.id);
          if (isHomeFoul) homeYellows++;
          else awayYellows++;
          events.push({
            id: `inst_yel_${m}_${fouler.id}`,
            minute: m,
            type: 'CARTAO_AMARELO',
            teamId: fClub.id,
            playerId: fouler.id,
            playerName: fouler.name,
            description: `🟨 Cartão amarelo para ${fouler.name} (${fClub.shortName}) aos ${m}'.`,
            isHomeTeam: isHomeFoul,
          });
        }
      }
    }
  }

  // Aggregate & Knockout Penalty Shootout Resolution
  let aggregateHomeScore: number | undefined;
  let aggregateAwayScore: number | undefined;
  let penaltiesHome: number | undefined;
  let penaltiesAway: number | undefined;
  let aggregateWinnerId: string | undefined;

  const isKnockout = isKnockoutCompetitionFixture(userFixture);
  if (isKnockout && userFixture.leg === 2) {
    const leg1 = allFixtures.find(
      (f) =>
        f.played &&
        f.competition === userFixture.competition &&
        f.leg === 1 &&
        f.homeTeamId === userFixture.awayTeamId &&
        f.awayTeamId === userFixture.homeTeamId
    );
    const leg1HomeGoalsInThisStadium = leg1?.awayScore ?? 0;
    const leg1AwayGoalsInThisStadium = leg1?.homeScore ?? 0;
    aggregateHomeScore = homeScore + leg1HomeGoalsInThisStadium;
    aggregateAwayScore = awayScore + leg1AwayGoalsInThisStadium;

    if (aggregateHomeScore > aggregateAwayScore) {
      aggregateWinnerId = currentHomeClub.id;
    } else if (aggregateAwayScore > aggregateHomeScore) {
      aggregateWinnerId = currentAwayClub.id;
    } else if (
      userFixture.id.startsWith('est_semi_acreano_') ||
      userFixture.id.startsWith('est_semi_amapaense_') ||
      userFixture.id.startsWith('est_qf_amazonense_')
    ) {
      // Acreano/Amapaense (Semifinais) & Amazonense (Playoffs): melhor campanha (mandante da volta) tem vantagem do empate no agregado
      aggregateWinnerId = currentHomeClub.id;
      const isAmPlayoff = userFixture.id.startsWith('est_qf_amazonense_');
      const isApSemi = userFixture.id.startsWith('est_semi_amapaense_');
      events.push({
        id: `inst_adv_${isAmPlayoff ? 'am' : isApSemi ? 'ap' : 'ac'}_${Date.now()}`,
        minute: 90,
        type: 'FIM_JOGO',
        teamId: aggregateWinnerId,
        playerName: 'Regulamento (Vantagem)',
        description: `🏆 Empate no agregado (${aggregateHomeScore}x${aggregateAwayScore}): ${currentHomeClub.shortName} avança ${isAmPlayoff ? 'às semifinais' : 'à final'} pela vantagem de melhor campanha!`,
        isHomeTeam: true,
      });
    } else {
      penaltiesHome = 4;
      penaltiesAway = 4;
      const homePenEdge = homeRatings.overall >= awayRatings.overall ? 0.54 : 0.46;
      if (Math.random() < homePenEdge) penaltiesHome = 5;
      else penaltiesAway = 5;
      aggregateWinnerId =
        penaltiesHome > penaltiesAway ? currentHomeClub.id : currentAwayClub.id;
      const winnerShort =
        aggregateWinnerId === currentHomeClub.id
          ? currentHomeClub.shortName
          : currentAwayClub.shortName;
      events.push({
        id: `inst_pen_${Date.now()}`,
        minute: 120,
        type: 'FIM_JOGO',
        teamId: aggregateWinnerId,
        playerName: 'Disputa de Pênaltis',
        description: `🏆 Decisão nos Pênaltis: ${currentHomeClub.shortName} (${penaltiesHome}) x (${penaltiesAway}) ${currentAwayClub.shortName}! Classificação do ${winnerShort}!`,
        isHomeTeam: aggregateWinnerId === currentHomeClub.id,
      });
    }
  } else if (isKnockout && !userFixture.leg && homeScore === awayScore) {
    penaltiesHome = 4;
    penaltiesAway = 4;
    const homePenEdge = homeRatings.overall >= awayRatings.overall ? 0.54 : 0.46;
    if (Math.random() < homePenEdge) penaltiesHome = 5;
    else penaltiesAway = 5;
    aggregateWinnerId =
      penaltiesHome > penaltiesAway ? currentHomeClub.id : currentAwayClub.id;
    const winnerShort =
      aggregateWinnerId === currentHomeClub.id
        ? currentHomeClub.shortName
        : currentAwayClub.shortName;
    events.push({
      id: `inst_pen_single_${Date.now()}`,
      minute: 120,
      type: 'FIM_JOGO',
      teamId: aggregateWinnerId,
      playerName: 'Disputa de Pênaltis',
      description: `🏆 Decisão nos Pênaltis: ${currentHomeClub.shortName} (${penaltiesHome}) x (${penaltiesAway}) ${currentAwayClub.shortName}! Vitória do ${winnerShort}!`,
      isHomeTeam: aggregateWinnerId === currentHomeClub.id,
    });
  }

  const totalPoss = Math.max(1, homePossTicks + awayPossTicks);
  const homePossession = Math.min(74, Math.max(26, Math.round((homePossTicks / totalPoss) * 100)));
  const awayPossession = 100 - homePossession;

  const normalizeZonePct = (z: { left: number; center: number; right: number }) => {
    const sum = Math.max(1, z.left + z.center + z.right);
    const left = Math.round((z.left / sum) * 100);
    const center = Math.round((z.center / sum) * 100);
    const right = Math.max(0, 100 - left - center);
    return { left, center, right };
  };
  const homeAttackZones = normalizeZonePct(homeZoneCounts);
  const awayAttackZones = normalizeZonePct(awayZoneCounts);

  const liveRatingsMap = computeLiveMatchRatings({
    homeClub: {
      ...currentHomeClub,
      squad: currentHomeClub.squad.map((p) => ({
        ...p,
        isStarter: homeStartersList.some((s) => s.id === p.id) || subbedOutIds.has(p.id),
      })),
    },
    awayClub: {
      ...currentAwayClub,
      squad: currentAwayClub.squad.map((p) => ({
        ...p,
        isStarter: awayStartersList.some((s) => s.id === p.id) || subbedOutIds.has(p.id),
      })),
    },
    homeScore,
    awayScore,
    minute: 90,
    events,
    subbedInPlayerIds: subbedInIds,
    subbedOutPlayerIds: subbedOutIds,
  });

  const motmEntry = pickManOfTheMatch(liveRatingsMap);
  const manOfTheMatchLabel = motmEntry
    ? `${motmEntry.playerName} (${motmEntry.clubShortName} · Nota ${motmEntry.rating.toFixed(1)})`
    : `${
        (homeScore >= awayScore ? homeStartersList[0] : awayStartersList[0])?.name || 'Destaque'
      } (${homeScore >= awayScore ? currentHomeClub.shortName : currentAwayClub.shortName})`;

  const stats: MatchStats = {
    homeShots,
    awayShots,
    homeShotsOnTarget: homeOnTarget,
    awayShotsOnTarget: awayOnTarget,
    homePossession,
    awayPossession,
    homeCorners: Math.max(1, Math.round(homeShots * 0.45)),
    awayCorners: Math.max(1, Math.round(awayShots * 0.45)),
    homeFouls,
    awayFouls,
    homeYellowCards: homeYellows,
    awayYellowCards: awayYellows,
    homeRedCards: homeReds,
    awayRedCards: awayReds,
    homePassAccuracy: Math.min(92, Math.max(74, 80 + Math.round((homePossession - 50) * 0.25))),
    awayPassAccuracy: Math.min(92, Math.max(74, 80 + Math.round((awayPossession - 50) * 0.25))),
    homeAttackZones,
    awayAttackZones,
    matchRatings: Array.from(liveRatingsMap.values()).sort((a, b) => b.rating - a.rating),
  };

  const matchEcon = calculateMatchDayEconomics(currentHomeClub, currentAwayClub, {
    isRivalry: Boolean(rivalryInfo),
    isKnockout: Boolean(isKnockout),
    fanConfidence,
    randomJitter: (Math.random() - 0.5) * 0.06,
  });
  const attendance = matchEcon.attendance;
  const ticketRevenue = matchEcon.totalMatchIncome;

  const completedUserFixture: Fixture = {
    ...userFixture,
    homeScore,
    awayScore,
    played: true,
    attendance,
    ticketRevenue,
    events,
    stats,
    aggregateHomeScore,
    aggregateAwayScore,
    penaltiesHome,
    penaltiesAway,
    aggregateWinnerId,
  };

  // Update both clubs' squads & home gate revenue identically to MatchSimulatorModal
  const updatedClubs = allClubs.map((club) => {
    if (club.id !== currentHomeClub.id && club.id !== currentAwayClub.id) {
      return club;
    }
    const isClubHome = club.id === currentHomeClub.id;
    const cObj = isClubHome ? currentHomeClub : currentAwayClub;
    const clubScore = isClubHome ? homeScore : awayScore;
    const oppScore = isClubHome ? awayScore : homeScore;
    const clubGoals = events.filter((e) => e.type === 'GOL' && e.teamId === club.id);
    const clubYellows = events.filter((e) => e.type === 'CARTAO_AMARELO' && e.teamId === club.id);
    const clubReds = events.filter((e) => e.type === 'CARTAO_VERMELHO' && e.teamId === club.id);

    const updatedSquadRaw = cObj.squad.map((p) => {
      const playedInMatch =
        p.isStarter || subbedInIds.has(p.id) || subbedOutIds.has(p.id);
      const goalsInMatch = clubGoals.filter((g) => g.playerId === p.id).length;
      const assistsInMatch = clubGoals.filter((g) => g.assistPlayerId === p.id).length;
      const yellowsInMatch = clubYellows.filter((y) => y.playerId === p.id).length;
      const redsInMatch = clubReds.filter((r) => r.playerId === p.id).length;

      let newCondition = p.condition;
      if (playedInMatch) {
        const wasSubbedOut = subbedOutIds.has(p.id);
        const wasSubbedIn = subbedInIds.has(p.id);
        const playedFullStarter = p.isStarter && !wasSubbedOut && !wasSubbedIn;
        const rawCondCost = computeMatchFatigueCost(p, {
          playedFullStarter,
          subbedOut: wasSubbedOut,
          subbedIn: wasSubbedIn,
          isHighIntensityContext: Boolean(rivalryInfo || isKnockout),
        });
        const homePitchFatigueMult = isClubHome
          ? 1 -
            getStadiumFacilitySpecs(getEffectiveFacilityLevel(club, 'stadium'))
              .homeFatigueReductionPct /
              100
          : 1;
        const condCost = Math.max(
          3,
          Math.round(
            rawCondCost *
              homePitchFatigueMult *
              getPlayerMatchPlayStyleBoost(p).staminaDrainMultiplier
          )
        );
        newCondition = Math.max(25, p.condition - condCost);
      } else {
        newCondition = Math.min(100, p.condition + 4);
      }

      let newMorale = p.morale;
      if (aggregateWinnerId) {
        newMorale = aggregateWinnerId === club.id ? 'Excelente' : 'Regular';
      } else if (clubScore > oppScore) {
        newMorale = 'Excelente';
      } else if (clubScore < oppScore) {
        newMorale = 'Regular';
      }

      const isInjuredNow = p.injuryWeeks > 0 || Boolean(p.injuryDetails);

      return {
        ...p,
        isStarter: isInjuredNow ? false : p.isStarter,
        isSubstitute: isInjuredNow ? false : p.isSubstitute,
        pitchSlot: isInjuredNow ? undefined : p.pitchSlot,
        matches: p.matches + (playedInMatch ? 1 : 0),
        goals: p.goals + goalsInMatch,
        assists: p.assists + assistsInMatch,
        // Card totals & competition suspensions are recorded once in App.tsx via recordPlayerCards()
        yellowCards: p.yellowCards,
        redCards: p.redCards,
        condition: newCondition,
        morale: newMorale,
      };
    });

    const updatedSquad = applyPostMatchRatingsToSquad(updatedSquadRaw, liveRatingsMap);

    const matchDateStr = userFixture.date || new Date().toISOString().slice(0, 10);
    const isSharedGateFinal = userFixture.id === 'est_final_paraibano';
    const clubTicketShare = isSharedGateFinal ? Math.round(ticketRevenue * 0.5) : ticketRevenue;
    let finances = { ...club.finances };
    if (isClubHome) {
      if (club.id === userClub.id) {
        finances = recordFinanceLedgerMutation(finances, {
          date: matchDateStr,
          category: 'TICKETS',
          type: 'INCOME',
          amount: clubTicketShare,
          description: isSharedGateFinal
            ? `Bilheteria 50% — Renda Dividida (${attendance.toLocaleString('pt-BR')} pagantes · Final Paraibano)`
            : `Bilheteria (${attendance.toLocaleString('pt-BR')} pagantes · ${currentHomeClub.shortName} x ${currentAwayClub.shortName}) + Matchday`,
          applyToBalance: true,
        });
        finances = recordFinanceLedgerMutation(finances, {
          date: matchDateStr,
          category: 'MATCHDAY_OPS',
          type: 'EXPENSE',
          amount: matchEcon.homeMatchOpsCost,
          description: `Operação da Arena (${currentHomeClub.stadium.name})`,
          applyToBalance: true,
        });
      } else {
        finances.balance += clubTicketShare - matchEcon.homeMatchOpsCost;
        finances.totalIncomeSeason += clubTicketShare;
        finances.totalExpensesSeason += matchEcon.homeMatchOpsCost;
      }
    } else {
      if (isSharedGateFinal) {
        if (club.id === userClub.id) {
          finances = recordFinanceLedgerMutation(finances, {
            date: matchDateStr,
            category: 'TICKETS',
            type: 'INCOME',
            amount: clubTicketShare,
            description: `Bilheteria 50% — Renda Dividida (${attendance.toLocaleString('pt-BR')} pagantes · Final Paraibano)`,
            applyToBalance: true,
          });
        } else {
          finances.balance += clubTicketShare;
          finances.totalIncomeSeason += clubTicketShare;
        }
      }
      if (club.id === userClub.id) {
        finances = recordFinanceLedgerMutation(finances, {
          date: matchDateStr,
          category: 'MATCHDAY_OPS',
          type: 'EXPENSE',
          amount: matchEcon.awayTravelCost,
          description: `Logística & Viagem (vs ${currentHomeClub.shortName})`,
          applyToBalance: true,
        });
      }
    }

    return {
      ...cObj,
      finances,
      squad: updatedSquad,
    };
  });

  // Simulate all simultaneous CPU fixtures in the round
  const otherRaw = currentRoundFixtures.filter((f) => f.id !== userFixture.id && !f.played);
  const normalizeLegPhase = (phase?: string) =>
    (phase || '')
      .toLowerCase()
      .replace(/[-–(]\s*(jogo\s+de\s+)?(ida|volta)\s*\)?/gi, '')
      .trim();

  const otherMatches = otherRaw.map((f) => {
    const leg1Match =
      f.leg === 2
        ? (() => {
            const expectedLeg1Id = f.id.replace('_volta', '_ida');
            const targetNormPhase = normalizeLegPhase(f.cupPhase);
            return (
              allFixtures.find(
                (x) =>
                  x.played &&
                  x.leg === 1 &&
                  x.competition === f.competition &&
                  (x.id === expectedLeg1Id ||
                    (x.homeTeamId === f.awayTeamId &&
                      x.awayTeamId === f.homeTeamId &&
                      (!targetNormPhase || !x.cupPhase || normalizeLegPhase(x.cupPhase) === targetNormPhase)))
              ) ||
              allFixtures.find(
                (x) =>
                  x.played &&
                  x.leg === 1 &&
                  x.competition === f.competition &&
                  x.homeTeamId === f.awayTeamId &&
                  x.awayTeamId === f.homeTeamId
              )
            );
          })()
        : undefined;
    return simulateQuickCpuFixture(f, clubsMap, leg1Match);
  });

  return {
    completedUserFixture,
    otherMatches,
    updatedClubs,
    matchMedicalMessages,
    homeClub: currentHomeClub,
    awayClub: currentAwayClub,
    manOfTheMatchLabel,
  };
}
