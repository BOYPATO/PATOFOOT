import React, { useMemo, useState } from 'react';
import {
  Club,
  MatchPlayerRatingSummary,
  MatchShotRecord,
  MatchWeatherProfile,
} from '../types/game';
import { ClubCrest } from './ClubCrest';
import { Award, Crosshair, Flame, Shield, Sparkles, X } from 'lucide-react';

interface PostMatchAnalysisPanelProps {
  homeClub: Club;
  awayClub: Club;
  homeScore: number;
  awayScore: number;
  shots: MatchShotRecord[];
  homeRatings: MatchPlayerRatingSummary[];
  awayRatings: MatchPlayerRatingSummary[];
  manOfTheMatch: string;
  weather: MatchWeatherProfile;
  homeChemistry: number;
  awayChemistry: number;
  onClose: () => void;
}

export const PostMatchAnalysisPanel: React.FC<PostMatchAnalysisPanelProps> = ({
  homeClub,
  awayClub,
  homeScore,
  awayScore,
  shots,
  homeRatings,
  awayRatings,
  manOfTheMatch,
  weather,
  homeChemistry,
  awayChemistry,
  onClose,
}) => {
  const [shotFilter, setShotFilter] = useState<'ALL' | 'home' | 'away'>('ALL');
  const [selectedShotId, setSelectedShotId] = useState<string | null>(null);
  const [ratingsTab, setRatingsTab] = useState<'home' | 'away'>('home');

  const visibleShots = useMemo(
    () =>
      shotFilter === 'ALL'
        ? shots
        : shots.filter((s) => s.teamSide === shotFilter),
    [shots, shotFilter]
  );

  const selectedShot = useMemo(
    () =>
      shots.find((s) => s.id === selectedShotId) ||
      visibleShots[visibleShots.length - 1] ||
      null,
    [shots, selectedShotId, visibleShots]
  );

  const homeXg = useMemo(
    () =>
      shots
        .filter((s) => s.teamSide === 'home')
        .reduce((acc, s) => acc + s.xg, 0),
    [shots]
  );
  const awayXg = useMemo(
    () =>
      shots
        .filter((s) => s.teamSide === 'away')
        .reduce((acc, s) => acc + s.xg, 0),
    [shots]
  );

  const displayedRatings = ratingsTab === 'home' ? homeRatings : awayRatings;
  const sortedRatings = useMemo(
    () => [...displayedRatings].sort((a, b) => b.rating - a.rating),
    [displayedRatings]
  );

  const getRatingColor = (rating: number) => {
    if (rating >= 8.2) return 'text-[#7ee259]';
    if (rating >= 7.0) return 'text-sky-300';
    if (rating >= 6.0) return 'text-slate-200';
    return 'text-rose-400';
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/85 flex items-start justify-center p-2 sm:p-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl bg-[#0d1017] border border-white/[0.09] rounded-2xl shadow-2xl my-auto overflow-hidden flex flex-col max-h-[92dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Dual Club-Color Header */}
        <div
          className="shrink-0 px-5 py-4 border-b border-white/[0.07] flex items-center justify-between gap-3"
          style={{
            background: `radial-gradient(circle at 12% 50%, ${homeClub.colors.primary}2c 0%, transparent 45%), radial-gradient(circle at 88% 50%, ${awayClub.colors.primary}2c 0%, transparent 45%), #0a0d13`,
          }}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <ClubCrest club={homeClub} size="sm" rounded="lg" />
              <span className="font-mono font-black text-lg text-white tabular-nums">
                {homeScore}–{awayScore}
              </span>
              <ClubCrest club={awayClub} size="sm" rounded="lg" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2 truncate">
                <Crosshair className="w-4 h-4 text-[#7ee259] shrink-0" />
                <span>Análise Pós-Jogo · Mapa de Chutes & Notas</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5 tabular-nums truncate">
                {homeClub.shortName} {homeScore} × {awayScore} {awayClub.shortName} ·{' '}
                {weather.label} ({weather.tempC}°C) · Craque:{' '}
                <strong className="text-amber-300">{manOfTheMatch}</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] text-slate-400 hover:text-white cursor-pointer transition-colors shrink-0"
            title="Fechar análise"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* Top KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
            <div className="bg-[#11141b] border border-white/[0.07] rounded-xl p-3.5">
              <div className="text-[11px] text-slate-400">Gols Esperados (xG)</div>
              <div className="text-lg font-mono font-black text-white mt-0.5">
                {homeXg.toFixed(2)} <span className="text-slate-600">×</span> {awayXg.toFixed(2)}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">
                {homeClub.shortName} vs {awayClub.shortName}
              </div>
            </div>
            <div className="bg-[#11141b] border border-white/[0.07] rounded-xl p-3.5">
              <div className="text-[11px] text-slate-400">Chutes Registrados</div>
              <div className="text-lg font-mono font-black text-white mt-0.5">
                {shots.filter((s) => s.teamSide === 'home').length}{' '}
                <span className="text-slate-600">×</span>{' '}
                {shots.filter((s) => s.teamSide === 'away').length}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">
                {shots.filter((s) => s.outcome === 'GOAL').length} gols ·{' '}
                {shots.filter((s) => s.outcome === 'SAVE').length} defesas
              </div>
            </div>
            <div className="bg-[#11141b] border border-white/[0.07] rounded-xl p-3.5">
              <div className="text-[11px] text-slate-400">Entrosamento em Campo</div>
              <div className="text-lg font-mono font-black text-[#7ee259] mt-0.5">
                {homeChemistry}% <span className="text-slate-600">×</span> {awayChemistry}%
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">Conexão dos titulares</div>
            </div>
            <div className="bg-[#11141b] border border-amber-400/25 rounded-xl p-3.5">
              <div className="text-[11px] text-amber-400 flex items-center gap-1 font-semibold">
                <Award className="w-3.5 h-3.5" />
                <span>Melhor em Campo</span>
              </div>
              <div className="text-sm font-black text-white mt-1 truncate">{manOfTheMatch}</div>
              <div className="text-[10px] text-[#7ee259] mt-0.5">
                +Moral e valorização de mercado
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* 2D Shot Map */}
            <div className="lg:col-span-7 bg-[#11141b] border border-white/[0.07] rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-[#7ee259]" />
                  <span>Mapa de Finalizações no Gramado 2D</span>
                </div>
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#090b0f] border border-white/[0.07] text-[11px]">
                  {(
                    [
                      { id: 'ALL', label: 'Todos' },
                      { id: 'home', label: homeClub.shortName },
                      { id: 'away', label: awayClub.shortName },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setShotFilter(f.id)}
                      className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                        shotFilter === f.id
                          ? 'bg-[#7ee259] text-[#090b0f]'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Pitch SVG */}
              <div className="relative rounded-xl overflow-hidden border border-emerald-900/60 bg-emerald-950 aspect-[16/10]">
                <svg viewBox="0 0 100 62" className="w-full h-full">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                    <rect
                      key={i}
                      x={i * 10}
                      y={0}
                      width={10}
                      height={62}
                      fill={i % 2 === 0 ? '#0b3d2c' : '#0e4935'}
                    />
                  ))}
                  <rect
                    x="3"
                    y="3"
                    width="94"
                    height="56"
                    fill="none"
                    stroke="#ffffff"
                    strokeOpacity="0.4"
                    strokeWidth="0.4"
                  />
                  <line
                    x1="50"
                    y1="3"
                    x2="50"
                    y2="59"
                    stroke="#ffffff"
                    strokeOpacity="0.4"
                    strokeWidth="0.4"
                  />
                  <circle
                    cx="50"
                    cy="31"
                    r="8"
                    fill="none"
                    stroke="#ffffff"
                    strokeOpacity="0.4"
                    strokeWidth="0.4"
                  />
                  <rect
                    x="3"
                    y="13"
                    width="15"
                    height="36"
                    fill="none"
                    stroke="#ffffff"
                    strokeOpacity="0.4"
                    strokeWidth="0.4"
                  />
                  <rect
                    x="3"
                    y="21"
                    width="5.5"
                    height="20"
                    fill="none"
                    stroke="#ffffff"
                    strokeOpacity="0.4"
                    strokeWidth="0.4"
                  />
                  <rect
                    x="82"
                    y="13"
                    width="15"
                    height="36"
                    fill="none"
                    stroke="#ffffff"
                    strokeOpacity="0.4"
                    strokeWidth="0.4"
                  />
                  <rect
                    x="91.5"
                    y="21"
                    width="5.5"
                    height="20"
                    fill="none"
                    stroke="#ffffff"
                    strokeOpacity="0.4"
                    strokeWidth="0.4"
                  />

                  <text
                    x="14"
                    y="8"
                    fill="#ffffff"
                    fillOpacity="0.55"
                    fontSize="2.6"
                    fontWeight="700"
                  >
                    ← Ataque {awayClub.shortName}
                  </text>
                  <text
                    x="86"
                    y="8"
                    textAnchor="end"
                    fill="#ffffff"
                    fillOpacity="0.55"
                    fontSize="2.6"
                    fontWeight="700"
                  >
                    Ataque {homeClub.shortName} →
                  </text>

                  {visibleShots.map((s) => {
                    const sx = 3 + (s.x / 100) * 94;
                    const sy = 3 + (s.y / 100) * 56;
                    const isSelected = selectedShot?.id === s.id;
                    const fill =
                      s.outcome === 'GOAL'
                        ? '#7ee259'
                        : s.outcome === 'SAVE'
                        ? '#38bdf8'
                        : s.outcome === 'WOODWORK'
                        ? '#f59e0b'
                        : '#94a3b8';
                    const radius = Math.max(1.7, Math.min(3.5, 1.5 + s.xg * 3.8));
                    return (
                      <g
                        key={s.id}
                        transform={`translate(${sx}, ${sy})`}
                        onClick={() => setSelectedShotId(s.id)}
                        className="cursor-pointer"
                      >
                        {isSelected && (
                          <circle
                            r={radius + 1.5}
                            fill="none"
                            stroke="#ffffff"
                            strokeWidth="0.6"
                          />
                        )}
                        <circle
                          r={radius}
                          fill={fill}
                          fillOpacity={s.outcome === 'MISS' ? 0.7 : 0.95}
                          stroke={s.teamSide === 'home' ? '#ffffff' : '#090b0f'}
                          strokeWidth="0.5"
                        />
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Legend + Selected Shot */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#7ee259] inline-block" /> Gol
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" /> Defesa
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" /> Trave
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block" /> Fora
                  </span>
                </div>
                {selectedShot ? (
                  <div className="font-mono text-xs text-white tabular-nums">
                    {selectedShot.minute}&apos; · <strong>{selectedShot.playerName}</strong> ·{' '}
                    {selectedShot.outcome === 'GOAL'
                      ? 'GOL'
                      : selectedShot.outcome === 'SAVE'
                      ? 'Defesa'
                      : selectedShot.outcome === 'WOODWORK'
                      ? 'Trave'
                      : 'Fora'}{' '}
                    (xG {selectedShot.xg.toFixed(2)})
                  </div>
                ) : (
                  <span className="text-slate-500">Nenhuma finalização registrada.</span>
                )}
              </div>
            </div>

            {/* Individual Player Ratings */}
            <div className="lg:col-span-5 bg-[#11141b] border border-white/[0.07] rounded-2xl p-4 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Notas Individuais (0–10)</span>
                </div>
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#090b0f] border border-white/[0.07] text-[11px]">
                  <button
                    type="button"
                    onClick={() => setRatingsTab('home')}
                    className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                      ratingsTab === 'home'
                        ? 'bg-[#7ee259] text-[#090b0f]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {homeClub.shortName}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRatingsTab('away')}
                    className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                      ratingsTab === 'away'
                        ? 'bg-[#7ee259] text-[#090b0f]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {awayClub.shortName}
                  </button>
                </div>
              </div>

              <div className="divide-y divide-white/[0.05] overflow-y-auto max-h-[310px] pr-1">
                {sortedRatings.map((r) => {
                  const isMotm = r.playerName === manOfTheMatch;
                  return (
                    <div
                      key={r.playerId}
                      className={`flex items-center justify-between gap-2 px-2 py-2 text-xs transition-colors ${
                        isMotm ? 'bg-amber-400/[0.07] rounded-lg' : ''
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono text-[10px] font-bold text-slate-500 w-7 shrink-0">
                          {r.detailedRole}
                        </span>
                        <span className="font-semibold text-white truncate">
                          {r.playerName}
                          {isMotm && (
                            <span className="ml-1.5 text-[10px] text-amber-400 font-black">
                              ★ MOTM
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 tabular-nums">
                        {r.goals > 0 && (
                          <span className="text-[10px] text-[#7ee259] font-bold">
                            ⚽{r.goals}
                          </span>
                        )}
                        {r.assists > 0 && (
                          <span className="text-[10px] text-sky-300 font-bold">
                            🅰️{r.assists}
                          </span>
                        )}
                        {r.saves > 0 && (
                          <span className="text-[10px] text-cyan-300 font-bold">
                            🧤{r.saves}
                          </span>
                        )}
                        {r.yellowCards > 0 && <span className="text-[10px]">🟨</span>}
                        {r.redCards > 0 && <span className="text-[10px]">🟥</span>}
                        <span
                          className={`font-mono font-black text-sm min-w-[2.2rem] text-right ${getRatingColor(
                            r.rating
                          )}`}
                        >
                          {r.rating.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 pt-2.5 border-t border-white/[0.06] text-[11px] text-slate-400 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span>{weather.shortDesc}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
