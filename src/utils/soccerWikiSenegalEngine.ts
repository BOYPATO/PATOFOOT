import soccerWikiSenegalRaw from '../data/soccerWikiSenegal.json';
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

export const CURRENT_SOCCERWIKI_SENEGAL_VERSION = 1;

interface SoccerWikiSenegalPlayerEntry {
  ID: number;
  Forename: string;
  Surname: string;
  ImageURL?: string;
}

interface SoccerWikiSenegalPack {
  PlayerData: SoccerWikiSenegalPlayerEntry[];
  ClubData: SoccerWikiClubEntry[];
  LeagueData: SoccerWikiCompEntry[];
  CupData: SoccerWikiCompEntry[];
  StadiumData?: SoccerWikiStadiumEntry[];
  ManagerData: SoccerWikiManagerEntry[];
  InternationalData: SoccerWikiInternationalEntry[];
}

const pack = soccerWikiSenegalRaw as unknown as SoccerWikiSenegalPack;

export const SOCCERWIKI_SENEGAL_SUMMARY = {
  playersCount: pack.PlayerData?.length || 0,
  clubsCount: pack.ClubData?.length || 0,
  leaguesCount: pack.LeagueData?.length || 0,
  cupsCount: pack.CupData?.length || 0,
  stadiumsCount: pack.StadiumData?.length || 0,
  managersCount: pack.ManagerData?.length || 0,
};

export const SOCCERWIKI_SENEGAL_COMPETITION_LOGOS: Record<string, string> = {
  sen_ligue1: 'https://cdn.soccerwiki.org/images/logos/leagues/293_1346596260.jpg',
};

/**
 * Mapeamento oficial dos clubes do Senegal (Ligue 1 & Copa do Senegal)
 * para seus IDs oficiais no pacote SoccerWiki Senegal.
 * Apenas os 5 clubes presentes simultaneamente na lista e no JSON possuem escudo.
 */
export const SENEGAL_CLUB_ID_TO_SOCCERWIKI_ID: Record<string, number> = {
  wl_sen_jar: 3696, // ASC Jaraaf (ASC Diaraf)
  wl_sen_dia: 3857, // Diambars FC
  wl_sen_ngb: 4051, // NGB-ASC Niarry Tally (ASC Niarry Tally)
  wl_sen_gen: 6118, // Génération Foot
  wl_sen_aje: 6995, // AJEL de Rufisque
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

export function formatSoccerWikiSenegalPlayerName(
  entry: SoccerWikiSenegalPlayerEntry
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

export function isSenegalClub(club: Club): boolean {
  if (club.id?.startsWith('wl_sen_')) return true;
  if (club.worldLeagueId === 'sen_ligue1') return true;
  return normKey(club.country || '') === 'senegal';
}

export function resolveSenegalClubLogoByIdOrName(
  clubId: string,
  clubName?: string
): string | null {
  ensureClubIndex();
  const mappedId = SENEGAL_CLUB_ID_TO_SOCCERWIKI_ID[clubId];
  if (mappedId && clubByIdMap?.has(mappedId)) {
    return clubByIdMap.get(mappedId)?.ImageURL || null;
  }
  if (clubId.startsWith('wl_sen_')) {
    return null;
  }
  if (clubName) {
    const byName = clubByNameMap?.get(normKey(clubName));
    return byName?.ImageURL || null;
  }
  return null;
}

export function resolveSenegalClubLogo(club: Club): string | null {
  return resolveSenegalClubLogoByIdOrName(club.id, club.name);
}

export function pickSenegalPlayersWithPhotos(
  count: number,
  seed: number,
  usedIds: Set<number>
): PickedSoccerWikiPlayer[] {
  const pool = (pack.PlayerData || []).filter((p) => p.ID && !usedIds.has(p.ID));
  const withPhoto = pool.filter((p) => Boolean(p.ImageURL && p.ImageURL.trim().length > 0));
  const withoutPhoto = pool.filter((p) => !p.ImageURL || p.ImageURL.trim().length === 0);

  const usedNames = new Set<string>();

  const pickFrom = (
    arr: SoccerWikiSenegalPlayerEntry[],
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
      const formattedName = formatSoccerWikiSenegalPlayerName(entry);
      const nameKey = normKey(formattedName);
      if (usedNames.has(nameKey)) continue;
      usedIds.add(entry.ID);
      usedNames.add(nameKey);
      picked.push({
        soccerWikiId: entry.ID,
        name: formattedName,
      });
    }
    return picked;
  };

  const first = pickFrom(withPhoto, Math.min(count, withPhoto.length));
  if (first.length >= count) return first;
  return [...first, ...pickFrom(withoutPhoto, count - first.length)];
}

export function resolveSenegalPlayerMedia(player: Player): ResolvedPlayerMedia | null {
  const match = (pack.PlayerData || []).find((p) => {
    const full = normKey(formatSoccerWikiSenegalPlayerName(p));
    return full === normKey(player.name);
  });
  if (!match) return null;
  return {
    soccerWikiId: match.ID,
  };
}

export function applySoccerWikiSenegalPackToSave(save: GameSave): {
  updatedSave: GameSave;
  updatedClubs: number;
} {
  let updatedClubs = 0;
  const clubs = save.clubs.map((club) => {
    if (!isSenegalClub(club)) return club;
    const swId = SENEGAL_CLUB_ID_TO_SOCCERWIKI_ID[club.id];
    const logo = resolveSenegalClubLogo(club);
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
