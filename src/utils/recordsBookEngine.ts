import {
  BrokenRecordEvent,
  Club,
  ClubRecordEntry,
  ClubRecordId,
  ClubRecordsBookState,
  Fixture,
  InboxMessage,
} from '../types/game';
import { COMPETITIONS_CATALOG } from './competitionsEngine';

function formatMoneyCompact(val: number): string {
  if (val >= 1_000_000) {
    return `R$ ${(val / 1_000_000).toFixed(val % 1_000_000 === 0 ? 0 : 1)}M`;
  }
  if (val >= 1_000) {
    return `R$ ${Math.round(val / 1_000)} mil`;
  }
  return `R$ ${Math.round(val).toLocaleString('pt-BR')}`;
}

/**
 * Inicializa o Livro de Recordes Quebráveis do clube com marcas históricas realistas
 * calibradas à reputação e divisão do clube (desafiadoras, mas genuinamente quebráveis).
 */
export function createInitialClubRecordsBook(club: Club, seasonYear: number): ClubRecordsBookState {
  const rep = Math.max(1, Math.min(5, club.reputation || 3));
  const isTopTier = club.division === 'A' || club.division === 'EU' || club.division === 'SA';

  const biggestWinMargin = rep >= 5 ? 5 : rep >= 4 ? 4 : 3;
  const unbeatenTarget = rep >= 5 ? 14 : rep >= 4 ? 11 : rep >= 3 ? 9 : 7;
  const winStreakTarget = rep >= 5 ? 8 : rep >= 4 ? 7 : rep >= 3 ? 6 : 5;
  const cleanSheetTarget = rep >= 5 ? 5 : rep >= 4 ? 4 : 3;
  const seasonScorerTarget = rep >= 5 ? 24 : rep >= 4 ? 20 : rep >= 3 ? 17 : 14;
  const seasonAssistTarget = rep >= 5 ? 14 : rep >= 4 ? 12 : rep >= 3 ? 10 : 8;
  const allTimeEraScorerTarget = rep >= 5 ? 35 : rep >= 4 ? 28 : 22;

  const baseTransferScale =
    club.division === 'EU'
      ? rep >= 5
        ? 95_000_000
        : rep >= 4
        ? 45_000_000
        : 18_000_000
      : isTopTier
      ? rep >= 5
        ? 42_000_000
        : rep >= 4
        ? 24_000_000
        : 12_000_000
      : rep >= 3
      ? 5_000_000
      : 1_500_000;

  const baseGateIncome = Math.max(
    120_000,
    Math.round(((club.stadium?.capacity || 20000) * (club.stadium?.ticketPrice || 45) * 0.88) / 10_000) * 10_000
  );

  const records: ClubRecordEntry[] = [
    {
      id: 'BIGGEST_WIN',
      title: 'Maior Goleada da História',
      category: 'TIME',
      value: biggestWinMargin,
      displayValue: `${biggestWinMargin}x0 (+${biggestWinMargin} gols)`,
      holderName: club.shortName,
      context: `Marca histórica anterior do clube`,
      seasonYear: seasonYear - 3,
      brokenByUser: false,
    },
    {
      id: 'UNBEATEN_STREAK',
      title: 'Maior Sequência Invicta',
      category: 'TIME',
      value: unbeatenTarget,
      displayValue: `${unbeatenTarget} jogos sem perder`,
      holderName: club.shortName,
      context: `Série histórica de invencibilidade`,
      seasonYear: seasonYear - 2,
      brokenByUser: false,
    },
    {
      id: 'WIN_STREAK',
      title: 'Maior Sequência de Vitórias',
      category: 'TIME',
      value: winStreakTarget,
      displayValue: `${winStreakTarget} vitórias seguidas`,
      holderName: club.shortName,
      context: `Série histórica de triunfos consecutivos`,
      seasonYear: seasonYear - 4,
      brokenByUser: false,
    },
    {
      id: 'CLEAN_SHEET_STREAK',
      title: 'Defesa Intransponível (Sem Sofrer Gols)',
      category: 'TIME',
      value: cleanSheetTarget,
      displayValue: `${cleanSheetTarget} jogos seguidos sem sofrer gol`,
      holderName: club.shortName,
      context: `Marca defensiva histórica`,
      seasonYear: seasonYear - 2,
      brokenByUser: false,
    },
    {
      id: 'SEASON_TOP_SCORER',
      title: 'Maior Artilheiro em uma Temporada',
      category: 'INDIVIDUAL',
      value: seasonScorerTarget,
      displayValue: `${seasonScorerTarget} gols na temporada`,
      holderName: 'Ídolo Histórico',
      context: `Recorde anual do ${club.shortName}`,
      seasonYear: seasonYear - 5,
      brokenByUser: false,
    },
    {
      id: 'SEASON_TOP_ASSISTER',
      title: 'Maior Garçom em uma Temporada',
      category: 'INDIVIDUAL',
      value: seasonAssistTarget,
      displayValue: `${seasonAssistTarget} assistências na temporada`,
      holderName: 'Maestro Histórico',
      context: `Recorde de assistências do ${club.shortName}`,
      seasonYear: seasonYear - 3,
      brokenByUser: false,
    },
    {
      id: 'ALL_TIME_SCORER',
      title: 'Maior Artilheiro da Era no Clube',
      category: 'INDIVIDUAL',
      value: allTimeEraScorerTarget,
      displayValue: `${allTimeEraScorerTarget} gols acumulados`,
      holderName: 'Artilheiro Lendário',
      context: `Meta de artilharia acumulada sob sua gestão`,
      seasonYear: seasonYear - 6,
      brokenByUser: false,
    },
    {
      id: 'RECORD_TRANSFER_SALE',
      title: 'Maior Venda da História do Clube',
      category: 'MERCADO',
      value: baseTransferScale,
      displayValue: formatMoneyCompact(baseTransferScale),
      holderName: 'Negociação Histórica',
      context: `Maior receita em uma venda do ${club.shortName}`,
      seasonYear: seasonYear - 2,
      brokenByUser: false,
    },
    {
      id: 'RECORD_TRANSFER_SIGNING',
      title: 'Maior Contratação da História do Clube',
      category: 'MERCADO',
      value: Math.round(baseTransferScale * 0.85),
      displayValue: formatMoneyCompact(Math.round(baseTransferScale * 0.85)),
      holderName: 'Reforço Histórico',
      context: `Maior investimento em um atleta do ${club.shortName}`,
      seasonYear: seasonYear - 1,
      brokenByUser: false,
    },
    {
      id: 'BIGGEST_MATCHDAY_INCOME',
      title: 'Maior Renda de Bilheteria em Jogo',
      category: 'MERCADO',
      value: baseGateIncome,
      displayValue: formatMoneyCompact(baseGateIncome),
      holderName: club.stadium?.name || 'Estádio do Clube',
      context: `Recorde de arrecadação em casa`,
      seasonYear: seasonYear - 1,
      brokenByUser: false,
    },
  ];

  return {
    clubId: club.id,
    records,
    currentUnbeatenStreak: 0,
    currentWinStreak: 0,
    currentCleanSheetStreak: 0,
    careerScorerTotals: {},
    brokenHistory: [],
  };
}

export function ensureClubRecordsBook(
  existing: ClubRecordsBookState | undefined,
  club: Club,
  seasonYear: number
): ClubRecordsBookState {
  if (!existing || existing.clubId !== club.id || !Array.isArray(existing.records) || existing.records.length === 0) {
    return createInitialClubRecordsBook(club, seasonYear);
  }
  return existing;
}

function applyRecordBreak(
  book: ClubRecordsBookState,
  recordId: ClubRecordId,
  newValue: number,
  newDisplayValue: string,
  holderName: string,
  context: string,
  date: string,
  seasonYear: number,
  currentRound: number
): {
  updatedBook: ClubRecordsBookState;
  inboxMessage: InboxMessage | null;
} {
  const idx = book.records.findIndex((r) => r.id === recordId);
  if (idx === -1) return { updatedBook: book, inboxMessage: null };
  const current = book.records[idx];
  if (newValue <= current.value) {
    return { updatedBook: book, inboxMessage: null };
  }

  const prevDisplay = current.displayValue;
  const updatedEntry: ClubRecordEntry = {
    ...current,
    value: newValue,
    displayValue: newDisplayValue,
    holderName,
    context,
    date,
    seasonYear,
    brokenByUser: true,
    previousRecordText: `${prevDisplay} (${current.holderName})`,
  };

  const event: BrokenRecordEvent = {
    id: `rec_${recordId}_${date}_${newValue}`,
    recordId,
    title: current.title,
    newDisplayValue,
    previousDisplayValue: prevDisplay,
    holderName,
    context,
    date,
    seasonYear,
  };

  const updatedRecords = [...book.records];
  updatedRecords[idx] = updatedEntry;

  const inboxMessage: InboxMessage = {
    id: `msg_record_${recordId}_${seasonYear}_${newValue}`,
    title: `🏆 Novo Recorde do Clube: ${current.title}!`,
    message: `História feita! ${holderName} quebrou o recorde de "${current.title}" com a marca de ${newDisplayValue} (${context}), superando o recorde anterior de ${prevDisplay}!`,
    date,
    round: currentRound,
    read: false,
    type: 'AWARD',
  };

  return {
    updatedBook: {
      ...book,
      records: updatedRecords,
      brokenHistory: [event, ...book.brokenHistory].slice(0, 40),
    },
    inboxMessage,
  };
}

export function evaluateRecordsAfterMatch(params: {
  existingBook?: ClubRecordsBookState;
  userClub: Club;
  opponentName: string;
  completedFixture: Fixture;
  matchDate: string;
  seasonYear: number;
  currentRound: number;
  matchdayGateIncome?: number;
}): {
  updatedBook: ClubRecordsBookState;
  inboxMessages: InboxMessage[];
} {
  const {
    existingBook,
    userClub,
    opponentName,
    completedFixture,
    matchDate,
    seasonYear,
    currentRound,
    matchdayGateIncome,
  } = params;

  let book = ensureClubRecordsBook(existingBook, userClub, seasonYear);
  const inboxMessages: InboxMessage[] = [];

  if (completedFixture.competition === 'amistoso_internacional') {
    return { updatedBook: book, inboxMessages };
  }

  const isHome = completedFixture.homeTeamId === userClub.id;
  const myGoals = isHome ? completedFixture.homeScore ?? 0 : completedFixture.awayScore ?? 0;
  const oppGoals = isHome ? completedFixture.awayScore ?? 0 : completedFixture.homeScore ?? 0;
  const won = myGoals > oppGoals;
  const lost = myGoals < oppGoals;
  const cleanSheet = oppGoals === 0;
  const margin = myGoals - oppGoals;
  const compName =
    COMPETITIONS_CATALOG[completedFixture.competition]?.shortName || completedFixture.competition;

  // 1. Update live streaks
  const nextUnbeaten = lost ? 0 : book.currentUnbeatenStreak + 1;
  const nextWinStreak = won ? book.currentWinStreak + 1 : 0;
  const nextCleanSheet = cleanSheet ? book.currentCleanSheetStreak + 1 : 0;

  // 2. Update accumulated career scorer totals for user club players from fixture goal events
  const nextCareerTotals = { ...book.careerScorerTotals };
  const matchScorers = (completedFixture.events || []).filter(
    (ev) =>
      ev.teamId === userClub.id &&
      (ev.type === 'GOL' || ev.type === 'PENALTI_GOL')
  );
  const goalsByPlayerThisMatch: Record<string, number> = {};
  for (const sc of matchScorers) {
    if (sc.playerId) {
      goalsByPlayerThisMatch[sc.playerId] = (goalsByPlayerThisMatch[sc.playerId] || 0) + 1;
    } else if (sc.playerName) {
      const matched = userClub.squad.find((p) => p.name === sc.playerName);
      if (matched) {
        goalsByPlayerThisMatch[matched.id] = (goalsByPlayerThisMatch[matched.id] || 0) + 1;
      }
    }
  }
  for (const p of userClub.squad) {
    if (p.isStarter || goalsByPlayerThisMatch[p.id]) {
      const prevRec = nextCareerTotals[p.id] || {
        playerName: p.name,
        goals: Math.max(0, p.goals - (goalsByPlayerThisMatch[p.id] || 0)),
        matches: Math.max(0, p.matches - 1),
      };
      nextCareerTotals[p.id] = {
        playerName: p.name,
        goals: prevRec.goals + (goalsByPlayerThisMatch[p.id] || 0),
        matches: prevRec.matches + 1,
      };
    }
  }

  book = {
    ...book,
    currentUnbeatenStreak: nextUnbeaten,
    currentWinStreak: nextWinStreak,
    currentCleanSheetStreak: nextCleanSheet,
    careerScorerTotals: nextCareerTotals,
  };

  const tryBreak = (
    id: ClubRecordId,
    val: number,
    display: string,
    holder: string,
    context: string
  ) => {
    const res = applyRecordBreak(book, id, val, display, holder, context, matchDate, seasonYear, currentRound);
    book = res.updatedBook;
    if (res.inboxMessage) inboxMessages.push(res.inboxMessage);
  };

  // Biggest Win
  if (won && margin > 0) {
    tryBreak(
      'BIGGEST_WIN',
      margin,
      `${myGoals}x${oppGoals} (+${margin} gols)`,
      userClub.shortName,
      `${myGoals}x${oppGoals} vs ${opponentName} (${compName} ${seasonYear})`
    );
  }

  // Streaks
  tryBreak(
    'UNBEATEN_STREAK',
    nextUnbeaten,
    `${nextUnbeaten} jogos sem perder`,
    userClub.shortName,
    `Série ativa até ${opponentName} (${compName} ${seasonYear})`
  );
  tryBreak(
    'WIN_STREAK',
    nextWinStreak,
    `${nextWinStreak} vitórias seguidas`,
    userClub.shortName,
    `Vitória sobre ${opponentName} (${compName} ${seasonYear})`
  );
  tryBreak(
    'CLEAN_SHEET_STREAK',
    nextCleanSheet,
    `${nextCleanSheet} jogos seguidos sem sofrer gol`,
    userClub.shortName,
    `Baliza zerada vs ${opponentName} (${compName} ${seasonYear})`
  );

  // Season Top Scorer & Assister
  const topSeasonScorer = [...userClub.squad].sort((a, b) => b.goals - a.goals)[0];
  if (topSeasonScorer && topSeasonScorer.goals > 0) {
    tryBreak(
      'SEASON_TOP_SCORER',
      topSeasonScorer.goals,
      `${topSeasonScorer.goals} gols na temporada`,
      topSeasonScorer.name,
      `Temporada ${seasonYear} pelo ${userClub.shortName}`
    );
  }

  const topSeasonAssister = [...userClub.squad].sort((a, b) => b.assists - a.assists)[0];
  if (topSeasonAssister && topSeasonAssister.assists > 0) {
    tryBreak(
      'SEASON_TOP_ASSISTER',
      topSeasonAssister.assists,
      `${topSeasonAssister.assists} assistências na temporada`,
      topSeasonAssister.name,
      `Temporada ${seasonYear} pelo ${userClub.shortName}`
    );
  }

  // All-time Era Top Scorer
  const topCareerEntry = Object.values(book.careerScorerTotals).sort((a, b) => b.goals - a.goals)[0];
  if (topCareerEntry && topCareerEntry.goals > 0) {
    tryBreak(
      'ALL_TIME_SCORER',
      topCareerEntry.goals,
      `${topCareerEntry.goals} gols acumulados`,
      topCareerEntry.playerName,
      `${topCareerEntry.goals} gols em ${topCareerEntry.matches} jogos sob sua gestão`
    );
  }

  // Matchday Gate Income
  if (isHome && matchdayGateIncome && matchdayGateIncome > 0) {
    tryBreak(
      'BIGGEST_MATCHDAY_INCOME',
      matchdayGateIncome,
      formatMoneyCompact(matchdayGateIncome),
      userClub.stadium?.name || userClub.shortName,
      `Bilheteria vs ${opponentName} (${compName} ${seasonYear})`
    );
  }

  return { updatedBook: book, inboxMessages };
}

export function evaluateRecordsAfterTransfer(params: {
  existingBook?: ClubRecordsBookState;
  userClub: Club;
  direction: 'IN' | 'OUT';
  playerName: string;
  otherClubName: string;
  fee: number;
  date: string;
  seasonYear: number;
  currentRound: number;
}): {
  updatedBook: ClubRecordsBookState;
  inboxMessage: InboxMessage | null;
} {
  const {
    existingBook,
    userClub,
    direction,
    playerName,
    otherClubName,
    fee,
    date,
    seasonYear,
    currentRound,
  } = params;

  const book = ensureClubRecordsBook(existingBook, userClub, seasonYear);
  if (!fee || fee <= 0) {
    return { updatedBook: book, inboxMessage: null };
  }

  const recordId: ClubRecordId =
    direction === 'OUT' ? 'RECORD_TRANSFER_SALE' : 'RECORD_TRANSFER_SIGNING';
  const context =
    direction === 'OUT'
      ? `Venda de ${playerName} para ${otherClubName} (${seasonYear})`
      : `Contratação de ${playerName} junto ao ${otherClubName} (${seasonYear})`;

  return applyRecordBreak(
    book,
    recordId,
    fee,
    formatMoneyCompact(fee),
    playerName,
    context,
    date,
    seasonYear,
    currentRound
  );
}
