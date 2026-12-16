import soccerWikiTunisiaRaw from '../data/soccerWikiTunisia.json';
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

export const CURRENT_SOCCERWIKI_TUNISIA_VERSION = 1;

interface SoccerWikiTunisiaPlayerEntry {
  ID: number;
  Forename: string;
  Surname: string;
  ImageURL?: string;
}

interface SoccerWikiTunisiaPack {
  PlayerData: SoccerWikiTunisiaPlayerEntry[];
  ClubData: SoccerWikiClubEntry[];
  LeagueData: SoccerWikiCompEntry[];
  CupData: SoccerWikiCompEntry[];
  StadiumData?: SoccerWikiStadiumEntry[];
  ManagerData: SoccerWikiManagerEntry[];
  InternationalData: SoccerWikiInternationalEntry[];
}

const pack = soccerWikiTunisiaRaw as unknown as SoccerWikiTunisiaPack;

export const SOCCERWIKI_TUNISIA_SUMMARY = {
  playersCount: pack.PlayerData?.length || 0,
  clubsCount: pack.ClubData?.length || 0,
  leaguesCount: pack.LeagueData?.length || 0,
  cupsCount: pack.CupData?.length || 0,
  stadiumsCount: pack.StadiumData?.length || 0,
  managersCount: pack.ManagerData?.length || 0,
};

export const SOCCERWIKI_TUNISIA_COMPETITION_LOGOS: Record<string, string> = {
  tun_ligue1: 'https://cdn.soccerwiki.org/images/logos/leagues/145.png',
  wl_cup_tun: 'https://cdn.soccerwiki.org/images/logos/cups/160.jpg',
};

export const SOCCERWIKI_TUNISIA_NT_LOGO =
  'https://cdn.soccerwiki.org/images/international/TUN.png';

/**
 * Mapeamento oficial dos clubes da Tunísia (Ligue Professionnelle 1 & Coupe de Tunisie)
 * para seus IDs oficiais no pacote SoccerWiki Tunísia (preservando .png / .jpg exatos).
 */
export const TUNISIA_CLUB_ID_TO_SOCCERWIKI_ID: Record<string, number> = {
  // Ligue Professionnelle 1 (16 clubes - 15 com ID oficial no SoccerWiki)
  wl_tun_asm: 2948,   // AS Marsa
  wl_tun_ca: 567,     // Club Africain
  wl_tun_cab: 1613,   // CA Bizertin
  wl_tun_cshl: 2954,  // CS Hammam-Lif
  wl_tun_css: 569,    // CS Sfaxien
  wl_tun_est: 564,    // Espérance de Tunis (.jpg)
  wl_tun_esz: 2060,   // ES Zarzis
  wl_tun_eshs: 5808,  // ES Hammam Sousse
  wl_tun_esm: 2953,   // ES Métlaoui (.jpg)
  wl_tun_ess: 568,    // Étoile du Sahel
  wl_tun_jso: 6629,   // JS Omrane
  wl_tun_ob: 2955,    // Olympique Béja
  wl_tun_st: 1540,    // Stade Tunisien
  wl_tun_usbg: 3979,  // US Ben Guerdane
  wl_tun_usmo: 2196,  // US Monastir (2196_1360227604.jpg)
  // Extras da Copa da Tunísia com ID oficial no SoccerWiki (5 clubes)
  wl_tun_ass: 5418,   // AS Soliman
  wl_tun_asg: 3273,   // AS Gabès (.jpg)
  wl_tun_csc: 5419,   // CS Chebba
  wl_tun_jsk: 2950,   // JS Kairouan (.jpg)
  wl_tun_sg: 2949,    // Stade Gabèsien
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
    .replace(/\b(fc|sc|ac|cf|afc)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatSoccerWikiTunisiaPlayerName(
  entry: SoccerWikiTunisiaPlayerEntry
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
      clubByNameMap.set(normClubKey(club.Name), club);
    }
  }
}

export function isTunisiaClub(club: Club): boolean {
  if (club.id?.startsWith('wl_tun_')) return true;
  if (club.worldLeagueId === 'tun_ligue1') return true;
  const country = normKey(club.country || '');
  return country === 'tunisia';
}

export function resolveTunisiaClubLogoByIdOrName(
  clubId: string,
  clubName?: string
): string | null {
  ensureClubIndex();
  const mappedId = TUNISIA_CLUB_ID_TO_SOCCERWIKI_ID[clubId];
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

export function resolveTunisiaClubLogo(club: Club): string | null {
  return resolveTunisiaClubLogoByIdOrName(club.id, club.name);
}

export function pickTunisiaPlayersWithPhotos(
  count: number,
  seed: number,
  usedIds: Set<number>
): PickedSoccerWikiPlayer[] {
  const pool = (pack.PlayerData || []).filter((p) => p.ID && !usedIds.has(p.ID));
  const withPhoto = pool.filter((p) => Boolean(p.ImageURL && p.ImageURL.trim().length > 0));
  const withoutPhoto = pool.filter((p) => !p.ImageURL || p.ImageURL.trim().length === 0);

  const pickFrom = (
    arr: SoccerWikiTunisiaPlayerEntry[],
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
        name: formatSoccerWikiTunisiaPlayerName(entry),
      });
    }
    return picked;
  };

  const first = pickFrom(withPhoto, Math.min(count, withPhoto.length));
  if (first.length >= count) return first;
  return [...first, ...pickFrom(withoutPhoto, count - first.length)];
}

export function resolveTunisiaPlayerMedia(player: Player): ResolvedPlayerMedia | null {
  const match = (pack.PlayerData || []).find((p) => {
    const full = normKey(formatSoccerWikiTunisiaPlayerName(p));
    return full === normKey(player.name);
  });
  if (!match) return null;
  return {
    soccerWikiId: match.ID,
  };
}

export function applySoccerWikiTunisiaPackToSave(save: GameSave): {
  updatedSave: GameSave;
  updatedClubs: number;
} {
  let updatedClubs = 0;
  const clubs = save.clubs.map((club) => {
    if (!isTunisiaClub(club)) return club;
    const swId = TUNISIA_CLUB_ID_TO_SOCCERWIKI_ID[club.id];
    const logo = resolveTunisiaClubLogo(club);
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
