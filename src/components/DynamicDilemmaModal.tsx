import React, { useState } from 'react';
import {
  DilemmasState,
  DynamicDilemmaChoice,
  DynamicDilemmaEvent,
} from '../types/game';
import { formatShortDate } from '../utils/calendarUtils';
import { AlertTriangle, CheckCircle2, Clock, Sparkles, X } from 'lucide-react';

interface DynamicDilemmaModalProps {
  isOpen: boolean;
  clubName: string;
  dilemmasState: DilemmasState;
  onClose: () => void;
  onSelectChoice: (dilemma: DynamicDilemmaEvent, choice: DynamicDilemmaChoice) => void;
  onGenerateNewDilemma: () => void;
}

const CATEGORY_TITLES: Record<DynamicDilemmaEvent['category'], string> = {
  VESTIARIO: 'Vestiário & Elenco',
  FINANCAS: 'Finanças & Patrocínio',
  TORCIDA: 'Arquibancada & Marca',
  BASE: 'Categorias de Base',
  IMPRENSA: 'Mídia & Bastidores',
};

export const DynamicDilemmaModal: React.FC<DynamicDilemmaModalProps> = ({
  isOpen,
  clubName,
  dilemmasState,
  onClose,
  onSelectChoice,
  onGenerateNewDilemma,
}) => {
  const [tab, setTab] = useState<'ACTIVE' | 'HISTORY'>('ACTIVE');

  if (!isOpen) return null;

  const active = dilemmasState.activeDilemma;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden tabular-nums">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-800 bg-slate-950/60">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4" />
              <span>Pauta da Diretoria & Bastidores · {clubName}</span>
            </div>
            <h2 className="text-lg font-bold text-white mt-0.5">
              Dilemas Dinâmicos da Temporada
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-nav */}
        <div className="flex items-center justify-between gap-3 px-5 py-2.5 border-b border-slate-800 bg-slate-900">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('ACTIVE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                tab === 'ACTIVE'
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Pauta Atual {active ? '(1 pendente)' : '(0)'}
            </button>
            <button
              type="button"
              onClick={() => setTab('HISTORY')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                tab === 'HISTORY'
                  ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Histórico de Decisões ({dilemmasState.history.length})
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-4">
          {tab === 'ACTIVE' ? (
            active ? (
              <div className="space-y-4">
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4">
                  <div className="text-xs font-semibold text-amber-300">
                    {CATEGORY_TITLES[active.category]} · {formatShortDate(active.date)} · Rodada {active.round}
                  </div>
                  <h3 className="text-lg font-bold text-white mt-1">{active.title}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed mt-2">{active.description}</p>
                </div>

                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Escolha a decisão oficial do clube
                  </div>
                  {active.choices.map((choice) => (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => onSelectChoice(active, choice)}
                      className="w-full text-left bg-slate-800/60 hover:bg-slate-800 border border-slate-700 hover:border-amber-400/60 rounded-xl p-4 transition-all cursor-pointer group"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors">
                            {choice.label}
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">{choice.description}</p>
                        </div>
                        <span className="text-xs font-semibold text-amber-400 shrink-0 mt-0.5">
                          Decidir →
                        </span>
                      </div>
                      <div className="mt-2.5 pt-2.5 border-t border-slate-700/70 text-xs font-medium text-sky-300">
                        {choice.impactSummary}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-6 text-center space-y-3">
                <CheckCircle2 className="w-9 h-9 text-emerald-400 mx-auto" />
                <div>
                  <h3 className="text-base font-bold text-white">Nenhuma pauta urgente pendente</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                    Novos dilemas surgem automaticamente ao longo das rodadas, ou você pode abrir uma reunião extraordinária agora para revisar assuntos de bastidores.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onGenerateNewDilemma}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Abrir Pauta do Dia Agora</span>
                </button>
              </div>
            )
          ) : dilemmasState.history.length === 0 ? (
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-6 text-center text-sm text-slate-400">
              Nenhuma decisão de bastidores registrada ainda nesta carreira.
            </div>
          ) : (
            <div className="space-y-2.5">
              {dilemmasState.history.map((rec) => (
                <div
                  key={`${rec.id}_${rec.round}`}
                  className="bg-slate-950/70 border border-slate-800 rounded-xl p-3.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>
                        {formatShortDate(rec.date)} · Temporada {rec.year} · Rodada {rec.round}
                      </span>
                    </span>
                  </div>
                  <div className="text-sm font-bold text-white mt-1">{rec.title}</div>
                  <div className="text-xs text-emerald-300 mt-1">Decisão: {rec.chosenLabel}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{rec.outcomeSummary}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
