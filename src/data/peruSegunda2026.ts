import type { DetailedRole } from '../types/game';

export type PeruSegundaPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface PeruSegundaClubData {
  id: string;
  name: string;
  shortName: string;
  reputation: number;
  primaryColor: string;
  secondaryColor: string;
  stadiumName: string;
  stadiumCapacity: number;
  managerName: string;
  tierLevel: 1 | 2;
  isAffiliate?: boolean;
  affiliateOf?: string;
  players: PeruSegundaPlayerTuple[];
}

interface PeruSegundaClubSeed {
  id: string;
  name: string;
  shortName: string;
  reputation: number;
  primaryColor: string;
  secondaryColor: string;
  stadiumName: string;
  stadiumCapacity: number;
  managerName: string;
  tierLevel: 1 | 2;
  isAffiliate?: boolean;
  affiliateOf?: string;
  baseOvr: number;
  featuredPlayers?: PeruSegundaPlayerTuple[];
}

export const PERU_AFFILIATE_CLUB_IDS = new Set<string>([
  'sa_per2_alianza_lima_b',
  'sa_per2_sport_huancayo_b',
]);

const PERUVIAN_FIRST_NAMES = [
  'Adrián', 'Aldo', 'Alejandro', 'Alex', 'Alfonso', 'Álvaro', 'Anderson',
  'Andrés', 'Ángel', 'Anthony', 'Armando', 'Axel', 'Benjamín', 'Brandon',
  'Brayan', 'Bryan', 'Carlos', 'César', 'Christian', 'Claudio', 'Cristhian',
  'Cristian', 'Daniel', 'Darío', 'David', 'Diego', 'Édgar', 'Édison',
  'Eduardo', 'Emanuel', 'Erick', 'Esteban', 'Fabián', 'Fernando', 'Francisco',
  'Gabriel', 'Gerson', 'Gianmarco', 'Gustavo', 'Héctor', 'Hernán', 'Hugo',
  'Ignacio', 'Isaac', 'Iván', 'Jair', 'Jairo', 'Javier', 'Jean', 'Jefferson',
  'Jesús', 'Joaquín', 'Joel', 'Johan', 'John', 'Jonathan', 'Jorge', 'José',
  'Juan', 'Julio', 'Kelvin', 'Kevin', 'Leonardo', 'Lucas', 'Luis', 'Manuel',
  'Marco', 'Marcos', 'Mario', 'Martín', 'Mateo', 'Matías', 'Mauricio',
  'Miguel', 'Nicolás', 'Óscar', 'Pablo', 'Paolo', 'Pedro', 'Piero', 'Rafael',
  'Raúl', 'Renato', 'Ricardo', 'Roberto', 'Rodrigo', 'Ronald', 'Rubén',
  'Santiago', 'Sebastián', 'Sergio', 'Víctor', 'Walter', 'Wilmer', 'Yordy',
];

const PERUVIAN_LAST_NAMES = [
  'Acosta', 'Aguilar', 'Aguirre', 'Alarcón', 'Alfaro', 'Alvarado', 'Álvarez',
  'Ampuero', 'Aparicio', 'Aquino', 'Arce', 'Arias', 'Ascues', 'Ávila',
  'Balarín', 'Barco', 'Bazán', 'Benítez', 'Bernales', 'Bolaños', 'Bustamante',
  'Cabrera', 'Cáceres', 'Calderón', 'Calle', 'Camacho', 'Campos', 'Cano',
  'Caro', 'Carranza', 'Carrillo', 'Casas', 'Castillo', 'Castro', 'Céspedes',
  'Chávez', 'Chira', 'Córdova', 'Cornejo', 'Correa', 'Cruz', 'Cueto',
  'Dávila', 'Delgado', 'Díaz', 'Domínguez', 'Duarte', 'Durán', 'Espinosa',
  'Estrada', 'Fernández', 'Flores', 'Fuentes', 'Gálvez', 'Gamarra', 'García',
  'Gómez', 'Gonzales', 'Guevara', 'Gutiérrez', 'Guzmán', 'Heredia', 'Herrera',
  'Huamán', 'Huerta', 'Ibáñez', 'Ibarra', 'Jiménez', 'Lazo', 'León', 'Linares',
  'Liza', 'López', 'Loyola', 'Luján', 'Madrid', 'Maldonado', 'Manzaneda',
  'Medina', 'Mejía', 'Mendoza', 'Meza', 'Miranda', 'Molina', 'Montenegro',
  'Morales', 'Moreno', 'Muñoz', 'Navarro', 'Núñez', 'Ojeda', 'Olivares',
  'Ordóñez', 'Ortiz', 'Pacheco', 'Palacios', 'Paredes', 'Paz', 'Peña',
  'Peralta', 'Pérez', 'Pinto', 'Ponce', 'Quispe', 'Ramírez', 'Ramos', 'Reyes',
  'Ríos', 'Rivas', 'Rivera', 'Robles', 'Rodríguez', 'Rojas', 'Romero', 'Ruiz',
  'Salas', 'Salazar', 'Sánchez', 'Sandoval', 'Santamaría', 'Silva', 'Solís',
  'Soto', 'Suárez', 'Tapia', 'Torres', 'Valdez', 'Valencia', 'Valera',
  'Vargas', 'Vásquez', 'Vega', 'Velásquez', 'Vera', 'Vílchez', 'Villamarín',
  'Yotún', 'Zambrano', 'Zapata', 'Zúñiga',
];

const SQUAD_TEMPLATE: ReadonlyArray<{
  role: DetailedRole;
  ovrOffset: number;
  baseAge: number;
  shirt: number;
}> = [
  { role: 'GOL', ovrOffset: 1, baseAge: 27, shirt: 1 },
  { role: 'GOL', ovrOffset: -2, baseAge: 20, shirt: 12 },
  { role: 'ZAG', ovrOffset: 2, baseAge: 28, shirt: 2 },
  { role: 'ZAG', ovrOffset: 1, baseAge: 24, shirt: 6 },
  { role: 'ZAG', ovrOffset: -1, baseAge: 21, shirt: 15 },
  { role: 'ZAG', ovrOffset: -2, baseAge: 19, shirt: 24 },
  { role: 'LAT', ovrOffset: 1, baseAge: 25, shirt: 4 },
  { role: 'LAT', ovrOffset: -2, baseAge: 20, shirt: 14 },
  { role: 'LAT', ovrOffset: 1, baseAge: 24, shirt: 3 },
  { role: 'LAT', ovrOffset: -2, baseAge: 19, shirt: 13 },
  { role: 'VOL', ovrOffset: 2, baseAge: 26, shirt: 5 },
  { role: 'VOL', ovrOffset: 0, baseAge: 22, shirt: 16 },
  { role: 'VOL', ovrOffset: -2, baseAge: 19, shirt: 21 },
  { role: 'MEI', ovrOffset: 2, baseAge: 25, shirt: 8 },
  { role: 'MEI', ovrOffset: 0, baseAge: 21, shirt: 18 },
  { role: 'MEI', ovrOffset: 2, baseAge: 26, shirt: 10 },
  { role: 'MEI', ovrOffset: -1, baseAge: 19, shirt: 20 },
  { role: 'ATA', ovrOffset: 1, baseAge: 24, shirt: 7 },
  { role: 'ATA', ovrOffset: 1, baseAge: 23, shirt: 11 },
  { role: 'ATA', ovrOffset: -2, baseAge: 18, shirt: 17 },
  { role: 'ATA', ovrOffset: 2, baseAge: 27, shirt: 9 },
  { role: 'ATA', ovrOffset: -1, baseAge: 20, shirt: 19 },
];

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildPeruvianSquad(
  clubId: string,
  baseOvr: number,
  featured: PeruSegundaPlayerTuple[] = [],
  youngSquad?: boolean
): PeruSegundaPlayerTuple[] {
  const rng = makeRng(hashSeed(clubId));
  const usedNames = new Set(featured.map((p) => p[0]));
  const usedShirts = new Set(featured.map((p) => p[4]));
  const result: PeruSegundaPlayerTuple[] = [...featured];

  for (let i = 0; i < SQUAD_TEMPLATE.length && result.length < 22; i++) {
    const slot = SQUAD_TEMPLATE[i];
    if (featured.some((f) => f[1] === slot.role && f[4] === slot.shirt)) {
      continue;
    }
    let name = '';
    for (let attempt = 0; attempt < 25; attempt++) {
      const fn = PERUVIAN_FIRST_NAMES[Math.floor(rng() * PERUVIAN_FIRST_NAMES.length)];
      const ln = PERUVIAN_LAST_NAMES[Math.floor(rng() * PERUVIAN_LAST_NAMES.length)];
      const candidate = `${fn} ${ln}`;
      if (!usedNames.has(candidate)) {
        name = candidate;
        usedNames.add(candidate);
        break;
      }
    }
    if (!name) name = `Jugador ${i + 1}`;
    const variance = Math.floor(rng() * 3) - 1;
    const ovr = Math.max(50, Math.min(72, baseOvr + slot.ovrOffset + variance));
    const ageBase = youngSquad ? Math.min(22, Math.max(17, slot.baseAge - 4)) : slot.baseAge;
    const age = Math.max(17, Math.min(34, ageBase + Math.floor(rng() * 3) - 1));
    let shirt = slot.shirt;
    while (usedShirts.has(shirt)) shirt++;
    usedShirts.add(shirt);
    result.push([name, slot.role, age, ovr, shirt, 'Peru']);
  }

  return result;
}

const SEEDS: PeruSegundaClubSeed[] = [
  // === PROMOVIDOS À LIGA 1 (2026 -> 2027) ===
  {
    id: 'sa_per2_san_martin',
    name: 'Universidad San Martín',
    shortName: 'San Martín',
    reputation: 67,
    primaryColor: '#FFFFFF',
    secondaryColor: '#1E3A8A',
    stadiumName: 'Estadio Villa Deportiva USMP',
    stadiumCapacity: 3000,
    managerName: 'Víctor Rivera',
    tierLevel: 1,
    baseOvr: 66,
    featuredPlayers: [
      ['Gerson Barreto', 'VOL', 30, 68, 5, 'Peru'],
      ['Junior Ponce', 'MEI', 32, 67, 10, 'Peru'],
      ['Renzo Revoredo', 'ZAG', 36, 66, 2, 'Peru'],
    ],
  },
  {
    id: 'sa_per2_mannucci',
    name: 'Carlos A. Mannucci',
    shortName: 'Mannucci',
    reputation: 66,
    primaryColor: '#1E3A8A',
    secondaryColor: '#DC2626',
    stadiumName: 'Estadio Mansiche',
    stadiumCapacity: 25036,
    managerName: 'Salomón Paredes',
    tierLevel: 1,
    baseOvr: 65,
    featuredPlayers: [
      ['Manuel Heredia', 'GOL', 39, 66, 1, 'Peru'],
      ['Alexander Succar', 'ATA', 31, 67, 9, 'Peru'],
      ['Javier Núñez', 'MEI', 29, 66, 10, 'Peru'],
    ],
  },

  // === LIGA 2 FPF (16 novos + 2 rebaixados da Liga 1: per_caj e utc) ===
  {
    id: 'sa_per2_ada_cajabamba',
    name: 'ADA Cajabamba',
    shortName: 'ADA Cajabamba',
    reputation: 58,
    primaryColor: '#F97316',
    secondaryColor: '#111827',
    stadiumName: 'Estadio Municipal Germán Contreras Jara',
    stadiumCapacity: 5000,
    managerName: 'Roberto Arrelucea',
    tierLevel: 2,
    baseOvr: 59,
  },
  {
    id: 'sa_per2_ada_jaen',
    name: 'ADA Jaén',
    shortName: 'ADA Jaén',
    reputation: 61,
    primaryColor: '#15803D',
    secondaryColor: '#FACC15',
    stadiumName: 'Estadio Víctor Montoya Segura',
    stadiumCapacity: 9000,
    managerName: 'Marcelo Grioni',
    tierLevel: 2,
    baseOvr: 62,
  },
  {
    id: 'sa_per2_llacuabamba',
    name: 'Deportivo Llacuabamba',
    shortName: 'Llacuabamba',
    reputation: 60,
    primaryColor: '#0284C7',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio Comunal de Llacuabamba',
    stadiumCapacity: 5000,
    managerName: 'Fernando Nogara',
    tierLevel: 2,
    baseOvr: 61,
  },
  {
    id: 'sa_per2_cesar_vallejo',
    name: 'Universidad César Vallejo',
    shortName: 'César Vallejo',
    reputation: 65,
    primaryColor: '#EA580C',
    secondaryColor: '#1E3A8A',
    stadiumName: 'Estadio Mansiche',
    stadiumCapacity: 25036,
    managerName: 'Guillermo Salas',
    tierLevel: 2,
    baseOvr: 63,
    featuredPlayers: [
      ['Jairo Vélez', 'MEI', 31, 66, 10, 'Equador'],
      ['Carlos Ascues', 'ZAG', 34, 65, 6, 'Peru'],
    ],
  },
  {
    id: 'sa_per2_cni_iquitos',
    name: 'Estudiantil CNI',
    shortName: 'CNI Iquitos',
    reputation: 59,
    primaryColor: '#FFFFFF',
    secondaryColor: '#1D4ED8',
    stadiumName: 'Estadio Max Augustín',
    stadiumCapacity: 24500,
    managerName: 'Juan Carlos Bazalar',
    tierLevel: 2,
    baseOvr: 60,
  },
  {
    id: 'sa_per2_comerciantes_fc',
    name: 'Comerciantes FC',
    shortName: 'Comerciantes FC',
    reputation: 61,
    primaryColor: '#15803D',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio Max Augustín',
    stadiumCapacity: 24500,
    managerName: 'Marcial Salazar',
    tierLevel: 2,
    baseOvr: 61,
  },
  {
    id: 'sa_per2_alianza_lima_b',
    name: 'Alianza Lima B',
    shortName: 'Alianza Lima B',
    reputation: 60,
    primaryColor: '#1E3A8A',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio Alejandro Villanueva',
    stadiumCapacity: 10000,
    managerName: 'Diego Ortiz',
    tierLevel: 2,
    isAffiliate: true,
    affiliateOf: 'ali_pe',
    baseOvr: 60,
  },
  {
    id: 'sa_per2_cantolao',
    name: 'Academia Cantolao',
    shortName: 'Cantolao',
    reputation: 62,
    primaryColor: '#FACC15',
    secondaryColor: '#111827',
    stadiumName: 'Estadio Iván Elías Moreno',
    stadiumCapacity: 10000,
    managerName: 'Adrián Taffarel',
    tierLevel: 2,
    baseOvr: 61,
  },
  {
    id: 'sa_per2_ayacucho',
    name: 'Ayacucho FC',
    shortName: 'Ayacucho',
    reputation: 62,
    primaryColor: '#FFFFFF',
    secondaryColor: '#15803D',
    stadiumName: 'Estadio Las Américas',
    stadiumCapacity: 8000,
    managerName: 'Édgar Ospina',
    tierLevel: 2,
    baseOvr: 62,
  },
  {
    id: 'sa_per2_alianza_universidad',
    name: 'Alianza Universidad',
    shortName: 'Alianza Univ.',
    reputation: 62,
    primaryColor: '#1D4ED8',
    secondaryColor: '#DC2626',
    stadiumName: 'Estadio Heraclio Tapia',
    stadiumCapacity: 25000,
    managerName: 'Paul Cominges',
    tierLevel: 2,
    baseOvr: 62,
  },
  {
    id: 'sa_per2_santos_fc',
    name: 'Santos FC de Nazca',
    shortName: 'Santos FC',
    reputation: 60,
    primaryColor: '#1D4ED8',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio Municipal de Nasca',
    stadiumCapacity: 10000,
    managerName: 'José Soto',
    tierLevel: 2,
    baseOvr: 61,
    featuredPlayers: [
      ['Miguel Curiel', 'ATA', 36, 63, 9, 'Peru'],
      ['Santiago Paiva', 'ATA', 27, 62, 11, 'Uruguai'],
    ],
  },
  {
    id: 'sa_per2_sport_huancayo_b',
    name: 'Sport Huancayo B',
    shortName: 'Sp. Huancayo B',
    reputation: 57,
    primaryColor: '#DC2626',
    secondaryColor: '#FACC15',
    stadiumName: 'Estadio Huancayo',
    stadiumCapacity: 20000,
    managerName: 'Pedro Salguero',
    tierLevel: 2,
    isAffiliate: true,
    affiliateOf: 'shu',
    baseOvr: 59,
  },
  {
    id: 'sa_per2_pirata_fc',
    name: 'Pirata FC',
    shortName: 'Pirata FC',
    reputation: 58,
    primaryColor: '#111827',
    secondaryColor: '#FACC15',
    stadiumName: 'Estadio Municipal de la Juventud',
    stadiumCapacity: 2500,
    managerName: 'Gustavo Roverano',
    tierLevel: 2,
    baseOvr: 59,
  },
  {
    id: 'sa_per2_union_minas',
    name: 'Unión Minas',
    shortName: 'Unión Minas',
    reputation: 58,
    primaryColor: '#DC2626',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio Daniel Alcides Carrión',
    stadiumCapacity: 10000,
    managerName: 'Mifflin Bermúdez',
    tierLevel: 2,
    baseOvr: 59,
    featuredPlayers: [
      ['Tiago Cantoro', 'ATA', 25, 62, 9, 'Peru'],
    ],
  },
  {
    id: 'sa_per2_union_comercio',
    name: 'Unión Comercio',
    shortName: 'Unión Comercio',
    reputation: 63,
    primaryColor: '#DC2626',
    secondaryColor: '#111827',
    stadiumName: 'Estadio Carlos Vidaurre García',
    stadiumCapacity: 12000,
    managerName: 'Jesús Oropesa',
    tierLevel: 2,
    baseOvr: 62,
  },
  {
    id: 'sa_per2_bentin_tacna',
    name: 'Bentín Tacna Heroica',
    shortName: 'Bentín Tacna',
    reputation: 59,
    primaryColor: '#1D4ED8',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio Jorge Basadre',
    stadiumCapacity: 19850,
    managerName: 'Sergio Castellanos',
    tierLevel: 2,
    baseOvr: 60,
  },
];

export const PERU_SEGUNDA_2026: PeruSegundaClubData[] = SEEDS.map((s) => ({
  id: s.id,
  name: s.name,
  shortName: s.shortName,
  reputation: s.reputation,
  primaryColor: s.primaryColor,
  secondaryColor: s.secondaryColor,
  stadiumName: s.stadiumName,
  stadiumCapacity: s.stadiumCapacity,
  managerName: s.managerName,
  tierLevel: s.tierLevel,
  isAffiliate: s.isAffiliate,
  affiliateOf: s.affiliateOf,
  players: buildPeruvianSquad(s.id, s.baseOvr, s.featuredPlayers, s.isAffiliate),
}));
