import React, { useMemo, useState } from 'react';
import {
  Club,
  DetailedRole,
  MAX_SQUAD_SIZE,
  YouthAcademyBoy,
  YouthAcademyState,
  YouthAgeGroupFilter,
  YouthTrainingFocus,
  YouthTrainingIntensity,
  YouthTryoutTier,
} from '../types/game';
import {
  MIN_YOUTH_PROMOTION_AGE,
  YOUTH_TRAINING_COOLDOWN_DAYS,
  YOUTH_TRAINING_FOCUSES,
  YOUTH_TRAINING_INTENSITIES,
  YOUTH_TRYOUT_TIERS,
  canPromoteYouthBoy,
  createInitialYouthAcademy,
  getTryoutCost,
  getYouthBoyTrainingRate,
  getYouthTrainingCooldownDays,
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
import { formatPlayerNationalityFull } from '../utils/nationalityUtils';
import { PlayerAvatar } from './PlayerAvatar';
import { comparePlayersByPosition } from '../utils/playerOrdering';
import { usePlayerInspection } from '../context/PlayerInspectionContext';
import { soundEngine } from '../services/soundEngine';
import {
  GraduationCap,
  UserPlus,
  Users,
  Trash2,
  CheckCircle2,
  XCircle,
  ArrowUpRight,
  Search,
  Star,
  Lock,
  Dumbbell,
  Flame,
  TrendingUp,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface YouthAcademySectionProps {
  userClub: Club;
  currentDate: string;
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

export const YouthAcademySection: React.FC<YouthAcademySectionProps> = ({
  userClub,
  currentDate,
  onRunTryout,
  onRecruitCandidate,
  onDismissCandidate,
  onPromoteBoy,
  onReleaseBoy,
  onUpgradeYouthAcademy,
  onUpdateTrainingPlan,
  onSetBoyFocus,
  onRunTrainingSession,
}) => {
  const inspection = usePlayerInspection();
  const academy: YouthAcademyState = useMemo(
    () => userClub.youthAcademy || createInitialYouthAcademy(userClub, currentDate),
    [userClub, currentDate]
  );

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

  // Peneira Configuration State
  const [selectedTier, setSelectedTier] = useState<YouthTryoutTier>('COMUNITARIA');
  const [roleFocus, setRoleFocus] = useState<DetailedRole | 'ALL'>('ALL');
  const [ageGroup, setAgeGroup] = useState<YouthAgeGroupFilter>('ALL');

  // Academy Roster Filter & Release Confirmation
  const [rosterRoleFilter, setRosterRoleFilter] = useState<DetailedRole | 'ALL'>('ALL');
  const [confirmReleaseId, setConfirmReleaseId] = useState<string | null>(null);

  // Inline Feedback Banner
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
    if (val >= 1000000) {
      return `R$ ${(val / 1000000).toFixed(2).replace('.', ',')} mi`;
    }
    return `R$ ${Math.round(val / 1000)} mil`;
  };

  const activeTryoutCandidates = useMemo(
    () => academy.lastTryoutCandidates.filter((c) => !c.dismissed),
    [academy.lastTryoutCandidates]
  );

  const pendingTryoutCandidates = useMemo(
    () => activeTryoutCandidates.filter((c) => !c.recruited),
    [activeTryoutCandidates]
  );

  const filteredAcademyPlayers = useMemo(() => {
    const list =
      rosterRoleFilter === 'ALL'
        ? academy.players
        : academy.players.filter((b) => b.player.detailedRole === rosterRoleFilter);
    return [...list].sort((a, b) => comparePlayersByPosition(a.player, b.player));
  }, [academy.players, rosterRoleFilter]);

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

  const handleExecuteTryout = () => {
    soundEngine.playClick();
    const res = onRunTryout({
      tier: effectiveSelectedTier,
      roleFocus,
      ageGroup,
    });

    if (!res.success) {
      soundEngine.playWhistle(false);
      setFeedback({
        type: 'error',
        text: res.errorMessage || 'Não foi possível realizar a peneira.',
      });
      return;
    }

    soundEngine.playFanfare();
    setFeedback({
      type: 'success',
      text: `${YOUTH_TRYOUT_TIERS[effectiveSelectedTier].label} concluída! ${res.candidatesCount || youthSpecs.candidatesRange[0]} garotos se destacaram nos testes e aguardam sua aprovação abaixo.`,
    });
  };

  const handleApproveBoy = (candidateId: string) => {
    soundEngine.playClick();
    const res = onRecruitCandidate(candidateId);
    if (!res.success) {
      soundEngine.playWhistle(false);
      setFeedback({
        type: 'error',
        text: res.errorMessage || `Limite de ${maxYouthPlayers} jogadores na base atingido.`,
      });
      return;
    }

    soundEngine.playFanfare();
    setFeedback({
      type: 'success',
      text: `${res.boyName || 'Garoto'} foi aprovado na peneira e integrado ao alojamento da base (${academy.players.length + 1}/${maxYouthPlayers})!`,
    });
  };

  const handlePromoteToPro = (boy: YouthAcademyBoy) => {
    const res = onPromoteBoy(boy.id);
    if (!res.success) {
      soundEngine.playWhistle(false);
      setFeedback({
        type: 'error',
        text: res.errorMessage || 'Não foi possível promover o atleta.',
      });
      return;
    }

    soundEngine.playFanfare();
    confetti({ particleCount: 75, spread: 65 });
    setFeedback({
      type: 'success',
      text: `${boy.player.name} (${boy.player.detailedRole}, ${boy.player.age} anos) assinou contrato profissional e subiu para o elenco principal do ${userClub.name}!`,
    });
  };

  const handleUpgradeStructure = () => {
    soundEngine.playClick();
    const res = onUpgradeYouthAcademy();
    if (!res.success) {
      soundEngine.playWhistle(false);
      setFeedback({
        type: 'error',
        text: res.errorMessage || 'Não foi possível iniciar a ampliação do CT da Base.',
      });
      return;
    }
    soundEngine.playFanfare();
    const nextMax = getYouthFacilitySpecs(res.newLevel || Math.min(5, youthLevel + 1)).maxPlayers;
    setFeedback({
      type: 'success',
      text: `Obra do CT da Base Nível ${res.newLevel || youthLevel + 1}/5 iniciada (${upgradeDays} dias)! Ao concluir, o alojamento subirá para ${nextMax} vagas.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Inline Feedback Banner */}
      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs ${
            feedback.type === 'success'
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-white font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Youth Academy Capacity & Infrastructure Overview */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Categorias de Base do {userClub.shortName} · Alojamento & Peneiras
              </h3>
              <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                <span>{youthSpecs.title}</span>
                <span className="mx-1.5">·</span>
                <span>Capacidade: {maxYouthPlayers} atletas na base</span>
                <span className="mx-1.5">·</span>
                <span>
                  Elenco Pro:{' '}
                  <strong
                    className={
                      userClub.squad.length >= MAX_SQUAD_SIZE
                        ? 'text-amber-300'
                        : 'text-emerald-300'
                    }
                  >
                    {userClub.squad.length}/{MAX_SQUAD_SIZE}
                  </strong>
                </span>
                <span className="mx-1.5">·</span>
                <span>CT Base Nv.{youthLevel}/5</span>
                <span className="mx-1.5">·</span>
                <span>Evolução {youthSpecs.dailyXpMult.toFixed(2)}x</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {activeYouthProject ? (
              <div className="px-3.5 py-2 rounded-lg bg-amber-950/40 border border-amber-500/40 text-xs font-semibold text-amber-300 whitespace-nowrap shrink-0 tabular-nums">
                Obra Nv.{activeYouthProject.targetLevel} em andamento ·{' '}
                {getProjectProgressInfo(activeYouthProject, currentDate).daysRemaining}d restantes
              </div>
            ) : (
              youthLevel < 5 && (
                <button
                  type="button"
                  onClick={handleUpgradeStructure}
                  className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-sky-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums flex items-center gap-1.5"
                >
                  <ArrowUpRight className="w-3.5 h-3.5 text-sky-400" />
                  <span>
                    Iniciar Obra Base Nv.{youthLevel + 1} ({formatCompactCurrency(upgradeCost)} · {upgradeDays}d)
                  </span>
                </button>
              )
            )}
          </div>
        </div>

        {/* Dynamic Capacity Visual Occupancy Meter (4 to 16 slots by level) */}
        <div className="bg-slate-900/70 border border-slate-800/90 rounded-xl p-4 space-y-2.5 tabular-nums">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-200">
              Ocupação do Alojamento da Base:{' '}
              <strong className={isAcademyFull ? 'text-amber-400' : 'text-emerald-400'}>
                {academy.players.length}/{maxYouthPlayers} jogadores
              </strong>
            </span>
            <span className="text-slate-400">
              {openSlots > 0
                ? `${openSlots} ${openSlots === 1 ? 'vaga aberta' : 'vagas abertas'} para novos garotos`
                : youthLevel < 5
                ? `Base completa (${academy.players.length}/${maxYouthPlayers}) — amplie o CT para até ${getYouthFacilitySpecs(youthLevel + 1).maxPlayers} vagas`
                : `Base completa (${academy.players.length}/${maxYouthPlayers}) — promova ou dispense para abrir vaga`}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {Array.from({ length: Math.max(maxYouthPlayers, academy.players.length) }).map((_, idx) => {
              const filled = idx < academy.players.length;
              return (
                <div
                  key={idx}
                  className={`h-2.5 flex-1 rounded-sm transition-colors ${
                    filled
                      ? isAcademyFull
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                      : 'bg-slate-800'
                  }`}
                  title={
                    filled
                      ? `Vaga ${idx + 1}: ${academy.players[idx]?.player.name}`
                      : `Vaga ${idx + 1}: Disponível`
                  }
                />
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 pt-0.5">
            <span>Peneiras realizadas: {academy.totalTryoutsHeld}</span>
            <span>·</span>
            <span>Garotos promovidos ao profissional: {academy.totalPromotedCount}</span>
            <span>·</span>
            <span>Pesquisa atual: {youthSpecs.candidatesRange[0]}–{youthSpecs.candidatesRange[1]} garotos/peneira</span>
          </div>
        </div>
      </div>

      {/* SECTION 1: ORGANIZAR PENEIRAS PARA RECRUTAR GAROTOS */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Search className="w-4 h-4 text-sky-400" />
              <span>Organizar Peneira (Recrutamento de Garotos)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Abra avaliações para garotos de 15 a 18 anos, analise o relatório da banca técnica e aprove os melhores nomes para as {maxYouthPlayers} vagas da base.
            </p>
          </div>
        </div>

        {/* Tryout Tier Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {(['COMUNITARIA', 'ESTADUAL', 'NACIONAL'] as YouthTryoutTier[]).map((tierKey) => {
            const tier = YOUTH_TRYOUT_TIERS[tierKey];
            const cost = getTryoutCost(userClub, tierKey);
            const isUnlocked = youthSpecs.allowedTiers.includes(tierKey);
            const reqLv = getRequiredYouthLevelForTryoutTier(tierKey);
            const active = effectiveSelectedTier === tierKey && isUnlocked;
            const [minC, maxC] = youthSpecs.candidatesRange;
            const revealedCount =
              minC === maxC
                ? minC
                : tierKey === 'NACIONAL'
                ? maxC
                : tierKey === 'ESTADUAL'
                ? Math.round((minC + maxC) / 2)
                : minC;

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
                    ? 'bg-slate-900/30 border-slate-800/70 text-slate-500 opacity-65 cursor-not-allowed'
                    : active
                    ? 'bg-sky-950/40 border-sky-400 text-white cursor-pointer'
                    : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900 cursor-pointer'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className={`font-bold text-sm ${isUnlocked ? 'text-white' : 'text-slate-400'}`}>
                      {tier.label}
                    </h4>
                    {!isUnlocked && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400 shrink-0 whitespace-nowrap">
                        <Lock className="w-3 h-3" />
                        CT Base Nv.{reqLv}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{tier.description}</p>
                </div>

                <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-xs tabular-nums">
                  <span className="text-slate-300">
                    {isUnlocked ? (
                      <>
                        Revela <strong>{revealedCount} garotos</strong>
                      </>
                    ) : (
                      <span className="text-slate-500">Bloqueada no Nv.{youthLevel}</span>
                    )}
                  </span>
                  <strong className="text-emerald-400 font-mono font-bold">
                    {formatCurrency(cost)}
                  </strong>
                </div>
              </button>
            );
          })}
        </div>

        {/* Filters & Run Tryout Action */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-slate-400">
                Posição Buscada na Peneira
              </label>
              <select
                value={roleFocus}
                onChange={(e) => setRoleFocus(e.target.value as DetailedRole | 'ALL')}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400"
              >
                <option value="ALL">Todas as Posições</option>
                <option value="GOL">Goleiros (GOL)</option>
                <option value="LAT">Laterais (LAT)</option>
                <option value="ZAG">Zagueiros (ZAG)</option>
                <option value="VOL">Volantes (VOL)</option>
                <option value="MEI">Meias Armadores (MEI)</option>
                <option value="ATA">Atacantes (ATA)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-slate-400">
                Faixa Etária dos Garotos
              </label>
              <select
                value={ageGroup}
                onChange={(e) => setAgeGroup(e.target.value as YouthAgeGroupFilter)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400"
              >
                <option value="ALL">Todas (15 a 18 anos)</option>
                <option value="SUB_15">Sub-15 (15 anos)</option>
                <option value="SUB_17">Sub-17 (16 e 17 anos)</option>
                <option value="SUB_20">Sub-20 (18 anos)</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExecuteTryout}
            className="px-5 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-black text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums shadow-lg shadow-sky-500/15"
          >
            Realizar Peneira ({formatCurrency(currentTryoutCost)})
          </button>
        </div>

        {/* Tryout Evaluation Board (Boys Discovered in Last Tryout) */}
        {activeTryoutCandidates.length > 0 && (
          <div className="pt-2 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-4">
              <div>
                <h4 className="text-sm font-bold text-white">
                  Garotos Avaliados na Última Peneira ({pendingTryoutCandidates.length} aguardando decisão)
                </h4>
                <p className="text-xs text-slate-400">
                  {academy.lastTryoutLabel || 'Peneira Oficial'} · Aprove os melhores talentos para integrarem o grupo de até {maxYouthPlayers} atletas da base.
                </p>
              </div>
              <span className="text-xs text-slate-400 tabular-nums">
                Vagas livres na base: <strong className="text-white">{openSlots}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {activeTryoutCandidates.map((cand) => {
                const p = cand.player;
                const pot = p.potential || p.overall + 8;
                const isGem = cand.potentialTier === 'Joia da Base';

                return (
                  <div
                    key={cand.id}
                    className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                      cand.recruited
                        ? 'bg-emerald-950/20 border-emerald-500/40'
                        : isGem
                        ? 'bg-slate-900/90 border-amber-500/40'
                        : 'bg-slate-900/70 border-slate-800'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <PlayerAvatar
                            player={p}
                            club={userClub}
                            clubPrimaryColor={userClub.colors.primary}
                            clubTextColor={userClub.colors.text}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.playClick();
                                inspection?.inspectPlayer(p, userClub);
                              }}
                              className="font-bold text-sm text-white hover:text-sky-300 transition-colors truncate block text-left cursor-pointer max-w-full"
                            >
                              {p.name}
                            </button>
                            <p className="text-xs text-slate-400 tabular-nums mt-0.5">
                              <strong className="text-sky-300">{p.detailedRole}</strong>
                              <span className="mx-1.5">·</span>
                              <span>{p.age} anos ({cand.categoryLabel})</span>
                              <span className="mx-1.5">·</span>
                              <span>{formatPlayerNationalityFull(p, userClub.country)}</span>
                              <span className="mx-1.5">·</span>
                              <span>{cand.originCity}</span>
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0 tabular-nums">
                          <div className="text-xs text-slate-400">OVR / POT</div>
                          <div className="text-sm font-mono font-black text-white">
                            {p.overall} <span className="text-slate-500">/</span>{' '}
                            <span className="text-sky-400">{pot}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-xs text-slate-300 flex flex-wrap items-center gap-1.5">
                        <Star
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isGem ? 'text-amber-400 fill-amber-400' : 'text-sky-400'
                          }`}
                        />
                        <span className={isGem ? 'text-amber-300 font-semibold' : 'text-sky-300 font-semibold'}>
                          {cand.potentialTier}
                        </span>
                        <span className="text-slate-600">·</span>
                        <span className="text-slate-400">{p.specialSkill}</span>
                        <span className="text-slate-600">·</span>
                        <span className="text-slate-400">{p.preferredFoot}</span>
                      </div>

                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        “{cand.evaluatorNote}”
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
                      {cand.recruited ? (
                        <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Integrado à Base do Clube</span>
                        </span>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              onDismissCandidate(cand.id);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Dispensar
                          </button>

                          <button
                            type="button"
                            disabled={isAcademyFull}
                            onClick={() => handleApproveBoy(cand.id)}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                              isAcademyFull
                                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 cursor-pointer'
                            }`}
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>{isAcademyFull ? 'Base Lotada (10/10)' : 'Aprovar para a Base'}</span>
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
      </div>

      {/* SECTION 1.5: CENTRO DE TREINAMENTO DA BASE */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Dumbbell className="w-4 h-4 text-emerald-400" />
              <span>Treinamento das Categorias de Base</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Configure o programa técnico da base para lapidar os garotos antes de subirem ao profissional (idade mínima de promoção: <strong className="text-slate-200">{MIN_YOUTH_PROMOTION_AGE} anos</strong>).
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
                  confetti({ particleCount: 45, spread: 55, origin: { y: 0.65 } });
                  const evoText = res.evolvedBoys
                    .map((b) => `${b.name} (${b.role} → OVR ${b.newOvr})`)
                    .join(', ');
                  setFeedback({
                    type: 'success',
                    text: `Treino Especial da Base concluído com ${res.trainedCount} atletas! Evolução imediata: ${evoText}.`,
                  });
                } else {
                  setFeedback({
                    type: 'success',
                    text: `Treino Especial da Base concluído! Todos os ${res.trainedCount} garotos receberam um salto de evolução no CT da Base.`,
                  });
                }
              } else {
                setFeedback({
                  type: 'error',
                  text: res.errorMessage || 'Não foi possível realizar o treino da base.',
                });
              }
            }}
            className={`px-4 py-2.5 rounded-xl font-black text-xs transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 tabular-nums ${
              trainingCooldownDays > 0 || academy.players.length === 0
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 cursor-pointer'
            }`}
          >
            <Flame className="w-4 h-4" />
            <span>
              {trainingCooldownDays > 0
                ? `Treino Especial em ${trainingCooldownDays} ${trainingCooldownDays === 1 ? 'dia' : 'dias'}`
                : `Executar Treino Especial da Base (a cada ${YOUTH_TRAINING_COOLDOWN_DAYS}d)`}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Foco Coletivo */}
          <div className="lg:col-span-8 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-300">Foco Coletivo da Base</span>
              <span className="text-[11px] text-emerald-400 font-medium">
                {activeFocusMeta.label}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {YOUTH_TRAINING_FOCUSES.map((focus) => {
                const isSelected = activeTrainingFocus === focus.id;
                return (
                  <button
                    key={focus.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onUpdateTrainingPlan?.({ trainingFocus: focus.id });
                    }}
                    className={`px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-500/15 border-emerald-400/70 text-white'
                        : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-bold">{focus.shortLabel}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                      Ideal: {focus.idealRoles.join(', ')}
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {activeFocusMeta.description}
            </p>
          </div>

          {/* Intensidade */}
          <div className="lg:col-span-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-300">Intensidade de Carga</span>
              <span className="text-[11px] text-sky-400 font-mono font-semibold">
                {activeIntensityMeta.multiplier.toFixed(2)}x XP
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {YOUTH_TRAINING_INTENSITIES.map((inten) => {
                const isSelected = activeTrainingIntensity === inten.id;
                const lockedIntensity = inten.id === 'INTENSO' && !youthSpecs.allowIntenseTraining;
                return (
                  <button
                    key={inten.id}
                    type="button"
                    disabled={lockedIntensity}
                    onClick={() => {
                      if (lockedIntensity) return;
                      soundEngine.playClick();
                      onUpdateTrainingPlan?.({ trainingIntensity: inten.id });
                    }}
                    className={`px-2.5 py-2.5 rounded-xl border text-center transition-colors ${
                      lockedIntensity
                        ? 'bg-slate-900/30 border-slate-800/60 text-slate-600 cursor-not-allowed'
                        : isSelected
                        ? 'bg-sky-500/15 border-sky-400/70 text-white cursor-pointer'
                        : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700 cursor-pointer'
                    }`}
                  >
                    <div className="text-xs font-bold flex items-center justify-center gap-1">
                      {lockedIntensity && <Lock className="w-3 h-3 text-amber-400" />}
                      <span>{inten.label}</span>
                    </div>
                    <div className="text-[10px] font-mono text-sky-300 mt-0.5">
                      {lockedIntensity ? 'CT Base Nv.3+' : `${inten.multiplier.toFixed(2)}x`}
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {activeIntensityMeta.description}
            </p>
          </div>
        </div>
      </div>

      {/* SECTION 2: ELENCO DA BASE DO CLUBE */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2 tabular-nums">
              <Users className="w-4 h-4 text-emerald-400" />
              <span>
                Elenco da Base do Clube ({academy.players.length}/{maxYouthPlayers} Jogadores)
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Garotos evoluem diariamente conforme o foco do CT da Base e os treinos especiais. Promoção ao profissional liberada a partir dos {MIN_YOUTH_PROMOTION_AGE} anos.
            </p>
          </div>

          {/* Role Filter */}
          <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg overflow-x-auto">
            {(['ALL', 'GOL', 'LAT', 'ZAG', 'VOL', 'MEI', 'ATA'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setRosterRoleFilter(r);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  rosterRoleFilter === r
                    ? 'bg-slate-800 text-white font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {r === 'ALL' ? 'Todos' : r}
              </button>
            ))}
          </div>
        </div>

        {filteredAcademyPlayers.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-300">
              Nenhum garoto encontrado nesta posição na base ({academy.players.length}/{maxYouthPlayers} vagas ocupadas).
            </p>
            <p className="text-xs text-slate-500">
              Realize uma peneira acima para recrutar novos talentos Sub-15, Sub-17 e Sub-20!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAcademyPlayers.map((boy) => {
              const p = boy.player;
              const pot = p.potential || p.overall + 6;
              const progress = Math.min(100, Math.floor(p.trainingProgress || 0));
              const isConfirmingRelease = confirmReleaseId === boy.id;
              const eligibility = canPromoteYouthBoy(boy);
              const trainRate = getYouthBoyTrainingRate(userClub, boy);
              const initialOvr =
                boy.initialOverall ?? Math.max(45, p.overall - (p.evolutionsCount || 0));
              const gainedInAcademy = Math.max(0, p.overall - initialOvr);

              return (
                <div
                  key={boy.id}
                  className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3.5"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <PlayerAvatar
                          player={p}
                          club={userClub}
                          clubPrimaryColor={userClub.colors.primary}
                          clubTextColor={userClub.colors.text}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              inspection?.inspectPlayer(p, userClub);
                            }}
                            className="font-bold text-sm sm:text-base text-white hover:text-sky-300 transition-colors truncate block text-left cursor-pointer max-w-full"
                          >
                            {p.name}
                          </button>
                          <p className="text-xs text-slate-400 tabular-nums mt-0.5">
                            <strong className="text-sky-300">{p.detailedRole}</strong>
                            <span className="mx-1.5">·</span>
                            <span>{p.age} anos ({boy.categoryLabel})</span>
                            <span className="mx-1.5">·</span>
                            <span>{formatPlayerNationalityFull(p, userClub.country)}</span>
                            <span className="mx-1.5">·</span>
                            <span>{boy.originCity}</span>
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0 tabular-nums">
                        <span className="block text-[11px] text-slate-500">Força / Potencial</span>
                        <strong className="text-base font-mono font-black text-white">
                          {p.overall} <span className="text-slate-600">/</span>{' '}
                          <span className="text-emerald-400">{pot}</span>
                        </strong>
                        {gainedInAcademy > 0 && (
                          <span className="block text-[10px] font-bold text-emerald-400">
                            ▲ +{gainedInAcademy} na base
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Clean Unboxed Metadata */}
                    <div className="text-xs text-slate-300 flex flex-wrap items-center gap-1.5 tabular-nums">
                      <span
                        className={
                          boy.potentialTier === 'Joia da Base'
                            ? 'text-amber-300 font-semibold'
                            : 'text-emerald-300 font-semibold'
                        }
                      >
                        {boy.potentialTier}
                      </span>
                      <span className="text-slate-600">·</span>
                      <span className="text-slate-300">{p.specialSkill}</span>
                      <span className="text-slate-600">·</span>
                      <span className="text-slate-400">{p.preferredFoot}</span>
                      {!eligibility.allowed && (
                        <>
                          <span className="text-slate-600">·</span>
                          <span className="text-amber-300 font-semibold">
                            Sobe aos {MIN_YOUTH_PROMOTION_AGE} anos (falta {eligibility.yearsRemaining}{' '}
                            {eligibility.yearsRemaining === 1 ? 'ano' : 'anos'})
                          </span>
                        </>
                      )}
                    </div>

                    {/* Individual Training Focus + Live Synergy */}
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/70 border border-slate-800/80 rounded-lg px-2.5 py-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <TrendingUp className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <label
                          htmlFor={`youth-focus-${boy.id}`}
                          className="text-[11px] text-slate-400 whitespace-nowrap"
                        >
                          Foco:
                        </label>
                        <select
                          id={`youth-focus-${boy.id}`}
                          value={boy.individualFocus || 'PADRAO'}
                          onChange={(e) => {
                            soundEngine.playClick();
                            onSetBoyFocus?.(
                              boy.id,
                              e.target.value as YouthTrainingFocus | 'PADRAO'
                            );
                          }}
                          className="bg-slate-900 border border-slate-700 rounded-md px-2 py-1 text-[11px] text-white font-semibold focus:outline-none focus:border-emerald-400 cursor-pointer"
                        >
                          <option value="PADRAO">
                            Padrão da Base ({activeFocusMeta.shortLabel})
                          </option>
                          {YOUTH_TRAINING_FOCUSES.map((f) => (
                            <option key={f.id} value={f.id}>
                              {f.shortLabel}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="text-[11px] font-mono tabular-nums flex items-center gap-1.5">
                        <span
                          className={
                            trainRate.synergyLabel === 'Sinergia Alta'
                              ? 'text-emerald-400 font-bold'
                              : trainRate.synergyLabel === 'Sinergia Boa'
                              ? 'text-sky-400 font-semibold'
                              : 'text-slate-400'
                          }
                        >
                          {trainRate.synergyLabel}
                        </span>
                        <span className="text-slate-600">·</span>
                        <span className="text-slate-200 font-semibold">+{trainRate.dailyXp.toFixed(1)}%/dia</span>
                      </div>
                    </div>

                    {/* Youth Development Progress Bar */}
                    <div className="space-y-1 tabular-nums">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">
                          Evolução no CT da Base {gainedInAcademy > 0 ? `(entrou ${initialOvr} → ${p.overall})` : ''}
                        </span>
                        <span className="font-mono text-sky-400 font-semibold">
                          {p.overall >= pot ? 'Teto atingido na base' : `${progress}% para OVR ${p.overall + 1}`}
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-400 transition-all duration-200"
                          style={{ width: `${Math.max(6, progress)}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 tabular-nums pt-0.5">
                      <span>Passe estimado: <strong className="text-slate-200 font-mono">{formatCompactCurrency(p.marketValue)}</strong></span>
                      <span>1º Contrato Pro: <strong className="text-slate-200 font-mono">{formatCurrency(p.wage)}/mês</strong></span>
                    </div>
                  </div>

                  {/* Actions: Promote to Senior Squad (>=16 only) or Release from 10-slot Base */}
                  <div className="pt-3 border-t border-slate-800/90 flex flex-wrap items-center justify-between gap-2">
                    {isConfirmingRelease ? (
                      <div className="flex items-center gap-2 w-full justify-between">
                        <span className="text-xs text-rose-300">Liberar vaga na base?</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setConfirmReleaseId(null)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              onReleaseBoy(boy.id);
                              setConfirmReleaseId(null);
                              setFeedback({
                                type: 'success',
                                text: `${p.name} foi liberado das categorias de base. Vaga aberta no alojamento (${academy.players.length - 1}/${maxYouthPlayers}).`,
                              });
                            }}
                            className="px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-slate-950 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Confirmar Dispensa
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setConfirmReleaseId(boy.id);
                          }}
                          className="px-3 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-rose-300 text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                          title="Dispensar da base para abrir vaga"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Dispensar</span>
                        </button>

                        {eligibility.allowed ? (
                          <button
                            type="button"
                            onClick={() => handlePromoteToPro(boy)}
                            className="px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-black text-xs transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>Promover ao Profissional</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled
                            title={eligibility.reason}
                            className="px-3.5 py-2 rounded-lg bg-slate-800/90 border border-slate-700 text-slate-400 font-bold text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-not-allowed"
                          >
                            <Lock className="w-3.5 h-3.5 text-amber-400" />
                            <span>
                              Subir aos {MIN_YOUTH_PROMOTION_AGE} anos ({p.age} anos)
                            </span>
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
