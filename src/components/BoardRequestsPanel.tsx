import React, { useMemo, useState } from 'react';
import {
  BoardRequestCategory,
  BoardRequestTone,
  Club,
  GameSave,
} from '../types/game';
import { formatCalendarDate } from '../utils/calendarUtils';
import {
  BOARD_REQUEST_CATALOG,
  ensureBoardRequestsState,
  MAX_APPROVED_BOARD_REQUESTS_PER_SEASON,
  previewBoardRequest,
} from '../utils/boardRequestsEngine';
import { soundEngine } from '../services/soundEngine';
import {
  Building2,
  CheckCircle2,
  DollarSign,
  Eye,
  GraduationCap,
  Handshake,
  History,
  Landmark,
  Shield,
  TrendingUp,
  Wallet,
  XCircle,
} from 'lucide-react';

interface BoardRequestsPanelProps {
  userClub: Club;
  gameState: GameSave;
  onSubmitBoardRequest: (
    category: BoardRequestCategory,
    tone: BoardRequestTone
  ) => { approved: boolean; feedbackText: string };
}

function getCategoryIcon(category: BoardRequestCategory) {
  switch (category) {
    case 'TRANSFER_BUDGET':
      return DollarSign;
    case 'WAGE_SUPPORT':
      return Wallet;
    case 'CT_TRAINING_UPGRADE':
      return TrendingUp;
    case 'YOUTH_ACADEMY_UPGRADE':
      return GraduationCap;
    case 'STADIUM_EXPANSION':
      return Building2;
    case 'SCOUTING_NETWORK':
      return Eye;
    case 'BOARD_PATIENCE':
      return Shield;
  }
}

const TONE_OPTIONS: Array<{
  id: BoardRequestTone;
  label: string;
  hint: string;
}> = [
  {
    id: 'DIPLOMATIC',
    label: 'Diplomático',
    hint: 'Sem risco de perder confiança caso a diretoria recuse.',
  },
  {
    id: 'RESULTS_BASED',
    label: 'Baseado em Resultados',
    hint: '+7% de chance se confiança ≥ 65% (risco leve -2% se negado).',
  },
  {
    id: 'PRESSURE',
    label: 'Pressionar Diretoria',
    hint: '+13% de chance se confiança ≥ 70% (custa -6% se negado).',
  },
];

export const BoardRequestsPanel: React.FC<BoardRequestsPanelProps> = ({
  userClub,
  gameState,
  onSubmitBoardRequest,
}) => {
  const [tone, setTone] = useState<BoardRequestTone>('DIPLOMATIC');
  const [resultFeedback, setResultFeedback] = useState<{
    approved: boolean;
    text: string;
  } | null>(null);

  const reqState = useMemo(() => ensureBoardRequestsState(gameState), [gameState]);
  const boardConf = gameState.managerCareer?.boardConfidence ?? 70;

  const previews = useMemo(
    () =>
      BOARD_REQUEST_CATALOG.map((item) => ({
        item,
        preview: previewBoardRequest(gameState, item.category, tone),
      })),
    [gameState, tone]
  );

  const handleRequest = (category: BoardRequestCategory) => {
    soundEngine.playClick();
    const res = onSubmitBoardRequest(category, tone);
    setResultFeedback({
      approved: res.approved,
      text: res.feedbackText,
    });
  };

  return (
    <div className="space-y-5 tabular-nums">
      {/* Executive Meeting Header & Tone Picker */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-500/35 flex items-center justify-center shrink-0">
              <Landmark className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">
                Reunião Formal com a Diretoria do {userClub.shortName}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5 max-w-2xl">
                Apresente pedidos estratégicos ao conselho. A aprovação depende da sua confiança
                atual ({boardConf}%), das finanças do clube e do tom escolhido na reunião.
              </p>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-right shrink-0">
            <div className="text-[10px] uppercase tracking-wider text-slate-500">
              Aprovações na Temporada
            </div>
            <div className="text-lg font-black font-mono text-white">
              {reqState.approvedCountSeason}{' '}
              <span className="text-xs text-slate-500 font-semibold">
                / {MAX_APPROVED_BOARD_REQUESTS_PER_SEASON}
              </span>
            </div>
          </div>
        </div>

        {/* Tone Selector */}
        <div className="pt-3 border-t border-slate-800/80 space-y-2">
          <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <Handshake className="w-3.5 h-3.5 text-amber-400" />
            <span>Tom da Conversa na Reunião</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {TONE_OPTIONS.map((opt) => {
              const active = tone === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setTone(opt.id);
                  }}
                  className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-500/15 border-sky-400 text-white'
                      : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold">{opt.label}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">{opt.hint}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Latest Meeting Result Banner */}
      {resultFeedback && (
        <div
          className={`px-4 py-3.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
            resultFeedback.approved
              ? 'bg-emerald-950/40 border-emerald-500/45 text-emerald-200'
              : 'bg-rose-950/35 border-rose-500/45 text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {resultFeedback.approved ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{resultFeedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setResultFeedback(null)}
            className="text-slate-400 hover:text-white font-bold cursor-pointer shrink-0"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Request Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {previews.map(({ item, preview }) => {
          const Icon = getCategoryIcon(item.category);
          const chanceColor =
            preview.chancePct >= 70
              ? 'text-emerald-400'
              : preview.chancePct >= 48
              ? 'text-sky-300'
              : 'text-amber-400';
          const barColor =
            preview.chancePct >= 70
              ? 'bg-emerald-400'
              : preview.chancePct >= 48
              ? 'bg-sky-400'
              : 'bg-amber-400';

          return (
            <div
              key={item.category}
              className={`bg-slate-900 border rounded-xl p-4 flex flex-col justify-between gap-3.5 ${
                preview.eligible ? 'border-slate-800 hover:border-slate-700' : 'border-slate-800/60 opacity-75'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-sky-400" />
                    </div>
                    <h4 className="text-sm font-black text-white leading-tight">{item.title}</h4>
                  </div>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">{item.description}</p>

                <div className="bg-slate-950/75 border border-slate-800/80 rounded-lg px-3 py-2 text-[11px] text-emerald-300 font-semibold">
                  Retorno: {preview.rewardSummary}
                </div>
              </div>

              <div className="space-y-2.5">
                {preview.eligible ? (
                  <>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Chance estimada de aprovação</span>
                        <span className={`font-mono font-bold ${chanceColor}`}>
                          {preview.chancePct}%
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-950 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${barColor}`}
                          style={{ width: `${preview.chancePct}%` }}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRequest(item.category)}
                      className="w-full py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
                    >
                      Solicitar à Diretoria
                    </button>
                  </>
                ) : (
                  <div className="rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-[11px] text-slate-400 leading-snug">
                    {preview.blockedReason}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Request History */}
      {reqState.history.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <History className="w-4 h-4 text-sky-400" />
            <h4 className="text-sm font-bold text-white">Histórico de Reuniões com a Diretoria</h4>
          </div>
          <div className="divide-y divide-slate-800/80">
            {reqState.history.slice(0, 10).map((rec) => (
              <div
                key={rec.id}
                className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-start gap-2 min-w-0">
                  {rec.approved ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div className="font-bold text-white">{rec.title}</div>
                    <div className="text-[11px] text-slate-400">{rec.outcomeText}</div>
                  </div>
                </div>
                <div className="text-right shrink-0 text-[11px] text-slate-500 font-mono">
                  <div>{formatCalendarDate(rec.date)}</div>
                  <div className={rec.approved ? 'text-emerald-400 font-bold' : 'text-rose-400'}>
                    {rec.approved ? 'Aprovado' : 'Recusado'} ({rec.chancePct}%)
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
