import type { DetailedRole } from '../types/game';

export type SwedenCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface SwedenCopaExtraClubData {
  id: string;
  name: string;
  shortName: string;
  reputation: number;
  primaryColor: string;
  stadiumName: string;
  managerName: string;
  tierLevel: 2;
  players: SwedenCopaExtraPlayerTuple[];
}

interface SwedenCopaExtraClubSeed {
  id: string;
  name: string;
  shortName: string;
  reputation: number;
  primaryColor: string;
  stadiumName: string;
  managerName: string;
  tierLevel: 2;
  baseOvr: number;
}

const SWEDISH_FIRST_NAMES = [
  'Adam', 'Albin', 'Alexander', 'Alfred', 'Anders', 'Anton', 'Arvid', 'August',
  'Axel', 'Benjamin', 'Carl', 'Casper', 'Christian', 'Daniel', 'David', 'Elias',
  'Emil', 'Erik', 'Filip', 'Fredrik', 'Gabriel', 'Gustav', 'Hampus', 'Henrik',
  'Hugo', 'Isak', 'Jacob', 'Jesper', 'Joakim', 'Johan', 'Joel', 'Jonathan',
  'Karl', 'Kasper', 'Kevin', 'Kristoffer', 'Leo', 'Liam', 'Linus', 'Lucas',
  'Ludvig', 'Magnus', 'Malte', 'Marcus', 'Martin', 'Mattias', 'Max', 'Melker',
  'Mikael', 'Niklas', 'Nils', 'Noah', 'Oliver', 'Olle', 'Oscar', 'Oskar',
  'Patrik', 'Philip', 'Pontus', 'Rasmus', 'Robin', 'Samuel', 'Sebastian',
  'Simon', 'Stefan', 'Theo', 'Tobias', 'Victor', 'Viktor', 'Ville', 'William',
];

const SWEDISH_LAST_NAMES = [
  'Åberg', 'Åkesson', 'Andersson', 'Arvidsson', 'Axelsson', 'Backman', 'Bengtsson',
  'Berg', 'Berggren', 'Berglund', 'Bergman', 'Bergström', 'Björk', 'Björklund',
  'Blom', 'Blomqvist', 'Carlsson', 'Dahl', 'Dahlberg', 'Danielsson', 'Eklund',
  'Ekström', 'Eliasson', 'Engström', 'Eriksson', 'Falk', 'Forsberg', 'Fransson',
  'Fredriksson', 'Granath', 'Gunnarsson', 'Gustafsson', 'Håkansson', 'Hallberg',
  'Hammar', 'Hansson', 'Hedlund', 'Hellström', 'Henriksson', 'Hermansson', 'Holm',
  'Holmberg', 'Holmgren', 'Isaksson', 'Jakobsson', 'Jansson', 'Johansson',
  'Jonsson', 'Karlsson', 'Larsson', 'Lind', 'Lindberg', 'Lindgren', 'Lindholm',
  'Lindqvist', 'Lindström', 'Löfgren', 'Lund', 'Lundberg', 'Lundgren', 'Lundin',
  'Lundqvist', 'Magnusson', 'Månsson', 'Martinsson', 'Mattsson', 'Nilsson',
  'Norberg', 'Nordin', 'Nordström', 'Norén', 'Nyberg', 'Nyman', 'Nyström',
  'Ohlsson', 'Olofsson', 'Olsson', 'Öberg', 'Östlund', 'Persson', 'Pettersson',
  'Samuelsson', 'Sandberg', 'Sandström', 'Sjöberg', 'Sjögren', 'Söderberg',
  'Söderlund', 'Söderström', 'Ström', 'Strömberg', 'Sundberg', 'Sundqvist',
  'Sundström', 'Svensson', 'Viklund', 'Wallin', 'Westerberg', 'Wikström',
];

const SQUAD_TEMPLATE: ReadonlyArray<{
  role: DetailedRole;
  ovrOffset: number;
  baseAge: number;
  shirt: number;
}> = [
  // Goleiros (2)
  { role: 'GOL', ovrOffset: 1, baseAge: 28, shirt: 1 },
  { role: 'GOL', ovrOffset: -2, baseAge: 22, shirt: 12 },
  // Zagueiros (4)
  { role: 'ZAG', ovrOffset: 2, baseAge: 28, shirt: 4 },
  { role: 'ZAG', ovrOffset: 1, baseAge: 25, shirt: 5 },
  { role: 'ZAG', ovrOffset: -1, baseAge: 23, shirt: 15 },
  { role: 'ZAG', ovrOffset: -2, baseAge: 20, shirt: 24 },
  // Laterais (4)
  { role: 'LAT', ovrOffset: 1, baseAge: 26, shirt: 2 },
  { role: 'LAT', ovrOffset: -2, baseAge: 22, shirt: 14 },
  { role: 'LAT', ovrOffset: 1, baseAge: 25, shirt: 3 },
  { role: 'LAT', ovrOffset: -2, baseAge: 21, shirt: 18 },
  // Meio-campo (7)
  { role: 'VOL', ovrOffset: 2, baseAge: 27, shirt: 6 },
  { role: 'VOL', ovrOffset: 0, baseAge: 24, shirt: 16 },
  { role: 'VOL', ovrOffset: -2, baseAge: 21, shirt: 21 },
  { role: 'MEI', ovrOffset: 2, baseAge: 26, shirt: 8 },
  { role: 'MEI', ovrOffset: 0, baseAge: 23, shirt: 13 },
  { role: 'MEI', ovrOffset: 2, baseAge: 25, shirt: 10 },
  { role: 'MEI', ovrOffset: -1, baseAge: 22, shirt: 20 },
  // Ataque (5)
  { role: 'ATA', ovrOffset: 1, baseAge: 25, shirt: 7 },
  { role: 'ATA', ovrOffset: 1, baseAge: 24, shirt: 11 },
  { role: 'ATA', ovrOffset: -2, baseAge: 20, shirt: 17 },
  { role: 'ATA', ovrOffset: 2, baseAge: 27, shirt: 9 },
  { role: 'ATA', ovrOffset: -1, baseAge: 23, shirt: 19 },
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function generateSwedishSquad(
  clubId: string,
  baseOvr: number
): SwedenCopaExtraPlayerTuple[] {
  let seed = hashString(clubId) || 911;
  const nextRand = (): number => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const usedNames = new Set<string>();
  return SQUAD_TEMPLATE.map((slot) => {
    let fullName = '';
    for (let attempt = 0; attempt < 25; attempt++) {
      const fn = SWEDISH_FIRST_NAMES[Math.floor(nextRand() * SWEDISH_FIRST_NAMES.length)];
      const ln = SWEDISH_LAST_NAMES[Math.floor(nextRand() * SWEDISH_LAST_NAMES.length)];
      const candidate = `${fn} ${ln}`;
      if (!usedNames.has(candidate)) {
        fullName = candidate;
        usedNames.add(candidate);
        break;
      }
    }
    if (!fullName) {
      fullName = `Oskar Lindqvist ${slot.shirt}`;
    }
    const jitter = Math.floor(nextRand() * 3) - 1;
    const ovr = Math.max(56, Math.min(73, baseOvr + slot.ovrOffset + jitter));
    const age = Math.max(18, Math.min(35, slot.baseAge + Math.floor(nextRand() * 3) - 1));
    return [fullName, slot.role, ovr, age, slot.shirt, 'Suécia'];
  });
}

// 16 clubes suecos da Superettan (2ª Divisão) exclusivos da Copa da Suécia (Svenska Cupen — 32 clubes)
const SWEDEN_COPA_EXTRA_SEEDS: SwedenCopaExtraClubSeed[] = [
  {
    id: 'eu_swe2_norrkoping',
    name: 'IFK Norrköping',
    shortName: 'NOR',
    reputation: 3,
    primaryColor: '#1d4ed8',
    stadiumName: 'Platinumcars Arena (Norrköping)',
    managerName: 'Andreas Alm',
    tierLevel: 2,
    baseOvr: 67,
  },
  {
    id: 'eu_swe2_falkenberg',
    name: 'Falkenbergs FF',
    shortName: 'FFF',
    reputation: 2,
    primaryColor: '#eab308',
    stadiumName: 'Falcon Alkoholfri Arena (Falkenberg)',
    managerName: 'Christoffer Andersson',
    tierLevel: 2,
    baseOvr: 64,
  },
  {
    id: 'eu_swe2_varberg',
    name: 'Varbergs BoIS',
    shortName: 'VAR',
    reputation: 2,
    primaryColor: '#15803d',
    stadiumName: 'Påskbergsvallen (Varberg)',
    managerName: 'Roar Hansen',
    tierLevel: 2,
    baseOvr: 64,
  },
  {
    id: 'eu_swe2_ostersund',
    name: 'Östersunds FK',
    shortName: 'ÖFK',
    reputation: 2,
    primaryColor: '#dc2626',
    stadiumName: 'Jämtkraft Arena (Östersund)',
    managerName: 'Kiarash Livani',
    tierLevel: 2,
    baseOvr: 64,
  },
  {
    id: 'eu_swe2_landskrona',
    name: 'Landskrona BoIS',
    shortName: 'LBO',
    reputation: 2,
    primaryColor: '#18181b',
    stadiumName: 'Landskrona IP (Landskrona)',
    managerName: 'Max Mölder',
    tierLevel: 2,
    baseOvr: 66,
  },
  {
    id: 'eu_swe2_oddevold',
    name: 'IK Oddevold',
    shortName: 'ODD',
    reputation: 2,
    primaryColor: '#2563eb',
    stadiumName: 'Rimnersvallen (Uddevalla)',
    managerName: 'Rikard Nilsson',
    tierLevel: 2,
    baseOvr: 63,
  },
  {
    id: 'eu_swe2_oster',
    name: 'Östers IF',
    shortName: 'ÖIF',
    reputation: 3,
    primaryColor: '#b91c1c',
    stadiumName: 'Spiris Arena (Växjö)',
    managerName: 'Martin Foyston',
    tierLevel: 2,
    baseOvr: 67,
  },
  {
    id: 'eu_swe2_sandviken',
    name: 'Sandvikens IF',
    shortName: 'SIF',
    reputation: 2,
    primaryColor: '#dc2626',
    stadiumName: 'Jernvallen (Sandviken)',
    managerName: 'Eldar Abdulic',
    tierLevel: 2,
    baseOvr: 64,
  },
  {
    id: 'eu_swe2_nordic_united',
    name: 'Nordic United FC',
    shortName: 'NUF',
    reputation: 2,
    primaryColor: '#0284c7',
    stadiumName: 'Södertälje Fotbollsarena (Södertälje)',
    managerName: 'Rebaz Hassan',
    tierLevel: 2,
    baseOvr: 63,
  },
  {
    id: 'eu_swe2_varnamo',
    name: 'IFK Värnamo',
    shortName: 'VÄR',
    reputation: 3,
    primaryColor: '#1d4ed8',
    stadiumName: 'Finnvedsvallen (Värnamo)',
    managerName: 'Ferran Sibila',
    tierLevel: 2,
    baseOvr: 66,
  },
  {
    id: 'eu_swe2_helsingborg',
    name: 'Helsingborgs IF',
    shortName: 'HIF',
    reputation: 3,
    primaryColor: '#dc2626',
    stadiumName: 'Olympia (Helsingborg)',
    managerName: 'Klebér Saarenpää',
    tierLevel: 2,
    baseOvr: 66,
  },
  {
    id: 'eu_swe2_ljungskile',
    name: 'Ljungskile SK',
    shortName: 'LSK',
    reputation: 2,
    primaryColor: '#16a34a',
    stadiumName: 'Skarsjövallen (Ljungskile)',
    managerName: 'Joakim Jensen',
    tierLevel: 2,
    baseOvr: 62,
  },
  {
    id: 'eu_swe2_orebro',
    name: 'Örebro SK',
    shortName: 'ÖSK',
    reputation: 3,
    primaryColor: '#111827',
    stadiumName: 'Behrn Arena (Örebro)',
    managerName: 'Christian Järdler',
    tierLevel: 2,
    baseOvr: 65,
  },
  {
    id: 'eu_swe2_norrby',
    name: 'Norrby IF',
    shortName: 'NIF',
    reputation: 2,
    primaryColor: '#1e40af',
    stadiumName: 'Borås Arena (Borås)',
    managerName: 'Tobias Linderoth',
    tierLevel: 2,
    baseOvr: 62,
  },
  {
    id: 'eu_swe2_brage',
    name: 'IK Brage',
    shortName: 'BRA',
    reputation: 2,
    primaryColor: '#15803d',
    stadiumName: 'Borlänge Energi Arena (Borlänge)',
    managerName: 'Janne Mian',
    tierLevel: 2,
    baseOvr: 64,
  },
  {
    id: 'eu_swe2_sundsvall',
    name: 'GIF Sundsvall',
    shortName: 'GIF',
    reputation: 2,
    primaryColor: '#1e3a8a',
    stadiumName: 'NP3 Arena (Sundsvall)',
    managerName: 'Erol Ates',
    tierLevel: 2,
    baseOvr: 65,
  },
];

export const SWEDEN_COPA_EXTRA_2026: SwedenCopaExtraClubData[] = SWEDEN_COPA_EXTRA_SEEDS.map(
  (seed) => ({
    id: seed.id,
    name: seed.name,
    shortName: seed.shortName,
    reputation: seed.reputation,
    primaryColor: seed.primaryColor,
    stadiumName: seed.stadiumName,
    managerName: seed.managerName,
    tierLevel: seed.tierLevel,
    players: generateSwedishSquad(seed.id, seed.baseOvr),
  })
);
