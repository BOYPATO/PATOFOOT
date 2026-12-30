import {
  Club,
  DetailedRole,
  FormationType,
  Player,
  Position,
} from '../types/game';
import { inferTacticalZoneFromCoords } from './matchPitchLayout';
import { lookupExactPlayerPosition } from '../data/exactPlayerPositionsCatalog';

export type SpecificPositionCode =
  | 'G'
  | 'LE'
  | 'LD'
  | 'ZAG'
  | 'VOL'
  | 'MC'
  | 'MEI'
  | 'ME'
  | 'MD'
  | 'PE'
  | 'PD'
  | 'SA'
  | 'CA';

export type PositionAreaKey = 'GOL' | 'DEF' | 'MEI' | 'ATA';

export const ALL_SPECIFIC_POSITIONS: SpecificPositionCode[] = [
  'G',
  'LE',
  'LD',
  'ZAG',
  'VOL',
  'MC',
  'MEI',
  'ME',
  'MD',
  'PE',
  'PD',
  'SA',
  'CA',
];

export const AREA_POSITION_CODES: Record<PositionAreaKey, SpecificPositionCode[]> = {
  GOL: ['G'],
  DEF: ['LE', 'LD', 'ZAG'],
  MEI: ['VOL', 'MC', 'MEI', 'ME', 'MD'],
  ATA: ['PE', 'PD', 'SA', 'CA'],
};

/**
 * The 4 wide wing / wide-midfield roles that share 0 OVR penalty among themselves.
 * Any ME, MD, PE, or PD player can operate in ME, MD, PE, or PD without losing Overall.
 */
export const WIDE_WING_CODES: ReadonlySet<SpecificPositionCode> = new Set([
  'ME',
  'MD',
  'PE',
  'PD',
]);

export const AREA_NAME_PT: Record<PositionAreaKey, string> = {
  GOL: 'Gol',
  DEF: 'Defesa',
  MEI: 'Meio-Campo',
  ATA: 'Ataque',
};

export const SPECIFIC_POSITION_LABELS: Record<SpecificPositionCode, string> = {
  G: 'Goleiro',
  LE: 'Lateral Esquerdo',
  LD: 'Lateral Direito',
  ZAG: 'Zagueiro',
  VOL: 'Volante',
  MC: 'Meia Central',
  MEI: 'Meia-Atacante',
  ME: 'Meia Esquerda',
  MD: 'Meia Direita',
  PE: 'Ponta Esquerda',
  PD: 'Ponta Direita',
  SA: 'Segundo Atacante',
  CA: 'Centroavante',
};

export function normalizeSpecificPositionCode(
  code: string | undefined | null
): SpecificPositionCode | null {
  if (!code) return null;
  const up = code.trim().toUpperCase();
  if (up === 'G' || up === 'GOL' || up === 'GK') return 'G';
  if (up === 'LE' || up === 'ALA-E' || up === 'LB' || up === 'LWB') return 'LE';
  if (up === 'LD' || up === 'ALA-D' || up === 'RB' || up === 'RWB') return 'LD';
  if (up === 'ZAG' || up === 'ZAQ' || up === 'ZAE' || up === 'ZAD' || up === 'ZAC' || up === 'CB') return 'ZAG';
  if (up === 'VOL' || up === 'CDM' || up === 'VL') return 'VOL';
  if (up === 'MC' || up === 'CM' || up === 'MCE' || up === 'MCD') return 'MC';
  if (up === 'MEI' || up === 'MAC' || up === 'CAM' || up === 'MAE' || up === 'MAD') return 'MEI';
  if (up === 'ME' || up === 'LM') return 'ME';
  if (up === 'MD' || up === 'RM') return 'MD';
  if (up === 'PE' || up === 'LW') return 'PE';
  if (up === 'PD' || up === 'RW') return 'PD';
  if (up === 'SA' || up === 'SS' || up === 'CF' || up === 'SAE' || up === 'SAD') return 'SA';
  if (up === 'CA' || up === 'ATA' || up === 'ST' || up === 'CAE' || up === 'CAD') return 'CA';
  return null;
}

export function getAreaFromSpecificPosition(code: SpecificPositionCode): PositionAreaKey {
  if (code === 'G') return 'GOL';
  if (code === 'LE' || code === 'LD' || code === 'ZAG') return 'DEF';
  if (code === 'VOL' || code === 'MC' || code === 'MEI' || code === 'ME' || code === 'MD') return 'MEI';
  return 'ATA';
}

export function getAreaFromDetailedRole(role: DetailedRole): PositionAreaKey {
  if (role === 'GOL') return 'GOL';
  if (role === 'ZAG' || role === 'LAT') return 'DEF';
  if (role === 'VOL' || role === 'MEI') return 'MEI';
  return 'ATA';
}

function stableStringHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Resolves a player's true primary specific position among the 13 official codes:
 * G, LE, LD, ZAG, VOL, MC, MEI, ME, MD, PE, PD, SA, CA.
 * Never lets a temporary out-of-position pitchRoleCode overwrite the player's real area.
 */
export function resolvePlayerSpecificPosition(
  player: Pick<Player, 'detailedRole' | 'pitchRoleCode' | 'attributes'> & {
    preferredFoot?: Player['preferredFoot'];
    id?: string;
    name?: string;
    playStyle?: string;
  }
): SpecificPositionCode {
  const roleArea = getAreaFromDetailedRole(player.detailedRole);
  const rawNormalized = normalizeSpecificPositionCode(player.pitchRoleCode);

  // Respect explicit pitchRoleCode only when it is specific and belongs to the player's natural area
  if (rawNormalized && getAreaFromSpecificPosition(rawNormalized) === roleArea) {
    // Skip overly generic fallback 'CA' when the player might actually be PE/PD/SA
    const rawUp = (player.pitchRoleCode || '').trim().toUpperCase();
    if (rawUp !== 'ATA' && rawUp !== 'LAT' && rawUp !== 'ALA' && rawUp !== 'MEI') {
      return rawNormalized;
    }
    if (rawUp === 'MEI') return 'MEI';
  }

  const foot = player.preferredFoot;
  const attrs = player.attributes;
  const h = stableStringHash(`${player.id || ''}:${player.name || ''}`);
  const style = (player.playStyle || '').toUpperCase();

  if (player.detailedRole === 'GOL') return 'G';

  // Consult uploaded real-player catalog (FC27 Top-5, FC26 CSV, Transfermarkt) before heuristic fallback
  const catalogMatch = lookupExactPlayerPosition(player.name, player.detailedRole);
  if (catalogMatch) {
    return catalogMatch.code;
  }

  if (player.detailedRole === 'ZAG') return 'ZAG';
  if (player.detailedRole === 'VOL') return 'VOL';

  if (player.detailedRole === 'LAT') {
    if (foot === 'Canhoto') return 'LE';
    if (foot === 'Destro') return 'LD';
    return h % 2 === 0 ? 'LE' : 'LD';
  }

  if (player.detailedRole === 'MEI') {
    if (style.includes('BOX') || style.includes('MOTOR') || style.includes('ORGANIZADOR')) {
      return 'MC';
    }
    if (style.includes('ARMADOR') || style.includes('CAMISA_10') || style.includes('ENGANCHE')) {
      return 'MEI';
    }
    if (style.includes('ALA') || style.includes('PONTA') || style.includes('EXTREMO')) {
      return foot === 'Canhoto' ? 'ME' : foot === 'Destro' ? 'MD' : h % 2 === 0 ? 'ME' : 'MD';
    }
    if (attrs) {
      if (attrs.defending >= attrs.shooting + 6) return 'MC';
      if (attrs.pace >= 78 && attrs.passing >= 72 && attrs.pace >= attrs.defending + 10) {
        return foot === 'Canhoto' ? 'ME' : foot === 'Destro' ? 'MD' : h % 2 === 0 ? 'ME' : 'MD';
      }
      if (attrs.passing >= attrs.shooting + 5 && h % 2 === 0) return 'MC';
    }
    const r = h % 10;
    if (r < 4) return 'MEI';
    if (r < 7) return 'MC';
    return foot === 'Canhoto' ? 'ME' : r % 2 === 0 ? 'MD' : 'ME';
  }

  // ATA -> PE, PD, SA, CA
  if (style.includes('PONTA') || style.includes('EXTREMO') || style.includes('DRIBLADOR')) {
    return foot === 'Canhoto' ? (h % 3 === 0 ? 'PD' : 'PE') : h % 2 === 0 ? 'PE' : 'PD';
  }
  if (style.includes('SEGUNDO') || style.includes('FALSO') || style.includes('SOMBRA')) {
    return 'SA';
  }
  if (style.includes('CENTROAVANTE') || style.includes('PIVO') || style.includes('MATADOR') || style.includes('AREA')) {
    return 'CA';
  }
  if (attrs) {
    if (attrs.pace >= attrs.shooting + 6 || (attrs.pace >= 78 && attrs.pace >= attrs.physical + 8)) {
      return foot === 'Canhoto' ? (h % 3 === 0 ? 'PD' : 'PE') : h % 2 === 0 ? 'PD' : 'PE';
    }
    if (attrs.passing >= attrs.shooting - 3 && attrs.passing >= attrs.physical) {
      return 'SA';
    }
  }
  const r = h % 10;
  if (r < 4) return 'CA';
  if (r < 6) return 'SA';
  if (r < 8) return 'PE';
  return 'PD';
}

export interface FormationPitchSlot {
  slotIndex: number;
  x: number;
  y: number;
  role: DetailedRole;
  code: SpecificPositionCode;
  label: string;
}

export const FORMATION_PITCH_SLOTS: Record<FormationType, FormationPitchSlot[]> = {
  '4-3-3': [
    { slotIndex: 0, x: 50, y: 88, role: 'GOL', code: 'G', label: 'Goleiro' },
    { slotIndex: 1, x: 14, y: 70, role: 'LAT', code: 'LE', label: 'Lateral Esquerdo' },
    { slotIndex: 2, x: 38, y: 73, role: 'ZAG', code: 'ZAG', label: 'Zagueiro' },
    { slotIndex: 3, x: 62, y: 73, role: 'ZAG', code: 'ZAG', label: 'Zagueiro' },
    { slotIndex: 4, x: 86, y: 70, role: 'LAT', code: 'LD', label: 'Lateral Direito' },
    { slotIndex: 5, x: 50, y: 57, role: 'VOL', code: 'VOL', label: 'Volante' },
    { slotIndex: 6, x: 32, y: 45, role: 'MEI', code: 'MC', label: 'Meia Central' },
    { slotIndex: 7, x: 68, y: 45, role: 'MEI', code: 'MC', label: 'Meia Central' },
    { slotIndex: 8, x: 16, y: 20, role: 'ATA', code: 'PE', label: 'Ponta Esquerda' },
    { slotIndex: 9, x: 50, y: 15, role: 'ATA', code: 'CA', label: 'Centroavante' },
    { slotIndex: 10, x: 84, y: 20, role: 'ATA', code: 'PD', label: 'Ponta Direita' },
  ],
  '4-4-2': [
    { slotIndex: 0, x: 50, y: 88, role: 'GOL', code: 'G', label: 'Goleiro' },
    { slotIndex: 1, x: 14, y: 70, role: 'LAT', code: 'LE', label: 'Lateral Esquerdo' },
    { slotIndex: 2, x: 38, y: 73, role: 'ZAG', code: 'ZAG', label: 'Zagueiro' },
    { slotIndex: 3, x: 62, y: 73, role: 'ZAG', code: 'ZAG', label: 'Zagueiro' },
    { slotIndex: 4, x: 86, y: 70, role: 'LAT', code: 'LD', label: 'Lateral Direito' },
    { slotIndex: 5, x: 16, y: 46, role: 'MEI', code: 'ME', label: 'Meia Esquerda' },
    { slotIndex: 6, x: 39, y: 54, role: 'VOL', code: 'VOL', label: 'Volante' },
    { slotIndex: 7, x: 61, y: 54, role: 'VOL', code: 'VOL', label: 'Volante' },
    { slotIndex: 8, x: 84, y: 46, role: 'MEI', code: 'MD', label: 'Meia Direita' },
    { slotIndex: 9, x: 36, y: 20, role: 'ATA', code: 'SA', label: 'Segundo Atacante' },
    { slotIndex: 10, x: 64, y: 18, role: 'ATA', code: 'CA', label: 'Centroavante' },
  ],
  '3-5-2': [
    { slotIndex: 0, x: 50, y: 88, role: 'GOL', code: 'G', label: 'Goleiro' },
    { slotIndex: 1, x: 28, y: 73, role: 'ZAG', code: 'ZAG', label: 'Zagueiro' },
    { slotIndex: 2, x: 50, y: 75, role: 'ZAG', code: 'ZAG', label: 'Zagueiro' },
    { slotIndex: 3, x: 72, y: 73, role: 'ZAG', code: 'ZAG', label: 'Zagueiro' },
    { slotIndex: 4, x: 12, y: 50, role: 'LAT', code: 'LE', label: 'Lateral Esquerdo' },
    { slotIndex: 5, x: 36, y: 55, role: 'VOL', code: 'VOL', label: 'Volante' },
    { slotIndex: 6, x: 64, y: 55, role: 'VOL', code: 'VOL', label: 'Volante' },
    { slotIndex: 7, x: 88, y: 50, role: 'LAT', code: 'LD', label: 'Lateral Direito' },
    { slotIndex: 8, x: 50, y: 35, role: 'MEI', code: 'MEI', label: 'Meia-Atacante' },
    { slotIndex: 9, x: 36, y: 18, role: 'ATA', code: 'SA', label: 'Segundo Atacante' },
    { slotIndex: 10, x: 64, y: 16, role: 'ATA', code: 'CA', label: 'Centroavante' },
  ],
  '4-2-3-1': [
    { slotIndex: 0, x: 50, y: 88, role: 'GOL', code: 'G', label: 'Goleiro' },
    { slotIndex: 1, x: 14, y: 70, role: 'LAT', code: 'LE', label: 'Lateral Esquerdo' },
    { slotIndex: 2, x: 38, y: 73, role: 'ZAG', code: 'ZAG', label: 'Zagueiro' },
    { slotIndex: 3, x: 62, y: 73, role: 'ZAG', code: 'ZAG', label: 'Zagueiro' },
    { slotIndex: 4, x: 86, y: 70, role: 'LAT', code: 'LD', label: 'Lateral Direito' },
    { slotIndex: 5, x: 36, y: 56, role: 'VOL', code: 'VOL', label: 'Volante' },
    { slotIndex: 6, x: 64, y: 56, role: 'VOL', code: 'VOL', label: 'Volante' },
    { slotIndex: 7, x: 18, y: 36, role: 'MEI', code: 'ME', label: 'Meia Esquerda' },
    { slotIndex: 8, x: 50, y: 34, role: 'MEI', code: 'MEI', label: 'Meia-Atacante' },
    { slotIndex: 9, x: 82, y: 36, role: 'MEI', code: 'MD', label: 'Meia Direita' },
    { slotIndex: 10, x: 50, y: 16, role: 'ATA', code: 'CA', label: 'Centroavante' },
  ],
  '5-3-2': [
    { slotIndex: 0, x: 50, y: 88, role: 'GOL', code: 'G', label: 'Goleiro' },
    { slotIndex: 1, x: 12, y: 66, role: 'LAT', code: 'LE', label: 'Lateral Esquerdo' },
    { slotIndex: 2, x: 31, y: 73, role: 'ZAG', code: 'ZAG', label: 'Zagueiro' },
    { slotIndex: 3, x: 50, y: 75, role: 'ZAG', code: 'ZAG', label: 'Zagueiro' },
    { slotIndex: 4, x: 69, y: 73, role: 'ZAG', code: 'ZAG', label: 'Zagueiro' },
    { slotIndex: 5, x: 88, y: 66, role: 'LAT', code: 'LD', label: 'Lateral Direito' },
    { slotIndex: 6, x: 32, y: 50, role: 'VOL', code: 'VOL', label: 'Volante' },
    { slotIndex: 7, x: 50, y: 44, role: 'MEI', code: 'MC', label: 'Meia Central' },
    { slotIndex: 8, x: 68, y: 50, role: 'VOL', code: 'VOL', label: 'Volante' },
    { slotIndex: 9, x: 36, y: 20, role: 'ATA', code: 'SA', label: 'Segundo Atacante' },
    { slotIndex: 10, x: 64, y: 18, role: 'ATA', code: 'CA', label: 'Centroavante' },
  ],
  '4-1-4-1': [
    { slotIndex: 0, x: 50, y: 88, role: 'GOL', code: 'G', label: 'Goleiro' },
    { slotIndex: 1, x: 14, y: 70, role: 'LAT', code: 'LE', label: 'Lateral Esquerdo' },
    { slotIndex: 2, x: 38, y: 73, role: 'ZAG', code: 'ZAG', label: 'Zagueiro' },
    { slotIndex: 3, x: 62, y: 73, role: 'ZAG', code: 'ZAG', label: 'Zagueiro' },
    { slotIndex: 4, x: 86, y: 70, role: 'LAT', code: 'LD', label: 'Lateral Direito' },
    { slotIndex: 5, x: 50, y: 58, role: 'VOL', code: 'VOL', label: 'Volante' },
    { slotIndex: 6, x: 16, y: 40, role: 'MEI', code: 'ME', label: 'Meia Esquerda' },
    { slotIndex: 7, x: 39, y: 44, role: 'MEI', code: 'MC', label: 'Meia Central' },
    { slotIndex: 8, x: 61, y: 44, role: 'MEI', code: 'MC', label: 'Meia Central' },
    { slotIndex: 9, x: 84, y: 40, role: 'MEI', code: 'MD', label: 'Meia Direita' },
    { slotIndex: 10, x: 50, y: 17, role: 'ATA', code: 'CA', label: 'Centroavante' },
  ],
  '3-4-3': [
    { slotIndex: 0, x: 50, y: 88, role: 'GOL', code: 'G', label: 'Goleiro' },
    { slotIndex: 1, x: 28, y: 73, role: 'ZAG', code: 'ZAG', label: 'Zagueiro' },
    { slotIndex: 2, x: 50, y: 75, role: 'ZAG', code: 'ZAG', label: 'Zagueiro' },
    { slotIndex: 3, x: 72, y: 73, role: 'ZAG', code: 'ZAG', label: 'Zagueiro' },
    { slotIndex: 4, x: 14, y: 49, role: 'LAT', code: 'LE', label: 'Lateral Esquerdo' },
    { slotIndex: 5, x: 38, y: 54, role: 'VOL', code: 'VOL', label: 'Volante' },
    { slotIndex: 6, x: 62, y: 54, role: 'VOL', code: 'VOL', label: 'Volante' },
    { slotIndex: 7, x: 86, y: 49, role: 'LAT', code: 'LD', label: 'Lateral Direito' },
    { slotIndex: 8, x: 18, y: 20, role: 'ATA', code: 'PE', label: 'Ponta Esquerda' },
    { slotIndex: 9, x: 50, y: 15, role: 'ATA', code: 'CA', label: 'Centroavante' },
    { slotIndex: 10, x: 82, y: 20, role: 'ATA', code: 'PD', label: 'Ponta Direita' },
  ],
};

export type TacticalFitStatus =
  | 'EXACT'
  | 'ADAPTED'
  | 'WRONG_POSITION'
  | 'CRITICAL_MISMATCH';

export interface PlayerSlotFitEvaluation {
  status: TacticalFitStatus;
  isOutOfPosition: boolean;
  isWrongPosition: boolean;
  overallPenalty: number;
  baseOverall: number;
  effectiveOverall: number;
  naturalRole: DetailedRole;
  learnedSecondaryRoles: DetailedRole[];
  assignedRole: DetailedRole;
  assignedCode: string;
  assignedLabel: string;
  shortStatusLabel: string;
  reasonText: string;
}

export interface ResolvedStarterAssignment {
  player: Player;
  slotIndex: number;
  x: number;
  y: number;
  isCustom: boolean;
  fit: PlayerSlotFitEvaluation;
}

export interface ClubLineupTacticalReport {
  assignments: ResolvedStarterAssignment[];
  assignmentByPlayerId: Map<string, ResolvedStarterAssignment>;
  slotAssignments: (ResolvedStarterAssignment | null)[];
  exactCount: number;
  adaptedCount: number;
  wrongPositionCount: number;
  criticalCount: number;
  outOfPositionAssignments: ResolvedStarterAssignment[];
  totalPenaltyPoints: number;
  avgBaseOverall: number;
  avgEffectiveOverall: number;
  avgPenaltyDelta: number;
}

const ROLE_NAME_PT: Record<DetailedRole, string> = {
  GOL: 'Goleiro',
  ZAG: 'Zagueiro',
  LAT: 'Lateral',
  VOL: 'Volante',
  MEI: 'Meia',
  ATA: 'Atacante',
};

const PENALTY_MATRIX: Record<DetailedRole, Record<DetailedRole, number>> = {
  GOL: { GOL: 0, ZAG: 28, LAT: 28, VOL: 29, MEI: 29, ATA: 30 },
  ZAG: { GOL: 27, ZAG: 0, LAT: 0, VOL: 4, MEI: 8, ATA: 13 },
  LAT: { GOL: 27, ZAG: 0, LAT: 0, VOL: 4, MEI: 6, ATA: 12 },
  VOL: { GOL: 28, ZAG: 6, LAT: 6, VOL: 0, MEI: 0, ATA: 10 },
  MEI: { GOL: 28, ZAG: 9, LAT: 6, VOL: 0, MEI: 0, ATA: 5 },
  ATA: { GOL: 29, ZAG: 13, LAT: 11, VOL: 11, MEI: 4, ATA: 0 },
};

const ROLE_CODES_UNLOCKED: Record<DetailedRole, SpecificPositionCode[]> = {
  GOL: ['G'],
  ZAG: ['LE', 'LD', 'ZAG'],
  LAT: ['LE', 'LD', 'ZAG'],
  VOL: ['VOL', 'MC', 'MEI', 'ME', 'MD'],
  MEI: ['VOL', 'MC', 'MEI', 'ME', 'MD'],
  ATA: ['PE', 'PD', 'SA', 'CA'],
};

const ROLE_SECTOR_NAME_PT: Record<DetailedRole, string> = {
  GOL: 'Gol',
  ZAG: 'Defesa',
  LAT: 'Defesa',
  VOL: 'Meio-Campo',
  MEI: 'Meio-Campo',
  ATA: 'Ataque',
};

const ROLE_COMPACT_VERSATILITY_HINT: Record<DetailedRole, string> = {
  GOL: '',
  ZAG: 'LE·LD',
  LAT: 'LE·LD·ZAG',
  VOL: 'MC·MEI·ME·MD',
  MEI: 'VOL·MC·ME·MD',
  ATA: 'PE·PD·SA·CA',
};

export interface PlayerSectorFitPreview {
  id: string;
  label: string;
  codes: string;
  targetRole: DetailedRole;
  targetCode: SpecificPositionCode;
  effectiveOverall: number;
  penalty: number;
  status: TacticalFitStatus;
}

export interface PlayerVersatilityProfile {
  primaryRole: DetailedRole;
  primarySpecificCode: SpecificPositionCode;
  sectorName: string;
  naturalCodes: SpecificPositionCode[];
  learnedRoles: DetailedRole[];
  allZeroPenaltyCodes: SpecificPositionCode[];
  compactSecondaryHint: string;
  sectorFitPreviews: PlayerSectorFitPreview[];
}

export function getSectorFromDetailedRole(role: DetailedRole): Position {
  if (role === 'GOL') return 'GK';
  if (role === 'ZAG' || role === 'LAT') return 'DF';
  if (role === 'VOL' || role === 'MEI') return 'MF';
  return 'FW';
}

export function getSectorBucketFromRole(role: DetailedRole): 'DEF' | 'MEI' | 'ATA' {
  if (role === 'GOL' || role === 'ZAG' || role === 'LAT') return 'DEF';
  if (role === 'VOL' || role === 'MEI') return 'MEI';
  return 'ATA';
}

/**
 * Strict 4-area natural position compatibility (0 OVR penalty inside the player's area):
 * - Gol: G
 * - Defesa: LE, LD, ZAG
 * - Meio-Campo: VOL, MC, MEI, ME, MD
 * - Ataque: PE, PD, SA, CA
 * Playing outside your area applies a real OVR penalty (e.g., ZAG in CA loses -13 OVR).
 */
export function isSameSectorNaturalRoleFit(
  naturalRole: DetailedRole,
  targetRole: DetailedRole,
  targetCode?: string,
  naturalCode?: string
): { compatible: boolean; shortLabel: string; reasonText: string } {
  const natArea = getAreaFromDetailedRole(naturalRole);
  const normNat = normalizeSpecificPositionCode(naturalCode);
  const normTarget = normalizeSpecificPositionCode(targetCode);
  const targetArea = normTarget
    ? getAreaFromSpecificPosition(normTarget)
    : getAreaFromDetailedRole(targetRole);
  const displayCode = normTarget || targetCode || targetRole;

  // All 4 wide positions (ME, MD, PE, PD) are freely interchangeable with 0 OVR penalty
  if (
    normNat &&
    normTarget &&
    WIDE_WING_CODES.has(normNat) &&
    WIDE_WING_CODES.has(normTarget)
  ) {
    return {
      compatible: true,
      shortLabel: 'Ponta/Lado',
      reasonText: `Atua nas 4 pontas (ME·MD·PE·PD) como ${displayCode} sem perda de OVR`,
    };
  }

  if (natArea === targetArea) {
    return {
      compatible: true,
      shortLabel: 'Mesma Área',
      reasonText: `Atua na sua área (${AREA_NAME_PT[natArea]}) como ${displayCode} sem perda de OVR`,
    };
  }

  return { compatible: false, shortLabel: '', reasonText: '' };
}

/**
 * Evaluates tactical role compatibility and calculates the real Overall penalty
 * when a player acts outside their natural sector positions (or learned secondaryRoles).
 */
export function evaluatePlayerRoleFit(params: {
  baseOverall: number;
  naturalRole: DetailedRole;
  naturalCode?: string;
  secondaryRoles?: DetailedRole[];
  targetRole: DetailedRole;
  targetCode?: string;
  targetLabel?: string;
}): PlayerSlotFitEvaluation {
  const {
    baseOverall,
    naturalRole,
    naturalCode,
    secondaryRoles = [],
    targetRole,
    targetCode,
    targetLabel,
  } = params;

  const assignedCode = normalizeSpecificPositionCode(targetCode) || normalizeSpecificPositionCode(targetRole) || targetCode || targetRole;
  const assignedLabel =
    targetLabel ||
    (normalizeSpecificPositionCode(assignedCode)
      ? SPECIFIC_POSITION_LABELS[normalizeSpecificPositionCode(assignedCode)!]
      : ROLE_NAME_PT[targetRole] || targetRole);

  if (naturalRole === targetRole) {
    return {
      status: 'EXACT',
      isOutOfPosition: false,
      isWrongPosition: false,
      overallPenalty: 0,
      baseOverall,
      effectiveOverall: baseOverall,
      naturalRole,
      learnedSecondaryRoles: secondaryRoles,
      assignedRole: targetRole,
      assignedCode,
      assignedLabel,
      shortStatusLabel: 'Ideal',
      reasonText: `Função natural (${assignedCode})`,
    };
  }

  if (secondaryRoles.includes(targetRole)) {
    return {
      status: 'EXACT',
      isOutOfPosition: false,
      isWrongPosition: false,
      overallPenalty: 0,
      baseOverall,
      effectiveOverall: baseOverall,
      naturalRole,
      learnedSecondaryRoles: secondaryRoles,
      assignedRole: targetRole,
      assignedCode,
      assignedLabel,
      shortStatusLabel: 'Dominada',
      reasonText: `Posição secundária treinada e dominada (${assignedCode})`,
    };
  }

  // Same-area multi-position versatility (0 OVR penalty inside G / DEF / MEI / ATA and across ME·MD·PE·PD)
  const sectorFit = isSameSectorNaturalRoleFit(naturalRole, targetRole, assignedCode, naturalCode);
  if (sectorFit.compatible) {
    return {
      status: 'EXACT',
      isOutOfPosition: false,
      isWrongPosition: false,
      overallPenalty: 0,
      baseOverall,
      effectiveOverall: baseOverall,
      naturalRole,
      learnedSecondaryRoles: secondaryRoles,
      assignedRole: targetRole,
      assignedCode,
      assignedLabel,
      shortStatusLabel: sectorFit.shortLabel,
      reasonText: sectorFit.reasonText,
    };
  }

  // Cross-area penalty with fine-grained 13-position awareness
  let rawPenalty = PENALTY_MATRIX[naturalRole]?.[targetRole] ?? 10;
  const codeUpper = assignedCode.toUpperCase();

  if (naturalRole === 'LAT' && (codeUpper === 'ME' || codeUpper === 'MD')) {
    rawPenalty = 5;
  } else if (naturalRole === 'ZAG' && codeUpper === 'VOL') {
    rawPenalty = 4;
  } else if (naturalRole === 'ZAG' && (codeUpper === 'PE' || codeUpper === 'PD' || codeUpper === 'SA' || codeUpper === 'CA')) {
    rawPenalty = 13;
  } else if (naturalRole === 'VOL' && codeUpper === 'ZAG') {
    rawPenalty = 5;
  } else if (naturalRole === 'MEI' && (codeUpper === 'PE' || codeUpper === 'PD' || codeUpper === 'SA')) {
    rawPenalty = 4;
  } else if (naturalRole === 'MEI' && codeUpper === 'CA') {
    rawPenalty = 6;
  } else if (naturalRole === 'ATA' && (codeUpper === 'ME' || codeUpper === 'MD')) {
    rawPenalty = 3;
  } else if (naturalRole === 'ATA' && codeUpper === 'MEI') {
    rawPenalty = 4;
  } else if (naturalRole === 'ATA' && codeUpper === 'MC') {
    rawPenalty = 7;
  } else if (naturalRole === 'ATA' && codeUpper === 'VOL') {
    rawPenalty = 11;
  } else if (naturalRole === 'ATA' && (codeUpper === 'LE' || codeUpper === 'LD')) {
    rawPenalty = 10;
  }

  const effectiveOverall = Math.max(30, baseOverall - rawPenalty);
  const actualPenalty = Math.max(0, baseOverall - effectiveOverall);

  let status: TacticalFitStatus = 'ADAPTED';
  let shortStatusLabel = 'Adaptado';

  if (naturalRole === 'GOL' || targetRole === 'GOL' || codeUpper === 'G') {
    status = 'CRITICAL_MISMATCH';
    shortStatusLabel = 'Crítico';
  } else if (rawPenalty >= 7) {
    status = 'WRONG_POSITION';
    shortStatusLabel = 'Fora da Área';
  }

  const reasonText =
    status === 'CRITICAL_MISMATCH'
      ? naturalRole === 'GOL'
        ? `Goleiro (G) atuando na linha em ${assignedCode}: -${actualPenalty} OVR`
        : `Jogador de linha improvisado no gol (G): -${actualPenalty} OVR`
      : status === 'WRONG_POSITION'
      ? `${ROLE_NAME_PT[naturalRole]} fora da sua área em ${assignedLabel} (${assignedCode}): -${actualPenalty} OVR`
      : `${ROLE_NAME_PT[naturalRole]} adaptado fora da sua área em ${assignedLabel} (${assignedCode}): -${actualPenalty} OVR`;

  return {
    status,
    isOutOfPosition: true,
    isWrongPosition: status === 'WRONG_POSITION' || status === 'CRITICAL_MISMATCH',
    overallPenalty: actualPenalty,
    baseOverall,
    effectiveOverall,
    naturalRole,
    learnedSecondaryRoles: secondaryRoles,
    assignedRole: targetRole,
    assignedCode,
    assignedLabel,
    shortStatusLabel,
    reasonText,
  };
}

export function evaluatePlayerSlotFit(
  player: Pick<Player, 'overall' | 'detailedRole' | 'secondaryRoles'> &
    Partial<Pick<Player, 'pitchRoleCode' | 'attributes' | 'preferredFoot' | 'id' | 'name'>>,
  targetRole: DetailedRole,
  targetCode?: string,
  targetLabel?: string
): PlayerSlotFitEvaluation {
  const naturalCode = resolvePlayerSpecificPosition(player);
  return evaluatePlayerRoleFit({
    baseOverall: player.overall,
    naturalRole: player.detailedRole,
    naturalCode,
    secondaryRoles: player.secondaryRoles,
    targetRole,
    targetCode,
    targetLabel,
  });
}

/**
 * Returns the full multi-position versatility profile of a player, including:
 * - All zero-penalty positions in their field sector + any CT-learned secondary roles
 * - Real effective Overall breakdown across every sector of the pitch
 */
export function getPlayerVersatilityProfile(
  player: Pick<Player, 'overall' | 'detailedRole' | 'secondaryRoles' | 'pitchRoleCode' | 'attributes'> & {
    preferredFoot?: Player['preferredFoot'];
    id?: string;
    name?: string;
    playStyle?: string;
  }
): PlayerVersatilityProfile {
  const primaryRole = player.detailedRole;
  const primarySpecificCode = resolvePlayerSpecificPosition(player);
  const naturalCodes: SpecificPositionCode[] = ROLE_CODES_UNLOCKED[primaryRole] || [primarySpecificCode];
  const learnedRoles = (player.secondaryRoles || []).filter(
    (r) => r !== primaryRole && !isSameSectorNaturalRoleFit(primaryRole, r).compatible
  );

  const codeSet = new Set<SpecificPositionCode>(naturalCodes);
  if (WIDE_WING_CODES.has(primarySpecificCode)) {
    WIDE_WING_CODES.forEach((c) => codeSet.add(c));
  }
  for (const lr of learnedRoles) {
    const area = getAreaFromDetailedRole(lr);
    AREA_POSITION_CODES[area].forEach((c) => codeSet.add(c));
  }

  const otherZeroPenaltyCodes = Array.from(codeSet).filter((c) => c !== primarySpecificCode);
  const baseHint = otherZeroPenaltyCodes.join('·');
  const compactSecondaryHint =
    learnedRoles.length > 0
      ? baseHint
        ? `${baseHint} +${learnedRoles.join(',')}`
        : `+${learnedRoles.join(',')}`
      : baseHint || ROLE_COMPACT_VERSATILITY_HINT[primaryRole] || '';

  const probeDefs: Array<{
    id: string;
    label: string;
    codes: string;
    targetRole: DetailedRole;
    targetCode: SpecificPositionCode;
  }> = [
    { id: 'gol', label: 'Gol', codes: 'G', targetRole: 'GOL', targetCode: 'G' },
    { id: 'def', label: 'Defesa', codes: 'LE · LD · ZAG', targetRole: 'ZAG', targetCode: 'ZAG' },
    { id: 'mei_vol', label: 'Meio (Volante / Central)', codes: 'VOL · MC', targetRole: 'VOL', targetCode: 'VOL' },
    { id: 'mei_ofa', label: 'Meio (Armador)', codes: 'MEI', targetRole: 'MEI', targetCode: 'MEI' },
    { id: 'pontas', label: 'Pontas / Lados', codes: 'ME · MD · PE · PD', targetRole: 'ATA', targetCode: 'PE' },
    { id: 'ata_ca', label: 'Ataque (SA / CA)', codes: 'SA · CA', targetRole: 'ATA', targetCode: 'CA' },
  ];

  const sectorFitPreviews: PlayerSectorFitPreview[] = probeDefs.map((probe) => {
    const fit = evaluatePlayerSlotFit(player, probe.targetRole, probe.targetCode, probe.label);
    return {
      id: probe.id,
      label: probe.label,
      codes: probe.codes,
      targetRole: probe.targetRole,
      targetCode: probe.targetCode,
      effectiveOverall: fit.effectiveOverall,
      penalty: fit.overallPenalty,
      status: fit.status,
    };
  });

  return {
    primaryRole,
    primarySpecificCode,
    sectorName: ROLE_SECTOR_NAME_PT[primaryRole] || primaryRole,
    naturalCodes,
    learnedRoles,
    allZeroPenaltyCodes: Array.from(codeSet),
    compactSecondaryHint,
    sectorFitPreviews,
  };
}

/**
 * Resolves the active tactical slot, coordinates, and OVR penalty for every starter of a club.
 * Single source of truth shared between PitchTacticsView, SquadTable, clubRatingsEngine, and match engines.
 */
export function resolveClubLineupTacticalReport(club: Club): ClubLineupTacticalReport {
  const formation = club.tactics?.formation || '4-3-3';
  const presetSlots = FORMATION_PITCH_SLOTS[formation] || FORMATION_PITCH_SLOTS['4-3-3'];
  const starters = (club.squad || []).filter((p) => p.isStarter);

  const slotOwners: (Player | null)[] = Array(11).fill(null);
  const unassigned: Player[] = [];

  // Check whether any starter carries explicit slot or pitch coordinates
  const hasAnySlotMetadata = starters.some(
    (p) =>
      (p.pitchSlot !== undefined && p.pitchSlot >= 0 && p.pitchSlot < 11) ||
      (typeof p.pitchX === 'number' && typeof p.pitchY === 'number')
  );

  if (hasAnySlotMetadata) {
    for (const p of starters) {
      if (
        p.pitchSlot !== undefined &&
        p.pitchSlot >= 0 &&
        p.pitchSlot < 11 &&
        !slotOwners[p.pitchSlot]
      ) {
        slotOwners[p.pitchSlot] = p;
      } else {
        unassigned.push(p);
      }
    }
    for (const p of unassigned) {
      const emptyIdx = slotOwners.findIndex((s) => s === null);
      if (emptyIdx !== -1) {
        slotOwners[emptyIdx] = p;
      }
    }
  } else {
    // Legacy/unslotted squads: pair exact natural primary roles first, then same-sector zero-penalty fits, then best remaining
    const remainingSlots = new Set<number>(presetSlots.map((s) => s.slotIndex));
    const remainingPlayers = [...starters];

    // Pass 1a: exact primary role match (ZAG->ZAG, LAT->LE/LD, VOL->VOL, etc.)
    for (let i = 0; i < remainingPlayers.length; i++) {
      const p = remainingPlayers[i];
      if (!p) continue;
      const matchSlot = presetSlots.find(
        (s) => remainingSlots.has(s.slotIndex) && p.detailedRole === s.role
      );
      if (matchSlot) {
        slotOwners[matchSlot.slotIndex] = p;
        remainingSlots.delete(matchSlot.slotIndex);
        remainingPlayers[i] = null as unknown as Player;
      }
    }

    // Pass 1b: zero-penalty same-sector versatile or CT-learned secondary role match
    for (let i = 0; i < remainingPlayers.length; i++) {
      const p = remainingPlayers[i];
      if (!p) continue;
      const matchSlot = presetSlots.find(
        (s) =>
          remainingSlots.has(s.slotIndex) &&
          evaluatePlayerSlotFit(p, s.role, s.code, s.label).overallPenalty === 0
      );
      if (matchSlot) {
        slotOwners[matchSlot.slotIndex] = p;
        remainingSlots.delete(matchSlot.slotIndex);
        remainingPlayers[i] = null as unknown as Player;
      }
    }

    // Pass 2: best remaining fit
    for (const p of remainingPlayers) {
      if (!p) continue;
      let bestSlotIdx = -1;
      let bestPenalty = Infinity;
      for (const sIdx of remainingSlots) {
        const presetSlot = presetSlots[sIdx];
        const pen = evaluatePlayerSlotFit(p, presetSlot.role, presetSlot.code, presetSlot.label).overallPenalty;
        if (pen < bestPenalty) {
          bestPenalty = pen;
          bestSlotIdx = sIdx;
        }
      }
      if (bestSlotIdx !== -1) {
        slotOwners[bestSlotIdx] = p;
        remainingSlots.delete(bestSlotIdx);
      }
    }
  }

  const slotAssignments: (ResolvedStarterAssignment | null)[] = Array(11).fill(null);
  const assignments: ResolvedStarterAssignment[] = [];
  const assignmentByPlayerId = new Map<string, ResolvedStarterAssignment>();

  for (let slotIndex = 0; slotIndex < 11; slotIndex++) {
    const player = slotOwners[slotIndex];
    const preset = presetSlots[slotIndex];
    if (!player || !preset) continue;

    const isCustom =
      typeof player.pitchX === 'number' && typeof player.pitchY === 'number';
    const x = isCustom ? (player.pitchX as number) : preset.x;
    const y = isCustom ? (player.pitchY as number) : preset.y;
    const inferred = isCustom ? inferTacticalZoneFromCoords(x, y) : null;

    const assignedRole = inferred ? inferred.role : preset.role;
    const rawAssignedCode = isCustom
      ? player.pitchRoleCode || inferred!.code
      : preset.code;
    const assignedCode = normalizeSpecificPositionCode(rawAssignedCode) || preset.code;
    const assignedLabel = SPECIFIC_POSITION_LABELS[assignedCode] || (inferred ? inferred.label : preset.label);

    const fit = evaluatePlayerSlotFit(player, assignedRole, assignedCode, assignedLabel);
    const entry: ResolvedStarterAssignment = {
      player,
      slotIndex,
      x,
      y,
      isCustom,
      fit,
    };

    slotAssignments[slotIndex] = entry;
    assignments.push(entry);
    assignmentByPlayerId.set(player.id, entry);
  }

  // Handle rare case where > 11 starters exist
  for (const p of starters) {
    if (assignmentByPlayerId.has(p.id)) continue;
    const hasCustom = typeof p.pitchX === 'number' && typeof p.pitchY === 'number';
    const inferred = hasCustom
      ? inferTacticalZoneFromCoords(p.pitchX as number, p.pitchY as number)
      : null;
    const fit = evaluatePlayerSlotFit(
      p,
      inferred ? inferred.role : p.detailedRole,
      p.pitchRoleCode || inferred?.code || p.detailedRole,
      inferred?.label || ROLE_NAME_PT[p.detailedRole]
    );
    const entry: ResolvedStarterAssignment = {
      player: p,
      slotIndex: -1,
      x: p.pitchX ?? 50,
      y: p.pitchY ?? 50,
      isCustom: hasCustom,
      fit,
    };
    assignments.push(entry);
    assignmentByPlayerId.set(p.id, entry);
  }

  let exactCount = 0;
  let adaptedCount = 0;
  let wrongPositionCount = 0;
  let criticalCount = 0;
  let totalPenaltyPoints = 0;
  let baseSum = 0;
  let effectiveSum = 0;

  for (const a of assignments) {
    baseSum += a.fit.baseOverall;
    effectiveSum += a.fit.effectiveOverall;
    totalPenaltyPoints += a.fit.overallPenalty;

    if (a.fit.status === 'EXACT') exactCount += 1;
    else if (a.fit.status === 'ADAPTED') adaptedCount += 1;
    else if (a.fit.status === 'WRONG_POSITION') wrongPositionCount += 1;
    else criticalCount += 1;
  }

  const count = Math.max(1, assignments.length);
  const avgBaseOverall =
    assignments.length > 0 ? Math.round((baseSum / count) * 10) / 10 : 0;
  const avgEffectiveOverall =
    assignments.length > 0 ? Math.round((effectiveSum / count) * 10) / 10 : 0;

  const outOfPositionAssignments = assignments
    .filter((a) => a.fit.isOutOfPosition)
    .sort((a, b) => b.fit.overallPenalty - a.fit.overallPenalty);

  return {
    assignments,
    assignmentByPlayerId,
    slotAssignments,
    exactCount,
    adaptedCount,
    wrongPositionCount,
    criticalCount,
    outOfPositionAssignments,
    totalPenaltyPoints,
    avgBaseOverall,
    avgEffectiveOverall,
    avgPenaltyDelta: Math.round((avgEffectiveOverall - avgBaseOverall) * 10) / 10,
  };
}
