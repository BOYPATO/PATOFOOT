import type { DetailedRole } from '../types/game';

export type ColombiaSegundaPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface ColombiaSegundaClubData {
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
  players: ColombiaSegundaPlayerTuple[];
}

interface ColombiaSegundaClubSeed {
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
  baseOvr: number;
  featuredPlayers?: ColombiaSegundaPlayerTuple[];
}

const COLOMBIAN_FIRST_NAMES = [
  'Andrés', 'Brayan', 'Camilo', 'Carlos', 'Christian', 'Cristian', 'Daniel',
  'David', 'Deiner', 'Diego', 'Didier', 'Dylan', 'Edison', 'Eduardo', 'Edwin',
  'Emerson', 'Esteban', 'Fabián', 'Felipe', 'Fernando', 'Francisco', 'Gabriel',
  'Germán', 'Guillermo', 'Gustavo', 'Harold', 'Héctor', 'Iván', 'Jair',
  'Jhon', 'Joel', 'Johan', 'John', 'Jonathan', 'Jorge', 'José', 'Juan',
  'Julián', 'Kevin', 'Leonardo', 'Luis', 'Manuel', 'Mateo', 'Mauricio',
  'Miguel', 'Nelson', 'Nicolás', 'Óscar', 'Pablo', 'Rafael', 'Ricardo',
  'Roberto', 'Samir', 'Santiago', 'Sebastián', 'Sergio', 'Steven', 'Víctor',
  'William', 'Yerson', 'Yeison', 'Yosimarc',
];

const COLOMBIAN_LAST_NAMES = [
  'Acosta', 'Agudelo', 'Álvarez', 'Angulo', 'Arango', 'Arias', 'Asprilla',
  'Avendaño', 'Banguero', 'Barrios', 'Becerra', 'Benítez', 'Bermúdez',
  'Betancur', 'Blanco', 'Bonilla', 'Bustos', 'Cabrera', 'Caicedo', 'Calderón',
  'Cárdenas', 'Cardona', 'Carrillo', 'Castaño', 'Castillo', 'Castro', 'Cero',
  'Cifuentes', 'Córdoba', 'Correa', 'Cortés', 'Cuéllar', 'Cuervo', 'Delgado',
  'Díaz', 'Duarte', 'Escobar', 'Espinosa', 'Estupiñán', 'Flórez', 'Franco',
  'Gamboa', 'García', 'Giraldo', 'Gómez', 'González', 'Graciano', 'Guerrero',
  'Gutiérrez', 'Guzmán', 'Henao', 'Hernández', 'Herrera', 'Hurtado', 'Ibargüen',
  'Jaramillo', 'Jiménez', 'Lemos', 'León', 'Londoño', 'López', 'Lozano',
  'Lucumí', 'Machado', 'Manotas', 'Marín', 'Márquez', 'Martínez', 'Marulanda',
  'Medina', 'Mejía', 'Mena', 'Mendoza', 'Mercado', 'Mina', 'Molina', 'Montaño',
  'Montero', 'Montoya', 'Morales', 'Moreno', 'Mosquera', 'Muñoz', 'Murillo',
  'Navarro', 'Noreña', 'Ocampo', 'Ochoa', 'Orozco', 'Ortiz', 'Osorio',
  'Palacios', 'Pardo', 'Parra', 'Patiño', 'Payares', 'Paz', 'Peña', 'Perea',
  'Pérez', 'Pineda', 'Pino', 'Posada', 'Quintero', 'Quiñones', 'Ramírez',
  'Ramos', 'Rentería', 'Restrepo', 'Reyes', 'Rivas', 'Rivera', 'Roa',
  'Rodallega', 'Rodríguez', 'Rojas', 'Romero', 'Ruiz', 'Salazar', 'Sánchez',
  'Sandoval', 'Sarmiento', 'Segura', 'Serna', 'Sierra', 'Silva', 'Solarte',
  'Suárez', 'Tegüe', 'Torres', 'Tovar', 'Urbina', 'Uribe', 'Valencia',
  'Valoyes', 'Vargas', 'Vásquez', 'Vega', 'Velásquez', 'Vélez', 'Vergara',
  'Vidal', 'Villa', 'Villalobos', 'Zapata', 'Zúñiga',
];

const SQUAD_TEMPLATE: ReadonlyArray<{
  role: DetailedRole;
  ovrOffset: number;
  baseAge: number;
  shirt: number;
}> = [
  { role: 'GOL', ovrOffset: 1, baseAge: 27, shirt: 1 },
  { role: 'GOL', ovrOffset: -2, baseAge: 21, shirt: 12 },
  { role: 'ZAG', ovrOffset: 2, baseAge: 27, shirt: 2 },
  { role: 'ZAG', ovrOffset: 1, baseAge: 24, shirt: 6 },
  { role: 'ZAG', ovrOffset: -1, baseAge: 22, shirt: 15 },
  { role: 'ZAG', ovrOffset: -2, baseAge: 20, shirt: 24 },
  { role: 'LAT', ovrOffset: 1, baseAge: 25, shirt: 4 },
  { role: 'LAT', ovrOffset: -2, baseAge: 21, shirt: 14 },
  { role: 'LAT', ovrOffset: 1, baseAge: 24, shirt: 3 },
  { role: 'LAT', ovrOffset: -2, baseAge: 20, shirt: 13 },
  { role: 'VOL', ovrOffset: 2, baseAge: 26, shirt: 5 },
  { role: 'VOL', ovrOffset: 0, baseAge: 23, shirt: 16 },
  { role: 'VOL', ovrOffset: -2, baseAge: 20, shirt: 21 },
  { role: 'MEI', ovrOffset: 2, baseAge: 25, shirt: 8 },
  { role: 'MEI', ovrOffset: 0, baseAge: 22, shirt: 18 },
  { role: 'MEI', ovrOffset: 2, baseAge: 26, shirt: 10 },
  { role: 'MEI', ovrOffset: -1, baseAge: 21, shirt: 20 },
  { role: 'ATA', ovrOffset: 1, baseAge: 24, shirt: 7 },
  { role: 'ATA', ovrOffset: 1, baseAge: 23, shirt: 11 },
  { role: 'ATA', ovrOffset: -2, baseAge: 19, shirt: 17 },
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

function buildColombianSquad(
  clubId: string,
  baseOvr: number,
  featuredPlayers: ColombiaSegundaPlayerTuple[] = []
): ColombiaSegundaPlayerTuple[] {
  let seed = hashString(clubId) || 4099;
  const nextRand = (): number => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const usedNames = new Set<string>(featuredPlayers.map((p) => p[0]));
  const remainingFeatured = [...featuredPlayers];
  const squad: ColombiaSegundaPlayerTuple[] = [];

  for (const slot of SQUAD_TEMPLATE) {
    const matchIdx = remainingFeatured.findIndex((p) => p[1] === slot.role);
    if (matchIdx >= 0) {
      squad.push(remainingFeatured.splice(matchIdx, 1)[0]);
      continue;
    }
    let fullName = '';
    for (let attempt = 0; attempt < 30; attempt++) {
      const fn = COLOMBIAN_FIRST_NAMES[Math.floor(nextRand() * COLOMBIAN_FIRST_NAMES.length)];
      const ln = COLOMBIAN_LAST_NAMES[Math.floor(nextRand() * COLOMBIAN_LAST_NAMES.length)];
      const candidate = `${fn} ${ln}`;
      if (!usedNames.has(candidate)) {
        fullName = candidate;
        usedNames.add(candidate);
        break;
      }
    }
    if (!fullName) fullName = `Andrés Gómez`;
    const ageJitter = Math.floor(nextRand() * 5) - 2;
    const age = Math.max(18, Math.min(35, slot.baseAge + ageJitter));
    const ovrJitter = Math.floor(nextRand() * 3) - 1;
    const ovr = Math.max(55, Math.min(73, baseOvr + slot.ovrOffset + ovrJitter));
    const natRoll = nextRand();
    const nationality =
      natRoll < 0.88 ? 'Colômbia' : natRoll < 0.94 ? 'Venezuela' : natRoll < 0.98 ? 'Argentina' : 'Paraguai';
    squad.push([fullName, slot.role, age, ovr, slot.shirt, nationality]);
  }
  return squad;
}

const COLOMBIA_SEGUNDA_SEEDS: ColombiaSegundaClubSeed[] = [
  // === PROMOVIDOS À LIGA BETPLAY (1ª DIVISÃO EM 2027) ===
  {
    id: 'sa_col2_quindio',
    name: 'Deportes Quindío',
    shortName: 'Dep. Quindío',
    reputation: 3,
    primaryColor: '#15803d',
    secondaryColor: '#facc15',
    stadiumName: 'Estadio Centenario de Armenia',
    stadiumCapacity: 20716,
    managerName: 'Harold Rivera',
    tierLevel: 1,
    baseOvr: 67,
    featuredPlayers: [
      ['Joel Silva', 'GOL', 37, 69, 1, 'Paraguai'],
      ['Martín Payares', 'ZAG', 31, 68, 2, 'Colômbia'],
      ['Mauricio Castaño', 'LAT', 28, 67, 3, 'Colômbia'],
      ['Santiago Roa', 'LAT', 30, 67, 4, 'Colômbia'],
      ['Yosimarc Torres', 'VOL', 30, 68, 5, 'Colômbia'],
      ['Javier Reina', 'MEI', 37, 69, 10, 'Colômbia'],
      ['José Lloreda', 'ATA', 32, 68, 9, 'Colômbia'],
      ['Juan Ibargüen', 'ATA', 25, 67, 11, 'Colômbia'],
    ],
  },
  {
    id: 'sa_col2_real_cartagena',
    name: 'Real Cartagena',
    shortName: 'Real Cartagena',
    reputation: 3,
    primaryColor: '#facc15',
    secondaryColor: '#15803d',
    stadiumName: 'Estadio Jaime Morón León',
    stadiumCapacity: 16068,
    managerName: 'Álvaro Hernández',
    tierLevel: 1,
    baseOvr: 67,
    featuredPlayers: [
      ['Aldo Montes', 'GOL', 26, 67, 1, 'Colômbia'],
      ['Guillermo Tegüe', 'ZAG', 26, 68, 2, 'Colômbia'],
      ['Cristian Graciano', 'LAT', 24, 67, 4, 'Colômbia'],
      ['Carlos de las Salas', 'LAT', 25, 66, 3, 'Colômbia'],
      ['Didier Pino', 'VOL', 30, 68, 5, 'Colômbia'],
      ['Jean Pineda', 'MEI', 28, 68, 10, 'Colômbia'],
      ['Fredy Montero', 'ATA', 39, 71, 9, 'Colômbia'],
      ['Mauro Manotas', 'ATA', 30, 69, 11, 'Colômbia'],
    ],
  },

  // === TORNEO BETPLAY / PRIMERA B 2027 (14 novos + Jaguares & Boyacá Chicó existentes = 16) ===
  {
    id: 'sa_col2_envigado',
    name: 'Envigado F.C.',
    shortName: 'Envigado',
    reputation: 3,
    primaryColor: '#f97316',
    secondaryColor: '#15803d',
    stadiumName: 'Estadio Polideportivo Sur',
    stadiumCapacity: 14000,
    managerName: 'Andrés Orozco',
    tierLevel: 2,
    baseOvr: 65,
    featuredPlayers: [
      ['Andrés Tovar', 'GOL', 24, 67, 1, 'Colômbia'],
      ['Santiago Noreña', 'ZAG', 28, 66, 2, 'Colômbia'],
      ['Didier Palacios', 'ZAG', 26, 65, 6, 'Colômbia'],
      ['Gendry Cuervo', 'LAT', 24, 65, 4, 'Colômbia'],
      ['Andrés Rodallega', 'LAT', 25, 65, 3, 'Colômbia'],
      ['Julián Palacios', 'VOL', 26, 66, 5, 'Colômbia'],
      ['William Hurtado', 'MEI', 24, 66, 10, 'Colômbia'],
      ['John Gamboa', 'ATA', 23, 66, 9, 'Colômbia'],
    ],
  },
  {
    id: 'sa_col2_union_magdalena',
    name: 'Unión Magdalena',
    shortName: 'Unión Magdalena',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#1d4ed8',
    stadiumName: 'Estadio Sierra Nevada',
    stadiumCapacity: 16126,
    managerName: 'Jorge Luis Pinto',
    tierLevel: 2,
    baseOvr: 65,
  },
  {
    id: 'sa_col2_patriotas',
    name: 'Patriotas Boyacá',
    shortName: 'Patriotas',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio La Independencia',
    stadiumCapacity: 20630,
    managerName: 'Jonathan Risueño',
    tierLevel: 2,
    baseOvr: 64,
  },
  {
    id: 'sa_col2_inter_palmira',
    name: 'Internacional de Palmira',
    shortName: 'Inter Palmira',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    stadiumName: 'Estadio Francisco Rivera Escobar',
    stadiumCapacity: 15300,
    managerName: 'Nelson Flórez',
    tierLevel: 2,
    baseOvr: 63,
  },
  {
    id: 'sa_col2_real_cundinamarca',
    name: 'Real Cundinamarca',
    shortName: 'R. Cundinamarca',
    reputation: 2,
    primaryColor: '#1e3a8a',
    secondaryColor: '#facc15',
    stadiumName: 'Estadio Municipal de Mosquera',
    stadiumCapacity: 5440,
    managerName: 'Diego Mazo',
    tierLevel: 2,
    baseOvr: 63,
  },
  {
    id: 'sa_col2_ind_valle_cauca',
    name: 'Independiente Valle del Cauca',
    shortName: 'Ind. Valle Cauca',
    reputation: 2,
    primaryColor: '#1e40af',
    secondaryColor: '#ef4444',
    stadiumName: 'Estadio Municipal Raúl Miranda',
    stadiumCapacity: 4000,
    managerName: 'Juan Andrés Martínez',
    tierLevel: 2,
    baseOvr: 63,
  },
  {
    id: 'sa_col2_barranquilla',
    name: 'Barranquilla F.C.',
    shortName: 'Barranquilla FC',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Romelio Martínez',
    stadiumCapacity: 8600,
    managerName: 'Dayron Pérez',
    tierLevel: 2,
    baseOvr: 62,
  },
  {
    id: 'sa_col2_leones',
    name: 'Itagüí Leones',
    shortName: 'Leones',
    reputation: 2,
    primaryColor: '#facc15',
    secondaryColor: '#111111',
    stadiumName: 'Estadio Metropolitano de Ditaires',
    stadiumCapacity: 12000,
    managerName: 'Alejandro Arboleda',
    tierLevel: 2,
    baseOvr: 62,
  },
  {
    id: 'sa_col2_orsomarso',
    name: 'Orsomarso S.C.',
    shortName: 'Orsomarso',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#111111',
    stadiumName: 'Estadio Francisco Rivera Escobar',
    stadiumCapacity: 15300,
    managerName: 'Stiven Sánchez',
    tierLevel: 2,
    baseOvr: 62,
  },
  {
    id: 'sa_col2_tigres',
    name: 'Tigres F.C.',
    shortName: 'Tigres-COL',
    reputation: 2,
    primaryColor: '#facc15',
    secondaryColor: '#15803d',
    stadiumName: 'Estadio Metropolitano de Techo',
    stadiumCapacity: 10000,
    managerName: 'Rafael Rodríguez',
    tierLevel: 2,
    baseOvr: 62,
  },
  {
    id: 'sa_col2_bogota',
    name: 'Bogotá F.C.',
    shortName: 'Bogotá FC',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#facc15',
    stadiumName: 'Estadio Metropolitano de Techo',
    stadiumCapacity: 10000,
    managerName: 'Juan Sebastián Botero',
    tierLevel: 2,
    baseOvr: 61,
  },
  {
    id: 'sa_col2_atletico_fc',
    name: 'Atlético F.C.',
    shortName: 'Atlético Cali',
    reputation: 1,
    primaryColor: '#1d4ed8',
    secondaryColor: '#dc2626',
    stadiumName: 'Estadio Olímpico Pascual Guerrero',
    stadiumCapacity: 37899,
    managerName: 'Andrés Sicachá',
    tierLevel: 2,
    baseOvr: 61,
  },
  {
    id: 'sa_col2_boca_cali',
    name: 'Boca Juniors de Cali',
    shortName: 'Boca Cali',
    reputation: 2,
    primaryColor: '#1e3a8a',
    secondaryColor: '#facc15',
    stadiumName: 'Estadio Olímpico Pascual Guerrero',
    stadiumCapacity: 37899,
    managerName: 'José Manuel Rodríguez',
    tierLevel: 2,
    baseOvr: 61,
  },
  {
    id: 'sa_col2_real_santander',
    name: 'Real Santander',
    shortName: 'Real Santander',
    reputation: 1,
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    stadiumName: 'Estadio Villa Concha',
    stadiumCapacity: 5500,
    managerName: 'Óscar Humberto Álvarez',
    tierLevel: 2,
    baseOvr: 60,
  },
];

export const COLOMBIA_SEGUNDA_2026: ColombiaSegundaClubData[] = COLOMBIA_SEGUNDA_SEEDS.map((seed) => ({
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
  players: buildColombianSquad(seed.id, seed.baseOvr, seed.featuredPlayers),
}));
