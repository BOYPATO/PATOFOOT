import {
  CompetitionType,
  EuropeanLeagueId,
  SouthAmericanLeagueId,
  WorldLeagueId,
} from '../types/game';

export type LeagueFolderRegionTag =
  | 'CONTINENTAL'
  | 'BRASIL'
  | 'EUROPA'
  | 'AMERICA_SUL'
  | 'MUNDO';

export type ContinentFolderId =
  | 'CONTINENTAIS'
  | 'MUNDIAIS'
  | 'AFRICA'
  | 'AMERICA_NORTE'
  | 'ASIA'
  | 'EUROPA'
  | 'OCEANIA'
  | 'SULAMERICA';

export interface LeagueFolderDetailRow {
  name: string;
  detail: string;
  clubs: string;
}

export interface CompetitionFolderEntry {
  id: string;
  name: string;
  flag: string;
  isContinental?: boolean;
  continentId: ContinentFolderId;
  regionTag: LeagueFolderRegionTag;
  competitions: CompetitionType[];
  saLeagueIds?: SouthAmericanLeagueId[];
  euLeagueIds?: EuropeanLeagueId[];
  wlLeagueIds?: WorldLeagueId[];
  isBrazil?: boolean;
  description: string;
  clubsSummary: string;
  headline: string;
  leaguesDetail: LeagueFolderDetailRow[];
  cupsHighlights: string[];
}

export interface ContinentFolderGroup {
  id: ContinentFolderId;
  name: string;
  shortLabel: string;
  subtitle: string;
  flag: string;
  isContinental?: boolean;
  accent: 'amber' | 'emerald' | 'sky' | 'indigo' | 'teal';
  countries: CompetitionFolderEntry[];
  competitions: CompetitionType[];
}

export const CONTINENTAL_LEAGUES_FOLDER: CompetitionFolderEntry = {
  id: 'CONTINENTAIS',
  name: 'Ligas Continentais',
  flag: '🌍',
  isContinental: true,
  continentId: 'CONTINENTAIS',
  regionTag: 'CONTINENTAL',
  competitions: [
    'libertadores',
    'sulamericana',
    'recopa_sulamericana',
    'champions_league',
    'europa_league',
    'conference_league',
    'uefa_supercup',
    'concacaf_champions',
    'afc_champions',
    'afc_champions_2',
    'caf_champions',
    'caf_confederation',
    'ofc_champions',
    'leagues_cup',
    'copa_internacional',
    'super_mundial_clubes',
    'intercontinental',
  ],
  description:
    'Libertadores, Sul-Americana, Recopa, Champions, Europa, Conference, CONCACAF, Leagues Cup, AFC, CAF, OFC e Mundiais FIFA',
  clubsSummary: '17 torneios continentais e mundiais',
  headline: 'Todas as grandes taças continentais e mundiais reunidas em uma pasta',
  leaguesDetail: [
    {
      name: 'CONMEBOL · Libertadores, Sul-Americana & Recopa',
      detail: 'Fase de grupos, mata-mata continental e confronto entre os campeões da América do Sul',
      clubs: '3 torneios',
    },
    {
      name: 'UEFA · Champions, Europa, Conference & Supercopa',
      detail: 'As noites europeias com fase de liga/grupos, mata-mata e decisão continental',
      clubs: '4 torneios',
    },
    {
      name: 'CAF · Liga dos Campeões & Copa das Confederações da África',
      detail: '32 clubes cada (16 países × 2 vagas) em 8 grupos e mata-mata ida e volta',
      clubs: '2 torneios',
    },
    {
      name: 'CONCACAF, AFC & OFC Champions',
      detail: 'Principais torneios continentais da América do Norte, Caribe, Ásia e Oceania',
      clubs: '3 torneios',
    },
    {
      name: 'Super Mundial de Clubes FIFA & Copa Intercontinental',
      detail: 'Campeões de todos os continentes disputando o topo do futebol mundial',
      clubs: '2 torneios',
    },
  ],
  cupsHighlights: [
    'Classificação direta via ligas nacionais e copas de cada país',
    'Sorteios oficiais de grupos e mata-mata em cada temporada',
    'Clima dinâmico, altitude e revisão de VAR nas decisões continentais',
    'Integração total com o ciclo da Copa do Mundo de 48 seleções',
  ],
};

export const WORLD_FIFA_FOLDER: CompetitionFolderEntry = {
  id: 'MUNDIAIS',
  name: 'Mundiais FIFA',
  flag: '🌐',
  isContinental: true,
  continentId: 'MUNDIAIS',
  regionTag: 'CONTINENTAL',
  competitions: [
    'copa_internacional',
    'super_mundial_clubes',
    'intercontinental',
  ],
  description:
    'Champions Internacional FIFA, Super Mundial de Clubes FIFA & Copa Intercontinental FIFA',
  clubsSummary: '3 torneios internacionais e mundiais',
  headline: 'Os 3 torneios globais e mundiais de clubes reunidos em uma pasta própria',
  leaguesDetail: [
    {
      name: 'Champions Internacional FIFA',
      detail: '32 clubes de todos os continentes em fase de grupos e mata-mata',
      clubs: '32 clubes',
    },
    {
      name: 'Super Mundial de Clubes FIFA',
      detail: 'Torneio mundial quadrienal reunindo os campeões e melhores ranqueados das 6 confederações',
      clubs: '32 clubes',
    },
    {
      name: 'Copa Intercontinental FIFA',
      detail: 'Confronto anual entre os campeões continentais da temporada pelo título mundial',
      clubs: 'Mata-mata mundial',
    },
  ],
  cupsHighlights: [
    'Classificação direta dos campeões da Libertadores, Champions UEFA, CAF, AFC, CONCACAF e OFC',
    'Disputas globais em sede neutra com formato oficial da FIFA',
  ],
};

const RAW_COUNTRY_FOLDERS: CompetitionFolderEntry[] = [
  {
    id: 'RSA',
    name: 'África do Sul',
    flag: '🇿🇦',
    continentId: 'AFRICA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['rsa_psl'],
    competitions: ['rsa_psl', 'wl_cup_rsa'],
    description: 'Premier Soccer League & Nedbank Cup',
    clubsSummary: '16 clubes · Liga + Copa (32 clubes)',
    headline: 'Mamelodi Sundowns, Orlando Pirates, Kaizer Chiefs e Stellenbosch na elite sul-africana',
    leaguesDetail: [
      { name: 'Premier Soccer League', detail: 'Mamelodi Sundowns, Orlando Pirates, Kaizer Chiefs, Stellenbosch', clubs: '16 clubes' },
    ],
    cupsHighlights: ['Nedbank Cup com 32 clubes', 'Representantes africanos em torneios globais'],
  },
  {
    id: 'GER',
    name: 'Alemanha',
    flag: '🇩🇪',
    continentId: 'EUROPA',
    regionTag: 'EUROPA',
    euLeagueIds: ['ger_bundesliga', 'ger_bundesliga2'],
    competitions: ['ger_bundesliga', 'ger_bundesliga2', 'ger_dfb_pokal', 'ger_supercup'],
    description: 'Bundesliga, 2. Bundesliga, DFB-Pokal & Supercopa da Alemanha',
    clubsSummary: '36+ clubes · 2 divisões + 2 copas',
    headline: 'Bundesliga, 2. Bundesliga e a tradição da Copa da Alemanha',
    leaguesDetail: [
      { name: 'Bundesliga', detail: '1ª divisão alemã · 18 clubes · acesso à Champions League', clubs: '18 clubes' },
      { name: '2. Bundesliga', detail: '2ª divisão alemã · 18 clubes · playoff de acesso/rebaixamento', clubs: '18 clubes' },
    ],
    cupsHighlights: ['DFB-Pokal em mata-mata nacional', 'Supercopa da Alemanha abrindo a temporada'],
  },
  {
    id: 'ANG',
    name: 'Angola',
    flag: '🇦🇴',
    continentId: 'AFRICA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['ang_girabola'],
    competitions: ['ang_girabola', 'wl_cup_ang'],
    description: 'Girabola & Taça de Angola',
    clubsSummary: '16 clubes · Liga + Copa (32 clubes)',
    headline: 'Petro de Luanda, 1.º de Agosto, Sagrada Esperança e Interclube no Girabola',
    leaguesDetail: [
      { name: 'Girabola', detail: 'Petro de Luanda, 1.º de Agosto, Sagrada Esperança, Wiliete de Benguela', clubs: '16 clubes' },
    ],
    cupsHighlights: ['Taça de Angola (32 clubes)', 'Representantes africanos em torneios globais'],
  },
  {
    id: 'SAU',
    name: 'Arábia Saudita',
    flag: '🇸🇦',
    continentId: 'ASIA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['sau_pro'],
    competitions: ['sau_pro', 'wl_cup_sau'],
    description: 'Saudi Pro League & Copa do Rei Saudita',
    clubsSummary: '36 clubes · Liga (18) + Copa (36)',
    headline: 'Estrelas mundiais na Saudi Pro League rumo à Champions da Ásia',
    leaguesDetail: [
      { name: 'Saudi Pro League', detail: '1ª divisão saudita · Al-Hilal, Al-Nassr, Al-Ittihad, Al-Ahli', clubs: '18 clubes' },
    ],
    cupsHighlights: ['Copa do Rei Saudita (36 clubes)', 'Vagas diretas na AFC Champions League'],
  },
  {
    id: 'ALG',
    name: 'Argélia',
    flag: '🇩🇿',
    continentId: 'AFRICA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['alg_ligue1'],
    competitions: ['alg_ligue1', 'wl_cup_alg'],
    description: "Ligue Professionnelle 1 & Coupe d'Algérie",
    clubsSummary: '16 clubes · Liga + Copa (32 clubes)',
    headline: 'MC Alger, CR Belouizdad, USM Alger e JS Kabylie na elite argelina',
    leaguesDetail: [
      { name: 'Ligue Professionnelle 1', detail: 'MC Alger, CR Belouizdad, USM Alger, JS Kabylie', clubs: '16 clubes' },
    ],
    cupsHighlights: ["Coupe d'Algérie com 32 clubes", 'Representantes africanos em torneios globais'],
  },
  {
    id: 'UAE',
    name: 'Emirados Árabes Unidos',
    flag: '🇦🇪',
    continentId: 'ASIA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['uae_pro'],
    competitions: ['uae_pro', 'wl_cup_uae'],
    description: 'UAE Pro League & Copa dos Emirados Árabes Unidos',
    clubsSummary: '16 clubes · Liga (14) + Copa (16)',
    headline: 'Al Ain, Shabab Al Ahli, Al Wasl e Sharjah na elite dos Emirados',
    leaguesDetail: [
      { name: 'UAE Pro League', detail: '1ª divisão dos Emirados · 14 clubes em turno e returno', clubs: '14 clubes' },
    ],
    cupsHighlights: ['Copa dos Emirados Árabes Unidos (16 clubes)', 'Vagas para a AFC Champions League'],
  },
  {
    id: 'QAT',
    name: 'Catar',
    flag: '🇶🇦',
    continentId: 'ASIA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['qat_stars'],
    competitions: ['qat_stars', 'wl_cup_qat'],
    description: 'Qatar Stars League & Copa do Catar',
    clubsSummary: '16 clubes · Liga (12) + Copa (16)',
    headline: 'Al-Sadd, Al-Duhail, Al-Rayyan e Al-Gharafa na elite do Catar',
    leaguesDetail: [
      { name: 'Qatar Stars League', detail: '1ª divisão do Catar · 12 clubes em turno e returno', clubs: '12 clubes' },
    ],
    cupsHighlights: ['Copa do Catar (16 clubes)', 'Vagas para a AFC Champions League'],
  },
  {
    id: 'IRN',
    name: 'Irã',
    flag: '🇮🇷',
    continentId: 'ASIA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['irn_pro'],
    competitions: ['irn_pro', 'wl_cup_irn'],
    description: 'Iran Pro League & Copa do Irã (Hazfi Cup)',
    clubsSummary: '24 clubes · Liga (18) + Copa (24)',
    headline: 'Persepolis, Esteghlal, Sepahan e Tractor na elite iraniana',
    leaguesDetail: [
      { name: 'Iran Pro League', detail: '1ª divisão do Irã · 18 clubes em turno e returno', clubs: '18 clubes' },
    ],
    cupsHighlights: ['Copa do Irã / Hazfi Cup (24 clubes)', 'Vagas para a AFC Champions League'],
  },
  {
    id: 'UZB',
    name: 'Uzbequistão',
    flag: '🇺🇿',
    continentId: 'ASIA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['uzb_super'],
    competitions: ['uzb_super', 'wl_cup_uzb'],
    description: 'Uzbekistan Super League & Copa do Uzbequistão',
    clubsSummary: '16 clubes · Liga (16) + Copa (16)',
    headline: 'Pakhtakor, Nasaf Qarshi, Navbahor e AGMK na elite uzbeque',
    leaguesDetail: [
      { name: 'Uzbekistan Super League', detail: '1ª divisão do Uzbequistão · 16 clubes em turno e returno', clubs: '16 clubes' },
    ],
    cupsHighlights: ['Copa do Uzbequistão (16 clubes)', 'Vagas para a AFC Champions League'],
  },
  {
    id: 'THA',
    name: 'Tailândia',
    flag: '🇹🇭',
    continentId: 'ASIA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['tha_league1'],
    competitions: ['tha_league1', 'wl_cup_tha'],
    description: 'Thai League 1 & Copa da Tailândia (Thai FA Cup)',
    clubsSummary: '16 clubes · Liga (16) + Copa (16)',
    headline: 'Buriram United, BG Pathum, Bangkok United e Port FC na elite tailandesa',
    leaguesDetail: [
      { name: 'Thai League 1', detail: '1ª divisão da Tailândia · 16 clubes em turno e returno', clubs: '16 clubes' },
    ],
    cupsHighlights: ['Copa da Tailândia / Thai FA Cup (16 clubes)', 'Vagas para a AFC Champions League'],
  },
  {
    id: 'IRQ',
    name: 'Iraque',
    flag: '🇮🇶',
    continentId: 'ASIA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['irq_stars'],
    competitions: ['irq_stars', 'wl_cup_irq'],
    description: 'Iraq Stars League & Copa do Iraque (Iraq FA Cup)',
    clubsSummary: '20 clubes · Liga (20) + Copa (20)',
    headline: 'Al-Shorta, Al-Quwa Al-Jawiya, Al-Zawraa e Al-Talaba na elite iraquiana',
    leaguesDetail: [
      { name: 'Iraq Stars League', detail: '1ª divisão do Iraque · 20 clubes em turno e returno', clubs: '20 clubes' },
    ],
    cupsHighlights: ['Copa do Iraque / Iraq FA Cup (20 clubes)', 'Vagas para a AFC Champions League'],
  },
  {
    id: 'IND',
    name: 'Índia',
    flag: '🇮🇳',
    continentId: 'ASIA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['ind_isl'],
    competitions: ['ind_isl', 'wl_cup_ind'],
    description: 'Indian Super League & Copa da Índia (Indian Super Cup)',
    clubsSummary: '24 clubes · Liga (13) + Copa (24)',
    headline: 'Mohun Bagan, East Bengal, Mumbai City e FC Goa na elite indiana',
    leaguesDetail: [
      { name: 'Indian Super League', detail: '1ª divisão da Índia · 13 clubes em turno e returno', clubs: '13 clubes' },
    ],
    cupsHighlights: ['Copa da Índia / Indian Super Cup (24 clubes)', 'Vagas para a AFC Champions League'],
  },
  {
    id: 'BHR',
    name: 'Bahrein',
    flag: '🇧🇭',
    continentId: 'ASIA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['bhr_premier'],
    competitions: ['bhr_premier', 'wl_cup_bhr'],
    description: "Bahrain Premier League & Copa do Bahrein (King's Cup)",
    clubsSummary: '16 clubes · Liga (12) + Copa (16)',
    headline: 'Al-Muharraq, Al-Riffa, Al-Khaldiya e Manama Club na elite do Bahrein',
    leaguesDetail: [
      { name: 'Bahrain Premier League', detail: '1ª divisão do Bahrein · 12 clubes em turno e returno', clubs: '12 clubes' },
    ],
    cupsHighlights: ["Copa do Bahrein / King's Cup (16 clubes)", 'Vagas para a AFC Champions League'],
  },
  {
    id: 'ARG',
    name: 'Argentina',
    flag: '🇦🇷',
    continentId: 'SULAMERICA',
    regionTag: 'AMERICA_SUL',
    saLeagueIds: ['liga_arg', 'liga_arg_2'],
    competitions: ['liga_arg', 'liga_arg_2', 'sa_copa_argentina', 'sa_supercopa_argentina'],
    description: 'Liga Profesional, Primera Nacional (2ª Divisão), Copa Argentina & Supercopa Argentina',
    clubsSummary: '68 clubes · 2 divisões + 2 copas nacionais',
    headline: 'Elite de 30 clubes, Primera Nacional em 2 zonas e Copa Argentina',
    leaguesDetail: [
      { name: 'Liga Profesional Argentina', detail: '30 clubes · Apertura, Clausura & Liga Geral (AFA out/2026)', clubs: '30 clubes' },
      { name: 'Primera Nacional (2ª Divisão)', detail: '36 clubes em 2 zonas de 18 · Final & Torneio Reducido (2 acessos)', clubs: '36 clubes' },
    ],
    cupsHighlights: ['Copa Argentina com clubes de todas as divisões', 'Supercopa Argentina', 'Classificação para Libertadores e Sul-Americana'],
  },
  {
    id: 'BEL',
    name: 'Bélgica',
    flag: '🇧🇪',
    continentId: 'EUROPA',
    regionTag: 'EUROPA',
    euLeagueIds: ['bel_pro_league', 'bel_challenger_pro'],
    competitions: ['bel_pro_league', 'bel_challenger_pro', 'bel_croky_cup', 'bel_supercup'],
    description: 'Jupiler Pro League, Challenger Pro League, Croky Cup & Supercopa da Bélgica',
    clubsSummary: '36 clubes · 2 divisões + 2 copas',
    headline: 'Jupiler Pro League (18) e Challenger Pro League (15 · reformulação 2026/27)',
    leaguesDetail: [
      { name: 'Jupiler Pro League', detail: 'Club Brugge, Anderlecht, Genk, Union SG, Antwerp, Gent e mais', clubs: '18 clubes' },
      { name: 'Challenger Pro League (2ª Divisão)', detail: '15 clubes (11 principais + 4 sub-23) · 30 rodadas (28 jogos/clube) · Campeão sobe direto · 2º–5º Promotion Play-offs · 2 rebaixados sem proteção sub-23', clubs: '15 clubes' },
    ],
    cupsHighlights: ['Croky Cup (sem equipes sub-23)', 'Supercopa da Bélgica', 'Vagas nas competições da UEFA'],
  },
  {
    id: 'UKR',
    name: 'Ucrânia',
    flag: '🇺🇦',
    continentId: 'EUROPA',
    regionTag: 'EUROPA',
    euLeagueIds: ['ukr_premier'],
    competitions: ['ukr_premier', 'ukr_cup', 'ukr_supercup'],
    description: 'Premier Liha, Copa da Ucrânia (32 clubes) & Supercopa da Ucrânia',
    clubsSummary: '16 clubes na liga · 32 clubes na copa + Supercopa',
    headline: 'Premier Liha com Shakhtar, Dynamo Kyiv, Polissya e Karpaty Lviv',
    leaguesDetail: [
      { name: 'Premier Liha', detail: 'Shakhtar Donetsk, Dynamo Kyiv, Polissya Zhytomyr, Karpaty Lviv, Metalist 1925, LNZ Cherkasy, Zorya, Kryvbas e mais', clubs: '16 clubes' },
    ],
    cupsHighlights: ['Copa da Ucrânia com 32 clubes', 'Supercopa da Ucrânia no início da temporada', 'Vagas nas competições da UEFA'],
  },
  {
    id: 'CZE',
    name: 'República Tcheca',
    flag: '🇨🇿',
    continentId: 'EUROPA',
    regionTag: 'EUROPA',
    euLeagueIds: ['cze_chance_liga'],
    competitions: ['cze_chance_liga', 'cze_mol_cup', 'cze_supercup'],
    description: 'Chance Liga (16 clubes), Copa da República Tcheca (32 clubes) & Supercopa Tcheca',
    clubsSummary: '16 clubes na liga · 32 clubes na copa + Supercopa',
    headline: 'Chance Liga com Sparta Praha, Slavia Praha, Viktoria Plzeň, Baník Ostrava e mais',
    leaguesDetail: [
      { name: 'Chance Liga', detail: 'Slavia Praha, Sparta Praha, Viktoria Plzeň, FK Jablonec, Baník Ostrava, Sigma Olomouc, Slovan Liberec e mais', clubs: '16 clubes' },
    ],
    cupsHighlights: ['Copa da República Tcheca (MOL Cup) com 32 clubes', 'Supercopa Tcheca no início da temporada', 'Vagas nas competições da UEFA'],
  },
  {
    id: 'AUT',
    name: 'Áustria',
    flag: '🇦🇹',
    continentId: 'EUROPA',
    regionTag: 'EUROPA',
    euLeagueIds: ['aut_bundesliga'],
    competitions: ['aut_bundesliga', 'aut_ofb_cup', 'aut_supercup'],
    description: 'Bundesliga (12 clubes), Copa da Áustria (28 clubes) & Supercopa da Áustria',
    clubsSummary: '12 clubes na liga (22 rodadas) · 28 clubes na copa + Supercopa',
    headline: 'Bundesliga Austríaca com RB Salzburg, Sturm Graz, LASK, Rapid Viena e Austria Viena',
    leaguesDetail: [
      { name: 'Bundesliga (Áustria)', detail: 'RB Salzburg, Sturm Graz, LASK, Rapid Viena, Austria Viena, Wolfsberger AC, Hartberg e mais', clubs: '12 clubes' },
    ],
    cupsHighlights: ['Copa da Áustria: 16 da 2ª divisão duelam por 4 vagas e se juntam aos 12 da Bundesliga', 'Supercopa da Áustria', 'Vagas nas competições da UEFA'],
  },
  {
    id: 'POL',
    name: 'Polônia',
    flag: '🇵🇱',
    continentId: 'EUROPA',
    regionTag: 'EUROPA',
    euLeagueIds: ['pol_ekstraklasa'],
    competitions: ['pol_ekstraklasa', 'pol_puchar_polski', 'pol_supercup'],
    description: 'Ekstraklasa (18 clubes), Copa da Polônia (32 clubes) & Supercopa da Polônia',
    clubsSummary: '18 clubes na liga (34 rodadas) · 32 clubes na copa + Supercopa',
    headline: 'Ekstraklasa com Legia, Lech Poznań, Raków, Jagiellonia, Wisła Kraków e Górnik Zabrze',
    leaguesDetail: [
      { name: 'Ekstraklasa', detail: 'Legia Warszawa, Lech Poznań, Jagiellonia, Raków, Pogoń Szczecin, Górnik Zabrze, Cracovia e mais', clubs: '18 clubes' },
    ],
    cupsHighlights: ['Copa da Polônia (Puchar Polski) com 32 clubes', 'Supercopa da Polônia no início da temporada', 'Vagas nas competições da UEFA'],
  },
  {
    id: 'SRB',
    name: 'Sérvia',
    flag: '🇷🇸',
    continentId: 'EUROPA',
    regionTag: 'EUROPA',
    euLeagueIds: ['srb_superliga'],
    competitions: ['srb_superliga', 'srb_kup_srbije', 'srb_supercup'],
    description: 'SuperLiga (14 clubes), Copa da Sérvia (32 clubes) & Supercopa da Sérvia',
    clubsSummary: '14 clubes na liga (26 rodadas) · 32 clubes na copa + Supercopa',
    headline: 'SuperLiga com Estrela Vermelha, Partizan, Vojvodina, Čukarički, Radnički 1923 e OFK Beograd',
    leaguesDetail: [
      { name: 'SuperLiga da Sérvia', detail: 'Estrela Vermelha, Partizan, Vojvodina, Čukarički, Radnički 1923, Novi Pazar, OFK Beograd e mais', clubs: '14 clubes' },
    ],
    cupsHighlights: ['Copa da Sérvia (Kup Srbije) com 32 clubes', 'Supercopa da Sérvia no início da temporada', 'Vagas nas competições da UEFA'],
  },
  {
    id: 'BOL',
    name: 'Bolívia',
    flag: '🇧🇴',
    continentId: 'SULAMERICA',
    regionTag: 'AMERICA_SUL',
    saLeagueIds: ['liga_bol', 'liga_bol_2'],
    competitions: ['liga_bol', 'liga_bol_2', 'sa_copa_bolivia', 'sa_supercopa_bolivia'],
    description: 'División Profesional (Z-2), Segunda Divisão (16 clubes · 2 acessos / 2 descensos), Copa & Supercopa',
    clubsSummary: '32 clubes (1ª e 2ª Divisão) · 2 acessos e 2 rebaixamentos + 2 copas',
    headline: 'Pirâmide boliviana com División Profesional e Segunda Divisão (Copa Simón Bolívar)',
    leaguesDetail: [
      { name: 'División Profesional', detail: 'Bolívar, The Strongest, Always Ready, Blooming e Oriente Petrolero · Z-2 cai à 2ª', clubs: '16 clubes' },
      { name: 'Segunda Divisão (Copa Simón Bolívar)', detail: 'Turno e returno (30 rodadas) · 2 acessos diretos e 2 rebaixados', clubs: '16 clubes' },
    ],
    cupsHighlights: ['Copa da Bolívia (32 clubes · 1ª + 2ª Divisão) e Supercopa Boliviana', 'Fator altitude real no motor 2D'],
  },
  {
    id: 'BRASIL',
    name: 'Brasil',
    flag: '🇧🇷',
    continentId: 'SULAMERICA',
    regionTag: 'BRASIL',
    isBrazil: true,
    competitions: [
      'serie_a',
      'serie_b',
      'serie_c',
      'serie_d',
      'copa_brasil',
      'supercopa_brasil',
      'copa_nordeste',
      'copa_verde',
      'estadual',
    ],
    description: 'Séries A, B, C e D, Copa do Brasil, Supercopa Rei, Copa do Nordeste, Copa Verde e 27 Estaduais',
    clubsSummary: '337 clubes · 4 Séries + 27 Estaduais + 4 Copas',
    headline: 'Pirâmide nacional completa e todos os 27 Campeonatos Estaduais',
    leaguesDetail: [
      { name: 'Brasileirão Série A', detail: 'Pontos corridos · 38 rodadas · 7 vagas Libertadores (G4+5º/CdB), 6 Sula e Z4', clubs: '20 clubes' },
      { name: 'Brasileirão Série B', detail: 'Corrida pelo acesso à elite · 38 rodadas', clubs: '20 clubes' },
      { name: 'Brasileirão Série C', detail: 'Primeira fase + quadrangular do acesso', clubs: '24 clubes' },
      { name: 'Brasileirão Série D', detail: 'Grupos regionais e mata-mata nacional', clubs: '96 clubes' },
      { name: '27 Campeonatos Estaduais', detail: 'Paulistão, Carioca, Mineiro, Gaúcho, Baiano, Pernambucano, Cearense, Potiguar e todos os estados', clubs: '177 clubes estaduais' },
    ],
    cupsHighlights: [
      'Copa do Brasil em mata-mata nacional completo',
      'Supercopa Rei abrindo oficialmente a temporada',
      'Copa do Nordeste e Copa Verde integradas ao calendário',
      'Vagas reais para Libertadores e Sul-Americana',
    ],
  },
  {
    id: 'CMR',
    name: 'Camarões',
    flag: '🇨🇲',
    continentId: 'AFRICA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['cmr_elite1'],
    competitions: ['cmr_elite1', 'wl_cup_cmr'],
    description: 'MTN Elite One & Copa dos Camarões (Cameroonian Cup)',
    clubsSummary: '14 clubes · Liga + Copa (16 clubes)',
    headline: 'Coton Sport, Canon Yaoundé, Colombe Sportive e Dynamo Douala na elite camaronesa',
    leaguesDetail: [
      { name: 'MTN Elite One', detail: 'Coton Sport, Canon Yaoundé, Colombe Sportive, Dynamo Douala, Victoria United', clubs: '14 clubes' },
    ],
    cupsHighlights: ['Copa dos Camarões / Cameroonian Cup (16 clubes)', 'Representantes africanos em torneios globais'],
  },
  {
    id: 'CAN',
    name: 'Canadá',
    flag: '🇨🇦',
    continentId: 'AMERICA_NORTE',
    regionTag: 'MUNDO',
    wlLeagueIds: ['can_cpl'],
    competitions: ['can_cpl', 'wl_cup_can'],
    description: 'Canadian Premier League & Canadian Championship (16 clubes)',
    clubsSummary: '8 clubes CPL + 8 extras na Copa (16 clubes)',
    headline: 'Canadian Premier League e Copa do Canadá com 16 clubes',
    leaguesDetail: [
      { name: 'Canadian Premier League', detail: 'Forge FC, Cavalry, Pacific, Atlético Ottawa e rivais', clubs: '8 clubes' },
    ],
    cupsHighlights: ['Canadian Championship com 16 clubes (CPL + MLS + League1)', 'Classificação para a CONCACAF Champions Cup'],
  },
  {
    id: 'CRC',
    name: 'Costa Rica',
    flag: '🇨🇷',
    continentId: 'AMERICA_NORTE',
    regionTag: 'MUNDO',
    wlLeagueIds: ['crc_primera'],
    competitions: ['crc_primera', 'wl_cup_crc'],
    description: 'Primera División & Copa da Costa Rica (26 clubes)',
    clubsSummary: '26 clubes · Liga (10) + Copa (26)',
    headline: 'Saprissa, Alajuelense, Herediano e a tradicional elite tica',
    leaguesDetail: [
      { name: 'Primera División', detail: 'Saprissa, Alajuelense, Herediano, Cartaginés e rivais', clubs: '10 clubes' },
    ],
    cupsHighlights: ['Copa da Costa Rica (Torneo de Copa) com 26 clubes', 'Vaga na CONCACAF Champions Cup'],
  },
  {
    id: 'JAM',
    name: 'Jamaica',
    flag: '🇯🇲',
    continentId: 'AMERICA_NORTE',
    regionTag: 'MUNDO',
    wlLeagueIds: ['jam_premier'],
    competitions: ['jam_premier', 'wl_cup_jam'],
    description: 'Jamaica Premier League & Copa da Jamaica (32 clubes)',
    clubsSummary: '32 clubes · Liga (14) + Copa (32)',
    headline: 'Mount Pleasant, Cavalier, Portmore United, Arnett Gardens e a elite jamaicana',
    leaguesDetail: [
      { name: 'Jamaica Premier League', detail: '14 clubes em turno e returno (26 rodadas)', clubs: '14 clubes' },
    ],
    cupsHighlights: ['Copa da Jamaica (JFF Champions Cup) com 32 clubes', 'Mata-mata nacional da 1ª Fase à Grande Final'],
  },
  {
    id: 'HON',
    name: 'Honduras',
    flag: '🇭🇳',
    continentId: 'AMERICA_NORTE',
    regionTag: 'MUNDO',
    wlLeagueIds: ['hon_liga'],
    competitions: ['hon_liga', 'wl_cup_hon'],
    description: 'Liga Nacional & Copa da Honduras (32 clubes)',
    clubsSummary: '32 clubes · Liga (12) + Copa (32)',
    headline: 'Olimpia, Motagua, Marathón, Real España e a força do futebol hondurenho',
    leaguesDetail: [
      { name: 'Liga Nacional', detail: '12 clubes em turno e returno (22 rodadas)', clubs: '12 clubes' },
    ],
    cupsHighlights: ['Copa da Honduras com 32 clubes', 'Mata-mata nacional da 1ª Fase à Grande Final'],
  },
  {
    id: 'PAN',
    name: 'Panamá',
    flag: '🇵🇦',
    continentId: 'AMERICA_NORTE',
    regionTag: 'MUNDO',
    wlLeagueIds: ['pan_lpf'],
    competitions: ['pan_lpf', 'wl_cup_pan'],
    description: 'Liga Panameña de Fútbol & Copa do Panamá (16 clubes)',
    clubsSummary: '16 clubes · Liga (12) + Copa (16)',
    headline: 'Plaza Amador, Tauro, Árabe Unido, CAI e a elite do futebol panamenho',
    leaguesDetail: [
      { name: 'Liga Panameña de Fútbol', detail: '12 clubes em turno e returno (22 rodadas)', clubs: '12 clubes' },
    ],
    cupsHighlights: ['Copa do Panamá com 16 clubes', 'Oitavas de Final à Grande Final em jogo único'],
  },
  {
    id: 'SLV',
    name: 'El Salvador',
    flag: '🇸🇻',
    continentId: 'AMERICA_NORTE',
    regionTag: 'MUNDO',
    wlLeagueIds: ['slv_primera'],
    competitions: ['slv_primera', 'wl_cup_slv'],
    description: 'Primera División & Copa de El Salvador (16 clubes)',
    clubsSummary: '16 clubes · Liga (12) + Copa (16)',
    headline: 'FAS, L.A. Firpo, Alianza, Águila, Isidro Metapán e a elite salvadorenha',
    leaguesDetail: [
      { name: 'Primera División', detail: '12 clubes em turno e returno (22 rodadas)', clubs: '12 clubes' },
    ],
    cupsHighlights: ['Copa de El Salvador com 16 clubes', 'Oitavas de Final à Grande Final em jogo único'],
  },
  {
    id: 'GUA',
    name: 'Guatemala',
    flag: '🇬🇹',
    continentId: 'AMERICA_NORTE',
    regionTag: 'MUNDO',
    wlLeagueIds: ['gua_liga'],
    competitions: ['gua_liga', 'wl_cup_gua'],
    description: 'Liga Nacional & Copa da Guatemala (16 clubes)',
    clubsSummary: '16 clubes · Liga (12) + Copa (16)',
    headline: 'Comunicaciones, Municipal, Antigua, Xelajú, Cobán Imperial e a força chapina',
    leaguesDetail: [
      { name: 'Liga Nacional', detail: '12 clubes em turno e returno (22 rodadas)', clubs: '12 clubes' },
    ],
    cupsHighlights: ['Copa da Guatemala com 16 clubes', 'Oitavas de Final à Grande Final em jogo único'],
  },
  {
    id: 'CONCACAF_ESP',
    name: 'Liga Especial (CONCACAF)',
    flag: '🌎',
    continentId: 'AMERICA_NORTE',
    regionTag: 'MUNDO',
    wlLeagueIds: ['concacaf_especial'],
    competitions: ['concacaf_especial', 'wl_cup_concacaf_esp'],
    description: 'Liga Especial (12 clubes de 6 países) & Copa da Liga Especial',
    clubsSummary: '12 clubes · 6 países (Nicarágua, Haiti, Belize, Rep. Dominicana, Trinidad e Tobago, Suriname)',
    headline: 'Real Estelí, Diriangén, SV Robinhood, Violette AC, CA Pantoja e gigantes caribenhos e centro-americanos',
    leaguesDetail: [
      { name: 'Liga Especial (CONCACAF)', detail: '12 clubes em turno e returno (22 rodadas)', clubs: '12 clubes' },
    ],
    cupsHighlights: [
      'Copa da Liga Especial: 4 grupos de 3 times (turno e returno)',
      'Só o campeão de cada grupo avança',
      'Semifinais e Final em jogos de ida e volta',
    ],
  },
  {
    id: 'CHI',
    name: 'Chile',
    flag: '🇨🇱',
    continentId: 'SULAMERICA',
    regionTag: 'AMERICA_SUL',
    saLeagueIds: ['liga_chi', 'liga_chi_2'],
    competitions: ['liga_chi', 'liga_chi_2', 'sa_copa_chile', 'sa_supercopa_chile'],
    description: 'Liga de Primera (Z-2), Primera B (16 clubes · Liguilla 2º–8º), Copa Chile (32 clubes) & Supercopa',
    clubsSummary: '32 clubes · 2 ligas + 2 copas',
    headline: 'Clássicos de Santiago, Liguilla de Ascenso e Copa Chile com 32 clubes',
    leaguesDetail: [
      { name: 'Liga de Primera (1ª)', detail: 'Colo-Colo, Universidad de Chile, Universidad Católica, Cobreloa, San Luis (Z-2)', clubs: '16 clubes' },
      { name: 'Primera B / Liga de Ascenso (2ª)', detail: 'Turno e returno (30 rodadas) · 1º acesso direto + Liguilla (2º–8º) · Z-1', clubs: '16 clubes' },
    ],
    cupsHighlights: ['Copa Chile com 32 clubes (16 da 1ª + 16 da 2ª) e Supercopa do Chile', 'Vagas na Libertadores e Sul-Americana'],
  },
  {
    id: 'COL',
    name: 'Colômbia',
    flag: '🇨🇴',
    continentId: 'SULAMERICA',
    regionTag: 'AMERICA_SUL',
    saLeagueIds: ['liga_col', 'liga_col_2'],
    competitions: ['liga_col', 'liga_col_2', 'sa_copa_colombia', 'sa_superliga_colombia'],
    description: 'Liga BetPlay (Apertura/Finalización · Z-2 Promedios), Torneo BetPlay (16 clubes · 2 acessos), Copa (36 clubes) & Superliga',
    clubsSummary: '36 clubes · 2 divisões + 2 copas',
    headline: 'Apertura e Finalización com Quadrangulares, Promedios, Torneo BetPlay e Copa Colômbia com 36 clubes',
    leaguesDetail: [
      { name: 'Liga BetPlay (Primera A)', detail: '20 clubes · Apertura & Finalización (19 rodadas + Quadrangulares + Final) · Reclasificación & Promedios (Z-2)', clubs: '20 clubes' },
      { name: 'Torneo BetPlay (Primera B)', detail: '16 clubes · Torneo I & II (15 rodadas + Quadrangulares + Final) · Gran Final/Repechaje (2 acessos, sem descenso)', clubs: '16 clubes' },
    ],
    cupsHighlights: ['Copa Colômbia com 36 clubes (20 da 1ª + 16 da 2ª) e Superliga BetPlay', '8 vagas CONMEBOL (4 Libertadores + 4 Sul-Americana) com repasse e trava'],
  },
  {
    id: 'CIV',
    name: 'Costa do Marfim',
    flag: '🇨🇮',
    continentId: 'AFRICA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['civ_ligue1'],
    competitions: ['civ_ligue1', 'wl_cup_civ'],
    description: "Ligue 1 de Côte d'Ivoire & Copa da Costa do Marfim",
    clubsSummary: '16 clubes · Liga + Copa (32 clubes)',
    headline: "ASEC Mimosas, FC San Pédro, Stade d'Abidjan e AFAD Djékanou na elite marfinense",
    leaguesDetail: [
      { name: "Ligue 1 de Côte d'Ivoire", detail: "ASEC Mimosas, FC San Pédro, Stade d'Abidjan, AFAD Djékanou, SO Armée", clubs: '16 clubes' },
    ],
    cupsHighlights: ["Copa da Costa do Marfim / Coupe de Côte d'Ivoire (32 clubes)", 'Representantes africanos em torneios globais'],
  },
  {
    id: 'DEN',
    name: 'Dinamarca',
    flag: '🇩🇰',
    continentId: 'EUROPA',
    regionTag: 'EUROPA',
    euLeagueIds: ['den_superliga'],
    competitions: ['den_superliga', 'den_dbu_pokalen'],
    description: '3F Superliga & Copa da Dinamarca (DBU Pokalen)',
    clubsSummary: '12+ clubes · Liga + Copa',
    headline: 'Superliga Dinamarquesa com FC Copenhagen, Midtjylland e Brøndby',
    leaguesDetail: [
      { name: '3F Superliga', detail: '1ª divisão dinamarquesa · vagas europeias da UEFA', clubs: '12 clubes' },
    ],
    cupsHighlights: ['DBU Pokalen (Copa da Dinamarca)', 'Acesso à Champions, Europa e Conference League'],
  },
  {
    id: 'EGY',
    name: 'Egito',
    flag: '🇪🇬',
    continentId: 'AFRICA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['egy_premier'],
    competitions: ['egy_premier', 'wl_cup_egy'],
    description: 'Egyptian Premier League & Copa do Egito',
    clubsSummary: '20 clubes · Liga + Copa (40 clubes)',
    headline: 'O clássico do Cairo entre Al Ahly e Zamalek na elite africana',
    leaguesDetail: [
      { name: 'Egyptian Premier League', detail: 'Al Ahly, Zamalek, Pyramids FC e clubes tradicionais do Egito', clubs: '20 clubes' },
    ],
    cupsHighlights: ['Copa do Egito com 40 clubes em mata-mata nacional', 'Acesso ao cenário mundial de clubes'],
  },
  {
    id: 'EQU',
    name: 'Equador',
    flag: '🇪🇨',
    continentId: 'SULAMERICA',
    regionTag: 'AMERICA_SUL',
    saLeagueIds: ['liga_equ', 'liga_equ_2'],
    competitions: ['liga_equ', 'liga_equ_2', 'sa_copa_ecuador', 'sa_supercopa_ecuador'],
    description: 'LigaPro Serie A & B, Copa de la Liga, Copa Equador (28 clubes) & Supercopa',
    clubsSummary: '28 clubes · 2 divisões + 2 copas',
    headline: 'Formato híbrido 2027 com Playoffs, Quadrangular, Copa de la Liga e Serie B com 3 filiais',
    leaguesDetail: [
      { name: 'LigaPro Serie A', detail: '16 clubes · R1–30 + Copa de la Liga + Play-In/Playoffs + Quadrangular (Z-2)', clubs: '16 clubes' },
      { name: 'LigaPro Serie B', detail: '12 clubes · R1–22 + Hexagonais (Acesso e Permanência) · 3 filiais impedidas de subir', clubs: '12 clubes' },
    ],
    cupsHighlights: ['Copa do Equador com todos os 28 clubes (Serie A + Serie B)', 'Copa de la Liga em maio/junho com vaga na Sul-Americana', 'Fator altitude em Quito no motor 2D'],
  },
  {
    id: 'SCO',
    name: 'Escócia',
    flag: '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
    continentId: 'EUROPA',
    regionTag: 'EUROPA',
    euLeagueIds: ['sco_premiership'],
    competitions: ['sco_premiership', 'sco_scottish_cup'],
    description: 'Scottish Premiership & Scottish Cup',
    clubsSummary: '12+ clubes · Liga + Copa',
    headline: 'Old Firm entre Celtic e Rangers e a tradição da Scottish Cup',
    leaguesDetail: [
      { name: 'Scottish Premiership', detail: 'Celtic, Rangers, Aberdeen, Hearts, Hibernian', clubs: '12 clubes' },
    ],
    cupsHighlights: ['Scottish Cup', 'Vagas nas competições continentais da UEFA'],
  },
  {
    id: 'ESP',
    name: 'Espanha',
    flag: '🇪🇸',
    continentId: 'EUROPA',
    regionTag: 'EUROPA',
    euLeagueIds: ['esp_laliga', 'esp_laliga2'],
    competitions: ['esp_laliga', 'esp_laliga2', 'esp_copa_del_rey', 'esp_supercopa'],
    description: 'LaLiga EA Sports, LaLiga 2, Copa del Rey & Supercopa de España',
    clubsSummary: '42+ clubes · 2 divisões + 2 copas',
    headline: 'LaLiga, LaLiga 2 e os grandes duelos da Copa del Rey',
    leaguesDetail: [
      { name: 'LaLiga EA Sports', detail: 'Real Madrid, Barcelona, Atlético de Madrid, Sevilla, Betis e mais', clubs: '20 clubes' },
      { name: 'LaLiga 2 (Hypermotion)', detail: '2ª divisão espanhola com 22 clubes e playoff de acesso', clubs: '22 clubes' },
    ],
    cupsHighlights: ['Copa del Rey em formato eliminatório', 'Supercopa da Espanha'],
  },
  {
    id: 'USA',
    name: 'Estados Unidos',
    flag: '🇺🇸',
    continentId: 'AMERICA_NORTE',
    regionTag: 'MUNDO',
    wlLeagueIds: ['usa_mls'],
    competitions: ['usa_mls', 'wl_cup_usa'],
    description: 'Major League Soccer (MLS) & US Open Cup (64 clubes)',
    clubsSummary: '30 clubes MLS + 34 USL/Next Pro na Copa',
    headline: 'MLS com 30 franquias, Conferências Leste e Oeste e US Open Cup com 64 clubes',
    leaguesDetail: [
      { name: 'Major League Soccer (MLS)', detail: 'Conferência Leste, Conferência Oeste e playoffs da MLS Cup', clubs: '30 clubes' },
    ],
    cupsHighlights: ['US Open Cup com 64 clubes (30 MLS + 34 USL/Next Pro)', 'Vagas para a CONCACAF Champions Cup'],
  },
  {
    id: 'FRA',
    name: 'França',
    flag: '🇫🇷',
    continentId: 'EUROPA',
    regionTag: 'EUROPA',
    euLeagueIds: ['fra_ligue1', 'fra_ligue2'],
    competitions: ['fra_ligue1', 'fra_ligue2', 'fra_coupe_de_france', 'fra_trophee_champions'],
    description: 'Ligue 1, Ligue 2, Coupe de France & Trophée des Champions',
    clubsSummary: '36+ clubes · 2 divisões + 2 copas',
    headline: 'Ligue 1, Ligue 2 e a histórica Copa da França',
    leaguesDetail: [
      { name: 'Ligue 1', detail: 'PSG, Marseille, Lyon, Monaco, Lille, Lens e rivais', clubs: '18 clubes' },
      { name: 'Ligue 2', detail: '2ª divisão francesa com acesso direto e playoff', clubs: '18 clubes' },
    ],
    cupsHighlights: ['Coupe de France', 'Trophée des Champions'],
  },
  {
    id: 'GHA',
    name: 'Gana',
    flag: '🇬🇭',
    continentId: 'AFRICA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['gha_premier'],
    competitions: ['gha_premier', 'wl_cup_gha'],
    description: 'Ghana Premier League & Copa de Gana (Ghanaian FA Cup)',
    clubsSummary: '18 clubes · Liga + Copa (32 clubes)',
    headline: 'Asante Kotoko, Hearts of Oak, Medeama SC, FC Samartex e Aduana Stars na elite ganense',
    leaguesDetail: [
      { name: 'Ghana Premier League', detail: 'Asante Kotoko, Hearts of Oak, Medeama SC, FC Samartex, Aduana Stars, Dreams FC', clubs: '18 clubes' },
    ],
    cupsHighlights: ['Copa de Gana / Ghanaian FA Cup (32 clubes)', 'Representantes africanos em torneios globais'],
  },
  {
    id: 'GRE',
    name: 'Grécia',
    flag: '🇬🇷',
    continentId: 'EUROPA',
    regionTag: 'EUROPA',
    euLeagueIds: ['gre_super_league'],
    competitions: ['gre_super_league', 'gre_kypello_elladas'],
    description: 'Super League Grécia & Copa da Grécia',
    clubsSummary: '14+ clubes · Liga + Copa',
    headline: 'Caldeirões gregos com Olympiacos, Panathinaikos, AEK e PAOK',
    leaguesDetail: [
      { name: 'Super League Grécia', detail: 'Olympiacos, Panathinaikos, AEK Atenas, PAOK, Aris', clubs: '14 clubes' },
    ],
    cupsHighlights: ['Kypello Elladas (Copa da Grécia)', 'Classificação para torneios da UEFA'],
  },
  {
    id: 'NED',
    name: 'Holanda',
    flag: '🇳🇱',
    continentId: 'EUROPA',
    regionTag: 'EUROPA',
    euLeagueIds: ['ned_eredivisie', 'ned_eerste'],
    competitions: ['ned_eredivisie', 'ned_eerste', 'ned_knvb_beker', 'ned_johan_cruyff'],
    description: 'Eredivisie, Eerste Divisie (Keuken Kampioen Divisie), KNVB Beker & Johan Cruijff Schaal',
    clubsSummary: '38 clubes · 2 ligas + 2 copas',
    headline: 'Eredivisie + Eerste Divisie (4 Períodos e Nacompetitie)',
    leaguesDetail: [
      { name: 'Eredivisie', detail: 'Ajax, PSV Eindhoven, Feyenoord, AZ Alkmaar, Twente', clubs: '18 clubes' },
      { name: 'Eerste Divisie', detail: 'Heracles, NAC Breda, RKC, Volendam, Vitesse, Roda JC, Jong Ajax/PSV/AZ/Utrecht', clubs: '20 clubes' },
    ],
    cupsHighlights: ['KNVB Beker (Copa da Holanda)', 'Johan Cruijff Schaal'],
  },
  {
    id: 'ENG',
    name: 'Inglaterra',
    flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    continentId: 'EUROPA',
    regionTag: 'EUROPA',
    euLeagueIds: ['eng_premier', 'eng_championship', 'eng_league_one', 'eng_league_two'],
    competitions: [
      'eng_premier',
      'eng_championship',
      'eng_league_one',
      'eng_league_two',
      'eng_community_shield',
      'eng_fa_cup',
      'eng_efl_cup',
      'eng_efl_trophy',
    ],
    description:
      'Premier League, Championship, League One, League Two, FA Cup, EFL Cup, EFL Trophy & Community Shield',
    clubsSummary: '124 clubes · 4 divisões completas + 4 copas',
    headline: 'Pirâmide inglesa completa de 4 divisões e todas as copas oficiais',
    leaguesDetail: [
      { name: 'Premier League', detail: '1ª divisão inglesa · 20 clubes · elite do futebol mundial', clubs: '20 clubes' },
      { name: 'EFL Championship', detail: '2ª divisão inglesa · 24 clubes · playoffs em Wembley', clubs: '24 clubes' },
      { name: 'EFL League One', detail: '3ª divisão inglesa · 24 clubes · batalha pelo acesso', clubs: '24 clubes' },
      { name: 'EFL League Two', detail: '4ª divisão inglesa · 24 clubes · ideal para começar do zero', clubs: '24 clubes' },
    ],
    cupsHighlights: [
      'FA Cup com clubes de toda a pirâmide inglesa',
      'EFL Cup (Carabao Cup) e EFL Trophy (48 clubes)',
      'Community Shield abrindo a temporada',
    ],
  },
  {
    id: 'ITA',
    name: 'Itália',
    flag: '🇮🇹',
    continentId: 'EUROPA',
    regionTag: 'EUROPA',
    euLeagueIds: ['ita_serie_a', 'ita_serie_b'],
    competitions: ['ita_serie_a', 'ita_serie_b', 'ita_coppa_italia', 'ita_supercoppa'],
    description: 'Serie A Enilive, Serie BKT, Coppa Italia & Supercoppa Italiana',
    clubsSummary: '40+ clubes · 2 divisões + 2 copas',
    headline: 'Calcio clássico na Serie A, Serie B e Coppa Italia',
    leaguesDetail: [
      { name: 'Serie A Italiana', detail: 'Inter, Milan, Juventus, Napoli, Roma, Lazio, Atalanta', clubs: '20 clubes' },
      { name: 'Serie B Italiana', detail: '2ª divisão italiana com 20 clubes e playoff de acesso', clubs: '20 clubes' },
    ],
    cupsHighlights: ['Coppa Italia', 'Supercoppa Italiana'],
  },
  {
    id: 'JPN',
    name: 'Japão',
    flag: '🇯🇵',
    continentId: 'ASIA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['jpn_j1'],
    competitions: ['jpn_j1', 'wl_cup_jpn'],
    description: 'J1 League & Copa do Imperador',
    clubsSummary: '37 clubes · Liga (20) + Copa (37)',
    headline: 'J1 League organizada e competitiva na disputa asiática',
    leaguesDetail: [
      { name: 'J1 League', detail: 'Vissel Kobe, Yokohama F. Marinos, Kawasaki Frontale, Urawa Reds', clubs: '20 clubes' },
    ],
    cupsHighlights: ['Copa do Imperador (37 clubes)', 'Vagas diretas na AFC Champions League'],
  },
  {
    id: 'KOR',
    name: 'Coreia do Sul',
    flag: '🇰🇷',
    continentId: 'ASIA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['kor_k1'],
    competitions: ['kor_k1', 'wl_cup_kor'],
    description: 'K League 1 & Copa da Coreia do Sul',
    clubsSummary: '29 clubes · Liga (12) + Copa (29)',
    headline: 'K League 1 e Korean FA Cup com os gigantes sul-coreanos',
    leaguesDetail: [
      { name: 'K League 1', detail: 'Ulsan HD, FC Seoul, Jeonbuk Motors, Pohang Steelers, Daejeon Hana', clubs: '12 clubes' },
    ],
    cupsHighlights: ['Copa da Coreia do Sul (29 clubes)', 'Final no Seoul World Cup Stadium'],
  },
  {
    id: 'CHN',
    name: 'China',
    flag: '🇨🇳',
    continentId: 'ASIA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['chn_csl'],
    competitions: ['chn_csl', 'wl_cup_chn'],
    description: 'Chinese Super League & Copa da China',
    clubsSummary: '32 clubes · Liga (16) + Copa (32)',
    headline: 'Chinese Super League e Chinese FA Cup com os principais clubes chineses',
    leaguesDetail: [
      { name: 'Chinese Super League', detail: 'Shanghai Port, Shanghai Shenhua, Shandong Taishan, Beijing Guoan, Chengdu Rongcheng', clubs: '16 clubes' },
    ],
    cupsHighlights: ['Copa da China (32 clubes)', 'Final no Workers Stadium (Pequim)'],
  },
  {
    id: 'AUS',
    name: 'Austrália',
    flag: '🇦🇺',
    continentId: 'ASIA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['aus_aleague'],
    competitions: ['aus_aleague', 'wl_cup_aus'],
    description: 'A-League Men & Copa da Austrália',
    clubsSummary: '16 clubes · Liga (12) + Copa (16)',
    headline: 'A-League Men e Australia Cup com clubes australianos e neozelandeses',
    leaguesDetail: [
      { name: 'A-League Men', detail: 'Sydney FC, Melbourne City, Melbourne Victory, Auckland FC, Wellington Phoenix', clubs: '12 clubes' },
    ],
    cupsHighlights: ['Copa da Austrália (16 clubes)', 'Final no AAMI Park (Melbourne)'],
  },
  {
    id: 'NZL',
    name: 'Nova Zelândia',
    flag: '🇳🇿',
    continentId: 'OCEANIA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['nzl_national'],
    competitions: ['nzl_national', 'wl_cup_nzl'],
    description: 'Liga Nacional (30 clubes · 3 grupos → Segunda Fase → Mata-Mata ida e volta) & Copa da Nova Zelândia (30 clubes)',
    clubsSummary: '30 clubes · Liga Norte, Central e Sul + Copa (30 clubes)',
    headline: 'Auckland City, Wellington Olympic, Cashmere Technical e mais na elite neozelandesa',
    leaguesDetail: [
      {
        name: 'Liga Nacional da Nova Zelândia',
        detail: '1ª Fase: 3 grupos de 10 (1 turno, top 4) · 2ª Fase: 12 clubes (turno e returno, top 8) · Mata-Mata ida e volta',
        clubs: '30 clubes',
      },
    ],
    cupsHighlights: [
      'Copa da Nova Zelândia com todos os 30 clubes da liga',
      'Fases preliminares e mata-mata até a Grande Final',
    ],
  },
  {
    id: 'SPECIAL',
    name: 'Ligas Especiais (Europa)',
    flag: '⭐',
    continentId: 'EUROPA',
    regionTag: 'EUROPA',
    euLeagueIds: ['eu_special_1', 'eu_special_2'],
    competitions: ['eu_special_1', 'eu_special_2', 'eu_sp1_cup', 'eu_sp2_cup'],
    description: 'Ligas Especiais Europa 1 & 2 e Taças Especiais (Áustria, Polônia, Tchéquia, Croácia, Ucrânia e mais)',
    clubsSummary: '36+ clubes · 2 divisões especiais + 2 taças',
    headline: 'Clubes tradicionais do Leste e Centro Europeu em duas divisões',
    leaguesDetail: [
      { name: 'Liga Especial Europa 1', detail: 'RB Salzburg, Dinamo Zagreb, Sparta Praga, Shakhtar, Legia e mais', clubs: '18 clubes' },
      { name: 'Liga Especial Europa 2', detail: '2ª divisão especial europeia com acesso à elite especial', clubs: '18 clubes' },
    ],
    cupsHighlights: ['Taça Especial Europa 1 e Taça Especial Europa 2', 'Classificação para torneios da UEFA'],
  },
  {
    id: 'MLI',
    name: 'Mali',
    flag: '🇲🇱',
    continentId: 'AFRICA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['mli_premiere'],
    competitions: ['mli_premiere', 'wl_cup_mli'],
    description: 'Première Division & Copa do Mali (16 clubes)',
    clubsSummary: '14 clubes · Liga + Copa (16 clubes)',
    headline: 'Djoliba AC, Stade Malien, AS Réal de Bamako e Afrique Football Élite na elite do Mali',
    leaguesDetail: [
      { name: 'Malian Première Division', detail: 'Djoliba AC, Stade Malien, AS Réal de Bamako, Afrique Football Élite, AS Bakaridjan', clubs: '14 clubes' },
    ],
    cupsHighlights: ['Copa do Mali (16 clubes)', 'Representantes africanos em torneios globais'],
  },
  {
    id: 'MAR',
    name: 'Marrocos',
    flag: '🇲🇦',
    continentId: 'AFRICA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['mar_botola'],
    competitions: ['mar_botola', 'wl_cup_mar'],
    description: 'Botola Pro & Copa do Trono',
    clubsSummary: '16 clubes · Liga + Copa (32 clubes)',
    headline: 'Wydad, Raja Casablanca e FAR Rabat na elite marroquina',
    leaguesDetail: [
      { name: 'Botola Pro', detail: 'AS FAR, Wydad Casablanca, Raja Casablanca, RS Berkane', clubs: '16 clubes' },
    ],
    cupsHighlights: ['Copa do Trono do Marrocos com 32 clubes', 'Representantes africanos em torneios globais'],
  },
  {
    id: 'MEX',
    name: 'México',
    flag: '🇲🇽',
    continentId: 'AMERICA_NORTE',
    regionTag: 'MUNDO',
    wlLeagueIds: ['mex_ligamx'],
    competitions: ['mex_ligamx', 'wl_cup_mex'],
    description: 'Liga MX & Copa MX (32 clubes)',
    clubsSummary: '18 clubes Liga MX + 14 Expansión na Copa',
    headline: 'Liga MX com América, Chivas, Cruz Azul, Tigres, Monterrey e Copa MX com 32 clubes',
    leaguesDetail: [
      { name: 'Liga MX', detail: '1ª divisão mexicana com gigantes tradicionais e altitude real', clubs: '18 clubes' },
    ],
    cupsHighlights: ['Copa MX com 32 clubes (18 Liga MX + 14 Expansión)', 'Vagas diretas para a CONCACAF Champions Cup'],
  },
  {
    id: 'MOZ',
    name: 'Moçambique',
    flag: '🇲🇿',
    continentId: 'AFRICA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['moz_mocambola'],
    competitions: ['moz_mocambola', 'wl_cup_moz'],
    description: 'Moçambola & Taça de Moçambique (16 clubes)',
    clubsSummary: '14 clubes · Liga + Copa (16 clubes)',
    headline: 'Associação Black Bulls, UD Songo, Costa do Sol e Ferroviário de Maputo no Moçambola',
    leaguesDetail: [
      { name: 'Moçambola', detail: 'Associação Black Bulls, UD Songo, Costa do Sol, Ferroviário de Maputo, Ferroviário da Beira', clubs: '14 clubes' },
    ],
    cupsHighlights: ['Taça de Moçambique (16 clubes)', 'Representantes africanos em torneios globais'],
  },
  {
    id: 'NGA',
    name: 'Nigéria',
    flag: '🇳🇬',
    continentId: 'AFRICA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['nga_npfl'],
    competitions: ['nga_npfl', 'wl_cup_nga'],
    description: 'Nigeria Premier Football League (NPFL) & Copa da Nigéria (Nigeria FA Cup)',
    clubsSummary: '20 clubes · Liga + Copa (32 clubes)',
    headline: 'Enyimba, Enugu Rangers, Rivers United, Kano Pillars e Remo Stars na elite nigeriana',
    leaguesDetail: [
      { name: 'Nigeria Premier Football League (NPFL)', detail: 'Enyimba, Enugu Rangers, Rivers United, Shooting Stars, Kano Pillars', clubs: '20 clubes' },
    ],
    cupsHighlights: ['Copa da Nigéria / Nigeria FA Cup (32 clubes)', 'Representantes africanos em torneios globais'],
  },
  {
    id: 'NOR',
    name: 'Noruega',
    flag: '🇳🇴',
    continentId: 'EUROPA',
    regionTag: 'EUROPA',
    euLeagueIds: ['nor_eliteserien'],
    competitions: ['nor_eliteserien', 'nor_nm_cup'],
    description: 'Eliteserien & Copa da Noruega (NM Cupen)',
    clubsSummary: '16 clubes · Liga + Copa',
    headline: 'Eliteserien com Bodø/Glimt, Molde e Rosenborg',
    leaguesDetail: [
      { name: 'Eliteserien', detail: '1ª divisão norueguesa com calendário nórdico e vagas UEFA', clubs: '16 clubes' },
    ],
    cupsHighlights: ['NM Cupen (Copa da Noruega)', 'Classificação continental UEFA'],
  },
  {
    id: 'PAR',
    name: 'Paraguai',
    flag: '🇵🇾',
    continentId: 'SULAMERICA',
    regionTag: 'AMERICA_SUL',
    saLeagueIds: ['liga_par', 'liga_par_2'],
    competitions: ['liga_par', 'liga_par_2', 'sa_copa_paraguay', 'sa_supercopa_paraguay'],
    description: 'Copa de Primera, División Intermedia, Copa Paraguai (28 clubes) & Supercopa',
    clubsSummary: '28 clubes · 2 divisões + 2 copas',
    headline: 'Raça paraguaia com Olimpia, Cerro Porteño, Libertad e a nova División Intermedia',
    leaguesDetail: [
      { name: 'Copa de Primera (APF)', detail: 'Apertura (jan–jun) e Clausura (jul–dez), desempate H2H e rebaixamento por Promedio (Z-2)', clubs: '12 clubes' },
      { name: 'División Intermedia (APF)', detail: '30 rodadas (mar–out), 2 acessos diretos, Z-3 no Promedio, limite Sub-25 e 1.300 min Sub-19', clubs: '16 clubes' },
    ],
    cupsHighlights: ['Copa Paraguai unificada com os 28 clubes', 'Supercopa Paraguai', 'Vagas na Libertadores e Sul-Americana'],
  },
  {
    id: 'PER',
    name: 'Peru',
    flag: '🇵🇪',
    continentId: 'SULAMERICA',
    regionTag: 'AMERICA_SUL',
    saLeagueIds: ['liga_per', 'liga_per_2'],
    competitions: ['liga_per', 'liga_per_2', 'sa_copa_peru', 'sa_supercopa_peru'],
    description: 'Liga 1 FPF, Liga 2 FPF, Copa Peru (36 clubes) & Supercopa Peruana',
    clubsSummary: '36 clubes · 2 divisões + 2 copas',
    headline: 'Clássicos de Lima, altitude de Cusco e Arequipa e a nova Liga 2 com 18 clubes',
    leaguesDetail: [
      { name: 'Liga 1 FPF', detail: 'Apertura (R1–17) e Clausura (R18–34), Tabela Acumulada, Z-2, 6 estrang./5 em campo, 1 Sub-23 e 2.200 min Sub-20', clubs: '18 clubes' },
      { name: 'Liga 2 FPF', detail: '34 rodadas (turno e returno), 2 acessos (filiais Alianza Lima B e Sp. Huancayo B não sobem) e Z-2', clubs: '18 clubes' },
    ],
    cupsHighlights: ['Copa Peru unificada com os 36 clubes (Liga 1 + Liga 2)', 'Supercopa Peruana', 'Vagas na Libertadores e Sul-Americana'],
  },
  {
    id: 'POR',
    name: 'Portugal',
    flag: '🇵🇹',
    continentId: 'EUROPA',
    regionTag: 'EUROPA',
    euLeagueIds: ['por_primeira', 'por_liga2'],
    competitions: ['por_primeira', 'por_liga2', 'por_taca_portugal', 'por_taca_liga', 'por_supertaca'],
    description: 'Liga Portugal Betclic, Liga Portugal 2 Meu Super, Taça de Portugal, Taça da Liga & Supertaça',
    clubsSummary: '36+ clubes · 2 ligas + 3 copas',
    headline: 'Benfica, Porto, Sporting e Braga + Liga Portugal 2 Meu Super',
    leaguesDetail: [
      { name: 'Liga Portugal Betclic', detail: 'Benfica, FC Porto, Sporting CP, SC Braga, Vitória SC', clubs: '18 clubes' },
      { name: 'Liga Portugal 2 Meu Super', detail: 'Tondela, Vizela, Chaves, Farense, Leiria, AVS, Benfica B, Sporting B, Porto B', clubs: '18 clubes' },
    ],
    cupsHighlights: ['Taça de Portugal', 'Taça da Liga (Allianz Cup)', 'Supertaça Cândido de Oliveira'],
  },
  {
    id: 'COD',
    name: 'RD Congo',
    flag: '🇨🇩',
    continentId: 'AFRICA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['cod_linafoot'],
    competitions: ['cod_linafoot', 'wl_cup_cod'],
    description: 'Linafoot & Coupe du Congo (Copa da RD do Congo)',
    clubsSummary: '20 clubes · Liga + Copa (32 clubes)',
    headline: 'TP Mazembe, Saint-Éloi Lupopo, AS Vita Club, DC Motema Pembe e Maniema Union',
    leaguesDetail: [
      { name: 'Linafoot', detail: 'TP Mazembe, FC Saint-Éloi Lupopo, SM Sanga Balende, CS Don Bosco', clubs: '20 clubes' },
    ],
    cupsHighlights: ['Coupe du Congo (32 clubes)', 'Representantes africanos em torneios globais'],
  },
  {
    id: 'RUS',
    name: 'Rússia',
    flag: '🇷🇺',
    continentId: 'ASIA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['rus_premier'],
    competitions: ['rus_premier', 'wl_cup_rus'],
    description: 'Premier Liga Russa & Copa da Rússia',
    clubsSummary: '32 clubes · Liga (16) + Copa (32)',
    headline: 'Zenit, Spartak, CSKA, Krasnodar e Dynamo na Premier Liga',
    leaguesDetail: [
      { name: 'Premier Liga Russa', detail: 'Zenit, Spartak Moscou, CSKA Moscou, Krasnodar, Lokomotiv', clubs: '16 clubes' },
    ],
    cupsHighlights: ['Copa da Rússia (32 clubes) em mata-mata nacional'],
  },
  {
    id: 'SWE',
    name: 'Suécia',
    flag: '🇸🇪',
    continentId: 'EUROPA',
    regionTag: 'EUROPA',
    euLeagueIds: ['swe_allsvenskan'],
    competitions: ['swe_allsvenskan', 'swe_svenska_cupen'],
    description: 'Allsvenskan & Svenska Cupen',
    clubsSummary: '16 clubes · Liga + Copa',
    headline: 'Allsvenskan com Malmö, AIK, Djurgården e Hammarby',
    leaguesDetail: [
      { name: 'Allsvenskan', detail: '1ª divisão sueca com estádios vibrantes e vagas UEFA', clubs: '16 clubes' },
    ],
    cupsHighlights: ['Svenska Cupen', 'Classificação para torneios europeus'],
  },
  {
    id: 'SUI',
    name: 'Suíça',
    flag: '🇨🇭',
    continentId: 'EUROPA',
    regionTag: 'EUROPA',
    euLeagueIds: ['sui_super_league'],
    competitions: ['sui_super_league', 'sui_schweizer_cup'],
    description: 'Super League Suíça & Schweizer Cup',
    clubsSummary: '12 clubes · Liga + Copa',
    headline: 'Young Boys, Basel, Servette e Zurique na Super League Suíça',
    leaguesDetail: [
      { name: 'Super League Suíça', detail: 'Young Boys, FC Basel, FC Zürich, Servette, Lugano', clubs: '12 clubes' },
    ],
    cupsHighlights: ['Schweizer Cup', 'Vagas nas competições da UEFA'],
  },
  {
    id: 'SEN',
    name: 'Senegal',
    flag: '🇸🇳',
    continentId: 'AFRICA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['sen_ligue1'],
    competitions: ['sen_ligue1', 'wl_cup_sen'],
    description: 'Senegal Ligue 1 & Copa do Senegal (Coupe du Sénégal)',
    clubsSummary: '16 clubes · Liga + Copa (32 clubes)',
    headline: 'ASC Jaraaf, Teungueth FC, Génération Foot e Casa Sports na elite do Senegal',
    leaguesDetail: [
      { name: 'Senegal Ligue 1', detail: 'Teungueth FC, ASC Jaraaf, Génération Foot, Casa Sports, AS Pikine', clubs: '16 clubes' },
    ],
    cupsHighlights: ['Copa do Senegal / Coupe du Sénégal (32 clubes)', 'Representantes africanos em torneios globais'],
  },
  {
    id: 'SUD',
    name: 'Sudão',
    flag: '🇸🇩',
    continentId: 'AFRICA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['sud_premier'],
    competitions: ['sud_premier', 'wl_cup_sud'],
    description: 'Sudan Premier League (2 Grupos de 16 + Mata-Mata) & Copa do Sudão',
    clubsSummary: '32 clubes · Liga (Grupo A/B + Oitavas Ida e Volta) + Copa (32 clubes)',
    headline: 'Al-Hilal Omdurman, Al-Merreikh, Hay Al Wadi e Hilal Alsahil na elite do Sudão',
    leaguesDetail: [
      { name: 'Sudan Premier League', detail: '32 clubes (Grupo A & B) · Top 8/grupo ao mata-mata · 2 rebaixados/grupo', clubs: '32 clubes' },
    ],
    cupsHighlights: ['Copa do Sudão com todos os 32 clubes da liga nacional', 'Representantes africanos em torneios globais'],
  },
  {
    id: 'TAN',
    name: 'Tanzânia',
    flag: '🇹🇿',
    continentId: 'AFRICA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['tan_premier'],
    competitions: ['tan_premier', 'wl_cup_tan'],
    description: 'Tanzanian Premier League & Federation Cup (Copa da Tanzânia)',
    clubsSummary: '16 clubes · Liga + Copa (32 clubes)',
    headline: 'Young Africans, Simba SC, Azam FC e Singida Black Stars na elite da Tanzânia',
    leaguesDetail: [
      { name: 'Tanzanian Premier League', detail: 'Young Africans SC, Simba SC, Azam FC, Singida Black Stars', clubs: '16 clubes' },
    ],
    cupsHighlights: ['Federation Cup (32 clubes)', 'Representantes africanos em torneios globais'],
  },
  {
    id: 'TUN',
    name: 'Tunísia',
    flag: '🇹🇳',
    continentId: 'AFRICA',
    regionTag: 'MUNDO',
    wlLeagueIds: ['tun_ligue1'],
    competitions: ['tun_ligue1', 'wl_cup_tun'],
    description: 'Ligue Professionnelle 1 & Tunisian Cup (Copa da Tunísia)',
    clubsSummary: '16 clubes · Liga + Copa (32 clubes)',
    headline: 'Espérance de Tunis, Club Africain, Étoile du Sahel, US Monastir e CS Sfaxien',
    leaguesDetail: [
      { name: 'Ligue Professionnelle 1', detail: 'Espérance de Tunis, Club Africain, Étoile du Sahel, CS Sfaxien', clubs: '16 clubes' },
    ],
    cupsHighlights: ['Tunisian Cup / Coupe de Tunisie (32 clubes)', 'Representantes africanos em torneios globais'],
  },
  {
    id: 'TUR',
    name: 'Turquia',
    flag: '🇹🇷',
    continentId: 'EUROPA',
    regionTag: 'EUROPA',
    euLeagueIds: ['tur_super_lig'],
    competitions: ['tur_super_lig', 'tur_turkiye_kupasi', 'tur_super_kupa'],
    description: 'Trendyol Süper Lig, Copa da Turquia & Supercopa Turca',
    clubsSummary: '19+ clubes · Liga + 2 copas',
    headline: 'Dérbis de Istambul entre Galatasaray, Fenerbahçe e Beşiktaş',
    leaguesDetail: [
      { name: 'Süper Lig Turca', detail: 'Galatasaray, Fenerbahçe, Beşiktaş, Trabzonspor, Başakşehir', clubs: '19 clubes' },
    ],
    cupsHighlights: ['Copa da Turquia', 'Supercopa da Turquia', 'Vagas na Champions e Europa League'],
  },
  {
    id: 'URU',
    name: 'Uruguai',
    flag: '🇺🇾',
    continentId: 'SULAMERICA',
    regionTag: 'AMERICA_SUL',
    saLeagueIds: ['liga_uru', 'liga_uru_2'],
    competitions: ['liga_uru', 'liga_uru_2', 'sa_copa_uruguay', 'sa_supercopa_uruguay'],
    description: 'Liga AUF Uruguaya, Segunda División, Copa AUF Uruguay & Supercopa',
    clubsSummary: '30 clubes · 2 divisões + 2 copas',
    headline: 'Tradição uruguaia com Torneo Inicial, Apertura, Clausura e Segunda División',
    leaguesDetail: [
      { name: 'Liga AUF Uruguaya', detail: 'Peñarol, Nacional, MC Torque, Liverpool-URU, Defensor (Inicial + Apertura + Clausura + Z-3 Promedios)', clubs: '16 clubes' },
      { name: 'Segunda División Profesional', detail: 'Danubio, Cerro Largo, Progreso, Fénix, River Plate-URU, Bella Vista (Competencia + Regular + Playoffs)', clubs: '14 clubes' },
    ],
    cupsHighlights: ['Copa AUF Uruguay (30 clubes) e Supercopa Uruguaia', 'Vagas na Libertadores e Sul-Americana'],
  },
  {
    id: 'VEN',
    name: 'Venezuela',
    flag: '🇻🇪',
    continentId: 'SULAMERICA',
    regionTag: 'AMERICA_SUL',
    saLeagueIds: ['liga_ven', 'liga_ven_2'],
    competitions: ['liga_ven', 'liga_ven_2', 'sa_copa_venezuela', 'sa_supercopa_venezuela'],
    description: 'Liga FUTVE, Liga FUTVE 2, Copa Venezuela & Supercopa',
    clubsSummary: '31 clubes · 2 divisões + 2 copas',
    headline: 'Liga FUTVE com Apertura/Clausura em mata-mata e Liga FUTVE 2 regionalizada',
    leaguesDetail: [
      { name: 'Liga FUTVE', detail: 'Carabobo, Deportivo Táchira, Metropolitanos, La Guaira, Caracas, Barquisimeto SC (Apertura/Clausura R1–13 + QF/SF/Final ida/volta + Final Absoluta)', clubs: '14 clubes' },
      { name: 'Liga FUTVE 2', detail: 'Deportivo Lara, Anzoátegui, Aragua, Mineros, Yaracuyanos, Marítimo (2 grupos regionais em 4 turnos + repescagem + mata-mata)', clubs: '17 clubes' },
    ],
    cupsHighlights: ['Copa Venezuela (31 clubes) e Supercopa Venezuela', 'Classificação para Libertadores e Sul-Americana'],
  },
];

/**
 * Sorted alphabetically in pt-BR (Alemanha, Arábia Saudita, Argentina, ... Brasil, ... Inglaterra, ... Venezuela)
 */
export const ALPHABETICAL_COUNTRY_FOLDERS: CompetitionFolderEntry[] = [...RAW_COUNTRY_FOLDERS].sort(
  (a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' })
);

/**
 * Canonical flat list (Continental first, then all countries A–Z)
 */
export const ORDERED_LEAGUE_FOLDERS: CompetitionFolderEntry[] = [
  CONTINENTAL_LEAGUES_FOLDER,
  WORLD_FIFA_FOLDER,
  ...ALPHABETICAL_COUNTRY_FOLDERS,
];

const countriesForContinent = (continentId: ContinentFolderId): CompetitionFolderEntry[] =>
  ALPHABETICAL_COUNTRY_FOLDERS.filter((c) => c.continentId === continentId);

export const REGIONAL_CONTINENTAL_FOLDERS: Record<
  Exclude<ContinentFolderId, 'CONTINENTAIS' | 'MUNDIAIS'>,
  CompetitionFolderEntry
> = {
  EUROPA: {
    id: 'CONT_UEFA',
    name: 'Competições UEFA',
    flag: '🇪🇺',
    isContinental: true,
    continentId: 'EUROPA',
    regionTag: 'CONTINENTAL',
    competitions: [
      'champions_league',
      'europa_league',
      'conference_league',
      'uefa_supercup',
    ],
    description: 'UEFA Champions League, Europa League, Conference League & Supercopa da UEFA',
    clubsSummary: '4 torneios europeus (UEFA)',
    headline: 'As grandes competições de clubes da Europa',
    leaguesDetail: [
      {
        name: 'UEFA Champions League',
        detail: 'Principal competição de clubes da Europa',
        clubs: 'Fase de liga + mata-mata',
      },
      {
        name: 'UEFA Europa League',
        detail: 'Segunda principal copa continental europeia',
        clubs: 'Fase de liga + mata-mata',
      },
      {
        name: 'UEFA Conference League',
        detail: 'Terceira copa continental de clubes da UEFA',
        clubs: 'Fase de liga + mata-mata',
      },
      {
        name: 'Supercopa da UEFA',
        detail: 'Decisão entre os campeões da Champions e Europa League',
        clubs: 'Jogo único',
      },
    ],
    cupsHighlights: ['Acesso direto via ligas e copas europeias'],
  },
  SULAMERICA: {
    id: 'CONT_CONMEBOL',
    name: 'Competições CONMEBOL',
    flag: '🌎',
    isContinental: true,
    continentId: 'SULAMERICA',
    regionTag: 'CONTINENTAL',
    competitions: [
      'libertadores',
      'sulamericana',
      'recopa_sulamericana',
    ],
    description: 'CONMEBOL Libertadores, Copa Sul-Americana & Recopa Sul-Americana',
    clubsSummary: '3 torneios sul-americanos (CONMEBOL)',
    headline: 'As grandes competições de clubes da América do Sul',
    leaguesDetail: [
      {
        name: 'CONMEBOL Libertadores',
        detail: 'Principal torneio de clubes da América do Sul',
        clubs: 'Grupos + mata-mata',
      },
      {
        name: 'CONMEBOL Sul-Americana',
        detail: 'Segunda principal competição continental sul-americana',
        clubs: 'Grupos + mata-mata',
      },
      {
        name: 'Recopa Sul-Americana',
        detail: 'Confronto entre os campeões da Libertadores e Sul-Americana',
        clubs: 'Ida e volta',
      },
    ],
    cupsHighlights: ['Acesso direto via Brasileirão, Copa do Brasil e ligas CONMEBOL'],
  },
  AMERICA_NORTE: {
    id: 'CONT_CONCACAF',
    name: 'Competições CONCACAF',
    flag: '🌎',
    isContinental: true,
    continentId: 'AMERICA_NORTE',
    regionTag: 'CONTINENTAL',
    competitions: [
      'concacaf_champions',
      'leagues_cup',
    ],
    description: 'CONCACAF Champions Cup & Leagues Cup',
    clubsSummary: '2 torneios da América do Norte e Central',
    headline: 'As competições internacionais da CONCACAF',
    leaguesDetail: [
      {
        name: 'CONCACAF Champions Cup',
        detail: 'Principal torneio de clubes da América do Norte, Central e Caribe',
        clubs: 'Mata-mata continental',
      },
      {
        name: 'Leagues Cup',
        detail: 'Confronto entre clubes da MLS e da Liga MX',
        clubs: 'Fase de grupos + mata-mata',
      },
    ],
    cupsHighlights: ['Classificação via MLS, Liga MX, CPL e ligas centro-americanas'],
  },
  ASIA: {
    id: 'CONT_AFC',
    name: 'Competições AFC',
    flag: '🌏',
    isContinental: true,
    continentId: 'ASIA',
    regionTag: 'CONTINENTAL',
    competitions: [
      'afc_champions',
      'afc_champions_2',
    ],
    description: 'AFC Champions League Elite & AFC Champions League Two',
    clubsSummary: '2 torneios da Ásia',
    headline: 'As competições continentais da Ásia',
    leaguesDetail: [
      {
        name: 'Liga dos Campeões da Ásia',
        detail: 'Principal competição de clubes da Ásia (32 clubes · 16 Leste + 16 Oeste)',
        clubs: '32 clubes',
      },
      {
        name: 'Liga dos Campeões Dois da Ásia',
        detail: 'Segunda competição continental da Ásia (32 clubes · 16 Leste + 16 Oeste)',
        clubs: '32 clubes',
      },
    ],
    cupsHighlights: ['Acesso via 14 ligas asiáticas (7 Oeste + 7 Leste)'],
  },
  OCEANIA: {
    id: 'CONT_OFC',
    name: 'Liga dos Campeões da Oceania',
    flag: '🌊',
    isContinental: true,
    continentId: 'OCEANIA',
    regionTag: 'CONTINENTAL',
    competitions: ['ofc_champions'],
    description: 'OFC Champions League',
    clubsSummary: '1 torneio da Oceania (16 clubes)',
    headline: 'A principal competição continental de clubes da Oceania',
    leaguesDetail: [
      {
        name: 'Liga dos Campeões da Oceania',
        detail: '16 clubes · 4 grupos de 4 (turno e returno) · Mata-mata ida e volta',
        clubs: '16 clubes',
      },
    ],
    cupsHighlights: ['Vaga direta no Super Mundial de Clubes para o campeão'],
  },
  AFRICA: {
    id: 'CONT_CAF',
    name: 'Competições CAF',
    flag: '🌍',
    isContinental: true,
    continentId: 'AFRICA',
    regionTag: 'CONTINENTAL',
    competitions: [
      'caf_champions',
      'caf_confederation',
    ],
    description:
      'Liga dos Campeões da África & Copa das Confederações da África',
    clubsSummary: '2 torneios da África (CAF)',
    headline: 'As competições continentais de clubes da África',
    leaguesDetail: [
      {
        name: 'Liga dos Campeões da África (CAF)',
        detail:
          '32 clubes (Campeão + Vice de cada uma das 16 ligas africanas) em 8 grupos sem choque de país + mata-mata ida e volta (Ago–Mai)',
        clubs: '32 clubes',
      },
      {
        name: 'Copa das Confederações da África (CAF)',
        detail:
          '32 clubes (Campeão da Copa Nacional + 3º da Liga de cada um dos 16 países) em 8 grupos + mata-mata ida e volta (Ago–Mai)',
        clubs: '32 clubes',
      },
    ],
    cupsHighlights: [
      '2 vagas na Champions da África (Campeão + Vice da Liga) e 2 na Copa das Confederações (Campeão da Copa + 3º da Liga) para cada um dos 16 países africanos',
    ],
  },
};

const REGIONAL_CONTINENTAL_LIST = Object.values(REGIONAL_CONTINENTAL_FOLDERS);

const RAW_REGIONAL_CONTINENTS: ContinentFolderGroup[] = [
  {
    id: 'AFRICA',
    name: 'África',
    shortLabel: 'África',
    subtitle: 'CAF (Champions & Confederações) + África do Sul, Angola, Argélia, Camarões, Costa do Marfim, Egito, Gana, Mali, Marrocos, Moçambique, Nigéria, RD Congo, Senegal, Sudão, Tanzânia e Tunísia',
    flag: '🌍',
    accent: 'teal',
    countries: [REGIONAL_CONTINENTAL_FOLDERS.AFRICA, ...countriesForContinent('AFRICA')],
    competitions: [
      ...REGIONAL_CONTINENTAL_FOLDERS.AFRICA.competitions,
      ...countriesForContinent('AFRICA').flatMap((c) => c.competitions),
    ],
  },
  {
    id: 'AMERICA_NORTE',
    name: 'América do Norte',
    shortLabel: 'América do Norte',
    subtitle: 'CONCACAF + Canadá, Costa Rica, El Salvador, EUA, Guatemala, Honduras, Jamaica, México e Panamá',
    flag: '🌎',
    accent: 'sky',
    countries: [REGIONAL_CONTINENTAL_FOLDERS.AMERICA_NORTE, ...countriesForContinent('AMERICA_NORTE')],
    competitions: [
      ...REGIONAL_CONTINENTAL_FOLDERS.AMERICA_NORTE.competitions,
      ...countriesForContinent('AMERICA_NORTE').flatMap((c) => c.competitions),
    ],
  },
  {
    id: 'ASIA',
    name: 'Ásia',
    shortLabel: 'Ásia',
    subtitle: 'AFC + Arábia Saudita, Austrália, Bahrein, Catar, China, Coreia, EAU, Índia, Iraque, Irã, Japão, Rússia, Tailândia e Uzbequistão',
    flag: '🌏',
    accent: 'amber',
    countries: [REGIONAL_CONTINENTAL_FOLDERS.ASIA, ...countriesForContinent('ASIA')],
    competitions: [
      ...REGIONAL_CONTINENTAL_FOLDERS.ASIA.competitions,
      ...countriesForContinent('ASIA').flatMap((c) => c.competitions),
    ],
  },
  {
    id: 'OCEANIA',
    name: 'Oceania',
    shortLabel: 'Oceania',
    subtitle: 'OFC Champions League + Nova Zelândia (30 clubes + Copa)',
    flag: '🌊',
    accent: 'sky',
    countries: [REGIONAL_CONTINENTAL_FOLDERS.OCEANIA, ...countriesForContinent('OCEANIA')],
    competitions: [
      ...REGIONAL_CONTINENTAL_FOLDERS.OCEANIA.competitions,
      ...countriesForContinent('OCEANIA').flatMap((c) => c.competitions),
    ],
  },
  {
    id: 'EUROPA',
    name: 'Europa',
    shortLabel: 'Europa',
    subtitle: 'UEFA (Champions, Europa, Conference, Supercopa) + países europeus A–Z',
    flag: '🇪🇺',
    accent: 'indigo',
    countries: [REGIONAL_CONTINENTAL_FOLDERS.EUROPA, ...countriesForContinent('EUROPA')],
    competitions: [
      ...REGIONAL_CONTINENTAL_FOLDERS.EUROPA.competitions,
      ...countriesForContinent('EUROPA').flatMap((c) => c.competitions),
    ],
  },
  {
    id: 'SULAMERICA',
    name: 'América do Sul',
    shortLabel: 'América do Sul',
    subtitle: 'CONMEBOL (Libertadores, Sul-Americana, Recopa) + Brasil e 9 ligas A–Z',
    flag: '🌎',
    accent: 'emerald',
    countries: [REGIONAL_CONTINENTAL_FOLDERS.SULAMERICA, ...countriesForContinent('SULAMERICA')],
    competitions: [
      ...REGIONAL_CONTINENTAL_FOLDERS.SULAMERICA.competitions,
      ...countriesForContinent('SULAMERICA').flatMap((c) => c.competitions),
    ],
  },
];

/**
 * 2-Level Canonical Hierarchy:
 * Level 1: Ligas Continentais FIRST, then Continents in alphabetical order (África, América do Norte, América do Sul, Ásia, Europa, Oceania)
 * Level 2: Inside each Continent, Continental Competitions folder first, then Country folders in strict alphabetical order (A–Z)
 */
export const ORDERED_CONTINENT_FOLDERS: ContinentFolderGroup[] = [
  {
    id: 'CONTINENTAIS',
    name: 'Ligas Continentais',
    shortLabel: 'Ligas Continentais',
    subtitle: 'Libertadores, Champions, Europa, Conference, CONCACAF, AFC, CAF & Mundiais',
    flag: '🌍',
    isContinental: true,
    accent: 'amber',
    countries: [CONTINENTAL_LEAGUES_FOLDER],
    competitions: CONTINENTAL_LEAGUES_FOLDER.competitions,
  },
  {
    id: 'MUNDIAIS',
    name: 'Mundiais FIFA',
    shortLabel: 'Mundiais FIFA',
    subtitle: 'Champions Internacional FIFA, Super Mundial de Clubes FIFA & Copa Intercontinental',
    flag: '🌐',
    isContinental: true,
    accent: 'amber',
    countries: [WORLD_FIFA_FOLDER],
    competitions: WORLD_FIFA_FOLDER.competitions,
  },
  ...[...RAW_REGIONAL_CONTINENTS].sort((a, b) =>
    a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' })
  ),
];

export function getLeagueFolderForCompetition(comp: CompetitionType): CompetitionFolderEntry {
  if (WORLD_FIFA_FOLDER.competitions.includes(comp)) {
    return WORLD_FIFA_FOLDER;
  }
  const match = ORDERED_LEAGUE_FOLDERS.find((folder) => folder.competitions.includes(comp));
  if (match) return match;
  if (comp === 'amistoso_internacional') {
    return CONTINENTAL_LEAGUES_FOLDER;
  }
  return ORDERED_LEAGUE_FOLDERS.find((f) => f.id === 'BRASIL') || CONTINENTAL_LEAGUES_FOLDER;
}

export function getLeagueFolderById(folderId: string): CompetitionFolderEntry {
  if (folderId === WORLD_FIFA_FOLDER.id) return WORLD_FIFA_FOLDER;
  return (
    ORDERED_LEAGUE_FOLDERS.find((f) => f.id === folderId) ||
    REGIONAL_CONTINENTAL_LIST.find((f) => f.id === folderId) ||
    CONTINENTAL_LEAGUES_FOLDER
  );
}

export function getContinentFolderById(continentId: ContinentFolderId): ContinentFolderGroup {
  return (
    ORDERED_CONTINENT_FOLDERS.find((c) => c.id === continentId) || ORDERED_CONTINENT_FOLDERS[0]
  );
}

export function getContinentFolderForCountryId(folderId: string): ContinentFolderGroup {
  const entry = getLeagueFolderById(folderId);
  return getContinentFolderById(entry.continentId);
}

export function getContinentFolderForCompetition(comp: CompetitionType): ContinentFolderGroup {
  const entry = getLeagueFolderForCompetition(comp);
  return getContinentFolderById(entry.continentId);
}
