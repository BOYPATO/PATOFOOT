import type { DetailedRole } from '../types/game';
import { pickMoroccoPlayersWithPhotos } from '../utils/soccerWikiMoroccoEngine';

export type MoroccoCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface MoroccoCopaExtraClubData {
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
  players: MoroccoCopaExtraPlayerTuple[];
}

function makeMoroccoExtraSquad(clubId: string, baseOvr: number): MoroccoCopaExtraPlayerTuple[] {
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
  const picked = pickMoroccoPlayersWithPhotos(roles.length, seed, usedIds);
  return roles.map(([role, delta, shirt], idx) => {
    const p = picked[idx];
    const age = 19 + ((seed + idx * 3) % 14);
    const name = p?.name || `Jogador ${clubId.toUpperCase()} ${idx + 1}`;
    return [name, role, Math.max(54, Math.min(68, baseOvr + delta)), age, shirt, 'Marrocos'];
  });
}

/**
 * 16 clubes convidados / divisões inferiores exclusivos da Coupe du Trône (Copa do Marrocos),
 * somando 16 (Botola Pro) + 16 = 32 clubes conforme especificação do usuário.
 */
export const MOROCCO_COPA_EXTRA_2026: MoroccoCopaExtraClubData[] = [
  {
    id: 'wl_mar_ocs',
    name: 'Olympique Club de Safi',
    shortName: 'Olympic Safi',
    initials: 'OCS',
    reputation: 3,
    primaryColor: '#1d4ed8',
    secondaryColor: '#dc2626',
    stadiumName: 'Stade El Massira',
    capacity: 15000,
    managerName: 'Amine El Karma',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/2111.png',
    players: makeMoroccoExtraSquad('wl_mar_ocs', 64),
  },
  {
    id: 'wl_mar_jss',
    name: 'Jeunesse Sportive Soualem',
    shortName: 'JS Soualem',
    initials: 'JSS',
    reputation: 2,
    primaryColor: '#facc15',
    secondaryColor: '#111111',
    stadiumName: 'Municipal Had Soualem',
    capacity: 5000,
    managerName: 'Redouane El Haimer',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/5810.png',
    players: makeMoroccoExtraSquad('wl_mar_jss', 63),
  },
  {
    id: 'wl_mar_cak',
    name: 'Chabab Atlas Khénifra',
    shortName: 'CA Khénifra',
    initials: 'CAK',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Municipal de Khénifra',
    capacity: 8000,
    managerName: 'Mounir El Jaaouani',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/3392.jpg',
    players: makeMoroccoExtraSquad('wl_mar_cak', 60),
  },
  {
    id: 'wl_mar_sccm',
    name: 'Chabab Mohammédia',
    shortName: 'SCC Mohammédia',
    initials: 'SCCM',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#111111',
    stadiumName: 'Stade El Bachir',
    capacity: 15000,
    managerName: 'Noureddine Ziyati',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/5678.png',
    players: makeMoroccoExtraSquad('wl_mar_sccm', 62),
  },
  {
    id: 'wl_mar_cjbg',
    name: 'Club Jeunesse Ben Guerir',
    shortName: 'CJ Ben Guerir',
    initials: 'CJBG',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Municipal de Ben Guerir',
    capacity: 5000,
    managerName: 'Hassan Oughni',
    players: makeMoroccoExtraSquad('wl_mar_cjbg', 59),
  },
  {
    id: 'wl_mar_izk',
    name: 'Ittihad Zemmouri Khemisset',
    shortName: 'IZ Khémisset',
    initials: 'IZK',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#dc2626',
    stadiumName: 'Stade du 18 Novembre',
    capacity: 10000,
    managerName: 'Khalid El Karaoui',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/3393.png',
    players: makeMoroccoExtraSquad('wl_mar_izk', 60),
  },
  {
    id: 'wl_mar_jsm',
    name: 'JS Massira',
    shortName: 'JS Massira',
    initials: 'JSM',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#facc15',
    stadiumName: 'Stade Sheikh Mohamed Laghdaf',
    capacity: 25000,
    managerName: 'Hicham El Idrissi',
    players: makeMoroccoExtraSquad('wl_mar_jsm', 60),
  },
  {
    id: 'wl_mar_kac',
    name: 'KAC Kénitra',
    shortName: 'KAC Kénitra',
    initials: 'KAC',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Municipal de Kénitra',
    capacity: 28000,
    managerName: 'Patrick De Wilde',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/2672.png',
    players: makeMoroccoExtraSquad('wl_mar_kac', 62),
  },
  {
    id: 'wl_mar_mco',
    name: 'Mouloudia Club Oujda',
    shortName: 'MC Oujda',
    initials: 'MCO',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: "Stade d'Honneur d'Oujda",
    capacity: 35000,
    managerName: 'Faouzi Jamal',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/3942.jpg',
    players: makeMoroccoExtraSquad('wl_mar_mco', 62),
  },
  {
    id: 'wl_mar_od',
    name: 'Olympic Dcheira',
    shortName: 'Olympic Dcheira',
    initials: 'OD',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Ahmed Fana',
    capacity: 6000,
    managerName: 'Abdelkrim Jinani',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/6791.png',
    players: makeMoroccoExtraSquad('wl_mar_od', 61),
  },
  {
    id: 'wl_mar_ock',
    name: 'Olympique Club de Khouribga',
    shortName: 'OC Khouribga',
    initials: 'OCK',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Complexe OCP',
    capacity: 15000,
    managerName: 'Aziz Kerkach',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/572.png',
    players: makeMoroccoExtraSquad('wl_mar_ock', 62),
  },
  {
    id: 'wl_mar_sm',
    name: 'Stade Marocain',
    shortName: 'Stade Marocain',
    initials: 'SM',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Ahmed Choukri',
    capacity: 8000,
    managerName: 'Abdellah El Idrissi',
    players: makeMoroccoExtraSquad('wl_mar_sm', 60),
  },
  {
    id: 'wl_mar_usmo',
    name: "Union Sportive Musulmane d'Oujda",
    shortName: 'USM Oujda',
    initials: 'USMO',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: "Stade Municipal d'Oujda",
    capacity: 10000,
    managerName: 'Mourad Fellah',
    players: makeMoroccoExtraSquad('wl_mar_usmo', 59),
  },
  {
    id: 'wl_mar_usym',
    name: 'Union Yacoub El Mansour',
    shortName: 'Yacoub El Mansour',
    initials: 'USYM',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#dc2626',
    stadiumName: 'Stade Yacoub El Mansour',
    capacity: 6000,
    managerName: 'Mehdi El Jabri',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/6790.png',
    players: makeMoroccoExtraSquad('wl_mar_usym', 60),
  },
  {
    id: 'wl_mar_usb',
    name: 'US Boujaad',
    shortName: 'US Boujaad',
    initials: 'USB',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Municipal de Boujaad',
    capacity: 5000,
    managerName: 'Said Seddiki',
    players: makeMoroccoExtraSquad('wl_mar_usb', 59),
  },
  {
    id: 'wl_mar_waf',
    name: 'Wydad Fes',
    shortName: 'Wydad Fès',
    initials: 'WAF',
    reputation: 2,
    primaryColor: '#111111',
    secondaryColor: '#ffffff',
    stadiumName: 'Complexe Sportif de Fès',
    capacity: 45000,
    managerName: 'Khalid Karama',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/2671.png',
    players: makeMoroccoExtraSquad('wl_mar_waf', 61),
  },
];
