import React, { useMemo, useState } from 'react';
import { Club } from '../types/game';
import {
  AggregatedPlayerStatRow,
  AllCompetitionsOverviewDataset,
  CompetitionFullStatsData,
} from '../utils/competitionStatsEngine';
import {
  buildCompetitionClubStats,
  buildCompetitionRecordsBook,
  ClubStatSortKey,
  computeGoldenBootRankings,
  computeTopScorerRaceAndForm,
  GoldenBootEntry,
  GoldenBootScope,
} from '../utils/competitionAnalyticsEngine';
import { soundEngine } from '../services/soundEngine';
import {
  Award,
  BarChart3,
  Crown,
  Flame,
  GitCompare,
  Layers,
  Search,
  Shield,
  TrendingUp,
  Trophy,
  X,
} from 'lucide-react';

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function goldenBootToAggRow(e: GoldenBootEntry): AggregatedPlayerStatRow {
  return {
    playerId: e.playerId,
    playerName: e.playerName,
    detailedRole: e.detailedRole,
    position: e.position,
    overall: e.overall,
    clubId: e.clubId,
    clubName: e.clubName,
    clubShortName: e.clubShortName,
    clubColors: e.clubColors,
    matchesPlayed: e.matchesPlayed,
    goals: e.rawGoals,
    assists: e.assists,
    goalContributions: e.rawGoals + e.assists,
    goalsPerMatch:
      e.matchesPlayed > 0 ? Number((e.rawGoals / e.matchesPlayed).toFixed(2)) : 0,
    yellowCards: 0,
    redCards: 0,
    disciplinePoints: 0,
    avgRating: e.avgRating,
    motmCount: e.motmCount,
    cleanSheets: 0,
    saves: 0,
    seasonsCount: e.seasonsCount,
    goldenBootsCount: 0,
    competitionsCount: e.breakdown.length,
    competitionNames: e.breakdown.map((b) => b.shortName),
    clubsRepresented: [e.clubShortName],
  };
}

// ============================================================================
// FEATURE 1: GOLDEN BOOT (CHUTEIRA DE OURO COM PESO POR LIGA/DIVISÃO)
// ============================================================================

interface GoldenBootPanelProps {
  dataset: AllCompetitionsOverviewDataset;
  userClubId: string;
  compareIds: string[];
  onToggleCompare: (row: AggregatedPlayerStatRow) => void;
  onInspectPlayer: (playerId: string) => void;
  onOpenXRay: (playerId: string) => void;
  onInspectClub?: (clubId: string) => void;
}

const GOLDEN_BOOT_SCOPES: Array<{ id: GoldenBootScope; label: string }> = [
  { id: 'WORLD', label: 'Mundial' },
  { id: 'EUROPE', label: 'Europeia (UEFA)' },
  { id: 'SOUTH_AMERICA', label: 'Sul-Americana' },
  { id: 'BRASIL', label: 'Brasil' },
];

export const GoldenBootPanel: React.FC<GoldenBootPanelProps> = ({
  dataset,
  userClubId,
  compareIds,
  onToggleCompare,
  onInspectPlayer,
  onOpenXRay,
  onInspectClub,
}) => {
  const [scope, setScope] = useState<GoldenBootScope>('WORLD');
  const [seasonScope, setSeasonScope] = useState<string>('LIVE');
  const [includeCups, setIncludeCups] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');

  const rankings = useMemo(
    () => computeGoldenBootRankings(dataset, scope, seasonScope, includeCups),
    [dataset, scope, seasonScope, includeCups]
  );

  const filteredRankings = useMemo(() => {
    const q = normalizeText(search.trim());
    if (!q) return rankings.slice(0, 60);
    return rankings
      .filter((e) =>
        normalizeText(`${e.playerName} ${e.clubName} ${e.clubShortName} ${e.primaryCompName}`).includes(q)
      )
      .slice(0, 60);
  }, [rankings, search]);

  const podium = rankings.slice(0, 3);

  return (
    <div className="space-y-5 tabular-nums">
      {/* Toolbar */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Chuteira de Ouro — Ranking Ponderado por Força da Liga</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Ligas de elite (Premier, La Liga, Serie A, Bundesliga, Ligue 1, Brasileirão A, Argentina) valem ×2.0 · 1ª linha ×1.6 · Intermediárias ×1.3 · Série C ×1.0 · Estaduais ×0.9 · Série D ×0.75.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
            {GOLDEN_BOOT_SCOPES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setScope(s.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  scope === s.id
                    ? 'bg-amber-400 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-slate-800/80 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar artilheiro, clube ou liga..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-9 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Limpar busca"
                className="absolute right-2.5 top-2 p-0.5 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-4">
            <select
              value={seasonScope}
              onChange={(e) => {
                soundEngine.playClick();
                setSeasonScope(e.target.value);
              }}
              aria-label="Temporada da Chuteira de Ouro"
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-semibold focus:outline-none focus:border-amber-400 cursor-pointer"
            >
              <option value="LIVE">Temporada Atual (Disputa Ao Vivo)</option>
              <option value="ALL_TIME">
                Todas as Temporadas (Acumulado · {dataset.availableSeasons.length} ed.)
              </option>
              {dataset.availableSeasons.map((s) => (
                <option key={s.key} value={s.label}>
                  Temporada {s.label} {s.isLive ? '(Em andamento)' : '(Encerrada)'}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setIncludeCups(false);
              }}
              className={`flex-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                !includeCups ? 'bg-sky-400 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Só Ligas (Oficial)
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setIncludeCups(true);
              }}
              className={`flex-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                includeCups ? 'bg-sky-400 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              + Copas
            </button>
          </div>
        </div>
      </div>

      {/* Top 3 Podium Cards */}
      {podium.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {podium.map((entry, idx) => {
            const medalLabel =
              idx === 0 ? '1º · Chuteira de Ouro' : idx === 1 ? '2º · Chuteira de Prata' : '3º · Chuteira de Bronze';
            const accent =
              idx === 0 ? 'text-amber-400' : idx === 1 ? 'text-slate-300' : 'text-orange-400';
            return (
              <div
                key={entry.playerId}
                className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <span className={`text-xs font-semibold block ${accent}`}>{medalLabel}</span>
                  <button
                    type="button"
                    onClick={() => onInspectPlayer(entry.playerId)}
                    className="text-sm font-bold text-white hover:text-amber-300 truncate block mt-0.5 cursor-pointer text-left"
                  >
                    {entry.playerName}
                  </button>
                  <div className="text-xs text-slate-400 mt-0.5 truncate">
                    <span>{entry.clubShortName}</span>
                    <span className="mx-1.5">·</span>
                    <span>
                      {entry.primaryCompFlag} {entry.primaryCompName}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                    {entry.rawGoals} gols · peso médio ×{entry.effectiveMultiplier.toFixed(2)}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <strong className={`text-2xl font-bold font-mono leading-none block ${accent}`}>
                    {entry.weightedPoints.toFixed(1)}
                  </strong>
                  <span className="text-[11px] text-slate-400">pontos</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Main Golden Boot Table */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden">
        {filteredRankings.length === 0 ? (
          <div className="p-10 text-center text-slate-400 text-xs">
            Nenhum gol registrado para os filtros selecionados da Chuteira de Ouro. Avance rodadas para iniciar a disputa.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900/90 text-slate-400 border-b border-slate-800 font-semibold">
                  <th className="py-3 px-3 text-center w-10">#</th>
                  <th className="py-3 px-3.5">Atleta</th>
                  <th className="py-3 px-3.5">Clube</th>
                  <th className="py-3 px-3.5">Liga Principal & Nível</th>
                  <th className="py-3 px-2.5 text-right">Jogos</th>
                  <th className="py-3 px-3 text-right text-slate-200">Gols</th>
                  <th className="py-3 px-2.5 text-right text-slate-400">Peso</th>
                  <th className="py-3 px-3.5 text-right font-bold text-amber-400">Pts Ouro</th>
                  <th className="py-3 px-3 text-right">Nota</th>
                  <th className="py-3 px-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredRankings.map((entry, idx) => {
                  const isUserClub = entry.clubId === userClubId;
                  const isSelectedForCompare = compareIds.includes(entry.playerId);
                  return (
                    <tr
                      key={entry.playerId}
                      className={
                        isUserClub
                          ? 'bg-sky-500/10 hover:bg-sky-500/15 transition-colors'
                          : 'hover:bg-slate-900/60 transition-colors'
                      }
                    >
                      <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-400">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 px-3.5">
                        <button
                          type="button"
                          onClick={() => onInspectPlayer(entry.playerId)}
                          className={`font-semibold hover:underline cursor-pointer text-left truncate block max-w-[180px] ${
                            isUserClub ? 'text-sky-300 font-bold' : 'text-white hover:text-amber-300'
                          }`}
                        >
                          {entry.playerName}
                        </button>
                        <span className="text-[11px] text-slate-500 font-mono">
                          {entry.detailedRole} · OVR {entry.overall}
                        </span>
                      </td>
                      <td className="py-2.5 px-3.5">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-5 h-5 rounded text-[9px] font-black flex items-center justify-center shrink-0"
                            style={{
                              backgroundColor: entry.clubColors.primary,
                              color: entry.clubColors.text,
                            }}
                          >
                            {entry.clubShortName.slice(0, 2).toUpperCase()}
                          </span>
                          {onInspectClub ? (
                            <button
                              type="button"
                              onClick={() => onInspectClub(entry.clubId)}
                              className="text-slate-200 hover:text-sky-300 hover:underline cursor-pointer truncate max-w-[110px]"
                            >
                              {entry.clubShortName}
                            </button>
                          ) : (
                            <span className="text-slate-300 truncate max-w-[110px]">
                              {entry.clubShortName}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-3.5">
                        <div className="text-slate-200 font-medium truncate max-w-[190px]">
                          <span aria-hidden="true" className="mr-1">{entry.primaryCompFlag}</span>
                          {entry.primaryCompName}
                          {entry.breakdown.length > 1 && (
                            <span className="text-slate-500 ml-1">
                              +{entry.breakdown.length - 1}
                            </span>
                          )}
                        </div>
                        <span
                          className={`text-[11px] ${
                            entry.primaryTierRank === 1
                              ? 'text-amber-400'
                              : entry.primaryTierRank === 2
                              ? 'text-sky-400'
                              : 'text-slate-500'
                          }`}
                        >
                          {entry.primaryTierLabel}
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-400">
                        {entry.matchesPlayed}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-white">
                        {entry.rawGoals}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-400">
                        ×{entry.effectiveMultiplier.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3.5 text-right font-mono font-bold text-amber-400 text-sm">
                        {entry.weightedPoints.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-emerald-400 font-semibold">
                        {entry.avgRating.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              onToggleCompare(goldenBootToAggRow(entry));
                            }}
                            title="Comparar frente a frente"
                            className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                              isSelectedForCompare
                                ? 'bg-sky-400 text-slate-950 border-sky-400'
                                : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-sky-400 hover:text-sky-300'
                            }`}
                          >
                            {isSelectedForCompare ? 'Comparando' : 'VS'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              onOpenXRay(entry.playerId);
                            }}
                            title="Raio-X de carreira por campeonato"
                            className="px-2 py-1 rounded-md text-[11px] font-semibold bg-slate-900 text-amber-300 border border-slate-700 hover:border-amber-400 transition-colors cursor-pointer"
                          >
                            Raio-X
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// FEATURE 2: COMPETITION CLUB STATS PANEL
// ============================================================================

interface CompetitionClubStatsPanelProps {
  compData: CompetitionFullStatsData;
  clubs: Club[];
  seasonScope: string; // 'ALL_TIME' | seasonKey
  userClubId: string;
  onInspectClub?: (clubId: string) => void;
}

const CLUB_SORT_OPTIONS: Array<{ id: ClubStatSortKey; label: string }> = [
  { id: 'points', label: 'Classificação' },
  { id: 'attack', label: 'Melhor Ataque' },
  { id: 'defense', label: 'Melhor Defesa' },
  { id: 'efficiency', label: 'Aproveitamento' },
  { id: 'home', label: 'Melhor Mandante' },
  { id: 'away', label: 'Melhor Visitante' },
  { id: 'unbeaten', label: 'Maior Invencibilidade' },
  { id: 'cleanSheets', label: 'Jogos s/ Sofrer Gol' },
];

export const CompetitionClubStatsPanel: React.FC<CompetitionClubStatsPanelProps> = ({
  compData,
  clubs,
  seasonScope,
  userClubId,
  onInspectClub,
}) => {
  const [sortKey, setSortKey] = useState<ClubStatSortKey>('points');

  const rows = useMemo(
    () => buildCompetitionClubStats(compData, clubs, seasonScope, sortKey),
    [compData, clubs, seasonScope, sortKey]
  );

  const bestAttack = useMemo(
    () => [...rows].sort((a, b) => b.goalsFor - a.goalsFor || b.goalsPerMatch - a.goalsPerMatch)[0],
    [rows]
  );
  const bestDefense = useMemo(
    () =>
      [...rows]
        .filter((r) => r.played > 0)
        .sort((a, b) => a.concededPerMatch - b.concededPerMatch || a.goalsAgainst - b.goalsAgainst)[0],
    [rows]
  );
  const bestHome = useMemo(
    () => [...rows].sort((a, b) => b.homePoints - a.homePoints || b.homeWins - a.homeWins)[0],
    [rows]
  );
  const bestUnbeaten = useMemo(
    () => [...rows].sort((a, b) => b.longestUnbeatenStreak - a.longestUnbeatenStreak)[0],
    [rows]
  );

  return (
    <div className="space-y-4 tabular-nums">
      {/* 4-Column Club Highlights */}
      {rows.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
            <span className="text-xs text-amber-400 font-semibold block">Melhor Ataque</span>
            <strong className="text-sm font-bold text-white block mt-0.5 truncate">
              {bestAttack?.clubName || '—'}
            </strong>
            <span className="text-xs font-mono text-slate-400">
              {bestAttack ? `${bestAttack.goalsFor} gols (${bestAttack.goalsPerMatch.toFixed(2)}/J)` : '—'}
            </span>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
            <span className="text-xs text-emerald-400 font-semibold block">Melhor Defesa</span>
            <strong className="text-sm font-bold text-white block mt-0.5 truncate">
              {bestDefense?.clubName || '—'}
            </strong>
            <span className="text-xs font-mono text-slate-400">
              {bestDefense
                ? `${bestDefense.goalsAgainst} GS (${bestDefense.concededPerMatch.toFixed(2)}/J)`
                : '—'}
            </span>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
            <span className="text-xs text-sky-400 font-semibold block">Melhor Mandante</span>
            <strong className="text-sm font-bold text-white block mt-0.5 truncate">
              {bestHome?.clubName || '—'}
            </strong>
            <span className="text-xs font-mono text-slate-400">
              {bestHome
                ? `${bestHome.homePoints} pts (${bestHome.homeWins}V ${bestHome.homeDraws}E ${bestHome.homeLosses}D)`
                : '—'}
            </span>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
            <span className="text-xs text-violet-400 font-semibold block">Maior Série Invicta</span>
            <strong className="text-sm font-bold text-white block mt-0.5 truncate">
              {bestUnbeaten?.clubName || '—'}
            </strong>
            <span className="text-xs font-mono text-slate-400">
              {bestUnbeaten ? `${bestUnbeaten.longestUnbeatenStreak} jogos sem derrota` : '—'}
            </span>
          </div>
        </div>
      )}

      {/* Sort Selector + Club Stats Table */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 bg-black/70 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-sky-400 shrink-0" />
              <span>Estatísticas de Clubes — {compData.item.name}</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Ataque, defesa, mandante, visitante, jogos sem sofrer gol e sequências invictas.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
            {CLUB_SORT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSortKey(opt.id);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  sortKey === opt.id
                    ? 'bg-sky-400 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="p-10 text-center text-slate-400 text-xs">
            Nenhuma partida disputada registrada para os clubes neste recorte.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900/90 text-slate-400 border-b border-slate-800 font-semibold">
                  <th className="py-3 px-3 text-center w-10">#</th>
                  <th className="py-3 px-3.5">Clube</th>
                  <th className="py-3 px-2.5 text-right">J</th>
                  <th className="py-3 px-2.5 text-right">V-E-D</th>
                  <th className="py-3 px-2.5 text-right text-white">Pts</th>
                  <th className="py-3 px-2.5 text-right text-sky-300">Aprov.</th>
                  <th className="py-3 px-2.5 text-right text-amber-400">GP (Méd.)</th>
                  <th className="py-3 px-2.5 text-right text-emerald-400">GS (Méd.)</th>
                  <th className="py-3 px-2.5 text-right">SG</th>
                  <th className="py-3 px-2.5 text-right">Casa</th>
                  <th className="py-3 px-2.5 text-right">Fora</th>
                  <th className="py-3 px-2.5 text-right">CS</th>
                  <th className="py-3 px-3 text-right">Invicto</th>
                  <th className="py-3 px-3.5 text-right">Forma</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {rows.map((r, idx) => {
                  const isUser = r.clubId === userClubId;
                  return (
                    <tr
                      key={r.clubId}
                      className={
                        isUser
                          ? 'bg-sky-500/10 hover:bg-sky-500/15 transition-colors'
                          : 'hover:bg-slate-900/60 transition-colors'
                      }
                    >
                      <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-400">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 px-3.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-5 h-5 rounded text-[9px] font-black flex items-center justify-center shrink-0"
                            style={{
                              backgroundColor: r.clubColors.primary,
                              color: r.clubColors.text,
                            }}
                          >
                            {r.clubShortName.slice(0, 2).toUpperCase()}
                          </span>
                          {onInspectClub ? (
                            <button
                              type="button"
                              onClick={() => onInspectClub(r.clubId)}
                              className={`truncate hover:underline cursor-pointer text-left max-w-[160px] ${
                                isUser ? 'text-sky-300 font-bold' : 'text-white font-semibold'
                              }`}
                            >
                              {r.clubName}
                            </button>
                          ) : (
                            <span className="text-white font-semibold truncate max-w-[160px]">
                              {r.clubName}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-300">
                        {r.played}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-400 whitespace-nowrap">
                        {r.wins}-{r.draws}-{r.losses}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono font-bold text-white">
                        {r.points}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-sky-300 font-semibold">
                        {r.efficiencyPct.toFixed(0)}%
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono whitespace-nowrap">
                        <span className="text-amber-400 font-bold">{r.goalsFor}</span>
                        <span className="text-slate-500 ml-1">({r.goalsPerMatch.toFixed(2)})</span>
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono whitespace-nowrap">
                        <span className="text-emerald-400 font-bold">{r.goalsAgainst}</span>
                        <span className="text-slate-500 ml-1">({r.concededPerMatch.toFixed(2)})</span>
                      </td>
                      <td
                        className={`py-2.5 px-2.5 text-right font-mono font-semibold ${
                          r.goalDiff > 0
                            ? 'text-emerald-400'
                            : r.goalDiff < 0
                            ? 'text-rose-400'
                            : 'text-slate-400'
                        }`}
                      >
                        {r.goalDiff > 0 ? `+${r.goalDiff}` : r.goalDiff}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-300">
                        {r.homePoints}p
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-300">
                        {r.awayPoints}p
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-emerald-300">
                        {r.cleanSheets}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-violet-300 font-semibold">
                        {r.longestUnbeatenStreak}J
                      </td>
                      <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                        {r.recentForm.length > 0 ? (
                          <div className="inline-flex items-center gap-1 font-mono text-[10px] font-bold">
                            {r.recentForm.map((res, i) => (
                              <span
                                key={i}
                                className={
                                  res === 'W'
                                    ? 'text-emerald-400'
                                    : res === 'D'
                                    ? 'text-amber-400'
                                    : 'text-rose-400'
                                }
                              >
                                {res === 'W' ? 'V' : res === 'D' ? 'E' : 'D'}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// FEATURE 3: COMPETITION BOOK OF RECORDS PANEL
// ============================================================================

interface CompetitionRecordsPanelProps {
  compData: CompetitionFullStatsData;
  clubs: Club[];
  userClubId: string;
  onInspectPlayer?: (playerId: string) => void;
  onInspectClub?: (clubId: string) => void;
}

export const CompetitionRecordsPanel: React.FC<CompetitionRecordsPanelProps> = ({
  compData,
  clubs,
  userClubId,
  onInspectPlayer,
  onInspectClub,
}) => {
  const book = useMemo(
    () => buildCompetitionRecordsBook(compData, clubs, userClubId),
    [compData, clubs, userClubId]
  );

  return (
    <div className="space-y-5 tabular-nums">
      {/* Records Cards Grid */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 bg-black/70 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Livro de Recordes — {compData.item.name}</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Marcas históricas registradas em {book.editionsTracked}{' '}
              {book.editionsTracked === 1 ? 'temporada' : 'temporadas'} ·{' '}
              {book.totalHistoricalMatches.toLocaleString('pt-BR')} jogos ·{' '}
              {book.totalHistoricalGoals.toLocaleString('pt-BR')} gols.
            </p>
          </div>
        </div>

        {book.records.length === 0 ? (
          <div className="p-10 text-center text-slate-400 text-xs">
            Os recordes deste campeonato serão registrados automaticamente conforme as partidas forem disputadas.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px bg-slate-800/60">
            {book.records.map((rec) => (
              <div
                key={rec.id}
                className="bg-slate-950 p-4 flex items-center justify-between gap-4 hover:bg-slate-900/50 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span
                      className={
                        rec.category === 'INDIVIDUAL'
                          ? 'text-amber-400 font-semibold'
                          : rec.category === 'PARTIDA'
                          ? 'text-rose-400 font-semibold'
                          : 'text-sky-400 font-semibold'
                      }
                    >
                      {rec.title}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{rec.seasonLabel}</span>
                  </div>

                  {rec.playerId && onInspectPlayer ? (
                    <button
                      type="button"
                      onClick={() => onInspectPlayer(rec.playerId!)}
                      className="text-sm font-bold text-white hover:text-amber-300 truncate block mt-0.5 cursor-pointer text-left"
                    >
                      {rec.holderName}
                    </button>
                  ) : rec.clubId && onInspectClub ? (
                    <button
                      type="button"
                      onClick={() => onInspectClub(rec.clubId!)}
                      className="text-sm font-bold text-white hover:text-sky-300 truncate block mt-0.5 cursor-pointer text-left"
                    >
                      {rec.holderName}
                    </button>
                  ) : (
                    <strong className="text-sm font-bold text-white truncate block mt-0.5">
                      {rec.holderName}
                    </strong>
                  )}
                  <span className="text-xs text-slate-400 block truncate mt-0.5">
                    {rec.holderSubLabel}
                  </span>
                </div>

                <div className="text-right shrink-0">
                  <strong className="text-xl font-bold font-mono text-white leading-none block">
                    {rec.valueLabel}
                  </strong>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Gallery of Champions (Title Holders in this Save) */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 bg-black/70 border-b border-slate-800">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Maiores Campeões no Save ({book.titleHolders.length})</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Ranking de títulos e vice-campeonatos conquistados neste torneio ao longo das temporadas.
          </p>
        </div>

        {book.titleHolders.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs">
            Nenhum título decidido neste torneio ainda. Assim que uma edição for concluída, os campeões aparecerão aqui.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900/90 text-slate-400 border-b border-slate-800 font-semibold">
                  <th className="py-2.5 px-3 text-center w-10">#</th>
                  <th className="py-2.5 px-4">Clube</th>
                  <th className="py-2.5 px-3 text-right text-amber-400">Títulos</th>
                  <th className="py-2.5 px-3 text-right text-slate-400">Vices</th>
                  <th className="py-2.5 px-4">Edições Conquistadas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {book.titleHolders.map((t, idx) => (
                  <tr
                    key={`${t.clubId || t.clubName}_${idx}`}
                    className={
                      t.isUserClub
                        ? 'bg-sky-500/10 hover:bg-sky-500/15 transition-colors'
                        : 'hover:bg-slate-900/60 transition-colors'
                    }
                  >
                    <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-400">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-5 h-5 rounded text-[9px] font-black flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: t.clubColors.primary,
                            color: t.clubColors.text,
                          }}
                        >
                          {t.clubShortName.slice(0, 2).toUpperCase()}
                        </span>
                        <span
                          className={`font-semibold ${
                            t.isUserClub ? 'text-sky-300 font-bold' : 'text-white'
                          }`}
                        >
                          {t.clubName}
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-400 text-sm">
                      {t.titles}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-slate-400">
                      {t.runnerUps}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-300">
                      {t.seasonsWon.length > 0 ? t.seasonsWon.join(', ') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// FEATURE 5: SCORER RACE (RODADA A RODADA) & HOT STREAKS PANEL
// ============================================================================

interface ScorerRacePanelProps {
  compData: CompetitionFullStatsData;
  clubs: Club[];
  onInspectPlayer?: (playerId: string) => void;
  onOpenXRay?: (playerId: string) => void;
}

export const ScorerRacePanel: React.FC<ScorerRacePanelProps> = ({
  compData,
  clubs,
  onInspectPlayer,
  onOpenXRay,
}) => {
  const race = useMemo(
    () => computeTopScorerRaceAndForm(compData.item.liveFixtures, clubs),
    [compData.item.liveFixtures, clubs]
  );

  const [hoveredRoundIdx, setHoveredRoundIdx] = useState<number | null>(null);
  const activeRoundIdx =
    hoveredRoundIdx !== null && hoveredRoundIdx < race.rounds.length
      ? hoveredRoundIdx
      : race.rounds.length - 1;

  if (race.rounds.length === 0 || race.series.length === 0) {
    return (
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-10 text-center text-slate-400 text-xs">
        A corrida pela artilharia rodada a rodada aparecerá assim que gols forem marcados na temporada atual de {compData.item.name}.
      </div>
    );
  }

  // SVG Chart Geometry
  const chartW = 720;
  const chartH = 260;
  const padL = 42;
  const padR = 24;
  const padT = 18;
  const padB = 34;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;
  const yMax = Math.max(4, Math.ceil(race.maxGoals / 2) * 2);
  const roundCount = race.rounds.length;

  const getX = (idx: number): number =>
    roundCount <= 1 ? padL + innerW / 2 : padL + (idx / (roundCount - 1)) * innerW;
  const getY = (goals: number): number => padT + innerH - (goals / yMax) * innerH;

  const yTicks = [0, Math.round(yMax * 0.25), Math.round(yMax * 0.5), Math.round(yMax * 0.75), yMax].filter(
    (v, i, arr) => arr.indexOf(v) === i
  );

  // Choose readable X axis tick indices
  const xStep = Math.max(1, Math.ceil(roundCount / 10));
  const xTickIndices = race.rounds
    .map((_, idx) => idx)
    .filter((idx) => idx === 0 || idx === roundCount - 1 || idx % xStep === 0);

  const inspectedRound = race.rounds[activeRoundIdx];

  return (
    <div className="space-y-5 tabular-nums">
      {/* Round-by-Round Chart Container */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Corrida pela Artilharia — Evolução Rodada a Rodada ({compData.item.liveSeasonLabel})</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Passe ou clique em uma rodada no gráfico para inspecionar o acumulado dos 5 principais goleadores.
            </p>
          </div>
          <div className="text-xs font-mono text-slate-300">
            Rodada inspecionada: <strong className="text-sky-400">R{inspectedRound}</strong>
          </div>
        </div>

        {/* Interactive Legend with inspected round values */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {race.series.map((s) => {
            const pt = s.pointsByRound[activeRoundIdx];
            return (
              <div
                key={s.playerId}
                className="bg-slate-900/70 border border-slate-800 rounded-xl px-3 py-2 flex items-center justify-between gap-2"
              >
                <div className="min-w-0 flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: s.lineColor }}
                  />
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onInspectPlayer?.(s.playerId)}
                      className="text-xs font-bold text-white hover:text-amber-300 truncate block text-left cursor-pointer"
                    >
                      {s.playerName}
                    </button>
                    <span className="text-[10px] text-slate-400">{s.clubShortName}</span>
                  </div>
                </div>
                <div className="text-right shrink-0 font-mono">
                  <strong className="text-sm font-bold text-white block leading-none">
                    {pt?.cumulativeGoals ?? s.totalGoals}G
                  </strong>
                  {pt && pt.goalsInRound > 0 && (
                    <span className="text-[10px] text-emerald-400">+{pt.goalsInRound}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* SVG Line Chart */}
        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="w-full min-w-[540px] h-auto select-none"
          >
            {/* Horizontal grid lines */}
            {yTicks.map((tick) => {
              const y = getY(tick);
              return (
                <g key={tick}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={chartW - padR}
                    y2={y}
                    stroke="rgba(148,163,184,0.14)"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padL - 8}
                    y={y}
                    textAnchor="end"
                    dominantBaseline="middle"
                    className="fill-slate-500 text-[10px] font-mono"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Active vertical guide */}
            {activeRoundIdx >= 0 && (
              <line
                x1={getX(activeRoundIdx)}
                y1={padT}
                x2={getX(activeRoundIdx)}
                y2={padT + innerH}
                stroke="rgba(56,189,248,0.45)"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
            )}

            {/* Series Lines */}
            {race.series.map((s) => {
              const pathD = s.pointsByRound
                .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(idx).toFixed(1)} ${getY(pt.cumulativeGoals).toFixed(1)}`)
                .join(' ');
              const activePt = s.pointsByRound[activeRoundIdx];
              return (
                <g key={s.playerId}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke={s.lineColor}
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  {activePt && (
                    <circle
                      cx={getX(activeRoundIdx)}
                      cy={getY(activePt.cumulativeGoals)}
                      r="4.5"
                      fill={s.lineColor}
                      stroke="#020617"
                      strokeWidth="1.5"
                    />
                  )}
                </g>
              );
            })}

            {/* X-axis round ticks */}
            {xTickIndices.map((idx) => (
              <text
                key={idx}
                x={getX(idx)}
                y={chartH - 10}
                textAnchor="middle"
                className="fill-slate-500 text-[10px] font-mono"
              >
                R{race.rounds[idx]}
              </text>
            ))}

            {/* Invisible interactive hover columns */}
            {race.rounds.map((r, idx) => {
              const colW = roundCount > 1 ? innerW / (roundCount - 1) : innerW;
              const xStart = Math.max(padL, getX(idx) - colW / 2);
              return (
                <rect
                  key={r}
                  x={xStart}
                  y={padT}
                  width={colW}
                  height={innerH}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredRoundIdx(idx)}
                  onClick={() => setHoveredRoundIdx(idx)}
                />
              );
            })}
          </svg>
        </div>
      </div>

      {/* Hot Form, Hat-Tricks, Streaks & Decisive Knockout Goals */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 bg-black/70 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-400 shrink-0" />
              <span>Fase Quente, Hat-Tricks & Gols Decisivos</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Sequências consecutivas marcando gols, jogos com 2 ou 3+ gols e desempenho nos últimos 5 jogos do clube.
            </p>
          </div>
          <div className="text-xs text-slate-400 font-mono">
            <span>{race.hatTrickCount} hat-tricks</span>
            {race.knockoutGoalsTotal > 0 && (
              <>
                <span className="mx-1.5">·</span>
                <span>{race.knockoutGoalsTotal} gols em mata-mata</span>
              </>
            )}
          </div>
        </div>

        {race.hotFormLeaders.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs">
            Nenhuma sequência marcante ou hat-trick registrado nesta edição até o momento.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900/90 text-slate-400 border-b border-slate-800 font-semibold">
                  <th className="py-2.5 px-4">Atleta</th>
                  <th className="py-2.5 px-3">Clube</th>
                  <th className="py-2.5 px-2.5 text-right text-amber-400">Gols</th>
                  <th className="py-2.5 px-2.5 text-right text-emerald-400">Últ. 5J</th>
                  <th className="py-2.5 px-2.5 text-right text-orange-400">Seq. Atual</th>
                  <th className="py-2.5 px-2.5 text-right">Melhor Seq.</th>
                  <th className="py-2.5 px-2.5 text-right">Hat-Tricks</th>
                  <th className="py-2.5 px-2.5 text-right">Dobradinhas</th>
                  <th className="py-2.5 px-3 text-right text-sky-300">Mata-Mata</th>
                  <th className="py-2.5 px-3 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {race.hotFormLeaders.map((p) => (
                  <tr key={p.playerId} className="hover:bg-slate-900/60 transition-colors">
                    <td className="py-2.5 px-4">
                      <button
                        type="button"
                        onClick={() => onInspectPlayer?.(p.playerId)}
                        className="font-semibold text-white hover:text-amber-300 hover:underline cursor-pointer text-left"
                      >
                        {p.playerName}
                      </button>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-5 h-5 rounded text-[9px] font-black flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: p.clubColors.primary,
                            color: p.clubColors.text,
                          }}
                        >
                          {p.clubShortName.slice(0, 2).toUpperCase()}
                        </span>
                        <span className="text-slate-300">{p.clubShortName}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono font-bold text-amber-400">
                      {p.totalGoals}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono font-semibold text-emerald-400">
                      {p.last5Goals > 0 ? `${p.last5Goals}G` : '—'}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono font-bold text-orange-400">
                      {p.currentScoringStreak >= 2 ? `${p.currentScoringStreak}J seguidos` : p.currentScoringStreak === 1 ? '1J' : '—'}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono text-slate-300">
                      {p.bestScoringStreak >= 2 ? `${p.bestScoringStreak}J` : '—'}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono text-white font-semibold">
                      {p.hatTricks > 0 ? `${p.hatTricks}×` : '—'}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono text-slate-300">
                      {p.braces > 0 ? `${p.braces}×` : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-sky-300">
                      {p.knockoutGoals > 0 ? `${p.knockoutGoals}G` : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {onOpenXRay && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            onOpenXRay(p.playerId);
                          }}
                          className="px-2 py-1 rounded-md text-[11px] font-semibold bg-slate-900 text-amber-300 border border-slate-700 hover:border-amber-400 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Raio-X
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
