import soccerWikiMoroccoRaw from '../data/soccerWikiMorocco.json';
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

export const CURRENT_SOCCERWIKI_MOROCCO_VERSION = 1;

interface SoccerWikiMoroccoPlayerEntry {
  ID: number;
  Forename: string;
  Surname: string;
  ImageURL?: string;
}

interface SoccerWikiMoroccoPack {
  PlayerData: SoccerWikiMoroccoPlayerEntry[];
  ClubData: SoccerWikiClubEntry[];
  LeagueData: SoccerWikiCompEntry[];
  CupData: SoccerWikiCompEntry[];
  StadiumData?: SoccerWikiStadiumEntry[];
  ManagerData: SoccerWikiManagerEntry[];
  InternationalData: SoccerWikiInternationalEntry[];
}

const pack = soccerWikiMoroccoRaw as unknown as SoccerWikiMoroccoPack;

export const SOCCERWIKI_MOROCCO_SUMMARY = {
  playersCount: pack.PlayerData?.length || 0,
  clubsCount: pack.ClubData?.length || 0,
  leaguesCount: pack.LeagueData?.length || 0,
  cupsCount: pack.CupData?.length || 0,
  stadiumsCount: pack.StadiumData?.length || 0,
  managersCount: pack.ManagerData?.length || 0,
};

export const SOCCERWIKI_MOROCCO_COMPETITION_LOGOS: Record<string, string> = {
  mar_botola: 'https://cdn.soccerwiki.org/images/logos/leagues/132.jpg',
  wl_cup_mar: 'https://cdn.soccerwiki.org/images/logos/cups/64_1338278404.jpg',
};

export const SOCCERWIKI_MOROCCO_NT_LOGO =
  'https://cdn.soccerwiki.org/images/international/MOR.png';

/**
 * Mapeamento oficial dos clubes do Marrocos (Botola Pro & Coupe du Trône)
 * para seus IDs oficiais no pacote SoccerWiki Marrocos.
 */
export const MOROCCO_CLUB_ID_TO_SOCCERWIKI_ID: Record<string, number> = {
  // Botola Pro (16 clubes - 14 com ID oficial no SoccerWiki)
  wl_mar_far: 571,   // AS FAR Rabat
  wl_mar_codm: 6567, // COD Meknès
  wl_mar_dhj: 2199,  // Difaa El Jadida
  wl_mar_fus: 1944,  // FUS Rabat
  wl_mar_husa: 2670, // Hassania d'Agadir
  wl_mar_irt: 3941,  // Ittihad Riadi Tanger
  wl_mar_kacm: 2822, // KAC Marrakech
  wl_mar_mas: 1995,  // MAS Fès
  wl_mar_mat: 2255,  // Moghreb Atlético Tétouan
  wl_mar_rca: 573,   // Raja Club Athletic
  wl_mar_rca_z: 5412,// Renaissance Zemamra
  wl_mar_rsb: 2668,  // RS Berkane
  wl_mar_uts: 5964,  // Union Touarga Sportif
  wl_mar_wac: 570,   // Wydad AC
  // Extras da Coupe du Trône com ID oficial no SoccerWiki
  wl_mar_cak: 3392,  // Chabab Atlas Khénifra (.jpg)
  wl_mar_sccm: 5678, // SCC Mohammédia
  wl_mar_izk: 3393,  // Ittihad Zemmouri Khémisset
  wl_mar_jss: 5810,  // JS Soualem
  wl_mar_kac: 2672,  // KAC Kénitra
  wl_mar_mco: 3942,  // MC Oujda (.jpg)
  wl_mar_od: 6791,   // Olympique Dcheira
  wl_mar_ock: 572,   // OC Khouribga
  wl_mar_ocs: 2111,  // Olympique Safi
  wl_mar_usym: 6790, // US Yacoub El-Mansour
  wl_mar_waf: 2671,  // Wydad de Fès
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
    .replace(/\b(sc|fc|ac|us|as|rc|club|sporting|athletic|sportif|athletique)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatSoccerWikiMoroccoPlayerName(entry: SoccerWikiMoroccoPlayerEntry): string {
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

export function isMoroccoClub(club: Club): boolean {
  if (club.id?.startsWith('wl_mar_')) return true;
  if (club.worldLeagueId === 'mar_botola') return true;
  const country = normKey(club.country || '');
  return country === 'marrocos' || country === 'morocco';
}

export function resolveMoroccoClubLogoByIdOrName(clubId: string, clubName?: string): string | null {
  ensureClubIndex();
  const mappedId = MOROCCO_CLUB_ID_TO_SOCCERWIKI_ID[clubId];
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

export function resolveMoroccoClubLogo(club: Club): string | null {
  return resolveMoroccoClubLogoByIdOrName(club.id, club.name);
}

export function pickMoroccoPlayersWithPhotos(
  count: number,
  seed: number,
  usedIds: Set<number>
): PickedSoccerWikiPlayer[] {
  const pool = (pack.PlayerData || []).filter((p) => p.ID && !usedIds.has(p.ID));
  const withPhoto = pool.filter((p) => Boolean(p.ImageURL && p.ImageURL.trim().length > 0));
  const withoutPhoto = pool.filter((p) => !p.ImageURL || p.ImageURL.trim().length === 0);

  const pickFrom = (arr: SoccerWikiMoroccoPlayerEntry[], need: number): PickedSoccerWikiPlayer[] => {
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
        name: formatSoccerWikiMoroccoPlayerName(entry),
      });
    }
    return picked;
  };

  const first = pickFrom(withPhoto, Math.min(count, withPhoto.length));
  if (first.length >= count) return first;
  return [...first, ...pickFrom(withoutPhoto, count - first.length)];
}

export function resolveMoroccoPlayerMedia(player: Player): ResolvedPlayerMedia | null {
  const match = (pack.PlayerData || []).find((p) => {
    const full = normKey(formatSoccerWikiMoroccoPlayerName(p));
    return full === normKey(player.name);
  });
  if (!match) return null;
  return {
    soccerWikiId: match.ID,
  };
}

export function applySoccerWikiMoroccoPackToSave(save: GameSave): {
  updatedSave: GameSave;
  updatedClubs: number;
} {
  let updatedClubs = 0;
  const clubs = save.clubs.map((club) => {
    if (!isMoroccoClub(club)) return club;
    const swId = MOROCCO_CLUB_ID_TO_SOCCERWIKI_ID[club.id];
    const logo = resolveMoroccoClubLogo(club);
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
