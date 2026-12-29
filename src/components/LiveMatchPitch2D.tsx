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
import { resolvePlayerSpecificPosition } from '../utils/tacticalPositioningEngine';
import { ClubCrest } from './ClubCrest';
import {
  ActiveSetPieceSetup,
  FIXED_SIM_TICK_SEC,
  LiveEngineState,
  MAX_FRAME_DT,
  PitchRestartEvent,
  SetPieceDecisionId,
  SetPieceExecutionPayload,
  TacticalBuildUpPhase,
  TeamSide,
  createInitialLiveEngineState,
  dismissGoalCelebrationPhase,
  executeStagedSetPiece,
  resetToKickoff,
  snapshotPrevPositions,
  stageInteractiveSetPiece,
  stepLiveMatchEngine,
} from '../utils/liveMatchMovementEngine';
import { getMatchPitchSponsorBoards } from '../utils/sponsorEngine';
import {
  CachedPlayerVisual,
  PitchStaticCache,
  buildPitchOffscreenCanvas,
  buildPlayerVisualCache,
  hitTestUserStarter,
  renderLivePitchFrame,
} from '../utils/livePitchCanvasRenderer';
import {
  ActiveGoalCelebration,
  GoalCelebrationOverlay,
} from './GoalCelebrationOverlay';

export interface ActiveRefereeCallout {
  id: string;
  kind: 'FALTA' | 'FALTA_PERIGOSA' | 'IMPEDIMENTO' | 'ESCANTEIO' | 'LATERAL' | 'TIRO_DE_META';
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
  homeBench?: Player[];
  awayBench?: Player[];
  homeFormation?: string;
  awayFormation?: string;
  showPreMatchLineups?: boolean;
  onDismissPreMatchLineups?: () => void;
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
  return Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b) < 85;
}

function getReadableTextForBg(hex: string, fallback: string): string {
  const rgb = parseHexRgb(hex);
  if (!rgb) return fallback || '#ffffff';
  const lum = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return lum > 0.62 ? '#090d16' : '#ffffff';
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
  homeBench = [],
  awayBench = [],
  homeFormation,
  awayFormation,
  showPreMatchLineups = false,
  onDismissPreMatchLineups,
  championTeamId = null,
  championClubName,
  onSelectStarterOnPitch,
  onSelectSetPieceDecision,
  onHoverSetPieceDecision,
  onPitchRestart,
  onLiveTelemetrySample,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const staticCacheRef = useRef<PitchStaticCache | null>(null);
  const canvasSizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 820,
    height: 400,
    dpr: 1,
  });
  const engineRef = useRef<LiveEngineState | null>(null);
  const lastStagedIdRef = useRef<string | null>(null);
  const lastExecutedIdRef = useRef<string | null>(null);
  const accumulatorRef = useRef<number>(0);

  // Subtle camera follow shifted via DOM transform directly (zero React re-renders!)
  const cameraWrapperRef = useRef<HTMLDivElement | null>(null);

  // Lightweight React HUD telemetry synced every ~450ms (or immediately on dramatic phase changes!)
  const [hudSnapshot, setHudSnapshot] = useState<{
    possSide: TeamSide;
    phaseLabel: string;
    passCount: number;
    offsidePos: { x: number; y: number } | null;
    waitingSetPiece: ActiveSetPieceSetup | null;
    phase: string;
    confrontCard: 'NONE' | 'YELLOW' | 'RED';
  }>({
    possSide: 'home',
    phaseLabel: 'Construção',
    passCount: 0,
    offsidePos: null,
    waitingSetPiece: null,
    phase: 'OPEN_PLAY',
    confrontCard: 'NONE',
  });
  const lastHudPhaseRef = useRef<string>('OPEN_PLAY');

  // Tunnel entrance / exit animation state
  const [tunnelAnim, setTunnelAnim] = useState<'NONE' | 'ENTER' | 'EXIT'>(() =>
    !isHalftime && !isFinished && (showPreMatchLineups || minute <= 1) ? 'ENTER' : 'NONE'
  );
  const tunnelStartRef = useRef<number>(performance.now());
  const prevHalftimeRef = useRef<boolean>(isHalftime);
  const prevSecondHalfRef = useRef<boolean>(isSecondHalf);
  const prevFinishedRef = useRef<boolean>(isFinished);
  const prevShowLineupsRef = useRef<boolean>(showPreMatchLineups);

  // Hold players neatly inside the tunnel while the pre-match ESCALAÇÃO card is open,
  // then launch the staggered march onto the field as soon as it closes!
  useEffect(() => {
    if (prevShowLineupsRef.current && !showPreMatchLineups && !isHalftime && !isFinished) {
      tunnelStartRef.current = performance.now();
      setTunnelAnim('ENTER');
    }
    prevShowLineupsRef.current = showPreMatchLineups;
  }, [showPreMatchLineups, isHalftime, isFinished]);

  useEffect(() => {
    if (tunnelAnim === 'NONE' || showPreMatchLineups) return;
    tunnelStartRef.current = performance.now();
    const timer = window.setTimeout(() => setTunnelAnim('NONE'), 2550);
    return () => window.clearTimeout(timer);
  }, [tunnelAnim, showPreMatchLineups]);

  useEffect(() => {
    if (!prevHalftimeRef.current && isHalftime) setTunnelAnim('EXIT');
    prevHalftimeRef.current = isHalftime;
  }, [isHalftime]);

  useEffect(() => {
    if (!prevSecondHalfRef.current && isSecondHalf && !isFinished) setTunnelAnim('ENTER');
    prevSecondHalfRef.current = isSecondHalf;
  }, [isSecondHalf, isFinished]);

  useEffect(() => {
    if (!prevFinishedRef.current && isFinished) {
      setTunnelAnim(championTeamId ? 'NONE' : 'EXIT');
    }
    prevFinishedRef.current = isFinished;
  }, [isFinished, championTeamId]);

  // Auto-advance the pre-match ESCALAÇÃO broadcast card after 4.5s (matches TV / classic manager flow)
  useEffect(() => {
    if (!showPreMatchLineups || !onDismissPreMatchLineups || isHalftime || isFinished) return;
    const autoTimer = window.setTimeout(() => {
      onDismissPreMatchLineups();
    }, 4500);
    return () => window.clearTimeout(autoTimer);
  }, [showPreMatchLineups, onDismissPreMatchLineups, isHalftime, isFinished]);

  const showTrophyCeremony = Boolean(isFinished && championTeamId);

  // Precomputed confetti pieces for trophy lift
  const trophyConfetti = useMemo(
    () =>
      Array.from({ length: 34 }, (_, idx) => ({
        id: idx,
        left: 6 + ((idx * 29) % 88),
        delay: (idx % 10) * 0.22,
        duration: 2.6 + (idx % 5) * 0.45,
        color: ['#facc15', '#38bdf8', '#f43f5e', '#34d399', '#ffffff', '#fb923c'][idx % 6],
        size: 5 + (idx % 4),
        rotate: (idx * 37) % 360,
      })),
    []
  );

  // Confetti + fireworks celebration whenever user's team scores live
  const [activeGoalCelebration, setActiveGoalCelebration] =
    useState<ActiveGoalCelebration | null>(null);
  const seenGoalIdsRef = useRef<Set<string> | null>(null);

  useEffect(() => {
    const userClub = isUserHome ? homeClub : awayClub;
    const userGoalEvents = events.filter(
      (ev) => (ev.type === 'GOL' || ev.type === 'PENALTI_GOL') && ev.teamId === userClub.id
    );
    if (seenGoalIdsRef.current === null) {
      seenGoalIdsRef.current = new Set(userGoalEvents.map((ev) => ev.id));
      return;
    }
    const unseenGoals = userGoalEvents.filter((ev) => !seenGoalIdsRef.current!.has(ev.id));
    if (unseenGoals.length === 0) return;
    unseenGoals.forEach((ev) => seenGoalIdsRef.current!.add(ev.id));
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

  // Cached kit colors (computed only when club colors change)
  const homeKitColors = useMemo(
    () => ({
      fill: homeClub.colors.primary,
      border: homeClub.colors.secondary || '#ffffff',
      text: homeClub.colors.text || getReadableTextForBg(homeClub.colors.primary, '#ffffff'),
    }),
    [homeClub.colors]
  );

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

  // Cached player jersey visuals (numbers, short names, colors) — zero per-frame allocations
  const visualCache = useMemo<Map<string, CachedPlayerVisual>>(
    () => buildPlayerVisualCache(homeStarters, awayStarters, homeKitColors, awayKitColors),
    [homeStarters, awayStarters, homeKitColors, awayKitColors]
  );

  // Real LED advertising boards from active club sponsors + official catalog brands
  const sponsorBoards = useMemo(
    () => getMatchPitchSponsorBoards(homeClub, awayClub),
    [homeClub, awayClub]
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

  // Keep latest props in a mutable ref so the 60 FPS rAF loop never restarts
  const latestPropsRef = useRef({
    homeClub,
    awayClub,
    homeStarters,
    awayStarters,
    homeBaseSlots,
    awayBaseSlots,
    homeKitColors,
    awayKitColors,
    visualCache,
    sponsorBoards,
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
    yellowCardPlayerIds,
    goalScorerPlayerIds,
    homeCaptainId,
    awayCaptainId,
    homeCornerTakerId,
    awayCornerTakerId,
    homeFreekickTakerId,
    awayFreekickTakerId,
    stagedSetPiece,
    latestEvent: events.length > 0 ? events[events.length - 1] : null,
    activeShot,
    activeKeeperDive,
    activeGoalNetShake,
    hoveredSetPieceOption,
    showSectorOverlay,
    showFormationLines,
    sectorPercentages,
    showTrophyCeremony,
    championTeamId,
    weather,
    cameraMode,
    followBall,
    tunnelAnim,
    showPreMatchLineups,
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
    homeKitColors,
    awayKitColors,
    visualCache,
    sponsorBoards,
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
    yellowCardPlayerIds,
    goalScorerPlayerIds,
    homeCaptainId,
    awayCaptainId,
    homeCornerTakerId,
    awayCornerTakerId,
    homeFreekickTakerId,
    awayFreekickTakerId,
    stagedSetPiece,
    latestEvent: events.length > 0 ? events[events.length - 1] : null,
    activeShot,
    activeKeeperDive,
    activeGoalNetShake,
    hoveredSetPieceOption,
    showSectorOverlay,
    showFormationLines,
    sectorPercentages,
    showTrophyCeremony,
    championTeamId,
    weather,
    cameraMode,
    followBall,
    tunnelAnim,
    showPreMatchLineups,
    onPitchRestart,
    onLiveTelemetrySample,
  };

  // Helper to ensure offscreen pitch cache matches container dimensions + kit/weather
  const ensureStaticCache = (w: number, h: number, dpr: number) => {
    const p = latestPropsRef.current;
    const key = `${Math.round(w)}x${Math.round(h)}@${Math.min(2, Math.max(1, dpr))}_${p.homeKitColors.fill}_${p.awayKitColors.fill}_${p.weather?.type || 'std'}`;
    if (!staticCacheRef.current || staticCacheRef.current.key !== key) {
      staticCacheRef.current = buildPitchOffscreenCanvas(
        w,
        h,
        dpr,
        p.homeKitColors,
        p.awayKitColors,
        p.weather
      );
    }
    return staticCacheRef.current;
  };

  const drawFrameNow = (alpha: number, nowMs: number) => {
    const canvas = canvasRef.current;
    const state = engineRef.current;
    if (!canvas || !state) return;
    const { width, height, dpr } = canvasSizeRef.current;
    if (width <= 0 || height <= 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const p = latestPropsRef.current;
    const staticCache = ensureStaticCache(width, height, dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const tunnelProgress = p.showPreMatchLineups
      ? 0
      : p.tunnelAnim === 'NONE'
      ? 1
      : Math.min(1, Math.max(0, (nowMs - tunnelStartRef.current) / 2400));

    renderLivePitchFrame({
      ctx,
      staticCache,
      state,
      alpha,
      nowSec: nowMs / 1000,
      width,
      height,
      homeClub: p.homeClub,
      awayClub: p.awayClub,
      homeKit: p.homeKitColors,
      awayKit: p.awayKitColors,
      homeStarters: p.homeStarters,
      awayStarters: p.awayStarters,
      visualCache: p.visualCache,
      sponsorBoards: p.sponsorBoards,
      homeDefendsLeft: p.homeDefendsLeft,
      isHalftime: p.isHalftime,
      isFinished: p.isFinished,
      showSectorOverlay: p.showSectorOverlay,
      showFormationLines: p.showFormationLines,
      sectorPercentages: p.sectorPercentages,
      yellowCardPlayerIds: p.yellowCardPlayerIds,
      redCardPlayerIds: p.redCardPlayerIds,
      goalScorerPlayerIds: p.goalScorerPlayerIds,
      homeCaptainId: p.homeCaptainId,
      awayCaptainId: p.awayCaptainId,
      activeShot: p.activeShot,
      activeKeeperDive: p.activeKeeperDive,
      activeGoalNetShake: p.activeGoalNetShake,
      hoveredSetPieceOption: p.hoveredSetPieceOption,
      showTrophyCeremony: p.showTrophyCeremony,
      championTeamId: p.championTeamId,
      tunnelAnim: p.tunnelAnim,
      tunnelProgress,
    });

    // Update smooth follow-ball camera directly on DOM transform (no React re-render!)
    if (cameraWrapperRef.current) {
      const isTilted3D = p.cameraMode === '3d' || p.cameraMode === '3d_lite';
      const tiltDeg = p.cameraMode === '3d' ? 24 : p.cameraMode === '3d_lite' ? 14 : 0;
      const interpBallX = state.ball.prevX + (state.ball.x - state.ball.prevX) * alpha;
      const followShiftPct = p.followBall
        ? Math.max(-10, Math.min(10, (50 - interpBallX) * 0.24))
        : 0;
      const followScale = p.followBall ? 1.12 : 1;
      cameraWrapperRef.current.style.transform = isTilted3D
        ? `rotateX(${tiltDeg}deg) scale(${(p.cameraMode === '3d' ? 0.96 : 0.97) * followScale}) translateX(${followShiftPct.toFixed(2)}%)`
        : p.followBall
        ? `scale(${followScale}) translateX(${followShiftPct.toFixed(2)}%)`
        : '';
    }
  };

  // ResizeObserver: resize DPR canvas & rebuild offscreen pitch ONLY on resize
  useEffect(() => {
    const el = containerRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;

    const applySize = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width));
      const h = Math.max(160, Math.round(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvasSizeRef.current = { width: w, height: h, dpr };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      staticCacheRef.current = null; // rebuild offscreen pitch on next draw
      drawFrameNow(1, performance.now());
    };

    applySize();
    const ro = new ResizeObserver(applySize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Rebuild offscreen pitch if weather or kits change
  useEffect(() => {
    staticCacheRef.current = null;
    drawFrameNow(1, performance.now());
  }, [homeKitColors, awayKitColors, weather?.type]);

  // Stage interactive Corner / Free Kick / Throw-in formation immediately
  useEffect(() => {
    if (!engineRef.current || !stagedSetPiece) return;
    if (lastStagedIdRef.current === stagedSetPiece.id) return;
    lastStagedIdRef.current = stagedSetPiece.id;
    stageInteractiveSetPiece(engineRef.current, stagedSetPiece, homeDefendsLeft);
    snapshotPrevPositions(engineRef.current);
    setHudSnapshot((prev) => ({
      ...prev,
      waitingSetPiece: engineRef.current?.activeSetPiece || null,
    }));
    drawFrameNow(1, performance.now());
  }, [stagedSetPiece, homeDefendsLeft]);

  // Execute chosen set-piece play with immediate physics impulse
  useEffect(() => {
    if (!engineRef.current || !setPieceExecution) return;
    if (lastExecutedIdRef.current === setPieceExecution.id) return;
    lastExecutedIdRef.current = setPieceExecution.id;
    executeStagedSetPiece(engineRef.current, setPieceExecution, homeDefendsLeft);
    snapshotPrevPositions(engineRef.current);
    setHudSnapshot((prev) => ({ ...prev, waitingSetPiece: null }));
    drawFrameNow(1, performance.now());
  }, [setPieceExecution, homeDefendsLeft]);

  // Reset positions cleanly at Halftime
  useEffect(() => {
    if (isHalftime && engineRef.current) {
      resetToKickoff(engineRef.current, 'away', homeDefendsLeft);
      drawFrameNow(1, performance.now());
    }
  }, [isHalftime, homeDefendsLeft]);

  // Re-sync immediately when paused or substitutions change
  useEffect(() => {
    if (!engineRef.current) return;
    const p = latestPropsRef.current;
    if (!p.isPlaying || p.isHalftime || p.isPausedByStoppage || p.isFinished) {
      snapshotPrevPositions(engineRef.current);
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
        isWetPitch: p.weather?.type === 'CHUVA_FORTE',
      });
      drawFrameNow(1, performance.now());
    }
  }, [
    homeStarters,
    awayStarters,
    redCardPlayerIds,
    showSectorOverlay,
    showFormationLines,
    hoveredSetPieceOption,
    activeGoalNetShake,
    showTrophyCeremony,
    cameraMode,
    followBall,
  ]);

  // Main Fixed-Tick (25 Hz) Simulation + 60 FPS Interpolated Canvas Render Loop
  const isWaitingSetPiece = Boolean(stagedSetPiece?.waitingForUser);
  const isLoopActive =
    (isPlaying || isWaitingSetPiece || tunnelAnim !== 'NONE') &&
    !isHalftime &&
    !isFinished &&
    !isPausedByStoppage;

  useEffect(() => {
    if (!isLoopActive) {
      drawFrameNow(1, performance.now());
      return;
    }

    let rafId: number | null = null;
    let lastTime = performance.now();
    let sampleAccum = 0;
    let hudAccum = 0;
    let isDisposed = false;

    const loop = (now: number) => {
      if (isDisposed) return;
      if (typeof document !== 'undefined' && document.hidden) {
        rafId = null;
        return;
      }

      const rawDt = Math.min(MAX_FRAME_DT, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const p = latestPropsRef.current;
      const shouldStep =
        (p.isPlaying || Boolean(p.stagedSetPiece?.waitingForUser)) &&
        !p.isHalftime &&
        !p.isFinished &&
        !p.isPausedByStoppage;

      if (shouldStep && engineRef.current) {
        // Fixed 25 Hz accumulator (prevents frame-rate dependent physics & spiral of death)
        accumulatorRef.current = Math.min(
          FIXED_SIM_TICK_SEC * 3,
          accumulatorRef.current + rawDt
        );
        while (accumulatorRef.current >= FIXED_SIM_TICK_SEC) {
          snapshotPrevPositions(engineRef.current);
          stepLiveMatchEngine(engineRef.current, {
            dt: FIXED_SIM_TICK_SEC,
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
            isWetPitch: p.weather?.type === 'CHUVA_FORTE',
            onPitchRestart: p.onPitchRestart,
          });
          accumulatorRef.current -= FIXED_SIM_TICK_SEC;
        }

        const alpha = Math.min(1, Math.max(0, accumulatorRef.current / FIXED_SIM_TICK_SEC));
        drawFrameNow(alpha, now);

        sampleAccum += rawDt;
        if (sampleAccum >= 0.45 && p.onLiveTelemetrySample) {
          sampleAccum = 0;
          const b = engineRef.current.ball;
          const carrier = b.carrierId ? engineRef.current.agents.get(b.carrierId) : null;
          const poss: TeamSide = carrier ? carrier.team : b.lastTouchTeam;
          p.onLiveTelemetrySample(b.x, poss);
        }

        // Update minimal React HUD overlay twice per second — or instantly on scuffle/goal phase flip
        hudAccum += rawDt;
        const currPhase = engineRef.current.phase;
        if (hudAccum >= 0.45 || currPhase !== lastHudPhaseRef.current) {
          hudAccum = 0;
          lastHudPhaseRef.current = currPhase;
          const st = engineRef.current;
          const carrier = st.ball.carrierId ? st.agents.get(st.ball.carrierId) : null;
          const possSide: TeamSide = carrier ? carrier.team : st.ball.lastTouchTeam;
          setHudSnapshot({
            possSide,
            phaseLabel: getBuildUpPhaseLabel(st.buildUpPhase),
            passCount: st.possessionPassCount,
            offsidePos: st.activeOffside
              ? { x: st.activeOffside.offenderX, y: st.activeOffside.offenderY }
              : null,
            waitingSetPiece: st.activeSetPiece?.waitingForUser ? st.activeSetPiece : null,
            phase: st.phase,
            confrontCard: st.activeConfrontation?.card ?? 'NONE',
          });
        }
      } else {
        // Tunnel animation or static draw with live animated LED boards
        drawFrameNow(1, now);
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

  // Handle clicking a user player directly on the Canvas to open substitution
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (showTrophyCeremony || !engineRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    const userStarters = isUserHome ? homeStarters : awayStarters;
    const hit = hitTestUserStarter(
      clickX,
      clickY,
      rect.width,
      rect.height,
      userStarters,
      engineRef.current,
      redCardPlayerIds
    );
    if (hit) {
      onSelectStarterOnPitch(hit);
    }
  };

  const isTilted3D = cameraMode === '3d' || cameraMode === '3d_lite';
  const possClub = hudSnapshot.possSide === 'home' ? homeClub : awayClub;
  const possColor =
    hudSnapshot.possSide === 'home'
      ? homeKitColors.fill === '#000000'
        ? '#38bdf8'
        : homeKitColors.fill
      : awayKitColors.fill === '#000000'
      ? '#f8fafc'
      : awayKitColors.fill;

  return (
    <div
      ref={containerRef}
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
        ref={cameraWrapperRef}
        className="w-full h-full transition-transform duration-300 ease-out"
        style={{ transformOrigin: '50% 82%' }}
      >
        <div
          className={`relative w-full h-full overflow-hidden ${
            isTilted3D
              ? 'rounded-xl border-2 border-emerald-950/90 shadow-[0_24px_50px_rgba(0,0,0,0.7)]'
              : 'border-2 border-emerald-950 rounded-2xl'
          }`}
          style={{ contain: 'layout paint' }}
        >
          {/* Single High-FPS Canvas 2D Surface (Offscreen Pitch + LED Sponsors + Interpolated Actors) */}
          <canvas
            ref={canvasRef}
            onClick={handleCanvasClick}
            className="block w-full h-full cursor-pointer"
          />

          {/* Defending Goal Indicators */}
          <div className="absolute top-3 left-4 text-[10px] font-bold text-slate-200/90 uppercase tracking-wider pointer-events-none flex items-center gap-1.5 bg-black/65 px-2 py-0.5 rounded border border-white/15 shadow">
            <span>🛡️</span>
            <span>Gol {homeDefendsLeft ? homeClub.shortName : awayClub.shortName}</span>
          </div>

          {/* Center Match Half Indicator */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 text-[9px] font-black uppercase tracking-wider pointer-events-none bg-slate-950/90 px-3 py-0.5 rounded border border-white/15 flex items-center gap-1.5 shadow-md">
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

          <div className="absolute top-3 right-4 text-[10px] font-bold text-slate-200/90 uppercase tracking-wider pointer-events-none flex items-center gap-1.5 bg-black/65 px-2 py-0.5 rounded border border-white/15 shadow">
            <span>Gol {homeDefendsLeft ? awayClub.shortName : homeClub.shortName}</span>
            <span>🛡️</span>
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
          {hudSnapshot.offsidePos && (
            <div
              style={{
                left: `${Math.min(88, Math.max(12, hudSnapshot.offsidePos.x))}%`,
                top: `${Math.min(82, Math.max(18, hudSnapshot.offsidePos.y))}%`,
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
          {hudSnapshot.waitingSetPiece?.aimTargets &&
            onSelectSetPieceDecision &&
            hudSnapshot.waitingSetPiece.aimTargets.map((target) => {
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

          {/* Broadcast Lower-Third Referee Callout Banner */}
          {activeRefereeCallout && !hudSnapshot.waitingSetPiece && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-40 pointer-events-none max-w-[92%]">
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
                        : activeRefereeCallout.kind === 'TIRO_DE_META'
                        ? '#60a5fa'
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
            !activeRefereeCallout &&
            !hudSnapshot.waitingSetPiece && (
              <div className="absolute bottom-4 left-3.5 z-35 pointer-events-none flex items-center gap-2 bg-slate-950/80 px-2.5 py-1 rounded border border-white/10 text-[10px] tabular-nums shadow">
                <span
                  className="w-1 h-3 rounded-sm shrink-0"
                  style={{ backgroundColor: possColor }}
                />
                <span className="font-black text-white tracking-wide">{possClub.shortName}</span>
                <span className="text-slate-500" aria-hidden="true">·</span>
                <span className="font-semibold text-sky-200">{hudSnapshot.phaseLabel}</span>
                {hudSnapshot.passCount >= 2 && (
                  <>
                    <span className="text-slate-500" aria-hidden="true">·</span>
                    <span className="font-mono text-slate-300">
                      {hudSnapshot.passCount} passes
                    </span>
                  </>
                )}
              </div>
            )}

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

          {/* Confetti & Fireworks Goal Celebration Overlay */}
          <GoalCelebrationOverlay
            celebration={activeGoalCelebration}
            onComplete={(eventId) => {
              setActiveGoalCelebration((prev) => (prev?.eventId === eventId ? null : prev));
              if (engineRef.current) {
                dismissGoalCelebrationPhase(engineRef.current);
              }
            }}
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

          {/* Pre-Match Broadcast ESCALAÇÃO Overlay (classic 2-column starters + reservas over the pitch) */}
          {showPreMatchLineups && !isHalftime && !isFinished && (
            <div className="absolute inset-0 z-40 flex items-center justify-center p-2 sm:p-4 bg-slate-950/60 backdrop-blur-[2px]">
              <style>{`
                @keyframes preMatchProgressBar {
                  from { transform: scaleX(1); }
                  to { transform: scaleX(0); }
                }
                @media (prefers-reduced-motion: reduce) {
                  .prematch-progress-fill { animation: none !important; }
                }
              `}</style>
              <div className="relative w-full max-w-[540px] max-h-[92%] flex flex-col rounded-xl bg-[#0b1019]/96 border border-amber-400/50 shadow-[0_24px_60px_rgba(0,0,0,0.85)] overflow-hidden">
                {/* Header */}
                <div className="px-3.5 py-2 bg-gradient-to-r from-slate-900 via-[#151e2f] to-slate-900 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[11px] sm:text-xs font-black tracking-[0.22em] uppercase text-amber-300">
                      Escalação
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400 truncate hidden sm:inline">
                      · {homeClub.shortName || homeClub.name} x {awayClub.shortName || awayClub.name}
                    </span>
                  </div>
                  {onDismissPreMatchLineups && (
                    <button
                      type="button"
                      onClick={onDismissPreMatchLineups}
                      className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-[10px] sm:text-[11px] tracking-wide uppercase cursor-pointer transition-colors whitespace-nowrap shrink-0"
                    >
                      Entrar em Campo
                    </button>
                  )}
                </div>

                {/* Scrollable Body: Starters + Reserves */}
                <div className="overflow-y-auto px-3 py-2.5 space-y-2.5">
                  <div className="grid grid-cols-2 gap-3">
                    {/* Home Starters */}
                    <div className="min-w-0">
                      <div className="flex items-center justify-between gap-1.5 pb-1 mb-1 border-b border-white/15">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <ClubCrest club={homeClub} size="xs" />
                          <span className="text-[11px] font-black text-white truncate">
                            {homeClub.shortName || homeClub.name}
                          </span>
                        </div>
                        {homeFormation && (
                          <span className="text-[9px] font-mono font-bold text-amber-300/90 shrink-0">
                            {homeFormation}
                          </span>
                        )}
                      </div>
                      <ul className="space-y-0.5 text-[10px] sm:text-[10.5px] leading-tight">
                        {homeStarters.slice(0, 11).map((p, idx) => {
                          const pos = resolvePlayerSpecificPosition(p);
                          const isCap = homeCaptainId === p.id;
                          return (
                            <li
                              key={p.id}
                              className="flex items-center gap-1 py-[1.5px] text-slate-100"
                            >
                              <span className="w-4 text-right font-mono font-bold text-amber-300/90 shrink-0">
                                {p.squadNumber ?? idx + 1}
                              </span>
                              <span className="text-slate-500 shrink-0">-</span>
                              <span className="truncate font-semibold">
                                {getPlayerShortName(p)}
                              </span>
                              {isCap && (
                                <span className="px-1 rounded bg-amber-400 text-slate-950 font-black text-[8px] leading-tight shrink-0">
                                  C
                                </span>
                              )}
                              <span className="ml-auto font-mono text-[9px] text-slate-400 shrink-0">
                                {pos}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    {/* Away Starters */}
                    <div className="min-w-0">
                      <div className="flex items-center justify-between gap-1.5 pb-1 mb-1 border-b border-white/15">
                        {awayFormation && (
                          <span className="text-[9px] font-mono font-bold text-sky-300/90 shrink-0">
                            {awayFormation}
                          </span>
                        )}
                        <div className="flex items-center gap-1.5 min-w-0 ml-auto">
                          <span className="text-[11px] font-black text-white truncate">
                            {awayClub.shortName || awayClub.name}
                          </span>
                          <ClubCrest club={awayClub} size="xs" />
                        </div>
                      </div>
                      <ul className="space-y-0.5 text-[10px] sm:text-[10.5px] leading-tight">
                        {awayStarters.slice(0, 11).map((p, idx) => {
                          const pos = resolvePlayerSpecificPosition(p);
                          const isCap = awayCaptainId === p.id;
                          return (
                            <li
                              key={p.id}
                              className="flex items-center justify-end gap-1 py-[1.5px] text-slate-100"
                            >
                              <span className="mr-auto font-mono text-[9px] text-slate-400 shrink-0">
                                {pos}
                              </span>
                              {isCap && (
                                <span className="px-1 rounded bg-amber-400 text-slate-950 font-black text-[8px] leading-tight shrink-0">
                                  C
                                </span>
                              )}
                              <span className="truncate font-semibold">
                                {getPlayerShortName(p)}
                              </span>
                              <span className="text-slate-500 shrink-0">-</span>
                              <span className="w-4 text-left font-mono font-bold text-sky-300/90 shrink-0">
                                {p.squadNumber ?? idx + 1}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>

                  {/* Reserves Strip */}
                  {(homeBench.length > 0 || awayBench.length > 0) && (
                    <div className="pt-2 border-t border-white/10">
                      <div className="text-center text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1.5">
                        Reservas
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-[9.5px] sm:text-[10px] text-slate-300">
                        <div className="flex flex-wrap gap-x-2 gap-y-0.5">
                          {homeBench.slice(0, 7).map((p) => (
                            <span key={p.id} className="truncate max-w-[110px]">
                              <span className="font-mono text-slate-500 mr-0.5">
                                {p.squadNumber ?? '–'}
                              </span>
                              {getPlayerShortName(p)}
                            </span>
                          ))}
                        </div>
                        <div className="flex flex-wrap justify-end gap-x-2 gap-y-0.5 text-right">
                          {awayBench.slice(0, 7).map((p) => (
                            <span key={p.id} className="truncate max-w-[110px]">
                              {getPlayerShortName(p)}
                              <span className="font-mono text-slate-500 ml-0.5">
                                {p.squadNumber ?? '–'}
                              </span>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Subtle Auto-Start Countdown Progress Bar */}
                <div className="h-[3px] w-full bg-white/10 overflow-hidden shrink-0">
                  <div
                    className="prematch-progress-fill h-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 origin-left"
                    style={{ animation: 'preMatchProgressBar 4.5s linear forwards' }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Tunnel Entrance / Exit Broadcast Pill */}
          {tunnelAnim !== 'NONE' && !showPreMatchLineups && !showTrophyCeremony && (
            <div className="absolute top-11 left-1/2 -translate-x-1/2 z-40 pointer-events-none px-3 py-1 rounded-lg bg-slate-950/90 border border-white/20 text-[11px] font-black uppercase tracking-wider text-white shadow-xl whitespace-nowrap">
              {tunnelAnim === 'ENTER'
                ? isSecondHalf
                  ? 'Equipes retornando ao gramado'
                  : 'Equipes entrando em campo'
                : isHalftime
                ? 'Intervalo · Descida para os vestiários'
                : 'Fim de jogo · Saída para os vestiários'}
            </div>
          )}

          {/* Live Scuffle / Argument Broadcast Pill */}
          {hudSnapshot.phase === 'CONFRONTATION_SEQUENCE' &&
            tunnelAnim === 'NONE' &&
            !showPreMatchLineups &&
            !showTrophyCeremony && (
              <div
                className={`absolute top-11 left-1/2 -translate-x-1/2 z-40 pointer-events-none flex items-center gap-2 px-3.5 py-1.5 rounded-lg border text-[11px] font-black uppercase tracking-wider text-white shadow-2xl whitespace-nowrap ${
                  hudSnapshot.confrontCard === 'RED'
                    ? 'bg-red-950/92 border-red-400/70'
                    : 'bg-amber-950/92 border-amber-400/70'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full animate-pulse ${
                    hudSnapshot.confrontCard === 'RED' ? 'bg-red-400' : 'bg-amber-400'
                  }`}
                />
                <span>
                  {hudSnapshot.confrontCard === 'RED'
                    ? 'Clima quente · Empurra-empurra após expulsão!'
                    : 'Confusão em campo · Empurra-empurra!'}
                </span>
              </div>
            )}

          {/* Live Group-Hug Goal Celebration Pill */}
          {hudSnapshot.phase === 'GOAL_CELEBRATION' &&
            tunnelAnim === 'NONE' &&
            !showPreMatchLineups &&
            !showTrophyCeremony && (
              <div className="absolute top-11 left-1/2 -translate-x-1/2 z-40 pointer-events-none flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-950/90 border border-amber-300/70 text-[11px] font-black uppercase tracking-wider text-amber-200 shadow-2xl whitespace-nowrap">
                <span className="w-2 h-2 rounded-full bg-amber-300 animate-ping" />
                <span>Comemoração coletiva!</span>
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
              <div className="absolute left-1/2 top-[73%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                <div className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500 text-slate-950 font-black text-xs sm:text-sm tracking-[0.16em] uppercase border-2 border-white shadow-[0_0_28px_rgba(250,204,21,0.75)] whitespace-nowrap">
                  {championClubName || (championTeamId === homeClub.id ? homeClub.name : awayClub.name)} · CAMPEÃO!
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
