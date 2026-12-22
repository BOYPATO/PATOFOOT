import type { DetailedRole } from '../types/game';

export type UruguaySegundaPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface UruguaySegundaClubData {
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
  players: UruguaySegundaPlayerTuple[];
}

interface UruguaySegundaClubSeed {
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
  featuredPlayers?: UruguaySegundaPlayerTuple[];
}

const URUGUAYAN_FIRST_NAMES = [
  'Agustín', 'Alejandro', 'Alfonso', 'Álvaro', 'Andrés', 'Ángel', 'Anthony',
  'Axel', 'Bautista', 'Braian', 'Brian', 'Bruno', 'Carlos', 'César',
  'Christian', 'Cristian', 'Damián', 'Daniel', 'Darío', 'David', 'Diego',
  'Edinson', 'Eduardo', 'Emiliano', 'Enzo', 'Erick', 'Esteban', 'Ezequiel',
  'Fabián', 'Fabricio', 'Facundo', 'Federico', 'Felipe', 'Fernando', 'Francisco',
  'Franco', 'Gabriel', 'Gastón', 'Gonzalo', 'Guillermo', 'Gustavo', 'Hernán',
  'Hugo', 'Ignacio', 'Iván', 'Javier', 'Jeremías', 'Joaquín', 'Jonathan',
  'Jorge', 'José', 'Juan', 'Julián', 'Kevin', 'Leandro', 'Leonardo',
  'Lucas', 'Luciano', 'Luis', 'Manuel', 'Marcelo', 'Marco', 'Marcos',
  'Martín', 'Mateo', 'Matías', 'Mauricio', 'Maximiliano', 'Miguel', 'Nahuel',
  'Nicolás', 'Pablo', 'Patricio', 'Pedro', 'Rafael', 'Ramiro', 'Raúl',
  'Renzo', 'Ricardo', 'Roberto', 'Rodrigo', 'Rubén', 'Santiago', 'Sebastián',
  'Sergio', 'Thiago', 'Tomás', 'Valentín', 'Víctor', 'Washington',
];

const URUGUAYAN_LAST_NAMES = [
  'Acosta', 'Aguiar', 'Aguirre', 'Alonso', 'Álvarez', 'Amaro', 'Amarilla',
  'Arismendi', 'Arias', 'Barrios', 'Bentancur', 'Bermúdez', 'Bogado', 'Bueno',
  'Cabrera', 'Cáceres', 'Calzada', 'Camacho', 'Campos', 'Canobbio', 'Cardozo',
  'Carneiro', 'Carrasco', 'Castillo', 'Castro', 'Céspedes', 'Coates', 'Correa',
  'Corujo', 'Cruz', 'Dávila', 'De los Santos', 'Delgado', 'Díaz', 'Domínguez',
  'Duarte', 'Durán', 'Espinosa', 'Estoyanoff', 'Fagúndez', 'Fernández', 'Ferreira',
  'Figueroa', 'Flores', 'Franco', 'Gargano', 'Gómez', 'González', 'Gutiérrez',
  'Guzmán', 'Hernández', 'Herrera', 'Ibarra', 'Iglesias', 'Izquierdo', 'Lemos',
  'León', 'Lima', 'López', 'Lozano', 'Machado', 'Maldonado', 'Martínez',
  'Medina', 'Méndez', 'Menosse', 'Mesa', 'Miraballes', 'Morales', 'Moreira',
  'Muñoz', 'Nández', 'Navarro', 'Núñez', 'Olivera', 'Ortiz', 'Otero',
  'Pacheco', 'Palacios', 'Paredes', 'Paz', 'Peña', 'Peralta', 'Pereira',
  'Pérez', 'Pintado', 'Ponce', 'Porras', 'Prieto', 'Quintana', 'Ramírez',
  'Ramos', 'Reyes', 'Ríos', 'Rivero', 'Rodríguez', 'Rojas', 'Romero',
  'Rossi', 'Ruiz', 'Sánchez', 'Santos', 'Schiappacasse', 'Sena', 'Serrano',
  'Silva', 'Soria', 'Sosa', 'Suárez', 'Tabárez', 'Teixeira', 'Torres',
  'Varela', 'Vargas', 'Vega', 'Velázquez', 'Vera', 'Viera', 'Vila', 'Zeballos',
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

function buildUruguayanSquad(
  clubId: string,
  baseOvr: number,
  featured: UruguaySegundaPlayerTuple[] = []
): UruguaySegundaPlayerTuple[] {
  const rng = makeRng(hashSeed(clubId));
  const usedNames = new Set(featured.map((p) => p[0]));
  const usedShirts = new Set(featured.map((p) => p[4]));
  const result: UruguaySegundaPlayerTuple[] = [...featured];

  for (let i = 0; i < SQUAD_TEMPLATE.length && result.length < 22; i++) {
    const slot = SQUAD_TEMPLATE[i];
    if (featured.some((f) => f[1] === slot.role && f[4] === slot.shirt)) {
      continue;
    }
    let name = '';
    for (let attempt = 0; attempt < 25; attempt++) {
      const fn = URUGUAYAN_FIRST_NAMES[Math.floor(rng() * URUGUAYAN_FIRST_NAMES.length)];
      const ln = URUGUAYAN_LAST_NAMES[Math.floor(rng() * URUGUAYAN_LAST_NAMES.length)];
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
    const age = Math.max(17, Math.min(35, slot.baseAge + Math.floor(rng() * 3) - 1));
    let shirt = slot.shirt;
    while (usedShirts.has(shirt)) shirt++;
    usedShirts.add(shirt);
    result.push([name, slot.role, age, ovr, shirt, 'Uruguai']);
  }

  return result;
}

const URUGUAY_SEGUNDA_SEEDS: UruguaySegundaClubSeed[] = [
  // === 3 PROMOVIDOS PARA A LIGA AUF URUGUAYA (1ª DIVISÃO 2027) ===
  {
    id: 'sa_uru2_plaza_colonia',
    name: 'Club Plaza Colonia de Deportes',
    shortName: 'Plaza Colonia',
    reputation: 64,
    primaryColor: '#1B5E20',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Parque Juan Gaspar Prandi',
    stadiumCapacity: 6000,
    managerName: 'Sebastián Díaz',
    tierLevel: 1,
    baseOvr: 64,
    featuredPlayers: [
      ['Joaquín Silva', 'GOL', 27, 66, 1, 'Uruguai'],
      ['Nicolás Ayala', 'ZAG', 26, 65, 2, 'Uruguai'],
      ['Facundo Kidd', 'LAT', 28, 66, 3, 'Uruguai'],
      ['Yvo Calleros', 'VOL', 28, 67, 5, 'Uruguai'],
      ['Christian Ebere', 'ATA', 28, 68, 9, 'Nigéria'],
      ['Alex Bruno', 'MEI', 25, 65, 10, 'Uruguai'],
    ],
  },
  {
    id: 'sa_uru2_rentistas',
    name: 'Club Atlético Rentistas',
    shortName: 'Rentistas',
    reputation: 63,
    primaryColor: '#C62828',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Complejo Rentistas',
    stadiumCapacity: 8232,
    managerName: 'Julio Fuentes',
    tierLevel: 1,
    baseOvr: 63,
    featuredPlayers: [
      ['Lucas Machado', 'GOL', 26, 65, 1, 'Uruguai'],
      ['Mathías Silvera', 'ZAG', 27, 64, 2, 'Uruguai'],
      ['Franco Pérez', 'VOL', 25, 66, 5, 'Uruguai'],
      ['Agustín Rodríguez', 'MEI', 24, 65, 10, 'Uruguai'],
      ['Gonzalo Vega', 'ATA', 26, 66, 9, 'Uruguai'],
    ],
  },
  {
    id: 'sa_uru2_colon',
    name: 'Colón Fútbol Club',
    shortName: 'Colón FC',
    reputation: 60,
    primaryColor: '#1B5E20',
    secondaryColor: '#111111',
    stadiumName: 'Parque Suero',
    stadiumCapacity: 2500,
    managerName: 'Damián Santín',
    tierLevel: 1,
    baseOvr: 62,
    featuredPlayers: [
      ['Martín Tejera', 'GOL', 29, 64, 1, 'Uruguai'],
      ['Enzo Siri', 'ZAG', 25, 63, 2, 'Uruguai'],
      ['Diego Vera', 'ATA', 30, 65, 9, 'Uruguai'],
      ['Leandro Méndez', 'MEI', 24, 63, 10, 'Uruguai'],
    ],
  },

  // === 9 REMANESCENTES DA SEGUNDA DIVISIÓN PROFESIONAL (2026 -> 2027) ===
  {
    id: 'sa_uru2_atenas',
    name: 'Club Atlético Atenas de San Carlos',
    shortName: 'Atenas',
    reputation: 58,
    primaryColor: '#1565C0',
    secondaryColor: '#C62828',
    stadiumName: 'Estadio Ateniense',
    stadiumCapacity: 6000,
    managerName: 'Hugo Parga',
    tierLevel: 2,
    baseOvr: 61,
    featuredPlayers: [
      ['Francisco Casanova', 'GOL', 27, 62, 1, 'Uruguai'],
      ['Guzmán Corujo', 'ZAG', 28, 63, 2, 'Uruguai'],
      ['Matías Britos', 'ATA', 31, 64, 9, 'Uruguai'],
    ],
  },
  {
    id: 'sa_uru2_oriental',
    name: 'Club Oriental de Football',
    shortName: 'Oriental',
    reputation: 55,
    primaryColor: '#1565C0',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio Eduardo Martínez Monegal',
    stadiumCapacity: 6000,
    managerName: 'Mathías Corujo',
    tierLevel: 2,
    baseOvr: 60,
    featuredPlayers: [
      ['Diego Lemos', 'GOL', 26, 61, 1, 'Uruguai'],
      ['Renzo Pozzi', 'VOL', 28, 62, 5, 'Uruguai'],
      ['Nahuel Roldán', 'ATA', 25, 62, 9, 'Uruguai'],
    ],
  },
  {
    id: 'sa_uru2_huracan_fc',
    name: 'Huracán del Paso de la Arena FC',
    shortName: 'Huracán FC',
    reputation: 54,
    primaryColor: '#C62828',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Parque Bossio',
    stadiumCapacity: 3000,
    managerName: 'Pablo Gaglianone',
    tierLevel: 2,
    baseOvr: 59,
    featuredPlayers: [
      ['Sebastián Fuentes', 'GOL', 28, 61, 1, 'Uruguai'],
      ['Lucas Tamareo', 'VOL', 26, 61, 5, 'Uruguai'],
    ],
  },
  {
    id: 'sa_uru2_la_luz',
    name: 'La Luz Fútbol Club',
    shortName: 'La Luz',
    reputation: 56,
    primaryColor: '#FFFFFF',
    secondaryColor: '#1B5E20',
    stadiumName: 'Parque Liebig’s',
    stadiumCapacity: 6000,
    managerName: 'Marcelo Méndez',
    tierLevel: 2,
    baseOvr: 60,
    featuredPlayers: [
      ['Ramiro Méndez', 'GOL', 25, 61, 1, 'Uruguai'],
      ['Rodrigo Viera', 'ZAG', 26, 61, 2, 'Uruguai'],
      ['Santiago Ramírez', 'ATA', 24, 62, 9, 'Uruguai'],
    ],
  },
  {
    id: 'sa_uru2_fenix',
    name: 'Centro Atlético Fénix',
    shortName: 'Fénix',
    reputation: 61,
    primaryColor: '#6A1B9A',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Parque Capurro',
    stadiumCapacity: 5500,
    managerName: 'Nicolás Vigneri',
    tierLevel: 2,
    baseOvr: 61,
    featuredPlayers: [
      ['Pedro González', 'GOL', 26, 62, 1, 'Uruguai'],
      ['Maximiliano Perg', 'ZAG', 31, 63, 2, 'Uruguai'],
      ['Agustín Alfaro', 'MEI', 25, 62, 10, 'Uruguai'],
      ['Sebastián Da Silva', 'ATA', 26, 63, 9, 'Uruguai'],
    ],
  },
  {
    id: 'sa_uru2_paysandu',
    name: 'Paysandú Fútbol Club',
    shortName: 'Paysandú FC',
    reputation: 54,
    primaryColor: '#FFFFFF',
    secondaryColor: '#1565C0',
    stadiumName: 'Estadio Parque Artigas',
    stadiumCapacity: 25000,
    managerName: 'Juan Ramón Silvera',
    tierLevel: 2,
    baseOvr: 59,
    featuredPlayers: [
      ['Bruno De León', 'GOL', 24, 60, 1, 'Uruguai'],
      ['Emiliano Gómez', 'ATA', 25, 61, 9, 'Uruguai'],
    ],
  },
  {
    id: 'sa_uru2_river_plate_uy',
    name: 'Club Atlético River Plate',
    shortName: 'River Plate-URU',
    reputation: 63,
    primaryColor: '#C62828',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Parque Federico Omar Saroldi',
    stadiumCapacity: 6000,
    managerName: 'Francisco Palladino',
    tierLevel: 2,
    baseOvr: 61,
    featuredPlayers: [
      ['Yonatan Irrazábal', 'GOL', 32, 63, 1, 'Uruguai'],
      ['Horacio Salaberry', 'ZAG', 33, 62, 2, 'Uruguai'],
      ['Tiago Galletto', 'VOL', 24, 63, 5, 'Uruguai'],
      ['Juan Cruz De los Santos', 'ATA', 23, 64, 11, 'Uruguai'],
    ],
  },
  {
    id: 'sa_uru2_miramar_misiones',
    name: 'Club Sportivo Miramar Misiones',
    shortName: 'Miramar Misiones',
    reputation: 58,
    primaryColor: '#111111',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Parque Luis Méndez Piana',
    stadiumCapacity: 6500,
    managerName: 'Walter Pandiani',
    tierLevel: 2,
    baseOvr: 60,
    featuredPlayers: [
      ['Luca Giossa', 'GOL', 24, 61, 1, 'Uruguai'],
      ['Alejandro González', 'ZAG', 32, 62, 2, 'Uruguai'],
      ['Denis Olivera', 'ATA', 26, 62, 9, 'Uruguai'],
    ],
  },
  {
    id: 'sa_uru2_tacuarembo',
    name: 'Tacuarembó Fútbol Club',
    shortName: 'Tacuarembó',
    reputation: 55,
    primaryColor: '#C62828',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio Ingeniero Raúl Goyenola',
    stadiumCapacity: 12000,
    managerName: 'Matías Rosa',
    tierLevel: 2,
    baseOvr: 58,
    featuredPlayers: [
      ['Rodrigo Dos Santos', 'GOL', 26, 59, 1, 'Uruguai'],
      ['Patricio Gregorio', 'VOL', 25, 60, 5, 'Uruguai'],
      ['Nicolás Pintado', 'ATA', 25, 60, 9, 'Uruguai'],
    ],
  },

  // === 2 PROMOVIDOS DA PRIMERA DIVISIONAL C (2026 -> 2027) ===
  {
    id: 'sa_uru2_bella_vista',
    name: 'Club Atlético Bella Vista',
    shortName: 'Bella Vista',
    reputation: 57,
    primaryColor: '#F9A825',
    secondaryColor: '#FFFFFF',
    stadiumName: 'Estadio José Nasazzi',
    stadiumCapacity: 12000,
    managerName: 'Diego Demarco',
    tierLevel: 2,
    baseOvr: 58,
    featuredPlayers: [
      ['Sebastián Medina', 'GOL', 26, 59, 1, 'Uruguai'],
      ['Matías Techera', 'ZAG', 27, 59, 2, 'Uruguai'],
      ['Lucas Rodríguez', 'MEI', 24, 60, 10, 'Uruguai'],
    ],
  },
  {
    id: 'sa_uru2_bella_italia',
    name: 'Sportivo Bella Italia',
    shortName: 'Bella Italia',
    reputation: 52,
    primaryColor: '#00695C',
    secondaryColor: '#C62828',
    stadiumName: 'Estadio Parque Palermo',
    stadiumCapacity: 6500,
    managerName: 'Álvaro Fuerte',
    tierLevel: 2,
    baseOvr: 56,
    featuredPlayers: [
      ['Martín Silva', 'GOL', 25, 57, 1, 'Uruguai'],
      ['Federico Gómez', 'ATA', 24, 58, 9, 'Uruguai'],
    ],
  },
];

export const URUGUAY_SEGUNDA_2026: UruguaySegundaClubData[] = URUGUAY_SEGUNDA_SEEDS.map((s) => ({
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
  players: buildUruguayanSquad(s.id, s.baseOvr, s.featuredPlayers),
}));
