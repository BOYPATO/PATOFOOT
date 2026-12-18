import soccerWikiCameroonRaw from '../data/soccerWikiCameroon.json';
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

export const CURRENT_SOCCERWIKI_CAMEROON_VERSION = 1;

interface SoccerWikiCameroonPlayerEntry {
  ID: number;
  Forename: string;
  Surname: string;
  ImageURL?: string;
}

interface SoccerWikiCameroonPack {
  PlayerData: SoccerWikiCameroonPlayerEntry[];
  ClubData: SoccerWikiClubEntry[];
  LeagueData: SoccerWikiCompEntry[];
  CupData: SoccerWikiCompEntry[];
  StadiumData?: SoccerWikiStadiumEntry[];
  ManagerData: SoccerWikiManagerEntry[];
  InternationalData: SoccerWikiInternationalEntry[];
}

const pack = soccerWikiCameroonRaw as unknown as SoccerWikiCameroonPack;

export const SOCCERWIKI_CAMEROON_SUMMARY = {
  playersCount: pack.PlayerData?.length || 0,
  clubsCount: pack.ClubData?.length || 0,
  leaguesCount: pack.LeagueData?.length || 0,
  cupsCount: pack.CupData?.length || 0,
  stadiumsCount: pack.StadiumData?.length || 0,
  managersCount: pack.ManagerData?.length || 0,
};

export const SOCCERWIKI_CAMEROON_COMPETITION_LOGOS: Record<string, string> = {
  cmr_elite1: 'https://cdn.soccerwiki.org/images/logos/leagues/158_1352131111.jpg',
};

/**
 * Mapeamento oficial dos clubes dos Camarões (MTN Elite One & Copa dos Camarões)
 * para seus IDs oficiais no pacote SoccerWiki Camarões.
 * Apenas os clubes presentes simultaneamente na lista e no JSON possuem escudo.
 */
export const CAMEROON_CLUB_ID_TO_SOCCERWIKI_ID: Record<string, number> = {
  wl_cmr_cot: 1782, // Coton Sport FC de Garoua (Cotonsport)
  wl_cmr_can: 2722, // Canon Yaoundé
  wl_cmr_ape: 5942, // APEJES FC de Mfou (APEJES Academy)
  wl_cmr_vic: 6150, // Victoria United FC
  wl_cmr_pwd: 6151, // PWD Bamenda
  wl_cmr_dyn: 6152, // Dynamo Douala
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

export function formatSoccerWikiCameroonPlayerName(
  entry: SoccerWikiCameroonPlayerEntry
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
    }
  }
}

export function isCameroonClub(club: Club): boolean {
  if (club.id?.startsWith('wl_cmr_')) return true;
  if (club.worldLeagueId === 'cmr_elite1') return true;
  return normKey(club.country || '') === 'camaroes';
}

export function resolveCameroonClubLogoByIdOrName(
  clubId: string,
  clubName?: string
): string | null {
  ensureClubIndex();
  const mappedId = CAMEROON_CLUB_ID_TO_SOCCERWIKI_ID[clubId];
  if (mappedId && clubByIdMap?.has(mappedId)) {
    return clubByIdMap.get(mappedId)?.ImageURL || null;
  }
  if (clubId.startsWith('wl_cmr_')) {
    return null;
  }
  if (clubName) {
    const byName = clubByNameMap?.get(normKey(clubName));
    return byName?.ImageURL || null;
  }
  return null;
}

export function resolveCameroonClubLogo(club: Club): string | null {
  return resolveCameroonClubLogoByIdOrName(club.id, club.name);
}

export function pickCameroonPlayersWithPhotos(
  count: number,
  seed: number,
  usedIds: Set<number>
): PickedSoccerWikiPlayer[] {
  const pool = (pack.PlayerData || []).filter((p) => p.ID && !usedIds.has(p.ID));
  const withPhoto = pool.filter((p) => Boolean(p.ImageURL && p.ImageURL.trim().length > 0));
  const withoutPhoto = pool.filter((p) => !p.ImageURL || p.ImageURL.trim().length === 0);

  const pickFrom = (
    arr: SoccerWikiCameroonPlayerEntry[],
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
        name: formatSoccerWikiCameroonPlayerName(entry),
      });
    }
    return picked;
  };

  const first = pickFrom(withPhoto, Math.min(count, withPhoto.length));
  if (first.length >= count) return first;
  return [...first, ...pickFrom(withoutPhoto, count - first.length)];
}

export function resolveCameroonPlayerMedia(player: Player): ResolvedPlayerMedia | null {
  const match = (pack.PlayerData || []).find((p) => {
    const full = normKey(formatSoccerWikiCameroonPlayerName(p));
    return full === normKey(player.name);
  });
  if (!match) return null;
  return {
    soccerWikiId: match.ID,
  };
}

export function applySoccerWikiCameroonPackToSave(save: GameSave): {
  updatedSave: GameSave;
  updatedClubs: number;
} {
  let updatedClubs = 0;
  const clubs = save.clubs.map((club) => {
    if (!isCameroonClub(club)) return club;
    const swId = CAMEROON_CLUB_ID_TO_SOCCERWIKI_ID[club.id];
    const logo = resolveCameroonClubLogo(club);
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
