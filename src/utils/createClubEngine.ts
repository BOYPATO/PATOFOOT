import { Club, DetailedRole, Division, EuropeanLeagueId, Player, Position } from '../types/game';
import { pickOptimalSetPieceTakers } from './matchExperienceEngine';
import { BrazilianStateUF } from '../data/estaduais2026Config';
import { computeDeterministicMarketValue } from './clubRatingsEngine';

export type CustomCrestPattern =
  | 'VERTICAL_STRIPES'
  | 'HORIZONTAL_BANDS'
  | 'DIAGONAL_SASH'
  | 'HALVES'
  | 'CLASSIC_CROSS'
  | 'STAR_SHIELD';

export type CustomSquadArchetype = 'JOVEM_PROMISSOR' | 'EQUILIBRADO' | 'EXPERIENTE_CASCUDO';

export interface CustomClubDraft {
  name: string;
  shortName: string;
  initials: string;
  state: BrazilianStateUF;
  country: 'Brasil' | 'Inglaterra';
  division: 'D' | 'C' | 'B' | 'A' | 'EU';
  europeanLeagueId?: EuropeanLeagueId;
  primaryColor: string;
  secondaryColor: string;
  textColor: string;
  crestPattern: CustomCrestPattern;
  stadiumName: string;
  squadArchetype: CustomSquadArchetype;
  replacesClubId: string;
}

/**
 * Generates a crisp inline SVG data URI exclusively for user-created custom clubs.
 * Existing real clubs keep their original crests 100% untouched.
 */
export function buildCustomCrestSvgDataUri(params: {
  initials: string;
  primaryColor: string;
  secondaryColor: string;
  textColor: string;
  pattern: CustomCrestPattern;
}): string {
  const p = params.primaryColor || '#059669';
  const s = params.secondaryColor || '#f8fafc';
  const t = params.textColor || '#ffffff';
  const initials = (params.initials || 'CLB').toUpperCase().slice(0, 3);

  let patternSvg = '';
  switch (params.pattern) {
    case 'VERTICAL_STRIPES':
      patternSvg = `
        <rect x="0" y="0" width="100" height="112" fill="${p}"/>
        <rect x="20" y="0" width="16" height="112" fill="${s}"/>
        <rect x="64" y="0" width="16" height="112" fill="${s}"/>
      `;
      break;
    case 'HORIZONTAL_BANDS':
      patternSvg = `
        <rect x="0" y="0" width="100" height="112" fill="${p}"/>
        <rect x="0" y="24" width="100" height="18" fill="${s}"/>
        <rect x="0" y="64" width="100" height="18" fill="${s}"/>
      `;
      break;
    case 'DIAGONAL_SASH':
      patternSvg = `
        <rect x="0" y="0" width="100" height="112" fill="${p}"/>
        <polygon points="-10,95 95,-10 112,8 8,112" fill="${s}"/>
      `;
      break;
    case 'HALVES':
      patternSvg = `
        <rect x="0" y="0" width="50" height="112" fill="${p}"/>
        <rect x="50" y="0" width="50" height="112" fill="${s}"/>
      `;
      break;
    case 'CLASSIC_CROSS':
      patternSvg = `
        <rect x="0" y="0" width="100" height="112" fill="${p}"/>
        <rect x="41" y="0" width="18" height="112" fill="${s}"/>
        <rect x="0" y="42" width="100" height="18" fill="${s}"/>
      `;
      break;
    case 'STAR_SHIELD':
    default:
      patternSvg = `
        <rect x="0" y="0" width="100" height="112" fill="${p}"/>
        <polygon points="50,12 56,28 73,28 59,38 64,54 50,44 36,54 41,38 27,28 44,28" fill="${s}" opacity="0.92"/>
      `;
      break;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 112" width="100" height="112">
    <defs>
      <clipPath id="shieldClip">
        <path d="M12 10 Q50 2 88 10 L88 54 C88 84 68 100 50 108 C32 100 12 84 12 54 Z"/>
      </clipPath>
    </defs>
    <g clip-path="url(#shieldClip)">
      ${patternSvg}
      <rect x="12" y="58" width="76" height="24" fill="#090d16" fill-opacity="0.72"/>
    </g>
    <path d="M12 10 Q50 2 88 10 L88 54 C88 84 68 100 50 108 C32 100 12 84 12 54 Z" fill="none" stroke="${s}" stroke-width="4.5"/>
    <text x="50" y="75" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="18" letter-spacing="1.2" fill="${t}">${initials}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const BR_FIRST_NAMES = [
  'Lucas', 'Matheus', 'Gabriel', 'Pedro', 'Rafael', 'Bruno', 'Felipe', 'Gustavo',
  'Thiago', 'Leonardo', 'Vinícius', 'Caio', 'Diego', 'Rodrigo', 'Eduardo', 'Henrique',
  'Igor', 'Danilo', 'André', 'Renan', 'Kauã', 'Breno', 'Murilo', 'Yuri', 'Otávio',
];

const BR_LAST_NAMES = [
  'Silva', 'Santos', 'Oliveira', 'Souza', 'Pereira', 'Costa', 'Almeida', 'Ferreira',
  'Ribeiro', 'Martins', 'Carvalho', 'Rocha', 'Dias', 'Teixeira', 'Mendes', 'Barbosa',
  'Nogueira', 'Cardoso', 'Azevedo', 'Freitas', 'Monteiro', 'Lopes', 'Gomes', 'Moura',
];

const ENG_FIRST_NAMES = [
  'Jack', 'Oliver', 'Harry', 'George', 'Charlie', 'Callum', 'Liam', 'Ben',
  'Sam', 'Tom', 'Alfie', 'Ryan', 'Connor', 'Luke', 'Nathan', 'Owen',
  'Lewis', 'Max', 'Jake', 'Daniel', 'Ethan', 'Josh', 'Kieran', 'Marcus',
];

const ENG_LAST_NAMES = [
  'Walker', 'Bennett', 'Hughes', 'Ward', 'Clarke', 'Turner', 'Morris', 'Brooks',
  'Carter', 'Shaw', 'Price', 'Watson', 'Cooper', 'Edwards', 'Collins', 'Wright',
  'Hall', 'Green', 'Adams', 'Baker', 'Bell', 'Foster', 'Knight', 'Mason',
];

const ROLE_SKILLS: Record<DetailedRole, string[]> = {
  GOL: ['Reflexo Rápido', 'Paredão', 'Saída de Gol'],
  ZAG: ['Xerife Aéreo', 'Desarme Limpo', 'Líder Defensivo'],
  LAT: ['Apoio Ofensivo', 'Cruzamento Preciso', 'Motorzinho'],
  VOL: ['Cão de Guarda', 'Primeiro Passe', 'Marcação Pressão'],
  MEI: ['Maestro', 'Bola Parada', 'Passe Enfiado'],
  ATA: ['Finalizador Clínico', 'Velocista', 'Oportunista'],
};

const SQUAD_BLUEPRINT: Array<{ pos: Position; role: DetailedRole; starter: boolean; num: number }> = [
  { pos: 'GK', role: 'GOL', starter: true, num: 1 },
  { pos: 'DF', role: 'LAT', starter: true, num: 2 },
  { pos: 'DF', role: 'ZAG', starter: true, num: 3 },
  { pos: 'DF', role: 'ZAG', starter: true, num: 4 },
  { pos: 'DF', role: 'LAT', starter: true, num: 6 },
  { pos: 'MF', role: 'VOL', starter: true, num: 5 },
  { pos: 'MF', role: 'VOL', starter: true, num: 8 },
  { pos: 'MF', role: 'MEI', starter: true, num: 10 },
  { pos: 'FW', role: 'ATA', starter: true, num: 7 },
  { pos: 'FW', role: 'ATA', starter: true, num: 9 },
  { pos: 'FW', role: 'ATA', starter: true, num: 11 },
  // 13 Bench / Squad players
  { pos: 'GK', role: 'GOL', starter: false, num: 12 },
  { pos: 'DF', role: 'ZAG', starter: false, num: 13 },
  { pos: 'DF', role: 'ZAG', starter: false, num: 14 },
  { pos: 'DF', role: 'LAT', starter: false, num: 15 },
  { pos: 'DF', role: 'LAT', starter: false, num: 16 },
  { pos: 'MF', role: 'VOL', starter: false, num: 17 },
  { pos: 'MF', role: 'VOL', starter: false, num: 18 },
  { pos: 'MF', role: 'MEI', starter: false, num: 19 },
  { pos: 'MF', role: 'MEI', starter: false, num: 20 },
  { pos: 'FW', role: 'ATA', starter: false, num: 21 },
  { pos: 'FW', role: 'ATA', starter: false, num: 22 },
  { pos: 'FW', role: 'ATA', starter: false, num: 23 },
  { pos: 'GK', role: 'GOL', starter: false, num: 24 },
];

export function getDivisionDefaults(division: CustomClubDraft['division']) {
  switch (division) {
    case 'A':
      return { baseOvr: 74, balance: 28_000_000, capacity: 32000, reputation: 4, fans: 420_000 };
    case 'B':
      return { baseOvr: 68, balance: 7_500_000, capacity: 18000, reputation: 3, fans: 145_000 };
    case 'C':
      return { baseOvr: 63, balance: 2_600_000, capacity: 11000, reputation: 2, fans: 55_000 };
    case 'EU':
      return { baseOvr: 64, balance: 5_200_000, capacity: 9500, reputation: 2, fans: 38_000 };
    case 'D':
    default:
      return { baseOvr: 59, balance: 1_150_000, capacity: 6500, reputation: 1, fans: 22_000 };
  }
}

/**
 * Builds a complete Club object that cleanly replaces `templateClub` in the league pyramid,
 * preserving ID continuity for schedules, cups, and state championships.
 */
export function buildCustomClubFromTemplate(
  draft: CustomClubDraft,
  templateClub: Club,
  managerName: string
): Club {
  const defaults = getDivisionDefaults(draft.division);
  const isEng = draft.country === 'Inglaterra';
  const firstPool = isEng ? ENG_FIRST_NAMES : BR_FIRST_NAMES;
  const lastPool = isEng ? ENG_LAST_NAMES : BR_LAST_NAMES;

  const seedBase = (draft.name + draft.initials)
    .split('')
    .reduce((acc, ch, i) => acc + ch.charCodeAt(0) * (i + 7), 131);

  const squad: Player[] = SQUAD_BLUEPRINT.map((slot, idx) => {
    const fName = firstPool[(seedBase + idx * 5) % firstPool.length];
    const lName = lastPool[(seedBase + idx * 11 + 3) % lastPool.length];
    const isStar = idx === 7 || idx === 9;
    const starterBoost = slot.starter ? 2 : -3;
    const archetypeOvrDelta =
      draft.squadArchetype === 'EXPERIENTE_CASCUDO'
        ? 1
        : draft.squadArchetype === 'JOVEM_PROMISSOR'
        ? -1
        : 0;
    const jitter = ((seedBase + idx * 17) % 5) - 2;
    const overall = Math.max(
      52,
      Math.min(84, defaults.baseOvr + starterBoost + (isStar ? 3 : 0) + archetypeOvrDelta + jitter)
    );

    const ageBase =
      draft.squadArchetype === 'JOVEM_PROMISSOR'
        ? 19 + ((seedBase + idx * 3) % 6)
        : draft.squadArchetype === 'EXPERIENTE_CASCUDO'
        ? 25 + ((seedBase + idx * 3) % 9)
        : 20 + ((seedBase + idx * 3) % 11);
    const age = slot.role === 'GOL' ? Math.min(34, ageBase + 2) : ageBase;

    const wageBase = Math.round(Math.pow(Math.max(1, overall - 48), 2.15) * (isEng ? 260 : 145));
    const contractYears = age <= 22 ? 4 : 2 + (idx % 2);
    const marketValue = computeDeterministicMarketValue({
      overall,
      age,
      division: templateClub.division,
      clubContext: templateClub,
      detailedRole: slot.role,
      position: slot.pos,
      contractYears,
    });
    const skills = ROLE_SKILLS[slot.role];
    const specialSkill = skills[(seedBase + idx) % skills.length];

    return {
      id: `${templateClub.id}_cust_${idx + 1}`,
      name: `${fName} ${lName}`,
      nationality: isEng ? 'Inglaterra' : 'Brasil',
      position: slot.pos,
      detailedRole: slot.role,
      overall,
      age,
      condition: 96,
      morale: 'Boa',
      wage: Math.max(8_000, Math.round(wageBase / 1000) * 1000),
      marketValue,
      contractYears,
      preferredFoot: idx % 4 === 0 ? 'Canhoto' : idx % 9 === 0 ? 'Ambidestro' : 'Destro',
      specialSkill,
      matches: 0,
      goals: 0,
      assists: 0,
      yellowCards: 0,
      redCards: 0,
      isSuspended: false,
      injuryWeeks: 0,
      isStarter: slot.starter,
      isSubstitute: !slot.starter && idx < 18,
      squadNumber: slot.num,
      ratingAverage: 6.5,
      trainingProgress: 0,
      seasonStartOverall: overall,
      potential: Math.min(95, overall + (age <= 22 ? 9 : age <= 26 ? 4 : 1)),
      individualTrainingFocus: 'EQUILIBRADO',
    };
  });

  const starters = squad.filter((p) => p.isStarter);
  const optimalTakers = pickOptimalSetPieceTakers(starters);
  const logoUrl = buildCustomCrestSvgDataUri({
    initials: draft.initials,
    primaryColor: draft.primaryColor,
    secondaryColor: draft.secondaryColor,
    textColor: draft.textColor,
    pattern: draft.crestPattern,
  });

  const cleanDivision: Division =
    draft.division === 'EU' ? 'EU' : (draft.division as Division);

  return {
    ...templateClub,
    name: draft.name.trim() || 'Atlético Novo Horizonte',
    shortName: draft.shortName.trim() || draft.name.trim().slice(0, 14) || 'Novo Horizonte',
    initials: draft.initials.trim().toUpperCase().slice(0, 3) || 'CNH',
    state: isEng ? templateClub.state : draft.state,
    country: isEng ? 'Inglaterra' : 'Brasil',
    division: cleanDivision,
    europeanLeagueId: isEng ? draft.europeanLeagueId || templateClub.europeanLeagueId : undefined,
    reputation: defaults.reputation,
    colors: {
      primary: draft.primaryColor,
      secondary: draft.secondaryColor,
      text: draft.textColor,
    },
    logoUrl,
    isCustomClub: true,
    isUser: true,
    managerName: managerName.trim() || 'Técnico',
    stadium: {
      ...templateClub.stadium,
      name: draft.stadiumName.trim() || `Arena ${draft.shortName.trim() || 'Central'}`,
      capacity: defaults.capacity,
      level: Math.max(1, defaults.reputation - 1),
      ticketPrice: isEng ? 110 : defaults.reputation >= 4 ? 75 : defaults.reputation >= 3 ? 45 : 28,
    },
    finances: {
      ...templateClub.finances,
      balance: defaults.balance,
      weeklySponsor: Math.round(defaults.balance * 0.045),
      seasonTicketHolders: Math.max(1200, Math.round(defaults.fans * 0.08)),
      youthAcademyLevel: draft.squadArchetype === 'JOVEM_PROMISSOR' ? 2 : 1,
    },
    tactics: {
      ...templateClub.tactics,
      formation: '4-3-3',
      mentality: 'Equilibrado',
      marking: 'Normal',
      passing: 'Misto',
      ...optimalTakers,
      cornerRoutine: 'SEGUNDO_PAU',
      freekickRoutine: 'DIRETO_BARREIRA',
    },
    squad,
  };
}
