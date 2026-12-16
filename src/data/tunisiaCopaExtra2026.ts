import type { DetailedRole } from '../types/game';
import { pickTunisiaPlayersWithPhotos } from '../utils/soccerWikiTunisiaEngine';

export type TunisiaCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface TunisiaCopaExtraClubData {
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
  players: TunisiaCopaExtraPlayerTuple[];
}

function makeTunisiaExtraSquad(
  clubId: string,
  baseOvr: number
): TunisiaCopaExtraPlayerTuple[] {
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
  const picked = pickTunisiaPlayersWithPhotos(roles.length, seed, usedIds);
  return roles.map(([role, delta, shirt], idx) => {
    const p = picked[idx];
    const age = 19 + ((seed + idx * 3) % 14);
    const name = p?.name || `Jogador ${clubId.toUpperCase()} ${idx + 1}`;
    return [name, role, Math.max(54, Math.min(68, baseOvr + delta)), age, shirt, 'Tunísia'];
  });
}

/**
 * 16 clubes da Ligue 2 / regionais exclusivos da Copa da Tunísia (Tunisian Cup),
 * somando 16 (Ligue Professionnelle 1) + 16 = 32 clubes.
 */
export const TUNISIA_COPA_EXTRA_2026: TunisiaCopaExtraClubData[] = [
  {
    id: 'wl_tun_asa',
    name: 'AS Agareb',
    shortName: 'AS Agareb',
    initials: 'ASA',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Municipal d\'Agareb',
    capacity: 5000,
    managerName: 'Hatem Missaoui',
    players: makeTunisiaExtraSquad('wl_tun_asa', 59),
  },
  {
    id: 'wl_tun_asmeg',
    name: 'AS Mégrine (Mégrine Sport)',
    shortName: 'AS Mégrine',
    initials: 'ASME',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Municipal de Mégrine',
    capacity: 5000,
    managerName: 'Tarek Jarraya',
    players: makeTunisiaExtraSquad('wl_tun_asmeg', 60),
  },
  {
    id: 'wl_tun_ass',
    name: 'AS Soliman',
    shortName: 'AS Soliman',
    initials: 'ASS',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Municipal de Soliman',
    capacity: 6000,
    managerName: 'Anis Boujelbene',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/5418.png',
    players: makeTunisiaExtraSquad('wl_tun_ass', 62),
  },
  {
    id: 'wl_tun_asg',
    name: 'Avenir Sportif de Gabès (AS Gabès)',
    shortName: 'AS Gabès',
    initials: 'ASG',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#111111',
    stadiumName: 'Stade du Zrig',
    capacity: 15000,
    managerName: 'Chiheb Ellili',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/3273.jpg',
    players: makeTunisiaExtraSquad('wl_tun_asg', 62),
  },
  {
    id: 'wl_tun_bsb',
    name: 'BS Bouhajla',
    shortName: 'BS Bouhajla',
    initials: 'BSB',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Municipal de Bouhajla',
    capacity: 5000,
    managerName: 'Sami Gafsi',
    players: makeTunisiaExtraSquad('wl_tun_bsb', 59),
  },
  {
    id: 'wl_tun_csc',
    name: 'CS Chebba',
    shortName: 'CS Chebba',
    initials: 'CSC',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade de Chebba',
    capacity: 5000,
    managerName: 'Skander Kasri',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/5419.png',
    players: makeTunisiaExtraSquad('wl_tun_csc', 62),
  },
  {
    id: 'wl_tun_csm',
    name: "CS M'saken",
    shortName: "CS M'saken",
    initials: 'CSM',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: "Stade du Rugby de M'saken",
    capacity: 6000,
    managerName: 'Mohamed Mkacher',
    players: makeTunisiaExtraSquad('wl_tun_csm', 60),
  },
  {
    id: 'wl_tun_emm',
    name: 'El Makarem de Mahdia',
    shortName: 'EM Mahdia',
    initials: 'EMM',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Ahmed Khouaja',
    capacity: 8000,
    managerName: 'Lotfi Rhim',
    players: makeTunisiaExtraSquad('wl_tun_emm', 60),
  },
  {
    id: 'wl_tun_esb',
    name: 'ES Bouchamma',
    shortName: 'ES Bouchamma',
    initials: 'ESB',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#facc15',
    stadiumName: 'Stade Municipal de Bouchamma',
    capacity: 5000,
    managerName: 'Karim Delhoum',
    players: makeTunisiaExtraSquad('wl_tun_esb', 59),
  },
  {
    id: 'wl_tun_js',
    name: 'Jendouba Sport',
    shortName: 'Jendouba Sport',
    initials: 'JDS',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#111111',
    stadiumName: 'Stade Municipal de Jendouba',
    capacity: 10000,
    managerName: 'Hafedh Guitouni',
    players: makeTunisiaExtraSquad('wl_tun_js', 61),
  },
  {
    id: 'wl_tun_jsk',
    name: 'Jeunesse Sportive Kairouanaise (JS Kairouanaise)',
    shortName: 'JS Kairouanaise',
    initials: 'JSK',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Ali Zouaoui',
    capacity: 15000,
    managerName: 'Mourad Okbi',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/2950.jpg',
    players: makeTunisiaExtraSquad('wl_tun_jsk', 62),
  },
  {
    id: 'wl_tun_ks',
    name: 'Kalaâ Sport',
    shortName: 'Kalaâ Sport',
    initials: 'KAS',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Municipal de Kalaâ Kebira',
    capacity: 6000,
    managerName: 'Ameur Derbal',
    players: makeTunisiaExtraSquad('wl_tun_ks', 60),
  },
  {
    id: 'wl_tun_ok',
    name: 'Olympique du Kef',
    shortName: 'Olympique du Kef',
    initials: 'OKF',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade du Kef',
    capacity: 9000,
    managerName: 'Chaker Meftah',
    players: makeTunisiaExtraSquad('wl_tun_ok', 61),
  },
  {
    id: 'wl_tun_scm',
    name: 'SC Moknine',
    shortName: 'SC Moknine',
    initials: 'SCM',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Mongi Slim',
    capacity: 6000,
    managerName: 'Imed Ben Younes',
    players: makeTunisiaExtraSquad('wl_tun_scm', 60),
  },
  {
    id: 'wl_tun_sg',
    name: 'Stade Gabèsien',
    shortName: 'Stade Gabèsien',
    initials: 'SGB',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Municipal de Gabès',
    capacity: 15000,
    managerName: 'Sofiène Hidoussi',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/2949.png',
    players: makeTunisiaExtraSquad('wl_tun_sg', 62),
  },
  {
    id: 'wl_tun_uske',
    name: 'US Ksour Essef',
    shortName: 'US Ksour Essef',
    initials: 'USKE',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    stadiumName: 'Stade Municipal de Ksour Essef',
    capacity: 5000,
    managerName: 'Abdelhay Ben Soltane',
    players: makeTunisiaExtraSquad('wl_tun_uske', 59),
  },
];
