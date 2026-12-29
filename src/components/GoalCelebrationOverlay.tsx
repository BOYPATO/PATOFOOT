import React, { useEffect, useRef } from 'react';

export interface ActiveGoalCelebration {
  eventId: string;
  scorerName: string;
  assistName?: string;
  minute: number;
  teamName: string;
  primaryColor: string;
  secondaryColor: string;
  isPenalty?: boolean;
}

interface GoalCelebrationOverlayProps {
  celebration: ActiveGoalCelebration | null;
  onComplete: (eventId: string) => void;
}

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  aspect: number;
  rotation: number;
  vr: number;
  color: string;
  life: number;
  maxLife: number;
  wobble: number;
  wobbleSpeed: number;
}

interface FireworkRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  gravity: number;
}

const CELEBRATION_DURATION_MS = 2100;
const REDUCED_MOTION_DURATION_MS = 1600;

export const GoalCelebrationOverlay: React.FC<GoalCelebrationOverlayProps> = ({
  celebration,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!celebration) return;
    const eventId = celebration.eventId;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        onCompleteRef.current(eventId);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      const t = window.setTimeout(() => onCompleteRef.current(eventId), REDUCED_MOTION_DURATION_MS);
      return () => {
        window.clearTimeout(t);
        window.removeEventListener('keydown', handleKeyDown);
      };
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      const t = window.setTimeout(() => onCompleteRef.current(eventId), CELEBRATION_DURATION_MS);
      return () => {
        window.clearTimeout(t);
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      const t = window.setTimeout(() => onCompleteRef.current(eventId), CELEBRATION_DURATION_MS);
      return () => {
        window.clearTimeout(t);
        window.removeEventListener('keydown', handleKeyDown);
      };
    }

    const palette = [
      celebration.primaryColor || '#10b981',
      celebration.secondaryColor || '#f8fafc',
      '#facc15',
      '#ffffff',
      '#34d399',
      '#38bdf8',
    ];

    let rafId = 0;
    let width = canvas.clientWidth || 800;
    let height = canvas.clientHeight || 480;

    const resize = () => {
      const parent = canvas.parentElement;
      const w = parent?.clientWidth || canvas.clientWidth || 800;
      const h = parent?.clientHeight || canvas.clientHeight || 480;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = w;
      height = h;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const confetti: ConfettiParticle[] = [];
    const rockets: FireworkRocket[] = [];
    const sparks: FireworkSpark[] = [];

    const spawnConfettiBurst = (originX: number, originY: number, dirX: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = (dirX > 0 ? -Math.PI * 0.34 : -Math.PI * 0.66) + (Math.random() - 0.5) * 0.85;
        const speed = 5.4 + Math.random() * 6.8;
        confetti.push({
          x: originX + (Math.random() - 0.5) * 18,
          y: originY + (Math.random() - 0.5) * 12,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - Math.random() * 2.5,
          size: 5 + Math.random() * 6,
          aspect: 0.45 + Math.random() * 0.4,
          rotation: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.25,
          color: palette[Math.floor(Math.random() * palette.length)],
          life: 0,
          maxLife: 88 + Math.random() * 48,
          wobble: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.08 + Math.random() * 0.09,
        });
      }
    };

    const spawnTopConfettiShower = (count: number) => {
      for (let i = 0; i < count; i++) {
        confetti.push({
          x: Math.random() * width,
          y: -15 - Math.random() * 80,
          vx: (Math.random() - 0.5) * 2.2,
          vy: 1.9 + Math.random() * 2.8,
          size: 4 + Math.random() * 5.5,
          aspect: 0.45 + Math.random() * 0.45,
          rotation: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.2,
          color: palette[Math.floor(Math.random() * palette.length)],
          life: 0,
          maxLife: 92 + Math.random() * 48,
          wobble: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.06 + Math.random() * 0.08,
        });
      }
    };

    const spawnFireworkRocket = (xRatio: number, targetYRatio: number) => {
      rockets.push({
        x: width * xRatio,
        y: height + 10,
        vx: (Math.random() - 0.5) * 1.6,
        vy: -(8.8 + Math.random() * 2.8),
        targetY: height * targetYRatio,
        color: palette[Math.floor(Math.random() * palette.length)],
        trail: [],
      });
    };

    const explodeFirework = (x: number, y: number, baseColor: string) => {
      const secondary = palette[Math.floor(Math.random() * palette.length)];
      const count = 38 + Math.floor(Math.random() * 16);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = 1.8 + Math.random() * 4.4;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? baseColor : secondary,
          size: 1.8 + Math.random() * 2.2,
          life: 0,
          maxLife: 38 + Math.random() * 24,
          gravity: 0.07 + Math.random() * 0.03,
        });
      }
    };

    // Punchy initial celebratory cannons & fireworks
    spawnConfettiBurst(width * 0.06, height * 0.96, 1, 52);
    spawnConfettiBurst(width * 0.94, height * 0.96, -1, 52);
    spawnTopConfettiShower(42);
    spawnFireworkRocket(0.22, 0.24);
    spawnFireworkRocket(0.78, 0.22);

    const startTime = performance.now();
    let wave2Fired = false;

    const tick = (now: number) => {
      const elapsed = now - startTime;

      if (!wave2Fired && elapsed >= 520) {
        wave2Fired = true;
        spawnFireworkRocket(0.5, 0.2);
        spawnFireworkRocket(0.18, 0.34);
        spawnFireworkRocket(0.82, 0.32);
        spawnConfettiBurst(width * 0.12, height * 0.96, 1, 24);
        spawnConfettiBurst(width * 0.88, height * 0.96, -1, 24);
      }

      ctx.clearRect(0, 0, width, height);

      // Update & render fireworks rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy *= 0.985;

        if (r.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(r.trail[0].x, r.trail[0].y);
          for (let t = 1; t < r.trail.length; t++) {
            ctx.lineTo(r.trail[t].x, r.trail[t].y);
          }
          ctx.strokeStyle = r.color;
          ctx.lineWidth = 2.2;
          ctx.globalAlpha = 0.7;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.95;
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -1.2) {
          explodeFirework(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      // Update & render fireworks sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += 1;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        s.vx *= 0.97;
        s.vy = s.vy * 0.97 + s.gravity;
        s.x += s.vx;
        s.y += s.vy;

        const alpha = Math.max(0, 1 - s.life / s.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
        ctx.fill();
      }

      // Update & render confetti
      for (let i = confetti.length - 1; i >= 0; i--) {
        const p = confetti[i];
        p.life += 1;
        if (p.life >= p.maxLife || p.y > height + 30) {
          confetti.splice(i, 1);
          continue;
        }
        p.wobble += p.wobbleSpeed;
        p.vx *= 0.985;
        p.vy = Math.min(4.8, p.vy * 0.992 + 0.12);
        p.x += p.vx + Math.sin(p.wobble) * 0.7;
        p.y += p.vy;
        p.rotation += p.vr;

        const fadeStart = p.maxLife * 0.72;
        const alpha =
          p.life < fadeStart
            ? 0.96
            : Math.max(0, 0.96 * (1 - (p.life - fadeStart) / (p.maxLife - fadeStart)));

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(1, Math.cos(p.wobble));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -(p.size * p.aspect) / 2, p.size, p.size * p.aspect);
        ctx.restore();
      }

      ctx.globalAlpha = 1;

      if (elapsed < CELEBRATION_DURATION_MS) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
        onCompleteRef.current(eventId);
      }
    };

    window.addEventListener('resize', resize);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [celebration]);

  if (!celebration) return null;

  const handleDismiss = () => onComplete(celebration.eventId);

  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center overflow-hidden cursor-pointer"
      aria-live="polite"
      onClick={handleDismiss}
      title="Clique para fechar"
    >
      {/* Fireworks & Confetti Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* Wide Translucent Broadcast GOOOL! Ribbon */}
      <div
        className="relative w-[94%] max-w-2xl px-6 py-3.5 sm:py-4 text-center animate-in zoom-in-95 fade-in duration-200 border-y-2 shadow-[0_12px_48px_rgba(0,0,0,0.65)] backdrop-blur-[3px]"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${celebration.primaryColor || '#b91c1c'}c8 18%, ${celebration.primaryColor || '#b91c1c'}e6 50%, ${celebration.primaryColor || '#b91c1c'}c8 82%, transparent 100%)`,
          borderColor: celebration.secondaryColor || '#facc15',
        }}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleDismiss();
          }}
          aria-label="Fechar aviso de gol"
          className="absolute top-2 right-3 sm:right-6 px-2.5 py-0.5 rounded-full bg-black/50 hover:bg-black/75 border border-white/25 text-white text-[10px] sm:text-[11px] font-bold tracking-wide cursor-pointer transition-colors"
        >
          Fechar ×
        </button>

        <div className="text-4xl sm:text-5xl font-black font-display italic tracking-[0.18em] text-white leading-none drop-shadow-[0_4px_14px_rgba(0,0,0,0.7)]">
          {celebration.isPenalty ? 'GOL!' : 'GOOOL!'}
        </div>

        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-xs sm:text-sm font-extrabold text-white drop-shadow">
          <span className="font-mono tabular-nums px-1.5 py-0.5 rounded bg-black/45 text-amber-300 text-[11px]">
            {celebration.minute}&apos;
          </span>
          <span className="tracking-tight">{celebration.scorerName}</span>
          <span className="text-white/50">·</span>
          <span className="text-white/85 uppercase text-[11px] tracking-wider">
            {celebration.teamName}
          </span>
          {celebration.assistName && (
            <>
              <span className="text-white/50">·</span>
              <span className="text-amber-200 text-[11px] font-bold">
                Assist.: {celebration.assistName}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
