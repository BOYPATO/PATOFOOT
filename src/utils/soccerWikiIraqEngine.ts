import soccerWikiIraqRaw from '../data/soccerWikiIraq.json';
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

export const CURRENT_SOCCERWIKI_IRAQ_VERSION = 1;

interface SoccerWikiIraqPlayerEntry {
  ID: number;
  Forename: string;
  Surname: string;
  ImageURL?: string;
}

interface SoccerWikiIraqPack {
  PlayerData: SoccerWikiIraqPlayerEntry[];
  ClubData: SoccerWikiClubEntry[];
  LeagueData: SoccerWikiCompEntry[];
  CupData: SoccerWikiCompEntry[];
  StadiumData?: SoccerWikiStadiumEntry[];
  ManagerData: SoccerWikiManagerEntry[];
  InternationalData: SoccerWikiInternationalEntry[];
}

const pack = soccerWikiIraqRaw as unknown as SoccerWikiIraqPack;

export const SOCCERWIKI_IRAQ_SUMMARY = {
  playersCount: pack.PlayerData?.length || 0,
  clubsCount: pack.ClubData?.length || 0,
  leaguesCount: pack.LeagueData?.length || 0,
  cupsCount: pack.CupData?.length || 0,
  stadiumsCount: pack.StadiumData?.length || 0,
  managersCount: pack.ManagerData?.length || 0,
};

export const SOCCERWIKI_IRAQ_COMPETITION_LOGOS: Record<string, string> = {
  irq_stars: 'https://cdn.soccerwiki.org/images/logos/leagues/126.png',
  wl_cup_irq: 'https://cdn.soccerwiki.org/images/logos/cups/184.png',
};

/**
 * Mapeamento oficial dos clubes do Iraque (Iraq Stars League & Copa do Iraque)
 * para seus IDs oficiais no pacote SoccerWiki Iraque.
 */
export const IRAQ_CLUB_ID_TO_SOCCERWIKI_ID: Record<string, number> = {
  wl_irq_sho: 1363, // Al Shorta
  wl_irq_quw: 1525, // Al Quwa Al Jawiya
  wl_irq_zaw: 1364, // Al Zawraa SC
  wl_irq_tal: 1529, // Al Talaba SC
  wl_irq_erb: 1361, // Erbil SC
  wl_irq_duh: 2509, // Duhok SC
  wl_irq_zak: 4227, // Zakho FC
  wl_irq_naf: 4977, // Al Naft SC
  wl_irq_min: 2851, // Al Mina'a SC
  wl_irq_new: 6486, // Newroz SC
  wl_irq_nmy: 6125, // Naft Missan (Maysan)
  wl_irq_kah: 6637, // Al Kahrabaa SC
  wl_irq_krk: 6633, // Al Karkh SC
  wl_irq_kar: 6632, // Al Karma SC
  wl_irq_diy: 6634, // Diyala SC
  wl_irq_krb: 6635, // Karbala SC
  wl_irq_gha: 6856, // Al Gharraf SC
  wl_irq_mos: 6867, // Mosul SC
  wl_irq_jol: 7105, // Golan SC (Al-Jolan)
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
    .replace(/\b(sc|fc|al|club)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatSoccerWikiIraqPlayerName(entry: SoccerWikiIraqPlayerEntry): string {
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

export function isIraqClub(club: Club): boolean {
  if (club.id?.startsWith('wl_irq_')) return true;
  if (club.worldLeagueId === 'irq_stars') return true;
  const country = normKey(club.country || '');
  return country === 'iraque' || country === 'iraq';
}

export function resolveIraqClubLogo(club: Club): string | null {
  ensureClubIndex();
  const mappedId = IRAQ_CLUB_ID_TO_SOCCERWIKI_ID[club.id];
  if (mappedId && clubByIdMap?.has(mappedId)) {
    return clubByIdMap.get(mappedId)?.ImageURL || null;
  }
  const byName = clubByNameMap?.get(normKey(club.name)) || clubByNameMap?.get(normClubKey(club.name));
  return byName?.ImageURL || null;
}

export function pickIraqPlayersWithPhotos(
  count: number,
  seed: number,
  usedIds: Set<number>
): PickedSoccerWikiPlayer[] {
  const pool = (pack.PlayerData || []).filter((p) => p.ID && !usedIds.has(p.ID));
  const withPhoto = pool.filter((p) => Boolean(p.ImageURL && p.ImageURL.trim().length > 0));
  const withoutPhoto = pool.filter((p) => !p.ImageURL || p.ImageURL.trim().length === 0);

  const pickFrom = (arr: SoccerWikiIraqPlayerEntry[], need: number): PickedSoccerWikiPlayer[] => {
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
        name: formatSoccerWikiIraqPlayerName(entry),
      });
    }
    return picked;
  };

  const first = pickFrom(withPhoto, Math.min(count, withPhoto.length));
  if (first.length >= count) return first;
  return [...first, ...pickFrom(withoutPhoto, count - first.length)];
}

export function resolveIraqPlayerMedia(player: Player): ResolvedPlayerMedia | null {
  const match = (pack.PlayerData || []).find((p) => {
    const full = normKey(formatSoccerWikiIraqPlayerName(p));
    return full === normKey(player.name);
  });
  if (!match) return null;
  return {
    soccerWikiId: match.ID,
  };
}

export function applySoccerWikiIraqPackToSave(save: GameSave): {
  updatedSave: GameSave;
  updatedClubs: number;
} {
  let updatedClubs = 0;
  const clubs = save.clubs.map((club) => {
    if (!isIraqClub(club)) return club;
    const logo = resolveIraqClubLogo(club);
    if (logo && club.logoUrl !== logo) {
      updatedClubs++;
      return { ...club, logoUrl: logo };
    }
    return club;
  });
  if (updatedClubs === 0) return { updatedSave: save, updatedClubs: 0 };
  return { updatedSave: { ...save, clubs }, updatedClubs };
}
