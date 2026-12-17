import type { DetailedRole } from '../types/game';
import { pickMozambiquePlayersWithPhotos } from '../utils/soccerWikiMozambiqueEngine';

export type MozambiqueCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface MozambiqueCopaExtraClubData {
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
  players: MozambiqueCopaExtraPlayerTuple[];
}

function makeMozambiqueExtraSquad(
  clubId: string,
  baseOvr: number
): MozambiqueCopaExtraPlayerTuple[] {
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
  const picked = pickMozambiquePlayersWithPhotos(roles.length, seed, usedIds);
  return roles.map(([role, delta, shirt], idx) => {
    const p = picked[idx];
    const age = 19 + ((seed + idx * 3) % 14);
    const name = p?.name || `Jogador ${clubId.toUpperCase()} ${idx + 1}`;
    return [name, role, Math.max(54, Math.min(71, baseOvr + delta)), age, shirt, 'Moçambique'];
  });
}

/**
 * 2 clubes convidados exclusivos da Taça de Moçambique,
 * somando 14 (Moçambola) + 2 = 16 clubes.
 */
export const MOZAMBIQUE_COPA_EXTRA_2026: MozambiqueCopaExtraClubData[] = [
  {
    id: 'wl_moz_muc',
    name: 'Muchenga Futebol Clube',
    shortName: 'Muchenga FC',
    initials: 'MUC',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#facc15',
    stadiumName: 'Estádio do Chiveve (Beira)',
    capacity: 5000,
    managerName: 'Manuel Macamo',
    players: makeMozambiqueExtraSquad('wl_moz_muc', 59),
  },
  {
    id: 'wl_moz_tex',
    name: 'GD Têxtil do Púnguè',
    shortName: 'Têxtil Púnguè',
    initials: 'TEX',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Campo do Têxtil do Púnguè (Beira)',
    capacity: 6000,
    managerName: 'João Chissano',
    players: makeMozambiqueExtraSquad('wl_moz_tex', 60),
  },
];
