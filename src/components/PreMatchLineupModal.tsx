import React, { useMemo } from 'react';
import {
  Club,
  Fixture,
  FormationType,
  Player,
  SavedLineupProfile,
  TacticalMentality,
  TacticalSettings,
} from '../types/game';
import { PitchTacticsView } from './PitchTacticsView';
import { ClubCrest } from './ClubCrest';
import { COMPETITIONS_CATALOG } from '../utils/competitionsEngine';
import { formatShortDate } from '../utils/calendarUtils';
import { getClubSectorRatings } from '../utils/clubRatingsEngine';
import {
  buildFixedUnavailableLineup,
  inspectPreMatchReadiness,
} from '../utils/quickLineupEngine';
import { soundEngine } from '../services/soundEngine';
import {
  AlertTriangle,
  FastForward,
  Play,
  Shield,
  Wand2,
  X,
} from 'lucide-react';

interface PreMatchLineupModalProps {
  userClub: Club;
  opponentClub: Club;
  fixture: Fixture;
  onUpdateSquad: (updatedSquad: Player[]) => void;
  onUpdateTactics: (updatedTactics: TacticalSettings) => void;
  onApplyQuickLineup: (updatedSquad: Player[], updatedTactics: TacticalSettings) => void;
  onSaveLineupProfile?: (slot: 'A' | 'B') => void;
  onLoadLineupProfile?: (profile: SavedLineupProfile) => void;
  onConfirmKickoff: () => void;
  onInstantSimulate?: () => void;
  onClose: () => void;
}

const MENTALITIES: TacticalMentality[] = [
  'Muito Defensivo',
  'Defensivo',
  'Equilibrado',
  'Ofensivo',
  'Pressão Total',
];

export const PreMatchLineupModal: React.FC<PreMatchLineupModalProps> = ({
  userClub,
  opponentClub,
  fixture,
  onUpdateSquad,
  onUpdateTactics,
  onApplyQuickLineup,
  onSaveLineupProfile,
  onLoadLineupProfile,
  onConfirmKickoff,
  onInstantSimulate,
  onClose,
}) => {
  const isUserHome = fixture.homeTeamId === userClub.id;
  const homeClub = isUserHome ? userClub : opponentClub;
  const awayClub = isUserHome ? opponentClub : userClub;
  const compMeta = COMPETITIONS_CATALOG[fixture.competition];

  const userSectors = useMemo(() => getClubSectorRatings(userClub), [userClub]);
  const oppSectors = useMemo(() => getClubSectorRatings(opponentClub), [opponentClub]);

  const readiness = useMemo(
    () => inspectPreMatchReadiness(userClub, fixture.competition),
    [userClub, fixture.competition]
  );

  const starters = useMemo(
    () => userClub.squad.filter((p) => p.isStarter),
    [userClub.squad]
  );

  const avgStarterOvr = useMemo(() => {
    if (starters.length === 0) return 0;
    return Math.round(starters.reduce((s, p) => s + p.overall, 0) / starters.length);
  }, [starters]);

  const avgStarterCondition = useMemo(() => {
    if (starters.length === 0) return 0;
    return Math.round(starters.reduce((s, p) => s + p.condition, 0) / starters.length);
  }, [starters]);

  const hasUnavailableStarters =
    readiness.injuredStarters.length > 0 || readiness.suspendedStarters.length > 0;
  const hasInvalidStarterCount = starters.length !== 11;
  const canKickoff = !hasUnavailableStarters && !hasInvalidStarterCount;

  const handleAutoFixLineup = () => {
    soundEngine.playClick();
    const fixed = buildFixedUnavailableLineup(userClub, fixture.competition);
    onApplyQuickLineup(fixed.updatedSquad, fixed.updatedTactics);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Escalação Pré-Jogo"
    >
      <div className="bg-[#0d1017] border border-white/[0.09] rounded-2xl w-full max-w-6xl h-[94vh] flex flex-col overflow-hidden shadow-2xl tabular-nums">
        {/* Top Matchday Header with Dual-Club Ambient Glow */}
        <div
          className="px-4 sm:px-6 py-4 border-b border-white/[0.07] shrink-0"
          style={{
            background: `radial-gradient(circle at 10% 50%, ${homeClub.colors.primary}30 0%, transparent 46%), radial-gradient(circle at 86% 50%, ${awayClub.colors.primary}26 0%, transparent 46%), #0a0d13`,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Matchup Info */}
            <div className="min-w-0">
              <div className="text-xs text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="font-bold text-[#7ee259]">
                  {compMeta?.name || fixture.competition}
                </span>
                <span aria-hidden="true">·</span>
                <span>{fixture.cupPhase || `Rodada ${fixture.round}`}</span>
                {fixture.date && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {formatShortDate(fixture.date)}
                      {fixture.time ? ` às ${fixture.time}` : ''}
                    </span>
                  </>
                )}
                {fixture.stadiumName && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate max-w-[220px]">{fixture.stadiumName}</span>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 mt-1.5">
                <div className="flex items-center gap-2">
                  <ClubCrest club={homeClub} size="sm" />
                  <span
                    className={`text-sm sm:text-base font-extrabold ${
                      isUserHome ? 'text-white' : 'text-slate-300'
                    }`}
                  >
                    {homeClub.name}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    OVR {isUserHome ? userSectors.overall : oppSectors.overall}
                  </span>
                </div>

                <span className="text-xs font-bold text-slate-500">vs</span>

                <div className="flex items-center gap-2">
                  <ClubCrest club={awayClub} size="sm" />
                  <span
                    className={`text-sm sm:text-base font-extrabold ${
                      !isUserHome ? 'text-white' : 'text-slate-300'
                    }`}
                  >
                    {awayClub.name}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    OVR {!isUserHome ? userSectors.overall : oppSectors.overall}
                  </span>
                </div>
              </div>
            </div>

            {/* Mentality Quick Selector + Close */}
            <div className="flex items-center gap-2.5 shrink-0">
              <label className="hidden md:flex items-center gap-2 text-xs text-slate-400">
                <Shield className="w-3.5 h-3.5 text-sky-400" />
                <span>Postura:</span>
                <select
                  value={userClub.tactics.mentality}
                  onChange={(e) => {
                    soundEngine.playClick();
                    onUpdateTactics({
                      ...userClub.tactics,
                      mentality: e.target.value as TacticalMentality,
                    });
                  }}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white focus:outline-none focus:border-sky-400 cursor-pointer"
                >
                  {MENTALITIES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onClose();
                }}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Fechar tela de escalação"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Readiness Warning Banner (when needed) */}
          {(hasUnavailableStarters || hasInvalidStarterCount || readiness.tiredStarters75.length > 0) && (
            <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-amber-300">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  {hasInvalidStarterCount
                    ? `Selecione exatamente 11 titulares para ir a campo (atual: ${starters.length}).`
                    : hasUnavailableStarters
                    ? `${readiness.injuredStarters.length + readiness.suspendedStarters.length} titular(es) indisponível(is) por lesão ou suspensão nesta competição.`
                    : `${readiness.tiredStarters75.length} titular(es) abaixo de 75% de energia — clique em um jogador no campo para trocar antes da bola rolar.`}
                </span>
              </div>

              {(hasUnavailableStarters || hasInvalidStarterCount) && (
                <button
                  type="button"
                  onClick={handleAutoFixLineup}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>Corrigir Automaticamente</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Scrollable Interactive Tactical Pitch Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 bg-[#090b0f]">
          <PitchTacticsView
            club={userClub}
            upcomingCompetition={fixture.competition}
            onUpdateSquad={onUpdateSquad}
            onUpdateFormation={(formation: FormationType) =>
              onUpdateTactics({ ...userClub.tactics, formation })
            }
            onSaveLineupProfile={onSaveLineupProfile}
            onLoadLineupProfile={onLoadLineupProfile}
          />
        </div>

        {/* Fixed Bottom Kickoff Footer */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-white/[0.07] bg-[#0a0d13] shrink-0 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-400 flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="font-semibold text-white">
              {starters.length}/11 Titulares
            </span>
            <span aria-hidden="true">·</span>
            <span>Formação {userClub.tactics.formation}</span>
            <span aria-hidden="true">·</span>
            <span>Força Média {avgStarterOvr}</span>
            <span aria-hidden="true">·</span>
            <span
              className={
                avgStarterCondition >= 80
                  ? 'text-emerald-400 font-semibold'
                  : avgStarterCondition >= 68
                  ? 'text-amber-300 font-semibold'
                  : 'text-rose-400 font-semibold'
              }
            >
              Energia {avgStarterCondition}%
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-semibold text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Voltar
            </button>

            {onInstantSimulate && (
              <button
                type="button"
                disabled={!canKickoff}
                onClick={() => {
                  soundEngine.playClick();
                  onInstantSimulate();
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  canKickoff
                    ? 'bg-white/[0.04] hover:bg-white/[0.09] border-white/[0.1] text-white cursor-pointer'
                    : 'bg-white/[0.02] border-white/[0.05] text-slate-600 cursor-not-allowed'
                }`}
              >
                <FastForward className="w-3.5 h-3.5 text-[#7ee259]" />
                <span>Resultado Rápido</span>
              </button>
            )}

            <button
              type="button"
              disabled={!canKickoff}
              onClick={() => {
                soundEngine.playClick();
                onConfirmKickoff();
              }}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-colors whitespace-nowrap shrink-0 ${
                canKickoff
                  ? 'lime-cta-btn cursor-pointer'
                  : 'bg-white/[0.05] text-slate-500 cursor-not-allowed'
              }`}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Ir para o Campo · Iniciar Partida</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
