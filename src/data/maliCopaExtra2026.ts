import type { DetailedRole } from '../types/game';
import { pickMaliPlayersWithPhotos } from '../utils/soccerWikiMaliEngine';

export type MaliCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface MaliCopaExtraClubData {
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
  players: MaliCopaExtraPlayerTuple[];
}

function makeMaliExtraSquad(
  clubId: string,
  baseOvr: number
): MaliCopaExtraPlayerTuple[] {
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
  const picked = pickMaliPlayersWithPhotos(roles.length, seed, usedIds);
  return roles.map(([role, delta, shirt], idx) => {
    const p = picked[idx];
    const age = 19 + ((seed + idx * 3) % 14);
    const name = p?.name || `Jogador ${clubId.toUpperCase()} ${idx + 1}`;
    return [name, role, Math.max(54, Math.min(71, baseOvr + delta)), age, shirt, 'Mali'];
  });
}

/**
 * 2 clubes convidados exclusivos da Copa do Mali,
 * somando 14 (Malian Première Division) + 2 = 16 clubes.
 */
export const MALI_COPA_EXTRA_2026: MaliCopaExtraClubData[] = [
  {
    id: 'wl_mli_uni',
    name: 'Universel FC',
    shortName: 'Universel FC',
    initials: 'UNI',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Modibo Keïta (Bamako)',
    capacity: 35000,
    managerName: 'Mamadou Coulibaly',
    players: makeMaliExtraSquad('wl_mli_uni', 59),
  },
  {
    id: 'wl_mli_yee',
    name: 'Yeelen Olympique',
    shortName: 'Yeelen Olympique',
    initials: 'YEE',
    reputation: 2,
    primaryColor: '#eab308',
    secondaryColor: '#111111',
    stadiumName: 'Stade Mamadou Konaté (Bamako)',
    capacity: 15000,
    managerName: 'Fousseyni Diawara',
    players: makeMaliExtraSquad('wl_mli_yee', 60),
  },
];
