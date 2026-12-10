import type { DetailedRole } from '../types/game';

export type DenmarkCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface DenmarkCopaExtraClubData {
  id: string;
  name: string;
  shortName: string;
  reputation: number;
  primaryColor: string;
  stadiumName: string;
  managerName: string;
  tierLevel: 2;
  players: DenmarkCopaExtraPlayerTuple[];
}

interface DenmarkCopaExtraClubSeed {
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

const DANISH_FIRST_NAMES = [
  'Alexander', 'Anders', 'Andreas', 'Anton', 'Asger', 'August', 'Benjamin',
  'Carl', 'Casper', 'Christian', 'Daniel', 'Emil', 'Frederik', 'Gustav',
  'Henrik', 'Jacob', 'Jakob', 'Jeppe', 'Jesper', 'Joachim', 'Johan', 'Jonas',
  'Jonathan', 'Kasper', 'Kenneth', 'Kristian', 'Lasse', 'Lucas', 'Lukas',
  'Mads', 'Magnus', 'Malthe', 'Marcus', 'Martin', 'Mathias', 'Mikkel', 'Morten',
  'Nicklas', 'Nicolai', 'Nikolaj', 'Noah', 'Oliver', 'Oscar', 'Oskar', 'Patrick',
  'Peter', 'Philip', 'Rasmus', 'Sebastian', 'Simon', 'Søren', 'Thomas', 'Tobias',
  'Valdemar', 'Victor', 'Viktor', 'Villads', 'William',
];

const DANISH_LAST_NAMES = [
  'Andersen', 'Andreasen', 'Bak', 'Bech', 'Bjerre', 'Bjerregaard', 'Bruun',
  'Christensen', 'Christiansen', 'Clausen', 'Dahl', 'Dam', 'Damgaard', 'Eriksen',
  'Frederiksen', 'Friis', 'Gregersen', 'Hald', 'Hansen', 'Hedegaard', 'Henriksen',
  'Hermansen', 'Holm', 'Iversen', 'Jacobsen', 'Jakobsen', 'Jensen', 'Jeppesen',
  'Jespersen', 'Jørgensen', 'Johansen', 'Karlsen', 'Kjær', 'Knudsen', 'Kragh',
  'Kristensen', 'Kristiansen', 'Krogh', 'Larsen', 'Laursen', 'Lind', 'Lindholm',
  'Lund', 'Madsen', 'Mathiesen', 'Mikkelsen', 'Mogensen', 'Møller', 'Mortensen',
  'Nørgaard', 'Nielsen', 'Nissen', 'Olesen', 'Olsen', 'Østergaard', 'Overgaard',
  'Paulsen', 'Pedersen', 'Petersen', 'Poulsen', 'Rasmussen', 'Riis', 'Schmidt',
  'Schultz', 'Simonsen', 'Skov', 'Skovgaard', 'Søndergaard', 'Sørensen', 'Steen',
  'Svendsen', 'Thomsen', 'Toft', 'Vestergaard', 'Winther',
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

function generateDanishSquad(
  clubId: string,
  baseOvr: number
): DenmarkCopaExtraPlayerTuple[] {
  let seed = hashString(clubId) || 947;
  const nextRand = (): number => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const usedNames = new Set<string>();
  return SQUAD_TEMPLATE.map((slot) => {
    let fullName = '';
    for (let attempt = 0; attempt < 25; attempt++) {
      const fn = DANISH_FIRST_NAMES[Math.floor(nextRand() * DANISH_FIRST_NAMES.length)];
      const ln = DANISH_LAST_NAMES[Math.floor(nextRand() * DANISH_LAST_NAMES.length)];
      const candidate = `${fn} ${ln}`;
      if (!usedNames.has(candidate)) {
        fullName = candidate;
        usedNames.add(candidate);
        break;
      }
    }
    if (!fullName) {
      fullName = `Mads Jensen ${slot.shirt}`;
    }
    const jitter = Math.floor(nextRand() * 3) - 1;
    const ovr = Math.max(57, Math.min(73, baseOvr + slot.ovrOffset + jitter));
    const age = Math.max(18, Math.min(35, slot.baseAge + Math.floor(nextRand() * 3) - 1));
    return [fullName, slot.role, ovr, age, slot.shirt, 'Dinamarca'];
  });
}

// 12 clubes dinamarqueses da 1. Division (2ª Divisão) exclusivos da Copa da Dinamarca (DBU Pokalen — 24 clubes)
const DENMARK_COPA_EXTRA_SEEDS: DenmarkCopaExtraClubSeed[] = [
  {
    id: 'eu_den2_aab',
    name: 'AaB (Aalborg BK)',
    shortName: 'AaB',
    reputation: 3,
    primaryColor: '#dc2626',
    stadiumName: 'Aalborg Portland Park (Aalborg)',
    managerName: 'Menno van Dam',
    tierLevel: 2,
    baseOvr: 68,
  },
  {
    id: 'eu_den2_aarhus_fremad',
    name: 'Aarhus Fremad',
    shortName: 'AFR',
    reputation: 2,
    primaryColor: '#eab308',
    stadiumName: 'Riisvangen Stadion (Aarhus)',
    managerName: 'Morten Dahm Kjærgaard',
    tierLevel: 2,
    baseOvr: 63,
  },
  {
    id: 'eu_den2_ab_gladsaxe',
    name: 'AB Gladsaxe',
    shortName: 'AB',
    reputation: 2,
    primaryColor: '#15803d',
    stadiumName: 'Gladsaxe Stadion (Copenhague)',
    managerName: 'Joey Gudjonsson',
    tierLevel: 2,
    baseOvr: 63,
  },
  {
    id: 'eu_den2_esbjerg',
    name: 'Esbjerg fB',
    shortName: 'EfB',
    reputation: 3,
    primaryColor: '#1d4ed8',
    stadiumName: 'Blue Water Arena (Esbjerg)',
    managerName: 'Lars Lungi Sørensen',
    tierLevel: 2,
    baseOvr: 66,
  },
  {
    id: 'eu_den2_fredericia',
    name: 'FC Fredericia',
    shortName: 'FCF',
    reputation: 2,
    primaryColor: '#dc2626',
    stadiumName: 'Monjasa Park (Fredericia)',
    managerName: 'Michael Hansen',
    tierLevel: 2,
    baseOvr: 65,
  },
  {
    id: 'eu_den2_hb_koge',
    name: 'HB Køge',
    shortName: 'HBK',
    reputation: 2,
    primaryColor: '#0f172a',
    stadiumName: 'Capelli Sport Stadion (Køge)',
    managerName: 'Nicklas Pedersen',
    tierLevel: 2,
    baseOvr: 64,
  },
  {
    id: 'eu_den2_hillerod',
    name: 'Hillerød IF',
    shortName: 'HIL',
    reputation: 2,
    primaryColor: '#f97316',
    stadiumName: 'Hillerød Stadion (Hillerød)',
    managerName: 'Christian Lønstrup',
    tierLevel: 2,
    baseOvr: 64,
  },
  {
    id: 'eu_den2_hobro',
    name: 'Hobro IK',
    shortName: 'HIK',
    reputation: 2,
    primaryColor: '#ca8a04',
    stadiumName: 'DS Arena (Hobro)',
    managerName: 'Martin Thomsen',
    tierLevel: 2,
    baseOvr: 64,
  },
  {
    id: 'eu_den2_hvidovre',
    name: 'Hvidovre IF',
    shortName: 'HIF',
    reputation: 2,
    primaryColor: '#b91c1c',
    stadiumName: 'Pro Ventilation Arena (Hvidovre)',
    managerName: 'Per Frandsen',
    tierLevel: 2,
    baseOvr: 65,
  },
  {
    id: 'eu_den2_kolding',
    name: 'Kolding IF',
    shortName: 'KIF',
    reputation: 2,
    primaryColor: '#0284c7',
    stadiumName: 'Autocentralen Park (Kolding)',
    managerName: 'Lasse Holmgaard',
    tierLevel: 2,
    baseOvr: 65,
  },
  {
    id: 'eu_den2_vejle',
    name: 'Vejle BK',
    shortName: 'VB',
    reputation: 3,
    primaryColor: '#dc2626',
    stadiumName: 'Vejle Stadion (Vejle)',
    managerName: 'Mihai Teja',
    tierLevel: 2,
    baseOvr: 68,
  },
  {
    id: 'eu_den2_vendsyssel',
    name: 'Vendsyssel FF',
    shortName: 'VFF',
    reputation: 2,
    primaryColor: '#1e3a8a',
    stadiumName: 'Nord Energi Arena (Hjørring)',
    managerName: 'Bo Zinck',
    tierLevel: 2,
    baseOvr: 64,
  },
];

export const DENMARK_COPA_EXTRA_2026: DenmarkCopaExtraClubData[] =
  DENMARK_COPA_EXTRA_SEEDS.map((seed) => ({
    id: seed.id,
    name: seed.name,
    shortName: seed.shortName,
    reputation: seed.reputation,
    primaryColor: seed.primaryColor,
    stadiumName: seed.stadiumName,
    managerName: seed.managerName,
    tierLevel: seed.tierLevel,
    players: generateDanishSquad(seed.id, seed.baseOvr),
  }));
