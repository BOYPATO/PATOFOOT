import React, { useState } from 'react';
import {
  Club,
  PreSeasonCupId,
  PreSeasonHistoryRecord,
  PreSeasonTournamentState,
} from '../types/game';
import { PRESEASON_TOURNAMENTS_CATALOG } from '../utils/preSeasonEngine';
import { Award, Calendar, CheckCircle2, Globe, Play, Sparkles, Trophy, Users } from 'lucide-react';

interface PreSeasonTournamentPanelProps {
  year: number;
  currentRound: number;
  userClub: Club;
  allClubs: Club[];
  tournament: PreSeasonTournamentState | null;
  history: PreSeasonHistoryRecord[];
  onStartTournament: (cupId: PreSeasonCupId, useYouthAndReserves: boolean) => void;
  onPlayNextRound: () => void;
}

function formatMoneyM(val: number): string {
  return `R$ ${(val / 1_000_000).toFixed(2)}M`;
}

export const PreSeasonTournamentPanel: React.FC<PreSeasonTournamentPanelProps> = ({
  year,
  currentRound,
  userClub,
  allClubs,
  tournament,
  history,
  onStartTournament,
  onPlayNextRound,
}) => {
  const [useYouthAndReserves, setUseYouthAndReserves] = useState(false);

  const clubMap = new Map(allClubs.map((c) => [c.id, c]));
  clubMap.set(userClub.id, userClub);

  const alreadyCompletedThisYear =
    (tournament && tournament.year === year && tournament.completed) ||
    history.some((h) => h.year === year);

  const canStartNow = !tournament && !alreadyCompletedThisYear && currentRound <= 12;

  return (
    <div className="space-y-6 tabular-nums">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider">
              <Globe className="w-4 h-4" />
              <span>Torneio de Pré-Temporada · {year}</span>
            </div>
            <h2 className="text-xl font-black text-white mt-1">
              {tournament ? tournament.cupName : 'Escolha o Torneio Preparatório do Clube'}
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Quadrangular oficial de 3 rodadas com premiação real nos cofres, ritmo de jogo para o elenco e opção de dar rodagem especial para garotos da base e reservas.
            </p>
          </div>

          {tournament && !tournament.completed && (
            <button
              type="button"
              onClick={onPlayNextRound}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Disputar Rodada {tournament.currentRound} / 3</span>
            </button>
          )}
        </div>
      </div>

      {/* Case 1: Active or just-completed Tournament for this year */}
      {tournament && tournament.year === year ? (
        <div className="space-y-5">
          {/* Tournament Status Summary */}
          {tournament.completed && (
            <div className="bg-slate-900 border border-amber-500/40 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Trophy className="w-8 h-8 text-amber-400 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-amber-300 uppercase">
                    Encerramento · {tournament.cupName} {tournament.year}
                  </div>
                  <div className="text-lg font-black text-white mt-0.5">
                    {tournament.userFinalRank === 1
                      ? `${userClub.name} Campeão da Pré-Temporada!`
                      : `${userClub.name} terminou em ${tournament.userFinalRank}º lugar`}
                  </div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    Premiação creditada no caixa:{' '}
                    <span className="font-bold text-emerald-400">
                      +{formatMoneyM(tournament.prizeAwarded || 0)}
                    </span>
                    {tournament.developedYouthNames && tournament.developedYouthNames.length > 0 && (
                      <span className="text-sky-300">
                        {' '}
                        · Evolução +1 OVR: {tournament.developedYouthNames.join(', ')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Standings + Fixtures Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Standings Table */}
            <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-white">Classificação do Quadrangular</h3>
                <span className="text-xs text-slate-400">
                  {tournament.locationLabel} ·{' '}
                  {tournament.useYouthAndReserves ? 'Base & Reservas' : 'Força Máxima'}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2 text-left w-7">#</th>
                      <th className="py-2 text-left">Clube</th>
                      <th className="py-2 text-center">J</th>
                      <th className="py-2 text-center">V</th>
                      <th className="py-2 text-center">E</th>
                      <th className="py-2 text-center">D</th>
                      <th className="py-2 text-center">SG</th>
                      <th className="py-2 text-right">PTS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {tournament.standings.map((row, idx) => {
                      const isUser = row.clubId === userClub.id;
                      const gd = row.goalsFor - row.goalsAgainst;
                      return (
                        <tr
                          key={row.clubId}
                          className={isUser ? 'bg-sky-500/10 text-white font-semibold' : 'text-slate-300'}
                        >
                          <td className="py-2.5 text-slate-400 font-bold">{idx + 1}</td>
                          <td className="py-2.5">
                            <span className={isUser ? 'text-sky-300 font-bold' : 'text-white'}>
                              {row.clubName}
                            </span>
                            {idx === 0 && tournament.completed && (
                              <span className="ml-2 text-[11px] font-bold text-amber-400">Campeão</span>
                            )}
                          </td>
                          <td className="py-2.5 text-center">{row.played}</td>
                          <td className="py-2.5 text-center">{row.won}</td>
                          <td className="py-2.5 text-center">{row.drawn}</td>
                          <td className="py-2.5 text-center">{row.lost}</td>
                          <td className="py-2.5 text-center">
                            {gd > 0 ? `+${gd}` : gd}
                          </td>
                          <td className="py-2.5 text-right font-black text-white">{row.points}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                <span>Campeão: {formatMoneyM(tournament.prizeChampion)}</span>
                <span>Vice: {formatMoneyM(tournament.prizeRunnerUp)}</span>
                <span>Participação: {formatMoneyM(tournament.prizeParticipation)}</span>
              </div>
            </div>

            {/* Fixtures by Round */}
            <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-bold text-white">Jogos do Torneio</h3>
              {[1, 2, 3].map((r) => {
                const roundFixes = tournament.fixtures.filter((f) => f.round === r);
                return (
                  <div key={r} className="space-y-1.5">
                    <div className="text-[11px] font-semibold text-slate-400 uppercase">
                      Rodada {r}
                    </div>
                    {roundFixes.map((fix) => {
                      const home = clubMap.get(fix.homeClubId);
                      const away = clubMap.get(fix.awayClubId);
                      const involvesUser =
                        fix.homeClubId === userClub.id || fix.awayClubId === userClub.id;
                      return (
                        <div
                          key={fix.id}
                          className={`rounded-lg border px-3 py-2 text-xs ${
                            involvesUser
                              ? 'bg-slate-950/90 border-sky-500/35'
                              : 'bg-slate-950/50 border-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-white truncate flex-1">
                              {home?.shortName || fix.homeClubId}
                            </span>
                            <span className="font-mono font-bold text-amber-300 px-2">
                              {fix.played ? `${fix.homeScore} x ${fix.awayScore}` : 'vs'}
                            </span>
                            <span className="font-semibold text-white truncate flex-1 text-right">
                              {away?.shortName || fix.awayClubId}
                            </span>
                          </div>
                          {fix.played && fix.scorers && fix.scorers.length > 0 && (
                            <div className="text-[11px] text-slate-500 mt-1 truncate">
                              Gols:{' '}
                              {fix.scorers
                                .map((s) => `${s.playerName} (${s.minute}')`)
                                .join(', ')}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : canStartNow ? (
        /* Case 2: Selection Catalog */
        <div className="space-y-4">
          {/* Youth & Reserves Option */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Users className="w-5 h-5 text-sky-400 mt-0.5 shrink-0" />
              <div>
                <div className="text-sm font-bold text-white">
                  Dar rodagem para Base & Reservas na Pré-Temporada
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Ativando esta opção, seus titulares chegam mais descansados e até 2 promessas Sub-22 ganham +1 OVR garantido ao final do torneio.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setUseYouthAndReserves((v) => !v)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                useYouthAndReserves
                  ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                  : 'bg-slate-950 border-slate-700 text-slate-400 hover:text-white'
              }`}
            >
              {useYouthAndReserves ? 'Ativado · Base & Reservas' : 'Força Máxima'}
            </button>
          </div>

          {/* 4 Selectable Cups */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PRESEASON_TOURNAMENTS_CATALOG.map((cup) => (
              <div
                key={cup.cupId}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-amber-400">{cup.difficultyLabel}</span>
                    <span className="text-slate-400">{cup.locationLabel}</span>
                  </div>
                  <h3 className="text-base font-black text-white mt-1">{cup.cupName}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed mt-1.5">{cup.description}</p>
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2 bg-slate-950/70 border border-slate-800 rounded-lg p-2.5 text-center">
                    <div>
                      <div className="text-[10px] text-slate-500">Campeão</div>
                      <div className="text-xs font-bold text-emerald-400 mt-0.5">
                        {formatMoneyM(cup.prizeChampion)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500">Vice</div>
                      <div className="text-xs font-bold text-sky-300 mt-0.5">
                        {formatMoneyM(cup.prizeRunnerUp)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500">Cota Base</div>
                      <div className="text-xs font-bold text-slate-300 mt-0.5">
                        {formatMoneyM(cup.prizeParticipation)}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartTournament(cup.cupId, useYouthAndReserves)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Aceitar Convite e Iniciar Quadrangular</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex items-center gap-3 text-sm text-slate-300">
          <Calendar className="w-5 h-5 text-slate-400 shrink-0" />
          <span>
            {alreadyCompletedThisYear
              ? `A pré-temporada de ${year} já foi concluída. Novos convites serão abertos automaticamente no início da próxima temporada.`
              : `A janela de torneios de pré-temporada fica aberta até a rodada 12. Novos convites abrirão no início de ${year + 1}.`}
          </span>
        </div>
      )}

      {/* Historical Archive */}
      {history.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Award className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white">Histórico de Pré-Temporadas</h3>
          </div>
          <div className="divide-y divide-slate-800/80">
            {history.map((rec, idx) => (
              <div
                key={`${rec.year}_${rec.cupId}_${idx}`}
                className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className={`w-4 h-4 ${rec.userWon ? 'text-amber-400' : 'text-slate-500'}`}
                  />
                  <span className="font-bold text-white">
                    {rec.year} · {rec.cupName}
                  </span>
                  <span className="text-slate-400">
                    · Campeão: {rec.championClubName}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={rec.userWon ? 'text-amber-300 font-bold' : 'text-slate-400'}>
                    {rec.userRank}º lugar
                  </span>
                  <span className="text-emerald-400 font-semibold">
                    +{formatMoneyM(rec.prizeEarned)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
