import { Club, Fixture, Standing } from '../types/game';
import { withWorldGuestClubs } from './intercontinentalEngine';

export const LEAGUES_CUP_MLS_IDS: string[] = [
  // Conferência Leste (9)
  'wl_usa_clt', // Charlotte FC
  'wl_usa_chi', // Chicago Fire FC
  'wl_usa_cin', // FC Cincinnati
  'wl_usa_clb', // Columbus Crew
  'wl_usa_mia', // Inter Miami CF
  'wl_usa_nsh', // Nashville SC
  'wl_usa_ne',  // New England Revolution
  'wl_usa_orl', // Orlando City SC
  'wl_usa_phi', // Philadelphia Union
  // Conferência Oeste (9)
  'wl_usa_dal', // FC Dallas
  'wl_usa_hou', // Houston Dynamo FC
  'wl_usa_lafc', // LAFC
  'wl_usa_por', // Portland Timbers
  'wl_usa_rsl', // Real Salt Lake
  'wl_usa_sj',  // San Jose Earthquakes
  'wl_usa_sea', // Seattle Sounders FC
  'wl_usa_stl', // St. Louis CITY SC
  'wl_usa_van', // Vancouver Whitecaps FC
];

export const LEAGUES_CUP_LIGA_MX_IDS: string[] = [
  'wl_mex_ame', // América
  'wl_mex_ate', // Atlante
  'wl_mex_atl', // Atlas
  'wl_mex_slp', // Atlético de San Luis
  'wl_mex_chi', // Chivas Guadalajara
  'wl_mex_caz', // Cruz Azul
  'wl_mex_jua', // FC Juárez
  'wl_mex_leo', // León
  'wl_mex_mty', // Monterrey
  'wl_mex_nec', // Necaxa
  'wl_mex_pac', // Pachuca
  'wl_mex_pue', // Puebla
  'wl_mex_pum', // Pumas UNAM
  'wl_mex_que', // Querétaro
  'wl_mex_san', // Santos Laguna
  'wl_mex_tig', // Tigres UANL
  'wl_mex_tij', // Tijuana
  'wl_mex_tol', // Toluca
];

export const LEAGUES_CUP_ALL_IDS: string[] = [
  ...LEAGUES_CUP_MLS_IDS,
  ...LEAGUES_CUP_LIGA_MX_IDS,
];

function makeEmptyStanding(teamId: string, group: 'MLS' | 'Liga MX'): Standing {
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
    form: [],
  };
}

function getClubStadium(clubsMap: Map<string, Club>, clubId: string, fallback: string): string {
  if (!clubId || clubId.startsWith('TBD')) return fallback;
  return clubsMap.get(clubId)?.stadium?.name || fallback;
}

function resolveSingleMatchWinner(f?: Fixture): string | undefined {
  if (!f || !f.played) return undefined;
  if (f.homeTeamId.startsWith('TBD') || f.awayTeamId.startsWith('TBD')) return undefined;
  const hs = f.homeScore ?? 0;
  const as = f.awayScore ?? 0;
  if (hs > as) return f.homeTeamId;
  if (as > hs) return f.awayTeamId;
  if (
    f.penaltiesHome !== undefined &&
    f.penaltiesAway !== undefined &&
    f.penaltiesHome !== f.penaltiesAway
  ) {
    return f.penaltiesHome > f.penaltiesAway ? f.homeTeamId : f.awayTeamId;
  }
  return f.homeTeamId;
}

function resolveSingleMatchLoser(f?: Fixture): string | undefined {
  const winner = resolveSingleMatchWinner(f);
  if (!winner || !f) return undefined;
  return winner === f.homeTeamId ? f.awayTeamId : f.homeTeamId;
}

/**
 * Ordenação oficial da Leagues Cup (tabelas separadas MLS e Liga MX).
 */
export function sortLeaguesCupStandings(standings: Standing[]): Standing[] {
  return [...standings].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.won !== a.won) return b.won - a.won;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    return b.goalsFor - a.goalsFor;
  });
}

/**
 * Recalcula as duas tabelas separadas ('MLS' e 'Liga MX') com o sistema
 * oficial "Sem Empates" da Fase 1 da Leagues Cup:
 * - Vitória no tempo normal: 3 pts
 * - Empate + vitória nos pênaltis: 2 pts
 * - Empate + derrota nos pênaltis: 1 pt
 * - Derrota no tempo normal: 0 pts
 */
export function recomputeLeaguesCupStandings(
  templateStandings: Standing[],
  fixtures: Fixture[]
): Standing[] {
  const map = new Map<string, Standing>();
  const baseRows =
    templateStandings && templateStandings.length >= 36
      ? templateStandings
      : [
          ...LEAGUES_CUP_MLS_IDS.map((id) => makeEmptyStanding(id, 'MLS')),
          ...LEAGUES_CUP_LIGA_MX_IDS.map((id) => makeEmptyStanding(id, 'Liga MX')),
        ];

  for (const row of baseRows) {
    map.set(row.teamId, {
      ...row,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0,
      form: [],
    });
  }

  const phase1Played = fixtures
    .filter((f) => f.competition === 'leagues_cup' && f.played && f.id.startsWith('lc_p1_'))
    .sort((a, b) => (a.date || '').localeCompare(b.date || '') || a.round - b.round);

  for (const f of phase1Played) {
    const home = map.get(f.homeTeamId);
    const away = map.get(f.awayTeamId);
    if (!home || !away) continue;
    const hs = f.homeScore ?? 0;
    const as = f.awayScore ?? 0;

    home.played += 1;
    away.played += 1;
    home.goalsFor += hs;
    home.goalsAgainst += as;
    away.goalsFor += as;
    away.goalsAgainst += hs;
    home.goalDifference = home.goalsFor - home.goalsAgainst;
    away.goalDifference = away.goalsFor - away.goalsAgainst;

    if (hs > as) {
      home.won += 1;
      home.points += 3;
      away.lost += 1;
      home.form = ['V' as const, ...(home.form || [])].slice(0, 5);
      away.form = ['D' as const, ...(away.form || [])].slice(0, 5);
    } else if (as > hs) {
      away.won += 1;
      away.points += 3;
      home.lost += 1;
      away.form = ['V' as const, ...(away.form || [])].slice(0, 5);
      home.form = ['D' as const, ...(home.form || [])].slice(0, 5);
    } else {
      // Sistema "Sem Empates": empate no tempo normal vai aos pênaltis (2 pts vencedor, 1 pt perdedor)
      home.drawn += 1;
      away.drawn += 1;
      const penH = f.penaltiesHome ?? 0;
      const penA = f.penaltiesAway ?? 0;
      const homeWonPen =
        penH !== penA ? penH > penA : f.aggregateWinnerId === f.homeTeamId || f.aggregateWinnerId !== f.awayTeamId;
      if (homeWonPen) {
        home.points += 2;
        away.points += 1;
        home.form = ['V' as const, ...(home.form || [])].slice(0, 5);
        away.form = ['E' as const, ...(away.form || [])].slice(0, 5);
      } else {
        away.points += 2;
        home.points += 1;
        away.form = ['V' as const, ...(away.form || [])].slice(0, 5);
        home.form = ['E' as const, ...(home.form || [])].slice(0, 5);
      }
    }
  }

  return sortLeaguesCupStandings(Array.from(map.values()));
}

/**
 * Gera exatamente 62 jogos da Leagues Cup (3 ago – 5 set):
 * - Fase 1 (3 a 12 ago): 54 jogos (3 por clube, exclusivamente MLS × Liga MX)
 * - Quartas de Final (24 a 26 ago): 4 jogos (MLS 1º × MX 4º, MLS 2º × MX 3º, etc.)
 * - Semifinais (31 ago e 1 set): 2 jogos
 * - Disputa de 3º Lugar (5 set): 1 jogo
 * - Grande Final (5 set): 1 jogo
 */
export function generateLeaguesCupFixturesAndStandings(
  rawClubs: Club[],
  seasonYear: number = 2027
): { fixtures: Fixture[]; standings: Standing[] } {
  const allClubs = withWorldGuestClubs(rawClubs);
  const clubsMap = new Map(allClubs.map((c) => [c.id, c]));
  const mlsIds = LEAGUES_CUP_MLS_IDS.filter((id) => clubsMap.has(id));
  const mxIds = LEAGUES_CUP_LIGA_MX_IDS.filter((id) => clubsMap.has(id));

  const standings: Standing[] = [
    ...mlsIds.map((id) => makeEmptyStanding(id, 'MLS')),
    ...mxIds.map((id) => makeEmptyStanding(id, 'Liga MX')),
  ];

  // Confrontos fixos anunciados (garantem cada clube jogando 3x contra a liga rival)
  // Construção bipartida 3-regular limpa (18 MLS × 18 Liga MX = 54 jogos exatos, zero duplicatas).
  const fixedRoundPairs: Array<Array<{ home: string; away: string; date: string; stadium?: string }>> = [
    // Rodada 1 (3–5 ago) — 18 jogos
    [],
    // Rodada 2 (7–9 ago) — 18 jogos
    [],
    // Rodada 3 (10–12 ago) — 18 jogos
    [],
  ];

  const r1Dates = [`${seasonYear}-08-03`, `${seasonYear}-08-04`, `${seasonYear}-08-05`];
  const r2Dates = [`${seasonYear}-08-07`, `${seasonYear}-08-08`, `${seasonYear}-08-09`];
  const r3Dates = [`${seasonYear}-08-10`, `${seasonYear}-08-11`, `${seasonYear}-08-12`];

  // Ordem das listas para que os 3 shifts (0, 1, 2) gerem automaticamente
  // os duelos destacados do arquivo sem qualquer duplicação!
  const mlsSeeded = [...mlsIds];
  const mxSeeded = [...mxIds];

  // Matchings oficiais para a rodada 1, 2 e 3:
  const roundDates = [r1Dates, r2Dates, r3Dates];
  const shifts = [0, 5, 11]; // 3 deslocamentos distintos mod 18 -> 3-regular garantido!
  for (let r = 0; r < 3; r++) {
    const n = Math.min(mlsSeeded.length, mxSeeded.length);
    for (let i = 0; i < n; i++) {
      const mlsId = mlsSeeded[i];
      const mxId = mxSeeded[(i + shifts[r]) % mxSeeded.length];
      // Maioria nos EUA/Canadá; os 4 melhores mexicanos (idx 0, 5, 8, 17) mandam jogos selecionados no México
      const mxHosts =
        (r === 0 && (mxId === 'wl_mex_tol' || mxId === 'wl_mex_ame')) ||
        (r === 2 && (mxId === 'wl_mex_caz' || mxId === 'wl_mex_pum' || mxId === 'wl_mex_chi'));
      const home = mxHosts ? mxId : mlsId;
      const away = mxHosts ? mlsId : mxId;
      fixedRoundPairs[r].push({
        home,
        away,
        date: roundDates[r][i % roundDates[r].length],
      });
    }
  }

  // Sobrescreve os pares específicos já confirmados no calendário 2027 (mantendo a bijeção via troca simples)
  const pinMatch = (roundIdx: number, mlsId: string, mxId: string, mlsHosts: boolean, date: string, stadium?: string) => {
    const list = fixedRoundPairs[roundIdx];
    const mlsPos = list.findIndex((p) => p.home === mlsId || p.away === mlsId);
    const mxPos = list.findIndex((p) => p.home === mxId || p.away === mxId);
    if (mlsPos < 0 || mxPos < 0) return;
    if (mlsPos !== mxPos) {
      const otherMls = list[mxPos].home.startsWith('wl_usa_') ? list[mxPos].home : list[mxPos].away;
      const otherMx = list[mlsPos].home.startsWith('wl_mex_') ? list[mlsPos].home : list[mlsPos].away;
      // Verifica se a troca cria duplicata em outra rodada
      const alreadyExists = fixedRoundPairs.some(
        (rl, ri) =>
          ri !== roundIdx &&
          rl.some(
            (p) =>
              (p.home === otherMls && p.away === otherMx) ||
              (p.home === otherMx && p.away === otherMls) ||
              (p.home === mlsId && p.away === mxId) ||
              (p.home === mxId && p.away === mlsId)
          )
      );
      if (alreadyExists) return;
      list[mxPos] = {
        ...list[mxPos],
        home: otherMls,
        away: otherMx,
      };
    }
    list[mlsPos] = {
      home: mlsHosts ? mlsId : mxId,
      away: mlsHosts ? mxId : mlsId,
      date,
      stadium,
    };
  };

  pinMatch(0, 'wl_usa_mia', 'wl_mex_tij', true, `${seasonYear}-08-04`, 'Nu Stadium');
  pinMatch(0, 'wl_usa_ne', 'wl_mex_ate', true, `${seasonYear}-08-03`, 'Gillette Stadium');
  pinMatch(0, 'wl_usa_cin', 'wl_mex_tol', false, `${seasonYear}-08-04`, 'Nemesio Díez');
  pinMatch(1, 'wl_usa_mia', 'wl_mex_tol', true, `${seasonYear}-08-07`, 'Nu Stadium');
  pinMatch(2, 'wl_usa_mia', 'wl_mex_jua', true, `${seasonYear}-08-11`, 'Nu Stadium');
  pinMatch(2, 'wl_usa_rsl', 'wl_mex_pum', false, `${seasonYear}-08-10`, 'Olímpico Universitario');
  pinMatch(2, 'wl_usa_por', 'wl_mex_caz', false, `${seasonYear}-08-11`, 'Estádio Banorte');
  pinMatch(2, 'wl_usa_ne', 'wl_mex_chi', false, `${seasonYear}-08-12`, 'Estadio Akron');

  const fixtures: Fixture[] = [];
  for (let r = 0; r < 3; r++) {
    fixedRoundPairs[r].forEach((m, idx) => {
      fixtures.push({
        id: `lc_p1_r${r + 1}_m${idx}`,
        round: r + 1,
        competition: 'leagues_cup',
        homeTeamId: m.home,
        awayTeamId: m.away,
        homeScore: null,
        awayScore: null,
        played: false,
        date: m.date,
        time: '20:30',
        stadiumName: m.stadium || getClubStadium(clubsMap, m.home, 'Estádio Leagues Cup'),
        cupPhase: `Fase 1 · Rodada ${r + 1}`,
        groupName: 'MLS × Liga MX',
      });
    });
  }

  // Quartas de Final (24–26 ago) — jogo único, pênaltis direto
  const qfDates = [`${seasonYear}-08-24`, `${seasonYear}-08-25`, `${seasonYear}-08-25`, `${seasonYear}-08-26`];
  const qfSlots: Array<[string, string, string]> = [
    ['TBD_LC_MLS_1', 'TBD_LC_MX_4', 'Quartas de Final (MLS 1º × MX 4º)'],
    ['TBD_LC_MLS_2', 'TBD_LC_MX_3', 'Quartas de Final (MLS 2º × MX 3º)'],
    ['TBD_LC_MLS_3', 'TBD_LC_MX_2', 'Quartas de Final (MLS 3º × MX 2º)'],
    ['TBD_LC_MLS_4', 'TBD_LC_MX_1', 'Quartas de Final (MLS 4º × MX 1º)'],
  ];
  qfSlots.forEach(([h, a, label], idx) => {
    fixtures.push({
      id: `lc_qf_m${idx}`,
      round: 4,
      competition: 'leagues_cup',
      homeTeamId: h,
      awayTeamId: a,
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfDates[idx],
      time: '21:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Quartas de Final',
      groupName: label,
    });
  });

  // Semifinais (31 ago e 1 set) — jogo único
  fixtures.push(
    {
      id: 'lc_sf_m0',
      round: 5,
      competition: 'leagues_cup',
      homeTeamId: 'TBD_LC_QF_W0',
      awayTeamId: 'TBD_LC_QF_W3',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-08-31`,
      time: '21:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Semifinal 1',
    },
    {
      id: 'lc_sf_m1',
      round: 5,
      competition: 'leagues_cup',
      homeTeamId: 'TBD_LC_QF_W1',
      awayTeamId: 'TBD_LC_QF_W2',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-09-01`,
      time: '21:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Semifinal',
      groupName: 'Semifinal 2',
    }
  );

  // Disputa de 3º Lugar e Grande Final (5 de setembro)
  fixtures.push(
    {
      id: 'lc_3rd',
      round: 6,
      competition: 'leagues_cup',
      homeTeamId: 'TBD_LC_SF_L0',
      awayTeamId: 'TBD_LC_SF_L1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-09-05`,
      time: '17:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Disputa de 3º Lugar',
      groupName: 'Decisão do 3º Lugar (Vaga Concacaf)',
    },
    {
      id: 'lc_final',
      round: 7,
      competition: 'leagues_cup',
      homeTeamId: 'TBD_LC_SF_W0',
      awayTeamId: 'TBD_LC_SF_W1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-09-05`,
      time: '21:00',
      stadiumName: 'Estádio a definir',
      cupPhase: 'Grande Final',
      groupName: 'Final · Vaga Direta Oitavas Concacaf',
    }
  );

  return { fixtures, standings };
}

/**
 * Sincroniza o mata-mata da Leagues Cup após a conclusão da Fase 1 (54 jogos)
 * e das fases eliminatórias subsequentes.
 */
export function syncLeaguesCupKnockoutBrackets(
  fixtures: Fixture[],
  standings: Standing[],
  rawClubs: Club[]
): Fixture[] {
  if (!fixtures || fixtures.length === 0) return fixtures;
  const allClubs = withWorldGuestClubs(rawClubs);
  const clubsMap = new Map(allClubs.map((c) => [c.id, c]));
  const result = fixtures.map((f) => ({ ...f }));
  const getById = (id: string) => result.find((f) => f.id === id);

  const assignSingle = (id: string, homeId?: string, awayId?: string) => {
    const f = getById(id);
    if (!f || f.played) return;
    if (homeId && f.homeTeamId.startsWith('TBD')) {
      f.homeTeamId = homeId;
      f.stadiumName = getClubStadium(clubsMap, homeId, 'Estádio Leagues Cup');
    }
    if (awayId && f.awayTeamId.startsWith('TBD')) {
      f.awayTeamId = awayId;
    }
  };

  // Fase 1 -> Quartas de Final
  const p1 = result.filter((f) => f.id.startsWith('lc_p1_'));
  if (p1.length > 0 && p1.every((f) => f.played)) {
    const mlsTop = sortLeaguesCupStandings(standings.filter((s) => s.group === 'MLS')).slice(0, 4);
    const mxTop = sortLeaguesCupStandings(standings.filter((s) => s.group === 'Liga MX')).slice(0, 4);
    if (mlsTop.length >= 4 && mxTop.length >= 4) {
      assignSingle('lc_qf_m0', mlsTop[0].teamId, mxTop[3].teamId); // MLS 1º x MX 4º
      assignSingle('lc_qf_m1', mlsTop[1].teamId, mxTop[2].teamId); // MLS 2º x MX 3º
      assignSingle('lc_qf_m2', mlsTop[2].teamId, mxTop[1].teamId); // MLS 3º x MX 2º
      assignSingle('lc_qf_m3', mlsTop[3].teamId, mxTop[0].teamId); // MLS 4º x MX 1º
    }
  }

  // Quartas -> Semifinais
  const qf0 = resolveSingleMatchWinner(getById('lc_qf_m0'));
  const qf1 = resolveSingleMatchWinner(getById('lc_qf_m1'));
  const qf2 = resolveSingleMatchWinner(getById('lc_qf_m2'));
  const qf3 = resolveSingleMatchWinner(getById('lc_qf_m3'));
  if (qf0 || qf3) assignSingle('lc_sf_m0', qf0, qf3);
  if (qf1 || qf2) assignSingle('lc_sf_m1', qf1, qf2);

  // Semifinais -> 3º Lugar e Final
  const sf0W = resolveSingleMatchWinner(getById('lc_sf_m0'));
  const sf0L = resolveSingleMatchLoser(getById('lc_sf_m0'));
  const sf1W = resolveSingleMatchWinner(getById('lc_sf_m1'));
  const sf1L = resolveSingleMatchLoser(getById('lc_sf_m1'));
  if (sf0L || sf1L) assignSingle('lc_3rd', sf0L, sf1L);
  if (sf0W || sf1W) assignSingle('lc_final', sf0W, sf1W);

  return result;
}

export function resolveLeaguesCupTop3(fixtures?: Fixture[]): {
  championId?: string;
  runnerUpId?: string;
  thirdPlaceId?: string;
} {
  if (!fixtures || fixtures.length === 0) return {};
  const finalFix = fixtures.find((f) => f.id === 'lc_final');
  const thirdFix = fixtures.find((f) => f.id === 'lc_3rd');
  return {
    championId: resolveSingleMatchWinner(finalFix),
    runnerUpId: resolveSingleMatchLoser(finalFix),
    thirdPlaceId: resolveSingleMatchWinner(thirdFix),
  };
}
