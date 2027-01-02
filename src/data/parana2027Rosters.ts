import { Club, DetailedRole, Player } from '../types/game';

export const PARANA_2027_ROSTERS_VERSION = 1;

export type ParanaPlayerTuple = [
  name: string,
  role: DetailedRole,
  overall: number,
  age: number,
  shirtNumber: number,
  nationality: string,
  pitchRoleCode?: string
];

/**
 * Técnicos confirmados para a Primeira Divisão do Campeonato Paranaense 2027.
 */
export const PARANA_2027_MANAGERS: Record<string, string> = {
  cap: 'Daniel Llácer',
  cfc: 'Vinicius França',
  ope: 'Alberto Valentim',
  lon: 'Higo Magalhães',
  mga: 'Ivan Campanari',
  prc: 'Tcheco',
  pr_pva: 'Wanderley Júnior',
  azu: 'Marcelo Cabo',
  sjs: 'Dirceu Wiggers',
  cia: 'Junior Lopes',
  cas: 'William Campos',
  pr_foz: 'Ageu Gonçalves',
};

/**
 * Elencos atualizados dos 12 clubes do Campeonato Paranaense 2027
 * (a partir de PARANA_9480ec8b.txt, com nomes traduzidos automaticamente corrigidos).
 */
export const PARANA_2027_ROSTERS: Record<string, ParanaPlayerTuple[]> = {
  // === ATHLETICO PARANAENSE (29) — Técnico: Daniel Llácer ===
  cap: [
    ['Mycael', 'GOL', 75, 22, 1, 'Brasil', 'GOL'],
    ['Matheus Soares', 'GOL', 64, 21, 42, 'Brasil', 'GOL'],
    ['Arthur Dias', 'ZAG', 77, 19, 4, 'Brasil', 'ZAG'],
    ['Juan Felipe Aguirre', 'ZAG', 71, 30, 33, 'Colômbia', 'ZAG'],
    ['Léo', 'ZAG', 70, 30, 3, 'Brasil', 'ZAG'],
    ['Lucas Esquivel', 'LAT', 76, 25, 37, 'Argentina', 'LE'],
    ['Luan Cândido', 'LAT', 72, 25, 13, 'Brasil', 'LE'],
    ['Leo Derik', 'LAT', 71, 21, 6, 'Brasil', 'LE'],
    ['Claudinho', 'LAT', 67, 21, 26, 'Brasil', 'LE'],
    ['Gastón Benavídez', 'LAT', 73, 31, 29, 'Argentina', 'LD'],
    ['Gilberto', 'LAT', 71, 33, 12, 'Brasil', 'LD'],
    ['Diogo Riquelme', 'VOL', 69, 21, 63, 'Brasil', 'VOL'],
    ['Raul', 'VOL', 69, 30, 23, 'Brasil', 'VOL'],
    ['Luiz Gustavo', 'VOL', 70, 39, 14, 'Brasil', 'VOL'],
    ['João Cruz', 'MEI', 75, 20, 8, 'Brasil', 'MC'],
    ['Juan Portilla', 'MEI', 74, 28, 27, 'Colômbia', 'MC'],
    ['Felipinho', 'MEI', 70, 25, 5, 'Brasil', 'MC'],
    ['Jadson', 'MEI', 70, 33, 16, 'Brasil', 'MC'],
    ['Dudu', 'MEI', 74, 21, 53, 'Brasil', 'MO'],
    ['Bruno Zapelli', 'MEI', 73, 24, 10, 'Argentina', 'MO'],
    ['Chiqueti', 'MEI', 71, 21, 47, 'Brasil', 'MO'],
    ['Stiven Mendoza', 'ATA', 69, 34, 7, 'Colômbia', 'PE'],
    ['Kerwin Vargas', 'ATA', 74, 24, 18, 'Colômbia', 'PD'],
    ['Leozinho', 'ATA', 72, 28, 21, 'Brasil', 'PD'],
    ['Kevin Viveros', 'ATA', 78, 26, 9, 'Colômbia', 'CA'],
    ['Jorge Rivaldo', 'ATA', 70, 23, 19, 'Colômbia', 'CA'],
    ['Renan Peixoto', 'ATA', 70, 26, 70, 'Brasil', 'CA'],
    ['Gonzalo Mastriani', 'ATA', 70, 33, 17, 'Uruguai', 'CA'],
    ['Renan Viana', 'ATA', 66, 23, 50, 'Brasil', 'CA'],
  ],

  // === CORITIBA FC (32) — Técnico: Vinicius França ===
  cfc: [
    ['Pedro Morisco', 'GOL', 76, 22, 1, 'Brasil', 'GOL'],
    ['Pedro Rangel', 'GOL', 68, 26, 22, 'Brasil', 'GOL'],
    ['Benassi', 'GOL', 62, 23, 67, 'Brasil', 'GOL'],
    ['Tiago Cóser', 'ZAG', 72, 22, 23, 'Brasil', 'ZAG'],
    ['Jacy', 'ZAG', 72, 29, 55, 'Brasil', 'ZAG'],
    ['Thalisson', 'ZAG', 67, 24, 3, 'Brasil', 'ZAG'],
    ['Vinicius Eduardo', 'ZAG', 63, 21, 4, 'Brasil', 'ZAG'],
    ['Thiago Santos', 'ZAG', 65, 37, 21, 'Brasil', 'ZAG'],
    ['Felipe Jonathan', 'LAT', 71, 28, 6, 'Brasil', 'LE'],
    ['Jamerson', 'LAT', 69, 28, 13, 'Brasil', 'LE'],
    ['João Almeida', 'LAT', 66, 20, 16, 'Brasil', 'LE'],
    ['Rodrigo Gelado', 'LAT', 67, 23, 66, 'Brasil', 'LE'],
    ['Bruno Melo', 'LAT', 66, 34, 26, 'Brasil', 'LE'],
    ['Lucas Taverna', 'LAT', 67, 19, 86, 'Brasil', 'LD'],
    ['Tinga', 'LAT', 68, 33, 2, 'Brasil', 'LD'],
    ['Felipe Guimarães', 'LAT', 62, 22, 15, 'Brasil', 'LD'],
    ['Nicolás Fonseca', 'VOL', 73, 28, 5, 'Uruguai', 'VOL'],
    ['Tissi', 'VOL', 67, 19, 50, 'Brasil', 'VOL'],
    ['Sebastián Gómez', 'MEI', 72, 30, 19, 'Colômbia', 'MC'],
    ['Vini Paulista', 'MEI', 69, 25, 36, 'Brasil', 'MC'],
    ['Geovane Meurer', 'MEI', 66, 24, 8, 'Brasil', 'MC'],
    ['Gustavo', 'MEI', 68, 24, 39, 'Brasil', 'MO'],
    ['Josué', 'MEI', 70, 36, 10, 'Portugal', 'MO'],
    ['Jean Gabriel', 'MEI', 64, 23, 20, 'Brasil', 'MO'],
    ['Breno Lopes', 'ATA', 73, 30, 77, 'Brasil', 'PE'],
    ['Brian Ocampo', 'ATA', 70, 27, 17, 'Uruguai', 'PE'],
    ['David da Hora', 'ATA', 67, 26, 27, 'Brasil', 'PE'],
    ['Lucas Ronier', 'ATA', 74, 22, 11, 'Brasil', 'PD'],
    ['Paulo Roberto', 'ATA', 69, 21, 18, 'Brasil', 'CA'],
    ['Pedro Rocha', 'ATA', 71, 32, 32, 'Brasil', 'CA'],
    ['Brandão', 'ATA', 67, 22, 9, 'Brasil', 'CA'],
    ['Rodrigo Rodrigues', 'ATA', 68, 30, 99, 'Brasil', 'CA'],
  ],

  // === OPERÁRIO FERROVIÁRIO (32) — Técnico: Alberto Valentim ===
  ope: [
    ['Elias Curzel', 'GOL', 63, 31, 1, 'Brasil', 'GOL'],
    ['Talles', 'GOL', 61, 29, 12, 'Brasil', 'GOL'],
    ['Cássio', 'GOL', 59, 24, 24, 'Brasil', 'GOL'],
    ['Vagner', 'GOL', 58, 40, 33, 'Brasil', 'GOL'],
    ['Diego Monteiro', 'GOL', 58, 26, 41, 'Brasil', 'GOL'],
    ['José Cuenú', 'ZAG', 64, 31, 22, 'Colômbia', 'ZAG'],
    ['William Klaus', 'ZAG', 64, 32, 4, 'Brasil', 'ZAG'],
    ['Jhan Torres', 'ZAG', 63, 25, 3, 'Colômbia', 'ZAG'],
    ['André', 'ZAG', 63, 27, 18, 'Brasil', 'ZAG'],
    ['Joseph', 'ZAG', 63, 32, 43, 'Brasil', 'ZAG'],
    ['Renan Gustavo', 'ZAG', 59, 21, 34, 'Brasil', 'ZAG'],
    ['Gabriel Feliciano', 'LAT', 65, 25, 27, 'Brasil', 'LE'],
    ['Mikael Doka', 'LAT', 66, 26, 2, 'Brasil', 'LD'],
    ['Maguinho', 'LAT', 61, 34, 26, 'Brasil', 'LD'],
    ['Nicolas Schulz', 'LAT', 59, 26, 17, 'Brasil', 'LD'],
    ['João Gabriel', 'LAT', 58, 20, 23, 'Brasil', 'LD'],
    ['Matheus Trindade', 'VOL', 65, 30, 39, 'Brasil', 'VOL'],
    ['Marlon', 'VOL', 62, 36, 6, 'Brasil', 'VOL'],
    ['Índio', 'VOL', 62, 34, 5, 'Brasil', 'VOL'],
    ['Charles Raphael', 'VOL', 59, 31, 32, 'Brasil', 'VOL'],
    ['Raynan', 'VOL', 59, 25, 14, 'Brasil', 'VOL'],
    ['Pedro Vilhena', 'MEI', 65, 24, 30, 'Brasil', 'MC'],
    ['Gabriel Boschilia', 'MEI', 70, 30, 10, 'Brasil', 'MO'],
    ['Vinícius Diniz', 'MEI', 68, 27, 20, 'Brasil', 'MO'],
    ['Maxwell', 'ATA', 66, 31, 77, 'Brasil', 'PE'],
    ['Ángel Torres', 'ATA', 66, 26, 7, 'Colômbia', 'PD'],
    ['Udeh Clinton', 'ATA', 60, 24, 19, 'Nigéria', 'PD'],
    ['Dudu Mosconi', 'ATA', 59, 20, 28, 'Brasil', 'PD'],
    ['Rodrigo Rodrigues', 'ATA', 66, 26, 15, 'Brasil', 'CA'],
    ['Vinicius Mingotti', 'ATA', 65, 26, 9, 'Brasil', 'CA'],
    ['Pablo', 'ATA', 65, 34, 92, 'Brasil', 'CA'],
    ['Aylon', 'ATA', 63, 34, 11, 'Brasil', 'CA'],
  ],

  // === LONDRINA EC (28) — Técnico: Higo Magalhães ===
  lon: [
    ['Mauricio Kozlinski', 'GOL', 62, 35, 30, 'Brasil', 'GOL'],
    ['Luan Ribeiro', 'GOL', 59, 29, 1, 'Brasil', 'GOL'],
    ['Lucão', 'GOL', 57, 22, 24, 'Brasil', 'GOL'],
    ['Zanella', 'GOL', 57, 22, 12, 'Brasil', 'GOL'],
    ['Caio', 'ZAG', 62, 22, 44, 'Brasil', 'ZAG'],
    ['Wallace', 'ZAG', 60, 39, 4, 'Brasil', 'ZAG'],
    ['Guilherme Ferreira', 'ZAG', 59, 26, 3, 'Brasil', 'ZAG'],
    ['Maurício Mucuri', 'LAT', 65, 25, 16, 'Brasil', 'LE'],
    ['Rafael Monteiro', 'LAT', 61, 22, 6, 'Brasil', 'LE'],
    ['Arthur', 'LAT', 58, 32, 22, 'Brasil', 'LE'],
    ['Rafael Soares', 'LAT', 56, 22, 36, 'Brasil', 'LE'],
    ['André Dhominique', 'LAT', 64, 23, 13, 'Brasil', 'LD'],
    ['Jefferson', 'LAT', 59, 30, 2, 'Brasil', 'LD'],
    ['João Tavares', 'VOL', 63, 22, 32, 'Brasil', 'VOL'],
    ['Breno Santos', 'VOL', 59, 28, 5, 'Brasil', 'VOL'],
    ['Alison Silva', 'VOL', 59, 29, 15, 'Brasil', 'VOL'],
    ['Romano', 'MEI', 58, 32, 14, 'Brasil', 'MD'],
    ['Lucas Cardoso', 'MEI', 60, 26, 10, 'Brasil', 'MO'],
    ['Alexandre Pena', 'MEI', 57, 21, 20, 'Brasil', 'MO'],
    ['Herbert', 'ATA', 61, 27, 28, 'Brasil', 'PE'],
    ['Guilherme Cachoeira', 'ATA', 59, 24, 7, 'Brasil', 'PE'],
    ['Juninho', 'ATA', 57, 21, 18, 'Brasil', 'PE'],
    ['Athyrson', 'ATA', 57, 22, 19, 'Brasil', 'PE'],
    ['Fabricio', 'ATA', 57, 22, 21, 'Brasil', 'PE'],
    ['Pablo Dyego', 'ATA', 63, 32, 11, 'Brasil', 'PD'],
    ['Pedro Zenatti', 'ATA', 56, 20, 27, 'Brasil', 'PD'],
    ['William Bigode', 'ATA', 62, 40, 9, 'Brasil', 'CA'],
    ['João Andrade', 'ATA', 56, 20, 17, 'Brasil', 'CA'],
  ],

  // === MARINGÁ FC (29) — Técnico: Ivan Campanari ===
  mga: [
    ['Mateus', 'GOL', 61, 24, 1, 'Brasil', 'GOL'],
    ['Neto', 'GOL', 60, 31, 23, 'Brasil', 'GOL'],
    ['Romário', 'GOL', 59, 26, 12, 'Brasil', 'GOL'],
    ['Jesiel', 'ZAG', 64, 32, 3, 'Brasil', 'ZAG'],
    ['Ronald Carvalho', 'ZAG', 61, 26, 5, 'Brasil', 'ZAG'],
    ['Cauã Tavares', 'ZAG', 59, 22, 33, 'Brasil', 'ZAG'],
    ['Jonathan', 'ZAG', 60, 23, 4, 'Brasil', 'ZAG'],
    ['Keven', 'ZAG', 60, 24, 13, 'Brasil', 'ZAG'],
    ['Felipe', 'ZAG', 59, 22, 14, 'Brasil', 'ZAG'],
    ['Yuri', 'LAT', 64, 30, 18, 'Brasil', 'LE'],
    ['Thiago Rosa', 'LAT', 60, 24, 6, 'Brasil', 'LE'],
    ['Cristovam', 'LAT', 62, 36, 2, 'Brasil', 'LD'],
    ['Kelvi Gomes', 'VOL', 61, 24, 15, 'Brasil', 'VOL'],
    ['Paulinho', 'VOL', 61, 28, 25, 'Brasil', 'VOL'],
    ['Ibson', 'VOL', 59, 22, 22, 'Brasil', 'VOL'],
    ['Zé Vitor', 'MEI', 67, 26, 11, 'Brasil', 'MC'],
    ['Adeílson Maranhão', 'MEI', 61, 28, 8, 'Brasil', 'MC'],
    ['Danielzinho', 'MEI', 61, 24, 16, 'Brasil', 'MO'],
    ['Iago Santana', 'MEI', 61, 27, 17, 'Brasil', 'MO'],
    ['Bruno Cheron', 'MEI', 60, 22, 20, 'Brasil', 'MO'],
    ['Julio Rodrigues', 'ATA', 60, 25, 24, 'Brasil', 'PE'],
    ['Edison Negueba', 'ATA', 63, 26, 7, 'Brasil', 'PE'],
    ['Guilherme Pira', 'ATA', 62, 26, 10, 'Brasil', 'PE'],
    ['Ronald Camarão', 'ATA', 61, 26, 21, 'Brasil', 'PE'],
    ['Pedrinho', 'ATA', 60, 23, 19, 'Brasil', 'PE'],
    ['Robertinho', 'ATA', 62, 27, 27, 'Brasil', 'PD'],
    ['Giovane Gomez', 'ATA', 63, 31, 9, 'Brasil', 'CA'],
    ['Raí', 'ATA', 59, 22, 29, 'Brasil', 'CA'],
    ['Rian Patric', 'ATA', 58, 20, 30, 'Brasil', 'CA'],
  ],

  // === PARANÁ CLUBE (28) — Técnico: Tcheco ===
  prc: [
    ['Glauco', 'GOL', 61, 31, 1, 'Brasil', 'GOL'],
    ['Juliano Chade', 'GOL', 58, 28, 12, 'Brasil', 'GOL'],
    ['Vinicius Machado', 'GOL', 57, 26, 22, 'Brasil', 'GOL'],
    ['Cabral', 'GOL', 56, 25, 23, 'Brasil', 'GOL'],
    ['Matheus Barônio', 'GOL', 55, 23, 32, 'Brasil', 'GOL'],
    ['Vitão', 'ZAG', 63, 26, 3, 'Brasil', 'ZAG'],
    ['Luís Salazar', 'ZAG', 60, 32, 4, 'Colômbia', 'ZAG'],
    ['Bruno Dip', 'LAT', 58, 28, 6, 'Brasil', 'LE'],
    ['Alex Júnior', 'LAT', 56, 21, 16, 'Brasil', 'LE'],
    ['Luan Sales', 'LAT', 59, 25, 2, 'Brasil', 'LD'],
    ['Lucas Serafini', 'LAT', 58, 26, 13, 'Brasil', 'LD'],
    ['Arthur Yan', 'LAT', 56, 21, 26, 'Brasil', 'LD'],
    ['Mateus Santana', 'VOL', 59, 35, 5, 'Brasil', 'VOL'],
    ['Vini Guedes', 'VOL', 58, 27, 15, 'Brasil', 'VOL'],
    ['André Cardoso', 'VOL', 57, 23, 14, 'Brasil', 'VOL'],
    ['Vinícius Michelon', 'VOL', 57, 26, 17, 'Brasil', 'VOL'],
    ['Clayton', 'MEI', 58, 38, 8, 'Brasil', 'MC'],
    ['Gabriel Pfeifer', 'MEI', 56, 21, 18, 'Brasil', 'MC'],
    ['João Pedro', 'MEI', 59, 28, 20, 'Brasil', 'MO'],
    ['Elvis', 'MEI', 59, 30, 10, 'Brasil', 'MO'],
    ['Thiaguinho', 'MEI', 58, 27, 21, 'Brasil', 'MO'],
    ['Ruan Assis', 'ATA', 64, 22, 7, 'Brasil', 'PD'],
    ['João Lucas', 'ATA', 58, 26, 11, 'Brasil', 'PD'],
    ['Douglas Skilo', 'ATA', 59, 32, 19, 'Brasil', 'PD'],
    ['Ueslei Brito', 'ATA', 58, 31, 27, 'Brasil', 'PD'],
    ['Liliu', 'ATA', 59, 36, 9, 'Brasil', 'CA'],
    ['Samuel', 'ATA', 58, 26, 29, 'Brasil', 'CA'],
    ['Lucas Caniggia', 'ATA', 55, 21, 30, 'Brasil', 'CA'],
  ],

  // === AC PARANAVAÍ (32) — Técnico: Wanderley Júnior ===
  pr_pva: [
    ['César Tanaka', 'GOL', 55, 33, 1, 'Brasil', 'GOL'],
    ['Jean Silva', 'GOL', 54, 32, 12, 'Brasil', 'GOL'],
    ['Giovanni', 'GOL', 51, 21, 22, 'Brasil', 'GOL'],
    ['Matheus Almeida', 'GOL', 52, 29, 23, 'Brasil', 'GOL'],
    ['Renan Carvalho', 'ZAG', 52, 23, 3, 'Brasil', 'ZAG'],
    ['Vinicius Santana', 'ZAG', 58, 27, 4, 'Brasil', 'ZAG'],
    ['Yago Leonardo', 'ZAG', 53, 25, 13, 'Brasil', 'ZAG'],
    ['Pedro Miritz', 'ZAG', 53, 24, 14, 'Brasil', 'ZAG'],
    ['Edu Marcante', 'ZAG', 51, 20, 24, 'Brasil', 'ZAG'],
    ['Guilherme Dias', 'ZAG', 53, 27, 15, 'Brasil', 'ZAG'],
    ['Paulo Gustavo', 'ZAG', 51, 21, 25, 'Brasil', 'ZAG'],
    ['Kauan Henrique', 'ZAG', 52, 23, 26, 'Brasil', 'ZAG'],
    ['Caio Gomes', 'LAT', 53, 24, 6, 'Brasil', 'LE'],
    ['Gleidson Silva', 'LAT', 53, 29, 16, 'Brasil', 'LE'],
    ['Luiz Eduardo', 'LAT', 50, 18, 27, 'Brasil', 'LE'],
    ['Kauan Guedes', 'LAT', 52, 22, 2, 'Brasil', 'LD'],
    ['Breninho', 'LAT', 52, 23, 17, 'Brasil', 'LD'],
    ['Arthur Amorim', 'LAT', 53, 29, 28, 'Brasil', 'LD'],
    ['Miguel Vera', 'LAT', 51, 21, 29, 'Brasil', 'LD'],
    ['Luanderson', 'VOL', 55, 37, 5, 'Brasil', 'VOL'],
    ['Eduardo Barreto', 'VOL', 53, 27, 18, 'Brasil', 'VOL'],
    ['Cleverson', 'VOL', 54, 36, 8, 'Brasil', 'VOL'],
    ['Felipe Valdívia', 'MEI', 54, 26, 20, 'Brasil', 'MC'],
    ['Carlos Alberto', 'MEI', 55, 31, 10, 'Brasil', 'MO'],
    ['Kerlon', 'MEI', 51, 20, 21, 'Brasil', 'MO'],
    ['Thiaguinho', 'ATA', 54, 27, 7, 'Brasil', 'PE'],
    ['Andriw', 'ATA', 53, 25, 19, 'Brasil', 'PE'],
    ['Anderson Tanque', 'ATA', 55, 29, 11, 'Brasil', 'PD'],
    ['Lucas Soares', 'ATA', 51, 21, 30, 'Brasil', 'PD'],
    ['Eberth', 'ATA', 59, 23, 9, 'Brasil', 'CA'],
    ['Marcos Paulo', 'ATA', 53, 23, 31, 'Brasil', 'CA'],
    ['Robinho', 'ATA', 53, 22, 32, 'Brasil', 'CA'],
  ],

  // === AZURIZ FC (31) — Técnico: Marcelo Cabo ===
  azu: [
    ['Vinícius', 'GOL', 58, 29, 1, 'Brasil', 'GOL'],
    ['Brenno Klippel', 'GOL', 55, 23, 12, 'Brasil', 'GOL'],
    ['Gabriel Buzzetto', 'GOL', 55, 24, 22, 'Brasil', 'GOL'],
    ['Denilson', 'ZAG', 59, 31, 3, 'Brasil', 'ZAG'],
    ['Bruno Gonçalves', 'ZAG', 57, 29, 4, 'Brasil', 'ZAG'],
    ['Índio', 'ZAG', 56, 22, 13, 'Brasil', 'ZAG'],
    ['Paulo Fales', 'ZAG', 56, 27, 14, 'Brasil', 'ZAG'],
    ['Ryan Couto', 'ZAG', 54, 21, 23, 'Brasil', 'ZAG'],
    ['Freddy Castañeda', 'ZAG', 54, 21, 24, 'Colômbia', 'ZAG'],
    ['Lauan', 'LAT', 55, 22, 6, 'Brasil', 'LE'],
    ['Wesley Costa', 'LAT', 55, 22, 16, 'Brasil', 'LE'],
    ['Afonso Martins', 'LAT', 54, 21, 26, 'Portugal', 'LE'],
    ['Lucas Taylor', 'LAT', 62, 31, 2, 'Brasil', 'LD'],
    ['Kaike Laurentino', 'LAT', 55, 22, 15, 'Brasil', 'LD'],
    ['Higor', 'LAT', 54, 22, 25, 'Brasil', 'LD'],
    ['Ralf', 'VOL', 60, 42, 5, 'Brasil', 'VOL'],
    ['Natan Souza', 'VOL', 57, 29, 17, 'Brasil', 'VOL'],
    ['Gabriel Zeca', 'VOL', 56, 24, 18, 'Brasil', 'VOL'],
    ['Guilherme', 'VOL', 54, 21, 27, 'Brasil', 'VOL'],
    ['Dener', 'MEI', 58, 34, 8, 'Brasil', 'MC'],
    ['Lukas König', 'MEI', 56, 24, 10, 'Argentina', 'MO'],
    ['Pedrinho', 'MEI', 56, 24, 20, 'Brasil', 'MO'],
    ['Ricardo Lopes', 'ATA', 59, 36, 11, 'Brasil', 'PE'],
    ['Leo Guerra', 'ATA', 56, 23, 19, 'Brasil', 'PE'],
    ['Lucas Santos', 'ATA', 54, 21, 21, 'Brasil', 'PE'],
    ['Marquinhos', 'ATA', 54, 21, 28, 'Brasil', 'PE'],
    ['Kauã Giancler', 'ATA', 54, 22, 29, 'Brasil', 'PE'],
    ['Renyer', 'ATA', 58, 23, 7, 'Brasil', 'PD'],
    ['Matheus Alemão', 'ATA', 56, 24, 9, 'Brasil', 'CA'],
    ['Rafael Nadal', 'ATA', 54, 21, 30, 'Brasil', 'CA'],
    ['Luizão', 'ATA', 53, 20, 31, 'Brasil', 'CA'],
  ],

  // === INDEPENDENTE SÃO JOSEENSE (28) — Técnico: Dirceu Wiggers ===
  sjs: [
    ['Valentino Quintero', 'GOL', 60, 23, 1, 'Argentina', 'GOL'],
    ['Márcio', 'GOL', 54, 21, 12, 'Brasil', 'GOL'],
    ['Heitor', 'ZAG', 56, 37, 3, 'Brasil', 'ZAG'],
    ['Roberto', 'ZAG', 56, 28, 4, 'Brasil', 'ZAG'],
    ['William Rocha', 'ZAG', 57, 37, 36, 'Brasil', 'ZAG'],
    ['Caio César', 'ZAG', 56, 37, 13, 'Brasil', 'ZAG'],
    ['Rafael Carvalho', 'ZAG', 55, 29, 14, 'Brasil', 'ZAG'],
    ['Bernardo Rodrigues', 'ZAG', 54, 21, 15, 'Brasil', 'ZAG'],
    ['Eduardo Montini', 'ZAG', 54, 22, 16, 'Brasil', 'ZAG'],
    ['Pedrinho', 'LAT', 56, 26, 6, 'Brasil', 'LE'],
    ['Leonardo', 'LAT', 53, 18, 41, 'Brasil', 'LE'],
    ['Líbano', 'LAT', 57, 37, 22, 'Brasil', 'LD'],
    ['Lucas Bauru', 'LAT', 55, 23, 2, 'Brasil', 'LD'],
    ['Samuel', 'VOL', 56, 27, 8, 'Brasil', 'VOL'],
    ['Marlon', 'VOL', 56, 29, 17, 'Brasil', 'VOL'],
    ['Carlos Manuel', 'VOL', 56, 26, 18, 'Brasil', 'VOL'],
    ['Felipe Vieira', 'VOL', 55, 23, 5, 'Brasil', 'VOL'],
    ['Brian Carvalho', 'VOL', 55, 23, 27, 'Brasil', 'VOL'],
    ['Kawan Gabriel', 'MEI', 55, 24, 88, 'Brasil', 'MC'],
    ['Juliano', 'MEI', 57, 31, 10, 'Brasil', 'MO'],
    ['David Lustosa', 'MEI', 56, 33, 20, 'Brasil', 'MO'],
    ['Adailson', 'ATA', 56, 30, 7, 'Brasil', 'PE'],
    ['Elias Carioca', 'ATA', 56, 27, 19, 'Brasil', 'PE'],
    ['Geraldo', 'ATA', 58, 35, 21, 'Angola', 'PD'],
    ['Niltinho', 'ATA', 58, 33, 30, 'Brasil', 'PD'],
    ['Patrick Leonardo', 'ATA', 56, 36, 9, 'Brasil', 'CA'],
    ['Danilo Mariotto', 'ATA', 57, 30, 29, 'Brasil', 'CA'],
    ['Lucas Gaúcho', 'ATA', 57, 35, 11, 'Brasil', 'CA'],
  ],

  // === CIANORTE FC (32) — Técnico: Junior Lopes ===
  cia: [
    ['Deivity', 'GOL', 60, 35, 1, 'Brasil', 'GOL'],
    ['Igor', 'GOL', 57, 37, 12, 'Brasil', 'GOL'],
    ['Felipe Leo', 'GOL', 54, 21, 22, 'Brasil', 'GOL'],
    ['Diego Santos', 'GOL', 55, 25, 23, 'Brasil', 'GOL'],
    ['Gabriel Almeida', 'ZAG', 58, 24, 3, 'Brasil', 'ZAG'],
    ['Bruninho', 'ZAG', 54, 20, 4, 'Brasil', 'ZAG'],
    ['Nicolas Dutra', 'ZAG', 54, 21, 13, 'Brasil', 'ZAG'],
    ['Diogo Marezi', 'ZAG', 54, 21, 14, 'Brasil', 'ZAG'],
    ['Evilazaro', 'ZAG', 53, 19, 24, 'Brasil', 'ZAG'],
    ['Fernando Brito', 'LAT', 57, 25, 6, 'Brasil', 'LE'],
    ['Adryel', 'LAT', 55, 23, 16, 'Brasil', 'LE'],
    ['Gustavo Braga', 'LAT', 55, 24, 25, 'Brasil', 'LE'],
    ['Gustavo Silveira', 'LAT', 55, 24, 26, 'Brasil', 'LE'],
    ['Pedro Ivo', 'LAT', 56, 22, 2, 'Brasil', 'LD'],
    ['Scottini', 'LAT', 55, 22, 15, 'Brasil', 'LD'],
    ['Nicolas Rizzardi', 'LAT', 54, 20, 27, 'Brasil', 'LD'],
    ['Arthur Rafael', 'VOL', 54, 19, 17, 'Brasil', 'VOL'],
    ['Pedro Matielo', 'VOL', 57, 25, 5, 'Brasil', 'VOL'],
    ['Netto', 'MEI', 54, 19, 18, 'Brasil', 'MC'],
    ['Nagi Kawatani', 'MEI', 58, 23, 8, 'Japão', 'MC'],
    ['Kayky Alves', 'MEI', 56, 23, 20, 'Brasil', 'MO'],
    ['Brenner', 'MEI', 58, 26, 10, 'Brasil', 'MO'],
    ['Luiz Fernando', 'ATA', 58, 28, 7, 'Brasil', 'PE'],
    ['Anderson Cordeiro', 'ATA', 58, 28, 11, 'Brasil', 'PE'],
    ['Bruno Dentinho', 'ATA', 56, 25, 19, 'Brasil', 'PE'],
    ['Reifit', 'ATA', 57, 25, 21, 'Brasil', 'PD'],
    ['Emerson Tucão', 'ATA', 58, 24, 9, 'Brasil', 'CA'],
    ['Pedoca', 'ATA', 55, 24, 28, 'Brasil', 'CA'],
    ['Venício Cascais', 'ATA', 56, 28, 29, 'Brasil', 'CA'],
    ['Maurício', 'ATA', 55, 23, 30, 'Brasil', 'CA'],
    ['Carlito Thiago', 'ATA', 54, 21, 31, 'Brasil', 'CA'],
    ['Ryan de Paula', 'ATA', 53, 18, 32, 'Brasil', 'CA'],
  ],

  // === FC CASCAVEL (31) — Técnico: William Campos ===
  cas: [
    ['Sidnei', 'GOL', 58, 23, 1, 'Brasil', 'GOL'],
    ['André Luiz', 'GOL', 59, 30, 12, 'Brasil', 'GOL'],
    ['Luciano', 'GOL', 55, 20, 22, 'Brasil', 'GOL'],
    ['Geovane', 'ZAG', 59, 30, 3, 'Brasil', 'ZAG'],
    ['Luiz Fernando', 'ZAG', 58, 31, 4, 'Brasil', 'ZAG'],
    ['Zé Rodrigues', 'ZAG', 55, 21, 13, 'Brasil', 'ZAG'],
    ['Ian Barreto', 'LAT', 57, 30, 6, 'Brasil', 'LE'],
    ['Paim', 'LAT', 56, 25, 16, 'Brasil', 'LE'],
    ['Camargo', 'LAT', 57, 25, 2, 'Brasil', 'LD'],
    ['Cleiton', 'LAT', 55, 22, 14, 'Brasil', 'LD'],
    ['Allan Christian', 'VOL', 58, 32, 5, 'Brasil', 'VOL'],
    ['Bruno Camilo', 'VOL', 58, 28, 8, 'Brasil', 'VOL'],
    ['Vanderlei', 'VOL', 55, 22, 15, 'Brasil', 'VOL'],
    ['Antony', 'VOL', 55, 21, 17, 'Brasil', 'VOL'],
    ['Pedrinho', 'VOL', 55, 21, 18, 'Brasil', 'VOL'],
    ['Yan Burin', 'VOL', 56, 26, 23, 'Brasil', 'VOL'],
    ['Vitor Amaral', 'VOL', 55, 21, 24, 'Brasil', 'VOL'],
    ['Choco', 'MEI', 56, 21, 25, 'Brasil', 'MC'],
    ['Brendon Sobral', 'MEI', 57, 24, 20, 'Brasil', 'MO'],
    ['Willian Santos', 'MEI', 57, 27, 26, 'Brasil', 'MO'],
    ['Rafael Mineiro', 'MEI', 58, 35, 10, 'Brasil', 'MO'],
    ['Kauhe Galdino', 'MEI', 55, 21, 27, 'Brasil', 'MO'],
    ['Gustavo Amaro', 'MEI', 54, 20, 28, 'Brasil', 'MO'],
    ['Emerson', 'ATA', 56, 24, 19, 'Brasil', 'PE'],
    ['Vitor Saci', 'ATA', 57, 28, 11, 'Brasil', 'PE'],
    ['Caio Rangel', 'ATA', 59, 30, 7, 'Brasil', 'PD'],
    ['Haruna Hassan', 'ATA', 56, 22, 21, 'Nigéria', 'PD'],
    ['Léo Porfírio', 'ATA', 55, 21, 29, 'Brasil', 'PD'],
    ['Andrés Molinas', 'ATA', 57, 24, 30, 'Paraguai', 'PD'],
    ['Cirilo', 'ATA', 58, 24, 9, 'Brasil', 'CA'],
    ['Guilherme Pinheiro', 'ATA', 54, 21, 31, 'Brasil', 'CA'],
  ],

  // === FOZ DO IGUAÇU FC (30) — Técnico: Ageu Gonçalves ===
  pr_foz: [
    ['André Junio', 'GOL', 58, 26, 1, 'Brasil', 'GOL'],
    ['Addi Henrique', 'GOL', 54, 22, 12, 'Brasil', 'GOL'],
    ['Kauã Gomes', 'GOL', 54, 22, 22, 'Brasil', 'GOL'],
    ['Pedro Elias', 'ZAG', 53, 18, 23, 'Brasil', 'ZAG'],
    ['Flávio Ramos', 'ZAG', 58, 32, 3, 'Brasil', 'ZAG'],
    ['Filipe Alves', 'ZAG', 57, 33, 4, 'Brasil', 'ZAG'],
    ['Thyller Gabriel', 'ZAG', 55, 24, 13, 'Brasil', 'ZAG'],
    ['Emanuel', 'ZAG', 55, 23, 14, 'Brasil', 'ZAG'],
    ['Tiago Troleze', 'ZAG', 55, 23, 15, 'Brasil', 'ZAG'],
    ['Renato', 'ZAG', 54, 22, 24, 'Brasil', 'ZAG'],
    ['Adilson Júnior', 'ZAG', 55, 22, 25, 'Brasil', 'ZAG'],
    ['Rubens', 'LAT', 56, 28, 6, 'Brasil', 'LE'],
    ['David', 'LAT', 54, 21, 16, 'Brasil', 'LE'],
    ['Felipe Muczfeldt', 'LAT', 55, 24, 2, 'Brasil', 'LD'],
    ['Júlio César', 'LAT', 56, 26, 17, 'Brasil', 'LD'],
    ['Leylon', 'VOL', 57, 32, 5, 'Brasil', 'VOL'],
    ['Nikolas Sena', 'VOL', 55, 25, 18, 'Brasil', 'VOL'],
    ['Bino', 'VOL', 56, 26, 26, 'Brasil', 'VOL'],
    ['Carlos Alberto', 'MEI', 58, 38, 8, 'Brasil', 'MC'],
    ['Henrique', 'MEI', 54, 21, 27, 'Brasil', 'MC'],
    ['Alan', 'MEI', 55, 25, 28, 'Brasil', 'MD'],
    ['Leonardo Tiba', 'MEI', 55, 23, 20, 'Brasil', 'MO'],
    ['Japa', 'MEI', 57, 24, 10, 'Brasil', 'MO'],
    ['Guga Maia', 'MEI', 54, 21, 29, 'Brasil', 'MO'],
    ['Wellington', 'MEI', 54, 21, 30, 'Brasil', 'MO'],
    ['Kaká', 'ATA', 56, 24, 7, 'Brasil', 'PE'],
    ['Marco Uberaba', 'ATA', 56, 26, 9, 'Brasil', 'CA'],
    ['Tiago Novaes', 'ATA', 53, 19, 19, 'Brasil', 'CA'],
    ['Pablo', 'ATA', 55, 21, 21, 'Brasil', 'CA'],
    ['Daniel Adisa', 'ATA', 57, 21, 11, 'Nigéria', 'CA'],
  ],
};

export interface ParanaRosterBuilderDeps {
  createPlayer: (
    id: string,
    name: string,
    position: DetailedRole,
    overall: number,
    age: number,
    shirtNumber: number,
    isStarter: boolean,
    isSubstitute: boolean,
    specialSkill?: string,
    clubCountry?: string,
    nationality?: string,
    clubContext?: {
      id?: string;
      division?: Club['division'];
      reputation?: number;
      country?: string;
      europeanLeagueId?: Club['europeanLeagueId'];
      southAmericanLeagueId?: Club['southAmericanLeagueId'];
      worldLeagueId?: Club['worldLeagueId'];
    }
  ) => Player;
  buildDefaultTactics: (squad: Player[]) => Partial<Club['tactics']>;
  normalizeBalancedLineup: (squad: Player[]) => Player[];
}

/**
 * Aplica os elencos e técnicos de 2027 para os 12 clubes do Campeonato Paranaense.
 */
export function applyParana2027RostersAndManagers(
  clubs: Club[],
  deps: ParanaRosterBuilderDeps
): Club[] {
  return clubs.map((club) => {
    const tuples = PARANA_2027_ROSTERS[club.id];
    const managerName = PARANA_2027_MANAGERS[club.id];
    if (!tuples && !managerName) return club;

    if (!tuples) {
      return {
        ...club,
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
        `${club.id}_pr27_${idx + 1}_${num}`,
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
