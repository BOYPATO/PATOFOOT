import { Club, ClubKitConfig, ClubKitDesign, KitPatternType } from '../types/game';

export const KIT_PATTERN_OPTIONS: Array<{
  id: KitPatternType;
  label: string;
  shortLabel: string;
}> = [
  { id: 'SOLID', label: 'Liso Clássico', shortLabel: 'Liso' },
  { id: 'VERTICAL_STRIPES', label: 'Listras Verticais', shortLabel: 'Vertical' },
  { id: 'HORIZONTAL_HOOPS', label: 'Faixas Horizontais', shortLabel: 'Horizontal' },
  { id: 'DIAGONAL_SASH', label: 'Faixa Diagonal', shortLabel: 'Diagonal' },
  { id: 'HALF_AND_HALF', label: 'Bicolor Meio-a-Meio', shortLabel: 'Meio-a-Meio' },
  { id: 'CHEST_BAND', label: 'Faixa no Peito', shortLabel: 'Peito' },
];

export const KIT_COLOR_PALETTE: string[] = [
  '#DC2626', // Vermelho
  '#B91C1C', // Grená
  '#15803D', // Verde Esmeralda
  '#047857', // Verde Musgo
  '#1D4ED8', // Azul Royal
  '#0284C7', // Azul Celeste
  '#1E3A8A', // Azul Marinho
  '#FACC15', // Amarelo Ouro
  '#F97316', // Laranja
  '#7C3AED', // Roxo
  '#111827', // Preto
  '#334155', // Grafite
  '#F8FAFC', // Branco
  '#E2E8F0', // Prata
];

export function getContrastingKitTextColor(hexColor: string): string {
  const clean = (hexColor || '#111827').replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#0F172A' : '#FFFFFF';
}

function inferDefaultPattern(club: Club): KitPatternType {
  const id = (club.id || '').toLowerCase();
  if (id === 'fla' || id === 'sao' || id === 'spo' || id === 'cap' || id === 'vit') {
    return 'HORIZONTAL_HOOPS';
  }
  if (id === 'gre' || id === 'bot' || id === 'cam' || id === 'flu' || id === 'bah' || id === 'for' || id === 'juv') {
    return 'VERTICAL_STRIPES';
  }
  if (id === 'vas' || id === 'riv' || id === 'pon') {
    return 'DIAGONAL_SASH';
  }
  if (id === 'boc' || id === 'san' || id === 'ctb') {
    return 'CHEST_BAND';
  }
  return 'SOLID';
}

export function resolveClubKitConfig(club: Club): ClubKitConfig {
  if (club.kitConfig?.home && club.kitConfig?.away) {
    return club.kitConfig;
  }

  const homePrimary = club.colors?.primary || '#1D4ED8';
  const homeSecondary = club.colors?.secondary || '#FFFFFF';
  const isHomeWhite =
    homePrimary.toUpperCase() === '#FFFFFF' ||
    homePrimary.toUpperCase() === '#F8FAFC' ||
    homePrimary.toUpperCase() === '#FAFAFA';

  const home: ClubKitDesign = {
    pattern: inferDefaultPattern(club),
    primary: homePrimary,
    secondary: homeSecondary,
    accent: getContrastingKitTextColor(homePrimary),
    shortsColor: isHomeWhite ? '#111827' : '#F8FAFC',
    socksColor: homePrimary,
  };

  const awayPrimary = isHomeWhite ? '#111827' : '#F8FAFC';
  const away: ClubKitDesign = {
    pattern: 'CHEST_BAND',
    primary: awayPrimary,
    secondary: isHomeWhite ? homeSecondary : homePrimary,
    accent: getContrastingKitTextColor(awayPrimary),
    shortsColor: isHomeWhite ? '#111827' : homePrimary,
    socksColor: awayPrimary,
  };

  return { home, away };
}
