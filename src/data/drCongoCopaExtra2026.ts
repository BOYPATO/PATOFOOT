import type { DetailedRole } from '../types/game';
import { pickDrCongoPlayersWithPhotos } from '../utils/soccerWikiDrCongoEngine';

export type DrCongoCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface DrCongoCopaExtraClubData {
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
  players: DrCongoCopaExtraPlayerTuple[];
}

function makeDrCongoExtraSquad(
  clubId: string,
  baseOvr: number
): DrCongoCopaExtraPlayerTuple[] {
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
  const picked = pickDrCongoPlayersWithPhotos(roles.length, seed, usedIds);
  return roles.map(([role, delta, shirt], idx) => {
    const p = picked[idx];
    const age = 19 + ((seed + idx * 3) % 14);
    const name = p?.name || `Jogador ${clubId.toUpperCase()} ${idx + 1}`;
    return [name, role, Math.max(54, Math.min(73, baseOvr + delta)), age, shirt, 'RD Congo'];
  });
}

/**
 * 12 clubes convidados exclusivos da Coupe du Congo (Copa da RD do Congo),
 * somando 20 (Linafoot) + 12 = 32 clubes.
 */
export const DR_CONGO_COPA_EXTRA_2026: DrCongoCopaExtraClubData[] = [
  {
    id: 'wl_cod_dau',
    name: 'AS Dauphin Noir',
    shortName: 'Dauphin Noir',
    initials: 'DAU',
    reputation: 3,
    primaryColor: '#111111',
    secondaryColor: '#ffffff',
    stadiumName: "Stade de l'Unité (Goma)",
    capacity: 12000,
    managerName: 'Guy Bukasa',
    players: makeDrCongoExtraSquad('wl_cod_dau', 64),
  },
  {
    id: 'wl_cod_mau',
    name: 'AS Maniema Union',
    shortName: 'Maniema Union',
    initials: 'MAU',
    reputation: 4,
    primaryColor: '#15803d',
    secondaryColor: '#facc15',
    stadiumName: 'Stade Joseph Kabila (Kindu)',
    capacity: 15000,
    managerName: 'Papy Kimoto',
    players: makeDrCongoExtraSquad('wl_cod_mau', 68),
  },
  {
    id: 'wl_cod_mpe',
    name: 'AS Martin Pêcheur',
    shortName: 'Martin Pêcheur',
    initials: 'MPE',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: "Stade Municipal d'Isiro",
    capacity: 6000,
    managerName: 'Médard Lusadisu',
    players: makeDrCongoExtraSquad('wl_cod_mpe', 59),
  },
  {
    id: 'wl_cod_vit',
    name: 'AS Vita Club',
    shortName: 'AS Vita Club',
    initials: 'ASV',
    reputation: 4,
    primaryColor: '#15803d',
    secondaryColor: '#111111',
    stadiumName: 'Stade des Martyrs (Kinshasa)',
    capacity: 80000,
    managerName: 'Raoul Shungu',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/3208.jpg',
    players: makeDrCongoExtraSquad('wl_cod_vit', 70),
  },
  {
    id: 'wl_cod_cel',
    name: 'Céleste FC',
    shortName: 'Céleste FC',
    initials: 'CEL',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Tata Raphaël (Kinshasa)',
    capacity: 30000,
    managerName: 'Daoula Lupembe',
    players: makeDrCongoExtraSquad('wl_cod_cel', 62),
  },
  {
    id: 'wl_cod_dcm',
    name: 'DC Motema Pembe',
    shortName: 'DC Motema Pembe',
    initials: 'DCMP',
    reputation: 4,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade des Martyrs (Kinshasa)',
    capacity: 80000,
    managerName: 'Santos Muitubile',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/2541.png',
    players: makeDrCongoExtraSquad('wl_cod_dcm', 69),
  },
  {
    id: 'wl_cod_etk',
    name: 'FC Étoile du Kivu',
    shortName: 'Étoile du Kivu',
    initials: 'ETK',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    stadiumName: 'Stade de la Concorde (Bukavu)',
    capacity: 10000,
    managerName: 'Mankeur Ndiaye',
    players: makeDrCongoExtraSquad('wl_cod_etk', 61),
  },
  {
    id: 'wl_cod_aig',
    name: 'FC Les Aigles du Congo',
    shortName: 'Les Aigles',
    initials: 'AIG',
    reputation: 3,
    primaryColor: '#dc2626',
    secondaryColor: '#1d4ed8',
    stadiumName: 'Stade Tata Raphaël (Kinshasa)',
    capacity: 30000,
    managerName: 'Luc Eymael',
    players: makeDrCongoExtraSquad('wl_cod_aig', 65),
  },
  {
    id: 'wl_cod_mke',
    name: 'FC MK Étanchéité',
    shortName: 'MK Étanchéité',
    initials: 'MKE',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Tata Raphaël (Kinshasa)',
    capacity: 30000,
    managerName: 'Benoît Mutombo',
    players: makeDrCongoExtraSquad('wl_cod_mke', 61),
  },
  {
    id: 'wl_cod_fcrc',
    name: 'FC Renaissance du Congo',
    shortName: 'FC Renaissance',
    initials: 'FCRC',
    reputation: 3,
    primaryColor: '#ea580c',
    secondaryColor: '#15803d',
    stadiumName: 'Stade Tata Raphaël (Kinshasa)',
    capacity: 30000,
    managerName: 'Tshilumbu Mukendi',
    players: makeDrCongoExtraSquad('wl_cod_fcrc', 63),
  },
  {
    id: 'wl_cod_jak',
    name: 'New JAK FC',
    shortName: 'New JAK FC',
    initials: 'JAK',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    stadiumName: 'Stade Tata Raphaël (Kinshasa)',
    capacity: 30000,
    managerName: 'Guillaume Ilunga',
    players: makeDrCongoExtraSquad('wl_cod_jak', 60),
  },
  {
    id: 'wl_cod_kay',
    name: 'FC Kayembe',
    shortName: 'FC Kayembe',
    initials: 'KAY',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Kashala Bonzola (Mbuji-Mayi)',
    capacity: 23000,
    managerName: 'André Ngoyi',
    players: makeDrCongoExtraSquad('wl_cod_kay', 59),
  },
];
