import React, { useMemo, useState } from 'react';
import { Club, LockerRoomPromiseType, LockerRoomState } from '../types/game';
import { computeCaptainImpact } from '../utils/lockerRoomEngine';
import { soundEngine } from '../services/soundEngine';
import { ClubCrest } from './ClubCrest';
import { CheckCircle2, Crown, Flame, HeartHandshake, MessageSquare, Mic, Search } from 'lucide-react';

interface LockerRoomPressPanelProps {
  mode: 'locker_room' | 'press';
  userClub: Club;
  currentRound: number;
  lockerRoom: LockerRoomState;
  onResolveDemand: (
    demandId: string,
    choice: 'PROMISE_STARTER' | 'REWARD_BONUS' | 'DEMAND_PATIENCE' | 'FIRM_AUTHORITY'
  ) => { feedbackText: string; positive: boolean };
  onHoldPlayerTalk: (
    playerId: string,
    tone: 'PRAISE_FORM' | 'DEMAND_FOCUS' | 'REST_RECOVERY'
  ) => { feedbackText: string; positive: boolean };
  onChangeCaptain?: (newCaptainId: string) => { feedbackText: string; positive: boolean };
  onCreatePromise?: (
    playerId: string,
    promiseType: LockerRoomPromiseType
  ) => { feedbackText: string; positive: boolean };
  onStartPressConference: (kind?: 'NORMAL' | 'PRE_DERBY') => void;
  onSubmitPressConference: (answers: Record<string, string>) => { feedbackText: string };
}

const MORALE_TO_SCORE: Record<string, number> = {
  Excelente: 92,
  Boa: 78,
  Regular: 62,
  Baixa: 42,
  Péssima: 24,
};

export const LockerRoomPressPanel: React.FC<LockerRoomPressPanelProps> = ({
  mode,
  userClub,
  currentRound,
  lockerRoom,
  onResolveDemand,
  onHoldPlayerTalk,
  onChangeCaptain,
  onCreatePromise,
  onStartPressConference,
  onSubmitPressConference,
}) => {
  const [selectedTalkPlayerId, setSelectedTalkPlayerId] = useState<string>(
    () => userClub.squad[0]?.id || ''
  );
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ feedbackText: string; positive: boolean } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [alertsFirst, setAlertsFirst] = useState(false);

  const pendingDemands = useMemo(
    () => lockerRoom.activeDemands.filter((d) => d.status === 'PENDING'),
    [lockerRoom.activeDemands]
  );

  const activePromises = useMemo(
    () => (lockerRoom.activePromises || []).filter((p) => p.status === 'ACTIVE'),
    [lockerRoom.activePromises]
  );

  const captainImpact = useMemo(() => computeCaptainImpact(userClub), [userClub]);

  const sortedSquad = useMemo(
    () =>
      [...userClub.squad].sort((a, b) => {
        if (alertsFirst) {
          const sa = MORALE_TO_SCORE[a.morale] ?? 65;
          const sb = MORALE_TO_SCORE[b.morale] ?? 65;
          if (sa !== sb) return sa - sb;
        }
        if (a.isStarter !== b.isStarter) return a.isStarter ? -1 : 1;
        return a.name.localeCompare(b.name);
      }),
    [userClub.squad, alertsFirst]
  );

  const filteredSquad = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sortedSquad;
    return sortedSquad.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.detailedRole.toLowerCase().includes(q)
    );
  }, [sortedSquad, searchQuery]);

  const moraleStats = useMemo(() => {
    const squad = userClub.squad;
    const motivated = squad.filter((p) => p.morale === 'Excelente' || p.morale === 'Boa').length;
    const regular = squad.filter((p) => p.morale === 'Regular').length;
    const alert = squad.filter((p) => p.morale === 'Baixa' || p.morale === 'Péssima').length;
    const avg =
      squad.length > 0
        ? Math.round(
            squad.reduce((acc, p) => acc + (MORALE_TO_SCORE[p.morale] ?? 65), 0) / squad.length
          )
        : 0;
    return { motivated, regular, alert, avg, total: squad.length };
  }, [userClub.squad]);

  if (mode === 'locker_room') {
    const selectedPlayer =
      sortedSquad.find((p) => p.id === selectedTalkPlayerId) || sortedSquad[0];
    const talkedThisRound =
      selectedPlayer && lockerRoom.lastTalkRoundByPlayer[selectedPlayer.id] === currentRound;

    const ringRadius = 34;
    const ringCircumference = 2 * Math.PI * ringRadius;
    const ringOffset =
      ringCircumference * (1 - Math.max(0, Math.min(100, lockerRoom.harmonyScore)) / 100);

    return (
      <div className="space-y-5">
        {feedback && (
          <div
            className={`p-3.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
              feedback.positive
                ? 'bg-[#d4f35c]/10 border-[#d4f35c]/35 text-[#e6fa96]'
                : 'bg-amber-950/40 border-amber-500/40 text-amber-200'
            }`}
          >
            <span>{feedback.feedbackText}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-slate-300 hover:text-white cursor-pointer"
            >
              Fechar
            </button>
          </div>
        )}

        {/* Top Header + 3 KPI Cards inspired by Matchday 27 Dinâmica do grupo */}
        <div className="rounded-2xl bg-[#121519] border border-white/[0.08] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#d4f35c]">
                Departamento de Futebol
              </div>
              <h2 className="text-2xl font-extrabold text-white font-display tracking-tight mt-0.5">
                Dinâmica do grupo
              </h2>
            </div>
            <div className="flex items-center gap-2.5">
              <ClubCrest club={userClub} size="sm" />
              <div className="text-xs">
                <div className="font-bold text-white leading-tight">{userClub.shortName}</div>
                <div className="text-slate-400">Rodada {currentRound}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
            {/* Card 1: Ambiente do vestiário with Radial Gauge */}
            <div className="rounded-xl bg-[#161a1f] border border-white/[0.08] p-4 space-y-3">
              <div className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#d4f35c]">
                Ambiente do vestiário
              </div>
              <div className="flex items-center gap-4">
                <div className="relative w-20 h-20 shrink-0">
                  <svg viewBox="0 0 84 84" className="w-full h-full -rotate-90">
                    <circle
                      cx="42"
                      cy="42"
                      r={ringRadius}
                      fill="none"
                      stroke="rgba(255,255,255,0.08)"
                      strokeWidth="6"
                    />
                    <circle
                      cx="42"
                      cy="42"
                      r={ringRadius}
                      fill="none"
                      stroke="#d4f35c"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center tabular-nums">
                    <span className="text-lg font-extrabold text-white font-mono leading-none">
                      {lockerRoom.harmonyScore}%
                    </span>
                    <span className="text-[9px] text-slate-400 mt-0.5">Coletiva</span>
                  </div>
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="text-2xl font-extrabold text-white font-mono tabular-nums leading-none">
                    {moraleStats.avg}%
                  </div>
                  <div className="text-xs text-slate-400">Média individual</div>
                  <div className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-sky-400"
                      style={{ width: `${moraleStats.avg}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    {moraleStats.total} jogadores
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Distribuição da moral */}
            <div className="rounded-xl bg-[#161a1f] border border-white/[0.08] p-4 flex flex-col justify-between gap-3">
              <div className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#d4f35c]">
                Distribuição da moral
              </div>
              <div className="flex items-center gap-[3px] h-4 flex-wrap content-center overflow-hidden">
                {userClub.squad.slice(0, 34).map((p) => {
                  const color =
                    p.morale === 'Excelente' || p.morale === 'Boa'
                      ? 'bg-[#d4f35c]'
                      : p.morale === 'Regular'
                      ? 'bg-sky-400'
                      : 'bg-rose-400';
                  return <span key={p.id} className={`w-1.5 h-3.5 rounded-[2px] ${color}`} />;
                })}
              </div>
              <div className="grid grid-cols-3 gap-2 tabular-nums">
                <div>
                  <div className="text-[11px] text-[#d4f35c] font-semibold">Motivados</div>
                  <div className="text-xl font-extrabold text-white font-mono">
                    {moraleStats.motivated}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-sky-400 font-semibold">Regulares</div>
                  <div className="text-xl font-extrabold text-white font-mono">
                    {moraleStats.regular}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-rose-400 font-semibold">Alertas</div>
                  <div className="text-xl font-extrabold text-white font-mono">
                    {moraleStats.alert}
                  </div>
                </div>
              </div>
            </div>

            {/* Card 3: Pontos de atenção */}
            <div className="rounded-xl bg-[#161a1f] border border-white/[0.08] p-4 flex flex-col justify-between gap-3">
              <div className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#d4f35c]">
                Pontos de atenção
              </div>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-xl font-extrabold font-mono text-white shrink-0 tabular-nums">
                  {pendingDemands.length + moraleStats.alert}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white leading-tight">
                    {pendingDemands.length + moraleStats.alert === 0
                      ? 'Sem alertas de moral'
                      : 'Exige atenção da comissão'}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {pendingDemands.length === 0
                      ? 'Nenhuma reunião pendente.'
                      : `${pendingDemands.length} conversa(s) aguardando decisão.`}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs pt-2 border-t border-white/[0.06] tabular-nums">
                <span className="text-slate-400">Reuniões pendentes</span>
                <span className="font-mono font-bold text-white">{pendingDemands.length}</span>
              </div>
            </div>
          </div>

          {/* Captain Leadership & Active Promises Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            <div className="rounded-xl bg-[#161a1f] border border-white/[0.08] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#d4f35c] flex items-center gap-1.5">
                  <Crown className="w-3.5 h-3.5 text-amber-400" />
                  <span>Capitão do vestiário</span>
                </div>
                <span
                  className={`text-xs font-mono font-bold tabular-nums ${
                    captainImpact.harmonyBonus >= 0 ? 'text-[#d4f35c]' : 'text-rose-400'
                  }`}
                >
                  {captainImpact.harmonyBonus >= 0
                    ? `+${captainImpact.harmonyBonus}`
                    : captainImpact.harmonyBonus}{' '}
                  harmonia
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-white truncate">
                    {captainImpact.captain?.name || 'Não definido'}{' '}
                    <span className="text-xs font-normal text-slate-400">
                      · {captainImpact.statusLabel} (Liderança {captainImpact.leadershipScore})
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                    {captainImpact.description}
                  </p>
                </div>
                {onChangeCaptain && (
                  <select
                    aria-label="Escolher capitão"
                    value={captainImpact.captain?.id || ''}
                    onChange={(e) => {
                      soundEngine.playClick();
                      setFeedback(onChangeCaptain(e.target.value));
                    }}
                    className="bg-[#111418] border border-white/[0.12] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#d4f35c]"
                  >
                    {sortedSquad.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.detailedRole} · {p.age}a · OVR {p.overall})
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            <div className="rounded-xl bg-[#161a1f] border border-white/[0.08] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#d4f35c]">
                  Promessas em andamento
                </div>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  {activePromises.length} ativa{activePromises.length === 1 ? '' : 's'}
                </span>
              </div>
              {activePromises.length === 0 ? (
                <p className="text-xs text-slate-400 leading-relaxed">
                  Nenhuma promessa de titularidade ou renovação aberta. Use a conversa 1 a 1 abaixo para firmar compromissos com atletas insatisfeitos.
                </p>
              ) : (
                <div className="space-y-1.5 max-h-[96px] overflow-y-auto pr-1">
                  {activePromises.map((pr) => (
                    <div
                      key={pr.id}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#111418] border border-white/[0.06] text-xs"
                    >
                      <span className="text-white font-semibold truncate">
                        {pr.playerName}{' '}
                        <span className="text-slate-400 font-normal">· {pr.summaryText}</span>
                      </span>
                      <span className="font-mono text-[11px] text-amber-300 shrink-0 tabular-nums">
                        R{pr.deadlineRound}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Pending Player Demands */}
          {pendingDemands.length > 0 && (
            <div className="rounded-xl bg-[#161a1f] border border-amber-400/25 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-amber-400" />
                  <span>Reuniões pendentes</span>
                </h3>
                <span className="text-xs font-mono text-amber-300 tabular-nums">
                  {pendingDemands.length} pendente{pendingDemands.length === 1 ? '' : 's'}
                </span>
              </div>
              <div className="space-y-3">
                {pendingDemands.map((demand) => (
                  <div
                    key={demand.id}
                    className="rounded-xl bg-[#111418] border border-white/[0.07] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                      <div className="font-bold text-white text-sm">
                        {demand.playerName}{' '}
                        <span className="text-xs font-normal text-slate-400">
                          · {demand.playerRole} · OVR {demand.playerOverall}
                        </span>
                      </div>
                      <span className="text-slate-400">
                        {demand.category === 'PLAYING_TIME'
                          ? 'Pede vaga entre os titulares'
                          : 'Pede valorização contratual'}{' '}
                        · Rodada {demand.createdRound}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 italic leading-relaxed">
                      &ldquo;{demand.complaintText}&rdquo;
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {demand.category === 'PLAYING_TIME' ? (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setFeedback(onResolveDemand(demand.id, 'PROMISE_STARTER'));
                          }}
                          className="px-3 py-2 rounded-lg bg-[#d4f35c]/12 hover:bg-[#d4f35c]/20 border border-[#d4f35c]/40 text-[#e6fa96] text-xs font-semibold cursor-pointer text-left"
                        >
                          <div className="font-bold">Prometer sequência</div>
                          <div className="text-[11px] text-slate-300">Escalar em até 2 rodadas</div>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setFeedback(onResolveDemand(demand.id, 'REWARD_BONUS'));
                          }}
                          className="px-3 py-2 rounded-lg bg-[#d4f35c]/12 hover:bg-[#d4f35c]/20 border border-[#d4f35c]/40 text-[#e6fa96] text-xs font-semibold cursor-pointer text-left"
                        >
                          <div className="font-bold">Valorizar salário (+12%)</div>
                          <div className="text-[11px] text-slate-300">Eleva moral imediatamente</div>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setFeedback(onResolveDemand(demand.id, 'DEMAND_PATIENCE'));
                        }}
                        className="px-3 py-2 rounded-lg bg-[#161a1f] hover:bg-white/[0.06] border border-white/[0.1] text-sky-300 text-xs font-semibold cursor-pointer text-left"
                      >
                        <div className="font-bold">Explicar planejamento</div>
                        <div className="text-[11px] text-slate-400">Pedir paciência no rodízio</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setFeedback(onResolveDemand(demand.id, 'FIRM_AUTHORITY'));
                        }}
                        className="px-3 py-2 rounded-lg bg-[#161a1f] hover:bg-rose-950/40 border border-white/[0.1] hover:border-rose-500/40 text-amber-300 text-xs font-semibold cursor-pointer text-left"
                      >
                        <div className="font-bold">Pulso firme</div>
                        <div className="text-[11px] text-slate-400">Ninguém acima do clube</div>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Player Relationship Table */}
          <div className="rounded-xl bg-[#161a1f] border border-white/[0.08] overflow-hidden">
            <div className="p-4 border-b border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-white font-display">
                  Relacionamento com os jogadores
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Selecione um atleta para conversar no CT ou acompanhar a moral.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar jogador"
                    className="pl-8 pr-3 py-1.5 rounded-lg bg-[#111418] border border-white/[0.1] text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#d4f35c] w-40"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setAlertsFirst((prev) => !prev);
                  }}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    alertsFirst
                      ? 'bg-[#d4f35c]/15 border-[#d4f35c]/50 text-[#e6fa96]'
                      : 'bg-[#111418] border-white/[0.1] text-slate-300 hover:text-white'
                  }`}
                >
                  Pontos de atenção primeiro
                </button>
              </div>
            </div>

            <div className="overflow-x-auto max-h-[420px]">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead className="sticky top-0 bg-[#161a1f] z-10 border-b border-white/[0.07] text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="py-2.5 pl-4 pr-3">Jogador</th>
                    <th className="py-2.5 px-2">Posição</th>
                    <th className="py-2.5 px-3">Moral individual</th>
                    <th className="py-2.5 px-2 text-right">Jogos</th>
                    <th className="py-2.5 px-2">Situação</th>
                    <th className="py-2.5 pl-2 pr-4 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05] text-xs tabular-nums">
                  {filteredSquad.map((p) => {
                    const score = MORALE_TO_SCORE[p.morale] ?? 65;
                    const barColor =
                      score >= 76 ? 'bg-[#d4f35c]' : score >= 55 ? 'bg-sky-400' : 'bg-rose-400';
                    const situationColor =
                      score >= 76 ? 'text-[#d4f35c]' : score >= 55 ? 'text-sky-300' : 'text-rose-300';
                    return (
                      <tr key={p.id} className="hover:bg-white/[0.03] transition-colors">
                        <td className="py-2.5 pl-4 pr-3 font-bold text-white">{p.name}</td>
                        <td className="py-2.5 px-2">
                          <span className="px-2 py-0.5 rounded bg-white/[0.06] font-mono text-[10px] font-bold text-slate-200">
                            {p.detailedRole}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-24 h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                              <div
                                className={`h-full rounded-full ${barColor}`}
                                style={{ width: `${score}%` }}
                              />
                            </div>
                            <span className="font-mono font-bold text-slate-200 w-9">
                              {score}%
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono text-slate-300">
                          {p.matches}
                        </td>
                        <td className={`py-2.5 px-2 font-medium ${situationColor}`}>
                          {p.morale}
                        </td>
                        <td className="py-2.5 pl-2 pr-4 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              setSelectedTalkPlayerId(p.id);
                            }}
                            className="text-xs font-semibold text-[#d4f35c] hover:text-[#e9ff88] cursor-pointer whitespace-nowrap"
                          >
                            Conversar →
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 1-on-1 Individual Talk Box */}
          <div className="rounded-xl bg-[#161a1f] border border-white/[0.08] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <HeartHandshake className="w-4 h-4 text-[#d4f35c]" />
                <span>Conversa individual no CT (1 a 1)</span>
              </h3>
              {talkedThisRound && (
                <span className="text-[11px] text-slate-400">
                  Já realizada com {selectedPlayer?.name} na R{currentRound}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
              <div className="lg:col-span-5">
                <select
                  value={selectedPlayer?.id || ''}
                  onChange={(e) => setSelectedTalkPlayerId(e.target.value)}
                  className="w-full bg-[#111418] border border-white/[0.1] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#d4f35c] tabular-nums"
                >
                  {sortedSquad.map((p) => (
                    <option key={p.id} value={p.id}>
                      #{p.squadNumber} {p.name} · {p.detailedRole} · OVR {p.overall} · {p.morale}
                    </option>
                  ))}
                </select>
              </div>
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={Boolean(talkedThisRound)}
                  onClick={() => {
                    if (!selectedPlayer) return;
                    soundEngine.playClick();
                    setFeedback(onHoldPlayerTalk(selectedPlayer.id, 'PRAISE_FORM'));
                  }}
                  className="px-3 py-2 rounded-lg bg-[#111418] hover:bg-[#d4f35c]/12 disabled:opacity-45 border border-white/[0.1] hover:border-[#d4f35c]/45 text-xs font-semibold text-[#e6fa96] cursor-pointer transition-colors"
                >
                  Elogiar dedicação
                </button>
                <button
                  type="button"
                  disabled={Boolean(talkedThisRound)}
                  onClick={() => {
                    if (!selectedPlayer) return;
                    soundEngine.playClick();
                    setFeedback(onHoldPlayerTalk(selectedPlayer.id, 'DEMAND_FOCUS'));
                  }}
                  className="px-3 py-2 rounded-lg bg-[#111418] hover:bg-white/[0.06] disabled:opacity-45 border border-white/[0.1] text-xs font-semibold text-sky-300 cursor-pointer transition-colors"
                >
                  Cobrar evolução
                </button>
                <button
                  type="button"
                  disabled={Boolean(talkedThisRound)}
                  onClick={() => {
                    if (!selectedPlayer) return;
                    soundEngine.playClick();
                    setFeedback(onHoldPlayerTalk(selectedPlayer.id, 'REST_RECOVERY'));
                  }}
                  className="px-3 py-2 rounded-lg bg-[#111418] hover:bg-white/[0.06] disabled:opacity-45 border border-white/[0.1] text-xs font-semibold text-amber-300 cursor-pointer transition-colors"
                >
                  Regenerativo (+6%)
                </button>
              </div>
            </div>

            {onCreatePromise && selectedPlayer && (
              <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-400">
                  Promessas p/ <strong className="text-slate-200">{selectedPlayer.name}</strong>:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setFeedback(onCreatePromise(selectedPlayer.id, 'STARTER_MINUTES'));
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#111418] hover:bg-[#d4f35c]/12 border border-white/[0.1] hover:border-[#d4f35c]/40 text-slate-200 font-semibold cursor-pointer"
                  >
                    Prometer titularidade
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setFeedback(onCreatePromise(selectedPlayer.id, 'RENEWAL'));
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#111418] hover:bg-sky-500/15 border border-white/[0.1] hover:border-sky-400/40 text-sky-300 font-semibold cursor-pointer"
                  >
                    Prometer renovação
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setFeedback(onCreatePromise(selectedPlayer.id, 'WIN_TITLE'));
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#111418] hover:bg-amber-500/15 border border-white/[0.1] hover:border-amber-400/40 text-amber-300 font-semibold cursor-pointer"
                  >
                    Meta: Título
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // mode === 'press' — Coletiva de imprensa (Broadcast Matchday 27 style)
  const activePress = lockerRoom.activePressConference;
  const allAnswered = activePress
    ? activePress.questions.every((q) => Boolean(selectedAnswers[q.id]))
    : false;
  const answeredCount = activePress
    ? activePress.questions.filter((q) => Boolean(selectedAnswers[q.id])).length
    : 0;

  return (
    <div className="space-y-5">
      {feedback && (
        <div className="p-3.5 rounded-xl border bg-[#d4f35c]/10 border-[#d4f35c]/35 text-[#e6fa96] text-xs font-medium flex items-center justify-between gap-3">
          <span>{feedback.feedbackText}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-slate-300 hover:text-white cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}

      <div className="rounded-2xl bg-[#121519] border border-white/[0.08] overflow-hidden">
        {/* Broadcast Header */}
        <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-[#18211b] via-[#15181c] to-[#121519] border-b border-white/[0.07] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ClubCrest club={userClub} size="sm" />
            <div>
              <div className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#d4f35c]">
                Sala de Imprensa · {userClub.shortName}
              </div>
              <h3 className="text-xl font-extrabold text-white font-display leading-tight">
                Coletiva de imprensa
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {activePress && (
              <div className="flex items-center gap-1.5">
                {activePress.questions.map((q) => {
                  const done = Boolean(selectedAnswers[q.id]);
                  return (
                    <span
                      key={q.id}
                      className={`h-1.5 w-7 rounded-full transition-colors ${
                        done ? 'bg-[#d4f35c]' : 'bg-white/[0.15]'
                      }`}
                    />
                  );
                })}
              </div>
            )}
            {!activePress && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedAnswers({});
                    onStartPressConference('PRE_DERBY');
                  }}
                  className="px-3.5 py-2 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/45 text-amber-200 font-bold text-xs cursor-pointer transition-colors whitespace-nowrap flex items-center gap-1.5"
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>Pré-clássico</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedAnswers({});
                    onStartPressConference('NORMAL');
                  }}
                  className="px-4 py-2 rounded-lg bg-[#d4f35c] hover:bg-[#e1fb75] text-[#0b0d0f] font-extrabold text-xs cursor-pointer transition-colors whitespace-nowrap flex items-center gap-1.5"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>Convocar coletiva no CT</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {!activePress ? (
            <div className="py-10 text-center space-y-2">
              <Mic className="w-7 h-7 text-slate-500 mx-auto" />
              <p className="text-sm font-semibold text-slate-200">
                Nenhuma coletiva obrigatória pendente agora.
              </p>
              <p className="text-xs text-slate-400">
                Convoque uma entrevista no CT para influenciar a confiança da diretoria e da torcida.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-base font-bold text-white">{activePress.contextTitle}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{activePress.contextSubtitle}</div>
                </div>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  {answeredCount} de {activePress.questions.length} respondidas
                </span>
              </div>

              <div className="space-y-6">
                {activePress.questions.map((q, idx) => (
                  <div key={q.id} className="space-y-3">
                    {/* Broadcast Crisp White Question Card */}
                    <div className="rounded-xl overflow-hidden border border-white/[0.1] bg-[#f4f5f2]">
                      <div className="px-4 py-1.5 bg-[#1b2025] text-[10px] font-bold tracking-[0.12em] uppercase flex items-center justify-between">
                        <span className="text-[#d4f35c]">
                          Jornalista 0{idx + 1} · {q.journalistName}
                        </span>
                        <span className="text-slate-400 font-normal">{q.outletName}</span>
                      </div>
                      <div className="px-5 py-4 text-base sm:text-lg font-extrabold text-[#111315] font-display leading-snug">
                        {q.questionText}
                      </div>
                    </div>

                    {/* A / B / C Coach Options */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-bold tracking-[0.12em] uppercase text-slate-400">
                        <span className="text-[#d4f35c]">Espaço do treinador</span>
                        <span>Escolha sua declaração</span>
                      </div>
                      {q.options.map((opt, optIdx) => {
                        const isChosen = selectedAnswers[q.id] === opt.id;
                        const letter = String.fromCharCode(65 + optIdx);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              setSelectedAnswers((prev) => ({ ...prev, [q.id]: opt.id }));
                            }}
                            className={`w-full p-3.5 rounded-xl border text-left transition-colors cursor-pointer flex items-start gap-3 ${
                              isChosen
                                ? 'bg-[#d4f35c]/12 border-[#d4f35c]/65 text-white'
                                : 'bg-[#161a1f] border-white/[0.08] text-slate-300 hover:border-white/[0.2]'
                            }`}
                          >
                            <span
                              className={`w-6 h-6 rounded-md font-mono text-xs font-black flex items-center justify-center shrink-0 mt-0.5 ${
                                isChosen
                                  ? 'bg-[#d4f35c] text-[#0b0d0f]'
                                  : 'bg-white/[0.07] text-[#d4f35c]'
                              }`}
                            >
                              {letter}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-white">{opt.toneLabel}</div>
                              <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                                {opt.responseText}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/[0.07]">
                <span className="text-xs text-slate-400">
                  Suas declarações terão repercussão na imprensa e no vestiário.
                </span>
                <button
                  type="button"
                  disabled={!allAnswered}
                  onClick={() => {
                    soundEngine.playFanfare();
                    const res = onSubmitPressConference(selectedAnswers);
                    setSelectedAnswers({});
                    setFeedback({ feedbackText: res.feedbackText, positive: true });
                  }}
                  className="px-5 py-2.5 rounded-lg bg-[#d4f35c] hover:bg-[#e1fb75] disabled:bg-white/[0.07] disabled:text-slate-500 text-[#0b0d0f] font-extrabold text-xs cursor-pointer flex items-center gap-2 transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Publicar respostas</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Press History */}
      {lockerRoom.pressHistory.length > 0 && (
        <div className="rounded-2xl bg-[#121519] border border-white/[0.08] p-5 space-y-3">
          <h4 className="text-sm font-bold text-white">Manchetes recentes na imprensa</h4>
          <div className="divide-y divide-white/[0.06] text-xs">
            {lockerRoom.pressHistory.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="py-2.5 flex flex-wrap items-center justify-between gap-2"
              >
                <span className="font-semibold text-slate-200">{item.summaryHeadline}</span>
                <span className="text-slate-500 font-mono tabular-nums">
                  Rodada {item.round} · {item.date}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
