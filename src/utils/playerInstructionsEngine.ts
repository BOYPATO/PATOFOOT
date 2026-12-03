import {
  Club,
  Player,
  PlayerTacticalInstruction,
  Position,
  TacticalSettings,
} from '../types/game';

export interface PlayerInstructionMeta {
  id: PlayerTacticalInstruction;
  label: string;
  shortLabel: string;
  positions: Position[];
  description: string;
  effectSummary: string;
  attackBonus: number;
  midfieldBonus: number;
  defenseBonus: number;
  fatigueMultiplier: number; // 1.0 = neutral, >1 = more tiring, <1 = conserves energy
  cardRiskBonus: number; // additive % risk per match
  goalWeightBonus: number; // multiplier delta for scoring probability
  assistWeightBonus: number; // multiplier delta for assist probability
  pitchOffsetX: number; // shift along attacking axis (- = deeper, + = further forward)
  pitchOffsetY: number; // shift toward flanks (+ = wider, - = central)
}

export const PLAYER_INSTRUCTIONS_CATALOG: Record<PlayerTacticalInstruction, PlayerInstructionMeta> = {
  PADRAO: {
    id: 'PADRAO',
    label: 'Função Padrão',
    shortLabel: 'Padrão',
    positions: ['GK', 'DF', 'MF', 'FW'],
    description: 'Segue o posicionamento natural da formação sem ordens extras.',
    effectSummary: 'Equilíbrio padrão',
    attackBonus: 0,
    midfieldBonus: 0,
    defenseBonus: 0,
    fatigueMultiplier: 1.0,
    cardRiskBonus: 0,
    goalWeightBonus: 0,
    assistWeightBonus: 0,
    pitchOffsetX: 0,
    pitchOffsetY: 0,
  },
  GOLEIRO_LINHA: {
    id: 'GOLEIRO_LINHA',
    label: 'Goleiro-Linha (Líbero)',
    shortLabel: 'Goleiro-Linha',
    positions: ['GK'],
    description: 'Joga adiantado para cortar lançamentos nas costas da zaga.',
    effectSummary: '+Defesa contra contragolpe · +Saída de bola',
    attackBonus: 0.25,
    midfieldBonus: 0.35,
    defenseBonus: 0.55,
    fatigueMultiplier: 1.04,
    cardRiskBonus: 0.01,
    goalWeightBonus: 0,
    assistWeightBonus: 0.05,
    pitchOffsetX: 4,
    pitchOffsetY: 0,
  },
  SAIDA_CURTA: {
    id: 'SAIDA_CURTA',
    label: 'Saída Curta Construída',
    shortLabel: 'Saída Curta',
    positions: ['GK'],
    description: 'Prioriza passes curtos para zagueiros e volantes iniciarem a jogada.',
    effectSummary: '+Controle de posse · -Desgaste da zaga',
    attackBonus: 0.1,
    midfieldBonus: 0.65,
    defenseBonus: 0.2,
    fatigueMultiplier: 0.96,
    cardRiskBonus: 0,
    goalWeightBonus: 0,
    assistWeightBonus: 0,
    pitchOffsetX: 1,
    pitchOffsetY: 0,
  },
  FICAR_NA_DEFESA: {
    id: 'FICAR_NA_DEFESA',
    label: 'Ficar na Defesa',
    shortLabel: 'Ficar Atrás',
    positions: ['DF'],
    description: 'Mantém a linha defensiva protegida e evita subidas ao ataque.',
    effectSummary: '+1.2 Defesa · -10% desgaste físico',
    attackBonus: -0.35,
    midfieldBonus: 0.1,
    defenseBonus: 1.2,
    fatigueMultiplier: 0.9,
    cardRiskBonus: -0.01,
    goalWeightBonus: -0.35,
    assistWeightBonus: -0.3,
    pitchOffsetX: -5,
    pitchOffsetY: -2,
  },
  SUBIR_AO_ATAQUE: {
    id: 'SUBIR_AO_ATAQUE',
    label: 'Subir ao Ataque (Ultrapassagem)',
    shortLabel: 'Subir Ataque',
    positions: ['DF'],
    description: 'Apoia constantemente a linha de fundo para cruzar e finalizar.',
    effectSummary: '+1.1 Ataque · +Assistências · +12% desgaste',
    attackBonus: 1.1,
    midfieldBonus: 0.35,
    defenseBonus: -0.65,
    fatigueMultiplier: 1.12,
    cardRiskBonus: 0.01,
    goalWeightBonus: 0.2,
    assistWeightBonus: 0.55,
    pitchOffsetX: 9,
    pitchOffsetY: 4,
  },
  MARCACAO_INDIVIDUAL: {
    id: 'MARCACAO_INDIVIDUAL',
    label: 'Marcação Individual Cerrada',
    shortLabel: 'Marcação Ind.',
    positions: ['DF', 'MF'],
    description: 'Persegue o principal articulador ou atacante rival em campo.',
    effectSummary: '+1.35 Defesa · +risco de cartão amarelo',
    attackBonus: -0.25,
    midfieldBonus: 0.15,
    defenseBonus: 1.35,
    fatigueMultiplier: 1.1,
    cardRiskBonus: 0.05,
    goalWeightBonus: -0.2,
    assistWeightBonus: -0.15,
    pitchOffsetX: -2,
    pitchOffsetY: 0,
  },
  PROTEGER_ZAGA: {
    id: 'PROTEGER_ZAGA',
    label: 'Proteger a Zaga (Cabeça de Área)',
    shortLabel: 'Proteger Zaga',
    positions: ['MF'],
    description: 'Fecha os espaços na entrada da área e dá segurança aos zagueiros.',
    effectSummary: '+1.25 Defesa · +0.4 Meio · -6% desgaste',
    attackBonus: -0.35,
    midfieldBonus: 0.4,
    defenseBonus: 1.25,
    fatigueMultiplier: 0.94,
    cardRiskBonus: 0.02,
    goalWeightBonus: -0.3,
    assistWeightBonus: -0.1,
    pitchOffsetX: -7,
    pitchOffsetY: -3,
  },
  CHEGAR_NA_AREA: {
    id: 'CHEGAR_NA_AREA',
    label: 'Chegar na Área (Elemento Surpresa)',
    shortLabel: 'Chegar Área',
    positions: ['MF'],
    description: 'Infiltra na grande área como homem-surpresa para concluir jogadas.',
    effectSummary: '+1.15 Ataque · +Gols · -0.4 Defesa',
    attackBonus: 1.15,
    midfieldBonus: 0.2,
    defenseBonus: -0.45,
    fatigueMultiplier: 1.1,
    cardRiskBonus: 0,
    goalWeightBonus: 0.55,
    assistWeightBonus: 0.15,
    pitchOffsetX: 8,
    pitchOffsetY: -2,
  },
  ARMADOR_LIVRE: {
    id: 'ARMADOR_LIVRE',
    label: 'Armador Livre (Flutuar)',
    shortLabel: 'Armador Livre',
    positions: ['MF'],
    description: 'Tem liberdade total para buscar a bola e criar passes decisivos.',
    effectSummary: '+1.2 Meio · +0.7 Ataque · +Assistências',
    attackBonus: 0.7,
    midfieldBonus: 1.2,
    defenseBonus: -0.5,
    fatigueMultiplier: 1.03,
    cardRiskBonus: -0.01,
    goalWeightBonus: 0.1,
    assistWeightBonus: 0.6,
    pitchOffsetX: 4,
    pitchOffsetY: 0,
  },
  PRESSAO_ALTA: {
    id: 'PRESSAO_ALTA',
    label: 'Pressão Constante no Portador',
    shortLabel: 'Pressão Alta',
    positions: ['MF'],
    description: 'Encurta a marcação imediatamente após perder a posse.',
    effectSummary: '+0.85 Meio · +0.75 Defesa · +14% desgaste',
    attackBonus: 0.25,
    midfieldBonus: 0.85,
    defenseBonus: 0.75,
    fatigueMultiplier: 1.14,
    cardRiskBonus: 0.04,
    goalWeightBonus: 0,
    assistWeightBonus: 0.1,
    pitchOffsetX: 3,
    pitchOffsetY: 0,
  },
  FICAR_NA_AREA: {
    id: 'FICAR_NA_AREA',
    label: 'Referência na Área (Matador)',
    shortLabel: 'Na Área',
    positions: ['FW'],
    description: 'Fixa entre os zagueiros economizando energia para finalizar.',
    effectSummary: '+1.3 Ataque · +Gols · -12% desgaste',
    attackBonus: 1.3,
    midfieldBonus: -0.35,
    defenseBonus: -0.3,
    fatigueMultiplier: 0.88,
    cardRiskBonus: -0.01,
    goalWeightBonus: 0.45,
    assistWeightBonus: -0.2,
    pitchOffsetX: 6,
    pitchOffsetY: -4,
  },
  PRESSAO_ZAGUEIROS: {
    id: 'PRESSAO_ZAGUEIROS',
    label: 'Pressionar Zagueiros (1ª Linha)',
    shortLabel: 'Pressão Zaga',
    positions: ['FW'],
    description: 'Força erros na saída de bola adversária o jogo inteiro.',
    effectSummary: '+0.7 Ataque · +0.75 Defesa · +14% desgaste',
    attackBonus: 0.7,
    midfieldBonus: 0.45,
    defenseBonus: 0.75,
    fatigueMultiplier: 1.14,
    cardRiskBonus: 0.03,
    goalWeightBonus: 0.1,
    assistWeightBonus: 0.15,
    pitchOffsetX: 4,
    pitchOffsetY: 0,
  },
  CAIR_PELAS_PONTAS: {
    id: 'CAIR_PELAS_PONTAS',
    label: 'Cair Pelas Pontas (Amplitude)',
    shortLabel: 'Pelas Pontas',
    positions: ['FW'],
    description: 'Abre o campo puxando marcadores e cruzando para quem infiltra.',
    effectSummary: '+0.85 Ataque · +0.5 Meio · +Assistências',
    attackBonus: 0.85,
    midfieldBonus: 0.5,
    defenseBonus: 0,
    fatigueMultiplier: 1.07,
    cardRiskBonus: 0,
    goalWeightBonus: -0.05,
    assistWeightBonus: 0.55,
    pitchOffsetX: 2,
    pitchOffsetY: 7,
  },
  FALSO_9: {
    id: 'FALSO_9',
    label: 'Falso 9 (Recuar p/ Armar)',
    shortLabel: 'Falso 9',
    positions: ['FW'],
    description: 'Sai da área para criar superioridade numérica no meio-campo.',
    effectSummary: '+1.25 Meio · +0.55 Ataque · +Assistências',
    attackBonus: 0.55,
    midfieldBonus: 1.25,
    defenseBonus: 0.15,
    fatigueMultiplier: 1.04,
    cardRiskBonus: 0,
    goalWeightBonus: -0.1,
    assistWeightBonus: 0.5,
    pitchOffsetX: -7,
    pitchOffsetY: -2,
  },
};

export function getAllowedInstructionsForPosition(position: Position): PlayerInstructionMeta[] {
  return Object.values(PLAYER_INSTRUCTIONS_CATALOG).filter((meta) =>
    meta.positions.includes(position)
  );
}

export function getPlayerInstruction(
  tactics: TacticalSettings | undefined,
  playerId: string
): PlayerTacticalInstruction {
  const raw = tactics?.playerInstructions?.[playerId];
  if (raw && PLAYER_INSTRUCTIONS_CATALOG[raw]) {
    return raw;
  }
  return 'PADRAO';
}

export interface ClubInstructionsImpactSummary {
  attackDelta: number;
  midfieldDelta: number;
  defenseDelta: number;
  averageFatigueMultiplier: number;
  extraCardRisk: number;
  activeCount: number;
  fatigueMultiplierByPlayerId: Record<string, number>;
  goalWeightBonusByPlayerId: Record<string, number>;
  assistWeightBonusByPlayerId: Record<string, number>;
}

/**
 * Calcula o impacto real das instruções individuais dos titulares no motor de partida
 * (capped de forma equilibrada para recompensar boa leitura tática sem quebrar o realismo).
 */
export function computeClubInstructionsImpact(club: Club): ClubInstructionsImpactSummary {
  const starters = club.squad.filter((p) => p.isStarter);
  const instructionsMap = club.tactics?.playerInstructions || {};

  let rawAttack = 0;
  let rawMidfield = 0;
  let rawDefense = 0;
  let totalFatigueMult = 0;
  let extraCardRisk = 0;
  let activeCount = 0;

  const fatigueMultiplierByPlayerId: Record<string, number> = {};
  const goalWeightBonusByPlayerId: Record<string, number> = {};
  const assistWeightBonusByPlayerId: Record<string, number> = {};

  for (const p of starters) {
    const instId = instructionsMap[p.id];
    const meta =
      instId && PLAYER_INSTRUCTIONS_CATALOG[instId]?.positions.includes(p.position)
        ? PLAYER_INSTRUCTIONS_CATALOG[instId]
        : PLAYER_INSTRUCTIONS_CATALOG.PADRAO;

    if (meta.id !== 'PADRAO') {
      activeCount++;
    }
    rawAttack += meta.attackBonus;
    rawMidfield += meta.midfieldBonus;
    rawDefense += meta.defenseBonus;
    totalFatigueMult += meta.fatigueMultiplier;
    extraCardRisk += meta.cardRiskBonus;

    fatigueMultiplierByPlayerId[p.id] = meta.fatigueMultiplier;
    goalWeightBonusByPlayerId[p.id] = meta.goalWeightBonus;
    assistWeightBonusByPlayerId[p.id] = meta.assistWeightBonus;
  }

  const count = Math.max(1, starters.length);
  // Clamp sector boosts to realistic +/- 4.2 overall impact
  const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

  return {
    attackDelta: Number(clamp(rawAttack * 0.72, -3.5, 4.2).toFixed(2)),
    midfieldDelta: Number(clamp(rawMidfield * 0.72, -3.5, 4.2).toFixed(2)),
    defenseDelta: Number(clamp(rawDefense * 0.72, -3.5, 4.2).toFixed(2)),
    averageFatigueMultiplier: Number((totalFatigueMult / count).toFixed(3)),
    extraCardRisk: Number(clamp(extraCardRisk, -0.05, 0.25).toFixed(3)),
    activeCount,
    fatigueMultiplierByPlayerId,
    goalWeightBonusByPlayerId,
    assistWeightBonusByPlayerId,
  };
}

/**
 * Gera uma recomendação automática coerente de instruções individuais
 * baseada na mentalidade e nas características dos 11 titulares.
 */
export function buildRecommendedPlayerInstructions(
  club: Club
): Record<string, PlayerTacticalInstruction> {
  const starters = club.squad.filter((p) => p.isStarter);
  const mentality = club.tactics.mentality;
  const result: Record<string, PlayerTacticalInstruction> = {};

  for (const p of starters) {
    if (p.position === 'GK') {
      result[p.id] =
        club.tactics.passing === 'Curto (Posse)'
          ? 'SAIDA_CURTA'
          : mentality === 'Ofensivo' || mentality === 'Pressão Total'
          ? 'GOLEIRO_LINHA'
          : 'PADRAO';
      continue;
    }

    if (p.position === 'DF') {
      const isFullback = p.detailedRole === 'LAT';
      if (isFullback) {
        if (mentality === 'Ofensivo' || mentality === 'Pressão Total') {
          result[p.id] = 'SUBIR_AO_ATAQUE';
        } else if (mentality === 'Defensivo' || mentality === 'Muito Defensivo') {
          result[p.id] = 'FICAR_NA_DEFESA';
        } else {
          result[p.id] = p.overall >= 76 ? 'SUBIR_AO_ATAQUE' : 'FICAR_NA_DEFESA';
        }
      } else {
        result[p.id] = mentality === 'Muito Defensivo' ? 'FICAR_NA_DEFESA' : 'MARCACAO_INDIVIDUAL';
      }
      continue;
    }

    if (p.position === 'MF') {
      if (p.detailedRole === 'VOL') {
        result[p.id] = 'PROTEGER_ZAGA';
      } else if (p.detailedRole === 'MEI') {
        result[p.id] = 'ARMADOR_LIVRE';
      } else {
        result[p.id] = mentality === 'Ofensivo' || mentality === 'Pressão Total' ? 'CHEGAR_NA_AREA' : 'PRESSAO_ALTA';
      }
      continue;
    }

    if (p.position === 'FW') {
      const fwStarters = starters.filter((sp) => sp.position === 'FW');
      const fwIndex = fwStarters.findIndex((sp) => sp.id === p.id);
      if (fwStarters.length >= 3 && fwIndex !== 1) {
        result[p.id] = 'CAIR_PELAS_PONTAS';
      } else if (club.tactics.passing === 'Curto (Posse)' && p.overall >= 76) {
        result[p.id] = 'FALSO_9';
      } else {
        result[p.id] =
          club.tactics.passing === 'Longo (Contra-ataque)' || mentality === 'Pressão Total'
            ? 'PRESSAO_ZAGUEIROS'
            : 'FICAR_NA_AREA';
      }
    }
  }

  return result;
}
