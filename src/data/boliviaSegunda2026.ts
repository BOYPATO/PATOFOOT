import type { Club, DetailedRole } from '../types/game';

export const CURRENT_BOLIVIA_SEGUNDA_VERSION = 1;

export type BoliviaSegundaPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface BoliviaSegundaClubData {
  id: string;
  name: string;
  shortName: string;
  reputation: number;
  primaryColor: string;
  secondaryColor: string;
  stadiumName: string;
  stadiumCapacity: number;
  managerName: string;
  tierLevel: 1 | 2 | 3;
  players: BoliviaSegundaPlayerTuple[];
}

interface BoliviaSegundaClubSeed {
  id: string;
  name: string;
  shortName: string;
  reputation: number;
  primaryColor: string;
  secondaryColor: string;
  stadiumName: string;
  stadiumCapacity: number;
  managerName: string;
  baseOvr: number;
}

const BOLIVIAN_FIRST_NAMES = [
  'Adrián', 'Alan', 'Alejandro', 'Álvaro', 'Andrés', 'Ángel', 'Antonio', 'Braulio',
  'Bruno', 'Bryan', 'Carlos', 'César', 'Cristian', 'Daniel', 'Darío', 'David',
  'Denilson', 'Diego', 'Douglas', 'Edgar', 'Eduardo', 'Edwin', 'Elías', 'Emilio',
  'Enrique', 'Erick', 'Erwin', 'Ezequiel', 'Fabián', 'Fernando', 'Francisco', 'Franz',
  'Gabriel', 'Gary', 'Gastón', 'Gonzalo', 'Guillermo', 'Gustavo', 'Héctor', 'Henry',
  'Hernán', 'Hugo', 'Ignacio', 'Iván', 'Jaime', 'Javier', 'Jesús', 'Jhon',
  'Jhonnathan', 'Joaquín', 'Joel', 'Jorge', 'José', 'Josué', 'Juan', 'Julio',
  'Kevin', 'Leandro', 'Leonardo', 'Lucas', 'Luis', 'Marcelo', 'Marco', 'Mario',
  'Martín', 'Mateo', 'Matías', 'Mauricio', 'Miguel', 'Moisés', 'Nicolás', 'Óscar',
  'Pablo', 'Pedro', 'Rafael', 'Ramiro', 'Raúl', 'Renán', 'Ricardo', 'Roberto',
  'Rodrigo', 'Rolando', 'Ronald', 'Rubén', 'Samuel', 'Santiago', 'Saúl', 'Sebastián',
  'Sergio', 'Víctor', 'Wálter', 'Wílber', 'Yimy',
];

const BOLIVIAN_LAST_NAMES = [
  'Acosta', 'Aguilar', 'Alarcón', 'Aliaga', 'Alvarado', 'Álvarez', 'Andrade', 'Arancibia',
  'Arce', 'Arias', 'Arroyo', 'Ávila', 'Ayala', 'Baldivieso', 'Barrera', 'Bazán',
  'Bejarano', 'Benítez', 'Cabrera', 'Calizaya', 'Callisaya', 'Camacho', 'Campos', 'Canedo',
  'Cardozo', 'Carrasco', 'Castillo', 'Castro', 'Céspedes', 'Chávez', 'Choque', 'Claure',
  'Coimbra', 'Colque', 'Condori', 'Córdoba', 'Coronel', 'Cruz', 'Cuéllar', 'Daza',
  'Delgado', 'Díaz', 'Domínguez', 'Durán', 'Eguez', 'Escalante', 'Escobar', 'Espinoza',
  'Estrada', 'Fernández', 'Flores', 'Fuentes', 'Galarza', 'Galindo', 'Gamboa', 'García',
  'Gómez', 'Gonzales', 'Gutiérrez', 'Guzmán', 'Herbas', 'Herrera', 'Hinojosa', 'Huanca',
  'Hurtado', 'Ibáñez', 'Jordán', 'Justiniano', 'Lizarazu', 'Loayza', 'López', 'Lora',
  'Luján', 'Mamani', 'Martínez', 'Medina', 'Mejía', 'Melgar', 'Méndez', 'Mendoza',
  'Mercado', 'Miranda', 'Molina', 'Montaño', 'Morales', 'Moreno', 'Mosquera', 'Muñoz',
  'Navarro', 'Nina', 'Núñez', 'Orellana', 'Ortiz', 'Pacheco', 'Padilla', 'Paredes',
  'Paz', 'Peña', 'Peralta', 'Pérez', 'Pinto', 'Pizarro', 'Poma', 'Prado',
  'Quinteros', 'Quiroga', 'Quispe', 'Ramírez', 'Ramos', 'Ribera', 'Ríos', 'Roca',
  'Rocha', 'Rodríguez', 'Rojas', 'Romero', 'Rosales', 'Ruiz', 'Saavedra', 'Salazar',
  'Salinas', 'Sánchez', 'Sandoval', 'Santistevan', 'Saucedo', 'Segovia', 'Serrano', 'Siles',
  'Silva', 'Solís', 'Soria', 'Sosa', 'Suárez', 'Taborga', 'Tapia', 'Terrazas',
  'Ticona', 'Torrico', 'Ureña', 'Vaca', 'Valdivia', 'Valverde', 'Vargas', 'Vásquez',
  'Vega', 'Velasco', 'Villarroel', 'Villegas', 'Yañez', 'Zabala', 'Zambrana', 'Zeballos',
];

const SQUAD_TEMPLATE: ReadonlyArray<{
  role: DetailedRole;
  ovrOffset: number;
  baseAge: number;
  shirt: number;
}> = [
  // Goleiros (2)
  { role: 'GOL', ovrOffset: 1, baseAge: 27, shirt: 1 },
  { role: 'GOL', ovrOffset: -2, baseAge: 21, shirt: 12 },
  // Zagueiros (4)
  { role: 'ZAG', ovrOffset: 2, baseAge: 28, shirt: 2 },
  { role: 'ZAG', ovrOffset: 1, baseAge: 25, shirt: 6 },
  { role: 'ZAG', ovrOffset: -1, baseAge: 22, shirt: 15 },
  { role: 'ZAG', ovrOffset: -2, baseAge: 20, shirt: 24 },
  // Laterais (4)
  { role: 'LAT', ovrOffset: 1, baseAge: 26, shirt: 4 },
  { role: 'LAT', ovrOffset: -2, baseAge: 21, shirt: 14 },
  { role: 'LAT', ovrOffset: 1, baseAge: 24, shirt: 3 },
  { role: 'LAT', ovrOffset: -2, baseAge: 20, shirt: 13 },
  // Meio-campo (7)
  { role: 'VOL', ovrOffset: 2, baseAge: 27, shirt: 5 },
  { role: 'VOL', ovrOffset: 0, baseAge: 24, shirt: 16 },
  { role: 'VOL', ovrOffset: -2, baseAge: 21, shirt: 21 },
  { role: 'MEI', ovrOffset: 2, baseAge: 26, shirt: 8 },
  { role: 'MEI', ovrOffset: 0, baseAge: 23, shirt: 18 },
  { role: 'MEI', ovrOffset: 2, baseAge: 25, shirt: 10 },
  { role: 'MEI', ovrOffset: -1, baseAge: 21, shirt: 20 },
  // Ataque (5)
  { role: 'ATA', ovrOffset: 1, baseAge: 25, shirt: 7 },
  { role: 'ATA', ovrOffset: 1, baseAge: 24, shirt: 11 },
  { role: 'ATA', ovrOffset: -2, baseAge: 20, shirt: 17 },
  { role: 'ATA', ovrOffset: 2, baseAge: 26, shirt: 9 },
  { role: 'ATA', ovrOffset: -1, baseAge: 22, shirt: 19 },
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function generateBolivianSquad(
  clubId: string,
  baseOvr: number
): BoliviaSegundaPlayerTuple[] {
  let seed = hashString(clubId) || 2027;
  const nextRand = (): number => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const usedNames = new Set<string>();
  return SQUAD_TEMPLATE.map((slot) => {
    let fullName = '';
    for (let attempt = 0; attempt < 30; attempt++) {
      const fn = BOLIVIAN_FIRST_NAMES[Math.floor(nextRand() * BOLIVIAN_FIRST_NAMES.length)];
      const ln = BOLIVIAN_LAST_NAMES[Math.floor(nextRand() * BOLIVIAN_LAST_NAMES.length)];
      const candidate = `${fn} ${ln}`;
      if (!usedNames.has(candidate)) {
        fullName = candidate;
        usedNames.add(candidate);
        break;
      }
    }
    if (!fullName) {
      fullName = `Carlos Mamani`;
    }
    const ageJitter = Math.floor(nextRand() * 5) - 2;
    const age = Math.max(18, Math.min(35, slot.baseAge + ageJitter));
    const ovrJitter = Math.floor(nextRand() * 3) - 1;
    const ovr = Math.max(54, Math.min(69, baseOvr + slot.ovrOffset + ovrJitter));
    const natRoll = nextRand();
    const nationality =
      natRoll < 0.85 ? 'Bolívia' : natRoll < 0.92 ? 'Argentina' : natRoll < 0.97 ? 'Brasil' : 'Paraguai';
    return [fullName, slot.role, age, ovr, slot.shirt, nationality];
  });
}

const BOLIVIA_SEGUNDA_SEEDS: BoliviaSegundaClubSeed[] = [
  {
    id: 'sa_bol2_in_san_juan',
    name: 'I. N. San Juan F. C.',
    shortName: 'IN San Juan',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Samuel Vaca Jiménez',
    stadiumCapacity: 18000,
    managerName: 'David Perdiguero',
    baseOvr: 65,
  },
  {
    id: 'sa_bol2_mineros_potosi',
    name: 'C. D. Mineros Potosí',
    shortName: 'Mineros Potosí',
    reputation: 2,
    primaryColor: '#b91c1c',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Potosí',
    stadiumCapacity: 6000,
    managerName: 'Francisco Argüello',
    baseOvr: 64,
  },
  {
    id: 'sa_bol2_dep_san_martin',
    name: 'Deportivo San Martín',
    shortName: 'Dep. San Martín',
    reputation: 2,
    primaryColor: '#16a34a',
    secondaryColor: '#facc15',
    stadiumName: 'Estadio Provincial Ovidio Messa',
    stadiumCapacity: 12000,
    managerName: 'Marcos Ferrufino',
    baseOvr: 63,
  },
  {
    id: 'sa_bol2_virginia_usc',
    name: 'Virginia U. S. C.',
    shortName: 'Virginia USC',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Municipal Distrito 5',
    stadiumCapacity: 5000,
    managerName: 'Manuel Sánchez',
    baseOvr: 63,
  },
  {
    id: 'sa_bol2_atl_independiente',
    name: 'Atlético Independiente',
    shortName: 'Atl. Independiente',
    reputation: 1,
    primaryColor: '#dc2626',
    secondaryColor: '#1d4ed8',
    stadiumName: 'Estadio Félix Capriles',
    stadiumCapacity: 32000,
    managerName: 'Roberto Pérez',
    baseOvr: 62,
  },
  {
    id: 'sa_bol2_26_febrero',
    name: '26 de Febrero',
    shortName: '26 de Febrero',
    reputation: 1,
    primaryColor: '#1e3a8a',
    secondaryColor: '#facc15',
    stadiumName: 'Estadio Municipal de Colquiri',
    stadiumCapacity: 4500,
    managerName: 'Julio Quinteros',
    baseOvr: 61,
  },
  {
    id: 'sa_bol2_em_huanuni',
    name: 'Empresa Minera Huanuni',
    shortName: 'EM Huanuni',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    stadiumName: 'Estadio Manuel Flores',
    stadiumCapacity: 10000,
    managerName: 'Daniel Ayala',
    baseOvr: 63,
  },
  {
    id: 'sa_bol2_dep_tigres',
    name: 'Deportivo Tigres F. C.',
    shortName: 'Dep. Tigres',
    reputation: 1,
    primaryColor: '#f59e0b',
    secondaryColor: '#111111',
    stadiumName: 'Estadio Capitán José Angulo',
    stadiumCapacity: 7000,
    managerName: 'David Quiruchi',
    baseOvr: 61,
  },
  {
    id: 'sa_bol2_ciudad_nueva_sc',
    name: 'Ciudad Nueva Santa Cruz Academia F. C.',
    shortName: 'Ciudad Nueva SC',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Edgar Peña Gutiérrez',
    stadiumCapacity: 15000,
    managerName: 'Cristian Tórrez',
    baseOvr: 63,
  },
  {
    id: 'sa_bol2_union_tarija',
    name: 'Unión Tarija',
    shortName: 'Unión Tarija',
    reputation: 1,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio IV Centenario',
    stadiumCapacity: 15000,
    managerName: 'Luis Palacios',
    baseOvr: 61,
  },
  {
    id: 'sa_bol2_tiquipaya',
    name: 'Tiquipaya F. C.',
    shortName: 'Tiquipaya',
    reputation: 1,
    primaryColor: '#16a34a',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Sebastián Ramírez',
    stadiumCapacity: 5500,
    managerName: 'Marcelo Angulo',
    baseOvr: 60,
  },
  {
    id: 'sa_bol2_dep_fatic',
    name: 'Deportivo Fatic',
    shortName: 'Dep. Fatic',
    reputation: 2,
    primaryColor: '#991b1b',
    secondaryColor: '#facc15',
    stadiumName: 'Estadio Municipal de El Alto',
    stadiumCapacity: 25000,
    managerName: 'Sergio Apaza',
    baseOvr: 62,
  },
  {
    id: 'sa_bol2_atl_sucre',
    name: 'Atlético Sucre',
    shortName: 'Atl. Sucre',
    reputation: 1,
    primaryColor: '#0f172a',
    secondaryColor: '#dc2626',
    stadiumName: 'Estadio Olímpico Patria',
    stadiumCapacity: 30700,
    managerName: 'Jorge Arandia',
    baseOvr: 60,
  },
  {
    id: 'sa_bol2_chaco_pando',
    name: 'Chaco F. C. Pando',
    shortName: 'Chaco Pando',
    reputation: 1,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Roberto Jordán Cuéllar',
    stadiumCapacity: 24000,
    managerName: 'Óscar Sanz',
    baseOvr: 59,
  },
  {
    id: 'sa_bol2_wilstermann_coop',
    name: '10 de Noviembre Wilstermann Cooperativas',
    shortName: 'Wilstermann Coop.',
    reputation: 1,
    primaryColor: '#dc2626',
    secondaryColor: '#1d4ed8',
    stadiumName: 'Estadio Víctor Agustín Ugarte',
    stadiumCapacity: 32105,
    managerName: 'Víctor Hugo Andrada',
    baseOvr: 61,
  },
  {
    id: 'sa_bol2_primero_mayo',
    name: 'Primero de Mayo F. C.',
    shortName: 'Primero de Mayo',
    reputation: 1,
    primaryColor: '#1e40af',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Gran Mamoré',
    stadiumCapacity: 15000,
    managerName: 'Cristian Farah',
    baseOvr: 60,
  },
];

export const BOLIVIA_SEGUNDA_2026: BoliviaSegundaClubData[] = BOLIVIA_SEGUNDA_SEEDS.map((seed) => ({
  id: seed.id,
  name: seed.name,
  shortName: seed.shortName,
  reputation: seed.reputation,
  primaryColor: seed.primaryColor,
  secondaryColor: seed.secondaryColor,
  stadiumName: seed.stadiumName,
  stadiumCapacity: seed.stadiumCapacity,
  managerName: seed.managerName,
  tierLevel: 2,
  players: generateBolivianSquad(seed.id, seed.baseOvr),
}));

/**
 * Resolve o tier boliviano (1 = División Profesional, 2 = Segunda Divisão, 3 = Associações Regionais).
 */
export function resolveDefaultBoliviaTier(
  club: Pick<Club, 'id' | 'country' | 'division' | 'boliviaLeagueTier'>
): 1 | 2 | 3 {
  if (club.boliviaLeagueTier === 1 || club.boliviaLeagueTier === 2 || club.boliviaLeagueTier === 3) {
    return club.boliviaLeagueTier;
  }
  return club.id.startsWith('sa_bol2_') ? 2 : 1;
}
