import type { DetailedRole } from '../types/game';

export type ChinaCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface ChinaCopaExtraClubData {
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
  logoUrl: string;
  players: ChinaCopaExtraPlayerTuple[];
}

function makeChineseExtraSquad(seed: number, baseOvr: number): ChinaCopaExtraPlayerTuple[] {
  const firstNames = [
    'Wei', 'Lei', 'Jun', 'Yang', 'Yong', 'Jie', 'Hao', 'Tao',
    'Chao', 'Peng', 'Qiang', 'Bo', 'Ming', 'Bin', 'Xiang', 'Gang',
    'Yuning', 'Linpeng', 'Shihao', 'Xiuwei', 'Zhenao', 'Tianyi', 'Haoyang', 'Shenglong',
  ];
  const lastNames = [
    'Wang', 'Li', 'Zhang', 'Liu', 'Chen', 'Yang', 'Zhao', 'Huang',
    'Zhou', 'Wu', 'Xu', 'Sun', 'Hu', 'Zhu', 'Gao', 'Lin',
    'He', 'Guo', 'Ma', 'Luo', 'Liang', 'Song', 'Zheng', 'Xie',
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
    return [`${fn} ${ln}`, role, baseOvr + delta, age, shirt, 'China'];
  });
}

/**
 * 16 clubes chineses adicionais exclusivos da Copa da China (Chinese FA Cup),
 * somando 16 (Chinese Super League) + 16 = 32 clubes conforme especificação oficial do usuário.
 */
export const CHINA_COPA_EXTRA_2026: ChinaCopaExtraClubData[] = [
  {
    id: 'wl_chn_ccy',
    name: 'Changchun Yatai',
    shortName: 'Changchun Yatai',
    initials: 'CCY',
    reputation: 3,
    primaryColor: '#dc2626',
    secondaryColor: '#facc15',
    stadiumName: 'Changchun Stadium',
    capacity: 38500,
    managerName: 'Xie Hui',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/1152.png',
    players: makeChineseExtraSquad(1, 66),
  },
  {
    id: 'wl_chn_dlk',
    name: "Dalian K'un City",
    shortName: "Dalian K'un City",
    initials: 'DLK',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    stadiumName: 'Jinzhou Stadium',
    capacity: 30776,
    managerName: 'Zhao Fayin',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/6674.png',
    players: makeChineseExtraSquad(2, 62),
  },
  {
    id: 'wl_chn_fsn',
    name: 'Foshan Nanshi',
    shortName: 'Foshan Nanshi',
    initials: 'FSN',
    reputation: 2,
    primaryColor: '#ea580c',
    secondaryColor: '#111827',
    stadiumName: 'Nanhai Sports Center',
    capacity: 20000,
    managerName: 'Victor Torres',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/6285.png',
    players: makeChineseExtraSquad(3, 62),
  },
  {
    id: 'wl_chn_gzp',
    name: 'Guangdong GZ-Power',
    shortName: 'GZ-Power',
    initials: 'GZP',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#dc2626',
    stadiumName: 'Yuexiushan Stadium',
    capacity: 18000,
    managerName: 'Li Bing',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/6336.png',
    players: makeChineseExtraSquad(4, 63),
  },
  {
    id: 'wl_chn_gua',
    name: 'Guangxi Hengchen',
    shortName: 'Guangxi Hengchen',
    initials: 'GUA',
    reputation: 1,
    primaryColor: '#15803d',
    secondaryColor: '#facc15',
    stadiumName: 'Guangxi Sports Center',
    capacity: 60000,
    managerName: 'Wang Jun',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/7060.png',
    players: makeChineseExtraSquad(5, 60),
  },
  {
    id: 'wl_chn_dnu',
    name: 'Jiangxi Dingnan United',
    shortName: 'Dingnan United',
    initials: 'DNU',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Dingnan Youth Football Center',
    capacity: 12000,
    managerName: 'Liu Jian',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/4303.png',
    players: makeChineseExtraSquad(6, 61),
  },
  {
    id: 'wl_chn_mzh',
    name: 'Meizhou Hakka',
    shortName: 'Meizhou Hakka',
    initials: 'MZH',
    reputation: 3,
    primaryColor: '#dc2626',
    secondaryColor: '#1d4ed8',
    stadiumName: 'Huitang Stadium',
    capacity: 27000,
    managerName: 'Milan Ristic',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/3912.png',
    players: makeChineseExtraSquad(7, 65),
  },
  {
    id: 'wl_chn_nan',
    name: 'Nanjing City',
    shortName: 'Nanjing City',
    initials: 'NAN',
    reputation: 2,
    primaryColor: '#1e3a8a',
    secondaryColor: '#38bdf8',
    stadiumName: 'Wutaishan Stadium',
    capacity: 18500,
    managerName: 'Zhang Xiaofeng',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/5604.png',
    players: makeChineseExtraSquad(8, 63),
  },
  {
    id: 'wl_chn_ntz',
    name: 'Nantong Zhiyun',
    shortName: 'Nantong Zhiyun',
    initials: 'NTZ',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Rugao Olympic Sports Center',
    capacity: 25000,
    managerName: 'David Patricio',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/4378.png',
    players: makeChineseExtraSquad(9, 64),
  },
  {
    id: 'wl_chn_nbp',
    name: 'Ningbo Professional',
    shortName: 'Ningbo Prof.',
    initials: 'NBP',
    reputation: 2,
    primaryColor: '#0f172a',
    secondaryColor: '#facc15',
    stadiumName: 'Ningbo Sports Center',
    capacity: 20000,
    managerName: 'Zhou Lin',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/5960.png',
    players: makeChineseExtraSquad(10, 61),
  },
  {
    id: 'wl_chn_sxu',
    name: 'Shaanxi Union',
    shortName: 'Shaanxi Union',
    initials: 'SXU',
    reputation: 2,
    primaryColor: '#b91c1c',
    secondaryColor: '#facc15',
    stadiumName: 'Weinan Sports Center',
    capacity: 32000,
    managerName: 'Oscar Cespedes',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/6338.png',
    players: makeChineseExtraSquad(11, 63),
  },
  {
    id: 'wl_chn_szj',
    name: 'Shenzhen Juniors',
    shortName: 'Shenzhen Juniors',
    initials: 'SZJ',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#facc15',
    stadiumName: 'Baoan Stadium',
    capacity: 40000,
    managerName: 'Zhang Jun',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/6335.png',
    players: makeChineseExtraSquad(12, 62),
  },
  {
    id: 'wl_chn_shg',
    name: 'Shijiazhuang Gongfu',
    shortName: 'Shijiazhuang',
    initials: 'SHG',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Yutong International Sports Center',
    capacity: 29000,
    managerName: 'Juan Carlos',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/5959.png',
    players: makeChineseExtraSquad(13, 63),
  },
  {
    id: 'wl_chn_szd',
    name: 'Suzhou Dongwu',
    shortName: 'Suzhou Dongwu',
    initials: 'SZD',
    reputation: 2,
    primaryColor: '#facc15',
    secondaryColor: '#111827',
    stadiumName: 'Suzhou Olympic Sports Center',
    capacity: 45000,
    managerName: 'Kim Dae-eui',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/4876.png',
    players: makeChineseExtraSquad(14, 62),
  },
  {
    id: 'wl_chn_wxw',
    name: 'Wuxi Wugo',
    shortName: 'Wuxi Wugo',
    initials: 'WXW',
    reputation: 2,
    primaryColor: '#1e3a8a',
    secondaryColor: '#dc2626',
    stadiumName: 'Wuxi Sports Center',
    capacity: 28000,
    managerName: 'Li Yi',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/6043.png',
    players: makeChineseExtraSquad(15, 61),
  },
  {
    id: 'wl_chn_ybl',
    name: 'Yanbian Longding',
    shortName: 'Yanbian Longding',
    initials: 'YBL',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Yanji Nationwide Fitness Center',
    capacity: 30000,
    managerName: 'Kim Bong-gil',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/2618.png',
    players: makeChineseExtraSquad(16, 62),
  },
];
