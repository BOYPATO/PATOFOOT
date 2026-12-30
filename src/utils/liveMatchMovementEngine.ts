import { Club, DetailedRole, InGameTacticOrder, MatchEvent, Player } from '../types/game';
import { PitchPosition, inferTacticalZoneFromCoords } from './matchPitchLayout';

export type TeamSide = 'home' | 'away';

/** Fixed simulation step at 25 Hz (40 ms per tick) for deterministic 60 FPS interpolated playback */
export const FIXED_SIM_TICK_SEC = 1 / 25;
/** Maximum allowed real frame delta (prevents spiral of death on tab switches) */
export const MAX_FRAME_DT = 0.05;

export type AgentIntent =
  | 'DRIBBLE'
  | 'RECEIVE_PASS'
  | 'SUPPORT'
  | 'RUN_BEHIND'
  | 'OVERLAP'
  | 'CUT_INSIDE'
  | 'BOX_CRASH'
  | 'DROP_DEEP'
  | 'HOLD_WIDTH'
  | 'PRESS_BALL'
  | 'COVER_BALL'
  | 'COVER_SHADOW'
  | 'TRACK_RUN'
  | 'HOLD_LINE'
  | 'SWEEP_GK'
  | 'DIVE_GK'
  | 'SET_PIECE'
  | 'CELEBRATE'
  | 'CONFRONT';

export type PlayPhase =
  | 'KICKOFF'
  | 'OPEN_PLAY'
  | 'SHOT_SEQUENCE'
  | 'CORNER_SEQUENCE'
  | 'FREEKICK_SEQUENCE'
  | 'THROWIN_SEQUENCE'
  | 'OFFSIDE_SEQUENCE'
  | 'PENALTY_SEQUENCE'
  | 'CONFRONTATION_SEQUENCE'
  | 'GOAL_CELEBRATION';

export type PitchEffectKind = 'PASS_PULSE' | 'SHOT_BLAST' | 'TACKLE_DUST' | 'FOUL_SPARK';

export interface PitchEffect {
  id: number;
  kind: PitchEffectKind;
  x: number;
  y: number;
  age: number;
  maxAge: number;
  color: string;
}

export interface RefereeState {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  heading: number;
  cardShown: 'NONE' | 'YELLOW' | 'RED';
  cardTimer: number;
  sprintToConfront: boolean;
}

export interface ActiveConfrontation {
  id: string;
  spotX: number;
  spotY: number;
  aggressorId: string | null;
  victimId: string | null;
  aggressorTeam: TeamSide;
  victimTeam: TeamSide;
  card: 'NONE' | 'YELLOW' | 'RED';
  isDangerousFk: boolean;
  fkSpotX: number;
  fkSpotY: number;
  awardedTeam: TeamSide;
  takerId: string | null;
  elapsed: number;
  duration: number;
}

export type InteractiveSetPieceKind = 'CORNER' | 'FREEKICK' | 'THROWIN';

export type SetPieceDecisionId =
  | 'CORNER_NEAR_POST'
  | 'CORNER_FAR_POST'
  | 'CORNER_SHORT'
  | 'CORNER_OLYMPIC'
  | 'FK_DIRECT_SHOT'
  | 'FK_BOX_CROSS'
  | 'FK_SHORT_ROUTINE'
  | 'THROW_LONG_BOX'
  | 'THROW_DOWN_LINE'
  | 'THROW_SHORT_SAFE';

export interface SetPieceAimTarget {
  id: SetPieceDecisionId;
  x: number;
  y: number;
  label: string;
}

export interface ActiveSetPieceSetup {
  id: string;
  kind: InteractiveSetPieceKind;
  attackingTeam: TeamSide;
  spotX: number;
  spotY: number;
  takerId: string | null;
  waitingForUser: boolean;
  wallPoints?: Array<{ x: number; y: number }>;
  aimTargets?: SetPieceAimTarget[];
  boxAttackersIds?: string[];
  edgeOfBoxIds?: string[];
  stayBackIds?: string[];
}

export interface SetPieceExecutionPayload {
  id: string;
  decision: SetPieceDecisionId;
  outcome: 'GOAL' | 'SAVE' | 'WOODWORK' | 'CLEAR' | 'PASS_CONTINUE';
  targetGoalY?: number;
}

export interface ActiveOffsideSnapshot {
  id: string;
  offsideTeam: TeamSide;
  offenderId: string | null;
  offenderX: number;
  offenderY: number;
  defenderLineX: number;
  spotX: number;
  spotY: number;
  remainingSec: number;
}

export interface PitchRestartEvent {
  kind: 'THROWIN' | 'CORNER' | 'OFFSIDE' | 'GOAL_KICK';
  awardedTeam: TeamSide;
  offendingTeam?: TeamSide;
  spotX: number;
  spotY: number;
  playerId?: string;
  defenderLineX?: number;
}

export type FormationBand = 'GK' | 'DEF' | 'MID' | 'ATT';

export type PassKind =
  | 'SHORT'
  | 'ONE_TWO'
  | 'THROUGH'
  | 'SWITCH'
  | 'CROSS'
  | 'CUTBACK'
  | 'LONG';

export type TacticalBuildUpPhase =
  | 'SAIDA_DE_BOLA'
  | 'CONSTRUCAO'
  | 'VIRADA_DE_JOGO'
  | 'INFILTRACAO'
  | 'CRUZAMENTO'
  | 'CONTRA_ATAQUE'
  | 'PRESSAO_ALTA';

export interface RecentPassSegment {
  id: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  team: TeamSide;
  kind: PassKind;
  isLofted: boolean;
  ageSec: number;
}

export interface TeamTacticalLinesSnapshot {
  defLineX: number;
  midLineX: number;
  attLineX: number;
  blockCenterY: number;
  compactnessPct: number;
}

export interface LiveSimTelemetry {
  homePossTicks: number;
  awayPossTicks: number;
  homePasses: number;
  homePassesOk: number;
  awayPasses: number;
  awayPassesOk: number;
  homeShots: number;
  awayShots: number;
  homeFouls: number;
  awayFouls: number;
  homeOffsides: number;
  awayOffsides: number;
}

export interface LivePitchAgent {
  id: string;
  team: TeamSide;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  heading: number;
  prevHeading: number;
  targetX: number;
  targetY: number;
  baseX: number;
  baseY: number;
  role: DetailedRole;
  band: FormationBand;
  isGk: boolean;
  lane: 'TOP' | 'HALF_TOP' | 'CENTER' | 'HALF_BOTTOM' | 'BOTTOM';
  overall: number;
  condition: number;
  passing: number;
  shooting: number;
  pace: number;
  defending: number;
  physical: number;
  preferredFoot: 'Destro' | 'Canhoto' | 'Ambidestro';
  matchStamina: number; // 0..1 continuous match energy tank
  sprintEnergy: number; // 0..1 short-burst sprint energy (recovers when jogging)
  fatigue: number; // 0 (fresh) .. 1 (exhausted late game)
  reactionTimer: number; // 0.15s..0.35s human reaction delay before intercepting/claiming
  readDelay: number; // 0.18s..0.45s scanning/reading delay before passing on receipt
  intent: AgentIntent;
  sprintRatio: number; // 0..1 visual & physics sprint intensity
  burstTimer: number;
  roamDx: number;
  roamDy: number;
  seed: number;
}

export interface LiveBallState {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  z: number; // 0 = ground, >0 = airborne (lofted pass, cross, shot)
  prevZ: number;
  vz: number;
  spin: number; // lateral swerve/curve coefficient (-1..1)
  reboundHandled: boolean;
  carrierId: string | null;
  passFromId: string | null;
  lastPasserId: string | null;
  passTargetId: string | null;
  passTargetPos: { x: number; y: number } | null;
  passKind: PassKind | null;
  lastTouchTeam: TeamSide;
  decisionCooldown: number;
  carrierHoldTime: number;
  trail: Array<{ x: number; y: number; z: number; isShot?: boolean }>;
}

export interface LiveEngineState {
  agents: Map<string, LivePitchAgent>;
  ball: LiveBallState;
  phase: PlayPhase;
  phaseTimer: number;
  lastProcessedEventId: string | null;
  lastHalfSide: boolean; // homeDefendsLeft snapshot
  celebrationOrigin: { x: number; y: number; scorerId: string | null; team: TeamSide } | null;
  setPieceOrigin: { x: number; y: number; takerId: string | null; attackingTeam: TeamSide } | null;
  activeSetPiece: ActiveSetPieceSetup | null;
  pendingSetPieceShot: {
    kind: 'PENALTY' | 'FREEKICK';
    fromX: number;
    fromY: number;
    endX: number;
    targetY: number;
    team: TeamSide;
    isGoal: boolean;
    loft: number;
    takerId: string | null;
  } | null;
  activeOffside: ActiveOffsideSnapshot | null;
  activeConfrontation: ActiveConfrontation | null;
  referee: RefereeState;
  pitchEffects: PitchEffect[];
  nextEffectId: number;
  setPieceCooldown: number;
  clockSec: number;
  recentPasses: RecentPassSegment[];
  nextPassSeqId: number;
  possessionPassCount: number;
  buildUpPhase: TacticalBuildUpPhase;
  counterAttackTimer: number;
  homeLines: TeamTacticalLinesSnapshot;
  awayLines: TeamTacticalLinesSnapshot;
  liveStats: LiveSimTelemetry;
  presserId: string | null;
  coverId: string | null;
}

export interface EngineStepContext {
  dt: number; // real frame delta in seconds (clamped <= 0.05)
  speedMultiplier: number; // 1, 2, 4
  minute: number;
  homeClub: Club;
  awayClub: Club;
  homeStarters: Player[];
  awayStarters: Player[];
  homeBaseSlots: Map<string, PitchPosition>;
  awayBaseSlots: Map<string, PitchPosition>;
  homeDefendsLeft: boolean;
  isUserHome: boolean;
  inGameTactic: InGameTacticOrder;
  preferredPossession: TeamSide;
  redCardPlayerIds: Set<string>;
  latestEvent: MatchEvent | null;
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
  homeCornerTakerId?: string;
  awayCornerTakerId?: string;
  homeFreekickTakerId?: string;
  awayFreekickTakerId?: string;
  homePenaltyTakerId?: string;
  awayPenaltyTakerId?: string;
  isWetPitch?: boolean;
  onPitchRestart?: (ev: PitchRestartEvent) => void;
}

// Reusable zero-allocation scratch pools shared across fixed-tick physics steps
const _scratchAgents: LivePitchAgent[] = [];
const _scratchDefOutfield: LivePitchAgent[] = [];
const _scratchSepFx = new Float32Array(32);
const _scratchSepFy = new Float32Array(32);

function humanReactionDelaySec(overall: number, fatigue: number): number {
  // 150 ms for elite fresh players up to 350 ms for lower-OVR / fatigued players
  const skillFactor = clamp((95 - overall) / 38, 0, 1);
  return clamp(0.15 + skillFactor * 0.11 + fatigue * 0.09, 0.15, 0.35);
}

/**
 * Reading / scanning time before executing a pass (0.18s for elite playmakers .. 0.45s for low-OVR/tired players).
 */
function computeReadingDelaySec(ag: LivePitchAgent, minute: number): number {
  const passRating = clamp(ag.passing * 0.65 + ag.overall * 0.35, 50, 96);
  const skillFactor = clamp((94 - passRating) / 42, 0, 1);
  const post65Penalty = minute >= 65 ? clamp((minute - 65) / 25, 0, 1) * ag.fatigue * 0.06 : 0;
  return clamp(0.18 + skillFactor * 0.18 + ag.fatigue * 0.07 + post65Penalty, 0.18, 0.45);
}

function resolveAgentAttrs(p: Player): {
  passing: number;
  shooting: number;
  pace: number;
  defending: number;
  physical: number;
  preferredFoot: 'Destro' | 'Canhoto' | 'Ambidestro';
} {
  const ovr = p.overall || 72;
  const attr = p.attributes;
  return {
    passing: attr?.passing ?? clamp(ovr + (p.detailedRole === 'MEI' ? 4 : p.detailedRole === 'ZAG' ? -4 : 0), 42, 96),
    shooting: attr?.shooting ?? clamp(ovr + (p.detailedRole === 'ATA' ? 5 : p.detailedRole === 'ZAG' ? -14 : -4), 38, 96),
    pace: attr?.pace ?? clamp(ovr + (p.detailedRole === 'LAT' || p.detailedRole === 'ATA' ? 4 : p.detailedRole === 'GOL' ? -18 : 0), 42, 97),
    defending: attr?.defending ?? clamp(ovr + (p.detailedRole === 'ZAG' ? 6 : p.detailedRole === 'ATA' ? -18 : -4), 38, 96),
    physical: attr?.physical ?? clamp(ovr + (p.detailedRole === 'ZAG' ? 5 : 0), 42, 96),
    preferredFoot: p.preferredFoot || 'Destro',
  };
}

/**
 * Estimates weak-foot error multiplier (1.0 = strong/ambidestro, up to 1.48 on sharp off-foot angles).
 */
function computeWeakFootMultiplier(
  ag: LivePitchAgent,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  defLeft: boolean
): number {
  if (ag.preferredFoot === 'Ambidestro') return 1.0;
  const dir = defLeft ? 1 : -1;
  // Local lateral angle relative to attacking direction (+ = player's right side when attacking)
  const localDx = (toX - fromX) * dir;
  const localDy = (toY - fromY) * dir;
  if (localDx < -4) return 1.15;
  const lateralAngle = Math.atan2(localDy, Math.max(2, localDx));
  // Shooting/passing strongly across to the left side favours Canhoto; strongly right favours Destro
  const isStrongSide =
    ag.preferredFoot === 'Destro' ? lateralAngle >= -0.22 : lateralAngle <= 0.22;
  if (isStrongSide) return 1.0;
  return clamp(1.12 + Math.abs(lateralAngle) * 0.34, 1.12, 1.48);
}

/**
 * Counts opposing defenders positioned tightly inside the shot corridor toward the goal mouth.
 */
function countShotBlockers(
  state: LiveEngineState,
  shooter: LivePitchAgent,
  goalX: number,
  goalY: number
): number {
  const sdx = goalX - shooter.x;
  const sdy = goalY - shooter.y;
  const lenSq = Math.max(1, sdx * sdx + sdy * sdy);
  let blockers = 0;
  state.agents.forEach((opp) => {
    if (opp.team === shooter.team || opp.isGk) return;
    const proj = ((opp.x - shooter.x) * sdx + (opp.y - shooter.y) * sdy) / lenSq;
    if (proj <= 0.04 || proj >= 0.92) return;
    const lx = shooter.x + proj * sdx;
    const ly = shooter.y + proj * sdy;
    if (Math.hypot(opp.x - lx, opp.y - ly) < 3.6) {
      blockers += 1;
    }
  });
  return blockers;
}

/**
 * Snapshots previous positions before executing a fixed simulation tick so Canvas 2D
 * can smoothly interpolate player & ball coordinates at 60 FPS via lerp(prev, curr, alpha).
 */
export function snapshotPrevPositions(state: LiveEngineState): void {
  state.ball.prevX = state.ball.x;
  state.ball.prevY = state.ball.y;
  state.ball.prevZ = state.ball.z;
  state.referee.prevX = state.referee.x;
  state.referee.prevY = state.referee.y;
  state.agents.forEach((ag) => {
    ag.prevX = ag.x;
    ag.prevY = ag.y;
    ag.prevHeading = ag.heading;
  });
}

function pushBallTrailPoint(
  trail: Array<{ x: number; y: number; z: number; isShot?: boolean }>,
  x: number,
  y: number,
  z: number,
  isShot: boolean,
  maxLen: number
): void {
  if (trail.length >= maxLen) {
    // Shift in-place to avoid allocating a new array every frame
    for (let i = 0; i < trail.length - 1; i++) {
      trail[i].x = trail[i + 1].x;
      trail[i].y = trail[i + 1].y;
      trail[i].z = trail[i + 1].z;
      trail[i].isShot = trail[i + 1].isShot;
    }
    const last = trail[trail.length - 1];
    last.x = x;
    last.y = y;
    last.z = z;
    last.isShot = isShot;
  } else {
    trail.push({ x, y, z, isShot });
  }
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function hashPlayerSeed(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

function inferAgentLane(baseY: number): LivePitchAgent['lane'] {
  if (baseY <= 24) return 'TOP';
  if (baseY <= 41) return 'HALF_TOP';
  if (baseY < 59) return 'CENTER';
  if (baseY < 76) return 'HALF_BOTTOM';
  return 'BOTTOM';
}

function resolveEffectiveRole(player: Player): { role: DetailedRole; isGk: boolean } {
  if (typeof player.pitchX === 'number' && typeof player.pitchY === 'number') {
    const z = inferTacticalZoneFromCoords(player.pitchX, player.pitchY);
    return { role: z.role, isGk: z.role === 'GOL' };
  }
  const isGk = player.position === 'GK' || player.detailedRole === 'GOL';
  if (isGk) return { role: 'GOL', isGk: true };
  if (player.detailedRole) return { role: player.detailedRole, isGk: false };
  if (player.position === 'DF') return { role: 'ZAG', isGk: false };
  if (player.position === 'MF') return { role: 'MEI', isGk: false };
  return { role: 'ATA', isGk: false };
}

function inferFormationBand(role: DetailedRole, isGk: boolean): FormationBand {
  if (isGk || role === 'GOL') return 'GK';
  if (role === 'ZAG' || role === 'LAT') return 'DEF';
  if (role === 'VOL' || role === 'MEI') return 'MID';
  return 'ATT';
}

function getTeamAggressionProfile(
  club: Club,
  isUserTeam: boolean,
  inGameTactic: InGameTacticOrder
): {
  lineHeightBias: number; // -0.22..+0.26
  pressCount: number; // 1 or 2 active pressers
  roamFreedom: number; // 0.85..1.35
  directness: number; // 0.0 (short tiki-taka) .. 1.0 (direct counter/long)
  crossTendency: number; // 0.1..0.75
} {
  let lineHeightBias = 0;
  let pressCount = 1;
  let roamFreedom = 1.05;
  let directness = 0.42;
  let crossTendency = 0.24;

  const mentality = club.tactics?.mentality || 'Equilibrado';
  const marking = club.tactics?.marking || 'Normal';
  const passing = club.tactics?.passing || 'Misto';

  if (mentality === 'Muito Defensivo') {
    lineHeightBias -= 0.16;
    roamFreedom = 0.88;
  } else if (mentality === 'Defensivo') {
    lineHeightBias -= 0.09;
    roamFreedom = 0.95;
  } else if (mentality === 'Ofensivo') {
    lineHeightBias += 0.10;
    roamFreedom = 1.18;
  } else if (mentality === 'Pressão Total') {
    lineHeightBias += 0.18;
    pressCount = 2;
    roamFreedom = 1.25;
  }

  if (marking === 'Pesada') {
    pressCount = 2;
    lineHeightBias += 0.04;
  }

  if (passing === 'Curto (Posse)') {
    directness = 0.22;
    roamFreedom += 0.1;
  } else if (passing === 'Longo (Contra-ataque)') {
    directness = 0.72;
    crossTendency += 0.1;
  }

  if (isUserTeam) {
    if (inGameTactic === 'PRESSAO_TOTAL') {
      lineHeightBias += 0.14;
      pressCount = 2;
      roamFreedom = 1.28;
    } else if (inGameTactic === 'RETRANCA') {
      lineHeightBias = -0.22;
      pressCount = 1;
      roamFreedom = 0.85;
      directness = 0.65;
    } else if (inGameTactic === 'CONTRA_ATAQUE') {
      lineHeightBias -= 0.08;
      directness = 0.82;
      roamFreedom = 1.15;
    } else if (inGameTactic === 'CHUVEIRINHO') {
      lineHeightBias += 0.10;
      directness = 0.76;
      crossTendency = 0.72;
      roamFreedom = 1.22;
    } else if (inGameTactic === 'SEGURAR_RESULTADO') {
      lineHeightBias -= 0.13;
      pressCount = 1;
      roamFreedom = 0.88;
      directness = 0.18;
      crossTendency = 0.12;
    }
  }

  return {
    lineHeightBias: clamp(lineHeightBias, -0.24, 0.26),
    pressCount,
    roamFreedom,
    directness: clamp(directness, 0.15, 0.9),
    crossTendency: clamp(crossTendency, 0.12, 0.8),
  };
}

export function createInitialLiveEngineState(
  homeStarters: Player[],
  awayStarters: Player[],
  homeBaseSlots: Map<string, PitchPosition>,
  awayBaseSlots: Map<string, PitchPosition>,
  homeDefendsLeft: boolean
): LiveEngineState {
  const agents = new Map<string, LivePitchAgent>();

  const populateTeam = (
    starters: Player[],
    slots: Map<string, PitchPosition>,
    team: TeamSide,
    defendsLeft: boolean
  ) => {
    starters.forEach((p, idx) => {
      const slot = slots.get(p.id) || {
        baseX: defendsLeft ? 28 : 72,
        baseY: 20 + (idx % 5) * 15,
      };
      const { role, isGk } = resolveEffectiveRole(p);
      const seed = hashPlayerSeed(p.id);
      // Place teams in their own half for kickoff
      const startX = isGk
        ? defendsLeft
          ? 5.5
          : 94.5
        : defendsLeft
        ? clamp(slot.baseX * 0.78, 12, 48.5)
        : clamp(100 - (100 - slot.baseX) * 0.78, 51.5, 88);
      const startY = clamp(slot.baseY, 10, 90);

      const attrs = resolveAgentAttrs(p);
      const initCond = p.condition ?? 100;
      agents.set(p.id, {
        id: p.id,
        team,
        x: startX,
        y: startY,
        prevX: startX,
        prevY: startY,
        vx: 0,
        vy: 0,
        heading: defendsLeft ? 0 : Math.PI,
        prevHeading: defendsLeft ? 0 : Math.PI,
        targetX: startX,
        targetY: startY,
        baseX: slot.baseX,
        baseY: slot.baseY,
        role,
        band: inferFormationBand(role, isGk),
        isGk,
        lane: inferAgentLane(slot.baseY),
        overall: p.overall || 72,
        condition: initCond,
        passing: attrs.passing,
        shooting: attrs.shooting,
        pace: attrs.pace,
        defending: attrs.defending,
        physical: attrs.physical,
        preferredFoot: attrs.preferredFoot,
        matchStamina: clamp(initCond / 100, 0.35, 1),
        sprintEnergy: 1.0,
        fatigue: clamp((100 - initCond) / 95, 0, 0.45),
        reactionTimer: 0,
        readDelay: 0.24,
        intent: isGk ? 'SWEEP_GK' : 'SUPPORT',
        sprintRatio: 0,
        burstTimer: 0.4 + seed * 1.8,
        roamDx: 0,
        roamDy: 0,
        seed,
      });
    });
  };

  populateTeam(homeStarters, homeBaseSlots, 'home', homeDefendsLeft);
  populateTeam(awayStarters, awayBaseSlots, 'away', !homeDefendsLeft);

  // Give kickoff ball to a central forward/midfielder of home team
  let kickoffCarrierId: string | null = null;
  let bestDist = Infinity;
  agents.forEach((ag) => {
    if (ag.team === 'home' && !ag.isGk) {
      const d = Math.hypot(ag.x - 50, ag.y - 50);
      if (d < bestDist) {
        bestDist = d;
        kickoffCarrierId = ag.id;
      }
    }
  });
  if (kickoffCarrierId) {
    const kAg = agents.get(kickoffCarrierId)!;
    kAg.x = homeDefendsLeft ? 49.2 : 50.8;
    kAg.y = 50;
  }

  return {
    agents,
    ball: {
      x: 50,
      y: 50,
      prevX: 50,
      prevY: 50,
      vx: 0,
      vy: 0,
      z: 0,
      prevZ: 0,
      vz: 0,
      spin: 0,
      reboundHandled: false,
      carrierId: kickoffCarrierId,
      passFromId: null,
      lastPasserId: null,
      passTargetId: null,
      passTargetPos: null,
      passKind: null,
      lastTouchTeam: 'home',
      decisionCooldown: 0.45,
      carrierHoldTime: 0,
      trail: [{ x: 50, y: 50, z: 0 }],
    },
    phase: 'OPEN_PLAY',
    phaseTimer: 0,
    lastProcessedEventId: null,
    lastHalfSide: homeDefendsLeft,
    celebrationOrigin: null,
    setPieceOrigin: null,
    activeSetPiece: null,
    pendingSetPieceShot: null,
    activeOffside: null,
    activeConfrontation: null,
    referee: {
      x: 50,
      y: 38,
      prevX: 50,
      prevY: 38,
      heading: Math.PI * 0.5,
      cardShown: 'NONE',
      cardTimer: 0,
      sprintToConfront: false,
    },
    pitchEffects: [],
    nextEffectId: 1,
    setPieceCooldown: 2.0,
    clockSec: 0,
    recentPasses: [],
    nextPassSeqId: 1,
    possessionPassCount: 0,
    buildUpPhase: 'CONSTRUCAO',
    counterAttackTimer: 0,
    homeLines: {
      defLineX: homeDefendsLeft ? 24 : 76,
      midLineX: homeDefendsLeft ? 38 : 62,
      attLineX: homeDefendsLeft ? 48 : 52,
      blockCenterY: 50,
      compactnessPct: 24,
    },
    awayLines: {
      defLineX: homeDefendsLeft ? 76 : 24,
      midLineX: homeDefendsLeft ? 62 : 38,
      attLineX: homeDefendsLeft ? 52 : 48,
      blockCenterY: 50,
      compactnessPct: 24,
    },
    liveStats: {
      homePossTicks: 0,
      awayPossTicks: 0,
      homePasses: 0,
      homePassesOk: 0,
      awayPasses: 0,
      awayPassesOk: 0,
      homeShots: 0,
      awayShots: 0,
      homeFouls: 0,
      awayFouls: 0,
      homeOffsides: 0,
      awayOffsides: 0,
    },
    presserId: null,
    coverId: null,
  };
}

/**
 * Synchronizes active starters (handling substitutions, tactical slot updates, red cards, and halftime side swap)
 * without snapping existing players' continuous coordinates during open play.
 */
function syncAgentsRoster(state: LiveEngineState, ctx: EngineStepContext): void {
  const halfSwitched = state.lastHalfSide !== ctx.homeDefendsLeft;
  state.lastHalfSide = ctx.homeDefendsLeft;

  const activeIds = new Set<string>();

  const syncTeam = (
    starters: Player[],
    slots: Map<string, PitchPosition>,
    team: TeamSide,
    defendsLeft: boolean
  ) => {
    for (let idx = 0; idx < starters.length; idx++) {
      const p = starters[idx];
      if (ctx.redCardPlayerIds.has(p.id)) {
        // Expelled player leaves the pitch
        continue;
      }
      activeIds.add(p.id);
      const slot = slots.get(p.id) || {
        baseX: defendsLeft ? 28 : 72,
        baseY: 20 + (idx % 5) * 15,
      };
      const { role, isGk } = resolveEffectiveRole(p);
      const existing = state.agents.get(p.id);

      const attrs = resolveAgentAttrs(p);
      if (!existing) {
        // Newly substituted-in player runs onto the pitch from the touchline at halfway!
        const seed = hashPlayerSeed(p.id);
        const entryX = 50 + (defendsLeft ? -2 : 2);
        const entryY = 95;
        const initCond = p.condition ?? 100;
        state.agents.set(p.id, {
          id: p.id,
          team,
          x: entryX,
          y: entryY,
          prevX: entryX,
          prevY: entryY,
          vx: 0,
          vy: -14,
          heading: -Math.PI / 2,
          prevHeading: -Math.PI / 2,
          targetX: slot.baseX,
          targetY: slot.baseY,
          baseX: slot.baseX,
          baseY: slot.baseY,
          role,
          band: inferFormationBand(role, isGk),
          isGk,
          lane: inferAgentLane(slot.baseY),
          overall: p.overall || 72,
          condition: initCond,
          passing: attrs.passing,
          shooting: attrs.shooting,
          pace: attrs.pace,
          defending: attrs.defending,
          physical: attrs.physical,
          preferredFoot: attrs.preferredFoot,
          matchStamina: clamp(initCond / 100, 0.35, 1),
          sprintEnergy: 1.0,
          fatigue: clamp((100 - initCond) / 90, 0, 0.5),
          reactionTimer: 0.18,
          readDelay: 0.24,
          intent: isGk ? 'SWEEP_GK' : 'SUPPORT',
          sprintRatio: 0.7,
          burstTimer: 0.8 + seed * 1.4,
          roamDx: 0,
          roamDy: 0,
          seed,
        });
      } else {
        existing.baseX = slot.baseX;
        existing.baseY = slot.baseY;
        existing.role = role;
        existing.band = inferFormationBand(role, isGk);
        existing.isGk = isGk;
        existing.lane = inferAgentLane(slot.baseY);
        existing.overall = p.overall || existing.overall;
        existing.condition = p.condition ?? existing.condition;
        existing.passing = attrs.passing;
        existing.shooting = attrs.shooting;
        existing.pace = attrs.pace;
        existing.defending = attrs.defending;
        existing.physical = attrs.physical;
        existing.preferredFoot = attrs.preferredFoot;

        if (halfSwitched) {
          existing.x = isGk
            ? defendsLeft
              ? 5.5
              : 94.5
            : defendsLeft
            ? clamp(slot.baseX * 0.78, 12, 48.5)
            : clamp(100 - (100 - slot.baseX) * 0.78, 51.5, 88);
          existing.y = clamp(slot.baseY, 10, 90);
          existing.prevX = existing.x;
          existing.prevY = existing.y;
          existing.vx = 0;
          existing.vy = 0;
        }
      }
    }
  };

  syncTeam(ctx.homeStarters, ctx.homeBaseSlots, 'home', ctx.homeDefendsLeft);
  syncTeam(ctx.awayStarters, ctx.awayBaseSlots, 'away', !ctx.homeDefendsLeft);

  // Remove subbed-out or red-carded players
  Array.from(state.agents.keys()).forEach((id) => {
    if (!activeIds.has(id)) {
      if (state.ball.carrierId === id) state.ball.carrierId = null;
      if (state.ball.passTargetId === id) state.ball.passTargetId = null;
      state.agents.delete(id);
    }
  });

  if (halfSwitched) {
    resetToKickoff(state, 'away', ctx.homeDefendsLeft);
  }
}

export function resetToKickoff(
  state: LiveEngineState,
  kickoffTeam: TeamSide,
  homeDefendsLeft: boolean
): void {
  let kickoffAgent: LivePitchAgent | null = null;
  let bestDist = Infinity;

  state.agents.forEach((ag) => {
    const defLeft = ag.team === 'home' ? homeDefendsLeft : !homeDefendsLeft;
    ag.vx = 0;
    ag.vy = 0;
    ag.x = ag.isGk
      ? defLeft
        ? 5.5
        : 94.5
      : defLeft
      ? clamp(ag.baseX * 0.78, 12, 48.2)
      : clamp(100 - (100 - ag.baseX) * 0.78, 51.8, 88);
    ag.y = clamp(ag.baseY, 10, 90);
    ag.intent = ag.isGk ? 'SWEEP_GK' : 'SUPPORT';

    if (ag.team === kickoffTeam && !ag.isGk) {
      const d = Math.hypot(ag.x - 50, ag.y - 50);
      if (d < bestDist) {
        bestDist = d;
        kickoffAgent = ag;
      }
    }
  });

  if (kickoffAgent) {
    const kAg = kickoffAgent as LivePitchAgent;
    const defLeft = kAg.team === 'home' ? homeDefendsLeft : !homeDefendsLeft;
    kAg.x = defLeft ? 49.4 : 50.6;
    kAg.y = 50;
    state.ball.carrierId = kAg.id;
  } else {
    state.ball.carrierId = null;
  }

  state.ball.x = 50;
  state.ball.y = 50;
  state.ball.prevX = 50;
  state.ball.prevY = 50;
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.ball.z = 0;
  state.ball.prevZ = 0;
  state.ball.vz = 0;
  state.ball.spin = 0;
  state.ball.reboundHandled = false;
  state.ball.passFromId = null;
  state.ball.lastPasserId = null;
  state.ball.passTargetId = null;
  state.ball.passTargetPos = null;
  state.ball.passKind = null;
  state.ball.lastTouchTeam = kickoffTeam;
  state.ball.decisionCooldown = 0.4;
  state.ball.carrierHoldTime = 0;
  state.ball.trail.length = 0;
  state.ball.trail.push({ x: 50, y: 50, z: 0 });
  state.phase = 'OPEN_PLAY';
  state.phaseTimer = 0;
  state.celebrationOrigin = null;
  state.setPieceOrigin = null;
  state.activeSetPiece = null;
  state.pendingSetPieceShot = null;
  state.activeOffside = null;
  state.activeConfrontation = null;
  state.referee.cardShown = 'NONE';
  state.referee.cardTimer = 0;
  state.referee.sprintToConfront = false;
  state.pitchEffects.length = 0;
  state.setPieceCooldown = 2.5;
  state.recentPasses.length = 0;
  state.possessionPassCount = 0;
  state.buildUpPhase = 'CONSTRUCAO';
  state.counterAttackTimer = 0;
  state.presserId = null;
  state.coverId = null;
}

/**
 * Lets the player dismiss the goal banner early and briskly transition the pitch back to kickoff.
 */
export function dismissGoalCelebrationPhase(state: LiveEngineState): void {
  if (state.phase === 'GOAL_CELEBRATION' && state.phaseTimer > 0.25) {
    state.phaseTimer = 0.25;
  }
}

function spawnPitchEffect(
  state: LiveEngineState,
  kind: PitchEffectKind,
  x: number,
  y: number,
  maxAge: number,
  color: string
): void {
  if (state.pitchEffects.length >= 12) {
    state.pitchEffects.shift();
  }
  state.pitchEffects.push({
    id: state.nextEffectId++,
    kind,
    x: clamp(x, 2, 98),
    y: clamp(y, 4, 96),
    age: 0,
    maxAge,
    color,
  });
}

function tickPitchEffects(state: LiveEngineState, dt: number): void {
  let writeIdx = 0;
  for (let i = 0; i < state.pitchEffects.length; i++) {
    const fx = state.pitchEffects[i];
    fx.age += dt;
    if (fx.age < fx.maxAge) {
      state.pitchEffects[writeIdx++] = fx;
    }
  }
  state.pitchEffects.length = writeIdx;
}

function updateRefereeMovement(
  state: LiveEngineState,
  dt: number,
  ctx: EngineStepContext
): void {
  const ref = state.referee;
  if (ref.cardTimer > 0) {
    ref.cardTimer = Math.max(0, ref.cardTimer - dt);
    if (ref.cardTimer <= 0 && state.phase !== 'CONFRONTATION_SEQUENCE') {
      ref.cardShown = 'NONE';
    }
  }

  let targetX = state.ball.x;
  let targetY = state.ball.y;
  let speed = 13.5;

  if (state.phase === 'CONFRONTATION_SEQUENCE' && state.activeConfrontation) {
    const c = state.activeConfrontation;
    targetX = c.spotX;
    targetY = clamp(c.spotY - 2.1, 8, 92);
    speed = 21.5;
    if (c.elapsed >= 0.95 && c.card !== 'NONE') {
      ref.cardShown = c.card;
      ref.cardTimer = 1.9;
    }
  } else if (state.phase === 'PENALTY_SEQUENCE') {
    const spotX = state.pendingSetPieceShot?.fromX ?? state.ball.x;
    const isRight = spotX > 50;
    targetX = isRight ? spotX - 5.2 : spotX + 5.2;
    targetY = 36.5;
    speed = 16;
  } else if (state.phase === 'CORNER_SEQUENCE' || state.phase === 'FREEKICK_SEQUENCE' || state.phase === 'THROWIN_SEQUENCE') {
    const sx = state.activeSetPiece?.spotX ?? state.ball.x;
    const sy = state.activeSetPiece?.spotY ?? state.ball.y;
    targetX = clamp(sx + (sx > 50 ? -9 : 9), 12, 88);
    targetY = clamp(sy + (sy > 50 ? -9 : 9), 12, 88);
    speed = 14;
  } else if (state.phase === 'GOAL_CELEBRATION' && state.celebrationOrigin) {
    targetX = clamp(state.celebrationOrigin.x + (state.celebrationOrigin.x > 50 ? -12 : 12), 16, 84);
    targetY = clamp(state.celebrationOrigin.y + (state.celebrationOrigin.y > 50 ? -11 : 11), 16, 84);
    speed = 9.5;
  } else {
    // Classic FIFA diagonal referee system tracking the play from a clean sightline
    const bx = state.ball.x;
    const by = state.ball.y;
    const offsetX = bx > 50 ? -11.5 : 11.5;
    const offsetY = by > 50 ? -10.5 : 10.5;
    const baseRight = ctx.homeDefendsLeft ? 1 : -1;
    targetX = clamp(bx + offsetX + baseRight * 1.2, 11, 89);
    targetY = clamp(by + offsetY, 12, 88);
  }

  const dx = targetX - ref.x;
  const dy = targetY - ref.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 0.25) {
    const step = Math.min(dist, speed * dt);
    ref.x = clamp(ref.x + (dx / dist) * step, 6, 94);
    ref.y = clamp(ref.y + (dy / dist) * step, 7, 93);
    ref.heading = Math.atan2(dy, dx);
  } else if (state.phase === 'CONFRONTATION_SEQUENCE' && state.activeConfrontation) {
    ref.heading = Math.PI * 0.5;
  }
}

function findClosestOutfieldAgent(
  state: LiveEngineState,
  team: TeamSide,
  x: number,
  y: number,
  excludeId?: string | null
): LivePitchAgent | null {
  let best: LivePitchAgent | null = null;
  let bestD = Infinity;
  state.agents.forEach((ag) => {
    if (ag.team !== team || ag.isGk || ag.id === excludeId) return;
    const d = Math.hypot(ag.x - x, ag.y - y);
    if (d < bestD) {
      bestD = d;
      best = ag;
    }
  });
  return best;
}

function startConfrontationSequence(
  state: LiveEngineState,
  opts: {
    id: string;
    aggressorTeam: TeamSide;
    aggressorId?: string | null;
    card: 'NONE' | 'YELLOW' | 'RED';
    isDangerousFk: boolean;
    fkSpotX: number;
    fkSpotY: number;
    awardedTeam: TeamSide;
    takerId: string | null;
    duration: number;
  }
): void {
  const spotX = clamp(opts.fkSpotX, 14, 86);
  const spotY = clamp(opts.fkSpotY, 14, 86);
  const aggressor =
    (opts.aggressorId && state.agents.get(opts.aggressorId)) ||
    findClosestOutfieldAgent(state, opts.aggressorTeam, spotX, spotY);
  const victimTeam: TeamSide = opts.aggressorTeam === 'home' ? 'away' : 'home';
  const victim = findClosestOutfieldAgent(state, victimTeam, spotX, spotY, aggressor?.id);

  // Stop the ball cleanly at the foul spot so the focus is on the confrontation
  state.activeSetPiece = null;
  state.setPieceOrigin = null;
  state.pendingSetPieceShot = null;
  state.ball.carrierId = null;
  state.ball.passFromId = null;
  state.ball.passTargetId = null;
  state.ball.passTargetPos = null;
  state.ball.passKind = null;
  state.ball.x = spotX;
  state.ball.y = spotY;
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.ball.z = 0;
  state.ball.vz = 0;

  if (aggressor) {
    aggressor.x = clamp(spotX - 1.15, 10, 90);
    aggressor.y = spotY;
    aggressor.vx = 0;
    aggressor.vy = 0;
    aggressor.heading = 0;
  }
  if (victim) {
    victim.x = clamp(spotX + 1.15, 10, 90);
    victim.y = spotY;
    victim.vx = 0;
    victim.vy = 0;
    victim.heading = Math.PI;
  }

  state.activeConfrontation = {
    id: opts.id,
    spotX,
    spotY,
    aggressorId: aggressor?.id || null,
    victimId: victim?.id || null,
    aggressorTeam: opts.aggressorTeam,
    victimTeam,
    card: opts.card,
    isDangerousFk: opts.isDangerousFk,
    fkSpotX: spotX,
    fkSpotY: spotY,
    awardedTeam: opts.awardedTeam,
    takerId: opts.takerId,
    elapsed: 0,
    duration: opts.duration,
  };
  state.referee.cardShown = 'NONE';
  state.referee.cardTimer = 0;
  state.referee.sprintToConfront = true;
  state.phase = 'CONFRONTATION_SEQUENCE';
  state.phaseTimer = opts.duration;
  state.setPieceCooldown = 5.5;
  spawnPitchEffect(
    state,
    'FOUL_SPARK',
    spotX,
    spotY,
    0.75,
    opts.card === 'RED' ? '#ef4444' : '#f59e0b'
  );
  spawnPitchEffect(state, 'TACKLE_DUST', spotX, spotY, 0.55, '#cbd5e1');
}

function resolveTakerAgent(
  state: LiveEngineState,
  team: TeamSide,
  preferredId: string | null | undefined,
  spotX: number,
  spotY: number,
  preferFullback: boolean = false
): LivePitchAgent | null {
  if (preferredId && state.agents.has(preferredId)) {
    const pref = state.agents.get(preferredId)!;
    if (pref.team === team && !pref.isGk) return pref;
  }
  const candidates = Array.from(state.agents.values()).filter((a) => a.team === team && !a.isGk);
  if (candidates.length === 0) return null;
  if (preferFullback) {
    const lats = candidates.filter((a) => a.role === 'LAT');
    if (lats.length > 0) {
      lats.sort((a, b) => Math.hypot(a.x - spotX, a.y - spotY) - Math.hypot(b.x - spotX, b.y - spotY));
      return lats[0];
    }
  }
  candidates.sort((a, b) => Math.hypot(a.x - spotX, a.y - spotY) - Math.hypot(b.x - spotX, b.y - spotY));
  return candidates[0];
}

/**
 * Immediately snaps an agent cleanly onto a set-piece mark facing the given angle.
 */
function snapAgentToSpot(
  ag: LivePitchAgent,
  x: number,
  y: number,
  heading?: number
): void {
  const cx = clamp(x, 3.4, 96.6);
  const cy = clamp(y, 4.1, 95.9);
  ag.x = cx;
  ag.y = cy;
  ag.prevX = cx;
  ag.prevY = cy;
  ag.targetX = cx;
  ag.targetY = cy;
  ag.vx = 0;
  ag.vy = 0;
  ag.sprintRatio = 0;
  if (heading !== undefined) {
    ag.heading = heading;
    ag.prevHeading = heading;
  }
  ag.intent = 'SET_PIECE';
}

/**
 * Moves an agent smoothly toward a set-piece spot via physics steering instead of teleporting in 1 frame.
 * Falls back to snapping only if the player is extremely far (>46 units) to avoid empty boxes on corners.
 */
function smoothMoveAgentToSpot(
  ag: LivePitchAgent,
  x: number,
  y: number,
  heading?: number,
  snapThreshold = 46
): void {
  const cx = clamp(x, 3.4, 96.6);
  const cy = clamp(y, 4.1, 95.9);
  const d = Math.hypot(cx - ag.x, cy - ag.y);
  if (d > snapThreshold) {
    snapAgentToSpot(ag, cx, cy, heading);
    return;
  }
  ag.targetX = cx;
  ag.targetY = cy;
  ag.sprintRatio = d > 10 ? 1.0 : d > 3 ? 0.72 : 0.2;
  if (heading !== undefined && d <= 3.5) {
    ag.heading = heading;
  }
  ag.intent = 'SET_PIECE';
}

/**
 * Stages an authentic Goal Kick (Tiro de Meta) at the exact goal line where the ball went behind.
 */
function stageGoalKickRestart(
  state: LiveEngineState,
  defendingTeam: TeamSide,
  isRightEnd: boolean,
  exitY: number,
  homeDefendsLeft: boolean
): LivePitchAgent | null {
  const atkTeam: TeamSide = defendingTeam === 'home' ? 'away' : 'home';
  const dir = isRightEnd ? -1 : 1; // direction GK plays the ball out
  const spotX = isRightEnd ? 92.2 : 7.8;
  const spotY = exitY < 50 ? 45.2 : 54.8;

  let gk: LivePitchAgent | null = null;
  const defOut: LivePitchAgent[] = [];
  const atkOut: LivePitchAgent[] = [];
  state.agents.forEach((ag) => {
    if (ag.team === defendingTeam) {
      if (ag.isGk) gk = ag;
      else defOut.push(ag);
    } else if (!ag.isGk) {
      atkOut.push(ag);
    }
  });

  state.activeSetPiece = {
    id: `goalkick_${Math.round(state.clockSec * 100)}`,
    kind: 'FREEKICK',
    attackingTeam: defendingTeam,
    spotX,
    spotY,
    takerId: gk ? (gk as LivePitchAgent).id : null,
    waitingForUser: false,
  };
  state.setPieceOrigin = {
    x: spotX,
    y: spotY,
    takerId: gk ? (gk as LivePitchAgent).id : null,
    attackingTeam: defendingTeam,
  };
  state.pendingSetPieceShot = null;
  state.activeOffside = null;

  state.ball.carrierId = null;
  state.ball.passFromId = null;
  state.ball.passTargetId = null;
  state.ball.passTargetPos = null;
  state.ball.x = spotX;
  state.ball.y = spotY;
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.ball.z = 0;
  state.ball.vz = 0;
  state.ball.lastTouchTeam = defendingTeam;
  state.ball.trail = [{ x: spotX, y: spotY, z: 0 }];

  if (gk) {
    const gkAg = gk as LivePitchAgent;
    smoothMoveAgentToSpot(gkAg, spotX - dir * 1.4, spotY, isRightEnd ? Math.PI : 0, 18);
  }

  // Split defending CBs wide on the box edges, push fullbacks & midfielders forward cleanly
  const cbSlots = [
    { x: isRightEnd ? 87.5 : 12.5, y: 31.0 },
    { x: isRightEnd ? 87.5 : 12.5, y: 69.0 },
  ];
  const outByDist = [...defOut].sort((a, b) => Math.abs(a.baseX - (isRightEnd ? 90 : 10)) - Math.abs(b.baseX - (isRightEnd ? 90 : 10)));
  outByDist.forEach((ag, idx) => {
    if (idx < 2) {
      smoothMoveAgentToSpot(ag, cbSlots[idx].x, cbSlots[idx].y, Math.atan2(spotY - cbSlots[idx].y, spotX - cbSlots[idx].x), 36);
    } else {
      const targetX = clamp((isRightEnd ? 82 : 18) + dir * (12 + (idx - 2) * 5.2), 14, 86);
      const targetY = clamp(ag.baseY * 0.85 + 7.5, 10, 90);
      smoothMoveAgentToSpot(ag, targetX, targetY, undefined, 48);
    }
  });

  // Opponents must stay outside the 18-yard box on goal kicks
  atkOut.forEach((ag) => {
    const minOutX = isRightEnd ? 79 : 21;
    const clampedX = isRightEnd ? Math.min(ag.baseX, minOutX) : Math.max(ag.baseX, minOutX);
    const targetX = clamp(clampedX * 0.55 + (isRightEnd ? 64 : 36) * 0.45, 18, 82);
    const targetY = clamp(ag.baseY * 0.88 + 6, 12, 88);
    smoothMoveAgentToSpot(ag, targetX, targetY, undefined, 48);
  });

  // Ensure defending side is recognized correctly
  void atkTeam;
  void homeDefendsLeft;

  state.phase = 'FREEKICK_SEQUENCE';
  state.phaseTimer = 1.15;
  state.setPieceCooldown = 5.5;
  return gk;
}

/**
 * Places ONLY the taker at the penalty spot and the defending GK on the goal line;
 * ALL other 20 players wait strictly OUTSIDE the 18-yard box (x=18/82) and OUTSIDE the D-arc ("meia-lua").
 */
function arrangePenaltyBoxSetPiece(
  state: LiveEngineState,
  atkTeam: TeamSide,
  taker: LivePitchAgent | null,
  spotX: number,
  spotY: number,
  homeDefendsLeft: boolean
): void {
  const defTeam: TeamSide = atkTeam === 'home' ? 'away' : 'home';
  const attacksRight = atkTeam === 'home' ? homeDefendsLeft : !homeDefendsLeft;
  const dir = attacksRight ? 1 : -1;
  const goalLineX = attacksRight ? 96.4 : 3.6;

  // Box line is x=82 (right) / x=18 (left). D-arc extends to x=80.5 / x=19.5 for y in [37, 63].
  // Place players along the outside edge of the box + outside the D-arc so nobody steps inside!
  const edgePositions: Array<{ x: number; y: number }> = [
    { x: attacksRight ? 80.5 : 19.5, y: 24.5 },
    { x: attacksRight ? 80.5 : 19.5, y: 31.0 },
    { x: attacksRight ? 79.4 : 20.6, y: 36.8 },
    { x: attacksRight ? 77.6 : 22.4, y: 42.2 },
    { x: attacksRight ? 76.8 : 23.2, y: 47.2 },
    { x: attacksRight ? 76.8 : 23.2, y: 52.8 },
    { x: attacksRight ? 77.6 : 22.4, y: 57.8 },
    { x: attacksRight ? 79.4 : 20.6, y: 63.2 },
    { x: attacksRight ? 80.5 : 19.5, y: 69.0 },
    { x: attacksRight ? 80.5 : 19.5, y: 75.5 },
    // Second staggered wave just behind the edge line for rebound/balance
    { x: attacksRight ? 73.2 : 26.8, y: 28.0 },
    { x: attacksRight ? 72.5 : 27.5, y: 38.0 },
    { x: attacksRight ? 71.8 : 28.2, y: 46.5 },
    { x: attacksRight ? 71.8 : 28.2, y: 53.5 },
    { x: attacksRight ? 72.5 : 27.5, y: 62.0 },
    { x: attacksRight ? 73.2 : 26.8, y: 72.0 },
    // Rest-defense players deeper outside the final third
    { x: attacksRight ? 63.5 : 36.5, y: 40.0 },
    { x: attacksRight ? 63.5 : 36.5, y: 60.0 },
    { x: attacksRight ? 54.0 : 46.0, y: 50.0 },
  ];

  const atkOut = Array.from(state.agents.values()).filter(
    (a) => a.team === atkTeam && !a.isGk && a.id !== taker?.id
  );
  const defOut = Array.from(state.agents.values()).filter(
    (a) => a.team === defTeam && !a.isGk
  );

  // Alternate attackers and defenders along the edge of the box for an authentic real-match lineup
  const mixed: LivePitchAgent[] = [];
  const maxLen = Math.max(atkOut.length, defOut.length);
  for (let i = 0; i < maxLen; i++) {
    if (i < defOut.length) mixed.push(defOut[i]);
    if (i < atkOut.length) mixed.push(atkOut[i]);
  }

  mixed.forEach((ag, i) => {
    const p = edgePositions[i % edgePositions.length];
    const h = Math.atan2(spotY - p.y, spotX - p.x);
    snapAgentToSpot(ag, p.x, p.y, h);
  });

  state.agents.forEach((ag) => {
    if (!ag.isGk) return;
    if (ag.team === defTeam) {
      snapAgentToSpot(ag, goalLineX, 50, attacksRight ? Math.PI : 0);
    } else {
      snapAgentToSpot(ag, attacksRight ? 8.0 : 92.0, 50, attacksRight ? 0 : Math.PI);
    }
  });

  if (taker) {
    snapAgentToSpot(taker, spotX - dir * 2.2, spotY, attacksRight ? 0 : Math.PI);
  }
}

/**
 * Stages an authentic Corner Kick, Free Kick, or Throw-In formation on the 2D pitch,
 * placing taker, crowded penalty-box attackers & markers, defensive wall (with spray arc points),
 * and nearby throw-in options immediately so no set piece ever looks empty.
 */
export function stageInteractiveSetPiece(
  state: LiveEngineState,
  setup: ActiveSetPieceSetup,
  homeDefendsLeft: boolean
): void {
  const atkTeam = setup.attackingTeam;
  const defTeam: TeamSide = atkTeam === 'home' ? 'away' : 'home';
  const attacksRight = atkTeam === 'home' ? homeDefendsLeft : !homeDefendsLeft;
  const dir = attacksRight ? 1 : -1;
  const oppGoalX = attacksRight ? 96.5 : 3.5;

  const taker = resolveTakerAgent(
    state,
    atkTeam,
    setup.takerId,
    setup.spotX,
    setup.spotY,
    setup.kind === 'THROWIN'
  );

  const atkOutfield = Array.from(state.agents.values()).filter(
    (a) => a.team === atkTeam && !a.isGk && a.id !== taker?.id
  );
  const defOutfield = Array.from(state.agents.values()).filter(
    (a) => a.team === defTeam && !a.isGk
  );

  state.ball.carrierId = null;
  state.ball.passFromId = null;
  state.ball.passTargetId = null;
  state.ball.passTargetPos = null;
  state.ball.x = setup.spotX;
  state.ball.y = setup.spotY;
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.ball.z = setup.kind === 'THROWIN' ? 0.14 : 0;
  state.ball.vz = 0;
  state.ball.lastTouchTeam = atkTeam;
  state.ball.trail = [{ x: setup.spotX, y: setup.spotY, z: 0 }];
  state.activeOffside = null;

  let wallPoints: Array<{ x: number; y: number }> | undefined;
  let aimTargets: SetPieceAimTarget[] = [];

  if (setup.kind === 'CORNER') {
    const isTopCorner = setup.spotY < 50;
    const cornerX = attacksRight ? 96.2 : 3.8;
    const cornerY = isTopCorner ? 5.0 : 95.0;
    state.ball.x = cornerX;
    state.ball.y = cornerY;

    if (taker) {
      snapAgentToSpot(
        taker,
        cornerX - dir * 0.9,
        isTopCorner ? 4.4 : 95.6,
        Math.atan2(50 - cornerY, (attacksRight ? 88 : 12) - cornerX)
      );
    }

    const nearPostY = isTopCorner ? 39.5 : 60.5;
    const farPostY = isTopCorner ? 60.5 : 39.5;
    const shortX = attacksRight ? 88.0 : 12.0;
    const shortY = isTopCorner ? 16.5 : 83.5;
    const olympicX = attacksRight ? 94.2 : 5.8;
    const olympicY = 48.5;

    aimTargets = [
      { id: 'CORNER_NEAR_POST', x: attacksRight ? 90.0 : 10.0, y: nearPostY, label: '1º Pau' },
      { id: 'CORNER_FAR_POST', x: attacksRight ? 89.0 : 11.0, y: farPostY, label: '2º Pau' },
      { id: 'CORNER_SHORT', x: shortX, y: shortY, label: 'Curto' },
      { id: 'CORNER_OLYMPIC', x: olympicX, y: olympicY, label: 'Fechado' },
    ];

    // Order attackers using custom Set-Piece Box Assignments when configured
    const boxSet = new Set(setup.boxAttackersIds || []);
    const edgeSet = new Set(setup.edgeOfBoxIds || []);
    const staySet = new Set(setup.stayBackIds || []);
    const orderedAtk = [...atkOutfield].sort((a, b) => {
      const rank = (ag: LivePitchAgent) => {
        if (boxSet.has(ag.id)) return 0;
        if (edgeSet.has(ag.id)) return 2;
        if (staySet.has(ag.id)) return 3;
        return ag.role === 'ATA' || ag.role === 'ZAG' ? 1 : 2;
      };
      return rank(a) - rank(b);
    });

    // 5 attackers packed inside the box + 1 short option + 1 edge rebounder + 2 rest defense
    const boxSpots = [
      { x: attacksRight ? 90.2 : 9.8, y: nearPostY }, // Near-post flick
      { x: attacksRight ? 89.0 : 11.0, y: 50.0 }, // 6-yard center
      { x: attacksRight ? 89.5 : 10.5, y: farPostY }, // Far-post tower
      { x: attacksRight ? 85.2 : 14.8, y: isTopCorner ? 45.0 : 55.0 }, // Penalty-spot runner
      { x: attacksRight ? 84.5 : 15.5, y: isTopCorner ? 56.5 : 43.5 }, // Back-post attacker
      { x: shortX, y: shortY }, // Short corner partner
      { x: attacksRight ? 76.5 : 23.5, y: 50.0 }, // Edge of D-arc rebound ("sobra")
      { x: attacksRight ? 54.0 : 46.0, y: 37.0 }, // Rest defense
      { x: attacksRight ? 54.0 : 46.0, y: 63.0 }, // Rest defense
    ];

    orderedAtk.forEach((ag, idx) => {
      const sp = boxSpots[idx % boxSpots.length];
      snapAgentToSpot(
        ag,
        sp.x,
        sp.y,
        Math.atan2(50 - sp.y, oppGoalX - sp.x)
      );
    });

    // Defending team: GK + near/far post guards + tight box markers + short watcher + edge + 1 counter outlet
    const defSpots = [
      { x: attacksRight ? 94.8 : 5.2, y: nearPostY + (isTopCorner ? -1.5 : 1.5) }, // Near post guard
      { x: attacksRight ? 94.8 : 5.2, y: farPostY + (isTopCorner ? 1.5 : -1.5) }, // Far post guard
      { x: attacksRight ? 91.6 : 8.4, y: nearPostY + (isTopCorner ? 1.2 : -1.2) }, // Tight marker 1
      { x: attacksRight ? 91.2 : 8.8, y: 49.5 }, // Tight marker 2
      { x: attacksRight ? 91.5 : 8.5, y: farPostY - (isTopCorner ? 1.2 : -1.2) }, // Tight marker 3
      { x: attacksRight ? 87.2 : 12.8, y: isTopCorner ? 44.5 : 55.5 }, // Penalty-spot marker
      { x: attacksRight ? 86.5 : 13.5, y: isTopCorner ? 56.0 : 44.0 }, // Back-post marker
      { x: attacksRight ? 89.2 : 10.8, y: isTopCorner ? 22.0 : 78.0 }, // Watches short corner
      { x: attacksRight ? 79.5 : 20.5, y: 50.0 }, // Edge of box clearing zone
      { x: attacksRight ? 58.0 : 42.0, y: 50.0 }, // Counter striker outlet
    ];
    defOutfield.forEach((ag, idx) => {
      const sp = defSpots[idx % defSpots.length];
      snapAgentToSpot(
        ag,
        sp.x,
        sp.y,
        Math.atan2(cornerY - sp.y, cornerX - sp.x)
      );
    });

    state.agents.forEach((ag) => {
      if (!ag.isGk) return;
      if (ag.team === defTeam) {
        snapAgentToSpot(
          ag,
          attacksRight ? 95.8 : 4.2,
          isTopCorner ? 48.5 : 51.5,
          Math.atan2(cornerY - 50, cornerX - (attacksRight ? 95.8 : 4.2))
        );
      } else {
        snapAgentToSpot(ag, attacksRight ? 10.0 : 90.0, 50, attacksRight ? 0 : Math.PI);
      }
    });

    state.phase = 'CORNER_SEQUENCE';
    state.phaseTimer = setup.waitingForUser ? 99 : 1.55;
  } else if (setup.kind === 'FREEKICK') {
    const fkX = clamp(setup.spotX, 14, 86);
    const fkY = clamp(setup.spotY, 12, 88);
    state.ball.x = fkX;
    state.ball.y = fkY;

    if (taker) {
      snapAgentToSpot(
        taker,
        fkX - dir * 2.2,
        fkY,
        Math.atan2(50 - fkY, oppGoalX - fkX)
      );
    }

    const fkProg = attacksRight ? fkX / 100 : (100 - fkX) / 100;
    const isDangerousZone = fkProg >= 0.56;

    if (isDangerousZone) {
      // Build 4-man wall (3 on wider angles) + crisp spray line
      const wallSize = Math.abs(fkY - 50) > 22 ? 3 : 4;
      const wallDist = 9.0;
      const goalAngle = Math.atan2(50 - fkY, oppGoalX - fkX);
      const wallCenterX = clamp(fkX + Math.cos(goalAngle) * wallDist, 7, 93);
      const wallCenterY = clamp(fkY + Math.sin(goalAngle) * wallDist, 14, 86);
      const perpX = -Math.sin(goalAngle);
      const perpY = Math.cos(goalAngle);
      wallPoints = [];

      const sortedDef = [...defOutfield].sort(
        (a, b) => Math.hypot(a.x - fkX, a.y - fkY) - Math.hypot(b.x - fkX, b.y - fkY)
      );
      sortedDef.slice(0, wallSize).forEach((wAg, i) => {
        const offset = (i - (wallSize - 1) / 2) * 1.95;
        const wx = clamp(wallCenterX + perpX * offset, 6, 94);
        const wy = clamp(wallCenterY + perpY * offset, 12, 88);
        snapAgentToSpot(wAg, wx, wy, Math.atan2(fkY - wy, fkX - wx));
        wallPoints!.push({ x: wx, y: wy });
      });

      // Remaining defenders tightly pack the penalty box (goal-side marking) + 1 counter outlet
      const defBoxSpots = [
        { x: attacksRight ? 89.5 : 10.5, y: 38.0 },
        { x: attacksRight ? 90.2 : 9.8, y: 46.5 },
        { x: attacksRight ? 90.2 : 9.8, y: 54.0 },
        { x: attacksRight ? 89.2 : 10.8, y: 62.5 },
        { x: attacksRight ? 84.5 : 15.5, y: 49.5 },
        { x: attacksRight ? 83.2 : 16.8, y: fkY < 50 ? 66.0 : 34.0 },
        { x: attacksRight ? 58.0 : 42.0, y: 50.0 },
      ];
      sortedDef.slice(wallSize).forEach((dAg, idx) => {
        const sp = defBoxSpots[idx % defBoxSpots.length];
        snapAgentToSpot(dAg, sp.x, sp.y, Math.atan2(fkY - sp.y, fkX - sp.x));
      });

      // 1 decoy / short-routine partner beside ball + 5 attackers attacking the box + rest defense!
      const shortPartnerX = clamp(fkX - dir * 1.4, 8, 92);
      const shortPartnerY = clamp(fkY + (fkY < 50 ? 6.5 : -6.5), 14, 86);
      const atkBoxSpots = [
        { x: shortPartnerX, y: shortPartnerY }, // Short routine / decoy
        { x: attacksRight ? 87.2 : 12.8, y: 36.5 }, // Box far/near lane 1
        { x: attacksRight ? 87.8 : 12.2, y: 45.0 }, // Box central lane 2
        { x: attacksRight ? 87.8 : 12.2, y: 54.5 }, // Box central lane 3
        { x: attacksRight ? 86.8 : 13.2, y: 63.5 }, // Box far/near lane 4
        { x: attacksRight ? 82.8 : 17.2, y: 50.0 }, // Penalty arc rebound / header
        { x: attacksRight ? 74.5 : 25.5, y: fkY < 50 ? 64.0 : 36.0 }, // Second ball edge
        { x: attacksRight ? 54.0 : 46.0, y: 38.0 }, // Rest defense
        { x: attacksRight ? 54.0 : 46.0, y: 62.0 }, // Rest defense
      ];
      atkOutfield.forEach((aAg, idx) => {
        const sp = atkBoxSpots[idx % atkBoxSpots.length];
        snapAgentToSpot(aAg, sp.x, sp.y, Math.atan2(50 - sp.y, oppGoalX - sp.x));
      });

      // Goalkeeper leans toward far post opposite the wall
      state.agents.forEach((ag) => {
        if (!ag.isGk) return;
        if (ag.team === defTeam) {
          snapAgentToSpot(
            ag,
            attacksRight ? 95.6 : 4.4,
            fkY < 50 ? 53.2 : 46.8,
            Math.atan2(fkY - 50, fkX - (attacksRight ? 95.6 : 4.4))
          );
        } else {
          snapAgentToSpot(ag, attacksRight ? 10.0 : 90.0, 50, attacksRight ? 0 : Math.PI);
        }
      });

      aimTargets = [
        { id: 'FK_DIRECT_SHOT', x: oppGoalX, y: fkY < 50 ? 44.2 : 55.8, label: 'Chute Direto' },
        { id: 'FK_BOX_CROSS', x: attacksRight ? 89.0 : 11.0, y: fkY < 50 ? 57.0 : 43.0, label: 'Cruzamento' },
        { id: 'FK_SHORT_ROUTINE', x: shortPartnerX, y: shortPartnerY, label: 'Ensaiada' },
      ];
    } else {
      // Midfield/deep free kick: shift BOTH teams smoothly around the ball's line & push opponents back 9.15m
      const shiftX = fkX - 50;
      atkOutfield.forEach((aAg, idx) => {
        if (idx === 0) {
          smoothMoveAgentToSpot(aAg, fkX - dir * 6.5, clamp(fkY + (fkY < 50 ? 10 : -10), 12, 88));
        } else if (idx === 1) {
          smoothMoveAgentToSpot(aAg, fkX + dir * 10.0, clamp(fkY + (fkY < 50 ? 8 : -8), 12, 88));
        } else {
          const sx = clamp(aAg.baseX + shiftX * 0.45, 8, 92);
          const sy = clamp(aAg.baseY * 0.72 + fkY * 0.28, 10, 90);
          smoothMoveAgentToSpot(aAg, sx, sy, Math.atan2(fkY - sy, fkX - sx));
        }
      });
      defOutfield.forEach((dAg) => {
        let sx = clamp(dAg.baseX + shiftX * 0.45, 8, 92);
        let sy = clamp(dAg.baseY * 0.72 + fkY * 0.28, 10, 90);
        const dist = Math.hypot(sx - fkX, sy - fkY);
        if (dist < 11.0) {
          const pushAngle = Math.atan2(sy - fkY || 0.2, sx - fkX || dir);
          sx = clamp(fkX + Math.cos(pushAngle) * 11.5, 6, 94);
          sy = clamp(fkY + Math.sin(pushAngle) * 11.5, 8, 92);
        }
        smoothMoveAgentToSpot(dAg, sx, sy, Math.atan2(fkY - sy, fkX - sx));
      });
    }

    state.phase = 'FREEKICK_SEQUENCE';
    state.phaseTimer = setup.waitingForUser ? 99 : 1.35;
  } else if (setup.kind === 'THROWIN') {
    const isTopTouch = setup.spotY < 50;
    const thX = clamp(setup.spotX, 9, 91);
    const thY = isTopTouch ? 4.3 : 95.7;
    const inDir = isTopTouch ? 1 : -1;
    state.ball.x = thX;
    state.ball.y = thY;

    if (taker) {
      smoothMoveAgentToSpot(
        taker,
        thX,
        isTopTouch ? 4.1 : 95.9,
        isTopTouch ? Math.PI / 2 : -Math.PI / 2,
        24
      );
    }

    const boxTargetX = clamp(thX + dir * 13.5, 10, 90);
    const boxTargetY = isTopTouch ? 30.0 : 70.0;
    const lineTargetX = clamp(thX + dir * 15.0, 8, 92);
    const lineTargetY = isTopTouch ? 11.5 : 88.5;
    const shortTargetX = clamp(thX - dir * 6.5, 10, 90);
    const shortTargetY = isTopTouch ? 16.5 : 83.5;
    const insideTargetX = clamp(thX + dir * 4.5, 10, 90);
    const insideTargetY = isTopTouch ? 24.0 : 76.0;

    aimTargets = [
      { id: 'THROW_LONG_BOX', x: boxTargetX, y: boxTargetY, label: 'Longo na Área' },
      { id: 'THROW_DOWN_LINE', x: lineTargetX, y: lineTargetY, label: 'Na Linha' },
      { id: 'THROW_SHORT_SAFE', x: shortTargetX, y: shortTargetY, label: 'Curto Seguro' },
    ];

    // Pull 4 nearby attackers around the throw-in zone & shift EVERY other teammate smoothly with the ball!
    const nearMates = [...atkOutfield].sort(
      (a, b) => Math.hypot(a.x - thX, a.y - thY) - Math.hypot(b.x - thX, b.y - thY)
    );
    const throwMateSpots = [
      { x: shortTargetX, y: shortTargetY },
      { x: lineTargetX, y: lineTargetY },
      { x: insideTargetX, y: insideTargetY },
      { x: boxTargetX, y: boxTargetY },
    ];
    nearMates.forEach((m, idx) => {
      if (idx < throwMateSpots.length) {
        const sp = throwMateSpots[idx];
        smoothMoveAgentToSpot(m, sp.x, sp.y, Math.atan2(thY - sp.y, thX - sp.x), 38);
      } else {
        const shiftedX = clamp(thX + (m.baseX - 50) * 0.58, 9, 91);
        const shiftedY = clamp(
          (isTopTouch ? 36 : 64) + (m.baseY - 50) * 0.58,
          10,
          90
        );
        smoothMoveAgentToSpot(m, shiftedX, shiftedY, Math.atan2(thY - shiftedY, thX - shiftedX));
      }
    });

    // Pull 4 opposing markers TIGHT on the throw-in receivers & shift defending block smoothly across!
    const nearDefs = [...defOutfield].sort(
      (a, b) => Math.hypot(a.x - thX, a.y - thY) - Math.hypot(b.x - thX, b.y - thY)
    );
    nearDefs.forEach((d, idx) => {
      if (idx < throwMateSpots.length) {
        const mateSpot = throwMateSpots[idx];
        const markX = clamp(mateSpot.x + dir * 2.2, 6, 94);
        const markY = clamp(mateSpot.y + inDir * 1.4, 8, 92);
        smoothMoveAgentToSpot(d, markX, markY, Math.atan2(thY - markY, thX - markX), 38);
      } else {
        const shiftedX = clamp(thX + (d.baseX - 50) * 0.58, 9, 91);
        const shiftedY = clamp(
          (isTopTouch ? 38 : 62) + (d.baseY - 50) * 0.58,
          10,
          90
        );
        smoothMoveAgentToSpot(d, shiftedX, shiftedY, Math.atan2(thY - shiftedY, thX - shiftedX));
      }
    });

    state.phase = 'THROWIN_SEQUENCE';
    state.phaseTimer = setup.waitingForUser ? 99 : 1.15;
  }

  state.setPieceOrigin = {
    x: state.ball.x,
    y: state.ball.y,
    takerId: taker?.id || null,
    attackingTeam: atkTeam,
  };
  state.activeSetPiece = {
    ...setup,
    spotX: state.ball.x,
    spotY: state.ball.y,
    takerId: taker?.id || null,
    wallPoints,
    aimTargets,
  };
}

/**
 * Executes a staged interactive set piece (Corner, Free Kick, or Throw-In) with realistic ball flight & phase transition.
 */
export function executeStagedSetPiece(
  state: LiveEngineState,
  payload: SetPieceExecutionPayload,
  homeDefendsLeft: boolean
): void {
  const setup = state.activeSetPiece;
  if (!setup) return;

  const atkTeam = setup.attackingTeam;
  const attacksRight = atkTeam === 'home' ? homeDefendsLeft : !homeDefendsLeft;
  const goalX = attacksRight ? 97.6 : 2.4;
  const saveX = attacksRight ? 94.5 : 5.5;
  const postX = attacksRight ? 96.8 : 3.2;
  const targetY = payload.targetGoalY ?? 48;

  const chosenAim = setup.aimTargets?.find((t) => t.id === payload.decision);
  const destX = chosenAim ? chosenAim.x : attacksRight ? 88 : 12;
  const destY = chosenAim ? chosenAim.y : 50;
  const fromX = setup.spotX;
  const fromY = setup.spotY;

  const taker = setup.takerId ? state.agents.get(setup.takerId) || null : null;

  // Clear waiting state
  state.activeSetPiece = null;
  state.setPieceOrigin = null;
  state.setPieceCooldown = 4.5;

  if (payload.outcome === 'GOAL') {
    const isDirect =
      payload.decision === 'FK_DIRECT_SHOT' || payload.decision === 'CORNER_OLYMPIC';
    if (isDirect) {
      launchShotBall(state, fromX, fromY, goalX, targetY, atkTeam, true, 0.56);
    } else {
      // Lofted delivery + immediate header / volley strike into net
      launchShotBall(state, destX, destY, goalX, targetY, atkTeam, true, 0.34);
      state.ball.trail = [
        { x: fromX, y: fromY, z: 0.45, isShot: true },
        { x: destX, y: destY, z: 0.32, isShot: true },
        { x: goalX, y: targetY, z: 0.25, isShot: true },
      ];
    }
    state.phase = 'GOAL_CELEBRATION';
    state.phaseTimer = 2.3;
    state.celebrationOrigin = {
      x: attacksRight ? 90 : 10,
      y: fromY < 50 ? 15 : 85,
      scorerId: taker?.id || null,
      team: atkTeam,
    };
    return;
  }

  if (payload.outcome === 'SAVE') {
    const isDirect =
      payload.decision === 'FK_DIRECT_SHOT' || payload.decision === 'CORNER_OLYMPIC';
    if (isDirect) {
      launchShotBall(state, fromX, fromY, saveX, targetY, atkTeam, false, 0.48);
    } else {
      launchShotBall(state, destX, destY, saveX, targetY, atkTeam, false, 0.3);
      state.ball.trail = [
        { x: fromX, y: fromY, z: 0.4, isShot: true },
        { x: destX, y: destY, z: 0.25, isShot: true },
      ];
    }
    state.phase = 'SHOT_SEQUENCE';
    state.phaseTimer = 0.8;
    return;
  }

  if (payload.outcome === 'WOODWORK') {
    const postY = targetY < 50 ? 42 : 58;
    launchShotBall(state, fromX, fromY, postX, postY, atkTeam, false, 0.5);
    state.phase = 'SHOT_SEQUENCE';
    state.phaseTimer = 0.8;
    return;
  }

  // PASS_CONTINUE or CLEAR: fly the ball cleanly into play!
  const isLofted =
    payload.decision === 'CORNER_NEAR_POST' ||
    payload.decision === 'CORNER_FAR_POST' ||
    payload.decision === 'CORNER_OLYMPIC' ||
    payload.decision === 'FK_BOX_CROSS' ||
    payload.decision === 'THROW_LONG_BOX';

  // Pick nearest teammate (for PASS_CONTINUE) or defender (for CLEAR) near target spot
  const receiverTeam: TeamSide =
    payload.outcome === 'CLEAR' ? (atkTeam === 'home' ? 'away' : 'home') : atkTeam;
  let receiver: LivePitchAgent | null = null;
  let bestDist = Infinity;
  state.agents.forEach((ag) => {
    if (ag.team === receiverTeam && !ag.isGk && ag.id !== taker?.id) {
      const d = Math.hypot(ag.x - destX, ag.y - destY);
      if (d < bestDist) {
        bestDist = d;
        receiver = ag;
      }
    }
  });

  const targetX = clamp(destX, 5, 95);
  const targetYPos = clamp(destY, 6, 94);
  const dx = targetX - fromX;
  const dy = targetYPos - fromY;
  const dist = Math.max(1, Math.hypot(dx, dy));
  const speed = isLofted ? clamp(36 + dist * 0.42, 36, 56) : clamp(32 + dist * 0.5, 30, 50);

  state.ball.carrierId = null;
  state.ball.passFromId = taker?.id || null;
  state.ball.passTargetId = receiver ? (receiver as LivePitchAgent).id : null;
  state.ball.passTargetPos = { x: targetX, y: targetYPos };
  state.ball.vx = (dx / dist) * speed;
  state.ball.vy = (dy / dist) * speed;
  state.ball.z = isLofted ? 0.14 : 0;
  state.ball.vz = isLofted ? clamp(dist * 0.055, 1.3, 2.7) : 0;
  state.ball.lastTouchTeam = atkTeam;
  state.ball.decisionCooldown = 0.25;
  state.phase = 'OPEN_PLAY';
  state.phaseTimer = 0;
}

/**
 * Triggers real on-pitch choreography when a major MatchEvent (Goal, Save, Woodwork, Penalty, Free Kick) fires.
 */
function processIncomingMatchEvent(state: LiveEngineState, ctx: EngineStepContext): void {
  const ev = ctx.latestEvent;
  if (!ev || ev.id === state.lastProcessedEventId) return;
  state.lastProcessedEventId = ev.id;

  // Ignore echo events emitted by the live physics engine itself (already staged at the true ball spot!)
  if (
    ev.id.startsWith('ev_corner_live_') ||
    ev.id.startsWith('ev_throw_') ||
    ev.id.startsWith('ev_offside_live_')
  ) {
    return;
  }

  const isHomeEvent = Boolean(ev.isHomeTeam);
  const evTeam: TeamSide = isHomeEvent ? 'home' : 'away';
  const attackerDefendsLeft = evTeam === 'home' ? ctx.homeDefendsLeft : !ctx.homeDefendsLeft;
  const attacksRight = attackerDefendsLeft;
  const goalX = attacksRight ? 97.6 : 2.4;

  if (ev.type === 'FIM_PRIMEIRO_TEMPO' || ev.type === 'INICIO_SEGUNDO_TEMPO') {
    resetToKickoff(state, ev.type === 'INICIO_SEGUNDO_TEMPO' ? 'away' : 'home', ctx.homeDefendsLeft);
    return;
  }

  // Never let lower-priority scripted restarts interrupt an active real-pitch restart or sequence
  const isBusyLiveSequence =
    state.phase === 'CORNER_SEQUENCE' ||
    state.phase === 'FREEKICK_SEQUENCE' ||
    state.phase === 'THROWIN_SEQUENCE' ||
    state.phase === 'OFFSIDE_SEQUENCE' ||
    state.phase === 'PENALTY_SEQUENCE' ||
    state.phase === 'CONFRONTATION_SEQUENCE' ||
    state.phase === 'GOAL_CELEBRATION' ||
    state.phase === 'SHOT_SEQUENCE';

  const isLowPriorityRestart =
    ev.type === 'LATERAL' ||
    ev.type === 'ESCANTEIO' ||
    ev.type === 'IMPEDIMENTO' ||
    ev.type === 'FALTA';

  if (isBusyLiveSequence && isLowPriorityRestart) {
    return;
  }

  // Cohesively bring both teams' lines into the attacking third when a scripted shot/goal arrives
  // while play was still near the opposite half, preventing lone-player teleports across the pitch.
  const alignTeamsForFinalThirdAction = (atkTeam: TeamSide, atkRight: boolean) => {
    const ballAdv = atkRight ? state.ball.x : 100 - state.ball.x;
    if (ballAdv >= 52) return;
    const shift = atkRight ? 74 - state.ball.x : 26 - state.ball.x;
    state.agents.forEach((ag) => {
      if (ag.isGk) return;
      const factor = ag.team === atkTeam ? 0.55 : 0.45;
      ag.x = clamp(ag.x + shift * factor, 8, 92);
      ag.prevX = ag.x;
    });
    state.ball.x = clamp(state.ball.x + shift * 0.72, 10, 90);
  };

  // Locate primary actor (shooter / taker / keeper)
  const findAgentOrClosestForward = (playerId: string | undefined, team: TeamSide): LivePitchAgent | null => {
    if (playerId && state.agents.has(playerId)) {
      return state.agents.get(playerId)!;
    }
    let best: LivePitchAgent | null = null;
    let bestAdvance = -Infinity;
    state.agents.forEach((ag) => {
      if (ag.team === team && !ag.isGk) {
        const adv = (team === 'home' ? ctx.homeDefendsLeft : !ctx.homeDefendsLeft) ? ag.x : 100 - ag.x;
        if (adv > bestAdvance) {
          bestAdvance = adv;
          best = ag;
        }
      }
    });
    return best;
  };

  if (ev.type === 'PENALTI_GOL' || ev.type === 'PENALTI_PERDIDO') {
    const spotX = attacksRight ? 87 : 13;
    const prefTaker =
      ev.playerId || (evTeam === 'home' ? ctx.homePenaltyTakerId : ctx.awayPenaltyTakerId);
    const taker = resolveTakerAgent(state, evTeam, prefTaker, spotX, 50, false);

    // Stage authentic penalty formation: ONLY taker + defending GK inside box;
    // all other 20 players wait strictly outside the 18-yard line & D-arc!
    arrangePenaltyBoxSetPiece(state, evTeam, taker, spotX, 50, ctx.homeDefendsLeft);
    state.activeSetPiece = null;
    state.ball.carrierId = null;
    state.ball.passFromId = null;
    state.ball.passTargetId = null;
    state.ball.passTargetPos = null;
    state.ball.x = spotX;
    state.ball.y = 50;
    state.ball.vx = 0;
    state.ball.vy = 0;
    state.ball.z = 0;
    state.ball.vz = 0;
    state.ball.trail = [{ x: spotX, y: 50, z: 0 }];

    const targetY = ev.type === 'PENALTI_GOL' ? 44.5 : 39;
    const endX = ev.type === 'PENALTI_GOL' ? goalX : attacksRight ? 94.5 : 5.5;
    state.pendingSetPieceShot = {
      kind: 'PENALTY',
      fromX: spotX,
      fromY: 50,
      endX,
      targetY,
      team: evTeam,
      isGoal: ev.type === 'PENALTI_GOL',
      loft: 0.18,
      takerId: taker?.id || null,
    };
    state.phase = 'PENALTY_SEQUENCE';
    state.phaseTimer = 1.05;
    return;
  }

  if (ev.type === 'FALTA_PERIGOSA') {
    // If an interactive set piece is already staged or waiting, skip redundant teleport
    if (state.activeSetPiece?.waitingForUser) return;
    const fkX = attacksRight ? 75.5 : 24.5;
    const fkY = 38 + Math.random() * 24;
    const prefFkTaker =
      ev.playerId || (evTeam === 'home' ? ctx.homeFreekickTakerId : ctx.awayFreekickTakerId);
    const taker = resolveTakerAgent(state, evTeam, prefFkTaker, fkX, fkY, false);
    const committingTeam: TeamSide = evTeam === 'home' ? 'away' : 'home';

    if (Math.random() < 0.48) {
      startConfrontationSequence(state, {
        id: ev.id,
        aggressorTeam: committingTeam,
        card: 'YELLOW',
        isDangerousFk: true,
        fkSpotX: fkX,
        fkSpotY: fkY,
        awardedTeam: evTeam,
        takerId: taker?.id || null,
        duration: 2.55,
      });
      return;
    }

    spawnPitchEffect(state, 'FOUL_SPARK', fkX, fkY, 0.58, '#f59e0b');
    stageInteractiveSetPiece(
      state,
      {
        id: ev.id,
        kind: 'FREEKICK',
        attackingTeam: evTeam,
        spotX: fkX,
        spotY: fkY,
        takerId: taker?.id || null,
        waitingForUser: false,
      },
      ctx.homeDefendsLeft
    );
    // Hold the full wall + crowded box lineup briefly before launching the shot!
    state.pendingSetPieceShot = {
      kind: 'FREEKICK',
      fromX: fkX,
      fromY: fkY,
      endX: attacksRight ? 98 : 2,
      targetY: fkY < 50 ? 39 : 61,
      team: evTeam,
      isGoal: false,
      loft: 0.55,
      takerId: taker?.id || null,
    };
    state.phaseTimer = 1.3;
    return;
  }

  if (ev.type === 'FALTA' || ev.type === 'CARTAO_AMARELO' || ev.type === 'CARTAO_VERMELHO') {
    if (state.activeSetPiece?.waitingForUser) return;
    // The fouled team gets the free kick! (ev.isHomeTeam is the committing club)
    const awardedTeam: TeamSide = evTeam === 'home' ? 'away' : 'home';
    const spotX = clamp(state.ball.x, 16, 84);
    const spotY = clamp(state.ball.y, 12, 88);

    const scuffleChance =
      ev.type === 'CARTAO_VERMELHO' ? 1.0 : ev.type === 'CARTAO_AMARELO' ? 0.68 : 0.3;

    if (Math.random() < scuffleChance) {
      startConfrontationSequence(state, {
        id: ev.id,
        aggressorTeam: evTeam,
        aggressorId: ev.playerId || null,
        card:
          ev.type === 'CARTAO_VERMELHO'
            ? 'RED'
            : ev.type === 'CARTAO_AMARELO'
            ? 'YELLOW'
            : 'NONE',
        isDangerousFk: false,
        fkSpotX: spotX,
        fkSpotY: spotY,
        awardedTeam,
        takerId: null,
        duration:
          ev.type === 'CARTAO_VERMELHO' ? 2.95 : ev.type === 'CARTAO_AMARELO' ? 2.55 : 2.1,
      });
      return;
    }

    spawnPitchEffect(
      state,
      'FOUL_SPARK',
      spotX,
      spotY,
      0.55,
      ev.type === 'CARTAO_VERMELHO' ? '#ef4444' : '#f59e0b'
    );
    spawnPitchEffect(state, 'TACKLE_DUST', spotX, spotY, 0.48, '#cbd5e1');

    if (ev.type === 'CARTAO_AMARELO' || ev.type === 'CARTAO_VERMELHO') {
      state.referee.cardShown = ev.type === 'CARTAO_VERMELHO' ? 'RED' : 'YELLOW';
      state.referee.cardTimer = 1.65;
    }

    stageInteractiveSetPiece(
      state,
      {
        id: ev.id,
        kind: 'FREEKICK',
        attackingTeam: awardedTeam,
        spotX,
        spotY,
        takerId: null,
        waitingForUser: false,
      },
      ctx.homeDefendsLeft
    );
    state.phaseTimer = 1.4;
    return;
  }

  if (ev.type === 'IMPEDIMENTO') {
    if (state.activeSetPiece?.waitingForUser) return;
    const offender = findAgentOrClosestForward(ev.playerId, evTeam);
    const defTeam: TeamSide = evTeam === 'home' ? 'away' : 'home';
    const dir = attacksRight ? 1 : -1;
    // Find deepest defending outfield player for authentic offside line
    let defLineX = attacksRight ? 74 : 26;
    const defOut = Array.from(state.agents.values()).filter((a) => a.team === defTeam && !a.isGk);
    if (defOut.length > 0) {
      defLineX = attacksRight
        ? Math.max(...defOut.map((d) => d.x))
        : Math.min(...defOut.map((d) => d.x));
    }
    defLineX = clamp(defLineX, 16, 84);
    const offenderX = clamp(defLineX + dir * 2.4, 8, 92);
    const offenderY = offender ? clamp(offender.y, 16, 84) : 44 + Math.random() * 12;
    if (offender) {
      offender.x = offenderX;
      offender.y = offenderY;
      offender.vx = 0;
      offender.vy = 0;
    }
    state.ball.carrierId = null;
    state.ball.passTargetId = null;
    state.ball.passTargetPos = null;
    state.ball.x = offenderX;
    state.ball.y = offenderY;
    state.ball.vx = 0;
    state.ball.vy = 0;
    state.ball.z = 0;
    state.ball.vz = 0;
    state.activeOffside = {
      id: ev.id,
      offsideTeam: evTeam,
      offenderId: offender?.id || null,
      offenderX,
      offenderY,
      defenderLineX: defLineX,
      spotX: offenderX,
      spotY: offenderY,
      remainingSec: 1.35,
    };
    state.phase = 'OFFSIDE_SEQUENCE';
    state.phaseTimer = 1.35;
    state.setPieceCooldown = 4.2;
    return;
  }

  if (ev.type === 'ESCANTEIO') {
    if (state.activeSetPiece?.waitingForUser) return;
    const cornerX = attacksRight ? 96.2 : 3.8;
    const cornerY = state.ball.y < 50 ? 5.0 : 95.0;
    const prefTaker =
      ev.playerId || (evTeam === 'home' ? ctx.homeCornerTakerId : ctx.awayCornerTakerId);
    stageInteractiveSetPiece(
      state,
      {
        id: ev.id,
        kind: 'CORNER',
        attackingTeam: evTeam,
        spotX: cornerX,
        spotY: cornerY,
        takerId: prefTaker || null,
        waitingForUser: false,
      },
      ctx.homeDefendsLeft
    );
    state.phaseTimer = 1.55;
    return;
  }

  if (ev.type === 'LATERAL') {
    if (state.activeSetPiece?.waitingForUser) return;
    const spotX = clamp(state.ball.x, 12, 88);
    const spotY = state.ball.y < 50 ? 4.3 : 95.7;
    stageInteractiveSetPiece(
      state,
      {
        id: ev.id,
        kind: 'THROWIN',
        attackingTeam: evTeam,
        spotX,
        spotY,
        takerId: ev.playerId || null,
        waitingForUser: false,
      },
      ctx.homeDefendsLeft
    );
    state.phaseTimer = 1.35;
    return;
  }

  if (ev.type === 'GOL') {
    const shooter = findAgentOrClosestForward(ev.playerId, evTeam);
    const isFreekickGoal = ev.id.startsWith('ev_fk_goal_');
    const isCornerGoal = (ev.description || '').toUpperCase().includes('ESCANTEIO');

    if (isFreekickGoal) {
      const fkX = attacksRight ? 75.5 : 24.5;
      const fkY = 39 + Math.random() * 22;
      stageInteractiveSetPiece(
        state,
        {
          id: ev.id,
          kind: 'FREEKICK',
          attackingTeam: evTeam,
          spotX: fkX,
          spotY: fkY,
          takerId: shooter?.id || null,
          waitingForUser: false,
        },
        ctx.homeDefendsLeft
      );
      state.activeSetPiece = null;
      const topCornerY = fkY < 50 ? 43.2 : 56.8;
      launchShotBall(state, fkX, fkY, goalX, topCornerY, evTeam, true, 0.52);
      state.phase = 'GOAL_CELEBRATION';
      state.phaseTimer = 2.3;
      state.celebrationOrigin = {
        x: attacksRight ? 89 : 11,
        y: fkY < 50 ? 17 : 83,
        scorerId: shooter?.id || null,
        team: evTeam,
      };
      return;
    }

    if (isCornerGoal) {
      const cornerX = attacksRight ? 96.2 : 3.8;
      const cornerY = state.ball.y < 50 ? 5.0 : 95.0;
      stageInteractiveSetPiece(
        state,
        {
          id: ev.id,
          kind: 'CORNER',
          attackingTeam: evTeam,
          spotX: cornerX,
          spotY: cornerY,
          takerId: ev.assistPlayerId || null,
          waitingForUser: false,
        },
        ctx.homeDefendsLeft
      );
      state.activeSetPiece = null;
      const headerX = attacksRight ? 89.5 : 10.5;
      const headerY = 46 + Math.random() * 8;
      if (shooter) {
        snapAgentToSpot(shooter, headerX, headerY, attacksRight ? 0 : Math.PI);
      }
      const targetY = 44 + Math.random() * 12;
      launchShotBall(state, headerX, headerY, goalX, targetY, evTeam, true, 0.35);
      state.ball.trail = [
        { x: cornerX, y: cornerY, z: 0.45, isShot: true },
        { x: headerX, y: headerY, z: 0.32, isShot: true },
      ];
      state.phase = 'GOAL_CELEBRATION';
      state.phaseTimer = 2.3;
      state.celebrationOrigin = {
        x: attacksRight ? 89 : 11,
        y: cornerY < 50 ? 17 : 83,
        scorerId: shooter?.id || null,
        team: evTeam,
      };
      return;
    }

    // Open-play Goal: align attacking shape smoothly if play was far from goal
    alignTeamsForFinalThirdAction(evTeam, attacksRight);
    let shotStartX = shooter ? shooter.x : attacksRight ? 83 : 17;
    let shotStartY = shooter ? shooter.y : 48;
    const shooterAdvance = attacksRight ? shotStartX : 100 - shotStartX;
    if (shooterAdvance < 70) {
      shotStartX = attacksRight ? 79 + Math.random() * 9 : 21 - Math.random() * 9;
      shotStartY = clamp(shotStartY, 28, 72);
      if (shooter) {
        shooter.x = shotStartX;
        shooter.y = shotStartY;
      }
    }
    const targetY = ctx.activeShot?.targetPos.y
      ? clamp(ctx.activeShot.targetPos.y, 43, 57)
      : 44 + Math.random() * 12;

    if (ev.assistPlayerId && state.agents.has(ev.assistPlayerId)) {
      const assister = state.agents.get(ev.assistPlayerId)!;
      state.ball.trail = [
        { x: assister.x, y: assister.y, z: 0 },
        { x: shotStartX, y: shotStartY, z: 0.1, isShot: true },
      ];
    }

    launchShotBall(state, shotStartX, shotStartY, goalX, targetY, evTeam, true, 0.22);
    state.phase = 'GOAL_CELEBRATION';
    state.phaseTimer = 2.3;
    state.celebrationOrigin = {
      x: attacksRight ? 89 : 11,
      y: shotStartY < 50 ? 16 : 84,
      scorerId: shooter?.id || null,
      team: evTeam,
    };
    return;
  }

  if (ev.type === 'DEFESAÇA') {
    if (state.phase === 'GOAL_CELEBRATION' || state.phase === 'CONFRONTATION_SEQUENCE') return;
    const atkTeam: TeamSide = evTeam === 'home' ? 'away' : 'home';
    const atkRight = (atkTeam === 'home' ? ctx.homeDefendsLeft : !ctx.homeDefendsLeft);
    alignTeamsForFinalThirdAction(atkTeam, atkRight);
    const shooter = findAgentOrClosestForward(undefined, atkTeam);
    let shotStartX = shooter ? shooter.x : atkRight ? 80 : 20;
    let shotStartY = shooter ? shooter.y : 50;
    if ((atkRight ? shotStartX : 100 - shotStartX) < 68) {
      shotStartX = atkRight ? 78 + Math.random() * 8 : 22 - Math.random() * 8;
      shotStartY = clamp(shotStartY, 26, 74);
      if (shooter) {
        shooter.x = shotStartX;
        shooter.y = shotStartY;
      }
    }
    const saveX = atkRight ? 94.5 : 5.5;
    const saveY = ctx.activeKeeperDive ? clamp(ctx.activeKeeperDive.targetY, 39, 61) : 45;
    launchShotBall(state, shotStartX, shotStartY, saveX, saveY, atkTeam, false, 0.25);
    state.phase = 'SHOT_SEQUENCE';
    state.phaseTimer = 0.72;
    return;
  }

  if (ev.type === 'CHUTE_TRAVE') {
    if (state.phase === 'GOAL_CELEBRATION' || state.phase === 'CONFRONTATION_SEQUENCE') return;
    alignTeamsForFinalThirdAction(evTeam, attacksRight);
    const shooter = findAgentOrClosestForward(ev.playerId, evTeam);
    let shotStartX = shooter ? shooter.x : attacksRight ? 79 : 21;
    let shotStartY = shooter ? shooter.y : 50;
    if ((attacksRight ? shotStartX : 100 - shotStartX) < 66) {
      shotStartX = attacksRight ? 77 + Math.random() * 8 : 23 - Math.random() * 8;
      shotStartY = clamp(shotStartY, 26, 74);
      if (shooter) {
        shooter.x = shotStartX;
        shooter.y = shotStartY;
      }
    }
    const postX = attacksRight ? 96.8 : 3.2;
    const postY = Math.random() < 0.5 ? 42 : 58;
    launchShotBall(state, shotStartX, shotStartY, postX, postY, evTeam, false, 0.35);
    state.phase = 'SHOT_SEQUENCE';
    state.phaseTimer = 0.72;
  }
}

function launchShotBall(
  state: LiveEngineState,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  team: TeamSide,
  isGoal: boolean,
  loft: number = 0.18,
  shooter?: LivePitchAgent | null,
  defLeft?: boolean,
  minute: number = 45
): void {
  let finalToY = toY;
  // Combine distance, player speed, preferred foot, shooting attr, and late-game fatigue on open-play shots
  if (!isGoal && shooter && defLeft !== undefined) {
    const dist = Math.hypot(toX - fromX, toY - fromY);
    const speedMag = Math.hypot(shooter.vx, shooter.vy);
    const wfMult = computeWeakFootMultiplier(shooter, fromX, fromY, toX, toY, defLeft);
    const post65Err = minute >= 65 ? clamp((minute - 65) / 25, 0, 1) * shooter.fatigue * 1.8 : 0;
    const skillInv = clamp((92 - shooter.shooting) / 48, 0.08, 1);
    const scatter =
      (dist * 0.055 + speedMag * 0.075 + shooter.fatigue * 1.9 + post65Err) * skillInv * wfMult;
    finalToY = clamp(toY + (Math.random() - 0.5) * scatter * 2.1, 36.5, 63.5);
  }
  const dx = toX - fromX;
  const dy = finalToY - fromY;
  const flightTime = 0.25;
  state.ball.carrierId = null;
  state.ball.passFromId = null;
  state.ball.passTargetId = null;
  state.ball.passTargetPos = { x: toX, y: finalToY };
  state.ball.x = fromX;
  state.ball.y = fromY;
  state.ball.prevX = fromX;
  state.ball.prevY = fromY;
  state.ball.vx = dx / flightTime;
  state.ball.vy = dy / flightTime;
  state.ball.z = 0.05;
  state.ball.prevZ = 0.05;
  state.ball.vz = loft * 3.2;
  state.ball.spin = clamp((finalToY - fromY) * 0.012, -0.55, 0.55);
  state.ball.reboundHandled = false;
  state.ball.lastTouchTeam = team;
  state.ball.decisionCooldown = isGoal ? 1.4 : 0.65;
  if (team === 'home') state.liveStats.homeShots += 1;
  else state.liveStats.awayShots += 1;
  spawnPitchEffect(state, 'SHOT_BLAST', fromX, fromY, 0.45, isGoal ? '#fde047' : '#fb923c');
  pushBallTrailPoint(state.ball.trail, fromX, fromY, 0.05, true, 5);
  pushBallTrailPoint(state.ball.trail, toX, finalToY, loft, true, 5);
}

/**
 * Launches a realistic ground pass, through-ball into space, lofted switch, or whipped cross.
 */
function executePass(
  state: LiveEngineState,
  passer: LivePitchAgent,
  receiver: LivePitchAgent,
  leadX: number,
  leadY: number,
  isLofted: boolean,
  ctx?: EngineStepContext,
  passKind: PassKind = isLofted ? 'LONG' : 'SHORT'
): void {
  // Real FIFA Offside Check on forward passes into the attacking half!
  if (ctx && state.phase === 'OPEN_PLAY' && state.setPieceCooldown <= 0 && !passer.isGk) {
    const defLeft = passer.team === 'home' ? ctx.homeDefendsLeft : !ctx.homeDefendsLeft;
    const defTeam: TeamSide = passer.team === 'home' ? 'away' : 'home';
    const inOpponentHalf = defLeft ? receiver.x > 51 : receiver.x < 49;
    const aheadOfBall = defLeft ? receiver.x > passer.x + 1.8 : receiver.x < passer.x - 1.8;

    if (inOpponentHalf && aheadOfBall) {
      let lastOutfieldDefX = defLeft ? 10 : 90;
      state.agents.forEach((opp) => {
        if (opp.team === defTeam && !opp.isGk) {
          if (defLeft) {
            if (opp.x > lastOutfieldDefX) lastOutfieldDefX = opp.x;
          } else {
            if (opp.x < lastOutfieldDefX) lastOutfieldDefX = opp.x;
          }
        }
      });

      const marginPastLine = defLeft
        ? receiver.x - lastOutfieldDefX
        : lastOutfieldDefX - receiver.x;

      if (marginPastLine > 1.35 && (marginPastLine > 3.0 || Math.random() < 0.36)) {
        // Offside flag raised! Freeze play briefly with broadcast offside line
        state.ball.carrierId = null;
        state.ball.passFromId = null;
        state.ball.passTargetId = null;
        state.ball.passTargetPos = null;
        state.ball.passKind = null;
        state.ball.x = receiver.x;
        state.ball.y = receiver.y;
        state.ball.vx = 0;
        state.ball.vy = 0;
        state.ball.z = 0;
        state.ball.vz = 0;
        state.recentPasses = [];
        state.possessionPassCount = 0;
        state.activeOffside = {
          id: `offside_${Math.round(state.clockSec * 100)}`,
          offsideTeam: passer.team,
          offenderId: receiver.id,
          offenderX: receiver.x,
          offenderY: receiver.y,
          defenderLineX: lastOutfieldDefX,
          spotX: receiver.x,
          spotY: receiver.y,
          remainingSec: 1.35,
        };
        state.phase = 'OFFSIDE_SEQUENCE';
        state.phaseTimer = 1.35;
        state.setPieceCooldown = 7.5;
        ctx.onPitchRestart?.({
          kind: 'OFFSIDE',
          awardedTeam: defTeam,
          offendingTeam: passer.team,
          spotX: receiver.x,
          spotY: receiver.y,
          playerId: receiver.id,
          defenderLineX: lastOutfieldDefX,
        });
        return;
      }
    }
  }

  if (ctx) {
    if (passer.team === 'home') state.liveStats.homeOffsides += 0;
    else state.liveStats.awayOffsides += 0;
  }

  const fromX = state.ball.x;
  const fromY = state.ball.y;

  // Combined human pass inaccuracy: distance + passer speed + preferred foot + fatigue (post-65 ramp) + pressure
  const rawDx = receiver.x + leadX - fromX;
  const rawDy = receiver.y + leadY - fromY;
  const rawDist = Math.max(1, Math.hypot(rawDx, rawDy));
  const passerSpeed = Math.hypot(passer.vx, passer.vy);
  const passerDefLeft = ctx ? (passer.team === 'home' ? ctx.homeDefendsLeft : !ctx.homeDefendsLeft) : true;
  const wfMult = computeWeakFootMultiplier(passer, fromX, fromY, receiver.x + leadX, receiver.y + leadY, passerDefLeft);
  const post65Err = ctx && ctx.minute >= 65 ? clamp((ctx.minute - 65) / 25, 0, 1) * passer.fatigue * 1.15 : 0;
  let nearbyPressErr = 0;
  state.agents.forEach((opp) => {
    if (opp.team !== passer.team && !opp.isGk) {
      const d = Math.hypot(opp.x - passer.x, opp.y - passer.y);
      if (d < 5.0) nearbyPressErr = Math.max(nearbyPressErr, (5.0 - d) * 0.28);
    }
  });
  const passSkillInv = clamp((95 - passer.passing) / 48, 0.14, 1.05);
  const distErr = rawDist * 0.032;
  const speedErr = passerSpeed * 0.045;
  const fatigueErr = passer.fatigue * 1.65 + post65Err;
  const baseErr = (distErr + speedErr + fatigueErr + nearbyPressErr) * passSkillInv * wfMult;
  const errSpread = passKind === 'SHORT' || passKind === 'ONE_TWO' ? baseErr * 0.55 : baseErr * 1.1;
  const errX = (Math.random() - 0.5) * errSpread;
  const errY = (Math.random() - 0.5) * errSpread;

  const targetX = clamp(receiver.x + leadX + errX, 4.5, 95.5);
  const targetY = clamp(receiver.y + leadY + errY, 6, 94);
  const dx = targetX - fromX;
  const dy = targetY - fromY;
  const dist = Math.max(1, Math.hypot(dx, dy));

  // Calibrate authentic football pass speed & trajectory parabola per pass type
  let speed: number;
  let loftVz = 0;
  let spin = 0;
  if (passKind === 'SWITCH' || passKind === 'LONG') {
    speed = clamp(34 + dist * 0.44, 36, 56);
    loftVz = clamp(dist * 0.052, 1.35, 2.55);
    spin = clamp((dy > 0 ? 1 : -1) * 0.35, -0.45, 0.45);
  } else if (passKind === 'CROSS') {
    speed = clamp(35 + dist * 0.42, 35, 53);
    loftVz = clamp(dist * 0.045, 1.2, 2.2);
    spin = clamp((fromY < 50 ? 1 : -1) * 0.48, -0.55, 0.55);
  } else if (passKind === 'THROUGH') {
    speed = clamp(27 + dist * 0.52, 27, 48);
  } else if (passKind === 'ONE_TWO' || passKind === 'CUTBACK') {
    speed = clamp(31 + dist * 0.62, 30, 52);
  } else {
    speed = isLofted ? clamp(34 + dist * 0.45, 36, 56) : clamp(29 + dist * 0.58, 28, 51);
    loftVz = isLofted ? clamp(dist * 0.048, 1.15, 2.45) : 0;
  }

  state.ball.carrierId = null;
  state.ball.passFromId = passer.id;
  state.ball.lastPasserId = passer.id;
  state.ball.passTargetId = receiver.id;
  state.ball.passTargetPos = { x: targetX, y: targetY };
  state.ball.passKind = passKind;
  state.ball.vx = (dx / dist) * speed;
  state.ball.vy = (dy / dist) * speed;
  state.ball.z = isLofted ? 0.09 : 0;
  state.ball.prevZ = state.ball.z;
  state.ball.vz = isLofted ? loftVz : 0;
  state.ball.spin = spin;
  state.ball.reboundHandled = false;
  state.ball.lastTouchTeam = passer.team;
  state.ball.carrierHoldTime = 0;
  state.ball.decisionCooldown = passKind === 'ONE_TWO' ? 0.16 : 0.22;

  // Live telemetry pass attempt
  if (passer.team === 'home') state.liveStats.homePasses += 1;
  else state.liveStats.awayPasses += 1;
  spawnPitchEffect(
    state,
    'PASS_PULSE',
    fromX,
    fromY,
    0.34,
    isLofted ? 'rgba(250, 204, 21, 0.85)' : 'rgba(255, 255, 255, 0.72)'
  );

  passer.heading = Math.atan2(dy, dx);
  receiver.intent = 'RECEIVE_PASS';
  receiver.targetX = targetX;
  receiver.targetY = targetY;
  // Receiver anticipates pass faster than opposing defenders
  receiver.reactionTimer = Math.min(receiver.reactionTimer, humanReactionDelaySec(receiver.overall, receiver.fatigue) * 0.65);

  // Record realistic pass-chain telemetry for live broadcast pitch overlay & tactical phase readout
  const sameTeamChain =
    state.recentPasses.length > 0 &&
    state.recentPasses[state.recentPasses.length - 1].team === passer.team;
  if (!sameTeamChain) {
    state.recentPasses.length = 0;
  } else if (state.recentPasses.length >= 4) {
    state.recentPasses.shift();
  }
  state.recentPasses.push({
    id: state.nextPassSeqId++,
    fromX,
    fromY,
    toX: targetX,
    toY: targetY,
    team: passer.team,
    kind: passKind,
    isLofted,
    ageSec: 0,
  });
  state.possessionPassCount = sameTeamChain ? state.possessionPassCount + 1 : 1;

  if (ctx) {
    const defLeft = passer.team === 'home' ? ctx.homeDefendsLeft : !ctx.homeDefendsLeft;
    const fromProg = defLeft ? fromX / 100 : (100 - fromX) / 100;
    const toProg = defLeft ? targetX / 100 : (100 - targetX) / 100;
    const forwardGain = (toProg - fromProg) * 100;

    if (state.counterAttackTimer > 0 && forwardGain > 5) {
      state.buildUpPhase = 'CONTRA_ATAQUE';
    } else if (passKind === 'CROSS' || passKind === 'CUTBACK') {
      state.buildUpPhase = 'CRUZAMENTO';
    } else if (passKind === 'SWITCH') {
      state.buildUpPhase = 'VIRADA_DE_JOGO';
    } else if (passKind === 'THROUGH' || passKind === 'ONE_TWO') {
      state.buildUpPhase = 'INFILTRACAO';
    } else if (fromProg < 0.32 && toProg < 0.44) {
      state.buildUpPhase = 'SAIDA_DE_BOLA';
    } else if (toProg > 0.72) {
      state.buildUpPhase = 'PRESSAO_ALTA';
    } else {
      state.buildUpPhase = 'CONSTRUCAO';
    }
  }

  pushBallTrailPoint(state.ball.trail, fromX, fromY, state.ball.z, false, 5);
}

/**
 * Core 60fps Football Simulation Step:
 * Updates tactical decisions, off-ball runs, pressing, ball physics, dribbling, passing, and collision separation.
 */
export function stepLiveMatchEngine(state: LiveEngineState, ctx: EngineStepContext): void {
  syncAgentsRoster(state, ctx);
  processIncomingMatchEvent(state, ctx);

  // Scale simulation speed gently with 1x / 2x / 4x so 4x is brisk & fluid without chaotic teleportation
  const speedScale = ctx.speedMultiplier === 4 ? 1.85 : ctx.speedMultiplier === 2 ? 1.38 : 1.0;
  const dt = clamp(ctx.dt, 0.004, 0.045) * speedScale;
  state.clockSec += dt;
  state.setPieceCooldown = Math.max(0, state.setPieceCooldown - dt);
  tickPitchEffects(state, dt);
  updateRefereeMovement(state, dt, ctx);

  // Handle Active Staged Penalty Kick (all outfield players held outside box & D-arc)
  if (state.phase === 'PENALTY_SEQUENCE') {
    integrateAgentPhysics(state, dt, ctx);
    state.phaseTimer -= dt;
    if (state.phaseTimer <= 0 && state.pendingSetPieceShot) {
      const shot = state.pendingSetPieceShot;
      state.pendingSetPieceShot = null;
      const attacksRight = shot.team === 'home' ? ctx.homeDefendsLeft : !ctx.homeDefendsLeft;
      launchShotBall(
        state,
        shot.fromX,
        shot.fromY,
        shot.endX,
        shot.targetY,
        shot.team,
        shot.isGoal,
        shot.loft
      );
      if (shot.isGoal) {
        state.phase = 'GOAL_CELEBRATION';
        state.phaseTimer = 2.3;
        state.celebrationOrigin = {
          x: attacksRight ? 89 : 11,
          y: shot.targetY < 50 ? 17 : 83,
          scorerId: shot.takerId,
          team: shot.team,
        };
      } else {
        state.phase = 'SHOT_SEQUENCE';
        state.phaseTimer = 0.8;
      }
    }
    return;
  }

  // Handle Active Staged Set-Piece Waiting for User Decision or Auto-Restart Countdown
  if (
    state.phase === 'CORNER_SEQUENCE' ||
    state.phase === 'FREEKICK_SEQUENCE' ||
    state.phase === 'THROWIN_SEQUENCE'
  ) {
    // Keep players settling crisply into their set-piece markers
    integrateAgentPhysics(state, dt, ctx);
    if (state.activeSetPiece) {
      state.ball.x = state.activeSetPiece.spotX;
      state.ball.y = state.activeSetPiece.spotY;
      state.ball.vx = 0;
      state.ball.vy = 0;
    }

    if (state.activeSetPiece?.waitingForUser) {
      return;
    }

    state.phaseTimer -= dt;
    if (state.phaseTimer <= 0) {
      // If a dangerous free kick has a scripted shot pending, fire it now with everyone in position!
      if (state.pendingSetPieceShot && state.phase === 'FREEKICK_SEQUENCE') {
        const shot = state.pendingSetPieceShot;
        state.pendingSetPieceShot = null;
        state.activeSetPiece = null;
        state.setPieceOrigin = null;
        state.setPieceCooldown = 4.2;
        launchShotBall(
          state,
          shot.fromX,
          shot.fromY,
          shot.endX,
          shot.targetY,
          shot.team,
          shot.isGoal,
          shot.loft
        );
        state.phase = 'SHOT_SEQUENCE';
        state.phaseTimer = 0.9;
        return;
      }

      // Auto-execute the set-piece restart cleanly back into open play
      const setup = state.activeSetPiece;
      const atkTeam: TeamSide = setup?.attackingTeam || state.ball.lastTouchTeam;
      const taker = setup?.takerId ? state.agents.get(setup.takerId) || null : null;
      const spotX = setup?.spotX ?? state.ball.x;
      const spotY = setup?.spotY ?? state.ball.y;

      // Pick best nearby teammate to receive the restart
      let targetMate: LivePitchAgent | null = null;
      let bestScore = -Infinity;
      const defLeft = atkTeam === 'home' ? ctx.homeDefendsLeft : !ctx.homeDefendsLeft;
      const dir = defLeft ? 1 : -1;
      state.agents.forEach((mate) => {
        if (mate.team !== atkTeam || mate.isGk || mate.id === taker?.id) return;
        const d = Math.hypot(mate.x - spotX, mate.y - spotY);
        if (d < 4 || d > 44) return;
        const forward = (mate.x - spotX) * dir;
        const score =
          state.phase === 'CORNER_SEQUENCE'
            ? (defLeft ? mate.x : 100 - mate.x) - Math.abs(mate.y - 50) * 0.4
            : forward * 0.65 - d * 0.5 + (Math.random() - 0.5) * 6;
        if (score > bestScore) {
          bestScore = score;
          targetMate = mate;
        }
      });

      const isLoftedRestart =
        state.phase === 'CORNER_SEQUENCE' || state.phase === 'THROWIN_SEQUENCE';
      state.activeSetPiece = null;
      state.setPieceOrigin = null;
      state.phase = 'OPEN_PLAY';
      state.phaseTimer = 0;
      state.setPieceCooldown = 3.8;

      if (taker && targetMate) {
        executePass(state, taker, targetMate, dir * 2.0, 0, isLoftedRestart);
      } else if (targetMate) {
        const tm = targetMate as LivePitchAgent;
        state.ball.carrierId = tm.id;
        state.ball.x = tm.x;
        state.ball.y = tm.y;
      }
    }
    return;
  }

  // Handle Offside Freeze-Line Showcase before Defender Restarts Indirect Free Kick
  if (state.phase === 'OFFSIDE_SEQUENCE') {
    state.phaseTimer -= dt;
    if (state.activeOffside) {
      state.activeOffside.remainingSec = Math.max(0, state.phaseTimer);
    }
    // Slow players down naturally on the whistle
    state.agents.forEach((ag) => {
      ag.vx *= Math.pow(0.08, dt);
      ag.vy *= Math.pow(0.08, dt);
    });
    if (state.phaseTimer <= 0) {
      const off = state.activeOffside;
      const restartTeam: TeamSide = off ? (off.offsideTeam === 'home' ? 'away' : 'home') : 'home';
      const restartX = clamp(off?.spotX ?? state.ball.x, 10, 90);
      const restartY = clamp(off?.spotY ?? state.ball.y, 12, 88);
      state.activeOffside = null;
      stageInteractiveSetPiece(
        state,
        {
          id: `offside_fk_${Math.round(state.clockSec * 100)}`,
          kind: 'FREEKICK',
          attackingTeam: restartTeam,
          spotX: restartX,
          spotY: restartY,
          takerId: null,
          waitingForUser: false,
        },
        ctx.homeDefendsLeft
      );
      state.phaseTimer = 0.55;
    }
    return;
  }

  // Handle On-Pitch Scuffle / Argument Sequence after hard fouls or cards!
  if (state.phase === 'CONFRONTATION_SEQUENCE' && state.activeConfrontation) {
    const conf = state.activeConfrontation;
    conf.elapsed += dt;
    state.phaseTimer -= dt;

    // Select up to 4 closest teammates from each side to rush in and separate / defend
    const aggMates: Array<{ ag: LivePitchAgent; d: number }> = [];
    const vicMates: Array<{ ag: LivePitchAgent; d: number }> = [];
    state.agents.forEach((ag) => {
      if (ag.isGk || ag.id === conf.aggressorId || ag.id === conf.victimId) return;
      const d = Math.hypot(ag.x - conf.spotX, ag.y - conf.spotY);
      if (ag.team === conf.aggressorTeam) aggMates.push({ ag, d });
      else vicMates.push({ ag, d });
    });
    aggMates.sort((a, b) => a.d - b.d);
    vicMates.sort((a, b) => a.d - b.d);

    const aggPack = new Set(aggMates.slice(0, 4).map((m) => m.ag.id));
    const vicPack = new Set(vicMates.slice(0, 4).map((m) => m.ag.id));
    const shoveWave = Math.sin(conf.elapsed * 16) * 0.28;

    state.agents.forEach((ag) => {
      if (ag.id === conf.aggressorId) {
        ag.intent = 'CONFRONT';
        ag.targetX = clamp(conf.spotX - 1.05 + shoveWave, 8, 92);
        ag.targetY = conf.spotY + Math.cos(conf.elapsed * 11) * 0.22;
        ag.sprintRatio = 0.85;
        ag.heading = 0;
      } else if (ag.id === conf.victimId) {
        ag.intent = 'CONFRONT';
        ag.targetX = clamp(conf.spotX + 1.05 - shoveWave, 8, 92);
        ag.targetY = conf.spotY - Math.cos(conf.elapsed * 12) * 0.22;
        ag.sprintRatio = 0.85;
        ag.heading = Math.PI;
      } else if (aggPack.has(ag.id)) {
        const idx = aggMates.findIndex((m) => m.ag.id === ag.id);
        const ang = Math.PI * (0.68 + idx * 0.21);
        const rad = 2.6 + (idx % 2) * 0.85;
        ag.intent = 'CONFRONT';
        ag.targetX = clamp(conf.spotX + Math.cos(ang) * rad, 8, 92);
        ag.targetY = clamp(conf.spotY + Math.sin(ang) * rad, 10, 90);
        ag.sprintRatio = 1.0;
        ag.heading = Math.atan2(conf.spotY - ag.y, conf.spotX - ag.x);
      } else if (vicPack.has(ag.id)) {
        const idx = vicMates.findIndex((m) => m.ag.id === ag.id);
        const ang = -Math.PI * 0.32 + idx * Math.PI * 0.21;
        const rad = 2.6 + (idx % 2) * 0.85;
        ag.intent = 'CONFRONT';
        ag.targetX = clamp(conf.spotX + Math.cos(ang) * rad, 8, 92);
        ag.targetY = clamp(conf.spotY + Math.sin(ang) * rad, 10, 90);
        ag.sprintRatio = 1.0;
        ag.heading = Math.atan2(conf.spotY - ag.y, conf.spotX - ag.x);
      } else if (ag.isGk) {
        const defLeft = ag.team === 'home' ? ctx.homeDefendsLeft : !ctx.homeDefendsLeft;
        ag.targetX = defLeft ? 5.5 : 94.5;
        ag.targetY = 50;
        ag.sprintRatio = 0.15;
      } else {
        // Rest of pitch watches intently and inches slightly toward the scuffle
        ag.targetX = ag.x + (conf.spotX - ag.x) * 0.08;
        ag.targetY = ag.y + (conf.spotY - ag.y) * 0.08;
        ag.sprintRatio = 0.22;
      }
    });

    integrateAgentPhysics(state, dt, ctx);

    if (state.phaseTimer <= 0) {
      const done = conf;
      state.activeConfrontation = null;
      state.referee.sprintToConfront = false;
      const attacksRightFk =
        done.awardedTeam === 'home' ? ctx.homeDefendsLeft : !ctx.homeDefendsLeft;
      stageInteractiveSetPiece(
        state,
        {
          id: `${done.id}_fk`,
          kind: 'FREEKICK',
          attackingTeam: done.awardedTeam,
          spotX: done.fkSpotX,
          spotY: done.fkSpotY,
          takerId: done.takerId,
          waitingForUser: false,
        },
        ctx.homeDefendsLeft
      );
      if (done.isDangerousFk) {
        state.pendingSetPieceShot = {
          kind: 'FREEKICK',
          fromX: done.fkSpotX,
          fromY: done.fkSpotY,
          endX: attacksRightFk ? 98 : 2,
          targetY: done.fkSpotY < 50 ? 39 : 61,
          team: done.awardedTeam,
          isGoal: false,
          loft: 0.55,
          takerId: done.takerId,
        };
        state.phaseTimer = 1.2;
      } else {
        state.phaseTimer = 1.15;
      }
    }
    return;
  }

  // Handle Group-Hug Goal Celebration phase before resetting smoothly to kickoff
  if (state.phase === 'GOAL_CELEBRATION') {
    state.phaseTimer -= dt;
    // Decelerate ball inside the net
    state.ball.x = clamp(state.ball.x + state.ball.vx * dt, 1.4, 98.6);
    state.ball.y = clamp(state.ball.y + state.ball.vy * dt, 41, 59);
    state.ball.vx *= Math.pow(0.015, dt);
    state.ball.vy *= Math.pow(0.015, dt);
    state.ball.z = Math.max(0, state.ball.z - dt * 1.5);

    const cel = state.celebrationOrigin;
    if (cel) {
      // Pick up to 8 closest teammates to sprint into a tight hugging circle around the scorer!
      const scorer = cel.scorerId ? state.agents.get(cel.scorerId) || null : null;
      const hugCenterX = scorer ? clamp(cel.x + (scorer.x - cel.x) * 0.2, 10, 90) : cel.x;
      const hugCenterY = scorer ? clamp(cel.y + (scorer.y - cel.y) * 0.2, 14, 86) : cel.y;

      const mates: Array<{ ag: LivePitchAgent; d: number }> = [];
      state.agents.forEach((ag) => {
        if (ag.team === cel.team && !ag.isGk && ag.id !== cel.scorerId) {
          mates.push({ ag, d: Math.hypot(ag.x - hugCenterX, ag.y - hugCenterY) });
        }
      });
      mates.sort((a, b) => a.d - b.d);
      const hugSlotMap = new Map<string, number>();
      mates.slice(0, 8).forEach((m, idx) => hugSlotMap.set(m.ag.id, idx));

      state.agents.forEach((ag) => {
        if (ag.team === cel.team && !ag.isGk) {
          ag.intent = 'CELEBRATE';
          const isScorer = ag.id === cel.scorerId;
          const hugIdx = hugSlotMap.get(ag.id);
          if (isScorer) {
            ag.targetX = hugCenterX;
            ag.targetY = hugCenterY;
            ag.sprintRatio = 1.0;
          } else if (hugIdx !== undefined) {
            // Tight concentric hug circle right around the scorer (inner 4 + outer 4 arms-linked!)
            const isInner = hugIdx < 4;
            const ringIdx = isInner ? hugIdx : hugIdx - 4;
            const ringCount = isInner ? Math.min(4, hugSlotMap.size) : Math.max(1, hugSlotMap.size - 4);
            const ang = (ringIdx / Math.max(1, ringCount)) * Math.PI * 2 + (isInner ? 0 : Math.PI / 4);
            const radius = isInner ? 1.85 : 3.15;
            ag.targetX = clamp(hugCenterX + Math.cos(ang) * radius, 7, 93);
            ag.targetY = clamp(hugCenterY + Math.sin(ang) * radius, 9, 91);
            ag.sprintRatio = 1.0;
            ag.heading = Math.atan2(hugCenterY - ag.y, hugCenterX - ag.x);
          } else {
            // Remaining deeper defender jogs up smiling toward midfield
            const defLeft = ag.team === 'home' ? ctx.homeDefendsLeft : !ctx.homeDefendsLeft;
            ag.targetX = defLeft ? clamp(ag.baseX * 0.9, 18, 48) : clamp(100 - (100 - ag.baseX) * 0.9, 52, 82);
            ag.targetY = ag.baseY;
            ag.sprintRatio = 0.35;
          }
        } else {
          // Conceding team walks slumped back to their kickoff positions
          const defLeft = ag.team === 'home' ? ctx.homeDefendsLeft : !ctx.homeDefendsLeft;
          ag.targetX = ag.isGk
            ? defLeft
              ? 5.5
              : 94.5
            : defLeft
            ? clamp(ag.baseX * 0.78, 14, 48)
            : clamp(100 - (100 - ag.baseX) * 0.78, 52, 86);
          ag.targetY = ag.isGk ? 50 : ag.baseY;
          ag.sprintRatio = 0.22;
        }
      });
    }

    integrateAgentPhysics(state, dt, ctx);

    if (state.phaseTimer <= 0) {
      const kickoffTeam: TeamSide = cel?.team === 'home' ? 'away' : 'home';
      resetToKickoff(state, kickoffTeam, ctx.homeDefendsLeft);
    }
    return;
  }

  if (state.phase === 'SHOT_SEQUENCE') {
    state.phaseTimer -= dt;
    if (state.phaseTimer <= 0) {
      state.phase = 'OPEN_PLAY';
      state.ball.passTargetPos = null;
      // When a shot ends inside either penalty mouth, let the defending GK claim & distribute naturally
      if (state.ball.x < 12.5 || state.ball.x > 87.5) {
        const isRightGoal = state.ball.x > 50;
        const defTeamAtGoal: TeamSide = isRightGoal
          ? ctx.homeDefendsLeft
            ? 'away'
            : 'home'
          : ctx.homeDefendsLeft
          ? 'home'
          : 'away';
        let defGk: LivePitchAgent | null = null;
        state.agents.forEach((ag) => {
          if (ag.isGk && ag.team === defTeamAtGoal) defGk = ag;
        });
        if (defGk) {
          const gk = defGk as LivePitchAgent;
          if (Math.hypot(gk.x - state.ball.x, gk.y - state.ball.y) < 12) {
            state.ball.carrierId = gk.id;
            state.ball.vx = 0;
            state.ball.vy = 0;
            state.ball.z = 0;
            state.ball.vz = 0;
            state.ball.lastTouchTeam = defTeamAtGoal;
            state.ball.decisionCooldown = 0.55;
            state.ball.carrierHoldTime = 0;
          }
        }
      }
    }
  }

  // Determine active possession team on the pitch
  const carrier = state.ball.carrierId ? state.agents.get(state.ball.carrierId) || null : null;
  const livePossTeam: TeamSide = carrier
    ? carrier.team
    : state.ball.passTargetId && state.agents.get(state.ball.passTargetId)
    ? state.agents.get(state.ball.passTargetId)!.team
    : state.ball.lastTouchTeam;

  const homeProfile = getTeamAggressionProfile(ctx.homeClub, ctx.isUserHome, ctx.inGameTactic);
  const awayProfile = getTeamAggressionProfile(ctx.awayClub, !ctx.isUserHome, ctx.inGameTactic);

  // Compute authentic 3-line tactical shapes (DEF / MID / ATT) & lateral basculação for both teams!
  const computeTeamTacticalLines = (team: TeamSide): TeamTacticalLinesSnapshot => {
    const defLeft = team === 'home' ? ctx.homeDefendsLeft : !ctx.homeDefendsLeft;
    const prof = team === 'home' ? homeProfile : awayProfile;
    const hasBall = livePossTeam === team;
    const ballProg = defLeft ? clamp(state.ball.x / 100, 0, 1) : clamp((100 - state.ball.x) / 100, 0, 1);

    let defProg: number;
    let midProg: number;
    let attProg: number;

    if (hasBall) {
      // In possession: structured stretch while staying connected (~30-42m total length)
      defProg = clamp(0.16 + ballProg * 0.37 + prof.lineHeightBias * 0.42, 0.13, 0.54);
      const midGap = state.counterAttackTimer > 0 ? 0.19 : 0.165;
      midProg = clamp(Math.max(defProg + midGap, ballProg + 0.01), 0.30, 0.74);
      const attGap = state.counterAttackTimer > 0 ? 0.19 : 0.16;
      attProg = clamp(Math.min(defProg + 0.40, Math.max(midProg + attGap, ballProg + 0.15)), 0.48, 0.90);
    } else {
      // Out of possession: strict real-world 25m-38m compactness (0.24..0.36 of pitch length!)
      defProg = clamp(0.11 + ballProg * 0.40 + prof.lineHeightBias * 0.46, 0.10, 0.49);
      const compactTargetLen = clamp(0.24 + prof.directness * 0.10 + (state.counterAttackTimer > 0 ? 0.02 : 0), 0.24, 0.36);
      midProg = clamp(defProg + compactTargetLen * 0.48, 0.23, 0.66);
      attProg = clamp(defProg + compactTargetLen, 0.35, 0.82);
    }

    const toPitchX = (prog: number) => (defLeft ? prog * 100 : (1 - prog) * 100);
    const blockCenterY = hasBall
      ? clamp(50 + (state.ball.y - 50) * 0.24, 34, 66)
      : clamp(50 + (state.ball.y - 50) * 0.48, 25, 75);

    return {
      defLineX: toPitchX(defProg),
      midLineX: toPitchX(midProg),
      attLineX: toPitchX(attProg),
      blockCenterY,
      compactnessPct: Math.round((attProg - defProg) * 100),
    };
  };

  const homeLines = computeTeamTacticalLines('home');
  const awayLines = computeTeamTacticalLines('away');
  state.homeLines = homeLines;
  state.awayLines = awayLines;

  const homeDefLineX = homeLines.defLineX;
  const awayDefLineX = awayLines.defLineX;

  // Strictly cap direct ball pressing to MAX 1 presser + MAX 1 diagonal cover defender (zero swarming!)
  const defendingTeam: TeamSide = livePossTeam === 'home' ? 'away' : 'home';
  const defProfile = defendingTeam === 'home' ? homeProfile : awayProfile;
  if (livePossTeam === 'home') state.liveStats.homePossTicks += 1;
  else state.liveStats.awayPossTicks += 1;

  // Slow down counter-attack transitions automatically once defending team has >= 6 outfield players set goal-side!
  if (state.counterAttackTimer > 0) {
    const atkDefLeft = livePossTeam === 'home' ? ctx.homeDefendsLeft : !ctx.homeDefendsLeft;
    let settledDefsBehindBall = 0;
    state.agents.forEach((ag) => {
      if (ag.team === defendingTeam && !ag.isGk) {
        const isGoalSide = atkDefLeft ? ag.x > state.ball.x + 2.5 : ag.x < state.ball.x - 2.5;
        if (isGoalSide) settledDefsBehindBall += 1;
      }
    });
    if (settledDefsBehindBall >= 6) {
      state.counterAttackTimer = Math.max(0, state.counterAttackTimer - dt * 2.8);
      if (state.counterAttackTimer <= 0.1) {
        state.buildUpPhase = 'CONSTRUCAO';
      }
    }
  }

  _scratchDefOutfield.length = 0;
  let closestDef1: LivePitchAgent | null = null;
  let closestDef2: LivePitchAgent | null = null;
  let minD1 = Infinity;
  let minD2 = Infinity;

  state.agents.forEach((a) => {
    // Separated energy model: continuous matchStamina vs short-burst sprintEnergy
    const physFactor = clamp((a.physical - 50) / 50, 0, 1); // higher physical = slower drain & faster recovery
    const post65Mult = ctx.minute >= 65 ? 1 + clamp((ctx.minute - 65) / 25, 0, 1) * 0.65 : 1;
    const isGkMult = a.isGk ? 0.25 : 1;

    // Drain continuous match stamina gently over time + sprint work
    const baseMinuteDrain = (ctx.minute / 95) * 0.56 * isGkMult;
    const condCeiling = clamp(a.condition / 100, 0.35, 1);
    const workDrain = (a.sprintRatio > 0.7 ? 0.0028 : 0.0007) * post65Mult * (1.15 - physFactor * 0.35) * isGkMult * dt;
    a.matchStamina = clamp(Math.min(condCeiling, Math.max(a.matchStamina - workDrain, 1 - baseMinuteDrain)), 0.18, 1);

    // Sprint burst tank drains during hard sprints and recovers during jogging/standing (slower after 65')
    if (a.sprintRatio > 0.76 && !a.isGk) {
      const drainRate = (0.14 - physFactor * 0.035) * post65Mult;
      a.sprintEnergy = clamp(a.sprintEnergy - drainRate * dt, 0, 1);
    } else {
      const recovRate = (0.16 + physFactor * 0.05) / (ctx.minute >= 65 ? 1.38 : 1.0);
      a.sprintEnergy = clamp(a.sprintEnergy + recovRate * dt, 0, 1);
    }

    // Combined fatigue index drives top speed, recovery, reading time, and technical errors
    a.fatigue = clamp((1 - a.matchStamina) * 0.72 + (1 - a.sprintEnergy) * 0.28, 0, 1);

    if (a.reactionTimer > 0) {
      a.reactionTimer = Math.max(0, a.reactionTimer - dt);
    }

    if (a.team === defendingTeam && !a.isGk) {
      _scratchDefOutfield.push(a);
      const d = Math.hypot(a.x - state.ball.x, a.y - state.ball.y);
      if (d < minD1) {
        minD2 = minD1;
        closestDef2 = closestDef1;
        minD1 = d;
        closestDef1 = a;
      } else if (d < minD2) {
        minD2 = d;
        closestDef2 = a;
      }
    }
  });

  state.presserId = closestDef1 ? (closestDef1 as LivePitchAgent).id : null;
  state.coverId =
    closestDef2 && (minD2 < 20 || defProfile.pressCount >= 2)
      ? (closestDef2 as LivePitchAgent).id
      : null;

  // Step 1: Update each player's tactical target & authentic line-structured off-ball movement
  state.agents.forEach((ag) => {
    const defLeft = ag.team === 'home' ? ctx.homeDefendsLeft : !ctx.homeDefendsLeft;
    const dir = defLeft ? 1 : -1; // +1 attacks Right, -1 attacks Left
    const prof = ag.team === 'home' ? homeProfile : awayProfile;
    const teamHasBall = livePossTeam === ag.team;
    const ownGoalX = defLeft ? 3.5 : 96.5;
    const oppGoalX = defLeft ? 96.5 : 3.5;
    const ownLines = ag.team === 'home' ? homeLines : awayLines;
    const oppLines = ag.team === 'home' ? awayLines : homeLines;
    const ownDefLineX = ownLines.defLineX;
    const oppDefLineX = oppLines.defLineX;
    const ballProg = defLeft ? clamp(state.ball.x / 100, 0, 1) : clamp((100 - state.ball.x) / 100, 0, 1);

    // Subtle organic breathing & passing-lane micro-adjustments (tight enough to preserve real formation lines!)
    ag.burstTimer -= dt;
    if (ag.burstTimer <= 0) {
      ag.burstTimer = 1.4 + ((Math.sin(state.clockSec * 1.5 + ag.seed * 37) + 1) * 0.5) * 2.2;
      const angle = (state.clockSec * 1.15 + ag.seed * 19.7) % (Math.PI * 2);
      const radius = (1.4 + ag.seed * 2.3) * prof.roamFreedom;
      ag.roamDx = Math.cos(angle) * radius;
      ag.roamDy = Math.sin(angle) * radius * 1.1;
    }

    // 1A. Goalkeeper AI (Sweeper-Keeper + Angle Narrowing + Dive)
    if (ag.isGk) {
      if (ctx.activeKeeperDive && ctx.activeKeeperDive.keeperId === ag.id) {
        ag.intent = 'DIVE_GK';
        ag.targetX = defLeft ? 5.5 : 94.5;
        ag.targetY = clamp(ctx.activeKeeperDive.targetY, 38, 62);
        ag.sprintRatio = 1;
        return;
      }
      ag.intent = 'SWEEP_GK';
      if (state.ball.carrierId === ag.id) {
        // GK with ball steps out calmly to initiate build-up from the back
        ag.targetX = defLeft ? 10.5 : 89.5;
        ag.targetY = clamp(ag.y, 41, 59);
        ag.sprintRatio = 0.32;
        return;
      }
      const sweeperAdvance = ballProg > 0.55 ? 5.2 + (ballProg - 0.55) * 13 : 1.8 + ballProg * 4.5;
      const ballDistToOwnGoal = Math.hypot(state.ball.x - ownGoalX, state.ball.y - 50);
      const oneOnOneStep = !teamHasBall && ballDistToOwnGoal < 19 ? (19 - ballDistToOwnGoal) * 0.42 : 0;

      ag.targetX = clamp(ownGoalX + dir * (sweeperAdvance + oneOnOneStep), 4.2, 95.8);
      const goalToBallY = state.ball.y - 50;
      ag.targetY = clamp(50 + goalToBallY * (ballDistToOwnGoal < 24 ? 0.34 : 0.20), 40, 60);
      ag.sprintRatio = ballDistToOwnGoal < 22 ? 0.8 : 0.28;
      return;
    }

    // 1B. Pass Receiver moving actively to meet the pass in stride
    if (state.ball.passTargetId === ag.id && state.ball.passTargetPos) {
      ag.intent = 'RECEIVE_PASS';
      ag.targetX = state.ball.passTargetPos.x;
      ag.targetY = state.ball.passTargetPos.y;
      ag.sprintRatio = 0.90;
      return;
    }

    // 1C. Active Ball Carrier: Composed Dribbling into Open Grass / Flanks / Half-Spaces
    if (state.ball.carrierId === ag.id) {
      ag.intent = 'DRIBBLE';
      let evadeX = 0;
      let evadeY = 0;
      let minDefDist = Infinity;
      state.agents.forEach((opp) => {
        if (opp.team !== ag.team && !opp.isGk) {
          const dx = ag.x - opp.x;
          const dy = ag.y - opp.y;
          const d = Math.hypot(dx, dy);
          if (d < minDefDist) minDefDist = d;
          if (d < 8.5 && d > 0.2) {
            const weight = (8.5 - d) / 8.5;
            evadeX += (dx / d) * weight * 4.8;
            evadeY += (dy / d) * weight * 6.5;
          }
        }
      });

      const myProg = defLeft ? ag.x / 100 : (100 - ag.x) / 100;
      let driveX = oppGoalX;
      let driveY = ag.y;

      if (ag.role === 'ZAG') {
        // Ball-playing CB advances calmly into open midfield lane (never blindly charges into opponent box!)
        const maxCbAdvance = clamp(ballProg + 0.11, 0.20, 0.56);
        driveX = defLeft ? maxCbAdvance * 100 : (1 - maxCbAdvance) * 100;
        driveY = clamp(ag.baseY * 0.7 + ag.y * 0.3, 18, 82);
      } else if (ag.role === 'LAT' || ag.lane === 'TOP' || ag.lane === 'BOTTOM') {
        if (myProg < 0.78) {
          driveX = ag.x + dir * 20;
          driveY = ag.lane === 'TOP' || ag.y < 36 ? 11.5 : ag.lane === 'BOTTOM' || ag.y > 64 ? 88.5 : ag.y;
        } else {
          // Drive toward byline / cutback angle
          driveX = oppGoalX - dir * 6.5;
          driveY = ag.y < 50 ? 28 : 72;
        }
      } else if (ag.role === 'MEI') {
        driveX = ag.x + dir * 16;
        driveY = clamp(ag.y + Math.sin(state.clockSec * 1.4 + ag.seed * 10) * 7.5, 22, 78);
      } else if (ag.role === 'ATA') {
        driveX = oppGoalX - dir * 6;
        driveY = clamp(50 + (ag.y - 50) * 0.45, 32, 68);
      } else {
        // VOL carries calmly into space looking for a progressive vertical pass
        driveX = ag.x + dir * 12;
        driveY = clamp(ag.y + (50 - ag.y) * 0.14, 18, 82);
      }

      ag.targetX = clamp(driveX + evadeX * 0.5, 5.5, 94.5);
      ag.targetY = clamp(driveY + evadeY * 0.85, 7, 93);
      ag.sprintRatio =
        ag.role === 'ZAG'
          ? 0.45
          : minDefDist < 7.5 || myProg > 0.62 || state.counterAttackTimer > 0
          ? 0.86
          : 0.62;
      return;
    }

    // 1D. IN POSSESSION — Structured Real-World Shape, Width, Triangles & Timed Runs
    if (teamHasBall) {
      const ballOnTopFlank = state.ball.y < 36;
      const ballOnBottomFlank = state.ball.y > 64;
      const isSameFlankAsBall =
        (ag.baseY < 45 && state.ball.y < 48) || (ag.baseY > 55 && state.ball.y > 52);
      const pulse = Math.sin(state.clockSec * 1.35 + ag.seed * Math.PI * 2);

      // Preserve the player's own horizontal tactical offset inside their band (e.g. 4-3-3 vs 4-2-3-1!)
      const relBaseOffset = clamp((defLeft ? ag.baseX - 50 : 50 - ag.baseX) * 0.16, -6, 6);

      if (ag.role === 'ZAG') {
        if (
          prof.crossTendency > 0.65 &&
          ctx.minute >= 70 &&
          ag.seed > 0.55 &&
          ballProg > 0.58
        ) {
          ag.intent = 'BOX_CRASH';
          ag.targetX = oppGoalX - dir * 11;
          ag.targetY = 46 + (ag.seed - 0.5) * 14;
          ag.sprintRatio = 0.84;
          return;
        }
        // Disciplined backline build-up: split wide in deep build-up, hold crisp rest-defense line!
        ag.intent = 'SUPPORT';
        const buildUpSpread = ballProg < 0.30 ? (ag.baseY < 50 ? -7.5 : 7.5) : 0;
        ag.targetX = clamp(ownDefLineX + ag.roamDx * 0.25, 9, 91);
        ag.targetY = clamp(
          ag.baseY + buildUpSpread + (ownLines.blockCenterY - 50) * 0.45 + ag.roamDy * 0.25,
          15,
          85
        );
        ag.sprintRatio = 0.40;
        return;
      }

      if (ag.role === 'LAT') {
        // Ball-side fullback overlaps into attacking width; far-side fullback tucks into rest-defense / switch lane!
        if (isSameFlankAsBall && ballProg > 0.34) {
          ag.intent = 'OVERLAP';
          const overlapDepth = clamp(ballProg + 0.17 + (pulse > 0 ? 0.06 : 0), 0.46, 0.89);
          ag.targetX = defLeft ? overlapDepth * 100 : (1 - overlapDepth) * 100;
          ag.targetY = ag.baseY < 50 ? 8.5 + Math.abs(ag.roamDy) * 0.2 : 91.5 - Math.abs(ag.roamDy) * 0.2;
          ag.sprintRatio = 0.86;
        } else {
          ag.intent = 'SUPPORT';
          // Stay connected to the defensive/midfield build-up line ready for a diagonal switch of play
          const tuckedX = ownDefLineX * 0.65 + ownLines.midLineX * 0.35;
          ag.targetX = clamp(tuckedX + ag.roamDx * 0.3, 12, 88);
          ag.targetY = clamp(
            ag.baseY + (50 - ag.baseY) * 0.16 + (ownLines.blockCenterY - 50) * 0.28,
            10,
            90
          );
          ag.sprintRatio = 0.48;
        }
        return;
      }

      if (ag.role === 'VOL') {
        // Real holding midfielder (primeiro volante): anchors right between CBs and MEIs, always offering a clean triangle!
        ag.intent = 'SUPPORT';
        const anchorX =
          ballProg < 0.26
            ? ownDefLineX + dir * 9.5 // Drop in front of CBs for saída de bola
            : ownLines.midLineX - dir * 4.5 + relBaseOffset;
        ag.targetX = clamp(anchorX + ag.roamDx * 0.45, 13, 87);
        ag.targetY = clamp(
          ag.baseY * 0.58 + state.ball.y * 0.42 + ag.roamDy * 0.5,
          16,
          84
        );
        ag.sprintRatio = 0.52;
        return;
      }

      if (ag.role === 'MEI') {
        // Real playmaker / interior midfielder: occupies half-spaces (entrelinhas) & arrives late in the box!
        const makesBoxRun = ballProg > 0.68 && (pulse > 0.30 || prof.crossTendency > 0.6);
        if (makesBoxRun) {
          ag.intent = 'BOX_CRASH';
          const boxProg = clamp(0.80 + ag.seed * 0.08, 0.77, 0.89);
          ag.targetX = defLeft ? boxProg * 100 : (1 - boxProg) * 100;
          ag.targetY = clamp(ag.baseY * 0.55 + 50 * 0.45 + ag.roamDy * 0.5, 25, 75);
          ag.sprintRatio = 0.84;
        } else if (ballProg < 0.36 && pulse < -0.25) {
          ag.intent = 'DROP_DEEP';
          const dropX = ownLines.midLineX - dir * 3.5;
          ag.targetX = clamp(dropX + ag.roamDx * 0.5, 18, 82);
          ag.targetY = clamp(ag.baseY * 0.58 + state.ball.y * 0.42 + ag.roamDy * 0.6, 15, 85);
          ag.sprintRatio = 0.58;
        } else {
          ag.intent = 'SUPPORT';
          // Anchor on midfield line / pocket between opponent's MID and DEF lines!
          const pocketX = (ownLines.midLineX * 0.55 + oppDefLineX * 0.45) - dir * 4.5 + relBaseOffset;
          ag.targetX = clamp(pocketX + ag.roamDx * 0.55, 18, 84);
          ag.targetY = clamp(
            ag.baseY * 0.68 + state.ball.y * 0.32 + ag.roamDy * 0.65,
            13,
            87
          );
          ag.sprintRatio = 0.62;
        }
        return;
      }

      // ATA (Strikers & Wingers): Structured attacking line — pin CBs, hold touchline width, time runs in behind!
      const isWideForward = ag.lane === 'TOP' || ag.lane === 'BOTTOM';
      if (ballProg > 0.73 && (ballOnTopFlank || ballOnBottomFlank)) {
        ag.intent = 'BOX_CRASH';
        const postSpotY =
          ag.lane === 'TOP'
            ? ballOnBottomFlank
              ? 38 // back-post arrival!
              : 33
            : ag.lane === 'BOTTOM'
            ? ballOnTopFlank
              ? 62 // back-post arrival!
              : 67
            : 50 + pulse * 5;
        const boxX = oppGoalX - dir * (7.5 + ag.seed * 6.0);
        ag.targetX = clamp(boxX, 6, 94);
        ag.targetY = clamp(postSpotY + ag.roamDy * 0.25, 27, 73);
        ag.sprintRatio = 0.92;
        return;
      }

      if (isWideForward) {
        if (isSameFlankAsBall && ballProg > 0.46 && pulse > 0.08) {
          // Cut diagonally inside into the half-space to clear touchline for overlapping LAT!
          ag.intent = 'CUT_INSIDE';
          ag.targetX = clamp(oppDefLineX + dir * 1.5, 8, 92);
          ag.targetY = ag.lane === 'TOP' ? 29 + Math.abs(ag.roamDy) * 0.35 : 71 - Math.abs(ag.roamDy) * 0.35;
          ag.sprintRatio = 0.85;
        } else if (state.counterAttackTimer > 0 || pulse > 0.32) {
          // Timed diagonal sprint in behind opponent fullback on the offside shoulder!
          ag.intent = 'RUN_BEHIND';
          ag.targetX = clamp(oppDefLineX + dir * 2.2, 8, 92);
          ag.targetY = ag.lane === 'TOP' ? 14 + Math.abs(ag.roamDy) * 0.4 : 86 - Math.abs(ag.roamDy) * 0.4;
          ag.sprintRatio = 0.90;
        } else {
          // Hold width right near the touchline to stretch opponent's back 4 & offer a diagonal switch!
          ag.intent = 'HOLD_WIDTH';
          const holdX = clamp(ownLines.attLineX * 0.55 + oppDefLineX * 0.45 - dir * 2.5, 12, 88);
          ag.targetX = holdX;
          ag.targetY = ag.lane === 'TOP' ? 11.5 : 88.5;
          ag.sprintRatio = 0.56;
        }
        return;
      }

      // Central Striker (CA / SA): stays right on the opponent CBs' shoulder (offside line) or checks short as pivô!
      if (state.counterAttackTimer > 0 || pulse > -0.18) {
        ag.intent = 'RUN_BEHIND';
        const shoulderOffset = state.counterAttackTimer > 0 ? 2.6 : 1.1 + Math.max(0, pulse) * 2.2;
        ag.targetX = clamp(oppDefLineX + dir * shoulderOffset, 7, 93);
        ag.targetY = clamp(ag.baseY * 0.72 + state.ball.y * 0.28 + ag.roamDy * 0.55, 24, 76);
        ag.sprintRatio = state.counterAttackTimer > 0 ? 0.96 : 0.86;
      } else {
        ag.intent = 'DROP_DEEP';
        ag.targetX = clamp(oppDefLineX - dir * 8.0 + ag.roamDx * 0.35, 16, 84);
        ag.targetY = clamp(ag.baseY * 0.65 + state.ball.y * 0.35 + ag.roamDy * 0.4, 26, 74);
        ag.sprintRatio = 0.64;
      }
      return;
    }

    // 1E. OUT OF POSSESSION — Disciplined 3-Line Compact Block, Basculação & Strict 1-Press + 1-Cover
    if (ag.id === state.presserId) {
      ag.intent = 'PRESS_BALL';
      const goalDx = ownGoalX - state.ball.x;
      const goalDy = 50 - state.ball.y;
      const gDist = Math.max(1, Math.hypot(goalDx, goalDy));
      ag.targetX = clamp(state.ball.x + (goalDx / gDist) * 1.75, 4.5, 95.5);
      ag.targetY = clamp(state.ball.y + (goalDy / gDist) * 1.75, 6.5, 93.5);
      ag.sprintRatio = 0.94;
      return;
    }

    if (ag.id === state.coverId) {
      // Single diagonal cover defender protects goal-side shadow & closes angled forward pass lane!
      ag.intent = 'COVER_BALL';
      const goalDx = ownGoalX - state.ball.x;
      const goalDy = 50 - state.ball.y;
      const gDist = Math.max(1, Math.hypot(goalDx, goalDy));
      const coverOffset = defProfile.pressCount >= 2 ? 6.8 : 9.2;
      const perpX = -goalDy / gDist;
      const perpY = goalDx / gDist;
      const sideSign = ag.baseY < state.ball.y ? -1 : 1;
      ag.targetX = clamp(state.ball.x + (goalDx / gDist) * coverOffset + perpX * sideSign * 4.2, 6, 94);
      ag.targetY = clamp(state.ball.y + (goalDy / gDist) * coverOffset + perpY * sideSign * 4.6, 9, 91);
      ag.sprintRatio = 0.72;
      return;
    }

    // Unified Lateral Basculação: fullbacks & wingers tuck decisively inside out of possession!
    const lateralShift = (ownLines.blockCenterY - 50) * 0.85;
    const widthCompression = ag.lane === 'TOP' || ag.lane === 'BOTTOM' ? 0.66 : 0.74;
    const compressedWidthY = 50 + (ag.baseY - 50) * widthCompression + lateralShift;
    const compactY = clamp(compressedWidthY + ag.roamDy * 0.14, 13, 87);

    // Helper: shift midfielder slightly onto the passing lane connecting the ball to the nearest opposing forward
    const findLaneShadowTarget = (baseX: number, baseY: number): { x: number; y: number } => {
      let closestThreat: LivePitchAgent | null = null;
      let bestThreatDist = 22;
      state.agents.forEach((opp) => {
        if (opp.team !== ag.team && !opp.isGk && opp.id !== state.ball.carrierId) {
          const d = Math.hypot(opp.x - baseX, opp.y - baseY);
          if (d < bestThreatDist) {
            bestThreatDist = d;
            closestThreat = opp;
          }
        }
      });
      if (!closestThreat) return { x: baseX, y: baseY };
      const t = closestThreat as LivePitchAgent;
      return {
        x: baseX * 0.62 + (state.ball.x * 0.35 + t.x * 0.65) * 0.38,
        y: baseY * 0.62 + (state.ball.y * 0.35 + t.y * 0.65) * 0.38,
      };
    };

    if (ag.role === 'ZAG' || ag.role === 'LAT') {
      // Only break the flat defensive line if an attacker is making a dangerous run inside or near the box!
      let trackedRunner: LivePitchAgent | null = null;
      let minRunDist = 9.5;
      state.agents.forEach((opp) => {
        if (
          opp.team !== ag.team &&
          !opp.isGk &&
          opp.id !== state.ball.carrierId &&
          (opp.intent === 'RUN_BEHIND' || opp.intent === 'BOX_CRASH')
        ) {
          const oppDistToOwnGoal = Math.abs(opp.x - ownGoalX);
          if (oppDistToOwnGoal < 30) {
            const d = Math.hypot(opp.x - ag.x, opp.y - ag.y);
            if (d < minRunDist) {
              minRunDist = d;
              trackedRunner = opp;
            }
          }
        }
      });

      if (trackedRunner) {
        const runner = trackedRunner as LivePitchAgent;
        ag.intent = 'TRACK_RUN';
        ag.targetX = clamp(runner.x - dir * 1.6, 5, 95);
        ag.targetY = clamp(runner.y + (50 - runner.y) * 0.08, 10, 90);
        ag.sprintRatio = 0.88;
      } else {
        // Crisp, real-world flat defensive line!
        ag.intent = 'HOLD_LINE';
        const lateralTuck =
          ag.role === 'LAT' && Math.abs(state.ball.y - ag.baseY) > 28
            ? (50 - ag.baseY) * 0.28 // Far-side fullback tucks inside to protect half-space/back post
            : 0;
        const latStepOut =
          ag.role === 'LAT' && Math.abs(state.ball.y - ag.baseY) < 20 ? dir * 2.0 : 0;
        ag.targetX = clamp(ownDefLineX + latStepOut + ag.roamDx * 0.14, 5.5, 94.5);
        ag.targetY = clamp(compactY + lateralTuck, 12, 88);
        ag.sprintRatio = 0.56;
      }
      return;
    }

    if (ag.role === 'VOL' || ag.role === 'MEI') {
      // Compact Midfield Line actively closing passing lanes between ball & opposing receivers!
      ag.intent = 'COVER_SHADOW';
      const roleStagger = ag.role === 'VOL' ? -dir * 2.0 : dir * 2.0;
      const rawX = clamp(ownLines.midLineX + roleStagger + ag.roamDx * 0.18, 10, 90);
      const rawY = clamp(compactY + (state.ball.y - compressedWidthY) * 0.14, 14, 86);
      const shadowed = findLaneShadowTarget(rawX, rawY);
      ag.targetX = clamp(shadowed.x, 10, 90);
      ag.targetY = clamp(shadowed.y, 13, 87);
      ag.sprintRatio = 0.62;
      return;
    }

    // Attacking Line (ATA) out of possession: wingers tuck inside, forwards screen CBs & wait for transition
    ag.intent = 'COVER_SHADOW';
    const rawAttX = clamp(ownLines.attLineX + ag.roamDx * 0.24, 16, 84);
    const attWidth = ag.lane === 'TOP' || ag.lane === 'BOTTOM' ? 0.64 : 0.78;
    const rawAttY = clamp(50 + (ag.baseY - 50) * attWidth + lateralShift * 0.75, 16, 84);
    const attShadow = findLaneShadowTarget(rawAttX, rawAttY);
    ag.targetX = clamp(attShadow.x, 16, 84);
    ag.targetY = clamp(attShadow.y, 15, 85);
    ag.sprintRatio = 0.52;
  });

  // Step 2: Integrate smooth velocity/inertia steering & pairwise player separation
  integrateAgentPhysics(state, dt, ctx);

  // Step 3: Step Ball Physics, Dribbling, Passing Decisions & Tackles/Interceptions
  stepBallAndDecisions(state, dt, ctx, homeProfile, awayProfile);
}

function integrateAgentPhysics(
  state: LiveEngineState,
  dt: number,
  _ctx: EngineStepContext
): void {
  // Reuse zero-allocation scratch arrays & Float32Array force accumulators
  _scratchAgents.length = 0;
  state.agents.forEach((ag) => {
    _scratchAgents.push(ag);
  });
  const count = _scratchAgents.length;
  for (let i = 0; i < count; i++) {
    _scratchSepFx[i] = 0;
    _scratchSepFy[i] = 0;
  }

  // Pairwise soft repulsion so players keep crisp spacing and never clump;
  // tighten spacing during set pieces, group-hug goal celebrations, and post-foul scuffles!
  const isSetPiecePhase =
    state.phase === 'CORNER_SEQUENCE' ||
    state.phase === 'FREEKICK_SEQUENCE' ||
    state.phase === 'THROWIN_SEQUENCE' ||
    state.phase === 'PENALTY_SEQUENCE';
  const isHugPhase = state.phase === 'GOAL_CELEBRATION';
  const isConfrontPhase = state.phase === 'CONFRONTATION_SEQUENCE';
  for (let i = 0; i < count; i++) {
    const a = _scratchAgents[i];
    if (a.isGk || a.intent === 'SET_PIECE') continue;
    for (let j = i + 1; j < count; j++) {
      const b = _scratchAgents[j];
      if (b.isGk || b.intent === 'SET_PIECE') continue;
      const sameTeam = a.team === b.team;
      const minSpacing = isHugPhase
        ? sameTeam
          ? 1.45
          : 2.2
        : isConfrontPhase
        ? 1.6
        : isSetPiecePhase
        ? sameTeam
          ? 2.2
          : 1.9
        : sameTeam
        ? 5.0
        : 2.5;
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const distSq = dx * dx + dy * dy;
      if (distSq < minSpacing * minSpacing) {
        const dist = Math.sqrt(distSq);
        const nx = dist > 0.01 ? dx / dist : Math.cos(a.seed * 6.28);
        const ny = dist > 0.01 ? dy / dist : Math.sin(a.seed * 6.28);
        const pushStrength = isHugPhase
          ? 2.1
          : isConfrontPhase
          ? 2.9
          : isSetPiecePhase
          ? 4.5
          : sameTeam
          ? 14.5
          : 8.2;
        const push = ((minSpacing - dist) / minSpacing) * pushStrength;
        _scratchSepFx[i] += nx * push;
        _scratchSepFy[i] += ny * push;
        _scratchSepFx[j] -= nx * push;
        _scratchSepFy[j] -= ny * push;
      }
    }
  }

  for (let i = 0; i < count; i++) {
    const ag = _scratchAgents[i];
    // Separated energy impact: matchStamina limits sustained pace; depleted sprintEnergy throttles explosive bursts!
    const staminaFactor = (0.78 + ag.matchStamina * 0.24) * (0.86 + ag.sprintEnergy * 0.14);
    const paceFactor = 0.84 + clamp(ag.pace - 55, 0, 44) * 0.0062;
    const rolePace =
      ag.role === 'LAT' || ag.role === 'ATA'
        ? 1.07
        : ag.role === 'MEI'
        ? 1.02
        : ag.isGk
        ? 0.94
        : 0.97;

    const effectiveSprint = ag.sprintEnergy > 0.08 ? ag.sprintRatio : Math.min(ag.sprintRatio, 0.52);
    const topSpeed = (9.4 + effectiveSprint * 8.1) * staminaFactor * paceFactor * rolePace;
    const dx = ag.targetX - ag.x;
    const dy = ag.targetY - ag.y;
    const dist = Math.hypot(dx, dy);

    // Smooth arrival behavior
    const arriveRadius =
      ag.intent === 'DRIBBLE' || ag.intent === 'RUN_BEHIND' || ag.intent === 'PRESS_BALL'
        ? 1.8
        : 4.2;
    const desiredSpeed = dist < arriveRadius ? topSpeed * (dist / arriveRadius) : topSpeed;

    const desiredVx = (dist > 0.05 ? (dx / dist) * desiredSpeed : 0) + _scratchSepFx[i];
    const desiredVy = (dist > 0.05 ? (dy / dist) * desiredSpeed : 0) + _scratchSepFy[i];

    // Progressive fatigue also lowers acceleration burst responsiveness
    const fatigueAccelMult = 1 - ag.fatigue * 0.26;
    const accelRate =
      ag.intent === 'DIVE_GK' ? 22 : (6.8 + ag.sprintRatio * 4.2) * fatigueAccelMult;
    const blend = 1 - Math.exp(-accelRate * dt);
    ag.vx += (desiredVx - ag.vx) * blend;
    ag.vy += (desiredVy - ag.vy) * blend;

    // Clamp velocity magnitude
    const currSpeed = Math.hypot(ag.vx, ag.vy);
    const hardCap = topSpeed * 1.25;
    if (currSpeed > hardCap) {
      ag.vx = (ag.vx / currSpeed) * hardCap;
      ag.vy = (ag.vy / currSpeed) * hardCap;
    }

    ag.x = clamp(ag.x + ag.vx * dt, ag.isGk ? 3.4 : 4.0, ag.isGk ? 96.6 : 96.0);
    ag.y = clamp(ag.y + ag.vy * dt, 5.2, 94.8);

    // Update facing direction
    if (currSpeed > 1.8) {
      const moveAngle = Math.atan2(ag.vy, ag.vx);
      let angleDiff = moveAngle - ag.heading;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
      ag.heading += angleDiff * clamp(dt * 11, 0, 1);
    } else {
      const ballAngle = Math.atan2(state.ball.y - ag.y, state.ball.x - ag.x);
      let angleDiff = ballAngle - ag.heading;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
      ag.heading += angleDiff * clamp(dt * 7, 0, 1);
    }

    ag.sprintRatio = clamp(currSpeed / 15.5, 0, 1);
  }
}

function stepBallAndDecisions(
  state: LiveEngineState,
  dt: number,
  ctx: EngineStepContext,
  homeProfile: ReturnType<typeof getTeamAggressionProfile>,
  awayProfile: ReturnType<typeof getTeamAggressionProfile>
): void {
  state.ball.decisionCooldown = Math.max(0, state.ball.decisionCooldown - dt);
  state.counterAttackTimer = Math.max(0, state.counterAttackTimer - dt);

  // Age pass-chain overlay segments smoothly so completed plays fade out naturally
  if (state.recentPasses.length > 0) {
    for (let i = 0; i < state.recentPasses.length; i++) {
      state.recentPasses[i].ageSec += dt;
    }
    if (state.recentPasses[0].ageSec > 5.8) {
      state.recentPasses = state.recentPasses.filter((seg) => seg.ageSec <= 5.8);
    }
  }

  const carrier = state.ball.carrierId ? state.agents.get(state.ball.carrierId) || null : null;

  // CASE A: Ball is currently at a player's feet (First Touch, Dribbling & Playmaking)
  if (carrier && state.phase === 'OPEN_PLAY') {
    state.ball.carrierHoldTime += dt;
    state.ball.lastTouchTeam = carrier.team;

    // Position ball slightly ahead of carrier's feet with subtle rhythmic dribble touches
    const touchOffset = 1.2 + Math.sin(state.clockSec * 10 + carrier.seed * 6) * 0.24;
    state.ball.x = clamp(carrier.x + Math.cos(carrier.heading) * touchOffset, 3.5, 96.5);
    state.ball.y = clamp(carrier.y + Math.sin(carrier.heading) * touchOffset, 4.8, 95.2);
    state.ball.vx = carrier.vx;
    state.ball.vy = carrier.vy;
    state.ball.z = 0;
    state.ball.vz = 0;

    // Append soft dribble breadcrumb if moved enough
    const lastTrail = state.ball.trail[state.ball.trail.length - 1];
    if (!lastTrail || Math.hypot(state.ball.x - lastTrail.x, state.ball.y - lastTrail.y) > 4.2) {
      state.ball.trail = [
        ...state.ball.trail.slice(-3),
        { x: state.ball.x, y: state.ball.y, z: 0 },
      ];
    }

    // Check for physical tackle / dispossession by close defender & count local crowding!
    let closestDef: LivePitchAgent | null = null;
    let closestDefDist = Infinity;
    let nearbyDefCount = 0;
    state.agents.forEach((opp) => {
      if (opp.team !== carrier.team && !opp.isGk) {
        const d = Math.hypot(opp.x - state.ball.x, opp.y - state.ball.y);
        if (d < closestDefDist) {
          closestDefDist = d;
          closestDef = opp;
        }
        if (d < 20) nearbyDefCount++;
      }
    });

    // Align smoothly with authoritative match possession bias
    const wantsTurnover = ctx.preferredPossession !== carrier.team;
    if (
      closestDef &&
      !carrier.isGk &&
      closestDefDist < (wantsTurnover ? 3.1 : 2.0) &&
      state.ball.carrierHoldTime > 0.30
    ) {
      const tackler = closestDef as LivePitchAgent;
      const tackleChance = wantsTurnover ? 0.56 : 0.16;
      if (Math.random() < tackleChance) {
        const tacklerDefLeft = tackler.team === 'home' ? ctx.homeDefendsLeft : !ctx.homeDefendsLeft;
        const tacklerProg = tacklerDefLeft ? tackler.x / 100 : (100 - tackler.x) / 100;
        state.ball.carrierId = tackler.id;
        state.ball.passFromId = null;
        state.ball.lastPasserId = null;
        state.ball.passTargetId = null;
        state.ball.passTargetPos = null;
        state.ball.passKind = null;
        state.ball.lastTouchTeam = tackler.team;
        state.ball.carrierHoldTime = 0;
        state.ball.decisionCooldown = 0.34;
        state.recentPasses = [];
        state.possessionPassCount = 0;
        if (tacklerProg > 0.22 && tacklerProg < 0.74) {
          // 4s–8s dynamic counter-attack window after winning the ball in midfield!
          state.counterAttackTimer = 4.5 + Math.random() * 3.0;
          state.buildUpPhase = 'CONTRA_ATAQUE';
        }
        return;
      }
    }

    // Decide whether carrier keeps carrying into space or executes a realistic football pass!
    const defLeft = carrier.team === 'home' ? ctx.homeDefendsLeft : !ctx.homeDefendsLeft;
    const dir = defLeft ? 1 : -1;
    const prof = carrier.team === 'home' ? homeProfile : awayProfile;
    const carrierProg = defLeft ? carrier.x / 100 : (100 - carrier.x) / 100;

    const underHeavyPressure = closestDefDist < 5.4;
    const quickComboReady =
      state.possessionPassCount >= 2 && carrierProg > 0.54 && prof.directness < 0.5;
    // Respect scanning / reading delay (0.18s..0.45s scaled by passing/OVR/fatigue)
    const minHold = carrier.isGk
      ? 0.36
      : underHeavyPressure
      ? Math.max(0.18, carrier.readDelay * 0.78)
      : quickComboReady
      ? Math.max(0.20, carrier.readDelay * 0.85)
      : Math.max(carrier.readDelay, 0.34);
    const maxHold = carrier.isGk
      ? 0.85
      : carrier.role === 'ZAG' || carrier.role === 'VOL'
      ? 1.02
      : carrier.role === 'ATA' || carrier.role === 'LAT'
      ? 1.52
      : 1.18;

    if (
      state.ball.decisionCooldown <= 0 &&
      (state.ball.carrierHoldTime >= maxHold ||
        (state.ball.carrierHoldTime >= minHold &&
          (underHeavyPressure || state.counterAttackTimer > 0 || Math.random() < 0.44)))
    ) {
      let bestTeammate: LivePitchAgent | null = null;
      let bestLeadX = 0;
      let bestLeadY = 0;
      let bestLoft = false;
      let bestKind: PassKind = 'SHORT';
      let bestScore = -Infinity;

      const ovrVisionBonus = clamp((carrier.overall - 68) / 25, 0, 1);

      state.agents.forEach((mate) => {
        if (mate.team !== carrier.team || mate.id === carrier.id) return;
        // Pass back to GK only during deep build-up under pressure (realistic recycling!)
        if (mate.isGk && (!underHeavyPressure || carrierProg > 0.36)) return;

        // Predict leading pass target based on teammate's movement & run type
        let leadX = mate.vx * 0.34;
        let leadY = mate.vy * 0.34;
        let isLofted = false;
        let passKind: PassKind = 'SHORT';

        if (mate.intent === 'RUN_BEHIND' || mate.intent === 'OVERLAP') {
          leadX += dir * (5.8 + mate.sprintRatio * 3.0);
        } else if (mate.intent === 'CUT_INSIDE') {
          leadX += dir * 3.8;
          leadY += (50 - mate.y) * 0.08;
        } else if (mate.intent === 'BOX_CRASH') {
          leadX += dir * 3.2;
        }

        const tx = clamp(mate.x + leadX, 5, 95);
        const ty = clamp(mate.y + leadY, 7, 93);
        const passDist = Math.hypot(tx - carrier.x, ty - carrier.y);
        if (passDist < 5.5 || passDist > 58) return;

        // Evaluate receiver freedom & passing-lane obstruction
        let minOppToTarget = Infinity;
        let laneBlockedPenalty = 0;
        const pdx = tx - carrier.x;
        const pdy = ty - carrier.y;
        const pLenSq = pdx * pdx + pdy * pdy;

        state.agents.forEach((opp) => {
          if (opp.team === carrier.team) return;
          const dTarget = Math.hypot(opp.x - tx, opp.y - ty);
          if (dTarget < minOppToTarget) minOppToTarget = dTarget;

          const proj = clamp(
            ((opp.x - carrier.x) * pdx + (opp.y - carrier.y) * pdy) / pLenSq,
            0.08,
            0.92
          );
          const lx = carrier.x + proj * pdx;
          const ly = carrier.y + proj * pdy;
          const laneDist = Math.hypot(opp.x - lx, opp.y - ly);
          if (laneDist < 3.6) {
            laneBlockedPenalty += (3.6 - laneDist) * 12.5;
          }
        });

        const mateProg = defLeft ? tx / 100 : (100 - tx) / 100;
        const forwardGain = (mateProg - carrierProg) * 100;

        // Classify authentic football play pattern!
        const isWideCarrier = carrier.y < 24 || carrier.y > 76;
        const isCutback =
          carrierProg > 0.74 &&
          isWideCarrier &&
          mateProg >= 0.68 &&
          mateProg <= carrierProg + 0.03 &&
          ty >= 30 &&
          ty <= 70 &&
          passDist <= 28;

        const isCross =
          !isCutback &&
          carrierProg > 0.72 &&
          (isWideCarrier || prof.crossTendency > 0.6) &&
          mateProg > 0.78 &&
          ty > 26 &&
          ty < 74;

        const isSwitchOfPlay =
          Math.abs(ty - carrier.y) > 34 && passDist > 26 && !isCross;

        const isOneTwo =
          mate.id === state.ball.lastPasserId &&
          forwardGain > 4.5 &&
          passDist >= 6 &&
          passDist <= 22 &&
          minOppToTarget > 4.5;

        const isThroughBall =
          !isCross &&
          !isSwitchOfPlay &&
          forwardGain > 11 &&
          (mate.intent === 'RUN_BEHIND' ||
            mate.intent === 'OVERLAP' ||
            mate.intent === 'CUT_INSIDE') &&
          mateProg > 0.56;

        if (isCross) {
          passKind = 'CROSS';
          isLofted = true;
          laneBlockedPenalty *= 0.22;
        } else if (isCutback) {
          passKind = 'CUTBACK';
        } else if (isSwitchOfPlay) {
          passKind = 'SWITCH';
          isLofted = true;
          laneBlockedPenalty *= 0.24;
        } else if (isOneTwo) {
          passKind = 'ONE_TWO';
        } else if (isThroughBall) {
          passKind = 'THROUGH';
          // Elite playmakers occasionally chip a through-ball over the backline if lane is slightly tight
          if (laneBlockedPenalty > 10 && passDist > 18 && ovrVisionBonus > 0.4) {
            isLofted = true;
            laneBlockedPenalty *= 0.35;
          }
        } else if (prof.directness > 0.68 && passDist > 28) {
          passKind = 'LONG';
          isLofted = true;
          laneBlockedPenalty *= 0.28;
        } else {
          passKind = 'SHORT';
        }

        const directBoost = state.counterAttackTimer > 0 ? 0.42 : 0;
        let score =
          forwardGain * (0.58 + (prof.directness + directBoost) * 0.72) +
          Math.min(minOppToTarget, 17) * 2.05 -
          laneBlockedPenalty;

        // Prevent aimless ping-pong straight back to the previous passer unless it's a progressive 1-2 wall pass!
        if (mate.id === state.ball.lastPasserId && !isOneTwo && !underHeavyPressure) {
          score -= 14;
        }
        if (isOneTwo) {
          score += 14 + ovrVisionBonus * 5;
        }

        // Calm Build-Up from the Back (Saída de Bola): CBs & GK prefer clean short passes to CB/LAT/VOL
        if (carrierProg < 0.32 && prof.directness < 0.65 && state.counterAttackTimer <= 0) {
          if (passDist >= 8 && passDist <= 24 && laneBlockedPenalty < 6 && forwardGain >= -4 && forwardGain <= 20) {
            score += 11;
          }
          if (mate.role === 'VOL' || mate.role === 'LAT' || mate.role === 'ZAG') {
            score += 5;
          }
        }

        // Safe recycling back-pass through CB/DM when pressed or when forward lanes are clogged!
        if (forwardGain <= 2 && minOppToTarget > 8.5 && laneBlockedPenalty < 5) {
          if (underHeavyPressure) {
            score += mate.role === 'ZAG' || mate.role === 'VOL' ? 18 : 13;
          } else if (mate.role === 'ZAG' || mate.role === 'VOL') {
            score += 6;
          }
        }

        // Short-passing triangles & rhythm
        if (prof.directness < 0.38 && passDist >= 8 && passDist <= 21 && laneBlockedPenalty < 5) {
          score += 10;
        }

        // Crowded flank -> reward realistic diagonal Wing Switch (Virada de Jogo)!
        if (isSwitchOfPlay && minOppToTarget > 10) {
          score += nearbyDefCount >= 3 ? 18 + ovrVisionBonus * 6 : 9;
        }

        // Reward incisive through-balls into runners in behind!
        if (isThroughBall) {
          score += 14 + ovrVisionBonus * 7 + (state.counterAttackTimer > 0 ? 9 : 0);
        }

        // Reward dangerous byline cutbacks & whipped crosses in the final third!
        if (isCutback && minOppToTarget > 5.5) {
          score += 17;
        }
        if (isCross) {
          score += 13 * (0.65 + prof.crossTendency);
        }

        // Subtle organic variation so teams don't repeat identical robotic loops
        score += (Math.random() - 0.5) * 7.5;

        if (score > bestScore) {
          bestScore = score;
          bestTeammate = mate;
          bestLeadX = leadX;
          bestLeadY = leadY;
          bestLoft = isLofted;
          bestKind = passKind;
        }
      });

      // Explicit 4-option contextual utility scoring: Safe Pass, Vertical Pass, Dribble Space, Shot!
      const oppGoalX = defLeft ? 96.5 : 3.5;
      const distToGoal = Math.hypot(oppGoalX - carrier.x, 50 - carrier.y);
      const ovrBonus = clamp((carrier.overall - 65) / 30, 0, 1);
      const shootBonus = clamp((carrier.shooting - 65) / 30, 0, 1);
      const shotBlockers = distToGoal < 30 ? countShotBlockers(state, carrier, oppGoalX, 50) : 0;
      const absAngleY = Math.abs(carrier.y - 50);
      const outsideBoxPenalty = distToGoal > 19 ? (distToGoal - 19) * 2.1 : 0;
      const narrowAnglePenalty = absAngleY > 15 ? (absAngleY - 15) * 1.35 : 0;
      const blockerPenalty = shotBlockers * 16;

      const dribbleUtility =
        !carrier.isGk && closestDefDist > 4.6
          ? 14 + ovrBonus * 8 + (carrier.role === 'ATA' || carrier.role === 'LAT' ? 8 : 0) - carrier.fatigue * 6
          : -10;
      const takeOnUtility =
        !carrier.isGk && closestDefDist >= 2.8 && closestDefDist < 5.6 && carrierProg > 0.55
          ? 10 + ovrBonus * 14 - nearbyDefCount * 3.5 - carrier.fatigue * 7
          : -15;
      const shotUtility =
        !carrier.isGk && distToGoal < 26 && absAngleY < 24 && state.setPieceCooldown <= 0
          ? 18 +
            (26 - distToGoal) * 1.05 +
            shootBonus * 10 -
            outsideBoxPenalty -
            narrowAnglePenalty -
            blockerPenalty -
            (underHeavyPressure ? 9 : 0) -
            carrier.fatigue * 5
          : -99;

      if (shotUtility > bestScore && shotUtility > dribbleUtility && Math.random() < 0.24) {
        const goalTargetY = 44.5 + Math.random() * 11;
        launchShotBall(
          state,
          carrier.x,
          carrier.y,
          oppGoalX,
          goalTargetY,
          carrier.team,
          false,
          0.22,
          carrier,
          defLeft,
          ctx.minute
        );
        state.phase = 'SHOT_SEQUENCE';
        state.phaseTimer = 0.62;
        state.setPieceCooldown = 5.0;
      } else if (bestTeammate && bestScore >= Math.max(dribbleUtility, takeOnUtility) - 2) {
        executePass(state, carrier, bestTeammate, bestLeadX, bestLeadY, bestLoft, ctx, bestKind);
      } else if (takeOnUtility > dribbleUtility) {
        // Burst past marker (short dribble touch into space)
        carrier.sprintRatio = 0.92;
        carrier.targetX = clamp(carrier.x + dir * 7.5, 5, 95);
        carrier.targetY = clamp(carrier.y + (carrier.y < 50 ? 5.5 : -5.5), 7, 93);
        state.ball.decisionCooldown = 0.32;
      } else {
        state.ball.decisionCooldown = 0.28;
      }
    }
    return;
  }

  // CASE B: Ball is free / in flight (Pass, Cross, Shot, Rebound)
  state.ball.x += state.ball.vx * dt;
  state.ball.y += state.ball.vy * dt;

  // Gentle lateral curve / spin effect on lofted crosses, switches, and shots
  if (state.ball.spin !== 0 && (state.ball.z > 0.08 || state.phase === 'SHOT_SEQUENCE')) {
    const speedMag = Math.hypot(state.ball.vx, state.ball.vy);
    if (speedMag > 6) {
      const perpX = -state.ball.vy / speedMag;
      const perpY = state.ball.vx / speedMag;
      const curveAccel = state.ball.spin * 6.5;
      state.ball.vx += perpX * curveAccel * dt;
      state.ball.vy += perpY * curveAccel * dt;
    }
    state.ball.spin *= Math.pow(0.42, dt);
  }

  // Vertical arc physics for lofted balls (calibrated gravity, bounce restitution & wet grass skid)
  if (state.ball.z > 0 || state.ball.vz !== 0) {
    state.ball.z += state.ball.vz * dt;
    state.ball.vz -= 6.2 * dt;
    if (state.ball.z <= 0) {
      state.ball.z = 0;
      const restitution = ctx.isWetPitch ? 0.37 : 0.28;
      state.ball.vz = Math.abs(state.ball.vz) > 1.05 ? Math.abs(state.ball.vz) * restitution : 0;
      if (ctx.isWetPitch) {
        // Wet turf skids noticeably faster on bounce
        state.ball.vx *= 1.04;
        state.ball.vy *= 1.04;
      } else {
        state.ball.vx *= 0.94;
        state.ball.vy *= 0.94;
      }
    }
  }

  // Realistic defender deflections/blocks & live goalpost/keeper rebounds inside the penalty box!
  if (state.phase === 'SHOT_SEQUENCE' && !state.ball.reboundHandled) {
    const nearLeftGoal = state.ball.x <= 4.3 && state.ball.vx < 0;
    const nearRightGoal = state.ball.x >= 95.7 && state.ball.vx > 0;
    if ((nearLeftGoal || nearRightGoal) && state.ball.y >= 40 && state.ball.y <= 60) {
      const hitPost = Math.abs(state.ball.y - 42) < 2.2 || Math.abs(state.ball.y - 58) < 2.2;
      state.ball.vx *= hitPost ? -0.62 : -0.44;
      state.ball.vy += (Math.random() - 0.5) * 20;
      state.ball.vz = hitPost ? 1.55 : 0.9;
      state.ball.spin = (Math.random() - 0.5) * 0.65;
      state.ball.reboundHandled = true;
      state.phase = 'OPEN_PLAY';
      state.ball.decisionCooldown = 0.2;
    } else if (state.ball.z < 0.55) {
      // Check for defender deflecting/blocking an incoming shot inside the box
      const defTeamShot: TeamSide = state.ball.lastTouchTeam === 'home' ? 'away' : 'home';
      let deflected = false;
      state.agents.forEach((opp) => {
        if (deflected || opp.team !== defTeamShot || opp.isGk) return;
        const d = Math.hypot(opp.x - state.ball.x, opp.y - state.ball.y);
        if (d < 2.0 && Math.random() < 0.34) {
          deflected = true;
          state.ball.vx = -state.ball.vx * 0.38 + (Math.random() - 0.5) * 18;
          state.ball.vy = state.ball.vy * 0.32 + (Math.random() - 0.5) * 22;
          state.ball.vz = 0.65 + Math.random() * 0.55;
          state.ball.spin = (Math.random() - 0.5) * 0.7;
          state.ball.lastTouchTeam = defTeamShot;
          state.ball.reboundHandled = true;
          state.phase = 'OPEN_PLAY';
          state.ball.decisionCooldown = 0.22;
          spawnPitchEffect(state, 'TACKLE_DUST', state.ball.x, state.ball.y, 0.38, '#e2e8f0');
        }
      });
    }
  }

  // Natural turf friction (wet grass skids noticeably faster!)
  const groundDrag = ctx.isWetPitch ? 0.38 : 0.24;
  const drag = state.phase === 'SHOT_SEQUENCE' ? 0.58 : state.ball.z > 0.1 ? 0.88 : groundDrag;
  state.ball.vx *= Math.pow(drag, dt);
  state.ball.vy *= Math.pow(drag, dt);

  // Real Pitch Boundary Detection: Touchlines (Throw-In) & Goal Lines (Corner / Goal Kick)!
  if (state.phase === 'OPEN_PLAY') {
    const crossedTopOrBottom = state.ball.y < 4.4 || state.ball.y > 95.6;
    if (crossedTopOrBottom) {
      const outY = state.ball.y < 50 ? 4.3 : 95.7;
      const outX = clamp(state.ball.x, 9, 91);
      if (state.setPieceCooldown <= 0) {
        const awardedTeam: TeamSide = state.ball.lastTouchTeam === 'home' ? 'away' : 'home';
        const taker = resolveTakerAgent(state, awardedTeam, null, outX, outY, true);
        stageInteractiveSetPiece(
          state,
          {
            id: `throwin_${Math.round(state.clockSec * 100)}`,
            kind: 'THROWIN',
            attackingTeam: awardedTeam,
            spotX: outX,
            spotY: outY,
            takerId: taker?.id || null,
            waitingForUser: false,
          },
          ctx.homeDefendsLeft
        );
        state.setPieceCooldown = 5.5;
        ctx.onPitchRestart?.({
          kind: 'THROWIN',
          awardedTeam,
          spotX: outX,
          spotY: outY,
          playerId: taker?.id,
        });
        return;
      }
      state.ball.y = clamp(state.ball.y, 4.5, 95.5);
      state.ball.vy *= -0.35;
    }

    const crossedLeftOrRight = state.ball.x < 3.5 || state.ball.x > 96.5;
    if (crossedLeftOrRight) {
      const isRightEnd = state.ball.x > 50;
      const defendingTeamAtEnd: TeamSide = isRightEnd
        ? ctx.homeDefendsLeft
          ? 'away'
          : 'home'
        : ctx.homeDefendsLeft
        ? 'home'
        : 'away';
      const attackingTeamAtEnd: TeamSide = defendingTeamAtEnd === 'home' ? 'away' : 'home';
      const outsidePosts = state.ball.y < 41 || state.ball.y > 59;

      if (outsidePosts && state.setPieceCooldown <= 0) {
        if (state.ball.lastTouchTeam === defendingTeamAtEnd) {
          // Deflected behind by defender -> CORNER KICK at THAT exact end!
          const cornerX = isRightEnd ? 96.2 : 3.8;
          const cornerY = state.ball.y < 50 ? 5.0 : 95.0;
          const prefCornerTaker =
            attackingTeamAtEnd === 'home' ? ctx.homeCornerTakerId : ctx.awayCornerTakerId;
          const taker = resolveTakerAgent(state, attackingTeamAtEnd, prefCornerTaker, cornerX, cornerY);
          stageInteractiveSetPiece(
            state,
            {
              id: `corner_${Math.round(state.clockSec * 100)}`,
              kind: 'CORNER',
              attackingTeam: attackingTeamAtEnd,
              spotX: cornerX,
              spotY: cornerY,
              takerId: taker?.id || null,
              waitingForUser: false,
            },
            ctx.homeDefendsLeft
          );
          state.setPieceCooldown = 6.5;
          ctx.onPitchRestart?.({
            kind: 'CORNER',
            awardedTeam: attackingTeamAtEnd,
            spotX: cornerX,
            spotY: cornerY,
            playerId: taker?.id,
          });
          return;
        }

        // Last touched by attacking team -> genuine GOAL KICK (Tiro de Meta) from that exact 6-yard box!
        const gk = stageGoalKickRestart(
          state,
          defendingTeamAtEnd,
          isRightEnd,
          state.ball.y,
          ctx.homeDefendsLeft
        );
        ctx.onPitchRestart?.({
          kind: 'GOAL_KICK',
          awardedTeam: defendingTeamAtEnd,
          spotX: state.ball.x,
          spotY: state.ball.y,
          playerId: gk?.id,
        });
        return;
      }

      state.ball.x = clamp(state.ball.x, 3.6, 96.4);
      state.ball.vx *= -0.35;
    }
  } else {
    state.ball.x = clamp(state.ball.x, 1.5, 98.5);
    state.ball.y = clamp(state.ball.y, 4.0, 96.0);
  }

  // Append smooth flight trail point in-place (zero array allocations)
  const lastTrail = state.ball.trail[state.ball.trail.length - 1];
  if (!lastTrail || Math.hypot(state.ball.x - lastTrail.x, state.ball.y - lastTrail.y) > 3.5) {
    pushBallTrailPoint(
      state.ball.trail,
      state.ball.x,
      state.ball.y,
      state.ball.z,
      state.phase === 'SHOT_SEQUENCE',
      5
    );
  }

  // Check if a player controls/intercepts the ball! (Height-gated, 50/50 duels by physical & reach, first-touch error!)
  if (state.phase === 'OPEN_PLAY' && state.ball.z < 0.62) {
    const candidates: Array<{ ag: LivePitchAgent; dist: number; duelScore: number }> = [];

    state.agents.forEach((ag) => {
      // Passer doesn't immediately re-collect their own pass in the first 0.2s
      if (ag.id === state.ball.passFromId && state.ball.decisionCooldown > 0.04) return;
      const isExpectedTarget = ag.id === state.ball.passTargetId;
      if (!isExpectedTarget && ag.reactionTimer > 0) return;

      const controlRadius = isExpectedTarget
        ? 2.85
        : ag.isGk
        ? 3.1
        : ag.team === ctx.preferredPossession
        ? 2.25
        : 1.85;
      const d = Math.hypot(ag.x - state.ball.x, ag.y - state.ball.y);
      if (d <= controlRadius) {
        // Resolve contested 50/50 balls using body strength (physical), reach, stamina & touch anticipation
        const bodyFactor = ag.physical * 0.38 + (isExpectedTarget ? 14 : 0) + ag.matchStamina * 12;
        const reachScore = (controlRadius - d) * 18;
        const duelScore = bodyFactor + reachScore + (Math.random() - 0.5) * 14;
        candidates.push({ ag, dist: d, duelScore });
      }
    });

    // If ball rolled nearly to a stop with nobody in control, nearest player sprints & collects it
    const ballSpeed = Math.hypot(state.ball.vx, state.ball.vy);
    if (candidates.length === 0 && ballSpeed < 3.5) {
      let closestAny: LivePitchAgent | null = null;
      let minAnyDist = Infinity;
      state.agents.forEach((ag) => {
        const d = Math.hypot(ag.x - state.ball.x, ag.y - state.ball.y);
        if (d < minAnyDist) {
          minAnyDist = d;
          closestAny = ag;
        }
      });
      if (closestAny) {
        const collector = closestAny as LivePitchAgent;
        collector.targetX = state.ball.x;
        collector.targetY = state.ball.y;
        collector.sprintRatio = 0.92;
        if (minAnyDist < 2.9) {
          candidates.push({ ag: collector, dist: minAnyDist, duelScore: 100 });
        }
      }
    }

    if (candidates.length > 0) {
      candidates.sort((a, b) => b.duelScore - a.duelScore);
      const ctrl = candidates[0].ag;
      const isContested = candidates.length > 1 && candidates[1].ag.team !== ctrl.team;
      const isInterception = ctrl.team !== state.ball.lastTouchTeam;
      if (!isInterception && state.ball.passFromId) {
        if (ctrl.team === 'home') state.liveStats.homePassesOk += 1;
        else state.liveStats.awayPassesOk += 1;
      }

      // Compute nearest opponent pressure for realistic first-touch ("toque de domínio") control error!
      let nearestOppDist = Infinity;
      state.agents.forEach((opp) => {
        if (opp.team !== ctrl.team && !opp.isGk) {
          const d = Math.hypot(opp.x - state.ball.x, opp.y - state.ball.y);
          if (d < nearestOppDist) nearestOppDist = d;
        }
      });
      const wasFastPass = ballSpeed > 28 || state.ball.z > 0.2;
      const underCloseMark = nearestOppDist < 4.5;
      const controlRating = clamp(ctrl.passing * 0.6 + ctrl.overall * 0.4, 50, 96);
      const touchMissChance =
        !ctrl.isGk && (wasFastPass || underCloseMark || isContested)
          ? clamp(
              ((100 - controlRating) / 145) *
                (underCloseMark ? 1.4 : 0.7) *
                (wasFastPass ? 1.3 : 0.85) *
                (1 + ctrl.fatigue * 0.55) *
                (ctx.minute >= 65 ? 1.2 : 1),
              0.01,
              0.24
            )
          : 0;

      if (touchMissChance > 0 && Math.random() < touchMissChance) {
        // Heavy first touch! Ball bounces slightly ahead into contested space instead of sticking to feet
        const pushAngle = Math.atan2(state.ball.vy || Math.sin(ctrl.heading), state.ball.vx || Math.cos(ctrl.heading)) + (Math.random() - 0.5) * 0.85;
        const knockSpeed = 6.5 + Math.random() * 6.5;
        state.ball.carrierId = null;
        state.ball.passFromId = ctrl.id;
        state.ball.passTargetId = null;
        state.ball.passTargetPos = null;
        state.ball.vx = Math.cos(pushAngle) * knockSpeed;
        state.ball.vy = Math.sin(pushAngle) * knockSpeed;
        state.ball.z = 0.08;
        state.ball.vz = 0.45;
        state.ball.lastTouchTeam = ctrl.team;
        state.ball.decisionCooldown = 0.22;
        ctrl.reactionTimer = 0.22;
        spawnPitchEffect(state, 'TACKLE_DUST', state.ball.x, state.ball.y, 0.34, '#cbd5e1');
        return;
      }

      ctrl.readDelay = computeReadingDelaySec(ctrl, ctx.minute);
      state.ball.carrierId = ctrl.id;
      state.ball.passFromId = null;
      state.ball.passTargetId = null;
      state.ball.passTargetPos = null;
      state.ball.passKind = null;
      state.ball.spin = 0;
      state.ball.reboundHandled = false;
      state.ball.lastTouchTeam = ctrl.team;
      state.ball.carrierHoldTime = 0;
      state.ball.decisionCooldown = isInterception ? Math.max(0.24, ctrl.readDelay) : ctrl.readDelay;
      state.ball.z = 0;
      state.ball.vz = 0;

      if (isInterception || isContested) {
        spawnPitchEffect(state, 'TACKLE_DUST', state.ball.x, state.ball.y, 0.42, '#cbd5e1');
        // Assign realistic human reaction delay to nearby opponents caught in transition
        state.agents.forEach((ag) => {
          if (ag.team !== ctrl.team) {
            ag.reactionTimer = humanReactionDelaySec(ag.overall, ag.fatigue);
          }
        });
        const defLeft = ctrl.team === 'home' ? ctx.homeDefendsLeft : !ctx.homeDefendsLeft;
        const ctrlProg = defLeft ? ctrl.x / 100 : (100 - ctrl.x) / 100;
        state.ball.lastPasserId = null;
        state.recentPasses.length = 0;
        state.possessionPassCount = 0;
        if (ctrlProg > 0.22 && ctrlProg < 0.74) {
          // 4s–8s rapid transition window after winning possession in midfield!
          state.counterAttackTimer = 4.5 + Math.random() * 3.0;
          state.buildUpPhase = 'CONTRA_ATAQUE';
        }
      }
    }
  }
}
