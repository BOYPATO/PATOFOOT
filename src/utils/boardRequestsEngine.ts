import {
  BoardRequestCategory,
  BoardRequestRecord,
  BoardRequestsState,
  BoardRequestTone,
  Club,
  GameSave,
  InboxMessage,
} from '../types/game';
import { daysBetween, formatCalendarDate } from './calendarUtils';
import { recordFinanceLedgerMutation } from './financialFairPlayEngine';

export interface BoardRequestCatalogItem {
  category: BoardRequestCategory;
  title: string;
  shortLabel: string;
  description: string;
  baseChance: number;
  cooldownDays: number;
}

export const MAX_APPROVED_BOARD_REQUESTS_PER_SEASON = 3;

export const BOARD_REQUEST_CATALOG: BoardRequestCatalogItem[] = [
  {
    category: 'TRANSFER_BUDGET',
    title: 'Aporte Extra para Transferências',
    shortLabel: 'Verba de Mercado',
    description:
      'Solicita ao conselho um aporte extraordinário no caixa para reforçar o elenco na janela.',
    baseChance: 58,
    cooldownDays: 60,
  },
  {
    category: 'WAGE_SUPPORT',
    title: 'Reforço no Teto Salarial (Patrocínio Extra)',
    shortLabel: 'Teto Salarial',
    description:
      'Pede à diretoria ampliação da receita semanal de patrocínio para sustentar uma folha salarial mais competitiva.',
    baseChance: 55,
    cooldownDays: 75,
  },
  {
    category: 'CT_TRAINING_UPGRADE',
    title: 'Investimento Direto no CT de Treinamento',
    shortLabel: 'Evoluir CT',
    description:
      'Solicita financiamento da diretoria para elevar o nível do Centro de Treinamento com subsídio institucional.',
    baseChance: 52,
    cooldownDays: 90,
  },
  {
    category: 'YOUTH_ACADEMY_UPGRADE',
    title: 'Expansão das Categorias de Base',
    shortLabel: 'Evoluir Base',
    description:
      'Convence a diretoria a investir na estrutura da base para aumentar a capacidade de promessas e olheiros juvenis.',
    baseChance: 60,
    cooldownDays: 90,
  },
  {
    category: 'STADIUM_EXPANSION',
    title: 'Ampliação do Estádio & Sócio-Torcedor',
    shortLabel: 'Ampliar Estádio',
    description:
      'Propõe reforma nas arquibancadas para aumentar a capacidade do estádio e impulsionar a base de sócios.',
    baseChance: 46,
    cooldownDays: 120,
  },
  {
    category: 'SCOUTING_NETWORK',
    title: 'Modernização da Central de Olheiros',
    shortLabel: 'Central de Olheiros',
    description:
      'Pede investimento no departamento de análise e observação para ampliar o alcance de contratações.',
    baseChance: 62,
    cooldownDays: 90,
  },
  {
    category: 'BOARD_PATIENCE',
    title: 'Voto de Confiança & Paciência no Projeto',
    shortLabel: 'Pedir Paciência',
    description:
      'Reunião de alinhamento quando o cargo está pressionado (< 65% de confiança) para ganhar fôlego no projeto.',
    baseChance: 64,
    cooldownDays: 120,
  },
];

function formatMoneyBRL(val: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(val);
}

export function ensureBoardRequestsState(save: GameSave): BoardRequestsState {
  const existing = save.boardRequestsState;
  const seasonYear = save.currentSeasonYear;
  if (!existing) {
    return {
      history: [],
      lastRequestDateByCategory: {},
      approvedCountSeason: 0,
      lastSeasonYear: seasonYear,
    };
  }
  if (existing.lastSeasonYear !== seasonYear) {
    return {
      ...existing,
      approvedCountSeason: 0,
      lastSeasonYear: seasonYear,
    };
  }
  return existing;
}

function computeBudgetGrantAmount(club: Club): number {
  const repScale =
    club.reputation >= 5
      ? 28_000_000
      : club.reputation >= 4
      ? 16_000_000
      : club.reputation >= 3
      ? 7_500_000
      : club.reputation >= 2
      ? 3_200_000
      : 1_400_000;
  const divMult =
    club.division === 'EU'
      ? 1.35
      : club.division === 'A'
      ? 1.0
      : club.division === 'SA' || club.division === 'WL'
      ? 0.85
      : club.division === 'B'
      ? 0.55
      : 0.35;
  const balanceBonus = Math.max(0, Math.min(repScale * 0.4, club.finances.balance * 0.1));
  return Math.round((repScale * divMult + balanceBonus) / 100_000) * 100_000;
}

function computeWeeklySponsorBoost(club: Club): number {
  const base = Math.max(80_000, club.finances.weeklySponsor || 150_000);
  const pct = club.reputation >= 4 ? 0.1 : 0.14;
  return Math.max(25_000, Math.round((base * pct) / 5_000) * 5_000);
}

function computeStadiumSeatExpansion(club: Club): number {
  const cap = club.stadium.capacity || 20_000;
  if (cap >= 75_000) return 3_000;
  if (cap >= 45_000) return 4_500;
  if (cap >= 25_000) return 5_500;
  return 6_000;
}

export interface BoardRequestPreview {
  category: BoardRequestCategory;
  eligible: boolean;
  blockedReason?: string;
  chancePct: number;
  rewardSummary: string;
  riskSummary: string;
  cooldownDaysRemaining: number;
}

export function previewBoardRequest(
  save: GameSave,
  category: BoardRequestCategory,
  tone: BoardRequestTone
): BoardRequestPreview {
  const club = save.clubs.find((c) => c.id === save.userClubId);
  const meta =
    BOARD_REQUEST_CATALOG.find((c) => c.category === category) || BOARD_REQUEST_CATALOG[0];
  const reqState = ensureBoardRequestsState(save);
  const boardConf = save.managerCareer?.boardConfidence ?? 70;

  if (!club) {
    return {
      category,
      eligible: false,
      blockedReason: 'Clube não encontrado.',
      chancePct: 0,
      rewardSummary: '-',
      riskSummary: '-',
      cooldownDaysRemaining: 0,
    };
  }

  // Reward preview string
  let rewardSummary = '';
  if (category === 'TRANSFER_BUDGET') {
    rewardSummary = `+${formatMoneyBRL(computeBudgetGrantAmount(club))} no caixa para reforços`;
  } else if (category === 'WAGE_SUPPORT') {
    rewardSummary = `+${formatMoneyBRL(computeWeeklySponsorBoost(club))}/semana em patrocínio (suporte à folha)`;
  } else if (category === 'CT_TRAINING_UPGRADE') {
    const nextLv = Math.min(5, (club.finances.trainingFacilityLevel || 1) + 1);
    rewardSummary = `Evolução imediata do CT de Treinamento para Nível ${nextLv}/5`;
  } else if (category === 'YOUTH_ACADEMY_UPGRADE') {
    const nextLv = Math.min(5, (club.finances.youthAcademyLevel || 1) + 1);
    rewardSummary = `Evolução imediata das Categorias de Base para Nível ${nextLv}/5`;
  } else if (category === 'STADIUM_EXPANSION') {
    const seats = computeStadiumSeatExpansion(club);
    rewardSummary = `+${seats.toLocaleString('pt-BR')} lugares no estádio e +6% sócios-torcedores`;
  } else if (category === 'SCOUTING_NETWORK') {
    const curScout = club.finances.scoutingFacilityLevel ?? 1;
    rewardSummary =
      curScout < 5
        ? `Evolução da Central de Olheiros para Nível ${curScout + 1}/5`
        : `+${formatMoneyBRL(Math.round(computeBudgetGrantAmount(club) * 0.45))} de verba para scouting`;
  } else {
    rewardSummary = '+10 a +14 pontos de Confiança da Diretoria';
  }

  const riskSummary =
    tone === 'PRESSURE'
      ? 'Pressionar aumenta chance se confiança ≥ 70%, mas custa -6% de confiança se negado.'
      : tone === 'RESULTS_BASED'
      ? 'Baseado em resultados favorece boa fase (≥ 65%), com risco leve (-2%) se negado.'
      : 'Tom diplomático não reduz a confiança da diretoria caso o pedido seja negado.';

  // Season approval cap
  if (reqState.approvedCountSeason >= MAX_APPROVED_BOARD_REQUESTS_PER_SEASON) {
    return {
      category,
      eligible: false,
      blockedReason: `Limite de ${MAX_APPROVED_BOARD_REQUESTS_PER_SEASON} pedidos aprovados na temporada atingido. Novos pedidos abrirão na próxima temporada.`,
      chancePct: 0,
      rewardSummary,
      riskSummary,
      cooldownDaysRemaining: 0,
    };
  }

  // Category-specific eligibility
  if (category === 'CT_TRAINING_UPGRADE' && (club.finances.trainingFacilityLevel || 1) >= 5) {
    return {
      category,
      eligible: false,
      blockedReason: 'O CT de Treinamento já está no nível máximo (5/5).',
      chancePct: 0,
      rewardSummary,
      riskSummary,
      cooldownDaysRemaining: 0,
    };
  }
  if (category === 'YOUTH_ACADEMY_UPGRADE' && (club.finances.youthAcademyLevel || 1) >= 5) {
    return {
      category,
      eligible: false,
      blockedReason: 'As Categorias de Base já estão no nível máximo (5/5).',
      chancePct: 0,
      rewardSummary,
      riskSummary,
      cooldownDaysRemaining: 0,
    };
  }
  if (category === 'STADIUM_EXPANSION' && (club.stadium.capacity || 0) >= 95_000) {
    return {
      category,
      eligible: false,
      blockedReason: 'O estádio já atingiu a capacidade máxima estrutural (95.000 lugares).',
      chancePct: 0,
      rewardSummary,
      riskSummary,
      cooldownDaysRemaining: 0,
    };
  }
  if (category === 'BOARD_PATIENCE' && boardConf >= 65) {
    return {
      category,
      eligible: false,
      blockedReason: 'Seu cargo já está estável (confiança ≥ 65%). Este pedido só fica disponível sob pressão.',
      chancePct: 0,
      rewardSummary,
      riskSummary,
      cooldownDaysRemaining: 0,
    };
  }

  // Cooldown check
  const lastDate = reqState.lastRequestDateByCategory[category];
  if (lastDate) {
    const elapsed = Math.max(0, daysBetween(lastDate, save.currentDate));
    if (elapsed < meta.cooldownDays) {
      const rem = meta.cooldownDays - elapsed;
      return {
        category,
        eligible: false,
        blockedReason: `Aguarde mais ${rem} dias para reapresentar este pedido à diretoria.`,
        chancePct: 0,
        rewardSummary,
        riskSummary,
        cooldownDaysRemaining: rem,
      };
    }
  }

  // Compute realistic probability
  let chance = meta.baseChance;
  // Confidence impact
  if (category === 'BOARD_PATIENCE') {
    // Under pressure: higher fan confidence or club trophies helps
    const fanConf = save.managerCareer?.fanConfidence ?? 60;
    chance += Math.round((fanConf - 50) * 0.45);
  } else {
    chance += Math.round((boardConf - 62) * 0.75);
  }

  // Financial health impact
  if (club.finances.balance < 0) {
    chance -= category === 'BOARD_PATIENCE' ? 5 : 22;
  } else if (club.finances.balance >= 20_000_000) {
    chance += 8;
  }
  if (club.finances.bankLoan && club.finances.bankLoan.principalRemaining > 0) {
    chance -= 8;
  }

  // Trophy prestige boost
  const userTrophiesCount = (save.trophyHistory || []).filter((t) => t.userWon).length;
  chance += Math.min(12, userTrophiesCount * 4);

  // Tone adjustment
  if (tone === 'RESULTS_BASED') {
    chance += boardConf >= 65 ? 7 : -5;
  } else if (tone === 'PRESSURE') {
    chance += boardConf >= 70 ? 13 : -9;
  }

  chance = Math.max(12, Math.min(94, Math.round(chance)));

  return {
    category,
    eligible: true,
    chancePct: chance,
    rewardSummary,
    riskSummary,
    cooldownDaysRemaining: 0,
  };
}

export function submitBoardRequest(
  save: GameSave,
  category: BoardRequestCategory,
  tone: BoardRequestTone
): {
  approved: boolean;
  feedbackText: string;
  updatedSave: GameSave;
  record?: BoardRequestRecord;
} {
  const preview = previewBoardRequest(save, category, tone);
  if (!preview.eligible) {
    return {
      approved: false,
      feedbackText: preview.blockedReason || 'Pedido indisponível no momento.',
      updatedSave: save,
    };
  }

  const club = save.clubs.find((c) => c.id === save.userClubId);
  if (!club) {
    return { approved: false, feedbackText: 'Clube não encontrado.', updatedSave: save };
  }

  const meta =
    BOARD_REQUEST_CATALOG.find((c) => c.category === category) || BOARD_REQUEST_CATALOG[0];
  const reqState = ensureBoardRequestsState(save);

  const roll = Math.random() * 100;
  const approved = roll < preview.chancePct;
  let updatedClub: Club = { ...club };
  let nextBoardConfidence = save.managerCareer?.boardConfidence ?? 70;
  let monetaryValue: number | undefined;
  let outcomeText = '';

  if (approved) {
    if (category === 'TRANSFER_BUDGET') {
      const grant = computeBudgetGrantAmount(club);
      monetaryValue = grant;
      updatedClub = {
        ...updatedClub,
        finances: recordFinanceLedgerMutation(updatedClub.finances, {
          date: save.currentDate,
          category: 'SPONSORS',
          type: 'INCOME',
          amount: grant,
          description: 'Aporte extraordinário aprovado pela diretoria para transferências',
          applyToBalance: true,
        }),
      };
      outcomeText = `A diretoria aprovou seu pedido e liberou ${formatMoneyBRL(grant)} extras no caixa para reforços!`;
    } else if (category === 'WAGE_SUPPORT') {
      const weeklyBoost = computeWeeklySponsorBoost(club);
      monetaryValue = weeklyBoost * 52;
      updatedClub = {
        ...updatedClub,
        finances: {
          ...updatedClub.finances,
          weeklySponsor: updatedClub.finances.weeklySponsor + weeklyBoost,
        },
      };
      outcomeText = `A diretoria fechou reforço de patrocínio (+${formatMoneyBRL(weeklyBoost)}/semana) para ampliar o suporte à folha salarial!`;
    } else if (category === 'CT_TRAINING_UPGRADE') {
      const nextLv = Math.min(5, (updatedClub.finances.trainingFacilityLevel || 1) + 1);
      updatedClub = {
        ...updatedClub,
        finances: {
          ...updatedClub.finances,
          trainingFacilityLevel: nextLv,
        },
      };
      outcomeText = `A diretoria bancou o investimento e elevou o CT de Treinamento para o Nível ${nextLv}/5!`;
    } else if (category === 'YOUTH_ACADEMY_UPGRADE') {
      const nextLv = Math.min(5, (updatedClub.finances.youthAcademyLevel || 1) + 1);
      updatedClub = {
        ...updatedClub,
        finances: {
          ...updatedClub.finances,
          youthAcademyLevel: nextLv,
        },
      };
      outcomeText = `A diretoria aprovou o plano da base e elevou as Categorias de Base para o Nível ${nextLv}/5!`;
    } else if (category === 'STADIUM_EXPANSION') {
      const extraSeats = computeStadiumSeatExpansion(updatedClub);
      const extraSocios = Math.max(400, Math.round(updatedClub.finances.seasonTicketHolders * 0.06));
      const nextStadiumLv = Math.min(5, (updatedClub.finances.stadiumLevel || 1) + 1);
      updatedClub = {
        ...updatedClub,
        stadium: {
          ...updatedClub.stadium,
          capacity: Math.min(95_000, updatedClub.stadium.capacity + extraSeats),
        },
        finances: {
          ...updatedClub.finances,
          stadiumLevel: nextStadiumLv,
          seasonTicketHolders: updatedClub.finances.seasonTicketHolders + extraSocios,
        },
      };
      outcomeText = `A diretoria aprovou a reforma do ${updatedClub.stadium.name}: +${extraSeats.toLocaleString('pt-BR')} lugares e +${extraSocios.toLocaleString('pt-BR')} novos sócios-torcedores!`;
    } else if (category === 'SCOUTING_NETWORK') {
      const curScout = updatedClub.finances.scoutingFacilityLevel ?? 1;
      if (curScout < 5) {
        const nextScout = curScout + 1;
        updatedClub = {
          ...updatedClub,
          finances: {
            ...updatedClub.finances,
            scoutingFacilityLevel: nextScout,
          },
        };
        outcomeText = `A diretoria aprovou a modernização da Central de Olheiros para o Nível ${nextScout}/5!`;
      } else {
        const grant = Math.round(computeBudgetGrantAmount(club) * 0.45);
        monetaryValue = grant;
        updatedClub = {
          ...updatedClub,
          finances: recordFinanceLedgerMutation(updatedClub.finances, {
            date: save.currentDate,
            category: 'SPONSORS',
            type: 'INCOME',
            amount: grant,
            description: 'Verba extra aprovada pela diretoria para análise e scouting',
            applyToBalance: true,
          }),
        };
        outcomeText = `A diretoria liberou ${formatMoneyBRL(grant)} de verba operacional para o departamento de scouting!`;
      }
    } else {
      const gain = tone === 'DIPLOMATIC' ? 12 : 14;
      nextBoardConfidence = Math.min(72, nextBoardConfidence + gain);
      outcomeText = `O conselho deu um voto de confiança ao seu projeto (+${gain}% de confiança da diretoria), garantindo mais tempo para reagir na temporada.`;
    }
  } else {
    const confPenalty = tone === 'PRESSURE' ? 6 : tone === 'RESULTS_BASED' ? 2 : 0;
    nextBoardConfidence = Math.max(10, nextBoardConfidence - confPenalty);
    outcomeText =
      confPenalty > 0
        ? `A diretoria recusou o pedido de ${meta.shortLabel} alegando cautela orçamentária e não gostou da pressão (-${confPenalty}% de confiança).`
        : `A diretoria analisou seu pedido de ${meta.shortLabel}, mas decidiu adiar o investimento por cautela financeira neste momento.`;
  }

  const record: BoardRequestRecord = {
    id: `breq_${category}_${Date.now()}`,
    category,
    title: meta.title,
    tone,
    date: save.currentDate,
    seasonYear: save.currentSeasonYear,
    approved,
    chancePct: preview.chancePct,
    outcomeText,
    monetaryValue,
  };

  const nextRequestsState: BoardRequestsState = {
    history: [record, ...reqState.history].slice(0, 30),
    lastRequestDateByCategory: {
      ...reqState.lastRequestDateByCategory,
      [category]: save.currentDate,
    },
    approvedCountSeason: reqState.approvedCountSeason + (approved ? 1 : 0),
    lastSeasonYear: save.currentSeasonYear,
  };

  const inboxMsg: InboxMessage = {
    id: `msg_board_req_${Date.now()}`,
    title: approved
      ? `✅ Diretoria Aprovou: ${meta.shortLabel}`
      : `📋 Parecer da Diretoria: ${meta.shortLabel} Recusado`,
    message: `${outcomeText} (Reunião realizada em ${formatCalendarDate(save.currentDate)}).`,
    date: save.currentDate,
    round: save.currentRound,
    read: false,
    type: 'BOARD',
  };

  const updatedSave: GameSave = {
    ...save,
    clubs: save.clubs.map((c) => (c.id === updatedClub.id ? updatedClub : c)),
    boardRequestsState: nextRequestsState,
    managerCareer: save.managerCareer
      ? {
          ...save.managerCareer,
          boardConfidence: nextBoardConfidence,
        }
      : save.managerCareer,
    inbox: [inboxMsg, ...save.inbox],
  };

  return {
    approved,
    feedbackText: outcomeText,
    updatedSave,
    record,
  };
}
