import React, { useMemo } from 'react';
import { ClubCrest } from './ClubCrest';
import { CompetitionPlayerStatEntry } from '../utils/statsCentralEngine';
import { compareTwoPlayers } from '../utils/playerComparisonEngine';
import { soundEngine } from '../services/soundEngine';
import { ArrowLeftRight, Award, Scale, Trophy, X } from 'lucide-react';

interface StatsHeadToHeadModalProps {
  leftEntry: CompetitionPlayerStatEntry;
  rightEntry: CompetitionPlayerStatEntry;
  competitionName: string;
  onSwap?: () => void;
  onInspectPlayer?: (entry: CompetitionPlayerStatEntry) => void;
  onClose: () => void;
}

const formatBRL = (v: number) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(v);

export const StatsHeadToHeadModal: React.FC<StatsHeadToHeadModalProps> = ({
  leftEntry,
  rightEntry,
  competitionName,
  onSwap,
  onInspectPlayer,
  onClose,
}) => {
  const report = useMemo(
    () => compareTwoPlayers(leftEntry.player, rightEntry.player),
    [leftEntry.player, rightEntry.player]
  );

  const statRows: Array<{
    label: string;
    left: number;
    right: number;
    fmt?: (v: number) => string;
    higherBetter?: boolean;
  }> = [
    { label: 'Gols na Competição', left: leftEntry.goals, right: rightEntry.goals },
    { label: 'Assistências', left: leftEntry.assists, right: rightEntry.assists },
    {
      label: 'Participações em Gol (G+A)',
      left: leftEntry.goalContributions,
      right: rightEntry.goalContributions,
    },
    {
      label: 'Nota Média na Competição',
      left: leftEntry.avgRating,
      right: rightEntry.avgRating,
      fmt: (v) => v.toFixed(2),
    },
    {
      label: 'Craque da Partida (MOTM)',
      left: leftEntry.motmCount,
      right: rightEntry.motmCount,
    },
    {
      label: 'Média de Gols por Jogo',
      left: leftEntry.goalsPerMatch,
      right: rightEntry.goalsPerMatch,
      fmt: (v) => v.toFixed(2),
    },
    { label: 'Jogos Disputados', left: leftEntry.matchesPlayed, right: rightEntry.matchesPlayed },
    { label: 'Força Atual (OVR)', left: leftEntry.player.overall, right: rightEntry.player.overall },
    {
      label: 'Potencial (POT)',
      left: leftEntry.player.potential || leftEntry.player.overall,
      right: rightEntry.player.potential || rightEntry.player.overall,
    },
    {
      label: 'Cartões (Disciplina)',
      left: leftEntry.disciplinePoints,
      right: rightEntry.disciplinePoints,
      higherBetter: false,
    },
  ];

  const attrRows = [
    { label: 'Finalização & Ataque', left: report.leftAttrs.finishing, right: report.rightAttrs.finishing },
    { label: 'Passe & Criação', left: report.leftAttrs.passing, right: report.rightAttrs.passing },
    { label: 'Marcação / Defesa', left: report.leftAttrs.defending, right: report.rightAttrs.defending },
    { label: 'Físico & Velocidade', left: report.leftAttrs.physical, right: report.rightAttrs.physical },
    { label: 'Bola Parada', left: report.leftAttrs.setPieces, right: report.rightAttrs.setPieces },
    { label: 'Liderança & Decisão', left: report.leftAttrs.leadership, right: report.rightAttrs.leadership },
  ];

  const leftWins = statRows.filter((r) =>
    r.higherBetter === false ? r.left < r.right : r.left > r.right
  ).length;
  const rightWins = statRows.filter((r) =>
    r.higherBetter === false ? r.right < r.left : r.right > r.left
  ).length;

  const leftHonors = leftEntry.player.careerAwards?.honors?.length || 0;
  const rightHonors = rightEntry.player.careerAwards?.honors?.length || 0;

  return (
    <div
      className="fixed inset-0 z-[75] bg-slate-950/85 backdrop-blur-sm flex items-start justify-center p-2 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-[#0b1220] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 bg-slate-900/75 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Scale className="w-4 h-4 text-sky-400 shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-black text-white truncate">
                Comparador Cara a Cara · {competitionName}
              </h3>
              <p className="text-xs text-slate-400">
                Estatísticas da competição, prêmios, atributos técnicos e valor de mercado
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onSwap && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSwap();
                }}
                className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
                title="Inverter lados"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Inverter</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-5 max-h-[82dvh] overflow-y-auto">
          {/* Player Hero Strip */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                entry: leftEntry,
                sideColor: 'border-sky-500/40 text-sky-300',
                wins: leftWins,
                honors: leftHonors,
              },
              {
                entry: rightEntry,
                sideColor: 'border-emerald-500/40 text-emerald-300',
                wins: rightWins,
                honors: rightHonors,
              },
            ].map(({ entry, sideColor, wins, honors }) => (
              <button
                key={entry.player.id}
                type="button"
                onClick={() => onInspectPlayer?.(entry)}
                className={`bg-slate-900/75 border ${sideColor.split(' ')[0]} rounded-xl p-4 text-left hover:bg-slate-900 transition-colors cursor-pointer`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ClubCrest club={entry.club} size="md" />
                    <div className="min-w-0">
                      <div className="text-base font-black text-white truncate">
                        {entry.player.name}
                      </div>
                      <div className="text-xs text-slate-400 truncate">
                        {entry.club.shortName} · {entry.player.detailedRole} · {entry.player.age} anos
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums shrink-0">
                    <div className={`text-2xl font-black leading-none ${sideColor.split(' ')[1]}`}>
                      {entry.player.overall}
                    </div>
                    <div className="text-[10px] text-amber-300 font-bold mt-1">
                      Nota {entry.avgRating.toFixed(2)}
                    </div>
                  </div>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-300">
                  <span>{formatBRL(entry.player.marketValue)}</span>
                  <span className="text-slate-400">{formatBRL(entry.player.wage)}/mês</span>
                  <span className="text-amber-300 font-bold">
                    {wins} vitórias · {honors} prêmios
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Competition Statistics Bars */}
          <div className="bg-slate-900/65 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-800">
              <span className="font-bold text-sky-300 truncate">{leftEntry.player.name}</span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5 shrink-0">
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                Estatísticas na Competição
              </span>
              <span className="font-bold text-emerald-300 truncate text-right">
                {rightEntry.player.name}
              </span>
            </div>

            {statRows.map((row) => {
              const fmt = row.fmt || ((v: number) => String(v));
              const maxVal = Math.max(0.01, row.left, row.right);
              const leftPct = Math.round((row.left / maxVal) * 100);
              const rightPct = Math.round((row.right / maxVal) * 100);
              const leftBetter =
                row.higherBetter === false ? row.left < row.right : row.left > row.right;
              const rightBetter =
                row.higherBetter === false ? row.right < row.left : row.right > row.left;
              return (
                <div key={row.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                    <span className={leftBetter ? 'font-black text-sky-300' : 'text-slate-400'}>
                      {fmt(row.left)}
                    </span>
                    <span className="font-sans text-[11px] font-semibold text-slate-300">
                      {row.label}
                    </span>
                    <span className={rightBetter ? 'font-black text-emerald-300' : 'text-slate-400'}>
                      {fmt(row.right)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden flex justify-end">
                      <div
                        className={`h-full rounded-full ${
                          leftBetter ? 'bg-sky-400' : 'bg-sky-500/45'
                        }`}
                        style={{ width: `${leftPct}%` }}
                      />
                    </div>
                    <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          rightBetter ? 'bg-emerald-400' : 'bg-emerald-500/45'
                        }`}
                        style={{ width: `${rightPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Technical Attributes Comparison */}
          <div className="bg-slate-900/65 border border-slate-800 rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-800">
              <span className="font-bold text-sky-300">{leftEntry.player.name}</span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-sky-400" />
                Atributos Técnicos
              </span>
              <span className="font-bold text-emerald-300">{rightEntry.player.name}</span>
            </div>

            {attrRows.map((row) => (
              <div key={row.label} className="grid grid-cols-12 items-center gap-2 text-xs font-mono tabular-nums">
                <span
                  className={`col-span-2 font-bold ${
                    row.left >= row.right ? 'text-sky-300' : 'text-slate-400'
                  }`}
                >
                  {row.left}
                </span>
                <div className="col-span-8">
                  <div className="text-center font-sans text-[11px] text-slate-300 mb-0.5">
                    {row.label}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden flex justify-end">
                      <div className="h-full bg-sky-400 rounded-full" style={{ width: `${row.left}%` }} />
                    </div>
                    <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${row.right}%` }} />
                    </div>
                  </div>
                </div>
                <span
                  className={`col-span-2 text-right font-bold ${
                    row.right >= row.left ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                >
                  {row.right}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
