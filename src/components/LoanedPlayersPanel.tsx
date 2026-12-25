import React, { useMemo, useState } from 'react';
import { Club, Player } from '../types/game';
import { formatCalendarDate } from '../utils/calendarUtils';
import {
  evaluateDestinationClubPermanentOffer,
  getLoanedOutPlayersForClub,
  LoanedOutPlayerReport,
  MAX_SEASON_LOANS_IN,
  MAX_SEASON_LOANS_OUT,
} from '../utils/loanEngine';
import { ClubCrest } from './ClubCrest';
import { soundEngine } from '../services/soundEngine';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  BadgeDollarSign,
  Calendar,
  CheckCircle2,
  RotateCcw,
  Star,
  TrendingUp,
  Undo2,
  Users,
  XCircle,
} from 'lucide-react';

interface LoanedPlayersPanelProps {
  userClub: Club;
  allClubs: Club[];
  currentDate: string;
  onRecallLoanedOutPlayer: (playerId: string) => { success: boolean; message: string };
  onSellLoanedOutPlayer: (
    playerId: string,
    destinationClubId: string,
    agreedFee: number
  ) => { success: boolean; message: string };
  onTriggerBuyOption?: (player: Player, contractYears?: number) => boolean;
  onNegotiateLoanBuyOption?: (
    playerId: string,
    proposedBuyOptionFee: number
  ) => { accepted: boolean; message: string; suggestedFee?: number };
  onTerminateLoanEarly?: (player: Player) => boolean;
  onOpenSquadManagement?: () => void;
}

function formatMoneyBRL(val: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(val);
}

export const LoanedPlayersPanel: React.FC<LoanedPlayersPanelProps> = ({
  userClub,
  allClubs,
  onRecallLoanedOutPlayer,
  onSellLoanedOutPlayer,
  onTriggerBuyOption,
  onNegotiateLoanBuyOption,
  onTerminateLoanEarly,
  onOpenSquadManagement,
}) => {
  const [subFilter, setSubFilter] = useState<'out' | 'in'>('out');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmRecallId, setConfirmRecallId] = useState<string | null>(null);
  const [editingBuyoutId, setEditingBuyoutId] = useState<string | null>(null);
  const [proposedBuyoutVal, setProposedBuyoutVal] = useState<number>(0);
  const [suggestedBuyoutVal, setSuggestedBuyoutVal] = useState<number | null>(null);
  const [pendingBuyOffer, setPendingBuyOffer] = useState<{
    playerId: string;
    destinationClubId: string;
    destinationClubName: string;
    playerName: string;
    offerFee: number;
    rationale: string;
  } | null>(null);

  const clubMap = useMemo(() => new Map(allClubs.map((c) => [c.id, c])), [allClubs]);

  const loanedOutReports: LoanedOutPlayerReport[] = useMemo(
    () => getLoanedOutPlayersForClub(allClubs, userClub.id),
    [allClubs, userClub.id]
  );

  const loanedInPlayers: Player[] = useMemo(
    () =>
      userClub.squad
        .filter((p) => p.isLoan && p.loanParentClubId && p.loanParentClubId !== userClub.id)
        .sort((a, b) => b.overall - a.overall),
    [userClub.squad, userClub.id]
  );

  const totalOutMatches = loanedOutReports.reduce((s, r) => s + r.matches, 0);
  const totalOutGoals = loanedOutReports.reduce((s, r) => s + r.goals, 0);
  const totalOutAssists = loanedOutReports.reduce((s, r) => s + r.assists, 0);
  const totalOutOvrGained = loanedOutReports.reduce((s, r) => s + Math.max(0, r.ovrDelta), 0);

  const handleRequestPermanentOffer = (report: LoanedOutPlayerReport) => {
    soundEngine.playClick();
    const res = evaluateDestinationClubPermanentOffer({
      destinationClub: report.destinationClub,
      player: report.player,
    });
    if (!res.interested) {
      setPendingBuyOffer(null);
      setFeedback({ ok: false, text: res.rationale });
      return;
    }
    setFeedback(null);
    setPendingBuyOffer({
      playerId: report.player.id,
      destinationClubId: report.destinationClub.id,
      destinationClubName: report.destinationClub.name,
      playerName: report.player.name,
      offerFee: res.offerFee,
      rationale: res.rationale,
    });
  };

  const handleConfirmPermanentSale = () => {
    if (!pendingBuyOffer) return;
    soundEngine.playClick();
    const res = onSellLoanedOutPlayer(
      pendingBuyOffer.playerId,
      pendingBuyOffer.destinationClubId,
      pendingBuyOffer.offerFee
    );
    setFeedback({ ok: res.success, text: res.message });
    if (res.success) {
      setPendingBuyOffer(null);
    }
  };

  const handleConfirmRecall = (playerId: string) => {
    soundEngine.playClick();
    const res = onRecallLoanedOutPlayer(playerId);
    setFeedback({ ok: res.success, text: res.message });
    setConfirmRecallId(null);
  };

  return (
    <div className="space-y-5 tabular-nums">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Emprestados Fora</span>
            <ArrowUpRight className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-black text-white mt-1 font-mono">
            {loanedOutReports.length}
            <span className="text-sm text-slate-500 font-semibold">
              {' '}
              / {MAX_SEASON_LOANS_OUT}
            </span>
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Atletas do clube em rodagem
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Emprestados no Elenco</span>
            <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white mt-1 font-mono">
            {loanedInPlayers.length}
            <span className="text-sm text-slate-500 font-semibold">
              {' '}
              / {MAX_SEASON_LOANS_IN}
            </span>
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Atletas cedidos por outros clubes
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Produção Fora</span>
            <Star className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white mt-1 font-mono">
            {totalOutMatches}J · {totalOutGoals}G · {totalOutAssists}A
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Jogos, gols e assistências acumulados
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Evolução de OVR</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 mt-1 font-mono">
            +{totalOutOvrGained} OVR
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Ganho total somado pelos emprestados
          </div>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 bg-slate-950 border border-slate-800 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSubFilter('out');
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              subFilter === 'out'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>Emprestados a Outros Clubes ({loanedOutReports.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSubFilter('in');
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              subFilter === 'in'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ArrowDownLeft className="w-3.5 h-3.5" />
            <span>Emprestados ao Nosso Elenco ({loanedInPlayers.length})</span>
          </button>
        </div>

        {onOpenSquadManagement && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenSquadManagement();
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 cursor-pointer transition-colors"
          >
            Emprestar Mais Jogadores →
          </button>
        )}
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`px-4 py-3 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
            feedback.ok
              ? 'bg-emerald-950/35 border-emerald-500/45 text-emerald-200'
              : 'bg-amber-950/35 border-amber-500/45 text-amber-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.ok ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-white font-bold cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Pending Permanent Buyout Offer Banner */}
      {pendingBuyOffer && (
        <div className="bg-slate-900 border border-emerald-500/50 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <BadgeDollarSign className="w-4 h-4" />
              <span>Proposta de Compra Definitiva Recebida</span>
            </div>
            <p className="text-xs text-slate-200">{pendingBuyOffer.rationale}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleConfirmPermanentSale}
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer transition-colors"
            >
              Aceitar {formatMoneyBRL(pendingBuyOffer.offerFee)}
            </button>
            <button
              type="button"
              onClick={() => setPendingBuyOffer(null)}
              className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 font-bold text-xs cursor-pointer transition-colors"
            >
              Recusar
            </button>
          </div>
        </div>
      )}

      {/* TAB 1: LOANED OUT PLAYERS */}
      {subFilter === 'out' ? (
        loanedOutReports.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center space-y-2">
            <Users className="w-9 h-9 text-slate-600 mx-auto" />
            <h3 className="text-sm font-bold text-white">
              Nenhum jogador emprestado a outros clubes
            </h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Você pode emprestar até {MAX_SEASON_LOANS_OUT} jogadores pela aba Vendas &
              Empréstimos para dar rodagem a jovens promessas ou aliviar a folha salarial e
              acompanhar aqui jogos, gols, nota média e evolução de OVR.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {loanedOutReports.map((report) => {
              const { player, destinationClub } = report;
              const isConfirmingRecall = confirmRecallId === player.id;
              return (
                <div
                  key={player.id}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3"
                >
                  {/* Top Row: Player + Destination Club */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-black text-white truncate">
                          {player.name}
                        </span>
                        <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-sky-300">
                          {player.detailedRole}
                        </span>
                        <span className="text-xs text-slate-400">{player.age} anos</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-300">
                        <ClubCrest club={destinationClub} size="xs" />
                        <span className="font-semibold text-white">
                          {destinationClub.name}
                        </span>
                        <span className="text-slate-500">
                          ({destinationClub.country || 'Brasil'})
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="flex items-center justify-end gap-1.5">
                        <span className="text-lg font-black font-mono text-white">
                          {player.overall}
                        </span>
                        {report.ovrDelta > 0 && (
                          <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/35 px-1.5 py-0.5 rounded">
                            +{report.ovrDelta}
                          </span>
                        )}
                      </div>
                      <div
                        className={`text-[11px] font-bold mt-0.5 ${
                          report.playingStatus === 'TITULAR'
                            ? 'text-emerald-400'
                            : report.playingStatus === 'ROTACAO'
                            ? 'text-sky-300'
                            : 'text-amber-400'
                        }`}
                      >
                        {report.playingStatus === 'TITULAR'
                          ? 'Titular lá'
                          : report.playingStatus === 'ROTACAO'
                          ? 'Entrando em jogos'
                          : 'Pouco espaço'}
                      </div>
                    </div>
                  </div>

                  {/* Live Stats Grid */}
                  <div className="grid grid-cols-4 gap-2 bg-slate-950/75 border border-slate-800/80 rounded-lg p-2.5 text-center">
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase">Jogos</div>
                      <div className="text-sm font-black text-white font-mono">
                        {report.matches}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase">Gols</div>
                      <div className="text-sm font-black text-emerald-400 font-mono">
                        {report.goals}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase">Assist.</div>
                      <div className="text-sm font-black text-sky-300 font-mono">
                        {report.assists}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase">Nota Média</div>
                      <div className="text-sm font-black text-amber-300 font-mono">
                        {report.avgRating !== null ? report.avgRating.toFixed(1) : '—'}
                      </div>
                    </div>
                  </div>

                  {/* Contract / Clause Metadata */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      <span>
                        Retorno:{' '}
                        <strong className="text-slate-200">
                          {player.loanEndDate
                            ? formatCalendarDate(player.loanEndDate)
                            : `${player.loanRoundsRemaining ?? 1} rod.`}
                        </strong>
                      </span>
                    </span>
                    <span>
                      Salário pago lá:{' '}
                      <strong className="text-slate-200">
                        {player.loanWageContributionPct ?? 100}%
                      </strong>
                    </span>
                    {player.loanBuyOptionFee ? (
                      <span className="text-emerald-300 font-semibold">
                        {player.loanBuyObligation ? 'Obrigação' : 'Opção'}:{' '}
                        {formatMoneyBRL(player.loanBuyOptionFee)}
                      </span>
                    ) : (
                      <span>Sem passe fixado</span>
                    )}
                  </div>

                  {/* Actions: Recall Early & Negotiate Permanent Sale */}
                  <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                    {isConfirmingRecall ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-amber-300 font-semibold">
                          Repatriar agora?
                        </span>
                        <button
                          type="button"
                          onClick={() => handleConfirmRecall(player.id)}
                          className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs cursor-pointer"
                        >
                          Confirmar Retorno
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRecallId(null)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={Boolean(player.loanBuyObligation)}
                        onClick={() => {
                          soundEngine.playClick();
                          setConfirmRecallId(player.id);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                        <span>Chamar de Volta</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleRequestPermanentOffer(report)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-bold cursor-pointer transition-colors"
                    >
                      <BadgeDollarSign className="w-3.5 h-3.5" />
                      <span>Negociar Venda Definitiva</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : /* TAB 2: LOANED IN PLAYERS */
      loanedInPlayers.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-2">
          <Users className="w-9 h-9 text-slate-600 mx-auto" />
          <h3 className="text-sm font-bold text-white">
            Nenhum jogador emprestado no seu elenco
          </h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Você pode contratar até {MAX_SEASON_LOANS_IN} atletas por empréstimo no Mercado de
            Transferências e gerenciar aqui a opção de compra definitiva ou devolução antecipada.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {loanedInPlayers.map((player) => {
            const parentClub = player.loanParentClubId
              ? clubMap.get(player.loanParentClubId)
              : undefined;
            const avgRating =
              player.matches > 0 && player.ratingAverage > 0
                ? player.ratingAverage.toFixed(1)
                : (player.loanMatchesPlayed ?? 0) > 0 && (player.loanRatingSum ?? 0) > 0
                ? ((player.loanRatingSum || 0) / (player.loanMatchesPlayed || 1)).toFixed(1)
                : '—';
            const buyoutFee = player.loanBuyOptionFee || player.marketValue;
            const canAffordBuyout = userClub.finances.balance >= buyoutFee;
            return (
              <div
                key={player.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-black text-white">{player.name}</span>
                      <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-emerald-300">
                        {player.detailedRole}
                      </span>
                      <span className="text-xs text-slate-400">{player.age} anos</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-300">
                      {parentClub && <ClubCrest club={parentClub} size="xs" />}
                      <span>
                        Pertence ao{' '}
                        <strong className="text-white">
                          {parentClub?.name || 'Clube de Origem'}
                        </strong>
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-lg font-black font-mono text-white">{player.overall}</div>
                    <div className="text-[11px] text-slate-400">
                      {player.isStarter ? 'Titular' : 'Reserva'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 bg-slate-950/75 border border-slate-800/80 rounded-lg p-2.5 text-center">
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">Jogos</div>
                    <div className="text-sm font-black text-white font-mono">{player.matches}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">Gols</div>
                    <div className="text-sm font-black text-emerald-400 font-mono">
                      {player.goals}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">Assist.</div>
                    <div className="text-sm font-black text-sky-300 font-mono">
                      {player.assists || 0}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">Nota Média</div>
                    <div className="text-sm font-black text-amber-300 font-mono">{avgRating}</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span>
                    Fim do empréstimo:{' '}
                    <strong className="text-slate-200">
                      {player.loanEndDate
                        ? formatCalendarDate(player.loanEndDate)
                        : `${player.loanRoundsRemaining ?? 1} rod.`}
                    </strong>
                  </span>
                  <span className="text-emerald-300 font-semibold">
                    Passe fixado: {formatMoneyBRL(buyoutFee)}
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-800/80 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {onTerminateLoanEarly && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            const ok = onTerminateLoanEarly(player);
                            setFeedback({
                              ok,
                              text: ok
                                ? `${player.name} foi devolvido antecipadamente ao ${parentClub?.shortName || 'clube de origem'}.`
                                : 'Não foi possível encerrar o empréstimo.',
                            });
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-rose-950/50 border border-slate-700 hover:border-rose-500/40 text-xs font-bold text-rose-300 cursor-pointer transition-colors"
                        >
                          <Undo2 className="w-3.5 h-3.5" />
                          <span>Devolver</span>
                        </button>
                      )}
                      {onNegotiateLoanBuyOption && !player.loanBuyObligation && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            if (editingBuyoutId === player.id) {
                              setEditingBuyoutId(null);
                              setSuggestedBuyoutVal(null);
                            } else {
                              setEditingBuyoutId(player.id);
                              setProposedBuyoutVal(player.loanBuyOptionFee || player.marketValue);
                              setSuggestedBuyoutVal(null);
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-sky-300 cursor-pointer transition-colors"
                        >
                          <span>{player.loanBuyOptionFee ? 'Ajustar Passe' : 'Fixar Opção'}</span>
                        </button>
                      )}
                    </div>

                    {onTriggerBuyOption && (
                      <button
                        type="button"
                        disabled={!canAffordBuyout}
                        onClick={() => {
                          soundEngine.playClick();
                          const ok = onTriggerBuyOption(player, 3);
                          setFeedback({
                            ok,
                            text: ok
                              ? `Opção de compra exercida! ${player.name} agora é jogador definitivo do ${userClub.shortName}.`
                              : `Saldo insuficiente para exercer a opção de compra (${formatMoneyBRL(buyoutFee)}).`,
                          });
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-xs cursor-pointer disabled:cursor-not-allowed transition-colors"
                      >
                        <BadgeDollarSign className="w-3.5 h-3.5" />
                        <span>Exercer Compra ({formatMoneyBRL(buyoutFee)})</span>
                      </button>
                    )}
                  </div>

                  {editingBuyoutId === player.id && onNegotiateLoanBuyOption && (
                    <div className="rounded-lg bg-slate-950 border border-sky-500/35 p-3 space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sky-300">
                          Negociar Passe Fixo c/ {parentClub?.shortName || 'clube'}
                        </span>
                        <span className="font-mono font-bold text-white">
                          {formatMoneyBRL(proposedBuyoutVal)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={Math.max(100_000, Math.round(player.marketValue * 0.65 / 50_000) * 50_000)}
                        max={Math.max(500_000, Math.round(player.marketValue * 1.45 / 50_000) * 50_000)}
                        step={50_000}
                        value={proposedBuyoutVal}
                        onChange={(e) => setProposedBuyoutVal(Number(e.target.value))}
                        className="w-full accent-sky-400 cursor-pointer"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {suggestedBuyoutVal ? (
                          <button
                            type="button"
                            onClick={() => {
                              setProposedBuyoutVal(suggestedBuyoutVal);
                              const res = onNegotiateLoanBuyOption(player.id, suggestedBuyoutVal);
                              setFeedback({ ok: res.accepted, text: res.message });
                              if (res.accepted) {
                                setEditingBuyoutId(null);
                                setSuggestedBuyoutVal(null);
                              }
                            }}
                            className="px-2.5 py-1 rounded bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold cursor-pointer"
                          >
                            Aceitar {formatMoneyBRL(suggestedBuyoutVal)}
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            Valor de mercado: {formatMoneyBRL(player.marketValue)}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            const res = onNegotiateLoanBuyOption(player.id, proposedBuyoutVal);
                            setFeedback({ ok: res.accepted, text: res.message });
                            if (res.accepted) {
                              setEditingBuyoutId(null);
                              setSuggestedBuyoutVal(null);
                            } else if (res.suggestedFee) {
                              setSuggestedBuyoutVal(res.suggestedFee);
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-black cursor-pointer"
                        >
                          Propor Aditivo
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
