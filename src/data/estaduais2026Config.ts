import { Club } from '../types/game';

export type BrazilianStateUF =
  | 'SP'
  | 'RJ'
  | 'MG'
  | 'RS'
  | 'PR'
  | 'SC'
  | 'BA'
  | 'PE'
  | 'CE'
  | 'RN'
  | 'GO'
  | 'PA'
  | 'AL'
  | 'PB'
  | 'SE'
  | 'MA'
  | 'PI'
  | 'MT'
  | 'MS'
  | 'DF'
  | 'ES'
  | 'AM'
  | 'TO'
  | 'AC'
  | 'RO'
  | 'RR'
  | 'AP';

export type EstadualKey =
  | 'paulistao'
  | 'carioca'
  | 'mineiro'
  | 'gaucho'
  | 'paranaense'
  | 'catarinense'
  | 'baiano'
  | 'pernambucano'
  | 'cearense'
  | 'potiguar'
  | 'goiano'
  | 'paraense'
  | 'alagoano'
  | 'paraibano'
  | 'sergipano'
  | 'maranhense'
  | 'piauiense'
  | 'matogrossense'
  | 'sulmatogrossense'
  | 'brasiliense'
  | 'capixaba'
  | 'amazonense'
  | 'tocantinense'
  | 'acreano'
  | 'rondoniense'
  | 'roraimense'
  | 'amapaense';

export type BrazilianMacroRegion = 'Sudeste' | 'Sul' | 'Nordeste' | 'Centro-Oeste' | 'Norte';

export type EstadualFirstPhaseModel =
  | 'SINGLE_ROUND_ROBIN'
  | 'TWO_GROUPS_CROSS'
  | 'TWO_GROUPS_WITHIN'
  | 'THREE_GROUPS_CROSS_8R'
  | 'TWO_GROUPS_FULL_7R'
  | 'SINGLE_TABLE_POT_8R';

export type EstadualKnockoutModel =
  | 'TOP8_OVERALL_QF'
  | 'TOP4_PER_GROUP_QF'
  | 'THREE_GROUPS_BEST2_SF'
  | 'TOP2_BYE_3TO6_QF'
  | 'TWO_GROUPS_TOP1_BYE_2TO3_QF'
  | 'TOP1_BYE_2TO7_QF'
  | 'TOP4_OVERALL_SF';

export interface EstadualCompetitionConfig {
  key: EstadualKey;
  uf: BrazilianStateUF;
  name: string;
  shortName: string;
  federation: string;
  region: BrazilianMacroRegion;
  clubsCount: number;
  firstPhaseRounds: number;
  firstPhaseModel: EstadualFirstPhaseModel;
  knockoutModel: EstadualKnockoutModel;
  crossGroupQuarterfinals?: boolean;
  groups?: Array<{ groupLabel: string; clubIds: string[] }>;
  qfLegs: 0 | 1 | 2;
  sfLegs: 1 | 2;
  finalLegs: 1 | 2;
  finalStadiumName?: string;
  defaultClubIds: string[];
  formatSummary: string;
  championPrize: number;
  runnerUpPrize: number;
  rnfRank: number;
  serieDSpots: number;
  copaBrasilSpots: number;
  copaNordesteSpots: number;
  copaVerdeSpots: number;
  copaVerdeBlock?: 'Norte' | 'Centro-Oeste';
  copaSulSudesteSpots: number;
}

export const PAULISTAO_2027_OFFICIAL_CLUB_IDS: string[] = [
  'pal',
  'cor',
  'sao',
  'san',
  'rbb',
  'mir',
  'nov',
  'bsp',
  'sbe',
  'afe',
  'gua',
  'por',
  'sp_cap',
  'sp_pri',
  'sp_nor',
  'sp_juv',
];

export interface PaulistaoOfficialRoundSpec {
  round: number;
  date2027: string;
  matches: Array<[string, string]>;
}

/**
 * Tabela oficial do Paulistão Sil 2027 (FPF, divulgada em 25/11/2026):
 * 16 clubes em tabela única, 8 rodadas (4 mandante / 4 visitante por equipe),
 * garantindo todos os clássicos entre Palmeiras, Corinthians, São Paulo e Santos.
 */
export const PAULISTAO_2027_OFFICIAL_ROUNDS: PaulistaoOfficialRoundSpec[] = [
  {
    round: 1,
    date2027: '2027-01-10',
    matches: [
      ['sp_juv', 'sbe'],
      ['sp_cap', 'pal'],
      ['cor', 'nov'],
      ['sp_pri', 'bsp'],
      ['afe', 'por'],
      ['rbb', 'sp_nor'],
      ['san', 'gua'],
      ['sao', 'mir'],
    ],
  },
  {
    round: 2,
    date2027: '2027-01-13',
    matches: [
      ['bsp', 'sp_juv'],
      ['sp_nor', 'cor'],
      ['gua', 'rbb'],
      ['mir', 'afe'],
      ['nov', 'sp_cap'],
      ['pal', 'san'],
      ['por', 'sao'],
      ['sbe', 'sp_pri'],
    ],
  },
  {
    round: 3,
    date2027: '2027-01-17',
    matches: [
      ['bsp', 'gua'],
      ['sp_cap', 'sbe'],
      ['sp_pri', 'pal'],
      ['afe', 'sp_nor'],
      ['nov', 'rbb'],
      ['por', 'mir'],
      ['san', 'sp_juv'],
      ['sao', 'cor'],
    ],
  },
  {
    round: 4,
    date2027: '2027-01-20',
    matches: [
      ['sp_juv', 'afe'],
      ['cor', 'sp_cap'],
      ['sp_nor', 'sp_pri'],
      ['gua', 'pal'],
      ['mir', 'bsp'],
      ['rbb', 'por'],
      ['san', 'sao'],
      ['sbe', 'nov'],
    ],
  },
  {
    round: 5,
    date2027: '2027-01-23',
    matches: [
      ['bsp', 'nov'],
      ['sp_cap', 'rbb'],
      ['cor', 'san'],
      ['gua', 'sp_nor'],
      ['mir', 'sp_pri'],
      ['pal', 'afe'],
      ['por', 'sp_juv'],
      ['sbe', 'sao'],
    ],
  },
  {
    round: 6,
    date2027: '2027-01-31',
    matches: [
      ['sp_juv', 'mir'],
      ['sp_nor', 'sbe'],
      ['sp_pri', 'sp_cap'],
      ['afe', 'gua'],
      ['nov', 'por'],
      ['pal', 'cor'],
      ['rbb', 'san'],
      ['sao', 'bsp'],
    ],
  },
  {
    round: 7,
    date2027: '2027-02-07',
    matches: [
      ['sp_juv', 'nov'],
      ['sp_cap', 'sp_nor'],
      ['cor', 'sp_pri'],
      ['gua', 'mir'],
      ['rbb', 'afe'],
      ['san', 'por'],
      ['sbe', 'bsp'],
      ['sao', 'pal'],
    ],
  },
  {
    round: 8,
    date2027: '2027-02-14',
    matches: [
      ['bsp', 'cor'],
      ['sp_nor', 'sp_juv'],
      ['sp_pri', 'gua'],
      ['afe', 'sbe'],
      ['mir', 'san'],
      ['nov', 'sao'],
      ['pal', 'rbb'],
      ['por', 'sp_cap'],
    ],
  },
];

export const ESTADUAIS_2026_CONFIG: EstadualCompetitionConfig[] = [
  {
    key: 'paulistao',
    uf: 'SP',
    name: 'Campeonato Paulista',
    shortName: 'Paulistão',
    federation: 'FPF',
    region: 'Sudeste',
    clubsCount: 16,
    firstPhaseRounds: 8,
    firstPhaseModel: 'SINGLE_TABLE_POT_8R',
    knockoutModel: 'TOP8_OVERALL_QF',
    qfLegs: 1,
    sfLegs: 1,
    finalLegs: 1,
    finalStadiumName: 'Estádio do Pacaembu (São Paulo)',
    defaultClubIds: [...PAULISTAO_2027_OFFICIAL_CLUB_IDS],
    formatSummary:
      '16 clubes · Tabela única (8 rodadas · 4C/4F) · Top 8 Quartas, Semifinal e Final em Jogo Único · 2 rebaixados (Série A2)',
    championPrize: 5_000_000,
    runnerUpPrize: 2_200_000,
    rnfRank: 1,
    serieDSpots: 4,
    copaBrasilSpots: 6,
    copaNordesteSpots: 0,
    copaVerdeSpots: 0,
    copaSulSudesteSpots: 2,
  },
  {
    key: 'carioca',
    uf: 'RJ',
    name: 'Campeonato Carioca',
    shortName: 'Carioca',
    federation: 'FERJ',
    region: 'Sudeste',
    clubsCount: 12,
    firstPhaseRounds: 6,
    firstPhaseModel: 'TWO_GROUPS_CROSS',
    knockoutModel: 'TOP4_PER_GROUP_QF',
    crossGroupQuarterfinals: false,
    groups: [
      { groupLabel: 'Grupo A', clubIds: ['fla', 'vas', 'rj_ban', 'vre', 'srj', 'nig'] },
      { groupLabel: 'Grupo B', clubIds: ['flu', 'bot', 'mad', 'prj', 'boa', 'rj_ame'] },
    ],
    qfLegs: 1,
    sfLegs: 1,
    finalLegs: 1,
    finalStadiumName: 'Estádio do Maracanã (Rio de Janeiro)',
    defaultClubIds: ['fla', 'vas', 'rj_ban', 'vre', 'srj', 'nig', 'flu', 'bot', 'mad', 'prj', 'boa', 'rj_ame'],
    formatSummary:
      '12 clubes em 2 grupos cruzados (6 rodadas) · Top 4 por grupo · Quartas, Semifinal e Final em Jogo Único',
    championPrize: 4_500_000,
    runnerUpPrize: 2_000_000,
    rnfRank: 2,
    serieDSpots: 3,
    copaBrasilSpots: 6,
    copaNordesteSpots: 0,
    copaVerdeSpots: 0,
    copaSulSudesteSpots: 2,
  },
  {
    key: 'mineiro',
    uf: 'MG',
    name: 'Campeonato Mineiro',
    shortName: 'Mineiro',
    federation: 'FMF',
    region: 'Sudeste',
    clubsCount: 12,
    firstPhaseRounds: 6,
    firstPhaseModel: 'TWO_GROUPS_CROSS',
    knockoutModel: 'TOP4_PER_GROUP_QF',
    crossGroupQuarterfinals: false,
    groups: [
      { groupLabel: 'Grupo A', clubIds: ['cam', 'pou', 'mg_nor', 'tom', 'bet', 'vnm'] },
      { groupLabel: 'Grupo B', clubIds: ['cru', 'ame', 'urt', 'ube', 'itb', 'mg_dsl'] },
    ],
    qfLegs: 2,
    sfLegs: 2,
    finalLegs: 2,
    finalStadiumName: 'Estádio do Mineirão (Belo Horizonte)',
    defaultClubIds: ['cam', 'pou', 'mg_nor', 'tom', 'bet', 'vnm', 'cru', 'ame', 'urt', 'ube', 'itb', 'mg_dsl'],
    formatSummary:
      '12 clubes em 2 grupos cruzados (6 rodadas) · Top 4 por grupo · Quartas (intra-grupo), Semifinal e Final em Ida e Volta · Último de cada grupo rebaixado',
    championPrize: 3_800_000,
    runnerUpPrize: 1_700_000,
    rnfRank: 3,
    serieDSpots: 3,
    copaBrasilSpots: 5,
    copaNordesteSpots: 0,
    copaVerdeSpots: 0,
    copaSulSudesteSpots: 2,
  },
  {
    key: 'gaucho',
    uf: 'RS',
    name: 'Campeonato Gaúcho',
    shortName: 'Gauchão',
    federation: 'FGF',
    region: 'Sul',
    clubsCount: 12,
    firstPhaseRounds: 6,
    firstPhaseModel: 'TWO_GROUPS_CROSS',
    knockoutModel: 'TOP4_PER_GROUP_QF',
    crossGroupQuarterfinals: true,
    groups: [
      { groupLabel: 'Grupo A', clubIds: ['gre', 'cax', 'gba', 'rs_paf', 'rs_mon', 'sjr'] },
      { groupLabel: 'Grupo B', clubIds: ['int', 'juv', 'bpe', 'ypi', 'nha', 'rs_slu'] },
    ],
    qfLegs: 1,
    sfLegs: 2,
    finalLegs: 2,
    defaultClubIds: ['gre', 'int', 'cax', 'juv', 'gba', 'bpe', 'rs_paf', 'ypi', 'rs_mon', 'nha', 'sjr', 'rs_slu'],
    formatSummary: '12 clubes em 2 grupos cruzados (6 rodadas · 09/01 a 07/03) · Quartas (Jogo Único) · Semi/Final Ida e Volta · Taça Farroupilha (CdB) · Quadrangular da Queda (Z-2 A2)',
    championPrize: 3_500_000,
    runnerUpPrize: 1_600_000,
    rnfRank: 4,
    serieDSpots: 3,
    copaBrasilSpots: 5,
    copaNordesteSpots: 0,
    copaVerdeSpots: 0,
    copaSulSudesteSpots: 2,
  },
  {
    key: 'paranaense',
    uf: 'PR',
    name: 'Campeonato Paranaense',
    shortName: 'Paranaense',
    federation: 'FPF-PR',
    region: 'Sul',
    clubsCount: 12,
    firstPhaseRounds: 6,
    firstPhaseModel: 'TWO_GROUPS_CROSS',
    knockoutModel: 'TOP4_PER_GROUP_QF',
    crossGroupQuarterfinals: false,
    groups: [
      { groupLabel: 'Grupo A', clubIds: ['cap', 'cia', 'lon', 'mga', 'prc', 'sjs'] },
      { groupLabel: 'Grupo B', clubIds: ['azu', 'cas', 'cfc', 'pr_foz', 'ope', 'pr_pva'] },
    ],
    qfLegs: 2,
    sfLegs: 2,
    finalLegs: 2,
    defaultClubIds: ['cap', 'cfc', 'ope', 'lon', 'mga', 'prc', 'cia', 'cas', 'azu', 'pr_foz', 'sjs', 'pr_pva'],
    formatSummary: '12 clubes em 2 grupos cruzados (6 rodadas · 06/01–23/01 · Desafio de Vídeo) · Quartas (31/01–06/02), Semifinais (14 e 21/02) e Finais (28/02 e 07/03) em Ida e Volta · Playoffs de Descenso (Z-2)',
    championPrize: 2_600_000,
    runnerUpPrize: 1_200_000,
    rnfRank: 5,
    serieDSpots: 3,
    copaBrasilSpots: 5,
    copaNordesteSpots: 0,
    copaVerdeSpots: 0,
    copaSulSudesteSpots: 2,
  },
  {
    key: 'catarinense',
    uf: 'SC',
    name: 'Campeonato Catarinense',
    shortName: 'Catarinense',
    federation: 'FCF',
    region: 'Sul',
    clubsCount: 10,
    firstPhaseRounds: 9,
    firstPhaseModel: 'SINGLE_ROUND_ROBIN',
    knockoutModel: 'TOP4_OVERALL_SF',
    qfLegs: 0,
    sfLegs: 2,
    finalLegs: 2,
    defaultClubIds: ['ava', 'bar', 'bru', 'cvg', 'cha', 'ccd', 'cri', 'hlu', 'mdi', 'sca'],
    formatSummary: '10 clubes · Turno único (9 rodadas · 09/01 a 07/03) · Top 4 Semifinais, Final e 3º Lugar (Ida e Volta) · Z-2 Série B SC',
    championPrize: 2_200_000,
    runnerUpPrize: 1_000_000,
    rnfRank: 8,
    serieDSpots: 3,
    copaBrasilSpots: 4,
    copaNordesteSpots: 0,
    copaVerdeSpots: 0,
    copaSulSudesteSpots: 2,
  },
  {
    key: 'baiano',
    uf: 'BA',
    name: 'Campeonato Baiano',
    shortName: 'Baianão',
    federation: 'FBF',
    region: 'Nordeste',
    clubsCount: 10,
    firstPhaseRounds: 9,
    firstPhaseModel: 'SINGLE_ROUND_ROBIN',
    knockoutModel: 'TOP4_OVERALL_SF',
    qfLegs: 0,
    sfLegs: 1,
    finalLegs: 1,
    defaultClubIds: ['bah', 'jac', 'jua', 'jeq', 'pba', 'vit', 'ba_bar', 'bil', 'ba_ssa', 'bfe'],
    formatSummary:
      '10 clubes · 11 datas (09/01 a 07/03) · Turno único (9 rodadas · Ba-Vi na 5ª com mando do Bahia) · Top 4 Semifinal e Final em Jogo Único (mando melhor campanha geral, pênaltis se empate) · 9º–10º Rebaixados',
    championPrize: 2_400_000,
    runnerUpPrize: 1_100_000,
    rnfRank: 9,
    serieDSpots: 3,
    copaBrasilSpots: 4,
    copaNordesteSpots: 3,
    copaVerdeSpots: 0,
    copaSulSudesteSpots: 0,
  },
  {
    key: 'pernambucano',
    uf: 'PE',
    name: 'Campeonato Pernambucano',
    shortName: 'Pernambucano',
    federation: 'FPF-PE',
    region: 'Nordeste',
    clubsCount: 10,
    firstPhaseRounds: 9,
    firstPhaseModel: 'SINGLE_ROUND_ROBIN',
    knockoutModel: 'TOP2_BYE_3TO6_QF',
    qfLegs: 2,
    sfLegs: 2,
    finalLegs: 2,
    defaultClubIds: ['spo', 'nau', 'stc', 'ret', 'mgy', 'dec', 'cen', 'pet', 'pe_ibi', 'pe_vit'],
    formatSummary:
      '10 clubes · 15 datas (09/01 a março) · Turno único (9 rodadas) · 1º–2º Semifinais, 3º–6º Quartas (Ida e Volta) · Semifinais e Final Ida e Volta (mando melhor campanha geral) · 10º rebaixado',
    championPrize: 2_100_000,
    runnerUpPrize: 950_000,
    rnfRank: 10,
    serieDSpots: 2,
    copaBrasilSpots: 4,
    copaNordesteSpots: 2,
    copaVerdeSpots: 0,
    copaSulSudesteSpots: 0,
  },
  {
    key: 'cearense',
    uf: 'CE',
    name: 'Campeonato Cearense',
    shortName: 'Cearense',
    federation: 'FCF-CE',
    region: 'Nordeste',
    clubsCount: 10,
    firstPhaseRounds: 9,
    firstPhaseModel: 'SINGLE_ROUND_ROBIN',
    knockoutModel: 'TOP4_OVERALL_SF',
    qfLegs: 0,
    sfLegs: 1,
    finalLegs: 2,
    defaultClubIds: ['for', 'cea', 'flo', 'fer', 'igu', 'est_ce_mar', 'est_ce_hcr', 'ce_mgp', 'ce_ica', 'ce_ita'],
    formatSummary: '10 clubes em grupo único (9 rodadas, 05/01 a 14/02) · Top 4 Semifinal e 3º Lugar (jogo único, pênaltis) · Final Ida e Volta (28/02 e 07/03) · 9º–10º Rebaixados',
    championPrize: 2_100_000,
    runnerUpPrize: 950_000,
    rnfRank: 6,
    serieDSpots: 3,
    copaBrasilSpots: 4,
    copaNordesteSpots: 3,
    copaVerdeSpots: 0,
    copaSulSudesteSpots: 0,
  },
  {
    key: 'potiguar',
    uf: 'RN',
    name: 'Campeonato Potiguar',
    shortName: 'Potiguar',
    federation: 'FNF',
    region: 'Nordeste',
    clubsCount: 12,
    firstPhaseRounds: 11,
    firstPhaseModel: 'SINGLE_ROUND_ROBIN',
    knockoutModel: 'TOP8_OVERALL_QF',
    qfLegs: 2,
    sfLegs: 2,
    finalLegs: 2,
    defaultClubIds: [
      'abc', 'arn', 'rn_scn', 'rn_lag', 'rn_pot', 'rn_glo',
      'rn_brn', 'rn_qfc', 'rn_pcn', 'rn_ale', 'rn_ass', 'rn_mos',
    ],
    formatSummary:
      '12 clubes oficiais (FNF) · 09/01 a 21/03 · 11 rodadas em turno único · Top 8 Quartas (20–28/02), Semifinal (03–07/03) e Final (14 e 21/03) em Ida e Volta',
    championPrize: 1_500_000,
    runnerUpPrize: 700_000,
    rnfRank: 15,
    serieDSpots: 2,
    copaBrasilSpots: 3,
    copaNordesteSpots: 2,
    copaVerdeSpots: 0,
    copaSulSudesteSpots: 0,
  },
  {
    key: 'goiano',
    uf: 'GO',
    name: 'Campeonato Goiano',
    shortName: 'Goianão',
    federation: 'FGF-GO',
    region: 'Centro-Oeste',
    clubsCount: 12,
    firstPhaseRounds: 5,
    firstPhaseModel: 'TWO_GROUPS_WITHIN',
    knockoutModel: 'TOP4_PER_GROUP_QF',
    crossGroupQuarterfinals: true,
    groups: [
      { groupLabel: 'Grupo A', clubIds: ['vil', 'acg', 'ana', 'apa', 'abe', 'go_rve'] },
      { groupLabel: 'Grupo B', clubIds: ['goi', 'gtb', 'anp', 'cra', 'jat', 'go_gne'] },
    ],
    qfLegs: 2,
    sfLegs: 2,
    finalLegs: 2,
    defaultClubIds: ['vil', 'abe', 'ana', 'go_rve', 'acg', 'apa', 'anp', 'gtb', 'goi', 'cra', 'go_gne', 'jat'],
    formatSummary:
      '12 clubes em 2 grupos de 6 (5 rodadas) · Top 4 de cada grupo às Quartas, Semifinal e Final (Ida e Volta) · 2 últimos rebaixados',
    championPrize: 2_000_000,
    runnerUpPrize: 900_000,
    rnfRank: 7,
    serieDSpots: 3,
    copaBrasilSpots: 4,
    copaNordesteSpots: 0,
    copaVerdeSpots: 3,
    copaVerdeBlock: 'Centro-Oeste',
    copaSulSudesteSpots: 0,
  },
  {
    key: 'paraense',
    uf: 'PA',
    name: 'Campeonato Paraense',
    shortName: 'Parazão',
    federation: 'FPF-PA',
    region: 'Norte',
    clubsCount: 12,
    firstPhaseRounds: 6,
    firstPhaseModel: 'TWO_GROUPS_CROSS',
    knockoutModel: 'TOP8_OVERALL_QF',
    groups: [
      { groupLabel: 'Grupo A', clubIds: ['rem', 'agm', 'cst', 'sfp', 'est_pa_bra', 'est_pa_cap'] },
      { groupLabel: 'Grupo B', clubIds: ['pay', 'cmt', 'tun', 'bpa', 'ipa', 'est_pa_sfc'] },
    ],
    qfLegs: 1,
    sfLegs: 1,
    finalLegs: 2,
    defaultClubIds: [
      'rem', 'pay', 'agm', 'cmt', 'cst', 'tun', 'bpa', 'sfp', 'ipa',
      'est_pa_bra', 'est_pa_cap', 'est_pa_sfc',
    ],
    formatSummary: '12 clubes em 2 grupos cruzados (6 rodadas) · Top 8 Quartas, Semifinal e Final Ida e Volta',
    championPrize: 1_800_000,
    runnerUpPrize: 850_000,
    rnfRank: 12,
    serieDSpots: 2,
    copaBrasilSpots: 4,
    copaNordesteSpots: 0,
    copaVerdeSpots: 3,
    copaVerdeBlock: 'Norte',
    copaSulSudesteSpots: 0,
  },
  {
    key: 'alagoano',
    uf: 'AL',
    name: 'Campeonato Alagoano',
    shortName: 'Alagoano',
    federation: 'FAF',
    region: 'Nordeste',
    clubsCount: 8,
    firstPhaseRounds: 7,
    firstPhaseModel: 'SINGLE_ROUND_ROBIN',
    knockoutModel: 'TOP4_OVERALL_SF',
    qfLegs: 0,
    sfLegs: 2,
    finalLegs: 2,
    defaultClubIds: ['crb', 'asa', 'csa', 'est_al_mur', 'est_al_pen', 'est_al_cor', 'al_cru', 'al_spt'],
    formatSummary:
      '8 clubes · 11 datas / 34 jogos (09/01 a 07/03) · Turno único (7 rodadas) · Top 4 Semifinais e Final Ida e Volta (pênaltis se empate) · 8º Rebaixado',
    championPrize: 1_300_000,
    runnerUpPrize: 600_000,
    rnfRank: 11,
    serieDSpots: 2,
    copaBrasilSpots: 4,
    copaNordesteSpots: 2,
    copaVerdeSpots: 0,
    copaSulSudesteSpots: 0,
  },
  {
    key: 'paraibano',
    uf: 'PB',
    name: 'Campeonato Paraibano',
    shortName: 'Paraibano',
    federation: 'FPF-PB',
    region: 'Nordeste',
    clubsCount: 10,
    firstPhaseRounds: 9,
    firstPhaseModel: 'SINGLE_ROUND_ROBIN',
    knockoutModel: 'TOP4_OVERALL_SF',
    qfLegs: 0,
    sfLegs: 2,
    finalLegs: 1,
    // Ordem oficial dos mandos 2027 (campanha 2026): 5 primeiros fazem 5 jogos em casa; 5 últimos fazem 4 em casa
    defaultClubIds: [
      'bpb', 'sou', 'cmp', 'est_pb_ser', 'est_pb_nac',
      'trz', 'est_pb_atp', 'est_pb_esp', 'pb_asr', 'pb_cru',
    ],
    formatSummary:
      '10 clubes · Turno único (9 rodadas, início 16/01) · 5 mandos (Botafogo-PB/Sousa/Campinense/Serra Branca/Nacional) · Top 4 Semifinais Ida e Volta · Final Única (melhor campanha geral, renda dividida) · 2 rebaixados',
    championPrize: 1_200_000,
    runnerUpPrize: 550_000,
    rnfRank: 16,
    serieDSpots: 2,
    copaBrasilSpots: 3,
    copaNordesteSpots: 2,
    copaVerdeSpots: 0,
    copaSulSudesteSpots: 0,
  },
  {
    key: 'sergipano',
    uf: 'SE',
    name: 'Campeonato Sergipano',
    shortName: 'Sergipano',
    federation: 'FSF',
    region: 'Nordeste',
    clubsCount: 10,
    firstPhaseRounds: 10,
    firstPhaseModel: 'TWO_GROUPS_CROSS',
    knockoutModel: 'TWO_GROUPS_TOP1_BYE_2TO3_QF',
    groups: [
      {
        groupLabel: 'Grupo A',
        clubIds: ['est_se_ame', 'est_se_atl', 'con', 'est_se_lag', 'se_mar'],
      },
      {
        groupLabel: 'Grupo B',
        clubIds: ['est_se_fse', 'se_frp', 'est_se_gua', 'ita', 'ser'],
      },
    ],
    qfLegs: 1,
    sfLegs: 2,
    finalLegs: 2,
    defaultClubIds: [
      'est_se_ame', 'est_se_atl', 'con', 'est_se_lag', 'se_mar',
      'est_se_fse', 'se_frp', 'est_se_gua', 'ita', 'ser',
    ],
    formatSummary:
      '10 clubes em 2 grupos de 5 · 15 datas / 58 jogos (09/01 a 21/03) · Cruzado Ida e Volta (10 rodadas) · Líderes na Semifinal, 2º x 3º Repescagem (jogo único) · Semifinais (classificação geral) e Final Ida e Volta · 9º–10º Gerais Rebaixados',
    championPrize: 1_100_000,
    runnerUpPrize: 500_000,
    rnfRank: 18,
    serieDSpots: 2,
    copaBrasilSpots: 3,
    copaNordesteSpots: 2,
    copaVerdeSpots: 0,
    copaSulSudesteSpots: 0,
  },
  {
    key: 'maranhense',
    uf: 'MA',
    name: 'Campeonato Maranhense',
    shortName: 'Maranhense',
    federation: 'FMF-MA',
    region: 'Nordeste',
    clubsCount: 8,
    firstPhaseRounds: 7,
    firstPhaseModel: 'SINGLE_ROUND_ROBIN',
    knockoutModel: 'TOP4_OVERALL_SF',
    qfLegs: 0,
    sfLegs: 2,
    finalLegs: 2,
    // Ordem oficial dos mandos 2027: 4 primeiros fazem 4 jogos em casa (IAPE, MAC, Sampaio, Imperatriz); 4 últimos fazem 3 em casa (Moto Club, Luminense, Araioses/Olímpia, Lago Verde)
    defaultClubIds: [
      'est_ma_iad', 'mar', 'sam', 'est_ma_imp',
      'est_ma_mot', 'ma_lum', 'ma_ara', 'ma_lgv',
    ],
    formatSummary:
      '8 clubes · Turno único (7 rodadas, 09/01 a 13/03) · 4 mandos (IAPE/MAC/Sampaio/Imperatriz) · Top 4 Semifinal e Final Ida e Volta · 1 rebaixado · Supercopa MA (27/12/2026): IAPE × Olímpia (Nhozinho Santos)',
    championPrize: 1_100_000,
    runnerUpPrize: 500_000,
    rnfRank: 17,
    serieDSpots: 2,
    copaBrasilSpots: 3,
    copaNordesteSpots: 2,
    copaVerdeSpots: 0,
    copaSulSudesteSpots: 0,
  },
  {
    key: 'piauiense',
    uf: 'PI',
    name: 'Campeonato Piauiense',
    shortName: 'Piauiense',
    federation: 'FFP',
    region: 'Nordeste',
    clubsCount: 8,
    firstPhaseRounds: 7,
    firstPhaseModel: 'SINGLE_ROUND_ROBIN',
    knockoutModel: 'TOP4_OVERALL_SF',
    qfLegs: 0,
    sfLegs: 2,
    finalLegs: 2,
    defaultClubIds: [
      'alt', 'est_pi_cap', 'pi_flu', 'pi_pia',
      'est_pi_riv', 'est_pi_fla', 'est_pi_oec', 'pi_ter',
    ],
    formatSummary:
      '8 clubes · Turno único (7 rodadas, 09/01 a 20/03) · Top 4 Semifinal e Final Ida e Volta · 2 rebaixados para a Série B',
    championPrize: 950_000,
    runnerUpPrize: 450_000,
    rnfRank: 20,
    serieDSpots: 2,
    copaBrasilSpots: 3,
    copaNordesteSpots: 2,
    copaVerdeSpots: 0,
    copaSulSudesteSpots: 0,
  },
  {
    key: 'matogrossense',
    uf: 'MT',
    name: 'Campeonato Mato-Grossense',
    shortName: 'Mato-Grossense',
    federation: 'FMF-MT',
    region: 'Centro-Oeste',
    clubsCount: 10,
    firstPhaseRounds: 9,
    firstPhaseModel: 'SINGLE_ROUND_ROBIN',
    knockoutModel: 'TOP2_BYE_3TO6_QF',
    qfLegs: 1,
    sfLegs: 2,
    finalLegs: 2,
    defaultClubIds: [
      'mix', 'cui', 'luv', 'est_mt_cei', 'est_mt_uoo',
      'est_mt_nov', 'mt_ssi', 'mt_cha', 'est_mt_sin', 'mt_cac',
    ],
    formatSummary:
      '09/01 a 14/03 · 10 clubes em turno único (9 rodadas) · 1º e 2º na Semifinal, 3º ao 6º nas Quartas (jogo único) · Semi e Final Ida e Volta · 9º e 10º rebaixados',
    championPrize: 1_500_000,
    runnerUpPrize: 700_000,
    rnfRank: 13,
    serieDSpots: 2,
    copaBrasilSpots: 4,
    copaNordesteSpots: 0,
    copaVerdeSpots: 2,
    copaVerdeBlock: 'Centro-Oeste',
    copaSulSudesteSpots: 0,
  },
  {
    key: 'sulmatogrossense',
    uf: 'MS',
    name: 'Campeonato Sul-Mato-Grossense',
    shortName: 'Sul-Mato-Grossense',
    federation: 'FFMS',
    region: 'Centro-Oeste',
    clubsCount: 10,
    firstPhaseRounds: 9,
    firstPhaseModel: 'SINGLE_ROUND_ROBIN',
    knockoutModel: 'TOP2_BYE_3TO6_QF',
    qfLegs: 2,
    sfLegs: 2,
    finalLegs: 2,
    defaultClubIds: [
      'ms_bat', 'est_ms_cem', 'oms', 'ms_pan', 'est_ms_cor',
      'ms_cra', 'est_ms_dou', 'est_ms_ivr', 'ms_mis', 'est_ms_nav',
    ],
    formatSummary:
      '16/01 a 21/03 · 10 clubes em turno único (9 rodadas, 5 mandos/4 mandos) · 1º e 2º na Semifinal, 3º ao 6º na 2ª Fase (Ida e Volta) · Semi e Final Ida e Volta · 9º e 10º rebaixados',
    championPrize: 900_000,
    runnerUpPrize: 420_000,
    rnfRank: 26,
    serieDSpots: 2,
    copaBrasilSpots: 3,
    copaNordesteSpots: 0,
    copaVerdeSpots: 1,
    copaVerdeBlock: 'Centro-Oeste',
    copaSulSudesteSpots: 0,
  },
  {
    key: 'brasiliense',
    uf: 'DF',
    name: 'Campeonato Brasiliense',
    shortName: 'Candangão',
    federation: 'FFDF',
    region: 'Centro-Oeste',
    clubsCount: 10,
    firstPhaseRounds: 9,
    firstPhaseModel: 'SINGLE_ROUND_ROBIN',
    knockoutModel: 'TOP4_OVERALL_SF',
    qfLegs: 0,
    sfLegs: 2,
    finalLegs: 1,
    finalStadiumName: 'Arena BRB Mané Garrincha (Brasília)',
    defaultClubIds: [
      'gam', 'bsb', 'est_df_cap', 'cei', 'est_df_sob',
      'est_df_sam', 'est_df_par', 'est_df_rea', 'df_can', 'df_tag',
    ],
    formatSummary:
      '52ª edição (09/01 a 20/03) · 10 clubes em turno único (9 rodadas até 28/02) · Top 4 Semifinais (Ida e Volta) · Final única no Mané Garrincha às 15h30 · 2 últimos rebaixados',
    championPrize: 1_300_000,
    runnerUpPrize: 600_000,
    rnfRank: 19,
    serieDSpots: 2,
    copaBrasilSpots: 3,
    copaNordesteSpots: 0,
    copaVerdeSpots: 2,
    copaVerdeBlock: 'Centro-Oeste',
    copaSulSudesteSpots: 0,
  },
  {
    key: 'capixaba',
    uf: 'ES',
    name: 'Campeonato Capixaba',
    shortName: 'Capixabão',
    federation: 'FES',
    region: 'Sudeste',
    clubsCount: 10,
    firstPhaseRounds: 9,
    firstPhaseModel: 'SINGLE_ROUND_ROBIN',
    knockoutModel: 'TOP8_OVERALL_QF',
    qfLegs: 2,
    sfLegs: 2,
    finalLegs: 2,
    defaultClubIds: [
      'est_es_pno', 'est_es_ser', 'est_es_vil', 'es_vit', 'est_es_rea',
      'es_for', 'des', 'rbr', 'est_es_est', 'es_lin',
    ],
    formatSummary: '10 clubes · Turno único (9 rodadas · 13/01 a 21/03) · Top 8 Quartas, Semi e Final Ida/Volta · Z-2 Série B ES',
    championPrize: 1_050_000,
    runnerUpPrize: 480_000,
    rnfRank: 21,
    serieDSpots: 2,
    copaBrasilSpots: 3,
    copaNordesteSpots: 0,
    copaVerdeSpots: 2,
    copaVerdeBlock: 'Centro-Oeste',
    copaSulSudesteSpots: 0,
  },
  {
    key: 'amazonense',
    uf: 'AM',
    name: 'Campeonato Amazonense',
    shortName: 'Barezão',
    federation: 'FAF-AM',
    region: 'Norte',
    clubsCount: 8,
    firstPhaseRounds: 7,
    firstPhaseModel: 'SINGLE_ROUND_ROBIN',
    knockoutModel: 'TOP2_BYE_3TO6_QF',
    qfLegs: 2,
    sfLegs: 2,
    finalLegs: 1,
    finalStadiumName: 'Arena da Amazônia (Manaus)',
    defaultClubIds: ['ama', 'am_fas', 'am_ita', 'est_am_pri', 'man', 'nam', 'am_par', 'tap'],
    formatSummary: 'Barezão Sicredi · 8 clubes em turno único (7 rodadas, desde 09/01) · 1º–2º Semifinais, 3º–6º Playoffs Ida/Volta (vantagem 3º/4º) · Semi Ida/Volta · Final Única (21/03) · 8º Rebaixado',
    championPrize: 1_250_000,
    runnerUpPrize: 580_000,
    rnfRank: 14,
    serieDSpots: 2,
    copaBrasilSpots: 4,
    copaNordesteSpots: 0,
    copaVerdeSpots: 2,
    copaVerdeBlock: 'Norte',
    copaSulSudesteSpots: 0,
  },
  {
    key: 'tocantinense',
    uf: 'TO',
    name: 'Campeonato Tocantinense',
    shortName: 'Tocantinense',
    federation: 'FTF',
    region: 'Norte',
    clubsCount: 8,
    firstPhaseRounds: 7,
    firstPhaseModel: 'SINGLE_ROUND_ROBIN',
    knockoutModel: 'TOP4_OVERALL_SF',
    qfLegs: 0,
    sfLegs: 2,
    finalLegs: 2,
    defaultClubIds: ['est_to_arc', 'est_to_bat', 'est_to_bel', 'est_to_cap', 'to_gua', 'est_to_gup', 'toc', 'est_to_uni'],
    formatSummary: 'Taça Otoniel Andrade · 8 clubes · Turno único (7 rodadas, desde 16/01) · Top 4 Semifinais e Final Ida e Volta · 7º–8º Rebaixados',
    championPrize: 800_000,
    runnerUpPrize: 380_000,
    rnfRank: 22,
    serieDSpots: 2,
    copaBrasilSpots: 3,
    copaNordesteSpots: 0,
    copaVerdeSpots: 2,
    copaVerdeBlock: 'Centro-Oeste',
    copaSulSudesteSpots: 0,
  },
  {
    key: 'acreano',
    uf: 'AC',
    name: 'Campeonato Acreano',
    shortName: 'Acreano',
    federation: 'FFAC',
    region: 'Norte',
    clubsCount: 8,
    firstPhaseRounds: 7,
    firstPhaseModel: 'SINGLE_ROUND_ROBIN',
    knockoutModel: 'TOP4_OVERALL_SF',
    qfLegs: 0,
    sfLegs: 2,
    finalLegs: 1,
    finalStadiumName: 'Arena da Floresta (Rio Branco)',
    defaultClubIds: ['ac_ade', 'cpo', 'est_ac_gal', 'est_ac_hum', 'est_ac_ind', 'est_ac_pld', 'rba', 'ac_scr'],
    formatSummary:
      '09/01 a 13/03 (34 jogos) · 8 clubes em turno único (7 rodadas até 27/02) · Top 4 Semifinais Ida e Volta (vantagem 1º/2º) · 3º Lugar (vaga CdB) e Final Jogo Único · 7º e 8º rebaixados',
    championPrize: 750_000,
    runnerUpPrize: 350_000,
    rnfRank: 23,
    serieDSpots: 2,
    copaBrasilSpots: 3,
    copaNordesteSpots: 0,
    copaVerdeSpots: 2,
    copaVerdeBlock: 'Norte',
    copaSulSudesteSpots: 0,
  },
  {
    key: 'rondoniense',
    uf: 'RO',
    name: 'Campeonato Rondoniense',
    shortName: 'Rondoniense',
    federation: 'FFER',
    region: 'Norte',
    clubsCount: 8,
    firstPhaseRounds: 7,
    firstPhaseModel: 'SINGLE_ROUND_ROBIN',
    knockoutModel: 'TOP4_OVERALL_SF',
    qfLegs: 0,
    sfLegs: 2,
    finalLegs: 2,
    defaultClubIds: ['pve', 'est_ro_gua', 'est_ro_ari', 'est_ro_ji', 'ro_gen', 'ro_vec', 'est_ro_bar', 'ro_rmo'],
    formatSummary:
      '16/01 a 13/03 · 8 clubes em turno único (7 rodadas) · Top 4 Semifinal e Final Ida e Volta · 8º colocado rebaixado',
    championPrize: 750_000,
    runnerUpPrize: 350_000,
    rnfRank: 24,
    serieDSpots: 2,
    copaBrasilSpots: 3,
    copaNordesteSpots: 0,
    copaVerdeSpots: 2,
    copaVerdeBlock: 'Norte',
    copaSulSudesteSpots: 0,
  },
  {
    key: 'roraimense',
    uf: 'RR',
    name: 'Campeonato Roraimense',
    shortName: 'Roraimense',
    federation: 'FRF',
    region: 'Norte',
    clubsCount: 8,
    firstPhaseRounds: 7,
    firstPhaseModel: 'SINGLE_ROUND_ROBIN',
    knockoutModel: 'TOP4_OVERALL_SF',
    qfLegs: 0,
    sfLegs: 2,
    finalLegs: 2,
    finalStadiumName: 'Estádio Canarinho (Boa Vista)',
    defaultClubIds: ['srr', 'est_rr_mon', 'est_rr_gas', 'est_rr_bar', 'rr_riv', 'rr_pro', 'est_rr_rio', 'est_rr_nau'],
    formatSummary:
      '16/01 a 14/03 · 8 clubes em turno único (7 rodadas) · Top 4 Semifinal e Final Ida e Volta · 8º colocado rebaixado',
    championPrize: 700_000,
    runnerUpPrize: 320_000,
    rnfRank: 25,
    serieDSpots: 2,
    copaBrasilSpots: 3,
    copaNordesteSpots: 0,
    copaVerdeSpots: 2,
    copaVerdeBlock: 'Norte',
    copaSulSudesteSpots: 0,
  },
  {
    key: 'amapaense',
    uf: 'AP',
    name: 'Campeonato Amapaense',
    shortName: 'Amapaense',
    federation: 'FAF-AP',
    region: 'Norte',
    clubsCount: 8,
    firstPhaseRounds: 7,
    firstPhaseModel: 'SINGLE_ROUND_ROBIN',
    knockoutModel: 'TOP4_OVERALL_SF',
    qfLegs: 0,
    sfLegs: 2,
    finalLegs: 1,
    finalStadiumName: 'Zerão (Macapá)',
    defaultClubIds: [
      'est_ap_ind', 'est_ap_ora', 'est_ap_por', 'ap_rno',
      'est_ap_san', 'ap_sjo', 'est_ap_tre', 'est_ap_ypi',
    ],
    formatSummary: '8 clubes · Turno único (7 rodadas, 23/01–07/03) · Top 4 Semifinais Ida/Volta (vantagem 1º/2º, 13–18/03) · Final Única (27/03, pênaltis) · 7º–8º Rebaixados',
    championPrize: 700_000,
    runnerUpPrize: 320_000,
    rnfRank: 27,
    serieDSpots: 2,
    copaBrasilSpots: 3,
    copaNordesteSpots: 0,
    copaVerdeSpots: 1,
    copaVerdeBlock: 'Norte',
    copaSulSudesteSpots: 0,
  },
];

const CONFIG_BY_UF = new Map<string, EstadualCompetitionConfig>(
  ESTADUAIS_2026_CONFIG.map((cfg) => [cfg.uf, cfg])
);

const CONFIG_BY_NAME = new Map<string, EstadualCompetitionConfig>(
  ESTADUAIS_2026_CONFIG.map((cfg) => [cfg.name.toLowerCase(), cfg])
);

const CONFIG_BY_KEY = new Map<string, EstadualCompetitionConfig>(
  ESTADUAIS_2026_CONFIG.map((cfg) => [cfg.key, cfg])
);

export function getEstadualConfigByUf(uf?: string): EstadualCompetitionConfig | undefined {
  if (!uf) return undefined;
  return CONFIG_BY_UF.get(uf.toUpperCase());
}

export function getEstadualConfigByName(name?: string): EstadualCompetitionConfig | undefined {
  if (!name) return undefined;
  const norm = name.trim().toLowerCase();
  return (
    CONFIG_BY_NAME.get(norm) ||
    ESTADUAIS_2026_CONFIG.find(
      (c) => c.shortName.toLowerCase() === norm || norm.includes(c.shortName.toLowerCase())
    )
  );
}

export function getEstadualConfigByKey(key?: EstadualKey | string): EstadualCompetitionConfig | undefined {
  if (!key) return undefined;
  return CONFIG_BY_KEY.get(key);
}

export function getClubEstadualConfig(club?: Club | null): EstadualCompetitionConfig | undefined {
  if (!club) return undefined;
  if (!['A', 'B', 'C', 'D', 'EST'].includes(club.division)) return undefined;
  if (club.country && club.country !== 'Brasil') return undefined;
  return getEstadualConfigByUf(club.state);
}

export function getEstadualTotalRounds(cfg?: EstadualCompetitionConfig | null): number {
  if (!cfg) return 11;
  return cfg.firstPhaseRounds + (cfg.qfLegs > 0 ? cfg.qfLegs : 0) + cfg.sfLegs + cfg.finalLegs;
}
