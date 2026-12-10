import type { DetailedRole } from '../types/game';

export type SwitzerlandCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface SwitzerlandCopaExtraClubData {
  id: string;
  name: string;
  shortName: string;
  reputation: number;
  primaryColor: string;
  stadiumName: string;
  managerName: string;
  tierLevel: 2;
  players: SwitzerlandCopaExtraPlayerTuple[];
}

interface SwitzerlandCopaExtraClubSeed {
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

const SWISS_FIRST_NAMES = [
  'Adrian', 'Alain', 'Alessandro', 'Alexandre', 'Andrea', 'Bastian', 'Benjamin',
  'Cedric', 'Christian', 'Cyril', 'Dario', 'David', 'Dominik', 'Fabian',
  'Fabio', 'Filip', 'Florian', 'Gianluca', 'Jan', 'Janick', 'Joel', 'Jonas',
  'Julian', 'Kevin', 'Léo', 'Leandro', 'Loris', 'Luca', 'Lukas', 'Marco',
  'Matteo', 'Matthias', 'Maxime', 'Michael', 'Nico', 'Nicolas', 'Noah',
  'Olivier', 'Pascal', 'Patrick', 'Philipp', 'Raphael', 'Reto', 'Robin',
  'Roman', 'Sandro', 'Sebastian', 'Silvan', 'Simon', 'Stefan', 'Sven',
  'Théo', 'Thomas', 'Tim', 'Tobias', 'Valentin', 'Yannick', 'Yves',
];

const SWISS_LAST_NAMES = [
  'Aebischer', 'Ammann', 'Brunner', 'Bucher', 'Bühler', 'Bürki', 'Baumann',
  'Berger', 'Bernhard', 'Bieri', 'Bösch', 'Christen', 'Eberle', 'Egli',
  'Favre', 'Fischer', 'Frei', 'Fuchs', 'Furrer', 'Gasser', 'Gerber', 'Giger',
  'Graf', 'Grob', 'Haas', 'Hasler', 'Hofer', 'Hofmann', 'Huber', 'Hug',
  'Jaggi', 'Kälin', 'Kaufmann', 'Keller', 'Kobler', 'Koch', 'Kohler',
  'Kuhn', 'Lehmann', 'Leuenberger', 'Lüthi', 'Mäder', 'Marti', 'Maurer',
  'Meier', 'Mettler', 'Meyer', 'Moser', 'Müller', 'Nussbaumer', 'Rochat',
  'Roth', 'Rüegg', 'Schäfer', 'Schärer', 'Schmid', 'Schneider', 'Schoch',
  'Seiler', 'Siegenthaler', 'Sommer', 'Stalder', 'Steiner', 'Stocker',
  'Studer', 'Suter', 'Sutter', 'Tanner', 'Vogel', 'Vogt', 'Weber', 'Widmer',
  'Wirth', 'Wyss', 'Zbinden', 'Ziegler', 'Zimmermann', 'Zuber',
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

function generateSwissSquad(
  clubId: string,
  baseOvr: number
): SwitzerlandCopaExtraPlayerTuple[] {
  let seed = hashString(clubId) || 641;
  const nextRand = (): number => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const usedNames = new Set<string>();
  return SQUAD_TEMPLATE.map((slot) => {
    let fullName = '';
    for (let attempt = 0; attempt < 25; attempt++) {
      const fn = SWISS_FIRST_NAMES[Math.floor(nextRand() * SWISS_FIRST_NAMES.length)];
      const ln = SWISS_LAST_NAMES[Math.floor(nextRand() * SWISS_LAST_NAMES.length)];
      const candidate = `${fn} ${ln}`;
      if (!usedNames.has(candidate)) {
        fullName = candidate;
        usedNames.add(candidate);
        break;
      }
    }
    if (!fullName) {
      fullName = `Lukas Frei ${slot.shirt}`;
    }
    const jitter = Math.floor(nextRand() * 3) - 1;
    const ovr = Math.max(58, Math.min(73, baseOvr + slot.ovrOffset + jitter));
    const age = Math.max(18, Math.min(35, slot.baseAge + Math.floor(nextRand() * 3) - 1));
    return [fullName, slot.role, ovr, age, slot.shirt, 'Suíça'];
  });
}

// 4 clubes suíços adicionais para completar os 16 participantes da Copa da Suíça (Schweizer Cup)
const SWITZERLAND_COPA_EXTRA_SEEDS: SwitzerlandCopaExtraClubSeed[] = [
  {
    id: 'eu_sui2_stade_lausanne',
    name: 'FC Stade Lausanne-Ouchy',
    shortName: 'SLO',
    reputation: 2,
    primaryColor: '#dc2626',
    stadiumName: 'Stade Olympique de la Pontaise (Lausanne)',
    managerName: 'Dalibor Stevanović',
    tierLevel: 2,
    baseOvr: 65,
  },
  {
    id: 'eu_sui2_winterthur',
    name: 'FC Winterthur',
    shortName: 'WIN',
    reputation: 3,
    primaryColor: '#dc2626',
    stadiumName: 'Stadion Schützenwiese (Winterthur)',
    managerName: 'Uli Forte',
    tierLevel: 2,
    baseOvr: 68,
  },
  {
    id: 'eu_sui2_yverdon',
    name: 'Yverdon Sport FC',
    shortName: 'YVE',
    reputation: 3,
    primaryColor: '#15803d',
    stadiumName: 'Stade Municipal (Yverdon-les-Bains)',
    managerName: 'Paolo Tramezzani',
    tierLevel: 2,
    baseOvr: 67,
  },
  {
    id: 'eu_sui2_xamax',
    name: 'Neuchâtel Xamax FCS',
    shortName: 'XAM',
    reputation: 3,
    primaryColor: '#b91c1c',
    stadiumName: 'Stade de la Maladière (Neuchâtel)',
    managerName: 'Anthony Braizat',
    tierLevel: 2,
    baseOvr: 66,
  },
];

export const SWITZERLAND_COPA_EXTRA_2026: SwitzerlandCopaExtraClubData[] =
  SWITZERLAND_COPA_EXTRA_SEEDS.map((seed) => ({
    id: seed.id,
    name: seed.name,
    shortName: seed.shortName,
    reputation: seed.reputation,
    primaryColor: seed.primaryColor,
    stadiumName: seed.stadiumName,
    managerName: seed.managerName,
    tierLevel: seed.tierLevel,
    players: generateSwissSquad(seed.id, seed.baseOvr),
  }));
