import type { DetailedRole } from '../types/game';
import { pickCameroonPlayersWithPhotos } from '../utils/soccerWikiCameroonEngine';

export type CameroonCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface CameroonCopaExtraClubData {
  id: string;
  name: string;
  shortName: string;
  initials: string;
  reputation: number;
  primaryColor: string;
  secondaryColor: string;
  stadiumName: string;
  capacity: number;
  managerName: string;
  logoUrl?: string;
  players: CameroonCopaExtraPlayerTuple[];
}

function makeCameroonExtraSquad(
  clubId: string,
  baseOvr: number
): CameroonCopaExtraPlayerTuple[] {
  const roles: Array<[DetailedRole, number, number]> = [
    ['GOL', 0, 1], ['GOL', -3, 21], ['GOL', -5, 31],
    ['ZAG', 1, 4], ['ZAG', 0, 5], ['ZAG', -1, 6], ['ZAG', -2, 15],
    ['LAT', 0, 2], ['LAT', 0, 3], ['LAT', -2, 14], ['LAT', -3, 22],
    ['VOL', 1, 8], ['VOL', 0, 16], ['VOL', -2, 20],
    ['MEI', 1, 10], ['MEI', 0, 18], ['MEI', -1, 24], ['MEI', -2, 27],
    ['ATA', 1, 9], ['ATA', 0, 7], ['ATA', 0, 11], ['ATA', -1, 17], ['ATA', -2, 19],
  ];
  const usedIds = new Set<number>();
  const seed = clubId.split('').reduce((acc, ch, i) => acc + ch.charCodeAt(0) * (i + 7), 0);
  const picked = pickCameroonPlayersWithPhotos(roles.length, seed, usedIds);
  return roles.map(([role, delta, shirt], idx) => {
    const p = picked[idx];
    const age = 19 + ((seed + idx * 3) % 14);
    const name = p?.name || `Jogador ${clubId.toUpperCase()} ${idx + 1}`;
    return [name, role, Math.max(54, Math.min(71, baseOvr + delta)), age, shirt, 'Camarões'];
  });
}

/**
 * 2 clubes convidados exclusivos da Copa dos Camarões,
 * somando 14 (MTN Elite One) + 2 = 16 clubes.
 */
export const CAMEROON_COPA_EXTRA_2026: CameroonCopaExtraClubData[] = [
  {
    id: 'wl_cmr_kum',
    name: 'Kumba City',
    shortName: 'Kumba City',
    initials: 'KUM',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    stadiumName: 'Kumba Municipal Stadium (Kumba)',
    capacity: 8000,
    managerName: 'George Elokobi',
    players: makeCameroonExtraSquad('wl_cmr_kum', 59),
  },
  {
    id: 'wl_cmr_ast',
    name: 'Les Astres FC de Douala',
    shortName: 'Les Astres',
    initials: 'AST',
    reputation: 3,
    primaryColor: '#15803d',
    secondaryColor: '#facc15',
    stadiumName: 'Stade de la Réunification (Douala)',
    capacity: 30000,
    managerName: 'Emmanuel Ndoumbe',
    players: makeCameroonExtraSquad('wl_cmr_ast', 61),
  },
];
