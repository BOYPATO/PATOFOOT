import { Club, DetailedRole, Division, Player } from '../types/game';

export const MINEIRO_2027_ROSTERS_VERSION = 2;

export type MineiroPlayerTuple = [
  name: string,
  role: DetailedRole,
  overall: number,
  age: number,
  shirtNumber: number,
  nationality: string,
  pitchRoleCode?: string
];

/**
 * Técnicos confirmados para o Módulo I do Campeonato Mineiro 2027.
 */
export const MINEIRO_2027_MANAGERS: Record<string, string> = {
  cru: 'Artur Jorge',
  cam: 'Eduardo Domínguez',
  ame: 'Moacir Júnior',
  tom: 'Diego Souza',
  mg_nor: 'Míchel Salgado',
  ube: 'Danilo',
  vnm: 'Alex Nascif',
  pou: 'Rafael Ferro',
  itb: 'Ângelo Luiz',
  bet: 'Marcos Valadares',
  mg_dsl: 'João Batista',
  urt: 'Cícero Júnior',
};

/**
 * Metadados atualizados de rebranding (ex-Itabirito FC -> Minas do Sul EC em Varginha).
 */
export const MINEIRO_2027_CLUB_REBRANDS: Record<
  string,
  {
    name?: string;
    shortName?: string;
    initials?: string;
    stadiumName?: string;
    stadiumCapacity?: number;
  }
> = {
  itb: {
    name: 'Minas do Sul EC',
    shortName: 'Minas do Sul',
    initials: 'MDS',
    stadiumName: 'Dilzon Melo (Melão)',
    stadiumCapacity: 15471,
  },
};

/**
 * Elencos atualizados dos 12 clubes do Campeonato Mineiro 2027
 * (a partir de MINEIRO_25b952af.txt, com nomes traduzidos automaticamente corrigidos).
 */
export const MINEIRO_2027_ROSTERS: Record<string, MineiroPlayerTuple[]> = {
  // === CRUZEIRO EC (35) — Técnico: Artur Jorge ===
  cru: [
    ['Otávio', 'GOL', 76, 21, 24, 'Brasil', 'GOL'],
    ['Léo Aragão', 'GOL', 67, 24, 41, 'Brasil', 'GOL'],
    ['Cássio', 'GOL', 73, 39, 1, 'Brasil', 'GOL'],
    ['Jônatas Jesus', 'ZAG', 78, 22, 34, 'Brasil', 'ZAG'],
    ['Fabrício Bruno', 'ZAG', 78, 30, 15, 'Brasil', 'ZAG'],
    ['João Marcelo', 'ZAG', 75, 26, 43, 'Brasil', 'ZAG'],
    ['Lucas Villalba', 'ZAG', 74, 32, 25, 'Argentina', 'ZAG'],
    ['Gabriel Rojas', 'LAT', 76, 29, 27, 'Argentina', 'LE'],
    ['Kauã Moraes', 'LAT', 71, 20, 2, 'Brasil', 'LD'],
    ['William', 'LAT', 75, 31, 12, 'Brasil', 'LD'],
    ['Vitinho', 'LAT', 76, 27, 26, 'Brasil', 'LD'],
    ['Zé Lucas', 'VOL', 75, 18, 5, 'Brasil', 'VOL'],
    ['Lucas Romero', 'VOL', 75, 32, 29, 'Argentina', 'VOL'],
    ['Walace', 'VOL', 73, 31, 21, 'Brasil', 'VOL'],
    ['Murilo Rhikman', 'VOL', 67, 20, 23, 'Brasil', 'VOL'],
    ['Lucas Silva', 'VOL', 72, 33, 16, 'Brasil', 'VOL'],
    ['Gerson', 'MEI', 79, 29, 8, 'Brasil', 'MC'],
    ['Matheus Henrique', 'MEI', 76, 29, 7, 'Brasil', 'MC'],
    ['Japa', 'MEI', 71, 22, 32, 'Brasil', 'MC'],
    ['Fabrizio Peralta', 'MEI', 69, 24, 18, 'Paraguai', 'MC'],
    ['Matheus Pereira', 'MEI', 80, 30, 10, 'Brasil', 'MO'],
    ['Felipe Morais', 'MEI', 72, 18, 38, 'Brasil', 'MO'],
    ['Luís Sinisterra', 'ATA', 77, 27, 17, 'Colômbia', 'PE'],
    ['Wesley', 'ATA', 74, 21, 20, 'Brasil', 'PE'],
    ['Kaique Kenji', 'ATA', 71, 20, 70, 'Brasil', 'PE'],
    ['Wanderson', 'ATA', 74, 32, 94, 'Brasil', 'PE'],
    ['Rodriguinho', 'ATA', 71, 23, 28, 'Brasil', 'PE'],
    ['Keny Arroyo', 'ATA', 77, 20, 99, 'Equador', 'PD'],
    ['Gabriel Pec', 'ATA', 76, 25, 77, 'Brasil', 'PD'],
    ['Marquinhos', 'ATA', 73, 23, 11, 'Brasil', 'PD'],
    ['João Costa', 'ATA', 71, 21, 67, 'Portugal', 'PD'],
    ['Kaio Jorge', 'ATA', 80, 24, 19, 'Brasil', 'CA'],
    ['Luciano Rodríguez', 'ATA', 76, 23, 97, 'Uruguai', 'CA'],
    ['Gabriel Barbosa', 'ATA', 76, 30, 9, 'Brasil', 'CA'],
    ['Néiser Villarreal', 'ATA', 72, 21, 22, 'Colômbia', 'CA'],
    ['Chico da Costa', 'ATA', 71, 31, 30, 'Brasil', 'CA'],
  ],

  // === ATLÉTICO MINEIRO (38) — Técnico: Eduardo Domínguez ===
  cam: [
    ['Gabriel Delfim', 'GOL', 73, 24, 1, 'Brasil', 'GOL'],
    ['Everson', 'GOL', 75, 36, 22, 'Brasil', 'GOL'],
    ['Pedro Cobra', 'GOL', 66, 20, 46, 'Brasil', 'GOL'],
    ['Roberto', 'GOL', 65, 21, 31, 'Brasil', 'GOL'],
    ['Vitão', 'ZAG', 74, 18, 40, 'Brasil', 'ZAG'],
    ['Ruan', 'ZAG', 74, 27, 4, 'Brasil', 'ZAG'],
    ['Lyanco', 'ZAG', 74, 29, 13, 'Brasil', 'ZAG'],
    ['Leo Duarte', 'ZAG', 74, 30, 3, 'Brasil', 'ZAG'],
    ['Vitor Hugo', 'ZAG', 71, 35, 14, 'Brasil', 'ZAG'],
    ['Renan Lodi', 'LAT', 76, 28, 6, 'Brasil', 'LE'],
    ['Kauã Pascini', 'LAT', 70, 18, 36, 'Brasil', 'LE'],
    ['Maykon Jesus', 'LAT', 70, 21, 25, 'Brasil', 'LE'],
    ['Gabriel Menino', 'LAT', 75, 26, 24, 'Brasil', 'LD'],
    ['Natanael', 'LAT', 73, 24, 2, 'Brasil', 'LD'],
    ['Angelo Preciado', 'LAT', 74, 28, 23, 'Equador', 'LD'],
    ['Vitor Gabriel', 'LAT', 65, 20, 33, 'Brasil', 'LD'],
    ['Alexandre', 'VOL', 73, 23, 5, 'Brasil', 'VOL'],
    ['Kevin Castaño', 'VOL', 74, 26, 15, 'Colômbia', 'VOL'],
    ['Fausto Vera', 'VOL', 74, 26, 18, 'Argentina', 'VOL'],
    ['Victor Hugo', 'MEI', 75, 22, 30, 'Brasil', 'MC'],
    ['Alan Franco', 'MEI', 74, 28, 21, 'Equador', 'MC'],
    ['Fred', 'MEI', 75, 33, 7, 'Brasil', 'MC'],
    ['Mamady Cissé', 'MEI', 70, 19, 39, 'Guiné', 'MC'],
    ['Maycon', 'MEI', 73, 29, 8, 'Brasil', 'MC'],
    ['Índio', 'MEI', 65, 18, 38, 'Brasil', 'MC'],
    ['Reinier', 'MEI', 73, 24, 19, 'Brasil', 'MO'],
    ['Gustavo Scarpa', 'MEI', 75, 32, 10, 'Brasil', 'MO'],
    ['Igor Gomes', 'MEI', 73, 27, 17, 'Brasil', 'MO'],
    ['Tomás Cuello', 'ATA', 76, 26, 28, 'Argentina', 'PE'],
    ['Dudu', 'ATA', 72, 34, 92, 'Brasil', 'PE'],
    ['Bernard', 'ATA', 72, 34, 11, 'Brasil', 'PE'],
    ['Caio Maia', 'ATA', 66, 21, 35, 'Brasil', 'PE'],
    ['Alan Minda', 'ATA', 74, 23, 27, 'Equador', 'PD'],
    ['Júnior Santos', 'ATA', 74, 32, 20, 'Brasil', 'PD'],
    ['Mateo Cassierra', 'ATA', 75, 29, 9, 'Colômbia', 'CA'],
    ['João Marcelo', 'ATA', 69, 21, 37, 'Brasil', 'CA'],
    ['Cauã Soares', 'ATA', 68, 18, 29, 'Brasil', 'CA'],
    ['Cadu', 'ATA', 69, 22, 42, 'Brasil', 'CA'],
  ],

  // === AMÉRICA MINEIRO (27) — Técnico: Moacir Júnior ===
  ame: [
    ['Marcão', 'GOL', 62, 34, 1, 'Brasil', 'GOL'],
    ['Italo Brito', 'GOL', 58, 20, 52, 'Brasil', 'GOL'],
    ['Luca Sosa', 'ZAG', 66, 32, 3, 'Argentina', 'ZAG'],
    ['Rafa Barcelos', 'ZAG', 64, 22, 4, 'Brasil', 'ZAG'],
    ['Manoel', 'ZAG', 62, 36, 26, 'Brasil', 'ZAG'],
    ['Emerson', 'ZAG', 62, 31, 2, 'Brasil', 'ZAG'],
    ['Bruno Bispo', 'ZAG', 61, 30, 14, 'Brasil', 'ZAG'],
    ['Carlão', 'ZAG', 61, 26, 15, 'Brasil', 'ZAG'],
    ['Zulu', 'ZAG', 60, 28, 17, 'Brasil', 'ZAG'],
    ['Tallyson', 'ZAG', 57, 20, 44, 'Brasil', 'ZAG'],
    ['Tobias Ostchega', 'LAT', 64, 28, 25, 'Argentina', 'LE'],
    ['Vitor Ricardo', 'LAT', 61, 26, 12, 'Brasil', 'LD'],
    ['Samuel Alves', 'LAT', 59, 22, 18, 'Brasil', 'LD'],
    ['Fábio', 'LAT', 60, 25, 31, 'Brasil', 'LD'],
    ['Heitor', 'LAT', 59, 22, 13, 'Brasil', 'LD'],
    ['Val Soares', 'VOL', 64, 29, 97, 'Brasil', 'VOL'],
    ['Alê', 'VOL', 62, 36, 16, 'Brasil', 'VOL'],
    ['Pedro Favela', 'VOL', 60, 27, 20, 'Brasil', 'VOL'],
    ['Felipe Amaral', 'MEI', 65, 23, 8, 'Brasil', 'MC'],
    ['Otávio Gonçalves', 'MEI', 60, 20, 55, 'Brasil', 'MC'],
    ['Gabriel Domingos', 'MEI', 60, 25, 6, 'Brasil', 'MC'],
    ['Pablo', 'MEI', 63, 23, 10, 'Brasil', 'MO'],
    ['Fernando Elisari', 'MEI', 63, 35, 5, 'Argentina', 'MO'],
    ['Yann Rolim', 'MEI', 61, 31, 21, 'Brasil', 'MO'],
    ['Lucca', 'ATA', 62, 36, 11, 'Brasil', 'PE'],
    ['Dentinho', 'ATA', 61, 29, 7, 'Brasil', 'PE'],
    ['Marcelo Maçola', 'ATA', 60, 24, 99, 'Brasil', 'CA'],
  ],

  // === TOMBENSE FC (23) — Técnico: Diego Souza ===
  tom: [
    ['Davi Schneider', 'GOL', 58, 24, 1, 'Brasil', 'GOL'],
    ['Jorge Pazetti', 'GOL', 58, 25, 12, 'Brasil', 'GOL'],
    ['Pedro Duarte', 'GOL', 55, 21, 22, 'Brasil', 'GOL'],
    ['Pedro Gaviolle', 'ZAG', 53, 19, 13, 'Brasil', 'ZAG'],
    ['Wesley', 'ZAG', 59, 26, 3, 'Brasil', 'ZAG'],
    ['Diego Leandro', 'ZAG', 58, 24, 4, 'Brasil', 'ZAG'],
    ['Thiaguinho', 'LAT', 57, 23, 6, 'Brasil', 'LE'],
    ['Júlio Henrique', 'LAT', 58, 24, 2, 'Brasil', 'LD'],
    ['Dyego', 'VOL', 57, 23, 5, 'Brasil', 'VOL'],
    ['Wanderson Barros', 'VOL', 56, 22, 8, 'Brasil', 'VOL'],
    ['João Vitor', 'VOL', 57, 23, 14, 'Brasil', 'VOL'],
    ['Matheus Frizzo', 'MEI', 64, 28, 10, 'Brasil', 'MO'],
    ['Pedro Oliveira', 'MEI', 61, 28, 15, 'Brasil', 'MO'],
    ['Jefferson Renan', 'MEI', 60, 33, 16, 'Brasil', 'MO'],
    ['David Braw', 'MEI', 57, 23, 17, 'Brasil', 'MO'],
    ['Peterson', 'MEI', 55, 20, 18, 'Brasil', 'MO'],
    ['Vitinho', 'MEI', 58, 25, 19, 'Brasil', 'MO'],
    ['Juan Rocha', 'ATA', 58, 22, 11, 'Brasil', 'PE'],
    ['Marcelinho', 'ATA', 59, 27, 20, 'Brasil', 'PE'],
    ['Felipinho', 'ATA', 57, 24, 21, 'Brasil', 'PE'],
    ['Keliton', 'ATA', 59, 26, 7, 'Brasil', 'PD'],
    ['Júlio César', 'ATA', 58, 25, 23, 'Brasil', 'CA'],
    ['Luiz Felipe', 'ATA', 56, 22, 9, 'Brasil', 'CA'],
  ],

  // === NORTH EC (31) — Técnico: Míchel Salgado ===
  mg_nor: [
    ['Andrey Ventura', 'GOL', 60, 33, 1, 'Brasil', 'GOL'],
    ['Rafael Pin', 'GOL', 60, 34, 12, 'Brasil', 'GOL'],
    ['Yago Oliveira', 'GOL', 58, 26, 22, 'Brasil', 'GOL'],
    ['Matheus Belém', 'ZAG', 62, 23, 3, 'Brasil', 'ZAG'],
    ['Ian', 'ZAG', 60, 28, 4, 'Brasil', 'ZAG'],
    ['Jamerson', 'ZAG', 59, 32, 13, 'Brasil', 'ZAG'],
    ['Renato Vischi', 'ZAG', 59, 28, 14, 'Brasil', 'ZAG'],
    ['Lucas Costa', 'ZAG', 59, 31, 15, 'Brasil', 'ZAG'],
    ['Zanella', 'ZAG', 55, 22, 16, 'Brasil', 'ZAG'],
    ['Leonan', 'LAT', 59, 31, 6, 'Brasil', 'LE'],
    ['Ailton Santos', 'LAT', 59, 29, 17, 'Brasil', 'LE'],
    ['Sávio', 'LAT', 57, 25, 18, 'Brasil', 'LE'],
    ['Lucas Mota', 'LAT', 59, 31, 2, 'Brasil', 'LD'],
    ['Wellisson', 'LAT', 58, 27, 19, 'Brasil', 'LD'],
    ['Patrick Santos', 'VOL', 59, 33, 5, 'Brasil', 'VOL'],
    ['Gustavo Crecci', 'VOL', 59, 31, 8, 'Brasil', 'VOL'],
    ['Evanderson', 'VOL', 58, 28, 20, 'Brasil', 'VOL'],
    ['Fiel', 'MEI', 58, 37, 21, 'Brasil', 'MC'],
    ['Nelsinho', 'MEI', 59, 32, 23, 'Brasil', 'MC'],
    ['Ferreira', 'MEI', 59, 40, 24, 'Brasil', 'MO'],
    ['PK', 'MEI', 60, 28, 10, 'Brasil', 'MO'],
    ['Luciano Naninho', 'MEI', 60, 34, 25, 'Brasil', 'MO'],
    ['Chay', 'MEI', 60, 36, 26, 'Brasil', 'MO'],
    ['Luis Olmedo', 'ATA', 61, 26, 11, 'Paraguai', 'PE'],
    ['Romarinho', 'ATA', 62, 32, 7, 'Brasil', 'PD'],
    ['Adílio Santos', 'ATA', 61, 33, 27, 'Brasil', 'PD'],
    ['Gustavo Ermel', 'ATA', 59, 31, 28, 'Brasil', 'PD'],
    ['Josiel', 'ATA', 58, 27, 29, 'Brasil', 'PD'],
    ['Gabriel Rossetto', 'ATA', 58, 26, 30, 'Brasil', 'PD'],
    ['Ronaldo', 'ATA', 60, 35, 9, 'Brasil', 'CA'],
    ['Adriel Martínez', 'ATA', 55, 21, 31, 'Argentina', 'CA'],
  ],

  // === UBERLÂNDIA EC (39) — Técnico: Danilo ===
  ube: [
    ['Georgemy', 'GOL', 61, 31, 12, 'Brasil', 'GOL'],
    ['Jefferson Luís', 'GOL', 60, 32, 1, 'Brasil', 'GOL'],
    ['Bartô', 'GOL', 55, 21, 22, 'Brasil', 'GOL'],
    ['Thiago Lenza', 'GOL', 55, 21, 23, 'Brasil', 'GOL'],
    ['Aranha', 'GOL', 56, 22, 24, 'Brasil', 'GOL'],
    ['Júlio César', 'ZAG', 55, 21, 25, 'Brasil', 'ZAG'],
    ['Abner Rojas', 'ZAG', 54, 20, 26, 'Colômbia', 'ZAG'],
    ['Luiz Otávio', 'ZAG', 61, 38, 3, 'Brasil', 'ZAG'],
    ['Marcelo Augusto', 'ZAG', 60, 33, 13, 'Brasil', 'ZAG'],
    ['Italo Kauan', 'ZAG', 54, 20, 27, 'Brasil', 'ZAG'],
    ['Max Miller', 'ZAG', 59, 28, 4, 'Brasil', 'ZAG'],
    ['Nathan', 'LAT', 59, 28, 6, 'Brasil', 'LE'],
    ['Luís Felipe', 'LAT', 57, 24, 28, 'Brasil', 'LE'],
    ['Douglas Pelé', 'LAT', 62, 27, 2, 'Brasil', 'LD'],
    ['Guilherme Carneiro', 'LAT', 58, 26, 29, 'Brasil', 'LD'],
    ['Fernandinho', 'LAT', 56, 22, 30, 'Brasil', 'LD'],
    ['Diego Fumaça', 'VOL', 60, 32, 5, 'Brasil', 'VOL'],
    ['Rafinha', 'VOL', 59, 30, 14, 'Brasil', 'VOL'],
    ['Kayllan', 'VOL', 57, 25, 16, 'Brasil', 'VOL'],
    ['Vinício', 'MEI', 53, 19, 31, 'Brasil', 'MC'],
    ['Lucas Couto', 'MEI', 53, 19, 32, 'Brasil', 'MC'],
    ['Longato', 'VOL', 55, 21, 15, 'Brasil', 'VOL'],
    ['Gustavinho', 'MEI', 63, 25, 10, 'Brasil', 'MO'],
    ['Rafael Conceição', 'MEI', 56, 22, 8, 'Brasil', 'MO'],
    ['Tomas Bastos', 'MEI', 60, 34, 20, 'Brasil', 'MO'],
    ['Jhonatan Lima', 'MEI', 55, 21, 33, 'Brasil', 'MO'],
    ['Sérgio Silva', 'MEI', 56, 23, 34, 'Brasil', 'MO'],
    ['Netinho', 'MEI', 54, 20, 35, 'Brasil', 'MO'],
    ['Marcos Calazans', 'ATA', 60, 30, 17, 'Brasil', 'PE'],
    ['Igor Bolt', 'ATA', 59, 26, 7, 'Brasil', 'PD'],
    ['Leo Reis', 'ATA', 58, 25, 11, 'Brasil', 'PD'],
    ['Alason Carioca', 'ATA', 59, 27, 18, 'Brasil', 'CA'],
    ['Brayan Diaz', 'ATA', 56, 21, 19, 'Colômbia', 'CA'],
    ['Kayke Moreno', 'ATA', 61, 38, 9, 'Brasil', 'CA'],
    ['Pablo Thomas', 'ATA', 59, 27, 36, 'Brasil', 'CA'],
    ['Da Silva', 'ATA', 59, 27, 37, 'Brasil', 'CA'],
    ['Patrick', 'ATA', 58, 26, 38, 'Brasil', 'CA'],
    ['Ítalo', 'ATA', 53, 18, 39, 'Brasil', 'CA'],
    ['Arthur Silva', 'ATA', 54, 20, 40, 'Brasil', 'CA'],
  ],

  // === VILLA NOVA AC (24) — Técnico: Alex Nascif ===
  vnm: [
    ['Pegorari', 'GOL', 57, 35, 1, 'Brasil', 'GOL'],
    ['Vinícius', 'GOL', 52, 23, 12, 'Brasil', 'GOL'],
    ['Pavani', 'ZAG', 55, 29, 3, 'Brasil', 'ZAG'],
    ['Flávio Nunes', 'ZAG', 54, 27, 4, 'Brasil', 'ZAG'],
    ['Jean', 'ZAG', 53, 25, 13, 'Brasil', 'ZAG'],
    ['Leo Cruz', 'ZAG', 54, 28, 14, 'Brasil', 'ZAG'],
    ['Cesinha', 'LAT', 54, 28, 6, 'Brasil', 'LE'],
    ['Fellipe Teixeira', 'LAT', 51, 22, 15, 'Brasil', 'LE'],
    ['Leandro Silva', 'LAT', 56, 38, 2, 'Brasil', 'LD'],
    ['Gedeilson', 'LAT', 55, 34, 16, 'Brasil', 'LD'],
    ['Bonilha', 'VOL', 55, 30, 5, 'Brasil', 'VOL'],
    ['Ítalo Isaac', 'VOL', 51, 22, 17, 'Brasil', 'VOL'],
    ['Emerson Silva', 'VOL', 52, 24, 18, 'Brasil', 'VOL'],
    ['Pedro Rodrigues', 'MEI', 54, 27, 8, 'Brasil', 'MC'],
    ['Luiz Felipe', 'MEI', 53, 26, 19, 'Brasil', 'MC'],
    ['Diego Jardel', 'MEI', 56, 37, 10, 'Brasil', 'MO'],
    ['Jhemerson', 'MEI', 55, 29, 20, 'Brasil', 'MO'],
    ['Michel', 'MEI', 54, 27, 21, 'Brasil', 'MO'],
    ['Bruninho', 'MEI', 54, 29, 23, 'Brasil', 'MO'],
    ['Laércio', 'ATA', 55, 28, 7, 'Brasil', 'PD'],
    ['Adelilson', 'ATA', 58, 32, 9, 'Brasil', 'CA'],
    ['Uelber', 'ATA', 54, 28, 11, 'Brasil', 'CA'],
    ['Raglan', 'ATA', 49, 19, 24, 'Brasil', 'CA'],
    ['David Henrique', 'ATA', 50, 20, 25, 'Brasil', 'CA'],
  ],

  // === POUSO ALEGRE FC (38) — Técnico: Rafael Ferro ===
  pou: [
    ['Anderson', 'GOL', 59, 32, 1, 'Brasil', 'GOL'],
    ['Lucas Rezende', 'GOL', 54, 21, 23, 'Brasil', 'GOL'],
    ['Nathan', 'GOL', 55, 22, 12, 'Brasil', 'GOL'],
    ['Felipe', 'GOL', 55, 22, 30, 'Brasil', 'GOL'],
    ['Eduardo Moura', 'ZAG', 59, 33, 4, 'Brasil', 'ZAG'],
    ['Lucas Peres', 'ZAG', 57, 24, 13, 'Brasil', 'ZAG'],
    ['Lailton', 'ZAG', 57, 25, 14, 'Brasil', 'ZAG'],
    ['Victão', 'ZAG', 56, 22, 3, 'Brasil', 'ZAG'],
    ['Guilherme Buscarioli', 'ZAG', 53, 20, 25, 'Brasil', 'ZAG'],
    ['Diego Porfírio', 'LAT', 62, 27, 6, 'Brasil', 'LE'],
    ['Mateus Müller', 'LAT', 59, 31, 15, 'Brasil', 'LE'],
    ['Enzo', 'LAT', 56, 24, 16, 'Brasil', 'LE'],
    ['Ryan', 'LAT', 56, 23, 2, 'Brasil', 'LD'],
    ['Rafael Vaz', 'LAT', 53, 20, 17, 'Brasil', 'LD'],
    ['Dener', 'VOL', 59, 31, 5, 'Brasil', 'VOL'],
    ['Albert', 'VOL', 58, 30, 8, 'Brasil', 'VOL'],
    ['Ramires', 'VOL', 58, 27, 18, 'Brasil', 'VOL'],
    ['Robson Alemão', 'VOL', 59, 32, 19, 'Brasil', 'VOL'],
    ['Thomas Agustín', 'VOL', 55, 22, 21, 'Argentina', 'VOL'],
    ['Ítalo Henrique', 'MEI', 58, 28, 20, 'Brasil', 'MC'],
    ['Ruan', 'MEI', 58, 27, 24, 'Brasil', 'MC'],
    ['David Kauã', 'MEI', 54, 21, 26, 'Brasil', 'MC'],
    ['Ryuta Takahashi', 'MEI', 56, 22, 28, 'Japão', 'MD'],
    ['André Anderson', 'MEI', 59, 27, 10, 'Itália', 'MO'],
    ['Bruno Oliveira', 'MEI', 59, 28, 31, 'Brasil', 'MO'],
    ['Romário', 'MEI', 56, 24, 32, 'Brasil', 'MO'],
    ['Fernando Neto', 'MEI', 56, 23, 33, 'Brasil', 'MO'],
    ['Pedro Arthur', 'MEI', 56, 23, 29, 'Brasil', 'MO'],
    ['Carlos Bajé', 'MEI', 57, 25, 34, 'Brasil', 'MO'],
    ['Biel', 'MEI', 53, 18, 22, 'Brasil', 'MO'],
    ['Fernandinho', 'ATA', 56, 23, 11, 'Brasil', 'PE'],
    ['Jhonatan Kauan', 'ATA', 55, 22, 27, 'Brasil', 'PD'],
    ['Vinicius Charopem', 'ATA', 58, 28, 7, 'Brasil', 'PD'],
    ['Ryan Galdino', 'ATA', 53, 20, 35, 'Brasil', 'PD'],
    ['Ricardo Bueno', 'ATA', 60, 39, 9, 'Brasil', 'CA'],
    ['Adiel', 'ATA', 57, 25, 36, 'Brasil', 'CA'],
    ['Ryan Daniel', 'ATA', 54, 21, 37, 'Brasil', 'CA'],
    ['João Gabriel', 'ATA', 53, 18, 38, 'Brasil', 'CA'],
  ],

  // === MINAS DO SUL EC / ex-Itabirito FC (36) — Técnico: Ângelo Luiz ===
  itb: [
    ['Thiago Braga', 'GOL', 57, 42, 1, 'Brasil', 'GOL'],
    ['William Menezes', 'GOL', 56, 37, 12, 'Brasil', 'GOL'],
    ['Gabriel Parra', 'GOL', 53, 23, 22, 'Brasil', 'GOL'],
    ['Mateus Renato', 'GOL', 49, 18, 23, 'Brasil', 'GOL'],
    ['Vanderley', 'ZAG', 54, 26, 3, 'Brasil', 'ZAG'],
    ['Rayne', 'ZAG', 55, 29, 4, 'Brasil', 'ZAG'],
    ['Arlan', 'ZAG', 55, 30, 13, 'Brasil', 'ZAG'],
    ['Wallace', 'ZAG', 52, 22, 14, 'Brasil', 'ZAG'],
    ['Hulk', 'LAT', 54, 27, 6, 'Brasil', 'LE'],
    ['Matheus Nunes', 'LAT', 54, 26, 15, 'Brasil', 'LE'],
    ['Pyetro Emanuel', 'LAT', 51, 20, 17, 'Brasil', 'LE'],
    ['Mateus Coruja', 'LAT', 54, 26, 18, 'Brasil', 'LE'],
    ['Diego Tavares', 'LAT', 58, 35, 2, 'Brasil', 'LD'],
    ['Patrício', 'LAT', 56, 37, 19, 'Brasil', 'LD'],
    ['Breno Santos', 'LAT', 55, 30, 20, 'Brasil', 'LD'],
    ['Marlon Mykaion', 'LAT', 54, 26, 21, 'Brasil', 'LD'],
    ['Lorran', 'VOL', 55, 30, 5, 'Brasil', 'VOL'],
    ['Mago', 'VOL', 55, 29, 8, 'Brasil', 'VOL'],
    ['Ferreirinha', 'VOL', 53, 24, 24, 'Brasil', 'VOL'],
    ['Yuri Marques', 'VOL', 52, 22, 26, 'Brasil', 'VOL'],
    ['Mateus', 'MEI', 51, 21, 16, 'Brasil', 'MC'],
    ['Pedro Urso', 'VOL', 52, 22, 25, 'Brasil', 'VOL'],
    ['Jefferson Lima', 'MEI', 55, 29, 27, 'Brasil', 'MC'],
    ['Guilherme Borges', 'MEI', 54, 27, 28, 'Brasil', 'MC'],
    ['Cássio Gabriel', 'MEI', 56, 34, 10, 'Brasil', 'MO'],
    ['Geovane', 'MEI', 55, 28, 29, 'Brasil', 'MO'],
    ['Wilcker', 'MEI', 50, 20, 30, 'Brasil', 'MO'],
    ['Otávio', 'MEI', 54, 27, 31, 'Brasil', 'MO'],
    ['Leilson', 'ATA', 56, 34, 11, 'Brasil', 'PE'],
    ['Ilha', 'ATA', 51, 21, 32, 'Brasil', 'PE'],
    ['Gustavinho', 'ATA', 56, 33, 7, 'Brasil', 'PD'],
    ['Matheus Rodrigues', 'ATA', 55, 30, 9, 'Brasil', 'CA'],
    ['Fabinho Polhão', 'ATA', 55, 31, 33, 'Brasil', 'CA'],
    ['Arthur', 'ATA', 52, 22, 34, 'Brasil', 'CA'],
    ['Diego', 'ATA', 50, 20, 35, 'Brasil', 'CA'],
    ['Guilherme', 'ATA', 49, 19, 36, 'Brasil', 'CA'],
  ],

  // === BETIM FUTEBOL (21) — Técnico: Marcos Valadares ===
  bet: [
    ['Denivys', 'GOL', 59, 25, 1, 'Brasil', 'GOL'],
    ['Enzo Gabriel', 'GOL', 54, 19, 12, 'Brasil', 'GOL'],
    ['Igor Augusto', 'ZAG', 56, 22, 13, 'Brasil', 'ZAG'],
    ['Alan Santos', 'ZAG', 60, 35, 3, 'Brasil', 'ZAG'],
    ['Naldo', 'ZAG', 60, 36, 4, 'Brasil', 'ZAG'],
    ['Dani Alves', 'ZAG', 57, 24, 14, 'Brasil', 'ZAG'],
    ['Gabriel Marques', 'ZAG', 59, 29, 15, 'Brasil', 'ZAG'],
    ['João Vitor', 'ZAG', 55, 21, 16, 'Brasil', 'ZAG'],
    ['Matheus Mascarenhas', 'LAT', 59, 28, 17, 'Brasil', 'LE'],
    ['Cauã Marangoni', 'LAT', 56, 22, 18, 'Brasil', 'LE'],
    ['Isaac Bryan', 'LAT', 58, 29, 19, 'Brasil', 'LE'],
    ['Pedro Henrique', 'LAT', 57, 23, 6, 'Brasil', 'LE'],
    ['Patrick', 'LAT', 60, 35, 2, 'Brasil', 'LD'],
    ['Danilo', 'LAT', 57, 23, 20, 'Brasil', 'LD'],
    ['Miticov', 'VOL', 57, 24, 5, 'Brasil', 'VOL'],
    ['Vitinho', 'MEI', 57, 24, 8, 'Brasil', 'MC'],
    ['Juan Macías', 'MEI', 56, 21, 21, 'Equador', 'MC'],
    ['Bruno Menezes', 'MEI', 58, 24, 10, 'Brasil', 'MO'],
    ['Robinho', 'ATA', 55, 21, 7, 'Brasil', 'PD'],
    ['Paulo Henrique', 'ATA', 60, 33, 9, 'Brasil', 'CA'],
    ['Victor Michell', 'ATA', 57, 23, 11, 'Brasil', 'CA'],
  ],

  // === DEMOCRATA FC / SETE LAGOAS (46) — Técnico: João Batista ===
  mg_dsl: [
    ['Douglas Baldini', 'GOL', 57, 31, 1, 'Brasil', 'GOL'],
    ['Alexandre Joabe', 'GOL', 55, 25, 12, 'Brasil', 'GOL'],
    ['Leandro', 'GOL', 57, 38, 22, 'Brasil', 'GOL'],
    ['Alex', 'GOL', 56, 28, 23, 'Brasil', 'GOL'],
    ['Arthur', 'GOL', 56, 27, 24, 'Brasil', 'GOL'],
    ['João Pedro', 'GOL', 53, 22, 25, 'Brasil', 'GOL'],
    ['Felipe Soares', 'ZAG', 56, 27, 3, 'Brasil', 'ZAG'],
    ['Henrique', 'ZAG', 55, 25, 13, 'Brasil', 'ZAG'],
    ['Arthur Pierino', 'ZAG', 55, 26, 4, 'Brasil', 'ZAG'],
    ['Weverton', 'ZAG', 57, 36, 14, 'Brasil', 'ZAG'],
    ['Rodrigo', 'ZAG', 55, 26, 15, 'Brasil', 'ZAG'],
    ['João Bruno', 'ZAG', 56, 30, 16, 'Brasil', 'ZAG'],
    ['Marcos', 'ZAG', 54, 23, 17, 'Brasil', 'ZAG'],
    ['Henrique', 'ZAG', 55, 26, 18, 'Brasil', 'ZAG'],
    ['Vinícius Silva', 'LAT', 57, 34, 6, 'Brasil', 'LE'],
    ['Pedro Rosa', 'LAT', 57, 36, 19, 'Brasil', 'LE'],
    ['João Villela', 'LAT', 53, 22, 20, 'Brasil', 'LE'],
    ['Ben-Hur', 'LAT', 57, 30, 2, 'Brasil', 'LD'],
    ['Thainler', 'LAT', 56, 30, 21, 'Brasil', 'LD'],
    ['Claudinei', 'VOL', 57, 38, 5, 'Brasil', 'VOL'],
    ['Alemão', 'VOL', 57, 38, 8, 'Brasil', 'VOL'],
    ['Magno', 'VOL', 57, 33, 26, 'Brasil', 'VOL'],
    ['Fernandinho', 'VOL', 57, 34, 27, 'Brasil', 'VOL'],
    ['Emersonn Bastos', 'VOL', 56, 32, 28, 'Brasil', 'VOL'],
    ['Marcelinho', 'VOL', 56, 31, 29, 'Brasil', 'VOL'],
    ['Gabriel Cunha', 'MEI', 53, 21, 30, 'Brasil', 'MC'],
    ['Hitalo', 'VOL', 54, 24, 31, 'Brasil', 'VOL'],
    ['Cauã Passos', 'MEI', 51, 20, 32, 'Brasil', 'MC'],
    ['Lucas Rafael', 'MEI', 52, 21, 33, 'Brasil', 'MC'],
    ['Roldan', 'MEI', 56, 30, 34, 'Brasil', 'MC'],
    ['Riquelmo', 'MEI', 55, 24, 10, 'Brasil', 'MO'],
    ['Gustavo Aguiar', 'MEI', 55, 26, 35, 'Brasil', 'MO'],
    ['Mendes', 'MEI', 56, 31, 36, 'Brasil', 'MO'],
    ['Matheus Sousa', 'MEI', 56, 30, 37, 'Brasil', 'MO'],
    ['Wellington', 'MEI', 56, 31, 38, 'Brasil', 'MO'],
    ['Teo Henrique', 'MEI', 55, 24, 39, 'Brasil', 'MO'],
    ['Ygor Vinicius', 'ATA', 56, 34, 11, 'Brasil', 'PE'],
    ['Leo Santos', 'ATA', 56, 30, 40, 'Brasil', 'PE'],
    ['Robinho', 'ATA', 56, 27, 41, 'Brasil', 'PE'],
    ['Iago Martins', 'ATA', 56, 32, 42, 'Brasil', 'PE'],
    ['Hiwry', 'ATA', 56, 30, 7, 'Brasil', 'PD'],
    ['Fabrício', 'ATA', 58, 36, 9, 'Brasil', 'CA'],
    ['Rubens', 'ATA', 57, 32, 43, 'Brasil', 'CA'],
    ['Thomasel', 'ATA', 55, 24, 44, 'Brasil', 'CA'],
    ['Matheus Alex', 'ATA', 54, 23, 45, 'Brasil', 'CA'],
    ['Pedro Henrique', 'ATA', 53, 22, 46, 'Brasil', 'CA'],
  ],

  // === URT MG (30) — Técnico: Cícero Júnior ===
  urt: [
    ['Gabriel Pezão', 'GOL', 58, 24, 1, 'Brasil', 'GOL'],
    ['Ariel', 'GOL', 59, 29, 12, 'Brasil', 'GOL'],
    ['Victor Sallinas', 'ZAG', 60, 34, 3, 'Brasil', 'ZAG'],
    ['Glauco', 'ZAG', 60, 33, 4, 'Brasil', 'ZAG'],
    ['Leo Santos', 'ZAG', 59, 28, 13, 'Brasil', 'ZAG'],
    ['Caio Dias', 'ZAG', 56, 23, 14, 'Brasil', 'ZAG'],
    ['Antônio Júnior', 'ZAG', 57, 25, 15, 'Brasil', 'ZAG'],
    ['Felipe Garcia', 'ZAG', 55, 22, 16, 'Brasil', 'ZAG'],
    ['Chico Bala', 'LAT', 59, 33, 6, 'Brasil', 'LE'],
    ['Vitor Gottems', 'LAT', 57, 24, 17, 'Brasil', 'LE'],
    ['João Victor', 'LAT', 59, 28, 18, 'Brasil', 'LE'],
    ['Marco Antônio', 'LAT', 57, 25, 19, 'Brasil', 'LE'],
    ['Gabriel Augusto', 'LAT', 55, 22, 20, 'Brasil', 'LE'],
    ['Iury', 'LAT', 59, 28, 2, 'Brasil', 'LD'],
    ['Arlen', 'LAT', 59, 30, 21, 'Brasil', 'LD'],
    ['Diogo Marzagão', 'VOL', 60, 39, 5, 'Brasil', 'VOL'],
    ['Clayton', 'VOL', 59, 27, 8, 'Brasil', 'VOL'],
    ['Sandro Rios', 'VOL', 58, 27, 22, 'Brasil', 'VOL'],
    ['Pedrinho', 'VOL', 59, 30, 23, 'Brasil', 'VOL'],
    ['Gabriel Dutra', 'MEI', 53, 18, 24, 'Brasil', 'MC'],
    ['Pablo', 'MEI', 58, 27, 25, 'Brasil', 'MC'],
    ['Igor Vieira', 'MEI', 59, 30, 26, 'Brasil', 'MD'],
    ['Alisson Taddei', 'MEI', 59, 29, 10, 'Brasil', 'MO'],
    ['Sandrinho', 'ATA', 58, 25, 11, 'Brasil', 'PE'],
    ['Cesinha', 'ATA', 59, 29, 27, 'Brasil', 'PE'],
    ['Orlando Júnior', 'ATA', 59, 28, 7, 'Brasil', 'PD'],
    ['Paulo Marcelo', 'ATA', 60, 31, 9, 'Brasil', 'CA'],
    ['Natã', 'ATA', 56, 22, 28, 'Brasil', 'CA'],
    ['Ditinho', 'ATA', 52, 54, 99, 'Brasil', 'CA'],
    ['Wellington Breno', 'ATA', 54, 20, 29, 'Brasil', 'CA'],
  ],
};

export interface MineiroRosterBuilderDeps {
  createPlayer: (
    id: string,
    name: string,
    role: DetailedRole,
    overall: number,
    age: number,
    squadNumber: number,
    isInjured: boolean,
    isReserve: boolean,
    notes: string,
    clubCountry: string,
    nationality: string,
    clubContext: {
      id: string;
      division: Division;
      reputation: number;
      country: string;
      europeanLeagueId?: Club['europeanLeagueId'];
      southAmericanLeagueId?: Club['southAmericanLeagueId'];
      worldLeagueId?: Club['worldLeagueId'];
    }
  ) => Player;
  buildDefaultTactics: (squad: Player[]) => Partial<Club['tactics']>;
  normalizeBalancedLineup: (squad: Player[]) => Player[];
}

/**
 * Aplica os elencos, técnicos e rebranding de 2027 para os 12 clubes do Campeonato Mineiro.
 */
export function applyMineiro2027RostersAndManagers(
  clubs: Club[],
  deps: MineiroRosterBuilderDeps
): Club[] {
  return clubs.map((club) => {
    const tuples = MINEIRO_2027_ROSTERS[club.id];
    const managerName = MINEIRO_2027_MANAGERS[club.id];
    const rebrand = MINEIRO_2027_CLUB_REBRANDS[club.id];
    if (!tuples && !managerName && !rebrand) return club;

    const rebrandPatch: Partial<Club> = rebrand
      ? {
          ...(rebrand.name ? { name: rebrand.name } : {}),
          ...(rebrand.shortName ? { shortName: rebrand.shortName } : {}),
          ...(rebrand.initials ? { initials: rebrand.initials } : {}),
          ...(rebrand.stadiumName || rebrand.stadiumCapacity
            ? {
                stadium: {
                  ...club.stadium,
                  ...(rebrand.stadiumName ? { name: rebrand.stadiumName } : {}),
                  ...(rebrand.stadiumCapacity ? { capacity: rebrand.stadiumCapacity } : {}),
                },
              }
            : {}),
        }
      : {};

    if (!tuples) {
      return {
        ...club,
        ...rebrandPatch,
        managerName: managerName || club.managerName,
      };
    }

    const seenNums = new Set<number>();
    const rawPlayers = tuples.map(([name, role, ovr, age, rawNum, nat, pitchRoleCode], idx) => {
      let num = Math.max(1, Math.min(99, rawNum || idx + 1));
      while (seenNums.has(num)) {
        num = (num % 99) + 1;
      }
      seenNums.add(num);
      const p = deps.createPlayer(
        `${club.id}_mg27_${idx + 1}_${num}`,
        name,
        role,
        ovr,
        age,
        num,
        false,
        false,
        '',
        club.country || 'Brasil',
        nat || 'Brasil',
        {
          id: club.id,
          division: club.division,
          reputation: club.reputation,
          country: club.country || 'Brasil',
          europeanLeagueId: club.europeanLeagueId,
          southAmericanLeagueId: club.southAmericanLeagueId,
          worldLeagueId: club.worldLeagueId,
        }
      );
      if (pitchRoleCode) {
        p.pitchRoleCode = pitchRoleCode;
      }
      return p;
    });

    const squad = deps.normalizeBalancedLineup(rawPlayers);
    return {
      ...club,
      ...rebrandPatch,
      managerName: managerName || club.managerName,
      squad,
      tactics: {
        ...club.tactics,
        ...deps.buildDefaultTactics(squad),
        formation: club.tactics?.formation || '4-3-3',
      },
    };
  });
}
