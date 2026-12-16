import type { DetailedRole } from '../types/game';
import { pickIndiaPlayersWithPhotos } from '../utils/soccerWikiIndiaEngine';

export type IndiaCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface IndiaCopaExtraClubData {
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
  players: IndiaCopaExtraPlayerTuple[];
}

function makeIndiaExtraSquad(clubId: string, baseOvr: number): IndiaCopaExtraPlayerTuple[] {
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
  const picked = pickIndiaPlayersWithPhotos(roles.length, seed, usedIds);
  return roles.map(([role, delta, shirt], idx) => {
    const p = picked[idx];
    const age = 19 + ((seed + idx * 3) % 14);
    const name = p?.name || `Jogador ${clubId.toUpperCase()} ${idx + 1}`;
    return [name, role, Math.max(52, Math.min(68, baseOvr + delta)), age, shirt, 'Índia'];
  });
}

/**
 * 11 clubes convidados exclusivos da Copa da Índia (Indian Super Cup),
 * somando 13 (Indian Super League) + 11 = 24 clubes conforme especificação do usuário.
 */
export const INDIA_COPA_EXTRA_2026: IndiaCopaExtraClubData[] = [
  {
    id: 'wl_ind_bnu',
    name: 'FC Bengaluru United',
    shortName: 'Bengaluru Utd',
    initials: 'BNU',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Bangalore Football Stadium',
    capacity: 8400,
    managerName: 'Fernando Varela',
    players: makeIndiaExtraSquad('wl_ind_bnu', 58),
  },
  {
    id: 'wl_ind_chn',
    name: 'Chanmari FC',
    shortName: 'Chanmari',
    initials: 'CHN',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#111827',
    stadiumName: 'Rajiv Gandhi Stadium (Aizawl)',
    capacity: 20000,
    managerName: 'Dipankur Sharma',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/6923.png',
    players: makeIndiaExtraSquad('wl_ind_chn', 57),
  },
  {
    id: 'wl_ind_dem',
    name: 'Dempo SC',
    shortName: 'Dempo SC',
    initials: 'DEM',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Fatorda Stadium',
    capacity: 19000,
    managerName: 'Samir Naik',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/1354.png',
    players: makeIndiaExtraSquad('wl_ind_dem', 59),
  },
  {
    id: 'wl_ind_gok',
    name: 'Gokulam Kerala FC',
    shortName: 'Gokulam Kerala',
    initials: 'GOK',
    reputation: 2,
    primaryColor: '#facc15',
    secondaryColor: '#111827',
    stadiumName: 'EMS Stadium',
    capacity: 50000,
    managerName: 'Antonio Rueda',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/4999.png',
    players: makeIndiaExtraSquad('wl_ind_gok', 60),
  },
  {
    id: 'wl_ind_msc',
    name: 'Mohammedan SC',
    shortName: 'Mohammedan',
    initials: 'MSC',
    reputation: 2,
    primaryColor: '#111827',
    secondaryColor: '#ffffff',
    stadiumName: 'Kishore Bharati Krirangan',
    capacity: 12000,
    managerName: 'Mehrajuddin Wadoo',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/2640.png',
    players: makeIndiaExtraSquad('wl_ind_msc', 60),
  },
  {
    id: 'wl_ind_nag',
    name: 'Nagaland United',
    shortName: 'Nagaland Utd',
    initials: 'NAG',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#facc15',
    stadiumName: 'Chümoukedima Stadium',
    capacity: 6000,
    managerName: 'Raju Pradhan',
    players: makeIndiaExtraSquad('wl_ind_nag', 56),
  },
  {
    id: 'wl_ind_raj',
    name: 'Rajasthan United FC',
    shortName: 'Rajasthan Utd',
    initials: 'RAJ',
    reputation: 2,
    primaryColor: '#db2777',
    secondaryColor: '#1e3a8a',
    stadiumName: 'Rajasthan University Complex',
    capacity: 10000,
    managerName: 'Pushpender Kundu',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/5797.png',
    players: makeIndiaExtraSquad('wl_ind_raj', 58),
  },
  {
    id: 'wl_ind_rka',
    name: 'Real Kashmir FC',
    shortName: 'Real Kashmir',
    initials: 'RKA',
    reputation: 2,
    primaryColor: '#facc15',
    secondaryColor: '#111827',
    stadiumName: 'TRC Turf Ground',
    capacity: 15000,
    managerName: 'Ishfaq Ahmed',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/5690.png',
    players: makeIndiaExtraSquad('wl_ind_rka', 59),
  },
  {
    id: 'wl_ind_sam',
    name: 'Samaleswari FC',
    shortName: 'Samaleswari',
    initials: 'SAM',
    reputation: 2,
    primaryColor: '#ea580c',
    secondaryColor: '#ffffff',
    stadiumName: 'Rourkela Stadium',
    capacity: 8000,
    managerName: 'Subrata Bhattacharya',
    players: makeIndiaExtraSquad('wl_ind_sam', 56),
  },
  {
    id: 'wl_ind_shl',
    name: 'Shillong Lajong FC',
    shortName: 'Shillong Lajong',
    initials: 'SHL',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Jawaharlal Nehru Stadium (Shillong)',
    capacity: 25000,
    managerName: 'Jose Carlos Hevia',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/2341.png',
    players: makeIndiaExtraSquad('wl_ind_shl', 59),
  },
  {
    id: 'wl_ind_sre',
    name: 'Sreenidi Deccan FC',
    shortName: 'Sreenidi Deccan',
    initials: 'SRE',
    reputation: 2,
    primaryColor: '#ea580c',
    secondaryColor: '#111827',
    stadiumName: 'Deccan Arena',
    capacity: 5000,
    managerName: 'Rui Amorim',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/5692.png',
    players: makeIndiaExtraSquad('wl_ind_sre', 60),
  },
];
