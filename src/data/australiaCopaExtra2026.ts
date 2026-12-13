import type { DetailedRole } from '../types/game';

export type AustraliaCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface AustraliaCopaExtraClubData {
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
  players: AustraliaCopaExtraPlayerTuple[];
}

function makeAustralianExtraSquad(seed: number, baseOvr: number): AustraliaCopaExtraPlayerTuple[] {
  const firstNames = [
    'Lachlan', 'Jack', 'Liam', 'Mitchell', 'Connor', 'Callum', 'Joshua', 'Daniel',
    'Matthew', 'Ryan', 'Jordan', 'Brandon', 'Dylan', 'Luke', 'Nathan', 'James',
    'Thomas', 'Cameron', 'Harrison', 'Oliver', 'Ethan', 'Bailey', 'Noah', 'Jacob',
  ];
  const lastNames = [
    'Smith', 'Jones', 'Williams', 'Brown', 'Wilson', 'Taylor', 'Johnson', 'White',
    'Martin', 'Anderson', 'Thompson', 'Nguyen', 'Thomas', 'Walker', 'Harris', 'Lee',
    'Ryan', 'Robinson', 'Kelly', 'King', 'Wright', 'Edwards', 'Clarke', 'Baker',
  ];
  const roles: Array<[DetailedRole, number, number]> = [
    ['GOL', 0, 1], ['GOL', -3, 21], ['GOL', -5, 31],
    ['ZAG', 1, 4], ['ZAG', 0, 5], ['ZAG', -1, 6], ['ZAG', -2, 15],
    ['LAT', 0, 2], ['LAT', 0, 3], ['LAT', -2, 14], ['LAT', -3, 22],
    ['VOL', 1, 8], ['VOL', 0, 16], ['VOL', -2, 20],
    ['MEI', 1, 10], ['MEI', 0, 18], ['MEI', -1, 24], ['MEI', -2, 27],
    ['ATA', 1, 9], ['ATA', 0, 7], ['ATA', 0, 11], ['ATA', -1, 17], ['ATA', -2, 19],
  ];
  return roles.map(([role, delta, shirt], idx) => {
    const fn = firstNames[(seed * 5 + idx * 3) % firstNames.length];
    const ln = lastNames[(seed * 7 + idx * 11) % lastNames.length];
    const age = 20 + ((seed * 3 + idx * 2) % 12);
    return [`${fn} ${ln}`, role, baseOvr + delta, age, shirt, 'Austrália'];
  });
}

/**
 * 4 clubes australianos adicionais exclusivos da Copa da Austrália (Australia Cup),
 * somando 12 (A-League Men) + 4 = 16 clubes conforme especificação do usuário.
 */
export const AUSTRALIA_COPA_EXTRA_2026: AustraliaCopaExtraClubData[] = [
  {
    id: 'wl_aus_adc',
    name: 'Adelaide City FC',
    shortName: 'Adelaide City',
    initials: 'ADC',
    reputation: 2,
    primaryColor: '#111827',
    secondaryColor: '#ffffff',
    stadiumName: 'Adelaide City Park',
    capacity: 6000,
    managerName: 'Paul Pezos',
    players: makeAustralianExtraSquad(1, 61),
  },
  {
    id: 'wl_aus_avo',
    name: 'Avondale FC',
    shortName: 'Avondale FC',
    initials: 'AVO',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Avenger Park',
    capacity: 5000,
    managerName: 'Zoran Markovski',
    players: makeAustralianExtraSquad(2, 62),
  },
  {
    id: 'wl_aus_mar',
    name: 'Marconi Stallions FC',
    shortName: 'Marconi Stallions',
    initials: 'MAR',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Marconi Stadium',
    capacity: 9000,
    managerName: 'Peter Tsekenis',
    players: makeAustralianExtraSquad(3, 61),
  },
  {
    id: 'wl_aus_pre',
    name: 'Preston Lions FC',
    shortName: 'Preston Lions',
    initials: 'PRE',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#facc15',
    stadiumName: 'B.T. Connor Reserve',
    capacity: 8000,
    managerName: 'Lou Acevski',
    players: makeAustralianExtraSquad(4, 60),
  },
];
