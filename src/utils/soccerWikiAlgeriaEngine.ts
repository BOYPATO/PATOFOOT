import soccerWikiAlgeriaRaw from '../data/soccerWikiAlgeria.json';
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

export const CURRENT_SOCCERWIKI_ALGERIA_VERSION = 1;

interface SoccerWikiAlgeriaPlayerEntry {
  ID: number;
  Forename: string;
  Surname: string;
  ImageURL?: string;
}

interface SoccerWikiAlgeriaPack {
  PlayerData: SoccerWikiAlgeriaPlayerEntry[];
  ClubData: SoccerWikiClubEntry[];
  LeagueData: SoccerWikiCompEntry[];
  CupData: SoccerWikiCompEntry[];
  StadiumData?: SoccerWikiStadiumEntry[];
  ManagerData: SoccerWikiManagerEntry[];
  InternationalData: SoccerWikiInternationalEntry[];
}

const pack = soccerWikiAlgeriaRaw as unknown as SoccerWikiAlgeriaPack;

export const SOCCERWIKI_ALGERIA_SUMMARY = {
  playersCount: pack.PlayerData?.length || 0,
  clubsCount: pack.ClubData?.length || 0,
  leaguesCount: pack.LeagueData?.length || 0,
  cupsCount: pack.CupData?.length || 0,
  stadiumsCount: pack.StadiumData?.length || 0,
  managersCount: pack.ManagerData?.length || 0,
};

export const SOCCERWIKI_ALGERIA_COMPETITION_LOGOS: Record<string, string> = {
  alg_ligue1: 'https://cdn.soccerwiki.org/images/logos/leagues/152.jpg',
  wl_cup_alg: 'https://cdn.soccerwiki.org/images/logos/cups/68.jpg',
};

export const SOCCERWIKI_ALGERIA_NT_LOGO =
  'https://cdn.soccerwiki.org/images/international/ALG.png';

/**
 * Mapeamento oficial dos clubes da Argélia (Ligue Professionnelle 1 & Coupe d'Algérie)
 * para seus IDs oficiais no pacote SoccerWiki Argélia.
 */
export const ALGERIA_CLUB_ID_TO_SOCCERWIKI_ID: Record<string, number> = {
  // Ligue Professionnelle 1 (16 clubes - 14 com ID oficial no SoccerWiki)
  wl_alg_aso: 1685,  // ASO Chlef
  wl_alg_crb: 2188,  // CR Belouizdad
  wl_alg_csc: 2042,  // CS Constantine
  wl_alg_esba: 6400, // ES Ben Aknoun
  wl_alg_ess: 1608,  // ES Sétif
  wl_alg_jsk: 1634,  // JS Kabylie
  wl_alg_jss: 2275,  // JS Saoura
  wl_alg_mbr: 6863,  // MB Rouissat
  wl_alg_mca: 2272,  // MC Alger
  wl_alg_mco: 2273,  // MC Oran
  wl_alg_oa: 6689,   // Olympique Akbou
  wl_alg_usb: 4879,  // US Biskra
  wl_alg_usma: 1930, // USM Alger
  wl_alg_usmk: 6402, // USM Khenchela
  // Extras da Coupe d'Algérie com ID oficial no SoccerWiki (6 clubes)
  wl_alg_mob: 2938,  // MO Béjaïa
  wl_alg_ncm: 5799,  // NC Magra
  wl_alg_mceb: 6399, // MC El Bayadh
  wl_alg_nahd: 3326, // NA Hussein Dey
  wl_alg_rcaa: 2937, // RC Arbaâ (.jpg)
  wl_alg_usmb: 4018, // USM Blida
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
    .replace(/\b(sc|fc|ac|club|sporting|athletic|sportif|athletique)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatSoccerWikiAlgeriaPlayerName(entry: SoccerWikiAlgeriaPlayerEntry): string {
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

export function isAlgeriaClub(club: Club): boolean {
  if (club.id?.startsWith('wl_alg_')) return true;
  if (club.worldLeagueId === 'alg_ligue1') return true;
  const country = normKey(club.country || '');
  return country === 'argelia' || country === 'algeria';
}

export function resolveAlgeriaClubLogoByIdOrName(clubId: string, clubName?: string): string | null {
  ensureClubIndex();
  const mappedId = ALGERIA_CLUB_ID_TO_SOCCERWIKI_ID[clubId];
  if (mappedId && clubByIdMap?.has(mappedId)) {
    return clubByIdMap.get(mappedId)?.ImageURL || null;
  }
  if (clubName) {
    const byName =
      clubByNameMap?.get(normKey(clubName)) || clubByNameMap?.get(normClubKey(clubName));
    return byName?.ImageURL || null;
  }
  return null;
}

export function resolveAlgeriaClubLogo(club: Club): string | null {
  return resolveAlgeriaClubLogoByIdOrName(club.id, club.name);
}

export function pickAlgeriaPlayersWithPhotos(
  count: number,
  seed: number,
  usedIds: Set<number>
): PickedSoccerWikiPlayer[] {
  const pool = (pack.PlayerData || []).filter((p) => p.ID && !usedIds.has(p.ID));
  const withPhoto = pool.filter((p) => Boolean(p.ImageURL && p.ImageURL.trim().length > 0));
  const withoutPhoto = pool.filter((p) => !p.ImageURL || p.ImageURL.trim().length === 0);

  const pickFrom = (arr: SoccerWikiAlgeriaPlayerEntry[], need: number): PickedSoccerWikiPlayer[] => {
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
        name: formatSoccerWikiAlgeriaPlayerName(entry),
      });
    }
    return picked;
  };

  const first = pickFrom(withPhoto, Math.min(count, withPhoto.length));
  if (first.length >= count) return first;
  return [...first, ...pickFrom(withoutPhoto, count - first.length)];
}

export function resolveAlgeriaPlayerMedia(player: Player): ResolvedPlayerMedia | null {
  const match = (pack.PlayerData || []).find((p) => {
    const full = normKey(formatSoccerWikiAlgeriaPlayerName(p));
    return full === normKey(player.name);
  });
  if (!match) return null;
  return {
    soccerWikiId: match.ID,
  };
}

export function applySoccerWikiAlgeriaPackToSave(save: GameSave): {
  updatedSave: GameSave;
  updatedClubs: number;
} {
  let updatedClubs = 0;
  const clubs = save.clubs.map((club) => {
    if (!isAlgeriaClub(club)) return club;
    const swId = ALGERIA_CLUB_ID_TO_SOCCERWIKI_ID[club.id];
    const logo = resolveAlgeriaClubLogo(club);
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
