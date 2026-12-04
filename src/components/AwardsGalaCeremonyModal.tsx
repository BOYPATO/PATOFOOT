import React, { useEffect, useState } from 'react';
import {
  Club,
  ManagerSeasonAwardVote,
  Player,
  WorldBallonDorAward,
} from '../types/game';
import { ClubCrest } from './ClubCrest';
import { soundEngine } from '../services/soundEngine';
import {
  Award,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Crown,
  Globe,
  MailOpen,
  Shield,
  Sparkles,
  Star,
  Target,
  Trophy,
  Users,
  Wallet,
  X,
} from 'lucide-react';

export interface GalaPitchPlayer {
  slotLabel: string;
  playerId: string;
  playerName: string;
  clubId: string;
  clubShortName: string;
  avgRating: number;
  goals: number;
  assists: number;
  isPlayerOfTheSeason: boolean;
}

export interface GalaCeremonyPayload {
  year: number;
  isLivePreview: boolean;
  competitionName: string;
  topScorer?: {
    playerId: string;
    playerName: string;
    clubId: string;
    clubShortName: string;
    goals: number;
    matches: number;
    userWon: boolean;
  };
  topAssister?: {
    playerId: string;
    playerName: string;
    clubId: string;
    clubShortName: string;
    assists: number;
    matches: number;
    userWon: boolean;
  };
  bestGoalkeeper?: {
    playerId: string;
    playerName: string;
    clubId: string;
    clubShortName: string;
    cleanSheets: number;
    avgRating: number;
    userWon: boolean;
  };
  revelationU21?: {
    playerId: string;
    playerName: string;
    clubId: string;
    clubShortName: string;
    age: number;
    avgRating: number;
    userWon: boolean;
  };
  bestTeam?: {
    clubId: string;
    clubName: string;
    clubShortName: string;
    points: number;
    played: number;
    won: number;
    drawn: number;
    lost: number;
    goalsFor: number;
    goalsAgainst: number;
    userWon: boolean;
  };
  bestManager?: {
    managerName: string;
    clubId: string;
    clubShortName: string;
    winRatePct: number;
    points: number;
    userWon: boolean;
  };
  playerOfTheSeason?: {
    playerId: string;
    playerName: string;
    clubId: string;
    clubShortName: string;
    avgRating: number;
    goals: number;
    assists: number;
    motmCount: number;
    userWon: boolean;
  };
  bestXI: GalaPitchPlayer[];
  ballonDor: WorldBallonDorAward | null;
  userClubBonusAmount: number;
  managerVote?: ManagerSeasonAwardVote | null;
}

interface AwardsGalaCeremonyModalProps {
  payload: GalaCeremonyPayload;
  clubsByIdMap: Map<string, Club>;
  userClubId: string;
  onClose: () => void;
  onInspectPlayerById?: (clubId: string, playerId: string) => void;
}

const ACTS = [
  { id: 0, label: 'Destaques' },
  { id: 1, label: 'Time & Técnico' },
  { id: 2, label: 'Melhor 11' },
  { id: 3, label: 'Craque da Liga' },
  { id: 4, label: 'Bola de Ouro' },
] as const;

const formatBRL = (val: number) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(val);

export const AwardsGalaCeremonyModal: React.FC<AwardsGalaCeremonyModalProps> = ({
  payload,
  clubsByIdMap,
  userClubId,
  onClose,
  onInspectPlayerById,
}) => {
  const [act, setAct] = useState<number>(0);
  const [revealedMvp, setRevealedMvp] = useState<boolean>(false);
  const [revealedBallonDor, setRevealedBallonDor] = useState<boolean>(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && act < ACTS.length - 1) setAct((a) => a + 1);
      if (e.key === 'ArrowLeft' && act > 0) setAct((a) => a - 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [act, onClose]);

  const userBestXICount = payload.bestXI.filter((s) => s.clubId === userClubId).length;

  const goAct = (next: number) => {
    soundEngine.playClick();
    setAct(Math.max(0, Math.min(ACTS.length - 1, next)));
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/88 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Cerimônia da Gala de Premiações ${payload.year}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl bg-[#0a101f] border border-amber-500/35 rounded-2xl overflow-hidden shadow-2xl my-auto">
        {/* Top Gala Header */}
        <div className="px-5 py-4 border-b border-slate-800/90 bg-slate-950/80 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-amber-400 flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 shrink-0" />
              <span>
                {payload.isLivePreview
                  ? `Prévia da Gala Oficial · Temporada ${payload.year}`
                  : `Cerimônia da Gala Oficial · Temporada ${payload.year}`}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-white truncate mt-0.5">
              {payload.competitionName} &amp; Bola de Ouro Mundial {payload.year}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Fechar cerimônia"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 5-Act Interactive Progress Strip */}
        <div className="px-5 py-3 border-b border-slate-800/80 bg-[#0c1426] flex items-center gap-1.5 overflow-x-auto no-native-scrollbar">
          {ACTS.map((item) => {
            const active = act === item.id;
            const visited = item.id < act;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => goAct(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors flex items-center gap-1.5 ${
                  active
                    ? 'bg-amber-400 text-slate-950 font-bold'
                    : visited
                    ? 'bg-slate-800/80 text-amber-300 hover:bg-slate-800'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <span className="font-mono tabular-nums opacity-75">{item.id + 1}.</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Ceremony Stage */}
        <div className="p-5 sm:p-7 min-h-[360px] flex flex-col justify-between gap-6">
          {/* ACT 1: POSITION AWARDS */}
          {act === 0 && (
            <div className="space-y-5">
              <div className="text-center space-y-1">
                <div className="text-xs font-semibold text-amber-400">
                  Ato 1 de 5 · Prêmios Individuais de Posição
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                  Os Grandes Especialistas de {payload.year}
                </h3>
                <p className="text-xs text-slate-400">
                  Chuteira de Ouro, Rei das Assistências, Luva de Ouro e Revelação Sub-21
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    label: 'Artilheiro (Chuteira de Ouro)',
                    icon: Target,
                    color: 'text-emerald-400',
                    data: payload.topScorer,
                    metric: payload.topScorer ? `${payload.topScorer.goals} gols` : '—',
                    sub: payload.topScorer
                      ? `${payload.topScorer.clubShortName} · ${payload.topScorer.matches} jogos`
                      : 'Ainda em aberto',
                  },
                  {
                    label: 'Rei das Assistências',
                    icon: Sparkles,
                    color: 'text-sky-400',
                    data: payload.topAssister,
                    metric: payload.topAssister ? `${payload.topAssister.assists} assist.` : '—',
                    sub: payload.topAssister
                      ? `${payload.topAssister.clubShortName} · ${payload.topAssister.matches} jogos`
                      : 'Ainda em aberto',
                  },
                  {
                    label: 'Melhor Goleiro (Luva de Ouro)',
                    icon: Shield,
                    color: 'text-cyan-400',
                    data: payload.bestGoalkeeper,
                    metric: payload.bestGoalkeeper
                      ? `${payload.bestGoalkeeper.cleanSheets} jogos no zero`
                      : '—',
                    sub: payload.bestGoalkeeper
                      ? `${payload.bestGoalkeeper.clubShortName} · Nota ${payload.bestGoalkeeper.avgRating.toFixed(1)}`
                      : 'Ainda em aberto',
                  },
                  {
                    label: 'Revelação Sub-21',
                    icon: Star,
                    color: 'text-amber-400',
                    data: payload.revelationU21,
                    metric: payload.revelationU21
                      ? `Nota ${payload.revelationU21.avgRating.toFixed(2)}`
                      : '—',
                    sub: payload.revelationU21
                      ? `${payload.revelationU21.clubShortName} · ${payload.revelationU21.age} anos`
                      : 'Ainda em aberto',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  const club = item.data ? clubsByIdMap.get(item.data.clubId) : null;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      disabled={!item.data}
                      onClick={() =>
                        item.data && onInspectPlayerById?.(item.data.clubId, item.data.playerId)
                      }
                      className={`rounded-xl border p-4 text-left transition-colors cursor-pointer disabled:cursor-default ${
                        item.data?.userWon
                          ? 'bg-emerald-950/25 border-emerald-500/45 hover:border-emerald-400'
                          : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className={`font-semibold flex items-center gap-1.5 ${item.color}`}>
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span>{item.label}</span>
                        </span>
                        <span className="font-mono tabular-nums font-bold text-white">
                          {item.metric}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center gap-2.5">
                        {club && <ClubCrest club={club} size="sm" />}
                        <div className="min-w-0">
                          <div className="text-base font-extrabold text-white truncate">
                            {item.data ? item.data.playerName : 'A definir'}
                          </div>
                          <div className="text-xs text-slate-400 font-mono tabular-nums truncate">
                            {item.sub}
                            {item.data?.userWon ? ' · Seu Clube!' : ''}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ACT 2: BEST TEAM & BEST MANAGER */}
          {act === 1 && (
            <div className="space-y-5">
              <div className="text-center space-y-1">
                <div className="text-xs font-semibold text-emerald-400">
                  Ato 2 de 5 · Hegemonia Coletiva &amp; Comando Técnico
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                  Melhor Time &amp; Melhor Técnico de {payload.year}
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
                {/* Best Team */}
                <div
                  className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${
                    payload.bestTeam?.userWon
                      ? 'bg-emerald-950/25 border-emerald-500/45'
                      : 'bg-slate-900/80 border-slate-800'
                  }`}
                >
                  <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                    <Trophy className="w-4 h-4 shrink-0" />
                    <span>Melhor Time da Temporada</span>
                  </div>

                  {payload.bestTeam ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3.5">
                        {clubsByIdMap.get(payload.bestTeam.clubId) && (
                          <ClubCrest
                            club={clubsByIdMap.get(payload.bestTeam.clubId)!}
                            size="lg"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="text-xl font-extrabold text-white truncate">
                            {payload.bestTeam.clubName}
                          </div>
                          <div className="text-xs text-slate-300 mt-0.5">
                            {payload.bestTeam.userWon
                              ? 'Campeão sob o seu comando!'
                              : `Destaque de ${payload.competitionName}`}
                          </div>
                        </div>
                      </div>

                      {payload.bestTeam.played > 0 && (
                        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-800/80 text-center font-mono tabular-nums">
                          <div>
                            <div className="text-[11px] text-slate-400">Pontos</div>
                            <div className="text-lg font-black text-emerald-300">
                              {payload.bestTeam.points}
                            </div>
                          </div>
                          <div>
                            <div className="text-[11px] text-slate-400">Campanha</div>
                            <div className="text-sm font-bold text-white mt-1">
                              {payload.bestTeam.won}V {payload.bestTeam.drawn}E{' '}
                              {payload.bestTeam.lost}D
                            </div>
                          </div>
                          <div>
                            <div className="text-[11px] text-slate-400">Saldo</div>
                            <div className="text-lg font-black text-sky-300">
                              {payload.bestTeam.goalsFor - payload.bestTeam.goalsAgainst >= 0
                                ? `+${payload.bestTeam.goalsFor - payload.bestTeam.goalsAgainst}`
                                : payload.bestTeam.goalsFor - payload.bestTeam.goalsAgainst}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">Ainda sem líder definido.</p>
                  )}
                </div>

                {/* Best Manager */}
                <div
                  className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${
                    payload.bestManager?.userWon
                      ? 'bg-sky-950/25 border-sky-400/45'
                      : 'bg-slate-900/80 border-slate-800'
                  }`}
                >
                  <div className="text-xs font-semibold text-sky-400 flex items-center gap-1.5">
                    <Briefcase className="w-4 h-4 shrink-0" />
                    <span>Melhor Técnico da Temporada</span>
                  </div>

                  {payload.bestManager ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3.5">
                        {clubsByIdMap.get(payload.bestManager.clubId) && (
                          <ClubCrest
                            club={clubsByIdMap.get(payload.bestManager.clubId)!}
                            size="lg"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="text-xl font-extrabold text-white truncate">
                            {payload.bestManager.managerName}
                          </div>
                          <div className="text-xs text-slate-300 mt-0.5">
                            {payload.bestManager.clubShortName}
                            {payload.bestManager.userWon ? ' · Prêmio conquistado por você!' : ''}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-800/80 text-center font-mono tabular-nums">
                        <div>
                          <div className="text-[11px] text-slate-400">Aproveitamento</div>
                          <div className="text-lg font-black text-sky-300">
                            {payload.bestManager.winRatePct}%
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-slate-400">Pontos</div>
                          <div className="text-lg font-black text-white">
                            {payload.bestManager.points}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">Sem técnico premiado registrado.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ACT 3: BEST XI */}
          {act === 2 && (
            <div className="space-y-4">
              <div className="text-center space-y-1">
                <div className="text-xs font-semibold text-emerald-400">
                  Ato 3 de 5 · Os 11 Escolhidos
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                  Seleção da Temporada {payload.year}
                </h3>
                <p className="text-xs text-slate-400">
                  {userBestXICount > 0
                    ? `Seu clube colocou ${userBestXICount} ${
                        userBestXICount === 1 ? 'jogador' : 'jogadores'
                      } entre os 11 melhores da liga!`
                    : `Os 11 atletas mais regulares de ${payload.competitionName}`}
                </p>
              </div>

              {payload.bestXI.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400 border border-slate-800 rounded-xl">
                  A Seleção da Temporada ainda não possui jogos suficientes.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {payload.bestXI.map((slot, idx) => {
                    const club = clubsByIdMap.get(slot.clubId);
                    const isMine = slot.clubId === userClubId;
                    return (
                      <button
                        key={`gala_xi_${slot.playerId}_${idx}`}
                        type="button"
                        onClick={() => onInspectPlayerById?.(slot.clubId, slot.playerId)}
                        className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer ${
                          slot.isPlayerOfTheSeason
                            ? 'bg-amber-950/30 border-amber-400/50 hover:border-amber-300'
                            : isMine
                            ? 'bg-emerald-950/25 border-emerald-500/40 hover:border-emerald-400'
                            : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="font-mono text-[11px] font-bold text-slate-400 w-7 shrink-0">
                            {slot.slotLabel}
                          </span>
                          {club && <ClubCrest club={club} size="xs" />}
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">
                              {slot.playerName}
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono tabular-nums truncate">
                              {slot.clubShortName} · {slot.goals}G {slot.assists}A
                            </div>
                          </div>
                        </div>
                        <span className="font-mono tabular-nums text-xs font-black text-amber-300 shrink-0">
                          {slot.avgRating.toFixed(1)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ACT 4: CRAQUE DA TEMPORADA (ENVELOPE REVEAL) */}
          {act === 3 && (
            <div className="space-y-5 flex flex-col items-center justify-center text-center py-2">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-amber-400">
                  Ato 4 de 5 · Prêmio Principal da Liga
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                  Craque da Temporada {payload.year}
                </h3>
                <p className="text-xs text-slate-400">{payload.competitionName}</p>
              </div>

              {!revealedMvp ? (
                <div className="w-full max-w-md bg-slate-900/90 border border-amber-500/40 rounded-2xl p-8 space-y-4">
                  <MailOpen className="w-12 h-12 text-amber-400 mx-auto" />
                  <p className="text-sm text-slate-300">
                    O envelope oficial com o Melhor Jogador de {payload.competitionName}{' '}
                    {payload.year} está lacrado.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playFanfare();
                      setRevealedMvp(true);
                    }}
                    className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm transition-colors cursor-pointer"
                  >
                    Abrir Envelope do Craque
                  </button>
                </div>
              ) : payload.playerOfTheSeason ? (
                <div className="w-full max-w-lg bg-amber-950/20 border border-amber-400/55 rounded-2xl p-6 space-y-4">
                  <div className="flex flex-col items-center gap-3">
                    {clubsByIdMap.get(payload.playerOfTheSeason.clubId) && (
                      <ClubCrest
                        club={clubsByIdMap.get(payload.playerOfTheSeason.clubId)!}
                        size="lg"
                      />
                    )}
                    <div>
                      <div className="text-2xl font-black text-white">
                        {payload.playerOfTheSeason.playerName}
                      </div>
                      <div className="text-sm text-amber-300 font-semibold mt-0.5">
                        {payload.playerOfTheSeason.clubShortName}
                        {payload.playerOfTheSeason.userWon ? ' · Craque do Seu Clube!' : ''}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2 pt-4 border-t border-amber-500/25 font-mono tabular-nums">
                    <div>
                      <div className="text-[11px] text-slate-400">Nota</div>
                      <div className="text-lg font-black text-amber-300">
                        {payload.playerOfTheSeason.avgRating.toFixed(2)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400">Gols</div>
                      <div className="text-lg font-black text-emerald-300">
                        {payload.playerOfTheSeason.goals}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400">Assist.</div>
                      <div className="text-lg font-black text-sky-300">
                        {payload.playerOfTheSeason.assists}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400">MOTM</div>
                      <div className="text-lg font-black text-white">
                        {payload.playerOfTheSeason.motmCount}
                      </div>
                    </div>
                  </div>

                  {payload.managerVote?.leagueMvpBallot?.[0] && (
                    <div className="pt-3 border-t border-amber-500/20 text-xs text-slate-300">
                      Seu 1º voto de técnico:{' '}
                      <strong className="text-white">
                        {payload.managerVote.leagueMvpBallot[0].playerName}
                      </strong>
                      {payload.managerVote.leagueMvpBallot[0].playerId ===
                      payload.playerOfTheSeason.playerId
                        ? ' — Você cravou o vencedor!'
                        : ''}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      onInspectPlayerById?.(
                        payload.playerOfTheSeason!.clubId,
                        payload.playerOfTheSeason!.playerId
                      )
                    }
                    className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    Ver ficha completa do Craque
                  </button>
                </div>
              ) : (
                <p className="text-xs text-slate-400">Craque da Temporada ainda não definido.</p>
              )}
            </div>
          )}

          {/* ACT 5: BOLA DE OURO MUNDIAL (GRAND FINALE) */}
          {act === 4 && (
            <div className="space-y-5 flex flex-col items-center justify-center text-center py-2">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-amber-400 flex items-center justify-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" />
                  <span>Ato 5 de 5 · Grande Finale Mundial</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                  Bola de Ouro Mundial {payload.year}
                </h3>
                <p className="text-xs text-slate-400">Melhor Jogador do Mundo</p>
              </div>

              {!revealedBallonDor ? (
                <div className="w-full max-w-md bg-slate-900/90 border border-amber-500/45 rounded-2xl p-8 space-y-4">
                  <Crown className="w-12 h-12 text-amber-400 mx-auto" />
                  <p className="text-sm text-slate-300">
                    Os técnicos e capitães do mundo todo votaram. Abra o envelope dourado para anunciar o Melhor do Mundo de {payload.year}!
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playFanfare();
                      setRevealedBallonDor(true);
                    }}
                    className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm transition-colors cursor-pointer"
                  >
                    Abrir Envelope da Bola de Ouro
                  </button>
                </div>
              ) : payload.ballonDor ? (
                <div className="w-full max-w-xl space-y-4">
                  <div className="bg-amber-950/25 border border-amber-400/60 rounded-2xl p-6 space-y-4">
                    <div className="flex flex-col items-center gap-2.5">
                      {clubsByIdMap.get(payload.ballonDor.winner.clubId) && (
                        <ClubCrest
                          club={clubsByIdMap.get(payload.ballonDor.winner.clubId)!}
                          size="lg"
                        />
                      )}
                      <div>
                        <div className="text-2xl sm:text-3xl font-black text-white">
                          {payload.ballonDor.winner.playerName}
                        </div>
                        <div className="text-sm text-amber-300 font-semibold mt-0.5">
                          {payload.ballonDor.winner.clubShortName} ·{' '}
                          {payload.ballonDor.winner.leagueLabel}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-2 pt-3 border-t border-amber-500/25 font-mono tabular-nums">
                      <div>
                        <div className="text-[11px] text-slate-400">OVR</div>
                        <div className="text-lg font-black text-white">
                          {payload.ballonDor.winner.overall}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-400">Gols</div>
                        <div className="text-lg font-black text-emerald-300">
                          {payload.ballonDor.winner.goals}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-400">Assist.</div>
                        <div className="text-lg font-black text-sky-300">
                          {payload.ballonDor.winner.assists}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-400">Pontos</div>
                        <div className="text-lg font-black text-amber-300">
                          {payload.ballonDor.winner.ballonDorPoints}
                        </div>
                      </div>
                    </div>

                    {/* 2nd / 3rd + Golden Boy */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3 border-t border-amber-500/20 text-xs text-left">
                      <div className="text-slate-300">
                        <span className="text-slate-500 font-mono mr-1.5">2º Prata:</span>
                        <strong className="text-white">
                          {payload.ballonDor.silver.playerName}
                        </strong>{' '}
                        ({payload.ballonDor.silver.clubShortName})
                      </div>
                      <div className="text-slate-300">
                        <span className="text-slate-500 font-mono mr-1.5">3º Bronze:</span>
                        <strong className="text-white">
                          {payload.ballonDor.bronze.playerName}
                        </strong>{' '}
                        ({payload.ballonDor.bronze.clubShortName})
                      </div>
                      {payload.ballonDor.goldenBoyU21 && (
                        <div className="sm:col-span-2 text-emerald-300">
                          Golden Boy Sub-21:{' '}
                          <strong className="text-white">
                            {payload.ballonDor.goldenBoyU21.playerName}
                          </strong>{' '}
                          ({payload.ballonDor.goldenBoyU21.clubShortName},{' '}
                          {payload.ballonDor.goldenBoyU21.age} anos)
                        </div>
                      )}
                    </div>
                  </div>

                  {payload.userClubBonusAmount > 0 && (
                    <div className="bg-emerald-950/25 border border-emerald-500/35 rounded-xl px-4 py-3 flex items-center justify-between gap-2 text-xs">
                      <span className="text-emerald-300 font-semibold flex items-center gap-2">
                        <Wallet className="w-4 h-4 shrink-0" />
                        <span>
                          {payload.isLivePreview
                            ? 'Bônus projetado para o caixa do seu clube'
                            : 'Bônus total pago ao caixa do seu clube'}
                        </span>
                      </span>
                      <span className="font-mono tabular-nums font-black text-emerald-300 text-sm">
                        +{formatBRL(payload.userClubBonusAmount)}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  Classificação mundial da Bola de Ouro ainda indisponível.
                </p>
              )}
            </div>
          )}

          {/* Footer Navigation Controls */}
          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={act === 0}
              onClick={() => goAct(act - 1)}
              className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-slate-800 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-default transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Ato Anterior</span>
            </button>

            <div className="text-xs font-mono tabular-nums text-slate-400">
              Ato {act + 1} / {ACTS.length}
            </div>

            {act < ACTS.length - 1 ? (
              <button
                type="button"
                onClick={() => goAct(act + 1)}
                className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>Próximo Prêmio</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onClose();
                }}
                className="px-4 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Award className="w-4 h-4" />
                <span>Concluir Gala</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
