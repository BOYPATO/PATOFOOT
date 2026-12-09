import type React from 'react';
import { Club } from '../types/game';

function normalizeHex(hex?: string, fallback = '#7ee259'): string {
  if (!hex || typeof hex !== 'string') return fallback;
  const clean = hex.trim().replace('#', '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return `#${clean
      .split('')
      .map((c) => c + c)
      .join('')}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return `#${clean}`;
  }
  return fallback;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const full = normalizeHex(hex).replace('#', '');
  return {
    r: parseInt(full.slice(0, 2), 16) || 0,
    g: parseInt(full.slice(2, 4), 16) || 0,
    b: parseInt(full.slice(4, 6), 16) || 0,
  };
}

function getLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

export interface ClubThemeTokens {
  primary: string;
  secondary: string;
  spotlightColor: string;
  spotlightRgbaStrong: string;
  spotlightRgbaSoft: string;
  accentLine: string;
  cssVars: React.CSSProperties;
}

/**
 * Derives safe, high-contrast club-reactive CSS variables for dark obsidian surfaces.
 * Automatically lifts near-black club primaries (e.g. Botafogo, Corinthians, Atlético-MG)
 * to a crisp luminous tint so hero spotlights and trims always feel alive.
 */
export function resolveClubTheme(club?: Club | null): ClubThemeTokens {
  const rawPrimary = normalizeHex(club?.colors?.primary, '#22c55e');
  const rawSecondary = normalizeHex(club?.colors?.secondary, '#f8fafc');

  const primaryLum = getLuminance(rawPrimary);
  const secondaryLum = getLuminance(rawSecondary);

  // If primary is near-black, lift with secondary or cool platinum so glow is visible on obsidian
  const spotlightColor =
    primaryLum < 0.14
      ? secondaryLum > 0.2 && secondaryLum < 0.92
        ? rawSecondary
        : '#94a3b8'
      : rawPrimary;

  const { r, g, b } = hexToRgb(spotlightColor);
  const { r: r2, g: g2, b: b2 } = hexToRgb(rawSecondary);

  const spotlightRgbaStrong = `rgba(${r}, ${g}, ${b}, 0.28)`;
  const spotlightRgbaSoft = `rgba(${r}, ${g}, ${b}, 0.10)`;
  const secondaryGlow = `rgba(${r2}, ${g2}, ${b2}, 0.12)`;

  const accentLine = `linear-gradient(90deg, ${spotlightColor} 0%, ${rawSecondary} 55%, ${spotlightColor} 100%)`;

  const cssVars = {
    '--club-primary': rawPrimary,
    '--club-secondary': rawSecondary,
    '--club-spotlight': spotlightColor,
    '--club-glow-strong': spotlightRgbaStrong,
    '--club-glow-soft': spotlightRgbaSoft,
    '--club-glow-secondary': secondaryGlow,
    '--club-accent-line': accentLine,
  } as React.CSSProperties;

  return {
    primary: rawPrimary,
    secondary: rawSecondary,
    spotlightColor,
    spotlightRgbaStrong,
    spotlightRgbaSoft,
    accentLine,
    cssVars,
  };
}
