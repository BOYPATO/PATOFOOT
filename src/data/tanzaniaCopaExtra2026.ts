import type { DetailedRole } from '../types/game';
import { pickTanzaniaPlayersWithPhotos } from '../utils/soccerWikiTanzaniaEngine';

export type TanzaniaCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface TanzaniaCopaExtraClubData {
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
  players: TanzaniaCopaExtraPlayerTuple[];
}

function makeTanzaniaExtraSquad(
  clubId: string,
  baseOvr: number
): TanzaniaCopaExtraPlayerTuple[] {
  const roles: Array<[DetailedRole, number, number]> = [
    ['GOL', 0, 1], ['GOL', -3, 21], ['GOL', -5, 31],
    ['ZAG', 1, 4], ['ZAG', 0, 5], ['ZAG', -1, 6], ['ZAG', -2, 15],
    ['LAT', 0, 2], ['LAT', 0, 3], ['LAT', -2, 14], ['LAT', -3, 22],
    ['VOL', 1, 8], ['VOL', 0, 16], ['VOL', -2, 20],
    ['MEI', 1, 10], ['MEI', 0, 18], ['MEI', -1, 24], ['MEI', -2, 27],
    ['ATA', 1, 9], ['ATA', 0, 7], ['ATA', 0, 11], ['ATA', -1, 17], ['ATA', -2, 19],
  ];
  const usedIds = new Set<number>();
  const seed = clubId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const picked = pickTanzaniaPlayersWithPhotos(roles.length, seed, usedIds);
  return roles.map(([role, delta, shirt], idx) => {
    const p = picked[idx];
    const age = 19 + ((seed + idx * 3) % 14);
    const name = p?.name || `Jogador ${clubId.toUpperCase()} ${idx + 1}`;
    return [name, role, Math.max(54, Math.min(68, baseOvr + delta)), age, shirt, 'Tanzânia'];
  });
}

/**
 * 16 clubes da Championship / regionais exclusivos da Copa da Tanzânia (Federation Cup),
 * somando 16 (Tanzanian Premier League) + 16 = 32 clubes.
 */
export const TANZANIA_COPA_EXTRA_2026: TanzaniaCopaExtraClubData[] = [
  {
    id: 'wl_tan_ban',
    name: 'Bandari FC (Bandari Tanzania)',
    shortName: 'Bandari FC',
    initials: 'BAN',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Mtwara Nangwanda Sijaona Stadium',
    capacity: 15000,
    managerName: 'Hemed Suleiman',
    players: makeTanzaniaExtraSquad('wl_tan_ban', 59),
  },
  {
    id: 'wl_tan_big',
    name: 'Bigman FC',
    shortName: 'Bigman FC',
    initials: 'BIG',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Ilulu Stadium',
    capacity: 8000,
    managerName: 'Juma Mwambusi',
    players: makeTanzaniaExtraSquad('wl_tan_big', 59),
  },
  {
    id: 'wl_tan_gun',
    name: 'Gunners FC',
    shortName: 'Gunners FC',
    initials: 'GUN',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#111111',
    stadiumName: 'Jamhuri Stadium (Dodoma)',
    capacity: 10000,
    managerName: 'Athumani Bilali',
    players: makeTanzaniaExtraSquad('wl_tan_gun', 59),
  },
  {
    id: 'wl_tan_iaa',
    name: 'IAA SC',
    shortName: 'IAA SC',
    initials: 'IAA',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Sheikh Amri Abeid Stadium',
    capacity: 20000,
    managerName: 'Zuberi Katwila',
    players: makeTanzaniaExtraSquad('wl_tan_iaa', 59),
  },
  {
    id: 'wl_tan_kng',
    name: 'KenGold SC',
    shortName: 'KenGold SC',
    initials: 'KNG',
    reputation: 2,
    primaryColor: '#facc15',
    secondaryColor: '#111111',
    stadiumName: 'Sokoine Stadium',
    capacity: 10000,
    managerName: 'Fikiri Elias',
    players: makeTanzaniaExtraSquad('wl_tan_kng', 61),
  },
  {
    id: 'wl_tan_kig',
    name: 'Kigamboni United FC',
    shortName: 'Kigamboni Utd',
    initials: 'KIG',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Uhuru Stadium',
    capacity: 23000,
    managerName: 'Abdallah Kibadeni',
    players: makeTanzaniaExtraSquad('wl_tan_kig', 59),
  },
  {
    id: 'wl_tan_kmc',
    name: 'Kinondoni Municipal Council FC (KMC)',
    shortName: 'KMC FC',
    initials: 'KMC',
    reputation: 2,
    primaryColor: '#facc15',
    secondaryColor: '#1d4ed8',
    stadiumName: 'KMC Complex (Mwenge)',
    capacity: 10000,
    managerName: 'Kally Ongala',
    players: makeTanzaniaExtraSquad('wl_tan_kmc', 63),
  },
  {
    id: 'wl_tan_mbu',
    name: 'Mbuni FC',
    shortName: 'Mbuni FC',
    initials: 'MBU',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#facc15',
    stadiumName: 'Sheikh Amri Abeid Stadium',
    capacity: 20000,
    managerName: 'Leonard Budeba',
    players: makeTanzaniaExtraSquad('wl_tan_mbu', 60),
  },
  {
    id: 'wl_tan_mti',
    name: 'Mtibwa Sugar SC',
    shortName: 'Mtibwa Sugar',
    initials: 'MTI',
    reputation: 3,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Manungu Stadium',
    capacity: 10000,
    managerName: 'Amani Josiah',
    players: makeTanzaniaExtraSquad('wl_tan_mti', 63),
  },
  {
    id: 'wl_tan_rhi',
    name: 'Rhino Rangers FC',
    shortName: 'Rhino Rangers',
    initials: 'RHI',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#111111',
    stadiumName: 'Ali Hassan Mwinyi Stadium',
    capacity: 15000,
    managerName: 'Sebastian Nkoma',
    players: makeTanzaniaExtraSquad('wl_tan_rhi', 60),
  },
  {
    id: 'wl_tan_son',
    name: 'Songea United FC',
    shortName: 'Songea United',
    initials: 'SON',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Majimaji Stadium',
    capacity: 15000,
    managerName: 'Charles Mkwasa',
    players: makeTanzaniaExtraSquad('wl_tan_son', 60),
  },
  {
    id: 'wl_tan_std',
    name: 'Stand United FC',
    shortName: 'Stand United',
    initials: 'STD',
    reputation: 2,
    primaryColor: '#ea580c',
    secondaryColor: '#111111',
    stadiumName: 'CCM Kambarage Stadium',
    capacity: 10000,
    managerName: 'Patrick Liewig',
    players: makeTanzaniaExtraSquad('wl_tan_std', 61),
  },
  {
    id: 'wl_tan_tab',
    name: 'Tabora United FC (antigo Mbeya Kwanza)',
    shortName: 'Tabora United',
    initials: 'TAB',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Ali Hassan Mwinyi Stadium',
    capacity: 15000,
    managerName: 'Anicet Kiazmak',
    players: makeTanzaniaExtraSquad('wl_tan_tab', 61),
  },
  {
    id: 'wl_tan_tap',
    name: 'Tanzania Prisons SC',
    shortName: 'Tanzania Prisons',
    initials: 'TAP',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Sokoine Stadium',
    capacity: 10000,
    managerName: 'Ahmad Ally',
    players: makeTanzaniaExtraSquad('wl_tan_tap', 62),
  },
  {
    id: 'wl_tan_tma',
    name: 'TMA Stars FC',
    shortName: 'TMA Stars',
    initials: 'TMA',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#facc15',
    stadiumName: 'Sheikh Amri Abeid Stadium',
    capacity: 20000,
    managerName: 'Maka Mwalwisi',
    players: makeTanzaniaExtraSquad('wl_tan_tma', 60),
  },
  {
    id: 'wl_tan_trc',
    name: 'Transit Camp FC',
    shortName: 'Transit Camp',
    initials: 'TRC',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Mabatini Stadium',
    capacity: 8000,
    managerName: 'Hassan Banyai',
    players: makeTanzaniaExtraSquad('wl_tan_trc', 60),
  },
];
