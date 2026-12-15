import soccerWikiUaeRaw from '../data/soccerWikiUae.json';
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

export const CURRENT_SOCCERWIKI_UAE_VERSION = 1;

interface SoccerWikiUaePlayerEntry {
  ID: number;
  Forename: string;
  Surname: string;
  ImageURL?: string;
}

interface SoccerWikiUaePack {
  PlayerData: SoccerWikiUaePlayerEntry[];
  ClubData: SoccerWikiClubEntry[];
  LeagueData: SoccerWikiCompEntry[];
  CupData: SoccerWikiCompEntry[];
  StadiumData?: SoccerWikiStadiumEntry[];
  ManagerData: SoccerWikiManagerEntry[];
  InternationalData: SoccerWikiInternationalEntry[];
}

const pack = soccerWikiUaeRaw as unknown as SoccerWikiUaePack;

export const SOCCERWIKI_UAE_SUMMARY = {
  playersCount: pack.PlayerData?.length || 0,
  clubsCount: pack.ClubData?.length || 0,
  leaguesCount: pack.LeagueData?.length || 0,
  cupsCount: pack.CupData?.length || 0,
  stadiumsCount: pack.StadiumData?.length || 0,
  managersCount: pack.ManagerData?.length || 0,
};

export const SOCCERWIKI_UAE_COMPETITION_LOGOS: Record<string, string> = {
  uae_pro: 'https://cdn.soccerwiki.org/images/logos/leagues/143.png',
  wl_cup_uae: 'https://cdn.soccerwiki.org/images/logos/cups/165.png',
};

/**
 * Mapeamento oficial dos clubes dos Emirados Árabes Unidos (UAE Pro League & President's Cup)
 * para seus IDs oficiais no pacote SoccerWiki UAE.
 */
export const UAE_CLUB_ID_TO_SOCCERWIKI_ID: Record<string, number> = {
  // UAE Pro League (14)
  wl_uae_ajm: 1432, // Ajman Club
  wl_uae_ain: 1323, // Al Ain FC
  wl_uae_dha: 2552, // Al Dhafra SCC
  wl_uae_jaz: 1347, // Al Jazira Club
  wl_uae_nas: 1253, // Al Nasr SC
  wl_uae_wah: 1324, // Al Wahda FC
  wl_uae_was: 1536, // Al Wasl FC
  wl_uae_ban: 1791, // Baniyas Club
  wl_uae_hat: 4481, // Hatta Club
  wl_uae_kal: 2036, // Kalba FC
  wl_uae_kho: 5409, // Khor Fakkan Club
  wl_uae_sah: 1346, // Shabab Al Ahli Club
  wl_uae_shj: 1538, // Sharjah FC
  wl_uae_ufc: 6577, // United FC Dubai

  // Copa dos Emirados Árabes Unidos (2 convidados)
  wl_uae_dci: 6874, // Dubai City FC
  wl_uae_emi: 1247, // Emirates Club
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
    .replace(/\b(fc|sc|scc|club|dubai)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatSoccerWikiUaePlayerName(entry: SoccerWikiUaePlayerEntry): string {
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
      clubByNameMap.set(normClubKey(club.Name), club);
    }
  }
}

export function isUaeClub(club: Club): boolean {
  if (club.id?.startsWith('wl_uae_')) return true;
  if (club.worldLeagueId === 'uae_pro') return true;
  const country = normKey(club.country || '');
  return country === 'emirados arabes unidos' || country === 'uae' || country === 'united arab emirates';
}

export function resolveUaeClubLogo(club: Club): string | null {
  ensureClubIndex();
  const mappedId = UAE_CLUB_ID_TO_SOCCERWIKI_ID[club.id];
  if (mappedId && clubByIdMap?.has(mappedId)) {
    return clubByIdMap.get(mappedId)?.ImageURL || null;
  }
  const byName = clubByNameMap?.get(normKey(club.name)) || clubByNameMap?.get(normClubKey(club.name));
  return byName?.ImageURL || null;
}

export function pickUaePlayersWithPhotos(
  count: number,
  seed: number,
  usedIds: Set<number>
): PickedSoccerWikiPlayer[] {
  const pool = (pack.PlayerData || []).filter((p) => p.ID && !usedIds.has(p.ID));
  const withPhoto = pool.filter((p) => Boolean(p.ImageURL && p.ImageURL.trim().length > 0));
  const withoutPhoto = pool.filter((p) => !p.ImageURL || p.ImageURL.trim().length === 0);

  const pickFrom = (arr: SoccerWikiUaePlayerEntry[], need: number): PickedSoccerWikiPlayer[] => {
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
        name: formatSoccerWikiUaePlayerName(entry),
      });
    }
    return picked;
  };

  const first = pickFrom(withPhoto, Math.min(count, withPhoto.length));
  if (first.length >= count) return first;
  return [...first, ...pickFrom(withoutPhoto, count - first.length)];
}

export function resolveUaePlayerMedia(player: Player): ResolvedPlayerMedia | null {
  const match = (pack.PlayerData || []).find((p) => {
    const full = normKey(formatSoccerWikiUaePlayerName(p));
    return full === normKey(player.name);
  });
  if (!match) return null;
  return {
    soccerWikiId: match.ID,
  };
}

export function applySoccerWikiUaePackToSave(save: GameSave): {
  updatedSave: GameSave;
  updatedClubs: number;
} {
  let updatedClubs = 0;
  const clubs = save.clubs.map((club) => {
    if (!isUaeClub(club)) return club;
    const logo = resolveUaeClubLogo(club);
    if (logo && club.logoUrl !== logo) {
      updatedClubs++;
      return { ...club, logoUrl: logo };
    }
    return club;
  });
  if (updatedClubs === 0) return { updatedSave: save, updatedClubs: 0 };
  return { updatedSave: { ...save, clubs }, updatedClubs };
}
