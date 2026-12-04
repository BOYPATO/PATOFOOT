import React from 'react';
import {
  Club,
  IndividualAwardRecord,
  Player,
  SeasonBestXIArchiveEntry,
  WorldBallonDorAward,
} from '../types/game';
import { ClubCrest } from './ClubCrest';
import {
  BestManagerAwardsSnapshot,
  IndividualBonusesProjection,
  PlayerOfTheMonthSnapshot,
  SeasonRecordsSnapshot,
} from '../utils/awardsMasterEngine';
import {
  Award,
  Briefcase,
  Calendar,
  Crown,
  Flame,
  Globe,
  History,
  Medal,
  Shield,
  Sparkles,
  Star,
  TrendingUp,
  Trophy,
  Wallet,
} from 'lucide-react';

const formatBRL = (val: number) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(val);

// ============================================================================
// A. PROJEÇÃO DE BÔNUS FINANCEIROS POR PREMIAÇÃO (#6)
// ============================================================================

export const AwardFinancialBonusesCard: React.FC<{
  bonuses: IndividualBonusesProjection;
  userClubName: string;
}> = ({ bonuses, userClubName }) => {
  if (bonuses.items.length === 0) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Wallet className="w-4 h-4 text-emerald-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-bold text-white">
              Premiação Financeira por Destaques Individuais
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Quando atletas do {userClubName} entrarem no Melhor 11 ou vencerem prêmios individuais, o clube recebe bônus automáticos ao fim da temporada.
            </p>
          </div>
        </div>
        <span className="font-mono tabular-nums text-xs font-bold text-slate-500">
          R$ 0 projetado
        </span>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/75 border border-emerald-500/35 rounded-2xl p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5 min-w-0">
          <Wallet className="w-4 h-4 text-emerald-400 shrink-0" />
          <div className="min-w-0">
            <h4 className="text-sm font-black text-white">
              Premiação Financeira Projetada · {userClubName}
            </h4>
            <p className="text-[11px] text-slate-400">
              Bônus pagos pela liga e patrocinadores no encerramento da temporada (além de valorização de mercado dos atletas)
            </p>
          </div>
        </div>
        <div className="text-right font-mono tabular-nums">
          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
            Total Projetado
          </div>
          <div className="text-lg font-black text-emerald-300">
            +{formatBRL(bonuses.totalAmount)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {bonuses.items.map((item) => (
          <div
            key={item.id}
            className="bg-slate-950/75 border border-slate-800/80 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">{item.label}</div>
              <div className="text-[11px] text-slate-400 truncate">{item.recipientName}</div>
            </div>
            <span className="font-mono tabular-nums text-xs font-black text-emerald-300 shrink-0">
              +{formatBRL(item.amount)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// B. BOLA DE OURO MUNDIAL AO VIVO & HISTÓRICO (#2)
// ============================================================================

export const WorldBallonDorPanel: React.FC<{
  liveBallonDor: WorldBallonDorAward | null;
  history: WorldBallonDorAward[];
  clubsByIdMap: Map<string, Club>;
  userClubId: string;
  onInspectPlayer?: (player: Player, club?: Club | null) => void;
}> = ({ liveBallonDor, history, clubsByIdMap, userClubId, onInspectPlayer }) => {
  const inspectCandidate = (clubId: string, playerId: string) => {
    if (!onInspectPlayer) return;
    const club = clubsByIdMap.get(clubId) || null;
    const player = club?.squad.find((p) => p.id === playerId);
    if (player) onInspectPlayer(player, club);
  };

  if (!liveBallonDor) {
    return (
      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-8 text-center">
        <Globe className="w-10 h-10 text-amber-400 mx-auto mb-3 opacity-80" />
        <h3 className="text-base font-black text-white">Bola de Ouro Mundial</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
          A classificação global do Melhor Jogador do Mundo será atualizada assim que as partidas das ligas forem disputadas.
        </p>
      </div>
    );
  }

  const podium = [
    { label: 'Bola de Ouro (1º)', accent: 'text-amber-300 border-amber-500/45 bg-amber-950/20', cand: liveBallonDor.winner },
    { label: 'Bola de Prata (2º)', accent: 'text-slate-200 border-slate-600/50 bg-slate-900/80', cand: liveBallonDor.silver },
    { label: 'Bola de Bronze (3º)', accent: 'text-orange-300 border-orange-500/40 bg-orange-950/15', cand: liveBallonDor.bronze },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-slate-900/80 border border-amber-500/35 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
              Corrida Global · Temporada {liveBallonDor.year}
            </div>
            <h3 className="text-lg font-black text-white">
              Bola de Ouro Mundial — Melhor Jogador do Mundo
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Compara atuações, gols, assistências, títulos e peso da liga entre todos os clubes do planeta
            </p>
          </div>
        </div>

        {liveBallonDor.goldenBoyU21 && (
          <button
            type="button"
            onClick={() =>
              inspectCandidate(
                liveBallonDor.goldenBoyU21!.clubId,
                liveBallonDor.goldenBoyU21!.playerId
              )
            }
            className="bg-slate-950/80 hover:bg-slate-900 border border-emerald-500/35 rounded-xl px-4 py-2.5 text-left transition-colors cursor-pointer"
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
              Golden Boy Mundial (Sub-21)
            </div>
            <div className="text-sm font-black text-white mt-0.5">
              {liveBallonDor.goldenBoyU21.playerName}
            </div>
            <div className="text-[11px] text-slate-400 tabular-nums">
              {liveBallonDor.goldenBoyU21.clubShortName} · {liveBallonDor.goldenBoyU21.age} anos · OVR{' '}
              {liveBallonDor.goldenBoyU21.overall}
            </div>
          </button>
        )}
      </div>

      {/* Podium 1st / 2nd / 3rd */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {podium.map(({ label, accent, cand }) => {
          const club = clubsByIdMap.get(cand.clubId);
          const isMine = cand.clubId === userClubId;
          return (
            <button
              key={`${label}_${cand.playerId}`}
              type="button"
              onClick={() => inspectCandidate(cand.clubId, cand.playerId)}
              className={`rounded-2xl border p-4 text-left transition-colors hover:border-amber-400/60 cursor-pointer ${accent}`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider">
                <span>{label}</span>
                <span className="font-mono tabular-nums">{cand.ballonDorPoints} pts</span>
              </div>
              <div className="mt-3 flex items-center gap-3">
                {club && <ClubCrest club={club} size="md" />}
                <div className="min-w-0">
                  <div className="text-base font-black text-white truncate">
                    {cand.playerName}
                  </div>
                  <div className="text-xs text-slate-300 truncate">
                    {cand.clubShortName}
                    {isMine ? ' (Seu Clube)' : ''} · {cand.leagueLabel}
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-800/70 grid grid-cols-4 gap-1 text-center font-mono tabular-nums text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block">OVR</span>
                  <strong className="text-white">{cand.overall}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Gols</span>
                  <strong className="text-emerald-300">{cand.goals}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Ass</span>
                  <strong className="text-sky-300">{cand.assists}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Nota</span>
                  <strong className="text-amber-300">{cand.ratingAverage.toFixed(1)}</strong>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Full Top 10 World Table */}
      <div className="bg-slate-900/75 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
          <h4 className="text-sm font-black text-white">Top 10 Mundial — Bola de Ouro</h4>
          <span className="text-xs text-slate-400">Clique no atleta para abrir a ficha completa</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[11px] text-slate-400 border-b border-slate-800 bg-slate-950/60">
              <tr>
                <th className="py-2.5 px-3 text-center w-10">#</th>
                <th className="py-2.5 px-3">Jogador</th>
                <th className="py-2.5 px-3">Clube &amp; Liga</th>
                <th className="py-2.5 px-2.5 text-center">OVR</th>
                <th className="py-2.5 px-2.5 text-right">J</th>
                <th className="py-2.5 px-2.5 text-right">Gols</th>
                <th className="py-2.5 px-2.5 text-right">Ass</th>
                <th className="py-2.5 px-2.5 text-right">Nota</th>
                <th className="py-2.5 px-3 text-right">Índice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {liveBallonDor.top10.map((cand) => {
                const club = clubsByIdMap.get(cand.clubId);
                const isMine = cand.clubId === userClubId;
                return (
                  <tr
                    key={`${cand.rank}_${cand.playerId}`}
                    onClick={() => inspectCandidate(cand.clubId, cand.playerId)}
                    className={`cursor-pointer transition-colors ${
                      isMine
                        ? 'bg-emerald-950/25 hover:bg-emerald-950/40'
                        : 'hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="py-2.5 px-3 text-center font-mono font-black tabular-nums text-amber-300">
                      {cand.rank}º
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-bold text-white">{cand.playerName}</div>
                      <div className="text-[11px] text-slate-400">
                        {cand.detailedRole} · {cand.age} anos · {cand.nationality}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        {club && <ClubCrest club={club} size="xs" />}
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-200 truncate">
                            {cand.clubShortName}
                          </div>
                          <div className="text-[10px] text-slate-500 truncate">
                            {cand.leagueLabel}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-2.5 text-center font-mono font-bold text-sky-300 tabular-nums">
                      {cand.overall}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono text-slate-300 tabular-nums">
                      {cand.matches}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono font-bold text-emerald-300 tabular-nums">
                      {cand.goals}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono font-bold text-sky-300 tabular-nums">
                      {cand.assists}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono font-bold text-amber-300 tabular-nums">
                      {cand.ratingAverage.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-black text-white tabular-nums">
                      {cand.ballonDorPoints}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Past Ballon d'Or Winners */}
      {history.length > 0 && (
        <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
          <h4 className="text-sm font-black text-white flex items-center gap-2">
            <Crown className="w-4 h-4 text-amber-400" />
            <span>Vencedores Anteriores da Bola de Ouro</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {history.map((entry) => (
              <div
                key={`bd_hist_${entry.year}`}
                className="bg-slate-950/75 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-mono font-bold text-amber-400">
                    Bola de Ouro {entry.year}
                  </div>
                  <div className="text-sm font-black text-white truncate mt-0.5">
                    {entry.winner.playerName}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {entry.winner.clubShortName} · {entry.winner.goals}G {entry.winner.assists}A
                  </div>
                </div>
                <span className="font-mono text-xs font-black text-amber-300 tabular-nums shrink-0">
                  OVR {entry.winner.overall}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// C. MELHOR TÉCNICO, CRAQUE DO MÊS & RECORDES DA TEMPORADA (#4 & #5)
// ============================================================================

export const ManagersMonthlyAndRecordsPanel: React.FC<{
  compName: string;
  managerAwards: BestManagerAwardsSnapshot;
  monthlyAwards: PlayerOfTheMonthSnapshot;
  records: SeasonRecordsSnapshot;
  userClubId: string;
  onInspectPlayer?: (player: Player, club?: Club | null) => void;
}> = ({
  compName,
  managerAwards,
  monthlyAwards,
  records,
  userClubId,
  onInspectPlayer,
}) => {
  if (!managerAwards.managerOfTheSeason && !monthlyAwards.latestWinner) {
    return (
      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-8 text-center">
        <Briefcase className="w-10 h-10 text-sky-400 mx-auto mb-3 opacity-80" />
        <h3 className="text-base font-black text-white">
          Técnicos, Craque do Mês &amp; Recordes · {compName}
        </h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
          Assim que as primeiras partidas de {compName} forem disputadas, o ranking de Melhor Técnico, os Craques do Mês e os recordes da temporada aparecerão aqui.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Row 1: Melhor Técnico da Temporada + Técnico do Mês */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Melhor Técnico da Temporada */}
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-sky-400 shrink-0" />
              <h4 className="text-sm font-black text-white">
                Melhor Técnico da Temporada · {compName}
              </h4>
            </div>
            <span className="text-[11px] text-slate-400">
              Aproveitamento + Desempenho vs. Elenco
            </span>
          </div>

          {managerAwards.managerOfTheSeason && (
            <div
              className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
                managerAwards.managerOfTheSeason.isUser
                  ? 'bg-emerald-950/25 border-emerald-500/40'
                  : 'bg-slate-950/75 border-sky-500/35'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <ClubCrest club={managerAwards.managerOfTheSeason.club} size="md" />
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
                    1º Colocado · Líder ao Prêmio
                    {managerAwards.managerOfTheSeason.isUser ? ' (Você!)' : ''}
                  </div>
                  <div className="text-base font-black text-white truncate">
                    {managerAwards.managerOfTheSeason.managerName}
                  </div>
                  <div className="text-xs text-slate-300 tabular-nums">
                    {managerAwards.managerOfTheSeason.club.shortName} ·{' '}
                    {managerAwards.managerOfTheSeason.actualRank}º lugar ·{' '}
                    {managerAwards.managerOfTheSeason.won}V {managerAwards.managerOfTheSeason.drawn}E{' '}
                    {managerAwards.managerOfTheSeason.lost}D
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 font-mono tabular-nums text-right">
                <div>
                  <span className="text-[10px] text-slate-400 block">Aprov.</span>
                  <strong className="text-base font-black text-emerald-300">
                    {managerAwards.managerOfTheSeason.winRatePct}%
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">vs. Elenco</span>
                  <strong
                    className={`text-base font-black ${
                      managerAwards.managerOfTheSeason.overperformanceDelta >= 0
                        ? 'text-sky-300'
                        : 'text-slate-400'
                    }`}
                  >
                    {managerAwards.managerOfTheSeason.overperformanceDelta > 0
                      ? `+${managerAwards.managerOfTheSeason.overperformanceDelta}`
                      : managerAwards.managerOfTheSeason.overperformanceDelta}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Invicto</span>
                  <strong className="text-base font-black text-amber-300">
                    {managerAwards.managerOfTheSeason.bestUnbeatenStreak}J
                  </strong>
                </div>
              </div>
            </div>
          )}

          <div className="divide-y divide-slate-800/70">
            {managerAwards.seasonRanking.slice(0, 6).map((cand, idx) => (
              <div
                key={`mgr_${cand.club.id}`}
                className={`py-2.5 px-2 flex items-center justify-between gap-2 text-xs rounded-lg ${
                  cand.isUser ? 'bg-emerald-950/20' : ''
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-5 font-mono font-bold text-slate-400 tabular-nums">
                    {idx + 1}º
                  </span>
                  <ClubCrest club={cand.club} size="xs" />
                  <div className="min-w-0">
                    <div className="font-bold text-white truncate">
                      {cand.managerName}
                      {cand.isUser && (
                        <span className="text-emerald-400 ml-1.5 text-[11px]">(Você)</span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate tabular-nums">
                      {cand.club.shortName} · {cand.points} pts ·{' '}
                      {cand.overperformanceDelta > 0
                        ? `+${cand.overperformanceDelta} pos. acima do esperado`
                        : `${cand.actualRank}º na tabela`}
                    </div>
                  </div>
                </div>
                <div className="text-right font-mono tabular-nums shrink-0">
                  <div className="font-black text-sky-300">{cand.winRatePct}%</div>
                  <div className="text-[10px] text-slate-500">Idx {cand.managerScore}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Técnico do Mês & Craque do Mês */}
        <div className="lg:col-span-5 space-y-5">
          {/* Craque do Mês */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-amber-400 shrink-0" />
                <h4 className="text-sm font-black text-white">Craque do Mês</h4>
              </div>
              {monthlyAwards.latestWinner && (
                <span className="text-[11px] font-bold text-amber-300">
                  {monthlyAwards.latestWinner.monthLabel}
                </span>
              )}
            </div>

            {monthlyAwards.latestWinner && (
              <button
                type="button"
                onClick={() =>
                  onInspectPlayer?.(
                    monthlyAwards.latestWinner!.player,
                    monthlyAwards.latestWinner!.club
                  )
                }
                className="w-full text-left bg-amber-950/20 hover:bg-amber-950/35 border border-amber-500/40 rounded-xl p-3.5 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ClubCrest club={monthlyAwards.latestWinner.club} size="sm" />
                    <div className="min-w-0">
                      <div className="text-sm font-black text-white truncate">
                        {monthlyAwards.latestWinner.player.name}
                      </div>
                      <div className="text-[11px] text-slate-300 truncate tabular-nums">
                        {monthlyAwards.latestWinner.club.shortName} ·{' '}
                        {monthlyAwards.latestWinner.goals}G {monthlyAwards.latestWinner.assists}A em{' '}
                        {monthlyAwards.latestWinner.matches}J
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums shrink-0">
                    <div className="text-lg font-black text-amber-300">
                      {monthlyAwards.latestWinner.avgRating.toFixed(2)}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {monthlyAwards.latestWinner.motmCount} MOTM
                    </div>
                  </div>
                </div>
              </button>
            )}

            {monthlyAwards.months.length > 1 && (
              <div className="space-y-1.5 pt-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Vencedores por Mês na Temporada
                </div>
                {monthlyAwards.months.slice(1, 5).map((m) => (
                  <button
                    key={`pom_${m.monthKey}`}
                    type="button"
                    onClick={() => onInspectPlayer?.(m.player, m.club)}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-slate-950/60 hover:bg-slate-800/70 text-xs text-left cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <span className="text-slate-400 font-semibold mr-2">{m.monthLabel}:</span>
                      <span className="font-bold text-white">{m.player.name}</span>
                      <span className="text-slate-400 ml-1.5">({m.club.shortName})</span>
                    </div>
                    <span className="font-mono font-bold text-amber-300 tabular-nums shrink-0">
                      {m.goals}G {m.assists}A · {m.avgRating.toFixed(1)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Técnico do Mês */}
          {managerAwards.latestManagerOfTheMonth && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                  <h4 className="text-sm font-black text-white">Técnico do Mês</h4>
                </div>
                <span className="text-[11px] font-bold text-emerald-300">
                  {managerAwards.latestManagerOfTheMonth.monthLabel}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <ClubCrest club={managerAwards.latestManagerOfTheMonth.club} size="sm" />
                  <div className="min-w-0">
                    <div className="text-sm font-black text-white truncate">
                      {managerAwards.latestManagerOfTheMonth.managerName}
                      {managerAwards.latestManagerOfTheMonth.isUser ? ' (Você!)' : ''}
                    </div>
                    <div className="text-[11px] text-slate-400 tabular-nums">
                      {managerAwards.latestManagerOfTheMonth.club.shortName} ·{' '}
                      {managerAwards.latestManagerOfTheMonth.won}V{' '}
                      {managerAwards.latestManagerOfTheMonth.drawn}E{' '}
                      {managerAwards.latestManagerOfTheMonth.lost}D (SG{' '}
                      {managerAwards.latestManagerOfTheMonth.goalDifference >= 0 ? '+' : ''}
                      {managerAwards.latestManagerOfTheMonth.goalDifference})
                    </div>
                  </div>
                </div>
                <div className="font-mono font-black text-emerald-300 tabular-nums text-sm shrink-0">
                  {managerAwards.latestManagerOfTheMonth.winRatePct}%
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Maiores Atuações, Hat-Tricks & Recordes da Temporada */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Maiores Atuações Individuais */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-400 shrink-0" />
              <h4 className="text-sm font-black text-white">Maiores Atuações</h4>
            </div>
            <span className="text-[11px] font-mono tabular-nums text-amber-300">
              {records.perfectTenMatchesCount} Notas 10.0
            </span>
          </div>

          {records.topSingleMatchPerformances.length === 0 ? (
            <p className="text-xs text-slate-500">Nenhuma atuação acima de 8.4 registrada ainda.</p>
          ) : (
            <div className="space-y-2">
              {records.topSingleMatchPerformances.slice(0, 5).map((perf, i) => (
                <button
                  key={`top_perf_${perf.fixtureId}_${perf.player.id}_${i}`}
                  type="button"
                  onClick={() => onInspectPlayer?.(perf.player, perf.club)}
                  className={`w-full text-left p-2.5 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    perf.club.id === userClubId
                      ? 'bg-emerald-950/20 border-emerald-500/30 hover:border-emerald-400'
                      : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">{perf.player.name}</div>
                    <div className="text-[11px] text-slate-400 truncate tabular-nums">
                      R{perf.round} · {perf.scoreLabel} ·{' '}
                      {[
                        perf.goals > 0 ? `${perf.goals}G` : '',
                        perf.assists > 0 ? `${perf.assists}A` : '',
                        perf.saves > 0 ? `${perf.saves} def.` : '',
                      ]
                        .filter(Boolean)
                        .join(' ') || 'Atuação de gala'}
                    </div>
                  </div>
                  <span className="font-mono font-black text-sm text-amber-300 tabular-nums shrink-0">
                    {perf.rating.toFixed(1)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Hat-Tricks & Sequência de Gols */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-rose-400 shrink-0" />
              <h4 className="text-sm font-black text-white">Hat-Tricks &amp; Sequências</h4>
            </div>
            <span className="text-[11px] font-mono tabular-nums text-rose-300">
              {records.hatTricks.length} hat-tricks
            </span>
          </div>

          {records.hatTricks.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-rose-400">
                Hat-Tricks (3+ Gols no Mesmo Jogo)
              </div>
              {records.hatTricks.slice(0, 3).map((ht, idx) => (
                <button
                  key={`ht_${ht.fixtureId}_${ht.player.id}_${idx}`}
                  type="button"
                  onClick={() => onInspectPlayer?.(ht.player, ht.club)}
                  className="w-full text-left px-2.5 py-2 rounded-lg bg-rose-950/20 border border-rose-500/25 hover:border-rose-400/50 flex items-center justify-between gap-2 text-xs cursor-pointer transition-colors"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-white truncate">{ht.player.name}</div>
                    <div className="text-[10px] text-slate-400 truncate">
                      R{ht.round} · {ht.scoreLabel}
                    </div>
                  </div>
                  <span className="font-mono font-black text-rose-300 tabular-nums shrink-0">
                    {ht.goals} gols
                  </span>
                </button>
              ))}
            </div>
          )}

          <div className="space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
              Maior Sequência Marcando Gols
            </div>
            {records.longestScoringStreaks.length === 0 ? (
              <p className="text-xs text-slate-500">Nenhuma sequência de 2+ jogos seguidos ainda.</p>
            ) : (
              records.longestScoringStreaks.slice(0, 4).map((st) => (
                <button
                  key={`streak_${st.player.id}`}
                  type="button"
                  onClick={() => onInspectPlayer?.(st.player, st.club)}
                  className="w-full text-left px-2.5 py-2 rounded-lg bg-slate-950/60 hover:bg-slate-800/70 flex items-center justify-between gap-2 text-xs cursor-pointer transition-colors"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-white">{st.player.name}</span>
                    <span className="text-slate-400 ml-1.5">({st.club.shortName})</span>
                  </div>
                  <span className="font-mono font-bold text-emerald-300 tabular-nums shrink-0">
                    {st.streakMatches}J seguidos ({st.goalsInStreak}G)
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Muralhas: Sequência sem Sofrer Gols */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-sky-400 shrink-0" />
              <h4 className="text-sm font-black text-white">Muralhas da Temporada</h4>
            </div>
            <span className="text-[11px] text-slate-400">Jogos sem sofrer gol</span>
          </div>

          {records.longestCleanSheetStreaks.length === 0 ? (
            <p className="text-xs text-slate-500">Nenhum goleiro registrou clean sheet ainda.</p>
          ) : (
            <div className="space-y-2">
              {records.longestCleanSheetStreaks.map((cs, idx) => (
                <button
                  key={`cs_${cs.player.id}`}
                  type="button"
                  onClick={() => onInspectPlayer?.(cs.player, cs.club)}
                  className={`w-full text-left p-2.5 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    cs.club.id === userClubId
                      ? 'bg-emerald-950/20 border-emerald-500/30'
                      : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-xs font-bold text-slate-500 w-4">
                      {idx + 1}º
                    </span>
                    <ClubCrest club={cs.club} size="xs" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{cs.player.name}</div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {cs.club.shortName} · {cs.totalCleanSheets} jogos no zero no total
                      </div>
                    </div>
                  </div>
                  <span className="font-mono font-black text-xs text-sky-300 tabular-nums shrink-0">
                    {cs.streakMatches}J seguidos
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// D. HALL DA FAMA & GALERIA HISTÓRICA POR TEMPORADA (#1)
// ============================================================================

export const SeasonHallOfFamePanel: React.FC<{
  bestXIHistory: SeasonBestXIArchiveEntry[];
  individualAwardsHistory: IndividualAwardRecord[];
  ballonDorHistory: WorldBallonDorAward[];
  clubsByIdMap: Map<string, Club>;
  onInspectPlayer?: (player: Player, club?: Club | null) => void;
}> = ({
  bestXIHistory,
  individualAwardsHistory,
  ballonDorHistory,
  clubsByIdMap,
  onInspectPlayer,
}) => {
  const inspectById = (clubId: string, playerId: string) => {
    if (!onInspectPlayer) return;
    const club = clubsByIdMap.get(clubId) || null;
    const player = club?.squad.find((p) => p.id === playerId);
    if (player) onInspectPlayer(player, club);
  };

  const hasAnyArchive =
    bestXIHistory.length > 0 ||
    ballonDorHistory.length > 0 ||
    individualAwardsHistory.length > 0;

  if (!hasAnyArchive) {
    return (
      <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-8 text-center space-y-2">
        <History className="w-10 h-10 text-amber-400 mx-auto opacity-80" />
        <h3 className="text-base font-black text-white">
          Hall da Fama — Galeria Histórica de Prêmios
        </h3>
        <p className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
          Ao encerrar cada temporada, a Gala Oficial grava aqui definitivamente o Melhor Jogador da Temporada, Artilheiro, Rei das Assistências, Melhor Goleiro, Revelação Sub-21, Melhor Técnico, o Melhor 11 completo e a Bola de Ouro Mundial para consulta em 2026, 2027, 2028 e além.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {bestXIHistory.map((entry) => (
        <div
          key={entry.id}
          className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
              <div>
                <h4 className="text-sm sm:text-base font-black text-white">
                  Temporada {entry.year} · {entry.competitionName}
                </h4>
                <p className="text-[11px] text-slate-400">
                  Registro oficial de encerramento ({entry.recordedAtDate})
                </p>
              </div>
            </div>
            {entry.userClubAwardBonusPaid > 0 && (
              <span className="font-mono tabular-nums text-xs font-black text-emerald-300">
                Bônus recebido: +{formatBRL(entry.userClubAwardBonusPaid)}
              </span>
            )}
          </div>

          <div className="p-5 space-y-4">
            {/* Key Honors Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {entry.playerOfTheSeason && (
                <button
                  type="button"
                  onClick={() =>
                    inspectById(
                      entry.playerOfTheSeason!.clubId,
                      entry.playerOfTheSeason!.playerId
                    )
                  }
                  className="bg-amber-950/20 border border-amber-500/35 rounded-xl p-3 text-left hover:border-amber-400 transition-colors cursor-pointer"
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                    Craque da Temporada
                  </div>
                  <div className="text-sm font-black text-white mt-0.5 truncate">
                    {entry.playerOfTheSeason.playerName}
                  </div>
                  <div className="text-[11px] text-slate-300 tabular-nums">
                    {entry.playerOfTheSeason.clubShortName} · Nota{' '}
                    {entry.playerOfTheSeason.avgRating.toFixed(2)} · {entry.playerOfTheSeason.goals}G{' '}
                    {entry.playerOfTheSeason.assists}A
                  </div>
                </button>
              )}

              {entry.topScorer && (
                <button
                  type="button"
                  onClick={() =>
                    inspectById(entry.topScorer!.clubId, entry.topScorer!.playerId)
                  }
                  className="bg-slate-950/75 border border-slate-800 rounded-xl p-3 text-left hover:border-emerald-400/50 transition-colors cursor-pointer"
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                    Artilheiro (Chuteira de Ouro)
                  </div>
                  <div className="text-sm font-black text-white mt-0.5 truncate">
                    {entry.topScorer.playerName}
                  </div>
                  <div className="text-[11px] text-slate-300 tabular-nums">
                    {entry.topScorer.clubShortName} · {entry.topScorer.goals} gols em{' '}
                    {entry.topScorer.matches}J
                  </div>
                </button>
              )}

              {entry.topAssister && (
                <button
                  type="button"
                  onClick={() =>
                    inspectById(entry.topAssister!.clubId, entry.topAssister!.playerId)
                  }
                  className="bg-slate-950/75 border border-slate-800 rounded-xl p-3 text-left hover:border-sky-400/50 transition-colors cursor-pointer"
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
                    Rei das Assistências
                  </div>
                  <div className="text-sm font-black text-white mt-0.5 truncate">
                    {entry.topAssister.playerName}
                  </div>
                  <div className="text-[11px] text-slate-300 tabular-nums">
                    {entry.topAssister.clubShortName} · {entry.topAssister.assists} assistências
                  </div>
                </button>
              )}

              {entry.bestGoalkeeper && (
                <button
                  type="button"
                  onClick={() =>
                    inspectById(entry.bestGoalkeeper!.clubId, entry.bestGoalkeeper!.playerId)
                  }
                  className="bg-slate-950/75 border border-slate-800 rounded-xl p-3 text-left hover:border-cyan-400/50 transition-colors cursor-pointer"
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                    Melhor Goleiro (Luva de Ouro)
                  </div>
                  <div className="text-sm font-black text-white mt-0.5 truncate">
                    {entry.bestGoalkeeper.playerName}
                  </div>
                  <div className="text-[11px] text-slate-300 tabular-nums">
                    {entry.bestGoalkeeper.clubShortName} · {entry.bestGoalkeeper.cleanSheets} sem
                    sofrer gol
                  </div>
                </button>
              )}

              {entry.revelationU21 && (
                <button
                  type="button"
                  onClick={() =>
                    inspectById(entry.revelationU21!.clubId, entry.revelationU21!.playerId)
                  }
                  className="bg-slate-950/75 border border-slate-800 rounded-xl p-3 text-left hover:border-indigo-400/50 transition-colors cursor-pointer"
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                    Revelação Sub-21
                  </div>
                  <div className="text-sm font-black text-white mt-0.5 truncate">
                    {entry.revelationU21.playerName}
                  </div>
                  <div className="text-[11px] text-slate-300 tabular-nums">
                    {entry.revelationU21.clubShortName} · {entry.revelationU21.age} anos · Nota{' '}
                    {entry.revelationU21.avgRating.toFixed(2)}
                  </div>
                </button>
              )}

              {entry.bestManager && (
                <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                    Melhor Técnico
                  </div>
                  <div className="text-sm font-black text-white mt-0.5 truncate">
                    {entry.bestManager.managerName}
                    {entry.bestManager.userWon ? ' (Você!)' : ''}
                  </div>
                  <div className="text-[11px] text-slate-300 tabular-nums">
                    {entry.bestManager.clubShortName} · {entry.bestManager.winRatePct}% aprov. ·{' '}
                    {entry.bestManager.points} pts
                  </div>
                </div>
              )}
            </div>

            {/* Archived Best XI Lineup */}
            {entry.bestXI.length > 0 && (
              <div className="pt-3 border-t border-slate-800/80">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                  <Medal className="w-3.5 h-3.5 text-amber-400" />
                  <span>Melhor 11 Oficial de {entry.year}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {entry.bestXI.map((slot, idx) => (
                    <button
                      key={`${entry.id}_xi_${idx}_${slot.playerId}`}
                      type="button"
                      onClick={() => inspectById(slot.clubId, slot.playerId)}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-950/70 hover:bg-slate-800/70 border border-slate-800/80 text-xs text-left cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono font-bold text-amber-300 w-7 shrink-0">
                          {slot.slotLabel}
                        </span>
                        <div className="min-w-0">
                          <div className="font-bold text-white truncate">
                            {slot.playerName}
                            {slot.isPlayerOfTheSeason ? ' ★' : ''}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {slot.clubShortName} · {slot.goals}G {slot.assists}A
                          </div>
                        </div>
                      </div>
                      <span className="font-mono font-bold text-amber-300 tabular-nums shrink-0">
                        {slot.avgRating.toFixed(2)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ))}

      {/* Legacy individualAwardsHistory fallback if bestXIHistory is empty */}
      {bestXIHistory.length === 0 && individualAwardsHistory.length > 0 && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
          <h4 className="text-sm font-black text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            <span>Prêmios Individuais Registrados</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {individualAwardsHistory.slice(0, 12).map((rec) => (
              <div
                key={rec.id}
                className="bg-slate-950/75 border border-slate-800 rounded-xl p-3 text-xs"
              >
                <div className="text-[10px] font-mono text-amber-400 font-bold">
                  {rec.year} · {rec.awardTitle}
                </div>
                <div className="text-sm font-black text-white mt-0.5">{rec.playerName}</div>
                <div className="text-[11px] text-slate-400">
                  {rec.clubName} · {rec.statHighlight}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
