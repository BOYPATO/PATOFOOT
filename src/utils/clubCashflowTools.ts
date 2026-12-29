import type {
  Club,
  GameSave,
  SeasonTransferInstallment,
  TransferInstallmentObligation,
} from '../types/game';
import { daysBetween } from './calendarUtils';
import { MAX_SEASON_BUDGET_CAP } from './seasonBudgetEngine';
import { getClubEconomyProfile } from './clubEconomyScale';

export const DEFAULT_TRANSFER_BUDGET_RATIO = 0.65;
export const MIN_TRANSFER_BUDGET_RATIO = 0.15;
export const MAX_TRANSFER_BUDGET_RATIO = 0.90;

export interface SplitBudgetAllocation {
  transferBudgetRatio: number;
  wageBudgetRatio: number;
  totalAvailablePool: number;
  transferBudget: number;
  annualWageBudget: number;
  monthlyWageBudget: number;
  currentMonthlyWages: number;
  currentAnnualWages: number;
  monthlyWageRoom: number;
  isWageOverBudget: boolean;
}

/**
 * Calcula a divisão estratégica do caixa entre Verba de Transferências e Orçamento Salarial,
 * permitindo ao jogador remanejar recursos com o controle deslizante (como no EA FC / FM).
 */
export function getSplitBudgetAllocation(club: Club): SplitBudgetAllocation {
  const rawRatio = club.finances.transferBudgetRatio ?? DEFAULT_TRANSFER_BUDGET_RATIO;
  const transferBudgetRatio = Math.max(
    MIN_TRANSFER_BUDGET_RATIO,
    Math.min(MAX_TRANSFER_BUDGET_RATIO, rawRatio)
  );
  const wageBudgetRatio = Number((1 - transferBudgetRatio).toFixed(2));

  const currentMonthlyWages = club.squad.reduce((acc, p) => acc + (p.wage || 0), 0);
  const currentAnnualWages = currentMonthlyWages * 12;

  // Pool disponível para alocação anual (limitado ao teto de R$ 200M para evitar distorções)
  const balancePositive = Math.max(0, club.finances.balance || 0);
  const totalAvailablePool = Math.min(
    MAX_SEASON_BUDGET_CAP,
    Math.round(balancePositive)
  );

  const transferBudget = Math.round(totalAvailablePool * transferBudgetRatio);
  const annualWageBudget = Math.max(0, totalAvailablePool - transferBudget);
  const monthlyWageBudget = Math.round(annualWageBudget / 12);
  const monthlyWageRoom = monthlyWageBudget - currentMonthlyWages;

  return {
    transferBudgetRatio,
    wageBudgetRatio,
    totalAvailablePool,
    transferBudget,
    annualWageBudget,
    monthlyWageBudget,
    currentMonthlyWages,
    currentAnnualWages,
    monthlyWageRoom,
    isWageOverBudget: monthlyWageRoom < 0,
  };
}

export function clampTransferBudgetRatio(ratio: number): number {
  if (!Number.isFinite(ratio)) return DEFAULT_TRANSFER_BUDGET_RATIO;
  return Number(
    Math.max(MIN_TRANSFER_BUDGET_RATIO, Math.min(MAX_TRANSFER_BUDGET_RATIO, ratio)).toFixed(2)
  );
}

/**
 * Cria um plano de parcelamento de transferência (a pagar ou a receber em temporadas futuras).
 */
export function createSeasonTransferInstallment(params: {
  direction: 'PAYABLE' | 'RECEIVABLE';
  playerName: string;
  counterpartyClubName: string;
  deferredTotalAmount: number;
  seasonsCount: 1 | 2 | 3;
  createdDate: string;
}): SeasonTransferInstallment | null {
  const deferred = Math.round(params.deferredTotalAmount);
  if (deferred <= 0) return null;
  const totalSeasons = Math.max(1, Math.min(3, params.seasonsCount));
  const annualInstallment = Math.round(deferred / totalSeasons);

  return {
    id: `inst_${params.direction.toLowerCase()}_${Date.now()}_${Math.floor(Math.random() * 9999)}`,
    direction: params.direction,
    playerName: params.playerName,
    counterpartyClubName: params.counterpartyClubName,
    totalDealAmount: deferred,
    annualInstallment,
    remainingSeasons: totalSeasons,
    totalSeasons,
    createdDate: params.createdDate,
  };
}

export interface InstallmentSummary {
  items: SeasonTransferInstallment[];
  totalPayableRemaining: number;
  totalReceivableRemaining: number;
  nextSeasonPayable: number;
  nextSeasonReceivable: number;
  nextSeasonNet: number;
}

export function getInstallmentSummary(club: Club): InstallmentSummary {
  const items = (club.finances.transferInstallments || []).filter(
    (it) => it.remainingSeasons > 0 && it.annualInstallment > 0
  );

  let totalPayableRemaining = 0;
  let totalReceivableRemaining = 0;
  let nextSeasonPayable = 0;
  let nextSeasonReceivable = 0;

  for (const it of items) {
    const remaining = it.annualInstallment * it.remainingSeasons;
    if (it.direction === 'PAYABLE') {
      totalPayableRemaining += remaining;
      nextSeasonPayable += it.annualInstallment;
    } else {
      totalReceivableRemaining += remaining;
      nextSeasonReceivable += it.annualInstallment;
    }
  }

  return {
    items,
    totalPayableRemaining,
    totalReceivableRemaining,
    nextSeasonPayable,
    nextSeasonReceivable,
    nextSeasonNet: nextSeasonReceivable - nextSeasonPayable,
  };
}

export interface UnifiedInstallmentDebtSummary {
  pendingObligations: TransferInstallmentObligation[];
  seasonPayableRemaining: number;
  seasonReceivableRemaining: number;
  obligationsTotalRemaining: number;
  dueWithin12Months: number;
  dueBeyond12Months: number;
  totalPayableRemaining: number;
  totalReceivableRemaining: number;
  safeAvailableToInvest: number;
  nextDueObligation: TransferInstallmentObligation | null;
  hasDebt: boolean;
}

/**
 * Consolida todas as parcelas futuras de compras parceladas em 2x/3x anos
 * (tanto `gameState.transferInstallments` quanto `club.finances.transferInstallments`)
 * e calcula quanto do caixa atual está realmente livre para investir.
 */
export function computeUnifiedInstallmentDebtSummary(params: {
  club: Club;
  transferInstallments?: TransferInstallmentObligation[];
  currentDate?: string;
}): UnifiedInstallmentDebtSummary {
  const { club, transferInstallments = [], currentDate = '2027-01-10' } = params;
  const seasonSummary = getInstallmentSummary(club);

  const pendingObligations = transferInstallments
    .filter((item) => !item.paid && item.installmentAmount > 0)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  let obligationsTotalRemaining = 0;
  let dueWithin12Months = seasonSummary.nextSeasonPayable;
  let dueBeyond12Months = Math.max(
    0,
    seasonSummary.totalPayableRemaining - seasonSummary.nextSeasonPayable
  );

  for (const item of pendingObligations) {
    obligationsTotalRemaining += item.installmentAmount;
    const daysLeft = currentDate && item.dueDate ? daysBetween(currentDate, item.dueDate) : 365;
    if (daysLeft <= 370) {
      dueWithin12Months += item.installmentAmount;
    } else {
      dueBeyond12Months += item.installmentAmount;
    }
  }

  const totalPayableRemaining = seasonSummary.totalPayableRemaining + obligationsTotalRemaining;
  const totalReceivableRemaining = seasonSummary.totalReceivableRemaining;
  const safeAvailableToInvest = Math.round((club.finances.balance || 0) - totalPayableRemaining);

  return {
    pendingObligations,
    seasonPayableRemaining: seasonSummary.totalPayableRemaining,
    seasonReceivableRemaining: seasonSummary.totalReceivableRemaining,
    obligationsTotalRemaining,
    dueWithin12Months,
    dueBeyond12Months,
    totalPayableRemaining,
    totalReceivableRemaining,
    safeAvailableToInvest,
    nextDueObligation: pendingObligations[0] || null,
    hasDebt: totalPayableRemaining > 0,
  };
}

export interface AnnualInstallmentSettlementResult {
  updatedInstallments: SeasonTransferInstallment[];
  totalPaid: number;
  totalReceived: number;
  netDelta: number;
  settledCount: number;
  details: string[];
}

/**
 * Liquida uma parcela anual de cada plano de transferência ativo no fechamento da temporada.
 */
export function settleAnnualTransferInstallments(
  installments: SeasonTransferInstallment[] | undefined
): AnnualInstallmentSettlementResult {
  if (!installments || installments.length === 0) {
    return {
      updatedInstallments: [],
      totalPaid: 0,
      totalReceived: 0,
      netDelta: 0,
      settledCount: 0,
      details: [],
    };
  }

  let totalPaid = 0;
  let totalReceived = 0;
  let settledCount = 0;
  const details: string[] = [];
  const updatedInstallments: SeasonTransferInstallment[] = [];

  for (const item of installments) {
    if (item.remainingSeasons <= 0 || item.annualInstallment <= 0) continue;

    settledCount += 1;
    const paidThisSeason = item.annualInstallment;
    const nextRemaining = item.remainingSeasons - 1;
    const label = `${item.playerName} (${item.counterpartyClubName})`;

    if (item.direction === 'PAYABLE') {
      totalPaid += paidThisSeason;
      details.push(`Parcela paga: ${label} · -R$ ${(paidThisSeason / 1_000_000).toFixed(2)} mi`);
    } else {
      totalReceived += paidThisSeason;
      details.push(`Parcela recebida: ${label} · +R$ ${(paidThisSeason / 1_000_000).toFixed(2)} mi`);
    }

    if (nextRemaining > 0) {
      updatedInstallments.push({
        ...item,
        remainingSeasons: nextRemaining,
      });
    }
  }

  return {
    updatedInstallments,
    totalPaid,
    totalReceived,
    netDelta: totalReceived - totalPaid,
    settledCount,
    details,
  };
}

/**
 * Estima a cota mensal extra de Direitos de TV por participação em torneios continentais.
 */
export function computeContinentalTvMonthlyBonus(club: Club, state?: Partial<GameSave>): {
  monthlyBonus: number;
  competitionLabel: string | null;
} {
  if (!state) return { monthlyBonus: 0, competitionLabel: null };

  const isInFixtures = (fixtures?: Array<{ homeTeamId: string; awayTeamId: string }>) =>
    Boolean(fixtures?.some((f) => f.homeTeamId === club.id || f.awayTeamId === club.id));

  if (isInFixtures(state.fixturesChampionsLeague)) {
    return { monthlyBonus: 1_800_000, competitionLabel: 'UEFA Champions League' };
  }
  if (isInFixtures(state.fixturesSuperMundial)) {
    return { monthlyBonus: 1_600_000, competitionLabel: 'Super Mundial FIFA' };
  }
  if (isInFixtures(state.fixturesLibertadores)) {
    return { monthlyBonus: 720_000, competitionLabel: 'CONMEBOL Libertadores' };
  }
  if (isInFixtures(state.fixturesEuropaLeague)) {
    return { monthlyBonus: 650_000, competitionLabel: 'UEFA Europa League' };
  }
  if (isInFixtures(state.fixturesAfcChampions)) {
    return { monthlyBonus: 480_000, competitionLabel: 'AFC Champions League' };
  }
  if (isInFixtures(state.fixturesCafChampions)) {
    return { monthlyBonus: 420_000, competitionLabel: 'CAF Champions League' };
  }
  if (isInFixtures(state.fixturesConcacafChampions)) {
    return { monthlyBonus: 360_000, competitionLabel: 'CONCACAF Champions Cup' };
  }
  if (isInFixtures(state.fixturesConferenceLeague)) {
    return { monthlyBonus: 320_000, competitionLabel: 'UEFA Conference League' };
  }
  if (isInFixtures(state.fixturesCafConfederation)) {
    return { monthlyBonus: 260_000, competitionLabel: 'Copa das Confederações CAF' };
  }
  if (isInFixtures(state.fixturesSulamericana)) {
    return { monthlyBonus: 260_000, competitionLabel: 'CONMEBOL Sul-Americana' };
  }

  return { monthlyBonus: 0, competitionLabel: null };
}

export type CashflowHealthStatus = 'FOLGA' | 'ALERTA' | 'CRITICO';

export interface CashflowHealthXRay {
  currentBalance: number;
  projectedYearEndBalance: number;
  monthlyNet: number;
  healthStatus: CashflowHealthStatus;
  healthLabel: string;
  debtRatioPct: number;
  hasDebtWarning: boolean;
  tvMonthlyBase: number;
  monthsLeftEstimate: number;
}

/**
 * Resumo executivo "Raio-X do Caixa" (mobile-first) com 3 indicadores principais:
 * Saldo Atual, Projeção de Fim de Ano e Saúde do Orçamento.
 */
export function computeCashflowHealthXRay(params: {
  club: Club;
  monthlyNetFixed: number;
  monthlyBroadcastBase: number;
  currentDate?: string;
}): CashflowHealthXRay {
  const { club, monthlyNetFixed, monthlyBroadcastBase, currentDate } = params;
  const currentBalance = club.finances.balance || 0;
  const profile = getClubEconomyProfile(club);

  // Estima quantos meses restam na temporada atual (padrão: 6)
  let monthsLeftEstimate = 6;
  if (currentDate && /^\d{4}-\d{2}-\d{2}$/.test(currentDate)) {
    const month = Number(currentDate.split('-')[1]);
    if (club.division === 'EU') {
      // Temporada europeia termina em maio
      monthsLeftEstimate = month <= 5 ? Math.max(1, 6 - month) : Math.max(1, 18 - month);
    } else {
      // Temporada Jan–Dez
      monthsLeftEstimate = Math.max(1, 13 - month);
    }
  }

  const installments = getInstallmentSummary(club);
  const projectedYearEndBalance = Math.round(
    currentBalance + monthlyNetFixed * monthsLeftEstimate + installments.nextSeasonNet
  );

  const activeLoanPrincipal = club.finances.bankLoan?.principalRemaining || 0;
  const totalDebt = activeLoanPrincipal + installments.totalPayableRemaining;
  const debtRatioPct =
    profile.bankLoanBase > 0 ? Math.min(100, Math.round((totalDebt / profile.bankLoanBase) * 100)) : 0;
  const hasDebtWarning = totalDebt > profile.bankLoanBase * 0.7 || currentBalance < 0;

  let healthStatus: CashflowHealthStatus = 'FOLGA';
  let healthLabel = 'Folga Financeira';

  if (currentBalance < 0 || projectedYearEndBalance < -profile.overdraftLimit * 0.25 || debtRatioPct >= 85) {
    healthStatus = 'CRITICO';
    healthLabel = 'Crítico';
  } else if (projectedYearEndBalance < 0 || monthlyNetFixed < -Math.max(200_000, profile.broadcastBaseBase * 0.5) || hasDebtWarning) {
    healthStatus = 'ALERTA';
    healthLabel = 'Alerta';
  }

  return {
    currentBalance,
    projectedYearEndBalance,
    monthlyNet: monthlyNetFixed,
    healthStatus,
    healthLabel,
    debtRatioPct,
    hasDebtWarning,
    tvMonthlyBase: monthlyBroadcastBase,
    monthsLeftEstimate,
  };
}
