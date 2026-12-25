import type { DetailedRole } from '../types/game';

export type VenezuelaSegundaPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface VenezuelaSegundaClubData {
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
  group2027?: 'occidental' | 'oriental';
  isAffiliate?: boolean;
  players: VenezuelaSegundaPlayerTuple[];
}

interface VenezuelaSegundaClubSeed {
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
  group2027?: 'occidental' | 'oriental';
  isAffiliate?: boolean;
  baseOvr: number;
  featuredPlayers?: VenezuelaSegundaPlayerTuple[];
}

const VENEZUELAN_FIRST_NAMES = [
  'Alejandro', 'Anderson', 'Andrés', 'Ángel', 'Anthony', 'Antonio', 'Anyer',
  'Brayan', 'Carlos', 'César', 'Christian', 'Cristian', 'Daniel', 'Darwin',
  'David', 'Diego', 'Edixon', 'Eduardo', 'Edwin', 'Ender', 'Erick', 'Fabián',
  'Fernando', 'Francisco', 'Franklin', 'Freddy', 'Gabriel', 'Gerardo', 'Gerson',
  'Giovanny', 'Gustavo', 'Héctor', 'Henry', 'Hernán', 'Jesús', 'Jhon', 'Joel',
  'Jonathan', 'Jorge', 'José', 'Josmar', 'Juan', 'Junior', 'Kevin', 'Kleiver',
  'Leonardo', 'Luis', 'Manuel', 'Marco', 'Marcos', 'Mario', 'Maikel', 'Miguel',
  'Moisés', 'Néstor', 'Nicolás', 'Óscar', 'Pablo', 'Pedro', 'Rafael', 'Raúl',
  'René', 'Ricardo', 'Richard', 'Robert', 'Roberto', 'Rodrigo', 'Ronald',
  'Rubén', 'Samuel', 'Santiago', 'Sergio', 'Víctor', 'Wílmer', 'Yefferson',
  'Yohandry', 'Yonaiker', 'Yonder', 'Yorman',
];

const VENEZUELAN_LAST_NAMES = [
  'Acosta', 'Aguilar', 'Alarcón', 'Alvarado', 'Álvarez', 'Andrade', 'Angulo',
  'Arango', 'Araujo', 'Arias', 'Bello', 'Benítez', 'Bermúdez', 'Blanco',
  'Brito', 'Cabrera', 'Calzadilla', 'Camacho', 'Campos', 'Cárdenas', 'Cardozo',
  'Carrillo', 'Castañeda', 'Castellanos', 'Castillo', 'Castro', 'Cedeño',
  'Cichero', 'Colmenares', 'Contreras', 'Córdoba', 'Correa', 'Cruz', 'Dávila',
  'Delgado', 'Díaz', 'Domínguez', 'Duarte', 'Durán', 'Echenique', 'Escalona',
  'Espinoza', 'Fariñez', 'Febres', 'Fernández', 'Figueroa', 'Flores', 'Fuenmayor',
  'García', 'Gil', 'Gómez', 'González', 'Graterol', 'Guerra', 'Guerrero',
  'Guevara', 'Gutiérrez', 'Guzmán', 'Hernández', 'Herrera', 'Hurtado', 'Ibarra',
  'Jiménez', 'Leal', 'León', 'Linares', 'López', 'Lugo', 'Luna', 'Machado',
  'Maldonado', 'Marín', 'Márquez', 'Martínez', 'Medina', 'Méndez', 'Mendoza',
  'Molina', 'Montero', 'Montes', 'Morales', 'Moreno', 'Mosquera', 'Muñoz',
  'Navarro', 'Núñez', 'Ochoa', 'Ojeda', 'Olivares', 'Ortega', 'Ortiz', 'Otero',
  'Pacheco', 'Padilla', 'Páez', 'Palacios', 'Paredes', 'Peña', 'Pérez', 'Pinto',
  'Quintero', 'Ramírez', 'Ramos', 'Reyes', 'Rivas', 'Rivero', 'Rodríguez',
  'Rojas', 'Romero', 'Rondón', 'Rosales', 'Ruiz', 'Salazar', 'Sánchez',
  'Santana', 'Serrano', 'Silva', 'Soteldo', 'Suárez', 'Torres', 'Urbina',
  'Valdez', 'Vargas', 'Vásquez', 'Vega', 'Velásquez', 'Vera', 'Villanueva',
  'Zambrano', 'Zapata',
];

const SQUAD_TEMPLATE: ReadonlyArray<{
  role: DetailedRole;
  ovrOffset: number;
  baseAge: number;
  shirt: number;
}> = [
  { role: 'GOL', ovrOffset: 1, baseAge: 28, shirt: 1 },
  { role: 'GOL', ovrOffset: -2, baseAge: 21, shirt: 12 },
  { role: 'ZAG', ovrOffset: 2, baseAge: 27, shirt: 2 },
  { role: 'ZAG', ovrOffset: 1, baseAge: 25, shirt: 6 },
  { role: 'ZAG', ovrOffset: -1, baseAge: 22, shirt: 15 },
  { role: 'ZAG', ovrOffset: -2, baseAge: 19, shirt: 24 },
  { role: 'LAT', ovrOffset: 1, baseAge: 25, shirt: 4 },
  { role: 'LAT', ovrOffset: -2, baseAge: 20, shirt: 14 },
  { role: 'LAT', ovrOffset: 1, baseAge: 24, shirt: 3 },
  { role: 'LAT', ovrOffset: -2, baseAge: 19, shirt: 13 },
  { role: 'VOL', ovrOffset: 2, baseAge: 27, shirt: 5 },
  { role: 'VOL', ovrOffset: 0, baseAge: 23, shirt: 16 },
  { role: 'VOL', ovrOffset: -2, baseAge: 19, shirt: 21 },
  { role: 'MEI', ovrOffset: 2, baseAge: 25, shirt: 8 },
  { role: 'MEI', ovrOffset: 0, baseAge: 22, shirt: 18 },
  { role: 'MEI', ovrOffset: 2, baseAge: 26, shirt: 10 },
  { role: 'MEI', ovrOffset: -1, baseAge: 20, shirt: 20 },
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

function buildVenezuelanSquad(
  clubId: string,
  baseOvr: number,
  featured: VenezuelaSegundaPlayerTuple[] = []
): VenezuelaSegundaPlayerTuple[] {
  const rng = makeRng(hashSeed(clubId));
  const used = new Set<string>(featured.map((p) => p[0]));
  const result: VenezuelaSegundaPlayerTuple[] = [...featured];

  for (let i = featured.length; i < SQUAD_TEMPLATE.length; i++) {
    const slot = SQUAD_TEMPLATE[i];
    let fullName = '';
    for (let attempt = 0; attempt < 24; attempt++) {
      const first = VENEZUELAN_FIRST_NAMES[Math.floor(rng() * VENEZUELAN_FIRST_NAMES.length)];
      const last = VENEZUELAN_LAST_NAMES[Math.floor(rng() * VENEZUELAN_LAST_NAMES.length)];
      const candidate = `${first} ${last}`;
      if (!used.has(candidate)) {
        fullName = candidate;
        used.add(candidate);
        break;
      }
    }
    if (!fullName) {
      fullName = `${VENEZUELAN_FIRST_NAMES[i % VENEZUELAN_FIRST_NAMES.length]} ${VENEZUELAN_LAST_NAMES[i % VENEZUELAN_LAST_NAMES.length]}`;
    }

    const variance = Math.round((rng() - 0.5) * 4);
    const ovr = Math.max(48, Math.min(67, baseOvr + slot.ovrOffset + variance));
    const age = Math.max(17, Math.min(35, slot.baseAge + Math.round((rng() - 0.5) * 4)));
    result.push([fullName, slot.role, age, ovr, slot.shirt, 'Venezuela']);
  }

  return result;
}

const VENEZUELA_SEGUNDA_SEEDS: VenezuelaSegundaClubSeed[] = [
  // === PROMOVIDO PARA A LIGA FUTVE 2027 (Campeão da Liga FUTVE 2 2026) ===
  {
    id: 'sa_ven2_barquisimeto',
    name: 'Barquisimeto SC',
    shortName: 'BQS',
    reputation: 64,
    primaryColor: '#1E3A8A',
    secondaryColor: '#FACC15',
    stadiumName: 'Estadio Metropolitano de Lara',
    stadiumCapacity: 47913,
    managerName: 'Fernando Torres (VEN)',
    tierLevel: 1,
    baseOvr: 63,
  },

  // === GRUPO CENTRO-OCIDENTAL (8 clubes) ===
  {
    id: 'sa_ven2_deportivo_lara',
    name: 'Deportivo Lara',
    shortName: 'DLR',
    reputation: 68,
    primaryColor: '#DC2626',
    secondaryColor: '#111827',
    stadiumName: 'Estadio Metropolitano de Lara',
    stadiumCapacity: 47913,
    managerName: 'Eduardo Saragó',
    tierLevel: 2,
    group2027: 'occidental',
    baseOvr: 62,
  },
  {
    id: 'sa_ven2_yaracuyanos',
    name: 'Yaracuyanos FC',
    shortName: 'YAR',
    reputation: 60,
    primaryColor: '#1D4ED8',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio Florentino Oropeza',
    stadiumCapacity: 11000,
    managerName: 'Dayron Pérez',
    tierLevel: 2,
    group2027: 'occidental',
    baseOvr: 60,
  },
  {
    id: 'sa_ven2_urena',
    name: 'Ureña SC',
    shortName: 'URE',
    reputation: 57,
    primaryColor: '#16A34A',
    secondaryColor: '#111827',
    stadiumName: 'Polideportivo de Pueblo Nuevo',
    stadiumCapacity: 38755,
    managerName: 'Adolfo Monsalve',
    tierLevel: 2,
    group2027: 'occidental',
    baseOvr: 59,
  },
  {
    id: 'sa_ven2_zamora_b',
    name: 'Zamora FC B',
    shortName: 'ZMB',
    reputation: 52,
    primaryColor: '#111827',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio Agustín Tovar',
    stadiumCapacity: 24396,
    managerName: 'Luis Terán',
    tierLevel: 2,
    group2027: 'occidental',
    isAffiliate: true,
    baseOvr: 56,
  },
  {
    id: 'sa_ven2_el_vigia',
    name: 'Atlético El Vigía',
    shortName: 'VIG',
    reputation: 56,
    primaryColor: '#FACC15',
    secondaryColor: '#15803D',
    stadiumName: 'Estadio Ramón Hernández',
    stadiumCapacity: 12765,
    managerName: 'Rodín Duque',
    tierLevel: 2,
    group2027: 'occidental',
    baseOvr: 57,
  },
  {
    id: 'sa_ven2_puerto_cabello_b',
    name: 'Academia Puerto Cabello B',
    shortName: 'PCB',
    reputation: 52,
    primaryColor: '#F97316',
    secondaryColor: '#1E3A8A',
    stadiumName: 'Complejo Deportivo Vistamar',
    stadiumCapacity: 2500,
    managerName: 'Carlos Maldonado',
    tierLevel: 2,
    group2027: 'occidental',
    isAffiliate: true,
    baseOvr: 56,
  },
  {
    id: 'sa_ven2_atletico_barinas',
    name: 'Atlético Barinas',
    shortName: 'ATB',
    reputation: 51,
    primaryColor: '#B91C1C',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio Reinaldo Melo',
    stadiumCapacity: 6000,
    managerName: 'Julio Quintero',
    tierLevel: 2,
    group2027: 'occidental',
    baseOvr: 55,
  },
  {
    id: 'sa_ven2_real_frontera',
    name: 'Real Frontera SC',
    shortName: 'RFR',
    reputation: 53,
    primaryColor: '#0284C7',
    secondaryColor: '#111827',
    stadiumName: 'Cancha Alterna de Pueblo Nuevo',
    stadiumCapacity: 4000,
    managerName: 'Edwin Quilagury',
    tierLevel: 2,
    group2027: 'occidental',
    baseOvr: 56,
    featuredPlayers: [
      ['Carlos Espinoza', 'MEI', 26, 59, 10, 'Venezuela'],
      ['Josmar Zambrano', 'MEI', 32, 60, 8, 'Venezuela'],
    ],
  },

  // === GRUPO CENTRO-ORIENTAL (8 novos + Anzoátegui FC rebaixado = 9 clubes) ===
  {
    id: 'sa_ven2_monagas_b',
    name: 'Monagas SC B',
    shortName: 'MNB',
    reputation: 55,
    primaryColor: '#1E3A8A',
    secondaryColor: '#DC2626',
    stadiumName: 'Cancha Alterna Monumental de Maturín',
    stadiumCapacity: 3500,
    managerName: 'Enrique García',
    tierLevel: 2,
    group2027: 'oriental',
    isAffiliate: true,
    baseOvr: 58,
  },
  {
    id: 'sa_ven2_aragua',
    name: 'Aragua FC',
    shortName: 'ARA',
    reputation: 64,
    primaryColor: '#FACC15',
    secondaryColor: '#DC2626',
    stadiumName: 'Estadio Hermanos Ghersi Páez',
    stadiumCapacity: 14000,
    managerName: 'Yoimer Segovia',
    tierLevel: 2,
    group2027: 'oriental',
    baseOvr: 61,
  },
  {
    id: 'sa_ven2_deportivo_miranda',
    name: 'Deportivo Miranda FC',
    shortName: 'DMI',
    reputation: 59,
    primaryColor: '#1D4ED8',
    secondaryColor: '#FACC15',
    stadiumName: 'Estadio Brígido Iriarte',
    stadiumCapacity: 10000,
    managerName: 'Andrea Fabri',
    tierLevel: 2,
    group2027: 'oriental',
    baseOvr: 59,
  },
  {
    id: 'sa_ven2_bolivar_sc',
    name: 'Bolívar SC',
    shortName: 'BOL',
    reputation: 55,
    primaryColor: '#2563EB',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Decanato UDO Ciudad Bolívar',
    stadiumCapacity: 4000,
    managerName: 'Edward Leonet',
    tierLevel: 2,
    group2027: 'oriental',
    baseOvr: 57,
  },
  {
    id: 'sa_ven2_dynamo_puerto',
    name: 'Dynamo Puerto FC',
    shortName: 'DYN',
    reputation: 54,
    primaryColor: '#16A34A',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio Francisco Massiani',
    stadiumCapacity: 6000,
    managerName: 'Juvencio Betancourt',
    tierLevel: 2,
    group2027: 'oriental',
    baseOvr: 56,
    featuredPlayers: [
      ['Klinsmann Yendis', 'ATA', 25, 59, 9, 'Venezuela'],
      ['Ricardo Martins', 'VOL', 30, 59, 5, 'Venezuela'],
    ],
  },
  {
    id: 'sa_ven2_mineros',
    name: 'Mineros de Guayana',
    shortName: 'MNG',
    reputation: 67,
    primaryColor: '#1E3A8A',
    secondaryColor: '#111827',
    stadiumName: 'CTE Cachamay',
    stadiumCapacity: 41600,
    managerName: 'Jesús Cabello',
    tierLevel: 2,
    group2027: 'oriental',
    baseOvr: 60,
  },
  {
    id: 'sa_ven2_atletico_avila',
    name: 'Atlético Ávila',
    shortName: 'AVI',
    reputation: 51,
    primaryColor: '#047857',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio Brígido Iriarte',
    stadiumCapacity: 10000,
    managerName: 'José Fasciana',
    tierLevel: 2,
    group2027: 'oriental',
    baseOvr: 54,
  },
  {
    id: 'sa_ven2_maritimo',
    name: 'Marítimo de La Guaira',
    shortName: 'MAR',
    reputation: 62,
    primaryColor: '#DC2626',
    secondaryColor: '#15803D',
    stadiumName: 'Complejo Deportivo Camurí Chico',
    stadiumCapacity: 3500,
    managerName: 'Tony Franco',
    tierLevel: 2,
    group2027: 'oriental',
    baseOvr: 58,
    featuredPlayers: [
      ['Richard Blanco', 'ATA', 36, 61, 9, 'Venezuela'],
    ],
  },
];

export const VENEZUELA_SEGUNDA_2026: VenezuelaSegundaClubData[] = VENEZUELA_SEGUNDA_SEEDS.map(
  (seed) => ({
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
    group2027: seed.group2027,
    isAffiliate: seed.isAffiliate,
    players: buildVenezuelanSquad(seed.id, seed.baseOvr, seed.featuredPlayers),
  })
);
