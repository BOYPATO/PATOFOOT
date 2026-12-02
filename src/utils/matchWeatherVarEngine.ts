import {
  Club,
  CompetitionType,
  MatchWeatherProfile,
  MatchWeatherType,
} from '../types/game';

const HIGH_ALTITUDE_COUNTRIES = new Set([
  'Bolívia',
  'Bolivia',
  'Equador',
  'Ecuador',
  'Colômbia',
  'Colombia',
  'Peru',
  'México',
  'Mexico',
]);

const HIGH_ALTITUDE_CLUB_HINTS = [
  'bolivar',
  'strongest',
  'always ready',
  'ldu',
  'liga de quito',
  'independiente del valle',
  'el nacional',
  'millonarios',
  'santa fe',
  'atletico nacional',
  'cusco',
  'cienciano',
  'melgar',
  'toluca',
  'pachuca',
  'cruz azul',
  'america',
  'pumas',
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function generateMatchWeather(
  homeClub: Club,
  awayClub: Club,
  matchDate?: string,
  competition?: CompetitionType
): MatchWeatherProfile {
  const seed = hashString(
    `${homeClub.id}:${awayClub.id}:${matchDate || '2027-03-15'}:${competition || 'league'}`
  );
  const roll = (seed % 1000) / 1000;
  const month = matchDate ? parseInt(matchDate.slice(5, 7), 10) || 4 : 4;
  const homeCountry = homeClub.country || 'Brasil';
  const awayCountry = awayClub.country || 'Brasil';
  const homeNameLower = homeClub.name.toLowerCase();

  // High altitude detection (Andes / Mexican plateau)
  const isHomeAltitude =
    HIGH_ALTITUDE_CLUB_HINTS.some((hint) => homeNameLower.includes(hint)) ||
    (HIGH_ALTITUDE_COUNTRIES.has(homeCountry) && roll < 0.45);

  if (isHomeAltitude) {
    const awayAlsoAltitude = HIGH_ALTITUDE_COUNTRIES.has(awayCountry);
    return {
      type: 'ALTITUDE',
      label: 'Altitude Elevada (2.800m+)',
      shortDesc: awayAlsoAltitude
        ? 'Ar rarefeito: bola mais veloz em chutes de longe.'
        : 'Ar rarefeito: +18% desgaste no visitante e bola mais rápida.',
      tempC: 14 + (seed % 5),
      ballSpeedMultiplier: 1.14,
      fatigueMultiplierHome: 1.02,
      fatigueMultiplierAway: awayAlsoAltitude ? 1.04 : 1.18,
      longShotBonus: 0.045,
      passErrorDelta: 0.015,
      foulRateMultiplier: 1.0,
    };
  }

  // Northern Europe / Winter fog & rain probability
  const isColdEurope =
    ['Inglaterra', 'Escócia', 'Alemanha', 'Holanda', 'Bélgica', 'Dinamarca', 'Noruega', 'Suécia', 'Suíça', 'Rússia'].includes(
      homeCountry
    );
  const isBrazilSouth = ['RS', 'SC', 'PR'].includes(homeClub.state || '');
  const isWinterMonth = isColdEurope
    ? month <= 3 || month >= 11
    : month >= 6 && month <= 8;

  let chosen: MatchWeatherType = 'NOITE_PERFEITA';
  if (isColdEurope && isWinterMonth) {
    if (roll < 0.36) chosen = 'CHUVA_FORTE';
    else if (roll < 0.58) chosen = 'NEBLINA';
    else if (roll < 0.88) chosen = 'NOITE_PERFEITA';
    else chosen = 'SOL_FORTE';
  } else if (isBrazilSouth && isWinterMonth) {
    if (roll < 0.28) chosen = 'NEBLINA';
    else if (roll < 0.54) chosen = 'CHUVA_FORTE';
    else if (roll < 0.84) chosen = 'NOITE_PERFEITA';
    else chosen = 'SOL_FORTE';
  } else {
    // Standard distribution: Night lights, Heavy rain, Sun, Occasional mist
    if (roll < 0.42) chosen = 'NOITE_PERFEITA';
    else if (roll < 0.68) chosen = 'SOL_FORTE';
    else if (roll < 0.9) chosen = 'CHUVA_FORTE';
    else chosen = 'NEBLINA';
  }

  switch (chosen) {
    case 'CHUVA_FORTE':
      return {
        type: 'CHUVA_FORTE',
        label: 'Chuva Forte',
        shortDesc: 'Gramado encharcado: bola escorrega, mais divididas e desgaste.',
        tempC: isColdEurope ? 9 + (seed % 6) : 18 + (seed % 6),
        ballSpeedMultiplier: 1.16,
        fatigueMultiplierHome: 1.09,
        fatigueMultiplierAway: 1.09,
        longShotBonus: 0.03,
        passErrorDelta: 0.035,
        foulRateMultiplier: 1.16,
      };
    case 'NEBLINA':
      return {
        type: 'NEBLINA',
        label: 'Neblina no Estádio',
        shortDesc: 'Visibilidade reduzida: passes longos mais imprecisos.',
        tempC: isColdEurope ? 6 + (seed % 5) : 13 + (seed % 5),
        ballSpeedMultiplier: 0.97,
        fatigueMultiplierHome: 1.02,
        fatigueMultiplierAway: 1.02,
        longShotBonus: 0.015,
        passErrorDelta: 0.045,
        foulRateMultiplier: 1.04,
      };
    case 'SOL_FORTE':
      return {
        type: 'SOL_FORTE',
        label: 'Sol Forte (Tarde)',
        shortDesc: 'Calor em campo: ritmo intenso exige controle de fôlego.',
        tempC: isColdEurope ? 22 + (seed % 5) : 29 + (seed % 7),
        ballSpeedMultiplier: 1.0,
        fatigueMultiplierHome: 1.07,
        fatigueMultiplierAway: 1.08,
        longShotBonus: 0,
        passErrorDelta: 0,
        foulRateMultiplier: 0.98,
      };
    case 'NOITE_PERFEITA':
    default:
      return {
        type: 'NOITE_PERFEITA',
        label: 'Noite de Refletores',
        shortDesc: 'Gramado rápido sob refletores: condições ideais de jogo.',
        tempC: isColdEurope ? 13 + (seed % 6) : 21 + (seed % 5),
        ballSpeedMultiplier: 1.03,
        fatigueMultiplierHome: 1.0,
        fatigueMultiplierAway: 1.0,
        longShotBonus: 0.01,
        passErrorDelta: 0,
        foulRateMultiplier: 1.0,
      };
  }
}

export function getWeatherBadgeColors(type: MatchWeatherType): string {
  switch (type) {
    case 'CHUVA_FORTE':
      return 'bg-sky-950/80 border-sky-500/40 text-sky-200';
    case 'ALTITUDE':
      return 'bg-amber-950/80 border-amber-500/45 text-amber-200';
    case 'NEBLINA':
      return 'bg-slate-800/90 border-slate-500/40 text-slate-200';
    case 'SOL_FORTE':
      return 'bg-orange-950/75 border-orange-500/40 text-orange-200';
    case 'NOITE_PERFEITA':
    default:
      return 'bg-indigo-950/80 border-indigo-500/40 text-indigo-200';
  }
}
