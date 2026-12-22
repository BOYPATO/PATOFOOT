import { Club, Fixture, SouthAmericanCupId, SouthAmericanLeagueId } from '../types/game';
import { getClubsForSouthAmericanLeague } from './southAmericaLeaguesEngine';
import { assignSingleLegSlots, assignTwoLeggedSlots, resolveTieWinner } from './multiLeagueEngine';
import { getClubStadiumName } from './englishCupsEngine';
import { structureSouthAmericanCupCalendar } from './competitionsEngine';

export const SOUTH_AMERICAN_CUP_IDS: SouthAmericanCupId[] = [
  'sa_copa_argentina',
  'sa_supercopa_argentina',
  'sa_copa_colombia',
  'sa_superliga_colombia',
  'sa_copa_uruguay',
  'sa_supercopa_uruguay',
  'sa_copa_ecuador',
  'sa_supercopa_ecuador',
  'sa_copa_chile',
  'sa_supercopa_chile',
  'sa_copa_paraguay',
  'sa_supercopa_paraguay',
  'sa_copa_peru',
  'sa_supercopa_peru',
  'sa_copa_bolivia',
  'sa_supercopa_bolivia',
  'sa_copa_venezuela',
  'sa_supercopa_venezuela',
];

export function isSouthAmericanCup(comp: string): comp is SouthAmericanCupId {
  return (SOUTH_AMERICAN_CUP_IDS as string[]).includes(comp);
}

export function flattenSouthAmericanCupsFixtures(
  fixturesMap?: Partial<Record<SouthAmericanCupId, Fixture[]>>
): Fixture[] {
  if (!fixturesMap) return [];
  return Object.values(fixturesMap).flat().filter(Boolean);
}

// Pseudo-shuffle determinístico por ano/seed
function pseudoShuffle<T>(arr: T[], seedSalt: number = 42): T[] {
  const result = [...arr];
  let seed = Math.abs(seedSalt) + 1;
  for (let i = result.length - 1; i > 0; i--) {
    seed = (seed * 9301 + 49297) % 233280;
    const rnd = seed / 233280;
    const j = Math.floor(rnd * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}

// ==========================================
// 1. ARGENTINA: Copa Argentina (64 clubes — 30 Primera División + 34 Primera Nacional) & Supercopa Argentina
// Mata-mata completo em jogos de Ida e Volta em todas as 6 fases (1ª Fase, 2ª Fase, Oitavas, Quartas, Semifinal e Final).
// Regra: clubes da 1ª Divisão não podem se enfrentar na 1ª Fase.
// ==========================================
export function generateCopaArgentinaFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  leagueFixtures: Fixture[] = []
): Fixture[] {
  const argTop = pseudoShuffle(
    getClubsForSouthAmericanLeague(clubs, 'liga_arg'),
    seasonYear * 67 + 1
  );
  const argLower = pseudoShuffle(
    clubs.filter((c) => c.id.startsWith('sa_arg2_')),
    seasonYear * 67 + 2
  );

  const cal = structureSouthAmericanCupCalendar('sa_copa_argentina', seasonYear, leagueFixtures);
  const dR64Ida = cal.datesByPhase.r64_ida?.[0] || `${seasonYear}-02-11`;
  const dR64Volta = cal.datesByPhase.r64_volta?.[0] || `${seasonYear}-03-04`;
  const dR32Ida = cal.datesByPhase.r32_ida?.[0] || `${seasonYear}-03-25`;
  const dR32Volta = cal.datesByPhase.r32_volta?.[0] || `${seasonYear}-04-15`;
  const dR16Ida = cal.datesByPhase.r16_ida?.[0] || `${seasonYear}-05-06`;
  const dR16Volta = cal.datesByPhase.r16_volta?.[0] || `${seasonYear}-05-27`;
  const dQfIda = cal.datesByPhase.qf_ida?.[0] || `${seasonYear}-07-22`;
  const dQfVolta = cal.datesByPhase.qf_volta?.[0] || `${seasonYear}-08-12`;
  const dSfIda = cal.datesByPhase.sf_ida?.[0] || `${seasonYear}-09-09`;
  const dSfVolta = cal.datesByPhase.sf_volta?.[0] || `${seasonYear}-09-30`;
  const dFinalIda = cal.datesByPhase.final_ida?.[0] || `${seasonYear}-10-28`;
  const dFinalVolta = cal.datesByPhase.final_volta?.[0] || `${seasonYear}-11-18`;

  const fixtures: Fixture[] = [];

  // 1) 1ª Fase (32-avos de Final) — 64 clubes (32 confrontos em Ida e Volta):
  // 30 confrontos 2ª Divisão (Ida) x 1ª Divisão (Volta) + 2 confrontos entre os 4 restantes da 2ª Divisão.
  // Garante 100% que clubes da 1ª Divisão nunca se enfrentam na 1ª Fase.
  const round1Pairs: Array<[Club | undefined, Club | undefined]> = [];
  const topPairsCount = Math.min(30, argTop.length, argLower.length);
  for (let i = 0; i < topPairsCount; i++) {
    round1Pairs.push([argLower[i], argTop[i]]);
  }
  const remainingLower = argLower.slice(topPairsCount);
  for (let i = 0; i + 1 < remainingLower.length && round1Pairs.length < 32; i += 2) {
    round1Pairs.push([remainingLower[i], remainingLower[i + 1]]);
  }

  for (let i = 0; i < 32; i++) {
    const [homeIda, homeVolta] = round1Pairs[i] || [undefined, undefined];
    fixtures.push(
      {
        id: `sa_c_arg_r64_m${i}_ida`,
        round: 1,
        competition: 'sa_copa_argentina',
        cupPhase: '1ª Fase (Ida)',
        groupName: 'Copa Argentina · 1ª Fase (Ida)',
        homeTeamId: homeIda?.id || 'tbd',
        awayTeamId: homeVolta?.id || 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: dR64Ida,
        time: i % 2 === 0 ? '19:30' : '21:30',
        stadiumName: homeIda?.stadium?.name || getClubStadiumName(homeIda),
        leg: 1,
      },
      {
        id: `sa_c_arg_r64_m${i}_volta`,
        round: 2,
        competition: 'sa_copa_argentina',
        cupPhase: '1ª Fase (Volta)',
        groupName: 'Copa Argentina · 1ª Fase (Volta)',
        homeTeamId: homeVolta?.id || 'tbd',
        awayTeamId: homeIda?.id || 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: dR64Volta,
        time: i % 2 === 0 ? '19:30' : '21:30',
        stadiumName: homeVolta?.stadium?.name || getClubStadiumName(homeVolta),
        leg: 2,
      }
    );
  }

  // 2) 2ª Fase (16-avos de Final) — 32 clubes (16 confrontos em Ida e Volta)
  for (let i = 0; i < 16; i++) {
    fixtures.push(
      {
        id: `sa_c_arg_r32_m${i}_ida`,
        round: 3,
        competition: 'sa_copa_argentina',
        cupPhase: '2ª Fase (Ida)',
        groupName: 'Copa Argentina · 2ª Fase (Ida)',
        homeTeamId: 'TBD_ARG_R64',
        awayTeamId: 'TBD_ARG_R64',
        homeScore: null,
        awayScore: null,
        played: false,
        date: dR32Ida,
        time: i % 2 === 0 ? '19:30' : '21:30',
        stadiumName: 'Estádio a definir',
        leg: 1,
      },
      {
        id: `sa_c_arg_r32_m${i}_volta`,
        round: 4,
        competition: 'sa_copa_argentina',
        cupPhase: '2ª Fase (Volta)',
        groupName: 'Copa Argentina · 2ª Fase (Volta)',
        homeTeamId: 'TBD_ARG_R64',
        awayTeamId: 'TBD_ARG_R64',
        homeScore: null,
        awayScore: null,
        played: false,
        date: dR32Volta,
        time: i % 2 === 0 ? '19:30' : '21:30',
        stadiumName: 'Estádio a definir',
        leg: 2,
      }
    );
  }

  // 3) Oitavas de Final — 16 clubes (8 confrontos em Ida e Volta)
  for (let i = 0; i < 8; i++) {
    fixtures.push(
      {
        id: `sa_c_arg_r16_m${i}_ida`,
        round: 5,
        competition: 'sa_copa_argentina',
        cupPhase: 'Oitavas de Final (Ida)',
        groupName: 'Copa Argentina · Oitavas de Final (Ida)',
        homeTeamId: 'TBD_ARG_R32',
        awayTeamId: 'TBD_ARG_R32',
        homeScore: null,
        awayScore: null,
        played: false,
        date: dR16Ida,
        time: i % 2 === 0 ? '19:30' : '21:30',
        stadiumName: 'Estádio a definir',
        leg: 1,
      },
      {
        id: `sa_c_arg_r16_m${i}_volta`,
        round: 6,
        competition: 'sa_copa_argentina',
        cupPhase: 'Oitavas de Final (Volta)',
        groupName: 'Copa Argentina · Oitavas de Final (Volta)',
        homeTeamId: 'TBD_ARG_R32',
        awayTeamId: 'TBD_ARG_R32',
        homeScore: null,
        awayScore: null,
        played: false,
        date: dR16Volta,
        time: i % 2 === 0 ? '19:30' : '21:30',
        stadiumName: 'Estádio a definir',
        leg: 2,
      }
    );
  }

  // 4) Quartas de Final — 8 clubes (4 confrontos em Ida e Volta)
  for (let i = 0; i < 4; i++) {
    fixtures.push(
      {
        id: `sa_c_arg_qf_m${i}_ida`,
        round: 7,
        competition: 'sa_copa_argentina',
        cupPhase: 'Quartas de Final (Ida)',
        groupName: 'Copa Argentina · Quartas de Final (Ida)',
        homeTeamId: 'TBD_ARG_R16',
        awayTeamId: 'TBD_ARG_R16',
        homeScore: null,
        awayScore: null,
        played: false,
        date: dQfIda,
        time: i % 2 === 0 ? '19:30' : '21:30',
        stadiumName: 'Estádio a definir',
        leg: 1,
      },
      {
        id: `sa_c_arg_qf_m${i}_volta`,
        round: 8,
        competition: 'sa_copa_argentina',
        cupPhase: 'Quartas de Final (Volta)',
        groupName: 'Copa Argentina · Quartas de Final (Volta)',
        homeTeamId: 'TBD_ARG_R16',
        awayTeamId: 'TBD_ARG_R16',
        homeScore: null,
        awayScore: null,
        played: false,
        date: dQfVolta,
        time: i % 2 === 0 ? '19:30' : '21:30',
        stadiumName: 'Estádio a definir',
        leg: 2,
      }
    );
  }

  // 5) Semifinais — 4 clubes (2 confrontos em Ida e Volta)
  for (let i = 0; i < 2; i++) {
    fixtures.push(
      {
        id: `sa_c_arg_sf_m${i}_ida`,
        round: 9,
        competition: 'sa_copa_argentina',
        cupPhase: 'Semifinal (Ida)',
        groupName: 'Copa Argentina · Semifinal (Ida)',
        homeTeamId: 'TBD_ARG_QF',
        awayTeamId: 'TBD_ARG_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: dSfIda,
        time: '21:00',
        stadiumName: 'Estádio a definir',
        leg: 1,
      },
      {
        id: `sa_c_arg_sf_m${i}_volta`,
        round: 10,
        competition: 'sa_copa_argentina',
        cupPhase: 'Semifinal (Volta)',
        groupName: 'Copa Argentina · Semifinal (Volta)',
        homeTeamId: 'TBD_ARG_QF',
        awayTeamId: 'TBD_ARG_QF',
        homeScore: null,
        awayScore: null,
        played: false,
        date: dSfVolta,
        time: '21:00',
        stadiumName: 'Estádio a definir',
        leg: 2,
      }
    );
  }

  // 6) Grande Final — 2 clubes (decisão em 2 jogos: Ida e Volta)
  fixtures.push(
    {
      id: 'sa_c_arg_final_ida',
      round: 11,
      competition: 'sa_copa_argentina',
      cupPhase: 'Grande Final (Ida)',
      groupName: 'Copa Argentina · Grande Final (Ida)',
      homeTeamId: 'TBD_ARG_SF0',
      awayTeamId: 'TBD_ARG_SF1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: dFinalIda,
      time: '21:30',
      stadiumName: 'Estádio a definir',
      leg: 1,
    },
    {
      id: 'sa_c_arg_final_volta',
      round: 12,
      competition: 'sa_copa_argentina',
      cupPhase: 'Grande Final (Volta)',
      groupName: 'Copa Argentina · Grande Final (Volta)',
      homeTeamId: 'TBD_ARG_SF1',
      awayTeamId: 'TBD_ARG_SF0',
      homeScore: null,
      awayScore: null,
      played: false,
      date: dFinalVolta,
      time: '21:30',
      stadiumName: 'Estádio a definir',
      leg: 2,
    }
  );

  return fixtures;
}

export function generateSupercopaArgentinaFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  leagueFixtures: Fixture[] = []
): Fixture[] {
  const argClubs = getClubsForSouthAmericanLeague(clubs, 'liga_arg');
  const t1 = argClubs[0]?.id || 'riv';
  const t2 = argClubs[1]?.id || 'boc';
  const cal = structureSouthAmericanCupCalendar('sa_supercopa_argentina', seasonYear, leagueFixtures);
  const finalDate = cal.datesByPhase.final?.[0] || `${seasonYear}-03-04`;

  return [
    {
      id: 'sa_super_arg_final',
      round: 1,
      competition: 'sa_supercopa_argentina',
      cupPhase: 'Supercopa Argentina',
      homeTeamId: t1,
      awayTeamId: t2,
      homeScore: null,
      awayScore: null,
      played: false,
      date: finalDate,
      time: '21:15',
      stadiumName: 'Estadio Malvinas Argentinas (Mendoza)',
    },
  ];
}

// ==========================================
// 2. COLÔMBIA: Copa Colombia & Superliga Colombiana
// ==========================================
export function generateCopaColombiaFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  leagueFixtures: Fixture[] = []
): Fixture[] {
  const col1 = pseudoShuffle(getClubsForSouthAmericanLeague(clubs, 'liga_col'), seasonYear + 22).slice(0, 20);
  const col2 = pseudoShuffle(getClubsForSouthAmericanLeague(clubs, 'liga_col_2'), seasonYear + 122).slice(0, 16);
  while (col1.length < 20) {
    col1.push({ id: `col_dummy_1_${col1.length}` } as Club);
  }
  while (col2.length < 16) {
    col2.push({ id: `col_dummy_2_${col2.length}` } as Club);
  }

  const cal = structureSouthAmericanCupCalendar('sa_copa_colombia', seasonYear, leagueFixtures);
  const pre_date = cal.datesByPhase.pre?.[0] || `${seasonYear}-02-18`;
  const r32_date = cal.datesByPhase.r32?.[0] || `${seasonYear}-03-11`;
  const r16_ida = cal.datesByPhase.oitavas_ida?.[0] || `${seasonYear}-04-08`;
  const r16_volta = cal.datesByPhase.oitavas_volta?.[0] || `${seasonYear}-04-22`;
  const qf_ida = cal.datesByPhase.quartas_ida?.[0] || `${seasonYear}-05-13`;
  const qf_volta = cal.datesByPhase.quartas_volta?.[0] || `${seasonYear}-05-27`;
  const sf_ida = cal.datesByPhase.semifinal_ida?.[0] || `${seasonYear}-09-09`;
  const sf_volta = cal.datesByPhase.semifinal_volta?.[0] || `${seasonYear}-09-23`;
  const fin_volta = cal.datesByPhase.final_volta?.[0] || `${seasonYear}-11-04`;

  const fixtures: Fixture[] = [];

  // Fase Preliminar (4 jogos únicos entre 8 clubes da 2ª divisão -> 4 vagas nos 16-avos)
  const preTeams = col2.slice(8, 16);
  for (let i = 0; i < 4; i++) {
    const h = preTeams[i];
    const a = preTeams[7 - i];
    fixtures.push({
      id: `sa_c_col_pre_m${i}`,
      round: 1,
      competition: 'sa_copa_colombia',
      cupPhase: 'Fase Preliminar',
      homeTeamId: h.id,
      awayTeamId: a.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: pre_date,
      time: i % 2 === 0 ? '19:00' : '21:15',
      stadiumName: h.stadium?.name || getClubStadiumName(h),
    });
  }

  // 16-avos de Final (16 jogos únicos: 4 vencedores da Preliminar + 8 da 2ª div. recebem 12 da 1ª; + 4 duelos da 1ª)
  const r32Pairs: Array<{ h: Club | null; a: Club }> = [
    ...Array.from({ length: 4 }, (_, i) => ({ h: null, a: col1[i] })),
    ...Array.from({ length: 8 }, (_, i) => ({ h: col2[i], a: col1[4 + i] })),
    ...Array.from({ length: 4 }, (_, i) => ({ h: col1[12 + i * 2], a: col1[13 + i * 2] })),
  ];
  for (let i = 0; i < 16; i++) {
    const pair = r32Pairs[i];
    fixtures.push({
      id: `sa_c_col_r32_m${i}`,
      round: 2,
      competition: 'sa_copa_colombia',
      cupPhase: '16-avos de Final',
      homeTeamId: pair.h ? pair.h.id : 'tbd',
      awayTeamId: pair.a.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r32_date,
      time: i % 2 === 0 ? '19:00' : '21:15',
      stadiumName: pair.h ? pair.h.stadium?.name || getClubStadiumName(pair.h) : 'A definir',
    });
  }

  // Oitavas (8 confrontos em jogo único)
  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `sa_c_col_r16_m${i}`,
      round: 3,
      competition: 'sa_copa_colombia',
      cupPhase: 'Oitavas de Final',
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: i % 2 === 0 ? r16_ida : r16_volta,
      time: i % 2 === 0 ? '19:00' : '21:15',
      stadiumName: 'A definir',
    });
  }

  // Quartas (4 confrontos)
  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `sa_c_col_qf_m${i}`,
      round: 4,
      competition: 'sa_copa_colombia',
      cupPhase: 'Quartas de Final',
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: i % 2 === 0 ? qf_ida : qf_volta,
      time: '20:00',
      stadiumName: 'A definir',
    });
  }

  // Semifinais (2 confrontos de ida e volta)
  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `sa_c_col_sf_m${i}_ida`,
      round: 5,
      competition: 'sa_copa_colombia',
      cupPhase: 'Semifinal • Ida',
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: sf_ida,
      time: '20:00',
      stadiumName: 'A definir',
    });
    fixtures.push({
      id: `sa_c_col_sf_m${i}_volta`,
      round: 6,
      competition: 'sa_copa_colombia',
      cupPhase: 'Semifinal • Volta',
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: sf_volta,
      time: '20:00',
      stadiumName: 'A definir',
    });
  }

  // Grande Final (Jogo único em campo neutro)
  fixtures.push({
    id: 'sa_c_col_final',
    round: 7,
    competition: 'sa_copa_colombia',
    cupPhase: 'Grande Final',
    homeTeamId: 'tbd',
    awayTeamId: 'tbd',
    homeScore: null,
    awayScore: null,
    played: false,
    date: fin_volta,
    time: '20:30',
    stadiumName: 'Estadio Metropolitano Roberto Meléndez (Barranquilla)',
  });

  return fixtures;
}

export function generateSuperligaColombiaFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  leagueFixtures: Fixture[] = []
): Fixture[] {
  const colClubs = getClubsForSouthAmericanLeague(clubs, 'liga_col');
  const t1 = colClubs[0]?.id || 'mil';
  const t2 = colClubs[1]?.id || 'sfe';
  const cal = structureSouthAmericanCupCalendar('sa_superliga_colombia', seasonYear, leagueFixtures);
  const idaDate = cal.datesByPhase.final_ida?.[0] || `${seasonYear}-01-28`;

  return [
    {
      id: 'sa_super_col_final',
      round: 1,
      competition: 'sa_superliga_colombia',
      cupPhase: 'Superliga BetPlay Dimayor',
      homeTeamId: t1,
      awayTeamId: t2,
      homeScore: null,
      awayScore: null,
      played: false,
      date: idaDate,
      time: '20:00',
      stadiumName: 'Estadio Atanasio Girardot (Medellín)',
    },
  ];
}

// ==========================================
// 3. URUGUAI: Copa Uruguay & Supercopa Uruguaya
// ==========================================
export function generateCopaUruguayFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  leagueFixtures: Fixture[] = []
): Fixture[] {
  const uru1 = pseudoShuffle(getClubsForSouthAmericanLeague(clubs, 'liga_uru'), seasonYear + 33);
  const uru2 = pseudoShuffle(getClubsForSouthAmericanLeague(clubs, 'liga_uru_2'), seasonYear + 133);

  const cal = structureSouthAmericanCupCalendar('sa_copa_uruguay', seasonYear, leagueFixtures);
  const r32Date = cal.datesByPhase.preliminar?.[0] || `${seasonYear}-07-17`;
  const r16Date = cal.datesByPhase.oitavas?.[0] || `${seasonYear}-08-18`;
  const qfDate = cal.datesByPhase.quartas?.[0] || `${seasonYear}-09-16`;
  const sf_ida = cal.datesByPhase.semifinal_ida?.[0] || `${seasonYear}-10-14`;
  const sf_volta = cal.datesByPhase.semifinal_volta?.[0] || `${seasonYear}-10-28`;
  const finDate = cal.datesByPhase.final?.[0] || `${seasonYear}-11-24`;

  const fixtures: Fixture[] = [];

  // Formato oficial 30 clubes (16 da 1ª divisão + 14 da 2ª divisão):
  // - 2 cabeças de chave da 1ª divisão entram direto nas Oitavas (byes).
  // - Demais 14 da 1ª enfrentam os 14 da 2ª em 14 jogos únicos na Fase Preliminar (16-avos).
  if (uru1.length >= 16 && uru2.length >= 14) {
    const seededByes = uru1.slice(0, 2);
    const uru1Prelim = uru1.slice(2, 16); // 14 clubes
    const uru2Prelim = uru2.slice(0, 14); // 14 clubes

    // Fase Preliminar (14 jogos únicos, mandos alternados favorecendo a 2ª divisão)
    for (let i = 0; i < 14; i++) {
      const a = uru1Prelim[i];
      const b = uru2Prelim[i];
      const home = i % 2 === 0 ? b : a;
      const away = i % 2 === 0 ? a : b;
      fixtures.push({
        id: `sa_c_uru_r32_m${i}`,
        round: 1,
        competition: 'sa_copa_uruguay',
        cupPhase: '16-avos de Final',
        homeTeamId: home.id,
        awayTeamId: away.id,
        homeScore: null,
        awayScore: null,
        played: false,
        date: r32Date,
        time: i % 2 === 0 ? '19:00' : '21:15',
        stadiumName: home.stadium?.name || getClubStadiumName(home),
      });
    }

    // Oitavas de Final (8 jogos: 2 cabeças de chave + 6 cruzamentos da preliminar)
    for (let i = 0; i < 8; i++) {
      const homeSeed = i < 2 ? seededByes[i] : undefined;
      fixtures.push({
        id: `sa_c_uru_r16_m${i}`,
        round: 2,
        competition: 'sa_copa_uruguay',
        cupPhase: 'Oitavas de Final',
        homeTeamId: homeSeed ? homeSeed.id : 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: r16Date,
        time: i % 2 === 0 ? '19:30' : '21:30',
        stadiumName: homeSeed
          ? homeSeed.stadium?.name || getClubStadiumName(homeSeed)
          : 'A definir',
      });
    }

    // Quartas (4 jogos)
    for (let i = 0; i < 4; i++) {
      fixtures.push({
        id: `sa_c_uru_qf_m${i}`,
        round: 3,
        competition: 'sa_copa_uruguay',
        cupPhase: 'Quartas de Final',
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: qfDate,
        time: '20:00',
        stadiumName: 'A definir',
      });
    }

    // Semifinais (2 confrontos ida e volta)
    for (let i = 0; i < 2; i++) {
      fixtures.push({
        id: `sa_c_uru_sf_m${i}_ida`,
        round: 4,
        competition: 'sa_copa_uruguay',
        cupPhase: 'Semifinal • Ida',
        leg: 1,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: sf_ida,
        time: '20:00',
        stadiumName: 'A definir',
      });
      fixtures.push({
        id: `sa_c_uru_sf_m${i}_volta`,
        round: 5,
        competition: 'sa_copa_uruguay',
        cupPhase: 'Semifinal • Volta',
        leg: 2,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: sf_volta,
        time: '20:00',
        stadiumName: 'A definir',
      });
    }

    // Grande Final (Estadio Centenario)
    fixtures.push({
      id: 'sa_c_uru_final',
      round: 6,
      competition: 'sa_copa_uruguay',
      cupPhase: 'Grande Final',
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: finDate,
      time: '20:30',
      stadiumName: 'Estadio Centenario (Montevidéu)',
    });

    return fixtures;
  }

  // Fallback 16 clubes
  const pool = [...uru1].slice(0, 16);
  while (pool.length < 16) {
    pool.push({ id: `uru_dummy_${pool.length}` } as Club);
  }

  for (let i = 0; i < 8; i++) {
    const h = pool[i];
    const a = pool[15 - i];
    fixtures.push({
      id: `sa_c_uru_r16_m${i}`,
      round: 1,
      competition: 'sa_copa_uruguay',
      cupPhase: 'Oitavas de Final',
      homeTeamId: h.id,
      awayTeamId: a.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16Date,
      time: i % 2 === 0 ? '19:30' : '21:30',
      stadiumName: h.stadium?.name || getClubStadiumName(h),
    });
  }

  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `sa_c_uru_qf_m${i}`,
      round: 2,
      competition: 'sa_copa_uruguay',
      cupPhase: 'Quartas de Final',
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfDate,
      time: '20:00',
      stadiumName: 'A definir',
    });
  }

  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `sa_c_uru_sf_m${i}_ida`,
      round: 3,
      competition: 'sa_copa_uruguay',
      cupPhase: 'Semifinal • Ida',
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: sf_ida,
      time: '20:00',
      stadiumName: 'A definir',
    });
    fixtures.push({
      id: `sa_c_uru_sf_m${i}_volta`,
      round: 4,
      competition: 'sa_copa_uruguay',
      cupPhase: 'Semifinal • Volta',
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: sf_volta,
      time: '20:00',
      stadiumName: 'A definir',
    });
  }

  fixtures.push({
    id: 'sa_c_uru_final',
    round: 5,
    competition: 'sa_copa_uruguay',
    cupPhase: 'Grande Final',
    homeTeamId: 'tbd',
    awayTeamId: 'tbd',
    homeScore: null,
    awayScore: null,
    played: false,
    date: finDate,
    time: '20:30',
    stadiumName: 'Estadio Centenario (Montevidéu)',
  });

  return fixtures;
}

export function generateSupercopaUruguayFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  leagueFixtures: Fixture[] = []
): Fixture[] {
  const uruClubs = getClubsForSouthAmericanLeague(clubs, 'liga_uru');
  const t1 = uruClubs[0]?.id || 'pen';
  const t2 = uruClubs[1]?.id || 'nac';
  const cal = structureSouthAmericanCupCalendar('sa_supercopa_uruguay', seasonYear, leagueFixtures);
  const finalDate = cal.datesByPhase.final?.[0] || `${seasonYear}-02-01`;

  return [
    {
      id: 'sa_super_uru_final',
      round: 1,
      competition: 'sa_supercopa_uruguay',
      cupPhase: 'Supercopa Uruguaya',
      homeTeamId: t1,
      awayTeamId: t2,
      homeScore: null,
      awayScore: null,
      played: false,
      date: finalDate,
      time: '20:30',
      stadiumName: 'Estadio Centenario (Montevidéu)',
    },
  ];
}

// ==========================================
// 4. EQUADOR: Copa Ecuador & Supercopa de Ecuador
// ==========================================
export function generateCopaEcuadorFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  leagueFixtures: Fixture[] = []
): Fixture[] {
  const equA = [...getClubsForSouthAmericanLeague(clubs, 'liga_equ')].sort(
    (a, b) => (b.reputation ?? 60) - (a.reputation ?? 60)
  );
  const equB = getClubsForSouthAmericanLeague(clubs, 'liga_equ_2');

  // Se houver menos de 28 clubes (saves legados sem Serie B), mantém o formato de 16 clubes
  const combinedCount = equA.length + equB.length;
  const cal = structureSouthAmericanCupCalendar('sa_copa_ecuador', seasonYear, leagueFixtures);
  const r24Date = `${seasonYear}-03-11`;
  const r16Date = cal.datesByPhase.oitavas?.[0] || `${seasonYear}-05-06`;
  const qfDate = cal.datesByPhase.quartas?.[0] || `${seasonYear}-07-08`;
  const sf_ida = cal.datesByPhase.semifinal_ida?.[0] || `${seasonYear}-09-02`;
  const sf_volta = cal.datesByPhase.semifinal_volta?.[0] || `${seasonYear}-09-16`;
  const finDate = cal.datesByPhase.final?.[0] || `${seasonYear}-11-11`;

  const fixtures: Fixture[] = [];

  if (combinedCount >= 28 && equB.length >= 12) {
    // 4 cabeças-de-chave da Serie A (top 4 por reputação) entram direto nas Oitavas
    const top4Bye = equA.slice(0, 4);
    const other12A = pseudoShuffle(equA.slice(4, 16), seasonYear + 44);
    const all12B = pseudoShuffle(equB.slice(0, 12), seasonYear + 45);

    // 1ª Fase (12 jogos únicos — clubes da Serie B mandam o jogo em casa)
    for (let i = 0; i < 12; i++) {
      const home = all12B[i];
      const away = other12A[i];
      fixtures.push({
        id: `sa_c_equ_r24_m${i}`,
        round: 1,
        competition: 'sa_copa_ecuador',
        cupPhase: '1ª Fase (Serie A × Serie B)',
        homeTeamId: home.id,
        awayTeamId: away.id,
        homeScore: null,
        awayScore: null,
        played: false,
        date: r24Date,
        time: i % 2 === 0 ? '17:00' : '19:30',
        stadiumName: home.stadium?.name || getClubStadiumName(home),
      });
    }

    // Oitavas (8 jogos únicos: 4 jogos com os 4 cabeças-de-chave + 4 duelos entre vencedores da 1ª fase)
    for (let i = 0; i < 8; i++) {
      const byeClub = i < 4 ? top4Bye[i] : undefined;
      fixtures.push({
        id: `sa_c_equ_r16_m${i}`,
        round: 2,
        competition: 'sa_copa_ecuador',
        cupPhase: 'Oitavas de Final',
        homeTeamId: byeClub ? byeClub.id : 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: r16Date,
        time: '19:30',
        stadiumName: byeClub ? byeClub.stadium?.name || getClubStadiumName(byeClub) : 'A definir',
      });
    }
  } else {
    const pool = pseudoShuffle(equA, seasonYear + 44).slice(0, 16);
    while (pool.length < 16) {
      pool.push({ id: `equ_dummy_${pool.length}` } as Club);
    }
    for (let i = 0; i < 8; i++) {
      const h = pool[i];
      const a = pool[15 - i];
      fixtures.push({
        id: `sa_c_equ_r16_m${i}`,
        round: 2,
        competition: 'sa_copa_ecuador',
        cupPhase: 'Oitavas de Final',
        homeTeamId: h.id,
        awayTeamId: a.id,
        homeScore: null,
        awayScore: null,
        played: false,
        date: r16Date,
        time: '19:30',
        stadiumName: h.stadium?.name || getClubStadiumName(h),
      });
    }
  }

  // Quartas (4 jogos)
  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `sa_c_equ_qf_m${i}`,
      round: 3,
      competition: 'sa_copa_ecuador',
      cupPhase: 'Quartas de Final',
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfDate,
      time: '19:30',
      stadiumName: 'A definir',
    });
  }

  // Semifinais (Ida e Volta)
  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `sa_c_equ_sf_m${i}_ida`,
      round: 4,
      competition: 'sa_copa_ecuador',
      cupPhase: 'Semifinal • Ida',
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: sf_ida,
      time: '19:30',
      stadiumName: 'A definir',
    });
    fixtures.push({
      id: `sa_c_equ_sf_m${i}_volta`,
      round: 5,
      competition: 'sa_copa_ecuador',
      cupPhase: 'Semifinal • Volta',
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: sf_volta,
      time: '19:30',
      stadiumName: 'A definir',
    });
  }

  // Grande Final
  fixtures.push({
    id: 'sa_c_equ_final',
    round: 6,
    competition: 'sa_copa_ecuador',
    cupPhase: 'Grande Final',
    homeTeamId: 'tbd',
    awayTeamId: 'tbd',
    homeScore: null,
    awayScore: null,
    played: false,
    date: finDate,
    time: '20:00',
    stadiumName: 'Estadio Rodrigo Paz Delgado (Quito)',
  });

  return fixtures;
}

export function generateSupercopaEcuadorFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  leagueFixtures: Fixture[] = []
): Fixture[] {
  const equClubs = getClubsForSouthAmericanLeague(clubs, 'liga_equ');
  const t1 = equClubs[0]?.id || 'ldu';
  const t2 = equClubs[1]?.id || 'bar_sc';
  const cal = structureSouthAmericanCupCalendar('sa_supercopa_ecuador', seasonYear, leagueFixtures);
  const finalDate = cal.datesByPhase.final?.[0] || `${seasonYear}-02-08`;

  return [
    {
      id: 'sa_super_equ_final',
      round: 1,
      competition: 'sa_supercopa_ecuador',
      cupPhase: 'Supercopa de Ecuador',
      homeTeamId: t1,
      awayTeamId: t2,
      homeScore: null,
      awayScore: null,
      played: false,
      date: finalDate,
      time: '19:30',
      stadiumName: 'Estadio Monumental Banco Pichincha (Guayaquil)',
    },
  ];
}

// ==========================================
// 5. CHILE: Copa Chile & Supercopa de Chile
// ==========================================
export function generateCopaChileFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  leagueFixtures: Fixture[] = []
): Fixture[] {
  const chi1Clubs = pseudoShuffle(getClubsForSouthAmericanLeague(clubs, 'liga_chi'), seasonYear + 55).slice(0, 16);
  const chi2Clubs = pseudoShuffle(getClubsForSouthAmericanLeague(clubs, 'liga_chi_2'), seasonYear + 155).slice(0, 16);

  const combinedFallback = pseudoShuffle([...chi1Clubs, ...chi2Clubs], seasonYear + 55);
  while (chi1Clubs.length < 16) {
    chi1Clubs.push({ id: `chi_dummy_1_${chi1Clubs.length}` } as Club);
  }
  while (chi2Clubs.length < 16) {
    chi2Clubs.push({ id: `chi_dummy_2_${chi2Clubs.length}` } as Club);
  }

  const cal = structureSouthAmericanCupCalendar('sa_copa_chile', seasonYear, leagueFixtures);
  const r32Date = cal.datesByPhase.r32?.[0] || `${seasonYear}-03-18`;
  const r16Date = cal.datesByPhase.oitavas?.[0] || `${seasonYear}-04-15`;
  const qfDate = cal.datesByPhase.quartas?.[0] || `${seasonYear}-06-17`;
  const sf_ida = cal.datesByPhase.semifinal_ida?.[0] || `${seasonYear}-08-19`;
  const sf_volta = cal.datesByPhase.semifinal_volta?.[0] || `${seasonYear}-09-02`;
  const finDate = cal.datesByPhase.final?.[0] || `${seasonYear}-11-04`;

  const fixtures: Fixture[] = [];

  // 16-avos de Final (16 jogos — 16 clubes da 2ª Divisão recebendo os 16 da 1ª Divisão)
  for (let i = 0; i < 16; i++) {
    const usePaired = combinedFallback.length >= 32;
    const h = usePaired ? chi2Clubs[i] : combinedFallback[i] || chi2Clubs[i];
    const a = usePaired ? chi1Clubs[i] : combinedFallback[31 - i] || chi1Clubs[i];
    fixtures.push({
      id: `sa_c_chi_r32_m${i}`,
      round: 1,
      competition: 'sa_copa_chile',
      cupPhase: '16-avos de Final',
      homeTeamId: h.id,
      awayTeamId: a.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r32Date,
      time: i % 2 === 0 ? '19:30' : '21:15',
      stadiumName: h.stadium?.name || getClubStadiumName(h),
    });
  }

  // Oitavas de Final (8 jogos)
  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `sa_c_chi_r16_m${i}`,
      round: 2,
      competition: 'sa_copa_chile',
      cupPhase: 'Oitavas de Final',
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16Date,
      time: '20:00',
      stadiumName: 'A definir',
    });
  }

  // Quartas de Final (4 jogos)
  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `sa_c_chi_qf_m${i}`,
      round: 3,
      competition: 'sa_copa_chile',
      cupPhase: 'Quartas de Final',
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfDate,
      time: '20:00',
      stadiumName: 'A definir',
    });
  }

  // Semifinais (Ida e Volta)
  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `sa_c_chi_sf_m${i}_ida`,
      round: 4,
      competition: 'sa_copa_chile',
      cupPhase: 'Semifinal • Ida',
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: sf_ida,
      time: '20:00',
      stadiumName: 'A definir',
    });
    fixtures.push({
      id: `sa_c_chi_sf_m${i}_volta`,
      round: 5,
      competition: 'sa_copa_chile',
      cupPhase: 'Semifinal • Volta',
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: sf_volta,
      time: '20:00',
      stadiumName: 'A definir',
    });
  }

  // Grande Final
  fixtures.push({
    id: 'sa_c_chi_final',
    round: 6,
    competition: 'sa_copa_chile',
    cupPhase: 'Grande Final',
    homeTeamId: 'tbd',
    awayTeamId: 'tbd',
    homeScore: null,
    awayScore: null,
    played: false,
    date: finDate,
    time: '20:30',
    stadiumName: 'Estadio Nacional Julio Martínez Prádanos (Santiago)',
  });

  return fixtures;
}

export function generateSupercopaChileFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  leagueFixtures: Fixture[] = []
): Fixture[] {
  const chiClubs = getClubsForSouthAmericanLeague(clubs, 'liga_chi');
  const t1 = chiClubs[0]?.id || 'col';
  const t2 = chiClubs[1]?.id || 'uca';
  const cal = structureSouthAmericanCupCalendar('sa_supercopa_chile', seasonYear, leagueFixtures);
  const finalDate = cal.datesByPhase.final?.[0] || `${seasonYear}-02-15`;

  return [
    {
      id: 'sa_super_chi_final',
      round: 1,
      competition: 'sa_supercopa_chile',
      cupPhase: 'Supercopa de Chile',
      homeTeamId: t1,
      awayTeamId: t2,
      homeScore: null,
      awayScore: null,
      played: false,
      date: finalDate,
      time: '19:00',
      stadiumName: 'Estadio Sausalito (Viña del Mar)',
    },
  ];
}

// ==========================================
// 6. PARAGUAI: Copa Paraguay & Supercopa Paraguay
// ==========================================
export function generateCopaParaguayFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  leagueFixtures: Fixture[] = []
): Fixture[] {
  const parA = [...getClubsForSouthAmericanLeague(clubs, 'liga_par')].sort(
    (a, b) => (b.reputation ?? 60) - (a.reputation ?? 60)
  );
  const parB = getClubsForSouthAmericanLeague(clubs, 'liga_par_2');
  const combinedCount = parA.length + parB.length;

  const cal = structureSouthAmericanCupCalendar('sa_copa_paraguay', seasonYear, leagueFixtures);
  const r24Date = cal.datesByPhase.r24?.[0] || `${seasonYear}-03-17`;
  const r16Date = cal.datesByPhase.oitavas?.[0] || `${seasonYear}-04-22`;
  const qfDate = cal.datesByPhase.quartas?.[0] || `${seasonYear}-06-24`;
  const sfDate = cal.datesByPhase.semifinal?.[0] || `${seasonYear}-09-23`;
  const finDate = cal.datesByPhase.final?.[0] || `${seasonYear}-11-04`;

  const fixtures: Fixture[] = [];

  if (combinedCount >= 28 && parB.length >= 16) {
    // 4 cabeças-de-chave da Copa de Primera (top 4 por reputação) entram direto nas Oitavas
    const top4Bye = parA.slice(0, 4);
    const other8A = pseudoShuffle(parA.slice(4, 12), seasonYear + 66);
    const all16B = pseudoShuffle(parB.slice(0, 16), seasonYear + 67);

    // 1ª Fase (12 jogos únicos): 8 duelos 2ª × 1ª (mando da 2ª) + 4 duelos entre clubes da 2ª divisão
    for (let i = 0; i < 8; i++) {
      const home = all16B[i];
      const away = other8A[i];
      fixtures.push({
        id: `sa_c_par_r24_m${i}`,
        round: 1,
        competition: 'sa_copa_paraguay',
        cupPhase: '1ª Fase (1ª × 2ª Divisão)',
        homeTeamId: home.id,
        awayTeamId: away.id,
        homeScore: null,
        awayScore: null,
        played: false,
        date: r24Date,
        time: i % 2 === 0 ? '16:30' : '19:00',
        stadiumName: home.stadium?.name || getClubStadiumName(home),
      });
    }
    for (let i = 0; i < 4; i++) {
      const home = all16B[8 + i * 2];
      const away = all16B[8 + i * 2 + 1];
      fixtures.push({
        id: `sa_c_par_r24_m${8 + i}`,
        round: 1,
        competition: 'sa_copa_paraguay',
        cupPhase: '1ª Fase (Intermedia)',
        homeTeamId: home.id,
        awayTeamId: away.id,
        homeScore: null,
        awayScore: null,
        played: false,
        date: r24Date,
        time: i % 2 === 0 ? '15:30' : '18:00',
        stadiumName: home.stadium?.name || getClubStadiumName(home),
      });
    }

    // Oitavas de Final (8 jogos: 4 cabeças-de-chave + 4 confrontos entre vencedores da 1ª Fase)
    for (let i = 0; i < 8; i++) {
      const byeClub = i < 4 ? top4Bye[i] : undefined;
      fixtures.push({
        id: `sa_c_par_r16_m${i}`,
        round: 2,
        competition: 'sa_copa_paraguay',
        cupPhase: 'Oitavas de Final',
        homeTeamId: byeClub ? byeClub.id : 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: r16Date,
        time: '19:30',
        stadiumName: byeClub ? byeClub.stadium?.name || getClubStadiumName(byeClub) : 'A definir',
      });
    }

    // Quartas de Final (4 jogos)
    for (let i = 0; i < 4; i++) {
      fixtures.push({
        id: `sa_c_par_qf_m${i}`,
        round: 3,
        competition: 'sa_copa_paraguay',
        cupPhase: 'Quartas de Final',
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: qfDate,
        time: '19:30',
        stadiumName: 'A definir',
      });
    }

    // Semifinais (2 jogos únicos)
    for (let i = 0; i < 2; i++) {
      fixtures.push({
        id: `sa_c_par_sf_m${i}`,
        round: 4,
        competition: 'sa_copa_paraguay',
        cupPhase: 'Semifinal',
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: sfDate,
        time: '20:00',
        stadiumName: 'A definir',
      });
    }

    // Grande Final
    fixtures.push({
      id: 'sa_c_par_final',
      round: 5,
      competition: 'sa_copa_paraguay',
      cupPhase: 'Grande Final',
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: finDate,
      time: '20:30',
      stadiumName: 'Estadio Defensores del Chaco (Assunção)',
    });

    return fixtures;
  }

  // Fallback legado (12 clubes caso a División Intermedia não esteja presente)
  const pool = pseudoShuffle(parA, seasonYear + 66).slice(0, 12);
  while (pool.length < 12) {
    pool.push({ id: `par_dummy_${pool.length}` } as Club);
  }
  for (let i = 0; i < 4; i++) {
    const h = pool[4 + i];
    const a = pool[11 - i];
    fixtures.push({
      id: `sa_c_par_f1_m${i}`,
      round: 1,
      competition: 'sa_copa_paraguay',
      cupPhase: 'Fase Preliminar',
      homeTeamId: h.id,
      awayTeamId: a.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16Date,
      time: '19:00',
      stadiumName: h.stadium?.name || getClubStadiumName(h),
    });
  }
  for (let i = 0; i < 4; i++) {
    const h = pool[i];
    fixtures.push({
      id: `sa_c_par_qf_m${i}`,
      round: 2,
      competition: 'sa_copa_paraguay',
      cupPhase: 'Quartas de Final',
      homeTeamId: h.id,
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfDate,
      time: '19:30',
      stadiumName: h.stadium?.name || getClubStadiumName(h),
    });
  }
  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `sa_c_par_sf_m${i}`,
      round: 3,
      competition: 'sa_copa_paraguay',
      cupPhase: 'Semifinal',
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: sfDate,
      time: '20:00',
      stadiumName: 'A definir',
    });
  }
  fixtures.push({
    id: 'sa_c_par_final',
    round: 4,
    competition: 'sa_copa_paraguay',
    cupPhase: 'Grande Final',
    homeTeamId: 'tbd',
    awayTeamId: 'tbd',
    homeScore: null,
    awayScore: null,
    played: false,
    date: finDate,
    time: '20:30',
    stadiumName: 'Estadio Defensores del Chaco (Assunção)',
  });

  return fixtures;
}

export function generateSupercopaParaguayFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  leagueFixtures: Fixture[] = []
): Fixture[] {
  const parClubs = getClubsForSouthAmericanLeague(clubs, 'liga_par');
  const t1 = parClubs[0]?.id || 'oli';
  const t2 = parClubs[1]?.id || 'cer';
  const cal = structureSouthAmericanCupCalendar('sa_supercopa_paraguay', seasonYear, leagueFixtures);
  const finalDate = cal.datesByPhase.final?.[0] || `${seasonYear}-02-22`;

  return [
    {
      id: 'sa_super_par_final',
      round: 1,
      competition: 'sa_supercopa_paraguay',
      cupPhase: 'Supercopa Paraguay',
      homeTeamId: t1,
      awayTeamId: t2,
      homeScore: null,
      awayScore: null,
      played: false,
      date: finalDate,
      time: '19:30',
      stadiumName: 'Estadio Defensores del Chaco (Assunção)',
    },
  ];
}

// ==========================================
// 7. PERU: Copa Peru (36 clubes: 18 Liga 1 + 18 Liga 2) & Supercopa Peruana
// ==========================================
export function generateCopaPeruFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  leagueFixtures: Fixture[] = []
): Fixture[] {
  const per1 = pseudoShuffle(getClubsForSouthAmericanLeague(clubs, 'liga_per'), seasonYear + 77);
  const per2 = pseudoShuffle(getClubsForSouthAmericanLeague(clubs, 'liga_per_2'), seasonYear + 177);

  const cal = structureSouthAmericanCupCalendar('sa_copa_peru', seasonYear, leagueFixtures);
  const preDate = cal.datesByPhase.pre?.[0] || `${seasonYear}-02-25`;
  const r32Date = cal.datesByPhase.r32?.[0] || `${seasonYear}-03-18`;
  const r16Date = cal.datesByPhase.oitavas?.[0] || `${seasonYear}-04-29`;
  const qfDate = cal.datesByPhase.quartas?.[0] || `${seasonYear}-07-01`;
  const sf_ida = cal.datesByPhase.semifinal_ida?.[0] || `${seasonYear}-09-09`;
  const sf_volta = cal.datesByPhase.semifinal_volta?.[0] || `${seasonYear}-09-23`;
  const finDate = cal.datesByPhase.final?.[0] || `${seasonYear}-11-04`;

  // Novo formato oficial (36 clubes: 18 Liga 1 + 18 Liga 2)
  if (per1.length >= 18 && per2.length >= 18) {
    const p1 = [...per1].slice(0, 18);
    const p2 = [...per2].slice(0, 18);
    const fixtures: Fixture[] = [];

    // Fase Preliminar (4 jogos únicos entre 8 clubes da Liga 2 -> 4 vagas nos 16-avos)
    const preTeams = p2.slice(10, 18);
    for (let i = 0; i < 4; i++) {
      const h = preTeams[i];
      const a = preTeams[7 - i];
      fixtures.push({
        id: `sa_c_per_pre_m${i}`,
        round: 1,
        competition: 'sa_copa_peru',
        cupPhase: 'Fase Preliminar',
        homeTeamId: h.id,
        awayTeamId: a.id,
        homeScore: null,
        awayScore: null,
        played: false,
        date: preDate,
        time: i % 2 === 0 ? '15:30' : '19:30',
        stadiumName: h.stadium?.name || getClubStadiumName(h),
      });
    }

    // 16-avos de Final (16 jogos únicos: 4 vencedores da Preliminar + 10 da Liga 2 + 2 duelos da Liga 1)
    const r32Pairs: Array<{ h: Club | null; a: Club }> = [
      ...Array.from({ length: 4 }, (_, i) => ({ h: null, a: p1[i] })),
      ...Array.from({ length: 10 }, (_, i) => ({ h: p2[i], a: p1[4 + i] })),
      { h: p1[14], a: p1[15] },
      { h: p1[16], a: p1[17] },
    ];
    for (let i = 0; i < 16; i++) {
      const pair = r32Pairs[i];
      fixtures.push({
        id: `sa_c_per_r32_m${i}`,
        round: 2,
        competition: 'sa_copa_peru',
        cupPhase: '16-avos de Final',
        homeTeamId: pair.h ? pair.h.id : 'tbd',
        awayTeamId: pair.a.id,
        homeScore: null,
        awayScore: null,
        played: false,
        date: r32Date,
        time: i % 2 === 0 ? '15:30' : '20:00',
        stadiumName: pair.h ? pair.h.stadium?.name || getClubStadiumName(pair.h) : 'A definir',
      });
    }

    // Oitavas (8 jogos únicos)
    for (let i = 0; i < 8; i++) {
      fixtures.push({
        id: `sa_c_per_r16_m${i}`,
        round: 3,
        competition: 'sa_copa_peru',
        cupPhase: 'Oitavas de Final',
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: r16Date,
        time: '20:00',
        stadiumName: 'A definir',
      });
    }

    // Quartas (4 jogos únicos)
    for (let i = 0; i < 4; i++) {
      fixtures.push({
        id: `sa_c_per_qf_m${i}`,
        round: 4,
        competition: 'sa_copa_peru',
        cupPhase: 'Quartas de Final',
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: qfDate,
        time: '20:00',
        stadiumName: 'A definir',
      });
    }

    // Semifinais (Ida e Volta)
    for (let i = 0; i < 2; i++) {
      fixtures.push({
        id: `sa_c_per_sf_m${i}_ida`,
        round: 5,
        competition: 'sa_copa_peru',
        cupPhase: 'Semifinal • Ida',
        leg: 1,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: sf_ida,
        time: '20:00',
        stadiumName: 'A definir',
      });
      fixtures.push({
        id: `sa_c_per_sf_m${i}_volta`,
        round: 6,
        competition: 'sa_copa_peru',
        cupPhase: 'Semifinal • Volta',
        leg: 2,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: sf_volta,
        time: '20:00',
        stadiumName: 'A definir',
      });
    }

    // Grande Final
    fixtures.push({
      id: 'sa_c_per_final',
      round: 7,
      competition: 'sa_copa_peru',
      cupPhase: 'Grande Final',
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: finDate,
      time: '20:30',
      stadiumName: 'Estadio Nacional de Lima (Lima)',
    });

    return fixtures;
  }

  // Fallback legado (16 clubes da Liga 1)
  const pool = per1.slice(0, 16);
  while (pool.length < 16) {
    pool.push({ id: `per_dummy_${pool.length}` } as Club);
  }

  const fixtures: Fixture[] = [];

  // Oitavas (8 jogos)
  for (let i = 0; i < 8; i++) {
    const h = pool[i];
    const a = pool[15 - i];
    fixtures.push({
      id: `sa_c_per_r16_m${i}`,
      round: 1,
      competition: 'sa_copa_peru',
      cupPhase: 'Oitavas de Final',
      homeTeamId: h.id,
      awayTeamId: a.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16Date,
      time: '20:00',
      stadiumName: h.stadium?.name || getClubStadiumName(h),
    });
  }

  // Quartas (4 jogos)
  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `sa_c_per_qf_m${i}`,
      round: 2,
      competition: 'sa_copa_peru',
      cupPhase: 'Quartas de Final',
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfDate,
      time: '20:00',
      stadiumName: 'A definir',
    });
  }

  // Semifinais (Ida e Volta)
  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `sa_c_per_sf_m${i}_ida`,
      round: 3,
      competition: 'sa_copa_peru',
      cupPhase: 'Semifinal • Ida',
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: sf_ida,
      time: '20:00',
      stadiumName: 'A definir',
    });
    fixtures.push({
      id: `sa_c_per_sf_m${i}_volta`,
      round: 4,
      competition: 'sa_copa_peru',
      cupPhase: 'Semifinal • Volta',
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: sf_volta,
      time: '20:00',
      stadiumName: 'A definir',
    });
  }

  // Grande Final
  fixtures.push({
    id: 'sa_c_per_final',
    round: 5,
    competition: 'sa_copa_peru',
    cupPhase: 'Grande Final',
    homeTeamId: 'tbd',
    awayTeamId: 'tbd',
    homeScore: null,
    awayScore: null,
    played: false,
    date: finDate,
    time: '20:30',
    stadiumName: 'Estadio Nacional de Lima (Lima)',
  });

  return fixtures;
}

export function generateSupercopaPeruFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  leagueFixtures: Fixture[] = []
): Fixture[] {
  const perClubs = getClubsForSouthAmericanLeague(clubs, 'liga_per');
  const t1 = perClubs[0]?.id || 'uni';
  const t2 = perClubs[1]?.id || 'scr';
  const cal = structureSouthAmericanCupCalendar('sa_supercopa_peru', seasonYear, leagueFixtures);
  const finalDate = cal.datesByPhase.final?.[0] || `${seasonYear}-03-01`;

  return [
    {
      id: 'sa_super_per_final',
      round: 1,
      competition: 'sa_supercopa_peru',
      cupPhase: 'Supercopa Peruana',
      homeTeamId: t1,
      awayTeamId: t2,
      homeScore: null,
      awayScore: null,
      played: false,
      date: finalDate,
      time: '20:00',
      stadiumName: 'Estadio Nacional de Lima (Lima)',
    },
  ];
}

// ==========================================
// 8. BOLÍVIA: Copa Bolivia & Supercopa de Bolivia
// ==========================================
export function generateCopaBoliviaFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  leagueFixtures: Fixture[] = []
): Fixture[] {
  const bol1Clubs = pseudoShuffle(getClubsForSouthAmericanLeague(clubs, 'liga_bol'), seasonYear + 88).slice(0, 16);
  const bol2Clubs = pseudoShuffle(getClubsForSouthAmericanLeague(clubs, 'liga_bol_2'), seasonYear + 144).slice(0, 16);

  const combinedFallback = pseudoShuffle([...bol1Clubs, ...bol2Clubs], seasonYear + 88);
  while (bol1Clubs.length < 16) {
    bol1Clubs.push({ id: `bol_dummy_1_${bol1Clubs.length}` } as Club);
  }
  while (bol2Clubs.length < 16) {
    bol2Clubs.push({ id: `bol_dummy_2_${bol2Clubs.length}` } as Club);
  }

  const cal = structureSouthAmericanCupCalendar('sa_copa_bolivia', seasonYear, leagueFixtures);
  const r32Date = cal.datesByPhase.r32?.[0] || `${seasonYear}-03-18`;
  const r16Date = cal.datesByPhase.oitavas?.[0] || `${seasonYear}-04-22`;
  const qfDate = cal.datesByPhase.quartas?.[0] || `${seasonYear}-07-08`;
  const sf_ida = cal.datesByPhase.semifinal_ida?.[0] || `${seasonYear}-09-16`;
  const sf_volta = cal.datesByPhase.semifinal_volta?.[0] || `${seasonYear}-09-30`;
  const finDate = cal.datesByPhase.final?.[0] || `${seasonYear}-11-04`;

  const fixtures: Fixture[] = [];

  // 16-avos de Final (16 jogos — 16 clubes da 1ª Divisão x 16 clubes da 2ª Divisão)
  for (let i = 0; i < 16; i++) {
    const usePaired = combinedFallback.length >= 32;
    const h = usePaired ? bol2Clubs[i] : combinedFallback[i] || bol2Clubs[i];
    const a = usePaired ? bol1Clubs[i] : combinedFallback[31 - i] || bol1Clubs[i];
    fixtures.push({
      id: `sa_c_bol_r32_m${i}`,
      round: 1,
      competition: 'sa_copa_bolivia',
      cupPhase: '16-avos de Final',
      homeTeamId: h.id,
      awayTeamId: a.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: r32Date,
      time: i % 2 === 0 ? '19:00' : '21:00',
      stadiumName: h.stadium?.name || getClubStadiumName(h),
    });
  }

  // Oitavas de Final (8 jogos)
  for (let i = 0; i < 8; i++) {
    fixtures.push({
      id: `sa_c_bol_r16_m${i}`,
      round: 2,
      competition: 'sa_copa_bolivia',
      cupPhase: 'Oitavas de Final',
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: r16Date,
      time: '19:30',
      stadiumName: 'A definir',
    });
  }

  // Quartas de Final (4 jogos)
  for (let i = 0; i < 4; i++) {
    fixtures.push({
      id: `sa_c_bol_qf_m${i}`,
      round: 3,
      competition: 'sa_copa_bolivia',
      cupPhase: 'Quartas de Final',
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfDate,
      time: '19:30',
      stadiumName: 'A definir',
    });
  }

  // Semifinais (Ida e Volta)
  for (let i = 0; i < 2; i++) {
    fixtures.push({
      id: `sa_c_bol_sf_m${i}_ida`,
      round: 4,
      competition: 'sa_copa_bolivia',
      cupPhase: 'Semifinal • Ida',
      leg: 1,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: sf_ida,
      time: '19:30',
      stadiumName: 'A definir',
    });
    fixtures.push({
      id: `sa_c_bol_sf_m${i}_volta`,
      round: 5,
      competition: 'sa_copa_bolivia',
      cupPhase: 'Semifinal • Volta',
      leg: 2,
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: sf_volta,
      time: '19:30',
      stadiumName: 'A definir',
    });
  }

  // Grande Final
  fixtures.push({
    id: 'sa_c_bol_final',
    round: 6,
    competition: 'sa_copa_bolivia',
    cupPhase: 'Grande Final',
    homeTeamId: 'tbd',
    awayTeamId: 'tbd',
    homeScore: null,
    awayScore: null,
    played: false,
    date: finDate,
    time: '20:00',
    stadiumName: 'Estadio Hernando Siles (La Paz)',
  });

  return fixtures;
}

export function generateSupercopaBoliviaFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  leagueFixtures: Fixture[] = []
): Fixture[] {
  const bolClubs = getClubsForSouthAmericanLeague(clubs, 'liga_bol');
  const t1 = bolClubs[0]?.id || 'bol_bol';
  const t2 = bolClubs[1]?.id || 'bol_str';
  const cal = structureSouthAmericanCupCalendar('sa_supercopa_bolivia', seasonYear, leagueFixtures);
  const finalDate = cal.datesByPhase.final?.[0] || `${seasonYear}-02-25`;

  return [
    {
      id: 'sa_super_bol_final',
      round: 1,
      competition: 'sa_supercopa_bolivia',
      cupPhase: 'Supercopa de Bolivia',
      homeTeamId: t1,
      awayTeamId: t2,
      homeScore: null,
      awayScore: null,
      played: false,
      date: finalDate,
      time: '19:30',
      stadiumName: 'Estadio Felix Capriles (Cochabamba)',
    },
  ];
}

// ==========================================
// 9. VENEZUELA: Copa Venezuela & Supercopa de Venezuela
// ==========================================
export function generateCopaVenezuelaFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  leagueFixtures: Fixture[] = []
): Fixture[] {
  const ven1 = pseudoShuffle(getClubsForSouthAmericanLeague(clubs, 'liga_ven'), seasonYear + 99);
  const ven2 = pseudoShuffle(getClubsForSouthAmericanLeague(clubs, 'liga_ven_2'), seasonYear + 199);

  // Deduplica mantendo ordem (1ª divisão primeiro)
  const seen = new Set<string>();
  const combined: Club[] = [];
  for (const c of [...ven1, ...ven2]) {
    if (!seen.has(c.id)) {
      seen.add(c.id);
      combined.push(c);
    }
  }

  const cal = structureSouthAmericanCupCalendar('sa_copa_venezuela', seasonYear, leagueFixtures);

  // Formato oficial com TODOS os 31 clubes (14 Liga FUTVE + 17 Liga FUTVE 2):
  // • 1 cabeça de chave da 1ª divisão com bye direto às Oitavas (r16)
  // • Fase Preliminar (r32): 15 jogos únicos (30 clubes restantes -> 15 vencedores + 1 bye = 16 nas Oitavas)
  // • Oitavas (r16): 8 jogos únicos
  // • Quartas (qf): 4 jogos únicos
  // • Semifinais (sf): 2 confrontos ida e volta
  // • Grande Final (final): jogo único no Estádio Olímpico da UCV
  if (combined.length >= 24) {
    const pool = combined.slice(0, 31);
    while (pool.length < 31) {
      pool.push({ id: `ven_dummy_${pool.length}` } as Club);
    }
    const byeClub = pool[0];
    const prelimPool = pseudoShuffle(pool.slice(1), seasonYear + 299);

    const r32Date = cal.datesByPhase.preliminar?.[0] || `${seasonYear}-04-08`;
    const r16Date = cal.datesByPhase.oitavas?.[0] || `${seasonYear}-05-06`;
    const qfDate = cal.datesByPhase.quartas?.[0] || `${seasonYear}-07-15`;
    const sf_ida = cal.datesByPhase.semifinal_ida?.[0] || `${seasonYear}-09-23`;
    const sf_volta = cal.datesByPhase.semifinal_volta?.[0] || `${seasonYear}-10-07`;
    const finDate = cal.datesByPhase.final?.[0] || `${seasonYear}-11-04`;

    const fixtures: Fixture[] = [];

    // 1. Fase Preliminar (15 jogos únicos -> 15 vencedores)
    for (let i = 0; i < 15; i++) {
      const h = prelimPool[i * 2];
      const a = prelimPool[i * 2 + 1];
      fixtures.push({
        id: `sa_c_ven_r32_m${i}`,
        round: 1,
        competition: 'sa_copa_venezuela',
        cupPhase: 'Fase Preliminar',
        homeTeamId: h.id,
        awayTeamId: a.id,
        homeScore: null,
        awayScore: null,
        played: false,
        date: r32Date,
        time: i % 2 === 0 ? '16:00' : '19:00',
        stadiumName: h.stadium?.name || getClubStadiumName(h),
      });
    }

    // 2. Oitavas de Final (8 jogos únicos; jogo 0 tem bye do melhor seed da Liga FUTVE)
    for (let i = 0; i < 8; i++) {
      const isByeMatch = i === 0;
      fixtures.push({
        id: `sa_c_ven_r16_m${i}`,
        round: 2,
        competition: 'sa_copa_venezuela',
        cupPhase: 'Oitavas de Final',
        homeTeamId: isByeMatch ? byeClub.id : 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: r16Date,
        time: i % 2 === 0 ? '16:30' : '19:00',
        stadiumName: isByeMatch
          ? byeClub.stadium?.name || getClubStadiumName(byeClub)
          : 'A definir',
      });
    }

    // 3. Quartas de Final (4 jogos únicos)
    for (let i = 0; i < 4; i++) {
      fixtures.push({
        id: `sa_c_ven_qf_m${i}`,
        round: 3,
        competition: 'sa_copa_venezuela',
        cupPhase: 'Quartas de Final',
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: qfDate,
        time: '19:00',
        stadiumName: 'A definir',
      });
    }

    // 4. Semifinais (Ida e Volta)
    for (let i = 0; i < 2; i++) {
      fixtures.push(
        {
          id: `sa_c_ven_sf_m${i}_ida`,
          round: 4,
          competition: 'sa_copa_venezuela',
          cupPhase: 'Semifinal • Ida',
          leg: 1,
          homeTeamId: 'tbd',
          awayTeamId: 'tbd',
          homeScore: null,
          awayScore: null,
          played: false,
          date: sf_ida,
          time: '19:00',
          stadiumName: 'A definir',
        },
        {
          id: `sa_c_ven_sf_m${i}_volta`,
          round: 5,
          competition: 'sa_copa_venezuela',
          cupPhase: 'Semifinal • Volta',
          leg: 2,
          homeTeamId: 'tbd',
          awayTeamId: 'tbd',
          homeScore: null,
          awayScore: null,
          played: false,
          date: sf_volta,
          time: '19:00',
          stadiumName: 'A definir',
        }
      );
    }

    // 5. Grande Final (jogo único no Olímpico da UCV)
    fixtures.push({
      id: 'sa_c_ven_final',
      round: 6,
      competition: 'sa_copa_venezuela',
      cupPhase: 'Grande Final',
      homeTeamId: 'tbd',
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: finDate,
      time: '19:30',
      stadiumName: 'Estadio Olímpico de la UCV (Caracas)',
    });

    return fixtures;
  }

  // Fallback legado (14 clubes apenas)
  const pool = pseudoShuffle(ven1, seasonYear + 99).slice(0, 14);
  while (pool.length < 14) {
    pool.push({ id: `ven_dummy_${pool.length}` } as Club);
  }
  const f1Date = cal.datesByPhase.oitavas?.[0] || `${seasonYear}-04-29`;
  const qfDate = cal.datesByPhase.quartas?.[0] || `${seasonYear}-07-15`;
  const sf_ida = cal.datesByPhase.semifinal_ida?.[0] || `${seasonYear}-09-23`;
  const sf_volta = cal.datesByPhase.semifinal_volta?.[0] || `${seasonYear}-10-07`;
  const finDate = cal.datesByPhase.final?.[0] || `${seasonYear}-11-04`;

  const fixtures: Fixture[] = [];
  for (let i = 0; i < 6; i++) {
    const h = pool[2 + i];
    const a = pool[13 - i];
    fixtures.push({
      id: `sa_c_ven_f1_m${i}`,
      round: 1,
      competition: 'sa_copa_venezuela',
      cupPhase: 'Fase Preliminar',
      homeTeamId: h.id,
      awayTeamId: a.id,
      homeScore: null,
      awayScore: null,
      played: false,
      date: f1Date,
      time: '19:00',
      stadiumName: h.stadium?.name || getClubStadiumName(h),
    });
  }
  for (let i = 0; i < 4; i++) {
    const h = i < 2 ? pool[i].id : 'tbd';
    fixtures.push({
      id: `sa_c_ven_qf_m${i}`,
      round: 2,
      competition: 'sa_copa_venezuela',
      cupPhase: 'Quartas de Final',
      homeTeamId: h,
      awayTeamId: 'tbd',
      homeScore: null,
      awayScore: null,
      played: false,
      date: qfDate,
      time: '19:00',
      stadiumName: i < 2 ? (pool[i].stadium?.name || getClubStadiumName(pool[i])) : 'A definir',
    });
  }
  for (let i = 0; i < 2; i++) {
    fixtures.push(
      {
        id: `sa_c_ven_sf_m${i}_ida`,
        round: 3,
        competition: 'sa_copa_venezuela',
        cupPhase: 'Semifinal • Ida',
        leg: 1,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: sf_ida,
        time: '19:00',
        stadiumName: 'A definir',
      },
      {
        id: `sa_c_ven_sf_m${i}_volta`,
        round: 4,
        competition: 'sa_copa_venezuela',
        cupPhase: 'Semifinal • Volta',
        leg: 2,
        homeTeamId: 'tbd',
        awayTeamId: 'tbd',
        homeScore: null,
        awayScore: null,
        played: false,
        date: sf_volta,
        time: '19:00',
        stadiumName: 'A definir',
      }
    );
  }
  fixtures.push({
    id: 'sa_c_ven_final',
    round: 5,
    competition: 'sa_copa_venezuela',
    cupPhase: 'Grande Final',
    homeTeamId: 'tbd',
    awayTeamId: 'tbd',
    homeScore: null,
    awayScore: null,
    played: false,
    date: finDate,
    time: '19:30',
    stadiumName: 'Estadio Olímpico de la UCV (Caracas)',
  });
  return fixtures;
}

export function generateSupercopaVenezuelaFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  leagueFixtures: Fixture[] = []
): Fixture[] {
  const venClubs = getClubsForSouthAmericanLeague(clubs, 'liga_ven');
  const t1 = venClubs[0]?.id || 'car';
  const t2 = venClubs[1]?.id || 'ven_dtv';
  const cal = structureSouthAmericanCupCalendar('sa_supercopa_venezuela', seasonYear, leagueFixtures);
  const finalDate = cal.datesByPhase.final?.[0] || `${seasonYear}-03-01`;

  return [
    {
      id: 'sa_super_ven_final',
      round: 1,
      competition: 'sa_supercopa_venezuela',
      cupPhase: 'Supercopa de Venezuela',
      homeTeamId: t1,
      awayTeamId: t2,
      homeScore: null,
      awayScore: null,
      played: false,
      date: finalDate,
      time: '19:00',
      stadiumName: 'Polideportivo de Pueblo Nuevo (San Cristóbal)',
    },
  ];
}

// ==========================================
// Gerador Geral de Todas as Copas Sul-Americanas
// ==========================================
export function generateAllSouthAmericanCupsFixtures(
  clubs: Club[],
  seasonYear: number = 2026,
  allLeagueFixtures: Fixture[] = []
): Partial<Record<SouthAmericanCupId, Fixture[]>> {
  return {
    sa_copa_argentina: generateCopaArgentinaFixtures(clubs, seasonYear, allLeagueFixtures),
    sa_supercopa_argentina: generateSupercopaArgentinaFixtures(clubs, seasonYear, allLeagueFixtures),
    sa_copa_colombia: generateCopaColombiaFixtures(clubs, seasonYear, allLeagueFixtures),
    sa_superliga_colombia: generateSuperligaColombiaFixtures(clubs, seasonYear, allLeagueFixtures),
    sa_copa_uruguay: generateCopaUruguayFixtures(clubs, seasonYear, allLeagueFixtures),
    sa_supercopa_uruguay: generateSupercopaUruguayFixtures(clubs, seasonYear, allLeagueFixtures),
    sa_copa_ecuador: generateCopaEcuadorFixtures(clubs, seasonYear, allLeagueFixtures),
    sa_supercopa_ecuador: generateSupercopaEcuadorFixtures(clubs, seasonYear, allLeagueFixtures),
    sa_copa_chile: generateCopaChileFixtures(clubs, seasonYear, allLeagueFixtures),
    sa_supercopa_chile: generateSupercopaChileFixtures(clubs, seasonYear, allLeagueFixtures),
    sa_copa_paraguay: generateCopaParaguayFixtures(clubs, seasonYear, allLeagueFixtures),
    sa_supercopa_paraguay: generateSupercopaParaguayFixtures(clubs, seasonYear, allLeagueFixtures),
    sa_copa_peru: generateCopaPeruFixtures(clubs, seasonYear, allLeagueFixtures),
    sa_supercopa_peru: generateSupercopaPeruFixtures(clubs, seasonYear, allLeagueFixtures),
    sa_copa_bolivia: generateCopaBoliviaFixtures(clubs, seasonYear, allLeagueFixtures),
    sa_supercopa_bolivia: generateSupercopaBoliviaFixtures(clubs, seasonYear, allLeagueFixtures),
    sa_copa_venezuela: generateCopaVenezuelaFixtures(clubs, seasonYear, allLeagueFixtures),
    sa_supercopa_venezuela: generateSupercopaVenezuelaFixtures(clubs, seasonYear, allLeagueFixtures),
  };
}

// ==========================================
// Chaveamento Dinâmico de Copas Sul-Americanas
// ==========================================
export function syncSouthAmericanCupsKnockoutBrackets(params: {
  fixturesSouthAmericanCups?: Partial<Record<SouthAmericanCupId, Fixture[]>>;
  clubs?: Club[];
}): Partial<Record<SouthAmericanCupId, Fixture[]>> {
  const { fixturesSouthAmericanCups, clubs = [] } = params;
  if (!fixturesSouthAmericanCups) return {};

  const result: Partial<Record<SouthAmericanCupId, Fixture[]>> = { ...fixturesSouthAmericanCups };
  const clubsMap = new Map<string, Club>(clubs.map((c) => [c.id, c]));
  const getFix = (list: Fixture[], id: string) => list.find((f) => f.id === id);

  const updateStadiumIfKnown = (fixtures: Fixture[], fixId: string, homeId?: string | null) => {
    if (!homeId || !clubsMap.has(homeId)) return fixtures;
    const stadium = getClubStadiumName(clubsMap.get(homeId));
    return fixtures.map((f) =>
      f.id === fixId && (f.stadiumName || '').includes('definir')
        ? { ...f, stadiumName: stadium }
        : f
    );
  };

  // Helper padrão para copas de 16 clubes em jogo único até SF (ou ida/volta)
  const syncStandard16Bracket = (
    cupKey: SouthAmericanCupId,
    prefix: string,
    isTwoLeggedSemi: boolean = false
  ) => {
    if (!result[cupKey]) return;
    let fix = [...result[cupKey]!];

    // R16 -> QF
    for (let i = 0; i < 4; i++) {
      const w0 = resolveTieWinner(undefined, getFix(fix, `${prefix}_r16_m${i * 2}`));
      const w1 = resolveTieWinner(undefined, getFix(fix, `${prefix}_r16_m${i * 2 + 1}`));
      if (w0 || w1) {
        fix = assignSingleLegSlots(fix, `${prefix}_qf_m${i}`, w0, w1);
        fix = updateStadiumIfKnown(fix, `${prefix}_qf_m${i}`, w0);
      }
    }

    // QF -> SF
    for (let i = 0; i < 2; i++) {
      const w0 = resolveTieWinner(undefined, getFix(fix, `${prefix}_qf_m${i * 2}`));
      const w1 = resolveTieWinner(undefined, getFix(fix, `${prefix}_qf_m${i * 2 + 1}`));
      if (w0 || w1) {
        if (isTwoLeggedSemi) {
          fix = assignTwoLeggedSlots(fix, `${prefix}_sf_m${i}_ida`, `${prefix}_sf_m${i}_volta`, w0, w1);
          fix = updateStadiumIfKnown(fix, `${prefix}_sf_m${i}_ida`, w0);
          fix = updateStadiumIfKnown(fix, `${prefix}_sf_m${i}_volta`, w1);
        } else {
          fix = assignSingleLegSlots(fix, `${prefix}_sf_m${i}`, w0, w1);
          fix = updateStadiumIfKnown(fix, `${prefix}_sf_m${i}`, w0);
        }
      }
    }

    // SF -> Final
    const sf0W = isTwoLeggedSemi
      ? resolveTieWinner(getFix(fix, `${prefix}_sf_m0_ida`), getFix(fix, `${prefix}_sf_m0_volta`))
      : resolveTieWinner(undefined, getFix(fix, `${prefix}_sf_m0`));
    const sf1W = isTwoLeggedSemi
      ? resolveTieWinner(getFix(fix, `${prefix}_sf_m1_ida`), getFix(fix, `${prefix}_sf_m1_volta`))
      : resolveTieWinner(undefined, getFix(fix, `${prefix}_sf_m1`));

    if (sf0W || sf1W) {
      fix = assignSingleLegSlots(fix, `${prefix}_final`, sf0W, sf1W);
    }

    result[cupKey] = fix;
  };

  // 1. Argentina (64 clubes · Mata-mata completo Ida e Volta em todas as 6 fases)
  if (result.sa_copa_argentina) {
    let arg = [...result.sa_copa_argentina];
    const has64TwoLegFormat = arg.some((f) => f.id === 'sa_c_arg_r64_m0_ida');
    if (has64TwoLegFormat) {
      // 1ª Fase (R64) -> 2ª Fase (R32)
      for (let i = 0; i < 16; i++) {
        const w0 = resolveTieWinner(
          getFix(arg, `sa_c_arg_r64_m${i * 2}_ida`),
          getFix(arg, `sa_c_arg_r64_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(arg, `sa_c_arg_r64_m${i * 2 + 1}_ida`),
          getFix(arg, `sa_c_arg_r64_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          arg = assignTwoLeggedSlots(arg, `sa_c_arg_r32_m${i}_ida`, `sa_c_arg_r32_m${i}_volta`, w0, w1);
          arg = updateStadiumIfKnown(arg, `sa_c_arg_r32_m${i}_ida`, w0);
          arg = updateStadiumIfKnown(arg, `sa_c_arg_r32_m${i}_volta`, w1);
        }
      }
      // 2ª Fase (R32) -> Oitavas (R16)
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(
          getFix(arg, `sa_c_arg_r32_m${i * 2}_ida`),
          getFix(arg, `sa_c_arg_r32_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(arg, `sa_c_arg_r32_m${i * 2 + 1}_ida`),
          getFix(arg, `sa_c_arg_r32_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          arg = assignTwoLeggedSlots(arg, `sa_c_arg_r16_m${i}_ida`, `sa_c_arg_r16_m${i}_volta`, w0, w1);
          arg = updateStadiumIfKnown(arg, `sa_c_arg_r16_m${i}_ida`, w0);
          arg = updateStadiumIfKnown(arg, `sa_c_arg_r16_m${i}_volta`, w1);
        }
      }
      // Oitavas (R16) -> Quartas (QF)
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(
          getFix(arg, `sa_c_arg_r16_m${i * 2}_ida`),
          getFix(arg, `sa_c_arg_r16_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(arg, `sa_c_arg_r16_m${i * 2 + 1}_ida`),
          getFix(arg, `sa_c_arg_r16_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          arg = assignTwoLeggedSlots(arg, `sa_c_arg_qf_m${i}_ida`, `sa_c_arg_qf_m${i}_volta`, w0, w1);
          arg = updateStadiumIfKnown(arg, `sa_c_arg_qf_m${i}_ida`, w0);
          arg = updateStadiumIfKnown(arg, `sa_c_arg_qf_m${i}_volta`, w1);
        }
      }
      // Quartas (QF) -> Semifinais (SF)
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(
          getFix(arg, `sa_c_arg_qf_m${i * 2}_ida`),
          getFix(arg, `sa_c_arg_qf_m${i * 2}_volta`)
        );
        const w1 = resolveTieWinner(
          getFix(arg, `sa_c_arg_qf_m${i * 2 + 1}_ida`),
          getFix(arg, `sa_c_arg_qf_m${i * 2 + 1}_volta`)
        );
        if (w0 || w1) {
          arg = assignTwoLeggedSlots(arg, `sa_c_arg_sf_m${i}_ida`, `sa_c_arg_sf_m${i}_volta`, w0, w1);
          arg = updateStadiumIfKnown(arg, `sa_c_arg_sf_m${i}_ida`, w0);
          arg = updateStadiumIfKnown(arg, `sa_c_arg_sf_m${i}_volta`, w1);
        }
      }
      // Semifinais (SF) -> Grande Final (Ida e Volta)
      const sf0W = resolveTieWinner(getFix(arg, 'sa_c_arg_sf_m0_ida'), getFix(arg, 'sa_c_arg_sf_m0_volta'));
      const sf1W = resolveTieWinner(getFix(arg, 'sa_c_arg_sf_m1_ida'), getFix(arg, 'sa_c_arg_sf_m1_volta'));
      if (sf0W || sf1W) {
        arg = assignTwoLeggedSlots(arg, 'sa_c_arg_final_ida', 'sa_c_arg_final_volta', sf0W, sf1W);
        arg = updateStadiumIfKnown(arg, 'sa_c_arg_final_ida', sf0W);
        arg = updateStadiumIfKnown(arg, 'sa_c_arg_final_volta', sf1W);
      }
      result.sa_copa_argentina = arg;
    } else {
      // Compatibilidade com saves legados (16 clubes jogo único)
      syncStandard16Bracket('sa_copa_argentina', 'sa_c_arg', false);
    }
  }

  // 2. Colômbia (36 clubes: Preliminar -> 16-avos -> Oitavas -> Quartas -> Semifinais Ida/Volta -> Final)
  if (result.sa_copa_colombia) {
    let fix = [...result.sa_copa_colombia];
    if (fix.some((f) => f.id === 'sa_c_col_pre_m0')) {
      for (let i = 0; i < 4; i++) {
        const w = resolveTieWinner(undefined, getFix(fix, `sa_c_col_pre_m${i}`));
        if (w) {
          fix = fix.map((f) => (f.id === `sa_c_col_r32_m${i}` ? { ...f, homeTeamId: w } : f));
          fix = updateStadiumIfKnown(fix, `sa_c_col_r32_m${i}`, w);
        }
      }
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(undefined, getFix(fix, `sa_c_col_r32_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(fix, `sa_c_col_r32_m${i * 2 + 1}`));
        if (w0 || w1) {
          fix = assignSingleLegSlots(fix, `sa_c_col_r16_m${i}`, w0, w1);
          fix = updateStadiumIfKnown(fix, `sa_c_col_r16_m${i}`, w0);
        }
      }
      result.sa_copa_colombia = fix;
    }
  }
  syncStandard16Bracket('sa_copa_colombia', 'sa_c_col', true);

  // 3. Uruguai (30 clubes: 14 jogos 16-avos -> Oitavas com 2 byes -> Quartas -> Semis Ida/Volta -> Final)
  if (result.sa_copa_uruguay) {
    let fix = [...result.sa_copa_uruguay];
    if (fix.some((f) => f.id === 'sa_c_uru_r32_m0')) {
      for (let i = 0; i < 2; i++) {
        const w = resolveTieWinner(undefined, getFix(fix, `sa_c_uru_r32_m${i}`));
        if (w) {
          const r16Fix = getFix(fix, `sa_c_uru_r16_m${i}`);
          fix = assignSingleLegSlots(fix, `sa_c_uru_r16_m${i}`, r16Fix?.homeTeamId, w);
        }
      }
      for (let i = 0; i < 6; i++) {
        const wA = resolveTieWinner(undefined, getFix(fix, `sa_c_uru_r32_m${2 + i * 2}`));
        const wB = resolveTieWinner(undefined, getFix(fix, `sa_c_uru_r32_m${2 + i * 2 + 1}`));
        if (wA || wB) {
          fix = assignSingleLegSlots(fix, `sa_c_uru_r16_m${2 + i}`, wA, wB);
          fix = updateStadiumIfKnown(fix, `sa_c_uru_r16_m${2 + i}`, wA);
        }
      }
      result.sa_copa_uruguay = fix;
    }
  }
  syncStandard16Bracket('sa_copa_uruguay', 'sa_c_uru', true);

  // 4. Equador (28 clubes: 12 jogos da 1ª fase -> Oitavas com 4 cabeças-de-chave -> Quartas -> Semis Ida/Volta -> Final)
  if (result.sa_copa_ecuador) {
    let fix = [...result.sa_copa_ecuador];
    if (fix.some((f) => f.id === 'sa_c_equ_r24_m0')) {
      for (let i = 0; i < 4; i++) {
        const w = resolveTieWinner(undefined, getFix(fix, `sa_c_equ_r24_m${i}`));
        if (w) {
          const r16Fix = getFix(fix, `sa_c_equ_r16_m${i}`);
          fix = assignSingleLegSlots(fix, `sa_c_equ_r16_m${i}`, r16Fix?.homeTeamId, w);
        }
      }
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(undefined, getFix(fix, `sa_c_equ_r24_m${4 + i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(fix, `sa_c_equ_r24_m${4 + i * 2 + 1}`));
        if (w0 || w1) {
          fix = assignSingleLegSlots(fix, `sa_c_equ_r16_m${4 + i}`, w0, w1);
          fix = updateStadiumIfKnown(fix, `sa_c_equ_r16_m${4 + i}`, w0);
        }
      }
      result.sa_copa_ecuador = fix;
    }
  }
  syncStandard16Bracket('sa_copa_ecuador', 'sa_c_equ', true);

  // 5. Chile (32 clubes: 16-avos -> Oitavas -> Quartas -> Semifinais Ida/Volta -> Final)
  if (result.sa_copa_chile) {
    let fix = [...result.sa_copa_chile];
    if (fix.some((f) => f.id === 'sa_c_chi_r32_m0')) {
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(undefined, getFix(fix, `sa_c_chi_r32_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(fix, `sa_c_chi_r32_m${i * 2 + 1}`));
        if (w0 || w1) {
          fix = assignSingleLegSlots(fix, `sa_c_chi_r16_m${i}`, w0, w1);
          fix = updateStadiumIfKnown(fix, `sa_c_chi_r16_m${i}`, w0);
        }
      }
      result.sa_copa_chile = fix;
    }
  }
  syncStandard16Bracket('sa_copa_chile', 'sa_c_chi', true);

  // 6. Paraguai (28 clubes: 12 jogos 1ª fase -> Oitavas com 4 cabeças-de-chave -> Quartas -> Semis -> Final; ou legado 12 clubes)
  if (result.sa_copa_paraguay) {
    let fix = [...result.sa_copa_paraguay];
    if (fix.some((f) => f.id === 'sa_c_par_r24_m0')) {
      for (let i = 0; i < 4; i++) {
        const w = resolveTieWinner(undefined, getFix(fix, `sa_c_par_r24_m${i}`));
        if (w) {
          const r16Fix = getFix(fix, `sa_c_par_r16_m${i}`);
          fix = assignSingleLegSlots(fix, `sa_c_par_r16_m${i}`, r16Fix?.homeTeamId, w);
        }
      }
      for (let i = 0; i < 4; i++) {
        const w0 = resolveTieWinner(undefined, getFix(fix, `sa_c_par_r24_m${4 + i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(fix, `sa_c_par_r24_m${4 + i * 2 + 1}`));
        if (w0 || w1) {
          fix = assignSingleLegSlots(fix, `sa_c_par_r16_m${4 + i}`, w0, w1);
          fix = updateStadiumIfKnown(fix, `sa_c_par_r16_m${4 + i}`, w0);
        }
      }
      result.sa_copa_paraguay = fix;
      syncStandard16Bracket('sa_copa_paraguay', 'sa_c_par', false);
    } else {
      // Fallback legado (12 clubes: 4 jogos preliminares -> QF)
      for (let i = 0; i < 4; i++) {
        const winner = resolveTieWinner(undefined, getFix(fix, `sa_c_par_f1_m${i}`));
        if (winner) {
          fix = fix.map((f) => (f.id === `sa_c_par_qf_m${i}` ? { ...f, awayTeamId: winner } : f));
        }
      }
      for (let i = 0; i < 2; i++) {
        const w0 = resolveTieWinner(undefined, getFix(fix, `sa_c_par_qf_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(fix, `sa_c_par_qf_m${i * 2 + 1}`));
        if (w0 || w1) {
          fix = assignSingleLegSlots(fix, `sa_c_par_sf_m${i}`, w0, w1);
          fix = updateStadiumIfKnown(fix, `sa_c_par_sf_m${i}`, w0);
        }
      }
      const sf0W = resolveTieWinner(undefined, getFix(fix, 'sa_c_par_sf_m0'));
      const sf1W = resolveTieWinner(undefined, getFix(fix, 'sa_c_par_sf_m1'));
      if (sf0W || sf1W) {
        fix = assignSingleLegSlots(fix, 'sa_c_par_final', sf0W, sf1W);
      }
      result.sa_copa_paraguay = fix;
    }
  }

  // 7. Peru (36 clubes: Preliminar -> 16-avos -> Oitavas -> Quartas -> Semis Ida/Volta -> Final)
  if (result.sa_copa_peru) {
    let fix = [...result.sa_copa_peru];
    if (fix.some((f) => f.id === 'sa_c_per_pre_m0')) {
      for (let i = 0; i < 4; i++) {
        const w = resolveTieWinner(undefined, getFix(fix, `sa_c_per_pre_m${i}`));
        if (w) {
          fix = fix.map((f) => (f.id === `sa_c_per_r32_m${i}` ? { ...f, homeTeamId: w } : f));
          fix = updateStadiumIfKnown(fix, `sa_c_per_r32_m${i}`, w);
        }
      }
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(undefined, getFix(fix, `sa_c_per_r32_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(fix, `sa_c_per_r32_m${i * 2 + 1}`));
        if (w0 || w1) {
          fix = assignSingleLegSlots(fix, `sa_c_per_r16_m${i}`, w0, w1);
          fix = updateStadiumIfKnown(fix, `sa_c_per_r16_m${i}`, w0);
        }
      }
      result.sa_copa_peru = fix;
    }
  }
  syncStandard16Bracket('sa_copa_peru', 'sa_c_per', true);

  // 8. Bolívia (32 clubes: 16-avos -> Oitavas -> Quartas -> Semifinais Ida/Volta -> Final)
  if (result.sa_copa_bolivia) {
    let fix = [...result.sa_copa_bolivia];
    if (fix.some((f) => f.id === 'sa_c_bol_r32_m0')) {
      for (let i = 0; i < 8; i++) {
        const w0 = resolveTieWinner(undefined, getFix(fix, `sa_c_bol_r32_m${i * 2}`));
        const w1 = resolveTieWinner(undefined, getFix(fix, `sa_c_bol_r32_m${i * 2 + 1}`));
        if (w0 || w1) {
          fix = assignSingleLegSlots(fix, `sa_c_bol_r16_m${i}`, w0, w1);
          fix = updateStadiumIfKnown(fix, `sa_c_bol_r16_m${i}`, w0);
        }
      }
      result.sa_copa_bolivia = fix;
    }
  }
  syncStandard16Bracket('sa_copa_bolivia', 'sa_c_bol', true);

  // 9. Venezuela (novo formato 31 clubes: 15 preliminares r32 + 1 bye -> r16 -> QF -> SF ida/volta -> Final; com fallback legado 14 clubes)
  if (result.sa_copa_venezuela) {
    let fix = [...result.sa_copa_venezuela];
    const has31Format = fix.some((f) => f.id.startsWith('sa_c_ven_r32_'));
    if (has31Format) {
      // r32_m0 -> bye (r16_m0 awayTeamId)
      const w0 = resolveTieWinner(undefined, getFix(fix, 'sa_c_ven_r32_m0'));
      if (w0) {
        fix = fix.map((f) => (f.id === 'sa_c_ven_r16_m0' ? { ...f, awayTeamId: w0 } : f));
      }
      // r32_m1..14 -> r16_m1..7
      for (let i = 1; i < 8; i++) {
        const wa = resolveTieWinner(undefined, getFix(fix, `sa_c_ven_r32_m${i * 2 - 1}`));
        const wb = resolveTieWinner(undefined, getFix(fix, `sa_c_ven_r32_m${i * 2}`));
        if (wa || wb) {
          fix = assignSingleLegSlots(fix, `sa_c_ven_r16_m${i}`, wa, wb);
          fix = updateStadiumIfKnown(fix, `sa_c_ven_r16_m${i}`, wa);
        }
      }
      result.sa_copa_venezuela = fix;
      syncStandard16Bracket('sa_copa_venezuela', 'sa_c_ven', true);
    } else {
      // Fallback legado (14 clubes: 6 preliminares -> QF)
      const w0 = resolveTieWinner(undefined, getFix(fix, 'sa_c_ven_f1_m0'));
      const w1 = resolveTieWinner(undefined, getFix(fix, 'sa_c_ven_f1_m1'));
      const w2 = resolveTieWinner(undefined, getFix(fix, 'sa_c_ven_f1_m2'));
      const w3 = resolveTieWinner(undefined, getFix(fix, 'sa_c_ven_f1_m3'));
      const w4 = resolveTieWinner(undefined, getFix(fix, 'sa_c_ven_f1_m4'));
      const w5 = resolveTieWinner(undefined, getFix(fix, 'sa_c_ven_f1_m5'));

      if (w0) fix = fix.map((f) => (f.id === 'sa_c_ven_qf_m0' ? { ...f, awayTeamId: w0 } : f));
      if (w1) fix = fix.map((f) => (f.id === 'sa_c_ven_qf_m1' ? { ...f, awayTeamId: w1 } : f));
      if (w2 || w3) {
        fix = assignSingleLegSlots(fix, 'sa_c_ven_qf_m2', w2, w3);
        fix = updateStadiumIfKnown(fix, 'sa_c_ven_qf_m2', w2);
      }
      if (w4 || w5) {
        fix = assignSingleLegSlots(fix, 'sa_c_ven_qf_m3', w4, w5);
        fix = updateStadiumIfKnown(fix, 'sa_c_ven_qf_m3', w4);
      }
      for (let i = 0; i < 2; i++) {
        const qf0W = resolveTieWinner(undefined, getFix(fix, `sa_c_ven_qf_m${i * 2}`));
        const qf1W = resolveTieWinner(undefined, getFix(fix, `sa_c_ven_qf_m${i * 2 + 1}`));
        if (qf0W || qf1W) {
          fix = assignTwoLeggedSlots(fix, `sa_c_ven_sf_m${i}_ida`, `sa_c_ven_sf_m${i}_volta`, qf0W, qf1W);
          fix = updateStadiumIfKnown(fix, `sa_c_ven_sf_m${i}_ida`, qf0W);
          fix = updateStadiumIfKnown(fix, `sa_c_ven_sf_m${i}_volta`, qf1W);
        }
      }
      const sf0W = resolveTieWinner(getFix(fix, 'sa_c_ven_sf_m0_ida'), getFix(fix, 'sa_c_ven_sf_m0_volta'));
      const sf1W = resolveTieWinner(getFix(fix, 'sa_c_ven_sf_m1_ida'), getFix(fix, 'sa_c_ven_sf_m1_volta'));
      if (sf0W || sf1W) {
        fix = assignSingleLegSlots(fix, 'sa_c_ven_final', sf0W, sf1W);
      }
      result.sa_copa_venezuela = fix;
    }
  }

  return result;
}
