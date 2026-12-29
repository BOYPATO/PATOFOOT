import { Club, MatchWeatherProfile, Player } from '../types/game';
import { getPlayerShortName } from './matchPitchLayout';
import {
  LiveEngineState,
  LivePitchAgent,
  SetPieceDecisionId,
  TeamSide,
} from './liveMatchMovementEngine';
import { PitchSponsorBoard } from './sponsorEngine';

export interface KitPalette {
  fill: string;
  border: string;
  text: string;
}

export interface CachedPlayerVisual {
  id: string;
  team: TeamSide;
  numberStr: string;
  shortName: string;
  roleAbbr: string;
  carrierLabel: string;
  fill: string;
  border: string;
  text: string;
  isGk: boolean;
}

export interface PitchStaticCache {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  dpr: number;
  key: string;
}

export interface RenderPitchFrameOptions {
  ctx: CanvasRenderingContext2D;
  staticCache: PitchStaticCache;
  state: LiveEngineState;
  alpha: number; // 0..1 interpolation factor between fixed ticks
  nowSec: number;
  width: number;
  height: number;
  homeClub: Club;
  awayClub: Club;
  homeKit: KitPalette;
  awayKit: KitPalette;
  homeStarters: Player[];
  awayStarters: Player[];
  visualCache: Map<string, CachedPlayerVisual>;
  sponsorBoards: PitchSponsorBoard[];
  homeDefendsLeft: boolean;
  isHalftime: boolean;
  isFinished: boolean;
  showSectorOverlay: boolean;
  showFormationLines: boolean;
  sectorPercentages: {
    homeThirdPct: number;
    midThirdPct: number;
    awayThirdPct: number;
  };
  yellowCardPlayerIds: Set<string>;
  redCardPlayerIds: Set<string>;
  goalScorerPlayerIds: Set<string>;
  homeCaptainId?: string;
  awayCaptainId?: string;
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
  hoveredSetPieceOption?: SetPieceDecisionId | null;
  showTrophyCeremony: boolean;
  championTeamId: string | null;
  tunnelAnim: 'NONE' | 'ENTER' | 'EXIT';
  tunnelProgress: number; // 0..1
}

// Reusable scratch arrays for zero-allocation tactical line drawing
const _homeDefPts: LivePitchAgent[] = [];
const _homeMidPts: LivePitchAgent[] = [];
const _homeAttPts: LivePitchAgent[] = [];
const _awayDefPts: LivePitchAgent[] = [];
const _awayMidPts: LivePitchAgent[] = [];
const _awayAttPts: LivePitchAgent[] = [];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = b - a;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

export function buildPlayerVisualCache(
  homeStarters: Player[],
  awayStarters: Player[],
  homeKit: KitPalette,
  awayKit: KitPalette
): Map<string, CachedPlayerVisual> {
  const map = new Map<string, CachedPlayerVisual>();
  const addTeam = (list: Player[], team: TeamSide, kit: KitPalette) => {
    const gkFill = team === 'home' ? '#eab308' : '#06b6d4';
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      const isGk = p.position === 'GK' || p.detailedRole === 'GOL';
      const shortName = getPlayerShortName(p);
      const roleAbbr = (p.detailedRole || p.position || '').slice(0, 2).toUpperCase();
      const numberStr = String(p.squadNumber ?? i + 1);
      map.set(p.id, {
        id: p.id,
        team,
        numberStr,
        shortName,
        roleAbbr,
        carrierLabel: `${numberStr} · ${shortName} · ${roleAbbr}`,
        fill: isGk ? gkFill : kit.fill,
        border: isGk ? '#ffffff' : kit.border,
        text: isGk ? '#090d16' : kit.text,
        isGk,
      });
    }
  };
  addTeam(homeStarters, 'home', homeKit);
  addTeam(awayStarters, 'away', awayKit);
  return map;
}

/**
 * Pre-renders the entire static stadium pitch (grass stripes, vignette, FIFA lines,
 * penalty boxes, goal nets, dugouts, and players tunnel) to an offscreen canvas ONCE.
 * Rebuilt only when the viewport resizes or kit/weather changes.
 */
export function buildPitchOffscreenCanvas(
  width: number,
  height: number,
  dpr: number,
  homeKit: KitPalette,
  awayKit: KitPalette,
  weather?: MatchWeatherProfile | null
): PitchStaticCache {
  const safeW = Math.max(320, Math.round(width));
  const safeH = Math.max(160, Math.round(height));
  const safeDpr = Math.min(2, Math.max(1, dpr || 1));

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(safeW * safeDpr);
  canvas.height = Math.round(safeH * safeDpr);

  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.setTransform(safeDpr, 0, 0, safeDpr, 0, 0);
    const sx = safeW / 100;
    const sy = safeH / 100;

    // 1. Base Turf & Stadium Apron
    const isNight = weather?.type === 'NOITE_PERFEITA';
    const isRain = weather?.type === 'CHUVA_FORTE';
    ctx.fillStyle = isNight ? '#1b4718' : isRain ? '#1f4f1c' : '#26611e';
    ctx.fillRect(0, 0, safeW, safeH);

    // Subtle darker apron border behind LED boards
    ctx.fillStyle = '#0c1610';
    ctx.fillRect(0, 0, safeW, sy * 3.8);
    ctx.fillRect(0, sy * 96.2, safeW, sy * 3.8);
    ctx.fillRect(0, 0, sx * 2.4, safeH);
    ctx.fillRect(sx * 97.6, 0, sx * 2.4, safeH);

    // 2. Alternating Mown Grass Stripes (14 stripes inside playing surface)
    const pitchX = sx * 3;
    const pitchY = sy * 4;
    const pitchW = sx * 94;
    const pitchH = sy * 92;
    const stripeCount = 14;
    const stripeW = pitchW / stripeCount;
    for (let i = 0; i < stripeCount; i++) {
      ctx.fillStyle =
        i % 2 === 0 ? 'rgba(255, 255, 255, 0.052)' : 'rgba(0, 0, 0, 0.072)';
      ctx.fillRect(pitchX + i * stripeW, pitchY, stripeW + 0.5, pitchH);
    }

    // 3. Radial Broadcast Lighting Vignette
    const vig = ctx.createRadialGradient(
      safeW * 0.5,
      safeH * 0.48,
      safeW * 0.08,
      safeW * 0.5,
      safeH * 0.5,
      safeW * 0.62
    );
    vig.addColorStop(0, isNight ? 'rgba(120, 210, 90, 0.24)' : 'rgba(96, 194, 58, 0.30)');
    vig.addColorStop(1, 'rgba(14, 38, 12, 0.55)');
    ctx.fillStyle = vig;
    ctx.fillRect(pitchX, pitchY, pitchW, pitchH);

    // 4. Crisp FIFA Pitch Markings
    const lw = Math.max(1.2, Math.min(2.4, safeW / 440));
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Outer touchline & goal lines
    ctx.strokeRect(pitchX, pitchY, pitchW, pitchH);

    // Halfway line
    ctx.beginPath();
    ctx.moveTo(sx * 50, pitchY);
    ctx.lineTo(sx * 50, pitchY + pitchH);
    ctx.stroke();

    // Center circle & spot (use average radius scaled cleanly with aspect)
    const centerR = Math.min(sx * 7.2, sy * 14.4);
    ctx.beginPath();
    ctx.arc(sx * 50, sy * 50, centerR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.arc(sx * 50, sy * 50, lw * 1.65, 0, Math.PI * 2);
    ctx.fill();

    // Secondary soft white for internal boxes
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.55)';
    ctx.lineWidth = lw * 0.92;

    // Left & Right 18-yard penalty areas
    ctx.strokeRect(sx * 3, sy * 22, sx * 15, sy * 56);
    ctx.strokeRect(sx * 82, sy * 22, sx * 15, sy * 56);

    // Left & Right 6-yard boxes
    ctx.strokeRect(sx * 3, sy * 36.4, sx * 5.4, sy * 27.2);
    ctx.strokeRect(sx * 91.6, sy * 36.4, sx * 5.4, sy * 27.2);

    // Penalty spots
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(sx * 13, sy * 50, lw * 1.3, 0, Math.PI * 2);
    ctx.arc(sx * 87, sy * 50, lw * 1.3, 0, Math.PI * 2);
    ctx.fill();

    // Penalty D-arcs
    const dArcR = Math.min(sx * 6.5, sy * 13);
    ctx.beginPath();
    ctx.arc(sx * 13, sy * 50, dArcR, -Math.acos(5 / 6.5), Math.acos(5 / 6.5));
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(sx * 87, sy * 50, dArcR, Math.PI - Math.acos(5 / 6.5), Math.PI + Math.acos(5 / 6.5));
    ctx.stroke();

    // Corner arcs
    const cR = Math.min(sx * 1.5, sy * 3.0);
    ctx.beginPath();
    ctx.arc(sx * 3, sy * 4, cR, 0, Math.PI * 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(sx * 97, sy * 4, cR, Math.PI * 0.5, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(sx * 3, sy * 96, cR, -Math.PI * 0.5, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(sx * 97, sy * 96, cR, Math.PI, Math.PI * 1.5);
    ctx.stroke();

    // 5. Left & Right Goal Nets with Mesh Grid
    const drawGoalNet = (gx: number, gy: number, gw: number, gh: number) => {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.fillRect(gx, gy, gw, gh);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      const stepY = gh / 10;
      for (let i = 1; i < 10; i++) {
        ctx.moveTo(gx, gy + i * stepY);
        ctx.lineTo(gx + gw, gy + i * stepY);
      }
      ctx.moveTo(gx + gw * 0.33, gy);
      ctx.lineTo(gx + gw * 0.33, gy + gh);
      ctx.moveTo(gx + gw * 0.66, gy);
      ctx.lineTo(gx + gw * 0.66, gy + gh);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = lw;
      ctx.strokeRect(gx, gy, gw, gh);
    };
    drawGoalNet(sx * 1.2, sy * 42, sx * 1.8, sy * 16);
    drawGoalNet(sx * 97.0, sy * 42, sx * 1.8, sy * 16);

    // 6. Team Dugouts / Benches (Bottom Touchline)
    const drawDugout = (bx: number, bw: number, kit: KitPalette) => {
      const bh = sy * 3.4;
      const by = safeH - bh;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by, bw, bh);
      const seatCount = 6;
      const gap = bw / (seatCount + 1);
      for (let i = 0; i < seatCount; i++) {
        ctx.fillStyle = i % 2 === 0 ? kit.fill : kit.border;
        ctx.fillRect(bx + gap * (i + 1) - 2.5, by + bh * 0.32, 5, bh * 0.45);
      }
    };
    drawDugout(sx * 23, sx * 14, homeKit);
    drawDugout(sx * 63, sx * 14, awayKit);

    // 7. Central Players Tunnel Canopy
    const tunW = sx * 7.2;
    const tunH = sy * 3.8;
    const tunX = (safeW - tunW) * 0.5;
    const tunY = safeH - tunH;
    const tGrad = ctx.createLinearGradient(0, tunY, 0, safeH);
    tGrad.addColorStop(0, '#cbd5e1');
    tGrad.addColorStop(0.5, '#64748b');
    tGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = tGrad;
    ctx.fillRect(tunX, tunY, tunW, tunH);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1;
    ctx.strokeRect(tunX, tunY, tunW, tunH);
  }

  return {
    canvas,
    width: safeW,
    height: safeH,
    dpr: safeDpr,
    key: `${safeW}x${safeH}@${safeDpr}_${homeKit.fill}_${awayKit.fill}_${weather?.type || 'std'}`,
  };
}

/**
 * Draws animated LED advertising perimeter boards around the stadium pitch
 * displaying real club sponsors & official game catalog brands.
 */
function drawStadiumLedBoards(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  boards: PitchSponsorBoard[],
  nowSec: number
): void {
  if (boards.length === 0) return;
  const sx = w / 100;
  const sy = h / 100;
  const boardH = Math.max(8, Math.min(13, sy * 3.2));
  const rotationStep = Math.floor(nowSec / 4.5); // Gentle LED cycle every 4.5s
  const pulse = 0.85 + Math.sin(nowSec * 2.2) * 0.15;

  const fontSize = Math.max(6, Math.min(9.5, boardH * 0.68));
  ctx.font = `900 ${fontSize.toFixed(1)}px ui-sans-serif, system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const drawHorizontalStrip = (
    startX: number,
    endX: number,
    y: number,
    panelCount: number,
    offsetIdx: number
  ) => {
    const totalW = endX - startX;
    const panelW = totalW / panelCount;
    for (let i = 0; i < panelCount; i++) {
      const b = boards[(i + offsetIdx + rotationStep) % boards.length];
      const px = startX + i * panelW;

      ctx.fillStyle = b.bgColor;
      ctx.fillRect(px + 0.5, y, panelW - 1, boardH);

      // Accent top/bottom LED edge bar
      ctx.fillStyle = b.accentColor;
      ctx.globalAlpha = b.isClubSponsor ? pulse : 0.78;
      ctx.fillRect(px + 0.5, y, panelW - 1, 1.8);
      ctx.fillRect(px + 0.5, y + boardH - 1.4, panelW - 1, 1.4);
      ctx.globalAlpha = 1;

      // Subtle bezel divider
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 0.6;
      ctx.strokeRect(px + 0.5, y, panelW - 1, boardH);

      // Sponsor label (clipped smoothly inside each LED board)
      if (panelW >= 34) {
        ctx.fillStyle = b.isClubSponsor ? '#ffffff' : b.textColor;
        ctx.fillText(b.label, px + panelW * 0.5, y + boardH * 0.53, panelW - 6);
      }
    }
  };

  // Top full-length broadcast LED board strip
  const topY = Math.max(0.5, sy * 0.45);
  drawHorizontalStrip(sx * 3.2, sx * 96.8, topY, Math.max(6, Math.min(10, Math.floor(w / 95))), 0);

  // Bottom LED strips flanking dugouts & players tunnel
  const botY = h - boardH - 0.5;
  drawHorizontalStrip(sx * 3.2, sx * 22.0, botY, 2, 3);
  drawHorizontalStrip(sx * 38.2, sx * 45.6, botY, 1, 6);
  drawHorizontalStrip(sx * 54.4, sx * 61.8, botY, 1, 8);
  drawHorizontalStrip(sx * 78.0, sx * 96.8, botY, 2, 10);

  // Left & Right vertical goal-line LED boards (above and below the goal net opening)
  const vW = Math.max(5, Math.min(9, sx * 1.15));
  const drawVerticalBoard = (vx: number, y1: number, y2: number, boardIdx: number) => {
    const segH = (y2 - y1) / 2;
    for (let i = 0; i < 2; i++) {
      const b = boards[(boardIdx + i + rotationStep) % boards.length];
      const py = y1 + i * segH;
      ctx.fillStyle = b.bgColor;
      ctx.fillRect(vx, py + 0.5, vW, segH - 1);
      ctx.fillStyle = b.accentColor;
      ctx.globalAlpha = b.isClubSponsor ? pulse : 0.72;
      ctx.fillRect(vx, py + 0.5, 1.8, segH - 1);
      ctx.fillRect(vx + vW - 1.5, py + 0.5, 1.5, segH - 1);
      ctx.globalAlpha = 1;
    }
  };
  drawVerticalBoard(sx * 0.45, sy * 6, sy * 38.5, 1);
  drawVerticalBoard(sx * 0.45, sy * 61.5, sy * 94, 4);
  drawVerticalBoard(w - vW - sx * 0.45, sy * 6, sy * 38.5, 7);
  drawVerticalBoard(w - vW - sx * 0.45, sy * 61.5, sy * 94, 11);
}

/**
 * Renders the complete dynamic frame at 60 FPS using interpolated positions
 * and cached player visuals (minimal GC, silky fluid motion).
 */
export function renderLivePitchFrame(opts: RenderPitchFrameOptions): void {
  const {
    ctx,
    staticCache,
    state,
    alpha,
    nowSec,
    width: w,
    height: h,
    homeClub,
    awayClub,
    homeKit,
    awayKit,
    homeStarters,
    awayStarters,
    visualCache,
    sponsorBoards,
    homeDefendsLeft,
    isHalftime,
    isFinished,
    showSectorOverlay,
    showFormationLines,
    sectorPercentages,
    yellowCardPlayerIds,
    redCardPlayerIds,
    goalScorerPlayerIds,
    homeCaptainId,
    awayCaptainId,
    activeShot,
    activeKeeperDive,
    activeGoalNetShake,
    hoveredSetPieceOption,
    showTrophyCeremony,
    championTeamId,
    tunnelAnim,
    tunnelProgress,
  } = opts;

  const sx = w / 100;
  const sy = h / 100;
  const ball = state.ball;

  // 1. Blit pre-rendered static pitch bitmap (single ultra-fast drawImage call!)
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(staticCache.canvas, 0, 0, w, h);

  // 2. Animated Stadium LED Advertising Boards with real game sponsors
  drawStadiumLedBoards(ctx, w, h, sponsorBoards, nowSec);

  // 3. Goal Net Shake Highlight on Goal Scored
  if (activeGoalNetShake) {
    ctx.save();
    ctx.fillStyle = 'rgba(251, 191, 36, 0.28)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    if (activeGoalNetShake === 'left') {
      ctx.fillRect(sx * 1.2, sy * 42, sx * 1.8, sy * 16);
      ctx.strokeRect(sx * 3, sy * 22, sx * 15, sy * 56);
    } else {
      ctx.fillRect(sx * 97.0, sy * 42, sx * 1.8, sy * 16);
      ctx.strokeRect(sx * 82, sy * 22, sx * 15, sy * 56);
    }
    ctx.restore();
  }

  // 4. Optional 3-Sector Territorial Dominance Overlay
  if (showSectorOverlay) {
    const leftPct = homeDefendsLeft ? sectorPercentages.homeThirdPct : sectorPercentages.awayThirdPct;
    const rightPct = homeDefendsLeft ? sectorPercentages.awayThirdPct : sectorPercentages.homeThirdPct;
    const thirdW = w / 3;
    ctx.save();
    ctx.fillStyle = leftPct >= 36 ? 'rgba(56, 189, 248, 0.12)' : 'rgba(15, 23, 42, 0.15)';
    ctx.fillRect(0, sy * 4, thirdW, sy * 92);
    if (sectorPercentages.midThirdPct >= 42) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.10)';
      ctx.fillRect(thirdW, sy * 4, thirdW, sy * 92);
    }
    ctx.fillStyle = rightPct >= 36 ? 'rgba(56, 189, 248, 0.12)' : 'rgba(15, 23, 42, 0.15)';
    ctx.fillRect(thirdW * 2, sy * 4, thirdW, sy * 92);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(thirdW, sy * 4);
    ctx.lineTo(thirdW, sy * 96);
    ctx.moveTo(thirdW * 2, sy * 4);
    ctx.lineTo(thirdW * 2, sy * 96);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '700 10px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const labels = [
      `${leftPct}% · ${(homeDefendsLeft ? homeClub : awayClub).shortName}`,
      `${sectorPercentages.midThirdPct}% · Meio-Campo`,
      `${rightPct}% · ${(homeDefendsLeft ? awayClub : homeClub).shortName}`,
    ];
    for (let i = 0; i < 3; i++) {
      const cx = thirdW * (i + 0.5);
      const tw = ctx.measureText(labels[i]).width + 12;
      ctx.fillStyle = 'rgba(0,0,0,0.72)';
      ctx.fillRect(cx - tw * 0.5, sy * 88 - 8, tw, 16);
      ctx.fillStyle = i === 1 ? '#e2e8f0' : '#bae6fd';
      ctx.fillText(labels[i], cx, sy * 88);
    }
    ctx.restore();
  }

  // 5. Live Danger Zone Glow when ball approaches either penalty area
  const liveBallX = lerp(ball.prevX, ball.x, alpha);
  const liveBallY = lerp(ball.prevY, ball.y, alpha);
  const liveBallZ = lerp(ball.prevZ, ball.z, alpha);

  if (!isHalftime && !isFinished && !showTrophyCeremony) {
    if (liveBallX > 80) {
      const g = ctx.createLinearGradient(w, 0, w * 0.8, 0);
      g.addColorStop(0, 'rgba(245, 158, 11, 0.16)');
      g.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(w * 0.8, 0, w * 0.2, h);
    } else if (liveBallX < 20) {
      const g = ctx.createLinearGradient(0, 0, w * 0.2, 0);
      g.addColorStop(0, 'rgba(245, 158, 11, 0.16)');
      g.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w * 0.2, h);
    }
  }

  // 6. Live Tactical Formation Lines (DEF / MID / ATT) & Offside Trap Reference
  if (showFormationLines && state.phase === 'OPEN_PLAY' && !showTrophyCeremony) {
    _homeDefPts.length = 0;
    _homeMidPts.length = 0;
    _homeAttPts.length = 0;
    _awayDefPts.length = 0;
    _awayMidPts.length = 0;
    _awayAttPts.length = 0;

    state.agents.forEach((ag) => {
      if (ag.isGk) return;
      if (ag.team === 'home') {
        if (ag.band === 'DEF') _homeDefPts.push(ag);
        else if (ag.band === 'MID') _homeMidPts.push(ag);
        else _homeAttPts.push(ag);
      } else {
        if (ag.band === 'DEF') _awayDefPts.push(ag);
        else if (ag.band === 'MID') _awayMidPts.push(ag);
        else _awayAttPts.push(ag);
      }
    });

    const sortByY = (a: LivePitchAgent, b: LivePitchAgent) => a.y - b.y;
    _homeDefPts.sort(sortByY);
    _homeMidPts.sort(sortByY);
    _homeAttPts.sort(sortByY);
    _awayDefPts.sort(sortByY);
    _awayMidPts.sort(sortByY);
    _awayAttPts.sort(sortByY);

    const drawBandPolyline = (
      pts: LivePitchAgent[],
      stroke: string,
      opacity: number,
      widthPx: number,
      dashed: boolean
    ) => {
      if (pts.length < 2) return;
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = widthPx;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (dashed) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const px = lerp(pts[i].prevX, pts[i].x, alpha) * sx;
        const py = lerp(pts[i].prevY, pts[i].y, alpha) * sy;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    };

    const possSide: TeamSide =
      ball.carrierId && state.agents.get(ball.carrierId)
        ? state.agents.get(ball.carrierId)!.team
        : ball.lastTouchTeam;
    const defTeamSide: TeamSide = possSide === 'home' ? 'away' : 'home';
    const defLineX = (defTeamSide === 'home' ? state.homeLines.defLineX : state.awayLines.defLineX) * sx;
    const homeStroke = homeKit.fill === '#000000' ? '#38bdf8' : homeKit.fill;
    const awayStroke = awayKit.fill === '#000000' ? '#f8fafc' : awayKit.fill;

    // Backline offside reference
    ctx.save();
    ctx.strokeStyle = defTeamSide === 'home' ? homeStroke : awayStroke;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.moveTo(defLineX, sy * 4.5);
    ctx.lineTo(defLineX, sy * 95.5);
    ctx.stroke();
    ctx.restore();

    drawBandPolyline(_homeDefPts, homeStroke, possSide !== 'home' ? 0.45 : 0.28, possSide !== 'home' ? 2.0 : 1.5, false);
    drawBandPolyline(_homeMidPts, homeStroke, possSide !== 'home' ? 0.36 : 0.22, 1.4, possSide === 'home');
    drawBandPolyline(_homeAttPts, homeStroke, 0.22, 1.3, true);
    drawBandPolyline(_awayDefPts, awayStroke, possSide !== 'away' ? 0.45 : 0.28, possSide !== 'away' ? 2.0 : 1.5, false);
    drawBandPolyline(_awayMidPts, awayStroke, possSide !== 'away' ? 0.36 : 0.22, 1.4, possSide === 'away');
    drawBandPolyline(_awayAttPts, awayStroke, 0.22, 1.3, true);
  }

  // 7. Pass-Chain Ribbons
  if (showFormationLines && state.phase === 'OPEN_PLAY' && !activeShot && state.recentPasses.length > 0) {
    const arr = state.recentPasses;
    for (let i = 0; i < arr.length; i++) {
      const seg = arr[i];
      const recency = (i + 1) / arr.length;
      const ageFade = Math.max(0, 1 - seg.ageSec / 5.8);
      const opacity = Math.min(0.56, (0.16 + recency * 0.36) * ageFade);
      if (opacity <= 0.04) continue;
      const x1 = seg.fromX * sx;
      const y1 = seg.fromY * sy;
      const x2 = seg.toX * sx;
      const y2 = seg.toY * sy;
      const isAerial = seg.isLofted || seg.kind === 'SWITCH' || seg.kind === 'CROSS';
      const stroke =
        seg.kind === 'THROUGH' || seg.kind === 'CUTBACK'
          ? '#fbbf24'
          : isAerial
          ? '#67e8f9'
          : seg.kind === 'ONE_TWO'
          ? '#38bdf8'
          : '#e2e8f0';

      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = i === arr.length - 1 ? 2.1 : 1.3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (isAerial) {
        ctx.setLineDash([6, 4]);
        const lift = Math.min(34, Math.max(12, Math.hypot(x2 - x1, y2 - y1) * 0.14));
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo((x1 + x2) * 0.5, (y1 + y2) * 0.5 - lift, x2, y2);
      } else {
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
      }
      ctx.stroke();
      ctx.fillStyle = stroke;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(x1, y1, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 8. Active Pass Target Guide
  if (ball.passTargetPos && !activeShot) {
    const tx = ball.passTargetPos.x * sx;
    const ty = ball.passTargetPos.y * sy;
    const bx = liveBallX * sx;
    const by = liveBallY * sy;
    ctx.save();
    const isSpecial = ball.passKind === 'THROUGH' || ball.passKind === 'CUTBACK';
    ctx.strokeStyle =
      liveBallZ > 0.12
        ? 'rgba(103, 232, 249, 0.52)'
        : isSpecial
        ? 'rgba(251, 191, 36, 0.48)'
        : 'rgba(56, 189, 248, 0.36)';
    ctx.lineWidth = liveBallZ > 0.12 ? 2.0 : 1.5;
    ctx.setLineDash(liveBallZ > 0.12 ? [6, 4] : [3, 4]);
    ctx.beginPath();
    if (liveBallZ > 0.12) {
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo((bx + tx) * 0.5, (by + ty) * 0.5 - 18, tx, ty);
    } else {
      ctx.moveTo(bx, by);
      ctx.lineTo(tx, ty);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(tx, ty, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 9. Broadcast Offside VAR Line Overlay
  if (state.activeOffside) {
    const off = state.activeOffside;
    const xDef = off.defenderLineX * sx;
    const xOff = off.offenderX * sx;
    ctx.save();
    ctx.fillStyle = 'rgba(244, 63, 94, 0.18)';
    ctx.fillRect(Math.min(xDef, xOff), sy * 4, Math.max(4, Math.abs(xOff - xDef)), sy * 92);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(xDef, sy * 4);
    ctx.lineTo(xDef, sy * 96);
    ctx.stroke();
    ctx.strokeStyle = '#fb7185';
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(xOff, sy * 4);
    ctx.lineTo(xOff, sy * 96);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(xOff, off.offenderY * sy, 14, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(244, 63, 94, 0.24)';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 10. Set-Piece Markings (Spray Wall, Corner Ring, Throw-in, Aim Paths)
  if (state.activeSetPiece) {
    const sp = state.activeSetPiece;
    const spX = sp.spotX * sx;
    const spY = sp.spotY * sy;
    ctx.save();
    if (state.phase === 'FREEKICK_SEQUENCE') {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)';
      ctx.fillStyle = 'rgba(251, 191, 36, 0.12)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(spX, spY, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      if (sp.wallPoints && sp.wallPoints.length >= 2) {
        const last = sp.wallPoints[sp.wallPoints.length - 1];
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sp.wallPoints[0].x * sx, sp.wallPoints[0].y * sy);
        ctx.lineTo(last.x * sx, last.y * sy);
        ctx.stroke();
      }
    } else if (state.phase === 'CORNER_SEQUENCE') {
      ctx.strokeStyle = '#fbbf24';
      ctx.fillStyle = 'rgba(251, 191, 36, 0.14)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(spX, spY, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (state.phase === 'THROWIN_SEQUENCE') {
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      const lineY = sp.spotY < 50 ? sy * 4 : sy * 96;
      ctx.beginPath();
      ctx.moveTo(Math.max(sx * 3, spX - 20), lineY);
      ctx.lineTo(Math.min(sx * 97, spX + 20), lineY);
      ctx.stroke();
    }

    if (sp.waitingForUser && sp.aimTargets) {
      for (let i = 0; i < sp.aimTargets.length; i++) {
        const target = sp.aimTargets[i];
        const tx = target.x * sx;
        const ty = target.y * sy;
        const isHovered = hoveredSetPieceOption === target.id;
        ctx.strokeStyle = isHovered ? '#fbbf24' : 'rgba(56, 189, 248, 0.6)';
        ctx.lineWidth = isHovered ? 3 : 1.8;
        ctx.setLineDash(isHovered ? [7, 4] : [5, 5]);
        ctx.beginPath();
        ctx.moveTo(spX, spY);
        ctx.quadraticCurveTo(
          (spX + tx) * 0.5,
          (spY + ty) * 0.5 + (spY < h * 0.5 ? -20 : 20),
          tx,
          ty
        );
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = isHovered ? 'rgba(251, 191, 36, 0.25)' : 'rgba(56, 189, 248, 0.14)';
        ctx.beginPath();
        ctx.arc(tx, ty, isHovered ? 15 : 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 11. Shot Strike Laser Trail
  if ((activeShot || state.phase === 'SHOT_SEQUENCE') && ball.trail.length >= 2) {
    const tLen = ball.trail.length;
    const p1 = ball.trail[tLen - 2];
    const p2 = ball.trail[tLen - 1];
    ctx.save();
    ctx.strokeStyle = activeShot?.type === 'DEFESAÇA' ? '#22d3ee' : '#fbbf24';
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p1.x * sx, p1.y * sy);
    ctx.lineTo(p2.x * sx, p2.y * sy);
    ctx.stroke();
    ctx.restore();
  }

  // 12. Render All 22 Players Using Interpolated Coordinates & Cached Visuals
  const baseR = Math.max(8.5, Math.min(13.5, Math.min(w / 68, h / 32)));
  const numFontPx = Math.max(7.5, Math.min(10.5, baseR * 0.85));
  const labelFontPx = Math.max(6.8, Math.min(8.5, baseR * 0.68));
  const carrierCallout = { active: false, x: 0, y: 0, text: '' };
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animT = prefersReducedMotion ? 0 : nowSec;

  // Golden celebratory stadium spotlight behind the champion trophy-lift huddle
  if (showTrophyCeremony && championTeamId) {
    const podX = w * 0.5;
    const podY = h * 0.49;
    ctx.save();
    const glowR = Math.min(w, h) * 0.34;
    const spot = ctx.createRadialGradient(podX, podY, glowR * 0.06, podX, podY, glowR);
    spot.addColorStop(0, 'rgba(250, 204, 21, 0.46)');
    spot.addColorStop(0.45, 'rgba(251, 191, 36, 0.18)');
    spot.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = spot;
    ctx.beginPath();
    ctx.arc(podX, podY, glowR, 0, Math.PI * 2);
    ctx.fill();

    // Soft rotating sunbeams radiating from the trophy lift
    const rayCount = 10;
    const rotBase = animT * 0.28;
    ctx.translate(podX, podY - baseR * 0.9);
    for (let rIdx = 0; rIdx < rayCount; rIdx++) {
      const a = rotBase + (rIdx / rayCount) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = rIdx % 2 === 0 ? 'rgba(254, 240, 138, 0.12)' : 'rgba(251, 191, 36, 0.07)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-glowR * 0.09, -glowR * 0.92);
      ctx.lineTo(glowR * 0.09, -glowR * 0.92);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // 11b. Lightweight dynamic pitch VFX (pass pulses, shot blasts, tackle dust, foul sparks)
  if (!showTrophyCeremony && tunnelAnim === 'NONE' && state.pitchEffects.length > 0) {
    ctx.save();
    for (let i = 0; i < state.pitchEffects.length; i++) {
      const fx = state.pitchEffects[i];
      const t = Math.max(0, Math.min(1, fx.age / fx.maxAge));
      const inv = 1 - t;
      const fxx = fx.x * sx;
      const fxy = fx.y * sy;
      if (fx.kind === 'PASS_PULSE') {
        ctx.strokeStyle = fx.color;
        ctx.globalAlpha = inv * 0.6;
        ctx.lineWidth = 1.6 * inv + 0.5;
        ctx.beginPath();
        ctx.arc(fxx, fxy, baseR * (0.5 + t * 1.45), 0, Math.PI * 2);
        ctx.stroke();
      } else if (fx.kind === 'SHOT_BLAST') {
        const rad = baseR * (0.7 + t * 2.5);
        const blast = ctx.createRadialGradient(fxx, fxy, 1, fxx, fxy, rad);
        blast.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
        blast.addColorStop(0.5, 'rgba(251, 146, 60, 0.35)');
        blast.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.globalAlpha = inv;
        ctx.fillStyle = blast;
        ctx.beginPath();
        ctx.arc(fxx, fxy, rad, 0, Math.PI * 2);
        ctx.fill();
      } else if (fx.kind === 'TACKLE_DUST') {
        ctx.fillStyle = fx.color;
        ctx.globalAlpha = inv * 0.38;
        for (let dIdx = 0; dIdx < 4; dIdx++) {
          const ang = dIdx * (Math.PI / 2) + (fx.id % 5) * 0.35;
          const dist = baseR * (0.35 + t * 1.35);
          ctx.beginPath();
          ctx.arc(
            fxx + Math.cos(ang) * dist,
            fxy + Math.sin(ang) * dist * 0.7,
            baseR * (0.32 + t * 0.25),
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      } else if (fx.kind === 'FOUL_SPARK') {
        ctx.strokeStyle = fx.color;
        ctx.globalAlpha = inv * 0.9;
        ctx.lineWidth = 2.0;
        for (let sIdx = 0; sIdx < 6; sIdx++) {
          const ang = (sIdx / 6) * Math.PI * 2 + (fx.id % 7) * 0.2;
          const r1 = baseR * (0.5 + t * 0.8);
          const r2 = baseR * (1.05 + t * 1.85);
          ctx.beginPath();
          ctx.moveTo(fxx + Math.cos(ang) * r1, fxy + Math.sin(ang) * r1);
          ctx.lineTo(fxx + Math.cos(ang) * r2, fxy + Math.sin(ang) * r2);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  // 11c. Pulsing under-ring & hugging connectors during Group-Hug Goal Celebrations!
  const isGoalCel = state.phase === 'GOAL_CELEBRATION' && !showTrophyCeremony && tunnelAnim === 'NONE';
  let hugAnchor: { x: number; y: number; team: TeamSide } | null = null;
  if (isGoalCel && state.celebrationOrigin) {
    const cel = state.celebrationOrigin;
    const scorerAg = cel.scorerId ? state.agents.get(cel.scorerId) || null : null;
    const hxPct = scorerAg ? lerp(scorerAg.prevX, scorerAg.x, alpha) : cel.x;
    const hyPct = scorerAg ? lerp(scorerAg.prevY, scorerAg.y, alpha) : cel.y;
    hugAnchor = { x: hxPct * sx, y: hyPct * sy, team: cel.team };

    const pulseR = baseR * (3.2 + (prefersReducedMotion ? 0 : Math.sin(animT * 6.5) * 0.35));
    ctx.save();
    const ringGrad = ctx.createRadialGradient(hugAnchor.x, hugAnchor.y, baseR * 0.5, hugAnchor.x, hugAnchor.y, pulseR * 1.25);
    ringGrad.addColorStop(0, 'rgba(250, 204, 21, 0.38)');
    ringGrad.addColorStop(0.65, 'rgba(250, 204, 21, 0.14)');
    ringGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = ringGrad;
    ctx.beginPath();
    ctx.arc(hugAnchor.x, hugAnchor.y, pulseR * 1.25, 0, Math.PI * 2);
    ctx.fill();

    // Draw warm hugging arm-link arcs connecting nearby celebrating teammates around the scorer!
    const huggerPoints: Array<{ x: number; y: number; color: string }> = [];
    state.agents.forEach((ag) => {
      if (ag.team !== cel.team || ag.isGk || ag.intent !== 'CELEBRATE') return;
      const ax = lerp(ag.prevX, ag.x, alpha) * sx;
      const ay = lerp(ag.prevY, ag.y, alpha) * sy;
      if (Math.hypot(ax - hugAnchor!.x, ay - hugAnchor!.y) < baseR * 5.2) {
        const vis = visualCache.get(ag.id);
        huggerPoints.push({ x: ax, y: ay, color: vis?.fill || '#fde047' });
      }
    });
    if (huggerPoints.length >= 2) {
      ctx.strokeStyle = 'rgba(254, 249, 195, 0.72)';
      ctx.lineWidth = Math.max(2.6, baseR * 0.28);
      ctx.lineCap = 'round';
      for (let i = 0; i < huggerPoints.length; i++) {
        for (let j = i + 1; j < huggerPoints.length; j++) {
          const d = Math.hypot(
            huggerPoints[i].x - huggerPoints[j].x,
            huggerPoints[i].y - huggerPoints[j].y
          );
          if (d < baseR * 3.15) {
            ctx.beginPath();
            ctx.moveTo(huggerPoints[i].x, huggerPoints[i].y);
            ctx.lineTo(huggerPoints[j].x, huggerPoints[j].y);
            ctx.stroke();
          }
        }
      }
    }
    ctx.restore();
  }

  // 11d. Pulsing Tension Ring during On-Pitch Scuffles / Arguments!
  const activeConf =
    state.phase === 'CONFRONTATION_SEQUENCE' && !showTrophyCeremony && tunnelAnim === 'NONE'
      ? state.activeConfrontation
      : null;
  if (activeConf) {
    const cxConf = activeConf.spotX * sx;
    const cyConf = activeConf.spotY * sy;
    const pulse = prefersReducedMotion ? 1 : 0.92 + Math.sin(animT * 10.5) * 0.14;
    const rad = baseR * 4.2 * pulse;
    ctx.save();
    const glow = ctx.createRadialGradient(cxConf, cyConf, baseR * 0.3, cxConf, cyConf, rad);
    glow.addColorStop(
      0,
      activeConf.card === 'RED' ? 'rgba(239, 68, 68, 0.45)' : 'rgba(245, 158, 11, 0.42)'
    );
    glow.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cxConf, cyConf, rad, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = activeConf.card === 'RED' ? 'rgba(248, 113, 113, 0.85)' : 'rgba(251, 191, 36, 0.82)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(cxConf, cyConf, baseR * 3.15 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Track captain coordinates so we draw the raised golden trophy right in their hands ABOVE the huddle
  let trophyLiftAnchor: { x: number; y: number; r: number } | null = null;

  const drawTeam = (starters: Player[], club: Club, team: TeamSide) => {
    const captainId = team === 'home' ? homeCaptainId : awayCaptainId;
    const isChamp = showTrophyCeremony && championTeamId === club.id;
    const isLoser = showTrophyCeremony && championTeamId !== club.id;

    // Pre-assign huddle slots for the celebrating squad so the captain stands front-and-center!
    const huddleOffsets: Array<{ dx: number; dy: number; order: number; isCaptainSlot?: boolean }> = [
      // Back row (behind captain, hugging tight)
      { dx: -9.8, dy: -3.2, order: 0 },
      { dx: -5.4, dy: -4.4, order: 1 },
      { dx: -1.8, dy: -4.8, order: 2 },
      { dx: 1.8, dy: -4.8, order: 3 },
      { dx: 5.4, dy: -4.4, order: 4 },
      { dx: 9.8, dy: -3.2, order: 5 },
      // Front flanks (shoulder-to-shoulder flanking the captain)
      { dx: -7.6, dy: 2.2, order: 6 },
      { dx: -3.8, dy: 3.1, order: 7 },
      { dx: 3.8, dy: 3.1, order: 8 },
      { dx: 7.6, dy: 2.2, order: 9 },
      // Captain front-and-center lifting the trophy!
      { dx: 0, dy: 4.0, order: 10, isCaptainSlot: true },
    ];

    const renderList: Array<{ p: Player; idx: number; slotIdx: number; order: number }> = [];
    if (isChamp) {
      const capIndex = starters.findIndex((s) => s.id === captainId);
      const chosenCapIdx = capIndex >= 0 ? capIndex : Math.floor(starters.length / 2);
      let nextSlot = 0;
      for (let i = 0; i < starters.length; i++) {
        if (redCardPlayerIds.has(starters[i].id)) continue;
        const slotIdx = i === chosenCapIdx ? huddleOffsets.length - 1 : Math.min(nextSlot++, huddleOffsets.length - 2);
        renderList.push({ p: starters[i], idx: i, slotIdx, order: huddleOffsets[slotIdx].order });
      }
      renderList.sort((a, b) => a.order - b.order);
    } else {
      for (let i = 0; i < starters.length; i++) {
        if (redCardPlayerIds.has(starters[i].id)) continue;
        renderList.push({ p: starters[i], idx: i, slotIdx: i, order: i });
      }
    }

    for (let k = 0; k < renderList.length; k++) {
      const { p, idx, slotIdx } = renderList[k];
      const ag = state.agents.get(p.id);
      if (!ag) continue;
      const vis = visualCache.get(p.id);
      if (!vis) continue;

      let pxPct = lerp(ag.prevX, ag.x, alpha);
      let pyPct = lerp(ag.prevY, ag.y, alpha);
      let opacity = 1;
      let jumpLiftPx = 0;
      let isLiftingCaptain = false;
      let wavePhase = 0;

      if (isChamp) {
        const slot = huddleOffsets[slotIdx % huddleOffsets.length];
        isLiftingCaptain = Boolean(slot.isCaptainSlot);
        const hopSpeed = isLiftingCaptain ? 5.6 : 6.2 + (idx % 3) * 0.85;
        const phaseOffset = idx * 0.92;
        const hopWave = prefersReducedMotion ? 0 : Math.abs(Math.sin(animT * hopSpeed + phaseOffset));
        const swayX = prefersReducedMotion ? 0 : Math.sin(animT * 3.1 + idx * 1.1) * (isLiftingCaptain ? 0.18 : 0.35);
        pxPct = 50 + slot.dx + swayX;
        pyPct = 51 + slot.dy;
        jumpLiftPx = hopWave * (isLiftingCaptain ? baseR * 1.25 : baseR * 0.95);
        wavePhase = prefersReducedMotion ? 0 : Math.sin(animT * 11 + idx * 1.3);
      } else if (isLoser) {
        pxPct = team === 'home' ? 20 + (idx % 5) * 3.2 : 80 - (idx % 5) * 3.2;
        pyPct = 91;
        opacity = 0.24;
      } else if (tunnelAnim === 'EXIT') {
        const tunX = team === 'home' ? 48.0 : 52.0;
        const tunY = 98.2;
        // Staggered reverse march back down into the players' tunnel
        const delay = idx * 0.036;
        const rawT = Math.max(0, Math.min(1, (tunnelProgress - delay) / 0.56));
        const ease = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;
        const corridorY = Math.min(82, Math.max(pyPct, 74));
        if (ease < 0.62) {
          const p1 = ease / 0.62;
          pxPct = lerp(pxPct, tunX, p1);
          pyPct = lerp(pyPct, corridorY, p1);
        } else {
          const p2 = (ease - 0.62) / 0.38;
          pxPct = tunX;
          pyPct = lerp(corridorY, tunY, p2);
        }
        const bob =
          prefersReducedMotion || rawT <= 0.02 || rawT >= 0.98
            ? 0
            : Math.abs(Math.sin(animT * 13 + idx * 0.8)) * (baseR * 0.22);
        jumpLiftPx = bob;
        opacity = rawT > 0.8 ? Math.max(0.08, 1 - ((rawT - 0.8) / 0.2) * 0.92) : 1;
      } else if (tunnelAnim === 'ENTER') {
        const tunX = team === 'home' ? 48.0 : 52.0;
        const tunY = 98.2;
        // Staggered single-file walk out of the tunnel, up into the pitch, then fanning out into formation!
        const delay = idx * 0.038;
        const rawT = Math.max(0, Math.min(1, (tunnelProgress - delay) / 0.56));
        const easeOut = 1 - Math.pow(1 - rawT, 3);
        const exitMouthY = 79;
        if (easeOut <= 0.01) {
          pxPct = tunX;
          pyPct = tunY;
          opacity = 0;
        } else if (easeOut < 0.36) {
          const p1 = easeOut / 0.36;
          pxPct = tunX;
          pyPct = lerp(tunY, exitMouthY, p1);
          opacity = Math.min(1, 0.3 + p1 * 0.7);
        } else {
          const p2 = (easeOut - 0.36) / 0.64;
          const smoothP2 = p2 * p2 * (3 - 2 * p2);
          pxPct = lerp(tunX, pxPct, smoothP2);
          pyPct = lerp(exitMouthY, pyPct, smoothP2);
          opacity = 1;
        }
        const bob =
          prefersReducedMotion || rawT <= 0.03 || rawT >= 0.97
            ? 0
            : Math.abs(Math.sin(animT * 13 + idx * 0.9)) * (baseR * 0.24);
        jumpLiftPx = bob;
      }

      // Goal-celebration bouncing hop & slight jitter when hugging teammates!
      const isGoalHugger =
        isGoalCel &&
        ag.intent === 'CELEBRATE' &&
        hugAnchor !== null &&
        ag.team === hugAnchor.team &&
        Math.hypot(pxPct * sx - hugAnchor.x, pyPct * sy - hugAnchor.y) < baseR * 5.8;
      const isConfronting = Boolean(activeConf) && ag.intent === 'CONFRONT';
      const isMainDuelist =
        Boolean(activeConf) &&
        (p.id === activeConf?.aggressorId || p.id === activeConf?.victimId);

      if (isGoalHugger && !prefersReducedMotion) {
        jumpLiftPx = Math.abs(Math.sin(animT * 9.5 + idx * 1.15)) * (baseR * 0.62);
      }

      const cx =
        pxPct * sx +
        (isMainDuelist && !prefersReducedMotion ? Math.sin(animT * 24 + idx) * 1.35 : 0);
      const groundCy = pyPct * sy;
      const cy = groundCy - jumpLiftPx;
      const isCarrier = ball.carrierId === p.id && !showTrophyCeremony && tunnelAnim === 'NONE';
      const isPassTarget = ball.passTargetId === p.id && !showTrophyCeremony;
      const isPresser = ag.intent === 'PRESS_BALL' && !showTrophyCeremony;
      const isCover = ag.intent === 'COVER_BALL' && !showTrophyCeremony;
      const isInjured = p.injuryWeeks > 0 || Boolean(p.injuryDetails);
      const isDivingGk = activeKeeperDive?.keeperId === p.id;
      const r = isDivingGk
        ? baseR * 1.18
        : isLiftingCaptain
        ? baseR * 1.14
        : isCarrier
        ? baseR * 1.09
        : baseR;

      ctx.save();
      ctx.globalAlpha = opacity;

      // Ground contact shadow (shrinks realistically as player jumps higher!)
      const shadowScale =
        isChamp || isGoalHugger ? Math.max(0.55, 1 - jumpLiftPx / (baseR * 3.2)) : 1;
      ctx.fillStyle = isChamp ? 'rgba(0, 0, 0, 0.45)' : 'rgba(0, 0, 0, 0.42)';
      ctx.beginPath();
      ctx.ellipse(
        cx,
        groundCy + r * 0.65,
        r * 0.88 * shadowScale,
        r * 0.42 * shadowScale,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Joyful raised celebrating arms for champions OR hugging goal celebration!
      if (isChamp || isGoalHugger) {
        const celWave = prefersReducedMotion ? 0 : Math.sin(animT * 11 + idx * 1.3);
        const armLift = isLiftingCaptain
          ? r * 1.48
          : isGoalHugger
          ? r * (0.72 + Math.abs(celWave) * 0.25)
          : r * (1.05 + Math.abs(wavePhase) * 0.22);
        const armSpread = isLiftingCaptain
          ? r * 0.74
          : isGoalHugger
          ? r * (1.05 + celWave * 0.1)
          : r * (0.86 + wavePhase * 0.14);
        ctx.strokeStyle = vis.border;
        ctx.lineWidth = Math.max(2.4, r * 0.28);
        ctx.lineCap = 'round';
        // Left arm
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.62, cy - r * 0.12);
        ctx.lineTo(cx - armSpread, cy - armLift);
        ctx.stroke();
        // Right arm
        ctx.beginPath();
        ctx.moveTo(cx + r * 0.62, cy - r * 0.12);
        ctx.lineTo(cx + armSpread, cy - armLift);
        ctx.stroke();
        // Small fists/hands
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(cx - armSpread, cy - armLift, Math.max(2.1, r * 0.2), 0, Math.PI * 2);
        ctx.arc(cx + armSpread, cy - armLift, Math.max(2.1, r * 0.2), 0, Math.PI * 2);
        ctx.fill();
      } else if (isConfronting) {
        // Outstretched shoving / separating arms during scuffles!
        const ang = lerpAngle(ag.prevHeading, ag.heading, alpha);
        const shoveExt =
          r * (isMainDuelist ? 1.25 + (prefersReducedMotion ? 0 : Math.abs(Math.sin(animT * 18)) * 0.28) : 1.02);
        const perpX = -Math.sin(ang) * r * 0.48;
        const perpY = Math.cos(ang) * r * 0.48;
        ctx.strokeStyle = vis.border;
        ctx.lineWidth = Math.max(2.2, r * 0.24);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx + perpX, cy + perpY);
        ctx.lineTo(cx + perpX * 0.55 + Math.cos(ang) * shoveExt, cy + perpY * 0.55 + Math.sin(ang) * shoveExt);
        ctx.moveTo(cx - perpX, cy - perpY);
        ctx.lineTo(cx - perpX * 0.55 + Math.cos(ang) * shoveExt, cy - perpY * 0.55 + Math.sin(ang) * shoveExt);
        ctx.stroke();
      }

      // Directional heading chevron when moving
      if (ag.sprintRatio > 0.28 && !isDivingGk && !showTrophyCeremony && tunnelAnim === 'NONE') {
        const ang = lerpAngle(ag.prevHeading, ag.heading, alpha);
        const chevDist = r + 3.5;
        const chx = cx + Math.cos(ang) * chevDist;
        const chy = cy + Math.sin(ang) * chevDist;
        ctx.fillStyle = isCarrier
          ? '#7dd3fc'
          : isPresser
          ? '#fbbf24'
          : isCover
          ? '#fdba74'
          : 'rgba(255,255,255,0.65)';
        ctx.beginPath();
        ctx.arc(chx, chy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Status halo ring (or golden halo on the trophy-lifting captain!)
      if (isLiftingCaptain || isInjured || isDivingGk || isCarrier || isPassTarget || isPresser) {
        ctx.strokeStyle = isLiftingCaptain
          ? '#fde047'
          : isInjured
          ? '#f43f5e'
          : isDivingGk
          ? '#67e8f9'
          : isCarrier
          ? '#ffffff'
          : isPassTarget
          ? 'rgba(125, 211, 252, 0.85)'
          : 'rgba(251, 191, 36, 0.85)';
        ctx.lineWidth = isLiftingCaptain || isCarrier || isDivingGk || isInjured ? 2.4 : 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, r + 2.5, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Main shaded jersey token disc
      ctx.fillStyle = vis.fill;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // Subtle top-left specular highlight
      const spec = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.34, 1, cx, cy, r);
      spec.addColorStop(0, 'rgba(255,255,255,0.38)');
      spec.addColorStop(0.55, 'rgba(255,255,255,0.03)');
      spec.addColorStop(1, 'rgba(0,0,0,0.30)');
      ctx.fillStyle = spec;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // Crisp border
      ctx.strokeStyle = vis.border;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      // Shirt number
      ctx.fillStyle = vis.text;
      ctx.font = `900 ${numFontPx.toFixed(1)}px ui-sans-serif, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(vis.numberStr, cx, cy + 0.5);

      // Small yellow card / goal / captain dots on token edge
      if (captainId === p.id || isLiftingCaptain) {
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(cx - r * 0.72, cy - r * 0.72, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#090d16';
        ctx.font = '900 5.5px sans-serif';
        ctx.fillText('C', cx - r * 0.72, cy - r * 0.7);
      }
      if (yellowCardPlayerIds.has(p.id)) {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(cx + r * 0.55, cy - r * 0.95, 4.2, 5.8);
      }
      if (goalScorerPlayerIds.has(p.id)) {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx + r * 0.75, cy + r * 0.55, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Name pill below non-carrier players
      if (!isCarrier && !isChamp && tunnelAnim === 'NONE') {
        ctx.font = `700 ${labelFontPx.toFixed(1)}px ui-sans-serif, system-ui, sans-serif`;
        const lwText = Math.min(68, ctx.measureText(vis.shortName).width + 6);
        const ly = cy + r + 7.5;
        ctx.fillStyle = isInjured ? 'rgba(136, 19, 55, 0.92)' : 'rgba(0, 0, 0, 0.65)';
        ctx.fillRect(cx - lwText * 0.5, ly - 5, lwText, 10);
        ctx.fillStyle = isInjured ? '#fecdd3' : '#f1f5f9';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(vis.shortName, cx, ly, lwText - 3);
      }

      // Save captain trophy-lift anchor
      if (isLiftingCaptain) {
        trophyLiftAnchor = { x: cx, y: cy - r * 1.48, r };
      }

      // Defer carrier callout so it renders ABOVE every player token
      if (isCarrier) {
        carrierCallout.active = true;
        carrierCallout.x = cx;
        carrierCallout.y = cy - r - 11;
        carrierCallout.text = vis.carrierLabel;
      }

      ctx.restore();
    }
  };

  drawTeam(homeStarters, homeClub, 'home');
  drawTeam(awayStarters, awayClub, 'away');

  // 12b. Animated Golden Trophy Held Overhead by the Jumping Captain!
  if (showTrophyCeremony && trophyLiftAnchor) {
    const anchor = trophyLiftAnchor as { x: number; y: number; r: number };
    const tSize = Math.max(15, anchor.r * 1.55);
    const sway = prefersReducedMotion ? 0 : Math.sin(animT * 2.8) * 0.08;
    const pulse = prefersReducedMotion ? 1 : 0.94 + Math.sin(animT * 7.2) * 0.08;
    ctx.save();
    ctx.translate(anchor.x, anchor.y - tSize * 0.55);
    ctx.rotate(sway);
    ctx.scale(pulse, pulse);

    // Radiant trophy aura
    const aura = ctx.createRadialGradient(0, -tSize * 0.25, 2, 0, -tSize * 0.25, tSize * 1.4);
    aura.addColorStop(0, 'rgba(254, 249, 195, 0.85)');
    aura.addColorStop(0.5, 'rgba(250, 204, 21, 0.35)');
    aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -tSize * 0.25, tSize * 1.4, 0, Math.PI * 2);
    ctx.fill();

    const goldGrad = ctx.createLinearGradient(-tSize * 0.5, -tSize, tSize * 0.5, tSize * 0.3);
    goldGrad.addColorStop(0, '#fef08a');
    goldGrad.addColorStop(0.35, '#facc15');
    goldGrad.addColorStop(0.7, '#d97706');
    goldGrad.addColorStop(1, '#92400e');

    // Handles
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = Math.max(2, tSize * 0.14);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-tSize * 0.44, -tSize * 0.48, tSize * 0.24, Math.PI * 0.55, Math.PI * 1.55);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(tSize * 0.44, -tSize * 0.48, tSize * 0.24, -Math.PI * 0.55, Math.PI * 0.45);
    ctx.stroke();

    // Cup Bowl
    ctx.fillStyle = goldGrad;
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-tSize * 0.46, -tSize * 0.82);
    ctx.lineTo(tSize * 0.46, -tSize * 0.82);
    ctx.quadraticCurveTo(tSize * 0.44, -tSize * 0.12, 0, -tSize * 0.04);
    ctx.quadraticCurveTo(-tSize * 0.44, -tSize * 0.12, -tSize * 0.46, -tSize * 0.82);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Specular rim shine
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-tSize * 0.12, -tSize * 0.54, tSize * 0.1, tSize * 0.2, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Stem & Base
    ctx.fillStyle = '#eab308';
    ctx.fillRect(-tSize * 0.11, -tSize * 0.06, tSize * 0.22, tSize * 0.34);
    ctx.strokeRect(-tSize * 0.11, -tSize * 0.06, tSize * 0.22, tSize * 0.34);
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.roundRect(-tSize * 0.34, tSize * 0.24, tSize * 0.68, tSize * 0.22, 3);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-tSize * 0.22, tSize * 0.29, tSize * 0.44, tSize * 0.06);

    // Floating sparkling glints around the cup
    for (let sp = 0; sp < 5; sp++) {
      const spAng = animT * 2.4 + (sp / 5) * Math.PI * 2;
      const dist = tSize * (0.95 + Math.sin(animT * 5 + sp * 2) * 0.18);
      const spx = Math.cos(spAng) * dist;
      const spy = -tSize * 0.4 + Math.sin(spAng) * dist * 0.68;
      const sparkAlpha = prefersReducedMotion ? 0.7 : 0.35 + Math.abs(Math.sin(animT * 8 + sp * 1.7)) * 0.65;
      const sR = Math.max(1.8, tSize * 0.12);
      ctx.save();
      ctx.translate(spx, spy);
      ctx.globalAlpha = sparkAlpha;
      ctx.fillStyle = sp % 2 === 0 ? '#fef9c3' : '#fde047';
      ctx.beginPath();
      ctx.moveTo(0, -sR);
      ctx.lineTo(sR * 0.35, -sR * 0.35);
      ctx.lineTo(sR, 0);
      ctx.lineTo(sR * 0.35, sR * 0.35);
      ctx.lineTo(0, sR);
      ctx.lineTo(-sR * 0.35, sR * 0.35);
      ctx.lineTo(-sR, 0);
      ctx.lineTo(-sR * 0.35, -sR * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  // 12c. Always-Active Referee Token (with raised Yellow / Red card during fouls & scuffles!)
  if (!showTrophyCeremony && tunnelAnim === 'NONE') {
    const ref = state.referee;
    const rx = lerp(ref.prevX, ref.x, alpha) * sx;
    const ry = lerp(ref.prevY, ref.y, alpha) * sy;
    const refR = Math.max(6.8, baseR * 0.78);
    ctx.save();
    // Soft ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(rx, ry + refR * 0.68, refR * 0.85, refR * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Referee black-and-yellow kit disc
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(rx, ry, refR, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(rx, ry, refR, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(rx - refR * 0.28, ry - refR, refR * 0.56, refR * 2);
    ctx.restore();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(rx, ry, refR, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle "J" / referee collar dot
    ctx.fillStyle = '#0f172a';
    ctx.font = `900 ${Math.max(5.5, refR * 0.78).toFixed(1)}px ui-sans-serif, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('A', rx, ry + 0.5);

    // Raised Yellow or Red Card above referee's head!
    if (ref.cardShown !== 'NONE') {
      const cardPop = prefersReducedMotion ? 1 : 0.92 + Math.abs(Math.sin(animT * 10)) * 0.16;
      const cw = Math.max(6.2, refR * 0.88) * cardPop;
      const ch = Math.max(8.4, refR * 1.18) * cardPop;
      const cardX = rx + refR * 0.62;
      const cardY = ry - refR * 1.65;
      ctx.fillStyle = ref.cardShown === 'RED' ? '#ef4444' : '#facc15';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(cardX - cw * 0.5, cardY - ch * 0.5, cw, ch, 1.5);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // 12d. Golden Celebratory Sparks above Hugging Goal Cluster
  if (isGoalCel && hugAnchor) {
    ctx.save();
    for (let sp = 0; sp < 6; sp++) {
      const ang = animT * 2.1 + (sp / 6) * Math.PI * 2;
      const dist = baseR * (1.85 + Math.sin(animT * 7 + sp * 1.4) * 0.45);
      const spx = hugAnchor.x + Math.cos(ang) * dist;
      const spy = hugAnchor.y - baseR * 0.85 + Math.sin(ang) * dist * 0.55;
      const sR = Math.max(2.2, baseR * 0.24);
      ctx.globalAlpha = prefersReducedMotion ? 0.75 : 0.4 + Math.abs(Math.sin(animT * 9 + sp)) * 0.6;
      ctx.fillStyle = sp % 2 === 0 ? '#fef08a' : '#ffffff';
      ctx.beginPath();
      ctx.moveTo(spx, spy - sR);
      ctx.lineTo(spx + sR * 0.35, spy - sR * 0.35);
      ctx.lineTo(spx + sR, spy);
      ctx.lineTo(spx + sR * 0.35, spy + sR * 0.35);
      ctx.lineTo(spx, spy + sR);
      ctx.lineTo(spx - sR * 0.35, spy + sR * 0.35);
      ctx.lineTo(spx - sR, spy);
      ctx.lineTo(spx - sR * 0.35, spy - sR * 0.35);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 12e. Animated Conflict Sparks above the Confrontation Face-Off!
  if (activeConf) {
    const cxConf = activeConf.spotX * sx;
    const cyConf = activeConf.spotY * sy - baseR * 1.95;
    const bob = prefersReducedMotion ? 0 : Math.sin(animT * 14) * 2.2;
    ctx.save();
    ctx.translate(cxConf, cyConf + bob);
    ctx.fillStyle = activeConf.card === 'RED' ? '#dc2626' : '#f59e0b';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(7.2, baseR * 0.72), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${Math.max(8, baseR * 0.85).toFixed(1)}px ui-sans-serif, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 0, 0.5);
    ctx.restore();
  }

  // 13. The Football (Interpolated X/Y/Z with dynamic ground shadow & scale)
  if (!showTrophyCeremony && tunnelAnim !== 'EXIT') {
    const bx = liveBallX * sx;
    const by = liveBallY * sy;
    const ballScale = 1 + Math.min(0.55, liveBallZ * 0.58);
    const ballR = Math.max(4.6, Math.min(6.8, baseR * 0.52)) * ballScale;
    const ballLiftPx = liveBallZ * 12;

    // Ground shadow
    ctx.save();
    ctx.fillStyle = liveBallZ > 0.04 ? 'rgba(0, 0, 0, 0.44)' : 'rgba(0, 0, 0, 0.5)';
    ctx.beginPath();
    ctx.ellipse(
      bx,
      by + 2.5 + Math.min(9, liveBallZ * 11),
      ballR * (liveBallZ > 0.04 ? 0.92 : 0.85),
      ballR * 0.48,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Subtle penalty spot focus ring when staged for a penalty kick
    if (state.phase === 'PENALTY_SEQUENCE') {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(bx, by, 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Ball body
    ctx.fillStyle =
      activeShot?.type === 'GOL'
        ? '#fcd34d'
        : activeShot?.type === 'DEFESAÇA'
        ? '#a5f3fc'
        : activeShot?.type === 'CHUTE_TRAVE'
        ? '#fb923c'
        : '#ffffff';
    ctx.strokeStyle = activeShot ? '#ffffff' : '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(bx, by - ballLiftPx, ballR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Center pentagon dot
    ctx.fillStyle = activeShot ? '#b45309' : '#0f172a';
    ctx.beginPath();
    ctx.arc(bx, by - ballLiftPx, ballR * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 14. Top-Layer Carrier Broadcast Callout Pill
  if (carrierCallout.active) {
    ctx.save();
    ctx.font = '800 9.5px ui-sans-serif, system-ui, sans-serif';
    const textW = ctx.measureText(carrierCallout.text).width + 12;
    const px = Math.max(textW * 0.5 + 4, Math.min(w - textW * 0.5 - 4, carrierCallout.x));
    const py = Math.max(12, carrierCallout.y);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.92)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(px - textW * 0.5, py - 8, textW, 16, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(carrierCallout.text, px, py + 0.5);
    ctx.restore();
  }
}

/**
 * Hit-tests whether a user click on the Canvas lands on one of the user's on-pitch starters
 * so click-to-substitute remains completely seamless.
 */
export function hitTestUserStarter(
  clickX: number,
  clickY: number,
  width: number,
  height: number,
  starters: Player[],
  state: LiveEngineState,
  redCardPlayerIds: Set<string>
): Player | null {
  const sx = width / 100;
  const sy = height / 100;
  const hitRadius = Math.max(16, Math.min(24, width / 38));
  let best: Player | null = null;
  let bestDist = hitRadius;
  for (let i = 0; i < starters.length; i++) {
    const p = starters[i];
    if (redCardPlayerIds.has(p.id)) continue;
    const ag = state.agents.get(p.id);
    if (!ag) continue;
    const d = Math.hypot(ag.x * sx - clickX, ag.y * sy - clickY);
    if (d <= bestDist) {
      bestDist = d;
      best = p;
    }
  }
  return best;
}
