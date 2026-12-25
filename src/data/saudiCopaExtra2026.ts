import type { DetailedRole } from '../types/game';

export type SaudiCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface SaudiCopaExtraClubData {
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
  players: SaudiCopaExtraPlayerTuple[];
}

function makeSaudiExtraSquad(seed: number, baseOvr: number): SaudiCopaExtraPlayerTuple[] {
  const firstNames = [
    'Mohammed', 'Abdullah', 'Fahad', 'Khalid', 'Salman', 'Nawaf', 'Saad', 'Faisal',
    'Sultan', 'Turki', 'Nasser', 'Omar', 'Tariq', 'Majed', 'Bader', 'Yasser',
    'Abdulrahman', 'Hamad', 'Riyadh', 'Ziad', 'Hassan', 'Ali', 'Ibrahim', 'Ahmed',
  ];
  const lastNames = [
    'Al-Qahtani', 'Al-Harbi', 'Al-Ghamdi', 'Al-Otaibi', 'Al-Zahrani', 'Al-Shahrani', 'Al-Dawsari', 'Al-Mutairi',
    'Al-Subaie', 'Al-Shehri', 'Al-Bishi', 'Al-Anazi', 'Al-Shammari', 'Al-Dosari', 'Al-Juhani', 'Al-Sulaiman',
    'Al-Ghanam', 'Al-Amri', 'Al-Malki', 'Al-Rashidi', 'Al-Hazazi', 'Al-Asiri', 'Al-Khaibari', 'Al-Najei',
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
    return [`${fn} ${ln}`, role, baseOvr + delta, age, shirt, 'Arábia Saudita'];
  });
}

/**
 * 18 clubes sauditas adicionais exclusivos da Copa do Rei Saudita (King's Cup),
 * somando 18 (Saudi Pro League) + 18 = 36 clubes conforme especificação do usuário.
 */
export const SAUDI_COPA_EXTRA_2026: SaudiCopaExtraClubData[] = [
  {
    id: 'wl_sau_ada',
    name: 'Al-Adalah FC',
    shortName: 'Al-Adalah',
    initials: 'ADA',
    reputation: 2,
    primaryColor: '#1e3a8a',
    secondaryColor: '#dc2626',
    stadiumName: 'Prince Abdullah bin Jalawi Stadium',
    capacity: 26000,
    managerName: 'Martin Sevela',
    players: makeSaudiExtraSquad(1, 65),
  },
  {
    id: 'wl_sau_anw',
    name: 'Al-Anwar Club',
    shortName: 'Al-Anwar',
    initials: 'ANW',
    reputation: 1,
    primaryColor: '#facc15',
    secondaryColor: '#15803d',
    stadiumName: 'Al-Anwar Club Stadium',
    capacity: 8000,
    managerName: 'Tariq Al-Sayed',
    players: makeSaudiExtraSquad(2, 60),
  },
  {
    id: 'wl_sau_buk',
    name: 'Al-Bukayriyah FC',
    shortName: 'Al-Bukayriyah',
    initials: 'BUK',
    reputation: 2,
    primaryColor: '#7e22ce',
    secondaryColor: '#ffffff',
    stadiumName: 'Al-Bukayriyah Club Stadium',
    capacity: 5000,
    managerName: 'Khaled Al-Atawi',
    players: makeSaudiExtraSquad(3, 63),
  },
  {
    id: 'wl_sau_jab',
    name: 'Al-Jabalain FC',
    shortName: 'Al-Jabalain',
    initials: 'JAB',
    reputation: 2,
    primaryColor: '#78350f',
    secondaryColor: '#ffffff',
    stadiumName: 'Prince Abdul Aziz bin Masaad Stadium',
    capacity: 12250,
    managerName: 'Jorge Mendonça',
    players: makeSaudiExtraSquad(4, 64),
  },
  {
    id: 'wl_sau_jan',
    name: 'Al-Jandal SC',
    shortName: 'Al-Jandal',
    initials: 'JAN',
    reputation: 1,
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    stadiumName: 'Al-Jouf University Stadium',
    capacity: 8500,
    managerName: 'Ziad Al-Afaliq',
    players: makeSaudiExtraSquad(5, 62),
  },
  {
    id: 'wl_sau_jee',
    name: 'Al-Jeel Club',
    shortName: 'Al-Jeel',
    initials: 'JEE',
    reputation: 1,
    primaryColor: '#dc2626',
    secondaryColor: '#111827',
    stadiumName: 'Prince Abdullah bin Jalawi Stadium',
    capacity: 26000,
    managerName: 'Hussain Al-Khosafi',
    players: makeSaudiExtraSquad(6, 61),
  },
  {
    id: 'wl_sau_naj',
    name: 'Al-Najma SC',
    shortName: 'Al-Najma',
    initials: 'NAJ',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#111827',
    stadiumName: 'Department of Education Stadium',
    capacity: 10000,
    managerName: 'Mario Silva',
    players: makeSaudiExtraSquad(7, 64),
  },
  {
    id: 'wl_sau_okh',
    name: 'Al-Okhdood Club',
    shortName: 'Al-Okhdood',
    initials: 'OKH',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Prince Hathloul bin Abdulaziz Stadium',
    capacity: 12000,
    managerName: 'Stjepan Tomas',
    players: makeSaudiExtraSquad(8, 66),
  },
  {
    id: 'wl_sau_oro',
    name: 'Al-Orobah FC',
    shortName: 'Al-Orobah',
    initials: 'ORO',
    reputation: 2,
    primaryColor: '#facc15',
    secondaryColor: '#15803d',
    stadiumName: 'Al-Orobah Club Stadium',
    capacity: 6000,
    managerName: 'Adnan Hamad',
    players: makeSaudiExtraSquad(9, 65),
  },
  {
    id: 'wl_sau_rae',
    name: 'Al-Raed SFC',
    shortName: 'Al-Raed',
    initials: 'RAE',
    reputation: 3,
    primaryColor: '#dc2626',
    secondaryColor: '#111827',
    stadiumName: 'King Abdullah Sport City Stadium',
    capacity: 25000,
    managerName: 'Igor Jovićević',
    players: makeSaudiExtraSquad(10, 67),
  },
  {
    id: 'wl_sau_saq',
    name: 'Al-Saqer FC',
    shortName: 'Al-Saqer',
    initials: 'SAQ',
    reputation: 1,
    primaryColor: '#1e3a8a',
    secondaryColor: '#dc2626',
    stadiumName: 'Al-Saqer Club Stadium',
    capacity: 6000,
    managerName: 'Khalid Al-Qahtani',
    players: makeSaudiExtraSquad(11, 60),
  },
  {
    id: 'wl_sau_tai',
    name: 'Al-Tai FC',
    shortName: 'Al-Tai',
    initials: 'TAI',
    reputation: 2,
    primaryColor: '#111827',
    secondaryColor: '#ffffff',
    stadiumName: 'Prince Abdul Aziz bin Masaad Stadium',
    capacity: 12250,
    managerName: 'Aleksandar Ilić',
    players: makeSaudiExtraSquad(12, 65),
  },
  {
    id: 'wl_sau_ula',
    name: 'Al-Ula FC',
    shortName: 'Al-Ula',
    initials: 'ULA',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#facc15',
    stadiumName: 'Prince Mohammed bin Abdulaziz Stadium',
    capacity: 24000,
    managerName: 'Josep Clotet',
    players: makeSaudiExtraSquad(13, 64),
  },
  {
    id: 'wl_sau_weh',
    name: 'Al-Wehda FC',
    shortName: 'Al-Wehda',
    initials: 'WEH',
    reputation: 3,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'King Abdul Aziz Stadium',
    capacity: 38000,
    managerName: 'Bogdan Andone',
    players: makeSaudiExtraSquad(14, 67),
  },
  {
    id: 'wl_sau_zul',
    name: 'Al-Zulfi FC',
    shortName: 'Al-Zulfi',
    initials: 'ZUL',
    reputation: 1,
    primaryColor: '#ea580c',
    secondaryColor: '#111827',
    stadiumName: 'Al-Zulfi Club Stadium',
    capacity: 6000,
    managerName: 'Sami Al-Jaber',
    players: makeSaudiExtraSquad(15, 61),
  },
  {
    id: 'wl_sau_dam',
    name: 'Damac FC',
    shortName: 'Damac',
    initials: 'DAM',
    reputation: 3,
    primaryColor: '#dc2626',
    secondaryColor: '#facc15',
    stadiumName: 'Prince Sultan bin Abdulaziz Stadium',
    capacity: 20000,
    managerName: 'Cosmin Contra',
    players: makeSaudiExtraSquad(16, 68),
  },
  {
    id: 'wl_sau_haj',
    name: 'Hajer FC',
    shortName: 'Hajer',
    initials: 'HAJ',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Hajer Club Stadium',
    capacity: 12000,
    managerName: 'Mazen Al-Balawi',
    players: makeSaudiExtraSquad(17, 63),
  },
  {
    id: 'wl_sau_jed',
    name: 'Jeddah SC',
    shortName: 'Jeddah',
    initials: 'JED',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#dc2626',
    stadiumName: 'Prince Abdullah Al-Faisal Stadium',
    capacity: 27000,
    managerName: 'Faisal Al-Ghamdi',
    players: makeSaudiExtraSquad(18, 63),
  },
];
