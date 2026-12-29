import React, { useMemo, useState } from 'react';
import {
  Club,
  DetailedRole,
  MAX_SQUAD_SIZE,
  YouthAcademyBoy,
  YouthAcademyState,
  YouthAgeGroupFilter,
  YouthCategoryDivision,
  YouthTrainingFocus,
  YouthTrainingIntensity,
  YouthTryoutTier,
} from '../types/game';
import {
  MAX_YOUTH_CATEGORY_PLAYERS,
  MIN_YOUTH_PROMOTION_AGE,
  YOUTH_TRAINING_COOLDOWN_DAYS,
  YOUTH_TRAINING_FOCUSES,
  YOUTH_TRAINING_INTENSITIES,
  YOUTH_TRYOUT_TIERS,
  buildYouthUpcomingFixtures,
  canPromoteYouthBoy,
  createInitialYouthAcademy,
  getTryoutCost,
  getYouthCategoryDivisionLabel,
  getYouthRecommendations,
  getYouthTrainingCooldownDays,
  resolveYouthCategory,
} from '../utils/youthAcademyEngine';
import {
  getActiveProjectForFacility,
  getEffectiveFacilityLevel,
  getFacilityUpgradeCost,
  getFacilityUpgradeDurationDays,
  getProjectProgressInfo,
  getRequiredYouthLevelForTryoutTier,
  getYouthFacilitySpecs,
} from '../utils/clubFacilitiesEngine';
import { formatShortDate } from '../utils/calendarUtils';
import { ClubCrest } from './ClubCrest';
import { YouthPlayerProfileModal } from './YouthPlayerProfileModal';
import { soundEngine } from '../services/soundEngine';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  Dumbbell,
  Flame,
  Lock,
  Search,
  Star,
  UserPlus,
  XCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';

type AcademyHubTab = 'U17' | 'U20' | 'EVALUATION' | 'ELIGIBLE' | 'HISTORY' | 'TRYOUTS';

interface YouthAcademySectionProps {
  userClub: Club;
  currentDate: string;
  seasonYear?: number;
  leagueLabel?: string;
  onRunTryout: (params: {
    tier: YouthTryoutTier;
    roleFocus: DetailedRole | 'ALL';
    ageGroup: YouthAgeGroupFilter;
  }) => {
    success: boolean;
    errorMessage?: string;
    candidatesCount?: number;
  };
  onRecruitCandidate: (candidateId: string) => {
    success: boolean;
    errorMessage?: string;
    boyName?: string;
  };
  onDismissCandidate: (candidateId: string) => void;
  onPromoteBoy: (boyId: string) => {
    success: boolean;
    errorMessage?: string;
    playerName?: string;
  };
  onReleaseBoy: (boyId: string) => void;
  onMoveBoyCategory?: (boyId: string, target: YouthCategoryDivision) => void;
  onToggleBoyEvaluation?: (boyId: string) => void;
  onUpgradeYouthAcademy: () => {
    success: boolean;
    errorMessage?: string;
    newLevel?: number;
  };
  onUpdateTrainingPlan?: (params: {
    trainingFocus?: YouthTrainingFocus;
    trainingIntensity?: YouthTrainingIntensity;
  }) => void;
  onSetBoyFocus?: (boyId: string, focus: YouthTrainingFocus | 'PADRAO') => void;
  onRunTrainingSession?: () => {
    success: boolean;
    errorMessage?: string;
    evolvedBoys?: Array<{ name: string; role: DetailedRole; newOvr: number; delta: number }>;
    trainedCount?: number;
  };
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AB';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const YouthAcademySection: React.FC<YouthAcademySectionProps> = ({
  userClub,
  currentDate,
  seasonYear = 2027,
  leagueLabel = 'Temporada Oficial',
  onRunTryout,
  onRecruitCandidate,
  onDismissCandidate,
  onPromoteBoy,
  onReleaseBoy,
  onMoveBoyCategory,
  onToggleBoyEvaluation,
  onUpgradeYouthAcademy,
  onUpdateTrainingPlan,
  onSetBoyFocus,
  onRunTrainingSession,
}) => {
  const academy: YouthAcademyState = useMemo(
    () => userClub.youthAcademy || createInitialYouthAcademy(userClub, currentDate),
    [userClub, currentDate]
  );

  const [activeTab, setActiveTab] = useState<AcademyHubTab>('U20');
  const [searchQuery, setSearchQuery] = useState('');
  const [rosterRoleFilter, setRosterRoleFilter] = useState<DetailedRole | 'ALL'>('ALL');
  const [selectedBoyId, setSelectedBoyId] = useState<string | null>(null);

  // Peneira Configuration State
  const [selectedTier, setSelectedTier] = useState<YouthTryoutTier>('COMUNITARIA');
  const [roleFocus, setRoleFocus] = useState<DetailedRole | 'ALL'>('ALL');
  const [ageGroup, setAgeGroup] = useState<YouthAgeGroupFilter>('ALL');

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    }).format(val);

  const formatCompactCurrency = (val: number) => {
    if (val >= 1_000_000) return `R$ ${(val / 1_000_000).toFixed(2).replace('.', ',')} mi`;
    return `R$ ${Math.round(val / 1_000)} mil`;
  };

  const u17Players = useMemo(
    () => academy.players.filter((b) => resolveYouthCategory(b) === 'U17'),
    [academy.players]
  );
  const u20Players = useMemo(
    () => academy.players.filter((b) => resolveYouthCategory(b) === 'U20'),
    [academy.players]
  );
  const evaluationPlayers = useMemo(
    () => academy.players.filter((b) => Boolean(b.inEvaluation)),
    [academy.players]
  );
  const eligiblePlayers = useMemo(
    () => academy.players.filter((b) => canPromoteYouthBoy(b).allowed),
    [academy.players]
  );
  const promotionHistory = useMemo(
    () => academy.promotionHistory || [],
    [academy.promotionHistory]
  );

  const recommendations = useMemo(
    () => getYouthRecommendations({ ...userClub, youthAcademy: academy }, 3),
    [userClub, academy]
  );

  const upcomingFixtures = useMemo(() => {
    const active = (academy.upcomingFixtures || []).filter((f) => !f.played);
    if (active.length > 0) return active.slice(0, 4);
    return buildYouthUpcomingFixtures(userClub, currentDate, 4);
  }, [academy.upcomingFixtures, userClub, currentDate]);

  const activeTryoutCandidates = useMemo(
    () => academy.lastTryoutCandidates.filter((c) => !c.dismissed),
    [academy.lastTryoutCandidates]
  );
  const pendingTryoutCandidates = useMemo(
    () => activeTryoutCandidates.filter((c) => !c.recruited),
    [activeTryoutCandidates]
  );

  const selectedBoy = useMemo(
    () => academy.players.find((b) => b.id === selectedBoyId) || null,
    [academy.players, selectedBoyId]
  );

  const youthLevel = getEffectiveFacilityLevel(userClub, 'youth');
  const youthSpecs = getYouthFacilitySpecs(youthLevel);
  const maxYouthPlayers = youthSpecs.maxPlayers;
  const activeYouthProject = getActiveProjectForFacility(userClub, 'youth');
  const openSlots = Math.max(0, maxYouthPlayers - academy.players.length);
  const isAcademyFull = academy.players.length >= maxYouthPlayers;
  const effectiveSelectedTier: YouthTryoutTier = youthSpecs.allowedTiers.includes(selectedTier)
    ? selectedTier
    : youthSpecs.allowedTiers[youthSpecs.allowedTiers.length - 1] || 'COMUNITARIA';
  const currentTryoutCost = getTryoutCost(userClub, effectiveSelectedTier);
  const upgradeCost = getFacilityUpgradeCost(userClub, 'youth');
  const upgradeDays = getFacilityUpgradeDurationDays(Math.min(5, youthLevel + 1));

  const activeTrainingFocus: YouthTrainingFocus = academy.trainingFocus || 'EQUILIBRADO';
  const activeTrainingIntensity: YouthTrainingIntensity = academy.trainingIntensity || 'MODERADO';
  const trainingCooldownDays = useMemo(
    () => getYouthTrainingCooldownDays(userClub, currentDate),
    [userClub, currentDate]
  );
  const activeFocusMeta =
    YOUTH_TRAINING_FOCUSES.find((f) => f.id === activeTrainingFocus) || YOUTH_TRAINING_FOCUSES[0];
  const activeIntensityMeta =
    YOUTH_TRAINING_INTENSITIES.find((i) => i.id === activeTrainingIntensity) ||
    YOUTH_TRAINING_INTENSITIES[1];

  const baseListForTab = useMemo(() => {
    if (activeTab === 'U17') return u17Players;
    if (activeTab === 'U20') return u20Players;
    if (activeTab === 'EVALUATION') return evaluationPlayers;
    if (activeTab === 'ELIGIBLE') return eligiblePlayers;
    return academy.players;
  }, [activeTab, u17Players, u20Players, evaluationPlayers, eligiblePlayers, academy.players]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...baseListForTab]
      .filter((boy) => {
        if (rosterRoleFilter !== 'ALL' && boy.player.detailedRole !== rosterRoleFilter) return false;
        if (q && !boy.player.name.toLowerCase().includes(q) && !boy.player.detailedRole.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          (b.player.potential || b.player.overall) - (a.player.potential || a.player.overall) ||
          b.player.overall - a.player.overall
      );
  }, [baseListForTab, searchQuery, rosterRoleFilter]);

  const tabTitle: Record<AcademyHubTab, string> = {
    U17: 'Sub-17',
    U20: 'Sub-20',
    EVALUATION: 'Em avaliação',
    ELIGIBLE: 'Profissional elegível',
    HISTORY: 'Histórico de promoções',
    TRYOUTS: 'Peneiras & Estrutura do CT',
  };

  const handleExecuteTryout = () => {
    soundEngine.playClick();
    const res = onRunTryout({
      tier: effectiveSelectedTier,
      roleFocus,
      ageGroup,
    });
    if (!res.success) {
      soundEngine.playWhistle(false);
      setFeedback({ type: 'error', text: res.errorMessage || 'Não foi possível realizar a peneira.' });
      return;
    }
    soundEngine.playFanfare();
    setFeedback({
      type: 'success',
      text: `${YOUTH_TRYOUT_TIERS[effectiveSelectedTier].label} concluída! ${res.candidatesCount || youthSpecs.candidatesRange[0]} atletas aguardam avaliação.`,
    });
  };

  const handleApproveBoy = (candidateId: string) => {
    soundEngine.playClick();
    const res = onRecruitCandidate(candidateId);
    if (!res.success) {
      soundEngine.playWhistle(false);
      setFeedback({ type: 'error', text: res.errorMessage || `Limite de ${maxYouthPlayers} atletas na base.` });
      return;
    }
    soundEngine.playFanfare();
    setFeedback({
      type: 'success',
      text: `${res.boyName || 'Atleta'} integrado às categorias de base (${academy.players.length + 1}/${maxYouthPlayers}).`,
    });
  };

  const handlePromoteToPro = (boy: YouthAcademyBoy) => {
    const res = onPromoteBoy(boy.id);
    if (!res.success) {
      soundEngine.playWhistle(false);
      setFeedback({ type: 'error', text: res.errorMessage || 'Não foi possível promover o atleta.' });
      return;
    }
    setSelectedBoyId(null);
    soundEngine.playFanfare();
    confetti({ particleCount: 75, spread: 65 });
    setFeedback({
      type: 'success',
      text: `${boy.player.name} (${boy.player.detailedRole}, ${boy.player.age} anos) assinou contrato profissional e subiu ao elenco principal!`,
    });
  };

  const handleMoveCategory = (boyId: string, target: YouthCategoryDivision) => {
    const boy = academy.players.find((b) => b.id === boyId);
    const targetCount = target === 'U17' ? u17Players.length : u20Players.length;
    if (boy && resolveYouthCategory(boy) !== target && targetCount >= MAX_YOUTH_CATEGORY_PLAYERS) {
      soundEngine.playWhistle(false);
      setFeedback({
        type: 'error',
        text: `O ${getYouthCategoryDivisionLabel(target)} já está cheio (${targetCount}/${MAX_YOUTH_CATEGORY_PLAYERS}). Promova ou dispense um atleta antes de mover.`,
      });
      return;
    }
    if (onMoveBoyCategory) {
      onMoveBoyCategory(boyId, target);
      setFeedback({
        type: 'success',
        text: `${boy?.player.name || 'Atleta'} transferido para o ${getYouthCategoryDivisionLabel(target)}.`,
      });
    }
  };

  const handleToggleEvaluation = (boyId: string) => {
    const boy = academy.players.find((b) => b.id === boyId);
    if (onToggleBoyEvaluation) {
      onToggleBoyEvaluation(boyId);
      setFeedback({
        type: 'success',
        text: boy?.inEvaluation
          ? `${boy.player.name} removido da lista de avaliação.`
          : `${boy?.player.name || 'Atleta'} marcado para avaliação da comissão.`,
      });
    }
  };

  const handleUpgradeStructure = () => {
    soundEngine.playClick();
    const res = onUpgradeYouthAcademy();
    if (!res.success) {
      soundEngine.playWhistle(false);
      setFeedback({ type: 'error', text: res.errorMessage || 'Não foi possível iniciar a ampliação do CT.' });
      return;
    }
    soundEngine.playFanfare();
    const nextMax = getYouthFacilitySpecs(res.newLevel || Math.min(5, youthLevel + 1)).maxPlayers;
    setFeedback({
      type: 'success',
      text: `Ampliação do CT da Base Nv.${res.newLevel || youthLevel + 1}/5 iniciada (${upgradeDays}d). Capacidade futura: ${nextMax} vagas.`,
    });
  };

  return (
    <div className="space-y-4">
      {/* Inline Feedback Banner */}
      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs ${
            feedback.type === 'success'
              ? 'bg-[#d4f35c]/10 border-[#d4f35c]/35 text-[#e6fa96]'
              : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#d4f35c] shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-slate-300 hover:text-white font-semibold cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Main Container matching Matchday 27 Categorias de Base */}
      <div className="rounded-2xl bg-[#121519] border border-white/[0.08] p-4 sm:p-6 space-y-5">
        {/* Top Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#d4f35c]">
              Centro de Formação
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5 font-display">
              Categorias de base
            </h2>
          </div>

          <div className="flex items-center gap-5 shrink-0">
            <div className="flex items-center gap-2.5">
              <ClubCrest club={userClub} size="md" />
              <div>
                <div className="text-sm font-bold text-white leading-tight">{userClub.shortName}</div>
                <div className="text-xs text-slate-400">Temporada {seasonYear}</div>
              </div>
            </div>
            <div className="hidden sm:block h-8 w-px bg-white/[0.08]" aria-hidden="true" />
            <div className="hidden sm:block text-right tabular-nums">
              <div className="text-sm font-bold text-white font-mono">
                {formatShortDate(currentDate)}/{currentDate.slice(0, 4)}
              </div>
              <div className="text-xs text-slate-400">{leagueLabel}</div>
            </div>
          </div>
        </div>

        {/* Hero KPI Strip with subtle Mini-Pitch Graphic */}
        <div className="rounded-xl border border-white/[0.08] bg-[#161a1f] overflow-hidden grid grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1fr_1fr]">
          {/* Left Graphic Title */}
          <div className="col-span-2 lg:col-span-1 relative p-4 sm:p-5 bg-gradient-to-br from-[#1d261a] via-[#171d18] to-[#15181c] border-b lg:border-b-0 lg:border-r border-white/[0.07] overflow-hidden">
            {/* Subtle Pitch SVG lines */}
            <svg
              aria-hidden="true"
              viewBox="0 0 220 120"
              className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
              preserveAspectRatio="xMidYMid slice"
            >
              <rect x="8" y="8" width="204" height="104" fill="none" stroke="#d4f35c" strokeWidth="1" />
              <line x1="150" y1="8" x2="150" y2="112" stroke="#d4f35c" strokeWidth="1" />
              <circle cx="150" cy="60" r="24" fill="none" stroke="#d4f35c" strokeWidth="1" />
              <path d="M 150 28 A 32 32 0 0 0 150 92" fill="none" stroke="#d4f35c" strokeWidth="1" strokeDasharray="3 3" />
            </svg>
            <div className="relative z-10 flex flex-col justify-between h-full">
              <span className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#d4f35c]">
                Desenvolvimento
              </span>
              <div className="mt-2">
                <div className="text-base sm:text-lg font-extrabold text-white leading-tight font-display">
                  Da base ao
                  <br className="hidden sm:block" /> profissional
                </div>
                <div className="text-xs text-slate-400 mt-1 tabular-nums">
                  {academy.players.length}/{maxYouthPlayers} atletas ({MAX_YOUTH_CATEGORY_PLAYERS} Sub-17 · {MAX_YOUTH_CATEGORY_PLAYERS} Sub-20)
                </div>
              </div>
            </div>
          </div>

          {/* KPI 1: Sub-17 */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActiveTab('U17');
            }}
            className="text-left p-4 sm:p-5 border-b sm:border-b lg:border-b-0 border-r border-white/[0.07] hover:bg-white/[0.03] transition-colors cursor-pointer"
          >
            <div className="text-xs text-slate-400 font-medium">Sub-17</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono tabular-nums mt-1">
              {u17Players.length}
              <span className="text-sm sm:text-base font-bold text-slate-500">/{MAX_YOUTH_CATEGORY_PLAYERS}</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">atletas</div>
          </button>

          {/* KPI 2: Sub-20 */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActiveTab('U20');
            }}
            className="text-left p-4 sm:p-5 border-b lg:border-b-0 lg:border-r border-white/[0.07] hover:bg-white/[0.03] transition-colors cursor-pointer"
          >
            <div className="text-xs text-slate-400 font-medium">Sub-20</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono tabular-nums mt-1">
              {u20Players.length}
              <span className="text-sm sm:text-base font-bold text-slate-500">/{MAX_YOUTH_CATEGORY_PLAYERS}</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">atletas</div>
          </button>

          {/* KPI 3: Em avaliação */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActiveTab('EVALUATION');
            }}
            className="text-left p-4 sm:p-5 border-r border-white/[0.07] hover:bg-white/[0.03] transition-colors cursor-pointer"
          >
            <div className="text-xs text-amber-300/90 font-medium">Em avaliação</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono tabular-nums mt-1">
              {evaluationPlayers.length + pendingTryoutCandidates.length}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">aguardam decisão</div>
          </button>

          {/* KPI 4: Promoções */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActiveTab('HISTORY');
            }}
            className="text-left p-4 sm:p-5 hover:bg-white/[0.03] transition-colors cursor-pointer"
          >
            <div className="text-xs text-sky-300/90 font-medium">Promoções</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono tabular-nums mt-1">
              {academy.totalPromotedCount}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">registradas</div>
          </button>
        </div>

        {/* Underline Tabs Bar */}
        <div className="flex items-center gap-6 border-b border-white/[0.08] overflow-x-auto no-native-scrollbar">
          {(
            [
              { id: 'U17', label: 'Sub-17', count: u17Players.length },
              { id: 'U20', label: 'Sub-20', count: u20Players.length },
              {
                id: 'EVALUATION',
                label: 'Em avaliação',
                count: evaluationPlayers.length,
              },
              {
                id: 'ELIGIBLE',
                label: 'Profissional elegível',
                count: eligiblePlayers.length,
              },
              { id: 'HISTORY', label: 'Histórico', count: promotionHistory.length },
              {
                id: 'TRYOUTS',
                label: 'Peneiras & CT',
                count: pendingTryoutCandidates.length || undefined,
              },
            ] as Array<{ id: AcademyHubTab; label: string; count?: number }>
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab(tab.id);
                }}
                className={`relative pb-3 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-1.5 ${
                  active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && tab.id === 'TRYOUTS' && (
                  <span className="font-mono text-[10px] font-bold text-[#0b0d0f] bg-[#d4f35c] px-1.5 py-0.5 rounded">
                    {tab.count}
                  </span>
                )}
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#d4f35c] rounded-full" />
                )}
              </button>
            );
          })}
        </div>

        {/* Main 2-Column Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-4 items-start">
          {/* Left Primary Content */}
          <div className="rounded-xl border border-white/[0.08] bg-[#161a1f] overflow-hidden min-w-0">
            {/* Roster Table Views: U17, U20, EVALUATION, ELIGIBLE */}
            {(activeTab === 'U17' ||
              activeTab === 'U20' ||
              activeTab === 'EVALUATION' ||
              activeTab === 'ELIGIBLE') && (
              <>
                <div className="p-4 sm:p-5 border-b border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-extrabold text-white font-display">
                      {tabTitle[activeTab]}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Formação · Temporada {seasonYear} · {filteredRows.length}{' '}
                      {filteredRows.length === 1 ? 'atleta' : 'atletas'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Buscar atleta"
                        className="pl-8 pr-3 py-2 rounded-lg bg-[#111418] border border-white/[0.1] text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#d4f35c] w-44"
                      />
                    </div>
                    <select
                      value={rosterRoleFilter}
                      onChange={(e) => setRosterRoleFilter(e.target.value as DetailedRole | 'ALL')}
                      aria-label="Filtrar por posição"
                      className="px-3 py-2 rounded-lg bg-[#111418] border border-white/[0.1] text-xs text-white focus:outline-none focus:border-[#d4f35c] cursor-pointer"
                    >
                      <option value="ALL">Todas posições</option>
                      <option value="GOL">GOL</option>
                      <option value="ZAG">ZAG</option>
                      <option value="LAT">LAT</option>
                      <option value="VOL">VOL</option>
                      <option value="MEI">MEI</option>
                      <option value="ATA">ATA</option>
                    </select>
                  </div>
                </div>

                {filteredRows.length === 0 ? (
                  <div className="p-10 text-center space-y-2">
                    <p className="text-sm font-semibold text-slate-200">
                      {activeTab === 'EVALUATION'
                        ? 'Nenhum atleta marcado para avaliação.'
                        : activeTab === 'ELIGIBLE'
                        ? `Nenhum jovem atingiu ${MIN_YOUTH_PROMOTION_AGE} anos ainda.`
                        : `Nenhum atleta encontrado no ${tabTitle[activeTab]}.`}
                    </p>
                    <p className="text-xs text-slate-500">
                      Use o botão Gerenciar em um jogador para mover entre Sub-17 e Sub-20, ou abra uma peneira.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setActiveTab('TRYOUTS');
                      }}
                      className="mt-2 px-4 py-2 rounded-lg bg-[#d4f35c] hover:bg-[#e1fb75] text-[#0b0d0f] font-bold text-xs cursor-pointer"
                    >
                      Ir para Peneiras & CT
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[640px]">
                      <thead>
                        <tr className="border-b border-white/[0.07] text-[10px] font-bold tracking-wider uppercase text-slate-500">
                          <th className="py-3 pl-4 pr-3">Atleta</th>
                          <th className="py-3 px-2">Pos.</th>
                          <th className="py-3 px-2 text-right">Idade</th>
                          <th className="py-3 px-2 text-right">OVR</th>
                          <th className="py-3 px-2 text-right">POT</th>
                          <th className="py-3 px-2 text-right">Minutos</th>
                          <th className="py-3 px-3">Evolução</th>
                          <th className="py-3 pl-2 pr-4 text-right">Ação</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.05] text-xs">
                        {filteredRows.map((boy) => {
                          const p = boy.player;
                          const pot = p.potential || p.overall + 8;
                          const progress = Math.min(100, Math.floor(p.trainingProgress || 0));
                          const cat = getYouthCategoryDivisionLabel(resolveYouthCategory(boy));
                          return (
                            <tr
                              key={boy.id}
                              onClick={() => {
                                soundEngine.playClick();
                                setSelectedBoyId(boy.id);
                              }}
                              className="hover:bg-white/[0.03] transition-colors cursor-pointer"
                            >
                              <td className="py-3 pl-4 pr-3">
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 rounded-lg bg-[#20252c] border border-white/[0.08] flex items-center justify-center font-mono text-[11px] font-bold text-slate-300 shrink-0">
                                    {getInitials(p.name)}
                                  </div>
                                  <div className="min-w-0">
                                    <div className="font-bold text-white truncate flex items-center gap-1.5">
                                      <span>{p.name}</span>
                                      {boy.inEvaluation && (
                                        <Star className="w-3 h-3 fill-amber-400 text-amber-400 shrink-0" />
                                      )}
                                    </div>
                                    <div className="text-[11px] text-slate-500">
                                      {cat} · {boy.originCity}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-2 font-mono font-bold text-slate-200">
                                {p.detailedRole}
                              </td>
                              <td className="py-3 px-2 text-right font-mono tabular-nums text-slate-300">
                                {p.age}
                              </td>
                              <td className="py-3 px-2 text-right font-mono tabular-nums font-bold text-white">
                                {p.overall}
                              </td>
                              <td className="py-3 px-2 text-right font-mono tabular-nums font-extrabold text-[#d4f35c]">
                                {pot}
                              </td>
                              <td className="py-3 px-2 text-right font-mono tabular-nums text-slate-300">
                                {boy.youthMinutes ?? 0}
                              </td>
                              <td className="py-3 px-3">
                                <div className="w-24 h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-[#d4f35c]"
                                    style={{ width: `${p.overall >= pot ? 100 : Math.max(0, progress)}%` }}
                                  />
                                </div>
                              </td>
                              <td className="py-3 pl-2 pr-4 text-right">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    soundEngine.playClick();
                                    setSelectedBoyId(boy.id);
                                  }}
                                  className="px-3.5 py-1.5 rounded-lg bg-[#1e2329] hover:bg-[#2a313a] border border-white/[0.1] text-xs font-semibold text-white transition-colors whitespace-nowrap cursor-pointer"
                                >
                                  Gerenciar
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}

            {/* HISTORY TAB */}
            {activeTab === 'HISTORY' && (
              <div className="p-4 sm:p-5 space-y-4">
                <div>
                  <h3 className="text-lg font-extrabold text-white font-display">
                    Histórico de promoções
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Atletas formados na base promovidos ao elenco principal do {userClub.shortName}.
                  </p>
                </div>

                {promotionHistory.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-400">
                    Nenhuma promoção registrada ainda. Promova atletas com {MIN_YOUTH_PROMOTION_AGE}+ anos pelo botão Gerenciar.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[560px]">
                      <thead>
                        <tr className="border-b border-white/[0.07] text-[10px] font-bold tracking-wider uppercase text-slate-500">
                          <th className="py-2.5 pr-3">Atleta</th>
                          <th className="py-2.5 px-2">Origem</th>
                          <th className="py-2.5 px-2">Pos.</th>
                          <th className="py-2.5 px-2 text-right">OVR</th>
                          <th className="py-2.5 px-2 text-right">POT</th>
                          <th className="py-2.5 pl-2 text-right">Data</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.05] text-xs tabular-nums">
                        {promotionHistory.map((rec) => (
                          <tr key={rec.id}>
                            <td className="py-3 pr-3 font-bold text-white">
                              {rec.playerName}{' '}
                              <span className="font-mono font-normal text-slate-500">#{rec.squadNumber}</span>
                            </td>
                            <td className="py-3 px-2 text-slate-300">{rec.fromCategory}</td>
                            <td className="py-3 px-2 font-mono text-slate-200">{rec.detailedRole}</td>
                            <td className="py-3 px-2 text-right font-mono font-bold text-white">
                              {rec.overallAtPromotion}
                            </td>
                            <td className="py-3 px-2 text-right font-mono font-bold text-[#d4f35c]">
                              {rec.potential}
                            </td>
                            <td className="py-3 pl-2 text-right font-mono text-slate-400">
                              {formatShortDate(rec.promotedDate)}/{rec.promotedDate.slice(0, 4)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TRYOUTS & CT TRAINING TAB */}
            {activeTab === 'TRYOUTS' && (
              <div className="p-4 sm:p-5 space-y-6">
                {/* CT Base Level & Upgrade */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/[0.07]">
                  <div>
                    <h3 className="text-lg font-extrabold text-white font-display">
                      Peneiras & Estrutura do CT da Base
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                      {youthSpecs.title} · CT Base Nv.{youthLevel}/5 · Vagas: {academy.players.length}/{maxYouthPlayers} · Elenco Pro: {userClub.squad.length}/{MAX_SQUAD_SIZE}
                    </p>
                  </div>

                  {activeYouthProject ? (
                    <span className="text-xs font-semibold text-amber-300 font-mono tabular-nums">
                      Obra Nv.{activeYouthProject.targetLevel} · {getProjectProgressInfo(activeYouthProject, currentDate).daysRemaining}d restantes
                    </span>
                  ) : (
                    youthLevel < 5 && (
                      <button
                        type="button"
                        onClick={handleUpgradeStructure}
                        className="px-3.5 py-2 rounded-lg bg-[#1e2329] hover:bg-[#2a313a] border border-white/[0.1] text-xs font-semibold text-[#d4f35c] flex items-center gap-1.5 cursor-pointer tabular-nums"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        <span>
                          Ampliar Base Nv.{youthLevel + 1} ({formatCompactCurrency(upgradeCost)} · {upgradeDays}d)
                        </span>
                      </button>
                    )
                  )}
                </div>

                {/* Tryout Tiers */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {(['COMUNITARIA', 'ESTADUAL', 'NACIONAL'] as YouthTryoutTier[]).map((tierKey) => {
                    const tier = YOUTH_TRYOUT_TIERS[tierKey];
                    const cost = getTryoutCost(userClub, tierKey);
                    const isUnlocked = youthSpecs.allowedTiers.includes(tierKey);
                    const reqLv = getRequiredYouthLevelForTryoutTier(tierKey);
                    const active = effectiveSelectedTier === tierKey && isUnlocked;

                    return (
                      <button
                        key={tierKey}
                        type="button"
                        disabled={!isUnlocked}
                        onClick={() => {
                          if (!isUnlocked) return;
                          soundEngine.playClick();
                          setSelectedTier(tierKey);
                        }}
                        className={`text-left p-4 rounded-xl border transition-colors flex flex-col justify-between gap-3 ${
                          !isUnlocked
                            ? 'bg-white/[0.02] border-white/[0.05] text-slate-500 opacity-60 cursor-not-allowed'
                            : active
                            ? 'bg-[#d4f35c]/10 border-[#d4f35c]/60 text-white cursor-pointer'
                            : 'bg-[#111418] border-white/[0.08] text-slate-300 hover:border-white/[0.18] cursor-pointer'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-bold text-sm text-white">{tier.shortLabel}</span>
                            {!isUnlocked && (
                              <span className="text-[10px] font-semibold text-amber-400 inline-flex items-center gap-1 shrink-0">
                                <Lock className="w-3 h-3" /> Nv.{reqLv}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 leading-relaxed">{tier.description}</p>
                        </div>
                        <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-xs tabular-nums">
                          <span className="text-slate-400">{tier.gemChanceLabel}</span>
                          <strong className="font-mono text-[#d4f35c]">{formatCurrency(cost)}</strong>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Tryout Controls */}
                <div className="flex flex-wrap items-end justify-between gap-3 bg-[#111418] border border-white/[0.07] rounded-xl p-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="space-y-1">
                      <label className="block text-[11px] text-slate-400">Posição buscada</label>
                      <select
                        value={roleFocus}
                        onChange={(e) => setRoleFocus(e.target.value as DetailedRole | 'ALL')}
                        className="bg-[#161a1f] border border-white/[0.1] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#d4f35c]"
                      >
                        <option value="ALL">Todas as posições</option>
                        <option value="GOL">Goleiros (GOL)</option>
                        <option value="ZAG">Zagueiros (ZAG)</option>
                        <option value="LAT">Laterais (LAT)</option>
                        <option value="VOL">Volantes (VOL)</option>
                        <option value="MEI">Meias (MEI)</option>
                        <option value="ATA">Atacantes (ATA)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[11px] text-slate-400">Faixa etária</label>
                      <select
                        value={ageGroup}
                        onChange={(e) => setAgeGroup(e.target.value as YouthAgeGroupFilter)}
                        className="bg-[#161a1f] border border-white/[0.1] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#d4f35c]"
                      >
                        <option value="ALL">Todas (15 a 18 anos)</option>
                        <option value="SUB_17">Sub-17 (16 e 17 anos)</option>
                        <option value="SUB_20">Sub-20 (18 anos)</option>
                      </select>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleExecuteTryout}
                    className="px-5 py-2.5 rounded-lg bg-[#d4f35c] hover:bg-[#e1fb75] text-[#0b0d0f] font-extrabold text-xs cursor-pointer tabular-nums"
                  >
                    Realizar peneira ({formatCurrency(currentTryoutCost)})
                  </button>
                </div>

                {/* Evaluated Tryout Candidates */}
                {activeTryoutCandidates.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <h4 className="font-bold text-white">
                        Candidatos da última peneira ({pendingTryoutCandidates.length} pendentes)
                      </h4>
                      <span className="text-slate-400 tabular-nums">
                        Vagas: Sub-17 ({Math.max(0, MAX_YOUTH_CATEGORY_PLAYERS - u17Players.length)}) · Sub-20 ({Math.max(0, MAX_YOUTH_CATEGORY_PLAYERS - u20Players.length)})
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {activeTryoutCandidates.map((cand) => {
                        const p = cand.player;
                        const pot = p.potential || p.overall + 8;
                        const candCat = resolveYouthCategory(cand);
                        const candCatCount = candCat === 'U17' ? u17Players.length : u20Players.length;
                        const isCandCatFull = candCatCount >= MAX_YOUTH_CATEGORY_PLAYERS;
                        const approveBlocked = isAcademyFull || isCandCatFull;
                        return (
                          <div
                            key={cand.id}
                            className="rounded-xl border border-white/[0.08] bg-[#111418] p-4 flex flex-col justify-between gap-3"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <div className="font-bold text-sm text-white truncate">{p.name}</div>
                                <div className="text-xs text-slate-400 mt-0.5 tabular-nums">
                                  {p.detailedRole} · {p.age} anos · {getYouthCategoryDivisionLabel(resolveYouthCategory(cand))} · {cand.originCity}
                                </div>
                                <div className="text-[11px] text-slate-400 mt-1">{cand.evaluatorNote}</div>
                              </div>
                              <div className="text-right shrink-0 font-mono tabular-nums">
                                <div className="text-xs text-slate-500">OVR / POT</div>
                                <div className="text-sm font-black text-white">
                                  {p.overall} / <span className="text-[#d4f35c]">{pot}</span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
                              {cand.recruited ? (
                                <span className="text-xs font-semibold text-[#d4f35c] inline-flex items-center gap-1.5">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Integrado à base
                                </span>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      soundEngine.playClick();
                                      onDismissCandidate(cand.id);
                                    }}
                                    className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-xs text-slate-400 hover:text-white cursor-pointer"
                                  >
                                    Dispensar
                                  </button>
                                  <button
                                    type="button"
                                    disabled={approveBlocked}
                                    onClick={() => handleApproveBoy(cand.id)}
                                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
                                      approveBlocked
                                        ? 'bg-white/[0.06] text-slate-500 cursor-not-allowed'
                                        : 'bg-[#d4f35c] hover:bg-[#e1fb75] text-[#0b0d0f] cursor-pointer'
                                    }`}
                                  >
                                    <UserPlus className="w-3.5 h-3.5" />
                                    <span>
                                      {isAcademyFull
                                        ? 'Base cheia'
                                        : isCandCatFull
                                        ? `${getYouthCategoryDivisionLabel(candCat)} cheia`
                                        : 'Aprovar'}
                                    </span>
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Youth Training Plan */}
                <div className="pt-4 border-t border-white/[0.07] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        <Dumbbell className="w-4 h-4 text-[#d4f35c]" />
                        <span>Plano de treino da base</span>
                      </h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Foco: {activeFocusMeta.label} · Intensidade: {activeIntensityMeta.label} ({activeIntensityMeta.multiplier.toFixed(2)}x XP)
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={trainingCooldownDays > 0 || academy.players.length === 0 || !onRunTrainingSession}
                      onClick={() => {
                        if (!onRunTrainingSession) return;
                        soundEngine.playClick();
                        const res = onRunTrainingSession();
                        if (res.success) {
                          if (res.evolvedBoys && res.evolvedBoys.length > 0) {
                            confetti({ particleCount: 40, spread: 50 });
                          }
                          setFeedback({
                            type: 'success',
                            text:
                              res.evolvedBoys && res.evolvedBoys.length > 0
                                ? `Treino especial concluído! Evolução: ${res.evolvedBoys.map((b) => `${b.name} (OVR ${b.newOvr})`).join(', ')}.`
                                : `Treino especial concluído para ${res.trainedCount} atletas da base.`,
                          });
                        } else {
                          setFeedback({
                            type: 'error',
                            text: res.errorMessage || 'Não foi possível executar o treino.',
                          });
                        }
                      }}
                      className={`px-4 py-2 rounded-lg text-xs font-extrabold flex items-center gap-1.5 tabular-nums ${
                        trainingCooldownDays > 0 || academy.players.length === 0
                          ? 'bg-white/[0.06] text-slate-500 cursor-not-allowed'
                          : 'bg-[#d4f35c] hover:bg-[#e1fb75] text-[#0b0d0f] cursor-pointer'
                      }`}
                    >
                      <Flame className="w-3.5 h-3.5" />
                      <span>
                        {trainingCooldownDays > 0
                          ? `Próximo treino em ${trainingCooldownDays}d`
                          : `Treino especial (${YOUTH_TRAINING_COOLDOWN_DAYS}d)`}
                      </span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
                    <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {YOUTH_TRAINING_FOCUSES.map((focus) => {
                        const selected = activeTrainingFocus === focus.id;
                        return (
                          <button
                            key={focus.id}
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              onUpdateTrainingPlan?.({ trainingFocus: focus.id });
                            }}
                            className={`px-3 py-2 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#d4f35c]/12 border-[#d4f35c]/55 text-white font-bold'
                                : 'bg-[#111418] border-white/[0.08] text-slate-400 hover:text-white'
                            }`}
                          >
                            {focus.shortLabel}
                          </button>
                        );
                      })}
                    </div>

                    <div className="lg:col-span-4 grid grid-cols-3 gap-2">
                      {YOUTH_TRAINING_INTENSITIES.map((inten) => {
                        const selected = activeTrainingIntensity === inten.id;
                        const locked = inten.id === 'INTENSO' && !youthSpecs.allowIntenseTraining;
                        return (
                          <button
                            key={inten.id}
                            type="button"
                            disabled={locked}
                            onClick={() => {
                              if (locked) return;
                              soundEngine.playClick();
                              onUpdateTrainingPlan?.({ trainingIntensity: inten.id });
                            }}
                            className={`px-2 py-2 rounded-lg border text-center text-xs transition-colors ${
                              locked
                                ? 'bg-white/[0.02] border-white/[0.05] text-slate-600 cursor-not-allowed'
                                : selected
                                ? 'bg-[#d4f35c]/12 border-[#d4f35c]/55 text-white font-bold cursor-pointer'
                                : 'bg-[#111418] border-white/[0.08] text-slate-400 hover:text-white cursor-pointer'
                            }`}
                          >
                            <div>{inten.label}</div>
                            <div className="text-[10px] font-mono text-[#d4f35c] mt-0.5">
                              {locked ? 'Nv.3+' : `${inten.multiplier.toFixed(2)}x`}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar: Recomendações + Próximos compromissos */}
          <div className="space-y-4">
            {/* Recomendações */}
            <div className="rounded-xl border border-white/[0.08] bg-[#161a1f] p-4 sm:p-5 space-y-3">
              <div>
                <div className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#d4f35c]">
                  Comissão da Base
                </div>
                <h3 className="text-base font-extrabold text-white mt-0.5 font-display">
                  Recomendações
                </h3>
              </div>

              {recommendations.length === 0 ? (
                <p className="text-xs text-slate-500">Sem atletas suficientes na base ainda.</p>
              ) : (
                <div className="space-y-2.5">
                  {recommendations.map((boy, idx) => {
                    const pot = boy.player.potential || boy.player.overall + 8;
                    const cat = getYouthCategoryDivisionLabel(resolveYouthCategory(boy));
                    return (
                      <button
                        key={boy.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setSelectedBoyId(boy.id);
                        }}
                        className="w-full p-3 rounded-xl bg-[#111418] hover:bg-white/[0.05] border border-white/[0.07] transition-colors flex items-center gap-3 text-left cursor-pointer"
                      >
                        <span className="font-mono text-xs text-slate-500 w-5 shrink-0">
                          0{idx + 1}
                        </span>
                        <div className="w-9 h-9 rounded-lg bg-[#20252c] border border-white/[0.08] flex items-center justify-center font-mono text-[11px] font-bold text-slate-200 shrink-0">
                          {getInitials(boy.player.name)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-white truncate">
                            {boy.player.name}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {boy.player.detailedRole} · {cat}
                          </div>
                        </div>
                        <div className="text-right shrink-0 tabular-nums">
                          <div className="text-lg font-extrabold text-[#d4f35c] font-mono leading-none">
                            {pot}
                          </div>
                          <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500 mt-0.5">
                            POT
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Próximos compromissos */}
            <div className="rounded-xl border border-white/[0.08] bg-[#161a1f] p-4 sm:p-5 space-y-3">
              <div>
                <div className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#d4f35c]">
                  Compromissos
                </div>
                <h3 className="text-base font-extrabold text-white mt-0.5 font-display">
                  Próximos compromissos
                </h3>
              </div>

              <div className="space-y-2">
                {upcomingFixtures.map((fix) => (
                  <button
                    key={fix.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setActiveTab(fix.category);
                    }}
                    className="w-full p-3 rounded-xl bg-[#111418] hover:bg-white/[0.04] border border-white/[0.07] transition-colors flex items-center gap-3 text-left cursor-pointer"
                  >
                    <div className="px-2 py-1.5 rounded-lg bg-[#1c2128] border border-white/[0.08] text-center shrink-0 min-w-[46px] tabular-nums">
                      <div className="text-xs font-bold text-white font-mono leading-none">
                        {formatShortDate(fix.date)}
                      </div>
                      <div className="text-[9px] font-bold uppercase text-slate-500 mt-1">
                        DATA
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-white">
                        {getYouthCategoryDivisionLabel(fix.category)}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {fix.isHome ? 'Casa' : 'Fora'} vs {fix.opponentName}
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Youth Player Profile Modal */}
      <YouthPlayerProfileModal
        boy={selectedBoy}
        userClub={userClub}
        seasonYear={seasonYear}
        onClose={() => setSelectedBoyId(null)}
        onMoveCategory={handleMoveCategory}
        onToggleEvaluation={handleToggleEvaluation}
        onPromoteBoy={handlePromoteToPro}
        onReleaseBoy={(boyId) => {
          const b = academy.players.find((x) => x.id === boyId);
          onReleaseBoy(boyId);
          setFeedback({
            type: 'success',
            text: `${b?.player.name || 'Atleta'} dispensado das categorias de base.`,
          });
        }}
        onSetBoyFocus={onSetBoyFocus}
      />
    </div>
  );
};
