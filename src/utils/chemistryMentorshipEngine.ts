import { Club, MentorshipPair, Player, SquadChemistryState } from '../types/game';
import {
  canPlayerShiftOvrInSeason,
  getSeasonalProgressionMultiplier,
} from './clubRatingsEngine';

export const MAX_ACTIVE_MENTORSHIPS = 3;

export interface ChemistryLinkSummary {
  playerAId: string;
  playerBId: string;
  playerAName: string;
  playerBName: string;
  sector: 'DEF' | 'MEI' | 'ATA' | 'MISTO';
  matchesTogether: number;
  tier: 'INICIANTE' | 'ENTROSADA' | 'TELEPATICA';
}

export interface ClubChemistryReport {
  overallChemistry: number; // 0..100
  defenseChemistry: number; // 0..100
  midfieldChemistry: number; // 0..100
  attackChemistry: number; // 0..100
  matchOvrBonus: number; // 0..+2.8 effective OVR impact
  passAccuracyBonusPct: number; // 0..+8%
  strongLinks: ChemistryLinkSummary[];
  statusLabel: string;
}

export function makeChemistryPairKey(idA: string, idB: string): string {
  return idA < idB ? `${idA}::${idB}` : `${idB}::${idA}`;
}

function getPlayerSector(p: Player): 'DEF' | 'MEI' | 'ATA' {
  if (p.position === 'GK' || p.position === 'DF') return 'DEF';
  if (p.position === 'FW') return 'ATA';
  return 'MEI';
}

/**
 * Evaluates current starter squad chemistry based on matches played together,
 * shared nationality, veteran leadership, and morale.
 */
export function evaluateClubChemistry(club: Club): ClubChemistryReport {
  const starters = (club.squad || []).filter((p) => p.isStarter);
  if (starters.length < 2) {
    return {
      overallChemistry: 50,
      defenseChemistry: 50,
      midfieldChemistry: 50,
      attackChemistry: 50,
      matchOvrBonus: 0,
      passAccuracyBonusPct: 0,
      strongLinks: [],
      statusLabel: 'Em Formação',
    };
  }

  const pairMatches = club.chemistryState?.pairMatches || {};
  const sectorAccum: Record<'DEF' | 'MEI' | 'ATA', { sum: number; count: number }> = {
    DEF: { sum: 0, count: 0 },
    MEI: { sum: 0, count: 0 },
    ATA: { sum: 0, count: 0 },
  };
  const strongLinks: ChemistryLinkSummary[] = [];

  let totalScore = 0;
  let pairCount = 0;

  for (let i = 0; i < starters.length; i++) {
    for (let j = i + 1; j < starters.length; j++) {
      const a = starters[i];
      const b = starters[j];
      const secA = getPlayerSector(a);
      const secB = getPlayerSector(b);
      const key = makeChemistryPairKey(a.id, b.id);
      const recorded = pairMatches[key] ?? 0;
      // Baseline cohesion from existing season appearances so Day 1 teams don't start at 0
      const inferredBase = Math.min(8, Math.round(Math.min(a.matches || 0, b.matches || 0) * 0.55));
      const effectiveMatches = recorded + inferredBase;

      let linkScore = 54 + Math.min(36, effectiveMatches * 2.1);
      if (a.nationality && b.nationality && a.nationality === b.nationality) {
        linkScore += 5;
      }
      if (secA === secB) {
        linkScore += 4;
      }
      if (
        (a.morale === 'Excelente' || a.morale === 'Boa') &&
        (b.morale === 'Excelente' || b.morale === 'Boa')
      ) {
        linkScore += 3;
      }
      linkScore = Math.min(100, Math.max(35, linkScore));

      totalScore += linkScore;
      pairCount++;

      if (secA === secB) {
        sectorAccum[secA].sum += linkScore;
        sectorAccum[secA].count++;
      }

      if (effectiveMatches >= 4) {
        strongLinks.push({
          playerAId: a.id,
          playerBId: b.id,
          playerAName: a.name,
          playerBName: b.name,
          sector: secA === secB ? secA : 'MISTO',
          matchesTogether: effectiveMatches,
          tier:
            effectiveMatches >= 18
              ? 'TELEPATICA'
              : effectiveMatches >= 9
              ? 'ENTROSADA'
              : 'INICIANTE',
        });
      }
    }
  }

  const overallChemistry = Math.round(
    Math.min(100, Math.max(40, pairCount > 0 ? totalScore / pairCount : 58))
  );
  const defenseChemistry =
    sectorAccum.DEF.count > 0
      ? Math.round(sectorAccum.DEF.sum / sectorAccum.DEF.count)
      : overallChemistry;
  const midfieldChemistry =
    sectorAccum.MEI.count > 0
      ? Math.round(sectorAccum.MEI.sum / sectorAccum.MEI.count)
      : overallChemistry;
  const attackChemistry =
    sectorAccum.ATA.count > 0
      ? Math.round(sectorAccum.ATA.sum / sectorAccum.ATA.count)
      : overallChemistry;

  // Real gameplay bonus: chemistry >= 62 scales smoothly up to +2.6 OVR
  const matchOvrBonus =
    overallChemistry >= 62
      ? Number((((overallChemistry - 60) / 40) * 2.6).toFixed(2))
      : overallChemistry < 48
      ? -0.8
      : 0;

  const passAccuracyBonusPct =
    overallChemistry >= 65
      ? Math.round(((overallChemistry - 60) / 40) * 8)
      : 0;

  strongLinks.sort((a, b) => b.matchesTogether - a.matchesTogether);

  const statusLabel =
    overallChemistry >= 88
      ? 'Telepático'
      : overallChemistry >= 76
      ? 'Muito Entrosado'
      : overallChemistry >= 64
      ? 'Sólido'
      : 'Em Adaptação';

  return {
    overallChemistry,
    defenseChemistry,
    midfieldChemistry,
    attackChemistry,
    matchOvrBonus,
    passAccuracyBonusPct,
    strongLinks: strongLinks.slice(0, 8),
    statusLabel,
  };
}

/**
 * Increments chemistry counters for every pair of starters who played together in a match.
 */
export function recordMatchStarterChemistry(
  club: Club,
  starterIds: string[],
  dateIso?: string
): Club {
  const validIds = starterIds.filter(Boolean);
  if (validIds.length < 2) return club;
  const prevMap = club.chemistryState?.pairMatches || {};
  const nextMap: Record<string, number> = { ...prevMap };

  for (let i = 0; i < validIds.length; i++) {
    for (let j = i + 1; j < validIds.length; j++) {
      const key = makeChemistryPairKey(validIds[i], validIds[j]);
      nextMap[key] = Math.min(99, (nextMap[key] || 0) + 1);
    }
  }

  // Keep memory lean by pruning keys of players no longer in squad
  const squadIdSet = new Set((club.squad || []).map((p) => p.id));
  const prunedMap: Record<string, number> = {};
  for (const [key, val] of Object.entries(nextMap)) {
    const [a, b] = key.split('::');
    if (squadIdSet.has(a) && squadIdSet.has(b)) {
      prunedMap[key] = val;
    }
  }

  const nextState: SquadChemistryState = {
    pairMatches: prunedMap,
    lastUpdatedDate: dateIso || club.chemistryState?.lastUpdatedDate,
  };

  return {
    ...club,
    chemistryState: nextState,
  };
}

export function getEligibleMentors(club: Club): Player[] {
  const squad = club.squad || [];
  if (squad.length === 0) return [];
  const avgOvr = squad.reduce((s, p) => s + p.overall, 0) / squad.length;
  return squad
    .filter((p) => p.age >= 27 && p.overall >= Math.floor(avgOvr - 3))
    .sort((a, b) => b.overall - a.overall || b.age - a.age);
}

export function getEligibleProteges(club: Club): Player[] {
  return (club.squad || [])
    .filter((p) => p.age <= 22)
    .sort((a, b) => b.overall - a.overall || a.age - b.age);
}

export function computeMentorshipCompatibility(
  mentor: Player,
  protege: Player
): { score: number; label: string; xpBoostPct: number } {
  let score = 55;
  if (mentor.detailedRole === protege.detailedRole) score += 28;
  else if (mentor.position === protege.position) score += 18;
  else if (getPlayerSector(mentor) === getPlayerSector(protege)) score += 10;

  if (mentor.nationality && protege.nationality && mentor.nationality === protege.nationality) {
    score += 7;
  }
  if (mentor.overall - protege.overall >= 4) score += 8;
  if (mentor.age >= 30) score += 5;

  const clamped = Math.min(99, Math.max(45, score));
  const xpBoostPct = Math.round(25 + ((clamped - 45) / 54) * 35); // +25% to +60% XP
  const label =
    clamped >= 86
      ? 'Afinidade Ideal'
      : clamped >= 72
      ? 'Alta Sintonia'
      : 'Boa Referência';

  return { score: clamped, label, xpBoostPct };
}

/**
 * Advances active mentorship pairs after a training session or matchday.
 * Awards bonus XP to the protégé and transfers the mentor's specialSkill at 100% progress.
 */
export function advanceClubMentorships(
  club: Club,
  progressDelta: number = 14
): { updatedClub: Club; notices: string[] } {
  const pairs = club.mentorshipPairs || [];
  if (pairs.length === 0) return { updatedClub: club, notices: [] };

  const squadById = new Map<string, Player>(club.squad.map((p) => [p.id, p]));
  const notices: string[] = [];
  const nextSquadMap = new Map<string, Player>(squadById);
  const nextPairs: MentorshipPair[] = [];

  for (const pair of pairs) {
    const mentor = nextSquadMap.get(pair.mentorId);
    const protege = nextSquadMap.get(pair.protegeId);
    if (!mentor || !protege) continue;

    const compat = computeMentorshipCompatibility(mentor, protege);
    const scaledDelta = Math.max(6, Math.round(progressDelta * (0.85 + compat.score / 250)));
    const nextProgress = Math.min(100, pair.progress + scaledDelta);
    const upSeasonMult = getSeasonalProgressionMultiplier(protege, 'UP');
    const rawBonusXp = 1.0 + (compat.xpBoostPct / 100) * 1.4;
    const bonusXp = Math.round(rawBonusXp * upSeasonMult * 10) / 10;
    const maxPot = protege.potential ?? Math.min(94, protege.overall + 5);

    let updatedProtege: Player = {
      ...protege,
      trainingProgress: Math.min(99, Math.round(((protege.trainingProgress || 0) + bonusXp) * 10) / 10),
    };

    // Level up protégé OVR if trainingProgress threshold crossed within potential and seasonal cap
    if (
      (protege.trainingProgress || 0) + bonusXp >= 100 &&
      protege.overall < maxPot &&
      protege.overall < 94 &&
      canPlayerShiftOvrInSeason(protege, 'UP')
    ) {
      const overflow = Math.max(0, Math.round(((protege.trainingProgress || 0) + bonusXp - 100) * 10) / 10);
      updatedProtege = {
        ...updatedProtege,
        overall: Math.min(94, protege.overall + 1),
        trainingProgress: Math.min(99, overflow),
        evolutionsCount: (protege.evolutionsCount || 0) + 1,
        marketValue: Math.round(protege.marketValue * 1.1),
      };
      notices.push(
        `🎓 Mentoria: ${protege.name} evoluiu para OVR ${updatedProtege.overall} sob tutela de ${mentor.name}!`
      );
    }

    let completedTrait = pair.completedTrait;
    if (nextProgress >= 100 && pair.progress < 100) {
      const inheritedTrait = mentor.specialSkill || 'Mentalidade Vencedora';
      completedTrait = inheritedTrait;
      updatedProtege = {
        ...updatedProtege,
        specialSkill: inheritedTrait,
        morale: 'Excelente',
      };
      notices.push(
        `⭐ Mentoria Concluída: ${protege.name} absorveu a característica "${inheritedTrait}" de ${mentor.name}!`
      );
    }

    nextSquadMap.set(protege.id, updatedProtege);
    nextPairs.push({
      ...pair,
      progress: nextProgress,
      sessionsCompleted: pair.sessionsCompleted + 1,
      completedTrait,
    });
  }

  const updatedSquad = club.squad.map((p) => nextSquadMap.get(p.id) || p);

  return {
    updatedClub: {
      ...club,
      squad: updatedSquad,
      mentorshipPairs: nextPairs,
    },
    notices,
  };
}
