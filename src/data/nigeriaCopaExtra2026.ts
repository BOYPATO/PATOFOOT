import type { DetailedRole } from '../types/game';
import { pickNigeriaPlayersWithPhotos } from '../utils/soccerWikiNigeriaEngine';

export type NigeriaCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface NigeriaCopaExtraClubData {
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
  players: NigeriaCopaExtraPlayerTuple[];
}

function makeNigeriaExtraSquad(
  clubId: string,
  baseOvr: number
): NigeriaCopaExtraPlayerTuple[] {
  const roles: Array<[DetailedRole, number, number]> = [
    ['GOL', 0, 1], ['GOL', -3, 21], ['GOL', -5, 31],
    ['ZAG', 1, 4], ['ZAG', 0, 5], ['ZAG', -1, 6], ['ZAG', -2, 15],
    ['LAT', 0, 2], ['LAT', 0, 3], ['LAT', -2, 14], ['LAT', -3, 22],
    ['VOL', 1, 8], ['VOL', 0, 16], ['VOL', -2, 20],
    ['MEI', 1, 10], ['MEI', 0, 18], ['MEI', -1, 24], ['MEI', -2, 27],
    ['ATA', 1, 9], ['ATA', 0, 7], ['ATA', 0, 11], ['ATA', -1, 17], ['ATA', -2, 19],
  ];
  const usedIds = new Set<number>();
  const seed = clubId.split('').reduce((acc, ch, i) => acc + ch.charCodeAt(0) * (i + 7), 0);
  const picked = pickNigeriaPlayersWithPhotos(roles.length, seed, usedIds);
  return roles.map(([role, delta, shirt], idx) => {
    const p = picked[idx];
    const age = 19 + ((seed + idx * 3) % 14);
    const name = p?.name || `Player ${clubId.toUpperCase()} ${idx + 1}`;
    return [name, role, Math.max(54, Math.min(72, baseOvr + delta)), age, shirt, 'Nigéria'];
  });
}

/**
 * 12 clubes convidados / NNL exclusivos da Copa da Nigéria (Nigeria FA Cup / President Federation Cup),
 * somando 20 (NPFL) + 12 = 32 clubes.
 */
export const NIGERIA_COPA_EXTRA_2026: NigeriaCopaExtraClubData[] = [
  {
    id: 'wl_nga_bic',
    name: 'Bichi First',
    shortName: 'Bichi First',
    initials: 'BIC',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Bichi Township Stadium (Kano)',
    capacity: 5000,
    managerName: 'Alhaji Abba Galadima',
    players: makeNigeriaExtraSquad('wl_nga_bic', 60),
  },
  {
    id: 'wl_nga_kad',
    name: 'Kada Warriors',
    shortName: 'Kada Warriors',
    initials: 'KAD',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    stadiumName: 'Ahmadu Bello Stadium (Kaduna)',
    capacity: 16000,
    managerName: 'Daniel Amokachi',
    players: makeNigeriaExtraSquad('wl_nga_kad', 61),
  },
  {
    id: 'wl_nga_lob',
    name: 'Lobi Stars',
    shortName: 'Lobi Stars',
    initials: 'LOB',
    reputation: 3,
    primaryColor: '#facc15',
    secondaryColor: '#1d4ed8',
    stadiumName: 'Aper Aku Stadium (Makurdi)',
    capacity: 15000,
    managerName: 'Eugene Agagbe',
    players: makeNigeriaExtraSquad('wl_nga_lob', 64),
  },
  {
    id: 'wl_nga_jig',
    name: 'Jigawa Golden Stars',
    shortName: 'Jigawa Stars',
    initials: 'JIG',
    reputation: 2,
    primaryColor: '#facc15',
    secondaryColor: '#15803d',
    stadiumName: 'Hadejia Township Stadium',
    capacity: 15000,
    managerName: 'Gilbert Opana',
    players: makeNigeriaExtraSquad('wl_nga_jig', 61),
  },
  {
    id: 'wl_nga_keb',
    name: 'Kebbi United',
    shortName: 'Kebbi United',
    initials: 'KEB',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Birnin Kebbi Stadium',
    capacity: 8000,
    managerName: 'Abdu Maikaba',
    players: makeNigeriaExtraSquad('wl_nga_keb', 60),
  },
  {
    id: 'wl_nga_neu',
    name: 'NeuroSpark',
    shortName: 'NeuroSpark',
    initials: 'NEU',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#111111',
    stadiumName: 'Mobolaji Johnson Arena (Lagos)',
    capacity: 10000,
    managerName: 'Ade Akinbiyi',
    players: makeNigeriaExtraSquad('wl_nga_neu', 60),
  },
  {
    id: 'wl_nga_bay',
    name: 'Bayelsa United',
    shortName: 'Bayelsa United',
    initials: 'BAY',
    reputation: 3,
    primaryColor: '#facc15',
    secondaryColor: '#111111',
    stadiumName: 'Samson Siasia Stadium (Yenagoa)',
    capacity: 10000,
    managerName: 'Ladan Bosso',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/3783.png',
    players: makeNigeriaExtraSquad('wl_nga_bay', 65),
  },
  {
    id: 'wl_nga_bey',
    name: 'Beyond Limits',
    shortName: 'Beyond Limits',
    initials: 'BEY',
    reputation: 3,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Remo Stars Stadium (Ikenne)',
    capacity: 5000,
    managerName: 'Olumide Ajibolade',
    players: makeNigeriaExtraSquad('wl_nga_bey', 64),
  },
  {
    id: 'wl_nga_dok',
    name: 'Dokka Khairu',
    shortName: 'Dokka Khairu',
    initials: 'DOK',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#facc15',
    stadiumName: 'Old Parade Ground (Abuja)',
    capacity: 5000,
    managerName: 'Abdul Aziz Moshood',
    players: makeNigeriaExtraSquad('wl_nga_dok', 60),
  },
  {
    id: 'wl_nga_hea',
    name: 'Heartland',
    shortName: 'Heartland',
    initials: 'HEA',
    reputation: 3,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Dan Anyiam Stadium (Owerri)',
    capacity: 10000,
    managerName: 'Emmanuel Amunike',
    players: makeNigeriaExtraSquad('wl_nga_hea', 65),
  },
  {
    id: 'wl_nga_rem',
    name: 'Remo Stars',
    shortName: 'Remo Stars',
    initials: 'REM',
    reputation: 4,
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    stadiumName: 'Remo Stars Stadium (Ikenne)',
    capacity: 5000,
    managerName: 'Daniel Ogunmodede',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/7065.png',
    players: makeNigeriaExtraSquad('wl_nga_rem', 68),
  },
  {
    id: 'wl_nga_cro',
    name: 'Crown',
    shortName: 'Crown FC',
    initials: 'CRO',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Soun Stadium (Ogbomosho)',
    capacity: 10000,
    managerName: 'Anthony Gbadamosi',
    players: makeNigeriaExtraSquad('wl_nga_cro', 62),
  },
];
