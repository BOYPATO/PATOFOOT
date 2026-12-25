import type { DetailedRole } from '../types/game';
import { pickSoccerWikiJamaicaPlayer } from '../utils/soccerWikiJamaicaEngine';

export type JamaicaCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface JamaicaCopaExtraClubData {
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
  players: JamaicaCopaExtraPlayerTuple[];
}

function makeJamaicaExtraSquad(clubId: string, baseOvr: number): JamaicaCopaExtraPlayerTuple[] {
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
    const picked = pickSoccerWikiJamaicaPlayer(clubId, idx, usedNames);
    usedNames.add(picked.name.toLowerCase());
    const age = 19 + ((clubId.charCodeAt(clubId.length - 1) + idx * 3) % 14);
    return [picked.name, role, Math.max(50, Math.min(68, baseOvr + delta)), age, shirt, 'Jamaica'];
  });
}

/**
 * 18 clubes jamaicanos exclusivos da Copa da Jamaica (JFF Champions Cup),
 * somando 14 (Jamaica Premier League) + 18 = 32 clubes conforme especificação do usuário.
 */
export const JAMAICA_COPA_EXTRA_2026: JamaicaCopaExtraClubData[] = [
  { id: 'wl_jam_har', name: 'Harbour View FC', shortName: 'Harbour View', initials: 'HAR', reputation: 2, primaryColor: '#1d4ed8', secondaryColor: '#facc15', stadiumName: 'Harbour View Stadium', capacity: 7000, managerName: 'Ludlow Bernard', logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/2136.png', players: makeJamaicaExtraSquad('wl_jam_har', 60) },
  { id: 'wl_jam_stp', name: 'Spanish Town Police', shortName: 'Spanish Town Police', initials: 'STP', reputation: 1, primaryColor: '#1e3a8a', secondaryColor: '#ffffff', stadiumName: 'Prison Oval', capacity: 3500, managerName: 'Lamey Dixon', players: makeJamaicaExtraSquad('wl_jam_stp', 56) },
  { id: 'wl_jam_brt', name: "Brown's Town FC", shortName: "Brown's Town", initials: 'BRT', reputation: 1, primaryColor: '#15803d', secondaryColor: '#facc15', stadiumName: "Addison Park", capacity: 2500, managerName: 'Kevin Williams', players: makeJamaicaExtraSquad('wl_jam_brt', 55) },
  { id: 'wl_jam_jdf', name: 'Jamaica Defence Force', shortName: 'JDF', initials: 'JDF', reputation: 1, primaryColor: '#15803d', secondaryColor: '#111827', stadiumName: 'Up Park Camp', capacity: 3000, managerName: 'Linval Dixon', players: makeJamaicaExtraSquad('wl_jam_jdf', 57) },
  { id: 'wl_jam_lim', name: 'Lime Hall Academy', shortName: 'Lime Hall', initials: 'LIM', reputation: 1, primaryColor: '#facc15', secondaryColor: '#111827', stadiumName: 'Drax Hall Sports Complex', capacity: 3000, managerName: 'Merron Gordon', players: makeJamaicaExtraSquad('wl_jam_lim', 56) },
  { id: 'wl_jam_mea', name: 'Meadforest FC', shortName: 'Meadforest', initials: 'MEA', reputation: 1, primaryColor: '#dc2626', secondaryColor: '#111827', stadiumName: 'Constant Spring Field', capacity: 2000, managerName: 'Hugh Solomon', players: makeJamaicaExtraSquad('wl_jam_mea', 54) },
  { id: 'wl_jam_wif', name: 'Wi-Fi United', shortName: 'Wi-Fi United', initials: 'WIF', reputation: 1, primaryColor: '#0284c7', secondaryColor: '#ffffff', stadiumName: 'Jarrett Park', capacity: 4000, managerName: 'Michael Ricketts Jr.', players: makeJamaicaExtraSquad('wl_jam_wif', 55) },
  { id: 'wl_jam_gra', name: 'Grays Inn SC', shortName: 'Grays Inn', initials: 'GRA', reputation: 1, primaryColor: '#15803d', secondaryColor: '#ffffff', stadiumName: 'Clembhard Park', capacity: 2000, managerName: 'Balford Brown', players: makeJamaicaExtraSquad('wl_jam_gra', 54) },
  { id: 'wl_jam_bap', name: 'Baptist Alliance', shortName: 'Baptist Alliance', initials: 'BAP', reputation: 1, primaryColor: '#1e3a8a', secondaryColor: '#facc15', stadiumName: 'Effortville Community Centre', capacity: 2500, managerName: 'Paul Young', players: makeJamaicaExtraSquad('wl_jam_bap', 54) },
  { id: 'wl_jam_ren', name: 'FC Reno', shortName: 'Reno', initials: 'REN', reputation: 2, primaryColor: '#1d4ed8', secondaryColor: '#facc15', stadiumName: 'Frome Sports Club', capacity: 2500, managerName: 'Wendell Downswell', logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/4834.png', players: makeJamaicaExtraSquad('wl_jam_ren', 57) },
  { id: 'wl_jam_roa', name: 'Roaring River FC', shortName: 'Roaring River', initials: 'ROA', reputation: 1, primaryColor: '#0284c7', secondaryColor: '#111827', stadiumName: 'Frome Sports Club', capacity: 2500, managerName: 'Alex Thomas', players: makeJamaicaExtraSquad('wl_jam_roa', 54) },
  { id: 'wl_jam_dnc', name: 'Duncans United', shortName: 'Duncans United', initials: 'DNC', reputation: 1, primaryColor: '#dc2626', secondaryColor: '#facc15', stadiumName: 'Trelawny Stadium', capacity: 25000, managerName: 'Altimont Butler', players: makeJamaicaExtraSquad('wl_jam_dnc', 54) },
  { id: 'wl_jam_sbu', name: 'Saint Bess United', shortName: 'Saint Bess Utd', initials: 'SBU', reputation: 1, primaryColor: '#15803d', secondaryColor: '#ffffff', stadiumName: 'STETHS Sports Complex', capacity: 3000, managerName: 'Davion Meggo', players: makeJamaicaExtraSquad('wl_jam_sbu', 55) },
  { id: 'wl_jam_fal', name: 'Falmouth United', shortName: 'Falmouth Utd', initials: 'FAL', reputation: 1, primaryColor: '#ea580c', secondaryColor: '#111827', stadiumName: 'Elliston Wakeland Centre', capacity: 3000, managerName: 'Christopher Bender', players: makeJamaicaExtraSquad('wl_jam_fal', 55) },
  { id: 'wl_jam_ste', name: 'STETHS Elite', shortName: 'STETHS Elite', initials: 'STE', reputation: 1, primaryColor: '#15803d', secondaryColor: '#facc15', stadiumName: 'STETHS Sports Complex', capacity: 3000, managerName: 'Gregory Palmer', players: makeJamaicaExtraSquad('wl_jam_ste', 54) },
  { id: 'wl_jam_pet', name: 'Petersfield FC', shortName: 'Petersfield', initials: 'PET', reputation: 1, primaryColor: '#1d4ed8', secondaryColor: '#ffffff', stadiumName: 'Llandilo Cultural Lawn', capacity: 2000, managerName: 'Shavar Thomas', players: makeJamaicaExtraSquad('wl_jam_pet', 54) },
  { id: 'wl_jam_hol', name: 'Holland United', shortName: 'Holland United', initials: 'HOL', reputation: 1, primaryColor: '#ea580c', secondaryColor: '#ffffff', stadiumName: 'Trelawny Stadium', capacity: 25000, managerName: 'Ricardo Gardner', players: makeJamaicaExtraSquad('wl_jam_hol', 55) },
  { id: 'wl_jam_pro', name: 'Progressive FC', shortName: 'Progressive FC', initials: 'PRO', reputation: 1, primaryColor: '#6d28d9', secondaryColor: '#ffffff', stadiumName: 'Stadium East Field', capacity: 3000, managerName: 'Andrew Peart', players: makeJamaicaExtraSquad('wl_jam_pro', 54) },
];
