import soccerWikiHondurasRaw from '../data/soccerWikiHonduras.json';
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

export const CURRENT_SOCCERWIKI_HONDURAS_VERSION = 1;

interface SoccerWikiHondurasPack {
  PlayerData: SoccerWikiPlayerEntry[];
  ClubData: SoccerWikiClubEntry[];
  LeagueData: SoccerWikiCompEntry[];
  CupData: SoccerWikiCompEntry[];
  StadiumData?: SoccerWikiStadiumEntry[];
  ManagerData: SoccerWikiManagerEntry[];
  InternationalData: SoccerWikiInternationalEntry[];
}

const pack = soccerWikiHondurasRaw as unknown as SoccerWikiHondurasPack;

export const SOCCERWIKI_HONDURAS_SUMMARY = {
  playersCount: pack.PlayerData?.length || 0,
  clubsCount: pack.ClubData?.length || 0,
  leaguesCount: pack.LeagueData?.length || 0,
  cupsCount: pack.CupData?.length || 0,
  stadiumsCount: pack.StadiumData?.length || 0,
  managersCount: pack.ManagerData?.length || 0,
};

export const SOCCERWIKI_HONDURAS_COMPETITION_LOGOS: Record<string, string> = {
  hon_liga: 'https://cdn.soccerwiki.org/images/logos/leagues/122.png',
};

export const SOCCERWIKI_HONDURAS_NT_LOGO =
  pack.InternationalData?.find((it) => it.ID === 'HON')?.ImageURL ||
  'https://cdn.soccerwiki.org/images/international/HON.png';

/**
 * Mapeamento oficial dos clubes de Honduras (Liga Nacional e Copa da Honduras)
 * para seus IDs oficiais no pacote SoccerWiki Honduras.
 */
export const HONDURAS_CLUB_ID_TO_SOCCERWIKI_ID: Record<string, number> = {
  // Liga Nacional (12)
  wl_hon_oli: 1412, // CD Olimpia
  wl_hon_mar: 1448, // CD Marathón
  wl_hon_mot: 1609, // FC Motagua
  wl_hon_rea: 1649, // Real España
  wl_hon_upn: 5214, // Lobos UPNFM
  wl_hon_ola: 6307, // Olancho FC
  wl_hon_gen: 6295, // Génesis Policía Nacional FC (CD Génesis)
  wl_hon_cho: 3700, // CD Choloma
  wl_hon_pla: 2855, // Platense FC
  wl_hon_jut: 4828, // Juticalpa FC

  // Copa da Honduras extras (os que existem no pacote SoccerWiki)
  wl_hon_par: 2854, // Parrillas One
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
    .replace(/\b(cd|fc|ca|sc|cf|club|deportivo|atletico)\b/g, ' ')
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

export function formatSoccerWikiHondurasPlayerName(entry: SoccerWikiPlayerEntry): string {
  const fore = (entry.Forename || '').trim();
  const sur = (entry.Surname || '')
    .trim()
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

export function isHondurasClub(club: Pick<Club, 'country' | 'worldLeagueId' | 'id'>): boolean {
  if (club.country === 'Honduras') return true;
  if (club.worldLeagueId === 'hon_liga') return true;
  if (club.id && club.id.startsWith('wl_hon_')) return true;
  return false;
}

export function resolveSoccerWikiHondurasClubData(
  clubId: string,
  clubName?: string,
  shortName?: string
): { soccerWikiId: number; logoUrl?: string; officialName?: string; officialShortName?: string } | null {
  ensureClubIndex();
  const explicitId = HONDURAS_CLUB_ID_TO_SOCCERWIKI_ID[clubId];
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

export function resolveSoccerWikiHondurasManagerId(
  managerName?: string
): { soccerWikiId: number } | null {
  if (!managerName) return null;
  ensureManagerIndex();
  const hit = managerIdMap!.get(normKey(managerName));
  if (hit !== undefined) {
    return { soccerWikiId: hit };
  }
  const asPlayer = resolveSoccerWikiHondurasPlayerMedia(managerName, 'Honduras');
  if (asPlayer) {
    return { soccerWikiId: asPlayer.soccerWikiId };
  }
  return null;
}

let exactPlayerMap: Map<string, SoccerWikiPlayerEntry> | null = null;
let fillerPoolAll: PickedSoccerWikiPlayer[] | null = null;
const reservedHondurasPlayerKeys = new Set<string>();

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
    const display = formatSoccerWikiHondurasPlayerName(p);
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

export function registerReservedHondurasPlayerNames(names: Iterable<string>): void {
  for (const raw of names) {
    const k = normKey(raw);
    if (k) reservedHondurasPlayerKeys.add(k);
  }
}

export function resolveSoccerWikiHondurasPlayerMedia(
  playerName: string,
  nationality?: string
): ResolvedPlayerMedia | null {
  if (!playerName) return null;
  if (nationality && nationality !== 'Honduras') return null;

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

export function pickSoccerWikiHondurasPlayer(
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
    .reduce((acc, ch, idx) => (acc * 37 + ch.charCodeAt(0) * (idx + 5)) >>> 0, 31);

  const usableSpan = pool.length;
  const startOffset = (clubHash * 19 + slotIdx * 43) % usableSpan;

  for (let step = 0; step < usableSpan; step++) {
    const candidate = pool[(startOffset + step) % usableSpan];
    const lower = candidate.name.toLowerCase();
    const norm = normKey(candidate.name);
    if (usedClubNames.has(lower)) continue;
    if (reservedHondurasPlayerKeys.has(norm)) continue;
    if (globalUsedIds && globalUsedIds.has(candidate.soccerWikiId)) continue;
    if (globalUsedIds) globalUsedIds.add(candidate.soccerWikiId);
    return candidate;
  }

  return pool[(clubHash + slotIdx) % pool.length];
}

export function enrichPlayerWithSoccerWikiHondurasMedia(
  player: Player,
  fallbackCountry: string = 'Honduras'
): Player {
  const nat = player.nationality || fallbackCountry;
  if (nat !== 'Honduras') return player;
  if (player.soccerWikiId) return player;

  const media = resolveSoccerWikiHondurasPlayerMedia(player.name, 'Honduras');
  if (!media) return player;

  return {
    ...player,
    soccerWikiId: player.soccerWikiId ?? media.soccerWikiId,
  };
}

export function enrichClubWithSoccerWikiHonduras(club: Club): Club {
  const isHon = isHondurasClub(club);
  const resolvedClub = isHon
    ? resolveSoccerWikiHondurasClubData(club.id, club.name, club.shortName)
    : null;

  const enrichedSquad = (club.squad || []).map((p) =>
    enrichPlayerWithSoccerWikiHondurasMedia(p, club.country || 'Estrangeiro')
  );

  return {
    ...club,
    soccerWikiId: club.soccerWikiId ?? resolvedClub?.soccerWikiId,
    logoUrl: club.logoUrl || resolvedClub?.logoUrl,
    squad: enrichedSquad,
  };
}

export function upgradeSaveWithSoccerWikiHonduras(
  save: GameSave,
  freshClubsById: Map<string, Club>
): GameSave {
  const needsFullSquadUpgrade =
    (save.soccerWikiHondurasVersion ?? 0) < CURRENT_SOCCERWIKI_HONDURAS_VERSION;

  const globalUsedIds = new Set<number>();
  for (const c of save.clubs || []) {
    for (const p of c.squad || []) {
      if ((p.nationality || c.country) === 'Honduras') {
        registerReservedHondurasPlayerNames([p.name]);
        if (p.soccerWikiId) globalUsedIds.add(p.soccerWikiId);
      }
    }
  }

  const upgradedClubs = (save.clubs || []).map((club) => {
    if (!isHondurasClub(club)) {
      return {
        ...club,
        squad: (club.squad || []).map((p) =>
          enrichPlayerWithSoccerWikiHondurasMedia(p, club.country || 'Estrangeiro')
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
          return enrichPlayerWithSoccerWikiHondurasMedia(p, 'Honduras');
        }
        const picked = pickSoccerWikiHondurasPlayer(
          club.id,
          idx,
          usedClubNames,
          globalUsedIds
        );
        usedClubNames.add(picked.name.toLowerCase());
        return {
          ...p,
          name: picked.name,
          nationality: 'Honduras',
          soccerWikiId: picked.soccerWikiId || p.soccerWikiId,
        };
      });
    }

    return enrichClubWithSoccerWikiHonduras({
      ...club,
      logoUrl: club.logoUrl || template?.logoUrl,
      soccerWikiId: club.soccerWikiId ?? template?.soccerWikiId,
      squad: nextSquad,
    });
  });

  const upgradedMarket = (save.transferMarket || []).map((p) =>
    enrichPlayerWithSoccerWikiHondurasMedia(p, p.nationality || 'Brasil')
  );

  return {
    ...save,
    soccerWikiHondurasVersion: CURRENT_SOCCERWIKI_HONDURAS_VERSION,
    clubs: upgradedClubs,
    transferMarket: upgradedMarket,
  };
}
