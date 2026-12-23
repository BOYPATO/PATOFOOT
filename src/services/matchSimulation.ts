import { Club, MatchEvent, MatchStats, Fixture, Standing } from '../types/game';
import { getMatchRivalryInfo } from '../utils/rivalryEngine';
import { getClubSectorRatings } from '../utils/clubRatingsEngine';
import { generateSeededQuickMatchEvents } from '../utils/statsCentralEngine';
import { isEuropeanCup } from '../utils/europeanCupsEngine';
import { isSouthAmericanCup } from '../utils/southAmericanCupsEngine';
import { isWorldCup } from '../utils/worldCupsEngine';

export function normalizeCupPhaseBase(cupPhase?: string): string {
  return (cupPhase || '')
    .replace(/\s*\((ida|volta)\)\s*/gi, '')
    .trim()
    .toLowerCase();
}

export function isKnockoutFixture(fixture?: Fixture | null): boolean {
  if (!fixture) return false;
  const phaseLower = (fixture.cupPhase || '').toLowerCase();
  if (phaseLower.includes('fase de grupos') || phaseLower.includes('grupo')) {
    return false;
  }
  const comp = fixture.competition;
  if (
    comp === 'copa_brasil' ||
    comp === 'supercopa_brasil' ||
    comp === 'recopa_sulamericana' ||
    comp === 'uefa_supercup' ||
    comp === 'intercontinental' ||
    comp === 'concacaf_champions' ||
    comp === 'leagues_cup' ||
    comp === 'eng_community_shield' ||
    comp === 'eng_fa_cup' ||
    comp === 'eng_efl_cup' ||
    comp === 'eng_efl_trophy' ||
    isEuropeanCup(comp) ||
    isSouthAmericanCup(comp) ||
    isWorldCup(comp)
  ) {
    return true;
  }
  return Boolean(
    ((comp === 'afc_champions' || comp === 'afc_champions_2') && (fixture.leg !== undefined || fixture.round >= 9)) ||
    ((comp === 'caf_champions' || comp === 'caf_confederation') && (fixture.leg !== undefined || fixture.round >= 7)) ||
    (comp === 'ofc_champions' && (fixture.leg !== undefined || fixture.round >= 7)) ||
    (comp === 'usa_mls' && fixture.id.includes('_po_')) ||
    (comp === 'sud_premier' && fixture.id.includes('_po_')) ||
    (comp === 'nzl_national' && fixture.id.includes('_po_')) ||
    fixture.id.includes('_playoff_') ||
    fixture.leg !== undefined ||
    phaseLower.includes('play-off') ||
    phaseLower.includes('playoff') ||
    phaseLower.includes('barrage') ||
    phaseLower.includes('1ª fase') ||
    phaseLower.includes('2ª fase') ||
    phaseLower.includes('3ª fase') ||
    phaseLower.includes('4ª fase') ||
    phaseLower.includes('5ª fase') ||
    phaseLower.includes('1ª rodada') ||
    phaseLower.includes('2ª rodada') ||
    phaseLower.includes('preliminar') ||
    phaseLower.includes('wild card') ||
    phaseLower.includes('primeira rodada') ||
    phaseLower.includes('supercup') ||
    phaseLower.includes('trophée') ||
    phaseLower.includes('derby') ||
    phaseLower.includes('challenger') ||
    phaseLower.includes('final') ||
    phaseLower.includes('semifinal') ||
    phaseLower.includes('semi') ||
    phaseLower.includes('oitavas') ||
    phaseLower.includes('quartas') ||
    phaseLower.includes('decisão') ||
    phaseLower.includes('3º lugar')
  );
}

// Helper to calculate team's starting lineup power across Defense, Midfield, and Attack
export function getLineupPower(club: Club): { attack: number; midfield: number; defense: number; overall: number } {
  const sectors = getClubSectorRatings(club, { matchReady: true });
  return {
    attack: sectors.rawAttack,
    midfield: sectors.rawMidfield,
    defense: sectors.rawDefense,
    overall: sectors.rawOverall,
  };
}

// Generate realistic commentary strings in Portuguese
export const COMMENTARY_TEMPLATES = {
  goal: [
    (scorer: string, team: string) => `GOOOOL! É DO ${team.toUpperCase()}! ${scorer} bate colocado no cantinho sem chances para o goleiro!`,
    (scorer: string, team: string) => `GOLAÇO ESPETACULAR! ${scorer} solta uma bomba da intermediária e estufa a rede! Festa da torcida do ${team}!`,
    (scorer: string, team: string, assist?: string) => assist ? `GOOOL! Bela jogada de ${assist}, cruzamento perfeito e ${scorer} testa firme para o fundo das redes!` : `GOOOL! ${scorer} aproveita o rebote e manda pra dentro!`,
    (scorer: string, team: string) => `QUE PINTURA! ${scorer} dribla o zagueiro e finaliza com categoria! É gol do ${team}!`,
  ],
  save: [
    (keeper: string) => `DEFESAÇA! ${keeper} se estica todo e espalma uma bola quase no ângulo!`,
    (keeper: string) => `MILAGRE DE ${keeper}! Defesa espetacular com a ponta dos dedos salvando o gol!`,
    (keeper: string) => `${keeper} sai com coragem nos pés do atacante e fica com a bola!`,
  ],
  woodwork: [
    (shooter: string) => `NO TRAVESSÃO! Chutaço de ${shooter} que carimba o travessão e quase abre o placar!`,
    (shooter: string) => `NA TRAVE! ${shooter} bate cruzado, a bola resvala na trave e sai pela linha de fundo!`,
  ],
  yellow: [
    (player: string) => `Cartão amarelo para ${player} após falta dura matando o contra-ataque.`,
    (player: string) => `Entrada forte de ${player}. O árbitro não titubeia e apresenta o cartão amarelo!`,
  ],
  red: [
    (player: string) => `CARTÃO VERMELHO DIRETO! Entrada violenta de ${player}! O árbitro expulsa o jogador de campo!`,
    (player: string) => `Segundo amarelo e VERMELHO para ${player}! Foi pro chuveiro mais cedo!`,
  ],
  foul: [
    (fouler: string) => `Falta marcada em cima de ${fouler}. Lance truncado no meio de campo.`,
  ],
};

function samplePoissonGoals(lambda: number): number {
  const clampedLambda = Math.max(0.08, Math.min(5.2, lambda));
  const L = Math.exp(-clampedLambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > L && k < 9);
  return k - 1;
}


// Fast simulation for CPU matches (uses DEF vs ATA and MEI vs MEI sector matchups)
export function simulateQuickMatch(
  homeClub: Club,
  awayClub: Club,
  fixture: Fixture,
  leg1Fixture?: Fixture
): Fixture {
  const homePower = getLineupPower(homeClub);
  const awayPower = getLineupPower(awayClub);

  // Midfield battle controls possession & chance creation (+2.5 home pitch familiarity)
  const midDiff = (homePower.midfield + 2.5) - awayPower.midfield;
  const homePossession = Math.min(74, Math.max(26, Math.round(50 + midDiff * 1.3)));
  const awayPossession = 100 - homePossession;

  // Sector duel: Home Attack vs Away Defense & Away Attack vs Home Defense
  const homeAtkVsDef = (homePower.attack + 2.6) - awayPower.defense;
  const awayAtkVsDef = awayPower.attack - (homePower.defense + 1.4);

  const homeExp = Math.max(
    0.18,
    Math.min(4.4, 1.38 + homeAtkVsDef * 0.068 + midDiff * 0.032)
  );
  const awayExp = Math.max(
    0.12,
    Math.min(3.9, 1.04 + awayAtkVsDef * 0.068 - midDiff * 0.032)
  );

  const homeScore = samplePoissonGoals(homeExp);
  const awayScore = samplePoissonGoals(awayExp);

  const homeShots = Math.max(homeScore + 2, Math.round(homeExp * 5.2 + Math.random() * 5));
  const awayShots = Math.max(awayScore + 1, Math.round(awayExp * 4.8 + Math.random() * 5));

  // Attendance (boosted in historic & state derbies)
  const rivalry = getMatchRivalryInfo(homeClub, awayClub);
  const minAttRatio = rivalry ? rivalry.minAttendanceRatio : 0.65;
  const maxAttRatio = rivalry ? rivalry.maxAttendanceRatio : 0.95;
  const attRatio = minAttRatio + Math.random() * (maxAttRatio - minAttRatio);
  const attendance = Math.min(homeClub.stadium.capacity, Math.round(homeClub.stadium.capacity * attRatio));
  const ticketRevenue = attendance * homeClub.stadium.ticketPrice;

  const isUserInvolved = Boolean(homeClub.isUser || awayClub.isUser);
  const events: MatchEvent[] = generateSeededQuickMatchEvents({
    fixtureId: fixture.id,
    homeClub,
    awayClub,
    homeScore,
    awayScore,
    isRivalry: Boolean(rivalry),
    includeDescriptions: isUserInvolved,
  });

  let homeYellowCount = 0;
  let awayYellowCount = 0;
  let homeRedCount = 0;
  let awayRedCount = 0;
  for (const ev of events) {
    if (ev.type === 'CARTAO_AMARELO') {
      if (ev.isHomeTeam) homeYellowCount += 1;
      else awayYellowCount += 1;
    } else if (ev.type === 'CARTAO_VERMELHO') {
      if (ev.isHomeTeam) homeRedCount += 1;
      else awayRedCount += 1;
    }
  }

  const homeXG =
    Math.round(
      Math.max(
        homeScore * 0.42,
        homeExp * (0.78 + Math.random() * 0.42) + homeShots * 0.025
      ) * 100
    ) / 100;
  const awayXG =
    Math.round(
      Math.max(
        awayScore * 0.42,
        awayExp * (0.78 + Math.random() * 0.42) + awayShots * 0.025
      ) * 100
    ) / 100;

  const stats: MatchStats = {
    homeShots,
    awayShots,
    homeShotsOnTarget: Math.min(homeShots, Math.max(homeScore, Math.round(homeShots * 0.45) + Math.round(homeScore * 0.5))),
    awayShotsOnTarget: Math.min(awayShots, Math.max(awayScore, Math.round(awayShots * 0.45) + Math.round(awayScore * 0.5))),
    homePossession,
    awayPossession,
    homeCorners: Math.floor(Math.random() * 8) + 2,
    awayCorners: Math.floor(Math.random() * 7) + 1,
    homeFouls: Math.floor(Math.random() * 12) + 6,
    awayFouls: Math.floor(Math.random() * 13) + 6,
    homeYellowCards: homeYellowCount,
    awayYellowCards: awayYellowCount,
    homeRedCards: homeRedCount,
    awayRedCards: awayRedCount,
    homePassAccuracy: 78 + Math.floor(Math.random() * 12),
    awayPassAccuracy: 76 + Math.floor(Math.random() * 12),
    homeXG,
    awayXG,
  };

  // Check if knockout tie resolution is needed
  let penaltiesHome: number | undefined = undefined;
  let penaltiesAway: number | undefined = undefined;
  let aggregateWinnerId: string | undefined = undefined;
  let aggregateHomeScore: number | undefined = undefined;
  let aggregateAwayScore: number | undefined = undefined;

  const isKnockout = isKnockoutFixture(fixture);

  let needsPenalties = false;
  if (isKnockout && fixture.leg === 2 && leg1Fixture && leg1Fixture.played) {
    // leg1 was played at awayClub's home (leg1.homeScore = awayClub goals, leg1.awayScore = homeClub goals)
    const leg1GoalsForCurrentHome =
      leg1Fixture.awayTeamId === homeClub.id
        ? (leg1Fixture.awayScore ?? 0)
        : (leg1Fixture.homeScore ?? 0);
    const leg1GoalsForCurrentAway =
      leg1Fixture.homeTeamId === awayClub.id
        ? (leg1Fixture.homeScore ?? 0)
        : (leg1Fixture.awayScore ?? 0);

    aggregateHomeScore = homeScore + leg1GoalsForCurrentHome;
    aggregateAwayScore = awayScore + leg1GoalsForCurrentAway;

    if (aggregateHomeScore > aggregateAwayScore) {
      aggregateWinnerId = homeClub.id;
    } else if (aggregateAwayScore > aggregateHomeScore) {
      aggregateWinnerId = awayClub.id;
    } else if (fixture.competition === 'concacaf_champions') {
      // Regra oficial do Gol Fora de Casa (Concacaf Champions Cup)
      const homeClubAwayGoals = leg1GoalsForCurrentHome; // marcados fora na Ida
      const awayClubAwayGoals = awayScore; // marcados fora na Volta
      if (homeClubAwayGoals > awayClubAwayGoals) {
        aggregateWinnerId = homeClub.id;
      } else if (awayClubAwayGoals > homeClubAwayGoals) {
        aggregateWinnerId = awayClub.id;
      } else {
        needsPenalties = true;
      }
    } else if (
      fixture.id.startsWith('est_semi_acreano_') ||
      fixture.id.startsWith('est_semi_amapaense_') ||
      fixture.id.startsWith('est_qf_amazonense_')
    ) {
      // Acreano/Amapaense (Semifinais) & Amazonense (Playoffs): melhor campanha (mandante da volta) tem vantagem do empate no agregado
      aggregateWinnerId = homeClub.id;
    } else {
      needsPenalties = true;
    }
  } else if (isKnockout && fixture.leg !== 1) {
    if (homeScore > awayScore) {
      aggregateWinnerId = homeClub.id;
    } else if (awayScore > homeScore) {
      aggregateWinnerId = awayClub.id;
    } else {
      needsPenalties = true;
    }
  }

  if (needsPenalties) {
    const homeWins = Math.random() < 0.52;
    if (homeWins) {
      penaltiesHome = 4 + Math.floor(Math.random() * 2);
      penaltiesAway = Math.max(1, penaltiesHome - (Math.random() < 0.65 ? 1 : 2));
      aggregateWinnerId = homeClub.id;
    } else {
      penaltiesAway = 4 + Math.floor(Math.random() * 2);
      penaltiesHome = Math.max(1, penaltiesAway - (Math.random() < 0.65 ? 1 : 2));
      aggregateWinnerId = awayClub.id;
    }

    if (isUserInvolved) {
      events.push({
        id: `ev_pen_cpu_${Date.now()}`,
        minute: 120,
        type: 'FIM_JOGO',
        teamId: aggregateWinnerId,
        playerName: 'Disputa de Pênaltis',
        description: `🧤 DECISÃO POR PÊNALTIS: ${homeClub.shortName} (${penaltiesHome}) x (${penaltiesAway}) ${awayClub.shortName}. ${homeWins ? homeClub.name : awayClub.name} vence!`,
        isHomeTeam: homeWins,
      });
    }
  }

  return {
    ...fixture,
    homeScore,
    awayScore,
    played: true,
    attendance,
    ticketRevenue,
    events,
    stats: isUserInvolved ? stats : undefined,
    aggregateHomeScore,
    aggregateAwayScore,
    penaltiesHome,
    penaltiesAway,
    aggregateWinnerId,
  };
}

// Update table standings after matches in a round
export function updateStandings(
  standings: Standing[],
  completedFixtures: Fixture[]
): Standing[] {
  const standingsMap = new Map<string, Standing>(
    standings.map((s) => [s.teamId, { ...s, form: [...s.form] }])
  );

  completedFixtures.forEach((f) => {
    if (f.homeScore === null || f.awayScore === null) return;

    const home = standingsMap.get(f.homeTeamId);
    const away = standingsMap.get(f.awayTeamId);

    if (home) {
      home.played += 1;
      home.goalsFor += f.homeScore;
      home.goalsAgainst += f.awayScore;
      home.goalDifference = home.goalsFor - home.goalsAgainst;

      if (f.homeScore > f.awayScore) {
        home.won += 1;
        home.points += 3;
        home.form.unshift('V');
      } else if (f.homeScore === f.awayScore) {
        home.drawn += 1;
        home.points += 1;
        home.form.unshift('E');
      } else {
        home.lost += 1;
        home.form.unshift('D');
      }
      home.form = home.form.slice(0, 5);
    }

    if (away) {
      away.played += 1;
      away.goalsFor += f.awayScore;
      away.goalsAgainst += f.homeScore;
      away.goalDifference = away.goalsFor - away.goalsAgainst;

      if (f.awayScore > f.homeScore) {
        away.won += 1;
        away.points += 3;
        away.form.unshift('V');
      } else if (f.awayScore === f.homeScore) {
        away.drawn += 1;
        away.points += 1;
        away.form.unshift('E');
      } else {
        away.lost += 1;
        away.form.unshift('D');
      }
      away.form = away.form.slice(0, 5);
    }
  });

  // Sort by Points DESC, Wins DESC, Goal Difference DESC, Goals For DESC
  return Array.from(standingsMap.values()).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.won !== a.won) return b.won - a.won;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    return b.goalsFor - a.goalsFor;
  });
}
