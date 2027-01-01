import {
  Club,
  CornerRoutineType,
  FreekickRoutineType,
  MarkingStyle,
  PassingStyle,
  Player,
  TacticalMentality,
  TacticalSettings,
} from '../types/game';
import { getClubSectorRatings } from './clubRatingsEngine';

export interface PreMatchGameplanRecommendation {
  title: string;
  summary: string;
  weakestSector: 'Ataque' | 'Meio-Campo' | 'Defesa';
  strongestSector: 'Ataque' | 'Meio-Campo' | 'Defesa';
  threatLevel: 'ALTO' | 'MODERADO' | 'CONTROLÁVEL';
  keyOpponent: Player | null;
  ovrDiff: number;
  patch: Partial<TacticalSettings>;
  changes: string[];
}

const MENTALITY_LABELS: Record<TacticalMentality, string> = {
  'Muito Defensivo': 'Muito Defensivo',
  Defensivo: 'Defensivo',
  Equilibrado: 'Equilibrado',
  Ofensivo: 'Ofensivo',
  'Pressão Total': 'Pressão Total',
};

const CORNER_ROUTINE_LABELS: Record<CornerRoutineType, string> = {
  PRIMEIRO_PAU: 'Primeiro pau',
  SEGUNDO_PAU: 'Segundo pau',
  CURTO_ENSAIADO: 'Curto ensaiado',
};

const FREEKICK_ROUTINE_LABELS: Record<FreekickRoutineType, string> = {
  DIRETO_BARREIRA: 'Chute direto',
  CHUVEIRO_AREA: 'Cruzamento na área',
  JOGADA_ENSAIADA: 'Jogada ensaiada',
};

export function pickBestSetPieceTaker(
  players: Player[],
  kind: 'penalty' | 'freekick' | 'corner'
): Player | undefined {
  const pool = players.filter((p) => p.injuryWeeks === 0 && !p.isSuspended);
  const candidates = pool.length > 0 ? pool : players;
  if (candidates.length === 0) return undefined;

  const score = (p: Player): number => {
    const sp = p.attributes?.setPieces ?? p.overall - 4;
    const sh = p.attributes?.shooting ?? p.overall - 6;
    const pa = p.attributes?.passing ?? p.overall - 6;
    if (kind === 'penalty') return sp * 0.55 + sh * 0.45 + (p.position === 'FW' ? 3 : 0);
    if (kind === 'freekick') return sp * 0.6 + sh * 0.35 + (p.position === 'MF' ? 2 : 0);
    return sp * 0.5 + pa * 0.45 + (p.position === 'MF' ? 2 : 0);
  };

  return [...candidates].sort((a, b) => score(b) - score(a))[0];
}

export function buildPreMatchGameplan(
  userClub: Club,
  opponentClub: Club
): PreMatchGameplanRecommendation {
  const userSec = getClubSectorRatings(userClub);
  const oppSec = getClubSectorRatings(opponentClub);

  const oppSectors: Array<{ name: 'Ataque' | 'Meio-Campo' | 'Defesa'; val: number }> = [
    { name: 'Ataque', val: oppSec.attack },
    { name: 'Meio-Campo', val: oppSec.midfield },
    { name: 'Defesa', val: oppSec.defense },
  ];
  const sortedOpp = [...oppSectors].sort((a, b) => b.val - a.val);
  const strongestSector = sortedOpp[0].name;
  const weakestSector = sortedOpp[sortedOpp.length - 1].name;

  const ovrDiff = userSec.overall - oppSec.overall;
  const threatLevel: 'ALTO' | 'MODERADO' | 'CONTROLÁVEL' =
    ovrDiff <= -3 ? 'ALTO' : ovrDiff <= 2 ? 'MODERADO' : 'CONTROLÁVEL';

  const healthyOpp = opponentClub.squad.filter((p) => p.injuryWeeks === 0 && !p.isSuspended);
  const keyOpponent =
    [...(healthyOpp.length > 0 ? healthyOpp : opponentClub.squad)].sort(
      (a, b) => b.overall - a.overall
    )[0] || null;

  let mentality: TacticalMentality = 'Equilibrado';
  let passing: PassingStyle = userClub.tactics.passing;
  let marking: MarkingStyle = userClub.tactics.marking;
  let cornerRoutine: CornerRoutineType = userClub.tactics.cornerRoutine || 'SEGUNDO_PAU';
  let freekickRoutine: FreekickRoutineType = userClub.tactics.freekickRoutine || 'DIRETO_BARREIRA';
  let title = 'Equilíbrio competitivo';
  let summary = `Duelo parelho contra ${opponentClub.shortName} (${oppSec.overall} OVR). Ajuste fino na transição e nas bolas paradas.`;

  if (threatLevel === 'ALTO') {
    mentality = 'Defensivo';
    passing = 'Longo (Contra-ataque)';
    marking = 'Pesada';
    cornerRoutine = 'PRIMEIRO_PAU';
    freekickRoutine = 'CHUVEIRO_AREA';
    title = 'Bloco compacto e transição rápida';
    summary = `${opponentClub.shortName} tem elenco superior (${oppSec.overall} vs ${userSec.overall} OVR). Feche o corredor central e explore contra-ataques.`;
  } else if (weakestSector === 'Defesa' && userSec.attack >= oppSec.defense) {
    mentality = 'Ofensivo';
    passing = 'Longo (Contra-ataque)';
    marking = 'Pesada';
    cornerRoutine = 'SEGUNDO_PAU';
    freekickRoutine = 'DIRETO_BARREIRA';
    title = 'Explorar a zaga vulnerável';
    summary = `A defesa de ${opponentClub.shortName} (${oppSec.defense} OVR) é o setor mais exposto. Acelere o passe vertical e pressione a saída de bola.`;
  } else if (weakestSector === 'Meio-Campo') {
    mentality = ovrDiff >= 2 ? 'Ofensivo' : 'Equilibrado';
    passing = 'Curto (Posse)';
    marking = 'Normal';
    cornerRoutine = 'CURTO_ENSAIADO';
    freekickRoutine = 'JOGADA_ENSAIADA';
    title = 'Controlar o meio-campo';
    summary = `O meio de ${opponentClub.shortName} (${oppSec.midfield} OVR) cede espaço entre linhas. Valorize a posse curta para ditar o ritmo.`;
  } else if (strongestSector === 'Ataque' && oppSec.attack > userSec.defense + 1) {
    mentality = 'Defensivo';
    passing = 'Misto';
    marking = 'Pesada';
    cornerRoutine = 'PRIMEIRO_PAU';
    freekickRoutine = 'CHUVEIRO_AREA';
    title = 'Neutralizar o ataque rival';
    summary = `O ponto forte rival é o ataque (${oppSec.attack} OVR). Reforce a marcação e proteja a entrada da área.`;
  } else if (threatLevel === 'CONTROLÁVEL') {
    mentality = 'Ofensivo';
    passing = 'Curto (Posse)';
    marking = 'Normal';
    cornerRoutine = 'SEGUNDO_PAU';
    freekickRoutine = 'DIRETO_BARREIRA';
    title = 'Impor superioridade técnica';
    summary = `Seu elenco leva vantagem (${userSec.overall} vs ${oppSec.overall} OVR). Pressione alto desde os primeiros minutos para abrir o placar.`;
  }

  const starters = userClub.squad.filter((p) => p.isStarter);
  const bestPen = pickBestSetPieceTaker(starters, 'penalty');
  const bestFk = pickBestSetPieceTaker(starters, 'freekick');
  const bestCor = pickBestSetPieceTaker(starters, 'corner');

  const patch: Partial<TacticalSettings> = {
    mentality,
    passing,
    marking,
    cornerRoutine,
    freekickRoutine,
    ...(bestPen ? { penaltyTakerId: bestPen.id } : {}),
    ...(bestFk ? { freekickTakerId: bestFk.id } : {}),
    ...(bestCor ? { cornerLeftTakerId: bestCor.id, cornerRightTakerId: bestCor.id, cornerTakerId: bestCor.id } : {}),
  };

  const changes: string[] = [];
  if (userClub.tactics.mentality !== mentality) {
    changes.push(`Postura: ${MENTALITY_LABELS[mentality]}`);
  }
  if (userClub.tactics.passing !== passing) {
    changes.push(`Passe: ${passing}`);
  }
  if (userClub.tactics.marking !== marking) {
    changes.push(`Marcação: ${marking}`);
  }
  if ((userClub.tactics.cornerRoutine || 'SEGUNDO_PAU') !== cornerRoutine) {
    changes.push(`Escanteio: ${CORNER_ROUTINE_LABELS[cornerRoutine]}`);
  }
  if ((userClub.tactics.freekickRoutine || 'DIRETO_BARREIRA') !== freekickRoutine) {
    changes.push(`Falta: ${FREEKICK_ROUTINE_LABELS[freekickRoutine]}`);
  }

  return {
    title,
    summary,
    weakestSector,
    strongestSector,
    threatLevel,
    keyOpponent,
    ovrDiff,
    patch,
    changes,
  };
}
