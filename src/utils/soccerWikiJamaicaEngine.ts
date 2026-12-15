import soccerWikiJamaicaRaw from '../data/soccerWikiJamaica.json';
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

export const CURRENT_SOCCERWIKI_JAMAICA_VERSION = 1;

interface SoccerWikiJamaicaPack {
  PlayerData: SoccerWikiPlayerEntry[];
  ClubData: SoccerWikiClubEntry[];
  LeagueData: SoccerWikiCompEntry[];
  CupData: SoccerWikiCompEntry[];
  StadiumData: SoccerWikiStadiumEntry[];
  ManagerData: SoccerWikiManagerEntry[];
  InternationalData: SoccerWikiInternationalEntry[];
}

const pack = soccerWikiJamaicaRaw as unknown as SoccerWikiJamaicaPack;

export const SOCCERWIKI_JAMAICA_SUMMARY = {
  playersCount: pack.PlayerData?.length || 0,
  clubsCount: pack.ClubData?.length || 0,
  leaguesCount: pack.LeagueData?.length || 0,
  cupsCount: pack.CupData?.length || 0,
  stadiumsCount: pack.StadiumData?.length || 0,
  managersCount: pack.ManagerData?.length || 0,
};

export const SOCCERWIKI_JAMAICA_COMPETITION_LOGOS: Record<string, string> = {
  jam_premier: 'https://cdn.soccerwiki.org/images/logos/leagues/232.png',
  wl_cup_jam: 'https://cdn.soccerwiki.org/images/logos/cups/72.jpg',
};

export const SOCCERWIKI_JAMAICA_NT_LOGO =
  pack.InternationalData?.find((it) => it.ID === 'JAM')?.ImageURL ||
  'https://cdn.soccerwiki.org/images/international/JAM.png';

/**
 * Mapeamento oficial dos clubes da Jamaica (Primeira Divisão e Copa da Jamaica)
 * para seus IDs oficiais no pacote SoccerWiki Jamaica.
 */
export const JAMAICA_CLUB_ID_TO_SOCCERWIKI_ID: Record<string, number> = {
  // Premier League (14)
  wl_jam_arn: 2352, // Arnett Gardens
  wl_jam_cav: 4478, // Cavalier FC
  wl_jam_mol: 5734, // Molynes United
  wl_jam_tiv: 2139, // Tivoli Gardens
  wl_jam_wat: 2536, // Waterhouse FC
  wl_jam_dun: 5669, // Dunbeholden FC
  wl_jam_por: 2141, // Portmore United
  wl_jam_mbu: 2493, // Montego Bay United
  wl_jam_mtp: 5688, // Mount Pleasant FA
  wl_jam_hum: 3243, // Humble Lions

  // Copa da Jamaica extras (os que existem no pacote SoccerWiki)
  wl_jam_har: 2136, // Harbour View
  wl_jam_ren: 4834, // FC Reno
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
    .replace(/\b(fc|fa|sc|united|utd)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function titleCaseEnglishWord(word: string): string {
  if (!word) return '';
  if (word.includes('-')) {
    return word
      .split('-')
      .map((part) => titleCaseEnglishWord(part))
      .join('-');
  }
  const lower = word.toLowerCase();
  if (lower.startsWith('mc') && lower.length > 3) {
    return 'Mc' + lower.charAt(2).toUpperCase() + lower.slice(3);
  }
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

export function formatSoccerWikiJamaicaPlayerName(entry: SoccerWikiPlayerEntry): string {
  const fore = (entry.Forename || '').trim();
  const sur = (entry.Surname || '')
    .trim()
    .split(/\s+/)
    .map((w) => titleCaseEnglishWord(w))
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

export function isJamaicaClub(club: Pick<Club, 'country' | 'worldLeagueId' | 'id'>): boolean {
  if (club.country === 'Jamaica') return true;
  if (club.worldLeagueId === 'jam_premier') return true;
  if (club.id && club.id.startsWith('wl_jam_')) return true;
  return false;
}

export function resolveSoccerWikiJamaicaClubData(
  clubId: string,
  clubName?: string,
  shortName?: string
): { soccerWikiId: number; logoUrl?: string; officialName?: string; officialShortName?: string } | null {
  ensureClubIndex();
  const explicitId = JAMAICA_CLUB_ID_TO_SOCCERWIKI_ID[clubId];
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

export function resolveSoccerWikiJamaicaManagerId(
  managerName?: string
): { soccerWikiId: number } | null {
  if (!managerName) return null;
  ensureManagerIndex();
  const hit = managerIdMap!.get(normKey(managerName));
  if (hit !== undefined) {
    return { soccerWikiId: hit };
  }
  const asPlayer = resolveSoccerWikiJamaicaPlayerMedia(managerName, 'Jamaica');
  if (asPlayer) {
    return { soccerWikiId: asPlayer.soccerWikiId };
  }
  return null;
}

let exactPlayerMap: Map<string, SoccerWikiPlayerEntry> | null = null;
let fillerPoolAll: PickedSoccerWikiPlayer[] | null = null;
const reservedJamaicaPlayerKeys = new Set<string>();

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
    const fore = (p.Forename || '').trim();
    const sur = (p.Surname || '').trim();
    const fullA = normKey(`${fore} ${sur}`);
    const display = formatSoccerWikiJamaicaPlayerName(p);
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

export function registerReservedJamaicaPlayerNames(names: Iterable<string>): void {
  for (const raw of names) {
    const k = normKey(raw);
    if (k) reservedJamaicaPlayerKeys.add(k);
  }
}

export function resolveSoccerWikiJamaicaPlayerMedia(
  playerName: string,
  nationality?: string
): ResolvedPlayerMedia | null {
  if (!playerName) return null;
  if (nationality && nationality !== 'Jamaica') return null;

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

export function pickSoccerWikiJamaicaPlayer(
  clubId: string,
  slotIdx: number,
  usedClubNames: Set<string>,
  globalUsedIds?: Set<number>
): PickedSoccerWikiPlayer {
  ensurePlayerIndex();
  const pool = fillerPoolAll || [];
  if (pool.length === 0) {
    return { name: `Player ${slotIdx + 1}`, soccerWikiId: 0 };
  }

  const clubHash = clubId
    .split('')
    .reduce((acc, ch, idx) => (acc * 37 + ch.charCodeAt(0) * (idx + 5)) >>> 0, 29);

  const usableSpan = pool.length;
  const startOffset = (clubHash * 19 + slotIdx * 43) % usableSpan;

  for (let step = 0; step < usableSpan; step++) {
    const candidate = pool[(startOffset + step) % usableSpan];
    const lower = candidate.name.toLowerCase();
    const norm = normKey(candidate.name);
    if (usedClubNames.has(lower)) continue;
    if (reservedJamaicaPlayerKeys.has(norm)) continue;
    if (globalUsedIds && globalUsedIds.has(candidate.soccerWikiId)) continue;
    if (globalUsedIds) globalUsedIds.add(candidate.soccerWikiId);
    return candidate;
  }

  return pool[(clubHash + slotIdx) % pool.length];
}

export function enrichPlayerWithSoccerWikiJamaicaMedia(
  player: Player,
  fallbackCountry: string = 'Jamaica'
): Player {
  const nat = player.nationality || fallbackCountry;
  if (nat !== 'Jamaica') return player;
  if (player.soccerWikiId) return player;

  const media = resolveSoccerWikiJamaicaPlayerMedia(player.name, 'Jamaica');
  if (!media) return player;

  return {
    ...player,
    soccerWikiId: player.soccerWikiId ?? media.soccerWikiId,
  };
}

export function enrichClubWithSoccerWikiJamaica(club: Club): Club {
  const isJam = isJamaicaClub(club);
  const resolvedClub = isJam
    ? resolveSoccerWikiJamaicaClubData(club.id, club.name, club.shortName)
    : null;

  const enrichedSquad = (club.squad || []).map((p) =>
    enrichPlayerWithSoccerWikiJamaicaMedia(p, club.country || 'Estrangeiro')
  );

  return {
    ...club,
    soccerWikiId: club.soccerWikiId ?? resolvedClub?.soccerWikiId,
    logoUrl: club.logoUrl || resolvedClub?.logoUrl,
    squad: enrichedSquad,
  };
}

export function upgradeSaveWithSoccerWikiJamaica(
  save: GameSave,
  freshClubsById: Map<string, Club>
): GameSave {
  const needsFullSquadUpgrade =
    (save.soccerWikiJamaicaVersion ?? 0) < CURRENT_SOCCERWIKI_JAMAICA_VERSION;

  const globalUsedIds = new Set<number>();
  for (const c of save.clubs || []) {
    for (const p of c.squad || []) {
      if ((p.nationality || c.country) === 'Jamaica') {
        registerReservedJamaicaPlayerNames([p.name]);
        if (p.soccerWikiId) globalUsedIds.add(p.soccerWikiId);
      }
    }
  }

  const upgradedClubs = (save.clubs || []).map((club) => {
    if (!isJamaicaClub(club)) {
      return {
        ...club,
        squad: (club.squad || []).map((p) =>
          enrichPlayerWithSoccerWikiJamaicaMedia(p, club.country || 'Estrangeiro')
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
          return enrichPlayerWithSoccerWikiJamaicaMedia(p, 'Jamaica');
        }
        const picked = pickSoccerWikiJamaicaPlayer(
          club.id,
          idx,
          usedClubNames,
          globalUsedIds
        );
        usedClubNames.add(picked.name.toLowerCase());
        return {
          ...p,
          name: picked.name,
          nationality: 'Jamaica',
          soccerWikiId: picked.soccerWikiId || p.soccerWikiId,
        };
      });
    }

    return enrichClubWithSoccerWikiJamaica({
      ...club,
      logoUrl: club.logoUrl || template?.logoUrl,
      soccerWikiId: club.soccerWikiId ?? template?.soccerWikiId,
      squad: nextSquad,
    });
  });

  const upgradedMarket = (save.transferMarket || []).map((p) =>
    enrichPlayerWithSoccerWikiJamaicaMedia(p, p.nationality || 'Brasil')
  );

  return {
    ...save,
    soccerWikiJamaicaVersion: CURRENT_SOCCERWIKI_JAMAICA_VERSION,
    clubs: upgradedClubs,
    transferMarket: upgradedMarket,
  };
}
