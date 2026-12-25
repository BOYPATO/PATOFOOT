import type { DetailedRole } from '../types/game';

export type EcuadorSegundaPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface EcuadorSegundaClubData {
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
  players: EcuadorSegundaPlayerTuple[];
}

interface EcuadorSegundaClubSeed {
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
  featuredPlayers?: EcuadorSegundaPlayerTuple[];
}

export const ECUADOR_AFFILIATE_CLUB_IDS = new Set<string>([
  'sa_equ2_independiente_juniors',
  'sa_equ2_san_antonio',
  'sa_equ2_aucas_juniors',
]);

const ECUADORIAN_FIRST_NAMES = [
  'Alex', 'Andrés', 'Ángel', 'Anthony', 'Ariel', 'Brandon', 'Brayan', 'Bryan',
  'Carlos', 'Christian', 'Cristian', 'Daniel', 'Darío', 'David', 'Diego',
  'Dilan', 'Éder', 'Edison', 'Eduardo', 'Erick', 'Esteban', 'Fabián',
  'Felipe', 'Fernando', 'Gabriel', 'Gustavo', 'Héctor', 'Isaac', 'Iván',
  'Jairo', 'Jalmar', 'Javier', 'Jean', 'Jefferson', 'Jeremy', 'Joel', 'Johan',
  'John', 'Jonathan', 'Jordan', 'Jorge', 'José', 'Jostyn', 'Juan', 'Kevin',
  'Leonardo', 'Luis', 'Manuel', 'Marcos', 'Marlon', 'Mateo', 'Michael',
  'Miguel', 'Nicolás', 'Óscar', 'Pablo', 'Patricio', 'Pedro', 'Richard',
  'Roberto', 'Romario', 'Roy', 'Santiago', 'Sebastián', 'Sergio', 'Stiven',
  'Víctor', 'Walter', 'Washington', 'William', 'Yéiler',
];

const ECUADORIAN_LAST_NAMES = [
  'Acosta', 'Alcívar', 'Almeida', 'Alvarado', 'Angulo', 'Araujo', 'Armas',
  'Arroyo', 'Asprilla', 'Ayoví', 'Balda', 'Benítez', 'Bonilla', 'Borja',
  'Briones', 'Bustos', 'Cagua', 'Caicedo', 'Calderón', 'Camacho', 'Cárdenas',
  'Carrillo', 'Castañeda', 'Castillo', 'Castro', 'Cevallos', 'Chacha',
  'Chalá', 'Chichande', 'Chillambo', 'Cifuentes', 'Corozo', 'Cortez',
  'Delgado', 'Díaz', 'Espinosa', 'Estacio', 'Estupiñán', 'Fajardo',
  'Franco', 'García', 'Gómez', 'González', 'Gracia', 'Guagua', 'Guerrero',
  'Guevara', 'Hurtado', 'Ibarra', 'Jaime', 'Jaramillo', 'Jiménez', 'Lastra',
  'León', 'López', 'Lucumí', 'Luque', 'Macías', 'Medina', 'Mejía', 'Mena',
  'Mendoza', 'Mercado', 'Micolta', 'Mina', 'Molina', 'Montaño', 'Morales',
  'Moreira', 'Mosquera', 'Muñoz', 'Narváez', 'Nazareno', 'Obregón', 'Ochoa',
  'Ontaneda', 'Ordóñez', 'Orovio', 'Ortiz', 'Palacios', 'Paz', 'Peña',
  'Pérez', 'Perlaza', 'Pineda', 'Poroso', 'Preciado', 'Quiñónez', 'Quintero',
  'Quizhpe', 'Ramírez', 'Ramos', 'Reasco', 'Reyes', 'Rivas', 'Rivera',
  'Rodríguez', 'Rojas', 'Romero', 'Ruiz', 'Salazar', 'Saltos', 'Sánchez',
  'Santamaría', 'Segovia', 'Silva', 'Solís', 'Sosa', 'Suárez', 'Tana',
  'Torres', 'Uchuari', 'Valencia', 'Vargas', 'Vega', 'Velasco', 'Velasteguí',
  'Vélez', 'Vera', 'Villalba', 'Zambrano', 'Zamora', 'Zúñiga',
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

function buildEcuadorianSquad(
  clubId: string,
  baseOvr: number,
  isAffiliate: boolean = false,
  featuredPlayers: EcuadorSegundaPlayerTuple[] = []
): EcuadorSegundaPlayerTuple[] {
  let seed = hashString(clubId) || 5107;
  const nextRand = (): number => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const usedNames = new Set<string>(featuredPlayers.map((p) => p[0]));
  const remainingFeatured = [...featuredPlayers];
  const squad: EcuadorSegundaPlayerTuple[] = [];

  for (const slot of SQUAD_TEMPLATE) {
    const fi = remainingFeatured.findIndex((p) => p[1] === slot.role);
    if (fi >= 0) {
      squad.push(remainingFeatured.splice(fi, 1)[0]);
      continue;
    }
    let fullName = '';
    for (let attempt = 0; attempt < 20; attempt++) {
      const fn = ECUADORIAN_FIRST_NAMES[Math.floor(nextRand() * ECUADORIAN_FIRST_NAMES.length)];
      const ln = ECUADORIAN_LAST_NAMES[Math.floor(nextRand() * ECUADORIAN_LAST_NAMES.length)];
      const cand = `${fn} ${ln}`;
      if (!usedNames.has(cand)) {
        usedNames.add(cand);
        fullName = cand;
        break;
      }
    }
    if (!fullName) fullName = `Jugador ${slot.shirt}`;
    const jitter = Math.floor(nextRand() * 3) - 1;
    const ovr = Math.max(52, Math.min(72, baseOvr + slot.ovrOffset + jitter));
    const ageBias = isAffiliate ? -4 : 0;
    const age = Math.max(17, Math.min(35, slot.baseAge + ageBias + Math.floor(nextRand() * 5) - 2));
    squad.push([fullName, slot.role, age, ovr, slot.shirt, 'Equador']);
  }

  for (const leftover of remainingFeatured) {
    const idx = squad.findIndex(
      (s, i) => i > 1 && s[1] === leftover[1] && !featuredPlayers.some((f) => f[0] === s[0])
    );
    if (idx >= 0) squad[idx] = leftover;
  }

  return squad;
}

const SEEDS: EcuadorSegundaClubSeed[] = [
  // === PROMOVIDOS À LIGAPRO SERIE A 2027 (tierLevel: 1) ===
  {
    id: 'sa_equ2_atletico_rojiblanco',
    name: 'Atlético FC',
    shortName: 'Atlético FC',
    reputation: 64,
    primaryColor: '#CE1126',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estádio Christian Benítez Betancourt',
    stadiumCapacity: 10150,
    managerName: 'Patricio Lara',
    tierLevel: 1,
    baseOvr: 65,
    featuredPlayers: [
      ['Fidel Martínez', 'ATA', 36, 68, 10, 'Equador'],
      ['Diney Ramírez', 'ATA', 26, 67, 9, 'Uruguai'],
      ['Chris Briones', 'MEI', 24, 65, 8, 'Equador'],
      ['Carlos Micolta', 'ZAG', 25, 65, 4, 'Equador'],
      ['Dylan Luque', 'LAT', 22, 64, 3, 'Equador'],
      ['Juan Pablo Segovia', 'ZAG', 37, 66, 2, 'Argentina'],
      ['Roberto Garcés', 'VOL', 33, 66, 5, 'Equador'],
    ],
  },
  {
    id: 'sa_equ2_9_de_octubre',
    name: '9 de Octubre FC',
    shortName: '9 de Octubre',
    reputation: 65,
    primaryColor: '#0072CE',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estádio Los Chirijos',
    stadiumCapacity: 16000,
    managerName: 'Juan Carlos Zamora',
    tierLevel: 1,
    baseOvr: 65,
    featuredPlayers: [
      ['Brandon Obregón', 'GOL', 25, 65, 1, 'Equador'],
      ['Marlon González', 'GOL', 23, 62, 12, 'Equador'],
      ['Yéiler Mosquera', 'ZAG', 24, 64, 2, 'Colômbia'],
      ['Jordan Chillambo', 'LAT', 25, 65, 4, 'Equador'],
      ['Ignacio Cechi', 'VOL', 24, 65, 5, 'Argentina'],
      ['Éder Cetre', 'MEI', 25, 64, 8, 'Equador'],
      ['Felipe Mejía', 'ATA', 31, 66, 9, 'Equador'],
      ['Ángel Quiñónez', 'ATA', 30, 66, 11, 'Equador'],
      ['Gustavo Asprilla', 'ATA', 24, 64, 7, 'Equador'],
    ],
  },

  // === LIGAPRO SERIE B 2027 (tierLevel: 2 — 10 novos clubes; dln e man_ec já existem) ===
  {
    id: 'sa_equ2_liga_portoviejo',
    name: 'LDU Portoviejo',
    shortName: 'LDUP',
    reputation: 62,
    primaryColor: '#0B6E4F',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estádio Reales Tamarindos',
    stadiumCapacity: 21000,
    managerName: 'Raúl Duarte',
    tierLevel: 2,
    baseOvr: 61,
    featuredPlayers: [
      ['Ángel Gracia', 'LAT', 37, 62, 3, 'Equador'],
      ['Brayan Peña', 'MEI', 25, 61, 8, 'Equador'],
      ['Richard Sánchez', 'VOL', 27, 61, 5, 'Equador'],
      ['Ramón Cansinos', 'ATA', 26, 62, 9, 'Equador'],
      ['Cristian García', 'MEI', 23, 60, 10, 'Equador'],
    ],
  },
  {
    id: 'sa_equ2_aucas_juniors',
    name: 'Aucas Juniors',
    shortName: 'Aucas Jr.',
    reputation: 58,
    primaryColor: '#F5C400',
    secondaryColor: '#C8102E',
    stadiumName: 'Estádio Olímpico Atahualpa',
    stadiumCapacity: 35258,
    managerName: 'Gabriel Schürrer',
    tierLevel: 2,
    isAffiliate: true,
    affiliateOf: 'auc',
    baseOvr: 59,
  },
  {
    id: 'sa_equ2_cumbaya',
    name: 'Cumbayá FC',
    shortName: 'Cumbayá',
    reputation: 60,
    primaryColor: '#1E293B',
    secondaryColor: '#F59E0B',
    stadiumName: 'Estádio Olímpico Atahualpa',
    stadiumCapacity: 35258,
    managerName: 'Armando Osma',
    tierLevel: 2,
    baseOvr: 60,
    featuredPlayers: [
      ['Diego Castañeda', 'GOL', 25, 60, 1, 'Equador'],
      ['Dennis Zamora', 'GOL', 22, 57, 12, 'Equador'],
      ['Bryan Nazareno', 'ZAG', 26, 60, 2, 'Equador'],
      ['Lautaro Velasco', 'ZAG', 24, 60, 6, 'Argentina'],
      ['Mario Gribaudo', 'ZAG', 25, 59, 15, 'Argentina'],
      ['Manu Balda', 'MEI', 34, 63, 10, 'Equador'],
      ['Davis Camacho', 'VOL', 25, 60, 5, 'Equador'],
      ['Jalmar Almeida', 'MEI', 23, 59, 8, 'Equador'],
      ['Romario Sosa', 'MEI', 24, 59, 18, 'Equador'],
      ['Santiago Díaz', 'ATA', 25, 61, 9, 'Equador'],
      ['Diego Velasteguí', 'ATA', 22, 59, 11, 'Equador'],
    ],
  },
  {
    id: 'sa_equ2_independiente_juniors',
    name: 'Independiente Juniors',
    shortName: 'IDV Juniors',
    reputation: 62,
    primaryColor: '#002855',
    secondaryColor: '#E11D48',
    stadiumName: 'Chubb Arena',
    stadiumCapacity: 1000,
    managerName: 'Leonardo Vanegas',
    tierLevel: 2,
    isAffiliate: true,
    affiliateOf: 'idv',
    baseOvr: 61,
  },
  {
    id: 'sa_equ2_cuenca_juniors',
    name: 'Cuenca Juniors',
    shortName: 'Cuenca Jr.',
    reputation: 59,
    primaryColor: '#C8102E',
    secondaryColor: '#1E293B',
    stadiumName: 'Estádio Alejandro Serrano Aguilar',
    stadiumCapacity: 16540,
    managerName: 'Pablo Trobbiani',
    tierLevel: 2,
    baseOvr: 60,
  },
  {
    id: 'sa_equ2_gualaceo',
    name: 'Gualaceo SC',
    shortName: 'Gualaceo',
    reputation: 60,
    primaryColor: '#006847',
    secondaryColor: '#F5C400',
    stadiumName: 'Estádio Gerardo León Pozo',
    stadiumCapacity: 3000,
    managerName: 'Cipriano Valentim',
    tierLevel: 2,
    baseOvr: 60,
  },
  {
    id: 'sa_equ2_cs_patria',
    name: 'CS Patria',
    shortName: 'CS Patria',
    reputation: 58,
    primaryColor: '#FFFFFF',
    secondaryColor: '#111827',
    stadiumName: 'Samborondón Arena',
    stadiumCapacity: 2200,
    managerName: 'Freddy Navarro',
    tierLevel: 2,
    baseOvr: 59,
  },
  {
    id: 'sa_equ2_san_antonio',
    name: 'San Antonio FC',
    shortName: 'San Antonio',
    reputation: 58,
    primaryColor: '#1D4ED8',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estádio Olímpico de Ibarra',
    stadiumCapacity: 17300,
    managerName: 'Mateo Hidalgo',
    tierLevel: 2,
    isAffiliate: true,
    affiliateOf: 'uca_eq',
    baseOvr: 59,
  },
  {
    id: 'sa_equ2_dep_santo_domingo',
    name: 'Deportivo Santo Domingo',
    shortName: 'Sto. Domingo',
    reputation: 57,
    primaryColor: '#B91C1C',
    secondaryColor: '#111827',
    stadiumName: 'Estádio Etho Vega',
    stadiumCapacity: 10172,
    managerName: 'Juan Manuel Llop',
    tierLevel: 2,
    baseOvr: 58,
    featuredPlayers: [
      ['Richard Calderón', 'VOL', 33, 60, 5, 'Equador'],
      ['Steven Guerrero', 'MEI', 24, 59, 10, 'Equador'],
    ],
  },
  {
    id: 'sa_equ2_rio_aguarico',
    name: 'Río Aguarico FC',
    shortName: 'Río Aguarico',
    reputation: 55,
    primaryColor: '#15803D',
    secondaryColor: '#FACC15',
    stadiumName: 'Estádio Luis Humberto Córdova',
    stadiumCapacity: 3000,
    managerName: 'Jairo Rodríguez',
    tierLevel: 2,
    baseOvr: 57,
  },
];

export const ECUADOR_SEGUNDA_2026: EcuadorSegundaClubData[] = SEEDS.map((s) => ({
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
  players: buildEcuadorianSquad(s.id, s.baseOvr, Boolean(s.isAffiliate), s.featuredPlayers),
}));
