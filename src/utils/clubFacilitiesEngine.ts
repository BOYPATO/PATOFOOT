import {
  AutoTryoutFrequency,
  Club,
  FacilityConstructionProject,
  FacilityType,
  GameSave,
  InboxMessage,
  Player,
  ScoutMissionDepth,
  YouthTryoutTier,
} from '../types/game';
import { addDays, daysBetween, formatCalendarDate } from './calendarUtils';
import {
  getClubEconomyProfile,
  getClubFacilityMonthlyUpkeepBreakdown,
  getClubInfrastructureUpgradeCosts,
} from './clubEconomyScale';
import { recordFinanceLedgerMutation } from './financialFairPlayEngine';
import { ScoutingContinent } from './scoutingRegionsCatalog';

export const MAX_FACILITY_LEVEL = 5;
export const MAX_SIMULTANEOUS_FACILITY_PROJECTS = 2;

export const FACILITY_UPGRADE_DURATION_DAYS: Record<number, number> = {
  2: 14,
  3: 28,
  4: 45,
  5: 60,
};

export const FACILITY_NAMES: Record<FacilityType, string> = {
  youth: 'CT da Base',
  training: 'CT de Treinamento',
  medical: 'Departamento Médico (DM)',
  scouting: 'Central de Olheiros',
  stadium: 'Estádio & Arena',
};

export const FACILITY_DISPLAY_NAMES = FACILITY_NAMES;

export interface YouthFacilitySpecs {
  level: number;
  title: string;
  maxPlayers: number;
  allowedTiers: YouthTryoutTier[];
  candidatesRange: [number, number];
  allowedAutoFrequencies: AutoTryoutFrequency[];
  dailyXpMult: number;
  allowIntenseTraining: boolean;
  potentialBonus: number;
  gemChanceBonus: number;
}

export interface TrainingFacilitySpecs {
  level: number;
  title: string;
  xpMultiplier: number;
  maxCoaches: number;
  maxCoachStars: number;
  fatigueMultiplier: number;
  maxIndividualFocuses: number; // 99 = ilimitado
  postMatchRecoveryBonus: number;
  retrainingSpeedBonusPct: number;
}

export interface MedicalFacilitySpecs {
  level: number;
  title: string;
  recoveryReductionPct: number;
  injuryRiskMultiplier: number;
  interMatchEnergyBonus: number;
  intensiveTreatmentSlots: number;
  intensiveTreatmentCutPct: number;
}

export interface ScoutingFacilitySpecs {
  level: number;
  title: string;
  maxScouts: number;
  maxScoutStars: number;
  maxSimultaneousMissions: number;
  allowedContinents: ScoutingContinent[];
  allowedDepths: ScoutMissionDepth[];
  prospectsRange: [number, number];
  missionCostDiscountPct: number;
  precisionBonus: number;
  potentialCeilingBonus: number;
}

export interface StadiumFacilitySpecs {
  level: number;
  title: string;
  pitchLabel: string;
  homeStrengthBonusPct: number;
  homeFatigueReductionPct: number;
  homeInjuryRiskDelta: number;
  ticketRevenueMultiplier: number;
  maxCapacity: number;
}

export const YOUTH_FACILITY_LEVELS: Record<number, YouthFacilitySpecs> = {
  1: {
    level: 1,
    title: 'Campo de Terra & Alojamento Simples',
    maxPlayers: 32,
    allowedTiers: ['COMUNITARIA'],
    candidatesRange: [2, 2],
    allowedAutoFrequencies: ['OFF'],
    dailyXpMult: 0.8,
    allowIntenseTraining: false,
    potentialBonus: 0,
    gemChanceBonus: 0,
  },
  2: {
    level: 2,
    title: 'Alojamento Regional',
    maxPlayers: 32,
    allowedTiers: ['COMUNITARIA', 'ESTADUAL'],
    candidatesRange: [3, 3],
    allowedAutoFrequencies: ['OFF', 'ANNUAL'],
    dailyXpMult: 1.0,
    allowIntenseTraining: false,
    potentialBonus: 1,
    gemChanceBonus: 0.04,
  },
  3: {
    level: 3,
    title: 'Centro de Formação Oficial',
    maxPlayers: 32,
    allowedTiers: ['COMUNITARIA', 'ESTADUAL'],
    candidatesRange: [3, 4],
    allowedAutoFrequencies: ['OFF', 'ANNUAL', 'QUARTERLY'],
    dailyXpMult: 1.2,
    allowIntenseTraining: true,
    potentialBonus: 2,
    gemChanceBonus: 0.09,
  },
  4: {
    level: 4,
    title: 'Academia de Excelência',
    maxPlayers: 32,
    allowedTiers: ['COMUNITARIA', 'ESTADUAL', 'NACIONAL'],
    candidatesRange: [4, 5],
    allowedAutoFrequencies: ['OFF', 'ANNUAL', 'QUARTERLY', 'MONTHLY'],
    dailyXpMult: 1.4,
    allowIntenseTraining: true,
    potentialBonus: 4,
    gemChanceBonus: 0.16,
  },
  5: {
    level: 5,
    title: 'Academia Classe Mundial',
    maxPlayers: 32,
    allowedTiers: ['COMUNITARIA', 'ESTADUAL', 'NACIONAL'],
    candidatesRange: [5, 6],
    allowedAutoFrequencies: ['OFF', 'ANNUAL', 'QUARTERLY', 'MONTHLY'],
    dailyXpMult: 1.65,
    allowIntenseTraining: true,
    potentialBonus: 6,
    gemChanceBonus: 0.25,
  },
};

export const TRAINING_FACILITY_LEVELS: Record<number, TrainingFacilitySpecs> = {
  1: {
    level: 1,
    title: 'Campo Auxiliar Simples',
    xpMultiplier: 0.85,
    maxCoaches: 2,
    maxCoachStars: 2,
    fatigueMultiplier: 1.15,
    maxIndividualFocuses: 0,
    postMatchRecoveryBonus: 0,
    retrainingSpeedBonusPct: 0,
  },
  2: {
    level: 2,
    title: 'CT Padrão Profissional',
    xpMultiplier: 1.0,
    maxCoaches: 3,
    maxCoachStars: 3,
    fatigueMultiplier: 1.0,
    maxIndividualFocuses: 3,
    postMatchRecoveryBonus: 0,
    retrainingSpeedBonusPct: 5,
  },
  3: {
    level: 3,
    title: 'Complexo Tático & Academia',
    xpMultiplier: 1.18,
    maxCoaches: 4,
    maxCoachStars: 4,
    fatigueMultiplier: 0.9,
    maxIndividualFocuses: 6,
    postMatchRecoveryBonus: 2,
    retrainingSpeedBonusPct: 15,
  },
  4: {
    level: 4,
    title: 'CT de Alta Performance',
    xpMultiplier: 1.38,
    maxCoaches: 4,
    maxCoachStars: 5,
    fatigueMultiplier: 0.8,
    maxIndividualFocuses: 99,
    postMatchRecoveryBonus: 4,
    retrainingSpeedBonusPct: 25,
  },
  5: {
    level: 5,
    title: 'Centro de Excelência Mundial',
    xpMultiplier: 1.6,
    maxCoaches: 4,
    maxCoachStars: 5,
    fatigueMultiplier: 0.7,
    maxIndividualFocuses: 99,
    postMatchRecoveryBonus: 6,
    retrainingSpeedBonusPct: 40,
  },
};

export const MEDICAL_FACILITY_LEVELS: Record<number, MedicalFacilitySpecs> = {
  1: {
    level: 1,
    title: 'Enfermaria Básica',
    recoveryReductionPct: 0.0,
    injuryRiskMultiplier: 1.12,
    interMatchEnergyBonus: 0,
    intensiveTreatmentSlots: 0,
    intensiveTreatmentCutPct: 0,
  },
  2: {
    level: 2,
    title: 'Clínica Integrada',
    recoveryReductionPct: 0.1,
    injuryRiskMultiplier: 1.0,
    interMatchEnergyBonus: 2,
    intensiveTreatmentSlots: 0,
    intensiveTreatmentCutPct: 0,
  },
  3: {
    level: 3,
    title: 'Departamento Médico Especializado',
    recoveryReductionPct: 0.2,
    injuryRiskMultiplier: 0.88,
    interMatchEnergyBonus: 4,
    intensiveTreatmentSlots: 1,
    intensiveTreatmentCutPct: 0.2,
  },
  4: {
    level: 4,
    title: 'Centro de Fisiologia & Crioterapia',
    recoveryReductionPct: 0.3,
    injuryRiskMultiplier: 0.76,
    interMatchEnergyBonus: 6,
    intensiveTreatmentSlots: 2,
    intensiveTreatmentCutPct: 0.3,
  },
  5: {
    level: 5,
    title: 'Instituto Esportivo (REFFIS Elite)',
    recoveryReductionPct: 0.4,
    injuryRiskMultiplier: 0.65,
    interMatchEnergyBonus: 8,
    intensiveTreatmentSlots: 3,
    intensiveTreatmentCutPct: 0.4,
  },
};

export const SCOUTING_FACILITY_LEVELS: Record<number, ScoutingFacilitySpecs> = {
  1: {
    level: 1,
    title: 'Sala de Vídeo Local',
    maxScouts: 1,
    maxScoutStars: 2,
    maxSimultaneousMissions: 1,
    allowedContinents: ['BRASIL'],
    allowedDepths: ['EXPRESSO'],
    prospectsRange: [2, 3],
    missionCostDiscountPct: 0,
    precisionBonus: 0,
    potentialCeilingBonus: 0,
  },
  2: {
    level: 2,
    title: 'Rede Regional de Observação',
    maxScouts: 2,
    maxScoutStars: 3,
    maxSimultaneousMissions: 2,
    allowedContinents: ['BRASIL', 'AMERICA_SUL'],
    allowedDepths: ['EXPRESSO', 'OBSERVACAO_CURTA'],
    prospectsRange: [3, 4],
    missionCostDiscountPct: 0,
    precisionBonus: 0,
    potentialCeilingBonus: 0,
  },
  3: {
    level: 3,
    title: 'Departamento de Scouting',
    maxScouts: 3,
    maxScoutStars: 4,
    maxSimultaneousMissions: 3,
    allowedContinents: ['BRASIL', 'AMERICA_SUL', 'EUROPA', 'AMERICA_NORTE'],
    allowedDepths: ['EXPRESSO', 'OBSERVACAO_CURTA'],
    prospectsRange: [4, 5],
    missionCostDiscountPct: 0,
    precisionBonus: 1,
    potentialCeilingBonus: 1,
  },
  4: {
    level: 4,
    title: 'Central Internacional de Dados',
    maxScouts: 4,
    maxScoutStars: 5,
    maxSimultaneousMissions: 4,
    allowedContinents: [
      'BRASIL',
      'AMERICA_SUL',
      'EUROPA',
      'AMERICA_NORTE',
      'AFRICA',
      'ASIA_OCEANIA',
    ],
    allowedDepths: ['EXPRESSO', 'OBSERVACAO_CURTA', 'IMERSAO_PROFUNDA'],
    prospectsRange: [5, 6],
    missionCostDiscountPct: 10,
    precisionBonus: 1,
    potentialCeilingBonus: 2,
  },
  5: {
    level: 5,
    title: 'Inteligência Global de Elite',
    maxScouts: 5,
    maxScoutStars: 5,
    maxSimultaneousMissions: 5,
    allowedContinents: [
      'BRASIL',
      'AMERICA_SUL',
      'EUROPA',
      'AMERICA_NORTE',
      'AFRICA',
      'ASIA_OCEANIA',
    ],
    allowedDepths: ['EXPRESSO', 'OBSERVACAO_CURTA', 'IMERSAO_PROFUNDA'],
    prospectsRange: [6, 8],
    missionCostDiscountPct: 20,
    precisionBonus: 2,
    potentialCeilingBonus: 4,
  },
};

export const STADIUM_FACILITY_LEVELS: Record<number, StadiumFacilitySpecs> = {
  1: {
    level: 1,
    title: 'Estádio Municipal Simples',
    pitchLabel: 'Irregular',
    homeStrengthBonusPct: 0,
    homeFatigueReductionPct: 0,
    homeInjuryRiskDelta: 0.05,
    ticketRevenueMultiplier: 1.0,
    maxCapacity: 18_000,
  },
  2: {
    level: 2,
    title: 'Estádio Tradicional',
    pitchLabel: 'Regular',
    homeStrengthBonusPct: 1,
    homeFatigueReductionPct: 0,
    homeInjuryRiskDelta: 0,
    ticketRevenueMultiplier: 1.08,
    maxCapacity: 32_000,
  },
  3: {
    level: 3,
    title: 'Arena Reformada',
    pitchLabel: 'Bom',
    homeStrengthBonusPct: 2,
    homeFatigueReductionPct: 4,
    homeInjuryRiskDelta: -0.02,
    ticketRevenueMultiplier: 1.16,
    maxCapacity: 52_000,
  },
  4: {
    level: 4,
    title: 'Arena Moderna',
    pitchLabel: 'Excelente',
    homeStrengthBonusPct: 3,
    homeFatigueReductionPct: 7,
    homeInjuryRiskDelta: -0.05,
    ticketRevenueMultiplier: 1.25,
    maxCapacity: 75_000,
  },
  5: {
    level: 5,
    title: 'Mega Arena Padrão FIFA',
    pitchLabel: 'Tapete Padrão FIFA',
    homeStrengthBonusPct: 4,
    homeFatigueReductionPct: 10,
    homeInjuryRiskDelta: -0.08,
    ticketRevenueMultiplier: 1.35,
    maxCapacity: 120_000,
  },
};

function clampLevel(val: number): number {
  return Math.max(1, Math.min(MAX_FACILITY_LEVEL, Math.round(val || 1)));
}

/**
 * Derives a coherent default Scouting Facility Level for legacy saves
 * that did not store `scoutingFacilityLevel` previously.
 */
export function getDefaultScoutingFacilityLevel(club?: Club): number {
  if (!club) return 2;
  const trainLv = club.finances?.trainingFacilityLevel || 2;
  const youthLv = club.finances?.youthAcademyLevel || 2;
  const rep = club.reputation || 3;
  const avg = Math.round((trainLv + youthLv + Math.min(5, Math.max(1, rep))) / 3);
  return clampLevel(avg);
}

export function getEffectiveFacilityLevel(club: Club | undefined, type: FacilityType): number {
  if (!club) return 2;
  switch (type) {
    case 'youth':
      return clampLevel(club.finances.youthAcademyLevel || 1);
    case 'training':
      return clampLevel(club.finances.trainingFacilityLevel || 2);
    case 'medical':
      return clampLevel(club.finances.medicalFacilityLevel || 2);
    case 'scouting':
      return clampLevel(
        club.finances.scoutingFacilityLevel ?? getDefaultScoutingFacilityLevel(club)
      );
    case 'stadium':
      return clampLevel(club.stadium?.level || club.finances.stadiumLevel || 2);
  }
}

export function getYouthFacilitySpecs(level: number): YouthFacilitySpecs {
  return YOUTH_FACILITY_LEVELS[clampLevel(level)] || YOUTH_FACILITY_LEVELS[1];
}

export function getTrainingFacilitySpecs(level: number): TrainingFacilitySpecs {
  return TRAINING_FACILITY_LEVELS[clampLevel(level)] || TRAINING_FACILITY_LEVELS[2];
}

export function getMedicalFacilitySpecs(level: number): MedicalFacilitySpecs {
  return MEDICAL_FACILITY_LEVELS[clampLevel(level)] || MEDICAL_FACILITY_LEVELS[2];
}

export function getScoutingFacilitySpecs(level: number): ScoutingFacilitySpecs {
  return SCOUTING_FACILITY_LEVELS[clampLevel(level)] || SCOUTING_FACILITY_LEVELS[2];
}

export function getStadiumFacilitySpecs(level: number): StadiumFacilitySpecs {
  return STADIUM_FACILITY_LEVELS[clampLevel(level)] || STADIUM_FACILITY_LEVELS[2];
}

export function getClubMaxYouthPlayers(club?: Club): number {
  if (!club) return 32;
  return getYouthFacilitySpecs(getEffectiveFacilityLevel(club, 'youth')).maxPlayers;
}

export function getClubHomeScoutingContinent(club?: Club): ScoutingContinent {
  if (!club) return 'BRASIL';
  if (club.division === 'EU') return 'EUROPA';
  if (club.division === 'SA') return 'AMERICA_SUL';
  if (club.division === 'WL') {
    const id = club.id || '';
    if (id.startsWith('mls_') || id.startsWith('mx_') || id.startsWith('concacaf_')) {
      return 'AMERICA_NORTE';
    }
    if (id.startsWith('afc_') || id.startsWith('jp_') || id.startsWith('saudi_') || id.startsWith('au_')) {
      return 'ASIA_OCEANIA';
    }
    if (id.startsWith('caf_') || id.startsWith('af_')) {
      return 'AFRICA';
    }
    return 'AMERICA_NORTE';
  }
  return 'BRASIL';
}

export function getAllowedScoutingContinentsForClub(club?: Club): ScoutingContinent[] {
  const lv = getEffectiveFacilityLevel(club, 'scouting');
  const base = [...getScoutingFacilitySpecs(lv).allowedContinents];
  const home = getClubHomeScoutingContinent(club);
  if (!base.includes(home)) {
    base.unshift(home);
  }
  return base;
}

export function getRequiredScoutingLevelForContinent(
  continent: ScoutingContinent,
  club?: Club
): number {
  if (continent === getClubHomeScoutingContinent(club)) return 1;
  for (let lv = 1; lv <= MAX_FACILITY_LEVEL; lv++) {
    if (SCOUTING_FACILITY_LEVELS[lv].allowedContinents.includes(continent)) {
      return lv;
    }
  }
  return 4;
}

export function getRequiredScoutingLevelForDepth(depth: ScoutMissionDepth): number {
  for (let lv = 1; lv <= MAX_FACILITY_LEVEL; lv++) {
    if (SCOUTING_FACILITY_LEVELS[lv].allowedDepths.includes(depth)) {
      return lv;
    }
  }
  return 4;
}

export function getRequiredYouthLevelForTryoutTier(tier: YouthTryoutTier): number {
  for (let lv = 1; lv <= MAX_FACILITY_LEVEL; lv++) {
    if (YOUTH_FACILITY_LEVELS[lv].allowedTiers.includes(tier)) {
      return lv;
    }
  }
  return 4;
}

export function getRequiredYouthLevelForAutoFrequency(freq: AutoTryoutFrequency): number {
  for (let lv = 1; lv <= MAX_FACILITY_LEVEL; lv++) {
    if (YOUTH_FACILITY_LEVELS[lv].allowedAutoFrequencies.includes(freq)) {
      return lv;
    }
  }
  return 4;
}

export function getFacilityUpgradeDurationDays(targetLevel: number): number {
  return FACILITY_UPGRADE_DURATION_DAYS[clampLevel(targetLevel)] ?? 28;
}

export function getFacilityUpgradeCost(club: Club, type: FacilityType): number {
  const costs = getClubInfrastructureUpgradeCosts(club);
  switch (type) {
    case 'youth':
      return costs.youthUpgrade;
    case 'training':
      return costs.trainingUpgrade;
    case 'medical':
      return costs.medicalUpgrade;
    case 'scouting':
      return costs.scoutingUpgrade;
    case 'stadium':
      return costs.stadiumLevelUpgrade;
  }
}

export function getActiveProjectForFacility(
  club: Club,
  type: FacilityType
): FacilityConstructionProject | undefined {
  return (club.finances.activeFacilityProjects || []).find((p) => p.facilityType === type);
}

export interface StartFacilityUpgradeResult {
  success: boolean;
  errorMessage?: string;
  updatedClub?: Club;
  project?: FacilityConstructionProject;
  usedOverdraft?: boolean;
}

export function startFacilityUpgradeProject(params: {
  club: Club;
  facilityType: FacilityType;
  currentDate: string;
  overdraftLimit?: number;
}): StartFacilityUpgradeResult {
  const { club, facilityType, currentDate, overdraftLimit = 0 } = params;
  const currentLevel = getEffectiveFacilityLevel(club, facilityType);

  if (currentLevel >= MAX_FACILITY_LEVEL) {
    return {
      success: false,
      errorMessage: `${FACILITY_NAMES[facilityType]} já atingiu o nível máximo (${MAX_FACILITY_LEVEL}/${MAX_FACILITY_LEVEL}).`,
    };
  }

  const activeProjects = club.finances.activeFacilityProjects || [];
  if (activeProjects.some((p) => p.facilityType === facilityType)) {
    return {
      success: false,
      errorMessage: `${FACILITY_NAMES[facilityType]} já possui uma obra em andamento.`,
    };
  }

  if (activeProjects.length >= MAX_SIMULTANEOUS_FACILITY_PROJECTS) {
    return {
      success: false,
      errorMessage: `Limite de ${MAX_SIMULTANEOUS_FACILITY_PROJECTS} obras simultâneas atingido. Aguarde a inauguração de uma obra atual.`,
    };
  }

  const cost = getFacilityUpgradeCost(club, facilityType);
  const nextBalance = club.finances.balance - cost;
  if (nextBalance < -overdraftLimit) {
    return {
      success: false,
      errorMessage: `Saldo insuficiente! Limite máximo de crédito: -R$ ${overdraftLimit.toLocaleString('pt-BR')}.`,
    };
  }

  const targetLevel = currentLevel + 1;
  const durationDays = getFacilityUpgradeDurationDays(targetLevel);
  const completionDate = addDays(currentDate, durationDays);

  const project: FacilityConstructionProject = {
    id: `proj_${facilityType}_${targetLevel}_${Date.now()}`,
    facilityType,
    facilityName: FACILITY_NAMES[facilityType],
    fromLevel: currentLevel,
    targetLevel,
    startedDate: currentDate,
    completionDate,
    durationDays,
    costPaid: cost,
  };

  const updatedFinances = recordFinanceLedgerMutation(
    {
      ...club.finances,
      scoutingFacilityLevel: getEffectiveFacilityLevel(club, 'scouting'),
      activeFacilityProjects: [...activeProjects, project],
    },
    {
      date: currentDate,
      category: 'INFRASTRUCTURE',
      type: 'EXPENSE',
      amount: cost,
      description: `Obra iniciada: ${project.facilityName} Nv.${targetLevel}/${MAX_FACILITY_LEVEL} (${durationDays}d)`,
      applyToBalance: true,
    }
  );

  return {
    success: true,
    project,
    usedOverdraft: nextBalance < 0,
    updatedClub: {
      ...club,
      finances: updatedFinances,
    },
  };
}

/**
 * Completes any active facility construction projects whose completionDate <= currentDate
 * and emits inauguration inbox notifications.
 */
export function processCompletedFacilityProjects(state: GameSave): GameSave {
  const userClub = state.clubs.find((c) => c.id === state.userClubId);
  if (!userClub) return state;

  const projects = userClub.finances.activeFacilityProjects || [];
  if (projects.length === 0) return state;

  const completed = projects.filter((p) => p.completionDate <= state.currentDate);
  if (completed.length === 0) return state;

  const remaining = projects.filter((p) => p.completionDate > state.currentDate);
  let patchedClub: Club = {
    ...userClub,
    finances: {
      ...userClub.finances,
      activeFacilityProjects: remaining,
    },
    stadium: { ...userClub.stadium },
  };

  const newInbox: InboxMessage[] = [];

  for (const proj of completed) {
    const newLevel = clampLevel(proj.targetLevel);
    if (proj.facilityType === 'youth') {
      patchedClub = {
        ...patchedClub,
        finances: { ...patchedClub.finances, youthAcademyLevel: newLevel },
      };
    } else if (proj.facilityType === 'training') {
      patchedClub = {
        ...patchedClub,
        finances: { ...patchedClub.finances, trainingFacilityLevel: newLevel },
      };
    } else if (proj.facilityType === 'medical') {
      patchedClub = {
        ...patchedClub,
        finances: { ...patchedClub.finances, medicalFacilityLevel: newLevel },
      };
    } else if (proj.facilityType === 'scouting') {
      patchedClub = {
        ...patchedClub,
        finances: { ...patchedClub.finances, scoutingFacilityLevel: newLevel },
      };
    } else if (proj.facilityType === 'stadium') {
      patchedClub = {
        ...patchedClub,
        finances: { ...patchedClub.finances, stadiumLevel: newLevel },
        stadium: { ...patchedClub.stadium, level: newLevel },
      };
    }

    const highlight = getFacilityUpgradeUnlockSummary(proj.facilityType, newLevel);
    newInbox.push({
      id: `fac_done_${proj.id}_${state.currentDate}`,
      title: `Obra Inaugurada: ${proj.facilityName} Nível ${newLevel}/5`,
      message: `As obras de modernização do ${proj.facilityName} foram concluídas em ${formatCalendarDate(
        state.currentDate
      )}! Novo patamar desbloqueado: ${highlight}.`,
      date: state.currentDate,
      round: state.currentRound,
      read: false,
      type: 'FINANCE',
    });
  }

  return {
    ...state,
    clubs: state.clubs.map((c) => (c.id === patchedClub.id ? patchedClub : c)),
    inbox: [...newInbox, ...state.inbox],
  };
}

export function getFacilityUpgradeUnlockSummary(type: FacilityType, level: number): string {
  const lv = clampLevel(level);
  if (type === 'youth') {
    const s = getYouthFacilitySpecs(lv);
    return `${s.title} — ${s.maxPlayers} vagas na base, ${s.candidatesRange[0]}–${s.candidatesRange[1]} garotos/peneira, evolução ${s.dailyXpMult.toFixed(2)}x`;
  }
  if (type === 'training') {
    const s = getTrainingFacilitySpecs(lv);
    return `${s.title} — XP ${s.xpMultiplier.toFixed(2)}x, até ${s.maxCoaches} membros de staff (máx. ${s.maxCoachStars}★)`;
  }
  if (type === 'medical') {
    const s = getMedicalFacilitySpecs(lv);
    const intens =
      s.intensiveTreatmentSlots > 0
        ? `, Tratamento Intensivo (${s.intensiveTreatmentSlots} vaga${s.intensiveTreatmentSlots > 1 ? 's' : ''})`
        : '';
    return `${s.title} — ${Math.round(s.recoveryReductionPct * 100)}% menos tempo no DM${intens}`;
  }
  if (type === 'scouting') {
    const s = getScoutingFacilitySpecs(lv);
    return `${s.title} — até ${s.maxScouts} olheiros (${s.maxScoutStars}★), ${s.maxSimultaneousMissions} missões simultâneas, ${s.prospectsRange[0]}–${s.prospectsRange[1]} nomes/busca`;
  }
  const s = getStadiumFacilitySpecs(lv);
  return `${s.title} — gramado ${s.pitchLabel}, bilheteria ${s.ticketRevenueMultiplier.toFixed(2)}x, teto de ${s.maxCapacity.toLocaleString('pt-BR')} lugares`;
}

export interface FacilityComparisonRow {
  label: string;
  currentValue: string;
  nextValue?: string;
}

export function getFacilityComparisonRows(
  club: Club,
  type: FacilityType
): FacilityComparisonRow[] {
  const lv = getEffectiveFacilityLevel(club, type);
  const nextLv = lv < MAX_FACILITY_LEVEL ? lv + 1 : null;

  if (type === 'youth') {
    const cur = getYouthFacilitySpecs(lv);
    const nxt = nextLv ? getYouthFacilitySpecs(nextLv) : null;
    const tierLabel = (tiers: YouthTryoutTier[]) =>
      tiers.includes('NACIONAL')
        ? 'Local, Estadual e Nacional'
        : tiers.includes('ESTADUAL')
        ? 'Local e Estadual'
        : 'Apenas Local';
    const autoLabel = (freqs: AutoTryoutFrequency[]) =>
      freqs.includes('MONTHLY')
        ? 'Anual, Trimestral e Mensal'
        : freqs.includes('QUARTERLY')
        ? 'Anual e Trimestral'
        : freqs.includes('ANNUAL')
        ? 'Anual'
        : 'Bloqueada';
    return [
      {
        label: 'Vagas na Base',
        currentValue: `${cur.maxPlayers} garotos`,
        nextValue: nxt ? `${nxt.maxPlayers} garotos` : undefined,
      },
      {
        label: 'Peneiras & Pesquisa',
        currentValue: `${tierLabel(cur.allowedTiers)} (${cur.candidatesRange[0]}–${cur.candidatesRange[1]} nomes)`,
        nextValue: nxt
          ? `${tierLabel(nxt.allowedTiers)} (${nxt.candidatesRange[0]}–${nxt.candidatesRange[1]} nomes)`
          : undefined,
      },
      {
        label: 'Peneira Automática',
        currentValue: autoLabel(cur.allowedAutoFrequencies),
        nextValue: nxt ? autoLabel(nxt.allowedAutoFrequencies) : undefined,
      },
      {
        label: 'Evolução & Potencial',
        currentValue: `${cur.dailyXpMult.toFixed(2)}x XP · +${cur.potentialBonus} POT`,
        nextValue: nxt ? `${nxt.dailyXpMult.toFixed(2)}x XP · +${nxt.potentialBonus} POT` : undefined,
      },
    ];
  }

  if (type === 'training') {
    const cur = getTrainingFacilitySpecs(lv);
    const nxt = nextLv ? getTrainingFacilitySpecs(nextLv) : null;
    const fatText = (m: number) =>
      m > 1 ? `+${Math.round((m - 1) * 100)}% fadiga` : m < 1 ? `-${Math.round((1 - m) * 100)}% fadiga` : 'Padrão';
    const indivText = (n: number) => (n >= 99 ? 'Elenco todo' : n === 0 ? 'Bloqueado' : `Até ${n} atletas`);
    return [
      {
        label: 'Multiplicador de XP',
        currentValue: `${cur.xpMultiplier.toFixed(2)}x`,
        nextValue: nxt ? `${nxt.xpMultiplier.toFixed(2)}x` : undefined,
      },
      {
        label: 'Comissão Técnica',
        currentValue: `${cur.maxCoaches} vagas (máx. ${cur.maxCoachStars}★)`,
        nextValue: nxt ? `${nxt.maxCoaches} vagas (máx. ${nxt.maxCoachStars}★)` : undefined,
      },
      {
        label: 'Desgaste & Foco Individual',
        currentValue: `${fatText(cur.fatigueMultiplier)} · ${indivText(cur.maxIndividualFocuses)}`,
        nextValue: nxt
          ? `${fatText(nxt.fatigueMultiplier)} · ${indivText(nxt.maxIndividualFocuses)}`
          : undefined,
      },
      {
        label: 'Pós-jogo & Posição',
        currentValue: `+${cur.postMatchRecoveryBonus}% energia · +${cur.retrainingSpeedBonusPct}% adaptação`,
        nextValue: nxt
          ? `+${nxt.postMatchRecoveryBonus}% energia · +${nxt.retrainingSpeedBonusPct}% adaptação`
          : undefined,
      },
    ];
  }

  if (type === 'medical') {
    const cur = getMedicalFacilitySpecs(lv);
    const nxt = nextLv ? getMedicalFacilitySpecs(nextLv) : null;
    const riskText = (m: number) =>
      m > 1 ? `+${Math.round((m - 1) * 100)}% risco` : m < 1 ? `-${Math.round((1 - m) * 100)}% risco` : 'Padrão';
    const intensText = (s: MedicalFacilitySpecs) =>
      s.intensiveTreatmentSlots > 0
        ? `${s.intensiveTreatmentSlots} vaga${s.intensiveTreatmentSlots > 1 ? 's' : ''} (-${Math.round(
            s.intensiveTreatmentCutPct * 100
          )}% dias)`
        : 'Bloqueado (Nv. 3+)';
    return [
      {
        label: 'Redução de Lesões',
        currentValue: `-${Math.round(cur.recoveryReductionPct * 100)}% tempo no DM`,
        nextValue: nxt ? `-${Math.round(nxt.recoveryReductionPct * 100)}% tempo no DM` : undefined,
      },
      {
        label: 'Prevenção Muscular',
        currentValue: riskText(cur.injuryRiskMultiplier),
        nextValue: nxt ? riskText(nxt.injuryRiskMultiplier) : undefined,
      },
      {
        label: 'Energia entre Jogos',
        currentValue: `+${cur.interMatchEnergyBonus}% recuperação`,
        nextValue: nxt ? `+${nxt.interMatchEnergyBonus}% recuperação` : undefined,
      },
      {
        label: 'Tratamento Intensivo',
        currentValue: intensText(cur),
        nextValue: nxt ? intensText(nxt) : undefined,
      },
    ];
  }

  if (type === 'scouting') {
    const cur = getScoutingFacilitySpecs(lv);
    const nxt = nextLv ? getScoutingFacilitySpecs(nextLv) : null;
    const reachText = (c: ScoutingContinent[]) =>
      c.length >= 6
        ? 'Rede Global (6 regiões)'
        : c.length >= 4
        ? 'Américas + Europa'
        : c.length >= 2
        ? 'Local + América do Sul'
        : 'Apenas País Local';
    const depthText = (d: ScoutMissionDepth[]) =>
      d.includes('IMERSAO_PROFUNDA')
        ? 'Até Imersão (7 dias)'
        : d.includes('OBSERVACAO_CURTA')
        ? 'Até In Loco (3 dias)'
        : 'Apenas Expressa';
    return [
      {
        label: 'Equipe de Olheiros',
        currentValue: `${cur.maxScouts} olheiro${cur.maxScouts > 1 ? 's' : ''} (máx. ${cur.maxScoutStars}★)`,
        nextValue: nxt
          ? `${nxt.maxScouts} olheiros (máx. ${nxt.maxScoutStars}★)`
          : undefined,
      },
      {
        label: 'Missões & Alcance',
        currentValue: `${cur.maxSimultaneousMissions} simult. · ${reachText(cur.allowedContinents)}`,
        nextValue: nxt
          ? `${nxt.maxSimultaneousMissions} simult. · ${reachText(nxt.allowedContinents)}`
          : undefined,
      },
      {
        label: 'Profundidade & Volume',
        currentValue: `${depthText(cur.allowedDepths)} (${cur.prospectsRange[0]}–${cur.prospectsRange[1]} nomes)`,
        nextValue: nxt
          ? `${depthText(nxt.allowedDepths)} (${nxt.prospectsRange[0]}–${nxt.prospectsRange[1]} nomes)`
          : undefined,
      },
      {
        label: 'Custos & Teto de Joias',
        currentValue:
          cur.missionCostDiscountPct > 0
            ? `-${cur.missionCostDiscountPct}% viagens · +${cur.potentialCeilingBonus} POT`
            : `Custo padrão · +${cur.potentialCeilingBonus} POT`,
        nextValue: nxt
          ? nxt.missionCostDiscountPct > 0
            ? `-${nxt.missionCostDiscountPct}% viagens · +${nxt.potentialCeilingBonus} POT`
            : `Custo padrão · +${nxt.potentialCeilingBonus} POT`
          : undefined,
      },
    ];
  }

  // Stadium
  const cur = getStadiumFacilitySpecs(lv);
  const nxt = nextLv ? getStadiumFacilitySpecs(nextLv) : null;
  return [
    {
      label: 'Gramado & Mando',
      currentValue: `${cur.pitchLabel} (+${cur.homeStrengthBonusPct}% força em casa)`,
      nextValue: nxt
        ? `${nxt.pitchLabel} (+${nxt.homeStrengthBonusPct}% força em casa)`
        : undefined,
    },
    {
      label: 'Fadiga do Mandante',
      currentValue:
        cur.homeFatigueReductionPct > 0
          ? `-${cur.homeFatigueReductionPct}% desgaste em casa`
          : 'Sem bônus de gramado',
      nextValue: nxt
        ? nxt.homeFatigueReductionPct > 0
          ? `-${nxt.homeFatigueReductionPct}% desgaste em casa`
          : 'Sem bônus de gramado'
        : undefined,
    },
    {
      label: 'Bilheteria & Camarotes',
      currentValue: `${cur.ticketRevenueMultiplier.toFixed(2)}x receita`,
      nextValue: nxt ? `${nxt.ticketRevenueMultiplier.toFixed(2)}x receita` : undefined,
    },
    {
      label: 'Teto de Capacidade',
      currentValue: `${cur.maxCapacity.toLocaleString('pt-BR')} lugares`,
      nextValue: nxt ? `${nxt.maxCapacity.toLocaleString('pt-BR')} lugares` : undefined,
    },
  ];
}

export function getFacilityMonthlyUpkeepByType(club: Club, type: FacilityType): number {
  const b = getClubFacilityMonthlyUpkeepBreakdown(club);
  switch (type) {
    case 'youth':
      return b.youthUpkeep;
    case 'training':
      return b.trainingUpkeep;
    case 'medical':
      return b.medicalUpkeep;
    case 'scouting':
      return b.scoutingUpkeep;
    case 'stadium':
      return b.stadiumUpkeep;
  }
}

export function getProjectProgressInfo(
  project: FacilityConstructionProject,
  currentDate: string
): {
  daysRemaining: number;
  elapsedDays: number;
  progressPct: number;
} {
  const total = Math.max(1, project.durationDays);
  const remaining = Math.max(0, daysBetween(currentDate, project.completionDate));
  const elapsed = Math.max(0, Math.min(total, total - remaining));
  const progressPct = Math.min(100, Math.max(4, Math.round((elapsed / total) * 100)));
  return { daysRemaining: remaining, elapsedDays: elapsed, progressPct };
}

/**
 * DM Level 3+ Special Feature: Intensive Medical Treatment.
 * Cuts remaining injury days by 20% (Nv.3), 30% (Nv.4), or 40% (Nv.5) for a medical fee.
 */
export function getIntensiveTreatmentCost(club: Club, player: Player): number {
  const mult = Math.max(0.12, getClubEconomyProfile(club).facilityMult);
  const days = player.injuryDetails?.remainingDays || player.injuryWeeks * 7 || 10;
  const raw = (85_000 + days * 9_000) * mult;
  const step = raw < 25_000 ? 1_000 : 5_000;
  return Math.max(8_000, Math.round(raw / step) * step);
}

export function getActiveIntensiveTreatmentsCount(club: Club): number {
  return club.squad.filter(
    (p) => (p.injuryWeeks > 0 || Boolean(p.injuryDetails)) && Boolean(p.injuryDetails?.intensiveTreated)
  ).length;
}

export function applyIntensiveMedicalTreatment(params: {
  club: Club;
  playerId: string;
  currentDate: string;
}): {
  success: boolean;
  errorMessage?: string;
  updatedClub?: Club;
  daysSaved?: number;
  newRemainingDays?: number;
  cost?: number;
} {
  const { club, playerId, currentDate } = params;
  const medLv = getEffectiveFacilityLevel(club, 'medical');
  const specs = getMedicalFacilitySpecs(medLv);

  if (specs.intensiveTreatmentSlots <= 0) {
    return {
      success: false,
      errorMessage: 'O Tratamento Intensivo no DM exige Departamento Médico Nível 3 ou superior.',
    };
  }

  const player = club.squad.find((p) => p.id === playerId);
  if (!player || (!player.injuryDetails && player.injuryWeeks <= 0)) {
    return { success: false, errorMessage: 'Atleta não está lesionado no momento.' };
  }

  if (player.injuryDetails?.intensiveTreated) {
    return {
      success: false,
      errorMessage: `${player.name} já está passando pelo protocolo de Tratamento Intensivo.`,
    };
  }

  const activeSlots = getActiveIntensiveTreatmentsCount(club);
  if (activeSlots >= specs.intensiveTreatmentSlots) {
    return {
      success: false,
      errorMessage: `Seu DM Nv.${medLv} comporta até ${specs.intensiveTreatmentSlots} tratamento${
        specs.intensiveTreatmentSlots > 1 ? 's' : ''
      } intensivo${specs.intensiveTreatmentSlots > 1 ? 's' : ''} simultâneo${
        specs.intensiveTreatmentSlots > 1 ? 's' : ''
      }.`,
    };
  }

  const currentDays = player.injuryDetails?.remainingDays || Math.max(3, player.injuryWeeks * 7);
  if (currentDays <= 2) {
    return {
      success: false,
      errorMessage: `${player.name} já está a poucos dias da alta médica natural.`,
    };
  }

  const cost = getIntensiveTreatmentCost(club, player);
  if (club.finances.balance < cost) {
    return {
      success: false,
      errorMessage: `Saldo insuficiente para custear o Tratamento Intensivo (R$ ${cost.toLocaleString('pt-BR')}).`,
    };
  }

  const daysSaved = Math.max(1, Math.round(currentDays * specs.intensiveTreatmentCutPct));
  const nextDays = Math.max(1, currentDays - daysSaved);
  const nextWeeks = Math.max(1, Math.ceil(nextDays / 7));

  const updatedSquad = club.squad.map((p) => {
    if (p.id !== player.id) return p;
    return {
      ...p,
      injuryWeeks: nextWeeks,
      injuryDetails: p.injuryDetails
        ? {
            ...p.injuryDetails,
            remainingDays: nextDays,
            intensiveTreated: true,
            intensiveTreatmentDaysSaved: daysSaved,
            treatmentPlan: `${p.injuryDetails.treatmentPlan} + Protocolo Intensivo REFFIS Nv.${medLv} (-${daysSaved}d).`,
          }
        : undefined,
    };
  });

  const updatedFinances = recordFinanceLedgerMutation(club.finances, {
    date: currentDate,
    category: 'INFRASTRUCTURE',
    type: 'EXPENSE',
    amount: cost,
    description: `Tratamento Intensivo DM: ${player.name} (-${daysSaved} dias)`,
    applyToBalance: true,
  });

  return {
    success: true,
    daysSaved,
    newRemainingDays: nextDays,
    cost,
    updatedClub: {
      ...club,
      squad: updatedSquad,
      finances: updatedFinances,
    },
  };
}
