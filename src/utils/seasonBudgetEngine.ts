import type { Club } from '../types/game';
import { getClubEconomyProfile } from './clubEconomyScale';

export const MAX_SEASON_BUDGET_CAP = 200_000_000;

/**
 * Benchmarks de orçamento inicial de transferências em Reais (teto global de R$ 200 mi/temporada),
 * calibrados proporcionalmente ao EA FC 26 Career Mode e Football Manager conforme
 * o nível da liga e a reputação do clube (1★ a 5★).
 */
const TIER_BASE_BUDGET_TABLE: Record<string, Record<number, number>> = {
  // Top 5 Europa (ajustado por liga específica abaixo)
  EU_TOP5: {
    1: 18_000_000,
    2: 34_000_000,
    3: 65_000_000,
    4: 120_000_000,
    5: 175_000_000,
  },
  // Arábia Saudita (Saudi Pro League)
  WL_ELITE: {
    1: 18_000_000,
    2: 34_000_000,
    3: 62_000_000,
    4: 105_000_000,
    5: 150_000_000,
  },
  // Portugal, Holanda, Turquia, Bélgica, Escócia, etc.
  EU_2: {
    1: 9_000_000,
    2: 18_000_000,
    3: 34_000_000,
    4: 56_000_000,
    5: 78_000_000,
  },
  // Brasileirão Série A
  BR_A: {
    1: 8_000_000,
    2: 15_000_000,
    3: 28_000_000,
    4: 46_000_000,
    5: 65_000_000,
  },
  // MLS, Liga MX, J-League, K-League, China, Austrália, Rússia, Egito, Marrocos
  WL_HIGH: {
    1: 6_000_000,
    2: 12_000_000,
    3: 22_000_000,
    4: 38_000_000,
    5: 55_000_000,
  },
  // América do Sul Top (Argentina, Colômbia, Uruguai, Equador, Chile, etc.)
  SA_TOP: {
    1: 4_500_000,
    2: 9_000_000,
    3: 16_000_000,
    4: 26_000_000,
    5: 38_000_000,
  },
  // América do Sul intermediária (Peru, Bolívia, Venezuela)
  SA_MID: {
    1: 1_800_000,
    2: 3_600_000,
    3: 6_500_000,
    4: 11_000_000,
    5: 16_000_000,
  },
  // 2ª divisões fortes da Europa (Championship, 2. Bundesliga, etc.)
  EU_3: {
    1: 2_000_000,
    2: 4_000_000,
    3: 7_500_000,
    4: 12_500_000,
    5: 18_000_000,
  },
  // Brasileirão Série B
  BR_B: {
    1: 1_500_000,
    2: 3_000_000,
    3: 5_500_000,
    4: 9_000_000,
    5: 14_000_000,
  },
  // Ligas profissionais menores (América Central, Caribe, etc.)
  TIER_LOWER_PRO: {
    1: 800_000,
    2: 1_700_000,
    3: 3_200_000,
    4: 5_400_000,
    5: 8_000_000,
  },
  // 3ª/4ª divisões europeias
  EU_4: {
    1: 400_000,
    2: 900_000,
    3: 1_800_000,
    4: 3_000_000,
    5: 4_500_000,
  },
  // Brasileirão Série C
  BR_C: {
    1: 400_000,
    2: 850_000,
    3: 1_700_000,
    4: 2_900_000,
    5: 4_500_000,
  },
  // Brasileirão Série D
  BR_D: {
    1: 200_000,
    2: 420_000,
    3: 800_000,
    4: 1_300_000,
    5: 2_000_000,
  },
  // Estaduais
  EST: {
    1: 100_000,
    2: 220_000,
    3: 400_000,
    4: 650_000,
    5: 900_000,
  },
};

/**
 * Ajustes específicos das 5 grandes ligas europeias (EA FC 26 / FM benchmarks).
 */
const EU_TOP5_LEAGUE_MULT: Record<string, number> = {
  eng_premier: 1.25, // Premier League: maior poder financeiro do mundo
  esp_laliga: 1.06,  // La Liga: topo forte (Real/Barça), meio equilibrado
  ger_bundesliga: 0.94, // Bundesliga: sustentável, Bayern/Dortmund fortes
  ita_serie_a: 0.86, // Serie A: gigantes tradicionais abaixo da Premier League
  fra_ligue1: 0.80,  // Ligue 1: PSG é outlier (teto R$ 200 mi)
};

function getClubStrengthFactor(club: Club): number {
  const squad = club.squad || [];
  if (squad.length === 0) return 1;
  const top11 = [...squad].sort((a, b) => b.overall - a.overall).slice(0, 11);
  const avgOvr = top11.reduce((acc, p) => acc + p.overall, 0) / top11.length;
  const econ = getClubEconomyProfile(club);
  const diff = avgOvr - econ.prestigeOvrAnchor;
  // Cada ponto de OVR acima/abaixo da âncora ajusta levemente o orçamento (0.80x a 1.25x)
  return Math.max(0.8, Math.min(1.25, 1 + diff * 0.028));
}

function roundBudgetNicely(value: number): number {
  if (value >= 100_000_000) return Math.round(value / 1_000_000) * 1_000_000;
  if (value >= 10_000_000) return Math.round(value / 500_000) * 500_000;
  if (value >= 1_000_000) return Math.round(value / 100_000) * 100_000;
  if (value >= 100_000) return Math.round(value / 25_000) * 25_000;
  return Math.max(50_000, Math.round(value / 10_000) * 10_000);
}

/**
 * Calcula o orçamento realista de início de temporada para qualquer clube do jogo
 * (teto máximo de R$ 200 milhões/temporada), levando em conta liga, reputação (1★–5★),
 * força média do elenco e exceções icônicas (ex: PSG, Real Madrid, Man City).
 */
export function computeRealisticStartingBudget(club: Club): number {
  const profile = getClubEconomyProfile(club);
  const rep = Math.max(1, Math.min(5, Math.round(club.reputation || 2)));
  const table = TIER_BASE_BUDGET_TABLE[profile.tierId] || TIER_BASE_BUDGET_TABLE.TIER_LOWER_PRO;
  let base = table[rep] ?? table[2];

  if (club.division === 'EU' && club.europeanLeagueId && EU_TOP5_LEAGUE_MULT[club.europeanLeagueId]) {
    base *= EU_TOP5_LEAGUE_MULT[club.europeanLeagueId];
    // Outliers de elite mundial (teto final = R$ 200 mi)
    if (
      club.id === 'eu_psg' ||
      club.name.toLowerCase().includes('paris saint-germain') ||
      ['eu_rma', 'eu_bar', 'eu_mci', 'eu_liv', 'eu_ars', 'eu_che', 'eu_mun'].includes(club.id)
    ) {
      base = Math.max(base, 175_000_000);
    }
  }

  // Arábia Saudita: os 4 gigantes apoiados pelo PIF
  if (
    club.worldLeagueId === 'sau_pro' &&
    ['wl_sau_ahl', 'wl_sau_hil', 'wl_sau_nas', 'wl_sau_itt'].includes(club.id)
  ) {
    base = Math.max(base, 135_000_000);
  }

  const strengthMult = getClubStrengthFactor(club);
  return Math.min(MAX_SEASON_BUDGET_CAP, roundBudgetNicely(base * strengthMult));
}

export interface AnnualBudgetInjectionResult {
  amount: number;
  baseGrant: number;
  performanceMult: number;
  titlesCount: number;
  reasonSummary: string;
}

/**
 * Calcula o novo aporte anual da diretoria para investimentos na próxima temporada,
 * proporcional ao nível da liga/clube e ao desempenho, títulos e confiança da torcida/diretoria
 * (respeitando o teto máximo anual de R$ 200 mi).
 */
export function computeAnnualBoardInvestment(params: {
  club: Club;
  titlesWonCount: number;
  positionBonusTotal: number;
  isUserClub: boolean;
  boardConfidence?: number;
}): AnnualBudgetInjectionResult {
  const { club, titlesWonCount, positionBonusTotal, isUserClub, boardConfidence } = params;
  const benchmark = computeRealisticStartingBudget(club);

  // Base anual: ~48% do orçamento de referência da liga/clube (evita inflação descontrolada)
  const baseGrant = benchmark * 0.48;

  // Bônus por títulos conquistados na temporada (+18% por título, máx. +60%)
  const titleBonusMult = Math.min(0.6, titlesWonCount * 0.18);

  // Bônus por desempenho/mérito (boas posições, campanhas em copas, classificação continental)
  const meritRatio = benchmark > 0 ? positionBonusTotal / benchmark : 0;
  const meritBonusMult = meritRatio >= 0.45 ? 0.28 : meritRatio >= 0.22 ? 0.16 : meritRatio >= 0.08 ? 0.08 : 0;

  // Confiança da diretoria (apenas para clube do usuário)
  let boardConfidenceMult = 1.0;
  if (isUserClub) {
    const conf = boardConfidence ?? 70;
    if (conf >= 82) boardConfidenceMult = 1.12;
    else if (conf >= 68) boardConfidenceMult = 1.04;
    else if (conf < 45) boardConfidenceMult = 0.82;
    else if (conf < 55) boardConfidenceMult = 0.92;
  }

  let performanceMult = (1 + titleBonusMult + meritBonusMult) * boardConfidenceMult;

  // Amortecimento realista se o clube já acumulou caixa muito acima do padrão da liga (> 2x)
  const currentBalance = club.finances?.balance ?? 0;
  if (currentBalance > benchmark * 2.0) {
    performanceMult *= 0.6;
  } else if (currentBalance < benchmark * 0.2) {
    // Apoio mínimo da diretoria para evitar que o clube fique travado na temporada seguinte
    performanceMult = Math.max(performanceMult, 0.85);
  }

  const amount = Math.min(
    MAX_SEASON_BUDGET_CAP,
    roundBudgetNicely(Math.max(baseGrant * 0.55, baseGrant * performanceMult))
  );

  const reasons: string[] = [];
  if (titlesWonCount > 0) {
    reasons.push(
      titlesWonCount === 1 ? 'bônus por 1 título conquistado' : `bônus por ${titlesWonCount} títulos conquistados`
    );
  }
  if (meritBonusMult > 0) {
    reasons.push('bônus por desempenho esportivo');
  }
  if (isUserClub && boardConfidenceMult > 1.05) {
    reasons.push('alta confiança da diretoria');
  } else if (isUserClub && boardConfidenceMult < 0.95) {
    reasons.push('orçamento ajustado pela confiança da diretoria');
  }

  const reasonSummary =
    reasons.length > 0
      ? `Base da liga + ${reasons.join(' + ')}`
      : 'Cota anual de investimento da diretoria';

  return {
    amount,
    baseGrant: roundBudgetNicely(baseGrant),
    performanceMult: Number(performanceMult.toFixed(2)),
    titlesCount: titlesWonCount,
    reasonSummary,
  };
}
