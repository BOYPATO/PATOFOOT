import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActiveVarReview,
  Club,
  InGameTacticOrder,
  MatchEvent,
  MatchWeatherProfile,
  Player,
} from '../types/game';
import { PitchPosition, getPlayerShortName } from '../utils/matchPitchLayout';
import {
  ActiveSetPieceSetup,
  LiveEngineState,
  LivePitchAgent,
  PitchRestartEvent,
  SetPieceDecisionId,
  SetPieceExecutionPayload,
  TacticalBuildUpPhase,
  TeamSide,
  createInitialLiveEngineState,
  executeStagedSetPiece,
  resetToKickoff,
  stageInteractiveSetPiece,
  stepLiveMatchEngine,
} from '../utils/liveMatchMovementEngine';
import {
  ActiveGoalCelebration,
  GoalCelebrationOverlay,
} from './GoalCelebrationOverlay';

export interface ActiveRefereeCallout {
  id: string;
  kind: 'FALTA' | 'FALTA_PERIGOSA' | 'IMPEDIMENTO' | 'ESCANTEIO' | 'LATERAL';
  title: string;
  subtitle: string;
  accentHex?: string;
}

interface LiveMatchPitch2DProps {
  homeClub: Club;
  awayClub: Club;
  homeStarters: Player[];
  awayStarters: Player[];
  homeBaseSlots: Map<string, PitchPosition>;
  awayBaseSlots: Map<string, PitchPosition>;
  homeDefendsLeft: boolean;
  isSecondHalf: boolean;
  isUserHome: boolean;
  isPlaying: boolean;
  isHalftime: boolean;
  isFinished: boolean;
  isPausedByStoppage: boolean;
  speed: number;
  minute: number;
  inGameTactic: InGameTacticOrder;
  preferredPossession: TeamSide;
  events: MatchEvent[];
  yellowCardPlayerIds: Set<string>;
  redCardPlayerIds: Set<string>;
  goalScorerPlayerIds: Set<string>;
  homeCaptainId?: string;
  awayCaptainId?: string;
  homeCornerTakerId?: string;
  awayCornerTakerId?: string;
  homeFreekickTakerId?: string;
  awayFreekickTakerId?: string;
  activeShot: {
    type: 'GOL' | 'DEFESAÇA' | 'CHUTE_TRAVE';
    shooterName: string;
    targetPos: { x: number; y: number };
  } | null;
  activeKeeperDive: {
    keeperId: string;
    targetY: number;
    angle: number;
  } | null;
  activeGoalNetShake: 'left' | 'right' | null;
  activeWoodworkFlash: { x: number; y: number } | null;
  stagedSetPiece?: ActiveSetPieceSetup | null;
  setPieceExecution?: SetPieceExecutionPayload | null;
  hoveredSetPieceOption?: SetPieceDecisionId | null;
  activeRefereeCallout?: ActiveRefereeCallout | null;
  weather?: MatchWeatherProfile | null;
  activeVarReview?: ActiveVarReview | null;
  onSkipVarReview?: () => void;
  showSectorOverlay: boolean;
  showFormationLines?: boolean;
  cameraMode?: '2d' | '3d_lite' | '3d';
  followBall?: boolean;
  sectorPercentages: {
    homeThirdPct: number;
    midThirdPct: number;
    awayThirdPct: number;
  };
  championTeamId?: string | null;
  championClubName?: string;
  isFinalMatch?: boolean;
  onSelectStarterOnPitch: (starter: Player) => void;
  onSelectSetPieceDecision?: (decision: SetPieceDecisionId) => void;
  onHoverSetPieceDecision?: (decision: SetPieceDecisionId | null) => void;
  onPitchRestart?: (ev: PitchRestartEvent) => void;
  onLiveTelemetrySample?: (ballX: number, livePossTeam: TeamSide) => void;
}

function parseHexRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = (hex || '').replace('#', '').trim();
  if (clean.length === 3) {
    return {
      r: parseInt(clean[0] + clean[0], 16),
      g: parseInt(clean[1] + clean[1], 16),
      b: parseInt(clean[2] + clean[2], 16),
    };
  }
  if (clean.length === 6) {
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  }
  return null;
}

function hasKitClash(hexA: string, hexB: string): boolean {
  const a = parseHexRgb(hexA);
  const b = parseHexRgb(hexB);
  if (!a || !b) return false;
  const dist = Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);
  return dist < 85;
}

function getReadableTextForBg(hex: string, fallback: string): string {
  const rgb = parseHexRgb(hex);
  if (!rgb) return fallback || '#ffffff';
  const lum = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return lum > 0.62 ? '#090d16' : '#ffffff';
}

function getTacticalLineStroke(primaryHex: string, secondaryHex: string, fallbackHex: string): string {
  const p = parseHexRgb(primaryHex);
  if (p) {
    const lum = (0.299 * p.r + 0.587 * p.g + 0.114 * p.b) / 255;
    if (lum >= 0.24) return primaryHex;
  }
  const s = parseHexRgb(secondaryHex);
  if (s) {
    const lum = (0.299 * s.r + 0.587 * s.g + 0.114 * s.b) / 255;
    if (lum >= 0.32) return secondaryHex;
  }
  return fallbackHex;
}

function getBuildUpPhaseLabel(phase: TacticalBuildUpPhase): string {
  switch (phase) {
    case 'SAIDA_DE_BOLA':
      return 'Saída de Bola';
    case 'VIRADA_DE_JOGO':
      return 'Virada de Jogo';
    case 'INFILTRACAO':
      return 'Infiltração';
    case 'CRUZAMENTO':
      return 'Jogada de Linha de Fundo';
    case 'CONTRA_ATAQUE':
      return 'Contra-Ataque';
    case 'PRESSAO_ALTA':
      return 'Pressão Ofensiva';
    default:
      return 'Construção';
  }
}

export const LiveMatchPitch2D: React.FC<LiveMatchPitch2DProps> = React.memo(({
  homeClub,
  awayClub,
  homeStarters,
  awayStarters,
  homeBaseSlots,
  awayBaseSlots,
  homeDefendsLeft,
  isSecondHalf,
  isUserHome,
  isPlaying,
  isHalftime,
  isFinished,
  isPausedByStoppage,
  speed,
  minute,
  inGameTactic,
  preferredPossession,
  events,
  yellowCardPlayerIds,
  redCardPlayerIds,
  goalScorerPlayerIds,
  homeCaptainId,
  awayCaptainId,
  homeCornerTakerId,
  awayCornerTakerId,
  homeFreekickTakerId,
  awayFreekickTakerId,
  activeShot,
  activeKeeperDive,
  activeGoalNetShake,
  activeWoodworkFlash,
  stagedSetPiece = null,
  setPieceExecution = null,
  hoveredSetPieceOption = null,
  activeRefereeCallout = null,
  weather = null,
  activeVarReview = null,
  onSkipVarReview,
  showSectorOverlay,
  showFormationLines = true,
  cameraMode = '2d',
  followBall = false,
  sectorPercentages,
  championTeamId = null,
  championClubName,
  isFinalMatch = false,
  onSelectStarterOnPitch,
  onSelectSetPieceDecision,
  onHoverSetPieceDecision,
  onPitchRestart,
  onLiveTelemetrySample,
}) => {
  const engineRef = useRef<LiveEngineState | null>(null);
  const lastStagedIdRef = useRef<string | null>(null);
  const lastExecutedIdRef = useRef<string | null>(null);
  const [, setRenderTick] = useState<number>(0);

  // Tunnel entrance / exit animation state ('NONE' | 'ENTER' | 'EXIT')
  const [tunnelAnim, setTunnelAnim] = useState<'NONE' | 'ENTER' | 'EXIT'>(() =>
    !isHalftime && !isFinished && minute <= 1 ? 'ENTER' : 'NONE'
  );
  const [tunnelEntered, setTunnelEntered] = useState<boolean>(false);
  const prevHalftimeRef = useRef<boolean>(isHalftime);
  const prevSecondHalfRef = useRef<boolean>(isSecondHalf);
  const prevFinishedRef = useRef<boolean>(isFinished);

  // Kickoff initial walk-out from the central tunnel
  useEffect(() => {
    if (tunnelAnim !== 'ENTER') return;
    setTunnelEntered(false);
    const raf = requestAnimationFrame(() => {
      const raf2 = requestAnimationFrame(() => setTunnelEntered(true));
      return () => cancelAnimationFrame(raf2);
    });
    const timer = window.setTimeout(() => {
      setTunnelAnim('NONE');
    }, 2400);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [tunnelAnim]);

  // Trigger tunnel exit at halftime or full-time (unless celebrating a title!)
  useEffect(() => {
    if (!prevHalftimeRef.current && isHalftime) {
      setTunnelAnim('EXIT');
    }
    prevHalftimeRef.current = isHalftime;
  }, [isHalftime]);

  // Trigger tunnel re-entrance at start of 2nd half
  useEffect(() => {
    if (!prevSecondHalfRef.current && isSecondHalf && !isFinished) {
      setTunnelAnim('ENTER');
    }
    prevSecondHalfRef.current = isSecondHalf;
  }, [isSecondHalf, isFinished]);

  // Full-time exit animation if not lifting the trophy
  useEffect(() => {
    if (!prevFinishedRef.current && isFinished) {
      if (!championTeamId) {
        setTunnelAnim('EXIT');
      } else {
        setTunnelAnim('NONE');
      }
    }
    prevFinishedRef.current = isFinished;
  }, [isFinished, championTeamId]);

  const showTrophyCeremony = Boolean(isFinished && championTeamId);

  // Precomputed celebratory confetti pieces for trophy lift
  const trophyConfetti = useMemo(
    () =>
      Array.from({ length: 34 }, (_, idx) => {
        const left = 6 + ((idx * 29) % 88);
        const delay = (idx % 10) * 0.22;
        const duration = 2.6 + (idx % 5) * 0.45;
        const colorPalette = [
          '#facc15',
          '#38bdf8',
          '#f43f5e',
          '#34d399',
          '#ffffff',
          '#fb923c',
        ];
        return {
          id: idx,
          left,
          delay,
          duration,
          color: colorPalette[idx % colorPalette.length],
          size: 5 + (idx % 4),
          rotate: (idx * 37) % 360,
        };
      }),
    []
  );

  // Confetti + fireworks celebration whenever the user's team scores live
  const [activeGoalCelebration, setActiveGoalCelebration] =
    useState<ActiveGoalCelebration | null>(null);
  const seenGoalIdsRef = useRef<Set<string> | null>(null);

  useEffect(() => {
    const userClub = isUserHome ? homeClub : awayClub;
    const userGoalEvents = events.filter(
      (ev) =>
        (ev.type === 'GOL' || ev.type === 'PENALTI_GOL') &&
        ev.teamId === userClub.id
    );

    if (seenGoalIdsRef.current === null) {
      seenGoalIdsRef.current = new Set(userGoalEvents.map((ev) => ev.id));
      return;
    }

    const unseenGoals = userGoalEvents.filter(
      (ev) => !seenGoalIdsRef.current!.has(ev.id)
    );
    if (unseenGoals.length === 0) return;

    unseenGoals.forEach((ev) => seenGoalIdsRef.current!.add(ev.id));

    // Only play live celebration on single real-time goals while the match is active
    if (isFinished || unseenGoals.length !== 1) return;

    const goal = unseenGoals[0];
    setActiveGoalCelebration({
      eventId: goal.id,
      scorerName: goal.playerName || 'Gol do Time',
      assistName: goal.assistPlayerName,
      minute: goal.minute,
      teamName: userClub.shortName || userClub.name,
      primaryColor: userClub.colors.primary || '#10b981',
      secondaryColor: userClub.colors.secondary || '#f8fafc',
      isPenalty: goal.type === 'PENALTI_GOL',
    });
  }, [events, isUserHome, homeClub, awayClub, isFinished]);

  // Resolve kit clash automatically for away team if needed
  const awayKitColors = useMemo(() => {
    const clash = hasKitClash(homeClub.colors.primary, awayClub.colors.primary);
    if (!clash) {
      return {
        fill: awayClub.colors.primary,
        border: awayClub.colors.secondary || '#ffffff',
        text: awayClub.colors.text || getReadableTextForBg(awayClub.colors.primary, '#ffffff'),
      };
    }
    const altFill =
      awayClub.colors.secondary && !hasKitClash(homeClub.colors.primary, awayClub.colors.secondary)
        ? awayClub.colors.secondary
        : '#f8fafc';
    return {
      fill: altFill,
      border: awayClub.colors.primary || '#38bdf8',
      text: getReadableTextForBg(altFill, '#0f172a'),
    };
  }, [homeClub.colors, awayClub.colors]);

  const homeKitColors = useMemo(
    () => ({
      fill: homeClub.colors.primary,
      border: homeClub.colors.secondary || '#ffffff',
      text: homeClub.colors.text || getReadableTextForBg(homeClub.colors.primary, '#ffffff'),
    }),
    [homeClub.colors]
  );

  // Lazy-initialize engine state once
  if (!engineRef.current) {
    engineRef.current = createInitialLiveEngineState(
      homeStarters,
      awayStarters,
      homeBaseSlots,
      awayBaseSlots,
      homeDefendsLeft
    );
  }

  // Keep latest props in a ref for the 60fps requestAnimationFrame loop
  const latestPropsRef = useRef({
    homeClub,
    awayClub,
    homeStarters,
    awayStarters,
    homeBaseSlots,
    awayBaseSlots,
    homeDefendsLeft,
    isUserHome,
    isPlaying,
    isHalftime,
    isFinished,
    isPausedByStoppage,
    speed,
    minute,
    inGameTactic,
    preferredPossession,
    redCardPlayerIds,
    homeCornerTakerId,
    awayCornerTakerId,
    homeFreekickTakerId,
    awayFreekickTakerId,
    stagedSetPiece,
    latestEvent: events.length > 0 ? events[events.length - 1] : null,
    activeShot,
    activeKeeperDive,
    onPitchRestart,
    onLiveTelemetrySample,
  });

  latestPropsRef.current = {
    homeClub,
    awayClub,
    homeStarters,
    awayStarters,
    homeBaseSlots,
    awayBaseSlots,
    homeDefendsLeft,
    isUserHome,
    isPlaying,
    isHalftime,
    isFinished,
    isPausedByStoppage,
    speed,
    minute,
    inGameTactic,
    preferredPossession,
    redCardPlayerIds,
    homeCornerTakerId,
    awayCornerTakerId,
    homeFreekickTakerId,
    awayFreekickTakerId,
    stagedSetPiece,
    latestEvent: events.length > 0 ? events[events.length - 1] : null,
    activeShot,
    activeKeeperDive,
    onPitchRestart,
    onLiveTelemetrySample,
  };

  // Stage interactive Corner / Free Kick / Throw-in formation immediately when requested
  useEffect(() => {
    if (!engineRef.current || !stagedSetPiece) return;
    if (lastStagedIdRef.current === stagedSetPiece.id) return;
    lastStagedIdRef.current = stagedSetPiece.id;
    stageInteractiveSetPiece(engineRef.current, stagedSetPiece, homeDefendsLeft);
    setRenderTick((t) => (t + 1) % 1000000);
  }, [stagedSetPiece, homeDefendsLeft]);

  // Execute the user's chosen set-piece play with immediate physics impulse
  useEffect(() => {
    if (!engineRef.current || !setPieceExecution) return;
    if (lastExecutedIdRef.current === setPieceExecution.id) return;
    lastExecutedIdRef.current = setPieceExecution.id;
    executeStagedSetPiece(engineRef.current, setPieceExecution, homeDefendsLeft);
    setRenderTick((t) => (t + 1) % 1000000);
  }, [setPieceExecution, homeDefendsLeft]);

  // Reset positions cleanly when paused at Halftime
  useEffect(() => {
    if (isHalftime && engineRef.current) {
      resetToKickoff(engineRef.current, 'away', homeDefendsLeft);
      setRenderTick((t) => (t + 1) % 1000000);
    }
  }, [isHalftime, homeDefendsLeft]);

  // Also re-sync immediately when substitutions happen while paused
  useEffect(() => {
    if (!engineRef.current) return;
    const p = latestPropsRef.current;
    if (!p.isPlaying || p.isHalftime || p.isPausedByStoppage) {
      stepLiveMatchEngine(engineRef.current, {
        dt: 0.016,
        speedMultiplier: 1,
        minute: p.minute,
        homeClub: p.homeClub,
        awayClub: p.awayClub,
        homeStarters: p.homeStarters,
        awayStarters: p.awayStarters,
        homeBaseSlots: p.homeBaseSlots,
        awayBaseSlots: p.awayBaseSlots,
        homeDefendsLeft: p.homeDefendsLeft,
        isUserHome: p.isUserHome,
        inGameTactic: p.inGameTactic,
        preferredPossession: p.preferredPossession,
        redCardPlayerIds: p.redCardPlayerIds,
        homeCornerTakerId: p.homeCornerTakerId,
        awayCornerTakerId: p.awayCornerTakerId,
        homeFreekickTakerId: p.homeFreekickTakerId,
        awayFreekickTakerId: p.awayFreekickTakerId,
        latestEvent: p.latestEvent,
        activeShot: p.activeShot,
        activeKeeperDive: p.activeKeeperDive,
      });
      setRenderTick((t) => (t + 1) % 1000000);
    }
  }, [homeStarters, awayStarters, redCardPlayerIds]);

  // Keep pitch animation running smoothly while players settle into an interactive set-piece setup!
  const isWaitingSetPiece = Boolean(stagedSetPiece?.waitingForUser);
  const isLoopActive =
    (isPlaying || isWaitingSetPiece) && !isHalftime && !isFinished && !isPausedByStoppage;

  useEffect(() => {
    if (!isLoopActive) return;

    let rafId: number | null = null;
    let lastTime = performance.now();
    let sampleAccum = 0;
    let paintAccum = 0;
    let isDisposed = false;

    const loop = (now: number) => {
      if (isDisposed) return;
      if (typeof document !== 'undefined' && document.hidden) {
        rafId = null;
        return;
      }

      const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const p = latestPropsRef.current;
      const shouldStep =
        (p.isPlaying || Boolean(p.stagedSetPiece?.waitingForUser)) &&
        !p.isHalftime &&
        !p.isFinished &&
        !p.isPausedByStoppage;

      if (shouldStep && engineRef.current) {
        stepLiveMatchEngine(engineRef.current, {
          dt: rawDt,
          speedMultiplier: p.stagedSetPiece?.waitingForUser ? 1 : p.speed,
          minute: p.minute,
          homeClub: p.homeClub,
          awayClub: p.awayClub,
          homeStarters: p.homeStarters,
          awayStarters: p.awayStarters,
          homeBaseSlots: p.homeBaseSlots,
          awayBaseSlots: p.awayBaseSlots,
          homeDefendsLeft: p.homeDefendsLeft,
          isUserHome: p.isUserHome,
          inGameTactic: p.inGameTactic,
          preferredPossession: p.preferredPossession,
          redCardPlayerIds: p.redCardPlayerIds,
          homeCornerTakerId: p.homeCornerTakerId,
          awayCornerTakerId: p.awayCornerTakerId,
          homeFreekickTakerId: p.homeFreekickTakerId,
          awayFreekickTakerId: p.awayFreekickTakerId,
          latestEvent: p.latestEvent,
          activeShot: p.activeShot,
          activeKeeperDive: p.activeKeeperDive,
          onPitchRestart: p.onPitchRestart,
        });

        sampleAccum += rawDt;
        if (sampleAccum >= 0.45 && p.onLiveTelemetrySample) {
          sampleAccum = 0;
          const b = engineRef.current.ball;
          const carrier = b.carrierId ? engineRef.current.agents.get(b.carrierId) : null;
          const poss: TeamSide = carrier ? carrier.team : b.lastTouchTeam;
          p.onLiveTelemetrySample(b.x, poss);
        }

        const isLite =
          typeof document !== 'undefined' &&
          document.documentElement.dataset.perf === 'lite';
        const targetFrameInterval = isLite ? 0.033 : 0.024;
        paintAccum += rawDt;
        if (paintAccum >= targetFrameInterval) {
          paintAccum = 0;
          setRenderTick((t) => (t + 1) % 1000000);
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (isDisposed || rafId !== null) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(loop);
    };

    const handleVisibilityChange = () => {
      if (typeof document === 'undefined') return;
      if (document.hidden) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else {
        startLoop();
      }
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }
    startLoop();

    return () => {
      isDisposed = true;
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [isLoopActive]);

  const state = engineRef.current!;
  const ball = state.ball;

  // Compute live danger zone glow directly from ball position when near either penalty box
  const liveDangerSide: 'left' | 'right' | null =
    !isHalftime && !isFinished
      ? ball.x > 80
        ? 'right'
        : ball.x < 20
        ? 'left'
        : null
      : null;

  const renderTeamPlayers = (starters: Player[], club: Club, team: TeamSide) => {
    const isUser = team === 'home' ? isUserHome : !isUserHome;
    const kit = team === 'home' ? homeKitColors : awayKitColors;
    const captainId = team === 'home' ? homeCaptainId : awayCaptainId;
    const isChampionTeam = showTrophyCeremony && championTeamId === club.id;
    const isLoserAtCeremony = showTrophyCeremony && championTeamId !== club.id;

    return starters.map((player, idx) => {
      if (redCardPlayerIds.has(player.id)) return null;
      const ag = state.agents.get(player.id);
      if (!ag) return null;

      const isCarrier = ball.carrierId === player.id && !showTrophyCeremony && tunnelAnim === 'NONE';
      const isPassTarget = ball.passTargetId === player.id && !showTrophyCeremony;
      const isPresser = ag.intent === 'PRESS_BALL' && !showTrophyCeremony;
      const isAttackingRun =
        (ag.intent === 'RUN_BEHIND' ||
          ag.intent === 'OVERLAP' ||
          ag.intent === 'BOX_CRASH' ||
          ag.intent === 'CUT_INSIDE') &&
        ag.sprintRatio > 0.68;
      const hasYellow = yellowCardPlayerIds.has(player.id);
      const hasGoal = goalScorerPlayerIds.has(player.id);
      const isInjuredOnPitch = player.injuryWeeks > 0 || Boolean(player.injuryDetails);
      const isDivingGk = activeKeeperDive?.keeperId === player.id;

      const gkKitFill = ag.isGk
        ? team === 'home'
          ? '#eab308'
          : '#06b6d4'
        : kit.fill;
      const gkKitText = ag.isGk ? '#090d16' : kit.text;
      const gkKitBorder = ag.isGk ? '#ffffff' : kit.border;

      const headingDeg = Math.round((ag.heading * 180) / Math.PI);

      // Compute display coordinates: normal play, tunnel entrance/exit, or trophy-lift huddle
      let renderX = ag.x;
      let renderY = ag.y;
      let transitionStyle = 'none';
      let playerOpacity = 1;

      if (isChampionTeam) {
        // Semicircle celebration arc around the trophy podium at center circle
        const angle = Math.PI * 0.12 + (idx / Math.max(1, starters.length - 1)) * Math.PI * 0.76;
        renderX = 50 + Math.cos(angle) * 14.5;
        renderY = 56 + Math.sin(angle) * 15.5;
        transitionStyle = `left 900ms ease-out ${idx * 45}ms, top 900ms ease-out ${idx * 45}ms`;
      } else if (isLoserAtCeremony) {
        renderX = team === 'home' ? 22 + (idx % 4) * 3 : 78 - (idx % 4) * 3;
        renderY = 92;
        playerOpacity = 0.28;
        transitionStyle = 'left 900ms ease-out, top 900ms ease-out, opacity 600ms ease-out';
      } else if (tunnelAnim === 'EXIT') {
        renderX = team === 'home' ? 48.2 : 51.8;
        renderY = 97.5;
        playerOpacity = 0.15;
        const delayMs = idx * 75;
        transitionStyle = `left 1100ms ease-in ${delayMs}ms, top 1100ms ease-in ${delayMs}ms, opacity 450ms ease-in ${delayMs + 750}ms`;
      } else if (tunnelAnim === 'ENTER' && !tunnelEntered) {
        renderX = team === 'home' ? 48.2 : 51.8;
        renderY = 97.5;
        playerOpacity = 0.25;
      } else if (tunnelAnim === 'ENTER' && tunnelEntered) {
        const delayMs = idx * 80;
        transitionStyle = `left 1150ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, top 1150ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, opacity 350ms ease-out ${delayMs}ms`;
      }

      const roleAbbr = (player.detailedRole || player.position || '').slice(0, 2).toUpperCase();

      return (
        <div
          key={player.id}
          style={{
            left: `${renderX.toFixed(2)}%`,
            top: `${renderY.toFixed(2)}%`,
            opacity: playerOpacity,
            transition: transitionStyle,
            transform: isDivingGk
              ? `translate3d(-50%, -50%, 0) rotate(${activeKeeperDive.angle}deg) scale(1.22)`
              : 'translate3d(-50%, -50%, 0)',
          }}
          onClick={() => {
            if (isUser && !showTrophyCeremony) {
              onSelectStarterOnPitch(player);
            }
          }}
          className={`absolute flex flex-col items-center group ${
            isUser && !showTrophyCeremony ? 'cursor-pointer' : 'cursor-default'
          } ${
            isChampionTeam
              ? 'z-45'
              : isDivingGk
              ? 'z-40'
              : isCarrier || isInjuredOnPitch
              ? 'z-30'
              : isPassTarget || isPresser
              ? 'z-20'
              : 'z-10'
          }`}
          title={`${player.name} (${player.detailedRole}) · OVR ${player.overall} · Cond ${player.condition}%${
            isInjuredOnPitch
              ? ' · MACHUCADO (Substituir!)'
              : isUser
              ? ' · Clique para substituir'
              : ''
          }`}
        >
          {/* Floating Broadcast Ball-Carrier Callout (Classic Top-Down Style) */}
          {isCarrier && (
            <div className="absolute -top-6 px-2 py-0.5 rounded bg-slate-950/92 border border-white/25 text-white font-bold text-[9.5px] sm:text-[10px] shadow-xl whitespace-nowrap pointer-events-none tracking-tight tabular-nums">
              {player.squadNumber} - {getPlayerShortName(player)} - {roleAbbr}
            </div>
          )}

          {/* Subtle Directional Heading Pointer & Tactical Halo */}
          <div className={`relative flex items-center justify-center ${isChampionTeam ? 'animate-bounce' : ''}`}>
            {ag.sprintRatio > 0.28 && !isDivingGk && !showTrophyCeremony && tunnelAnim === 'NONE' && (
              <div
                style={{ transform: `rotate(${headingDeg}deg)` }}
                className="absolute inset-[-4px] pointer-events-none flex items-center justify-end"
              >
                <span
                  className={`w-1.5 h-1.5 rotate-45 translate-x-[2px] rounded-[1px] ${
                    isCarrier
                      ? 'bg-sky-300'
                      : isAttackingRun
                      ? 'bg-emerald-300'
                      : isPresser
                      ? 'bg-amber-400'
                      : 'bg-white/55'
                  }`}
                />
              </div>
            )}

            {/* Player Token Disc */}
            <div
              className={`w-5.5 h-5.5 sm:w-6.5 sm:h-6.5 rounded-full flex items-center justify-center font-black text-[9px] sm:text-[10px] border-[1.5px] transition-transform duration-150 group-hover:scale-125 select-none ${
                isInjuredOnPitch
                  ? 'ring-2 ring-rose-500 ring-offset-1 ring-offset-black scale-115'
                  : isDivingGk
                  ? 'ring-3 ring-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.9)]'
                  : isCarrier
                  ? 'ring-2 ring-white shadow-[0_0_12px_rgba(255,255,255,0.65)] scale-110'
                  : isPassTarget
                  ? 'ring-1 ring-sky-300/80'
                  : isPresser
                  ? 'ring-1 ring-amber-400/80'
                  : ''
              } ${
                isUser && !showTrophyCeremony
                  ? 'hover:ring-2 hover:ring-amber-400 hover:ring-offset-1 hover:ring-offset-black'
                  : ''
              }`}
              style={{
                backgroundColor: gkKitFill,
                color: gkKitText,
                borderColor: gkKitBorder,
                backgroundImage:
                  'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.04) 55%, rgba(0,0,0,0.28) 100%)',
                boxShadow: '0 3px 6px rgba(0,0,0,0.68)',
              }}
            >
              <span>{player.squadNumber}</span>
            </div>
          </div>

          {/* Diving Goalkeeper Save Toast */}
          {isDivingGk && (
            <div className="absolute -top-6 px-1.5 py-0.5 rounded bg-cyan-400 text-slate-950 font-black text-[9px] shadow-xl animate-bounce whitespace-nowrap border border-white">
              DEFESAÇA!
            </div>
          )}

          {/* Compact Name Label for non-carrier (carrier has prominent floating callout above) */}
          {!isCarrier && !isChampionTeam && tunnelAnim === 'NONE' && (
            <div
              className={`mt-0.5 px-1 py-[0.5px] rounded text-[7.5px] sm:text-[8px] font-bold whitespace-nowrap max-w-[66px] sm:max-w-[78px] truncate text-center flex items-center gap-0.5 pointer-events-none tabular-nums leading-tight ${
                isInjuredOnPitch
                  ? 'bg-rose-950/95 border border-rose-500 text-rose-200'
                  : 'bg-black/65 text-slate-100/95'
              }`}
            >
              {captainId === player.id && (
                <span className="text-amber-300 font-black" title="Capitão">
                  ©
                </span>
              )}
              <span>{getPlayerShortName(player)}</span>
              {isInjuredOnPitch && <span title="Machucado">🚑</span>}
              {hasGoal && <span title="Gol">⚽</span>}
              {hasYellow && <span title="Cartão Amarelo">🟨</span>}
            </div>
          )}
        </div>
      );
    });
  };

  const ballScale = 1 + Math.min(0.55, ball.z * 0.55);
  const ballShadowOffset = Math.min(10, ball.z * 14);
  const isTilted3D = cameraMode === '3d' || cameraMode === '3d_lite';
  const tiltDeg = cameraMode === '3d' ? 24 : cameraMode === '3d_lite' ? 14 : 0;
  const followShiftPct = followBall
    ? Math.max(-10, Math.min(10, (50 - ball.x) * 0.24))
    : 0;
  const followScale = followBall ? 1.12 : 1;

  return (
    <div
      className="relative w-full aspect-[2.05/1] rounded-2xl overflow-hidden border border-white/[0.1] shadow-2xl select-none"
      style={{
        backgroundColor: '#070a0f',
        backgroundImage: isTilted3D
          ? 'radial-gradient(ellipse at 50% 0%, rgba(16, 40, 28, 0.72) 0%, rgba(7, 10, 15, 0.98) 65%)'
          : undefined,
        perspective: isTilted3D ? '1050px' : undefined,
      }}
    >
      {/* Subtle Far Stadium Stand Strip in 3D modes */}
      {isTilted3D && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 h-[14%] z-[1] flex flex-col justify-end overflow-hidden"
          style={{
            background:
              'repeating-linear-gradient(90deg, rgba(250,204,21,0.10) 0px, rgba(250,204,21,0.10) 3px, rgba(15,23,42,0.5) 3px, rgba(15,23,42,0.5) 8px, rgba(244,63,94,0.10) 8px, rgba(244,63,94,0.10) 11px, rgba(15,23,42,0.55) 11px, rgba(15,23,42,0.55) 18px)',
            maskImage: 'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.9) 100%)',
          }}
        >
          <div className="h-[5px] w-full bg-gradient-to-r from-emerald-900 via-slate-950 via-sky-900 to-rose-900 border-t border-white/20 opacity-90" />
        </div>
      )}

      <div
        className="w-full h-full transition-transform duration-500 ease-out"
        style={{
          transformOrigin: '50% 82%',
          transform: isTilted3D
            ? `rotateX(${tiltDeg}deg) scale(${(cameraMode === '3d' ? 0.96 : 0.97) * followScale}) translateX(${followShiftPct}%)`
            : followBall
            ? `scale(${followScale}) translateX(${followShiftPct}%)`
            : undefined,
        }}
      >
      <div
        className={`relative w-full h-full overflow-hidden ${
          isTilted3D ? 'rounded-xl border-2 border-emerald-950/90 shadow-[0_24px_50px_rgba(0,0,0,0.7)]' : 'border-2 border-emerald-950 rounded-2xl'
        }`}
        style={{
          contain: 'layout paint',
          backgroundColor: '#2c6b22',
          backgroundImage:
            'radial-gradient(ellipse at 50% 48%, rgba(84, 178, 52, 0.35) 0%, rgba(28, 72, 20, 0.72) 100%)',
        }}
      >
      {/* Realistic Alternating Mown Grass Stripes */}
      <div className="absolute inset-0 flex pointer-events-none">
        {Array.from({ length: 14 }).map((_, i) => (
          <div
            key={i}
            className="h-full flex-1"
            style={{
              backgroundColor:
                i % 2 === 0 ? 'rgba(255, 255, 255, 0.055)' : 'rgba(0, 0, 0, 0.075)',
            }}
          />
        ))}
      </div>

      {/* Subtle Perimeter Advertising Boards (Left & Right Touchlines) */}
      <div className="hidden sm:flex flex-col items-center justify-between absolute left-[0.8%] inset-y-[15%] w-[1.2%] rounded-sm overflow-hidden opacity-85 pointer-events-none border border-white/25 bg-gradient-to-b from-sky-700 via-slate-900 to-rose-700 z-[1]" />
      <div className="hidden sm:flex flex-col items-center justify-between absolute right-[0.8%] inset-y-[15%] w-[1.2%] rounded-sm overflow-hidden opacity-85 pointer-events-none border border-white/25 bg-gradient-to-b from-emerald-700 via-slate-900 to-amber-600 z-[1]" />

      {/* Team Dugouts / Benches (Bottom-Left Home & Bottom-Right Away) */}
      <div
        className="absolute bottom-0 left-[22%] w-[15%] h-[5.8%] rounded-t-md border-t-2 border-x-2 border-slate-200/60 bg-slate-900/80 shadow-lg pointer-events-none z-[4] flex items-center justify-around px-1"
        title={`Banco ${homeClub.shortName}`}
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <span
            key={i}
            className="w-1.5 h-2 rounded-[2px] opacity-85"
            style={{
              backgroundColor: i % 2 === 0 ? homeKitColors.fill : homeKitColors.border,
            }}
          />
        ))}
      </div>
      <div
        className="absolute bottom-0 right-[22%] w-[15%] h-[5.8%] rounded-t-md border-t-2 border-x-2 border-slate-200/60 bg-slate-900/80 shadow-lg pointer-events-none z-[4] flex items-center justify-around px-1"
        title={`Banco ${awayClub.shortName}`}
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <span
            key={i}
            className="w-1.5 h-2 rounded-[2px] opacity-85"
            style={{
              backgroundColor: i % 2 === 0 ? awayKitColors.fill : awayKitColors.border,
            }}
          />
        ))}
      </div>

      {/* Central Players Tunnel with Ribbed Canopy Stairs (Bottom Center) */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[7.5%] h-[7.2%] rounded-t-xl border-t-2 border-x-2 border-white/60 bg-gradient-to-b from-slate-200 via-slate-400 to-slate-800 shadow-[0_-2px_10px_rgba(0,0,0,0.45)] pointer-events-none z-[4] flex flex-col justify-evenly px-0.5 overflow-hidden"
        aria-hidden="true"
      >
        <div className="h-[1px] w-full bg-slate-700/50" />
        <div className="h-[1px] w-full bg-slate-700/50" />
        <div className="h-[1px] w-full bg-slate-700/50" />
        <div className="h-[1px] w-full bg-slate-700/50" />
      </div>

      {/* 3-Sector Territorial Dominance Overlay (Toggleable) */}
      {showSectorOverlay &&
        (() => {
          const leftPct = homeDefendsLeft
            ? sectorPercentages.homeThirdPct
            : sectorPercentages.awayThirdPct;
          const rightPct = homeDefendsLeft
            ? sectorPercentages.awayThirdPct
            : sectorPercentages.homeThirdPct;
          const leftDefClub = homeDefendsLeft ? homeClub : awayClub;
          const rightDefClub = homeDefendsLeft ? awayClub : homeClub;

          return (
            <div className="absolute inset-0 grid grid-cols-3 pointer-events-none z-[2]">
              <div
                className="h-full border-r border-dashed border-sky-400/30 flex flex-col justify-end items-center pb-2 transition-opacity duration-300"
                style={{
                  backgroundColor:
                    leftPct >= 36 ? 'rgba(56, 189, 248, 0.11)' : 'rgba(15, 23, 42, 0.16)',
                }}
              >
                <span className="text-[10px] font-mono font-bold tabular-nums text-sky-200/95 bg-black/70 px-2 py-0.5 rounded">
                  {leftPct}% · Campo {leftDefClub.shortName}
                </span>
              </div>
              <div
                className="h-full border-r border-dashed border-sky-400/30 flex flex-col justify-end items-center pb-2 transition-opacity duration-300"
                style={{
                  backgroundColor:
                    sectorPercentages.midThirdPct >= 42
                      ? 'rgba(148, 163, 184, 0.09)'
                      : 'transparent',
                }}
              >
                <span className="text-[10px] font-mono font-bold tabular-nums text-slate-200/95 bg-black/70 px-2 py-0.5 rounded">
                  {sectorPercentages.midThirdPct}% · Meio-Campo
                </span>
              </div>
              <div
                className="h-full flex flex-col justify-end items-center pb-2 transition-opacity duration-300"
                style={{
                  backgroundColor:
                    rightPct >= 36 ? 'rgba(56, 189, 248, 0.11)' : 'rgba(15, 23, 42, 0.16)',
                }}
              >
                <span className="text-[10px] font-mono font-bold tabular-nums text-sky-200/95 bg-black/70 px-2 py-0.5 rounded">
                  {rightPct}% · Campo {rightDefClub.shortName}
                </span>
              </div>
            </div>
          );
        })()}

      {/* Authentic FIFA Proportions Pitch Markings & Live Pass/Shot Vectors */}
      <svg
        viewBox="0 0 1000 500"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer Touchlines & Goal Lines (3%..97% X, 4%..92% Y leaving space for tunnel/benches) */}
        <rect
          x="30"
          y="20"
          width="940"
          height="460"
          fill="none"
          stroke="rgba(255, 255, 255, 0.78)"
          strokeWidth="2.4"
        />

        {/* Halfway Line & Center Circle */}
        <line
          x1="500"
          y1="20"
          x2="500"
          y2="480"
          stroke="rgba(255, 255, 255, 0.78)"
          strokeWidth="2.2"
        />
        <circle
          cx="500"
          cy="250"
          r="72"
          fill="none"
          stroke="rgba(255, 255, 255, 0.78)"
          strokeWidth="2.2"
        />
        <circle cx="500" cy="250" r="4" fill="rgba(255, 255, 255, 0.9)" />

        {/* Corner Arcs */}
        <path d="M 30 34 A 14 14 0 0 0 44 20" fill="none" stroke="rgba(226, 232, 240, 0.34)" strokeWidth="1.8" />
        <path d="M 956 20 A 14 14 0 0 0 970 34" fill="none" stroke="rgba(226, 232, 240, 0.34)" strokeWidth="1.8" />
        <path d="M 44 480 A 14 14 0 0 0 30 466" fill="none" stroke="rgba(226, 232, 240, 0.34)" strokeWidth="1.8" />
        <path d="M 970 466 A 14 14 0 0 0 956 480" fill="none" stroke="rgba(226, 232, 240, 0.34)" strokeWidth="1.8" />

        {/* Left 18-Yard Penalty Area, 6-Yard Box, Penalty Spot & D-Arc */}
        <rect
          x="30"
          y="110"
          width="150"
          height="280"
          fill={activeGoalNetShake === 'left' ? 'rgba(251, 191, 36, 0.12)' : 'none'}
          stroke={activeGoalNetShake === 'left' ? '#f59e0b' : 'rgba(226, 232, 240, 0.34)'}
          strokeWidth={activeGoalNetShake === 'left' ? '3' : '2'}
        />
        <rect
          x="30"
          y="182"
          width="54"
          height="136"
          fill="none"
          stroke="rgba(226, 232, 240, 0.34)"
          strokeWidth="1.8"
        />
        <circle cx="130" cy="250" r="3" fill="rgba(226, 232, 240, 0.6)" />
        <path
          d="M 180 198 A 66 66 0 0 1 180 302"
          fill="none"
          stroke="rgba(226, 232, 240, 0.34)"
          strokeWidth="1.8"
        />

        {/* Right 18-Yard Penalty Area, 6-Yard Box, Penalty Spot & D-Arc */}
        <rect
          x="820"
          y="110"
          width="150"
          height="280"
          fill={activeGoalNetShake === 'right' ? 'rgba(251, 191, 36, 0.12)' : 'none'}
          stroke={activeGoalNetShake === 'right' ? '#f59e0b' : 'rgba(226, 232, 240, 0.34)'}
          strokeWidth={activeGoalNetShake === 'right' ? '3' : '2'}
        />
        <rect
          x="916"
          y="182"
          width="54"
          height="136"
          fill="none"
          stroke="rgba(226, 232, 240, 0.34)"
          strokeWidth="1.8"
        />
        <circle cx="870" cy="250" r="3" fill="rgba(226, 232, 240, 0.6)" />
        <path
          d="M 820 198 A 66 66 0 0 0 820 302"
          fill="none"
          stroke="rgba(226, 232, 240, 0.34)"
          strokeWidth="1.8"
        />

        {/* Left & Right Goal Nets (y: 42%..58% => 210..290) */}
        <rect
          x="10"
          y="210"
          width="20"
          height="80"
          rx="2"
          fill={activeGoalNetShake === 'left' ? 'rgba(251, 191, 36, 0.35)' : 'rgba(255, 255, 255, 0.08)'}
          stroke={activeGoalNetShake === 'left' ? '#fbbf24' : 'rgba(255, 255, 255, 0.65)'}
          strokeWidth={activeGoalNetShake === 'left' ? '3' : '2'}
        />
        <rect
          x="970"
          y="210"
          width="20"
          height="80"
          rx="2"
          fill={activeGoalNetShake === 'right' ? 'rgba(251, 191, 36, 0.35)' : 'rgba(255, 255, 255, 0.08)'}
          stroke={activeGoalNetShake === 'right' ? '#fbbf24' : 'rgba(255, 255, 255, 0.65)'}
          strokeWidth={activeGoalNetShake === 'right' ? '3' : '2'}
        />

        {/* Live Broadcast Tactical Formation Lines (DEF / MID / ATT + Offside Block Reference) */}
        {showFormationLines &&
          state.phase === 'OPEN_PLAY' &&
          (() => {
            const homeStroke = getTacticalLineStroke(
              homeKitColors.fill,
              homeKitColors.border,
              '#38bdf8'
            );
            const awayStroke = getTacticalLineStroke(
              awayKitColors.fill,
              awayKitColors.border,
              '#f8fafc'
            );
            const livePossSide: TeamSide =
              ball.carrierId && state.agents.get(ball.carrierId)
                ? state.agents.get(ball.carrierId)!.team
                : ball.lastTouchTeam;

            const buildTeamBandPoints = (team: TeamSide) => {
              const def: LivePitchAgent[] = [];
              const mid: LivePitchAgent[] = [];
              const att: LivePitchAgent[] = [];
              state.agents.forEach((ag) => {
                if (ag.team !== team || ag.isGk) return;
                if (ag.band === 'DEF') def.push(ag);
                else if (ag.band === 'MID') mid.push(ag);
                else if (ag.band === 'ATT') att.push(ag);
              });
              def.sort((a, b) => a.y - b.y);
              mid.sort((a, b) => a.y - b.y);
              att.sort((a, b) => a.y - b.y);
              return { def, mid, att };
            };

            const homeBands = buildTeamBandPoints('home');
            const awayBands = buildTeamBandPoints('away');
            const defTeamSide: TeamSide = livePossSide === 'home' ? 'away' : 'home';
            const defTeamLineX =
              defTeamSide === 'home' ? state.homeLines.defLineX : state.awayLines.defLineX;
            const defTeamStroke = defTeamSide === 'home' ? homeStroke : awayStroke;

            const renderTeamLines = (
              teamKey: TeamSide,
              bands: { def: LivePitchAgent[]; mid: LivePitchAgent[]; att: LivePitchAgent[] },
              stroke: string
            ) => {
              const isDefending = teamKey !== livePossSide;
              const baseOpacity = isDefending ? 0.44 : 0.28;
              const toPts = (list: LivePitchAgent[]) =>
                list.map((a) => `${(a.x * 10).toFixed(1)},${(a.y * 5).toFixed(1)}`).join(' ');
              return (
                <g key={`formation_lines_${teamKey}`}>
                  {bands.def.length >= 2 && (
                    <polyline
                      points={toPts(bands.def)}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={isDefending ? '2.1' : '1.6'}
                      strokeOpacity={baseOpacity + 0.08}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                  )}
                  {bands.mid.length >= 2 && (
                    <polyline
                      points={toPts(bands.mid)}
                      fill="none"
                      stroke={stroke}
                      strokeWidth="1.5"
                      strokeOpacity={baseOpacity}
                      strokeDasharray={isDefending ? undefined : '5 4'}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                  )}
                  {bands.att.length >= 2 && (
                    <polyline
                      points={toPts(bands.att)}
                      fill="none"
                      stroke={stroke}
                      strokeWidth="1.35"
                      strokeOpacity={baseOpacity - 0.04}
                      strokeDasharray="4 5"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                  )}
                </g>
              );
            };

            return (
              <>
                {/* Subtle Defending Team Backline / Offside-Trap Depth Reference */}
                <line
                  x1={defTeamLineX * 10}
                  y1="26"
                  x2={defTeamLineX * 10}
                  y2="474"
                  stroke={defTeamStroke}
                  strokeWidth="1.2"
                  strokeOpacity="0.22"
                  strokeDasharray="5 7"
                />
                {renderTeamLines('home', homeBands, homeStroke)}
                {renderTeamLines('away', awayBands, awayStroke)}
              </>
            );
          })()}

        {/* Recent Pass-Chain Build-Up Ribbon (Last 3-4 Connected Passes) */}
        {showFormationLines &&
          state.phase === 'OPEN_PLAY' &&
          !activeShot &&
          state.recentPasses.length > 0 &&
          state.recentPasses.map((seg, idx, arr) => {
            const recencyFactor = (idx + 1) / arr.length;
            const ageFade = Math.max(0, 1 - seg.ageSec / 5.8);
            const opacity = Math.min(0.56, (0.16 + recencyFactor * 0.36) * ageFade);
            if (opacity <= 0.04) return null;

            const x1 = seg.fromX * 10;
            const y1 = seg.fromY * 5;
            const x2 = seg.toX * 10;
            const y2 = seg.toY * 5;
            const isSpecial =
              seg.kind === 'THROUGH' ||
              seg.kind === 'ONE_TWO' ||
              seg.kind === 'CUTBACK';
            const isAerial = seg.isLofted || seg.kind === 'SWITCH' || seg.kind === 'CROSS';
            const strokeColor =
              seg.kind === 'THROUGH' || seg.kind === 'CUTBACK'
                ? '#fbbf24'
                : isAerial
                ? '#67e8f9'
                : isSpecial
                ? '#38bdf8'
                : '#e2e8f0';

            if (isAerial) {
              const midX = (x1 + x2) / 2;
              const distPx = Math.hypot(x2 - x1, y2 - y1);
              const arcLift = Math.min(52, Math.max(18, distPx * 0.16));
              const midY = (y1 + y2) / 2 - arcLift;
              return (
                <g key={`pass_seg_${seg.id}`}>
                  <path
                    d={`M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={idx === arr.length - 1 ? '2.2' : '1.5'}
                    strokeOpacity={opacity}
                    strokeDasharray="6 4"
                    strokeLinecap="round"
                  />
                  <circle cx={x1} cy={y1} r="2.6" fill={strokeColor} fillOpacity={opacity} />
                </g>
              );
            }

            return (
              <g key={`pass_seg_${seg.id}`}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={strokeColor}
                  strokeWidth={idx === arr.length - 1 ? '2.1' : '1.4'}
                  strokeOpacity={opacity}
                  strokeLinecap="round"
                />
                <circle cx={x1} cy={y1} r="2.4" fill={strokeColor} fillOpacity={opacity} />
              </g>
            );
          })}

        {/* Active Pass Target Guide Line when a pass/cross is in flight */}
        {ball.passTargetPos && !activeShot && (
          <>
            {ball.z > 0.12 ? (
              <path
                d={`M ${(ball.x * 10).toFixed(1)} ${(ball.y * 5).toFixed(1)} Q ${(((ball.x + ball.passTargetPos.x) * 5)).toFixed(1)} ${(((ball.y + ball.passTargetPos.y) * 2.5) - 24).toFixed(1)} ${(ball.passTargetPos.x * 10).toFixed(1)} ${(ball.passTargetPos.y * 5).toFixed(1)}`}
                fill="none"
                stroke="rgba(103, 232, 249, 0.50)"
                strokeWidth="2.1"
                strokeDasharray="6 4"
                strokeLinecap="round"
              />
            ) : (
              <line
                x1={ball.x * 10}
                y1={ball.y * 5}
                x2={ball.passTargetPos.x * 10}
                y2={ball.passTargetPos.y * 5}
                stroke={
                  ball.passKind === 'THROUGH' || ball.passKind === 'CUTBACK'
                    ? 'rgba(251, 191, 36, 0.45)'
                    : 'rgba(56, 189, 248, 0.34)'
                }
                strokeWidth="1.7"
                strokeDasharray="3 4"
                strokeLinecap="round"
              />
            )}
            <circle
              cx={ball.passTargetPos.x * 10}
              cy={ball.passTargetPos.y * 5}
              r="9"
              fill="none"
              stroke={
                ball.passKind === 'THROUGH' || ball.passKind === 'CUTBACK'
                  ? 'rgba(251, 191, 36, 0.45)'
                  : 'rgba(56, 189, 248, 0.38)'
              }
              strokeWidth="1.4"
            />
          </>
        )}

        {/* Broadcast VAR / Offside Line Overlay */}
        {state.activeOffside && (
          <>
            <rect
              x={Math.min(state.activeOffside.defenderLineX, state.activeOffside.offenderX) * 10}
              y="20"
              width={Math.max(
                4,
                Math.abs(state.activeOffside.offenderX - state.activeOffside.defenderLineX) * 10
              )}
              height="460"
              fill="rgba(244, 63, 94, 0.16)"
            />
            <line
              x1={state.activeOffside.defenderLineX * 10}
              y1="20"
              x2={state.activeOffside.defenderLineX * 10}
              y2="480"
              stroke="#38bdf8"
              strokeWidth="2.4"
            />
            <line
              x1={state.activeOffside.offenderX * 10}
              y1="20"
              x2={state.activeOffside.offenderX * 10}
              y2="480"
              stroke="#fb7185"
              strokeWidth="2.4"
              strokeDasharray="7 5"
            />
            <circle
              cx={state.activeOffside.offenderX * 10}
              cy={state.activeOffside.offenderY * 5}
              r="18"
              fill="rgba(244, 63, 94, 0.22)"
              stroke="#fb7185"
              strokeWidth="2"
            />
          </>
        )}

        {/* Referee Foul Spot Ring & Vanishing Spray Wall Line */}
        {state.phase === 'FREEKICK_SEQUENCE' && state.activeSetPiece && (
          <>
            <circle
              cx={state.activeSetPiece.spotX * 10}
              cy={state.activeSetPiece.spotY * 5}
              r="14"
              fill="rgba(251, 191, 36, 0.12)"
              stroke="rgba(251, 191, 36, 0.85)"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            {state.activeSetPiece.wallPoints && state.activeSetPiece.wallPoints.length >= 2 && (
              <line
                x1={state.activeSetPiece.wallPoints[0].x * 10}
                y1={state.activeSetPiece.wallPoints[0].y * 5}
                x2={state.activeSetPiece.wallPoints[state.activeSetPiece.wallPoints.length - 1].x * 10}
                y2={state.activeSetPiece.wallPoints[state.activeSetPiece.wallPoints.length - 1].y * 5}
                stroke="rgba(255, 255, 255, 0.92)"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray="1 0"
              />
            )}
          </>
        )}

        {/* Active Corner Flag Highlight Ring */}
        {state.phase === 'CORNER_SEQUENCE' && state.activeSetPiece && (
          <circle
            cx={state.activeSetPiece.spotX * 10}
            cy={state.activeSetPiece.spotY * 5}
            r="22"
            fill="rgba(251, 191, 36, 0.14)"
            stroke="#fbbf24"
            strokeWidth="2.2"
            strokeDasharray="5 4"
          />
        )}

        {/* Active Throw-In Touchline Highlight */}
        {state.phase === 'THROWIN_SEQUENCE' && state.activeSetPiece && (
          <>
            <line
              x1={Math.max(30, state.activeSetPiece.spotX * 10 - 24)}
              y1={state.activeSetPiece.spotY < 50 ? 20 : 480}
              x2={Math.min(970, state.activeSetPiece.spotX * 10 + 24)}
              y2={state.activeSetPiece.spotY < 50 ? 20 : 480}
              stroke="#34d399"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle
              cx={state.activeSetPiece.spotX * 10}
              cy={state.activeSetPiece.spotY * 5}
              r="14"
              fill="rgba(52, 211, 153, 0.16)"
              stroke="#34d399"
              strokeWidth="2"
            />
          </>
        )}

        {/* Interactive Set-Piece Aim Trajectory Previews */}
        {state.activeSetPiece?.waitingForUser &&
          state.activeSetPiece.aimTargets &&
          state.activeSetPiece.aimTargets.map((target) => {
            const sx = state.activeSetPiece!.spotX * 10;
            const sy = state.activeSetPiece!.spotY * 5;
            const tx = target.x * 10;
            const ty = target.y * 5;
            const isHovered = hoveredSetPieceOption === target.id;
            const midX = (sx + tx) / 2;
            const midY = (sy + ty) / 2 + (sy < 250 ? -24 : 24);
            return (
              <g key={`aim_path_${target.id}`}>
                <path
                  d={`M ${sx} ${sy} Q ${midX} ${midY} ${tx} ${ty}`}
                  fill="none"
                  stroke={isHovered ? '#fbbf24' : 'rgba(56, 189, 248, 0.55)'}
                  strokeWidth={isHovered ? '3.5' : '2'}
                  strokeDasharray={isHovered ? '8 4' : '5 5'}
                  strokeLinecap="round"
                />
                <circle
                  cx={tx}
                  cy={ty}
                  r={isHovered ? '17' : '12'}
                  fill={isHovered ? 'rgba(251, 191, 36, 0.25)' : 'rgba(56, 189, 248, 0.14)'}
                  stroke={isHovered ? '#fbbf24' : 'rgba(125, 211, 252, 0.7)'}
                  strokeWidth={isHovered ? '2.5' : '1.6'}
                />
              </g>
            );
          })}

        {/* Shot Strike Laser Trail */}
        {(activeShot || state.phase === 'SHOT_SEQUENCE') &&
          ball.trail.length >= 2 &&
          ball.trail.slice(-2).map((pt, idx, arr) => {
            if (idx === arr.length - 1) return null;
            const nxt = arr[idx + 1];
            return (
              <line
                key={`shot_${idx}`}
                x1={pt.x * 10}
                y1={pt.y * 5}
                x2={nxt.x * 10}
                y2={nxt.y * 5}
                stroke={activeShot?.type === 'DEFESAÇA' ? '#22d3ee' : '#fbbf24'}
                strokeWidth="3.5"
                strokeOpacity="0.85"
                strokeLinecap="round"
              />
            );
          })}
      </svg>

      {/* Defending Goal Indicators */}
      <div className="absolute top-2 left-4 text-[10px] font-bold text-slate-200/90 uppercase tracking-wider pointer-events-none flex items-center gap-1.5 bg-black/65 px-2 py-0.5 rounded border border-white/15 shadow">
        <span>🛡️</span>
        <span>Gol {homeDefendsLeft ? homeClub.shortName : awayClub.shortName}</span>
      </div>

      {/* Center Match Half & Side Switch Status Indicator */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2 text-[9px] font-black uppercase tracking-wider pointer-events-none bg-slate-950/90 px-3 py-0.5 rounded border border-white/15 flex items-center gap-1.5 shadow-md">
        {isHalftime ? (
          <span className="text-amber-400">⏸️ INTERVALO (45&apos;)</span>
        ) : isSecondHalf ? (
          <>
            <span className="text-amber-400">🔄 2º TEMPO</span>
            <span className="text-slate-300">· Lados Invertidos</span>
          </>
        ) : (
          <span className="text-emerald-300">⚽ 1º TEMPO</span>
        )}
      </div>

      <div className="absolute top-2 right-4 text-[10px] font-bold text-slate-200/90 uppercase tracking-wider pointer-events-none flex items-center gap-1.5 bg-black/65 px-2 py-0.5 rounded border border-white/15 shadow">
        <span>Gol {homeDefendsLeft ? awayClub.shortName : homeClub.shortName}</span>
        <span>🛡️</span>
      </div>

      {/* Render Home & Away Players with Free 60fps Movement */}
      {renderTeamPlayers(homeStarters, homeClub, 'home')}
      {renderTeamPlayers(awayStarters, awayClub, 'away')}

      {/* Ground Shadow for Lofted / Airborne Ball */}
      {ball.z > 0.04 && (
        <div
          style={{
            left: `${ball.x.toFixed(2)}%`,
            top: `${ball.y.toFixed(2)}%`,
            transform: `translate3d(-50%, calc(-50% + ${ballShadowOffset.toFixed(1)}px), 0)`,
          }}
          className="absolute z-28 w-3.5 h-2 rounded-full bg-black/45 pointer-events-none"
        />
      )}

      {/* The Live Football */}
      <div
        style={{
          left: `${ball.x.toFixed(2)}%`,
          top: `${ball.y.toFixed(2)}%`,
          transform: `translate3d(-50%, calc(-50% - ${(ball.z * 11).toFixed(1)}px), 0) scale(${ballScale.toFixed(2)})`,
        }}
        className={`absolute z-30 rounded-full flex items-center justify-center pointer-events-none ${
          activeShot?.type === 'GOL'
            ? 'w-4.5 h-4.5 bg-amber-300 shadow-[0_0_22px_rgba(251,191,36,1)] border-2 border-white'
            : activeShot?.type === 'DEFESAÇA'
            ? 'w-4 h-4 bg-cyan-200 shadow-[0_0_16px_rgba(34,211,238,1)] border-2 border-white'
            : activeShot?.type === 'CHUTE_TRAVE'
            ? 'w-4 h-4 bg-orange-400 shadow-[0_0_16px_rgba(249,115,22,1)] border-2 border-white'
            : 'w-3.5 h-3.5 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.85)] border-[1.5px] border-slate-900'
        }`}
      >
        <div
          className={`rounded-full ${
            activeShot ? 'w-1.5 h-1.5 bg-amber-600' : 'w-1 h-1 bg-slate-900'
          }`}
        />
      </div>

      {/* Woodwork Hit Spark Flash */}
      {activeWoodworkFlash && (
        <div
          style={{
            left: `${activeWoodworkFlash.x}%`,
            top: `${Math.max(41, Math.min(59, activeWoodworkFlash.y))}%`,
          }}
          className="absolute z-40 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none"
        >
          <div className="w-8 h-8 rounded-full bg-amber-400/90 animate-ping" />
          <span className="absolute -top-6 px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-black text-[10px] shadow-lg whitespace-nowrap animate-bounce border border-white">
            ⚡ NA TRAVE!
          </span>
        </div>
      )}

      {/* Goal Celebration Burst Banner in Net */}
      {activeGoalNetShake && (
        <div
          style={{
            left: activeGoalNetShake === 'left' ? '9%' : '91%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
          }}
          className="absolute z-40 flex flex-col items-center pointer-events-none animate-pulse"
        >
          <span className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-black text-xs shadow-2xl border-2 border-white tracking-widest whitespace-nowrap">
            ⚽ GOOOOL!
          </span>
        </div>
      )}

      {/* Raised Offside Assistant Flag Marker */}
      {state.activeOffside && (
        <div
          style={{
            left: `${Math.min(88, Math.max(12, state.activeOffside.offenderX))}%`,
            top: `${Math.min(82, Math.max(18, state.activeOffside.offenderY))}%`,
            transform: 'translate(-50%, -135%)',
          }}
          className="absolute z-40 pointer-events-none"
        >
          <div className="px-2 py-0.5 rounded bg-rose-600 text-white font-black text-[10px] tracking-wide shadow-xl border border-white/80 whitespace-nowrap">
            🚩 IMPEDIMENTO
          </div>
        </div>
      )}

      {/* Direct Clickable On-Pitch Set-Piece Target Buttons */}
      {state.activeSetPiece?.waitingForUser &&
        state.activeSetPiece.aimTargets &&
        onSelectSetPieceDecision &&
        state.activeSetPiece.aimTargets.map((target) => {
          const isHovered = hoveredSetPieceOption === target.id;
          return (
            <button
              key={`click_target_${target.id}`}
              type="button"
              onClick={() => onSelectSetPieceDecision(target.id)}
              onMouseEnter={() => onHoverSetPieceDecision?.(target.id)}
              onMouseLeave={() => onHoverSetPieceDecision?.(null)}
              style={{
                left: `${Math.min(92, Math.max(8, target.x))}%`,
                top: `${Math.min(88, Math.max(12, target.y))}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className={`absolute z-40 px-2.5 py-1 rounded-lg text-[10px] font-black whitespace-nowrap transition-transform cursor-pointer border shadow-lg ${
                isHovered
                  ? 'bg-amber-400 text-slate-950 border-white scale-110'
                  : 'bg-slate-950/90 text-sky-200 border-sky-400/80 hover:bg-amber-400 hover:text-slate-950 hover:border-white'
              }`}
            >
              {target.label}
            </button>
          );
        })}

      {/* Broadcast Lower-Third Referee Callout Banner (Falta / Impedimento / Escanteio / Lateral) */}
      {activeRefereeCallout && !state.activeSetPiece?.waitingForUser && (
        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-40 pointer-events-none max-w-[92%]">
          <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-lg bg-slate-950/92 border border-slate-700/90 shadow-2xl">
            <span
              className="w-1.5 h-5 rounded-sm shrink-0"
              style={{
                backgroundColor:
                  activeRefereeCallout.kind === 'IMPEDIMENTO'
                    ? '#f43f5e'
                    : activeRefereeCallout.kind === 'FALTA_PERIGOSA'
                    ? '#f59e0b'
                    : activeRefereeCallout.kind === 'ESCANTEIO'
                    ? '#38bdf8'
                    : activeRefereeCallout.kind === 'LATERAL'
                    ? '#34d399'
                    : '#eab308',
              }}
            />
            <div className="flex items-center gap-2 min-w-0 text-xs">
              <span className="font-black text-white whitespace-nowrap tracking-wide">
                {activeRefereeCallout.title}
              </span>
              <span className="text-slate-500" aria-hidden="true">·</span>
              <span className="text-slate-300 font-medium truncate">
                {activeRefereeCallout.subtitle}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Minimal Broadcast Live Tactical Build-Up Phase Readout */}
      {showFormationLines &&
        isPlaying &&
        !isHalftime &&
        !isFinished &&
        state.phase === 'OPEN_PLAY' &&
        !activeRefereeCallout &&
        !state.activeSetPiece?.waitingForUser &&
        (() => {
          const possSide: TeamSide =
            ball.carrierId && state.agents.get(ball.carrierId)
              ? state.agents.get(ball.carrierId)!.team
              : ball.lastTouchTeam;
          const possClub = possSide === 'home' ? homeClub : awayClub;
          const possStroke =
            possSide === 'home'
              ? getTacticalLineStroke(homeKitColors.fill, homeKitColors.border, '#38bdf8')
              : getTacticalLineStroke(awayKitColors.fill, awayKitColors.border, '#f8fafc');
          return (
            <div className="absolute bottom-2 left-3.5 z-35 pointer-events-none flex items-center gap-2 bg-slate-950/80 px-2.5 py-1 rounded border border-white/10 text-[10px] tabular-nums shadow">
              <span
                className="w-1 h-3 rounded-sm shrink-0"
                style={{ backgroundColor: possStroke }}
              />
              <span className="font-black text-white tracking-wide">{possClub.shortName}</span>
              <span className="text-slate-500" aria-hidden="true">·</span>
              <span className="font-semibold text-sky-200">
                {getBuildUpPhaseLabel(state.buildUpPhase)}
              </span>
              {state.possessionPassCount >= 2 && (
                <>
                  <span className="text-slate-500" aria-hidden="true">·</span>
                  <span className="font-mono text-slate-300">
                    {state.possessionPassCount} passes
                  </span>
                </>
              )}
            </div>
          );
        })()}

      {/* Dynamic Weather Atmospheric Layer */}
      {weather?.type === 'CHUVA_FORTE' && (
        <div
          className="absolute inset-0 z-25 pointer-events-none opacity-45"
          style={{
            backgroundImage:
              'repeating-linear-gradient(112deg, rgba(186,230,253,0.38) 0px, rgba(186,230,253,0.38) 1px, transparent 1px, transparent 15px)',
          }}
        />
      )}
      {weather?.type === 'NEBLINA' && (
        <div
          className="absolute inset-0 z-25 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at 25% 35%, rgba(226,232,240,0.28), transparent 60%), radial-gradient(ellipse at 75% 65%, rgba(203,213,225,0.26), transparent 62%)',
          }}
        />
      )}
      {weather?.type === 'NOITE_PERFEITA' && (
        <div
          className="absolute inset-0 z-25 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 0% 0%, rgba(254,249,195,0.14), transparent 34%), radial-gradient(circle at 100% 0%, rgba(254,249,195,0.14), transparent 34%), radial-gradient(circle at 0% 100%, rgba(254,249,195,0.1), transparent 32%), radial-gradient(circle at 100% 100%, rgba(254,249,195,0.1), transparent 32%)',
          }}
        />
      )}
      {weather?.type === 'SOL_FORTE' && (
        <div
          className="absolute inset-0 z-25 pointer-events-none"
          style={{
            background:
              'linear-gradient(135deg, rgba(253,224,71,0.14) 0%, transparent 45%, rgba(15,23,42,0.12) 100%)',
          }}
        />
      )}

      {/* Confetti & Fireworks Goal Celebration Overlay (User Team Goals) */}
      <GoalCelebrationOverlay
        celebration={activeGoalCelebration}
        onComplete={(eventId) =>
          setActiveGoalCelebration((prev) => (prev?.eventId === eventId ? null : prev))
        }
      />

      {/* Broadcast Interactive VAR Monitor Overlay */}
      {activeVarReview && (
        <div className="absolute inset-0 z-50 bg-slate-950/55 backdrop-blur-[1.5px] flex items-center justify-center p-3">
          <div className="w-full max-w-md rounded-2xl bg-slate-950/95 border-2 border-amber-400/80 shadow-2xl overflow-hidden">
            <div className="px-4 py-2 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-black text-xs tracking-wider uppercase">
                <span>📺 VAR · ÁRBITRO DE VÍDEO</span>
                <span className="font-mono">{activeVarReview.minute}&apos;</span>
              </div>
              {onSkipVarReview && (
                <button
                  type="button"
                  onClick={onSkipVarReview}
                  className="px-2 py-0.5 rounded bg-slate-950/20 hover:bg-slate-950/35 text-slate-950 font-black text-[10px] cursor-pointer transition-colors"
                >
                  Pular
                </button>
              )}
            </div>
            <div className="p-4 text-center space-y-2">
              <div className="text-xs font-bold text-slate-300">
                {activeVarReview.headline} ({activeVarReview.teamShortName})
              </div>
              {activeVarReview.stage === 'CHECKING' ? (
                <div className="space-y-2 py-1">
                  <div className="text-sm font-black text-amber-300 tracking-wide">
                    Analisando imagens e linhas de campo...
                  </div>
                  <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full w-2/3 bg-amber-400 animate-pulse rounded-full" />
                  </div>
                </div>
              ) : (
                <div
                  className={`py-2 px-3 rounded-xl border font-black text-sm tracking-wide ${
                    activeVarReview.overturned
                      ? 'bg-rose-950/75 border-rose-400 text-rose-200'
                      : 'bg-emerald-950/75 border-emerald-400 text-emerald-200'
                  }`}
                >
                  {activeVarReview.verdictText}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tunnel Entrance / Exit Broadcast Pill */}
      {tunnelAnim !== 'NONE' && !showTrophyCeremony && (
        <div className="absolute top-10 left-1/2 -translate-x-1/2 z-40 pointer-events-none px-3 py-1 rounded-lg bg-slate-950/90 border border-white/20 text-[11px] font-black uppercase tracking-wider text-white shadow-xl whitespace-nowrap">
          {tunnelAnim === 'ENTER'
            ? isSecondHalf
              ? 'Equipes retornando ao gramado'
              : 'Equipes entrando em campo'
            : isHalftime
            ? 'Intervalo · Descida para os vestiários'
            : 'Fim de jogo · Saída para os vestiários'}
        </div>
      )}

      {/* Champion Trophy-Lift Ceremony & Confetti Overlay */}
      {showTrophyCeremony && (
        <div className="absolute inset-0 z-40 pointer-events-none overflow-hidden">
          <style>{`
            @keyframes pitchConfettiFall {
              0% { transform: translate3d(0, -14px, 0) rotate(0deg); opacity: 1; }
              100% { transform: translate3d(18px, 340px, 0) rotate(420deg); opacity: 0.15; }
            }
            @media (prefers-reduced-motion: reduce) {
              .pitch-confetti-piece { animation: none !important; }
            }
          `}</style>
          {trophyConfetti.map((c) => (
            <span
              key={c.id}
              className="pitch-confetti-piece absolute top-0 rounded-[1px]"
              style={{
                left: `${c.left}%`,
                width: `${c.size}px`,
                height: `${Math.round(c.size * 0.6)}px`,
                backgroundColor: c.color,
                transform: `rotate(${c.rotate}deg)`,
                animation: `pitchConfettiFall ${c.duration}s linear ${c.delay}s infinite`,
              }}
            />
          ))}
          {/* Golden Trophy Pedestal at Center Circle */}
          <div className="absolute left-1/2 top-[43%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
            <div className="text-4xl sm:text-5xl drop-shadow-[0_0_20px_rgba(250,204,21,0.9)] animate-bounce">
              🏆
            </div>
            <div className="mt-1 px-4 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 font-black text-xs sm:text-sm tracking-[0.16em] uppercase border-2 border-white shadow-2xl whitespace-nowrap">
              {championClubName || (championTeamId === homeClub.id ? homeClub.name : awayClub.name)} · CAMPEÃO!
            </div>
          </div>
        </div>
      )}

      {/* Live Attacking Third Danger Glow */}
      {liveDangerSide && !showTrophyCeremony && (
        <div
          className={`absolute inset-y-0 w-1/5 pointer-events-none transition-opacity duration-300 ${
            liveDangerSide === 'right'
              ? 'right-0 bg-gradient-to-l from-amber-500/15 to-transparent'
              : 'left-0 bg-gradient-to-r from-amber-500/15 to-transparent'
          }`}
        />
      )}
      </div>
      </div>
    </div>
  );
});
