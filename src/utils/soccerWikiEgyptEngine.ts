import soccerWikiEgyptRaw from '../data/soccerWikiEgypt.json';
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

export const CURRENT_SOCCERWIKI_EGYPT_VERSION = 1;

interface SoccerWikiEgyptPlayerEntry {
  ID: number;
  Forename: string;
  Surname: string;
  ImageURL?: string;
}

interface SoccerWikiEgyptPack {
  PlayerData: SoccerWikiEgyptPlayerEntry[];
  ClubData: SoccerWikiClubEntry[];
  LeagueData: SoccerWikiCompEntry[];
  CupData: SoccerWikiCompEntry[];
  StadiumData?: SoccerWikiStadiumEntry[];
  ManagerData: SoccerWikiManagerEntry[];
  InternationalData: SoccerWikiInternationalEntry[];
}

const pack = soccerWikiEgyptRaw as unknown as SoccerWikiEgyptPack;

export const SOCCERWIKI_EGYPT_SUMMARY = {
  playersCount: pack.PlayerData?.length || 0,
  clubsCount: pack.ClubData?.length || 0,
  leaguesCount: pack.LeagueData?.length || 0,
  cupsCount: pack.CupData?.length || 0,
  stadiumsCount: pack.StadiumData?.length || 0,
  managersCount: pack.ManagerData?.length || 0,
};

export const SOCCERWIKI_EGYPT_COMPETITION_LOGOS: Record<string, string> = {
  egy_premier: 'https://cdn.soccerwiki.org/images/logos/leagues/104.png',
  wl_cup_egy: 'https://cdn.soccerwiki.org/images/logos/cups/76.jpg',
};

export const SOCCERWIKI_EGYPT_NT_LOGO =
  'https://cdn.soccerwiki.org/images/international/EGY.png';

/**
 * Mapeamento oficial dos clubes do Egito (Egyptian Premier League & Copa do Egito)
 * para seus IDs oficiais no pacote SoccerWiki Egito.
 */
export const EGYPT_CLUB_ID_TO_SOCCERWIKI_ID: Record<string, number> = {
  // Egyptian Premier League (20)
  wl_egy_ahl: 522,  // Al Ahly
  wl_egy_zam: 521,  // Zamalek SC
  wl_egy_pyr: 3400, // Pyramids FC
  wl_egy_mas: 1387, // Al Masry
  wl_egy_fut: 5778, // Modern Sport Club
  wl_egy_cer: 5559, // Cleopatra FC (Ceramica Cleopatra)
  wl_egy_enp: 1386, // ENPPI SC
  wl_egy_zec: 5497, // ZED FC
  wl_egy_iti: 1231, // Al Ittihad Alexandria
  wl_egy_smo: 1949, // Smouha SC
  wl_egy_nbk: 5560, // National Bank of Egypt SC
  wl_egy_tal: 2235, // Tala'ea El Gaish SC
  wl_egy_gou: 1816, // El Gouna
  wl_egy_mah: 1012, // Ghazl Al Mahalla
  wl_egy_pet: 1385, // Petrojet
  wl_egy_mok: 1623, // Al Mokawloon Al Arab
  wl_egy_asy: 7091, // Asyut Petroleum SC
  wl_egy_wad: 1863, // Wadi Degla
  // Extras da Copa do Egito com ID no SoccerWiki
  wl_egy_ism: 1009, // Ismaily SC
  wl_egy_phc: 5811, // Pharco FC
  wl_egy_har: 1388, // Haras El Hodoud
  wl_egy_nas: 3401, // Al Nasr FC
  wl_egy_bmh: 6129, // Baladiyat El Mahalla
  wl_egy_dak: 2285, // El Dakhleya
  wl_egy_ent: 2286, // El Entag El Harby
  wl_egy_kah: 7040, // Kahraba Ismailia SC (Ismailia Electricity)
  wl_egy_tel: 1389, // Itesalat (Telecom Egypt)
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
    .replace(/\b(sc|fc|club|sporting)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatSoccerWikiEgyptPlayerName(entry: SoccerWikiEgyptPlayerEntry): string {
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

export function isEgyptClub(club: Club): boolean {
  if (club.id?.startsWith('wl_egy_')) return true;
  if (club.worldLeagueId === 'egy_premier') return true;
  const country = normKey(club.country || '');
  return country === 'egito' || country === 'egypt';
}

export function resolveEgyptClubLogo(club: Club): string | null {
  ensureClubIndex();
  const mappedId = EGYPT_CLUB_ID_TO_SOCCERWIKI_ID[club.id];
  if (mappedId && clubByIdMap?.has(mappedId)) {
    return clubByIdMap.get(mappedId)?.ImageURL || null;
  }
  const byName =
    clubByNameMap?.get(normKey(club.name)) || clubByNameMap?.get(normClubKey(club.name));
  return byName?.ImageURL || null;
}

export function pickEgyptPlayersWithPhotos(
  count: number,
  seed: number,
  usedIds: Set<number>
): PickedSoccerWikiPlayer[] {
  const pool = (pack.PlayerData || []).filter((p) => p.ID && !usedIds.has(p.ID));
  const withPhoto = pool.filter((p) => Boolean(p.ImageURL && p.ImageURL.trim().length > 0));
  const withoutPhoto = pool.filter((p) => !p.ImageURL || p.ImageURL.trim().length === 0);

  const pickFrom = (arr: SoccerWikiEgyptPlayerEntry[], need: number): PickedSoccerWikiPlayer[] => {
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
        name: formatSoccerWikiEgyptPlayerName(entry),
      });
    }
    return picked;
  };

  const first = pickFrom(withPhoto, Math.min(count, withPhoto.length));
  if (first.length >= count) return first;
  return [...first, ...pickFrom(withoutPhoto, count - first.length)];
}

export function resolveEgyptPlayerMedia(player: Player): ResolvedPlayerMedia | null {
  const match = (pack.PlayerData || []).find((p) => {
    const full = normKey(formatSoccerWikiEgyptPlayerName(p));
    return full === normKey(player.name);
  });
  if (!match) return null;
  return {
    soccerWikiId: match.ID,
  };
}

export function applySoccerWikiEgyptPackToSave(save: GameSave): {
  updatedSave: GameSave;
  updatedClubs: number;
} {
  let updatedClubs = 0;
  const clubs = save.clubs.map((club) => {
    if (!isEgyptClub(club)) return club;
    const swId = EGYPT_CLUB_ID_TO_SOCCERWIKI_ID[club.id];
    const logo = resolveEgyptClubLogo(club);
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
