import { Fixture, MatchEvent } from '../types/game';

export type ShotOutcome = 'goal' | 'on_target' | 'off_target' | 'penalty_goal' | 'card_yellow' | 'card_red' | 'var';

export interface PitchPlotPoint {
  id: string;
  minute: number;
  isHome: boolean;
  /** X coordinate 0..100 on horizontal pitch (home attacks right toward x=100, away attacks left toward x=0) */
  x: number;
  /** Y coordinate 0..100 vertically across pitch width */
  y: number;
  outcome: ShotOutcome;
  xg: number;
  label: string;
  playerName: string;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed: number): () => number {
  let s = seed || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normalizeTeamAttackX(depthFromGoal: number, isHome: boolean): number {
  return isHome ? Math.max(54, Math.min(96.5, 100 - depthFromGoal)) : Math.max(3.5, Math.min(46, depthFromGoal));
}

/**
 * Generates deterministic visual shot-map & event pins from real Fixture stats and events.
 * Works identically for both 2D live matches and instant simulations.
 */
export function buildMatchPitchPlot(fixture: Fixture): PitchPlotPoint[] {
  const rng = createRng(hashSeed(`${fixture.id}_${fixture.homeScore ?? 0}_${fixture.awayScore ?? 0}`));
  const points: PitchPlotPoint[] = [];
  const events: MatchEvent[] = fixture.events || [];

  const homeGoals = fixture.homeScore ?? 0;
  const awayGoals = fixture.awayScore ?? 0;
  const homeShotsTotal = Math.max(homeGoals, fixture.stats?.homeShots ?? Math.max(homeGoals + 4, 7));
  const awayShotsTotal = Math.max(awayGoals, fixture.stats?.awayShots ?? Math.max(awayGoals + 3, 6));
  const homeOnTarget = Math.max(
    homeGoals,
    Math.min(homeShotsTotal, fixture.stats?.homeShotsOnTarget ?? Math.max(homeGoals + 2, Math.round(homeShotsTotal * 0.42)))
  );
  const awayOnTarget = Math.max(
    awayGoals,
    Math.min(awayShotsTotal, fixture.stats?.awayShotsOnTarget ?? Math.max(awayGoals + 2, Math.round(awayShotsTotal * 0.4)))
  );

  let homeGoalEvents = 0;
  let awayGoalEvents = 0;

  for (const ev of events) {
    const isHome = Boolean(ev.isHomeTeam);
    if (ev.type === 'GOL' || ev.type === 'PENALTI_GOL' || ev.type === 'GOL_CONTRA') {
      const isPenalty = ev.type === 'PENALTI_GOL';
      const depth = isPenalty ? 11.2 : 5.5 + rng() * 11.5;
      const y = isPenalty ? 50 : 30 + rng() * 40;
      if (isHome) homeGoalEvents++;
      else awayGoalEvents++;
      points.push({
        id: `ev_${ev.id}`,
        minute: ev.minute,
        isHome,
        x: normalizeTeamAttackX(depth, isHome),
        y,
        outcome: isPenalty ? 'penalty_goal' : 'goal',
        xg: isPenalty ? 0.78 : Number((0.18 + rng() * 0.34).toFixed(2)),
        label: ev.description || `Gol de ${ev.playerName}`,
        playerName: ev.playerName || 'Gol',
      });
    } else if (ev.type === 'CARTAO_AMARELO' || ev.type === 'CARTAO_VERMELHO') {
      const x = isHome ? 22 + rng() * 56 : 22 + rng() * 56;
      const y = 14 + rng() * 72;
      points.push({
        id: `ev_${ev.id}`,
        minute: ev.minute,
        isHome,
        x,
        y,
        outcome: ev.type === 'CARTAO_VERMELHO' ? 'card_red' : 'card_yellow',
        xg: 0,
        label: ev.description || `Cartão para ${ev.playerName}`,
        playerName: ev.playerName || 'Disciplina',
      });
    } else if (
      ev.type === 'VAR_CHECK' ||
      ev.description?.toUpperCase().includes('VAR')
    ) {
      points.push({
        id: `ev_${ev.id}`,
        minute: ev.minute,
        isHome,
        x: normalizeTeamAttackX(10 + rng() * 8, isHome),
        y: 35 + rng() * 30,
        outcome: 'var',
        xg: 0.25,
        label: ev.description || 'Revisão do VAR',
        playerName: ev.playerName || 'VAR',
      });
    }
  }

  const synthesizeSideShots = (
    isHome: boolean,
    goalsLeft: number,
    onTargetLeft: number,
    offTargetCount: number
  ) => {
    for (let i = 0; i < goalsLeft; i++) {
      const depth = 6 + rng() * 11;
      points.push({
        id: `syn_g_${isHome ? 'h' : 'a'}_${i}`,
        minute: Math.max(2, Math.min(90, Math.round(6 + rng() * 82))),
        isHome,
        x: normalizeTeamAttackX(depth, isHome),
        y: 32 + rng() * 36,
        outcome: 'goal',
        xg: Number((0.2 + rng() * 0.3).toFixed(2)),
        label: 'Gol convertido',
        playerName: isHome ? 'Mandante' : 'Visitante',
      });
    }
    for (let i = 0; i < onTargetLeft; i++) {
      const depth = 8 + rng() * 15;
      points.push({
        id: `syn_on_${isHome ? 'h' : 'a'}_${i}`,
        minute: Math.max(2, Math.min(90, Math.round(4 + rng() * 84))),
        isHome,
        x: normalizeTeamAttackX(depth, isHome),
        y: 26 + rng() * 48,
        outcome: 'on_target',
        xg: Number((0.08 + rng() * 0.19).toFixed(2)),
        label: 'Finalização no alvo (defendida)',
        playerName: isHome ? 'Finalização mandante' : 'Finalização visitante',
      });
    }
    for (let i = 0; i < offTargetCount; i++) {
      const depth = 11 + rng() * 21;
      points.push({
        id: `syn_off_${isHome ? 'h' : 'a'}_${i}`,
        minute: Math.max(2, Math.min(90, Math.round(3 + rng() * 86))),
        isHome,
        x: normalizeTeamAttackX(depth, isHome),
        y: 16 + rng() * 68,
        outcome: 'off_target',
        xg: Number((0.02 + rng() * 0.09).toFixed(2)),
        label: 'Finalização para fora / bloqueada',
        playerName: isHome ? 'Finalização mandante' : 'Finalização visitante',
      });
    }
  };

  synthesizeSideShots(
    true,
    Math.max(0, homeGoals - homeGoalEvents),
    Math.max(0, homeOnTarget - homeGoals),
    Math.max(0, homeShotsTotal - homeOnTarget)
  );
  synthesizeSideShots(
    false,
    Math.max(0, awayGoals - awayGoalEvents),
    Math.max(0, awayOnTarget - awayGoals),
    Math.max(0, awayShotsTotal - awayOnTarget)
  );

  return points.sort((a, b) => a.minute - b.minute);
}
