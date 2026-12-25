import type { DetailedRole } from '../types/game';
import { pickSoccerWikiHondurasPlayer } from '../utils/soccerWikiHondurasEngine';

export type HondurasCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface HondurasCopaExtraClubData {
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
  players: HondurasCopaExtraPlayerTuple[];
}

function makeHondurasExtraSquad(clubId: string, baseOvr: number): HondurasCopaExtraPlayerTuple[] {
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
    const picked = pickSoccerWikiHondurasPlayer(clubId, idx, usedNames);
    usedNames.add(picked.name.toLowerCase());
    const age = 19 + ((clubId.charCodeAt(clubId.length - 1) + idx * 3) % 14);
    return [picked.name, role, Math.max(50, Math.min(68, baseOvr + delta)), age, shirt, 'Honduras'];
  });
}

/**
 * 20 clubes hondurenhos exclusivos da Copa da Honduras,
 * somando 12 (Liga Nacional) + 20 = 32 clubes conforme especificação do usuário.
 */
export const HONDURAS_COPA_EXTRA_2026: HondurasCopaExtraClubData[] = [
  { id: 'wl_hon_hdp', name: 'CD Hondupino', shortName: 'Hondupino', initials: 'HDP', reputation: 1, primaryColor: '#15803d', secondaryColor: '#facc15', stadiumName: 'Estadio Marcelo Tinoco', capacity: 5000, managerName: 'Danilo Turcios', players: makeHondurasExtraSquad('wl_hon_hdp', 56) },
  { id: 'wl_hon_ars', name: 'Arsenal SAO', shortName: 'Arsenal SAO', initials: 'ARS', reputation: 1, primaryColor: '#dc2626', secondaryColor: '#ffffff', stadiumName: 'Estadio Municipal Cantarranas', capacity: 3000, managerName: 'Jorge Ernesto Pineda', players: makeHondurasExtraSquad('wl_hon_ars', 55) },
  { id: 'wl_hon_sra', name: 'San Rafael FC', shortName: 'San Rafael', initials: 'SRA', reputation: 1, primaryColor: '#1d4ed8', secondaryColor: '#ffffff', stadiumName: 'Estadio Municipal San Rafael', capacity: 2500, managerName: 'Reynaldo Clavasquín', players: makeHondurasExtraSquad('wl_hon_sra', 55) },
  { id: 'wl_hon_mel', name: 'Meluca FC', shortName: 'Meluca', initials: 'MEL', reputation: 1, primaryColor: '#ea580c', secondaryColor: '#111827', stadiumName: 'Estadio Cornelio Santos', capacity: 3000, managerName: 'Luis Alvarado', players: makeHondurasExtraSquad('wl_hon_mel', 56) },
  { id: 'wl_hon_gim', name: 'CD Gimnástico', shortName: 'Gimnástico', initials: 'GIM', reputation: 1, primaryColor: '#1e3a8a', secondaryColor: '#facc15', stadiumName: 'Estadio Emilio Larach', capacity: 3000, managerName: 'Héctor Castellón', players: makeHondurasExtraSquad('wl_hon_gim', 56) },
  { id: 'wl_hon_inf', name: 'INFOP FC', shortName: 'INFOP', initials: 'INF', reputation: 1, primaryColor: '#0284c7', secondaryColor: '#ffffff', stadiumName: 'Estadio Birichiche', capacity: 3000, managerName: 'Reynaldo Tilguath', players: makeHondurasExtraSquad('wl_hon_inf', 55) },
  { id: 'wl_hon_eag', name: 'Eagle Sports', shortName: 'Eagle Sports', initials: 'EAG', reputation: 1, primaryColor: '#111827', secondaryColor: '#facc15', stadiumName: 'Estadio Olímpico Regional', capacity: 2500, managerName: 'Salomón Nazar', players: makeHondurasExtraSquad('wl_hon_eag', 54) },
  { id: 'wl_hon_pir', name: 'CD Pirata', shortName: 'Pirata', initials: 'PIR', reputation: 1, primaryColor: '#7f1d1d', secondaryColor: '#111827', stadiumName: 'Estadio Municipal de Nacaome', capacity: 2500, managerName: 'Orvin Cabrera', players: makeHondurasExtraSquad('wl_hon_pir', 55) },
  { id: 'wl_hon_aff', name: 'AFFI Academia', shortName: 'AFFI Academia', initials: 'AFF', reputation: 1, primaryColor: '#15803d', secondaryColor: '#ffffff', stadiumName: 'Estadio Fausto Flores Lagos', capacity: 5000, managerName: 'Emilio Umanzor', players: makeHondurasExtraSquad('wl_hon_aff', 56) },
  { id: 'wl_hon_rte', name: 'Real Tegus', shortName: 'Real Tegus', initials: 'RTE', reputation: 1, primaryColor: '#6d28d9', secondaryColor: '#ffffff', stadiumName: 'Estadio Birichiche', capacity: 3000, managerName: 'Mauro Reyes', players: makeHondurasExtraSquad('wl_hon_rte', 55) },
  { id: 'wl_hon_fas', name: 'CD FAS Honduras', shortName: 'CD FAS', initials: 'FAS', reputation: 1, primaryColor: '#dc2626', secondaryColor: '#1d4ed8', stadiumName: 'Estadio Municipal', capacity: 2500, managerName: 'Carlos Tábora', players: makeHondurasExtraSquad('wl_hon_fas', 54) },
  { id: 'wl_hon_ced', name: 'Cedeño FC', shortName: 'Cedeño', initials: 'CED', reputation: 1, primaryColor: '#0284c7', secondaryColor: '#facc15', stadiumName: 'Estadio Fausto Flores Lagos', capacity: 5000, managerName: 'José Valladares', players: makeHondurasExtraSquad('wl_hon_ced', 54) },
  { id: 'wl_hon_par', name: 'Parrillas One', shortName: 'Parrillas One', initials: 'PAR', reputation: 2, primaryColor: '#dc2626', secondaryColor: '#111827', stadiumName: 'Estadio León Gómez', capacity: 5000, managerName: 'Nahún Espinoza', logoUrl: 'https://cdn.soccerwiki.org/images/logos/clubs/2854.png', players: makeHondurasExtraSquad('wl_hon_par', 58) },
  { id: 'wl_hon_leo', name: 'Leones HT6', shortName: 'Leones HT6', initials: 'LEO', reputation: 1, primaryColor: '#facc15', secondaryColor: '#111827', stadiumName: 'Estadio Rubén Deras', capacity: 5000, managerName: 'Nerlin Membreño', players: makeHondurasExtraSquad('wl_hon_leo', 55) },
  { id: 'wl_hon_bra', name: 'Brasilia FC', shortName: 'Brasilia', initials: 'BRA', reputation: 1, primaryColor: '#facc15', secondaryColor: '#15803d', stadiumName: 'Estadio Filiberto Fernández', capacity: 3000, managerName: 'Fernando Mira', players: makeHondurasExtraSquad('wl_hon_bra', 55) },
  { id: 'wl_hon_pum', name: 'Pumas FC', shortName: 'Pumas FC', initials: 'PUM', reputation: 1, primaryColor: '#1e3a8a', secondaryColor: '#facc15', stadiumName: 'Estadio Municipal Las Vegas', capacity: 2500, managerName: 'Ramón Rodríguez', players: makeHondurasExtraSquad('wl_hon_pum', 55) },
  { id: 'wl_hon_tel', name: 'Tela FC', shortName: 'Tela FC', initials: 'TEL', reputation: 1, primaryColor: '#0284c7', secondaryColor: '#ffffff', stadiumName: 'Estadio Alfredo León Gómez', capacity: 4000, managerName: 'Carlos Martínez', players: makeHondurasExtraSquad('wl_hon_tel', 56) },
  { id: 'wl_hon_juv', name: 'Juventus FC', shortName: 'Juventus FC', initials: 'JUV', reputation: 1, primaryColor: '#111827', secondaryColor: '#ffffff', stadiumName: 'Estadio Municipal Roatán', capacity: 2500, managerName: 'Héctor Vargas', players: makeHondurasExtraSquad('wl_hon_juv', 55) },
  { id: 'wl_hon_soc', name: 'Social Sol', shortName: 'Social Sol', initials: 'SOC', reputation: 2, primaryColor: '#15803d', secondaryColor: '#facc15', stadiumName: 'Estadio San Jorge', capacity: 5000, managerName: 'Gustavo Gallegos', players: makeHondurasExtraSquad('wl_hon_soc', 57) },
  { id: 'wl_hon_rom', name: 'Roma FC', shortName: 'Roma FC', initials: 'ROM', reputation: 1, primaryColor: '#7f1d1d', secondaryColor: '#facc15', stadiumName: 'Estadio Municipal de Sonaguera', capacity: 3000, managerName: 'David Suazo', players: makeHondurasExtraSquad('wl_hon_rom', 55) },
];
