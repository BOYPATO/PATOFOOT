import type { DetailedRole } from '../types/game';

export type NorwayCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface NorwayCopaExtraClubData {
  id: string;
  name: string;
  shortName: string;
  reputation: number;
  primaryColor: string;
  stadiumName: string;
  managerName: string;
  tierLevel: 2;
  players: NorwayCopaExtraPlayerTuple[];
}

interface NorwayCopaExtraClubSeed {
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

const NORWEGIAN_FIRST_NAMES = [
  'Aksel', 'Alexander', 'Anders', 'Andreas', 'Birk', 'Christian', 'Daniel',
  'Eirik', 'Emil', 'Erik', 'Erlend', 'Espen', 'Filip', 'Fredrik', 'Håkon',
  'Halldor', 'Henrik', 'Herman', 'Isak', 'Jakob', 'Jens', 'Joachim', 'Jonas',
  'Jostein', 'Kasper', 'Kristian', 'Kristoffer', 'Lars', 'Lukas', 'Mads',
  'Magnus', 'Markus', 'Martin', 'Mathias', 'Mats', 'Mikkel', 'Morten', 'Niklas',
  'Noah', 'Odin', 'Ola', 'Ole', 'Oliver', 'Oskar', 'Pål', 'Patrick', 'Peder',
  'Petter', 'Sander', 'Sebastian', 'Simen', 'Sivert', 'Sondre', 'Stian',
  'Thomas', 'Tobias', 'Tor', 'Ulrik', 'Vebjørn', 'Vegard', 'Vetle', 'Viktor',
];

const NORWEGIAN_LAST_NAMES = [
  'Aas', 'Amundsen', 'Andersen', 'Andreassen', 'Antonsen', 'Arnesen', 'Bakke',
  'Bakken', 'Berg', 'Berge', 'Berntsen', 'Birkeland', 'Bjørnstad', 'Bø',
  'Bøe', 'Brevik', 'Bråthen', 'Christensen', 'Dahl', 'Danielsen', 'Edvardsen',
  'Eide', 'Eliassen', 'Ellingsen', 'Engebretsen', 'Eriksen', 'Evensen', 'Fjeld',
  'Foss', 'Fossum', 'Fredriksen', 'Gulbrandsen', 'Gundersen', 'Hagen', 'Halvorsen',
  'Hammer', 'Hansen', 'Hauge', 'Haugen', 'Haugland', 'Henriksen', 'Holm',
  'Holmen', 'Hovden', 'Iversen', 'Jacobsen', 'Jakobsen', 'Jensen', 'Jørgensen',
  'Johansen', 'Johnsen', 'Karlsen', 'Knudsen', 'Knutsen', 'Kolstad', 'Kristensen',
  'Kristiansen', 'Larsen', 'Lie', 'Lien', 'Lind', 'Løvlie', 'Lund', 'Lunde',
  'Madsen', 'Martinsen', 'Mathisen', 'Mikkelsen', 'Moen', 'Myhre', 'Nilsen',
  'Nygård', 'Nystrøm', 'Olsen', 'Ødegård', 'Østby', 'Paulsen', 'Pedersen',
  'Pettersen', 'Rasmussen', 'Ruud', 'Sæther', 'Sand', 'Sandvik', 'Simonsen',
  'Sivertsen', 'Solberg', 'Solheim', 'Sørensen', 'Stenberg', 'Strand', 'Strøm',
  'Svendsen', 'Syversen', 'Tangen', 'Thomassen', 'Thorsen', 'Tveit', 'Vik', 'Viken',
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

function generateNorwegianSquad(
  clubId: string,
  baseOvr: number
): NorwayCopaExtraPlayerTuple[] {
  let seed = hashString(clubId) || 829;
  const nextRand = (): number => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const usedNames = new Set<string>();
  return SQUAD_TEMPLATE.map((slot) => {
    let fullName = '';
    for (let attempt = 0; attempt < 25; attempt++) {
      const fn = NORWEGIAN_FIRST_NAMES[Math.floor(nextRand() * NORWEGIAN_FIRST_NAMES.length)];
      const ln = NORWEGIAN_LAST_NAMES[Math.floor(nextRand() * NORWEGIAN_LAST_NAMES.length)];
      const candidate = `${fn} ${ln}`;
      if (!usedNames.has(candidate)) {
        fullName = candidate;
        usedNames.add(candidate);
        break;
      }
    }
    if (!fullName) {
      fullName = `Henrik Solberg ${slot.shirt}`;
    }
    const jitter = Math.floor(nextRand() * 3) - 1;
    const ovr = Math.max(56, Math.min(73, baseOvr + slot.ovrOffset + jitter));
    const age = Math.max(18, Math.min(35, slot.baseAge + Math.floor(nextRand() * 3) - 1));
    return [fullName, slot.role, ovr, age, slot.shirt, 'Noruega'];
  });
}

// 16 clubes noruegueses da OBOS-ligaen (2ª Divisão) exclusivos da Copa da Noruega (NM Cupen — 32 clubes)
const NORWAY_COPA_EXTRA_SEEDS: NorwayCopaExtraClubSeed[] = [
  {
    id: 'eu_nor2_asane',
    name: 'Åsane',
    shortName: 'ÅSA',
    reputation: 2,
    primaryColor: '#f97316',
    stadiumName: 'Åsane Arena (Bergen)',
    managerName: 'Eirik Bakke',
    tierLevel: 2,
    baseOvr: 63,
  },
  {
    id: 'eu_nor2_bryne',
    name: 'Bryne',
    shortName: 'BRY',
    reputation: 2,
    primaryColor: '#dc2626',
    stadiumName: 'Bryne Stadion (Bryne)',
    managerName: 'Kevin Knappen',
    tierLevel: 2,
    baseOvr: 66,
  },
  {
    id: 'eu_nor2_egersund',
    name: 'Egersund',
    shortName: 'EIK',
    reputation: 2,
    primaryColor: '#eab308',
    stadiumName: 'B&G Parken (Egersund)',
    managerName: 'Endre Eide',
    tierLevel: 2,
    baseOvr: 65,
  },
  {
    id: 'eu_nor2_haugesund',
    name: 'FK Haugesund',
    shortName: 'FKH',
    reputation: 3,
    primaryColor: '#1e3a8a',
    stadiumName: 'Haugesund Sparebank Arena',
    managerName: 'Sancheev Manoharan',
    tierLevel: 2,
    baseOvr: 67,
  },
  {
    id: 'eu_nor2_hodd',
    name: 'Hødd',
    shortName: 'HØD',
    reputation: 2,
    primaryColor: '#2563eb',
    stadiumName: 'Høddvoll Stadion (Ulsteinvik)',
    managerName: 'Marius Bøe',
    tierLevel: 2,
    baseOvr: 63,
  },
  {
    id: 'eu_nor2_kongsvinger',
    name: 'Kongsvinger',
    shortName: 'KIL',
    reputation: 2,
    primaryColor: '#b91c1c',
    stadiumName: 'Gjemselund Stadion (Kongsvinger)',
    managerName: 'Johan Wennberg',
    tierLevel: 2,
    baseOvr: 65,
  },
  {
    id: 'eu_nor2_lyn',
    name: 'Lyn',
    shortName: 'LYN',
    reputation: 3,
    primaryColor: '#dc2626',
    stadiumName: 'Bislett Stadion (Oslo)',
    managerName: 'Jan Halvor Halvorsen',
    tierLevel: 2,
    baseOvr: 66,
  },
  {
    id: 'eu_nor2_moss',
    name: 'Moss',
    shortName: 'MFK',
    reputation: 2,
    primaryColor: '#ca8a04',
    stadiumName: 'Melløs Stadion (Moss)',
    managerName: 'Ole Martin Nesselquist',
    tierLevel: 2,
    baseOvr: 65,
  },
  {
    id: 'eu_nor2_odd',
    name: 'Odd',
    shortName: 'ODD',
    reputation: 3,
    primaryColor: '#1e293b',
    stadiumName: 'Skagerak Arena (Skien)',
    managerName: 'Knut Rønningene',
    tierLevel: 2,
    baseOvr: 67,
  },
  {
    id: 'eu_nor2_ranheim',
    name: 'Ranheim',
    shortName: 'RAN',
    reputation: 2,
    primaryColor: '#1d4ed8',
    stadiumName: 'EXTRA Arena (Trondheim)',
    managerName: 'Kåre Ingebrigtsen',
    tierLevel: 2,
    baseOvr: 64,
  },
  {
    id: 'eu_nor2_raufoss',
    name: 'Raufoss',
    shortName: 'RAU',
    reputation: 2,
    primaryColor: '#facc15',
    stadiumName: 'NAMMO Stadion (Raufoss)',
    managerName: 'Tom Dent',
    tierLevel: 2,
    baseOvr: 64,
  },
  {
    id: 'eu_nor2_sandnes_ulf',
    name: 'Sandnes Ulf',
    shortName: 'ULF',
    reputation: 2,
    primaryColor: '#0284c7',
    stadiumName: 'Øster Hus Arena (Sandnes)',
    managerName: 'Arturo Cleveland',
    tierLevel: 2,
    baseOvr: 64,
  },
  {
    id: 'eu_nor2_sogndal',
    name: 'Sogndal',
    shortName: 'SOG',
    reputation: 2,
    primaryColor: '#0f172a',
    stadiumName: 'Fosshaugane Campus (Sogndal)',
    managerName: 'Luis Pimenta',
    tierLevel: 2,
    baseOvr: 65,
  },
  {
    id: 'eu_nor2_stabaek',
    name: 'Stabæk',
    shortName: 'STB',
    reputation: 3,
    primaryColor: '#1d4ed8',
    stadiumName: 'Nadderud Stadion (Bærum)',
    managerName: 'Jörgen Wålemark',
    tierLevel: 2,
    baseOvr: 66,
  },
  {
    id: 'eu_nor2_strommen',
    name: 'Strømmen',
    shortName: 'STR',
    reputation: 2,
    primaryColor: '#475569',
    stadiumName: 'Strømmen Stadion',
    managerName: 'Ørjan Heiberg',
    tierLevel: 2,
    baseOvr: 62,
  },
  {
    id: 'eu_nor2_stromsgodset',
    name: 'Strømsgodset',
    shortName: 'SIF',
    reputation: 3,
    primaryColor: '#1e3a8a',
    stadiumName: 'Marienlyst Stadion (Drammen)',
    managerName: 'Dag-Eilev Fagermo',
    tierLevel: 2,
    baseOvr: 68,
  },
];

export const NORWAY_COPA_EXTRA_2026: NorwayCopaExtraClubData[] =
  NORWAY_COPA_EXTRA_SEEDS.map((seed) => ({
    id: seed.id,
    name: seed.name,
    shortName: seed.shortName,
    reputation: seed.reputation,
    primaryColor: seed.primaryColor,
    stadiumName: seed.stadiumName,
    managerName: seed.managerName,
    tierLevel: seed.tierLevel,
    players: generateNorwegianSquad(seed.id, seed.baseOvr),
  }));
