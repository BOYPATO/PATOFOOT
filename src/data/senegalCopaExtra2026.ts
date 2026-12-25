import type { DetailedRole } from '../types/game';
import { pickSenegalPlayersWithPhotos } from '../utils/soccerWikiSenegalEngine';

export type SenegalCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface SenegalCopaExtraClubData {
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
  players: SenegalCopaExtraPlayerTuple[];
}

function makeSenegalExtraSquad(
  clubId: string,
  baseOvr: number
): SenegalCopaExtraPlayerTuple[] {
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
  const picked = pickSenegalPlayersWithPhotos(roles.length, seed, usedIds);
  return roles.map(([role, delta, shirt], idx) => {
    const p = picked[idx];
    const age = 19 + ((seed + idx * 3) % 14);
    const name = p?.name || `Joueur ${clubId.toUpperCase()} ${idx + 1}`;
    return [name, role, Math.max(54, Math.min(68, baseOvr + delta)), age, shirt, 'Senegal'];
  });
}

/**
 * 16 clubes convidados / Ligue 2 exclusivos da Copa do Senegal (Coupe du Sénégal),
 * somando 16 (Senegal Ligue 1) + 16 = 32 clubes.
 */
export const SENEGAL_COPA_EXTRA_2026: SenegalCopaExtraClubData[] = [
  {
    id: 'wl_sen_ami',
    name: 'Amitié FC',
    shortName: 'Amitié FC',
    initials: 'AMI',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#facc15',
    stadiumName: 'Stade Lat-Dior (Thiès)',
    capacity: 15000,
    managerName: 'Moussa Dieng',
    players: makeSenegalExtraSquad('wl_sen_ami', 60),
  },
  {
    id: 'wl_sen_bam',
    name: 'AS Bambey',
    shortName: 'AS Bambey',
    initials: 'BAM',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Municipal de Bambey',
    capacity: 5000,
    managerName: 'Moussa Ndiaye',
    players: makeSenegalExtraSquad('wl_sen_bam', 58),
  },
  {
    id: 'wl_sen_dou',
    name: 'AS Douanes',
    shortName: 'AS Douanes',
    initials: 'DOU',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Demba Diop (Dakar)',
    capacity: 15000,
    managerName: 'Badara Sarr',
    players: makeSenegalExtraSquad('wl_sen_dou', 61),
  },
  {
    id: 'wl_sen_asf',
    name: 'AS Forces Armées',
    shortName: 'ASFA Dakar',
    initials: 'ASF',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#111111',
    stadiumName: 'Stade Iba Mar Diop (Dakar)',
    capacity: 5000,
    managerName: 'Papa Samba Diop',
    players: makeSenegalExtraSquad('wl_sen_asf', 59),
  },
  {
    id: 'wl_sen_kaf',
    name: 'AS Kaffrine',
    shortName: 'AS Kaffrine',
    initials: 'KAF',
    reputation: 2,
    primaryColor: '#facc15',
    secondaryColor: '#15803d',
    stadiumName: 'Stade Municipal de Kaffrine',
    capacity: 5000,
    managerName: 'Balla Diouf',
    players: makeSenegalExtraSquad('wl_sen_kaf', 58),
  },
  {
    id: 'wl_sen_cam',
    name: 'ASC Cambérène',
    shortName: 'ASC Cambérène',
    initials: 'CAM',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Municipal des Parcelles Assainies',
    capacity: 6000,
    managerName: 'Pape Boubacar Gadiaga',
    players: makeSenegalExtraSquad('wl_sen_cam', 61),
  },
  {
    id: 'wl_sen_sal',
    name: 'ASC Saloum',
    shortName: 'ASC Saloum',
    initials: 'SAL',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Lamine Guèye (Kaolack)',
    capacity: 8000,
    managerName: 'Lamine Diagne',
    players: makeSenegalExtraSquad('wl_sen_sal', 59),
  },
  {
    id: 'wl_sen_son',
    name: 'ASC SONACOS',
    shortName: 'SONACOS',
    initials: 'SON',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Ely Manel Fall (Diourbel)',
    capacity: 5000,
    managerName: 'Mbaye Leye',
    players: makeSenegalExtraSquad('wl_sen_son', 61),
  },
  {
    id: 'wl_sen_jam',
    name: 'ASS Jamono Fatick',
    shortName: 'Jamono Fatick',
    initials: 'JAM',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    stadiumName: 'Stade Massène Sène (Fatick)',
    capacity: 6000,
    managerName: 'Daouda Leye',
    players: makeSenegalExtraSquad('wl_sen_jam', 60),
  },
  {
    id: 'wl_sen_dfc',
    name: 'Dakar FC',
    shortName: 'Dakar FC',
    initials: 'DFC',
    reputation: 2,
    primaryColor: '#111111',
    secondaryColor: '#facc15',
    stadiumName: 'Stade Alassane Djigo (Pikine)',
    capacity: 10000,
    managerName: 'Issa Thiaw',
    players: makeSenegalExtraSquad('wl_sen_dfc', 59),
  },
  {
    id: 'wl_sen_duc',
    name: 'Dakar Université Club',
    shortName: 'DUC Dakar',
    initials: 'DUC',
    reputation: 2,
    primaryColor: '#eab308',
    secondaryColor: '#1e3a8a',
    stadiumName: 'Stade de l\'UCAD (Dakar)',
    capacity: 5000,
    managerName: 'Oumar Diallo',
    players: makeSenegalExtraSquad('wl_sen_duc', 60),
  },
  {
    id: 'wl_sen_guew',
    name: 'Guelwaars FC',
    shortName: 'Guelwaars FC',
    initials: 'GUW',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#111111',
    stadiumName: 'Stade Caroline Faye (Mbour)',
    capacity: 5000,
    managerName: 'Ibrahima Bâ',
    players: makeSenegalExtraSquad('wl_sen_guew', 58),
  },
  {
    id: 'wl_sen_ngb',
    name: 'NGB-ASC Niarry Tally',
    shortName: 'Niarry Tally',
    initials: 'NGB',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Demba Diop (Dakar)',
    capacity: 15000,
    managerName: 'Demba Mbaye',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/4051.png',
    players: makeSenegalExtraSquad('wl_sen_ngb', 61),
  },
  {
    id: 'wl_sen_osl',
    name: 'Oslo FA',
    shortName: 'Oslo FA',
    initials: 'OSL',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#dc2626',
    stadiumName: 'Stade des Parcelles Assainies',
    capacity: 6000,
    managerName: 'Pape Thiaw',
    players: makeSenegalExtraSquad('wl_sen_osl', 60),
  },
  {
    id: 'wl_sen_ter',
    name: 'Teranga SC',
    shortName: 'Teranga SC',
    initials: 'TER',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#facc15',
    stadiumName: 'Stade Amadou Barry (Guédiawaye)',
    capacity: 5000,
    managerName: 'Omar Daf',
    players: makeSenegalExtraSquad('wl_sen_ter', 59),
  },
  {
    id: 'wl_sen_por',
    name: 'UCST Port Autonome',
    shortName: 'Port Autonome',
    initials: 'POR',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade de Port Autonome (Dakar)',
    capacity: 5000,
    managerName: 'Joseph Koto',
    players: makeSenegalExtraSquad('wl_sen_por', 60),
  },
];
