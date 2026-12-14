import soccerWikiCostaRicaRaw from '../data/soccerWikiCostaRica.json';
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

export const CURRENT_SOCCERWIKI_COSTA_RICA_VERSION = 1;

interface SoccerWikiCostaRicaPack {
  PlayerData: SoccerWikiPlayerEntry[];
  ClubData: SoccerWikiClubEntry[];
  LeagueData: SoccerWikiCompEntry[];
  CupData: SoccerWikiCompEntry[];
  StadiumData: SoccerWikiStadiumEntry[];
  ManagerData: SoccerWikiManagerEntry[];
  InternationalData: SoccerWikiInternationalEntry[];
}

const pack = soccerWikiCostaRicaRaw as unknown as SoccerWikiCostaRicaPack;

export const SOCCERWIKI_COSTA_RICA_SUMMARY = {
  playersCount: pack.PlayerData?.length || 0,
  clubsCount: pack.ClubData?.length || 0,
  leaguesCount: pack.LeagueData?.length || 0,
  cupsCount: pack.CupData?.length || 0,
  stadiumsCount: pack.StadiumData?.length || 0,
  managersCount: pack.ManagerData?.length || 0,
};

export const SOCCERWIKI_COSTA_RICA_COMPETITION_LOGOS: Record<string, string> = {
  crc_primera: 'https://cdn.soccerwiki.org/images/logos/leagues/20.png',
  crc_ascenso: 'https://cdn.soccerwiki.org/images/logos/leagues/291_1345840487.jpg',
  wl_cup_crc: 'https://cdn.soccerwiki.org/images/logos/cups/174.jpg',
  crc_supercopa: 'https://cdn.soccerwiki.org/images/logos/cups/111_1346230424.jpg',
};

export const SOCCERWIKI_COSTA_RICA_NT_LOGO =
  pack.InternationalData?.find((it) => it.ID === 'CRC')?.ImageURL ||
  'https://cdn.soccerwiki.org/images/international/CRC.png';

/**
 * Mapeamento oficial dos clubes da Costa Rica (Primeira Divisão e Copa da Costa Rica)
 * para seus IDs oficiais no pacote SoccerWiki Costa Rica.
 */
export const COSTA_RICA_CLUB_ID_TO_SOCCERWIKI_ID: Record<string, number> = {
  // Primera División (10)
  wl_crc_sap: 661, // Deportivo Saprissa
  wl_crc_car: 1498, // CS Cartaginés
  wl_crc_spo: 5632, // Sporting F.C.
  wl_crc_ala: 662, // LD Alajuelense
  wl_crc_sca: 1207, // AD San Carlos
  wl_crc_pun: 2074, // Puntarenas FC
  wl_crc_her: 683, // CS Herediano
  wl_crc_esc: 2177, // Escorpiones de Belén (Belén Siglo XXI)
  wl_crc_pez: 1499, // Municipal Pérez Zeledón

  // Copa da Costa Rica extras (os que existem no pacote SoccerWiki)
  wl_crc_crm: 2175, // AD Carmelita
  wl_crc_san: 6588, // AD Municipal Santa Ana
  wl_crc_jic: 4040, // ADR Jicaral Sercoba
  wl_crc_uru: 2179, // CS Uruguay de Coronado
  wl_crc_gua: 4946, // Guadalupe FC
  wl_crc_gre: 4947, // Municipal Grecia
  wl_crc_ucr: 3083, // Universidad de Costa Rica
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
    .replace(/\b(fc|cf|ad|adr|cs|ld|f c|deportivo|municipal|club|sport|esc|pfa)\b/g, ' ')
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
  const lower = word.toLocaleLowerCase('es');
  if (['de', 'del', 'la', 'los', 'las', 'y'].includes(lower)) return lower;
  return lower.charAt(0).toLocaleUpperCase('es') + lower.slice(1);
}

export function formatSoccerWikiCostaRicaPlayerName(entry: SoccerWikiPlayerEntry): string {
  const fore = (entry.Forename || '').trim();
  const sur = (entry.Surname || '')
    .trim()
    .split(/\s+/)
    .map((w, idx) => (idx === 0 ? w.charAt(0).toLocaleUpperCase('es') + w.slice(1).toLocaleLowerCase('es') : titleCaseSpanishWord(w)))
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

export function isCostaRicaClub(club: Pick<Club, 'country' | 'worldLeagueId' | 'id'>): boolean {
  if (club.country === 'Costa Rica') return true;
  if (club.worldLeagueId === 'crc_primera') return true;
  if (club.id && club.id.startsWith('wl_crc_')) return true;
  return false;
}

export function resolveSoccerWikiCostaRicaClubData(
  clubId: string,
  clubName?: string,
  shortName?: string
): { soccerWikiId: number; logoUrl?: string; officialName?: string; officialShortName?: string } | null {
  ensureClubIndex();
  const explicitId = COSTA_RICA_CLUB_ID_TO_SOCCERWIKI_ID[clubId];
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

export function resolveSoccerWikiCostaRicaManagerId(
  managerName?: string
): { soccerWikiId: number } | null {
  if (!managerName) return null;
  ensureManagerIndex();
  const hit = managerIdMap!.get(normKey(managerName));
  if (hit !== undefined) {
    return { soccerWikiId: hit };
  }
  const asPlayer = resolveSoccerWikiCostaRicaPlayerMedia(managerName, 'Costa Rica');
  if (asPlayer) {
    return { soccerWikiId: asPlayer.soccerWikiId };
  }
  return null;
}

let exactPlayerMap: Map<string, SoccerWikiPlayerEntry> | null = null;
let fillerPoolAll: PickedSoccerWikiPlayer[] | null = null;
const reservedCostaRicaPlayerKeys = new Set<string>();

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
    const display = formatSoccerWikiCostaRicaPlayerName(p);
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

  // Prefer modern active players (higher IDs first)
  playerList.sort((a, b) => b.soccerWikiId - a.soccerWikiId);
  fillerPoolAll = playerList;
}

export function registerReservedCostaRicaPlayerNames(names: Iterable<string>): void {
  for (const raw of names) {
    const k = normKey(raw);
    if (k) reservedCostaRicaPlayerKeys.add(k);
  }
}

export function resolveSoccerWikiCostaRicaPlayerMedia(
  playerName: string,
  nationality?: string
): ResolvedPlayerMedia | null {
  if (!playerName) return null;
  if (nationality && nationality !== 'Costa Rica') return null;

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

export function pickSoccerWikiCostaRicaPlayer(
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
    .reduce((acc, ch, idx) => (acc * 37 + ch.charCodeAt(0) * (idx + 5)) >>> 0, 19);

  const usableSpan = pool.length;
  const startOffset = (clubHash * 17 + slotIdx * 53) % usableSpan;

  for (let step = 0; step < usableSpan; step++) {
    const candidate = pool[(startOffset + step) % usableSpan];
    const lower = candidate.name.toLowerCase();
    const norm = normKey(candidate.name);
    if (usedClubNames.has(lower)) continue;
    if (reservedCostaRicaPlayerKeys.has(norm)) continue;
    if (globalUsedIds && globalUsedIds.has(candidate.soccerWikiId)) continue;
    if (globalUsedIds) globalUsedIds.add(candidate.soccerWikiId);
    return candidate;
  }

  return pool[(clubHash + slotIdx) % pool.length];
}

export function enrichPlayerWithSoccerWikiCostaRicaMedia(
  player: Player,
  fallbackCountry: string = 'Costa Rica'
): Player {
  const nat = player.nationality || fallbackCountry;
  if (nat !== 'Costa Rica') return player;
  if (player.soccerWikiId) return player;

  const media = resolveSoccerWikiCostaRicaPlayerMedia(player.name, 'Costa Rica');
  if (!media) return player;

  return {
    ...player,
    soccerWikiId: player.soccerWikiId ?? media.soccerWikiId,
  };
}

export function enrichClubWithSoccerWikiCostaRica(club: Club): Club {
  const isCrc = isCostaRicaClub(club);
  const resolvedClub = isCrc
    ? resolveSoccerWikiCostaRicaClubData(club.id, club.name, club.shortName)
    : null;

  const enrichedSquad = (club.squad || []).map((p) =>
    enrichPlayerWithSoccerWikiCostaRicaMedia(p, club.country || 'Estrangeiro')
  );

  return {
    ...club,
    soccerWikiId: club.soccerWikiId ?? resolvedClub?.soccerWikiId,
    logoUrl: club.logoUrl || resolvedClub?.logoUrl,
    squad: enrichedSquad,
  };
}

export function upgradeSaveWithSoccerWikiCostaRica(
  save: GameSave,
  freshClubsById: Map<string, Club>
): GameSave {
  const needsFullSquadUpgrade =
    (save.soccerWikiCostaRicaVersion ?? 0) < CURRENT_SOCCERWIKI_COSTA_RICA_VERSION;

  const globalUsedIds = new Set<number>();
  for (const c of save.clubs || []) {
    for (const p of c.squad || []) {
      if ((p.nationality || c.country) === 'Costa Rica') {
        registerReservedCostaRicaPlayerNames([p.name]);
        if (p.soccerWikiId) globalUsedIds.add(p.soccerWikiId);
      }
    }
  }

  const upgradedClubs = (save.clubs || []).map((club) => {
    if (!isCostaRicaClub(club)) {
      return {
        ...club,
        squad: (club.squad || []).map((p) =>
          enrichPlayerWithSoccerWikiCostaRicaMedia(p, club.country || 'Estrangeiro')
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
          return enrichPlayerWithSoccerWikiCostaRicaMedia(p, 'Costa Rica');
        }
        const picked = pickSoccerWikiCostaRicaPlayer(
          club.id,
          idx,
          usedClubNames,
          globalUsedIds
        );
        usedClubNames.add(picked.name.toLowerCase());
        return {
          ...p,
          name: picked.name,
          nationality: 'Costa Rica',
          soccerWikiId: picked.soccerWikiId || p.soccerWikiId,
        };
      });
    }

    return enrichClubWithSoccerWikiCostaRica({
      ...club,
      logoUrl: club.logoUrl || template?.logoUrl,
      soccerWikiId: club.soccerWikiId ?? template?.soccerWikiId,
      squad: nextSquad,
    });
  });

  const upgradedMarket = (save.transferMarket || []).map((p) =>
    enrichPlayerWithSoccerWikiCostaRicaMedia(p, p.nationality || 'Brasil')
  );

  return {
    ...save,
    soccerWikiCostaRicaVersion: CURRENT_SOCCERWIKI_COSTA_RICA_VERSION,
    clubs: upgradedClubs,
    transferMarket: upgradedMarket,
  };
}
