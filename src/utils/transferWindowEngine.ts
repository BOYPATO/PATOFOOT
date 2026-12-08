import {
  Club,
  GameSave,
  InboxMessage,
  MAX_SENIOR_SQUAD_PLAYERS,
  MAX_SQUAD_SIZE,
  PendingTransferDeal,
  Player,
  RESERVED_U22_SQUAD_SLOTS,
  SQUAD_U22_MAX_AGE,
} from '../types/game';
import { daysBetween, getSeasonStartDate } from './calendarUtils';
import {
  computeDefaultReleaseClause,
  ensurePlayerContractFields,
} from './contractLifecycleEngine';
import { computeLoanEndDate } from './loanEngine';

export {
  MAX_SQUAD_SIZE,
  MAX_SENIOR_SQUAD_PLAYERS,
  SQUAD_U22_MAX_AGE,
  RESERVED_U22_SQUAD_SLOTS,
};

export function isSeniorSquadPlayer(age: number): boolean {
  return age > SQUAD_U22_MAX_AGE;
}

export interface ClubSquadQuotaSnapshot {
  currentTotal: number;
  currentSenior: number; // age > 22
  currentU22: number; // age <= 22
  projectedTotal: number;
  projectedSenior: number;
  projectedU22: number;
  maxTotal: number;
  maxSenior: number;
  reservedU22Slots: number;
  remainingTotalSlots: number;
  remainingSeniorSlots: number;
}

export function getClubSquadQuotaSnapshot(
  club: Club,
  pendingTransfers: PendingTransferDeal[] = []
): ClubSquadQuotaSnapshot {
  const currentTotal = club.squad.length;
  const currentSenior = club.squad.filter((p) => isSeniorSquadPlayer(p.age)).length;
  const currentU22 = currentTotal - currentSenior;

  let incomingTotal = 0;
  let incomingSenior = 0;
  let outgoingTotal = 0;
  let outgoingSenior = 0;

  for (const deal of pendingTransfers) {
    if (deal.toClubId === club.id) {
      const incomingAge = deal.player?.age ?? deal.playerAge ?? 24;
      if (deal.dealKind === 'SWAP') {
        const swapOut = deal.swapOutPlayerId
          ? club.squad.find((p) => p.id === deal.swapOutPlayerId)
          : undefined;
        if (isSeniorSquadPlayer(incomingAge)) incomingSenior += 1;
        if (swapOut && isSeniorSquadPlayer(swapOut.age)) outgoingSenior += 1;
      } else {
        incomingTotal += 1;
        if (isSeniorSquadPlayer(incomingAge)) incomingSenior += 1;
      }
    }
    if (
      deal.fromClubId === club.id &&
      (deal.dealKind === 'SALE_OUT' || deal.dealKind === 'LOAN_OUT')
    ) {
      const outgoingAge =
        deal.player?.age ??
        deal.playerAge ??
        club.squad.find((p) => p.id === deal.playerId)?.age ??
        24;
      outgoingTotal += 1;
      if (isSeniorSquadPlayer(outgoingAge)) outgoingSenior += 1;
    }
  }

  const projectedTotal = Math.max(0, currentTotal + incomingTotal - outgoingTotal);
  const projectedSenior = Math.max(0, currentSenior + incomingSenior - outgoingSenior);
  const projectedU22 = Math.max(0, projectedTotal - projectedSenior);

  return {
    currentTotal,
    currentSenior,
    currentU22,
    projectedTotal,
    projectedSenior,
    projectedU22,
    maxTotal: MAX_SQUAD_SIZE,
    maxSenior: MAX_SENIOR_SQUAD_PLAYERS,
    reservedU22Slots: RESERVED_U22_SQUAD_SLOTS,
    remainingTotalSlots: Math.max(0, MAX_SQUAD_SIZE - projectedTotal),
    remainingSeniorSlots: Math.max(0, MAX_SENIOR_SQUAD_PLAYERS - projectedSenior),
  };
}

export function getClubProjectedSquadSize(
  club: Club,
  pendingTransfers: PendingTransferDeal[] = []
): number {
  return getClubSquadQuotaSnapshot(club, pendingTransfers).projectedTotal;
}

export function evaluateClubSquadRegistration(
  club: Club,
  pendingTransfers: PendingTransferDeal[] = [],
  incomingPlayerAge?: number,
  swapOutPlayer?: Pick<Player, 'id' | 'age'> | null,
  hasOutgoingSwapFlag?: boolean
): {
  allowed: boolean;
  reasonCode?: 'SQUAD_FULL' | 'SENIOR_QUOTA_FULL';
  reasonMessage?: string;
  snapshot: ClubSquadQuotaSnapshot;
} {
  const snapshot = getClubSquadQuotaSnapshot(club, pendingTransfers);
  const hasSwap = Boolean(swapOutPlayer) || Boolean(hasOutgoingSwapFlag);
  const nextTotal = hasSwap ? snapshot.projectedTotal : snapshot.projectedTotal + 1;

  if (nextTotal > MAX_SQUAD_SIZE) {
    return {
      allowed: false,
      reasonCode: 'SQUAD_FULL',
      reasonMessage: `Seu elenco atingiu o limite máximo de ${MAX_SQUAD_SIZE} jogadores (${snapshot.projectedTotal}/${MAX_SQUAD_SIZE}). Venda, empreste ou inclua um atleta em troca antes de contratar.`,
      snapshot,
    };
  }

  if (incomingPlayerAge !== undefined && isSeniorSquadPlayer(incomingPlayerAge)) {
    const swapOutIsSenior = swapOutPlayer ? isSeniorSquadPlayer(swapOutPlayer.age) : false;
    const nextSenior = snapshot.projectedSenior + 1 - (swapOutIsSenior ? 1 : 0);
    if (nextSenior > MAX_SENIOR_SQUAD_PLAYERS) {
      return {
        allowed: false,
        reasonCode: 'SENIOR_QUOTA_FULL',
        reasonMessage: `Limite de ${MAX_SENIOR_SQUAD_PLAYERS} jogadores acima de ${SQUAD_U22_MAX_AGE} anos atingido (${snapshot.projectedSenior}/${MAX_SENIOR_SQUAD_PLAYERS}). As outras ${RESERVED_U22_SQUAD_SLOTS} vagas do elenco de ${MAX_SQUAD_SIZE} atletas são exclusivas para jogadores de até ${SQUAD_U22_MAX_AGE} anos (Sub-22). Venda/empreste um atleta acima de ${SQUAD_U22_MAX_AGE} anos ou contrate um Sub-22.`,
        snapshot,
      };
    }
  }

  return { allowed: true, snapshot };
}

export function canClubRegisterNewPlayer(
  club: Club,
  pendingTransfers: PendingTransferDeal[] = [],
  hasOutgoingSwap: boolean = false,
  incomingPlayerAge?: number,
  swapOutPlayer?: Pick<Player, 'id' | 'age'> | null
): boolean {
  return evaluateClubSquadRegistration(
    club,
    pendingTransfers,
    incomingPlayerAge,
    swapOutPlayer,
    hasOutgoingSwap
  ).allowed;
}

export interface TransferWindowStatus {
  isOpen: boolean;
  windowCode: 'JAN_FEB' | 'JUL_AUG' | 'CLOSED_MAR_JUN' | 'CLOSED_SEP_DEC';
  windowTitle: string;
  shortBadge: string;
  closesOnDate?: string; // YYYY-MM-DD when currently open
  closesOnDisplay?: string; // DD/MM/YYYY
  nextOpenDate: string; // YYYY-MM-DD (used as arrivalDate for pending transfers)
  nextOpenDisplay: string; // DD/MM/YYYY (human-facing presentation date)
  nextWindowLabel: string; // Ex: '01/07/2026 (Janela de Julho a Agosto)'
  daysUntilChange: number;
  isDeadlineWeek: boolean;
}

/**
 * Calcula o status oficial da Janela de Transferências para uma data YYYY-MM-DD:
 * - Europa (division === 'EU'):
 *   - 1ª Janela ABERTA: 01/01 até 31/01
 *   - FECHADA: 01/02 até 30/06 -> reabre em 01/07 do mesmo ano
 *   - 2ª Janela ABERTA: 01/07 até 31/08
 *   - FECHADA: 01/09 até 31/12 -> reabre em 01/01 do ano seguinte
 * - Brasil / Padrão CBF 2027:
 *   - 1ª Janela ABERTA: 04/01 até 02/03
 *   - FECHADA: 03/03 até 18/07 -> reabre em 19/07 do mesmo ano
 *   - 2ª Janela ABERTA: 19/07 até 10/09
 *   - FECHADA: 11/09 até 03/01 -> reabre em 04/01 do ano seguinte
 */
export function getTransferWindowStatus(
  dateStr?: string,
  clubOrDivision?: Pick<Club, 'division'> | Club['division']
): TransferWindowStatus {
  const safeDate =
    dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? dateStr : '2027-01-06';
  const [year, month, day] = safeDate.split('-').map(Number);

  const isEurope =
    typeof clubOrDivision === 'string'
      ? clubOrDivision === 'EU'
      : clubOrDivision?.division === 'EU';

  if (isEurope) {
    // 1ª Janela Europeia (Inverno): 01/01 até 31/01
    if (month === 1) {
      const closesOnDate = `${year}-01-31`;
      const closesOnDisplay = `31/01/${year}`;
      const daysLeft = Math.max(0, daysBetween(safeDate, closesOnDate));
      const isDeadlineWeek = day >= 25;

      return {
        isOpen: true,
        windowCode: 'JAN_FEB',
        windowTitle: '1ª Janela Europeia Aberta (01/01 a 31/01)',
        shortBadge: 'Janela Europa Aberta (até 31/01)',
        closesOnDate,
        closesOnDisplay,
        nextOpenDate: safeDate,
        nextOpenDisplay: 'Imediata',
        nextWindowLabel: 'Inscrição Imediata (1ª Janela Europeia)',
        daysUntilChange: daysLeft,
        isDeadlineWeek,
      };
    }

    // 2ª Janela Europeia (Verão): 01/07 até 31/08
    if (month === 7 || month === 8) {
      const closesOnDate = `${year}-08-31`;
      const closesOnDisplay = `31/08/${year}`;
      const daysLeft = Math.max(0, daysBetween(safeDate, closesOnDate));
      const isDeadlineWeek = month === 8 && day >= 25;

      return {
        isOpen: true,
        windowCode: 'JUL_AUG',
        windowTitle: '2ª Janela Europeia Aberta (01/07 a 31/08)',
        shortBadge: 'Janela Europa Aberta (01/07–31/08)',
        closesOnDate,
        closesOnDisplay,
        nextOpenDate: safeDate,
        nextOpenDisplay: 'Imediata',
        nextWindowLabel: 'Inscrição Imediata (2ª Janela Europeia)',
        daysUntilChange: daysLeft,
        isDeadlineWeek,
      };
    }

    // Fechada na Europa: 01/02 até 30/06 -> reabre em 01/07 do mesmo ano
    if (month >= 2 && month <= 6) {
      const nextOpenDate = `${year}-07-01`;
      const nextOpenDisplay = `01/07/${year}`;
      const daysUntil = Math.max(1, daysBetween(safeDate, nextOpenDate));

      return {
        isOpen: false,
        windowCode: 'CLOSED_MAR_JUN',
        windowTitle: 'Janela Europeia Fechada (Reabre em 01/07)',
        shortBadge: 'Janela Fechada · Abre 01/07',
        nextOpenDate,
        nextOpenDisplay,
        nextWindowLabel: `01/07/${year} (2ª Janela Europeia · 01/07 a 31/08)`,
        daysUntilChange: daysUntil,
        isDeadlineWeek: false,
      };
    }

    // Fechada na Europa: 01/09 até 31/12 -> reabre em 01/01 do ano seguinte
    const nextYear = year + 1;
    const nextOpenDate = `${nextYear}-01-01`;
    const nextOpenDisplay = `01/01/${nextYear}`;
    const daysUntil = Math.max(1, daysBetween(safeDate, nextOpenDate));

    return {
      isOpen: false,
      windowCode: 'CLOSED_SEP_DEC',
      windowTitle: `Janela Europeia Fechada (Reabre em 01/01/${nextYear})`,
      shortBadge: `Janela Fechada · Abre 01/01/${nextYear}`,
      nextOpenDate,
      nextOpenDisplay,
      nextWindowLabel: `01/01/${nextYear} (1ª Janela Europeia · 01/01 a 31/01)`,
      daysUntilChange: daysUntil,
      isDeadlineWeek: false,
    };
  }

  // Fechada pré-abertura: 01/01 até 03/01 -> abre em 04/01 do mesmo ano
  if (month === 1 && day < 4) {
    const nextOpenDate = `${year}-01-04`;
    const nextOpenDisplay = `04/01/${year}`;
    const daysUntil = Math.max(1, daysBetween(safeDate, nextOpenDate));

    return {
      isOpen: false,
      windowCode: 'CLOSED_SEP_DEC',
      windowTitle: `Janela Fechada (Abre em 04/01/${year})`,
      shortBadge: `Janela Fechada · Abre 04/01/${year}`,
      nextOpenDate,
      nextOpenDisplay,
      nextWindowLabel: `04/01/${year} (1ª Janela · 04/01 a 02/03)`,
      daysUntilChange: daysUntil,
      isDeadlineWeek: false,
    };
  }

  // 1ª Janela CBF: 04/01 até 02/03
  if ((month === 1 && day >= 4) || month === 2 || (month === 3 && day <= 2)) {
    const closesOnDate = `${year}-03-02`;
    const closesOnDisplay = `02/03/${year}`;
    const daysLeft = Math.max(0, daysBetween(safeDate, closesOnDate));
    const isDeadlineWeek =
      (month === 2 && day >= 24) || (month === 3 && day <= 2);

    return {
      isOpen: true,
      windowCode: 'JAN_FEB',
      windowTitle: '1ª Janela Aberta (04/01 a 02/03)',
      shortBadge: '1ª Janela Aberta (até 02/03)',
      closesOnDate,
      closesOnDisplay,
      nextOpenDate: safeDate,
      nextOpenDisplay: 'Imediata',
      nextWindowLabel: 'Inscrição Imediata (1ª Janela Aberta)',
      daysUntilChange: daysLeft,
      isDeadlineWeek,
    };
  }

  // 2ª Janela CBF: 19/07 até 10/09
  if ((month === 7 && day >= 19) || month === 8 || (month === 9 && day <= 10)) {
    const closesOnDate = `${year}-09-10`;
    const closesOnDisplay = `10/09/${year}`;
    const daysLeft = Math.max(0, daysBetween(safeDate, closesOnDate));
    const isDeadlineWeek = month === 9 && day >= 3 && day <= 10;

    return {
      isOpen: true,
      windowCode: 'JUL_AUG',
      windowTitle: '2ª Janela Aberta (19/07 a 10/09)',
      shortBadge: '2ª Janela Aberta (19/07–10/09)',
      closesOnDate,
      closesOnDisplay,
      nextOpenDate: safeDate,
      nextOpenDisplay: 'Imediata',
      nextWindowLabel: 'Inscrição Imediata (2ª Janela Aberta)',
      daysUntilChange: daysLeft,
      isDeadlineWeek,
    };
  }

  // Fechada: 03/03 até 18/07 (reabre em 19/07 do mesmo ano)
  if ((month === 3 && day >= 3) || (month >= 4 && month <= 6) || (month === 7 && day < 19)) {
    const nextOpenDate = `${year}-07-19`;
    const nextOpenDisplay = `19/07/${year}`;
    const daysUntil = Math.max(1, daysBetween(safeDate, nextOpenDate));

    return {
      isOpen: false,
      windowCode: 'CLOSED_MAR_JUN',
      windowTitle: 'Janela Fechada (Reabre em 19/07)',
      shortBadge: 'Janela Fechada · Abre 19/07',
      nextOpenDate,
      nextOpenDisplay,
      nextWindowLabel: `19/07/${year} (2ª Janela · 19/07 a 10/09)`,
      daysUntilChange: daysUntil,
      isDeadlineWeek: false,
    };
  }

  // Fechada: 11/09 até 31/12 (reabre em 04/01 do ano seguinte)
  const nextYear = year + 1;
  const nextOpenDate = `${nextYear}-01-04`;
  const seasonOpenRefDate = getSeasonStartDate(nextYear);
  const nextOpenDisplay = `04/01/${nextYear}`;
  const daysUntil = Math.max(1, daysBetween(safeDate, seasonOpenRefDate));

  return {
    isOpen: false,
    windowCode: 'CLOSED_SEP_DEC',
    windowTitle: `Janela Fechada (Reabre em 04/01/${nextYear})`,
    shortBadge: `Janela Fechada · Abre 04/01/${nextYear}`,
    nextOpenDate,
    nextOpenDisplay,
    nextWindowLabel: `04/01/${nextYear} (1ª Janela · 04/01 a 02/03)`,
    daysUntilChange: daysUntil,
    isDeadlineWeek: false,
  };
}

export function isTransferWindowOpen(
  dateStr?: string,
  clubOrDivision?: Pick<Club, 'division'> | Club['division']
): boolean {
  return getTransferWindowStatus(dateStr, clubOrDivision).isOpen;
}

export function findPendingTransferForPlayer(
  pendingTransfers: PendingTransferDeal[] | undefined,
  playerId: string
): PendingTransferDeal | undefined {
  if (!pendingTransfers || pendingTransfers.length === 0) return undefined;
  return pendingTransfers.find(
    (d) => d.playerId === playerId || d.swapOutPlayerId === playerId
  );
}

function rebalanceSquadAfterDeparture(squad: Player[]): Player[] {
  const startersCount = squad.filter((p) => p.isStarter).length;
  if (startersCount >= 11 || squad.length === 0) return squad;

  const needed = 11 - startersCount;
  const usedSlots = new Set(
    squad.filter((p) => p.isStarter && p.pitchSlot !== undefined).map((p) => p.pitchSlot as number)
  );
  const freeSlots: number[] = [];
  for (let s = 0; s < 11; s++) {
    if (!usedSlots.has(s)) freeSlots.push(s);
  }

  const healthyBench = [...squad]
    .filter((p) => !p.isStarter && p.injuryWeeks === 0 && !p.isSuspended)
    .sort((a, b) => b.overall - a.overall);
  const fallbackBench = [...squad]
    .filter((p) => !p.isStarter)
    .sort((a, b) => b.overall - a.overall);

  const promotedMap = new Map<string, number>();
  const pool = healthyBench.length >= needed ? healthyBench : fallbackBench;
  for (let i = 0; i < Math.min(needed, pool.length); i++) {
    promotedMap.set(pool[i].id, freeSlots[i] ?? i);
  }

  return squad.map((p) => {
    const assignedSlot = promotedMap.get(p.id);
    if (assignedSlot !== undefined) {
      return {
        ...p,
        isStarter: true,
        isSubstitute: false,
        pitchSlot: assignedSlot,
      };
    }
    return p;
  });
}

function formatDateBR(dateStr: string): string {
  if (!dateStr || !dateStr.includes('-')) return dateStr;
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

/**
 * Processa mudanças de status da Janela de Transferências ao avançar datas ou virar a temporada,
 * emitindo comunicados oficiais na Caixa de Entrada e regularizando automaticamente todos os
 * jogadores já contratados/negociados (`pendingTransfers`) quando a janela abre!
 */
export function processTransferWindowTransitions(
  prevDate: string,
  state: GameSave,
  options?: { isNewSeasonTurn?: boolean }
): GameSave {
  const userClub = state.clubs.find((c) => c.id === state.userClubId);
  const prevWin = getTransferWindowStatus(prevDate, userClub);
  const currWin = getTransferWindowStatus(state.currentDate, userClub);
  const newInbox: InboxMessage[] = [];

  // 1. Aviso de fechamento ou abertura de janela durante a temporada
  if (!options?.isNewSeasonTurn && prevDate !== state.currentDate) {
    if (prevWin.isOpen && !currWin.isOpen) {
      newInbox.push({
        id: `win_closed_${state.currentDate}_${Date.now()}`,
        title: `🔒 Janela de Transferências Encerrada`,
        message: `O período de registros foi encerrado hoje (${formatDateBR(
          state.currentDate
        )}). Você pode acertar compras, vendas e empréstimos fora da janela, mas os jogadores só mudam de clube quando a janela reabrir em ${
          currWin.nextOpenDisplay
        }.`,
        date: state.currentDate,
        round: state.currentRound,
        read: false,
        type: 'TRANSFER',
      });
    } else if (!prevWin.isOpen && currWin.isOpen) {
      newInbox.push({
        id: `win_opened_${state.currentDate}_${Date.now()}`,
        title: `🟢 ${currWin.windowTitle}!`,
        message: `O mercado de inscrições está oficialmente aberto até ${
          currWin.closesOnDisplay || 'o encerramento do período'
        }! Contratações e vendas fechadas agora acontecem imediatamente, e todos os acordos agendados fora da janela estão sendo efetivados.`,
        date: state.currentDate,
        round: state.currentRound,
        read: false,
        type: 'TRANSFER',
      });
    }
  }

  // 2. Efetivar negócios engatilhados (`pendingTransfers`) quando a janela abre ou a data de apresentação chega
  const pendingList = state.pendingTransfers || [];
  if (pendingList.length === 0) {
    if (newInbox.length === 0) return state;
    return {
      ...state,
      inbox: [...newInbox, ...state.inbox],
    };
  }

  const dueDeals = pendingList.filter(
    (d) => d.arrivalDate <= state.currentDate && (currWin.isOpen || prevDate < d.arrivalDate)
  );
  const remainingDeals = pendingList.filter(
    (d) => !(d.arrivalDate <= state.currentDate && (currWin.isOpen || prevDate < d.arrivalDate))
  );

  if (dueDeals.length === 0) {
    if (newInbox.length === 0) return state;
    return {
      ...state,
      inbox: [...newInbox, ...state.inbox],
    };
  }

  let clubs: Club[] = state.clubs.map((c) => ({ ...c, squad: [...c.squad] }));
  const arrivedUserNames: string[] = [];
  const departedUserNames: string[] = [];

  for (const deal of dueDeals) {
    const isIncomingToUser = deal.toClubId === state.userClubId;
    const isOutgoingFromUser = deal.fromClubId === state.userClubId;

    if (isIncomingToUser) {
      const userClubIdx = clubs.findIndex((c) => c.id === state.userClubId);
      if (userClubIdx < 0) continue;

      const fromClubIdx = deal.fromClubId
        ? clubs.findIndex((c) => c.id === deal.fromClubId)
        : -1;

      // Locate live player in seller club if still there, or fallback to snapshot
      let sourcePlayer: Player = deal.player;
      if (fromClubIdx >= 0) {
        const liveInSeller = clubs[fromClubIdx].squad.find((p) => p.id === deal.playerId);
        if (liveInSeller) {
          sourcePlayer = liveInSeller;
        }
        clubs[fromClubIdx] = {
          ...clubs[fromClubIdx],
          squad: rebalanceSquadAfterDeparture(
            clubs[fromClubIdx].squad.filter((p) => p.id !== deal.playerId)
          ),
        };
      } else if (options?.isNewSeasonTurn) {
        // Free agent / scouted player snapshot ages +1 across season turn
        sourcePlayer = {
          ...sourcePlayer,
          age: sourcePlayer.age + 1,
          condition: 100,
        };
      }

      // Handle swap-out player moving from userClub -> sellerClub simultaneously
      let currentUserSquad = clubs[userClubIdx].squad;
      if (deal.swapOutPlayerId && fromClubIdx >= 0) {
        const swapOut = currentUserSquad.find((p) => p.id === deal.swapOutPlayerId);
        if (swapOut) {
          currentUserSquad = rebalanceSquadAfterDeparture(
            currentUserSquad.filter((p) => p.id !== swapOut.id)
          );
          let sellerSquadBase = [...clubs[fromClubIdx].squad];
          while (sellerSquadBase.length >= MAX_SQUAD_SIZE) {
            const cut = [...sellerSquadBase]
              .filter((p) => !p.isStarter && !p.isLoan)
              .sort((a, b) => a.overall - b.overall)[0];
            if (!cut) break;
            sellerSquadBase = sellerSquadBase.filter((p) => p.id !== cut.id);
          }
          const sellerNextNum =
            Math.max(...sellerSquadBase.map((p) => p.squadNumber), 20) + 1;
          clubs[fromClubIdx] = {
            ...clubs[fromClubIdx],
            squad: [
              ...sellerSquadBase,
              {
                ...swapOut,
                isStarter: false,
                isSubstitute: true,
                pitchSlot: undefined,
                isListedForSale: false,
                isListedForLoan: false,
                squadNumber: sellerNextNum,
              },
            ].slice(0, MAX_SQUAD_SIZE),
          };
          departedUserNames.push(`${swapOut.name} (envolvido na troca c/ ${deal.fromClubName})`);
        }
      }

      // Avoid adding duplicate if somehow already in user squad
      if (!currentUserSquad.some((p) => p.id === sourcePlayer.id)) {
        const nextNum = Math.max(...currentUserSquad.map((p) => p.squadNumber), 20) + 1;
        let registeredPlayer: Player;

        if (deal.dealKind === 'LOAN_IN') {
          const durRounds = deal.loanDurationRounds || 19;
          const durMonths: 6 | 12 =
            deal.loanDurationMonths || (durRounds <= 20 ? 6 : 12);
          const loanStartDate = state.currentDate;
          const loanEndDate = computeLoanEndDate(loanStartDate, durMonths);
          registeredPlayer = ensurePlayerContractFields({
            ...sourcePlayer,
            wage: deal.offeredWage,
            isStarter: false,
            isSubstitute: true,
            pitchSlot: undefined,
            isListedForSale: false,
            isListedForLoan: false,
            squadNumber: nextNum,
            isLoan: true,
            loanParentClubId: deal.fromClubId,
            loanCurrentClubId: state.userClubId,
            loanRoundsRemaining: durRounds,
            loanDurationMonths: durMonths,
            loanStartDate,
            loanEndDate,
            loanWageContributionPct: deal.loanWageSharePct ?? 50,
            loanOriginalWage: sourcePlayer.wage,
            loanBuyOptionFee: deal.loanBuyOptionFee,
            loanBuyObligation: deal.loanBuyObligation,
            morale: 'Excelente',
          });
        } else {
          const years = Math.max(
            1,
            Math.min(
              5,
              deal.offeredContractYears || (deal.dealKind === 'RELEASE_CLAUSE' ? 4 : 3)
            )
          );
          registeredPlayer = ensurePlayerContractFields({
            ...sourcePlayer,
            wage: deal.offeredWage,
            contractYears: years,
            releaseClause: computeDefaultReleaseClause({
              ...sourcePlayer,
              wage: deal.offeredWage,
            }),
            preContractClubId: undefined,
            preContractClubName: undefined,
            preContractWage: undefined,
            preContractYears: undefined,
            isLoan: false,
            loanParentClubId: undefined,
            loanCurrentClubId: undefined,
            loanRoundsRemaining: undefined,
            loanDurationMonths: undefined,
            loanStartDate: undefined,
            loanEndDate: undefined,
            loanOriginalWage: undefined,
            isStarter: false,
            isSubstitute: true,
            pitchSlot: undefined,
            isListedForSale: false,
            isListedForLoan: false,
            squadNumber: nextNum,
            morale: 'Excelente',
          });
        }

        clubs[userClubIdx] = {
          ...clubs[userClubIdx],
          squad: [...currentUserSquad, registeredPlayer],
        };
        arrivedUserNames.push(
          `${registeredPlayer.name} (${registeredPlayer.detailedRole}, OVR ${registeredPlayer.overall}, ex-${deal.fromClubName})`
        );
      } else {
        clubs[userClubIdx] = {
          ...clubs[userClubIdx],
          squad: currentUserSquad,
        };
      }
    } else if (isOutgoingFromUser) {
      const userClubIdx = clubs.findIndex((c) => c.id === state.userClubId);
      const buyerClubIdx = clubs.findIndex((c) => c.id === deal.toClubId);
      if (userClubIdx < 0 || buyerClubIdx < 0) continue;

      const outPlayer = clubs[userClubIdx].squad.find((p) => p.id === deal.playerId);
      if (!outPlayer) continue;

      clubs[userClubIdx] = {
        ...clubs[userClubIdx],
        squad: rebalanceSquadAfterDeparture(
          clubs[userClubIdx].squad.filter((p) => p.id !== outPlayer.id)
        ),
      };

      let buyerBaseSquad = [...clubs[buyerClubIdx].squad];
      while (buyerBaseSquad.length >= MAX_SQUAD_SIZE) {
        const cut = [...buyerBaseSquad]
          .filter((p) => !p.isStarter && !p.isLoan)
          .sort((a, b) => a.overall - b.overall)[0];
        if (!cut) break;
        buyerBaseSquad = buyerBaseSquad.filter((p) => p.id !== cut.id);
      }

      const buyerNextNum =
        Math.max(...buyerBaseSquad.map((p) => p.squadNumber), 20) + 1;

      const outLoanMonths: 6 | 12 =
        deal.loanDurationMonths ||
        ((deal.loanDurationRounds || 19) <= 20 ? 6 : 12);
      const movedPlayer: Player =
        deal.dealKind === 'LOAN_OUT'
          ? {
              ...outPlayer,
              isStarter: false,
              isSubstitute: true,
              pitchSlot: undefined,
              isListedForSale: false,
              isListedForLoan: false,
              isLoan: true,
              loanParentClubId: state.userClubId,
              loanCurrentClubId: deal.toClubId,
              loanRoundsRemaining: deal.loanDurationRounds || 19,
              loanDurationMonths: outLoanMonths,
              loanStartDate: state.currentDate,
              loanEndDate: computeLoanEndDate(state.currentDate, outLoanMonths),
              loanWageContributionPct: deal.loanWageSharePct ?? 70,
              loanOriginalWage: outPlayer.wage,
              loanBuyOptionFee: deal.loanBuyOptionFee,
              loanBuyObligation: deal.loanBuyObligation,
              squadNumber: buyerNextNum,
            }
          : {
              ...outPlayer,
              wage: deal.offeredWage || outPlayer.wage,
              contractYears: 3,
              isStarter: false,
              isSubstitute: true,
              pitchSlot: undefined,
              isListedForSale: false,
              isListedForLoan: false,
              askingPrice: undefined,
              squadNumber: buyerNextNum,
            };

      clubs[buyerClubIdx] = {
        ...clubs[buyerClubIdx],
        squad: [...buyerBaseSquad, movedPlayer].slice(0, MAX_SQUAD_SIZE),
      };

      departedUserNames.push(
        `${outPlayer.name} (${deal.dealKind === 'LOAN_OUT' ? 'emprestado ao' : 'transferido ao'} ${deal.toClubName})`
      );
    }
  }

  if (arrivedUserNames.length > 0 || departedUserNames.length > 0) {
    const parts: string[] = [];
    if (arrivedUserNames.length > 0) {
      parts.push(
        `Reforços regularizados no BID e integrados ao elenco: ${arrivedUserNames.join(', ')}.`
      );
    }
    if (departedUserNames.length > 0) {
      parts.push(`Saídas concluídas na abertura da janela: ${departedUserNames.join(', ')}.`);
    }

    newInbox.unshift({
      id: `pending_tr_delivered_${state.currentDate}_${Date.now()}`,
      title:
        arrivedUserNames.length > 0
          ? `🛬 Apresentação Oficial na Abertura da Janela (${arrivedUserNames.length} reforço${
              arrivedUserNames.length > 1 ? 's' : ''
            })!`
          : `📤 Transferências Agendadas Efetivadas na Janela`,
      message: `${parts.join(
        ' '
      )} Os atletas recém-chegados já estão disponíveis na tela de Escalação!`,
      date: options?.isNewSeasonTurn ? formatDateBR(state.currentDate) : state.currentDate,
      round: state.currentRound,
      read: false,
      type: 'TRANSFER',
    });
  }

  return {
    ...state,
    clubs,
    pendingTransfers: remainingDeals,
    inbox: [...newInbox, ...state.inbox],
  };
}
