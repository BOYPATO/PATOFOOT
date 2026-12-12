import type { DetailedRole } from '../types/game';

export type SerbiaCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface SerbiaCopaExtraClubData {
  id: string;
  name: string;
  shortName: string;
  reputation: number;
  primaryColor: string;
  stadiumName: string;
  managerName: string;
  tierLevel: 2 | 3;
  players: SerbiaCopaExtraPlayerTuple[];
}

function makeSerbianExtraSquad(seed: number, baseOvr: number): SerbiaCopaExtraPlayerTuple[] {
  const firstNames = [
    'Nikola', 'Marko', 'Stefan', 'Lazar', 'Nemanja', 'Miloš', 'Uroš', 'Filip',
    'Aleksandar', 'Petar', 'Đorđe', 'Dušan', 'Jovan', 'Milan', 'Vuk', 'Luka',
    'Matija', 'Danilo', 'Ognjen', 'Vasilije', 'Andrija', 'Dejan', 'Ivan',
  ];
  const lastNames = [
    'Jovanović', 'Petrović', 'Nikolić', 'Marković', 'Đorđević', 'Stojanović',
    'Ilić', 'Stanković', 'Pavlović', 'Milošević', 'Todorović', 'Popović',
    'Kovačević', 'Savić', 'Ristić', 'Lazić', 'Vasić', 'Krstić',
    'Milić', 'Simić', 'Tasić', 'Janković', 'Dimić',
  ];
  const roles: Array<[DetailedRole, number, number]> = [
    ['GOL', 0, 1], ['GOL', -3, 12], ['GOL', -5, 25],
    ['ZAG', 1, 4], ['ZAG', 0, 5], ['ZAG', -1, 6], ['ZAG', -2, 13],
    ['LAT', 0, 2], ['LAT', 0, 3], ['LAT', -2, 14], ['LAT', -3, 15],
    ['VOL', 1, 8], ['VOL', 0, 16], ['VOL', -2, 20],
    ['MEI', 1, 10], ['MEI', 0, 18], ['MEI', -1, 21], ['MEI', -2, 22],
    ['ATA', 1, 9], ['ATA', 0, 7], ['ATA', 0, 11], ['ATA', -1, 17], ['ATA', -2, 19],
  ];
  return roles.map(([role, delta, shirt], idx) => {
    const fn = firstNames[(seed * 7 + idx * 3) % firstNames.length];
    const ln = lastNames[(seed * 11 + idx * 5) % lastNames.length];
    const age = 20 + ((seed * 3 + idx * 2) % 12);
    return [`${fn} ${ln}`, role, baseOvr + delta, age, shirt, 'Sérvia'];
  });
}

export const SERBIA_COPA_EXTRA_2026: SerbiaCopaExtraClubData[] = [
  {
    id: 'eu_srb2_tsc',
    name: 'FK TSC Bačka Topola',
    shortName: 'TSC',
    reputation: 2,
    primaryColor: '#1E3A8A',
    stadiumName: 'TSC Arena',
    managerName: 'Jovan Damjanović',
    tierLevel: 2,
    players: makeSerbianExtraSquad(1, 68),
  },
  {
    id: 'eu_srb2_spartak',
    name: 'FK Spartak Subotica',
    shortName: 'Spartak Sub.',
    reputation: 2,
    primaryColor: '#2563EB',
    stadiumName: 'Gradski stadion Subotica',
    managerName: 'Vladimir Gaćinović',
    tierLevel: 2,
    players: makeSerbianExtraSquad(2, 66),
  },
  {
    id: 'eu_srb2_napredak',
    name: 'FK Napredak Kruševac',
    shortName: 'Napredak',
    reputation: 2,
    primaryColor: '#DC2626',
    stadiumName: 'Stadion Mladost Kruševac',
    managerName: 'Slavoljub Đorđević',
    tierLevel: 2,
    players: makeSerbianExtraSquad(3, 66),
  },
  {
    id: 'eu_srb2_javor',
    name: 'FK Javor-Matis',
    shortName: 'Javor',
    reputation: 2,
    primaryColor: '#111827',
    stadiumName: 'Stadion kraj Moravice',
    managerName: 'Radovan Ćurčić',
    tierLevel: 2,
    players: makeSerbianExtraSquad(4, 65),
  },
  {
    id: 'eu_srb2_vozdovac',
    name: 'FK Voždovac',
    shortName: 'Voždovac',
    reputation: 2,
    primaryColor: '#EF4444',
    stadiumName: 'Stadion Shopping Center',
    managerName: 'Dejan Đuričić',
    tierLevel: 2,
    players: makeSerbianExtraSquad(5, 65),
  },
  {
    id: 'eu_srb2_jedinstvo',
    name: 'FK Jedinstvo Ub',
    shortName: 'Jedinstvo Ub',
    reputation: 2,
    primaryColor: '#DC2626',
    stadiumName: 'Stadion Dragan Džajić',
    managerName: 'Uroš Matić',
    tierLevel: 2,
    players: makeSerbianExtraSquad(6, 65),
  },
  {
    id: 'eu_srb2_graficar',
    name: 'RFK Grafičar Beograd',
    shortName: 'Grafičar',
    reputation: 2,
    primaryColor: '#7C3AED',
    stadiumName: 'Stadion Rajko Mitić (aux)',
    managerName: 'Marko Neđić',
    tierLevel: 2,
    players: makeSerbianExtraSquad(7, 64),
  },
  {
    id: 'eu_srb2_metalac',
    name: 'FK Metalac Gornji Milanovac',
    shortName: 'Metalac',
    reputation: 2,
    primaryColor: '#1D4ED8',
    stadiumName: 'Stadion Metalac',
    managerName: 'Goran Janković',
    tierLevel: 2,
    players: makeSerbianExtraSquad(8, 64),
  },
  {
    id: 'eu_srb2_smederevo',
    name: 'FK Smederevo 1924',
    shortName: 'Smederevo',
    reputation: 2,
    primaryColor: '#1E40AF',
    stadiumName: 'Stadion Smederevo',
    managerName: 'Jovan Golić',
    tierLevel: 2,
    players: makeSerbianExtraSquad(9, 64),
  },
  {
    id: 'eu_srb2_dubocica',
    name: 'GFK Dubočica',
    shortName: 'Dubočica',
    reputation: 2,
    primaryColor: '#DC2626',
    stadiumName: 'Gradski stadion Dubočica',
    managerName: 'Miloš Stojanović',
    tierLevel: 2,
    players: makeSerbianExtraSquad(10, 63),
  },
  {
    id: 'eu_srb2_vrsac',
    name: 'OFK Vršac',
    shortName: 'OFK Vršac',
    reputation: 2,
    primaryColor: '#B91C1C',
    stadiumName: 'Gradski stadion Vršac',
    managerName: 'Igor Savić',
    tierLevel: 2,
    players: makeSerbianExtraSquad(11, 63),
  },
  {
    id: 'eu_srb2_borac',
    name: 'FK Borac 1926',
    shortName: 'Borac 1926',
    reputation: 2,
    primaryColor: '#DC2626',
    stadiumName: 'Stadion Borac Čačak',
    managerName: 'Darko Rakočević',
    tierLevel: 2,
    players: makeSerbianExtraSquad(12, 64),
  },
  {
    id: 'eu_srb2_loznica',
    name: 'FK Loznica',
    shortName: 'Loznica',
    reputation: 2,
    primaryColor: '#15803D',
    stadiumName: 'Stadion Lagator',
    managerName: 'Duško Obadović',
    tierLevel: 3,
    players: makeSerbianExtraSquad(13, 62),
  },
  {
    id: 'eu_srb2_bor',
    name: 'FK Bor 1919',
    shortName: 'Bor 1919',
    reputation: 1,
    primaryColor: '#0284C7',
    stadiumName: 'Stadion na Pirinčanoj',
    managerName: 'Nemanja Kovačević',
    tierLevel: 3,
    players: makeSerbianExtraSquad(14, 61),
  },
  {
    id: 'eu_srb2_proleter',
    name: 'FK Proleter 023',
    shortName: 'Proleter 023',
    reputation: 1,
    primaryColor: '#DC2626',
    stadiumName: 'Stadion Karađorđev park',
    managerName: 'Vladimir Buač',
    tierLevel: 3,
    players: makeSerbianExtraSquad(15, 61),
  },
  {
    id: 'eu_srb2_teleoptik',
    name: 'FK Teleoptik',
    shortName: 'Teleoptik',
    reputation: 2,
    primaryColor: '#2563EB',
    stadiumName: 'SC Partizan-Teleoptik',
    managerName: 'Strahinja Pandurović',
    tierLevel: 3,
    players: makeSerbianExtraSquad(16, 62),
  },
  {
    id: 'eu_srb2_kolubara',
    name: 'FK Kolubara',
    shortName: 'Kolubara',
    reputation: 2,
    primaryColor: '#16A34A',
    stadiumName: 'Stadion Kolubara',
    managerName: 'Veroljub Dukanac',
    tierLevel: 2,
    players: makeSerbianExtraSquad(17, 63),
  },
  {
    id: 'eu_srb2_rad',
    name: 'FK Rad Beograd',
    shortName: 'Rad Beograd',
    reputation: 2,
    primaryColor: '#0EA5E9',
    stadiumName: 'Stadion Kralj Petar I',
    managerName: 'Bogdan Korak',
    tierLevel: 2,
    players: makeSerbianExtraSquad(18, 63),
  },
];
