import { Club, DetailedRole, Division, Player } from '../types/game';

export const GOIAS_2027_ROSTERS_VERSION = 1;

export type GoiasPlayerTuple = [
  name: string,
  role: DetailedRole,
  overall: number,
  age: number,
  shirtNumber: number,
  nationality: string,
  pitchRoleCode?: string
];

/**
 * Técnicos confirmados para a Primeira Divisão do Campeonato Goiano 2027.
 */
export const GOIAS_2027_MANAGERS: Record<string, string> = {
  vil: 'Guto Ferreira',
  goi: 'Roger Silva',
  acg: 'Ricardo Catalá',
  ana: 'Edson Silva',
  gtb: 'Wagner Lopes',
  abe: 'Gabardo Júnior',
  anp: 'Marcelo Chamusca',
  apa: 'José Cruz Morante',
  cra: 'Luiz Carlos Winck',
  jat: 'Gian Rodrigues',
  go_rve: 'Augusto Fassina',
  go_gne: 'Rodrigo Limiro',
};

/**
 * Elencos atualizados dos 12 clubes do Campeonato Goiano 2027
 * (a partir de GOIANO_cfbd4c3c.txt, com nomes traduzidos automaticamente corrigidos).
 */
export const GOIAS_2027_ROSTERS: Record<string, GoiasPlayerTuple[]> = {
  // === VILA NOVA FC (30) — Técnico: Guto Ferreira ===
  vil: [
    ['Gabriel Átila', 'GOL', 67, 23, 30, 'Brasil', 'GOL'],
    ['Helton Leite', 'GOL', 66, 36, 1, 'Brasil', 'GOL'],
    ['Dalberson', 'GOL', 63, 29, 29, 'Brasil', 'GOL'],
    ['Douglas Mendes', 'ZAG', 67, 22, 4, 'Brasil', 'ZAG'],
    ['César Martins', 'ZAG', 65, 34, 14, 'Brasil', 'ZAG'],
    ['Breno Bora', 'ZAG', 64, 24, 23, 'Brasil', 'ZAG'],
    ['Tiago Pagnussat', 'ZAG', 64, 36, 3, 'Brasil', 'ZAG'],
    ['Lucas Rodrigues', 'ZAG', 62, 24, 24, 'Brasil', 'ZAG'],
    ['Higor', 'LAT', 67, 22, 6, 'Brasil', 'LE'],
    ['William Formiga', 'LAT', 64, 31, 13, 'Brasil', 'LE'],
    ['Mailton', 'LAT', 72, 28, 2, 'Brasil', 'LD'],
    ['Elias', 'LAT', 66, 27, 12, 'Brasil', 'LD'],
    ['Eduardo', 'LAT', 62, 25, 22, 'Brasil', 'LD'],
    ['Dudu', 'VOL', 67, 25, 15, 'Brasil', 'VOL'],
    ['João Vieira', 'VOL', 67, 29, 5, 'Brasil', 'VOL'],
    ['William Maranhão', 'VOL', 66, 31, 8, 'Brasil', 'VOL'],
    ['Higor Meritão', 'VOL', 66, 32, 21, 'Brasil', 'VOL'],
    ['Lourenço', 'MEI', 70, 29, 16, 'Brasil', 'MC'],
    ['Gustavo Cabral', 'MEI', 63, 25, 18, 'Brasil', 'MO'],
    ['Marquinhos Gabriel', 'MEI', 64, 36, 10, 'Brasil', 'MO'],
    ['Janderson', 'ATA', 69, 27, 99, 'Brasil', 'PE'],
    ['Ryan', 'ATA', 67, 25, 11, 'Brasil', 'PE'],
    ['Fabinho', 'ATA', 67, 27, 27, 'Brasil', 'PD'],
    ['André Luís', 'ATA', 68, 29, 7, 'Brasil', 'PD'],
    ['Everton Galdino', 'ATA', 67, 29, 17, 'Brasil', 'PD'],
    ['André Luís', 'ATA', 66, 32, 19, 'Brasil', 'CA'],
    ['Gustavo Puskás', 'ATA', 64, 18, 9, 'Brasil', 'CA'],
    ['Lincoln', 'ATA', 65, 26, 20, 'Brasil', 'CA'],
    ['Dellatorre', 'ATA', 65, 34, 49, 'Brasil', 'CA'],
    ['Kaká', 'ATA', 61, 22, 25, 'Brasil', 'CA'],
  ],

  // === GOIÁS EC (21) — Técnico: Roger Silva ===
  goi: [
    ['Ezequiel', 'GOL', 63, 23, 12, 'Brasil', 'GOL'],
    ['Murillo Victorio', 'GOL', 60, 20, 32, 'Brasil', 'GOL'],
    ['Fábio Alemão', 'ZAG', 66, 30, 4, 'Brasil', 'ZAG'],
    ['Murilo Câmara', 'ZAG', 60, 20, 94, 'Brasil', 'ZAG'],
    ['Luiz Felipe', 'ZAG', 66, 33, 3, 'Brasil', 'ZAG'],
    ['Rodrigo Soares', 'LAT', 67, 34, 2, 'Brasil', 'LD'],
    ['Marcos Vinícius', 'LAT', 62, 25, 22, 'Brasil', 'LD'],
    ['Igor Cariús', 'LAT', 68, 33, 16, 'Brasil', 'LE'],
    ['Moraes Jr.', 'LAT', 66, 29, 20, 'Brasil', 'LE'],
    ['Danilo Cunha', 'LAT', 59, 19, 66, 'Brasil', 'LE'],
    ['Júlio Gouvea', 'LAT', 61, 21, 14, 'Brasil', 'LE'],
    ['Baldória', 'VOL', 61, 21, 55, 'Brasil', 'VOL'],
    ['Juninho', 'VOL', 65, 39, 8, 'Brasil', 'VOL'],
    ['Patrick de Paula', 'VOL', 69, 27, 5, 'Brasil', 'VOL'],
    ['Lucas Rodrigues', 'VOL', 70, 19, 35, 'Brasil', 'VOL'],
    ['Vitor Fonseca', 'VOL', 61, 21, 15, 'Brasil', 'VOL'],
    ['Jean Lucas', 'MEI', 64, 31, 10, 'Brasil', 'MO'],
    ['Pedrinho', 'ATA', 63, 22, 17, 'Brasil', 'PD'],
    ['Jean Carlos', 'ATA', 61, 21, 21, 'Brasil', 'PE'],
    ['Halerrandrio', 'ATA', 63, 20, 11, 'Brasil', 'PE'],
    ['Kadu Sousa', 'ATA', 64, 24, 40, 'Brasil', 'CA'],
  ],

  // === ATLÉTICO GOIANIENSE (21) — Técnico: Ricardo Catalá ===
  acg: [
    ['Paulo Vítor', 'GOL', 65, 38, 1, 'Brasil', 'GOL'],
    ['Vladimir', 'GOL', 63, 37, 12, 'Brasil', 'GOL'],
    ['Paulo Henrique', 'GOL', 62, 32, 22, 'Brasil', 'GOL'],
    ['Léo', 'GOL', 61, 24, 23, 'Brasil', 'GOL'],
    ['Adriano Martins', 'ZAG', 67, 29, 3, 'Brasil', 'ZAG'],
    ['Tito', 'ZAG', 64, 26, 4, 'Brasil', 'ZAG'],
    ['João Maistro', 'ZAG', 62, 26, 13, 'Brasil', 'ZAG'],
    ['Gustavo Daniel', 'LAT', 61, 21, 6, 'Brasil', 'LE'],
    ['Ewerthon', 'LAT', 67, 26, 2, 'Brasil', 'LD'],
    ['Warley', 'LAT', 65, 27, 14, 'Brasil', 'LD'],
    ['Netinho', 'VOL', 66, 29, 5, 'Brasil', 'VOL'],
    ['Henrique Freitas', 'VOL', 66, 27, 8, 'Brasil', 'VOL'],
    ['Leandro Vilela', 'VOL', 64, 31, 15, 'Brasil', 'VOL'],
    ['Geovane', 'VOL', 63, 37, 16, 'Brasil', 'VOL'],
    ['Matheusinho', 'MEI', 69, 28, 10, 'Brasil', 'MO'],
    ['Assis', 'MEI', 65, 25, 18, 'Brasil', 'MO'],
    ['Guilherme', 'MEI', 65, 35, 20, 'Brasil', 'MO'],
    ['Gustavo Maia', 'ATA', 67, 25, 11, 'Brasil', 'PE'],
    ['Kevin Ramírez', 'ATA', 66, 32, 17, 'Uruguai', 'PE'],
    ['Thayllon', 'ATA', 62, 25, 7, 'Brasil', 'PD'],
    ['João Pedro', 'ATA', 68, 30, 9, 'Guiné-Bissau', 'CA'],
  ],

  // === ANÁPOLIS FC (33) — Técnico: Edson Silva ===
  ana: [
    ['Cristian', 'GOL', 61, 24, 1, 'Brasil', 'GOL'],
    ['Samuel Deuner', 'GOL', 59, 26, 12, 'Brasil', 'GOL'],
    ['Iago Hass', 'GOL', 60, 31, 22, 'Brasil', 'GOL'],
    ['Wellerson', 'GOL', 60, 29, 23, 'Brasil', 'GOL'],
    ['Márcio Defendi', 'GOL', 56, 22, 24, 'Brasil', 'GOL'],
    ['Gabriel Ribeiro', 'GOL', 55, 21, 25, 'Brasil', 'GOL'],
    ['Carlos Abreu', 'ZAG', 56, 21, 26, 'Brasil', 'ZAG'],
    ['Thales Lira', 'ZAG', 64, 33, 3, 'Brasil', 'ZAG'],
    ['Léo Silva', 'ZAG', 62, 26, 4, 'Brasil', 'ZAG'],
    ['Alemão', 'ZAG', 61, 36, 13, 'Brasil', 'ZAG'],
    ['Igor Souza', 'ZAG', 59, 30, 14, 'Brasil', 'ZAG'],
    ['Danilo', 'ZAG', 57, 23, 15, 'Brasil', 'ZAG'],
    ['Leo Campos', 'LAT', 61, 34, 6, 'Brasil', 'LE'],
    ['Rafael Verrone', 'LAT', 59, 28, 16, 'Brasil', 'LE'],
    ['David Cabeça', 'LAT', 55, 20, 17, 'Brasil', 'LE'],
    ['Ronaldo', 'LAT', 59, 27, 2, 'Brasil', 'LD'],
    ['Marcos Marciliel', 'LAT', 58, 26, 18, 'Brasil', 'LD'],
    ['Herbert', 'VOL', 59, 26, 5, 'Brasil', 'VOL'],
    ['Gharib', 'VOL', 59, 27, 8, 'Brasil', 'VOL'],
    ['Yalle', 'VOL', 58, 23, 19, 'Brasil', 'VOL'],
    ['Vitor Carré', 'VOL', 60, 31, 20, 'Brasil', 'VOL'],
    ['Esquerdinha', 'VOL', 57, 23, 21, 'Brasil', 'VOL'],
    ['Gabriel Araújo', 'VOL', 56, 21, 27, 'Brasil', 'VOL'],
    ['Patrick', 'MEI', 56, 21, 28, 'Brasil', 'MC'],
    ['Gabriel Valentini', 'MEI', 59, 26, 10, 'Brasil', 'MO'],
    ['Gustavinho', 'MEI', 57, 23, 29, 'Brasil', 'MO'],
    ['Bruninho', 'MEI', 59, 25, 30, 'Brasil', 'MO'],
    ['Gabriel Batista', 'MEI', 56, 22, 31, 'Brasil', 'MO'],
    ['Fernando Viana', 'ATA', 61, 34, 9, 'Brasil', 'CA'],
    ['Gabriel Morbeck', 'ATA', 60, 29, 11, 'Brasil', 'CA'],
    ['Patrikão', 'ATA', 59, 27, 19, 'Brasil', 'CA'],
    ['Emerson Machado', 'ATA', 58, 26, 20, 'Brasil', 'CA'],
    ['Kauã Caveirão', 'ATA', 55, 21, 32, 'Brasil', 'CA'],
  ],

  // === EC RIO VERDE (31) — Técnico: Augusto Fassina ===
  go_rve: [
    ['Elisson', 'GOL', 57, 39, 1, 'Brasil', 'GOL'],
    ['Arthur Gazze', 'GOL', 55, 26, 12, 'Brasil', 'GOL'],
    ['Caio Bolonhin', 'GOL', 55, 31, 22, 'Brasil', 'GOL'],
    ['Rafael Cristino', 'GOL', 52, 23, 23, 'Brasil', 'GOL'],
    ['Pablo', 'GOL', 54, 34, 24, 'Brasil', 'GOL'],
    ['Cauan', 'ZAG', 49, 20, 25, 'Brasil', 'ZAG'],
    ['Léo Dourado', 'ZAG', 53, 22, 3, 'Brasil', 'ZAG'],
    ['Anderson Alagoano', 'ZAG', 55, 34, 4, 'Brasil', 'ZAG'],
    ['Matheus Carioca', 'ZAG', 54, 29, 13, 'Brasil', 'ZAG'],
    ['Nicolau', 'ZAG', 51, 21, 14, 'Brasil', 'ZAG'],
    ['Matheus Santos', 'ZAG', 53, 25, 15, 'Brasil', 'ZAG'],
    ['Rael', 'LAT', 53, 27, 6, 'Brasil', 'LE'],
    ['Matheus Silva', 'LAT', 54, 29, 16, 'Brasil', 'LE'],
    ['Carlinhos', 'LAT', 51, 22, 17, 'Brasil', 'LE'],
    ['David', 'LAT', 50, 21, 18, 'Brasil', 'LE'],
    ['Ivan', 'LAT', 53, 24, 2, 'Brasil', 'LD'],
    ['Almir Sóta', 'LAT', 55, 32, 19, 'Brasil', 'LD'],
    ['Aloísio', 'VOL', 58, 30, 5, 'Brasil', 'VOL'],
    ['Yago Henrique', 'VOL', 55, 31, 8, 'Brasil', 'VOL'],
    ['Vitinho', 'VOL', 55, 34, 20, 'Brasil', 'VOL'],
    ['Jorginho', 'MEI', 56, 35, 10, 'Brasil', 'MO'],
    ['Rafinha', 'MEI', 54, 27, 21, 'Brasil', 'MO'],
    ['Rafinha', 'MEI', 54, 30, 26, 'Brasil', 'MO'],
    ['Gean Maciel', 'MEI', 54, 29, 27, 'Brasil', 'MO'],
    ['Vitinho', 'MEI', 52, 24, 28, 'Brasil', 'MO'],
    ['Valter Bala', 'ATA', 55, 28, 11, 'Brasil', 'PE'],
    ['Lelo', 'ATA', 55, 32, 7, 'Brasil', 'PD'],
    ['Nicolau', 'ATA', 53, 24, 29, 'Brasil', 'PD'],
    ['Carlos Eduardo', 'ATA', 52, 23, 30, 'Brasil', 'PD'],
    ['Paulinho', 'ATA', 54, 25, 9, 'Brasil', 'CA'],
    ['Windsor', 'ATA', 48, 18, 31, 'Brasil', 'CA'],
  ],

  // === AGRO FC (27) — Técnico: Gabardo Júnior ===
  abe: [
    ['Clerston', 'GOL', 58, 34, 1, 'Brasil', 'GOL'],
    ['Zé Augusto', 'GOL', 58, 34, 12, 'Brasil', 'GOL'],
    ['José Catula', 'GOL', 55, 22, 22, 'Brasil', 'GOL'],
    ['Leo Alves', 'ZAG', 59, 34, 3, 'Brasil', 'ZAG'],
    ['Iago Cousseau', 'ZAG', 58, 27, 4, 'Brasil', 'ZAG'],
    ['Dionatan', 'ZAG', 55, 22, 13, 'Brasil', 'ZAG'],
    ['Renan Tavares', 'ZAG', 55, 22, 14, 'Brasil', 'ZAG'],
    ['Lucas Mingoti', 'ZAG', 57, 26, 15, 'Brasil', 'ZAG'],
    ['Vitor Mota', 'ZAG', 54, 21, 16, 'Brasil', 'ZAG'],
    ['Rafael Furlan', 'LAT', 59, 32, 6, 'Brasil', 'LE'],
    ['Alan Bald', 'LAT', 58, 32, 17, 'Brasil', 'LE'],
    ['Cleiton', 'LAT', 59, 33, 2, 'Brasil', 'LD'],
    ['Ramon Vinicius', 'VOL', 58, 26, 5, 'Brasil', 'VOL'],
    ['Lucas Silva', 'VOL', 58, 27, 8, 'Brasil', 'VOL'],
    ['Lagoa', 'VOL', 58, 33, 18, 'Brasil', 'VOL'],
    ['Wagner Manaus', 'VOL', 57, 27, 19, 'Brasil', 'VOL'],
    ['Wellington Oliveira', 'MEI', 54, 21, 20, 'Brasil', 'MC'],
    ['Josimar', 'VOL', 54, 21, 21, 'Brasil', 'VOL'],
    ['Zanelato', 'VOL', 54, 21, 23, 'Brasil', 'VOL'],
    ['Thiago Campos', 'VOL', 54, 21, 24, 'Brasil', 'VOL'],
    ['Léo Rafael', 'MEI', 59, 25, 10, 'Brasil', 'MC'],
    ['João Victor', 'MEI', 55, 21, 25, 'Brasil', 'MO'],
    ['Mateus Jesus', 'ATA', 56, 24, 11, 'Brasil', 'PE'],
    ['Matheus Galdino', 'ATA', 54, 21, 26, 'Brasil', 'PE'],
    ['Romano', 'ATA', 59, 30, 7, 'Brasil', 'PD'],
    ['Igor Cássio', 'ATA', 60, 28, 9, 'Brasil', 'CA'],
    ['Luan Santos', 'ATA', 57, 27, 27, 'Brasil', 'CA'],
  ],

  // === AA ANAPOLINA (60) — Técnico: Marcelo Chamusca ===
  anp: [
    ['Arthur', 'GOL', 59, 37, 1, 'Brasil', 'GOL'],
    ['Jean', 'GOL', 58, 26, 12, 'Brasil', 'GOL'],
    ['Fabricio', 'GOL', 58, 28, 22, 'Brasil', 'GOL'],
    ['Alesson Brotto', 'GOL', 55, 22, 23, 'Brasil', 'GOL'],
    ['João Souto', 'GOL', 55, 24, 24, 'Brasil', 'GOL'],
    ['Lula', 'ZAG', 59, 34, 3, 'Brasil', 'ZAG'],
    ['Donato', 'ZAG', 59, 32, 4, 'Brasil', 'ZAG'],
    ['Gabriel Oliveira', 'ZAG', 57, 27, 13, 'Brasil', 'ZAG'],
    ['Odivan', 'ZAG', 58, 27, 14, 'Brasil', 'ZAG'],
    ['Keynan', 'ZAG', 58, 31, 15, 'Brasil', 'ZAG'],
    ['Maksuel', 'ZAG', 54, 22, 16, 'Brasil', 'ZAG'],
    ['Dieter', 'ZAG', 55, 24, 17, 'Brasil', 'ZAG'],
    ['Michel', 'ZAG', 56, 25, 18, 'Brasil', 'ZAG'],
    ['Kevin Oliveira', 'ZAG', 53, 21, 19, 'Brasil', 'ZAG'],
    ['Michel', 'LAT', 58, 27, 6, 'Brasil', 'LE'],
    ['Herick', 'LAT', 57, 28, 20, 'Brasil', 'LE'],
    ['Matheus Streit', 'LAT', 54, 21, 21, 'Brasil', 'LE'],
    ['Matheus Castilho', 'LAT', 54, 21, 25, 'Brasil', 'LE'],
    ['Yago Taborda', 'LAT', 56, 24, 2, 'Brasil', 'LD'],
    ['Nicolau', 'LAT', 57, 26, 26, 'Brasil', 'LD'],
    ['Tiago Baiano', 'LAT', 59, 31, 27, 'Brasil', 'LD'],
    ['Juninho', 'LAT', 58, 29, 28, 'Brasil', 'LD'],
    ['Kauan Firmo', 'LAT', 53, 20, 29, 'Brasil', 'LD'],
    ['Marcelo Machado', 'VOL', 57, 27, 5, 'Brasil', 'VOL'],
    ['Matheus Chaves', 'VOL', 58, 28, 8, 'Brasil', 'VOL'],
    ['Hyslan', 'VOL', 56, 25, 30, 'Brasil', 'VOL'],
    ['Douglas Silva', 'VOL', 55, 24, 31, 'Brasil', 'VOL'],
    ['Carrijo', 'VOL', 55, 24, 32, 'Brasil', 'VOL'],
    ['Romano', 'VOL', 55, 24, 33, 'Brasil', 'VOL'],
    ['Júlio Simas', 'VOL', 56, 25, 34, 'Brasil', 'VOL'],
    ['Lima', 'VOL', 54, 22, 35, 'Brasil', 'VOL'],
    ['Kauê', 'MEI', 53, 20, 36, 'Brasil', 'MC'],
    ['Caetano', 'MEI', 53, 20, 37, 'Brasil', 'MC'],
    ['João Vitor', 'MEI', 53, 21, 38, 'Brasil', 'MC'],
    ['Gustavinho', 'VOL', 54, 22, 39, 'Brasil', 'VOL'],
    ['Júlio César', 'VOL', 55, 23, 40, 'Brasil', 'VOL'],
    ['Pedrinho', 'MEI', 51, 17, 41, 'Brasil', 'MC'],
    ['Roberto Baggio', 'MEI', 59, 30, 10, 'Brasil', 'MO'],
    ['João Paulo', 'MEI', 56, 23, 42, 'Brasil', 'MO'],
    ['Gabriel Vieira', 'MEI', 56, 24, 43, 'Brasil', 'MO'],
    ['Vitinho', 'MEI', 55, 23, 44, 'Brasil', 'MO'],
    ['Rian', 'MEI', 57, 26, 45, 'Brasil', 'MO'],
    ['Gabriel Borges', 'MEI', 56, 24, 46, 'Brasil', 'MO'],
    ['Ryan', 'MEI', 53, 21, 47, 'Brasil', 'MO'],
    ['Bruninho', 'ATA', 59, 31, 11, 'Brasil', 'PE'],
    ['Thiaguinho', 'ATA', 57, 26, 48, 'Brasil', 'PE'],
    ['Ruan Freitas', 'ATA', 57, 25, 49, 'Brasil', 'PE'],
    ['Thiaguinho', 'ATA', 56, 26, 50, 'Brasil', 'PE'],
    ['Cocote', 'ATA', 55, 22, 51, 'Brasil', 'PE'],
    ['Wyldson', 'ATA', 56, 25, 52, 'Brasil', 'PE'],
    ['Luan Davidson', 'ATA', 54, 22, 53, 'Brasil', 'PE'],
    ['Vítor Braga', 'ATA', 57, 25, 7, 'Brasil', 'PD'],
    ['Gustavo Modesto', 'ATA', 56, 24, 54, 'Brasil', 'PD'],
    ['Tomi Montefiori', 'ATA', 58, 23, 55, 'Argentina', 'PD'],
    ['Cesinha', 'ATA', 57, 27, 56, 'Brasil', 'PD'],
    ['Davi Torres', 'ATA', 57, 27, 57, 'Brasil', 'PD'],
    ['Ricardo', 'ATA', 56, 25, 58, 'Brasil', 'PD'],
    ['Iury Tanque', 'ATA', 60, 32, 9, 'Brasil', 'CA'],
    ['Manoel', 'ATA', 56, 22, 59, 'Brasil', 'CA'],
    ['Zé Vinicius', 'ATA', 53, 19, 60, 'Brasil', 'CA'],
  ],

  // === GOIATUBA EC (32) — Técnico: Wagner Lopes ===
  gtb: [
    ['Lucas', 'GOL', 60, 28, 1, 'Brasil', 'GOL'],
    ['Marcos Daniel', 'GOL', 59, 28, 12, 'Brasil', 'GOL'],
    ['Victor Hugo', 'ZAG', 53, 18, 22, 'Brasil', 'ZAG'],
    ['Euler', 'ZAG', 60, 31, 3, 'Brasil', 'ZAG'],
    ['Erik Henrique', 'ZAG', 59, 29, 4, 'Brasil', 'ZAG'],
    ['Davi Cristovão', 'ZAG', 56, 23, 13, 'Brasil', 'ZAG'],
    ['Eduardo Carvalho', 'ZAG', 55, 21, 14, 'Brasil', 'ZAG'],
    ['João Vitor', 'ZAG', 56, 23, 15, 'Brasil', 'ZAG'],
    ['Roger Henrique', 'ZAG', 58, 26, 16, 'Brasil', 'ZAG'],
    ['Frank', 'LAT', 58, 25, 6, 'Brasil', 'LE'],
    ['Felipe Alves', 'LAT', 58, 25, 17, 'Brasil', 'LE'],
    ['Fabio Sá', 'LAT', 60, 31, 2, 'Brasil', 'LD'],
    ['Rodrigo', 'VOL', 60, 32, 5, 'Brasil', 'VOL'],
    ['Fagner', 'VOL', 59, 37, 8, 'Brasil', 'VOL'],
    ['David Alves', 'MEI', 53, 18, 18, 'Brasil', 'MC'],
    ['Jaqueta', 'MEI', 53, 18, 19, 'Brasil', 'MC'],
    ['Marcos Júnior', 'MEI', 60, 31, 20, 'Brasil', 'MC'],
    ['Daniel Costa', 'MEI', 59, 38, 10, 'Brasil', 'MO'],
    ['Thales', 'MEI', 59, 28, 21, 'Brasil', 'MO'],
    ['Daniel de Pauli', 'MEI', 60, 27, 23, 'Brasil', 'MO'],
    ['Pedro Pires', 'MEI', 59, 30, 24, 'Brasil', 'MO'],
    ['Alef Leite', 'MEI', 59, 32, 25, 'Brasil', 'MO'],
    ['Jean Silva', 'ATA', 59, 37, 7, 'Brasil', 'PD'],
    ['William', 'ATA', 59, 24, 11, 'Brasil', 'PD'],
    ['Jhoninha', 'ATA', 58, 25, 26, 'Brasil', 'PD'],
    ['Will', 'ATA', 57, 23, 27, 'Brasil', 'PD'],
    ['Gabriel Silva', 'ATA', 57, 22, 28, 'Brasil', 'PD'],
    ['Bruno Nunes', 'ATA', 61, 36, 9, 'Brasil', 'CA'],
    ['Vini Moura', 'ATA', 60, 28, 29, 'Brasil', 'CA'],
    ['Victor Pará', 'ATA', 56, 22, 30, 'Brasil', 'CA'],
    ['Erick Monteiro', 'ATA', 56, 22, 31, 'Brasil', 'CA'],
    ['Enzo Gabriel', 'ATA', 53, 18, 32, 'Brasil', 'CA'],
  ],

  // === AA APARECIDENSE (24) — Técnico: José Cruz Morante ===
  apa: [
    ['Ramon', 'GOL', 59, 24, 1, 'Brasil', 'GOL'],
    ['Vitão', 'GOL', 55, 21, 12, 'Brasil', 'GOL'],
    ['Alan Gobetti', 'GOL', 57, 25, 22, 'Brasil', 'GOL'],
    ['Robinho', 'ZAG', 59, 23, 3, 'Brasil', 'ZAG'],
    ['Luis Filipe', 'ZAG', 56, 18, 13, 'Brasil', 'ZAG'],
    ['Ivan', 'ZAG', 60, 34, 4, 'Brasil', 'ZAG'],
    ['Caetano Pires', 'ZAG', 60, 34, 14, 'Brasil', 'ZAG'],
    ['Iury', 'ZAG', 58, 22, 15, 'Brasil', 'ZAG'],
    ['Rodrigo Amorim', 'ZAG', 55, 22, 16, 'Brasil', 'ZAG'],
    ['Fellipe Ferreira', 'LAT', 60, 29, 6, 'Brasil', 'LE'],
    ['Mário Henrique', 'LAT', 58, 33, 17, 'Brasil', 'LE'],
    ['Allyson', 'VOL', 54, 20, 5, 'Brasil', 'VOL'],
    ['Aurelyo', 'VOL', 52, 17, 18, 'Brasil', 'VOL'],
    ['Renato Alves', 'VOL', 58, 35, 8, 'Brasil', 'VOL'],
    ['Juninho', 'MEI', 57, 28, 10, 'Brasil', 'MO'],
    ['Lauro', 'MEI', 55, 21, 19, 'Brasil', 'MO'],
    ['Diogo', 'MEI', 55, 21, 20, 'Brasil', 'MO'],
    ['Raphael Luz', 'MEI', 58, 37, 21, 'Brasil', 'MO'],
    ['Guilherme Dourado', 'MEI', 55, 22, 23, 'Brasil', 'MO'],
    ['Bruninho', 'MEI', 56, 25, 24, 'Brasil', 'MO'],
    ['Pedro Victor', 'ATA', 56, 18, 11, 'Brasil', 'PE'],
    ['Cleuber', 'ATA', 57, 19, 9, 'Brasil', 'CA'],
    ['Victor Hugo', 'ATA', 55, 23, 25, 'Brasil', 'CA'],
    ['Victor Santos', 'ATA', 55, 22, 26, 'Brasil', 'CA'],
  ],

  // === CRAC (30) — Técnico: Luiz Carlos Winck ===
  cra: [
    ['Vinícius', 'GOL', 59, 42, 1, 'Brasil', 'GOL'],
    ['João Lazzari', 'GOL', 58, 26, 12, 'Brasil', 'GOL'],
    ['Júnior', 'GOL', 56, 23, 22, 'Brasil', 'GOL'],
    ['João Victor', 'ZAG', 59, 31, 3, 'Brasil', 'ZAG'],
    ['Da Silva', 'ZAG', 57, 25, 4, 'Brasil', 'ZAG'],
    ['Gabriel Ferreira', 'ZAG', 58, 29, 13, 'Brasil', 'ZAG'],
    ['João Mandovani', 'ZAG', 55, 22, 14, 'Brasil', 'ZAG'],
    ['Arthur', 'ZAG', 53, 18, 15, 'Brasil', 'ZAG'],
    ['Marcílio', 'LAT', 59, 31, 6, 'Brasil', 'LE'],
    ['Raí', 'LAT', 53, 18, 16, 'Brasil', 'LE'],
    ['Lucas Sena', 'LAT', 58, 25, 2, 'Brasil', 'LD'],
    ['Lucas Lima', 'LAT', 57, 26, 17, 'Brasil', 'LD'],
    ['Caique', 'LAT', 55, 22, 18, 'Brasil', 'LD'],
    ['Jefferson', 'VOL', 59, 33, 5, 'Brasil', 'VOL'],
    ['Silas', 'VOL', 59, 30, 8, 'Brasil', 'VOL'],
    ['Adriano Jr', 'VOL', 57, 27, 19, 'Brasil', 'VOL'],
    ['Eduardo Menezes', 'VOL', 58, 29, 20, 'Brasil', 'VOL'],
    ['João Felipe', 'VOL', 56, 24, 21, 'Brasil', 'VOL'],
    ['Ed Carlos', 'MEI', 58, 25, 23, 'Brasil', 'MC'],
    ['João Macário', 'MEI', 57, 26, 24, 'Brasil', 'ME'],
    ['Caio Cunha', 'MEI', 57, 25, 10, 'Brasil', 'MO'],
    ['Kevin Mercado', 'ATA', 60, 31, 11, 'Equador', 'PE'],
    ['PH', 'ATA', 58, 33, 25, 'Brasil', 'PE'],
    ['Kelwin Roberto', 'ATA', 54, 20, 26, 'Brasil', 'PE'],
    ['Marcos Vinicius', 'ATA', 57, 25, 7, 'Brasil', 'PD'],
    ['Rafhael Lucas', 'ATA', 60, 34, 9, 'Brasil', 'CA'],
    ['Jackson', 'ATA', 59, 34, 27, 'Brasil', 'CA'],
    ['Matheus Souza', 'ATA', 58, 26, 28, 'Brasil', 'CA'],
    ['Cássio', 'ATA', 55, 22, 29, 'Brasil', 'CA'],
    ['Lucão', 'ATA', 58, 27, 30, 'Brasil', 'CA'],
  ],

  // === AE JATAIENSE (22) — Técnico: Gian Rodrigues ===
  jat: [
    ['Phelipe Megiolaro', 'GOL', 60, 27, 1, 'Brasil', 'GOL'],
    ['Pedro Botelho', 'ZAG', 59, 37, 3, 'Brasil', 'ZAG'],
    ['Talison', 'ZAG', 57, 26, 4, 'Brasil', 'ZAG'],
    ['William Barão', 'ZAG', 57, 27, 13, 'Brasil', 'ZAG'],
    ['Guilherme Martins', 'ZAG', 57, 27, 14, 'Brasil', 'ZAG'],
    ['Parisotto', 'LAT', 55, 22, 6, 'Brasil', 'LE'],
    ['Caio Callyman', 'LAT', 58, 28, 2, 'Brasil', 'LD'],
    ['Mariano', 'VOL', 58, 28, 5, 'Brasil', 'VOL'],
    ['João Borim', 'VOL', 57, 24, 8, 'Brasil', 'VOL'],
    ['Jair Pilar', 'VOL', 57, 25, 15, 'Brasil', 'VOL'],
    ['Yuri', 'MEI', 53, 18, 16, 'Brasil', 'MC'],
    ['Marcelo', 'MEI', 53, 18, 17, 'Brasil', 'MC'],
    ['Kevin Malthus', 'MEI', 57, 23, 18, 'Brasil', 'MC'],
    ['Hugo Cordeiro', 'MEI', 54, 21, 19, 'Brasil', 'MO'],
    ['Luís Fernando', 'MEI', 56, 23, 10, 'Brasil', 'MO'],
    ['Filé', 'MEI', 56, 23, 20, 'Brasil', 'MO'],
    ['David Lopes', 'ATA', 57, 24, 11, 'Brasil', 'PE'],
    ['Hitalo', 'ATA', 57, 25, 7, 'Brasil', 'PD'],
    ['Maycon', 'ATA', 58, 27, 9, 'Brasil', 'CA'],
    ['Lucas Lotto', 'ATA', 56, 24, 21, 'Brasil', 'CA'],
    ['Gabriel Bahia', 'ATA', 54, 21, 22, 'Brasil', 'CA'],
    ['Kauã', 'ATA', 54, 20, 23, 'Brasil', 'CA'],
  ],

  // === GOIANÉSIA EC (22) — Técnico: Rodrigo Limiro ===
  go_gne: [
    ['Pereira', 'GOL', 55, 34, 1, 'Brasil', 'GOL'],
    ['Paulo Vitor', 'GOL', 53, 24, 12, 'Brasil', 'GOL'],
    ['Gabriel Jesus', 'GOL', 50, 21, 22, 'Brasil', 'GOL'],
    ['Guilherme Steffens', 'GOL', 51, 22, 23, 'Brasil', 'GOL'],
    ['André', 'ZAG', 50, 21, 3, 'Brasil', 'ZAG'],
    ['Eliabe', 'ZAG', 49, 20, 13, 'Brasil', 'ZAG'],
    ['Ruan', 'ZAG', 53, 28, 4, 'Brasil', 'ZAG'],
    ['Carlos Lino', 'ZAG', 50, 21, 14, 'Brasil', 'ZAG'],
    ['Kauã', 'LAT', 51, 22, 6, 'Brasil', 'LE'],
    ['Raphael', 'LAT', 51, 22, 15, 'Brasil', 'LE'],
    ['Renato Alves', 'VOL', 55, 35, 5, 'Brasil', 'VOL'],
    ['Bruno Henrique', 'VOL', 54, 31, 8, 'Brasil', 'VOL'],
    ['Hugo José', 'VOL', 54, 32, 16, 'Brasil', 'VOL'],
    ['Mickael', 'VOL', 51, 22, 17, 'Brasil', 'VOL'],
    ['Moura', 'VOL', 51, 22, 18, 'Brasil', 'VOL'],
    ['Robert', 'MEI', 55, 35, 10, 'Brasil', 'MO'],
    ['Ricardinho', 'MEI', 51, 22, 19, 'Brasil', 'MO'],
    ['Alex Henrique', 'ATA', 56, 41, 9, 'Brasil', 'CA'],
    ['Tiago', 'ATA', 51, 21, 20, 'Brasil', 'CA'],
    ['Jackson Vinícius', 'ATA', 54, 26, 21, 'Brasil', 'CA'],
    ['Vicente', 'ATA', 51, 22, 24, 'Brasil', 'CA'],
    ['Bernardo', 'ATA', 49, 19, 25, 'Brasil', 'CA'],
  ],
};

export interface GoiasRosterBuilderDeps {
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
 * Aplica os elencos e técnicos atualizados de 2027 para os 12 clubes do Campeonato Goiano.
 */
export function applyGoias2027RostersAndManagers(
  clubs: Club[],
  deps: GoiasRosterBuilderDeps
): Club[] {
  return clubs.map((club) => {
    const tuples = GOIAS_2027_ROSTERS[club.id];
    const managerName = GOIAS_2027_MANAGERS[club.id];
    if (!tuples && !managerName) return club;

    if (!tuples) {
      return managerName ? { ...club, managerName } : club;
    }

    const seenNums = new Set<number>();
    const rawPlayers = tuples.map(([name, role, ovr, age, rawNum, nat, pitchRoleCode], idx) => {
      let num = Math.max(1, Math.min(99, rawNum || idx + 1));
      while (seenNums.has(num)) {
        num = (num % 99) + 1;
      }
      seenNums.add(num);
      const p = deps.createPlayer(
        `${club.id}_go27_${idx + 1}_${num}`,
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
