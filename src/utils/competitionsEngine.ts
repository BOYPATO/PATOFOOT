import {
  Club,
  CompetitionType,
  Fixture,
  Standing,
  WorldLeagueId,
  SouthAmericanCupId,
  SouthAmericanLeagueId,
} from '../types/game';
import {
  assignVariedMatchDaySlot,
  getSupercopaDate,
  getRecopaDates,
  getMidweekCupDate,
  getSeasonStartDate,
  getEstadualTournamentScheduleDates,
  getCopaNordesteScheduleDates,
  getCopaNordeste20ScheduleDates,
  getContinentalFinalDates,
  getRoundDate,
  getSerieDScheduleDates,
  getCopaBrasilScheduleDates,
  getConmebolContinentalScheduleDates,
  getUefaCompetitionCalendarDates,
  LIBERTADORES_2027_CALENDAR,
  SULAMERICANA_2027_CALENDAR,
  addDays,
  isDateInFifaPause,
} from './calendarUtils';
import {
  ESTADUAIS_2026_CONFIG,
  EstadualCompetitionConfig,
  PAULISTAO_2027_OFFICIAL_CLUB_IDS,
  PAULISTAO_2027_OFFICIAL_ROUNDS,
} from '../data/estaduais2026Config';
import {
  computeConmebolContinentalQualifiers,
  drawLibertadoresPreliminaryPhase1,
  drawLibertadoresPreliminaryPhase2,
  drawSulamericanaPreliminaryPhase1,
  LIB_PRE3_PAIRINGS_2027,
  OFFICIAL_LIBERTADORES_2027,
  OFFICIAL_SULAMERICANA_2027,
  seedContinentalGroupsWithCountryProtection,
  seedLibertadoresGroupsWithConmebolPots,
  seedSulamericanaGroupsWithConmebolPots,
  SOUTH_AMERICAN_LEAGUES_META,
  SULA_COUNTRY_CODE_TO_NAME,
} from './southAmericaLeaguesEngine';

import {
  computeUefaContinentalQualifiers,
  EUROPEAN_LEAGUES_META,
  INITIAL_CHAMPIONS_LEAGUE_CLUB_IDS,
  INITIAL_EUROPA_LEAGUE_CLUB_IDS,
  INITIAL_CONFERENCE_LEAGUE_CLUB_IDS,
  seedUefa36ClubsByCoefficient,
} from './europeLeaguesEngine';

import {
  computeWorldInternationalQualifiers,
  WORLD_LEAGUES_META,
} from './worldLeaguesEngine';

import { SOCCERWIKI_COMPETITION_LOGOS } from './soccerWikiBrazilEngine';
import { SOCCERWIKI_ENGLAND_COMPETITION_LOGOS } from './soccerWikiEnglandEngine';

export const CURRENT_LIBERTADORES_2027_DRAW_VERSION = 3;
export const CURRENT_SULAMERICANA_2027_DRAW_VERSION = 1;

export interface CompetitionMeta {
  id: CompetitionType;
  name: string;
  shortName: string;
  description: string;
  badgeEmoji: string;
  logoUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  isCup: boolean;
  category:
    | 'national'
    | 'south_america'
    | 'continental'
    | 'europe'
    | 'uefa_continental'
    | 'world_league'
    | 'world_continental'
    | 'state'
    | 'world';
  officialClubsCount: number;
  formatSummary: string;
}

export const COMPETITIONS_CATALOG: Record<CompetitionType, CompetitionMeta> = {
  serie_a: {
    id: 'serie_a',
    name: 'Campeonato Brasileiro Série A',
    shortName: 'Série A',
    description:
      'A elite nacional com os 20 clubes oficiais de 2026 em 38 rodadas de turno e returno. G-4 vai à Libertadores (mais o campeão da Copa do Brasil), os 4 seguintes vão à Sul-Americana e Z-4 cai para a Série B.',
    badgeEmoji: '🏆',
    logoUrl: SOCCERWIKI_COMPETITION_LOGOS.serie_a,
    primaryColor: '#38bdf8',
    secondaryColor: '#0284c7',
    isCup: false,
    category: 'national',
    officialClubsCount: 20,
    formatSummary: '20 clubes · 38 rodadas · Pontos corridos',
  },
  serie_b: {
    id: 'serie_b',
    name: 'Campeonato Brasileiro Série B',
    shortName: 'Série B',
    description:
      'Os 20 clubes da segunda divisão nacional em 38 rodadas. 1º e 2º sobem direto à Série A, do 3º ao 6º disputam Playoff de Acesso (3ºx6º e 4ºx5º em ida e volta; os 2 vencedores sobem) e os 4 últimos caem à Série C.',
    badgeEmoji: '🥈',
    logoUrl: SOCCERWIKI_COMPETITION_LOGOS.serie_b,
    primaryColor: '#f59e0b',
    secondaryColor: '#d97706',
    isCup: false,
    category: 'national',
    officialClubsCount: 20,
    formatSummary: '20 clubes · 38 rodadas · G-2 direto + Playoff (3º–6º)',
  },
  serie_c: {
    id: 'serie_c',
    name: 'Campeonato Brasileiro Série C',
    shortName: 'Série C',
    description:
      'Regulamento 2027 com 24 clubes em turno e returno (46 rodadas até novembro). Os 3 primeiros sobem direto à Série B, do 4º ao 7º disputam Playoff de Acesso (4ºx7º e 5ºx6º ida e volta + Final em jogo único) pela 4ª vaga e os 4 últimos (21º–24º) caem à Série D.',
    badgeEmoji: '🥉',
    logoUrl: SOCCERWIKI_COMPETITION_LOGOS.serie_c,
    primaryColor: '#8b5cf6',
    secondaryColor: '#6d28d9',
    isCup: false,
    category: 'national',
    officialClubsCount: 24,
    formatSummary: '24 clubes · 46 rodadas · 1º–3º Acesso Direto · 4º–7º Playoff · Z-4 cai à Série D',
  },
  serie_d: {
    id: 'serie_d',
    name: 'Campeonato Brasileiro Série D',
    shortName: 'Série D',
    description:
      'Regulamento oficial CBF 2027 com 96 clubes em 16 grupos regionalizados de 6 equipes (A01–A16, máx. 3 por estado), cruzamento olímpico na 2ª fase, re-ranqueamento geral nas Quartas e Semis, 4 acessos à Série C e campeão direto na 3ª fase da Copa do Brasil!',
    badgeEmoji: '🏅',
    logoUrl: SOCCERWIKI_COMPETITION_LOGOS.serie_d,
    primaryColor: '#f43f5e',
    secondaryColor: '#be123c',
    isCup: true,
    category: 'national',
    officialClubsCount: 96,
    formatSummary: '96 clubes · 16 grupos regionalizados (máx. 3/UF) · 64 no Mata-Mata · 4 acessos',
  },
  copa_brasil: {
    id: 'copa_brasil',
    name: 'Copa do Brasil',
    shortName: 'Copa do Brasil',
    description:
      'Regulamento oficial CBF 2027 com 128 clubes em 9 fases eliminatórias: 40 clubes na 1ª Fase em confrontos regionalizados sorteados pela EY (20 jogos únicos), +60 na 2ª Fase (80 clubes / 40 jogos), +8 na 3ª Fase (Maringá, Uberlândia, Sport, Paysandu, Anápolis, Avaí, Criciúma e Atlético-GO), 4ª Fase (24 clubes), +20 clubes da Série A na 5ª Fase (ida e volta), Oitavas, Quartas, Semifinal e Final Única (sem gol fora; empate vai aos pênaltis).',
    badgeEmoji: '🇧🇷',
    logoUrl: SOCCERWIKI_COMPETITION_LOGOS.copa_brasil,
    primaryColor: '#10b981',
    secondaryColor: '#047857',
    isCup: true,
    category: 'national',
    officialClubsCount: 128,
    formatSummary: '128 clubes (40 F1 · +60 F2 · +8 F3 · +20 Série A F5) · 9 fases · Final única (05/12)',
  },
  libertadores: {
    id: 'libertadores',
    name: 'CONMEBOL Libertadores',
    shortName: 'Libertadores',
    description:
      'A Glória Eterna com 47 clubes: 19 na Pré-Libertadores (1ª, 2ª e 3ª Fase Preliminar definem 4 vagas G1–G4) + 28 diretos na Fase de Grupos (32 clubes em 8 grupos A–H com Potes do Ranking CONMEBOL). Os 2 primeiros avançam às Oitavas e os 3º colocados vão aos Playoffs da Sul-Americana.',
    badgeEmoji: '🌎',
    primaryColor: '#eab308',
    secondaryColor: '#ca8a04',
    isCup: true,
    category: 'continental',
    officialClubsCount: 47,
    formatSummary: '47 clubes · Pré-Libertadores (3 fases) + 8 grupos (32) · 1º–2º Oitavas · 3º Playoff Sula',
  },
  sulamericana: {
    id: 'sulamericana',
    name: 'CONMEBOL Sul-Americana',
    shortName: 'Sul-Americana',
    description:
      'A Grande Conquista com 56 clubes: 32 na 1ª Fase nacional (8 países), 12 diretos de Brasil e Argentina + 4 eliminados da 3ª Fase da Libertadores formam os 8 grupos A–H (restrição absoluta de país). O 1º vai às Oitavas; o 2º encara os 3º colocados da Libertadores nos Playoffs (cruzamento olímpico).',
    badgeEmoji: '🌐',
    primaryColor: '#06b6d4',
    secondaryColor: '#0891b2',
    isCup: true,
    category: 'continental',
    officialClubsCount: 56,
    formatSummary: '56 clubes · 1ª Fase Nacional (32) + 8 grupos (32) · 1º Oitavas · 2º Playoff (vs 3º Lib)',
  },
  supercopa_brasil: {
    id: 'supercopa_brasil',
    name: 'Supercopa do Brasil',
    shortName: 'Supercopa',
    description:
      'Abertura oficial dos troféus nacionais em jogo único entre o Campeão do Brasileirão Série A e o Campeão da Copa do Brasil.',
    badgeEmoji: '⭐',
    primaryColor: '#facc15',
    secondaryColor: '#ca8a04',
    isCup: true,
    category: 'national',
    officialClubsCount: 2,
    formatSummary: '2 clubes · Jogo único (24/01) · Estádio Castelão (Fortaleza)',
  },
  recopa_sulamericana: {
    id: 'recopa_sulamericana',
    name: 'CONMEBOL Recopa',
    shortName: 'Recopa',
    description:
      'Duelo continental de campeões em Fevereiro! Finais em ida e volta entre o Campeão da Libertadores e o Campeão da Sul-Americana.',
    badgeEmoji: '🔱',
    primaryColor: '#fb923c',
    secondaryColor: '#ea580c',
    isCup: true,
    category: 'continental',
    officialClubsCount: 2,
    formatSummary: '2 clubes · Final em ida e volta',
  },
  estadual: {
    id: 'estadual',
    name: 'Campeonatos Estaduais (27 UFs)',
    shortName: 'Estaduais',
    description:
      'Todos os 27 Campeonatos Estaduais oficiais do Brasil em 2026 (Paulistão, Carioca, Mineiro, Gaúcho, Baiano, Pernambucano, Cearense, Potiguar, Paranaense, Catarinense, Goiano, Paraense e todas as 27 Federações) com formatos reais e distribuição oficial de vagas para Série D, Copa do Brasil, Copa do Nordeste e Copa Verde!',
    badgeEmoji: '🏛️',
    logoUrl: SOCCERWIKI_COMPETITION_LOGOS.estadual,
    primaryColor: '#14b8a6',
    secondaryColor: '#0f766e',
    isCup: true,
    category: 'state',
    officialClubsCount: 278,
    formatSummary:
      '27 Campeonatos Estaduais Oficiais 2026 · Formatos Reais + Vagas Série D, Copa do Brasil, Nordeste e Verde',
  },
  copa_nordeste: {
    id: 'copa_nordeste',
    name: 'Copa do Nordeste',
    shortName: 'Copa do Nordeste',
    description:
      'A tradicional Lampions League reunindo 20 clubes dos 9 Estados do Nordeste (BA, CE, PE, AL, RN, MA, PB, SE e PI)! Quatro grupos de 5 times em turno e returno (8 jogos por clube), classificando os 2 melhores de cada grupo para Quartas de Final, Semifinal e Final todas em jogos de ida e volta, valendo vaga direta na 3ª Fase da Copa do Brasil.',
    badgeEmoji: '🌵',
    logoUrl: SOCCERWIKI_COMPETITION_LOGOS.copa_nordeste,
    primaryColor: '#f59e0b',
    secondaryColor: '#d97706',
    isCup: true,
    category: 'state',
    officialClubsCount: 20,
    formatSummary:
      '20 clubes (9 Estados do NE) · 24/03 a 13/06 · 4 grupos de 5 + Quartas, Semifinal e Final',
  },
  copa_verde: {
    id: 'copa_verde',
    name: 'Copa Verde',
    shortName: 'Copa Verde',
    description:
      'Copa regional oficial da CBF reunindo 24 clubes classificados pelos Estaduais da Copa Norte (PA:3, AM:2, AC:2, RO:2, RR:2, AP:1) e da Copa Centro-Oeste (GO:3, MT:2, DF:2, ES:2, TO:2, MS:1)! Quatro grupos de 6 clubes (2 no Norte e 2 no Centro-Oeste) + Semifinais Regionais, Finais Regionais e Grande Final em ida e volta, valendo vaga na 3ª Fase da Copa do Brasil.',
    badgeEmoji: '🌿',
    logoUrl: SOCCERWIKI_COMPETITION_LOGOS.copa_verde,
    primaryColor: '#10b981',
    secondaryColor: '#047857',
    isCup: true,
    category: 'state',
    officialClubsCount: 24,
    formatSummary:
      '24 clubes (12 Copa Norte + 12 Copa Centro-Oeste) · 24/03 a 13/06 · 4 grupos de 6 + Mata-Mata Regional e Final',
  },
  intercontinental: {
    id: 'intercontinental',
    name: 'Copa Intercontinental FIFA (Mundial de Clubes)',
    shortName: 'Mundial de Clubes',
    description:
      'Decisão mundial oficial da FIFA reunindo os 6 campeões continentais (UEFA, CONMEBOL, CONCACAF, CAF, AFC e OFC)! Playoff e Copa África–Ásia–Pacífico, Dérbi das Américas e Copa Challenger no Estádio Jassim bin Hamad e Grande Final no Estádio Ahmad bin Ali (Catar) contra o Campeão da UEFA Champions League.',
    badgeEmoji: '🌍',
    primaryColor: '#38bdf8',
    secondaryColor: '#f59e0b',
    isCup: true,
    category: 'world',
    officialClubsCount: 6,
    formatSummary: '6 campeões continentais · Playoff + Copa África–Ásia–Pacífico + Dérbi das Américas + Copa Challenger + Final (Catar)',
  },
  super_mundial_clubes: {
    id: 'super_mundial_clubes',
    name: 'Super Mundial de Clubes FIFA (32 Clubes)',
    shortName: 'Super Mundial FIFA',
    description:
      'O grande torneio mundial quadrienal da FIFA (de 4 em 4 anos: 2029, 2033, 2037...) reunindo 32 clubes de todos os continentes: 12 da Europa (UEFA), 6 da América do Sul/Brasil (CONMEBOL), 4 da América do Norte (EUA/México), 4 da Ásia/Arábia/Japão/Rússia, 4 da África (Egito/Marrocos) e 2 convidados FIFA em 8 grupos (A–H) + Mata-Mata até a Grande Final!',
    badgeEmoji: '🏆',
    primaryColor: '#f59e0b',
    secondaryColor: '#38bdf8',
    isCup: true,
    category: 'world',
    officialClubsCount: 32,
    formatSummary: '32 clubes · 8 grupos (A–H) + Oitavas, Quartas, Semifinal e Final (4 em 4 anos)',
  },
  uefa_supercup: {
    id: 'uefa_supercup',
    name: 'Supercopa da UEFA (UEFA Super Cup)',
    shortName: 'Supercopa UEFA',
    description:
      'Decisão em partida única em campo neutro na abertura da temporada europeia (agosto), reunindo o campeão da UEFA Champions League contra o campeão da UEFA Europa League. Tempo regulamentar de 90 minutos sem prorrogação (empate vai direto para os pênaltis). Cada clube relaciona 23 atletas (11 titulares e 12 no banco) com até 5 substituições. Premiação UEFA: € 5 milhões (R$ 31M) ao campeão e € 4 milhões (R$ 24,8M) ao vice.',
    badgeEmoji: '🌟',
    primaryColor: '#0ea5e9',
    secondaryColor: '#0284c7',
    isCup: true,
    category: 'uefa_continental',
    officialClubsCount: 2,
    formatSummary:
      '2 campeões · Jogo único (campo neutro) · 90 min → Pênaltis · 23 atletas / 5 subs · € 5M / € 4M',
  },
  liga_arg: {
    id: 'liga_arg',
    name: 'Liga Profesional Argentina (AFA)',
    shortName: 'Liga Argentina',
    description:
      'A primeira divisão oficial da Argentina (AFA, novo regulamento aprovado em out/2026) com 30 clubes em pontos corridos de 30 rodadas (29 turno único + Rodada 30 de Clássicos garantidos). Distribui 3 títulos de liga por temporada: Apertura (corte R1–15 + mata-mata de 16 clubes), Clausura (tabela zerada R16–30 + mata-mata de 16 clubes) e Campeão da Liga (tabela geral de 30 rodadas). Rebaixamento de 2 clubes (último da geral + pior nos promedios de 3 temporadas), com repasse automático de vagas na tabela anual e trava de rebaixamento na Sul-Americana.',
    badgeEmoji: '🇦🇷',
    primaryColor: '#38bdf8',
    secondaryColor: '#0284c7',
    isCup: false,
    category: 'south_america',
    officialClubsCount: 30,
    formatSummary:
      '30 clubes · 30 rodadas (3 títulos: Apertura, Clausura e Liga Geral) · 2 rebaixados (Geral + Promedios)',
  },
  liga_arg_2: {
    id: 'liga_arg_2',
    name: 'Primera Nacional Argentina (AFA)',
    shortName: 'Primera Nacional',
    description:
      'A segunda divisão oficial da Argentina (AFA) com 36 clubes divididos em 2 zonas de 18 (Zona A e Zona B). São 36 rodadas (34 jogos intra-zona em turno e returno + 2 confrontos interzonais). Desempate: Pontos → Saldo de Gols → Gols Pró → Vitórias. 1º acesso na Final (1ºA × 1ºB); 2º acesso no Torneio Reducido (2º ao 8º de cada zona, com o perdedor da Final entrando nas Quartas). Os 2 últimos de cada zona (4 no total) são rebaixados para Primera B Metropolitana (diretos) ou Torneo Federal A (indiretos).',
    badgeEmoji: '🇦🇷',
    primaryColor: '#0ea5e9',
    secondaryColor: '#0369a1',
    isCup: false,
    category: 'south_america',
    officialClubsCount: 36,
    formatSummary:
      '36 clubes · 2 zonas de 18 · 36 rodadas · Final (1ºA×1ºB) + Reducido (2º–8º) · 4 rebaixados',
  },
  liga_col: {
    id: 'liga_col',
    name: 'Liga BetPlay Dimayor (Colômbia)',
    shortName: 'Liga Colômbia',
    description:
      'A primeira divisão colombiana (FCF / Dimayor) com 20 clubes em dois torneios anuais (Apertura e Finalización): 19 rodadas regulares + Quadrangulares Semifinais (2 grupos de 4) + Final ida e volta. A Reclasificación soma todas as fases do ano. Caem 2 clubes pelos Promedios (média das 3 últimas temporadas). 4 vagas na Libertadores e 4 na Sul-Americana.',
    badgeEmoji: '🇨🇴',
    primaryColor: '#facc15',
    secondaryColor: '#1d4ed8',
    isCup: false,
    category: 'south_america',
    officialClubsCount: 20,
    formatSummary:
      '20 clubes · Apertura & Finalización (19 rodadas + Quadrangulares + Final) · Reclasificación · Z-2 Promedios',
  },
  liga_col_2: {
    id: 'liga_col_2',
    name: 'Torneo BetPlay Dimayor (2ª Divisão Colômbia)',
    shortName: 'Torneo BetPlay',
    description:
      'A segunda divisão colombiana (DIMAYOR) com 16 clubes em dois torneios anuais (Torneo I e II): 15 rodadas regulares + Quadrangulares (2 grupos de 4) + Final ida e volta. Define 2 acessos à Liga BetPlay pelos 3 cenários oficiais (Gran Final, Repechaje ou acesso direto do bicampeão / Top-2 da Reclasificación). Não há rebaixamento para a 3ª divisão.',
    badgeEmoji: '🇨🇴',
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    isCup: false,
    category: 'south_america',
    officialClubsCount: 16,
    formatSummary:
      '16 clubes · Torneo I & II (15 rodadas + Quadrangulares + Final) · Gran Final/Repechaje (2 acessos) · Sem descenso',
  },
  liga_uru: {
    id: 'liga_uru',
    name: 'Liga AUF Uruguaya',
    shortName: 'Liga Uruguai',
    description:
      '124ª edição da elite uruguaia (AUF) com 16 clubes e 37 jogos na Tabela Anual: Torneo Inicial (2 grupos de 8 + final, vaga Sula), Apertura (15R), Clausura (15R) e Finais (SF + Final). Z-3 pelo Promedio (2 temporadas). 8 vagas CONMEBOL (4 Lib / 4 Sula).',
    badgeEmoji: '🇺🇾',
    primaryColor: '#60a5fa',
    secondaryColor: '#1e3a8a',
    isCup: false,
    category: 'south_america',
    officialClubsCount: 16,
    formatSummary:
      '16 clubes · Inicial (R1–8) + Apertura (R9–23) + Clausura (R24–38) + Finais · Z-3 Promedios · 4 Lib / 4 Sula',
  },
  liga_uru_2: {
    id: 'liga_uru_2',
    name: 'Segunda División Profesional (2ª URU)',
    shortName: 'Segunda URU',
    description:
      '120ª edição da segunda divisão do Uruguai (AUF) com 14 clubes: Torneo Competencia (2 grupos de 7 + final), Fase Regular (26R) e Playoffs do 3º acesso (3º–6º). Campeão e vice sobem direto. Z-2 pelo Promedio (2026 + 2027).',
    badgeEmoji: '🇺🇾',
    primaryColor: '#2563eb',
    secondaryColor: '#eff6ff',
    isCup: false,
    category: 'south_america',
    officialClubsCount: 14,
    formatSummary:
      '14 clubes · Competencia (R1–7) + Regular (26R) + Playoffs 3º acesso · 3 acessos · Z-2 Promedios',
  },
  liga_equ: {
    id: 'liga_equ',
    name: 'LigaPro Ecuabet Serie A (Equador)',
    shortName: 'Liga Equador',
    description:
      'A primeira divisão equatoriana (LigaPro) com 16 clubes no formato híbrido 2027: R1–15 (Jan–Abr), Copa de la Liga (Mai–Jun, 4 grupos + mata-mata, vaga Sula 4), R16–30 (Jul–Out), Play-In (5º–12º), Playoffs (1º–4º entram nas Quartas), Quadrangular da Permanência (13º–16º, Z-2) e 8 vagas CONMEBOL.',
    badgeEmoji: '🇪🇨',
    primaryColor: '#fbbf24',
    secondaryColor: '#1e40af',
    isCup: false,
    category: 'south_america',
    officialClubsCount: 16,
    formatSummary:
      '16 clubes · R1–30 + Copa de la Liga + Play-In/Playoffs (1º–12º) + Quadrangular (Z-2) · 4 Lib / 4 Sula',
  },
  liga_equ_2: {
    id: 'liga_equ_2',
    name: 'LigaPro Serie B (Equador)',
    shortName: 'Serie B Equador',
    description:
      'A segunda divisão equatoriana (LigaPro) com 12 clubes em turno e returno (22 rodadas), seguido por Hexagonal pelo Acesso (1º–6º) e Hexagonal pela Permanência (7º–12º, Z-2) carregando pontos e gols. As 3 filiais (Independiente Juniors, San Antonio e Aucas Juniors) não podem subir.',
    badgeEmoji: '🇪🇨',
    primaryColor: '#0284c7',
    secondaryColor: '#fbbf24',
    isCup: false,
    category: 'south_america',
    officialClubsCount: 12,
    formatSummary:
      '12 clubes · 22 rodadas + Hexagonal Acesso/Permanência · 2 acessos (3 filiais bloqueadas) · Z-2',
  },
  liga_chi: {
    id: 'liga_chi',
    name: 'Campeonato Nacional Primera División (Chile)',
    shortName: 'Liga Chile',
    description:
      'A elite chilena (ANFP) com 16 clubes em 30 rodadas de pontos corridos. G-3 carimba vaga na CONMEBOL Libertadores, 4º ao 6º vai à CONMEBOL Sul-Americana e os 2 últimos (Z-2) caem para a Primera B.',
    badgeEmoji: '🇨🇱',
    primaryColor: '#ef4444',
    secondaryColor: '#1d4ed8',
    isCup: false,
    category: 'south_america',
    officialClubsCount: 16,
    formatSummary: '16 clubes · 30 rodadas · G-3 Libertadores / 4º–6º Sula / Z-2 Primera B',
  },
  liga_chi_2: {
    id: 'liga_chi_2',
    name: 'Primera B / Liga de Ascenso (Chile)',
    shortName: 'Primera B Chile',
    description:
      'A segunda divisão chilena (ANFP) com 16 clubes em turno e returno (30 rodadas). O campeão (troféu Cóndor) sobe direto; do 2º ao 8º disputam a Liguilla de Ascenso (2º entra na Semifinal) pela 2ª vaga; o último (16º) cai para a Segunda División Profesional.',
    badgeEmoji: '🇨🇱',
    primaryColor: '#1d4ed8',
    secondaryColor: '#ef4444',
    isCup: false,
    category: 'south_america',
    officialClubsCount: 16,
    formatSummary: '16 clubes · 30 rodadas · 1º Acesso Direto (Cóndor) / Liguilla 2º–8º / Z-1',
  },
  liga_par: {
    id: 'liga_par',
    name: 'Copa de Primera APF (Paraguai)',
    shortName: 'Liga Paraguai',
    description:
      'A elite paraguaia (APF) com 12 clubes em dois torneios de 22 rodadas (Apertura: 29/jan–27/jun; Clausura: 16/jul–5/dez). Campeões vão à Libertadores; desempate H2H; Z-2 pelo Promedio (3 anos).',
    badgeEmoji: '🇵🇾',
    primaryColor: '#f87171',
    secondaryColor: '#1e40af',
    isCup: false,
    category: 'south_america',
    officialClubsCount: 12,
    formatSummary: '12 clubes · Apertura (R1–22) + Clausura (R23–44) · Desempate H2H · Z-2 Promedio',
  },
  liga_par_2: {
    id: 'liga_par_2',
    name: 'División Intermedia APF (2ª PAR)',
    shortName: 'Intermedia PAR',
    description:
      'Segunda divisão do Paraguai (APF) com 16 clubes em 30 rodadas (26/mar–30/out). Campeão e vice sobem à Copa de Primera; 3 piores no Promedio caem. Limite Sub-25 e cota de 1.300 min Sub-19.',
    badgeEmoji: '🇵🇾',
    primaryColor: '#1e40af',
    secondaryColor: '#ef4444',
    isCup: false,
    category: 'south_america',
    officialClubsCount: 16,
    formatSummary: '16 clubes · 30 rodadas (mar–out) · 2 acessos diretos · Z-3 Promedio · Sub-25 / 1.300 min Sub-19',
  },
  liga_per: {
    id: 'liga_per',
    name: 'Liga 1 FPF (Peru)',
    shortName: 'Liga Peru',
    description:
      'Campeonato nacional peruano (FPF) com 18 clubes em Apertura (R1–17), Clausura (R18–34) e Tabela Acumulada. 2027: até 6 estrangeiros inscritos (5 em campo), 1 Sub-23 obrigatório em campo e 2.200 min Sub-20 (1.100/turno, teto 120/jogo). Z-2 cai para a Liga 2.',
    badgeEmoji: '🇵🇪',
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    isCup: false,
    category: 'south_america',
    officialClubsCount: 18,
    formatSummary: '18 clubes · Apertura (R1–17) + Clausura (R18–34) · Tabela Acumulada · Z-2 · 6 estrang./5 em campo',
  },
  liga_per_2: {
    id: 'liga_per_2',
    name: 'Liga 2 FPF (2ª PER)',
    shortName: 'Liga 2 PER',
    description:
      '75ª edição da segunda divisão do Peru (FPF) com 18 clubes em 34 rodadas (turno e returno). Campeão e vice (entre clubes independentes) sobem à Liga 1; Alianza Lima B e Sport Huancayo B não podem subir. Z-2 cai para a Liga 3.',
    badgeEmoji: '🇵🇪',
    primaryColor: '#b91c1c',
    secondaryColor: '#fef2f2',
    isCup: false,
    category: 'south_america',
    officialClubsCount: 18,
    formatSummary: '18 clubes · 34 rodadas · 2 acessos (filiais bloqueadas) · Z-2 Liga 3',
  },
  liga_bol: {
    id: 'liga_bol',
    name: 'División Profesional Boliviana (FBF)',
    shortName: 'Liga Bolívia',
    description:
      'A liga nacional da Bolívia (FBF) com 16 clubes em 30 rodadas entre altitude e planície. G-2 vai à CONMEBOL Libertadores, do 3º ao 5º à CONMEBOL Sul-Americana e os 2 últimos (Z-2) caem para a Segunda Divisão.',
    badgeEmoji: '🇧🇴',
    primaryColor: '#16a34a',
    secondaryColor: '#eab308',
    isCup: false,
    category: 'south_america',
    officialClubsCount: 16,
    formatSummary: '16 clubes · 30 rodadas · G-2 Libertadores / 3º–5º Sul-Americana · Z-2 rebaixamento',
  },
  liga_bol_2: {
    id: 'liga_bol_2',
    name: 'Segunda Divisão da Bolívia (Copa Simón Bolívar)',
    shortName: 'Bolívia 2ª Div.',
    description:
      'A segunda divisão do futebol boliviano (FBF) com 16 clubes em turno e returno (30 rodadas). Os 2 primeiros colocados sobem diretamente para a División Profesional e os 2 últimos (15º e 16º) são rebaixados.',
    badgeEmoji: '🇧🇴',
    primaryColor: '#15803d',
    secondaryColor: '#facc15',
    isCup: false,
    category: 'south_america',
    officialClubsCount: 16,
    formatSummary: '16 clubes · 30 rodadas (turno e returno) · 2 acessos · 2 rebaixados',
  },
  liga_ven: {
    id: 'liga_ven',
    name: 'Liga FUTVE Primera División (Venezuela)',
    shortName: 'Liga Venezuela',
    description:
      'A primeira divisão venezuelana (FVF / Liga FUTVE) com 14 clubes no novo formato 2027: Apertura (13R + Quartas/Semis/Final ida e volta), Clausura (13R + Quartas/Semis/Final ida e volta) e Final Absoluta ida e volta. 4 vagas Libertadores e 4 Sul-Americana; Z-1 rebaixado.',
    badgeEmoji: '🇻🇪',
    primaryColor: '#9f1239',
    secondaryColor: '#facc15',
    isCup: false,
    category: 'south_america',
    officialClubsCount: 14,
    formatSummary:
      '14 clubes · Apertura/Clausura (13R + QF/SF/Final ida/volta) + Final Absoluta · Z-1 · 4 Lib / 4 Sula',
  },
  liga_ven_2: {
    id: 'liga_ven_2',
    name: 'Liga FUTVE 2 (2ª VEN)',
    shortName: 'Liga FUTVE 2',
    description:
      'A segunda divisão da Venezuela (FVF) com 17 clubes divididos em 2 grupos regionalizados (Centro-Ocidental com 8 e Centro-Oriental com 9) em 4 turnos, seguidos de repescagem em jogo único e mata-mata ida e volta. Apenas o campeão (independente) sobe à Liga FUTVE.',
    badgeEmoji: '🇻🇪',
    primaryColor: '#b91c1c',
    secondaryColor: '#fef08a',
    isCup: false,
    category: 'south_america',
    officialClubsCount: 17,
    formatSummary:
      '17 clubes · 2 grupos (4 turnos) + Repescagem + QF/SF/Final ida/volta · 1 acesso',
  },
  champions_league: {
    id: 'champions_league',
    name: 'UEFA Champions League',
    shortName: 'Champions League',
    description:
      '29 vagas diretas (ING 4, ITA 4, ESP 4, ALE 4, FRA 4, HOL 2, POR 2, BEL 1, TUR 1, CZE 1 + Campeão UCL + Campeão UEL) + 7 vagas dos Playoffs (3 fases preliminares: 1ª Fase 12→6, 2ª Fase 14→7 e 3ª Fase 14→7). Fase de Liga com 36 clubes em 8 rodadas, Pré-eliminatórias (9º–24º), Oitavas (sorteio até a final) e Final única em 05/06/2027 no Estádio Metropolitano de Madrid.',
    badgeEmoji: '⭐',
    primaryColor: '#2563eb',
    secondaryColor: '#1e1b4b',
    isCup: true,
    category: 'uefa_continental',
    officialClubsCount: 36,
    formatSummary: '29 diretas + 7 Playoffs (Q1/Q2/Q3) · Fase de Liga (36) · Final no Metropolitano (Madrid)',
  },
  europa_league: {
    id: 'europa_league',
    name: 'UEFA Europa League',
    shortName: 'Europa League',
    description:
      '27 vagas diretas (ING/ITA/ESP/ALE/FRA: 5º + Campeão da Copa; HOL/POR: Campeão da Copa; Campeão da Conference League; 7 eliminados da 3ª Fase e 7 eliminados da 2ª Fase dos Playoffs da Champions League) + 9 vagas via Playoffs (1ª Fase 8→4 com 2º–4º + Copa das Ligas Especiais 1 e 2; 2ª Fase 10→5 com 6 eliminados da Q1 da UCL; 3ª Fase 18→9 com 13 campeões de copa). Fase de Liga (36 clubes, 8 rodadas), mata-mata e Final única em 26/05/2027 no Waldstadion (Frankfurt).',
    badgeEmoji: '🔶',
    primaryColor: '#f97316',
    secondaryColor: '#c2410c',
    isCup: true,
    category: 'uefa_continental',
    officialClubsCount: 36,
    formatSummary: '27 diretas + 9 Playoffs (Q1/Q2/Q3) · Fase de Liga (36) · Final no Waldstadion (Frankfurt)',
  },
  conference_league: {
    id: 'conference_league',
    name: 'UEFA Conference League',
    shortName: 'Conference League',
    description:
      'Sistema oficial 2026/27: Fase de Liga com 36 clubes em 6 rodadas (6 vagas diretas por liga: Top 5 6º + Portugal 4º + 16 classificados da 1ª Fase de Playoffs + 9 eliminados da UEL Q3 + 5 eliminados da UEL Q2). A 1ª Fase reúne 32 clubes (28 via ligas + 4 eliminados da UEL Q1) em confrontos de ida e volta. Final única no Estádio Beşiktaş, em Istambul (02/06/2027).',
    badgeEmoji: '🟢',
    primaryColor: '#10b981',
    secondaryColor: '#047857',
    isCup: true,
    category: 'uefa_continental',
    officialClubsCount: 36,
    formatSummary: '20 diretas + 16 Playoffs (32→16) · Fase de Liga (36, 6 rodadas) · Final em Istambul',
  },
  eng_premier: {
    id: 'eng_premier',
    name: EUROPEAN_LEAGUES_META.eng_premier.name,
    shortName: EUROPEAN_LEAGUES_META.eng_premier.shortName,
    description: EUROPEAN_LEAGUES_META.eng_premier.formatSummary,
    badgeEmoji: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    logoUrl: SOCCERWIKI_ENGLAND_COMPETITION_LOGOS.eng_premier,
    primaryColor: EUROPEAN_LEAGUES_META.eng_premier.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.eng_premier.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 20,
    formatSummary: '20 clubes · 38 rodadas · G-4 Champions / 5º Europa League (+ FA Cup) / 6º Conference',
  },
  eng_championship: {
    id: 'eng_championship',
    name: EUROPEAN_LEAGUES_META.eng_championship.name,
    shortName: EUROPEAN_LEAGUES_META.eng_championship.shortName,
    description: EUROPEAN_LEAGUES_META.eng_championship.formatSummary,
    badgeEmoji: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    logoUrl: SOCCERWIKI_ENGLAND_COMPETITION_LOGOS.eng_championship,
    primaryColor: EUROPEAN_LEAGUES_META.eng_championship.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.eng_championship.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 24,
    formatSummary:
      '24 clubes · 46 rodadas · Top 2 sobem direto · 3º ao 8º nos Playoffs (R1 jogo único, Semis Ida/Volta e Final única) · Z-3 rebaixamento',
  },
  eng_league_one: {
    id: 'eng_league_one',
    name: EUROPEAN_LEAGUES_META.eng_league_one.name,
    shortName: EUROPEAN_LEAGUES_META.eng_league_one.shortName,
    description: EUROPEAN_LEAGUES_META.eng_league_one.formatSummary,
    badgeEmoji: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    logoUrl: SOCCERWIKI_ENGLAND_COMPETITION_LOGOS.eng_league_one,
    primaryColor: EUROPEAN_LEAGUES_META.eng_league_one.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.eng_league_one.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 24,
    formatSummary:
      '24 clubes · 46 rodadas · Top 2 sobem direto · 3º ao 6º nos Playoffs (Ida/Volta e Final única) · Z-4 rebaixamento',
  },
  eng_league_two: {
    id: 'eng_league_two',
    name: EUROPEAN_LEAGUES_META.eng_league_two.name,
    shortName: EUROPEAN_LEAGUES_META.eng_league_two.shortName,
    description: EUROPEAN_LEAGUES_META.eng_league_two.formatSummary,
    badgeEmoji: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    logoUrl: SOCCERWIKI_ENGLAND_COMPETITION_LOGOS.eng_league_two,
    primaryColor: EUROPEAN_LEAGUES_META.eng_league_two.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.eng_league_two.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 24,
    formatSummary:
      '24 clubes · 46 rodadas · Top 3 sobem direto · 4º ao 7º nos Playoffs (Ida/Volta e Final única) · Z-2 rebaixamento',
  },
  eng_community_shield: {
    id: 'eng_community_shield',
    name: 'FA Community Shield (Supercopa da Inglaterra)',
    shortName: 'Community Shield',
    description:
      'A tradicional Supercopa inglesa disputada em Agosto no lendário Wembley Stadium (Londres) reunindo o Campeão da Premier League e o Campeão da Emirates FA Cup em jogo único decisivo!',
    badgeEmoji: '🛡️',
    logoUrl: SOCCERWIKI_ENGLAND_COMPETITION_LOGOS.community_shield,
    primaryColor: '#dc2626',
    secondaryColor: '#1e3a8a',
    isCup: true,
    category: 'europe',
    officialClubsCount: 2,
    formatSummary: '2 campeões · Decisão em Jogo Único no Wembley Stadium (Londres)',
  },
  eng_efl_cup: {
    id: 'eng_efl_cup',
    name: 'Carabao Cup (EFL Cup / Copa da Liga Inglesa)',
    shortName: 'Carabao Cup',
    description:
      'A Copa da Liga Inglesa com todos os 92 clubes das 4 divisões profissionais da Inglaterra! Rodada Preliminar (4 clubes da League Two), 1ª Rodada Norte/Sul (70 clubes), 2ª Rodada com os 11 clubes da Premier League fora da UEFA (46 clubes), 3ª Rodada com os 9 clubes ingleses da UEFA (32 clubes), Oitavas, Quartas, Semifinais em Ida e Volta (jan–fev) e Grande Final em Wembley em 21 de março.',
    badgeEmoji: '🏆',
    logoUrl: SOCCERWIKI_ENGLAND_COMPETITION_LOGOS.efl_cup,
    primaryColor: '#059669',
    secondaryColor: '#047857',
    isCup: true,
    category: 'europe',
    officialClubsCount: 92,
    formatSummary:
      '92 clubes · Preliminar + 1ª/2ª/3ª/4ª Rodadas + Quartas (jogo único) · Semifinais Ida/Volta · Final em Wembley (21/03)',
  },
  eng_efl_trophy: {
    id: 'eng_efl_trophy',
    name: 'Copa EFL Trophy',
    shortName: 'EFL Trophy',
    description:
      'A copa exclusiva dos 48 clubes da EFL League One (24) e EFL League Two (24)! 16 grupos de 3 times em turno e returno (4 jogos por clube), com os 2 melhores de cada grupo avançando ao mata-mata de 32 clubes em ida e volta até a Grande Final em jogo único no Wembley Stadium.',
    badgeEmoji: '🏅',
    primaryColor: '#0284c7',
    secondaryColor: '#1e3a8a',
    isCup: true,
    category: 'europe',
    officialClubsCount: 48,
    formatSummary:
      '48 clubes (League One & League Two) · 16 Grupos de 3 (Turno e Returno · Top 2) · Mata-mata 32 clubes Ida/Volta · Final Única em Wembley',
  },
  eng_fa_cup: {
    id: 'eng_fa_cup',
    name: 'Emirates FA Cup (Copa da Inglaterra)',
    shortName: 'FA Cup',
    description:
      'A mais antiga e prestigiada competição de futebol do planeta! Reunindo 124 clubes das 4 divisões profissionais e 32 classificados da pirâmide Non-League (L5–L8), com os 20 clubes da Premier League e os 24 da EFL Championship entrando na mágica 3ª Rodada (09/01), até as Semifinais e Grande Final (22/05) em Wembley valendo vaga na UEFA Europa League.',
    badgeEmoji: '🦁',
    logoUrl: SOCCERWIKI_ENGLAND_COMPETITION_LOGOS.fa_cup,
    primaryColor: '#b91c1c',
    secondaryColor: '#1e1b4b',
    isCup: true,
    category: 'europe',
    officialClubsCount: 124,
    formatSummary:
      '124 clubes · 1ª e 2ª Rodadas (L3–L8) · 3ª Rodada (09/01) com Premier League e Championship · Semifinais e Final em Wembley (22/05)',
  },
  esp_laliga: {
    id: 'esp_laliga',
    name: EUROPEAN_LEAGUES_META.esp_laliga.name,
    shortName: EUROPEAN_LEAGUES_META.esp_laliga.shortName,
    description: EUROPEAN_LEAGUES_META.esp_laliga.formatSummary,
    badgeEmoji: '🇪🇸',
    primaryColor: EUROPEAN_LEAGUES_META.esp_laliga.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.esp_laliga.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 20,
    formatSummary: '20 clubes · 38 rodadas · G-4 Champions / 5º Europa League (+ Copa del Rey) / 6º Conference · 18º–20º Z-3',
  },
  esp_laliga2: {
    id: 'esp_laliga2',
    name: EUROPEAN_LEAGUES_META.esp_laliga2.name,
    shortName: EUROPEAN_LEAGUES_META.esp_laliga2.shortName,
    description: EUROPEAN_LEAGUES_META.esp_laliga2.formatSummary,
    badgeEmoji: '🇪🇸',
    primaryColor: EUROPEAN_LEAGUES_META.esp_laliga2.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.esp_laliga2.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 22,
    formatSummary:
      '22 clubes · 42 rodadas · Top 2 sobem direto · Play-offs (3º–6º em Ida e Volta) · 4 últimos rebaixados',
  },
  ita_serie_a: {
    id: 'ita_serie_a',
    name: EUROPEAN_LEAGUES_META.ita_serie_a.name,
    shortName: EUROPEAN_LEAGUES_META.ita_serie_a.shortName,
    description: EUROPEAN_LEAGUES_META.ita_serie_a.formatSummary,
    badgeEmoji: '🇮🇹',
    primaryColor: EUROPEAN_LEAGUES_META.ita_serie_a.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.ita_serie_a.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 20,
    formatSummary: '20 clubes · 38 rodadas · G-4 Champions / 5º Europa League (+ Coppa Italia) / 6º Conference · 18º–20º Z-3',
  },
  ita_serie_b: {
    id: 'ita_serie_b',
    name: EUROPEAN_LEAGUES_META.ita_serie_b.name,
    shortName: EUROPEAN_LEAGUES_META.ita_serie_b.shortName,
    description: EUROPEAN_LEAGUES_META.ita_serie_b.formatSummary,
    badgeEmoji: '🇮🇹',
    primaryColor: EUROPEAN_LEAGUES_META.ita_serie_b.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.ita_serie_b.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 20,
    formatSummary:
      '20 clubes · 38 rodadas · Top 2 sobem direto · Playoffs (3º–8º Ida/Volta; regra 15+ pts) · Playout (16º×17º) + 18º–20º Z-3',
  },
  ger_bundesliga: {
    id: 'ger_bundesliga',
    name: EUROPEAN_LEAGUES_META.ger_bundesliga.name,
    shortName: EUROPEAN_LEAGUES_META.ger_bundesliga.shortName,
    description: EUROPEAN_LEAGUES_META.ger_bundesliga.formatSummary,
    badgeEmoji: '🇩🇪',
    primaryColor: EUROPEAN_LEAGUES_META.ger_bundesliga.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.ger_bundesliga.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 18,
    formatSummary:
      '18 clubes · 34 rodadas · G-4 Champions / 5º Europa League (+ DFB-Pokal) / 6º Conference · 16º Playoff vs 3º 2. Bundesliga · 17º–18º Z-2',
  },
  ger_bundesliga2: {
    id: 'ger_bundesliga2',
    name: EUROPEAN_LEAGUES_META.ger_bundesliga2.name,
    shortName: EUROPEAN_LEAGUES_META.ger_bundesliga2.shortName,
    description: EUROPEAN_LEAGUES_META.ger_bundesliga2.formatSummary,
    badgeEmoji: '🇩🇪',
    primaryColor: EUROPEAN_LEAGUES_META.ger_bundesliga2.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.ger_bundesliga2.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 18,
    formatSummary:
      '18 clubes · 34 rodadas · Top 2 sobem direto · 3º disputa Playoff (Ida e Volta) vs 16º da Bundesliga · 3 últimos rebaixados',
  },
  fra_ligue1: {
    id: 'fra_ligue1',
    name: EUROPEAN_LEAGUES_META.fra_ligue1.name,
    shortName: EUROPEAN_LEAGUES_META.fra_ligue1.shortName,
    description: EUROPEAN_LEAGUES_META.fra_ligue1.formatSummary,
    badgeEmoji: '🇫🇷',
    primaryColor: EUROPEAN_LEAGUES_META.fra_ligue1.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.fra_ligue1.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 18,
    formatSummary:
      '18 clubes · 34 rodadas · G-3 Champions / 4º Europa League (+ Coupe de France) / 5º–6º Conference · 16º Barrage vs Ligue 2 · 17º–18º Z-2',
  },
  fra_ligue2: {
    id: 'fra_ligue2',
    name: EUROPEAN_LEAGUES_META.fra_ligue2.name,
    shortName: EUROPEAN_LEAGUES_META.fra_ligue2.shortName,
    description: EUROPEAN_LEAGUES_META.fra_ligue2.formatSummary,
    badgeEmoji: '🇫🇷',
    primaryColor: EUROPEAN_LEAGUES_META.fra_ligue2.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.fra_ligue2.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 18,
    formatSummary:
      '18 clubes · 34 rodadas · Top 2 sobem direto · Play-offs (3º–5º jogo único) + Barrage (Ida/Volta) vs 16º Ligue 1 · 3 últimos rebaixados',
  },
  por_primeira: {
    id: 'por_primeira',
    name: EUROPEAN_LEAGUES_META.por_primeira.name,
    shortName: EUROPEAN_LEAGUES_META.por_primeira.shortName,
    description: EUROPEAN_LEAGUES_META.por_primeira.formatSummary,
    badgeEmoji: '🇵🇹',
    primaryColor: EUROPEAN_LEAGUES_META.por_primeira.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.por_primeira.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 18,
    formatSummary: '18 clubes · 34 rodadas · G-2 Champions / 3º Europa League (+ Taça de Portugal) / 4º–5º Conference · 16º Play-off vs 3º elegível Liga 2 · 17º–18º Z-2',
  },
  por_liga2: {
    id: 'por_liga2',
    name: EUROPEAN_LEAGUES_META.por_liga2.name,
    shortName: EUROPEAN_LEAGUES_META.por_liga2.shortName,
    description: EUROPEAN_LEAGUES_META.por_liga2.formatSummary,
    badgeEmoji: '🇵🇹',
    primaryColor: EUROPEAN_LEAGUES_META.por_liga2.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.por_liga2.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 18,
    formatSummary:
      '18 clubes · 34 rodadas · Top 2 elegíveis sobem direto · 3º elegível disputa Play-off (Ida e Volta) vs 16º da Primeira Liga · Equipas B não sobem · 16º Play-off Liga 3 · 17º–18º descem',
  },
  ned_eredivisie: {
    id: 'ned_eredivisie',
    name: EUROPEAN_LEAGUES_META.ned_eredivisie.name,
    shortName: EUROPEAN_LEAGUES_META.ned_eredivisie.shortName,
    description: EUROPEAN_LEAGUES_META.ned_eredivisie.formatSummary,
    badgeEmoji: '🇳🇱',
    primaryColor: EUROPEAN_LEAGUES_META.ned_eredivisie.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.ned_eredivisie.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 18,
    formatSummary: '18 clubes · 34 rodadas · G-2 Champions / 3º Europa League (+ KNVB Beker) / 4º–5º Conference · 16º Nacompetitie · 17º–18º Z-2',
  },
  ned_eerste: {
    id: 'ned_eerste',
    name: EUROPEAN_LEAGUES_META.ned_eerste.name,
    shortName: EUROPEAN_LEAGUES_META.ned_eerste.shortName,
    description: EUROPEAN_LEAGUES_META.ned_eerste.formatSummary,
    badgeEmoji: '🇳🇱',
    primaryColor: EUROPEAN_LEAGUES_META.ned_eerste.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.ned_eerste.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 20,
    formatSummary:
      '20 clubes · 38 rodadas · 4 Períodos (R1–R36) · Top 2 elegíveis sobem direto · 6 clubes + 16º Eredivisie na Nacompetitie · Times Jong não sobem · Sem rebaixamento comum',
  },
  bel_pro_league: {
    id: 'bel_pro_league',
    name: EUROPEAN_LEAGUES_META.bel_pro_league.name,
    shortName: EUROPEAN_LEAGUES_META.bel_pro_league.shortName,
    description: EUROPEAN_LEAGUES_META.bel_pro_league.formatSummary,
    badgeEmoji: '🇧🇪',
    primaryColor: EUROPEAN_LEAGUES_META.bel_pro_league.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.bel_pro_league.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 18,
    formatSummary: '18 clubes · 34 rodadas · Campeão Champions / 2º Europa League (+ Croky Cup) / 3º–4º Conference · 17º–18º Z-2',
  },
  bel_challenger_pro: {
    id: 'bel_challenger_pro',
    name: EUROPEAN_LEAGUES_META.bel_challenger_pro.name,
    shortName: EUROPEAN_LEAGUES_META.bel_challenger_pro.shortName,
    description: EUROPEAN_LEAGUES_META.bel_challenger_pro.formatSummary,
    badgeEmoji: '🇧🇪',
    primaryColor: EUROPEAN_LEAGUES_META.bel_challenger_pro.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.bel_challenger_pro.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 15,
    formatSummary:
      '15 clubes (11 principais + 4 sub-23) · 30 rodadas (28 jogos/clube) · 1º elegível sobe direto · 2º–5º Promotion Play-offs (ida e volta) · 14º–15º caem sem imunidade sub-23',
  },
  ukr_premier: {
    id: 'ukr_premier',
    name: EUROPEAN_LEAGUES_META.ukr_premier.name,
    shortName: EUROPEAN_LEAGUES_META.ukr_premier.shortName,
    description: EUROPEAN_LEAGUES_META.ukr_premier.formatSummary,
    badgeEmoji: '🇺🇦',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/97.png',
    primaryColor: EUROPEAN_LEAGUES_META.ukr_premier.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.ukr_premier.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 16,
    formatSummary: '16 clubes · 30 rodadas · Campeão Champions / 2º Europa League (+ Copa da Ucrânia) / 3º–4º Conference',
  },
  cze_chance_liga: {
    id: 'cze_chance_liga',
    name: EUROPEAN_LEAGUES_META.cze_chance_liga.name,
    shortName: EUROPEAN_LEAGUES_META.cze_chance_liga.shortName,
    description: EUROPEAN_LEAGUES_META.cze_chance_liga.formatSummary,
    badgeEmoji: '🇨🇿',
    logoUrl: 'https://assets.football-logos.cc/logos/czech-republic/700x700/chance-liga.6b13494d.png',
    primaryColor: EUROPEAN_LEAGUES_META.cze_chance_liga.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.cze_chance_liga.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 16,
    formatSummary: '16 clubes · 30 rodadas · Campeão Champions / 2º Europa League (+ Copa Tcheca) / 3º–4º Conference',
  },
  aut_bundesliga: {
    id: 'aut_bundesliga',
    name: EUROPEAN_LEAGUES_META.aut_bundesliga.name,
    shortName: EUROPEAN_LEAGUES_META.aut_bundesliga.shortName,
    description: EUROPEAN_LEAGUES_META.aut_bundesliga.formatSummary,
    badgeEmoji: '🇦🇹',
    primaryColor: EUROPEAN_LEAGUES_META.aut_bundesliga.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.aut_bundesliga.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 12,
    formatSummary: '12 clubes · 22 rodadas (turno e returno) · Campeão Champions / 2º Europa League / 3º–4º Conference',
  },
  pol_ekstraklasa: {
    id: 'pol_ekstraklasa',
    name: EUROPEAN_LEAGUES_META.pol_ekstraklasa.name,
    shortName: EUROPEAN_LEAGUES_META.pol_ekstraklasa.shortName,
    description: EUROPEAN_LEAGUES_META.pol_ekstraklasa.formatSummary,
    badgeEmoji: '🇵🇱',
    primaryColor: EUROPEAN_LEAGUES_META.pol_ekstraklasa.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.pol_ekstraklasa.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 18,
    formatSummary: '18 clubes · 34 rodadas · Campeão Champions / 2º Europa League (+ Copa da Polônia) / 3º–4º Conference',
  },
  srb_superliga: {
    id: 'srb_superliga',
    name: EUROPEAN_LEAGUES_META.srb_superliga.name,
    shortName: EUROPEAN_LEAGUES_META.srb_superliga.shortName,
    description: EUROPEAN_LEAGUES_META.srb_superliga.formatSummary,
    badgeEmoji: '🇷🇸',
    primaryColor: EUROPEAN_LEAGUES_META.srb_superliga.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.srb_superliga.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 14,
    formatSummary: '14 clubes · 26 rodadas (turno e returno) · Campeão Champions / 2º Europa League (+ Copa da Sérvia) / 3º–4º Conference',
  },
  tur_super_lig: {
    id: 'tur_super_lig',
    name: EUROPEAN_LEAGUES_META.tur_super_lig.name,
    shortName: EUROPEAN_LEAGUES_META.tur_super_lig.shortName,
    description: EUROPEAN_LEAGUES_META.tur_super_lig.formatSummary,
    badgeEmoji: '🇹🇷',
    primaryColor: EUROPEAN_LEAGUES_META.tur_super_lig.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.tur_super_lig.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 18,
    formatSummary: '18 clubes · 34 rodadas · G-2 Champions / 3º Europa League (+ Türkiye Kupası) / 4º–5º Conference',
  },
  gre_super_league: {
    id: 'gre_super_league',
    name: EUROPEAN_LEAGUES_META.gre_super_league.name,
    shortName: EUROPEAN_LEAGUES_META.gre_super_league.shortName,
    description: EUROPEAN_LEAGUES_META.gre_super_league.formatSummary,
    badgeEmoji: '🇬🇷',
    primaryColor: EUROPEAN_LEAGUES_META.gre_super_league.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.gre_super_league.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 14,
    formatSummary: '14 clubes · 26 rodadas · Campeão Champions / 2º Europa League (+ Copa da Grécia) / 3º–4º Conference',
  },
  nor_eliteserien: {
    id: 'nor_eliteserien',
    name: EUROPEAN_LEAGUES_META.nor_eliteserien.name,
    shortName: EUROPEAN_LEAGUES_META.nor_eliteserien.shortName,
    description: EUROPEAN_LEAGUES_META.nor_eliteserien.formatSummary,
    badgeEmoji: '🇳🇴',
    primaryColor: EUROPEAN_LEAGUES_META.nor_eliteserien.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.nor_eliteserien.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 16,
    formatSummary: '16 clubes · 30 rodadas · Campeão Champions / 2º Europa League (+ NM Cup) / 3º–4º Conference',
  },
  den_superliga: {
    id: 'den_superliga',
    name: EUROPEAN_LEAGUES_META.den_superliga.name,
    shortName: EUROPEAN_LEAGUES_META.den_superliga.shortName,
    description: EUROPEAN_LEAGUES_META.den_superliga.formatSummary,
    badgeEmoji: '🇩🇰',
    primaryColor: EUROPEAN_LEAGUES_META.den_superliga.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.den_superliga.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 12,
    formatSummary: '12 clubes · 22 rodadas · Campeão Champions / 2º Europa League (+ DBU Pokalen) / 3º–4º Conference',
  },
  sui_super_league: {
    id: 'sui_super_league',
    name: EUROPEAN_LEAGUES_META.sui_super_league.name,
    shortName: EUROPEAN_LEAGUES_META.sui_super_league.shortName,
    description: EUROPEAN_LEAGUES_META.sui_super_league.formatSummary,
    badgeEmoji: '🇨🇭',
    primaryColor: EUROPEAN_LEAGUES_META.sui_super_league.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.sui_super_league.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 12,
    formatSummary: '12 clubes · 22 rodadas · Campeão Champions / 2º Europa League (+ Copa da Suíça) / 3º–4º Conference',
  },
  swe_allsvenskan: {
    id: 'swe_allsvenskan',
    name: EUROPEAN_LEAGUES_META.swe_allsvenskan.name,
    shortName: EUROPEAN_LEAGUES_META.swe_allsvenskan.shortName,
    description: EUROPEAN_LEAGUES_META.swe_allsvenskan.formatSummary,
    badgeEmoji: '🇸🇪',
    primaryColor: EUROPEAN_LEAGUES_META.swe_allsvenskan.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.swe_allsvenskan.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 16,
    formatSummary: '16 clubes · 30 rodadas · Campeão Champions / 2º Europa League (+ Svenska Cupen) / 3º–4º Conference',
  },
  sco_premiership: {
    id: 'sco_premiership',
    name: EUROPEAN_LEAGUES_META.sco_premiership.name,
    shortName: EUROPEAN_LEAGUES_META.sco_premiership.shortName,
    description: EUROPEAN_LEAGUES_META.sco_premiership.formatSummary,
    badgeEmoji: '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
    primaryColor: EUROPEAN_LEAGUES_META.sco_premiership.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.sco_premiership.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 12,
    formatSummary: '12 clubes · 22 rodadas · Campeão Champions / 2º Europa League (+ Scottish Cup) / 3º–4º Conference',
  },
  eu_special_1: {
    id: 'eu_special_1',
    name: EUROPEAN_LEAGUES_META.eu_special_1.name,
    shortName: EUROPEAN_LEAGUES_META.eu_special_1.shortName,
    description: EUROPEAN_LEAGUES_META.eu_special_1.formatSummary,
    badgeEmoji: '⭐',
    primaryColor: EUROPEAN_LEAGUES_META.eu_special_1.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.eu_special_1.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 16,
    formatSummary: '16 clubes · 30 rodadas · Campeão Champions / 2º–3º Europa League (+ Taça Especial 1) / 4º–7º Conference',
  },
  eu_special_2: {
    id: 'eu_special_2',
    name: EUROPEAN_LEAGUES_META.eu_special_2.name,
    shortName: EUROPEAN_LEAGUES_META.eu_special_2.shortName,
    description: EUROPEAN_LEAGUES_META.eu_special_2.formatSummary,
    badgeEmoji: '🌟',
    primaryColor: EUROPEAN_LEAGUES_META.eu_special_2.primaryColor,
    secondaryColor: EUROPEAN_LEAGUES_META.eu_special_2.secondaryColor,
    isCup: false,
    category: 'europe',
    officialClubsCount: 16,
    formatSummary: '16 clubes · 30 rodadas · Campeão Champions / 2º Europa League (+ Taça Especial 2) / 3º–8º Conference',
  },
  esp_copa_del_rey: {
    id: 'esp_copa_del_rey',
    name: 'Copa del Rey (Espanha)',
    shortName: 'Copa del Rey',
    description:
      'A tradicional Copa do Rei da Espanha! 48 clubes da 2ª e 3ª divisões iniciam na Primeira Fase (48 → 24 → 12), juntando-se aos 20 clubes da LaLiga nos 1/16 de Final (32 clubes). Todas as fases são em Ida e Volta, exceto a Grande Final em jogo único em 24/04.',
    badgeEmoji: '👑',
    primaryColor: '#dc2626',
    secondaryColor: '#facc15',
    isCup: true,
    category: 'europe',
    officialClubsCount: 68,
    formatSummary:
      '68 clubes (48 na 1ª Fase + 20 LaLiga nos 1/16) · Ida e Volta até a Semifinal · Grande Final única em 24/04 (La Cartuja)',
  },
  esp_supercopa: {
    id: 'esp_supercopa',
    name: 'Supercopa de España',
    shortName: 'Supercopa ESP',
    description:
      'Final Four da Supercopa da Espanha em Istambul reunindo Barcelona × Atlético de Madrid e Real Sociedad × Real Madrid.',
    badgeEmoji: '🇪🇸',
    primaryColor: '#ef4444',
    secondaryColor: '#f59e0b',
    isCup: true,
    category: 'europe',
    officialClubsCount: 4,
    formatSummary: '4 clubes · Sede: Istambul · Semifinais em 02–03/02 e Grande Final em 06/02',
  },
  ger_dfb_pokal: {
    id: 'ger_dfb_pokal',
    name: 'DFB-Pokal (Copa da Alemanha)',
    shortName: 'DFB-Pokal',
    description:
      'A Copa da Alemanha com 64 clubes em mata-mata oficial! Todos os 64 clubes iniciam na Primeira Fase, e clubes da Bundesliga não se enfrentam antes das Oitavas de Final. Todas as fases são em Ida e Volta, exceto a Grande Final em jogo único no Olympiastadion de Berlim (29/05).',
    badgeEmoji: '🦅',
    primaryColor: '#000000',
    secondaryColor: '#eab308',
    isCup: true,
    category: 'europe',
    officialClubsCount: 64,
    formatSummary: '64 clubes · Ida e Volta até a Semifinal (Bundesliga separada até as Oitavas) · Final única em Berlim (29/05)',
  },
  ger_supercup: {
    id: 'ger_supercup',
    name: 'Franz Beckenbauer Supercup (Alemanha)',
    shortName: 'Supercopa ALE',
    description:
      'Supercopa da Alemanha abrindo a temporada entre Bayern de Munique e Borussia Dortmund em 22 de agosto de 2026 na Allianz Arena.',
    badgeEmoji: '🇩🇪',
    primaryColor: '#facc15',
    secondaryColor: '#000000',
    isCup: true,
    category: 'europe',
    officialClubsCount: 2,
    formatSummary: 'Bayern de Munique x Borussia Dortmund · Jogo Único em 22/08/2026',
  },
  fra_coupe_de_france: {
    id: 'fra_coupe_de_france',
    name: 'Coupe de France (Copa da França)',
    shortName: 'Coupe de France',
    description:
      'A tradicional Copa da França com 56 clubes! 20 clubes iniciam na Primeira Fase (20 → 10), juntam-se aos 18 clubes da Ligue 2 na Segunda Fase (28 → 14) e aos 18 clubes da Ligue 1 na Terceira Fase (32 times). Todas as fases são em Ida e Volta, exceto a Grande Final em jogo único em 15/05 no Stade de France.',
    badgeEmoji: '🐓',
    primaryColor: '#1d4ed8',
    secondaryColor: '#dc2626',
    isCup: true,
    category: 'europe',
    officialClubsCount: 56,
    formatSummary:
      '56 clubes (20 1ª Fase + 18 Ligue 2 + 18 Ligue 1) · Ida e Volta até a Semifinal · Final única em 15/05 (Stade de France)',
  },
  fra_trophee_champions: {
    id: 'fra_trophee_champions',
    name: 'Trophée des Champions (França)',
    shortName: 'Supercopa FRA',
    description: 'Supercopa da França em jogo único entre RC Lens e Paris Saint-Germain no dia 16/08.',
    badgeEmoji: '🇫🇷',
    primaryColor: '#2563eb',
    secondaryColor: '#ffffff',
    isCup: true,
    category: 'europe',
    officialClubsCount: 2,
    formatSummary: 'Final em Jogo Único · 16/08 · RC Lens × PSG',
  },
  ita_coppa_italia: {
    id: 'ita_coppa_italia',
    name: 'Coppa Italia (Copa da Itália)',
    shortName: 'Coppa Italia',
    description:
      'A prestigiada Copa da Itália com 44 clubes! 24 equipes da Serie B e Serie C iniciam na Primeira Fase, com os 12 classificados juntando-se aos 20 clubes da Serie A na Segunda Fase (32 times). Todas as fases são em Ida e Volta, exceto a Grande Final em jogo único em 19/05 no Stadio Olimpico de Roma.',
    badgeEmoji: '🇮🇹',
    primaryColor: '#047857',
    secondaryColor: '#b91c1c',
    isCup: true,
    category: 'europe',
    officialClubsCount: 44,
    formatSummary:
      '44 clubes (24 na 1ª Fase + 20 Serie A na 2ª Fase) · Ida e Volta até a Semifinal · Final única em 19/05 (Stadio Olimpico)',
  },
  ita_supercoppa: {
    id: 'ita_supercoppa',
    name: 'Supercoppa Italiana',
    shortName: 'Supercopa ITA',
    description:
      'Decisão da Supercopa Italiana em jogo único entre Inter de Milão e Lazio no dia 22/12 às 17:00.',
    badgeEmoji: '🏆',
    primaryColor: '#0284c7',
    secondaryColor: '#0f172a',
    isCup: true,
    category: 'europe',
    officialClubsCount: 2,
    formatSummary: 'Final em Jogo Único · 22/12 às 17:00 · Inter de Milão × Lazio',
  },
  por_taca_portugal: {
    id: 'por_taca_portugal',
    name: 'Taça de Portugal',
    shortName: 'Taça de Portugal',
    description:
      'A histórica Taça de Portugal reunindo 32 clubes da Primeira Liga e das divisões inferiores (L2–L5) em 5 fases eliminatórias até a mítica Festa da Taça no Estádio Nacional do Jamor em 30/05.',
    badgeEmoji: '🇵🇹',
    primaryColor: '#15803d',
    secondaryColor: '#b91c1c',
    isCup: true,
    category: 'europe',
    officialClubsCount: 32,
    formatSummary:
      '32 clubes · 1ª Fase (20–22/11), Oitavas (16/12–03/01), Quartas (03–04/02), Semifinais (22–23/05) e Final no Jamor (30/05)',
  },
  por_taca_liga: {
    id: 'por_taca_liga',
    name: 'Taça da Liga de Portugal (Allianz Cup)',
    shortName: 'Taça da Liga POR',
    description:
      'A Taça da Liga de Portugal reunindo os 6 melhores da Primeira Liga e os 2 melhores da Liga Portugal 2, com Quartas em jogo único na casa dos melhores classificados e Final Four em Leiria.',
    badgeEmoji: '🏆',
    primaryColor: '#047857',
    secondaryColor: '#dc2626',
    isCup: true,
    category: 'europe',
    officialClubsCount: 8,
    formatSummary:
      '8 clubes (Top 6 Primeira Liga + Top 2 Liga 2) · Quartas (29–30/08), Semifinais (19–20/09) e Final em Leiria (17/10)',
  },
  por_supertaca: {
    id: 'por_supertaca',
    name: 'Supertaça Cândido de Oliveira (Portugal)',
    shortName: 'Supertaça POR',
    description: 'Supertaça de Portugal em Agosto abrindo a temporada oficial.',
    badgeEmoji: '🛡️',
    primaryColor: '#16a34a',
    secondaryColor: '#dc2626',
    isCup: true,
    category: 'europe',
    officialClubsCount: 2,
    formatSummary: 'Decisão em Jogo Único em Aveiro',
  },
  ned_knvb_beker: {
    id: 'ned_knvb_beker',
    name: 'KNVB Beker (Copa da Holanda)',
    shortName: 'KNVB Beker',
    description: 'A Copa da Holanda com final no mítico De Kuip em Roterdã.',
    badgeEmoji: '🇳🇱',
    primaryColor: '#ea580c',
    secondaryColor: '#1e3a8a',
    isCup: true,
    category: 'europe',
    officialClubsCount: 32,
    formatSummary: '32 clubes · Mata-mata em ida e volta · Final única no De Kuip',
  },
  ned_johan_cruyff: {
    id: 'ned_johan_cruyff',
    name: 'Johan Cruyff Schaal (Holanda)',
    shortName: 'Supercopa HOL',
    description: 'Supercopa dos Países Baixos disputada na Johan Cruyff Arena.',
    badgeEmoji: '🦁',
    primaryColor: '#f97316',
    secondaryColor: '#0f172a',
    isCup: true,
    category: 'europe',
    officialClubsCount: 2,
    formatSummary: 'Decisão em Jogo Único na Johan Cruyff Arena',
  },
  bel_croky_cup: {
    id: 'bel_croky_cup',
    name: 'Croky Cup (Copa da Bélgica)',
    shortName: 'Croky Cup',
    description:
      'A Copa da Bélgica com 32 clubes em mata-mata de ida e volta e final única no King Baudouin Stadium em Bruxelas.',
    badgeEmoji: '🇧🇪',
    primaryColor: '#dc2626',
    secondaryColor: '#eab308',
    isCup: true,
    category: 'europe',
    officialClubsCount: 32,
    formatSummary: '32 clubes · Mata-mata em ida e volta · Final única em Bruxelas',
  },
  bel_supercup: {
    id: 'bel_supercup',
    name: 'Supercopa da Bélgica',
    shortName: 'Supercopa BEL',
    description: 'Supercopa do futebol belga em jogo único.',
    badgeEmoji: '🍟',
    primaryColor: '#ef4444',
    secondaryColor: '#18181b',
    isCup: true,
    category: 'europe',
    officialClubsCount: 2,
    formatSummary: 'Decisão em Jogo Único no Jan Breydel Stadium',
  },
  ukr_cup: {
    id: 'ukr_cup',
    name: 'Copa da Ucrânia',
    shortName: 'Copa Ucrânia',
    description:
      'A Copa da Ucrânia com 32 clubes em mata-mata de ida e volta e final única no Olimpiysky NSC em Kiev.',
    badgeEmoji: '🇺🇦',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/cups/190.png',
    primaryColor: '#0057B7',
    secondaryColor: '#FFD700',
    isCup: true,
    category: 'europe',
    officialClubsCount: 32,
    formatSummary: '32 clubes · Mata-mata eliminatório · Final única em Kiev',
  },
  ukr_supercup: {
    id: 'ukr_supercup',
    name: 'Supercopa da Ucrânia',
    shortName: 'Supercopa UKR',
    description: 'Decisão no início da temporada entre o campeão da Premier Liha e o campeão da Copa da Ucrânia.',
    badgeEmoji: '🇺🇦',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/cups/206.jpg',
    primaryColor: '#FFD700',
    secondaryColor: '#0057B7',
    isCup: true,
    category: 'europe',
    officialClubsCount: 2,
    formatSummary: 'Decisão em Jogo Único no início da temporada',
  },
  cze_mol_cup: {
    id: 'cze_mol_cup',
    name: 'Copa da República Tcheca',
    shortName: 'MOL Cup',
    description:
      'A Copa da República Tcheca (MOL Cup) com 32 clubes em mata-mata de ida e volta e final única em Praga.',
    badgeEmoji: '🇨🇿',
    primaryColor: '#D7141A',
    secondaryColor: '#11457E',
    isCup: true,
    category: 'europe',
    officialClubsCount: 32,
    formatSummary: '32 clubes · Mata-mata eliminatório · Final única em Praga',
  },
  cze_supercup: {
    id: 'cze_supercup',
    name: 'Supercopa da República Tcheca',
    shortName: 'Supercopa CZE',
    description: 'Decisão no início da temporada entre o campeão da Chance Liga e o campeão da Copa da República Tcheca.',
    badgeEmoji: '🇨🇿',
    primaryColor: '#11457E',
    secondaryColor: '#D7141A',
    isCup: true,
    category: 'europe',
    officialClubsCount: 2,
    formatSummary: 'Decisão em Jogo Único no início da temporada',
  },
  aut_ofb_cup: {
    id: 'aut_ofb_cup',
    name: 'Copa da Áustria (ÖFB-Cup)',
    shortName: 'Copa Áustria',
    description:
      'Copa da Áustria com 28 clubes: 16 clubes da 2ª divisão duelam em 2 fases preliminares por 4 vagas e se juntam aos 12 clubes da Bundesliga nas Oitavas de Final.',
    badgeEmoji: '🇦🇹',
    primaryColor: '#ED2939',
    secondaryColor: '#FFFFFF',
    isCup: true,
    category: 'europe',
    officialClubsCount: 28,
    formatSummary: '28 clubes · 16 da 2ª div. → 4 vagas → Oitavas com os 12 da Bundesliga · Final em Klagenfurt',
  },
  aut_supercup: {
    id: 'aut_supercup',
    name: 'Supercopa da Áustria',
    shortName: 'Supercopa AUT',
    description: 'Decisão no início da temporada entre o campeão da Bundesliga e o campeão da Copa da Áustria.',
    badgeEmoji: '🇦🇹',
    primaryColor: '#ED2939',
    secondaryColor: '#111827',
    isCup: true,
    category: 'europe',
    officialClubsCount: 2,
    formatSummary: 'Decisão em Jogo Único no início da temporada',
  },
  pol_puchar_polski: {
    id: 'pol_puchar_polski',
    name: 'Copa da Polônia (Puchar Polski)',
    shortName: 'Copa Polônia',
    description:
      'A Copa da Polônia com 32 clubes em mata-mata de ida e volta e final única no Estádio Nacional de Varsóvia.',
    badgeEmoji: '🇵🇱',
    primaryColor: '#DC143C',
    secondaryColor: '#FFFFFF',
    isCup: true,
    category: 'europe',
    officialClubsCount: 32,
    formatSummary: '32 clubes · Mata-mata eliminatório · Final única em Varsóvia',
  },
  pol_supercup: {
    id: 'pol_supercup',
    name: 'Supercopa da Polônia',
    shortName: 'Supercopa POL',
    description: 'Decisão no início da temporada entre o campeão da Ekstraklasa e o campeão da Copa da Polônia.',
    badgeEmoji: '🇵🇱',
    primaryColor: '#DC143C',
    secondaryColor: '#111827',
    isCup: true,
    category: 'europe',
    officialClubsCount: 2,
    formatSummary: 'Decisão em Jogo Único no início da temporada',
  },
  srb_kup_srbije: {
    id: 'srb_kup_srbije',
    name: 'Copa da Sérvia (Kup Srbije)',
    shortName: 'Copa Sérvia',
    description:
      'A Copa da Sérvia com 32 clubes em mata-mata de ida e volta e final única em Belgrado.',
    badgeEmoji: '🇷🇸',
    primaryColor: '#C6363C',
    secondaryColor: '#0C4076',
    isCup: true,
    category: 'europe',
    officialClubsCount: 32,
    formatSummary: '32 clubes · Mata-mata eliminatório · Final única em Belgrado',
  },
  srb_supercup: {
    id: 'srb_supercup',
    name: 'Supercopa da Sérvia',
    shortName: 'Supercopa SRB',
    description: 'Decisão no início da temporada entre o campeão da SuperLiga e o campeão da Copa da Sérvia.',
    badgeEmoji: '🇷🇸',
    primaryColor: '#C6363C',
    secondaryColor: '#111827',
    isCup: true,
    category: 'europe',
    officialClubsCount: 2,
    formatSummary: 'Decisão em Jogo Único no início da temporada',
  },
  tur_turkiye_kupasi: {
    id: 'tur_turkiye_kupasi',
    name: 'Türkiye Kupası (Copa da Turquia)',
    shortName: 'Türkiye Kupası',
    description:
      'A Copa da Turquia com 32 clubes em mata-mata de ida e volta e final única no Atatürk Olympic Stadium em Istambul.',
    badgeEmoji: '🇹🇷',
    primaryColor: '#e11d48',
    secondaryColor: '#ffffff',
    isCup: true,
    category: 'europe',
    officialClubsCount: 32,
    formatSummary: '32 clubes · Mata-mata em ida e volta · Final única no Atatürk Stadium',
  },
  tur_super_kupa: {
    id: 'tur_super_kupa',
    name: 'Turkcell Süper Kupa (Turquia)',
    shortName: 'Süper Kupa TUR',
    description: 'Supercopa da Turquia entre Galatasaray e rivais em jogo único.',
    badgeEmoji: '🌙',
    primaryColor: '#be123c',
    secondaryColor: '#f59e0b',
    isCup: true,
    category: 'europe',
    officialClubsCount: 2,
    formatSummary: 'Decisão em Jogo Único em Istambul',
  },
  gre_kypello_elladas: {
    id: 'gre_kypello_elladas',
    name: 'Kypello Elladas (Copa da Grécia)',
    shortName: 'Copa da Grécia',
    description:
      'A Copa da Grécia com 16 clubes (14 da Super League + AEL Larissa e Athens Kallithea) em mata-mata com jogos de ida e volta em todas as fases, inclusive na Grande Final.',
    badgeEmoji: '🇬🇷',
    primaryColor: '#0284c7',
    secondaryColor: '#ffffff',
    isCup: true,
    category: 'europe',
    officialClubsCount: 16,
    formatSummary: '16 clubes · Mata-mata em ida e volta · Final em dois jogos',
  },
  nor_nm_cup: {
    id: 'nor_nm_cup',
    name: 'NM Cupen (Copa da Noruega)',
    shortName: 'Copa da Noruega',
    description:
      'Norgesmesterskapet: 32 clubes (16 da Eliteserien + 16 da OBOS-ligaen) em mata-mata com jogos de ida e volta em todas as fases, inclusive na Grande Final. Times da 1ª Divisão não se enfrentam na 1ª Fase.',
    badgeEmoji: '🇳🇴',
    primaryColor: '#dc2626',
    secondaryColor: '#1e3a8a',
    isCup: true,
    category: 'europe',
    officialClubsCount: 32,
    formatSummary: '32 clubes · Mata-mata em ida e volta · Final em dois jogos',
  },
  den_dbu_pokalen: {
    id: 'den_dbu_pokalen',
    name: 'DBU Pokalen (Copa da Dinamarca)',
    shortName: 'Copa Dinamarca',
    description:
      '24 clubes (12 da Superliga + 12 da 1. Division) divididos em 4 grupos de 6 (3 da 1ª e 3 da 2ª por grupo) em 5 rodadas. Os 4 melhores de cada grupo avançam ao mata-mata em jogos de ida e volta até a Grande Final (também em 2 jogos).',
    badgeEmoji: '🇩🇰',
    primaryColor: '#b91c1c',
    secondaryColor: '#ffffff',
    isCup: true,
    category: 'europe',
    officialClubsCount: 24,
    formatSummary: '24 clubes · 4 Grupos de 6 (Top 4) · Mata-mata e Final em Ida e Volta',
  },
  sui_schweizer_cup: {
    id: 'sui_schweizer_cup',
    name: 'Schweizer Cup (Copa da Suíça)',
    shortName: 'Copa da Suíça',
    description:
      '16 clubes divididos em 4 grupos de 4 em turno e returno (6 rodadas). Os 2 melhores de cada grupo avançam às Quartas de Final, com todo o mata-mata disputado em jogos de ida e volta.',
    badgeEmoji: '🇨🇭',
    primaryColor: '#e11d48',
    secondaryColor: '#ffffff',
    isCup: true,
    category: 'europe',
    officialClubsCount: 16,
    formatSummary: '16 clubes · 4 Grupos de 4 (Turno e Returno · Top 2) · Mata-mata Ida e Volta',
  },
  swe_svenska_cupen: {
    id: 'swe_svenska_cupen',
    name: 'Svenska Cupen (Copa da Suécia)',
    shortName: 'Copa da Suécia',
    description:
      '32 clubes (16 da Allsvenskan e 16 da Superettan) em mata-mata com jogos de ida e volta em todas as fases, incluindo a Grande Final. Na 1ª Fase os clubes da 1ª Divisão não se enfrentam.',
    badgeEmoji: '🇸🇪',
    primaryColor: '#eab308',
    secondaryColor: '#0284c7',
    isCup: true,
    category: 'europe',
    officialClubsCount: 32,
    formatSummary: '32 clubes · 1ª Fase (1ª Div. separada), Oitavas, Quartas, Semis e Final em Ida e Volta',
  },
  sco_scottish_cup: {
    id: 'sco_scottish_cup',
    name: 'Scottish Cup (Copa da Escócia)',
    shortName: 'Scottish Cup',
    description:
      '16 clubes divididos em 4 grupos de 4 em turno e returno (6 rodadas). Os 2 melhores de cada grupo avançam às Quartas de Final, com todo o mata-mata disputado em jogos de ida e volta.',
    badgeEmoji: '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
    primaryColor: '#1e3a8a',
    secondaryColor: '#ffffff',
    isCup: true,
    category: 'europe',
    officialClubsCount: 16,
    formatSummary: '16 clubes · 4 Grupos de 4 (Turno e Returno · Top 2) · Mata-mata Ida e Volta',
  },
  eu_sp1_cup: {
    id: 'eu_sp1_cup',
    name: 'Taça Especial Europa 1',
    shortName: 'Taça Especial 1',
    description: 'A copa eliminatória oficial dos 16 clubes da Liga Especial Europa 1.',
    badgeEmoji: '⭐',
    primaryColor: '#6366f1',
    secondaryColor: '#e0e7ff',
    isCup: true,
    category: 'europe',
    officialClubsCount: 16,
    formatSummary: '16 clubes · Oitavas, Quartas, Semis e Grande Final',
  },
  eu_sp2_cup: {
    id: 'eu_sp2_cup',
    name: 'Taça Especial Europa 2',
    shortName: 'Taça Especial 2',
    description: 'A copa eliminatória oficial dos 16 clubes da Liga Especial Europa 2.',
    badgeEmoji: '🌟',
    primaryColor: '#8b5cf6',
    secondaryColor: '#f3e8ff',
    isCup: true,
    category: 'europe',
    officialClubsCount: 16,
    formatSummary: '16 clubes · Oitavas, Quartas, Semis e Grande Final',
  },
  sa_copa_argentina: {
    id: 'sa_copa_argentina',
    name: 'Copa Argentina (AFA)',
    shortName: 'Copa Argentina',
    description:
      'A tradicional Copa Argentina com 64 clubes (30 da Primera División e 34 da Primera Nacional)! Mata-mata completo em jogos de ida e volta em todas as fases, sem confrontos diretos entre clubes da 1ª Divisão na 1ª Fase, e vaga direta para o campeão na CONMEBOL Libertadores.',
    badgeEmoji: '🇦🇷',
    primaryColor: '#38bdf8',
    secondaryColor: '#ffffff',
    isCup: true,
    category: 'south_america',
    officialClubsCount: 64,
    formatSummary: '64 clubes · Mata-mata Ida e Volta (1ª Div. separada na estreia) · Campeão vai à Libertadores',
  },
  sa_supercopa_argentina: {
    id: 'sa_supercopa_argentina',
    name: 'Supercopa Argentina (AFA)',
    shortName: 'Supercopa Argentina',
    description:
      'Duelo anual entre o campeão da Liga Profesional e o campeão da Copa Argentina no Estadio Malvinas Argentinas em Mendoza.',
    badgeEmoji: '🇦🇷',
    primaryColor: '#0284c7',
    secondaryColor: '#facc15',
    isCup: true,
    category: 'south_america',
    officialClubsCount: 2,
    formatSummary: '2 clubes · Jogo único no Estadio Malvinas Argentinas em Mendoza',
  },
  sa_copa_colombia: {
    id: 'sa_copa_colombia',
    name: 'Copa BetPlay Dimayor (Copa Colombia)',
    shortName: 'Copa Colômbia',
    description:
      'O principal torneio eliminatório da Colômbia reunindo todos os 36 clubes da pirâmide nacional (20 da Liga BetPlay + 16 do Torneo BetPlay)! Fase Preliminar, 16-avos, Oitavas, Quartas, Semifinais em ida e volta e Grande Final no Estádio Metropolitano de Barranquilla.',
    badgeEmoji: '🇨🇴',
    primaryColor: '#facc15',
    secondaryColor: '#1d4ed8',
    isCup: true,
    category: 'south_america',
    officialClubsCount: 36,
    formatSummary:
      '36 clubes (20 da 1ª + 16 da 2ª) · Preliminar → 16-avos → Oitavas → Quartas → Semis Ida/Volta → Final',
  },
  sa_superliga_colombia: {
    id: 'sa_superliga_colombia',
    name: 'Superliga BetPlay Dimayor',
    shortName: 'Superliga Colômbia',
    description:
      'A decisão oficial da Superliga Colombiana entre os maiores campeões nacionais no início da temporada.',
    badgeEmoji: '🇨🇴',
    primaryColor: '#dc2626',
    secondaryColor: '#facc15',
    isCup: true,
    category: 'south_america',
    officialClubsCount: 2,
    formatSummary: '2 clubes · Duelo único de abertura da temporada',
  },
  sa_copa_uruguay: {
    id: 'sa_copa_uruguay',
    name: 'Copa AUF Uruguay',
    shortName: 'Copa Uruguai',
    description:
      'A Copa nacional do futebol uruguaio! Todos os 30 clubes (16 da Liga AUF Uruguaya + 14 da Segunda División): 14 jogos na Fase Preliminar (2 melhores da 1ª entram nas Oitavas), Quartas, Semifinais ida e volta e Final no Estadio Centenario. Campeão leva vaga Uruguai 4 na Libertadores (somente se permanecer na 1ª divisão).',
    badgeEmoji: '🇺🇾',
    primaryColor: '#60a5fa',
    secondaryColor: '#1e3a8a',
    isCup: true,
    category: 'south_america',
    officialClubsCount: 30,
    formatSummary: '30 clubes · Preliminar (14 jogos) + Oitavas + Quartas + Semis Ida/Volta + Final no Centenario',
  },
  sa_supercopa_uruguay: {
    id: 'sa_supercopa_uruguay',
    name: 'Supercopa Uruguaya',
    shortName: 'Supercopa Uruguai',
    description:
      'Supercopa de abertura da temporada uruguaia disputada em jogo único no Estadio Centenario de Montevidéu.',
    badgeEmoji: '🇺🇾',
    primaryColor: '#38bdf8',
    secondaryColor: '#ffffff',
    isCup: true,
    category: 'south_america',
    officialClubsCount: 2,
    formatSummary: '2 clubes · Jogo único no Estadio Centenario',
  },
  sa_copa_ecuador: {
    id: 'sa_copa_ecuador',
    name: 'Copa Ecuador (FEF)',
    shortName: 'Copa Equador',
    description:
      'O torneio eliminatório nacional do Equador com todos os 28 clubes (16 da Serie A + 12 da Serie B)! 4 cabeças-de-chave entram direto nas Oitavas, os demais 24 disputam a 1ª Fase em jogo único, Semifinais em ida e volta e Final no Estadio Rodrigo Paz Delgado em Quito.',
    badgeEmoji: '🇪🇨',
    primaryColor: '#fbbf24',
    secondaryColor: '#1e40af',
    isCup: true,
    category: 'south_america',
    officialClubsCount: 28,
    formatSummary: '28 clubes (Serie A + Serie B) · 29 jogos · 4 cabeças-de-chave nas Oitavas',
  },
  sa_supercopa_ecuador: {
    id: 'sa_supercopa_ecuador',
    name: 'Supercopa de Ecuador',
    shortName: 'Supercopa Equador',
    description:
      'Duelo em jogo único entre os campeões do Equador no Estadio Monumental Banco Pichincha em Guayaquil.',
    badgeEmoji: '🇪🇨',
    primaryColor: '#eab308',
    secondaryColor: '#dc2626',
    isCup: true,
    category: 'south_america',
    officialClubsCount: 2,
    formatSummary: '2 clubes · Jogo único em Guayaquil',
  },
  sa_copa_chile: {
    id: 'sa_copa_chile',
    name: 'Copa Chile Coca-Cola Sin Azúcar',
    shortName: 'Copa Chile',
    description:
      'A tradicionalíssima Copa Chile ampliada para 32 clubes (16 da Liga de Primera + 16 da Primera B)! Começa nos 16-avos de Final em jogo único (mando da 2ª divisão), Oitavas e Quartas em jogo único, Semifinais em ida e volta e Grande Final no histórico Estadio Nacional em Santiago.',
    badgeEmoji: '🇨🇱',
    primaryColor: '#ef4444',
    secondaryColor: '#1d4ed8',
    isCup: true,
    category: 'south_america',
    officialClubsCount: 32,
    formatSummary: '32 clubes (16 da 1ª + 16 da 2ª) · 16-avos a Quartas único · Semis Ida/Volta · Final no Estadio Nacional',
  },
  sa_supercopa_chile: {
    id: 'sa_supercopa_chile',
    name: 'Supercopa de Chile',
    shortName: 'Supercopa Chile',
    description:
      'Decisão de supercopa em jogo único de abertura da temporada chilena no Estadio Sausalito.',
    badgeEmoji: '🇨🇱',
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    isCup: true,
    category: 'south_america',
    officialClubsCount: 2,
    formatSummary: '2 clubes · Jogo único no Estadio Sausalito',
  },
  sa_copa_paraguay: {
    id: 'sa_copa_paraguay',
    name: 'Copa Paraguay (APF)',
    shortName: 'Copa Paraguai',
    description:
      'A Copa nacional do Paraguai reunindo todos os 28 clubes da 1ª e 2ª divisão (12 da Copa de Primera + 16 da División Intermedia). Top 4 seeds entram nas Oitavas; Grande Final no Defensores del Chaco.',
    badgeEmoji: '🇵🇾',
    primaryColor: '#f87171',
    secondaryColor: '#1e40af',
    isCup: true,
    category: 'south_america',
    officialClubsCount: 28,
    formatSummary: '28 clubes (1ª + 2ª) · 1ª Fase + Oitavas + Quartas + Semis · Final no Defensores del Chaco',
  },
  sa_supercopa_paraguay: {
    id: 'sa_supercopa_paraguay',
    name: 'Supercopa Paraguay',
    shortName: 'Supercopa Paraguai',
    description:
      'Duelo de supercopa entre os maiores vencedores do ano no Estadio Defensores del Chaco em Assunção.',
    badgeEmoji: '🇵🇾',
    primaryColor: '#ef4444',
    secondaryColor: '#ffffff',
    isCup: true,
    category: 'south_america',
    officialClubsCount: 2,
    formatSummary: '2 clubes · Jogo único no Defensores del Chaco',
  },
  sa_copa_peru: {
    id: 'sa_copa_peru',
    name: 'Copa Peru (Liga 1 + Liga 2)',
    shortName: 'Copa Peru',
    description:
      'A Copa nacional do Peru reunindo todos os 36 clubes (18 da Liga 1 + 18 da Liga 2)! Fase Preliminar, 16-avos, Oitavas, Quartas, Semifinais em ida e volta e Grande Final no Estadio Nacional de Lima.',
    badgeEmoji: '🇵🇪',
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    isCup: true,
    category: 'south_america',
    officialClubsCount: 36,
    formatSummary: '36 clubes (Liga 1 + Liga 2) · Preliminar + 16-avos + Mata-mata · Final no Estadio Nacional de Lima',
  },
  sa_supercopa_peru: {
    id: 'sa_supercopa_peru',
    name: 'Supercopa Peruana',
    shortName: 'Supercopa Peru',
    description:
      'Duelo oficial de supercopa entre o campeão da Liga 1 e o campeão da Copa Bicentenario em Lima.',
    badgeEmoji: '🇵🇪',
    primaryColor: '#b91c1c',
    secondaryColor: '#ffffff',
    isCup: true,
    category: 'south_america',
    officialClubsCount: 2,
    formatSummary: '2 clubes · Jogo único no Estadio Nacional de Lima',
  },
  sa_copa_bolivia: {
    id: 'sa_copa_bolivia',
    name: 'Copa de la División Profesional (Copa Bolívia)',
    shortName: 'Copa Bolívia',
    description:
      'A Copa nacional da Bolívia! 32 clubes (16 da 1ª Divisão + 16 da 2ª Divisão) começando nos 16-avos de Final, Semifinais em ida e volta e Grande Final na altitude do Estadio Hernando Siles em La Paz.',
    badgeEmoji: '🇧🇴',
    primaryColor: '#16a34a',
    secondaryColor: '#eab308',
    isCup: true,
    category: 'south_america',
    officialClubsCount: 32,
    formatSummary: '32 clubes (1ª e 2ª Div.) · 16-avos a Quartas únicos · Semifinais Ida/Volta · Final em La Paz',
  },
  sa_supercopa_bolivia: {
    id: 'sa_supercopa_bolivia',
    name: 'Supercopa de Bolivia',
    shortName: 'Supercopa Bolívia',
    description:
      'Supercopa de futebol da Bolívia em jogo único no Estadio Félix Capriles em Cochabamba.',
    badgeEmoji: '🇧🇴',
    primaryColor: '#15803d',
    secondaryColor: '#dc2626',
    isCup: true,
    category: 'south_america',
    officialClubsCount: 2,
    formatSummary: '2 clubes · Jogo único em Cochabamba',
  },
  sa_copa_venezuela: {
    id: 'sa_copa_venezuela',
    name: 'Copa Venezuela (FVF)',
    shortName: 'Copa Venezuela',
    description:
      'O torneio eliminatório da Venezuela reunindo todos os 31 clubes (14 da Liga FUTVE + 17 da Liga FUTVE 2)! 1 cabeça de chave entra direto nas Oitavas, 30 clubes disputam a Fase Preliminar, Oitavas, Quartas, Semifinais ida e volta e Final no Estádio Olímpico da UCV.',
    badgeEmoji: '🇻🇪',
    primaryColor: '#78350f',
    secondaryColor: '#facc15',
    isCup: true,
    category: 'south_america',
    officialClubsCount: 31,
    formatSummary: '31 clubes (1ª + 2ª) · Preliminar, Oitavas, Quartas, Semi ida/volta e Final na UCV',
  },
  sa_supercopa_venezuela: {
    id: 'sa_supercopa_venezuela',
    name: 'Supercopa de Venezuela',
    shortName: 'Supercopa Venezuela',
    description:
      'Decisão de supercopa em jogo único de abertura da temporada no Polideportivo de Pueblo Nuevo em San Cristóbal.',
    badgeEmoji: '🇻🇪',
    primaryColor: '#831843',
    secondaryColor: '#facc15',
    isCup: true,
    category: 'south_america',
    officialClubsCount: 2,
    formatSummary: '2 clubes · Jogo único no Polideportivo de Pueblo Nuevo',
  },
  copa_internacional: {
    id: 'copa_internacional',
    name: 'Champions Internacional FIFA',
    shortName: 'Champions Internacional',
    description:
      'Grande torneio internacional reunindo os 32 melhores clubes classificados da América do Norte (EUA e México), Ásia & Rússia (Arábia Saudita, Japão e Rússia) e África (Egito e Marrocos). São 8 grupos (A–H) seguidos de Oitavas, Quartas, Semifinal e Final Única valendo vaga no Mundial de Clubes!',
    badgeEmoji: '🌐',
    primaryColor: '#10b981',
    secondaryColor: '#059669',
    isCup: true,
    category: 'world_continental',
    officialClubsCount: 32,
    formatSummary: '32 clubes (Am. Norte, Ásia/Rússia e África) · 8 grupos + Mata-Mata + Vaga no Mundial',
  },
  concacaf_champions: {
    id: 'concacaf_champions',
    name: 'Copa dos Campeões da CONCACAF',
    shortName: 'Concacaf Champions Cup',
    description:
      'O principal torneio de clubes da América do Norte, América Central e Caribe, disputado anualmente entre Fevereiro e Maio em mata-mata puro com 27 clubes (18 da América do Norte: México, EUA e Canadá; 6 da América Central; 3 do Caribe). 5 campeões entram direto nas Oitavas e 22 disputam a Primeira Rodada com critério de gol fora de casa até as Semifinais e Grande Final Única valendo vaga no Mundial da FIFA!',
    badgeEmoji: '🏆',
    primaryColor: '#d97706',
    secondaryColor: '#0f172a',
    isCup: true,
    category: 'world_continental',
    officialClubsCount: 27,
    formatSummary: '27 clubes (Fev–Mai) · Mata-Mata em 5 fases · Gol Fora até Semi · Final Única + Vaga Mundial FIFA',
  },
  afc_champions: {
    id: 'afc_champions',
    name: 'Liga dos Campeões da Ásia',
    shortName: 'AFC Champions League Elite',
    description:
      'O principal torneio de clubes da Ásia com 32 clubes divididos em Conferência Oeste (16) e Conferência Leste (16) distribuídos entre as 14 ligas asiáticas (Arábia Saudita, EAU, Catar, Irã, Uzbequistão, Iraque, Bahrein; Japão, Rússia, Coreia do Sul, China, Austrália, Tailândia e Índia). Na Fase de Liga, cada clube disputa 8 jogos (4 em casa e 4 fora). Os 8 melhores de cada lado avançam ao mata-mata em jogos de ida e volta até a Final.',
    badgeEmoji: '🌏',
    primaryColor: '#059669',
    secondaryColor: '#0f172a',
    isCup: true,
    category: 'world_continental',
    officialClubsCount: 32,
    formatSummary: '32 clubes (Set–Mai) · Oeste (16) + Leste (16) · 8 rodadas · Top 8 avançam · Mata-mata Ida e Volta',
  },
  afc_champions_2: {
    id: 'afc_champions_2',
    name: 'Liga dos Campeões Dois da Ásia',
    shortName: 'AFC Champions League Two',
    description:
      'A segunda competição continental de clubes da Ásia com 32 clubes divididos em Conferência Oeste (16) e Conferência Leste (16) das 14 ligas asiáticas. Mesmo regulamento da Elite: 8 rodadas na Fase de Liga (4 em casa e 4 fora), os 8 melhores de cada conferência avançam ao mata-mata em jogos de ida e volta até a Final.',
    badgeEmoji: '🏆',
    primaryColor: '#0d9488',
    secondaryColor: '#0f172a',
    isCup: true,
    category: 'world_continental',
    officialClubsCount: 32,
    formatSummary: '32 clubes (Set–Mai) · Oeste (16) + Leste (16) · 8 rodadas · Top 8 avançam · Mata-mata Ida e Volta',
  },
  caf_champions: {
    id: 'caf_champions',
    name: 'Liga dos Campeões da África',
    shortName: 'CAF Champions League',
    description:
      'O principal torneio de clubes do continente africano reunindo 32 clubes (campeão e vice de cada uma das 16 ligas nacionais africanas). São 8 grupos de 4 times (sem clubes do mesmo país no mesmo grupo) em turno e returno, seguidos por Oitavas, Quartas, Semifinal e Grande Final em jogos de ida e volta.',
    badgeEmoji: '🌍',
    primaryColor: '#16a34a',
    secondaryColor: '#052e16',
    isCup: true,
    category: 'world_continental',
    officialClubsCount: 32,
    formatSummary: '32 clubes (16 países × 2) · Set–Mai · 8 grupos A–H (sem compatriotas) · Mata-mata Ida e Volta incl. Final',
  },
  caf_confederation: {
    id: 'caf_confederation',
    name: 'Copa das Confederações da África',
    shortName: 'CAF Confederation Cup',
    description:
      'A segunda principal competição continental de clubes da África com 32 clubes (campeão da Copa Nacional + 3º lugar da Liga Nacional de cada um dos 16 países africanos, sem repetição da Champions). São 8 grupos de 4 times (sem clubes do mesmo país no mesmo grupo) em turno e returno, seguidos por mata-mata em ida e volta até a Grande Final.',
    badgeEmoji: '🏆',
    primaryColor: '#ca8a04',
    secondaryColor: '#1e293b',
    isCup: true,
    category: 'world_continental',
    officialClubsCount: 32,
    formatSummary: '32 clubes (16 países × 2) · Set–Mai · 8 grupos A–H (sem compatriotas) · Mata-mata Ida e Volta incl. Final',
  },
  ofc_champions: {
    id: 'ofc_champions',
    name: 'Liga dos Campeões da Oceania',
    shortName: 'OFC Champions League',
    description:
      'O principal torneio de clubes da Oceania com 16 clubes divididos em 4 grupos de 4 (turno e returno). Os 2 melhores de cada grupo avançam ao mata-mata, disputado em jogos de ida e volta em todas as fases (Quartas, Semifinal e Final). O campeão garante vaga direta no Super Mundial de Clubes!',
    badgeEmoji: '🌊',
    primaryColor: '#0284c7',
    secondaryColor: '#0f172a',
    isCup: true,
    category: 'world_continental',
    officialClubsCount: 16,
    formatSummary: '16 clubes · 4 grupos de 4 (turno e returno) · Top 2 avançam · Mata-mata Ida e Volta + Vaga Direta no Super Mundial',
  },
  leagues_cup: {
    id: 'leagues_cup',
    name: 'Leagues Cup',
    shortName: 'Leagues Cup',
    description:
      'Torneio oficial da América do Norte reunindo 36 clubes (18 da MLS e 18 da Liga MX) entre agosto e setembro. Na Fase 1, cada clube disputa 3 jogos exclusivamente contra adversários da liga rival, com tabelas separadas (MLS e Liga MX) e sistema sem empates (vitória: 3 pts · empate c/ pênaltis ganhos: 2 pts · empate c/ pênaltis perdidos: 1 pt). Os 4 melhores de cada liga avançam ao mata-mata em jogo único. Os 3 primeiros garantem vaga na CONCACAF Champions Cup (campeão entra direto nas oitavas).',
    badgeEmoji: '🏆',
    primaryColor: '#1d4ed8',
    secondaryColor: '#0f172a',
    isCup: true,
    category: 'world_continental',
    officialClubsCount: 36,
    formatSummary: '36 clubes (18 MLS + 18 Liga MX) · Fase 1 (3 jogos MLS×MX, sem empates 3/2/1/0) · Top 4 avançam · Mata-mata Único · Top 3 na CONCACAF',
  },
  usa_mls: {
    id: 'usa_mls',
    name: WORLD_LEAGUES_META.usa_mls.name,
    shortName: WORLD_LEAGUES_META.usa_mls.shortName,
    description:
      'Conferências Leste e Oeste com 30 clubes (15 em cada) em 34 rodadas de temporada regular (Supporters\' Shield), sem rebaixamento, seguidas pelos Audi MLS Cup Playoffs (Wild Card, Melhor de 3 e Finais até a MLS Cup). Campeão disputa vaga da CONCACAF no Mundial de Clubes!',
    badgeEmoji: WORLD_LEAGUES_META.usa_mls.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.usa_mls.primaryColor,
    secondaryColor: '#1e3a8a',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.usa_mls.clubsCount,
    formatSummary:
      '30 clubes (15 Leste + 15 Oeste) · 34 rodadas + Playoffs MLS Cup (Sem Rebaixamento)',
  },
  mex_ligamx: {
    id: 'mex_ligamx',
    name: WORLD_LEAGUES_META.mex_ligamx.name,
    shortName: WORLD_LEAGUES_META.mex_ligamx.shortName,
    description:
      'A tradicional elite mexicana com 18 clubes em 34 rodadas. O campeão disputa a vaga da CONCACAF no Mundial de Clubes FIFA!',
    badgeEmoji: WORLD_LEAGUES_META.mex_ligamx.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.mex_ligamx.primaryColor,
    secondaryColor: '#14532d',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.mex_ligamx.clubsCount,
    formatSummary: '18 clubes · 34 rodadas · Vaga no Mundial de Clubes / Z-2 Rebaixamento',
  },
  can_cpl: {
    id: 'can_cpl',
    name: WORLD_LEAGUES_META.can_cpl.name,
    shortName: WORLD_LEAGUES_META.can_cpl.shortName,
    description:
      'A primeira divisão profissional do Canadá com 8 clubes em 28 rodadas (4 turnos: 2 em casa e 2 fora contra cada adversário), sem rebaixamento, valendo 2 vagas na Champions Internacional FIFA e disputa da CONCACAF pelo Mundial de Clubes!',
    badgeEmoji: WORLD_LEAGUES_META.can_cpl.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.can_cpl.primaryColor,
    secondaryColor: '#991B1B',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.can_cpl.clubsCount,
    formatSummary: '8 clubes · 28 rodadas (4 turnos) · Vaga Mundial / Sem Rebaixamento',
  },
  crc_primera: {
    id: 'crc_primera',
    name: WORLD_LEAGUES_META.crc_primera.name,
    shortName: WORLD_LEAGUES_META.crc_primera.shortName,
    description:
      'A primeira divisão da Costa Rica com 10 clubes em 18 rodadas (turno e returno), reunindo Deportivo Saprissa, Alajuelense, Herediano, Cartaginés e rivais.',
    badgeEmoji: WORLD_LEAGUES_META.crc_primera.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.crc_primera.primaryColor,
    secondaryColor: '#1E3A8A',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/20.png',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.crc_primera.clubsCount,
    formatSummary: '10 clubes · 18 rodadas · Vaga CONCACAF Champions',
  },
  jam_premier: {
    id: 'jam_premier',
    name: WORLD_LEAGUES_META.jam_premier.name,
    shortName: WORLD_LEAGUES_META.jam_premier.shortName,
    description:
      'A primeira divisão da Jamaica com 14 clubes em 26 rodadas (turno e returno), reunindo Arnett Gardens, Cavalier, Portmore United, Mount Pleasant e rivais.',
    badgeEmoji: WORLD_LEAGUES_META.jam_premier.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.jam_premier.primaryColor,
    secondaryColor: '#FACC15',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/232.png',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.jam_premier.clubsCount,
    formatSummary: '14 clubes · 26 rodadas (turno e returno)',
  },
  hon_liga: {
    id: 'hon_liga',
    name: WORLD_LEAGUES_META.hon_liga.name,
    shortName: WORLD_LEAGUES_META.hon_liga.shortName,
    description:
      'A primeira divisão de Honduras com 12 clubes em 22 rodadas (turno e returno), reunindo Olimpia, Motagua, Marathón, Real España, Olancho e rivais.',
    badgeEmoji: WORLD_LEAGUES_META.hon_liga.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.hon_liga.primaryColor,
    secondaryColor: '#FFFFFF',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/122.png',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.hon_liga.clubsCount,
    formatSummary: '12 clubes · 22 rodadas (turno e returno)',
  },
  pan_lpf: {
    id: 'pan_lpf',
    name: WORLD_LEAGUES_META.pan_lpf.name,
    shortName: WORLD_LEAGUES_META.pan_lpf.shortName,
    description:
      'A primeira divisão do Panamá com 12 clubes em 22 rodadas (turno e returno), reunindo Plaza Amador, Tauro, Árabe Unido, Independiente, San Francisco e rivais.',
    badgeEmoji: WORLD_LEAGUES_META.pan_lpf.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.pan_lpf.primaryColor,
    secondaryColor: '#1D4ED8',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/135_1350851659.jpg',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.pan_lpf.clubsCount,
    formatSummary: '12 clubes · 22 rodadas (turno e returno)',
  },
  slv_primera: {
    id: 'slv_primera',
    name: WORLD_LEAGUES_META.slv_primera.name,
    shortName: WORLD_LEAGUES_META.slv_primera.shortName,
    description:
      'A primeira divisão de El Salvador com 12 clubes em 22 rodadas (turno e returno), reunindo CD FAS, L.A. Firpo, Alianza FC, CD Águila, Isidro Metapán e rivais.',
    badgeEmoji: WORLD_LEAGUES_META.slv_primera.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.slv_primera.primaryColor,
    secondaryColor: '#FFFFFF',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.slv_primera.clubsCount,
    formatSummary: '12 clubes · 22 rodadas (turno e returno)',
  },
  gua_liga: {
    id: 'gua_liga',
    name: WORLD_LEAGUES_META.gua_liga.name,
    shortName: WORLD_LEAGUES_META.gua_liga.shortName,
    description:
      'A primeira divisão da Guatemala com 12 clubes em 22 rodadas (turno e returno), reunindo Comunicaciones, Municipal, Antigua GFC, Xelajú MC, Cobán Imperial e rivais.',
    badgeEmoji: WORLD_LEAGUES_META.gua_liga.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.gua_liga.primaryColor,
    secondaryColor: '#FFFFFF',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/155_1361856394.jpg',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.gua_liga.clubsCount,
    formatSummary: '12 clubes · 22 rodadas (turno e returno)',
  },
  uae_pro: {
    id: 'uae_pro',
    name: WORLD_LEAGUES_META.uae_pro.name,
    shortName: WORLD_LEAGUES_META.uae_pro.shortName,
    description:
      'A primeira divisão dos Emirados Árabes Unidos com 14 clubes em 26 rodadas (turno e returno), reunindo Al Ain, Shabab Al Ahli, Al Wasl, Sharjah, Al Jazira, Al Wahda e rivais.',
    badgeEmoji: WORLD_LEAGUES_META.uae_pro.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.uae_pro.primaryColor,
    secondaryColor: '#FFFFFF',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/143.png',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.uae_pro.clubsCount,
    formatSummary: '14 clubes · 26 rodadas (turno e returno)',
  },
  qat_stars: {
    id: 'qat_stars',
    name: WORLD_LEAGUES_META.qat_stars.name,
    shortName: WORLD_LEAGUES_META.qat_stars.shortName,
    description:
      'A primeira divisão do Catar (Qatar Stars League) com 12 clubes em 22 rodadas (turno e returno), reunindo Al-Sadd, Al-Duhail, Al-Rayyan, Al-Gharafa, Al-Arabi e rivais.',
    badgeEmoji: WORLD_LEAGUES_META.qat_stars.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.qat_stars.primaryColor,
    secondaryColor: '#FFFFFF',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/136.jpg',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.qat_stars.clubsCount,
    formatSummary: '12 clubes · 22 rodadas (turno e returno)',
  },
  irn_pro: {
    id: 'irn_pro',
    name: WORLD_LEAGUES_META.irn_pro.name,
    shortName: WORLD_LEAGUES_META.irn_pro.shortName,
    description:
      'A primeira divisão do Irã (Iran Pro League) com 18 clubes em 34 rodadas (turno e returno), reunindo Persepolis, Esteghlal, Sepahan, Tractor, Foolad e rivais.',
    badgeEmoji: WORLD_LEAGUES_META.irn_pro.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.irn_pro.primaryColor,
    secondaryColor: '#FFFFFF',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/105.jpg',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.irn_pro.clubsCount,
    formatSummary: '18 clubes · 34 rodadas (turno e returno)',
  },
  uzb_super: {
    id: 'uzb_super',
    name: WORLD_LEAGUES_META.uzb_super.name,
    shortName: WORLD_LEAGUES_META.uzb_super.shortName,
    description:
      'A primeira divisão do Uzbequistão (Uzbekistan Super League) com 16 clubes em 30 rodadas (turno e returno), reunindo Pakhtakor, Nasaf Qarshi, Navbahor, AGMK, Bunyodkor e rivais.',
    badgeEmoji: WORLD_LEAGUES_META.uzb_super.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.uzb_super.primaryColor,
    secondaryColor: '#FFFFFF',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/142.png',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.uzb_super.clubsCount,
    formatSummary: '16 clubes · 30 rodadas (turno e returno)',
  },
  tha_league1: {
    id: 'tha_league1',
    name: WORLD_LEAGUES_META.tha_league1.name,
    shortName: WORLD_LEAGUES_META.tha_league1.shortName,
    description:
      'A primeira divisão da Tailândia (Thai League 1) com 16 clubes em 30 rodadas (turno e returno), reunindo Buriram United, BG Pathum, Bangkok United, Port FC, Ratchaburi e rivais.',
    badgeEmoji: WORLD_LEAGUES_META.tha_league1.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.tha_league1.primaryColor,
    secondaryColor: '#FFFFFF',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/141.png',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.tha_league1.clubsCount,
    formatSummary: '16 clubes · 30 rodadas (turno e returno)',
  },
  irq_stars: {
    id: 'irq_stars',
    name: WORLD_LEAGUES_META.irq_stars.name,
    shortName: WORLD_LEAGUES_META.irq_stars.shortName,
    description:
      'A primeira divisão do Iraque (Iraq Stars League) com 20 clubes em 38 rodadas (turno e returno), reunindo Al-Shorta, Al-Quwa Al-Jawiya, Al-Zawraa, Al-Talaba, Erbil e rivais.',
    badgeEmoji: WORLD_LEAGUES_META.irq_stars.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.irq_stars.primaryColor,
    secondaryColor: '#FFFFFF',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/126.png',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.irq_stars.clubsCount,
    formatSummary: '20 clubes · 38 rodadas (turno e returno)',
  },
  ind_isl: {
    id: 'ind_isl',
    name: WORLD_LEAGUES_META.ind_isl.name,
    shortName: WORLD_LEAGUES_META.ind_isl.shortName,
    description:
      'A primeira divisão da Índia (Indian Super League) com 13 clubes em 24 jogos por time (turno e returno), reunindo Mohun Bagan, East Bengal, Mumbai City, FC Goa, Bengaluru e rivais.',
    badgeEmoji: WORLD_LEAGUES_META.ind_isl.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.ind_isl.primaryColor,
    secondaryColor: '#FFFFFF',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/345.png',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.ind_isl.clubsCount,
    formatSummary: '13 clubes · 24 jogos por time (turno e returno)',
  },
  bhr_premier: {
    id: 'bhr_premier',
    name: WORLD_LEAGUES_META.bhr_premier.name,
    shortName: WORLD_LEAGUES_META.bhr_premier.shortName,
    description:
      'A primeira divisão do Bahrein (Bahrain Premier League) com 12 clubes em 22 rodadas (turno e returno), reunindo Al-Muharraq, Al-Riffa, Al-Khaldiya, Manama Club e rivais.',
    badgeEmoji: WORLD_LEAGUES_META.bhr_premier.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.bhr_premier.primaryColor,
    secondaryColor: '#FFFFFF',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.bhr_premier.clubsCount,
    formatSummary: '12 clubes · 22 rodadas (turno e returno)',
  },
  concacaf_especial: {
    id: 'concacaf_especial',
    name: WORLD_LEAGUES_META.concacaf_especial.name,
    shortName: WORLD_LEAGUES_META.concacaf_especial.shortName,
    description:
      'Liga especial da CONCACAF reunindo 12 clubes tradicionais de 6 países (Nicarágua, Haiti, Belize, República Dominicana, Trinidad e Tobago e Suriname) em 22 rodadas de turno e returno.',
    badgeEmoji: WORLD_LEAGUES_META.concacaf_especial.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.concacaf_especial.primaryColor,
    secondaryColor: '#FACC15',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.concacaf_especial.clubsCount,
    formatSummary: '12 clubes (6 países) · 22 rodadas (turno e returno)',
  },
  sau_pro: {
    id: 'sau_pro',
    name: WORLD_LEAGUES_META.sau_pro.name,
    shortName: WORLD_LEAGUES_META.sau_pro.shortName,
    description:
      'A milionária liga saudita de 2026 repleta de astros mundiais em 18 clubes e 34 rodadas. O campeão disputa a vaga asiática no Mundial de Clubes FIFA!',
    badgeEmoji: WORLD_LEAGUES_META.sau_pro.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.sau_pro.primaryColor,
    secondaryColor: '#065f46',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.sau_pro.clubsCount,
    formatSummary: '18 clubes · 34 rodadas · Vaga no Mundial de Clubes / Z-3 Rebaixamento',
  },
  jpn_j1: {
    id: 'jpn_j1',
    name: WORLD_LEAGUES_META.jpn_j1.name,
    shortName: WORLD_LEAGUES_META.jpn_j1.shortName,
    description:
      'A organizada e técnica primeira divisão do Japão com 20 clubes em 38 rodadas. O campeão briga por vaga no Mundial de Clubes FIFA.',
    badgeEmoji: WORLD_LEAGUES_META.jpn_j1.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.jpn_j1.primaryColor,
    secondaryColor: '#9f1239',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.jpn_j1.clubsCount,
    formatSummary: '20 clubes · 38 rodadas · Disputa Mundial / Z-3 Rebaixamento',
  },
  kor_k1: {
    id: 'kor_k1',
    name: WORLD_LEAGUES_META.kor_k1.name,
    shortName: WORLD_LEAGUES_META.kor_k1.shortName,
    description:
      'A tradicional elite do futebol sul-coreano com 12 clubes em turno e returno (22 rodadas), disputando o título nacional e vaga asiática.',
    badgeEmoji: WORLD_LEAGUES_META.kor_k1.flagEmoji,
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/58.png',
    primaryColor: WORLD_LEAGUES_META.kor_k1.primaryColor,
    secondaryColor: '#0f172a',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.kor_k1.clubsCount,
    formatSummary: '12 clubes · 22 rodadas (turno e returno) · Disputa AFC / Z-2 Rebaixamento',
  },
  chn_csl: {
    id: 'chn_csl',
    name: WORLD_LEAGUES_META.chn_csl.name,
    shortName: WORLD_LEAGUES_META.chn_csl.shortName,
    description:
      'A principal divisão do futebol chinês com 16 clubes em turno e returno (30 rodadas), disputando o título nacional e vaga asiática.',
    badgeEmoji: WORLD_LEAGUES_META.chn_csl.flagEmoji,
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/18.png',
    primaryColor: WORLD_LEAGUES_META.chn_csl.primaryColor,
    secondaryColor: '#991b1b',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.chn_csl.clubsCount,
    formatSummary: '16 clubes · 30 rodadas (turno e returno) · Disputa AFC / Z-2 Rebaixamento',
  },
  aus_aleague: {
    id: 'aus_aleague',
    name: WORLD_LEAGUES_META.aus_aleague.name,
    shortName: WORLD_LEAGUES_META.aus_aleague.shortName,
    description:
      'A elite do futebol australiano e neozelandês com 12 clubes em turno e returno (22 rodadas), disputando o título nacional e vaga asiática.',
    badgeEmoji: WORLD_LEAGUES_META.aus_aleague.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.aus_aleague.primaryColor,
    secondaryColor: '#0369a1',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.aus_aleague.clubsCount,
    formatSummary: '12 clubes · 22 rodadas (turno e returno) · Disputa AFC',
  },
  rus_premier: {
    id: 'rus_premier',
    name: WORLD_LEAGUES_META.rus_premier.name,
    shortName: WORLD_LEAGUES_META.rus_premier.shortName,
    description:
      'A elite do futebol russo com 16 clubes tradicionais em 30 rodadas disputando o título nacional e acesso ao Mundial de Clubes.',
    badgeEmoji: WORLD_LEAGUES_META.rus_premier.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.rus_premier.primaryColor,
    secondaryColor: '#1d4ed8',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.rus_premier.clubsCount,
    formatSummary: '16 clubes · 30 rodadas · Disputa Mundial / Z-2 Rebaixamento',
  },
  egy_premier: {
    id: 'egy_premier',
    name: WORLD_LEAGUES_META.egy_premier.name,
    shortName: WORLD_LEAGUES_META.egy_premier.shortName,
    description:
      'A apaixonante liga do Egito com 20 clubes em 38 rodadas. O campeão disputa a vaga africana na Copa Intercontinental FIFA / Mundial de Clubes!',
    badgeEmoji: WORLD_LEAGUES_META.egy_premier.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.egy_premier.primaryColor,
    secondaryColor: '#991b1b',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/104.png',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.egy_premier.clubsCount,
    formatSummary: '20 clubes · 38 rodadas · Vaga no Mundial de Clubes / Z-3 Rebaixamento',
  },
  mar_botola: {
    id: 'mar_botola',
    name: WORLD_LEAGUES_META.mar_botola.name,
    shortName: WORLD_LEAGUES_META.mar_botola.shortName,
    description:
      'A vibrante Botola Pro do Marrocos com 16 clubes em 30 rodadas disputando o título nacional e a vaga africana no Mundial de Clubes!',
    badgeEmoji: WORLD_LEAGUES_META.mar_botola.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.mar_botola.primaryColor,
    secondaryColor: '#065f46',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/132.jpg',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.mar_botola.clubsCount,
    formatSummary: '16 clubes · 30 rodadas · Vaga no Mundial de Clubes / Z-2 Rebaixamento',
  },
  alg_ligue1: {
    id: 'alg_ligue1',
    name: WORLD_LEAGUES_META.alg_ligue1.name,
    shortName: WORLD_LEAGUES_META.alg_ligue1.shortName,
    description:
      'A tradicional Ligue Professionnelle 1 da Argélia com 16 clubes em 30 rodadas disputando o título nacional e a vaga africana no Mundial de Clubes!',
    badgeEmoji: WORLD_LEAGUES_META.alg_ligue1.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.alg_ligue1.primaryColor,
    secondaryColor: '#065f46',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/152.jpg',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.alg_ligue1.clubsCount,
    formatSummary: '16 clubes · 30 rodadas · Vaga no Mundial de Clubes / Z-2 Rebaixamento',
  },
  rsa_psl: {
    id: 'rsa_psl',
    name: WORLD_LEAGUES_META.rsa_psl.name,
    shortName: WORLD_LEAGUES_META.rsa_psl.shortName,
    description:
      'A vibrante Premier Soccer League da África do Sul com 16 clubes em 30 rodadas disputando o título nacional e a vaga africana no Mundial de Clubes!',
    badgeEmoji: WORLD_LEAGUES_META.rsa_psl.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.rsa_psl.primaryColor,
    secondaryColor: '#065f46',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/88.png',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.rsa_psl.clubsCount,
    formatSummary: '16 clubes · 30 rodadas · Vaga no Mundial de Clubes / Z-2 Rebaixamento',
  },
  tun_ligue1: {
    id: 'tun_ligue1',
    name: WORLD_LEAGUES_META.tun_ligue1.name,
    shortName: WORLD_LEAGUES_META.tun_ligue1.shortName,
    description:
      'A tradicional Ligue Professionnelle 1 da Tunísia com 16 clubes em 30 rodadas disputando o título nacional e a vaga africana no Mundial de Clubes!',
    badgeEmoji: WORLD_LEAGUES_META.tun_ligue1.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.tun_ligue1.primaryColor,
    secondaryColor: '#991B1B',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/145.png',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.tun_ligue1.clubsCount,
    formatSummary: '16 clubes · 30 rodadas · Vaga no Mundial de Clubes / Z-2 Rebaixamento',
  },
  tan_premier: {
    id: 'tan_premier',
    name: WORLD_LEAGUES_META.tan_premier.name,
    shortName: WORLD_LEAGUES_META.tan_premier.shortName,
    description:
      'A vibrante Tanzanian Premier League com 16 clubes em 30 rodadas disputando o título nacional e a vaga africana no Mundial de Clubes!',
    badgeEmoji: WORLD_LEAGUES_META.tan_premier.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.tan_premier.primaryColor,
    secondaryColor: '#0284C7',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/222.png',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.tan_premier.clubsCount,
    formatSummary: '16 clubes · 30 rodadas · Vaga no Mundial de Clubes / Z-2 Rebaixamento',
  },
  cod_linafoot: {
    id: 'cod_linafoot',
    name: WORLD_LEAGUES_META.cod_linafoot.name,
    shortName: WORLD_LEAGUES_META.cod_linafoot.shortName,
    description:
      'A tradicional Linafoot da República Democrática do Congo com 20 clubes em 38 rodadas disputando o título nacional e a vaga africana no Mundial de Clubes!',
    badgeEmoji: WORLD_LEAGUES_META.cod_linafoot.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.cod_linafoot.primaryColor,
    secondaryColor: '#DC2626',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/119.jpg',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.cod_linafoot.clubsCount,
    formatSummary: '20 clubes · 38 rodadas · Vaga no Mundial de Clubes / Z-3 Rebaixamento',
  },
  ang_girabola: {
    id: 'ang_girabola',
    name: WORLD_LEAGUES_META.ang_girabola.name,
    shortName: WORLD_LEAGUES_META.ang_girabola.shortName,
    description:
      'O tradicional Girabola de Angola com 16 clubes em 30 rodadas disputando o título nacional e a vaga africana no Mundial de Clubes!',
    badgeEmoji: WORLD_LEAGUES_META.ang_girabola.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.ang_girabola.primaryColor,
    secondaryColor: '#111111',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/110.png',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.ang_girabola.clubsCount,
    formatSummary: '16 clubes · 30 rodadas · Vaga no Mundial de Clubes / Z-2 Rebaixamento',
  },
  sud_premier: {
    id: 'sud_premier',
    name: WORLD_LEAGUES_META.sud_premier.name,
    shortName: WORLD_LEAGUES_META.sud_premier.shortName,
    description:
      'A Sudan Premier League reúne 32 clubes em dois grupos de 16 (30 rodadas de turno e returno), com os 8 melhores de cada grupo avançando ao mata-mata em ida e volta (Oitavas, Quartas, Semis e Final) e 2 rebaixados por grupo!',
    badgeEmoji: WORLD_LEAGUES_META.sud_premier.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.sud_premier.primaryColor,
    secondaryColor: '#0f172a',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/139_1342598412.jpg',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.sud_premier.clubsCount,
    formatSummary: '32 clubes · 2 Grupos de 16 (30 rodadas) + Mata-mata Ida e Volta · Z-2/grupo',
  },
  nzl_national: {
    id: 'nzl_national',
    name: WORLD_LEAGUES_META.nzl_national.name,
    shortName: WORLD_LEAGUES_META.nzl_national.shortName,
    description:
      'A Liga Nacional da Nova Zelândia reúne 30 clubes em 3 grupos regionais de 10 (Liga Norte, Liga Central e Liga Sul) em 1 turno. Os 4 melhores de cada grupo avançam à Segunda Fase (12 clubes, turno e returno) e os 8 melhores disputam o Mata-Mata em ida e volta!',
    badgeEmoji: WORLD_LEAGUES_META.nzl_national.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.nzl_national.primaryColor,
    secondaryColor: '#0284c7',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/178_1350920234.jpg',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.nzl_national.clubsCount,
    formatSummary: '30 clubes · 3x10 (1 turno) → 12 clubes (turno/returno) → Top 8 Ida e Volta',
  },
  sen_ligue1: {
    id: 'sen_ligue1',
    name: WORLD_LEAGUES_META.sen_ligue1.name,
    shortName: WORLD_LEAGUES_META.sen_ligue1.shortName,
    description:
      'A Ligue 1 do Senegal com 16 clubes em 30 rodadas de turno e returno disputando o título nacional e a vaga africana no Mundial de Clubes!',
    badgeEmoji: WORLD_LEAGUES_META.sen_ligue1.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.sen_ligue1.primaryColor,
    secondaryColor: '#FACC15',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/293_1346596260.jpg',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.sen_ligue1.clubsCount,
    formatSummary: '16 clubes · 30 rodadas · Vaga no Mundial de Clubes / Z-2 Rebaixamento',
  },
  nga_npfl: {
    id: 'nga_npfl',
    name: WORLD_LEAGUES_META.nga_npfl.name,
    shortName: WORLD_LEAGUES_META.nga_npfl.shortName,
    description:
      'A tradicional Nigeria Premier Football League (NPFL) com 20 clubes em 38 rodadas de turno e returno disputando o título nacional e a vaga africana no Mundial de Clubes!',
    badgeEmoji: WORLD_LEAGUES_META.nga_npfl.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.nga_npfl.primaryColor,
    secondaryColor: '#FFFFFF',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/134.png',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.nga_npfl.clubsCount,
    formatSummary: '20 clubes · 38 rodadas · Vaga no Mundial de Clubes / Z-4 Rebaixamento',
  },
  moz_mocambola: {
    id: 'moz_mocambola',
    name: WORLD_LEAGUES_META.moz_mocambola.name,
    shortName: WORLD_LEAGUES_META.moz_mocambola.shortName,
    description:
      'O tradicional Moçambola com 14 clubes em 26 rodadas de turno e returno disputando o título nacional e a vaga africana no Mundial de Clubes!',
    badgeEmoji: WORLD_LEAGUES_META.moz_mocambola.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.moz_mocambola.primaryColor,
    secondaryColor: '#FACC15',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/221.jpg',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.moz_mocambola.clubsCount,
    formatSummary: '14 clubes · 26 rodadas · Vaga no Mundial de Clubes / Z-3 Rebaixamento',
  },
  mli_premiere: {
    id: 'mli_premiere',
    name: WORLD_LEAGUES_META.mli_premiere.name,
    shortName: WORLD_LEAGUES_META.mli_premiere.shortName,
    description:
      'A tradicional Malian Première Division com 14 clubes em 26 rodadas de turno e returno disputando o título nacional e a vaga africana no Mundial de Clubes!',
    badgeEmoji: WORLD_LEAGUES_META.mli_premiere.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.mli_premiere.primaryColor,
    secondaryColor: '#FACC15',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/349.png',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.mli_premiere.clubsCount,
    formatSummary: '14 clubes · 26 rodadas · Vaga no Mundial de Clubes / Z-3 Rebaixamento',
  },
  gha_premier: {
    id: 'gha_premier',
    name: WORLD_LEAGUES_META.gha_premier.name,
    shortName: WORLD_LEAGUES_META.gha_premier.shortName,
    description:
      'A tradicional Ghana Premier League com 18 clubes em 34 rodadas de turno e returno disputando o título nacional e a vaga africana no Mundial de Clubes!',
    badgeEmoji: WORLD_LEAGUES_META.gha_premier.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.gha_premier.primaryColor,
    secondaryColor: '#FACC15',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/121.png',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.gha_premier.clubsCount,
    formatSummary: '18 clubes · 34 rodadas · Vaga no Mundial de Clubes / Z-3 Rebaixamento',
  },
  civ_ligue1: {
    id: 'civ_ligue1',
    name: WORLD_LEAGUES_META.civ_ligue1.name,
    shortName: WORLD_LEAGUES_META.civ_ligue1.shortName,
    description:
      "A elite do futebol marfinense (Ligue 1 de Côte d'Ivoire) com 16 clubes em 30 rodadas de turno e returno disputando o título nacional e a vaga africana no Mundial de Clubes!",
    badgeEmoji: WORLD_LEAGUES_META.civ_ligue1.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.civ_ligue1.primaryColor,
    secondaryColor: '#15803D',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/127.jpg',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.civ_ligue1.clubsCount,
    formatSummary: '16 clubes · 30 rodadas · Vaga no Mundial de Clubes / Z-2 Rebaixamento',
  },
  cmr_elite1: {
    id: 'cmr_elite1',
    name: WORLD_LEAGUES_META.cmr_elite1.name,
    shortName: WORLD_LEAGUES_META.cmr_elite1.shortName,
    description:
      'A tradicional MTN Elite One dos Camarões com 14 clubes em 26 rodadas de turno e returno disputando o título nacional e a vaga africana no Mundial de Clubes!',
    badgeEmoji: WORLD_LEAGUES_META.cmr_elite1.flagEmoji,
    primaryColor: WORLD_LEAGUES_META.cmr_elite1.primaryColor,
    secondaryColor: '#FACC15',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/158_1352131111.jpg',
    isCup: false,
    category: 'world_league',
    officialClubsCount: WORLD_LEAGUES_META.cmr_elite1.clubsCount,
    formatSummary: '14 clubes · 26 rodadas · Vaga no Mundial de Clubes / Z-3 Rebaixamento',
  },
  wl_cup_usa: {
    id: 'wl_cup_usa',
    name: 'U.S. Open Cup (Copa dos EUA)',
    shortName: 'U.S. Open Cup',
    description: 'A copa nacional mais antiga dos Estados Unidos, reunindo 64 clubes (30 da MLS, 25 da USL Championship e 9 da USL League One / MLS Next Pro) em mata-mata em jogo único, sem confrontos entre clubes da MLS na 1ª Fase.',
    badgeEmoji: '🇺🇸',
    primaryColor: '#2563EB',
    secondaryColor: '#1E3A8A',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 64,
    formatSummary: '64 clubes (30 MLS + 34 USL/Next Pro) · Sem MLS x MLS na 1ª Fase',
  },
  wl_cup_mex: {
    id: 'wl_cup_mex',
    name: 'Copa MX (Copa do México)',
    shortName: 'Copa MX',
    description: 'Tradicional copa eliminatória do futebol mexicano reunindo 32 clubes (18 da Liga BBVA MX + 14 da Liga de Expansión MX) até a decisão no Estadio Azteca.',
    badgeEmoji: '🇲🇽',
    primaryColor: '#16A34A',
    secondaryColor: '#14532D',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 32,
    formatSummary: '32 clubes (18 Liga MX + 14 Expansión) · Mata-mata em jogo único',
  },
  wl_cup_can: {
    id: 'wl_cup_can',
    name: 'Campeonato Canadense (Voyageurs Cup)',
    shortName: 'Copa do Canadá',
    description: 'Torneio nacional reunindo 16 clubes: os 8 da Canadian Premier League, os 3 gigantes canadenses da MLS e 5 clubes da League1 Canada pela Taça dos Viajantes.',
    badgeEmoji: '🇨🇦',
    primaryColor: '#DC2626',
    secondaryColor: '#991B1B',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 16,
    formatSummary: '16 clubes (8 CPL + 3 MLS + 5 League1) · Oitavas a Final',
  },
  wl_cup_crc: {
    id: 'wl_cup_crc',
    name: 'Copa da Costa Rica (Torneo de Copa)',
    shortName: 'Copa da Costa Rica',
    description:
      'Torneio eliminatório nacional reunindo os 10 clubes da Primera División e mais 16 equipes costarriquenhas (26 clubes ao todo).',
    badgeEmoji: '🇨🇷',
    primaryColor: '#DC2626',
    secondaryColor: '#1E3A8A',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/cups/174.jpg',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 26,
    formatSummary: '26 clubes · 1ª Fase + Oitavas a Final em jogo único',
  },
  wl_cup_jam: {
    id: 'wl_cup_jam',
    name: 'Copa da Jamaica (JFF Champions Cup)',
    shortName: 'Copa da Jamaica',
    description:
      'Torneio eliminatório nacional reunindo os 14 clubes da Jamaica Premier League e mais 18 equipes jamaicanas (32 clubes ao todo).',
    badgeEmoji: '🇯🇲',
    primaryColor: '#15803D',
    secondaryColor: '#FACC15',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/cups/72.jpg',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 32,
    formatSummary: '32 clubes · 1ª Fase (16 jogos) até a Final em jogo único',
  },
  wl_cup_hon: {
    id: 'wl_cup_hon',
    name: 'Copa da Honduras',
    shortName: 'Copa da Honduras',
    description:
      'Torneio eliminatório nacional reunindo os 12 clubes da Liga Nacional e mais 20 equipes hondurenhas (32 clubes ao todo).',
    badgeEmoji: '🇭🇳',
    primaryColor: '#0284C7',
    secondaryColor: '#FFFFFF',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 32,
    formatSummary: '32 clubes · 1ª Fase (16 jogos) até a Final em jogo único',
  },
  wl_cup_pan: {
    id: 'wl_cup_pan',
    name: 'Copa do Panamá',
    shortName: 'Copa do Panamá',
    description:
      'Torneio eliminatório nacional reunindo os 12 clubes da Liga Panameña de Fútbol e mais 4 equipes panamenhas (16 clubes ao todo).',
    badgeEmoji: '🇵🇦',
    primaryColor: '#DC2626',
    secondaryColor: '#1D4ED8',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 16,
    formatSummary: '16 clubes · Oitavas a Final em jogo único',
  },
  wl_cup_slv: {
    id: 'wl_cup_slv',
    name: 'Copa de El Salvador',
    shortName: 'Copa de El Salvador',
    description:
      'Torneio eliminatório nacional reunindo os 12 clubes da Primera División e mais 4 equipes salvadorenhas (16 clubes ao todo).',
    badgeEmoji: '🇸🇻',
    primaryColor: '#1D4ED8',
    secondaryColor: '#FFFFFF',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 16,
    formatSummary: '16 clubes · Oitavas a Final em jogo único',
  },
  wl_cup_concacaf_esp: {
    id: 'wl_cup_concacaf_esp',
    name: 'Copa da Liga Especial (CONCACAF)',
    shortName: 'Copa Liga Especial',
    description:
      'Torneio especial com os 12 clubes divididos em 4 grupos de 3 equipes (turno e returno). Apenas o campeão de cada grupo avança às semifinais e final em ida e volta.',
    badgeEmoji: '🏆',
    primaryColor: '#0EA5E9',
    secondaryColor: '#FACC15',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 12,
    formatSummary: '4 grupos de 3 (ida e volta) · 1º avança · Semi e Final ida e volta',
  },
  wl_cup_gua: {
    id: 'wl_cup_gua',
    name: 'Copa da Guatemala',
    shortName: 'Copa da Guatemala',
    description:
      'Torneio eliminatório nacional reunindo os 12 clubes da Liga Nacional e mais 4 equipes guatemaltecas (16 clubes ao todo).',
    badgeEmoji: '🇬🇹',
    primaryColor: '#0284C7',
    secondaryColor: '#FFFFFF',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 16,
    formatSummary: '16 clubes · Oitavas a Final em jogo único',
  },
  wl_cup_uae: {
    id: 'wl_cup_uae',
    name: "Copa dos Emirados Árabes Unidos (President's Cup)",
    shortName: 'Copa dos Emirados',
    description:
      'A copa nacional dos Emirados Árabes Unidos reunindo os 14 clubes da UAE Pro League e mais 2 convidados (Dubai City e Emirates Club) em mata-mata eliminatório.',
    badgeEmoji: '🇦🇪',
    primaryColor: '#16A34A',
    secondaryColor: '#FFFFFF',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/cups/165.png',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 16,
    formatSummary: '16 clubes · Oitavas a Final em jogo único',
  },
  wl_cup_qat: {
    id: 'wl_cup_qat',
    name: 'Copa do Catar (Emir Cup)',
    shortName: 'Copa do Catar',
    description:
      'A copa nacional do Catar reunindo os 12 clubes da Qatar Stars League e mais 4 convidados (Al-Kharaitiyat, Al-Khor, Al-Markhiya e Al-Mesaimeer) em mata-mata eliminatório.',
    badgeEmoji: '🇶🇦',
    primaryColor: '#881337',
    secondaryColor: '#FFFFFF',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 16,
    formatSummary: '16 clubes · Oitavas a Final em jogo único',
  },
  wl_cup_irn: {
    id: 'wl_cup_irn',
    name: 'Copa do Irã (Hazfi Cup)',
    shortName: 'Copa do Irã',
    description:
      'A copa nacional do Irã (Hazfi Cup) reunindo os 18 clubes da Iran Pro League e mais 6 convidados em mata-mata eliminatório.',
    badgeEmoji: '🇮🇷',
    primaryColor: '#15803d',
    secondaryColor: '#FFFFFF',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/cups/170.jpg',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 24,
    formatSummary: '24 clubes · Fase Preliminar a Final em jogo único',
  },
  wl_cup_uzb: {
    id: 'wl_cup_uzb',
    name: 'Copa do Uzbequistão',
    shortName: 'Copa do Uzbequistão',
    description:
      'A copa nacional do Uzbequistão reunindo os 16 clubes da Uzbekistan Super League em mata-mata eliminatório.',
    badgeEmoji: '🇺🇿',
    primaryColor: '#0284c7',
    secondaryColor: '#FFFFFF',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/cups/200.jpg',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 16,
    formatSummary: '16 clubes · Oitavas a Final em jogo único',
  },
  wl_cup_tha: {
    id: 'wl_cup_tha',
    name: 'Copa da Tailândia (Thai FA Cup)',
    shortName: 'Copa da Tailândia',
    description:
      'A copa nacional da Tailândia (Thai FA Cup) reunindo os 16 clubes da Thai League 1 em mata-mata eliminatório.',
    badgeEmoji: '🇹🇭',
    primaryColor: '#1e3a8a',
    secondaryColor: '#FFFFFF',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/cups/129.jpg',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 16,
    formatSummary: '16 clubes · Oitavas a Final em jogo único',
  },
  wl_cup_irq: {
    id: 'wl_cup_irq',
    name: 'Copa do Iraque (Iraq FA Cup)',
    shortName: 'Copa do Iraque',
    description:
      'A copa nacional do Iraque (Iraq FA Cup) reunindo os 20 clubes da Iraq Stars League em mata-mata eliminatório com fase preliminar, oitavas, quartas, semifinal e final.',
    badgeEmoji: '🇮🇶',
    primaryColor: '#15803d',
    secondaryColor: '#FFFFFF',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/cups/184.png',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 20,
    formatSummary: '20 clubes · Fase Preliminar a Final em jogo único',
  },
  wl_cup_ind: {
    id: 'wl_cup_ind',
    name: 'Copa da Índia (Indian Super Cup)',
    shortName: 'Copa da Índia',
    description:
      'A copa nacional da Índia (Indian Super Cup) reunindo os 13 clubes da Indian Super League e mais 11 convidados tradicionais em mata-mata eliminatório com fase preliminar, oitavas, quartas, semifinal e final.',
    badgeEmoji: '🇮🇳',
    primaryColor: '#ea580c',
    secondaryColor: '#FFFFFF',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/cups/212.png',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 24,
    formatSummary: '24 clubes · Fase Preliminar a Final em jogo único',
  },
  wl_cup_bhr: {
    id: 'wl_cup_bhr',
    name: "Copa do Bahrein (King's Cup)",
    shortName: 'Copa do Bahrein',
    description:
      "A copa nacional do Bahrein (Bahrain King's Cup) reunindo os 12 clubes da Bahrain Premier League e mais 4 convidados em mata-mata eliminatório de oitavas a final.",
    badgeEmoji: '🇧🇭',
    primaryColor: '#dc2626',
    secondaryColor: '#FFFFFF',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 16,
    formatSummary: '16 clubes · Oitavas a Final em jogo único',
  },
  wl_cup_sau: {
    id: 'wl_cup_sau',
    name: 'Copa do Rei Saudita (King\'s Cup)',
    shortName: 'Copa do Rei (SAU)',
    description: 'A prestigiada Copa dos Campeões dos Reis reunindo 36 clubes (os 18 da Saudi Pro League + 18 clubes adicionais) rumo à grande final em Jeddah.',
    badgeEmoji: '🇸🇦',
    primaryColor: '#10B981',
    secondaryColor: '#065F46',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 36,
    formatSummary: '36 clubes · Preliminar (8→4) + 16-avos a Final em jogo único em Jeddah',
  },
  wl_cup_jpn: {
    id: 'wl_cup_jpn',
    name: 'Copa do Imperador (Emperor\'s Cup)',
    shortName: 'Copa do Imperador',
    description: 'A centenária copa nacional do Japão reunindo 37 clubes únicos (os 20 da J1 League + 17 clubes adicionais) rumo ao Estádio Nacional de Tóquio.',
    badgeEmoji: '🇯🇵',
    primaryColor: '#E11D48',
    secondaryColor: '#9F1239',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 37,
    formatSummary: '37 clubes · Preliminar (10→5) + 16-avos a Final em jogo único até Tóquio',
  },
  wl_cup_kor: {
    id: 'wl_cup_kor',
    name: 'Copa da Coreia do Sul (Korean FA Cup)',
    shortName: 'Copa da Coreia',
    description:
      'Tradicional copa eliminatória da Coreia do Sul reunindo 29 clubes (os 12 da K League 1 + 17 clubes adicionais) até a final no Seoul World Cup Stadium.',
    badgeEmoji: '🇰🇷',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/cups/126.jpg',
    primaryColor: '#1E3A8A',
    secondaryColor: '#0F172A',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 29,
    formatSummary: '29 clubes · 1ª Fase (26→13) + Oitavas a Final em jogo único em Seul',
  },
  wl_cup_chn: {
    id: 'wl_cup_chn',
    name: 'Copa da China (Chinese FA Cup)',
    shortName: 'Copa da China',
    description:
      'Tradicional copa eliminatória da China reunindo 32 clubes (os 16 da Super League + 16 clubes adicionais) até a final no Workers Stadium em Pequim.',
    badgeEmoji: '🇨🇳',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/cups/82.png',
    primaryColor: '#DC2626',
    secondaryColor: '#991B1B',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 32,
    formatSummary: '32 clubes · 16-avos a Final em jogo único em Pequim',
  },
  wl_cup_aus: {
    id: 'wl_cup_aus',
    name: 'Copa da Austrália (Australia Cup)',
    shortName: 'Copa da Austrália',
    description:
      'Copa eliminatória nacional reunindo 16 clubes (os 12 da A-League Men + 4 clubes convidados) até a grande final no AAMI Park em Melbourne.',
    badgeEmoji: '🇦🇺',
    primaryColor: '#0284C7',
    secondaryColor: '#0369A1',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 16,
    formatSummary: '16 clubes · Oitavas a Final em jogo único em Melbourne',
  },
  wl_cup_rus: {
    id: 'wl_cup_rus',
    name: 'Copa da Rússia (Russian Cup)',
    shortName: 'Copa da Rússia',
    description: 'Competição eliminatória reunindo 32 clubes (os 16 da Premier Liga Russa + 16 clubes adicionais), com semifinais em ida e volta e decisão no Lujniki.',
    badgeEmoji: '🇷🇺',
    primaryColor: '#3B82F6',
    secondaryColor: '#1D4ED8',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 32,
    formatSummary: '32 clubes · 16-avos/Oitavas/Quartas únicas · Semi Ida/Volta · Final no Lujniki',
  },
  wl_cup_egy: {
    id: 'wl_cup_egy',
    name: 'Copa do Egito (Egypt Cup)',
    shortName: 'Copa do Egito',
    description: 'A tradicional copa eliminatória do Egito reunindo os 20 clubes da elite nacional e 20 convidados tradicionais (40 clubes) rumo ao Cairo International Stadium.',
    badgeEmoji: '🇪🇬',
    primaryColor: '#DC2626',
    secondaryColor: '#991B1B',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/cups/76.jpg',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 40,
    formatSummary: '40 clubes · 1ª Fase a Final em jogo único',
  },
  wl_cup_mar: {
    id: 'wl_cup_mar',
    name: 'Coupe du Trône (Copa do Marrocos)',
    shortName: 'Copa do Trono (MAR)',
    description: 'A prestigiosa Copa do Trono do Marrocos reunindo os 16 clubes da Botola Pro e 16 clubes convidados tradicionais (32 clubes) rumo à grande final em Rabat.',
    badgeEmoji: '🇲🇦',
    primaryColor: '#059669',
    secondaryColor: '#065F46',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/cups/64_1338278404.jpg',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 32,
    formatSummary: '32 clubes · 16-avos a Final em jogo único',
  },
  wl_cup_nzl: {
    id: 'wl_cup_nzl',
    name: 'Copa da Nova Zelândia',
    shortName: 'Copa Nova Zelândia',
    description:
      'A tradicional Copa da Nova Zelândia reunindo todos os 30 clubes das Ligas Norte, Central e Sul em mata-mata nacional até a Grande Final.',
    badgeEmoji: '🇳🇿',
    primaryColor: '#111827',
    secondaryColor: '#0284c7',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/leagues/178_1350920234.jpg',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 30,
    formatSummary: '30 clubes · 1ª Fase + Oitavas a Final em jogo único',
  },
  wl_cup_alg: {
    id: 'wl_cup_alg',
    name: "Coupe d'Algérie (Copa da Argélia)",
    shortName: "Coupe d'Algérie",
    description: "A histórica Copa da Argélia reunindo os 16 clubes da Ligue Professionnelle 1 e 16 clubes tradicionais convidados (32 clubes) rumo à grande final em Argel.",
    badgeEmoji: '🇩🇿',
    primaryColor: '#15803D',
    secondaryColor: '#065F46',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/cups/68.jpg',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 32,
    formatSummary: '32 clubes · 16-avos a Final em jogo único',
  },
  wl_cup_rsa: {
    id: 'wl_cup_rsa',
    name: 'Nedbank Cup (Copa da África do Sul)',
    shortName: 'Nedbank Cup',
    description: 'A grande Copa da África do Sul reunindo os 16 clubes da Premier Soccer League e 16 clubes tradicionais convidados (32 clubes) rumo à decisão no FNB Stadium.',
    badgeEmoji: '🇿🇦',
    primaryColor: '#007749',
    secondaryColor: '#065F46',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/cups/151.jpg',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 32,
    formatSummary: '32 clubes · 16-avos a Final em jogo único',
  },
  wl_cup_tun: {
    id: 'wl_cup_tun',
    name: 'Tunisian Cup (Copa da Tunísia)',
    shortName: 'Copa da Tunísia',
    description: 'A tradicional Copa da Tunísia reunindo os 16 clubes da Ligue Professionnelle 1 e 16 clubes convidados (32 clubes) rumo à grande final no Stade Hammadi Agrebi em Radès.',
    badgeEmoji: '🇹🇳',
    primaryColor: '#DC2626',
    secondaryColor: '#991B1B',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/cups/160.jpg',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 32,
    formatSummary: '32 clubes · 16-avos a Final em jogo único',
  },
  wl_cup_tan: {
    id: 'wl_cup_tan',
    name: 'Federation Cup (Copa da Tanzânia)',
    shortName: 'Copa da Tanzânia',
    description: 'A grande Copa da Tanzânia reunindo os 16 clubes da Tanzanian Premier League e 16 clubes convidados (32 clubes) rumo à final no Benjamin Mkapa National Stadium.',
    badgeEmoji: '🇹🇿',
    primaryColor: '#15803D',
    secondaryColor: '#0284C7',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 32,
    formatSummary: '32 clubes · 16-avos a Final em jogo único',
  },
  wl_cup_cod: {
    id: 'wl_cup_cod',
    name: 'Coupe du Congo (Copa da RD do Congo)',
    shortName: 'Copa da RD do Congo',
    description: 'A tradicional Copa da República Democrática do Congo reunindo os 20 clubes da Linafoot e 12 clubes convidados (32 clubes) rumo à final no Stade des Martyrs.',
    badgeEmoji: '🇨🇩',
    primaryColor: '#0284C7',
    secondaryColor: '#DC2626',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/cups/149.jpg',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 32,
    formatSummary: '32 clubes · 16-avos a Final em jogo único',
  },
  wl_cup_ang: {
    id: 'wl_cup_ang',
    name: 'Taça de Angola (Copa de Angola)',
    shortName: 'Taça de Angola',
    description: 'A grande Taça de Angola reunindo os 16 clubes do Girabola e 16 clubes provinciais convidados (32 clubes) rumo à final no Estádio 11 de Novembro.',
    badgeEmoji: '🇦🇴',
    primaryColor: '#DC2626',
    secondaryColor: '#111111',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/cups/67.png',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 32,
    formatSummary: '32 clubes · 16-avos a Final em jogo único',
  },
  wl_cup_sud: {
    id: 'wl_cup_sud',
    name: 'Copa do Sudão (Sudan Cup)',
    shortName: 'Copa do Sudão',
    description:
      'A tradicional Copa do Sudão reunindo todos os 32 clubes da liga nacional sudanesa em mata-mata de jogo único rumo ao título em Omdurman.',
    badgeEmoji: '🇸🇩',
    primaryColor: '#15803D',
    secondaryColor: '#DC2626',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 32,
    formatSummary: '32 clubes · 16-avos a Final em jogo único',
  },
  wl_cup_sen: {
    id: 'wl_cup_sen',
    name: 'Coupe du Sénégal (Copa do Senegal)',
    shortName: 'Copa do Senegal',
    description:
      'A tradicional Coupe du Sénégal reunindo os 16 clubes da Ligue 1 e 16 clubes convidados da pirâmide senegalesa (32 clubes) em mata-mata até a decisão em Dakar.',
    badgeEmoji: '🇸🇳',
    primaryColor: '#15803D',
    secondaryColor: '#FACC15',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 32,
    formatSummary: '32 clubes · 16-avos a Final em jogo único',
  },
  wl_cup_nga: {
    id: 'wl_cup_nga',
    name: 'Copa da Nigéria (Nigeria FA Cup)',
    shortName: 'Copa da Nigéria',
    description:
      'A tradicional Copa da Nigéria (President Federation Cup) reunindo os 20 clubes da NPFL e 12 clubes convidados (32 clubes) em mata-mata de jogo único até a decisão em Abuja.',
    badgeEmoji: '🇳🇬',
    primaryColor: '#15803D',
    secondaryColor: '#FFFFFF',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 32,
    formatSummary: '32 clubes · 16-avos a Final em jogo único',
  },
  wl_cup_moz: {
    id: 'wl_cup_moz',
    name: 'Taça de Moçambique (Copa de Moçambique)',
    shortName: 'Taça de Moçambique',
    description:
      'A tradicional Taça de Moçambique reunindo os 14 clubes do Moçambola e 2 clubes convidados (16 clubes) em mata-mata de jogo único até a decisão no Estádio do Zimpeto.',
    badgeEmoji: '🇲🇿',
    primaryColor: '#15803D',
    secondaryColor: '#FACC15',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/cups/147.jpg',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 16,
    formatSummary: '16 clubes · Oitavas a Final em jogo único',
  },
  wl_cup_mli: {
    id: 'wl_cup_mli',
    name: 'Copa do Mali (Malian Cup)',
    shortName: 'Copa do Mali',
    description:
      'A tradicional Copa do Mali reunindo os 14 clubes da Première Division e 2 clubes convidados (16 clubes) em mata-mata de jogo único até a decisão no Stade du 26 Mars em Bamako.',
    badgeEmoji: '🇲🇱',
    primaryColor: '#15803D',
    secondaryColor: '#FACC15',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 16,
    formatSummary: '16 clubes · Oitavas a Final em jogo único',
  },
  wl_cup_gha: {
    id: 'wl_cup_gha',
    name: 'Copa de Gana (Ghanaian FA Cup)',
    shortName: 'Copa de Gana',
    description:
      'A tradicional Copa de Gana (Ghanaian FA Cup) reunindo os 18 clubes da Ghana Premier League e 14 clubes convidados (32 clubes) em mata-mata de jogo único até a decisão em Acra.',
    badgeEmoji: '🇬🇭',
    primaryColor: '#DC2626',
    secondaryColor: '#FACC15',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/cups/127.jpg',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 32,
    formatSummary: '32 clubes · 16-avos a Final em jogo único',
  },
  wl_cup_civ: {
    id: 'wl_cup_civ',
    name: "Copa da Costa do Marfim (Coupe de Côte d'Ivoire)",
    shortName: 'Copa Costa do Marfim',
    description:
      "A tradicional Coupe de Côte d'Ivoire reunindo os 16 clubes da Ligue 1 e 16 clubes convidados (32 clubes) em mata-mata de jogo único até a decisão em Abidjan.",
    badgeEmoji: '🇨🇮',
    primaryColor: '#EA580C',
    secondaryColor: '#15803D',
    logoUrl: 'https://cdn.soccerwiki.org/images/logos/cups/199.png',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 32,
    formatSummary: '32 clubes · 16-avos a Final em jogo único',
  },
  wl_cup_cmr: {
    id: 'wl_cup_cmr',
    name: 'Copa dos Camarões (Cameroonian Cup)',
    shortName: 'Copa Camarões',
    description:
      'A tradicional Copa dos Camarões reunindo os 14 clubes da MTN Elite One e 2 clubes convidados (16 clubes) em mata-mata de jogo único até a decisão em Yaoundé.',
    badgeEmoji: '🇨🇲',
    primaryColor: '#15803D',
    secondaryColor: '#DC2626',
    isCup: true,
    category: 'world_league',
    officialClubsCount: 16,
    formatSummary: '16 clubes · Oitavas a Final em jogo único',
  },
  amistoso_internacional: {
    id: 'amistoso_internacional',
    name: 'Excursão & Amistoso Internacional',
    shortName: 'Amistoso / Tour',
    description:
      'Partidas de pré-temporada, excursões comerciais internacionais e jogos festivos que geram cotas em caixa, ritmo de jogo e experiência para o elenco.',
    badgeEmoji: '✈️',
    primaryColor: '#14b8a6',
    secondaryColor: '#0f766e',
    isCup: false,
    category: 'world',
    officialClubsCount: 2,
    formatSummary: 'Jogo amistoso · Receita comercial + Ritmo de jogo',
  },
};

export const ESTADUAL_TOURNAMENT_KEYS: Record<string, string> = Object.fromEntries(
  ESTADUAIS_2026_CONFIG.map((cfg) => [cfg.name, cfg.key])
);

const OFFICIAL_LIBERTADORES_2026_GROUPS: Record<string, string[]> = {
  'Grupo A': ['fla', 'est', 'cus', 'med'],
  'Grupo B': ['nac', 'uni', 'coq', 'tol'],
  'Grupo C': ['flu', 'bol', 'lgu', 'irv'],
  'Grupo D': ['boc', 'cru', 'uca', 'bsc'],
  'Grupo E': ['pen', 'cor', 'sfe', 'pla'],
  'Grupo F': ['pal', 'cer', 'jun', 'scr'],
  'Grupo G': ['ldu', 'lan', 'alw', 'mir'],
  'Grupo H': ['idv', 'lib', 'ros', 'ucv'],
};

const OFFICIAL_SULAMERICANA_2026_GROUPS: Record<string, string[]> = {
  'Grupo A': ['amc', 'tig', 'mac', 'aat'],
  'Grupo B': ['cam', 'cie', 'pca', 'juy'],
  'Grupo C': ['sao', 'mil', 'bor', 'ohi'],
  'Grupo D': ['san', 'slo', 'dcu', 'rec'],
  'Grupo E': ['rac', 'car', 'ipe', 'bot'],
  'Grupo F': ['gre', 'pcl', 'mct', 'rie'],
  'Grupo G': ['oli', 'vas', 'aud', 'bac'],
  'Grupo H': ['riv', 'rbb', 'blo', 'cbb'],
};

function getRegionalOrderIndex(stateCode: string): number {
  const order: Record<string, number> = {
    // Norte (A01..)
    AC: 1,
    RO: 2,
    AM: 3,
    RR: 4,
    AP: 5,
    PA: 6,
    TO: 7,
    // Nordeste
    MA: 10,
    PI: 11,
    CE: 12,
    RN: 13,
    PB: 14,
    PE: 15,
    AL: 16,
    SE: 17,
    BA: 18,
    // Centro-Oeste
    MT: 20,
    DF: 21,
    GO: 22,
    MS: 23,
    // Sudeste
    ES: 28,
    MG: 29,
    RJ: 30,
    SP: 31,
    // Sul (..A16)
    PR: 38,
    SC: 39,
    RS: 40,
  };
  return order[stateCode] ?? 50;
}

/**
 * Monta os 16 grupos regionalizados da Série D (Grupo A01 a Grupo A16, 6 clubes cada):
 * - Ordenação geográfica de Norte a Sul (Região Norte em A01 até Região Sul em A16).
 * - Proximidade geográfica entre estados limítrofes quando blocos não fecham múltiplos de 6.
 * - Regra obrigatória CBF: máximo de 3 clubes da mesma federação estadual (UF) por grupo!
 */
export function buildSerieDRegionalizedGroups(
  clubs: Club[],
  options?: { shuffleWithinRegion?: boolean }
): Club[][] {
  const MAX_PER_STATE = 3;
  const GROUPS_COUNT = 16;
  const GROUP_SIZE = 6;

  const pool = [...clubs].slice(0, GROUPS_COUNT * GROUP_SIZE);
  if (pool.length === 0) return [];

  const jitter = new Map<string, number>();
  if (options?.shuffleWithinRegion) {
    pool.forEach((c) => jitter.set(c.id, Math.random()));
  }

  pool.sort((a, b) => {
    const geoDiff = getRegionalOrderIndex(a.state) - getRegionalOrderIndex(b.state);
    if (geoDiff !== 0) return geoDiff;
    if (options?.shuffleWithinRegion) {
      return (jitter.get(a.id) ?? 0) - (jitter.get(b.id) ?? 0);
    }
    if (b.reputation !== a.reputation) return b.reputation - a.reputation;
    return a.name.localeCompare(b.name);
  });

  const groups: Club[][] = [];
  for (let g = 0; g < GROUPS_COUNT; g++) {
    const slice = pool.slice(g * GROUP_SIZE, g * GROUP_SIZE + GROUP_SIZE);
    if (slice.length > 0) groups.push(slice);
  }

  const countState = (grp: Club[], uf: string) => grp.filter((c) => c.state === uf).length;
  const avgGeo = (grp: Club[]) =>
    grp.length === 0
      ? 0
      : grp.reduce((acc, c) => acc + getRegionalOrderIndex(c.state), 0) / grp.length;

  // Enforce hard CBF limit: max 3 clubs from the same state per group by swapping with closest neighboring group
  for (let pass = 0; pass < 96; pass++) {
    let fixedAny = false;
    for (let g = 0; g < groups.length; g++) {
      const grp = groups[g];
      const stateCounts = new Map<string, number>();
      grp.forEach((c) => stateCounts.set(c.state, (stateCounts.get(c.state) || 0) + 1));

      let overflowUf: string | null = null;
      for (const [uf, cnt] of stateCounts.entries()) {
        if (cnt > MAX_PER_STATE) {
          overflowUf = uf;
          break;
        }
      }
      if (!overflowUf) continue;

      const idxInG = grp.findIndex((c) => c.state === overflowUf);
      if (idxInG === -1) continue;

      const gAvg = avgGeo(grp);
      // Search neighboring groups sorted by distance |h - g|
      const candidateGroupIndices = Array.from({ length: groups.length }, (_, idx) => idx)
        .filter((h) => h !== g && countState(groups[h], overflowUf!) < MAX_PER_STATE)
        .sort((h1, h2) => Math.abs(h1 - g) - Math.abs(h2 - g));

      let swapped = false;
      for (const h of candidateGroupIndices) {
        const targetGrp = groups[h];
        // Pick the club in targetGrp that keeps geographic cohesion best and doesn't violate max-3 in group g
        let bestIdxInH = -1;
        let bestGeoDist = Infinity;
        for (let k = 0; k < targetGrp.length; k++) {
          const cand = targetGrp[k];
          if (cand.state === overflowUf) continue;
          if (countState(grp, cand.state) >= MAX_PER_STATE) continue;
          const dist = Math.abs(getRegionalOrderIndex(cand.state) - gAvg);
          if (dist < bestGeoDist) {
            bestGeoDist = dist;
            bestIdxInH = k;
          }
        }
        if (bestIdxInH !== -1) {
          const temp = grp[idxInG];
          grp[idxInG] = targetGrp[bestIdxInH];
          targetGrp[bestIdxInH] = temp;
          swapped = true;
          fixedAny = true;
          break;
        }
      }

      if (!swapped) {
        // Fallback: allow any valid swap in furthest groups if direct neighbors were saturated
        break;
      }
    }
    if (!fixedAny) break;
  }

  return groups;
}

/**
 * Generates Supercopa do Brasil (2 clubes — 24/01 em 2027)
 * 2027 Official Matchup: Flamengo x Palmeiras no Estádio Castelão (Fortaleza)
 */
export function generateSupercopaFixtures(
  clubs: Club[],
  year: number = 2026,
  serieAChampId?: string,
  copaBrasilChampId?: string,
  serieARunnerUpId?: string
): Fixture[] {
  const clubIds = new Set(clubs.map((c) => c.id));
  const defaultChampA = clubIds.has('fla') ? 'fla' : clubs.find((c) => c.division === 'A')?.id || clubs[0].id;
  const defaultChampCdb = clubIds.has('pal')
    ? 'pal'
    : clubs.find((c) => c.division === 'A' && c.id !== defaultChampA)?.id || clubs[1].id;
  const defaultRunnerUpA = clubIds.has('cor')
    ? 'cor'
    : clubs.find((c) => c.division === 'A' && c.id !== defaultChampA)?.id || clubs[1].id;

  const teamA = serieAChampId && clubIds.has(serieAChampId) ? serieAChampId : defaultChampA;
  let teamB = copaBrasilChampId && clubIds.has(copaBrasilChampId) ? copaBrasilChampId : defaultChampCdb;

  if (teamB === teamA) {
    const fallbackRunnerUp =
      serieARunnerUpId && clubIds.has(serieARunnerUpId) && serieARunnerUpId !== teamA
        ? serieARunnerUpId
        : clubs.find((c) => c.division === 'A' && c.id !== teamA)?.id || defaultRunnerUpA;
    teamB = fallbackRunnerUp;
  }

  return [
    {
      id: `supercopa_${year}_final`,
      round: 1,
      competition: 'supercopa_brasil',
      cupPhase: 'Decisão da Supercopa do Brasil',
      homeTeamId: teamA,
      awayTeamId: teamB,
      homeScore: null,
      awayScore: null,
      played: false,
      stadiumName: 'Estádio Castelão (Fortaleza)',
      date: getSupercopaDate(year),
      time: '16:00',
    },
  ];
}

export function getUefaSupercupDate(year: number): string {
  // 2026: Official UEFA date is Wednesday, 12 August 2026
  if (year === 2026) return '2026-08-12';
  // Subsequent seasons: 2nd Wednesday of August (always between Aug 8 and Aug 14, opening European season midweek)
  for (let day = 8; day <= 14; day++) {
    if (new Date(Date.UTC(year, 7, day)).getUTCDay() === 3) {
      return `${year}-08-${String(day).padStart(2, '0')}`;
    }
  }
  return `${year}-08-12`;
}

const UEFA_SUPERCUP_VENUES: readonly string[] = [
  'Red Bull Arena (Salzburgo, Áustria)',
  'PGE Narodowy (Varsóvia, Polônia)',
  'Puskás Aréna (Budapeste, Hungria)',
  'Stadio Friuli (Udine, Itália)',
  'San Mamés (Bilbao, Espanha)',
  'Aviva Stadium (Dublin, Irlanda)',
  'Beşiktaş Park (Istambul, Turquia)',
];

/**
 * Generates Supercopa da UEFA (2 clubes — partida única em agosto, campo neutro, 90 min -> pênaltis)
 * 2026 Official Matchup: PSG (Campeão da Champions League) x Aston Villa (Campeão da Europa League) — 12/08/2026
 */
export function generateUefaSupercupFixtures(
  clubs: Club[],
  year: number = 2026,
  uclChampionId?: string,
  uelChampionId?: string
): Fixture[] {
  if (!Array.isArray(clubs) || clubs.length < 2) return [];
  const clubIds = new Set(clubs.map((c) => c.id));
  const euClubs = clubs.filter((c) => c.division === 'EU');
  const pool = euClubs.length >= 2 ? euClubs : clubs;

  const defaultUclChamp = clubIds.has('eu_psg') ? 'eu_psg' : pool[0].id;
  const defaultUelChamp = clubIds.has('eu_avl')
    ? 'eu_avl'
    : pool.find((c) => c.id !== defaultUclChamp)?.id || pool[1].id;

  const teamA = uclChampionId && clubIds.has(uclChampionId) ? uclChampionId : defaultUclChamp;
  let teamB = uelChampionId && clubIds.has(uelChampionId) ? uelChampionId : defaultUelChamp;

  if (teamB === teamA) {
    teamB =
      (teamA !== 'eu_avl' && clubIds.has('eu_avl') ? 'eu_avl' : undefined) ||
      pool.find((c) => c.id !== teamA)?.id ||
      defaultUelChamp;
  }

  const venue =
    year === 2026
      ? UEFA_SUPERCUP_VENUES[0]
      : UEFA_SUPERCUP_VENUES[Math.abs(year - 2026) % UEFA_SUPERCUP_VENUES.length];

  return [
    {
      id: `uefa_supercup_${year}_final`,
      round: 1,
      competition: 'uefa_supercup',
      cupPhase: 'Grande Final • Supercopa da UEFA',
      homeTeamId: teamA,
      awayTeamId: teamB,
      homeScore: null,
      awayScore: null,
      played: false,
      stadiumName: venue,
      date: getUefaSupercupDate(year),
      time: '16:00',
    },
  ];
}

/**
 * Generates Recopa Sul-Americana (2 clubes — Ida e Volta in February)
 * 2027 Official Matchup: Boca Juniors (Ida na Argentina - 17/02) x Palmeiras (Volta no Brasil - 24/02)
 */
export function generateRecopaFixtures(
  clubs: Club[],
  year: number = 2027,
  libertadoresChampId?: string,
  sulamericanaChampId?: string
): Fixture[] {
  const clubsById = new Map(clubs.map((c) => [c.id, c]));
  const defaultLibChamp = clubsById.has('pal')
    ? 'pal'
    : clubs.find((c) => c.division === 'A')?.id || clubs[0].id;
  const defaultSulaChamp = clubsById.has('boc')
    ? 'boc'
    : clubsById.has('lan')
    ? 'lan'
    : clubs.find((c) => c.division === 'SA' && c.id !== defaultLibChamp)?.id || clubs[1].id;

  const libChamp =
    libertadoresChampId && clubsById.has(libertadoresChampId)
      ? libertadoresChampId
      : defaultLibChamp;
  let sulaChamp =
    sulamericanaChampId && clubsById.has(sulamericanaChampId)
      ? sulamericanaChampId
      : defaultSulaChamp;

  if (sulaChamp === libChamp) {
    sulaChamp =
      clubs.find((c) => (c.division === 'SA' || c.division === 'A') && c.id !== libChamp)?.id ||
      defaultSulaChamp;
  }

  const [idaDate, voltaDate] = getRecopaDates(year);
  const idaStadium = clubsById.get(sulaChamp)?.stadium?.name;
  const voltaStadium = clubsById.get(libChamp)?.stadium?.name;

  return [
    {
      id: `recopa_${year}_ida`,
      round: 1,
      competition: 'recopa_sulamericana',
      cupPhase: 'Final da Recopa Sul-Americana',
      leg: 1,
      homeTeamId: sulaChamp,
      awayTeamId: libChamp,
      homeScore: null,
      awayScore: null,
      played: false,
      date: idaDate,
      time: '21:30',
      ...(idaStadium ? { stadiumName: idaStadium } : {}),
    },
    {
      id: `recopa_${year}_volta`,
      round: 2,
      competition: 'recopa_sulamericana',
      cupPhase: 'Final da Recopa Sul-Americana',
      leg: 2,
      homeTeamId: libChamp,
      awayTeamId: sulaChamp,
      homeScore: null,
      awayScore: null,
      played: false,
      date: voltaDate,
      time: '21:30',
      ...(voltaStadium ? { stadiumName: voltaStadium } : {}),
    },
  ];
}

/**
 * Generates Brasileirão Série D 2027+ (96 clubes — Regulamento Oficial CBF):
 * - 16 grupos regionalizados de 6 clubes (Grupo A01 .. Grupo A16, Norte -> Sul, máx. 3 clubes por UF)
 * - 10 rodadas (turno e returno), Top 4 de cada grupo (64 clubes) avançam ao mata-mata em ida e volta:
 *   2ª Fase (cruzamento olímpico vizinho) -> 3ª Fase (32 clubes garantem Série D seguinte) -> Oitavas (16) ->
 *   Quartas / Valendo Acesso (re-ranqueamento 1ºx8º..4ºx5º) -> Semifinal (re-ranqueamento 1ºx4º, 2ºx3º) -> Final (campeão na 3ª fase da CdB)
 */
export function generateSerieDFixturesAndStandings(
  clubs: Club[],
  year: number = 2027
): {
  fixtures: Fixture[];
  standings: Standing[];
} {
  const serieDClubs = clubs.filter((c) => c.division === 'D').slice(0, 96);
  const regionalGroups = buildSerieDRegionalizedGroups(serieDClubs, {
    shuffleWithinRegion: true,
  });

  const fixtures: Fixture[] = [];
  const standings: Standing[] = [];

  // Berger pairings for 6 teams (indices 0..5): 5 first-half rounds + 5 mirror return rounds
  const firstHalfTemplate: Array<Array<[number, number]>> = [
    [
      [0, 5],
      [1, 4],
      [2, 3],
    ],
    [
      [4, 0],
      [5, 3],
      [1, 2],
    ],
    [
      [0, 3],
      [2, 5],
      [4, 1],
    ],
    [
      [2, 0],
      [3, 1],
      [5, 4],
    ],
    [
      [0, 1],
      [4, 2],
      [3, 5],
    ],
  ];
  const fullTenRoundsTemplate: Array<Array<[number, number]>> = [
    ...firstHalfTemplate,
    ...firstHalfTemplate.map((pairs) => pairs.map(([h, a]) => [a, h] as [number, number])),
  ];

  const serieDDates = getSerieDScheduleDates(year);
  const firstOfficialDate = serieDDates[0] || getSeasonStartDate(year);
  const finalOfficialDate = serieDDates[serieDDates.length - 1] || `${year}-09-15`;

  for (let gIdx = 0; gIdx < regionalGroups.length; gIdx++) {
    const groupCode = String(gIdx + 1).padStart(2, '0');
    const groupName = `Grupo A${groupCode}`;
    const groupSlice = shuffleItems(regionalGroups[gIdx]);
    if (groupSlice.length === 0) continue;

    groupSlice.forEach((club) => {
      standings.push({
        teamId: club.id,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDifference: 0,
        points: 0,
        form: [],
        group: groupName,
      });
    });

    if (groupSlice.length < 6) continue;

    fullTenRoundsTemplate.forEach((pairs, rIdx) => {
      const roundNum = rIdx + 1;
      const roundDate = serieDDates[rIdx] || getRoundDate(roundNum, year).date;
      const prevRoundDate = rIdx > 0 ? serieDDates[rIdx - 1] : undefined;
      const nextRoundDate = rIdx + 1 < fullTenRoundsTemplate.length ? serieDDates[rIdx + 1] : undefined;
      pairs.forEach(([hIdx, aIdx], mIdx) => {
        const slot =
          year === 2027
            ? { date: roundDate, time: mIdx === 0 ? '16:00' : '15:00' }
            : assignVariedMatchDaySlot(
                roundDate,
                mIdx + gIdx * 3,
                roundNum,
                fullTenRoundsTemplate.length,
                `serie_d_${year}`,
                {
                  minDate: firstOfficialDate,
                  maxDate: finalOfficialDate,
                  prevRoundBaseDate: prevRoundDate,
                  nextRoundBaseDate: nextRoundDate,
                  region: 'south_america',
                  fallbackTime: mIdx === 0 ? '16:00' : '15:00',
                }
              );
        fixtures.push({
          id: `sd_g${groupCode}_r${roundNum}_m${mIdx}`,
          round: roundNum,
          competition: 'serie_d',
          cupPhase: `${groupName} • Rodada ${roundNum}`,
          homeTeamId: groupSlice[hIdx].id,
          awayTeamId: groupSlice[aIdx].id,
          homeScore: null,
          awayScore: null,
          played: false,
          date: slot.date,
          time: slot.time,
        });
      });
    });
  }

  // Helper to push two-legged Série D knockout stage
  const pushTwoLeggedSerieDStage = (
    stagePrefix: string,
    cupPhaseLabel: string,
    tiesCount: number,
    idaRound: number,
    voltaRound: number,
    idaSlotIdx: number,
    voltaSlotIdx: number
  ) => {
    const idaDate = serieDDates[idaSlotIdx] || getRoundDate(idaRound, year).date;
    const voltaDate = serieDDates[voltaSlotIdx] || getRoundDate(voltaRound, year).date;
    const prevIdaDate = idaSlotIdx > 0 ? serieDDates[idaSlotIdx - 1] : undefined;
    const nextVoltaDate = voltaSlotIdx + 1 < serieDDates.length ? serieDDates[voltaSlotIdx + 1] : undefined;

    for (let i = 0; i < tiesCount; i++) {
      const idaId = tiesCount === 1 ? `${stagePrefix}_ida` : `${stagePrefix}_m${i}_ida`;
      const voltaId = tiesCount === 1 ? `${stagePrefix}_volta` : `${stagePrefix}_m${i}_volta`;
      const idaSlot =
        tiesCount === 1 || year === 2027
          ? { date: idaDate, time: i % 2 === 0 ? '16:00' : '15:00' }
          : assignVariedMatchDaySlot(idaDate, i, idaRound, 22, `serie_d_ko_${year}`, {
              minDate: firstOfficialDate,
              maxDate: finalOfficialDate,
              prevRoundBaseDate: prevIdaDate,
              nextRoundBaseDate: voltaDate,
              region: 'south_america',
              fallbackTime: '16:00',
            });
      const voltaSlot =
        tiesCount === 1 || year === 2027
          ? { date: voltaDate, time: i % 2 === 0 ? '16:00' : '15:00' }
          : assignVariedMatchDaySlot(voltaDate, i, voltaRound, 22, `serie_d_ko_${year}`, {
              minDate: firstOfficialDate,
              maxDate: finalOfficialDate,
              prevRoundBaseDate: idaDate,
              nextRoundBaseDate: nextVoltaDate,
              region: 'south_america',
              fallbackTime: '16:00',
            });

      fixtures.push({
        id: idaId,
        round: idaRound,
        competition: 'serie_d',
        cupPhase: cupPhaseLabel,
        leg: 1,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: idaSlot.date,
        time: idaSlot.time,
      });
      fixtures.push({
        id: voltaId,
        round: voltaRound,
        competition: 'serie_d',
        cupPhase: cupPhaseLabel,
        leg: 2,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: voltaSlot.date,
        time: voltaSlot.time,
      });
    }
  };

  // 2ª Fase (64 clubes = 32 confrontos), 3ª Fase (16), Oitavas (8), Quartas/Acesso (4), Semifinal (2), Grande Final (1)
  pushTwoLeggedSerieDStage('sd_f2', '2ª Fase', 32, 11, 12, 10, 11);
  pushTwoLeggedSerieDStage('sd_f3', '3ª Fase', 16, 13, 14, 12, 13);
  pushTwoLeggedSerieDStage('sd_oitavas', 'Oitavas de Final', 8, 15, 16, 14, 15);
  pushTwoLeggedSerieDStage('sd_quartas', 'Quartas de Final (Valendo Acesso)', 4, 17, 18, 16, 17);
  pushTwoLeggedSerieDStage('sd_semi', 'Semifinal', 2, 19, 20, 18, 19);
  pushTwoLeggedSerieDStage('sd_final', 'Grande Final da Série D', 1, 21, 22, 20, 21);

  return { fixtures, standings };
}

/**
 * Generates Copa do Brasil (Regulamento Oficial CBF):
 * - 2027+ (128 clubes em 9 fases — Documento Oficial CBF 2027):
 *   - 1ª Fase: 40 clubes (20 jogos únicos -> 20 classificados)
 *   - 2ª Fase: 80 clubes = 60 estreantes + 20 da 1ª Fase (40 jogos únicos -> 40 classificados)
 *   - 3ª Fase: 48 clubes = 8 estreantes (6 Critério 2 + 2 melhores Estaduais) + 40 da 2ª Fase (24 jogos únicos -> 24 classificados)
 *   - 4ª Fase: 24 clubes (12 jogos únicos -> 12 classificados)
 *   - 5ª Fase: 32 clubes = 20 clubes da Série A + 12 da 4ª Fase (16 confrontos de ida e volta -> 16 classificados)
 *   - Oitavas (16 -> 8), Quartas (8 -> 4), Semifinal (4 -> 2), Grande Final (Jogo Único em campo neutro)
 * - 2026 (126 clubes em 9 fases): 28 na 1ª Fase + 74 na 2ª Fase + 4 na 3ª Fase + 20 da Série A na 5ª Fase.
 */
// Critério 1 — 20 clubes da Série A 2027 (entram direto na 5ª Fase)
export const COPA_BRASIL_2027_SERIE_A_IDS: string[] = [
  'pal', 'cor', 'sao', 'san', 'rbb', 'mir', 'nov', // SP (7)
  'fla', 'vas', 'flu',                             // RJ (3)
  'cam', 'cru',                                    // MG (2)
  'gre', 'juv',                                    // RS (2)
  'cap', 'cfc',                                    // PR (2)
  'bah', 'vit',                                    // BA (2)
  'for',                                           // CE (1 - promovido da Série B)
  'vil',                                           // GO (1 - promovido da Série B)
];

// 8 clubes que entram direto na 3ª Fase (campeões Série C/D, Copas Regionais e 2 melhores da Série B sem acesso)
export const COPA_BRASIL_2027_PHASE3_IDS: string[] = [
  'spo', // Sport (PE) - Copa do Nordeste
  'pay', // Paysandu (PA) - Copa Verde
  'ana', // Anápolis (GO) - Copa Centro-Oeste
  'ava', // Avaí (SC) - Copa Sul-Sudeste
  'mga', // Maringá (PR) - Brasileiro Série C
  'ube', // Uberlândia (MG) - Brasileiro Série D
  'cri', // Criciúma (SC) - Série B 2026 sem acesso
  'acg', // Atlético-GO (GO) - Série B 2026 sem acesso
];

// 60 clubes oficiais que entram direto na 2ª Fase (CBF 2027 — inclui Botafogo, Internacional, Chapecoense e Remo)
export const COPA_BRASIL_2027_PHASE2_IDS: string[] = [
  // SP (3)
  'bsp', 'gua', 'por',
  // RJ (3)
  'bot', 'vre', 'nig',
  // MG (3)
  'ame', 'tom', 'pou',
  // RS (4)
  'int', 'ypi', 'cax', 'rs_slu',
  // PR (3)
  'ope', 'lon', 'azu',
  // SC (2)
  'cha', 'bar',
  // BA (2)
  'jac', 'jua',
  // GO (1)
  'goi',
  // CE (3)
  'cea', 'flo', 'fer',
  // PE (3)
  'nau', 'ret', 'stc',
  // PA (1)
  'rem',
  // AL (3)
  'crb', 'csa', 'asa',
  // MT (2)
  'cui', 'mix',
  // AM (4)
  'ama', 'man', 'est_am_pri', 'nam',
  // SE (3)
  'con', 'ita', 'ser',
  // PB (3)
  'bpb', 'sou', 'trz',
  // MA (3)
  'sam', 'mar', 'est_ma_iad',
  // RN (2)
  'abc', 'arn',
  // DF (2)
  'cei', 'gam',
  // PI (2)
  'pi_flu', 'pi_pia',
  // ES (1)
  'est_es_pno',
  // AC (1)
  'ac_scr',
  // TO (1)
  'toc',
  // RO (1)
  'est_ro_gua',
  // RR (2)
  'srr', 'est_rr_gas',
  // MS (1)
  'oms',
  // AP (1)
  'est_ap_san',
];

// 20 confrontos oficiais sorteados pela CBF/EY para a 1ª Fase da Copa do Brasil 2027 (Mandante x Visitante)
export const COPA_BRASIL_2027_PHASE1_MATCHUPS: Array<[string, string]> = [
  ['pba', 'es_vit'],          // Jogo 1: Porto-BA x Vitória-ES
  ['est_ro_ji', 'est_ac_gal'], // Jogo 2: Ji-Paraná-RO x Galvez-AC
  ['est_to_gup', 'luv'],      // Jogo 3: Gurupi-TO x Luverdense-MT
  ['est_ro_ari', 'rba'],      // Jogo 4: Rondoniense-RO x Rio Branco-AC
  ['ap_sjo', 'cst'],          // Jogo 5: São José-AP x Castanhal-PA
  ['dec', 'ce_ica'],          // Jogo 6: Decisão-PE x Icasa-CE
  ['est_ap_ora', 'cmt'],      // Jogo 7: Oratório-AP x Cametá-PA
  ['rn_pot', 'est_al_cse'],   // Jogo 8: Potiguar-RN x CSE-AL
  ['est_rr_bar', 'abe'],      // Jogo 9: Baré-RR x Agro-GO
  ['est_to_uni', 'mt_ssi'],   // Jogo 10: União-TO x Sport Sinop-MT
  ['nha', 'prc'],             // Jogo 11: Novo Hamburgo-RS x Paraná-PR
  ['est_pa_cap', 'est_pi_cap'], // Jogo 12: Capitão Poço-PA x Atlético-PI
  ['jeq', 'mg_nor'],          // Jogo 13: Jequié-BA x North-MG
  ['ms_bat', 'sp_cap'],       // Jogo 14: Bataguassu-MS x Capivariano-SP
  ['est_df_sob', 'anp'],      // Jogo 15: Sobradinho-DF x Anapolina-GO
  ['est_es_ser', 'mad'],      // Jogo 16: Serra-ES x Madureira-RJ
  ['est_ms_nav', 'sjs'],      // Jogo 17: Naviraiense-MS x São Joseense-PR
  ['rj_ban', 'sp_usj'],       // Jogo 18: Bangu-RJ x União São João-SP
  ['boa', 'urt'],             // Jogo 19: Boavista-RJ x URT-MG
  ['mdi', 'sp_pri'],          // Jogo 20: Marcílio Dias-SC x Primavera-SP
];

// 40 clubes oficiais que entram na 1ª Fase (CBF 2027)
export const COPA_BRASIL_2027_PHASE1_IDS: string[] = COPA_BRASIL_2027_PHASE1_MATCHUPS.flat();

// Todos os 102 clubes classificados pelo Critério 3 (Competições Estaduais) em 2027
export const COPA_BRASIL_2027_ESTADUAIS_IDS: string[] = [
  'cri',
  'acg',
  ...COPA_BRASIL_2027_PHASE2_IDS,
  ...COPA_BRASIL_2027_PHASE1_IDS,
];

export function generateCopaBrasilFixtures(
  clubs: Club[],
  year: number = 2026,
  explicitStateQualifiedIds?: string[],
  regionalChampIds?: string[]
): Fixture[] {
  const fixtures: Fixture[] = [];
  const clubById = new Map<string, Club>(clubs.map((c) => [c.id, c]));
  const divisionRank: Record<string, number> = { A: 1, B: 2, C: 3, D: 4, EST: 5 };

  const rankBrClub = (a: Club, b: Club) => {
    const dDiff = (divisionRank[a.division] || 5) - (divisionRank[b.division] || 5);
    if (dDiff !== 0) return dDiff;
    if (b.reputation !== a.reputation) return b.reputation - a.reputation;
    return b.stadium.capacity - a.stadium.capacity;
  };

  const allBrClubs = clubs
    .filter((c) => ['A', 'B', 'C', 'D', 'EST'].includes(c.division))
    .sort(rankBrClub);

  // 2027+ (Oficial CBF): 128 clubes = 40 na 1ª Fase (20 jogos -> 20) + 60 na 2ª Fase (80 clubes / 40 jogos -> 40)
  //        + 8 na 3ª Fase (48 clubes / 24 jogos -> 24) -> 4ª Fase (24 clubes / 12 jogos -> 12)
  //        + 20 Série A na 5ª Fase (32 clubes / 16 ida e volta) -> Oitavas -> Quartas -> Semifinal -> Final Única
  // 2026:  126 clubes (28 F1 + 74 F2 + 4 F3 + 20 Série A)
  const is128ClubFormat = year >= 2027;
  const isOfficial2027Edition = year === 2027;
  const phase3TargetCount = is128ClubFormat ? 8 : 4;
  const f1TiesCount = is128ClubFormat ? 20 : 14; // 40 clubes (20 jogos) em 2027+; 28 clubes (14 jogos) em 2026
  const phase2DirectSeedsCount = is128ClubFormat ? 60 : 74; // 60 + 20 = 80 (40 jogos) em 2027+; 74 + 14 = 88 (44 jogos) em 2026
  const f2DirectTiesCount = Math.floor((phase2DirectSeedsCount - f1TiesCount) / 2); // 20 em 2027+ (20+20=40 jogos); 30 em 2026 (14+30=44 jogos)
  const f3TotalTiesCount = 24; // Sempre 48 clubes (24 jogos únicos -> 24 classificados para a 4ª Fase)
  const statePoolTargetCount = phase2DirectSeedsCount + f1TiesCount * 2; // 100 (60 F2 + 40 F1) em 2027+; 102 (74 F2 + 28 F1) em 2026

  // 20 Série A clubs enter directly in 5ª Fase
  const serieASeeds: Club[] = [];
  const serieASeedSet = new Set<string>();
  if (isOfficial2027Edition) {
    for (const cid of COPA_BRASIL_2027_SERIE_A_IDS) {
      const c = clubById.get(cid);
      if (c && !serieASeedSet.has(c.id)) {
        serieASeeds.push(c);
        serieASeedSet.add(c.id);
      }
    }
  }
  for (const c of allBrClubs.filter((cl) => cl.division === 'A')) {
    if (serieASeeds.length >= 20) break;
    if (!serieASeedSet.has(c.id)) {
      serieASeeds.push(c);
      serieASeedSet.add(c.id);
    }
  }
  serieASeeds.sort(rankBrClub);

  // Entrantes da 3ª Fase:
  // - 2027 oficial: exatamente os 8 clubes da tabela CBF (6 do Critério 2 + Criciúma e Atlético-GO)
  // - 2028+ dinâmico: 6 campeões regionais/C/D (Critério 2) + 2 melhores ranqueados dos 102 Estaduais = 8 clubes
  // - 2026: 4 campeões regionais/divisões
  const phase3Seeds: Club[] = [];
  const phase3Set = new Set<string>();
  const initialPhase3Cap = isOfficial2027Edition ? 8 : is128ClubFormat ? 6 : 4;
  const defaultPhase3Candidates = isOfficial2027Edition
    ? [...COPA_BRASIL_2027_PHASE3_IDS]
    : [
        ...(regionalChampIds || []),
        'spo',
        'pay',
        'ana',
        'ava',
        'mga',
        'ube',
        'cri',
        'acg',
        'for',
        'pon',
        'bar',
        'goi',
      ];
  for (const cid of defaultPhase3Candidates) {
    if (phase3Seeds.length >= initialPhase3Cap) break;
    const c = clubById.get(cid);
    if (c && !serieASeedSet.has(c.id) && !phase3Set.has(c.id)) {
      phase3Seeds.push(c);
      phase3Set.add(c.id);
    }
  }
  for (const c of allBrClubs) {
    if (phase3Seeds.length >= initialPhase3Cap) break;
    if (!serieASeedSet.has(c.id) && !phase3Set.has(c.id)) {
      phase3Seeds.push(c);
      phase3Set.add(c.id);
    }
  }

  let phase2Seeds: Club[] = [];
  let phase1Clubs: Club[] = [];

  if (isOfficial2027Edition) {
    // Distribuição 100% fiel ao documento oficial CBF 2027 (60 na 2ª Fase + 40 na 1ª Fase)
    const usedIds = new Set<string>([...serieASeedSet, ...phase3Set]);
    for (const cid of COPA_BRASIL_2027_PHASE2_IDS) {
      if (phase2Seeds.length >= phase2DirectSeedsCount) break;
      const c = clubById.get(cid);
      if (c && !usedIds.has(c.id)) {
        phase2Seeds.push(c);
        usedIds.add(c.id);
      }
    }
    for (const cid of COPA_BRASIL_2027_PHASE1_IDS) {
      if (phase1Clubs.length >= f1TiesCount * 2) break;
      const c = clubById.get(cid);
      if (c && !usedIds.has(c.id)) {
        phase1Clubs.push(c);
        usedIds.add(c.id);
      }
    }
    // Fallback de segurança caso algum clube tenha sido removido
    for (const cand of allBrClubs) {
      if (usedIds.has(cand.id)) continue;
      if (phase2Seeds.length < phase2DirectSeedsCount) {
        phase2Seeds.push(cand);
        usedIds.add(cand.id);
      } else if (phase1Clubs.length < f1TiesCount * 2) {
        phase1Clubs.push(cand);
        usedIds.add(cand.id);
      } else {
        break;
      }
    }
    phase2Seeds.sort(rankBrClub);
  } else {
    const stateQuotaTotal = 102;
    const stateQualifiedPool: Club[] = [];
    const statePoolSet = new Set<string>();
    const addStateQualifier = (c?: Club) => {
      if (!c) return false;
      if (serieASeedSet.has(c.id) || phase3Set.has(c.id) || statePoolSet.has(c.id)) return false;
      stateQualifiedPool.push(c);
      statePoolSet.add(c.id);
      return true;
    };

    if (explicitStateQualifiedIds && explicitStateQualifiedIds.length >= 20) {
      // Full 27-state qualification list from previous season's Campeonatos Estaduais
      for (const qId of explicitStateQualifiedIds) {
        if (stateQualifiedPool.length >= stateQuotaTotal) break;
        addStateQualifier(clubById.get(qId));
      }
    }

    // Fill per-UF CBF quotas across the 27 Federations if still under stateQuotaTotal
    if (stateQualifiedPool.length < stateQuotaTotal) {
      const legacyRnTop3 =
        explicitStateQualifiedIds &&
        explicitStateQualifiedIds.length > 0 &&
        explicitStateQualifiedIds.length < 20
          ? explicitStateQualifiedIds.slice(0, 3)
          : ['abc', 'arn', 'rn_pot'];

      for (const cfg of ESTADUAIS_2026_CONFIG) {
        const alreadyFromUf = stateQualifiedPool.filter((c) => c.state === cfg.uf).length;
        let needed = Math.max(0, cfg.copaBrasilSpots - alreadyFromUf);
        if (needed === 0) continue;

        if (cfg.uf === 'RN') {
          for (const rnId of legacyRnTop3) {
            if (needed <= 0) break;
            if (addStateQualifier(clubById.get(rnId))) needed -= 1;
          }
        }

        const ufCandidates = [
          ...cfg.defaultClubIds.map((id) => clubById.get(id)).filter((c): c is Club => Boolean(c)),
          ...allBrClubs.filter((c) => c.state === cfg.uf),
        ].sort(rankBrClub);

        for (const cand of ufCandidates) {
          if (needed <= 0 || stateQualifiedPool.length >= stateQuotaTotal) break;
          if (addStateQualifier(cand)) {
            needed -= 1;
          }
        }
      }

      // Top up to exact stateQuotaTotal (102)
      for (const cand of allBrClubs) {
        if (stateQualifiedPool.length >= stateQuotaTotal) break;
        addStateQualifier(cand);
      }
    }

    const orderedQualifiers = [...stateQualifiedPool].slice(0, stateQuotaTotal).sort(rankBrClub);
    // Em 2028+ (128 clubes), os 2 melhores ranqueados entre os 102 Estaduais completam as 8 vagas da 3ª Fase
    let remainingStartIdx = 0;
    while (phase3Seeds.length < phase3TargetCount && remainingStartIdx < orderedQualifiers.length) {
      const topStateClub = orderedQualifiers[remainingStartIdx++];
      if (!phase3Set.has(topStateClub.id)) {
        phase3Seeds.push(topStateClub);
        phase3Set.add(topStateClub.id);
      }
    }
    const remainingForF2AndF1 = orderedQualifiers.slice(
      remainingStartIdx,
      remainingStartIdx + statePoolTargetCount
    );
    phase2Seeds = remainingForF2AndF1.slice(0, phase2DirectSeedsCount);
    phase1Clubs = remainingForF2AndF1.slice(phase2DirectSeedsCount, statePoolTargetCount);
  }

  // Ensure user's Brazilian club in A/B/C/D participates in dynamic seasons (2026 / 2028+) if ranked just outside quota
  const isAlreadyInCdb = (clubId: string) =>
    serieASeedSet.has(clubId) ||
    phase3Set.has(clubId) ||
    phase2Seeds.some((c) => c.id === clubId) ||
    phase1Clubs.some((c) => c.id === clubId);

  const userBrClub = allBrClubs.find(
    (c) => c.isUser && ['A', 'B', 'C', 'D'].includes(c.division)
  );
  if (!isOfficial2027Edition && userBrClub && !isAlreadyInCdb(userBrClub.id) && phase1Clubs.length > 0) {
    phase1Clubs[phase1Clubs.length - 1] = userBrClub;
  }

  if (!isOfficial2027Edition) {
    phase1Clubs = shuffleItems(phase1Clubs);
    phase2Seeds = shuffleItems(phase2Seeds);
    phase3Seeds.splice(0, phase3Seeds.length, ...shuffleItems(phase3Seeds));
    serieASeeds.splice(0, serieASeeds.length, ...shuffleItems(serieASeeds));
  }

  const cdbDates = getCopaBrasilScheduleDates(year);

  const minCdbDate = year === 2027 ? addDays(cdbDates.f1Date, -1) : getSeasonStartDate(year);
  const cdbSlot = (
    baseDate: string,
    matchIdx: number,
    roundNum: number,
    fallbackTime: string,
    forcedDayOffset?: number
  ) => {
    if (year === 2027) {
      const [y, m, d] = baseDate.split('-').map(Number);
      const baseDow = new Date(y, m - 1, d).getDay();
      let offset = 0;
      if (forcedDayOffset !== undefined) {
        offset = forcedDayOffset;
      } else if (baseDow === 3) {
        // Fases de meio de semana: distribui jogos entre Terça (-1), Quarta (0) e Quinta (+1)
        const midweekOffsets = [0, -1, 1];
        offset = midweekOffsets[matchIdx % 3];
      } else if (baseDow === 0) {
        // Fases de fim de semana: distribui jogos entre Sábado (-1) e Domingo (0)
        offset = matchIdx % 2 === 0 ? -1 : 0;
      }
      const scheduledDate = offset === 0 ? baseDate : addDays(baseDate, offset);
      const [sy, sm, sd] = scheduledDate.split('-').map(Number);
      const dow = new Date(sy, sm - 1, sd).getDay();
      // Sábado/Domingo: 16:00 / 18:30; Terça/Quarta/Quinta: 19:30 / 21:30
      const safeTime =
        dow === 0 || dow === 6
          ? Math.floor(matchIdx / 2) % 2 === 0
            ? '16:00'
            : '18:30'
          : dow === 2 || dow === 3 || dow === 4
          ? Math.floor(matchIdx / 3) % 2 === 0
            ? '19:30'
            : '21:30'
          : fallbackTime;
      return { date: scheduledDate, time: safeTime };
    }
    return assignVariedMatchDaySlot(baseDate, matchIdx, roundNum, 99, `copa_brasil_${year}`, {
      keepLastRoundSimultaneous: false,
      allowFridayMonday: false,
      minDate: minCdbDate,
      maxDate: `${year}-12-15`,
      region: 'south_america',
      fallbackTime,
    });
  };

  // 1ª Fase — 20 jogos únicos (40 clubes -> 20 avançam) em 2027+; 14 jogos (28 clubes) em 2026
  const f1Date = cdbDates.f1Date;
  for (let i = 0; i < f1TiesCount; i++) {
    const officialMatchup = isOfficial2027Edition ? COPA_BRASIL_2027_PHASE1_MATCHUPS[i] : undefined;
    const homeId = officialMatchup
      ? (clubById.has(officialMatchup[0]) ? officialMatchup[0] : phase1Clubs[i * 2]?.id || 'tbd')
      : (phase1Clubs[phase1Clubs.length - 1 - i]?.id || 'tbd');
    const awayId = officialMatchup
      ? (clubById.has(officialMatchup[1]) ? officialMatchup[1] : phase1Clubs[i * 2 + 1]?.id || 'tbd')
      : (phase1Clubs[i]?.id || 'tbd');
    const slot = cdbSlot(f1Date, i, 1, i % 2 === 0 ? '19:30' : '20:30');
    fixtures.push({
      id: `cdb_f1_m${i}`,
      round: 1,
      competition: 'copa_brasil',
      cupPhase: '1ª Fase',
      homeTeamId: homeId,
      awayTeamId: awayId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: slot.date,
      time: slot.time,
    });
  }

  // 2ª Fase — 40 jogos únicos (80 clubes = 60 estreantes + 20 vencedores da 1ª Fase -> 40 avançam) em 2027+; 44 jogos em 2026
  const f2Date = cdbDates.f2Date;
  for (let i = 0; i < f1TiesCount; i++) {
    const slot = cdbSlot(f2Date, i, 2, i % 2 === 0 ? '19:30' : '21:30');
    fixtures.push({
      id: `cdb_f2_m${i}`,
      round: 2,
      competition: 'copa_brasil',
      cupPhase: '2ª Fase',
      homeTeamId: phase2Seeds[i]?.id || 'tbd',
      awayTeamId: 'tbd', // Winner of cdb_f1_m{i}
      homeScore: null,
      awayScore: null,
      played: false,
      date: slot.date,
      time: slot.time,
    });
  }
  for (let j = 0; j < f2DirectTiesCount; j++) {
    const mIdx = f1TiesCount + j;
    const clubHome = phase2Seeds[phase2DirectSeedsCount - 1 - j]?.id || 'tbd';
    const clubAway = phase2Seeds[f1TiesCount + j]?.id || 'tbd';
    const slot = cdbSlot(f2Date, mIdx, 2, j % 2 === 0 ? '19:30' : '21:30');
    fixtures.push({
      id: `cdb_f2_m${mIdx}`,
      round: 2,
      competition: 'copa_brasil',
      cupPhase: '2ª Fase',
      homeTeamId: clubHome,
      awayTeamId: clubAway,
      homeScore: null,
      awayScore: null,
      played: false,
      date: slot.date,
      time: slot.time,
    });
  }

  // 3ª Fase — 24 jogos únicos (48 clubes = 8 estreantes + 40 vencedores da 2ª Fase em 2027+; 4 + 44 em 2026 -> 24 avançam)
  const f3Date = cdbDates.f3Date;
  const f3PairTiesCount = f3TotalTiesCount - phase3TargetCount; // 16 em 2027+, 20 em 2026
  for (let i = 0; i < phase3TargetCount; i++) {
    const forcedOffset = year === 2027 && phase3Seeds[i]?.id === 'pay' ? 0 : undefined;
    const slot = cdbSlot(f3Date, i, 3, '20:00', forcedOffset);
    fixtures.push({
      id: `cdb_f3_m${i}`,
      round: 3,
      competition: 'copa_brasil',
      cupPhase: '3ª Fase',
      homeTeamId: phase3Seeds[i]?.id || 'tbd',
      awayTeamId: 'tbd', // Winner of cdb_f2_m{i}
      homeScore: null,
      awayScore: null,
      played: false,
      date: slot.date,
      time: slot.time,
    });
  }
  for (let k = 0; k < f3PairTiesCount; k++) {
    const mIdx = phase3TargetCount + k;
    const slot = cdbSlot(f3Date, mIdx, 3, k % 2 === 0 ? '19:30' : '21:30');
    fixtures.push({
      id: `cdb_f3_m${mIdx}`,
      round: 3,
      competition: 'copa_brasil',
      cupPhase: '3ª Fase',
      homeTeamId: 'tbd', // Winner of cdb_f2_m{phase3TargetCount + k*2}
      awayTeamId: 'tbd', // Winner of cdb_f2_m{phase3TargetCount + k*2 + 1}
      homeScore: null,
      awayScore: null,
      played: false,
      date: slot.date,
      time: slot.time,
    });
  }

  // 4ª Fase — 12 jogos únicos (24 vencedores da 3ª Fase -> 12 classificados para a 5ª Fase; sem Play-in!)
  const roundOffset = 0;
  const f4Date = cdbDates.f4Date;
  for (let i = 0; i < 12; i++) {
    const slot = cdbSlot(f4Date, i, 4 + roundOffset, i % 2 === 0 ? '19:30' : '21:30');
    fixtures.push({
      id: `cdb_f4_m${i}`,
      round: 4 + roundOffset,
      competition: 'copa_brasil',
      cupPhase: '4ª Fase',
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: slot.date,
      time: slot.time,
    });
  }

  // 5ª Fase — 16 two-legged ties (20 Série A clubs + 12 winners from 4ª Fase = 32 clubs)
  // Em 2027, calendário oficial CBF divide em 2 janelas: Ida 24/02 & 17/03, Volta 03/03 & 21/04
  const getF5Dates = (tieIdx: number) => {
    const useSecondWindow = tieIdx >= 8 && Boolean(cdbDates.f5IdaDate2 && cdbDates.f5VoltaDate2);
    return {
      ida: useSecondWindow ? cdbDates.f5IdaDate2! : cdbDates.f5IdaDate,
      volta: useSecondWindow ? cdbDates.f5VoltaDate2! : cdbDates.f5VoltaDate,
    };
  };
  for (let i = 0; i < 12; i++) {
    const serieAClubId = serieASeeds[i]?.id || 'tbd';
    const d5 = getF5Dates(i);
    const idaSlot = cdbSlot(d5.ida, i, 5 + roundOffset, '21:30');
    const voltaSlot = cdbSlot(d5.volta, i, 6 + roundOffset, '21:30');
    fixtures.push({
      id: `cdb_f5_m${i}_ida`,
      round: 5 + roundOffset,
      competition: 'copa_brasil',
      cupPhase: '5ª Fase',
      leg: 1,
      homeTeamId: 'tbd', // Winner of cdb_f4_m{i}
      awayTeamId: serieAClubId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: idaSlot.date,
      time: idaSlot.time,
    });
    fixtures.push({
      id: `cdb_f5_m${i}_volta`,
      round: 6 + roundOffset,
      competition: 'copa_brasil',
      cupPhase: '5ª Fase',
      leg: 2,
      homeTeamId: serieAClubId,
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: voltaSlot.date,
      time: voltaSlot.time,
    });
  }
  for (let k = 0; k < 4; k++) {
    const mIdx = 12 + k;
    const clubPot1 = serieASeeds[12 + k]?.id || 'tbd';
    const clubPot2 = serieASeeds[19 - k]?.id || 'tbd';
    const d5 = getF5Dates(mIdx);
    const idaSlot = cdbSlot(d5.ida, mIdx, 5 + roundOffset, '21:30');
    const voltaSlot = cdbSlot(d5.volta, mIdx, 6 + roundOffset, '21:30');
    fixtures.push({
      id: `cdb_f5_m${mIdx}_ida`,
      round: 5 + roundOffset,
      competition: 'copa_brasil',
      cupPhase: '5ª Fase',
      leg: 1,
      homeTeamId: clubPot2,
      awayTeamId: clubPot1,
      homeScore: null,
      awayScore: null,
      played: false,
      date: idaSlot.date,
      time: idaSlot.time,
    });
    fixtures.push({
      id: `cdb_f5_m${mIdx}_volta`,
      round: 6 + roundOffset,
      competition: 'copa_brasil',
      cupPhase: '5ª Fase',
      leg: 2,
      homeTeamId: clubPot1,
      awayTeamId: clubPot2,
      homeScore: null,
      awayScore: null,
      played: false,
      date: voltaSlot.date,
      time: voltaSlot.time,
    });
  }

  // Oitavas de Final — 8 two-legged ties (16 clubs)
  // Em 2027, calendário oficial CBF divide em 2 janelas: Ida 12/05 & 20/06, Volta 02/06 & 23/06
  for (let i = 0; i < 8; i++) {
    const useSecondWindow =
      i >= 4 && Boolean(cdbDates.oitavasIdaDate2 && cdbDates.oitavasVoltaDate2);
    const oitavasIdaDate = useSecondWindow ? cdbDates.oitavasIdaDate2! : cdbDates.oitavasIdaDate;
    const oitavasVoltaDate = useSecondWindow
      ? cdbDates.oitavasVoltaDate2!
      : cdbDates.oitavasVoltaDate;
    const idaSlot = cdbSlot(oitavasIdaDate, i, 7 + roundOffset, '21:30');
    // Na janela 2 das Oitavas (Ida Sáb 19/06 e Dom 20/06 -> Volta Ter 22/06, Qua 23/06, Qui 24/06),
    // garante mínimo de 3 dias de descanso entre ida e volta!
    const voltaForcedOffset =
      year === 2027 && useSecondWindow
        ? i === 4
          ? -1 // Ida Sáb 19/06 -> Volta Ter 22/06
          : i === 5 || i === 6
          ? 0 // Ida Dom 20/06 ou Sáb 19/06 -> Volta Qua 23/06
          : 1 // Ida Dom 20/06 -> Volta Qui 24/06
        : undefined;
    const voltaSlot = cdbSlot(oitavasVoltaDate, i, 8 + roundOffset, '21:30', voltaForcedOffset);
    fixtures.push({
      id: `cdb_oitavas_m${i}_ida`,
      round: 7 + roundOffset,
      competition: 'copa_brasil',
      cupPhase: 'Oitavas de Final',
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: idaSlot.date,
      time: idaSlot.time,
    });
    fixtures.push({
      id: `cdb_oitavas_m${i}_volta`,
      round: 8 + roundOffset,
      competition: 'copa_brasil',
      cupPhase: 'Oitavas de Final',
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: voltaSlot.date,
      time: voltaSlot.time,
    });
  }

  // Quartas de Final — 4 two-legged ties (8 clubs)
  const quartasIdaDate = cdbDates.quartasIdaDate;
  const quartasVoltaDate = cdbDates.quartasVoltaDate;
  for (let q = 0; q < 4; q++) {
    const idaSlot = cdbSlot(quartasIdaDate, q, 9 + roundOffset, '21:30');
    const voltaSlot = cdbSlot(quartasVoltaDate, q, 10 + roundOffset, '21:30');
    fixtures.push({
      id: `cdb_quartas_m${q}_ida`,
      round: 9 + roundOffset,
      competition: 'copa_brasil',
      cupPhase: 'Quartas de Final',
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: idaSlot.date,
      time: idaSlot.time,
    });
    fixtures.push({
      id: `cdb_quartas_m${q}_volta`,
      round: 10 + roundOffset,
      competition: 'copa_brasil',
      cupPhase: 'Quartas de Final',
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: voltaSlot.date,
      time: voltaSlot.time,
    });
  }

  // Semifinal — 2 two-legged ties (4 clubs) — Fim de semana (Sábado e Domingo) em 2027
  const semiIdaDate = cdbDates.semiIdaDate;
  const semiVoltaDate = cdbDates.semiVoltaDate;
  for (let s = 0; s < 2; s++) {
    const semiIdaSlot = cdbSlot(semiIdaDate, s, 11 + roundOffset, '21:45');
    const semiVoltaSlot = cdbSlot(semiVoltaDate, s, 12 + roundOffset, '21:45');
    fixtures.push({
      id: `cdb_semi_m${s}_ida`,
      round: 11 + roundOffset,
      competition: 'copa_brasil',
      cupPhase: 'Semifinal',
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: semiIdaSlot.date,
      time: year === 2027 ? (s === 0 ? '18:30' : '16:00') : semiIdaSlot.time,
    });
    fixtures.push({
      id: `cdb_semi_m${s}_volta`,
      round: 12 + roundOffset,
      competition: 'copa_brasil',
      cupPhase: 'Semifinal',
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: semiVoltaSlot.date,
      time: year === 2027 ? (s === 0 ? '18:30' : '16:00') : semiVoltaSlot.time,
    });
  }

  // Grande Final — Jogo Único (Regulamento Oficial CBF: 05/12/2027!)
  const finalUnicaDate = cdbDates.finalDate;
  fixtures.push({
    id: 'cdb_final_unica',
    round: 13 + roundOffset,
    competition: 'copa_brasil',
    cupPhase: 'Grande Final',
    homeTeamId: 'tbd',
    awayTeamId: 'tbd',
    homeScore: null,
    awayScore: null,
    played: false,
    stadiumName: 'Arena BRB Mané Garrincha (Final Única)',
    date: finalUnicaDate,
    time: '16:00',
  });

  return fixtures;
}

/**
 * Helper to build 32-club 8-group Continental Groups + Oitavas, Quartas, Semifinal & Single-Leg Final
 */
export function build32ClubContinentalCompetition(
  competition:
    | 'libertadores'
    | 'sulamericana'
    | 'champions_league'
    | 'europa_league'
    | 'conference_league'
    | 'copa_internacional',
  prefix: 'lib' | 'sula' | 'ucl' | 'uel' | 'uecl' | 'cint',
  groups: Record<string, string[]>,
  year: number,
  finalFixtureId: string,
  finalPhaseTitle: string,
  finalStadiumName: string,
  finalDate: string,
  defaultKickoffTime: string
): {
  fixtures: Fixture[];
  standings: Standing[];
} {
  const fixtures: Fixture[] = [];
  const standings: Standing[] = [];

  const conmebolSched = getConmebolContinentalScheduleDates(year);

  Object.entries(groups).forEach(([groupName, teams]) => {
    const validTeams = teams.filter(Boolean);
    validTeams.forEach((teamId) => {
      standings.push({
        teamId,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDifference: 0,
        points: 0,
        form: [],
        group: groupName,
      });
    });

    if (validTeams.length < 4) return;

    const matchPairs = [
      [
        [validTeams[0], validTeams[1]],
        [validTeams[2], validTeams[3]],
      ],
      [
        [validTeams[2], validTeams[0]],
        [validTeams[1], validTeams[3]],
      ],
      [
        [validTeams[0], validTeams[3]],
        [validTeams[1], validTeams[2]],
      ],
      [
        [validTeams[3], validTeams[0]],
        [validTeams[2], validTeams[1]],
      ],
      [
        [validTeams[0], validTeams[2]],
        [validTeams[3], validTeams[1]],
      ],
      [
        [validTeams[1], validTeams[0]],
        [validTeams[3], validTeams[2]],
      ],
    ];

    const pinConmebol2027 =
      year === 2027 && (competition === 'libertadores' || competition === 'sulamericana');
    const conmebol2027Cal =
      year === 2027 && competition === 'libertadores'
        ? LIBERTADORES_2027_CALENDAR
        : year === 2027 && competition === 'sulamericana'
        ? SULAMERICANA_2027_CALENDAR
        : undefined;
    const groupLetterOffset = groupName.charCodeAt(groupName.length - 1) || 0;
    matchPairs.forEach((pairs, rIdx) => {
      const roundWindow = conmebol2027Cal ? conmebol2027Cal.groupRoundDates[rIdx] : undefined;
      const dStr = conmebolSched.groupDates[rIdx] || getMidweekCupDate(6 + rIdx * 2, year);
      pairs.forEach(([h, a], mIdx) => {
        const slot = conmebol2027Cal && roundWindow
          ? {
              date: roundWindow[(groupLetterOffset + mIdx) % roundWindow.length],
              time: (mIdx + groupLetterOffset) % 2 === 0 ? '19:00' : '21:30',
            }
          : pinConmebol2027
          ? { date: dStr, time: (mIdx + groupLetterOffset) % 2 === 0 ? '19:00' : '21:00' }
          : assignVariedMatchDaySlot(
              dStr,
              mIdx + groupLetterOffset,
              rIdx + 1,
              6,
              `${competition}_${year}`,
              {
                keepLastRoundSimultaneous: true,
                allowFridayMonday: false,
                midweekDays: ['tue', 'wed', 'thu'],
                region: 'south_america',
                fallbackTime: defaultKickoffTime,
              }
            );
        fixtures.push({
          id: `${prefix}_${groupName}_r${rIdx + 1}_m${mIdx}`,
          round: rIdx + 1,
          competition,
          cupPhase: `${groupName} • Rodada ${rIdx + 1}`,
          homeTeamId: h,
          awayTeamId: a,
          homeScore: null,
          awayScore: null,
          played: false,
          date: slot.date,
          time: slot.time,
        });
      });
    });
  });

  const pinConmebolKo2027 =
    year === 2027 && (competition === 'libertadores' || competition === 'sulamericana');
  const conmebolKo2027Cal =
    year === 2027 && competition === 'libertadores'
      ? LIBERTADORES_2027_CALENDAR
      : year === 2027 && competition === 'sulamericana'
      ? SULAMERICANA_2027_CALENDAR
      : undefined;
  const isLibKo2027 = Boolean(conmebolKo2027Cal);
  const conmebolKoSlot = (
    baseDate: string,
    idx: number,
    roundNum: number,
    fallbackTime: string,
    windowDates?: readonly string[]
  ) =>
    isLibKo2027 && windowDates && windowDates.length > 0
      ? { date: windowDates[idx % windowDates.length], time: idx % 2 === 0 ? '19:00' : '21:30' }
      : pinConmebolKo2027
      ? { date: baseDate, time: idx % 2 === 0 ? '19:00' : '21:00' }
      : assignVariedMatchDaySlot(baseDate, idx, roundNum, 99, `${competition}_ko_${year}`, {
          keepLastRoundSimultaneous: false,
          allowFridayMonday: false,
          midweekDays: ['tue', 'wed', 'thu'],
          region: 'south_america',
          fallbackTime,
        });

  const hasPlayoffs = competition === 'sulamericana';
  const roundOffset = hasPlayoffs ? 2 : 0;

  if (hasPlayoffs) {
    // Playoffs da Sul-Americana — 8 confrontos de ida e volta (8 segundos colocados da Sul-Americana vs 8 terceiros colocados da Libertadores)
    const playoffIdaDate = conmebolSched.playoffIdaDate;
    const playoffVoltaDate = conmebolSched.playoffVoltaDate;
    for (let i = 0; i < 8; i++) {
      const idaSlot = conmebolKoSlot(
        playoffIdaDate,
        i,
        7,
        defaultKickoffTime,
        year === 2027 ? SULAMERICANA_2027_CALENDAR.playoffIdaDates : undefined
      );
      const voltaSlot = conmebolKoSlot(
        playoffVoltaDate,
        i,
        8,
        defaultKickoffTime,
        year === 2027 ? SULAMERICANA_2027_CALENDAR.playoffVoltaDates : undefined
      );
      fixtures.push({
        id: `${prefix}_playoffs_m${i}_ida`,
        round: 7,
        competition,
        cupPhase: 'Playoffs da Sul-Americana',
        leg: 1,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: idaSlot.date,
        time: idaSlot.time,
      });
      fixtures.push({
        id: `${prefix}_playoffs_m${i}_volta`,
        round: 8,
        competition,
        cupPhase: 'Playoffs da Sul-Americana',
        leg: 2,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: voltaSlot.date,
        time: voltaSlot.time,
      });
    }
  }

  // Oitavas de Final — 8 two-legged ties (16 clubs)
  const oitavasIdaDate = conmebolSched.oitavasIdaDate;
  const oitavasVoltaDate = conmebolSched.oitavasVoltaDate;
  for (let i = 0; i < 8; i++) {
    const idaSlot = conmebolKoSlot(
      oitavasIdaDate,
      i,
      7 + roundOffset,
      '21:30',
      isLibKo2027 ? LIBERTADORES_2027_CALENDAR.oitavasIdaDates : undefined
    );
    const voltaSlot = conmebolKoSlot(
      oitavasVoltaDate,
      i,
      8 + roundOffset,
      '21:30',
      isLibKo2027 ? LIBERTADORES_2027_CALENDAR.oitavasVoltaDates : undefined
    );
    fixtures.push({
      id: `${prefix}_oitavas_m${i}_ida`,
      round: 7 + roundOffset,
      competition,
      cupPhase: 'Oitavas de Final',
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: idaSlot.date,
      time: idaSlot.time,
    });
    fixtures.push({
      id: `${prefix}_oitavas_m${i}_volta`,
      round: 8 + roundOffset,
      competition,
      cupPhase: 'Oitavas de Final',
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: voltaSlot.date,
      time: voltaSlot.time,
    });
  }

  // Quartas de Final — 4 two-legged ties (8 clubs)
  const quartasIdaDate = conmebolSched.quartasIdaDate;
  const quartasVoltaDate = conmebolSched.quartasVoltaDate;
  for (let q = 0; q < 4; q++) {
    const idaSlot = conmebolKoSlot(
      quartasIdaDate,
      q,
      9 + roundOffset,
      '21:30',
      isLibKo2027 ? LIBERTADORES_2027_CALENDAR.quartasIdaDates : undefined
    );
    const voltaSlot = conmebolKoSlot(
      quartasVoltaDate,
      q,
      10 + roundOffset,
      '21:30',
      isLibKo2027 ? LIBERTADORES_2027_CALENDAR.quartasVoltaDates : undefined
    );
    fixtures.push({
      id: `${prefix}_quartas_m${q}_ida`,
      round: 9 + roundOffset,
      competition,
      cupPhase: 'Quartas de Final',
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: idaSlot.date,
      time: idaSlot.time,
    });
    fixtures.push({
      id: `${prefix}_quartas_m${q}_volta`,
      round: 10 + roundOffset,
      competition,
      cupPhase: 'Quartas de Final',
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: voltaSlot.date,
      time: voltaSlot.time,
    });
  }

  // Semifinal — 2 two-legged ties (4 clubs)
  const semiIdaDate = conmebolSched.semiIdaDate;
  const semiVoltaDate = conmebolSched.semiVoltaDate;
  const semiPhaseTitle =
    competition === 'libertadores'
      ? 'Semifinal da Glória Eterna'
      : competition === 'sulamericana'
      ? 'Semifinal Sul-Americana'
      : competition === 'copa_internacional'
      ? 'Semifinal da Champions Internacional'
      : competition === 'champions_league'
      ? 'Semifinal da Champions League'
      : competition === 'europa_league'
      ? 'Semifinal da Europa League'
      : 'Semifinal da Conference League';

  for (let s = 0; s < 2; s++) {
    const idaSlot = conmebolKoSlot(
      semiIdaDate,
      s,
      11 + roundOffset,
      defaultKickoffTime,
      isLibKo2027 ? LIBERTADORES_2027_CALENDAR.semiIdaDates : undefined
    );
    const voltaSlot = conmebolKoSlot(
      semiVoltaDate,
      s,
      12 + roundOffset,
      defaultKickoffTime,
      isLibKo2027 ? LIBERTADORES_2027_CALENDAR.semiVoltaDates : undefined
    );
    fixtures.push({
      id: `${prefix}_semi_${s + 1}_ida`,
      round: 11 + roundOffset,
      competition,
      cupPhase: semiPhaseTitle,
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: idaSlot.date,
      time: idaSlot.time,
    });
    fixtures.push({
      id: `${prefix}_semi_${s + 1}_volta`,
      round: 12 + roundOffset,
      competition,
      cupPhase: semiPhaseTitle,
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: voltaSlot.date,
      time: voltaSlot.time,
    });
  }

  // Grande Final — Jogo Único em Campo Neutro
  fixtures.push({
    id: finalFixtureId,
    round: 13 + roundOffset,
    competition,
    cupPhase: finalPhaseTitle,
    homeTeamId: 'tbd',
    awayTeamId: 'tbd',
    homeScore: null,
    awayScore: null,
    played: false,
    stadiumName: finalStadiumName,
    date: finalDate,
    time: '17:00',
  });

  return { fixtures, standings };
}

function buildDynamicContinentalPools(
  clubs: Club[],
  qualifiedLibBrIds?: string[],
  qualifiedSulaBrIds?: string[]
): {
  libTeams: string[];
  sulaTeams: string[];
} {
  const clubSet = new Set(clubs.map((c) => c.id));
  const saClubs = clubs
    .filter((c) => c.division === 'SA')
    .sort((a, b) => b.reputation - a.reputation || b.stadium.capacity - a.stadium.capacity);
  const serieAClubs = clubs
    .filter((c) => c.division === 'A')
    .sort((a, b) => b.reputation - a.reputation || b.stadium.capacity - a.stadium.capacity);

  const libBr = (
    qualifiedLibBrIds && qualifiedLibBrIds.length >= 5
      ? qualifiedLibBrIds.filter((id) => clubSet.has(id)).slice(0, 5)
      : serieAClubs.slice(0, 5).map((c) => c.id)
  );
  const libBrSet = new Set(libBr);

  const libSa = saClubs
    .filter((c) => !libBrSet.has(c.id))
    .slice(0, 32 - libBr.length)
    .map((c) => c.id);
  const libTeams = [...libBr, ...libSa];
  const libSet = new Set(libTeams);

  const sulaBrCandidates =
    qualifiedSulaBrIds && qualifiedSulaBrIds.length >= 4
      ? qualifiedSulaBrIds.filter((id) => clubSet.has(id) && !libSet.has(id)).slice(0, 4)
      : serieAClubs
          .filter((c) => !libSet.has(c.id))
          .slice(0, 4)
          .map((c) => c.id);
  const sulaBrSet = new Set(sulaBrCandidates);

  const sulaSa = saClubs
    .filter((c) => !libSet.has(c.id) && !sulaBrSet.has(c.id))
    .slice(0, 32 - sulaBrCandidates.length)
    .map((c) => c.id);
  const sulaTeams = [...sulaBrCandidates, ...sulaSa];

  // Fill any shortfall up to 32 with remaining clubs not in either tournament
  clubs.forEach((c) => {
    if (libTeams.length < 32 && !libTeams.includes(c.id) && !sulaTeams.includes(c.id)) {
      libTeams.push(c.id);
    } else if (sulaTeams.length < 32 && !libTeams.includes(c.id) && !sulaTeams.includes(c.id)) {
      sulaTeams.push(c.id);
    }
  });

  return { libTeams: libTeams.slice(0, 32), sulaTeams: sulaTeams.slice(0, 32) };
}

export interface LibertadoresPreliminaryConfig {
  direct28Ids: string[];
  phase2Ids: string[];
  phase1Ids: string[];
  libertadoresChampId?: string;
  sulamericanaChampId?: string;
  shufflePots?: boolean;
  fixedPots?: [string[], string[], string[], string[]];
  useOfficial2027Draw?: boolean;
}

/**
 * Gera os confrontos oficiais da Pré-Libertadores (19 clubes -> 4 vagas G1–G4 para o Pote 4 dos Grupos):
 * - 1ª Fase Preliminar (6 clubes -> 3 vencedores E1–E3): Pote 1 decide volta em casa, trava de país.
 * - 2ª Fase Preliminar (13 diretos + E1–E3 = 16 clubes -> 8 vencedores C1–C8): Pote 1 decide volta em casa, trava de país.
 * - 3ª Fase Preliminar (8 clubes -> 4 classificados G1–G4): chaveamento pré-definido (2027+: C1xC8, C2xC7, C3xC6, C4xC5; 2026: C1xC2..C7xC8),
 *   melhor ranqueado CONMEBOL decide a volta em casa.
 */
export function buildLibertadoresPreliminaryFixtures(params: {
  phase1Ids: string[];
  phase2Ids: string[];
  clubs: Club[];
  year: number;
  shuffle?: boolean;
  useOfficial2027Draw?: boolean;
}): {
  fixtures: Fixture[];
  phase1Draw: ReturnType<typeof drawLibertadoresPreliminaryPhase1>;
  phase2Draw: ReturnType<typeof drawLibertadoresPreliminaryPhase2>;
} {
  const { phase1Ids, phase2Ids, clubs, year, shuffle = false, useOfficial2027Draw = false } = params;
  const conmebolSched = getConmebolContinentalScheduleDates(year);
  const fixtures: Fixture[] = [];
  const clubIds = new Set(clubs.map((c) => c.id));

  const pinConmebol2027 = year === 2027;
  const preSlot = (
    baseDate: string,
    idx: number,
    roundNum: number,
    windowDates?: readonly string[]
  ) =>
    pinConmebol2027 && windowDates && windowDates.length > 0
      ? { date: windowDates[idx % windowDates.length], time: idx % 2 === 0 ? '19:00' : '21:30' }
      : pinConmebol2027
      ? { date: baseDate, time: idx % 2 === 0 ? '19:00' : '21:30' }
      : assignVariedMatchDaySlot(baseDate, idx, roundNum, 99, `libertadores_pre_${year}`, {
          keepLastRoundSimultaneous: false,
          allowFridayMonday: false,
          midweekDays: ['tue', 'wed', 'thu'],
          region: 'south_america',
          fallbackTime: '21:30',
        });

  const canUseOfficial2027 =
    year === 2027 &&
    useOfficial2027Draw &&
    OFFICIAL_LIBERTADORES_2027.phase1Ids.every((id) => clubIds.has(id)) &&
    OFFICIAL_LIBERTADORES_2027.phase2Direct13Ids.every((id) => clubIds.has(id));

  const phase1Draw = canUseOfficial2027
    ? {
        pot1: OFFICIAL_LIBERTADORES_2027.phase1Ties.map((t) => t.voltaHomeId),
        pot2: OFFICIAL_LIBERTADORES_2027.phase1Ties.map((t) => t.idaHomeId),
        ties: OFFICIAL_LIBERTADORES_2027.phase1Ties.map((t) => ({
          idaHomeId: t.idaHomeId,
          voltaHomeId: t.voltaHomeId,
        })),
      }
    : drawLibertadoresPreliminaryPhase1(phase1Ids, clubs, { shuffle });

  phase1Draw.ties.forEach((tie, idx) => {
    const officialTie = canUseOfficial2027 ? OFFICIAL_LIBERTADORES_2027.phase1Ties[idx] : undefined;
    const idaSlot = officialTie
      ? { date: officialTie.idaDate, time: officialTie.time }
      : preSlot(
          conmebolSched.pre1IdaDate,
          idx,
          1,
          LIBERTADORES_2027_CALENDAR.pre1IdaDates
        );
    const voltaSlot = officialTie
      ? { date: officialTie.voltaDate, time: officialTie.time }
      : preSlot(
          conmebolSched.pre1VoltaDate,
          idx,
          2,
          LIBERTADORES_2027_CALENDAR.pre1VoltaDates
        );
    const phase1Key = officialTie ? `Chave ${officialTie.key}` : `Chave E${idx + 1}`;
    fixtures.push({
      id: `lib_pre1_m${idx}_ida`,
      round: 1,
      competition: 'libertadores',
      cupPhase: 'Pré-Libertadores • 1ª Fase',
      groupName: phase1Key,
      leg: 1,
      homeTeamId: tie.idaHomeId,
      awayTeamId: tie.voltaHomeId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: idaSlot.date,
      time: idaSlot.time,
    });
    fixtures.push({
      id: `lib_pre1_m${idx}_volta`,
      round: 2,
      competition: 'libertadores',
      cupPhase: 'Pré-Libertadores • 1ª Fase',
      groupName: phase1Key,
      leg: 2,
      homeTeamId: tie.voltaHomeId,
      awayTeamId: tie.idaHomeId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: voltaSlot.date,
      time: voltaSlot.time,
    });
  });

  const phase2Draw = canUseOfficial2027
    ? {
        pot1: OFFICIAL_LIBERTADORES_2027.phase2Ties.map((t) => t.voltaHomeId),
        pot2: OFFICIAL_LIBERTADORES_2027.phase2Ties.map((t) => t.idaHomeId),
        ties: OFFICIAL_LIBERTADORES_2027.phase2Ties.map((t) => ({
          idaHomeId: t.idaHomeId,
          voltaHomeId: t.voltaHomeId,
        })),
      }
    : drawLibertadoresPreliminaryPhase2(phase2Ids, clubs, { shuffle });

  phase2Draw.ties.forEach((tie, idx) => {
    const officialTie = canUseOfficial2027 ? OFFICIAL_LIBERTADORES_2027.phase2Ties[idx] : undefined;
    const baseIdaSlot = preSlot(
      conmebolSched.pre2IdaDate,
      idx,
      3,
      LIBERTADORES_2027_CALENDAR.pre2IdaDates
    );
    const baseVoltaSlot = preSlot(
      conmebolSched.pre2VoltaDate,
      idx,
      4,
      LIBERTADORES_2027_CALENDAR.pre2VoltaDates
    );
    const idaSlot = officialTie
      ? { date: officialTie.idaDate, time: baseIdaSlot.time }
      : baseIdaSlot;
    const voltaSlot = officialTie
      ? { date: officialTie.voltaDate, time: baseVoltaSlot.time }
      : baseVoltaSlot;
    const phase2Key = `Chave C${idx + 1}`;
    fixtures.push({
      id: `lib_pre2_m${idx}_ida`,
      round: 3,
      competition: 'libertadores',
      cupPhase: 'Pré-Libertadores • 2ª Fase',
      groupName: phase2Key,
      leg: 1,
      homeTeamId: tie.idaHomeId,
      awayTeamId: tie.voltaHomeId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: idaSlot.date,
      time: idaSlot.time,
    });
    fixtures.push({
      id: `lib_pre2_m${idx}_volta`,
      round: 4,
      competition: 'libertadores',
      cupPhase: 'Pré-Libertadores • 2ª Fase',
      groupName: phase2Key,
      leg: 2,
      homeTeamId: tie.voltaHomeId,
      awayTeamId: tie.idaHomeId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: voltaSlot.date,
      time: voltaSlot.time,
    });
  });

  // 3ª Fase Preliminar: em 2027+ C1xC8 (G1), C2xC7 (G2), C3xC6 (G3), C4xC5 (G4); em 2026 C1xC2..C7xC8
  const pre3Pairings: ReadonlyArray<[number, number]> =
    year >= 2027
      ? LIB_PRE3_PAIRINGS_2027
      : [
          [0, 1],
          [2, 3],
          [4, 5],
          [6, 7],
        ];
  pre3Pairings.forEach(([idxA, idxB], i) => {
    const slotA = `TBD_LIB_PRE2_W${idxA}`;
    const slotB = `TBD_LIB_PRE2_W${idxB}`;
    const idaSlot = preSlot(
      conmebolSched.pre3IdaDate,
      i,
      5,
      LIBERTADORES_2027_CALENDAR.pre3IdaDates
    );
    const voltaSlot = preSlot(
      conmebolSched.pre3VoltaDate,
      i,
      6,
      LIBERTADORES_2027_CALENDAR.pre3VoltaDates
    );
    const phase3Key = `Vaga G${i + 1} (C${idxA + 1}×C${idxB + 1})`;
    fixtures.push({
      id: `lib_pre3_m${i}_ida`,
      round: 5,
      competition: 'libertadores',
      cupPhase: 'Pré-Libertadores • 3ª Fase',
      groupName: phase3Key,
      leg: 1,
      homeTeamId: slotB,
      awayTeamId: slotA,
      homeScore: null,
      awayScore: null,
      played: false,
      date: idaSlot.date,
      time: idaSlot.time,
    });
    fixtures.push({
      id: `lib_pre3_m${i}_volta`,
      round: 6,
      competition: 'libertadores',
      cupPhase: 'Pré-Libertadores • 3ª Fase',
      groupName: phase3Key,
      leg: 2,
      homeTeamId: slotA,
      awayTeamId: slotB,
      homeScore: null,
      awayScore: null,
      played: false,
      date: voltaSlot.date,
      time: voltaSlot.time,
    });
  });

  return { fixtures, phase1Draw, phase2Draw };
}

/**
 * Generates CONMEBOL Libertadores (47 clubes oficiais: 19 na Pré-Libertadores em 3 fases -> 4 vagas G1–G4
 * + 28 clubes diretos = 32 clubes em 8 grupos A–H sorteados por Potes do Ranking CONMEBOL + Oitavas, Quartas, Semifinal e Final Única).
 */
export function generateLibertadoresFixtures(
  clubs: Club[],
  year: number = 2026,
  qualifiedBrIds?: string[],
  explicitAll32QualifiedIds?: string[],
  defendingChampId?: string,
  preliminaryConfig?: LibertadoresPreliminaryConfig
): {
  fixtures: Fixture[];
  standings: Standing[];
} {
  const clubIds = new Set(clubs.map((c) => c.id));
  const groupLetters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

  let resolvedPreConfig = preliminaryConfig;

  const hasAllOfficial2027Clubs =
    year === 2027 &&
    OFFICIAL_LIBERTADORES_2027.phase1Ids.every((id) => clubIds.has(id)) &&
    OFFICIAL_LIBERTADORES_2027.phase2Direct13Ids.every((id) => clubIds.has(id)) &&
    OFFICIAL_LIBERTADORES_2027.direct28Ids.every((id) => clubIds.has(id));

  // Quando não há uma configuração explícita, usa o sorteio/potes oficiais de 2027 (se ano = 2027 e clubes disponíveis) ou calcula dinamicamente
  if (!resolvedPreConfig && (!explicitAll32QualifiedIds || explicitAll32QualifiedIds.length === 0)) {
    if (hasAllOfficial2027Clubs) {
      resolvedPreConfig = {
        direct28Ids: [...OFFICIAL_LIBERTADORES_2027.direct28Ids],
        phase2Ids: [...OFFICIAL_LIBERTADORES_2027.phase2Direct13Ids],
        phase1Ids: [...OFFICIAL_LIBERTADORES_2027.phase1Ids],
        libertadoresChampId: defendingChampId || 'pal',
        sulamericanaChampId: undefined,
        shufflePots: false,
        fixedPots: OFFICIAL_LIBERTADORES_2027.pots.map((p) => [...p]) as [
          string[],
          string[],
          string[],
          string[],
        ],
        useOfficial2027Draw: true,
      };
    } else {
      const defaultLibChamp = defendingChampId || (clubIds.has('pal') ? 'pal' : undefined);
      const defaultSulaChamp = clubIds.has('boc') ? 'boc' : undefined;
      const defaultCdbChamp = clubIds.has('pal') ? 'pal' : undefined;
      const defaultCdbRunnerUp = clubIds.has('fla') ? 'fla' : undefined;
      const autoQual = computeConmebolContinentalQualifiers({
        clubs,
        standingsA: [],
        libertadoresChampId: defaultLibChamp,
        sulamericanaChampId: defaultSulaChamp,
        copaBrasilChampId: defaultCdbChamp,
        copaBrasilRunnerUpId: defaultCdbRunnerUp,
        targetSeasonYear: year,
      });
      if (
        autoQual.libertadoresDirect28Ids.length === 28 &&
        autoQual.libertadoresPhase2Ids.length === 13 &&
        autoQual.libertadoresPhase1Ids.length === 6
      ) {
        resolvedPreConfig = {
          direct28Ids: autoQual.libertadoresDirect28Ids,
          phase2Ids: autoQual.libertadoresPhase2Ids,
          phase1Ids: autoQual.libertadoresPhase1Ids,
          libertadoresChampId: autoQual.libertadoresDefendingChampId || defendingChampId,
          sulamericanaChampId: autoQual.sulamericanaDefendingChampId,
          shufflePots: false,
        };
      }
    }
  }

  // Modo oficial completo (47 clubes: Pré-Libertadores 1ª/2ª/3ª Fase + Fase de Grupos com Potes CONMEBOL e G1–G4 no Pote 4)
  if (
    resolvedPreConfig &&
    resolvedPreConfig.direct28Ids.length >= 28 &&
    resolvedPreConfig.phase2Ids.length >= 13 &&
    resolvedPreConfig.phase1Ids.length >= 6
  ) {
    const preData = buildLibertadoresPreliminaryFixtures({
      phase1Ids: resolvedPreConfig.phase1Ids,
      phase2Ids: resolvedPreConfig.phase2Ids,
      clubs,
      year,
      shuffle: resolvedPreConfig.shufflePots,
      useOfficial2027Draw: resolvedPreConfig.useOfficial2027Draw ?? (year === 2027 && !resolvedPreConfig.shufflePots),
    });

    const seeded = seedLibertadoresGroupsWithConmebolPots({
      direct28Ids: resolvedPreConfig.direct28Ids,
      phase3Slots: ['TBD_LIB_G1', 'TBD_LIB_G2', 'TBD_LIB_G3', 'TBD_LIB_G4'],
      clubs,
      libertadoresChampId: resolvedPreConfig.libertadoresChampId || defendingChampId,
      sulamericanaChampId: resolvedPreConfig.sulamericanaChampId,
      shufflePots: resolvedPreConfig.shufflePots,
      fixedPots: resolvedPreConfig.fixedPots,
    });

    const groups: Record<string, string[]> = {};
    groupLetters.forEach((letter, idx) => {
      groups[`Grupo ${letter}`] = seeded.groups[idx] || [];
    });

    const { libertadoresFinalDate } = getContinentalFinalDates(year);
    const mainStage = build32ClubContinentalCompetition(
      'libertadores',
      'lib',
      groups,
      year,
      'lib_grande_final',
      'Grande Final da Glória Eterna',
      'Estádio Centenario (Montevidéu)',
      libertadoresFinalDate,
      '21:30'
    );

    // Desloca rodadas dos Grupos e Mata-Mata em +6 para seguir cronologicamente após as 6 datas da Pré-Libertadores
    const shiftedMainFixtures = mainStage.fixtures.map((f) => ({
      ...f,
      round: f.round + 6,
    }));

    return {
      fixtures: [...preData.fixtures, ...shiftedMainFixtures],
      standings: mainStage.standings,
    };
  }

  // Fallback de compatibilidade (32 clubes diretos)
  const allOfficial2026Available =
    year === 2026 &&
    (!explicitAll32QualifiedIds || explicitAll32QualifiedIds.length === 0) &&
    Object.values(OFFICIAL_LIBERTADORES_2026_GROUPS).every((grp) =>
      grp.every((id) => clubIds.has(id))
    );

  let groups: Record<string, string[]>;
  if (allOfficial2026Available) {
    groups = { ...OFFICIAL_LIBERTADORES_2026_GROUPS };
  } else if (explicitAll32QualifiedIds && explicitAll32QualifiedIds.length >= 32) {
    const validIds = explicitAll32QualifiedIds.filter((id) => clubIds.has(id));
    if (validIds.length >= 32) {
      const seededGroups = seedContinentalGroupsWithCountryProtection(
        validIds.slice(0, 32),
        clubs,
        defendingChampId
      );
      groups = {};
      groupLetters.forEach((letter, idx) => {
        groups[`Grupo ${letter}`] = seededGroups[idx] || [];
      });
    } else {
      const { libTeams } = buildDynamicContinentalPools(clubs, qualifiedBrIds);
      groups = {};
      groupLetters.forEach((letter, idx) => {
        groups[`Grupo ${letter}`] = [
          libTeams[idx],
          libTeams[8 + idx],
          libTeams[16 + idx],
          libTeams[24 + idx],
        ].filter(Boolean);
      });
    }
  } else {
    const { libTeams } = buildDynamicContinentalPools(clubs, qualifiedBrIds);
    groups = {};
    groupLetters.forEach((letter, idx) => {
      groups[`Grupo ${letter}`] = [
        libTeams[idx],
        libTeams[8 + idx],
        libTeams[16 + idx],
        libTeams[24 + idx],
      ].filter(Boolean);
    });
  }

  const { libertadoresFinalDate } = getContinentalFinalDates(year);
  return build32ClubContinentalCompetition(
    'libertadores',
    'lib',
    groups,
    year,
    'lib_grande_final',
    'Grande Final da Glória Eterna',
    'Estádio Centenario (Montevidéu)',
    libertadoresFinalDate,
    '21:30'
  );
}

export interface SulamericanaPreliminaryConfig {
  direct12Ids: string[];
  phase1ByCountry: Record<string, string[]>;
  shufflePots?: boolean;
  useOfficial2027Draw?: boolean;
}

/**
 * Gera a Primeira Fase eliminatória nacional da Copa Sul-Americana (32 clubes de 8 países -> 16 classificados):
 * - Confrontos dentro da própria federação (2 duelos por país).
 * - Em 2026: jogo único (1 rodada).
 * - A partir de 2027: jogos de ida e volta (2 rodadas; em 2027 o mando segue o sorteio de 17/12/2026).
 */
export function buildSulamericanaPreliminaryFixtures(params: {
  phase1ByCountry: Record<string, string[]>;
  clubs: Club[];
  year: number;
  shuffle?: boolean;
  useOfficial2027Draw?: boolean;
}): {
  fixtures: Fixture[];
  ties: ReturnType<typeof drawSulamericanaPreliminaryPhase1>;
  roundShift: number;
} {
  const { phase1ByCountry, clubs, year, shuffle = false, useOfficial2027Draw = false } = params;
  const conmebolSched = getConmebolContinentalScheduleDates(year);
  const clubIds = new Set(clubs.map((c) => c.id));
  const canUseOfficial2027 =
    year === 2027 &&
    useOfficial2027Draw &&
    OFFICIAL_SULAMERICANA_2027.phase1Ids.every((id) => clubIds.has(id));
  const ties: ReturnType<typeof drawSulamericanaPreliminaryPhase1> = canUseOfficial2027
    ? OFFICIAL_SULAMERICANA_2027.phase1Ties.map((t) => ({
        countryCode: t.countryCode,
        countryName: SULA_COUNTRY_CODE_TO_NAME[t.countryCode] || t.countryCode,
        tieIndexInCountry: t.tieIndexInCountry,
        slotId: `TBD_SULA_PRE1_${t.countryCode}_${t.tieIndexInCountry}`,
        idaHomeId: t.idaHomeId,
        voltaHomeId: t.voltaHomeId,
        referenceRankingScore: Math.max(
          OFFICIAL_SULAMERICANA_2027.officialRankingPoints2027[t.idaHomeId] ?? 0,
          OFFICIAL_SULAMERICANA_2027.officialRankingPoints2027[t.voltaHomeId] ?? 0
        ),
      }))
    : drawSulamericanaPreliminaryPhase1(phase1ByCountry, clubs, { shuffle });
  const fixtures: Fixture[] = [];
  const isTwoLegged = year >= 2027;

  const pinConmebol2027 = year === 2027;
  const preSlot = (
    baseDate: string,
    idx: number,
    roundNum: number,
    windowDates?: readonly string[]
  ) =>
    pinConmebol2027 && windowDates && windowDates.length > 0
      ? { date: windowDates[idx % windowDates.length], time: idx % 2 === 0 ? '19:00' : '21:30' }
      : pinConmebol2027
      ? { date: baseDate, time: idx % 2 === 0 ? '19:00' : '21:30' }
      : assignVariedMatchDaySlot(baseDate, idx, roundNum, 99, `sulamericana_pre_${year}`, {
          keepLastRoundSimultaneous: false,
          allowFridayMonday: false,
          midweekDays: ['tue', 'wed', 'thu'],
          region: 'south_america',
          fallbackTime: '19:30',
        });

  ties.forEach((tie, idx) => {
    if (isTwoLegged) {
      const idaSlot = preSlot(
        conmebolSched.pre3IdaDate,
        idx,
        1,
        SULAMERICANA_2027_CALENDAR.pre1IdaDates
      );
      const voltaSlot = preSlot(
        conmebolSched.pre3VoltaDate,
        idx,
        2,
        SULAMERICANA_2027_CALENDAR.pre1VoltaDates
      );
      fixtures.push({
        id: `sula_pre1_${tie.countryCode}_${tie.tieIndexInCountry}_ida`,
        round: 1,
        competition: 'sulamericana',
        cupPhase: '1ª Fase • Eliminatória Nacional',
        leg: 1,
        homeTeamId: tie.idaHomeId,
        awayTeamId: tie.voltaHomeId,
        homeScore: null,
        awayScore: null,
        played: false,
        date: idaSlot.date,
        time: idaSlot.time,
      });
      fixtures.push({
        id: `sula_pre1_${tie.countryCode}_${tie.tieIndexInCountry}_volta`,
        round: 2,
        competition: 'sulamericana',
        cupPhase: '1ª Fase • Eliminatória Nacional',
        leg: 2,
        homeTeamId: tie.voltaHomeId,
        awayTeamId: tie.idaHomeId,
        homeScore: null,
        awayScore: null,
        played: false,
        date: voltaSlot.date,
        time: voltaSlot.time,
      });
    } else {
      const singleSlot = preSlot(conmebolSched.pre3IdaDate, idx, 1);
      fixtures.push({
        id: `sula_pre1_${tie.countryCode}_${tie.tieIndexInCountry}`,
        round: 1,
        competition: 'sulamericana',
        cupPhase: '1ª Fase • Eliminatória Nacional',
        homeTeamId: tie.voltaHomeId,
        awayTeamId: tie.idaHomeId,
        homeScore: null,
        awayScore: null,
        played: false,
        date: singleSlot.date,
        time: singleSlot.time,
      });
    }
  });

  return { fixtures, ties, roundShift: isTwoLegged ? 2 : 1 };
}

/**
 * Generates CONMEBOL Sul-Americana (56 clubes oficiais: 32 na 1ª Fase nacional [8 países] -> 16 classificados
 * + 12 diretos de Brasil e Argentina + 4 eliminados da 3ª Fase da Libertadores = 32 clubes em 8 grupos A–H
 * com restrição absoluta de país + Playoffs [8 segundos Sula x 8 terceiros Libertadores] + Oitavas, Quartas, Semifinal e Final Única).
 */
export function generateSulamericanaFixtures(
  clubs: Club[],
  year: number = 2026,
  qualifiedBrIds?: string[],
  reservedLibertadoresBrIds?: string[],
  explicitAll32QualifiedIds?: string[],
  preliminaryConfig?: SulamericanaPreliminaryConfig
): {
  fixtures: Fixture[];
  standings: Standing[];
} {
  const clubIds = new Set(clubs.map((c) => c.id));
  const groupLetters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

  let resolvedPreConfig = preliminaryConfig;

  const canDefaultOfficial2027 =
    year === 2027 &&
    !resolvedPreConfig &&
    (!explicitAll32QualifiedIds || explicitAll32QualifiedIds.length === 0) &&
    OFFICIAL_SULAMERICANA_2027.direct12Ids.every((id) => clubIds.has(id)) &&
    OFFICIAL_SULAMERICANA_2027.phase1Ids.every((id) => clubIds.has(id));

  if (canDefaultOfficial2027) {
    resolvedPreConfig = {
      direct12Ids: [...OFFICIAL_SULAMERICANA_2027.direct12Ids],
      phase1ByCountry: { ...OFFICIAL_SULAMERICANA_2027.phase1ByCountry },
      shufflePots: false,
      useOfficial2027Draw: true,
    };
  }

  if (!resolvedPreConfig && (!explicitAll32QualifiedIds || explicitAll32QualifiedIds.length === 0)) {
    const defaultLibChamp = clubIds.has('pal') ? 'pal' : undefined;
    const defaultSulaChamp = clubIds.has('boc') ? 'boc' : undefined;
    const defaultCdbChamp = clubIds.has('pal') ? 'pal' : undefined;
    const defaultCdbRunnerUp = clubIds.has('fla') ? 'fla' : undefined;
    const autoQual = computeConmebolContinentalQualifiers({
      clubs,
      standingsA: [],
      libertadoresChampId: defaultLibChamp,
      sulamericanaChampId: defaultSulaChamp,
      copaBrasilChampId: defaultCdbChamp,
      copaBrasilRunnerUpId: defaultCdbRunnerUp,
      targetSeasonYear: year,
    });
    if (
      autoQual.sulamericanaDirect12Ids.length === 12 &&
      autoQual.sulamericanaPhase1Ids.length === 32
    ) {
      resolvedPreConfig = {
        direct12Ids: autoQual.sulamericanaDirect12Ids,
        phase1ByCountry: autoQual.sulamericanaPhase1ByCountry,
        shufflePots: false,
      };
    }
  }

  if (
    resolvedPreConfig &&
    resolvedPreConfig.direct12Ids.length >= 12 &&
    Object.values(resolvedPreConfig.phase1ByCountry).reduce((sum, arr) => sum + arr.length, 0) >= 32
  ) {
    const useOfficial2027 =
      year === 2027 &&
      Boolean(resolvedPreConfig.useOfficial2027Draw) &&
      OFFICIAL_SULAMERICANA_2027.phase1Ids.every((id) => clubIds.has(id));

    const preData = buildSulamericanaPreliminaryFixtures({
      phase1ByCountry: resolvedPreConfig.phase1ByCountry,
      clubs,
      year,
      shuffle: resolvedPreConfig.shufflePots,
      useOfficial2027Draw: useOfficial2027,
    });

    const seeded = seedSulamericanaGroupsWithConmebolPots({
      direct12Ids: resolvedPreConfig.direct12Ids,
      phase1Ties: preData.ties,
      libPhase3LoserSlots: [
        'TBD_SULA_LIB3_L1',
        'TBD_SULA_LIB3_L2',
        'TBD_SULA_LIB3_L3',
        'TBD_SULA_LIB3_L4',
      ],
      clubs,
      shufflePots: resolvedPreConfig.shufflePots,
      rankingScoreOverride: useOfficial2027
        ? (slotId: string) => OFFICIAL_SULAMERICANA_2027.officialRankingPoints2027[slotId]
        : undefined,
    });

    const groups: Record<string, string[]> = {};
    groupLetters.forEach((letter, idx) => {
      groups[`Grupo ${letter}`] = seeded.groups[idx] || [];
    });

    const { sulamericanaFinalDate } = getContinentalFinalDates(year);
    const finalStadium =
      year === 2027
        ? OFFICIAL_SULAMERICANA_2027.finalStadium
        : 'Estádio Metropolitano (Barranquilla)';
    const mainStage = build32ClubContinentalCompetition(
      'sulamericana',
      'sula',
      groups,
      year,
      'sula_final',
      'Grande Final Sul-Americana',
      finalStadium,
      sulamericanaFinalDate,
      '19:30'
    );

    const shiftedMainFixtures = mainStage.fixtures.map((f) => ({
      ...f,
      round: f.round + preData.roundShift,
    }));

    return {
      fixtures: [...preData.fixtures, ...shiftedMainFixtures],
      standings: mainStage.standings,
    };
  }

  // Fallback de compatibilidade (32 clubes diretos)
  const allOfficial2026Available =
    year === 2026 &&
    (!explicitAll32QualifiedIds || explicitAll32QualifiedIds.length === 0) &&
    Object.values(OFFICIAL_SULAMERICANA_2026_GROUPS).every((grp) =>
      grp.every((id) => clubIds.has(id))
    );

  let groups: Record<string, string[]>;
  if (allOfficial2026Available) {
    groups = { ...OFFICIAL_SULAMERICANA_2026_GROUPS };
  } else if (explicitAll32QualifiedIds && explicitAll32QualifiedIds.length >= 32) {
    const validIds = explicitAll32QualifiedIds.filter((id) => clubIds.has(id));
    if (validIds.length >= 32) {
      const seededGroups = seedContinentalGroupsWithCountryProtection(
        validIds.slice(0, 32),
        clubs
      );
      groups = {};
      groupLetters.forEach((letter, idx) => {
        groups[`Grupo ${letter}`] = seededGroups[idx] || [];
      });
    } else {
      const { sulaTeams } = buildDynamicContinentalPools(
        clubs,
        reservedLibertadoresBrIds,
        qualifiedBrIds
      );
      groups = {};
      groupLetters.forEach((letter, idx) => {
        groups[`Grupo ${letter}`] = [
          sulaTeams[idx],
          sulaTeams[8 + idx],
          sulaTeams[16 + idx],
          sulaTeams[24 + idx],
        ].filter(Boolean);
      });
    }
  } else {
    const { sulaTeams } = buildDynamicContinentalPools(
      clubs,
      reservedLibertadoresBrIds,
      qualifiedBrIds
    );
    groups = {};
    groupLetters.forEach((letter, idx) => {
      groups[`Grupo ${letter}`] = [
        sulaTeams[idx],
        sulaTeams[8 + idx],
        sulaTeams[16 + idx],
        sulaTeams[24 + idx],
      ].filter(Boolean);
    });
  }

  const { sulamericanaFinalDate } = getContinentalFinalDates(year);
  return build32ClubContinentalCompetition(
    'sulamericana',
    'sula',
    groups,
    year,
    'sula_final',
    'Grande Final Sul-Americana',
    'Estádio Metropolitano (Barranquilla)',
    sulamericanaFinalDate,
    '19:30'
  );
}

/**
 * Construtor oficial do formato atual UEFA "Fase de Liga" (36 clubes em tabela única):
 * - Champions League & Europa League: 8 rodadas (4 potes de 9 clubes, 4 jogos em casa + 4 fora contra 8 rivais diferentes)
 * - Conference League: 6 rodadas (6 potes de 6 clubes, 3 jogos em casa + 3 fora contra 6 rivais diferentes)
 * - Classificação:
 *   · 1º ao 8º: Direto às Oitavas de Final (cabeças de chave)
 *   · 9º ao 24º: Playoffs do Mata-Mata (Ida e Volta; 9º–16º decidem em casa)
 *   · 25º ao 36º: Eliminados diretamente
 */
export function build36ClubUefaLeagueCompetition(params: {
  competition: 'champions_league' | 'europa_league' | 'conference_league';
  prefix: 'ucl' | 'uel' | 'uecl';
  seededClubIds: string[];
  leagueRoundsCount: 6 | 8;
  year: number;
  finalFixtureId: string;
  finalPhaseTitle: string;
  finalStadiumName: string;
  finalDate: string;
  defaultKickoffTime: string;
}): { fixtures: Fixture[]; standings: Standing[] } {
  const {
    competition,
    prefix,
    seededClubIds,
    leagueRoundsCount,
    year,
    finalFixtureId,
    finalPhaseTitle,
    finalStadiumName,
    finalDate,
    defaultKickoffTime,
  } = params;

  const teams = seededClubIds.slice(0, 36);
  const standings: Standing[] = teams.map((teamId) => ({
    teamId,
    group: 'Fase de Liga',
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    goalDifference: 0,
    points: 0,
    form: [],
  }));

  const fixtures: Fixture[] = [];

  const uefaCal = getUefaCompetitionCalendarDates(year);

  if (leagueRoundsCount === 8 && teams.length === 36) {
    // 4 Potes de 9 clubes (P0 = Pote 1, P1 = Pote 2, P2 = Pote 3, P3 = Pote 4) embaralhados a cada edição
    const P0 = shuffleItems(teams.slice(0, 9));
    const P1 = shuffleItems(teams.slice(9, 18));
    const P2 = shuffleItems(teams.slice(18, 27));
    const P3 = shuffleItems(teams.slice(27, 36));
    const leagueDates =
      competition === 'europa_league' ? uefaCal.uelLeagueDates : uefaCal.uclLeagueDates;

    const roundPairings: Array<Array<[string, string]>> = [
      // Rodada 1: P0(H) vs P1(A), P2(H) vs P3(A)
      [
        ...Array.from({ length: 9 }, (_, i): [string, string] => [P0[i], P1[i]]),
        ...Array.from({ length: 9 }, (_, i): [string, string] => [P2[i], P3[i]]),
      ],
      // Rodada 2: P1(H) vs P0(A), P3(H) vs P2(A)
      [
        ...Array.from({ length: 9 }, (_, i): [string, string] => [P1[(i + 1) % 9], P0[i]]),
        ...Array.from({ length: 9 }, (_, i): [string, string] => [P3[(i + 1) % 9], P2[i]]),
      ],
      // Rodada 3: P0(H) vs P2(A), P1(H) vs P3(A)
      [
        ...Array.from({ length: 9 }, (_, i): [string, string] => [P0[i], P2[(i + 2) % 9]]),
        ...Array.from({ length: 9 }, (_, i): [string, string] => [P1[i], P3[(i + 2) % 9]]),
      ],
      // Rodada 4: P2(H) vs P0(A), P3(H) vs P1(A)
      [
        ...Array.from({ length: 9 }, (_, i): [string, string] => [P2[(i + 3) % 9], P0[i]]),
        ...Array.from({ length: 9 }, (_, i): [string, string] => [P3[(i + 3) % 9], P1[i]]),
      ],
      // Rodada 5: P3(H) vs P0(A), P2(H) vs P1(A)
      [
        ...Array.from({ length: 9 }, (_, i): [string, string] => [P3[(i + 4) % 9], P0[i]]),
        ...Array.from({ length: 9 }, (_, i): [string, string] => [P2[(i + 4) % 9], P1[i]]),
      ],
    ];

    // Rodadas 6, 7 e 8: cruzamento A->B + 2 confrontos internos por pote (fecha 4H + 4A contra 2 rivais de cada pote)
    for (let k = 0; k < 3; k++) {
      const pairs: Array<[string, string]> = [];
      const buildBlock = (A: string[], B: string[]) => {
        for (let m = 0; m < 3; m++) {
          pairs.push([A[3 * k + m], B[3 * k + m]]);
        }
        pairs.push([A[(3 * k + 3) % 9], A[(3 * k + 4) % 9]]);
        pairs.push([A[(3 * k + 5) % 9], A[(3 * k + 6) % 9]]);
        pairs.push([A[(3 * k + 7) % 9], A[(3 * k + 8) % 9]]);

        pairs.push([B[(3 * k + 3) % 9], B[(3 * k + 4) % 9]]);
        pairs.push([B[(3 * k + 5) % 9], B[(3 * k + 6) % 9]]);
        pairs.push([B[(3 * k + 7) % 9], B[(3 * k + 8) % 9]]);
      };
      buildBlock(P0, P3);
      buildBlock(P1, P2);
      roundPairings.push(pairs);
    }

    const uefaMidDays: Array<'tue' | 'wed' | 'thu'> =
      competition === 'champions_league' ? ['tue', 'wed'] : ['wed', 'thu'];
    roundPairings.forEach((pairs, rIdx) => {
      const roundNum = rIdx + 1;
      const dateStr = leagueDates[rIdx] || uefaCal.uclLeagueDates[0];
      pairs.forEach(([homeId, awayId], mIdx) => {
        const slot = assignVariedMatchDaySlot(
          dateStr,
          mIdx,
          roundNum,
          roundPairings.length,
          `${competition}_${year}`,
          {
            keepLastRoundSimultaneous: true,
            allowFridayMonday: false,
            midweekDays: uefaMidDays,
            region: 'europe',
            fallbackTime: defaultKickoffTime,
          }
        );
        fixtures.push({
          id: `${prefix}_liga_r${roundNum}_m${mIdx}`,
          round: roundNum,
          competition,
          cupPhase: `Fase de Liga • Rodada ${roundNum}`,
          homeTeamId: homeId,
          awayTeamId: awayId,
          homeScore: null,
          awayScore: null,
          played: false,
          date: slot.date,
          time: slot.time,
        });
      });
    });
  } else if (teams.length === 36) {
    // Conference League: 6 Potes de 6 clubes (6 rodadas Out–Dez: 3 em casa + 3 fora contra 1 rival de cada Pote 1–6)
    const Q = Array.from({ length: 6 }, (_, p) => shuffleItems(teams.slice(p * 6, (p + 1) * 6)));
    const roundPairings: Array<Array<[string, string]>> = [];

    // Rodada 1 (confronto dentro do próprio pote: índices 0..2 mandantes vs 3..5 visitantes)
    const r1: Array<[string, string]> = [];
    for (let p = 0; p < 6; p++) {
      for (let m = 0; m < 3; m++) {
        r1.push([Q[p][m], Q[p][m + 3]]);
      }
    }
    roundPairings.push(r1);

    // Rodada 2 e Rodada 3 (ciclo dirigido 0->2->3->1->5->4->0: soma 1H + 1A em todos os potes)
    const addCrossPotRound = (potPairs: Array<[number, number]>, shift: number) => {
      const list: Array<[string, string]> = [];
      for (const [pa, pb] of potPairs) {
        for (let i = 0; i < 6; i++) {
          list.push([Q[pa][i], Q[pb][(i + shift) % 6]]);
        }
      }
      roundPairings.push(list);
    };

    addCrossPotRound([[0, 2], [3, 1], [5, 4]], 1); // Rodada 2
    addCrossPotRound([[2, 3], [1, 5], [4, 0]], 2); // Rodada 3
    addCrossPotRound([[0, 3], [4, 1], [2, 5]], 3); // Rodada 4
    addCrossPotRound([[3, 4], [1, 2], [5, 0]], 4); // Rodada 5

    // Rodada 6: pares restantes (0,1), (2,4), (3,5) invertendo mando por metade (3..5 mandantes vs 0..2 visitantes -> fecha 3H + 3A exatos!)
    const r6: Array<[string, string]> = [];
    for (const [pa, pb] of [[0, 1], [2, 4], [3, 5]] as Array<[number, number]>) {
      for (let m = 0; m < 3; m++) {
        r6.push([Q[pa][m + 3], Q[pb][m]]);
        r6.push([Q[pb][m + 3], Q[pa][m]]);
      }
    }
    roundPairings.push(r6);

    roundPairings.forEach((pairs, rIdx) => {
      const roundNum = rIdx + 1;
      const dateStr = uefaCal.ueclLeagueDates[rIdx] || uefaCal.ueclLeagueDates[0];
      pairs.forEach(([homeId, awayId], mIdx) => {
        const slot = assignVariedMatchDaySlot(
          dateStr,
          mIdx,
          roundNum,
          roundPairings.length,
          `${competition}_${year}`,
          {
            keepLastRoundSimultaneous: true,
            allowFridayMonday: false,
            midweekDays: ['wed', 'thu'],
            region: 'europe',
            fallbackTime: defaultKickoffTime,
          }
        );
        fixtures.push({
          id: `${prefix}_liga_r${roundNum}_m${mIdx}`,
          round: roundNum,
          competition,
          cupPhase: `Fase de Liga • Rodada ${roundNum}`,
          homeTeamId: homeId,
          awayTeamId: awayId,
          homeScore: null,
          awayScore: null,
          played: false,
          date: slot.date,
          time: slot.time,
        });
      });
    });
  }

  const baseKoRound = leagueRoundsCount;
  const koDayShift = competition === 'champions_league' ? 0 : 1; // Tue/Wed for UCL, Thu for UEL/UECL
  const shiftDateIfNeeded = (iso: string) => {
    if (koDayShift === 0) return iso;
    const [yy, mm, dd] = iso.split('-').map(Number);
    const dt = new Date(yy, mm - 1, dd + koDayShift);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
      dt.getDate()
    ).padStart(2, '0')}`;
  };

  // Playoffs do Mata-Mata (9º ao 24º colocados — Fevereiro do ano seguinte)
  const playoffsIdaDate = shiftDateIfNeeded(uefaCal.playoffsIdaDate);
  const playoffsVoltaDate = shiftDateIfNeeded(uefaCal.playoffsVoltaDate);
  for (let m = 0; m < 8; m++) {
    fixtures.push({
      id: `${prefix}_playoffs_m${m}_ida`,
      round: baseKoRound + 1,
      competition,
      cupPhase: 'Playoffs do Mata-Mata',
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: playoffsIdaDate,
      time: defaultKickoffTime,
    });
    fixtures.push({
      id: `${prefix}_playoffs_m${m}_volta`,
      round: baseKoRound + 2,
      competition,
      cupPhase: 'Playoffs do Mata-Mata',
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: playoffsVoltaDate,
      time: defaultKickoffTime,
    });
  }

  // Oitavas de Final (Top 8 direto + 8 vencedores dos Playoffs — Março do ano seguinte)
  const r16IdaDate = shiftDateIfNeeded(uefaCal.r16IdaDate);
  const r16VoltaDate = shiftDateIfNeeded(uefaCal.r16VoltaDate);
  for (let m = 0; m < 8; m++) {
    fixtures.push({
      id: `${prefix}_oitavas_m${m}_ida`,
      round: baseKoRound + 3,
      competition,
      cupPhase: 'Oitavas de Final',
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16IdaDate,
      time: defaultKickoffTime,
    });
    fixtures.push({
      id: `${prefix}_oitavas_m${m}_volta`,
      round: baseKoRound + 4,
      competition,
      cupPhase: 'Oitavas de Final',
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16VoltaDate,
      time: defaultKickoffTime,
    });
  }

  // Quartas de Final — Abril do ano seguinte
  const qfIdaDate = shiftDateIfNeeded(uefaCal.qfIdaDate);
  const qfVoltaDate = shiftDateIfNeeded(uefaCal.qfVoltaDate);
  for (let m = 0; m < 4; m++) {
    fixtures.push({
      id: `${prefix}_quartas_m${m}_ida`,
      round: baseKoRound + 5,
      competition,
      cupPhase: 'Quartas de Final',
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfIdaDate,
      time: defaultKickoffTime,
    });
    fixtures.push({
      id: `${prefix}_quartas_m${m}_volta`,
      round: baseKoRound + 6,
      competition,
      cupPhase: 'Quartas de Final',
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfVoltaDate,
      time: defaultKickoffTime,
    });
  }

  // Semifinais — Fim de Abril e Início de Maio do ano seguinte
  const semiIdaDate = shiftDateIfNeeded(uefaCal.semiIdaDate);
  const semiVoltaDate = shiftDateIfNeeded(uefaCal.semiVoltaDate);
  const semiPhaseTitle =
    competition === 'champions_league'
      ? 'Semifinal da Champions League'
      : competition === 'europa_league'
      ? 'Semifinal da Europa League'
      : 'Semifinal da Conference League';

  for (let s = 0; s < 2; s++) {
    fixtures.push({
      id: `${prefix}_semi_${s + 1}_ida`,
      round: baseKoRound + 7,
      competition,
      cupPhase: semiPhaseTitle,
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: semiIdaDate,
      time: defaultKickoffTime,
    });
    fixtures.push({
      id: `${prefix}_semi_${s + 1}_volta`,
      round: baseKoRound + 8,
      competition,
      cupPhase: semiPhaseTitle,
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: semiVoltaDate,
      time: defaultKickoffTime,
    });
  }

  // Grande Final — Jogo Único em Campo Neutro
  fixtures.push({
    id: finalFixtureId,
    round: baseKoRound + 9,
    competition,
    cupPhase: finalPhaseTitle,
    homeTeamId: 'tbd',
    awayTeamId: 'tbd',
    homeScore: null,
    awayScore: null,
    played: false,
    stadiumName: finalStadiumName,
    date: finalDate,
    time: '17:00',
  });

  return { fixtures, standings };
}

/**
 * Generates the 3 UEFA Champions League Qualifying Playoff rounds (defined by draw):
 * - 1ª Fase Preliminar: 12 clubes -> 6 avançam (Sorteio 17/06, Ida 21–22/07, Volta 28–29/07)
 * - 2ª Fase Preliminar: 14 clubes -> 7 avançam (8 diretos + 6 da Q1; Sorteio 30/07, Ida 04–05/08, Volta 11/08)
 * - 3ª Fase Preliminar: 14 clubes -> 7 avançam para a Fase de Liga (7 diretos + 7 da Q2; Sorteio 12/08, Ida 18–19/08, Volta 25–26/08)
 */
export function generateChampionsLeagueQualifyingFixtures(
  clubs: Club[],
  year: number = 2026,
  pools?: {
    q1Ids?: string[];
    q2DirectIds?: string[];
    q3DirectIds?: string[];
  }
): Fixture[] {
  const clubById = new Map(clubs.map((c) => [c.id, c]));
  const cal = getUefaCompetitionCalendarDates(year);
  const auto =
    pools?.q1Ids && pools.q1Ids.length >= 12 &&
    pools?.q2DirectIds && pools.q2DirectIds.length >= 8 &&
    pools?.q3DirectIds && pools.q3DirectIds.length >= 7
      ? null
      : computeUefaContinentalQualifiers({ clubs });

  const q1Ids = shuffleItems((pools?.q1Ids?.length ? pools.q1Ids : auto?.uclPlayoffQ1Ids || []).slice(0, 12));
  const q2Direct = shuffleItems((pools?.q2DirectIds?.length ? pools.q2DirectIds : auto?.uclPlayoffQ2DirectIds || []).slice(0, 8));
  const q3Direct = shuffleItems((pools?.q3DirectIds?.length ? pools.q3DirectIds : auto?.uclPlayoffQ3DirectIds || []).slice(0, 7));

  const fixtures: Fixture[] = [];

  // 1ª Fase Preliminar: 6 confrontos ida e volta (12 clubes -> 6 avançam)
  for (let i = 0; i < 6; i++) {
    const homeId = q1Ids[i * 2] || `TBD_UCL_Q1_H${i}`;
    const awayId = q1Ids[i * 2 + 1] || `TBD_UCL_Q1_A${i}`;
    fixtures.push({
      id: `ucl_q1_m${i}_ida`,
      round: -5,
      leg: 1,
      competition: 'champions_league',
      homeTeamId: homeId,
      awayTeamId: awayId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.uclQ1IdaDates[i % cal.uclQ1IdaDates.length],
      time: '16:00',
      stadiumName: clubById.get(homeId)?.stadium?.name || 'Estádio a definir',
      cupPhase: '1ª Fase Preliminar (Ida)',
      groupName: `Playoffs UCL · 1ª Fase (Sorteio ${cal.uclQ1DrawDate.split('-').reverse().join('/')})`,
    });
    fixtures.push({
      id: `ucl_q1_m${i}_volta`,
      round: -4,
      leg: 2,
      competition: 'champions_league',
      homeTeamId: awayId,
      awayTeamId: homeId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.uclQ1VoltaDates[i % cal.uclQ1VoltaDates.length],
      time: '16:00',
      stadiumName: clubById.get(awayId)?.stadium?.name || 'Estádio a definir',
      cupPhase: '1ª Fase Preliminar (Volta)',
      groupName: `Playoffs UCL · 1ª Fase (Volta)`,
    });
  }

  // 2ª Fase Preliminar: 7 confrontos ida e volta (8 diretos + 6 vencedores da Q1 = 14 -> 7 avançam)
  const q2Pool = shuffleItems([
    ...q2Direct,
    ...Array.from({ length: 6 }, (_, i) => `TBD_UCL_Q1_W${i}`),
  ]);
  for (let i = 0; i < 7; i++) {
    const homeId = q2Pool[i * 2] || `TBD_UCL_Q2_H${i}`;
    const awayId = q2Pool[i * 2 + 1] || `TBD_UCL_Q2_A${i}`;
    fixtures.push({
      id: `ucl_q2_m${i}_ida`,
      round: -3,
      leg: 1,
      competition: 'champions_league',
      homeTeamId: homeId,
      awayTeamId: awayId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.uclQ2IdaDates[i % cal.uclQ2IdaDates.length],
      time: '16:00',
      stadiumName: clubById.get(homeId)?.stadium?.name || 'Estádio a definir',
      cupPhase: '2ª Fase Preliminar (Ida)',
      groupName: `Playoffs UCL · 2ª Fase (Sorteio ${cal.uclQ2DrawDate.split('-').reverse().join('/')})`,
    });
    fixtures.push({
      id: `ucl_q2_m${i}_volta`,
      round: -2,
      leg: 2,
      competition: 'champions_league',
      homeTeamId: awayId,
      awayTeamId: homeId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.uclQ2VoltaDate,
      time: '16:00',
      stadiumName: clubById.get(awayId)?.stadium?.name || 'Estádio a definir',
      cupPhase: '2ª Fase Preliminar (Volta)',
      groupName: `Playoffs UCL · 2ª Fase (Volta)`,
    });
  }

  // 3ª Fase Preliminar: 7 confrontos ida e volta (7 diretos + 7 vencedores da Q2 = 14 -> 7 avançam para Fase de Liga)
  const q3Pool = shuffleItems([
    ...q3Direct,
    ...Array.from({ length: 7 }, (_, i) => `TBD_UCL_Q2_W${i}`),
  ]);
  for (let i = 0; i < 7; i++) {
    const homeId = q3Pool[i * 2] || `TBD_UCL_Q3_H${i}`;
    const awayId = q3Pool[i * 2 + 1] || `TBD_UCL_Q3_A${i}`;
    fixtures.push({
      id: `ucl_q3_m${i}_ida`,
      round: -1,
      leg: 1,
      competition: 'champions_league',
      homeTeamId: homeId,
      awayTeamId: awayId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.uclQ3IdaDates[i % cal.uclQ3IdaDates.length],
      time: '16:00',
      stadiumName: clubById.get(homeId)?.stadium?.name || 'Estádio a definir',
      cupPhase: '3ª Fase Preliminar (Ida)',
      groupName: `Playoffs UCL · 3ª Fase (Sorteio ${cal.uclQ3DrawDate.split('-').reverse().join('/')})`,
    });
    fixtures.push({
      id: `ucl_q3_m${i}_volta`,
      round: 0,
      leg: 2,
      competition: 'champions_league',
      homeTeamId: awayId,
      awayTeamId: homeId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.uclQ3VoltaDates[i % cal.uclQ3VoltaDates.length],
      time: '16:00',
      stadiumName: clubById.get(awayId)?.stadium?.name || 'Estádio a definir',
      cupPhase: '3ª Fase Preliminar (Volta)',
      groupName: `Playoffs UCL · 3ª Fase (Volta)`,
    });
  }

  return fixtures;
}

/**
 * Generates UEFA Champions League (29 diretas + 7 Playoffs Q1/Q2/Q3 = 36 clubes em Fase de Liga de 8 rodadas + Playoffs 9º–24º + Oitavas Top 8 + Quartas + Semifinal + Final Única em Madrid)
 */
export function generateChampionsLeagueFixtures(
  clubs: Club[],
  year: number = 2026,
  explicitQualifiedIds?: string[],
  defendingChampId?: string
): {
  fixtures: Fixture[];
  standings: Standing[];
} {
  const clubIds = new Set(clubs.map((c) => c.id));
  const baseline =
    explicitQualifiedIds && explicitQualifiedIds.length >= 36
      ? explicitQualifiedIds.filter((id) => clubIds.has(id)).slice(0, 36)
      : INITIAL_CHAMPIONS_LEAGUE_CLUB_IDS.filter((id) => clubIds.has(id)).length >= 36
      ? INITIAL_CHAMPIONS_LEAGUE_CLUB_IDS.filter((id) => clubIds.has(id)).slice(0, 36)
      : computeUefaContinentalQualifiers({
          clubs,
          uclTitleHolderId: defendingChampId || 'eu_psg',
        }).championsLeagueIds;

  const seeded36 = seedUefa36ClubsByCoefficient(
    baseline,
    clubs,
    defendingChampId || 'eu_psg'
  );

  const { uclFinalDate } = getUefaCompetitionCalendarDates(year);
  return build36ClubUefaLeagueCompetition({
    competition: 'champions_league',
    prefix: 'ucl',
    seededClubIds: seeded36,
    leagueRoundsCount: 8,
    year,
    finalFixtureId: 'ucl_final',
    finalPhaseTitle: 'Grande Final da UEFA Champions League',
    finalStadiumName: 'Estádio Metropolitano (Madrid)',
    finalDate: uclFinalDate,
    defaultKickoffTime: '16:00',
  });
}

/**
 * Generates the 3 UEFA Europa League Qualifying Playoff rounds (defined by draw):
 * - 1ª Fase Preliminar: 8 clubes -> 4 avançam (2º,3º,4º + Copa das Ligas Especiais 1 e 2; Sorteio 17/06, Ida 23/07, Volta 30/07)
 * - 2ª Fase Preliminar: 10 clubes -> 5 avançam (4 da Q1 + 6 eliminados da Q1 da UCL; Sorteio 30/07, Ida 06/08, Volta 13/08)
 * - 3ª Fase Preliminar: 18 clubes -> 9 avançam para a Fase de Liga (13 campeões de copa + 5 da Q2; Sorteio 03/08, Ida 20/08, Volta 27/08)
 */
export function generateEuropaLeagueQualifyingFixtures(
  clubs: Club[],
  year: number = 2026,
  pools?: {
    q1Ids?: string[];
    q3DirectCupIds?: string[];
    uclQ1EliminatedIds?: string[];
  }
): Fixture[] {
  const clubById = new Map(clubs.map((c) => [c.id, c]));
  const cal = getUefaCompetitionCalendarDates(year);
  const auto =
    pools?.q1Ids && pools.q1Ids.length >= 8 &&
    pools?.q3DirectCupIds && pools.q3DirectCupIds.length >= 13
      ? null
      : computeUefaContinentalQualifiers({ clubs });

  const q1Ids = shuffleItems((pools?.q1Ids?.length ? pools.q1Ids : auto?.uelPlayoffQ1Ids || []).slice(0, 8));
  const uclQ1Elim = shuffleItems(
    pools?.uclQ1EliminatedIds?.length
      ? pools.uclQ1EliminatedIds.slice(0, 6)
      : Array.from({ length: 6 }, (_, i) => `TBD_UCL_Q1_L${i}`)
  );
  const q3DirectCupIds = shuffleItems(
    (pools?.q3DirectCupIds?.length ? pools.q3DirectCupIds : auto?.uelPlayoffQ3DirectCupIds || []).slice(0, 13)
  );

  const fixtures: Fixture[] = [];

  // 1ª Fase Preliminar: 4 confrontos ida e volta (8 clubes -> 4 avançam)
  for (let i = 0; i < 4; i++) {
    const homeId = q1Ids[i * 2] || `TBD_UEL_Q1_H${i}`;
    const awayId = q1Ids[i * 2 + 1] || `TBD_UEL_Q1_A${i}`;
    fixtures.push({
      id: `uel_q1_m${i}_ida`,
      round: -5,
      leg: 1,
      competition: 'europa_league',
      homeTeamId: homeId,
      awayTeamId: awayId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.uelQ1IdaDate,
      time: '16:00',
      stadiumName: clubById.get(homeId)?.stadium?.name || 'Estádio a definir',
      cupPhase: '1ª Fase Preliminar (Ida)',
      groupName: `Playoffs UEL · 1ª Fase (Sorteio ${cal.uelQ1DrawDate.split('-').reverse().join('/')})`,
    });
    fixtures.push({
      id: `uel_q1_m${i}_volta`,
      round: -4,
      leg: 2,
      competition: 'europa_league',
      homeTeamId: awayId,
      awayTeamId: homeId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.uelQ1VoltaDate,
      time: '16:00',
      stadiumName: clubById.get(awayId)?.stadium?.name || 'Estádio a definir',
      cupPhase: '1ª Fase Preliminar (Volta)',
      groupName: `Playoffs UEL · 1ª Fase (Volta)`,
    });
  }

  // 2ª Fase Preliminar: 5 confrontos ida e volta (4 da Q1 + 6 elim. da Q1 da UCL = 10 -> 5 avançam)
  const q2Pool = shuffleItems([
    ...Array.from({ length: 4 }, (_, i) => `TBD_UEL_Q1_W${i}`),
    ...uclQ1Elim,
  ]);
  for (let i = 0; i < 5; i++) {
    const homeId = q2Pool[i * 2] || `TBD_UEL_Q2_H${i}`;
    const awayId = q2Pool[i * 2 + 1] || `TBD_UEL_Q2_A${i}`;
    fixtures.push({
      id: `uel_q2_m${i}_ida`,
      round: -3,
      leg: 1,
      competition: 'europa_league',
      homeTeamId: homeId,
      awayTeamId: awayId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.uelQ2IdaDate,
      time: '16:00',
      stadiumName: clubById.get(homeId)?.stadium?.name || 'Estádio a definir',
      cupPhase: '2ª Fase Preliminar (Ida)',
      groupName: `Playoffs UEL · 2ª Fase (Sorteio ${cal.uelQ2DrawDate.split('-').reverse().join('/')})`,
    });
    fixtures.push({
      id: `uel_q2_m${i}_volta`,
      round: -2,
      leg: 2,
      competition: 'europa_league',
      homeTeamId: awayId,
      awayTeamId: homeId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.uelQ2VoltaDate,
      time: '16:00',
      stadiumName: clubById.get(awayId)?.stadium?.name || 'Estádio a definir',
      cupPhase: '2ª Fase Preliminar (Volta)',
      groupName: `Playoffs UEL · 2ª Fase (Volta)`,
    });
  }

  // 3ª Fase Preliminar: 9 confrontos ida e volta (13 campeões de copa + 5 da Q2 = 18 -> 9 avançam)
  const q3Pool = shuffleItems([
    ...q3DirectCupIds,
    ...Array.from({ length: 5 }, (_, i) => `TBD_UEL_Q2_W${i}`),
  ]);
  for (let i = 0; i < 9; i++) {
    const homeId = q3Pool[i * 2] || `TBD_UEL_Q3_H${i}`;
    const awayId = q3Pool[i * 2 + 1] || `TBD_UEL_Q3_A${i}`;
    fixtures.push({
      id: `uel_q3_m${i}_ida`,
      round: -1,
      leg: 1,
      competition: 'europa_league',
      homeTeamId: homeId,
      awayTeamId: awayId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.uelQ3IdaDate,
      time: '16:00',
      stadiumName: clubById.get(homeId)?.stadium?.name || 'Estádio a definir',
      cupPhase: '3ª Fase Preliminar (Ida)',
      groupName: `Playoffs UEL · 3ª Fase (Sorteio ${cal.uelQ3DrawDate.split('-').reverse().join('/')})`,
    });
    fixtures.push({
      id: `uel_q3_m${i}_volta`,
      round: 0,
      leg: 2,
      competition: 'europa_league',
      homeTeamId: awayId,
      awayTeamId: homeId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.uelQ3VoltaDate,
      time: '16:00',
      stadiumName: clubById.get(awayId)?.stadium?.name || 'Estádio a definir',
      cupPhase: '3ª Fase Preliminar (Volta)',
      groupName: `Playoffs UEL · 3ª Fase (Volta)`,
    });
  }

  return fixtures;
}

/**
 * Generates UEFA Europa League (27 diretas + 9 Playoffs Q1/Q2/Q3 = 36 clubes em Fase de Liga de 8 rodadas Set–Jan + Playoffs Fev + Oitavas Mar + Quartas Abr + Semifinal Mai + Final Única em Frankfurt)
 */
export function generateEuropaLeagueFixtures(
  clubs: Club[],
  year: number = 2026,
  explicitQualifiedIds?: string[],
  defendingChampId?: string
): {
  fixtures: Fixture[];
  standings: Standing[];
} {
  const clubIds = new Set(clubs.map((c) => c.id));
  const baseline =
    explicitQualifiedIds && explicitQualifiedIds.length >= 36
      ? explicitQualifiedIds.filter((id) => clubIds.has(id)).slice(0, 36)
      : INITIAL_EUROPA_LEAGUE_CLUB_IDS.filter((id) => clubIds.has(id)).length >= 36
      ? INITIAL_EUROPA_LEAGUE_CLUB_IDS.filter((id) => clubIds.has(id)).slice(0, 36)
      : computeUefaContinentalQualifiers({
          clubs,
          uelTitleHolderId: defendingChampId,
        }).europaLeagueIds;

  const seeded36 = seedUefa36ClubsByCoefficient(baseline, clubs, defendingChampId);

  const { uelFinalDate } = getUefaCompetitionCalendarDates(year);
  return build36ClubUefaLeagueCompetition({
    competition: 'europa_league',
    prefix: 'uel',
    seededClubIds: seeded36,
    leagueRoundsCount: 8,
    year,
    finalFixtureId: 'uel_final',
    finalPhaseTitle: 'Grande Final da UEFA Europa League',
    finalStadiumName: 'Waldstadion (Frankfurt)',
    finalDate: uelFinalDate,
    defaultKickoffTime: '16:00',
  });
}

/**
 * Generates UEFA Conference League 2026/27 Qualifying Playoff (1ª Fase):
 * - 32 clubes -> 16 avançam para a Fase de Liga (28 das ligas nacionais + 4 eliminados da 1ª Fase da Europa League)
 * - Sorteio 03/08/2026 · Ida 20/08/2026 · Volta 27/08/2026
 */
export function generateConferenceLeagueQualifyingFixtures(
  clubs: Club[],
  year: number = 2026,
  pools?: {
    q1Ids?: string[];
    uelQ1EliminatedIds?: string[];
  }
): Fixture[] {
  const clubById = new Map(clubs.map((c) => [c.id, c]));
  const cal = getUefaCompetitionCalendarDates(year);
  const auto =
    pools?.q1Ids && pools.q1Ids.length >= 28
      ? null
      : computeUefaContinentalQualifiers({ clubs });

  const leagueEntrants = (pools?.q1Ids?.length ? pools.q1Ids : auto?.ueclPlayoffQ1Ids || []).slice(0, 28);
  const uelQ1Elim = pools?.uelQ1EliminatedIds?.length
    ? pools.uelQ1EliminatedIds.slice(0, 4)
    : Array.from({ length: 4 }, (_, i) => `TBD_UEL_Q1_L${i}`);

  const q1Pool = shuffleItems([...leagueEntrants, ...uelQ1Elim]);
  const fixtures: Fixture[] = [];

  for (let i = 0; i < 16; i++) {
    const homeId = q1Pool[i * 2] || `TBD_UECL_Q1_H${i}`;
    const awayId = q1Pool[i * 2 + 1] || `TBD_UECL_Q1_A${i}`;
    fixtures.push({
      id: `uecl_q1_m${i}_ida`,
      round: -1,
      leg: 1,
      competition: 'conference_league',
      homeTeamId: homeId,
      awayTeamId: awayId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.ueclQ1IdaDate,
      time: '16:00',
      stadiumName: clubById.get(homeId)?.stadium?.name || 'Estádio a definir',
      cupPhase: '1ª Fase Preliminar (Ida)',
      groupName: `Playoffs UECL · 1ª Fase (Sorteio ${cal.ueclQ1DrawDate.split('-').reverse().join('/')})`,
    });
    fixtures.push({
      id: `uecl_q1_m${i}_volta`,
      round: 0,
      leg: 2,
      competition: 'conference_league',
      homeTeamId: awayId,
      awayTeamId: homeId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: cal.ueclQ1VoltaDate,
      time: '16:00',
      stadiumName: clubById.get(awayId)?.stadium?.name || 'Estádio a definir',
      cupPhase: '1ª Fase Preliminar (Volta)',
      groupName: 'Playoffs UECL · 1ª Fase (Volta)',
    });
  }

  return fixtures;
}

/**
 * Generates UEFA Conference League (20 diretas + 16 Playoffs = 36 clubes em Fase de Liga de 6 rodadas Out–Dez + Playoffs Fev + Oitavas Mar + Quartas Abr + Semifinal Mai + Final Única em Istambul)
 */
export function generateConferenceLeagueFixtures(
  clubs: Club[],
  year: number = 2026,
  explicitQualifiedIds?: string[],
  defendingChampId?: string
): {
  fixtures: Fixture[];
  standings: Standing[];
} {
  const clubIds = new Set(clubs.map((c) => c.id));
  const baseline =
    explicitQualifiedIds && explicitQualifiedIds.length >= 36
      ? explicitQualifiedIds.filter((id) => clubIds.has(id)).slice(0, 36)
      : INITIAL_CONFERENCE_LEAGUE_CLUB_IDS.filter((id) => clubIds.has(id)).length >= 36
      ? INITIAL_CONFERENCE_LEAGUE_CLUB_IDS.filter((id) => clubIds.has(id)).slice(0, 36)
      : computeUefaContinentalQualifiers({
          clubs,
          ueclTitleHolderId: defendingChampId,
        }).conferenceLeagueIds;

  const seeded36 = seedUefa36ClubsByCoefficient(baseline, clubs, defendingChampId);

  const { ueclFinalDate } = getUefaCompetitionCalendarDates(year);
  return build36ClubUefaLeagueCompetition({
    competition: 'conference_league',
    prefix: 'uecl',
    seededClubIds: seeded36,
    leagueRoundsCount: 6,
    year,
    finalFixtureId: 'uecl_final',
    finalPhaseTitle: 'Grande Final da UEFA Conference League',
    finalStadiumName: 'Beşiktaş Stadium (Istambul)',
    finalDate: ueclFinalDate,
    defaultKickoffTime: '16:00',
  });
}

function resolveEstadualParticipants(
  cfg: EstadualCompetitionConfig,
  clubs: Club[],
  clubById: Map<string, Club>,
  prevStandingsEstadual?: Standing[],
  year: number = 2027,
  prevFixturesEstadual?: Fixture[]
): Club[] {
  const divOrder: Record<string, number> = { A: 1, B: 2, C: 3, D: 4, EST: 5 };
  const selected: Club[] = [];
  const used = new Set<string>();

  // Paulistão Série A1 (2028+): Os 2 últimos da 1ª fase são rebaixados à Série A2
  // e os 2 melhores clubes paulistas fora da A1 sobem para a edição seguinte.
  if (
    cfg.key === 'paulistao' &&
    year >= 2028 &&
    Array.isArray(prevStandingsEstadual) &&
    prevStandingsEstadual.length > 0
  ) {
    const prevPaulistaoRows = prevStandingsEstadual
      .filter((s) => s.group === cfg.name && clubById.has(s.teamId))
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.won - a.won ||
          b.goalDifference - a.goalDifference ||
          b.goalsFor - a.goalsFor
      );

    if (prevPaulistaoRows.length >= 16 && prevPaulistaoRows.every((r) => r.played >= 8)) {
      const prevIds = new Set(prevPaulistaoRows.map((r) => r.teamId));
      // Identify 2 relegated clubs (bottom 2 non-user clubs so user never loses Estadual access)
      const relegableCandidates = [...prevPaulistaoRows]
        .reverse()
        .filter((r) => !clubById.get(r.teamId)?.isUser);
      const relegatedIds = new Set(relegableCandidates.slice(0, 2).map((r) => r.teamId));

      const stayingClubs = prevPaulistaoRows
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId)!)
        .filter((c) => c && c.state === 'SP' && ['A', 'B', 'C', 'D', 'EST'].includes(c.division));

      const a2Pool = clubs
        .filter(
          (c) =>
            c.state === 'SP' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedCount = Math.min(2, a2Pool.length);
      const promotedClubs = a2Pool.slice(0, promotedCount);
      for (const c of [...stayingClubs, ...promotedClubs]) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  }

  // Campeonato Mineiro (2028+): Os últimos colocados de cada grupo (6º A e 6º B) são rebaixados
  // ao Módulo II e os 2 melhores clubes mineiros fora da elite sobem para a edição seguinte.
  if (
    cfg.key === 'mineiro' &&
    year >= 2028 &&
    Array.isArray(prevStandingsEstadual) &&
    prevStandingsEstadual.length > 0
  ) {
    const prevMineiroRows = prevStandingsEstadual.filter(
      (s) => s.group === cfg.name && clubById.has(s.teamId)
    );
    const sortGrp = (rows: Standing[]) =>
      [...rows].sort(
        (a, b) =>
          b.points - a.points ||
          b.won - a.won ||
          b.goalDifference - a.goalDifference ||
          b.goalsFor - a.goalsFor
      );
    const prevGA = sortGrp(prevMineiroRows.filter((s) => s.subGroup === 'Grupo A'));
    const prevGB = sortGrp(prevMineiroRows.filter((s) => s.subGroup === 'Grupo B'));

    if (
      prevGA.length >= 6 &&
      prevGB.length >= 6 &&
      prevMineiroRows.every((r) => r.played >= 6)
    ) {
      const prevIds = new Set(prevMineiroRows.map((r) => r.teamId));
      const relA = [...prevGA].reverse().find((r) => !clubById.get(r.teamId)?.isUser)?.teamId;
      const relB = [...prevGB].reverse().find((r) => !clubById.get(r.teamId)?.isUser)?.teamId;
      const relegatedIds = new Set([relA, relB].filter((id): id is string => Boolean(id)));

      const stayingClubs = [...prevGA, ...prevGB]
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId)!)
        .filter((c) => c && c.state === 'MG' && ['A', 'B', 'C', 'D', 'EST'].includes(c.division));

      const mod2Pool = clubs
        .filter(
          (c) =>
            c.state === 'MG' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = mod2Pool.slice(0, Math.min(2, mod2Pool.length));
      for (const c of [...stayingClubs, ...promotedClubs]) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  }

  // Campeonato Capixaba (2028+): Os 2 últimos da 1ª fase (9º e 10º) caem para a Série B estadual
  // e os 2 melhores clubes capixabas fora da elite sobem para a edição seguinte.
  if (
    cfg.key === 'capixaba' &&
    year >= 2028 &&
    Array.isArray(prevStandingsEstadual) &&
    prevStandingsEstadual.length > 0
  ) {
    const prevCapixabaRows = prevStandingsEstadual
      .filter((s) => s.group === cfg.name && clubById.has(s.teamId))
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.won - a.won ||
          b.goalDifference - a.goalDifference ||
          b.goalsFor - a.goalsFor
      );

    if (prevCapixabaRows.length >= 10 && prevCapixabaRows.every((r) => r.played >= 9)) {
      const prevIds = new Set(prevCapixabaRows.map((r) => r.teamId));
      const relegableCandidates = [...prevCapixabaRows]
        .reverse()
        .filter((r) => !clubById.get(r.teamId)?.isUser);
      const relegatedIds = new Set(relegableCandidates.slice(0, 2).map((r) => r.teamId));

      const stayingClubs = prevCapixabaRows
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId)!)
        .filter((c) => c && c.state === 'ES' && ['A', 'B', 'C', 'D', 'EST'].includes(c.division));

      const serieBPool = clubs
        .filter(
          (c) =>
            c.state === 'ES' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = serieBPool.slice(0, Math.min(2, serieBPool.length));
      for (const c of [...stayingClubs, ...promotedClubs]) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  }

  // Campeonato Gaúcho (2028+): Os 2 últimos do Quadrangular da Queda caem para a Série A2 RS
  // e os 2 melhores clubes gaúchos fora da elite sobem para a edição seguinte.
  if (
    cfg.key === 'gaucho' &&
    year >= 2028 &&
    Array.isArray(prevStandingsEstadual) &&
    prevStandingsEstadual.length > 0
  ) {
    const prevGauchoRows = prevStandingsEstadual.filter(
      (s) => s.group === cfg.name && clubById.has(s.teamId)
    );
    const sortGrp = (rows: Standing[]) =>
      [...rows].sort(
        (a, b) =>
          b.points - a.points ||
          b.won - a.won ||
          b.goalDifference - a.goalDifference ||
          b.goalsFor - a.goalsFor
      );
    const prevGA = sortGrp(prevGauchoRows.filter((s) => s.subGroup === 'Grupo A'));
    const prevGB = sortGrp(prevGauchoRows.filter((s) => s.subGroup === 'Grupo B'));

    if (prevGA.length >= 6 && prevGB.length >= 6 && prevGauchoRows.every((r) => r.played >= 6)) {
      const prevIds = new Set(prevGauchoRows.map((r) => r.teamId));
      let relegatedIds = new Set<string>();

      const prevRelegFixtures = (prevFixturesEstadual || []).filter(
        (f) => f.id.startsWith('est_releg_gaucho_') && f.played && f.homeTeamId !== 'tbd' && f.awayTeamId !== 'tbd'
      );
      if (prevRelegFixtures.length >= 6) {
        const qStats = new Map<string, { teamId: string; points: number; won: number; gd: number; gf: number }>();
        const ensure = (tid: string) => {
          if (!qStats.has(tid)) qStats.set(tid, { teamId: tid, points: 0, won: 0, gd: 0, gf: 0 });
          return qStats.get(tid)!;
        };
        for (const f of prevRelegFixtures) {
          const hs = ensure(f.homeTeamId);
          const as = ensure(f.awayTeamId);
          const hg = f.homeScore ?? 0;
          const ag = f.awayScore ?? 0;
          hs.gf += hg;
          hs.gd += hg - ag;
          as.gf += ag;
          as.gd += ag - hg;
          if (hg > ag) {
            hs.won += 1;
            hs.points += 3;
          } else if (ag > hg) {
            as.won += 1;
            as.points += 3;
          } else {
            hs.points += 1;
            as.points += 1;
          }
        }
        const qOrdered = Array.from(qStats.values()).sort(
          (a, b) => b.points - a.points || b.won - a.won || b.gd - a.gd || b.gf - a.gf
        );
        const relegCandidates = [...qOrdered]
          .reverse()
          .filter((r) => !clubById.get(r.teamId)?.isUser);
        relegatedIds = new Set(relegCandidates.slice(0, 2).map((r) => r.teamId));
      } else {
        const relA = [...prevGA].reverse().find((r) => !clubById.get(r.teamId)?.isUser)?.teamId;
        const relB = [...prevGB].reverse().find((r) => !clubById.get(r.teamId)?.isUser)?.teamId;
        relegatedIds = new Set([relA, relB].filter((id): id is string => Boolean(id)));
      }

      const stayingClubs = [...prevGA, ...prevGB]
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId)!)
        .filter((c) => c && c.state === 'RS' && ['A', 'B', 'C', 'D', 'EST'].includes(c.division));

      const a2RsPool = clubs
        .filter(
          (c) =>
            c.state === 'RS' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = a2RsPool.slice(0, Math.min(2, a2RsPool.length));
      for (const c of [...stayingClubs, ...promotedClubs]) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  }

  // Campeonato Paranaense (2028+): Os 2 perdedores dos Playoffs de Descenso (Ida e Volta) caem para a 2ª Divisão PR
  // e os 2 melhores clubes paranaenses fora da elite sobem para a edição seguinte.
  if (
    cfg.key === 'paranaense' &&
    year >= 2028 &&
    Array.isArray(prevStandingsEstadual) &&
    prevStandingsEstadual.length > 0
  ) {
    const prevPrRows = prevStandingsEstadual.filter(
      (s) => s.group === cfg.name && clubById.has(s.teamId)
    );
    const sortGrp = (rows: Standing[]) =>
      [...rows].sort(
        (a, b) =>
          b.points - a.points ||
          b.won - a.won ||
          b.goalDifference - a.goalDifference ||
          b.goalsFor - a.goalsFor
      );
    const prevGA = sortGrp(prevPrRows.filter((s) => s.subGroup === 'Grupo A'));
    const prevGB = sortGrp(prevPrRows.filter((s) => s.subGroup === 'Grupo B'));

    if (prevGA.length >= 6 && prevGB.length >= 6 && prevPrRows.every((r) => r.played >= 6)) {
      const prevIds = new Set(prevPrRows.map((r) => r.teamId));
      const getRelegPlayoffLoser = (mIdx: number): string | null => {
        const ida = (prevFixturesEstadual || []).find(
          (f) => f.id === `est_releg_paranaense_m${mIdx}_ida`
        );
        const volta = (prevFixturesEstadual || []).find(
          (f) => f.id === `est_releg_paranaense_m${mIdx}_volta`
        );
        if (!ida?.played || !volta?.played || volta.homeTeamId === 'tbd' || volta.awayTeamId === 'tbd') {
          return null;
        }
        const higherId = volta.homeTeamId;
        const lowerId = volta.awayTeamId;
        const higherAgg = (ida.awayScore ?? 0) + (volta.homeScore ?? 0);
        const lowerAgg = (ida.homeScore ?? 0) + (volta.awayScore ?? 0);
        if (higherAgg > lowerAgg) return lowerId;
        if (lowerAgg > higherAgg) return higherId;
        const pH = volta.penaltiesHome ?? 0;
        const pA = volta.penaltiesAway ?? 0;
        if (pH > pA) return lowerId;
        if (pA > pH) return higherId;
        return lowerId;
      };

      const loser0 = getRelegPlayoffLoser(0);
      const loser1 = getRelegPlayoffLoser(1);
      const playoffLosers = [loser0, loser1].filter(
        (id): id is string => Boolean(id) && !clubById.get(id!)?.isUser
      );
      const relegatedIds = new Set<string>(playoffLosers);
      if (relegatedIds.size < 2) {
        const fallbackCandidates = [...sortGrp(prevPrRows)]
          .reverse()
          .filter((r) => !clubById.get(r.teamId)?.isUser && !relegatedIds.has(r.teamId));
        for (const cand of fallbackCandidates) {
          if (relegatedIds.size >= 2) break;
          relegatedIds.add(cand.teamId);
        }
      }

      const stayingClubs = [...prevGA, ...prevGB]
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId)!)
        .filter((c) => c && c.state === 'PR' && ['A', 'B', 'C', 'D', 'EST'].includes(c.division));

      const div2PrPool = clubs
        .filter(
          (c) =>
            c.state === 'PR' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = div2PrPool.slice(0, Math.min(2, div2PrPool.length));
      for (const c of [...stayingClubs, ...promotedClubs]) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  }

  // Campeonato Catarinense (2028+): Os 2 últimos da 1ª fase (9º e 10º) caem para a Série B estadual
  // e os 2 melhores clubes catarinenses fora da elite sobem para a edição seguinte.
  if (
    cfg.key === 'catarinense' &&
    year >= 2028 &&
    Array.isArray(prevStandingsEstadual) &&
    prevStandingsEstadual.length > 0
  ) {
    const prevScRows = prevStandingsEstadual
      .filter((s) => s.group === cfg.name && clubById.has(s.teamId))
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.won - a.won ||
          b.goalDifference - a.goalDifference ||
          b.goalsFor - a.goalsFor
      );

    if (prevScRows.length >= 10 && prevScRows.every((r) => r.played >= 9)) {
      const prevIds = new Set(prevScRows.map((r) => r.teamId));
      const relegableCandidates = [...prevScRows]
        .reverse()
        .filter((r) => !clubById.get(r.teamId)?.isUser);
      const relegatedIds = new Set(relegableCandidates.slice(0, 2).map((r) => r.teamId));

      const stayingClubs = prevScRows
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId)!)
        .filter((c) => c && c.state === 'SC' && ['A', 'B', 'C', 'D', 'EST'].includes(c.division));

      const serieBScPool = clubs
        .filter(
          (c) =>
            c.state === 'SC' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = serieBScPool.slice(0, Math.min(2, serieBScPool.length));
      for (const c of [...stayingClubs, ...promotedClubs]) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  }

  // Campeonato Goiano (2028+): Os 2 últimos (6º de cada grupo / 2 piores campanhas) caem para a Divisão de Acesso
  // e os 2 melhores clubes goianos fora da elite sobem para a edição seguinte.
  if (
    cfg.key === 'goiano' &&
    year >= 2028 &&
    Array.isArray(prevStandingsEstadual) &&
    prevStandingsEstadual.length > 0
  ) {
    const prevGoRows = prevStandingsEstadual
      .filter((s) => s.group === cfg.name && clubById.has(s.teamId))
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.won - a.won ||
          b.goalDifference - a.goalDifference ||
          b.goalsFor - a.goalsFor
      );

    if (prevGoRows.length >= 12 && prevGoRows.every((r) => r.played >= 5)) {
      const prevIds = new Set(prevGoRows.map((r) => r.teamId));
      const relegableCandidates = [...prevGoRows]
        .reverse()
        .filter((r) => !clubById.get(r.teamId)?.isUser);
      const relegatedIds = new Set(relegableCandidates.slice(0, 2).map((r) => r.teamId));

      const stayingClubs = prevGoRows
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId)!)
        .filter((c) => c && c.state === 'GO' && ['A', 'B', 'C', 'D', 'EST'].includes(c.division));

      const div2GoPool = clubs
        .filter(
          (c) =>
            c.state === 'GO' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = div2GoPool.slice(0, Math.min(2, div2GoPool.length));
      for (const c of [...stayingClubs, ...promotedClubs]) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  }

  // Campeonato Brasiliense / Candangão (2028+): Os 2 últimos da 1ª fase (9º e 10º) caem para a Série B do DF
  // e os 2 melhores clubes brasilienses fora da elite sobem para a edição seguinte.
  if (
    cfg.key === 'brasiliense' &&
    year >= 2028 &&
    Array.isArray(prevStandingsEstadual) &&
    prevStandingsEstadual.length > 0
  ) {
    const prevDfRows = prevStandingsEstadual
      .filter((s) => s.group === cfg.name && clubById.has(s.teamId))
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.won - a.won ||
          b.goalDifference - a.goalDifference ||
          b.goalsFor - a.goalsFor
      );

    if (prevDfRows.length >= 10 && prevDfRows.every((r) => r.played >= 9)) {
      const prevIds = new Set(prevDfRows.map((r) => r.teamId));
      const relegableCandidates = [...prevDfRows]
        .reverse()
        .filter((r) => !clubById.get(r.teamId)?.isUser);
      const relegatedIds = new Set(relegableCandidates.slice(0, 2).map((r) => r.teamId));

      const stayingClubs = prevDfRows
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId)!)
        .filter((c) => c && c.state === 'DF' && ['A', 'B', 'C', 'D', 'EST'].includes(c.division));

      const serieBDfPool = clubs
        .filter(
          (c) =>
            c.state === 'DF' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = serieBDfPool.slice(0, Math.min(2, serieBDfPool.length));
      for (const c of [...stayingClubs, ...promotedClubs]) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  }

  // Campeonato Mato-Grossense (2028+): Os 2 últimos da 1ª fase (9º e 10º) descem para a Segunda Divisão de MT
  // e os 2 melhores clubes mato-grossenses fora da elite sobem para a edição seguinte.
  if (
    cfg.key === 'matogrossense' &&
    year >= 2028 &&
    Array.isArray(prevStandingsEstadual) &&
    prevStandingsEstadual.length > 0
  ) {
    const prevMtRows = prevStandingsEstadual
      .filter((s) => s.group === cfg.name && clubById.has(s.teamId))
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.won - a.won ||
          b.goalDifference - a.goalDifference ||
          b.goalsFor - a.goalsFor
      );

    if (prevMtRows.length >= 10 && prevMtRows.every((r) => r.played >= 9)) {
      const prevIds = new Set(prevMtRows.map((r) => r.teamId));
      const relegableCandidates = [...prevMtRows]
        .reverse()
        .filter((r) => !clubById.get(r.teamId)?.isUser);
      const relegatedIds = new Set(relegableCandidates.slice(0, 2).map((r) => r.teamId));

      const stayingClubs = prevMtRows
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId)!)
        .filter((c) => c && c.state === 'MT' && ['A', 'B', 'C', 'D', 'EST'].includes(c.division));

      const segDivMtPool = clubs
        .filter(
          (c) =>
            c.state === 'MT' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = segDivMtPool.slice(0, Math.min(2, segDivMtPool.length));
      for (const c of [...stayingClubs, ...promotedClubs]) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  }

  // Campeonato Sul-Mato-Grossense (2028+): Os 2 últimos da 1ª fase (9º e 10º) caem para a Série B de MS
  // e os 2 melhores clubes sul-mato-grossenses fora da elite sobem para a edição seguinte.
  if (
    cfg.key === 'sulmatogrossense' &&
    year >= 2028 &&
    Array.isArray(prevStandingsEstadual) &&
    prevStandingsEstadual.length > 0
  ) {
    const prevMsRows = prevStandingsEstadual
      .filter((s) => s.group === cfg.name && clubById.has(s.teamId))
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.won - a.won ||
          b.goalDifference - a.goalDifference ||
          b.goalsFor - a.goalsFor
      );

    if (prevMsRows.length >= 10 && prevMsRows.every((r) => r.played >= 9)) {
      const prevIds = new Set(prevMsRows.map((r) => r.teamId));
      const relegableCandidates = [...prevMsRows]
        .reverse()
        .filter((r) => !clubById.get(r.teamId)?.isUser);
      const relegatedIds = new Set(relegableCandidates.slice(0, 2).map((r) => r.teamId));

      const stayingClubs = prevMsRows
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId)!)
        .filter((c) => c && c.state === 'MS' && ['A', 'B', 'C', 'D', 'EST'].includes(c.division));

      const serieBMsPool = clubs
        .filter(
          (c) =>
            c.state === 'MS' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = serieBMsPool.slice(0, Math.min(2, serieBMsPool.length));
      for (const c of [...stayingClubs, ...promotedClubs]) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  }

  // Campeonato Rondoniense (2028+): O último colocado da 1ª fase (8º) cai para a Série B de RO
  // e o melhor clube rondoniense fora da elite sobe para a edição seguinte.
  if (
    cfg.key === 'rondoniense' &&
    year >= 2028 &&
    Array.isArray(prevStandingsEstadual) &&
    prevStandingsEstadual.length > 0
  ) {
    const prevRoRows = prevStandingsEstadual
      .filter((s) => s.group === cfg.name && clubById.has(s.teamId))
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.won - a.won ||
          b.goalDifference - a.goalDifference ||
          b.goalsFor - a.goalsFor
      );

    if (prevRoRows.length >= 8 && prevRoRows.every((r) => r.played >= 7)) {
      const prevIds = new Set(prevRoRows.map((r) => r.teamId));
      const relegableCandidates = [...prevRoRows]
        .reverse()
        .filter((r) => !clubById.get(r.teamId)?.isUser);
      const relegatedIds = new Set(relegableCandidates.slice(0, 1).map((r) => r.teamId));

      const stayingClubs = prevRoRows
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId)!)
        .filter((c) => c && c.state === 'RO' && ['A', 'B', 'C', 'D', 'EST'].includes(c.division));

      const serieBRoPool = clubs
        .filter(
          (c) =>
            c.state === 'RO' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = serieBRoPool.slice(0, Math.min(1, serieBRoPool.length));
      for (const c of [...stayingClubs, ...promotedClubs]) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  }

  // Campeonato Roraimense (2028+): O último colocado da 1ª fase (8º) cai para a divisão de acesso de RR
  // e o melhor clube roraimense fora da elite sobe para a edição seguinte.
  if (
    cfg.key === 'roraimense' &&
    year >= 2028 &&
    Array.isArray(prevStandingsEstadual) &&
    prevStandingsEstadual.length > 0
  ) {
    const prevRrRows = prevStandingsEstadual
      .filter((s) => s.group === cfg.name && clubById.has(s.teamId))
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.won - a.won ||
          b.goalDifference - a.goalDifference ||
          b.goalsFor - a.goalsFor
      );

    if (prevRrRows.length >= 8 && prevRrRows.every((r) => r.played >= 7)) {
      const prevIds = new Set(prevRrRows.map((r) => r.teamId));
      const relegableCandidates = [...prevRrRows]
        .reverse()
        .filter((r) => !clubById.get(r.teamId)?.isUser);
      const relegatedIds = new Set(relegableCandidates.slice(0, 1).map((r) => r.teamId));

      const stayingClubs = prevRrRows
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId)!)
        .filter((c) => c && c.state === 'RR' && ['A', 'B', 'C', 'D', 'EST'].includes(c.division));

      const serieBRrPool = clubs
        .filter(
          (c) =>
            c.state === 'RR' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = serieBRrPool.slice(0, Math.min(1, serieBRrPool.length));
      for (const c of [...stayingClubs, ...promotedClubs]) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  }

  // Campeonato Acreano (2028+): Os 2 últimos da 1ª fase (7º e 8º) caem para a Série B do Acre
  // e os 2 melhores clubes acreanos fora da elite sobem para a edição seguinte.
  if (
    cfg.key === 'acreano' &&
    year >= 2028 &&
    Array.isArray(prevStandingsEstadual) &&
    prevStandingsEstadual.length > 0
  ) {
    const prevAcRows = prevStandingsEstadual
      .filter((s) => s.group === cfg.name && clubById.has(s.teamId))
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.won - a.won ||
          b.goalDifference - a.goalDifference ||
          b.goalsFor - a.goalsFor
      );

    if (prevAcRows.length >= 8 && prevAcRows.every((r) => r.played >= 7)) {
      const prevIds = new Set(prevAcRows.map((r) => r.teamId));
      const relegableCandidates = [...prevAcRows]
        .reverse()
        .filter((r) => !clubById.get(r.teamId)?.isUser);
      const relegatedIds = new Set(relegableCandidates.slice(0, 2).map((r) => r.teamId));

      const stayingClubs = prevAcRows
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId)!)
        .filter((c) => c && c.state === 'AC' && ['A', 'B', 'C', 'D', 'EST'].includes(c.division));

      const serieBAcPool = clubs
        .filter(
          (c) =>
            c.state === 'AC' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = serieBAcPool.slice(0, Math.min(2, serieBAcPool.length));
      for (const c of [...stayingClubs, ...promotedClubs]) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  }

  // Campeonato Amapaense (2028+): Os 2 últimos da 1ª fase (7º e 8º) caem para a Série B do Amapá
  // e os 2 melhores clubes amapaenses fora da elite sobem para a edição seguinte.
  if (
    cfg.key === 'amapaense' &&
    year >= 2028 &&
    Array.isArray(prevStandingsEstadual) &&
    prevStandingsEstadual.length > 0
  ) {
    const prevApRows = prevStandingsEstadual
      .filter((s) => s.group === cfg.name && clubById.has(s.teamId))
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.won - a.won ||
          b.goalDifference - a.goalDifference ||
          b.goalsFor - a.goalsFor
      );

    if (prevApRows.length >= 8 && prevApRows.every((r) => r.played >= 7)) {
      const prevIds = new Set(prevApRows.map((r) => r.teamId));
      const relegableCandidates = [...prevApRows]
        .reverse()
        .filter((r) => !clubById.get(r.teamId)?.isUser);
      const relegatedIds = new Set(relegableCandidates.slice(0, 2).map((r) => r.teamId));

      const stayingClubs = prevApRows
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId)!)
        .filter((c) => c && c.state === 'AP' && ['A', 'B', 'C', 'D', 'EST'].includes(c.division));

      const serieBApPool = clubs
        .filter(
          (c) =>
            c.state === 'AP' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = serieBApPool.slice(0, Math.min(2, serieBApPool.length));
      for (const c of [...stayingClubs, ...promotedClubs]) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  }

  // Campeonato Tocantinense (2028+): Os 2 últimos da 1ª fase (7º e 8º) caem para a 2ª Divisão do Tocantins
  // e os 2 melhores clubes tocantinenses fora da elite sobem para a edição seguinte.
  if (
    cfg.key === 'tocantinense' &&
    year >= 2028 &&
    Array.isArray(prevStandingsEstadual) &&
    prevStandingsEstadual.length > 0
  ) {
    const prevToRows = prevStandingsEstadual
      .filter((s) => s.group === cfg.name && clubById.has(s.teamId))
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.won - a.won ||
          b.goalDifference - a.goalDifference ||
          b.goalsFor - a.goalsFor
      );

    if (prevToRows.length >= 8 && prevToRows.every((r) => r.played >= 7)) {
      const prevIds = new Set(prevToRows.map((r) => r.teamId));
      const relegableCandidates = [...prevToRows]
        .reverse()
        .filter((r) => !clubById.get(r.teamId)?.isUser);
      const relegatedIds = new Set(relegableCandidates.slice(0, 2).map((r) => r.teamId));

      const stayingClubs = prevToRows
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId)!)
        .filter((c) => c && c.state === 'TO' && ['A', 'B', 'C', 'D', 'EST'].includes(c.division));

      const serieBToPool = clubs
        .filter(
          (c) =>
            c.state === 'TO' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = serieBToPool.slice(0, Math.min(2, serieBToPool.length));
      for (const c of [...stayingClubs, ...promotedClubs]) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  }

  // Campeonato Amazonense (2028+): Apenas o 8º colocado da 1ª fase cai para a Série B do Amazonas
  // e o melhor clube amazonense fora da elite sobe para a edição seguinte.
  if (
    cfg.key === 'amazonense' &&
    year >= 2028 &&
    Array.isArray(prevStandingsEstadual) &&
    prevStandingsEstadual.length > 0
  ) {
    const prevAmRows = prevStandingsEstadual
      .filter((s) => s.group === cfg.name && clubById.has(s.teamId))
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.won - a.won ||
          b.goalDifference - a.goalDifference ||
          b.goalsFor - a.goalsFor
      );

    if (prevAmRows.length >= 8 && prevAmRows.every((r) => r.played >= 7)) {
      const prevIds = new Set(prevAmRows.map((r) => r.teamId));
      const relegableCandidates = [...prevAmRows]
        .reverse()
        .filter((r) => !clubById.get(r.teamId)?.isUser);
      const relegatedIds = new Set(relegableCandidates.slice(0, 1).map((r) => r.teamId));

      const stayingClubs = prevAmRows
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId)!)
        .filter((c) => c && c.state === 'AM' && ['A', 'B', 'C', 'D', 'EST'].includes(c.division));

      const serieBAmPool = clubs
        .filter(
          (c) =>
            c.state === 'AM' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = serieBAmPool.slice(0, Math.min(1, serieBAmPool.length));
      for (const c of [...stayingClubs, ...promotedClubs]) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  }

  // Campeonato Cearense (CE) 2028+: os 2 últimos colocados (9º e 10º) descem para a Série B do Cearense
  // e 2 clubes da Série B CE (fora da elite da temporada anterior) sobem à Série A estadual.
  if (cfg.key === 'cearense' && year > 2027 && prevStandingsEstadual && prevStandingsEstadual.length > 0) {
    const prevCeRows = prevStandingsEstadual.filter((s) => s.group === cfg.name);
    if (prevCeRows.length >= 10) {
      const prevCeIds = new Set(prevCeRows.map((r) => r.teamId));
      const relegatedIds = new Set(prevCeRows.slice(-2).map((r) => r.teamId));
      const stayingClubs = prevCeRows
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId))
        .filter((c): c is Club => Boolean(c));

      const serieBCePool = clubs
        .filter(
          (c) =>
            c.state === 'CE' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevCeIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = serieBCePool.slice(0, Math.min(2, serieBCePool.length));
      // Mantém ordenação pelo ranking FCF (divisão nacional / reputação) para distribuir os 5 mandos de campo
      const nextCeElite = [...stayingClubs, ...promotedClubs].sort((a, b) => {
        const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
        if (d !== 0) return d;
        if (b.reputation !== a.reputation) return b.reputation - a.reputation;
        return a.id.localeCompare(b.id);
      });
      for (const c of nextCeElite) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  }

  // Campeonato Maranhense (MA) 2028+: apenas o último colocado (8º) cai para a Série B do Maranhense
  // e 1 clube da Série B MA (fora da elite da temporada anterior) sobe à Série A estadual.
  if (cfg.key === 'maranhense' && year > 2027 && prevStandingsEstadual && prevStandingsEstadual.length > 0) {
    const prevMaRows = prevStandingsEstadual.filter((s) => s.group === cfg.name);
    if (prevMaRows.length >= 8) {
      const prevMaIds = new Set(prevMaRows.map((r) => r.teamId));
      const relegatedIds = new Set(prevMaRows.slice(-1).map((r) => r.teamId));
      const stayingClubs = prevMaRows
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId))
        .filter((c): c is Club => Boolean(c));

      const serieBMaPool = clubs
        .filter(
          (c) =>
            c.state === 'MA' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevMaIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = serieBMaPool.slice(0, Math.min(1, serieBMaPool.length));
      // Mantém os 4 melhores posicionados primeiro para receberem os 4 mandos na 1ª fase
      const nextMaElite = [...stayingClubs, ...promotedClubs];
      for (const c of nextMaElite) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  }

  // Campeonato Piauiense (PI) 2028+: os 2 últimos colocados (7º e 8º) descem para a Série B do Piauiense
  // e 2 clubes da Série B PI (fora da elite da temporada anterior) sobem à Série A estadual.
  if (cfg.key === 'piauiense' && year > 2027 && prevStandingsEstadual && prevStandingsEstadual.length > 0) {
    const prevPiRows = prevStandingsEstadual.filter((s) => s.group === cfg.name);
    if (prevPiRows.length >= 8) {
      const prevPiIds = new Set(prevPiRows.map((r) => r.teamId));
      const relegatedIds = new Set(prevPiRows.slice(-2).map((r) => r.teamId));
      const stayingClubs = prevPiRows
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId))
        .filter((c): c is Club => Boolean(c));

      const serieBPiPool = clubs
        .filter(
          (c) =>
            c.state === 'PI' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevPiIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = serieBPiPool.slice(0, Math.min(2, serieBPiPool.length));
      for (const c of [...stayingClubs, ...promotedClubs]) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  }

  // Campeonato Paraibano (PB) 2028+: os 2 últimos colocados (9º e 10º) descem para a 2ª divisão
  // e 2 clubes da 2ª divisão PB sobem; os 5 melhores da temporada anterior ficam primeiro para receber 5 mandos na 1ª fase.
  if (cfg.key === 'paraibano' && year > 2027 && prevStandingsEstadual && prevStandingsEstadual.length > 0) {
    const prevPbRows = prevStandingsEstadual.filter((s) => s.group === cfg.name);
    if (prevPbRows.length >= 10) {
      const prevPbIds = new Set(prevPbRows.map((r) => r.teamId));
      const relegatedIds = new Set(prevPbRows.slice(-2).map((r) => r.teamId));
      const stayingClubs = prevPbRows
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId))
        .filter((c): c is Club => Boolean(c));

      const serieBPbPool = clubs
        .filter(
          (c) =>
            c.state === 'PB' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevPbIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = serieBPbPool.slice(0, Math.min(2, serieBPbPool.length));
      for (const c of [...stayingClubs, ...promotedClubs]) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  } else if (cfg.key === 'pernambucano' && year >= 2028 && prevStandingsEstadual && prevStandingsEstadual.length > 0) {
    // Pernambucano (PE): apenas o último colocado (10º) cai para a Série A2; 1 promovido sobe
    const prevPeRows = prevStandingsEstadual
      .filter((s) => s.group === cfg.name)
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.won - a.won ||
          b.goalDifference - a.goalDifference ||
          b.goalsFor - a.goalsFor
      );

    if (prevPeRows.length >= 10) {
      const prevPeIds = new Set(prevPeRows.map((r) => r.teamId));
      const relegatedIds = new Set(prevPeRows.slice(-1).map((r) => r.teamId));
      const stayingClubs = prevPeRows
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId))
        .filter((c): c is Club => Boolean(c));

      const serieA2PePool = clubs
        .filter(
          (c) =>
            c.state === 'PE' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevPeIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = serieA2PePool.slice(0, Math.min(1, serieA2PePool.length));
      for (const c of [...stayingClubs, ...promotedClubs]) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  } else if (cfg.key === 'alagoano' && year >= 2028 && prevStandingsEstadual && prevStandingsEstadual.length > 0) {
    // Alagoano (AL): apenas o último colocado (8º) cai para a Série B; 1 promovido sobe
    const prevAlRows = prevStandingsEstadual
      .filter((s) => s.group === cfg.name)
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.won - a.won ||
          b.goalDifference - a.goalDifference ||
          b.goalsFor - a.goalsFor
      );

    if (prevAlRows.length >= 8) {
      const prevAlIds = new Set(prevAlRows.map((r) => r.teamId));
      const relegatedIds = new Set(prevAlRows.slice(-1).map((r) => r.teamId));
      const stayingClubs = prevAlRows
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId))
        .filter((c): c is Club => Boolean(c));

      const serieBAlPool = clubs
        .filter(
          (c) =>
            c.state === 'AL' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevAlIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = serieBAlPool.slice(0, Math.min(1, serieBAlPool.length));
      for (const c of [...stayingClubs, ...promotedClubs]) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  } else if (cfg.key === 'sergipano' && year >= 2028 && prevStandingsEstadual && prevStandingsEstadual.length > 0) {
    // Sergipano (SE): os 2 piores na classificação geral da 1ª fase (9º e 10º), independente do grupo, caem para a Série A2; 2 sobem
    const prevSeRows = prevStandingsEstadual
      .filter((s) => s.group === cfg.name)
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.won - a.won ||
          b.goalDifference - a.goalDifference ||
          b.goalsFor - a.goalsFor
      );

    if (prevSeRows.length >= 10) {
      const prevSeIds = new Set(prevSeRows.map((r) => r.teamId));
      const relegatedIds = new Set(prevSeRows.slice(-2).map((r) => r.teamId));
      const stayingClubs = prevSeRows
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId))
        .filter((c): c is Club => Boolean(c));

      const serieA2SePool = clubs
        .filter(
          (c) =>
            c.state === 'SE' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevSeIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = serieA2SePool.slice(0, Math.min(2, serieA2SePool.length));
      for (const c of [...stayingClubs, ...promotedClubs]) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  } else if (cfg.key === 'baiano' && year >= 2028 && prevStandingsEstadual && prevStandingsEstadual.length > 0) {
    // Baiano (BA): 2 últimos colocados (9º e 10º) caem para a Série B; 2 clubes da Série B BA sobem
    const prevBaRows = prevStandingsEstadual
      .filter((s) => s.group === cfg.name)
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.won - a.won ||
          b.goalDifference - a.goalDifference ||
          b.goalsFor - a.goalsFor
      );

    if (prevBaRows.length >= 10) {
      const prevBaIds = new Set(prevBaRows.map((r) => r.teamId));
      const relegatedIds = new Set(prevBaRows.slice(-2).map((r) => r.teamId));
      const stayingClubs = prevBaRows
        .filter((r) => !relegatedIds.has(r.teamId))
        .map((r) => clubById.get(r.teamId))
        .filter((c): c is Club => Boolean(c));

      const serieBBaPool = clubs
        .filter(
          (c) =>
            c.state === 'BA' &&
            ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
            !prevBaIds.has(c.id)
        )
        .sort((a, b) => {
          const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return a.id.localeCompare(b.id);
        });

      const promotedClubs = serieBBaPool.slice(0, Math.min(2, serieBBaPool.length));
      for (const c of [...stayingClubs, ...promotedClubs]) {
        if (!used.has(c.id) && selected.length < cfg.clubsCount) {
          selected.push(c);
          used.add(c.id);
        }
      }
    }
  }

  for (const cid of cfg.defaultClubIds) {
    if (selected.length >= cfg.clubsCount) break;
    const c = clubById.get(cid);
    if (c && !used.has(c.id) && c.state === cfg.uf && ['A', 'B', 'C', 'D', 'EST'].includes(c.division)) {
      selected.push(c);
      used.add(c.id);
    }
  }

  // Fill any missing slots from clubs of the same UF
  if (selected.length < cfg.clubsCount) {
    const extras = clubs
      .filter(
        (c) =>
          c.state === cfg.uf &&
          ['A', 'B', 'C', 'D', 'EST'].includes(c.division) &&
          !used.has(c.id)
      )
      .sort((a, b) => {
        const d = (divOrder[a.division] || 6) - (divOrder[b.division] || 6);
        if (d !== 0) return d;
        return b.reputation - a.reputation;
      });
    for (const ex of extras) {
      if (selected.length >= cfg.clubsCount) break;
      selected.push(ex);
      used.add(ex.id);
    }
  }

  const participants = selected.slice(0, cfg.clubsCount);

  // Guarantee that if the user controls a club from this UF, it participates in its State Championship
  const userStateClub = clubs.find(
    (c) => c.isUser && c.state === cfg.uf && ['A', 'B', 'C', 'D', 'EST'].includes(c.division)
  );
  if (userStateClub && !participants.some((p) => p.id === userStateClub.id) && participants.length > 0) {
    participants[participants.length - 1] = userStateClub;
  }

  return participants;
}

function getEstadualQfTiesCount(cfg: EstadualCompetitionConfig): number {
  if (cfg.qfLegs === 0) return 0;
  switch (cfg.knockoutModel) {
    case 'TOP8_OVERALL_QF':
    case 'TOP4_PER_GROUP_QF':
      return 4;
    case 'TOP1_BYE_2TO7_QF':
      return 3;
    case 'TOP2_BYE_3TO6_QF':
    case 'TWO_GROUPS_TOP1_BYE_2TO3_QF':
      return 2;
    default:
      return 0;
  }
}

/**
 * Generates all 27 Official Brazilian State Championships (Campeonatos Estaduais 2026)
 * starting January 15, preserving Campeonato Potiguar (RN) identically while implementing
 * the real 2026 formats for the other 26 Federations.
 */
export function generateEstadualFixtures(
  clubs: Club[],
  year: number = 2026,
  prevStandingsEstadual?: Standing[],
  prevFixturesEstadual?: Fixture[]
): {
  fixtures: Fixture[];
  standings: Standing[];
} {
  const fixtures: Fixture[] = [];
  const standings: Standing[] = [];
  const clubById = new Map<string, Club>(clubs.map((c) => [c.id, c]));

  for (const cfg of ESTADUAIS_2026_CONFIG) {
    const participants = resolveEstadualParticipants(
      cfg,
      clubs,
      clubById,
      prevStandingsEstadual,
      year,
      prevFixturesEstadual
    );
    if (participants.length < 4) continue;

    const participantIds = participants.map((c) => c.id);
    const participantSet = new Set(participantIds);
    const stateName = cfg.name;
    const key = cfg.key;

    // Resolve sub-groups if applicable (RJ, MG, RS, PR, SC, CE, PA, AM)
    const subGroupByTeam = new Map<string, string>();
    const resolvedSubGroups: Array<{ label: string; teamIds: string[] }> = [];
    if (cfg.groups && cfg.groups.length >= 2) {
      const assignedInSub = new Set<string>();
      for (const grp of cfg.groups) {
        const validIds = grp.clubIds.filter((id) => participantSet.has(id));
        validIds.forEach((id) => assignedInSub.add(id));
        resolvedSubGroups.push({ label: grp.groupLabel, teamIds: [...validIds] });
      }
      // Distribute any swapped/promoted UF clubs into whichever sub-group has fewer clubs
      const targetPerGroup = Math.ceil(participantIds.length / cfg.groups.length);
      for (const pid of participantIds) {
        if (assignedInSub.has(pid)) continue;
        const targetGrp =
          resolvedSubGroups.find((g) => g.teamIds.length < targetPerGroup) ||
          resolvedSubGroups[resolvedSubGroups.length - 1];
        if (targetGrp) {
          targetGrp.teamIds.push(pid);
          assignedInSub.add(pid);
        }
      }
      resolvedSubGroups.forEach((g) => {
        g.teamIds.forEach((id) => subGroupByTeam.set(id, g.label));
      });
    }

    // Create Standings entries
    participantIds.forEach((tId) => {
      standings.push({
        teamId: tId,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDifference: 0,
        points: 0,
        form: [],
        group: stateName,
        subGroup: subGroupByTeam.get(tId),
      });
    });

    const estadualTier: 'serie_a' | 'serie_b' | 'other' = clubs.some(
      (c) => c.division === 'A' && c.state === cfg.uf
    )
      ? 'serie_a'
      : clubs.some((c) => c.division === 'B' && c.state === cfg.uf)
      ? 'serie_b'
      : 'other';

    const sched =
      cfg.key === 'mineiro'
        ? year === 2027
          ? {
              groupDates: [
                '2027-01-03',
                '2027-01-13',
                '2027-01-17',
                '2027-01-20',
                '2027-01-23',
                '2027-01-31',
              ],
              qfDates: ['2027-02-07', '2027-02-14'],
              sfDates: ['2027-02-18', '2027-02-21'],
              finalDates: ['2027-02-28', '2027-03-07'],
            }
          : {
              groupDates: [
                `${year}-01-06`,
                `${year}-01-10`,
                `${year}-01-13`,
                `${year}-01-17`,
                `${year}-01-20`,
                `${year}-01-24`,
              ],
              qfDates: [`${year}-01-31`, `${year}-02-06`],
              sfDates: [`${year}-02-14`, `${year}-02-21`],
              finalDates: [`${year}-02-28`, `${year}-03-07`],
            }
        : cfg.key === 'capixaba'
        ? year === 2027
          ? {
              groupDates: [
                '2027-01-12',
                '2027-01-17',
                '2027-01-20',
                '2027-01-23',
                '2027-01-31',
                '2027-02-04',
                '2027-02-07',
                '2027-02-14',
                '2027-02-18',
              ],
              qfDates: ['2027-02-21', '2027-02-28'],
              sfDates: ['2027-03-07', '2027-03-14'],
              finalDates: ['2027-03-21', '2027-03-28'],
            }
          : {
              groupDates: [
                `${year}-01-13`,
                `${year}-01-17`,
                `${year}-01-20`,
                `${year}-01-24`,
                `${year}-01-27`,
                `${year}-01-31`,
                `${year}-02-03`,
                `${year}-02-07`,
                `${year}-02-14`,
              ],
              qfDates: [`${year}-02-21`, `${year}-02-28`],
              sfDates: [`${year}-03-07`, `${year}-03-14`],
              finalDates: [`${year}-03-21`, `${year}-03-28`],
            }
        : cfg.key === 'gaucho'
        ? {
            groupDates: [
              year === 2027 ? '2027-01-09' : `${year}-01-10`,
              `${year}-01-13`,
              `${year}-01-17`,
              `${year}-01-20`,
              year === 2027 ? '2027-01-23' : `${year}-01-24`,
              `${year}-01-31`,
            ],
            qfDates: [`${year}-02-07`],
            sfDates: [`${year}-02-14`, `${year}-02-21`],
            finalDates: [`${year}-02-28`, `${year}-03-07`],
          }
        : cfg.key === 'paranaense'
        ? year === 2027
          ? {
              groupDates: [
                '2027-01-06',
                '2027-01-13',
                '2027-01-17',
                '2027-01-20',
                '2027-01-23',
                '2027-01-31',
              ],
              qfDates: ['2027-02-07', '2027-02-14'],
              sfDates: ['2027-02-18', '2027-02-21'],
              finalDates: ['2027-02-28', '2027-03-07'],
            }
          : {
              groupDates: [
                `${year}-01-06`,
                `${year}-01-09`,
                `${year}-01-13`,
                `${year}-01-16`,
                `${year}-01-20`,
                `${year}-01-24`,
              ],
              qfDates: [`${year}-01-31`, `${year}-02-06`],
              sfDates: [`${year}-02-14`, `${year}-02-21`],
              finalDates: [`${year}-02-28`, `${year}-03-07`],
            }
        : cfg.key === 'catarinense'
        ? year === 2027
          ? {
              groupDates: [
                '2027-01-09',
                '2027-01-13',
                '2027-01-17',
                '2027-01-20',
                '2027-01-23',
                '2027-01-31',
                '2027-02-07',
                '2027-02-14',
                '2027-02-18',
              ],
              qfDates: [],
              sfDates: ['2027-02-21', '2027-02-25'],
              finalDates: ['2027-02-28', '2027-03-07'],
            }
          : {
              groupDates: [
                `${year}-01-09`,
                `${year}-01-13`,
                `${year}-01-17`,
                `${year}-01-20`,
                `${year}-01-24`,
                `${year}-01-27`,
                `${year}-01-31`,
                `${year}-02-03`,
                `${year}-02-07`,
              ],
              qfDates: [],
              sfDates: [`${year}-02-14`, `${year}-02-21`],
              finalDates: [`${year}-02-28`, `${year}-03-07`],
            }
        : cfg.key === 'brasiliense'
        ? {
            groupDates: [
              `${year}-01-09`,
              `${year}-01-13`,
              `${year}-01-17`,
              `${year}-01-20`,
              `${year}-01-31`,
              `${year}-02-07`,
              `${year}-02-14`,
              `${year}-02-21`,
              `${year}-02-28`,
            ],
            qfDates: [],
            sfDates: year === 2027 ? ['2027-03-07', '2027-03-13'] : [`${year}-03-07`, `${year}-03-14`],
            finalDates: [`${year}-03-20`],
          }
        : cfg.key === 'matogrossense'
        ? {
            groupDates: [
              `${year}-01-09`,
              `${year}-01-13`,
              `${year}-01-17`,
              `${year}-01-20`,
              year === 2027 ? '2027-01-23' : `${year}-01-24`,
              `${year}-01-31`,
              `${year}-02-04`,
              `${year}-02-07`,
              `${year}-02-14`,
            ],
            qfDates: [`${year}-02-18`],
            sfDates: [`${year}-02-21`, `${year}-02-28`],
            finalDates: [`${year}-03-07`, `${year}-03-14`],
          }
        : cfg.key === 'sulmatogrossense'
        ? year === 2027
          ? {
              groupDates: [
                '2027-01-16',
                '2027-01-20',
                '2027-01-24',
                '2027-01-31',
                '2027-02-04',
                '2027-02-07',
                '2027-02-14',
                '2027-02-20',
                '2027-02-24',
              ],
              qfDates: ['2027-02-28', '2027-03-03'],
              sfDates: ['2027-03-07', '2027-03-10'],
              finalDates: ['2027-03-14', '2027-03-21'],
            }
          : {
              groupDates: [
                `${year}-01-16`,
                `${year}-01-20`,
                `${year}-01-24`,
                `${year}-01-31`,
                `${year}-02-04`,
                `${year}-02-07`,
                `${year}-02-14`,
                `${year}-02-20`,
                `${year}-02-24`,
              ],
              qfDates: [`${year}-02-27`, `${year}-03-03`],
              sfDates: [`${year}-03-06`, `${year}-03-10`],
              finalDates: [`${year}-03-13`, `${year}-03-21`],
            }
        : cfg.key === 'rondoniense'
        ? {
            groupDates: [
              `${year}-01-16`,
              `${year}-01-20`,
              year === 2027 ? '2027-01-23' : `${year}-01-24`,
              `${year}-01-31`,
              `${year}-02-07`,
              `${year}-02-14`,
              `${year}-02-21`,
            ],
            qfDates: [],
            sfDates: [`${year}-02-28`, `${year}-03-04`],
            finalDates: [`${year}-03-07`, `${year}-03-13`],
          }
        : cfg.key === 'roraimense'
        ? year === 2027
          ? {
              groupDates: [
                '2027-01-16',
                '2027-01-20',
                '2027-01-24',
                '2027-01-31',
                '2027-02-07',
                '2027-02-14',
                '2027-02-20',
              ],
              qfDates: [],
              sfDates: ['2027-02-24', '2027-02-28'],
              finalDates: ['2027-03-06'],
            }
          : {
              groupDates: [
                `${year}-01-16`,
                `${year}-01-20`,
                `${year}-01-24`,
                `${year}-01-31`,
                `${year}-02-07`,
                `${year}-02-14`,
                `${year}-02-21`,
              ],
              qfDates: [],
              sfDates: [`${year}-02-28`, `${year}-03-04`],
              finalDates: [`${year}-03-07`],
            }
        : cfg.key === 'acreano'
        ? year === 2027
          ? {
              groupDates: [
                '2027-01-09',
                '2027-01-17',
                '2027-01-23',
                '2027-01-31',
                '2027-02-07',
                '2027-02-14',
                '2027-02-27',
              ],
              qfDates: [],
              sfDates: ['2027-03-07', '2027-03-14'],
              finalDates: ['2027-03-22'],
            }
          : {
              groupDates: [
                `${year}-01-09`,
                `${year}-01-17`,
                `${year}-01-24`,
                `${year}-01-31`,
                `${year}-02-07`,
                `${year}-02-14`,
                `${year}-02-27`,
              ],
              qfDates: [],
              sfDates: [`${year}-03-04`, `${year}-03-07`],
              finalDates: [`${year}-03-13`],
            }
        : cfg.key === 'amapaense'
        ? {
            groupDates: [
              `${year}-01-23`,
              `${year}-01-31`,
              `${year}-02-07`,
              `${year}-02-14`,
              `${year}-02-21`,
              `${year}-02-28`,
              `${year}-03-07`,
            ],
            qfDates: [],
            sfDates: [`${year}-03-13`, `${year}-03-18`],
            finalDates: [`${year}-03-27`],
          }
        : cfg.key === 'tocantinense'
        ? {
            groupDates: [
              `${year}-01-16`,
              `${year}-01-20`,
              year === 2027 ? '2027-01-23' : `${year}-01-24`,
              `${year}-01-31`,
              `${year}-02-07`,
              `${year}-02-14`,
              `${year}-02-21`,
            ],
            qfDates: [],
            sfDates: [`${year}-02-28`, `${year}-03-07`],
            finalDates: [`${year}-03-13`, `${year}-03-21`],
          }
        : cfg.key === 'amazonense'
        ? {
            groupDates: [
              `${year}-01-09`,
              `${year}-01-17`,
              year === 2027 ? '2027-01-23' : `${year}-01-24`,
              `${year}-01-31`,
              `${year}-02-07`,
              `${year}-02-14`,
              `${year}-02-21`,
            ],
            qfDates: [`${year}-02-28`, `${year}-03-04`],
            sfDates: [`${year}-03-07`, `${year}-03-13`],
            finalDates: [`${year}-03-21`],
          }
        : cfg.key === 'cearense'
        ? {
            groupDates: [
              year === 2027 ? '2027-01-03' : `${year}-01-05`,
              `${year}-01-10`,
              `${year}-01-13`,
              `${year}-01-17`,
              `${year}-01-20`,
              year === 2027 ? '2027-01-23' : `${year}-01-24`,
              `${year}-01-31`,
              `${year}-02-07`,
              `${year}-02-14`,
            ],
            qfDates: [],
            sfDates: [`${year}-02-21`],
            finalDates: [`${year}-02-28`, `${year}-03-07`],
          }
        : cfg.key === 'maranhense'
        ? {
            groupDates: [
              `${year}-01-09`,
              `${year}-01-17`,
              year === 2027 ? '2027-01-23' : `${year}-01-24`,
              `${year}-01-31`,
              `${year}-02-07`,
              `${year}-02-14`,
              `${year}-02-21`,
            ],
            qfDates: [],
            sfDates: [`${year}-02-28`, `${year}-03-04`],
            finalDates: [`${year}-03-07`, `${year}-03-13`],
          }
        : cfg.key === 'piauiense'
        ? {
            groupDates: [
              `${year}-01-09`,
              `${year}-01-17`,
              year === 2027 ? '2027-01-23' : `${year}-01-24`,
              `${year}-01-31`,
              `${year}-02-07`,
              `${year}-02-14`,
              `${year}-02-21`,
            ],
            qfDates: [],
            sfDates: [`${year}-02-28`, `${year}-03-07`],
            finalDates: [`${year}-03-13`, `${year}-03-20`],
          }
        : cfg.key === 'paraibano'
        ? year === 2027
          ? {
              groupDates: [
                '2027-01-16',
                '2027-01-20',
                '2027-01-23',
                '2027-01-31',
                '2027-02-04',
                '2027-02-07',
                '2027-02-14',
                '2027-02-20',
                '2027-02-25',
              ],
              qfDates: [],
              sfDates: ['2027-03-07', '2027-03-14'],
              finalDates: ['2027-03-21'],
            }
          : {
              groupDates: [
                `${year}-01-16`,
                `${year}-01-20`,
                `${year}-01-24`,
                `${year}-01-31`,
                `${year}-02-04`,
                `${year}-02-07`,
                `${year}-02-14`,
                `${year}-02-20`,
                `${year}-02-24`,
              ],
              qfDates: [],
              sfDates: [`${year}-02-28`, `${year}-03-07`],
              finalDates: [`${year}-03-14`],
            }
        : cfg.key === 'pernambucano'
        ? {
            groupDates: [
              year === 2027 ? '2027-01-02' : `${year}-01-09`,
              `${year}-01-13`,
              `${year}-01-17`,
              `${year}-01-20`,
              year === 2027 ? '2027-01-23' : `${year}-01-24`,
              `${year}-01-31`,
              `${year}-02-04`,
              `${year}-02-07`,
              `${year}-02-14`,
            ],
            qfDates: [`${year}-02-20`, year === 2027 ? '2027-02-25' : `${year}-02-24`],
            sfDates: [`${year}-02-28`, `${year}-03-04`],
            finalDates: year === 2027 ? ['2027-03-07', '2027-03-13'] : [`${year}-03-07`, `${year}-03-14`],
          }
        : cfg.key === 'alagoano'
        ? {
            groupDates: [
              `${year}-01-09`,
              `${year}-01-13`,
              `${year}-01-17`,
              year === 2027 ? '2027-01-23' : `${year}-01-24`,
              `${year}-01-31`,
              `${year}-02-07`,
              `${year}-02-14`,
            ],
            qfDates: [],
            sfDates: [`${year}-02-20`, year === 2027 ? '2027-02-25' : `${year}-02-24`],
            finalDates: [`${year}-02-28`, `${year}-03-07`],
          }
        : cfg.key === 'sergipano'
        ? {
            groupDates: [
              `${year}-01-09`,
              `${year}-01-13`,
              `${year}-01-17`,
              `${year}-01-20`,
              year === 2027 ? '2027-01-23' : `${year}-01-24`,
              `${year}-01-31`,
              `${year}-02-04`,
              `${year}-02-07`,
              `${year}-02-14`,
              `${year}-02-20`,
            ],
            qfDates: [year === 2027 ? '2027-02-25' : `${year}-02-24`],
            sfDates: [`${year}-02-28`, `${year}-03-07`],
            finalDates: [`${year}-03-14`, `${year}-03-21`],
          }
        : cfg.key === 'baiano'
        ? {
            groupDates: [
              `${year}-01-09`,
              `${year}-01-13`,
              `${year}-01-17`,
              `${year}-01-20`,
              year === 2027 ? '2027-01-23' : `${year}-01-24`,
              `${year}-01-31`,
              `${year}-02-07`,
              `${year}-02-14`,
              `${year}-02-21`,
            ],
            qfDates: [],
            sfDates: [`${year}-02-28`],
            finalDates: [`${year}-03-07`],
          }
        : cfg.key === 'potiguar'
        ? {
            groupDates: [
              `${year}-01-09`,
              `${year}-01-13`,
              `${year}-01-16`,
              `${year}-01-20`,
              `${year}-01-23`,
              `${year}-01-27`,
              `${year}-01-30`,
              `${year}-02-02`,
              `${year}-02-05`,
              `${year}-02-09`,
              `${year}-02-12`,
            ],
            qfDates: [`${year}-02-20`, `${year}-02-27`],
            sfDates: [`${year}-03-03`, `${year}-03-06`],
            finalDates: [`${year}-03-14`, `${year}-03-21`],
          }
        : cfg.key === 'goiano' && year === 2027
        ? {
            groupDates: ['2027-01-03', '2027-01-10', '2027-01-17', '2027-01-24', '2027-01-31'],
            qfDates: ['2027-02-07', '2027-02-14'],
            sfDates: ['2027-02-18', '2027-02-21'],
            finalDates: ['2027-02-28', '2027-03-07'],
          }
        : cfg.key === 'carioca' && year === 2027
        ? {
            groupDates: ['2027-01-12', '2027-01-17', '2027-01-20', '2027-01-24', '2027-01-31', '2027-02-07'],
            qfDates: ['2027-02-14'],
            sfDates: ['2027-02-21'],
            finalDates: ['2027-03-07'],
          }
        : cfg.key === 'paraense' && year === 2027
        ? {
            groupDates: ['2027-01-09', '2027-01-17', '2027-01-23', '2027-01-31', '2027-02-07', '2027-02-14'],
            qfDates: ['2027-02-21'],
            sfDates: ['2027-02-28'],
            finalDates: ['2027-03-07', '2027-03-14'],
          }
        : getEstadualTournamentScheduleDates(
            year,
            cfg.firstPhaseRounds,
            cfg.qfLegs,
            cfg.sfLegs,
            cfg.finalLegs,
            { tier: estadualTier }
          );

    // Garante exatamente as datas oficiais de abertura dos Estaduais 2027 (Sr. Goool / FBF / FPF / FERJ)
    if (year === 2027 && sched.groupDates.length > 0) {
      const official2027OpeningDates: Record<string, string> = {
        pernambucano: '2027-01-02',
        cearense: '2027-01-03',
        goiano: '2027-01-03',
        mineiro: '2027-01-03',
        paranaense: '2027-01-06',
        acreano: '2027-01-09',
        alagoano: '2027-01-09',
        amazonense: '2027-01-09',
        baiano: '2027-01-09',
        brasiliense: '2027-01-09',
        maranhense: '2027-01-09',
        matogrossense: '2027-01-09',
        paraense: '2027-01-09',
        piauiense: '2027-01-09',
        potiguar: '2027-01-09',
        gaucho: '2027-01-09',
        catarinense: '2027-01-09',
        sergipano: '2027-01-09',
        paulistao: '2027-01-09',
        capixaba: '2027-01-12',
        carioca: '2027-01-12',
        sulmatogrossense: '2027-01-16',
        paraibano: '2027-01-16',
        rondoniense: '2027-01-16',
        roraimense: '2027-01-16',
        tocantinense: '2027-01-16',
        amapaense: '2027-01-23',
      };
      const opening = official2027OpeningDates[cfg.key];
      if (opening) {
        sched.groupDates[0] = opening;
      }
    }

    const minEstDate =
      cfg.key === 'pernambucano' && year === 2027
        ? '2027-01-02'
        : cfg.key === 'cearense'
        ? year === 2027
          ? '2027-01-03'
          : `${year}-01-05`
        : cfg.key === 'paranaense'
        ? `${year}-01-06`
        : cfg.key === 'mineiro' || (cfg.key === 'goiano' && year === 2027)
        ? year === 2027
          ? '2027-01-03'
          : `${year}-01-06`
        : cfg.key === 'catarinense' ||
          cfg.key === 'maranhense' ||
          cfg.key === 'piauiense' ||
          cfg.key === 'pernambucano' ||
          cfg.key === 'alagoano' ||
          cfg.key === 'sergipano' ||
          cfg.key === 'baiano' ||
          cfg.key === 'potiguar' ||
          cfg.key === 'gaucho' ||
          cfg.key === 'paraense' ||
          (cfg.key === 'paulistao' && year === 2027) ||
          (cfg.key === 'sulmatogrossense' && year !== 2027)
        ? `${year}-01-09`
        : (cfg.key === 'capixaba' || cfg.key === 'carioca') && year === 2027
        ? '2027-01-12'
        : cfg.key === 'sulmatogrossense' && year === 2027
        ? '2027-01-16'
        : getSeasonStartDate(year);
    const getSafeEstadualTimeForDate = (isoDate: string, idx: number, isClassicMatch: boolean = false): string => {
      const [yy, mm, dd] = isoDate.split('-').map(Number);
      const dow = new Date(yy, mm - 1, dd).getDay();
      if (dow === 4) return '19:00'; // Quinta: 69h até domingo 16:00
      if (dow === 3 || dow === 2) {
        if (isClassicMatch) return '20:30';
        return idx % 2 === 0 ? '19:00' : '20:00';
      }
      if (isClassicMatch) return '18:30';
      return idx % 2 === 0 ? '16:00' : '18:30';
    };

    const potiguarRoundWindows: Array<[string, string]> = [
      [`${year}-01-09`, `${year}-01-10`],
      [`${year}-01-13`, `${year}-01-14`],
      [`${year}-01-16`, `${year}-01-17`],
      [`${year}-01-20`, `${year}-01-21`],
      [`${year}-01-23`, `${year}-01-24`],
      [`${year}-01-27`, `${year}-01-28`],
      [`${year}-01-30`, `${year}-01-31`],
      [`${year}-02-02`, `${year}-02-03`],
      [`${year}-02-05`, `${year}-02-06`],
      [`${year}-02-09`, `${year}-02-10`],
      [`${year}-02-12`, `${year}-02-13`],
    ];
    const potiguarLastKickoffMs = new Map<string, number>();
    const toKickoffMs = (isoDate: string, hhmm: string): number => {
      const [yy, mm, dd] = isoDate.split('-').map(Number);
      const [hh, min] = hhmm.split(':').map(Number);
      return Date.UTC(yy, mm - 1, dd, hh, min);
    };
    const getPotiguarMatchTime = (isoDate: string, idx: number, isClassic: boolean): string => {
      const [yy, mm, dd] = isoDate.split('-').map(Number);
      const dow = new Date(yy, mm - 1, dd).getDay();
      // Terça/Quarta/Quinta/Sexta: 19:00 garante >= 69h até sábado/domingo 16:00
      if (dow >= 2 && dow <= 5) return '19:00';
      if (isClassic) return '16:00';
      return idx % 2 === 0 ? '16:00' : '18:00';
    };

    const pushFirstPhaseRound = (roundNum: number, pairs: Array<[string, string]>) => {
      const dStr =
        sched.groupDates[roundNum - 1] || sched.groupDates[sched.groupDates.length - 1];
      const prevDate = roundNum > 1 ? sched.groupDates[roundNum - 2] : undefined;
      const nextDate = roundNum < sched.groupDates.length ? sched.groupDates[roundNum] : undefined;

      if (cfg.key === 'potiguar') {
        const [day1, day2] = potiguarRoundWindows[roundNum - 1] || [dStr, dStr];
        const minRestMs = 66 * 3600 * 1000;
        const cdbF2Teams2027 = new Set(['abc', 'arn']);
        // Em 2027, 24/01 é Supercopa Rei e 28/01 é Copa do Brasil 2ª Fase:
        // manter R4 em 20/01 libera todos os jogos da R5 em 23/01 (>=69h), e todos os jogos não-CdB da R6 em 27/01.
        const forceDay1Only2027 = year === 2027 && (roundNum === 4 || roundNum === 5 || roundNum === 6);
        // Quantidade alvo de jogos no 2º dia da rodada (máx 2 quando a próxima rodada tem intervalo de 2 dias, garantindo ambos os dias povoados e >= 66h)
        const tightNextGap = roundNum === 2 || roundNum === 4 || roundNum === 6 || roundNum === 7 || roundNum === 8 || roundNum === 10;
        const targetDay2 = forceDay1Only2027 ? 0 : tightNextGap ? 2 : 3;

        let day2Count = 0;
        const assignedDates: string[] = new Array(pairs.length).fill(day1);
        const day1EligibleIdxs: number[] = [];

        pairs.forEach(([hId, aId], mIdx) => {
          // Em 2027, jogos da R6 de ABC e América-RN (que jogam Copa do Brasil Fase 2 em 28/01 19:00) são remarcados para 16/02 (livre entre R11 e Recopa/Quartas)
          if (year === 2027 && roundNum === 6 && (cdbF2Teams2027.has(hId) || cdbF2Teams2027.has(aId))) {
            assignedDates[mIdx] = `${year}-02-16`;
            const cdbKickoffMs = toKickoffMs(`${year}-01-28`, '19:00');
            if (cdbF2Teams2027.has(hId) && cdbKickoffMs > (potiguarLastKickoffMs.get(hId) ?? 0)) {
              potiguarLastKickoffMs.set(hId, cdbKickoffMs);
            }
            if (cdbF2Teams2027.has(aId) && cdbKickoffMs > (potiguarLastKickoffMs.get(aId) ?? 0)) {
              potiguarLastKickoffMs.set(aId, cdbKickoffMs);
            }
            return;
          }
          // Em 2027, Potiguar-RN joga CdB Fase 1 em 06/01 19:30 -> R1 no dia 10/01 garante >=88h de descanso
          if (year === 2027 && roundNum === 1 && (hId === 'rn_pot' || aId === 'rn_pot')) {
            assignedDates[mIdx] = day2;
            day2Count++;
            return;
          }
          const t1 = getPotiguarMatchTime(day1, mIdx, (hId === 'abc' && aId === 'arn') || (hId === 'arn' && aId === 'abc'));
          const day1Ms = toKickoffMs(day1, t1);
          const hLast = potiguarLastKickoffMs.get(hId) ?? 0;
          const aLast = potiguarLastKickoffMs.get(aId) ?? 0;
          if (!forceDay1Only2027 && (day1Ms - hLast < minRestMs || day1Ms - aLast < minRestMs)) {
            assignedDates[mIdx] = day2;
            day2Count++;
          } else {
            day1EligibleIdxs.push(mIdx);
          }
        });

        // Preenche o 2º dia da rodada com jogos elegíveis até atingir targetDay2 (preservando ao menos 2 jogos no 1º dia quando possível)
        for (let i = day1EligibleIdxs.length - 1; i >= 0 && day2Count < targetDay2 && day1EligibleIdxs.length - (day1EligibleIdxs.length - 1 - i) > 2; i--) {
          assignedDates[day1EligibleIdxs[i]] = day2;
          day2Count++;
        }

        pairs.forEach(([homeTeamId, awayTeamId], mIdx) => {
          const isClassic =
            (homeTeamId === 'abc' && awayTeamId === 'arn') ||
            (homeTeamId === 'arn' && awayTeamId === 'abc');
          const matchDate = assignedDates[mIdx];
          const matchTime = getPotiguarMatchTime(matchDate, mIdx, isClassic);
          const kickoffMs = toKickoffMs(matchDate, matchTime);
          // Só atualiza o último jogo cronológico se a partida não for remarcada para o futuro (16/02)
          if (matchDate !== `${year}-02-16`) {
            if (kickoffMs > (potiguarLastKickoffMs.get(homeTeamId) ?? 0)) {
              potiguarLastKickoffMs.set(homeTeamId, kickoffMs);
            }
            if (kickoffMs > (potiguarLastKickoffMs.get(awayTeamId) ?? 0)) {
              potiguarLastKickoffMs.set(awayTeamId, kickoffMs);
            }
          }
          fixtures.push({
            id: `est_${key}_r${roundNum}_m${mIdx}`,
            round: roundNum,
            competition: 'estadual',
            groupName: stateName,
            cupPhase: `${stateName} • Rodada ${roundNum}`,
            homeTeamId,
            awayTeamId,
            homeScore: null,
            awayScore: null,
            played: false,
            date: matchDate,
            time: matchTime,
          });
        });
        return;
      }

      pairs.forEach(([homeTeamId, awayTeamId], mIdx) => {
        if (cfg.key === 'mineiro') {
          const isClassic =
            (homeTeamId === 'cam' && (awayTeamId === 'cru' || awayTeamId === 'ame')) ||
            (awayTeamId === 'cam' && (homeTeamId === 'cru' || homeTeamId === 'ame')) ||
            (homeTeamId === 'cru' && awayTeamId === 'ame') ||
            (awayTeamId === 'cru' && homeTeamId === 'ame');
          fixtures.push({
            id: `est_${key}_r${roundNum}_m${mIdx}`,
            round: roundNum,
            competition: 'estadual',
            groupName: stateName,
            cupPhase: `${stateName} • Rodada ${roundNum}`,
            homeTeamId,
            awayTeamId,
            homeScore: null,
            awayScore: null,
            played: false,
            date: dStr,
            time: getSafeEstadualTimeForDate(dStr, mIdx, isClassic),
          });
          return;
        }
        if (cfg.key === 'capixaba') {
          const isClassic =
            (homeTeamId === 'rbr' && (awayTeamId === 'des' || awayTeamId === 'es_vit')) ||
            (awayTeamId === 'rbr' && (homeTeamId === 'des' || homeTeamId === 'es_vit')) ||
            (homeTeamId === 'des' && awayTeamId === 'es_vit') ||
            (awayTeamId === 'des' && homeTeamId === 'es_vit');
          fixtures.push({
            id: `est_${key}_r${roundNum}_m${mIdx}`,
            round: roundNum,
            competition: 'estadual',
            groupName: stateName,
            cupPhase: `${stateName} • Rodada ${roundNum}`,
            homeTeamId,
            awayTeamId,
            homeScore: null,
            awayScore: null,
            played: false,
            date: dStr,
            time: getSafeEstadualTimeForDate(dStr, mIdx, isClassic),
          });
          return;
        }
        if (cfg.key === 'gaucho') {
          const isClassic =
            (homeTeamId === 'gre' && awayTeamId === 'int') ||
            (homeTeamId === 'int' && awayTeamId === 'gre') ||
            (homeTeamId === 'cax' && awayTeamId === 'juv') ||
            (homeTeamId === 'juv' && awayTeamId === 'cax');
          fixtures.push({
            id: `est_${key}_r${roundNum}_m${mIdx}`,
            round: roundNum,
            competition: 'estadual',
            groupName: stateName,
            cupPhase: `${stateName} • Rodada ${roundNum}`,
            homeTeamId,
            awayTeamId,
            homeScore: null,
            awayScore: null,
            played: false,
            date: dStr,
            time: getSafeEstadualTimeForDate(dStr, mIdx, isClassic),
          });
          return;
        }
        if (cfg.key === 'paranaense') {
          const isClassic =
            (homeTeamId === 'cap' && awayTeamId === 'cfc') ||
            (homeTeamId === 'cfc' && awayTeamId === 'cap') ||
            (homeTeamId === 'prc' && awayTeamId === 'cfc') ||
            (homeTeamId === 'cfc' && awayTeamId === 'prc');
          fixtures.push({
            id: `est_${key}_r${roundNum}_m${mIdx}`,
            round: roundNum,
            competition: 'estadual',
            groupName: stateName,
            cupPhase: `${stateName} • Rodada ${roundNum}`,
            homeTeamId,
            awayTeamId,
            homeScore: null,
            awayScore: null,
            played: false,
            date: dStr,
            time: getSafeEstadualTimeForDate(dStr, mIdx, isClassic),
          });
          return;
        }
        if (cfg.key === 'catarinense') {
          const isClassic =
            (homeTeamId === 'ava' && (awayTeamId === 'cri' || awayTeamId === 'cha')) ||
            (awayTeamId === 'ava' && (homeTeamId === 'cri' || homeTeamId === 'cha')) ||
            (homeTeamId === 'cri' && awayTeamId === 'cha') ||
            (awayTeamId === 'cri' && homeTeamId === 'cha');
          fixtures.push({
            id: `est_${key}_r${roundNum}_m${mIdx}`,
            round: roundNum,
            competition: 'estadual',
            groupName: stateName,
            cupPhase: `${stateName} • Rodada ${roundNum}`,
            homeTeamId,
            awayTeamId,
            homeScore: null,
            awayScore: null,
            played: false,
            date: dStr,
            time: getSafeEstadualTimeForDate(dStr, mIdx, isClassic),
          });
          return;
        }
        if (cfg.key === 'cearense') {
          const isClassic =
            (homeTeamId === 'for' && (awayTeamId === 'cea' || awayTeamId === 'fer')) ||
            (awayTeamId === 'for' && (homeTeamId === 'cea' || homeTeamId === 'fer')) ||
            (homeTeamId === 'cea' && awayTeamId === 'fer') ||
            (awayTeamId === 'cea' && homeTeamId === 'fer');
          // Em 2027 o Icasa disputa a 1ª Fase da Copa do Brasil em 06/01; adia-se sua estreia da R1 para 04/02 (janela livre).
          const matchDate =
            year === 2027 &&
            roundNum === 1 &&
            (homeTeamId === 'ce_ica' || awayTeamId === 'ce_ica')
              ? '2027-02-04'
              : dStr;
          fixtures.push({
            id: `est_${key}_r${roundNum}_m${mIdx}`,
            round: roundNum,
            competition: 'estadual',
            groupName: stateName,
            cupPhase: `${stateName} • Rodada ${roundNum}`,
            homeTeamId,
            awayTeamId,
            homeScore: null,
            awayScore: null,
            played: false,
            date: matchDate,
            time: getSafeEstadualTimeForDate(matchDate, mIdx, isClassic),
          });
          return;
        }
        if (year === 2027) {
          fixtures.push({
            id: `est_${key}_r${roundNum}_m${mIdx}`,
            round: roundNum,
            competition: 'estadual',
            groupName: stateName,
            cupPhase: `${stateName} • Rodada ${roundNum}`,
            homeTeamId,
            awayTeamId,
            homeScore: null,
            awayScore: null,
            played: false,
            date: dStr,
            time: getSafeEstadualTimeForDate(dStr, mIdx, false),
          });
          return;
        }
        const slot = assignVariedMatchDaySlot(
          dStr,
          mIdx,
          roundNum,
          sched.groupDates.length,
          `est_${key}_${year}`,
          {
            keepLastRoundSimultaneous: true,
            minDate: minEstDate,
            maxDate: `${year}-04-15`,
            prevRoundBaseDate: prevDate,
            nextRoundBaseDate: nextDate,
            region: 'south_america',
            fallbackTime: mIdx % 3 === 0 ? '16:00' : mIdx % 3 === 1 ? '18:30' : '20:30',
          }
        );
        fixtures.push({
          id: `est_${key}_r${roundNum}_m${mIdx}`,
          round: roundNum,
          competition: 'estadual',
          groupName: stateName,
          cupPhase: `${stateName} • Rodada ${roundNum}`,
          homeTeamId,
          awayTeamId,
          homeScore: null,
          awayScore: null,
          played: false,
          date: slot.date,
          time: slot.time,
        });
      });
    };

    // 1ª Fase Fixture Generation according to official State Format
    if (cfg.key === 'paulistao' && participantIds.length === 16) {
      // Paulistão Sil 2027 (FPF): 16 clubes em tabela única, 8 rodadas (4 mandante / 4 visitante),
      // preservando todos os clássicos entre os 4 grandes (pal, cor, sao, san).
      const big4Set = new Set(['pal', 'cor', 'sao', 'san']);
      const slotMap = new Map<string, string>();
      const matchedCanonical = new Set<string>();
      const matchedParticipants = new Set<string>();

      for (const cid of PAULISTAO_2027_OFFICIAL_CLUB_IDS) {
        if (participantSet.has(cid)) {
          slotMap.set(cid, cid);
          matchedCanonical.add(cid);
          matchedParticipants.add(cid);
        }
      }

      const openCanonical = PAULISTAO_2027_OFFICIAL_CLUB_IDS.filter(
        (cid) => !matchedCanonical.has(cid)
      );
      const remainingParticipants = participantIds.filter((pid) => !matchedParticipants.has(pid));
      openCanonical.forEach((canonId, idx) => {
        if (remainingParticipants[idx]) {
          slotMap.set(canonId, remainingParticipants[idx]);
        }
      });

      // Para temporadas futuras (2028+), embaralha os 12 clubes fora dos 4 grandes, embaralha os 4 grandes entre si e aleatoriza mandos e ordem das rodadas
      if (year !== 2027) {
        const big4Keys = PAULISTAO_2027_OFFICIAL_CLUB_IDS.filter((cid) => big4Set.has(cid));
        const shuffledBig4Vals = shuffleItems(big4Keys.map((cid) => slotMap.get(cid) || cid));
        big4Keys.forEach((canonId, idx) => {
          slotMap.set(canonId, shuffledBig4Vals[idx]);
        });
        const nonBig4Keys = PAULISTAO_2027_OFFICIAL_CLUB_IDS.filter((cid) => !big4Set.has(cid));
        const shuffledNonBig4Vals = shuffleItems(nonBig4Keys.map((cid) => slotMap.get(cid) || cid));
        nonBig4Keys.forEach((canonId, idx) => {
          slotMap.set(canonId, shuffledNonBig4Vals[idx]);
        });
      }

      const flipHomeAway = year !== 2027 && Math.random() < 0.5;
      const supercopa2027Clubs = new Set(['fla', 'pal']);
      const paulistaoRounds =
        year === 2027
          ? PAULISTAO_2027_OFFICIAL_ROUNDS
          : shuffleItems([...PAULISTAO_2027_OFFICIAL_ROUNDS]).map((spec, idx) => ({
              ...spec,
              round: idx + 1,
            }));

      for (const roundSpec of paulistaoRounds) {
        const mappedPairs: Array<[string, string]> = roundSpec.matches.map(([hCanon, aCanon]) => {
          const hId = slotMap.get(hCanon) || hCanon;
          const aId = slotMap.get(aCanon) || aCanon;
          return flipHomeAway ? [aId, hId] : [hId, aId];
        });

        if (year === 2027) {
          mappedPairs.forEach(([homeTeamId, awayTeamId], mIdx) => {
            const isClassic = big4Set.has(homeTeamId) && big4Set.has(awayTeamId);
            // Jogo da Rodada 5 (23/01) com clube na Supercopa Rei (24/01 — Flamengo x Palmeiras no Castelão) é remarcado para 03/02 (Qua 19:00, livre de CdB e Recopa)
            const matchDate =
              roundSpec.round === 5 &&
              (supercopa2027Clubs.has(homeTeamId) || supercopa2027Clubs.has(awayTeamId))
                ? '2027-02-03'
                : roundSpec.date2027;
            fixtures.push({
              id: `est_${key}_r${roundSpec.round}_m${mIdx}`,
              round: roundSpec.round,
              competition: 'estadual',
              groupName: stateName,
              cupPhase: `${stateName} • Rodada ${roundSpec.round}`,
              homeTeamId,
              awayTeamId,
              homeScore: null,
              awayScore: null,
              played: false,
              date: matchDate,
              time: getSafeEstadualTimeForDate(matchDate, mIdx, isClassic),
            });
          });
        } else {
          pushFirstPhaseRound(roundSpec.round, mappedPairs);
        }
      }
    } else if (
      cfg.firstPhaseModel === 'TWO_GROUPS_CROSS' &&
      resolvedSubGroups.length === 2 &&
      resolvedSubGroups[0].teamIds.length === resolvedSubGroups[1].teamIds.length
    ) {
      const gA = shuffleItems(resolvedSubGroups[0].teamIds);
      const gB = shuffleItems(resolvedSubGroups[1].teamIds);
      const k = gA.length; // 6 for RJ/RS/PR/PA, 5 for SE (10 rounds ida e volta)
      const rounds = Math.min(cfg.firstPhaseRounds, k * 2);
      const flipCrossHome = Math.random() < 0.5;
      for (let r = 0; r < rounds; r++) {
        const baseR = r % k;
        const isReturn = r >= k;
        const pairs: Array<[string, string]> = [];
        for (let m = 0; m < k; m++) {
          const teamA = gA[m];
          const teamB = gB[(m + baseR) % k];
          const baseSwap = isReturn ? !(baseR % 2 === 1) : baseR % 2 === 1;
          const swap = flipCrossHome ? !baseSwap : baseSwap;
          pairs.push(swap ? [teamB, teamA] : [teamA, teamB]);
        }
        pushFirstPhaseRound(r + 1, pairs);
      }
    } else if (
      cfg.firstPhaseModel === 'TWO_GROUPS_WITHIN' &&
      resolvedSubGroups.length === 2
    ) {
      // Turno único dentro de cada grupo (ex: Goianão 2 grupos de 6 = 5 rodadas intra-grupo)
      const groupSchedules = resolvedSubGroups.map((sg) => {
        const rr = shuffleItems(sg.teamIds);
        if (rr.length % 2 !== 0) rr.push('__BYE__');
        const n = rr.length;
        const half = n / 2;
        const maxR = Math.min(cfg.firstPhaseRounds, n - 1);
        const rot = rr.slice(1);
        const roundsPairs: Array<Array<[string, string]>> = [];
        for (let r = 0; r < maxR; r++) {
          const order = [rr[0], ...rot];
          const pairs: Array<[string, string]> = [];
          for (let m = 0; m < half; m++) {
            const t1 = order[m];
            const t2 = order[n - 1 - m];
            if (t1 === '__BYE__' || t2 === '__BYE__') continue;
            const swap = (r + m) % 2 === 1;
            pairs.push(swap ? [t2, t1] : [t1, t2]);
          }
          roundsPairs.push(pairs);
          const last = rot.pop()!;
          rot.unshift(last);
        }
        return roundsPairs;
      });
      const totalWithinRounds = Math.max(0, ...groupSchedules.map((gs) => gs.length));
      for (let r = 0; r < totalWithinRounds; r++) {
        const combinedPairs: Array<[string, string]> = [];
        for (const gs of groupSchedules) {
          if (gs[r]) combinedPairs.push(...gs[r]);
        }
        pushFirstPhaseRound(r + 1, combinedPairs);
      }
    } else if (
      cfg.firstPhaseModel === 'THREE_GROUPS_CROSS_8R' &&
      resolvedSubGroups.length === 3 &&
      resolvedSubGroups.every((g) => g.teamIds.length === 4)
    ) {
      // Exact 1-factorization of K_{4,4,4}: 8 rounds, 6 matches/round, each club faces the 8 clubs outside its group (4H / 4A)
      const A = shuffleItems(resolvedSubGroups[0].teamIds);
      const B = shuffleItems(resolvedSubGroups[1].teamIds);
      const C = shuffleItems(resolvedSubGroups[2].teamIds);
      const A0: [string, string] = [A[0], A[1]];
      const A1: [string, string] = [A[2], A[3]];
      const B0: [string, string] = [B[0], B[1]];
      const B1: [string, string] = [B[2], B[3]];
      const C0: [string, string] = [C[0], C[1]];
      const C1: [string, string] = [C[2], C[3]];

      const blocks: Array<Array<[[string, string], [string, string]]>> = shuffleItems([
        [
          [A0, B0],
          [B1, C0],
          [C1, A1],
        ],
        [
          [A0, B1],
          [B0, C1],
          [C0, A1],
        ],
        [
          [A0, C0],
          [B0, A1],
          [C1, B1],
        ],
        [
          [A0, C1],
          [B1, A1],
          [C0, B0],
        ],
      ]);

      let roundCounter = 1;
      for (const block of blocks) {
        const rOddPairs: Array<[string, string]> = [];
        const rEvenPairs: Array<[string, string]> = [];
        for (const [X, Y] of block) {
          rOddPairs.push([X[0], Y[0]], [X[1], Y[1]]);
          rEvenPairs.push([Y[0], X[1]], [Y[1], X[0]]);
        }
        pushFirstPhaseRound(roundCounter++, rOddPairs);
        pushFirstPhaseRound(roundCounter++, rEvenPairs);
      }
    } else {
      // Berger Round-Robin (covers SINGLE_ROUND_ROBIN, SINGLE_TABLE_POT_8R, TWO_GROUPS_FULL_7R)
      // Ordem aleatória dos clubes a cada temporada para variar confrontos e mandos em todos os Estaduais (ex: Potiguar, Capixaba, etc.)
      const rrTeams =
        (cfg.key === 'cearense' || cfg.key === 'paraibano') && participantIds.length === 10
          ? (() => {
              const top5 = shuffleItems(participantIds.slice(0, 5));
              const bot5 = shuffleItems(participantIds.slice(5, 10));
              return [
                top5[0],
                bot5[0],
                top5[1],
                bot5[1],
                top5[2],
                bot5[2],
                top5[3],
                bot5[3],
                top5[4],
                bot5[4],
              ];
            })()
          : cfg.key === 'maranhense' && participantIds.length === 8
          ? (() => {
              const top4 = shuffleItems(participantIds.slice(0, 4));
              const bot4 = shuffleItems(participantIds.slice(4, 8));
              return [
                top4[0],
                bot4[0],
                top4[1],
                bot4[1],
                top4[2],
                bot4[2],
                top4[3],
                bot4[3],
              ];
            })()
          : cfg.key === 'baiano' &&
            year === 2027 &&
            participantIds.length === 10 &&
            participantIds.includes('bah') &&
            participantIds.includes('vit')
          ? (() => {
              // Em 2027 garante Clássico Ba-Vi na 5ª rodada (r=4) com mando do Bahia, embaralhando os demais 8 clubes
              const others = shuffleItems(participantIds.filter((id) => id !== 'bah' && id !== 'vit'));
              return ['bah', others[0], others[1], others[2], others[3], 'vit', others[4], others[5], others[6], others[7]];
            })()
          : shuffleItems(participantIds);
      if (rrTeams.length % 2 !== 0) {
        rrTeams.push('__BYE__');
      }
      const n = rrTeams.length;
      const half = n / 2;
      const maxBergerRounds = n - 1;
      const roundsToPlay = Math.min(cfg.firstPhaseRounds, maxBergerRounds);
      const rotation = rrTeams.slice(1);

      for (let r = 0; r < roundsToPlay; r++) {
        const currentOrder = [rrTeams[0], ...rotation];
        const pairs: Array<[string, string]> = [];
        for (let m = 0; m < half; m++) {
          const t1 = currentOrder[m];
          const t2 = currentOrder[n - 1 - m];
          if (t1 === '__BYE__' || t2 === '__BYE__') continue;
          const swapHome = m === 0 ? r % 2 === 1 : m % 2 === 1;
          pairs.push(swapHome ? [t2, t1] : [t1, t2]);
        }
        pushFirstPhaseRound(r + 1, pairs);
        const last = rotation.pop()!;
        rotation.unshift(last);
      }
    }

    // 2ª Fase / Quartas de Final
    let nextRoundNum = cfg.firstPhaseRounds + 1;
    const qfTiesCount = getEstadualQfTiesCount(cfg);
    if (qfTiesCount > 0 && cfg.qfLegs === 1) {
      const qfDate = sched.qfDates[0] || sched.sfDates[0];
      for (let q = 0; q < qfTiesCount; q++) {
        fixtures.push({
          id: `est_qf_${key}_m${q}`,
          round: nextRoundNum,
          competition: 'estadual',
          groupName: stateName,
          cupPhase:
            cfg.key === 'sergipano'
              ? `${stateName} • 2ª Fase (Repescagem)`
              : `${stateName} • Quartas de Final`,
          homeTeamId: 'tbd',
          awayTeamId: 'tbd',
          homeScore: null,
          awayScore: null,
          played: false,
          date: qfDate,
          time: getSafeEstadualTimeForDate(qfDate, q, false),
        });
      }
      nextRoundNum += 1;
    } else if (qfTiesCount > 0 && cfg.qfLegs === 2) {
      const qfIdaDate = sched.qfDates[0];
      const qfVoltaDate = sched.qfDates[1] || sched.qfDates[0];
      for (let q = 0; q < qfTiesCount; q++) {
        const qfPhaseLabel =
          cfg.key === 'sulmatogrossense'
            ? `${stateName} • 2ª Fase (Quartas)`
            : cfg.key === 'amazonense'
            ? `${stateName} • Playoffs`
            : `${stateName} • Quartas de Final`;
        const matchQfIdaDate =
          cfg.key === 'potiguar' ? (q < 2 ? `${year}-02-20` : `${year}-02-21`) : qfIdaDate;
        const matchQfVoltaDate =
          cfg.key === 'potiguar' ? (q < 2 ? `${year}-02-27` : `${year}-02-28`) : qfVoltaDate;
        fixtures.push({
          id: `est_qf_${key}_m${q}_ida`,
          round: nextRoundNum,
          competition: 'estadual',
          groupName: stateName,
          cupPhase: qfPhaseLabel,
          leg: 1,
          homeTeamId: 'tbd',
          awayTeamId: 'tbd',
          homeScore: null,
          awayScore: null,
          played: false,
          date: matchQfIdaDate,
          time:
            cfg.key === 'sulmatogrossense' || cfg.key === 'amazonense' || cfg.key === 'potiguar'
              ? getSafeEstadualTimeForDate(matchQfIdaDate, q, false)
              : q % 2 === 0
              ? '16:00'
              : '19:00',
        });
        fixtures.push({
          id: `est_qf_${key}_m${q}_volta`,
          round: nextRoundNum + 1,
          competition: 'estadual',
          groupName: stateName,
          cupPhase: qfPhaseLabel,
          leg: 2,
          homeTeamId: 'tbd',
          awayTeamId: 'tbd',
          homeScore: null,
          awayScore: null,
          played: false,
          date: matchQfVoltaDate,
          time:
            cfg.key === 'sulmatogrossense' || cfg.key === 'amazonense' || cfg.key === 'potiguar'
              ? getSafeEstadualTimeForDate(matchQfVoltaDate, q, false)
              : cfg.key === 'paranaense'
              ? q % 2 === 0
                ? '18:30'
                : '20:00'
              : q % 2 === 0
              ? '16:00'
              : '19:00',
        });
      }
      nextRoundNum += 2;
    }

    // Semifinais (2 confrontos)
    if (cfg.sfLegs === 1) {
      const sfDate = sched.sfDates[0];
      for (let s = 0; s < 2; s++) {
        fixtures.push({
          id: `est_semi_${key}_m${s}`,
          round: nextRoundNum,
          competition: 'estadual',
          groupName: stateName,
          cupPhase: `${stateName} • Semifinal`,
          homeTeamId: 'tbd',
          awayTeamId: 'tbd',
          homeScore: null,
          awayScore: null,
          played: false,
          date: sfDate,
          time: s === 0 ? '16:00' : '19:30',
        });
      }
      nextRoundNum += 1;
    } else {
      const sfIdaDate = sched.sfDates[0];
      const sfVoltaDate = sched.sfDates[1] || sched.sfDates[0];
      for (let s = 0; s < 2; s++) {
        const matchSfIdaDate =
          cfg.key === 'potiguar' ? (s === 0 ? `${year}-03-03` : `${year}-03-04`) : sfIdaDate;
        const matchSfVoltaDate =
          cfg.key === 'potiguar' ? (s === 0 ? `${year}-03-06` : `${year}-03-07`) : sfVoltaDate;
        fixtures.push({
          id: `est_semi_${key}_m${s}_ida`,
          round: nextRoundNum,
          competition: 'estadual',
          groupName: stateName,
          cupPhase: `${stateName} • Semifinal`,
          leg: 1,
          homeTeamId: 'tbd',
          awayTeamId: 'tbd',
          homeScore: null,
          awayScore: null,
          played: false,
          date: matchSfIdaDate,
          time: cfg.key === 'potiguar' ? '19:00' : getSafeEstadualTimeForDate(matchSfIdaDate, s, false),
        });
        fixtures.push({
          id: `est_semi_${key}_m${s}_volta`,
          round: nextRoundNum + 1,
          competition: 'estadual',
          groupName: stateName,
          cupPhase: `${stateName} • Semifinal`,
          leg: 2,
          homeTeamId: 'tbd',
          awayTeamId: 'tbd',
          homeScore: null,
          awayScore: null,
          played: false,
          date: matchSfVoltaDate,
          time: cfg.key === 'potiguar' ? '16:00' : getSafeEstadualTimeForDate(matchSfVoltaDate, s, false),
        });
      }
      nextRoundNum += 2;
    }

    // Grande Final
    if (cfg.finalLegs === 1) {
      fixtures.push({
        id: `est_final_${key}`,
        round: nextRoundNum,
        competition: 'estadual',
        groupName: stateName,
        cupPhase: `${stateName} • Final`,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        stadiumName: cfg.finalStadiumName,
        date: sched.finalDates[0],
        time: cfg.key === 'brasiliense' ? '15:30' : cfg.key === 'roraimense' ? '19:00' : '16:00',
      });
    } else {
      fixtures.push({
        id: `est_final_${key}_ida`,
        round: nextRoundNum,
        competition: 'estadual',
        groupName: stateName,
        cupPhase: `${stateName} • Final`,
        leg: 1,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        stadiumName: cfg.finalStadiumName,
        date: sched.finalDates[0],
        time: '16:00',
      });
      fixtures.push({
        id: `est_final_${key}_volta`,
        round: nextRoundNum + 1,
        competition: 'estadual',
        groupName: stateName,
        cupPhase: `${stateName} • Final`,
        leg: 2,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        stadiumName: cfg.finalStadiumName,
        date: sched.finalDates[1] || sched.finalDates[0],
        time: '16:00',
      });
    }

    // Gauchão (RS): Taça Farroupilha (4 eliminados das Quartas em Ida e Volta por vaga na Copa do Brasil)
    // e Quadrangular da Queda (5º e 6º de cada grupo em turno e returno definindo 2 rebaixados à Série A2).
    if (cfg.key === 'gaucho') {
      for (let s = 0; s < 2; s++) {
        fixtures.push({
          id: `est_farr_gaucho_semi_m${s}_ida`,
          round: 8,
          competition: 'estadual',
          groupName: stateName,
          cupPhase: `${stateName} • Taça Farroupilha · Semifinal`,
          leg: 1,
          homeTeamId: 'tbd',
          awayTeamId: 'tbd',
          homeScore: null,
          awayScore: null,
          played: false,
          date: `${year}-02-14`,
          time: s === 0 ? '16:00' : '19:00',
        });
        fixtures.push({
          id: `est_farr_gaucho_semi_m${s}_volta`,
          round: 9,
          competition: 'estadual',
          groupName: stateName,
          cupPhase: `${stateName} • Taça Farroupilha · Semifinal`,
          leg: 2,
          homeTeamId: 'tbd',
          awayTeamId: 'tbd',
          homeScore: null,
          awayScore: null,
          played: false,
          date: `${year}-02-21`,
          time: s === 0 ? '16:00' : '19:00',
        });
      }
      fixtures.push({
        id: 'est_farr_gaucho_final_ida',
        round: 10,
        competition: 'estadual',
        groupName: stateName,
        cupPhase: `${stateName} • Taça Farroupilha · Final`,
        leg: 1,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${year}-02-28`,
        time: '16:00',
      });
      fixtures.push({
        id: 'est_farr_gaucho_final_volta',
        round: 11,
        competition: 'estadual',
        groupName: stateName,
        cupPhase: `${stateName} • Taça Farroupilha · Final`,
        leg: 2,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${year}-03-07`,
        time: '16:00',
      });

      const relegDates = [
        `${year}-02-07`,
        `${year}-02-14`,
        year === 2027 ? '2027-02-18' : `${year}-02-17`,
        `${year}-02-21`,
        `${year}-02-28`,
        `${year}-03-06`,
      ];
      relegDates.forEach((rDate, rIdx) => {
        for (let m = 0; m < 2; m++) {
          fixtures.push({
            id: `est_releg_gaucho_r${rIdx + 1}_m${m}`,
            round: 7 + rIdx,
            competition: 'estadual',
            groupName: stateName,
            cupPhase: `${stateName} • Quadrangular da Queda · Rodada ${rIdx + 1}`,
            homeTeamId: 'tbd',
            awayTeamId: 'tbd',
            homeScore: null,
            awayScore: null,
            played: false,
            date: rDate,
            time: rIdx === 2 ? '19:00' : m === 0 ? '16:00' : '18:30',
          });
        }
      });
    }

    // Paranaense (PR): Playoffs de Descenso (Ida e Volta entre as 4 piores campanhas definindo 2 rebaixados)
    if (cfg.key === 'paranaense') {
      const prRelegIda = `${year}-01-31`;
      const prRelegVolta = `${year}-02-06`;
      for (let m = 0; m < 2; m++) {
        fixtures.push({
          id: `est_releg_paranaense_m${m}_ida`,
          round: 7,
          competition: 'estadual',
          groupName: stateName,
          cupPhase: `${stateName} • Playoffs de Descenso`,
          leg: 1,
          homeTeamId: 'tbd',
          awayTeamId: 'tbd',
          homeScore: null,
          awayScore: null,
          played: false,
          date: prRelegIda,
          time: m === 0 ? '16:00' : '18:30',
        });
        fixtures.push({
          id: `est_releg_paranaense_m${m}_volta`,
          round: 8,
          competition: 'estadual',
          groupName: stateName,
          cupPhase: `${stateName} • Playoffs de Descenso`,
          leg: 2,
          homeTeamId: 'tbd',
          awayTeamId: 'tbd',
          homeScore: null,
          awayScore: null,
          played: false,
          date: prRelegVolta,
          time: m === 0 ? '18:30' : '20:00',
        });
      }
    }

    // Catarinense (SC): Disputa de 3º Lugar em jogos de ida e volta entre os eliminados das Semifinais
    if (cfg.key === 'catarinense') {
      fixtures.push({
        id: 'est_3rd_catarinense_ida',
        round: 12,
        competition: 'estadual',
        groupName: stateName,
        cupPhase: `${stateName} • Disputa de 3º Lugar`,
        leg: 1,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${year}-02-28`,
        time: '16:00',
      });
      fixtures.push({
        id: 'est_3rd_catarinense_volta',
        round: 13,
        competition: 'estadual',
        groupName: stateName,
        cupPhase: `${stateName} • Disputa de 3º Lugar`,
        leg: 2,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${year}-03-07`,
        time: '16:00',
      });
    }

    // Acreano (AC): Disputa de 3º Lugar em jogo único entre os eliminados das Semifinais (define 3ª vaga na Copa do Brasil)
    if (cfg.key === 'acreano') {
      fixtures.push({
        id: 'est_3rd_acreano',
        round: nextRoundNum,
        competition: 'estadual',
        groupName: stateName,
        cupPhase: `${stateName} • Disputa de 3º Lugar`,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        stadiumName: cfg.finalStadiumName,
        date: year === 2027 ? '2027-03-20' : `${year}-03-11`,
        time: '19:00',
      });
    }

    // Cearense (CE): Disputa de 3º Lugar em partida única entre os eliminados das Semifinais (pênaltis em caso de empate)
    if (cfg.key === 'cearense') {
      fixtures.push({
        id: 'est_3rd_cearense',
        round: nextRoundNum,
        competition: 'estadual',
        groupName: stateName,
        cupPhase: `${stateName} • Disputa de 3º Lugar`,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${year}-02-28`,
        time: '16:00',
      });
    }
  }

  return { fixtures, standings };
}

function build16ClubRegionalCupCompetition(params: {
  competition: 'copa_nordeste' | 'copa_verde';
  prefix: 'cne' | 'cv';
  groupAName: string;
  groupBName: string;
  groupAIds: string[];
  groupBIds: string[];
  finalPhaseTitle: string;
  year: number;
}): {
  fixtures: Fixture[];
  standings: Standing[];
} {
  const {
    competition,
    prefix,
    groupAName,
    groupBName,
    groupAIds,
    groupBIds,
    finalPhaseTitle,
    year,
  } = params;
  const fixtures: Fixture[] = [];
  const standings: Standing[] = [];
  const regionalDates = getCopaNordesteScheduleDates(year);

  const buildGroupSchedule = (grpKey: 'ga' | 'gb', grpName: string, gTeams: string[]) => {
    gTeams.forEach((tId) => {
      standings.push({
        teamId: tId,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDifference: 0,
        points: 0,
        form: [],
        group: grpName,
      });
    });

    const teams = [...gTeams];
    if (teams.length % 2 !== 0) teams.push('__BYE__');
    const n = teams.length;
    const half = n / 2;
    const roundsCount = Math.min(regionalDates.groupDates.length, n - 1);
    const rotation = teams.slice(1);

    const minRegDate = getSeasonStartDate(year);
    for (let r = 0; r < roundsCount; r++) {
      const roundNum = r + 1;
      const dStr = regionalDates.groupDates[r];
      const prevDate = r > 0 ? regionalDates.groupDates[r - 1] : undefined;
      const nextDate = r + 1 < roundsCount ? regionalDates.groupDates[r + 1] : undefined;
      const currentOrder = [teams[0], ...rotation];

      for (let m = 0; m < half; m++) {
        const t1 = currentOrder[m];
        const t2 = currentOrder[n - 1 - m];
        if (t1 === '__BYE__' || t2 === '__BYE__') continue;

        const swapHome = (r + m) % 2 === 1;
        const slot = assignVariedMatchDaySlot(
          dStr,
          m + (grpKey === 'gb' ? 4 : 0),
          roundNum,
          roundsCount,
          `${prefix}_${year}`,
          {
            keepLastRoundSimultaneous: true,
            minDate: minRegDate,
            maxDate: `${year}-07-15`,
            prevRoundBaseDate: prevDate,
            nextRoundBaseDate: nextDate,
            region: 'south_america',
            fallbackTime: m % 2 === 0 ? '19:30' : '21:30',
          }
        );
        fixtures.push({
          id: `${prefix}_${grpKey}_r${roundNum}_m${m}`,
          round: roundNum,
          competition,
          groupName: grpName,
          cupPhase: `${grpName} • Rodada ${roundNum}`,
          homeTeamId: swapHome ? t2 : t1,
          awayTeamId: swapHome ? t1 : t2,
          homeScore: null,
          awayScore: null,
          played: false,
          date: slot.date,
          time: slot.time,
        });
      }

      const last = rotation.pop()!;
      rotation.unshift(last);
    }
  };

  buildGroupSchedule('ga', groupAName, groupAIds);
  buildGroupSchedule('gb', groupBName, groupBIds);

  // Quartas de Final (Ida e Volta, Rodadas 8 e 9)
  for (let q = 0; q < 4; q++) {
    fixtures.push({
      id: `${prefix}_qf_m${q}_ida`,
      round: 8,
      competition,
      cupPhase: 'Quartas de Final',
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: regionalDates.qfIdaDate,
      time: q % 2 === 0 ? '19:30' : '21:30',
    });
    fixtures.push({
      id: `${prefix}_qf_m${q}_volta`,
      round: 9,
      competition,
      cupPhase: 'Quartas de Final',
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: regionalDates.qfVoltaDate,
      time: q % 2 === 0 ? '19:30' : '21:30',
    });
  }

  // Semifinal (Ida e Volta, Rodadas 10 e 11)
  for (let s = 0; s < 2; s++) {
    fixtures.push({
      id: `${prefix}_semi_m${s}_ida`,
      round: 10,
      competition,
      cupPhase: 'Semifinal',
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: regionalDates.semiIdaDate,
      time: '21:30',
    });
    fixtures.push({
      id: `${prefix}_semi_m${s}_volta`,
      round: 11,
      competition,
      cupPhase: 'Semifinal',
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: regionalDates.semiVoltaDate,
      time: '21:30',
    });
  }

  // Grande Final (Ida e Volta, Rodadas 12 e 13)
  fixtures.push({
    id: `${prefix}_final_ida`,
    round: 12,
    competition,
    cupPhase: finalPhaseTitle,
    leg: 1,
    homeTeamId: 'tbd',
    awayTeamId: 'tbd',
    homeScore: null,
    awayScore: null,
    played: false,
    date: regionalDates.finalIdaDate,
    time: '21:30',
  });
  fixtures.push({
    id: `${prefix}_final_volta`,
    round: 13,
    competition,
    cupPhase: finalPhaseTitle,
    leg: 2,
    homeTeamId: 'tbd',
    awayTeamId: 'tbd',
    homeScore: null,
    awayScore: null,
    played: false,
    date: regionalDates.finalVoltaDate,
    time: '21:30',
  });

  return { fixtures, standings };
}

/**
 * Lista oficial dos 20 clubes participantes da Copa do Nordeste 2026:
 * - Alagoas (2): CRB, ASA
 * - Bahia (3): Bahia, Vitória, Juazeirense
 * - Ceará (3): Fortaleza, Ceará, Ferroviário
 * - Maranhão (2): IAPE, Maranhão
 * - Paraíba (2): Botafogo-PB, Sousa
 * - Pernambuco (2): Sport, Náutico
 * - Piauí (2): Atlético-PI, Piauí
 * - Rio Grande do Norte (2): ABC, América-RN
 * - Sergipe (2): Sergipe, Confiança
 */
export const COPA_NORDESTE_2026_CLUB_IDS: string[] = [
  'crb',
  'asa',
  'bah',
  'vit',
  'jua',
  'for',
  'cea',
  'fer',
  'est_ma_iad',
  'mar',
  'bpb',
  'sou',
  'spo',
  'nau',
  'est_pi_cap',
  'pi_pia',
  'abc',
  'arn',
  'ser',
  'con',
];

const CNE_GROUP_NAMES: Array<'Grupo A' | 'Grupo B' | 'Grupo C' | 'Grupo D'> = [
  'Grupo A',
  'Grupo B',
  'Grupo C',
  'Grupo D',
];

const CNE_PERMUTATIONS_4: number[][] = [
  [0, 1, 2, 3], [0, 1, 3, 2], [0, 2, 1, 3], [0, 2, 3, 1], [0, 3, 1, 2], [0, 3, 2, 1],
  [1, 0, 2, 3], [1, 0, 3, 2], [1, 2, 0, 3], [1, 2, 3, 0], [1, 3, 0, 2], [1, 3, 2, 0],
  [2, 0, 1, 3], [2, 0, 3, 1], [2, 1, 0, 3], [2, 1, 3, 0], [2, 3, 0, 1], [2, 3, 1, 0],
  [3, 0, 1, 2], [3, 0, 2, 1], [3, 1, 0, 2], [3, 1, 2, 0], [3, 2, 0, 1], [3, 2, 1, 0],
];

function shuffleItems<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Sorteio oficial dos 4 grupos de 5 clubes da Copa do Nordeste:
 * Divide os 20 clubes em 5 potes de 4 clubes por força/divisão/reputação,
 * embaralha os potes e distribui 1 clube de cada pote por grupo evitando confrontos estaduais na fase de grupos.
 */
export function drawCopaNordesteGroups(
  clubIds: string[],
  clubs: Club[],
  options?: { shufflePots?: boolean }
): Record<'Grupo A' | 'Grupo B' | 'Grupo C' | 'Grupo D', string[]> {
  const shufflePots = options?.shufflePots ?? true;
  const divOrder: Record<string, number> = { A: 1, B: 2, C: 3, D: 4, EST: 5 };
  const clubById = new Map<string, Club>(clubs.map((c) => [c.id, c]));

  const uniqueIds = Array.from(new Set(clubIds)).filter((id) => clubById.has(id)).slice(0, 20);
  const seeded = [...uniqueIds].sort((a, b) => {
    const ca = clubById.get(a)!;
    const cb = clubById.get(b)!;
    const d = (divOrder[ca.division] || 5) - (divOrder[cb.division] || 5);
    if (d !== 0) return d;
    if (cb.reputation !== ca.reputation) return cb.reputation - ca.reputation;
    return (cb.stadium?.capacity || 0) - (ca.stadium?.capacity || 0);
  });

  const groupBuckets: string[][] = [[], [], [], []];
  const groupStates: Array<Set<string>> = [new Set(), new Set(), new Set(), new Set()];

  for (let potIdx = 0; potIdx < 5; potIdx++) {
    const rawPot = seeded.slice(potIdx * 4, (potIdx + 1) * 4);
    if (rawPot.length === 0) break;
    const pot = shufflePots ? shuffleItems(rawPot) : rawPot;

    if (pot.length === 4) {
      let bestCost = Number.POSITIVE_INFINITY;
      let bestPerms: number[][] = [];
      for (const perm of CNE_PERMUTATIONS_4) {
        let cost = 0;
        for (let i = 0; i < 4; i++) {
          const st = clubById.get(pot[i])?.state || '';
          if (st && groupStates[perm[i]].has(st)) {
            cost += 1;
          }
        }
        if (cost < bestCost) {
          bestCost = cost;
          bestPerms = [perm];
        } else if (cost === bestCost) {
          bestPerms.push(perm);
        }
      }
      const chosenPerm = shufflePots
        ? bestPerms[Math.floor(Math.random() * bestPerms.length)]
        : bestPerms[0];
      for (let i = 0; i < 4; i++) {
        const gIdx = chosenPerm[i];
        groupBuckets[gIdx].push(pot[i]);
        const st = clubById.get(pot[i])?.state;
        if (st) groupStates[gIdx].add(st);
      }
    } else {
      pot.forEach((id, idx) => {
        const gIdx = idx % 4;
        groupBuckets[gIdx].push(id);
        const st = clubById.get(id)?.state;
        if (st) groupStates[gIdx].add(st);
      });
    }
  }

  return {
    'Grupo A': groupBuckets[0],
    'Grupo B': groupBuckets[1],
    'Grupo C': groupBuckets[2],
    'Grupo D': groupBuckets[3],
  };
}

/**
 * Monta tabela e jogos da Copa do Nordeste no formato de 20 clubes:
 * - 4 grupos de 5 times (Grupo A, Grupo B, Grupo C, Grupo D)
 * - Turno e returno dentro de cada grupo: 10 rodadas, 8 jogos por time (1 folga por turno e 1 por returno)
 * - Top 2 de cada grupo avançam às Quartas de Final, Semifinal e Final — todas em Ida e Volta!
 */
export function buildCopaNordeste20Competition(
  groups: Record<'Grupo A' | 'Grupo B' | 'Grupo C' | 'Grupo D', string[]>,
  year: number = 2026
): {
  fixtures: Fixture[];
  standings: Standing[];
} {
  const fixtures: Fixture[] = [];
  const standings: Standing[] = [];
  const dates = getCopaNordeste20ScheduleDates(year);
  const minRegDate = getSeasonStartDate(year);

  const groupSpecs: Array<{
    key: 'ga' | 'gb' | 'gc' | 'gd';
    name: 'Grupo A' | 'Grupo B' | 'Grupo C' | 'Grupo D';
    offset: number;
  }> = [
    { key: 'ga', name: 'Grupo A', offset: 0 },
    { key: 'gb', name: 'Grupo B', offset: 2 },
    { key: 'gc', name: 'Grupo C', offset: 4 },
    { key: 'gd', name: 'Grupo D', offset: 6 },
  ];

  for (const spec of groupSpecs) {
    const gTeams = groups[spec.name] || [];
    gTeams.forEach((tId) => {
      standings.push({
        teamId: tId,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDifference: 0,
        points: 0,
        form: [],
        group: spec.name,
      });
    });

    if (gTeams.length < 2) continue;

    const teams = shuffleItems(gTeams);
    if (teams.length % 2 !== 0) teams.push('__BYE__');
    const n = teams.length;
    const half = n / 2;
    const singleLegRounds = n - 1; // 5 rounds for 5 teams (+1 bye)
    const rotation = teams.slice(1);

    // Precompute turno pairings (5 rounds)
    const firstHalfPairs: Array<Array<[string, string]>> = [];
    for (let r = 0; r < singleLegRounds; r++) {
      const currentOrder = [teams[0], ...rotation];
      const roundPairs: Array<[string, string]> = [];
      for (let m = 0; m < half; m++) {
        const t1 = currentOrder[m];
        const t2 = currentOrder[n - 1 - m];
        if (t1 === '__BYE__' || t2 === '__BYE__') continue;
        const swapHome = (r + m) % 2 === 1;
        roundPairs.push(swapHome ? [t2, t1] : [t1, t2]);
      }
      firstHalfPairs.push(roundPairs);
      const last = rotation.pop()!;
      rotation.unshift(last);
    }

    // 2027+: Calendário Oficial Copas Regionais CBF (24/03 a 13/06) -> 5 rodadas de grupos (turno único) + Quartas Jogo Único + Semi/Final Ida e Volta
    // 2026:  10 rodadas de grupos (turno e returno) + Quartas/Semi/Final Ida e Volta
    const isCompactRegional2027 = year >= 2027;
    const totalGroupRounds = isCompactRegional2027 ? singleLegRounds : singleLegRounds * 2;
    for (let r = 0; r < totalGroupRounds; r++) {
      const roundNum = r + 1;
      const isReturno = r >= singleLegRounds;
      const basePairs = firstHalfPairs[r % singleLegRounds];
      const dStr = dates.groupDates[r] || addDays(dates.groupDates[dates.groupDates.length - 1], (r - dates.groupDates.length + 1) * 7);
      const prevDate = r > 0 ? dates.groupDates[r - 1] : undefined;
      const nextDate = r + 1 < totalGroupRounds ? dates.groupDates[r + 1] : undefined;
      const [yy, mm, dd] = dStr.split('-').map(Number);
      const dow = new Date(yy, mm - 1, dd).getDay();

      basePairs.forEach(([hBase, aBase], mIdx) => {
        const homeTeamId = isReturno ? aBase : hBase;
        const awayTeamId = isReturno ? hBase : aBase;
        const slot = isCompactRegional2027
          ? {
              date: dStr,
              // Quarta 19:30 garante >= 68.5h antes de sábado 16:00 (Série B)
              time: dow === 0 ? (mIdx % 2 === 0 ? '16:00' : '18:30') : '19:30',
            }
          : assignVariedMatchDaySlot(
              dStr,
              spec.offset + mIdx,
              roundNum,
              totalGroupRounds,
              `cne_${year}`,
              {
                keepLastRoundSimultaneous: true,
                minDate: minRegDate,
                maxDate: `${year}-07-15`,
                prevRoundBaseDate: prevDate,
                nextRoundBaseDate: nextDate,
                region: 'south_america',
                fallbackTime: mIdx % 2 === 0 ? '19:30' : '21:30',
              }
            );

        fixtures.push({
          id: `cne_${spec.key}_r${roundNum}_m${mIdx}`,
          round: roundNum,
          competition: 'copa_nordeste',
          groupName: spec.name,
          cupPhase: `${spec.name} • Rodada ${roundNum}`,
          homeTeamId,
          awayTeamId,
          homeScore: null,
          awayScore: null,
          played: false,
          date: slot.date,
          time: slot.time,
        });
      });
    }
  }

  const isCompactRegional2027 = year >= 2027;
  if (isCompactRegional2027) {
    // Quartas de Final em Jogo Único (Rodada 6)
    for (let q = 0; q < 4; q++) {
      fixtures.push({
        id: `cne_qf_m${q}`,
        round: 6,
        competition: 'copa_nordeste',
        cupPhase: 'Quartas de Final',
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: dates.qfIdaDate,
        time: '19:30',
      });
    }
    // Semifinal (Ida e Volta, Rodadas 7 e 8)
    for (let s = 0; s < 2; s++) {
      fixtures.push({
        id: `cne_semi_m${s}_ida`,
        round: 7,
        competition: 'copa_nordeste',
        cupPhase: 'Semifinal',
        leg: 1,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: dates.semiIdaDate,
        time: '19:30',
      });
      fixtures.push({
        id: `cne_semi_m${s}_volta`,
        round: 8,
        competition: 'copa_nordeste',
        cupPhase: 'Semifinal',
        leg: 2,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: dates.semiVoltaDate,
        time: '19:30',
      });
    }
    // Grande Final (Ida e Volta, Rodadas 9 e 10 — encerrando em 13/06!)
    fixtures.push({
      id: 'cne_final_ida',
      round: 9,
      competition: 'copa_nordeste',
      cupPhase: 'Final da Copa do Nordeste',
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: dates.finalIdaDate,
      time: '19:30',
    });
    fixtures.push({
      id: 'cne_final_volta',
      round: 10,
      competition: 'copa_nordeste',
      cupPhase: 'Final da Copa do Nordeste',
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: dates.finalVoltaDate,
      time: '16:00',
    });
    return { fixtures, standings };
  }

  // Quartas de Final (Ida e Volta, Rodadas 11 e 12 — formato 2026)
  for (let q = 0; q < 4; q++) {
    fixtures.push({
      id: `cne_qf_m${q}_ida`,
      round: 11,
      competition: 'copa_nordeste',
      cupPhase: 'Quartas de Final',
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: dates.qfIdaDate,
      time: q % 2 === 0 ? '19:30' : '21:30',
    });
    fixtures.push({
      id: `cne_qf_m${q}_volta`,
      round: 12,
      competition: 'copa_nordeste',
      cupPhase: 'Quartas de Final',
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: dates.qfVoltaDate,
      time: q % 2 === 0 ? '19:30' : '21:30',
    });
  }

  // Semifinal (Ida e Volta, Rodadas 13 e 14)
  for (let s = 0; s < 2; s++) {
    fixtures.push({
      id: `cne_semi_m${s}_ida`,
      round: 13,
      competition: 'copa_nordeste',
      cupPhase: 'Semifinal',
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: dates.semiIdaDate,
      time: '21:30',
    });
    fixtures.push({
      id: `cne_semi_m${s}_volta`,
      round: 14,
      competition: 'copa_nordeste',
      cupPhase: 'Semifinal',
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: dates.semiVoltaDate,
      time: '21:30',
    });
  }

  // Grande Final (Ida e Volta, Rodadas 15 e 16)
  fixtures.push({
    id: 'cne_final_ida',
    round: 15,
    competition: 'copa_nordeste',
    cupPhase: 'Final da Copa do Nordeste',
    leg: 1,
    homeTeamId: 'tbd',
    awayTeamId: 'tbd',
    homeScore: null,
    awayScore: null,
    played: false,
    date: dates.finalIdaDate,
    time: '21:30',
  });
  fixtures.push({
    id: 'cne_final_volta',
    round: 16,
    competition: 'copa_nordeste',
    cupPhase: 'Final da Copa do Nordeste',
    leg: 2,
    homeTeamId: 'tbd',
    awayTeamId: 'tbd',
    homeScore: null,
    awayScore: null,
    played: false,
    date: dates.finalVoltaDate,
    time: '21:30',
  });

  return { fixtures, standings };
}

/**
 * Generates Copa do Nordeste (`copa_nordeste`):
 * 20 clubes dos 9 Estados do Nordeste (BA:3, CE:3, PE:2, AL:2, RN:2, MA:2, PB:2, SE:2, PI:2)
 * sorteados em 4 grupos de 5 times (turno e returno, 8 jogos por time) + Quartas, Semifinal e Final em Ida e Volta!
 */
export function generateCopaNordesteFixtures(
  clubs: Club[],
  year: number = 2026,
  explicitQualifiedIds?: string[],
  options?: { shufflePots?: boolean }
): {
  fixtures: Fixture[];
  standings: Standing[];
} {
  const divOrder: Record<string, number> = { A: 1, B: 2, C: 3, D: 4, EST: 5 };
  const clubById = new Map<string, Club>(clubs.map((c) => [c.id, c]));
  const selectedIds: string[] = [];
  const used = new Set<string>();
  const addId = (id?: string) => {
    if (!id || used.has(id) || !clubById.has(id) || selectedIds.length >= 20) return false;
    selectedIds.push(id);
    used.add(id);
    return true;
  };

  if (explicitQualifiedIds && explicitQualifiedIds.length >= 16) {
    // Temporadas seguintes: classificados oficiais dos 9 Estaduais do Nordeste
    for (const qId of explicitQualifiedIds) {
      if (selectedIds.length >= 20) break;
      addId(qId);
    }
  } else {
    // Temporada inicial: os 20 participantes oficiais da Copa do Nordeste 2026
    for (const officialId of COPA_NORDESTE_2026_CLUB_IDS) {
      addId(officialId);
    }
  }

  // Garante fechamento de 20 clubes respeitando as cotas estaduais do Nordeste caso algum ID esteja ausente
  if (selectedIds.length < 20) {
    for (const cfg of ESTADUAIS_2026_CONFIG) {
      if (cfg.copaNordesteSpots <= 0 || selectedIds.length >= 20) continue;
      const countFromState = selectedIds.filter((id) => clubById.get(id)?.state === cfg.uf).length;
      let needed = Math.max(0, cfg.copaNordesteSpots - countFromState);
      if (needed === 0) continue;

      const candidates = clubs
        .filter((c) => c.state === cfg.uf && ['A', 'B', 'C', 'D', 'EST'].includes(c.division))
        .sort((a, b) => {
          const d = (divOrder[a.division] || 5) - (divOrder[b.division] || 5);
          if (d !== 0) return d;
          if (b.reputation !== a.reputation) return b.reputation - a.reputation;
          return b.stadium.capacity - a.stadium.capacity;
        });
      for (const c of candidates) {
        if (needed <= 0 || selectedIds.length >= 20) break;
        if (addId(c.id)) needed -= 1;
      }
    }
  }

  if (selectedIds.length < 8) {
    return { fixtures: [], standings: [] };
  }

  const drawnGroups = drawCopaNordesteGroups(selectedIds, clubs, {
    shufflePots: options?.shufflePots ?? true,
  });

  // Ensure all 4 group keys exist cleanly
  const normalizedGroups: Record<'Grupo A' | 'Grupo B' | 'Grupo C' | 'Grupo D', string[]> = {
    'Grupo A': drawnGroups[CNE_GROUP_NAMES[0]] || [],
    'Grupo B': drawnGroups[CNE_GROUP_NAMES[1]] || [],
    'Grupo C': drawnGroups[CNE_GROUP_NAMES[2]] || [],
    'Grupo D': drawnGroups[CNE_GROUP_NAMES[3]] || [],
  };

  return buildCopaNordeste20Competition(normalizedGroups, year);
}

/**
 * Monta tabela e jogos da Copa Verde no formato oficial de 24 clubes:
 * - Copa Norte (12 clubes): Copa Norte · Grupo A (6) e Copa Norte · Grupo B (6)
 * - Copa Centro-Oeste (12 clubes): Copa Centro-Oeste · Grupo A (6) e Copa Centro-Oeste · Grupo B (6)
 * - 5 rodadas na fase de grupos -> Top 2 de cada grupo -> Quartas (Semifinais Regionais) -> Semifinal (Finais Regionais) -> Final da Copa Verde (Ida e Volta)
 */
export function build24ClubCopaVerdeCompetition(
  northIds: string[],
  centerWestIds: string[],
  year: number = 2026
): {
  fixtures: Fixture[];
  standings: Standing[];
} {
  const fixtures: Fixture[] = [];
  const standings: Standing[] = [];
  const dates = getCopaNordesteScheduleDates(year);
  const minRegDate = getSeasonStartDate(year);

  const shuffledNorthTop = shuffleItems(northIds.slice(0, 6));
  const shuffledNorthBot = shuffleItems(northIds.slice(6, 12));
  const mixedNorthIds = [
    ...shuffledNorthTop.flatMap((id, idx) =>
      shuffledNorthBot[idx] ? [id, shuffledNorthBot[idx]] : [id]
    ),
    ...shuffledNorthBot.slice(shuffledNorthTop.length),
  ];
  const northA: string[] = [];
  const northB: string[] = [];
  mixedNorthIds.slice(0, 12).forEach((id, idx) => {
    if (idx % 2 === 0) northA.push(id);
    else northB.push(id);
  });

  const shuffledCwTop = shuffleItems(centerWestIds.slice(0, 6));
  const shuffledCwBot = shuffleItems(centerWestIds.slice(6, 12));
  const mixedCwIds = [
    ...shuffledCwTop.flatMap((id, idx) =>
      shuffledCwBot[idx] ? [id, shuffledCwBot[idx]] : [id]
    ),
    ...shuffledCwBot.slice(shuffledCwTop.length),
  ];
  const cwA: string[] = [];
  const cwB: string[] = [];
  mixedCwIds.slice(0, 12).forEach((id, idx) => {
    if (idx % 2 === 0) cwA.push(id);
    else cwB.push(id);
  });

  const groupSpecs: Array<{
    key: 'na' | 'nb' | 'ca' | 'cb';
    name: string;
    teamIds: string[];
    offset: number;
  }> = [
    { key: 'na', name: 'Copa Norte · Grupo A', teamIds: northA, offset: 0 },
    { key: 'nb', name: 'Copa Norte · Grupo B', teamIds: northB, offset: 3 },
    { key: 'ca', name: 'Copa Centro-Oeste · Grupo A', teamIds: cwA, offset: 6 },
    { key: 'cb', name: 'Copa Centro-Oeste · Grupo B', teamIds: cwB, offset: 9 },
  ];

  const isCompactRegional2027 = year >= 2027;
  // 2027+: 5 datas oficiais (24/03..28/04); 2026: 5 datas espaçadas das 7 datas regionais
  const fiveRoundDates = isCompactRegional2027
    ? dates.groupDates.slice(0, 5)
    : [
        dates.groupDates[0],
        dates.groupDates[1],
        dates.groupDates[3],
        dates.groupDates[5],
        dates.groupDates[6],
      ];

  for (const spec of groupSpecs) {
    spec.teamIds.forEach((tId) => {
      standings.push({
        teamId: tId,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDifference: 0,
        points: 0,
        form: [],
        group: spec.name,
      });
    });

    if (spec.teamIds.length < 2) continue;
    const teams = shuffleItems(spec.teamIds);
    if (teams.length % 2 !== 0) teams.push('__BYE__');
    const n = teams.length;
    const half = n / 2;
    const roundsCount = Math.min(fiveRoundDates.length, n - 1);
    const rotation = teams.slice(1);

    for (let r = 0; r < roundsCount; r++) {
      const roundNum = r + 1;
      const dStr = fiveRoundDates[r];
      const prevDate = r > 0 ? fiveRoundDates[r - 1] : undefined;
      const nextDate = r + 1 < roundsCount ? fiveRoundDates[r + 1] : undefined;
      const [yy, mm, dd] = dStr.split('-').map(Number);
      const dow = new Date(yy, mm - 1, dd).getDay();
      const currentOrder = [teams[0], ...rotation];

      for (let m = 0; m < half; m++) {
        const t1 = currentOrder[m];
        const t2 = currentOrder[n - 1 - m];
        if (t1 === '__BYE__' || t2 === '__BYE__') continue;

        const swapHome = (r + m) % 2 === 1;
        const slot = isCompactRegional2027
          ? {
              date: dStr,
              time: dow === 0 ? (m % 2 === 0 ? '16:00' : '18:30') : '19:30',
            }
          : assignVariedMatchDaySlot(
              dStr,
              spec.offset + m,
              roundNum,
              roundsCount,
              `cv_${year}`,
              {
                keepLastRoundSimultaneous: true,
                minDate: minRegDate,
                maxDate: `${year}-07-15`,
                prevRoundBaseDate: prevDate,
                nextRoundBaseDate: nextDate,
                region: 'south_america',
                fallbackTime: m % 2 === 0 ? '19:30' : '21:30',
              }
            );

        fixtures.push({
          id: `cv_${spec.key}_r${roundNum}_m${m}`,
          round: roundNum,
          competition: 'copa_verde',
          groupName: spec.name,
          cupPhase: `${spec.name} • Rodada ${roundNum}`,
          homeTeamId: swapHome ? t2 : t1,
          awayTeamId: swapHome ? t1 : t2,
          homeScore: null,
          awayScore: null,
          played: false,
          date: slot.date,
          time: slot.time,
        });
      }

      const last = rotation.pop()!;
      rotation.unshift(last);
    }
  }

  if (isCompactRegional2027) {
    // Semifinais Regionais em Jogo Único (Rodada 6)
    for (let q = 0; q < 4; q++) {
      const phaseLabel = q < 2 ? 'Semifinal Copa Norte' : 'Semifinal Copa Centro-Oeste';
      fixtures.push({
        id: `cv_qf_m${q}`,
        round: 6,
        competition: 'copa_verde',
        cupPhase: phaseLabel,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: dates.qfIdaDate,
        time: '19:30',
      });
    }
    // Finais Regionais (Ida e Volta, Rodadas 7 e 8)
    for (let s = 0; s < 2; s++) {
      const phaseLabel = s === 0 ? 'Final Copa Norte' : 'Final Copa Centro-Oeste';
      fixtures.push({
        id: `cv_semi_m${s}_ida`,
        round: 7,
        competition: 'copa_verde',
        cupPhase: phaseLabel,
        leg: 1,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: dates.semiIdaDate,
        time: '19:30',
      });
      fixtures.push({
        id: `cv_semi_m${s}_volta`,
        round: 8,
        competition: 'copa_verde',
        cupPhase: phaseLabel,
        leg: 2,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: dates.semiVoltaDate,
        time: '19:30',
      });
    }
    // Grande Final da Copa Verde (Ida e Volta, Rodadas 9 e 10 — encerrando em 13/06!)
    fixtures.push({
      id: 'cv_final_ida',
      round: 9,
      competition: 'copa_verde',
      cupPhase: 'Final da Copa Verde',
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: dates.finalIdaDate,
      time: '19:30',
    });
    fixtures.push({
      id: 'cv_final_volta',
      round: 10,
      competition: 'copa_verde',
      cupPhase: 'Final da Copa Verde',
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: dates.finalVoltaDate,
      time: '16:00',
    });
    return { fixtures, standings };
  }

  // Quartas de Final / Semifinais Regionais (Ida e Volta, Rodadas 6 e 7 — formato 2026)
  for (let q = 0; q < 4; q++) {
    const phaseLabel = q < 2 ? 'Semifinal Copa Norte' : 'Semifinal Copa Centro-Oeste';
    fixtures.push({
      id: `cv_qf_m${q}_ida`,
      round: 6,
      competition: 'copa_verde',
      cupPhase: phaseLabel,
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: dates.qfIdaDate,
      time: q % 2 === 0 ? '19:30' : '21:30',
    });
    fixtures.push({
      id: `cv_qf_m${q}_volta`,
      round: 7,
      competition: 'copa_verde',
      cupPhase: phaseLabel,
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: dates.qfVoltaDate,
      time: q % 2 === 0 ? '19:30' : '21:30',
    });
  }

  // Semifinal / Finais Regionais (Ida e Volta, Rodadas 8 e 9)
  for (let s = 0; s < 2; s++) {
    const phaseLabel = s === 0 ? 'Final Copa Norte' : 'Final Copa Centro-Oeste';
    fixtures.push({
      id: `cv_semi_m${s}_ida`,
      round: 8,
      competition: 'copa_verde',
      cupPhase: phaseLabel,
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: dates.semiIdaDate,
      time: '21:30',
    });
    fixtures.push({
      id: `cv_semi_m${s}_volta`,
      round: 9,
      competition: 'copa_verde',
      cupPhase: phaseLabel,
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: dates.semiVoltaDate,
      time: '21:30',
    });
  }

  // Grande Final da Copa Verde (Ida e Volta, Rodadas 10 e 11)
  fixtures.push({
    id: 'cv_final_ida',
    round: 10,
    competition: 'copa_verde',
    cupPhase: 'Final da Copa Verde',
    leg: 1,
    homeTeamId: 'tbd',
    awayTeamId: 'tbd',
    homeScore: null,
    awayScore: null,
    played: false,
    date: dates.finalIdaDate,
    time: '21:30',
  });
  fixtures.push({
    id: 'cv_final_volta',
    round: 11,
    competition: 'copa_verde',
    cupPhase: 'Final da Copa Verde',
    leg: 2,
    homeTeamId: 'tbd',
    awayTeamId: 'tbd',
    homeScore: null,
    awayScore: null,
    played: false,
    date: dates.finalVoltaDate,
    time: '21:30',
  });

  return { fixtures, standings };
}

/**
 * Generates Copa Verde (`copa_verde`):
 * 24 clubes classificados pelos Estaduais das 12 Federações (critério RNF CBF):
 * - Copa Norte (12 clubes): PA (3), AM (2), AC (2), RO (2), RR (2), AP (1)
 * - Copa Centro-Oeste (12 clubes): GO (3), MT (2), DF (2), ES (2), TO (2), MS (1)
 * 4 grupos de 6 clubes (2 Norte + 2 Centro-Oeste) + Mata-Mata Regional e Final em Ida e Volta!
 */
export function generateCopaVerdeFixtures(
  clubs: Club[],
  year: number = 2026,
  explicitQualifiedIds?: string[]
): {
  fixtures: Fixture[];
  standings: Standing[];
} {
  const divOrder: Record<string, number> = { A: 1, B: 2, C: 3, D: 4, EST: 5 };
  const clubById = new Map<string, Club>(clubs.map((c) => [c.id, c]));
  const northUfs = new Set(['PA', 'AM', 'AC', 'RO', 'RR', 'AP']);
  const centerWestUfs = new Set(['GO', 'MT', 'DF', 'ES', 'TO', 'MS']);

  const northIds: string[] = [];
  const centerWestIds: string[] = [];
  const used = new Set<string>();

  const pushToBlock = (id?: string) => {
    if (!id || used.has(id)) return false;
    const club = clubById.get(id);
    if (!club) return false;
    if (northUfs.has(club.state)) {
      if (northIds.length >= 12) return false;
      northIds.push(id);
      used.add(id);
      return true;
    }
    if (centerWestUfs.has(club.state)) {
      if (centerWestIds.length >= 12) return false;
      centerWestIds.push(id);
      used.add(id);
      return true;
    }
    return false;
  };

  if (explicitQualifiedIds && explicitQualifiedIds.length > 0) {
    for (const qId of explicitQualifiedIds) {
      pushToBlock(qId);
    }
  }

  for (const cfg of ESTADUAIS_2026_CONFIG) {
    if (cfg.copaVerdeSpots <= 0) continue;
    const isNorth = cfg.copaVerdeBlock === 'Norte' || northUfs.has(cfg.uf);
    const blockArr = isNorth ? northIds : centerWestIds;
    const currentFromUf = blockArr.filter((id) => clubById.get(id)?.state === cfg.uf).length;
    let needed = Math.max(0, cfg.copaVerdeSpots - currentFromUf);
    if (needed === 0) continue;

    const candidates = clubs
      .filter((c) => c.state === cfg.uf && ['A', 'B', 'C', 'D', 'EST'].includes(c.division))
      .sort((a, b) => {
        const d = (divOrder[a.division] || 5) - (divOrder[b.division] || 5);
        if (d !== 0) return d;
        if (b.reputation !== a.reputation) return b.reputation - a.reputation;
        return b.stadium.capacity - a.stadium.capacity;
      });
    for (const c of candidates) {
      if (needed <= 0) break;
      if (pushToBlock(c.id)) needed -= 1;
    }
  }

  if (northIds.length < 4 || centerWestIds.length < 4) {
    return { fixtures: [], standings: [] };
  }

  return build24ClubCopaVerdeCompetition(northIds, centerWestIds, year);
}

/**
 * Generates Champions Internacional FIFA (`copa_internacional`):
 * 32 qualified clubs across América do Norte (EUA/México), Ásia & Rússia (Arábia Saudita/Japão/Rússia)
 * e África (Egito/Marrocos) in 8 groups (Grupo A–H) + Oitavas, Quartas, Semifinal e Grande Final Única.
 * The champion qualifies for December's Copa Intercontinental FIFA (Mundial de Clubes).
 */
export function generateCopaInternacionalFixtures(
  clubs: Club[],
  year: number = 2026,
  standingsWorldLeagues?: Partial<Record<WorldLeagueId, Standing[]>>,
  defendingChampId?: string
): {
  fixtures: Fixture[];
  standings: Standing[];
} {
  const worldClubs = clubs.filter((c) => c.division === 'WL');
  if (worldClubs.length < 32) {
    return { fixtures: [], standings: [] };
  }

  const qualifiers = computeWorldInternationalQualifiers(
    clubs,
    standingsWorldLeagues,
    defendingChampId
  );

  const clubSet = new Set(worldClubs.map((c) => c.id));
  const qualifiedIds = qualifiers.copaInternacionalClubIds.filter((id) => clubSet.has(id));

  // Fill up to 32 if needed
  if (qualifiedIds.length < 32) {
    const sortedFallback = [...worldClubs]
      .sort((a, b) => b.reputation - a.reputation || b.stadium.capacity - a.stadium.capacity)
      .map((c) => c.id);
    for (const cid of sortedFallback) {
      if (qualifiedIds.length >= 32) break;
      if (!qualifiedIds.includes(cid)) {
        qualifiedIds.push(cid);
      }
    }
  }

  const seededGroups = seedContinentalGroupsWithCountryProtection(
    qualifiedIds.slice(0, 32),
    clubs,
    defendingChampId,
    { shufflePots: true }
  );

  const groupLetters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  const groups: Record<string, string[]> = {};
  groupLetters.forEach((letter, idx) => {
    groups[`Grupo ${letter}`] = seededGroups[idx] || [];
  });

  const { sulamericanaFinalDate } = getContinentalFinalDates(year);
  return build32ClubContinentalCompetition(
    'copa_internacional',
    'cint',
    groups,
    year,
    'cint_final',
    'Grande Final da Champions Internacional',
    'King Abdullah Sports City (Jeddah)',
    sulamericanaFinalDate,
    '20:00'
  );
}

// ==============================================================================
// ESTRUTURAÇÃO DO CALENDÁRIO DAS COPAS SUL-AMERICANAS (ZERO COLISÃO COM LIGAS)
// ==============================================================================

/**
 * Mapeamento oficial entre cada Copa/Supercopa Sul-Americana e a respectiva Liga Nacional correspondente
 */
export const SOUTH_AMERICAN_CUP_TO_LEAGUE: Record<SouthAmericanCupId, SouthAmericanLeagueId> = {
  sa_copa_argentina: 'liga_arg',
  sa_supercopa_argentina: 'liga_arg',
  sa_copa_colombia: 'liga_col',
  sa_superliga_colombia: 'liga_col',
  sa_copa_uruguay: 'liga_uru',
  sa_supercopa_uruguay: 'liga_uru',
  sa_copa_ecuador: 'liga_equ',
  sa_supercopa_ecuador: 'liga_equ',
  sa_copa_chile: 'liga_chi',
  sa_supercopa_chile: 'liga_chi',
  sa_copa_paraguay: 'liga_par',
  sa_supercopa_paraguay: 'liga_par',
  sa_copa_peru: 'liga_per',
  sa_supercopa_peru: 'liga_per',
  sa_copa_bolivia: 'liga_bol',
  sa_supercopa_bolivia: 'liga_bol',
  sa_copa_venezuela: 'liga_ven',
  sa_supercopa_venezuela: 'liga_ven',
};

export const SOUTH_AMERICAN_CUP_COUNTRY_NAMES: Record<SouthAmericanCupId, string> = {
  sa_copa_argentina: 'Argentina',
  sa_supercopa_argentina: 'Argentina',
  sa_copa_colombia: 'Colômbia',
  sa_superliga_colombia: 'Colômbia',
  sa_copa_uruguay: 'Uruguai',
  sa_supercopa_uruguay: 'Uruguai',
  sa_copa_ecuador: 'Equador',
  sa_supercopa_ecuador: 'Equador',
  sa_copa_chile: 'Chile',
  sa_supercopa_chile: 'Chile',
  sa_copa_paraguay: 'Paraguai',
  sa_supercopa_paraguay: 'Paraguai',
  sa_copa_peru: 'Peru',
  sa_supercopa_peru: 'Peru',
  sa_copa_bolivia: 'Bolívia',
  sa_supercopa_bolivia: 'Bolívia',
  sa_copa_venezuela: 'Venezuela',
  sa_supercopa_venezuela: 'Venezuela',
};

export interface SouthAmericanCupPhaseSchedule {
  cupId: SouthAmericanCupId;
  competitionName: string;
  country: string;
  leagueId: SouthAmericanLeagueId;
  seasonYear: number;
  datesByPhase: Record<string, string[]>;
  allScheduledDates: string[];
}

/**
 * Obtém todas as datas ocupadas pela liga nacional indicada no ano da temporada.
 * Se fixtures da liga forem fornecidas, extrai suas datas reais; caso contrário,
 * computa as datas oficiais da temporada via getRoundDate para garantir zero colisão.
 */
export function getSouthAmericanLeagueOccupiedDates(
  leagueId: SouthAmericanLeagueId,
  seasonYear: number = 2026,
  existingLeagueFixtures: Fixture[] = []
): Set<string> {
  const dates = new Set<string>();

  const matchesForLeague = existingLeagueFixtures.filter(
    (f) => f.competition === leagueId && f.date
  );
  if (matchesForLeague.length > 0) {
    for (const f of matchesForLeague) {
      if (f.date) dates.add(f.date);
    }
  } else {
    const meta = SOUTH_AMERICAN_LEAGUES_META[leagueId];
    const totalRounds = meta ? meta.totalRounds : 30;
    for (let r = 1; r <= totalRounds; r++) {
      const slot =
        totalRounds <= 1
          ? 1
          : Math.max(1, Math.min(38, Math.round(1 + ((r - 1) * 37) / (totalRounds - 1))));
      const roundDateInfo = getRoundDate(slot, seasonYear);
      dates.add(roundDateInfo.date);
    }
  }

  return dates;
}

/**
 * Busca uma data segura (meio de semana: quarta ou terça/quinta) no mês desejado que:
 * 1. Não coincida com nenhuma data de jogo da liga nacional correspondente;
 * 2. Mantenha intervalo seguro de descanso (pelo menos 48h) em relação aos jogos de fim de semana da liga;
 * 3. Não caia em nenhuma pausa oficial de Data FIFA / torneio de seleções para a América do Sul;
 * 4. Não esteja no conjunto de datas já bloqueadas/usadas na mesma copa.
 */
export function findNonCollidingMidweekDate(params: {
  seasonYear: number;
  targetMonth: number; // 1 = Jan, 12 = Dez
  startDayOfMonth?: number;
  preferredDayOfWeek?: number; // 3 = Quarta-feira (padrão de copas), 2 = Terça, 4 = Quinta
  leagueOccupiedDates?: Set<string>;
  blockedDates?: Set<string>;
}): string {
  const {
    seasonYear,
    targetMonth,
    startDayOfMonth = 1,
    preferredDayOfWeek = 3, // Quarta-feira
    leagueOccupiedDates = new Set(),
    blockedDates = new Set(),
  } = params;

  const daysInMonth = new Date(seasonYear, targetMonth, 0).getDate();

  // 1ª Tentativa: busca o dia da semana preferido (Quarta-feira)
  for (let d = startDayOfMonth; d <= daysInMonth; d++) {
    const candidateDate = new Date(seasonYear, targetMonth - 1, d);
    if (candidateDate.getDay() !== preferredDayOfWeek) continue;

    const dateStr = `${seasonYear}-${String(targetMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    if (blockedDates.has(dateStr)) continue;
    if (leagueOccupiedDates.has(dateStr)) continue;

    // Respeita pausa de Data FIFA na América do Sul
    if (isDateInFifaPause(dateStr, 'south_america')) continue;

    // Verifica intervalo de descanso de pelo menos 48h com jogos da liga
    const prevDay = addDays(dateStr, -1);
    const nextDay = addDays(dateStr, 1);
    if (leagueOccupiedDates.has(prevDay) || leagueOccupiedDates.has(nextDay)) continue;

    return dateStr;
  }

  // 2ª Tentativa: busca outros dias úteis de meio de semana (Terça=2 ou Quinta=4)
  const fallbackDaysOfWeek = [2, 4];
  for (const dow of fallbackDaysOfWeek) {
    for (let d = startDayOfMonth; d <= daysInMonth; d++) {
      const candidateDate = new Date(seasonYear, targetMonth - 1, d);
      if (candidateDate.getDay() !== dow) continue;

      const dateStr = `${seasonYear}-${String(targetMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      if (blockedDates.has(dateStr)) continue;
      if (leagueOccupiedDates.has(dateStr)) continue;
      if (isDateInFifaPause(dateStr, 'south_america')) continue;

      const prevDay = addDays(dateStr, -1);
      const nextDay = addDays(dateStr, 1);
      if (leagueOccupiedDates.has(prevDay) || leagueOccupiedDates.has(nextDay)) continue;

      return dateStr;
    }
  }

  // Fallback seguro caso todo o mês esteja bloqueado
  return `${seasonYear}-${String(targetMonth).padStart(2, '0')}-${String(Math.min(daysInMonth, Math.max(1, startDayOfMonth))).padStart(2, '0')}`;
}

/**
 * Estrutura o calendário completo das fases de uma Copa ou Supercopa Sul-Americana,
 * garantindo ausência total de colisão com as rodadas da liga nacional e com pausas FIFA.
 */
export function structureSouthAmericanCupCalendar(
  cupId: SouthAmericanCupId,
  seasonYear: number = 2026,
  existingLeagueFixtures: Fixture[] = []
): SouthAmericanCupPhaseSchedule {
  const leagueId = SOUTH_AMERICAN_CUP_TO_LEAGUE[cupId];
  const meta = COMPETITIONS_CATALOG[cupId];
  const country = SOUTH_AMERICAN_CUP_COUNTRY_NAMES[cupId] || 'América do Sul';
  const leagueOccupiedDates = getSouthAmericanLeagueOccupiedDates(
    leagueId,
    seasonYear,
    existingLeagueFixtures
  );
  const blockedDates = new Set<string>();

  const datesByPhase: Record<string, string[]> = {};

  const registerPhaseDates = (phaseKey: string, dates: string[]) => {
    datesByPhase[phaseKey] = dates;
    dates.forEach((d) => blockedDates.add(d));
  };

  switch (cupId) {
    // ==========================================
    // ARGENTINA
    // ==========================================
    case 'sa_supercopa_argentina': {
      const d = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 3,
        startDayOfMonth: 4,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      registerPhaseDates('final', [d]);
      break;
    }
    case 'sa_copa_argentina': {
      const argPhaseTargets: Array<[string, number, number]> = [
        ['r64_ida', 2, 11],
        ['r64_volta', 2, 18],
        ['r32_ida', 3, 25],
        ['r32_volta', 4, 15],
        ['r16_ida', 5, 6],
        ['r16_volta', 5, 27],
        ['qf_ida', 7, 22],
        ['qf_volta', 8, 12],
        ['sf_ida', 9, 9],
        ['sf_volta', 9, 30],
        ['final_ida', 10, 28],
        ['final_volta', 11, 18],
      ];
      for (const [phaseKey, targetMonth, startDayOfMonth] of argPhaseTargets) {
        const d = findNonCollidingMidweekDate({
          seasonYear,
          targetMonth,
          startDayOfMonth,
          preferredDayOfWeek: 3,
          leagueOccupiedDates,
          blockedDates,
        });
        blockedDates.add(d);
        registerPhaseDates(phaseKey, [d]);
      }
      break;
    }

    // ==========================================
    // COLÔMBIA
    // ==========================================
    case 'sa_superliga_colombia': {
      const ida = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 1,
        startDayOfMonth: 28,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(ida);
      const volta = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 2,
        startDayOfMonth: 4,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      registerPhaseDates('final_ida', [ida]);
      registerPhaseDates('final_volta', [volta]);
      break;
    }
    case 'sa_copa_colombia': {
      const pre = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 2,
        startDayOfMonth: 18,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(pre);
      const r32 = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 3,
        startDayOfMonth: 11,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(r32);
      const r16_ida = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 4,
        startDayOfMonth: 8,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(r16_ida);
      const r16_volta = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 4,
        startDayOfMonth: 22,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      registerPhaseDates('pre', [pre]);
      registerPhaseDates('r32', [r32]);
      registerPhaseDates('oitavas_ida', [r16_ida]);
      registerPhaseDates('oitavas_volta', [r16_volta]);

      const qf_ida = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 5,
        startDayOfMonth: 13,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(qf_ida);
      const qf_volta = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 5,
        startDayOfMonth: 27,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      registerPhaseDates('quartas_ida', [qf_ida]);
      registerPhaseDates('quartas_volta', [qf_volta]);

      const sf_ida = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 9,
        startDayOfMonth: 9,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(sf_ida);
      const sf_volta = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 9,
        startDayOfMonth: 23,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      registerPhaseDates('semifinal_ida', [sf_ida]);
      registerPhaseDates('semifinal_volta', [sf_volta]);

      const fin_ida = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 10,
        startDayOfMonth: 21,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(fin_ida);
      const fin_volta = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 11,
        startDayOfMonth: 4,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      registerPhaseDates('final_ida', [fin_ida]);
      registerPhaseDates('final_volta', [fin_volta]);
      break;
    }

    // ==========================================
    // URUGUAI
    // ==========================================
    case 'sa_supercopa_uruguay': {
      const d = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 2,
        startDayOfMonth: 1,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      registerPhaseDates('final', [d]);
      break;
    }
    case 'sa_copa_uruguay': {
      const r32 = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 7,
        startDayOfMonth: 17,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(r32);
      const r16 = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 8,
        startDayOfMonth: 18,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(r16);
      const qf = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 9,
        startDayOfMonth: 16,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(qf);
      const sf_ida = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 10,
        startDayOfMonth: 14,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(sf_ida);
      const sf_volta = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 10,
        startDayOfMonth: 28,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(sf_volta);
      const fin = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 11,
        startDayOfMonth: 24,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      registerPhaseDates('preliminar', [r32]);
      registerPhaseDates('oitavas', [r16]);
      registerPhaseDates('quartas', [qf]);
      registerPhaseDates('semifinal_ida', [sf_ida]);
      registerPhaseDates('semifinal_volta', [sf_volta]);
      registerPhaseDates('final', [fin]);
      break;
    }

    // ==========================================
    // EQUADOR
    // ==========================================
    case 'sa_supercopa_ecuador': {
      const d = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 2,
        startDayOfMonth: 8,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      registerPhaseDates('final', [d]);
      break;
    }
    case 'sa_copa_ecuador': {
      const r24 = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 3,
        startDayOfMonth: 11,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      registerPhaseDates('r24', [r24]);
      const r16 = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 5,
        startDayOfMonth: 6,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      const qf = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 7,
        startDayOfMonth: 8,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      const sf_ida = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 9,
        startDayOfMonth: 2,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(sf_ida);
      const sf_volta = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 8,
        startDayOfMonth: 26,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      const fin = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 11,
        startDayOfMonth: 4,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      registerPhaseDates('oitavas', [r16]);
      registerPhaseDates('quartas', [qf]);
      registerPhaseDates('semifinal_ida', [sf_ida]);
      registerPhaseDates('semifinal_volta', [sf_volta]);
      registerPhaseDates('final', [fin]);
      break;
    }

    // ==========================================
    // CHILE
    // ==========================================
    case 'sa_supercopa_chile': {
      const d = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 2,
        startDayOfMonth: 15,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      registerPhaseDates('final', [d]);
      break;
    }
    case 'sa_copa_chile': {
      const r32 = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 3,
        startDayOfMonth: 18,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(r32);
      const r16 = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 4,
        startDayOfMonth: 15,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      const qf = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 6,
        startDayOfMonth: 17,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      const sf_ida = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 8,
        startDayOfMonth: 19,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(sf_ida);
      const sf_volta = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 9,
        startDayOfMonth: 2,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      const fin = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 11,
        startDayOfMonth: 4,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      registerPhaseDates('r32', [r32]);
      registerPhaseDates('oitavas', [r16]);
      registerPhaseDates('quartas', [qf]);
      registerPhaseDates('semifinal_ida', [sf_ida]);
      registerPhaseDates('semifinal_volta', [sf_volta]);
      registerPhaseDates('final', [fin]);
      break;
    }

    // ==========================================
    // PARAGUAI
    // ==========================================
    case 'sa_supercopa_paraguay': {
      const d = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 2,
        startDayOfMonth: 22,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      registerPhaseDates('final', [d]);
      break;
    }
    case 'sa_copa_paraguay': {
      const r24 = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 3,
        startDayOfMonth: 17,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      const r16 = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 4,
        startDayOfMonth: 22,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      const qf = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 6,
        startDayOfMonth: 24,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      const sf = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 9,
        startDayOfMonth: 23,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      const fin = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 11,
        startDayOfMonth: 4,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      registerPhaseDates('r24', [r24]);
      registerPhaseDates('oitavas', [r16]);
      registerPhaseDates('quartas', [qf]);
      registerPhaseDates('semifinal', [sf]);
      registerPhaseDates('final', [fin]);
      break;
    }

    // ==========================================
    // PERU
    // ==========================================
    case 'sa_supercopa_peru': {
      const d = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 3,
        startDayOfMonth: 1,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      registerPhaseDates('final', [d]);
      break;
    }
    case 'sa_copa_peru': {
      const pre = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 2,
        startDayOfMonth: 25,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(pre);
      const r32 = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 3,
        startDayOfMonth: 18,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(r32);
      const r16 = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 4,
        startDayOfMonth: 29,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(r16);
      const qf = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 7,
        startDayOfMonth: 1,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(qf);
      const sf_ida = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 9,
        startDayOfMonth: 9,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(sf_ida);
      const sf_volta = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 9,
        startDayOfMonth: 23,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      const fin = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 11,
        startDayOfMonth: 4,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      registerPhaseDates('pre', [pre]);
      registerPhaseDates('r32', [r32]);
      registerPhaseDates('oitavas', [r16]);
      registerPhaseDates('quartas', [qf]);
      registerPhaseDates('semifinal_ida', [sf_ida]);
      registerPhaseDates('semifinal_volta', [sf_volta]);
      registerPhaseDates('final', [fin]);
      break;
    }

    // ==========================================
    // BOLÍVIA
    // ==========================================
    case 'sa_supercopa_bolivia': {
      const d = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 2,
        startDayOfMonth: 25,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      registerPhaseDates('final', [d]);
      break;
    }
    case 'sa_copa_bolivia': {
      const r32 = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 3,
        startDayOfMonth: 18,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(r32);
      const r16 = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 4,
        startDayOfMonth: 22,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      const qf = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 7,
        startDayOfMonth: 8,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      const sf_ida = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 9,
        startDayOfMonth: 16,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(sf_ida);
      const sf_volta = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 9,
        startDayOfMonth: 30,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      const fin = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 11,
        startDayOfMonth: 4,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      registerPhaseDates('r32', [r32]);
      registerPhaseDates('oitavas', [r16]);
      registerPhaseDates('quartas', [qf]);
      registerPhaseDates('semifinal_ida', [sf_ida]);
      registerPhaseDates('semifinal_volta', [sf_volta]);
      registerPhaseDates('final', [fin]);
      break;
    }

    // ==========================================
    // VENEZUELA
    // ==========================================
    case 'sa_supercopa_venezuela': {
      const d = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 3,
        startDayOfMonth: 1,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      registerPhaseDates('final', [d]);
      break;
    }
    case 'sa_copa_venezuela': {
      const prelim = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 4,
        startDayOfMonth: 8,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(prelim);
      const r16 = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 5,
        startDayOfMonth: 6,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      const qf = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 7,
        startDayOfMonth: 15,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      const sf_ida = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 9,
        startDayOfMonth: 23,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      blockedDates.add(sf_ida);
      const sf_volta = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 10,
        startDayOfMonth: 7,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      const fin = findNonCollidingMidweekDate({
        seasonYear,
        targetMonth: 11,
        startDayOfMonth: 4,
        preferredDayOfWeek: 3,
        leagueOccupiedDates,
        blockedDates,
      });
      registerPhaseDates('preliminar', [prelim]);
      registerPhaseDates('oitavas', [r16]);
      registerPhaseDates('quartas', [qf]);
      registerPhaseDates('semifinal_ida', [sf_ida]);
      registerPhaseDates('semifinal_volta', [sf_volta]);
      registerPhaseDates('final', [fin]);
      break;
    }
  }

  const allScheduledDates = Array.from(blockedDates).sort();

  return {
    cupId,
    competitionName: meta?.name || cupId,
    country,
    leagueId,
    seasonYear,
    datesByPhase,
    allScheduledDates,
  };
}

/**
 * Estrutura os calendários de todas as 18 copas e supercopas sul-americanas de uma vez,
 * garantindo compatibilidade mútua e ausência de colisão com suas respectivas ligas nacionais.
 */
export function structureAllSouthAmericanCupsCalendar(
  seasonYear: number = 2026,
  allLeagueFixtures: Fixture[] = []
): Record<SouthAmericanCupId, SouthAmericanCupPhaseSchedule> {
  const result: Partial<Record<SouthAmericanCupId, SouthAmericanCupPhaseSchedule>> = {};
  const cupIds = Object.keys(SOUTH_AMERICAN_CUP_TO_LEAGUE) as SouthAmericanCupId[];
  for (const cId of cupIds) {
    result[cId] = structureSouthAmericanCupCalendar(cId, seasonYear, allLeagueFixtures);
  }
  return result as Record<SouthAmericanCupId, SouthAmericanCupPhaseSchedule>;
}

/**
 * Validador de integridade de calendário: verifica se alguma partida da copa colide em data com a liga nacional correspondente.
 */
export function validateSouthAmericanCupAgainstLeague(
  cupFixtures: Fixture[],
  leagueFixtures: Fixture[]
): {
  cupId?: SouthAmericanCupId;
  leagueId?: SouthAmericanLeagueId;
  collisionsCount: number;
  collidingDates: string[];
  isValid: boolean;
} {
  const leagueDates = new Set(
    leagueFixtures.filter((f) => f.date).map((f) => f.date as string)
  );
  const collidingDates: string[] = [];

  for (const f of cupFixtures) {
    if (f.date && leagueDates.has(f.date)) {
      collidingDates.push(f.date);
    }
  }

  const cupComp = cupFixtures[0]?.competition as SouthAmericanCupId;
  const leagueComp = leagueFixtures[0]?.competition as SouthAmericanLeagueId;

  return {
    cupId: cupComp,
    leagueId: leagueComp,
    collisionsCount: collidingDates.length,
    collidingDates,
    isValid: collidingDates.length === 0,
  };
}

