import type { DetailedRole } from '../types/game';
import { pickSouthAfricaPlayersWithPhotos } from '../utils/soccerWikiSouthAfricaEngine';

export type SouthAfricaCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface SouthAfricaCopaExtraClubData {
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
  players: SouthAfricaCopaExtraPlayerTuple[];
}

function makeSouthAfricaExtraSquad(
  clubId: string,
  baseOvr: number
): SouthAfricaCopaExtraPlayerTuple[] {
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
  const picked = pickSouthAfricaPlayersWithPhotos(roles.length, seed, usedIds);
  return roles.map(([role, delta, shirt], idx) => {
    const p = picked[idx];
    const age = 19 + ((seed + idx * 3) % 14);
    const name = p?.name || `Jogador ${clubId.toUpperCase()} ${idx + 1}`;
    return [name, role, Math.max(54, Math.min(68, baseOvr + delta)), age, shirt, 'África do Sul'];
  });
}

/**
 * 16 clubes convidados / Motsepe Foundation Championship exclusivos da Nedbank Cup
 * (Copa da África do Sul), somando 16 (Premier Soccer League) + 16 = 32 clubes.
 */
export const SOUTH_AFRICA_COPA_EXTRA_2026: SouthAfricaCopaExtraClubData[] = [
  {
    id: 'wl_rsa_ctc',
    name: 'Cape Town City FC',
    shortName: 'Cape Town City',
    initials: 'CTC',
    reputation: 3,
    primaryColor: '#0284c7',
    secondaryColor: '#facc15',
    stadiumName: 'Cape Town Stadium',
    capacity: 55000,
    managerName: 'Muhsin Ertuğral',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/4610.jpg',
    players: makeSouthAfricaExtraSquad('wl_rsa_ctc', 66),
  },
  {
    id: 'wl_rsa_gom',
    name: 'Gomora United FC',
    shortName: 'Gomora United',
    initials: 'GOM',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#facc15',
    stadiumName: 'Alexandra Stadium',
    capacity: 8000,
    managerName: 'Ashley Makhanya',
    players: makeSouthAfricaExtraSquad('wl_rsa_gom', 59),
  },
  {
    id: 'wl_rsa_hig',
    name: 'Highbury FC',
    shortName: 'Highbury FC',
    initials: 'HIG',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Gelvandale Stadium',
    capacity: 10000,
    managerName: 'Daine Klate',
    players: makeSouthAfricaExtraSquad('wl_rsa_hig', 61),
  },
  {
    id: 'wl_rsa_hop',
    name: 'Hope FC',
    shortName: 'Hope FC',
    initials: 'HOP',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Solomon Mahlangu Stadium',
    capacity: 12000,
    managerName: 'Vusumuzi Vilakazi',
    players: makeSouthAfricaExtraSquad('wl_rsa_hop', 59),
  },
  {
    id: 'wl_rsa_hun',
    name: 'Hungry Lions FC',
    shortName: 'Hungry Lions',
    initials: 'HUN',
    reputation: 2,
    primaryColor: '#ea580c',
    secondaryColor: '#111111',
    stadiumName: 'Windyhoek Stadium',
    capacity: 8000,
    managerName: 'Henry Basie',
    players: makeSouthAfricaExtraSquad('wl_rsa_hun', 61),
  },
  {
    id: 'wl_rsa_lei',
    name: 'Leicesterford City FC',
    shortName: 'Leicesterford City',
    initials: 'LEI',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    stadiumName: 'Dobsonville Stadium',
    capacity: 24000,
    managerName: 'Dan Malesela',
    players: makeSouthAfricaExtraSquad('wl_rsa_lei', 60),
  },
  {
    id: 'wl_rsa_ler',
    name: 'Lerumo Lions FC',
    shortName: 'Lerumo Lions',
    initials: 'LER',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#111111',
    stadiumName: 'Olympia Park',
    capacity: 30000,
    managerName: 'Siyabonga Mdluli',
    players: makeSouthAfricaExtraSquad('wl_rsa_ler', 60),
  },
  {
    id: 'wl_rsa_mag',
    name: 'Magesi FC',
    shortName: 'Magesi FC',
    initials: 'MAG',
    reputation: 3,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Old Peter Mokaba Stadium',
    capacity: 15000,
    managerName: 'Owen Da Gama',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/4615.jpg',
    players: makeSouthAfricaExtraSquad('wl_rsa_mag', 64),
  },
  {
    id: 'wl_rsa_mid',
    name: 'Midlands Wanderers FC',
    shortName: 'Midlands Wanderers',
    initials: 'MID',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Harry Gwala Stadium',
    capacity: 12000,
    managerName: 'Clinton Larsen',
    players: makeSouthAfricaExtraSquad('wl_rsa_mid', 59),
  },
  {
    id: 'wl_rsa_nwu',
    name: 'NWU FC',
    shortName: 'NWU FC',
    initials: 'NWU',
    reputation: 2,
    primaryColor: '#7e22ce',
    secondaryColor: '#ffffff',
    stadiumName: 'NWU Mafikeng Stadium',
    capacity: 10000,
    managerName: 'Kagisho Dikgacoi',
    players: makeSouthAfricaExtraSquad('wl_rsa_nwu', 60),
  },
  {
    id: 'wl_rsa_orb',
    name: 'Orbit College FC',
    shortName: 'Orbit College',
    initials: 'ORB',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Olympia Park (Rustenburg)',
    capacity: 30000,
    managerName: 'Pogiso Makhoye',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/6846.png',
    players: makeSouthAfricaExtraSquad('wl_rsa_orb', 62),
  },
  {
    id: 'wl_rsa_rnf',
    name: 'Real Native FC',
    shortName: 'Real Native FC',
    initials: 'RNF',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#facc15',
    stadiumName: 'Solomon Mahlangu Stadium',
    capacity: 12000,
    managerName: 'Sundowns Academy Staff',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/6709.png',
    players: makeSouthAfricaExtraSquad('wl_rsa_rnf', 62),
  },
  {
    id: 'wl_rsa_bee',
    name: 'The Bees FC',
    shortName: 'The Bees FC',
    initials: 'BEE',
    reputation: 2,
    primaryColor: '#facc15',
    secondaryColor: '#111111',
    stadiumName: 'KaNyamazane Stadium',
    capacity: 15000,
    managerName: 'Papi Zothwane',
    players: makeSouthAfricaExtraSquad('wl_rsa_bee', 60),
  },
  {
    id: 'wl_rsa_uni',
    name: 'University of Pretoria',
    shortName: 'Univ. Pretoria',
    initials: 'UNI',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#111111',
    stadiumName: 'Tuks Stadium',
    capacity: 8000,
    managerName: 'Tlisane Motaung',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/2170.png',
    players: makeSouthAfricaExtraSquad('wl_rsa_uni', 62),
  },
  {
    id: 'wl_rsa_upi',
    name: 'Upington City FC',
    shortName: 'Upington City',
    initials: 'UPI',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#facc15',
    stadiumName: 'Mxolisi Dicky Jacobs Stadium',
    capacity: 10000,
    managerName: 'Sly Mosala',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/6711.png',
    players: makeSouthAfricaExtraSquad('wl_rsa_upi', 61),
  },
  {
    id: 'wl_rsa_ven',
    name: 'Venda FC',
    shortName: 'Venda FC',
    initials: 'VEN',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Thohoyandou Stadium',
    capacity: 40000,
    managerName: 'Simphiwe Dludlu',
    players: makeSouthAfricaExtraSquad('wl_rsa_ven', 61),
  },
];
