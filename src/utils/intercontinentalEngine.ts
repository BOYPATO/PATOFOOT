import { Club, DetailedRole, Fixture, Player, Position, Standing, WorldLeagueId } from '../types/game';
import { AFC_GUEST_CLUBS } from '../data/afcChampionsData';
import { CONCACAF_GUEST_CLUBS } from '../data/concacafChampionsData';
import { OFC_GUEST_CLUBS } from '../data/ofcChampionsData';
import { getVerifiedClubCrestUrl } from '../data/clubCrestsCatalog';
import { resolvePlayerNationality } from './nationalityUtils';
import { computeWorldInternationalQualifiers } from './worldLeaguesEngine';
import { calibrateClubSquadRealism } from './clubRatingsEngine';

interface GuestPlayerSeed {
  name: string;
  role: DetailedRole;
  pos: Position;
  ovr: number;
  age: number;
  num: number;
  skill: string;
}

function buildGuestSquad(
  clubKey: string,
  starters: GuestPlayerSeed[],
  benchBaseOvr: number,
  clubCountry: string
): Player[] {
  const squad: Player[] = starters.map((s, idx) => {
    const id = `${clubKey}_p_${idx + 1}`;
    return {
      id,
      name: s.name,
      nationality: resolvePlayerNationality({ id, name: s.name }, clubCountry),
      position: s.pos,
      detailedRole: s.role,
      overall: s.ovr,
      age: s.age,
      condition: 98,
      morale: 'Excelente',
      wage: s.ovr * 28000,
      marketValue: s.ovr * 4200000,
      contractYears: 3,
      preferredFoot: idx % 3 === 0 ? 'Canhoto' : 'Destro',
      specialSkill: s.skill,
      matches: 18,
      goals: s.pos === 'FW' ? 11 : s.pos === 'MF' ? 4 : 1,
      assists: s.pos === 'MF' ? 7 : s.role === 'LAT' ? 5 : 2,
      yellowCards: 1,
      redCards: 0,
      isSuspended: false,
      injuryWeeks: 0,
      isStarter: true,
      isSubstitute: false,
      pitchSlot: idx,
      squadNumber: s.num,
      ratingAverage: 7.4,
      potential: Math.min(96, s.ovr + 2),
    };
  });

  const reserveRoles: Array<{ role: DetailedRole; pos: Position; num: number; name: string }> = [
    { role: 'GOL', pos: 'GK', num: 12, name: 'Goleiro Reserva' },
    { role: 'ZAG', pos: 'DF', num: 14, name: 'Defensor Central' },
    { role: 'LAT', pos: 'DF', num: 16, name: 'Lateral Veloz' },
    { role: 'VOL', pos: 'MF', num: 18, name: 'Volante de Contenção' },
    { role: 'MEI', pos: 'MF', num: 20, name: 'Meia Armador' },
    { role: 'ATA', pos: 'FW', num: 21, name: 'Atacante de Área' },
    { role: 'ATA', pos: 'FW', num: 19, name: 'Ponta de Velocidade' },
  ];

  reserveRoles.forEach((r, idx) => {
    squad.push({
      id: `${clubKey}_sub_${idx + 1}`,
      name: `${r.name} (${clubKey.toUpperCase()})`,
      nationality: clubCountry,
      position: r.pos,
      detailedRole: r.role,
      overall: benchBaseOvr - (idx % 3),
      age: 23 + idx,
      condition: 99,
      morale: 'Boa',
      wage: benchBaseOvr * 18000,
      marketValue: benchBaseOvr * 2200000,
      contractYears: 3,
      preferredFoot: 'Destro',
      specialSkill: ' Polivalente Internacional',
      matches: 9,
      goals: r.pos === 'FW' ? 3 : 0,
      assists: 2,
      yellowCards: 0,
      redCards: 0,
      isSuspended: false,
      injuryWeeks: 0,
      isStarter: false,
      isSubstitute: true,
      squadNumber: r.num,
      ratingAverage: 6.9,
      potential: benchBaseOvr + 3,
    });
  });

  return squad;
}

function createWorldGuestClub(params: {
  id: string;
  name: string;
  shortName: string;
  initials: string;
  country: string;
  managerName: string;
  primary: string;
  secondary: string;
  text: string;
  stadiumName: string;
  starters: GuestPlayerSeed[];
  benchOvr: number;
}): Club {
  const squad = buildGuestSquad(params.id, params.starters, params.benchOvr, params.country);
  const isSaudiGiant = params.id === 'guest_hil';
  const isOceaniaGuest = params.id.includes('auc') || params.country === 'Nova Zelândia';
  const isAfrGuest = params.country === 'África do Sul' || params.country === 'Egito' || params.country === 'Marrocos';
  const guestBalance = isSaudiGiant
    ? 185_000_000
    : isOceaniaGuest
    ? 4_500_000
    : isAfrGuest
    ? 26_000_000
    : 52_000_000;
  const guestWeeklySponsor = isSaudiGiant
    ? 4_800_000
    : isOceaniaGuest
    ? 220_000
    : isAfrGuest
    ? 850_000
    : 1_900_000;
  const guestWeeklyExpenses = isSaudiGiant
    ? 3_600_000
    : isOceaniaGuest
    ? 160_000
    : isAfrGuest
    ? 620_000
    : 1_350_000;
  const guestCapacity = isSaudiGiant ? 26000 : isOceaniaGuest ? 12000 : isAfrGuest ? 35000 : 62000;
  return {
    id: params.id,
    name: params.name,
    shortName: params.shortName,
    initials: params.initials,
    state: 'INT',
    division: 'SA',
    reputation: isOceaniaGuest ? 3 : isAfrGuest ? 4 : 5,
    country: params.country,
    colors: {
      primary: params.primary,
      secondary: params.secondary,
      text: params.text,
    },
    stadium: {
      name: params.stadiumName,
      capacity: guestCapacity,
      ticketPrice: isSaudiGiant ? 180 : isOceaniaGuest ? 45 : 110,
      level: isOceaniaGuest ? 3 : isAfrGuest ? 4 : 5,
    },
    finances: {
      balance: guestBalance,
      weeklySponsor: guestWeeklySponsor,
      weeklyExpenses: guestWeeklyExpenses,
      stadiumLevel: isOceaniaGuest ? 3 : isAfrGuest ? 4 : 5,
      trainingFacilityLevel: isOceaniaGuest ? 3 : isAfrGuest ? 4 : 5,
      medicalFacilityLevel: isOceaniaGuest ? 3 : isAfrGuest ? 4 : 5,
      youthAcademyLevel: isOceaniaGuest ? 3 : isAfrGuest ? 4 : 5,
      seasonTicketHolders: Math.round(guestCapacity * 0.4),
      totalIncomeSeason: 0,
      totalExpensesSeason: 0,
    },
    tactics: {
      formation: '4-3-3',
      mentality: 'Ofensivo',
      marking: 'Normal',
      passing: 'Curto (Posse)',
      captainId: squad[3]?.id,
      penaltyTakerId: squad[9]?.id,
      freekickTakerId: squad[7]?.id,
      cornerTakerId: squad[6]?.id,
    },
    squad,
    isUser: false,
    managerName: params.managerName,
    logoUrl: getVerifiedClubCrestUrl(params.id),
  };
}

export const WORLD_GUEST_CLUBS: Club[] = [
  createWorldGuestClub({
    id: 'guest_hil',
    name: 'Al-Hilal',
    shortName: 'Al-Hilal',
    initials: 'HIL',
    country: 'Arábia Saudita',
    managerName: 'Simone Inzaghi',
    primary: '#2563eb',
    secondary: '#ffffff',
    text: '#ffffff',
    stadiumName: 'Kingdom Arena',
    benchOvr: 78,
    starters: [
      { name: 'Yassine Bounou', role: 'GOL', pos: 'GK', ovr: 84, age: 34, num: 37, skill: 'Pegador de Pênaltis' },
      { name: 'João Cancelo', role: 'LAT', pos: 'DF', ovr: 84, age: 31, num: 20, skill: 'Lateral Construtor' },
      { name: 'Kalidou Koulibaly', role: 'ZAG', pos: 'DF', ovr: 82, age: 34, num: 3, skill: 'Xerife Físico' },
      { name: 'Hassan Tambakti', role: 'ZAG', pos: 'DF', ovr: 76, age: 27, num: 87, skill: 'Cobertura Rápida' },
      { name: 'Theo Hernández', role: 'LAT', pos: 'DF', ovr: 85, age: 28, num: 19, skill: 'Arrancada Explosiva' },
      { name: 'Rúben Neves', role: 'VOL', pos: 'MF', ovr: 84, age: 29, num: 8, skill: 'Lançamento Longo' },
      { name: 'Sergej Milinković-Savić', role: 'MEI', pos: 'MF', ovr: 85, age: 31, num: 22, skill: 'Jogo Aéreo e Chute' },
      { name: 'Salem Al-Dawsari', role: 'MEI', pos: 'MF', ovr: 80, age: 34, num: 29, skill: 'Chute Curvo' },
      { name: 'Malcom', role: 'ATA', pos: 'FW', ovr: 83, age: 29, num: 77, skill: 'Corte para Dentro' },
      { name: 'Darwin Núñez', role: 'ATA', pos: 'FW', ovr: 83, age: 26, num: 9, skill: 'Potência em Profundidade' },
      { name: 'Marcos Leonardo', role: 'ATA', pos: 'FW', ovr: 81, age: 23, num: 11, skill: 'Oportunista na Área' },
    ],
  }),
  createWorldGuestClub({
    id: 'guest_ame_mex',
    name: 'Club América',
    shortName: 'América-MEX',
    initials: 'AME',
    country: 'México',
    managerName: 'André Jardine',
    primary: '#facc15',
    secondary: '#1e3a8a',
    text: '#0f172a',
    stadiumName: 'Estadio Azteca',
    benchOvr: 77,
    starters: [
      { name: 'Luis Malagón', role: 'GOL', pos: 'GK', ovr: 81, age: 29, num: 1, skill: 'Reflexo Rápido' },
      { name: 'Kevin Álvarez', role: 'LAT', pos: 'DF', ovr: 78, age: 27, num: 5, skill: 'Apoio Veloz' },
      { name: 'Sebastián Cáceres', role: 'ZAG', pos: 'DF', ovr: 79, age: 26, num: 4, skill: 'Antecipação Firme' },
      { name: 'Ramón Juárez', role: 'ZAG', pos: 'DF', ovr: 77, age: 24, num: 29, skill: 'Jogo Aéreo' },
      { name: 'Cristian Borja', role: 'LAT', pos: 'DF', ovr: 77, age: 32, num: 26, skill: 'Apoio Lateral' },
      { name: 'Jonathan dos Santos', role: 'VOL', pos: 'MF', ovr: 78, age: 35, num: 6, skill: 'Distribuição Curta' },
      { name: 'Álvaro Fidalgo', role: 'MEI', pos: 'MF', ovr: 81, age: 29, num: 8, skill: 'Maestro Criativo' },
      { name: 'Erick Sánchez', role: 'MEI', pos: 'MF', ovr: 79, age: 26, num: 28, skill: 'Dinâmica' },
      { name: 'Alejandro Zendejas', role: 'ATA', pos: 'FW', ovr: 80, age: 28, num: 17, skill: 'Diagonal Rápida' },
      { name: 'Henry Martín', role: 'ATA', pos: 'FW', ovr: 81, age: 33, num: 21, skill: 'Capitão Artilheiro' },
      { name: 'Allan Saint-Maximin', role: 'ATA', pos: 'FW', ovr: 80, age: 29, num: 97, skill: 'Um Contra Um' },
    ],
  }),
  createWorldGuestClub({
    id: 'guest_mamelodi',
    name: 'Mamelodi Sundowns',
    shortName: 'Mamelodi Sundowns',
    initials: 'SUN',
    country: 'África do Sul',
    managerName: 'Miguel Cardoso',
    primary: '#facc15',
    secondary: '#15803d',
    text: '#0f172a',
    stadiumName: 'Estádio Loftus Versfeld',
    benchOvr: 75,
    starters: [
      { name: 'Ronwen Williams', role: 'GOL', pos: 'GK', ovr: 81, age: 34, num: 30, skill: 'Pegador de Pênaltis' },
      { name: 'Khuliso Mudau', role: 'LAT', pos: 'DF', ovr: 78, age: 31, num: 25, skill: 'Apoio Lateral Veloz' },
      { name: 'Grant Kekana', role: 'ZAG', pos: 'DF', ovr: 77, age: 33, num: 20, skill: 'Saída Qualificada' },
      { name: 'Mothobi Mvala', role: 'ZAG', pos: 'DF', ovr: 77, age: 32, num: 34, skill: 'Jogo Aéreo Firme' },
      { name: 'Aubrey Modiba', role: 'LAT', pos: 'DF', ovr: 77, age: 31, num: 17, skill: 'Cruzamento Preciso' },
      { name: 'Teboho Mokoena', role: 'VOL', pos: 'MF', ovr: 80, age: 29, num: 4, skill: 'Chute de Longa Distância' },
      { name: 'Marcelo Allende', role: 'MEI', pos: 'MF', ovr: 79, age: 27, num: 11, skill: 'Passe Vertical' },
      { name: 'Themba Zwane', role: 'MEI', pos: 'MF', ovr: 79, age: 36, num: 18, skill: 'Maestro Experiente' },
      { name: 'Lucas Ribeiro Costa', role: 'ATA', pos: 'FW', ovr: 80, age: 27, num: 10, skill: 'Drible e Finalização' },
      { name: 'Peter Shalulile', role: 'ATA', pos: 'FW', ovr: 79, age: 32, num: 38, skill: 'Artilheiro de Área' },
      { name: 'Iqraam Rayners', role: 'ATA', pos: 'FW', ovr: 78, age: 30, num: 13, skill: 'Velocidade em Profundidade' },
    ],
  }),
  createWorldGuestClub({
    id: 'guest_auckland',
    name: 'Auckland FC',
    shortName: 'Auckland FC',
    initials: 'AKL',
    country: 'Nova Zelândia',
    managerName: 'Steve Corica',
    primary: '#1d4ed8',
    secondary: '#111111',
    text: '#ffffff',
    stadiumName: 'Go Media Stadium',
    benchOvr: 67,
    starters: [
      { name: 'Alex Paulsen', role: 'GOL', pos: 'GK', ovr: 73, age: 24, num: 12, skill: 'Reflexo Ágil' },
      { name: 'Hiroki Sakai', role: 'LAT', pos: 'DF', ovr: 74, age: 36, num: 2, skill: 'Experiência Internacional' },
      { name: 'Dan Hall', role: 'ZAG', pos: 'DF', ovr: 71, age: 27, num: 23, skill: 'Marcação Firme' },
      { name: 'Nando Pijnaker', role: 'ZAG', pos: 'DF', ovr: 72, age: 27, num: 4, skill: 'Jogo Aéreo' },
      { name: 'Francis de Vries', role: 'LAT', pos: 'DF', ovr: 71, age: 31, num: 15, skill: 'Bola Parada' },
      { name: 'Louis Verstraete', role: 'VOL', pos: 'MF', ovr: 72, age: 27, num: 6, skill: 'Dinâmica de Meio' },
      { name: 'Jake Brimmer', role: 'MEI', pos: 'MF', ovr: 73, age: 28, num: 22, skill: 'Passe Curto' },
      { name: 'Felipe Gallegos', role: 'MEI', pos: 'MF', ovr: 72, age: 34, num: 8, skill: 'Controle de Ritmo' },
      { name: 'Logan Rogerson', role: 'ATA', pos: 'FW', ovr: 71, age: 28, num: 14, skill: 'Arrancada pela Ponta' },
      { name: 'Guillermo May', role: 'ATA', pos: 'FW', ovr: 73, age: 28, num: 10, skill: 'Finalização Rápida' },
      { name: 'Neyder Moreno', role: 'ATA', pos: 'FW', ovr: 72, age: 29, num: 25, skill: 'Drible em Velocidade' },
    ],
  }),
];

export const ALL_WORLD_GUEST_CLUBS: Club[] = [
  ...WORLD_GUEST_CLUBS,
  ...CONCACAF_GUEST_CLUBS,
  ...AFC_GUEST_CLUBS,
  ...OFC_GUEST_CLUBS,
].map((club) => calibrateClubSquadRealism(club, undefined, { preserveUserProgress: false }));

const LEGACY_GUEST_IDS = ['guest_rma', 'guest_mci', 'guest_bay', 'guest_int_mil'];
export const WORLD_GUEST_CLUB_IDS = new Set<string>([
  ...ALL_WORLD_GUEST_CLUBS.map((c) => c.id),
  ...LEGACY_GUEST_IDS,
]);

/**
 * Human-readable Portuguese labels for TBD slots in the Copa Intercontinental / Mundial de Clubes.
 */
export function getIntercontinentalSlotLabel(slotId: string): string {
  switch (slotId) {
    case 'TBD_UCL_CHAMP':
      return 'Campeão UEFA Champions League';
    case 'TBD_LIB_CHAMP':
      return 'Campeão CONMEBOL Libertadores';
    case 'TBD_LIB_PRE1_W0':
      return 'Vencedor E1 (1ª Fase Pré-Lib)';
    case 'TBD_LIB_PRE1_W1':
      return 'Vencedor E2 (1ª Fase Pré-Lib)';
    case 'TBD_LIB_PRE1_W2':
      return 'Vencedor E3 (1ª Fase Pré-Lib)';
    case 'TBD_LIB_PRE2_W0':
      return 'Vencedor C1 (2ª Fase Pré-Lib)';
    case 'TBD_LIB_PRE2_W1':
      return 'Vencedor C2 (2ª Fase Pré-Lib)';
    case 'TBD_LIB_PRE2_W2':
      return 'Vencedor C3 (2ª Fase Pré-Lib)';
    case 'TBD_LIB_PRE2_W3':
      return 'Vencedor C4 (2ª Fase Pré-Lib)';
    case 'TBD_LIB_PRE2_W4':
      return 'Vencedor C5 (2ª Fase Pré-Lib)';
    case 'TBD_LIB_PRE2_W5':
      return 'Vencedor C6 (2ª Fase Pré-Lib)';
    case 'TBD_LIB_PRE2_W6':
      return 'Vencedor C7 (2ª Fase Pré-Lib)';
    case 'TBD_LIB_PRE2_W7':
      return 'Vencedor C8 (2ª Fase Pré-Lib)';
    case 'TBD_LIB_G1':
      return 'Classificado G1 (Pré-Lib)';
    case 'TBD_LIB_G2':
      return 'Classificado G2 (Pré-Lib)';
    case 'TBD_LIB_G3':
      return 'Classificado G3 (Pré-Lib)';
    case 'TBD_LIB_G4':
      return 'Classificado G4 (Pré-Lib)';
    case 'TBD_SULA_LIB3_L1':
      return 'Eliminado Pré-Lib 3ª Fase (L1)';
    case 'TBD_SULA_LIB3_L2':
      return 'Eliminado Pré-Lib 3ª Fase (L2)';
    case 'TBD_SULA_LIB3_L3':
      return 'Eliminado Pré-Lib 3ª Fase (L3)';
    case 'TBD_SULA_LIB3_L4':
      return 'Eliminado Pré-Lib 3ª Fase (L4)';
    case 'TBD_CONCACAF_CHAMP':
      return 'Campeão Copa dos Campeões CONCACAF';
    case 'TBD_CINT_CHAMP':
      return 'Campeão AFC Champions League Elite';
    case 'TBD_CAF_CHAMP':
      return 'Campeão CAF Champions League (África)';
    case 'TBD_OFC_CHAMP':
      return 'Campeão OFC Professional League (Oceania)';
    case 'TBD_INTERCONT_PO':
      return 'Vencedor Playoff África–Ásia–Pacífico';
    case 'TBD_INTERCONT_Q1':
      return 'Vencedor Dérbi das Américas';
    case 'TBD_INTERCONT_Q2':
      return 'Vencedor Copa África–Ásia–Pacífico';
    case 'TBD_INTERCONT_SEMI':
      return 'Vencedor Copa Challenger FIFA';
    case 'TBD_CH_3RD':
      return '3º Colocado (Championship)';
    case 'TBD_CH_4TH':
      return '4º Colocado (Championship)';
    case 'TBD_CH_5TH':
      return '5º Colocado (Championship)';
    case 'TBD_CH_6TH':
      return '6º Colocado (Championship)';
    case 'TBD_CH_7TH':
      return '7º Colocado (Championship)';
    case 'TBD_CH_8TH':
      return '8º Colocado (Championship)';
    case 'TBD_CH_R1_WIN_58':
      return 'Vencedor R1 (5º vs 8º)';
    case 'TBD_CH_R1_WIN_67':
      return 'Vencedor R1 (6º vs 7º)';
    case 'TBD_CH_SEMI_WIN_A':
      return 'Vencedor Semi A (3º vs Venc 6/7)';
    case 'TBD_CH_SEMI_WIN_B':
      return 'Vencedor Semi B (4º vs Venc 5/8)';
    case 'TBD_L1_3RD':
      return '3º Colocado (League One)';
    case 'TBD_L1_4TH':
      return '4º Colocado (League One)';
    case 'TBD_L1_5TH':
      return '5º Colocado (League One)';
    case 'TBD_L1_6TH':
      return '6º Colocado (League One)';
    case 'TBD_L1_WIN1':
      return 'Vencedor Semifinal 1 (3º vs 6º)';
    case 'TBD_L1_WIN2':
      return 'Vencedor Semifinal 2 (4º vs 5º)';
    case 'TBD_L2_4TH':
      return '4º Colocado (League Two)';
    case 'TBD_L2_5TH':
      return '5º Colocado (League Two)';
    case 'TBD_L2_6TH':
      return '6º Colocado (League Two)';
    case 'TBD_L2_7TH':
      return '7º Colocado (League Two)';
    case 'TBD_L2_WIN1':
      return 'Vencedor Semifinal 1 (4º vs 7º)';
    case 'TBD_L2_WIN2':
      return 'Vencedor Semifinal 2 (5º vs 6º)';
    case 'TBD_SB_3RD':
      return '3º Colocado (Série B)';
    case 'TBD_SB_4TH':
      return '4º Colocado (Série B)';
    case 'TBD_SB_5TH':
      return '5º Colocado (Série B)';
    case 'TBD_SB_6TH':
      return '6º Colocado (Série B)';
    case 'TBD_SC_4TH':
      return '4º Colocado (Série C)';
    case 'TBD_SC_5TH':
      return '5º Colocado (Série C)';
    case 'TBD_SC_6TH':
      return '6º Colocado (Série C)';
    case 'TBD_SC_7TH':
      return '7º Colocado (Série C)';
    case 'TBD_SC_WIN1':
      return 'Vencedor Playoff 1 (4º vs 7º)';
    case 'TBD_SC_WIN2':
      return 'Vencedor Playoff 2 (5º vs 6º)';
    case 'TBD_COMMUNITY_SHIELD_PL':
      return 'Campeão Premier League';
    case 'TBD_COMMUNITY_SHIELD_FA':
      return 'Campeão Emirates FA Cup';
    case 'TBD_EFL_SF_W0':
      return 'Vencedor Semifinal 1 (Carabao Cup)';
    case 'TBD_EFL_SF_W1':
      return 'Vencedor Semifinal 2 (Carabao Cup)';
    case 'TBD_FA_SF_W0':
      return 'Vencedor Semifinal 1 (FA Cup em Wembley)';
    case 'TBD_FA_SF_W1':
      return 'Vencedor Semifinal 2 (FA Cup em Wembley)';
    default:
      if (slotId.startsWith('TBD_SULA_PRE1_')) {
        const parts = slotId.split('_');
        const code = parts[3] || '';
        const num = parts[4] || '1';
        const countryMap: Record<string, string> = {
          BOL: 'Bolívia',
          CHI: 'Chile',
          COL: 'Colômbia',
          EQU: 'Equador',
          PAR: 'Paraguai',
          PER: 'Peru',
          URU: 'Uruguai',
          VEN: 'Venezuela',
        };
        return `Vencedor ${countryMap[code] || code} ${num} (1ª Fase)`;
      }
      if (slotId.startsWith('TBD_EFL_R1_W')) {
        return `Vencedor R1 #${parseInt(slotId.replace('TBD_EFL_R1_W', ''), 10) + 1}`;
      }
      if (slotId.startsWith('TBD_EFL_R2_W')) {
        return `Vencedor R2 #${parseInt(slotId.replace('TBD_EFL_R2_W', ''), 10) + 1}`;
      }
      if (slotId.startsWith('TBD_EFL_R3_W')) {
        return `Vencedor R3 #${parseInt(slotId.replace('TBD_EFL_R3_W', ''), 10) + 1}`;
      }
      if (slotId.startsWith('TBD_EFL_R4_W')) {
        return `Vencedor Oitavas #${parseInt(slotId.replace('TBD_EFL_R4_W', ''), 10) + 1}`;
      }
      if (slotId.startsWith('TBD_EFL_QF_W')) {
        return `Vencedor Quartas #${parseInt(slotId.replace('TBD_EFL_QF_W', ''), 10) + 1}`;
      }
      if (slotId.startsWith('TBD_FA_R1_W')) {
        return `Vencedor 1ª Rodada #${parseInt(slotId.replace('TBD_FA_R1_W', ''), 10) + 1}`;
      }
      if (slotId.startsWith('TBD_FA_R2_W')) {
        return `Vencedor 2ª Rodada #${parseInt(slotId.replace('TBD_FA_R2_W', ''), 10) + 1}`;
      }
      if (slotId.startsWith('TBD_FA_R3_W')) {
        return `Vencedor 3ª Rodada #${parseInt(slotId.replace('TBD_FA_R3_W', ''), 10) + 1}`;
      }
      if (slotId.startsWith('TBD_FA_R4_W')) {
        return `Vencedor 4ª Rodada #${parseInt(slotId.replace('TBD_FA_R4_W', ''), 10) + 1}`;
      }
      if (slotId.startsWith('TBD_FA_R5_W')) {
        return `Vencedor Oitavas #${parseInt(slotId.replace('TBD_FA_R5_W', ''), 10) + 1}`;
      }
      if (slotId.startsWith('TBD_FA_QF_W')) {
        return `Vencedor Quartas #${parseInt(slotId.replace('TBD_FA_QF_W', ''), 10) + 1}`;
      }
      if (slotId.startsWith('TBD_CONCACAF_R1_W')) {
        return `Vencedor 1ª Rodada #${parseInt(slotId.replace('TBD_CONCACAF_R1_W', ''), 10) + 1}`;
      }
      if (slotId.startsWith('TBD_CONCACAF_R16_W')) {
        return `Vencedor Oitavas #${parseInt(slotId.replace('TBD_CONCACAF_R16_W', ''), 10) + 1}`;
      }
      if (slotId.startsWith('TBD_CONCACAF_QF_W')) {
        return `Vencedor Quartas #${parseInt(slotId.replace('TBD_CONCACAF_QF_W', ''), 10) + 1}`;
      }
      if (slotId.startsWith('TBD_CONCACAF_SF_W')) {
        return `Vencedor Semifinal #${parseInt(slotId.replace('TBD_CONCACAF_SF_W', ''), 10) + 1}`;
      }
      return 'A definir';
  }
}

/**
 * Returns a view array containing all domestic/SA/EU/WL clubs plus legacy & CONCACAF guest clubs
 * without duplicating entries. NEVER persist guest clubs inside save.clubs.
 */
export function withWorldGuestClubs(clubs: Club[]): Club[] {
  const existingIds = new Set(clubs.map((c) => c.id));
  const missingGuests = ALL_WORLD_GUEST_CLUBS.filter((g) => !existingIds.has(g.id));
  if (missingGuests.length === 0) return clubs;
  return [...clubs, ...missingGuests];
}

/**
 * Strips any guest clubs before saving back to GameSave.clubs so domestic/continental filters remain 100% intact.
 */
export function stripWorldGuestClubs(clubs: Club[]): Club[] {
  return clubs.filter((c) => !WORLD_GUEST_CLUB_IDS.has(c.id));
}

export function pickSeasonWorldRepresentatives(seasonYear: number): {
  defaultEuropeanChampId: string;
  challengerChamp: Club;
} {
  const defaultEuroIds = ['eu_psg', 'eu_rma', 'eu_mci', 'eu_bay'];
  const challengerPool = WORLD_GUEST_CLUBS;

  const euroIdx = Math.abs(seasonYear - 2026) % defaultEuroIds.length;
  const challIdx = Math.abs(seasonYear - 2026) % challengerPool.length;

  return {
    defaultEuropeanChampId: defaultEuroIds[euroIdx] || 'eu_psg',
    challengerChamp: challengerPool[challIdx] || challengerPool[0],
  };
}

/**
 * Generates the official FIFA Intercontinental Cup (Copa Intercontinental da FIFA) 5-match bracket:
 * - 1ª Fase (26/08 — Playoff África–Ásia–Pacífico): Campeão AFC vs Campeão OFC
 * - 2ª Fase (19/09 — Copa África–Ásia–Pacífico): Campeão CAF vs Vencedor Playoff
 * - 2ª Fase (09/12 — Dérbi das Américas · Catar): Campeão CONMEBOL vs Campeão CONCACAF (14:00)
 * - Semifinal (12/12 — Copa Challenger FIFA · Catar): Campeão Copa África–Ásia–Pacífico vs Vencedor Dérbi das Américas (14:00)
 * - Final (16/12 — Estádio Ahmad bin Ali · Catar): Campeão UEFA vs Vencedor Copa Challenger FIFA (13:00)
 *
 * For 2026, includes the exact official participants and completed early-round results:
 * - 26/08/2026: Al-Ahli (KSA) 1–0 Auckland FC (NZL) — Cidade dos Esportes Rei Abdullah (Gidá)
 * - 19/09/2026: Mamelodi Sundowns (RSA) 2–1 Al-Ahli (KSA) — Estádio Loftus Versfeld (Pretória)
 * - 09/12/2026: Palmeiras (BRA) x Toluca (MEX) — Estádio Jassim bin Hamad (Doha / Al-Rayyan), 14:00
 * - 12/12/2026: Mamelodi Sundowns (RSA) x Vencedor Dérbi das Américas — Estádio Jassim bin Hamad, 14:00
 * - 16/12/2026: Paris Saint-Germain (FRA) x Vencedor Copa Challenger — Estádio Ahmad bin Ali, 13:00
 */
/**
 * Alternância anual oficial da FIFA na Copa África–Ásia–Pacífico:
 * - Anos pares (2026, 2028, 2030...): Campeão da AFC recebe o campeão da OFC na 1ª Fase; Campeão da CAF aguarda na 2ª Fase.
 * - Anos ímpares (2027, 2029, 2031...): Campeão da CAF recebe o campeão da OFC na 1ª Fase; Campeão da AFC aguarda na 2ª Fase.
 */
export function isAfcIntercontinentalPhase1Host(seasonYear: number): boolean {
  return seasonYear % 2 === 0;
}

export function generateIntercontinentalFixtures(
  seasonYear: number = 2026,
  knownLibertadoresChampionId?: string,
  knownChampionsLeagueChampionId?: string,
  clubs?: Club[],
  standingsWorldLeagues?: Partial<Record<WorldLeagueId, Standing[]>>,
  knownCopaInternacionalChampionId?: string,
  knownConcacafChampionId?: string,
  knownAfcChampionId?: string,
  knownCafChampionId?: string,
  knownOfcChampionId?: string
): Fixture[] {
  if (seasonYear === 2026) {
    return [
      {
        id: 'intercont_po_2026',
        round: 38,
        competition: 'intercontinental',
        cupPhase: '1ª Fase (Playoff África–Ásia–Pacífico)',
        homeTeamId: 'wl_sau_ahl',
        awayTeamId: 'guest_auckland',
        homeScore: 1,
        awayScore: 0,
        played: true,
        date: '2026-08-26',
        time: '14:00',
        stadiumName: 'Cidade dos Esportes Rei Abdullah (Gidá)',
      },
      {
        id: 'intercont_q2_2026',
        round: 38,
        competition: 'intercontinental',
        cupPhase: '2ª Fase (Copa África–Ásia–Pacífico)',
        homeTeamId: 'guest_mamelodi',
        awayTeamId: 'wl_sau_ahl',
        homeScore: 2,
        awayScore: 1,
        played: true,
        date: '2026-09-19',
        time: '14:00',
        stadiumName: 'Estádio Loftus Versfeld (Pretória)',
      },
      {
        id: 'intercont_q1_2026',
        round: 39,
        competition: 'intercontinental',
        cupPhase: '2ª Fase (Dérbi das Américas)',
        homeTeamId: 'pal',
        awayTeamId: 'wl_mex_tol',
        homeScore: null,
        awayScore: null,
        played: false,
        date: '2026-12-09',
        time: '14:00',
        stadiumName: 'Estádio Jassim bin Hamad (Doha / Al-Rayyan)',
      },
      {
        id: 'intercont_semi_2026',
        round: 39,
        competition: 'intercontinental',
        cupPhase: 'Semifinal (Copa Challenger FIFA)',
        homeTeamId: 'guest_mamelodi',
        awayTeamId: 'TBD_INTERCONT_Q1',
        homeScore: null,
        awayScore: null,
        played: false,
        date: '2026-12-12',
        time: '14:00',
        stadiumName: 'Estádio Jassim bin Hamad (Doha / Al-Rayyan)',
      },
      {
        id: 'intercont_final_2026',
        round: 40,
        competition: 'intercontinental',
        cupPhase: 'Final da Copa Intercontinental FIFA',
        homeTeamId: 'eu_psg',
        awayTeamId: 'TBD_INTERCONT_SEMI',
        homeScore: null,
        awayScore: null,
        played: false,
        date: '2026-12-16',
        time: '13:00',
        stadiumName: 'Estádio Ahmad bin Ali (Al-Rayyan / Doha)',
      },
    ];
  }

  const libChampSlot = knownLibertadoresChampionId || 'TBD_LIB_CHAMP';
  const finalHomeId = knownChampionsLeagueChampionId || 'TBD_UCL_CHAMP';

  const hasFinishedWorldLeagues = Boolean(
    standingsWorldLeagues &&
      Object.values(standingsWorldLeagues).some(
        (tbl) => tbl && tbl.length > 0 && tbl.every((s) => s.played >= 20)
      )
  );

  const qualifiers =
    clubs && hasFinishedWorldLeagues
      ? computeWorldInternationalQualifiers(
          clubs,
          standingsWorldLeagues,
          knownCopaInternacionalChampionId
        )
      : undefined;

  const concacafSlot =
    knownConcacafChampionId || qualifiers?.concacafChampionId || 'TBD_CONCACAF_CHAMP';
  // 6 vagas anuais exclusivas dos campeões continentais (sem Copa Internacional / sem vaga de país-sede)
  const afcSlot =
    knownAfcChampionId || qualifiers?.asiaRussiaChampionId || 'TBD_CINT_CHAMP';
  const cafSlot =
    knownCafChampionId || qualifiers?.africaChampionId || 'TBD_CAF_CHAMP';
  const ofcSlot = knownOfcChampionId || 'TBD_OFC_CHAMP';

  const afcHostsPhase1 = isAfcIntercontinentalPhase1Host(seasonYear);
  const poHomeSlot = afcHostsPhase1 ? afcSlot : cafSlot;
  const q2HomeSlot = afcHostsPhase1 ? cafSlot : afcSlot;

  const clubsById = new Map((clubs || []).map((c) => [c.id, c]));
  const resolveHostStadium = (slotId: string, fallbackConfedLabel: string): string => {
    if (!slotId.toUpperCase().startsWith('TBD')) {
      const club = clubsById.get(slotId);
      if (club?.stadium?.name) return club.stadium.name;
    }
    return `Estádio do Campeão da ${fallbackConfedLabel}`;
  };

  return [
    {
      id: `intercont_po_${seasonYear}`,
      round: 38,
      competition: 'intercontinental',
      cupPhase: '1ª Fase (Copa África–Ásia–Pacífico · Jogo 1)',
      homeTeamId: poHomeSlot,
      awayTeamId: ofcSlot,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-08-26`,
      time: '14:00',
      stadiumName: resolveHostStadium(poHomeSlot, afcHostsPhase1 ? 'AFC' : 'CAF'),
    },
    {
      id: `intercont_q2_${seasonYear}`,
      round: 38,
      competition: 'intercontinental',
      cupPhase: '2ª Fase (Copa África–Ásia–Pacífico · Jogo 2)',
      homeTeamId: q2HomeSlot,
      awayTeamId: 'TBD_INTERCONT_PO',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-09-19`,
      time: '14:00',
      stadiumName: resolveHostStadium(q2HomeSlot, afcHostsPhase1 ? 'CAF' : 'AFC'),
    },
    {
      id: `intercont_q1_${seasonYear}`,
      round: 39,
      competition: 'intercontinental',
      cupPhase: '2ª Fase (Dérbi das Américas)',
      homeTeamId: libChampSlot,
      awayTeamId: concacafSlot,
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-12-09`,
      time: '14:00',
      stadiumName: 'Estádio Jassim bin Hamad (Doha / Al-Rayyan)',
    },
    {
      id: `intercont_semi_${seasonYear}`,
      round: 39,
      competition: 'intercontinental',
      cupPhase: '3ª Fase (Copa Challenger FIFA)',
      homeTeamId: 'TBD_INTERCONT_Q2',
      awayTeamId: 'TBD_INTERCONT_Q1',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-12-12`,
      time: '14:00',
      stadiumName: 'Estádio Jassim bin Hamad (Doha / Al-Rayyan)',
    },
    {
      id: `intercont_final_${seasonYear}`,
      round: 40,
      competition: 'intercontinental',
      cupPhase: 'Final da Copa Intercontinental FIFA',
      homeTeamId: finalHomeId,
      awayTeamId: 'TBD_INTERCONT_SEMI',
      homeScore: null,
      awayScore: null,
      played: false,
      date: `${seasonYear}-12-16`,
      time: '13:00',
      stadiumName: 'Estádio Ahmad bin Ali (Al-Rayyan / Doha)',
    },
  ];
}

