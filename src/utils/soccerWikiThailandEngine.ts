import soccerWikiThailandRaw from '../data/soccerWikiThailand.json';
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

export const CURRENT_SOCCERWIKI_THAILAND_VERSION = 1;

interface SoccerWikiThailandPlayerEntry {
  ID: number;
  Forename: string;
  Surname: string;
  ImageURL?: string;
}

interface SoccerWikiThailandPack {
  PlayerData: SoccerWikiThailandPlayerEntry[];
  ClubData: SoccerWikiClubEntry[];
  LeagueData: SoccerWikiCompEntry[];
  CupData: SoccerWikiCompEntry[];
  StadiumData?: SoccerWikiStadiumEntry[];
  ManagerData: SoccerWikiManagerEntry[];
  InternationalData: SoccerWikiInternationalEntry[];
}

const pack = soccerWikiThailandRaw as unknown as SoccerWikiThailandPack;

export const SOCCERWIKI_THAILAND_SUMMARY = {
  playersCount: pack.PlayerData?.length || 0,
  clubsCount: pack.ClubData?.length || 0,
  leaguesCount: pack.LeagueData?.length || 0,
  cupsCount: pack.CupData?.length || 0,
  stadiumsCount: pack.StadiumData?.length || 0,
  managersCount: pack.ManagerData?.length || 0,
};

export const SOCCERWIKI_THAILAND_COMPETITION_LOGOS: Record<string, string> = {
  tha_league1: 'https://cdn.soccerwiki.org/images/logos/leagues/141.png',
  wl_cup_tha: 'https://cdn.soccerwiki.org/images/logos/cups/129.jpg',
};

/**
 * Mapeamento oficial dos clubes da Tailândia (Thai League 1 & Copa da Tailândia)
 * para seus IDs oficiais no pacote SoccerWiki Tailândia.
 */
export const THAILAND_CLUB_ID_TO_SOCCERWIKI_ID: Record<string, number> = {
  wl_tha_bru: 1943, // Buriram United
  wl_tha_bgp: 2137, // BG Pathum United
  wl_tha_bku: 2467, // Bangkok United
  wl_tha_pfc: 2934, // Port FC
  wl_tha_rat: 2863, // Ratchaburi FC
  wl_tha_cru: 2930, // Chiangrai United
  wl_tha_cho: 1576, // Chonburi
  wl_tha_lpw: 5679, // Lamphun Warriors
  wl_tha_prc: 4282, // PT Prachuap
  wl_tha_skt: 4443, // Sukhothai FC
  wl_tha_ufc: 2932, // Uthai Thani
  wl_tha_ray: 2933, // Rayong FC
  wl_tha_ayt: 5529, // Ayutthaya United
  wl_tha_sis: 6505, // Sisaket United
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
    .replace(/\b(sc|fc|pt|bg|united|club)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatSoccerWikiThailandPlayerName(entry: SoccerWikiThailandPlayerEntry): string {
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

export function isThailandClub(club: Club): boolean {
  if (club.id?.startsWith('wl_tha_')) return true;
  if (club.worldLeagueId === 'tha_league1') return true;
  const country = normKey(club.country || '');
  return country === 'tailandia' || country === 'thailand';
}

export function resolveThailandClubLogo(club: Club): string | null {
  ensureClubIndex();
  const mappedId = THAILAND_CLUB_ID_TO_SOCCERWIKI_ID[club.id];
  if (mappedId && clubByIdMap?.has(mappedId)) {
    return clubByIdMap.get(mappedId)?.ImageURL || null;
  }
  const byName = clubByNameMap?.get(normKey(club.name)) || clubByNameMap?.get(normClubKey(club.name));
  return byName?.ImageURL || null;
}

export function pickThailandPlayersWithPhotos(
  count: number,
  seed: number,
  usedIds: Set<number>
): PickedSoccerWikiPlayer[] {
  const pool = (pack.PlayerData || []).filter((p) => p.ID && !usedIds.has(p.ID));
  const withPhoto = pool.filter((p) => Boolean(p.ImageURL && p.ImageURL.trim().length > 0));
  const withoutPhoto = pool.filter((p) => !p.ImageURL || p.ImageURL.trim().length === 0);

  const pickFrom = (arr: SoccerWikiThailandPlayerEntry[], need: number): PickedSoccerWikiPlayer[] => {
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
        name: formatSoccerWikiThailandPlayerName(entry),
      });
    }
    return picked;
  };

  const first = pickFrom(withPhoto, Math.min(count, withPhoto.length));
  if (first.length >= count) return first;
  return [...first, ...pickFrom(withoutPhoto, count - first.length)];
}

export function resolveThailandPlayerMedia(player: Player): ResolvedPlayerMedia | null {
  const match = (pack.PlayerData || []).find((p) => {
    const full = normKey(formatSoccerWikiThailandPlayerName(p));
    return full === normKey(player.name);
  });
  if (!match) return null;
  return {
    soccerWikiId: match.ID,
  };
}

export function applySoccerWikiThailandPackToSave(save: GameSave): {
  updatedSave: GameSave;
  updatedClubs: number;
} {
  let updatedClubs = 0;
  const clubs = save.clubs.map((club) => {
    if (!isThailandClub(club)) return club;
    const logo = resolveThailandClubLogo(club);
    if (logo && club.logoUrl !== logo) {
      updatedClubs++;
      return { ...club, logoUrl: logo };
    }
    return club;
  });
  if (updatedClubs === 0) return { updatedSave: save, updatedClubs: 0 };
  return { updatedSave: { ...save, clubs }, updatedClubs };
}
