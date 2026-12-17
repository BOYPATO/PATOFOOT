import type { DetailedRole } from '../types/game';
import { pickIvoryCoastPlayersWithPhotos } from '../utils/soccerWikiIvoryCoastEngine';

export type IvoryCoastCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface IvoryCoastCopaExtraClubData {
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
  players: IvoryCoastCopaExtraPlayerTuple[];
}

function makeIvoryCoastExtraSquad(
  clubId: string,
  baseOvr: number
): IvoryCoastCopaExtraPlayerTuple[] {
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
  const picked = pickIvoryCoastPlayersWithPhotos(roles.length, seed, usedIds);
  return roles.map(([role, delta, shirt], idx) => {
    const p = picked[idx];
    const age = 19 + ((seed + idx * 3) % 14);
    const name = p?.name || `Jogador ${clubId.toUpperCase()} ${idx + 1}`;
    return [name, role, Math.max(54, Math.min(72, baseOvr + delta)), age, shirt, 'Costa do Marfim'];
  });
}

/**
 * 16 clubes convidados exclusivos da Copa da Costa do Marfim (Coupe de Côte d'Ivoire),
 * somando 16 (Ligue 1 de Côte d'Ivoire) + 16 = 32 clubes.
 */
export const IVORY_COAST_COPA_EXTRA_2026: IvoryCoastCopaExtraClubData[] = [
  {
    id: 'wl_civ_afr',
    name: "Africa Sports d'Abidjan",
    shortName: 'Africa Sports',
    initials: 'AFR',
    reputation: 3,
    primaryColor: '#15803d',
    secondaryColor: '#dc2626',
    stadiumName: 'Stade Félix Houphouët-Boigny (Abidjan)',
    capacity: 33000,
    managerName: 'Bonaventure Kalou',
    players: makeIvoryCoastExtraSquad('wl_civ_afr', 63),
  },
  {
    id: 'wl_civ_ath',
    name: "AS Athletic d'Adjamé",
    shortName: 'AS Athletic',
    initials: 'ATH',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Robert Champroux (Abidjan)',
    capacity: 10000,
    managerName: 'Maxime Gouamene',
    players: makeIvoryCoastExtraSquad('wl_civ_ath', 60),
  },
  {
    id: 'wl_civ_den',
    name: 'AS Denguélé',
    shortName: 'AS Denguélé',
    initials: 'DEN',
    reputation: 2,
    primaryColor: '#7c3aed',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade El Hadj Mamadou Coulibaly (Odienné)',
    capacity: 8000,
    managerName: 'Moussa Diomandé',
    players: makeIvoryCoastExtraSquad('wl_civ_den', 61),
  },
  {
    id: 'wl_civ_div',
    name: 'AS Divo',
    shortName: 'AS Divo',
    initials: 'DIV',
    reputation: 2,
    primaryColor: '#16a34a',
    secondaryColor: '#facc15',
    stadiumName: 'Stade Municipal de Divo',
    capacity: 6000,
    managerName: 'Koffi Kouassi',
    players: makeIvoryCoastExtraSquad('wl_civ_div', 59),
  },
  {
    id: 'wl_civ_tan',
    name: 'AS Tanda',
    shortName: 'AS Tanda',
    initials: 'TAN',
    reputation: 3,
    primaryColor: '#eab308',
    secondaryColor: '#111111',
    stadiumName: 'Stade Ali Timité (Bondoukou)',
    capacity: 6000,
    managerName: 'Aka Kouamé',
    players: makeIvoryCoastExtraSquad('wl_civ_tan', 61),
  },
  {
    id: 'wl_civ_cob',
    name: 'CO Bouaflé',
    shortName: 'CO Bouaflé',
    initials: 'COB',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Municipal de Bouaflé',
    capacity: 5000,
    managerName: 'Ibrahim Koné',
    players: makeIvoryCoastExtraSquad('wl_civ_cob', 59),
  },
  {
    id: 'wl_civ_don',
    name: 'Don Koff FC',
    shortName: 'Don Koff FC',
    initials: 'DON',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#facc15',
    stadiumName: "Stade Municipal d'Attiégouakro",
    capacity: 5000,
    managerName: 'Yao Konan',
    players: makeIvoryCoastExtraSquad('wl_civ_don', 58),
  },
  {
    id: 'wl_civ_osa',
    name: 'FC OSA',
    shortName: 'FC OSA',
    initials: 'OSA',
    reputation: 2,
    primaryColor: '#ea580c',
    secondaryColor: '#ffffff',
    stadiumName: "Stade Municipal d'Abobo (Abidjan)",
    capacity: 6000,
    managerName: 'Lassina Dao',
    players: makeIvoryCoastExtraSquad('wl_civ_osa', 60),
  },
  {
    id: 'wl_civ_atl',
    name: 'Atlantis FC de Dimbokro',
    shortName: 'Atlantis Dimbokro',
    initials: 'ATL',
    reputation: 2,
    primaryColor: '#0369a1',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Municipal de Dimbokro',
    capacity: 5000,
    managerName: 'Sékou Bamba',
    players: makeIvoryCoastExtraSquad('wl_civ_atl', 58),
  },
  {
    id: 'wl_civ_deu',
    name: 'Deux-Plateaux FC',
    shortName: 'Deux-Plateaux',
    initials: 'DPL',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Parc des Sports de Treichville (Abidjan)',
    capacity: 5000,
    managerName: 'Alain Gouaméné',
    players: makeIvoryCoastExtraSquad('wl_civ_deu', 58),
  },
  {
    id: 'wl_civ_bin',
    name: 'ES Bingerville',
    shortName: 'ES Bingerville',
    initials: 'BIN',
    reputation: 2,
    primaryColor: '#b91c1c',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Municipal de Bingerville',
    capacity: 5000,
    managerName: 'Didier Otokoré',
    players: makeIvoryCoastExtraSquad('wl_civ_bin', 59),
  },
  {
    id: 'wl_civ_esp',
    name: "Espérance Sportive d'Issia",
    shortName: 'ES Issia',
    initials: 'ESI',
    reputation: 2,
    primaryColor: '#16a34a',
    secondaryColor: '#111111',
    stadiumName: "Stade Municipal d'Issia",
    capacity: 5000,
    managerName: 'Serge Die',
    players: makeIvoryCoastExtraSquad('wl_civ_esp', 58),
  },
  {
    id: 'wl_civ_iss',
    name: 'Issia Wazy FC',
    shortName: 'Issia Wazy',
    initials: 'IWA',
    reputation: 2,
    primaryColor: '#ea580c',
    secondaryColor: '#15803d',
    stadiumName: "Stade Municipal d'Issia",
    capacity: 5000,
    managerName: 'Gilles Yapi',
    players: makeIvoryCoastExtraSquad('wl_civ_iss', 60),
  },
  {
    id: 'wl_civ_jac',
    name: 'JAC de Zuénoula',
    shortName: 'JAC Zuénoula',
    initials: 'JAC',
    reputation: 2,
    primaryColor: '#2563eb',
    secondaryColor: '#facc15',
    stadiumName: 'Stade Municipal de Zuénoula',
    capacity: 4000,
    managerName: 'Aruna Dindane',
    players: makeIvoryCoastExtraSquad('wl_civ_jac', 58),
  },
  {
    id: 'wl_civ_lys',
    name: 'LYS Sassandra FC',
    shortName: 'LYS Sassandra',
    initials: 'LYS',
    reputation: 3,
    primaryColor: '#facc15',
    secondaryColor: '#1d4ed8',
    stadiumName: 'Stade Laurent Pokou (San Pédro)',
    capacity: 20000,
    managerName: 'Tiéné Siaka',
    players: makeIvoryCoastExtraSquad('wl_civ_lys', 61),
  },
  {
    id: 'wl_civ_nou',
    name: 'Nour FC',
    shortName: 'Nour FC',
    initials: 'NOU',
    reputation: 2,
    primaryColor: '#0f766e',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Robert Champroux (Abidjan)',
    capacity: 10000,
    managerName: 'Kader Keïta',
    players: makeIvoryCoastExtraSquad('wl_civ_nou', 59),
  },
];
