import type { DetailedRole } from '../types/game';

export type GreeceCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface GreeceCopaExtraClubData {
  id: string;
  name: string;
  shortName: string;
  reputation: number;
  primaryColor: string;
  stadiumName: string;
  managerName: string;
  tierLevel: 2;
  players: GreeceCopaExtraPlayerTuple[];
}

interface GreeceCopaExtraClubSeed {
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

const GREEK_FIRST_NAMES = [
  'Alexandros', 'Anastasios', 'Andreas', 'Antonios', 'Apostolos', 'Aris',
  'Athanasios', 'Christos', 'Dimitrios', 'Efthymios', 'Evangelos', 'Fotis',
  'Georgios', 'Giannis', 'Grigoris', 'Ilias', 'Ioannis', 'Konstantinos',
  'Kostas', 'Kyriakos', 'Lefteris', 'Manolis', 'Marios', 'Michalis',
  'Nikolaos', 'Nikos', 'Panagiotis', 'Pantelis', 'Pavlos', 'Petros',
  'Sotiris', 'Spyros', 'Stavros', 'Stefanos', 'Tasos', 'Thanasis',
  'Theodoros', 'Vasilis', 'Vangelis', 'Yiannis',
];

const GREEK_LAST_NAMES = [
  'Alexandris', 'Anastasiou', 'Androutsos', 'Antoniou', 'Athanasiadis',
  'Bakasetas', 'Bouchalakis', 'Christodoulopoulos', 'Diamantakos', 'Dimitriou',
  'Economou', 'Fetfatzidis', 'Fortounis', 'Galanopoulos', 'Georgiadis',
  'Giannakopoulos', 'Giannoulis', 'Hatzidiakos', 'Ioannidis', 'Karelis',
  'Karnezis', 'Katsouranis', 'Klonaridis', 'Kolovos', 'Konstantelias',
  'Kourbelis', 'Koutris', 'Kyriakopoulos', 'Lazaridis', 'Limnios',
  'Mantalos', 'Masouras', 'Mavropanos', 'Mitsis', 'Nikolaou',
  'Papadopoulos', 'Papastathopoulos', 'Pavlidis', 'Pelkas', 'Petropoulos',
  'Retsos', 'Rota', 'Siopis', 'Sotiriou', 'Stafylidis', 'Tsimikas',
  'Tzavellas', 'Tzolis', 'Vasileiou', 'Vlachodimos',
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

function generateGreekSquad(
  clubId: string,
  baseOvr: number
): GreeceCopaExtraPlayerTuple[] {
  let seed = hashString(clubId) || 733;
  const nextRand = (): number => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const usedNames = new Set<string>();
  return SQUAD_TEMPLATE.map((slot) => {
    let fullName = '';
    for (let attempt = 0; attempt < 25; attempt++) {
      const fn = GREEK_FIRST_NAMES[Math.floor(nextRand() * GREEK_FIRST_NAMES.length)];
      const ln = GREEK_LAST_NAMES[Math.floor(nextRand() * GREEK_LAST_NAMES.length)];
      const candidate = `${fn} ${ln}`;
      if (!usedNames.has(candidate)) {
        fullName = candidate;
        usedNames.add(candidate);
        break;
      }
    }
    if (!fullName) {
      fullName = `Nikos Papadopoulos ${slot.shirt}`;
    }
    const jitter = Math.floor(nextRand() * 3) - 1;
    const ovr = Math.max(57, Math.min(73, baseOvr + slot.ovrOffset + jitter));
    const age = Math.max(18, Math.min(35, slot.baseAge + Math.floor(nextRand() * 3) - 1));
    return [fullName, slot.role, ovr, age, slot.shirt, 'Grécia'];
  });
}

// 2 clubes gregos adicionais (Super League 2) para completar os 16 participantes da Copa da Grécia (Kypello Elladas)
const GREECE_COPA_EXTRA_SEEDS: GreeceCopaExtraClubSeed[] = [
  {
    id: 'eu_gre2_larissa',
    name: 'AEL Larissa',
    shortName: 'AEL',
    reputation: 3,
    primaryColor: '#7e22ce',
    stadiumName: 'AEL FC Arena (Larissa)',
    managerName: 'Alekos Vosniadis',
    tierLevel: 2,
    baseOvr: 66,
  },
  {
    id: 'eu_gre2_kallithea',
    name: 'Athens Kallithea',
    shortName: 'KAL',
    reputation: 2,
    primaryColor: '#1d4ed8',
    stadiumName: 'Grigoris Lambrakis Stadium (Atenas)',
    managerName: 'Stelios Malezas',
    tierLevel: 2,
    baseOvr: 65,
  },
];

export const GREECE_COPA_EXTRA_2026: GreeceCopaExtraClubData[] =
  GREECE_COPA_EXTRA_SEEDS.map((seed) => ({
    id: seed.id,
    name: seed.name,
    shortName: seed.shortName,
    reputation: seed.reputation,
    primaryColor: seed.primaryColor,
    stadiumName: seed.stadiumName,
    managerName: seed.managerName,
    tierLevel: seed.tierLevel,
    players: generateGreekSquad(seed.id, seed.baseOvr),
  }));
