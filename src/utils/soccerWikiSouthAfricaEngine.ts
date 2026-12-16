import soccerWikiSouthAfricaRaw from '../data/soccerWikiSouthAfrica.json';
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

export const CURRENT_SOCCERWIKI_SOUTH_AFRICA_VERSION = 1;

interface SoccerWikiSouthAfricaPlayerEntry {
  ID: number;
  Forename: string;
  Surname: string;
  ImageURL?: string;
}

interface SoccerWikiSouthAfricaPack {
  PlayerData: SoccerWikiSouthAfricaPlayerEntry[];
  ClubData: SoccerWikiClubEntry[];
  LeagueData: SoccerWikiCompEntry[];
  CupData: SoccerWikiCompEntry[];
  StadiumData?: SoccerWikiStadiumEntry[];
  ManagerData: SoccerWikiManagerEntry[];
  InternationalData: SoccerWikiInternationalEntry[];
}

const pack = soccerWikiSouthAfricaRaw as unknown as SoccerWikiSouthAfricaPack;

export const SOCCERWIKI_SOUTH_AFRICA_SUMMARY = {
  playersCount: pack.PlayerData?.length || 0,
  clubsCount: pack.ClubData?.length || 0,
  leaguesCount: pack.LeagueData?.length || 0,
  cupsCount: pack.CupData?.length || 0,
  stadiumsCount: pack.StadiumData?.length || 0,
  managersCount: pack.ManagerData?.length || 0,
};

export const SOCCERWIKI_SOUTH_AFRICA_COMPETITION_LOGOS: Record<string, string> = {
  rsa_psl: 'https://cdn.soccerwiki.org/images/logos/leagues/88.png',
  wl_cup_rsa: 'https://cdn.soccerwiki.org/images/logos/cups/151.jpg',
};

export const SOCCERWIKI_SOUTH_AFRICA_NT_LOGO =
  'https://cdn.soccerwiki.org/images/international/RSA.png';

/**
 * Mapeamento oficial dos clubes da África do Sul (Premier Soccer League & Nedbank Cup)
 * para seus IDs oficiais no pacote SoccerWiki África do Sul.
 */
export const SOUTH_AFRICA_CLUB_ID_TO_SOCCERWIKI_ID: Record<string, number> = {
  // Premier Soccer League (16 clubes - 15 com ID oficial no SoccerWiki)
  wl_rsa_ama: 998,   // AmaZulu
  wl_rsa_chi: 2171,  // Chippa United (.jpg)
  wl_rsa_dur: 6845,  // Durban City
  wl_rsa_kch: 547,   // Kaizer Chiefs
  wl_rsa_kru: 6710,  // Kruger United
  wl_rsa_lga: 1003,  // Lamontville Golden Arrows
  wl_rsa_sun: 549,   // Mamelodi Sundowns
  wl_rsa_mar: 5600,  // Marumo Gallants
  wl_rsa_orl: 548,   // Orlando Pirates
  wl_rsa_pol: 1417,  // Polokwane City
  wl_rsa_ric: 5940,  // Richards Bay FC
  wl_rsa_sek: 5818,  // Sekhukhune United
  wl_rsa_siw: 6847,  // Siwelele FC
  wl_rsa_ste: 1676,  // Stellenbosch FC
  wl_rsa_tsg: 5601,  // TS Galaxy
  // Extras da Nedbank Cup com ID oficial no SoccerWiki (6 clubes)
  wl_rsa_ctc: 4610,  // Cape Town City (.jpg)
  wl_rsa_mag: 4615,  // Magesi FC (.jpg)
  wl_rsa_orb: 6846,  // Orbit College
  wl_rsa_rnf: 6709,  // Real Native FC (antigo Casric Stars)
  wl_rsa_uni: 2170,  // University of Pretoria
  wl_rsa_upi: 6711,  // Upington City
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

export function formatSoccerWikiSouthAfricaPlayerName(
  entry: SoccerWikiSouthAfricaPlayerEntry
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

export function isSouthAfricaClub(club: Club): boolean {
  if (club.id?.startsWith('wl_rsa_')) return true;
  if (club.worldLeagueId === 'rsa_psl') return true;
  const country = normKey(club.country || '');
  return country === 'africa do sul' || country === 'south africa';
}

export function resolveSouthAfricaClubLogoByIdOrName(
  clubId: string,
  clubName?: string
): string | null {
  ensureClubIndex();
  const mappedId = SOUTH_AFRICA_CLUB_ID_TO_SOCCERWIKI_ID[clubId];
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

export function resolveSouthAfricaClubLogo(club: Club): string | null {
  return resolveSouthAfricaClubLogoByIdOrName(club.id, club.name);
}

export function pickSouthAfricaPlayersWithPhotos(
  count: number,
  seed: number,
  usedIds: Set<number>
): PickedSoccerWikiPlayer[] {
  const pool = (pack.PlayerData || []).filter((p) => p.ID && !usedIds.has(p.ID));
  const withPhoto = pool.filter((p) => Boolean(p.ImageURL && p.ImageURL.trim().length > 0));
  const withoutPhoto = pool.filter((p) => !p.ImageURL || p.ImageURL.trim().length === 0);

  const pickFrom = (
    arr: SoccerWikiSouthAfricaPlayerEntry[],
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
        name: formatSoccerWikiSouthAfricaPlayerName(entry),
      });
    }
    return picked;
  };

  const first = pickFrom(withPhoto, Math.min(count, withPhoto.length));
  if (first.length >= count) return first;
  return [...first, ...pickFrom(withoutPhoto, count - first.length)];
}

export function resolveSouthAfricaPlayerMedia(player: Player): ResolvedPlayerMedia | null {
  const match = (pack.PlayerData || []).find((p) => {
    const full = normKey(formatSoccerWikiSouthAfricaPlayerName(p));
    return full === normKey(player.name);
  });
  if (!match) return null;
  return {
    soccerWikiId: match.ID,
  };
}

export function applySoccerWikiSouthAfricaPackToSave(save: GameSave): {
  updatedSave: GameSave;
  updatedClubs: number;
} {
  let updatedClubs = 0;
  const clubs = save.clubs.map((club) => {
    if (!isSouthAfricaClub(club)) return club;
    const swId = SOUTH_AFRICA_CLUB_ID_TO_SOCCERWIKI_ID[club.id];
    const logo = resolveSouthAfricaClubLogo(club);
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
