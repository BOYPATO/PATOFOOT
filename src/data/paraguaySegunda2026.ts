import type { DetailedRole } from '../types/game';

export type ParaguaySegundaPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface ParaguaySegundaClubData {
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
  players: ParaguaySegundaPlayerTuple[];
}

interface ParaguaySegundaClubSeed {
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
  featuredPlayers?: ParaguaySegundaPlayerTuple[];
}

const PARAGUAYAN_FIRST_NAMES = [
  'Agustín', 'Alberto', 'Aldo', 'Alejandro', 'Alex', 'Alfredo', 'Ángel',
  'Antonio', 'Ariel', 'Arturo', 'Blas', 'Brahian', 'Brian', 'Bruno', 'Carlos',
  'César', 'Christian', 'Claudio', 'Cristhian', 'Cristian', 'Daniel', 'Darío',
  'David', 'Derlis', 'Diego', 'Édgar', 'Eduardo', 'Elías', 'Enrique', 'Enzo',
  'Ernesto', 'Esteban', 'Ezequiel', 'Fabián', 'Fabio', 'Federico', 'Fernando',
  'Francisco', 'Fredy', 'Gabriel', 'Gilberto', 'Guillermo', 'Gustavo', 'Héctor',
  'Hernán', 'Hugo', 'Ignacio', 'Ismael', 'Iván', 'Javier', 'Jesús', 'Joaquín',
  'Joel', 'Jorge', 'José', 'Juan', 'Julio', 'Kevin', 'Leonardo', 'Lucas', 'Luis',
  'Marcelo', 'Marcos', 'Mario', 'Matías', 'Mauricio', 'Miguel', 'Néstor',
  'Nicolás', 'Óscar', 'Osmar', 'Pablo', 'Pedro', 'Rafael', 'Ramón', 'Raúl',
  'Ricardo', 'Richard', 'Roberto', 'Rodrigo', 'Rolando', 'Ronald', 'Rubén',
  'Santiago', 'Sebastián', 'Sergio', 'Tobías', 'Tomás', 'Víctor', 'Walter',
  'William', 'Willian',
];

const PARAGUAYAN_LAST_NAMES = [
  'Acosta', 'Aguilar', 'Aguirre', 'Alcaraz', 'Almada', 'Alonso', 'Amarilla',
  'Aquino', 'Aranda', 'Araújo', 'Arce', 'Argüello', 'Arias', 'Avalos', 'Ayala',
  'Báez', 'Barreto', 'Barrios', 'Benegas', 'Benítez', 'Bogado', 'Brizuela',
  'Caballero', 'Cabrera', 'Cáceres', 'Candia', 'Cano', 'Cañete', 'Cardozo',
  'Céspedes', 'Chamorro', 'Colmán', 'Coronel', 'Correa', 'Cuenca', 'Delgado',
  'Díaz', 'Domínguez', 'Duarte', 'Enciso', 'Escobar', 'Espínola', 'Estigarribia',
  'Fernández', 'Ferreira', 'Fleitas', 'Flores', 'Franco', 'Galeano', 'Gamarra',
  'García', 'Giménez', 'Godoy', 'Gómez', 'González', 'Guerrero', 'Gutiérrez',
  'Ibarra', 'Insfrán', 'Jara', 'Ledesma', 'Leguizamón', 'Lezcano', 'López',
  'Lugo', 'Maciel', 'Maidana', 'Martínez', 'Medina', 'Melgarejo', 'Mendoza',
  'Meza', 'Mieres', 'Miranda', 'Montenegro', 'Montiel', 'Morales', 'Moreira',
  'Morel', 'Morínigo', 'Mura', 'Núñez', 'Ocampo', 'Ojeda', 'Ortega', 'Ortigoza',
  'Ortiz', 'Ovelar', 'Paredes', 'Patiño', 'Peña', 'Peralta', 'Pérez', 'Portillo',
  'Prieto', 'Quintana', 'Ramírez', 'Ríos', 'Rivas', 'Riveros', 'Roa', 'Rodríguez',
  'Rojas', 'Rolón', 'Román', 'Romero', 'Ruiz', 'Salinas', 'Samudio', 'Sanabria',
  'Sánchez', 'Santacruz', 'Servin', 'Silva', 'Sosa', 'Toledo', 'Torres',
  'Valdez', 'Vargas', 'Vázquez', 'Vega', 'Velázquez', 'Vera', 'Verdún', 'Viera',
  'Villalba', 'Villar', 'Zárate', 'Zelaya',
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
  { role: 'ATA', ovrOffset: -1, baseAge: 21, shirt: 19 },
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function buildParaguayanSquad(
  clubId: string,
  baseOvr: number,
  featuredPlayers: ParaguaySegundaPlayerTuple[] = []
): ParaguaySegundaPlayerTuple[] {
  let seed = hashString(clubId) || 7331;
  const nextRand = (): number => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const usedNames = new Set<string>(featuredPlayers.map((p) => p[0]));
  const remainingFeatured = [...featuredPlayers];
  const squad: ParaguaySegundaPlayerTuple[] = [];

  for (const slot of SQUAD_TEMPLATE) {
    const fi = remainingFeatured.findIndex((p) => p[1] === slot.role);
    if (fi >= 0) {
      squad.push(remainingFeatured.splice(fi, 1)[0]);
      continue;
    }
    let fullName = '';
    for (let attempt = 0; attempt < 20; attempt++) {
      const fn = PARAGUAYAN_FIRST_NAMES[Math.floor(nextRand() * PARAGUAYAN_FIRST_NAMES.length)];
      const ln = PARAGUAYAN_LAST_NAMES[Math.floor(nextRand() * PARAGUAYAN_LAST_NAMES.length)];
      const cand = `${fn} ${ln}`;
      if (!usedNames.has(cand)) {
        usedNames.add(cand);
        fullName = cand;
        break;
      }
    }
    if (!fullName) fullName = `Jugador ${slot.shirt}`;
    const jitter = Math.floor(nextRand() * 3) - 1;
    const ovr = Math.max(51, Math.min(72, baseOvr + slot.ovrOffset + jitter));
    const age = Math.max(17, Math.min(35, slot.baseAge + Math.floor(nextRand() * 5) - 2));
    squad.push([fullName, slot.role, age, ovr, slot.shirt, 'Paraguai']);
  }

  for (const leftover of remainingFeatured) {
    const idx = squad.findIndex(
      (s, i) => i > 1 && s[1] === leftover[1] && !featuredPlayers.some((f) => f[0] === s[0])
    );
    if (idx >= 0) squad[idx] = leftover;
  }

  return squad;
}

const SEEDS: ParaguaySegundaClubSeed[] = [
  // === PROMOVIDOS À COPA DE PRIMERA APF 2027 (tierLevel: 1) ===
  {
    id: 'sa_par2_dep_santani',
    name: 'Deportivo Santaní',
    shortName: 'Dep. Santaní',
    reputation: 63,
    primaryColor: '#111111',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio Juan José Vázquez',
    stadiumCapacity: 4928,
    managerName: 'Humberto Ovelar',
    tierLevel: 1,
    baseOvr: 64,
    featuredPlayers: [
      ['Cristhian Ovelar', 'ATA', 30, 66, 9, 'Paraguai'],
      ['Ronald Acuña', 'MEI', 27, 65, 10, 'Paraguai'],
      ['Guido Di Vanni', 'ATA', 34, 65, 11, 'Argentina'],
      ['Alfredo Aguilar', 'GOL', 38, 66, 1, 'Paraguai'],
    ],
  },
  {
    id: 'sa_par2_gen_caballero',
    name: 'General Caballero JLM',
    shortName: 'Gral. Caballero',
    reputation: 65,
    primaryColor: '#C8102E',
    secondaryColor: '#FFFFFF',
    stadiumName: "Estadio Ka'arendy",
    stadiumCapacity: 10120,
    managerName: 'Troadio Duarte',
    tierLevel: 1,
    baseOvr: 66,
    featuredPlayers: [
      ['Luis Guillén', 'GOL', 27, 67, 1, 'Paraguai'],
      ['Manuel Romero', 'ZAG', 29, 66, 2, 'Paraguai'],
      ['Teodoro Arce', 'ATA', 26, 67, 10, 'Paraguai'],
      ['Clementino González', 'ATA', 35, 66, 9, 'Paraguai'],
    ],
  },

  // === DIVISIÓN INTERMEDIA APF 2027 (14 novos; + par_rub e par_slo existentes = 16) ===
  {
    id: 'sa_par2_sol_de_america',
    name: 'Sol de América',
    shortName: 'Sol de América',
    reputation: 64,
    primaryColor: '#0047AB',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio Luis Alfonso Giagni',
    stadiumCapacity: 11000,
    managerName: 'Roberto Torres',
    tierLevel: 2,
    baseOvr: 62,
    featuredPlayers: [
      ['Gerardo Ortiz', 'GOL', 36, 64, 1, 'Paraguai'],
      ['Rodrigo Ruiz Díaz', 'ATA', 27, 63, 9, 'Paraguai'],
      ['Cristian Amarilla', 'MEI', 28, 62, 10, 'Paraguai'],
    ],
  },
  {
    id: 'sa_par2_tembetary',
    name: 'Atlético Tembetary',
    shortName: 'Tembetary',
    reputation: 61,
    primaryColor: '#0A7B3E',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Complejo Maramburé',
    stadiumCapacity: 7000,
    managerName: 'Arturo Villasanti',
    tierLevel: 2,
    baseOvr: 61,
    featuredPlayers: [
      ['Juan Roa', 'ATA', 26, 62, 9, 'Paraguai'],
      ['Marcos Riveros', 'VOL', 37, 62, 5, 'Paraguai'],
    ],
  },
  {
    id: 'sa_par2_guairena',
    name: 'Guaireña FC',
    shortName: 'Guaireña',
    reputation: 61,
    primaryColor: '#0077C8',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio Parque del Guairá',
    stadiumCapacity: 12000,
    managerName: 'Euberto García',
    tierLevel: 2,
    baseOvr: 61,
    featuredPlayers: [
      ['Carlos Duarte', 'MEI', 25, 62, 10, 'Paraguai'],
      ['Nelson Sanabria', 'ZAG', 26, 61, 2, 'Paraguai'],
    ],
  },
  {
    id: 'sa_par2_resistencia',
    name: 'Resistencia SC',
    shortName: 'Resistencia',
    reputation: 60,
    primaryColor: '#0055A4',
    secondaryColor: '#E10600',
    stadiumName: 'Estadio Tomás Beggan Correa',
    stadiumCapacity: 6500,
    managerName: 'Daniel Farrar',
    tierLevel: 2,
    baseOvr: 60,
    featuredPlayers: [
      ['Rodrigo Bogarín', 'MEI', 29, 62, 10, 'Paraguai'],
      ['Diego Martínez', 'ATA', 28, 61, 9, 'Paraguai'],
    ],
  },
  {
    id: 'sa_par2_dep_capiata',
    name: 'Deportivo Capiatá',
    shortName: 'Dep. Capiatá',
    reputation: 61,
    primaryColor: '#0038A8',
    secondaryColor: '#FCD116',
    stadiumName: 'Estadio Lic. Erico Galeano',
    stadiumCapacity: 15000,
    managerName: 'Héctor Marecos',
    tierLevel: 2,
    baseOvr: 60,
    featuredPlayers: [
      ['Julio Irrazábal', 'MEI', 35, 61, 8, 'Paraguai'],
      ['Orlando Gaona Lugo', 'ATA', 35, 62, 11, 'Paraguai'],
    ],
  },
  {
    id: 'sa_par2_12_de_junio',
    name: '12 de Junio de Villa Hayes',
    shortName: '12 de Junio',
    reputation: 59,
    primaryColor: '#1E3A8A',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio Facundo de León Fossati',
    stadiumCapacity: 5000,
    managerName: 'Juan Manuel Salgueiro',
    tierLevel: 2,
    baseOvr: 60,
    featuredPlayers: [
      ['Hernán Pérez', 'ATA', 37, 63, 10, 'Paraguai'],
      ['Ramón Yudis', 'ZAG', 26, 60, 2, 'Paraguai'],
    ],
  },
  {
    id: 'sa_par2_encarnacion',
    name: 'Encarnación FC',
    shortName: 'Encarnación',
    reputation: 59,
    primaryColor: '#006847',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio ueno Villa Alegre',
    stadiumCapacity: 16000,
    managerName: 'Joel Maidana',
    tierLevel: 2,
    baseOvr: 60,
    featuredPlayers: [
      ['José Verdún', 'ATA', 31, 62, 9, 'Paraguai'],
      ['Ismael Benegas', 'ZAG', 38, 61, 2, 'Paraguai'],
      ['José Aquino', 'GOL', 34, 61, 1, 'Paraguai'],
    ],
  },
  {
    id: 'sa_par2_independiente_cg',
    name: 'Independiente FBC',
    shortName: 'Independiente CG',
    reputation: 59,
    primaryColor: '#003399',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio Ricardo Gregor',
    stadiumCapacity: 4000,
    managerName: 'Humberto García',
    tierLevel: 2,
    baseOvr: 59,
    featuredPlayers: [
      ['Sergio Dietze', 'ATA', 26, 61, 9, 'Paraguai'],
      ['Jorge Balbuena', 'ZAG', 28, 60, 2, 'Paraguai'],
    ],
  },
  {
    id: 'sa_par2_carapegua',
    name: 'Sportivo Carapeguá',
    shortName: 'Sp. Carapeguá',
    reputation: 58,
    primaryColor: '#8B0000',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio Municipal de Carapeguá',
    stadiumCapacity: 10000,
    managerName: 'Hugo Marcelo Ovelar',
    tierLevel: 2,
    baseOvr: 59,
  },
  {
    id: 'sa_par2_12_de_octubre',
    name: '12 de Octubre',
    shortName: '12 de Octubre',
    reputation: 59,
    primaryColor: '#004B87',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio Luis Alberto Salinas',
    stadiumCapacity: 10000,
    managerName: 'Braulio Armoa',
    tierLevel: 2,
    baseOvr: 59,
    featuredPlayers: [
      ['José Ariel Núñez', 'ATA', 37, 61, 9, 'Paraguai'],
      ['William Candia', 'MEI', 32, 60, 8, 'Paraguai'],
    ],
  },
  {
    id: 'sa_par2_benjamin_aceval',
    name: 'Dr. Benjamín Aceval',
    shortName: 'B. Aceval',
    reputation: 56,
    primaryColor: '#0B6623',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio Isidro Roussillón',
    stadiumCapacity: 5000,
    managerName: 'Rubén Roussillón',
    tierLevel: 2,
    baseOvr: 58,
  },
  {
    id: 'sa_par2_atlantida',
    name: 'Atlántida SC',
    shortName: 'Atlántida',
    reputation: 56,
    primaryColor: '#B22222',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio Don Óscar Hugo Sosa',
    stadiumCapacity: 8000,
    managerName: 'Óscar Sosa',
    tierLevel: 2,
    baseOvr: 58,
  },
  {
    id: 'sa_par2_paraguari',
    name: 'Paraguarí AC',
    shortName: 'Paraguarí',
    reputation: 55,
    primaryColor: '#1D4ED8',
    secondaryColor: '#FACC15',
    stadiumName: 'Estadio Municipal de Carapeguá',
    stadiumCapacity: 10000,
    managerName: 'Derlis Soto',
    tierLevel: 2,
    baseOvr: 57,
  },
  {
    id: 'sa_par2_15_de_mayo',
    name: '15 de Mayo Itapé',
    shortName: '15 de Mayo',
    reputation: 54,
    primaryColor: '#006400',
    secondaryColor: '#FFD700',
    stadiumName: 'Estadio del 15 de Mayo de Itapé',
    stadiumCapacity: 3500,
    managerName: 'Gustavo Sotelo',
    tierLevel: 2,
    baseOvr: 56,
  },
];

export const PARAGUAY_SEGUNDA_2026: ParaguaySegundaClubData[] = SEEDS.map((s) => ({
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
  players: buildParaguayanSquad(s.id, s.baseOvr, s.featuredPlayers),
}));
