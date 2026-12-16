import soccerWikiUzbekistanRaw from '../data/soccerWikiUzbekistan.json';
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

export const CURRENT_SOCCERWIKI_UZBEKISTAN_VERSION = 1;

interface SoccerWikiUzbekistanPlayerEntry {
  ID: number;
  Forename: string;
  Surname: string;
  ImageURL?: string;
}

interface SoccerWikiUzbekistanPack {
  PlayerData: SoccerWikiUzbekistanPlayerEntry[];
  ClubData: SoccerWikiClubEntry[];
  LeagueData: SoccerWikiCompEntry[];
  CupData: SoccerWikiCompEntry[];
  StadiumData?: SoccerWikiStadiumEntry[];
  ManagerData: SoccerWikiManagerEntry[];
  InternationalData: SoccerWikiInternationalEntry[];
}

const pack = soccerWikiUzbekistanRaw as unknown as SoccerWikiUzbekistanPack;

export const SOCCERWIKI_UZBEKISTAN_SUMMARY = {
  playersCount: pack.PlayerData?.length || 0,
  clubsCount: pack.ClubData?.length || 0,
  leaguesCount: pack.LeagueData?.length || 0,
  cupsCount: pack.CupData?.length || 0,
  stadiumsCount: pack.StadiumData?.length || 0,
  managersCount: pack.ManagerData?.length || 0,
};

export const SOCCERWIKI_UZBEKISTAN_COMPETITION_LOGOS: Record<string, string> = {
  uzb_super: 'https://cdn.soccerwiki.org/images/logos/leagues/142.png',
  wl_cup_uzb: 'https://cdn.soccerwiki.org/images/logos/cups/200.jpg',
};

/**
 * Mapeamento oficial dos 16 clubes do Uzbequistão (Uzbekistan Super League & Copa do Uzbequistão)
 * para seus IDs oficiais no pacote SoccerWiki Uzbequistão.
 */
export const UZBEKISTAN_CLUB_ID_TO_SOCCERWIKI_ID: Record<string, number> = {
  wl_uzb_pak: 1522, // Pakhtakor Tashkent
  wl_uzb_nas: 2046, // Nasaf Qarshi
  wl_uzb_nav: 2335, // Navbahor Namangan
  wl_uzb_agm: 3123, // FK OKMK (AGMK)
  wl_uzb_bun: 1319, // Bunyodkor
  wl_uzb_lok: 1946, // Lokomotiv Tashkent
  wl_uzb_nef: 5886, // Neftchi Fergana
  wl_uzb_sog: 5219, // Sogdiana Jizzakh
  wl_uzb_and: 4219, // PFK Andijan
  wl_uzb_din: 5436, // Dinamo Samarqand
  wl_uzb_sur: 5437, // Surkhon Termez
  wl_uzb_qiz: 5435, // Qizilqum Zarafshon
  wl_uzb_bux: 3674, // FK Buxoro
  wl_uzb_kok: 4126, // Kokand 1912
  wl_uzb_mas: 4975, // FK Mash'al Mubarek
  wl_uzb_xor: 6382, // Xorazm Urganch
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
    .replace(/\b(sc|fc|fk|pfk|club)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatSoccerWikiUzbekistanPlayerName(entry: SoccerWikiUzbekistanPlayerEntry): string {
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

export function isUzbekistanClub(club: Club): boolean {
  if (club.id?.startsWith('wl_uzb_')) return true;
  if (club.worldLeagueId === 'uzb_super') return true;
  const country = normKey(club.country || '');
  return country === 'uzbequistao' || country === 'uzbekistan';
}

export function resolveUzbekistanClubLogo(club: Club): string | null {
  ensureClubIndex();
  const mappedId = UZBEKISTAN_CLUB_ID_TO_SOCCERWIKI_ID[club.id];
  if (mappedId && clubByIdMap?.has(mappedId)) {
    return clubByIdMap.get(mappedId)?.ImageURL || null;
  }
  const byName = clubByNameMap?.get(normKey(club.name)) || clubByNameMap?.get(normClubKey(club.name));
  return byName?.ImageURL || null;
}

export function pickUzbekistanPlayersWithPhotos(
  count: number,
  seed: number,
  usedIds: Set<number>
): PickedSoccerWikiPlayer[] {
  const pool = (pack.PlayerData || []).filter((p) => p.ID && !usedIds.has(p.ID));
  const withPhoto = pool.filter((p) => Boolean(p.ImageURL && p.ImageURL.trim().length > 0));
  const withoutPhoto = pool.filter((p) => !p.ImageURL || p.ImageURL.trim().length === 0);

  const pickFrom = (arr: SoccerWikiUzbekistanPlayerEntry[], need: number): PickedSoccerWikiPlayer[] => {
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
        name: formatSoccerWikiUzbekistanPlayerName(entry),
      });
    }
    return picked;
  };

  const first = pickFrom(withPhoto, Math.min(count, withPhoto.length));
  if (first.length >= count) return first;
  return [...first, ...pickFrom(withoutPhoto, count - first.length)];
}

export function resolveUzbekistanPlayerMedia(player: Player): ResolvedPlayerMedia | null {
  const match = (pack.PlayerData || []).find((p) => {
    const full = normKey(formatSoccerWikiUzbekistanPlayerName(p));
    return full === normKey(player.name);
  });
  if (!match) return null;
  return {
    soccerWikiId: match.ID,
  };
}

export function applySoccerWikiUzbekistanPackToSave(save: GameSave): {
  updatedSave: GameSave;
  updatedClubs: number;
} {
  let updatedClubs = 0;
  const clubs = save.clubs.map((club) => {
    if (!isUzbekistanClub(club)) return club;
    const logo = resolveUzbekistanClubLogo(club);
    if (logo && club.logoUrl !== logo) {
      updatedClubs++;
      return { ...club, logoUrl: logo };
    }
    return club;
  });
  if (updatedClubs === 0) return { updatedSave: save, updatedClubs: 0 };
  return { updatedSave: { ...save, clubs }, updatedClubs };
}
