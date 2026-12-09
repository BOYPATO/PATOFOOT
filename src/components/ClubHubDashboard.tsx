import React, { lazy, Suspense, useMemo, useState } from 'react';
import {
  Club,
  Fixture,
  GameSave,
  Player,
  SavedLineupProfile,
  SmartAdvanceSummary,
  Standing,
  TacticalPreset,
  TacticalSettings,
} from '../types/game';
import {
  buildRotatedRestedLineup,
  inspectPreMatchReadiness,
} from '../utils/quickLineupEngine';
import { getManagerSpecialtyProfile } from '../utils/managerSpecialtyEngine';
import { evaluateChallengeStatus } from '../utils/careerChallengesEngine';
import { CoachTipsBar } from './CoachTipsBar';

const DirectorAdvicePanel = lazy(() =>
  import('./DirectorAdvicePanel').then((m) => ({ default: m.DirectorAdvicePanel }))
);
const ManagementTipsPanel = lazy(() =>
  import('./ManagementTipsPanel').then((m) => ({ default: m.ManagementTipsPanel }))
);
import { CoachTipActionTarget } from '../utils/coachTipsEngine';
import { ClubCrest, CompetitionCrest } from './ClubCrest';
import { ClubKitSvg } from './ClubKitSvg';
import { resolveClubKitConfig } from '../utils/clubKitEngine';
import { soundEngine } from '../services/soundEngine';
import { getCurrentRealWorldSyncPeriod } from '../services/october2026SquadAiService';
import { formatCalendarDate, formatEuropeanSeason, daysBetween } from '../utils/calendarUtils';
import { COMPETITIONS_CATALOG } from '../utils/competitionsEngine';
import { getMatchRivalryInfo } from '../utils/rivalryEngine';
import { countActiveSponsors } from '../utils/sponsorEngine';
import { getTransferWindowStatus } from '../utils/transferWindowEngine';
import { getClubSectorRatings } from '../utils/clubRatingsEngine';
import { buildOpponentScoutReport } from '../utils/opponentScoutEngine';
import {
  getPreSeasonHemisphere,
  getPreSeasonWindowAvailability,
} from '../utils/preSeasonEngine';
import {
  SOUTH_AMERICAN_LEAGUES_META,
  getClubSouthAmericanLeagueId,
} from '../utils/southAmericaLeaguesEngine';
import {
  EUROPEAN_LEAGUES_META,
  getClubEuropeanLeagueId,
} from '../utils/europeLeaguesEngine';
import {
  WORLD_LEAGUES_META,
  getClubWorldLeagueId,
  isSplitCalendarClub,
} from '../utils/worldLeaguesEngine';
import {
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  FastForward,
  FileSignature,
  Handshake,
  HeartPulse,
  Mail,
  PlayCircle,
  Shield,
  ShoppingBag,
  Sparkles,
  Trophy,
  Users,
  Wallet,
  Zap,
  Globe,
  RefreshCw,
  CheckCircle2,
  Flame,
  Compass,
  Sliders,
  Award,
  X,
  AlertTriangle,
  BookmarkCheck,
  ShieldAlert,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  Eye,
  Crown,
  Star,
} from 'lucide-react';
import {
  buildSeasonAwardsAndBestXI,
  buildTeamOfTheRound,
  computeCompetitionPlayerStats,
} from '../utils/statsCentralEngine';

interface ClubHubDashboardProps {
  userClub: Club;
  allClubs: Club[];
  gameState: GameSave;
  upcomingFixture?: Fixture | null;
  upcomingOpponent?: Club | null;
  isTodayMatchDay: boolean;
  onNavigateTab: (tab: string) => void;
  onOpenStandingsSubTab?: (subTab: 'stats' | 'totw' | 'tots') => void;
  onOpenContracts: () => void;
  onInspectClub: (clubId: string) => void;
  onInspectClubPlayer?: (clubId: string, playerId: string) => void;
  onOpenMarketTarget?: (
    tab: 'ai_director' | 'watchlist' | 'all' | 'free' | 'bosman',
    searchQuery?: string
  ) => void;
  onToggleWatchlistPlayer?: (playerId: string) => void;
  onUpdateTactics?: (tactics: TacticalSettings) => void;
  onApplyAssistantLineup?: (updatedSquad: Player[], updatedTactics: TacticalSettings) => void;
  onPlayMatch: () => void;
  onInstantResult?: () => void;
  onAdvanceToMatch: () => void;
  onFinishSeason: () => void;
  onSyncOverallsWithAI?: () => void;
  isSyncingOveralls?: boolean;
  overallSyncFeedback?: string | null;
  onOpenOct2026GlobalSyncModal?: () => void;
  onQuickSyncAllClubsOct2026?: () => void;
  onQuickSyncMyClubOct2026?: () => void;
  isSyncingOct2026Global?: boolean;
  isSyncingMyClubOct2026?: boolean;
  oct2026SyncedCount?: number;
  oct2026TotalClubsCount?: number;
  oct2026GlobalStatusText?: string | null;
  hasDismissedOnboarding?: boolean;
  onDismissOnboarding?: () => void;
  isDeadlineDayOpen?: boolean;
  deadlineDayClosesOn?: string;
  onOpenDeadlineDay?: () => void;
  smartAdvanceNotice?: string | null;
  smartAdvanceSummary?: SmartAdvanceSummary | null;
  onDismissSmartAdvanceNotice?: () => void;
  onOpenFirstRunTour?: () => void;
  onLoadTacticalPreset?: (preset: TacticalPreset) => void;
  onLoadLineupProfile?: (profile: SavedLineupProfile) => void;
  classicFastMode?: boolean;
  onToggleClassicFastMode?: () => void;
  onOpenFanFeed?: () => void;
  onOpenDilemmasModal?: () => void;
  onOpenPreSeason?: () => void;
  onDeclinePreSeason?: () => void;
  onOpenBoardRequests?: () => void;
  onOpenLoanedPlayers?: () => void;
  allFixtures?: Fixture[];
  onOpenClubPantheon?: () => void;
}

export const ClubHubDashboard: React.FC<ClubHubDashboardProps> = ({
  userClub,
  allClubs,
  gameState,
  upcomingFixture,
  upcomingOpponent,
  isTodayMatchDay,
  onNavigateTab,
  onOpenStandingsSubTab,
  onOpenFanFeed,
  onOpenDilemmasModal,
  onOpenPreSeason,
  onDeclinePreSeason,
  onOpenBoardRequests,
  onOpenLoanedPlayers,
  allFixtures = [],
  onOpenClubPantheon,
  onOpenContracts,
  onInspectClub,
  onInspectClubPlayer,
  onOpenMarketTarget,
  onToggleWatchlistPlayer,
  onUpdateTactics,
  onApplyAssistantLineup,
  onPlayMatch,
  onInstantResult,
  onAdvanceToMatch,
  onFinishSeason,
  onSyncOverallsWithAI,
  isSyncingOveralls = false,
  overallSyncFeedback,
  onOpenOct2026GlobalSyncModal,
  onQuickSyncAllClubsOct2026,
  onQuickSyncMyClubOct2026,
  isSyncingOct2026Global = false,
  isSyncingMyClubOct2026 = false,
  oct2026SyncedCount = 0,
  oct2026TotalClubsCount = 0,
  oct2026GlobalStatusText = null,
  hasDismissedOnboarding = true,
  onDismissOnboarding,
  isDeadlineDayOpen = false,
  deadlineDayClosesOn,
  onOpenDeadlineDay,
  smartAdvanceNotice = null,
  smartAdvanceSummary = null,
  onDismissSmartAdvanceNotice,
  onOpenFirstRunTour,
  onLoadTacticalPreset,
  onLoadLineupProfile,
  classicFastMode = false,
  onToggleClassicFastMode,
}) => {
  const [quickHubFeedback, setQuickHubFeedback] = useState<string | null>(null);
  const [showExtraPanels, setShowExtraPanels] = useState(false);
  const [showMatchScoutDetails, setShowMatchScoutDetails] = useState(false);
  const [showToolsDrawer, setShowToolsDrawer] = useState(false);
  const [showSeasonClubLife, setShowSeasonClubLife] = useState(false);
  const clubKits = useMemo(() => resolveClubKitConfig(userClub), [userClub]);
  const heroSeasonLabel = isSplitCalendarClub(userClub)
    ? formatEuropeanSeason(gameState.europeSeasonYear ?? gameState.currentSeasonYear)
    : String(gameState.currentSeasonYear);
  const preMatchReadiness = useMemo(
    () => inspectPreMatchReadiness(userClub, upcomingFixture?.competition),
    [userClub, upcomingFixture?.competition]
  );
  const savedLineups = useMemo(() => userClub.savedLineups || [], [userClub.savedLineups]);
  const [completedTourSteps, setCompletedTourSteps] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('patofoot_onboarding_steps_v1');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const markTourStepDone = (stepId: string) => {
    setCompletedTourSteps((prev) => {
      if (prev.includes(stepId)) return prev;
      const next = [...prev, stepId];
      try {
        localStorage.setItem('patofoot_onboarding_steps_v1', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    }).format(val);

  const formatCompact = (val: number) => {
    const abs = Math.abs(val);
    const sign = val < 0 ? '-' : '';
    if (abs >= 1_000_000) {
      return `${sign}R$ ${(abs / 1_000_000).toFixed(1).replace('.', ',')} mi`;
    }
    if (abs >= 1_000) {
      return `${sign}R$ ${Math.round(abs / 1_000)} mil`;
    }
    return formatCurrency(val);
  };

  const userSectors = useMemo(() => getClubSectorRatings(userClub), [userClub]);
  const oppSectors = useMemo(
    () => (upcomingOpponent ? getClubSectorRatings(upcomingOpponent) : null),
    [upcomingOpponent]
  );

  const monthlyPayroll = useMemo(
    () => userClub.squad.reduce((sum, p) => sum + (p.wage || 0), 0),
    [userClub.squad]
  );

  const activeSponsorsCount = countActiveSponsors(userClub.sponsors);
  const openSponsorSlots = Math.max(0, 4 - activeSponsorsCount);
  const windowStatus = useMemo(
    () => getTransferWindowStatus(gameState.currentDate, userClub),
    [gameState.currentDate, userClub]
  );

  const rivalry = useMemo(
    () => getMatchRivalryInfo(userClub, upcomingOpponent),
    [userClub, upcomingOpponent]
  );

  const opponentScout = useMemo(
    () =>
      upcomingOpponent
        ? buildOpponentScoutReport(userClub, upcomingOpponent, allClubs, gameState)
        : null,
    [userClub, upcomingOpponent, allClubs, gameState]
  );

  // Squad & Club Alerts
  const injuredCount = userClub.squad.filter((p) => p.injuryWeeks > 0).length;
  const suspendedCount = userClub.squad.filter((p) => p.isSuspended).length;
  const expiringContractsCount = userClub.squad.filter(
    (p) => !p.isLoan && p.contractYears <= 1 && !p.retiringAtSeasonEnd && !p.preContractClubId
  ).length;
  const pendingOffersCount = (gameState.transferOffers || []).filter(
    (o) => o.status === 'PENDING'
  ).length;
  const pendingArrivalsCount = (gameState.pendingTransfers || []).length;

  const boardConfidence = gameState.managerCareer?.boardConfidence ?? 75;
  const fanConfidence = gameState.managerCareer?.fanConfidence ?? 75;

  // League Table Slice around User Club
  const leagueSlice = useMemo(() => {
    const div = userClub.division;
    const euLeagueId = div === 'EU' ? getClubEuropeanLeagueId(userClub) : null;
    const saLeagueId = div === 'SA' ? getClubSouthAmericanLeagueId(userClub) : null;
    const wlLeagueId = div === 'WL' ? getClubWorldLeagueId(userClub) : null;

    const rawPool: Standing[] =
      div === 'EU' && euLeagueId
        ? gameState.standingsEurope?.[euLeagueId] || []
        : div === 'SA' && saLeagueId
        ? gameState.standingsSouthAmerica?.[saLeagueId] || []
        : div === 'WL' && wlLeagueId
        ? gameState.standingsWorldLeagues?.[wlLeagueId] || []
        : div === 'B'
        ? gameState.standingsB
        : div === 'C'
        ? gameState.standingsC || []
        : div === 'D'
        ? gameState.standingsD || []
        : div === 'EST'
        ? gameState.standingsEstadual || []
        : gameState.standingsA;

    const userRow = rawPool.find((r) => r.teamId === userClub.id);
    const scopedPool =
      userRow?.group ? rawPool.filter((r) => r.group === userRow.group) : rawPool;

    const sorted = [...scopedPool].sort(
      (a, b) =>
        b.points - a.points ||
        b.won - a.won ||
        b.goalDifference - a.goalDifference ||
        b.goalsFor - a.goalsFor
    );

    const userIdx = sorted.findIndex((r) => r.teamId === userClub.id);
    const total = sorted.length;
    const sliceSize = 6;
    let start = Math.max(0, userIdx - 2);
    if (start + sliceSize > total) {
      start = Math.max(0, total - sliceSize);
    }

    return {
      compLabel:
        div === 'EU' && euLeagueId
          ? `${EUROPEAN_LEAGUES_META[euLeagueId].flagEmoji} ${EUROPEAN_LEAGUES_META[euLeagueId].name}`
          : div === 'SA' && saLeagueId
          ? `${SOUTH_AMERICAN_LEAGUES_META[saLeagueId].flagEmoji} ${SOUTH_AMERICAN_LEAGUES_META[saLeagueId].name}`
          : div === 'WL' && wlLeagueId
          ? `${WORLD_LEAGUES_META[wlLeagueId].flagEmoji} ${WORLD_LEAGUES_META[wlLeagueId].name}`
          : div === 'B'
          ? 'Brasileirão Série B'
          : div === 'C'
          ? 'Brasileirão Série C'
          : div === 'D'
          ? `Brasileirão Série D${userRow?.group ? ` · ${userRow.group}` : ''}`
          : div === 'EST'
          ? userRow?.group || 'Campeonato Potiguar (RN)'
          : 'Brasileirão Série A',
      userPosition: userIdx >= 0 ? userIdx + 1 : 1,
      rows: sorted.slice(start, start + sliceSize).map((row, idx) => ({
        rank: start + idx + 1,
        row,
        club: allClubs.find((c) => c.id === row.teamId),
      })),
    };
  }, [userClub, gameState, allClubs]);

  // Live Season Awards, Top Scorer, Top Assister & Latest Round MVP for User's Active League
  const seasonHighlights = useMemo(() => {
    const div = userClub.division;
    const euLeagueId = div === 'EU' ? getClubEuropeanLeagueId(userClub) : null;
    const saLeagueId = div === 'SA' ? getClubSouthAmericanLeagueId(userClub) : null;
    const wlLeagueId = div === 'WL' ? getClubWorldLeagueId(userClub) : null;

    let compLabel = leagueSlice.compLabel;
    let fixturesPool: Fixture[] =
      div === 'EU' && euLeagueId
        ? gameState.fixturesEurope?.[euLeagueId] || []
        : div === 'SA' && saLeagueId
        ? gameState.fixturesSouthAmerica?.[saLeagueId] || []
        : div === 'WL' && wlLeagueId
        ? gameState.fixturesWorldLeagues?.[wlLeagueId] || []
        : div === 'B'
        ? gameState.fixturesB
        : div === 'C'
        ? gameState.fixturesC || []
        : div === 'D'
        ? gameState.fixturesD || []
        : div === 'EST'
        ? gameState.fixturesEstadual || []
        : gameState.fixturesA;

    let standingsPool: Standing[] =
      div === 'EU' && euLeagueId
        ? gameState.standingsEurope?.[euLeagueId] || []
        : div === 'SA' && saLeagueId
        ? gameState.standingsSouthAmerica?.[saLeagueId] || []
        : div === 'WL' && wlLeagueId
        ? gameState.standingsWorldLeagues?.[wlLeagueId] || []
        : div === 'B'
        ? gameState.standingsB
        : div === 'C'
        ? gameState.standingsC || []
        : div === 'D'
        ? gameState.standingsD || []
        : div === 'EST'
        ? gameState.standingsEstadual || []
        : gameState.standingsA;

    // Early in the Brazilian season before Brasileirão kicks off, surface Estadual highlights if played
    const hasPlayedPrimary = fixturesPool.some((f) => f.played);
    if (!hasPlayedPrimary && (div === 'A' || div === 'B' || div === 'C' || div === 'D')) {
      const estadualFixtures = gameState.fixturesEstadual || [];
      if (estadualFixtures.some((f) => f.played)) {
        fixturesPool = estadualFixtures;
        standingsPool = gameState.standingsEstadual || [];
        compLabel = 'Campeonato Estadual';
      }
    }

    const { entries, summary } = computeCompetitionPlayerStats(fixturesPool, allClubs);
    const awards = buildSeasonAwardsAndBestXI({
      entries,
      summary,
      standings: standingsPool,
      userClubId: userClub.id,
    });

    const playedRounds = Array.from(
      new Set(fixturesPool.filter((f) => f.played).map((f) => f.round))
    ).sort((a, b) => b - a);
    const latestRound = playedRounds[0] ?? null;
    const latestTotw =
      latestRound !== null
        ? buildTeamOfTheRound(fixturesPool, latestRound, allClubs, userClub.id)
        : null;

    return {
      compLabel,
      awards,
      latestRound,
      latestTotw,
    };
  }, [userClub, gameState, allClubs, leagueSlice.compLabel]);

  const compMeta = upcomingFixture
    ? COMPETITIONS_CATALOG[upcomingFixture.competition]
    : null;
  const daysUntilNextMatch =
    upcomingFixture?.date && gameState.currentDate
      ? Math.max(0, daysBetween(gameState.currentDate, upcomingFixture.date))
      : 0;

  const recentInbox = gameState.inbox.slice(0, 4);
  const managerSpecialty = useMemo(
    () => getManagerSpecialtyProfile(gameState.managerSpecialty),
    [gameState.managerSpecialty]
  );
  const challengeEval = useMemo(
    () => evaluateChallengeStatus(gameState),
    [gameState]
  );
  const savedPresets = userClub.tacticalPresets || [];

  const handleCoachTipAction = (target: CoachTipActionTarget) => {
    switch (target) {
      case 'contracts':
        onOpenContracts();
        return;
      case 'market_free':
        if (onOpenMarketTarget) onOpenMarketTarget('free');
        else onNavigateTab('market');
        return;
      case 'play':
        onPlayMatch();
        return;
      default:
        onNavigateTab(target);
    }
  };

  return (
    <div className="space-y-5">
      {/* HERO: Club-Reactive Command Showcase (Inspired by clean football manager hub) */}
      <section className="relative overflow-hidden rounded-3xl club-hero-surface border border-white/[0.08]">
        {/* Razor-thin top club-color accent line */}
        <div
          aria-hidden="true"
          className="h-[3px] w-full"
          style={{ background: 'var(--club-accent-line)' }}
        />

        <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left 7 cols: Club Crest, Season Year, Live Jerseys & 3 Clean Clickable KPIs */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-5">
            <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onNavigateTab('finances');
                  }}
                  title={`Abrir gestão do ${userClub.name}`}
                  className="shrink-0 group cursor-pointer transition-transform duration-200 hover:scale-105"
                >
                  <ClubCrest club={userClub} size="xl" rounded="2xl" />
                </button>

                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-300 truncate">
                    {userClub.name}
                    {gameState.managerName ? (
                      <span className="text-slate-500"> · {gameState.managerName}</span>
                    ) : null}
                  </div>
                  <div className="flex items-baseline justify-center sm:justify-start gap-2.5 mt-0.5">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                      Temporada
                    </span>
                    <h1 className="text-4xl sm:text-5xl font-black font-display tracking-tight text-white leading-none tabular-nums">
                      {heroSeasonLabel}
                    </h1>
                  </div>
                  <p className="text-xs text-slate-400 mt-1.5 truncate">
                    {leagueSlice.compLabel} · {leagueSlice.userPosition}º lugar · {managerSpecialty.title}
                  </p>
                </div>
              </div>

              {/* Interactive Club Home & Away Jerseys */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onNavigateTab('squad');
                }}
                title="Uniformes do clube — clique para escalar o elenco"
                className="hidden sm:flex items-center shrink-0 group cursor-pointer pt-1"
              >
                <div className="-mr-4 opacity-80 group-hover:opacity-100 group-hover:-translate-x-1 transition-all duration-200">
                  <ClubKitSvg
                    kit={clubKits.away}
                    initials={userClub.initials}
                    squadNumber="10"
                    size="sm"
                    showShorts={false}
                  />
                </div>
                <div className="relative z-10 group-hover:scale-105 transition-transform duration-200 drop-shadow-[0_12px_20px_rgba(0,0,0,0.6)]">
                  <ClubKitSvg
                    kit={clubKits.home}
                    initials={userClub.initials}
                    squadNumber="10"
                    size="md"
                    showShorts={false}
                  />
                </div>
              </button>
            </div>

            {/* 3 Clean Flat KPI Cards (Elenco · Força média · Finanças) */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onNavigateTab('squad');
                }}
                className="text-left rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.07] hover:border-white/[0.15] px-3.5 py-3 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                  <Users className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#7ee259] transition-colors shrink-0" />
                  <span className="truncate">Elenco</span>
                </div>
                <div className="mt-1.5 flex items-baseline gap-1 font-mono tabular-nums">
                  <strong className="text-xl sm:text-2xl font-extrabold text-white">
                    {userClub.squad.length}
                  </strong>
                  <span className="text-[11px] text-slate-500">/40</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onNavigateTab('tactics');
                }}
                className="text-left rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.07] hover:border-white/[0.15] px-3.5 py-3 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                  <Zap className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#7ee259] transition-colors shrink-0" />
                  <span className="truncate">Força média</span>
                </div>
                <div className="mt-1.5 flex items-baseline gap-1.5 font-mono tabular-nums">
                  <strong className="text-xl sm:text-2xl font-extrabold text-white">
                    {userSectors.overall}
                  </strong>
                  {userSectors.deltaOverall !== 0 && (
                    <span
                      className={`text-[11px] font-bold ${
                        userSectors.deltaOverall > 0 ? 'text-[#7ee259]' : 'text-rose-400'
                      }`}
                    >
                      {userSectors.deltaOverall > 0
                        ? `+${userSectors.deltaOverall}`
                        : userSectors.deltaOverall}
                    </span>
                  )}
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onNavigateTab('finances');
                }}
                className="text-left rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.07] hover:border-white/[0.15] px-3.5 py-3 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                  <Wallet className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#7ee259] transition-colors shrink-0" />
                  <span className="truncate">Finanças</span>
                </div>
                <div className="mt-1.5 font-mono tabular-nums truncate">
                  <strong
                    className={`text-base sm:text-xl font-extrabold ${
                      userClub.finances.balance < 0 ? 'text-rose-400' : 'text-white'
                    }`}
                  >
                    {formatCompact(userClub.finances.balance)}
                  </strong>
                </div>
              </button>
            </div>
          </div>

          {/* Right 5 cols: Sleek Next Match Strip + Bold Pitch-Lime CTA */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            {upcomingFixture && upcomingOpponent ? (
              <>
                {/* Next Match Strip */}
                <div className="rounded-2xl bg-black/35 border border-white/[0.08] p-3.5 sm:p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="shrink-0 pr-3 border-r border-white/[0.08]">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        {isTodayMatchDay ? 'Dia de Jogo' : 'Próximo Jogo'}
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-white font-mono tabular-nums mt-0.5 whitespace-nowrap">
                        {upcomingFixture.date
                          ? formatCalendarDate(upcomingFixture.date)
                          : `Rodada ${upcomingFixture.round}`}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                        {isTodayMatchDay
                          ? upcomingFixture.time || '16:00'
                          : daysUntilNextMatch > 0
                          ? `em ${daysUntilNextMatch} ${daysUntilNextMatch === 1 ? 'dia' : 'dias'}`
                          : upcomingFixture.time || '16:00'}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onInspectClub(upcomingOpponent.id);
                      }}
                      title={`Ver dossiê de ${upcomingOpponent.name}`}
                      className="flex-1 min-w-0 flex items-center gap-3 text-left group cursor-pointer"
                    >
                      <ClubCrest club={upcomingOpponent} size="md" rounded="xl" />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm sm:text-base font-extrabold text-white group-hover:text-[#7ee259] transition-colors truncate">
                          {upcomingOpponent.shortName}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate mt-0.5">
                          {compMeta?.shortName || 'Campeonato'} ·{' '}
                          {upcomingFixture.homeTeamId === userClub.id ? 'Casa' : 'Fora'}
                          {oppSectors ? ` · OVR ${oppSectors.overall}` : ''}
                        </div>
                        {rivalry?.isDerby && (
                          <div className="text-[11px] font-semibold text-amber-400 truncate mt-0.5">
                            {rivalry.derbyName}
                          </div>
                        )}
                      </div>
                    </button>

                    {compMeta && (
                      <div className="shrink-0 opacity-85">
                        <CompetitionCrest meta={compMeta} size="sm" />
                      </div>
                    )}
                  </div>

                  {/* Inline Pre-Match Readiness Alert (only when starters are unavailable/fatigued) */}
                  {(preMatchReadiness.hasAlerts ||
                    preMatchReadiness.penduradosStarters.length > 0 ||
                    quickHubFeedback) && (
                    <div className="mt-3 pt-2.5 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {preMatchReadiness.unavailableCount > 0 ? (
                          <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        ) : preMatchReadiness.fatiguedStarters.length > 0 ? (
                          <HeartPulse className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        ) : preMatchReadiness.penduradosStarters.length > 0 ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#7ee259] shrink-0" />
                        )}
                        <span className="text-slate-300 truncate">
                          {quickHubFeedback &&
                          !preMatchReadiness.hasAlerts &&
                          preMatchReadiness.penduradosStarters.length === 0
                            ? quickHubFeedback
                            : [
                                preMatchReadiness.injuredStarters.length > 0
                                  ? `${preMatchReadiness.injuredStarters.length} lesionado(s)`
                                  : null,
                                preMatchReadiness.suspendedStarters.length > 0
                                  ? `${preMatchReadiness.suspendedStarters.length} suspenso(s)`
                                  : null,
                                preMatchReadiness.fatiguedStarters.length > 0
                                  ? `${preMatchReadiness.fatiguedStarters.length} cansado(s)`
                                  : null,
                                preMatchReadiness.penduradosStarters.length > 0
                                  ? `${preMatchReadiness.penduradosStarters.length} pendurado(s)`
                                  : null,
                              ]
                                .filter(Boolean)
                                .join(' · ')}
                        </span>
                      </div>

                      {preMatchReadiness.hasAlerts && onApplyAssistantLineup && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            const res = buildRotatedRestedLineup(
                              userClub,
                              upcomingFixture?.competition,
                              75
                            );
                            onApplyAssistantLineup(res.updatedSquad, res.updatedTactics);
                            setQuickHubFeedback(res.summaryText);
                            setTimeout(() => setQuickHubFeedback(null), 4000);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                        >
                          Corrigir 11
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Dominant Pitch-Lime Primary Action CTA */}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onPlayMatch();
                  }}
                  className="w-full lime-cta-btn rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 transition-all duration-150 active:scale-[0.99] cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-black/15 flex items-center justify-center shrink-0">
                      <PlayCircle className="w-5 h-5 text-[#081206]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm sm:text-base font-black tracking-tight leading-tight">
                        {isTodayMatchDay ? 'Jogar Partida Agora' : 'Ir Direto para o Jogo'}
                      </div>
                      <div className="text-[11px] font-semibold text-[#081206]/75 truncate mt-0.5">
                        {isTodayMatchDay
                          ? `${userClub.shortName} × ${upcomingOpponent.shortName}`
                          : 'Avança até o dia da partida e abre a escalação'}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 shrink-0 text-[#081206]" />
                </button>

                {/* Sleek Secondary Quick Actions Row */}
                <div className="flex flex-wrap items-center gap-2">
                  {!isTodayMatchDay && daysUntilNextMatch > 0 && (
                    <button
                      type="button"
                      onClick={onAdvanceToMatch}
                      title="Avança dia a dia até o jogo e pausa automaticamente se chegar proposta, lesão grave ou Deadline Day"
                      className="flex-1 min-w-[125px] px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-200 hover:text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <FastForward className="w-3.5 h-3.5 text-[#7ee259] shrink-0" />
                      <span>Avanço Inteligente</span>
                    </button>
                  )}

                  {onInstantResult && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onInstantResult();
                      }}
                      title="Simular a partida em 1 clique e abrir o resumo pós-jogo"
                      className="flex-1 min-w-[120px] px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-200 hover:text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>Simular Rápido</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setShowMatchScoutDetails((prev) => !prev);
                    }}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      showMatchScoutDetails
                        ? 'bg-[#7ee259]/15 border-[#7ee259]/40 text-[#8fea6c]'
                        : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.08] text-slate-300 hover:text-white'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5 shrink-0" />
                    <span>Dossiê</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="rounded-2xl bg-black/30 border border-white/[0.08] p-5 text-center space-y-3">
                <Trophy className="w-9 h-9 text-amber-400 mx-auto" />
                <div>
                  <h3 className="text-base font-bold text-white">
                    Temporada {heroSeasonLabel} Concluída
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Confira a retrospectiva oficial e inicie a próxima temporada.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onFinishSeason();
                  }}
                  className="w-full lime-cta-btn rounded-xl px-4 py-3 font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Abrir Retrospectiva {heroSeasonLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Expandable Match Scout & Head-to-Head Sector Breakdown (On-Demand) */}
      {showMatchScoutDetails && upcomingFixture && upcomingOpponent && oppSectors && (
        <section className="obsidian-panel rounded-2xl p-5 space-y-4">
          {(() => {
            const isUserHome = upcomingFixture.homeTeamId === userClub.id;
            const homeClub = isUserHome ? userClub : upcomingOpponent;
            const awayClub = isUserHome ? upcomingOpponent : userClub;
            const homeSec = isUserHome ? userSectors : oppSectors;
            const awaySec = isUserHome ? oppSectors : userSectors;

            return (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.07]">
                  <div className="flex items-center gap-2 text-xs">
                    <Eye className="w-4 h-4 text-[#7ee259] shrink-0" />
                    <strong className="text-white font-bold">
                      Dossiê Pré-Jogo: {homeClub.shortName} × {awayClub.shortName}
                    </strong>
                    {opponentScout?.leaguePosition && (
                      <span className="text-slate-400 font-mono tabular-nums">
                        · {upcomingOpponent.shortName} em {opponentScout.leaguePosition}º ({opponentScout.leaguePoints ?? 0} pts)
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onNavigateTab('squad');
                      }}
                      className="text-xs font-semibold text-[#7ee259] hover:underline cursor-pointer"
                    >
                      Escalar Time
                    </button>
                    <span className="text-slate-700">·</span>
                    <button
                      type="button"
                      onClick={() => setShowMatchScoutDetails(false)}
                      className="text-xs text-slate-400 hover:text-white cursor-pointer"
                    >
                      Fechar
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  {/* Sector Comparison */}
                  <div className="lg:col-span-5 space-y-2.5">
                    {[
                      { label: 'Defesa', h: homeSec.defense, a: awaySec.defense },
                      { label: 'Meio-Campo', h: homeSec.midfield, a: awaySec.midfield },
                      { label: 'Ataque', h: homeSec.attack, a: awaySec.attack },
                    ].map((row) => {
                      const total = Math.max(1, row.h + row.a);
                      const homePct = Math.round((row.h / total) * 100);
                      return (
                        <div key={row.label} className="grid grid-cols-12 items-center gap-2 text-xs">
                          <span
                            className={`col-span-2 font-mono tabular-nums font-bold ${
                              row.h >= row.a ? 'text-white' : 'text-slate-500'
                            }`}
                          >
                            {row.h}
                          </span>
                          <div className="col-span-8">
                            <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                              <span>{homeClub.initials}</span>
                              <span className="font-semibold text-slate-300">{row.label}</span>
                              <span>{awayClub.initials}</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-white/[0.08] overflow-hidden flex">
                              <div
                                className="h-full bg-[#7ee259]"
                                style={{ width: `${homePct}%` }}
                              />
                              <div
                                className="h-full bg-slate-500/70"
                                style={{ width: `${100 - homePct}%` }}
                              />
                            </div>
                          </div>
                          <span
                            className={`col-span-2 text-right font-mono tabular-nums font-bold ${
                              row.a >= row.h ? 'text-white' : 'text-slate-500'
                            }`}
                          >
                            {row.a}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Opponent Scout Info */}
                  {opponentScout && (
                    <div className="lg:col-span-7 space-y-3 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] px-3 py-2.5">
                          <div className="text-[10px] text-slate-500 font-semibold uppercase">
                            Últimos 5 Jogos
                          </div>
                          <div className="flex items-center gap-1 mt-1.5">
                            {opponentScout.recentMatches.length > 0 ? (
                              opponentScout.recentMatches.map((f, idx) => (
                                <span
                                  key={idx}
                                  title={`${f.isHome ? 'Casa' : 'Fora'} vs ${f.rivalShortName}: ${f.scoreText}`}
                                  className={`w-5 h-5 rounded text-[10px] font-black flex items-center justify-center ${
                                    f.result === 'V'
                                      ? 'bg-[#7ee259]/20 text-[#8fea6c]'
                                      : f.result === 'E'
                                      ? 'bg-amber-500/20 text-amber-300'
                                      : 'bg-rose-500/20 text-rose-300'
                                  }`}
                                >
                                  {f.result}
                                </span>
                              ))
                            ) : (
                              <span className="text-[11px] text-slate-500">Início de temporada</span>
                            )}
                          </div>
                        </div>

                        <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] px-3 py-2.5 min-w-0">
                          <div className="text-[10px] text-slate-500 font-semibold uppercase">
                            {opponentScout.topScorer && opponentScout.topScorer.goals > 0
                              ? 'Artilheiro Rival'
                              : 'Destaque Rival'}
                          </div>
                          {(() => {
                            const star = opponentScout.topScorer || opponentScout.keyPlayer;
                            if (!star) return <div className="text-slate-500 mt-1">—</div>;
                            return (
                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.playClick();
                                  if (onInspectClubPlayer) {
                                    onInspectClubPlayer(upcomingOpponent.id, star.id);
                                  } else {
                                    onInspectClub(upcomingOpponent.id);
                                  }
                                }}
                                className="text-left w-full truncate font-bold text-white hover:text-[#7ee259] transition-colors mt-1 cursor-pointer"
                              >
                                {star.name}{' '}
                                <span className="font-mono text-[#7ee259]">
                                  ({star.overall}{star.goals > 0 ? ` · ${star.goals}G` : ''})
                                </span>
                              </button>
                            );
                          })()}
                        </div>

                        <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] px-3 py-2.5 min-w-0">
                          <div className="text-[10px] text-slate-500 font-semibold uppercase">
                            Esquema &amp; Ameaça
                          </div>
                          <div className="font-bold text-slate-200 truncate mt-1">
                            <span className="font-mono text-white">{opponentScout.likelyFormation}</span>{' '}
                            · Perigo {opponentScout.threatLevel}
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed">
                        <strong className="text-[#7ee259]">Dica do Auxiliar:</strong>{' '}
                        {opponentScout.tacticalTip}
                      </p>
                    </div>
                  )}
                </div>
              </>
            );
          })()}
        </section>
      )}

      {/* Time-Sensitive Alert 1: Smart Advance Digest (Only shown after Smart Advance) */}
      {(smartAdvanceSummary || smartAdvanceNotice) && (
        <section
          className={`rounded-2xl px-4 sm:px-5 py-3.5 border space-y-2 ${
            smartAdvanceNotice || smartAdvanceSummary?.pausedReason
              ? 'bg-amber-950/25 border-amber-500/35'
              : 'obsidian-panel'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              {smartAdvanceNotice || smartAdvanceSummary?.pausedReason ? (
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              ) : (
                <FastForward className="w-4 h-4 text-[#7ee259] shrink-0 mt-0.5" />
              )}
              <div className="min-w-0 space-y-1">
                <div className="text-xs sm:text-sm font-bold text-white leading-snug">
                  {smartAdvanceSummary?.pausedReason || smartAdvanceNotice
                    ? smartAdvanceSummary?.pausedReason || smartAdvanceNotice
                    : `Resumo do Avanço: ${smartAdvanceSummary?.daysAdvanced || 0} ${
                        (smartAdvanceSummary?.daysAdvanced || 0) === 1 ? 'dia avançado' : 'dias avançados'
                      } até ${
                        smartAdvanceSummary?.toDate
                          ? formatCalendarDate(smartAdvanceSummary.toDate)
                          : formatCalendarDate(gameState.currentDate)
                      }`}
                </div>

                {smartAdvanceSummary && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-300">
                    <span className="font-mono text-slate-400">
                      {smartAdvanceSummary.daysAdvanced}d simulados
                    </span>
                    {smartAdvanceSummary.medicalRecoveries.length > 0 && (
                      <span className="text-[#8fea6c] font-semibold">
                        Alta médica: {smartAdvanceSummary.medicalRecoveries.slice(0, 3).join(', ')}
                      </span>
                    )}
                    {smartAdvanceSummary.newInjuries.length > 0 && (
                      <span className="text-rose-300 font-semibold">
                        DM: {smartAdvanceSummary.newInjuries.slice(0, 2).join(', ')}
                      </span>
                    )}
                    {smartAdvanceSummary.squadEvolutions.length > 0 && (
                      <span className="text-emerald-300 font-semibold">
                        Evolução CT: {smartAdvanceSummary.squadEvolutions.slice(0, 3).join(', ')}
                      </span>
                    )}
                    {smartAdvanceSummary.offersReceived > 0 && (
                      <span className="text-amber-300 font-bold">
                        +{smartAdvanceSummary.offersReceived} proposta(s) de mercado
                      </span>
                    )}
                    {smartAdvanceSummary.jobOffersReceived > 0 && (
                      <span className="text-amber-300 font-bold">
                        +{smartAdvanceSummary.jobOffersReceived} proposta de clube
                      </span>
                    )}
                    {smartAdvanceSummary.medicalRecoveries.length === 0 &&
                      smartAdvanceSummary.newInjuries.length === 0 &&
                      smartAdvanceSummary.squadEvolutions.length === 0 &&
                      smartAdvanceSummary.youthUpdates.length === 0 &&
                      smartAdvanceSummary.scoutingUpdates.length === 0 &&
                      smartAdvanceSummary.offersReceived === 0 &&
                      smartAdvanceSummary.jobOffersReceived === 0 && (
                        <span className="text-slate-400">
                          Semana tranquila no CT: elenco recuperou condição física sem ocorrências.
                        </span>
                      )}
                  </div>
                )}
              </div>
            </div>

            {onDismissSmartAdvanceNotice && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onDismissSmartAdvanceNotice();
                }}
                aria-label="Dispensar resumo"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer shrink-0 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>
      )}

      {/* Time-Sensitive Alert 2: Deadline Day Live Plantão (Only on Deadline Day) */}
      {isDeadlineDayOpen && onOpenDeadlineDay && (
        <section className="rounded-2xl px-4 sm:px-5 py-3.5 bg-gradient-to-r from-rose-950/50 via-[#141118] to-amber-950/35 border border-rose-500/40 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Flame className="w-5 h-5 text-rose-400 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black text-white">
                Plantão: Último Dia da Janela (Deadline Day){deadlineDayClosesOn ? ` · Fecha em ${deadlineDayClosesOn}` : ''}
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Propostas relâmpago e contratações de última hora até 23:59.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenDeadlineDay();
            }}
            className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-black text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <Flame className="w-3.5 h-3.5 shrink-0" />
            <span>Abrir Plantão</span>
          </button>
        </section>
      )}

      {/* Time-Sensitive Alert 3: Pre-Season Opt-In (Only during Pre-Season window before decision) */}
      {onOpenPreSeason && (() => {
        const psHemisphere = getPreSeasonHemisphere(userClub);
        const isEuPre = psHemisphere === 'EU';
        const hasDecidedThisSeason =
          gameState.preSeasonDecision?.seasonYear === gameState.currentSeasonYear;
        const psAvail = getPreSeasonWindowAvailability({
          userClub,
          currentDate: gameState.currentDate,
          seasonYear: gameState.currentSeasonYear,
          allFixtures,
          tournament: gameState.preSeasonTournament ?? null,
          history: gameState.preSeasonHistory || [],
        });

        if (!psAvail.isOpen || gameState.preSeasonTournament || hasDecidedThisSeason) {
          return null;
        }

        const datesPreview = psAvail.scheduledDates
          .map((d) => formatCalendarDate(d))
          .join(' · ');

        return (
          <section className="rounded-2xl px-4 sm:px-5 py-4 obsidian-panel border-amber-400/35 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <Trophy className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  {isEuPre
                    ? 'Pré-Temporada Europeia (Julho)'
                    : 'Pré-Temporada Sul-Americana (Janeiro)'}
                </div>
                <div className="text-sm font-bold text-white mt-0.5">
                  {isEuPre
                    ? 'Disputar torneio amistoso de 3 jogos antes das ligas oficiais?'
                    : 'Agendar 2 amistosos preparatórios antes da estreia oficial?'}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  Datas: <strong className="text-[#8fea6c]">{datesPreview}</strong>
                  {psAvail.firstOfficialDate && (
                    <span> · Estreia em {formatCalendarDate(psAvail.firstOfficialDate)}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onOpenPreSeason();
                }}
                className="px-4 py-2 rounded-xl lime-cta-btn font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {isEuPre ? 'Escolher Torneio (3 Jogos)' : 'Agendar 2 Amistosos'}
                </span>
              </button>
              {onDeclinePreSeason && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onDeclinePreSeason();
                  }}
                  className="px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-300 hover:text-white font-semibold text-xs cursor-pointer transition-colors"
                >
                  Só Treinar
                </button>
              )}
            </div>
          </section>
        );
      })()}

      {/* Contextual Coach Tip (Compact 1-line bar) */}
      <CoachTipsBar
        userClub={userClub}
        gameState={gameState}
        upcomingFixture={upcomingFixture}
        upcomingOpponent={upcomingOpponent}
        userPosition={leagueSlice.userPosition}
        classicFastMode={classicFastMode}
        onAction={handleCoachTipAction}
      />

      {/* COMPACT FINANCIAL & WINDOW STRIP (Clean single-elevation obsidian bar) */}
      <section className="obsidian-panel rounded-2xl px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
          <div>
            <span className="text-slate-500 text-[11px] block">Folha Mensal</span>
            <strong className="font-mono tabular-nums text-white font-bold">
              {formatCompact(monthlyPayroll)}
            </strong>
          </div>
          <span className="hidden sm:block h-6 w-px bg-white/[0.07]" aria-hidden="true" />
          <div>
            <span className="text-slate-500 text-[11px] block">Patrocínios</span>
            <strong className="font-mono tabular-nums text-[#8fea6c] font-bold">
              {activeSponsorsCount}/4 cotas
            </strong>
            <span className="text-slate-500 text-[11px] ml-1.5 font-mono tabular-nums">
              +{formatCompact(userClub.finances.weeklySponsor)}/rod
            </span>
          </div>
          <span className="hidden sm:block h-6 w-px bg-white/[0.07]" aria-hidden="true" />
          <div>
            <span className="text-slate-500 text-[11px] block">Janela de Mercado</span>
            <strong
              className={`font-bold ${
                windowStatus.isOpen ? 'text-[#8fea6c]' : 'text-amber-300'
              }`}
            >
              {windowStatus.isOpen ? 'Aberta' : 'Fechada'}
            </strong>
            <span className="text-slate-500 text-[11px] ml-1.5">
              {windowStatus.isOpen
                ? `até ${windowStatus.closesOnDisplay}`
                : `reabre ${windowStatus.nextOpenDisplay}`}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onNavigateTab('finances');
            }}
            className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] text-xs font-semibold text-slate-200 hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Building2 className="w-3.5 h-3.5 text-slate-400" />
            <span>Estádio &amp; CT</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onNavigateTab('sponsors');
            }}
            className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] text-xs font-semibold text-slate-200 hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Handshake className="w-3.5 h-3.5 text-[#7ee259]" />
            <span>Patrocínios{openSponsorSlots > 0 ? ` (${openSponsorSlots})` : ''}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onNavigateTab('market');
            }}
            className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] text-xs font-semibold text-slate-200 hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
            <span>Mercado</span>
          </button>
        </div>
      </section>

      {/* SECOND ROW: League Standings Slice (5 cols) + Department Status (4 cols) + Inbox (3 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Column 1: Compact League Standings */}
        <section className="lg:col-span-5 obsidian-panel rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white">{leagueSlice.compLabel}</h3>
              <p className="text-xs text-slate-400 tabular-nums mt-0.5">
                Sua colocação atual: {leagueSlice.userPosition}º lugar
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNavigateTab('standings');
              }}
              className="text-xs font-semibold text-[#7ee259] hover:text-[#9af07a] flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Tabela completa</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] text-slate-500 border-b border-white/[0.06]">
                <tr>
                  <th className="py-2.5 px-3 text-center w-10">#</th>
                  <th className="py-2.5 px-3">Clube</th>
                  <th className="py-2.5 px-2.5 text-right font-semibold text-slate-300">P</th>
                  <th className="py-2.5 px-2.5 text-right">J</th>
                  <th className="py-2.5 px-2.5 text-right">V</th>
                  <th className="py-2.5 px-3 text-right">SG</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {leagueSlice.rows.map(({ rank, row, club }) => {
                  if (!club) return null;
                  const isMine = club.id === userClub.id;
                  return (
                    <tr
                      key={row.teamId}
                      className={`transition-colors ${
                        isMine ? 'bg-[#7ee259]/[0.09]' : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <td className="py-2.5 px-3 text-center font-mono tabular-nums text-slate-400">
                        {rank}
                      </td>
                      <td className="py-2.5 px-3">
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            onInspectClub(club.id);
                          }}
                          className="flex items-center gap-2 text-left group cursor-pointer"
                        >
                          <div
                            className="w-5 h-5 rounded flex items-center justify-center font-bold text-[9px] shrink-0"
                            style={{
                              backgroundColor: club.colors.primary,
                              color: club.colors.text,
                            }}
                          >
                            {club.initials.slice(0, 3)}
                          </div>
                          <span
                            className={`truncate ${
                              isMine
                                ? 'font-bold text-[#8fea6c]'
                                : 'font-medium text-slate-200 group-hover:text-white'
                            }`}
                          >
                            {club.shortName}
                          </span>
                        </button>
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono font-bold text-white tabular-nums">
                        {row.points}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-400 tabular-nums">
                        {row.played}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-400 tabular-nums">
                        {row.won}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-300 tabular-nums">
                        {row.goalDifference > 0
                          ? `+${row.goalDifference}`
                          : row.goalDifference}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Column 2: Alertas Práticos & Confiança */}
        <section className="lg:col-span-4 obsidian-panel rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Painel do Treinador</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Pendências do elenco e status do cargo
              </p>
            </div>
            <Briefcase className="w-4 h-4 text-slate-400 shrink-0" />
          </div>

          <div className="divide-y divide-white/[0.05]">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNavigateTab('squad');
              }}
              className="w-full px-5 py-3 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <HeartPulse className="w-4 h-4 text-rose-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white">DM &amp; Disciplina</div>
                  <div className="text-[11px] text-slate-400 truncate tabular-nums">
                    {injuredCount} {injuredCount === 1 ? 'lesionado' : 'lesionados'} ·{' '}
                    {suspendedCount} {suspendedCount === 1 ? 'suspenso' : 'suspensos'}
                  </div>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenContracts();
              }}
              className="w-full px-5 py-3 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <FileSignature className="w-4 h-4 text-amber-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white">Contratos no Fim</div>
                  <div className="text-[11px] text-slate-400 truncate tabular-nums">
                    {expiringContractsCount > 0
                      ? `${expiringContractsCount} atletas no último ano`
                      : 'Todos os vínculos protegidos'}
                  </div>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNavigateTab('market');
              }}
              className="w-full px-5 py-3 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <ShoppingBag className="w-4 h-4 text-[#7ee259] shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white">Movimentações</div>
                  <div className="text-[11px] text-slate-400 truncate tabular-nums">
                    {pendingOffersCount} propostas · {pendingArrivalsCount} negócios p/ janela
                  </div>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            </button>

            <div className="px-5 py-3.5 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onNavigateTab('board');
                }}
                className="w-full text-left hover:opacity-90 transition-opacity cursor-pointer space-y-2"
              >
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="text-slate-400">Confiança da Diretoria</span>
                  <strong className="font-mono text-[#8fea6c]">{boardConfidence}%</strong>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                  <div
                    className="h-full bg-[#7ee259] rounded-full"
                    style={{ width: `${Math.max(5, Math.min(100, boardConfidence))}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                  <span>Apoio da Torcida: {fanConfidence}%</span>
                  <span className="text-[#7ee259] font-semibold">Ver metas →</span>
                </div>
              </button>

              {(onOpenBoardRequests || onOpenLoanedPlayers) && (
                <div className="pt-2 border-t border-white/[0.06] flex flex-wrap items-center gap-2">
                  {onOpenBoardRequests && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onOpenBoardRequests();
                      }}
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#7ee259]/12 hover:bg-[#7ee259]/20 border border-[#7ee259]/30 text-[#8fea6c] font-bold text-[11px] whitespace-nowrap cursor-pointer transition-colors"
                    >
                      Reunião c/ Diretoria
                    </button>
                  )}
                  {onOpenLoanedPlayers && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onOpenLoanedPlayers();
                      }}
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-200 font-bold text-[11px] whitespace-nowrap cursor-pointer transition-colors"
                    >
                      Painel Emprestados
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Column 3: Últimas Notícias */}
        <section className="lg:col-span-3 obsidian-panel rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white">Notícias</h3>
              <p className="text-xs text-slate-400 mt-0.5">Caixa de entrada</p>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNavigateTab('inbox');
              }}
              className="text-xs font-semibold text-[#7ee259] hover:text-[#9af07a] flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Ver todas</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentInbox.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              Nenhuma mensagem recente.
            </div>
          ) : (
            <div className="divide-y divide-white/[0.05]">
              {recentInbox.map((msg) => (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onNavigateTab('inbox');
                  }}
                  className="w-full px-4 py-3 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 tabular-nums">
                    <span>Rodada {msg.round}</span>
                    {!msg.read && (
                      <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                    )}
                  </div>
                  <div
                    className={`text-xs mt-0.5 line-clamp-2 ${
                      msg.read ? 'text-slate-400 font-medium' : 'text-white font-semibold'
                    }`}
                  >
                    {msg.title}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* COLLAPSIBLE SEASON AWARDS & CLUB LIFE DRAWER (Keeps Home Hub crisp & focused) */}
      <section className="obsidian-panel rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setShowSeasonClubLife((prev) => !prev);
          }}
          className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <Crown className="w-4 h-4 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-bold text-white truncate">
                  Destaques da Temporada &amp; Vida do Clube
                </span>
                {gameState.dilemmasState?.activeDilemma && (
                  <span className="px-2 py-0.5 rounded bg-amber-400/15 border border-amber-400/40 text-[10px] font-bold text-amber-300 whitespace-nowrap shrink-0">
                    Pauta pendente
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-400 truncate mt-0.5 tabular-nums">
                Prêmios ({seasonHighlights.compLabel}) · Torcida {gameState.fanPulse?.hypeScore ?? 62}/100 · Pré-Temporada · Ídolos
              </div>
            </div>
          </div>
          <span className="text-xs font-bold text-slate-400 flex items-center gap-1 shrink-0">
            <span>{showSeasonClubLife ? 'Recolher' : 'Abrir'}</span>
            {showSeasonClubLife ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </span>
        </button>

        {showSeasonClubLife && (
          <div className="p-4 sm:p-5 pt-3 border-t border-white/[0.06] space-y-4">
      {/* SEASON AWARDS & LEADERS SPOTLIGHT */}
      <div className="bg-[#090b0f] border border-white/[0.06] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Crown className="w-4 h-4 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-white truncate">
                Destaques &amp; Prêmios · {seasonHighlights.compLabel}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                {seasonHighlights.awards.playedMatchesCount > 0
                  ? `${seasonHighlights.awards.playedMatchesCount} jogos computados (${seasonHighlights.awards.progressPct}% da temporada)${
                      seasonHighlights.awards.userHonorees.length > 0
                        ? ` · ${seasonHighlights.awards.userHonorees.length} do ${userClub.shortName} no Melhor 11`
                        : ''
                    }`
                  : 'Artilharia, assistências, Melhor 11 e Seleção da Rodada em tempo real'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNavigateTab('awards');
              }}
              className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-xs font-bold text-amber-300 hover:text-white flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
            >
              <Crown className="w-3.5 h-3.5 shrink-0" />
              <span>Melhor 11 &amp; Prêmios</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                if (onOpenStandingsSubTab) onOpenStandingsSubTab('totw');
                else onNavigateTab('standings');
              }}
              className="px-3 py-1.5 rounded-lg bg-[#11141b] hover:bg-white/[0.06] border border-white/[0.08] text-xs font-semibold text-slate-200 hover:text-white flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
            >
              <Star className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Seleção da Rodada</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                if (onOpenStandingsSubTab) onOpenStandingsSubTab('stats');
                else onNavigateTab('standings');
              }}
              className="px-3 py-1.5 rounded-lg bg-[#11141b] hover:bg-white/[0.06] border border-white/[0.08] text-xs font-semibold text-[#7ee259] hover:text-white flex items-center gap-1 whitespace-nowrap cursor-pointer transition-colors"
            >
              <span>Artilharia &amp; Stats</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </div>

        {seasonHighlights.awards.playedMatchesCount === 0 ? (
          <div className="px-5 py-4 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2">
            <span>
              Dispute a 1ª rodada para acompanhar a corrida ao Craque da Temporada, Artilheiro, Rei das Assistências, Melhor 11 e Seleção da Rodada.
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-800/70">
            {/* 1. Melhor Jogador da Temporada */}
            {seasonHighlights.awards.playerOfTheSeason && (() => {
              const mvp = seasonHighlights.awards.playerOfTheSeason;
              const isMine = mvp.club.id === userClub.id;
              return (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    if (onInspectClubPlayer) onInspectClubPlayer(mvp.club.id, mvp.player.id);
                    else onInspectClub(mvp.club.id);
                  }}
                  className="p-4 text-left hover:bg-slate-900/50 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-400">
                    <span>Melhor da Temporada</span>
                    <span className="font-mono tabular-nums text-amber-300">
                      Nota {mvp.avgRating.toFixed(2)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2.5 min-w-0">
                    <ClubCrest club={mvp.club} size="sm" />
                    <div className="min-w-0">
                      <div className="text-sm font-black text-white group-hover:text-amber-300 truncate transition-colors">
                        {mvp.player.name}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate tabular-nums">
                        {mvp.club.shortName}
                        {isMine ? ' (Seu Clube)' : ''} · {mvp.goals}G {mvp.assists}A · {mvp.motmCount} MOTM
                      </div>
                    </div>
                  </div>
                </button>
              );
            })()}

            {/* 2. Artilheiro do Campeonato */}
            {seasonHighlights.awards.topScorer && (() => {
              const scorer = seasonHighlights.awards.topScorer;
              const isMine = scorer.club.id === userClub.id;
              return (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    if (onInspectClubPlayer) onInspectClubPlayer(scorer.club.id, scorer.player.id);
                    else onInspectClub(scorer.club.id);
                  }}
                  className="p-4 text-left hover:bg-slate-900/50 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    <span>Artilheiro</span>
                    <span className="font-mono tabular-nums text-emerald-300">
                      {scorer.goals} {scorer.goals === 1 ? 'gol' : 'gols'}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2.5 min-w-0">
                    <ClubCrest club={scorer.club} size="sm" />
                    <div className="min-w-0">
                      <div className="text-sm font-black text-white group-hover:text-emerald-300 truncate transition-colors">
                        {scorer.player.name}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate tabular-nums">
                        {scorer.club.shortName}
                        {isMine ? ' (Seu Clube)' : ''} · {scorer.matchesPlayed}J · Média {scorer.goalsPerMatch.toFixed(2)}/J
                      </div>
                    </div>
                  </div>
                </button>
              );
            })()}

            {/* 3. Rei das Assistências */}
            {seasonHighlights.awards.topAssister && (() => {
              const assister = seasonHighlights.awards.topAssister;
              const isMine = assister.club.id === userClub.id;
              return (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    if (onInspectClubPlayer)
                      onInspectClubPlayer(assister.club.id, assister.player.id);
                    else onInspectClub(assister.club.id);
                  }}
                  className="p-4 text-left hover:bg-slate-900/50 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-sky-400">
                    <span>Líder em Assistências</span>
                    <span className="font-mono tabular-nums text-sky-300">
                      {assister.assists} {assister.assists === 1 ? 'assist.' : 'assists'}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2.5 min-w-0">
                    <ClubCrest club={assister.club} size="sm" />
                    <div className="min-w-0">
                      <div className="text-sm font-black text-white group-hover:text-sky-300 truncate transition-colors">
                        {assister.player.name}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate tabular-nums">
                        {assister.club.shortName}
                        {isMine ? ' (Seu Clube)' : ''} · {assister.goalContributions} G+A · Nota {assister.avgRating.toFixed(2)}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })()}

            {/* 4. Craque da Última Rodada */}
            {seasonHighlights.latestTotw?.playerOfTheRound && (() => {
              const roundMvp = seasonHighlights.latestTotw.playerOfTheRound;
              const isMine = roundMvp.club.id === userClub.id;
              return (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    if (onInspectClubPlayer)
                      onInspectClubPlayer(roundMvp.club.id, roundMvp.player.id);
                    else onInspectClub(roundMvp.club.id);
                  }}
                  className="p-4 text-left hover:bg-slate-900/50 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                    <span>Craque da Rodada {seasonHighlights.latestRound}</span>
                    <span className="font-mono tabular-nums text-amber-300">
                      Nota {roundMvp.rating.toFixed(1)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2.5 min-w-0">
                    <ClubCrest club={roundMvp.club} size="sm" />
                    <div className="min-w-0">
                      <div className="text-sm font-black text-white group-hover:text-indigo-300 truncate transition-colors">
                        {roundMvp.player.name}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate tabular-nums">
                        {roundMvp.club.shortName}
                        {isMine ? ' (Seu Clube)' : ''} · {roundMvp.matchScoreLabel}
                        {roundMvp.goalsInRound > 0 ? ` · ${roundMvp.goalsInRound}G` : ''}
                        {roundMvp.assistsInRound > 0 ? ` ${roundMvp.assistsInRound}A` : ''}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })()}
          </div>
        )}
      </div>

      {/* CLUB LIFE STRIP: Fan Pulse, Dynamic Dilemmas, Pre-Season Tournament & Club Idols */}
      {(onOpenFanFeed || onOpenDilemmasModal || onOpenPreSeason || onOpenClubPantheon) && (() => {
        const hype = gameState.fanPulse?.hypeScore ?? 62;
        const latestPost = gameState.fanPulse?.posts?.[0];
        const activeDilemma = gameState.dilemmasState?.activeDilemma;
        const preSeason = gameState.preSeasonTournament;
        const retiredCount = gameState.clubPantheon?.retiredNumbers?.length ?? 0;
        const staffCount = gameState.clubPantheon?.legendStaff?.length ?? 0;

        return (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 tabular-nums">
            {onOpenFanFeed && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onOpenFanFeed();
                }}
                className="obsidian-panel hover:bg-white/[0.04] hover:border-amber-400/35 rounded-2xl p-4 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-amber-400">
                  <span className="flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5" />
                    <span>Feed da Torcida</span>
                  </span>
                  <span className="font-mono text-white">{hype}/100</span>
                </div>
                <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">
                  {latestPost ? latestPost.content : 'Veja a repercussão das partidas e responda à arquibancada.'}
                </p>
              </button>
            )}

            {onOpenDilemmasModal && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onOpenDilemmasModal();
                }}
                className={`obsidian-panel hover:bg-white/[0.04] rounded-2xl p-4 text-left transition-colors cursor-pointer ${
                  activeDilemma ? 'border-amber-400/50' : 'hover:border-white/[0.16]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-white">
                  <span className="flex items-center gap-1.5">
                    <AlertTriangle className={`w-3.5 h-3.5 ${activeDilemma ? 'text-amber-400' : 'text-[#7ee259]'}`} />
                    <span>Pauta &amp; Dilemas</span>
                  </span>
                  <span className={activeDilemma ? 'text-amber-300' : 'text-slate-500'}>
                    {activeDilemma ? '1 Pendente' : 'Abrir'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">
                  {activeDilemma
                    ? activeDilemma.title
                    : 'Sem pendências urgentes. Abra uma pauta extraordinária de bastidores.'}
                </p>
              </button>
            )}

            {onOpenPreSeason && (() => {
              const psIsEu = getPreSeasonHemisphere(userClub) === 'EU';
              const psDeclined =
                gameState.preSeasonDecision?.seasonYear === gameState.currentSeasonYear &&
                gameState.preSeasonDecision?.status === 'DECLINED';
              const psTotal = preSeason?.totalMatches || (psIsEu ? 3 : 2);
              return (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onOpenPreSeason();
                  }}
                  className="obsidian-panel hover:bg-white/[0.04] hover:border-[#7ee259]/35 rounded-2xl p-4 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#8fea6c]">
                    <span className="flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5" />
                      <span>Pré-Temporada</span>
                    </span>
                    <span className="text-slate-300">
                      {preSeason
                        ? preSeason.completed
                          ? preSeason.mode === 'FRIENDLIES_2'
                            ? 'Concluída'
                            : `${preSeason.userFinalRank}º lugar`
                          : `Jogo ${Math.min(preSeason.currentRound, psTotal)}/${psTotal}`
                        : psDeclined
                        ? 'Dispensada'
                        : psIsEu
                        ? '3 Jogos (Jul)'
                        : '2 Amistosos (Jan)'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">
                    {preSeason
                      ? `${preSeason.cupName} (${preSeason.locationLabel})`
                      : psDeclined
                      ? 'Optou por focar apenas nos treinos no CT antes da estreia oficial.'
                      : psIsEu
                      ? 'Opcional em julho: dispute um torneio amistoso de 3 jogos antes das ligas oficiais.'
                      : 'Opcional em janeiro: agende 2 amistosos preparatórios antes da estreia oficial.'}
                  </p>
                </button>
              );
            })()}

            {onOpenClubPantheon && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onOpenClubPantheon();
                }}
                className="obsidian-panel hover:bg-white/[0.04] hover:border-amber-400/35 rounded-2xl p-4 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-amber-300">
                  <span className="flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5" />
                    <span>Ídolos &amp; Camisas</span>
                  </span>
                  <span className="text-slate-400">
                    {retiredCount} eternas · {staffCount}/3 staff
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">
                  Acompanhe lendas do elenco, aposente camisas históricas e convide ídolos para a comissão.
                </p>
              </button>
            )}
          </section>
        );
      })()}
          </div>
        )}
      </section>

      {/* COLLAPSIBLE TOOLS, MODE, SAVED LINEUPS, API SYNC & ONBOARDING (Keeps Hub ultra-clean!) */}
      <section className="obsidian-panel rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setShowToolsDrawer((prev) => !prev);
          }}
          className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <SlidersHorizontal className="w-4 h-4 text-[#7ee259] shrink-0" />
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-white truncate">
                Ferramentas, Escalações Rápidas &amp; Atualização de Elencos
              </div>
              <div className="text-[11px] text-slate-400 truncate mt-0.5">
                {classicFastMode ? 'Modo Clássico ON' : `Perfil: ${managerSpecialty.title}`}
                {challengeEval ? ` · ${challengeEval.active.title} (${challengeEval.progressText})` : ''}
                {oct2026TotalClubsCount > 0 ? ` · API ${oct2026SyncedCount}/${oct2026TotalClubsCount}` : ''}
              </div>
            </div>
          </div>
          <span className="text-xs font-semibold text-slate-300 flex items-center gap-1 whitespace-nowrap shrink-0">
            <span>{showToolsDrawer ? 'Ocultar' : 'Abrir'}</span>
            {showToolsDrawer ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {showToolsDrawer && (
          <div className="px-4 sm:px-5 pb-4 pt-3 border-t border-white/[0.06] space-y-4">
            {/* Mode, Saved Lineups, Presets, Overalls IA & Tour */}
            <div className="flex flex-wrap items-center gap-2">
              {onToggleClassicFastMode && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onToggleClassicFastMode();
                  }}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    classicFastMode
                      ? 'bg-amber-500/15 border-amber-500/35 text-amber-200'
                      : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.08] text-slate-200'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>{classicFastMode ? 'Modo Clássico: ON' : 'Modo Clássico: OFF'}</span>
                </button>
              )}

              {savedLineups.map((profile) =>
                onLoadLineupProfile ? (
                  <button
                    key={profile.slot}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onLoadLineupProfile(profile);
                      setQuickHubFeedback(`${profile.name} (${profile.formation}) aplicado!`);
                      setTimeout(() => setQuickHubFeedback(null), 3500);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    <BookmarkCheck className="w-3.5 h-3.5 text-[#7ee259]" />
                    <span>Time {profile.slot} ({profile.formation})</span>
                  </button>
                ) : null
              )}

              {!classicFastMode &&
                savedPresets.map((preset) =>
                  onLoadTacticalPreset ? (
                    <button
                      key={preset.slotIndex}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onLoadTacticalPreset(preset);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sliders className="w-3.5 h-3.5 text-slate-400" />
                      <span>{preset.name} ({preset.formation})</span>
                    </button>
                  ) : null
                )}

              {onSyncOverallsWithAI && (
                <button
                  type="button"
                  disabled={isSyncingOveralls}
                  onClick={() => {
                    soundEngine.playClick();
                    onSyncOverallsWithAI();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] disabled:opacity-60 border border-white/[0.08] text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#7ee259]" />
                  <span>{isSyncingOveralls ? 'Calibrando IA...' : 'Calibrar Overalls IA'}</span>
                </button>
              )}

              {!classicFastMode && onOpenFirstRunTour && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onOpenFirstRunTour();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5 text-slate-400" />
                  <span>Tour 4 Passos</span>
                </button>
              )}
            </div>

            {overallSyncFeedback && (
              <p className="text-xs text-[#8fea6c] font-medium">{overallSyncFeedback}</p>
            )}

            {/* Global Live Roster API Sync Row */}
            {onOpenOct2026GlobalSyncModal && (() => {
              const realSyncPeriod = getCurrentRealWorldSyncPeriod();
              const busy = isSyncingOct2026Global || isSyncingMyClubOct2026;
              return (
                <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs min-w-0">
                    <div className="font-bold text-white">
                      API Mensal de Elencos ({realSyncPeriod.fullLabel}) ·{' '}
                      <span className="font-mono tabular-nums text-[#8fea6c]">
                        {oct2026SyncedCount}/{oct2026TotalClubsCount} clubes
                      </span>
                    </div>
                    <div className="text-slate-400 mt-0.5 truncate">
                      {oct2026GlobalStatusText ||
                        'Atualize elencos reais sob demanda (ESPN + Wikipedia + TheSportsDB + Gemini).'}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {onQuickSyncMyClubOct2026 && !busy && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onQuickSyncMyClubOct2026();
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#7ee259]/12 hover:bg-[#7ee259]/20 border border-[#7ee259]/30 text-[#8fea6c] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Shield className="w-3.5 h-3.5" />
                        <span>Atualizar {userClub.shortName}</span>
                      </button>
                    )}
                    {onQuickSyncAllClubsOct2026 && !busy && oct2026SyncedCount < oct2026TotalClubsCount && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onQuickSyncAllClubsOct2026();
                        }}
                        className="px-3 py-1.5 rounded-xl lime-cta-btn font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Atualizar Todos</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onOpenOct2026GlobalSyncModal();
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin text-[#7ee259]' : 'text-slate-400'}`} />
                      <span>{busy ? 'Ver Progresso' : 'Central API'}</span>
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* Compact Onboarding Checklist inside Tools Drawer if not dismissed */}
            {!classicFastMode && !hasDismissedOnboarding && onDismissOnboarding && (
              <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-white">Guia Rápido:</span>
                  {[
                    { id: 'squad', label: '1. Elenco', tab: 'squad' },
                    { id: 'sponsors', label: '2. Patrocínios', tab: 'sponsors' },
                    { id: 'market', label: '3. Mercado', tab: 'market' },
                    { id: 'selecao_mundo', label: '4. Seleções', tab: 'selecao_mundo' },
                    { id: 'calendar', label: '5. Calendário', tab: 'calendar' },
                  ].map((step) => {
                    const isDone =
                      completedTourSteps.includes(step.id) ||
                      (step.id === 'sponsors' && activeSponsorsCount > 0);
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          markTourStepDone(step.id);
                          onNavigateTab(step.tab);
                        }}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                          isDone
                            ? 'bg-[#7ee259]/12 border-[#7ee259]/30 text-[#8fea6c]'
                            : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.08] text-slate-300'
                        }`}
                      >
                        {step.label}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onDismissOnboarding();
                  }}
                  className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
                >
                  Dispensar guia
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* COLLAPSIBLE EXTRA ANALYTICS: Director Advice & Management Tips */}
      <section className="obsidian-panel rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setShowExtraPanels((prev) => !prev);
          }}
          className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <Sparkles className="w-4 h-4 text-[#7ee259] shrink-0" />
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-white truncate">
                Análises do Diretor &amp; Dicas de Gestão
              </div>
              <div className="text-[11px] text-slate-400 truncate mt-0.5">
                Sugestões de contratações, diagnóstico do elenco, contratos e ajustes táticos
              </div>
            </div>
          </div>
          <span className="text-xs font-semibold text-slate-300 flex items-center gap-1 whitespace-nowrap shrink-0">
            <span>{showExtraPanels ? 'Ocultar' : 'Mostrar'}</span>
            {showExtraPanels ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </span>
        </button>

        {showExtraPanels && (
          <div className="p-4 sm:p-5 pt-2 border-t border-white/[0.06] space-y-5">
            <Suspense
              fallback={
                <div className="py-8 text-center text-xs text-slate-400">
                  Carregando análises do diretor...
                </div>
              }
            >
              <ManagementTipsPanel
                userClub={userClub}
                gameState={gameState}
                onNavigateTab={onNavigateTab}
                onOpenContracts={onOpenContracts}
                onOpenMarketTarget={onOpenMarketTarget}
              />
              <DirectorAdvicePanel
                userClub={userClub}
                gameState={gameState}
                upcomingFixture={upcomingFixture}
                upcomingOpponent={upcomingOpponent}
                onUpdateTactics={onUpdateTactics}
                onApplyAssistantLineup={onApplyAssistantLineup}
                onInspectClubPlayer={onInspectClubPlayer}
                onOpenMarketTarget={onOpenMarketTarget}
                onToggleWatchlistPlayer={onToggleWatchlistPlayer}
                onOpenContracts={onOpenContracts}
                onOpenTacticsTab={() => onNavigateTab('tactics')}
                onOpenSquadTab={() => onNavigateTab('squad')}
              />
            </Suspense>
          </div>
        )}
      </section>
    </div>
  );
};
