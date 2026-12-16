import type { DetailedRole } from '../types/game';
import { pickAlgeriaPlayersWithPhotos } from '../utils/soccerWikiAlgeriaEngine';

export type AlgeriaCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface AlgeriaCopaExtraClubData {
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
  players: AlgeriaCopaExtraPlayerTuple[];
}

function makeAlgeriaExtraSquad(clubId: string, baseOvr: number): AlgeriaCopaExtraPlayerTuple[] {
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
  const picked = pickAlgeriaPlayersWithPhotos(roles.length, seed, usedIds);
  return roles.map(([role, delta, shirt], idx) => {
    const p = picked[idx];
    const age = 19 + ((seed + idx * 3) % 14);
    const name = p?.name || `Jogador ${clubId.toUpperCase()} ${idx + 1}`;
    return [name, role, Math.max(54, Math.min(68, baseOvr + delta)), age, shirt, 'Argélia'];
  });
}

/**
 * 16 clubes convidados / divisões inferiores exclusivos da Coupe d'Algérie (Copa da Argélia),
 * somando 16 (Ligue Professionnelle 1) + 16 = 32 clubes conforme especificação do usuário.
 */
export const ALGERIA_COPA_EXTRA_2026: AlgeriaCopaExtraClubData[] = [
  {
    id: 'wl_alg_irbn',
    name: 'IRB Nezla',
    shortName: 'IRB Nezla',
    initials: 'IRBN',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Communal de Nezla',
    capacity: 6000,
    managerName: 'Kamel Bouhelal',
    players: makeAlgeriaExtraSquad('wl_alg_irbn', 59),
  },
  {
    id: 'wl_alg_jsa',
    name: 'JS Azazga',
    shortName: 'JS Azazga',
    initials: 'JSA',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Tirsatine',
    capacity: 8000,
    managerName: 'Mourad Karouf',
    players: makeAlgeriaExtraSquad('wl_alg_jsa', 59),
  },
  {
    id: 'wl_alg_jsd',
    name: 'JS Djidjel',
    shortName: 'JS Djidjel',
    initials: 'JSD',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Rouibah Hocine',
    capacity: 30000,
    managerName: 'Abdelkrim Latrèche',
    players: makeAlgeriaExtraSquad('wl_alg_jsd', 60),
  },
  {
    id: 'wl_alg_jsms',
    name: 'JSM Skikda',
    shortName: 'JSM Skikda',
    initials: 'JSMS',
    reputation: 2,
    primaryColor: '#111111',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade du 20 Août 1955 (Skikda)',
    capacity: 30000,
    managerName: 'Youcef Bouzidi',
    players: makeAlgeriaExtraSquad('wl_alg_jsms', 61),
  },
  {
    id: 'wl_alg_mob',
    name: 'MO Béjaïa',
    shortName: 'MO Béjaïa',
    initials: 'MOB',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#111111',
    stadiumName: "Stade de l'Unité Maghrébine",
    capacity: 17500,
    managerName: 'Nabil Neghiz',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/2938.png',
    players: makeAlgeriaExtraSquad('wl_alg_mob', 62),
  },
  {
    id: 'wl_alg_moc',
    name: 'MO Constantine',
    shortName: 'MO Constantine',
    initials: 'MOC',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Mohamed Hamlaoui',
    capacity: 22986,
    managerName: 'Toufik Rouabah',
    players: makeAlgeriaExtraSquad('wl_alg_moc', 61),
  },
  {
    id: 'wl_alg_mspb',
    name: 'MSP Batna',
    shortName: 'MSP Batna',
    initials: 'MSPB',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#111111',
    stadiumName: 'Stade du 1er Novembre 1954 (Batna)',
    capacity: 20000,
    managerName: 'Aziz Abbès',
    players: makeAlgeriaExtraSquad('wl_alg_mspb', 60),
  },
  {
    id: 'wl_alg_ncm',
    name: 'NC Magra',
    shortName: 'NC Magra',
    initials: 'NCM',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Boucheligue',
    capacity: 8000,
    managerName: 'Lyamine Boughrara',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/5799.png',
    players: makeAlgeriaExtraSquad('wl_alg_ncm', 63),
  },
  {
    id: 'wl_alg_jrbt',
    name: 'JRB Taghit',
    shortName: 'JRB Taghit',
    initials: 'JRBT',
    reputation: 2,
    primaryColor: '#ea580c',
    secondaryColor: '#111111',
    stadiumName: 'Stade Municipal de Taghit',
    capacity: 5000,
    managerName: 'Noureddine Saâdi',
    players: makeAlgeriaExtraSquad('wl_alg_jrbt', 58),
  },
  {
    id: 'wl_alg_jsmt',
    name: 'JSM Tiaret',
    shortName: 'JSM Tiaret',
    initials: 'JSMT',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Ahmed Kaïd',
    capacity: 30000,
    managerName: 'Lakhdar Adjali',
    players: makeAlgeriaExtraSquad('wl_alg_jsmt', 61),
  },
  {
    id: 'wl_alg_mceb',
    name: 'MC El Bayadh',
    shortName: 'MC El Bayadh',
    initials: 'MCEB',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Zakaria Medjdoub',
    capacity: 15000,
    managerName: 'Fouad Bouali',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/6399.png',
    players: makeAlgeriaExtraSquad('wl_alg_mceb', 63),
  },
  {
    id: 'wl_alg_mcs',
    name: 'MC Saïda',
    shortName: 'MC Saïda',
    initials: 'MCS',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade du 13 Avril 1958',
    capacity: 25000,
    managerName: 'Sofiane Hidoussi',
    players: makeAlgeriaExtraSquad('wl_alg_mcs', 60),
  },
  {
    id: 'wl_alg_nahd',
    name: 'NA Hussein Dey',
    shortName: 'NA Hussein Dey',
    initials: 'NAHD',
    reputation: 2,
    primaryColor: '#facc15',
    secondaryColor: '#dc2626',
    stadiumName: 'Stade du 20 Août 1955',
    capacity: 20000,
    managerName: 'Mohamed Lacet',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/3326.png',
    players: makeAlgeriaExtraSquad('wl_alg_nahd', 62),
  },
  {
    id: 'wl_alg_rcaa',
    name: 'RC Arbaâ',
    shortName: 'RC Arbaâ',
    initials: 'RCA',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Ismaïl Makhlouf',
    capacity: 8000,
    managerName: 'Fayçal Kebbiche',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/2937.jpg',
    players: makeAlgeriaExtraSquad('wl_alg_rcaa', 61),
  },
  {
    id: 'wl_alg_rck',
    name: 'RC Kouba',
    shortName: 'RC Kouba',
    initials: 'RCK',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Mohamed Benhaddad',
    capacity: 10000,
    managerName: 'Boualem Charef',
    players: makeAlgeriaExtraSquad('wl_alg_rck', 61),
  },
  {
    id: 'wl_alg_usmb',
    name: 'USM Blida',
    shortName: 'USM Blida',
    initials: 'USMB',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Mustapha Tchaker',
    capacity: 37000,
    managerName: 'Kamel Mouassa',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/4018.png',
    players: makeAlgeriaExtraSquad('wl_alg_usmb', 62),
  },
];
