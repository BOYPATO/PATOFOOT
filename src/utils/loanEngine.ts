import {
  Club,
  Player,
  InboxMessage,
  MAX_SQUAD_SIZE,
  PendingTransferDeal,
  TransferHistoryRecord,
} from '../types/game';
import { computeDefaultReleaseClause } from './contractLifecycleEngine';
import { recordFinanceLedgerMutation } from './financialFairPlayEngine';
import { isSplitCalendarClub } from './worldLeaguesEngine';
import { evaluatePlayerClubWillingness } from './transferWillingnessEngine';
import {
  canPlayerShiftOvrInSeason,
  getSeasonalProgressionMultiplier,
} from './clubRatingsEngine';
import { evaluateClubSquadRegistration } from './transferWindowEngine';

export const MAX_SEASON_LOANS_IN = 3;
export const MAX_SEASON_LOANS_OUT = 10;

export interface ClubSeasonLoanCounts {
  seasonYear: number;
  loansInCount: number;
  loansOutCount: number;
  maxLoansIn: number;
  maxLoansOut: number;
  remainingLoansIn: number;
  remainingLoansOut: number;
}

export function resolveClubActiveSeasonYear(
  club: Club | undefined,
  params: {
    currentSeasonYear: number;
    saSeasonYear?: number;
    europeSeasonYear?: number;
  }
): number {
  if (club && isSplitCalendarClub(club)) {
    return params.europeSeasonYear ?? params.currentSeasonYear;
  }
  return params.saSeasonYear ?? params.currentSeasonYear;
}

export function getClubSeasonLoanCounts(params: {
  club?: Club;
  clubId?: string;
  transferHistory?: TransferHistoryRecord[];
  currentSeasonYear: number;
  saSeasonYear?: number;
  europeSeasonYear?: number;
}): ClubSeasonLoanCounts {
  const targetClubId = params.club?.id || params.clubId || '';
  const activeSeasonYear = resolveClubActiveSeasonYear(params.club, params);
  const history = params.transferHistory || [];

  const seasonLoansIn = history.filter(
    (r) =>
      r.category === 'LOAN_IN' &&
      r.toClubId === targetClubId &&
      r.seasonYear === activeSeasonYear
  ).length;

  // Garante que o clube nunca tenha mais de 3 atletas emprestados ativos no elenco simultaneamente (mesmo entre viradas de temporada)
  const activeSquadLoansIn = params.club
    ? params.club.squad.filter((p) => Boolean(p.isLoan)).length
    : 0;
  const loansInCount = Math.max(seasonLoansIn, activeSquadLoansIn);

  const loansOutCount = history.filter(
    (r) =>
      r.category === 'LOAN_OUT' &&
      r.fromClubId === targetClubId &&
      r.seasonYear === activeSeasonYear
  ).length;

  return {
    seasonYear: activeSeasonYear,
    loansInCount,
    loansOutCount,
    maxLoansIn: MAX_SEASON_LOANS_IN,
    maxLoansOut: MAX_SEASON_LOANS_OUT,
    remainingLoansIn: Math.max(0, MAX_SEASON_LOANS_IN - loansInCount),
    remainingLoansOut: Math.max(0, MAX_SEASON_LOANS_OUT - loansOutCount),
  };
}

export interface LoanDurationOption {
  months: 6 | 12;
  rounds: 19 | 38;
  shortLabel: string;
  fullLabel: string;
}

export const LOAN_DURATION_OPTIONS: readonly LoanDurationOption[] = [
  {
    months: 6,
    rounds: 19,
    shortLabel: '6 Meses',
    fullLabel: '6 Meses (Meia Temporada · 19 rodadas)',
  },
  {
    months: 12,
    rounds: 38,
    shortLabel: '1 Ano',
    fullLabel: '1 Ano (Temporada Completa · 38 rodadas)',
  },
] as const;

export function resolveLoanDurationMonths(durationRounds?: number, durationMonths?: 6 | 12): 6 | 12 {
  if (durationMonths === 6 || durationMonths === 12) return durationMonths;
  return (durationRounds ?? 19) <= 20 ? 6 : 12;
}

export function formatLoanDurationLabel(
  roundsRemaining?: number,
  durationMonths?: 6 | 12
): string {
  const months = resolveLoanDurationMonths(roundsRemaining, durationMonths);
  const termText = months === 6 ? '6 meses' : '1 ano';
  if (roundsRemaining !== undefined) {
    return `${termText} (${roundsRemaining}r)`;
  }
  return termText;
}

function parseLoanIsoDate(isoDate?: string): Date | null {
  if (!isoDate || typeof isoDate !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) return null;
  return new Date(Date.UTC(year, month - 1, day));
}

function toLoanIsoDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addLoanCalendarDays(isoDate: string, days: number): string {
  const parsed = parseLoanIsoDate(isoDate);
  if (!parsed) return isoDate;
  parsed.setUTCDate(parsed.getUTCDate() + Math.round(days));
  return toLoanIsoDate(parsed);
}

export function computeLoanEndDate(startDate: string, durationMonths: 6 | 12): string {
  const parsed = parseLoanIsoDate(startDate);
  if (!parsed) return startDate;
  const targetYear = parsed.getUTCFullYear();
  const targetMonthIndex = parsed.getUTCMonth() + durationMonths;
  const originalDay = parsed.getUTCDate();
  const lastDayOfTargetMonth = new Date(
    Date.UTC(targetYear, targetMonthIndex + 1, 0)
  ).getUTCDate();
  const clampedDay = Math.min(originalDay, lastDayOfTargetMonth);
  return toLoanIsoDate(new Date(Date.UTC(targetYear, targetMonthIndex, clampedDay)));
}

export function formatLoanIsoDateBR(isoDate?: string): string {
  const parsed = parseLoanIsoDate(isoDate);
  if (!parsed) return '—';
  const d = String(parsed.getUTCDate()).padStart(2, '0');
  const m = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const y = parsed.getUTCFullYear();
  return `${d}/${m}/${y}`;
}

export function formatLoanIsoDateShortBR(isoDate?: string): string {
  const parsed = parseLoanIsoDate(isoDate);
  if (!parsed) return '—';
  const d = String(parsed.getUTCDate()).padStart(2, '0');
  const m = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const y = String(parsed.getUTCFullYear()).slice(-2);
  return `${d}/${m}/${y}`;
}

export function diffLoanCalendarDays(fromIso: string, toIso: string): number {
  const a = parseLoanIsoDate(fromIso);
  const b = parseLoanIsoDate(toIso);
  if (!a || !b) return 0;
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

export interface LoanPreviewSchedule {
  startDate: string;
  startDateBR: string;
  endDate: string;
  endDateBR: string;
  totalDays: number;
  durationMonths: 6 | 12;
  termLabel: string;
}

export function previewLoanEndDateInfo(
  startDate: string,
  durationRounds?: number,
  durationMonths?: 6 | 12
): LoanPreviewSchedule {
  const months = resolveLoanDurationMonths(durationRounds, durationMonths);
  const endDate = computeLoanEndDate(startDate, months);
  const totalDays = Math.max(1, diffLoanCalendarDays(startDate, endDate));
  return {
    startDate,
    startDateBR: formatLoanIsoDateBR(startDate),
    endDate,
    endDateBR: formatLoanIsoDateBR(endDate),
    totalDays,
    durationMonths: months,
    termLabel: months === 6 ? '6 meses' : '1 ano',
  };
}

export interface LoanScheduleInfo {
  startDate: string;
  startDateBR: string;
  endDate: string;
  endDateBR: string;
  endDateShortBR: string;
  daysRemaining: number;
  daysElapsed: number;
  totalDays: number;
  elapsedPct: number;
  roundsRemaining: number;
  durationMonths: 6 | 12;
  termLabel: string;
  daysLabel: string;
  shortCountdownLabel: string;
  isEndingSoon: boolean;
  isCritical: boolean;
  isEstimated: boolean;
}

export function resolveLoanScheduleInfo(
  player: Player,
  currentDate?: string
): LoanScheduleInfo {
  const durationMonths = resolveLoanDurationMonths(
    player.loanRoundsRemaining,
    player.loanDurationMonths
  );
  const termLabel = durationMonths === 6 ? '6 meses' : '1 ano';
  const defaultRounds = durationMonths === 6 ? 19 : 38;
  const roundsRemaining = Math.max(0, player.loanRoundsRemaining ?? defaultRounds);
  const nominalTotalDays = durationMonths === 6 ? 182 : 365;

  const hasValidCurrentDate = Boolean(parseLoanIsoDate(currentDate));
  const hasExplicitEndDate = Boolean(parseLoanIsoDate(player.loanEndDate));

  let startDate = '';
  let endDate = '';
  let daysRemaining = Math.max(0, Math.round(roundsRemaining * 9.5));
  let totalDays = nominalTotalDays;
  let isEstimated = !hasExplicitEndDate;

  if (hasExplicitEndDate && player.loanEndDate) {
    endDate = player.loanEndDate;
    startDate =
      player.loanStartDate && parseLoanIsoDate(player.loanStartDate)
        ? player.loanStartDate
        : addLoanCalendarDays(endDate, -nominalTotalDays);
    totalDays = Math.max(1, diffLoanCalendarDays(startDate, endDate));
    daysRemaining =
      hasValidCurrentDate && currentDate
        ? Math.max(0, diffLoanCalendarDays(currentDate, endDate))
        : Math.max(0, Math.min(totalDays, Math.round(roundsRemaining * 9.5)));
  } else if (hasValidCurrentDate && currentDate) {
    const estRemainingDays = Math.max(
      roundsRemaining > 0 ? 7 : 0,
      Math.min(nominalTotalDays, Math.round(roundsRemaining * 9.5))
    );
    endDate = addLoanCalendarDays(currentDate, estRemainingDays);
    startDate = addLoanCalendarDays(endDate, -nominalTotalDays);
    totalDays = nominalTotalDays;
    daysRemaining = estRemainingDays;
  }

  const daysElapsed = Math.max(0, Math.min(totalDays, totalDays - daysRemaining));
  const elapsedPct = Math.max(0, Math.min(100, Math.round((daysElapsed / totalDays) * 100)));

  const daysLabel =
    daysRemaining <= 0
      ? 'Encerra hoje'
      : daysRemaining === 1
      ? 'Falta 1 dia'
      : `Faltam ${daysRemaining} dias`;

  const shortCountdownLabel =
    daysRemaining <= 0 ? 'Hoje' : daysRemaining === 1 ? '1 dia' : `${daysRemaining} dias`;

  return {
    startDate,
    startDateBR: formatLoanIsoDateBR(startDate),
    endDate,
    endDateBR: formatLoanIsoDateBR(endDate),
    endDateShortBR: formatLoanIsoDateShortBR(endDate),
    daysRemaining,
    daysElapsed,
    totalDays,
    elapsedPct,
    roundsRemaining,
    durationMonths,
    termLabel,
    daysLabel,
    shortCountdownLabel,
    isEndingSoon: daysRemaining <= 30,
    isCritical: daysRemaining <= 7,
    isEstimated,
  };
}

/**
 * Stamps concrete `loanStartDate` and `loanEndDate` onto legacy saves that have
 * active loans without explicit dates so countdowns remain stable day-to-day.
 */
export function stampMissingLoanDatesOnClubs(clubs: Club[], currentDate: string): Club[] {
  if (!parseLoanIsoDate(currentDate)) return clubs;
  let mutatedAny = false;

  const nextClubs = clubs.map((club) => {
    let clubMutated = false;
    const nextSquad = club.squad.map((p) => {
      if (!p.isLoan) return p;
      if (p.loanEndDate && p.loanStartDate) return p;

      clubMutated = true;
      mutatedAny = true;
      const durationMonths = resolveLoanDurationMonths(p.loanRoundsRemaining, p.loanDurationMonths);
      const nominalDays = durationMonths === 6 ? 182 : 365;
      const roundsRem = Math.max(1, p.loanRoundsRemaining ?? (durationMonths === 6 ? 19 : 38));

      const resolvedEndDate =
        p.loanEndDate && parseLoanIsoDate(p.loanEndDate)
          ? p.loanEndDate
          : addLoanCalendarDays(
              currentDate,
              Math.max(7, Math.min(nominalDays, Math.round(roundsRem * 9.5)))
            );
      const resolvedStartDate =
        p.loanStartDate && parseLoanIsoDate(p.loanStartDate)
          ? p.loanStartDate
          : addLoanCalendarDays(resolvedEndDate, -nominalDays);

      return {
        ...p,
        loanDurationMonths: durationMonths,
        loanStartDate: resolvedStartDate,
        loanEndDate: resolvedEndDate,
      };
    });

    return clubMutated ? { ...club, squad: nextSquad } : club;
  });

  return mutatedAny ? nextClubs : clubs;
}

export function resolvePlayerFullMonthlyWage(player: Player): number {
  if (player.loanOriginalWage && player.loanOriginalWage > 0) {
    return player.loanOriginalWage;
  }
  if (
    player.isLoan &&
    player.loanWageContributionPct !== undefined &&
    player.loanWageContributionPct > 0 &&
    player.loanWageContributionPct < 100
  ) {
    const raw = player.wage / (player.loanWageContributionPct / 100);
    const step = raw < 15_000 ? 500 : 1_000;
    return Math.max(2_000, Math.round(raw / step) * step);
  }
  return Math.max(2_000, player.wage || 12_000);
}

export interface LoanProposalResult {
  accepted: boolean;
  message: string;
  rejectionReason?:
    | 'WAGE_TOO_LOW'
    | 'UNTOUCHABLE_STARTER'
    | 'BUY_OPTION_TOO_LOW'
    | 'LOAN_FEE_LOW'
    | 'INSUFFICIENT_FUNDS'
    | 'SQUAD_FULL'
    | 'LOAN_QUOTA_REACHED'
    | 'PLAYER_REFUSED';
  suggestedWageShare?: number;
  suggestedFee?: number;
  suggestedLoanFee?: number;
}

export interface LoanTermPreview {
  willAccept: boolean;
  chancePct: number;
  label: string;
  tone: 'emerald' | 'amber' | 'rose';
  hint: string;
  minWageShare: number;
  minLoanFee: number;
  minBuyOption?: number;
}

export interface RecommendedLoanTerms {
  durationRounds: 19 | 38;
  wageSharePct: number;
  loanFee: number;
  buyOptionFee: number;
}

/**
 * Computes the minimum fixed buyout option fee a lending club accepts for a player.
 */
export function computeMinimumAcceptableLoanBuyOption(
  player: Player,
  upfrontLoanFee: number = 0,
  isBuyObligation: boolean = false
): number {
  const baseValue = Math.max(40_000, player.marketValue || 150_000);
  let factor = player.isListedForLoan ? 0.9 : 0.96;

  // High-potential U-21 gems command a slight premium to lock a buyout clause
  if (player.age <= 21 && player.overall >= 75 && !player.isListedForLoan) {
    factor = 1.12;
  } else if (player.isStarter && player.overall >= 79) {
    factor = 1.08;
  } else if (player.age >= 31) {
    factor = 0.88;
  }

  // Upfront loan compensation fee gives flexibility on the fixed buyout price
  if (upfrontLoanFee >= baseValue * 0.08) {
    factor = Math.max(0.82, factor - 0.06);
  }

  // Mandatory buy obligation guarantees the permanent sale -> ~12% discount on the fixed buyout fee
  if (isBuyObligation) {
    factor = Math.max(0.74, factor * 0.88);
  }

  const step = baseValue < 250_000 ? 10_000 : 50_000;
  const minFloor = baseValue < 250_000 ? 40_000 : 150_000;
  return Math.max(minFloor, Math.round((baseValue * factor) / step) * step);
}

/**
 * Determina de forma realista se o clube colocou um jogador na vitrine de empréstimos:
 * - Sempre verdadeiro se `player.isListedForLoan` estiver marcado.
 * - Caso contrário, clubes disponibilizam apenas jovens reservas/pouco utilizados
 *   (até 23 anos, fora do time titular, abaixo da média titular ou sem espaço na função),
 *   mantendo o mercado de empréstimos realista e enxuto.
 */
export function isRealisticallyListedForLoanByClub(
  player: Player,
  club: Club
): boolean {
  if (player.isLoan || player.retiringAtSeasonEnd) return false;
  if (player.isListedForLoan) return true;
  if (player.isStarter) return false;
  if (player.age > 23) return false;

  const squad = club.squad || [];
  if (squad.length < 18) return false;

  // Não empresta se o jogador já for o melhor reserva imediato de um setor curto
  const sameRoleCount = squad.filter((p) => p.detailedRole === player.detailedRole).length;
  if (player.position === 'GK' && sameRoleCount <= 2) return false;
  if (player.position !== 'GK' && sameRoleCount <= 2) return false;

  const starters = squad.filter((p) => p.isStarter);
  const avgStarterOvr =
    starters.length > 0
      ? starters.reduce((acc, p) => acc + p.overall, 0) / starters.length
      : 68;

  // Jovens muito novos (<= 21) fora do titular que não são craques absolutos
  if (player.age <= 21 && player.overall <= Math.round(avgStarterOvr - 1)) {
    return true;
  }

  // Jovens de 22–23 anos que são reservas sobressalentes com pouco espaço
  if (player.age <= 23 && player.overall <= Math.round(avgStarterOvr - 3) && sameRoleCount >= 4) {
    return true;
  }

  return false;
}

/**
 * Computes the lending club's minimum wage share & upfront loan fee requirements.
 */
export function computeLoanRequirements(
  player: Player,
  durationRounds: number,
  loanFee: number = 0,
  buyOptionFee?: number,
  isBuyObligation: boolean = false
): {
  isUntouchableStarter: boolean;
  minWageShare: number;
  minLoanFee: number;
  minBuyOption?: number;
} {
  const isUntouchableStarter = Boolean(
    player.isStarter && player.overall >= 83 && !player.isListedForLoan && !isBuyObligation
  );

  const feeStep = player.marketValue < 300_000 ? 10_000 : 50_000;
  const minLoanFee = isUntouchableStarter
    ? Math.max(50_000, Math.round((player.marketValue * 0.16) / feeStep) * feeStep)
    : isBuyObligation && player.isStarter && player.overall >= 83
    ? Math.max(50_000, Math.round((player.marketValue * 0.06) / feeStep) * feeStep)
    : 0;

  let minWageShare = 50;
  if (isUntouchableStarter) {
    minWageShare = 100;
  } else if (player.isListedForLoan) {
    minWageShare = player.age <= 22 ? 25 : 40;
  } else if (player.age <= 21 && !player.isStarter) {
    minWageShare = 25;
  } else if (!player.isStarter && player.overall <= 79) {
    minWageShare = 45;
  } else if (player.overall >= 80) {
    minWageShare = 65;
  }

  // 1-year loans of high-OVR players require slightly firmer wage coverage unless compensated
  if (!isUntouchableStarter && durationRounds >= 30 && player.overall >= 79 && minWageShare < 65) {
    minWageShare = 65;
  }

  if (isBuyObligation && (buyOptionFee ?? 0) > 0) {
    minWageShare = Math.max(20, minWageShare - 15);
  }

  if (!isUntouchableStarter && loanFee >= Math.max(40_000, player.marketValue * 0.08)) {
    minWageShare = Math.max(0, minWageShare - 25);
  }

  const minBuyOption =
    buyOptionFee !== undefined && buyOptionFee > 0
      ? computeMinimumAcceptableLoanBuyOption(player, loanFee, isBuyObligation)
      : undefined;

  return {
    isUntouchableStarter,
    minWageShare,
    minLoanFee,
    minBuyOption,
  };
}

/**
 * Returns optimal ready-to-accept loan terms for quick 1-click negotiation.
 */
export function computeRecommendedLoanTerms(
  player: Player,
  durationRounds: 19 | 38 = 19
): RecommendedLoanTerms {
  const req = computeLoanRequirements(player, durationRounds, 0, player.marketValue);
  const buyOptionFee =
    player.listedLoanBuyOptionFee && player.listedLoanBuyOptionFee > 0
      ? Math.max(
          computeMinimumAcceptableLoanBuyOption(player, req.minLoanFee),
          player.listedLoanBuyOptionFee
        )
      : computeMinimumAcceptableLoanBuyOption(player, req.minLoanFee);

  return {
    durationRounds,
    wageSharePct: req.minWageShare,
    loanFee: req.minLoanFee,
    buyOptionFee,
  };
}

/**
 * Live preview helper for UI negotiation thermometer before submitting a loan bid.
 */
export function previewLoanProposal(
  borrowerClub: Club,
  lendingClub: Club,
  player: Player,
  durationRounds: number,
  wageSharePct: number,
  buyOptionFee?: number,
  loanFee: number = 0,
  seasonLoanContext?: {
    transferHistory?: TransferHistoryRecord[];
    currentSeasonYear: number;
    saSeasonYear?: number;
    europeSeasonYear?: number;
  },
  isBuyObligation: boolean = false
): LoanTermPreview {
  const req = computeLoanRequirements(player, durationRounds, loanFee, buyOptionFee, isBuyObligation);

  if (seasonLoanContext) {
    const counts = getClubSeasonLoanCounts({
      club: borrowerClub,
      ...seasonLoanContext,
    });
    if (counts.loansInCount >= MAX_SEASON_LOANS_IN) {
      return {
        willAccept: false,
        chancePct: 0,
        label: 'Cota de Empréstimos Esgotada',
        tone: 'rose',
        hint: `Limite de ${MAX_SEASON_LOANS_IN} reforços por empréstimo nesta temporada atingido (${counts.loansInCount}/${MAX_SEASON_LOANS_IN}).`,
        minWageShare: req.minWageShare,
        minLoanFee: req.minLoanFee,
        minBuyOption: req.minBuyOption,
      };
    }
  }

  const willingness = evaluatePlayerClubWillingness(borrowerClub, player, {
    dealType: 'LOAN',
    sellerClub: lendingClub,
  });
  if (!willingness.willing) {
    return {
      willAccept: false,
      chancePct: 0,
      label: 'Recusa do Atleta (Nível)',
      tone: 'rose',
      hint:
        willingness.reason ||
        `${player.name} (OVR ${player.overall}) não aceita descer para a divisão/nível do ${borrowerClub.shortName}.`,
      minWageShare: req.minWageShare,
      minLoanFee: req.minLoanFee,
      minBuyOption: req.minBuyOption,
    };
  }

  const regCheck = evaluateClubSquadRegistration(borrowerClub, [], player.age);
  if (!regCheck.allowed) {
    return {
      willAccept: false,
      chancePct: 0,
      label:
        regCheck.reasonCode === 'SENIOR_QUOTA_FULL'
          ? 'Cota +22 Anos Esgotada'
          : 'Elenco Lotado',
      tone: 'rose',
      hint:
        regCheck.reasonMessage ||
        `Limite de ${MAX_SQUAD_SIZE} jogadores atingido (${borrowerClub.squad.length}/${MAX_SQUAD_SIZE}).`,
      minWageShare: req.minWageShare,
      minLoanFee: req.minLoanFee,
      minBuyOption: req.minBuyOption,
    };
  }

  if (borrowerClub.finances.balance < loanFee) {
    return {
      willAccept: false,
      chancePct: 0,
      label: 'Saldo Insuficiente',
      tone: 'rose',
      hint: `Caixa atual (${formatMoney(borrowerClub.finances.balance)}) não cobre taxa de ${formatMoney(loanFee)}.`,
      minWageShare: req.minWageShare,
      minLoanFee: req.minLoanFee,
      minBuyOption: req.minBuyOption,
    };
  }

  const feeOk = loanFee >= req.minLoanFee;
  const wageOk = wageSharePct >= req.minWageShare;
  const buyoutOk = !req.minBuyOption || (buyOptionFee ?? 0) >= req.minBuyOption;

  if (feeOk && wageOk && buyoutOk) {
    return {
      willAccept: true,
      chancePct: 100,
      label: 'Aceite Garantido',
      tone: 'emerald',
      hint: `O ${lendingClub.shortName} aprova estas condições e libera ${player.name}.`,
      minWageShare: req.minWageShare,
      minLoanFee: req.minLoanFee,
      minBuyOption: req.minBuyOption,
    };
  }

  const issues: string[] = [];
  let penalty = 0;

  if (!feeOk) {
    issues.push(`taxa mínima ${formatMoney(req.minLoanFee)}`);
    penalty += 35;
  }
  if (!wageOk) {
    issues.push(`salário mínimo ${req.minWageShare}%`);
    penalty += Math.min(45, Math.max(15, req.minWageShare - wageSharePct));
  }
  if (!buyoutOk && req.minBuyOption) {
    issues.push(`passe fixo mínimo ${formatMoney(req.minBuyOption)}`);
    penalty += 20;
  }

  const chancePct = Math.max(12, 92 - penalty);

  return {
    willAccept: false,
    chancePct,
    label: chancePct >= 55 ? 'Quase Fechado' : 'Abaixo da Pedida',
    tone: chancePct >= 55 ? 'amber' : 'rose',
    hint: `${lendingClub.shortName} pede: ${issues.join(' · ')}.`,
    minWageShare: req.minWageShare,
    minLoanFee: req.minLoanFee,
    minBuyOption: req.minBuyOption,
  };
}

/**
 * Evaluates whether a lending club and player will agree to a loan proposal (6 months or 1 year)
 */
export function evaluateLoanProposal(
  borrowerClub: Club,
  lendingClub: Club,
  player: Player,
  durationRounds: number,
  wageSharePct: number, // 0 to 100%
  buyOptionFee?: number,
  loanFee: number = 0,
  seasonLoanContext?: {
    transferHistory?: TransferHistoryRecord[];
    currentSeasonYear: number;
    saSeasonYear?: number;
    europeSeasonYear?: number;
  },
  isBuyObligation: boolean = false
): LoanProposalResult {
  if (seasonLoanContext) {
    const counts = getClubSeasonLoanCounts({
      club: borrowerClub,
      ...seasonLoanContext,
    });
    if (counts.loansInCount >= MAX_SEASON_LOANS_IN) {
      return {
        accepted: false,
        message: `Limite de ${MAX_SEASON_LOANS_IN} jogadores contratados por empréstimo na temporada atingido (${counts.loansInCount}/${MAX_SEASON_LOANS_IN}).`,
        rejectionReason: 'LOAN_QUOTA_REACHED',
      };
    }
  }

  const willingness = evaluatePlayerClubWillingness(borrowerClub, player, {
    dealType: 'LOAN',
    sellerClub: lendingClub,
  });
  if (!willingness.willing) {
    return {
      accepted: false,
      message:
        willingness.reason ||
        `${player.name} (OVR ${player.overall}) recusou o empréstimo por considerar o ${borrowerClub.shortName} abaixo do seu patamar atual.`,
      rejectionReason: 'PLAYER_REFUSED',
    };
  }

  const regCheck = evaluateClubSquadRegistration(borrowerClub, [], player.age);
  if (!regCheck.allowed) {
    return {
      accepted: false,
      message:
        regCheck.reasonMessage ||
        `Seu elenco atingiu o limite máximo de ${MAX_SQUAD_SIZE} jogadores (${borrowerClub.squad.length}/${MAX_SQUAD_SIZE}). Venda ou empreste um atleta antes de fechar novos empréstimos.`,
      rejectionReason: 'SQUAD_FULL',
    };
  }

  if (borrowerClub.finances.balance < loanFee) {
    return {
      accepted: false,
      message: `Seu clube não possui fundos suficientes para pagar a taxa de empréstimo de ${formatMoney(loanFee)}. Saldo: ${formatMoney(borrowerClub.finances.balance)}.`,
      rejectionReason: 'INSUFFICIENT_FUNDS',
    };
  }

  const req = computeLoanRequirements(player, durationRounds, loanFee, buyOptionFee, isBuyObligation);

  // Case 1: Indispensable key starter
  if (req.isUntouchableStarter && (loanFee < req.minLoanFee || wageSharePct < 100)) {
    return {
      accepted: false,
      message: `O ${lendingClub.name} recusou a cessão de ${player.name}. Por ser titular absoluto (OVR ${player.overall}), só aceitam liberá-lo com 100% dos salários pagos e taxa à vista de ${formatMoney(req.minLoanFee)}.`,
      rejectionReason: 'UNTOUCHABLE_STARTER',
      suggestedWageShare: 100,
      suggestedLoanFee: req.minLoanFee,
    };
  }

  // Case 2: Wage contribution check
  if (wageSharePct < req.minWageShare) {
    return {
      accepted: false,
      message: `O ${lendingClub.name} exige que seu clube assuma pelo menos ${req.minWageShare}% dos vencimentos mensais de ${player.name}.`,
      rejectionReason: 'WAGE_TOO_LOW',
      suggestedWageShare: req.minWageShare,
    };
  }

  // Case 3: Fixed Buy Option Clause Validation
  if (buyOptionFee !== undefined && buyOptionFee > 0 && req.minBuyOption && buyOptionFee < req.minBuyOption) {
    return {
      accepted: false,
      message: `O ${lendingClub.name} recusou fixar a opção de compra em ${formatMoney(buyOptionFee)}. A diretoria aceita cravar o passe fixo por a partir de ${formatMoney(req.minBuyOption)}.`,
      rejectionReason: 'BUY_OPTION_TOO_LOW',
      suggestedFee: req.minBuyOption,
    };
  }

  const termLabel = durationRounds <= 20 ? '6 meses (19 rodadas)' : '1 ano (38 rodadas)';
  const clauseSuffix =
    buyOptionFee && buyOptionFee > 0
      ? isBuyObligation
        ? ` e obrigação de compra fixada em ${formatMoney(buyOptionFee)}`
        : ` e opção de compra fixada em ${formatMoney(buyOptionFee)}`
      : ' sem opção de compra fixada';

  return {
    accepted: true,
    message: `Acordo fechado! O ${lendingClub.name} aceitou emprestar ${player.name} por ${termLabel} (${wageSharePct}% salarial pago pelo ${borrowerClub.shortName}${clauseSuffix}).`,
  };
}

/**
 * Negotiates or updates a fixed buyout option clause on an already active loaned-in player.
 */
export function negotiateActiveLoanBuyOption(
  userClub: Club,
  lendingClub: Club,
  player: Player,
  proposedBuyOptionFee: number
): {
  accepted: boolean;
  message: string;
  suggestedFee?: number;
  updatedPlayer?: Player;
} {
  if (!player.isLoan) {
    return {
      accepted: false,
      message: `${player.name} já pertence em definitivo ao elenco do ${userClub.shortName}.`,
    };
  }

  const cleanProposal = Math.max(100000, Math.round(proposedBuyOptionFee / 50000) * 50000);
  const minAcceptable = computeMinimumAcceptableLoanBuyOption(
    player,
    player.loanFeePaid || 0
  );

  // If player already has a fixed clause, lending club only lowers it down to minAcceptable
  if (cleanProposal < minAcceptable) {
    return {
      accepted: false,
      message: `A diretoria do ${lendingClub.name} recusou fixar o passe de ${player.name} em ${formatMoney(cleanProposal)}. Contraproposta oficial: ${formatMoney(minAcceptable)}.`,
      suggestedFee: minAcceptable,
    };
  }

  const updatedPlayer: Player = {
    ...player,
    loanBuyOptionFee: cleanProposal,
  };

  return {
    accepted: true,
    message: `Aditivo contratual assinado com o ${lendingClub.name}! A opção de compra de ${player.name} foi fixada em ${formatMoney(cleanProposal)}.`,
    updatedPlayer,
  };
}

/**
 * Shared internal loan settlement engine supporting both round progression
 * and exact calendar-date expiration checks.
 */
function settleLoansInternal(
  allClubs: Club[],
  userClubId: string,
  currentRound: number,
  currentDate: string,
  currentSeasonYear: number | undefined,
  mode: 'ROUND' | 'DATE_ONLY'
): {
  updatedClubs: Club[];
  loanNotifications: InboxMessage[];
  buyoutTransferRecords: TransferHistoryRecord[];
} {
  if (mode === 'DATE_ONLY') {
    const hasDateExpiredLoan = allClubs.some((c) =>
      c.squad.some((p) => p.isLoan && Boolean(p.loanEndDate) && currentDate >= (p.loanEndDate as string))
    );
    if (!hasDateExpiredLoan) {
      return {
        updatedClubs: allClubs,
        loanNotifications: [],
        buyoutTransferRecords: [],
      };
    }
  }

  const loanNotifications: InboxMessage[] = [];
  const buyoutTransferRecords: TransferHistoryRecord[] = [];
  const clubsMap = new Map<string, Club>(
    allClubs.map((c) => [c.id, { ...c, finances: { ...c.finances }, squad: [...c.squad] }])
  );

  const userClubInit = clubsMap.get(userClubId);
  const returningPlayersToParent: Array<{
    player: Player;
    targetClubId: string;
    sourceClubId: string;
  }> = [];

  let userBuyoutIncomeEarned = 0;

  // 1. Iterate all clubs and players to update/expire active loans
  clubsMap.forEach((club, clubId) => {
    const updatedSquad: Player[] = [];
    let clubBuyoutExpense = 0;

    club.squad.forEach((player) => {
      if (player.isLoan && (player.loanRoundsRemaining !== undefined || player.loanEndDate !== undefined)) {
        const parentId = player.loanParentClubId;
        const isUserOwnedLoan = parentId === userClubId && clubId !== userClubId;
        const isCpuToCpuLoan = Boolean(parentId && parentId !== userClubId && clubId !== userClubId);

        const currentRoundsRem = player.loanRoundsRemaining ?? (player.loanDurationMonths === 12 ? 38 : 19);
        const rawDecrementedRounds = mode === 'ROUND' ? currentRoundsRem - 1 : currentRoundsRem;

        // Simulate game time, stats, ratings, and evolution for players loaned out to CPU clubs only on round ticks
        if (mode === 'ROUND' && (isUserOwnedLoan || isCpuToCpuLoan)) {
          const playedThisWeek = Math.random() < (player.isStarter ? 0.9 : 0.72);
          const scoredGoal =
            playedThisWeek &&
            (player.position === 'FW'
              ? Math.random() < 0.34
              : player.position === 'MF'
              ? Math.random() < 0.14
              : player.position === 'DF'
              ? Math.random() < 0.04
              : false);
          const gotAssist =
            playedThisWeek &&
            (player.position === 'MF'
              ? Math.random() < 0.24
              : player.position === 'FW'
              ? Math.random() < 0.18
              : player.position === 'DF'
              ? Math.random() < 0.08
              : false);
          const matchRating = playedThisWeek
            ? Math.min(
                9.2,
                Math.max(
                  5.6,
                  Number(
                    (
                      6.35 +
                      (player.overall - 70) * 0.02 +
                      (scoredGoal ? 0.85 : 0) +
                      (gotAssist ? 0.55 : 0) +
                      (Math.random() - 0.45) * 0.9
                    ).toFixed(1)
                  )
                )
              )
            : 0;

          const newMatches = player.matches + (playedThisWeek ? 1 : 0);
          const newGoals = player.goals + (scoredGoal ? 1 : 0);
          const newAssists = (player.assists || 0) + (gotAssist ? 1 : 0);
          const prevRatingTotal =
            player.matches > 0 && player.ratingAverage > 0
              ? player.ratingAverage * player.matches
              : 0;
          const newRatingAverage =
            playedThisWeek && newMatches > 0
              ? Number(((prevRatingTotal + matchRating) / newMatches).toFixed(2))
              : player.ratingAverage;
          const newLoanMatches = (player.loanMatchesPlayed || 0) + (playedThisWeek ? 1 : 0);
          const newLoanGoals = (player.loanGoals || 0) + (scoredGoal ? 1 : 0);
          const newLoanAssists = (player.loanAssists || 0) + (gotAssist ? 1 : 0);
          const newLoanRatingSum = Number(((player.loanRatingSum || 0) + matchRating).toFixed(1));
          const startOvr = player.loanStartOverall ?? player.overall;

          let newOverall = player.overall;
          let newEvolutions = player.evolutionsCount || 0;
          const upSeasonMult = getSeasonalProgressionMultiplier(player, 'UP');
          const baseLoanXp = playedThisWeek
            ? player.age <= 21
              ? 1.4
              : player.age <= 24
              ? 0.9
              : player.age <= 28
              ? 0.45
              : 0.15
            : player.age <= 21
            ? 0.25
            : 0.1;
          let newProgress =
            Math.round(((player.trainingProgress || 0) + baseLoanXp * upSeasonMult) * 10) / 10;
          if (
            newProgress >= 100 &&
            newOverall < (player.potential || 90) &&
            canPlayerShiftOvrInSeason(player, 'UP')
          ) {
            newOverall += 1;
            newEvolutions += 1;
            newProgress = Math.max(0, Math.round((newProgress - 100) * 10) / 10);
            if (isUserOwnedLoan) {
              loanNotifications.push({
                id: `msg_loan_evolve_${player.id}_${currentRound}`,
                title: `⭐ Evolução no Empréstimo: ${player.name}`,
                message: `Emprestado ao ${club.name}, ${player.name} ganhou rodagem em campo e evoluiu sua força para OVR ${newOverall}!`,
                date: currentDate,
                round: currentRound,
                read: false,
                type: 'LOAN',
              });
            }
          } else {
            newProgress = Math.min(99, newProgress);
          }

          player = {
            ...player,
            matches: newMatches,
            goals: newGoals,
            assists: newAssists,
            ratingAverage: newRatingAverage,
            lastMatchRating: playedThisWeek ? matchRating : player.lastMatchRating,
            loanStartOverall: startOvr,
            loanMatchesPlayed: newLoanMatches,
            loanGoals: newLoanGoals,
            loanAssists: newLoanAssists,
            loanRatingSum: newLoanRatingSum,
            overall: newOverall,
            evolutionsCount: newEvolutions,
            trainingProgress: newProgress,
          };
        }

        const hasExplicitEndDate = Boolean(player.loanEndDate && parseLoanIsoDate(player.loanEndDate));
        const isExpired = hasExplicitEndDate
          ? currentDate >= (player.loanEndDate as string)
          : mode === 'ROUND' && rawDecrementedRounds <= 0;

        if (isExpired) {
          const parentClubObj = parentId ? clubsMap.get(parentId) : undefined;
          const fixedBuyout = player.loanBuyOptionFee;

          // 1. Mandatory Buy Obligation (user OR CPU) triggers automatically at loan expiration
          const triggersMandatoryBuyout = Boolean(
            parentId &&
              parentClubObj &&
              player.loanBuyObligation &&
              fixedBuyout !== undefined &&
              fixedBuyout > 0
          );

          // 2. Optional CPU Buyout
          const cpuExercisesBuyout =
            !triggersMandatoryBuyout &&
            Boolean(parentId && parentClubObj) &&
            clubId !== userClubId &&
            fixedBuyout !== undefined &&
            fixedBuyout > 0 &&
            club.finances.balance - clubBuyoutExpense >= fixedBuyout * (parentId === userClubId ? 0.75 : 1.15) &&
            (player.matches >= 5 || (player.evolutionsCount || 0) >= 1) &&
            Math.random() < (parentId === userClubId ? 0.65 : 0.38);

          if ((triggersMandatoryBuyout || cpuExercisesBuyout) && fixedBuyout && parentId && parentClubObj) {
            const fullWage = resolvePlayerFullMonthlyWage(player);
            clubBuyoutExpense += fixedBuyout;
            if (parentId === userClubId) {
              userBuyoutIncomeEarned += fixedBuyout;
            } else {
              // Credit CPU parent club for the buyout fee
              clubsMap.set(parentId, {
                ...parentClubObj,
                finances: {
                  ...parentClubObj.finances,
                  balance: parentClubObj.finances.balance + fixedBuyout,
                  totalIncomeSeason: parentClubObj.finances.totalIncomeSeason + fixedBuyout,
                },
              });
            }

            const permanentlyBoughtPlayer: Player = {
              ...player,
              wage: fullWage,
              contractYears: 3,
              releaseClause: computeDefaultReleaseClause({ ...player, wage: fullWage }),
              isLoan: false,
              loanParentClubId: undefined,
              loanCurrentClubId: undefined,
              loanRoundsRemaining: undefined,
              loanDurationMonths: undefined,
              loanStartDate: undefined,
              loanEndDate: undefined,
              loanWageContributionPct: undefined,
              loanOriginalWage: undefined,
              loanBuyOptionFee: undefined,
              loanBuyObligation: undefined,
              loanObligationMinMatches: undefined,
              loanMatchesPlayed: undefined,
              loanFeePaid: undefined,
            };
            updatedSquad.push(permanentlyBoughtPlayer);

            if (clubId === userClubId) {
              loanNotifications.push({
                id: `msg_user_obligation_buyout_${player.id}_${currentDate}_${currentRound}`,
                title: `✅ Obrigação de Compra Cumprida: ${player.name}!`,
                message: `Ao fim do empréstimo (${formatLoanIsoDateBR(currentDate)}), a cláusula de obrigação de compra de ${player.name} (${player.detailedRole}, OVR ${player.overall}) foi executada automaticamente por ${formatMoney(fixedBuyout)} junto ao ${parentClubObj.name}. O atleta agora pertence em definitivo ao ${userClubInit?.name || 'seu clube'} (3 anos)!`,
                date: currentDate,
                round: currentRound,
                read: false,
                type: 'TRANSFER',
              });
            } else if (parentId === userClubId) {
              loanNotifications.push({
                id: `msg_cpu_buyout_${player.id}_${currentDate}_${currentRound}`,
                title: `💰 ${triggersMandatoryBuyout ? 'Obrigação' : 'Opção'} de Compra Exercida pelo ${club.shortName}: ${player.name}!`,
                message: `Ao término do empréstimo (${formatLoanIsoDateBR(currentDate)}), o ${club.name} acionou oficialmente a cláusula de compra fixada em ${formatMoney(fixedBuyout)} e adquiriu ${player.name} (${player.detailedRole}, OVR ${player.overall}) em definitivo! O valor já entrou nos cofres do ${userClubInit?.name || 'seu clube'}.`,
                date: currentDate,
                round: currentRound,
                read: false,
                type: 'TRANSFER',
              });
            }

            buyoutTransferRecords.push({
              id: `tr_buyout_${Date.now()}_${player.id}`,
              playerId: player.id,
              playerName: player.name,
              playerRole: player.detailedRole,
              playerOverall: player.overall,
              playerAge: player.age,
              fromClubId: parentId,
              fromClubName: parentId === userClubId ? userClubInit?.name || 'Seu Clube' : parentClubObj.name,
              toClubId: club.id,
              toClubName: club.name,
              fee: fixedBuyout,
              wage: fullWage,
              date: currentDate,
              round: currentRound,
              seasonYear: currentSeasonYear || Number(currentDate.slice(0, 4)) || 2027,
              category: 'BUY_OPTION',
              direction: clubId === userClubId ? 'IN' : parentId === userClubId ? 'OUT' : 'CPU',
              notes: triggersMandatoryBuyout
                ? `Obrigação de compra cumprida (${club.shortName})`
                : `Opção de compra exercida pelo ${club.shortName}`,
            });
          } else if (parentId && parentClubObj) {
            // Loan expired without buyout -> return to parent club with full wage restored
            const fullWage = resolvePlayerFullMonthlyWage(player);
            returningPlayersToParent.push({
              player: {
                ...player,
                wage: fullWage,
                isLoan: false,
                loanParentClubId: undefined,
                loanCurrentClubId: undefined,
                loanRoundsRemaining: undefined,
                loanDurationMonths: undefined,
                loanStartDate: undefined,
                loanEndDate: undefined,
                loanWageContributionPct: undefined,
                loanOriginalWage: undefined,
                loanBuyOptionFee: undefined,
                loanBuyObligation: undefined,
                loanObligationMinMatches: undefined,
                loanMatchesPlayed: undefined,
                loanFeePaid: undefined,
                isStarter: false,
                isSubstitute: true,
              },
              targetClubId: parentId,
              sourceClubId: clubId,
            });

            if (clubId === userClubId) {
              loanNotifications.push({
                id: `msg_loan_exp_borrowed_${player.id}_${currentDate}_${currentRound}`,
                title: `📅 Fim de Empréstimo: ${player.name}`,
                message: `O contrato de empréstimo de ${player.name} com o ${userClubInit?.name || 'seu clube'} chegou ao fim em ${formatLoanIsoDateBR(currentDate)}. O jogador retornou ao elenco do ${parentClubObj.name}.`,
                date: currentDate,
                round: currentRound,
                read: false,
                type: 'LOAN',
              });
            } else if (parentId === userClubId) {
              loanNotifications.push({
                id: `msg_loan_exp_returned_${player.id}_${currentDate}_${currentRound}`,
                title: `🔙 Retorno de Empréstimo: ${player.name}`,
                message: `O atleta ${player.name} concluiu seu período de empréstimo com o ${club.name} em ${formatLoanIsoDateBR(currentDate)} e está oficialmente reintegrado ao elenco do ${userClubInit?.name}!`,
                date: currentDate,
                round: currentRound,
                read: false,
                type: 'LOAN',
              });
            }
          } else {
            // Safety fallback if parent club no longer exists: keep as permanent player
            updatedSquad.push({
              ...player,
              wage: resolvePlayerFullMonthlyWage(player),
              isLoan: false,
              loanParentClubId: undefined,
              loanCurrentClubId: undefined,
              loanRoundsRemaining: undefined,
              loanDurationMonths: undefined,
              loanStartDate: undefined,
              loanEndDate: undefined,
              loanWageContributionPct: undefined,
              loanOriginalWage: undefined,
              loanBuyOptionFee: undefined,
              loanBuyObligation: undefined,
              loanObligationMinMatches: undefined,
              loanMatchesPlayed: undefined,
              loanFeePaid: undefined,
            });
          }
        } else {
          // Keep active loan; if governed by explicit end date, prevent roundsRemaining from dropping below 1 before end date
          const nextRoundsRemaining = hasExplicitEndDate
            ? Math.max(1, rawDecrementedRounds)
            : rawDecrementedRounds;
          updatedSquad.push({
            ...player,
            loanRoundsRemaining: nextRoundsRemaining,
          });
        }
      } else {
        updatedSquad.push(player);
      }
    });

    // If a departing loaned starter left this club with < 11 starters, promote best available reserve
    let balancedSquad = updatedSquad;
    const starterCount = balancedSquad.filter((p) => p.isStarter).length;
    if (starterCount < 11 && balancedSquad.length >= 11) {
      const usedSlots = new Set(
        balancedSquad.filter((p) => p.isStarter && p.pitchSlot !== undefined).map((p) => p.pitchSlot as number)
      );
      const freeSlots: number[] = [];
      for (let s = 0; s < 11; s++) {
        if (!usedSlots.has(s)) freeSlots.push(s);
      }
      const needCount = 11 - starterCount;
      const hasGkStarter = balancedSquad.some((p) => p.isStarter && p.position === 'GK');
      const candidates = [...balancedSquad]
        .filter((p) => !p.isStarter)
        .sort((a, b) => {
          if (!hasGkStarter && a.position === 'GK' && b.position !== 'GK') return -1;
          if (!hasGkStarter && b.position === 'GK' && a.position !== 'GK') return 1;
          return b.overall - a.overall;
        })
        .slice(0, needCount);
      const promoMap = new Map<string, number>();
      candidates.forEach((cand, idx) => promoMap.set(cand.id, freeSlots[idx] ?? idx));
      balancedSquad = balancedSquad.map((p) => {
        const slot = promoMap.get(p.id);
        return slot !== undefined
          ? { ...p, isStarter: true, isSubstitute: false, pitchSlot: slot }
          : p;
      });
    }

    clubsMap.set(clubId, {
      ...club,
      finances:
        clubBuyoutExpense > 0
          ? {
              ...club.finances,
              balance: club.finances.balance - clubBuyoutExpense,
              totalExpensesSeason: club.finances.totalExpensesSeason + clubBuyoutExpense,
            }
          : club.finances,
      squad: balancedSquad,
    });
  });

  if (userBuyoutIncomeEarned > 0) {
    const latestUserClub = clubsMap.get(userClubId);
    if (latestUserClub) {
      clubsMap.set(userClubId, {
        ...latestUserClub,
        finances: recordFinanceLedgerMutation(latestUserClub.finances, {
          date: currentDate,
          category: 'TRANSFERS_IN',
          type: 'INCOME',
          amount: userBuyoutIncomeEarned,
          description: `Opção de compra exercida por clube parceiro`,
          applyToBalance: true,
        }),
      });
    }
  }

  // 2. Put returning players back into their parent clubs (never silently dropping returning user players)
  returningPlayersToParent.forEach(({ player, targetClubId }) => {
    const targetClub = clubsMap.get(targetClubId);
    if (targetClub) {
      if (targetClub.squad.some((p) => p.id === player.id)) {
        return;
      }
      let baseSquad = [...targetClub.squad];
      if (targetClubId !== userClubId && baseSquad.length >= MAX_SQUAD_SIZE) {
        const trimCandidate =
          [...baseSquad]
            .filter((p) => !p.isStarter && !p.isLoan)
            .sort((a, b) => a.overall - b.overall)[0] ||
          [...baseSquad]
            .filter((p) => !p.isStarter)
            .sort((a, b) => a.overall - b.overall)[0];
        if (trimCandidate) {
          baseSquad = baseSquad.filter((p) => p.id !== trimCandidate.id);
        }
      }
      const usedNums = new Set(baseSquad.map((p) => p.squadNumber));
      let newSquadNumber = player.squadNumber || 12;
      while (usedNums.has(newSquadNumber) && newSquadNumber < 99) {
        newSquadNumber++;
      }
      const returnedPlayer: Player = {
        ...player,
        squadNumber: newSquadNumber,
        isStarter: false,
        isSubstitute: baseSquad.filter((p) => !p.isStarter && p.isSubstitute).length < 11,
        pitchSlot: undefined,
      };
      const nextSquad =
        targetClubId === userClubId
          ? [...baseSquad, returnedPlayer]
          : [...baseSquad, returnedPlayer].slice(0, MAX_SQUAD_SIZE);
      clubsMap.set(targetClubId, {
        ...targetClub,
        squad: nextSquad,
      });
    }
  });

  return {
    updatedClubs: Array.from(clubsMap.values()),
    loanNotifications,
    buyoutTransferRecords,
  };
}

/**
 * Processes weekly/round progression for all active loans:
 * - Simulates development and matches for players loaned out by the user
 * - Decrements loan duration and checks exact loanEndDate expiration
 * - Allows CPU clubs to exercise active fixed buyout options (`loanBuyOptionFee`) at loan end
 * - Automatically returns expired loan players to their parent clubs
 */
export function processRoundLoans(
  allClubs: Club[],
  userClubId: string,
  currentRound: number,
  currentDate: string,
  currentSeasonYear?: number
): {
  updatedClubs: Club[];
  loanNotifications: InboxMessage[];
  buyoutTransferRecords: TransferHistoryRecord[];
} {
  return settleLoansInternal(allClubs, userClubId, currentRound, currentDate, currentSeasonYear, 'ROUND');
}

/**
 * Fast-path daily calendar check that immediately expires loans whose `loanEndDate`
 * has been reached or passed on non-match calendar advances.
 */
export function processDateExpiredLoans(
  allClubs: Club[],
  userClubId: string,
  currentRound: number,
  currentDate: string,
  currentSeasonYear?: number
): {
  updatedClubs: Club[];
  loanNotifications: InboxMessage[];
  buyoutTransferRecords: TransferHistoryRecord[];
} {
  return settleLoansInternal(allClubs, userClubId, currentRound, currentDate, currentSeasonYear, 'DATE_ONLY');
}

/**
 * Triggers the buyout clause to permanently acquire a player on loan, with user-chosen contract length (1..5 years)
 */
export function executeBuyOption(
  userClub: Club,
  lendingClub: Club,
  player: Player,
  contractYears: number = 3,
  agreedPermanentWage?: number,
  currentDate?: string
): {
  updatedUserClub: Club;
  updatedLendingClub: Club;
  permanentWage: number;
  contractYears: number;
  success: boolean;
  message: string;
} {
  const buyoutFee = player.loanBuyOptionFee || player.marketValue;
  const safeYears = Math.max(1, Math.min(5, Math.round(contractYears || 3)));
  const fullBaseWage = resolvePlayerFullMonthlyWage(player);
  const permanentWage =
    agreedPermanentWage && agreedPermanentWage > 0
      ? Math.round(agreedPermanentWage / 1000) * 1000
      : fullBaseWage;

  if (userClub.finances.balance < buyoutFee) {
    return {
      updatedUserClub: userClub,
      updatedLendingClub: lendingClub,
      permanentWage,
      contractYears: safeYears,
      success: false,
      message: `Saldo insuficiente! Seu clube possui ${formatMoney(userClub.finances.balance)}, mas o valor da opção de compra é de ${formatMoney(buyoutFee)}.`,
    };
  }

  // Validate player wage acceptance if custom wage was proposed
  const minPlayerWage = Math.round((fullBaseWage * 0.95) / 1000) * 1000;
  if (permanentWage < minPlayerWage) {
    return {
      updatedUserClub: userClub,
      updatedLendingClub: lendingClub,
      permanentWage,
      contractYears: safeYears,
      success: false,
      message: `O estafe de ${player.name} exige pelo menos ${formatMoney(minPlayerWage)}/mês de salário integral para assinar em definitivo.`,
    };
  }

  const updatedUserFinances = recordFinanceLedgerMutation(userClub.finances, {
    date: currentDate || new Date().toISOString().slice(0, 10),
    category: 'TRANSFERS_OUT',
    type: 'EXPENSE',
    amount: buyoutFee,
    description: `Compra definitiva (opção): ${player.name} (${lendingClub.shortName})`,
    applyToBalance: true,
  });

  const updatedLendingFinances = {
    ...lendingClub.finances,
    balance: lendingClub.finances.balance + buyoutFee,
    totalIncomeSeason: lendingClub.finances.totalIncomeSeason + buyoutFee,
  };

  const permanentPlayer: Player = {
    ...player,
    wage: permanentWage,
    isLoan: false,
    loanParentClubId: undefined,
    loanCurrentClubId: undefined,
    loanRoundsRemaining: undefined,
    loanDurationMonths: undefined,
    loanStartDate: undefined,
    loanEndDate: undefined,
    loanWageContributionPct: undefined,
    loanOriginalWage: undefined,
    loanBuyOptionFee: undefined,
    loanBuyObligation: undefined,
    loanObligationMinMatches: undefined,
    loanMatchesPlayed: undefined,
    loanFeePaid: undefined,
    contractYears: safeYears,
    releaseClause: computeDefaultReleaseClause({
      ...player,
      wage: permanentWage,
    }),
    morale: 'Excelente',
  };

  const updatedUserSquad = userClub.squad.map((p) =>
    p.id === player.id ? permanentPlayer : p
  );

  return {
    updatedUserClub: {
      ...userClub,
      finances: updatedUserFinances,
      squad: updatedUserSquad,
    },
    updatedLendingClub: {
      ...lendingClub,
      finances: updatedLendingFinances,
    },
    permanentWage,
    contractYears: safeYears,
    success: true,
    message: `Opção de compra exercida com sucesso! ${player.name} assinou contrato definitivo de ${safeYears} ${safeYears === 1 ? 'ano' : 'anos'} com o ${userClub.name} por ${formatMoney(buyoutFee)} (salário de ${formatMoney(permanentWage)}/mês)!`,
  };
}

/**
 * Returns a loaned-in player early to the parent club
 */
export function terminateLoan(
  userClub: Club,
  lendingClub: Club,
  player: Player
): {
  updatedUserClub: Club;
  updatedLendingClub: Club;
} {
  const fullWage = resolvePlayerFullMonthlyWage(player);

  // Remove loaned-in player from userClub and auto-promote a reserve if they were a starter
  let nextUserSquad = userClub.squad.filter((p) => p.id !== player.id);
  if (player.isStarter && nextUserSquad.filter((p) => p.isStarter).length < 11) {
    const replacement =
      nextUserSquad
        .filter((p) => !p.isStarter && p.detailedRole === player.detailedRole && p.injuryWeeks === 0)
        .sort((a, b) => b.overall - a.overall)[0] ||
      nextUserSquad
        .filter((p) => !p.isStarter && p.position === player.position && p.injuryWeeks === 0)
        .sort((a, b) => b.overall - a.overall)[0] ||
      nextUserSquad
        .filter((p) => !p.isStarter && p.injuryWeeks === 0)
        .sort((a, b) => b.overall - a.overall)[0] ||
      nextUserSquad.filter((p) => !p.isStarter).sort((a, b) => b.overall - a.overall)[0];
    if (replacement) {
      nextUserSquad = nextUserSquad.map((p) =>
        p.id === replacement.id
          ? { ...p, isStarter: true, isSubstitute: false, pitchSlot: player.pitchSlot }
          : p
      );
    }
  }

  // Safely reintegrate into lendingClub without dropping the returned player if at MAX_SQUAD_SIZE
  let lendingBaseSquad = lendingClub.squad.filter((p) => p.id !== player.id);
  if (lendingBaseSquad.length >= MAX_SQUAD_SIZE) {
    const trimCandidate =
      [...lendingBaseSquad]
        .filter((p) => !p.isStarter && !p.isLoan)
        .sort((a, b) => a.overall - b.overall)[0] ||
      [...lendingBaseSquad]
        .filter((p) => !p.isStarter)
        .sort((a, b) => a.overall - b.overall)[0];
    if (trimCandidate) {
      lendingBaseSquad = lendingBaseSquad.filter((p) => p.id !== trimCandidate.id);
    }
  }

  const usedNums = new Set(lendingBaseSquad.map((p) => p.squadNumber));
  let newSquadNumber = player.squadNumber || 12;
  while (usedNums.has(newSquadNumber) && newSquadNumber < 99) {
    newSquadNumber++;
  }

  const cleanPlayer: Player = {
    ...player,
    wage: fullWage,
    squadNumber: newSquadNumber,
    isLoan: false,
    loanParentClubId: undefined,
    loanCurrentClubId: undefined,
    loanRoundsRemaining: undefined,
    loanDurationMonths: undefined,
    loanStartDate: undefined,
    loanEndDate: undefined,
    loanWageContributionPct: undefined,
    loanOriginalWage: undefined,
    loanBuyOptionFee: undefined,
    loanBuyObligation: undefined,
    loanObligationMinMatches: undefined,
    loanMatchesPlayed: undefined,
    loanFeePaid: undefined,
    isStarter: false,
    isSubstitute: lendingBaseSquad.filter((p) => !p.isStarter && p.isSubstitute).length < 11,
    pitchSlot: undefined,
  };

  return {
    updatedUserClub: {
      ...userClub,
      squad: nextUserSquad,
    },
    updatedLendingClub: {
      ...lendingClub,
      squad: [...lendingBaseSquad, cleanPlayer].slice(0, MAX_SQUAD_SIZE),
    },
  };
}

function clearLoanFieldsOnPlayer(player: Player, fullWage: number): Player {
  return {
    ...player,
    wage: fullWage,
    isLoan: false,
    loanParentClubId: undefined,
    loanCurrentClubId: undefined,
    loanRoundsRemaining: undefined,
    loanDurationMonths: undefined,
    loanStartDate: undefined,
    loanEndDate: undefined,
    loanWageContributionPct: undefined,
    loanOriginalWage: undefined,
    loanBuyOptionFee: undefined,
    loanBuyObligation: undefined,
    loanObligationMinMatches: undefined,
    loanMatchesPlayed: undefined,
    loanStartOverall: undefined,
    loanGoals: undefined,
    loanAssists: undefined,
    loanRatingSum: undefined,
    loanFeePaid: undefined,
  };
}

export interface LoanedOutPlayerReport {
  player: Player;
  destinationClub: Club;
  matches: number;
  goals: number;
  assists: number;
  avgRating: number | null;
  ovrDelta: number;
  playingStatus: 'TITULAR' | 'ROTACAO' | 'SEM_ESPACO';
  estimatedBuyOffer: number;
  destinationCanAffordBuyout: boolean;
}

/**
 * Returns every player currently loaned OUT by `parentClubId` to other clubs,
 * with live performance stats, average rating, OVR delta, and buyout interest indicators.
 */
export function getLoanedOutPlayersForClub(
  allClubs: Club[],
  parentClubId: string
): LoanedOutPlayerReport[] {
  const reports: LoanedOutPlayerReport[] = [];

  for (const club of allClubs) {
    if (club.id === parentClubId) continue;
    for (const player of club.squad) {
      if (!player.isLoan || player.loanParentClubId !== parentClubId) continue;

      const matches = player.loanMatchesPlayed ?? player.matches ?? 0;
      const goals = player.loanGoals ?? player.goals ?? 0;
      const assists = player.loanAssists ?? player.assists ?? 0;
      const loanRatingSum = player.loanRatingSum ?? 0;
      const avgRating =
        matches > 0 && loanRatingSum > 0
          ? Number((loanRatingSum / matches).toFixed(2))
          : matches > 0 && player.ratingAverage > 0
          ? Number(player.ratingAverage.toFixed(2))
          : null;
      const ovrDelta =
        player.loanStartOverall !== undefined
          ? player.overall - player.loanStartOverall
          : Math.max(0, player.evolutionsCount || 0);

      const playingStatus: 'TITULAR' | 'ROTACAO' | 'SEM_ESPACO' = player.isStarter
        ? 'TITULAR'
        : matches >= 3 || player.isSubstitute
        ? 'ROTACAO'
        : 'SEM_ESPACO';

      const formBonus =
        avgRating !== null && avgRating >= 7.2
          ? 1.15
          : avgRating !== null && avgRating >= 6.8
          ? 1.05
          : 0.95;
      const estimatedBuyOffer = player.loanBuyOptionFee
        ? player.loanBuyOptionFee
        : Math.max(250_000, Math.round((player.marketValue * formBonus) / 50_000) * 50_000);
      const destinationCanAffordBuyout = club.finances.balance >= estimatedBuyOffer * 0.7;

      reports.push({
        player,
        destinationClub: club,
        matches,
        goals,
        assists,
        avgRating,
        ovrDelta,
        playingStatus,
        estimatedBuyOffer,
        destinationCanAffordBuyout,
      });
    }
  }

  return reports.sort((a, b) => b.player.overall - a.player.overall || b.matches - a.matches);
}

/**
 * Recalls a player currently loaned OUT by the user back into the user's squad before loan expiration,
 * enforcing the 40-player squad cap and 25 over-22 senior quota.
 */
export function recallLoanedOutPlayer(params: {
  allClubs: Club[];
  userClubId: string;
  playerId: string;
  currentDate: string;
  currentRound: number;
  pendingTransfers?: PendingTransferDeal[];
}): {
  success: boolean;
  message: string;
  updatedClubs: Club[];
  inboxMessage?: InboxMessage;
} {
  const {
    allClubs,
    userClubId,
    playerId,
    currentDate,
    currentRound,
    pendingTransfers = [],
  } = params;

  const userClub = allClubs.find((c) => c.id === userClubId);
  if (!userClub) {
    return { success: false, message: 'Clube do treinador não encontrado.', updatedClubs: allClubs };
  }

  let destinationClub: Club | undefined;
  let targetPlayer: Player | undefined;
  for (const c of allClubs) {
    if (c.id === userClubId) continue;
    const found = c.squad.find((p) => p.id === playerId && p.isLoan && p.loanParentClubId === userClubId);
    if (found) {
      destinationClub = c;
      targetPlayer = found;
      break;
    }
  }

  if (!destinationClub || !targetPlayer) {
    return {
      success: false,
      message: 'Atleta emprestado não encontrado em nenhum clube destino.',
      updatedClubs: allClubs,
    };
  }

  if (targetPlayer.loanBuyObligation) {
    return {
      success: false,
      message: `${targetPlayer.name} possui cláusula de obrigação de compra com o ${destinationClub.shortName} e não pode ser chamado de volta.`,
      updatedClubs: allClubs,
    };
  }

  const regCheck = evaluateClubSquadRegistration(userClub, pendingTransfers, targetPlayer.age);
  if (!regCheck.allowed) {
    return {
      success: false,
      message:
        regCheck.reasonMessage ||
        `Não há vaga no elenco para repatriar ${targetPlayer.name} (${userClub.squad.length}/${MAX_SQUAD_SIZE}).`,
      updatedClubs: allClubs,
    };
  }

  // Remove player from destination club and replace starter if needed
  let nextDestSquad = destinationClub.squad.filter((p) => p.id !== targetPlayer!.id);
  if (targetPlayer.isStarter && nextDestSquad.filter((p) => p.isStarter).length < 11) {
    const replacement =
      nextDestSquad
        .filter((p) => !p.isStarter && p.position === targetPlayer!.position && p.injuryWeeks === 0)
        .sort((a, b) => b.overall - a.overall)[0] ||
      nextDestSquad.filter((p) => !p.isStarter).sort((a, b) => b.overall - a.overall)[0];
    if (replacement) {
      nextDestSquad = nextDestSquad.map((p) =>
        p.id === replacement.id
          ? { ...p, isStarter: true, isSubstitute: false, pitchSlot: targetPlayer!.pitchSlot }
          : p
      );
    }
  }

  const fullWage = resolvePlayerFullMonthlyWage(targetPlayer);
  const usedNums = new Set(userClub.squad.map((p) => p.squadNumber));
  let squadNumber = targetPlayer.squadNumber || 23;
  while (usedNums.has(squadNumber) && squadNumber < 99) {
    squadNumber++;
  }

  const returnedPlayer: Player = {
    ...clearLoanFieldsOnPlayer(targetPlayer, fullWage),
    squadNumber,
    isStarter: false,
    isSubstitute: userClub.squad.filter((p) => !p.isStarter && p.isSubstitute).length < 11,
    pitchSlot: undefined,
    morale: 'Regular',
  };

  const updatedClubs = allClubs.map((c) => {
    if (c.id === userClubId) {
      return {
        ...c,
        squad: [...c.squad, returnedPlayer],
      };
    }
    if (c.id === destinationClub!.id) {
      return {
        ...c,
        squad: nextDestSquad,
      };
    }
    return c;
  });

  const inboxMessage: InboxMessage = {
    id: `loan_recall_${targetPlayer.id}_${Date.now()}`,
    title: `🔙 Repatriação Concluída: ${targetPlayer.name}`,
    message: `Você acionou o retorno antecipado de ${targetPlayer.name} (${targetPlayer.detailedRole}, OVR ${targetPlayer.overall}), que estava emprestado ao ${destinationClub.name}. O atleta já está integrado ao elenco do ${userClub.shortName}.`,
    date: currentDate,
    round: currentRound,
    read: false,
    type: 'LOAN',
  };

  return {
    success: true,
    message: `${targetPlayer.name} foi chamado de volta do ${destinationClub.shortName} e reintegrado ao elenco!`,
    updatedClubs,
    inboxMessage,
  };
}

/**
 * Evaluates whether the destination club wants to buy a loaned-out user player permanently right now.
 */
export function evaluateDestinationClubPermanentOffer(params: {
  destinationClub: Club;
  player: Player;
}): {
  interested: boolean;
  offerFee: number;
  rationale: string;
} {
  const { destinationClub, player } = params;
  const matches = player.loanMatchesPlayed ?? player.matches ?? 0;
  const loanRatingSum = player.loanRatingSum ?? 0;
  const avgRating =
    matches > 0 && loanRatingSum > 0
      ? loanRatingSum / matches
      : matches > 0 && player.ratingAverage > 0
      ? player.ratingAverage
      : 6.5;

  const targetFee = player.loanBuyOptionFee
    ? player.loanBuyOptionFee
    : Math.max(
        300_000,
        Math.round(
          (player.marketValue * (avgRating >= 7.1 ? 1.12 : avgRating >= 6.7 ? 1.02 : 0.9)) / 50_000
        ) * 50_000
      );

  if (destinationClub.finances.balance < targetFee * 0.65) {
    return {
      interested: false,
      offerFee: 0,
      rationale: `O ${destinationClub.shortName} elogiou ${player.name}, mas informou não ter caixa suficiente no momento para cobrir uma compra definitiva de ${formatMoney(targetFee)}.`,
    };
  }

  if (matches < 2 && !player.isStarter && !player.loanBuyOptionFee) {
    return {
      interested: false,
      offerFee: 0,
      rationale: `O ${destinationClub.shortName} prefere observar ${player.name} em mais partidas antes de apresentar proposta de compra definitiva.`,
    };
  }

  const offerFee = Math.min(
    Math.max(250_000, Math.round((destinationClub.finances.balance * 0.85) / 50_000) * 50_000),
    targetFee
  );

  return {
    interested: true,
    offerFee,
    rationale: player.loanBuyOptionFee
      ? `O ${destinationClub.shortName} aceitou antecipar a opção de compra fixada em ${formatMoney(offerFee)} por ${player.name}!`
      : `Satisfeito com o rendimento de ${player.name} (${matches} jogos, nota média ${avgRating.toFixed(1)}), o ${destinationClub.shortName} apresentou proposta formal de ${formatMoney(offerFee)} para contratá-lo em definitivo.`,
  };
}

/**
 * Completes the permanent sale of a loaned-out user player to the destination club holding him.
 */
export function acceptLoanedOutPermanentSale(params: {
  allClubs: Club[];
  userClubId: string;
  destinationClubId: string;
  playerId: string;
  agreedFee: number;
  currentDate: string;
  currentRound: number;
  seasonYear: number;
}): {
  success: boolean;
  message: string;
  updatedClubs: Club[];
  transferRecord?: TransferHistoryRecord;
  inboxMessage?: InboxMessage;
} {
  const {
    allClubs,
    userClubId,
    destinationClubId,
    playerId,
    agreedFee,
    currentDate,
    currentRound,
    seasonYear,
  } = params;

  const userClub = allClubs.find((c) => c.id === userClubId);
  const destClub = allClubs.find((c) => c.id === destinationClubId);
  const player = destClub?.squad.find(
    (p) => p.id === playerId && p.isLoan && p.loanParentClubId === userClubId
  );

  if (!userClub || !destClub || !player) {
    return {
      success: false,
      message: 'Negociação indisponível: atleta emprestado ou clube destino não encontrado.',
      updatedClubs: allClubs,
    };
  }

  const fullWage = resolvePlayerFullMonthlyWage(player);
  const permanentPlayer: Player = {
    ...clearLoanFieldsOnPlayer(player, fullWage),
    contractYears: 3,
    releaseClause: computeDefaultReleaseClause({ ...player, wage: fullWage }),
    morale: 'Excelente',
  };

  const updatedUserFinances = recordFinanceLedgerMutation(userClub.finances, {
    date: currentDate,
    category: 'TRANSFERS_IN',
    type: 'INCOME',
    amount: agreedFee,
    description: `Venda definitiva de emprestado: ${player.name} (${destClub.shortName})`,
    applyToBalance: true,
  });

  const updatedClubs = allClubs.map((c) => {
    if (c.id === userClubId) {
      return {
        ...c,
        finances: updatedUserFinances,
      };
    }
    if (c.id === destinationClubId) {
      return {
        ...c,
        finances: {
          ...c.finances,
          balance: Math.max(0, c.finances.balance - agreedFee),
          totalExpensesSeason: c.finances.totalExpensesSeason + agreedFee,
        },
        squad: c.squad.map((p) => (p.id === player.id ? permanentPlayer : p)),
      };
    }
    return c;
  });

  const transferRecord: TransferHistoryRecord = {
    id: `tr_loan_sale_${Date.now()}_${player.id}`,
    playerId: player.id,
    playerName: player.name,
    playerRole: player.detailedRole,
    playerOverall: player.overall,
    playerAge: player.age,
    fromClubId: userClub.id,
    fromClubName: userClub.name,
    toClubId: destClub.id,
    toClubName: destClub.name,
    fee: agreedFee,
    wage: fullWage,
    date: currentDate,
    round: currentRound,
    seasonYear,
    category: 'BUY_OPTION',
    direction: 'OUT',
    notes: `Venda definitiva durante empréstimo ao ${destClub.shortName}`,
  };

  const inboxMessage: InboxMessage = {
    id: `msg_loan_sale_${player.id}_${Date.now()}`,
    title: `💰 Venda Definitiva Concluída: ${player.name} (${destClub.shortName})`,
    message: `O ${destClub.name} fechou a compra definitiva de ${player.name} (OVR ${player.overall}) por ${formatMoney(agreedFee)}. O valor já foi creditado nos cofres do ${userClub.shortName}.`,
    date: currentDate,
    round: currentRound,
    read: false,
    type: 'TRANSFER',
  };

  return {
    success: true,
    message: `${player.name} vendido em definitivo ao ${destClub.shortName} por ${formatMoney(agreedFee)}!`,
    updatedClubs,
    transferRecord,
    inboxMessage,
  };
}

function formatMoney(val: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(val);
}
