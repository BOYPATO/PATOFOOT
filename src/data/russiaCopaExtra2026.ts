import type { DetailedRole } from '../types/game';

export type RussiaCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface RussiaCopaExtraClubData {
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
  players: RussiaCopaExtraPlayerTuple[];
}

function makeRussianExtraSquad(seed: number, baseOvr: number): RussiaCopaExtraPlayerTuple[] {
  const firstNames = [
    'Aleksandr', 'Dmitri', 'Maksim', 'Sergei', 'Andrei', 'Aleksei', 'Artem', 'Ivan',
    'Kirill', 'Nikita', 'Ilya', 'Mikhail', 'Roman', 'Vladislav', 'Daniil', 'Pavel',
    'Yegor', 'Evgeni', 'Anton', 'Oleg', 'Igor', 'Denis', 'Vladimir', 'Timur',
  ];
  const lastNames = [
    'Ivanov', 'Smirnov', 'Kuznetsov', 'Popov', 'Vasiliev', 'Petrov', 'Sokolov', 'Mikhailov',
    'Novikov', 'Fedorov', 'Morozov', 'Volkov', 'Alekseev', 'Lebedev', 'Semenov', 'Egorov',
    'Pavlov', 'Kozlov', 'Stepanov', 'Nikolaev', 'Orlov', 'Andreev', 'Makarov', 'Zaitsev',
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
    return [`${fn} ${ln}`, role, baseOvr + delta, age, shirt, 'Rússia'];
  });
}

/**
 * 16 clubes russos adicionais exclusivos da Copa da Rússia (Russian Cup),
 * somando 16 (Premier Liga Russa) + 16 = 32 clubes conforme especificação do usuário.
 */
export const RUSSIA_COPA_EXTRA_2026: RussiaCopaExtraClubData[] = [
  {
    id: 'wl_rus_art',
    name: 'Arsenal Tula',
    shortName: 'Arsenal Tula',
    initials: 'ART',
    reputation: 3,
    primaryColor: '#dc2626',
    secondaryColor: '#facc15',
    stadiumName: 'Arsenal Stadium (Tula)',
    capacity: 19241,
    managerName: 'Aleksandr Storozhuk',
    players: makeRussianExtraSquad(1, 67),
  },
  {
    id: 'wl_rus_che',
    name: 'FC Chelyabinsk',
    shortName: 'Chelyabinsk',
    initials: 'CHE',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Central Stadium (Chelyabinsk)',
    capacity: 15000,
    managerName: 'Roman Pilipchuk',
    players: makeRussianExtraSquad(2, 62),
  },
  {
    id: 'wl_rus_kam',
    name: 'KAMAZ Naberezhnye Chelny',
    shortName: 'KamAZ',
    initials: 'KAM',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'KAMAZ Stadium',
    capacity: 6248,
    managerName: 'Ildar Akhmetzyanov',
    players: makeRussianExtraSquad(3, 63),
  },
  {
    id: 'wl_rus_len',
    name: 'FC Leningradets',
    shortName: 'Leningradets',
    initials: 'LEN',
    reputation: 2,
    primaryColor: '#1e3a8a',
    secondaryColor: '#38bdf8',
    stadiumName: 'Petrovsky Stadium',
    capacity: 21405,
    managerName: 'Vadim Evseev',
    players: makeRussianExtraSquad(4, 62),
  },
  {
    id: 'wl_rus_nef',
    name: 'Neftekhimik Nizhnekamsk',
    shortName: 'Neftekhimik',
    initials: 'NEF',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#111827',
    stadiumName: 'Neftekhimik Stadium',
    capacity: 3200,
    managerName: 'Kirill Novikov',
    players: makeRussianExtraSquad(5, 64),
  },
  {
    id: 'wl_rus_pnn',
    name: 'Pari Nizhny Novgorod',
    shortName: 'Pari NN',
    initials: 'PNN',
    reputation: 3,
    primaryColor: '#1e3a8a',
    secondaryColor: '#38bdf8',
    stadiumName: 'Nizhny Novgorod Stadium',
    capacity: 44899,
    managerName: 'Viktor Goncharenko',
    players: makeRussianExtraSquad(6, 68),
  },
  {
    id: 'wl_rus_rot',
    name: 'Rotor Volgograd',
    shortName: 'Rotor',
    initials: 'ROT',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#38bdf8',
    stadiumName: 'Volgograd Arena',
    capacity: 45568,
    managerName: 'Denis Boyarintsev',
    players: makeRussianExtraSquad(7, 65),
  },
  {
    id: 'wl_rus_ska',
    name: 'SKA-Khabarovsk',
    shortName: 'SKA-Khabarovsk',
    initials: 'SKA',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#1e3a8a',
    stadiumName: 'Lenin Stadium (Khabarovsk)',
    capacity: 15200,
    managerName: 'Aleksei Poddubsky',
    players: makeRussianExtraSquad(8, 64),
  },
  {
    id: 'wl_rus_shi',
    name: 'Shinnik Yaroslavl',
    shortName: 'Shinnik',
    initials: 'SHI',
    reputation: 2,
    primaryColor: '#111827',
    secondaryColor: '#1d4ed8',
    stadiumName: 'Shinnik Stadium',
    capacity: 22990,
    managerName: 'Dmitri Cheryshev',
    players: makeRussianExtraSquad(9, 64),
  },
  {
    id: 'wl_rus_soc',
    name: 'PFC Sochi',
    shortName: 'Sochi',
    initials: 'SOC',
    reputation: 3,
    primaryColor: '#0284c7',
    secondaryColor: '#1e3a8a',
    stadiumName: 'Fisht Olympic Stadium',
    capacity: 45994,
    managerName: 'Robert Moreno',
    players: makeRussianExtraSquad(10, 68),
  },
  {
    id: 'wl_rus_sks',
    name: 'Spartak Kostroma',
    shortName: 'Spartak Kostroma',
    initials: 'SKS',
    reputation: 1,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Urozhay Stadium',
    capacity: 4000,
    managerName: 'Sergei Bondar',
    players: makeRussianExtraSquad(11, 61),
  },
  {
    id: 'wl_rus_tek',
    name: 'Tekstilshchik Ivanovo',
    shortName: 'Tekstilshchik',
    initials: 'TEK',
    reputation: 1,
    primaryColor: '#dc2626',
    secondaryColor: '#111827',
    stadiumName: 'Tekstilshchik Stadium',
    capacity: 9565,
    managerName: 'Dmitri Kirichenko',
    players: makeRussianExtraSquad(12, 61),
  },
  {
    id: 'wl_rus_tor',
    name: 'Torpedo Moscow',
    shortName: 'Torpedo Moscow',
    initials: 'TOR',
    reputation: 3,
    primaryColor: '#111827',
    secondaryColor: '#ffffff',
    stadiumName: 'Arena Khimki',
    capacity: 18636,
    managerName: 'Oleg Kononov',
    players: makeRussianExtraSquad(13, 67),
  },
  {
    id: 'wl_rus_vel',
    name: 'Veles Moscow',
    shortName: 'Veles',
    initials: 'VEL',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#1e3a8a',
    stadiumName: 'Avangard Stadium (Domodedovo)',
    capacity: 5503,
    managerName: 'Kirill Alshevsky',
    players: makeRussianExtraSquad(14, 62),
  },
  {
    id: 'wl_rus_vol',
    name: 'Volga Ulyanovsk',
    shortName: 'Volga Ulyanovsk',
    initials: 'VOL',
    reputation: 2,
    primaryColor: '#facc15',
    secondaryColor: '#111827',
    stadiumName: 'Trud Stadium (Ulyanovsk)',
    capacity: 8300,
    managerName: 'Mikhail Belov',
    players: makeRussianExtraSquad(15, 62),
  },
  {
    id: 'wl_rus_yen',
    name: 'Yenisey Krasnoyarsk',
    shortName: 'Yenisey',
    initials: 'YEN',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#1d4ed8',
    stadiumName: 'Central Stadium (Krasnoyarsk)',
    capacity: 15000,
    managerName: 'Andrei Tikhonov',
    players: makeRussianExtraSquad(16, 65),
  },
];
