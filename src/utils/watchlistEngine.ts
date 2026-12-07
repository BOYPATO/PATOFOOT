import {
  Club,
  PendingTransferDeal,
  Player,
  ScoutedProspect,
  WatchlistEntry,
  WatchlistPlayerSnapshot,
} from '../types/game';
import { findPendingTransferForPlayer } from './transferWindowEngine';

export type WatchlistAvailabilityKind =
  | 'FREE_AGENT'
  | 'BOSMAN'
  | 'LOAN_LISTED'
  | 'UNDER_CONTRACT'
  | 'IN_USER_CLUB'
  | 'SCOUTED_PROSPECT'
  | 'UNAVAILABLE';

export interface ResolvedWatchlistItem {
  entry: WatchlistEntry;
  player: Player;
  club: Club | null;
  availabilityKind: WatchlistAvailabilityKind;
  pendingDeal?: PendingTransferDeal;
  scoutedProspect?: ScoutedProspect;
  affordableNow: boolean;
  isUserClubPlayer: boolean;
  isUnavailable: boolean;
  lastKnownClubName?: string;
}

export function buildWatchlistSnapshot(
  player: Player,
  club?: Club | null
): WatchlistPlayerSnapshot {
  return {
    name: player.name,
    position: player.position,
    detailedRole: player.detailedRole,
    overall: player.overall,
    potential: Math.max(player.overall, player.potential || player.overall),
    age: player.age,
    marketValue: player.marketValue || 0,
    wage: player.wage || 0,
    nationality: player.nationality,
    preferredFoot: player.preferredFoot,
    specialSkill: player.specialSkill,
    clubId: club?.id,
    clubName: club?.name,
    clubShortName: club?.shortName,
    isStarter: player.isStarter,
    contractYears: player.contractYears,
    morale: player.morale,
    isListedForSale: player.isListedForSale,
    isListedForLoan: player.isListedForLoan,
  };
}

export function isPlayerInWatchlist(
  watchlist: WatchlistEntry[] | undefined,
  playerId: string
): boolean {
  if (!watchlist || watchlist.length === 0) return false;
  return watchlist.some((item) => item.playerId === playerId);
}

export function toggleWatchlistEntry(
  watchlist: WatchlistEntry[] | undefined,
  playerId: string,
  currentDate: string,
  snapshot?: WatchlistPlayerSnapshot
): { updated: WatchlistEntry[]; added: boolean } {
  const list = watchlist || [];
  const exists = list.some((item) => item.playerId === playerId);
  if (exists) {
    return {
      updated: list.filter((item) => item.playerId !== playerId),
      added: false,
    };
  }
  return {
    updated: [{ playerId, addedAt: currentDate, snapshot }, ...list],
    added: true,
  };
}

export function removeWatchlistEntry(
  watchlist: WatchlistEntry[] | undefined,
  playerId: string
): WatchlistEntry[] {
  if (!watchlist || watchlist.length === 0) return [];
  return watchlist.filter((item) => item.playerId !== playerId);
}

function createFallbackPlayerFromSnapshot(
  playerId: string,
  snapshot?: WatchlistPlayerSnapshot
): Player {
  const overall = snapshot?.overall ?? 68;
  return {
    id: playerId,
    name: snapshot?.name || 'Jogador Observado',
    position: snapshot?.position || 'MF',
    detailedRole: snapshot?.detailedRole || 'MEI',
    overall,
    potential: Math.max(overall, snapshot?.potential ?? overall),
    age: snapshot?.age ?? 25,
    condition: 100,
    morale: 'Regular',
    wage: snapshot?.wage ?? 0,
    marketValue: snapshot?.marketValue ?? 0,
    contractYears: 0,
    preferredFoot: snapshot?.preferredFoot || 'Destro',
    specialSkill: snapshot?.specialSkill || 'Atleta Arquivado',
    nationality: snapshot?.nationality,
    matches: 0,
    goals: 0,
    assists: 0,
    yellowCards: 0,
    redCards: 0,
    isSuspended: false,
    injuryWeeks: 0,
    isStarter: false,
    isSubstitute: false,
    squadNumber: 0,
    ratingAverage: 6.5,
  };
}

export function resolveWatchlistItems(params: {
  watchlist: WatchlistEntry[] | undefined;
  allClubs: Club[];
  freeAgents: Player[];
  userClub: Club;
  pendingTransfers?: PendingTransferDeal[];
  scoutingProspects?: ScoutedProspect[];
}): ResolvedWatchlistItem[] {
  const {
    watchlist,
    allClubs,
    freeAgents,
    userClub,
    pendingTransfers = [],
    scoutingProspects = [],
  } = params;
  if (!watchlist || watchlist.length === 0) return [];

  const clubPlayerMap = new Map<string, { player: Player; club: Club; isUser: boolean }>();
  for (const club of allClubs) {
    const isUser = club.id === userClub.id;
    for (const p of club.squad) {
      clubPlayerMap.set(p.id, { player: p, club, isUser });
    }
  }
  // Ensure latest userClub squad copy always wins
  for (const p of userClub.squad) {
    clubPlayerMap.set(p.id, { player: p, club: userClub, isUser: true });
  }

  const freeAgentMap = new Map<string, Player>();
  for (const fa of freeAgents) {
    if (!clubPlayerMap.has(fa.id)) {
      freeAgentMap.set(fa.id, fa);
    }
  }

  const scoutProspectMap = new Map<string, ScoutedProspect>();
  for (const sp of scoutingProspects) {
    if (!sp.isDismissed) {
      scoutProspectMap.set(sp.player.id, sp);
    }
  }

  const results: ResolvedWatchlistItem[] = [];
  const seen = new Set<string>();

  for (const entry of watchlist) {
    if (seen.has(entry.playerId)) continue;
    seen.add(entry.playerId);

    const pendingDeal = findPendingTransferForPlayer(pendingTransfers, entry.playerId);
    const clubMatch = clubPlayerMap.get(entry.playerId);

    if (clubMatch) {
      const { player, club, isUser } = clubMatch;

      if (isUser) {
        results.push({
          entry,
          player,
          club,
          availabilityKind: 'IN_USER_CLUB',
          pendingDeal,
          affordableNow: true,
          isUserClubPlayer: true,
          isUnavailable: false,
        });
        continue;
      }

      const isBosman =
        (player.contractYears || 2) <= 1 &&
        !player.isLoan &&
        !player.retiringAtSeasonEnd;
      const isLoanCandidate =
        !player.isLoan &&
        (Boolean(player.isListedForLoan) || (!player.isStarter && player.age <= 23));

      const availabilityKind: WatchlistAvailabilityKind = isBosman
        ? 'BOSMAN'
        : isLoanCandidate
        ? 'LOAN_LISTED'
        : 'UNDER_CONTRACT';

      const estimatedUpfrontCost = isBosman ? 0 : player.marketValue || 0;

      results.push({
        entry,
        player,
        club,
        availabilityKind,
        pendingDeal,
        affordableNow: userClub.finances.balance >= estimatedUpfrontCost,
        isUserClubPlayer: false,
        isUnavailable: false,
      });
      continue;
    }

    const freeMatch = freeAgentMap.get(entry.playerId);
    if (freeMatch) {
      results.push({
        entry,
        player: freeMatch,
        club: null,
        availabilityKind: 'FREE_AGENT',
        pendingDeal,
        affordableNow: true,
        isUserClubPlayer: false,
        isUnavailable: false,
      });
      continue;
    }

    const scoutMatch = scoutProspectMap.get(entry.playerId);
    if (scoutMatch) {
      const estFee = scoutMatch.estimatedMarketValue || scoutMatch.player.marketValue || 0;
      results.push({
        entry,
        player: scoutMatch.player,
        club: null,
        availabilityKind: 'SCOUTED_PROSPECT',
        pendingDeal,
        scoutedProspect: scoutMatch,
        affordableNow: userClub.finances.balance >= estFee,
        isUserClubPlayer: false,
        isUnavailable: false,
        lastKnownClubName: `${scoutMatch.originClubName} (${scoutMatch.country})`,
      });
      continue;
    }

    if (pendingDeal) {
      results.push({
        entry,
        player: pendingDeal.player,
        club: allClubs.find((c) => c.id === pendingDeal.fromClubId) || null,
        availabilityKind: 'UNDER_CONTRACT',
        pendingDeal,
        affordableNow: true,
        isUserClubPlayer: false,
        isUnavailable: false,
        lastKnownClubName: pendingDeal.fromClubName,
      });
      continue;
    }

    // Never silently drop a watchlisted player (e.g. retired or left active pools):
    // keep them visible via saved snapshot until the user explicitly removes them.
    const fallbackPlayer = createFallbackPlayerFromSnapshot(entry.playerId, entry.snapshot);
    results.push({
      entry,
      player: fallbackPlayer,
      club: null,
      availabilityKind: 'UNAVAILABLE',
      pendingDeal: undefined,
      affordableNow: false,
      isUserClubPlayer: false,
      isUnavailable: true,
      lastKnownClubName: entry.snapshot?.clubName,
    });
  }

  return results;
}
