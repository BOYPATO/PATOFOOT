import type { DetailedRole } from '../types/game';
import { pickAngolaPlayersWithPhotos } from '../utils/soccerWikiAngolaEngine';

export type AngolaCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface AngolaCopaExtraClubData {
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
  players: AngolaCopaExtraPlayerTuple[];
}

function makeAngolaExtraSquad(
  clubId: string,
  baseOvr: number
): AngolaCopaExtraPlayerTuple[] {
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
  const picked = pickAngolaPlayersWithPhotos(roles.length, seed, usedIds);
  return roles.map(([role, delta, shirt], idx) => {
    const p = picked[idx];
    const age = 19 + ((seed + idx * 3) % 14);
    const name = p?.name || `Jogador ${clubId.toUpperCase()} ${idx + 1}`;
    return [name, role, Math.max(54, Math.min(68, baseOvr + delta)), age, shirt, 'Angola'];
  });
}

/**
 * 16 clubes convidados / provinciais exclusivos da Taça de Angola,
 * somando 16 (Girabola) + 16 = 32 clubes.
 */
export const ANGOLA_COPA_EXTRA_2026: AngolaCopaExtraClubData[] = [
  {
    id: 'wl_ang_amb',
    name: 'Ambaca FC',
    shortName: 'Ambaca FC',
    initials: 'AMB',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Estádio Municipal de Ndalatando',
    capacity: 8000,
    managerName: 'Beto Bianchi',
    players: makeAngolaExtraSquad('wl_ang_amb', 59),
  },
  {
    id: 'wl_ang_ael',
    name: 'Atlético Estrela Luanda',
    shortName: 'Estrela Luanda',
    initials: 'AEL',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Estádio dos Coqueiros (Luanda)',
    capacity: 12000,
    managerName: 'Ernesto Castanheira',
    players: makeAngolaExtraSquad('wl_ang_ael', 60),
  },
  {
    id: 'wl_ang_dim',
    name: 'Dimbuela Atlético',
    shortName: 'Dimbuela',
    initials: 'DIM',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Estádio Municipal do Luena',
    capacity: 6000,
    managerName: 'José Dinis',
    players: makeAngolaExtraSquad('wl_ang_dim', 58),
  },
  {
    id: 'wl_ang_est',
    name: 'Estrela SC',
    shortName: 'Estrela SC',
    initials: 'EST',
    reputation: 2,
    primaryColor: '#facc15',
    secondaryColor: '#111111',
    stadiumName: 'Estádio da Cidadela (Luanda)',
    capacity: 30000,
    managerName: 'Hélder Teixeira',
    players: makeAngolaExtraSquad('wl_ang_est', 59),
  },
  {
    id: 'wl_ang_gue',
    name: 'Guelson FC',
    shortName: 'Guelson FC',
    initials: 'GUE',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Estádio do Kilamba (Luanda)',
    capacity: 10000,
    managerName: 'Hélder Ramos',
    players: makeAngolaExtraSquad('wl_ang_gue', 60),
  },
  {
    id: 'wl_ang_kia',
    name: 'Kiala FC',
    shortName: 'Kiala FC',
    initials: 'KIA',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#facc15',
    stadiumName: 'Estádio Municipal de Caxito',
    capacity: 8000,
    managerName: 'Paulo Figueiredo',
    players: makeAngolaExtraSquad('wl_ang_kia', 58),
  },
  {
    id: 'wl_ang_kim',
    name: 'Kimbacom FC',
    shortName: 'Kimbacom FC',
    initials: 'KIM',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#111111',
    stadiumName: 'Estádio 4 de Janeiro (Uíge)',
    capacity: 12000,
    managerName: 'Avelino Lopes',
    players: makeAngolaExtraSquad('wl_ang_kim', 59),
  },
  {
    id: 'wl_ang_nam',
    name: 'Nambuangongo FC',
    shortName: 'Nambuangongo',
    initials: 'NAM',
    reputation: 2,
    primaryColor: '#111111',
    secondaryColor: '#facc15',
    stadiumName: 'Estádio Municipal do Dande',
    capacity: 7000,
    managerName: 'Ivo Campos',
    players: makeAngolaExtraSquad('wl_ang_nam', 58),
  },
  {
    id: 'wl_ang_hcb',
    name: 'GD HCB da Baía-Farta',
    shortName: 'HCB Baía-Farta',
    initials: 'HCB',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Estádio da Baía-Farta (Benguela)',
    capacity: 6000,
    managerName: 'Sérgio Traguil',
    players: makeAngolaExtraSquad('wl_ang_hcb', 59),
  },
  {
    id: 'wl_ang_isa',
    name: 'Isaac de Benguela',
    shortName: 'Isaac Benguela',
    initials: 'ISA',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    stadiumName: 'Estádio Nacional de Ombaka',
    capacity: 35000,
    managerName: 'Pedro Gonçalves',
    players: makeAngolaExtraSquad('wl_ang_isa', 61),
  },
  {
    id: 'wl_ang_mar',
    name: 'Marítimo Benguela',
    shortName: 'Marítimo B.',
    initials: 'MAR',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#dc2626',
    stadiumName: 'Estádio do Buraco (Benguela)',
    capacity: 10000,
    managerName: 'Kito Ribeiro',
    players: makeAngolaExtraSquad('wl_ang_mar', 59),
  },
  {
    id: 'wl_ang_nac',
    name: 'Nacional de Benguela',
    shortName: 'Nacional B.',
    initials: 'NAC',
    reputation: 2,
    primaryColor: '#111111',
    secondaryColor: '#ffffff',
    stadiumName: 'Estádio de São Filipe (Benguela)',
    capacity: 10000,
    managerName: 'Romeu Filemon',
    players: makeAngolaExtraSquad('wl_ang_nac', 60),
  },
  {
    id: 'wl_ang_ned',
    name: 'Nedji FC',
    shortName: 'Nedji FC',
    initials: 'NED',
    reputation: 2,
    primaryColor: '#ea580c',
    secondaryColor: '#111111',
    stadiumName: 'Estádio da Cidadela (Luanda)',
    capacity: 30000,
    managerName: 'Mateus Agostinho',
    players: makeAngolaExtraSquad('wl_ang_ned', 59),
  },
  {
    id: 'wl_ang_que',
    name: 'Recreativo do Quela',
    shortName: 'Rec. Quela',
    initials: 'QUE',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Estádio 1.º de Maio (Malanje)',
    capacity: 10000,
    managerName: 'Bernardino Pedroto',
    players: makeAngolaExtraSquad('wl_ang_que', 59),
  },
  {
    id: 'wl_ang_cua',
    name: 'SC Cuanhama',
    shortName: 'SC Cuanhama',
    initials: 'CUA',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#facc15',
    stadiumName: 'Estádio dos Castilhos (Ondjiva)',
    capacity: 8000,
    managerName: 'João Machado',
    players: makeAngolaExtraSquad('wl_ang_cua', 60),
  },
  {
    id: 'wl_ang_spb',
    name: 'Sporting Benguela',
    shortName: 'Sporting B.',
    initials: 'SPB',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Estádio Municipal de Benguela',
    capacity: 10000,
    managerName: 'Joaquim Muyumba',
    players: makeAngolaExtraSquad('wl_ang_spb', 60),
  },
];
