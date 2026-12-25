import type { DetailedRole } from '../types/game';
import { pickSoccerWikiGuatemalaPlayer } from '../utils/soccerWikiGuatemalaEngine';

export type GuatemalaCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface GuatemalaCopaExtraClubData {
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
  players: GuatemalaCopaExtraPlayerTuple[];
}

function makeGuatemalaExtraSquad(clubId: string, baseOvr: number): GuatemalaCopaExtraPlayerTuple[] {
  const roles: Array<[DetailedRole, number, number]> = [
    ['GOL', 0, 1], ['GOL', -3, 21], ['GOL', -5, 31],
    ['ZAG', 1, 4], ['ZAG', 0, 5], ['ZAG', -1, 6], ['ZAG', -2, 15],
    ['LAT', 0, 2], ['LAT', 0, 3], ['LAT', -2, 14], ['LAT', -3, 22],
    ['VOL', 1, 8], ['VOL', 0, 16], ['VOL', -2, 20],
    ['MEI', 1, 10], ['MEI', 0, 18], ['MEI', -1, 24], ['MEI', -2, 27],
    ['ATA', 1, 9], ['ATA', 0, 7], ['ATA', 0, 11], ['ATA', -1, 17], ['ATA', -2, 19],
  ];
  const usedNames = new Set<string>();
  return roles.map(([role, delta, shirt], idx) => {
    const picked = pickSoccerWikiGuatemalaPlayer(clubId, idx, usedNames);
    usedNames.add(picked.name.toLowerCase());
    const age = 19 + ((clubId.charCodeAt(clubId.length - 1) + idx * 3) % 14);
    return [picked.name, role, Math.max(50, Math.min(68, baseOvr + delta)), age, shirt, 'Guatemala'];
  });
}

/**
 * 4 clubes guatemaltecos exclusivos da Copa da Guatemala,
 * somando 12 (Liga Nacional) + 4 = 16 clubes conforme especificação do usuário.
 */
export const GUATEMALA_COPA_EXTRA_2026: GuatemalaCopaExtraClubData[] = [
  { id: 'wl_gua_hue', name: 'Huehuetecos FC', shortName: 'Huehuetecos', initials: 'HUE', reputation: 1, primaryColor: '#15803d', secondaryColor: '#facc15', stadiumName: 'Estadio Los Cuchumatanes', capacity: 5340, managerName: 'Dwight Pezzarossi', logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/4537.png', players: makeGuatemalaExtraSquad('wl_gua_hue', 58) },
  { id: 'wl_gua_izt', name: 'Deportivo Iztapa', shortName: 'Iztapa', initials: 'IZT', reputation: 2, primaryColor: '#0284c7', secondaryColor: '#facc15', stadiumName: 'Estadio El Morón', capacity: 3500, managerName: 'Ramiro Cepeda', logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/5256.png', players: makeGuatemalaExtraSquad('wl_gua_izt', 60) },
  { id: 'wl_gua_nsr', name: 'Nueva Santa Rosa', shortName: 'Nueva Santa Rosa', initials: 'NSR', reputation: 1, primaryColor: '#dc2626', secondaryColor: '#ffffff', stadiumName: 'Estadio Municipal Nueva Santa Rosa', capacity: 3000, managerName: 'Marvin Barrios', players: makeGuatemalaExtraSquad('wl_gua_nsr', 57) },
  { id: 'wl_gua_sac', name: 'CSD Sacachispas', shortName: 'Sacachispas', initials: 'SAC', reputation: 1, primaryColor: '#111827', secondaryColor: '#facc15', stadiumName: 'Estadio Las Victorias', capacity: 9000, managerName: 'Erick González', players: makeGuatemalaExtraSquad('wl_gua_sac', 58) },
];
