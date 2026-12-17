import soccerWikiMozambiqueRaw from '../data/soccerWikiMozambique.json';
import { Club, GameSave, Player } from '../types/game';
import {
  PickedSoccerWikiPlayer,
  ResolvedPlayerMedia,
  SoccerWikiClubEntry,
  SoccerWikiCompEntry,
  SoccerWikiInternationalEntry,
  SoccerWikiManagerEntry,
  SoccerWikiStadiumEntry,
} from './soccerWikiBrazilEngine';

export const CURRENT_SOCCERWIKI_MOZAMBIQUE_VERSION = 1;

interface SoccerWikiMozambiquePlayerEntry {
  ID: number;
  Forename: string;
  Surname: string;
  ImageURL?: string;
}

interface SoccerWikiMozambiquePack {
  PlayerData: SoccerWikiMozambiquePlayerEntry[];
  ClubData: SoccerWikiClubEntry[];
  LeagueData: SoccerWikiCompEntry[];
  CupData: SoccerWikiCompEntry[];
  StadiumData?: SoccerWikiStadiumEntry[];
  ManagerData: SoccerWikiManagerEntry[];
  InternationalData: SoccerWikiInternationalEntry[];
}

const pack = soccerWikiMozambiqueRaw as unknown as SoccerWikiMozambiquePack;

export const SOCCERWIKI_MOZAMBIQUE_SUMMARY = {
  playersCount: pack.PlayerData?.length || 0,
  clubsCount: pack.ClubData?.length || 0,
  leaguesCount: pack.LeagueData?.length || 0,
  cupsCount: pack.CupData?.length || 0,
  stadiumsCount: pack.StadiumData?.length || 0,
  managersCount: pack.ManagerData?.length || 0,
};

export const SOCCERWIKI_MOZAMBIQUE_COMPETITION_LOGOS: Record<string, string> = {
  moz_mocambola: 'https://cdn.soccerwiki.org/images/logos/leagues/221.jpg',
  wl_cup_moz: 'https://cdn.soccerwiki.org/images/logos/cups/147.jpg',
};

/**
 * Mapeamento oficial dos clubes de Moçambique (Moçambola & Taça de Moçambique)
 * para seus IDs oficiais no pacote SoccerWiki Moçambique.
 * Apenas os clubes presentes simultaneamente na lista e no JSON possuem escudo.
 */
export const MOZAMBIQUE_CLUB_ID_TO_SOCCERWIKI_ID: Record<string, number> = {
  wl_moz_fdm: 2515, // Ferroviário de Maputo (Ferroviario de Maputo)
  wl_moz_uds: 6145, // UD Songo
  wl_moz_abb: 6146, // Associação Black Bulls
  wl_moz_fdn: 6147, // Ferroviário de Nampula
  wl_moz_cos: 6148, // Costa do Sol (Clube de Desportos do Costa do Sol)
  wl_moz_fdb: 6149, // Ferroviário da Beira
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

export function formatSoccerWikiMozambiquePlayerName(
  entry: SoccerWikiMozambiquePlayerEntry
): string {
  const fore = (entry.Forename || '').trim().replace(/\u200b/g, '');
  const sur = (entry.Surname || '')
    .trim()
    .replace(/\u200b/g, '')
    .split(/\s+/)
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : ''))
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
    }
  }
}

export function isMozambiqueClub(club: Club): boolean {
  if (club.id?.startsWith('wl_moz_')) return true;
  if (club.worldLeagueId === 'moz_mocambola') return true;
  return normKey(club.country || '') === 'mocambique';
}

export function resolveMozambiqueClubLogoByIdOrName(
  clubId: string,
  clubName?: string
): string | null {
  ensureClubIndex();
  const mappedId = MOZAMBIQUE_CLUB_ID_TO_SOCCERWIKI_ID[clubId];
  if (mappedId && clubByIdMap?.has(mappedId)) {
    return clubByIdMap.get(mappedId)?.ImageURL || null;
  }
  if (clubId.startsWith('wl_moz_')) {
    return null;
  }
  if (clubName) {
    const byName = clubByNameMap?.get(normKey(clubName));
    return byName?.ImageURL || null;
  }
  return null;
}

export function resolveMozambiqueClubLogo(club: Club): string | null {
  return resolveMozambiqueClubLogoByIdOrName(club.id, club.name);
}

export function pickMozambiquePlayersWithPhotos(
  count: number,
  seed: number,
  usedIds: Set<number>
): PickedSoccerWikiPlayer[] {
  const pool = (pack.PlayerData || []).filter((p) => p.ID && !usedIds.has(p.ID));
  const withPhoto = pool.filter((p) => Boolean(p.ImageURL && p.ImageURL.trim().length > 0));
  const withoutPhoto = pool.filter((p) => !p.ImageURL || p.ImageURL.trim().length === 0);

  const pickFrom = (
    arr: SoccerWikiMozambiquePlayerEntry[],
    need: number
  ): PickedSoccerWikiPlayer[] => {
    const picked: PickedSoccerWikiPlayer[] = [];
    if (arr.length === 0 || need <= 0) return picked;
    const s = Math.abs(seed * 2654435761) % 2147483647;
    const step = Math.max(1, (s % 13) + 3);
    let idx = s % arr.length;
    let safety = 0;
    while (picked.length < need && safety < arr.length * 2) {
      safety++;
      const entry = arr[idx % arr.length];
      idx += step;
      if (usedIds.has(entry.ID)) continue;
      usedIds.add(entry.ID);
      picked.push({
        soccerWikiId: entry.ID,
        name: formatSoccerWikiMozambiquePlayerName(entry),
      });
    }
    return picked;
  };

  const first = pickFrom(withPhoto, Math.min(count, withPhoto.length));
  if (first.length >= count) return first;
  return [...first, ...pickFrom(withoutPhoto, count - first.length)];
}

export function resolveMozambiquePlayerMedia(player: Player): ResolvedPlayerMedia | null {
  const match = (pack.PlayerData || []).find((p) => {
    const full = normKey(formatSoccerWikiMozambiquePlayerName(p));
    return full === normKey(player.name);
  });
  if (!match) return null;
  return {
    soccerWikiId: match.ID,
  };
}

export function applySoccerWikiMozambiquePackToSave(save: GameSave): {
  updatedSave: GameSave;
  updatedClubs: number;
} {
  let updatedClubs = 0;
  const clubs = save.clubs.map((club) => {
    if (!isMozambiqueClub(club)) return club;
    const swId = MOZAMBIQUE_CLUB_ID_TO_SOCCERWIKI_ID[club.id];
    const logo = resolveMozambiqueClubLogo(club);
    const needsLogo = Boolean(logo && club.logoUrl !== logo);
    const needsSwId = Boolean(swId && club.soccerWikiId !== swId);
    if (needsLogo || needsSwId) {
      updatedClubs++;
      return {
        ...club,
        ...(logo ? { logoUrl: logo } : {}),
        ...(swId ? { soccerWikiId: swId } : {}),
      };
    }
    return club;
  });
  if (updatedClubs === 0) return { updatedSave: save, updatedClubs: 0 };
  return { updatedSave: { ...save, clubs }, updatedClubs };
}
