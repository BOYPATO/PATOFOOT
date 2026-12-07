import {
  Club,
  GameSave,
  InboxMessage,
  Player,
  SavedMarketSearchPreset,
  TransferInstallmentObligation,
  TransferInstallmentPlan,
} from '../types/game';
import { addDays, formatCalendarDate } from './calendarUtils';
import { computeDefaultReleaseClause } from './contractLifecycleEngine';
import { recordFinanceLedgerMutation } from './financialFairPlayEngine';
import { ResolvedWatchlistItem, resolveWatchlistItems } from './watchlistEngine';

// ---------------------------------------------------------------------------
// 1. INSTALLMENTS ENGINE (À Vista, 2x Temporadas, 3x Temporadas)
// ---------------------------------------------------------------------------

export interface InstallmentPlanBreakdown {
  plan: TransferInstallmentPlan;
  label: string;
  planPremiumPct: number; // 0%, 6%, 12%
  baseFee: number;
  totalWithPlan: number;
  upfrontAmount: number;
  futureInstallments: Array<{
    installmentNumber: number;
    totalInstallments: number;
    amount: number;
    dueDate: string;
  }>;
}

export function computeInstallmentBreakdown(
  baseFee: number,
  plan: TransferInstallmentPlan,
  agreedDate: string
): InstallmentPlanBreakdown {
  const safeBase = Math.max(0, Math.round(baseFee));
  if (plan === 'CASH' || safeBase <= 0) {
    return {
      plan: 'CASH',
      label: 'À Vista (100% agora)',
      planPremiumPct: 0,
      baseFee: safeBase,
      totalWithPlan: safeBase,
      upfrontAmount: safeBase,
      futureInstallments: [],
    };
  }

  if (plan === '2X') {
    const totalWithPlan = Math.round((safeBase * 1.06) / 10_000) * 10_000;
    const upfrontAmount = Math.round((totalWithPlan * 0.5) / 10_000) * 10_000;
    const secondAmount = Math.max(0, totalWithPlan - upfrontAmount);
    return {
      plan: '2X',
      label: 'Parcelado 2x (50% agora + 50% em 1 ano · +6%)',
      planPremiumPct: 6,
      baseFee: safeBase,
      totalWithPlan,
      upfrontAmount,
      futureInstallments:
        secondAmount > 0
          ? [
              {
                installmentNumber: 1,
                totalInstallments: 1,
                amount: secondAmount,
                dueDate: addDays(agreedDate, 365),
              },
            ]
          : [],
    };
  }

  // 3X: 40% upfront + 30% in 1 year + 30% in 2 years (+12% seller premium)
  const totalWithPlan = Math.round((safeBase * 1.12) / 10_000) * 10_000;
  const upfrontAmount = Math.round((totalWithPlan * 0.4) / 10_000) * 10_000;
  const remaining = Math.max(0, totalWithPlan - upfrontAmount);
  const inst1 = Math.round((remaining * 0.5) / 10_000) * 10_000;
  const inst2 = Math.max(0, remaining - inst1);

  return {
    plan: '3X',
    label: 'Parcelado 3x (40% agora + 2x 30% anual · +12%)',
    planPremiumPct: 12,
    baseFee: safeBase,
    totalWithPlan,
    upfrontAmount,
    futureInstallments:
      remaining > 0
        ? [
            {
              installmentNumber: 1,
              totalInstallments: 2,
              amount: inst1,
              dueDate: addDays(agreedDate, 365),
            },
            {
              installmentNumber: 2,
              totalInstallments: 2,
              amount: inst2,
              dueDate: addDays(agreedDate, 730),
            },
          ].filter((x) => x.amount > 0)
        : [],
  };
}

export function buildTransferInstallmentRecords(params: {
  player: Player;
  sellerClub: Club;
  breakdown: InstallmentPlanBreakdown;
  agreedDate: string;
}): TransferInstallmentObligation[] {
  const { player, sellerClub, breakdown, agreedDate } = params;
  if (breakdown.futureInstallments.length === 0) return [];
  const ts = Date.now();
  return breakdown.futureInstallments.map((item) => ({
    id: `inst_${ts}_${player.id}_${item.installmentNumber}`,
    playerId: player.id,
    playerName: player.name,
    sellerClubId: sellerClub.id,
    sellerClubName: sellerClub.name,
    totalFee: breakdown.totalWithPlan,
    upfrontPaid: breakdown.upfrontAmount,
    installmentAmount: item.amount,
    installmentNumber: item.installmentNumber,
    totalInstallments: item.totalInstallments,
    dueDate: item.dueDate,
    agreedDate,
    paid: false,
  }));
}

export function processDueTransferInstallments(state: GameSave): GameSave {
  const list = state.transferInstallments;
  if (!list || list.length === 0) return state;

  const currentDate = state.currentDate;
  const dueItems = list.filter((item) => !item.paid && item.dueDate <= currentDate);
  if (dueItems.length === 0) return state;

  let updatedClubs = state.clubs;
  const newInbox: InboxMessage[] = [];
  const dueIds = new Set(dueItems.map((i) => i.id));

  for (const item of dueItems) {
    updatedClubs = updatedClubs.map((club) => {
      if (club.id === state.userClubId) {
        return {
          ...club,
          finances: recordFinanceLedgerMutation(club.finances, {
            date: currentDate,
            category: 'TRANSFERS_OUT',
            type: 'EXPENSE',
            amount: item.installmentAmount,
            description: `Parcela ${item.installmentNumber}/${item.totalInstallments}: ${item.playerName} (${item.sellerClubName})`,
            applyToBalance: true,
          }),
        };
      }
      if (club.id === item.sellerClubId) {
        return {
          ...club,
          finances: {
            ...club.finances,
            balance: club.finances.balance + item.installmentAmount,
            totalIncomeSeason: club.finances.totalIncomeSeason + item.installmentAmount,
          },
        };
      }
      return club;
    });

    newInbox.push({
      id: `inst_paid_${item.id}_${currentDate}`,
      title: `💳 Parcela Quitada: ${item.playerName} (${item.installmentNumber}/${item.totalInstallments})`,
      message: `Foi debitada automaticamente a parcela ${item.installmentNumber} de ${item.totalInstallments} no valor de R$ ${item.installmentAmount.toLocaleString('pt-BR')} referente à compra de ${item.playerName} junto ao ${item.sellerClubName}.`,
      date: currentDate,
      round: state.currentRound,
      read: false,
      type: 'FINANCE',
    });
  }

  const updatedInstallments = list.map((item) =>
    dueIds.has(item.id) ? { ...item, paid: true, paidDate: currentDate } : item
  );

  return {
    ...state,
    clubs: updatedClubs,
    transferInstallments: updatedInstallments,
    inbox: [...newInbox, ...state.inbox],
  };
}

// ---------------------------------------------------------------------------
// 2. RIVAL BIDDING WAR / AUCTION ENGINE
// ---------------------------------------------------------------------------

export interface RivalBidCompetitor {
  clubId: string;
  clubName: string;
  clubShortName: string;
  clubCountry: string;
  primaryColor: string;
  textColor: string;
  reputation: number;
  offeredFee: number;
  offeredWage: number;
  sportingPitch: string;
}

export interface BiddingWarState {
  active: boolean;
  competitors: RivalBidCompetitor[];
  headline: string;
}

function deterministicHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function generateRivalBiddingWar(params: {
  player: Player;
  sellerClub?: Club;
  userClub: Club;
  allClubs: Club[];
  seasonYear: number;
  currentRound: number;
}): BiddingWarState {
  const { player, sellerClub, userClub, allClubs, seasonYear, currentRound } = params;

  const potential = Math.max(player.overall, player.potential || player.overall);
  const isWonderkid = player.age <= 22 && potential >= 81;
  const isStar = player.overall >= 77;
  const isExpiringGem = (player.contractYears || 2) <= 1 && player.overall >= 73;
  const isFreeAgentGem = !sellerClub && player.overall >= 72;

  if (!isWonderkid && !isStar && !isExpiringGem && !isFreeAgentGem) {
    return { active: false, competitors: [], headline: '' };
  }

  const seed = deterministicHash(
    `bidding_${player.id}_${seasonYear}_${Math.floor(currentRound / 4)}`
  );
  const triggerChance = isStar || isWonderkid ? 68 : 50;
  if (seed % 100 >= triggerChance) {
    return { active: false, competitors: [], headline: '' };
  }

  const targetFeeBase = sellerClub ? Math.max(500_000, player.marketValue) : 0;
  const minRep = Math.max(58, Math.min(92, player.overall - 4));

  const pool = allClubs.filter((c) => {
    if (c.id === userClub.id || c.id === sellerClub?.id) return false;
    if (c.reputation < minRep) return false;
    if (sellerClub && c.finances.balance < targetFeeBase * 0.45 && c.reputation < 82) return false;
    return true;
  });

  if (pool.length === 0) {
    return { active: false, competitors: [], headline: '' };
  }

  // Prefer clubs from same region or global powerhouses
  const ranked = [...pool].sort((a, b) => {
    const aSame = a.division === userClub.division ? 12 : a.division === 'EU' ? 6 : 0;
    const bSame = b.division === userClub.division ? 12 : b.division === 'EU' ? 6 : 0;
    const aScore = a.reputation + aSame + ((deterministicHash(a.id + player.id) % 15) - 7);
    const bScore = b.reputation + bSame + ((deterministicHash(b.id + player.id) % 15) - 7);
    return bScore - aScore;
  });

  const count = (isStar || isWonderkid) && ranked.length >= 2 && seed % 3 !== 0 ? 2 : 1;
  const chosen = ranked.slice(0, count);

  const pitchesByRegion = (c: Club): string => {
    if (c.worldLeagueId === 'sau_pro') return 'Salário milionário na Liga Saudita';
    if (c.division === 'EU') return 'Vitrine europeia e protagonismo continental';
    if (c.division === 'A') return 'Briga por títulos na Libertadores e Brasileirão';
    if (c.division === 'SA') return 'Projeto ambicioso na América do Sul';
    return 'Titularidade imediata e projeto competitivo';
  };

  const competitors: RivalBidCompetitor[] = chosen.map((c, idx) => {
    const feeStep = targetFeeBase < 500_000 ? 10_000 : 100_000;
    const feeMult = 0.98 + ((seed + idx * 7) % 14) / 100; // 0.98..1.11
    const wageStep = player.wage < 20_000 ? 1_000 : 5_000;
    const wageMult = 1.12 + ((seed + idx * 11) % 18) / 100; // 1.12..1.29
    return {
      clubId: c.id,
      clubName: c.name,
      clubShortName: c.shortName,
      clubCountry: c.country || 'Brasil',
      primaryColor: c.colors.primary,
      textColor: c.colors.text,
      reputation: c.reputation,
      offeredFee: sellerClub
        ? Math.max(feeStep, Math.round((targetFeeBase * feeMult) / feeStep) * feeStep)
        : 0,
      offeredWage: Math.max(
        wageStep,
        Math.round((Math.max(10_000, player.wage) * wageMult) / wageStep) * wageStep
      ),
      sportingPitch: pitchesByRegion(c),
    };
  });

  const headline =
    competitors.length === 2
      ? `Leilão aquecido! ${competitors[0].clubName} e ${competitors[1].clubName} também fizeram propostas.`
      : `Concorrência direta! O ${competitors[0].clubName} entrou na disputa pelo atleta.`;

  return {
    active: true,
    competitors,
    headline,
  };
}

export interface BiddingWarEvaluation {
  leading: boolean;
  status: 'WINNING' | 'TIED' | 'BEHIND';
  topRival: RivalBidCompetitor | null;
  userPowerScore: number;
  rivalPowerScore: number;
  neededFeeToBeat: number;
  neededWageToBeat: number;
  summary: string;
}

export function evaluateBiddingWarStatus(params: {
  biddingWar: BiddingWarState;
  userClub: Club;
  player: Player;
  offerFee: number;
  swapCredit: number;
  offerWage: number;
  signingBonus: number;
  guaranteedStarter: boolean;
  isFreeAgent: boolean;
}): BiddingWarEvaluation {
  const {
    biddingWar,
    userClub,
    player,
    offerFee,
    swapCredit,
    offerWage,
    signingBonus,
    guaranteedStarter,
    isFreeAgent,
  } = params;

  if (!biddingWar.active || biddingWar.competitors.length === 0) {
    return {
      leading: true,
      status: 'WINNING',
      topRival: null,
      userPowerScore: 100,
      rivalPowerScore: 0,
      neededFeeToBeat: 0,
      neededWageToBeat: 0,
      summary: 'Sem concorrentes diretos na mesa.',
    };
  }

  const baseWage = Math.max(5_000, player.wage);
  const baseFee = Math.max(250_000, player.marketValue);

  const scoreClub = (
    rep: number,
    fee: number,
    wage: number,
    bonus: number,
    starterPromise: boolean
  ) => {
    const wagePts = (wage / baseWage) * 45;
    const bonusPts = (bonus / (baseWage * 12)) * 18;
    const feePts = isFreeAgent ? 0 : (fee / baseFee) * 32;
    const repPts = rep * 0.42;
    const rolePts = starterPromise ? 8.5 : 0;
    return Math.round((wagePts + bonusPts + feePts + repPts + rolePts) * 10) / 10;
  };

  let topRival = biddingWar.competitors[0];
  let rivalPowerScore = -1;
  for (const comp of biddingWar.competitors) {
    const sc = scoreClub(comp.reputation, comp.offeredFee, comp.offeredWage, 0, false);
    if (sc > rivalPowerScore) {
      rivalPowerScore = sc;
      topRival = comp;
    }
  }

  const userPowerScore = scoreClub(
    userClub.reputation,
    offerFee + swapCredit,
    offerWage,
    signingBonus,
    guaranteedStarter
  );

  const feeStep = baseFee < 500_000 ? 10_000 : 100_000;
  const wageStep = baseWage < 20_000 ? 1_000 : 5_000;
  const neededFeeToBeat = isFreeAgent
    ? 0
    : Math.max(
        0,
        Math.round((Math.max(0, topRival.offeredFee - swapCredit) * 1.03) / feeStep) * feeStep
      );
  const neededWageToBeat =
    Math.round((topRival.offeredWage * 1.04) / wageStep) * wageStep;

  if (userPowerScore >= rivalPowerScore + 2) {
    return {
      leading: true,
      status: 'WINNING',
      topRival,
      userPowerScore,
      rivalPowerScore,
      neededFeeToBeat,
      neededWageToBeat,
      summary: `Você lidera a disputa à frente do ${topRival.clubShortName}!`,
    };
  }
  if (userPowerScore >= rivalPowerScore - 2) {
    return {
      leading: false,
      status: 'TIED',
      topRival,
      userPowerScore,
      rivalPowerScore,
      neededFeeToBeat,
      neededWageToBeat,
      summary: `Disputa empatada com o ${topRival.clubShortName}. Prometa titularidade, ofereça luvas ou aumente a oferta para fechar.`,
    };
  }

  return {
    leading: false,
    status: 'BEHIND',
    topRival,
    userPowerScore,
    rivalPowerScore,
    neededFeeToBeat,
    neededWageToBeat,
    summary: `O ${topRival.clubShortName} está na frente! Cubra a oferta ou melhore salário, luvas e papel de titular.`,
  };
}

// ---------------------------------------------------------------------------
// 3. MULTI-ROUND NEGOTIATION & COUNTER-OFFER ENGINE
// ---------------------------------------------------------------------------

export interface PurchaseCounterOffer {
  round: number;
  maxRounds: number;
  sender: 'CLUB' | 'AGENT' | 'RIVAL' | 'BOTH';
  message: string;
  suggestedFee?: number;
  suggestedWage?: number;
  suggestedSigningBonus?: number;
  suggestedStarterPromise?: boolean;
  walkedAway: boolean;
}

export interface NegotiationRoundResult {
  outcome: 'ACCEPTED' | 'COUNTER_OFFER' | 'WALKED_AWAY';
  counterOffer?: PurchaseCounterOffer;
}

export function evaluatePurchaseNegotiationRound(params: {
  round: number;
  maxRounds?: number;
  player: Player;
  sellerClub?: Club;
  userClub: Club;
  offerFee: number;
  swapCredit: number;
  minAcceptableFee: number;
  offerWage: number;
  minAcceptableWage: number;
  signingBonus: number;
  guaranteedStarter: boolean;
  installmentPlan: TransferInstallmentPlan;
  biddingWarEval: BiddingWarEvaluation;
}): NegotiationRoundResult {
  const {
    round,
    maxRounds = 3,
    player,
    sellerClub,
    offerFee,
    swapCredit,
    minAcceptableFee,
    offerWage,
    minAcceptableWage,
    signingBonus,
    guaranteedStarter,
    installmentPlan,
    biddingWarEval,
  } = params;

  // Signing bonus + guaranteed starter lower the effective monthly wage threshold slightly
  const monthlyBonusBoost = Math.round((signingBonus * 0.08) / 12);
  const starterDiscount = guaranteedStarter ? 0.94 : 1.0;
  const effectiveRequiredWage = Math.max(
    1_000,
    Math.round(minAcceptableWage * starterDiscount)
  );
  const effectiveOfferedWage = offerWage + monthlyBonusBoost;

  const clubOk = !sellerClub || offerFee >= minAcceptableFee;
  const playerOk = effectiveOfferedWage >= effectiveRequiredWage;
  const biddingWarOk = !biddingWarEval.topRival || biddingWarEval.leading;

  if (clubOk && playerOk && biddingWarOk) {
    return { outcome: 'ACCEPTED' };
  }

  // Insultingly low offer check (< 48% of club minimum)
  const isInsultingClubOffer =
    Boolean(sellerClub) && minAcceptableFee > 0 && offerFee < minAcceptableFee * 0.48;

  if (round >= maxRounds || isInsultingClubOffer) {
    const reason = isInsultingClubOffer
      ? `O ${sellerClub?.name} considerou a oferta muito abaixo do valor de mercado e encerrou a rodada de conversas.`
      : !biddingWarOk && biddingWarEval.topRival
      ? `Após ${maxRounds} rodadas sem cobrir o ${biddingWarEval.topRival.clubName}, o empresário pausou as negociações.`
      : !clubOk
      ? `O ${sellerClub?.name} esgotou a paciência após ${maxRounds} rodadas sem chegar à pedida mínima.`
      : `O empresário de ${player.name} encerrou a reunião após ${maxRounds} rodadas sem acordo salarial.`;

    return {
      outcome: 'WALKED_AWAY',
      counterOffer: {
        round,
        maxRounds,
        sender: !clubOk ? 'CLUB' : !biddingWarOk ? 'RIVAL' : 'AGENT',
        message: reason,
        walkedAway: true,
      },
    };
  }

  const feeStep = Math.max(10_000, minAcceptableFee < 300_000 ? 10_000 : 50_000);
  const wageStep = player.wage < 20_000 ? 1_000 : 5_000;

  // In Round 1, club/agent asks slightly above minimum (realistic haggling), softening in Round 2!
  const haggleClubMult = round === 1 ? 1.04 : 1.0;
  const haggleWageMult = round === 1 ? 1.05 : 1.0;

  const rawCounterFee = sellerClub
    ? Math.max(
        minAcceptableFee,
        Math.round((minAcceptableFee * haggleClubMult) / feeStep) * feeStep
      )
    : 0;
  const rawCounterWage = Math.max(
    effectiveRequiredWage,
    Math.round((effectiveRequiredWage * haggleWageMult) / wageStep) * wageStep
  );
  const suggestedBonus =
    signingBonus > 0
      ? signingBonus
      : Math.max(25_000, Math.round((player.wage * 2.5) / 10_000) * 10_000);

  if (!biddingWarOk && biddingWarEval.topRival && clubOk && playerOk) {
    const rival = biddingWarEval.topRival;
    const beatFee = Math.max(offerFee, biddingWarEval.neededFeeToBeat);
    const beatWage = Math.max(offerWage, biddingWarEval.neededWageToBeat);
    return {
      outcome: 'COUNTER_OFFER',
      counterOffer: {
        round,
        maxRounds,
        sender: 'RIVAL',
        message: `O empresário avisou que o ${rival.clubName} ofereceu ${
          sellerClub ? `R$ ${rival.offeredFee.toLocaleString('pt-BR')} de passe e ` : ''
        }R$ ${rival.offeredWage.toLocaleString('pt-BR')}/mês. Para virar o jogo, cubra a proposta ou ofereça luvas + titularidade garantida.`,
        suggestedFee: sellerClub ? beatFee : undefined,
        suggestedWage: beatWage,
        suggestedSigningBonus: suggestedBonus,
        suggestedStarterPromise: !guaranteedStarter,
        walkedAway: false,
      },
    };
  }

  if (!clubOk && !playerOk) {
    const planText =
      installmentPlan !== 'CASH'
        ? ` (mesmo com parcelamento em ${installmentPlan})`
        : '';
    return {
      outcome: 'COUNTER_OFFER',
      counterOffer: {
        round,
        maxRounds,
        sender: 'BOTH',
        message: `Contraproposta dupla (Rodada ${round}/${maxRounds}): o ${sellerClub?.shortName} pede R$ ${rawCounterFee.toLocaleString('pt-BR')}${planText}${
          swapCredit > 0 ? ' de volta em dinheiro' : ''
        }, e o empresário de ${player.name} pede R$ ${rawCounterWage.toLocaleString('pt-BR')}/mês${
          signingBonus === 0 ? ` + luvas de R$ ${suggestedBonus.toLocaleString('pt-BR')}` : ''
        }.`,
        suggestedFee: rawCounterFee,
        suggestedWage: rawCounterWage,
        suggestedSigningBonus: suggestedBonus,
        walkedAway: false,
      },
    };
  }

  if (!clubOk) {
    return {
      outcome: 'COUNTER_OFFER',
      counterOffer: {
        round,
        maxRounds,
        sender: 'CLUB',
        message: `Contraproposta do ${sellerClub?.name} (Rodada ${round}/${maxRounds}): aceitamos liberar ${player.name} por R$ ${rawCounterFee.toLocaleString('pt-BR')}${
          swapCredit > 0 ? ' além da troca' : ''
        }. Você também pode parcelar em 2x/3x ou adicionar cláusulas de revenda.`,
        suggestedFee: rawCounterFee,
        walkedAway: false,
      },
    };
  }

  return {
    outcome: 'COUNTER_OFFER',
    counterOffer: {
      round,
      maxRounds,
      sender: 'AGENT',
      message: `Contraproposta do empresário de ${player.name} (Rodada ${round}/${maxRounds}): o atleta aceita assinar por R$ ${rawCounterWage.toLocaleString('pt-BR')}/mês${
        !guaranteedStarter ? ' (ou menos com garantia de titularidade + luvas)' : ''
      }.`,
      suggestedWage: rawCounterWage,
      suggestedSigningBonus: suggestedBonus,
      suggestedStarterPromise: !guaranteedStarter,
      walkedAway: false,
    },
  };
}

// ---------------------------------------------------------------------------
// 4. WATCHLIST SMART ALERTS & PRICE DELTA ENGINE
// ---------------------------------------------------------------------------

export type WatchlistSmartAlertKind =
  | 'PRICE_DROP'
  | 'PRICE_SURGE'
  | 'BECAME_RESERVE'
  | 'EXPIRING_CONTRACT'
  | 'UNHAPPY'
  | 'LISTED'
  | 'RIVAL_INTEREST'
  | 'CLAUSE_AFFORDABLE';

export interface WatchlistSmartAlert {
  kind: WatchlistSmartAlertKind;
  label: string;
  detail: string;
  tone: 'emerald' | 'amber' | 'sky' | 'rose' | 'violet' | 'cyan';
  priority: number;
}

export interface WatchlistSmartAnalysis {
  savedMarketValue: number;
  priceDelta: number;
  priceDeltaPct: number;
  overallDelta: number;
  releaseClause: number;
  alerts: WatchlistSmartAlert[];
}

export function analyzeWatchlistItem(params: {
  item: ResolvedWatchlistItem;
  userClub: Club;
  allClubs: Club[];
  seasonYear: number;
  currentRound: number;
}): WatchlistSmartAnalysis {
  const { item, userClub, allClubs, seasonYear, currentRound } = params;
  const { entry, player, club, isUserClubPlayer, isUnavailable } = item;

  const savedMarketValue = entry.snapshot?.marketValue ?? player.marketValue ?? 0;
  const currentMarketValue = player.marketValue || 0;
  const priceDelta = currentMarketValue - savedMarketValue;
  const priceDeltaPct =
    savedMarketValue > 0 ? Math.round((priceDelta / savedMarketValue) * 100) : 0;
  const overallDelta = entry.snapshot ? player.overall - entry.snapshot.overall : 0;
  const releaseClause = club
    ? player.releaseClause || computeDefaultReleaseClause(player, club)
    : 0;

  if (isUserClubPlayer || isUnavailable) {
    return {
      savedMarketValue,
      priceDelta,
      priceDeltaPct,
      overallDelta,
      releaseClause,
      alerts: [],
    };
  }

  const alerts: WatchlistSmartAlert[] = [];

  // 1. Price Drop / Surge since watchlisted
  if (savedMarketValue > 0 && priceDeltaPct <= -8) {
    alerts.push({
      kind: 'PRICE_DROP',
      label: `Caiu ${Math.abs(priceDeltaPct)}%`,
      detail: `Valor caiu de R$ ${savedMarketValue.toLocaleString('pt-BR')} para R$ ${currentMarketValue.toLocaleString('pt-BR')}`,
      tone: 'emerald',
      priority: 1,
    });
  } else if (savedMarketValue > 0 && priceDeltaPct >= 10) {
    alerts.push({
      kind: 'PRICE_SURGE',
      label: `Subiu +${priceDeltaPct}%`,
      detail: `Valorizou desde que foi salvo na lista`,
      tone: 'amber',
      priority: 6,
    });
  }

  // 2. Became Reserve / Sitting on Bench
  if (club && !player.isStarter && (entry.snapshot?.isStarter === true || player.overall >= 74)) {
    alerts.push({
      kind: 'BECAME_RESERVE',
      label: entry.snapshot?.isStarter === true ? 'Virou Reserva' : 'Na Reserva',
      detail: `Sem espaço no time titular do ${club.shortName} — mais fácil de negociar`,
      tone: 'sky',
      priority: 2,
    });
  }

  // 3. Entering last year of contract (Bosman / 6 months window)
  if (club && !player.isLoan && !player.retiringAtSeasonEnd && (player.contractYears || 2) <= 1) {
    alerts.push({
      kind: 'EXPIRING_CONTRACT',
      label: 'Último Ano',
      detail: 'Elegível para Pré-Contrato gratuito ou compra com desconto',
      tone: 'amber',
      priority: 1,
    });
  }

  // 4. Unhappy player
  if (player.morale === 'Péssima' || player.morale === 'Baixa') {
    alerts.push({
      kind: 'UNHAPPY',
      label: 'Insatisfeito',
      detail: `Moral ${player.morale.toLowerCase()} no clube atual`,
      tone: 'rose',
      priority: 2,
    });
  }

  // 5. Listed for Sale or Loan
  if (player.isListedForSale || player.isListedForLoan) {
    alerts.push({
      kind: 'LISTED',
      label: player.isListedForSale ? 'Listado p/ Venda' : 'Listado p/ Empréstimo',
      detail: 'Clube sinalizou abertura para propostas',
      tone: 'emerald',
      priority: 2,
    });
  }

  // 6. Rival club interest
  const war = generateRivalBiddingWar({
    player,
    sellerClub: club || undefined,
    userClub,
    allClubs,
    seasonYear,
    currentRound,
  });
  if (war.active && war.competitors[0]) {
    alerts.push({
      kind: 'RIVAL_INTEREST',
      label: `${war.competitors[0].clubShortName} de olho`,
      detail: `${war.competitors[0].clubName} prepara investida pelo atleta`,
      tone: 'violet',
      priority: 3,
    });
  }

  // 7. Release clause affordable right now
  if (club && releaseClause > 0 && userClub.finances.balance >= releaseClause) {
    alerts.push({
      kind: 'CLAUSE_AFFORDABLE',
      label: 'Multa no Caixa',
      detail: `Multa de R$ ${releaseClause.toLocaleString('pt-BR')} disponível à vista`,
      tone: 'cyan',
      priority: 4,
    });
  }

  alerts.sort((a, b) => a.priority - b.priority);

  return {
    savedMarketValue,
    priceDelta,
    priceDeltaPct,
    overallDelta,
    releaseClause,
    alerts,
  };
}

/**
 * Generates deduplicated inbox alerts when watchlisted targets hit high-value triggers
 * (became reserve, dropped >= 12% in price, entered final contract year, or became unhappy).
 */
export function evaluateWatchlistInboxAlerts(state: GameSave): GameSave {
  if (!state.watchlist || state.watchlist.length === 0) return state;

  const userClub = state.clubs.find((c) => c.id === state.userClubId);
  if (!userClub) return state;

  const resolved = resolveWatchlistItems({
    watchlist: state.watchlist,
    allClubs: state.clubs,
    freeAgents: state.transferMarket || [],
    userClub,
    pendingTransfers: state.pendingTransfers || [],
    scoutingProspects: state.scoutingNetwork?.prospects || [],
  });

  const alertedSet = new Set(state.watchlistAlertedKeys || []);
  const newInbox: InboxMessage[] = [];
  const addedKeys: string[] = [];

  for (const item of resolved) {
    if (item.isUserClubPlayer || item.isUnavailable) continue;
    const analysis = analyzeWatchlistItem({
      item,
      userClub,
      allClubs: state.clubs,
      seasonYear: state.currentSeasonYear,
      currentRound: state.currentRound,
    });

    const triggerAlert = analysis.alerts.find(
      (a) =>
        a.kind === 'PRICE_DROP' ||
        (a.kind === 'BECAME_RESERVE' && item.entry.snapshot?.isStarter === true) ||
        a.kind === 'EXPIRING_CONTRACT' ||
        a.kind === 'UNHAPPY'
    );
    if (!triggerAlert) continue;

    const dedupeKey = `wl_${item.player.id}_${triggerAlert.kind}_${state.currentSeasonYear}`;
    if (alertedSet.has(dedupeKey)) continue;

    alertedSet.add(dedupeKey);
    addedKeys.push(dedupeKey);

    newInbox.push({
      id: `wl_alert_${Date.now()}_${item.player.id}_${triggerAlert.kind}`,
      title: `🔔 Alerta de Observação: ${item.player.name} (${triggerAlert.label})`,
      message: `${item.player.name} (${item.player.detailedRole}, OVR ${item.player.overall}${
        item.club ? ` · ${item.club.name}` : ''
      }) acionou um alerta na sua Lista de Observação em ${formatCalendarDate(
        state.currentDate
      )}: ${triggerAlert.detail}.`,
      date: state.currentDate,
      round: state.currentRound,
      read: false,
      type: 'TRANSFER',
    });

    if (newInbox.length >= 2) break; // keep inbox tidy per turn
  }

  if (newInbox.length === 0) return state;

  return {
    ...state,
    watchlistAlertedKeys: [...(state.watchlistAlertedKeys || []), ...addedKeys].slice(-120),
    inbox: [...newInbox, ...state.inbox],
  };
}

// ---------------------------------------------------------------------------
// 5. SAVED MARKET SEARCH PRESETS (LocalStorage + GameSave fallback)
// ---------------------------------------------------------------------------

const MARKET_PRESETS_STORAGE_KEY = 'patofoot_market_presets_v1';

export const DEFAULT_MARKET_SEARCH_PRESETS: SavedMarketSearchPreset[] = [
  {
    id: 'preset_default_wonderkids',
    name: 'Promessas Sub-21 (OVR 70+)',
    createdAt: '2026-01-01',
    filters: {
      minOverall: 70,
      maxOverall: 99,
      minAge: 16,
      maxAge: 21,
      statusFilter: 'WONDERKID',
    },
  },
  {
    id: 'preset_default_last_year',
    name: 'Último Ano de Contrato (OVR 74+)',
    createdAt: '2026-01-01',
    filters: {
      minOverall: 74,
      maxOverall: 99,
      statusFilter: 'LAST_YEAR',
    },
  },
];

export function loadSavedMarketPresets(
  fromSave?: SavedMarketSearchPreset[]
): SavedMarketSearchPreset[] {
  if (fromSave && fromSave.length > 0) return fromSave;
  try {
    const raw = localStorage.getItem(MARKET_PRESETS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_MARKET_SEARCH_PRESETS;
}

export function persistSavedMarketPresets(presets: SavedMarketSearchPreset[]): void {
  try {
    localStorage.setItem(MARKET_PRESETS_STORAGE_KEY, JSON.stringify(presets));
  } catch {
    // ignore storage errors
  }
}
