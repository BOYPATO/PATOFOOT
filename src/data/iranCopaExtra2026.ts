import type { DetailedRole } from '../types/game';
import { pickIranPlayersWithPhotos } from '../utils/soccerWikiIranEngine';

export type IranCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface IranCopaExtraClubData {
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
  players: IranCopaExtraPlayerTuple[];
}

function makeIranExtraSquad(clubId: string, baseOvr: number): IranCopaExtraPlayerTuple[] {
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
  const picked = pickIranPlayersWithPhotos(roles.length, seed, usedIds);
  return roles.map(([role, delta, shirt], idx) => {
    const p = picked[idx];
    const age = 19 + ((seed + idx * 3) % 14);
    const name = p?.name || `Jogador ${clubId.toUpperCase()} ${idx + 1}`;
    return [name, role, Math.max(54, Math.min(72, baseOvr + delta)), age, shirt, 'Irã'];
  });
}

/**
 * 6 clubes convidados exclusivos da Copa do Irã (Hazfi Cup),
 * somando 18 (Iran Pro League) + 6 = 24 clubes conforme especificação do usuário.
 */
export const IRAN_COPA_EXTRA_2026: IranCopaExtraClubData[] = [
  {
    id: 'wl_irn_mes',
    name: 'Mes Rafsanjan FC',
    shortName: 'Mes Rafsanjan',
    initials: 'MES',
    reputation: 3,
    primaryColor: '#ea580c',
    secondaryColor: '#111827',
    stadiumName: 'Shohadaye Mes Stadium',
    capacity: 10000,
    managerName: 'Moharram Navidkia',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/1396.png',
    players: makeIranExtraSquad('wl_irn_mes', 65),
  },
  {
    id: 'wl_irn_nms',
    name: 'Naft Masjed Soleyman FC',
    shortName: 'Naft M. Soleyman',
    initials: 'NMS',
    reputation: 2,
    primaryColor: '#facc15',
    secondaryColor: '#111827',
    stadiumName: 'Behnam Mohammadi Stadium',
    capacity: 8000,
    managerName: 'Sirous Pourmousavi',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/3317.png',
    players: makeIranExtraSquad('wl_irn_nms', 63),
  },
  {
    id: 'wl_irn_nvg',
    name: 'Naft va Gaz Gachsaran',
    shortName: 'Naft Gachsaran',
    initials: 'NVG',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#facc15',
    stadiumName: 'Shohadaye Naft Gachsaran',
    capacity: 7500,
    managerName: 'Abdollah Veisi',
    players: makeIranExtraSquad('wl_irn_nvg', 62),
  },
  {
    id: 'wl_irn_nzm',
    name: 'Nirooye Zamini FC',
    shortName: 'Nirooye Zamini',
    initials: 'NZM',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Ghadir Tehran Stadium',
    capacity: 6000,
    managerName: 'Farshad Karimi',
    players: makeIranExtraSquad('wl_irn_nzm', 61),
  },
  {
    id: 'wl_irn_pnb',
    name: 'Palayesh Naft Bandar Abbas',
    shortName: 'Palayesh Naft',
    initials: 'PNB',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Khalij Fars Stadium',
    capacity: 15000,
    managerName: 'Ebrahim Ashkesh',
    players: makeIranExtraSquad('wl_irn_pnb', 62),
  },
  {
    id: 'wl_irn_pjj',
    name: 'Pars Jonoubi Jam FC',
    shortName: 'Pars Jonoubi',
    initials: 'PJJ',
    reputation: 2,
    primaryColor: '#f59e0b',
    secondaryColor: '#1e3a8a',
    stadiumName: 'Takhti Stadium Jam',
    capacity: 15000,
    managerName: 'Mansour Ebrahimzadeh',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/4851.jpg',
    players: makeIranExtraSquad('wl_irn_pjj', 63),
  },
];
