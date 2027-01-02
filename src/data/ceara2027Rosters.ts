import { Club, DetailedRole, Division, Player } from '../types/game';

export const CEARA_2027_ROSTERS_VERSION = 1;

export type CearaPlayerTuple = [
  name: string,
  role: DetailedRole,
  overall: number,
  age: number,
  shirtNumber: number,
  nationality: string,
  pitchRoleCode?: string
];

/**
 * Técnicos confirmados para a Série A do Campeonato Cearense 2027.
 */
export const CEARA_2027_MANAGERS: Record<string, string> = {
  for: 'Juan Pablo Vojvoda',
  cea: 'Alex de Souza',
  fer: 'Ricardo Lima',
  flo: 'Leston Júnior',
  est_ce_hcr: 'Adriano Albino',
  ce_ica: 'Washington Luiz',
  igu: 'Flávio Araújo',
  ce_ita: 'Dema Guerreiro',
  est_ce_mar: 'Júnior Cearense',
  ce_mgp: 'Felipe Soares',
};

/**
 * Elencos atualizados dos 10 clubes do Campeonato Cearense 2027
 * (a partir de CEARA_f5004630.txt, com nomes traduzidos automaticamente corrigidos).
 */
export const CEARA_2027_ROSTERS: Record<string, CearaPlayerTuple[]> = {
  // === FORTALEZA EC (28) — Técnico: Juan Pablo Vojvoda ===
  for: [
    ['Santos', 'GOL', 66, 36, 12, 'Brasil', 'GOL'],
    ['João Ricardo', 'GOL', 67, 38, 1, 'Brasil', 'GOL'],
    ['Vinícius', 'GOL', 65, 32, 25, 'Brasil', 'GOL'],
    ['Benjamín Kuščević', 'ZAG', 70, 30, 4, 'Chile', 'ZAG'],
    ['Lucas Gazal', 'ZAG', 68, 27, 3, 'Brasil', 'ZAG'],
    ['Luan Freitas', 'ZAG', 66, 25, 13, 'Brasil', 'ZAG'],
    ['Kauã Rocha', 'ZAG', 65, 19, 33, 'Brasil', 'ZAG'],
    ['Neris', 'ZAG', 63, 34, 23, 'Brasil', 'ZAG'],
    ['Kaio Henrique', 'LAT', 69, 20, 12, 'Brasil', 'LE'],
    ['Gabriel Fuentes', 'LAT', 69, 29, 18, 'Colômbia', 'LE'],
    ['Eros Mancuso', 'LAT', 73, 27, 2, 'Argentina', 'LD'],
    ['Paulinho', 'LAT', 64, 21, 28, 'Brasil', 'LD'],
    ['Rodrigo Santos', 'VOL', 66, 26, 29, 'Brasil', 'VOL'],
    ['Lucas Sasha', 'VOL', 63, 36, 88, 'Brasil', 'VOL'],
    ['Kauan Rodrigues', 'MEI', 70, 21, 8, 'Brasil', 'MC'],
    ['Matheus Pereira', 'MEI', 68, 28, 6, 'Brasil', 'MC'],
    ['Pierre', 'MEI', 67, 24, 5, 'Brasil', 'MC'],
    ['Pablo Roberto', 'MEI', 66, 27, 15, 'Brasil', 'MC'],
    ['Yeison Guzmán', 'MEI', 74, 28, 11, 'Colômbia', 'MO'],
    ['Tomás Pochettino', 'MEI', 72, 30, 7, 'Argentina', 'MO'],
    ['Lucca Prior', 'MEI', 67, 22, 38, 'Brasil', 'MO'],
    ['Lucas Crispim', 'MEI', 65, 32, 10, 'Brasil', 'MO'],
    ['Lucas Emanoel', 'MEI', 65, 20, 19, 'Brasil', 'MO'],
    ['Luiz Fernando', 'ATA', 71, 30, 32, 'Brasil', 'PE'],
    ['Allanzinho', 'ATA', 64, 26, 20, 'Brasil', 'PE'],
    ['Pedro Henrique', 'ATA', 64, 36, 16, 'Brasil', 'PD'],
    ['Nathan Fogaça', 'ATA', 68, 27, 17, 'Brasil', 'CA'],
    ['Juan Cantillo', 'ATA', 64, 23, 21, 'Colômbia', 'CA'],
  ],

  // === CEARÁ SC (30) — Técnico: Alex de Souza ===
  cea: [
    ['Luan Polli', 'GOL', 64, 33, 1, 'Brasil', 'GOL'],
    ['Igor Bohn', 'GOL', 63, 30, 12, 'Brasil', 'GOL'],
    ['Kaique Rocha', 'ZAG', 68, 25, 3, 'Brasil', 'ZAG'],
    ['Miranda', 'ZAG', 67, 26, 5, 'Brasil', 'ZAG'],
    ['Luizão', 'ZAG', 65, 34, 4, 'Brasil', 'ZAG'],
    ['Júlio César', 'ZAG', 64, 23, 18, 'Brasil', 'ZAG'],
    ['Gabriel Rocha', 'ZAG', 63, 20, 71, 'Brasil', 'ZAG'],
    ['Éder', 'ZAG', 63, 31, 33, 'Brasil', 'ZAG'],
    ['Stanley Boateng', 'ZAG', 61, 21, 19, 'Gana', 'ZAG'],
    ['Pedro Gilmar', 'ZAG', 60, 20, 63, 'Brasil', 'ZAG'],
    ['Marlon', 'LAT', 63, 32, 6, 'Brasil', 'LE'],
    ['Sánchez', 'LAT', 63, 31, 12, 'Brasil', 'LE'],
    ['Kauê Leonardo', 'LAT', 65, 21, 14, 'Brasil', 'LD'],
    ['Enzo Lodovico', 'LAT', 64, 20, 60, 'Brasil', 'LD'],
    ['Rodrigo Ferreira', 'LAT', 64, 31, 22, 'Brasil', 'LD'],
    ['Rafael Ramos', 'LAT', 64, 31, 2, 'Portugal', 'LD'],
    ['Zanocelo', 'VOL', 70, 25, 25, 'Brasil', 'VOL'],
    ['João Gabriel', 'VOL', 67, 20, 81, 'Brasil', 'VOL'],
    ['Alejandro García', 'MEI', 67, 25, 15, 'Colômbia', 'MC'],
    ['Giovanni Pavani', 'MEI', 64, 30, 7, 'Brasil', 'MC'],
    ['Lucas Marques', 'MEI', 63, 31, 20, 'Brasil', 'MC'],
    ['Matheus Araújo', 'MEI', 69, 24, 8, 'Brasil', 'MO'],
    ['Lucas Mugni', 'MEI', 63, 34, 10, 'Argentina', 'MO'],
    ['Rian Santana', 'ATA', 62, 25, 16, 'Brasil', 'PE'],
    ['Kauã', 'ATA', 60, 20, 90, 'Brasil', 'PE'],
    ['Berto', 'ATA', 64, 30, 11, 'Cabo Verde', 'PD'],
    ['Carlinhos', 'ATA', 67, 29, 9, 'Brasil', 'CA'],
    ['Saulo Mineiro', 'ATA', 67, 29, 73, 'Brasil', 'CA'],
    ['Nicolas Careca', 'ATA', 63, 29, 17, 'Brasil', 'CA'],
    ['Pablo', 'ATA', 60, 22, 29, 'Brasil', 'CA'],
  ],

  // === FERROVIÁRIO AC (35) — Técnico: Ricardo Lima ===
  fer: [
    ['Luiz Felipe', 'GOL', 59, 29, 12, 'Brasil', 'GOL'],
    ['Sivaldo Júnior', 'GOL', 57, 25, 22, 'Brasil', 'GOL'],
    ['Victor Brasil', 'GOL', 60, 33, 1, 'Brasil', 'GOL'],
    ['Deijair', 'GOL', 58, 28, 23, 'Brasil', 'GOL'],
    ['Tiago Santana', 'ZAG', 59, 28, 3, 'Brasil', 'ZAG'],
    ['Iago Reis', 'ZAG', 59, 27, 4, 'Brasil', 'ZAG'],
    ['Bruno Miranda', 'ZAG', 58, 27, 13, 'Brasil', 'ZAG'],
    ['André Klaus', 'ZAG', 55, 22, 14, 'Brasil', 'ZAG'],
    ['Pedro Gomes', 'LAT', 61, 25, 6, 'Brasil', 'LE'],
    ['Dhonata', 'LAT', 56, 22, 15, 'Brasil', 'LE'],
    ['Wesley Santos', 'LAT', 62, 22, 2, 'Brasil', 'LD'],
    ['Daniel Bolt', 'LAT', 55, 21, 17, 'Brasil', 'LD'],
    ['Fernando Portel', 'VOL', 58, 26, 5, 'Brasil', 'VOL'],
    ['Rafael Freitas', 'VOL', 57, 24, 18, 'Brasil', 'VOL'],
    ['Luan', 'VOL', 55, 21, 19, 'Brasil', 'VOL'],
    ['Mateus Peloggia', 'VOL', 56, 23, 20, 'Brasil', 'VOL'],
    ['Victor Diotti', 'VOL', 55, 21, 21, 'Brasil', 'VOL'],
    ['João Igor', 'MEI', 60, 30, 8, 'Brasil', 'MC'],
    ['Paulo Rodrigo', 'MEI', 57, 24, 24, 'Brasil', 'ME'],
    ['Caio Bahia', 'MEI', 58, 25, 10, 'Brasil', 'MO'],
    ['Thálison', 'MEI', 57, 24, 25, 'Brasil', 'MO'],
    ['Brayan', 'MEI', 55, 21, 26, 'Brasil', 'MO'],
    ['Guga', 'ATA', 63, 22, 11, 'Brasil', 'PE'],
    ['Pabinho', 'ATA', 56, 23, 27, 'Brasil', 'PE'],
    ['Tagarela', 'ATA', 56, 22, 28, 'Brasil', 'PE'],
    ['Thiago Pulga', 'ATA', 56, 22, 29, 'Brasil', 'PE'],
    ['Carlinhos', 'ATA', 59, 28, 7, 'Brasil', 'PE'],
    ['Jonathan Cafu', 'ATA', 61, 35, 14, 'Brasil', 'PD'],
    ['Yair Mena', 'ATA', 60, 26, 16, 'Colômbia', 'PD'],
    ['Kiuan', 'ATA', 56, 23, 30, 'Brasil', 'PD'],
    ['Maxuel Cassio', 'ATA', 62, 26, 9, 'Brasil', 'CA'],
    ['Joaninha', 'ATA', 57, 24, 31, 'Brasil', 'CA'],
    ['Camilo', 'ATA', 58, 28, 32, 'Brasil', 'CA'],
    ['Iago Honorato', 'ATA', 55, 21, 33, 'Brasil', 'CA'],
    ['Arnaldo', 'ATA', 54, 20, 34, 'Brasil', 'CA'],
  ],

  // === HORIZONTE FC (36) — Técnico: Adriano Albino ===
  est_ce_hcr: [
    ['Otávio', 'GOL', 58, 27, 1, 'Brasil', 'GOL'],
    ['Frank', 'GOL', 58, 28, 12, 'Brasil', 'GOL'],
    ['Cícero', 'GOL', 53, 20, 22, 'Brasil', 'GOL'],
    ['Jean', 'GOL', 57, 26, 23, 'Brasil', 'GOL'],
    ['Ruan', 'GOL', 53, 20, 24, 'Brasil', 'GOL'],
    ['Gabriel Machado', 'GOL', 54, 21, 25, 'Brasil', 'GOL'],
    ['Lohan', 'ZAG', 53, 20, 13, 'Brasil', 'ZAG'],
    ['Caio Acaraú', 'ZAG', 62, 31, 3, 'Brasil', 'ZAG'],
    ['Anderson Sobral', 'ZAG', 59, 35, 4, 'Brasil', 'ZAG'],
    ['Gabriel Biloca', 'ZAG', 56, 24, 14, 'Brasil', 'ZAG'],
    ['Matheus Maranguape', 'LAT', 58, 28, 6, 'Brasil', 'LE'],
    ['Caio Pedro', 'LAT', 56, 24, 15, 'Brasil', 'LE'],
    ['Dieguinho', 'LAT', 59, 34, 2, 'Brasil', 'LD'],
    ['Cleyton', 'VOL', 58, 29, 5, 'Brasil', 'VOL'],
    ['Emerson Ocara', 'VOL', 58, 29, 8, 'Brasil', 'VOL'],
    ['Ramos', 'VOL', 55, 23, 16, 'Brasil', 'VOL'],
    ['Rian Rennê', 'VOL', 55, 23, 17, 'Brasil', 'VOL'],
    ['Café', 'VOL', 54, 21, 18, 'Brasil', 'VOL'],
    ['Lauro', 'VOL', 54, 21, 19, 'Brasil', 'VOL'],
    ['Victor Silva', 'MEI', 53, 20, 20, 'Brasil', 'MC'],
    ['Luiz Eduardo', 'MEI', 52, 18, 21, 'Brasil', 'MC'],
    ['Vitor Chagas', 'MEI', 53, 20, 26, 'Brasil', 'MC'],
    ['Athyrson', 'MEI', 56, 24, 27, 'Brasil', 'MC'],
    ['Guilherme', 'MEI', 57, 26, 10, 'Brasil', 'MO'],
    ['Claudivan', 'MEI', 58, 28, 28, 'Brasil', 'MO'],
    ['Vinícius Canindé', 'MEI', 58, 27, 29, 'Brasil', 'MO'],
    ['Rodrigo', 'MEI', 55, 23, 30, 'Brasil', 'MO'],
    ['Jeffinho', 'ATA', 58, 30, 11, 'Brasil', 'PE'],
    ['Palominha', 'ATA', 57, 27, 31, 'Brasil', 'PE'],
    ['Testinha', 'ATA', 59, 34, 32, 'Brasil', 'PE'],
    ['Felipe Marques', 'ATA', 60, 36, 7, 'Brasil', 'PD'],
    ['Leão Ribeiro', 'ATA', 56, 25, 33, 'Brasil', 'PD'],
    ['Betinho', 'ATA', 56, 24, 34, 'Brasil', 'PD'],
    ['Yan Costa', 'ATA', 54, 22, 35, 'Brasil', 'PD'],
    ['Guilherme Anicete', 'ATA', 59, 32, 9, 'Brasil', 'CA'],
    ['Pentecoste', 'ATA', 54, 22, 36, 'Brasil', 'CA'],
  ],

  // === FLORESTA EC (28) — Técnico: Leston Júnior ===
  flo: [
    ['Tiepo', 'GOL', 64, 28, 1, 'Brasil', 'GOL'],
    ['Jefferson Souza', 'GOL', 62, 32, 22, 'Brasil', 'GOL'],
    ['Dheimison', 'GOL', 63, 37, 12, 'Brasil', 'GOL'],
    ['Afonso', 'ZAG', 62, 33, 3, 'Brasil', 'ZAG'],
    ['Ianson', 'ZAG', 62, 31, 4, 'Brasil', 'ZAG'],
    ['Valdo', 'ZAG', 61, 34, 13, 'Brasil', 'ZAG'],
    ['Marco Antônio', 'ZAG', 61, 26, 14, 'Brasil', 'ZAG'],
    ['Thomas Kayck', 'ZAG', 62, 30, 15, 'Brasil', 'ZAG'],
    ['Gabriel Santos', 'ZAG', 60, 25, 16, 'Brasil', 'ZAG'],
    ['Kelvyn', 'LAT', 62, 27, 6, 'Brasil', 'LE'],
    ['Eduardo', 'LAT', 61, 26, 17, 'Brasil', 'LE'],
    ['Felipe Albuquerque', 'LAT', 62, 27, 2, 'Brasil', 'LD'],
    ['Cedric', 'LAT', 63, 28, 18, 'Brasil', 'LD'],
    ['Eliandro Carvalho', 'LAT', 59, 28, 15, 'Brasil', 'LD'],
    ['Nonato', 'VOL', 61, 30, 8, 'Brasil', 'VOL'],
    ['Giva Santos', 'VOL', 61, 27, 19, 'Brasil', 'VOL'],
    ['Randerson', 'VOL', 58, 22, 20, 'Brasil', 'VOL'],
    ['Johnny Douglas', 'VOL', 62, 29, 5, 'Brasil', 'VOL'],
    ['Rafinha Potiguar', 'VOL', 61, 27, 21, 'Brasil', 'VOL'],
    ['Edinho', 'MEI', 60, 25, 23, 'Brasil', 'MO'],
    ['Cleiton', 'MEI', 62, 28, 10, 'Brasil', 'MO'],
    ['Calyson', 'ATA', 63, 33, 11, 'Brasil', 'PE'],
    ['Diogo Mourão', 'ATA', 58, 22, 24, 'Brasil', 'PE'],
    ['Rafinha', 'ATA', 61, 34, 7, 'Brasil', 'PD'],
    ['Lucas Douglas', 'ATA', 62, 32, 25, 'Brasil', 'PD'],
    ['Rafa Marcos', 'ATA', 60, 27, 26, 'Brasil', 'PD'],
    ['Álvaro', 'ATA', 65, 29, 9, 'Brasil', 'CA'],
    ['Giovanni Albuquerque', 'ATA', 61, 25, 27, 'Brasil', 'CA'],
  ],

  // === ADRC ICASA (29) — Técnico: Washington Luiz ===
  ce_ica: [
    ['Ytalo', 'GOL', 52, 26, 1, 'Brasil', 'GOL'],
    ['Josué', 'GOL', 52, 27, 12, 'Brasil', 'GOL'],
    ['Davy Einstein', 'ZAG', 54, 32, 3, 'Brasil', 'ZAG'],
    ['Nathan', 'ZAG', 52, 26, 4, 'Brasil', 'ZAG'],
    ['Max Oliveira', 'ZAG', 54, 33, 13, 'Brasil', 'ZAG'],
    ['Henrique', 'LAT', 50, 24, 6, 'Brasil', 'LE'],
    ['Jackson', 'LAT', 53, 33, 14, 'Brasil', 'LE'],
    ['Gustavo Rodrigues', 'LAT', 51, 25, 15, 'Brasil', 'LE'],
    ['Ytalo', 'LAT', 51, 25, 16, 'Brasil', 'LE'],
    ['Guilherme Lucena', 'LAT', 55, 32, 2, 'Brasil', 'LD'],
    ['Lê Santos', 'LAT', 53, 32, 17, 'Brasil', 'LD'],
    ['Felipe', 'LAT', 53, 33, 18, 'Brasil', 'LD'],
    ['Alex Rocha', 'LAT', 53, 30, 19, 'Brasil', 'LD'],
    ['Biel Potiguar', 'LAT', 52, 29, 20, 'Brasil', 'LD'],
    ['Rafael Mandacaru', 'LAT', 52, 27, 21, 'Brasil', 'LD'],
    ['Lincoln', 'VOL', 54, 34, 5, 'Brasil', 'VOL'],
    ['Victor Salvador', 'VOL', 53, 32, 8, 'Brasil', 'VOL'],
    ['Juliano Oliveira', 'VOL', 54, 34, 22, 'Brasil', 'VOL'],
    ['Cássio', 'MEI', 52, 28, 23, 'Brasil', 'MC'],
    ['Bismarck', 'MEI', 55, 33, 10, 'Brasil', 'MO'],
    ['Tiaguinho', 'MEI', 52, 27, 24, 'Brasil', 'MO'],
    ['Pedrinho', 'MEI', 51, 25, 25, 'Brasil', 'MO'],
    ['Jacó', 'ATA', 51, 24, 11, 'Brasil', 'PE'],
    ['Matías Verdún', 'ATA', 55, 28, 7, 'Paraguai', 'PD'],
    ['Chaparral', 'ATA', 52, 26, 26, 'Brasil', 'PD'],
    ['Erikin', 'ATA', 52, 28, 27, 'Brasil', 'PD'],
    ['Dentinho', 'ATA', 53, 30, 28, 'Brasil', 'CA'],
    ['Edson Cariús', 'ATA', 56, 38, 9, 'Brasil', 'CA'],
    ['Hugo Freitas', 'ATA', 52, 29, 29, 'Brasil', 'CA'],
  ],

  // === AD IGUATU (18) — Técnico: Flávio Araújo ===
  igu: [
    ['Geferson', 'GOL', 58, 29, 1, 'Brasil', 'GOL'],
    ['Zé Rafael', 'GOL', 55, 24, 12, 'Brasil', 'GOL'],
    ['Hudson', 'ZAG', 54, 22, 13, 'Brasil', 'ZAG'],
    ['Luís Fernando', 'ZAG', 59, 36, 3, 'Brasil', 'ZAG'],
    ['João Pedro', 'ZAG', 54, 22, 4, 'Brasil', 'ZAG'],
    ['Leandro', 'ZAG', 53, 21, 14, 'Brasil', 'ZAG'],
    ['Talys', 'LAT', 58, 31, 6, 'Brasil', 'LE'],
    ['Tafina', 'LAT', 54, 23, 15, 'Brasil', 'LE'],
    ['Talisson Calcinha', 'LAT', 58, 31, 2, 'Brasil', 'LD'],
    ['Gustavo Nobre', 'LAT', 54, 22, 16, 'Brasil', 'LD'],
    ['Marcos Vinicius', 'LAT', 54, 22, 17, 'Brasil', 'LD'],
    ['Marcelinho', 'VOL', 57, 28, 5, 'Brasil', 'VOL'],
    ['Mundo', 'MEI', 57, 29, 8, 'Brasil', 'MC'],
    ['Uchoa', 'MEI', 56, 25, 10, 'Brasil', 'MC'],
    ['Alex Pindoretama', 'MEI', 56, 26, 18, 'Brasil', 'MC'],
    ['Claiverte', 'ATA', 54, 23, 11, 'Brasil', 'PE'],
    ['Aslen Kevin', 'ATA', 58, 28, 7, 'Brasil', 'PD'],
    ['Pedro Kauan', 'ATA', 52, 19, 9, 'Brasil', 'CA'],
  ],

  // === ITAPIPOCA EC (29) — Técnico: Dema Guerreiro ===
  ce_ita: [
    ['Wesley Itapipoca', 'ZAG', 52, 23, 13, 'Brasil', 'ZAG'],
    ['Carlos Augusto', 'ZAG', 51, 21, 14, 'Brasil', 'ZAG'],
    ['Rafael Quixadá', 'ZAG', 54, 28, 15, 'Brasil', 'ZAG'],
    ['Alan Ferreira', 'ZAG', 55, 30, 3, 'Brasil', 'ZAG'],
    ['Miguel Júnior', 'ZAG', 54, 27, 4, 'Brasil', 'ZAG'],
    ['Jota', 'ZAG', 53, 25, 16, 'Brasil', 'ZAG'],
    ['Samuel', 'ZAG', 54, 28, 17, 'Brasil', 'ZAG'],
    ['Diguinho', 'LAT', 55, 32, 6, 'Brasil', 'LE'],
    ['Lucas Neres', 'LAT', 54, 28, 18, 'Brasil', 'LE'],
    ['Eduardo', 'LAT', 54, 30, 2, 'Brasil', 'LD'],
    ['Roberto', 'LAT', 54, 31, 19, 'Brasil', 'LD'],
    ['Rian Kelvi', 'LAT', 52, 23, 20, 'Brasil', 'LD'],
    ['Pio', 'VOL', 57, 38, 5, 'Brasil', 'VOL'],
    ['Felipe Macena', 'VOL', 55, 33, 8, 'Brasil', 'VOL'],
    ['Elanardo', 'VOL', 56, 40, 21, 'Brasil', 'VOL'],
    ['Mateus', 'VOL', 54, 30, 22, 'Brasil', 'VOL'],
    ['Washington', 'VOL', 54, 28, 23, 'Brasil', 'VOL'],
    ['Stênio', 'VOL', 56, 33, 24, 'Brasil', 'VOL'],
    ['Batata', 'MEI', 55, 34, 25, 'Brasil', 'MC'],
    ['Manoel', 'MEI', 51, 22, 26, 'Brasil', 'MC'],
    ['Marlon', 'MEI', 56, 35, 10, 'Brasil', 'MO'],
    ['Romano', 'ATA', 55, 32, 7, 'Brasil', 'PD'],
    ['Índio Potiguar', 'ATA', 56, 36, 11, 'Brasil', 'PD'],
    ['Claudinho', 'ATA', 54, 30, 27, 'Brasil', 'PD'],
    ['Lúcio Maranhão', 'ATA', 58, 38, 9, 'Brasil', 'CA'],
    ['Aricrys', 'ATA', 54, 27, 28, 'Brasil', 'CA'],
    ['Alisson', 'ATA', 55, 32, 29, 'Brasil', 'CA'],
    ['Vitalo', 'ATA', 52, 23, 30, 'Brasil', 'CA'],
    ['Ruan', 'ATA', 51, 21, 31, 'Brasil', 'CA'],
  ],

  // === MARACANÃ EC (25) — Técnico: Júnior Cearense ===
  est_ce_mar: [
    ['Douglas Dias', 'GOL', 59, 39, 1, 'Brasil', 'GOL'],
    ['Júnior Conceição', 'GOL', 57, 29, 12, 'Brasil', 'GOL'],
    ['Redson', 'GOL', 58, 31, 22, 'Brasil', 'GOL'],
    ['Vinnicius', 'GOL', 55, 24, 23, 'Brasil', 'GOL'],
    ['Francisco Flávio', 'ZAG', 52, 18, 13, 'Brasil', 'ZAG'],
    ['Guilherme', 'ZAG', 57, 27, 3, 'Brasil', 'ZAG'],
    ['Ronny Taperaçu', 'ZAG', 58, 31, 4, 'Brasil', 'ZAG'],
    ['Geilson Souza', 'ZAG', 55, 23, 14, 'Brasil', 'ZAG'],
    ['Elivelton', 'LAT', 57, 27, 6, 'Brasil', 'LE'],
    ['Vinicius Oliveira', 'LAT', 56, 25, 15, 'Brasil', 'LD'],
    ['Bruno Limão', 'LAT', 59, 37, 2, 'Brasil', 'LD'],
    ['Jefferson Prill', 'VOL', 59, 34, 5, 'Brasil', 'VOL'],
    ['Sidin', 'VOL', 58, 29, 8, 'Brasil', 'VOL'],
    ['Esquerdinha', 'MEI', 57, 26, 10, 'Brasil', 'MO'],
    ['Roberto', 'MEI', 55, 24, 16, 'Brasil', 'MO'],
    ['César Júnior', 'ATA', 58, 30, 11, 'Brasil', 'PE'],
    ['João Gabriel', 'ATA', 54, 22, 17, 'Brasil', 'PE'],
    ['Luan Lucas', 'ATA', 54, 22, 18, 'Brasil', 'PE'],
    ['Jan Dajome', 'ATA', 56, 24, 19, 'Colômbia', 'PE'],
    ['Luís Soares', 'ATA', 58, 35, 7, 'Brasil', 'PD'],
    ['Ciel', 'ATA', 60, 44, 9, 'Brasil', 'CA'],
    ['Mateusão', 'ATA', 58, 33, 20, 'Brasil', 'CA'],
    ['Escudeiro', 'ATA', 55, 25, 21, 'Brasil', 'CA'],
    ['Mizael', 'ATA', 53, 21, 24, 'Brasil', 'CA'],
    ['Marlon', 'ATA', 53, 21, 25, 'Brasil', 'CA'],
  ],

  // === MARANGUAPE FC (24) — Técnico: Felipe Soares ===
  ce_mgp: [
    ['Maxwell', 'GOL', 52, 26, 1, 'Brasil', 'GOL'],
    ['Wesley', 'GOL', 49, 22, 12, 'Brasil', 'GOL'],
    ['Matheus Maldine', 'GOL', 48, 20, 22, 'Brasil', 'GOL'],
    ['Fabrício Recife', 'ZAG', 53, 27, 3, 'Brasil', 'ZAG'],
    ['Ronald', 'ZAG', 51, 25, 4, 'Brasil', 'ZAG'],
    ['Talison', 'LAT', 53, 33, 6, 'Brasil', 'LE'],
    ['Ismael', 'LAT', 50, 24, 13, 'Brasil', 'LE'],
    ['Ronald', 'LAT', 51, 25, 14, 'Brasil', 'LE'],
    ['Guilherme', 'LAT', 50, 23, 15, 'Brasil', 'LE'],
    ['Gleryston', 'LAT', 53, 30, 16, 'Brasil', 'LE'],
    ['Germano', 'LAT', 52, 27, 2, 'Brasil', 'LD'],
    ['Lucas Maranguape', 'VOL', 52, 27, 5, 'Brasil', 'VOL'],
    ['Arilson', 'VOL', 50, 23, 8, 'Brasil', 'VOL'],
    ['Clodô', 'MEI', 51, 25, 17, 'Brasil', 'MC'],
    ['Renan', 'VOL', 52, 29, 18, 'Brasil', 'VOL'],
    ['Paulo Roberto', 'MEI', 47, 19, 19, 'Brasil', 'MC'],
    ['Wallace', 'MEI', 53, 28, 20, 'Brasil', 'MO'],
    ['Santos', 'MEI', 52, 28, 21, 'Brasil', 'MO'],
    ['Patuta', 'MEI', 54, 33, 10, 'Brasil', 'MO'],
    ['Gustavo Queiroz', 'MEI', 52, 27, 23, 'Brasil', 'MO'],
    ['Pingo', 'ATA', 55, 35, 11, 'Brasil', 'PE'],
    ['Henrique Ceará', 'ATA', 50, 24, 7, 'Brasil', 'PE'],
    ['Breno Araújo', 'ATA', 50, 23, 9, 'Brasil', 'CA'],
    ['Diabreu', 'ATA', 51, 26, 24, 'Brasil', 'CA'],
  ],
};

export interface CearaRosterBuilderDeps {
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
 * Aplica os elencos e técnicos atualizados de 2027 para os 10 clubes do Campeonato Cearense.
 */
export function applyCeara2027RostersAndManagers(
  clubs: Club[],
  deps: CearaRosterBuilderDeps
): Club[] {
  return clubs.map((club) => {
    const tuples = CEARA_2027_ROSTERS[club.id];
    const managerName = CEARA_2027_MANAGERS[club.id];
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
        `${club.id}_ce27_${idx + 1}_${num}`,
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
