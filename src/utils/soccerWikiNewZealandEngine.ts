import soccerWikiNewZealandRaw from '../data/soccerWikiNewZealand.json';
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

export const CURRENT_SOCCERWIKI_NEW_ZEALAND_VERSION = 1;

interface SoccerWikiNewZealandPlayerEntry {
  ID: number;
  Forename: string;
  Surname: string;
  ImageURL?: string;
}

interface SoccerWikiNewZealandPack {
  PlayerData: SoccerWikiNewZealandPlayerEntry[];
  ClubData: SoccerWikiClubEntry[];
  LeagueData: SoccerWikiCompEntry[];
  CupData: SoccerWikiCompEntry[];
  StadiumData?: SoccerWikiStadiumEntry[];
  ManagerData: SoccerWikiManagerEntry[];
  InternationalData: SoccerWikiInternationalEntry[];
}

const pack = soccerWikiNewZealandRaw as unknown as SoccerWikiNewZealandPack;

export const SOCCERWIKI_NEW_ZEALAND_SUMMARY = {
  playersCount: pack.PlayerData?.length || 0,
  clubsCount: pack.ClubData?.length || 0,
  leaguesCount: pack.LeagueData?.length || 0,
  cupsCount: pack.CupData?.length || 0,
  stadiumsCount: pack.StadiumData?.length || 0,
  managersCount: pack.ManagerData?.length || 0,
};

export const SOCCERWIKI_NEW_ZEALAND_COMPETITION_LOGOS: Record<string, string> = {
  nzl_national: 'https://cdn.soccerwiki.org/images/logos/leagues/178_1350920234.jpg',
  wl_cup_nzl: 'https://cdn.soccerwiki.org/images/logos/leagues/178_1350920234.jpg',
};

/**
 * Official mapping of New Zealand National League clubs present in the
 * attached SoccerWiki New Zealand pack (27 of 30 clubs).
 * Selwyn United, Norte (Northern AFC) and Wānaka are not in SoccerWiki ClubData.
 */
export const NEW_ZEALAND_CLUB_ID_TO_SOCCERWIKI_ID: Record<string, number> = {
  // Liga Norte
  wl_nzl_auc: 1886, // Auckland City
  wl_nzl_bir: 6170, // Birkenhead United
  wl_nzl_auu: 6019, // Auckland United
  wl_nzl_esu: 4682, // Eastern Suburbs AFC (Subúrbios do Leste)
  wl_nzl_wsp: 6163, // Western Springs AFC
  wl_nzl_ecb: 6529, // East Coast Bays AFC (Baías da Costa Leste)
  wl_nzl_bol: 6227, // Bay Olympic (Baía Olímpica)
  wl_nzl_tau: 6528, // Tauranga City AFC (Cidade de Tauranga)
  wl_nzl_fen: 6619, // Fencibles United
  wl_nzl_mel: 6228, // Melville United

  // Liga Central
  wl_nzl_wol: 5956, // Wellington Olympic (Jogos Olímpicos de Wellington)
  wl_nzl_ncr: 6175, // Napier City Rovers
  wl_nzl_mir: 6021, // Miramar Rangers
  wl_nzl_wsu: 6173, // Western Suburbs (Subúrbios Ocidentais)
  wl_nzl_wpr: 6174, // Wellington Phoenix Reserves
  wl_nzl_wak: 6020, // Waterside Karori (Beira-mar Karori)
  wl_nzl_pet: 6229, // Petone FC
  wl_nzl_ibu: 6531, // Island Bay United AFC
  wl_nzl_uhc: 6961, // Upper Hutt City (Cidade de Upper Hutt)
  wl_nzl_nwe: 6230, // North Wellington FC (Wellington Norte)

  // Liga Sul
  wl_nzl_cas: 6176, // Cashmere Technical
  wl_nzl_cos: 6564, // Coastal Spirit FC (Espírito Costeiro)
  wl_nzl_chr: 6022, // Christchurch United
  wl_nzl_fer: 6962, // Ferrymead Bays (Baías de Ferrymead)
  wl_nzl_nel: 6489, // Nelson Suburbs (Subúrbios de Nelson)
  wl_nzl_nom: 6565, // Nomads United (Nômades)
  wl_nzl_dcr: 6232, // Dunedin City Royals
};

/**
 * Overseas / A-League New Zealand internationals excluded from semi-pro
 * NZ domestic club generation to avoid duplicating global stars.
 */
const EXCLUDED_OVERSEAS_PLAYER_IDS = new Set<number>([
  23818, // Kosta Barbarouses
  33136, // Tommy Smith
  39821, // Chris Wood
  49881, // Michael Boxall
  65622, // Max Crocombe
  66989, // Storm Roux
  70091, // Ryan Thomas
  71292, // Bill Tuiloma
  73184, // Oliver Sail
  74216, // Alex Rufer
  83514, // James McGarry
  83515, // Logan Rogerson
  86189, // Tim Payne
  91064, // Deklan Wynne
  92491, // Nik Tzanev
  93156, // Sarpreet Singh
  93171, // Dane Ingham
  94322, // Max Mata
]);

function normKey(value: string): string {
  return (value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatSoccerWikiNewZealandPlayerName(
  entry: SoccerWikiNewZealandPlayerEntry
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

function ensureClubIndex() {
  if (clubByIdMap) return;
  clubByIdMap = new Map<number, SoccerWikiClubEntry>();
  for (const club of pack.ClubData || []) {
    clubByIdMap.set(club.ID, club);
  }
}

export function isNewZealandClub(club: Club): boolean {
  if (club.id?.startsWith('wl_nzl_')) return true;
  if (club.worldLeagueId === 'nzl_national') return true;
  return normKey(club.country || '') === 'nova zelandia';
}

export function resolveNewZealandClubLogoByIdOrName(
  clubId: string,
  _clubName?: string
): string | null {
  ensureClubIndex();
  const mappedId = NEW_ZEALAND_CLUB_ID_TO_SOCCERWIKI_ID[clubId];
  if (mappedId && clubByIdMap?.has(mappedId)) {
    return clubByIdMap.get(mappedId)?.ImageURL || null;
  }
  return null;
}

export function resolveNewZealandClubLogo(club: Club): string | null {
  return resolveNewZealandClubLogoByIdOrName(club.id, club.name);
}

export function pickNewZealandPlayersWithPhotos(
  count: number,
  seed: number,
  usedIds: Set<number>
): PickedSoccerWikiPlayer[] {
  const pool = (pack.PlayerData || []).filter(
    (p) => p.ID && !usedIds.has(p.ID) && !EXCLUDED_OVERSEAS_PLAYER_IDS.has(p.ID)
  );
  const withPhoto = pool.filter((p) => Boolean(p.ImageURL && p.ImageURL.trim().length > 0));
  const withoutPhoto = pool.filter((p) => !p.ImageURL || p.ImageURL.trim().length === 0);

  const pickFrom = (
    arr: SoccerWikiNewZealandPlayerEntry[],
    need: number
  ): PickedSoccerWikiPlayer[] => {
    const picked: PickedSoccerWikiPlayer[] = [];
    if (arr.length === 0 || need <= 0) return picked;
    const s = Math.abs(seed * 2654435761) % 2147483647;
    const step = Math.max(1, (s % 11) + 3);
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
        name: formatSoccerWikiNewZealandPlayerName(entry),
      });
    }
    return picked;
  };

  const first = pickFrom(withPhoto, Math.min(count, withPhoto.length));
  if (first.length >= count) return first;
  return [...first, ...pickFrom(withoutPhoto, count - first.length)];
}

export function resolveNewZealandPlayerMedia(player: Player): ResolvedPlayerMedia | null {
  const match = (pack.PlayerData || []).find((p) => {
    const full = normKey(formatSoccerWikiNewZealandPlayerName(p));
    return full === normKey(player.name);
  });
  if (!match) return null;
  return {
    soccerWikiId: match.ID,
  };
}

export function applySoccerWikiNewZealandPackToSave(save: GameSave): {
  updatedSave: GameSave;
  updatedClubs: number;
} {
  let updatedClubs = 0;
  const clubs = save.clubs.map((club) => {
    if (!club.id?.startsWith('wl_nzl_') && club.worldLeagueId !== 'nzl_national') return club;
    const swId = NEW_ZEALAND_CLUB_ID_TO_SOCCERWIKI_ID[club.id];
    const logo = resolveNewZealandClubLogo(club);
    const needsLogo = logo ? club.logoUrl !== logo : false;
    const needsSwId = swId ? club.soccerWikiId !== swId : false;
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
