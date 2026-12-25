import type { DetailedRole } from '../types/game';

export type UsaCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface UsaCopaExtraClubData {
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
  players: UsaCopaExtraPlayerTuple[];
}

function makeUsaLowerSquad(seed: number, baseOvr: number): UsaCopaExtraPlayerTuple[] {
  const firstNames = [
    'Tyler', 'Jordan', 'Brandon', 'Austin', 'Devon', 'Caleb', 'Connor', 'Trevor',
    'Dylan', 'Ethan', 'Mason', 'Logan', 'Lucas', 'Noah', 'Jacob', 'Liam',
    'Cameron', 'Bryce', 'Chase', 'Hunter', 'Gavin', 'Cole', 'Evan', 'Nathan',
  ];
  const lastNames = [
    'Miller', 'Davis', 'Garcia', 'Martinez', 'Robinson', 'Clark', 'Lewis', 'Walker',
    'Hall', 'Allen', 'Young', 'King', 'Wright', 'Scott', 'Green', 'Baker',
    'Adams', 'Nelson', 'Carter', 'Mitchell', 'Perez', 'Roberts', 'Turner', 'Phillips',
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
    return [`${fn} ${ln}`, role, Math.max(54, Math.min(72, baseOvr + delta)), age, shirt, 'Estados Unidos'];
  });
}

/**
 * 34 clubes americanos exclusivos da U.S. Open Cup (25 USL Championship + 9 USL1 / MLS Next Pro),
 * somando 30 (MLS) + 34 = 64 clubes no formato oficial solicitado.
 */
export const USA_COPA_EXTRA_2026: UsaCopaExtraClubData[] = [
  // USL Championship — Conferência Leste (13)
  { id: 'wl_usl_bir', name: 'Birmingham Legion FC', shortName: 'Birmingham Legion', initials: 'BHM', reputation: 2, primaryColor: '#111827', secondaryColor: '#ca8a04', stadiumName: 'Protective Stadium', capacity: 47100, managerName: 'Tom Soehn', players: makeUsaLowerSquad(1, 64) },
  { id: 'wl_usl_brk', name: 'Brooklyn FC', shortName: 'Brooklyn FC', initials: 'BKN', reputation: 2, primaryColor: '#111827', secondaryColor: '#f5f5f5', stadiumName: 'Maimonides Park', capacity: 7000, managerName: 'Brian Cronin', players: makeUsaLowerSquad(2, 62) },
  { id: 'wl_usl_chs', name: 'Charleston Battery', shortName: 'Charleston Battery', initials: 'CHS', reputation: 2, primaryColor: '#facc15', secondaryColor: '#111827', stadiumName: 'Patriots Point', capacity: 5100, managerName: 'Ben Pirmann', players: makeUsaLowerSquad(3, 66) },
  { id: 'wl_usl_det', name: 'Detroit City FC', shortName: 'Detroit City', initials: 'DET', reputation: 2, primaryColor: '#7f1d1d', secondaryColor: '#facc15', stadiumName: 'Keyworth Stadium', capacity: 7933, managerName: 'Danny Dichio', players: makeUsaLowerSquad(4, 65) },
  { id: 'wl_usl_hfd', name: 'Hartford Athletic', shortName: 'Hartford Athletic', initials: 'HFD', reputation: 2, primaryColor: '#15803d', secondaryColor: '#1d4ed8', stadiumName: 'Trinity Health Stadium', capacity: 5500, managerName: 'Brendan Burke', players: makeUsaLowerSquad(5, 63) },
  { id: 'wl_usl_ind', name: 'Indy Eleven', shortName: 'Indy Eleven', initials: 'IND', reputation: 2, primaryColor: '#1e3a8a', secondaryColor: '#dc2626', stadiumName: 'Carroll Stadium', capacity: 12111, managerName: 'Sean McAuley', players: makeUsaLowerSquad(6, 65) },
  { id: 'wl_usl_ldn', name: 'Loudoun United FC', shortName: 'Loudoun United', initials: 'LDN', reputation: 2, primaryColor: '#dc2626', secondaryColor: '#111827', stadiumName: 'Segra Field', capacity: 5000, managerName: 'Ryan Martin', players: makeUsaLowerSquad(7, 63) },
  { id: 'wl_usl_lou', name: 'Louisville City FC', shortName: 'Louisville City', initials: 'LOU', reputation: 2, primaryColor: '#6d28d9', secondaryColor: '#facc15', stadiumName: 'Lynn Family Stadium', capacity: 11700, managerName: 'Danny Cruz', players: makeUsaLowerSquad(8, 67) },
  { id: 'wl_usl_mia', name: 'Miami FC', shortName: 'Miami FC', initials: 'MFC', reputation: 2, primaryColor: '#0284c7', secondaryColor: '#ea580c', stadiumName: 'Pitbull Stadium', capacity: 20000, managerName: 'Antonio Nocerino', players: makeUsaLowerSquad(9, 63) },
  { id: 'wl_usl_pit', name: 'Pittsburgh Riverhounds SC', shortName: 'Riverhounds', initials: 'PIT', reputation: 2, primaryColor: '#facc15', secondaryColor: '#111827', stadiumName: 'Highmark Stadium', capacity: 5000, managerName: 'Bob Lilley', players: makeUsaLowerSquad(10, 65) },
  { id: 'wl_usl_ri', name: 'Rhode Island FC', shortName: 'Rhode Island', initials: 'RI', reputation: 2, primaryColor: '#facc15', secondaryColor: '#1e3a8a', stadiumName: 'Centreville Bank Stadium', capacity: 10500, managerName: 'Khano Smith', players: makeUsaLowerSquad(11, 65) },
  { id: 'wl_usl_jax', name: 'Sporting Club Jacksonville', shortName: 'Sporting JAX', initials: 'JAX', reputation: 2, primaryColor: '#0284c7', secondaryColor: '#1e3a8a', stadiumName: 'Hodges Stadium', capacity: 12000, managerName: 'Steve Livingstone', players: makeUsaLowerSquad(12, 62) },
  { id: 'wl_usl_tbr', name: 'Tampa Bay Rowdies', shortName: 'Tampa Bay Rowdies', initials: 'TBR', reputation: 2, primaryColor: '#15803d', secondaryColor: '#facc15', stadiumName: 'Al Lang Stadium', capacity: 7500, managerName: 'Robbie Neilson', players: makeUsaLowerSquad(13, 66) },

  // USL Championship — Conferência Oeste (12)
  { id: 'wl_usl_cos', name: 'Colorado Springs Switchbacks FC', shortName: 'Switchbacks', initials: 'COS', reputation: 2, primaryColor: '#111827', secondaryColor: '#0284c7', stadiumName: 'Weidner Field', capacity: 8000, managerName: 'James Chambers', players: makeUsaLowerSquad(14, 66) },
  { id: 'wl_usl_elp', name: 'El Paso Locomotive FC', shortName: 'El Paso Locomotive', initials: 'ELP', reputation: 2, primaryColor: '#0284c7', secondaryColor: '#1e3a8a', stadiumName: 'Southwest University Park', capacity: 9500, managerName: 'Wilmer Cabrera', players: makeUsaLowerSquad(15, 64) },
  { id: 'wl_usl_tul', name: 'FC Tulsa', shortName: 'FC Tulsa', initials: 'TUL', reputation: 2, primaryColor: '#111827', secondaryColor: '#ca8a04', stadiumName: 'ONEOK Field', capacity: 7833, managerName: 'Mario Sanchez', players: makeUsaLowerSquad(16, 63) },
  { id: 'wl_usl_lv', name: 'Las Vegas Lights FC', shortName: 'Las Vegas Lights', initials: 'LV', reputation: 2, primaryColor: '#0284c7', secondaryColor: '#ec4899', stadiumName: 'Cashman Field', capacity: 9334, managerName: 'Dennis Sanchez', players: makeUsaLowerSquad(17, 64) },
  { id: 'wl_usl_lex', name: 'Lexington SC', shortName: 'Lexington SC', initials: 'LEX', reputation: 2, primaryColor: '#15803d', secondaryColor: '#111827', stadiumName: 'Lexington SC Stadium', capacity: 7500, managerName: 'Terry Boss', players: makeUsaLowerSquad(18, 63) },
  { id: 'wl_usl_mb', name: 'Monterey Bay FC', shortName: 'Monterey Bay', initials: 'MB', reputation: 2, primaryColor: '#1e3a8a', secondaryColor: '#38bdf8', stadiumName: 'Cardinale Stadium', capacity: 6000, managerName: 'Jordan Stewart', players: makeUsaLowerSquad(19, 63) },
  { id: 'wl_usl_nm', name: 'New Mexico United', shortName: 'New Mexico Utd', initials: 'NMU', reputation: 2, primaryColor: '#facc15', secondaryColor: '#111827', stadiumName: 'Isotopes Park', capacity: 13500, managerName: 'Michael Nsien', players: makeUsaLowerSquad(20, 66) },
  { id: 'wl_usl_oak', name: 'Oakland Roots SC', shortName: 'Oakland Roots', initials: 'OAK', reputation: 2, primaryColor: '#111827', secondaryColor: '#15803d', stadiumName: 'Oakland Coliseum', capacity: 15000, managerName: 'Gavin Glinton', players: makeUsaLowerSquad(21, 64) },
  { id: 'wl_usl_oc', name: 'Orange County SC', shortName: 'Orange County', initials: 'OC', reputation: 2, primaryColor: '#ea580c', secondaryColor: '#111827', stadiumName: 'Championship Soccer Stadium', capacity: 5000, managerName: 'Danny Stone', players: makeUsaLowerSquad(22, 65) },
  { id: 'wl_usl_phx', name: 'Phoenix Rising FC', shortName: 'Phoenix Rising', initials: 'PHX', reputation: 2, primaryColor: '#dc2626', secondaryColor: '#111827', stadiumName: 'Phoenix Rising Soccer Stadium', capacity: 10000, managerName: 'Pa-Modou Kah', players: makeUsaLowerSquad(23, 66) },
  { id: 'wl_usl_sac', name: 'Sacramento Republic FC', shortName: 'Sacramento Rep.', initials: 'SAC', reputation: 2, primaryColor: '#7f1d1d', secondaryColor: '#ca8a04', stadiumName: 'Heart Health Park', capacity: 11569, managerName: 'Neill Collins', players: makeUsaLowerSquad(24, 67) },
  { id: 'wl_usl_sa', name: 'San Antonio FC', shortName: 'San Antonio FC', initials: 'SAFC', reputation: 2, primaryColor: '#111827', secondaryColor: '#dc2626', stadiumName: 'Toyota Field', capacity: 8296, managerName: 'Carlos Llamosa', players: makeUsaLowerSquad(25, 65) },

  // USL League One / MLS Next Pro (9)
  { id: 'wl_usl_ava', name: 'AV Alta FC', shortName: 'AV Alta FC', initials: 'AVA', reputation: 1, primaryColor: '#0284c7', secondaryColor: '#111827', stadiumName: 'Lancaster Municipal Stadium', capacity: 5300, managerName: 'Brian Kleiban', players: makeUsaLowerSquad(26, 60) },
  { id: 'wl_usl_cc', name: 'Carolina Core FC', shortName: 'Carolina Core', initials: 'CCFC', reputation: 1, primaryColor: '#0284c7', secondaryColor: '#15803d', stadiumName: 'Truist Point', capacity: 5000, managerName: 'Roy Lassiter', players: makeUsaLowerSquad(27, 61) },
  { id: 'wl_usl_cli', name: 'Charlotte Independence', shortName: 'Charlotte Ind.', initials: 'CLT', reputation: 1, primaryColor: '#1e3a8a', secondaryColor: '#dc2626', stadiumName: 'American Legion Memorial', capacity: 10500, managerName: 'Mike Jeffries', players: makeUsaLowerSquad(28, 62) },
  { id: 'wl_usl_cfc', name: 'Chattanooga FC', shortName: 'Chattanooga FC', initials: 'CFC', reputation: 1, primaryColor: '#1e3a8a', secondaryColor: '#ffffff', stadiumName: 'Finley Stadium', capacity: 20412, managerName: 'Chris Nugent', players: makeUsaLowerSquad(29, 61) },
  { id: 'wl_usl_crw', name: 'Chattanooga Red Wolves SC', shortName: 'Red Wolves', initials: 'CRW', reputation: 1, primaryColor: '#dc2626', secondaryColor: '#111827', stadiumName: 'CHI Memorial Stadium', capacity: 5500, managerName: 'Scott Mackenzie', players: makeUsaLowerSquad(30, 61) },
  { id: 'wl_usl_nap', name: 'FC Naples', shortName: 'FC Naples', initials: 'NAP', reputation: 1, primaryColor: '#1e3a8a', secondaryColor: '#facc15', stadiumName: 'Paradise Coast Sports Complex', capacity: 5000, managerName: 'Matt Poland', players: makeUsaLowerSquad(31, 60) },
  { id: 'wl_usl_fwd', name: 'Forward Madison FC', shortName: 'Forward Madison', initials: 'MAD', reputation: 1, primaryColor: '#ec4899', secondaryColor: '#38bdf8', stadiumName: 'Breese Stevens Field', capacity: 5000, managerName: 'Matt Glaeser', players: makeUsaLowerSquad(32, 62) },
  { id: 'wl_usl_gvl', name: 'Greenville Triumph SC', shortName: 'Greenville Triumph', initials: 'GVL', reputation: 1, primaryColor: '#15803d', secondaryColor: '#1e3a8a', stadiumName: 'Paladin Stadium', capacity: 16000, managerName: 'Rick Wright', players: makeUsaLowerSquad(33, 62) },
  { id: 'wl_usl_knx', name: 'One Knoxville SC', shortName: 'One Knoxville', initials: 'KNX', reputation: 1, primaryColor: '#0284c7', secondaryColor: '#1e3a8a', stadiumName: 'Covenant Health Park', capacity: 6500, managerName: 'Ian Fuller', players: makeUsaLowerSquad(34, 61) },
];
