import soccerWikiSudanRaw from '../data/soccerWikiSudan.json';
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

export const CURRENT_SOCCERWIKI_SUDAN_VERSION = 1;

interface SoccerWikiSudanPlayerEntry {
  ID: number;
  Forename: string;
  Surname: string;
  ImageURL?: string;
}

interface SoccerWikiSudanPack {
  PlayerData: SoccerWikiSudanPlayerEntry[];
  ClubData: SoccerWikiClubEntry[];
  LeagueData: SoccerWikiCompEntry[];
  CupData: SoccerWikiCompEntry[];
  StadiumData?: SoccerWikiStadiumEntry[];
  ManagerData: SoccerWikiManagerEntry[];
  InternationalData: SoccerWikiInternationalEntry[];
}

const pack = soccerWikiSudanRaw as unknown as SoccerWikiSudanPack;

export const SOCCERWIKI_SUDAN_SUMMARY = {
  playersCount: pack.PlayerData?.length || 0,
  clubsCount: pack.ClubData?.length || 0,
  leaguesCount: pack.LeagueData?.length || 0,
  cupsCount: pack.CupData?.length || 0,
  stadiumsCount: pack.StadiumData?.length || 0,
  managersCount: pack.ManagerData?.length || 0,
};

export const SOCCERWIKI_SUDAN_COMPETITION_LOGOS: Record<string, string> = {
  sud_premier: 'https://cdn.soccerwiki.org/images/logos/leagues/139_1342598412.jpg',
};

/**
 * Mapeamento oficial dos clubes do Sudão que possuem escudo no pacote SoccerWiki Sudão.
 * Apenas Al-Merreikh (ID 1362) e Al-Hilal Omdurman (ID 1402) correspondem exatamente
 * aos clubes participantes da Sudan Premier League; os demais 30 permanecem sem escudo (NONE).
 */
export const SUDAN_CLUB_ID_TO_SOCCERWIKI_ID: Record<string, number> = {
  wl_sud_mer: 1362, // Al-Merreikh
  wl_sud_hil: 1402, // Al-Hilal Omdurman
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

export function formatSoccerWikiSudanPlayerName(
  entry: SoccerWikiSudanPlayerEntry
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

export function isSudanClub(club: Club): boolean {
  if (club.id?.startsWith('wl_sud_')) return true;
  if (club.worldLeagueId === 'sud_premier') return true;
  return normKey(club.country || '') === 'sudao';
}

export function resolveSudanClubLogoByIdOrName(
  clubId: string,
  _clubName?: string
): string | null {
  ensureClubIndex();
  const mappedId = SUDAN_CLUB_ID_TO_SOCCERWIKI_ID[clubId];
  if (mappedId && clubByIdMap?.has(mappedId)) {
    return clubByIdMap.get(mappedId)?.ImageURL || null;
  }
  return null;
}

export function resolveSudanClubLogo(club: Club): string | null {
  return resolveSudanClubLogoByIdOrName(club.id, club.name);
}

export function pickSudanPlayersWithPhotos(
  count: number,
  seed: number,
  usedIds: Set<number>
): PickedSoccerWikiPlayer[] {
  const pool = (pack.PlayerData || []).filter((p) => p.ID && !usedIds.has(p.ID));
  const withPhoto = pool.filter((p) => Boolean(p.ImageURL && p.ImageURL.trim().length > 0));
  const withoutPhoto = pool.filter((p) => !p.ImageURL || p.ImageURL.trim().length === 0);

  const pickFrom = (
    arr: SoccerWikiSudanPlayerEntry[],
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
        name: formatSoccerWikiSudanPlayerName(entry),
      });
    }
    return picked;
  };

  const first = pickFrom(withPhoto, Math.min(count, withPhoto.length));
  if (first.length >= count) return first;
  return [...first, ...pickFrom(withoutPhoto, count - first.length)];
}

export function resolveSudanPlayerMedia(player: Player): ResolvedPlayerMedia | null {
  const match = (pack.PlayerData || []).find((p) => {
    const full = normKey(formatSoccerWikiSudanPlayerName(p));
    return full === normKey(player.name);
  });
  if (!match) return null;
  return {
    soccerWikiId: match.ID,
  };
}

export function applySoccerWikiSudanPackToSave(save: GameSave): {
  updatedSave: GameSave;
  updatedClubs: number;
} {
  let updatedClubs = 0;
  const clubs = save.clubs.map((club) => {
    if (!isSudanClub(club)) return club;
    const swId = SUDAN_CLUB_ID_TO_SOCCERWIKI_ID[club.id];
    const logo = resolveSudanClubLogo(club);
    const needsLogo = logo ? club.logoUrl !== logo : Boolean(club.logoUrl);
    const needsSwId = swId ? club.soccerWikiId !== swId : Boolean(club.soccerWikiId);
    if (needsLogo || needsSwId) {
      updatedClubs++;
      if (logo && swId) {
        return { ...club, logoUrl: logo, soccerWikiId: swId };
      }
      const cleaned: Club = { ...club };
      delete cleaned.logoUrl;
      delete cleaned.soccerWikiId;
      return cleaned;
    }
    return club;
  });
  if (updatedClubs === 0) return { updatedSave: save, updatedClubs: 0 };
  return { updatedSave: { ...save, clubs }, updatedClubs };
}
