import soccerWikiIndiaRaw from '../data/soccerWikiIndia.json';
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

export const CURRENT_SOCCERWIKI_INDIA_VERSION = 1;

interface SoccerWikiIndiaPlayerEntry {
  ID: number;
  Forename: string;
  Surname: string;
  ImageURL?: string;
}

interface SoccerWikiIndiaPack {
  PlayerData: SoccerWikiIndiaPlayerEntry[];
  ClubData: SoccerWikiClubEntry[];
  LeagueData: SoccerWikiCompEntry[];
  CupData: SoccerWikiCompEntry[];
  StadiumData?: SoccerWikiStadiumEntry[];
  ManagerData: SoccerWikiManagerEntry[];
  InternationalData: SoccerWikiInternationalEntry[];
}

const pack = soccerWikiIndiaRaw as unknown as SoccerWikiIndiaPack;

export const SOCCERWIKI_INDIA_SUMMARY = {
  playersCount: pack.PlayerData?.length || 0,
  clubsCount: pack.ClubData?.length || 0,
  leaguesCount: pack.LeagueData?.length || 0,
  cupsCount: pack.CupData?.length || 0,
  stadiumsCount: pack.StadiumData?.length || 0,
  managersCount: pack.ManagerData?.length || 0,
};

export const SOCCERWIKI_INDIA_COMPETITION_LOGOS: Record<string, string> = {
  ind_isl: 'https://cdn.soccerwiki.org/images/logos/leagues/345.png',
  wl_cup_ind: 'https://cdn.soccerwiki.org/images/logos/cups/212.png',
};

/**
 * Mapeamento oficial dos clubes da Índia (Indian Super League & Indian Super Cup)
 * para seus IDs oficiais no pacote SoccerWiki Índia.
 */
export const INDIA_CLUB_ID_TO_SOCCERWIKI_ID: Record<string, number> = {
  // Indian Super League (13)
  wl_ind_mbs: 3270, // Mohun Bagan SG
  wl_ind_ebf: 1403, // East Bengal FC
  wl_ind_mcf: 3311, // Mumbai City FC
  wl_ind_fcg: 3312, // FC Goa
  wl_ind_bfc: 2683, // Bengaluru FC
  wl_ind_kbf: 3310, // Kerala Blasters FC
  wl_ind_ofc: 3309, // Odisha FC
  wl_ind_cfc: 3313, // Chennaiyin FC
  wl_ind_neu: 3306, // NorthEast United FC
  wl_ind_pun: 4998, // Punjab FC
  wl_ind_scd: 5428, // Sporting Delhi
  wl_ind_chb: 1558, // Churchill Brothers
  wl_ind_ink: 6166, // Inter Kashi
  // Copa da Índia (convidados com ID no SoccerWiki)
  wl_ind_chn: 6923, // Chanmari FC
  wl_ind_dem: 1354, // Dempo SC
  wl_ind_gok: 4999, // Gokulam Kerala
  wl_ind_msc: 2640, // Mohammedan SC
  wl_ind_raj: 5797, // Rajasthan United
  wl_ind_rka: 5690, // Real Kashmir FC
  wl_ind_shl: 2341, // Shillong Lajong
  wl_ind_sre: 5692, // Sreenidi Deccan FC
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
    .replace(/\b(sc|fc|club|united|sporting)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatSoccerWikiIndiaPlayerName(entry: SoccerWikiIndiaPlayerEntry): string {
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

export function isIndiaClub(club: Club): boolean {
  if (club.id?.startsWith('wl_ind_')) return true;
  if (club.worldLeagueId === 'ind_isl') return true;
  const country = normKey(club.country || '');
  return country === 'india';
}

export function resolveIndiaClubLogo(club: Club): string | null {
  ensureClubIndex();
  const mappedId = INDIA_CLUB_ID_TO_SOCCERWIKI_ID[club.id];
  if (mappedId && clubByIdMap?.has(mappedId)) {
    return clubByIdMap.get(mappedId)?.ImageURL || null;
  }
  const byName = clubByNameMap?.get(normKey(club.name)) || clubByNameMap?.get(normClubKey(club.name));
  return byName?.ImageURL || null;
}

export function pickIndiaPlayersWithPhotos(
  count: number,
  seed: number,
  usedIds: Set<number>
): PickedSoccerWikiPlayer[] {
  const pool = (pack.PlayerData || []).filter((p) => p.ID && !usedIds.has(p.ID));
  const withPhoto = pool.filter((p) => Boolean(p.ImageURL && p.ImageURL.trim().length > 0));
  const withoutPhoto = pool.filter((p) => !p.ImageURL || p.ImageURL.trim().length === 0);

  const pickFrom = (arr: SoccerWikiIndiaPlayerEntry[], need: number): PickedSoccerWikiPlayer[] => {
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
        name: formatSoccerWikiIndiaPlayerName(entry),
      });
    }
    return picked;
  };

  const first = pickFrom(withPhoto, Math.min(count, withPhoto.length));
  if (first.length >= count) return first;
  return [...first, ...pickFrom(withoutPhoto, count - first.length)];
}

export function resolveIndiaPlayerMedia(player: Player): ResolvedPlayerMedia | null {
  const match = (pack.PlayerData || []).find((p) => {
    const full = normKey(formatSoccerWikiIndiaPlayerName(p));
    return full === normKey(player.name);
  });
  if (!match) return null;
  return {
    soccerWikiId: match.ID,
  };
}

export function applySoccerWikiIndiaPackToSave(save: GameSave): {
  updatedSave: GameSave;
  updatedClubs: number;
} {
  let updatedClubs = 0;
  const clubs = save.clubs.map((club) => {
    if (!isIndiaClub(club)) return club;
    const logo = resolveIndiaClubLogo(club);
    if (logo && club.logoUrl !== logo) {
      updatedClubs++;
      return { ...club, logoUrl: logo };
    }
    return club;
  });
  if (updatedClubs === 0) return { updatedSave: save, updatedClubs: 0 };
  return { updatedSave: { ...save, clubs }, updatedClubs };
}
