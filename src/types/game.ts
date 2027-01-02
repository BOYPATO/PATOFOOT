export const MAX_SQUAD_SIZE = 40;
export const MAX_SENIOR_SQUAD_PLAYERS = 25; // Máximo de atletas acima de 22 anos (23+) no elenco
export const SQUAD_U22_MAX_AGE = 22; // Atletas de até 22 anos (Sub-22) podem preencher as 15 vagas restantes (ou mais)
export const RESERVED_U22_SQUAD_SLOTS = MAX_SQUAD_SIZE - MAX_SENIOR_SQUAD_PLAYERS; // 15 vagas reservadas a Sub-22

export type Position = 'GK' | 'DF' | 'MF' | 'FW';

export type DetailedRole = 
  | 'GOL' 
  | 'ZAG' 
  | 'LAT' 
  | 'VOL' 
  | 'MEI' 
  | 'ATA';

export type Morale = 'Excelente' | 'Boa' | 'Regular' | 'Baixa' | 'Péssima';

export type SouthAmericanLeagueId =
  | 'liga_arg'
  | 'liga_arg_2'
  | 'liga_col'
  | 'liga_col_2'
  | 'liga_uru'
  | 'liga_uru_2'
  | 'liga_equ'
  | 'liga_equ_2'
  | 'liga_chi'
  | 'liga_chi_2'
  | 'liga_par'
  | 'liga_par_2'
  | 'liga_per'
  | 'liga_per_2'
  | 'liga_bol'
  | 'liga_bol_2'
  | 'liga_ven'
  | 'liga_ven_2';

export type EuropeanLeagueId =
  | 'eng_premier'
  | 'eng_championship'
  | 'eng_league_one'
  | 'eng_league_two'
  | 'esp_laliga'
  | 'esp_laliga2'
  | 'ita_serie_a'
  | 'ita_serie_b'
  | 'ger_bundesliga'
  | 'ger_bundesliga2'
  | 'fra_ligue1'
  | 'fra_ligue2'
  | 'por_primeira'
  | 'por_liga2'
  | 'ned_eredivisie'
  | 'ned_eerste'
  | 'bel_pro_league'
  | 'bel_challenger_pro'
  | 'tur_super_lig'
  | 'gre_super_league'
  | 'nor_eliteserien'
  | 'den_superliga'
  | 'sui_super_league'
  | 'swe_allsvenskan'
  | 'sco_premiership'
  | 'ukr_premier'
  | 'cze_chance_liga'
  | 'aut_bundesliga'
  | 'pol_ekstraklasa'
  | 'srb_superliga'
  | 'eu_special_1'
  | 'eu_special_2';

export type UefaContinentalId =
  | 'champions_league'
  | 'europa_league'
  | 'conference_league';

export type WorldLeagueId =
  | 'usa_mls'
  | 'mex_ligamx'
  | 'can_cpl'
  | 'crc_primera'
  | 'jam_premier'
  | 'hon_liga'
  | 'pan_lpf'
  | 'slv_primera'
  | 'gua_liga'
  | 'concacaf_especial'
  | 'sau_pro'
  | 'uae_pro'
  | 'qat_stars'
  | 'irn_pro'
  | 'uzb_super'
  | 'tha_league1'
  | 'irq_stars'
  | 'ind_isl'
  | 'bhr_premier'
  | 'jpn_j1'
  | 'kor_k1'
  | 'chn_csl'
  | 'aus_aleague'
  | 'rus_premier'
  | 'egy_premier'
  | 'mar_botola'
  | 'alg_ligue1'
  | 'rsa_psl'
  | 'tun_ligue1'
  | 'tan_premier'
  | 'cod_linafoot'
  | 'ang_girabola'
  | 'sud_premier'
  | 'sen_ligue1'
  | 'nga_npfl'
  | 'moz_mocambola'
  | 'mli_premiere'
  | 'gha_premier'
  | 'civ_ligue1'
  | 'cmr_elite1'
  | 'nzl_national';

export type WorldContinentalId = 'copa_internacional' | 'concacaf_champions' | 'afc_champions' | 'afc_champions_2' | 'caf_champions' | 'caf_confederation' | 'ofc_champions' | 'leagues_cup';

export type EnglishCupId =
  | 'eng_community_shield'
  | 'eng_fa_cup'
  | 'eng_efl_cup';

export type EuropeanCupId =
  | 'eng_efl_trophy'
  | 'esp_copa_del_rey'
  | 'esp_supercopa'
  | 'ger_dfb_pokal'
  | 'ger_supercup'
  | 'fra_coupe_de_france'
  | 'fra_trophee_champions'
  | 'ita_coppa_italia'
  | 'ita_supercoppa'
  | 'por_taca_portugal'
  | 'por_taca_liga'
  | 'por_supertaca'
  | 'ned_knvb_beker'
  | 'ned_johan_cruyff'
  | 'bel_croky_cup'
  | 'bel_supercup'
  | 'tur_turkiye_kupasi'
  | 'tur_super_kupa'
  | 'gre_kypello_elladas'
  | 'nor_nm_cup'
  | 'den_dbu_pokalen'
  | 'sui_schweizer_cup'
  | 'swe_svenska_cupen'
  | 'sco_scottish_cup'
  | 'ukr_cup'
  | 'ukr_supercup'
  | 'cze_mol_cup'
  | 'cze_supercup'
  | 'aut_ofb_cup'
  | 'aut_supercup'
  | 'pol_puchar_polski'
  | 'pol_supercup'
  | 'srb_kup_srbije'
  | 'srb_supercup'
  | 'eu_sp1_cup'
  | 'eu_sp2_cup';

export type SouthAmericanCupId =
  | 'sa_copa_argentina'
  | 'sa_supercopa_argentina'
  | 'sa_copa_colombia'
  | 'sa_superliga_colombia'
  | 'sa_copa_uruguay'
  | 'sa_supercopa_uruguay'
  | 'sa_copa_ecuador'
  | 'sa_supercopa_ecuador'
  | 'sa_copa_chile'
  | 'sa_supercopa_chile'
  | 'sa_copa_paraguay'
  | 'sa_supercopa_paraguay'
  | 'sa_copa_peru'
  | 'sa_supercopa_peru'
  | 'sa_copa_bolivia'
  | 'sa_supercopa_bolivia'
  | 'sa_copa_venezuela'
  | 'sa_supercopa_venezuela';

export type WorldCupId =
  | 'wl_cup_usa'
  | 'wl_cup_mex'
  | 'wl_cup_can'
  | 'wl_cup_crc'
  | 'wl_cup_jam'
  | 'wl_cup_hon'
  | 'wl_cup_pan'
  | 'wl_cup_slv'
  | 'wl_cup_gua'
  | 'wl_cup_concacaf_esp'
  | 'wl_cup_sau'
  | 'wl_cup_uae'
  | 'wl_cup_qat'
  | 'wl_cup_irn'
  | 'wl_cup_uzb'
  | 'wl_cup_tha'
  | 'wl_cup_irq'
  | 'wl_cup_ind'
  | 'wl_cup_bhr'
  | 'wl_cup_jpn'
  | 'wl_cup_kor'
  | 'wl_cup_chn'
  | 'wl_cup_aus'
  | 'wl_cup_rus'
  | 'wl_cup_egy'
  | 'wl_cup_mar'
  | 'wl_cup_alg'
  | 'wl_cup_rsa'
  | 'wl_cup_tun'
  | 'wl_cup_tan'
  | 'wl_cup_cod'
  | 'wl_cup_ang'
  | 'wl_cup_sud'
  | 'wl_cup_sen'
  | 'wl_cup_nga'
  | 'wl_cup_moz'
  | 'wl_cup_mli'
  | 'wl_cup_gha'
  | 'wl_cup_civ'
  | 'wl_cup_cmr'
  | 'wl_cup_nzl';

export type CompetitionType = 
  | 'serie_a' 
  | 'serie_b' 
  | 'serie_c' 
  | 'serie_d' 
  | 'copa_brasil'
  | 'supercopa_brasil'
  | 'recopa_sulamericana'
  | 'libertadores' 
  | 'sulamericana' 
  | 'estadual'
  | 'copa_nordeste'
  | 'copa_verde'
  | 'intercontinental'
  | 'super_mundial_clubes'
  | 'uefa_supercup'
  | 'amistoso_internacional'
  | EnglishCupId
  | EuropeanCupId
  | SouthAmericanCupId
  | WorldCupId
  | SouthAmericanLeagueId
  | EuropeanLeagueId
  | UefaContinentalId
  | WorldLeagueId
  | WorldContinentalId;

export interface PlayerSuspension {
  competition: CompetitionType;
  matchesRemaining: number;
  reason: 'YELLOW_CARDS' | 'RED_CARD';
  originMatchDate?: string;
  notes?: string;
}

export type PlayerPlayStyleId =
  | 'MATADOR'
  | 'MAESTRO'
  | 'VELOCISTA'
  | 'PAREDAO'
  | 'XERIFE'
  | 'GARCOM'
  | 'MOTORZINHO'
  | 'BOLA_PARADA'
  | 'VERSATIL';

export interface PlayerAttributes {
  pace: number;       // Velocidade & Explosão (35-99)
  shooting: number;   // Finalização & Chute (35-99)
  passing: number;    // Passe & Criação (35-99)
  defending: number;  // Defesa / Reflexos (GOL) (35-99)
  physical: number;   // Físico & Resistência (35-99)
  setPieces: number;  // Bola Parada & Precisão (35-99)
}

export interface Player {
  id: string;
  name: string;
  nickname?: string;
  nationality?: string; // País de origem / seleção (ex: 'Brasil', 'Argentina', 'Uruguai', 'Holanda')
  soccerWikiId?: number;
  position: Position;
  detailedRole: DetailedRole;
  overall: number; // Força 50 - 99
  age: number;
  condition: number; // 0 - 100%
  morale: Morale;
  wage: number; // Salário mensal em R$
  marketValue: number; // Valor de mercado em R$
  contractYears: number;
  preferredFoot: 'Destro' | 'Canhoto' | 'Ambidestro';
  specialSkill: string; // Ex: 'Finalizador Clínico', 'Paredão', 'Maestro'
  playStyle?: PlayerPlayStyleId; // Arquétipo tático oficial em campo
  attributes?: PlayerAttributes; // Atributos técnicos detalhados (velocidade, chute, passe, defesa, físico, bola parada)
  
  // Season Stats & Disciplinary
  matches: number;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
  competitionYellowCards?: Partial<Record<CompetitionType, number>>;
  competitionRedCards?: Partial<Record<CompetitionType, number>>;
  suspensions?: PlayerSuspension[];
  isSuspended: boolean;

  injuryWeeks: number; // 0 = healthy
  injuryDetails?: PlayerInjury;
  isStarter: boolean;
  isSubstitute: boolean;
  pitchSlot?: number; // 0 to 10 slot on pitch
  pitchX?: number; // Custom horizontal position on tactical pitch (0-100%)
  pitchY?: number; // Custom vertical position on tactical pitch (0-100%)
  pitchRoleCode?: string; // Custom tactical position code (e.g., 'PE', 'SA', 'MAC', 'VOL')
  squadNumber: number;
  ratingAverage: number;
  lastMatchRating?: number; // Nota da última partida disputada

  // Training & Player Evolution / Regression
  trainingProgress?: number; // 0 to 100% progress towards next +1 OVR
  regressionProgress?: number; // 0 to 100% negative form/stagnation towards -1 OVR
  seasonStartOverall?: number; // Baseline overall at season start to show +/- evolution
  potential?: number; // Maximum potential rating (50 - 99)
  individualTrainingFocus?: TrainingFocus;
  evolutionsCount?: number; // Net career overall delta (+/-)
  secondaryRoles?: DetailedRole[]; // Posições secundárias dominadas sem penalidade tática
  retrainingTargetRole?: DetailedRole; // Nova posição em treinamento de adaptação
  retrainingProgress?: number; // 0 a 100% de adaptação à nova função

  // Loan & Transfer Market Status
  isLoan?: boolean;
  loanParentClubId?: string; // Original owner club
  loanCurrentClubId?: string; // Club where currently playing on loan
  loanRoundsRemaining?: number; // Rounds remaining on loan (19 = 6 months, 38 = 1 year)
  loanDurationMonths?: 6 | 12; // 6 months (half season) or 12 months (1 full year)
  loanStartDate?: string; // ISO YYYY-MM-DD when the loan started
  loanEndDate?: string; // ISO YYYY-MM-DD when the loan expires
  loanWageContributionPct?: number; // % of wage paid by borrowing club (e.g. 50, 70, 100)
  loanOriginalWage?: number; // Full 100% monthly wage prior to loan split
  loanBuyOptionFee?: number; // Fixed fee to trigger buyout clause
  loanBuyObligation?: boolean; // Obrigação automática de compra ao final do empréstimo
  loanObligationMinMatches?: number; // Mínimo de jogos para disparar a obrigação (0 = incondicional)
  loanMatchesPlayed?: number; // Jogos disputados durante o empréstimo atual
  loanStartOverall?: number; // OVR no início do empréstimo para rastrear evolução
  loanGoals?: number; // Gols marcados durante o empréstimo atual
  loanAssists?: number; // Assistências durante o empréstimo atual
  loanRatingSum?: number; // Soma das notas durante o empréstimo atual
  loanFeePaid?: number; // Upfront compensation fee paid to parent club
  isListedForLoan?: boolean; // Listed as available for loan
  listedForLoanDate?: string; // YYYY-MM-DD when listed for loan
  listedLoanBuyOptionFee?: number; // Suggested/fixed buyout option configured when listing for loan
  isListedForSale?: boolean; // Listed as available for transfer sale
  listedForSaleDate?: string; // YYYY-MM-DD when listed for sale
  listedOfferDueDays?: number; // Target max days (1-3) for guaranteed incoming offer
  askingPrice?: number; // Custom price set by manager when listed for sale

  // Contract Lifecycle, Release Clause, Bosman Pre-Contract & Retirement
  releaseClause?: number; // Multa rescisória em R$
  preContractClubId?: string; // Clube de destino na virada da temporada (Lei Bosman)
  preContractClubName?: string;
  preContractWage?: number;
  preContractYears?: number;
  retiringAtSeasonEnd?: boolean; // Veterano que anunciou aposentadoria ao fim da temporada
  lastRenewalSeason?: number;
  lastRenewalRound?: number;

  // International Duty (Seleção Brasileira / Datas FIFA)
  internationalCaps?: number;
  internationalGoals?: number;
  lastCalledUpSeason?: number;
  lastCalledUpRound?: number;

  // Career Individual Awards & Honors Resume
  careerAwards?: PlayerCareerAwards;
}

export type PlayerHonorBadgeType =
  | 'BALLON_DOR'
  | 'GOLDEN_BOY'
  | 'SEASON_MVP'
  | 'TOP_SCORER'
  | 'TOP_ASSISTER'
  | 'BEST_GK'
  | 'REVELATION'
  | 'BEST_XI'
  | 'PLAYER_OF_MONTH';

export interface PlayerAwardHonor {
  id: string;
  year: number;
  type: PlayerHonorBadgeType;
  title: string;
  competitionName: string;
  clubName: string;
  statSummary?: string;
}

export interface PlayerCareerAwards {
  motmCount: number;
  totwCount: number;
  bestXICount: number;
  topScorerCount: number;
  topAssisterCount: number;
  mvpCount: number;
  bestGkCount: number;
  revelationCount: number;
  ballonDorCount: number;
  goldenBoyCount: number;
  playerOfMonthCount: number;
  honors: PlayerAwardHonor[];
}

export type InjurySeverity = 'Leve' | 'Moderada' | 'Grave' | 'Gravíssima';
export type MedicalStage = 'Fisioterapia' | 'Transição Física' | 'Treino com Bola' | 'Liberado';

export interface PlayerInjury {
  injuryType: string; // Ex: 'Estiramento Grau II no Posterior da Coxa'
  diagnosisDate: string; // YYYY-MM-DD
  severity: InjurySeverity;
  initialDays: number;
  remainingDays: number;
  stage: MedicalStage;
  doctorNotes: string;
  treatmentPlan: string;
  facilityReductionDays?: number;
  lastReportDate?: string;
  intensiveTreated?: boolean;
  intensiveTreatmentDaysSaved?: number;
}

export type TrainingFocus = 
  | 'EQUILIBRADO' 
  | 'FINALIZACAO' 
  | 'DEFESA' 
  | 'PASSE' 
  | 'GOLEIRO' 
  | 'FISICO';

export type StaffRoleType =
  | 'Preparador Físico'
  | 'Médico-Chefe'
  | 'Analista de Desempenho'
  | 'Treinador de Ataque'
  | 'Treinador de Defesa'
  | 'Treinador de Goleiros';

export interface CoachStaff {
  id: string;
  name: string;
  role: StaffRoleType;
  stars: number; // 1 to 5
  wage: number; // Weekly cost in R$
  bonusDescription: string;
}

export type FormationType = '4-4-2' | '4-3-3' | '3-5-2' | '4-2-3-1' | '5-3-2' | '4-1-4-1' | '3-4-3';
export type TacticalMentality = 'Muito Defensivo' | 'Defensivo' | 'Equilibrado' | 'Ofensivo' | 'Pressão Total';
export type MarkingStyle = 'Leve' | 'Normal' | 'Pesada';
export type PassingStyle = 'Curto (Posse)' | 'Misto' | 'Longo (Contra-ataque)';

export type AssistantLineupMode = 'EQUILIBRADO' | 'FORCA_MAXIMA' | 'POUPAR_FADIGA';
export type CornerRoutineType = 'PRIMEIRO_PAU' | 'SEGUNDO_PAU' | 'CURTO_ENSAIADO';
export type FreekickRoutineType = 'DIRETO_BARREIRA' | 'CHUVEIRO_AREA' | 'JOGADA_ENSAIADA';

export interface SetPieceBoxAssignments {
  boxAttackersIds: string[]; // até 4 jogadores que atacam a área nos escanteios/faltas
  edgeOfBoxIds: string[];    // até 2 jogadores na entrada da área para sobra/tabela
  stayBackIds: string[];     // até 2 defensores fixos na proteção contra contra-ataque
}

export interface TacticalSettings {
  formation: FormationType;
  mentality: TacticalMentality;
  marking: MarkingStyle;
  passing: PassingStyle;
  penaltyTakerId?: string;
  penaltyOrderIds?: string[]; // Ordem oficial dos 5 batedores em disputa de pênaltis
  freekickTakerId?: string;
  freekickLongTakerId?: string;
  cornerTakerId?: string;
  cornerLeftTakerId?: string;
  cornerRightTakerId?: string;
  captainId?: string;
  viceCaptainId?: string;
  cornerRoutine?: CornerRoutineType;
  freekickRoutine?: FreekickRoutineType;
  aerialTargetIds?: string[];
  setPieceAssignments?: SetPieceBoxAssignments;
  autoLineupAssistantEnabled?: boolean;
  autoLineupMode?: AssistantLineupMode;
  autoMatchSubsEnabled?: boolean;
  playerInstructions?: Record<string, PlayerTacticalInstruction>;
}

export type PlayerTacticalInstruction =
  | 'PADRAO'
  | 'FICAR_NA_DEFESA'
  | 'SUBIR_AO_ATAQUE'
  | 'MARCACAO_INDIVIDUAL'
  | 'PROTEGER_ZAGA'
  | 'CHEGAR_NA_AREA'
  | 'ARMADOR_LIVRE'
  | 'PRESSAO_ALTA'
  | 'FICAR_NA_AREA'
  | 'PRESSAO_ZAGUEIROS'
  | 'CAIR_PELAS_PONTAS'
  | 'FALSO_9'
  | 'GOLEIRO_LINHA'
  | 'SAIDA_CURTA';

export interface TacticalPreset {
  slotIndex: 0 | 1 | 2;
  name: string;
  formation: FormationType;
  mentality: TacticalMentality;
  marking: MarkingStyle;
  passing: PassingStyle;
  captainId?: string;
  penaltyTakerId?: string;
  freekickTakerId?: string;
  cornerTakerId?: string;
  cornerRoutine?: CornerRoutineType;
  freekickRoutine?: FreekickRoutineType;
  starterIds: string[];
  savedAtLabel?: string;
}

export interface SavedLineupProfile {
  slot: 'A' | 'B';
  name: string;
  formation: FormationType;
  mentality?: TacticalMentality;
  passing?: PassingStyle;
  starterEntries: Array<{
    playerId: string;
    pitchSlot: number;
    pitchX?: number;
    pitchY?: number;
    pitchRoleCode?: string;
  }>;
  benchIds: string[];
  savedAtLabel?: string;
}

export interface SmartAdvancePlayedMatchSummary {
  date: string;
  competitionName: string;
  opponentShortName: string;
  homeScore: number;
  awayScore: number;
  isHome: boolean;
  outcome: 'W' | 'D' | 'L';
  rotatedCount: number;
  subsUsed?: number;
}

export interface SmartAdvanceSummary {
  daysAdvanced: number;
  fromDate: string;
  toDate: string;
  pausedReason?: string | null;
  medicalRecoveries: string[];
  newInjuries: string[];
  squadEvolutions: string[];
  youthUpdates: string[];
  scoutingUpdates: string[];
  retrainingUpdates: string[];
  offersReceived: number;
  jobOffersReceived: number;
  playedMatchesSummary?: SmartAdvancePlayedMatchSummary[];
  trophiesWon?: string[];
  autoRotatedMatchesCount?: number;
}

export interface Stadium {
  name: string;
  capacity: number;
  ticketPrice: number; // Preço do ingresso em R$
  level: number; // 1 to 5
}

export interface MonthlyFinanceEntry {
  month: number; // 1 (Jan) to 12 (Dez)
  monthLabel: string; // 'Jan', 'Fev', 'Mar', ...
  fullMonthName: string; // 'Janeiro', 'Fevereiro', ...
  seasonYear: number;
  openingBalance: number;
  closingBalance: number;
  income: number;
  expenses: number;
  netFlow: number;
  recorded: boolean;
}

export interface ClubFinancialPunishment {
  seasonYearApplied: number;
  transferBanUntilDate?: string; // YYYY-MM-DD (ex: '2027-07-01')
  pointsDeducted: number; // -3 ou -6 pontos na liga nacional
  fineAmount: number; // Multa regulatória STJD / Fair Play Financeiro
  forcedPlayerSaleId?: string;
  forcedPlayerSaleName?: string;
  forcedSaleAmount?: number;
  reputationPenaltyStars?: number;
  managerReputationLost?: number;
  severity: 'MODERADA' | 'GRAVE' | 'COLAPSO_FINANCEIRO';
  summary: string;
}

export interface SeasonFinancialAuditReport {
  seasonYear: number;
  clubId: string;
  clubName: string;
  clubShortName: string;
  startingBalance: number;
  endingBalance: number;
  totalIncomeSeason: number;
  totalExpensesSeason: number;
  operationalResult: number; // totalIncomeSeason - totalExpensesSeason
  spentMoreThanEarned: boolean;
  endedInRed: boolean;
  wasSackedForFinances: boolean;
  punishment?: ClubFinancialPunishment | null;
  warningOnlyMessage?: string;
}

export type FinanceCategory =
  | 'TICKETS'
  | 'SOCIOS'
  | 'SPONSORS'
  | 'TV_BROADCAST'
  | 'MERCHANDISING'
  | 'COMMERCIAL_EVENTS'
  | 'PRIZES'
  | 'TRANSFERS_IN'
  | 'WAGES_SQUAD'
  | 'STAFF_SCOUTS'
  | 'MATCHDAY_OPS'
  | 'FACILITIES_UPKEEP'
  | 'INFRASTRUCTURE'
  | 'TRANSFERS_OUT'
  | 'FINANCE_FEES';

export interface NamingRightsContract {
  id: string;
  brandName: string;
  sector: string;
  arenaDisplayName: string;
  originalStadiumName: string;
  signingBonus: number;
  monthlyFee: number;
  seasonsTotal: number;
  seasonsRemaining: number;
  signedSeasonYear: number;
  signedDate: string;
}

export type TvContractProfile = 'FIXO' | 'STREAMING' | 'PPV_CLASSICOS';

export interface TvBroadcastContract {
  id: string;
  networkName: string;
  profile: TvContractProfile;
  description: string;
  signingBonus: number;
  monthlyMultiplier: number; // e.g. 1.18 = +18% on monthlyBroadcastBase
  winBonusPerMatch: number;
  seasonYear: number;
  signedDate: string;
}

export interface CommercialArenaAssets {
  vipBoxesLevel: number; // 0..3 Camarotes VIP Corporativos
  museumTourLevel: number; // 0..3 Tour & Museu do Clube
  foodPlazaLevel: number; // 0..3 Shopping & Praça Gastronômica
}

export interface MerchandisingState {
  thirdKitLaunchedSeason: number | null;
  thirdKitName?: string;
  commemorativeLaunchedSeason?: number | null;
  boostUntilRound?: number;
  boostMultiplier?: number; // e.g. 1.35 during campaign window
  totalKitsSoldSeason: number;
}

export interface ArenaEventHistoryItem {
  id: string;
  title: string;
  date: string;
  round: number;
  netProfit: number;
}

export interface FriendlyTourHistoryItem {
  id: string;
  title: string;
  region: string;
  date: string;
  round: number;
  revenue: number;
  newSociosGained: number;
}

export interface BoardCapitalRecord {
  usedSeasonYear: number;
  optionId: 'BOARD_REINFORCEMENTS' | 'BOARD_INFRASTRUCTURE' | 'SAF_MINORITY_PARTNER';
  label: string;
  amountReceived: number;
  safMonthlySharePct: number; // 0 for board injection, e.g. 0.06 for SAF partner
  note: string;
  signedDate: string;
}

export interface ClubCommercialState {
  namingRights?: NamingRightsContract | null;
  tvContract?: TvBroadcastContract | null;
  assets: CommercialArenaAssets;
  merchandising: MerchandisingState;
  lastArenaEventRound?: number;
  eventsHostedThisSeason: number;
  eventHistory?: ArenaEventHistoryItem[];
  lastTourRound?: number;
  toursPlayedThisSeason: number;
  tourHistory?: FriendlyTourHistoryItem[];
  claimedSolidarityIds: string[];
  totalSolidaritySeason: number;
  boardInvestment?: BoardCapitalRecord | null;
}

export interface SeasonPrizeLineItem {
  competitionId: string;
  competitionName: string;
  category: 'LEAGUE' | 'CONTINENTAL_CUP' | 'DOMESTIC_CUP' | 'STATE_REGIONAL';
  positionOrStageLabel: string;
  participationAmount: number;
  positionBonusAmount: number;
  totalAmount: number;
}

export interface SeasonPrizeSettlementSummary {
  seasonYear: number;
  seasonLabel: string;
  settledDate: string;
  items: SeasonPrizeLineItem[];
  totalParticipationAwarded: number;
  totalPositionAwarded: number;
  totalSeasonEndAwarded: number;
  inSeasonCupPrizesEarned: number;
  grandTotalSeasonPrizes: number;
  balanceBeforeSettlement: number;
  balanceAfterSettlement: number; // Orçamento garantido para a próxima temporada
}

export interface FinanceLedgerEntry {
  id: string;
  date: string;
  category: FinanceCategory;
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  description: string;
}

export interface ClubBankLoan {
  principalRemaining: number;
  originalPrincipal: number;
  monthlyInstallment: number;
  monthsRemaining: number;
  interestRateMonthly: number;
  takenDate: string;
}

export type FacilityType = 'youth' | 'training' | 'medical' | 'scouting' | 'stadium';

export interface FacilityConstructionProject {
  id: string;
  facilityType: FacilityType;
  facilityName: string;
  fromLevel: number;
  targetLevel: number;
  startedDate: string;
  completionDate: string;
  durationDays: number;
  costPaid: number;
}

export interface Finances {
  balance: number; // Saldo em caixa R$
  weeklySponsor: number;
  weeklyExpenses: number;
  stadiumLevel: number;
  trainingFacilityLevel: number; // Melhora evolução dos atletas
  medicalFacilityLevel: number; // Reduz tempo de lesões
  youthAcademyLevel: number; // Gera melhores promessas
  scoutingFacilityLevel?: number; // Central de Olheiros & Inteligência (1-5)
  activeFacilityProjects?: FacilityConstructionProject[]; // Obras em andamento (até 2 simultâneas)
  seasonTicketHolders: number;
  totalIncomeSeason: number;
  totalExpensesSeason: number;
  seasonStartBalance?: number;
  monthlyHistory?: MonthlyFinanceEntry[];
  previousMonthlyHistory?: MonthlyFinanceEntry[];
  lastPayrollMonthKey?: string; // Ex: '2026-01'
  lastRecordedIncomeTotal?: number;
  lastRecordedExpensesTotal?: number;
  activePunishment?: ClubFinancialPunishment | null;
  popularTicketPrice?: number;
  vipTicketPrice?: number;
  socioMonthlyFee?: number;
  socioTicketDiscountPct?: number;
  lastSocioGrowthDelta?: number;
  lastSocioCampaignRound?: number;
  seasonBreakdown?: Partial<Record<FinanceCategory, number>>;
  ledger?: FinanceLedgerEntry[];
  bankLoan?: ClubBankLoan | null;
  commercialHub?: ClubCommercialState;
  lastSeasonPrizeReport?: SeasonPrizeSettlementSummary | null;
  transferBudgetRatio?: number; // Fração (0.15–0.90) destinada a transferências vs folha salarial
  transferInstallments?: SeasonTransferInstallment[];
}

export interface SeasonTransferInstallment {
  id: string;
  direction: 'PAYABLE' | 'RECEIVABLE';
  playerName: string;
  counterpartyClubName: string;
  totalDealAmount: number;
  annualInstallment: number;
  remainingSeasons: number;
  totalSeasons: number;
  createdDate: string;
}

export type Division = 'A' | 'B' | 'C' | 'D' | 'EST' | 'SA' | 'EU' | 'WL';

export interface ClubColors {
  primary: string;
  secondary: string;
  text: string;
}

export type KitPatternType =
  | 'SOLID'
  | 'VERTICAL_STRIPES'
  | 'HORIZONTAL_HOOPS'
  | 'DIAGONAL_SASH'
  | 'HALF_AND_HALF'
  | 'CHEST_BAND';

export interface ClubKitDesign {
  pattern: KitPatternType;
  primary: string;
  secondary: string;
  accent: string;
  shortsColor: string;
  socksColor?: string;
}

export interface ClubKitConfig {
  home: ClubKitDesign;
  away: ClubKitDesign;
}

export type SponsorSlotType = 'MASTER' | 'KIT_SUPPLIER' | 'SLEEVE' | 'SHORTS_STADIUM';

export type SponsorStrategyProfile =
  | 'Renda Fixa'
  | 'Equilibrado'
  | 'Bônus por Vitória'
  | 'Luvas Imediatas';

export interface SponsorOption {
  id: string;
  slot: SponsorSlotType;
  companyName: string;
  sector: string;
  shortLabel: string;
  accentColor: string;
  profile: SponsorStrategyProfile;
  signingBonus: number; // Valor pago à vista no ato da assinatura
  perRoundAmount: number; // Valor fixo pago por rodada
  winBonus: number; // Bônus pago em caso de vitória
  goalBonus: number; // Bônus por cada gol marcado
  totalRounds: number; // Duração total do contrato em rodadas
  terminationFee: number; // Multa rescisória para quebra antecipada
}

export interface SponsorContract extends SponsorOption {
  roundsRemaining: number;
  signedAtRound: number;
}

export interface Club {
  id: string;
  name: string;
  shortName: string;
  initials: string;
  state: string;
  division: Division;
  reputation: number; // 1 to 5
  reputationProgress?: number; // Fractional delta -1..+1 accumulated across seasons
  colors: ClubColors;
  kitConfig?: ClubKitConfig;
  stadium: Stadium;
  finances: Finances;
  tactics: TacticalSettings;
  tacticalPresets?: TacticalPreset[];
  savedLineups?: SavedLineupProfile[];
  squad: Player[];
  sponsors?: Partial<Record<SponsorSlotType, SponsorContract>>;
  teamTrainingFocus?: TrainingFocus;
  lastTeamTrainingDate?: string; // YYYY-MM-DD da última sessão coletiva no CT (ciclo semanal)
  lastIndividualTrainingDates?: Record<string, string>; // playerId -> YYYY-MM-DD do último treino individual
  coaches?: CoachStaff[];
  isUser: boolean;
  managerName: string;
  logoUrl?: string;
  soccerWikiId?: number;
  country?: string; // 'Brasil', 'Argentina', 'Inglaterra', 'Estados Unidos', 'Arábia Saudita', etc.
  southAmericanLeagueId?: SouthAmericanLeagueId;
  argentinaLeagueTier?: 1 | 2 | 3; // 1 = Primera División, 2 = Primera Nacional, 3 = Primera B Metro / Federal A
  boliviaLeagueTier?: 1 | 2 | 3; // 1 = División Profesional, 2 = Segunda Divisão (Copa Simón Bolívar), 3 = Associações Regionais
  chileLeagueTier?: 1 | 2 | 3; // 1 = Liga de Primera, 2 = Primera B (Liga de Ascenso), 3 = Segunda División Profesional
  colombiaLeagueTier?: 1 | 2; // 1 = Liga BetPlay (Primera A), 2 = Torneo BetPlay (Primera B)
  ecuadorLeagueTier?: 1 | 2 | 3; // 1 = LigaPro Serie A, 2 = LigaPro Serie B, 3 = Segunda Categoría
  paraguayLeagueTier?: 1 | 2 | 3; // 1 = Copa de Primera APF, 2 = División Intermedia APF, 3 = Primera B / Nacional B
  peruLeagueTier?: 1 | 2 | 3; // 1 = Liga 1 FPF, 2 = Liga 2 FPF, 3 = Liga 3 / Copa Perú
  uruguayLeagueTier?: 1 | 2 | 3; // 1 = Liga AUF Uruguaya, 2 = Segunda División Profesional, 3 = Primera Divisional C
  venezuelaLeagueTier?: 1 | 2 | 3; // 1 = Liga FUTVE, 2 = Liga FUTVE 2, 3 = Tercera División
  europeanLeagueId?: EuropeanLeagueId; // Liga europeia específica (ex: 4 divisões da Inglaterra)
  worldLeagueId?: WorldLeagueId; // Liga da América do Norte, Ásia/Rússia ou África
  rivals?: string[]; // IDs dos clubes rivais históricos e diretos
  youthAcademy?: YouthAcademyState; // Base do clube (até 16 Sub-17 + 16 Sub-20 = 32 atletas) & Peneiras
  isCustomClub?: boolean; // Criado pelo usuário no modo "Criar Meu Clube"
  chemistryState?: SquadChemistryState;
  mentorshipPairs?: MentorshipPair[];
  seasonStartSectorRatings?: {
    overall: number;
    defense: number;
    midfield: number;
    attack: number;
  };
}

export type YouthTryoutTier = 'COMUNITARIA' | 'ESTADUAL' | 'NACIONAL';

export type YouthAgeGroupFilter = 'ALL' | 'SUB_15' | 'SUB_17' | 'SUB_20';

export type YouthPotentialTier =
  | 'Joia da Base'
  | 'Grande Promessa'
  | 'Talento Promissor'
  | 'Em Lapidação';

export type YouthTrainingFocus =
  | 'EQUILIBRADO'
  | 'TECNICA'
  | 'FINALIZACAO'
  | 'DEFESA'
  | 'FISICO'
  | 'TATICO';

export type YouthTrainingIntensity = 'LEVE' | 'MODERADO' | 'INTENSO';

export type YouthCategoryDivision = 'U17' | 'U20';

export interface YouthPromotionRecord {
  id: string;
  playerName: string;
  detailedRole: DetailedRole;
  age: number;
  fromCategory: 'Sub-17' | 'Sub-20';
  overallAtPromotion: number;
  potential: number;
  promotedDate: string;
  squadNumber: number;
  originCity: string;
}

export interface YouthAcademyFixture {
  id: string;
  date: string;
  category: YouthCategoryDivision;
  opponentName: string;
  competitionLabel: string;
  isHome: boolean;
  played?: boolean;
  resultLabel?: string;
}

export interface YouthAcademyBoy {
  id: string;
  player: Player;
  originCity: string;
  tryoutSource: string;
  joinedDate: string;
  categoryLabel: 'Sub-15' | 'Sub-17' | 'Sub-20';
  category?: YouthCategoryDivision;
  inEvaluation?: boolean;
  birthDate?: string;
  potentialTier: YouthPotentialTier;
  evaluatorNote: string;
  initialOverall?: number; // Força inicial ao chegar na base
  individualFocus?: YouthTrainingFocus | 'PADRAO'; // Foco individual de treino na base
  academyTrainingSessions?: number; // Sessões especiais concluídas na base
  youthMatches?: number;
  youthMinutes?: number;
  youthRatingAvg?: number;
  youthMorale?: number; // 0..100
  youthCondition?: number; // 0..100
}

export interface YouthTryoutCandidate extends YouthAcademyBoy {
  recruited?: boolean;
  dismissed?: boolean;
}

export type AutoTryoutFrequency = 'OFF' | 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';

export interface YouthAcademyState {
  players: YouthAcademyBoy[];
  lastTryoutCandidates: YouthTryoutCandidate[];
  lastTryoutDate?: string;
  lastTryoutLabel?: string;
  totalTryoutsHeld: number;
  totalPromotedCount: number;
  promotionHistory?: YouthPromotionRecord[];
  upcomingFixtures?: YouthAcademyFixture[];
  lastSimulatedFixtureDate?: string;
  autoTryoutFrequency?: AutoTryoutFrequency;
  autoTryoutTier?: YouthTryoutTier;
  autoTryoutRoleFocus?: DetailedRole | 'ALL';
  autoTryoutAgeGroup?: YouthAgeGroupFilter;
  autoRecruitBestGem?: boolean;
  lastAutoTryoutDate?: string;
  trainingFocus?: YouthTrainingFocus;
  trainingIntensity?: YouthTrainingIntensity;
  lastTrainingSessionDate?: string;
  totalTrainingSessions?: number;
}

export type PreMatchDerbyPosture = 'PADRAO' | 'SANGUE_FRIO' | 'CLIMA_DE_GUERRA';

export type EventType = 
  | 'KICKOFF'
  | 'GOL'
  | 'GOL_CONTRA'
  | 'PENALTI_GOL'
  | 'PENALTI_PERDIDO'
  | 'FALTA'
  | 'FALTA_PERIGOSA'
  | 'IMPEDIMENTO'
  | 'ESCANTEIO'
  | 'LATERAL'
  | 'CARTAO_AMARELO'
  | 'CARTAO_VERMELHO'
  | 'LESAO'
  | 'CHUTE_TRAVE'
  | 'DEFESAÇA'
  | 'SUBSTITUICAO'
  | 'FIM_PRIMEIRO_TEMPO'
  | 'INICIO_SEGUNDO_TEMPO'
  | 'PALESTRA_INTERVALO'
  | 'ORDEM_TATICA'
  | 'GRITO_BEIRA_CAMPO'
  | 'VAR_CHECK'
  | 'FIM_JOGO';

export type InGameTacticOrder =
  | 'EQUILIBRADO'
  | 'PRESSAO_TOTAL'
  | 'RETRANCA'
  | 'CONTRA_ATAQUE'
  | 'CHUVEIRINHO'
  | 'SEGURAR_RESULTADO';

export type TouchlineShoutType =
  | 'ELOGIAR_ENTREGA'
  | 'COBRAR_RACA'
  | 'ARRISCAR_CHUTES'
  | 'ESFRIAR_JOGO'
  | 'PRESSAO_ASFIXIANTE'
  | 'EXPLORAR_PONTAS'
  | 'TUDO_OU_NADA';

export type MatchWeatherType =
  | 'SOL_FORTE'
  | 'NOITE_PERFEITA'
  | 'CHUVA_FORTE'
  | 'NEBLINA'
  | 'ALTITUDE';

export interface MatchWeatherProfile {
  type: MatchWeatherType;
  label: string;
  shortDesc: string;
  tempC: number;
  ballSpeedMultiplier: number;
  fatigueMultiplierHome: number;
  fatigueMultiplierAway: number;
  longShotBonus: number;
  passErrorDelta: number;
  foulRateMultiplier: number;
}

export type VarReviewKind = 'GOL_IMPEDIMENTO' | 'PENALTI_AREA' | 'CARTAO_VERMELHO';

export interface ActiveVarReview {
  id: string;
  kind: VarReviewKind;
  minute: number;
  teamSide: 'home' | 'away';
  teamShortName: string;
  playerName: string;
  stage: 'CHECKING' | 'VERDICT';
  overturned: boolean;
  headline: string;
  verdictText: string;
}

export interface MatchShotRecord {
  id: string;
  minute: number;
  teamSide: 'home' | 'away';
  playerName: string;
  x: number; // 0..100 pitch coordinate
  y: number; // 0..100 pitch coordinate
  outcome: 'GOAL' | 'SAVE' | 'WOODWORK' | 'MISS';
  xg: number;
  isSetPiece?: boolean;
}

export interface SquadChemistryState {
  pairMatches: Record<string, number>; // key: sorted `${idA}::${idB}` -> matches played together
  lastUpdatedDate?: string;
}

export interface MentorshipPair {
  id: string;
  mentorId: string;
  protegeId: string;
  progress: number; // 0..100
  sessionsCompleted: number;
  completedTrait?: string;
  startedAtDate?: string;
}

export type HalftimeTalkTone = 'ELOGIAR' | 'COBRAR_RACA' | 'AJUSTE_TATICO' | 'ORGULHO_CAMISA';

export interface MatchEvent {
  id: string;
  minute: number;
  type: EventType;
  teamId: string;
  playerId?: string;
  playerName: string;
  description: string;
  assistPlayerId?: string;
  assistPlayerName?: string;
  isHomeTeam: boolean;
}

export interface MatchAttackZones {
  left: number;   // %
  center: number; // %
  right: number;  // %
}

export interface MatchPlayerRatingSummary {
  playerId: string;
  playerName: string;
  clubId: string;
  clubShortName: string;
  detailedRole: string;
  squadNumber: number;
  rating: number;
  goals: number;
  assists: number;
  saves: number;
  yellowCards: number;
  redCards: number;
  isCaptain: boolean;
}

export interface MatchStats {
  homeShots: number;
  awayShots: number;
  homeShotsOnTarget: number;
  awayShotsOnTarget: number;
  homePossession: number; // %
  awayPossession: number;
  homeCorners: number;
  awayCorners: number;
  homeFouls: number;
  awayFouls: number;
  homeOffsides?: number;
  awayOffsides?: number;
  homeThrowIns?: number;
  awayThrowIns?: number;
  homeYellowCards: number;
  awayYellowCards: number;
  homeRedCards: number;
  awayRedCards: number;
  homePassAccuracy: number;
  awayPassAccuracy: number;
  homeXG?: number;
  awayXG?: number;
  homeAttackZones?: MatchAttackZones;
  awayAttackZones?: MatchAttackZones;
  matchRatings?: MatchPlayerRatingSummary[];
}

export type PenaltyTargetZone = 
  | 'TOP_LEFT' 
  | 'TOP_RIGHT' 
  | 'BOTTOM_LEFT' 
  | 'BOTTOM_RIGHT' 
  | 'CENTER';

export type PenaltyKickStyle = 'COLOCADA' | 'BOMBA' | 'CAVADINHA';
export type PenaltyKeeperDive = 'LEFT' | 'CENTER' | 'RIGHT';

export interface PenaltyKickRecord {
  id: string;
  roundNumber: number;
  isHomeTeam: boolean;
  teamId: string;
  shooterId: string;
  shooterName: string;
  keeperId: string;
  keeperName: string;
  targetZone: PenaltyTargetZone;
  kickStyle: PenaltyKickStyle;
  keeperDive: PenaltyKeeperDive;
  outcome: 'GOL' | 'DEFESA' | 'TRAVE' | 'FORA';
  scoreHomeAfter: number;
  scoreAwayAfter: number;
}

export interface Fixture {
  id: string;
  round: number;
  competition: CompetitionType;
  homeTeamId: string;
  awayTeamId: string;
  homeScore: number | null;
  awayScore: number | null;
  played: boolean;
  date?: string; // YYYY-MM-DD
  time?: string; // HH:MM
  stadiumName?: string;
  attendance?: number;
  ticketRevenue?: number;
  events?: MatchEvent[];
  stats?: MatchStats;
  cupPhase?: string; // Ex: 'Oitavas de Final', 'Quartas de Final', 'Semifinal', 'Grande Final', 'Fase de Grupos'
  groupName?: string; // Ex: 'Campeonato Potiguar (RN)', 'Grupo A'
  leg?: number; // 1 (Ida), 2 (Volta) ou undefined
  aggregateHomeScore?: number;
  aggregateAwayScore?: number;
  penaltiesHome?: number;
  penaltiesAway?: number;
  aggregateWinnerId?: string;
  penaltyKicks?: PenaltyKickRecord[];
  friendlyCommercialFee?: number;
  friendlyTourId?: string;
  friendlyTourTitle?: string;
  isPreSeasonMatch?: boolean;
  preSeasonRound?: 1 | 2 | 3;
}

export interface Standing {
  teamId: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  form: ('V' | 'E' | 'D')[];
  group?: string; // For Libertadores / Sul-Americana / Estaduais tournament name (Ex: 'Campeonato Paulista (SP)')
  subGroup?: string; // Sub-grupo dentro de um Estadual (Ex: 'Grupo A', 'Grupo B', 'Grupo C')
}

export interface TransferOffer {
  id: string;
  playerId: string;
  playerName?: string;
  playerRole?: DetailedRole;
  playerOverall?: number;
  playerAge?: number;
  fromClubId: string;
  fromClubName?: string;
  toClubId: string;
  toClubName?: string;
  transferFee: number;
  offeredWage: number;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COUNTER';
  date: string;
  offerType?: 'PERMANENT' | 'LOAN';
  loanWageSharePct?: number; // % of wage paid by borrower
  loanDurationRounds?: number; // e.g. 19 or 38 rounds
  loanBuyOptionFee?: number; // buyout option fee
  reason?: string;
  aiRecommendedPrice?: number;
  counterCount?: number;
}

export interface FreeAgentMarketBid {
  id: string;
  playerId: string;
  playerName: string;
  playerRole: DetailedRole;
  playerOverall: number;
  playerAge: number;
  clubId: string;
  clubName: string;
  clubShortName: string;
  offeredWage: number;
  contractYears: number;
  submittedDate: string; // YYYY-MM-DD
  expiresDate: string; // YYYY-MM-DD
}

export interface MedicalReportData {
  playerId: string;
  playerName: string;
  playerRole: DetailedRole;
  squadNumber: number;
  overall: number;
  injuryName: string;
  severity: InjurySeverity;
  initialDays: number;
  remainingDays: number;
  progressPercentage: number;
  stage: MedicalStage;
  status: 'NOVA_LESAO' | 'EVOLUCAO' | 'TRANSICAO' | 'TREINO_LEVE' | 'ALTA_MEDICA';
  treatmentPlan: string;
  doctorAdvice: string;
  medicalFacilityLevel?: number;
  facilityReductionDays?: number;
}

export interface SuspensionReportData {
  playerId: string;
  playerName: string;
  playerRole: DetailedRole;
  squadNumber: number;
  overall: number;
  competition: CompetitionType;
  competitionName: string;
  reason: 'YELLOW_CARDS' | 'RED_CARD';
  matchesSuspended: number;
  yellowCardsInCompetition: number;
  cleared?: boolean;
}

export interface InboxMessage {
  id: string;
  title: string;
  message: string;
  date: string;
  round: number;
  read: boolean;
  type:
    | 'TRANSFER'
    | 'FINANCE'
    | 'INJURY'
    | 'BOARD'
    | 'AWARD'
    | 'SUSPENSION'
    | 'LOAN'
    | 'SCOUTING'
    | 'JOB_OFFER'
    | 'NATIONAL_TEAM'
    | 'PRESS'
    | 'DRESSING_ROOM';
  offerId?: string;
  jobOfferId?: string;
  medicalReport?: MedicalReportData;
  suspensionDetails?: SuspensionReportData;
}

export interface TrophyRecord {
  year: number;
  seasonLabel?: string;
  competition: string;
  championTeamName: string;
  runnerUpTeamName: string;
  userWon: boolean;
}

export type IndividualAwardCategory =
  | 'BEST_PLAYER'
  | 'TOP_SCORER'
  | 'REVELATION'
  | 'BEST_GOALKEEPER';

export interface IndividualAwardRecord {
  id: string;
  year: number;
  competition: string;
  divisionCode: 'A' | 'B' | 'C' | 'D';
  category: IndividualAwardCategory;
  awardTitle: string;
  playerId: string;
  playerName: string;
  playerRole: DetailedRole;
  playerAge: number;
  playerOverall: number;
  clubId: string;
  clubName: string;
  clubColors?: ClubColors;
  userWon: boolean;
  statHighlight: string;
  goals: number;
  assists: number;
  matches: number;
  prizeAmount: number;
  marketValueBoost: number;
}

export type TransferDealCategory =
  | 'PURCHASE'
  | 'SWAP'
  | 'RELEASE_CLAUSE'
  | 'PRE_CONTRACT'
  | 'FREE_AGENT'
  | 'SALE'
  | 'BUY_OPTION'
  | 'LOAN_IN'
  | 'LOAN_OUT';

export interface TransferHistoryRecord {
  id: string;
  playerId: string;
  playerName: string;
  playerRole: DetailedRole;
  playerOverall: number;
  playerAge: number;
  fromClubId?: string;
  fromClubName: string;
  toClubId: string;
  toClubName: string;
  fee: number;
  wage: number;
  date: string; // YYYY-MM-DD
  round: number;
  seasonYear: number;
  category: TransferDealCategory;
  direction: 'IN' | 'OUT' | 'CPU';
  notes?: string;
}

export type PendingTransferDealKind =
  | 'PURCHASE'
  | 'SWAP'
  | 'RELEASE_CLAUSE'
  | 'FREE_AGENT'
  | 'LOAN_IN'
  | 'SCOUT_SIGNING'
  | 'SALE_OUT'
  | 'LOAN_OUT';

export interface PendingTransferDeal {
  id: string;
  dealKind: PendingTransferDealKind;
  player: Player;
  playerId: string;
  playerName: string;
  playerRole: DetailedRole;
  playerOverall: number;
  playerAge: number;
  fromClubId?: string;
  fromClubName: string;
  toClubId: string;
  toClubName: string;
  fee: number;
  offeredWage: number;
  offeredContractYears?: number; // Chosen contract duration (1 to 5 years)
  agreedDate: string; // YYYY-MM-DD
  agreedRound: number;
  arrivalDate: string; // YYYY-MM-DD when registration executes
  arrivalDisplayDate: string; // DD/MM/YYYY for UI display
  arrivalWindowLabel: string; // Ex: '01/07/2026 (Janela de Julho–Agosto)'
  swapOutPlayerId?: string;
  swapOutPlayerName?: string;
  loanDurationRounds?: number;
  loanDurationMonths?: 6 | 12;
  loanEndDate?: string; // Predicted ISO YYYY-MM-DD end date once loan starts at arrivalDate
  loanWageSharePct?: number;
  loanBuyOptionFee?: number;
  loanBuyObligation?: boolean;
  scoutProspectId?: string;
  scoutRegionName?: string;
}

export type ScoutRegionCategory = 'BRASIL' | 'AMERICA_SUL' | 'INTERNACIONAL';

export type ScoutAgeFocus = 'JOIAS_BASE' | 'SUB_23' | 'PRONTOS';

export type ScoutMissionDepth = 'EXPRESSO' | 'OBSERVACAO_CURTA' | 'IMERSAO_PROFUNDA';

export interface ScoutStaffMember {
  id: string;
  name: string;
  nationality: string;
  specialtyRegion: ScoutRegionCategory;
  specialtyLabel: string;
  stars: number; // 1 to 5
  weeklySalary: number;
  activeMissionId?: string;
}

export type ScoutRecommendationTier =
  | 'Joia Rara'
  | 'Alto Potencial'
  | 'Bom Custo-Benefício'
  | 'Observação';

export interface ScoutedProspect {
  id: string;
  missionId: string;
  discoveredDate: string;
  regionId: string;
  regionName: string;
  country: string;
  originClubName: string;
  scoutId: string;
  scoutName: string;
  scoutStars: number;
  player: Player;
  potentialMin: number;
  potentialMax: number;
  estimatedValueMin: number;
  estimatedValueMax: number;
  estimatedMarketValue: number;
  askingFee: number;
  recommendationTier: ScoutRecommendationTier;
  scoutReportSummary: string;
  isShortlisted?: boolean;
  isSigned?: boolean;
  isDismissed?: boolean;
}

export interface ScoutingMission {
  id: string;
  scoutId: string;
  scoutName: string;
  scoutStars: number;
  regionId: string;
  regionName: string;
  country: string;
  roleFocus: DetailedRole | 'ALL';
  ageFocus: ScoutAgeFocus;
  depth: ScoutMissionDepth;
  cost: number;
  startDate: string;
  totalDays: number;
  daysRemaining: number;
  status: 'ACTIVE' | 'COMPLETED';
  completedDate?: string;
  prospectsFoundCount?: number;
}

export interface ScoutingNetworkState {
  scouts: ScoutStaffMember[];
  missions: ScoutingMission[];
  prospects: ScoutedProspect[];
}

export type BoardGoalCategory =
  | 'LEAGUE'
  | 'NATIONAL_CUP'
  | 'CONTINENTAL'
  | 'STATE_CUP'
  | 'FINANCE';

export type BoardGoalStatus =
  | 'ON_TRACK'
  | 'AT_RISK'
  | 'ACHIEVED'
  | 'FAILED';

export interface BoardSeasonGoal {
  id: string;
  category: BoardGoalCategory;
  competitionLabel: string;
  title: string;
  description: string;
  targetPositionMax?: number;
  targetCupPhase?: string;
  rewardBonus: number;
  priority: 'Principal' | 'Secundária';
  status: BoardGoalStatus;
  currentProgressText: string;
  bonusClaimed?: boolean;
}

export interface ManagerJobOffer {
  id: string;
  clubId: string;
  clubName: string;
  clubShortName: string;
  clubDivision: Division;
  clubReputation: number;
  clubSquadAvgOvr: number;
  clubColors: ClubColors;
  transferBudgetPreview: number;
  offeredMonthlySalary: number;
  contractYears: number;
  reason: string;
  createdDate: string;
  expiresRound: number;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED';
}

export interface ManagerCareerStint {
  id: string;
  clubId: string;
  clubName: string;
  clubColors?: ClubColors;
  divisionAtStart: Division;
  startYear: number;
  startDate: string;
  endDate?: string;
  matches: number;
  wins: number;
  draws: number;
  losses: number;
  trophiesWon: number;
  statusLabel:
    | 'Cargo Atual'
    | 'Aceitou Proposta'
    | 'Demitido pela Diretoria'
    | 'Pediu Demissão'
    | 'Substituído pela Diretoria';
}

export interface ManagerDismissalSummary {
  id: string;
  entityType: 'CLUB' | 'NATIONAL_TEAM';
  entityId: string;
  entityName: string;
  reason: string;
  confidenceAtDismissal: number;
  matches: number;
  wins: number;
  draws: number;
  losses: number;
  severanceReceived: number;
  date: string;
  acknowledged?: boolean;
}

export interface ManagerCareerState {
  boardConfidence: number; // 0 to 100
  fanConfidence: number; // 0 to 100
  managerReputation: number; // 1 to 100
  monthlySalary: number;
  warningsIssued: number;
  lastBudgetRequestRound?: number;
  seasonGoals: BoardSeasonGoal[];
  jobOffers: ManagerJobOffer[];
  careerStints: ManagerCareerStint[];
  lastEvaluationNote: string;
  lastDismissal?: ManagerDismissalSummary | null;
}

export type SelecaoTacticStyle =
  | 'EQUILIBRADO'
  | 'JOGO_BONITO_OFENSIVO'
  | 'PRESSAO_ALTA'
  | 'SOLIDEZ_TRANSICAO';

export type FifaWindowStatus = 'PENDING' | 'READY_FOR_USER' | 'PLAYED';

export type ConfederationCode = 'CONMEBOL' | 'UEFA' | 'CONCACAF' | 'CAF' | 'AFC' | 'OFC';

export type ContinentalCompId =
  | 'copa_america'
  | 'eurocopa'
  | 'copa_africana'
  | 'copa_asia'
  | 'copa_oceania'
  | 'copa_ouro'
  | 'nations_league';

export type NationalCompetitionCode =
  | 'wc_qualifiers'
  | 'continental_qualifiers'
  | 'world_cup'
  | 'copa_america'
  | 'eurocopa'
  | 'copa_africana'
  | 'copa_asia'
  | 'copa_oceania'
  | 'copa_ouro'
  | 'nations_league'
  | 'finalissima'
  | 'friendly';

export interface NationalTeamProfile {
  id: string;
  name: string;
  code: string;
  confederation: ConfederationCode;
  federationCode: string;
  strength: number;
  fifaPoints: number;
  primaryColor: string;
  secondaryColor: string;
  textColor: string;
  homeStadium: string;
  minReputationToCoach: number;
  worldCupTitles: number;
  continentalTitles: number;
  countryMatch?: string;
}

export interface NationalVirtualPlayer {
  id: string;
  name: string;
  teamId: string;
  position: Position;
  detailedRole: DetailedRole;
  overall: number;
  age: number;
  clubShortName: string;
  caps: number;
  goals: number;
}

export interface NationalStandingRow {
  teamId: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  form: ('V' | 'E' | 'D')[];
  group?: string;
}

export interface InternationalMatchFixture {
  id: string;
  competition: NationalCompetitionCode;
  competitionName: string;
  seasonYear: number;
  triggerRound: number;
  date?: string; // YYYY-MM-DD real calendar date
  time?: string; // HH:MM kickoff time
  dateLabel: string;
  phase: string;
  qualifiersRound?: number;
  group?: string;
  knockoutSlot?: number;
  homeTeamId: string;
  awayTeamId: string;
  stadiumName: string;
  played: boolean;
  status: FifaWindowStatus;
  homeScore: number | null;
  awayScore: number | null;
  penaltiesHome?: number;
  penaltiesAway?: number;
  winnerTeamId?: string;
  highlights?: string[];
  scorersSummary?: string;
}

export interface NationalTournamentEdition {
  id: string;
  compId: 'world_cup' | ContinentalCompId;
  title: string;
  hostName: string;
  year: number;
  status: 'UPCOMING' | 'IN_PROGRESS' | 'COMPLETED';
  groups: string[];
  standings: NationalStandingRow[];
  fixtures: InternationalMatchFixture[];
  championTeamId?: string;
  runnerUpTeamId?: string;
  thirdPlaceTeamId?: string;
}

export interface WorldCupQualifiersCycle {
  targetWorldCupYear: number;
  currentMatchday: number;
  totalMatchdays: number;
  conmebolStandings: NationalStandingRow[];
  conmebolFixtures: InternationalMatchFixture[];
  otherConfedStandings: Record<'UEFA' | 'CONCACAF' | 'CAF' | 'AFC' | 'OFC', NationalStandingRow[]>;
  otherConfedFixtures: InternationalMatchFixture[];
}

export type ContinentalQualifierTrackId = 'UEFA' | 'CAF' | 'AFC' | 'CONCACAF' | 'OFC';

export interface ContinentalQualifiersTrack {
  id: ContinentalQualifierTrackId;
  title: string;
  targetCompId: ContinentalCompId;
  targetCompName: string;
  totalRounds: number;
  qualifyPerGroup: number;
  standings: NationalStandingRow[];
  fixtures: InternationalMatchFixture[];
  qualifiedTeamIds: string[];
}

export interface ContinentalQualifiersCycle {
  targetContinentalYear: number;
  currentRound: number;
  totalRounds: number;
  tracks: Record<ContinentalQualifierTrackId, ContinentalQualifiersTrack>;
  conmebolNote: string;
}

export interface PastWorldCupRecord {
  year: number;
  host: string;
  championTeamId: string;
  runnerUpTeamId: string;
  scoreLabel: string;
}

export interface FifaWindowFixture {
  id: string;
  seasonYear: number;
  triggerRound: number;
  date?: string;
  time?: string;
  windowLabel: string; // Ex: 'Data FIFA de Março'
  competitionLabel: string; // Ex: 'Eliminatórias Sul-Americanas'
  opponentName: string;
  opponentCode: string;
  opponentStrength: number; // 76 to 90
  opponentPrimaryColor: string;
  opponentTextColor: string;
  stadiumName: string;
  isHome: boolean;
  status: FifaWindowStatus;
  brazilScore?: number;
  opponentScore?: number;
  highlights?: string[];
  scorersSummary?: string;
}

export interface FifaCallUpPlayerLog {
  playerId: string;
  playerName: string;
  playerRole: DetailedRole;
  clubId: string;
  clubShortName: string;
  overall: number;
  goalsInWindow: number;
  marketValueBoost: number;
}

export interface FifaRankingEntryMeta {
  previousPoints?: number;
  previousRank?: number;
  lastDelta?: number;
  lastMatchDate?: string;
  lastMatchSummary?: string;
}

export interface FifaWindowReport {
  id: string;
  windowId: string;
  seasonYear: number;
  round: number;
  windowLabel: string;
  competitionLabel: string;
  matchSummary: string;
  brazilScore: number;
  opponentScore: number;
  opponentName: string;
  coachedByUser: boolean;
  userClubPlayersCalled: FifaCallUpPlayerLog[];
  totalUserClubCompensation: number;
  totalUserMarketValueGain: number;
  highlights: string[];
  rankingDelta?: number;
  rankingOldRank?: number;
  rankingNewRank?: number;
}

export interface NationalTeamJobOffer {
  id: string;
  teamId: string;
  teamName: string;
  teamCode: string;
  federationCode: string;
  confederation: ConfederationCode;
  strength: number;
  primaryColor: string;
  textColor: string;
  reason: string;
  createdDate: string;
  expiresDate: string;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED';
  evaluatedManagerLevel?: number;
  requiredManagerLevel?: number;
  notifiedToUser?: boolean;
}

export interface NationalCallUpNoticeFixture {
  id: string;
  date: string;
  opponentName: string;
  opponentCode: string;
  isHome: boolean;
  competitionName: string;
  phase: string;
}

export interface NationalCallUpNotice {
  id: string;
  teamId: string;
  teamName: string;
  teamCode: string;
  federationCode: string;
  primaryColor: string;
  textColor: string;
  kind: 'FIFA_WINDOW' | 'CUP';
  title: string;
  competitionName: string;
  firstMatchDate: string;
  daysUntilFirstMatch: number;
  fixtures: NationalCallUpNoticeFixture[];
  createdDate: string;
  confirmed: boolean;
  dismissedModal?: boolean;
}

export interface NationalTeamCoachRecord {
  coachName: string;
  nationality: string;
  prestige: number;
  security: number; // 0 to 100 federation confidence
  matches: number;
  wins: number;
  draws: number;
  losses: number;
}

export interface NationalTeamCareerStint {
  id: string;
  teamId: string;
  teamName: string;
  teamCode: string;
  confederation: ConfederationCode;
  startYear: number;
  startDate: string;
  endDate?: string;
  matches: number;
  wins: number;
  draws: number;
  losses: number;
  trophiesWon: number;
  statusLabel:
    | 'Cargo Atual'
    | 'Aceitou Outra Seleção'
    | 'Demitido pela Federação'
    | 'Deixou o Cargo';
}

export interface NationalTeamState {
  systemVersion?: number;
  isUserCoach: boolean;
  userTeamId?: string | null;
  pendingInviteTeamId?: string | null;
  hasPendingCbfInvite: boolean;
  inviteDeclinedSeason?: number;
  appointedDate?: string;
  cbfConfidence: number; // 0 to 100
  warningsIssued?: number;
  coachMatches: number;
  coachWins: number;
  coachDraws: number;
  coachLosses: number;
  trophiesWonWithSelecao: number;
  tacticStyle: SelecaoTacticStyle;
  formation?: FormationType;
  captainPlayerId?: string;
  calledUpPlayerIds: string[]; // 26 players
  starterPlayerIds: string[]; // 11 starters (ordered by tactical slot 0..10)
  customPositions?: Record<string, { x: number; y: number; code: string; label?: string }>;
  windows: FifaWindowFixture[];
  callUpHistory: FifaWindowReport[];
  pendingNationalOffers?: NationalTeamJobOffer[];
  teamCoaches?: Record<string, NationalTeamCoachRecord>;
  nationalStints?: NationalTeamCareerStint[];
  lastDismissal?: ManagerDismissalSummary | null;
  fifaRankingPoints?: Record<string, number>;
  fifaRankingMeta?: Record<string, FifaRankingEntryMeta>;
  virtualPlayers?: NationalVirtualPlayer[];
  qualifiers?: WorldCupQualifiersCycle;
  completedQualifiersArchive?: WorldCupQualifiersCycle;
  continentalQualifiers?: ContinentalQualifiersCycle;
  completedContinentalQualifiersArchive?: ContinentalQualifiersCycle;
  worldCup?: NationalTournamentEdition;
  pastWorldCups?: PastWorldCupRecord[];
  continentals?: Record<ContinentalCompId, NationalTournamentEdition>;
  drawnNationalTournaments?: string[];
  seasonSchedule?: InternationalMatchFixture[];
  lastOfferEvaluationDate?: string;
  activeCallUpNotice?: NationalCallUpNotice | null;
  completedCallUpNoticeIds?: string[];
}

export interface RealCoachProfile {
  id: string;
  name: string;
  nationality: string;
  age: number;
  prestige: number; // 55 to 96
  preferredFormation: FormationType;
  mentality: TacticalMentality;
  passing: PassingStyle;
  styleLabel: string;
  monthlySalaryDemand: number;
  signingFee: number;
  soccerWikiId?: number;
  roleLabel?: string;
  freeSince?: string;
  ppm?: number;
  lastTeam?: string;
  trophies?: number;
}

export interface CoachMovementRecord {
  id: string;
  entityType?: 'CLUB' | 'NATIONAL_TEAM';
  date: string;
  round: number;
  seasonYear: number;
  clubId: string;
  clubName: string;
  clubDivision: Division | 'SELECAO';
  confederation?: ConfederationCode;
  sackedCoachName?: string;
  hiredCoachName?: string;
  severancePaid?: number;
  reason: string;
  eventType:
    | 'SACKED_AND_HIRED'
    | 'USER_HIRED_COACH'
    | 'USER_RESIGNED'
    | 'USER_APPOINTED'
    | 'USER_SACKED';
}

export interface CoachingCarouselState {
  clubCoachSecurity: Record<string, number>; // clubId -> 0..100 stability
  freeAgentCoaches: RealCoachProfile[];
  movementHistory: CoachMovementRecord[];
}

export type PlayerDemandCategory =
  | 'PLAYING_TIME'
  | 'WAGE_VALORIZATION'
  | 'CAPTAINCY_RESPECT';

export interface PlayerLockerDemand {
  id: string;
  playerId: string;
  playerName: string;
  playerRole: DetailedRole;
  playerOverall: number;
  category: PlayerDemandCategory;
  createdRound: number;
  createdDate: string;
  complaintText: string;
  status: 'PENDING' | 'RESOLVED_POSITIVE' | 'RESOLVED_TENSE';
  promisedStarterUntilRound?: number;
  resolutionSummary?: string;
}

export interface PressQuestionOption {
  id: string;
  toneLabel: string;
  responseText: string;
  boardDelta: number;
  fanDelta: number;
  moraleShift: -1 | 0 | 1;
  reputationDelta: number;
  headlineResult: string;
}

export interface PressConferenceQuestion {
  id: string;
  outletName: string;
  journalistName: string;
  questionText: string;
  options: PressQuestionOption[];
  chosenOptionId?: string;
}

export interface PressConferenceSession {
  id: string;
  round: number;
  date: string;
  contextTitle: string;
  contextSubtitle: string;
  completed: boolean;
  questions: PressConferenceQuestion[];
  summaryHeadline?: string;
}

export type LockerRoomPromiseType =
  | 'STARTER_MINUTES'
  | 'RENEWAL'
  | 'WIN_TITLE'
  | 'PROMOTION';

export interface LockerRoomPromise {
  id: string;
  playerId: string;
  playerName: string;
  playerRole: DetailedRole;
  promiseType: LockerRoomPromiseType;
  createdRound: number;
  deadlineRound: number;
  status: 'ACTIVE' | 'FULFILLED' | 'BROKEN';
  summaryText: string;
}

export interface LockerRoomState {
  harmonyScore: number; // 0 to 100
  activeDemands: PlayerLockerDemand[];
  resolvedDemandsHistory: PlayerLockerDemand[];
  activePressConference?: PressConferenceSession | null;
  pressHistory: PressConferenceSession[];
  lastTalkRoundByPlayer: Record<string, number>;
  activePromises?: LockerRoomPromise[];
}

export type SeasonContinentScope = 'SA_BR' | 'EU';

export type SeasonCompetitionRegion =
  | 'BRASIL'
  | 'SUL_AMERICANA'
  | 'EUROPA'
  | 'NORTE_ASIA_AFRICA'
  | 'MUNDIAL';

export type SeasonCompetitionTier =
  | 'MUNDIAL'
  | 'CONTINENTAL'
  | 'NACIONAL'
  | 'COPA'
  | 'ESTADUAL';

export interface SeasonPlayerStatSnapshot {
  playerId: string;
  playerName: string;
  position: Position;
  detailedRole: DetailedRole;
  age: number;
  overall: number;
  clubId: string;
  clubName: string;
  clubShortName: string;
  clubColors: { primary: string; secondary: string; text: string };
  goals: number;
  assists: number;
  matches: number;
  seasonRating: number;
  titlesWonInSeason?: number;
}

export interface CompetitionSeasonPlayerStatSnapshot {
  playerId: string;
  playerName: string;
  detailedRole: DetailedRole;
  position: Position;
  overall: number;
  clubId: string;
  clubName: string;
  clubShortName: string;
  clubColors?: { primary: string; secondary: string; text: string };
  matchesPlayed: number;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
  avgRating: number;
  motmCount: number;
  cleanSheets: number;
  saves: number;
  hatTricks?: number;
  braces?: number;
  knockoutGoals?: number;
  bestScoringStreak?: number;
}

export interface CompetitionSeasonClubStatSnapshot {
  clubId: string;
  clubName: string;
  clubShortName: string;
  clubColors?: { primary: string; secondary: string; text: string };
  played: number;
  wins: number;
  draws: number;
  losses: number;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  cleanSheets: number;
  homePlayed: number;
  homeWins: number;
  homeDraws: number;
  homeLosses: number;
  homePoints: number;
  awayPlayed: number;
  awayWins: number;
  awayDraws: number;
  awayLosses: number;
  awayPoints: number;
  longestWinStreak: number;
  longestUnbeatenStreak: number;
}

export interface CompetitionSeasonBiggestWinSnapshot {
  winnerClubId: string;
  winnerClubName: string;
  winnerShortName: string;
  winnerColors?: { primary: string; secondary: string; text: string };
  loserClubId: string;
  loserClubName: string;
  loserShortName: string;
  winnerScore: number;
  loserScore: number;
  margin: number;
  isHomeWin: boolean;
  round: number;
  phaseLabel?: string;
}

export interface CompetitionSeasonRecordsSnapshot {
  biggestWin?: CompetitionSeasonBiggestWinSnapshot;
  bestPointsCampaign?: {
    clubId: string;
    clubName: string;
    clubShortName: string;
    clubColors?: { primary: string; secondary: string; text: string };
    points: number;
    played: number;
    wins: number;
    draws: number;
    losses: number;
    goalsFor: number;
    goalsAgainst: number;
  };
  bestAttack?: {
    clubId: string;
    clubName: string;
    clubShortName: string;
    clubColors?: { primary: string; secondary: string; text: string };
    goalsFor: number;
    played: number;
  };
  bestDefense?: {
    clubId: string;
    clubName: string;
    clubShortName: string;
    clubColors?: { primary: string; secondary: string; text: string };
    goalsAgainst: number;
    played: number;
    cleanSheets: number;
  };
  longestWinStreak?: {
    clubId: string;
    clubName: string;
    clubShortName: string;
    clubColors?: { primary: string; secondary: string; text: string };
    streak: number;
  };
  longestUnbeatenStreak?: {
    clubId: string;
    clubName: string;
    clubShortName: string;
    clubColors?: { primary: string; secondary: string; text: string };
    streak: number;
  };
}

export interface CompetitionSeasonSummarySnapshot {
  playedMatches: number;
  totalMatches: number;
  totalGoals: number;
  avgGoalsPerMatch: number;
  totalAssists: number;
  totalYellowCards: number;
  totalRedCards: number;
}

export interface SeasonCompetitionStandingRow {
  rank: number;
  clubId: string;
  clubName: string;
  clubShortName: string;
  clubColors?: { primary: string; secondary: string; text: string };
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  group?: string;
}

export interface SeasonCompetitionFinalGoalScorer {
  minute: number;
  playerId?: string;
  playerName: string;
  teamId: string;
  isHomeTeam: boolean;
  isPenalty?: boolean;
  isOwnGoal?: boolean;
}

export interface SeasonCompetitionFinalLeg {
  fixtureId: string;
  label: string;
  date?: string;
  stadiumName?: string;
  homeClubId: string;
  homeClubName: string;
  homeClubShortName: string;
  homeColors?: { primary: string; secondary: string; text: string };
  awayClubId: string;
  awayClubName: string;
  awayClubShortName: string;
  awayColors?: { primary: string; secondary: string; text: string };
  homeScore: number;
  awayScore: number;
  penaltiesHome?: number;
  penaltiesAway?: number;
  scorers: SeasonCompetitionFinalGoalScorer[];
}

export interface SeasonCompetitionSemiFinalSummary {
  label: string;
  homeClubId: string;
  homeClubName: string;
  homeClubShortName: string;
  awayClubId: string;
  awayClubName: string;
  awayClubShortName: string;
  scoreLabel: string;
  winnerClubId?: string;
}

export interface SeasonCompetitionFinalDetails {
  isTwoLegged: boolean;
  legs: SeasonCompetitionFinalLeg[];
  aggregateText?: string;
  semifinals?: SeasonCompetitionSemiFinalSummary[];
}

export interface SeasonCompetitionArchive {
  competitionId: string;
  competitionName: string;
  shortName: string;
  region: SeasonCompetitionRegion;
  tier: SeasonCompetitionTier;
  format?: 'LEAGUE' | 'KNOCKOUT';
  countryKey?: string;
  countryLabel?: string;
  countryFlag?: string;
  isDecided: boolean;
  championClubId?: string;
  championClubName: string;
  championClubShortName?: string;
  championColors?: { primary: string; secondary: string; text: string };
  runnerUpClubId?: string;
  runnerUpClubName: string;
  userWon: boolean;
  campaignSummary?: string;
  finalStandings?: SeasonCompetitionStandingRow[];
  finalDetails?: SeasonCompetitionFinalDetails;
  teamOfTheYear?: SeasonTeamOfTheYearSlot[];
  summary?: CompetitionSeasonSummarySnapshot;
  playerStats?: CompetitionSeasonPlayerStatSnapshot[];
  clubStats?: CompetitionSeasonClubStatSnapshot[];
  records?: CompetitionSeasonRecordsSnapshot;
  topScorer?: {
    playerId: string;
    playerName: string;
    detailedRole: DetailedRole;
    clubId: string;
    clubName: string;
    clubShortName: string;
    goals: number;
    assists: number;
    matches: number;
  };
  topAssister?: {
    playerId: string;
    playerName: string;
    detailedRole: DetailedRole;
    clubId: string;
    clubName: string;
    clubShortName: string;
    assists: number;
    goals: number;
    matches: number;
  };
  bestPlayer?: {
    playerId: string;
    playerName: string;
    detailedRole: DetailedRole;
    overall: number;
    clubId: string;
    clubName: string;
    clubShortName: string;
    statHighlight: string;
  };
  bestGoalkeeper?: {
    playerId: string;
    playerName: string;
    clubId: string;
    clubName: string;
    clubShortName: string;
    cleanSheets: number;
    saves: number;
    matches: number;
    avgRating: number;
  };
}

export interface SeasonTeamOfTheYearSlot {
  slotId: string;
  slotLabel: string;
  pitchX: number;
  pitchY: number;
  playerId: string;
  playerName: string;
  position: Position;
  detailedRole: DetailedRole;
  age: number;
  overall: number;
  clubId: string;
  clubName: string;
  clubShortName: string;
  clubColors: { primary: string; secondary: string; text: string };
  goals: number;
  assists: number;
  matches: number;
  seasonRating: number;
  isPlayerOfTheYear: boolean;
  isTopScorer?: boolean;
}

export type SeasonMajorHonorCategory =
  | 'BOLA_DE_OURO_MUNDIAL'
  | 'CRAQUE_DO_ANO'
  | 'ARTILHEIRO_GERAL'
  | 'GARCOM_DO_ANO'
  | 'MELHOR_GOLEIRO'
  | 'REVELACAO_SUB21'
  | 'TREINADOR_DO_ANO';

export interface WorldBallonDorCandidate {
  rank: number; // 1 = Bola de Ouro, 2 = Bola de Prata, 3 = Bola de Bronze, 4..10 = Top 10
  playerId: string;
  playerName: string;
  nationality: string;
  detailedRole: DetailedRole;
  age: number;
  overall: number;
  clubId: string;
  clubName: string;
  clubShortName: string;
  clubColors: { primary: string; secondary: string; text: string };
  leagueLabel: string;
  goals: number;
  assists: number;
  matches: number;
  ratingAverage: number;
  ballonDorPoints: number;
  userWon: boolean;
}

export interface WorldBallonDorAward {
  year: number;
  awardedAtDate: string;
  winner: WorldBallonDorCandidate;
  silver: WorldBallonDorCandidate;
  bronze: WorldBallonDorCandidate;
  goldenBoyU21?: WorldBallonDorCandidate;
  top10: WorldBallonDorCandidate[];
}

export interface SeasonBestXIArchiveSlot {
  slotLabel: string;
  playerId: string;
  playerName: string;
  clubId: string;
  clubShortName: string;
  clubColors?: ClubColors;
  avgRating: number;
  goals: number;
  assists: number;
  motmCount: number;
  isPlayerOfTheSeason: boolean;
}

export interface SeasonBestXIArchiveEntry {
  id: string;
  year: number;
  competitionId: string;
  competitionName: string;
  recordedAtDate: string;
  playerOfTheSeason?: {
    playerId: string;
    playerName: string;
    clubId: string;
    clubShortName: string;
    avgRating: number;
    goals: number;
    assists: number;
    motmCount: number;
    userWon: boolean;
  };
  topScorer?: {
    playerId: string;
    playerName: string;
    clubId: string;
    clubShortName: string;
    goals: number;
    matches: number;
    userWon: boolean;
  };
  topAssister?: {
    playerId: string;
    playerName: string;
    clubId: string;
    clubShortName: string;
    assists: number;
    matches: number;
    userWon: boolean;
  };
  bestGoalkeeper?: {
    playerId: string;
    playerName: string;
    clubId: string;
    clubShortName: string;
    cleanSheets: number;
    saves: number;
    avgRating: number;
    userWon: boolean;
  };
  revelationU21?: {
    playerId: string;
    playerName: string;
    clubId: string;
    clubShortName: string;
    age: number;
    goals: number;
    assists: number;
    avgRating: number;
    userWon: boolean;
  };
  bestManager?: {
    managerName: string;
    clubId: string;
    clubShortName: string;
    winRatePct: number;
    points: number;
    overperformanceDelta: number;
    userWon: boolean;
  };
  bestTeam?: {
    clubId: string;
    clubName: string;
    clubShortName: string;
    points: number;
    played: number;
    won: number;
    drawn: number;
    lost: number;
    goalsFor: number;
    goalsAgainst: number;
    userWon: boolean;
  };
  bestXI: SeasonBestXIArchiveSlot[];
  userClubAwardBonusPaid: number;
}

export interface ManagerAwardBallotEntry {
  playerId: string;
  playerName: string;
  clubId: string;
  clubShortName: string;
  points: 5 | 3 | 1;
}

export interface ManagerSeasonAwardVote {
  year: number;
  votedAtDate: string;
  leagueMvpBallot: ManagerAwardBallotEntry[];
  ballonDorBallot: ManagerAwardBallotEntry[];
}

export type FanPostCategory =
  | 'MATCH_REACTION'
  | 'TRANSFER'
  | 'AWARD'
  | 'DILEMMA'
  | 'PRESEASON'
  | 'IDOL';

export interface FanSocialPost {
  id: string;
  authorName: string;
  authorHandle: string;
  authorRole: 'TORCEDOR' | 'JORNALISTA' | 'TATICISTA' | 'PERFIL_OFICIAL';
  sentiment: 'POSITIVE' | 'NEUTRAL' | 'CRITICAL';
  category: FanPostCategory;
  content: string;
  date: string;
  round: number;
  likes: number;
  reposts: number;
  userLiked?: boolean;
  userReplied?: boolean;
  replyText?: string;
}

export interface FanPulseState {
  hypeScore: number; // 0-100
  posts: FanSocialPost[];
  lastReplyRound?: number;
}

export interface DynamicDilemmaChoice {
  id: string;
  label: string;
  description: string;
  impactSummary: string;
  financeDelta?: number;
  fanHypeDelta?: number;
  boardConfidenceDelta?: number;
  teamMoraleBoost?: 'UP' | 'DOWN' | 'NONE';
  staminaDelta?: number;
  targetPlayerId?: string;
  targetPlayerWageBoostPct?: number;
  targetPlayerMorale?: Morale;
  targetPlayerOvrDelta?: number;
}

export interface DynamicDilemmaEvent {
  id: string;
  year: number;
  round: number;
  date: string;
  category: 'VESTIARIO' | 'FINANCAS' | 'TORCIDA' | 'BASE' | 'IMPRENSA';
  title: string;
  description: string;
  relatedPlayerId?: string;
  relatedPlayerName?: string;
  choices: DynamicDilemmaChoice[];
}

export interface ResolvedDilemmaRecord {
  id: string;
  year: number;
  round: number;
  date: string;
  title: string;
  chosenLabel: string;
  outcomeSummary: string;
}

export interface DilemmasState {
  activeDilemma: DynamicDilemmaEvent | null;
  history: ResolvedDilemmaRecord[];
  lastTriggeredRound?: number;
}

export type PreSeasonCupId =
  | 'copa_verao_br'
  | 'desafio_sulamericano'
  | 'florida_cup_usa'
  | 'supercopa_europa'
  | 'copa_atlantica_eu'
  | 'amistosos_sa_nacional'
  | 'amistosos_sa_continental';

export type PreSeasonMode = 'TOURNAMENT_3' | 'FRIENDLIES_2' | 'FRIENDLIES_1';
export type PreSeasonRegion = 'EU' | 'BR' | 'SA_OTHER' | 'OTHER';

export interface PreSeasonDecisionState {
  seasonYear: number;
  hemisphere: 'EU' | 'SA';
  status: 'ACCEPTED' | 'DECLINED';
  decidedDate: string;
}

export interface PreSeasonFixture {
  id: string;
  round: 1 | 2 | 3;
  date?: string;
  calendarFixtureId?: string;
  homeClubId: string;
  awayClubId: string;
  played: boolean;
  homeScore?: number;
  awayScore?: number;
  scorers?: Array<{ playerName: string; clubId: string; minute: number }>;
}

export interface PreSeasonTeamStanding {
  clubId: string;
  clubName: string;
  clubShortName: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
}

export interface PreSeasonTournamentState {
  year: number;
  cupId: PreSeasonCupId;
  cupName: string;
  locationLabel: string;
  mode?: PreSeasonMode;
  hemisphere?: 'EU' | 'SA';
  totalMatches?: number;
  scheduledDates?: string[];
  prizeChampion: number;
  prizeRunnerUp: number;
  prizeParticipation: number;
  useYouthAndReserves: boolean;
  participantClubIds: string[];
  fixtures: PreSeasonFixture[];
  standings: PreSeasonTeamStanding[];
  currentRound: number; // 1..totalMatches, totalMatches+1 = finished
  completed: boolean;
  championClubId?: string;
  userFinalRank?: number;
  prizeAwarded?: number;
  developedYouthNames?: string[];
}

export interface PreSeasonHistoryRecord {
  year: number;
  cupId: PreSeasonCupId;
  cupName: string;
  mode?: PreSeasonMode;
  championClubId: string;
  championClubName: string;
  userRank: number;
  userWon: boolean;
  prizeEarned: number;
  summaryText?: string;
}

export type BoardRequestCategory =
  | 'TRANSFER_BUDGET'
  | 'WAGE_SUPPORT'
  | 'CT_TRAINING_UPGRADE'
  | 'YOUTH_ACADEMY_UPGRADE'
  | 'STADIUM_EXPANSION'
  | 'SCOUTING_NETWORK'
  | 'BOARD_PATIENCE';

export type BoardRequestTone = 'DIPLOMATIC' | 'RESULTS_BASED' | 'PRESSURE';

export interface BoardRequestRecord {
  id: string;
  category: BoardRequestCategory;
  title: string;
  tone: BoardRequestTone;
  date: string;
  seasonYear: number;
  approved: boolean;
  chancePct: number;
  outcomeText: string;
  monetaryValue?: number;
}

export interface BoardRequestsState {
  history: BoardRequestRecord[];
  lastRequestDateByCategory: Partial<Record<BoardRequestCategory, string>>;
  approvedCountSeason: number;
  lastSeasonYear: number;
}

export type ClubLegendTier = 'PROMESSA' | 'TITULAR' | 'REFERENCIA' | 'IDOLO' | 'LENDA';

export interface RetiredJerseyRecord {
  number: number;
  playerId: string;
  playerName: string;
  detailedRole: string;
  retiredYear: number;
  clubMatches: number;
  clubGoals: number;
  clubAssists: number;
  honorsSummary: string;
}

export type LegendStaffRole =
  | 'AUXILIAR_TECNICO'
  | 'OLHEIRO_CHEFE'
  | 'EMBAIXADOR_CLUBE';

export interface ClubLegendStaffMember {
  id: string;
  playerId: string;
  playerName: string;
  role: LegendStaffRole;
  roleLabel: string;
  bonusLabel: string;
  appointedYear: number;
}

export interface ClubPantheonState {
  retiredNumbers: RetiredJerseyRecord[];
  legendStaff: ClubLegendStaffMember[];
}

export interface SeasonMajorHonor {
  category: SeasonMajorHonorCategory;
  title: string;
  winnerId: string;
  winnerName: string;
  winnerRole: string;
  age?: number;
  overall?: number;
  clubId: string;
  clubName: string;
  clubShortName: string;
  clubColors: { primary: string; secondary: string; text: string };
  userWon: boolean;
  statLine: string;
  goals?: number;
  assists?: number;
  matches?: number;
}

export interface SeasonHistoryRecord {
  id: string; // e.g. 'sa_2026' or 'eu_2025'
  continentScope: SeasonContinentScope;
  year: number;
  seasonLabel: string; // e.g. '2026' or '2025/2026'
  recordedAtDate: string;
  isLivePreview?: boolean;
  isBackfilledLegacy?: boolean;
  userClubId: string;
  userClubName: string;
  competitions: SeasonCompetitionArchive[];
  teamOfTheYearTitle: string;
  teamOfTheYear: SeasonTeamOfTheYearSlot[];
  userLeagueTeamOfTheYearTitle?: string;
  userLeagueTeamOfTheYear?: SeasonTeamOfTheYearSlot[];
  majorHonors: SeasonMajorHonor[];
  topScorersOverall: SeasonPlayerStatSnapshot[];
  topAssistersOverall: SeasonPlayerStatSnapshot[];
  topPerformersSnapshot: SeasonPlayerStatSnapshot[];
}

export type SuperMundialCycleConfederation =
  | 'UEFA'
  | 'CONMEBOL'
  | 'AFC'
  | 'CAF'
  | 'CONCACAF'
  | 'OFC';

export interface SuperMundialClubCycleStats {
  points: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  /** 0=none, 1=grupos/liga, 2=oitavas, 3=quartas, 4=semi, 5=final/vice, 6=campeao */
  bestStage: number;
  bestStageSeason: number;
  lastSeasonPlayed: number;
  lastSeasonStage: number;
  seasonsRecorded: number[];
}

export interface SuperMundialCycleRecord {
  editionYear: number;
  champions: Record<SuperMundialCycleConfederation, Record<number, string>>;
  ranking: Record<SuperMundialCycleConfederation, Record<string, SuperMundialClubCycleStats>>;
  hostClubId?: string;
  hostLabel?: string;
}

export interface GameSave {
  version: string;
  calendarVersion?: number;
  ratingsVersion?: number;
  economyBalanceVersion?: number;
  squadSizeVersion?: number;
  flamengoRosterVersion?: number;
  palmeirasRosterVersion?: number;
  serieA2026RosterVersion?: number;
  serieB2026RosterVersion?: number;
  serieC2026RosterVersion?: number;
  potiguar2026RosterVersion?: number;
  estaduais2026Version?: number;
  brazilStadiumsVersion?: number;
  europeStadiumsVersion?: number;
  southAmericaStadiumsVersion?: number;
  worldStadiumsVersion?: number;
  december2026TransfersVersion?: number;
  pernambuco2027Version?: number;
  ceara2027Version?: number;
  goias2027Version?: number;
  mineiro2027Version?: number;
  parana2027Version?: number;
  brasilOverallsVersion?: number;
  worldOverallsVersion?: number;
  brasilBCOverallsVersion?: number;
  premierLeagueOverallsVersion?: number;
  franceOverallsVersion?: number;
  italyOverallsVersion?: number;
  spainOverallsVersion?: number;
  germanyOverallsVersion?: number;
  restOfWorldOverallsVersion?: number;
  officialDbSignature?: string;
  europeTop5ManagersVersion?: number;
  serieD2027ParticipantsVersion?: number;
  serieC2027FormatVersion?: number;
  superMundial2029Version?: number;
  superMundialCycleHistory?: Record<number, SuperMundialCycleRecord>;
  ecuador2026RosterVersion?: number;
  colombia2026RosterVersion?: number;
  uruguay2026RosterVersion?: number;
  chile2026RosterVersion?: number;
  paraguay2026RosterVersion?: number;
  peru2026RosterVersion?: number;
  bolivia2026RosterVersion?: number;
  venezuela2026RosterVersion?: number;
  argentina2026RosterVersion?: number;
  saudiArabia2026RosterVersion?: number;
  mexico2026RosterVersion?: number;
  usaMls2026RosterVersion?: number;
  canada2026RosterVersion?: number;
  russia2026RosterVersion?: number;
  premierLeague2026RosterVersion?: number;
  laLiga2026RosterVersion?: number;
  bundesliga2026RosterVersion?: number;
  concacafChampions2026Version?: number;
  afcChampions2026Version?: number;
  afcChampionsTwo2026Version?: number;
  cafChampions2026Version?: number;
  cafConfederation2026Version?: number;
  libertadores2027DrawVersion?: number;
  sulamericana2027DrawVersion?: number;
  shakhtarSpecial1Version?: number;
  soccerWikiBrasilVersion?: number;
  soccerWikiEnglandVersion?: number;
  soccerWikiCostaRicaVersion?: number;
  soccerWikiJamaicaVersion?: number;
  soccerWikiHondurasVersion?: number;
  soccerWikiPanamaVersion?: number;
  soccerWikiGuatemalaVersion?: number;
  aiOverallsCalibratedAt?: string;
  aiOct2026SquadSyncedClubIds?: string[];
  aiOct2026GlobalSyncedAt?: string;
  saveName: string;
  savedAt: string;
  userClubId: string;
  managerName: string;
  currentSeasonYear: number;
  europeSeasonYear?: number; // Ano de abertura da temporada europeia Y/Y+1 (ex: 2026 -> 2026/27, Ago 2026 a Mai 2027)
  saSeasonYear?: number; // Ano civil da temporada sul-americana/brasileira (Jan a Dez)
  reigningUclChampId?: string;
  reigningUelChampId?: string;
  reigningUeclChampId?: string;
  reigningAfcChampId?: string;
  reigningCafChampId?: string;
  reigningCafConfedChampId?: string;
  currentRound: number;
  currentDate: string; // YYYY-MM-DD
  totalRounds: number;
  seasonState: 'PLAYING' | 'SEASON_ENDED' | 'TROPHY_CELEBRATION';
  clubs: Club[];
  fixturesA: Fixture[];
  fixturesB: Fixture[];
  fixturesC?: Fixture[];
  fixturesD?: Fixture[];
  fixturesLibertadores?: Fixture[];
  fixturesSulamericana?: Fixture[];
  fixturesCopaBrasil?: Fixture[];
  fixturesCopaNordeste?: Fixture[];
  fixturesCopaVerde?: Fixture[];
  fixturesSupercopa?: Fixture[];
  fixturesRecopa?: Fixture[];
  fixturesEstadual?: Fixture[];
  fixturesIntercontinental?: Fixture[];
  fixturesSuperMundial?: Fixture[];
  fixturesEngCommunityShield?: Fixture[];
  fixturesEngEflCup?: Fixture[];
  fixturesEngFaCup?: Fixture[];
  fixturesEuropeanCups?: Partial<Record<EuropeanCupId, Fixture[]>>;
  fixturesSouthAmericanCups?: Partial<Record<SouthAmericanCupId, Fixture[]>>;
  fixturesWorldCups?: Partial<Record<WorldCupId, Fixture[]>>;
  fixturesSouthAmerica?: Partial<Record<SouthAmericanLeagueId, Fixture[]>>;
  fixturesEurope?: Partial<Record<EuropeanLeagueId, Fixture[]>>;
  fixturesWorldLeagues?: Partial<Record<WorldLeagueId, Fixture[]>>;
  fixturesChampionsLeague?: Fixture[];
  fixturesEuropaLeague?: Fixture[];
  fixturesConferenceLeague?: Fixture[];
  fixturesUefaSupercup?: Fixture[];
  fixturesCopaInternacional?: Fixture[];
  fixturesConcacafChampions?: Fixture[];
  fixturesAfcChampions?: Fixture[];
  fixturesAfcChampionsTwo?: Fixture[];
  fixturesCafChampions?: Fixture[];
  fixturesCafConfederation?: Fixture[];
  fixturesOfcChampions?: Fixture[];
  fixturesLeaguesCup?: Fixture[];
  fixturesFriendlies?: Fixture[];
  standingsA: Standing[];
  standingsB: Standing[];
  standingsC?: Standing[];
  standingsD?: Standing[];
  standingsLibertadores?: Standing[];
  standingsSulamericana?: Standing[];
  standingsEstadual?: Standing[];
  standingsCopaNordeste?: Standing[];
  standingsCopaVerde?: Standing[];
  standingsSuperMundial?: Standing[];
  potiguarCopaBrasilQualifiedIds?: string[];
  potiguarCopaNordesteQualifiedIds?: string[];
  estadualCopaBrasilQualifiedIds?: string[];
  estadualCopaNordesteQualifiedIds?: string[];
  estadualCopaVerdeQualifiedIds?: string[];
  standingsSouthAmerica?: Partial<Record<SouthAmericanLeagueId, Standing[]>>;
  standingsEurope?: Partial<Record<EuropeanLeagueId, Standing[]>>;
  standingsWorldLeagues?: Partial<Record<WorldLeagueId, Standing[]>>;
  standingsChampionsLeague?: Standing[];
  standingsEuropaLeague?: Standing[];
  standingsConferenceLeague?: Standing[];
  standingsCopaInternacional?: Standing[];
  standingsAfcChampions?: Standing[];
  standingsAfcChampionsTwo?: Standing[];
  standingsCafChampions?: Standing[];
  standingsCafConfederation?: Standing[];
  standingsOfcChampions?: Standing[];
  standingsLeaguesCup?: Standing[];
  aiSouthAmericaLeaguesCalibratedAt?: string;
  aiEuropeLeaguesCalibratedAt?: string;
  aiWorldLeaguesCalibratedAt?: string;
  argentinaFormatVersion?: number;
  argentinaSegundaVersion?: number;
  boliviaSegundaVersion?: number;
  chileSegundaVersion?: number;
  colombiaFormatVersion?: number;
  colombiaSegundaVersion?: number;
  ecuadorFormatVersion?: number;
  ecuadorSegundaVersion?: number;
  paraguayFormatVersion?: number;
  paraguaySegundaVersion?: number;
  peruFormatVersion?: number;
  peruSegundaVersion?: number;
  uruguayFormatVersion?: number;
  uruguaySegundaVersion?: number;
  venezuelaFormatVersion?: number;
  venezuelaSegundaVersion?: number;
  argentinaPromediosHistory?: Record<string, Array<{ seasonYear: number; points: number; played: number }>>;
  colombiaPromediosHistory?: Record<string, Array<{ seasonYear: number; points: number; played: number }>>;
  paraguayPromediosHistory?: Record<string, Array<{ seasonYear: number; points: number; played: number }>>;
  paraguayBPromediosHistory?: Record<string, Array<{ seasonYear: number; points: number; played: number }>>;
  uruguayPromediosHistory?: Record<string, Array<{ seasonYear: number; points: number; played: number }>>;
  uruguayBPromediosHistory?: Record<string, Array<{ seasonYear: number; points: number; played: number }>>;
  inbox: InboxMessage[];
  transferMarket: Player[]; // Free agents
  freeAgents2026Version?: number;
  freeAgentBids?: FreeAgentMarketBid[]; // Active CPU proposals for free agents during the season
  lastAiMarketSyncDate?: string; // Last YYYY-MM-DD the autonomous world transfer market ran
  transferOffers: TransferOffer[];
  transferHistory?: TransferHistoryRecord[];
  pendingTransfers?: PendingTransferDeal[];
  transferClauses?: ActiveTransferClause[];
  scoutingNetwork?: ScoutingNetworkState;
  trophyHistory: TrophyRecord[];
  individualAwardsHistory?: IndividualAwardRecord[];
  worldBallonDorHistory?: WorldBallonDorAward[];
  seasonBestXIHistory?: SeasonBestXIArchiveEntry[];
  managerAwardVotes?: Record<number, ManagerSeasonAwardVote>;
  fanPulse?: FanPulseState;
  dilemmasState?: DilemmasState;
  preSeasonTournament?: PreSeasonTournamentState | null;
  preSeasonHistory?: PreSeasonHistoryRecord[];
  preSeasonDecision?: PreSeasonDecisionState | null;
  boardRequestsState?: BoardRequestsState;
  clubPantheon?: ClubPantheonState;
  seasonHistoryArchive?: SeasonHistoryRecord[];
  managerCareer?: ManagerCareerState;
  nationalTeam?: NationalTeamState;
  coachingCarousel?: CoachingCarouselState;
  lockerRoom?: LockerRoomState;
  drawnCompetitions?: CompetitionType[];
  aiDirectorAutoNegotiate?: boolean;
  unlockedAchievementIds?: string[];
  watchlist?: WatchlistEntry[];
  managerSpecialty?: ManagerSpecialtyId;
  activeChallenge?: ActiveCareerChallenge;
  deadlineDayCompletedKeys?: string[];
  settledPrizeSeasonKeys?: string[];
  recordsBook?: ClubRecordsBookState;
  transferInstallments?: TransferInstallmentObligation[];
  savedMarketPresets?: SavedMarketSearchPreset[];
  watchlistAlertedKeys?: string[];
}

export type ClubRecordId =
  | 'BIGGEST_WIN'
  | 'UNBEATEN_STREAK'
  | 'WIN_STREAK'
  | 'CLEAN_SHEET_STREAK'
  | 'SEASON_TOP_SCORER'
  | 'SEASON_TOP_ASSISTER'
  | 'ALL_TIME_SCORER'
  | 'RECORD_TRANSFER_SALE'
  | 'RECORD_TRANSFER_SIGNING'
  | 'BIGGEST_MATCHDAY_INCOME';

export interface ClubRecordEntry {
  id: ClubRecordId;
  title: string;
  category: 'TIME' | 'INDIVIDUAL' | 'MERCADO';
  value: number;
  displayValue: string;
  holderName: string;
  context: string;
  date?: string;
  seasonYear?: number;
  brokenByUser: boolean;
  previousRecordText?: string;
}

export interface BrokenRecordEvent {
  id: string;
  recordId: ClubRecordId;
  title: string;
  newDisplayValue: string;
  previousDisplayValue: string;
  holderName: string;
  context: string;
  date: string;
  seasonYear: number;
}

export interface ClubRecordsBookState {
  clubId: string;
  records: ClubRecordEntry[];
  currentUnbeatenStreak: number;
  currentWinStreak: number;
  currentCleanSheetStreak: number;
  careerScorerTotals: Record<string, { playerName: string; goals: number; matches: number }>;
  brokenHistory: BrokenRecordEvent[];
}

export type ManagerSpecialtyId =
  | 'TATICO'
  | 'FORMADOR_BASE'
  | 'NEGOCIADOR'
  | 'MOTIVADOR';

export type CareerChallengeId =
  | 'LIVRE'
  | 'OPERACAO_SALVACAO'
  | 'SERIE_D_LIBERTADORES'
  | 'ORCAMENTO_CURTO'
  | 'SEM_CLUBE_ZERO'
  | 'GLORIA_EUROPA'
  | 'RUMO_AO_MUNDIAL';

export interface ActiveCareerChallenge {
  id: CareerChallengeId;
  title: string;
  subtitle: string;
  targetDescription: string;
  startedYear: number;
  completed?: boolean;
  completedDate?: string;
}

export interface WatchlistPlayerSnapshot {
  name: string;
  position: Position;
  detailedRole: DetailedRole;
  overall: number;
  potential: number;
  age: number;
  marketValue: number;
  wage: number;
  nationality?: string;
  preferredFoot?: 'Destro' | 'Canhoto' | 'Ambidestro';
  specialSkill?: string;
  clubId?: string;
  clubName?: string;
  clubShortName?: string;
  isStarter?: boolean;
  contractYears?: number;
  morale?: Player['morale'];
  isListedForSale?: boolean;
  isListedForLoan?: boolean;
}

export interface WatchlistEntry {
  playerId: string;
  addedAt: string; // YYYY-MM-DD in-game date
  snapshot?: WatchlistPlayerSnapshot;
}

export type TransferInstallmentPlan = 'CASH' | '2X' | '3X';

export interface TransferInstallmentObligation {
  id: string;
  playerId: string;
  playerName: string;
  sellerClubId: string;
  sellerClubName: string;
  totalFee: number;
  upfrontPaid: number;
  installmentAmount: number;
  installmentNumber: number;
  totalInstallments: number;
  dueDate: string; // YYYY-MM-DD
  agreedDate: string;
  paid: boolean;
  paidDate?: string;
}

export type MarketStatusFilter =
  | 'ALL'
  | 'LISTED_SALE'
  | 'LISTED_LOAN'
  | 'LAST_YEAR'
  | 'WONDERKID'
  | 'CLAUSE_AFFORDABLE';

export interface SavedMarketSearchPreset {
  id: string;
  name: string;
  createdAt: string;
  filters: {
    searchQuery?: string;
    selectedRole?: string;
    selectedNationality?: string;
    selectedRegion?: 'ALL' | 'BR' | 'EU' | 'SA' | 'WL';
    selectedClubCountry?: string;
    selectedLeagueId?: string;
    selectedClubId?: string;
    minOverall?: number;
    maxOverall?: number;
    minAge?: number;
    maxAge?: number;
    onlyWithinBudget?: boolean;
    onlyWatchlisted?: boolean;
    preferredFoot?: 'ALL' | 'Destro' | 'Canhoto' | 'Ambidestro';
    minMarketValue?: number | null;
    maxMarketValue?: number | null;
    maxWage?: number | null;
    statusFilter?: MarketStatusFilter;
  };
}

export interface ActiveTransferClause {
  id: string;
  playerId: string;
  playerName: string;
  playerRole: DetailedRole;
  currentClubId: string;
  currentClubName: string;
  counterpartyClubId: string;
  counterpartyClubName: string;
  direction: 'RECEIVABLE' | 'PAYABLE';
  sellOnPercentage: number; // 0 | 10 | 15 | 20 | 25 | 30
  goalBonusAmount?: number;
  goalBonusTarget?: number;
  goalsBaseline: number;
  goalBonusPaid?: boolean;
  appearancesBonusAmount?: number;
  appearancesBonusTarget?: number;
  matchesBaseline: number;
  appearancesBonusPaid?: boolean;
  titleBonusAmount?: number;
  titleBaselineCount?: number;
  titleBonusPaid?: boolean;
  settledSellOn?: boolean;
  createdDate: string;
}

export type TransferRumorHeat = 'HOT' | 'WARM' | 'WATCH';

export type TransferRumorCategory =
  | 'USER_PLAYER_TARGET'
  | 'OPPORTUNITY'
  | 'LEAGUE_BUZZ';

export interface TransferRumor {
  id: string;
  playerId: string;
  playerName: string;
  playerRole: DetailedRole;
  playerAge: number;
  playerOverall: number;
  marketValue: number;
  estimatedFee: number;
  matches: number;
  goals: number;
  assists: number;
  ratingAverage: number;
  currentClubId: string;
  currentClubName: string;
  currentClubShortName: string;
  interestedClubId: string;
  interestedClubName: string;
  interestedClubShortName: string;
  category: TransferRumorCategory;
  heatLevel: TransferRumorHeat;
  sourceOutlet: string;
  headline: string;
  summary: string;
  reasonTag: string;
  isUserPlayerInvolved: boolean;
  generatedByAi: boolean;
}
