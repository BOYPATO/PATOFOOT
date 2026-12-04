import {
  Club,
  ClubLegendStaffMember,
  ClubLegendTier,
  ClubPantheonState,
  GameSave,
  LegendStaffRole,
  Player,
  RetiredJerseyRecord,
} from '../types/game';

export interface EvaluatedClubLegend {
  player: Player;
  tier: ClubLegendTier;
  tierLabel: string;
  legendScore: number;
  clubMatches: number;
  clubGoals: number;
  clubAssists: number;
  awardsCount: number;
  canRetireJersey: boolean;
  canJoinStaff: boolean;
  isJerseyRetired: boolean;
  isAlreadyStaff: boolean;
}

export const LEGEND_STAFF_ROLE_META: Record<
  LegendStaffRole,
  { label: string; bonusLabel: string; description: string }
> = {
  AUXILIAR_TECNICO: {
    label: 'Auxiliar Técnico',
    bonusLabel: '+4% Entrosamento & Moral',
    description: 'Atua diretamente no vestiário e fortalece a leitura tática da equipe.',
  },
  OLHEIRO_CHEFE: {
    label: 'Olheiro-Chefe',
    bonusLabel: '+8% Precisão em Joias',
    description: 'Olhar experiente para identificar talentos sub-21 e grandes oportunidades.',
  },
  EMBAIXADOR_CLUBE: {
    label: 'Embaixador Oficial',
    bonusLabel: '+6% Termômetro & Marca',
    description: 'Representa a camisa junto à torcida, patrocinadores e eventos oficiais.',
  },
};

export function ensureClubPantheonState(save: GameSave): ClubPantheonState {
  if (save.clubPantheon) {
    return {
      retiredNumbers: Array.isArray(save.clubPantheon.retiredNumbers)
        ? save.clubPantheon.retiredNumbers
        : [],
      legendStaff: Array.isArray(save.clubPantheon.legendStaff)
        ? save.clubPantheon.legendStaff
        : [],
    };
  }
  return {
    retiredNumbers: [],
    legendStaff: [],
  };
}

export function evaluateClubPantheonPlayers(
  club: Club,
  pantheon: ClubPantheonState,
  userTrophiesCount: number
): EvaluatedClubLegend[] {
  const retiredIds = new Set(pantheon.retiredNumbers.map((r) => r.playerId));
  const staffIds = new Set(pantheon.legendStaff.map((s) => s.playerId));

  return club.squad
    .map((player) => {
      const clubMatches = player.matches || 0;
      const clubGoals = player.goals || 0;
      const clubAssists = player.assists || 0;
      const awardsCount =
        (player.careerAwards?.honors?.length || 0) +
        (player.careerAwards?.motmCount ? Math.floor(player.careerAwards.motmCount / 3) : 0);
      const isCaptain = club.tactics.captainId === player.id;

      // Legend score combines club output, status, prestige, awards and captaincy
      const legendScore = Math.round(
        clubMatches * 0.6 +
          clubGoals * 1.6 +
          clubAssists * 1.2 +
          awardsCount * 14 +
          (player.overall >= 82 ? 26 : player.overall >= 77 ? 16 : 6) +
          (isCaptain ? 12 : 0) +
          Math.min(18, userTrophiesCount * 4)
      );

      let tier: ClubLegendTier = 'PROMESSA';
      let tierLabel = 'Promessa';
      if (legendScore >= 64 || (awardsCount >= 2 && player.overall >= 80)) {
        tier = 'LENDA';
        tierLabel = 'Lenda Imortal';
      } else if (legendScore >= 40 || (awardsCount >= 1 && player.overall >= 78)) {
        tier = 'IDOLO';
        tierLabel = 'Ídolo do Clube';
      } else if (legendScore >= 24 || isCaptain) {
        tier = 'REFERENCIA';
        tierLabel = 'Referência';
      } else if (player.isStarter || clubMatches >= 8) {
        tier = 'TITULAR';
        tierLabel = 'Titular Consolidado';
      }

      const isJerseyRetired = retiredIds.has(player.id);
      const isAlreadyStaff = staffIds.has(player.id);

      return {
        player,
        tier,
        tierLabel,
        legendScore,
        clubMatches,
        clubGoals,
        clubAssists,
        awardsCount,
        canRetireJersey: (tier === 'IDOLO' || tier === 'LENDA') && !isJerseyRetired,
        canJoinStaff:
          (tier === 'IDOLO' || tier === 'LENDA' || (tier === 'REFERENCIA' && player.age >= 30)) &&
          !isAlreadyStaff &&
          pantheon.legendStaff.length < 3,
        isJerseyRetired,
        isAlreadyStaff,
      };
    })
    .sort((a, b) => b.legendScore - a.legendScore || b.player.overall - a.player.overall);
}

export function findNextAvailableJerseyNumber(
  squad: Player[],
  retiredNumbers: RetiredJerseyRecord[]
): number {
  const used = new Set<number>([
    ...squad.map((p) => p.squadNumber),
    ...retiredNumbers.map((r) => r.number),
  ]);
  for (let n = 1; n <= 99; n++) {
    if (!used.has(n)) return n;
  }
  return 99;
}

export function retireClubJerseyNumber(params: {
  club: Club;
  pantheon: ClubPantheonState;
  player: Player;
  year: number;
  honorsSummary?: string;
}): {
  updatedClub: Club;
  updatedPantheon: ClubPantheonState;
  retiredRecord: RetiredJerseyRecord;
  error?: string;
} {
  const { club, pantheon, player, year, honorsSummary } = params;
  const num = player.squadNumber;

  if (pantheon.retiredNumbers.some((r) => r.number === num)) {
    return {
      updatedClub: club,
      updatedPantheon: pantheon,
      retiredRecord: pantheon.retiredNumbers.find((r) => r.number === num)!,
      error: `A camisa #${num} já está aposentada no clube.`,
    };
  }

  const honorsLen = player.careerAwards?.honors?.length || 0;
  const retiredRecord: RetiredJerseyRecord = {
    number: num,
    playerId: player.id,
    playerName: player.name,
    detailedRole: player.detailedRole,
    retiredYear: year,
    clubMatches: player.matches || 0,
    clubGoals: player.goals || 0,
    clubAssists: player.assists || 0,
    honorsSummary:
      honorsSummary ||
      (honorsLen > 0
        ? `${honorsLen} prêmio(s) oficial(is) · OVR ${player.overall}`
        : `Ídolo Eterno · OVR ${player.overall}`),
  };

  const nextRetired = [retiredRecord, ...pantheon.retiredNumbers];

  // Reassign any OTHER player currently wearing this number (keep idol's own number until they leave/retire)
  const nextSquad = club.squad.map((p) => {
    if (p.id !== player.id && p.squadNumber === num) {
      return {
        ...p,
        squadNumber: findNextAvailableJerseyNumber(club.squad, nextRetired),
      };
    }
    return p;
  });

  return {
    updatedClub: { ...club, squad: nextSquad },
    updatedPantheon: {
      ...pantheon,
      retiredNumbers: nextRetired,
    },
    retiredRecord,
  };
}

export function appointLegendToStaff(params: {
  pantheon: ClubPantheonState;
  player: Player;
  role: LegendStaffRole;
  year: number;
}): { updatedPantheon: ClubPantheonState; member?: ClubLegendStaffMember; error?: string } {
  const { pantheon, player, role, year } = params;
  if (pantheon.legendStaff.length >= 3) {
    return {
      updatedPantheon: pantheon,
      error: 'Limite de 3 ídolos na comissão técnica/diretoria atingido.',
    };
  }
  if (pantheon.legendStaff.some((s) => s.playerId === player.id)) {
    return {
      updatedPantheon: pantheon,
      error: `${player.name} já integra a comissão de ídolos do clube.`,
    };
  }
  if (pantheon.legendStaff.some((s) => s.role === role)) {
    return {
      updatedPantheon: pantheon,
      error: `O cargo de ${LEGEND_STAFF_ROLE_META[role].label} já está ocupado.`,
    };
  }

  const meta = LEGEND_STAFF_ROLE_META[role];
  const member: ClubLegendStaffMember = {
    id: `lstaff_${player.id}_${Date.now()}`,
    playerId: player.id,
    playerName: player.name,
    role,
    roleLabel: meta.label,
    bonusLabel: meta.bonusLabel,
    appointedYear: year,
  };

  return {
    updatedPantheon: {
      ...pantheon,
      legendStaff: [...pantheon.legendStaff, member],
    },
    member,
  };
}

export function removeLegendFromStaff(
  pantheon: ClubPantheonState,
  staffId: string
): ClubPantheonState {
  return {
    ...pantheon,
    legendStaff: pantheon.legendStaff.filter((s) => s.id !== staffId),
  };
}

export function computePantheonStaffBonuses(pantheon: ClubPantheonState): {
  chemistryBonusPct: number;
  scoutPrecisionBonusPct: number;
  fanHypePassiveBonus: number;
} {
  let chemistryBonusPct = 0;
  let scoutPrecisionBonusPct = 0;
  let fanHypePassiveBonus = 0;
  for (const member of pantheon.legendStaff) {
    if (member.role === 'AUXILIAR_TECNICO') chemistryBonusPct += 4;
    if (member.role === 'OLHEIRO_CHEFE') scoutPrecisionBonusPct += 8;
    if (member.role === 'EMBAIXADOR_CLUBE') fanHypePassiveBonus += 6;
  }
  return { chemistryBonusPct, scoutPrecisionBonusPct, fanHypePassiveBonus };
}
