import type { DetailedRole } from '../types/game';
import { ARGENTINA_ARG2_REAL_SQUADS } from './argentinaPrimeraNacionalRealSquads2026';

export type ArgentinaCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface ArgentinaCopaExtraClubData {
  id: string;
  name: string;
  shortName: string;
  reputation: number;
  primaryColor: string;
  stadiumName: string;
  managerName: string;
  tierLevel: 1 | 2 | 3;
  players: ArgentinaCopaExtraPlayerTuple[];
}

interface ArgentinaCopaExtraClubSeed {
  id: string;
  name: string;
  shortName: string;
  reputation: number;
  primaryColor: string;
  stadiumName: string;
  managerName: string;
  tierLevel: 1 | 2 | 3;
  baseOvr: number;
}

const ARGENTINE_FIRST_NAMES = [
  'Agustín', 'Alan', 'Alejo', 'Alexis', 'Andrés', 'Ariel', 'Bautista', 'Braian',
  'Bruno', 'Carlos', 'Claudio', 'Cristian', 'Damián', 'Daniel', 'Darío', 'David',
  'Diego', 'Emanuel', 'Emiliano', 'Enzo', 'Ezequiel', 'Facundo', 'Federico',
  'Fernando', 'Francisco', 'Franco', 'Gabriel', 'Gastón', 'Germán', 'Gonzalo',
  'Guido', 'Guillermo', 'Hernán', 'Ignacio', 'Iván', 'Javier', 'Jeremías',
  'Joaquín', 'Jonathan', 'Jorge', 'José', 'Juan', 'Julián', 'Lautaro', 'Leandro',
  'Leonardo', 'Lisandro', 'Lucas', 'Luciano', 'Luis', 'Marcos', 'Mariano',
  'Martín', 'Mateo', 'Matías', 'Mauro', 'Maximiliano', 'Nahuel', 'Nicolás',
  'Pablo', 'Patricio', 'Ramiro', 'Rodrigo', 'Santiago', 'Sebastián', 'Sergio',
  'Thiago', 'Tobías', 'Tomás', 'Ulises', 'Valentín', 'Walter',
];

const ARGENTINE_LAST_NAMES = [
  'Acosta', 'Aguirre', 'Alarcón', 'Álvarez', 'Andrada', 'Arce', 'Arias', 'Ávila',
  'Ayala', 'Báez', 'Barrios', 'Benítez', 'Blanco', 'Bravo', 'Bustos', 'Cabrera',
  'Cáceres', 'Campos', 'Cardozo', 'Carrizo', 'Castillo', 'Castro', 'Chávez',
  'Coronel', 'Correa', 'Cruz', 'Delgado', 'Díaz', 'Domínguez', 'Duarte', 'Escobar',
  'Espinoza', 'Fernández', 'Ferreyra', 'Figueroa', 'Flores', 'Franco', 'Fuentes',
  'Galeano', 'Gallardo', 'Galván', 'García', 'Gauto', 'Giménez', 'Godoy', 'Gómez',
  'González', 'Guerrero', 'Gutiérrez', 'Herrera', 'Ibáñez', 'Iglesias', 'Juárez',
  'Ledesma', 'Lescano', 'López', 'Lucero', 'Luna', 'Maciel', 'Maidana', 'Mansilla',
  'Martínez', 'Medina', 'Méndez', 'Mendoza', 'Miranda', 'Molina', 'Montenegro',
  'Morales', 'Moreno', 'Muñoz', 'Navarro', 'Núñez', 'Ojeda', 'Olivera', 'Ortiz',
  'Páez', 'Palacios', 'Paredes', 'Paz', 'Peralta', 'Pereyra', 'Pérez', 'Ponce',
  'Quiroga', 'Ramírez', 'Ramos', 'Ríos', 'Riquelme', 'Rivas', 'Rivero', 'Rodríguez',
  'Rojas', 'Roldán', 'Romero', 'Ruiz', 'Salazar', 'Sánchez', 'Sandoval', 'Santillán',
  'Segovia', 'Silva', 'Sosa', 'Suárez', 'Toledo', 'Torres', 'Valdez', 'Vargas',
  'Vázquez', 'Vega', 'Velázquez', 'Vera', 'Villalba', 'Villarreal', 'Zárate',
];

const SQUAD_TEMPLATE: ReadonlyArray<{
  role: DetailedRole;
  ovrOffset: number;
  baseAge: number;
  shirt: number;
}> = [
  // Goleiros (2)
  { role: 'GOL', ovrOffset: 1, baseAge: 28, shirt: 1 },
  { role: 'GOL', ovrOffset: -2, baseAge: 22, shirt: 12 },
  // Zagueiros (4)
  { role: 'ZAG', ovrOffset: 2, baseAge: 28, shirt: 2 },
  { role: 'ZAG', ovrOffset: 1, baseAge: 25, shirt: 6 },
  { role: 'ZAG', ovrOffset: -1, baseAge: 23, shirt: 15 },
  { role: 'ZAG', ovrOffset: -2, baseAge: 20, shirt: 24 },
  // Laterais (4)
  { role: 'LAT', ovrOffset: 1, baseAge: 26, shirt: 4 },
  { role: 'LAT', ovrOffset: -2, baseAge: 22, shirt: 14 },
  { role: 'LAT', ovrOffset: 1, baseAge: 25, shirt: 3 },
  { role: 'LAT', ovrOffset: -2, baseAge: 21, shirt: 13 },
  // Meio-campo (7)
  { role: 'VOL', ovrOffset: 2, baseAge: 27, shirt: 5 },
  { role: 'VOL', ovrOffset: 0, baseAge: 24, shirt: 16 },
  { role: 'VOL', ovrOffset: -2, baseAge: 21, shirt: 21 },
  { role: 'MEI', ovrOffset: 2, baseAge: 26, shirt: 8 },
  { role: 'MEI', ovrOffset: 0, baseAge: 23, shirt: 18 },
  { role: 'MEI', ovrOffset: 2, baseAge: 25, shirt: 10 },
  { role: 'MEI', ovrOffset: -1, baseAge: 22, shirt: 20 },
  // Ataque (5)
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

function generateArgentineSquad(
  clubId: string,
  baseOvr: number
): ArgentinaCopaExtraPlayerTuple[] {
  let seed = hashString(clubId) || 1031;
  const nextRand = (): number => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const usedNames = new Set<string>();
  return SQUAD_TEMPLATE.map((slot) => {
    let fullName = '';
    for (let attempt = 0; attempt < 25; attempt++) {
      const fn = ARGENTINE_FIRST_NAMES[Math.floor(nextRand() * ARGENTINE_FIRST_NAMES.length)];
      const ln = ARGENTINE_LAST_NAMES[Math.floor(nextRand() * ARGENTINE_LAST_NAMES.length)];
      const candidate = `${fn} ${ln}`;
      if (!usedNames.has(candidate)) {
        fullName = candidate;
        usedNames.add(candidate);
        break;
      }
    }
    if (!fullName) {
      fullName = `Lautaro Gómez ${slot.shirt}`;
    }
    const jitter = Math.floor(nextRand() * 3) - 1;
    const ovr = Math.max(56, Math.min(73, baseOvr + slot.ovrOffset + jitter));
    const age = Math.max(18, Math.min(35, slot.baseAge + Math.floor(nextRand() * 3) - 1));
    return [fullName, slot.role, ovr, age, slot.shirt, 'Argentina'];
  });
}

// 34 clubes argentinos da Primera Nacional (2ª Divisão) exclusivos da Copa Argentina (64 clubes)
const ARGENTINA_COPA_EXTRA_SEEDS: ArgentinaCopaExtraClubSeed[] = [
  // Zona A (17 clubes)
  {
    id: 'sa_arg2_godoy_cruz',
    name: 'CD Godoy Cruz',
    shortName: 'Godoy Cruz',
    reputation: 3,
    primaryColor: '#1d4ed8',
    stadiumName: 'Estadio Feliciano Gambarte (Mendoza)',
    managerName: 'Esteban Solari',
    tierLevel: 2,
    baseOvr: 68,
  },
  {
    id: 'sa_arg2_ferro',
    name: 'Ferro Carril Oeste',
    shortName: 'Ferro',
    reputation: 3,
    primaryColor: '#15803d',
    stadiumName: 'Arq. Ricardo Etcheverri (Buenos Aires)',
    managerName: 'Alfredo Grelak',
    tierLevel: 2,
    baseOvr: 65,
  },
  {
    id: 'sa_arg2_moron',
    name: 'Deportivo Morón',
    shortName: 'Dep. Morón',
    reputation: 2,
    primaryColor: '#dc2626',
    stadiumName: 'Nuevo Francisco Urbano (Morón)',
    managerName: 'Walter Otta',
    tierLevel: 2,
    baseOvr: 64,
  },
  {
    id: 'sa_arg2_madryn',
    name: 'Deportivo Madryn',
    shortName: 'Dep. Madryn',
    reputation: 2,
    primaryColor: '#eab308',
    stadiumName: 'Estadio Abel Sastre (Puerto Madryn)',
    managerName: 'Leandro Gracián',
    tierLevel: 2,
    baseOvr: 65,
  },
  {
    id: 'sa_arg2_colon',
    name: 'CA Colón',
    shortName: 'Colón',
    reputation: 3,
    primaryColor: '#b91c1c',
    stadiumName: 'Brigadier Estanislao López (Santa Fe)',
    managerName: 'Ariel Pereyra',
    tierLevel: 2,
    baseOvr: 67,
  },
  {
    id: 'sa_arg2_almirante_brown',
    name: 'Almirante Brown',
    shortName: 'Alm. Brown',
    reputation: 2,
    primaryColor: '#facc15',
    stadiumName: 'Fragata Presidente Sarmiento (Isidro Casanova)',
    managerName: 'Fabián Nardozza',
    tierLevel: 2,
    baseOvr: 63,
  },
  {
    id: 'sa_arg2_ciudad_bolivar',
    name: 'Ciudad de Bolívar',
    shortName: 'Bolívar',
    reputation: 2,
    primaryColor: '#0284c7',
    stadiumName: 'Municipal Eva Perón (Bolívar)',
    managerName: 'Diego Funes',
    tierLevel: 2,
    baseOvr: 62,
  },
  {
    id: 'sa_arg2_estudiantes_ba',
    name: 'CA Estudiantes (BA)',
    shortName: 'Estudiantes BA',
    reputation: 2,
    primaryColor: '#18181b',
    stadiumName: 'Estadio Ciudad de Caseros (Caseros)',
    managerName: 'Andrés Montenegro',
    tierLevel: 2,
    baseOvr: 65,
  },
  {
    id: 'sa_arg2_chaco_for_ever',
    name: 'Chaco For Ever',
    shortName: 'Chaco FE',
    reputation: 2,
    primaryColor: '#111827',
    stadiumName: 'Juan Alberto García (Resistencia)',
    managerName: 'Ricardo Pancaldo',
    tierLevel: 2,
    baseOvr: 63,
  },
  {
    id: 'sa_arg2_los_andes',
    name: 'CA Los Andes',
    shortName: 'Los Andes',
    reputation: 2,
    primaryColor: '#dc2626',
    stadiumName: 'Eduardo Gallardón (Lomas de Zamora)',
    managerName: 'Leonardo Lemos',
    tierLevel: 2,
    baseOvr: 63,
  },
  {
    id: 'sa_arg2_all_boys',
    name: 'CA All Boys',
    shortName: 'All Boys',
    reputation: 2,
    primaryColor: '#18181b',
    stadiumName: 'Estadio Islas Malvinas (Buenos Aires)',
    managerName: 'Mariano Campodónico',
    tierLevel: 2,
    baseOvr: 64,
  },
  {
    id: 'sa_arg2_san_telmo',
    name: 'CA San Telmo',
    shortName: 'San Telmo',
    reputation: 2,
    primaryColor: '#0284c7',
    stadiumName: 'Dr. Osvaldo Baletto (Dock Sud)',
    managerName: 'César Monasterio',
    tierLevel: 2,
    baseOvr: 64,
  },
  {
    id: 'sa_arg2_mitre',
    name: 'CA Mitre (SdE)',
    shortName: 'Mitre SdE',
    reputation: 2,
    primaryColor: '#eab308',
    stadiumName: 'Dres. José y Antonio Castiglione (SdE)',
    managerName: 'Mario Sciacqua',
    tierLevel: 2,
    baseOvr: 63,
  },
  {
    id: 'sa_arg2_racing_cba',
    name: 'Racing de Córdoba',
    shortName: 'Racing Cba',
    reputation: 2,
    primaryColor: '#38bdf8',
    stadiumName: 'Estadio Miguel Sancho (Córdoba)',
    managerName: 'Diego Cochas',
    tierLevel: 2,
    baseOvr: 64,
  },
  {
    id: 'sa_arg2_defensores_belgrano',
    name: 'Defensores de Belgrano',
    shortName: 'Def. Belgrano',
    reputation: 2,
    primaryColor: '#dc2626',
    stadiumName: 'Estadio Juan Pasquale (Buenos Aires)',
    managerName: 'Carlos Mayor',
    tierLevel: 2,
    baseOvr: 65,
  },
  {
    id: 'sa_arg2_central_norte',
    name: 'Central Norte (Salta)',
    shortName: 'Central Norte',
    reputation: 2,
    primaryColor: '#111827',
    stadiumName: 'Padre Ernesto Martearena (Salta)',
    managerName: 'Víctor Riggio',
    tierLevel: 2,
    baseOvr: 62,
  },
  {
    id: 'sa_arg2_acassuso',
    name: 'CA Acassuso',
    shortName: 'Acassuso',
    reputation: 2,
    primaryColor: '#2563eb',
    stadiumName: 'Estadio La Quema (Boulogne)',
    managerName: 'Juan José Serrizuela',
    tierLevel: 2,
    baseOvr: 61,
  },
  // Zona B (17 clubes)
  {
    id: 'sa_arg2_tristan_suarez',
    name: 'CSyD Tristán Suárez',
    shortName: 'Tristán Suárez',
    reputation: 2,
    primaryColor: '#1d4ed8',
    stadiumName: 'Estadio 20 de Octubre (Tristán Suárez)',
    managerName: 'José María Martínez',
    tierLevel: 2,
    baseOvr: 63,
  },
  {
    id: 'sa_arg2_atlanta',
    name: 'CA Atlanta',
    shortName: 'Atlanta',
    reputation: 2,
    primaryColor: '#eab308',
    stadiumName: 'Don León Kolbowski (Buenos Aires)',
    managerName: 'Luis García',
    tierLevel: 2,
    baseOvr: 65,
  },
  {
    id: 'sa_arg2_temperley',
    name: 'CA Temperley',
    shortName: 'Temperley',
    reputation: 2,
    primaryColor: '#38bdf8',
    stadiumName: 'Estadio Alfredo Beranger (Temperley)',
    managerName: 'Aníbal Biggeri',
    tierLevel: 2,
    baseOvr: 64,
  },
  {
    id: 'sa_arg2_gimnasia_jujuy',
    name: 'Gimnasia y Esgrima (Jujuy)',
    shortName: 'Gimnasia Jujuy',
    reputation: 2,
    primaryColor: '#0284c7',
    stadiumName: 'Estadio 23 de Agosto (Jujuy)',
    managerName: 'Matías Módolo',
    tierLevel: 2,
    baseOvr: 65,
  },
  {
    id: 'sa_arg2_midland',
    name: 'Ferrocarril Midland',
    shortName: 'Midland',
    reputation: 2,
    primaryColor: '#1d4ed8',
    stadiumName: 'Estadio Ciudad de Libertad (Libertad)',
    managerName: 'Joaquín Iturrería',
    tierLevel: 2,
    baseOvr: 62,
  },
  {
    id: 'sa_arg2_maipu',
    name: 'Deportivo Maipú',
    shortName: 'Dep. Maipú',
    reputation: 2,
    primaryColor: '#dc2626',
    stadiumName: 'Omar Higinio Sperdutti (Maipú)',
    managerName: 'Juan Manuel Sara',
    tierLevel: 2,
    baseOvr: 64,
  },
  {
    id: 'sa_arg2_colegiales',
    name: 'CA Colegiales',
    shortName: 'Colegiales',
    reputation: 2,
    primaryColor: '#1e3a8a',
    stadiumName: 'Libertarios Unidos (Munro)',
    managerName: 'Leonardo Fernández',
    tierLevel: 2,
    baseOvr: 62,
  },
  {
    id: 'sa_arg2_gimnasia_tiro',
    name: 'Gimnasia y Tiro (Salta)',
    shortName: 'Gimnasia Salta',
    reputation: 2,
    primaryColor: '#38bdf8',
    stadiumName: 'Estadio Gigante del Norte (Salta)',
    managerName: 'Fernando Quiroz',
    tierLevel: 2,
    baseOvr: 64,
  },
  {
    id: 'sa_arg2_san_martin_tuc',
    name: 'San Martín (Tucumán)',
    shortName: 'San Martín TUC',
    reputation: 3,
    primaryColor: '#dc2626',
    stadiumName: 'Estadio La Ciudadela (Tucumán)',
    managerName: 'Ariel Martos',
    tierLevel: 2,
    baseOvr: 67,
  },
  {
    id: 'sa_arg2_san_martin_sj',
    name: 'San Martín (San Juan)',
    shortName: 'San Martín SJ',
    reputation: 3,
    primaryColor: '#15803d',
    stadiumName: 'Ing. Hilario Sánchez (San Juan)',
    managerName: 'Raúl Antuña',
    tierLevel: 2,
    baseOvr: 67,
  },
  {
    id: 'sa_arg2_rafaela',
    name: 'Atlético de Rafaela',
    shortName: 'Atl. Rafaela',
    reputation: 2,
    primaryColor: '#0284c7',
    stadiumName: 'Nuevo Monumental (Rafaela)',
    managerName: 'Iván Juárez',
    tierLevel: 2,
    baseOvr: 64,
  },
  {
    id: 'sa_arg2_agropecuario',
    name: 'Agropecuario Argentino',
    shortName: 'Agropecuario',
    reputation: 2,
    primaryColor: '#15803d',
    stadiumName: 'Ofelia Rosenzuaig (Carlos Casares)',
    managerName: 'Adrián Adrover',
    tierLevel: 2,
    baseOvr: 64,
  },
  {
    id: 'sa_arg2_quilmes',
    name: 'Quilmes AC',
    shortName: 'Quilmes',
    reputation: 3,
    primaryColor: '#1e3a8a',
    stadiumName: 'Centenario Ciudad de Quilmes (Quilmes)',
    managerName: 'Sergio Rondina',
    tierLevel: 2,
    baseOvr: 66,
  },
  {
    id: 'sa_arg2_chacarita',
    name: 'Chacarita Juniors',
    shortName: 'Chacarita',
    reputation: 3,
    primaryColor: '#dc2626',
    stadiumName: 'Estadio de Chacarita Juniors (Villa Maipú)',
    managerName: 'Juan Manuel Azconzábal',
    tierLevel: 2,
    baseOvr: 65,
  },
  {
    id: 'sa_arg2_almagro',
    name: 'Club Almagro',
    shortName: 'Almagro',
    reputation: 2,
    primaryColor: '#1d4ed8',
    stadiumName: 'Estadio Tres de Febrero (José Ingenieros)',
    managerName: 'Lucas Sparapani',
    tierLevel: 2,
    baseOvr: 63,
  },
  {
    id: 'sa_arg2_patronato',
    name: 'CA Patronato',
    shortName: 'Patronato',
    reputation: 3,
    primaryColor: '#b91c1c',
    stadiumName: 'Presbítero Bartolomé Grella (Paraná)',
    managerName: 'Gabriel Gómez',
    tierLevel: 2,
    baseOvr: 65,
  },
  {
    id: 'sa_arg2_nueva_chicago',
    name: 'CA Nueva Chicago',
    shortName: 'Nueva Chicago',
    reputation: 3,
    primaryColor: '#15803d',
    stadiumName: 'República de Mataderos (Buenos Aires)',
    managerName: 'Rodrigo Braña',
    tierLevel: 3,
    baseOvr: 66,
  },
  // 4 clubes promovidos da 3ª divisão para a Primera Nacional 2027
  {
    id: 'sa_arg2_excursionistas',
    name: 'CA Excursionistas',
    shortName: 'Excursionistas',
    reputation: 2,
    primaryColor: '#15803d',
    stadiumName: 'Coliseo del Bajo Belgrano (Buenos Aires)',
    managerName: 'Rodrigo Bilbao',
    tierLevel: 2,
    baseOvr: 62,
  },
  {
    id: 'sa_arg2_arsenal_sarandi',
    name: 'Arsenal de Sarandí',
    shortName: 'Arsenal Sarandí',
    reputation: 2,
    primaryColor: '#38bdf8',
    stadiumName: 'Julio Humberto Grondona (Sarandí)',
    managerName: 'Fabián Lisa',
    tierLevel: 2,
    baseOvr: 63,
  },
  {
    id: 'sa_arg2_san_martin_for',
    name: 'San Martín (Formosa)',
    shortName: 'San Martín FOR',
    reputation: 2,
    primaryColor: '#2563eb',
    stadiumName: 'Estadio 17 de Octubre (Formosa)',
    managerName: 'Marcelo Rubino',
    tierLevel: 2,
    baseOvr: 61,
  },
  {
    id: 'sa_arg2_cipolletti',
    name: 'Club Cipolletti',
    shortName: 'Cipolletti',
    reputation: 2,
    primaryColor: '#111827',
    stadiumName: 'La Visera de Cemento (Cipolletti)',
    managerName: 'Fabián Enríquez',
    tierLevel: 2,
    baseOvr: 62,
  },
];

const TIER1_PROMOTED_2027 = new Set(['sa_arg2_godoy_cruz', 'sa_arg2_madryn']);
const TIER3_RELEGATED_2027 = new Set(['sa_arg2_acassuso', 'sa_arg2_nueva_chicago']);

export const ARGENTINA_COPA_EXTRA_2026: ArgentinaCopaExtraClubData[] =
  ARGENTINA_COPA_EXTRA_SEEDS.map((seed) => ({
    id: seed.id,
    name: seed.name,
    shortName: seed.shortName,
    reputation: seed.reputation,
    primaryColor: seed.primaryColor,
    stadiumName: seed.stadiumName,
    managerName: seed.managerName,
    tierLevel: TIER1_PROMOTED_2027.has(seed.id)
      ? 1
      : TIER3_RELEGATED_2027.has(seed.id)
        ? 3
        : 2,
    players: ARGENTINA_ARG2_REAL_SQUADS[seed.id] ?? generateArgentineSquad(seed.id, seed.baseOvr),
  }));
