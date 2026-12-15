import soccerWikiGuatemalaRaw from '../data/soccerWikiGuatemala.json';
import { Club, GameSave, Player } from '../types/game';
import {
  PickedSoccerWikiPlayer,
  ResolvedPlayerMedia,
  SoccerWikiClubEntry,
  SoccerWikiCompEntry,
  SoccerWikiInternationalEntry,
  SoccerWikiManagerEntry,
  SoccerWikiPlayerEntry,
  SoccerWikiStadiumEntry,
} from './soccerWikiBrazilEngine';

export const CURRENT_SOCCERWIKI_GUATEMALA_VERSION = 1;

interface SoccerWikiGuatemalaPack {
  PlayerData: SoccerWikiPlayerEntry[];
  ClubData: SoccerWikiClubEntry[];
  LeagueData: SoccerWikiCompEntry[];
  CupData: SoccerWikiCompEntry[];
  StadiumData?: SoccerWikiStadiumEntry[];
  ManagerData: SoccerWikiManagerEntry[];
  InternationalData: SoccerWikiInternationalEntry[];
}

const pack = soccerWikiGuatemalaRaw as unknown as SoccerWikiGuatemalaPack;

export const SOCCERWIKI_GUATEMALA_SUMMARY = {
  playersCount: pack.PlayerData?.length || 0,
  clubsCount: pack.ClubData?.length || 0,
  leaguesCount: pack.LeagueData?.length || 0,
  cupsCount: pack.CupData?.length || 0,
  stadiumsCount: pack.StadiumData?.length || 0,
  managersCount: pack.ManagerData?.length || 0,
};

export const SOCCERWIKI_GUATEMALA_COMPETITION_LOGOS: Record<string, string> = {
  gua_liga: 'https://cdn.soccerwiki.org/images/logos/leagues/155_1361856394.jpg',
};

/**
 * Mapeamento oficial dos clubes da Guatemala (Liga Nacional e Copa da Guatemala)
 * para seus IDs oficiais no pacote SoccerWiki Guatemala.
 */
export const GUATEMALA_CLUB_ID_TO_SOCCERWIKI_ID: Record<string, number> = {
  // Liga Nacional (12)
  wl_gua_ant: 3664, // Antigua GFC
  wl_gua_gua: 3667, // Deportivo Guastatoya
  wl_gua_mal: 3212, // Deportivo Malacateco
  wl_gua_mar: 3668, // Deportivo Marquense
  wl_gua_cob: 5086, // Cobán Imperial
  wl_gua_com: 1815, // Comunicaciones
  wl_gua_mix: 5861, // Deportivo Mixco
  wl_gua_mun: 1714, // CSD Municipal
  wl_gua_spe: 5864, // Deportivo San Pedro
  wl_gua_suc: 3663, // CD Suchitepéquez
  wl_gua_xel: 2834, // Xelajú MC

  // Copa da Guatemala extras
  wl_gua_hue: 4537, // CD Huehueteco
  wl_gua_izt: 5256, // Deportivo Iztapa
};

function normKey(value: string): string {
  return (value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normClubKey(value: string): string {
  return normKey(value)
    .replace(/\b(cd|csd|fc|gfc|mc|sc|cf|club|deportivo)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function titleCaseSpanishWord(word: string): string {
  if (!word) return '';
  if (word.includes('-')) {
    return word
      .split('-')
      .map((part) => titleCaseSpanishWord(part))
      .join('-');
  }
  const lower = word.toLowerCase();
  if (lower === 'de' || lower === 'del' || lower === 'la' || lower === 'los' || lower === 'y') {
    return lower;
  }
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

export function formatSoccerWikiGuatemalaPlayerName(entry: SoccerWikiPlayerEntry): string {
  const fore = (entry.Forename || '').trim().replace(/\u200b/g, '');
  const sur = (entry.Surname || '')
    .trim()
    .replace(/\u200b/g, '')
    .split(/\s+/)
    .map((w, idx) => (idx === 0 ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : titleCaseSpanishWord(w)))
    .join(' ');
  if (!fore) return sur;
  if (!sur) return fore;
  return `${fore} ${sur}`;
}

let clubByIdMap: Map<number, SoccerWikiClubEntry> | null = null;
let clubByNameMap: Map<string, SoccerWikiClubEntry> | null = null;

function ensureClubIndex() {
  if (clubByIdMap && clubByNameMap) return;
  clubByIdMap = new Map<number, SoccerWikiClubEntry>();
  clubByNameMap = new Map<string, SoccerWikiClubEntry>();
  for (const club of pack.ClubData || []) {
    clubByIdMap.set(club.ID, club);
    if (club.Name) {
      clubByNameMap.set(normKey(club.Name), club);
      clubByNameMap.set(normClubKey(club.Name), club);
    }
  }
}

export function isGuatemalaClub(club: Pick<Club, 'country' | 'worldLeagueId' | 'id'>): boolean {
  if (club.country === 'Guatemala') return true;
  if (club.worldLeagueId === 'gua_liga') return true;
  if (club.id && club.id.startsWith('wl_gua_')) return true;
  return false;
}

export function resolveSoccerWikiGuatemalaClubData(
  clubId: string,
  clubName?: string,
  shortName?: string
): { soccerWikiId: number; logoUrl?: string; officialName?: string; officialShortName?: string } | null {
  ensureClubIndex();
  const explicitId = GUATEMALA_CLUB_ID_TO_SOCCERWIKI_ID[clubId];
  let matched = explicitId ? clubByIdMap!.get(explicitId) : undefined;
  if (!matched && clubName) {
    matched = clubByNameMap!.get(normKey(clubName)) || clubByNameMap!.get(normClubKey(clubName));
  }
  if (!matched && shortName) {
    matched = clubByNameMap!.get(normKey(shortName)) || clubByNameMap!.get(normClubKey(shortName));
  }
  if (!matched) return null;
  return {
    soccerWikiId: matched.ID,
    logoUrl: matched.ImageURL && matched.ImageURL.trim() ? matched.ImageURL.trim() : undefined,
    officialName: matched.Name,
    officialShortName: matched.ShortName,
  };
}

let managerIdMap: Map<string, number> | null = null;

function ensureManagerIndex() {
  if (managerIdMap) return;
  managerIdMap = new Map<string, number>();
  const put = (key: string, entry: SoccerWikiManagerEntry) => {
    if (!key) return;
    if (!managerIdMap!.has(key)) {
      managerIdMap!.set(key, entry.ID);
    }
  };
  for (const m of pack.ManagerData || []) {
    const fore = (m.Forename || '').trim();
    const sur = (m.Surname || '').trim();
    put(normKey(`${fore} ${sur}`), m);
    put(normKey(`${sur} ${fore}`), m);
  }
}

export function resolveSoccerWikiGuatemalaManagerId(
  managerName?: string
): { soccerWikiId: number } | null {
  if (!managerName) return null;
  ensureManagerIndex();
  const hit = managerIdMap!.get(normKey(managerName));
  if (hit !== undefined) {
    return { soccerWikiId: hit };
  }
  const asPlayer = resolveSoccerWikiGuatemalaPlayerMedia(managerName, 'Guatemala');
  if (asPlayer) {
    return { soccerWikiId: asPlayer.soccerWikiId };
  }
  return null;
}

let exactPlayerMap: Map<string, SoccerWikiPlayerEntry> | null = null;
let fillerPoolAll: PickedSoccerWikiPlayer[] | null = null;
const reservedGuatemalaPlayerKeys = new Set<string>();

function preferBetterPlayerEntry(
  existing: SoccerWikiPlayerEntry | undefined,
  candidate: SoccerWikiPlayerEntry
): SoccerWikiPlayerEntry {
  if (!existing) return candidate;
  return candidate.ID > existing.ID ? candidate : existing;
}

function ensurePlayerIndex() {
  if (exactPlayerMap && fillerPoolAll) return;
  exactPlayerMap = new Map<string, SoccerWikiPlayerEntry>();
  const playerList: PickedSoccerWikiPlayer[] = [];
  const seenDisplayKeys = new Set<string>();

  for (const p of pack.PlayerData || []) {
    const fore = (p.Forename || '').trim().replace(/\u200b/g, '');
    const sur = (p.Surname || '').trim().replace(/\u200b/g, '');
    const fullA = normKey(`${fore} ${sur}`);
    const display = formatSoccerWikiGuatemalaPlayerName(p);
    const displayKey = normKey(display);

    if (fullA) exactPlayerMap.set(fullA, preferBetterPlayerEntry(exactPlayerMap.get(fullA), p));
    if (displayKey) {
      exactPlayerMap.set(displayKey, preferBetterPlayerEntry(exactPlayerMap.get(displayKey), p));
    }

    if (display && displayKey && !seenDisplayKeys.has(displayKey)) {
      seenDisplayKeys.add(displayKey);
      playerList.push({
        name: display,
        soccerWikiId: p.ID,
      });
    }
  }

  playerList.sort((a, b) => b.soccerWikiId - a.soccerWikiId);
  fillerPoolAll = playerList;
}

export function registerReservedGuatemalaPlayerNames(names: Iterable<string>): void {
  for (const raw of names) {
    const k = normKey(raw);
    if (k) reservedGuatemalaPlayerKeys.add(k);
  }
}

export function resolveSoccerWikiGuatemalaPlayerMedia(
  playerName: string,
  nationality?: string
): ResolvedPlayerMedia | null {
  if (!playerName) return null;
  if (nationality && nationality !== 'Guatemala') return null;

  ensurePlayerIndex();
  const key = normKey(playerName);
  if (!key) return null;

  let hit = exactPlayerMap!.get(key);
  if (!hit && key.includes(' ')) {
    const parts = key.split(' ');
    const firstLast = `${parts[0]} ${parts[parts.length - 1]}`;
    hit = exactPlayerMap!.get(firstLast);
  }
  if (!hit) return null;

  return {
    soccerWikiId: hit.ID,
  };
}

export function pickSoccerWikiGuatemalaPlayer(
  clubId: string,
  slotIdx: number,
  usedClubNames: Set<string>,
  globalUsedIds?: Set<number>
): PickedSoccerWikiPlayer {
  ensurePlayerIndex();
  const pool = fillerPoolAll || [];
  if (pool.length === 0) {
    return { name: `Jugador ${slotIdx + 1}`, soccerWikiId: 0 };
  }

  const clubHash = clubId
    .split('')
    .reduce((acc, ch, idx) => (acc * 37 + ch.charCodeAt(0) * (idx + 5)) >>> 0, 41);

  const usableSpan = pool.length;
  const startOffset = (clubHash * 19 + slotIdx * 43) % usableSpan;

  for (let step = 0; step < usableSpan; step++) {
    const candidate = pool[(startOffset + step) % usableSpan];
    const lower = candidate.name.toLowerCase();
    const norm = normKey(candidate.name);
    if (usedClubNames.has(lower)) continue;
    if (reservedGuatemalaPlayerKeys.has(norm)) continue;
    if (globalUsedIds && globalUsedIds.has(candidate.soccerWikiId)) continue;
    if (globalUsedIds) globalUsedIds.add(candidate.soccerWikiId);
    return candidate;
  }

  return pool[(clubHash + slotIdx) % pool.length];
}

export function enrichPlayerWithSoccerWikiGuatemalaMedia(
  player: Player,
  fallbackCountry: string = 'Guatemala'
): Player {
  const nat = player.nationality || fallbackCountry;
  if (nat !== 'Guatemala') return player;
  if (player.soccerWikiId) return player;

  const media = resolveSoccerWikiGuatemalaPlayerMedia(player.name, 'Guatemala');
  if (!media) return player;

  return {
    ...player,
    soccerWikiId: player.soccerWikiId ?? media.soccerWikiId,
  };
}

export function enrichClubWithSoccerWikiGuatemala(club: Club): Club {
  const isGua = isGuatemalaClub(club);
  const resolvedClub = isGua
    ? resolveSoccerWikiGuatemalaClubData(club.id, club.name, club.shortName)
    : null;

  const enrichedSquad = (club.squad || []).map((p) =>
    enrichPlayerWithSoccerWikiGuatemalaMedia(p, club.country || 'Estrangeiro')
  );

  return {
    ...club,
    soccerWikiId: club.soccerWikiId ?? resolvedClub?.soccerWikiId,
    logoUrl: club.logoUrl || resolvedClub?.logoUrl,
    squad: enrichedSquad,
  };
}

export function upgradeSaveWithSoccerWikiGuatemala(
  save: GameSave,
  freshClubsById: Map<string, Club>
): GameSave {
  const needsFullSquadUpgrade =
    (save.soccerWikiGuatemalaVersion ?? 0) < CURRENT_SOCCERWIKI_GUATEMALA_VERSION;

  const globalUsedIds = new Set<number>();
  for (const c of save.clubs || []) {
    for (const p of c.squad || []) {
      if ((p.nationality || c.country) === 'Guatemala') {
        registerReservedGuatemalaPlayerNames([p.name]);
        if (p.soccerWikiId) globalUsedIds.add(p.soccerWikiId);
      }
    }
  }

  const upgradedClubs = (save.clubs || []).map((club) => {
    if (!isGuatemalaClub(club)) {
      return {
        ...club,
        squad: (club.squad || []).map((p) =>
          enrichPlayerWithSoccerWikiGuatemalaMedia(p, club.country || 'Estrangeiro')
        ),
      };
    }

    const template = freshClubsById.get(club.id);
    const isUserClub = club.id === save.userClubId || club.isUser;
    let nextSquad = club.squad || [];

    if (needsFullSquadUpgrade && !isUserClub) {
      const usedClubNames = new Set<string>(
        nextSquad
          .filter((p) => !p.id.includes('_gen_') && !p.id.includes('_depth_'))
          .map((p) => p.name.toLowerCase())
      );

      nextSquad = nextSquad.map((p, idx) => {
        const isLegacyFiller = p.id.includes('_gen_') || p.id.includes('_depth_');
        if (!isLegacyFiller) {
          usedClubNames.add(p.name.toLowerCase());
          return enrichPlayerWithSoccerWikiGuatemalaMedia(p, 'Guatemala');
        }
        const picked = pickSoccerWikiGuatemalaPlayer(
          club.id,
          idx,
          usedClubNames,
          globalUsedIds
        );
        usedClubNames.add(picked.name.toLowerCase());
        return {
          ...p,
          name: picked.name,
          nationality: 'Guatemala',
          soccerWikiId: picked.soccerWikiId || p.soccerWikiId,
        };
      });
    }

    return enrichClubWithSoccerWikiGuatemala({
      ...club,
      logoUrl: club.logoUrl || template?.logoUrl,
      soccerWikiId: club.soccerWikiId ?? template?.soccerWikiId,
      squad: nextSquad,
    });
  });

  const upgradedMarket = (save.transferMarket || []).map((p) =>
    enrichPlayerWithSoccerWikiGuatemalaMedia(p, p.nationality || 'Brasil')
  );

  return {
    ...save,
    soccerWikiGuatemalaVersion: CURRENT_SOCCERWIKI_GUATEMALA_VERSION,
    clubs: upgradedClubs,
    transferMarket: upgradedMarket,
  };
}
