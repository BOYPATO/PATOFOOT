import type { DetailedRole } from '../types/game';
import { pickQatarPlayersWithPhotos } from '../utils/soccerWikiQatarEngine';

export type QatarCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface QatarCopaExtraClubData {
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
  players: QatarCopaExtraPlayerTuple[];
}

function makeQatarExtraSquad(clubId: string, baseOvr: number): QatarCopaExtraPlayerTuple[] {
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
  const picked = pickQatarPlayersWithPhotos(roles.length, seed, usedIds);
  return roles.map(([role, delta, shirt], idx) => {
    const p = picked[idx];
    const age = 19 + ((seed + idx * 3) % 14);
    const name = p?.name || `Jogador ${clubId.toUpperCase()} ${idx + 1}`;
    return [name, role, Math.max(54, Math.min(72, baseOvr + delta)), age, shirt, 'Catar'];
  });
}

/**
 * 4 clubes convidados exclusivos da Copa do Catar (Emir Cup),
 * somando 12 (Qatar Stars League) + 4 = 16 clubes conforme especificação do usuário.
 */
export const QATAR_COPA_EXTRA_2026: QatarCopaExtraClubData[] = [
  {
    id: 'wl_qat_akh',
    name: 'Al-Kharaitiyat SC',
    shortName: 'Al-Kharaitiyat',
    initials: 'AKH',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Al-Khor Stadium',
    capacity: 12000,
    managerName: 'Mirghany Al-Zein',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/1693.png',
    players: makeQatarExtraSquad('wl_qat_akh', 63),
  },
  {
    id: 'wl_qat_kho',
    name: 'Al-Khor SC',
    shortName: 'Al-Khor',
    initials: 'KHO',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    stadiumName: 'Al-Khawr Stadium',
    capacity: 12000,
    managerName: 'Talal Al-Bloushi',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/1408.png',
    players: makeQatarExtraSquad('wl_qat_kho', 64),
  },
  {
    id: 'wl_qat_mrk',
    name: 'Al-Markhiya SC',
    shortName: 'Al-Markhiya',
    initials: 'MRK',
    reputation: 2,
    primaryColor: '#7f1d1d',
    secondaryColor: '#ffffff',
    stadiumName: 'Al Markhiya Stadium',
    capacity: 6000,
    managerName: 'Younes Ali',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/4853.png',
    players: makeQatarExtraSquad('wl_qat_mrk', 63),
  },
  {
    id: 'wl_qat_msm',
    name: 'Al-Mesaimeer SC',
    shortName: 'Al-Mesaimeer',
    initials: 'MSM',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Doha Sports Stadium',
    capacity: 5000,
    managerName: 'Wesam Rizik',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/3418.png',
    players: makeQatarExtraSquad('wl_qat_msm', 62),
  },
];
