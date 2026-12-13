import { Club, Fixture, Standing } from '../types/game';
import { OFC_CHAMPIONS_CLUB_IDS } from '../data/ofcChampionsData';
import { withWorldGuestClubs } from './intercontinentalEngine';

export const OFC_GROUPS = ['Grupo A', 'Grupo B', 'Grupo C', 'Grupo D'] as const;

function makeEmptyStanding(teamId: string, group: string): Standing {
  return {
    teamId,
    group,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    goalDifference: 0,
    points: 0,
  } as Standing;
}

function getClubStadiumName(club?: Club): string {
  return club?.stadium?.name || 'Estádio da Oceania';
}

function sortGroupStandings(standings: Standing[], clubsMap: Map<string, Club>): Standing[] {
  return [...standings].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.won !== a.won) return b.won - a.won;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    const ca = clubsMap.get(a.teamId);
    const cb = clubsMap.get(b.teamId);
    return (cb?.reputation ?? 0) - (ca?.reputation ?? 0);
  });
}

function resolveTwoLegWinner(leg1?: Fixture, leg2?: Fixture): string | undefined {
  if (!leg1?.played || !leg2?.played) return undefined;
  if (leg1.homeTeamId.startsWith('TBD') || leg2.homeTeamId.startsWith('TBD')) return undefined;
  const teamA = leg1.homeTeamId;
  const teamB = leg1.awayTeamId;
  const aGoals = (leg1.homeScore ?? 0) + (leg2.awayScore ?? 0);
  const bGoals = (leg1.awayScore ?? 0) + (leg2.homeScore ?? 0);
  if (aGoals > bGoals) return teamA;
  if (bGoals > aGoals) return teamB;
  if (
    leg2.penaltiesHome !== undefined &&
    leg2.penaltiesAway !== undefined &&
    leg2.penaltiesHome !== leg2.penaltiesAway
  ) {
    return leg2.penaltiesHome > leg2.penaltiesAway ? leg2.homeTeamId : leg2.awayTeamId;
  }
  return teamA;
}

/**
 * Gera a temporada completa da Liga dos Campeões da Oceania (OFC Champions League):
 * - 16 clubes em 4 grupos de 4 times (turno e returno = 6 rodadas, 48 jogos)
 * - Avançam os 2 melhores de cada grupo (8 classificados)
 * - Mata-mata em IDA e VOLTA em TODAS as fases:
 *   - Quartas de Final (8 jogos)
 *   - Semifinal (4 jogos)
 *   - Grande Final (2 jogos)
 * Total: 62 jogos.
 */
export function generateOfcChampionsFixturesAndStandings(
  rawClubs: Club[],
  seasonYear: number = 2026
): { fixtures: Fixture[]; standings: Standing[] } {
  const allClubs = withWorldGuestClubs(rawClubs);
  const clubsMap = new Map(allClubs.map((c) => [c.id, c]));
  const participants = OFC_CHAMPIONS_CLUB_IDS.filter((id) => clubsMap.has(id));
  const nextYear = seasonYear + 1;

  // Pseudo-shuffle determinístico por temporada mantendo os potes equilibrados
  const ordered = [...participants];
  for (let i = ordered.length - 1; i > 0; i--) {
    const j = Math.abs((seasonYear * 31 + i * 17) % (i + 1));
    [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
  }

  const groupDates = [
    `${seasonYear}-08-19`,
    `${seasonYear}-09-16`,
    `${seasonYear}-10-14`,
    `${seasonYear}-11-04`,
    `${seasonYear}-11-25`,
    `${seasonYear}-12-09`,
  ];

  const fixtures: Fixture[] = [];
  const standings: Standing[] = [];

  // Matriz padrão de turno e returno para 4 times (índices 0..3)
  const firstLegRounds: Array<Array<[number, number]>> = [
    [[0, 1], [2, 3]],
    [[0, 2], [3, 1]],
    [[0, 3], [1, 2]],
  ];

  OFC_GROUPS.forEach((groupName, gIdx) => {
    const gClubs = ordered.slice(gIdx * 4, gIdx * 4 + 4);
    const gLetter = groupName.replace('Grupo ', '').toLowerCase();

    gClubs.forEach((id) => standings.push(makeEmptyStanding(id, groupName)));

    // Turno (rodadas 1..3)
    firstLegRounds.forEach((pairs, rIdx) => {
      pairs.forEach(([hI, aI], mIdx) => {
        const home = gClubs[hI];
        const away = gClubs[aI];
        if (!home || !away) return;
        fixtures.push({
          id: `ofc_grp_${gLetter}_r${rIdx + 1}_m${mIdx}`,
          round: rIdx + 1,
          competition: 'ofc_champions',
          homeTeamId: home,
          awayTeamId: away,
          homeScore: null,
          awayScore: null,
          played: false,
          date: groupDates[rIdx],
          time: '16:00',
          stadiumName: getClubStadiumName(clubsMap.get(home)),
          groupName,
          cupPhase: 'Fase de Grupos',
        });
      });
    });

    // Returno (rodadas 4..6)
    firstLegRounds.forEach((pairs, rIdx) => {
      pairs.forEach(([hI, aI], mIdx) => {
        const home = gClubs[aI];
        const away = gClubs[hI];
        if (!home || !away) return;
        fixtures.push({
          id: `ofc_grp_${gLetter}_r${rIdx + 4}_m${mIdx}`,
          round: rIdx + 4,
          competition: 'ofc_champions',
          homeTeamId: home,
          awayTeamId: away,
          homeScore: null,
          awayScore: null,
          played: false,
          date: groupDates[rIdx + 3],
          time: '16:00',
          stadiumName: getClubStadiumName(clubsMap.get(home)),
          groupName,
          cupPhase: 'Fase de Grupos',
        });
      });
    });
  });

  // Quartas de Final — Ida e Volta (4 confrontos = 8 jogos)
  const qfLabels = ['A1 x B2', 'B1 x A2', 'C1 x D2', 'D1 x C2'];
  for (let i = 0; i < 4; i++) {
    fixtures.push(
      {
        id: `ofc_qf_m${i}_ida`,
        round: 7,
        competition: 'ofc_champions',
        homeTeamId: `TBD_OFC_QF${i}_H`,
        awayTeamId: `TBD_OFC_QF${i}_A`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-02-24`,
        time: '16:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Quartas de Final (Ida)',
        groupName: `OFC Champions · Quartas (Ida) · ${qfLabels[i]}`,
        leg: 1,
      },
      {
        id: `ofc_qf_m${i}_volta`,
        round: 8,
        competition: 'ofc_champions',
        homeTeamId: `TBD_OFC_QF${i}_A`,
        awayTeamId: `TBD_OFC_QF${i}_H`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-03-10`,
        time: '16:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Quartas de Final (Volta)',
        groupName: `OFC Champions · Quartas (Volta) · ${qfLabels[i]}`,
        leg: 2,
      }
    );
  }

  // Semifinais — Ida e Volta (2 confrontos = 4 jogos)
  for (let i = 0; i < 2; i++) {
    fixtures.push(
      {
        id: `ofc_sf_m${i}_ida`,
        round: 9,
        competition: 'ofc_champions',
        homeTeamId: `TBD_OFC_SF${i}_H`,
        awayTeamId: `TBD_OFC_SF${i}_A`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-03-31`,
        time: '16:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Ida)',
        groupName: 'OFC Champions · Semifinal (Ida)',
        leg: 1,
      },
      {
        id: `ofc_sf_m${i}_volta`,
        round: 10,
        competition: 'ofc_champions',
        homeTeamId: `TBD_OFC_SF${i}_A`,
        awayTeamId: `TBD_OFC_SF${i}_H`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: `${nextYear}-04-14`,
        time: '16:00',
        stadiumName: 'Estádio a definir',
        cupPhase: 'Semifinal (Volta)',
        groupName: 'OFC Champions · Semifinal (Volta)',
        leg: 2,
      }
    );
  }

  // Grande Final — Ida e Volta (2 jogos)
  fixtures.push(
    {
      id: 'ofc_final_ida',
      round: 11,
      competition: 'ofc_champions',
      homeTeamId: 'TBD_OFC_FINAL_H',
      awayTeamId: 'TBD_OFC_FINAL_A',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-05`,
      time: '16:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Grande Final (Ida)',
      groupName: 'OFC Champions · Grande Final (Ida)',
      leg: 1,
    },
    {
      id: 'ofc_final_volta',
      round: 12,
      competition: 'ofc_champions',
      homeTeamId: 'TBD_OFC_FINAL_A',
      awayTeamId: 'TBD_OFC_FINAL_H',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${nextYear}-05-19`,
      time: '16:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Grande Final (Volta)',
      groupName: 'OFC Champions · Grande Final (Volta)',
      leg: 2,
    }
  );

  return { fixtures, standings };
}

/**
 * Sincroniza o chaveamento ida e volta da OFC Champions League quando a fase de grupos
 * e cada confronto eliminatório terminam.
 */
export function syncOfcChampionsKnockoutBrackets(
  fixtures: Fixture[],
  standings: Standing[],
  rawClubs: Club[]
): Fixture[] {
  if (!fixtures || fixtures.length === 0) return fixtures;
  const allClubs = withWorldGuestClubs(rawClubs);
  const clubsMap = new Map(allClubs.map((c) => [c.id, c]));
  const result = fixtures.map((f) => ({ ...f }));
  const getById = (id: string) => result.find((f) => f.id === id);

  const assignTwoLeg = (idaId: string, voltaId: string, teamA?: string, teamB?: string) => {
    const ida = getById(idaId);
    const volta = getById(voltaId);
    if (!ida || !volta) return;
    if (teamA && !ida.played && ida.homeTeamId.startsWith('TBD')) {
      ida.homeTeamId = teamA;
      ida.stadiumName = getClubStadiumName(clubsMap.get(teamA));
    }
    if (teamB && !ida.played && ida.awayTeamId.startsWith('TBD')) {
      ida.awayTeamId = teamB;
    }
    if (teamB && !volta.played && volta.homeTeamId.startsWith('TBD')) {
      volta.homeTeamId = teamB;
      volta.stadiumName = getClubStadiumName(clubsMap.get(teamB));
    }
    if (teamA && !volta.played && volta.awayTeamId.startsWith('TBD')) {
      volta.awayTeamId = teamA;
    }
  };

  // Verifica se a fase de grupos terminou
  const groupFixtures = result.filter((f) => f.id.startsWith('ofc_grp_'));
  const groupsFinished = groupFixtures.length > 0 && groupFixtures.every((f) => f.played);

  if (groupsFinished && standings.length >= 16) {
    const topByGroup = new Map<string, [string, string]>();
    for (const gName of OFC_GROUPS) {
      const gRows = sortGroupStandings(
        standings.filter((s) => s.group === gName),
        clubsMap
      );
      if (gRows.length >= 2) {
        topByGroup.set(gName, [gRows[0].teamId, gRows[1].teamId]);
      }
    }
    const gA = topByGroup.get('Grupo A');
    const gB = topByGroup.get('Grupo B');
    const gC = topByGroup.get('Grupo C');
    const gD = topByGroup.get('Grupo D');
    if (gA && gB) {
      assignTwoLeg('ofc_qf_m0_ida', 'ofc_qf_m0_volta', gB[1], gA[0]); // 2º B manda ida, 1º A decide volta em casa
      assignTwoLeg('ofc_qf_m1_ida', 'ofc_qf_m1_volta', gA[1], gB[0]);
    }
    if (gC && gD) {
      assignTwoLeg('ofc_qf_m2_ida', 'ofc_qf_m2_volta', gD[1], gC[0]);
      assignTwoLeg('ofc_qf_m3_ida', 'ofc_qf_m3_volta', gC[1], gD[0]);
    }
  }

  // QF -> SF
  const qf0 = resolveTwoLegWinner(getById('ofc_qf_m0_ida'), getById('ofc_qf_m0_volta'));
  const qf1 = resolveTwoLegWinner(getById('ofc_qf_m1_ida'), getById('ofc_qf_m1_volta'));
  if (qf0 && qf1) {
    assignTwoLeg('ofc_sf_m0_ida', 'ofc_sf_m0_volta', qf0, qf1);
  }
  const qf2 = resolveTwoLegWinner(getById('ofc_qf_m2_ida'), getById('ofc_qf_m2_volta'));
  const qf3 = resolveTwoLegWinner(getById('ofc_qf_m3_ida'), getById('ofc_qf_m3_volta'));
  if (qf2 && qf3) {
    assignTwoLeg('ofc_sf_m1_ida', 'ofc_sf_m1_volta', qf2, qf3);
  }

  // SF -> Final (Ida e Volta)
  const sf0 = resolveTwoLegWinner(getById('ofc_sf_m0_ida'), getById('ofc_sf_m0_volta'));
  const sf1 = resolveTwoLegWinner(getById('ofc_sf_m1_ida'), getById('ofc_sf_m1_volta'));
  if (sf0 && sf1) {
    assignTwoLeg('ofc_final_ida', 'ofc_final_volta', sf0, sf1);
  }

  return result;
}

export function resolveOfcChampionsChampionId(fixtures?: Fixture[]): string | undefined {
  if (!fixtures || fixtures.length === 0) return undefined;
  const ida = fixtures.find((f) => f.id === 'ofc_final_ida');
  const volta = fixtures.find((f) => f.id === 'ofc_final_volta');
  return resolveTwoLegWinner(ida, volta);
}
