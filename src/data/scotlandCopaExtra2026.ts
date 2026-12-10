import type { DetailedRole } from '../types/game';

export type ScotlandCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface ScotlandCopaExtraClubData {
  id: string;
  name: string;
  shortName: string;
  reputation: number;
  primaryColor: string;
  stadiumName: string;
  managerName: string;
  tierLevel: 2;
  players: ScotlandCopaExtraPlayerTuple[];
}

interface ScotlandCopaExtraClubSeed {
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

const SCOTTISH_FIRST_NAMES = [
  'Aidan', 'Alistair', 'Andrew', 'Archie', 'Ben', 'Blair', 'Callum', 'Cameron',
  'Charlie', 'Colin', 'Connor', 'Craig', 'Daniel', 'David', 'Declan', 'Dylan',
  'Ewan', 'Finlay', 'Fraser', 'Gavin', 'Gordon', 'Graham', 'Grant', 'Greg',
  'Hamish', 'Harry', 'Iain', 'Jack', 'Jamie', 'John', 'Jordan', 'Josh',
  'Keith', 'Kenny', 'Kevin', 'Kieran', 'Kyle', 'Lewis', 'Liam', 'Logan',
  'Luke', 'Mark', 'Martin', 'Matthew', 'Michael', 'Murray', 'Nathan', 'Neil',
  'Nicky', 'Owen', 'Paul', 'Peter', 'Reece', 'Robbie', 'Rory', 'Ross',
  'Ryan', 'Sam', 'Scott', 'Sean', 'Shaun', 'Stephen', 'Steven', 'Stuart',
];

const SCOTTISH_LAST_NAMES = [
  'Aitken', 'Allan', 'Anderson', 'Armstrong', 'Baird', 'Barclay', 'Bell', 'Black',
  'Boyd', 'Boyle', 'Brown', 'Bruce', 'Buchanan', 'Burns', 'Cameron', 'Campbell',
  'Christie', 'Clark', 'Craig', 'Crawford', 'Cunningham', 'Davidson', 'Dickson',
  'Docherty', 'Donaldson', 'Douglas', 'Duncan', 'Elliot', 'Ferguson', 'Findlay',
  'Fleming', 'Forbes', 'Forrest', 'Forsyth', 'Fraser', 'Gallagher', 'Gibson',
  'Gilmour', 'Gordon', 'Graham', 'Grant', 'Gray', 'Hamilton', 'Henderson',
  'Hunter', 'Irvine', 'Jamieson', 'Johnston', 'Johnstone', 'Kelly', 'Kennedy',
  'Kerr', 'King', 'Laird', 'Lawson', 'Lindsay', 'Livingstone', 'MacDonald',
  'MacFarlane', 'MacGregor', 'MacKenzie', 'MacLeod', 'Marshall', 'Martin',
  'McAllister', 'McCabe', 'McCallum', 'McDonald', 'McDougall', 'McFarlane',
  'McGowan', 'McGregor', 'McIntosh', 'McIntyre', 'McKay', 'McKenzie', 'McLean',
  'McLeod', 'McMillan', 'McNeil', 'Millar', 'Miller', 'Milne', 'Mitchell',
  'Morrison', 'Muir', 'Munro', 'Murray', 'Paterson', 'Reid', 'Ritchie',
  'Robertson', 'Ross', 'Russell', 'Scott', 'Shaw', 'Simpson', 'Sinclair',
  'Smith', 'Stevenson', 'Stewart', 'Sutherland', 'Taylor', 'Thomson', 'Walker',
  'Wallace', 'Watson', 'Watt', 'White', 'Whyte', 'Williamson', 'Wilson', 'Young',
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

function generateScottishSquad(
  clubId: string,
  baseOvr: number
): ScotlandCopaExtraPlayerTuple[] {
  let seed = hashString(clubId) || 977;
  const nextRand = (): number => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const usedNames = new Set<string>();
  return SQUAD_TEMPLATE.map((slot) => {
    let fullName = '';
    for (let attempt = 0; attempt < 25; attempt++) {
      const fn = SCOTTISH_FIRST_NAMES[Math.floor(nextRand() * SCOTTISH_FIRST_NAMES.length)];
      const ln = SCOTTISH_LAST_NAMES[Math.floor(nextRand() * SCOTTISH_LAST_NAMES.length)];
      const candidate = `${fn} ${ln}`;
      if (!usedNames.has(candidate)) {
        fullName = candidate;
        usedNames.add(candidate);
        break;
      }
    }
    if (!fullName) {
      fullName = `Callum Robertson ${slot.shirt}`;
    }
    const jitter = Math.floor(nextRand() * 3) - 1;
    const ovr = Math.max(56, Math.min(73, baseOvr + slot.ovrOffset + jitter));
    const age = Math.max(18, Math.min(35, slot.baseAge + Math.floor(nextRand() * 3) - 1));
    return [fullName, slot.role, ovr, age, slot.shirt, 'Escócia'];
  });
}

// 4 clubes escoceses das divisões de acesso exclusivos da Copa da Escócia (Scottish Cup — 16 clubes)
const SCOTLAND_COPA_EXTRA_SEEDS: ScotlandCopaExtraClubSeed[] = [
  {
    id: 'eu_sco2_partick_thistle',
    name: 'Partick Thistle FC',
    shortName: 'PAR',
    reputation: 3,
    primaryColor: '#dc2626',
    stadiumName: 'Firhill Stadium (Glasgow)',
    managerName: 'Mark Wilson',
    tierLevel: 2,
    baseOvr: 66,
  },
  {
    id: 'eu_sco2_raith_rovers',
    name: 'Raith Rovers FC',
    shortName: 'RAI',
    reputation: 2,
    primaryColor: '#1d4ed8',
    stadiumName: "Stark's Park (Kirkcaldy)",
    managerName: 'Barry Robson',
    tierLevel: 2,
    baseOvr: 65,
  },
  {
    id: 'eu_sco2_dunfermline',
    name: 'Dunfermline Athletic FC',
    shortName: 'DUN',
    reputation: 3,
    primaryColor: '#111827',
    stadiumName: 'East End Park (Dunfermline)',
    managerName: 'Neil Lennon',
    tierLevel: 2,
    baseOvr: 66,
  },
  {
    id: 'eu_sco2_stenhousemuir',
    name: 'Stenhousemuir FC',
    shortName: 'STE',
    reputation: 2,
    primaryColor: '#991b1b',
    stadiumName: 'Ochilview Park (Stenhousemuir)',
    managerName: 'Gary Naysmith',
    tierLevel: 2,
    baseOvr: 62,
  },
];

export const SCOTLAND_COPA_EXTRA_2026: ScotlandCopaExtraClubData[] = SCOTLAND_COPA_EXTRA_SEEDS.map(
  (seed) => ({
    id: seed.id,
    name: seed.name,
    shortName: seed.shortName,
    reputation: seed.reputation,
    primaryColor: seed.primaryColor,
    stadiumName: seed.stadiumName,
    managerName: seed.managerName,
    tierLevel: seed.tierLevel,
    players: generateScottishSquad(seed.id, seed.baseOvr),
  })
);
