import { Club, DetailedRole, Player, Position } from '../types/game';
import { getVerifiedClubCrestUrl } from './clubCrestsCatalog';

function getPosFromRole(role: DetailedRole): Position {
  if (role === 'GOL') return 'GK';
  if (role === 'ZAG' || role === 'LAT') return 'DF';
  if (role === 'VOL' || role === 'MEI') return 'MF';
  return 'FW';
}

function makeOfcSquad(
  clubId: string,
  country: string,
  seed: number,
  baseOvr: number
): Player[] {
  const firstNames = [
    'Liam', 'Noah', 'Oliver', 'Ryan', 'Logan', 'Lucas', 'Ethan', 'Jack',
    'Tevita', 'Ratu', 'Jese', 'Kolinio', 'Micah', 'Raphael', 'Gagame', 'Alwin',
    'Matiu', 'Arii', 'Taimana', 'Jean', 'Cédric', 'Patrick', 'Raymond', 'Daniel',
  ];
  const lastNames = [
    'Tawake', 'Waqa', 'Krishna', 'Kaltak', 'Kau', 'Lea\'alafa', 'Feni', 'Tama',
    'Vero', 'Gunemba', 'Komolong', 'Kepo', 'Tehau', 'Tinirauarii', 'Bourebare', 'Hmae',
    'Smith', 'Brown', 'Taylor', 'Wilson', 'Clark', 'Tonga', 'Moli', 'Sione',
  ];
  const roles: Array<[DetailedRole, number, number]> = [
    ['GOL', 0, 1], ['GOL', -3, 21],
    ['ZAG', 1, 4], ['ZAG', 0, 5], ['ZAG', -1, 6], ['ZAG', -2, 15],
    ['LAT', 0, 2], ['LAT', 0, 3], ['LAT', -2, 14],
    ['VOL', 1, 8], ['VOL', 0, 16], ['VOL', -2, 20],
    ['MEI', 1, 10], ['MEI', 0, 18], ['MEI', -1, 24],
    ['ATA', 1, 9], ['ATA', 0, 7], ['ATA', 0, 11], ['ATA', -1, 17],
  ];

  return roles.map(([role, delta, shirt], idx) => {
    const fn = firstNames[(seed * 5 + idx * 3) % firstNames.length];
    const ln = lastNames[(seed * 7 + idx * 11) % lastNames.length];
    const overall = Math.max(52, Math.min(72, baseOvr + delta));
    const age = 20 + ((seed * 3 + idx * 2) % 12);
    return {
      id: `${clubId}_p${idx + 1}`,
      name: `${fn} ${ln}`,
      position: getPosFromRole(role),
      detailedRole: role,
      overall,
      potential: Math.min(78, overall + 3),
      age,
      nationality: country,
      squadNumber: shirt,
      condition: 98,
      morale: 'Excelente',
      wage: Math.round(overall * 2500),
      marketValue: Math.round(overall * 120000),
      contractYears: 2,
      preferredFoot: idx % 3 === 0 ? 'Canhoto' : 'Destro',
      specialSkill: idx < 3 ? 'Destaque Oceânico' : 'Titular Regular',
      matches: 0,
      goals: 0,
      assists: 0,
      ratingAverage: 6.5,
      yellowCards: 0,
      redCards: 0,
      isSuspended: false,
      injuryWeeks: 0,
      isStarter: idx < 11,
      isSubstitute: idx >= 11 && idx < 18,
    };
  });
}

function makeOfcGuestClub(params: {
  id: string;
  name: string;
  shortName: string;
  initials: string;
  country: string;
  reputation: number;
  primaryColor: string;
  secondaryColor: string;
  stadiumName: string;
  capacity: number;
  managerName: string;
  baseOvr: number;
  seed: number;
}): Club {
  const squad = makeOfcSquad(params.id, params.country, params.seed, params.baseOvr);
  return {
    id: params.id,
    name: params.name,
    shortName: params.shortName,
    initials: params.initials,
    division: 'WL',
    country: params.country,
    state: 'OFC',
    reputation: params.reputation,
    primaryColor: params.primaryColor,
    secondaryColor: params.secondaryColor,
    textColor: '#ffffff',
    logoUrl: getVerifiedClubCrestUrl(params.id),
    stadium: {
      name: params.stadiumName,
      capacity: params.capacity,
      level: 2,
      pitchQuality: 80,
      ticketPrice: 20,
    },
    managerName: params.managerName,
    budget: 2_500_000,
    squad,
    formation: '4-3-3',
    captainId: squad[2]?.id,
    tactics: {
      mentality: 'balanced',
      pressing: 'medium',
      passingStyle: 'mixed',
      tempo: 'normal',
      defensiveLine: 'normal',
      width: 'normal',
      attackingFocus: 'mixed',
      marking: 'zonal',
      offsideTrap: false,
      counterAttack: false,
      timeWasting: false,
    },
    staff: [],
    facilities: {
      training: 2,
      youth: 2,
      medical: 2,
      scouting: 2,
      commercial: 2,
      stadium: 2,
    },
    history: [],
    finances: {
      balance: 2_500_000,
      wageBudget: 250_000,
      transferBudget: 1_500_000,
      weeklyIncome: 120_000,
      weeklyExpenses: 95_000,
      debt: 0,
      sponsors: [],
    },
    isGuestClub: true,
    isWorldGuest: true,
  } as unknown as Club;
}

/**
 * 15 clubes convidados exclusivos da Liga dos Campeões da Oceania (OFC Champions League).
 * Auckland FC já existe na A-League Men ('wl_aus_auk') e é reutilizado sem duplicação,
 * totalizando exatamente 16 participantes.
 */
export const OFC_GUEST_CLUBS: Club[] = [
  makeOfcGuestClub({
    id: 'ofc_south_island',
    name: 'South Island United',
    shortName: 'South Island Utd',
    initials: 'SIU',
    country: 'Nova Zelândia',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#111827',
    stadiumName: 'Orangetheory Stadium',
    capacity: 18000,
    managerName: 'Paul Ifill',
    baseOvr: 63,
    seed: 1,
  }),
  makeOfcGuestClub({
    id: 'ofc_south_melbourne',
    name: 'South Melbourne FC',
    shortName: 'South Melbourne',
    initials: 'SMF',
    country: 'Austrália',
    reputation: 3,
    primaryColor: '#1e3a8a',
    secondaryColor: '#ffffff',
    stadiumName: 'Lakeside Stadium',
    capacity: 12000,
    managerName: 'Esteban Quintas',
    baseOvr: 65,
    seed: 2,
  }),
  makeOfcGuestClub({
    id: 'ofc_png_hekari',
    name: 'PNG Hekari FC',
    shortName: 'Hekari Utd',
    initials: 'HEK',
    country: 'Papua-Nova Guiné',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#111827',
    stadiumName: 'PNG Football Stadium',
    capacity: 14800,
    managerName: 'Jerry Allen',
    baseOvr: 62,
    seed: 3,
  }),
  makeOfcGuestClub({
    id: 'ofc_bula',
    name: 'Bula FC',
    shortName: 'Bula FC',
    initials: 'BUL',
    country: 'Fiji',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#facc15',
    stadiumName: 'HFC Bank Stadium',
    capacity: 15000,
    managerName: 'Marika Rodu',
    baseOvr: 60,
    seed: 4,
  }),
  makeOfcGuestClub({
    id: 'ofc_solomon_kings',
    name: 'Solomon Kings FC',
    shortName: 'Solomon Kings',
    initials: 'SKF',
    country: 'Ilhas Salomão',
    reputation: 2,
    primaryColor: '#facc15',
    secondaryColor: '#15803d',
    stadiumName: 'Lawson Tama Stadium',
    capacity: 25000,
    managerName: 'Batram Suri',
    baseOvr: 60,
    seed: 5,
  }),
  makeOfcGuestClub({
    id: 'ofc_tahiti_united',
    name: 'Tahiti United',
    shortName: 'Tahiti Utd',
    initials: 'TAH',
    country: 'Taiti',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Pater',
    capacity: 11700,
    managerName: 'Samuel Garcia',
    baseOvr: 61,
    seed: 6,
  }),
  makeOfcGuestClub({
    id: 'ofc_vanuatu_united',
    name: 'Vanuatu United FC',
    shortName: 'Vanuatu Utd',
    initials: 'VAN',
    country: 'Vanuatu',
    reputation: 2,
    primaryColor: '#15803d',
    secondaryColor: '#facc15',
    stadiumName: 'VFF Freshwater Stadium',
    capacity: 6500,
    managerName: 'Emerson Alcântara',
    baseOvr: 59,
    seed: 7,
  }),
  makeOfcGuestClub({
    id: 'ofc_central_coast',
    name: 'Central Coast FC',
    shortName: 'Central Coast (SLB)',
    initials: 'CCF',
    country: 'Ilhas Salomão',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#1e3a8a',
    stadiumName: 'National Stadium (Honiara)',
    capacity: 10000,
    managerName: 'Jacob Moli',
    baseOvr: 60,
    seed: 8,
  }),
  makeOfcGuestClub({
    id: 'ofc_as_venus',
    name: 'AS Vénus',
    shortName: 'AS Vénus',
    initials: 'VEN',
    country: 'Taiti',
    reputation: 2,
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    stadiumName: 'Stade Municipal de Mahina',
    capacity: 3000,
    managerName: 'Samuel Garcia',
    baseOvr: 61,
    seed: 9,
  }),
  makeOfcGuestClub({
    id: 'ofc_tiga_sport',
    name: 'AS Tiga Sport',
    shortName: 'AS Tiga Sport',
    initials: 'TIG',
    country: 'Nova Caledônia',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    stadiumName: 'Stade Numa-Daly',
    capacity: 10000,
    managerName: 'Leonardo López',
    baseOvr: 61,
    seed: 10,
  }),
  makeOfcGuestClub({
    id: 'ofc_rewa',
    name: 'Rewa FC',
    shortName: 'Rewa FC',
    initials: 'REW',
    country: 'Fiji',
    reputation: 2,
    primaryColor: '#dc2626',
    secondaryColor: '#111827',
    stadiumName: 'Ratu Cakobau Park',
    capacity: 8000,
    managerName: 'Rodeck Singh',
    baseOvr: 60,
    seed: 11,
  }),
  makeOfcGuestClub({
    id: 'ofc_lae_city',
    name: 'Lae City FC',
    shortName: 'Lae City',
    initials: 'LAE',
    country: 'Papua-Nova Guiné',
    reputation: 2,
    primaryColor: '#1e3a8a',
    secondaryColor: '#facc15',
    stadiumName: 'Sir Ignatius Kilage Stadium',
    capacity: 15000,
    managerName: 'Bob Morris',
    baseOvr: 61,
    seed: 12,
  }),
  makeOfcGuestClub({
    id: 'ofc_abm_galaxy',
    name: 'ABM Galaxy FC',
    shortName: 'ABM Galaxy',
    initials: 'GAL',
    country: 'Vanuatu',
    reputation: 2,
    primaryColor: '#0284c7',
    secondaryColor: '#111827',
    stadiumName: 'Korman Stadium',
    capacity: 10000,
    managerName: 'Jean-Robert Yelou',
    baseOvr: 59,
    seed: 13,
  }),
  makeOfcGuestClub({
    id: 'ofc_tupapa',
    name: 'Tupapa Maraerenga FC',
    shortName: 'Tupapa',
    initials: 'TUP',
    country: 'Ilhas Cook',
    reputation: 1,
    primaryColor: '#111827',
    secondaryColor: '#facc15',
    stadiumName: 'CIFA Academy Field',
    capacity: 3000,
    managerName: 'Anthony Samuela',
    baseOvr: 57,
    seed: 14,
  }),
  makeOfcGuestClub({
    id: 'ofc_vaipuna',
    name: 'Vaipuna SC',
    shortName: 'Vaipuna SC',
    initials: 'VAI',
    country: 'Samoa',
    reputation: 1,
    primaryColor: '#15803d',
    secondaryColor: '#dc2626',
    stadiumName: 'National Soccer Stadium (Apia)',
    capacity: 3500,
    managerName: 'Valerio Raccuglia',
    baseOvr: 57,
    seed: 15,
  }),
];

/**
 * Os 16 participantes oficiais da Liga dos Campeões da Oceania (OFC Champions League).
 * Auckland FC é reutilizado diretamente da A-League Men ('wl_aus_auk').
 */
export const OFC_CHAMPIONS_CLUB_IDS: string[] = [
  'wl_aus_auk',
  'ofc_south_island',
  'ofc_south_melbourne',
  'ofc_png_hekari',
  'ofc_bula',
  'ofc_solomon_kings',
  'ofc_tahiti_united',
  'ofc_vanuatu_united',
  'ofc_central_coast',
  'ofc_as_venus',
  'ofc_tiga_sport',
  'ofc_rewa',
  'ofc_lae_city',
  'ofc_abm_galaxy',
  'ofc_tupapa',
  'ofc_vaipuna',
];
