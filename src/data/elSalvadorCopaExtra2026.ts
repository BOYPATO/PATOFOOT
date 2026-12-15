import type { DetailedRole } from '../types/game';

export type ElSalvadorCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface ElSalvadorCopaExtraClubData {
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
  players: ElSalvadorCopaExtraPlayerTuple[];
}

const SLV_FIRST_NAMES = [
  'Carlos', 'José', 'Luis', 'Kevin', 'Bryan', 'Nelson', 'Diego', 'Mauricio',
  'Óscar', 'Fernando', 'Christian', 'Marvin', 'Edwin', 'Walter', 'Rodrigo', 'Julio',
  'Rafael', 'Roberto', 'Héctor', 'Sergio', 'Daniel', 'David', 'Eduardo', 'Jaime',
];

const SLV_LAST_NAMES = [
  'Hernández', 'Martínez', 'López', 'García', 'Rodríguez', 'Flores', 'Ramírez', 'Morales',
  'Reyes', 'Cruz', 'Sánchez', 'Mendoza', 'Castillo', 'Vásquez', 'Bonilla', 'Orellana',
  'Zelaya', 'Portillo', 'Villalobos', 'Escobar', 'Ávila', 'Meza', 'Chávez', 'Aguilar',
];

function makeElSalvadorExtraSquad(clubId: string, baseOvr: number): ElSalvadorCopaExtraPlayerTuple[] {
  const roles: Array<[DetailedRole, number, number]> = [
    ['GOL', 0, 1], ['GOL', -3, 21], ['GOL', -5, 31],
    ['ZAG', 1, 4], ['ZAG', 0, 5], ['ZAG', -1, 6], ['ZAG', -2, 15],
    ['LAT', 0, 2], ['LAT', 0, 3], ['LAT', -2, 14], ['LAT', -3, 22],
    ['VOL', 1, 8], ['VOL', 0, 16], ['VOL', -2, 20],
    ['MEI', 1, 10], ['MEI', 0, 18], ['MEI', -1, 24], ['MEI', -2, 27],
    ['ATA', 1, 9], ['ATA', 0, 7], ['ATA', 0, 11], ['ATA', -1, 17], ['ATA', -2, 19],
  ];
  const seed = clubId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return roles.map(([role, delta, shirt], idx) => {
    const first = SLV_FIRST_NAMES[(seed + idx * 5) % SLV_FIRST_NAMES.length];
    const last = SLV_LAST_NAMES[(seed * 3 + idx * 7) % SLV_LAST_NAMES.length];
    const age = 19 + ((seed + idx * 3) % 14);
    return [`${first} ${last}`, role, Math.max(50, Math.min(68, baseOvr + delta)), age, shirt, 'El Salvador'];
  });
}

/**
 * 4 clubes salvadorenhos exclusivos da Copa de El Salvador,
 * somando 12 (Primera División) + 4 = 16 clubes conforme especificação do usuário.
 */
export const EL_SALVADOR_COPA_EXTRA_2026: ElSalvadorCopaExtraClubData[] = [
  { id: 'wl_slv_mar', name: 'CD Marte Soyapango', shortName: 'Marte Soyapango', initials: 'MSO', reputation: 1, primaryColor: '#1d4ed8', secondaryColor: '#ffffff', stadiumName: 'Estadio España', capacity: 3500, managerName: 'Mauricio Alfaro', players: makeElSalvadorExtraSquad('wl_slv_mar', 58) },
  { id: 'wl_slv_neo', name: 'CD Neo Pipil', shortName: 'Neo Pipil', initials: 'NEO', reputation: 1, primaryColor: '#15803d', secondaryColor: '#facc15', stadiumName: 'Estadio Municipal San Juan', capacity: 2500, managerName: 'Jorge Ábrego', players: makeElSalvadorExtraSquad('wl_slv_neo', 56) },
  { id: 'wl_slv_oli', name: 'CD Olímpico Litoral', shortName: 'Olímpico Litoral', initials: 'OLI', reputation: 1, primaryColor: '#0284c7', secondaryColor: '#ffffff', stadiumName: 'Estadio Municipal de Loma Larga', capacity: 2500, managerName: 'William Renderos', players: makeElSalvadorExtraSquad('wl_slv_oli', 57) },
  { id: 'wl_slv_onc', name: 'CD Once Lobos', shortName: 'Once Lobos', initials: 'ONC', reputation: 1, primaryColor: '#facc15', secondaryColor: '#111827', stadiumName: 'Estadio Once Lobos', capacity: 4000, managerName: 'César Acevedo', players: makeElSalvadorExtraSquad('wl_slv_onc', 58) },
];
