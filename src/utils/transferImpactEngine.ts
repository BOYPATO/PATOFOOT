import { Club, Player } from '../types/game';

export type PerformanceBonusOptionId = 'NONE' | 'GOALS' | 'CLEAN_SHEETS' | 'TITLE';

export interface PerformanceBonusOption {
  id: PerformanceBonusOptionId;
  label: string;
  shortRule: string;
  estimatedCost: number;
  feeDiscountPct: number;
}

export interface TransferFinancialImpact {
  currentBalance: number;
  projectedBalance: number;
  currentMonthlyWage: number;
  projectedMonthlyWage: number;
  wageDeltaPct: number;
  estimatedMonthlyRevenue: number;
  wageToRevenuePct: number;
  ffpStatus: 'OK' | 'WARNING' | 'RISK';
  ffpLabel: string;
  preContractEligible: boolean;
  bonusOptions: PerformanceBonusOption[];
}

export function buildPerformanceBonusOptions(
  player: Player,
  feeAmount: number
): PerformanceBonusOption[] {
  const baseValue = Math.max(250_000, feeAmount > 0 ? feeAmount : player.marketValue || 500_000);
  const isKeeperOrDef = player.position === 'GK' || player.position === 'DF';
  return [
    {
      id: 'NONE',
      label: 'Sem bônus',
      shortRule: 'Pagamento fixo integral',
      estimatedCost: 0,
      feeDiscountPct: 0,
    },
    isKeeperOrDef
      ? {
          id: 'CLEAN_SHEETS',
          label: '15 jogos sem sofrer gol',
          shortRule: '+8% em metas defensivas (reduz taxa fixa em 6%)',
          estimatedCost: Math.round(baseValue * 0.08),
          feeDiscountPct: 6,
        }
      : {
          id: 'GOALS',
          label: '12+ gols na temporada',
          shortRule: '+10% por produtividade (reduz taxa fixa em 7%)',
          estimatedCost: Math.round(baseValue * 0.1),
          feeDiscountPct: 7,
        },
    {
      id: 'TITLE',
      label: 'Bônus por título nacional',
      shortRule: '+12% se levantar taça (reduz taxa fixa em 8%)',
      estimatedCost: Math.round(baseValue * 0.12),
      feeDiscountPct: 8,
    },
  ];
}

export function evaluateTransferFinancialImpact(params: {
  buyerClub: Club;
  targetPlayer: Player;
  transferFee: number;
  offeredWage: number;
  outgoingWageOffset?: number;
  isPreContract?: boolean;
}): TransferFinancialImpact {
  const {
    buyerClub,
    targetPlayer,
    transferFee,
    offeredWage,
    outgoingWageOffset = 0,
    isPreContract = false,
  } = params;

  const currentBalance = Number(buyerClub.finances?.balance ?? 0);
  const effectiveFee = isPreContract ? 0 : Math.max(0, transferFee);
  const projectedBalance = currentBalance - effectiveFee;

  const currentMonthlyWage = buyerClub.squad.reduce((sum, p) => sum + (p.wage || 0), 0);
  const projectedMonthlyWage = Math.max(0, currentMonthlyWage - outgoingWageOffset + Math.max(0, offeredWage));
  const wageDeltaPct =
    currentMonthlyWage > 0
      ? Number((((projectedMonthlyWage - currentMonthlyWage) / currentMonthlyWage) * 100).toFixed(1))
      : 0;

  const weeklySponsorMonthly = (buyerClub.finances?.weeklySponsor ?? 0) * 4;
  const sociosMonthly = (buyerClub.finances?.seasonTicketHolders ?? 0) * 35;
  const history = buyerClub.finances?.monthlyHistory;
  const latestHistoryIncome =
    history && history.length > 0 ? history[history.length - 1].income || 0 : 0;
  const fallbackRevenue = Math.max(currentMonthlyWage * 1.45, 500_000);
  const rawMonthlyRevenue = Math.max(latestHistoryIncome, weeklySponsorMonthly + sociosMonthly);
  const estimatedMonthlyRevenue = rawMonthlyRevenue > 0 ? rawMonthlyRevenue : fallbackRevenue;
  const wageToRevenuePct = Math.round((projectedMonthlyWage / Math.max(1, estimatedMonthlyRevenue)) * 100);

  let ffpStatus: 'OK' | 'WARNING' | 'RISK' = 'OK';
  let ffpLabel = 'FFP equilibrado';
  if (projectedBalance < 0 || wageToRevenuePct >= 90) {
    ffpStatus = 'RISK';
    ffpLabel = projectedBalance < 0 ? 'Risco FFP: caixa negativo' : 'Risco FFP: folha crítica';
  } else if (projectedBalance < effectiveFee * 0.25 || wageToRevenuePct >= 75) {
    ffpStatus = 'WARNING';
    ffpLabel = 'Atenção FFP: margem apertada';
  }

  return {
    currentBalance,
    projectedBalance,
    currentMonthlyWage,
    projectedMonthlyWage,
    wageDeltaPct,
    estimatedMonthlyRevenue,
    wageToRevenuePct,
    ffpStatus,
    ffpLabel,
    preContractEligible: (targetPlayer.contractYears ?? 2) <= 1,
    bonusOptions: buildPerformanceBonusOptions(targetPlayer, effectiveFee),
  };
}
