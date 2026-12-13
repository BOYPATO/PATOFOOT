import type { DetailedRole } from '../types/game';

export type JapanCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface JapanCopaExtraClubData {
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
  players: JapanCopaExtraPlayerTuple[];
}

function makeJapaneseExtraSquad(seed: number, baseOvr: number): JapanCopaExtraPlayerTuple[] {
  const firstNames = [
    'Haruto', 'Sota', 'Yuto', 'Riku', 'Ren', 'Kaito', 'Asahi', 'Minato',
    'Hiroto', 'Itsuki', 'Toma', 'Shota', 'Daiki', 'Kenta', 'Takuya', 'Yuki',
    'Ryo', 'Kazuki', 'Shun', 'Tatsuya', 'Keita', 'Sho', 'Naoki', 'Kosuke',
  ];
  const lastNames = [
    'Sato', 'Suzuki', 'Takahashi', 'Tanaka', 'Watanabe', 'Ito', 'Yamamoto', 'Nakamura',
    'Kobayashi', 'Kato', 'Yoshida', 'Yamada', 'Sasaki', 'Yamaguchi', 'Matsumoto', 'Inoue',
    'Kimura', 'Hayashi', 'Shimizu', 'Yamazaki', 'Mori', 'Abe', 'Ikeda', 'Hashimoto',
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
    return [`${fn} ${ln}`, role, baseOvr + delta, age, shirt, 'Japão'];
  });
}

/**
 * 17 clubes japoneses adicionais exclusivos da Copa do Imperador (Emperor's Cup).
 * Nota: Albirex Niigata, Shonan Bellmare e Yokohama FC já constam na J1 League (20 clubes),
 * totalizando 20 (J1) + 17 (extras) = 37 clubes únicos na copa (sem duplicação).
 */
export const JAPAN_COPA_EXTRA_2026: JapanCopaExtraClubData[] = [
  {
    id: 'wl_jpn_bla',
    name: 'Blaublitz Akita',
    shortName: 'Blaublitz Akita',
    initials: 'BLA',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Soyu Stadium',
    capacity: 20125,
    managerName: 'Ken Yoshida',
    players: makeJapaneseExtraSquad(1, 63),
  },
  {
    id: 'wl_jpn_ima',
    name: 'FC Imabari',
    shortName: 'FC Imabari',
    initials: 'IMA',
    reputation: 2,
    primaryColor: '#1e3a8a',
    secondaryColor: '#facc15',
    stadiumName: 'ASICS Satoyama Stadium',
    capacity: 5316,
    managerName: 'Keiji Kuraishi',
    players: makeJapaneseExtraSquad(2, 62),
  },
  {
    id: 'wl_jpn_fuj',
    name: 'Fujieda MYFC',
    shortName: 'Fujieda MYFC',
    initials: 'FUJ',
    reputation: 2,
    primaryColor: '#7e22ce',
    secondaryColor: '#ffffff',
    stadiumName: 'Fujieda Soccer Stadium',
    capacity: 10057,
    managerName: 'Daisuke Sudo',
    players: makeJapaneseExtraSquad(3, 63),
  },
  {
    id: 'wl_jpn_sap',
    name: 'Hokkaido Consadole Sapporo',
    shortName: 'Consadole Sapporo',
    initials: 'SAP',
    reputation: 3,
    primaryColor: '#dc2626',
    secondaryColor: '#111827',
    stadiumName: 'Daiwa House Premist Dome',
    capacity: 38794,
    managerName: 'Daiki Iwamasa',
    players: makeJapaneseExtraSquad(4, 66),
  },
  {
    id: 'wl_jpn_iwk',
    name: 'Iwaki FC',
    shortName: 'Iwaki FC',
    initials: 'IWK',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#1e3a8a',
    stadiumName: 'Hawaiians Stadium Iwaki',
    capacity: 5066,
    managerName: 'Yuzo Tamura',
    players: makeJapaneseExtraSquad(5, 63),
  },
  {
    id: 'wl_jpn_jub',
    name: 'Júbilo Iwata',
    shortName: 'Júbilo Iwata',
    initials: 'JUB',
    reputation: 3,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Yamaha Stadium',
    capacity: 15165,
    managerName: 'John Hutchinson',
    players: makeJapaneseExtraSquad(6, 66),
  },
  {
    id: 'wl_jpn_kat',
    name: 'Kataller Toyama',
    shortName: 'Kataller Toyama',
    initials: 'KAT',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#1e3a8a',
    stadiumName: 'Toyama Athletic Stadium',
    capacity: 25251,
    managerName: 'Michiharu Otagiri',
    players: makeJapaneseExtraSquad(7, 62),
  },
  {
    id: 'wl_jpn_mon',
    name: 'Montedio Yamagata',
    shortName: 'Montedio Yamagata',
    initials: 'MON',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    stadiumName: 'ND Soft Stadium Yamagata',
    capacity: 20315,
    managerName: 'Susumu Watanabe',
    players: makeJapaneseExtraSquad(8, 65),
  },
  {
    id: 'wl_jpn_oit',
    name: 'Oita Trinita',
    shortName: 'Oita Trinita',
    initials: 'OIT',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    stadiumName: 'Resonac Dome Oita',
    capacity: 40000,
    managerName: 'Tomohiro Katanosaka',
    players: makeJapaneseExtraSquad(9, 64),
  },
  {
    id: 'wl_jpn_omi',
    name: 'RB Omiya Ardija',
    shortName: 'Omiya Ardija',
    initials: 'OMI',
    reputation: 3,
    primaryColor: '#1e3a8a',
    secondaryColor: '#ea580c',
    stadiumName: 'NACK5 Stadium Omiya',
    capacity: 15491,
    managerName: 'Tetsu Nagasawa',
    players: makeJapaneseExtraSquad(10, 65),
  },
  {
    id: 'wl_jpn_sag',
    name: 'Sagan Tosu',
    shortName: 'Sagan Tosu',
    initials: 'SAG',
    reputation: 3,
    primaryColor: '#0284c7',
    secondaryColor: '#ec4899',
    stadiumName: 'Ekimae Real Estate Stadium',
    capacity: 24130,
    managerName: 'Akio Kogiku',
    players: makeJapaneseExtraSquad(11, 66),
  },
  {
    id: 'wl_jpn_teg',
    name: 'Tegevajaro Miyazaki',
    shortName: 'Tegevajaro',
    initials: 'TEG',
    reputation: 1,
    primaryColor: '#dc2626',
    secondaryColor: '#ec4899',
    stadiumName: 'Unilever Stadium Shintomi',
    capacity: 5360,
    managerName: 'Yuji Okuma',
    players: makeJapaneseExtraSquad(12, 60),
  },
  {
    id: 'wl_jpn_toc',
    name: 'Tochigi City',
    shortName: 'Tochigi City',
    initials: 'TOC',
    reputation: 1,
    primaryColor: '#111827',
    secondaryColor: '#facc15',
    stadiumName: 'City Football Station',
    capacity: 5129,
    managerName: 'Naoki Imaya',
    players: makeJapaneseExtraSquad(13, 61),
  },
  {
    id: 'wl_jpn_vor',
    name: 'Tokushima Vortis',
    shortName: 'Tokushima Vortis',
    initials: 'VOR',
    reputation: 2,
    primaryColor: '#1e3a8a',
    secondaryColor: '#15803d',
    stadiumName: 'Pocarisweat Stadium',
    capacity: 17924,
    managerName: 'Kosaku Masuda',
    players: makeJapaneseExtraSquad(14, 64),
  },
  {
    id: 'wl_jpn_van',
    name: 'Vanraure Hachinohe',
    shortName: 'Vanraure',
    initials: 'VAN',
    reputation: 1,
    primaryColor: '#15803d',
    secondaryColor: '#111827',
    stadiumName: 'Prifoods Stadium',
    capacity: 5124,
    managerName: 'Nobuhiro Ishizaki',
    players: makeJapaneseExtraSquad(15, 60),
  },
  {
    id: 'wl_jpn_veg',
    name: 'Vegalta Sendai',
    shortName: 'Vegalta Sendai',
    initials: 'VEG',
    reputation: 3,
    primaryColor: '#facc15',
    secondaryColor: '#1d4ed8',
    stadiumName: 'Yurtec Stadium Sendai',
    capacity: 19694,
    managerName: 'Yoshiro Moriyama',
    players: makeJapaneseExtraSquad(16, 65),
  },
  {
    id: 'wl_jpn_kof',
    name: 'Ventforet Kofu',
    shortName: 'Ventforet Kofu',
    initials: 'KOF',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#dc2626',
    stadiumName: 'JIT Recycle Ink Stadium',
    capacity: 17000,
    managerName: 'Shinji Otsuka',
    players: makeJapaneseExtraSquad(17, 64),
  },
];
