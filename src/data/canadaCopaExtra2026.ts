import type { DetailedRole } from '../types/game';

export type CanadaCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface CanadaCopaExtraClubData {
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
  players: CanadaCopaExtraPlayerTuple[];
}

function makeCanadaLeague1Squad(seed: number, baseOvr: number): CanadaCopaExtraPlayerTuple[] {
  const firstNames = [
    'Liam', 'Noah', 'Oliver', 'Lucas', 'Benjamin', 'Ethan', 'Owen', 'Jacob',
    'Logan', 'Daniel', 'Matthew', 'Nathan', 'Ryan', 'Caleb', 'Samuel', 'Gabriel',
    'Dylan', 'Connor', 'Aiden', 'Jordan', 'Kyle', 'Brandon', 'Julian', 'Zachary',
  ];
  const lastNames = [
    'Smith', 'Brown', 'Tremblay', 'Martin', 'Roy', 'Gagnon', 'Lee', 'Wilson',
    'Johnson', 'MacDonald', 'Taylor', 'Campbell', 'Anderson', 'Jones', 'Leblanc', 'Cote',
    'Williams', 'Miller', 'Davis', 'Thompson', 'Clark', 'Walker', 'Wright', 'Scott',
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
    const age = 19 + ((seed * 3 + idx * 2) % 12);
    return [`${fn} ${ln}`, role, Math.max(52, Math.min(68, baseOvr + delta)), age, shirt, 'Canadá'];
  });
}

/**
 * 5 clubes canadenses da League1 exclusivos da Copa do Canadá (Voyageurs Cup),
 * somando 8 (CPL) + 3 (MLS Canadá) + 5 (League1) = 16 clubes.
 */
export const CANADA_COPA_EXTRA_2026: CanadaCopaExtraClubData[] = [
  { id: 'wl_can1_bur', name: 'Burlington SC', shortName: 'Burlington SC', initials: 'BUR', reputation: 1, primaryColor: '#1d4ed8', secondaryColor: '#facc15', stadiumName: 'Sherwood Forest Park', capacity: 2500, managerName: 'Mark Worton', players: makeCanadaLeague1Squad(1, 57) },
  { id: 'wl_can1_int', name: 'International FC', shortName: 'International FC', initials: 'IFC', reputation: 1, primaryColor: '#dc2626', secondaryColor: '#111827', stadiumName: 'Vaughan Grove Sports Park', capacity: 2500, managerName: 'Tommy Wheeldon Sr.', players: makeCanadaLeague1Squad(2, 57) },
  { id: 'wl_can1_ntn', name: 'North Toronto Nitros', shortName: 'North Toronto', initials: 'NTN', reputation: 1, primaryColor: '#1e3a8a', secondaryColor: '#ffffff', stadiumName: 'Downsview Park', capacity: 3000, managerName: 'Marko Milanovic', players: makeCanadaLeague1Squad(3, 58) },
  { id: 'wl_can1_oak', name: 'Oakville SC', shortName: 'Oakville SC', initials: 'OAK', reputation: 1, primaryColor: '#1e3a8a', secondaryColor: '#38bdf8', stadiumName: 'Bronte Athletic Park', capacity: 2500, managerName: 'Duncan Wilde', players: makeCanadaLeague1Squad(4, 57) },
  { id: 'wl_can1_scr', name: 'Scrosoppi FC', shortName: 'Scrosoppi FC', initials: 'SCR', reputation: 1, primaryColor: '#111827', secondaryColor: '#ca8a04', stadiumName: 'Milton Sports Centre', capacity: 2500, managerName: 'John Yacou', players: makeCanadaLeague1Squad(5, 58) },
];
