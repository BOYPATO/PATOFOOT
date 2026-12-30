import React, { useMemo, useState } from 'react';
import {
  Club,
  Fixture,
  PreSeasonCupId,
  PreSeasonDecisionState,
  PreSeasonHistoryRecord,
  PreSeasonTournamentState,
} from '../types/game';
import { formatCalendarDate } from '../utils/calendarUtils';
import {
  getClubPreSeasonRegion,
  getPreSeasonCatalogForClub,
  getPreSeasonHemisphere,
  getPreSeasonRegionTitle,
  getPreSeasonWindowAvailability,
} from '../utils/preSeasonEngine';
import {
  Award,
  Calendar,
  CheckCircle2,
  Dumbbell,
  Globe,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Users,
  XCircle,
} from 'lucide-react';

interface PreSeasonTournamentPanelProps {
  year: number;
  currentDate: string;
  currentRound: number;
  userClub: Club;
  allClubs: Club[];
  allFixtures: Fixture[];
  tournament: PreSeasonTournamentState | null;
  history: PreSeasonHistoryRecord[];
  decision?: PreSeasonDecisionState | null;
  onStartTournament: (
    cupId: PreSeasonCupId,
    useYouthAndReserves: boolean,
    matchCount?: 1 | 2 | 3
  ) => void;
  onPlayNextRound: () => void;
  onDeclinePreSeason?: () => void;
  onReconsiderPreSeason?: () => void;
}

function formatMoneyM(val: number): string {
  return `R$ ${(val / 1_000_000).toFixed(2)}M`;
}

export const PreSeasonTournamentPanel: React.FC<PreSeasonTournamentPanelProps> = ({
  year,
  currentDate,
  userClub,
  allClubs,
  allFixtures,
  tournament,
  history,
  decision = null,
  onStartTournament,
  onPlayNextRound,
  onDeclinePreSeason,
  onReconsiderPreSeason,
}) => {
  const [useYouthAndReserves, setUseYouthAndReserves] = useState(false);

  const clubMap = useMemo(() => {
    const m = new Map(allClubs.map((c) => [c.id, c]));
    m.set(userClub.id, userClub);
    return m;
  }, [allClubs, userClub]);

  const region = getClubPreSeasonRegion(userClub);
  const hemisphere = getPreSeasonHemisphere(userClub);
  const isEurope = region === 'EU';
  const [selectedMatchCount, setSelectedMatchCount] = useState<1 | 2 | 3>(isEurope ? 3 : 2);
  const catalog = useMemo(() => getPreSeasonCatalogForClub(userClub), [userClub]);

  const availability = useMemo(
    () =>
      getPreSeasonWindowAvailability({
        userClub,
        currentDate,
        seasonYear: year,
        allFixtures,
        tournament,
        history,
        desiredMatchCount: selectedMatchCount,
      }),
    [userClub, currentDate, year, allFixtures, tournament, history, selectedMatchCount]
  );

  const isDeclinedThisSeason = Boolean(
    decision && decision.seasonYear === year && decision.status === 'DECLINED'
  );
  const activeMode =
    tournament?.mode ||
    (selectedMatchCount === 1
      ? 'FRIENDLIES_1'
      : selectedMatchCount === 2
      ? 'FRIENDLIES_2'
      : 'TOURNAMENT_3');
  const totalMatches =
    tournament?.totalMatches ||
    (activeMode === 'FRIENDLIES_1' ? 1 : activeMode === 'FRIENDLIES_2' ? 2 : 3);
  const isFriendlySeriesMode = activeMode === 'FRIENDLIES_1' || activeMode === 'FRIENDLIES_2';
  const alreadyCompletedThisYear =
    (tournament && tournament.year === year && tournament.completed) ||
    history.some((h) => h.year === year);

  const canChooseNow =
    !tournament && !alreadyCompletedThisYear && availability.isOpen && !isDeclinedThisSeason;

  const seasonLabel = hemisphere === 'EU' ? `${year}/${String((year + 1) % 100).padStart(2, '0')}` : String(year);
  const regionWindowTitle = getPreSeasonRegionTitle(region);
  const nextWindowOpenLabel =
    region === 'EU'
      ? `20/07/${year + 1}`
      : region === 'BR'
      ? `10/02/${year + 1}`
      : region === 'SA_OTHER'
      ? `15/01/${year + 1}`
      : `próxima pré-temporada`;

  return (
    <div className="space-y-6 tabular-nums">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider">
              <Globe className="w-4 h-4" />
              <span>
                {regionWindowTitle} · {seasonLabel}
              </span>
            </div>
            <h2 className="text-xl font-black text-white mt-1">
              {tournament
                ? tournament.cupName
                : `Pré-Temporada (${selectedMatchCount} ${
                    selectedMatchCount === 1 ? 'Amistoso' : 'Amistosos'
                  })`}
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              {region === 'EU'
                ? 'Na Europa, amistosos e turnês acontecem entre 20 e 31 de julho. Escolha disputar 1, 2 ou 3 jogos preparatórios antes da temporada ou focar apenas nos treinos.'
                : region === 'BR'
                ? 'No Brasil, amistosos e turnês acontecem entre 10 e 15 de fevereiro. Escolha disputar 1, 2 ou 3 jogos preparatórios ou focar apenas nos treinos.'
                : region === 'SA_OTHER'
                ? 'No restante da América do Sul, amistosos e turnês acontecem entre 15 e 25 de janeiro. Escolha disputar 1, 2 ou 3 jogos preparatórios ou focar apenas nos treinos.'
                : 'O último amistoso da pré-temporada é agendado sempre 1 semana antes do início da temporada oficial. Escolha disputar 1, 2 ou 3 jogos ou focar nos treinos.'}
            </p>
            {availability.firstOfficialDate && !tournament && (
              <div className="mt-2 inline-flex flex-wrap items-center gap-2 text-[11px] text-slate-300 bg-slate-950/70 border border-slate-800 rounded-lg px-3 py-1.5">
                <Calendar className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span>
                  Estreia oficial prevista:{' '}
                  <strong className="text-white">
                    {formatCalendarDate(availability.firstOfficialDate)}
                  </strong>
                </span>
                {availability.scheduledDates.length > 0 && (
                  <span className="text-emerald-300">
                    · Datas livres na pré-temporada:{' '}
                    <strong>
                      {availability.scheduledDates.map((d) => formatCalendarDate(d)).join(', ')}
                    </strong>
                  </span>
                )}
              </div>
            )}
          </div>

          {tournament && !tournament.completed && (
            <button
              type="button"
              onClick={onPlayNextRound}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {isFriendlySeriesMode
                  ? `Simular Amistoso ${tournament.currentRound} / ${totalMatches}`
                  : `Simular Rodada ${tournament.currentRound} / ${totalMatches}`}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Case 1: Active or just-completed Tournament / Friendly Series for this year */}
      {tournament && tournament.year === year ? (
        <div className="space-y-5">
          {!tournament.completed && (
            <div className="bg-sky-950/30 border border-sky-500/35 rounded-xl px-4 py-3 text-xs text-sky-200 flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-sky-400 shrink-0" />
              <span>
                Os jogos já estão agendados na janela{' '}
                <strong>{availability.windowLabel}</strong>! Você pode avançar os dias e
                disputá-los normalmente no motor de partida, ou usar o botão{' '}
                <strong>Simular</strong> acima para avançar rapidamente.
              </span>
            </div>
          )}

          {/* Completed Summary */}
          {tournament.completed && (
            <div className="bg-slate-900 border border-amber-500/40 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Trophy className="w-8 h-8 text-amber-400 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-amber-300 uppercase">
                    Encerramento · {tournament.cupName} {seasonLabel}
                  </div>
                  <div className="text-lg font-black text-white mt-0.5">
                    {isFriendlySeriesMode
                      ? `${userClub.name} concluiu ${totalMatches === 1 ? 'o amistoso' : `os ${totalMatches} amistosos`} de pré-temporada!`
                      : tournament.userFinalRank === 1
                      ? `${userClub.name} Campeão da Pré-Temporada!`
                      : `${userClub.name} terminou em ${tournament.userFinalRank}º lugar`}
                  </div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    Receita creditada no caixa:{' '}
                    <span className="font-bold text-emerald-400">
                      +{formatMoneyM(tournament.prizeAwarded || 0)}
                    </span>
                    {tournament.developedYouthNames && tournament.developedYouthNames.length > 0 && (
                      <span className="text-sky-300">
                        {' '}
                        · Progresso acelerado no CT (Sub-22):{' '}
                        {tournament.developedYouthNames.join(', ')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {isFriendlySeriesMode ? (
            /* 1 or 2 Friendly Card Layout */
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white">
                  Agenda dos {totalMatches} {totalMatches === 1 ? 'Amistoso' : 'Amistosos'} de Pré-Temporada
                </h3>
                <span className="text-xs text-slate-400">
                  {tournament.locationLabel} ·{' '}
                  {tournament.useYouthAndReserves ? 'Base & Reservas' : 'Força Máxima'}
                </span>
              </div>

              <div className={`grid grid-cols-1 ${totalMatches > 1 ? 'md:grid-cols-2' : ''} gap-4`}>
                {tournament.fixtures.map((fix) => {
                  const home = clubMap.get(fix.homeClubId);
                  const away = clubMap.get(fix.awayClubId);
                  return (
                    <div
                      key={fix.id}
                      className={`rounded-xl border p-4 space-y-2 ${
                        fix.played
                          ? 'bg-slate-950/70 border-slate-800'
                          : 'bg-slate-950/90 border-sky-500/35'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-amber-300 uppercase">
                          Amistoso {fix.round} / {totalMatches}
                        </span>
                        <span className="text-slate-400 font-mono">
                          {fix.date ? formatCalendarDate(fix.date) : availability.windowLabel}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3 pt-1">
                        <span className="text-sm font-bold text-white truncate flex-1">
                          {home?.name || fix.homeClubId}
                        </span>
                        <span className="font-mono text-base font-black text-amber-300 px-2 shrink-0">
                          {fix.played ? `${fix.homeScore} x ${fix.awayScore}` : 'vs'}
                        </span>
                        <span className="text-sm font-bold text-white truncate flex-1 text-right">
                          {away?.name || fix.awayClubId}
                        </span>
                      </div>
                      {fix.played && fix.scorers && fix.scorers.length > 0 && (
                        <div className="text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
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

              <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                <span>2 Vitórias: {formatMoneyM(tournament.prizeChampion)}</span>
                <span>1 Vitória: {formatMoneyM(tournament.prizeRunnerUp)}</span>
                <span>Cota Garantida: {formatMoneyM(tournament.prizeParticipation)}</span>
              </div>
            </div>
          ) : (
            /* Europe 3-Match Quadrangular Standings + Fixtures Grid */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Standings Table */}
              <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-white">
                    Classificação do Torneio (3 Jogos)
                  </h3>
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
                            className={
                              isUser ? 'bg-sky-500/10 text-white font-semibold' : 'text-slate-300'
                            }
                          >
                            <td className="py-2.5 text-slate-400 font-bold">{idx + 1}</td>
                            <td className="py-2.5">
                              <span className={isUser ? 'text-sky-300 font-bold' : 'text-white'}>
                                {row.clubName}
                              </span>
                              {idx === 0 && tournament.completed && (
                                <span className="ml-2 text-[11px] font-bold text-amber-400">
                                  Campeão
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 text-center">{row.played}</td>
                            <td className="py-2.5 text-center">{row.won}</td>
                            <td className="py-2.5 text-center">{row.drawn}</td>
                            <td className="py-2.5 text-center">{row.lost}</td>
                            <td className="py-2.5 text-center">{gd > 0 ? `+${gd}` : gd}</td>
                            <td className="py-2.5 text-right font-black text-white">
                              {row.points}
                            </td>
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
                <h3 className="text-sm font-bold text-white">Jogos em Julho (3 Rodadas)</h3>
                {[1, 2, 3].map((r) => {
                  const roundFixes = tournament.fixtures.filter((f) => f.round === r);
                  const roundDate = roundFixes[0]?.date;
                  return (
                    <div key={r} className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 uppercase">
                        <span>Rodada {r}</span>
                        {roundDate && (
                          <span className="font-mono text-slate-500">
                            {formatCalendarDate(roundDate)}
                          </span>
                        )}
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
          )}
        </div>
      ) : isDeclinedThisSeason ? (
        /* Case 2: Manager Declined Pre-Season Matches (Focus on CT Training) */
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Dumbbell className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-bold text-white">
                Pré-Temporada Dispensada — Foco Total em Treinos no CT
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-xl">
                Você optou por não disputar amistosos preparatórios na janela (
                {availability.windowLabel}). O elenco chegará descansado e focado para a estreia
                nos campeonatos oficiais.
              </p>
            </div>
          </div>

          {availability.isOpen && onReconsiderPreSeason && (
            <button
              type="button"
              onClick={onReconsiderPreSeason}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reconsiderar e Ver Convites</span>
            </button>
          )}
        </div>
      ) : canChooseNow ? (
        /* Case 3: Selection Catalog + Optional Decline */
        <div className="space-y-4">
          {/* Youth & Reserves + Match Count (1/2/3) + Decline Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Users className="w-5 h-5 text-sky-400 mt-0.5 shrink-0" />
              <div>
                <div className="text-sm font-bold text-white">
                  Quantidade de Amistosos & Elenco da Pré-Temporada
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Escolha jogar 1, 2 ou 3 amistosos na janela ({availability.windowLabel}) e se
                  deseja dar rodagem para promessas Sub-22.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg bg-slate-950 border border-slate-700 p-0.5">
                {([1, 2, 3] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setSelectedMatchCount(cnt)}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                      selectedMatchCount === cnt
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {cnt} {cnt === 1 ? 'Jogo' : 'Jogos'}
                  </button>
                ))}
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

              {onDeclinePreSeason && (
                <button
                  type="button"
                  onClick={onDeclinePreSeason}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5 text-slate-400" />
                  <span>Não Jogar (Só Treinar)</span>
                </button>
              )}
            </div>
          </div>

          {/* Selectable Options (3 EU Tournaments OR 2 SA Friendly Packages) */}
          <div className={`grid grid-cols-1 ${catalog.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-4`}>
            {catalog.map((cup) => (
              <div
                key={cup.cupId}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-amber-400">{cup.difficultyLabel}</span>
                    <span className="text-slate-400">
                      {selectedMatchCount} {selectedMatchCount === 1 ? 'jogo' : 'jogos'}
                    </span>
                  </div>
                  <h3 className="text-base font-black text-white mt-1">{cup.cupName}</h3>
                  <div className="text-[11px] text-slate-500 mt-0.5">{cup.locationLabel}</div>
                  <p className="text-xs text-slate-400 leading-relaxed mt-2">{cup.description}</p>
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2 bg-slate-950/70 border border-slate-800 rounded-lg p-2.5 text-center">
                    <div>
                      <div className="text-[10px] text-slate-500">
                        {selectedMatchCount === 3 ? 'Campeão' : selectedMatchCount === 2 ? '2 Vitórias' : 'Vitória'}
                      </div>
                      <div className="text-xs font-bold text-emerald-400 mt-0.5">
                        {formatMoneyM(cup.prizeChampion)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500">
                        {selectedMatchCount === 3 ? 'Vice' : selectedMatchCount === 2 ? '1 Vitória' : 'Empate'}
                      </div>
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
                    onClick={() =>
                      onStartTournament(cup.cupId, useYouthAndReserves, selectedMatchCount)
                    }
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {selectedMatchCount === 3
                        ? 'Aceitar Torneio (3 Jogos)'
                        : `Agendar ${selectedMatchCount} ${
                            selectedMatchCount === 1 ? 'Amistoso' : 'Amistosos'
                          }`}
                    </span>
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
            {availability.reasonClosed ||
              `Novos convites de pré-temporada abrirão na próxima janela (${nextWindowOpenLabel}).`}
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
                    {(rec.mode === 'FRIENDLIES_1' || rec.mode === 'FRIENDLIES_2') && rec.summaryText
                      ? `· Desempenho: ${rec.summaryText}`
                      : `· Campeão: ${rec.championClubName}`}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={rec.userWon ? 'text-amber-300 font-bold' : 'text-slate-400'}>
                    {rec.mode === 'FRIENDLIES_1' || rec.mode === 'FRIENDLIES_2'
                      ? rec.summaryText || 'Concluído'
                      : `${rec.userRank}º lugar`}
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
