import React, { useMemo, useState } from 'react';
import { Club, Fixture } from '../types/game';
import { buildMatchPitchPlot, PitchPlotPoint } from '../utils/matchShotMapEngine';

type PlotFilter = 'ALL' | 'GOALS' | 'ON_TARGET' | 'CARDS';

interface PostMatchShotMapTimelineProps {
  fixture: Fixture;
  homeClub: Club;
  awayClub: Club;
}

const FILTER_OPTIONS: Array<{ id: PlotFilter; label: string }> = [
  { id: 'ALL', label: 'Todos' },
  { id: 'GOALS', label: 'Gols' },
  { id: 'ON_TARGET', label: 'No alvo' },
  { id: 'CARDS', label: 'Cartões e VAR' },
];

export const PostMatchShotMapTimeline: React.FC<PostMatchShotMapTimelineProps> = ({
  fixture,
  homeClub,
  awayClub,
}) => {
  const [filter, setFilter] = useState<PlotFilter>('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const allPoints = useMemo(() => buildMatchPitchPlot(fixture), [fixture]);

  const visiblePoints = useMemo(() => {
    if (filter === 'GOALS') {
      return allPoints.filter((p) => p.outcome === 'goal' || p.outcome === 'penalty_goal');
    }
    if (filter === 'ON_TARGET') {
      return allPoints.filter(
        (p) => p.outcome === 'goal' || p.outcome === 'penalty_goal' || p.outcome === 'on_target'
      );
    }
    if (filter === 'CARDS') {
      return allPoints.filter(
        (p) => p.outcome === 'card_yellow' || p.outcome === 'card_red' || p.outcome === 'var'
      );
    }
    return allPoints;
  }, [allPoints, filter]);

  const selectedPoint: PitchPlotPoint | null = useMemo(() => {
    if (!selectedId) return null;
    return visiblePoints.find((p) => p.id === selectedId) || null;
  }, [selectedId, visiblePoints]);

  const homeColor = homeClub.colors?.primary || '#7ee259';
  const awayColor = awayClub.colors?.primary || '#38bdf8';

  const getMarkerRadius = (p: PitchPlotPoint): number => {
    if (p.outcome === 'goal' || p.outcome === 'penalty_goal') return 2.4;
    if (p.outcome === 'var') return 2.2;
    if (p.outcome === 'on_target') return 1.8;
    if (p.outcome === 'card_yellow' || p.outcome === 'card_red') return 1.7;
    return 1.45;
  };

  const getMarkerFill = (p: PitchPlotPoint): string => {
    if (p.outcome === 'card_yellow') return '#facc15';
    if (p.outcome === 'card_red') return '#f43f5e';
    if (p.outcome === 'var') return '#a78bfa';
    return p.isHome ? homeColor : awayColor;
  };

  const getMarkerOpacity = (p: PitchPlotPoint): number => {
    if (p.outcome === 'off_target') return 0.45;
    if (p.outcome === 'on_target') return 0.85;
    return 1;
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-xs font-bold text-slate-200 tracking-wide">
            Mapa de Finalizações e Lances
          </h4>
          <p className="text-[11px] text-slate-400">
            {homeClub.shortName} ataca para a direita · {awayClub.shortName} ataca para a esquerda
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-950/80 rounded-lg border border-slate-800">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setFilter(opt.id);
                setSelectedId(null);
              }}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                filter === opt.id
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inline SVG Football Pitch */}
      <div className="relative rounded-lg overflow-hidden border border-emerald-900/50 bg-[#0c261b]">
        <svg
          viewBox="0 0 100 62"
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Mapa de finalizações e lances da partida"
        >
          {/* Pitch Stripes */}
          {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90].map((sx, idx) => (
            <rect
              key={sx}
              x={sx}
              y={0}
              width={10}
              height={62}
              fill={idx % 2 === 0 ? '#0e2d20' : '#0b251a'}
            />
          ))}

          {/* Outer Lines */}
          <rect
            x={2}
            y={2}
            width={96}
            height={58}
            fill="none"
            stroke="rgba(226,232,240,0.32)"
            strokeWidth={0.45}
          />
          {/* Halfway line & center circle */}
          <line x1={50} y1={2} x2={50} y2={60} stroke="rgba(226,232,240,0.3)" strokeWidth={0.4} />
          <circle cx={50} cy={31} r={8} fill="none" stroke="rgba(226,232,240,0.3)" strokeWidth={0.4} />
          <circle cx={50} cy={31} r={0.7} fill="rgba(226,232,240,0.45)" />

          {/* Left penalty box */}
          <rect x={2} y={14} width={15} height={34} fill="none" stroke="rgba(226,232,240,0.3)" strokeWidth={0.4} />
          <rect x={2} y={22.5} width={5.5} height={17} fill="none" stroke="rgba(226,232,240,0.3)" strokeWidth={0.35} />
          <circle cx={12} cy={31} r={0.55} fill="rgba(226,232,240,0.4)" />

          {/* Right penalty box */}
          <rect x={83} y={14} width={15} height={34} fill="none" stroke="rgba(226,232,240,0.3)" strokeWidth={0.4} />
          <rect x={92.5} y={22.5} width={5.5} height={17} fill="none" stroke="rgba(226,232,240,0.3)" strokeWidth={0.35} />
          <circle cx={88} cy={31} r={0.55} fill="rgba(226,232,240,0.4)" />

          {/* Event & Shot Markers */}
          {visiblePoints.map((p) => {
            const cx = 2 + (p.x / 100) * 96;
            const cy = 2 + (p.y / 100) * 58;
            const r = getMarkerRadius(p);
            const isSelected = selectedPoint?.id === p.id;
            const isGoal = p.outcome === 'goal' || p.outcome === 'penalty_goal';

            return (
              <g
                key={p.id}
                className="cursor-pointer"
                onClick={() => setSelectedId(isSelected ? null : p.id)}
              >
                {isSelected && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={r + 1.8}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth={0.55}
                  />
                )}
                {isGoal && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={r + 0.9}
                    fill="none"
                    stroke="#fef08a"
                    strokeWidth={0.5}
                    opacity={0.9}
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={getMarkerFill(p)}
                  opacity={getMarkerOpacity(p)}
                  stroke={isGoal ? '#ffffff' : 'rgba(15,23,42,0.85)'}
                  strokeWidth={isGoal ? 0.55 : 0.35}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Event Readout */}
      <div className="min-h-[38px] px-3 py-2 rounded-lg bg-slate-950/70 border border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
        {selectedPoint ? (
          <>
            <span className="text-slate-100 font-medium truncate">
              <strong className="font-mono text-[#7ee259] mr-2">{selectedPoint.minute}&apos;</strong>
              {selectedPoint.label}
            </span>
            <span className="text-[11px] text-slate-400 font-mono shrink-0">
              {selectedPoint.isHome ? homeClub.shortName : awayClub.shortName}
              {selectedPoint.xg > 0 ? ` · xG ${selectedPoint.xg.toFixed(2)}` : ''}
            </span>
          </>
        ) : (
          <span className="text-slate-400 text-[11px]">
            Toque em qualquer ponto no campinho para ver o minuto, autor e xG estimado.
          </span>
        )}
      </div>

      {/* Interactive Minute Timeline Scrubber */}
      <div className="space-y-1.5">
        <div className="relative h-6 rounded-md bg-slate-950/80 border border-slate-800 flex items-center px-2">
          <div className="absolute left-2 right-2 h-0.5 bg-slate-700/80" />
          <div className="absolute left-1/2 -translate-x-1/2 h-3.5 w-px bg-slate-600" />
          {visiblePoints
            .filter((p) => p.outcome !== 'off_target')
            .map((p) => {
              const leftPct = Math.max(2, Math.min(98, (p.minute / 92) * 100));
              const isSelected = selectedPoint?.id === p.id;
              return (
                <button
                  key={`tl_${p.id}`}
                  type="button"
                  onClick={() => setSelectedId(isSelected ? null : p.id)}
                  title={`${p.minute}' · ${p.label}`}
                  className={`absolute -translate-x-1/2 rounded-full transition-transform cursor-pointer ${
                    isSelected ? 'scale-150 ring-2 ring-white z-10' : 'hover:scale-125'
                  }`}
                  style={{
                    left: `${leftPct}%`,
                    width: p.outcome === 'goal' || p.outcome === 'penalty_goal' ? 10 : 7,
                    height: p.outcome === 'goal' || p.outcome === 'penalty_goal' ? 10 : 7,
                    backgroundColor: getMarkerFill(p),
                    border:
                      p.outcome === 'goal' || p.outcome === 'penalty_goal'
                        ? '1.5px solid #fef08a'
                        : '1px solid #0f172a',
                  }}
                />
              );
            })}
        </div>
        <div className="flex justify-between text-[10px] font-mono text-slate-500 px-1 tabular-nums">
          <span>0&apos;</span>
          <span>45&apos; (Intervalo)</span>
          <span>90&apos;+</span>
        </div>
      </div>

      {/* Quiet Unboxed Legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: homeColor }} />
          {homeClub.shortName}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: awayColor }} />
          {awayClub.shortName}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full border border-yellow-200 inline-block bg-transparent" />
          Gol
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" />
          Cartão
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-violet-400 inline-block" />
          VAR
        </span>
      </div>
    </div>
  );
};
