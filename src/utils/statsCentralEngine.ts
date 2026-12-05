import { Club, Fixture, MatchEvent, Player, Standing } from '../types/game';

export interface CompetitionPlayerStatEntry {
  player: Player;
  club: Club;
  matchesPlayed: number;
  goals: number;
  assists: number;
  goalContributions: number;
  goalsPerMatch: number;
  yellowCards: number;
  redCards: number;
  disciplinePoints: number;
  avgRating: number;
  motmCount: number;
  cleanSheets: number;
  saves: number;
}

export interface CompetitionAggregateSummary {
  playedMatches: number;
  totalMatches: number;
  totalGoals: number;
  avgGoalsPerMatch: number;
  totalAssists: number;
  totalYellowCards: number;
  totalRedCards: number;
}

export interface MatchManOfTheMatchResult {
  fixtureId: string;
  player: Player;
  club: Club;
  rating: number;
  goals: number;
  assists: number;
  saves: number;
  cleanSheet: boolean;
}

export interface TeamOfTheRoundSlot {
  slotId: string;
  slotLabel: string;
  pitchX: number;
  pitchY: number;
  player: Player;
  club: Club;
  rating: number;
  goalsInRound: number;
  assistsInRound: number;
  savesInRound: number;
  cleanSheet: boolean;
  matchScoreLabel: string;
  isPlayerOfTheRound: boolean;
}

export interface TeamOfTheRoundResult {
  round: number;
  playedMatchesCount: number;
  totalMatchesInRound: number;
  lineup: TeamOfTheRoundSlot[];
  playerOfTheRound: TeamOfTheRoundSlot | null;
  userHonorees: TeamOfTheRoundSlot[];
}

export interface SeasonBestXISlot {
  slotId: string;
  slotLabel: string;
  pitchX: number;
  pitchY: number;
  player: Player;
  club: Club;
  avgRating: number;
  matchesPlayed: number;
  goals: number;
  assists: number;
  motmCount: number;
  cleanSheets: number;
  saves: number;
  seasonScore: number;
  isPlayerOfTheSeason: boolean;
}

export interface SeasonAwardsSnapshot {
  playedMatchesCount: number;
  totalMatchesCount: number;
  progressPct: number;
  bestXI: SeasonBestXISlot[];
  playerOfTheSeason: SeasonBestXISlot | null;
  mvpRace: SeasonBestXISlot[];
  topScorer: CompetitionPlayerStatEntry | null;
  topAssister: CompetitionPlayerStatEntry | null;
  bestGoalkeeper: CompetitionPlayerStatEntry | null;
  revelationU21: CompetitionPlayerStatEntry | null;
  motmLeader: CompetitionPlayerStatEntry | null;
  userHonorees: SeasonBestXISlot[];
}

function deterministicHash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

function createSeededRng(seedStr: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let state = h >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickWeightedPlayerSeeded(pool: Player[], rand: () => number): Player | undefined {
  if (pool.length === 0) return undefined;
  let totalWeight = 0;
  const weights = new Array<number>(pool.length);
  for (let i = 0; i < pool.length; i++) {
    const w = Math.pow(Math.max(1, pool[i].overall - 45), 2.1);
    weights[i] = w;
    totalWeight += w;
  }
  let r = rand() * totalWeight;
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

/**
 * Generates deterministic, realistic match stat events (goals, assists, yellow/red cards, GK saves)
 * seeded strictly by `fixtureId + homeScore + awayScore`.
 * Shared by CPU quick-simulation AND post-compaction stat reconstruction so EVERY competition
 * in the world (Europa League, Champions League, Premier League, etc.) preserves 100% identical
 * player statistics across sessions with zero save bloat.
 */
export function generateSeededQuickMatchEvents(params: {
  fixtureId: string;
  homeClub: Club;
  awayClub: Club;
  homeScore: number;
  awayScore: number;
  isRivalry?: boolean;
  includeDescriptions?: boolean;
}): MatchEvent[] {
  const {
    fixtureId,
    homeClub,
    awayClub,
    homeScore,
    awayScore,
    isRivalry = false,
    includeDescriptions = false,
  } = params;

  const rand = createSeededRng(`${fixtureId}|${homeClub.id}|${awayClub.id}|${homeScore}-${awayScore}`);

  const getStarters = (club: Club): Player[] => {
    const starters = club.squad.filter((p) => p.isStarter);
    return starters.length > 0 ? starters : club.squad.slice(0, 11);
  };

  const homeStarters = getStarters(homeClub);
  const awayStarters = getStarters(awayClub);

  const pickGoalScorer = (starters: Player[]): Player | undefined => {
    const attackers = starters.filter((p) => p.position === 'FW');
    const mids = starters.filter((p) => p.position === 'MF');
    const defs = starters.filter((p) => p.position === 'DF');
    const roll = rand();
    if (roll < 0.64 && attackers.length > 0) return pickWeightedPlayerSeeded(attackers, rand);
    if (roll < 0.91 && mids.length > 0) return pickWeightedPlayerSeeded(mids, rand);
    if (defs.length > 0) return pickWeightedPlayerSeeded(defs, rand);
    return starters[0];
  };

  const pickGoalAssister = (starters: Player[], scorerId?: string): Player | undefined => {
    if (rand() > 0.75) return undefined;
    const candidates = starters.filter((p) => p.id !== scorerId && p.position !== 'GK');
    if (candidates.length === 0) return undefined;
    const creators = candidates.filter(
      (p) => p.detailedRole === 'MEI' || p.detailedRole === 'LAT' || p.position === 'FW'
    );
    const pool = creators.length > 0 && rand() < 0.82 ? creators : candidates;
    return pickWeightedPlayerSeeded(pool, rand);
  };

  const events: MatchEvent[] = [];

  for (let g = 0; g < homeScore; g++) {
    const minute = Math.floor(rand() * 88) + 2;
    const scorer = pickGoalScorer(homeStarters);
    const assister = pickGoalAssister(homeStarters, scorer?.id);
    events.push({
      id: `ev_h_${g}_${minute}`,
      minute,
      type: 'GOL',
      teamId: homeClub.id,
      playerId: scorer?.id,
      playerName: scorer ? scorer.name : 'Atacante',
      assistPlayerId: assister?.id,
      assistPlayerName: assister?.name,
      description: includeDescriptions
        ? `GOL do ${homeClub.shortName}! Marcado por ${scorer ? scorer.name : 'Jogador'}${assister ? ` (passe de ${assister.name})` : ''}.`
        : '',
      isHomeTeam: true,
    });
  }

  for (let g = 0; g < awayScore; g++) {
    const minute = Math.floor(rand() * 88) + 2;
    const scorer = pickGoalScorer(awayStarters);
    const assister = pickGoalAssister(awayStarters, scorer?.id);
    events.push({
      id: `ev_a_${g}_${minute}`,
      minute,
      type: 'GOL',
      teamId: awayClub.id,
      playerId: scorer?.id,
      playerName: scorer ? scorer.name : 'Atacante',
      assistPlayerId: assister?.id,
      assistPlayerName: assister?.name,
      description: includeDescriptions
        ? `GOL do ${awayClub.shortName}! Marcado por ${scorer ? scorer.name : 'Jogador'}${assister ? ` (passe de ${assister.name})` : ''}.`
        : '',
      isHomeTeam: false,
    });
  }

  const derbyCardExtra = isRivalry ? (rand() < 0.6 ? 1 : 0) : 0;
  const homeYellowCount = Math.floor(rand() * 3) + derbyCardExtra;
  const awayYellowCount = Math.floor(rand() * 3) + (isRivalry && rand() < 0.5 ? 1 : 0);
  const redChance = isRivalry ? 0.08 : 0.05;
  const homeRedCount = rand() < redChance ? 1 : 0;
  const awayRedCount = rand() < redChance ? 1 : 0;

  const getFoulerCandidates = (starters: Player[]) => {
    const defensive = starters.filter((p) => p.position === 'DF' || p.position === 'MF');
    return defensive.length > 0 ? defensive : starters;
  };

  const homeDefPool = getFoulerCandidates(homeStarters);
  const awayDefPool = getFoulerCandidates(awayStarters);

  for (let y = 0; y < homeYellowCount; y++) {
    const minute = Math.floor(rand() * 85) + 5;
    const fouler = homeDefPool[Math.floor(rand() * homeDefPool.length)] || homeStarters[0];
    events.push({
      id: `ev_hy_${y}_${minute}`,
      minute,
      type: 'CARTAO_AMARELO',
      teamId: homeClub.id,
      playerId: fouler?.id,
      playerName: fouler ? fouler.name : 'Jogador',
      description: includeDescriptions
        ? `Cartão amarelo para ${fouler ? fouler.name : 'Jogador'} (${homeClub.shortName}) após falta dura.`
        : '',
      isHomeTeam: true,
    });
  }

  for (let y = 0; y < awayYellowCount; y++) {
    const minute = Math.floor(rand() * 85) + 5;
    const fouler = awayDefPool[Math.floor(rand() * awayDefPool.length)] || awayStarters[0];
    events.push({
      id: `ev_ay_${y}_${minute}`,
      minute,
      type: 'CARTAO_AMARELO',
      teamId: awayClub.id,
      playerId: fouler?.id,
      playerName: fouler ? fouler.name : 'Jogador',
      description: includeDescriptions
        ? `Cartão amarelo para ${fouler ? fouler.name : 'Jogador'} (${awayClub.shortName}) após falta dura.`
        : '',
      isHomeTeam: false,
    });
  }

  for (let r = 0; r < homeRedCount; r++) {
    const minute = Math.floor(rand() * 50) + 40;
    const fouler = homeDefPool[Math.floor(rand() * homeDefPool.length)] || homeStarters[0];
    events.push({
      id: `ev_hr_${r}_${minute}`,
      minute,
      type: 'CARTAO_VERMELHO',
      teamId: homeClub.id,
      playerId: fouler?.id,
      playerName: fouler ? fouler.name : 'Jogador',
      description: includeDescriptions
        ? `CARTÃO VERMELHO para ${fouler ? fouler.name : 'Jogador'} (${homeClub.shortName})! Expulso de campo!`
        : '',
      isHomeTeam: true,
    });
  }

  for (let r = 0; r < awayRedCount; r++) {
    const minute = Math.floor(rand() * 50) + 40;
    const fouler = awayDefPool[Math.floor(rand() * awayDefPool.length)] || awayStarters[0];
    events.push({
      id: `ev_ar_${r}_${minute}`,
      minute,
      type: 'CARTAO_VERMELHO',
      teamId: awayClub.id,
      playerId: fouler?.id,
      playerName: fouler ? fouler.name : 'Jogador',
      description: includeDescriptions
        ? `CARTÃO VERMELHO para ${fouler ? fouler.name : 'Jogador'} (${awayClub.shortName})! Expulso de campo!`
        : '',
      isHomeTeam: false,
    });
  }

  // Goalkeeper saves (1–4 realistic saves per match, slightly higher on clean sheets)
  const homeGk = homeStarters.find((p) => p.position === 'GK') || homeClub.squad.find((p) => p.position === 'GK');
  const awayGk = awayStarters.find((p) => p.position === 'GK') || awayClub.squad.find((p) => p.position === 'GK');
  if (homeGk) {
    const saveCount = Math.max(1, Math.floor(rand() * 3) + (awayScore === 0 ? 1 : 0));
    for (let s = 0; s < saveCount; s++) {
      const minute = Math.floor(rand() * 86) + 3;
      events.push({
        id: `ev_hs_${s}_${minute}`,
        minute,
        type: 'DEFESAÇA',
        teamId: homeClub.id,
        playerId: homeGk.id,
        playerName: homeGk.name,
        description: '',
        isHomeTeam: true,
      });
    }
  }
  if (awayGk) {
    const saveCount = Math.max(1, Math.floor(rand() * 3) + (homeScore === 0 ? 1 : 0));
    for (let s = 0; s < saveCount; s++) {
      const minute = Math.floor(rand() * 86) + 3;
      events.push({
        id: `ev_as_${s}_${minute}`,
        minute,
        type: 'DEFESAÇA',
        teamId: awayClub.id,
        playerId: awayGk.id,
        playerName: awayGk.name,
        description: '',
        isHomeTeam: false,
      });
    }
  }

  events.sort((a, b) => a.minute - b.minute);
  return events;
}

/**
 * Returns the fixture's recorded events if present, or deterministically reconstructs
 * goal/assist/card/save events for played CPU fixtures whose verbose events were compacted
 * on save — guaranteeing complete stats across ALL world & continental competitions.
 */
export function resolveFixtureStatEvents(
  fix: Fixture,
  clubMap: Map<string, Club>
): MatchEvent[] {
  if (!fix.played) return [];
  const rawEvents = fix.events;
  const expectedGoals = (fix.homeScore ?? 0) + (fix.awayScore ?? 0);

  if (rawEvents && rawEvents.length > 0) {
    if (expectedGoals === 0) return rawEvents;
    const hasGoalEvent = rawEvents.some(
      (ev) => ev.type === 'GOL' || ev.type === 'PENALTI_GOL' || ev.type === 'GOL_CONTRA'
    );
    if (hasGoalEvent) return rawEvents;
  }

  const homeClub = clubMap.get(fix.homeTeamId);
  const awayClub = clubMap.get(fix.awayTeamId);
  if (!homeClub || !awayClub) return rawEvents || [];

  return generateSeededQuickMatchEvents({
    fixtureId: fix.id,
    homeClub,
    awayClub,
    homeScore: fix.homeScore ?? 0,
    awayScore: fix.awayScore ?? 0,
  });
}

export interface SingleMatchPlayerPerf {
  player: Player;
  club: Club;
  rating: number;
  goals: number;
  assists: number;
  saves: number;
  cleanSheet: boolean;
  yellows: number;
  reds: number;
}

export function evaluateFixturePlayerPerformances(
  fix: Fixture,
  clubMap: Map<string, Club>,
  preResolvedEvents?: MatchEvent[]
): SingleMatchPlayerPerf[] {
  if (!fix.played) return [];
  const homeClub = clubMap.get(fix.homeTeamId);
  const awayClub = clubMap.get(fix.awayTeamId);
  if (!homeClub || !awayClub) return [];

  const homeScore = fix.homeScore ?? 0;
  const awayScore = fix.awayScore ?? 0;
  const events = preResolvedEvents ?? resolveFixtureStatEvents(fix, clubMap);
  const results: SingleMatchPlayerPerf[] = [];

  const evalTeam = (club: Club, teamScore: number, oppScore: number) => {
    const goalDiff = teamScore - oppScore;
    const cleanSheet = oppScore === 0;

    for (let i = 0; i < club.squad.length; i++) {
      const p = club.squad[i];
      let goals = 0;
      let assists = 0;
      let saves = 0;
      let woodwork = 0;
      let yellows = 0;
      let reds = 0;
      let subbedIn = false;

      for (let j = 0; j < events.length; j++) {
        const ev = events[j];
        if (ev.teamId !== club.id) continue;
        const matchesIdOrName = ev.playerId ? ev.playerId === p.id : ev.playerName === p.name;
        const matchesAssist = ev.assistPlayerId
          ? ev.assistPlayerId === p.id
          : ev.assistPlayerName === p.name;

        if ((ev.type === 'GOL' || ev.type === 'PENALTI_GOL') && matchesIdOrName) {
          goals += 1;
        }
        if ((ev.type === 'GOL' || ev.type === 'PENALTI_GOL') && matchesAssist && !matchesIdOrName) {
          assists += 1;
        }
        if (ev.type === 'DEFESAÇA' && matchesIdOrName) {
          saves += 1;
        }
        if (ev.type === 'CHUTE_TRAVE' && matchesIdOrName) {
          woodwork += 1;
        }
        if (ev.type === 'CARTAO_AMARELO' && matchesIdOrName) {
          yellows += 1;
        }
        if (ev.type === 'CARTAO_VERMELHO' && matchesIdOrName) {
          reds += 1;
        }
        if (ev.type === 'SUBSTITUICAO' && ev.playerId === p.id) {
          subbedIn = true;
        }
      }

      const participated =
        p.isStarter || subbedIn || goals > 0 || assists > 0 || saves > 0 || yellows > 0 || reds > 0;
      if (!participated) continue;

      const variance = (deterministicHash(`${fix.id}_${p.id}`) - 0.42) * 0.55;
      let score = 6.15 + (p.overall - 68) * 0.036 + variance;

      if (goalDiff > 0) {
        score += goalDiff >= 3 ? 0.88 : goalDiff === 2 ? 0.68 : 0.46;
      } else if (goalDiff === 0) {
        score += 0.08;
      } else {
        score -= Math.abs(goalDiff) >= 3 ? 0.62 : 0.34;
      }

      if (cleanSheet) {
        if (p.position === 'GK') score += 0.95;
        else if (p.position === 'DF') score += 0.78;
        else if (p.detailedRole === 'VOL') score += 0.35;
      } else if (oppScore >= 3) {
        if (p.position === 'GK' || p.position === 'DF') score -= 0.45;
      }

      score += goals * 1.35;
      score += assists * 0.9;
      score += Math.min(1.1, saves * 0.55);
      score += Math.min(0.4, woodwork * 0.2);
      score -= yellows * 0.35;
      score -= reds * 1.85;

      const clampedRating = Math.round(Math.max(4.5, Math.min(10.0, score)) * 10) / 10;
      results.push({
        player: p,
        club,
        rating: clampedRating,
        goals,
        assists,
        saves,
        cleanSheet,
        yellows,
        reds,
      });
    }
  };

  evalTeam(homeClub, homeScore, awayScore);
  evalTeam(awayClub, awayScore, homeScore);
  return results;
}

/**
 * Picks the Man of the Match ("Melhor Jogador da Partida") for a single played fixture.
 */
export function computeMatchManOfTheMatch(
  fixture: Fixture,
  clubs: Club[] | Map<string, Club>
): MatchManOfTheMatchResult | null {
  if (!fixture.played) return null;
  const clubMap =
    clubs instanceof Map
      ? clubs
      : new Map<string, Club>(clubs.map((c) => [c.id, c]));

  const perfs = evaluateFixturePlayerPerformances(fixture, clubMap);
  if (perfs.length === 0) return null;

  let best = perfs[0];
  for (let i = 1; i < perfs.length; i++) {
    const c = perfs[i];
    if (
      c.rating > best.rating ||
      (c.rating === best.rating &&
        (c.goals * 2 + c.assists > best.goals * 2 + best.assists ||
          (c.goals * 2 + c.assists === best.goals * 2 + best.assists &&
            c.player.overall > best.player.overall)))
    ) {
      best = c;
    }
  }

  return {
    fixtureId: fixture.id,
    player: best.player,
    club: best.club,
    rating: best.rating,
    goals: best.goals,
    assists: best.assists,
    saves: best.saves,
    cleanSheet: best.cleanSheet,
  };
}

/**
 * Aggregates exact per-competition player statistics directly from played fixtures
 * including goals, assists, G+A, cards, average rating, MOTM awards, saves, and clean sheets.
 */
export function computeCompetitionPlayerStats(
  fixtures: Fixture[],
  clubs: Club[]
): {
  entries: CompetitionPlayerStatEntry[];
  summary: CompetitionAggregateSummary;
} {
  const playedFixtures = fixtures.filter((f) => f.played);

  const clubMap = new Map<string, Club>();
  const playerById = new Map<string, { player: Player; club: Club }>();
  const playerByClubAndName = new Map<string, { player: Player; club: Club }>();

  clubs.forEach((club) => {
    clubMap.set(club.id, club);
    club.squad.forEach((player) => {
      playerById.set(player.id, { player, club });
      playerByClubAndName.set(`${club.id}::${player.name}`, { player, club });
    });
  });

  const statsByPlayerId = new Map<
    string,
    {
      player: Player;
      club: Club;
      matchesPlayed: number;
      ratingSum: number;
      goals: number;
      assists: number;
      yellowCards: number;
      redCards: number;
      motmCount: number;
      cleanSheets: number;
      saves: number;
    }
  >();

  const ensureRecord = (player: Player, club: Club) => {
    let rec = statsByPlayerId.get(player.id);
    if (!rec) {
      rec = {
        player,
        club,
        matchesPlayed: 0,
        ratingSum: 0,
        goals: 0,
        assists: 0,
        yellowCards: 0,
        redCards: 0,
        motmCount: 0,
        cleanSheets: 0,
        saves: 0,
      };
      statsByPlayerId.set(player.id, rec);
    }
    return rec;
  };

  let totalGoals = 0;
  let totalAssists = 0;
  let totalYellowCards = 0;
  let totalRedCards = 0;

  playedFixtures.forEach((fix) => {
    totalGoals += (fix.homeScore || 0) + (fix.awayScore || 0);
    const resolvedEvents = resolveFixtureStatEvents(fix, clubMap);

    // Evaluate all participating players for match rating, clean sheets, saves, and MOTM
    const perfs = evaluateFixturePlayerPerformances(fix, clubMap, resolvedEvents);
    let matchBest: SingleMatchPlayerPerf | null = null;
    for (let i = 0; i < perfs.length; i++) {
      const perf = perfs[i];
      const rec = ensureRecord(perf.player, perf.club);
      rec.matchesPlayed += 1;
      rec.ratingSum += perf.rating;
      rec.saves += perf.saves;
      if (perf.cleanSheet) {
        rec.cleanSheets += 1;
      }
      if (
        !matchBest ||
        perf.rating > matchBest.rating ||
        (perf.rating === matchBest.rating &&
          (perf.goals * 2 + perf.assists > matchBest.goals * 2 + matchBest.assists ||
            (perf.goals * 2 + perf.assists === matchBest.goals * 2 + matchBest.assists &&
              perf.player.overall > matchBest.player.overall)))
      ) {
        matchBest = perf;
      }
    }
    if (matchBest) {
      const bestRec = ensureRecord(matchBest.player, matchBest.club);
      bestRec.motmCount += 1;
    }

    resolvedEvents.forEach((ev) => {
      if (ev.type === 'GOL' || ev.type === 'PENALTI_GOL') {
        const resolvedScorer =
          (ev.playerId && playerById.get(ev.playerId)) ||
          (ev.teamId && ev.playerName ? playerByClubAndName.get(`${ev.teamId}::${ev.playerName}`) : undefined);

        if (resolvedScorer) {
          const rec = ensureRecord(resolvedScorer.player, resolvedScorer.club);
          rec.goals += 1;
        }

        const resolvedAssister =
          (ev.assistPlayerId && playerById.get(ev.assistPlayerId)) ||
          (ev.teamId && ev.assistPlayerName
            ? playerByClubAndName.get(`${ev.teamId}::${ev.assistPlayerName}`)
            : undefined);

        if (resolvedAssister && resolvedAssister.player.id !== resolvedScorer?.player.id) {
          const assistRec = ensureRecord(resolvedAssister.player, resolvedAssister.club);
          assistRec.assists += 1;
          totalAssists += 1;
        }
      } else if (ev.type === 'CARTAO_AMARELO') {
        totalYellowCards += 1;
        const resolved =
          (ev.playerId && playerById.get(ev.playerId)) ||
          (ev.teamId && ev.playerName ? playerByClubAndName.get(`${ev.teamId}::${ev.playerName}`) : undefined);
        if (resolved) {
          const rec = ensureRecord(resolved.player, resolved.club);
          rec.yellowCards += 1;
        }
      } else if (ev.type === 'CARTAO_VERMELHO') {
        totalRedCards += 1;
        const resolved =
          (ev.playerId && playerById.get(ev.playerId)) ||
          (ev.teamId && ev.playerName ? playerByClubAndName.get(`${ev.teamId}::${ev.playerName}`) : undefined);
        if (resolved) {
          const rec = ensureRecord(resolved.player, resolved.club);
          rec.redCards += 1;
        }
      }
    });
  });

  const entries: CompetitionPlayerStatEntry[] = [];
  statsByPlayerId.forEach((rec) => {
    const played = Math.max(1, rec.matchesPlayed);
    const goalContributions = rec.goals + rec.assists;
    const goalsPerMatch = Math.round((rec.goals / played) * 100) / 100;
    const disciplinePoints = rec.yellowCards + rec.redCards * 3;
    const avgRating =
      rec.matchesPlayed > 0
        ? Math.round((rec.ratingSum / rec.matchesPlayed) * 100) / 100
        : 6.5;

    entries.push({
      player: rec.player,
      club: rec.club,
      matchesPlayed: played,
      goals: rec.goals,
      assists: rec.assists,
      goalContributions,
      goalsPerMatch,
      yellowCards: rec.yellowCards,
      redCards: rec.redCards,
      disciplinePoints,
      avgRating,
      motmCount: rec.motmCount,
      cleanSheets: rec.cleanSheets,
      saves: rec.saves,
    });
  });

  const summary: CompetitionAggregateSummary = {
    playedMatches: playedFixtures.length,
    totalMatches: fixtures.length,
    totalGoals,
    avgGoalsPerMatch:
      playedFixtures.length > 0 ? Math.round((totalGoals / playedFixtures.length) * 100) / 100 : 0,
    totalAssists,
    totalYellowCards,
    totalRedCards,
  };

  return { entries, summary };
}

/**
 * Builds the live "Melhor 11 da Temporada" (4-3-3), "Melhor Jogador da Temporada",
 * Top Scorer, Top Assister, Best Goalkeeper, U-21 Revelation, and MOTM Leader
 * for ANY competition (league or cup) from real played fixtures and standings.
 */
export function buildSeasonAwardsAndBestXI(params: {
  entries: CompetitionPlayerStatEntry[];
  summary: CompetitionAggregateSummary;
  standings?: Standing[];
  userClubId?: string;
}): SeasonAwardsSnapshot {
  const { entries, summary, standings = [], userClubId } = params;
  const progressPct =
    summary.totalMatches > 0
      ? Math.min(100, Math.round((summary.playedMatches / summary.totalMatches) * 100))
      : 0;

  if (summary.playedMatches === 0 || entries.length === 0) {
    return {
      playedMatchesCount: 0,
      totalMatchesCount: summary.totalMatches,
      progressPct: 0,
      bestXI: [],
      playerOfTheSeason: null,
      mvpRace: [],
      topScorer: null,
      topAssister: null,
      bestGoalkeeper: null,
      revelationU21: null,
      motmLeader: null,
      userHonorees: [],
    };
  }

  const standingRankMap = new Map<string, number>();
  standings.forEach((s, idx) => {
    standingRankMap.set(s.teamId, idx + 1);
  });

  const maxClubGames = entries.reduce((m, e) => Math.max(m, e.matchesPlayed), 1);
  const minQualifyGames = Math.max(1, Math.floor(maxClubGames * 0.35));

  const computeSeasonScore = (e: CompetitionPlayerStatEntry): number => {
    const rank = standingRankMap.get(e.club.id) || 10;
    const rankBonus =
      rank === 1 ? 0.55 : rank === 2 ? 0.38 : rank <= 4 ? 0.24 : rank <= 8 ? 0.1 : 0;
    const appearanceFactor = Math.min(1, e.matchesPlayed / Math.max(1, maxClubGames * 0.65));

    let posImpact = 0;
    if (e.player.position === 'GK') {
      posImpact =
        (e.cleanSheets / Math.max(1, e.matchesPlayed)) * 1.15 +
        Math.min(0.85, e.saves * 0.08);
    } else if (e.player.position === 'DF') {
      posImpact =
        (e.cleanSheets / Math.max(1, e.matchesPlayed)) * 0.85 +
        e.goals * 0.16 +
        e.assists * 0.14;
    } else if (e.player.position === 'MF') {
      posImpact = e.goals * 0.11 + e.assists * 0.13 + (e.cleanSheets / Math.max(1, e.matchesPlayed)) * 0.25;
    } else {
      posImpact = e.goals * 0.12 + e.assists * 0.09;
    }

    const motmBonus = Math.min(1.4, e.motmCount * 0.26);
    const disciplinePenalty = e.redCards * 0.35 + e.yellowCards * 0.02;

    const raw =
      (e.avgRating * 1.15 + posImpact + motmBonus + rankBonus - disciplinePenalty) *
      (0.75 + 0.25 * appearanceFactor);
    return Math.round(raw * 100) / 100;
  };

  const qualified = entries.filter((e) => e.matchesPlayed >= minQualifyGames);
  const pool = qualified.length >= 11 ? qualified : entries;

  const scoredPool = pool
    .map((entry) => ({
      entry,
      seasonScore: computeSeasonScore(entry),
    }))
    .sort((a, b) => {
      if (b.seasonScore !== a.seasonScore) return b.seasonScore - a.seasonScore;
      if (b.entry.avgRating !== a.entry.avgRating) return b.entry.avgRating - a.entry.avgRating;
      if (b.entry.goalContributions !== a.entry.goalContributions) {
        return b.entry.goalContributions - a.entry.goalContributions;
      }
      return b.entry.player.overall - a.entry.player.overall;
    });

  const usedIds = new Set<string>();
  const pickBest = (
    primary: (c: (typeof scoredPool)[number]) => boolean,
    fallback?: (c: (typeof scoredPool)[number]) => boolean
  ) => {
    const p1 = scoredPool.find((c) => !usedIds.has(c.entry.player.id) && primary(c));
    if (p1) {
      usedIds.add(p1.entry.player.id);
      return p1;
    }
    if (fallback) {
      const p2 = scoredPool.find((c) => !usedIds.has(c.entry.player.id) && fallback(c));
      if (p2) {
        usedIds.add(p2.entry.player.id);
        return p2;
      }
    }
    const anyLeft = scoredPool.find((c) => !usedIds.has(c.entry.player.id));
    if (anyLeft) {
      usedIds.add(anyLeft.entry.player.id);
      return anyLeft;
    }
    return null;
  };

  const formationBlueprint = [
    {
      slotId: 'GK',
      slotLabel: 'GOL',
      pitchX: 50,
      pitchY: 88,
      primary: (c: (typeof scoredPool)[number]) => c.entry.player.position === 'GK',
      fallback: (c: (typeof scoredPool)[number]) => c.entry.player.position === 'GK',
    },
    {
      slotId: 'LB',
      slotLabel: 'LE',
      pitchX: 16,
      pitchY: 67,
      primary: (c: (typeof scoredPool)[number]) => c.entry.player.detailedRole === 'LAT',
      fallback: (c: (typeof scoredPool)[number]) => c.entry.player.position === 'DF',
    },
    {
      slotId: 'CB1',
      slotLabel: 'ZAG',
      pitchX: 38,
      pitchY: 72,
      primary: (c: (typeof scoredPool)[number]) => c.entry.player.detailedRole === 'ZAG',
      fallback: (c: (typeof scoredPool)[number]) => c.entry.player.position === 'DF',
    },
    {
      slotId: 'CB2',
      slotLabel: 'ZAG',
      pitchX: 62,
      pitchY: 72,
      primary: (c: (typeof scoredPool)[number]) => c.entry.player.detailedRole === 'ZAG',
      fallback: (c: (typeof scoredPool)[number]) => c.entry.player.position === 'DF',
    },
    {
      slotId: 'RB',
      slotLabel: 'LD',
      pitchX: 84,
      pitchY: 67,
      primary: (c: (typeof scoredPool)[number]) => c.entry.player.detailedRole === 'LAT',
      fallback: (c: (typeof scoredPool)[number]) => c.entry.player.position === 'DF',
    },
    {
      slotId: 'CM1',
      slotLabel: 'MEI',
      pitchX: 27,
      pitchY: 44,
      primary: (c: (typeof scoredPool)[number]) => c.entry.player.detailedRole === 'MEI',
      fallback: (c: (typeof scoredPool)[number]) => c.entry.player.position === 'MF',
    },
    {
      slotId: 'CDM',
      slotLabel: 'VOL',
      pitchX: 50,
      pitchY: 51,
      primary: (c: (typeof scoredPool)[number]) => c.entry.player.detailedRole === 'VOL',
      fallback: (c: (typeof scoredPool)[number]) => c.entry.player.position === 'MF',
    },
    {
      slotId: 'CM2',
      slotLabel: 'MEI',
      pitchX: 73,
      pitchY: 44,
      primary: (c: (typeof scoredPool)[number]) => c.entry.player.detailedRole === 'MEI',
      fallback: (c: (typeof scoredPool)[number]) => c.entry.player.position === 'MF',
    },
    {
      slotId: 'LW',
      slotLabel: 'ATA',
      pitchX: 21,
      pitchY: 19,
      primary: (c: (typeof scoredPool)[number]) => c.entry.player.position === 'FW',
      fallback: (c: (typeof scoredPool)[number]) => c.entry.player.position === 'MF',
    },
    {
      slotId: 'ST',
      slotLabel: 'CA',
      pitchX: 50,
      pitchY: 14,
      primary: (c: (typeof scoredPool)[number]) => c.entry.player.position === 'FW',
      fallback: (c: (typeof scoredPool)[number]) => c.entry.player.position === 'MF',
    },
    {
      slotId: 'RW',
      slotLabel: 'ATA',
      pitchX: 79,
      pitchY: 19,
      primary: (c: (typeof scoredPool)[number]) => c.entry.player.position === 'FW',
      fallback: (c: (typeof scoredPool)[number]) => c.entry.player.position === 'MF',
    },
  ];

  const bestXI: SeasonBestXISlot[] = [];
  formationBlueprint.forEach((bp) => {
    const chosen = pickBest(bp.primary, bp.fallback);
    if (chosen) {
      bestXI.push({
        slotId: bp.slotId,
        slotLabel: bp.slotLabel,
        pitchX: bp.pitchX,
        pitchY: bp.pitchY,
        player: chosen.entry.player,
        club: chosen.entry.club,
        avgRating: chosen.entry.avgRating,
        matchesPlayed: chosen.entry.matchesPlayed,
        goals: chosen.entry.goals,
        assists: chosen.entry.assists,
        motmCount: chosen.entry.motmCount,
        cleanSheets: chosen.entry.cleanSheets,
        saves: chosen.entry.saves,
        seasonScore: chosen.seasonScore,
        isPlayerOfTheSeason: false,
      });
    }
  });

  // Top 5 MVP race across all qualified players
  const mvpRace: SeasonBestXISlot[] = scoredPool.slice(0, 5).map((item, idx) => ({
    slotId: `MVP_${idx + 1}`,
    slotLabel: item.entry.player.detailedRole,
    pitchX: 50,
    pitchY: 50,
    player: item.entry.player,
    club: item.entry.club,
    avgRating: item.entry.avgRating,
    matchesPlayed: item.entry.matchesPlayed,
    goals: item.entry.goals,
    assists: item.entry.assists,
    motmCount: item.entry.motmCount,
    cleanSheets: item.entry.cleanSheets,
    saves: item.entry.saves,
    seasonScore: item.seasonScore,
    isPlayerOfTheSeason: idx === 0,
  }));

  let playerOfTheSeason: SeasonBestXISlot | null = null;
  if (bestXI.length > 0) {
    const sortedBest = [...bestXI].sort(
      (a, b) =>
        b.seasonScore - a.seasonScore ||
        b.avgRating - a.avgRating ||
        b.goals + b.assists - (a.goals + a.assists)
    );
    const mvpId = mvpRace[0]?.player.id || sortedBest[0].player.id;
    const inXI = bestXI.find((s) => s.player.id === mvpId);
    if (inXI) {
      inXI.isPlayerOfTheSeason = true;
      playerOfTheSeason = inXI;
    } else {
      sortedBest[0].isPlayerOfTheSeason = true;
      playerOfTheSeason = sortedBest[0];
    }
  }

  const topScorer =
    [...entries]
      .filter((e) => e.goals > 0)
      .sort(
        (a, b) =>
          b.goals - a.goals ||
          b.assists - a.assists ||
          a.matchesPlayed - b.matchesPlayed ||
          b.avgRating - a.avgRating
      )[0] || null;

  const topAssister =
    [...entries]
      .filter((e) => e.assists > 0)
      .sort(
        (a, b) =>
          b.assists - a.assists ||
          b.goals - a.goals ||
          a.matchesPlayed - b.matchesPlayed ||
          b.avgRating - a.avgRating
      )[0] || null;

  const bestGoalkeeper =
    scoredPool.find((c) => c.entry.player.position === 'GK')?.entry || null;

  const revelationU21 =
    scoredPool.find((c) => c.entry.player.age <= 21)?.entry ||
    scoredPool.find((c) => c.entry.player.age <= 23)?.entry ||
    null;

  const motmLeader =
    [...entries]
      .filter((e) => e.motmCount > 0)
      .sort(
        (a, b) =>
          b.motmCount - a.motmCount ||
          b.avgRating - a.avgRating ||
          b.goalContributions - a.goalContributions
      )[0] || null;

  const userHonorees = userClubId ? bestXI.filter((s) => s.club.id === userClubId) : [];

  return {
    playedMatchesCount: summary.playedMatches,
    totalMatchesCount: summary.totalMatches,
    progressPct,
    bestXI,
    playerOfTheSeason,
    mvpRace,
    topScorer,
    topAssister,
    bestGoalkeeper,
    revelationU21,
    motmLeader,
    userHonorees,
  };
}

/**
 * Builds the 4-3-3 Team of the Round ("Seleção da Rodada") and crowns the
 * "Craque da Rodada" from all played matches of a specific competition round.
 */
export function buildTeamOfTheRound(
  fixtures: Fixture[],
  round: number,
  clubs: Club[],
  userClubId?: string
): TeamOfTheRoundResult {
  const roundFixtures = fixtures.filter((f) => f.round === round);
  const playedRoundFixtures = roundFixtures.filter((f) => f.played);

  if (playedRoundFixtures.length === 0) {
    return {
      round,
      playedMatchesCount: 0,
      totalMatchesInRound: roundFixtures.length,
      lineup: [],
      playerOfTheRound: null,
      userHonorees: [],
    };
  }

  const clubMap = new Map<string, Club>();
  clubs.forEach((c) => clubMap.set(c.id, c));

  interface CandidatePerformance {
    player: Player;
    club: Club;
    rating: number;
    goalsInRound: number;
    assistsInRound: number;
    savesInRound: number;
    cleanSheet: boolean;
    matchScoreLabel: string;
  }

  const bestCandidateByPlayerId = new Map<string, CandidatePerformance>();

  playedRoundFixtures.forEach((fix) => {
    const homeClub = clubMap.get(fix.homeTeamId);
    const awayClub = clubMap.get(fix.awayTeamId);
    if (!homeClub || !awayClub) return;

    const homeScore = fix.homeScore ?? 0;
    const awayScore = fix.awayScore ?? 0;
    const matchScoreLabel = `${homeClub.initials} ${homeScore} x ${awayScore} ${awayClub.initials}`;
    const events = resolveFixtureStatEvents(fix, clubMap);

    const evaluateClubSquad = (club: Club, teamScore: number, oppScore: number) => {
      const goalDiff = teamScore - oppScore;
      const cleanSheet = oppScore === 0;

      club.squad.forEach((p) => {
        let goals = 0;
        let assists = 0;
        let saves = 0;
        let woodwork = 0;
        let yellows = 0;
        let reds = 0;
        let subbedIn = false;

        events.forEach((ev) => {
          if (ev.teamId !== club.id) return;
          const matchesIdOrName = ev.playerId ? ev.playerId === p.id : ev.playerName === p.name;
          const matchesAssist = ev.assistPlayerId
            ? ev.assistPlayerId === p.id
            : ev.assistPlayerName === p.name;

          if ((ev.type === 'GOL' || ev.type === 'PENALTI_GOL') && matchesIdOrName) {
            goals += 1;
          }
          if ((ev.type === 'GOL' || ev.type === 'PENALTI_GOL') && matchesAssist && !matchesIdOrName) {
            assists += 1;
          }
          if (ev.type === 'DEFESAÇA' && matchesIdOrName) {
            saves += 1;
          }
          if (ev.type === 'CHUTE_TRAVE' && matchesIdOrName) {
            woodwork += 1;
          }
          if (ev.type === 'CARTAO_AMARELO' && matchesIdOrName) {
            yellows += 1;
          }
          if (ev.type === 'CARTAO_VERMELHO' && matchesIdOrName) {
            reds += 1;
          }
          if (ev.type === 'SUBSTITUICAO' && ev.playerId === p.id) {
            subbedIn = true;
          }
        });

        const participated =
          p.isStarter || subbedIn || goals > 0 || assists > 0 || saves > 0 || yellows > 0 || reds > 0;
        if (!participated) return;

        const variance = (deterministicHash(`${fix.id}_${p.id}`) - 0.42) * 0.55;
        let score = 6.15 + (p.overall - 68) * 0.036 + variance;

        // Result impact
        if (goalDiff > 0) {
          score += goalDiff >= 3 ? 0.88 : goalDiff === 2 ? 0.68 : 0.46;
        } else if (goalDiff === 0) {
          score += 0.08;
        } else {
          score -= Math.abs(goalDiff) >= 3 ? 0.62 : 0.34;
        }

        // Defensive & clean sheet bonuses
        if (cleanSheet) {
          if (p.position === 'GK') score += 0.95;
          else if (p.position === 'DF') score += 0.78;
          else if (p.detailedRole === 'VOL') score += 0.35;
        } else if (oppScore >= 3) {
          if (p.position === 'GK' || p.position === 'DF') score -= 0.45;
        }

        // Individual contributions
        score += goals * 1.35;
        score += assists * 0.9;
        score += Math.min(1.1, saves * 0.55);
        score += Math.min(0.4, woodwork * 0.2);
        score -= yellows * 0.35;
        score -= reds * 1.85;

        const clampedRating = Math.round(Math.max(4.5, Math.min(10.0, score)) * 10) / 10;

        const existing = bestCandidateByPlayerId.get(p.id);
        if (!existing || clampedRating > existing.rating) {
          bestCandidateByPlayerId.set(p.id, {
            player: p,
            club,
            rating: clampedRating,
            goalsInRound: goals,
            assistsInRound: assists,
            savesInRound: saves,
            cleanSheet,
            matchScoreLabel,
          });
        }
      });
    };

    evaluateClubSquad(homeClub, homeScore, awayScore);
    evaluateClubSquad(awayClub, awayScore, homeScore);
  });

  const allCandidates = Array.from(bestCandidateByPlayerId.values()).sort((a, b) => {
    if (b.rating !== a.rating) return b.rating - a.rating;
    const contribB = b.goalsInRound * 2 + b.assistsInRound;
    const contribA = a.goalsInRound * 2 + a.assistsInRound;
    if (contribB !== contribA) return contribB - contribA;
    return b.player.overall - a.player.overall;
  });

  const usedIds = new Set<string>();
  const pickBest = (
    primaryPredicate: (c: CandidatePerformance) => boolean,
    fallbackPredicate?: (c: CandidatePerformance) => boolean
  ): CandidatePerformance | null => {
    const primary = allCandidates.find((c) => !usedIds.has(c.player.id) && primaryPredicate(c));
    if (primary) {
      usedIds.add(primary.player.id);
      return primary;
    }
    if (fallbackPredicate) {
      const fallback = allCandidates.find((c) => !usedIds.has(c.player.id) && fallbackPredicate(c));
      if (fallback) {
        usedIds.add(fallback.player.id);
        return fallback;
      }
    }
    const anyLeft = allCandidates.find((c) => !usedIds.has(c.player.id));
    if (anyLeft) {
      usedIds.add(anyLeft.player.id);
      return anyLeft;
    }
    return null;
  };

  const formationBlueprint: {
    slotId: string;
    slotLabel: string;
    pitchX: number;
    pitchY: number;
    primary: (c: CandidatePerformance) => boolean;
    fallback: (c: CandidatePerformance) => boolean;
  }[] = [
    {
      slotId: 'GK',
      slotLabel: 'GOL',
      pitchX: 50,
      pitchY: 88,
      primary: (c) => c.player.position === 'GK',
      fallback: (c) => c.player.position === 'GK',
    },
    {
      slotId: 'LB',
      slotLabel: 'LE',
      pitchX: 16,
      pitchY: 67,
      primary: (c) => c.player.detailedRole === 'LAT',
      fallback: (c) => c.player.position === 'DF',
    },
    {
      slotId: 'CB1',
      slotLabel: 'ZAG',
      pitchX: 38,
      pitchY: 72,
      primary: (c) => c.player.detailedRole === 'ZAG',
      fallback: (c) => c.player.position === 'DF',
    },
    {
      slotId: 'CB2',
      slotLabel: 'ZAG',
      pitchX: 62,
      pitchY: 72,
      primary: (c) => c.player.detailedRole === 'ZAG',
      fallback: (c) => c.player.position === 'DF',
    },
    {
      slotId: 'RB',
      slotLabel: 'LD',
      pitchX: 84,
      pitchY: 67,
      primary: (c) => c.player.detailedRole === 'LAT',
      fallback: (c) => c.player.position === 'DF',
    },
    {
      slotId: 'CM1',
      slotLabel: 'MEI',
      pitchX: 27,
      pitchY: 44,
      primary: (c) => c.player.detailedRole === 'MEI',
      fallback: (c) => c.player.position === 'MF',
    },
    {
      slotId: 'CDM',
      slotLabel: 'VOL',
      pitchX: 50,
      pitchY: 51,
      primary: (c) => c.player.detailedRole === 'VOL',
      fallback: (c) => c.player.position === 'MF',
    },
    {
      slotId: 'CM2',
      slotLabel: 'MEI',
      pitchX: 73,
      pitchY: 44,
      primary: (c) => c.player.detailedRole === 'MEI',
      fallback: (c) => c.player.position === 'MF',
    },
    {
      slotId: 'LW',
      slotLabel: 'ATA',
      pitchX: 21,
      pitchY: 19,
      primary: (c) => c.player.position === 'FW',
      fallback: (c) => c.player.position === 'MF',
    },
    {
      slotId: 'ST',
      slotLabel: 'CA',
      pitchX: 50,
      pitchY: 14,
      primary: (c) => c.player.position === 'FW',
      fallback: (c) => c.player.position === 'MF',
    },
    {
      slotId: 'RW',
      slotLabel: 'ATA',
      pitchX: 79,
      pitchY: 19,
      primary: (c) => c.player.position === 'FW',
      fallback: (c) => c.player.position === 'MF',
    },
  ];

  const lineup: TeamOfTheRoundSlot[] = [];
  formationBlueprint.forEach((bp) => {
    const chosen = pickBest(bp.primary, bp.fallback);
    if (chosen) {
      lineup.push({
        slotId: bp.slotId,
        slotLabel: bp.slotLabel,
        pitchX: bp.pitchX,
        pitchY: bp.pitchY,
        player: chosen.player,
        club: chosen.club,
        rating: chosen.rating,
        goalsInRound: chosen.goalsInRound,
        assistsInRound: chosen.assistsInRound,
        savesInRound: chosen.savesInRound,
        cleanSheet: chosen.cleanSheet,
        matchScoreLabel: chosen.matchScoreLabel,
        isPlayerOfTheRound: false,
      });
    }
  });

  let playerOfTheRound: TeamOfTheRoundSlot | null = null;
  if (lineup.length > 0) {
    const sortedLineup = [...lineup].sort((a, b) => {
      if (b.rating !== a.rating) return b.rating - a.rating;
      const ca = a.goalsInRound * 2 + a.assistsInRound;
      const cb = b.goalsInRound * 2 + b.assistsInRound;
      if (cb !== ca) return cb - ca;
      return b.player.overall - a.player.overall;
    });
    const mvpId = sortedLineup[0].player.id;
    lineup.forEach((slot) => {
      if (slot.player.id === mvpId) {
        slot.isPlayerOfTheRound = true;
        playerOfTheRound = slot;
      }
    });
  }

  const userHonorees = userClubId ? lineup.filter((s) => s.club.id === userClubId) : [];

  return {
    round,
    playedMatchesCount: playedRoundFixtures.length,
    totalMatchesInRound: roundFixtures.length,
    lineup,
    playerOfTheRound,
    userHonorees,
  };
}
