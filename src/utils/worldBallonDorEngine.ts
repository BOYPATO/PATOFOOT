import {
  Club,
  GameSave,
  InboxMessage,
  Player,
  WorldBallonDorAward,
  WorldBallonDorCandidate,
} from '../types/game';
import {
  EUROPEAN_LEAGUES_META,
  getClubEuropeanLeagueId,
} from './europeLeaguesEngine';
import {
  SOUTH_AMERICAN_LEAGUES_META,
  getClubSouthAmericanLeagueId,
} from './southAmericaLeaguesEngine';
import {
  WORLD_LEAGUES_META,
  getClubWorldLeagueId,
} from './worldLeaguesEngine';
import { resolveCupChampionId } from './multiLeagueEngine';

export interface BallonDorLeaguePrestige {
  label: string;
  multiplier: number;
  eligibleForWorldBallonDor: boolean;
  tierLabel: 'ELITE_TOP5' | 'PRIMEIRA_DIVISAO' | 'DIVISAO_INFERIOR';
}

export function getClubLeaguePrestige(club: Club): BallonDorLeaguePrestige {
  if (club.division === 'EU') {
    const euId = getClubEuropeanLeagueId(club);
    const meta = euId ? EUROPEAN_LEAGUES_META[euId] : null;
    const isLowerTier = Boolean(
      (meta && meta.tier > 1) ||
        euId === 'eng_championship' ||
        euId === 'eng_league_one' ||
        euId === 'eng_league_two' ||
        euId === 'ger_bundesliga2' ||
        euId === 'fra_ligue2' ||
        euId === 'esp_laliga2' ||
        euId === 'ita_serie_b' ||
        euId === 'por_liga2' ||
        euId === 'ned_eerste' ||
        euId === 'bel_challenger_pro'
    );
    if (isLowerTier) {
      return {
        label: meta ? meta.shortName : 'Divisão de Acesso (EU)',
        multiplier: 0,
        eligibleForWorldBallonDor: false,
        tierLabel: 'DIVISAO_INFERIOR',
      };
    }
    const isTop5 =
      euId === 'eng_premier' ||
      euId === 'esp_laliga' ||
      euId === 'ita_serie_a' ||
      euId === 'ger_bundesliga' ||
      euId === 'fra_ligue1';
    return {
      label: meta ? meta.shortName : 'Europa 1ª Div.',
      multiplier: isTop5 ? 1.34 : 1.04,
      eligibleForWorldBallonDor: true,
      tierLabel: isTop5 ? 'ELITE_TOP5' : 'PRIMEIRA_DIVISAO',
    };
  }

  if (club.division === 'SA') {
    const saId = getClubSouthAmericanLeagueId(club);
    const meta = saId ? SOUTH_AMERICAN_LEAGUES_META[saId] : null;
    return {
      label: meta ? meta.shortName : 'América do Sul',
      multiplier: saId === 'liga_arg' ? 0.97 : 0.85,
      eligibleForWorldBallonDor: true,
      tierLabel: 'PRIMEIRA_DIVISAO',
    };
  }

  if (club.division === 'WL') {
    const wlId = getClubWorldLeagueId(club);
    const meta = wlId ? WORLD_LEAGUES_META[wlId] : null;
    const isMajorWorld = wlId === 'sau_pro' || wlId === 'usa_mls' || wlId === 'mex_ligamx';
    return {
      label: meta ? meta.shortName : 'Liga Internacional',
      multiplier: isMajorWorld ? 0.88 : 0.8,
      eligibleForWorldBallonDor: true,
      tierLabel: 'PRIMEIRA_DIVISAO',
    };
  }

  if (club.division === 'A') {
    return {
      label: 'Brasileirão Série A',
      multiplier: 1.06,
      eligibleForWorldBallonDor: true,
      tierLabel: 'PRIMEIRA_DIVISAO',
    };
  }
  if (club.division === 'B') {
    return {
      label: 'Brasileirão Série B',
      multiplier: 0,
      eligibleForWorldBallonDor: false,
      tierLabel: 'DIVISAO_INFERIOR',
    };
  }
  if (club.division === 'C') {
    return {
      label: 'Brasileirão Série C',
      multiplier: 0,
      eligibleForWorldBallonDor: false,
      tierLabel: 'DIVISAO_INFERIOR',
    };
  }
  return {
    label: club.division === 'EST' ? 'Campeonato Estadual' : 'Brasileirão Série D',
    multiplier: 0,
    eligibleForWorldBallonDor: false,
    tierLabel: 'DIVISAO_INFERIOR',
  };
}

export function isClubEligibleForWorldBallonDor(club: Club): boolean {
  return getClubLeaguePrestige(club).eligibleForWorldBallonDor;
}

function isMajorEliteTrophyName(competitionName: string): boolean {
  const n = competitionName.toLowerCase();
  if (
    n.includes('série b') ||
    n.includes('serie b') ||
    n.includes('série c') ||
    n.includes('serie c') ||
    n.includes('série d') ||
    n.includes('serie d') ||
    n.includes('estadual') ||
    n.includes('paulista') ||
    n.includes('carioca') ||
    n.includes('mineiro') ||
    n.includes('gaúcho') ||
    n.includes('gaucho') ||
    n.includes('potiguar') ||
    n.includes('nordeste') ||
    n.includes('copa verde') ||
    n.includes('championship') ||
    n.includes('league one') ||
    n.includes('league two') ||
    n.includes('2. bundesliga') ||
    n.includes('ligue 2') ||
    n.includes('laliga 2') ||
    n.includes('pré-temporada')
  ) {
    return false;
  }
  return true;
}

function collectSeasonChampionClubIds(state: GameSave, targetYear: number): Map<string, number> {
  const bonusByClubId = new Map<string, number>();
  const addBonus = (clubId: string | undefined, pts: number) => {
    if (!clubId || clubId === 'tbd') return;
    bonusByClubId.set(clubId, (bonusByClubId.get(clubId) || 0) + pts);
  };

  // Elite Continental & World Champions (highest weight in Ballon d'Or voting)
  addBonus(resolveCupChampionId(state.fixturesChampionsLeague), 58);
  addBonus(resolveCupChampionId(state.fixturesSuperMundial), 52);
  addBonus(resolveCupChampionId(state.fixturesLibertadores), 42);
  addBonus(resolveCupChampionId(state.fixturesIntercontinental), 30);
  addBonus(resolveCupChampionId(state.fixturesCopaInternacional), 26);
  addBonus(resolveCupChampionId(state.fixturesEuropaLeague), 24);
  addBonus(resolveCupChampionId(state.fixturesConcacafChampions), 20);
  addBonus(resolveCupChampionId(state.fixturesAfcChampions), 22);
  addBonus(resolveCupChampionId(state.fixturesCafChampions), 20);
  addBonus(resolveCupChampionId(state.fixturesCafConfederation), 12);
  addBonus(resolveCupChampionId(state.fixturesSulamericana), 18);
  addBonus(resolveCupChampionId(state.fixturesCopaBrasil), 16);

  // 1st-Division National League Leaders / Champions ONLY
  if ((state.standingsA?.[0]?.played || 0) >= 10) {
    addBonus(state.standingsA[0]?.teamId, 24);
  }
  if (state.standingsEurope) {
    for (const [euId, list] of Object.entries(state.standingsEurope)) {
      const meta = EUROPEAN_LEAGUES_META[euId as keyof typeof EUROPEAN_LEAGUES_META];
      if (meta && meta.tier > 1) continue;
      if ((list?.[0]?.played || 0) >= 10) {
        const isTop5 =
          euId === 'eng_premier' ||
          euId === 'esp_laliga' ||
          euId === 'ita_serie_a' ||
          euId === 'ger_bundesliga' ||
          euId === 'fra_ligue1';
        addBonus(list?.[0]?.teamId, isTop5 ? 34 : 18);
      }
    }
  }
  if (state.standingsSouthAmerica) {
    for (const [saId, list] of Object.entries(state.standingsSouthAmerica)) {
      if ((list?.[0]?.played || 0) >= 10) {
        addBonus(list?.[0]?.teamId, saId === 'liga_arg' ? 18 : 12);
      }
    }
  }
  if (state.standingsWorldLeagues) {
    for (const list of Object.values(state.standingsWorldLeagues)) {
      if ((list?.[0]?.played || 0) >= 10) {
        addBonus(list?.[0]?.teamId, 12);
      }
    }
  }

  // Only credit major 1st-division / continental trophies from trophyHistory (never Série B/C/D or Estaduais)
  for (const t of state.trophyHistory || []) {
    if (t.year === targetYear && isMajorEliteTrophyName(t.competition)) {
      const winnerClub = state.clubs.find((c) => c.name === t.championTeamName);
      if (winnerClub && isClubEligibleForWorldBallonDor(winnerClub)) {
        addBonus(winnerClub.id, 14);
      }
    }
  }

  return bonusByClubId;
}

function scorePlayerForBallonDor(
  player: Player,
  club: Club,
  clubTitleBonus: number,
  hasSeasonMatches: boolean
): { points: number; leagueLabel: string } {
  const { label: leagueLabel, multiplier } = getClubLeaguePrestige(club);

  // World-class OVR pedigree rises sharply for elite 84-94 OVR stars
  const worldClassPedigree =
    Math.pow(Math.max(0, player.overall - 74), 1.48) * 3.1 +
    Math.max(0, club.reputation - 55) * 0.75;

  if (!hasSeasonMatches) {
    const baseProj =
      worldClassPedigree * 1.15 +
      (player.ratingAverage - 6.5) * 26 +
      (player.position === 'FW' ? 7 : player.position === 'MF' ? 5 : 2);
    return {
      points: Math.max(10, Math.round(baseProj * multiplier)),
      leagueLabel,
    };
  }

  const goalWeight =
    player.position === 'FW'
      ? 3.8
      : player.position === 'MF'
      ? 4.7
      : player.position === 'DF'
      ? 6.0
      : 7.0;
  const assistWeight = 3.2;

  const matches = Math.max(0, player.matches);
  const sampleConfidence = Math.min(1, matches / 10);

  // Blend per-match rate (60%) + capped volume (40%) so split-calendar European leagues aren't penalized
  const rawContribution = player.goals * goalWeight + player.assists * assistWeight;
  const rateNormalized =
    matches > 0 ? (rawContribution / Math.max(12, matches)) * 28 : 0;
  const volumeContribution = Math.min(145, rawContribution);
  const productionScore = (rateNormalized * 0.6 + volumeContribution * 0.4) * sampleConfidence;

  // Match rating & positional excellence (allows world-class MF, DF, and GK to genuinely contend)
  const ratingScore =
    matches >= 4 ? Math.max(-15, (player.ratingAverage - 6.4) * 42) * sampleConfidence : 0;
  const nonStrikerExcellence =
    matches >= 8 && player.ratingAverage >= 7.1
      ? player.position === 'GK'
        ? (player.ratingAverage - 6.8) * 38 + Math.max(0, player.overall - 80) * 2.4
        : player.position === 'DF'
        ? (player.ratingAverage - 6.9) * 32 + Math.max(0, player.overall - 80) * 1.8
        : player.position === 'MF'
        ? (player.ratingAverage - 7.0) * 20
        : 0
      : 0;

  const disciplinePenalty = player.redCards * 6;

  // Club titles only grant full weight to players who actually contributed meaningfully
  const effectiveTitleBonus = clubTitleBonus * Math.min(1, Math.max(0.25, matches / 12));

  const rawPoints =
    (worldClassPedigree +
      productionScore +
      ratingScore +
      nonStrikerExcellence +
      effectiveTitleBonus -
      disciplinePenalty) *
    multiplier;

  return {
    points: Math.max(5, Math.round(rawPoints)),
    leagueLabel,
  };
}

/**
 * Computes the live or season-end World Ballon d'Or Top 10, Podium (Gold/Silver/Bronze),
 * and Golden Boy U-21 strictly across eligible 1st-division clubs worldwide.
 */
export function computeWorldBallonDorStandings(
  state: GameSave,
  targetYear?: number
): WorldBallonDorAward {
  const year = targetYear ?? state.currentSeasonYear;
  const clubTitleBonuses = collectSeasonChampionClubIds(state, year);

  const eligibleClubs = state.clubs.filter((club) => isClubEligibleForWorldBallonDor(club));
  const activeClubPool = eligibleClubs.length >= 10 ? eligibleClubs : state.clubs;

  const maxMatchesAnyPlayer = activeClubPool.reduce((maxM, club) => {
    const clubMax = club.squad.reduce((m, p) => (p.matches > m ? p.matches : m), 0);
    return clubMax > maxM ? clubMax : maxM;
  }, 0);
  const hasSeasonMatches = maxMatchesAnyPlayer >= 3;

  const allScored: WorldBallonDorCandidate[] = [];
  const goldenBoyScored: WorldBallonDorCandidate[] = [];

  for (const club of activeClubPool) {
    const titleBonus = clubTitleBonuses.get(club.id) || 0;
    const isReputableClub = club.reputation >= 62;

    for (const player of club.squad) {
      if (hasSeasonMatches && player.matches < 3 && player.overall < 86) continue;

      const { points, leagueLabel } = scorePlayerForBallonDor(
        player,
        club,
        titleBonus,
        hasSeasonMatches
      );

      const candidate: WorldBallonDorCandidate = {
        rank: 0,
        playerId: player.id,
        playerName: player.name,
        nationality: player.nationality || 'Brasil',
        detailedRole: player.detailedRole,
        age: player.age,
        overall: player.overall,
        clubId: club.id,
        clubName: club.name,
        clubShortName: club.shortName,
        clubColors: club.colors,
        leagueLabel,
        goals: player.goals,
        assists: player.assists,
        matches: player.matches,
        ratingAverage: player.ratingAverage,
        ballonDorPoints: points,
        userWon: club.id === state.userClubId,
      };

      // Golden Boy U-21: 1st-division clubs only, age <= 21, minimum 74 OVR
      if (player.age <= 21 && player.overall >= 74) {
        goldenBoyScored.push(candidate);
      }

      // World Ballon d'Or: 1st-division clubs only, elite quality floor (OVR >= 79 & club rep >= 62)
      if (player.overall >= 79 && isReputableClub) {
        allScored.push(candidate);
      }
    }
  }

  // Safety fallback if a tiny custom save had fewer than 10 players with OVR >= 79
  if (allScored.length < 10) {
    for (const club of activeClubPool) {
      const titleBonus = clubTitleBonuses.get(club.id) || 0;
      for (const player of club.squad) {
        if (allScored.some((c) => c.playerId === player.id)) continue;
        if (player.overall < 74) continue;
        const { points, leagueLabel } = scorePlayerForBallonDor(
          player,
          club,
          titleBonus,
          hasSeasonMatches
        );
        allScored.push({
          rank: 0,
          playerId: player.id,
          playerName: player.name,
          nationality: player.nationality || 'Brasil',
          detailedRole: player.detailedRole,
          age: player.age,
          overall: player.overall,
          clubId: club.id,
          clubName: club.name,
          clubShortName: club.shortName,
          clubColors: club.colors,
          leagueLabel,
          goals: player.goals,
          assists: player.assists,
          matches: player.matches,
          ratingAverage: player.ratingAverage,
          ballonDorPoints: points,
          userWon: club.id === state.userClubId,
        });
      }
    }
  }

  const sortCandidates = (a: WorldBallonDorCandidate, b: WorldBallonDorCandidate) => {
    if (b.ballonDorPoints !== a.ballonDorPoints) return b.ballonDorPoints - a.ballonDorPoints;
    if (b.overall !== a.overall) return b.overall - a.overall;
    return b.goals + b.assists - (a.goals + a.assists);
  };

  allScored.sort(sortCandidates);
  goldenBoyScored.sort(sortCandidates);

  const top10 = allScored.slice(0, 10).map((cand, idx) => ({
    ...cand,
    rank: idx + 1,
  }));

  const goldenBoyU21 = goldenBoyScored[0]
    ? {
        ...goldenBoyScored[0],
        rank: 1,
      }
    : undefined;

  const fallbackCandidate = (rank: number, name: string): WorldBallonDorCandidate => ({
    rank,
    playerId: `fallback_bd_${rank}`,
    playerName: name,
    nationality: 'Brasil',
    detailedRole: 'ATA',
    age: 25,
    overall: 90 - rank,
    clubId: state.userClubId,
    clubName: 'Futebol Mundial',
    clubShortName: 'MUN',
    clubColors: { primary: '#f59e0b', secondary: '#0f172a', text: '#ffffff' },
    leagueLabel: 'Futebol Mundial',
    goals: 0,
    assists: 0,
    matches: 0,
    ratingAverage: 7.5,
    ballonDorPoints: 100 - rank * 10,
    userWon: false,
  });

  return {
    year,
    awardedAtDate: state.currentDate,
    winner: top10[0] || fallbackCandidate(1, 'Melhor do Mundo'),
    silver: top10[1] || fallbackCandidate(2, 'Bola de Prata'),
    bronze: top10[2] || fallbackCandidate(3, 'Bola de Bronze'),
    goldenBoyU21,
    top10,
  };
}

/**
 * Awards the official annual World Ballon d'Or at the end of a calendar/season cycle,
 * granting +1 OVR and market value boost to the winner (and Golden Boy U-21) + club prestige bonus.
 */
export function processWorldBallonDorCeremony(
  state: GameSave,
  ceremonyYear: number,
  ceremonyDate: string
): { updatedState: GameSave; award: WorldBallonDorAward | null } {
  const existing = state.worldBallonDorHistory || [];
  if (existing.some((a) => a.year === ceremonyYear)) {
    return {
      updatedState: state,
      award: existing.find((a) => a.year === ceremonyYear) || null,
    };
  }

  const computed = computeWorldBallonDorStandings(state, ceremonyYear);
  const award: WorldBallonDorAward = {
    ...computed,
    year: ceremonyYear,
    awardedAtDate: ceremonyDate,
  };

  const winnerId = award.winner.playerId;
  const winnerClubId = award.winner.clubId;
  const goldenBoyId = award.goldenBoyU21?.playerId;

  const updatedClubs = state.clubs.map((club) => {
    const hasWinner = club.id === winnerClubId;
    const hasGoldenBoy = Boolean(goldenBoyId && club.squad.some((p) => p.id === goldenBoyId));
    if (!hasWinner && !hasGoldenBoy) return club;

    const prestigePrize = hasWinner ? 15_000_000 : 0;
    return {
      ...club,
      finances:
        prestigePrize > 0
          ? {
              ...club.finances,
              balance: club.finances.balance + prestigePrize,
              totalIncomeSeason: club.finances.totalIncomeSeason + prestigePrize,
            }
          : club.finances,
      squad: club.squad.map((p) => {
        if (p.id === winnerId) {
          return {
            ...p,
            overall: Math.min(99, p.overall + 1),
            marketValue: p.marketValue + 35_000_000,
            morale: 'Excelente' as const,
          };
        }
        if (goldenBoyId && p.id === goldenBoyId) {
          return {
            ...p,
            overall: Math.min(99, p.overall + 1),
            marketValue: p.marketValue + 18_000_000,
            morale: 'Excelente' as const,
          };
        }
        return p;
      }),
    };
  });

  const userWonGold = award.winner.clubId === state.userClubId;
  const galaMsg: InboxMessage = {
    id: `msg_ballon_dor_${ceremonyYear}_${Date.now()}`,
    title: userWonGold
      ? `🥇 BOLA DE OURO NO SEU CLUBE! ${award.winner.playerName} é eleito o Melhor do Mundo em ${ceremonyYear}!`
      : `🌍 Gala Bola de Ouro ${ceremonyYear}: ${award.winner.playerName} (${award.winner.clubShortName}) é o Melhor do Mundo!`,
    message: `Em cerimônia histórica da temporada ${ceremonyYear}, ${award.winner.playerName} (${award.winner.clubName} · ${award.winner.leagueLabel}) conquistou a Bola de Ouro Mundial com ${award.winner.goals} gols e ${award.winner.assists} assistências (${award.winner.ballonDorPoints} pts)! Pódio completo: 2º ${award.silver.playerName} (${award.silver.clubShortName}) com a Bola de Prata e 3º ${award.bronze.playerName} (${award.bronze.clubShortName}) com a Bola de Bronze.${
      award.goldenBoyU21
        ? ` Jovem Sub-21 do Mundo (Golden Boy): ${award.goldenBoyU21.playerName} (${award.goldenBoyU21.clubShortName}).`
        : ''
    }${
      userWonGold
        ? ' Seu clube recebeu +R$ 15.000.000 de bônus internacional de imagem e o craque subiu +1 de Overall!'
        : ''
    }`,
    date: ceremonyDate,
    round: state.currentRound,
    read: false,
    type: 'AWARD',
  };

  return {
    updatedState: {
      ...state,
      clubs: updatedClubs,
      worldBallonDorHistory: [award, ...existing],
      inbox: [galaMsg, ...state.inbox],
    },
    award,
  };
}
