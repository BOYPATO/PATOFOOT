import type { DetailedRole } from '../types/game';
import { pickGhanaPlayersWithPhotos } from '../utils/soccerWikiGhanaEngine';

export type GhanaCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface GhanaCopaExtraClubData {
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
  players: GhanaCopaExtraPlayerTuple[];
}

function makeGhanaExtraSquad(
  clubId: string,
  baseOvr: number
): GhanaCopaExtraPlayerTuple[] {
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
  const picked = pickGhanaPlayersWithPhotos(roles.length, seed, usedIds);
  return roles.map(([role, delta, shirt], idx) => {
    const p = picked[idx];
    const age = 19 + ((seed + idx * 3) % 14);
    const name = p?.name || `Jogador ${clubId.toUpperCase()} ${idx + 1}`;
    return [name, role, Math.max(54, Math.min(71, baseOvr + delta)), age, shirt, 'Gana'];
  });
}

/**
 * 14 clubes convidados exclusivos da Copa de Gana (Ghanaian FA Cup),
 * somando 18 (Ghana Premier League) + 14 = 32 clubes.
 */
export const GHANA_COPA_EXTRA_2026: GhanaCopaExtraClubData[] = [
  {
    id: 'wl_gha_bci',
    name: 'Berekum City FC',
    shortName: 'Berekum City',
    initials: 'BCI',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Berekum Sports Stadium (Berekum)',
    capacity: 10000,
    managerName: 'Samuel Boadu',
    players: makeGhanaExtraSquad('wl_gha_bci', 59),
  },
  {
    id: 'wl_gha_kal',
    name: 'Kalibi SC',
    shortName: 'Kalibi SC',
    initials: 'KAL',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#facc15',
    stadiumName: 'Acra Community Park',
    capacity: 5000,
    managerName: 'Ibrahim Tanko',
    players: makeGhanaExtraSquad('wl_gha_kal', 58),
  },
  {
    id: 'wl_gha_nor',
    name: 'Northern City FC',
    shortName: 'Northern City',
    initials: 'NOR',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Alhaji Aliu Mahama Sports Stadium (Tamale)',
    capacity: 21000,
    managerName: 'Shaibu Tanko',
    players: makeGhanaExtraSquad('wl_gha_nor', 59),
  },
  {
    id: 'wl_gha_rtu',
    name: 'Real Tamale United',
    shortName: 'Real Tamale',
    initials: 'RTU',
    reputation: 3,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Alhaji Aliu Mahama Sports Stadium (Tamale)',
    capacity: 21000,
    managerName: 'Abdul Mumin',
    players: makeGhanaExtraSquad('wl_gha_rtu', 62),
  },
  {
    id: 'wl_gha_san',
    name: 'Sankara Nationals FC',
    shortName: 'Sankara Nat.',
    initials: 'SAN',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#dc2626',
    stadiumName: 'Tamale Municipal Park',
    capacity: 5000,
    managerName: 'Bashir Hayford',
    players: makeGhanaExtraSquad('wl_gha_san', 58),
  },
  {
    id: 'wl_gha_ste',
    name: 'Steadfast FC',
    shortName: 'Steadfast FC',
    initials: 'STE',
    reputation: 3,
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    stadiumName: 'Alhaji Aliu Mahama Sports Stadium (Tamale)',
    capacity: 21000,
    managerName: 'Kassim Mingle',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/5776.png',
    players: makeGhanaExtraSquad('wl_gha_ste', 61),
  },
  {
    id: 'wl_gha_tam',
    name: 'Tamale City FC',
    shortName: 'Tamale City',
    initials: 'TAM',
    reputation: 2,
    primaryColor: '#16a34a',
    secondaryColor: '#ffffff',
    stadiumName: 'Alhaji Aliu Mahama Sports Stadium (Tamale)',
    capacity: 21000,
    managerName: 'Hamza Mohammed',
    players: makeGhanaExtraSquad('wl_gha_tam', 60),
  },
  {
    id: 'wl_gha_wap',
    name: 'Wa Power SC',
    shortName: 'Wa Power SC',
    initials: 'WAP',
    reputation: 2,
    primaryColor: '#eab308',
    secondaryColor: '#111111',
    stadiumName: 'Wa Sports Stadium',
    capacity: 5000,
    managerName: 'J. E. Sarpong',
    players: makeGhanaExtraSquad('wl_gha_wap', 58),
  },
  {
    id: 'wl_gha_bcs',
    name: 'Bectero Sasana',
    shortName: 'Bectero Sasana',
    initials: 'BCS',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#111111',
    stadiumName: 'Tema Sports Stadium',
    capacity: 5000,
    managerName: 'Evans Adotey',
    players: makeGhanaExtraSquad('wl_gha_bcs', 58),
  },
  {
    id: 'wl_gha_dor',
    name: 'Dormaa Unity',
    shortName: 'Dormaa Unity',
    initials: 'DOR',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Agyeman Badu Stadium (Dormaa)',
    capacity: 7000,
    managerName: 'Paa Kwesi Fabin',
    players: makeGhanaExtraSquad('wl_gha_dor', 59),
  },
  {
    id: 'wl_gha_ele',
    name: 'Eleven Wonders',
    shortName: 'Eleven Wonders',
    initials: 'ELE',
    reputation: 3,
    primaryColor: '#7c3aed',
    secondaryColor: '#ffffff',
    stadiumName: 'Ohene Ameyaw Park (Techiman)',
    capacity: 5000,
    managerName: 'Yaw Acheampong',
    players: makeGhanaExtraSquad('wl_gha_ele', 61),
  },
  {
    id: 'wl_gha_tec',
    name: 'Techiman Liberty',
    shortName: 'Techiman Lib.',
    initials: 'TEC',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    stadiumName: 'Ohene Ameyaw Park (Techiman)',
    capacity: 5000,
    managerName: 'David Ocloo',
    players: makeGhanaExtraSquad('wl_gha_tec', 59),
  },
  {
    id: 'wl_gha_yau',
    name: 'Yapei United',
    shortName: 'Yapei United',
    initials: 'YAU',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Yapei Municipal Field',
    capacity: 4000,
    managerName: 'Sulley Mohammed',
    players: makeGhanaExtraSquad('wl_gha_yau', 58),
  },
  {
    id: 'wl_gha_elm',
    name: 'Elmina Sharks',
    shortName: 'Elmina Sharks',
    initials: 'ELM',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#facc15',
    stadiumName: 'Nduom Sports Stadium (Elmina)',
    capacity: 15000,
    managerName: 'Kobina Amissah',
    players: makeGhanaExtraSquad('wl_gha_elm', 60),
  },
];
