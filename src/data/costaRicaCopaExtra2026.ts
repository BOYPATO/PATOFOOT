import type { DetailedRole } from '../types/game';
import { pickSoccerWikiCostaRicaPlayer } from '../utils/soccerWikiCostaRicaEngine';

export type CostaRicaCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface CostaRicaCopaExtraClubData {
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
  players: CostaRicaCopaExtraPlayerTuple[];
}

function makeCostaRicaExtraSquad(clubId: string, baseOvr: number): CostaRicaCopaExtraPlayerTuple[] {
  const roles: Array<[DetailedRole, number, number]> = [
    ['GOL', 0, 1], ['GOL', -3, 21], ['GOL', -5, 31],
    ['ZAG', 1, 4], ['ZAG', 0, 5], ['ZAG', -1, 6], ['ZAG', -2, 15],
    ['LAT', 0, 2], ['LAT', 0, 3], ['LAT', -2, 14], ['LAT', -3, 22],
    ['VOL', 1, 8], ['VOL', 0, 16], ['VOL', -2, 20],
    ['MEI', 1, 10], ['MEI', 0, 18], ['MEI', -1, 24], ['MEI', -2, 27],
    ['ATA', 1, 9], ['ATA', 0, 7], ['ATA', 0, 11], ['ATA', -1, 17], ['ATA', -2, 19],
  ];
  const usedNames = new Set<string>();
  return roles.map(([role, delta, shirt], idx) => {
    const picked = pickSoccerWikiCostaRicaPlayer(clubId, idx, usedNames);
    usedNames.add(picked.name.toLowerCase());
    const age = 19 + ((clubId.charCodeAt(clubId.length - 1) + idx * 3) % 14);
    return [picked.name, role, Math.max(52, Math.min(72, baseOvr + delta)), age, shirt, 'Costa Rica'];
  });
}

/**
 * 16 clubes da Costa Rica exclusivos da Copa da Costa Rica (Torneo de Copa),
 * somando 10 (Primeira Divisão) + 16 = 26 clubes conforme especificação do usuário.
 */
export const COSTA_RICA_COPA_EXTRA_2026: CostaRicaCopaExtraClubData[] = [
  {
    id: 'wl_crc_crm',
    name: 'AD Carmelita',
    shortName: 'Carmelita',
    initials: 'CRM',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#dc2626',
    stadiumName: 'Estadio Rafael Bolaños',
    capacity: 2500,
    managerName: 'Guilherme Farinha',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/2175_1361397274.jpg',
    players: makeCostaRicaExtraSquad('wl_crc_crm', 60),
  },
  {
    id: 'wl_crc_cof',
    name: 'AD COFUTPA (Palmares)',
    shortName: 'COFUTPA',
    initials: 'COF',
    reputation: 1,
    primaryColor: '#facc15',
    secondaryColor: '#111827',
    stadiumName: 'Estadio Jorge Palmareño Solís',
    capacity: 4000,
    managerName: 'Mauricio Montero',
    players: makeCostaRicaExtraSquad('wl_crc_cof', 57),
  },
  {
    id: 'wl_crc_san',
    name: 'AD Municipal Santa Ana',
    shortName: 'Santa Ana',
    initials: 'SAN',
    reputation: 2,
    primaryColor: '#facc15',
    secondaryColor: '#111827',
    stadiumName: 'Estadio de Piedades de Santa Ana',
    capacity: 3000,
    managerName: 'Cristian Oviedo',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/6588.png',
    players: makeCostaRicaExtraSquad('wl_crc_san', 61),
  },
  {
    id: 'wl_crc_ros',
    name: 'AD Rosario',
    shortName: 'Rosario',
    initials: 'ROS',
    reputation: 1,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Jorge Palmareño Solís',
    capacity: 4000,
    managerName: 'Marvin Solano',
    players: makeCostaRicaExtraSquad('wl_crc_ros', 56),
  },
  {
    id: 'wl_crc_sar',
    name: 'AD Sarchí',
    shortName: 'Sarchí',
    initials: 'SAR',
    reputation: 1,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Eliécer Pérez Conejo',
    capacity: 2500,
    managerName: 'Javier Delgado',
    players: makeCostaRicaExtraSquad('wl_crc_sar', 56),
  },
  {
    id: 'wl_crc_jic',
    name: 'ADR Jicaral Sercoba',
    shortName: 'Jicaral',
    initials: 'JIC',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Asociación Cívica Jicaraleña',
    capacity: 2500,
    managerName: 'Mauricio Solís',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/4040.png',
    players: makeCostaRicaExtraSquad('wl_crc_jic', 60),
  },
  {
    id: 'wl_crc_ase',
    name: 'Aserrí FC',
    shortName: 'Aserrí',
    initials: 'ASE',
    reputation: 1,
    primaryColor: '#16a34a',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio ST Center',
    capacity: 2500,
    managerName: 'Ronald Mora',
    players: makeCostaRicaExtraSquad('wl_crc_ase', 56),
  },
  {
    id: 'wl_crc_poc',
    name: 'Cariari Pococí',
    shortName: 'Cariari Pococí',
    initials: 'POC',
    reputation: 1,
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    stadiumName: 'Estadio Comunal de Cariari',
    capacity: 2000,
    managerName: 'Berny Solórzano',
    players: makeCostaRicaExtraSquad('wl_crc_poc', 57),
  },
  {
    id: 'wl_crc_uru',
    name: 'CS Uruguay de Coronado',
    shortName: 'Uruguay de Coronado',
    initials: 'URU',
    reputation: 2,
    primaryColor: '#facc15',
    secondaryColor: '#111827',
    stadiumName: 'Estadio Municipal El Labrador',
    capacity: 3000,
    managerName: 'Cristian Salomón',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/2179.jpg',
    players: makeCostaRicaExtraSquad('wl_crc_uru', 59),
  },
  {
    id: 'wl_crc_mor',
    name: 'FC Moravia FCM',
    shortName: 'Moravia FCM',
    initials: 'MOR',
    reputation: 1,
    primaryColor: '#1e3a8a',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Pipilo Umaña',
    capacity: 2500,
    managerName: 'Luis Fallas',
    players: makeCostaRicaExtraSquad('wl_crc_mor', 56),
  },
  {
    id: 'wl_crc_gua',
    name: 'Guadalupe FC',
    shortName: 'Guadalupe',
    initials: 'GUA',
    reputation: 2,
    primaryColor: '#1e3a8a',
    secondaryColor: '#facc15',
    stadiumName: 'Estadio Coyella Fonseca',
    capacity: 4500,
    managerName: 'Fabián Coito',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/4946.png',
    players: makeCostaRicaExtraSquad('wl_crc_gua', 61),
  },
  {
    id: 'wl_crc_gre',
    name: 'Municipal Grecia',
    shortName: 'Grecia',
    initials: 'GRE',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Allen Riggioni',
    capacity: 4000,
    managerName: 'José Araya',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/4947.png',
    players: makeCostaRicaExtraSquad('wl_crc_gre', 60),
  },
  {
    id: 'wl_crc_pit',
    name: 'Pitbulls de Santa Bárbara',
    shortName: 'Pitbulls S. Bárbara',
    initials: 'PIT',
    reputation: 1,
    primaryColor: '#111827',
    secondaryColor: '#dc2626',
    stadiumName: 'Estadio Carlos Alvarado',
    capacity: 4000,
    managerName: 'Michael Mena',
    players: makeCostaRicaExtraSquad('wl_crc_pit', 56),
  },
  {
    id: 'wl_crc_que',
    name: 'Quepos Cambute FC',
    shortName: 'Quepos Cambute',
    initials: 'QUE',
    reputation: 1,
    primaryColor: '#16a34a',
    secondaryColor: '#111827',
    stadiumName: 'Cancha de Finca Damas',
    capacity: 2000,
    managerName: 'Mauricio Wright',
    players: makeCostaRicaExtraSquad('wl_crc_que', 58),
  },
  {
    id: 'wl_crc_scz',
    name: 'Santa Cruz PFA',
    shortName: 'Santa Cruz',
    initials: 'SCZ',
    reputation: 1,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Cacique Diriá',
    capacity: 2500,
    managerName: 'Carlos Watson',
    players: makeCostaRicaExtraSquad('wl_crc_scz', 56),
  },
  {
    id: 'wl_crc_ucr',
    name: 'Universidad de Costa Rica',
    shortName: 'UCR',
    initials: 'UCR',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Ecológico',
    capacity: 2000,
    managerName: 'Luis Diego Arnáez',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/3083.png',
    players: makeCostaRicaExtraSquad('wl_crc_ucr', 59),
  },
];
