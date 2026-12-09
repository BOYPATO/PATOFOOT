import React, { useMemo, useState } from 'react';
import {
  AssistantLineupMode,
  Club,
  CompetitionType,
  CornerRoutineType,
  Fixture,
  FormationType,
  FreekickRoutineType,
  MarkingStyle,
  PassingStyle,
  Player,
  PlayerTacticalInstruction,
  TacticalMentality,
  TacticalPreset,
  TacticalSettings,
} from '../types/game';
import { soundEngine } from '../services/soundEngine';
import {
  Award,
  Bookmark,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crosshair,
  HeartPulse,
  Info,
  Save,
  Shield,
  Sparkles,
  Target,
  Wand2,
  Zap,
} from 'lucide-react';
import {
  computeCaptainLeadershipScore,
  computePenaltySkillScore,
  computeFreekickSkillScore,
  computeCornerSkillScore,
  computeSetPieceTacticalSummary,
  pickOptimalSetPieceTakers,
} from '../utils/matchExperienceEngine';
import { buildAssistantOptimalLineup } from '../utils/assistantLineupEngine';
import { COMPETITIONS_CATALOG } from '../utils/competitionsEngine';
import { AssistantTacticsAdviceCard } from './AssistantTacticsAdviceCard';
import { ALL_TACTICAL_FORMATIONS } from '../utils/assistantTacticsAdviceEngine';
import {
  buildRecommendedPlayerInstructions,
  computeClubInstructionsImpact,
  getAllowedInstructionsForPosition,
  getPlayerInstruction,
  PLAYER_INSTRUCTIONS_CATALOG,
} from '../utils/playerInstructionsEngine';

interface TacticsPanelProps {
  club: Club;
  upcomingCompetition?: CompetitionType;
  upcomingOpponentName?: string;
  upcomingOpponentClub?: Club | null;
  upcomingFixture?: Fixture | null;
  allFixtures?: Fixture[];
  upcomingRivalryName?: string | null;
  onUpdateTactics: (tactics: TacticalSettings) => void;
  onApplyAssistantLineup?: (updatedSquad: Player[], updatedTactics: TacticalSettings) => void;
  onSaveTacticalPreset?: (preset: TacticalPreset) => void;
  onLoadTacticalPreset?: (preset: TacticalPreset) => void;
}

const DEFAULT_PRESET_NAMES: Record<0 | 1 | 2, string> = {
  0: 'Titular Ofensivo',
  1: 'Fora de Casa (Retranca)',
  2: 'Time Reserva / Rodízio',
};

export const TacticsPanel: React.FC<TacticsPanelProps> = ({
  club,
  upcomingCompetition,
  upcomingOpponentName,
  upcomingOpponentClub = null,
  upcomingFixture = null,
  allFixtures = [],
  upcomingRivalryName = null,
  onUpdateTactics,
  onApplyAssistantLineup,
  onSaveTacticalPreset,
  onLoadTacticalPreset,
}) => {
  const [assistantFeedback, setAssistantFeedback] = useState<string | null>(null);
  const [presetFeedback, setPresetFeedback] = useState<string | null>(null);
  const [showAdviceDrawer, setShowAdviceDrawer] = useState(false);
  const [showPresetsDrawer, setShowPresetsDrawer] = useState(false);
  const [showAutoLineupDrawer, setShowAutoLineupDrawer] = useState(false);
  const [presetNames, setPresetNames] = useState<Record<0 | 1 | 2, string>>(() => {
    const existing = club.tacticalPresets || [];
    return {
      0: existing.find((p) => p.slotIndex === 0)?.name || DEFAULT_PRESET_NAMES[0],
      1: existing.find((p) => p.slotIndex === 1)?.name || DEFAULT_PRESET_NAMES[1],
      2: existing.find((p) => p.slotIndex === 2)?.name || DEFAULT_PRESET_NAMES[2],
    };
  });
  const starters = club.squad.filter((p) => p.isStarter);
  const autoEnabled = Boolean(club.tactics.autoLineupAssistantEnabled);
  const autoSubsEnabled = Boolean(club.tactics.autoMatchSubsEnabled);
  const activeMode: AssistantLineupMode = club.tactics.autoLineupMode || 'EQUILIBRADO';

  const assistantPreview = useMemo(
    () => buildAssistantOptimalLineup(club, upcomingCompetition),
    [club, upcomingCompetition]
  );

  const assistantModes: {
    id: AssistantLineupMode;
    label: string;
    desc: string;
  }[] = [
    {
      id: 'EQUILIBRADO',
      label: 'Equilibrado (OVR + Forma Física)',
      desc: 'Combina Overall e condição física ideal (≥72%), poupando atletas desgastados quando há reposição pronta.',
    },
    {
      id: 'FORCA_MAXIMA',
      label: 'Força Máxima (Titulares)',
      desc: 'Prioriza os craques de maior Overall para jogos decisivos, poupando apenas atletas exaustos (<58%).',
    },
    {
      id: 'POUPAR_FADIGA',
      label: 'Priorizar Fôlego (Rodízio)',
      desc: 'Dá preferência a quem está com fôlego alto (≥80%) para evitar lesões em sequência pesada de jogos.',
    },
  ];

  const triggerFeedback = (msg: string) => {
    setAssistantFeedback(msg);
    setTimeout(() => {
      setAssistantFeedback((prev) => (prev === msg ? null : prev));
    }, 4500);
  };

  const handleToggleAutoAssistant = () => {
    soundEngine.playClick();
    const nextEnabled = !autoEnabled;
    const nextTacticsDraft: TacticalSettings = {
      ...club.tactics,
      autoLineupAssistantEnabled: nextEnabled,
      autoLineupMode: activeMode,
    };

    if (nextEnabled) {
      const optimal = buildAssistantOptimalLineup(club, upcomingCompetition, nextTacticsDraft);
      if (onApplyAssistantLineup) {
        onApplyAssistantLineup(optimal.updatedSquad, optimal.updatedTactics);
      } else {
        onUpdateTactics(optimal.updatedTactics);
      }
      triggerFeedback(
        `Assistente Técnico IA ativado! ${optimal.summaryText} A escalação também será ajustada automaticamente antes de cada partida.`
      );
    } else {
      onUpdateTactics(nextTacticsDraft);
      triggerFeedback(
        'Escalação automática pré-jogo desativada. Você volta a ter controle 100% manual dos titulares.'
      );
    }
  };

  const handleSelectAssistantMode = (mode: AssistantLineupMode) => {
    soundEngine.playClick();
    const nextTacticsDraft: TacticalSettings = {
      ...club.tactics,
      autoLineupMode: mode,
    };

    if (autoEnabled && onApplyAssistantLineup) {
      const optimal = buildAssistantOptimalLineup(club, upcomingCompetition, nextTacticsDraft);
      onApplyAssistantLineup(optimal.updatedSquad, optimal.updatedTactics);
      triggerFeedback(`Critério alterado! ${optimal.summaryText}`);
    } else {
      onUpdateTactics(nextTacticsDraft);
    }
  };

  const handleApplyAssistantNow = () => {
    soundEngine.playClick();
    const optimal = buildAssistantOptimalLineup(club, upcomingCompetition, {
      ...club.tactics,
      autoLineupMode: activeMode,
    });
    if (onApplyAssistantLineup) {
      onApplyAssistantLineup(optimal.updatedSquad, optimal.updatedTactics);
      triggerFeedback(optimal.summaryText);
    } else {
      onUpdateTactics(optimal.updatedTactics);
    }
  };

  const handleToggleAutoMatchSubs = () => {
    soundEngine.playClick();
    const nextSubs = !autoSubsEnabled;
    onUpdateTactics({
      ...club.tactics,
      autoMatchSubsEnabled: nextSubs,
    });
    triggerFeedback(
      nextSubs
        ? 'Substituições Automáticas ativadas! No 2º tempo (58\'–84\'), o assistente trocará até 5 titulares cansados ou amarelados automaticamente.'
        : 'Substituições Automáticas desativadas. As trocas durante o jogo voltam a ser manuais.'
    );
  };

  const mentalities: { id: TacticalMentality; label: string; desc: string; icon: string }[] = [
    { id: 'Muito Defensivo', label: 'Retranca', desc: 'Linhas baixas, prioridade zero gol sofrido.', icon: '🛡️' },
    { id: 'Defensivo', label: 'Defensivo', desc: 'Cauteloso, explorando contragolpes rápidos.', icon: '🔒' },
    { id: 'Equilibrado', label: 'Equilibrado', desc: 'Equilíbrio entre controle e ataque posicional.', icon: '⚖️' },
    { id: 'Ofensivo', label: 'Ofensivo', desc: 'Pressão alta e linhas adiantadas no ataque.', icon: '⚔️' },
    { id: 'Pressão Total', label: 'Pressão Total', desc: 'Todos ao ataque, pressão sufocante.', icon: '🔥' },
  ];

  const markings: { id: MarkingStyle; label: string; desc: string }[] = [
    { id: 'Leve', label: 'Leve', desc: 'Evita cartões e faltas perigosas na área.' },
    { id: 'Normal', label: 'Normal', desc: 'Marcação equilibrada por zona e homem a homem.' },
    { id: 'Pesada', label: 'Pesada', desc: 'Rouba mais bolas, porém com risco de amarelos e faltas.' },
  ];

  const passings: { id: PassingStyle; label: string; desc: string }[] = [
    { id: 'Curto (Posse)', label: 'Curto (Posse de Bola)', desc: 'Tiki-taka, valorização da posse e construção paciente.' },
    { id: 'Misto', label: 'Misto', desc: 'Combinação dinâmica de passes curtos e infiltrações.' },
    { id: 'Longo (Contra-ataque)', label: 'Longo (Contra-ataque)', desc: 'Bolas diretas nas costas da zaga adversária.' },
  ];

  const applyFormationWithLineupFit = (
    formation: FormationType,
    extraPatch?: Partial<TacticalSettings>
  ) => {
    const nextTacticsDraft: TacticalSettings = {
      ...club.tactics,
      ...extraPatch,
      formation,
    };
    const formationChanged = club.tactics.formation !== formation;
    if (formationChanged && onApplyAssistantLineup) {
      const optimal = buildAssistantOptimalLineup(club, upcomingCompetition, nextTacticsDraft);
      onApplyAssistantLineup(optimal.updatedSquad, optimal.updatedTactics);
    } else {
      onUpdateTactics(nextTacticsDraft);
    }
  };

  const upcomingCompLabel = upcomingCompetition
    ? COMPETITIONS_CATALOG[upcomingCompetition]?.shortName || 'Próximo Jogo'
    : 'Próximo Jogo';

  return (
    <div className="space-y-4">
      {/* Compact Collapsible Bar: Opponent Scouting Tips, Saved Presets & AI Assistant */}
      <div className="obsidian-panel rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowAdviceDrawer((prev) => !prev);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap ${
              showAdviceDrawer
                ? 'bg-[#7ee259] text-[#081206] border-[#7ee259]'
                : 'bg-[#090b0f] text-slate-200 border-white/[0.08] hover:border-white/20'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Dicas p/ {upcomingOpponentName || 'Próximo Jogo'}</span>
            {showAdviceDrawer ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {(onSaveTacticalPreset || onLoadTacticalPreset) && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowPresetsDrawer((prev) => !prev);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap ${
                showPresetsDrawer
                  ? 'bg-[#7ee259] text-[#081206] border-[#7ee259]'
                  : 'bg-[#090b0f] text-slate-200 border-white/[0.08] hover:border-white/20'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Perfis Salvos ({(club.tacticalPresets || []).length}/3)</span>
              {showPresetsDrawer ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowAutoLineupDrawer((prev) => !prev);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap ${
              showAutoLineupDrawer
                ? 'bg-[#7ee259] text-[#081206] border-[#7ee259]'
                : autoEnabled || autoSubsEnabled
                ? 'bg-[#7ee259]/10 text-[#7ee259] border-[#7ee259]/35'
                : 'bg-[#090b0f] text-slate-200 border-white/[0.08] hover:border-white/20'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>
              Assistente IA {autoEnabled ? '· Auto-XI' : ''}{autoSubsEnabled ? ' · Auto-Subs' : ''}
            </span>
            {showAutoLineupDrawer ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        <button
          type="button"
          onClick={handleApplyAssistantNow}
          className="px-3 py-1.5 rounded-lg bg-[#7ee259] hover:bg-[#8fea6c] text-[#081206] text-xs font-black flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Escalar Melhor XI</span>
        </button>
      </div>

      {/* Collapsible 1: Assistant Coach Pre-Match Opponent Scouting & Tactical Tips */}
      {showAdviceDrawer && (
        <AssistantTacticsAdviceCard
          userClub={club}
          opponentClub={upcomingOpponentClub}
          upcomingFixture={upcomingFixture}
          allFixtures={allFixtures}
          rivalryName={upcomingRivalryName}
          onApplyFormation={(formation) => applyFormationWithLineupFit(formation)}
          onApplyPlayStyle={(passing, mentality) =>
            onUpdateTactics({
              ...club.tactics,
              passing,
              mentality,
            })
          }
          onApplyDefensivePosture={(marking, mentality) =>
            onUpdateTactics({
              ...club.tactics,
              marking,
              mentality,
            })
          }
          onApplyFullPlan={(plan) =>
            applyFormationWithLineupFit(plan.formation, {
              passing: plan.passing,
              mentality: plan.mentality,
              marking: plan.marking,
            })
          }
        />
      )}

      {/* Collapsible 2: 3 Saved Tactical Presets */}
      {showPresetsDrawer && (onSaveTacticalPreset || onLoadTacticalPreset) && (
        <section className="obsidian-panel rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
            <div className="flex items-center gap-2.5">
              <Bookmark className="w-5 h-5 text-[#7ee259] shrink-0" />
              <div>
                <h2 className="text-base font-bold text-white">
                  Perfis Táticos Salvos (3 Esquemas Prontos)
                </h2>
                <p className="text-xs text-slate-400">
                  Salve formação, postura, batedores e os 11 titulares atuais para alternar com 1 clique.
                </p>
              </div>
            </div>
            {presetFeedback && (
              <span className="text-xs font-semibold text-[#7ee259] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{presetFeedback}</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {([0, 1, 2] as const).map((slotIdx) => {
              const savedPreset = (club.tacticalPresets || []).find((p) => p.slotIndex === slotIdx);
              return (
                <div
                  key={slotIdx}
                  className={`p-3.5 rounded-xl border flex flex-col justify-between gap-3 ${
                    savedPreset
                      ? 'bg-white/[0.03] border-[#7ee259]/30'
                      : 'bg-[#090b0f] border-white/[0.06]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono font-bold text-[#7ee259]">Perfil 0{slotIdx + 1}</span>
                      <span className="text-slate-500">
                        {savedPreset ? `${savedPreset.formation} · ${savedPreset.mentality}` : 'Vazio'}
                      </span>
                    </div>

                    <input
                      type="text"
                      value={presetNames[slotIdx]}
                      onChange={(e) =>
                        setPresetNames((prev) => ({ ...prev, [slotIdx]: e.target.value }))
                      }
                      maxLength={28}
                      placeholder={DEFAULT_PRESET_NAMES[slotIdx]}
                      className="w-full bg-[#090b0f] border border-white/[0.08] rounded-lg px-2.5 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-[#7ee259]"
                    />

                    {savedPreset ? (
                      <div className="text-[11px] text-slate-400 leading-snug">
                        Passe: <strong className="text-slate-200">{savedPreset.passing}</strong> · Marcação:{' '}
                        <strong className="text-slate-200">{savedPreset.marking}</strong>
                        <span className="block text-slate-500 mt-0.5 tabular-nums">
                          {savedPreset.starterIds.length} titulares salvos
                          {savedPreset.savedAtLabel ? ` · ${savedPreset.savedAtLabel}` : ''}
                        </span>
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-500">
                        Salve sua tática e escalação atual neste espaço para reutilizar rapidamente.
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    {onSaveTacticalPreset && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          const cleanName =
                            presetNames[slotIdx].trim() || DEFAULT_PRESET_NAMES[slotIdx];
                          const newPreset: TacticalPreset = {
                            slotIndex: slotIdx,
                            name: cleanName,
                            formation: club.tactics.formation,
                            mentality: club.tactics.mentality,
                            marking: club.tactics.marking,
                            passing: club.tactics.passing,
                            captainId: club.tactics.captainId,
                            penaltyTakerId: club.tactics.penaltyTakerId,
                            freekickTakerId: club.tactics.freekickTakerId,
                            cornerTakerId: club.tactics.cornerTakerId,
                            cornerRoutine: club.tactics.cornerRoutine,
                            freekickRoutine: club.tactics.freekickRoutine,
                            starterIds: starters.map((p) => p.id),
                            savedAtLabel: new Date().toLocaleTimeString('pt-BR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            }),
                          };
                          onSaveTacticalPreset(newPreset);
                          setPresetFeedback(`Perfil "${cleanName}" salvo com sucesso!`);
                          setTimeout(() => setPresetFeedback(null), 3500);
                        }}
                        className="flex-1 py-2 px-2.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.10] border border-white/[0.08] text-xs font-bold text-slate-200 flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                      >
                        <Save className="w-3.5 h-3.5 text-[#7ee259]" />
                        <span>{savedPreset ? 'Atualizar' : 'Salvar Atual'}</span>
                      </button>
                    )}

                    {savedPreset && onLoadTacticalPreset && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onLoadTacticalPreset(savedPreset);
                          setPresetFeedback(
                            `Perfil "${savedPreset.name}" (${savedPreset.formation}) aplicado!`
                          );
                          setTimeout(() => setPresetFeedback(null), 3500);
                        }}
                        className="flex-1 py-2 px-2.5 rounded-lg bg-[#7ee259] hover:bg-[#8fea6c] text-[#081206] font-black text-xs whitespace-nowrap cursor-pointer transition-colors"
                      >
                        Aplicar
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Collapsible 3: AI Assistant Coach Pre-Match Auto-Lineup Card */}
      {showAutoLineupDrawer && (
      <div
        className={`obsidian-panel rounded-2xl p-5 transition-colors ${
          autoEnabled ? '!border-[#7ee259]/40' : ''
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.06] pb-4">
          <div className="flex items-start gap-3 max-w-2xl">
            <div
              className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                autoEnabled
                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-400'
                  : 'bg-sky-500/10 border-sky-500/30 text-sky-400'
              }`}
            >
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-white">
                  Assistente Técnico IA · Escalação Automática Pré-Jogo
                </h2>
                <span
                  className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded border ${
                    autoEnabled
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-slate-900 text-slate-400 border-slate-700'
                  }`}
                >
                  {autoEnabled ? 'Ativo antes de cada jogo' : 'Manual'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Quando ativado, o auxiliar técnico analisa automaticamente a{' '}
                <strong className="text-slate-200">forma física (condição %)</strong>, o{' '}
                <strong className="text-slate-200">Overall</strong>, lesões e suspensões para
                escalar os 11 titulares ideais, os 11 reservas do banco e os cobradores no esquema{' '}
                <strong className="text-sky-300 font-mono">{club.tactics.formation}</strong> antes
                de cada partida.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleApplyAssistantNow}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-sky-500/40 text-xs font-bold text-sky-300 transition-colors cursor-pointer whitespace-nowrap"
              title="Pedir para o Assistente Técnico IA montar a melhor escalação imediatamente"
            >
              <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              <span>Escalar Melhor Time Agora</span>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={autoEnabled}
              onClick={handleToggleAutoAssistant}
              className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                autoEnabled
                  ? 'bg-emerald-950/60 border-emerald-400/60 text-emerald-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-600'
              }`}
            >
              <span>Auto-Escalar Pré-Jogo</span>
              <span
                className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                  autoEnabled ? 'bg-emerald-400 justify-end' : 'bg-slate-700 justify-start'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-slate-950 shadow-sm block" />
              </span>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={autoSubsEnabled}
              onClick={handleToggleAutoMatchSubs}
              title="Permite ao auxiliar realizar automaticamente até 5 substituições no 2º tempo (58'–84') para atletas desgastados, lesionados ou amarelados"
              className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                autoSubsEnabled
                  ? 'bg-sky-950/60 border-sky-400/60 text-sky-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-600'
              }`}
            >
              <span>Auto-Subs 2º Tempo</span>
              <span
                className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                  autoSubsEnabled ? 'bg-sky-400 justify-end' : 'bg-slate-700 justify-start'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-slate-950 shadow-sm block" />
              </span>
            </button>
          </div>
        </div>

        {/* Assistant Priority Criterion Selector */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          {assistantModes.map((modeOpt) => {
            const isSelected = activeMode === modeOpt.id;
            return (
              <button
                key={modeOpt.id}
                type="button"
                onClick={() => handleSelectAssistantMode(modeOpt.id)}
                className={`p-3 rounded-xl text-left border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-sky-950/50 border-sky-400 ring-1 ring-sky-400/30'
                    : 'bg-slate-900/60 border-slate-800 hover:bg-slate-900 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-bold ${
                      isSelected ? 'text-sky-300' : 'text-white'
                    }`}
                  >
                    {modeOpt.label}
                  </span>
                  {isSelected && (
                    <span className="text-[10px] font-black uppercase tracking-wider text-sky-400">
                      Selecionado
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{modeOpt.desc}</p>
              </button>
            );
          })}
        </div>

        {/* Live Assistant Readiness Report */}
        <div className="mt-4 bg-slate-900/75 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs tabular-nums">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-slate-300">
            <span className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span>
                XI Ideal ({upcomingCompLabel}
                {upcomingOpponentName ? ` vs ${upcomingOpponentName}` : ''}):{' '}
                <strong className="text-sky-300 font-mono">OVR {assistantPreview.avgOverall}</strong>
              </span>
            </span>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="flex items-center gap-1.5">
              <HeartPulse className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>
                Forma Física Média:{' '}
                <strong
                  className={`font-mono ${
                    assistantPreview.avgCondition >= 80
                      ? 'text-emerald-300'
                      : assistantPreview.avgCondition >= 68
                      ? 'text-amber-300'
                      : 'text-rose-300'
                  }`}
                >
                  {assistantPreview.avgCondition}%
                </strong>
              </span>
            </span>
            {assistantPreview.unavailableCount > 0 && (
              <>
                <span className="text-slate-600" aria-hidden="true">
                  ·
                </span>
                <span className="text-amber-300">
                  Desfalques (DM/Susp.): <strong>{assistantPreview.unavailableCount}</strong>
                </span>
              </>
            )}
            {assistantPreview.restedFatiguedNames.length > 0 && (
              <>
                <span className="text-slate-600" aria-hidden="true">
                  ·
                </span>
                <span className="text-sky-200">
                  Poupados por desgaste:{' '}
                  <strong>{assistantPreview.restedFatiguedNames.slice(0, 3).join(', ')}</strong>
                </span>
              </>
            )}
          </div>

          <span
            className={`text-[11px] font-semibold ${
              assistantPreview.startersChangedCount === 0 ? 'text-emerald-400' : 'text-amber-300'
            }`}
          >
            {assistantPreview.startersChangedCount === 0
              ? 'Time atual já está na melhor formação'
              : `${assistantPreview.startersChangedCount} ${
                  assistantPreview.startersChangedCount === 1
                    ? 'mudança recomendada'
                    : 'mudanças recomendadas'
                } pelo Assistente`}
          </span>
        </div>

        {assistantFeedback && (
          <div className="mt-3 px-3.5 py-2.5 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-xs text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{assistantFeedback}</span>
          </div>
        )}
      </div>
      )}

      {assistantFeedback && !showAutoLineupDrawer && (
        <div className="px-3.5 py-2.5 rounded-xl bg-[#7ee259]/10 border border-[#7ee259]/35 text-xs text-[#7ee259] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{assistantFeedback}</span>
        </div>
      )}

      {/* Formation & Mentality Selector */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 shadow-xl space-y-5">
        {/* Quick Formation Picker */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 border-b border-slate-800 pb-2.5">
            <h2 className="text-base font-bold text-white">Esquema Tático (Formação)</h2>
            <span className="text-xs text-slate-400">
              Ativa: <strong className="text-sky-300 font-mono">{club.tactics.formation}</strong>
            </span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-7 gap-2">
            {ALL_TACTICAL_FORMATIONS.map((fmt) => {
              const isSelected = club.tactics.formation === fmt;
              return (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    applyFormationWithLineupFit(fmt);
                  }}
                  className={`py-2 px-3 rounded-lg border text-xs font-mono font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-sky-950/60 border-sky-400 text-sky-300'
                      : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-900 hover:border-slate-700'
                  }`}
                >
                  {fmt}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-3">
            <Zap className="w-5 h-5 text-sky-400" />
            <h2 className="text-base font-bold text-white">Postura Tática (Mentalidade da Equipe)</h2>
          </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          {mentalities.map((m) => {
            const isSelected = club.tactics.mentality === m.id;
            return (
              <button
                key={m.id}
                onClick={() => {
                  soundEngine.playClick();
                  onUpdateTactics({ ...club.tactics, mentality: m.id });
                }}
                className={`p-3.5 rounded-xl text-left border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-sky-950/60 border-sky-400 ring-2 ring-sky-400/30 shadow-lg shadow-sky-950/50'
                    : 'bg-slate-900/60 border-slate-800 hover:bg-slate-900 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="text-2xl mb-1">{m.icon}</div>
                  <h4 className={`text-sm font-bold ${isSelected ? 'text-sky-300' : 'text-white'}`}>
                    {m.label}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                    {m.desc}
                  </p>
                </div>
                {isSelected && (
                  <span className="mt-2 text-[10px] font-black uppercase tracking-wider text-sky-400">
                    Ativo
                  </span>
                )}
              </button>
            );
          })}
        </div>
        </div>
      </div>

      {/* Marking & Passing Style in 2 Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Marking Style */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
          <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-3">
            <Shield className="w-5 h-5 text-sky-400" />
            <h2 className="text-base font-bold text-white">Estilo de Marcação</h2>
          </div>

          <div className="space-y-3">
            {markings.map((mk) => {
              const isSelected = club.tactics.marking === mk.id;
              return (
                <div
                  key={mk.id}
                  onClick={() => {
                    soundEngine.playClick();
                    onUpdateTactics({ ...club.tactics, marking: mk.id });
                  }}
                  className={`p-3 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-sky-950/40 border-sky-500 ring-1 ring-sky-500'
                      : 'bg-slate-800/50 border-slate-700/60 hover:bg-slate-800'
                  }`}
                >
                  <div>
                    <h4 className={`text-sm font-bold ${isSelected ? 'text-sky-400' : 'text-white'}`}>
                      {mk.label}
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5">{mk.desc}</p>
                  </div>
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? 'border-sky-400 bg-sky-400' : 'border-slate-500'}`}>
                    {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Passing Style */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
          <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-3">
            <Target className="w-5 h-5 text-teal-400" />
            <h2 className="text-base font-bold text-white">Estilo de Passe</h2>
          </div>

          <div className="space-y-3">
            {passings.map((ps) => {
              const isSelected = club.tactics.passing === ps.id;
              return (
                <div
                  key={ps.id}
                  onClick={() => {
                    soundEngine.playClick();
                    onUpdateTactics({ ...club.tactics, passing: ps.id });
                  }}
                  className={`p-3 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-teal-950/40 border-teal-500 ring-1 ring-teal-500'
                      : 'bg-slate-800/50 border-slate-700/60 hover:bg-slate-800'
                  }`}
                >
                  <div>
                    <h4 className={`text-sm font-bold ${isSelected ? 'text-teal-400' : 'text-white'}`}>
                      {ps.label}
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5">{ps.desc}</p>
                  </div>
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? 'border-teal-400 bg-teal-400' : 'border-slate-500'}`}>
                    {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Set-Piece Takers (Cobradores & Capitão) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Crosshair className="w-5 h-5 text-rose-400" />
            <div>
              <h2 className="text-base font-bold text-white">Batedores Oficiais & Liderança em Campo</h2>
              <p className="text-xs text-slate-400">
                Impactam diretamente pênaltis no tempo normal, faltas perigosas, assistências de escanteio e resiliência nos minutos finais.
              </p>
            </div>
          </div>

          {starters.length > 0 && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                const optimal = pickOptimalSetPieceTakers(starters);
                onUpdateTactics({
                  ...club.tactics,
                  ...optimal,
                });
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-sky-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Wand2 className="w-3.5 h-3.5 text-sky-400" />
              <span>Sugerir Cobradores Ideais</span>
            </button>
          )}
        </div>

        {/* Live Tactical Impact Readout */}
        {(() => {
          const summary = computeSetPieceTacticalSummary(club);
          return (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4 bg-slate-950/70 border border-slate-800 rounded-lg p-3 tabular-nums">
              <div>
                <div className="text-[11px] text-slate-400">Conversão de Pênaltis</div>
                <div className="text-base font-bold text-rose-400 mt-0.5">{summary.penaltyConversionPct}%</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Ameaça em Faltas</div>
                <div className="text-base font-bold text-sky-400 mt-0.5">{summary.freekickDangerPct}%</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Precisão nos Escanteios</div>
                <div className="text-base font-bold text-emerald-400 mt-0.5">{summary.cornerAccuracyPct}%</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Aura de Liderança</div>
                <div className="text-sm font-bold text-amber-300 mt-0.5 truncate">
                  {summary.leadershipAuraLabel} · +{summary.leadershipBonusPct}%
                </div>
              </div>
            </div>
          );
        })()}

        {/* Row 1: Captain, Vice-Captain, Penalties */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4 tabular-nums">
          {/* Captain */}
          <div className="bg-slate-800/60 p-3 rounded-lg border border-slate-700/60">
            <label className="text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between gap-1.5">
              <span className="flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-amber-400" />
                <span>Capitão (©)</span>
              </span>
              <span className="text-[11px] font-mono text-amber-300">
                LÍD{' '}
                {(() => {
                  const sel =
                    starters.find((p) => p.id === club.tactics.captainId) || starters[0];
                  return sel ? computeCaptainLeadershipScore(sel) : '--';
                })()}
              </span>
            </label>
            <select
              value={club.tactics.captainId || starters[0]?.id || ''}
              onChange={(e) => {
                soundEngine.playClick();
                onUpdateTactics({ ...club.tactics, captainId: e.target.value });
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
            >
              {[...starters]
                .sort((a, b) => computeCaptainLeadershipScore(b) - computeCaptainLeadershipScore(a))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.squadNumber} {p.name} ({p.detailedRole} · LÍD {computeCaptainLeadershipScore(p)})
                  </option>
                ))}
            </select>
            <p className="text-[11px] text-slate-400 mt-1.5">
              Segura pressão emocional após os 75&apos; e lidera o vestiário.
            </p>
          </div>

          {/* Vice-Captain */}
          <div className="bg-slate-800/60 p-3 rounded-lg border border-slate-700/60">
            <label className="text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between gap-1.5">
              <span className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-amber-200" />
                <span>Vice-Capitão</span>
              </span>
              <span className="text-[11px] font-mono text-amber-200">
                LÍD{' '}
                {(() => {
                  const sel =
                    club.squad.find((p) => p.id === club.tactics.viceCaptainId) ||
                    starters.find((p) => p.id !== club.tactics.captainId) ||
                    starters[0];
                  return sel ? computeCaptainLeadershipScore(sel) : '--';
                })()}
              </span>
            </label>
            <select
              value={
                club.tactics.viceCaptainId ||
                starters.find((p) => p.id !== club.tactics.captainId)?.id ||
                starters[0]?.id ||
                ''
              }
              onChange={(e) => {
                soundEngine.playClick();
                onUpdateTactics({ ...club.tactics, viceCaptainId: e.target.value });
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-300"
            >
              {[...starters]
                .sort((a, b) => computeCaptainLeadershipScore(b) - computeCaptainLeadershipScore(a))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.squadNumber} {p.name} ({p.detailedRole} · LÍD {computeCaptainLeadershipScore(p)})
                  </option>
                ))}
            </select>
            <p className="text-[11px] text-slate-400 mt-1.5">
              Assume a braçadeira automaticamente se o capitão sair ou descansar.
            </p>
          </div>

          {/* Penalty */}
          <div className="bg-slate-800/60 p-3 rounded-lg border border-slate-700/60">
            <label className="text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between gap-1.5">
              <span className="flex items-center gap-1.5">
                <Crosshair className="w-3.5 h-3.5 text-rose-400" />
                <span>Pênaltis</span>
              </span>
              <span className="text-[11px] font-mono text-rose-300">
                PEN{' '}
                {(() => {
                  const sel =
                    starters.find((p) => p.id === club.tactics.penaltyTakerId) ||
                    starters.find((p) => p.position === 'FW') ||
                    starters[0];
                  return sel ? computePenaltySkillScore(sel) : '--';
                })()}
              </span>
            </label>
            <select
              value={club.tactics.penaltyTakerId || starters.find(p => p.position === 'FW')?.id || starters[0]?.id || ''}
              onChange={(e) => {
                soundEngine.playClick();
                onUpdateTactics({ ...club.tactics, penaltyTakerId: e.target.value });
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-rose-400"
            >
              {[...starters]
                .sort((a, b) => computePenaltySkillScore(b) - computePenaltySkillScore(a))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.squadNumber} {p.name} ({p.detailedRole} · PEN {computePenaltySkillScore(p)})
                  </option>
                ))}
            </select>
            <p className="text-[11px] text-slate-400 mt-1.5">
              Cobra penalidades no tempo normal e abre disputas decisivas.
            </p>
          </div>
        </div>

        {/* Row 2: Direct FK, Long/Crossed FK, Left Corner, Right Corner */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          {/* Direct Free Kicks */}
          <div className="bg-slate-800/60 p-3 rounded-lg border border-slate-700/60">
            <label className="text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between gap-1.5">
              <span className="flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-sky-400" />
                <span>Faltas Diretas</span>
              </span>
              <span className="text-[11px] font-mono text-sky-300">
                FLT{' '}
                {(() => {
                  const sel =
                    starters.find((p) => p.id === club.tactics.freekickTakerId) ||
                    starters.find((p) => p.position === 'MF') ||
                    starters[0];
                  return sel ? computeFreekickSkillScore(sel) : '--';
                })()}
              </span>
            </label>
            <select
              value={club.tactics.freekickTakerId || starters.find(p => p.position === 'MF')?.id || starters[0]?.id || ''}
              onChange={(e) => {
                soundEngine.playClick();
                onUpdateTactics({ ...club.tactics, freekickTakerId: e.target.value });
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-400"
            >
              {[...starters]
                .sort((a, b) => computeFreekickSkillScore(b) - computeFreekickSkillScore(a))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.squadNumber} {p.name} ({p.detailedRole} · FLT {computeFreekickSkillScore(p)})
                  </option>
                ))}
            </select>
            <p className="text-[11px] text-slate-400 mt-1.5">
              Chutes frontais colocados perto da meia-lua.
            </p>
          </div>

          {/* Long / Crossed Free Kicks */}
          <div className="bg-slate-800/60 p-3 rounded-lg border border-slate-700/60">
            <label className="text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between gap-1.5">
              <span className="flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-cyan-400" />
                <span>Faltas Longas</span>
              </span>
              <span className="text-[11px] font-mono text-cyan-300">
                CRZ{' '}
                {(() => {
                  const sel =
                    starters.find((p) => p.id === club.tactics.freekickLongTakerId) ||
                    starters.find((p) => p.id === club.tactics.freekickTakerId) ||
                    starters[0];
                  return sel ? computeCornerSkillScore(sel) : '--';
                })()}
              </span>
            </label>
            <select
              value={
                club.tactics.freekickLongTakerId ||
                club.tactics.freekickTakerId ||
                starters[0]?.id ||
                ''
              }
              onChange={(e) => {
                soundEngine.playClick();
                onUpdateTactics({ ...club.tactics, freekickLongTakerId: e.target.value });
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              {[...starters]
                .sort((a, b) => computeCornerSkillScore(b) - computeCornerSkillScore(a))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.squadNumber} {p.name} ({p.detailedRole} · CRZ {computeCornerSkillScore(p)})
                  </option>
                ))}
            </select>
            <p className="text-[11px] text-slate-400 mt-1.5">
              Levantamentos na área em faltas laterais e intermediárias.
            </p>
          </div>

          {/* Left Corner */}
          <div className="bg-slate-800/60 p-3 rounded-lg border border-slate-700/60">
            <label className="text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between gap-1.5">
              <span className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-emerald-400" />
                <span>Escanteio Esquerdo</span>
              </span>
              <span className="text-[11px] font-mono text-emerald-300">
                ESC{' '}
                {(() => {
                  const sel =
                    starters.find((p) => p.id === club.tactics.cornerLeftTakerId) ||
                    starters.find((p) => p.id === club.tactics.cornerTakerId) ||
                    starters[0];
                  return sel ? computeCornerSkillScore(sel) : '--';
                })()}
              </span>
            </label>
            <select
              value={
                club.tactics.cornerLeftTakerId ||
                club.tactics.cornerTakerId ||
                starters.find((p) => p.position === 'MF' || p.detailedRole === 'LAT')?.id ||
                starters[0]?.id ||
                ''
              }
              onChange={(e) => {
                soundEngine.playClick();
                onUpdateTactics({
                  ...club.tactics,
                  cornerLeftTakerId: e.target.value,
                  cornerTakerId: e.target.value,
                });
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-400"
            >
              {[...starters]
                .sort((a, b) => computeCornerSkillScore(b) - computeCornerSkillScore(a))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.squadNumber} {p.name} ({p.detailedRole} · ESC {computeCornerSkillScore(p)})
                  </option>
                ))}
            </select>
            <p className="text-[11px] text-slate-400 mt-1.5">
              Bolas fechadas ou abertas a partir da bandeira esquerda.
            </p>
          </div>

          {/* Right Corner */}
          <div className="bg-slate-800/60 p-3 rounded-lg border border-slate-700/60">
            <label className="text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between gap-1.5">
              <span className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-teal-400" />
                <span>Escanteio Direito</span>
              </span>
              <span className="text-[11px] font-mono text-teal-300">
                ESC{' '}
                {(() => {
                  const sel =
                    starters.find((p) => p.id === club.tactics.cornerRightTakerId) ||
                    starters.find((p) => p.id === club.tactics.cornerTakerId) ||
                    starters[0];
                  return sel ? computeCornerSkillScore(sel) : '--';
                })()}
              </span>
            </label>
            <select
              value={
                club.tactics.cornerRightTakerId ||
                club.tactics.cornerTakerId ||
                starters.find((p) => p.position === 'MF' || p.detailedRole === 'LAT')?.id ||
                starters[0]?.id ||
                ''
              }
              onChange={(e) => {
                soundEngine.playClick();
                onUpdateTactics({ ...club.tactics, cornerRightTakerId: e.target.value });
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-teal-400"
            >
              {[...starters]
                .sort((a, b) => computeCornerSkillScore(b) - computeCornerSkillScore(a))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.squadNumber} {p.name} ({p.detailedRole} · ESC {computeCornerSkillScore(p)})
                  </option>
                ))}
            </select>
            <p className="text-[11px] text-slate-400 mt-1.5">
              Cruzamentos precisos buscando os cabeceadores na segunda trave.
            </p>
          </div>
        </div>

        {/* Routines: Escanteios & Faltas Ensaiadas */}
        <div className="mt-5 pt-4 border-t border-slate-800 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3.5">
            <div className="text-xs font-bold text-white mb-2">
              Jogada Ensaiada de Escanteio
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  {
                    id: 'PRIMEIRO_PAU',
                    label: '1º Pau (Desvio Rápido)',
                    desc: 'Ataque curto na primeira trave para zagueiros velozes.',
                  },
                  {
                    id: 'SEGUNDO_PAU',
                    label: '2º Pau (Bola Aérea)',
                    desc: 'Cruzamento aberto buscando cabeceadores altos.',
                  },
                  {
                    id: 'CURTO_ENSAIADO',
                    label: 'Curto & Triangulação',
                    desc: 'Tabela curta para infiltrar ou finalizar da entrada da área.',
                  },
                ] as { id: CornerRoutineType; label: string; desc: string }[]
              ).map((rt) => {
                const active = (club.tactics.cornerRoutine || 'SEGUNDO_PAU') === rt.id;
                return (
                  <button
                    key={rt.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onUpdateTactics({ ...club.tactics, cornerRoutine: rt.id });
                    }}
                    className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-950/50 border-emerald-400 text-emerald-200'
                        : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-bold">{rt.label}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5 leading-snug">{rt.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3.5">
            <div className="text-xs font-bold text-white mb-2">
              Rotina de Faltas Ofensivas
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  {
                    id: 'DIRETO_BARREIRA',
                    label: 'Batida Direta ao Gol',
                    desc: 'Prioriza finalização colocada ou forte sobre a barreira.',
                  },
                  {
                    id: 'CHUVEIRO_AREA',
                    label: 'Alçar na Área',
                    desc: 'Bola levantada buscando desvio de cabeça na pequena área.',
                  },
                  {
                    id: 'JOGADA_ENSAIADA',
                    label: 'Passe Ensaiado',
                    desc: 'Rolada curta tirando a barreira para chute limpo.',
                  },
                ] as { id: FreekickRoutineType; label: string; desc: string }[]
              ).map((rt) => {
                const active = (club.tactics.freekickRoutine || 'DIRETO_BARREIRA') === rt.id;
                return (
                  <button
                    key={rt.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onUpdateTactics({ ...club.tactics, freekickRoutine: rt.id });
                    }}
                    className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-sky-950/50 border-sky-400 text-sky-200'
                        : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-bold">{rt.label}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5 leading-snug">{rt.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Custom Set-Piece Box Assignments (Connected directly to 2D Match Engine) */}
        {starters.length >= 6 && (() => {
          const outfieldStarters = starters.filter(
            (p) => p.position !== 'GK' && p.id !== club.tactics.cornerTakerId
          );
          const currentAssign = club.tactics.setPieceAssignments || {
            boxAttackersIds: outfieldStarters
              .filter((p) => p.detailedRole === 'ZAG' || p.detailedRole === 'ATA')
              .slice(0, 4)
              .map((p) => p.id),
            edgeOfBoxIds: outfieldStarters
              .filter((p) => p.detailedRole === 'MEI' || p.detailedRole === 'VOL')
              .slice(0, 2)
              .map((p) => p.id),
            stayBackIds: outfieldStarters
              .filter((p) => p.detailedRole === 'LAT')
              .slice(0, 2)
              .map((p) => p.id),
          };

          const cyclePlayerZone = (playerId: string) => {
            soundEngine.playClick();
            const inBox = currentAssign.boxAttackersIds.includes(playerId);
            const inEdge = currentAssign.edgeOfBoxIds.includes(playerId);
            const inStay = currentAssign.stayBackIds.includes(playerId);

            let nextBox = currentAssign.boxAttackersIds.filter((id) => id !== playerId);
            let nextEdge = currentAssign.edgeOfBoxIds.filter((id) => id !== playerId);
            let nextStay = currentAssign.stayBackIds.filter((id) => id !== playerId);

            if (!inBox && !inEdge && !inStay) {
              if (nextBox.length < 4) nextBox = [...nextBox, playerId];
              else if (nextEdge.length < 2) nextEdge = [...nextEdge, playerId];
              else if (nextStay.length < 2) nextStay = [...nextStay, playerId];
            } else if (inBox) {
              if (nextEdge.length < 2) nextEdge = [...nextEdge, playerId];
              else if (nextStay.length < 2) nextStay = [...nextStay, playerId];
            } else if (inEdge) {
              if (nextStay.length < 2) nextStay = [...nextStay, playerId];
            }
            // If was inStay, cycles to neutral/auto

            onUpdateTactics({
              ...club.tactics,
              aerialTargetIds: nextBox,
              setPieceAssignments: {
                boxAttackersIds: nextBox,
                edgeOfBoxIds: nextEdge,
                stayBackIds: nextStay,
              },
            });
          };

          const handleAutoAssignSetPiece = () => {
            soundEngine.playClick();
            const sortedForBox = [...outfieldStarters].sort((a, b) => {
              const score = (p: Player) =>
                (p.detailedRole === 'ZAG' ? 28 : p.detailedRole === 'ATA' ? 24 : p.detailedRole === 'VOL' ? 10 : 0) +
                p.overall;
              return score(b) - score(a);
            });
            const boxIds = sortedForBox.slice(0, 4).map((p) => p.id);
            const remaining = outfieldStarters.filter((p) => !boxIds.includes(p.id));
            const edgeIds = [...remaining]
              .sort((a, b) => (b.detailedRole === 'MEI' ? 20 : 0) + b.overall - ((a.detailedRole === 'MEI' ? 20 : 0) + a.overall))
              .slice(0, 2)
              .map((p) => p.id);
            const stayIds = remaining
              .filter((p) => !edgeIds.includes(p.id))
              .slice(0, 2)
              .map((p) => p.id);

            onUpdateTactics({
              ...club.tactics,
              aerialTargetIds: boxIds,
              setPieceAssignments: {
                boxAttackersIds: boxIds,
                edgeOfBoxIds: edgeIds,
                stayBackIds: stayIds,
              },
            });
          };

          return (
            <div className="mt-4 pt-4 border-t border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Bola Parada Personalizada · Funções na Área (Motor 2D)</span>
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Clique em cada titular para alternar entre <strong className="text-emerald-300">Na Área (até 4)</strong>,{' '}
                    <strong className="text-amber-300">Sobra / Entrada (até 2)</strong> e{' '}
                    <strong className="text-sky-300">Proteção (até 2)</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAutoAssignSetPiece}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-emerald-300 cursor-pointer transition-colors"
                >
                  Auto-Escalar Bola Parada
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
                {/* Interactive Mini-Box Tactical Diagram */}
                <div className="lg:col-span-5 bg-emerald-950/60 border border-emerald-800/60 rounded-xl p-3 relative overflow-hidden min-h-[168px]">
                  <svg viewBox="0 0 240 140" className="w-full h-full">
                    <rect x="6" y="6" width="228" height="128" rx="4" fill="#064e3b" stroke="#34d399" strokeOpacity="0.45" strokeWidth="1.5" />
                    {/* Penalty Box & 6-yard Box */}
                    <rect x="44" y="6" width="152" height="62" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.2" />
                    <rect x="86" y="6" width="68" height="24" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.2" />
                    {/* Goal */}
                    <rect x="104" y="2" width="32" height="5" fill="#ffffff" fillOpacity="0.7" />
                    {/* Corner arc & delivery curve */}
                    <path d="M 14 14 Q 82 28 122 34" fill="none" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="4 3" />
                    <circle cx="12" cy="12" r="3.5" fill="#fbbf24" />

                    {/* Zone Labels */}
                    <text x="120" y="54" textAnchor="middle" fill="#6ee7b7" fontSize="8" fontWeight="700" opacity="0.8">
                      NA ÁREA ({currentAssign.boxAttackersIds.length}/4)
                    </text>
                    <text x="120" y="88" textAnchor="middle" fill="#fcd34d" fontSize="8" fontWeight="700" opacity="0.8">
                      ENTRADA / SOBRA ({currentAssign.edgeOfBoxIds.length}/2)
                    </text>
                    <text x="120" y="122" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontWeight="700" opacity="0.8">
                      PROTEÇÃO ({currentAssign.stayBackIds.length}/2)
                    </text>

                    {/* Box Attackers */}
                    {currentAssign.boxAttackersIds.map((pid, idx) => {
                      const pl = starters.find((s) => s.id === pid);
                      const xs = [84, 108, 134, 156];
                      const ys = [30, 38, 30, 42];
                      return (
                        <g key={pid} transform={`translate(${xs[idx % 4]}, ${ys[idx % 4]})`}>
                          <circle r="8.5" fill="#10b981" stroke="#ffffff" strokeWidth="1.3" />
                          <text y="3" textAnchor="middle" fill="#022c22" fontSize="7.5" fontWeight="900">
                            {pl?.squadNumber || idx + 1}
                          </text>
                        </g>
                      );
                    })}

                    {/* Edge of Box */}
                    {currentAssign.edgeOfBoxIds.map((pid, idx) => {
                      const pl = starters.find((s) => s.id === pid);
                      const xs = [92, 148];
                      return (
                        <g key={pid} transform={`translate(${xs[idx % 2]}, 76)`}>
                          <circle r="8.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.3" />
                          <text y="3" textAnchor="middle" fill="#451a03" fontSize="7.5" fontWeight="900">
                            {pl?.squadNumber || idx + 1}
                          </text>
                        </g>
                      );
                    })}

                    {/* Stay Back */}
                    {currentAssign.stayBackIds.map((pid, idx) => {
                      const pl = starters.find((s) => s.id === pid);
                      const xs = [84, 156];
                      return (
                        <g key={pid} transform={`translate(${xs[idx % 2]}, 108)`}>
                          <circle r="8.5" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.3" />
                          <text y="3" textAnchor="middle" fill="#082f49" fontSize="7.5" fontWeight="900">
                            {pl?.squadNumber || idx + 1}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Clickable Outfield Starters Assignment Grid */}
                <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {outfieldStarters.map((pl) => {
                    const isBox = currentAssign.boxAttackersIds.includes(pl.id);
                    const isEdge = currentAssign.edgeOfBoxIds.includes(pl.id);
                    const isStay = currentAssign.stayBackIds.includes(pl.id);

                    const zoneLabel = isBox
                      ? 'Na Área'
                      : isEdge
                      ? 'Sobra'
                      : isStay
                      ? 'Proteção'
                      : 'Livre';
                    const zoneCls = isBox
                      ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-200'
                      : isEdge
                      ? 'bg-amber-950/60 border-amber-500/60 text-amber-200'
                      : isStay
                      ? 'bg-sky-950/60 border-sky-500/60 text-sky-200'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700';

                    return (
                      <button
                        key={pl.id}
                        type="button"
                        onClick={() => cyclePlayerZone(pl.id)}
                        className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${zoneCls}`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-bold truncate">
                            #{pl.squadNumber} {pl.name.split(' ')[0]}
                          </span>
                          <span className="font-mono text-[10px] opacity-80">{pl.detailedRole}</span>
                        </div>
                        <div className="text-[10px] font-semibold mt-0.5 opacity-90">
                          {zoneLabel}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}

        {/* 5-Shooter Official Penalty Shootout Order */}
        {starters.length >= 5 && (
          <div className="mt-4 pt-4 border-t border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div>
                <h3 className="text-xs font-bold text-white">
                  Ordem Oficial de Disputa de Pênaltis (1º ao 5º Cobrador)
                </h3>
                <p className="text-[11px] text-slate-400">
                  Usada automaticamente nas decisões por pênaltis em mata-matas e finais.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  const best5 = [...starters]
                    .sort((a, b) => computePenaltySkillScore(b) - computePenaltySkillScore(a))
                    .slice(0, 5)
                    .map((p) => p.id);
                  onUpdateTactics({
                    ...club.tactics,
                    penaltyTakerId: best5[0],
                    penaltyOrderIds: best5,
                  });
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-rose-300 cursor-pointer transition-colors"
              >
                Auto-Ordenar Top 5
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 tabular-nums">
              {[0, 1, 2, 3, 4].map((slotIdx) => {
                const defaultRanked = [...starters].sort(
                  (a, b) => computePenaltySkillScore(b) - computePenaltySkillScore(a)
                );
                const currentOrder =
                  club.tactics.penaltyOrderIds && club.tactics.penaltyOrderIds.length >= 5
                    ? club.tactics.penaltyOrderIds
                    : defaultRanked.slice(0, 5).map((p) => p.id);
                const selectedId =
                  currentOrder[slotIdx] || defaultRanked[slotIdx]?.id || starters[0]?.id || '';

                return (
                  <div
                    key={slotIdx}
                    className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5"
                  >
                    <div className="text-[10px] font-mono font-bold text-rose-300 mb-1">
                      {slotIdx + 1}º Cobrador
                    </div>
                    <select
                      value={selectedId}
                      onChange={(e) => {
                        soundEngine.playClick();
                        const newId = e.target.value;
                        const nextOrder = [...currentOrder];
                        const duplicateIdx = nextOrder.findIndex(
                          (id, idx) => id === newId && idx !== slotIdx
                        );
                        if (duplicateIdx !== -1) {
                          nextOrder[duplicateIdx] = nextOrder[slotIdx];
                        }
                        nextOrder[slotIdx] = newId;
                        onUpdateTactics({
                          ...club.tactics,
                          penaltyTakerId: slotIdx === 0 ? newId : club.tactics.penaltyTakerId,
                          penaltyOrderIds: nextOrder,
                        });
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-white focus:outline-none focus:border-rose-400"
                    >
                      {defaultRanked.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} (PEN {computePenaltySkillScore(p)})
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Individual Player Tactical Instructions */}
        {starters.length > 0 && (
          <div className="mt-5 pt-5 border-t border-slate-800 space-y-4">
            {(() => {
              const instImpact = computeClubInstructionsImpact(club);
              const posOrder: Record<string, number> = { GK: 0, DF: 1, MF: 2, FW: 3 };
              const orderedStarters = [...starters].sort(
                (a, b) =>
                  (posOrder[a.position] ?? 4) - (posOrder[b.position] ?? 4) ||
                  b.overall - a.overall
              );
              const fmtDelta = (v: number) => (v > 0 ? `+${v.toFixed(1)}` : v < 0 ? v.toFixed(1) : '0.0');

              return (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-black text-white flex items-center gap-2">
                        <Crosshair className="w-4 h-4 text-sky-400" />
                        <span>Instruções Individuais por Jogador</span>
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Defina ordens específicas para cada titular em campo — refletidas diretamente na posse, defesa, ataque e desgaste do simulador 2D.
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1.5 font-mono tabular-nums">
                        <span className={instImpact.attackDelta > 0 ? 'text-emerald-400 font-bold' : instImpact.attackDelta < 0 ? 'text-rose-400 font-bold' : 'text-slate-400'}>
                          Ataque {fmtDelta(instImpact.attackDelta)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={instImpact.midfieldDelta > 0 ? 'text-sky-400 font-bold' : instImpact.midfieldDelta < 0 ? 'text-rose-400 font-bold' : 'text-slate-400'}>
                          Meio {fmtDelta(instImpact.midfieldDelta)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={instImpact.defenseDelta > 0 ? 'text-amber-300 font-bold' : instImpact.defenseDelta < 0 ? 'text-rose-400 font-bold' : 'text-slate-400'}>
                          Defesa {fmtDelta(instImpact.defenseDelta)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          Desgaste {Math.round(instImpact.averageFatigueMultiplier * 100)}%
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{instImpact.activeCount}/11 ordens ativas</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onUpdateTactics({
                            ...club.tactics,
                            playerInstructions: buildRecommendedPlayerInstructions(club),
                          });
                        }}
                        className="px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/35 text-xs font-bold text-sky-300 cursor-pointer transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
                      >
                        <Wand2 className="w-3.5 h-3.5" />
                        <span>Sugerir por Mentalidade</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onUpdateTactics({
                            ...club.tactics,
                            playerInstructions: {},
                          });
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 cursor-pointer transition-colors whitespace-nowrap shrink-0"
                      >
                        Resetar Padrão
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {orderedStarters.map((player) => {
                      const currentInst = getPlayerInstruction(club.tactics, player.id);
                      const instMeta = PLAYER_INSTRUCTIONS_CATALOG[currentInst];
                      const allowed = getAllowedInstructionsForPosition(player.position);
                      const isCustom = currentInst !== 'PADRAO';

                      return (
                        <div
                          key={player.id}
                          className={`rounded-xl p-3 border transition-colors ${
                            isCustom
                              ? 'bg-slate-900/90 border-sky-500/40'
                              : 'bg-slate-950/60 border-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 text-xs">
                                <span className="font-mono font-bold text-slate-400">
                                  {player.detailedRole}
                                </span>
                                <span className="font-bold text-white truncate">
                                  {player.name}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                                {instMeta.effectSummary}
                              </div>
                            </div>
                            <span className="text-xs font-mono font-bold text-amber-300 tabular-nums shrink-0">
                              OVR {player.overall}
                            </span>
                          </div>

                          <select
                            value={currentInst}
                            onChange={(e) => {
                              soundEngine.playClick();
                              const nextInst = e.target.value as PlayerTacticalInstruction;
                              const nextMap = { ...(club.tactics.playerInstructions || {}) };
                              if (nextInst === 'PADRAO') {
                                delete nextMap[player.id];
                              } else {
                                nextMap[player.id] = nextInst;
                              }
                              onUpdateTactics({
                                ...club.tactics,
                                playerInstructions: nextMap,
                              });
                            }}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-400"
                          >
                            {allowed.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      );
                    })}
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* Tactical Tip */}
        <div className="mt-4 p-3 bg-slate-800/40 rounded-lg border border-slate-700/40 flex items-start gap-2 text-xs text-slate-400">
          <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            <strong>Dica do Manager:</strong> Se o batedor oficial for substituído ou expulso durante a partida, o jogo transfere automaticamente a cobrança e a braçadeira de capitão para o próximo especialista em campo!
          </span>
        </div>
      </div>
    </div>
  );
};
