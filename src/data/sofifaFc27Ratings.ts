/**
 * Snapshot oficial EA FC 27 / SoFIFA (r=270012 · 16 de dez. de 2026).
 * - 75 clubes principais (OA / AT / MD / DF)
 * - 75 principais jogadores (OA / PT / idade / clube)
 * - 51 seleções nacionais licenciadas (OA / AT / MD / DF)
 *
 * Gerado automaticamente a partir dos arquivos HTML enviados pelo usuário.
 */

export interface SofifaFc27TeamRating {
  overall: number;
  attack: number;
  midfield: number;
  defense: number;
}

export interface SofifaFc27PlayerRating {
  clubId: string;
  name: string;
  age: number;
  overall: number;
  potential: number;
  aliases: string[];
  /** Quando true (ex: nomes curtos como Pedri, Rodri, Vitinha, Gabriel), exige correspondência no próprio clube. */
  clubOnly?: boolean;
}

export const SOFIFA_FC27_CLUBS: Record<string, SofifaFc27TeamRating> = {
  'eu_psg': { overall: 86, attack: 83, midfield: 87, defense: 85 }, // Paris Saint-Germain
  'eu_ars': { overall: 85, attack: 83, midfield: 85, defense: 85 }, // Arsenal FC
  'eu_fcb': { overall: 85, attack: 86, midfield: 86, defense: 83 }, // FC Barcelona
  'eu_rma': { overall: 85, attack: 87, midfield: 85, defense: 84 }, // Real Madrid
  'eu_mci': { overall: 84, attack: 88, midfield: 84, defense: 84 }, // Manchester City
  'eu_bay': { overall: 84, attack: 88, midfield: 84, defense: 83 }, // Bayern München
  'eu_liv': { overall: 83, attack: 86, midfield: 83, defense: 81 }, // Liverpool FC
  'eu_int': { overall: 82, attack: 83, midfield: 83, defense: 82 }, // Inter Milan
  'eu_atm': { overall: 82, attack: 83, midfield: 81, defense: 83 }, // Atlético Madrid
  'eu_che': { overall: 81, attack: 81, midfield: 83, defense: 79 }, // Chelsea FC
  'eu_mun': { overall: 81, attack: 84, midfield: 82, defense: 80 }, // Manchester United
  'eu_tot': { overall: 81, attack: 79, midfield: 81, defense: 81 }, // Tottenham Hotspur
  'eu_bvb': { overall: 81, attack: 82, midfield: 81, defense: 80 }, // Borussia Dortmund
  'eu_rom': { overall: 81, attack: 80, midfield: 80, defense: 81 }, // AS Roma
  'eu_juv': { overall: 80, attack: 78, midfield: 77, defense: 79 }, // Juventus FC
  'eu_acm': { overall: 80, attack: 79, midfield: 80, defense: 77 }, // AC Milan
  'eu_nap': { overall: 80, attack: 79, midfield: 82, defense: 79 }, // SSC Napoli
  'eu_avl': { overall: 79, attack: 80, midfield: 80, defense: 78 }, // Aston Villa
  'eu_new': { overall: 79, attack: 77, midfield: 79, defense: 80 }, // Newcastle United
  'eu_nfo': { overall: 79, attack: 78, midfield: 79, defense: 79 }, // Nottingham Forest
  'eu_bha': { overall: 79, attack: 75, midfield: 78, defense: 79 }, // Brighton & Hove Albion
  'eu_b04': { overall: 79, attack: 84, midfield: 79, defense: 79 }, // Bayer 04 Leverkusen
  'eu_ata': { overall: 79, attack: 77, midfield: 79, defense: 77 }, // Atalanta BC
  'eu_rbl': { overall: 79, attack: 79, midfield: 78, defense: 78 }, // RB Leipzig
  'eu_gal': { overall: 79, attack: 84, midfield: 79, defense: 77 }, // Galatasaray SK
  'eu_fen': { overall: 79, attack: 81, midfield: 79, defense: 77 }, // Fenerbahçe SK
  'eu_bre': { overall: 79, attack: 82, midfield: 79, defense: 79 }, // Brentford
  'eu_bou': { overall: 79, attack: 80, midfield: 79, defense: 78 }, // AFC Bournemouth
  'eu_ath': { overall: 79, attack: 77, midfield: 78, defense: 79 }, // Athletic Club
  'eu_bet': { overall: 79, attack: 80, midfield: 80, defense: 78 }, // Real Betis Balompié
  'eu_vil': { overall: 79, attack: 80, midfield: 80, defense: 77 }, // Villarreal CF
  'eu_slb': { overall: 79, attack: 80, midfield: 79, defense: 77 }, // SL Benfica
  'eu_fcp': { overall: 79, attack: 77, midfield: 80, defense: 78 }, // FC Porto
  'eu_eve': { overall: 78, attack: 77, midfield: 79, defense: 77 }, // Everton FC
  'eu_cry': { overall: 78, attack: 79, midfield: 78, defense: 78 }, // Crystal Palace
  'eu_lee': { overall: 78, attack: 78, midfield: 78, defense: 77 }, // Leeds United
  'eu_vfb': { overall: 78, attack: 80, midfield: 77, defense: 76 }, // VfB Stuttgart
  'eu_sun': { overall: 78, attack: 78, midfield: 79, defense: 78 }, // Sunderland AFC
  'eu_rso': { overall: 78, attack: 79, midfield: 78, defense: 77 }, // Real Sociedad
  'eu_com': { overall: 78, attack: 80, midfield: 79, defense: 77 }, // Como
  'eu_oly': { overall: 77, attack: 74, midfield: 78, defense: 74 }, // Olympiacos FC
  'eu_tsg': { overall: 77, attack: 76, midfield: 77, defense: 76 }, // TSG 1899 Hoffenheim
  'eu_laz': { overall: 77, attack: 78, midfield: 77, defense: 75 }, // SS Lazio
  'eu_ol': { overall: 77, attack: 77, midfield: 76, defense: 76 }, // Olympique Lyonnais
  'eu_asm': { overall: 77, attack: 78, midfield: 78, defense: 76 }, // AS Monaco
  'wl_sau_hil': { overall: 77, attack: 78, midfield: 78, defense: 74 }, // Al Hilal
  'eu_ful': { overall: 77, attack: 75, midfield: 77, defense: 77 }, // Fulham FC
  'eu_cel': { overall: 77, attack: 77, midfield: 77, defense: 76 }, // RC Celta
  'eu_ray': { overall: 77, attack: 76, midfield: 77, defense: 76 }, // Rayo Vallecano
  'eu_scp': { overall: 77, attack: 79, midfield: 76, defense: 78 }, // Sporting CP
  'eu_aja': { overall: 77, attack: 76, midfield: 78, defense: 74 }, // Ajax
  'eu_psv': { overall: 77, attack: 77, midfield: 77, defense: 76 }, // PSV
  'wl_sau_nas': { overall: 76, attack: 74, midfield: 78, defense: 73 }, // Al Nassr
  'fla': { overall: 76, attack: 77, midfield: 76, defense: 75 }, // Flamengo
  'eu_scf': { overall: 76, attack: 75, midfield: 76, defense: 77 }, // SC Freiburg
  'eu_sge': { overall: 76, attack: 77, midfield: 76, defense: 72 }, // Eintracht Frankfurt
  'eu_rcl': { overall: 76, attack: 76, midfield: 76, defense: 75 }, // RC Lens
  'eu_los': { overall: 76, attack: 77, midfield: 76, defense: 75 }, // Lille OSC
  'eu_bjk': { overall: 76, attack: 78, midfield: 76, defense: 74 }, // Beşiktaş JK
  'eu_srfc': { overall: 76, attack: 79, midfield: 77, defense: 75 }, // Stade Rennais
  'eu_ips': { overall: 76, attack: 75, midfield: 77, defense: 75 }, // Ipswich Town
  'eu_tra_tr': { overall: 76, attack: 76, midfield: 76, defense: 72 }, // Trabzonspor
  'eu_bol_it': { overall: 76, attack: 76, midfield: 76, defense: 75 }, // Bologna FC
  'eu_val': { overall: 76, attack: 75, midfield: 76, defense: 75 }, // Valencia CF
  'eu_om': { overall: 76, attack: 77, midfield: 76, defense: 76 }, // Olympique de Marseille
  'eu_osa': { overall: 76, attack: 77, midfield: 76, defense: 77 }, // CA Osasuna
  'wl_sau_qad': { overall: 75, attack: 77, midfield: 78, defense: 71 }, // Al Qadsiah FC
  'eu_cov': { overall: 75, attack: 74, midfield: 75, defense: 74 }, // Coventry City
  'cam': { overall: 75, attack: 77, midfield: 75, defense: 76 }, // Atlético Mineiro
  'eu_whu': { overall: 75, attack: 74, midfield: 76, defense: 75 }, // West Ham United
  'eu_aek': { overall: 75, attack: 76, midfield: 74, defense: 75 }, // AEK Athens
  'eu_bmg': { overall: 75, attack: 75, midfield: 74, defense: 74 }, // Borussia Mönchengladbach
  'eu_fio': { overall: 75, attack: 73, midfield: 75, defense: 74 }, // Fiorentina
  'eu_tor': { overall: 75, attack: 77, midfield: 76, defense: 73 }, // Torino FC
  'eu_fca': { overall: 75, attack: 77, midfield: 75, defense: 73 }, // FC Augsburg
  'guest_hil': { overall: 77, attack: 78, midfield: 78, defense: 74 }, // Al Hilal (FIFA Guest)
};

export const SOFIFA_FC27_NATIONS: Record<string, SofifaFc27TeamRating> = {
  'nt_esp': { overall: 86, attack: 86, midfield: 86, defense: 84 }, // Spain
  'nt_ing': { overall: 85, attack: 86, midfield: 85, defense: 83 }, // England
  'nt_fra': { overall: 85, attack: 89, midfield: 83, defense: 82 }, // France
  'nt_por': { overall: 84, attack: 81, midfield: 85, defense: 84 }, // Portugal
  'nt_ale': { overall: 83, attack: 79, midfield: 84, defense: 82 }, // Germany
  'nt_bra': { overall: 83, attack: 84, midfield: 82, defense: 82 }, // Brazil
  'nt_ita': { overall: 82, attack: 78, midfield: 81, defense: 82 }, // Italy
  'nt_hol': { overall: 82, attack: 81, midfield: 83, defense: 83 }, // Netherlands
  'nt_arg': { overall: 82, attack: 86, midfield: 82, defense: 79 }, // Argentina
  'nt_bel': { overall: 81, attack: 81, midfield: 82, defense: 79 }, // Belgium
  'nt_cro': { overall: 80, attack: 79, midfield: 79, defense: 79 }, // Croatia
  'nt_mar': { overall: 79, attack: 80, midfield: 79, defense: 79 }, // Morocco
  'nt_nor': { overall: 79, attack: 82, midfield: 80, defense: 76 }, // Norway
  'nt_tur': { overall: 79, attack: 76, midfield: 80, defense: 78 }, // Türkiye
  'nt_uru': { overall: 79, attack: 77, midfield: 81, defense: 79 }, // Uruguay
  'nt_din': { overall: 78, attack: 78, midfield: 78, defense: 76 }, // Denmark
  'nt_sue': { overall: 78, attack: 85, midfield: 77, defense: 76 }, // Sweden
  'nt_col': { overall: 77, attack: 83, midfield: 77, defense: 76 }, // Colombia
  'nt_aut': { overall: 77, attack: 76, midfield: 80, defense: 76 }, // Austria
  'nt_gre': { overall: 77, attack: 78, midfield: 75, defense: 76 }, // Greece
  'nt_sui': { overall: 77, attack: 77, midfield: 76, defense: 75 }, // Switzerland
  'nt_ucr': { overall: 77, attack: 70, midfield: 75, defense: 74 }, // Ukraine
  'nt_mex': { overall: 77, attack: 78, midfield: 75, defense: 75 }, // Mexico
  'nt_eua': { overall: 77, attack: 74, midfield: 79, defense: 76 }, // United States
  'nt_jap': { overall: 77, attack: 77, midfield: 78, defense: 76 }, // Japan
  'nt_tch': { overall: 76, attack: 75, midfield: 75, defense: 74 }, // Czechia
  'nt_pol': { overall: 76, attack: 77, midfield: 75, defense: 75 }, // Poland
  'nt_esc': { overall: 76, attack: 76, midfield: 78, defense: 74 }, // Scotland
  'nt_gal': { overall: 75, attack: 72, midfield: 77, defense: 75 }, // Wales
  'nt_par': { overall: 75, attack: 75, midfield: 75, defense: 74 }, // Paraguay
  'nt_gan': { overall: 75, attack: 75, midfield: 73, defense: 75 }, // Ghana
  'nt_rdc': { overall: 75, attack: 77, midfield: 73, defense: 75 }, // Congo DR
  'nt_cor': { overall: 75, attack: 78, midfield: 74, defense: 75 }, // Korea Republic
  'nt_egi': { overall: 74, attack: 77, midfield: 75, defense: 73 }, // Egypt
  'nt_irl': { overall: 74, attack: 78, midfield: 71, defense: 75 }, // Republic of Ireland
  'nt_hun': { overall: 74, attack: 77, midfield: 74, defense: 74 }, // Hungary
  'nt_rom': { overall: 73, attack: 73, midfield: 72, defense: 73 }, // Romania
  'nt_nir': { overall: 72, attack: 67, midfield: 72, defense: 71 }, // Northern Ireland
  'nt_ara': { overall: 72, attack: 73, midfield: 73, defense: 72 }, // Saudi Arabia
  'nt_chi': { overall: 72, attack: 70, midfield: 71, defense: 71 }, // Chile
  'nt_cam': { overall: 72, attack: 75, midfield: 71, defense: 71 }, // Cameroon
  'nt_ven': { overall: 72, attack: 71, midfield: 73, defense: 69 }, // Venezuela
  'nt_per': { overall: 71, attack: 69, midfield: 71, defense: 70 }, // Peru
  'nt_fin': { overall: 71, attack: 70, midfield: 72, defense: 68 }, // Finland
  'nt_isl': { overall: 71, attack: 72, midfield: 72, defense: 67 }, // Iceland
  'nt_aus': { overall: 69, attack: 62, midfield: 69, defense: 70 }, // Australia
  'nt_idn': { overall: 69, attack: 59, midfield: 66, defense: 70 }, // Indonesia
  'nt_qat': { overall: 69, attack: 72, midfield: 67, defense: 67 }, // Qatar
  'nt_nzl': { overall: 68, attack: 69, midfield: 66, defense: 66 }, // New Zealand
  'nt_ind': { overall: 63, attack: 63, midfield: 62, defense: 62 }, // India
  'nt_vie': { overall: 63, attack: 63, midfield: 64, defense: 61 }, // Vietnam
};

export const SOFIFA_FC27_PLAYERS: SofifaFc27PlayerRating[] = [
  { clubId: 'eu_mci', name: "E. Haaland", age: 25, overall: 91, potential: 93, aliases: ["erling haaland","e haaland"], clubOnly: false },
  { clubId: 'eu_rma', name: "K. Mbappé", age: 27, overall: 91, potential: 94, aliases: ["kylian mbappe","k mbappe"], clubOnly: false },
  { clubId: 'eu_fcb', name: "Lamine Yamal", age: 18, overall: 90, potential: 95, aliases: ["lamine yamal","lamine yamal nasraoui ebana"], clubOnly: false },
  { clubId: 'eu_psg', name: "Vitinha", age: 26, overall: 90, potential: 92, aliases: ["vitinha","vitor machado ferreira"], clubOnly: true },
  { clubId: 'eu_rma', name: "J. Bellingham", age: 23, overall: 90, potential: 93, aliases: ["jude bellingham","j bellingham"], clubOnly: false },
  { clubId: 'eu_fcb', name: "Pedri", age: 23, overall: 90, potential: 93, aliases: ["pedri","pedro gonzalez lopez"], clubOnly: true },
  { clubId: 'eu_bay', name: "M. Olise", age: 24, overall: 90, potential: 93, aliases: ["michael olise","m olise"], clubOnly: false },
  { clubId: 'eu_fcb', name: "Raphinha", age: 29, overall: 90, potential: 91, aliases: ["raphinha","raphael dias belloli"], clubOnly: true },
  { clubId: 'eu_fcb', name: "Rodri", age: 30, overall: 90, potential: 91, aliases: ["rodri","rodrigo hernandez cascante"], clubOnly: true },
  { clubId: 'eu_psg', name: "O. Dembélé", age: 29, overall: 90, potential: 92, aliases: ["ousmane dembele","o dembele"], clubOnly: false },
  { clubId: 'eu_bay', name: "H. Kane", age: 32, overall: 90, potential: 90, aliases: ["harry kane","h kane"], clubOnly: false },
  { clubId: 'eu_rma', name: "T. Courtois", age: 34, overall: 90, potential: 90, aliases: ["thibaut courtois","t courtois"], clubOnly: false },
  { clubId: 'eu_psg', name: "W. Pacho", age: 24, overall: 89, potential: 91, aliases: ["willian pacho","w pacho"], clubOnly: false },
  { clubId: 'eu_psg', name: "Nuno Mendes", age: 24, overall: 89, potential: 92, aliases: ["nuno mendes","nuno alexandre tavares mendes"], clubOnly: false },
  { clubId: 'eu_psg', name: "K. Kvaratskhelia", age: 25, overall: 89, potential: 92, aliases: ["khvicha kvaratskhelia","k kvaratskhelia"], clubOnly: false },
  { clubId: 'eu_ars', name: "Gabriel", age: 28, overall: 89, potential: 90, aliases: ["gabriel magalhaes","gabriel","gabriel dos s magalhaes"], clubOnly: true },
  { clubId: 'wl_usa_mia', name: "L. Messi", age: 39, overall: 89, potential: 94, aliases: ["lionel messi","l messi"], clubOnly: false },
  { clubId: 'eu_psg', name: "João Neves", age: 21, overall: 88, potential: 92, aliases: ["joao neves","joao pedro goncalves neves"], clubOnly: false },
  { clubId: 'eu_ars', name: "W. Saliba", age: 25, overall: 88, potential: 90, aliases: ["william saliba","w saliba"], clubOnly: false },
  { clubId: 'eu_bay', name: "L. Díaz", age: 29, overall: 88, potential: 88, aliases: ["luis diaz","l diaz"], clubOnly: false },
  { clubId: 'eu_rma', name: "Vini Jr.", age: 25, overall: 88, potential: 92, aliases: ["vinicius junior","vinicius jr","vini jr","vinicius jose de oliveira junior"], clubOnly: false },
  { clubId: 'eu_psg', name: "A. Hakimi", age: 27, overall: 88, potential: 89, aliases: ["achraf hakimi","a hakimi"], clubOnly: false },
  { clubId: 'eu_ars', name: "D. Rice", age: 27, overall: 88, potential: 89, aliases: ["declan rice","d rice"], clubOnly: false },
  { clubId: 'eu_mci', name: "G. Donnarumma", age: 27, overall: 88, potential: 89, aliases: ["gianluigi donnarumma","g donnarumma"], clubOnly: false },
  { clubId: 'eu_bay', name: "D. Upamecano", age: 27, overall: 88, potential: 88, aliases: ["dayot upamecano","d upamecano"], clubOnly: false },
  { clubId: 'eu_ars', name: "David Raya", age: 30, overall: 88, potential: 88, aliases: ["david raya","david raya martin"], clubOnly: true },
  { clubId: 'eu_bay', name: "J. Kimmich", age: 31, overall: 88, potential: 89, aliases: ["joshua kimmich","j kimmich"], clubOnly: false },
  { clubId: 'eu_mun', name: "Bruno Fernandes", age: 31, overall: 88, potential: 89, aliases: ["bruno fernandes","bruno miguel borges fernandes"], clubOnly: false },
  { clubId: 'eu_liv', name: "V. van Dijk", age: 34, overall: 88, potential: 91, aliases: ["virgil van dijk","v van dijk"], clubOnly: false },
  { clubId: 'eu_psg', name: "D. Doué", age: 21, overall: 87, potential: 93, aliases: ["desire doue","d doue"], clubOnly: false },
  { clubId: 'eu_bvb', name: "N. Schlotterbeck", age: 26, overall: 87, potential: 89, aliases: ["nico schlotterbeck","n schlotterbeck"], clubOnly: false },
  { clubId: 'eu_ars', name: "B. Saka", age: 24, overall: 87, potential: 89, aliases: ["bukayo saka","b saka"], clubOnly: false },
  { clubId: 'eu_rma', name: "F. Valverde", age: 27, overall: 87, potential: 89, aliases: ["federico valverde","f valverde"], clubOnly: false },
  { clubId: 'eu_bvb', name: "G. Kobel", age: 28, overall: 87, potential: 89, aliases: ["gregor kobel","g kobel"], clubOnly: false },
  { clubId: 'eu_int', name: "L. Martínez", age: 28, overall: 87, potential: 89, aliases: ["lautaro martinez","l martinez"], clubOnly: false },
  { clubId: 'eu_psg', name: "Fabián Ruiz", age: 30, overall: 87, potential: 88, aliases: ["fabian ruiz","fabian ruiz pena"], clubOnly: false },
  { clubId: 'eu_int', name: "N. Barella", age: 29, overall: 87, potential: 88, aliases: ["nicolo barella","n barella"], clubOnly: false },
  { clubId: 'eu_acm', name: "M. Maignan", age: 30, overall: 87, potential: 88, aliases: ["mike maignan","m maignan"], clubOnly: false },
  { clubId: 'eu_liv', name: "Alisson", age: 33, overall: 87, potential: 90, aliases: ["alisson","alisson becker","alisson ramses becker"], clubOnly: true },
  { clubId: 'eu_tra_tr', name: "M. Salah", age: 34, overall: 87, potential: 91, aliases: ["mohamed salah","m salah"], clubOnly: false },
  { clubId: 'eu_psg', name: "Marquinhos", age: 32, overall: 87, potential: 88, aliases: ["marquinhos","marcos aoas correa"], clubOnly: true },
  { clubId: 'eu_atm', name: "J. Oblak", age: 33, overall: 87, potential: 91, aliases: ["jan oblak","j oblak"], clubOnly: false },
  { clubId: 'eu_fcb', name: "Pau Cubarsí", age: 19, overall: 86, potential: 91, aliases: ["pau cubarsi","pau cubarsi paredes"], clubOnly: false },
  { clubId: 'eu_fcb', name: "Joan García", age: 25, overall: 86, potential: 89, aliases: ["joan garcia","joan garcia pons"], clubOnly: true },
  { clubId: 'eu_bay', name: "J. Musiala", age: 23, overall: 86, potential: 90, aliases: ["jamal musiala","j musiala"], clubOnly: false },
  { clubId: 'eu_che', name: "M. Caicedo", age: 24, overall: 86, potential: 88, aliases: ["moises caicedo","m caicedo"], clubOnly: false },
  { clubId: 'eu_mci', name: "E. Anderson", age: 23, overall: 86, potential: 88, aliases: ["elliot anderson","e anderson"], clubOnly: false },
  { clubId: 'eu_ata', name: "M. Carnesecchi", age: 26, overall: 86, potential: 88, aliases: ["marco carnesecchi","m carnesecchi"], clubOnly: false },
  { clubId: 'eu_mci', name: "R. Cherki", age: 22, overall: 86, potential: 90, aliases: ["rayan cherki","r cherki"], clubOnly: false },
  { clubId: 'eu_ars', name: "Bruno Guimarães", age: 28, overall: 86, potential: 87, aliases: ["bruno guimaraes","bruno guimaraes moura"], clubOnly: false },
  { clubId: 'eu_mci', name: "E. Fernández", age: 25, overall: 86, potential: 88, aliases: ["enzo fernandez","e fernandez"], clubOnly: false },
  { clubId: 'eu_atm', name: "J. Alvarez", age: 26, overall: 86, potential: 89, aliases: ["julian alvarez","j alvarez"], clubOnly: false },
  { clubId: 'eu_mci', name: "Rúben Dias", age: 29, overall: 86, potential: 89, aliases: ["ruben dias","ruben santos gato alves dias"], clubOnly: false },
  { clubId: 'eu_juv', name: "Bremer", age: 29, overall: 86, potential: 86, aliases: ["gleison bremer","bremer","gleison bremer silva nascimento"], clubOnly: true },
  { clubId: 'eu_rma', name: "Cucurella", age: 27, overall: 86, potential: 86, aliases: ["marc cucurella","cucurella","marc cucurella saseta"], clubOnly: true },
  { clubId: 'eu_int', name: "A. Bastoni", age: 27, overall: 86, potential: 87, aliases: ["alessandro bastoni","a bastoni"], clubOnly: false },
  { clubId: 'eu_nap', name: "S. McTominay", age: 29, overall: 86, potential: 86, aliases: ["scott mctominay","s mctominay"], clubOnly: false },
  { clubId: 'eu_liv', name: "D. Szoboszlai", age: 25, overall: 86, potential: 88, aliases: ["dominik szoboszlai","d szoboszlai"], clubOnly: false },
  { clubId: 'eu_fcp', name: "Diogo Costa", age: 26, overall: 86, potential: 88, aliases: ["diogo costa","diogo meireles costa"], clubOnly: true },
  { clubId: 'eu_liv', name: "A. Isak", age: 26, overall: 86, potential: 88, aliases: ["alexander isak","a isak"], clubOnly: false },
  { clubId: 'eu_gal', name: "V. Osimhen", age: 27, overall: 86, potential: 88, aliases: ["victor osimhen","v osimhen"], clubOnly: false },
  { clubId: 'eu_fcb', name: "F. de Jong", age: 29, overall: 86, potential: 87, aliases: ["frenkie de jong","f de jong"], clubOnly: false },
  { clubId: 'eu_int', name: "F. Dimarco", age: 28, overall: 86, potential: 86, aliases: ["federico dimarco","f dimarco"], clubOnly: false },
  { clubId: 'eu_ars', name: "M. Ødegaard", age: 27, overall: 86, potential: 89, aliases: ["martin odegaard","m odegaard"], clubOnly: false },
  { clubId: 'eu_bay', name: "J. Tah", age: 30, overall: 86, potential: 87, aliases: ["jonathan tah","j tah"], clubOnly: false },
  { clubId: 'eu_fcb', name: "Fermín", age: 23, overall: 85, potential: 88, aliases: ["fermin lopez","fermin","fermin lopez marin"], clubOnly: true },
  { clubId: 'eu_liv', name: "B. Barcola", age: 23, overall: 85, potential: 89, aliases: ["bradley barcola","b barcola"], clubOnly: false },
  { clubId: 'eu_rma', name: "A. Güler", age: 21, overall: 85, potential: 90, aliases: ["arda guler","a guler"], clubOnly: false },
  { clubId: 'eu_che', name: "M. Rogers", age: 23, overall: 85, potential: 88, aliases: ["morgan rogers","m rogers"], clubOnly: false },
  { clubId: 'eu_che', name: "C. Palmer", age: 24, overall: 85, potential: 88, aliases: ["cole palmer","c palmer"], clubOnly: false },
  { clubId: 'eu_liv', name: "H. Ekitiké", age: 24, overall: 85, potential: 88, aliases: ["hugo ekitike","h ekitike"], clubOnly: false },
  { clubId: 'eu_liv', name: "F. Wirtz", age: 23, overall: 85, potential: 89, aliases: ["florian wirtz","f wirtz"], clubOnly: false },
  { clubId: 'eu_mci', name: "J. Gvardiol", age: 24, overall: 85, potential: 88, aliases: ["josko gvardiol","j gvardiol"], clubOnly: false },
  { clubId: 'eu_bvb', name: "F. Nmecha", age: 25, overall: 85, potential: 88, aliases: ["felix nmecha","f nmecha"], clubOnly: false },
  { clubId: 'eu_liv', name: "R. Gravenberch", age: 24, overall: 85, potential: 88, aliases: ["ryan gravenberch","r gravenberch"], clubOnly: false },
];

function normalizeKey(value: string): string {
  return (value || '')
    .replace(/ø/gi, 'o')
    .replace(/æ/gi, 'ae')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .replace(/[^a-z0-9\s'-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const CLUB_PLAYER_INDEX = new Map<string, SofifaFc27PlayerRating>();
const GLOBAL_PLAYER_INDEX = new Map<string, SofifaFc27PlayerRating>();

for (const entry of SOFIFA_FC27_PLAYERS) {
  for (const alias of entry.aliases) {
    const key = normalizeKey(alias);
    if (!key) continue;
    CLUB_PLAYER_INDEX.set(`${entry.clubId}::${key}`, entry);
    if (!entry.clubOnly && key.includes(' ') && !/^[a-z] /.test(key)) {
      GLOBAL_PLAYER_INDEX.set(key, entry);
    }
  }
}

export function resolveSofifaFc27ClubRating(clubId?: string): SofifaFc27TeamRating | null {
  if (!clubId) return null;
  return SOFIFA_FC27_CLUBS[clubId] || null;
}

export function resolveSofifaFc27NationRating(nationId?: string): SofifaFc27TeamRating | null {
  if (!nationId) return null;
  return SOFIFA_FC27_NATIONS[nationId] || null;
}

/**
 * Busca a avaliação oficial EA FC 27 (SoFIFA) de um jogador.
 * Prioriza correspondência exata no clube; para jogadores transferidos no save/catálogo,
 * aceita fallback global apenas para nomes compostos completos e faixa de overall compatível (evitando homônimos).
 */
export function resolveSofifaFc27PlayerRating(
  clubId: string,
  playerName: string,
  playerAge?: number,
  playerOverall?: number
): SofifaFc27PlayerRating | null {
  const key = normalizeKey(playerName);
  if (!key) return null;

  const clubHit = CLUB_PLAYER_INDEX.get(`${clubId}::${key}`);
  if (clubHit) {
    if (typeof playerAge === 'number' && Math.abs(playerAge - clubHit.age) > 4) {
      return null;
    }
    return clubHit;
  }

  // Fallback global apenas para nomes completos e jogadores já em nível de elite (>= 70)
  if (typeof playerOverall === 'number' && playerOverall < 70) {
    return null;
  }
  const globalHit = GLOBAL_PLAYER_INDEX.get(key);
  if (globalHit) {
    if (typeof playerAge === 'number' && Math.abs(playerAge - globalHit.age) > 4) {
      return null;
    }
    return globalHit;
  }

  return null;
}
