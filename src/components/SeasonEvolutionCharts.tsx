import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from 'recharts';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Award,
  Flame,
  TrendingUp,
  Trophy,
  Wallet,
} from 'lucide-react';
import {
  Club,
  GameSave,
  SeasonHistoryRecord,
  Standing,
  TransferHistoryRecord,
} from '../types/game';
import { formatMoney } from '../utils/prizeEngine';

interface SeasonEvolutionChartsProps {
  gameState: GameSave;
  userClub: Club;
  allSeasons: SeasonHistoryRecord[];
  onInspectClub: (clubId: string) => void;
  onInspectPlayer: (clubId: string, playerId: string) => void;
}

const formatCompactMoney = (value: number): string => {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}R$${(abs / 1_000_000_000).toFixed(1)}B`;
  if (abs >= 1_000_000) return `${sign}R$${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}R$${(abs / 1_000).toFixed(0)}k`;
  return `${sign}R$${abs}`;
};

const getUserLeagueStandings = (gameState: GameSave, userClub: Club): { label: string; rows: Standing[] } => {
  if (userClub.division === 'SA' && userClub.southAmericanLeagueId) {
    const rows = gameState.standingsSouthAmerica?.[userClub.southAmericanLeagueId] || [];
    return { label: `Liga (${userClub.country || 'América do Sul'})`, rows };
  }
  if (userClub.division === 'EU' && userClub.europeanLeagueId) {
    const rows = gameState.standingsEurope?.[userClub.europeanLeagueId] || [];
    return { label: `Liga (${userClub.country || 'Europa'})`, rows };
  }
  if (userClub.division === 'WL' && userClub.worldLeagueId) {
    const rows = gameState.standingsWorldLeagues?.[userClub.worldLeagueId] || [];
    return { label: `Liga (${userClub.country || 'Mundial'})`, rows };
  }
  if (userClub.division === 'B') return { label: 'Série B', rows: gameState.standingsB || [] };
  if (userClub.division === 'C') return { label: 'Série C', rows: gameState.standingsC || [] };
  if (userClub.division === 'D') return { label: 'Série D', rows: gameState.standingsD || [] };
  return { label: 'Série A', rows: gameState.standingsA || [] };
};

export const SeasonEvolutionCharts: React.FC<SeasonEvolutionChartsProps> = ({
  gameState,
  userClub,
  allSeasons,
  onInspectClub,
  onInspectPlayer,
}) => {
  const clubMap = useMemo(() => {
    const m = new Map<string, Club>();
    gameState.clubs.forEach((c) => m.set(c.id, c));
    return m;
  }, [gameState.clubs]);

  const squadStats = useMemo(() => {
    const totalValue = userClub.squad.reduce((acc, p) => acc + (p.marketValue || 0), 0);
    const avgOvr =
      userClub.squad.length > 0
        ? Math.round(userClub.squad.reduce((acc, p) => acc + (p.overall || 0), 0) / userClub.squad.length)
        : 0;
    return { totalValue, avgOvr, count: userClub.squad.length };
  }, [userClub.squad]);

  // Extract season-by-season national league performance for the user's club
  const seasonProgressionData = useMemo(() => {
    const sorted = [...allSeasons].sort((a, b) => a.year - b.year);
    const rows: Array<{
      season: string;
      year: number;
      compName: string;
      rank: number;
      points: number;
      efficiency: number;
      goalsFor: number;
      goalsAgainst: number;
      goalDiff: number;
      played: number;
    }> = [];

    for (const season of sorted) {
      const targetComp = season.competitions.find(
        (c) =>
          c.tier === 'NACIONAL' &&
          (c.finalStandings || []).some((r) => r.clubId === userClub.id)
      );
      if (!targetComp?.finalStandings) continue;
      const standing = targetComp.finalStandings.find((r) => r.clubId === userClub.id);
      if (!standing) continue;
      const maxPts = Math.max(1, standing.played * 3);
      rows.push({
        season: season.seasonLabel || String(season.year),
        year: season.year,
        compName: targetComp.shortName || targetComp.competitionName,
        rank: standing.rank,
        points: standing.points,
        efficiency: standing.played > 0 ? Math.round((standing.points / maxPts) * 100) : 0,
        goalsFor: standing.goalsFor,
        goalsAgainst: standing.goalsAgainst,
        goalDiff: standing.goalDifference,
        played: standing.played,
      });
    }
    return rows;
  }, [allSeasons, userClub.id]);

  // Current league standings comparison (top 5 + user club)
  const currentLeagueComparison = useMemo(() => {
    const { label, rows } = getUserLeagueStandings(gameState, userClub);
    const sorted = [...rows].sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.won !== a.won) return b.won - a.won;
      if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
      return b.goalsFor - a.goalsFor;
    });

    const userIdx = sorted.findIndex((r) => r.teamId === userClub.id);
    const picked: Standing[] = sorted.slice(0, 5);
    if (userIdx >= 5 && sorted[userIdx]) {
      picked.push(sorted[userIdx]);
    }

    const chartRows = picked.map((r) => {
      const club = clubMap.get(r.teamId);
      const isUser = r.teamId === userClub.id;
      const pos = sorted.findIndex((x) => x.teamId === r.teamId) + 1;
      return {
        clubId: r.teamId,
        name: club?.shortName || club?.name || r.teamId.slice(0, 8),
        fullName: club?.name || r.teamId,
        rank: pos,
        points: r.points,
        goalsFor: r.goalsFor,
        goalsAgainst: r.goalsAgainst,
        goalDiff: r.goalDifference,
        played: r.played,
        isUser,
      };
    });

    return { label, userRank: userIdx >= 0 ? userIdx + 1 : 0, totalTeams: sorted.length, chartRows };
  }, [gameState, userClub, clubMap]);

  const [perfViewMode, setPerfViewMode] = useState<'SEASON' | 'LEAGUE'>(
    seasonProgressionData.length >= 2 ? 'SEASON' : 'LEAGUE'
  );
  const showSeasonView = perfViewMode === 'SEASON' && seasonProgressionData.length > 0;

  // Transfer history breakdown & top records for userClub
  const transferAnalytics = useMemo(() => {
    const history: TransferHistoryRecord[] = gameState.transferHistory || [];
    const sales = history
      .filter((t) => t.fromClubId === userClub.id && t.fee > 0)
      .sort((a, b) => b.fee - a.fee);
    const buys = history
      .filter((t) => t.toClubId === userClub.id && t.fee > 0)
      .sort((a, b) => b.fee - a.fee);

    const totalSold = sales.reduce((acc, t) => acc + t.fee, 0);
    const totalBought = buys.reduce((acc, t) => acc + t.fee, 0);

    const currentSeasonYear = Number((gameState.currentDate || '').slice(0, 4)) || 2026;
    const byYear = new Map<number, { season: string; compras: number; vendas: number; saldo: number }>();
    for (const deal of history) {
      if (deal.fee <= 0) continue;
      if (deal.fromClubId !== userClub.id && deal.toClubId !== userClub.id) continue;
      const yr = deal.seasonYear || currentSeasonYear;
      const entry = byYear.get(yr) || { season: String(yr), compras: 0, vendas: 0, saldo: 0 };
      if (deal.fromClubId === userClub.id) entry.vendas += deal.fee;
      if (deal.toClubId === userClub.id) entry.compras += deal.fee;
      entry.saldo = entry.vendas - entry.compras;
      byYear.set(yr, entry);
    }

    const chartData = Array.from(byYear.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([, v]) => v);

    return {
      topSales: sales.slice(0, 5),
      topBuys: buys.slice(0, 5),
      totalSold,
      totalBought,
      netBalance: totalSold - totalBought,
      chartData,
    };
  }, [gameState.transferHistory, gameState.currentDate, userClub.id]);

  // Fallback financial monthly chart if there are no paid transfers yet
  const monthlyFinanceChart = useMemo(() => {
    const entries = userClub.finances.monthlyHistory || [];
    return entries.slice(-8).map((m) => ({
      season: m.monthLabel || `M${m.month}`,
      receitas: m.income || 0,
      despesas: m.expenses || 0,
      saldo: (m.income || 0) - (m.expenses || 0),
    }));
  }, [userClub.finances.monthlyHistory]);

  const recordsBook = gameState.recordsBook;
  const userTrophiesCount = useMemo(
    () => (gameState.trophyHistory || []).filter((t) => t.userWon || t.championTeamName === userClub.name).length,
    [gameState.trophyHistory, userClub.name]
  );

  const goalsChartData = useMemo(
    () =>
      showSeasonView
        ? seasonProgressionData.map((r) => ({
            label: r.season,
            goalsFor: r.goalsFor,
            goalsAgainst: r.goalsAgainst,
          }))
        : currentLeagueComparison.chartRows.map((r) => ({
            label: r.name,
            goalsFor: r.goalsFor,
            goalsAgainst: r.goalsAgainst,
          })),
    [showSeasonView, seasonProgressionData, currentLeagueComparison.chartRows]
  );

  return (
    <div className="space-y-4">
      {/* KPI Overview Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#090f1d] border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <TrendingUp className="w-3.5 h-3.5 text-sky-400" />
            <span>Valor do Elenco</span>
          </div>
          <div className="text-lg sm:text-xl font-black text-white mt-1.5 tabular-nums">
            {formatCompactMoney(squadStats.totalValue)}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
            {squadStats.count} atletas · OVR médio {squadStats.avgOvr}
          </div>
        </div>

        <div className="bg-[#090f1d] border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <Wallet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Saldo em Caixa</span>
          </div>
          <div
            className={`text-lg sm:text-xl font-black mt-1.5 tabular-nums ${
              userClub.finances.balance >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {formatCompactMoney(userClub.finances.balance)}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
            Rec: {formatCompactMoney(userClub.finances.totalIncomeSeason)} · Desp:{' '}
            {formatCompactMoney(userClub.finances.totalExpensesSeason)}
          </div>
        </div>

        <div className="bg-[#090f1d] border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>Balanço de Mercado</span>
          </div>
          <div
            className={`text-lg sm:text-xl font-black mt-1.5 tabular-nums ${
              transferAnalytics.netBalance >= 0 ? 'text-amber-300' : 'text-rose-400'
            }`}
          >
            {transferAnalytics.netBalance >= 0 ? '+' : ''}
            {formatCompactMoney(transferAnalytics.netBalance)}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
            {userTrophiesCount} título(s) no save · {transferAnalytics.topSales.length + transferAnalytics.topBuys.length} negócios
          </div>
        </div>

        <div className="bg-[#090f1d] border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <Flame className="w-3.5 h-3.5 text-orange-400" />
            <span>Momento Atual</span>
          </div>
          <div className="text-lg sm:text-xl font-black text-white mt-1.5 tabular-nums">
            {recordsBook?.currentUnbeatenStreak ?? 0} jogos invicto
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
            {recordsBook?.currentWinStreak ?? 0} vit. seguidas · {recordsBook?.currentCleanSheetStreak ?? 0} sem sofrer
          </div>
        </div>
      </div>

      {/* Charts Row 1: Points/Efficiency & Goals For/Against */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[#090f1d] border border-slate-800 rounded-2xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-sm font-black text-white">
                {showSeasonView
                  ? 'Evolução de Pontos & Aproveitamento'
                  : `Comparativo na ${currentLeagueComparison.label}`}
              </h3>
              <p className="text-[11px] text-slate-400">
                {showSeasonView
                  ? 'Campanha do clube nas competições nacionais por temporada'
                  : currentLeagueComparison.userRank > 0
                  ? `${userClub.shortName} está em ${currentLeagueComparison.userRank}º de ${currentLeagueComparison.totalTeams} clubes`
                  : 'Dispute rodadas da liga para acompanhar a curva de pontos'}
              </p>
            </div>
            <div className="flex items-center gap-1 bg-[#070c16] border border-slate-800 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => setPerfViewMode('SEASON')}
                disabled={seasonProgressionData.length === 0}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer disabled:opacity-40 ${
                  perfViewMode === 'SEASON'
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Por Temporada
              </button>
              <button
                type="button"
                onClick={() => setPerfViewMode('LEAGUE')}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                  perfViewMode === 'LEAGUE'
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Liga Atual
              </button>
            </div>
          </div>

          <div className="h-64 w-full">
            {showSeasonView ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={seasonProgressionData} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="season" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#070c16',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line
                    type="monotone"
                    dataKey="points"
                    name="Pontos"
                    stroke="#38bdf8"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#38bdf8' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="efficiency"
                    name="Aproveitamento (%)"
                    stroke="#34d399"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                    dot={{ r: 3, fill: '#34d399' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : currentLeagueComparison.chartRows.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={currentLeagueComparison.chartRows}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#070c16',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="points" name="Pontos" radius={[6, 6, 0, 0]}>
                    {currentLeagueComparison.chartRows.map((entry) => (
                      <Cell
                        key={entry.clubId}
                        fill={entry.isUser ? '#38bdf8' : '#334155'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                Sem dados de classificação disponíveis ainda.
              </div>
            )}
          </div>
        </div>

        {/* Chart 2: Goals For vs Goals Against */}
        <div className="bg-[#090f1d] border border-slate-800 rounded-2xl p-4">
          <div className="mb-3">
            <h3 className="text-sm font-black text-white">Gols Marcados vs Sofridos</h3>
            <p className="text-[11px] text-slate-400">
              {showSeasonView
                ? 'Equilíbrio ofensivo e defensivo do clube ao longo das temporadas'
                : `Comparativo ofensivo e defensivo frente ao topo da ${currentLeagueComparison.label}`}
            </p>
          </div>
          <div className="h-64 w-full">
            {goalsChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={goalsChartData}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#070c16',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="goalsFor" name="Gols Pró" fill="#34d399" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="goalsAgainst" name="Gols Contra" fill="#f43f5e" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                Dispute partidas para gerar gráficos de gols.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Chart 3: Financial / Transfer Spend */}
      <div className="bg-[#090f1d] border border-slate-800 rounded-2xl p-4">
        <div className="mb-3">
          <h3 className="text-sm font-black text-white">
            {transferAnalytics.chartData.length > 0
              ? 'Fluxo de Mercado por Temporada (Compras vs Vendas)'
              : 'Evolução Mensal de Finanças (Receitas vs Despesas)'}
          </h3>
          <p className="text-[11px] text-slate-400">
            {transferAnalytics.chartData.length > 0
              ? `Total vendido: ${formatMoney(transferAnalytics.totalSold)} · Total investido: ${formatMoney(transferAnalytics.totalBought)}`
              : 'Acompanhe o ritmo de entradas e saídas financeiras do clube mês a mês'}
          </p>
        </div>

        <div className="h-60 w-full">
          {transferAnalytics.chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={transferAnalytics.chartData} margin={{ top: 8, right: 16, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="season" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis tickFormatter={formatCompactMoney} tick={{ fill: '#94a3b8', fontSize: 10 }} width={64} />
                <Tooltip
                  formatter={(val: unknown) => formatMoney(Number(val || 0))}
                  contentStyle={{
                    backgroundColor: '#070c16',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="vendas" name="Vendas" fill="#34d399" radius={[5, 5, 0, 0]} />
                <Bar dataKey="compras" name="Compras" fill="#f59e0b" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : monthlyFinanceChart.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyFinanceChart} margin={{ top: 8, right: 16, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="season" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis tickFormatter={formatCompactMoney} tick={{ fill: '#94a3b8', fontSize: 10 }} width={64} />
                <Tooltip
                  formatter={(val: unknown) => formatMoney(Number(val || 0))}
                  contentStyle={{
                    backgroundColor: '#070c16',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="receitas" name="Receitas" fill="#38bdf8" radius={[5, 5, 0, 0]} />
                <Bar dataKey="despesas" name="Despesas" fill="#f43f5e" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-slate-400">
              Realize transferências ou avance meses para visualizar o histórico financeiro.
            </div>
          )}
        </div>
      </div>

      {/* Biggest Sales & Signings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[#090f1d] border border-slate-800 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ArrowUpRight className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-black uppercase tracking-wider text-white">
                Maiores Vendas da História
              </h3>
            </div>
            <span className="text-[10px] font-mono text-emerald-400 tabular-nums">
              {formatCompactMoney(transferAnalytics.totalSold)}
            </span>
          </div>
          <div className="divide-y divide-slate-800/70">
            {transferAnalytics.topSales.length > 0 ? (
              transferAnalytics.topSales.map((deal, idx) => (
                <div
                  key={deal.id}
                  onClick={() => onInspectClub(deal.toClubId)}
                  className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-800/35 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xs font-mono font-bold text-slate-500 w-5">{idx + 1}º</span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {deal.playerName}{' '}
                        <span className="text-[10px] text-slate-400 font-normal">
                          ({deal.playerRole} · OVR {deal.playerOverall})
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        Para {deal.toClubName} · {deal.seasonYear}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-black text-emerald-400 shrink-0 tabular-nums">
                    {formatMoney(deal.fee)}
                  </span>
                </div>
              ))
            ) : (
              <div className="px-4 py-6 text-center text-xs text-slate-400">
                Nenhuma venda registrada ainda neste save.
              </div>
            )}
          </div>
        </div>

        <div className="bg-[#090f1d] border border-slate-800 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ArrowDownLeft className="w-4 h-4 text-amber-400" />
              <h3 className="text-xs font-black uppercase tracking-wider text-white">
                Maiores Contratações da História
              </h3>
            </div>
            <span className="text-[10px] font-mono text-amber-400 tabular-nums">
              {formatCompactMoney(transferAnalytics.totalBought)}
            </span>
          </div>
          <div className="divide-y divide-slate-800/70">
            {transferAnalytics.topBuys.length > 0 ? (
              transferAnalytics.topBuys.map((deal, idx) => (
                <div
                  key={deal.id}
                  onClick={() => onInspectPlayer(userClub.id, deal.playerId)}
                  className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-800/35 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xs font-mono font-bold text-slate-500 w-5">{idx + 1}º</span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {deal.playerName}{' '}
                        <span className="text-[10px] text-slate-400 font-normal">
                          ({deal.playerRole} · OVR {deal.playerOverall})
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        De {deal.fromClubName || 'Livre'} · {deal.seasonYear}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-black text-amber-400 shrink-0 tabular-nums">
                    {formatMoney(deal.fee)}
                  </span>
                </div>
              ))
            ) : (
              <div className="px-4 py-6 text-center text-xs text-slate-400">
                Nenhuma contratação paga registrada ainda neste save.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Club Records Book Highlights */}
      {recordsBook && recordsBook.records.length > 0 && (
        <div className="bg-[#090f1d] border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Award className="w-4 h-4 text-sky-400" />
            <h3 className="text-xs font-black uppercase tracking-wider text-white">
              Livro de Recordes — {userClub.shortName}
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {recordsBook.records.map((rec) => (
              <div
                key={rec.id}
                className={`rounded-xl p-3 border ${
                  rec.brokenByUser
                    ? 'bg-amber-950/15 border-amber-500/35'
                    : 'bg-[#070c16] border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">
                    {rec.title}
                  </span>
                  {rec.brokenByUser && (
                    <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 shrink-0">
                      Seu Recorde
                    </span>
                  )}
                </div>
                <div className="text-base font-black text-white mt-1 tabular-nums">
                  {rec.displayValue}
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {rec.holderName}
                  {rec.context ? ` · ${rec.context}` : ''}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
