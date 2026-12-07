import React from 'react';
import type { CardMaterial, CardSeal, Rank, Suit } from '../types';
import { RANK_SHORT } from '../data/catalog';

export const SUIT_COLORS: Record<
  Suit,
  { primary: string; secondary: string; lightBg: string; labelClass: string }
> = {
  oros: {
    primary: '#D97706',
    secondary: '#92400E',
    lightBg: '#FEF3C7',
    labelClass: 'text-amber-700 dark:text-amber-400',
  },
  copas: {
    primary: '#DC2626',
    secondary: '#7F1D1D',
    lightBg: '#FEE2E2',
    labelClass: 'text-red-700 dark:text-red-400',
  },
  espadas: {
    primary: '#2563EB',
    secondary: '#1E3A8A',
    lightBg: '#DBEAFE',
    labelClass: 'text-blue-700 dark:text-blue-400',
  },
  bastos: {
    primary: '#15803D',
    secondary: '#14532D',
    lightBg: '#DCFCE7',
    labelClass: 'text-emerald-700 dark:text-emerald-400',
  },
};

/**
 * Pure vector paths for each Spanish suit centered in a 32x32 coordinate box (center = 16,16).
 * Used both standalone in <SuitGlyph /> and directly inside <SpanishCardSvg /> via <g transform>
 * so there are no nested <svg> sizing bugs.
 */
const SuitPaths: React.FC<{ suit: Suit }> = ({ suit }) => {
  switch (suit) {
    case 'oros':
      return (
        <g>
          <circle cx="16" cy="16" r="13" fill="#F59E0B" stroke="#92400E" strokeWidth="1.8" />
          <circle cx="16" cy="16" r="9.2" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.1" />
          <path
            d="M16 6.5 L17.8 11.8 L23 9.5 L19.8 14 L25.5 16 L19.8 18 L23 22.5 L17.8 20.2 L16 25.5 L14.2 20.2 L9 22.5 L12.2 18 L6.5 16 L12.2 14 L9 9.5 L14.2 11.8 Z"
            fill="#D97706"
          />
          <circle cx="16" cy="16" r="3.4" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.1" />
        </g>
      );
    case 'copas':
      return (
        <g>
          <path
            d="M7.5 7 H24.5 L22.5 14.5 C22 18.2 19.3 20.4 17.4 21 V25 H21.5 V28 H10.5 V25 H14.6 V21 C12.7 20.4 10 18.2 9.5 14.5 Z"
            fill="#DC2626"
            stroke="#7F1D1D"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <ellipse
            cx="16"
            cy="7"
            rx="8.5"
            ry="2.2"
            fill="#FCA5A5"
            stroke="#7F1D1D"
            strokeWidth="1.4"
          />
          <path
            d="M12 12.2 H20"
            stroke="#FECACA"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="16" cy="22.8" r="1.7" fill="#FCA5A5" stroke="#7F1D1D" strokeWidth="1" />
        </g>
      );
    case 'espadas':
      return (
        <g>
          {/* Blade */}
          <path
            d="M16 3 L19.2 8.5 L18.2 21 H13.8 L12.8 8.5 Z"
            fill="#3B82F6"
            stroke="#1E3A8A"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <line x1="16" y1="6" x2="16" y2="20" stroke="#DBEAFE" strokeWidth="1.3" />
          {/* Crossguard */}
          <path
            d="M8.5 21 H23.5 C23.5 22.8 22 23.6 20 23.6 H12 C10 23.6 8.5 22.8 8.5 21 Z"
            fill="#F59E0B"
            stroke="#78350F"
            strokeWidth="1.3"
          />
          {/* Hilt & Pommel */}
          <rect x="14.5" y="23.6" width="3" height="4.2" rx="0.8" fill="#1E3A8A" />
          <circle cx="16" cy="28.6" r="2" fill="#F59E0B" stroke="#78350F" strokeWidth="1.1" />
        </g>
      );
    case 'bastos':
      return (
        <g>
          {/* Oak club body */}
          <path
            d="M12.2 27.5 L13.8 11.5 C13.9 6.5 15 4 16.5 4 C18.2 4 19.1 6.5 19.2 11.5 L20.4 27.5 Z"
            fill="#16A34A"
            stroke="#14532D"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          {/* Knots & branches */}
          <path
            d="M13.3 13.5 L10 11.2 M19.4 16.2 L22.6 13.8 M12.8 20.8 L10.2 19.2"
            stroke="#14532D"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <ellipse
            cx="16.3"
            cy="27.2"
            rx="4.3"
            ry="1.8"
            fill="#4ADE80"
            stroke="#14532D"
            strokeWidth="1.3"
          />
          <circle cx="16.3" cy="9.2" r="1.6" fill="#BBF7D0" />
        </g>
      );
  }
};

export const SuitGlyph: React.FC<{ suit: Suit; className?: string }> = ({
  suit,
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <SuitPaths suit={suit} />
  </svg>
);

/** Places SuitPaths centered at (cx, cy) with desired pixel size inside a 100x140 card SVG */
const CardPip: React.FC<{
  suit: Suit;
  cx: number;
  cy: number;
  size: number;
  inverted?: boolean;
}> = ({ suit, cx, cy, size, inverted = false }) => {
  const scale = size / 32;
  return (
    <g
      transform={`translate(${cx}, ${cy}) ${inverted ? 'rotate(180)' : ''} scale(${scale}) translate(-16, -16)`}
    >
      <SuitPaths suit={suit} />
    </g>
  );
};

export const CardBackArt: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 100 140" className={className} aria-hidden="true">
    <rect x="2" y="2" width="96" height="136" rx="8" fill="#111111" stroke="#D4D4D8" strokeWidth="2" />
    <rect
      x="8"
      y="8"
      width="84"
      height="124"
      rx="5"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="1.3"
      strokeOpacity="0.85"
    />
    <path
      d="M8 18 L18 8 M82 8 L92 18 M8 122 L18 132 M82 132 L92 122"
      stroke="#FFFFFF"
      strokeWidth="1.3"
      strokeOpacity="0.7"
    />
    <circle cx="50" cy="70" r="26" fill="none" stroke="#FFFFFF" strokeWidth="1.4" strokeOpacity="0.88" />
    <circle cx="50" cy="70" r="15" fill="none" stroke="#F59E0B" strokeWidth="1.4" />
    <path
      d="M50 38 L54 55 L68 45 L58 60 L78 70 L58 80 L68 95 L54 85 L50 102 L46 85 L32 95 L42 80 L22 70 L42 60 L32 45 L46 55 Z"
      fill="#FFFFFF"
      fillOpacity="0.92"
    />
    <circle cx="50" cy="70" r="7" fill="#111111" stroke="#F59E0B" strokeWidth="1.5" />
  </svg>
);

const CourtIllustration: React.FC<{ suit: Suit; rank: 10 | 11 | 12 }> = ({ suit, rank }) => {
  const c = SUIT_COLORS[suit];
  const isRey = rank === 12;
  const isCaballo = rank === 11;

  return (
    <g>
      {/* Inner court frame strictly inside [24..76] x [28..112] */}
      <rect
        x="24"
        y="28"
        width="52"
        height="84"
        rx="5"
        fill={c.lightBg}
        fillOpacity="0.55"
        stroke={c.primary}
        strokeWidth="1.1"
        strokeOpacity="0.6"
      />
      <line
        x1="24"
        y1="101"
        x2="76"
        y2="101"
        stroke={c.primary}
        strokeWidth="0.9"
        strokeOpacity="0.35"
      />

      {isRey ? (
        <g>
          {/* Crown */}
          <path
            d="M36 47 L39.5 36 L45 42.5 L50 33.5 L55 42.5 L60.5 36 L64 47 Z"
            fill="#F59E0B"
            stroke="#78350F"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="56" r="7.5" fill="#FDE68A" stroke="#78350F" strokeWidth="1.3" />
          <path d="M46.5 59.5 Q50 62.5 53.5 59.5" stroke="#78350F" strokeWidth="1.3" fill="none" />
          {/* Royal cloak */}
          <path
            d="M32 101 L36 67 Q50 62 64 67 L68 101 Z"
            fill={c.primary}
            stroke="#171717"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path d="M45 66 L50 101 L55 66" fill="#FFFFFF" fillOpacity="0.35" />
          <CardPip suit={suit} cx={50} cy={83} size={18} />
        </g>
      ) : isCaballo ? (
        <g>
          {/* Heraldic suit emblem behind rider */}
          <CardPip suit={suit} cx={34} cy={57} size={14} />

          {/* Horse flowing tail */}
          <path
            d="M34 76 C28 78 26.5 87 28.5 93.5 C31 89.5 33.5 86.5 36 82 Z"
            fill="#92400E"
            stroke="#171717"
            strokeWidth="1.05"
            strokeLinejoin="round"
          />

          {/* Far legs (shaded) */}
          <path
            d="M39 82 L39.5 100 L43 100 L42.5 82 Z M54 81 L54.5 100 L57.5 100 L57 80 Z"
            fill="#E5DDD0"
            stroke="#171717"
            strokeWidth="1"
            strokeLinejoin="round"
          />

          {/* Horse mane */}
          <path
            d="M53 71 Q54.5 60 59 51.5 L61.5 53 Q58 61.5 56 71 Z"
            fill="#92400E"
            stroke="#171717"
            strokeWidth="1"
            strokeLinejoin="round"
          />

          {/* Prancing steed body, neck, head, raised foreleg & near hind leg */}
          <path
            d="M34 74 Q45 71.5 54 71 L59.5 52.5 L61.5 47.5 L64 52 L71 57 L69.5 61 L63.5 60 Q62 67.5 61.5 75 L67.5 71 L72 77.5 L69.5 80 L65.5 75.5 L60.5 80.5 L61.5 100 L57.8 100 L56.5 83 Q48 84.5 40.5 83 L38.5 100 L34.8 100 L34 83 Q32 78.5 34 74 Z"
            fill="#FFFDF7"
            stroke="#171717"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />

          {/* Hooves */}
          <path
            d="M34.8 97.5 H38.6 L38.5 100 H34.8 Z M57.6 97.5 H61.4 L61.5 100 H57.8 Z M69.5 76.2 L72 77.5 L69.5 80 L68 78.2 Z"
            fill="#451A03"
          />

          {/* Horse eye & muzzle detail */}
          <circle cx="64.6" cy="55.4" r="0.95" fill="#171717" />
          <path d="M68.5 58.2 L69.8 58.8" stroke="#78350F" strokeWidth="1" strokeLinecap="round" />

          {/* Suit-colored saddle blanket (gualdrapa) */}
          <path
            d="M38 72 L55 71 L56.5 82.5 Q47 85.5 37 82.5 Z"
            fill={c.primary}
            stroke="#171717"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          <path
            d="M38.5 80 Q47 82.5 55 80"
            stroke="#FDE68A"
            strokeWidth="1.1"
            fill="none"
          />

          {/* Rider plumed hat */}
          <path
            d="M42.5 44 Q48 36 54 43 L52 46 H44 Z"
            fill={c.secondary}
            stroke="#171717"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <path
            d="M43 40 Q38 35 34.5 37.5"
            stroke="#F59E0B"
            strokeWidth="1.6"
            fill="none"
            strokeLinecap="round"
          />

          {/* Rider head */}
          <circle cx="48" cy="46" r="4.6" fill="#FDE68A" stroke="#78350F" strokeWidth="1.1" />

          {/* Rider tunic */}
          <path
            d="M43 69 L44 52.5 Q48 50.5 52 52.5 L53 69 Z"
            fill={c.primary}
            stroke="#171717"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          <line x1="48" y1="52" x2="48" y2="69" stroke="#FEF3C7" strokeWidth="1.1" />

          {/* Rider leg & boot in stirrup */}
          <path
            d="M45 69 L47.5 79.5 L44.5 82.5 L47.5 83.2 L51 79.5 L49.5 69 Z"
            fill={c.secondary}
            stroke="#171717"
            strokeWidth="1"
            strokeLinejoin="round"
          />

          {/* Rein & rider arm */}
          <path
            d="M68 59.5 Q60 63.5 55.5 62.5"
            stroke="#78350F"
            strokeWidth="1"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M50.5 55.5 L56 61.5 L52 63.5"
            fill={c.lightBg}
            stroke="#171717"
            strokeWidth="1.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ) : (
        <g>
          {/* Sota plumed cap */}
          <path d="M40 46 Q50 34 60 44 L57 49 H43 Z" fill={c.secondary} stroke="#171717" strokeWidth="1.2" />
          <path d="M58 42 Q66 36 68 39" stroke="#F59E0B" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <circle cx="50" cy="56" r="7" fill="#FDE68A" stroke="#78350F" strokeWidth="1.2" />
          {/* Page tunic */}
          <path
            d="M36 101 L40 66 H60 L64 101 Z"
            fill={c.primary}
            stroke="#171717"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <line x1="50" y1="66" x2="50" y2="101" stroke="#FEF3C7" strokeWidth="1.4" />
          <CardPip suit={suit} cx={50} cy={83} size={17} />
        </g>
      )}
    </g>
  );
};

interface PipSpec {
  x: number;
  y: number;
  size: number;
  inverted?: boolean;
}

function getPipLayout(rank: Rank): PipSpec[] {
  switch (rank) {
    case 1:
      return [{ x: 50, y: 70, size: 42 }];
    case 2:
      return [
        { x: 50, y: 45, size: 22 },
        { x: 50, y: 95, size: 22, inverted: true },
      ];
    case 3:
      return [
        { x: 50, y: 39, size: 20 },
        { x: 50, y: 70, size: 20 },
        { x: 50, y: 101, size: 20, inverted: true },
      ];
    case 4:
      return [
        { x: 37, y: 46, size: 19 },
        { x: 63, y: 46, size: 19 },
        { x: 37, y: 94, size: 19, inverted: true },
        { x: 63, y: 94, size: 19, inverted: true },
      ];
    case 5:
      return [
        { x: 36, y: 42, size: 17 },
        { x: 64, y: 42, size: 17 },
        { x: 50, y: 70, size: 18 },
        { x: 36, y: 98, size: 17, inverted: true },
        { x: 64, y: 98, size: 17, inverted: true },
      ];
    case 6:
      return [
        { x: 36, y: 40, size: 17 },
        { x: 64, y: 40, size: 17 },
        { x: 36, y: 70, size: 17 },
        { x: 64, y: 70, size: 17 },
        { x: 36, y: 100, size: 17, inverted: true },
        { x: 64, y: 100, size: 17, inverted: true },
      ];
    case 7:
      return [
        { x: 36, y: 39, size: 16 },
        { x: 64, y: 39, size: 16 },
        { x: 50, y: 54.5, size: 15 },
        { x: 36, y: 72, size: 16 },
        { x: 64, y: 72, size: 16 },
        { x: 36, y: 101, size: 16, inverted: true },
        { x: 64, y: 101, size: 16, inverted: true },
      ];
    default:
      return [];
  }
}

export const SpanishCardSvg: React.FC<{
  suit: Suit;
  rank: Rank;
  material: CardMaterial;
  seal: CardSeal;
  debilitated?: boolean;
}> = ({ suit, rank, material, seal, debilitated = false }) => {
  const c = SUIT_COLORS[suit];
  const label = RANK_SHORT[rank];
  const isCourt = rank >= 10;
  const pips = getPipLayout(rank);

  // Classic Spanish "pintas" frame breaks on top & bottom borders:
  // Oros=0 breaks, Copas=1 break, Espadas=2 breaks, Bastos=3 breaks
  const pintaBreaks =
    suit === 'oros' ? 0 : suit === 'copas' ? 1 : suit === 'espadas' ? 2 : 3;

  const renderHorizontalPinta = (y: number) => {
    const x1 = 10;
    const x2 = 90;
    if (pintaBreaks === 0) {
      return <line x1={x1} y1={y} x2={x2} y2={y} stroke={c.primary} strokeWidth="1.2" strokeOpacity="0.6" />;
    }
    if (pintaBreaks === 1) {
      return (
        <g stroke={c.primary} strokeWidth="1.2" strokeOpacity="0.6">
          <line x1={x1} y1={y} x2="45" y2={y} />
          <line x1="55" y1={y} x2={x2} y2={y} />
        </g>
      );
    }
    if (pintaBreaks === 2) {
      return (
        <g stroke={c.primary} strokeWidth="1.2" strokeOpacity="0.6">
          <line x1={x1} y1={y} x2="32" y2={y} />
          <line x1="40" y1={y} x2="60" y2={y} />
          <line x1="68" y1={y} x2={x2} y2={y} />
        </g>
      );
    }
    return (
      <g stroke={c.primary} strokeWidth="1.2" strokeOpacity="0.6">
        <line x1={x1} y1={y} x2="26" y2={y} />
        <line x1="33" y1={y} x2="46" y2={y} />
        <line x1="54" y1={y} x2="67" y2={y} />
        <line x1="74" y1={y} x2={x2} y2={y} />
      </g>
    );
  };

  return (
    <svg viewBox="0 0 100 140" className="w-full h-full select-none" aria-hidden="true">
      <defs>
        <linearGradient id={`mat-oro-${suit}-${rank}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="55%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id={`mat-cristal-${suit}-${rank}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="50%" stopColor="#F5F3FF" />
          <stop offset="100%" stopColor="#BAE6FD" />
        </linearGradient>
        <linearGradient id={`mat-acero-${suit}-${rank}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F1F5F9" />
          <stop offset="55%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
        <linearGradient id={`mat-nacar-${suit}-${rank}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDF2F8" />
          <stop offset="50%" stopColor="#ECFDF5" />
          <stop offset="100%" stopColor="#EFF6FF" />
        </linearGradient>
      </defs>

      {/* Card Base */}
      <rect
        x="1.5"
        y="1.5"
        width="97"
        height="137"
        rx="8"
        fill={
          material === 'oro'
            ? `url(#mat-oro-${suit}-${rank})`
            : material === 'cristal'
              ? `url(#mat-cristal-${suit}-${rank})`
              : material === 'acero'
                ? `url(#mat-acero-${suit}-${rank})`
                : material === 'nacarada'
                  ? `url(#mat-nacar-${suit}-${rank})`
                  : '#FFFCF5'
        }
        stroke={
          material === 'oro'
            ? '#D97706'
            : material === 'cristal'
              ? '#38BDF8'
              : material === 'acero'
                ? '#475569'
                : material === 'nacarada'
                  ? '#EC4899'
                  : '#D4D4D8'
        }
        strokeWidth="2"
      />

      {/* Material Decorations */}
      {material === 'cristal' && (
        <g opacity="0.32">
          <polygon points="8,8 56,8 28,62 8,48" fill="#FFFFFF" />
          <polygon points="92,132 45,132 76,84 92,98" fill="#7DD3FC" />
        </g>
      )}
      {material === 'acero' && (
        <g fill="#475569">
          <circle cx="9" cy="9" r="1.5" />
          <circle cx="91" cy="9" r="1.5" />
          <circle cx="9" cy="131" r="1.5" />
          <circle cx="91" cy="131" r="1.5" />
        </g>
      )}

      {/* Authentic Spanish Pintas Frame (sides + top/bottom breaks) */}
      <g>
        <line x1="9" y1="8" x2="9" y2="132" stroke={c.primary} strokeWidth="1.2" strokeOpacity="0.5" />
        <line x1="91" y1="8" x2="91" y2="132" stroke={c.primary} strokeWidth="1.2" strokeOpacity="0.5" />
        {renderHorizontalPinta(8)}
        {renderHorizontalPinta(132)}
      </g>

      {/* Top-Left Corner Rank & Mini Pip (strictly in [11..22] x [11..38]) */}
      <text
        x="17"
        y="22"
        textAnchor="middle"
        fontSize={label.length > 1 ? '10.5' : '12.5'}
        fontWeight="800"
        fontFamily="JetBrains Mono, monospace"
        fill={c.primary}
      >
        {label}
      </text>
      <CardPip suit={suit} cx={17} cy={31} size={11} />

      {/* Bottom-Right Inverted Corner Rank & Mini Pip */}
      <g transform="rotate(180 50 70)">
        <text
          x="17"
          y="22"
          textAnchor="middle"
          fontSize={label.length > 1 ? '10.5' : '12.5'}
          fontWeight="800"
          fontFamily="JetBrains Mono, monospace"
          fill={c.primary}
        >
          {label}
        </text>
        <CardPip suit={suit} cx={17} cy={31} size={11} />
      </g>

      {/* Center Artwork */}
      {isCourt ? (
        <CourtIllustration suit={suit} rank={rank as 10 | 11 | 12} />
      ) : rank === 1 ? (
        <g>
          <circle
            cx="50"
            cy="70"
            r="26"
            fill={c.lightBg}
            fillOpacity="0.6"
            stroke={c.primary}
            strokeWidth="1.3"
            strokeDasharray="3.5 2.5"
          />
          <circle
            cx="50"
            cy="70"
            r="21"
            fill="none"
            stroke={c.primary}
            strokeWidth="0.8"
            strokeOpacity="0.45"
          />
          <CardPip suit={suit} cx={50} cy={70} size={36} />
        </g>
      ) : (
        <g>
          {pips.map((pip, idx) => (
            <CardPip
              key={idx}
              suit={suit}
              cx={pip.x}
              cy={pip.y}
              size={pip.size}
              inverted={pip.inverted}
            />
          ))}
        </g>
      )}

      {/* Seal Wax Stamp (top-right corner) */}
      {seal !== 'none' && (
        <g transform="translate(80, 19)">
          <circle
            cx="0"
            cy="0"
            r="8.5"
            fill={seal === 'rojo' ? '#DC2626' : '#F59E0B'}
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
          <circle
            cx="0"
            cy="0"
            r="5.2"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="0.9"
            strokeDasharray="1.8 1.4"
          />
          <path d="M-2.2 0 L0 -2.6 L2.2 0 L0 2.6 Z" fill="#FFFFFF" />
        </g>
      )}

      {/* Debilitated Overlay */}
      {debilitated && (
        <g>
          <rect x="2" y="2" width="96" height="136" rx="8" fill="#171717" fillOpacity="0.48" />
          <line x1="18" y1="22" x2="82" y2="118" stroke="#EF4444" strokeWidth="5" strokeLinecap="round" />
          <line x1="82" y1="22" x2="18" y2="118" stroke="#EF4444" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};
