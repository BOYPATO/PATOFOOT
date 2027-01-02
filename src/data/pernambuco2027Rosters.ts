import { Club, DetailedRole, Division, Player } from '../types/game';

export const PERNAMBUCO_2027_ROSTERS_VERSION = 1;

export type PernambucoPlayerTuple = [
  name: string,
  role: DetailedRole,
  overall: number,
  age: number,
  shirtNumber: number,
  nationality: string,
  pitchRoleCode?: string
];

/**
 * Técnicos confirmados pela FPF para o Turno Frevo do Campeonato Pernambucano 2027.
 */
export const PERNAMBUCO_2027_MANAGERS: Record<string, string> = {
  spo: 'Fábio Matias',
  nau: 'Bruno Pivetti',
  stc: 'Zé Ricardo',
  ret: 'Roberto Fernandes',
  dec: 'Dico Woolley',
  cen: 'Ítallo Anderson',
  pet: 'Pedro Manta',
  mgy: 'Maurício Ramos',
  pe_vit: 'Jamesson Andrade',
  pe_ibi: 'Jean Conca',
};

/**
 * Elencos atualizados dos 10 clubes do Campeonato Pernambucano 2027
 * (a partir de PERNAMBUCO_6a5f949f.txt, com nomes traduzidos automaticamente corrigidos).
 */
export const PERNAMBUCO_2027_ROSTERS: Record<string, PernambucoPlayerTuple[]> = {
  // === SPORT RECIFE (24) — Técnico: Fábio Matias ===
  spo: [
    ['Thiago Couto', 'GOL', 67, 27, 26, 'Brasil', 'GOL'],
    ['Brenno', 'GOL', 65, 27, 21, 'Brasil', 'GOL'],
    ['Denis', 'GOL', 60, 39, 12, 'Brasil', 'GOL'],
    ['Marcelo Ajul', 'ZAG', 67, 24, 3, 'Brasil', 'ZAG'],
    ['Habraão', 'ZAG', 66, 25, 28, 'Brasil', 'ZAG'],
    ['Ramon Menezes', 'ZAG', 64, 31, 4, 'Brasil', 'ZAG'],
    ['Matheus Baraka', 'ZAG', 61, 23, 40, 'Brasil', 'ZAG'],
    ['Patrick', 'ZAG', 60, 21, 63, 'Brasil', 'ZAG'],
    ['Felipe', 'LAT', 66, 29, 60, 'Brasil', 'LE'],
    ['Augusto Pucci', 'LAT', 68, 19, 68, 'Brasil', 'LD'],
    ['Matheus Alexandre', 'LAT', 66, 27, 2, 'Brasil', 'LD'],
    ['Pedro Martins', 'VOL', 65, 26, 5, 'Brasil', 'VOL'],
    ['William Oliveira', 'VOL', 64, 33, 29, 'Brasil', 'VOL'],
    ['Luciano', 'VOL', 61, 23, 15, 'Brasil', 'VOL'],
    ['Fernando Sobral', 'MEI', 69, 32, 88, 'Brasil', 'MC'],
    ['Fábio Matheus', 'MEI', 65, 23, 47, 'Brasil', 'MC'],
    ['Juan Alano', 'MEI', 66, 30, 8, 'Brasil', 'MD'],
    ['Kervin Andrade', 'MEI', 68, 21, 80, 'Venezuela', 'MO'],
    ['Diego Hernández', 'ATA', 69, 26, 20, 'Uruguai', 'PE'],
    ['Carlos Alberto', 'ATA', 68, 24, 11, 'Brasil', 'PE'],
    ['Christian Barletta', 'ATA', 72, 25, 30, 'Brasil', 'PD'],
    ['Rodrigo Atencio', 'ATA', 69, 24, 7, 'Argentina', 'PD'],
    ['Gustavo Coutinho', 'ATA', 70, 27, 9, 'Brasil', 'CA'],
    ['Neto Pessoa', 'ATA', 64, 32, 19, 'Brasil', 'CA'],
  ],

  // === CLUBE NÁUTICO CAPIBARIBE (33) — Técnico: Bruno Pivetti ===
  nau: [
    ['Muriel', 'GOL', 62, 39, 1, 'Brasil', 'GOL'],
    ['Renan Bragança', 'GOL', 59, 29, 12, 'Brasil', 'GOL'],
    ['Leão', 'GOL', 58, 22, 31, 'Brasil', 'GOL'],
    ['Anderson', 'ZAG', 64, 31, 4, 'Brasil', 'ZAG'],
    ['Betão', 'ZAG', 64, 27, 3, 'Brasil', 'ZAG'],
    ['Yan Souto', 'ZAG', 61, 25, 13, 'Brasil', 'ZAG'],
    ['Felipe Santana', 'ZAG', 59, 21, 33, 'Brasil', 'ZAG'],
    ['João Victor', 'ZAG', 60, 24, 44, 'Brasil', 'ZAG'],
    ['Ryan Carlos', 'LAT', 63, 24, 6, 'Brasil', 'LE'],
    ['Igor Fernandes', 'LAT', 62, 34, 23, 'Brasil', 'LE'],
    ['Luiz Paulo', 'LAT', 60, 33, 60, 'Brasil', 'LE'],
    ['Zeca', 'LAT', 65, 32, 17, 'Brasil', 'LD'],
    ['Matheus Ribeiro', 'LAT', 62, 33, 14, 'Brasil', 'LD'],
    ['Luiz Felipe', 'LAT', 62, 28, 27, 'Brasil', 'LD'],
    ['Arnaldo', 'LAT', 60, 34, 2, 'Brasil', 'LD'],
    ['Samuel', 'VOL', 66, 22, 41, 'Brasil', 'VOL'],
    ['Wenderson', 'VOL', 64, 28, 8, 'Brasil', 'VOL'],
    ['André Lima', 'VOL', 63, 26, 20, 'Brasil', 'VOL'],
    ['Marco Antônio', 'VOL', 62, 26, 25, 'Brasil', 'VOL'],
    ['Enzo', 'VOL', 62, 23, 28, 'Brasil', 'VOL'],
    ['Léo Oliveira', 'VOL', 61, 30, 15, 'Brasil', 'VOL'],
    ['Auremir', 'VOL', 61, 35, 5, 'Brasil', 'VOL'],
    ['Jean Carlos', 'MEI', 65, 34, 10, 'Brasil', 'MO'],
    ['Caio Soares', 'MEI', 59, 21, 88, 'Brasil', 'MO'],
    ['Benjamin Borasi', 'ATA', 64, 29, 24, 'Argentina', 'PD'],
    ['Ronald', 'ATA', 60, 29, 11, 'Brasil', 'PD'],
    ['Kleiton Pego', 'ATA', 60, 27, 21, 'Brasil', 'PD'],
    ['Paulinho', 'ATA', 59, 24, 22, 'Brasil', 'PD'],
    ['Danielzinho', 'ATA', 60, 26, 78, 'Brasil', 'PD'],
    ['Lucas Rian', 'ATA', 62, 26, 7, 'Brasil', 'SA'],
    ['Kauã Maranhão', 'ATA', 66, 22, 19, 'Brasil', 'CA'],
    ['Luiz Claudio', 'ATA', 65, 21, 16, 'Brasil', 'CA'],
    ['Caio Dantas', 'ATA', 64, 33, 9, 'Brasil', 'CA'],
  ],

  // === SANTA CRUZ FC (32) — Técnico: Zé Ricardo ===
  stc: [
    ['Matheus Albino', 'GOL', 64, 31, 1, 'Brasil', 'GOL'],
    ['Felipe Alves', 'GOL', 61, 38, 12, 'Brasil', 'GOL'],
    ['Gabriel Mesquita', 'GOL', 60, 28, 22, 'Brasil', 'GOL'],
    ['Gabriel Souza', 'GOL', 59, 22, 25, 'Brasil', 'GOL'],
    ['Thiago Henrique', 'GOL', 58, 23, 30, 'Brasil', 'GOL'],
    ['Ricardo Graça', 'ZAG', 65, 29, 3, 'Brasil', 'ZAG'],
    ['Ricardo Silva', 'ZAG', 63, 34, 4, 'Brasil', 'ZAG'],
    ['William Alves', 'ZAG', 60, 39, 13, 'Brasil', 'ZAG'],
    ['Jefferson Bahia', 'ZAG', 60, 34, 14, 'Brasil', 'ZAG'],
    ['Ruan Robert', 'ZAG', 58, 23, 24, 'Brasil', 'ZAG'],
    ['Sávio', 'LAT', 64, 31, 6, 'Brasil', 'LE'],
    ['Guilherme', 'LAT', 62, 36, 16, 'Brasil', 'LE'],
    ['Zé Mário', 'LAT', 60, 34, 26, 'Brasil', 'LE'],
    ['Igor Inocêncio', 'LAT', 64, 28, 2, 'Brasil', 'LD'],
    ['Thiago Ennes', 'LAT', 60, 30, 15, 'Brasil', 'LD'],
    ['André', 'VOL', 60, 28, 5, 'Brasil', 'VOL'],
    ['Arilson', 'VOL', 61, 33, 8, 'Brasil', 'VOL'],
    ['Leo Costa', 'VOL', 60, 31, 17, 'Brasil', 'VOL'],
    ['Fernandinho', 'VOL', 59, 23, 28, 'Brasil', 'VOL'],
    ['João Vitor', 'MEI', 67, 28, 18, 'Brasil', 'MC'],
    ['Kauan Lindes', 'MEI', 65, 23, 20, 'Brasil', 'MO'],
    ['Régis', 'MEI', 62, 34, 10, 'Brasil', 'MO'],
    ['André Bava', 'ATA', 67, 29, 11, 'Brasil', 'PE'],
    ['Renato', 'ATA', 60, 36, 21, 'Brasil', 'PE'],
    ['Everaldo', 'ATA', 61, 32, 23, 'Brasil', 'PE'],
    ['Renan Henrique', 'ATA', 60, 29, 27, 'Brasil', 'PE'],
    ['Vini Hora', 'ATA', 58, 21, 31, 'Brasil', 'PE'],
    ['Hélio Borges', 'ATA', 62, 26, 7, 'Brasil', 'PD'],
    ['Robinho', 'ATA', 60, 31, 19, 'Brasil', 'PD'],
    ['Ariel Nahuelpán', 'ATA', 61, 39, 9, 'Argentina', 'CA'],
    ['Eron', 'ATA', 61, 28, 29, 'Brasil', 'CA'],
    ['Alex Sandro', 'ATA', 60, 31, 32, 'Brasil', 'CA'],
  ],

  // === RETRÔ FC BRASIL (28) — Técnico: Roberto Fernandes ===
  ret: [
    ['Darley', 'GOL', 61, 37, 1, 'Brasil', 'GOL'],
    ['Paulo Ricardo', 'GOL', 59, 30, 12, 'Brasil', 'GOL'],
    ['Jefferson Paulino', 'GOL', 61, 35, 22, 'Brasil', 'GOL'],
    ['Dankler', 'ZAG', 62, 34, 3, 'Brasil', 'ZAG'],
    ['Rayan Ribeiro', 'ZAG', 59, 30, 4, 'Brasil', 'ZAG'],
    ['Guilherme Marques', 'ZAG', 57, 24, 13, 'Brasil', 'ZAG'],
    ['Renilson', 'ZAG', 58, 27, 14, 'Brasil', 'ZAG'],
    ['Leo Paraíso', 'ZAG', 58, 26, 15, 'Brasil', 'ZAG'],
    ['Diego Matos', 'LAT', 59, 29, 6, 'Brasil', 'LE'],
    ['David Gabriel', 'LAT', 58, 29, 16, 'Brasil', 'LE'],
    ['David Júnior', 'LAT', 58, 32, 2, 'Brasil', 'LD'],
    ['Israel', 'LAT', 59, 33, 18, 'Brasil', 'LD'],
    ['Ricardo Luz', 'LAT', 59, 31, 20, 'Brasil', 'LD'],
    ['Kayque', 'VOL', 65, 26, 8, 'Brasil', 'VOL'],
    ['Kadi', 'VOL', 61, 31, 5, 'Brasil', 'VOL'],
    ['Aruá', 'VOL', 59, 30, 19, 'Brasil', 'VOL'],
    ['Kevin Rivas', 'VOL', 57, 22, 21, 'Colômbia', 'VOL'],
    ['Gustavo Oliveira', 'VOL', 58, 26, 23, 'Brasil', 'VOL'],
    ['Luiz Henrique', 'MEI', 62, 29, 7, 'Brasil', 'MO'],
    ['Diego Guerra', 'MEI', 56, 20, 17, 'Brasil', 'MO'],
    ['Tales', 'ATA', 60, 28, 11, 'Brasil', 'PE'],
    ['Fernandinho', 'ATA', 62, 41, 10, 'Brasil', 'PE'],
    ['Thiaguinho', 'ATA', 59, 28, 24, 'Brasil', 'PE'],
    ['Douglas', 'ATA', 58, 27, 25, 'Brasil', 'PE'],
    ['Vitinho', 'ATA', 59, 29, 26, 'Brasil', 'PD'],
    ['Jefferson', 'ATA', 58, 28, 27, 'Brasil', 'PD'],
    ['Neemias', 'ATA', 63, 26, 9, 'Brasil', 'CA'],
    ['Bruno Marques', 'ATA', 61, 27, 29, 'Brasil', 'CA'],
  ],

  // === DECISÃO FC (37) — Técnico: Dico Woolley ===
  dec: [
    ['Matheus Cabral', 'GOL', 59, 28, 1, 'Brasil', 'GOL'],
    ['Mateus Raffler', 'GOL', 57, 26, 12, 'Brasil', 'GOL'],
    ['Deivid Andrade', 'GOL', 54, 21, 22, 'Brasil', 'GOL'],
    ['Adriel', 'GOL', 54, 22, 23, 'Brasil', 'GOL'],
    ['Breno Lima', 'GOL', 53, 20, 30, 'Brasil', 'GOL'],
    ['José Guilherme', 'ZAG', 52, 18, 31, 'Brasil', 'ZAG'],
    ['Gabriel Recife', 'ZAG', 59, 28, 3, 'Brasil', 'ZAG'],
    ['Carlos Henrique', 'ZAG', 56, 23, 4, 'Brasil', 'ZAG'],
    ['Thiago Jesus', 'ZAG', 56, 24, 13, 'Brasil', 'ZAG'],
    ['Pedrão', 'ZAG', 56, 24, 14, 'Brasil', 'ZAG'],
    ['João Rafael', 'ZAG', 56, 24, 15, 'Brasil', 'ZAG'],
    ['Ricardo Batista', 'ZAG', 56, 25, 24, 'Brasil', 'ZAG'],
    ['Meykson', 'ZAG', 53, 20, 25, 'Brasil', 'ZAG'],
    ['Gilmar', 'LAT', 59, 33, 6, 'Brasil', 'LE'],
    ['Luca Caio', 'LAT', 56, 25, 2, 'Brasil', 'LD'],
    ['Marolla', 'LAT', 56, 24, 16, 'Brasil', 'LD'],
    ['Rodrigo Gueti', 'LAT', 53, 20, 26, 'Brasil', 'LD'],
    ['Zé Augusto', 'VOL', 59, 28, 5, 'Brasil', 'VOL'],
    ['Dayvisson', 'VOL', 56, 23, 17, 'Brasil', 'VOL'],
    ['Gustavo Baiano', 'VOL', 53, 20, 27, 'Brasil', 'VOL'],
    ['Danillo', 'VOL', 55, 22, 28, 'Brasil', 'VOL'],
    ['Hudson Lino', 'MEI', 53, 20, 29, 'Brasil', 'MC'],
    ['Cailan', 'MEI', 53, 20, 32, 'Brasil', 'MC'],
    ['Alessandro', 'VOL', 55, 23, 18, 'Brasil', 'VOL'],
    ['Henrique', 'MEI', 55, 22, 8, 'Brasil', 'MC'],
    ['Lelê', 'MEI', 60, 36, 10, 'Brasil', 'MO'],
    ['Jhonn Jhonn', 'MEI', 55, 21, 20, 'Brasil', 'MO'],
    ['Arthur Cordouro', 'ATA', 57, 27, 11, 'Brasil', 'PE'],
    ['Mosquito', 'ATA', 57, 25, 21, 'Brasil', 'PE'],
    ['Jean Uba', 'ATA', 55, 22, 7, 'Brasil', 'PD'],
    ['Rodrigo Dias', 'ATA', 54, 21, 19, 'Brasil', 'PD'],
    ['Pedro Rodríguez', 'ATA', 62, 21, 9, 'Colômbia', 'CA'],
    ['Iarley', 'ATA', 56, 23, 33, 'Brasil', 'CA'],
    ['Paulo Victor', 'ATA', 56, 23, 34, 'Brasil', 'CA'],
    ['Rick', 'ATA', 53, 20, 35, 'Brasil', 'CA'],
    ['Joabe', 'ATA', 53, 20, 36, 'Brasil', 'CA'],
    ['Ruan Vieira', 'ATA', 56, 25, 37, 'Brasil', 'CA'],
  ],

  // === CENTRAL SC (33) — Técnico: Ítallo Anderson ===
  cen: [
    ['Milton Rafael', 'GOL', 60, 35, 1, 'Brasil', 'GOL'],
    ['Luiz Ricardo', 'GOL', 56, 24, 12, 'Brasil', 'GOL'],
    ['Luizão', 'ZAG', 60, 36, 3, 'Brasil', 'ZAG'],
    ['Hital Rogério', 'ZAG', 59, 38, 4, 'Brasil', 'ZAG'],
    ['Janelson', 'ZAG', 58, 30, 13, 'Brasil', 'ZAG'],
    ['Otávio Assis', 'ZAG', 57, 27, 14, 'Brasil', 'ZAG'],
    ['Nascimento', 'ZAG', 57, 28, 15, 'Brasil', 'ZAG'],
    ['Filipe Ramon', 'LAT', 58, 33, 6, 'Brasil', 'LE'],
    ['Vinício', 'LAT', 56, 26, 16, 'Brasil', 'LE'],
    ['Raphinha', 'LAT', 58, 33, 2, 'Brasil', 'LD'],
    ['Diego Almeida', 'LAT', 56, 23, 17, 'Brasil', 'LD'],
    ['Pedro Bambu', 'VOL', 60, 39, 5, 'Brasil', 'VOL'],
    ['Diego Aragão', 'VOL', 60, 40, 8, 'Brasil', 'VOL'],
    ['Henrique Silva', 'VOL', 58, 35, 18, 'Brasil', 'VOL'],
    ['Tauan', 'VOL', 58, 34, 19, 'Brasil', 'VOL'],
    ['Anderson', 'MEI', 57, 32, 20, 'Brasil', 'MC'],
    ['Borges', 'VOL', 56, 26, 21, 'Brasil', 'VOL'],
    ['Henrique Lucena', 'MEI', 54, 20, 22, 'Brasil', 'MC'],
    ['Alisson', 'VOL', 55, 23, 23, 'Brasil', 'VOL'],
    ['Jonathan Fernandes', 'MEI', 62, 31, 14, 'Brasil', 'MC'],
    ['Djavan', 'MEI', 58, 31, 24, 'Brasil', 'MC'],
    ['Esquerdinha', 'MEI', 60, 37, 10, 'Brasil', 'MO'],
    ['Júnior Timbó', 'MEI', 60, 36, 25, 'Brasil', 'MO'],
    ['Romário Valença', 'MEI', 57, 28, 26, 'Brasil', 'MO'],
    ['Emerson Bacas', 'MEI', 57, 32, 27, 'Brasil', 'MO'],
    ['Luizinho', 'ATA', 55, 21, 11, 'Brasil', 'PE'],
    ['Teles', 'ATA', 54, 20, 28, 'Brasil', 'PE'],
    ['Leandro Costa', 'ATA', 59, 41, 7, 'Brasil', 'PD'],
    ['Ruan', 'ATA', 56, 25, 29, 'Brasil', 'PD'],
    ['Michel', 'ATA', 58, 37, 30, 'Brasil', 'CA'],
    ['Rafael Ibiapino', 'ATA', 60, 34, 9, 'Brasil', 'CA'],
    ['Rodney', 'ATA', 57, 28, 31, 'Brasil', 'CA'],
    ['JP', 'ATA', 54, 20, 32, 'Brasil', 'CA'],
  ],

  // === PETROLINA SFC (32) — Técnico: Pedro Manta ===
  pet: [
    ['Hélio Breckenfeld', 'GOL', 53, 26, 1, 'Brasil', 'GOL'],
    ['Alessandro', 'GOL', 49, 21, 12, 'Brasil', 'GOL'],
    ['Felipe Barbosa', 'ZAG', 52, 28, 3, 'Brasil', 'ZAG'],
    ['Danilo Quipapá', 'ZAG', 56, 32, 4, 'Brasil', 'ZAG'],
    ['Geovani', 'ZAG', 52, 28, 13, 'Brasil', 'ZAG'],
    ['Júnior Sergipe', 'ZAG', 51, 27, 14, 'Brasil', 'ZAG'],
    ['Felype', 'ZAG', 48, 21, 15, 'Brasil', 'ZAG'],
    ['Romero', 'LAT', 50, 24, 6, 'Brasil', 'LE'],
    ['Alemão', 'VOL', 51, 25, 5, 'Brasil', 'VOL'],
    ['Anderson São João', 'VOL', 53, 35, 8, 'Brasil', 'VOL'],
    ['Kiko', 'VOL', 51, 28, 16, 'Brasil', 'VOL'],
    ['Jadiel', 'VOL', 51, 27, 17, 'Brasil', 'VOL'],
    ['Jefferson Pimpim', 'VOL', 52, 30, 18, 'Brasil', 'VOL'],
    ['Piauí', 'VOL', 49, 22, 19, 'Brasil', 'VOL'],
    ['Luiz Felipe', 'MEI', 48, 20, 20, 'Brasil', 'MC'],
    ['João Cássio', 'MEI', 50, 24, 21, 'Brasil', 'MC'],
    ['Didinho', 'MEI', 51, 25, 22, 'Brasil', 'MC'],
    ['Gustavo Cabelo', 'MEI', 50, 24, 23, 'Brasil', 'MC'],
    ['Igor', 'MEI', 51, 26, 24, 'Brasil', 'MD'],
    ['Leo Cotia', 'MEI', 53, 30, 10, 'Brasil', 'MO'],
    ['Bruce', 'MEI', 51, 26, 25, 'Brasil', 'MO'],
    ['Eduardo', 'MEI', 52, 28, 26, 'Brasil', 'MO'],
    ['Guila', 'MEI', 51, 26, 27, 'Brasil', 'MO'],
    ['Pablo', 'MEI', 51, 27, 28, 'Brasil', 'MO'],
    ['Nildo Petrolina', 'ATA', 54, 40, 11, 'Brasil', 'PE'],
    ['Adson', 'ATA', 51, 25, 7, 'Brasil', 'PD'],
    ['Yonder Silva', 'ATA', 53, 29, 9, 'Venezuela', 'CA'],
    ['Kaká', 'ATA', 53, 38, 19, 'Brasil', 'CA'],
    ['Mateus Café', 'ATA', 51, 27, 29, 'Brasil', 'CA'],
    ['Pedro Henrique', 'ATA', 52, 29, 30, 'Brasil', 'CA'],
    ['Gabriel Mamedio', 'ATA', 49, 22, 31, 'Brasil', 'CA'],
    ['Igor Ferreira', 'ATA', 50, 26, 32, 'Brasil', 'CA'],
  ],

  // === AA MAGUARY (31) — Técnico: Maurício Ramos ===
  mgy: [
    ['Leo Lopes', 'GOL', 57, 28, 1, 'Brasil', 'GOL'],
    ['Bruno Lopes', 'GOL', 55, 24, 12, 'Brasil', 'GOL'],
    ['Paulo Victor', 'GOL', 53, 22, 22, 'Brasil', 'GOL'],
    ['Pablo', 'GOL', 53, 22, 23, 'Brasil', 'GOL'],
    ['Keu', 'GOL', 58, 40, 24, 'Brasil', 'GOL'],
    ['Yan', 'ZAG', 57, 27, 3, 'Brasil', 'ZAG'],
    ['Arthur Edeson', 'ZAG', 56, 27, 4, 'Brasil', 'ZAG'],
    ['Mateus Henrique', 'ZAG', 56, 28, 13, 'Brasil', 'ZAG'],
    ['Raul Barbosa', 'ZAG', 53, 22, 14, 'Brasil', 'ZAG'],
    ['Luís Neto', 'ZAG', 52, 20, 15, 'Brasil', 'ZAG'],
    ['Rychelmy Rocha', 'LAT', 55, 24, 6, 'Brasil', 'LE'],
    ['Renilson', 'LAT', 54, 23, 16, 'Brasil', 'LE'],
    ['João Batista', 'LAT', 53, 22, 17, 'Brasil', 'LE'],
    ['Toty', 'LAT', 60, 35, 2, 'Brasil', 'LD'],
    ['Tiago Cametá', 'LAT', 59, 34, 18, 'Brasil', 'LD'],
    ['Rhuan Rodrigues', 'LAT', 56, 27, 19, 'Brasil', 'LD'],
    ['Deyvson', 'LAT', 54, 24, 20, 'Brasil', 'LD'],
    ['Jason', 'LAT', 54, 24, 21, 'Brasil', 'LD'],
    ['Ítalo', 'VOL', 55, 24, 5, 'Brasil', 'VOL'],
    ['Jonathan Lima', 'VOL', 55, 24, 8, 'Brasil', 'VOL'],
    ['Richardson', 'VOL', 53, 22, 25, 'Brasil', 'VOL'],
    ['Breno Santos', 'VOL', 52, 21, 26, 'Brasil', 'VOL'],
    ['Memo', 'MEI', 60, 38, 10, 'Brasil', 'MO'],
    ['Alejandro Santana Viniegra', 'MEI', 56, 24, 27, 'México', 'MO'],
    ['Lucas Paraíba', 'MEI', 58, 28, 28, 'Brasil', 'MO'],
    ['Bruno Vinicius', 'MEI', 55, 24, 29, 'Brasil', 'MO'],
    ['Felipe Redaelli', 'MEI', 54, 23, 30, 'Brasil', 'MO'],
    ['Luiz Henrique', 'ATA', 55, 25, 11, 'Brasil', 'PE'],
    ['Vitinho', 'ATA', 54, 23, 31, 'Brasil', 'PE'],
    ['Francisco', 'ATA', 53, 22, 32, 'Brasil', 'PE'],
    ['Henrique Paraíba', 'ATA', 58, 35, 7, 'Brasil', 'PD'],
    ['Felipe Sales', 'ATA', 55, 25, 33, 'Brasil', 'PD'],
    ['Philippe Costa', 'ATA', 57, 26, 9, 'Brasil', 'CA'],
    ['Yuri Martins', 'ATA', 56, 28, 34, 'Brasil', 'CA'],
    ['Hércules', 'ATA', 57, 31, 35, 'Brasil', 'CA'],
    ['Luís Nogueira', 'ATA', 52, 20, 36, 'Brasil', 'CA'],
  ],

  // === AAD VITÓRIA DAS TABOCAS (29) — Técnico: Jamesson Andrade ===
  pe_vit: [
    ['Rhuan', 'GOL', 56, 31, 1, 'Brasil', 'GOL'],
    ['Gabriel Coutinho', 'GOL', 55, 29, 12, 'Brasil', 'GOL'],
    ['Wanderson Oliveira', 'GOL', 51, 20, 22, 'Brasil', 'GOL'],
    ['Winícius', 'GOL', 51, 20, 23, 'Brasil', 'GOL'],
    ['Emanuel Araújo', 'ZAG', 52, 22, 13, 'Brasil', 'ZAG'],
    ['Jairo', 'ZAG', 56, 34, 3, 'Brasil', 'ZAG'],
    ['Cláudio Caça-Rato', 'ZAG', 54, 30, 4, 'Brasil', 'ZAG'],
    ['Carlos Alberto', 'ZAG', 55, 32, 14, 'Brasil', 'ZAG'],
    ['Douglas Nunes', 'ZAG', 54, 30, 15, 'Brasil', 'ZAG'],
    ['Leão Gaúcho', 'ZAG', 55, 31, 16, 'Brasil', 'ZAG'],
    ['Airton', 'LAT', 56, 37, 6, 'Brasil', 'LE'],
    ['Giva', 'LAT', 53, 27, 17, 'Brasil', 'LE'],
    ['Matheus Serra', 'LAT', 54, 29, 2, 'Brasil', 'LD'],
    ['Dadinha', 'LAT', 54, 29, 18, 'Brasil', 'LD'],
    ['Arthur Fernandes', 'LAT', 52, 23, 19, 'Brasil', 'LD'],
    ['Jaildo', 'VOL', 55, 35, 5, 'Brasil', 'VOL'],
    ['Elivelton', 'VOL', 53, 26, 8, 'Brasil', 'VOL'],
    ['Welton Santana', 'VOL', 54, 31, 20, 'Brasil', 'VOL'],
    ['Miro', 'MEI', 51, 20, 21, 'Brasil', 'MC'],
    ['Eduardo', 'MEI', 51, 20, 24, 'Brasil', 'MC'],
    ['Lucas Rodrigues', 'MEI', 50, 18, 25, 'Brasil', 'MC'],
    ['Ronald', 'MEI', 52, 23, 26, 'Brasil', 'MC'],
    ['Mateus Rato', 'MEI', 53, 26, 10, 'Brasil', 'MC'],
    ['João Araújo', 'ATA', 53, 26, 11, 'Brasil', 'PE'],
    ['Erick Cunha', 'ATA', 53, 25, 27, 'Brasil', 'PE'],
    ['Raulison', 'ATA', 53, 27, 7, 'Brasil', 'PD'],
    ['Dayvid', 'ATA', 52, 23, 28, 'Brasil', 'PD'],
    ['Elimar', 'ATA', 54, 28, 29, 'Brasil', 'PD'],
    ['Wallace Pernambucano', 'ATA', 58, 39, 9, 'Brasil', 'CA'],
    ['Lucas Olympia', 'ATA', 53, 25, 30, 'Brasil', 'CA'],
  ],

  // === ÍBIS SC (20) — Técnico: Jean Conca ===
  pe_ibi: [
    ['Filipe Dias', 'GOL', 55, 25, 1, 'Brasil', 'GOL'],
    ['Caique', 'ZAG', 53, 22, 13, 'Brasil', 'ZAG'],
    ['Danilo Rocha', 'ZAG', 55, 26, 3, 'Brasil', 'ZAG'],
    ['Murilo', 'ZAG', 54, 24, 4, 'Brasil', 'ZAG'],
    ['Hiago', 'ZAG', 53, 22, 14, 'Brasil', 'ZAG'],
    ['Dominy', 'ZAG', 52, 21, 15, 'Brasil', 'ZAG'],
    ['Kevin Rosales', 'LAT', 57, 29, 6, 'Equador', 'LE'],
    ['Mhaylon', 'LAT', 55, 26, 2, 'Brasil', 'LD'],
    ['Edson Bezerra', 'MEI', 55, 26, 8, 'Brasil', 'MC'],
    ['Jean Conca', 'VOL', 57, 30, 5, 'Brasil', 'VOL'],
    ['Carlos', 'MEI', 53, 23, 16, 'Brasil', 'MC'],
    ['Victor Recife', 'MEI', 54, 26, 17, 'Brasil', 'MC'],
    ['Cauã', 'VOL', 52, 22, 18, 'Brasil', 'VOL'],
    ['Índio', 'MEI', 57, 31, 10, 'Brasil', 'MO'],
    ['Juniel', 'MEI', 54, 25, 19, 'Brasil', 'MO'],
    ['Rodrigo Alves', 'MEI', 54, 24, 20, 'Brasil', 'MO'],
    ['Branquinho', 'ATA', 58, 37, 11, 'Brasil', 'PE'],
    ['Matheusinho', 'ATA', 56, 27, 7, 'Brasil', 'PD'],
    ['Mario Neto', 'ATA', 53, 23, 9, 'Brasil', 'CA'],
    ['Rafael Cruz da Silva', 'ATA', 53, 22, 21, 'Brasil', 'CA'],
  ],
};

export interface PernambucoRosterBuilderDeps {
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
 * Aplica os elencos e técnicos atualizados de 2027 para os 10 clubes do Campeonato Pernambucano.
 */
export function applyPernambuco2027RostersAndManagers(
  clubs: Club[],
  deps: PernambucoRosterBuilderDeps
): Club[] {
  return clubs.map((club) => {
    const tuples = PERNAMBUCO_2027_ROSTERS[club.id];
    const managerName = PERNAMBUCO_2027_MANAGERS[club.id];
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
        `${club.id}_pe27_${idx + 1}_${num}`,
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
