import soccerWikiPanamaRaw from '../data/soccerWikiPanama.json';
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

export const CURRENT_SOCCERWIKI_PANAMA_VERSION = 1;

interface SoccerWikiPanamaPack {
  PlayerData: SoccerWikiPlayerEntry[];
  ClubData: SoccerWikiClubEntry[];
  LeagueData: SoccerWikiCompEntry[];
  CupData: SoccerWikiCompEntry[];
  StadiumData?: SoccerWikiStadiumEntry[];
  ManagerData: SoccerWikiManagerEntry[];
  InternationalData: SoccerWikiInternationalEntry[];
}

const pack = soccerWikiPanamaRaw as unknown as SoccerWikiPanamaPack;

export const SOCCERWIKI_PANAMA_SUMMARY = {
  playersCount: pack.PlayerData?.length || 0,
  clubsCount: pack.ClubData?.length || 0,
  leaguesCount: pack.LeagueData?.length || 0,
  cupsCount: pack.CupData?.length || 0,
  stadiumsCount: pack.StadiumData?.length || 0,
  managersCount: pack.ManagerData?.length || 0,
};

export const SOCCERWIKI_PANAMA_COMPETITION_LOGOS: Record<string, string> = {
  pan_lpf: 'https://cdn.soccerwiki.org/images/logos/leagues/135_1350851659.jpg',
};

export const SOCCERWIKI_PANAMA_NT_LOGO =
  pack.InternationalData?.find((it) => it.ID === 'PAN')?.ImageURL ||
  'https://cdn.soccerwiki.org/images/international/PAN.png';

/**
 * Mapeamento oficial dos clubes do Panamá (Liga Panameña de Fútbol e Copa do Panamá)
 * para seus IDs oficiais no pacote SoccerWiki Panamá.
 */
export const PANAMA_CLUB_ID_TO_SOCCERWIKI_ID: Record<string, number> = {
  // Liga Panameña de Fútbol (12)
  wl_pan_pla: 2873, // CD Plaza Amador
  wl_pan_ara: 2871, // CD Árabe Unido
  wl_pan_tau: 1406, // Tauro FC
  wl_pan_ume: 6968, // UMECIT FC
  wl_pan_ssm: 2870, // Sporting San Miguelito
  wl_pan_ali: 3108, // Alianza FC
  wl_pan_sfr: 3386, // San Francisco FC
  wl_pan_ind: 3152, // CA Independiente (Independiente Chorrera)
  wl_pan_ver: 6735, // Veraguas United FC
  wl_pan_uni: 2764, // Deportivo Universitario (CD Universitario)
  wl_pan_her: 5642, // Herrera FC
  wl_pan_uco: 7138, // Unión Coclé FC

  // Copa do Panamá extras
  wl_pan_nac: 4357, // SD Atlético Nacional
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
    .replace(/\b(cd|fc|sd|ca|sc|cf|club|deportivo|atletico|panama)\b/g, ' ')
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

export function formatSoccerWikiPanamaPlayerName(entry: SoccerWikiPlayerEntry): string {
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

export function isPanamaClub(club: Pick<Club, 'country' | 'worldLeagueId' | 'id'>): boolean {
  if (club.country === 'Panamá' || club.country === 'Panama') return true;
  if (club.worldLeagueId === 'pan_lpf') return true;
  if (club.id && club.id.startsWith('wl_pan_')) return true;
  return false;
}

export function resolveSoccerWikiPanamaClubData(
  clubId: string,
  clubName?: string,
  shortName?: string
): { soccerWikiId: number; logoUrl?: string; officialName?: string; officialShortName?: string } | null {
  ensureClubIndex();
  const explicitId = PANAMA_CLUB_ID_TO_SOCCERWIKI_ID[clubId];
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

export function resolveSoccerWikiPanamaManagerId(
  managerName?: string
): { soccerWikiId: number } | null {
  if (!managerName) return null;
  ensureManagerIndex();
  const hit = managerIdMap!.get(normKey(managerName));
  if (hit !== undefined) {
    return { soccerWikiId: hit };
  }
  const asPlayer = resolveSoccerWikiPanamaPlayerMedia(managerName, 'Panamá');
  if (asPlayer) {
    return { soccerWikiId: asPlayer.soccerWikiId };
  }
  return null;
}

let exactPlayerMap: Map<string, SoccerWikiPlayerEntry> | null = null;
let fillerPoolAll: PickedSoccerWikiPlayer[] | null = null;
const reservedPanamaPlayerKeys = new Set<string>();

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
    const display = formatSoccerWikiPanamaPlayerName(p);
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

export function registerReservedPanamaPlayerNames(names: Iterable<string>): void {
  for (const raw of names) {
    const k = normKey(raw);
    if (k) reservedPanamaPlayerKeys.add(k);
  }
}

export function resolveSoccerWikiPanamaPlayerMedia(
  playerName: string,
  nationality?: string
): ResolvedPlayerMedia | null {
  if (!playerName) return null;
  if (nationality && nationality !== 'Panamá' && nationality !== 'Panama') return null;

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

export function pickSoccerWikiPanamaPlayer(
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
    .reduce((acc, ch, idx) => (acc * 37 + ch.charCodeAt(0) * (idx + 5)) >>> 0, 37);

  const usableSpan = pool.length;
  const startOffset = (clubHash * 19 + slotIdx * 43) % usableSpan;

  for (let step = 0; step < usableSpan; step++) {
    const candidate = pool[(startOffset + step) % usableSpan];
    const lower = candidate.name.toLowerCase();
    const norm = normKey(candidate.name);
    if (usedClubNames.has(lower)) continue;
    if (reservedPanamaPlayerKeys.has(norm)) continue;
    if (globalUsedIds && globalUsedIds.has(candidate.soccerWikiId)) continue;
    if (globalUsedIds) globalUsedIds.add(candidate.soccerWikiId);
    return candidate;
  }

  return pool[(clubHash + slotIdx) % pool.length];
}

export function enrichPlayerWithSoccerWikiPanamaMedia(
  player: Player,
  fallbackCountry: string = 'Panamá'
): Player {
  const nat = player.nationality || fallbackCountry;
  if (nat !== 'Panamá' && nat !== 'Panama') return player;
  if (player.soccerWikiId) return player;

  const media = resolveSoccerWikiPanamaPlayerMedia(player.name, 'Panamá');
  if (!media) return player;

  return {
    ...player,
    soccerWikiId: player.soccerWikiId ?? media.soccerWikiId,
  };
}

export function enrichClubWithSoccerWikiPanama(club: Club): Club {
  const isPan = isPanamaClub(club);
  const resolvedClub = isPan
    ? resolveSoccerWikiPanamaClubData(club.id, club.name, club.shortName)
    : null;

  const enrichedSquad = (club.squad || []).map((p) =>
    enrichPlayerWithSoccerWikiPanamaMedia(p, club.country || 'Estrangeiro')
  );

  return {
    ...club,
    soccerWikiId: club.soccerWikiId ?? resolvedClub?.soccerWikiId,
    logoUrl: club.logoUrl || resolvedClub?.logoUrl,
    squad: enrichedSquad,
  };
}

export function upgradeSaveWithSoccerWikiPanama(
  save: GameSave,
  freshClubsById: Map<string, Club>
): GameSave {
  const needsFullSquadUpgrade =
    (save.soccerWikiPanamaVersion ?? 0) < CURRENT_SOCCERWIKI_PANAMA_VERSION;

  const globalUsedIds = new Set<number>();
  for (const c of save.clubs || []) {
    for (const p of c.squad || []) {
      if ((p.nationality || c.country) === 'Panamá' || (p.nationality || c.country) === 'Panama') {
        registerReservedPanamaPlayerNames([p.name]);
        if (p.soccerWikiId) globalUsedIds.add(p.soccerWikiId);
      }
    }
  }

  const upgradedClubs = (save.clubs || []).map((club) => {
    if (!isPanamaClub(club)) {
      return {
        ...club,
        squad: (club.squad || []).map((p) =>
          enrichPlayerWithSoccerWikiPanamaMedia(p, club.country || 'Estrangeiro')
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
          return enrichPlayerWithSoccerWikiPanamaMedia(p, 'Panamá');
        }
        const picked = pickSoccerWikiPanamaPlayer(
          club.id,
          idx,
          usedClubNames,
          globalUsedIds
        );
        usedClubNames.add(picked.name.toLowerCase());
        return {
          ...p,
          name: picked.name,
          nationality: 'Panamá',
          soccerWikiId: picked.soccerWikiId || p.soccerWikiId,
        };
      });
    }

    return enrichClubWithSoccerWikiPanama({
      ...club,
      logoUrl: club.logoUrl || template?.logoUrl,
      soccerWikiId: club.soccerWikiId ?? template?.soccerWikiId,
      squad: nextSquad,
    });
  });

  const upgradedMarket = (save.transferMarket || []).map((p) =>
    enrichPlayerWithSoccerWikiPanamaMedia(p, p.nationality || 'Brasil')
  );

  return {
    ...save,
    soccerWikiPanamaVersion: CURRENT_SOCCERWIKI_PANAMA_VERSION,
    clubs: upgradedClubs,
    transferMarket: upgradedMarket,
  };
}
