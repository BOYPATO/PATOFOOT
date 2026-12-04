import React from 'react';
import {
  AggregatedPlayerStatRow,
} from '../utils/competitionStatsEngine';
import {
  PlayerCareerXRayData,
} from '../utils/competitionAnalyticsEngine';
import { soundEngine } from '../services/soundEngine';
import {
  ArrowLeftRight,
  Award,
  BarChart3,
  ChevronRight,
  Crown,
  GitCompare,
  Layers,
  Shield,
  Trophy,
  X,
} from 'lucide-react';

// ============================================================================
// FEATURE 4: HEAD-TO-HEAD PLAYER COMPARATOR MODAL (WITH 6-AXIS SVG RADAR)
// ============================================================================

interface HeadToHeadCompareModalProps {
  left: AggregatedPlayerStatRow;
  right: AggregatedPlayerStatRow;
  contextLabel: string;
  onSwap: () => void;
  onClose: () => void;
  onInspectPlayer?: (playerId: string) => void;
  onOpenXRay?: (playerId: string) => void;
}

const RADAR_AXES = [
  { key: 'goals', label: 'Gols' },
  { key: 'assists', label: 'Assist.' },
  { key: 'gpm', label: 'Gols/J' },
  { key: 'rating', label: 'Nota' },
  { key: 'motm', label: 'MOTM' },
  { key: 'ovr', label: 'OVR' },
] as const;

export const HeadToHeadCompareModal: React.FC<HeadToHeadCompareModalProps> = ({
  left,
  right,
  contextLabel,
  onSwap,
  onClose,
  onInspectPlayer,
  onOpenXRay,
}) => {
  const leftGapm = left.matchesPlayed > 0 ? left.goalContributions / left.matchesPlayed : 0;
  const rightGapm = right.matchesPlayed > 0 ? right.goalContributions / right.matchesPlayed : 0;

  // Normalize 6 radar axes dynamically against both players + sensible floor
  const maxGoals = Math.max(5, left.goals, right.goals);
  const maxAssists = Math.max(4, left.assists, right.assists);
  const maxGpm = Math.max(0.6, left.goalsPerMatch, right.goalsPerMatch);
  const maxMotm = Math.max(3, left.motmCount, right.motmCount);

  const normVals = (p: AggregatedPlayerStatRow): number[] => [
    Math.min(1, p.goals / maxGoals),
    Math.min(1, p.assists / maxAssists),
    Math.min(1, p.goalsPerMatch / maxGpm),
    Math.min(1, Math.max(0.15, (p.avgRating - 5.5) / 3.5)),
    Math.min(1, p.motmCount / maxMotm),
    Math.min(1, Math.max(0.2, (p.overall - 55) / 40)),
  ];

  const leftNorm = normVals(left);
  const rightNorm = normVals(right);

  const cx = 140;
  const cy = 128;
  const radius = 84;
  const toPoint = (axisIdx: number, ratio: number): { x: number; y: number } => {
    const angle = -Math.PI / 2 + (axisIdx * 2 * Math.PI) / 6;
    return {
      x: cx + Math.cos(angle) * radius * ratio,
      y: cy + Math.sin(angle) * radius * ratio,
    };
  };

  const makePolygon = (vals: number[]): string =>
    vals
      .map((v, i) => {
        const pt = toPoint(i, Math.max(0.08, v));
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

  const rows: Array<{
    label: string;
    lVal: number;
    rVal: number;
    format: (v: number) => string;
    lowerIsBetter?: boolean;
  }> = [
    { label: 'Jogos Disputados', lVal: left.matchesPlayed, rVal: right.matchesPlayed, format: (v) => String(v) },
    { label: 'Gols Marcados', lVal: left.goals, rVal: right.goals, format: (v) => String(v) },
    { label: 'Assistências', lVal: left.assists, rVal: right.assists, format: (v) => String(v) },
    { label: 'Participações (G + A)', lVal: left.goalContributions, rVal: right.goalContributions, format: (v) => String(v) },
    { label: 'Média de Gols / Jogo', lVal: left.goalsPerMatch, rVal: right.goalsPerMatch, format: (v) => v.toFixed(2) },
    { label: 'G + A por Jogo', lVal: leftGapm, rVal: rightGapm, format: (v) => v.toFixed(2) },
    { label: 'Nota Média', lVal: left.avgRating, rVal: right.avgRating, format: (v) => v.toFixed(2) },
    { label: 'Craque da Partida (MOTM)', lVal: left.motmCount, rVal: right.motmCount, format: (v) => `${v}×` },
    { label: 'Overall (OVR)', lVal: left.overall, rVal: right.overall, format: (v) => String(v) },
    {
      label: 'Cartões (Am. / Verm.)',
      lVal: left.disciplinePoints,
      rVal: right.disciplinePoints,
      format: () => '',
      lowerIsBetter: true,
    },
  ];

  let leftWins = 0;
  let rightWins = 0;
  for (const r of rows) {
    if (r.lVal === r.rVal) continue;
    const lBetter = r.lowerIsBetter ? r.lVal < r.rVal : r.lVal > r.rVal;
    if (lBetter) leftWins += 1;
    else rightWins += 1;
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="sticky top-0 z-10 bg-slate-950/95 backdrop-blur border-b border-slate-800 px-5 py-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <GitCompare className="w-4 h-4 text-sky-400 shrink-0" />
              <span>Comparador Frente a Frente</span>
            </h3>
            <p className="text-xs text-slate-400 truncate mt-0.5">{contextLabel}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onSwap();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>Inverter</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar comparador"
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-5 tabular-nums">
          {/* Player Banner Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-11 gap-3 items-center pb-4 border-b border-slate-800/80">
            {/* Left Player */}
            <div className="sm:col-span-5 flex items-center gap-3 min-w-0">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm shrink-0 border border-sky-400/50"
                style={{
                  backgroundColor: left.clubColors.primary,
                  color: left.clubColors.text,
                }}
              >
                {left.clubShortName.slice(0, 3).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-sky-400">ATLETA A</span>
                  <span className="text-xs text-slate-500">·</span>
                  <span className="text-xs font-mono text-slate-400">
                    {left.detailedRole} · OVR {left.overall}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onInspectPlayer?.(left.playerId)}
                  className="text-base font-bold text-white hover:text-sky-300 truncate block text-left cursor-pointer"
                >
                  {left.playerName}
                </button>
                <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                  <span className="truncate">{left.clubName}</span>
                  {onOpenXRay && (
                    <>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onOpenXRay(left.playerId);
                        }}
                        className="text-sky-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Raio-X
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Center Scoreboard */}
            <div className="sm:col-span-1 text-center py-1">
              <div className="text-xs font-mono font-bold text-slate-400">PLACAR</div>
              <div className="text-lg font-mono font-black text-white mt-0.5">
                <span className="text-sky-400">{leftWins}</span>
                <span className="text-slate-600 mx-1">×</span>
                <span className="text-amber-400">{rightWins}</span>
              </div>
            </div>

            {/* Right Player */}
            <div className="sm:col-span-5 flex items-center sm:flex-row-reverse gap-3 min-w-0 sm:text-right">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm shrink-0 border border-amber-400/50"
                style={{
                  backgroundColor: right.clubColors.primary,
                  color: right.clubColors.text,
                }}
              >
                {right.clubShortName.slice(0, 3).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center sm:justify-end gap-2">
                  <span className="text-xs font-mono text-slate-400">
                    {right.detailedRole} · OVR {right.overall}
                  </span>
                  <span className="text-xs text-slate-500">·</span>
                  <span className="text-xs font-bold text-amber-400">ATLETA B</span>
                </div>
                <button
                  type="button"
                  onClick={() => onInspectPlayer?.(right.playerId)}
                  className="text-base font-bold text-white hover:text-amber-300 truncate block sm:ml-auto cursor-pointer"
                >
                  {right.playerName}
                </button>
                <div className="flex items-center sm:justify-end gap-2 text-xs text-slate-400 mt-0.5">
                  <span className="truncate">{right.clubName}</span>
                  {onOpenXRay && (
                    <>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onOpenXRay(right.playerId);
                        }}
                        className="text-amber-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Raio-X
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Radar + Metrics Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* 6-Axis SVG Radar */}
            <div className="lg:col-span-5 bg-slate-900/50 border border-slate-800 rounded-xl p-4 flex flex-col items-center">
              <span className="text-xs font-semibold text-slate-300 self-start mb-1">
                Radar de Impacto Relativo
              </span>
              <svg viewBox="0 0 280 256" className="w-full max-w-[280px] h-auto">
                {[0.25, 0.5, 0.75, 1].map((ring) => (
                  <polygon
                    key={ring}
                    points={RADAR_AXES.map((_, idx) => {
                      const pt = toPoint(idx, ring);
                      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
                    }).join(' ')}
                    fill="none"
                    stroke="rgba(148,163,184,0.18)"
                    strokeWidth="1"
                  />
                ))}
                {RADAR_AXES.map((axis, idx) => {
                  const outer = toPoint(idx, 1);
                  const lbl = toPoint(idx, 1.22);
                  return (
                    <g key={axis.key}>
                      <line
                        x1={cx}
                        y1={cy}
                        x2={outer.x}
                        y2={outer.y}
                        stroke="rgba(148,163,184,0.18)"
                        strokeWidth="1"
                      />
                      <text
                        x={lbl.x}
                        y={lbl.y}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        className="fill-slate-400 text-[10px] font-semibold"
                      >
                        {axis.label}
                      </text>
                    </g>
                  );
                })}
                <polygon
                  points={makePolygon(leftNorm)}
                  fill="rgba(56, 189, 248, 0.24)"
                  stroke="#38bdf8"
                  strokeWidth="2"
                />
                <polygon
                  points={makePolygon(rightNorm)}
                  fill="rgba(251, 191, 36, 0.22)"
                  stroke="#fbbf24"
                  strokeWidth="2"
                />
              </svg>
              <div className="flex items-center justify-center gap-5 text-xs mt-1">
                <span className="flex items-center gap-1.5 text-sky-300 font-semibold truncate max-w-[120px]">
                  <span className="w-2.5 h-2.5 rounded-sm bg-sky-400 shrink-0" />
                  <span className="truncate">{left.playerName}</span>
                </span>
                <span className="flex items-center gap-1.5 text-amber-300 font-semibold truncate max-w-[120px]">
                  <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 shrink-0" />
                  <span className="truncate">{right.playerName}</span>
                </span>
              </div>
            </div>

            {/* Metric-by-Metric Head-to-Head Bars */}
            <div className="lg:col-span-7 divide-y divide-slate-800/70">
              {rows.map((r) => {
                const isCards = r.label.startsWith('Cartões');
                const lDisplay = isCards
                  ? `${left.yellowCards}A / ${left.redCards}V`
                  : r.format(r.lVal);
                const rDisplay = isCards
                  ? `${right.yellowCards}A / ${right.redCards}V`
                  : r.format(r.rVal);
                const total = Math.max(0.01, r.lVal + r.rVal);
                const lPct = Math.round((r.lVal / total) * 100);
                const rPct = 100 - lPct;
                const lWinsMetric =
                  r.lVal !== r.rVal && (r.lowerIsBetter ? r.lVal < r.rVal : r.lVal > r.rVal);
                const rWinsMetric =
                  r.lVal !== r.rVal && (r.lowerIsBetter ? r.rVal < r.lVal : r.rVal > r.lVal);

                return (
                  <div key={r.label} className="py-2.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span
                        className={`font-mono ${
                          lWinsMetric ? 'text-sky-300 font-bold' : 'text-slate-300'
                        }`}
                      >
                        {lDisplay}
                      </span>
                      <span className="text-slate-400 font-medium text-center">{r.label}</span>
                      <span
                        className={`font-mono ${
                          rWinsMetric ? 'text-amber-300 font-bold' : 'text-slate-300'
                        }`}
                      >
                        {rDisplay}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden flex gap-0.5">
                      <div
                        className={`h-full transition-all ${
                          lWinsMetric ? 'bg-sky-400' : 'bg-sky-400/40'
                        }`}
                        style={{ width: `${r.lVal + r.rVal === 0 ? 50 : lPct}%` }}
                      />
                      <div
                        className={`h-full transition-all ${
                          rWinsMetric ? 'bg-amber-400' : 'bg-amber-400/40'
                        }`}
                        style={{ width: `${r.lVal + r.rVal === 0 ? 50 : rPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// FEATURE 6: PLAYER CAREER X-RAY BY COMPETITION & SEASON MODAL
// ============================================================================

interface PlayerCareerXRayModalProps {
  xray: PlayerCareerXRayData;
  onClose: () => void;
  onInspectPlayer?: (playerId: string) => void;
  onOpenCompetition?: (compId: string) => void;
}

const COMP_BAR_COLORS = [
  'bg-amber-400',
  'bg-sky-400',
  'bg-emerald-400',
  'bg-violet-400',
  'bg-rose-400',
  'bg-slate-500',
];

export const PlayerCareerXRayModal: React.FC<PlayerCareerXRayModalProps> = ({
  xray,
  onClose,
  onInspectPlayer,
  onOpenCompetition,
}) => {
  const { totals, byCompetition, bySeason, bestSeason } = xray;
  const topCompsForShare = byCompetition.filter((c) => c.goals > 0).slice(0, 6);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-slate-950/95 backdrop-blur border-b border-slate-800 px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center font-black text-xs shrink-0"
              style={{
                backgroundColor: xray.latestClubColors.primary,
                color: xray.latestClubColors.text,
              }}
            >
              {xray.latestClubShortName.slice(0, 3).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="text-sky-400 font-semibold">Raio-X de Carreira por Campeonato</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">
                  {xray.detailedRole} · OVR {xray.overall}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white truncate">
                {xray.playerName}
              </h3>
              <p className="text-xs text-slate-400 truncate">
                {xray.latestClubName}
                {xray.clubsRepresented.length > 1
                  ? ` · Clubes no histórico: ${xray.clubsRepresented.join(', ')}`
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onInspectPlayer && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onInspectPlayer(xray.playerId);
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ficha do Atleta
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar Raio-X"
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-6 tabular-nums">
          {/* 4-Column Career Totals KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5">
              <span className="text-xs text-slate-400 block">Gols & Assistências</span>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <strong className="text-2xl font-bold text-amber-400 font-mono">
                  {totals.goals}G
                </strong>
                <span className="text-sm font-mono font-semibold text-emerald-400">
                  {totals.assists}A · {totals.goalContributions} G+A
                </span>
              </div>
              <span className="text-[11px] text-slate-500 block mt-0.5 font-mono">
                {totals.matchesPlayed} jogos · {totals.goalsPerMatch.toFixed(2)} G/J
              </span>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5">
              <span className="text-xs text-slate-400 block">Chuteira de Ouro (Ponderado)</span>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <strong className="text-2xl font-bold text-sky-400 font-mono">
                  {totals.goldenBootPoints.toFixed(1)}
                </strong>
                <span className="text-xs text-slate-400">pts</span>
              </div>
              <span className="text-[11px] text-slate-500 block mt-0.5">
                {totals.goldenBootsWon > 0
                  ? `${totals.goldenBootsWon}× Artilheiro de campeonato`
                  : `${totals.competitionsCount} competições disputadas`}
              </span>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5">
              <span className="text-xs text-slate-400 block">Nota Média & MOTM</span>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <strong className="text-2xl font-bold text-emerald-400 font-mono">
                  {totals.avgRating.toFixed(2)}
                </strong>
                <span className="text-xs font-mono text-amber-300">
                  {totals.motmCount}× MOTM
                </span>
              </div>
              <span className="text-[11px] text-slate-500 block mt-0.5 font-mono">
                {totals.yellowCards}A / {totals.redCards}V cartões
              </span>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5">
              <span className="text-xs text-slate-400 block">Melhor Temporada</span>
              {bestSeason ? (
                <>
                  <div className="mt-1 flex items-baseline justify-between gap-2">
                    <strong className="text-xl font-bold text-white font-mono">
                      {bestSeason.seasonLabel}
                    </strong>
                    <span className="text-xs font-mono text-amber-400 font-bold">
                      {bestSeason.goals}G · {bestSeason.assists}A
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 block mt-0.5 font-mono">
                    {bestSeason.matchesPlayed}J · Nota {bestSeason.avgRating.toFixed(2)}
                  </span>
                </>
              ) : (
                <span className="text-xs text-slate-500 mt-1 block">Sem dados</span>
              )}
            </div>
          </div>

          {/* Goal Distribution Bar across Competitions */}
          {topCompsForShare.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5 text-amber-400" />
                  <span>Distribuição de Gols por Campeonato</span>
                </span>
                <span className="text-slate-400 font-mono">{totals.goals} gols totais</span>
              </div>
              <div className="h-3 w-full bg-slate-900 rounded-lg overflow-hidden flex gap-0.5">
                {topCompsForShare.map((c, idx) => (
                  <div
                    key={c.compId}
                    className={`${COMP_BAR_COLORS[idx % COMP_BAR_COLORS.length]} h-full`}
                    style={{ width: `${Math.max(4, c.goalSharePct)}%` }}
                    title={`${c.compName}: ${c.goals} gols (${c.goalSharePct}%)`}
                  />
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                {topCompsForShare.map((c, idx) => (
                  <span key={c.compId} className="inline-flex items-center gap-1.5">
                    <span
                      className={`w-2.5 h-2.5 rounded-sm ${COMP_BAR_COLORS[idx % COMP_BAR_COLORS.length]}`}
                    />
                    <span className="text-slate-200 font-medium">{c.shortName}</span>
                    <span className="font-mono text-slate-400">
                      {c.goals}G ({c.goalSharePct}%)
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Breakdown Table: By Competition */}
          <div className="border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-slate-900/70 border-b border-slate-800 flex items-center justify-between">
              <h4 className="text-xs font-bold text-white flex items-center gap-2">
                <Trophy className="w-3.5 h-3.5 text-sky-400" />
                <span>Desempenho Detalhado por Campeonato ({byCompetition.length})</span>
              </h4>
              <span className="text-[11px] text-slate-400">
                Clique no torneio para abrir o painel individual
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900/50 text-slate-400 border-b border-slate-800 font-semibold">
                    <th className="py-2.5 px-4">Campeonato</th>
                    <th className="py-2.5 px-2.5 text-right">Peso</th>
                    <th className="py-2.5 px-2.5 text-right">Temp.</th>
                    <th className="py-2.5 px-2.5 text-right">Jogos</th>
                    <th className="py-2.5 px-2.5 text-right text-amber-400">Gols</th>
                    <th className="py-2.5 px-2.5 text-right text-emerald-400">Assist.</th>
                    <th className="py-2.5 px-2.5 text-right text-sky-400">G + A</th>
                    <th className="py-2.5 px-2.5 text-right">Pts Ouro</th>
                    <th className="py-2.5 px-3 text-right">Nota</th>
                    <th className="py-2.5 px-3 text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {byCompetition.map((c) => (
                    <tr key={c.compId} className="hover:bg-slate-900/50 transition-colors">
                      <td className="py-2.5 px-4">
                        <div className="font-semibold text-white flex items-center gap-1.5">
                          <span aria-hidden="true">{c.flag}</span>
                          <span>{c.compName}</span>
                          {c.goldenBootsWon > 0 && (
                            <span className="text-[11px] text-amber-400 font-medium">
                              · {c.goldenBootsWon}× Artilheiro
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-500">{c.countryName}</span>
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-400">
                        ×{c.multiplier.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-400">
                        {c.seasonsCount}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-300">
                        {c.matchesPlayed}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono font-bold text-amber-400">
                        {c.goals}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono font-semibold text-emerald-400">
                        {c.assists}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono font-semibold text-sky-300">
                        {c.goalContributions}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-200">
                        {c.goldenBootPoints.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-400">
                        {c.avgRating.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {onOpenCompetition && (
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              onOpenCompetition(c.compId);
                            }}
                            className="inline-flex items-center gap-0.5 text-sky-400 hover:text-sky-300 font-semibold whitespace-nowrap cursor-pointer"
                          >
                            <span>Ver</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Breakdown Table: Season by Season */}
          <div className="border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-slate-900/70 border-b border-slate-800">
              <h4 className="text-xs font-bold text-white flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-emerald-400" />
                <span>Evolução Temporada a Temporada ({bySeason.length})</span>
              </h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900/50 text-slate-400 border-b border-slate-800 font-semibold">
                    <th className="py-2.5 px-4">Temporada</th>
                    <th className="py-2.5 px-3">Clube(s)</th>
                    <th className="py-2.5 px-3">Competições</th>
                    <th className="py-2.5 px-2.5 text-right">Jogos</th>
                    <th className="py-2.5 px-2.5 text-right text-amber-400">Gols</th>
                    <th className="py-2.5 px-2.5 text-right text-emerald-400">Assist.</th>
                    <th className="py-2.5 px-2.5 text-right text-sky-400">G + A</th>
                    <th className="py-2.5 px-2.5 text-right">Pts Ouro</th>
                    <th className="py-2.5 px-3.5 text-right">Nota</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {bySeason.map((s) => (
                    <tr key={s.seasonLabel} className="hover:bg-slate-900/50 transition-colors">
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        <span className="font-mono font-bold text-white">{s.seasonLabel}</span>
                        {s.isLive && (
                          <span className="text-[11px] text-sky-400 ml-1.5">· Atual</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-slate-200 font-medium">
                        {s.clubs.join(' / ')}
                      </td>
                      <td className="py-2.5 px-3 text-slate-400 max-w-[240px] truncate">
                        {s.competitions.join(' · ')}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-300">
                        {s.matchesPlayed}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono font-bold text-amber-400">
                        {s.goals}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono font-semibold text-emerald-400">
                        {s.assists}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono font-semibold text-sky-300">
                        {s.goalContributions}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-200">
                        {s.goldenBootPoints.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-3.5 text-right font-mono font-semibold text-emerald-400">
                        {s.avgRating.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
