import React from 'react';
import { Club, Fixture } from '../types/game';
import { COMPETITIONS_CATALOG } from '../utils/competitionsEngine';
import { formatCalendarDate } from '../utils/calendarUtils';
import { soundEngine } from '../services/soundEngine';
import { ClubCrest, CompetitionCrest } from './ClubCrest';
import { PostMatchShotMapTimeline } from './PostMatchShotMapTimeline';
import { Award, CheckCircle2, DollarSign, MapPin, Users, X } from 'lucide-react';

export interface InstantMatchSummaryData {
  fixture: Fixture;
  homeClub: Club;
  awayClub: Club;
  manOfTheMatchLabel: string;
}

interface InstantMatchResultModalProps {
  summary: InstantMatchSummaryData;
  userClubId: string;
  onClose: () => void;
}

export const InstantMatchResultModal: React.FC<InstantMatchResultModalProps> = ({
  summary,
  userClubId,
  onClose,
}) => {
  const { fixture, homeClub, awayClub, manOfTheMatchLabel } = summary;
  const compMeta = COMPETITIONS_CATALOG[fixture.competition] || COMPETITIONS_CATALOG.serie_a;
  const homeScore = fixture.homeScore ?? 0;
  const awayScore = fixture.awayScore ?? 0;

  const isUserHome = homeClub.id === userClubId;
  const isUserAway = awayClub.id === userClubId;
  const userWon = fixture.aggregateWinnerId
    ? fixture.aggregateWinnerId === userClubId
    : isUserHome
    ? homeScore > awayScore
    : awayScore > homeScore;
  const isDraw = !fixture.aggregateWinnerId && homeScore === awayScore;

  const goalsAndCards = (fixture.events || []).filter(
    (e) =>
      e.type === 'GOL' ||
      e.type === 'PENALTI_GOL' ||
      e.type === 'CARTAO_AMARELO' ||
      e.type === 'CARTAO_VERMELHO' ||
      e.type === 'LESAO'
  );

  const homePoss = fixture.stats?.homePossession ?? 50;
  const awayPoss = fixture.stats?.awayPossession ?? 50;
  const homeShots = fixture.stats?.homeShots ?? 0;
  const awayShots = fixture.stats?.awayShots ?? 0;
  const homeXg = fixture.stats?.homeXG ?? homeScore * 0.85;
  const awayXg = fixture.stats?.awayXG ?? awayScore * 0.85;

  const homeYellows = goalsAndCards.filter(
    (e) => e.isHomeTeam && e.type === 'CARTAO_AMARELO'
  ).length;
  const awayYellows = goalsAndCards.filter(
    (e) => !e.isHomeTeam && e.type === 'CARTAO_AMARELO'
  ).length;

  const topRating = fixture.stats?.matchRatings?.[0];
  const motmClub = topRating
    ? topRating.clubId === homeClub.id
      ? homeClub
      : awayClub
    : userWon
    ? isUserHome
      ? homeClub
      : awayClub
    : homeClub;

  const stadiumCapacity = homeClub.stadium?.capacity || 35000;
  const attendance = fixture.attendance || 0;
  const occPct =
    attendance > 0 ? Math.min(100, Math.round((attendance / Math.max(1, stadiumCapacity)) * 100)) : 0;

  const verdictLabel = userWon ? 'VITÓRIA' : isDraw ? 'EMPATE' : 'DERROTA';
  const verdictColor = userWon
    ? 'text-[#7ee259]'
    : isDraw
    ? 'text-amber-300'
    : 'text-rose-400';

  const getEventBadgeSymbol = (type: string) => {
    if (type === 'GOL' || type === 'PENALTI_GOL') return '⚽';
    if (type === 'CARTAO_AMARELO') return '🟨';
    if (type === 'CARTAO_VERMELHO') return '🟥';
    if (type === 'LESAO') return '🩹';
    return '•';
  };

  const statRows = [
    {
      label: 'Posse de bola',
      homeDisplay: `${homePoss}%`,
      awayDisplay: `${awayPoss}%`,
      homeWins: homePoss > awayPoss,
      awayWins: awayPoss > homePoss,
    },
    {
      label: 'Finalizações',
      homeDisplay: String(homeShots),
      awayDisplay: String(awayShots),
      homeWins: homeShots > awayShots,
      awayWins: awayShots > homeShots,
    },
    {
      label: 'Gols esperados (xG)',
      homeDisplay: homeXg.toFixed(2),
      awayDisplay: awayXg.toFixed(2),
      homeWins: homeXg > awayXg,
      awayWins: awayXg > homeXg,
    },
    {
      label: 'C. Amarelos',
      homeDisplay: String(homeYellows),
      awayDisplay: String(awayYellows),
      homeWins: false,
      awayWins: false,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 flex items-start justify-center p-2.5 sm:p-4 overflow-y-auto"
      onClick={() => {
        soundEngine.playClick();
        onClose();
      }}
    >
      <div
        className="relative bg-slate-900 border border-slate-800 rounded-xl w-full max-w-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Dual Club-Color Ambient Broadcast Backdrop */}
        <div
          className="relative overflow-hidden border-b border-white/[0.07]"
          style={{
            background: `radial-gradient(circle at 14% 38%, ${homeClub.colors.primary}38 0%, transparent 56%), radial-gradient(circle at 86% 38%, ${awayClub.colors.primary}38 0%, transparent 56%), #0b0e14`,
          }}
        >
          {/* Top Competition Bar */}
          <div className="px-5 py-3.5 border-b border-white/[0.06] flex items-center justify-between gap-3 bg-black/25">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center shrink-0">
                <CompetitionCrest meta={compMeta} size="sm" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-black text-white truncate">{compMeta.name}</div>
                <div className="text-[11px] text-slate-400 truncate tabular-nums">
                  {fixture.cupPhase || `Rodada ${fixture.round}`}
                  <span className="mx-1.5 text-slate-600">·</span>
                  {fixture.date ? formatCalendarDate(fixture.date) : 'Fim de Jogo'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer shrink-0"
              title="Fechar resumo (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Broadcast Scoreboard */}
          <div className="px-5 sm:px-8 py-6 sm:py-7">
            <div className="text-center mb-4">
              <span
                className={`text-sm sm:text-base font-black uppercase tracking-[0.18em] ${verdictColor}`}
              >
                {verdictLabel}
              </span>
            </div>

            <div className="grid grid-cols-11 items-center gap-2 sm:gap-4">
              {/* Home Club */}
              <div className="col-span-4 flex flex-col items-center text-center gap-2">
                <ClubCrest club={homeClub} size="xl" rounded="2xl" />
                <div
                  className={`font-bold text-sm sm:text-base leading-tight truncate max-w-full ${
                    isUserHome ? 'text-[#7ee259]' : 'text-white'
                  }`}
                >
                  {homeClub.shortName || homeClub.name}
                </div>
              </div>

              {/* Center Score */}
              <div className="col-span-3 flex flex-col items-center justify-center">
                <div className="flex items-center gap-2 sm:gap-3 font-mono font-black text-4xl sm:text-5xl text-white tabular-nums tracking-tight">
                  <span>{homeScore}</span>
                  <span className="text-white/25 text-2xl sm:text-3xl font-normal">–</span>
                  <span>{awayScore}</span>
                </div>
                {fixture.aggregateHomeScore !== undefined &&
                  fixture.aggregateAwayScore !== undefined && (
                    <span className="text-[11px] text-slate-300 font-medium mt-1.5 tabular-nums">
                      Agregado: {fixture.aggregateHomeScore} x {fixture.aggregateAwayScore}
                    </span>
                  )}
                {fixture.penaltiesHome !== undefined &&
                  fixture.penaltiesAway !== undefined && (
                    <span className="text-[11px] text-[#7ee259] font-bold mt-0.5 tabular-nums">
                      Pênaltis: {fixture.penaltiesHome} x {fixture.penaltiesAway}
                    </span>
                  )}
              </div>

              {/* Away Club */}
              <div className="col-span-4 flex flex-col items-center text-center gap-2">
                <ClubCrest club={awayClub} size="xl" rounded="2xl" />
                <div
                  className={`font-bold text-sm sm:text-base leading-tight truncate max-w-full ${
                    isUserAway ? 'text-[#7ee259]' : 'text-white'
                  }`}
                >
                  {awayClub.shortName || awayClub.name}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-4 sm:p-5 space-y-4 max-h-[60dvh] overflow-y-auto">
          {/* Compact Match Info Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs tabular-nums">
            <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 min-w-0">
              <MapPin className="w-4 h-4 text-[#7ee259] shrink-0" />
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Estádio
                </span>
                <span className="font-bold text-white truncate block">
                  {homeClub.stadium?.name || `Arena ${homeClub.shortName}`}
                </span>
              </div>
            </div>

            <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 min-w-0">
              <Users className="w-4 h-4 text-[#7ee259] shrink-0" />
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Público
                </span>
                <span className="font-bold text-white truncate block">
                  {attendance.toLocaleString('pt-BR')}
                  {occPct > 0 ? ` (${occPct}%)` : ''}
                </span>
              </div>
            </div>

            <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 min-w-0">
              <DollarSign className="w-4 h-4 text-[#7ee259] shrink-0" />
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Bilheteria
                </span>
                <span className="font-bold text-[#7ee259] font-mono truncate block">
                  R$ {(fixture.ticketRevenue || 0).toLocaleString('pt-BR')}
                </span>
              </div>
            </div>
          </div>

          {/* Lances Timeline (Broadcast Split View) */}
          <div className="bg-white/[0.025] border border-white/[0.06] rounded-xl px-4 py-3.5">
            <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400 mb-3">
              Lances
            </div>

            {goalsAndCards.length === 0 ? (
              <p className="text-xs text-slate-400 py-2 text-center">
                Partida equilibrada e disputada no meio-campo, sem gols ou cartões graves.
              </p>
            ) : (
              <div className="space-y-2 text-xs">
                {goalsAndCards.map((ev) => {
                  const isUserEvent =
                    (ev.isHomeTeam && isUserHome) || (!ev.isHomeTeam && isUserAway);
                  const isGoal = ev.type === 'GOL' || ev.type === 'PENALTI_GOL';
                  const chipStyle = isGoal
                    ? isUserEvent
                      ? 'bg-[#7ee259] text-[#090b0f]'
                      : 'bg-rose-500/85 text-white'
                    : ev.type === 'CARTAO_VERMELHO'
                    ? 'bg-rose-600 text-white'
                    : ev.type === 'CARTAO_AMARELO'
                    ? 'bg-amber-400/90 text-[#090b0f]'
                    : 'bg-white/10 text-slate-200';

                  return (
                    <div
                      key={ev.id}
                      className="grid grid-cols-11 items-center gap-2 tabular-nums"
                    >
                      {/* Home side event */}
                      <div className="col-span-5 text-right min-w-0">
                        {ev.isHomeTeam && (
                          <div className="inline-flex items-center justify-end gap-1.5 max-w-full">
                            <span className="text-slate-100 font-semibold truncate">
                              {ev.description}
                            </span>
                            <span className="shrink-0" aria-hidden="true">
                              {getEventBadgeSymbol(ev.type)}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Center minute chip */}
                      <div className="col-span-1 flex justify-center">
                        <span
                          className={`px-2 py-0.5 rounded-md font-mono font-black text-[11px] min-w-[2.4rem] text-center ${chipStyle}`}
                        >
                          {ev.minute}&apos;
                        </span>
                      </div>

                      {/* Away side event */}
                      <div className="col-span-5 text-left min-w-0">
                        {!ev.isHomeTeam && (
                          <div className="inline-flex items-center justify-start gap-1.5 max-w-full">
                            <span className="shrink-0" aria-hidden="true">
                              {getEventBadgeSymbol(ev.type)}
                            </span>
                            <span className="text-slate-100 font-semibold truncate">
                              {ev.description}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Estatísticas — Clean Hairline Rows */}
          <div className="bg-white/[0.025] border border-white/[0.06] rounded-xl px-4 py-3.5">
            <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400 mb-2">
              Estatísticas
            </div>
            <div className="divide-y divide-white/[0.05] text-xs sm:text-sm tabular-nums">
              {statRows.map((row) => (
                <div
                  key={row.label}
                  className="py-2.5 grid grid-cols-3 items-center"
                >
                  <span
                    className={`font-mono ${
                      row.homeWins ? 'font-black text-white' : 'font-medium text-slate-400'
                    }`}
                  >
                    {row.homeDisplay}
                  </span>
                  <span className="text-center text-xs text-slate-400 font-medium">
                    {row.label}
                  </span>
                  <span
                    className={`text-right font-mono ${
                      row.awayWins ? 'font-black text-white' : 'font-medium text-slate-400'
                    }`}
                  >
                    {row.awayDisplay}
                  </span>
                </div>
              ))}
            </div>

            {fixture.stats?.homeAttackZones && fixture.stats?.awayAttackZones && (
              <div className="mt-3 pt-3 border-t border-white/[0.06] space-y-2 text-[11px] tabular-nums">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Ataque por Setores (Esq · Cen · Dir)
                </div>
                {[
                  { label: homeClub.shortName, z: fixture.stats.homeAttackZones },
                  { label: awayClub.shortName, z: fixture.stats.awayAttackZones },
                ].map((row) => (
                  <div key={row.label} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-200">{row.label}</span>
                      <span className="font-mono text-slate-400">
                        {row.z.left}% · {row.z.center}% · {row.z.right}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-white/[0.06] rounded-full overflow-hidden flex">
                      <div className="bg-sky-400/80 h-full" style={{ width: `${row.z.left}%` }} />
                      <div className="bg-[#7ee259] h-full" style={{ width: `${row.z.center}%` }} />
                      <div className="bg-amber-400/80 h-full flex-1" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Visual Shot Map & Interactive Timeline */}
          <PostMatchShotMapTimeline
            fixture={fixture}
            homeClub={homeClub}
            awayClub={awayClub}
          />

          {/* Melhor em Campo Spotlight Card */}
          <div className="bg-white/[0.03] border border-amber-400/25 rounded-xl px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-amber-400/10 border border-amber-400/25 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5 text-amber-400" />
              </div>
              <div className="min-w-0">
                <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-amber-400">
                  Melhor em Campo
                </span>
                <span className="font-black text-white text-sm sm:text-base truncate block">
                  {topRating?.playerName || manOfTheMatchLabel}
                </span>
                {topRating && (topRating.goals > 0 || topRating.assists > 0) && (
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {topRating.goals > 0 ? `${topRating.goals} gol(s)` : ''}
                    {topRating.goals > 0 && topRating.assists > 0 ? ' · ' : ''}
                    {topRating.assists > 0 ? `${topRating.assists} assistência(s)` : ''}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <ClubCrest club={motmClub} size="sm" rounded="lg" />
              {topRating && (
                <span className="font-mono font-black text-2xl text-amber-400 tabular-nums">
                  {topRating.rating.toFixed(1)}
                </span>
              )}
            </div>
          </div>

          {/* Secondary Top Ratings */}
          {fixture.stats?.matchRatings && fixture.stats.matchRatings.length > 1 && (
            <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl px-4 py-3">
              <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500 mb-2">
                Destaques da Partida (Notas 0–10)
              </div>
              <div className="divide-y divide-white/[0.05] text-xs tabular-nums">
                {fixture.stats.matchRatings.slice(1, 5).map((r) => (
                  <div
                    key={r.playerId}
                    className="py-1.5 flex items-center justify-between gap-2"
                  >
                    <span className="text-slate-200 truncate">
                      {r.playerName}{' '}
                      <span className="text-slate-500">
                        · {r.clubId === homeClub.id ? homeClub.shortName : awayClub.shortName}
                        {r.goals > 0 ? ` · ${r.goals}G` : ''}
                        {r.assists > 0 ? ` · ${r.assists}A` : ''}
                      </span>
                    </span>
                    <span
                      className={`font-mono font-bold shrink-0 ${
                        r.rating >= 7.5 ? 'text-[#7ee259]' : 'text-slate-300'
                      }`}
                    >
                      {r.rating.toFixed(1)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div className="px-5 py-3.5 bg-[#0a0d13] border-t border-white/[0.07] flex items-center justify-end">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="lime-cta-btn w-full sm:w-auto px-6 py-2.5 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Continuar Carreira</span>
          </button>
        </div>
      </div>
    </div>
  );
};
