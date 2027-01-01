import { Club, Fixture, Standing } from '../types/game';
import { assignVariedMatchDaySlot, getRoundDate, getSeasonStartDate } from './calendarUtils';

export const CURRENT_ARGENTINA_FORMAT_VERSION = 1;
export const ARGENTINA_REGULAR_ROUNDS = 30;
export const ARGENTINA_APERTURA_CUTOFF_ROUND = 15;
export const ARGENTINA_PLAYOFF_QUALIFIERS = 16;

export interface ArgentinaPromedioSeasonRecord {
  seasonYear: number;
  points: number;
  played: number;
}

export type ArgentinaPromediosHistory = Record<string, ArgentinaPromedioSeasonRecord[]>;

export interface ArgentinaPromedioRow {
  teamId: string;
  totalPoints: number;
  totalPlayed: number;
  average: number;
  seasonsCount: number;
  currentSeasonPoints: number;
  currentSeasonPlayed: number;
  historicalSeasons: ArgentinaPromedioSeasonRecord[];
  isLastInGeneralTable: boolean;
  isRelegatedByGeneral: boolean;
  isRelegatedByPromedio: boolean;
  isRelegated: boolean;
}

export interface ArgentinaChampionsResult {
  aperturaChampId?: string;
  aperturaRunnerUpId?: string;
  clausuraChampId?: string;
  clausuraRunnerUpId?: string;
  ligaChampId?: string;
  ligaRunnerUpId?: string;
}

/**
 * Identifica partidas eliminatórias de Apertura ou Clausura da Liga Profesional Argentina.
 */
export function isArgentinaPlayoffFixture(f?: Pick<Fixture, 'id' | 'competition'> | null): boolean {
  if (!f || !f.id) return false;
  return f.id.startsWith('arg_ap_') || f.id.startsWith('arg_cl_');
}

/**
 * Identifica se a partida pertence ao calendário regular de 30 rodadas da Liga Argentina.
 */
export function isArgentinaRegularFixture(f?: Pick<Fixture, 'id' | 'competition' | 'round'> | null): boolean {
  if (!f) return false;
  if (f.competition !== 'liga_arg') return false;
  if (isArgentinaPlayoffFixture(f)) return false;
  return f.round >= 1 && f.round <= ARGENTINA_REGULAR_ROUNDS;
}

/**
 * Pares oficiais de clássicos argentinos (priorizados para a Rodada 30 — Fecha de los Clásicos).
 * Clubes sem rival clássico direto na elite são emparelhados entre si mantendo equilíbrio de rodada.
 */
const ARGENTINA_CLASSIC_PAIRS: ReadonlyArray<[string, string]> = [
  ['boc', 'riv'], // Superclásico
  ['rac', 'ind'], // Clásico de Avellaneda
  ['san_ar', 'hur'], // Clásico Porteño
  ['new', 'ros'], // Clásico Rosarino
  ['est', 'glp'], // Clásico Platense
  ['bel', 'tal'], // Clásico Cordobés
  ['lan', 'ban'], // Clásico del Sur
  ['col_ar', 'uni_ar'], // Clásico Santafesino
  ['arg_arj', 'pla'], // Clásico del Norte Porteño
  ['vel', 'tig'], // Duelo de Buenos Aires
  ['god', 'ins'], // Mendoza / Córdoba
  ['def_j', 'ars_ar'],
  ['sar', 'ccr'],
  ['atl_tu', 'bar_c'],
  ['dyj', 'ald'],
  ['rie', 'irv'],
];

/**
 * Gera os confrontos da Rodada 30 (Fecha de los Clásicos), garantindo que todos os 30 clubes joguem
 * e que os grandes clássicos argentinos estejam garantidos no calendário.
 */
function buildRound30ClassicPairs(
  clubIds: string[],
  clubsMap: Map<string, Club>,
  seasonYear: number
): Array<[string, string]> {
  const available = new Set(clubIds);
  const pairs: Array<[string, string]> = [];
  const flip = seasonYear % 2 === 1;

  // 1. Tenta emparelhar os clássicos conhecidos pelos IDs ou pelos nomes curtos
  const findByIdOrName = (hint: string): string | undefined => {
    if (available.has(hint)) return hint;
    const lower = hint.toLowerCase();
    for (const cid of available) {
      const c = clubsMap.get(cid);
      if (!c) continue;
      if (c.id.toLowerCase().endsWith(`_${lower}`)) return cid;
    }
    return undefined;
  };

  for (const [aHint, bHint] of ARGENTINA_CLASSIC_PAIRS) {
    const aId = findByIdOrName(aHint);
    const bId = findByIdOrName(bHint);
    if (aId && bId && aId !== bId && available.has(aId) && available.has(bId)) {
      pairs.push(flip ? [bId, aId] : [aId, bId]);
      available.delete(aId);
      available.delete(bId);
    }
  }

  // 2. Emparelha clássicos adicionais por heurística de nome (River/Boca, Racing/Indep, etc.)
  const nameClassicGroups: ReadonlyArray<[RegExp, RegExp]> = [
    [/boca juniors/i, /river plate/i],
    [/racing/i, /independiente(?!.*rivadavia)/i],
    [/san lorenzo/i, /hurac[aá]n/i],
    [/rosario central/i, /newell/i],
    [/estudiantes/i, /gimnasia/i],
    [/talleres/i, /belgrano/i],
    [/lan[uú]s/i, /banfield/i],
    [/col[oó]n/i, /uni[oó]n/i],
    [/argentinos/i, /platense/i],
    [/v[eé]lez/i, /tigre/i],
    [/instituto/i, /atletico tucuman|atl[eé]tico tucum[aá]n/i],
    [/godoy cruz/i, /rivadavia/i],
    [/defensa/i, /banfield|arsenal|aldosivi/i],
    [/barracas/i, /riestra/i],
    [/sarmiento/i, /central c[oó]rdoba/i],
  ];

  const findByRegex = (re: RegExp): string | undefined => {
    for (const cid of available) {
      const c = clubsMap.get(cid);
      if (!c) continue;
      if (re.test(c.name) || re.test(c.shortName)) return cid;
    }
    return undefined;
  };

  for (const [reA, reB] of nameClassicGroups) {
    const aId = findByRegex(reA);
    const bId = findByRegex(reB);
    if (aId && bId && aId !== bId && available.has(aId) && available.has(bId)) {
      pairs.push(flip ? [bId, aId] : [aId, bId]);
      available.delete(aId);
      available.delete(bId);
    }
  }

  // 3. Emparelha clubes restantes por reputação/ordem determinística
  const remaining = Array.from(available).sort((a, b) => {
    const repDiff = (clubsMap.get(b)?.reputation || 0) - (clubsMap.get(a)?.reputation || 0);
    if (repDiff !== 0) return repDiff;
    return a.localeCompare(b);
  });

  for (let i = 0; i + 1 < remaining.length; i += 2) {
    const aId = remaining[i];
    const bId = remaining[i + 1];
    pairs.push(flip ? [bId, aId] : [aId, bId]);
  }

  return pairs;
}

/**
 * Gera os placeholders dos 2 mata-matas de 16 clubes (Apertura e Clausura):
 * - Oitavas (8 jogos únicos, mandante = melhor colocado)
 * - Quartas (4 jogos únicos)
 * - Semifinais (2 jogos únicos)
 * - Final (1 jogo único)
 */
export function generateArgentinaPlayoffTemplate(seasonYear: number): Fixture[] {
  const fixtures: Fixture[] = [];

  const phases: Array<{
    prefix: 'arg_ap' | 'arg_cl';
    label: string;
    dates: { r16: string; qf: string; sf: string; final: string };
    roundBase: number;
  }> =
    seasonYear === 2027
      ? [
          {
            prefix: 'arg_ap',
            label: 'Apertura',
            dates: {
              r16: '2027-05-16',
              qf: '2027-05-23',
              sf: '2027-05-30',
              final: '2027-06-06',
            },
            roundBase: 16,
          },
          {
            prefix: 'arg_cl',
            label: 'Clausura',
            dates: {
              r16: '2027-11-21',
              qf: '2027-11-28',
              sf: '2027-12-05',
              final: '2027-12-12',
            },
            roundBase: 31,
          },
        ]
      : [
          {
            prefix: 'arg_ap',
            label: 'Apertura',
            dates: {
              r16: `${seasonYear}-06-14`,
              qf: `${seasonYear}-06-21`,
              sf: `${seasonYear}-06-28`,
              final: `${seasonYear}-07-05`,
            },
            roundBase: 16,
          },
          {
            prefix: 'arg_cl',
            label: 'Clausura',
            dates: {
              r16: `${seasonYear}-11-26`,
              qf: `${seasonYear}-12-03`,
              sf: `${seasonYear}-12-10`,
              final: `${seasonYear}-12-17`,
            },
            roundBase: 31,
          },
        ];

  const r16BracketOrder: Array<[number, number]> = [
    [1, 16], // m0
    [8, 9],  // m1 -> QF0
    [4, 13], // m2
    [5, 12], // m3 -> QF1
    [2, 15], // m4
    [7, 10], // m5 -> QF2
    [3, 14], // m6
    [6, 11], // m7 -> QF3
  ];

  for (const ph of phases) {
    const tag = ph.prefix.toUpperCase();
    // Oitavas de Final (8 jogos)
    r16BracketOrder.forEach(([seedA, seedB], idx) => {
      fixtures.push({
        id: `${ph.prefix}_r16_m${idx}`,
        round: ph.roundBase,
        competition: 'liga_arg',
        cupPhase: `${ph.label} · Oitavas de Final`,
        groupName: `${ph.label} · Jogo ${idx + 1} (${seedA}º × ${seedB}º)`,
        homeTeamId: `TBD_${tag}_S${seedA}`,
        awayTeamId: `TBD_${tag}_S${seedB}`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: ph.dates.r16,
        time: idx % 2 === 0 ? '18:00' : '21:00',
        stadiumName: 'Estádio do Melhor Colocado',
      });
    });

    // Quartas de Final (4 jogos)
    for (let i = 0; i < 4; i++) {
      fixtures.push({
        id: `${ph.prefix}_qf_m${i}`,
        round: ph.roundBase + 1,
        competition: 'liga_arg',
        cupPhase: `${ph.label} · Quartas de Final`,
        groupName: `${ph.label} · Quartas ${i + 1}`,
        homeTeamId: `TBD_${tag}_R16_W${i * 2}`,
        awayTeamId: `TBD_${tag}_R16_W${i * 2 + 1}`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: ph.dates.qf,
        time: i % 2 === 0 ? '18:30' : '21:00',
        stadiumName: 'Estádio do Melhor Colocado',
      });
    }

    // Semifinais (2 jogos)
    for (let i = 0; i < 2; i++) {
      fixtures.push({
        id: `${ph.prefix}_sf_m${i}`,
        round: ph.roundBase + 2,
        competition: 'liga_arg',
        cupPhase: `${ph.label} · Semifinal`,
        groupName: `${ph.label} · Semifinal ${i + 1}`,
        homeTeamId: `TBD_${tag}_QF_W${i * 2}`,
        awayTeamId: `TBD_${tag}_QF_W${i * 2 + 1}`,
        homeScore: null,
        awayScore: null,
        played: false,
        date: ph.dates.sf,
        time: i === 0 ? '18:30' : '21:00',
        stadiumName: 'Estádio do Melhor Colocado',
      });
    }

    // Final (1 jogo único)
    fixtures.push({
      id: `${ph.prefix}_final`,
      round: ph.roundBase + 3,
      competition: 'liga_arg',
      cupPhase: `${ph.label} · Final`,
      groupName: `Final do ${ph.label}`,
      homeTeamId: `TBD_${tag}_SF_W0`,
      awayTeamId: `TBD_${tag}_SF_W1`,
      homeScore: null,
      awayScore: null,
      played: false,
      date: ph.dates.final,
      time: '20:00',
      stadiumName: 'Estádio Único Madre de Ciudades (Santiago del Estero)',
    });
  }

  return fixtures;
}

/**
 * Gera o calendário completo da Liga Profesional Argentina (novo regulamento AFA aprovado em out/2026):
 * - 30 clubes em pontos corridos (30 rodadas: 29 turno único + Rodada 30 de Clássicos garantidos).
 * - Apertura (rodadas 1–15) -> 16 melhores disputam mata-mata (Oitavas -> Final).
 * - Clausura (rodadas 16–30, tabela zerada) -> 16 melhores disputam mata-mata (Oitavas -> Final).
 * - Campeão da Liga -> 1º colocado da tabela geral (soma das 30 rodadas).
 */
export function generateArgentina30RoundSchedule(
  leagueClubs: Club[],
  seasonYear: number = 2026
): Fixture[] {
  const numTeams = leagueClubs.length;
  if (numTeams < 2) return [];

  const evenTeams = numTeams % 2 === 0 ? leagueClubs : leagueClubs.slice(0, numTeams - 1);
  const count = evenTeams.length;
  const roundRobinRounds = count - 1; // 29 para 30 clubes
  const totalRegularRounds = ARGENTINA_REGULAR_ROUNDS; // 30 rodadas
  const matchesPerRound = count / 2;

  const teamIds = evenTeams.map((c) => c.id);
  for (let i = teamIds.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [teamIds[i], teamIds[j]] = [teamIds[j], teamIds[i]];
  }
  const clubMap = new Map<string, Club>();
  evenTeams.forEach((c) => clubMap.set(c.id, c));

  const fixtures: Fixture[] = [];
  const minSeasonDate = seasonYear === 2027 ? '2027-01-24' : getSeasonStartDate(seasonYear);
  const maxSeasonDate = seasonYear === 2027 ? '2027-11-14' : `${seasonYear}-11-22`;

  const interpolateIsoDate = (startIso: string, endIso: string, idx: number, count: number): string => {
    if (count <= 1) return startIso;
    const sMs = Date.parse(`${startIso}T12:00:00Z`);
    const eMs = Date.parse(`${endIso}T12:00:00Z`);
    return new Date(sMs + ((eMs - sMs) * idx) / (count - 1)).toISOString().slice(0, 10);
  };

  // Distribui rodadas 1..15 entre fev e início de jun (em 2027: 24/jan a 12/mai); rodadas 16..30 entre jul e nov
  const roundBaseDates: string[] = Array.from({ length: totalRegularRounds }, (_, idx) => {
    const rNum = idx + 1;
    if (seasonYear === 2027) {
      if (rNum <= 15) {
        return interpolateIsoDate('2027-01-24', '2027-05-12', rNum - 1, 15);
      }
      return interpolateIsoDate('2027-07-11', '2027-11-14', rNum - 16, 15);
    }
    if (rNum <= 15) {
      // Slots 1..16 (fev -> início jun)
      const slot = Math.max(1, Math.min(16, Math.round(1 + ((rNum - 1) * 15) / 14)));
      return getRoundDate(slot, seasonYear).date;
    } else {
      // Slots 20..36 (jul -> fim nov), deixando espaço para o mata-mata do Apertura em jun/jul
      const slot = Math.max(20, Math.min(36, Math.round(20 + ((rNum - 16) * 16) / 14)));
      return getRoundDate(slot, seasonYear).date;
    }
  });

  // Rodadas 1..29 (todos contra todos)
  for (let round = 0; round < roundRobinRounds; round++) {
    const rNum = round + 1;
    const baseDate = roundBaseDates[rNum - 1];
    const prevDate = rNum > 1 ? roundBaseDates[rNum - 2] : undefined;
    const nextDate = rNum < totalRegularRounds ? roundBaseDates[rNum] : undefined;
    const phaseLabel = rNum <= ARGENTINA_APERTURA_CUTOFF_ROUND ? 'Apertura' : 'Clausura';

    for (let match = 0; match < matchesPerRound; match++) {
      const homeIdx = (round + match) % (count - 1);
      let awayIdx = (count - 1 - match + round) % (count - 1);
      if (match === 0) awayIdx = count - 1;

      const isEvenRound = round % 2 === 0;
      const t1 = isEvenRound ? teamIds[homeIdx] : teamIds[awayIdx];
      const t2 = isEvenRound ? teamIds[awayIdx] : teamIds[homeIdx];

      const slotInfo = assignVariedMatchDaySlot(
        baseDate,
        match,
        rNum,
        totalRegularRounds,
        `liga_arg_${seasonYear}`,
        {
          minDate: minSeasonDate,
          maxDate: maxSeasonDate,
          prevRoundBaseDate: prevDate,
          nextRoundBaseDate: nextDate,
          region: 'south_america',
          fallbackTime: match % 2 === 0 ? '18:30' : '21:00',
        }
      );

      const matchDate =
        seasonYear === 2027 && rNum === 1 ? '2027-01-24' : slotInfo.date;

      fixtures.push({
        id: `liga_arg_${seasonYear}_r${rNum}_m${match}`,
        round: rNum,
        competition: 'liga_arg',
        cupPhase: `${phaseLabel} · ${rNum}ª Rodada`,
        homeTeamId: t1,
        awayTeamId: t2,
        homeScore: null,
        awayScore: null,
        played: false,
        date: matchDate,
        time: slotInfo.time,
        stadiumName: clubMap.get(t1)?.stadium?.name,
      });
    }
  }

  // Rodada 30: Fecha de los Clásicos (clássicos garantidos no calendário)
  const r30Pairs = buildRound30ClassicPairs(
    evenTeams.map((c) => c.id),
    clubMap,
    seasonYear
  );
  const r30BaseDate = roundBaseDates[totalRegularRounds - 1];
  const r29BaseDate = roundBaseDates[totalRegularRounds - 2];

  r30Pairs.forEach(([homeId, awayId], match) => {
    const slotInfo = assignVariedMatchDaySlot(
      r30BaseDate,
      match,
      totalRegularRounds,
      totalRegularRounds,
      `liga_arg_${seasonYear}`,
      {
        minDate: minSeasonDate,
        maxDate: maxSeasonDate,
        prevRoundBaseDate: r29BaseDate,
        region: 'south_america',
        fallbackTime: match % 2 === 0 ? '18:00' : '21:00',
      }
    );

    fixtures.push({
      id: `liga_arg_${seasonYear}_r30_m${match}`,
      round: totalRegularRounds,
      competition: 'liga_arg',
      cupPhase: 'Clausura · 30ª Rodada (Clássicos)',
      homeTeamId: homeId,
      awayTeamId: awayId,
      homeScore: null,
      awayScore: null,
      played: false,
      date: slotInfo.date,
      time: slotInfo.time,
      stadiumName: clubMap.get(homeId)?.stadium.name,
    });
  });

  // Adiciona os dois mata-matas de 16 clubes (Apertura e Clausura)
  fixtures.push(...generateArgentinaPlayoffTemplate(seasonYear));

  return fixtures.sort((a, b) => a.round - b.round);
}

/**
 * Calcula tabela de recorte (Apertura R1–15, Clausura R16–30 zerada, ou Geral R1–30).
 */
export function computeArgentinaPhaseStandings(
  fixtures: Fixture[],
  templateStandings: Standing[],
  phase: 'apertura' | 'clausura' | 'geral'
): Standing[] {
  const map = new Map<string, Standing>();
  templateStandings.forEach((st) => {
    map.set(st.teamId, {
      teamId: st.teamId,
      group: st.group,
      subGroup: st.subGroup,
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
  });

  const relevant = fixtures
    .filter((f) => {
      if (!isArgentinaRegularFixture(f)) return false;
      if (!f.played || f.homeScore === null || f.awayScore === null) return false;
      if (phase === 'apertura') return f.round >= 1 && f.round <= ARGENTINA_APERTURA_CUTOFF_ROUND;
      if (phase === 'clausura')
        return f.round > ARGENTINA_APERTURA_CUTOFF_ROUND && f.round <= ARGENTINA_REGULAR_ROUNDS;
      return true;
    })
    .sort((a, b) => a.round - b.round || (a.date || '').localeCompare(b.date || ''));

  for (const f of relevant) {
    const hs = f.homeScore as number;
    const as = f.awayScore as number;
    const home = map.get(f.homeTeamId);
    const away = map.get(f.awayTeamId);
    if (home) {
      home.played += 1;
      home.goalsFor += hs;
      home.goalsAgainst += as;
      home.goalDifference = home.goalsFor - home.goalsAgainst;
      if (hs > as) {
        home.won += 1;
        home.points += 3;
        home.form.unshift('V');
      } else if (hs === as) {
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
      away.goalsFor += as;
      away.goalsAgainst += hs;
      away.goalDifference = away.goalsFor - away.goalsAgainst;
      if (as > hs) {
        away.won += 1;
        away.points += 3;
        away.form.unshift('V');
      } else if (as === hs) {
        away.drawn += 1;
        away.points += 1;
        away.form.unshift('E');
      } else {
        away.lost += 1;
        away.form.unshift('D');
      }
      away.form = away.form.slice(0, 5);
    }
  }

  return Array.from(map.values()).sort(
    (a, b) =>
      b.points - a.points ||
      b.goalDifference - a.goalDifference ||
      b.won - a.won ||
      b.goalsFor - a.goalsFor
  );
}

function getSingleMatchWinnerId(f?: Fixture): string | undefined {
  if (!f || !f.played || f.homeScore === null || f.awayScore === null) return undefined;
  if (f.homeScore > f.awayScore) return f.homeTeamId;
  if (f.awayScore > f.homeScore) return f.awayTeamId;
  if (f.penaltiesHome !== undefined && f.penaltiesAway !== undefined) {
    if (f.penaltiesHome > f.penaltiesAway) return f.homeTeamId;
    if (f.penaltiesAway > f.penaltiesHome) return f.awayTeamId;
  }
  // Em empate sem pênaltis registrados, avança o mandante (melhor campanha)
  return f.homeTeamId;
}

function getSingleMatchLoserId(f?: Fixture): string | undefined {
  const winner = getSingleMatchWinnerId(f);
  if (!f || !winner) return undefined;
  return winner === f.homeTeamId ? f.awayTeamId : f.homeTeamId;
}

function isTbd(id?: string): boolean {
  return !id || id === 'tbd' || id.startsWith('TBD_');
}

/**
 * Sincroniza automaticamente os dois mata-matas de 16 clubes (Apertura após R15 e Clausura após R30).
 */
export function syncArgentinaPlayoffBrackets(
  fixtures: Fixture[],
  standings: Standing[],
  clubs: Club[] = []
): Fixture[] {
  if (!fixtures || fixtures.length === 0) return fixtures;
  const hasPlayoffs = fixtures.some((f) => isArgentinaPlayoffFixture(f));
  if (!hasPlayoffs) return fixtures;

  const clubMap = new Map(clubs.map((c) => [c.id, c]));
  let next = [...fixtures];
  const byId = new Map<string, number>();
  next.forEach((f, idx) => byId.set(f.id, idx));

  const setFixtureTeams = (id: string, homeId?: string, awayId?: string, keepStadiumIfPlayed = true) => {
    const idx = byId.get(id);
    if (idx === undefined) return;
    const f = next[idx];
    if (keepStadiumIfPlayed && f.played) return;
    const nextHome = homeId && !isTbd(homeId) ? homeId : f.homeTeamId;
    const nextAway = awayId && !isTbd(awayId) ? awayId : f.awayTeamId;
    if (nextHome === f.homeTeamId && nextAway === f.awayTeamId) return;
    const stadiumName =
      !isTbd(nextHome) && !id.endsWith('_final')
        ? clubMap.get(nextHome)?.stadium?.name || f.stadiumName
        : f.stadiumName;
    next[idx] = {
      ...f,
      homeTeamId: nextHome,
      awayTeamId: nextAway,
      stadiumName,
    };
  };

  const syncTournament = (prefix: 'arg_ap' | 'arg_cl', phase: 'apertura' | 'clausura') => {
    const regularSlice = next.filter((f) =>
      phase === 'apertura'
        ? isArgentinaRegularFixture(f) && f.round <= ARGENTINA_APERTURA_CUTOFF_ROUND
        : isArgentinaRegularFixture(f) && f.round > ARGENTINA_APERTURA_CUTOFF_ROUND
    );
    const phaseComplete = regularSlice.length > 0 && regularSlice.every((f) => f.played);

    const table = computeArgentinaPhaseStandings(next, standings, phase);
    const seedRank = new Map<string, number>();
    table.forEach((row, idx) => seedRank.set(row.teamId, idx + 1));

    const r16Order: Array<[number, number]> = [
      [1, 16], [8, 9], [4, 13], [5, 12],
      [2, 15], [7, 10], [3, 14], [6, 11],
    ];

    if (phaseComplete && table.length >= ARGENTINA_PLAYOFF_QUALIFIERS) {
      r16Order.forEach(([sA, sB], idx) => {
        const homeId = table[sA - 1]?.teamId;
        const awayId = table[sB - 1]?.teamId;
        setFixtureTeams(`${prefix}_r16_m${idx}`, homeId, awayId);
      });
    }

    const getFix = (id: string) => {
      const i = byId.get(id);
      return i !== undefined ? next[i] : undefined;
    };

    const orderBySeed = (a?: string, b?: string): [string | undefined, string | undefined] => {
      if (!a || !b || isTbd(a) || isTbd(b)) return [a, b];
      const ra = seedRank.get(a) ?? 99;
      const rb = seedRank.get(b) ?? 99;
      return ra <= rb ? [a, b] : [b, a];
    };

    // Oitavas -> Quartas
    for (let i = 0; i < 4; i++) {
      const wA = getSingleMatchWinnerId(getFix(`${prefix}_r16_m${i * 2}`));
      const wB = getSingleMatchWinnerId(getFix(`${prefix}_r16_m${i * 2 + 1}`));
      const [h, a] = orderBySeed(wA, wB);
      setFixtureTeams(`${prefix}_qf_m${i}`, h, a);
    }

    // Quartas -> Semis
    for (let i = 0; i < 2; i++) {
      const wA = getSingleMatchWinnerId(getFix(`${prefix}_qf_m${i * 2}`));
      const wB = getSingleMatchWinnerId(getFix(`${prefix}_qf_m${i * 2 + 1}`));
      const [h, a] = orderBySeed(wA, wB);
      setFixtureTeams(`${prefix}_sf_m${i}`, h, a);
    }

    // Semis -> Final
    const w0 = getSingleMatchWinnerId(getFix(`${prefix}_sf_m0`));
    const w1 = getSingleMatchWinnerId(getFix(`${prefix}_sf_m1`));
    const [fh, fa] = orderBySeed(w0, w1);
    setFixtureTeams(`${prefix}_final`, fh, fa);
  };

  syncTournament('arg_ap', 'apertura');
  syncTournament('arg_cl', 'clausura');

  return next;
}

/**
 * Resolve os 3 campeões nacionais da temporada argentina (Apertura, Clausura e Campeão da Liga Geral).
 */
export function resolveArgentinaChampions(
  fixtures?: Fixture[],
  standings?: Standing[]
): ArgentinaChampionsResult {
  const apFinal = fixtures?.find((f) => f.id === 'arg_ap_final');
  const clFinal = fixtures?.find((f) => f.id === 'arg_cl_final');
  const regular = fixtures?.filter((f) => isArgentinaRegularFixture(f)) || [];
  const ligaDone = regular.length > 0 && regular.every((f) => f.played);

  return {
    aperturaChampId: getSingleMatchWinnerId(apFinal),
    aperturaRunnerUpId: getSingleMatchLoserId(apFinal),
    clausuraChampId: getSingleMatchWinnerId(clFinal),
    clausuraRunnerUpId: getSingleMatchLoserId(clFinal),
    ligaChampId: ligaDone ? standings?.[0]?.teamId : undefined,
    ligaRunnerUpId: ligaDone ? standings?.[1]?.teamId : undefined,
  };
}

/**
 * Calcula a tabela oficial de Promedios (média de pontos das últimas 3 temporadas)
 * e determina exatamente os 2 rebaixados da temporada:
 * 1) Último colocado da tabela geral (30º).
 * 2) Pior clube na média de pontos (promedios) das últimas 3 temporadas (distinto do último da geral).
 */
export function computeArgentinaPromedios(
  currentStandings: Standing[],
  history?: ArgentinaPromediosHistory
): ArgentinaPromedioRow[] {
  if (!currentStandings || currentStandings.length === 0) return [];

  const lastGeneralTeamId = currentStandings[currentStandings.length - 1]?.teamId;
  const rows: ArgentinaPromedioRow[] = currentStandings.map((st) => {
    const hist = (history?.[st.teamId] || []).slice(-2); // últimas 2 temporadas + temporada atual = 3 temporadas
    const histPts = hist.reduce((s, r) => s + r.points, 0);
    const histPlayed = hist.reduce((s, r) => s + r.played, 0);
    const totalPoints = histPts + st.points;
    const totalPlayed = histPlayed + st.played;
    const average = totalPlayed > 0 ? totalPoints / totalPlayed : 0;

    return {
      teamId: st.teamId,
      totalPoints,
      totalPlayed,
      average,
      seasonsCount: hist.length + (st.played > 0 ? 1 : 0),
      currentSeasonPoints: st.points,
      currentSeasonPlayed: st.played,
      historicalSeasons: hist,
      isLastInGeneralTable: st.teamId === lastGeneralTeamId,
      isRelegatedByGeneral: st.teamId === lastGeneralTeamId,
      isRelegatedByPromedio: false,
      isRelegated: st.teamId === lastGeneralTeamId,
    };
  });

  const sortedByPromedioAsc = [...rows].sort((a, b) => {
    if (Math.abs(a.average - b.average) > 0.0001) return a.average - b.average;
    if (a.totalPoints !== b.totalPoints) return a.totalPoints - b.totalPoints;
    return a.currentSeasonPoints - b.currentSeasonPoints;
  });

  // Se o pior nos promedios não for o último da geral, ele cai pelos promedios.
  // Se coincidir com o último da geral, o segundo pior nos promedios cai (totalizando sempre 2 rebaixados).
  const worstPromRow = sortedByPromedioAsc.find((r) => !r.isLastInGeneralTable);
  const relegatedByPromId = worstPromRow?.teamId;

  return rows
    .map((r) => ({
      ...r,
      isRelegatedByPromedio: r.teamId === relegatedByPromId,
      isRelegated: r.isRelegatedByGeneral || r.teamId === relegatedByPromId,
    }))
    .sort((a, b) => {
      if (Math.abs(b.average - a.average) > 0.0001) return b.average - a.average;
      return b.totalPoints - a.totalPoints;
    });
}

/**
 * Retorna os IDs dos 2 clubes rebaixados da temporada argentina (último da geral + pior nos promedios).
 * Só considera rebaixamento efetivo quando há partidas disputadas.
 */
export function computeArgentinaRelegatedIds(
  currentStandings: Standing[],
  history?: ArgentinaPromediosHistory
): string[] {
  if (!currentStandings || currentStandings.length < 2) return [];
  const hasPlayed = currentStandings.some((s) => s.played > 0);
  if (!hasPlayed) return [];
  const promedios = computeArgentinaPromedios(currentStandings, history);
  return promedios.filter((r) => r.isRelegated).map((r) => r.teamId);
}

/**
 * Registra a temporada encerrada no histórico de promedios (mantendo até 3 temporadas por clube).
 */
export function recordArgentinaSeasonIntoPromediosHistory(
  prevHistory: ArgentinaPromediosHistory | undefined,
  standings: Standing[],
  seasonYear: number
): ArgentinaPromediosHistory {
  const next: ArgentinaPromediosHistory = { ...(prevHistory || {}) };
  for (const st of standings) {
    if (!st.teamId) continue;
    const prevList = (next[st.teamId] || []).filter((r) => r.seasonYear !== seasonYear);
    prevList.push({
      seasonYear,
      points: st.points,
      played: st.played,
    });
    prevList.sort((a, b) => a.seasonYear - b.seasonYear);
    next[st.teamId] = prevList.slice(-3);
  }
  return next;
}

/**
 * Migra com segurança um calendário salvo de `liga_arg` (29 rodadas) para o novo regulamento AFA (30 rodadas + Apertura/Clausura).
 * Se nenhum jogo tiver sido disputado, regenera limpo. Caso contrário, adiciona apenas a Rodada 30 e os mata-matas faltantes.
 */
export function ensureArgentinaNewFormatFixtures(
  existingFixtures: Fixture[] | undefined,
  leagueClubs: Club[],
  seasonYear: number
): Fixture[] {
  if (!existingFixtures || existingFixtures.length === 0) {
    return generateArgentina30RoundSchedule(leagueClubs, seasonYear);
  }
  const hasAnyPlayed = existingFixtures.some((f) => f.played);
  const hasR30 = existingFixtures.some((f) => isArgentinaRegularFixture(f) && f.round === 30);
  const hasPlayoffs = existingFixtures.some((f) => isArgentinaPlayoffFixture(f));

  if (!hasAnyPlayed && (!hasR30 || !hasPlayoffs)) {
    return generateArgentina30RoundSchedule(leagueClubs, seasonYear);
  }

  let next = [...existingFixtures];
  if (!hasR30 && leagueClubs.length >= 2) {
    const clubMap = new Map(leagueClubs.map((c) => [c.id, c]));
    const r30Pairs = buildRound30ClassicPairs(
      leagueClubs.map((c) => c.id),
      clubMap,
      seasonYear
    );
    const r30BaseDate = getRoundDate(36, seasonYear).date;
    const r29BaseDate = getRoundDate(34, seasonYear).date;
    r30Pairs.forEach(([homeId, awayId], match) => {
      const slotInfo = assignVariedMatchDaySlot(
        r30BaseDate,
        match,
        ARGENTINA_REGULAR_ROUNDS,
        ARGENTINA_REGULAR_ROUNDS,
        `liga_arg_${seasonYear}`,
        {
          minDate: getSeasonStartDate(seasonYear),
          maxDate: `${seasonYear}-11-22`,
          prevRoundBaseDate: r29BaseDate,
          region: 'south_america',
          fallbackTime: match % 2 === 0 ? '18:00' : '21:00',
        }
      );
      next.push({
        id: `liga_arg_${seasonYear}_r30_m${match}`,
        round: ARGENTINA_REGULAR_ROUNDS,
        competition: 'liga_arg',
        cupPhase: 'Clausura · 30ª Rodada (Clássicos)',
        homeTeamId: homeId,
        awayTeamId: awayId,
        homeScore: null,
        awayScore: null,
        played: false,
        date: slotInfo.date,
        time: slotInfo.time,
        stadiumName: clubMap.get(homeId)?.stadium.name,
      });
    });
  }

  if (!hasPlayoffs) {
    next.push(...generateArgentinaPlayoffTemplate(seasonYear));
  }

  return next.sort((a, b) => a.round - b.round);
}
