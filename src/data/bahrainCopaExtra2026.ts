import type { DetailedRole } from '../types/game';

export type BahrainCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface BahrainCopaExtraClubData {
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
  players: BahrainCopaExtraPlayerTuple[];
}

const BAHRAINI_FIRST_NAMES = [
  'Ali', 'Hassan', 'Hussein', 'Mohamed', 'Ahmed', 'Sayed', 'Mahdi', 'Jasim',
  'Abdulla', 'Salman', 'Ebrahim', 'Yusuf', 'Khalid', 'Nasser', 'Hamza', 'Faisal',
  'Rashed', 'Isa', 'Kamil', 'Saud', 'Talal', 'Omar', 'Bader', 'Majed',
];

const BAHRAINI_LAST_NAMES = [
  'Al-Khalifa', 'Al-Dossari', 'Al-Hammadi', 'Al-Bannai', 'Al-Aswad', 'Marhoon',
  'Abduljabbar', 'Al-Malki', 'Al-Saffar', 'Al-Saeed', 'Al-Hayam', 'Madan',
  'Al-Humaidan', 'Al-Rumaithi', 'Al-Khatal', 'Al-Shaikh', 'Al-Mahmeed', 'Al-Bahrani',
];

function makeBahrainExtraSquad(clubId: string, baseOvr: number): BahrainCopaExtraPlayerTuple[] {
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
    const first = BAHRAINI_FIRST_NAMES[(seed + idx * 5) % BAHRAINI_FIRST_NAMES.length];
    const last = BAHRAINI_LAST_NAMES[(seed + idx * 7) % BAHRAINI_LAST_NAMES.length];
    const age = 19 + ((seed + idx * 3) % 14);
    return [`${first} ${last}`, role, Math.max(52, Math.min(68, baseOvr + delta)), age, shirt, 'Bahrein'];
  });
}

/**
 * 4 clubes convidados exclusivos da Copa do Bahrein (Bahrain King's Cup),
 * somando 12 (Bahrain Premier League) + 4 = 16 clubes conforme especificação do usuário.
 */
export const BAHRAIN_COPA_EXTRA_2026: BahrainCopaExtraClubData[] = [
  {
    id: 'wl_bhr_tad',
    name: 'Al-Tadamun Buri',
    shortName: 'Al-Tadamun',
    initials: 'TAD',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Buri Sports Ground',
    capacity: 5000,
    managerName: 'Marjan Eid',
    players: makeBahrainExtraSquad('wl_bhr_tad', 56),
  },
  {
    id: 'wl_bhr_bah',
    name: 'Bahrain SC',
    shortName: 'Bahrain SC',
    initials: 'BAH',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#111827',
    stadiumName: 'Al Muharraq Stadium',
    capacity: 15000,
    managerName: 'Hisham Al-Malki',
    players: makeBahrainExtraSquad('wl_bhr_bah', 59),
  },
  {
    id: 'wl_bhr_bud',
    name: 'Budaiya Club',
    shortName: 'Budaiya',
    initials: 'BUD',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Hamad Town Stadium',
    capacity: 10000,
    managerName: 'Mohamed Adnan',
    players: makeBahrainExtraSquad('wl_bhr_bud', 58),
  },
  {
    id: 'wl_bhr_bur',
    name: 'Buri CSC',
    shortName: 'Buri CSC',
    initials: 'BUR',
    reputation: 2,
    primaryColor: '#ea580c',
    secondaryColor: '#111827',
    stadiumName: 'Buri Sports Ground',
    capacity: 5000,
    managerName: 'Jasim Al-Hayam',
    players: makeBahrainExtraSquad('wl_bhr_bur', 55),
  },
];
