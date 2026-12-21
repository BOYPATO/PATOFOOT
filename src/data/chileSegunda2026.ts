import type { DetailedRole } from '../types/game';

export type ChileSegundaPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface ChileSegundaClubData {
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
  players: ChileSegundaPlayerTuple[];
}

interface ChileSegundaClubSeed {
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
  baseOvr: number;
  featuredPlayers?: ChileSegundaPlayerTuple[];
}

const CHILEAN_FIRST_NAMES = [
  'Agustín', 'Alejandro', 'Álvaro', 'Andrés', 'Bastián', 'Benjamín', 'Brayan',
  'Bruno', 'Camilo', 'Carlos', 'César', 'Claudio', 'Cristian', 'Cristóbal',
  'Daniel', 'David', 'Diego', 'Eduardo', 'Emiliano', 'Esteban', 'Fabián',
  'Felipe', 'Fernando', 'Francisco', 'Franco', 'Gabriel', 'Gonzalo', 'Guillermo',
  'Gustavo', 'Héctor', 'Ignacio', 'Iván', 'Jaime', 'Javier', 'Joaquín',
  'Jorge', 'José', 'Juan', 'Kevin', 'Leandro', 'Leonardo', 'Lucas', 'Luis',
  'Marcelo', 'Marco', 'Martín', 'Mateo', 'Matías', 'Mauricio', 'Maximiliano',
  'Miguel', 'Nicolás', 'Óscar', 'Pablo', 'Patricio', 'Pedro', 'Rafael',
  'Ricardo', 'Roberto', 'Rodrigo', 'Sebastián', 'Sergio', 'Simón', 'Tomás',
  'Vicente', 'Víctor', 'Yerko',
];

const CHILEAN_LAST_NAMES = [
  'Acevedo', 'Aguilera', 'Alarcón', 'Álvarez', 'Arancibia', 'Aránguiz', 'Araya',
  'Arce', 'Arias', 'Astudillo', 'Ávila', 'Baeza', 'Barrera', 'Barrios', 'Bustos',
  'Cabrera', 'Cáceres', 'Calderón', 'Campos', 'Cárdenas', 'Carrasco', 'Casanova',
  'Castillo', 'Castro', 'Céspedes', 'Chávez', 'Contreras', 'Córdoba', 'Cornejo',
  'Cortés', 'Cruz', 'Cuevas', 'Delgado', 'Díaz', 'Donoso', 'Durán', 'Escobar',
  'Espinoza', 'Farías', 'Fernández', 'Figueroa', 'Flores', 'Fuentes', 'Gajardo',
  'Gallardo', 'Gallegos', 'Garrido', 'Gómez', 'González', 'Gutiérrez', 'Guzmán',
  'Henríquez', 'Hernández', 'Herrera', 'Hidalgo', 'Huerta', 'Ibáñez', 'Iturra',
  'Jara', 'Jiménez', 'Jorquera', 'Lagos', 'Lara', 'Leiva', 'Loyola', 'López',
  'Llanos', 'Maldonado', 'Mancilla', 'Martínez', 'Medina', 'Mella', 'Mena',
  'Méndez', 'Mendoza', 'Meza', 'Miranda', 'Molina', 'Montes', 'Morales', 'Moreno',
  'Muñoz', 'Navarro', 'Nieto', 'Núñez', 'Ojeda', 'Olivares', 'Orellana', 'Ortiz',
  'Osorio', 'Pacheco', 'Palma', 'Paredes', 'Parra', 'Peña', 'Pérez', 'Pino',
  'Pinto', 'Pizarro', 'Poblete', 'Ponce', 'Quintana', 'Quiroga', 'Ramírez',
  'Ramos', 'Reyes', 'Ríos', 'Rivera', 'Robles', 'Rodríguez', 'Rojas', 'Romero',
  'Rosales', 'Rubio', 'Ruiz', 'Saavedra', 'Salazar', 'Salinas', 'Sánchez',
  'Sandoval', 'Santander', 'Sepúlveda', 'Serrano', 'Silva', 'Solís', 'Soto',
  'Suárez', 'Tapia', 'Toledo', 'Torres', 'Ulloa', 'Ureta', 'Uribe', 'Valdés',
  'Valdivia', 'Valenzuela', 'Vargas', 'Vásquez', 'Vega', 'Velásquez', 'Vera',
  'Vergara', 'Vidal', 'Villegas', 'Villarroel', 'Zamorano', 'Zepeda', 'Zúñiga',
];

const SQUAD_TEMPLATE: ReadonlyArray<{
  role: DetailedRole;
  ovrOffset: number;
  baseAge: number;
  shirt: number;
}> = [
  { role: 'GOL', ovrOffset: 1, baseAge: 28, shirt: 1 },
  { role: 'GOL', ovrOffset: -2, baseAge: 22, shirt: 12 },
  { role: 'ZAG', ovrOffset: 2, baseAge: 28, shirt: 2 },
  { role: 'ZAG', ovrOffset: 1, baseAge: 25, shirt: 6 },
  { role: 'ZAG', ovrOffset: -1, baseAge: 23, shirt: 15 },
  { role: 'ZAG', ovrOffset: -2, baseAge: 20, shirt: 24 },
  { role: 'LAT', ovrOffset: 1, baseAge: 26, shirt: 4 },
  { role: 'LAT', ovrOffset: -2, baseAge: 22, shirt: 14 },
  { role: 'LAT', ovrOffset: 1, baseAge: 25, shirt: 3 },
  { role: 'LAT', ovrOffset: -2, baseAge: 21, shirt: 13 },
  { role: 'VOL', ovrOffset: 2, baseAge: 27, shirt: 5 },
  { role: 'VOL', ovrOffset: 0, baseAge: 24, shirt: 16 },
  { role: 'VOL', ovrOffset: -2, baseAge: 21, shirt: 21 },
  { role: 'MEI', ovrOffset: 2, baseAge: 26, shirt: 8 },
  { role: 'MEI', ovrOffset: 0, baseAge: 23, shirt: 18 },
  { role: 'MEI', ovrOffset: 2, baseAge: 25, shirt: 10 },
  { role: 'MEI', ovrOffset: -1, baseAge: 22, shirt: 20 },
  { role: 'ATA', ovrOffset: 1, baseAge: 25, shirt: 7 },
  { role: 'ATA', ovrOffset: 1, baseAge: 24, shirt: 11 },
  { role: 'ATA', ovrOffset: -2, baseAge: 20, shirt: 17 },
  { role: 'ATA', ovrOffset: 2, baseAge: 27, shirt: 9 },
  { role: 'ATA', ovrOffset: -1, baseAge: 23, shirt: 19 },
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function buildChileanSquad(
  clubId: string,
  baseOvr: number,
  featuredPlayers: ChileSegundaPlayerTuple[] = []
): ChileSegundaPlayerTuple[] {
  let seed = hashString(clubId) || 3079;
  const nextRand = (): number => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const usedNames = new Set<string>(featuredPlayers.map((p) => p[0]));
  const remainingFeatured = [...featuredPlayers];
  const squad: ChileSegundaPlayerTuple[] = [];

  for (const slot of SQUAD_TEMPLATE) {
    const matchIdx = remainingFeatured.findIndex((p) => p[1] === slot.role);
    if (matchIdx >= 0) {
      squad.push(remainingFeatured.splice(matchIdx, 1)[0]);
      continue;
    }
    let fullName = '';
    for (let attempt = 0; attempt < 30; attempt++) {
      const fn = CHILEAN_FIRST_NAMES[Math.floor(nextRand() * CHILEAN_FIRST_NAMES.length)];
      const ln = CHILEAN_LAST_NAMES[Math.floor(nextRand() * CHILEAN_LAST_NAMES.length)];
      const candidate = `${fn} ${ln}`;
      if (!usedNames.has(candidate)) {
        fullName = candidate;
        usedNames.add(candidate);
        break;
      }
    }
    if (!fullName) fullName = `Diego Rojas`;
    const ageJitter = Math.floor(nextRand() * 5) - 2;
    const age = Math.max(18, Math.min(35, slot.baseAge + ageJitter));
    const ovrJitter = Math.floor(nextRand() * 3) - 1;
    const ovr = Math.max(58, Math.min(73, baseOvr + slot.ovrOffset + ovrJitter));
    const natRoll = nextRand();
    const nationality =
      natRoll < 0.84 ? 'Chile' : natRoll < 0.94 ? 'Argentina' : natRoll < 0.98 ? 'Uruguai' : 'Brasil';
    squad.push([fullName, slot.role, age, ovr, slot.shirt, nationality]);
  }
  return squad;
}

const CHILE_SEGUNDA_SEEDS: ChileSegundaClubSeed[] = [
  // === PROMOVIDOS À LIGA DE PRIMERA (1ª DIVISÃO EM 2027) ===
  {
    id: 'sa_chi2_cobreloa',
    name: 'CD Cobreloa',
    shortName: 'Cobreloa',
    reputation: 3,
    primaryColor: '#ea580c',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Zorros del Desierto',
    stadiumCapacity: 12346,
    managerName: 'César Bravo',
    tierLevel: 1,
    baseOvr: 68,
    featuredPlayers: [
      ['Gustavo Gotti', 'ATA', 32, 71, 9, 'Argentina'],
      ['Álvaro Delgado', 'MEI', 30, 70, 10, 'Chile'],
    ],
  },
  {
    id: 'sa_chi2_san_luis',
    name: 'San Luis de Quillota',
    shortName: 'San Luis',
    reputation: 2,
    primaryColor: '#facc15',
    secondaryColor: '#111111',
    stadiumName: 'Estadio Municipal Lucio Fariña',
    stadiumCapacity: 7680,
    managerName: 'Humberto Suazo',
    tierLevel: 1,
    baseOvr: 67,
    featuredPlayers: [
      ['Sebastián Parada', 'ATA', 25, 70, 9, 'Chile'],
    ],
  },

  // === PRIMERA B / LIGA DE ASCENSO 2027 (14 novos + U. La Calera & U. Concepción existentes = 16) ===
  {
    id: 'sa_chi2_antofagasta',
    name: 'Deportes Antofagasta',
    shortName: 'Antofagasta',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Calvo y Bascuñán',
    stadiumCapacity: 21178,
    managerName: 'Luis Marcoleta',
    tierLevel: 2,
    baseOvr: 65,
    featuredPlayers: [
      ['Brayan Hurtado', 'ATA', 26, 68, 7, 'Venezuela'],
      ['Diego Rojas', 'MEI', 31, 68, 10, 'Chile'],
      ['Josepablo Monreal', 'ATA', 29, 67, 9, 'Chile'],
    ],
  },
  {
    id: 'sa_chi2_santiago_wanderers',
    name: 'Santiago Wanderers',
    shortName: 'S. Wanderers',
    reputation: 3,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Elías Figueroa Brander',
    stadiumCapacity: 20575,
    managerName: 'Francisco Palladino',
    tierLevel: 2,
    baseOvr: 66,
    featuredPlayers: [
      ['Leandro Navarro', 'VOL', 34, 68, 5, 'Argentina'],
    ],
  },
  {
    id: 'sa_chi2_magallanes',
    name: 'Deportes Magallanes',
    shortName: 'Magallanes',
    reputation: 2,
    primaryColor: '#38bdf8',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Municipal de San Bernardo',
    stadiumCapacity: 3500,
    managerName: 'Miguel Ponce',
    tierLevel: 2,
    baseOvr: 65,
    featuredPlayers: [
      ['Cristóbal Jorquera', 'MEI', 37, 68, 10, 'Chile'],
      ['Matías Fredes', 'ATA', 25, 67, 9, 'Chile'],
    ],
  },
  {
    id: 'sa_chi2_san_marcos',
    name: 'San Marcos de Arica',
    shortName: 'San Marcos',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Carlos Dittborn',
    stadiumCapacity: 10000,
    managerName: 'Iván Sandrock',
    tierLevel: 2,
    baseOvr: 64,
    featuredPlayers: [
      ['Andrés Barboza', 'ZAG', 31, 66, 2, 'Uruguai'],
      ['Alfredo Ábalos', 'MEI', 39, 66, 10, 'Argentina'],
      ['Camilo Melivilu', 'ATA', 32, 66, 9, 'Chile'],
      ['Yerko Águila', 'LAT', 29, 65, 3, 'Chile'],
      ['Boris Sagredo', 'MEI', 37, 65, 8, 'Chile'],
      ['Gonzalo Reyes', 'ATA', 30, 65, 11, 'Chile'],
    ],
  },
  {
    id: 'sa_chi2_recoleta',
    name: 'Deportes Recoleta',
    shortName: 'Recoleta',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Leonel Sánchez Lineros',
    stadiumCapacity: 5000,
    managerName: 'Francisco Arrué',
    tierLevel: 2,
    baseOvr: 64,
    featuredPlayers: [
      ['Álvaro Salazar', 'GOL', 33, 66, 1, 'Chile'],
      ['Francisco Alarcón', 'ZAG', 36, 65, 2, 'Chile'],
      ['Christian Cepeda', 'ZAG', 34, 65, 6, 'Argentina'],
      ['Camilo Rodríguez', 'LAT', 31, 65, 4, 'Chile'],
      ['Branco Provoste', 'MEI', 26, 66, 10, 'Chile'],
      ['Germán Estigarribia', 'ATA', 29, 67, 9, 'Argentina'],
      ['Felipe Flores', 'ATA', 39, 65, 11, 'Chile'],
      ['Gonzalo Álvarez', 'ATA', 29, 65, 7, 'Chile'],
    ],
  },
  {
    id: 'sa_chi2_copiapo',
    name: 'Deportes Copiapó',
    shortName: 'Copiapó',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Luis Valenzuela Hermosilla',
    stadiumCapacity: 8000,
    managerName: 'Hernán Caputto',
    tierLevel: 2,
    baseOvr: 65,
  },
  {
    id: 'sa_chi2_union_espanola',
    name: 'Unión Española',
    shortName: 'U. Española',
    reputation: 3,
    primaryColor: '#dc2626',
    secondaryColor: '#facc15',
    stadiumName: 'Estadio Santa Laura',
    stadiumCapacity: 19887,
    managerName: 'Gonzalo Villagra',
    tierLevel: 2,
    baseOvr: 66,
    featuredPlayers: [
      ['Kevin Contreras', 'VOL', 24, 67, 5, 'Chile'],
      ['Gabriel Norambuena', 'ATA', 23, 68, 11, 'Chile'],
    ],
  },
  {
    id: 'sa_chi2_iquique',
    name: 'Deportes Iquique',
    shortName: 'Dep. Iquique',
    reputation: 3,
    primaryColor: '#38bdf8',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Tierra de Campeones',
    stadiumCapacity: 13171,
    managerName: 'Hernán Peña',
    tierLevel: 2,
    baseOvr: 66,
    featuredPlayers: [
      ['Diego Orellana', 'VOL', 32, 67, 5, 'Chile'],
      ['Edson Puch', 'MEI', 40, 69, 10, 'Chile'],
      ['Álvaro Ramos', 'ATA', 34, 69, 9, 'Chile'],
    ],
  },
  {
    id: 'sa_chi2_puerto_montt',
    name: 'Deportes Puerto Montt',
    shortName: 'Puerto Montt',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Regional de Chinquihue',
    stadiumCapacity: 10000,
    managerName: 'Jaime Vera',
    tierLevel: 2,
    baseOvr: 63,
    featuredPlayers: [
      ['Luis Ureta', 'GOL', 27, 65, 1, 'Chile'],
      ['Maximiliano Riveros', 'ZAG', 29, 64, 2, 'Chile'],
      ['Ariel Morales', 'ZAG', 27, 64, 6, 'Chile'],
      ['Byron Nieto', 'LAT', 28, 65, 4, 'Chile'],
    ],
  },
  {
    id: 'sa_chi2_temuco',
    name: 'Deportes Temuco',
    shortName: 'Dep. Temuco',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Germán Becker',
    stadiumCapacity: 18413,
    managerName: 'Arturo Sanhueza',
    tierLevel: 2,
    baseOvr: 64,
    featuredPlayers: [
      ['Yerko Urra', 'GOL', 29, 66, 1, 'Chile'],
      ['Luis Casanova', 'ZAG', 33, 67, 2, 'Chile'],
      ['Diego Buonanotte', 'MEI', 38, 67, 10, 'Argentina'],
      ['Luis Acevedo', 'ATA', 29, 66, 9, 'Uruguai'],
      ['Franco Ortega', 'ATA', 27, 65, 7, 'Chile'],
    ],
  },
  {
    id: 'sa_chi2_curico_unido',
    name: 'Curicó Unido',
    shortName: 'Curicó Unido',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio La Granja',
    stadiumCapacity: 8278,
    managerName: 'Damián Muñoz',
    tierLevel: 2,
    baseOvr: 64,
    featuredPlayers: [
      ['Rodrigo Colombo', 'ZAG', 33, 65, 2, 'Argentina'],
      ['Ronald De La Fuente', 'LAT', 35, 65, 3, 'Chile'],
      ['Cristopher Medina', 'LAT', 26, 65, 4, 'Chile'],
      ['Leandro Benegas', 'ATA', 37, 67, 9, 'Argentina'],
    ],
  },
  {
    id: 'sa_chi2_santa_cruz',
    name: 'Deportes Santa Cruz',
    shortName: 'Santa Cruz',
    reputation: 1,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Joaquín Muñoz García',
    stadiumCapacity: 5000,
    managerName: 'Nelson Garrido',
    tierLevel: 2,
    baseOvr: 62,
  },
  {
    id: 'sa_chi2_union_san_felipe',
    name: 'Unión San Felipe',
    shortName: 'U. San Felipe',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Municipal de San Felipe',
    stadiumCapacity: 10000,
    managerName: 'Luis Landeros',
    tierLevel: 2,
    baseOvr: 63,
  },
  {
    id: 'sa_chi2_trasandino',
    name: 'Trasandino de Los Andes',
    shortName: 'Trasandino',
    reputation: 1,
    primaryColor: '#15803d',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Regional de Los Andes',
    stadiumCapacity: 3300,
    managerName: 'Fernando Gutiérrez',
    tierLevel: 2,
    baseOvr: 62,
    featuredPlayers: [
      ['Matías Torres', 'ZAG', 26, 64, 2, 'Chile'],
      ['Jens Buss', 'LAT', 29, 64, 4, 'Chile'],
      ['Javier Quiñones', 'ATA', 25, 64, 9, 'Chile'],
    ],
  },

  // === REBAIXADO À SEGUNDA DIVISIÓN PROFESIONAL (3ª DIVISÃO EM 2027) ===
  {
    id: 'sa_chi2_rangers',
    name: 'Rangers de Talca',
    shortName: 'Rangers',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#111111',
    stadiumName: 'Estadio Fiscal de Talca',
    stadiumCapacity: 16070,
    managerName: 'Ivo Basay',
    tierLevel: 3,
    baseOvr: 63,
    featuredPlayers: [
      ['José Luis Gamonal', 'GOL', 36, 65, 1, 'Chile'],
      ['Carlos Labrín', 'ZAG', 35, 65, 2, 'Chile'],
      ['Alejandro Márquez', 'VOL', 34, 65, 5, 'Chile'],
      ['Sebastián Ribas', 'ATA', 38, 66, 9, 'Uruguai'],
    ],
  },
];

export const CHILE_SEGUNDA_2026: ChileSegundaClubData[] = CHILE_SEGUNDA_SEEDS.map((seed) => ({
  id: seed.id,
  name: seed.name,
  shortName: seed.shortName,
  reputation: seed.reputation,
  primaryColor: seed.primaryColor,
  secondaryColor: seed.secondaryColor,
  stadiumName: seed.stadiumName,
  stadiumCapacity: seed.stadiumCapacity,
  managerName: seed.managerName,
  tierLevel: seed.tierLevel,
  players: buildChileanSquad(seed.id, seed.baseOvr, seed.featuredPlayers),
}));
