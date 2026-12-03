import React, { useId } from 'react';
import { ClubKitDesign } from '../types/game';
import { getContrastingKitTextColor } from '../utils/clubKitEngine';

interface ClubKitSvgProps {
  kit: ClubKitDesign;
  initials: string;
  squadNumber?: string;
  size?: 'sm' | 'md' | 'lg';
  showShorts?: boolean;
  className?: string;
}

export const ClubKitSvg: React.FC<ClubKitSvgProps> = ({
  kit,
  initials,
  squadNumber = '10',
  size = 'md',
  showShorts = true,
  className = '',
}) => {
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const shirtClipId = `kit-shirt-clip-${safeId}`;
  const shadeGradId = `kit-shade-grad-${safeId}`;

  const primary = kit.primary || '#1D4ED8';
  const secondary = kit.secondary || '#FFFFFF';
  const accent = kit.accent || getContrastingKitTextColor(primary);
  const shortsColor = kit.shortsColor || '#111827';
  const shortsTrim = secondary;

  const dimensions =
    size === 'sm'
      ? { width: 52, height: showShorts ? 72 : 52 }
      : size === 'lg'
      ? { width: 152, height: showShorts ? 210 : 148 }
      : { width: 108, height: showShorts ? 150 : 106 };

  const viewBox = showShorts ? '0 0 140 194' : '0 0 140 136';

  const shirtPath =
    'M46 16 L58 10 Q70 20 82 10 L94 16 L128 34 L118 62 L100 54 L100 124 L40 124 L40 54 L22 62 L12 34 Z';

  return (
    <svg
      width={dimensions.width}
      height={dimensions.height}
      viewBox={viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={`Uniforme ${initials}`}
    >
      <defs>
        <clipPath id={shirtClipId}>
          <path d={shirtPath} />
        </clipPath>
        <linearGradient id={shadeGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.18" />
          <stop offset="22%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.12" />
          <stop offset="78%" stopColor="#000000" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
        </linearGradient>
      </defs>

      {/* Jersey Base & Pattern */}
      <g clipPath={`url(#${shirtClipId})`}>
        <rect x="0" y="0" width="140" height="132" fill={primary} />

        {kit.pattern === 'VERTICAL_STRIPES' && (
          <>
            <rect x="44" y="8" width="11" height="122" fill={secondary} />
            <rect x="64.5" y="8" width="11" height="122" fill={secondary} />
            <rect x="85" y="8" width="11" height="122" fill={secondary} />
          </>
        )}

        {kit.pattern === 'HORIZONTAL_HOOPS' && (
          <>
            <rect x="10" y="28" width="120" height="14" fill={secondary} />
            <rect x="10" y="56" width="120" height="14" fill={secondary} />
            <rect x="10" y="84" width="120" height="14" fill={secondary} />
            <rect x="10" y="110" width="120" height="14" fill={secondary} />
          </>
        )}

        {kit.pattern === 'DIAGONAL_SASH' && (
          <polygon points="32,126 56,126 114,16 90,16" fill={secondary} />
        )}

        {kit.pattern === 'HALF_AND_HALF' && (
          <rect x="70" y="0" width="70" height="132" fill={secondary} />
        )}

        {kit.pattern === 'CHEST_BAND' && (
          <rect x="10" y="47" width="120" height="24" fill={secondary} />
        )}

        {/* Sleeve Cuffs */}
        <path d="M12 34 L22 62 L28 59 L18 31 Z" fill={secondary} opacity="0.92" />
        <path d="M128 34 L118 62 L112 59 L122 31 Z" fill={secondary} opacity="0.92" />

        {/* Collar Trim */}
        <path
          d="M55 11 Q70 25 85 11"
          stroke={secondary}
          strokeWidth="4.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Subtle 3D Fabric Shading */}
        <rect x="0" y="0" width="140" height="132" fill={`url(#${shadeGradId})`} />
      </g>

      {/* Jersey Outline */}
      <path
        d={shirtPath}
        stroke="rgba(148, 163, 184, 0.45)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Crest Shield on Left Chest */}
      <g transform="translate(81, 32)">
        <path
          d="M0 2 C0 0.9 0.9 0 2 0 H12 C13.1 0 14 0.9 14 2 V9.5 C14 13 7 16 7 16 C7 16 0 13 0 9.5 Z"
          fill={secondary}
          stroke={accent}
          strokeWidth="1"
        />
        <text
          x="7"
          y="10"
          textAnchor="middle"
          fontSize="5"
          fontWeight="800"
          fill={getContrastingKitTextColor(secondary)}
          fontFamily="ui-monospace, SFMono-Regular, monospace"
        >
          {(initials || 'CLB').slice(0, 3)}
        </text>
      </g>

      {/* Squad Number */}
      {squadNumber && (
        <text
          x="70"
          y="96"
          textAnchor="middle"
          fontSize="28"
          fontWeight="900"
          fill={accent}
          stroke={accent === '#FFFFFF' ? 'rgba(15,23,42,0.55)' : 'rgba(255,255,255,0.45)'}
          strokeWidth="1.2"
          paintOrder="stroke"
          fontFamily="ui-monospace, SFMono-Regular, monospace"
        >
          {squadNumber}
        </text>
      )}

      {/* Matching Shorts */}
      {showShorts && (
        <g transform="translate(0, 132)">
          <path
            d="M42 4 H98 L104 54 H74 L70 34 L66 54 H36 Z"
            fill={shortsColor}
            stroke="rgba(148, 163, 184, 0.4)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <rect x="42" y="4" width="56" height="4.5" fill={shortsTrim} opacity="0.85" />
          <line
            x1="44"
            y1="10"
            x2="39"
            y2="52"
            stroke={shortsTrim}
            strokeWidth="2.5"
            opacity="0.8"
          />
          <line
            x1="96"
            y1="10"
            x2="101"
            y2="52"
            stroke={shortsTrim}
            strokeWidth="2.5"
            opacity="0.8"
          />
        </g>
      )}
    </svg>
  );
};
