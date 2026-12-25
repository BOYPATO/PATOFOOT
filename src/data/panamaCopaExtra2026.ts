import type { DetailedRole } from '../types/game';
import { pickSoccerWikiPanamaPlayer } from '../utils/soccerWikiPanamaEngine';

export type PanamaCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface PanamaCopaExtraClubData {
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
  players: PanamaCopaExtraPlayerTuple[];
}

function makePanamaExtraSquad(clubId: string, baseOvr: number): PanamaCopaExtraPlayerTuple[] {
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
    const picked = pickSoccerWikiPanamaPlayer(clubId, idx, usedNames);
    usedNames.add(picked.name.toLowerCase());
    const age = 19 + ((clubId.charCodeAt(clubId.length - 1) + idx * 3) % 14);
    return [picked.name, role, Math.max(50, Math.min(68, baseOvr + delta)), age, shirt, 'Panamá'];
  });
}

/**
 * 4 clubes panamenhos exclusivos da Copa do Panamá,
 * somando 12 (Liga Panameña de Fútbol) + 4 = 16 clubes conforme especificação do usuário.
 */
export const PANAMA_COPA_EXTRA_2026: PanamaCopaExtraClubData[] = [
  { id: 'wl_pan_pcy', name: 'Panamá City FC', shortName: 'Panamá City', initials: 'PCY', reputation: 1, primaryColor: '#1d4ed8', secondaryColor: '#dc2626', stadiumName: 'Estadio Yappy Park', capacity: 3000, managerName: 'Jorge Santos', players: makePanamaExtraSquad('wl_pan_pcy', 58) },
  { id: 'wl_pan_smf', name: 'San Martín FC', shortName: 'San Martín', initials: 'SMF', reputation: 1, primaryColor: '#15803d', secondaryColor: '#facc15', stadiumName: 'Estadio Javier Cruz', capacity: 2500, managerName: 'Juan Carlos Cubillas', players: makePanamaExtraSquad('wl_pan_smf', 57) },
  { id: 'wl_pan_boc', name: 'CD Bocas Junior', shortName: 'Bocas Junior', initials: 'BOC', reputation: 1, primaryColor: '#facc15', secondaryColor: '#111827', stadiumName: 'Estadio Calvin Byron', capacity: 4500, managerName: 'José Alfredo Poyatos', players: makePanamaExtraSquad('wl_pan_boc', 57) },
  { id: 'wl_pan_nac', name: 'SD Atlético Nacional', shortName: 'Atlético Nacional', initials: 'SDA', reputation: 2, primaryColor: '#1e3a8a', secondaryColor: '#dc2626', stadiumName: 'Estadio Maracaná', capacity: 5500, managerName: 'Percival Piggott', logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/4357.png', players: makePanamaExtraSquad('wl_pan_nac', 60) },
];
