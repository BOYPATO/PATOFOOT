import React, { useEffect, useMemo, useState } from 'react';
import {
  Club,
  CompetitionType,
  IndividualAwardRecord,
  Player,
  SeasonBestXIArchiveEntry,
  WorldBallonDorAward,
} from '../types/game';
import { soundEngine } from '../services/soundEngine';
import { PlayerAvatar } from './PlayerAvatar';
import { ClubCrest } from './ClubCrest';
import {
  getNationalityInfo,
  resolvePlayerNationality,
} from '../utils/nationalityUtils';
import { computeDefaultReleaseClause } from '../utils/contractLifecycleEngine';
import {
  formatLoanDurationLabel,
  resolveLoanScheduleInfo,
  resolvePlayerFullMonthlyWage,
} from '../utils/loanEngine';
import {
  isPlayerSuspendedInCompetition,
  getPlayerSuspensionInCompetition,
} from '../utils/suspensionEngine';
import { COMPETITIONS_CATALOG } from '../utils/competitionsEngine';
import {
  getPlayerVersatilityProfile,
  resolveClubLineupTacticalReport,
} from '../utils/tacticalPositioningEngine';
import { ROLE_FULL_LABEL_PT } from '../utils/playerOrdering';
import {
  resolvePlayerAttributes,
  resolvePlayerPlayStyle,
} from '../utils/playerAttributesEngine';
import {
  AlertTriangle,
  Award,
  BatteryCharging,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  Calendar,
  Dumbbell,
  FileSignature,
  Footprints,
  Globe,
  Handshake,
  HeartPulse,
  Scale,
  Shield,
  ShoppingBag,
  Sparkles,
  Tag,
  TrendingUp,
  Trophy,
  Crown,
  UserCheck,
  Users,
  X,
} from 'lucide-react';

interface PlayerDetailsModalProps {
  player: Player;
  club?: Club | null;
  userClub: Club;
  allClubs: Club[];
  currentDate?: string;
  upcomingCompetition?: CompetitionType;
  isCalledUpToSelecao?: boolean;
  isWatchlisted?: boolean;
  onToggleWatchlist?: (playerId: string) => void;
  onComparePlayer?: (player: Player, club?: Club | null) => void;
  onToggleBench?: (player: Player) => void;
  onNavigateUserArea?: (area: 'pitch' | 'contracts' | 'training' | 'management') => void;
  onOpenMarketForPlayer?: (player: Player) => void;
  onInspectClub?: (clubId: string) => void;
  individualAwardsHistory?: IndividualAwardRecord[];
  worldBallonDorHistory?: WorldBallonDorAward[];
  seasonBestXIHistory?: SeasonBestXIArchiveEntry[];
  onClose: () => void;
}

export const PlayerDetailsModal: React.FC<PlayerDetailsModalProps> = ({
  player,
  club,
  userClub,
  allClubs,
  currentDate,
  upcomingCompetition,
  isCalledUpToSelecao = false,
  isWatchlisted = false,
  onToggleWatchlist,
  onComparePlayer,
  onToggleBench,
  onNavigateUserArea,
  onOpenMarketForPlayer,
  onInspectClub,
  individualAwardsHistory = [],
  worldBallonDorHistory = [],
  seasonBestXIHistory = [],
  onClose,
}) => {
  const [detailTab, setDetailTab] = useState<'resumo' | 'posicoes' | 'contrato' | 'historico'>('resumo');

  useEffect(() => {
    setDetailTab('resumo');
  }, [player.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    }).format(val);

  const isUserPlayer = useMemo(() => {
    if (club?.id === userClub.id) return true;
    return userClub.squad.some((p) => p.id === player.id);
  }, [club?.id, userClub.id, userClub.squad, player.id]);

  // Always resolve freshest copy of player if in userClub or club
  const livePlayer = useMemo(() => {
    if (isUserPlayer) {
      return userClub.squad.find((p) => p.id === player.id) || player;
    }
    if (club) {
      return club.squad.find((p) => p.id === player.id) || player;
    }
    return player;
  }, [isUserPlayer, userClub.squad, club, player]);

  const effectiveClub = useMemo(() => {
    if (club) return club;
    if (isUserPlayer) return userClub;
    return allClubs.find((c) => c.squad.some((p) => p.id === livePlayer.id)) || null;
  }, [club, isUserPlayer, userClub, allClubs, livePlayer.id]);

  const parentLoanClub = useMemo(() => {
    if (!livePlayer.isLoan || !livePlayer.loanParentClubId) return null;
    return allClubs.find((c) => c.id === livePlayer.loanParentClubId) || null;
  }, [livePlayer.isLoan, livePlayer.loanParentClubId, allClubs]);

  const tacticalFit = useMemo(() => {
    if (!isUserPlayer || !livePlayer.isStarter) return null;
    const report = resolveClubLineupTacticalReport(userClub);
    return report.assignmentByPlayerId.get(livePlayer.id)?.fit || null;
  }, [isUserPlayer, livePlayer.isStarter, livePlayer.id, userClub]);

  const clubCountry = effectiveClub?.country || userClub.country || 'Brasil';
  const nationality = resolvePlayerNationality(livePlayer, clubCountry);
  const natInfo = getNationalityInfo(nationality, clubCountry);

  const isInjured = livePlayer.injuryWeeks > 0 || Boolean(livePlayer.injuryDetails);
  const injuryDays = livePlayer.injuryDetails
    ? livePlayer.injuryDetails.remainingDays
    : livePlayer.injuryWeeks * 7;

  const isSuspended = upcomingCompetition
    ? isPlayerSuspendedInCompetition(livePlayer, upcomingCompetition)
    : isPlayerSuspendedInCompetition(livePlayer);
  const activeSuspension = upcomingCompetition
    ? getPlayerSuspensionInCompetition(livePlayer, upcomingCompetition)
    : livePlayer.suspensions?.find((s) => s.matchesRemaining > 0);

  const benchCount = userClub.squad.filter((p) => !p.isStarter && p.isSubstitute).length;
  const canToggleBench =
    isUserPlayer &&
    !livePlayer.isStarter &&
    !isInjured &&
    !isSuspended &&
    (livePlayer.isSubstitute || benchCount < 11);

  const releaseClause =
    livePlayer.releaseClause || computeDefaultReleaseClause(livePlayer);
  const potential = Math.max(livePlayer.overall, livePlayer.potential || livePlayer.overall);
  const overallEvolution =
    typeof livePlayer.seasonStartOverall === 'number'
      ? livePlayer.overall - livePlayer.seasonStartOverall
      : 0;
  const fullWage = livePlayer.isLoan
    ? resolvePlayerFullMonthlyWage(livePlayer)
    : livePlayer.wage;

  const roleLabel = ROLE_FULL_LABEL_PT[livePlayer.detailedRole] || livePlayer.detailedRole;
  const versatilityProfile = useMemo(
    () => getPlayerVersatilityProfile(livePlayer),
    [livePlayer.overall, livePlayer.detailedRole, livePlayer.secondaryRoles]
  );
  const compatibleFunctionsText = useMemo(() => {
    const items: string[] = [
      `Setor ${versatilityProfile.sectorName}: ${versatilityProfile.allZeroPenaltyCodes.join(' · ')} (0 perda de OVR)`,
    ];
    if (versatilityProfile.learnedRoles.length > 0) {
      items.push(`Treinadas no CT: ${versatilityProfile.learnedRoles.join(', ')}`);
    }
    return items.join(' · ');
  }, [versatilityProfile]);

  const loanSchedule = useMemo(
    () => (livePlayer.isLoan ? resolveLoanScheduleInfo(livePlayer, currentDate) : null),
    [livePlayer, currentDate]
  );

  const contractStatusLabel = livePlayer.isLoan && loanSchedule
    ? `Empréstimo até ${loanSchedule.endDateBR} · ${loanSchedule.daysLabel} (${loanSchedule.termLabel})`
    : livePlayer.isLoan
    ? `Empréstimo (${formatLoanDurationLabel(livePlayer.loanRoundsRemaining, livePlayer.loanDurationMonths)})`
    : livePlayer.retiringAtSeasonEnd
    ? 'Aposentadoria ao fim da temporada'
    : livePlayer.preContractClubId
    ? `Pré-contrato assinado com ${livePlayer.preContractClubName || 'outro clube'}`
    : livePlayer.contractYears <= 1
    ? '1 ano restante (Último ano · Risco Bosman)'
    : `${livePlayer.contractYears} anos restantes`;

  const statusText = isInjured
    ? `DM (${injuryDays}d)`
    : isSuspended
    ? `Suspenso (${activeSuspension ? COMPETITIONS_CATALOG[activeSuspension.competition]?.shortName || activeSuspension.competition : 'Jogo'})`
    : livePlayer.isStarter
    ? 'Titular'
    : livePlayer.isSubstitute
    ? 'Reserva (Banco)'
    : isUserPlayer
    ? 'Não Relacionado'
    : effectiveClub
    ? 'No Elenco'
    : 'Livre no Mercado';

  const clubAccent = effectiveClub?.colors.primary || userClub.colors.primary || '#7ee259';
  const playerAttrs = useMemo(() => resolvePlayerAttributes(livePlayer), [livePlayer]);
  const playStyleMeta = useMemo(() => resolvePlayerPlayStyle(livePlayer), [livePlayer]);

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/85 flex items-start justify-center p-2 sm:p-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#0d1017] border border-white/[0.09] rounded-2xl shadow-2xl my-auto overflow-hidden flex flex-col max-h-[92dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Club-Reactive Header Profile Band */}
        <div
          className="shrink-0 p-4 sm:p-6 border-b border-white/[0.07]"
          style={{
            background: `radial-gradient(circle at 12% 20%, ${clubAccent}30 0%, transparent 58%), #0a0d13`,
          }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4 min-w-0">
              <div className="relative shrink-0">
                <PlayerAvatar
                  player={livePlayer}
                  clubPrimaryColor={effectiveClub?.colors.primary}
                  clubTextColor={effectiveClub?.colors.text}
                  size="xl"
                  showNumberFallback={false}
                  disableInspection
                  className="ring-2 ring-white/15"
                />
                {livePlayer.squadNumber > 0 && (
                  <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-md bg-[#090b0f] border border-white/15 font-mono text-[10px] font-black text-white tabular-nums shadow">
                    #{livePlayer.squadNumber}
                  </span>
                )}
              </div>

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                  <span className="font-mono font-black text-[#7ee259] uppercase">
                    {livePlayer.detailedRole}
                  </span>
                  <span className="text-slate-600" aria-hidden="true">·</span>
                  <span className="font-semibold text-slate-300">{roleLabel}</span>
                  {isCalledUpToSelecao && (
                    <>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="text-amber-300 font-bold">Seleção</span>
                    </>
                  )}
                  {livePlayer.isLoan && (
                    <>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="text-cyan-300 font-bold">Emprestado</span>
                    </>
                  )}
                </div>

                <h2 className="text-xl sm:text-2xl font-black text-white leading-tight truncate">
                  {livePlayer.name}
                </h2>

                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-300">
                  {effectiveClub ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (!isUserPlayer && onInspectClub) {
                          soundEngine.playClick();
                          onClose();
                          onInspectClub(effectiveClub.id);
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 ${
                        !isUserPlayer && onInspectClub
                          ? 'hover:text-sky-300 cursor-pointer transition-colors'
                          : 'cursor-default'
                      }`}
                    >
                      <ClubCrest club={effectiveClub} size="xs" rounded="md" />
                      <span className="font-semibold text-white">
                        {effectiveClub.name}
                        {isUserPlayer ? ' (Seu Clube)' : ''}
                      </span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Livre no Mercado</span>
                    </span>
                  )}
                  <span className="text-slate-600" aria-hidden="true">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium">
                    <span>{natInfo.flag}</span>
                    <span>{natInfo.country}</span>
                  </span>
                  <span className="text-slate-600" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono tabular-nums text-slate-200">
                    {livePlayer.age} anos
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 shrink-0">
              {/* Overall & Potential Box */}
              <div className="flex items-center gap-3 bg-[#11141b] border border-white/[0.09] rounded-xl px-3.5 py-2 tabular-nums text-center">
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                    OVR
                  </span>
                  <span
                    className={`text-2xl font-mono font-black leading-none ${
                      tacticalFit && tacticalFit.overallPenalty > 0
                        ? tacticalFit.isWrongPosition
                          ? 'text-rose-400'
                          : 'text-amber-300'
                        : 'text-white'
                    }`}
                  >
                    {tacticalFit ? tacticalFit.effectiveOverall : livePlayer.overall}
                  </span>
                  {tacticalFit && tacticalFit.overallPenalty > 0 && (
                    <span className="block text-[9px] text-rose-400 font-bold mt-0.5">
                      Base {livePlayer.overall}
                    </span>
                  )}
                </div>
                <div className="h-8 w-px bg-white/[0.08]" aria-hidden="true" />
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                    POT
                  </span>
                  <span className="text-2xl font-mono font-black leading-none text-[#7ee259]">
                    {potential}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onClose();
                }}
                title="Fechar ficha (Esc)"
                className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Out-of-position alert only when relevant */}
          {tacticalFit && tacticalFit.isOutOfPosition && (
            <div
              className={`mt-3 px-3 py-2 rounded-xl border text-xs flex items-center gap-2 tabular-nums ${
                tacticalFit.isWrongPosition
                  ? 'bg-rose-950/50 border-rose-500/40 text-rose-200'
                  : 'bg-amber-950/40 border-amber-500/40 text-amber-200'
              }`}
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{tacticalFit.reasonText}</span>
            </div>
          )}
        </div>

        {/* Clean 4-Tab Bar */}
        <div className="shrink-0 bg-[#0a0d13] border-b border-white/[0.07] px-4 sm:px-6 flex items-center gap-1 overflow-x-auto">
          {(
            [
              { id: 'resumo' as const, label: 'Resumo' },
              { id: 'posicoes' as const, label: 'Posições' },
              { id: 'contrato' as const, label: 'Contrato' },
              { id: 'historico' as const, label: 'Histórico' },
            ] as const
          ).map((tab) => {
            const isActive = detailTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setDetailTab(tab.id);
                }}
                className={`px-3.5 py-2.5 text-xs whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[#7ee259] text-white font-black'
                    : 'border-transparent text-slate-400 hover:text-slate-200 font-semibold'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Details Body (Tabbed) */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs">
          {/* TAB: POSIÇÕES */}
          {detailTab === 'posicoes' && (
          <div className="space-y-3">
            {compatibleFunctionsText && (
              <div className="px-3 py-2 rounded-xl bg-[#11141b] border border-white/[0.07] text-[11px] text-slate-300 flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-[#7ee259] shrink-0" />
                <span>
                  <strong className="text-slate-100">Versatilidade:</strong>{' '}
                  {compatibleFunctionsText}
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-sky-400" />
                <span>Posições no Setor &amp; Rendimento por Função</span>
              </h3>
              <span className="text-[10px] font-mono text-[#7ee259] font-bold">
                Sem perda: {versatilityProfile.allZeroPenaltyCodes.join(' · ')}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 tabular-nums">
              {versatilityProfile.sectorFitPreviews.map((item) => {
                const isZero = item.penalty === 0;
                const isWrong =
                  item.status === 'WRONG_POSITION' || item.status === 'CRITICAL_MISMATCH';
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border px-3 py-2 flex items-center justify-between gap-2 ${
                      isZero
                        ? 'bg-emerald-950/35 border-emerald-500/35'
                        : isWrong
                        ? 'bg-rose-950/30 border-rose-500/30'
                        : 'bg-amber-950/30 border-amber-500/30'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-slate-100 text-[11px] truncate">
                        {item.label}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 truncate">
                        {item.codes}
                      </div>
                    </div>
                    <div className="text-right font-mono shrink-0">
                      <div
                        className={`text-sm font-black leading-none ${
                          isZero
                            ? 'text-emerald-300'
                            : isWrong
                            ? 'text-rose-300'
                            : 'text-amber-300'
                        }`}
                      >
                        {item.effectiveOverall}
                      </div>
                      <div
                        className={`text-[9px] font-bold mt-0.5 ${
                          isZero
                            ? 'text-emerald-400/90'
                            : isWrong
                            ? 'text-rose-400'
                            : 'text-amber-400'
                        }`}
                      >
                        {isZero ? '0 perda' : `-${item.penalty} OVR`}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          )}

          {/* TAB: CONTRATO */}
          {detailTab === 'contrato' && (
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
              <FileSignature className="w-3.5 h-3.5 text-[#7ee259]" />
              <span>Contrato & Valores</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3">
                <span className="text-[11px] text-slate-400 block">Valor de Mercado</span>
                <strong className="text-sm font-mono font-black text-emerald-400 block mt-0.5">
                  {effectiveClub ? formatCurrency(livePlayer.marketValue) : 'Livre (R$ 0)'}
                </strong>
              </div>

              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3">
                <span className="text-[11px] text-slate-400 block">Salário Mensal</span>
                <strong className="text-sm font-mono font-black text-white block mt-0.5">
                  {formatCurrency(livePlayer.wage)}
                </strong>
                {livePlayer.isLoan && (
                  <span className="text-[10px] text-amber-300 block mt-0.5">
                    {livePlayer.loanWageContributionPct || 100}% de {formatCurrency(fullWage)}
                  </span>
                )}
              </div>

              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3">
                <span className="text-[11px] text-slate-400 block">
                  {livePlayer.isLoan ? 'Fim do Empréstimo' : 'Tempo de Contrato'}
                </span>
                <strong
                  className={`text-sm font-mono font-black block mt-0.5 ${
                    livePlayer.isLoan
                      ? loanSchedule?.isCritical
                        ? 'text-rose-400'
                        : 'text-amber-300'
                      : livePlayer.contractYears <= 1
                      ? 'text-amber-300'
                      : 'text-sky-300'
                  }`}
                >
                  {livePlayer.isLoan && loanSchedule
                    ? loanSchedule.daysLabel
                    : `${livePlayer.contractYears} ${
                        livePlayer.contractYears === 1 ? 'ano' : 'anos'
                      }`}
                </strong>
                {livePlayer.isLoan && loanSchedule && (
                  <span className="text-[10px] text-slate-300 font-mono block mt-0.5">
                    Até {loanSchedule.endDateBR} ({loanSchedule.roundsRemaining}r)
                  </span>
                )}
              </div>

              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3">
                <span className="text-[11px] text-slate-400 block">Multa Rescisória</span>
                <strong className="text-sm font-mono font-black text-slate-200 block mt-0.5">
                  {effectiveClub ? formatCurrency(releaseClause) : 'Sem Multa'}
                </strong>
              </div>
            </div>

            <div className="mt-2.5 bg-slate-900/50 border border-slate-800/80 rounded-xl px-3.5 py-2.5 space-y-2 text-[11px] text-slate-300">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <span>
                    <strong className="text-slate-200">Vínculo:</strong> {contractStatusLabel}
                  </span>
                </div>
                {livePlayer.isLoan && (
                  <span className="text-amber-300 font-semibold tabular-nums">
                    Clube de origem: {parentLoanClub?.name || 'Clube Cedente'}
                    {livePlayer.loanBuyOptionFee
                      ? ` · ${livePlayer.loanBuyObligation ? 'Obrigação' : 'Opção'} de compra: ${formatCurrency(livePlayer.loanBuyOptionFee)}`
                      : ''}
                  </span>
                )}
              </div>
              {livePlayer.isLoan && loanSchedule && (
                <div className="pt-1.5 border-t border-slate-800/70 space-y-1 tabular-nums">
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>Início: <strong className="text-slate-300">{loanSchedule.startDateBR}</strong></span>
                    <span className={loanSchedule.isEndingSoon ? 'text-amber-300 font-bold' : 'text-slate-400'}>
                      {loanSchedule.daysLabel} · {loanSchedule.elapsedPct}% cumprido
                    </span>
                    <span>Término: <strong className="text-amber-300">{loanSchedule.endDateBR}</strong></span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        loanSchedule.isCritical
                          ? 'bg-rose-500'
                          : loanSchedule.isEndingSoon
                          ? 'bg-amber-400'
                          : 'bg-sky-400'
                      }`}
                      style={{ width: `${Math.max(4, loanSchedule.elapsedPct)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
          )}

          {/* TAB: RESUMO */}
          {detailTab === 'resumo' && (
          <div className="space-y-4">
            {/* Quick Season Strip */}
            <div className="grid grid-cols-4 gap-2 text-center tabular-nums">
              <div className="bg-[#11141b] border border-white/[0.07] rounded-xl py-2.5 px-2">
                <span className="text-[10px] uppercase tracking-wider text-slate-500 block">Jogos</span>
                <strong className="text-base font-mono font-black text-white">{livePlayer.matches || 0}</strong>
              </div>
              <div className="bg-[#11141b] border border-white/[0.07] rounded-xl py-2.5 px-2">
                <span className="text-[10px] uppercase tracking-wider text-slate-500 block">Gols</span>
                <strong className="text-base font-mono font-black text-[#7ee259]">{livePlayer.goals || 0}</strong>
              </div>
              <div className="bg-[#11141b] border border-white/[0.07] rounded-xl py-2.5 px-2">
                <span className="text-[10px] uppercase tracking-wider text-slate-500 block">Assist.</span>
                <strong className="text-base font-mono font-black text-sky-400">{livePlayer.assists || 0}</strong>
              </div>
              <div className="bg-[#11141b] border border-white/[0.07] rounded-xl py-2.5 px-2">
                <span className="text-[10px] uppercase tracking-wider text-slate-500 block">Nota</span>
                <strong className="text-base font-mono font-black text-amber-300">
                  {livePlayer.matches > 0 && livePlayer.ratingAverage > 0
                    ? livePlayer.ratingAverage.toFixed(1)
                    : '—'}
                </strong>
              </div>
            </div>

            {/* Technical Attributes & PlayStyle Section */}
            <div className="bg-[#11141b] border border-white/[0.07] rounded-xl p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Sparkles className="w-3.5 h-3.5 text-[#7ee259] shrink-0" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                    Estilo: <strong className="text-[#7ee259]">{playStyleMeta.name}</strong>
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">
                  {playStyleMeta.matchEffectSummary}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2.5 tabular-nums">
                {(
                  [
                    { label: 'Velocidade', value: playerAttrs.pace },
                    {
                      label: livePlayer.position === 'GK' ? 'Jogo c/ Pés' : 'Finalização',
                      value: playerAttrs.shooting,
                    },
                    { label: 'Passe & Visão', value: playerAttrs.passing },
                    {
                      label: livePlayer.position === 'GK' ? 'Reflexos / Defesa' : 'Marcação / Defesa',
                      value: playerAttrs.defending,
                    },
                    { label: 'Físico & Fôlego', value: playerAttrs.physical },
                    { label: 'Bola Parada', value: playerAttrs.setPieces },
                  ] as const
                ).map((attr) => {
                  const barTone =
                    attr.value >= 84
                      ? 'bg-[#7ee259]'
                      : attr.value >= 75
                      ? 'bg-sky-400'
                      : attr.value >= 65
                      ? 'bg-amber-400'
                      : 'bg-slate-500';
                  const textTone =
                    attr.value >= 84
                      ? 'text-[#7ee259]'
                      : attr.value >= 75
                      ? 'text-sky-300'
                      : attr.value >= 65
                      ? 'text-amber-300'
                      : 'text-slate-300';
                  return (
                    <div key={attr.label} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400 font-medium truncate">{attr.label}</span>
                        <strong className={`font-mono font-black ${textTone}`}>{attr.value}</strong>
                      </div>
                      <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${barTone}`}
                          style={{ width: `${Math.max(8, Math.min(100, attr.value))}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-sky-400" />
              <span>Perfil Atlético & Situação</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 tabular-nums">
              <div className="bg-slate-900/60 border border-slate-800/90 rounded-xl p-3">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Footprints className="w-3 h-3 text-slate-400" />
                  <span>Pé Preferido</span>
                </span>
                <strong className="text-white font-bold block mt-1">
                  {livePlayer.preferredFoot}
                </strong>
              </div>

              <div className="bg-slate-900/60 border border-slate-800/90 rounded-xl p-3">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>Estilo & Especialidade</span>
                </span>
                <strong className="text-sky-300 font-bold block mt-1 truncate" title={playStyleMeta.description}>
                  {playStyleMeta.name}
                  {livePlayer.specialSkill && livePlayer.specialSkill.toLowerCase() !== playStyleMeta.name.toLowerCase()
                    ? ` · ${livePlayer.specialSkill}`
                    : ''}
                </strong>
              </div>

              <div className="bg-slate-900/60 border border-slate-800/90 rounded-xl p-3">
                <span className="text-[11px] text-slate-400 block">Status no Time</span>
                <strong
                  className={`font-bold block mt-1 ${
                    isInjured || isSuspended
                      ? 'text-rose-400'
                      : livePlayer.isStarter
                      ? 'text-emerald-400'
                      : livePlayer.isSubstitute
                      ? 'text-amber-300'
                      : 'text-slate-200'
                  }`}
                >
                  {statusText}
                </strong>
              </div>

              <div className="bg-slate-900/60 border border-slate-800/90 rounded-xl p-3">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Condição Física</span>
                  <strong className="font-mono text-white">{livePlayer.condition}%</strong>
                </div>
                <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden mt-2">
                  <div
                    className={`h-full ${
                      livePlayer.condition >= 80
                        ? 'bg-emerald-400'
                        : livePlayer.condition >= 60
                        ? 'bg-amber-400'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: `${Math.max(0, Math.min(100, livePlayer.condition))}%` }}
                  />
                </div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800/90 rounded-xl p-3">
                <span className="text-[11px] text-slate-400 block">Moral</span>
                <strong className="text-white font-bold block mt-1">{livePlayer.morale}</strong>
              </div>

              <div className="bg-slate-900/60 border border-slate-800/90 rounded-xl p-3">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-emerald-400" />
                  <span>Evolução na Temp.</span>
                </span>
                <strong
                  className={`font-mono font-bold block mt-1 ${
                    overallEvolution > 0
                      ? 'text-emerald-400'
                      : overallEvolution < 0
                      ? 'text-rose-400'
                      : 'text-slate-300'
                  }`}
                >
                  {overallEvolution > 0
                    ? `+${overallEvolution} OVR`
                    : overallEvolution < 0
                    ? `${overallEvolution} OVR`
                    : 'Estável (0)'}
                  {livePlayer.retrainingTargetRole && (
                    <span className="text-[10px] text-sky-300 font-normal ml-1.5">
                      · Adapt. {livePlayer.retrainingTargetRole} ({livePlayer.retrainingProgress || 0}%)
                    </span>
                  )}
                </strong>
              </div>
            </div>

            {isInjured && livePlayer.injuryDetails && (
              <div className="mt-2.5 bg-rose-950/35 border border-rose-500/35 rounded-xl p-3 text-rose-200 flex items-start gap-2">
                <HeartPulse className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">
                    {livePlayer.injuryDetails.injuryType} · {livePlayer.injuryDetails.stage} (
                    {injuryDays} dias restantes)
                  </div>
                  <div className="text-[11px] text-rose-300/80 mt-0.5">
                    {livePlayer.injuryDetails.treatmentPlan}
                  </div>
                </div>
              </div>
            )}
            </div>
          </div>
          )}

          {/* TAB: HISTÓRICO (Estatísticas + Prêmios Individuais) */}
          {detailTab === 'historico' && (
          <div className="space-y-5">
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>Estatísticas da Temporada & Seleção</span>
            </h3>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 text-center tabular-nums">
              <div className="bg-slate-900/60 border border-slate-800/90 rounded-xl p-2.5">
                <span className="text-[10px] text-slate-400 block">Jogos</span>
                <strong className="text-base font-mono font-black text-white">
                  {livePlayer.matches || 0}
                </strong>
              </div>
              <div className="bg-slate-900/60 border border-slate-800/90 rounded-xl p-2.5">
                <span className="text-[10px] text-slate-400 block">Gols</span>
                <strong className="text-base font-mono font-black text-emerald-400">
                  {livePlayer.goals || 0}
                </strong>
              </div>
              <div className="bg-slate-900/60 border border-slate-800/90 rounded-xl p-2.5">
                <span className="text-[10px] text-slate-400 block">Assist.</span>
                <strong className="text-base font-mono font-black text-sky-400">
                  {livePlayer.assists || 0}
                </strong>
              </div>
              <div className="bg-slate-900/60 border border-slate-800/90 rounded-xl p-2.5">
                <span className="text-[10px] text-slate-400 block">Nota</span>
                <strong className="text-base font-mono font-black text-amber-300">
                  {livePlayer.matches > 0 && livePlayer.ratingAverage > 0
                    ? livePlayer.ratingAverage.toFixed(1)
                    : '—'}
                </strong>
              </div>
              <div className="bg-slate-900/60 border border-slate-800/90 rounded-xl p-2.5">
                <span className="text-[10px] text-slate-400 block">Amarelos</span>
                <strong className="text-base font-mono font-black text-amber-400">
                  {livePlayer.yellowCards || 0}
                </strong>
              </div>
              <div className="bg-slate-900/60 border border-slate-800/90 rounded-xl p-2.5">
                <span className="text-[10px] text-slate-400 block">Seleção</span>
                <strong className="text-base font-mono font-black text-slate-200">
                  {livePlayer.internationalCaps || 0}J / {livePlayer.internationalGoals || 0}G
                </strong>
              </div>
            </div>
          </div>

          {/* 4. Currículo de Prêmios Individuais & Medalhas */}
          {(() => {
            const ca = livePlayer.careerAwards;
            const pastInd = individualAwardsHistory.filter((a) => a.playerId === livePlayer.id);
            const pastBd = worldBallonDorHistory.filter((b) => b.winner.playerId === livePlayer.id);
            const pastBestXI = seasonBestXIHistory.filter((s) =>
              s.bestXI.some((slot) => slot.playerId === livePlayer.id)
            );

            const ballonDorCount = Math.max(ca?.ballonDorCount || 0, pastBd.length);
            const mvpCount = Math.max(
              ca?.mvpCount || 0,
              pastInd.filter((a) => a.category === 'BEST_PLAYER').length
            );
            const topScorerCount = Math.max(
              ca?.topScorerCount || 0,
              pastInd.filter((a) => a.category === 'TOP_SCORER').length
            );
            const topAssisterCount = ca?.topAssisterCount || 0;
            const bestXICount = Math.max(ca?.bestXICount || 0, pastBestXI.length);
            const motmCount = ca?.motmCount || 0;
            const pomCount = ca?.playerOfMonthCount || 0;

            const honorsList = ca?.honors || [];
            const totalHonorsCount =
              ballonDorCount +
              mvpCount +
              topScorerCount +
              topAssisterCount +
              bestXICount +
              (ca?.bestGkCount || 0) +
              (ca?.revelationCount || 0) +
              (ca?.goldenBoyCount || 0);

            return (
              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5 text-amber-400" />
                    <span>Currículo de Prêmios Individuais</span>
                  </span>
                  {totalHonorsCount > 0 && (
                    <span className="font-mono text-amber-300 tabular-nums">
                      {totalHonorsCount} {totalHonorsCount === 1 ? 'conquista' : 'conquistas'}
                    </span>
                  )}
                </h3>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center tabular-nums">
                  <div className="bg-slate-900/60 border border-slate-800/90 rounded-xl p-2">
                    <span className="text-[10px] text-slate-400 block">Bola de Ouro</span>
                    <strong className={`text-sm font-mono font-black ${ballonDorCount > 0 ? 'text-amber-300' : 'text-slate-500'}`}>
                      {ballonDorCount}
                    </strong>
                  </div>
                  <div className="bg-slate-900/60 border border-slate-800/90 rounded-xl p-2">
                    <span className="text-[10px] text-slate-400 block">Craque Temp.</span>
                    <strong className={`text-sm font-mono font-black ${mvpCount > 0 ? 'text-amber-300' : 'text-slate-500'}`}>
                      {mvpCount}
                    </strong>
                  </div>
                  <div className="bg-slate-900/60 border border-slate-800/90 rounded-xl p-2">
                    <span className="text-[10px] text-slate-400 block">Melhor 11</span>
                    <strong className={`text-sm font-mono font-black ${bestXICount > 0 ? 'text-emerald-300' : 'text-slate-500'}`}>
                      {bestXICount}
                    </strong>
                  </div>
                  <div className="bg-slate-900/60 border border-slate-800/90 rounded-xl p-2">
                    <span className="text-[10px] text-slate-400 block">Artilheiro</span>
                    <strong className={`text-sm font-mono font-black ${topScorerCount > 0 ? 'text-emerald-400' : 'text-slate-500'}`}>
                      {topScorerCount}
                    </strong>
                  </div>
                  <div className="bg-slate-900/60 border border-slate-800/90 rounded-xl p-2">
                    <span className="text-[10px] text-slate-400 block">Garçom</span>
                    <strong className={`text-sm font-mono font-black ${topAssisterCount > 0 ? 'text-sky-300' : 'text-slate-500'}`}>
                      {topAssisterCount}
                    </strong>
                  </div>
                  <div className="bg-slate-900/60 border border-slate-800/90 rounded-xl p-2">
                    <span className="text-[10px] text-slate-400 block">MOTM / Mês</span>
                    <strong className={`text-sm font-mono font-black ${motmCount + pomCount > 0 ? 'text-amber-300' : 'text-slate-500'}`}>
                      {motmCount}/{pomCount}
                    </strong>
                  </div>
                </div>

                {honorsList.length > 0 ? (
                  <div className="mt-2.5 space-y-1.5 max-h-32 overflow-y-auto pr-1">
                    {honorsList.slice(0, 8).map((h) => (
                      <div
                        key={h.id}
                        className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-slate-900/75 border border-slate-800/80 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="font-bold text-white truncate">{h.title}</span>
                          <span className="text-slate-400 truncate text-[11px]">
                            · {h.competitionName} ({h.clubName})
                          </span>
                        </div>
                        <span className="font-mono font-bold text-amber-300 tabular-nums shrink-0 text-[11px]">
                          {h.year}
                          {h.statSummary ? ` · ${h.statSummary}` : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-[11px] text-slate-500">
                    Prêmios individuais conquistados (Melhor 11, Artilheiro, Garçom, Craque da Temporada e Bola de Ouro) ficam gravados aqui e valorizam o passe do atleta.
                  </p>
                )}
              </div>
            );
          })()}
          </div>
          )}
        </div>

        {/* Practical Action Footer */}
        <div className="px-5 py-3.5 border-t border-slate-800 bg-[#080e1a] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {onComparePlayer && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onClose();
                  onComparePlayer(livePlayer, effectiveClub);
                }}
                className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sky-300 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Scale className="w-3.5 h-3.5" />
                <span>Comparar Jogador</span>
              </button>
            )}

            {(!isUserPlayer || isWatchlisted) && onToggleWatchlist && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onToggleWatchlist(livePlayer.id);
                }}
                className={`px-3 py-2 rounded-xl border font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  isWatchlisted
                    ? 'bg-amber-400/15 border-amber-400/50 text-amber-300 hover:bg-rose-950/60 hover:border-rose-500/50 hover:text-rose-200'
                    : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
                }`}
              >
                {isWatchlisted ? (
                  <BookmarkCheck className="w-3.5 h-3.5 text-amber-400" />
                ) : (
                  <Bookmark className="w-3.5 h-3.5" />
                )}
                <span>{isWatchlisted ? 'Na Lista de Observação' : 'Observar Alvo'}</span>
              </button>
            )}

            {isUserPlayer && canToggleBench && onToggleBench && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onToggleBench(livePlayer);
                }}
                className={`px-3 py-2 rounded-xl border font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  livePlayer.isSubstitute
                    ? 'bg-amber-500/15 hover:bg-rose-500/20 border-amber-500/40 text-amber-300 hover:text-rose-200'
                    : 'bg-sky-500/15 hover:bg-sky-500/25 border-sky-500/40 text-sky-300'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>{livePlayer.isSubstitute ? 'Retirar do Banco' : 'Colocar no Banco'}</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isUserPlayer && onNavigateUserArea && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onClose();
                    onNavigateUserArea('pitch');
                  }}
                  className="px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Shield className="w-3.5 h-3.5 text-[#7ee259]" />
                  <span>Escalar</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onClose();
                    onNavigateUserArea('contracts');
                  }}
                  className="px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-amber-300 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <FileSignature className="w-3.5 h-3.5" />
                  <span>Renovar</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onClose();
                    onNavigateUserArea('training');
                  }}
                  className="px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Dumbbell className="w-3.5 h-3.5 text-sky-400" />
                  <span>Treinar</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onClose();
                    onNavigateUserArea('management');
                  }}
                  className="px-3 py-2 rounded-xl bg-[#7ee259]/15 hover:bg-[#7ee259]/25 border border-[#7ee259]/35 text-[#7ee259] font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Tag className="w-3.5 h-3.5" />
                  <span>Vender / Emprestar</span>
                </button>
              </>
            )}

            {!isUserPlayer && onOpenMarketForPlayer && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onClose();
                  onOpenMarketForPlayer(livePlayer);
                }}
                className="lime-cta-btn px-4 py-2 rounded-xl font-black text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Negociar no Mercado</span>
              </button>
            )}

            {!isUserPlayer && effectiveClub && onInspectClub && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onClose();
                  onInspectClub(effectiveClub.id);
                }}
                className="px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Briefcase className="w-3.5 h-3.5 text-[#7ee259]" />
                <span>Ver Clube</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
