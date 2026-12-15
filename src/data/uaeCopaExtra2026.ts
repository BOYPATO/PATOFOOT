import type { DetailedRole } from '../types/game';
import { pickUaePlayersWithPhotos } from '../utils/soccerWikiUaeEngine';

export type UaeCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface UaeCopaExtraClubData {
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
  players: UaeCopaExtraPlayerTuple[];
}

function makeUaeExtraSquad(clubId: string, baseOvr: number): UaeCopaExtraPlayerTuple[] {
  const roles: Array<[DetailedRole, number, number]> = [
    ['GOL', 0, 1], ['GOL', -3, 21], ['GOL', -5, 31],
    ['ZAG', 1, 4], ['ZAG', 0, 5], ['ZAG', -1, 6], ['ZAG', -2, 15],
    ['LAT', 0, 2], ['LAT', 0, 3], ['LAT', -2, 14], ['LAT', -3, 22],
    ['VOL', 1, 8], ['VOL', 0, 16], ['VOL', -2, 20],
    ['MEI', 1, 10], ['MEI', 0, 18], ['MEI', -1, 24], ['MEI', -2, 27],
    ['ATA', 1, 9], ['ATA', 0, 7], ['ATA', 0, 11], ['ATA', -1, 17], ['ATA', -2, 19],
  ];
  const usedIds = new Set<number>();
  const seed = clubId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const picked = pickUaePlayersWithPhotos(roles.length, seed, usedIds);
  return roles.map(([role, delta, shirt], idx) => {
    const p = picked[idx];
    const age = 19 + ((seed + idx * 3) % 14);
    const name = p?.name || `Jogador ${clubId.toUpperCase()} ${idx + 1}`;
    return [name, role, Math.max(54, Math.min(72, baseOvr + delta)), age, shirt, 'Emirados Árabes Unidos'];
  });
}

/**
 * 2 clubes convidados exclusivos da Copa dos Emirados Árabes Unidos (President's Cup),
 * somando 14 (UAE Pro League) + 2 = 16 clubes conforme especificação do usuário.
 */
export const UAE_COPA_EXTRA_2026: UaeCopaExtraClubData[] = [
  {
    id: 'wl_uae_dci',
    name: 'Dubai City FC',
    shortName: 'Dubai City',
    initials: 'DCI',
    reputation: 2,
    primaryColor: '#0f172a',
    secondaryColor: '#f59e0b',
    stadiumName: 'Kings School Al Barsha',
    capacity: 3000,
    managerName: 'Hassan Al-Abdooli',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/6874.png',
    players: makeUaeExtraSquad('wl_uae_dci', 63),
  },
  {
    id: 'wl_uae_emi',
    name: 'Emirates Club',
    shortName: 'Emirates Club',
    initials: 'EMI',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Emirates Club Stadium',
    capacity: 4830,
    managerName: 'Abdullah Mesafer',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/1247.png',
    players: makeUaeExtraSquad('wl_uae_emi', 64),
  },
];
