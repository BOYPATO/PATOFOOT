import soccerWikiIranRaw from '../data/soccerWikiIran.json';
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

export const CURRENT_SOCCERWIKI_IRAN_VERSION = 1;

interface SoccerWikiIranPlayerEntry {
  ID: number;
  Forename: string;
  Surname: string;
  ImageURL?: string;
}

interface SoccerWikiIranPack {
  PlayerData: SoccerWikiIranPlayerEntry[];
  ClubData: SoccerWikiClubEntry[];
  LeagueData: SoccerWikiCompEntry[];
  CupData: SoccerWikiCompEntry[];
  StadiumData?: SoccerWikiStadiumEntry[];
  ManagerData: SoccerWikiManagerEntry[];
  InternationalData: SoccerWikiInternationalEntry[];
}

const pack = soccerWikiIranRaw as unknown as SoccerWikiIranPack;

export const SOCCERWIKI_IRAN_SUMMARY = {
  playersCount: pack.PlayerData?.length || 0,
  clubsCount: pack.ClubData?.length || 0,
  leaguesCount: pack.LeagueData?.length || 0,
  cupsCount: pack.CupData?.length || 0,
  stadiumsCount: pack.StadiumData?.length || 0,
  managersCount: pack.ManagerData?.length || 0,
};

export const SOCCERWIKI_IRAN_COMPETITION_LOGOS: Record<string, string> = {
  irn_pro: 'https://cdn.soccerwiki.org/images/logos/leagues/105.jpg',
  wl_cup_irn: 'https://cdn.soccerwiki.org/images/logos/cups/170.jpg',
};

/**
 * Mapeamento oficial dos clubes do Irã (Persian Gulf Pro League & Copa do Irã)
 * para seus IDs oficiais no pacote SoccerWiki Irã.
 */
export const IRAN_CLUB_ID_TO_SOCCERWIKI_ID: Record<string, number> = {
  // Iran Pro League (18)
  wl_irn_alu: 5603, // Aluminium Arak
  wl_irn_cha: 6551, // Chadormalu SC
  wl_irn_est: 629,  // Esteghlal FC
  wl_irn_ekh: 2647, // Esteghlal Khuzestan
  wl_irn_faj: 2648, // Fajr Sepasi
  wl_irn_foo: 684,  // Foolad FC
  wl_irn_ggs: 5465, // Gol Gohar Sirjan
  wl_irn_khe: 6550, // Kheybar Khorramabad
  wl_irn_mal: 2650, // Malavan
  wl_irn_msb: 5939, // Mes Shahr-e Babak (fallback logo Mes)
  wl_irn_nas: 5225, // Nassaji Mazandaran
  wl_irn_pay: 1223, // Paykan
  wl_irn_prs: 685,  // Persepolis FC
  wl_irn_san: 1972, // Sanat Naft
  wl_irn_sep: 1217, // Sepahan
  wl_irn_aza: 6128, // Shams Azar
  wl_irn_tra: 1699, // Tractor SC
  wl_irn_zob: 1394, // Zob Ahan
  // Copa do Irã (convidados com ID no SoccerWiki)
  wl_irn_mes: 1396, // Mes Rafsanjan
  wl_irn_nms: 3317, // Naft Masjed Soleyman
  wl_irn_pjj: 4851, // Pars Jonoubi Jam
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
    .replace(/\b(sc|fc|club)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatSoccerWikiIranPlayerName(entry: SoccerWikiIranPlayerEntry): string {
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

export function isIranClub(club: Club): boolean {
  if (club.id?.startsWith('wl_irn_')) return true;
  if (club.worldLeagueId === 'irn_pro') return true;
  const country = normKey(club.country || '');
  return country === 'ira' || country === 'iran';
}

export function resolveIranClubLogo(club: Club): string | null {
  ensureClubIndex();
  const mappedId = IRAN_CLUB_ID_TO_SOCCERWIKI_ID[club.id];
  if (mappedId && clubByIdMap?.has(mappedId)) {
    return clubByIdMap.get(mappedId)?.ImageURL || null;
  }
  const byName = clubByNameMap?.get(normKey(club.name)) || clubByNameMap?.get(normClubKey(club.name));
  return byName?.ImageURL || null;
}

export function pickIranPlayersWithPhotos(
  count: number,
  seed: number,
  usedIds: Set<number>
): PickedSoccerWikiPlayer[] {
  const pool = (pack.PlayerData || []).filter((p) => p.ID && !usedIds.has(p.ID));
  const withPhoto = pool.filter((p) => Boolean(p.ImageURL && p.ImageURL.trim().length > 0));
  const withoutPhoto = pool.filter((p) => !p.ImageURL || p.ImageURL.trim().length === 0);

  const pickFrom = (arr: SoccerWikiIranPlayerEntry[], need: number): PickedSoccerWikiPlayer[] => {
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
        name: formatSoccerWikiIranPlayerName(entry),
      });
    }
    return picked;
  };

  const first = pickFrom(withPhoto, Math.min(count, withPhoto.length));
  if (first.length >= count) return first;
  return [...first, ...pickFrom(withoutPhoto, count - first.length)];
}

export function resolveIranPlayerMedia(player: Player): ResolvedPlayerMedia | null {
  const match = (pack.PlayerData || []).find((p) => {
    const full = normKey(formatSoccerWikiIranPlayerName(p));
    return full === normKey(player.name);
  });
  if (!match) return null;
  return {
    soccerWikiId: match.ID,
  };
}

export function applySoccerWikiIranPackToSave(save: GameSave): {
  updatedSave: GameSave;
  updatedClubs: number;
} {
  let updatedClubs = 0;
  const clubs = save.clubs.map((club) => {
    if (!isIranClub(club)) return club;
    const logo = resolveIranClubLogo(club);
    if (logo && club.logoUrl !== logo) {
      updatedClubs++;
      return { ...club, logoUrl: logo };
    }
    return club;
  });
  if (updatedClubs === 0) return { updatedSave: save, updatedClubs: 0 };
  return { updatedSave: { ...save, clubs }, updatedClubs };
}
