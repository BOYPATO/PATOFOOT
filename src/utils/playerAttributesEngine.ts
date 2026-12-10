import { DetailedRole, Player, PlayerAttributes, PlayerPlayStyleId } from '../types/game';

export interface PlayStyleMeta {
  id: PlayerPlayStyleId;
  name: string;
  shortTag: string;
  description: string;
  matchEffectSummary: string;
}

export const PLAYSTYLE_CATALOG: Record<PlayerPlayStyleId, PlayStyleMeta> = {
  MATADOR: {
    id: 'MATADOR',
    name: 'Matador',
    shortTag: 'MAT',
    description: 'Atacante letal dentro da área, especialista em finalizações de primeira e pênaltis.',
    matchEffectSummary: '+4,5% de conversão em finalizações e maior presença de gols na área',
  },
  MAESTRO: {
    id: 'MAESTRO',
    name: 'Maestro',
    shortTag: 'MAE',
    description: 'Cérebro do meio-campo, dita o ritmo com passes verticais e lançamentos cirúrgicos.',
    matchEffectSummary: '+45% de peso em assistências e bônus de precisão em faltas/escanteios',
  },
  VELOCISTA: {
    id: 'VELOCISTA',
    name: 'Velocista',
    shortTag: 'VEL',
    description: 'Explosão pura no 1x1 e arrancadas em contra-ataques pelas pontas ou entrelinhas.',
    matchEffectSummary: '+2,5% de conversão em transições rápidas e maior volume ofensivo',
  },
  PAREDAO: {
    id: 'PAREDAO',
    name: 'Paredão',
    shortTag: 'PAR',
    description: 'Goleiro de reflexos felinos, seguro em bolas aéreas e especialista em defesas difíceis.',
    matchEffectSummary: '+4,5% de probabilidade de defesa em chutes a gol adversários',
  },
  XERIFE: {
    id: 'XERIFE',
    name: 'Xerife',
    shortTag: 'XER',
    description: 'Defensor de imposição física, leitura impecável de cobertura e liderança na última linha.',
    matchEffectSummary: 'Reduz volume de chances claras do rival e eleva nota de liderança',
  },
  GARCOM: {
    id: 'GARCOM',
    name: 'Garçom',
    shortTag: 'GAR',
    description: 'Especialista em cruzamentos milimétricos, ultrapassagens e assistências decisivas.',
    matchEffectSummary: '+50% de peso em assistências e +5 na nota de cobrança de escanteios',
  },
  MOTORZINHO: {
    id: 'MOTORZINHO',
    name: 'Motorzinho',
    shortTag: 'MOT',
    description: 'Incansável na marcação e transição box-to-box do primeiro ao último minuto.',
    matchEffectSummary: 'Desgaste físico 28% menor durante a partida e solidez no meio-campo',
  },
  BOLA_PARADA: {
    id: 'BOLA_PARADA',
    name: 'Bola Parada',
    shortTag: 'BP',
    description: 'Pé calibrado para faltas frontais, escanteios fechados e cobranças de pênalti.',
    matchEffectSummary: '+6 de precisão em faltas, escanteios e cobranças de pênalti',
  },
  VERSATIL: {
    id: 'VERSATIL',
    name: 'Versátil',
    shortTag: 'VER',
    description: 'Jogador equilibrado e disciplinado taticamente, cumpre múltiplas funções sem queda.',
    matchEffectSummary: 'Consistência tática entre setores e resposta confiável sob pressão',
  },
};

const CURATED_STAR_PLAYSTYLES: Record<string, PlayerPlayStyleId> = {
  'kylian mbappe': 'VELOCISTA',
  'vinicius junior': 'VELOCISTA',
  'vini jr': 'VELOCISTA',
  'nico williams': 'VELOCISTA',
  'rafael leao': 'VELOCISTA',
  'ousmane dembele': 'VELOCISTA',
  'mohamed salah': 'VELOCISTA',
  'lamine yamal': 'VELOCISTA',
  'bukayo saka': 'VELOCISTA',
  'luiz henrique': 'VELOCISTA',
  'estevao': 'VELOCISTA',
  'erling haaland': 'MATADOR',
  'harry kane': 'MATADOR',
  'robert lewandowski': 'MATADOR',
  'lautaro martinez': 'MATADOR',
  'viktor gyokeres': 'MATADOR',
  'victor osimhen': 'MATADOR',
  'pedro': 'MATADOR',
  'yuri alberto': 'MATADOR',
  'hulK': 'MATADOR',
  'hulk': 'MATADOR',
  'karim benzema': 'MATADOR',
  'cristiano ronaldo': 'MATADOR',
  'kevin de bruyne': 'MAESTRO',
  'pedri': 'MAESTRO',
  'lionel messi': 'MAESTRO',
  'luka modric': 'MAESTRO',
  'florian wirtz': 'MAESTRO',
  'martin odegaard': 'MAESTRO',
  'giorgian de arrascaeta': 'MAESTRO',
  'arrascaeta': 'MAESTRO',
  'rodri': 'MAESTRO',
  'vitinha': 'MAESTRO',
  'ganso': 'MAESTRO',
  'alan patrick': 'MAESTRO',
  'rodrigo garro': 'MAESTRO',
  'matheus pereira': 'MAESTRO',
  'jude bellingham': 'MOTORZINHO',
  'federico valverde': 'MOTORZINHO',
  'declan rice': 'MOTORZINHO',
  'ngolo kante': 'MOTORZINHO',
  'eduardo camavinga': 'MOTORZINHO',
  'gavi': 'MOTORZINHO',
  'gerson': 'MOTORZINHO',
  'mikel jauregizar': 'MOTORZINHO',
  'trent alexander-arnold': 'BOLA_PARADA',
  'bruno fernandes': 'BOLA_PARADA',
  'hakan calhanoglu': 'BOLA_PARADA',
  'james ward-prowse': 'BOLA_PARADA',
  'raphael veiga': 'BOLA_PARADA',
  'oihan sancet': 'MAESTRO',
  'federico dimarco': 'GARCOM',
  'achraf hakimi': 'GARCOM',
  'andy robertson': 'GARCOM',
  'grimaldo': 'GARCOM',
  'alejandro grimaldo': 'GARCOM',
  'guilherme arana': 'GARCOM',
  'piquerez': 'GARCOM',
  'virgil van dijk': 'XERIFE',
  'william saliba': 'XERIFE',
  'antonio rudiger': 'XERIFE',
  'alessandro bastoni': 'XERIFE',
  'gabriel magalhaes': 'XERIFE',
  'dani vivian': 'XERIFE',
  'aymeric laporte': 'XERIFE',
  'gustavo gomez': 'XERIFE',
  'marquinhos': 'XERIFE',
  'thibaut courtois': 'PAREDAO',
  'alisson': 'PAREDAO',
  'alisson becker': 'PAREDAO',
  'gianluigi donnarumma': 'PAREDAO',
  'jan oblak': 'PAREDAO',
  'unai simon': 'PAREDAO',
  'mike maignan': 'PAREDAO',
  'ederson': 'PAREDAO',
  'weverton': 'PAREDAO',
  'john': 'PAREDAO',
  'rossi': 'PAREDAO',
};

function normalizeLookupName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function clampAttr(val: number): number {
  return Math.max(35, Math.min(99, Math.round(val)));
}

export function inferPlayerPlayStyleId(player: Player): PlayerPlayStyleId {
  if (player.playStyle && PLAYSTYLE_CATALOG[player.playStyle]) {
    return player.playStyle;
  }

  const normalized = normalizeLookupName(player.name);
  if (CURATED_STAR_PLAYSTYLES[normalized]) {
    return CURATED_STAR_PLAYSTYLES[normalized];
  }

  const skill = normalizeLookupName(player.specialSkill || '');
  if (player.position === 'GK' || skill.includes('pared') || skill.includes('reflex')) {
    return 'PAREDAO';
  }
  if (skill.includes('bola parada') || skill.includes('falta') || skill.includes('batedor')) {
    return 'BOLA_PARADA';
  }
  if (skill.includes('garcom') || skill.includes('cruzamento')) {
    return 'GARCOM';
  }
  if (skill.includes('maestro') || skill.includes('visao') || skill.includes('passe')) {
    return 'MAESTRO';
  }
  if (skill.includes('veloc') || skill.includes('drible') || skill.includes('explos')) {
    return 'VELOCISTA';
  }
  if (skill.includes('artilh') || skill.includes('finaliz') || skill.includes('matador') || skill.includes('clinic')) {
    return 'MATADOR';
  }
  if (skill.includes('xerif') || skill.includes('lider') || skill.includes('zagueir')) {
    return 'XERIFE';
  }
  if (skill.includes('motor') || skill.includes('folego') || skill.includes('cao de guarda')) {
    return 'MOTORZINHO';
  }

  const h = hashSeed(`${player.id}_${player.name}`) % 10;
  switch (player.detailedRole) {
    case 'GOL':
      return 'PAREDAO';
    case 'ZAG':
      return h < 7 ? 'XERIFE' : 'VERSATIL';
    case 'LAT':
      return h < 4 ? 'GARCOM' : h < 8 ? 'VELOCISTA' : 'MOTORZINHO';
    case 'VOL':
      return h < 5 ? 'MOTORZINHO' : h < 8 ? 'XERIFE' : 'MAESTRO';
    case 'MEI':
      return h < 5 ? 'MAESTRO' : h < 8 ? 'BOLA_PARADA' : 'GARCOM';
    case 'ATA':
      return h < 5 ? 'MATADOR' : h < 8 ? 'VELOCISTA' : 'BOLA_PARADA';
    default:
      return 'VERSATIL';
  }
}

export function resolvePlayerPlayStyle(player: Player): PlayStyleMeta {
  return PLAYSTYLE_CATALOG[inferPlayerPlayStyleId(player)];
}

export function resolvePlayerAttributes(player: Player): PlayerAttributes {
  if (
    player.attributes &&
    typeof player.attributes.pace === 'number' &&
    typeof player.attributes.shooting === 'number'
  ) {
    return player.attributes;
  }

  const ovr = player.overall;
  const playStyleId = inferPlayerPlayStyleId(player);
  const seed = hashSeed(`${player.id}_${player.name}`);
  const jitter = (offset: number) => ((seed >> offset) % 7) - 3; // -3..+3

  const agePaceDelta =
    player.age <= 24 ? 5 : player.age <= 28 ? 2 : player.age <= 31 ? -3 : -8;
  const agePhysicalDelta =
    player.age <= 21 ? -3 : player.age <= 29 ? 3 : player.age <= 33 ? 0 : -4;

  const roleWeights: Record<
    DetailedRole,
    { pace: number; shooting: number; passing: number; defending: number; physical: number; setPieces: number }
  > = {
    GOL: { pace: 0.62, shooting: 0.42, passing: 0.74, defending: 1.03, physical: 0.89, setPieces: 0.48 },
    ZAG: { pace: 0.79, shooting: 0.54, passing: 0.76, defending: 1.02, physical: 0.96, setPieces: 0.66 },
    LAT: { pace: 0.97, shooting: 0.71, passing: 0.89, defending: 0.88, physical: 0.91, setPieces: 0.84 },
    VOL: { pace: 0.82, shooting: 0.72, passing: 0.91, defending: 0.94, physical: 0.94, setPieces: 0.79 },
    MEI: { pace: 0.86, shooting: 0.87, passing: 1.01, defending: 0.63, physical: 0.83, setPieces: 0.93 },
    ATA: { pace: 0.95, shooting: 1.01, passing: 0.83, defending: 0.47, physical: 0.89, setPieces: 0.86 },
  };

  const w = roleWeights[player.detailedRole] || roleWeights.MEI;

  let pace = ovr * w.pace + agePaceDelta + jitter(0);
  let shooting = ovr * w.shooting + jitter(3);
  let passing = ovr * w.passing + jitter(6);
  let defending = ovr * w.defending + jitter(9);
  let physical = ovr * w.physical + agePhysicalDelta + jitter(12);
  let setPieces = ovr * w.setPieces + jitter(15);

  // PlayStyle signature specialization
  if (playStyleId === 'MATADOR') {
    shooting += 5;
    physical += 2;
    setPieces += 3;
  } else if (playStyleId === 'MAESTRO') {
    passing += 6;
    setPieces += 4;
  } else if (playStyleId === 'VELOCISTA') {
    pace += 7;
    shooting += 2;
  } else if (playStyleId === 'PAREDAO') {
    defending += 5;
    physical += 3;
  } else if (playStyleId === 'XERIFE') {
    defending += 5;
    physical += 5;
  } else if (playStyleId === 'GARCOM') {
    passing += 5;
    pace += 3;
    setPieces += 4;
  } else if (playStyleId === 'MOTORZINHO') {
    physical += 7;
    pace += 3;
    defending += 3;
  } else if (playStyleId === 'BOLA_PARADA') {
    setPieces += 10;
    passing += 3;
    shooting += 3;
  } else if (playStyleId === 'VERSATIL') {
    passing += 2;
    defending += 2;
    physical += 2;
  }

  if (player.preferredFoot === 'Canhoto' || player.preferredFoot === 'Ambidestro') {
    setPieces += 2;
    passing += 1;
  }

  if ((player.secondaryRoles?.length || 0) > 0) {
    passing += 1;
    physical += 1;
  }

  return {
    pace: clampAttr(pace),
    shooting: clampAttr(shooting),
    passing: clampAttr(passing),
    defending: clampAttr(defending),
    physical: clampAttr(physical),
    setPieces: clampAttr(setPieces),
  };
}

export interface PlayerMatchPlayStyleBoost {
  playStyle: PlayStyleMeta;
  goalConversionBonus: number;
  goalSelectionWeight: number;
  assistSelectionWeight: number;
  keeperSaveBonus: number;
  staminaDrainMultiplier: number;
  setPieceBonus: number;
}

export function getPlayerMatchPlayStyleBoost(player: Player | undefined): PlayerMatchPlayStyleBoost {
  if (!player) {
    return {
      playStyle: PLAYSTYLE_CATALOG.VERSATIL,
      goalConversionBonus: 0,
      goalSelectionWeight: 1,
      assistSelectionWeight: 1,
      keeperSaveBonus: 0,
      staminaDrainMultiplier: 1,
      setPieceBonus: 0,
    };
  }
  const playStyle = resolvePlayerPlayStyle(player);
  switch (playStyle.id) {
    case 'MATADOR':
      return {
        playStyle,
        goalConversionBonus: 0.045,
        goalSelectionWeight: 1.45,
        assistSelectionWeight: 1.0,
        keeperSaveBonus: 0,
        staminaDrainMultiplier: 1.0,
        setPieceBonus: 2,
      };
    case 'VELOCISTA':
      return {
        playStyle,
        goalConversionBonus: 0.025,
        goalSelectionWeight: 1.25,
        assistSelectionWeight: 1.15,
        keeperSaveBonus: 0,
        staminaDrainMultiplier: 1.02,
        setPieceBonus: 0,
      };
    case 'MAESTRO':
      return {
        playStyle,
        goalConversionBonus: 0.015,
        goalSelectionWeight: 1.05,
        assistSelectionWeight: 1.45,
        keeperSaveBonus: 0,
        staminaDrainMultiplier: 0.96,
        setPieceBonus: 4,
      };
    case 'GARCOM':
      return {
        playStyle,
        goalConversionBonus: 0.01,
        goalSelectionWeight: 0.95,
        assistSelectionWeight: 1.5,
        keeperSaveBonus: 0,
        staminaDrainMultiplier: 0.95,
        setPieceBonus: 5,
      };
    case 'PAREDAO':
      return {
        playStyle,
        goalConversionBonus: 0,
        goalSelectionWeight: 1.0,
        assistSelectionWeight: 1.0,
        keeperSaveBonus: 0.045,
        staminaDrainMultiplier: 0.9,
        setPieceBonus: 0,
      };
    case 'XERIFE':
      return {
        playStyle,
        goalConversionBonus: 0.005,
        goalSelectionWeight: 1.0,
        assistSelectionWeight: 0.9,
        keeperSaveBonus: 0,
        staminaDrainMultiplier: 0.95,
        setPieceBonus: 0,
      };
    case 'MOTORZINHO':
      return {
        playStyle,
        goalConversionBonus: 0.01,
        goalSelectionWeight: 1.05,
        assistSelectionWeight: 1.15,
        keeperSaveBonus: 0,
        staminaDrainMultiplier: 0.72,
        setPieceBonus: 0,
      };
    case 'BOLA_PARADA':
      return {
        playStyle,
        goalConversionBonus: 0.02,
        goalSelectionWeight: 1.1,
        assistSelectionWeight: 1.25,
        keeperSaveBonus: 0,
        staminaDrainMultiplier: 0.98,
        setPieceBonus: 6,
      };
    default:
      return {
        playStyle,
        goalConversionBonus: 0.008,
        goalSelectionWeight: 1.05,
        assistSelectionWeight: 1.05,
        keeperSaveBonus: 0,
        staminaDrainMultiplier: 0.94,
        setPieceBonus: 1,
      };
  }
}
