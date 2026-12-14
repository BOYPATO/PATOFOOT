import type { DetailedRole } from '../types/game';

export type MexicoCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface MexicoCopaExtraClubData {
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
  players: MexicoCopaExtraPlayerTuple[];
}

function makeMexicoExpansionSquad(seed: number, baseOvr: number): MexicoCopaExtraPlayerTuple[] {
  const firstNames = [
    'Carlos', 'Diego', 'Luis', 'José', 'Miguel', 'Eduardo', 'Jorge', 'Alejandro',
    'Fernando', 'Daniel', 'Raúl', 'Héctor', 'Sergio', 'Andrés', 'Omar', 'Alan',
    'Jesús', 'Ricardo', 'Iván', 'Mauricio', 'Ángel', 'Roberto', 'Víctor', 'Bryan',
  ];
  const lastNames = [
    'Hernández', 'García', 'Martínez', 'López', 'González', 'Pérez', 'Rodríguez', 'Sánchez',
    'Ramírez', 'Cruz', 'Flores', 'Gómez', 'Morales', 'Vázquez', 'Reyes', 'Jiménez',
    'Torres', 'Díaz', 'Gutiérrez', 'Ruiz', 'Mendoza', 'Aguilar', 'Ortiz', 'Castillo',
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
    return [`${fn} ${ln}`, role, Math.max(56, Math.min(72, baseOvr + delta)), age, shirt, 'México'];
  });
}

/**
 * 14 clubes mexicanos da Liga de Expansión MX exclusivos da Copa MX,
 * somando 18 (Liga BBVA MX) + 14 = 32 clubes conforme especificação do usuário.
 */
export const MEXICO_COPA_EXTRA_2026: MexicoCopaExtraClubData[] = [
  { id: 'wl_mxe_lap', name: 'Atlético La Paz', shortName: 'Atl. La Paz', initials: 'LAP', reputation: 2, primaryColor: '#facc15', secondaryColor: '#111827', stadiumName: 'Estadio Guaycura', capacity: 5209, managerName: 'Raúl Rico', players: makeMexicoExpansionSquad(1, 64) },
  { id: 'wl_mxe_mor', name: 'Atlético Morelia', shortName: 'Atl. Morelia', initials: 'MOR', reputation: 2, primaryColor: '#facc15', secondaryColor: '#dc2626', stadiumName: 'Estadio Morelos', capacity: 35000, managerName: 'Ignacio Castro', players: makeMexicoExpansionSquad(2, 66) },
  { id: 'wl_mxe_can', name: 'Cancún FC', shortName: 'Cancún FC', initials: 'CAN', reputation: 2, primaryColor: '#0284c7', secondaryColor: '#111827', stadiumName: 'Estadio Andrés Quintana Roo', capacity: 18844, managerName: 'Luis Arce', players: makeMexicoExpansionSquad(3, 66) },
  { id: 'wl_mxe_cor', name: 'Correcaminos UAT', shortName: 'Correcaminos', initials: 'COR', reputation: 2, primaryColor: '#ea580c', secondaryColor: '#1e3a8a', stadiumName: 'Estadio Marte R. Gómez', capacity: 10520, managerName: 'Héctor Hugo Eugui', players: makeMexicoExpansionSquad(4, 63) },
  { id: 'wl_mxe_cah', name: 'Cruz Azul Hidalgo', shortName: 'Cruz Azul Hidalgo', initials: 'CAH', reputation: 2, primaryColor: '#1d4ed8', secondaryColor: '#dc2626', stadiumName: 'Estadio 10 de Diciembre', capacity: 17000, managerName: 'Joel Huiqui', players: makeMexicoExpansionSquad(5, 64) },
  { id: 'wl_mxe_dor', name: 'Dorados de Sinaloa', shortName: 'Dorados', initials: 'DOR', reputation: 2, primaryColor: '#facc15', secondaryColor: '#111827', stadiumName: 'Estadio Banorte', capacity: 23000, managerName: 'Sebastián Abreu', players: makeMexicoExpansionSquad(6, 65) },
  { id: 'wl_mxe_jai', name: 'Jaiba Brava (Tampico Madero)', shortName: 'Jaiba Brava', initials: 'JAI', reputation: 2, primaryColor: '#0284c7', secondaryColor: '#111827', stadiumName: 'Estadio Tamaulipas', capacity: 19667, managerName: 'Marco Antonio Ruiz', players: makeMexicoExpansionSquad(7, 65) },
  { id: 'wl_mxe_udg', name: 'Leones Negros (UdeG)', shortName: 'Leones Negros', initials: 'UDG', reputation: 2, primaryColor: '#111827', secondaryColor: '#facc15', stadiumName: 'Estadio Jalisco', capacity: 55020, managerName: 'Alfonso Sosa', players: makeMexicoExpansionSquad(8, 67) },
  { id: 'wl_mxe_min', name: 'Mineros de Zacatecas', shortName: 'Mineros', initials: 'MIN', reputation: 2, primaryColor: '#dc2626', secondaryColor: '#111827', stadiumName: 'Estadio Carlos Vega Villalba', capacity: 20068, managerName: 'Mario García', players: makeMexicoExpansionSquad(9, 65) },
  { id: 'wl_mxe_pir', name: 'Piratas FC', shortName: 'Piratas FC', initials: 'PIR', reputation: 2, primaryColor: '#dc2626', secondaryColor: '#1e3a8a', stadiumName: 'Estadio Luis Pirata Fuente', capacity: 28703, managerName: 'Juan Carlos Chávez', players: makeMexicoExpansionSquad(10, 64) },
  { id: 'wl_mxe_tap', name: 'Tapatío', shortName: 'Tapatío', initials: 'TAP', reputation: 2, primaryColor: '#dc2626', secondaryColor: '#1e3a8a', stadiumName: 'Estadio Akron', capacity: 49850, managerName: 'Arturo Ortega', players: makeMexicoExpansionSquad(11, 66) },
  { id: 'wl_mxe_tep', name: 'Tepatitlán FC', shortName: 'Tepatitlán', initials: 'TEP', reputation: 2, primaryColor: '#1e3a8a', secondaryColor: '#dc2626', stadiumName: 'Estadio Tepa Gómez', capacity: 12500, managerName: 'Héctor Real', players: makeMexicoExpansionSquad(12, 64) },
  { id: 'wl_mxe_tla', name: 'Tlaxcala FC', shortName: 'Tlaxcala FC', initials: 'TLA', reputation: 2, primaryColor: '#ea580c', secondaryColor: '#111827', stadiumName: 'Estadio Tlahuicole', capacity: 11135, managerName: 'Luis Orozco', players: makeMexicoExpansionSquad(13, 63) },
  { id: 'wl_mxe_ven', name: 'Venados FC', shortName: 'Venados FC', initials: 'VEN', reputation: 2, primaryColor: '#facc15', secondaryColor: '#15803d', stadiumName: 'Estadio Carlos Iturralde', capacity: 15087, managerName: 'Rigoberto Esparza', players: makeMexicoExpansionSquad(14, 65) },
];
